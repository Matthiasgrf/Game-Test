/* Durchspiel-Test für „Rezept-Schreibküche“. Aufruf: node tools/spieltest.js rezept-schreibkueche
   Das Spiel bietet einen Zugang window.SPIEL (rezepte, satzanfaenge, rezept(), state(), thema(id)).
   Geprüft: die Rezept-Daten (Mengen, Reihenfolge, Verben), Start-Bildschirm mit Thema, Leiste und Pause des Kits,
   je Größe ein ganzes Rezept mit allen 8 Schritten (Überschrift und ein Satzanfang zuerst falsch), das
   Rezeptblatt, der eigene Tipp mit Prüfliste, Gewinn-Bildschirm mit fertigem Rezept, gespeichertes Ergebnis,
   Rezeptbuch (Spielstand), „Nochmal spielen“. Die laufende Szene wird auf Handy hoch und quer fotografiert. */
export default async function (t) {
  const plan = [
    ['computer', t.DESK, 'pfannkuchen'],
    ['handy', t.PHONE, 'obstsalat'],
    ['handy-quer', t.PHONE_QUER, 'spaghetti'],
  ];
  for (const [size, options, thema] of plan) {
    const page = await t.newPage(options);
    await page.goto(t.url, { waitUntil: 'load' });
    const game = await t.frame(page);
    await game.waitForFunction(() => window.SPIEL);
    if (size === 'computer') pruefeDaten(t, await game.evaluate(() => ({ rezepte: SPIEL.rezepte, anfaenge: SPIEL.satzanfaenge })));

    t.check(`${size}: Start-Bildschirm mit Thema und „🏠 Alle Spiele“`,
      await game.locator('[data-screen="start"] a[href="../../#/"][target="_top"]').isVisible() && (await game.textContent('#start-thema')).length > 2);
    const vorher = await game.textContent('#start-thema');
    await game.click('[data-action="anderes"]');
    t.check(`${size}: „Anderes Thema“ wechselt das Thema`, (await game.textContent('#start-thema')) !== vorher);
    await game.evaluate((id) => SPIEL.thema(id), thema);
    const r = await game.evaluate(() => SPIEL.rezept());
    await game.click('[data-action="start"]');
    await game.waitForFunction(() => SPIEL.state().phase === 'play');

    t.check(`${size}: Leiste mit Pause, Ton und Alle Spiele`,
      await game.locator('.gt-bar [aria-label="Pause"]').isVisible() && await game.locator('.gt-bar a[href="../../#/"][target="_top"]').isVisible());
    await game.click('.gt-bar [aria-label="Pause"]');
    t.check(`${size}: Pause-Fenster`, await game.locator('[data-gt="pause"]').isVisible());
    await game.click('[data-gt="weiter"]');
    t.check(`${size}: weiter nach der Pause`, await game.locator('[data-gt="pause"]').isHidden());

    const opt = (wert, box) => (box == null ? game.locator('#optionen') : game.locator('#optionen .rs-raster').nth(box)).locator(`button[data-wert="${wert}"]`);
    const weiter = async (station) => {
      await game.click('[data-action="weiter"]');
      if (station) await game.waitForFunction((s) => SPIEL.state().station === s, station);
    };
    const knopfGross = async (loc, was) => {
      const box = await loc.boundingBox();
      t.check(`${size}: ${was} groß genug`, box && box.height >= 44 && box.width >= 80, box && `${Math.round(box.width)}×${Math.round(box.height)}`);
    };

    /* 1 Überschrift: zuerst falsch */
    await opt(r.titel.f[1][0]).click();
    const fb = await game.textContent('#rueckmeldung');
    t.check(`${size}: falsche Überschrift → freundlicher Hinweis, neuer Versuch`, fb.startsWith('🤔') && fb.includes('Versuch es noch einmal'), fb);
    await opt(r.titel.r).click();
    t.check(`${size}: Überschrift steht auf dem Rezeptblatt`, (await game.textContent('#blatt h2')).trim() === r.titel.r);
    await weiter('zutaten');

    /* 2 Zutaten */
    await knopfGross(opt(r.zutaten[0].z), 'Zutaten-Knöpfe');
    for (const z of r.zutaten) await opt(z.z).click();
    t.check(`${size}: alle Zutaten auf dem Blatt`, (await game.locator('#blatt [data-k^="z:"]').count()) === r.zutaten.length);
    await weiter('mengen');

    /* 3 Mengen */
    for (let i = 0; i < r.mengen.length; i++) {
      const m = r.mengen[i];
      await opt(`${m.r} ${m.z}`, 0).click();
      t.check(`${size}: Menge ${m.r} ${m.z} → Erklärung`, (await game.textContent('#rueckmeldung')).includes(m.e));
      await weiter();
    }
    const zutaten = await game.textContent('#blatt');
    t.check(`${size}: Zutaten mit Mengen auf dem Blatt`, r.zutaten.every((z) => zutaten.includes(`${z.m} ${z.z}`)) && !zutaten.includes('❓'), zutaten);

    /* 4 Geräte */
    await game.waitForFunction(() => SPIEL.state().station === 'geraete');
    for (const g of r.geraete) await opt(g.z).click();
    await weiter('reihenfolge');

    /* 5 Reihenfolge: ein gültiger Weg durch die Schritte */
    const reihe = [];
    while (reihe.length < r.schritte.length) {
      const i = r.schritte.findIndex((s, n) => !reihe.includes(n) && (s.nach ?? (n ? [n - 1] : [])).every((x) => reihe.includes(x)));
      reihe.push(i);
      await opt(r.schritte[i].stich).click();
    }
    t.check(`${size}: Schreibplan geordnet`, JSON.stringify((await game.evaluate(() => SPIEL.state())).plan) === JSON.stringify(reihe));
    await weiter('saetze');

    /* 6 Sätze: Satzanfang + Verb (beim zweiten Satz zuerst „Zum Schluss“ – falsch) */
    const mitte = [...(await game.evaluate(() => SPIEL.satzanfaenge.mitte))];
    for (let k = 0; k < reihe.length; k++) {
      const s = r.schritte[reihe[k]];
      const anfang = k === 0 ? 'Zuerst' : k === reihe.length - 1 ? 'Zum Schluss' : mitte[k - 1];
      if (k === 1) {
        await opt('Zum Schluss', 0).click();
        t.check(`${size}: falscher Satzanfang → Hinweis`, (await game.textContent('#rueckmeldung')).startsWith('🤔'));
        t.check(`${size}: „Zuerst“ ist schon benutzt`, await opt('Zuerst', 0).isDisabled());
      }
      await opt(anfang, 0).click();
      await opt(s.v, 1).click();
      if (k === 1) {
        await knopfGross(opt(s.v, 1), 'Verb-Knöpfe');
        await t.shot(page, `spiel-${size}`);
      }
      await game.waitForFunction(() => SPIEL.state().fertig);
      t.check(`${size}: Satz ${k + 1} steht auf dem Blatt`, (await game.textContent(`#blatt [data-k="s:${k}"]`)).trim() === `${anfang} ${s.v} ${s.rest}.`);
      await weiter();
    }

    /* 7 Schluss */
    await game.waitForFunction(() => SPIEL.state().station === 'schluss');
    await opt(r.schluss.r).click();
    await weiter('tipp');

    /* 8 eigener Tipp: zuerst unvollständig */
    await game.fill('#tipp-text', 'zimt');
    await game.click('[data-action="tipp-fertig"]');
    t.check(`${size}: unvollständiger Tipp → Hinweis auf die Prüfliste`, (await game.textContent('#rueckmeldung')).startsWith('✏️') && (await game.evaluate(() => SPIEL.state().phase)) === 'play');
    await game.fill('#tipp-text', 'Wir können auch etwas Zimt nehmen.');
    t.check(`${size}: Prüfliste vollständig`, (await game.locator('.rs-pruefliste li.rs-ok').count()) === 3);
    await game.click('[data-action="tipp-fertig"]');

    await game.waitForSelector('[data-screen="ende"]', { state: 'visible' });
    t.check(`${size}: Gewinn-Bildschirm mit „🏠 Alle Spiele“`, await game.locator('[data-screen="ende"] a[href="../../#/"]').isVisible());
    const ergebnis = await game.textContent('#ergebnis');
    t.check(`${size}: Ergebnis angezeigt (2 Fehlversuche)`, /Fehlversuche: 2 · Zeit: \d+ s/.test(ergebnis), ergebnis);
    const ende = await game.textContent('#ende-blatt');
    t.check(`${size}: fertiges Rezept mit Überschrift, Sätzen, Schluss und Tipp`,
      ende.includes(r.titel.r) && ende.includes(r.schluss.r) && ende.includes('Zimt') && ende.includes(`Zuerst ${r.schritte[reihe[0]].v}`), ende);
    await page.waitForSelector('.html-game-toast');
    t.check(`${size}: Ergebnis gespeichert (2 Fehlversuche)`,
      page.scores.length === 1 && page.scores[0].game_key === t.game.key && page.scores[0].points === 2, JSON.stringify(page.scores));
    const imBuch = () => page.states.some((x) => x.game_key === t.game.key && x.data?.buch?.[thema] >= 1);
    for (let n = 0; n < 40 && !imBuch(); n++) await page.waitForTimeout(100);
    t.check(`${size}: Rezeptbuch gespeichert`, imBuch(), JSON.stringify(page.states.at(-1)));
    await t.shot(page, `ende-${size}`);

    if (size === 'computer') {
      await game.click('[data-action="menue"]');
      t.check('computer: Start zeigt neues Thema und Rezeptbuch',
        (await game.textContent('#start-thema')) !== r.thema && (await game.textContent('#buch-info')).includes('1 von'));
      await page.keyboard.press('Enter');
      await game.waitForFunction(() => SPIEL.state().phase === 'play');
      t.check('computer: Enter startet', true);
    } else {
      await game.click('[data-action="nochmal"]');
      t.check(`${size}: „Nochmal spielen“ startet neu`, await game.evaluate((id) => {
        const s = SPIEL.state();
        return s.phase === 'play' && s.station === 'titel' && s.fehler === 0 && SPIEL.rezept().id !== id;
      }, thema));
    }
  }
}

/* Rezept-Daten prüfen – damit neue Rezepte in rezepte.js keine Fehler einschleppen */
function pruefeDaten(t, { rezepte, anfaenge }) {
  const fehler = [];
  const ids = new Set();
  const maxSchritte = anfaenge.anfang.length && anfaenge.ende.length ? anfaenge.mitte.length + 2 : 0;
  for (const r of rezepte) {
    const wo = r.id;
    if (!r.id || ids.has(r.id)) fehler.push(`Rezept ohne eindeutige id: ${r.id}`);
    ids.add(r.id);
    if (!r.thema || !r.emoji || !['Kochrezept', 'Backrezept'].includes(r.art)) fehler.push(`${wo}: thema, emoji oder art fehlt`);
    if (!r.titel?.r || r.titel.f?.length < 2 || r.titel.f.some(([x, warum]) => !x || !warum || x === r.titel.r)) fehler.push(`${wo}: Überschrift braucht 2 falsche mit Begründung`);
    if (!r.schluss?.r || r.schluss.f?.length < 2 || r.schluss.f.some(([x, warum]) => !x || !warum)) fehler.push(`${wo}: Schluss braucht 2 falsche mit Begründung`);
    const namen = (l) => l.map((x) => x.z);
    const zut = namen(r.zutaten || []);
    if (zut.length < 4 || new Set(zut).size !== zut.length || r.zutaten.some((z) => !z.m || !z.e)) fehler.push(`${wo}: mindestens 4 verschiedene Zutaten mit Menge und Emoji`);
    if (namen(r.falscheZutaten || []).some((z) => zut.includes(z)) || r.falscheZutaten.length < 2) fehler.push(`${wo}: falsche Zutaten fehlen oder stehen auch bei den richtigen`);
    for (const m of r.mengen || []) {
      const z = r.zutaten.find((x) => x.z === m.z);
      if (!z || z.m !== m.r) fehler.push(`${wo}: Menge „${m.r} ${m.z}“ passt nicht zu den Zutaten`);
      if (m.f?.length !== 2 || m.f.includes(m.r) || !m.e) fehler.push(`${wo}: Menge ${m.z} braucht 2 falsche Mengen und eine Erklärung`);
    }
    if (!r.mengen?.length) fehler.push(`${wo}: keine Mengen-Aufgaben`);
    const ger = namen(r.geraete || []);
    if (ger.length < 3 || namen(r.falscheGeraete || []).some((g) => ger.includes(g))) fehler.push(`${wo}: Geräte fehlen oder falsche stehen auch bei den richtigen`);
    const n = r.schritte?.length || 0;
    if (n < 4 || n > maxSchritte) fehler.push(`${wo}: ${n} Schritte – erlaubt 4 bis ${maxSchritte} (so viele Satzanfänge gibt es)`);
    (r.schritte || []).forEach((s, i) => {
      if (!s.stich || !s.v || !s.rest || /[.!?]$/.test(s.rest)) fehler.push(`${wo}/${i}: Stichwort, Verb oder Satzrest fehlt (Rest ohne Punkt)`);
      if (!s.rest.startsWith('wir ')) fehler.push(`${wo}/${i}: Satzrest beginnt nicht mit „wir“`);
      if (s.f?.length !== 2 || new Set([s.v, ...s.f]).size !== 3) fehler.push(`${wo}/${i}: Verb braucht du-Form und Vergangenheit (verschieden)`);
      for (const x of s.nach ?? []) if (!(x >= 0 && x < n && x !== i)) fehler.push(`${wo}/${i}: „nach“ zeigt auf ungültigen Schritt ${x}`);
    });
    /* Reihenfolge muss lösbar sein (keine Kreise) */
    const fertig = [];
    for (let runde = 0; runde < n; runde++) {
      const i = r.schritte.findIndex((s, k) => !fertig.includes(k) && (s.nach ?? (k ? [k - 1] : [])).every((x) => fertig.includes(x)));
      if (i < 0) { fehler.push(`${wo}: Reihenfolge nicht lösbar`); break; }
      fertig.push(i);
    }
    /* Rezepttexte in der Wir-Form – kein „du“, „dir“, „dein“ und keine Befehlsform wie „Lass …“ */
    for (const x of [r.schluss?.r, r.tipp, ...(r.schritte || []).map((s) => s.rest)]) {
      if (/\b(du|dir|dich|dein\w*|Lass|Steck|Bitte)\b/i.test(x || '')) fehler.push(`${wo}: nicht in der Wir-Form: „${x}“`);
    }
    if (!r.tipp || !/^[A-ZÄÖÜ]/.test(r.tipp) || !/[.!]$/.test(r.tipp)) fehler.push(`${wo}: Beispiel-Tipp fehlt oder besteht die Prüfliste nicht`);
  }
  t.check(`Rezepte: ${rezepte.length} Themen mit stimmigen Zutaten, Mengen, Schritten und Verben`, rezepte.length >= 6 && fehler.length === 0, fehler.join(' | '));
}
