export default async function (t) {
  for (const [size, options] of [['computer', t.DESK], ['handy', t.PHONE], ['handy-quer', t.PHONE_QUER]]) {
    const touch = size !== 'computer';
    const page = await t.newPage(options);
    await page.goto(t.url, { waitUntil: 'load' });
    const game = await t.frame(page);
    await game.waitForFunction(() => window.SPIEL);
    t.check(`${size}: Start-Bildschirm mit „🏠 Alle Spiele“`, await game.locator('[data-screen="start"] a[href="../../#/"][target="_top"]').isVisible());
    await game.click('[data-action="start"]');
    await game.waitForFunction(() => SPIEL.state().phase === 'play');

    /* Leiste und Pause aus dem Kit */
    t.check(`${size}: Leiste mit Pause, Ton und Alle Spiele`,
      await game.locator('.gt-bar [aria-label="Pause"]').isVisible() && await game.locator('.gt-bar a[href="../../#/"][target="_top"]').isVisible());
    await game.click('.gt-bar [aria-label="Pause"]');
    t.check(`${size}: Pause-Fenster`, await game.locator('[data-gt="pause"]').isVisible());
    await game.click('[data-gt="weiter"]');
    t.check(`${size}: weiter nach der Pause`, await game.locator('[data-gt="pause"]').isHidden());

    const tippen = selector => game.locator(selector).first()[touch ? 'tap' : 'click']();
    await game.evaluate(()=>SPIEL.zeitraffer(8));
    await t.shot(page,'zimmer-'+size);
    await tippen('#hilfe');
    t.check(size+' Hilfe markiert ein Ziel', await game.locator('.tipp').count()===1);
    for(let i=0;i<6;i++){
      await tippen('.ziel');
      await game.waitForSelector('.baum');
      t.check(size+' Schmuck aufgenommen',await game.locator('.ziel').count()===1);
      await tippen('.baum');
      await game.waitForFunction(n=>SPIEL.state().anzahl===n,i+1);
      t.check(size+' Geschenke erst am geschmückten Baum',await game.locator('[aria-label^="Geschenk "]').count()===(i===5?3:0));
    }
    await t.shot(page,'baum-'+size);
    for(const i of [2,1,3]){
      await tippen('[aria-label="Geschenk '+i+'"]');
      await game.waitForFunction(n=>SPIEL.state().offen===n,[2,1,3].indexOf(i)+1);
    }
    await game.waitForSelector('[data-action="nochmal"]');
    await tippen('[data-action="nochmal"]');
    t.check(size+' Neustart ohne Highscore',await game.locator('.ziel').count()===6 && page.scores.length===0);
    await page.context().close();
  }
}
