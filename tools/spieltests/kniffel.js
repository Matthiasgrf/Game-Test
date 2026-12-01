/* Durchspiel-Test für „Kniffel“ (Punkteblock). Aufruf: node tools/spieltest.js kniffel
   Das Spiel bietet einen Zugang window.SPIEL (kategorien, punkte(key, würfel), state(), setzeWuerfel(w), eintragen(p, key, v)).
   Geprüft wird: Wertung aller Felder (echte Kniffel-Regeln), auf Computer, Handy hoch und quer: Start-Bildschirm
   (Anzahl 1–4, Namen, Würfel-Art), Leiste und Pause aus dem Kit, Eintragen mit echten Würfeln (Fenster mit
   Auswahl, Würfel-Hilfe für 3er-Pasch), Würfel in der App (würfeln, halten, Vorschau im Block, Streichen),
   wer dran ist, Rückgängig, Bonus ab 63, kompletter Block passt ohne Scrollen auf den Bildschirm, Rangliste am
   Ende, nichts gespeichert, „Nochmal spielen“ – und der laufende Block als Screenshot. */
export default async function (t) {
  for (const [size, options, modus, anzahl] of [
    ['computer', t.DESK, 'app', 2],
    ['handy', t.PHONE, 'echt', 4],
    ['handy-quer', t.PHONE_QUER, 'app', 3],
    ['handy-app', t.PHONE, 'app', 4],
  ]) {
    const page = await t.newPage(options);
    await page.goto(t.url, { waitUntil: 'load' });
    const game = await t.frame(page);
    await game.waitForFunction(() => window.SPIEL);

    if (size === 'computer') {
      const w = await game.evaluate(() => {
        const p = SPIEL.punkte;
        return {
          einer: p('n1', [1, 1, 3, 1, 6]), sechser: p('n6', [6, 6, 6, 2, 6]),
          dreier: p('dreier', [4, 4, 4, 2, 5]), keinDreier: p('dreier', [4, 4, 3, 2, 5]),
          vierer: p('vierer', [2, 2, 2, 2, 6]), keinVierer: p('vierer', [2, 2, 2, 6, 6]),
          full: p('full', [3, 3, 5, 5, 5]), keinFull: p('full', [5, 5, 5, 5, 5]),
          klein: p('klein', [1, 3, 4, 5, 6]), klein2: p('klein', [3, 4, 2, 1, 1]), keineKlein: p('klein', [1, 2, 3, 5, 6]),
          gross: p('gross', [2, 3, 4, 5, 6]), keineGross: p('gross', [1, 2, 3, 4, 6]),
          kniffel: p('kniffel', [6, 6, 6, 6, 6]), keinKniffel: p('kniffel', [6, 6, 6, 6, 5]), chance: p('chance', [1, 2, 3, 4, 6]),
        };
      });
      const soll = { einer: 3, sechser: 24, dreier: 19, keinDreier: 0, vierer: 14, keinVierer: 0, full: 25, keinFull: 0, klein: 30, klein2: 30, keineKlein: 0, gross: 40, keineGross: 0, kniffel: 50, keinKniffel: 0, chance: 16 };
      t.check('Wertung aller Felder nach Kniffel-Regeln', JSON.stringify(w) === JSON.stringify(soll), JSON.stringify(w));
      t.check('13 Felder im Block', (await game.evaluate(() => SPIEL.kategorien.length)) === 13);
    }

    /* Start: Anzahl, Namen, Würfel-Art */
    t.check(`${size}: Start-Bildschirm mit „🏠 Alle Spiele“`, await game.locator('[data-screen="start"] a[href="../../#/"][target="_top"]').isVisible());
    await game.click(`#anzahl [data-n="${anzahl}"]`);
    t.check(`${size}: ${anzahl} Namensfelder`, (await game.locator('#namen input').count()) === anzahl);
    const namen = ['Anna', 'Ben', 'Oma Rosi', 'Lukas'].slice(0, anzahl);
    for (let i = 0; i < anzahl; i++) if (i !== 1) await game.fill(`#namen input[data-i="${i}"]`, namen[i]);
    namen[1] = 'Spieler 2';   // leer gelassen → Standardname
    await game.click(`#modus [data-modus="${modus}"]`);
    if (size === 'handy') await t.shot(page, 'start-handy');
    await game.click('[data-action="start"]');
    await game.waitForFunction(() => SPIEL.state().phase === 'play');
    const s0 = await game.evaluate(() => SPIEL.state());
    t.check(`${size}: Spieler mit Namen (leer → „Spieler 2“)`, JSON.stringify(s0.namen) === JSON.stringify(namen), JSON.stringify(s0.namen));
    t.check(`${size}: Block passt ohne Scrollen`, !s0.eng && s0.rowH >= 30, `Zeilenhöhe ${s0.rowH}`);
    const passt = await game.evaluate(() => [...document.querySelectorAll('.feld, .kopf')].every((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1; }));
    t.check(`${size}: alle Felder sichtbar im Bildschirm`, passt);
    const zelle = await game.locator('.feld[data-p="0"][data-key="n1"]').boundingBox();
    t.check(`${size}: Felder groß genug zum Antippen`, zelle.width >= 44 && zelle.height >= 30, `${Math.round(zelle.width)}×${Math.round(zelle.height)}`);

    /* Leiste und Pause aus dem Kit */
    t.check(`${size}: Leiste mit Pause, Ton und Alle Spiele`,
      await game.locator('.gt-bar [aria-label="Pause"]').isVisible() && await game.locator('.gt-bar a[href="../../#/"][target="_top"]').isVisible());
    await game.click('.gt-bar [aria-label="Pause"]');
    t.check(`${size}: Pause-Fenster mit „Neues Spiel“`, await game.locator('[data-gt="pause"]').isVisible() && await game.locator('[data-gt="pause"] button', { hasText: 'Neues Spiel' }).isVisible());
    await game.click('[data-gt="weiter"]');
    t.check(`${size}: weiter nach der Pause`, await game.locator('[data-gt="pause"]').isHidden());

    if (modus === 'echt') {
      /* Feld antippen → Auswahl → eingetragen, der Nächste ist dran */
      await game.click('.feld[data-p="0"][data-key="n3"]');
      await game.waitForSelector('[data-screen="eintrag"]', { state: 'visible' });
      t.check(`${size}: Fenster zeigt 0–5 Dreier`, (await game.locator('#optionen .gt-option').count()) === 6);
      await game.click('#optionen [data-wert="9"]');
      let s = await game.evaluate(() => SPIEL.state());
      t.check(`${size}: 9 bei Dreier eingetragen, Spieler 2 ist dran`, s.punkte[0].n3 === 9 && s.dran === 1, JSON.stringify(s.punkte[0]));
      t.check(`${size}: Feld zeigt 9`, (await game.textContent('.feld[data-p="0"][data-key="n3"]')) === '9');
      /* 3er-Pasch mit der Würfel-Hilfe: 5 Würfel antippen */
      await game.click('.feld[data-p="1"][data-key="dreier"]');
      for (const w of [5, 5, 2, 5, 6]) await game.click(`#augen button:nth-child(${w})`);
      await t.shot(page, `eintrag-${size}`);
      t.check(`${size}: Hilfe rechnet 3er-Pasch (23)`, (await game.textContent('#hilfe-ok')).includes('23'));
      await game.click('#hilfe-ok');
      /* Full House streichen, Kniffel geschafft */
      await game.click('.feld[data-p="2"][data-key="full"]');
      await game.click('#optionen [data-wert="0"]');
      await game.click('.feld[data-p="3"][data-key="kniffel"]');
      await game.click('#optionen [data-wert="50"]');
      s = await game.evaluate(() => SPIEL.state());
      t.check(`${size}: 23 / gestrichen / 50 eingetragen, wieder Spieler 1 dran`, s.punkte[1].dreier === 23 && s.punkte[2].full === 0 && s.punkte[3].kniffel === 50 && s.dran === 0, JSON.stringify(s.punkte));
      t.check(`${size}: gestrichen wird als „—“ gezeigt`, (await game.textContent('.feld[data-p="2"][data-key="full"]')) === '—');
      /* Rückgängig */
      await game.click('#zurueck');
      s = await game.evaluate(() => SPIEL.state());
      t.check(`${size}: Rückgängig nimmt den Kniffel zurück`, s.punkte[3].kniffel === undefined && s.dran === 3);
      await game.click('.feld[data-p="3"][data-key="kniffel"]');
      await game.click('#optionen [data-wert="50"]');
      /* Eintrag ändern und leeren */
      await game.click('.feld[data-p="0"][data-key="n3"]');
      t.check(`${size}: Fenster zeigt „Feld leeren“ bei vollem Feld`, await game.locator('[data-action="leeren"]').isVisible());
      await game.click('#optionen [data-wert="12"]');
      t.check(`${size}: Eintrag geändert (12), Spieler 1 bleibt dran`, await game.evaluate(() => SPIEL.state().punkte[0].n3 === 12 && SPIEL.state().dran === 0));
      /* noch ein paar Werte für ein echtes Bild */
      await game.evaluate(() => {
        [[0, 'n1', 3], [1, 'n1', 2], [2, 'n1', 4], [3, 'n6', 24], [0, 'chance', 22], [1, 'n5', 15], [2, 'klein', 30], [3, 'n4', 12]].forEach(([p, k, v]) => SPIEL.eintragen(p, k, v));
      });
    } else {
      /* Würfel in der App */
      t.check(`${size}: Würfelschale sichtbar`, await game.locator('#schale').isVisible());
      const wb = await game.locator('#wuerfel-reihe .wuerfel').first().boundingBox();
      t.check(`${size}: Würfel groß genug`, wb.width >= 44, `${Math.round(wb.width)} px`);
      await game.click('.feld[data-p="0"][data-key="n1"]');
      t.check(`${size}: ohne Wurf kein Eintrag`, await game.evaluate(() => SPIEL.state().punkte[0].n1 === undefined));
      if (size === 'computer') { await game.evaluate(() => document.activeElement?.blur()); await page.keyboard.press('Space'); } else await game.click('#wuerfeln');
      await game.waitForFunction(() => SPIEL.state().wurf === 1 && !SPIEL.state().rollt && SPIEL.state().wuerfel.every((w) => w >= 1 && w <= 6));
      t.check(`${size}: gewürfelt (${size === 'computer' ? 'Leertaste' : 'Knopf'})`, true);
      /* zwei Würfel halten, nochmal würfeln: die gehaltenen bleiben */
      const vorher = await game.evaluate(() => SPIEL.state().wuerfel);
      await game.click('#wuerfel-reihe .wuerfel:nth-child(1)');
      await game.click('#wuerfel-reihe .wuerfel:nth-child(3)');
      await game.click('#wuerfeln');
      await game.waitForFunction(() => SPIEL.state().wurf === 2 && !SPIEL.state().rollt);
      const nachher = await game.evaluate(() => SPIEL.state());
      t.check(`${size}: gehaltene Würfel bleiben liegen`, nachher.wuerfel[0] === vorher[0] && nachher.wuerfel[2] === vorher[2] && nachher.halten[0] && nachher.halten[2]);
      await game.click('#wuerfeln');
      await game.waitForFunction(() => SPIEL.state().wurf === 3 && !SPIEL.state().rollt);
      t.check(`${size}: nach 3 Würfen ist Schluss`, await game.locator('#wuerfeln').isDisabled());
      /* Vorschau im Block, antippen trägt ein */
      await game.evaluate(() => SPIEL.setzeWuerfel([5, 5, 5, 2, 2]));
      t.check(`${size}: Vorschau zeigt Full House 25 und 3er-Pasch 19`,
        (await game.textContent('.feld[data-p="0"][data-key="full"]')) === '25' && (await game.textContent('.feld[data-p="0"][data-key="dreier"]')) === '19');
      await t.shot(page, `wurf-${size}`);
      await game.click('.feld[data-p="0"][data-key="full"]');
      let s = await game.evaluate(() => SPIEL.state());
      t.check(`${size}: Full House 25 eingetragen, Ben ist dran, neue Würfel`, s.punkte[0].full === 25 && s.dran === 1 && s.wurf === 0);
      /* fremdes Feld: nicht dran */
      await game.evaluate(() => SPIEL.setzeWuerfel([1, 2, 3, 4, 6]));
      await game.click('.feld[data-p="0"][data-key="klein"]');
      t.check(`${size}: Feld eines anderen Spielers bleibt leer`, await game.evaluate(() => SPIEL.state().punkte[0].klein === undefined));
      /* 0 Punkte → nachfragen, dann streichen */
      await game.click('.feld[data-p="1"][data-key="kniffel"]');
      await game.waitForSelector('[data-screen="eintrag"]', { state: 'visible' });
      t.check(`${size}: bei 0 Punkten wird nachgefragt`, (await game.textContent('#eintrag-regel')).includes('streichen'));
      await game.click('#optionen [data-wert="0"]');
      s = await game.evaluate(() => SPIEL.state());
      t.check(`${size}: Kniffel gestrichen, Nächster dran`, s.punkte[1].kniffel === 0 && s.dran === 2 % anzahl);
      await game.evaluate((n) => {
        const w = [[3, 3, 3, 1, 6], [6, 6, 6, 6, 2], [2, 3, 4, 5, 6], [4, 4, 4, 4, 4]];
        const k = ['n3', 'vierer', 'gross', 'kniffel'];
        for (let i = 0; i < 4; i++) { SPIEL.setzeWuerfel(w[i]); SPIEL.eintragen(SPIEL.state().dran, k[i], SPIEL.punkte(k[i], w[i])); }
        SPIEL.setzeWuerfel([6, 6, 6, 3, 6]);
      }, anzahl);
    }
    await t.shot(page, `spiel-${size}`);

    /* Rest des Blocks füllen: Spieler 1 bekommt oben genau 63 (Bonus), der letzte Eintrag per Antippen */
    const ziel = { p: anzahl - 1, key: 'chance' };
    await game.evaluate(({ p, key }) => {
      const oben = { n1: 3, n2: 6, n3: 9, n4: 12, n5: 15, n6: 18 };
      const st = SPIEL.state();
      for (let q = 0; q < st.namen.length; q++) {
        for (const k of SPIEL.kategorien) {
          if (q === p && k.key === key) continue;
          if (SPIEL.state().punkte[q][k.key] !== undefined && !(q === 0 && k.art === 'oben')) continue;
          const v = k.art === 'oben' ? (q === 0 ? oben[k.key] : k.augen * 2) : k.art === 'fest' ? 0 : 20;
          SPIEL.eintragen(q, k.key, v);
        }
      }
    }, ziel);
    const s1 = await game.evaluate(() => SPIEL.state());
    t.check(`${size}: Bonus +35 bei genau 63 oben`, s1.summen[0].oben === 63 && s1.summen[0].bonus === 35, JSON.stringify(s1.summen[0]));
    t.check(`${size}: Bonus-Zeile zeigt +35`, (await game.locator('.bonus').first().textContent()).includes('+35'));
    t.check(`${size}: Summe im Kopf = oben + Bonus + unten`, (await game.locator('.teil-oben .kopf .summe').first().textContent()) === String(s1.summen[0].gesamt));
    if (modus === 'app') {
      await game.evaluate(() => SPIEL.setzeWuerfel([1, 1, 1, 1, 2]));   // Chance: 6
    }
    t.check(`${size}: zuletzt ist der Spieler mit dem freien Feld dran`, s1.dran === ziel.p, `dran ${s1.dran}`);
    await game.click(`.feld[data-p="${ziel.p}"][data-key="${ziel.key}"]`);
    if (await game.locator('[data-screen="eintrag"]').isVisible()) {
      await game.locator(`#optionen .gt-option`).first().click();
    }
    await game.waitForSelector('[data-screen="ende"]', { state: 'visible' });
    const s2 = await game.evaluate(() => SPIEL.state());
    t.check(`${size}: Rangliste mit allen ${anzahl} Spielern`, (await game.locator('#rangliste li').count()) === anzahl);
    const best = Math.max(...s2.summen.map((x) => x.gesamt));
    t.check(`${size}: erster Platz hat die meisten Punkte`, (await game.locator('#rangliste li .pkt').first().textContent()) === String(best));
    t.check(`${size}: Gewinn-Bildschirm mit „🏠 Alle Spiele“`, await game.locator('[data-screen="ende"] a[href="../../#/"]').isVisible());
    await t.shot(page, `ende-${size}`);
    t.check(`${size}: nichts gespeichert (keine Bestenliste)`, page.scores.length === 0, JSON.stringify(page.scores));
    t.check(`${size}: kein Spielstand gespeichert`, Object.keys(page.states || {}).length === 0, JSON.stringify(page.states));

    /* Block ansehen, Ergebnis wieder öffnen, nochmal mit denselben Spielern */
    await game.click('[data-action="block"]');
    t.check(`${size}: Block nach dem Spiel ansehen`, await game.locator('#block').isVisible() && await game.locator('#zum-ergebnis').isVisible());
    await game.click('#zum-ergebnis');
    await game.waitForSelector('[data-screen="ende"]', { state: 'visible' });
    await game.click('[data-action="nochmal"]');
    const s3 = await game.evaluate(() => SPIEL.state());
    t.check(`${size}: „Nochmal spielen“ – leerer Block, gleiche Namen`, s3.phase === 'play' && s3.summen.every((x) => x.gesamt === 0) && JSON.stringify(s3.namen) === JSON.stringify(namen));
    await page.close();
  }
}
