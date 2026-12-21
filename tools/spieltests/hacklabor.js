import { cases } from '../../public/games/hacklabor/cases.js';

export default async function (t) {
  for (const [level,size] of [t.DESK,t.PHONE,t.PHONE_QUER,t.DESK].entries()) {
    const page=await t.newPage(size);
    await page.goto(t.url,{waitUntil:'load'});
    const frame=await t.frame(page);
    const click=a=>frame.click('[data-action="'+a+'"]');
    await click('level'+level);
    for(let m=0;m<3;m++){
      await click('start'+m);
      for(let j=0;j<5;j++){
        const title=await frame.locator('h2').innerText();
        const [,fact,,answer,,story,question]=cases(m,level).find(row=>row[0]===title);
        const visibleText=async (selector,value)=>{
          const item=frame.locator(selector);
          return !!value && await item.isVisible() && (await item.textContent()).includes(value);
        };
        t.check('Aufgabe beim Start '+level+'/'+m+'/'+title,
          await visibleText('#story',story) && await visibleText('#question',question) &&
          question.endsWith('?') && await frame.locator('.line').first().isVisible());
        await click('ai');
        t.check('Aufgabe bleibt neben Pixel sichtbar '+title,await visibleText('#question',question));
        if(m===1){await click('filter1');await click('filter0');}
        await frame.getByText(fact,{exact:true}).click();
        await click('focus');
        if(!j){
          await click('pick'+((Number(answer)+1)%3));
          await click('check');
          t.check('Fehlerhinweis '+level+'/'+m,!!await frame.locator('#feedback').textContent());
        }
        await click('pick'+answer);
        await click('check');
        await click('next');
      }
      const buttons=frame.locator('[data-action^=set]');
      for(const [i,x] of (await buttons.allTextContents()).entries()){
        const match=[
          ['fuchs.test','plan.fuchs.test','info.fuchs.test/falle.test','a.b.fuchs.test/info'],
          ['Person = Gast','Tür = offen und Eintritt','role = Backup','result = OK','action = WRITE'],
          ['Gast · schauen','Baumeister · schauen','Baumeister · malen','Gast · lesen','Baumeister · lesen','Baumeister · schreiben','Bot · lesen','Bau · lesen','Bau · schreiben']
        ][m];
        if(match.includes(x))await click('set'+i);
      }
      await click('run');
      t.check('Runde '+level+'/'+m,await frame.getByText('4 von 5 Fällen',{exact:false}).isVisible());
      await click('menu');
    }
    await page.close();
  }
}
