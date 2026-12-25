import { cases } from '../../public/games/hacklabor/cases.js';
import { effective, mailFor, records, rightsFor, localTime } from '../../public/games/hacklabor/lab.js';

import { build } from '../../public/games/hacklabor/operation.js';

async function campaign(t,frame,level){
  const op=a=>frame.locator((a==='launch'?'.primary':'')+'[data-op="'+a+'"]');
  const hit=async a=>{
    try{await op(a).click({timeout:5000});}
    catch(e){throw new Error('Station '+level+' / '+a+' · '+(await frame.locator('main').innerText()).slice(-230).replaceAll('\n',' ')+' · '+e.message);}
  };
  await hit('level'+level);
  await hit('launch');
  const seed=await frame.evaluate(l=>JSON.parse(localStorage.getItem('hacklaborStand')).operation[l].run.seed,level);
  const chapters=build(seed,level);
  for(const [m,ch] of chapters.entries()){
    for(const [k,q] of ch.steps.entries()){
      t.check('Auftrag '+level+'/'+m+'/'+k,(await frame.locator('h3').innerText())===q.title);
      if(!m&&!k){
        await hit('hint');await hit('hint');await hit('hint');
        t.check('Hilfe sichtbar',(await frame.locator('#help').innerText()).includes('Beispiellösung'));
        await hit('home');await hit('launch');
        t.check('Hinweis bleibt beim Fortsetzen',await op('hint').isDisabled());
      }
      if(m===1&&!k){
        await hit('network');await hit('cut'+q.choices.length);
        t.check('Ausfall sichtbar',(await frame.locator('#gauges').innerText()).includes('Verfügbar 0 %'));
        await hit('cut'+q.choices.length);
        await hit('inspect'+q.goal[0]);await hit('collect');await hit('network');
        await hit('terminal');await hit('cmd0');
        t.check('Geräte im Terminal',(await frame.locator('#output').innerText()).includes(chapters.meta.id));
        await hit('terminal');
      }
      if(q.inspect)for(const i of q.choices.keys())await hit('open'+i);
      for(const x of q.initial||[])if(!q.goal.includes(q.choices.indexOf(x)))await hit('choose'+q.choices.indexOf(x));
      const ids=q.goal.slice();
      if(q.kind==='response')[ids[0],ids[1]]=[ids[1],ids[0]];
      for(const i of ids)if(!q.initial?.includes(q.choices[i]))await hit('choose'+i);
      await hit('check');
      if(!m&&k===ch.steps.length-1)t.check('Musterlösung begrenzt XP',(await frame.locator('.reward').innerText()).includes('50 XP'));
      if(m<7||k<ch.steps.length-1)await hit('next');
    }
  }
  await hit('certificate');
  t.check('Urkunde und Bonus '+level,(await frame.locator('.cert').innerText()).includes('750 / 800 XP + 45 Bonus'));
  await hit('home');
  await hit('training');
}

export default async function (t) {
  const admin=await t.newPage(t.PHONE,{role:'admin'});
  await admin.goto(t.url);
  const lab=await t.frame(admin);
  await lab.waitForSelector('[data-op="preview7"]');
  t.check('Admin kann alle acht Stationen üben',await lab.locator('.station:enabled').count()===8);
  await lab.click('[data-op="preview7"]');
  await lab.waitForSelector('[data-op="home"]');
  await lab.click('[data-op="home"]');
  t.check('Üben verändert den Fortschritt nicht',await lab.locator('progress[aria-label="Gelöste Missionen"]').getAttribute('value')==='0');
  await admin.close();

  for (const [level,size] of [t.DESK,t.PHONE,t.PHONE_QUER,t.DESK].entries()) {
    const page=await t.newPage(size);
    await page.goto(t.url,{waitUntil:'load'});
    const frame=await t.frame(page);
    const btn=a=>frame.locator('[data-action="'+a+'"]');
    const click=async a=>{
      try{await btn(a).click({timeout:4500});}
      catch(e){throw new Error('Training '+level+' / '+a+' · '+(await frame.locator('main').innerText()).slice(-200).replaceAll('\n',' ')+' · '+e.message);}
    };
    const value=id=>frame.locator('#'+id).textContent();
    await frame.waitForSelector('.station');
    t.check('Normale Spieler starten mit einer Station',await frame.locator('.station:enabled').count()===1);
    await campaign(t,frame,level);
    t.check('Spielstand an App übergeben '+level,page.states.some(row=>row.game_key==='hacklabor'&&row.data.operation?.[level]?.run?.version===3));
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
          for(let k=0;k<3;k++){
            const bit=1<<k;
            if((effective(masks)^goal)&bit){
              const col=masks[2]&bit?2:masks[0]&bit?0:masks[1]&bit?1:0;
              await click('key'+col+k);
            }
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
          const flag=frame.locator('#frame button');
          const line=await frame.locator('#frame .monitor').innerText();
          if(/Gast · Eintritt|schreibt|17:05Z/.test(line))await flag.click();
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
