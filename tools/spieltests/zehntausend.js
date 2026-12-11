/* Durchspiel-Test für „10000“ (Würfelspiel mit 6 Würfeln). Aufruf: node tools/spieltest.js zehntausend
   Das Spiel bietet einen Zugang window.SPIEL (wertung(w), wertende(w), regeln(), state(), setzeWuerfel(w), eintragen(v)).
   Geprüft wird: Wertung (1, 5, 3–6 gleiche, Straße, 3 Paare, ungültige Auswahl), Start-Bildschirm (Anzahl 1–6,
   Namen, Würfel-Art, Hausregeln), Leiste und Pause aus dem Kit, Punkte-Tabelle, echte Würfel (Zahlenfeld,
   50er-Schritte, Einstieg, Niete, Eintrag ändern), Würfel in der App (würfeln, rauslegen, weiterwürfeln,
   alle 6 wieder frei, aufschreiben, Niete, Rückgängig), Block passt auf den Bildschirm, letzte Runde nach 10000,
   Rangliste, nichts gespeichert, „Nochmal spielen“ – und die laufende Szene als Screenshot. */
export default async function (t) {
  for (const [size, options, modus, anzahl] of [
    ['computer', t.DESK, 'app', 2],
    ['handy', t.PHONE, 'echt', 3],
    ['handy-quer', t.PHONE_QUER, 'app', 4],
    ['handy-app', t.PHONE, 'app', 2],
    ['handy-quer-echt', t.PHONE_QUER, 'echt', 6],
  ]) {
    const page = await t.newPage(options);
    await page.goto(t.url, { waitUntil: 'load' });
    const game = await t.frame(page);
    await game.waitForFunction(() => window.SPIEL);

    if (size === 'computer') {
      const w = await game.evaluate(() => {
        const p = SPIEL.wertung;
        return {
          eins: p([1]), fuenf: p([5]), einsFuenf: p([1, 5, 5]), dreiEinsen: p([1, 1, 1]), dreiVieren: p([4, 4, 4]),
          vierVieren: p([4, 4, 4, 4]), fuenfZweien: p([2, 2, 2, 2, 2]), sechsDreien: p([3, 3, 3, 3, 3, 3]),
          dreierMitEins: p([6, 6, 6, 1]), strasse: p([1, 2, 3, 4, 5, 6]), paare: p([2, 2, 4, 4, 6, 6]),
          falsch: p([2]), falsch2: p([1, 3]), falsch3: p([3, 3]),
          wertende: SPIEL.wertende([2, 3, 4, 6, 6, 2]).length, wertende2: SPIEL.wertende([1, 3, 3, 3, 4, 6]).join(','),
        };
      });
      const soll = { eins: 100, fuenf: 50, einsFuenf: 200, dreiEinsen: 1000, dreiVieren: 400, vierVieren: 800, fuenfZweien: 800, sechsDreien: 2400, dreierMitEins: 700, strasse: 2000, paare: 1500, falsch: -1, falsch2: -1, falsch3: -1, wertende: 0, wertende2: '0,1,2,3' };
      t.check('Wertung nach den 10000-Regeln', JSON.stringify(w) === JSON.stringify(soll), JSON.stringify(w));
    }

    /* Start: Anzahl, Namen, Würfel-Art, Hausregeln */
    t.check(`${size}: Start-Bildschirm mit „🏠 Alle Spiele“`, await game.locator('[data-screen="start"] a[href="../../#/"][target="_top"]').isVisible());
    await game.click(`#anzahl [data-n="${anzahl}"]`);
    t.check(`${size}: ${anzahl} Namensfelder`, (await game.locator('#namen input').count()) === anzahl);
    const namen = ['Anna', 'Ben', 'Oma Rosi', 'Lukas', 'Mia', 'Opa'].slice(0, anzahl);
    for (let i = 0; i < anzahl; i++) if (i !== 1) await game.fill(`#namen input[data-i="${i}"]`, namen[i]);
    if (anzahl > 1) namen[1] = 'Spieler 2';   // leer gelassen → Standardname
    await game.click(`#modus [data-modus="${modus}"]`);
    if (size === 'handy') {
      /* Hausregeln: Einstieg 350 */
      await game.click('#hausregeln summary');
      await game.click('[data-regel="einstieg"] [data-wert="350"]');
      t.check(`${size}: Hausregel Einstieg 350`, (await game.evaluate(() => SPIEL.regeln().einstieg)) === 350);
      await t.shot(page, 'start-handy');
    }
    /* Punkte-Tabelle vom Start aus */
    if (size === 'computer') {
      await game.click('[data-action="tabelle"]');
      t.check(`${size}: Punkte-Tabelle mit Straße 2000`, (await game.textContent('#tabelle')).includes('Straße') && (await game.textContent('#tabelle')).includes('2000'));
      await game.click('[data-action="tabelle-zu"]');
      t.check(`${size}: zurück zum Start`, await game.locator('[data-screen="start"]').isVisible());
    }
    await game.click('[data-action="start"]');
    await game.waitForFunction(() => SPIEL.state().phase === 'play');
    const s0 = await game.evaluate(() => SPIEL.state());
    t.check(`${size}: Spieler mit Namen`, JSON.stringify(s0.namen) === JSON.stringify(namen), JSON.stringify(s0.namen));

    /* Leiste und Pause aus dem Kit */
    t.check(`${size}: Leiste mit Pause, Ton und Alle Spiele`,
      await game.locator('.gt-bar [aria-label="Pause"]').isVisible() && await game.locator('.gt-bar a[href="../../#/"][target="_top"]').isVisible());
    await game.click('.gt-bar [aria-label="Pause"]');
    t.check(`${size}: Pause-Fenster mit „Neues Spiel“`, await game.locator('[data-gt="pause"]').isVisible() && await game.locator('[data-gt="pause"] button', { hasText: 'Neues Spiel' }).isVisible());
    await game.click('[data-gt="weiter"]');
    t.check(`${size}: weiter nach der Pause`, await game.locator('[data-gt="pause"]').isHidden());

    /* Alles im Bildschirm, nichts läuft über */
    const passt = await game.evaluate(() => [...document.querySelectorAll('.block, .tisch, .leiste, .wuerfel, #wuerfeln, #schreiben, #eintragen-knopf')]
      .filter((e) => e.offsetParent).every((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1; }));
    t.check(`${size}: Block und Tisch passen in den Bildschirm`, passt);

    if (modus === 'echt') {
      t.check(`${size}: kein Würfeltisch, Knopf „Punkte eintragen“`, await game.locator('#tisch').isHidden() && await game.locator('#eintragen-knopf').isVisible());
      const kb = await game.locator('#eintragen-knopf').boundingBox();
      t.check(`${size}: Knopf groß genug`, kb.height >= 56, `${Math.round(kb.height)} px`);
      /* Zahlenfeld: 75 geht nicht (50er-Schritte), 450 schon */
      await game.click('#eintragen-knopf');
      await game.waitForSelector('[data-screen="tasten"]', { state: 'visible' });
      for (const k of ['7', '5']) await game.click(`#tasten [data-taste="${k}"]`);
      t.check(`${size}: 75 lässt sich nicht eintragen`, await game.locator('#tasten-ok').isDisabled() && (await game.textContent('#tasten-hinweis')).includes('50er'));
      await game.click('#tasten [data-taste="⌫"]');
      await game.click('#tasten [data-taste="⌫"]');
      for (const k of ['4', '5', '0']) await game.click(`#tasten [data-taste="${k}"]`);
      if (size === 'handy') await t.shot(page, 'tasten-handy');
      await game.click('#tasten-ok');
      let s = await game.evaluate(() => SPIEL.state());
      t.check(`${size}: 450 eingetragen, Spieler 2 ist dran`, s.zuege[0] === 450 && s.gesamt[0] === 450 && s.dran === 1, JSON.stringify(s));
      if (size === 'handy') {
        /* Einstieg 350: 300 geht nicht */
        await game.click('#eintragen-knopf');
        for (const k of ['3', '0', '0']) await game.click(`#tasten [data-taste="${k}"]`);
        t.check(`${size}: 300 reicht nicht zum Einstieg`, await game.locator('#tasten-ok').isDisabled() && (await game.textContent('#tasten-hinweis')).includes('350'));
        await game.click('[data-action="tasten-niete"]');
      } else {
        await game.click('#niete-knopf');
      }
      s = await game.evaluate(() => SPIEL.state());
      t.check(`${size}: Niete eingetragen`, s.zuege[1] === 0 && s.dran === 2, JSON.stringify(s.zuege));
      t.check(`${size}: Niete steht im Block`, (await game.textContent('.eintrag[data-i="1"]')).includes('Niete'));
      /* Eintrag ändern: 450 → 1000 */
      await game.click('.eintrag[data-i="0"]');
      await game.waitForSelector('[data-screen="tasten"]', { state: 'visible' });
      t.check(`${size}: altes Ergebnis steht im Zahlenfeld`, (await game.textContent('#anzeige')) === '450');
      for (let i = 0; i < 3; i++) await game.click('#tasten [data-taste="⌫"]');
      await page.keyboard.type('1000');
      await page.keyboard.press('Enter');
      s = await game.evaluate(() => SPIEL.state());
      t.check(`${size}: Eintrag geändert (1000), Spieler 3 bleibt dran`, s.zuege[0] === 1000 && s.gesamt[0] === 1000 && s.dran === 2, JSON.stringify(s));
      /* Rückgängig */
      await game.click('#zurueck');
      s = await game.evaluate(() => SPIEL.state());
      t.check(`${size}: Rückgängig nimmt die Niete zurück`, s.zuege.length === 1 && s.dran === 1);
      await game.evaluate(() => { [0, 650, 300, 1200, 2000, 450, 800, 0, 1550, 500].forEach((v) => SPIEL.eintragen(v)); });
    } else {
      /* Würfel in der App */
      t.check(`${size}: Würfeltisch sichtbar`, await game.locator('#tisch').isVisible());
      t.check(`${size}: Aufschreiben erst nach dem Würfeln`, await game.locator('#schreiben').isDisabled());
      /* feste Würfel für den Test: 1, 5, 2, 3, 3, 6 */
      await game.evaluate(() => SPIEL.naechsterWurf([1, 5, 2, 3, 3, 6]));
      if (size === 'computer') { await game.evaluate(() => document.activeElement?.blur()); await page.keyboard.press('Space'); } else await game.click('#wuerfeln');
      await game.waitForFunction(() => SPIEL.state().wurf === 1 && !SPIEL.state().rollt);
      t.check(`${size}: gewürfelt (${size === 'computer' ? 'Leertaste' : 'Knopf'})`, JSON.stringify(await game.evaluate(() => SPIEL.state().wuerfel)) === '[1,5,2,3,3,6]');
      const wb = await game.locator('#wurf-feld .wuerfel').first().boundingBox();
      t.check(`${size}: 6 Würfel, groß genug`, (await game.locator('#wurf-feld .wuerfel').count()) === 6 && wb.width >= 44, `${Math.round(wb.width)} px`);
      t.check(`${size}: ohne Rauslegen kein Weiterwürfeln`, await game.locator('#wuerfeln').isDisabled() && await game.locator('#schreiben').isDisabled());
      /* falsche Auswahl: die 2 */
      await game.click('#wurf-feld .wuerfel:nth-child(3)');
      t.check(`${size}: die 2 allein bringt nichts`, (await game.textContent('#hinweis')).includes('2') && await game.locator('#wuerfeln').isDisabled());
      await game.click('#wurf-feld .wuerfel:nth-child(3)');
      /* die 1 rauslegen (Computer: Taste 1) */
      if (size === 'computer') await page.keyboard.press('1'); else await game.click('#wurf-feld .wuerfel:nth-child(1)');
      t.check(`${size}: 1 rausgelegt = 100`, (await game.textContent('#zug-punkte')).includes('100') && await game.locator('#wuerfeln').isEnabled());
      await t.shot(page, `wurf-${size}`);
      await game.evaluate(() => SPIEL.naechsterWurf([4, 4, 5, 4, 2]));
      await game.click('#wuerfeln');
      await game.waitForFunction(() => SPIEL.state().wurf === 2 && !SPIEL.state().rollt);
      let s = await game.evaluate(() => SPIEL.state());
      t.check(`${size}: mit 5 Würfeln weiter, 100 im Zug`, s.wuerfel.length === 5 && s.zugPunkte === 100 && s.raus === 1, JSON.stringify(s));
      /* 3 × 4 und eine 5: mit ✨ alle rauslegen → 100 + 450 */
      await game.click('#alle');
      s = await game.evaluate(() => SPIEL.state());
      t.check(`${size}: ✨ legt alle Würfel mit Punkten raus`, JSON.stringify(s.auswahl) === '[0,1,2,3]', JSON.stringify(s.auswahl));
      await game.evaluate(() => SPIEL.naechsterWurf([1]));
      await game.click('#wuerfeln');
      await game.waitForFunction(() => SPIEL.state().wurf === 3 && !SPIEL.state().rollt);
      /* letzter Würfel: eine 1 → alle 6 wieder frei */
      await game.click('#wurf-feld .wuerfel:nth-child(1)');
      t.check(`${size}: Knopf zeigt 6 Würfel 🔥`, (await game.textContent('#wuerfeln-text')).includes('6'));
      await game.evaluate(() => SPIEL.naechsterWurf([6, 2, 4, 1, 3, 5]));
      await game.click('#wuerfeln');
      await game.waitForFunction(() => SPIEL.state().wurf === 4 && !SPIEL.state().rollt);
      s = await game.evaluate(() => SPIEL.state());
      t.check(`${size}: alle 6 wieder frei, 650 im Zug`, s.wuerfel.length === 6 && s.zugPunkte === 650, JSON.stringify(s));
      /* Straße: aufschreiben → 650 + 2000 */
      await game.click('#alle');
      t.check(`${size}: Vorschau im Block`, (await game.textContent('.eintrag[data-dran]')).includes('2650'));
      await t.shot(page, `strasse-${size}`);
      await game.click('#schreiben');
      s = await game.evaluate(() => SPIEL.state());
      t.check(`${size}: 2650 aufgeschrieben, Spieler 2 ist dran`, s.gesamt[0] === 2650 && s.dran === 1 && s.wurf === 0, JSON.stringify(s));
      /* Spieler 2: 500 im Zug, dann Niete */
      await game.evaluate(() => SPIEL.naechsterWurf([5, 5, 5, 2, 3, 4]));
      await game.click('#wuerfeln');
      await game.waitForFunction(() => SPIEL.state().wurf === 1 && !SPIEL.state().rollt);
      t.check(`${size}: Rückgängig mitten im Zug gesperrt`, await game.locator('#zurueck').isDisabled());
      for (const i of [1, 2, 3]) await game.click(`#wurf-feld .wuerfel:nth-child(${i})`);
      await game.evaluate(() => SPIEL.naechsterWurf([2, 3, 4]));
      await game.click('#wuerfeln');
      await game.waitForSelector('#niete', { state: 'visible' });
      s = await game.evaluate(() => SPIEL.state());
      t.check(`${size}: Niete – 500 verloren, 0 eingetragen`, s.zuege[1] === 0 && s.gesamt[1] === 0 && (await game.textContent('#niete-text')).includes('500'), JSON.stringify(s));
      await t.shot(page, `niete-${size}`);
      await game.click('#niete-weiter');
      t.check(`${size}: nach der Niete ist der Nächste dran`, await game.locator('#niete').isHidden() && (await game.evaluate(() => SPIEL.state().dran)) === 2 % anzahl);
      /* Rückgängig: Niete zurück */
      await game.click('#zurueck');
      s = await game.evaluate(() => SPIEL.state());
      t.check(`${size}: Rückgängig nimmt den letzten Zug zurück`, s.zuege.length === 1 && s.dran === 1);
      await game.evaluate(() => { [0, 650, 300, 1200, 2000, 450, 800, 0, 1550, 500].forEach((v) => SPIEL.eintragen(v)); });
    }
    await t.shot(page, `spiel-${size}`);
    const blockOk = await game.evaluate(() => { const l = document.getElementById('block-liste'); return l.scrollHeight - l.scrollTop - l.clientHeight < 2; });
    t.check(`${size}: Block zeigt die neueste Runde`, blockOk);

    /* Bis 10000: Spieler 1 kommt hin, alle anderen sind noch einmal dran */
    await game.evaluate((n) => {
      let guard = 0;
      while (SPIEL.state().dran !== 0 && guard++ < 10) SPIEL.eintragen(0);
      const fehlt = 10000 - SPIEL.state().gesamt[0];
      SPIEL.eintragen(Math.ceil(fehlt / 50) * 50 + 50);
      for (let i = 1; i < n - 1; i++) SPIEL.eintragen(i === 1 ? 300 : 0);
    }, anzahl);
    let s1 = await game.evaluate(() => SPIEL.state());
    if (anzahl > 1) {
      t.check(`${size}: 10000 erreicht – letzte Runde`, s1.phase === 'play' && s1.zielIndex >= 0 && (await game.textContent('#status')).includes('🏁'), JSON.stringify(s1));
      /* letzter Spieler: Niete (echt: Knopf, App: Würfel ohne Punkte) */
      if (modus === 'echt') await game.click('#niete-knopf');
      else {
        await game.evaluate(() => SPIEL.naechsterWurf([2, 2, 3, 3, 4, 6]));
        await game.click('#wuerfeln');
      }
    }
    await game.waitForSelector('[data-screen="ende"]', { state: 'visible' });
    s1 = await game.evaluate(() => SPIEL.state());
    t.check(`${size}: Rangliste mit allen ${anzahl} Spielern`, (await game.locator('#rangliste li').count()) === anzahl);
    t.check(`${size}: erster Platz hat die meisten Punkte`, (await game.locator('#rangliste li .pkt').first().textContent()) === String(Math.max(...s1.gesamt)) && Math.max(...s1.gesamt) >= 10000);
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
    t.check(`${size}: „Nochmal spielen“ – leerer Block, gleiche Namen`, s3.phase === 'play' && s3.zuege.length === 0 && JSON.stringify(s3.namen) === JSON.stringify(namen));
    await page.close();
  }

  /* Nur Zähler: echte Würfel antippen, die App rechnet die Punkte eines Wurfs – ohne Spieler und Block */
  for (const [size, options] of [['handy-zaehler', t.PHONE], ['handy-quer-zaehler', t.PHONE_QUER], ['computer-zaehler', t.DESK]]) {
    const page = await t.newPage(options);
    await page.goto(t.url, { waitUntil: 'load' });
    const game = await t.frame(page);
    await game.waitForFunction(() => window.SPIEL);
    await game.click('#modus [data-modus="zaehler"]');
    t.check(`${size}: ohne Anzahl und Namen`, await game.locator('#spieler-wahl').isHidden());
    await game.click('[data-action="start"]');
    await game.waitForSelector('#zaehler', { state: 'visible' });
    t.check(`${size}: kein Block, kein Würfeltisch`, await game.locator('#spiel').isHidden());
    t.check(`${size}: Leiste mit Pause und Alle Spiele`, await game.locator('.gt-bar [aria-label="Pause"]').isVisible() && await game.locator('.gt-bar a[href="../../#/"][target="_top"]').isVisible());
    const passt = await game.evaluate(() => [...document.querySelectorAll('.z-blatt, .z-tisch, .z-pad button, .z-knoepfe .gt-btn')]
      .every((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1; }));
    t.check(`${size}: Zähler passt in den Bildschirm`, passt);
    const wb = await game.locator('#z-pad button').first().boundingBox();
    t.check(`${size}: Würfel zum Antippen groß genug`, wb.width >= 56, `${Math.round(wb.width)} px`);
    const tippe = async (...w) => { for (const n of w) { if (size === 'computer-zaehler') await page.keyboard.press(String(n)); else await game.click(`#z-pad [data-augen="${n}"]`); } };
    const z = () => game.evaluate(() => SPIEL.zaehler());
    /* Wurf: 1, 1, 1, 5, 2, 3 → 1050, die 2 und 3 zählen nicht */
    await tippe(1, 1, 1, 5, 2, 3);
    let st = await z();
    t.check(`${size}: 1-1-1-5 = 1050, 2 und 3 zählen nicht`, st.punkte === 1050 && (await game.textContent('#z-punkte')) === '1050'
      && (await game.locator('#z-gewaehlt .zaehlt-nicht').count()) === 2 && (await game.textContent('#z-hinweis')).includes('zählen nicht'), JSON.stringify(st));
    t.check(`${size}: höchstens 6 Würfel`, await game.locator('#z-pad button').first().isDisabled());
    await t.shot(page, `zaehler-${size}`);
    /* angetippten Würfel wieder weg */
    await game.click('#z-gewaehlt button:nth-child(5)');
    st = await z();
    t.check(`${size}: Würfel antippen = wieder weg`, st.wuerfel.length === 5 && st.punkte === 1050);
    /* zum Zug merken, nächster Wurf: Straße */
    await game.click('#z-merken');
    st = await z();
    t.check(`${size}: 1050 im Zug, Wurf leer`, st.zug === 1050 && st.wuerfel.length === 0 && (await game.textContent('#z-zug')) === '1050');
    await tippe(6, 2, 4, 1, 3, 5);
    t.check(`${size}: Straße = 2000`, (await z()).punkte === 2000 && (await game.textContent('#z-hinweis')).includes('Straße'));
    await game.click('#z-weg');
    t.check(`${size}: ⌫ nimmt den letzten Würfel weg (1-2-4-6-3: nur die 1 = 100)`, (await z()).punkte === 100);
    /* Niete */
    await game.click('#z-leeren');
    await tippe(2, 3, 4, 6);
    st = await z();
    if (size === 'handy-zaehler') await t.shot(page, `zaehler-niete-${size}`);
    t.check(`${size}: Niete wird angezeigt, „Zum Zug“ gesperrt`, st.punkte === 0 && (await game.textContent('#z-hinweis')).includes('Niete') && await game.locator('#z-merken').isDisabled());
    /* 4 gleiche, 3 Paare */
    await game.click('#z-leeren');
    await tippe(4, 4, 4, 4);
    t.check(`${size}: 4 × 4 = 800`, (await z()).punkte === 800);
    await game.click('#z-leeren');
    await tippe(2, 2, 3, 3, 6, 6);
    t.check(`${size}: 3 Paare = 1500`, (await z()).punkte === 1500);
    /* neuer Zug */
    await game.click('#z-zug-neu');
    st = await z();
    t.check(`${size}: 🔄 setzt Zug und Wurf auf 0`, st.zug === 0 && st.wuerfel.length === 0);
    /* Pause, Neues Spiel → Start */
    await game.click('.gt-bar [aria-label="Pause"]');
    await game.locator('[data-gt="pause"] button', { hasText: 'Neues Spiel' }).click();
    await game.click('[data-action="neu-andere"]');
    t.check(`${size}: zurück zum Start`, await game.locator('[data-screen="start"]').isVisible() && await game.locator('#zaehler').isHidden());
    t.check(`${size}: nichts gespeichert`, page.scores.length === 0 && Object.keys(page.states || {}).length === 0);
    await page.close();
  }
}
