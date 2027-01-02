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
    const geschenke=await game.evaluate(()=>SPIEL.state().geschenke);
    t.check(size+" drei verschiedene Geschenke",geschenke.length===3 && new Set(geschenke).size===3);
    for(const i of [2,1,3]){
      await tippen('[aria-label="Geschenk '+i+'"]');
      await game.waitForFunction(n=>SPIEL.state().offen===n,[2,1,3].indexOf(i)+1);
      t.check(size+" passender Geschenkname",(await game.textContent("#auftrag")).includes(geschenke[i-1]));
    }
    await game.waitForSelector('[data-action="nochmal"]');
    await tippen('[data-action="nochmal"]');
    t.check(size+' Neustart ohne Highscore',await game.locator('.ziel').count()===6 && page.scores.length===0);
    if(!touch){
      // Alle Modelle bauen, auch die in dieser Runde nicht gezogenen.
      const serie=await game.evaluate(async()=>{
        const {verteilen}=await import('./geschenke.js');
        const pakete=Array.from({length:3},()=>({toy:new THREE.Group()}));
        const alle=[];
        for(let i=0;i<24;i++){
          alle.push(verteilen(pakete));
          if(pakete.some(p=>!p.toy.children.length))throw Error('Leeres Geschenk');
        }
        return alle;
      });
      const runden=[geschenke,...serie];
      for(const start of [0,12]){
        t.check('36 unterschiedliche Geschenke pro Serie',new Set(runden.slice(start,start+12).flat()).size===36);
        t.check('Keine Wiederholung beim Neumischen',new Set(runden.slice(start+11,start+13).flat()).size===6);
      }
    }
    // Vom Start zum Schmuck auf dem Teppich, dann rechts vor zum Baum.
    await game.evaluate(()=>SPIEL.zeitraffer(3));
    async function fliegen(taste,bedingung,x,z){
      if(touch){
        const selector=taste==='q'?'#hoehe button:last-child':taste==='e'?'#hoehe button:first-child':'#stick';
        const rect=await game.locator(selector).boundingBox();
        await page.mouse.move(rect.x+rect.width*(.5+x*.34),rect.y+rect.height*(.5+z*.34));
        await page.mouse.down();
      }else await page.keyboard.down(taste);
      try { await game.waitForFunction(bedingung,null,{timeout:15000}); }
      finally {
        if(touch) await page.mouse.up();
        else await page.keyboard.up(taste);
      }
    }
    await fliegen('q',()=>SPIEL.state().ort[1]<1.1,0,0);
    await fliegen('ArrowDown',()=>SPIEL.state().getragen!==null,0,1);
    t.check(size+' im freien Flug aufgesammelt',await game.locator('.baum').count()===1);
    await fliegen('ArrowRight',()=>SPIEL.state().ort[0]>3.6,1,0);
    await fliegen('e',()=>SPIEL.state().ort[1]>4,0,0);
    await fliegen('ArrowUp',()=>SPIEL.state().anzahl===1,0,-1);
    t.check(size+' im freien Flug geschmückt',await game.evaluate(()=>SPIEL.state().getragen===null));
    await page.context().close();
  }
}
