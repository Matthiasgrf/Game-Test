/* Durchspiel-Test für „Robi in der Zahlenfabrik“. Aufruf: node tools/spieltest.js mathe-robi
   Das Spiel wird mit ?test geladen und bietet dann window.ROBI (Spielzustand, Eingaben, Zeitraffer).
   Ein kleiner Bot (wie im Test von 3c-Lernspiele) läuft durch das Level, antwortet an Station 1 einmal
   falsch und sonst richtig. Geprüft wird: Gewinn-Bildschirm mit 1 Fehlversuch und Zeit, gespeichertes
   Ergebnis, Link zurück zur Übersicht, gespeicherter Spielstand (Zahnräder) und dass ein Spielstand
   vom Server beim nächsten Start in der Werkstatt ankommt. Dazu die Werkstatt mit Superkräften (Handy hoch) und
   ein ganzes Level mit allen Superkräften (Handy quer): Rempel-Panzer, Rettungs-Blase, Flügel, Zahnrad-Regen
   und Verdreifacher einzeln geprüft. */
/* Bot: läuft durchs Level, antwortet an Station 1 einmal falsch (wrongFirst) und sonst richtig. */
async function bot(game, wrongFirst) {
  await game.evaluate((wrongFirst) => {
    const R = window.ROBI, bot = window.BOT = { deaths: 0, wrongDone: !wrongFirst, lastFade: 0 };
    R.speed = 8;
    R.step = function () {
      const G = R.game(), p = G.p, L = G.L, inp = R.input;
      if (G.mode !== 'play') { inp.left = inp.right = false; return; }
      if (G.fade > 0.9 && bot.lastFade < 0.5) bot.deaths++;
      bot.lastFade = G.fade;
      const cx = p.x + p.w / 2, cur = G.cur;
      inp.left = inp.right = false;
      if (cur && !cur.solved && !cur.dead) {               /* Aufgabe: unter den richtigen Block laufen und springen */
        if (cur.locked || !cur.q) return;
        /* mit Sprungfedern oder Doppelsprung landet Robi manchmal oben auf einem Block: links herunterlaufen */
        if (p.onGround && p.floor && p.floor.kind === 'block') { inp.left = true; return; }
        let b = cur.blocks.find(b => b.value === cur.q.ans && b.state === 'open');
        if (cur.idx === 0 && !bot.wrongDone) b = cur.blocks.find(b => b.value !== cur.q.ans && b.state === 'open') || b;
        if (!b) return;
        const bx = b.x + b.w / 2;
        if (Math.abs(cx - bx) > 6) inp[cx < bx ? 'right' : 'left'] = true;
        else if (p.onGround && Math.abs(p.vx) < 5) { inp.jumpPressed = true; if (b.value !== cur.q.ans) bot.wrongDone = true; }
        return;
      }
      if (!p.onGround) { inp.right = true; return; }
      const fx = p.x + p.w + 12, feet = p.y + p.h;
      const floor = L.solids.some(s => !s.off && s.kind !== 'gate' && s.kind !== 'wall' && fx >= s.x && fx <= s.x + s.w && s.y >= feet - 22 && s.y <= feet + 45);
      const foe = L.enemies.some(e => e.alive && e.x - (p.x + p.w) > 0 && e.x - (p.x + p.w) < 60 && Math.abs(e.y + e.h - feet) < 30);
      const onMover = p.floor && p.floor.move;
      const moverAhead = L.movers.some(m => {
        const lo = m.move.x0 + Math.min(0, m.move.dx), hi = m.move.x0 + Math.max(0, m.move.dx) + m.w;
        return fx >= lo - 5 && fx <= hi + 5;
      });
      if (floor) { inp.right = true; if (foe) inp.jumpPressed = true; }
      else if (!onMover && !moverAhead) { inp.right = true; inp.jumpPressed = true; }
      /* sonst: warten, bis die Plattform da ist */
    };
  }, wrongFirst);
}
/* Wartet auf den Gewinn-Bildschirm. Ergebnis: { s, why } */
async function bisZumZiel(game) {
  const start = Date.now();
  let s, lastX = -1, lastMove = Date.now(), why = '';
  for (;;) {
    s = await game.evaluate(() => {
      const G = ROBI.game(), p = G.p;
      return { mode: G.mode, x: Math.round(p.x / 40), solved: G.solved,
        info: `x=${Math.round(p.x)} y=${Math.round(p.y)} vx=${Math.round(p.vx)} vy=${Math.round(p.vy)} Boden=${p.onGround} Station=${G.cur ? G.cur.idx : '-'}` };
    });
    if (s.mode === 'win') break;
    if (s.x !== lastX) { lastX = s.x; lastMove = Date.now(); }
    if (Date.now() - lastMove > 12000) { why = `steckt fest bei Feld ${s.x} nach Station ${s.solved} (${s.info})`; break; }
    if (Date.now() - start > 180000) { why = `zu langsam, Feld ${s.x}`; break; }
    await game.waitForTimeout(200);
  }
  return { s, why };
}

export default async function (t) {
  const free = await t.newPage(t.PHONE, { role: 'admin', states: { 'mathe-robi': { bank: 7, own: ['stern'] } } });
  await free.goto(t.url);
  const workshop = await t.frame(free);
  await workshop.click('#shopBtn');
  t.check('Admin hat alle Teile und unbegrenzte Zahnräder',
    (await workshop.textContent('#bank')).includes('∞') &&
    await workshop.locator('#shopList .item:not(.have):not(.on)').count() === 0 &&
    await workshop.locator('.item.kraft.on').count() === 12);
  await workshop.click('[data-item="zeitreise"]');
  await workshop.click('[data-item="regen"]');
  const adminState = await workshop.evaluate(() => JSON.parse(localStorage.getItem('mathe_robi_v1')));
  t.check('Admin kann Ausrüstung ändern und Kräfte abschalten, ohne Guthaben oder Käufe zu verändern',
    adminState.wear.farbe === 'zeitreise' && adminState.off.includes('regen') &&
    adminState.bank === 7 && adminState.own.join() === 'stern');
  await free.close();

  // Eine Gutschrift während eines offenen Spiels, danach einkaufen und neu laden.
  const child = await t.newPage(t.DESK, { states: { 'mathe-robi': { bank: 25, credited: 100, own: ['stern'] } } });
  let total = 100;
  await child.route('**/rpc/robi_credit_total', route => route.fulfill({ json: total }));
  await child.goto(t.url);
  const robi = await t.frame(child);
  await robi.waitForSelector('#shopBank');
  const admin = await t.newPage(t.PHONE, { role: 'admin' });
  const player = { id: '00000000-0000-4000-8000-000000000001', username: 'testkind', role: 'user' };
  await admin.route('**/functions/v1/admin-users', route => route.fulfill({ json: { users: [player] } }));
  await admin.route('**/rest/v1/robi_credits*', route => {
    const row = route.request().postDataJSON();
    if (row.player_id === player.id) total += row.amount;
    return route.fulfill({ status: 201, body: '' });
  });
  await admin.goto(t.url.split('#')[0] + '#/admin');
  await admin.selectOption('.robi-credit select', player.id);
  await admin.fill('.robi-credit input', '-5');
  t.check('Negative Gutschrift gesperrt', await admin.isDisabled('.robi-credit button'));
  await admin.fill('.robi-credit input', '500');
  admin.once('dialog', dialog => dialog.accept());
  await admin.click('.robi-credit button');
  await admin.waitForSelector('section[aria-labelledby="robi-title"] .success');
  t.check('Admin vergibt 500 Zahnräder', total === 600);
  await admin.close();
  await robi.click('#shopBtn');
  await robi.waitForFunction(() => document.querySelector('#bank').textContent.includes('525'));
  await robi.click('[data-item="laser"]');
  await robi.click('#shopBack');
  await robi.click('#shopBtn');
  for (let i = 0; i < 40 && !child.states.some(r => r.data.own.includes('laser')); i++) await child.waitForTimeout(100);
  await child.reload();
  const again = await t.frame(child);
  await again.click('#shopBtn');
  const after = await again.evaluate(() => JSON.parse(localStorage.getItem('mathe_robi_v1')));
  t.check('Gutschrift einmal eingelöst, beide Teile nach Neustart vorhanden',
    after.bank === 25 && after.credited === 600 && after.own.includes('stern') && after.own.includes('laser'));
  await child.close();

  const page = await t.newPage(t.DESK);
  await page.goto(t.url, { waitUntil: 'load' });
  const game = await t.frame(page);
  await game.goto(`${game.url().split('?')[0]}?test`, { waitUntil: 'load' });
  await game.waitForFunction(() => window.ROBI);
  const variation = await game.evaluate(() => {
    const pits = new Set(), lengths = new Set(), heights = new Set();
    let previous = '';
    for (let i = 0; i < 80; i++) {
      const level = ROBI.buildLevel();
      if (level.stations.length !== 10) return false;
      const start = level.stations[0].x0, end = level.stations[1].x0;
      const ground = level.solids.filter(s => s.kind === 'ground');
      const opening = JSON.stringify(ground.filter(s => s.x >= start && s.x < end).map(s => [s.x, s.y, s.w, s.belt]));
      if (previous === opening) return false;
      previous = opening;
      pits.add(level.pits.length);
      lengths.add(level.length);
      heights.add(ground.filter((s,j) => j && s.y < ground[j-1].y).length);
    }
    return pits.size > 1 && lengths.size > 1 && heights.size > 1;
  });
  t.check('80 Runden mit wechselndem Start, Gruben, Anstiegen und Streckenlängen', variation);
  const visibleHome = () => game.evaluate(() => [...document.querySelectorAll('a[href="../../#/"][target="_top"]')].some((a) => a.offsetParent !== null));
  t.check('Start mit „🏠 Alle Spiele“', await visibleHome());
  await game.click('[data-topic="mal"]');
  t.check('„🏠 Alle Spiele“ während des Spiels', await visibleHome());
  await bot(game, true);
  const { s, why } = await bisZumZiel(game);
  t.check('Level bis zum Gewinn-Bildschirm durchgespielt', s.mode === 'win', why);
  if (s.mode !== 'win') { await t.shot(page, 'haengt'); return; }
  await game.waitForSelector('#winResult', { state: 'visible' });
  t.check('Gewinn-Bildschirm zeigt 1 Fehlversuch und Zeit', /Fehlversuche: 1 · Zeit: \d+/.test(await game.textContent('#winResult')));
  t.check('Gewinn mit „Nochmal spielen“ und „🏠 Alle Spiele“', (await game.isVisible('#againBtn')) && (await visibleHome()));
  await page.waitForSelector('.html-game-toast');
  t.check('Ergebnis gespeichert (Bestenliste „Einmaleins“)', page.scores.length === 1 && page.scores[0].game_key === 'mathe-robi' && page.scores[0].points === 1 && page.scores[0].seconds >= 0 && page.scores[0].variant === 'mal', JSON.stringify(page.scores));
  await t.shot(page, 'ende-computer');

  /* Spielstand: Die App speichert ihn gesammelt nach etwa 1 Sekunde in game_states. */
  const bank = await game.evaluate(() => JSON.parse(localStorage.getItem('mathe_robi_v1')).bank);
  for (let i = 0; i < 30 && !page.states.some((r) => r.data && r.data.bank === bank); i++) await page.waitForTimeout(100);
  const last = page.states[page.states.length - 1];
  t.check('Spielstand mit Zahnrädern gespeichert', bank > 0 && last && last.game_key === 'mathe-robi' && last.data.bank === bank, JSON.stringify(last && { game_key: last.game_key, bank: last.data.bank, lokal: bank }));
  /* Gestellte Aufgaben merkt sich das Spiel pro Thema (höchstens 30), damit sie so bald nicht wiederkommen. */
  const seen = last && last.data.seen;
  const seenListen = seen ? Object.values(seen) : [];
  t.check('Gestellte Aufgaben im Spielstand gemerkt (seen, höchstens 30 je Thema)', seenListen.length > 0 && seenListen.every((l) => Array.isArray(l) && l.length > 0 && l.length <= 30 && new Set(l).size === l.length), JSON.stringify(seen && Object.fromEntries(Object.entries(seen).map(([k, l]) => [k, l.length]))));

  /* Anderes Gerät: Stand kommt vom Server (500 Zahnräder, Stern-Antenne gekauft und getragen). */
  const page2 = await t.newPage(t.DESK, { states: { 'mathe-robi': { bank: 500, own: ['stern'], wear: { antenne: 'stern' } } } });
  await page2.goto(t.url, { waitUntil: 'load' });
  const game2 = await t.frame(page2);
  await game2.waitForSelector('#shopBank');
  t.check('Spielstand vom Server: Werkstatt zeigt 500 Zahnräder', /500/.test(await game2.textContent('#shopBank')), await game2.textContent('#shopBank'));

  const premium = await t.newPage(t.PHONE, { states: { 'mathe-robi': { bank: 37700 } } });
  await premium.goto(t.url, { waitUntil: 'load' });
  const shop = await t.frame(premium);
  await shop.click('#shopBtn');
  const teile = ['polarlicht', 'eiskrone', 'flocke', 'sonnensturm', 'phoenix', 'sonne', 'zeitreise', 'portal', 'atom'];
  for (const id of teile) await shop.click('[data-item="' + id + '"]');
  const stand = await shop.evaluate(() => JSON.parse(localStorage.getItem('mathe_robi_v1')));
  t.check('Neun neue Teile gekauft und Zeitreise mit Portalhut und Atom angelegt',
    stand.bank === 12000 && teile.every(id => stand.own.includes(id)) && stand.wear.farbe === 'zeitreise' &&
    stand.wear.hut === 'portal' && stand.wear.antenne === 'atom', JSON.stringify(stand));
  let rest = stand.bank;
  for (const [id, preis] of Object.entries({ laser: 500, disco: 1000, sternblick: 2000, drache: 3500, kosmos: 5000 })) {
    await shop.click('[data-item="' + id + '"]');
    rest -= preis;
    const gekauft = await shop.evaluate(() => JSON.parse(localStorage.getItem('mathe_robi_v1')));
    t.check(id + ' gekauft und angelegt', gekauft.bank === rest && gekauft.own.includes(id) &&
      gekauft.wear.gesicht === id && gekauft.wear.hut === 'portal' && gekauft.wear.antenne === 'atom');
  }
  await premium.close();

  /* Gleiches Gerät, anderes Kind: Ein lokaler Stand, der einem anderen Kind gehört, wird nicht übernommen,
     ein alter Stand ohne Besitzer schon (einmalig, beim ersten Spielen nach dem Umstieg). */
  const local = async (owner) => {
    const p = await t.newPage(t.DESK);
    await p.context().addInitScript((o) => {
      if (sessionStorage.getItem('vorbereitet')) return;
      sessionStorage.setItem('vorbereitet', '1');
      localStorage.setItem('mathe_robi_v1', JSON.stringify({ bank: 999 }));
      if (o) localStorage.setItem('game-test-owner:mathe-robi', o);
    }, owner);
    await p.goto(t.url, { waitUntil: 'load' });
    const g = await t.frame(p);
    await g.waitForSelector('#shopBank');
    return g.textContent('#shopBank');
  };
  const fremd = await local('anderes-kind');
  t.check('Stand eines anderen Kinds wird nicht übernommen', /⚙️ 0\b/.test(fremd), fremd);
  const alt = await local(null);
  t.check('Alter Stand ohne Besitzer wird übernommen', /999/.test(alt), alt);

  /* Werkstatt mit Superkräften (Handy hoch): Stand vom Server mit allen Kräften, Gleitschirm aus. */
  const KRAEFTE = ['federn', 'turbo', 'schirm', 'supermagnet', 'raketen', 'schildgen', 'verdoppler',
    'blase', 'panzer', 'verdreifacher', 'fluegel', 'regen'];
  const page3 = await t.newPage(t.PHONE, { states: { 'mathe-robi': {
    bank: 700, own: KRAEFTE.concat(['galaxie', 'wikinger', 'planet']), off: ['schirm'],
    wear: { farbe: 'galaxie', hut: 'wikinger', antenne: 'planet', gesicht: 'sonnenbrille' } } } });
  await page3.goto(t.url, { waitUntil: 'load' });
  const game3 = await t.frame(page3);
  await game3.goto(`${game3.url().split('?')[0]}?test`, { waitUntil: 'load' });
  await game3.waitForFunction(() => window.ROBI);
  await game3.click('#shopBtn');
  t.check('Werkstatt zeigt 12 Superkräfte', (await game3.locator('.item.kraft').count()) === 12);
  const preise = await game3.$$eval('.item.kraft', (b) => b.map((x) => x.getAttribute('data-item')));
  t.check('Superkräfte nach Preis: Verdreifacher zwischen 5000 und 10 000, Flügel und Zahnrad-Regen am Ende',
    preise.indexOf('verdreifacher') > preise.indexOf('panzer') && preise.slice(-2).join() === 'fluegel,regen', preise.join());
  t.check('Gleitschirm aus, Sprungfedern an', (await game3.textContent('[data-item="schirm"]')).includes('aus') &&
    (await game3.getAttribute('[data-item="federn"]', 'class')).includes(' on'));
  t.check('Nicht gekaufte Sonnenbrille wird nicht getragen', (await game3.getAttribute('[data-item="gesicht-ohne"]', 'class')).includes(' on'));
  await game3.click('[data-item="schirm"]');
  await game3.click('[data-item="astronaut"]');
  const st3 = await game3.evaluate(() => JSON.parse(localStorage.getItem('mathe_robi_v1')));
  t.check('Gleitschirm eingeschaltet und Raumhelm für 600 gekauft', st3.off.length === 0 && st3.bank === 100 && st3.own.includes('astronaut') && st3.wear.hut === 'astronaut', JSON.stringify({ off: st3.off, bank: st3.bank, hut: st3.wear.hut }));
  await game3.click('[data-item="diamant"]');
  t.check('Zu teuer: Hinweis, wie viele Zahnräder fehlen', /fehlen dir noch 900/.test(await game3.textContent('#shopMsg')));
  await game3.locator('[data-item="fluegel"]').scrollIntoViewIfNeeded();
  await t.shot(page3, 'werkstatt-handy');

  /* Ein ganzes Level mit allen Superkräften (Handy quer). */
  const page4 = await t.newPage(t.PHONE_QUER, { states: { 'mathe-robi': { bank: 0, own: KRAEFTE.concat(['lava', 'ballon', 'heldenmaske']),
    wear: { farbe: 'lava', antenne: 'ballon', gesicht: 'heldenmaske' } } } });
  await page4.goto(t.url, { waitUntil: 'load' });
  const game4 = await t.frame(page4);
  await game4.goto(`${game4.url().split('?')[0]}?test`, { waitUntil: 'load' });
  await game4.waitForFunction(() => window.ROBI);
  await game4.click('[data-topic="plus"]');
  const k = await game4.evaluate(() => { const G = ROBI.game(); return { k: G.k, power: G.power }; });
  t.check('Superkräfte im Spiel aktiv (Schild, Magnet, Doppelsprung von Anfang an)',
    KRAEFTE.every((id) => k.k[id]) && k.power.shield && k.power.magnet && k.power.double, JSON.stringify(k));
  /* Sprungfedern: Robi springt höher als ohne (ohne: etwa 140 Pixel). */
  const hoch = await game4.evaluate(async () => {
    const G = ROBI.game(), p = G.p, y0 = p.y;
    let min = y0; ROBI.speed = 4; ROBI.input.jumpPressed = true;
    ROBI.step = () => { min = Math.min(min, ROBI.game().p.y); };
    await new Promise((r) => setTimeout(r, 400));
    ROBI.step = null;
    return Math.round(y0 - min);
  });
  t.check('Sprungfedern: Robi springt höher', hoch > 170, `${hoch} Pixel`);
  await game4.evaluate(() => { ROBI.speed = 1; const G = ROBI.game(); G.p.x = G.L.stations[0].x0 - 80; G.p.y = 90; G.p.vy = 0; ROBI.input.jumpHeld = true; });
  await game4.waitForTimeout(150);
  const gleit = await game4.evaluate(() => { const p = ROBI.game().p; return { glide: p.glide, vy: Math.round(p.vy) }; });
  t.check('Gleitschirm: Sprung-Knopf festhalten bremst den Fall', gleit.glide && gleit.vy <= 95, JSON.stringify(gleit));
  await t.shot(page4, 'superkraefte-handy-quer');

  /* Die Superkräfte für 5000, 7500 und 10 000 Zahnräder einzeln. Robi steht dazu wieder am Anfang. */
  const neu = await game4.evaluate(async () => {
    const G = ROBI.game(), p = G.p, T = 40, GY = 320, wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const start = async () => { p.x = 3 * T; p.y = GY - p.h; p.vx = 0; p.vy = 0; p.inv = 0; await wait(120); };
    ROBI.input.jumpHeld = false; ROBI.speed = 1;
    await start();
    /* Rempel-Panzer: Ein Gegner läuft Robi direkt in die Seite. */
    const e = G.L.enemies.find((x) => x.alive), g0 = G.gears;
    e.x = p.x + 6; e.y = p.y + p.h - e.h; e.vx = 0; e.min = e.x - 2; e.max = e.x + e.w + 2;
    await wait(100);
    const panzer = { gegnerWeg: !e.alive, robiOk: p.dead <= 0 && G.fade === 0, zahnraeder: G.gears - g0 };
    /* Rettungs-Blase: Robi fällt mitten in eine Grube und schwebt zurück auf den Boden – ohne Abblenden. */
    await start();
    const pit = G.L.pits[0], safe = { x: G.safe.x, y: G.safe.y };
    p.x = pit.x + pit.w / 2 - p.w / 2; p.y = GY + 40; p.vy = 300;
    await wait(150);
    const blaseUnterwegs = !!p.bubble;
    await wait(1400);
    const blase = { unterwegs: blaseUnterwegs, zurueck: !p.bubble && p.onGround && Math.abs(p.x - safe.x) < 3, fade: G.fade };
    /* Flügel: Sprung und dann in der Luft dreimal tippen – Robi steigt viel höher als mit einem Sprung. */
    await start();
    const y0 = p.y; let min = y0;
    ROBI.step = () => { min = Math.min(min, p.y); };
    for (let i = 0; i < 4; i++) { ROBI.input.jumpPressed = true; await wait(170); }
    const flug = Math.round(y0 - min);
    await wait(80);
    const fluegelImBild = { flug, inDerLuft: !p.onGround };
    ROBI.step = null;
    /* Zahnrad-Regen: Aufgabe 1 beim ersten Versuch richtig → 8 Zahnräder fallen und bleiben liegen. */
    await start();
    const st = G.L.stations[0], n0 = G.L.gears.length;
    ROBI.bump(st.blocks.find((b) => b.value === st.q.ans));
    const neue = G.L.gears.slice(n0), fallen = neue.filter((g) => g.fall).length;
    // Bei niedriger Bildrate läuft die Spielzeit langsamer als die Wanduhr.
    const bis = G.time + 1.5, timeout = Date.now() + 10000;
    while (G.time < bis && Date.now() < timeout && neue.some(g => g.fall && !g.got)) await wait(50);
    /* Der Super-Magnet sammelt manche schon im Fallen ein – die zählen auch. */
    const regen = { neu: neue.length, fallen, liegen: neue.every((g) => !g.fall || g.got), hud: document.getElementById('gears').textContent };
    return { panzer, blase, fluegelImBild, regen };
  });
  t.check('Rempel-Panzer: Gegner purzelt um, Robi bleibt heil, 3 Zahnräder dank Verdreifacher',
    neu.panzer.gegnerWeg && neu.panzer.robiOk && neu.panzer.zahnraeder === 3, JSON.stringify(neu.panzer));
  t.check('Rettungs-Blase: aus der Grube zurück auf sicheren Boden, ohne Abblenden',
    neu.blase.unterwegs && neu.blase.zurueck && neu.blase.fade === 0, JSON.stringify(neu.blase));
  t.check('Flügel: in der Luft mehrmals springen, Robi steigt über 250 Pixel', neu.fluegelImBild.flug > 250, JSON.stringify(neu.fluegelImBild));
  t.check('Zahnrad-Regen: 8 Zahnräder fallen nach richtiger Antwort und bleiben liegen',
    neu.regen.neu === 8 && neu.regen.fallen === 8 && neu.regen.liegen, JSON.stringify(neu.regen));
  t.check('Verdreifacher: Anzeige „×3“', /×3/.test(neu.regen.hud), neu.regen.hud);
  /* Flügel im Bild: Robi fliegt (Handy quer). */
  await game4.evaluate(async () => {
    const p = ROBI.game().p; p.x = 3 * 40; p.y = 320 - p.h; p.vx = 0; p.vy = 0;
    for (let i = 0; i < 3; i++) { ROBI.input.jumpPressed = true; await new Promise((r) => setTimeout(r, 150)); }
  });
  await t.shot(page4, 'fluegel-handy-quer');
  await game4.evaluate(() => { ROBI.input.jumpHeld = false; const p = ROBI.game().p; p.x = 3 * 40; p.y = 320 - p.h; p.vx = 0; p.vy = 0; });
  await bot(game4, false);
  const r4 = await bisZumZiel(game4);
  t.check('Level mit allen Superkräften durchgespielt', r4.s.mode === 'win', r4.why);
  if (r4.s.mode === 'win') {
    const end = await game4.evaluate(() => ({ gears: ROBI.game().gears, bank: JSON.parse(localStorage.getItem('mathe_robi_v1')).bank }));
    t.check('Zahnrad-Verdreifacher geht vor Verdoppler: durch 3 teilbar, landet auf dem Konto', end.gears > 0 && end.gears % 3 === 0 && end.bank === end.gears, JSON.stringify(end));
  }
}
