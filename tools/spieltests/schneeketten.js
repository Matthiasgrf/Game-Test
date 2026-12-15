/* Durchspiel-Test für „GLS-Schneeketten-Chaos“. Aufruf: node tools/spieltest.js schneeketten
   Das Spiel bietet einen Zugang window.SPIEL (strecke, state(), autopilot, rollen(r), setzeAuto(s, d), loese(),
   daneben(), skip(), anruf(art), gaborJetzt(), loop).
   Geprüft wird auf Computer und Handy quer, dazu der Drehen-Hinweis auf dem Handy hoch:
   Start-Bildschirm, Rollen auslosen, Leiste des Kits und Pause, Lenken (Pfeiltaste bzw. Touch-Knopf ≥ 48 px),
   Glatteis bis zum Steckenbleiben, alle Ketten-Schritte (einer daneben), Gregors Anruf, Gabors Bild mit Foto,
   Polizei und Notarzt, Etappe 2 bis zur Hütte, Abrechnung, gespeichertes Ergebnis und „Nochmal spielen“.
   Damit der Test schnell bleibt, springt das Auto mit setzeAuto an die wichtigen Stellen und die Spielzeit
   läuft schneller (loop.timeScale). */
export default async function (t) {
  for (const [size, options] of [['computer', t.DESK], ['handy-quer', t.PHONE_QUER], ['handy', t.PHONE]]) {
    const touch = size !== 'computer';
    const page = await t.newPage(options);
    await page.goto(t.url, { waitUntil: 'load' });
    const game = await t.frame(page);
    await game.waitForFunction(() => window.SPIEL);
    const st = () => game.evaluate(() => SPIEL.state());
    const warte = (fn, arg, timeout = 30000) => game.waitForFunction(fn, arg, { timeout });
    /* sichtbare Knöpfe und Fenster über der Szene dürfen sich nicht überdecken (📸 lag einmal auf ◀) */
    const ueberlappung = () => game.evaluate(() => {
      const els = [...document.querySelectorAll('.gt-ctl, .haken, #mini, #anruf, #skip, .gt-bar, .gt-hud .gt-pill')]
        .filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
      const r = els.map((e) => [e.closest('[id]')?.id || e.className, e.getBoundingClientRect()]);
      const treffer = [];
      for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
        const [a, A] = r[i], [b, B] = r[j];
        if (A.left < B.right - 1 && B.left < A.right - 1 && A.top < B.bottom - 1 && B.top < A.bottom - 1) treffer.push(`${a} ↔ ${b}`);
      }
      return treffer;
    });

    if (size === 'handy') {
      /* hochkant: das Kit bittet ums Drehen, sonst nur Start-Bildschirm */
      t.check('handy hoch: Hinweis „Bitte Gerät drehen“', await game.locator('.gt-turn').isVisible());
      await t.shot(page, 'drehen-handy');
      continue;
    }

    const startText = await game.textContent('[data-screen="start"]');
    t.check(`${size}: Start-Bildschirm nennt die vier und Gregor`, ['Alex', 'Dani', 'Matze', 'Gabor', 'Gregor'].every((n) => startText.includes(n)));
    t.check(`${size}: Start-Bildschirm mit „🏠 Alle Spiele“`, await game.locator('[data-screen="start"] a[href="../../#/"][target="_top"]').isVisible());

    /* Rollen: fest vorgeben, damit Dani beim Kettenaufziehen hilft */
    await game.evaluate(() => SPIEL.rollen({ fahrer: 'Alex', vorne: 'Dani', hinten: 'Matze' }));
    await game.click('[data-action="start"]');
    await game.waitForSelector('[data-screen="rollen"]', { state: 'visible' });
    await warte(() => !document.querySelector('[data-action="abfahrt"]').disabled);
    const rollenText = await game.textContent('#rollen');
    t.check(`${size}: Rollen ausgelost, Gabor schaut zu`, rollenText.includes('Alex') && rollenText.includes('Gabor'), rollenText.replace(/\s+/g, ' ').slice(0, 120));
    await game.click('[data-action="abfahrt"]');
    await warte(() => SPIEL.state().phase === 'fahrt1');

    /* Leiste und Pause aus dem Kit */
    t.check(`${size}: Leiste mit Pause, Ton und Alle Spiele`,
      await game.locator('.gt-bar [aria-label="Pause"]').isVisible() && await game.locator('.gt-bar a[href="../../#/"][target="_top"]').isVisible());
    await game.click('.gt-bar [aria-label="Pause"]');
    t.check(`${size}: Pause-Fenster`, await game.locator('[data-gt="pause"]').isVisible());
    await game.click('[data-gt="weiter"]');
    t.check(`${size}: weiter nach der Pause`, await game.locator('[data-gt="pause"]').isHidden());

    /* Gas und Lenken: am Computer Pfeiltasten, auf dem Handy Touch-Knöpfe */
    await game.evaluate(() => { SPIEL.setzeAuto(SPIEL.strecke.laser + 60, 0); SPIEL.tempo(10); });
    const d0 = (await st()).d;
    if (touch) {
      for (const sel of ['#steuer-links .gt-ctl', '#steuer-rechts .gt-ctl']) {
        const box = await game.locator(sel).first().boundingBox();
        t.check(`${size}: Fahrknöpfe groß genug (${sel.split(' ')[0]})`, box && box.width >= 48 && box.height >= 48, box && `${Math.round(box.width)}×${Math.round(box.height)}`);
      }
      const gas = game.locator('#steuer-rechts .gt-ctl').nth(1);
      const links = game.locator('#steuer-links .gt-ctl').first();
      await gas.dispatchEvent('pointerdown');
      await links.dispatchEvent('pointerdown');
      const ok = await warte((d) => Math.abs(SPIEL.state().d - d) > 0.3, d0, 10000).then(() => true, () => false);
      await links.dispatchEvent('pointerup');
      await gas.dispatchEvent('pointerup');
      t.check(`${size}: Knöpfe ▲ und ◀ steuern den GLS`, ok, JSON.stringify(await st()).slice(0, 80));
    } else {
      await page.keyboard.down('ArrowUp');
      await page.keyboard.down('ArrowLeft');
      const ok = await warte((d) => Math.abs(SPIEL.state().d - d) > 0.3, d0, 10000).then(() => true, () => false);
      await page.keyboard.up('ArrowLeft');
      await page.keyboard.up('ArrowUp');
      t.check(`${size}: Pfeiltasten steuern den GLS`, ok);
    }
    await game.evaluate(() => { SPIEL.autopilot = true; });
    t.check(`${size}: Fahrt – Knöpfe überdecken sich nicht`, !(await ueberlappung()).length, (await ueberlappung()).join(', '));
    await t.shot(page, `fahrt-${size}`);

    /* Gregor ruft beim Fahren an – abheben gibt Punkte */
    await game.evaluate(() => SPIEL.anruf('fahrt'));
    await warte(() => SPIEL.state().anruf === 'klingelt');
    t.check(`${size}: Gregor ruft an`, await game.locator('#anruf').isVisible());
    t.check(`${size}: Anruf – überdeckt keine Knöpfe`, !(await ueberlappung()).length, (await ueberlappung()).join(', '));
    if (size === 'handy-quer') await t.shot(page, `anruf-${size}`);
    if (touch) await game.click('#anruf [data-anruf="ja"]'); else await page.keyboard.press('KeyJ');
    t.check(`${size}: Anruf abgehoben (+Punkte)`, (await st()).posten.gregor?.summe > 0, JSON.stringify((await st()).posten.gregor));

    /* Glatteis: der GLS kommt nicht mehr weiter */
    await game.evaluate(() => { SPIEL.setzeAuto(SPIEL.strecke.eis - 10); SPIEL.loop.timeScale = 3; });
    await warte(() => SPIEL.state().phase === 'glatt', null, 20000);
    t.check(`${size}: Glatteis erreicht`, true);
    await warte(() => SPIEL.state().phase === 'ketten', null, 40000);
    t.check(`${size}: GLS steckt fest → Schneeketten aufziehen`, true);

    /* Ketten aufziehen: jeden Schritt lösen, einmal daneben, Zwischenszenen überspringen */
    let daneben = false, foto = false, schritte = 0, fotoProblem = '';
    const typen = new Set();
    /* Abbruch erst, wenn sich 30 s lang nichts tut: mit echtem 3D (--zeichnen, ohne Grafikkarte) gibt es nur
       wenige Bilder pro Sekunde, und je Bild läuft höchstens 0,05 s Spielzeit (maxDt) – eine feste Frist reicht dann nicht */
    const t0 = Date.now();
    let stand = '', seit = Date.now();
    await game.evaluate(() => { SPIEL.gaborJetzt(); SPIEL.loop.timeScale = 8; });
    while (Date.now() - seit < 30000 && Date.now() - t0 < 240000) {
      const s = await st();
      if (s.phase !== 'ketten') break;
      const neu = `${s.kettenFertig}|${schritte}|${s.cine}|${s.schritt?.typ}|${s.schritt?.zustand}|${s.anruf}|${s.gabor}`;
      if (neu !== stand) { stand = neu; seit = Date.now(); }
      if (s.anruf === 'klingelt') { if (touch) await game.click('#anruf [data-anruf="nein"]', { timeout: 5000 }).catch(() => {}); else await page.keyboard.press('KeyN'); }
      if (s.gabor && !foto) {
        /* fürs Foto normale Zeit, sonst ist Gabors Bild fertig (und der Knopf weg), bevor ein langsamer Browser tippt */
        await game.evaluate(() => { SPIEL.loop.timeScale = 1; });
        await warte(() => !document.querySelector('#foto-links').hidden, null, 5000).catch(() => { fotoProblem = '📸 nicht sichtbar'; });
        /* Touch: pointerdown/-up direkt am Knopf (wie Gas und Lenken oben). Ein echter Klick wartet, bis der Knopf
           über zwei Bilder ruhig liegt – mit echtem 3D auf dem Handy quer im CI dauert ein Bild zu lange dafür. */
        if (touch) {
          const knopf = game.locator('#foto-links .gt-ctl');
          await knopf.dispatchEvent('pointerdown', { pointerId: 9, pointerType: 'touch' }, { timeout: 5000 })
            .then(() => knopf.dispatchEvent('pointerup', { pointerId: 9, pointerType: 'touch' }, { timeout: 5000 }))
            .catch((e) => { fotoProblem = `📸 antippen: ${e.message.split('\n')[0]}`; });
        } else await page.keyboard.press('KeyF');
        await game.evaluate(() => { SPIEL.loop.timeScale = 8; });
        foto = (await st()).fotos > 0;
        if (!foto && !fotoProblem) fotoProblem = `📸 angetippt, aber kein Foto (${JSON.stringify(await st()).slice(0, 120)})`;
        /* gleich das nächste Bild anfangen: so malt Gabor oft noch, wenn die Ketten fertig sind */
        if (foto) await game.evaluate(() => SPIEL.gaborJetzt());
        if (foto && size === 'handy-quer') await t.shot(page, `gabor-${size}`);
      }
      if (s.cine) {
        await game.evaluate(() => SPIEL.skip());
      } else if (s.schritt && s.schritt.zustand === 'spiel') {
        typen.add(s.schritt.typ);
        if (schritte === 0 && size === 'handy-quer') {
          const box = await game.locator('#aktion-rechts .gt-ctl').boundingBox();
          t.check(`${size}: Aktionsknopf groß genug`, box && box.width >= 56 && box.height >= 56, box && `${Math.round(box.width)}×${Math.round(box.height)}`);
          t.check(`${size}: Ketten – Knöpfe überdecken sich nicht`, !(await ueberlappung()).length, (await ueberlappung()).join(', '));
          await t.shot(page, `ketten-${size}`);
        }
        if (!daneben && s.schritt.typ === 'ueberwerfen' && s.schritt.wer !== 'Dani') daneben = await game.evaluate(() => SPIEL.daneben());
        else if (await game.evaluate(() => SPIEL.loese())) schritte++;
      }
      await page.waitForTimeout(60);
    }
    let s = await st();
    t.check(`${size}: alle vier Ketten montiert`, s.kettenFertig === 4 && s.ketten, `${s.kettenFertig} Ketten, ${schritte} Schritte, Phase ${s.phase}`);
    t.check(`${size}: alle Arbeitsschritte vorgekommen`, ['ueberwerfen', 'einhaken', 'spannen', 'vorfahren'].every((x) => typen.has(x)), [...typen].join(', '));
    t.check(`${size}: einmal daneben geworfen`, daneben);
    t.check(`${size}: Dani hat sich verletzt, Notarzt war da`, s.dani >= 1 && s.posten.notarzt?.summe < 0, `${s.dani}× verletzt`);
    t.check(`${size}: Polizei ist gekommen und hat kontrolliert`, s.polizei && s.posten.kontrolle?.summe > 0);
    t.check(`${size}: Gabor hat gemalt, Foto gemacht`, s.kunst >= 1 && s.fotos >= 1, `${s.kunst} Bilder, ${s.fotos} Fotos${s.fotos ? '' : ` – ${fotoProblem || 'Gabor hat nie gemalt, während der Test hinsah'}`}`);

    /* Etappe 2 mit Ketten bis zu Gregors Hütte */
    await warte(() => SPIEL.state().phase === 'fahrt3', null, 60000);
    t.check(`${size}: Etappe 2 – kein 📸 und kein Aktionsknopf mehr`, await game.locator('#foto-links').isHidden() && await game.locator('#aktion-rechts').isHidden() && await game.locator('#mini').isHidden());
    t.check(`${size}: Etappe 2 – Knöpfe überdecken sich nicht`, !(await ueberlappung()).length, (await ueberlappung()).join(', '));
    if (size === 'handy-quer') await t.shot(page, `etappe2-${size}`);
    await game.evaluate(() => { SPIEL.setzeAuto(SPIEL.strecke.ziel - 25); SPIEL.loop.timeScale = 4; });
    await warte(() => ['ziel', 'ende'].includes(SPIEL.state().phase), null, 30000);
    t.check(`${size}: bei Gregors Hütte angekommen`, true);
    await game.waitForSelector('[data-screen="ende"]', { state: 'visible', timeout: 30000 });
    await game.evaluate(() => { SPIEL.loop.timeScale = 1; });

    s = await st();
    const liste = await game.textContent('#ergebnis');
    t.check(`${size}: Abrechnung mit allen Posten`, ['Schneeketten', 'Kettenkontrolle', 'Kunstfotos', 'Gregor', 'Zeitbonus', 'Notarzt'].every((x) => liste.includes(x)) && liste.includes(String(s.punkte)), liste.replace(/\s+/g, ' ').slice(0, 160));
    t.check(`${size}: Gewinn-Bildschirm mit „🏠 Alle Spiele“`, await game.locator('[data-screen="ende"] a[href="../../#/"][target="_top"]').isVisible());
    await page.waitForSelector('.html-game-toast');
    t.check(`${size}: Ergebnis gespeichert`, page.scores.length === 1 && page.scores[0].game_key === t.game.key && page.scores[0].points === s.punkte && s.punkte > 0 && page.scores[0].seconds > 0, JSON.stringify(page.scores));
    await t.shot(page, `ende-${size}`);

    await game.click('[data-screen="ende"] [data-action="nochmal"]');
    await game.waitForSelector('[data-screen="rollen"]', { state: 'visible' });
    await warte(() => !document.querySelector('[data-action="abfahrt"]').disabled);
    await game.click('[data-action="abfahrt"]');
    s = await st();
    t.check(`${size}: „Nochmal spielen“ lost neu aus und fährt von vorn los`, s.phase === 'fahrt1' && s.punkte < 5 && s.kettenFertig === 0 && s.kunst === 0 && s.dani === 0, JSON.stringify(s).slice(0, 120));
    /* Seite schließen: Nach „Nochmal spielen“ läuft das Spiel sonst im Hintergrund weiter und bremst mit echtem 3D
       (--zeichnen) die nächste Größe aus. */
    await page.context().close();
  }
}
