/* Durchspiel-Test für „Känguru-Training“. Aufruf: node tools/spieltest.js kaenguru
   Das Spiel bietet einen Zugang window.SPIEL (aufgaben, jahre, loop, runde(), state(), stand(), sprungBild(t)).
   Geprüft: die Aufgabendaten (16 Jahre × 24 Aufgaben, Lösung A–E, Bild vorhanden), Start-Bildschirm, Leiste und
   Pause des Kits, eine ganze Runde (Computer und Handy: Training mit 12 Aufgaben, Handy quer: Wettbewerb 2024 mit 24)
   mit allen Antwortarten – zuerst falsch und dann richtig, auslassen, falsch und Lösung zeigen, richtig –,
   die Punkte nach den Känguru-Regeln, Kängurusprung, Lupe, Gewinn-Bildschirm mit Antwortbogen, gespeichertes
   Ergebnis (Hundertstel, Variante), Spielstand (gesehene Aufgaben) und „Nochmal spielen“.
   Fotografiert werden die Aufgabe und die laufende Szene (Känguru im Sprung) auf Handy hoch und quer. */
import fs from 'node:fs';
import path from 'node:path';

export default async function (t) {
  const plan = [['computer', t.DESK, null], ['handy', t.PHONE, null], ['handy-quer', t.PHONE_QUER, 2024]];
  for (const [size, options, jahr] of plan) {
    const page = await t.newPage(options);
    await page.goto(t.url, { waitUntil: 'load' });
    const game = await t.frame(page);
    await game.waitForFunction(() => window.SPIEL);
    if (size === 'computer') await pruefeDaten(t, game);

    t.check(`${size}: Start-Bildschirm mit „🏠 Alle Spiele“`, await game.locator('[data-screen="start"] a[href="../../#/"][target="_top"]').isVisible());
    if (size === 'handy') await t.shot(page, 'start-handy');
    /* Hüpfen im Zeitraffer, damit der Test schnell bleibt */
    await game.evaluate(() => { SPIEL.loop.timeScale = 8; });
    if (jahr) {
      await game.click('[data-action="wettbewerb"]');
      t.check(`${size}: Jahr-Auswahl mit ${16} Jahren`, (await game.locator('#jahre button').count()) === 16);
      await game.click(`#jahre button[data-jahr="${jahr}"]`);
    } else {
      await game.click('[data-action="training"]');
    }
    await game.waitForSelector('[data-screen="frage"]', { state: 'visible' });
    const runde = await game.evaluate(() => SPIEL.runde());
    const n = jahr ? 24 : 12;
    t.check(`${size}: Runde mit ${n} Aufgaben, erst 3-, dann 4-, dann 5-Punkte-Aufgaben`,
      runde.length === n && runde.every((a, i) => a.punkte === 3 + Math.floor(i / (n / 3))) && (!jahr || runde.every((a) => a.jahr === jahr)),
      runde.map((a) => a.id).join(' '));

    /* Leiste und Pause aus dem Kit */
    t.check(`${size}: Leiste mit Pause, Ton und Alle Spiele`,
      await game.locator('.gt-bar [aria-label="Pause"]').isVisible() && await game.locator('.gt-bar a[href="../../#/"][target="_top"]').isVisible());
    await game.click('.gt-bar [aria-label="Pause"]');
    t.check(`${size}: Pause-Fenster`, await game.locator('[data-gt="pause"]').isVisible());
    await game.click('[data-gt="weiter"]');
    t.check(`${size}: weiter nach der Pause`, await game.locator('[data-gt="pause"]').isHidden());

    /* Bild der ersten Aufgabe geladen, Knöpfe groß genug, Lupe */
    await game.waitForFunction(() => document.getElementById('bild').complete && document.getElementById('bild').naturalWidth > 0);
    const box = await game.locator('#antworten .gt-option').first().boundingBox();
    t.check(`${size}: Antwortknöpfe groß genug`, box && box.width >= 48 && box.height >= 48, box && `${Math.round(box.width)}×${Math.round(box.height)}`);
    const bildBreite = await game.locator('#bild').boundingBox();
    await game.click('#lupe');
    const gross = await game.locator('#bild').boundingBox();
    t.check(`${size}: Lupe macht die Aufgabe größer`, gross.width > bildBreite.width * 1.8, `${Math.round(bildBreite.width)} → ${Math.round(gross.width)} px`);
    await game.click('#lupe');
    if (size !== 'computer') await t.shot(page, `aufgabe-${size}`);

    let viertel = n * 4, sprung = 0, bester = 0;
    const option = (b) => game.locator(`#antworten .gt-option[data-b="${b}"]`);
    const falsch = (a) => 'ABCDE'.replace(a.loesung, '')[0];
    for (let i = 0; i < n; i++) {
      if (i > 0) await game.waitForFunction((k) => SPIEL.state().phase === 'frage' && SPIEL.state().index === k, i);
      const a = runde[i];
      const fb = () => game.textContent('#rueckmeldung');
      if (i === 0) {
        /* zuerst falsch: −¼ der Punkte, freundlicher Hinweis, neuer Versuch */
        await option(falsch(a)).click();
        const text = await fb();
        t.check(`${size}: falsche Antwort → freundlicher Hinweis, neuer Versuch`, text.startsWith('🤔') && text.includes('Versuch es noch einmal'), text);
        t.check(`${size}: nach falscher Antwort „Lösung zeigen“ statt „Auslassen“`,
          await game.locator('[data-action="loesung"]').isVisible() && await game.locator('[data-action="auslassen"]').isHidden());
        await option(a.loesung).click();
        t.check(`${size}: danach richtig → keine Punkte mehr`, (await fb()).includes('nur für die erste Antwort'));
        viertel -= a.punkte; sprung = 0;
      } else if (i === 1) {
        await game.click('[data-action="auslassen"]');
        t.check(`${size}: Auslassen zeigt die Lösung`, (await fb()).includes(`(${a.loesung})`) && await option(a.loesung).evaluate((b) => b.classList.contains('kg-loesung')));
        sprung = 0;
      } else if (i === 2) {
        await option(falsch(a)).click();
        await game.click('[data-action="loesung"]');
        t.check(`${size}: „Lösung zeigen“ markiert die richtige Antwort`, await option(a.loesung).evaluate((b) => b.classList.contains('kg-loesung')));
        viertel -= a.punkte; sprung = 0;
      } else {
        /* richtig – am Computer mit der Taste */
        if (size === 'computer' && i === 3) await page.keyboard.press(`Key${a.loesung}`);
        else await option(a.loesung).click();
        viertel += a.punkte * 4; sprung++; bester = Math.max(bester, sprung);
        if (i === 3) t.check(`${size}: richtig → Punkte`, (await fb()).startsWith(`✅ Richtig! +${a.punkte}`), await fb());
      }
      const st = await game.evaluate(() => SPIEL.state());
      if (st.viertel !== viertel || st.sprung !== sprung) t.check(`${size}: Punkte nach Aufgabe ${i + 1}`, false, `${st.viertel} statt ${viertel} Viertel, Sprung ${st.sprung} statt ${sprung}`);
      if (i === 4 && size !== 'computer') {
        /* laufende Szene: Weiter, dann das Känguru mitten im Sprung anhalten und fotografieren */
        await game.evaluate(() => { SPIEL.loop.timeScale = 0; });
        await game.click('[data-action="weiter"]');
        await game.evaluate(() => SPIEL.sprungBild(0.45));
        await t.shot(page, `spiel-${size}`);
        await game.evaluate(() => { SPIEL.loop.timeScale = 8; });
        continue;
      }
      await game.click('[data-action="weiter"]');
    }

    await game.waitForSelector('[data-screen="ende"]', { state: 'visible' });
    const st = await game.evaluate(() => SPIEL.state());
    t.check(`${size}: Punkte nach den Känguru-Regeln (${viertel / 4})`, st.viertel === viertel, `${st.viertel / 4}`);
    t.check(`${size}: Kängurusprung ${bester}`, st.besterSprung === bester && (await game.textContent('#ende-sprung')).includes(String(bester)));
    t.check(`${size}: Gewinn-Bildschirm mit „🏠 Alle Spiele“ und Antwortbogen`,
      await game.locator('[data-screen="ende"] a[href="../../#/"]').isVisible() && (await game.locator('#bogen button').count()) === n);
    await page.waitForSelector('.html-game-toast');
    const sc = page.scores[0];
    t.check(`${size}: Ergebnis gespeichert (Hundertstel, Variante, Zeit)`,
      page.scores.length === 1 && sc.game_key === 'kaenguru' && sc.points === viertel * 25 && sc.variant === (jahr ? 'wettbewerb' : 'training') && sc.seconds >= 1,
      JSON.stringify(page.scores));
    /* Die App speichert den Spielstand gesammelt nach etwa 1 Sekunde in game_states */
    const voll = (r) => r && r.game_key === 'kaenguru' && runde.every((a) => r.data.gesehen.includes(a.id)) && (!jahr || r.data.jahre[jahr] === true);
    for (let k = 0; k < 40 && !voll(page.states.at(-1)); k++) await page.waitForTimeout(100);
    const stand = page.states.at(-1);
    t.check(`${size}: Spielstand merkt die gesehenen Aufgaben`, voll(stand), stand && JSON.stringify(stand.data).slice(0, 120));
    await t.shot(page, `ende-${size}`);

    /* Antwortbogen: Aufgabe mit Lösung ansehen, zurück zum Ergebnis */
    await game.locator('#bogen button').nth(1).click();
    t.check(`${size}: Aufgabe aus dem Antwortbogen mit Lösung`, await game.locator('[data-screen="frage"]').isVisible()
      && await option(runde[1].loesung).evaluate((b) => b.classList.contains('kg-loesung')));
    await game.click('[data-action="zum-ergebnis"]');
    t.check(`${size}: zurück zum Ergebnis`, await game.locator('[data-screen="ende"]').isVisible());

    await game.click('[data-action="nochmal"]');
    t.check(`${size}: „Nochmal spielen“ führt zur Auswahl`, await game.locator('[data-screen="start"]').isVisible() && (await game.evaluate(() => SPIEL.state().phase)) === 'menu');
    if (!jahr) {
      /* Training danach: neue Aufgaben zuerst */
      await game.click('[data-action="training"]');
      await game.waitForSelector('[data-screen="frage"]', { state: 'visible' });
      const neu = await game.evaluate(() => SPIEL.runde().map((a) => a.id));
      t.check(`${size}: nächstes Training nimmt neue Aufgaben`, neu.every((id) => !runde.some((a) => a.id === id)));
    }
  }
}

async function pruefeDaten(t, game) {
  const { aufgaben, jahre } = await game.evaluate(() => ({ aufgaben: SPIEL.aufgaben, jahre: SPIEL.jahre }));
  t.check('16 Jahrgänge mit je 24 Aufgaben', jahre.length === 16 && jahre.every((j) => aufgaben.filter((a) => a.jahr === j).length === 24), jahre.join(' '));
  const ids = new Set(aufgaben.map((a) => a.id));
  t.check('jede Aufgabe einmal, Lösung A–E, 3/4/5 Punkte, Bildgröße bekannt', ids.size === aufgaben.length
    && aufgaben.every((a) => /^[A-E]$/.test(a.loesung) && [3, 4, 5].includes(a.punkte) && a.w > 500 && a.h > 80));
  const dir = path.join(process.cwd(), 'public/games/kaenguru');
  const fehlt = aufgaben.filter((a) => !fs.existsSync(path.join(dir, a.bild)));
  t.check('zu jeder Aufgabe gibt es das Bild', fehlt.length === 0, fehlt.map((a) => a.id).join(' '));
}
