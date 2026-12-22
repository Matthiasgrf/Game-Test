import { cases } from '../../public/games/hacklabor/cases.js';
import { mailFor, records, rightsFor, localTime } from '../../public/games/hacklabor/lab.js';

export default async function (t) {
  for (const [level,size] of [t.DESK,t.PHONE,t.PHONE_QUER,t.DESK].entries()) {
    const page=await t.newPage(size);
    await page.goto(t.url,{waitUntil:'load'});
    const frame=await t.frame(page);
    const btn=a=>frame.locator('[data-action="'+a+'"]');
    const click=a=>btn(a).click({timeout:4500});
    const value=id=>frame.locator('#'+id).textContent();
    await click('level'+level);
    for(let m=0;m<3;m++){
      await click('start'+m);
      for(let j=0;j<5;j++){
        const title=await frame.locator('h2').innerText();
        const all=cases(m,level);
        const id=all.findIndex(r=>r[0]===title);
        const row=all[id];
        const tag=level+'/'+m+'/'+title;
        t.check('Aufgabe '+tag,await value('question')===row[6]&&await frame.locator('#story').isVisible());
        await click('ai');
        t.check('Pixel '+tag,!!await value('advice'));
        if(m===0){
          const [type,,label,addr]=mailFor(level,id);
          t.check('Noch nicht sortierbar '+tag,!await btn('send0').isVisible());
          if(type==='link'||type==='both'){
            const link=btn('link');
            t.check('Geschlossen '+tag,!await value('target')&&!await link.getAttribute('href'));
            if(level===0)await link.hover();
            else if(level===1){
              await link.dispatchEvent('pointerdown',{pointerType:'touch'});
              await frame.waitForFunction(()=>document.querySelector('#target').textContent.length>0,undefined,{timeout:1800});
              await link.dispatchEvent('pointerup',{pointerType:'touch'});
            }else if(level===2)await click('lens');
            else await link.press('Enter');
            t.check('Ziel '+tag,(await value('target')).includes(addr));
          }
          if(type==='text')await frame.locator('.phrase').filter({hasText:label}).click();
          if(type==='book')await click('book');
          if(['book','header','both'].includes(type))await click('head');
          if(j===0){
            await click('send'+((Number(row[3])+1)%3));
            t.check('Fehlerhinweis '+tag,!!await value('feedback'));
          }
          await click('send'+row[3]);
        }
        if(m===1){
          const rec=records(level,id,row);
          await frame.locator('.filters').getByText(rec.who,{exact:true}).click();
          if(level===3)await click(id===2?'unique':'local');
          const expected=level===3?localTime(rec.event):rec.event;
          for(let k=0;k<8&&await value('event')!==expected;k++)await click('forward');
          t.check('Aufzeichnung '+tag,await value('event')===expected);
          await click('pin');
          await click('send'+row[3]);
        }
        if(m===2){
          t.check('Test ist Pflicht '+tag,await btn('seal').isDisabled());
          const masks=rightsFor(level,id);
          const goal=title.startsWith('Bau')?3:1;
          for(let col=0;col<masks.length;col++){
            for(let k=0;k<3;k++)if((masks[col]^(col===0?goal:0))&(1<<k))await click('key'+col+k);
          }
          await click('try');
          if(!j){
            await click('key00');
            t.check('Änderung hebt Test auf '+tag,await btn('seal').isDisabled());
            await click('key00');await click('try');
          }
          await click('seal');
        }
        t.check('Bauteil '+tag,await btn('next').isVisible());
        await click('next');
      }
      const n=3+level;
      for(let k=0;k<n;k++){
        if(m===0){
          await click('box'+k);
          if([0,3,5].includes(k))await click('mark'+k);
        }else if(m===1){
          if([1,3,5].includes(k))await click('mark'+k);
          if(k<n-1)await click('advance');
        }else{
          await click('code'+k+'0');
          if(k===1||k===4||(level===1&&k===3))await click('code'+k+'1');
        }
      }
      await click('run');
      t.check('Finale '+level+'/'+m,await frame.getByText((m?5:4)+' von 5 Fällen',{exact:false}).isVisible());
      await click('menu');
    }
    await page.close();
  }
}
