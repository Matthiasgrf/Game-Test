#!/usr/bin/env node
/* Öffnet die App im Browser (Computer, Tablet und Handy – Tablet und Handy mit hoher Pixeldichte
   wie bei iPad und iPhone) mit nachgestelltem Login und meldet:
   JavaScript-Fehler, fehlende Dateien, Zugriffe auf fremde Server, Kacheln und Bilder der
   Übersicht, Seite breiter als der Bildschirm, fehlender Link „🏠 Alle Spiele“ im Spiel,
   Spielfläche (<canvas>) größer als der Bildschirm, Spielfläche auf Tablet/Handy (hoch und quer) zu klein,
   App und ein Spiel ohne Netz (Service Worker, nur beim Lauf mit Übersicht).
   Screenshots landen in test-ergebnisse/ zum Ansehen.

   Aufruf:  node tools/smoke.js                       Übersicht, Highscores und alle Spiele
            node tools/smoke.js elisabeth weltflug    nur diese Spiele (auch mit Komma)
   Optionen:
            --groesse handy,tablet    nur diese Größen (Chromium: computer, tablet, handy, handy-quer;
                                      WebKit: iphone, iphone-quer, ipad, ipad-hoch)
            --browser webkit          mit der Safari-Engine und echten iPhone-/iPad-Maßen (statt Chromium)
            --nur-seiten              nur Übersicht und Highscores, keine Spiele
            --parallel <n>            so viele Seiten gleichzeitig (Standard: Kerne − 1, höchstens 4)
            --zeichnen                3D-Szenen auch beim Laden wirklich zeichnen (sonst nur für den Screenshot,
                                      siehe ohne3dZeichnen in lib.js – ohne Grafikkarte ist das viel schneller)

   Der Test spielt die Spiele nicht durch – dafür gibt es tools/spieltest.js. */
import fs from 'node:fs';
import path from 'node:path';
import { devices } from 'playwright';
import {
  OUT, PARALLEL, buildTestApp, gameFrame, launchBrowser, loadGames, mockSupabase, ohne3dZeichnen,
  parseArgs, pool, startServer, zeichnenAn,
} from './lib.js';

const SIZES = {
  chromium: [
    { name: 'computer', viewport: { width: 1280, height: 800 } },
    { name: 'tablet', viewport: { width: 1080, height: 810 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
    { name: 'handy', viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
    { name: 'handy-quer', viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  ],
  /* Safari-Maße: Bildschirm minus Browserleisten, wie auf dem echten Gerät */
  webkit: [
    { name: 'iphone', ...devices['iPhone 15'] },
    { name: 'iphone-quer', ...devices['iPhone 15 landscape'] },
    { name: 'ipad', ...devices['iPad (gen 7) landscape'] },
    { name: 'ipad-hoch', ...devices['iPad (gen 7)'] },
  ],
};
/* Spiele mit Spielfläche (<canvas>) sollen auf Tablet und Handy den Bildschirm nutzen: Die größte Spielfläche
   muss mindestens so viel der Bildschirmfläche bedecken (0.6 = 60 %). Kleinere Canvas (Vorschau, Deko) zählen nicht. */
const MIN_PLAY_AREA = 0.6;

const { keys, opts } = parseArgs(process.argv.slice(2), ['nur-seiten', 'zeichnen']);
const browserName = opts.browser || 'chromium';
const all = loadGames();
const unknown = keys.filter((k) => !all.some((g) => g.key === k));
if (unknown.length) { console.log(`✗ Kein Spiel "${unknown.join('", "')}" in src/games/games.json.`); process.exit(1); }
const games = opts['nur-seiten'] ? [] : keys.length ? all.filter((g) => keys.includes(g.key)) : all;
const withPages = !keys.length;
const sizesAll = SIZES[browserName];
if (!sizesAll) { console.log(`✗ Unbekannter Browser "${browserName}" (chromium oder webkit).`); process.exit(1); }
const wantedSizes = opts.groesse ? opts.groesse.split(',') : sizesAll.map((s) => s.name);
const sizes = sizesAll.filter((s) => wantedSizes.includes(s.name));
if (sizes.length !== wantedSizes.length) {
  console.log(`✗ Größe unbekannt: ${wantedSizes.join(', ')} – möglich mit ${browserName}: ${sizesAll.map((s) => s.name).join(', ')}`);
  process.exit(1);
}

buildTestApp();
fs.mkdirSync(OUT, { recursive: true });
const { server, url } = await startServer();
const browser = await launchBrowser(browserName);
const started = Date.now();
let failed = 0;

const HAENGT = opts.zeichnen ? 90000 : 45000; // so lange darf eine Prüfung höchstens dauern (ms)

async function visit({ hash, size, shot, check }) {
  const problems = [];
  const warnings = [];
  const { name, ...options } = size;
  const context = await browser.newContext({ serviceWorkers: 'block', ...options });
  /* Echtes 3D ohne Grafikkarte (--zeichnen): die CPU rechnet jedes Bild, Laden dauert dann viel länger */
  context.setDefaultTimeout(opts.zeichnen ? 60000 : 20000);
  /* Fremde Server werden gesperrt und gemeldet (Supabase stellt mockSupabase nach). */
  await context.route((u) => !u.href.startsWith(url) && u.hostname !== 'test.supabase.co' && /^https?:/.test(u.protocol), (route) => {
    problems.push(`Zugriff auf fremden Server: ${route.request().url()}`);
    return route.abort();
  });
  if (!opts.zeichnen) await ohne3dZeichnen(context);
  await mockSupabase(context);
  if (hash === '#/spiele/darts') {
    const rounds = new Map();
    await context.route('**/rest/v1/dart_rounds*', route => {
      if (route.request().method() === 'POST') {
        const row = route.request().postDataJSON();
        rounds.set(row.id, row);
      }
      return route.fulfill({ json: [...rounds.values()], headers: { 'Access-Control-Allow-Origin': '*' } });
    });
  }
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(`JavaScript-Fehler: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) problems.push(`Konsole: ${m.text()}`); });
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url().replace(url, '')}`); });
  try {
    await page.goto(url + hash, { waitUntil: 'load', timeout: opts.zeichnen ? 60000 : 30000 });
    await page.waitForTimeout(1500);
    /* Eine hängende Prüfung (z. B. ein Bild, das nie lädt) darf den Lauf nicht blockieren */
    if (check) {
      let timer;
      await Promise.race([
        check(page, problems, warnings),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`Prüfung hängt (über ${HAENGT / 1000} s)`)), HAENGT); }),
      ]).finally(() => clearTimeout(timer));
    }
    if (!opts.zeichnen) await zeichnenAn(page, true);
    await page.screenshot({ path: path.join(OUT, `${shot}-${name}.png`) });
  } catch (e) {
    problems.push(`Seite lässt sich nicht öffnen: ${e.message.split('\n')[0]}`);
  }
  await context.close();
  return { problems: [...new Set(problems)], warnings };
}

const noOverflow = async (page, problems) => {
  if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) {
    problems.push('Seite ist breiter als der Bildschirm (waagerechtes Scrollen).');
  }
};

async function checkOverview(page, problems) {
  const tiles = await page.locator('.game-tile').count();
  if (tiles !== all.length) problems.push(`${tiles} Kacheln sichtbar, erwartet ${all.length}.`);
  /* Bereiche nach Zielgruppe: Knöpfe „Alle“, „Kinder · Lernen“, „Erwachsene · Spaß“ (wenn beide vorkommen) */
  const kinder = all.filter((g) => g.zielgruppe === 'kinder').length;
  const areas = page.locator('.area-filter button');
  if (kinder && kinder < all.length) {
    if (await areas.count() !== 3) problems.push(`${await areas.count()} Bereichs-Knöpfe, erwartet 3 (Alle, Kinder, Erwachsene).`);
    else {
      await areas.nth(1).click();
      const shown = await page.locator('.game-tile').count();
      if (shown !== kinder) problems.push(`Bereich „Kinder · Lernen“ zeigt ${shown} Kacheln, erwartet ${kinder}.`);
      await areas.nth(0).click();
    }
  }
  /* Kategorien: Filter-Knöpfe und Abschnitte (mockSupabase verteilt die Spiele auf TEST_CATEGORIES).
     Dieselbe Kategorie kann in beiden Bereichen vorkommen – ein Knopf je Kategorie. */
  const titles = new Set(await page.locator('.category-section .category-title').allTextContents());
  if (titles.size < 2) problems.push(`${titles.size} Kategorien sichtbar, erwartet mehrere.`);
  const filter = page.locator('.category-filter button');
  if (await filter.count() !== titles.size + 1) problems.push('Filter-Knöpfe passen nicht zu den Kategorien (+ „Alle“).');
  else {
    await filter.nth(1).click();
    const shown = new Set(await page.locator('.category-section .category-title').allTextContents());
    if (shown.size !== 1) problems.push(`Nach Klick auf eine Kategorie ${shown.size} Kategorien sichtbar, erwartet 1.`);
    await filter.nth(0).click();
  }
  /* Vorschaubilder laden erst beim Scrollen (loading="lazy") – für die Prüfung alle sofort laden */
  await page.evaluate(() => Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })));
  const broken = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.getAttribute('src')));
  broken.forEach((src) => problems.push(`Vorschaubild lädt nicht: ${src}`));
  /* Die Übersicht lädt die WebP-Fassung (thumbnail.webp), JPEG nur als Ersatz */
  const notWebp = await page.evaluate(() => [...document.querySelectorAll('.game-tile-img')].filter((i) => i.currentSrc && !/\.webp$/.test(i.currentSrc)).map((i) => i.currentSrc));
  if (notWebp.length) problems.push(`Vorschaubilder nicht als WebP geladen: ${notWebp.slice(0, 3).join(', ')}`);
  await noOverflow(page, problems);
}

async function checkDarts(page, problems) {
  const act = async sequence => {
    for (const key of sequence.split(' ')) {
      const button = page.locator('[data-do="' + key + '"]');
      if (await page.evaluate(() => navigator.maxTouchPoints > 0)) await button.tap();
      else await button.click();
    }
  };
  await page.locator('[data-i="0"]').fill('Ada');
  await page.locator('[data-i="1"]').fill('Ben');
  await act('start301 double begin setup');
  await page.locator('[data-do="plus"]').waitFor();
  await act('plus minus row0');
  const numbers = await page.locator('.five [data-do^="hit"]').allTextContents();
  if (numbers.length !== 20 || numbers.some((v,i) => v !== String(i+1))) problems.push('Zahlenfeld 1–20 fehlt');
  const firstKey = page.locator('[data-do="hit0"]');
  const top = (await firstKey.boundingBox()).y;
  await act('mul3 hit19');
  await page.locator('[data-rest]', {hasText:'241'}).waitFor();
  await act('stats');
  await page.locator('.dart-view').evaluate(el => { el.scrollTop = el.scrollHeight; });
  const back = page.getByRole('button', {name:'Zurück zum Spiel', exact:true});
  if (!await back.evaluate(el => {
    const rect=el.getBoundingClientRect();
    return rect.bottom <= innerHeight && rect.top > innerHeight - 160 &&
      el.contains(document.elementFromPoint(rect.x + rect.width/2, rect.y + rect.height/2));
  })) problems.push('Rückweg aus der Statistik nicht sichtbar');
  await act('close');
  if (await page.locator('[data-rest]').innerText() !== '241') problems.push('Wurf nach Statistik verloren');
  await act('mul3 hit19 mul3 hit19 back');
  if (await page.locator('[data-rest]').innerText() !== '181') problems.push('Korrektur nach Spielerwechsel fehlgeschlagen');
  await page.getByText('Privat gespeichert').waitFor();
  await page.reload();
  await act('row0');
  if (await page.locator('[data-rest]').innerText() !== '181') problems.push('Angefangene Aufnahme fehlt');
  await act('mul3 hit19 sum quick60 each mul3 hit19 hit10');
  await page.getByText('Finish · Bull').waitFor();
  if (Math.abs((await firstKey.boundingBox()).y - top) > 2) problems.push('Tasten verschieben sich beim Finish');
  await act('hit60');
  await page.getByText('Privat gespeichert').waitFor();
  await page.reload();
  await act('history row0');
  await page.locator('.dartapp .hero').getByText('GEWONNEN', { exact: false }).waitFor();
  await act('undo each mul3 hit19 hit0 hit19 hit62 hit62 hit62 hit19 hit19 attempt2');
  await page.getByText('Zuletzt · Ada überworfen').waitFor();
  await act('stats undo mul2 hit19');
  await page.getByText('First-9-Average').first().waitFor();
  await page.getByText('100.0 % (1/1)').waitFor();
  await act('again');
  if (await page.locator('[data-average]').last().innerText() !== 'Ø 129.0') problems.push('Match-Average nach Startspielerwechsel falsch');
  await page.getByText('▶ Ben').waitFor();
  // Chromium cannot resize its emulated window while native fullscreen is active.
  if (await page.evaluate(() => !!(document.fullscreenElement || document.webkitFullscreenElement))) {
    await page.locator('.dartbar [data-do="screen"]').click();
    await page.waitForFunction(() => !document.fullscreenElement && !document.webkitFullscreenElement);
    await page.locator('.dart-screen:not([data-expanded])').waitFor();
  }
  // Fill every seat and check both totals across a turn change and correction.
  await act('setup plus plus plus plus plus plus plus plus plus plus');
  await page.locator('[data-i="11"]').fill('Alexandra mit langem Namen'.slice(0,24));
  await act('start701 begin sum quick180 quick180 quick180 quick180 quick180 quick180 quick180 quick180 quick180 quick180 quick180 quick180 each mul3 hit19');
  const scores = page.locator('.scores [data-seat]');
  if (await scores.count() !== 12 || await scores.first().locator('[data-points]').getAttribute('data-points') !== '240'
    || await scores.last().locator('b').innerText() !== '521') problems.push('Gesamtpunkte bei zwölf Spielern falsch');
  await act('back');
  if (await page.locator('[data-points="180"]').count() !== 12) problems.push('Korrektur der Gesamtpunkte fehlgeschlagen');
  const original = page.viewportSize();
  for (const [width, height] of [[568,320],[667,375],[844,390],[390,844],[360,640]]) {
    await page.setViewportSize({width, height});
    for (const mode of ['sum','each']) {
      await act(mode);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const issues = await page.evaluate(() => {
        const surface = document.querySelector('.dart-screen');
        const score = surface.querySelector('.scorebox').getBoundingClientRect();
        const pad = surface.querySelector('.pad').getBoundingClientRect();
        const errors = [];
        if (innerWidth > innerHeight && score.right > pad.left + 1) errors.push('Spalten überlappen');
        const home = surface.querySelector('.dart-home a').getBoundingClientRect();
        const dock = surface.querySelector('.dartbar').getBoundingClientRect();
        if (home.right < innerWidth - 28 || home.top > 25 || home.width === 0) errors.push('Alle Spiele nicht oben rechts');
        if (dock.bottom < innerHeight - 25 || dock.bottom > innerHeight + 1) errors.push('Spielnavigation nicht unten');
        if (Math.min(dock.right,pad.right)>Math.max(dock.left,pad.left) && pad.bottom > dock.top+1)
          errors.push('Navigation überdeckt Eingabefeld');
        if (surface.scrollWidth > surface.clientWidth + 1) errors.push('horizontaler Überlauf');
        const cards = surface.querySelectorAll('[data-seat]');
        if (surface.querySelectorAll('[data-average]').length !== 12) errors.push('Average fehlt');
        if (cards.length !== 12) errors.push('Spieler fehlen');
        for (const card of cards) {
          const bounds = card.getBoundingClientRect();
          for (const item of card.querySelectorAll('b,[data-points],[data-average]')) {
            const rect = item.getBoundingClientRect();
            if (!rect.width || rect.x < bounds.x - 1 || rect.right > bounds.right + 1 ||
                rect.y < bounds.y - 1 || rect.bottom > bounds.bottom + 1)
              errors.push('Punktestand passt nicht in Spielerfeld ' + card.dataset.seat + ' ' + JSON.stringify({bounds,rect}));
          }
        }
        for (const el of surface.querySelectorAll('.live button,.scores,.entry,.tip')) {
          const r = el.getBoundingClientRect();
          if (!r.width) continue;
          if (r.top < -1 || r.bottom > innerHeight + 1 || r.left < -1 || r.right > innerWidth + 1)
            errors.push('abgeschnitten: ' + (el.dataset.do || el.className));
          if (el.closest('.pad') && r.height < 40) errors.push('Taste zu klein: ' + el.dataset.do);
        }
        return errors;
      });
      if (issues.length) problems.push('Darts ' + width + '×' + height + ' ' + mode + ': ' + issues.join(', '));
    }
  }
  await page.setViewportSize(original);
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
    problems.push('Dartfeld zu breit');
}

async function checkHighscores(page, problems) {
  const withScore = all.filter((g) => g.highscore).length;
  const tabs = await page.locator('main .tabs').first().locator('button').count();
  if (tabs !== withScore) problems.push(`${tabs} Spiele unter Highscores, erwartet ${withScore} (nur Spiele mit Highscore).`);
  await noOverflow(page, problems);
}

/* Eine Spielfläche darf nicht größer als der Bildschirm angezeigt werden. Typischer Fehler: canvas ohne
   CSS-Breite/-Höhe – bei hoher Pixeldichte (iPad, iPhone) sieht man dann nur einen vergrößerten Ausschnitt. */
async function checkCanvas(target, problems) {
  const big = await target.evaluate(() => [...document.querySelectorAll('canvas')].map((c) => {
    const r = c.getBoundingClientRect();
    return r.width > window.innerWidth + 1 || r.height > window.innerHeight + 1
      ? `${c.id ? `#${c.id}` : 'canvas'} ${Math.round(r.width)}×${Math.round(r.height)} bei Bildschirm ${window.innerWidth}×${window.innerHeight}` : '';
  }).filter(Boolean));
  big.forEach((b) => problems.push(`Spielfläche größer als der Bildschirm (${b}) – canvas braucht CSS-Breite/-Höhe, devicePixelRatio beachten.`));
}

/* Spielfläche zu klein: typischer Fehler ist ein festes Hochformat-Raster mit Rand, Anzeigen darüber und
   Steuerkreuz darunter – auf dem Handy bleibt dann nur ein kleines Feld (vor allem quer). */
async function checkPlayArea(target, size, problems) {
  if (!size.isMobile) return;
  const share = await target.evaluate(() => {
    /* Nur sichtbare Spielflächen (versteckte Canvas, z. B. für ein Bonus-Spiel, haben die Größe 0). */
    const areas = [...document.querySelectorAll('canvas')].map((c) => {
      const r = c.getBoundingClientRect();
      const w = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0));
      const h = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
      return w * h;
    }).filter((a) => a > 0);
    return areas.length ? Math.max(...areas) / (innerWidth * innerHeight) : null;
  });
  if (share !== null && share < MIN_PLAY_AREA) {
    problems.push(`Spielfläche bedeckt nur ${Math.round(share * 100)} % des Bildschirms (mindestens ${MIN_PLAY_AREA * 100} %) – Spielszene bildschirmfüllend zeichnen, Anzeigen und Steuerung darüberlegen (siehe CLAUDE.md „Aussehen auf Handy und Tablet“).`);
  }
}

const checkGame = (g, size) => async (page, problems, warnings) => {
  if (g.type === 'html') {
    const frame = await gameFrame(page);
    await checkCanvas(frame, problems);
    await checkPlayArea(frame, size, problems);
    const links = frame.locator('a[href="../../#/"]');
    let visible = false;
    for (let i = 0; i < await links.count(); i++) if (await links.nth(i).isVisible()) visible = true;
    if (!visible) problems.push('Auf dem Start-Bildschirm ist kein Link „🏠 Alle Spiele“ sichtbar.');
  } else {
    const link = page.locator('main a[href="#/"]', { hasText: 'Alle Spiele' });
    if (!(await link.count()) || !(await link.first().isVisible())) problems.push('Kein sichtbarer Link „🏠 Alle Spiele“ zur Übersicht.');
    await checkCanvas(page, problems);
    await checkPlayArea(page, size, problems);
    await noOverflow(page, problems);
    if (g.key === 'darts') await checkDarts(page, problems);
  }
};

/* Alle Besuche: je Größe Übersicht, Highscores und die Spiele */
const visits = [];
for (const size of sizes) {
  if (withPages) {
    visits.push({ label: `Übersicht (${size.name})`, hash: '#/', size, shot: 'uebersicht', check: checkOverview });
    visits.push({ label: `Highscores (${size.name})`, hash: '#/highscores', size, shot: 'highscores', check: checkHighscores });
  }
  for (const g of games) visits.push({ label: `${g.key} (${size.name})`, hash: `#/spiele/${g.key}`, size, shot: g.key, check: checkGame(g, size) });
}
/* mit echtem 3D höchstens 2 Seiten gleichzeitig – sonst teilen sich zu viele Seiten die CPU */
const parallel = Number(opts.parallel) || (opts.zeichnen ? Math.min(2, PARALLEL) : PARALLEL);
console.log(`${visits.length} Seiten mit ${browserName}, ${Math.min(parallel, visits.length)} gleichzeitig.`);

await pool(visits, parallel, async (v) => {
  const { problems, warnings } = await visit(v);
  console.log([`${problems.length ? '✗' : '✓'} ${v.label}`, ...problems.map((p) => `    ${p}`), ...warnings.map((w) => `    ⚠ ${w}`)].join('\n'));
  if (problems.length) failed++;
});

/* Service Worker (public/sw.js): nach einem Besuch startet die App auch ohne Netz, und ein schon gespieltes
   Spiel lässt sich offline öffnen. In allen anderen Besuchen ist der Service Worker gesperrt. */
async function checkOffline() {
  const problems = [];
  const context = await browser.newContext({ serviceWorkers: 'allow', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  context.setDefaultTimeout(20000);
  await ohne3dZeichnen(context);
  await mockSupabase(context);
  /* ohne Netz antwortet auch Supabase nicht (später eingetragene Routen gehen vor) */
  let offline = false;
  await context.route((u) => u.hostname === 'test.supabase.co', (route) => (offline ? route.abort('internetdisconnected') : route.fallback()));
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(`JavaScript-Fehler: ${e.message}`));
  const probe = all.find((g) => g.key === 'europaflug') || all.find((g) => g.type === 'html');
  try {
    await page.goto(`${url}#/`, { waitUntil: 'load' });
    await page.waitForSelector('.game-tile');
    const aktiv = await page.evaluate(async () => {
      await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(r, 10000))]);
      for (let i = 0; i < 50 && !navigator.serviceWorker.controller; i++) await new Promise((r) => setTimeout(r, 100));
      return !!navigator.serviceWorker.controller;
    });
    if (!aktiv) problems.push('Service Worker (sw.js) ist nicht aktiv.');
    await page.goto(`${url}games/${probe.key}/index.html`, { waitUntil: 'load' });
    await page.waitForSelector('a[href="../../#/"]', { state: 'visible' });
    await context.setOffline(true);
    offline = true;
    await page.goto(`${url}#/`, { waitUntil: 'load' }).catch((e) => problems.push(`Übersicht offline: ${e.message.split('\n')[0]}`));
    if (!(await page.waitForSelector('.game-tile', { timeout: 15000 }).catch(() => null))) problems.push('Übersicht zeigt offline keine Kacheln.');
    await page.locator('.game-tile', { hasText: probe.title }).first().click();
    const frame = await gameFrame(page).catch(() => null);
    if (!frame || !(await frame.waitForSelector('a[href="../../#/"]', { state: 'visible', timeout: 20000 }).catch(() => null))) problems.push(`${probe.key} startet offline in der App nicht.`);
    await page.screenshot({ path: path.join(OUT, `offline-${probe.key}.png`) });
  } catch (e) {
    problems.push(`Offline-Prüfung: ${e.message.split('\n')[0]}`);
  }
  await context.close();
  console.log([`${problems.length ? '✗' : '✓'} Offline (Service Worker, ${probe.key})`, ...problems.map((p) => `    ${p}`)].join('\n'));
  if (problems.length) failed++;
}
if (withPages && browserName === 'chromium') await checkOffline();

await browser.close();
server.close();
console.log(`Dauer: ${Math.round((Date.now() - started) / 1000)} s`);
console.log(failed ? `✗ ${failed} Seiten mit Problemen.` : '✓ Alles in Ordnung. Screenshots: test-ergebnisse/');
process.exit(failed ? 1 : 0);
