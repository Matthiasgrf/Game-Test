import {build,stages,levels,correct} from './operation.js';

const btn=(action,text,cls='',attrs='')=>'<button data-op="'+action+'" class="'+cls+'" '+attrs+'>'+text+'</button>';
const pressed=on=>'aria-pressed="'+on+'"';
const pad=n=>String(n).padStart(2,'0');
const day=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();};
const random=()=>Math.floor(Math.random()*2147483647);
const speech=()=>window.speechSynthesis;
const fresh=(seed,m=0)=>({seed,m,step:0,opened:[],selection:null,fail:0,xp:0,hints:0});
const rank=x=>x>=700?'Einsatzleitung':x>=400?'Spurensucher':x>=200?'Netzwache':'Azubi';
const name=(m)=>pad(m+1)+' · '+stages[m][0];

export function campaign({main,kit,save,level,setLevel,training,house,show}){
  let daily=false, run, chapter, task, list, hint='', message='', tool='', active=false;
  const profiles=save.operation??={};
  const profile=()=>profiles[level()]??={run:fresh(random()),record:0,finished:0};
  const store=()=>kit.storage.saveProgress({...save,level:level()});
  const stop=()=>speech()?.cancel();
  const voice=()=>speech()&&window.SpeechSynthesisUtterance?btn('read','◖ Vorlesen','compact'):'';
  const display=html=>{stop();show('<div class="ops">'+html+'</div>');};
  function hub(){
    active=false;daily=false;kit.setState('menu');
    const p=profile(),r=p.run,n=r.m,done=n===8;
    const history=build(r.seed,level());
    display(`<div class="hero command"><div><b>FUCHS IM NETZ / 01</b><h1>Operation<br><em>Schattenfuchs</em></h1>
      <p>${done?'Das Baumhaus ist wieder sicher. Deine Beweise sind im Archiv.':n?history[n-1].proof:'23:47 Uhr. Alarm im Baumhaus! Jemand hat die Baupläne verändert. Finde mit Pixel heraus, was passiert ist.'}</p>
      </div><img src="fox.svg" alt="Pixel, dein Coach"></div>
      <div class="row"><b>EINSATZSTUFE</b>${voice()}</div>
      <div class="grid">${levels.map((x,i)=>btn('level'+i,x,'',pressed(i===level()))).join('')}</div>
      <div class="brief"><div class="row">${house(Math.floor(n*5/8))}<div class="grow"><b>${rank(r.xp)} · ${r.xp} XP</b>
      <progress value="${n}" max="8" aria-label="Gelöste Missionen"></progress><small>${n}/8 Abzeichen · Rekord ${Math.max(p.record,r.xp)} XP</small></div></div>
      ${done?btn('certificate','✦ Urkunde ansehen','primary'):btn('launch',name(n)+' · '+(n||r.step||r.opened.length||r.selection?'Fortsetzen':'Fall starten')+' →','primary')}</div>
      <h2>Einsatzkarte</h2><div class="stationlist">${stages.map(([label,title,badge],i)=>btn(i<n?'proof'+i:'launch',
      '<b>'+pad(i+1)+'</b><span>'+label+'<small>'+(i<n?'✓ '+badge:title)+'</small></span>'+(i<n?'◆':i===n?'→':'○'),'station '+(i===n?'current':i<n?'done':''),i>n?'disabled':'')).join('')}</div>
      <div id="archive" role="status"></div>
      <div class="row">${btn('daily',p.daily?.seed===day()&&p.daily.done?'✓ Tagesfall gelöst':'◷ Tagesfall')}${btn('training','Freies Training · 60 Fälle')}</div>
      ${done?btn('restart','Neue Ermittlung starten','primary'):''}
      <p><small>Nur im erfundenen Übungsnetz mit Erlaubnis testen. Deine Ermittlung wird nach jedem Schritt gespeichert. Jeder Einsatz bringt bis zu 100 XP. Hinweise kosten nichts.</small></p>`);
  }
  function launch(isDaily){
    daily=isDaily;
    const p=profile();
    if(daily&&p.daily?.seed!==day())p.daily=fresh(day(),day()%7);
    run=daily?p.daily:p.run;
    if(run.m>=8||run.done)return hub();
    active=true;kit.setState('play');
    list=build(run.seed,level());
    loadStep();
  }
  function loadStep(){
    chapter=list[run.m];task=chapter.steps[run.step];
    run.selection??=(task.initial||[]).map(x=>task.choices.indexOf(x));
    tool=hint=message='';store();render();
  }
  const note=()=>list.slice(0,run.m).map((c,i)=>'<p><b>'+name(i)+'</b><br>'+c.proof+'</p>').join('')||'<p>Hier landet dein erster Beweis, sobald du die Post geprüft hast.</p>';
  function render(){
    const first=!daily&&!run.m&&!run.step;
    display(`<div class="row tools">${btn('home','‹ Zentrale')}${btn('book','▤ Beweise')}${level()>=2?btn('terminal','>_ Terminal'):''}${voice()}</div>
      <div id="tool" aria-live="polite"></div>
      <div class="row"><b>${daily?'TAGESFALL':name(run.m)} / ${run.step+1} VON ${chapter.steps.length}</b><em>${run.xp} XP</em></div>
      <h2>${stages[run.m][1]}</h2>
      <div class="workspace"><section class="brief">
      <p>${chapter.story}</p>
      ${first?'<p class="tutorial"><strong>So geht’s</strong><br>1. Öffne die Briefe im Labor.<br>2. Vergleiche die echten Ziele.<br>3. Markiere den Köder und prüfe deine Wahl. Kein Link öffnet eine Seite.</p>':''}
      <div class="row coach"><img src="fox.svg" class="mini" alt="">${btn('hint','Pixel fragen','ai')}</div>
      <div id="help" role="status"></div></section>
      <section class="panel"><b>${stages[run.m][0].toUpperCase()} / LABOR</b>
      <h3>${task.title}</h3><p>${task.rule}</p>
      <div id="board"></div><div id="response" role="status"></div>
      ${btn('check',task.kind==='switch'?'Einstellung testen →':'Auswahl prüfen →','primary')}
      </section></div>`);
    board();
    if(run.hints)giveHint(false);
  }
  const el=id=>main.querySelector('#'+id);
  function board(focus){
    const s=run.selection;
    const {kind,choices,inspect,values}=task;
    let html='';
    if(inspect){
      html+=(task.map?'<div class="router">◉ &nbsp; NETZVERTEILER</div>':'')+'<div class="'+(task.map?'nodes':'')+'">';
      html+=choices.map((x,i)=>btn('open'+i,(run.opened.includes(i)?'✓ ':task.map?'◉ ':'✉ ')+x,'line','aria-expanded="'+run.opened.includes(i)+'"')).join('')+'</div>';
      html+=run.opened.map(i=>'<div class="readout"><b>'+choices[i]+'</b><div class="evidence">'+inspect[choices[i]]+'</div></div>').join('');
      html+='<small>'+run.opened.length+' / '+choices.length+' untersucht · Tippe dann auf deine Wahl.</small>';
    }
    if(kind==='order')html+='<div class="readout">'+(s.length?s.map((v,i)=>(i+1)+'. '+choices[v]).join('<br>'):'Noch keine Reihenfolge')+'</div>'+btn('undo','↶ Letzten Schritt zurück','compact',s.length?'':'disabled');
    if(kind==='diff')html+='<small>Bauteil · Geprüft → Heute</small>';
    html+=choices.map((x,i)=>{
      const on=s.includes(i);
      const mark=kind==='switch'?(on?'✓ '+(task.on||'An'):'– '+(task.off||'Aus')):kind==='order'&&on?s.indexOf(i)+1:on?'✓':'○';
      const text=values?x+' · '+values[x].join(' → '):x;
      const packet=run.m===3&&kind==='switch'?'<i class="wire" aria-hidden="true"></i>':'';
      return btn('choose'+i,'<span>'+text+packet+'</span><strong>'+mark+'</strong>','option',pressed(on)+(kind==='order'&&on||inspect&&!run.opened.includes(i)?' disabled':''));
    }).join('');
    if(run.m===3&&kind==='order'){
      const test=['Gast','Bauplatz','Fremdnetz'].map(source=>{
        const match=s.map(i=>choices[i]).find(rule=>rule.includes('übrigen')||rule.includes('Club')&&source!=='Fremdnetz'||rule.includes('Gast')&&source==='Gast');
        return source+' · '+(!match?'offen zur Prüfung':match.startsWith('Erlaube')?'durchgelassen':'blockiert');
      });
      html+='<div class="readout"><b>PROBELAUF</b><br>'+test.join('<br>')+'</div>';
    }
    if(task.rights){
      const names=['Lesen','Ändern','Löschen'];
      html+='<div class="readout">Wirksam · '+(names.filter((x,k)=>((task.rights&(1<<k))||s.includes(choices.indexOf('Direkt · '+x)))&&!s.includes(choices.indexOf('Sperre · '+x))).join(', ')||'Kein Zugriff')+'</div>';
    }
    el('board').innerHTML=html;
    el('response').textContent=message;
    if(task.inspect&&focus?.startsWith('open')){
      const index=Number(focus.slice(4));
      el('board').querySelectorAll?.('.readout')[run.opened.indexOf(index)]?.scrollIntoView({block:'nearest'});
    }
    if(focus)main.querySelector('[data-op="'+focus+'"]:not(:disabled)')?.focus({preventScroll:true});
  }
  function giveHint(next=true){
    if(next)run.hints=Math.min(2,run.hints+1);
    const labels=task.goal.map(x=>task.choices[x]);
    hint=run.hints===1?task.hint:'Meine Lösung zum Vergleichen · '+labels.join(task.kind==='order'?' → ':' / ');
    el('help').textContent=hint;
    store();
  }
  function check(){
    const s=run.selection;
    if(task.kind==='pick'&&!s.length)message='Markiere zuerst eine Antwort.';
    else if(task.inspect&&run.opened.length<task.choices.length)message='Öffne erst alle Hinweise. Vergleiche auch die anderen Möglichkeiten.';
    else if(task.kind==='order'&&s.length<task.goal.length)message='Es fehlen noch Schritte. Wähle insgesamt '+task.goal.length+'.';
    else if(correct(task,s)){
      kit.sound.richtig();
      const last=run.step===chapter.steps.length-1;
      const score=Math.max(50,100-10*run.fail);
      if(last){
        run.xp+=score;
        if(daily)run.done=true;
        else{
          run.m++;
          const p=profile();
          if(run.m===8){p.finished++;p.record=Math.max(p.record,run.xp);}
        }
        run.step=run.fail=0;
      }else run.step++;
      run.hints=0;run.opened=[];run.selection=null;store();
      const end=last&&(daily||run.m===8);
      if(end){kit.setState('end');kit.sound.gewonnen();}
      const m=daily||!last?run.m:run.m-1;
      display(`<div class="panel reward"><b>${last?'◆ '+stages[m][2]+' · +'+score+' XP':'✓ TEILSCHRITT GESCHAFFT'}</b>
      <div class="trophy">${house(last?Math.ceil((m+1)*5/8):Math.floor(m*5/8))}</div>
      <h2>${end?daily?'Tagesfall gelöst!':'Baumhaus gerettet!':last?'Beweis gesichert':'Richtig kombiniert!'}</h2>
      <p>${task.why}</p>${last?'<div class="brief">'+chapter.proof+'</div>':''}
      ${btn(end?daily?'home':'certificate':'next',end?daily?'Zur Zentrale':'Urkunde ansehen':last?'Weiter zu '+name(run.m)+' →':'Weiter →','primary')}
      ${!end?btn('home','Zur Zentrale','compact'):''}${voice()}</div>`);
      return;
    }else{
      run.fail++;kit.sound.falsch();
      const wrong=s.find((v,i)=>task.kind==='order'?v!==task.goal[i]:!task.goal.includes(v));
      message=task.kind==='order'?'Die Reihenfolge stimmt ab Schritt '+(s.findIndex((v,i)=>task.goal[i]!==v)+1)+' noch nicht. Nimm die letzten Schritte zurück.':
        wrong!==undefined?'Prüfe „'+task.choices[wrong]+'“ noch einmal.':'Da fehlt noch etwas. '+task.hint;
      if(run.m===3&&wrong!==undefined)message+=' Dieser Weg würde die Regel verletzen. Das Paket bleibt im Testnetz.';
      if(run.m===4)message+=' Der Testschlüssel wurde nicht aktiviert.';
      store();
    }
    el('response').textContent=message;el('response').scrollIntoView({block:'nearest'});
  }
  function certificate(){
    const p=profile();
    display(`<div class="panel reward cert"><b>HACKLABOR / OPERATION SCHATTENFUCHS</b>
      <h1>Urkunde</h1><div class="trophy">${house(5)}</div>
      <h2>Baumhausretter · ${levels[level()]}</h2><p>Du hast alle acht Einsätze gelöst, die verlorene Kopie gemeldet und den Bauplan wiederhergestellt.</p>
      <strong>${p.run.xp} / 800 XP · ${p.finished} abgeschlossene Ermittlungen</strong>
      <p>${stages.map(a=>'◆ '+a[2]).join(' · ')}</p>
      ${btn('print','Drucken / PDF','primary')}${btn('home','Zentrale','compact')}</div>`);
  }
  function terminal(cmd){
    const commands={hilfe:'netz · log · beweise · regel',regel:task.rule,beweise:list.slice(0,run.m).map(x=>x.proof).join('\n')||'Noch keine Beweise.',
      netz:run.m>=1?Object.entries(list[1].steps[0].inspect).map(([k,v])=>k+' · '+v).join('\n'):'Netzkarte ab Einsatz 2.',
      log:run.m>=2?list[2].steps[0].choices.join('\n'):'Protokoll ab Einsatz 3.'};
    el('output').textContent=Object.hasOwn(commands,cmd)?commands[cmd]:'Unbekannter Laborbefehl. Tippe hilfe.';
  }
  main.addEventListener('submit',e=>{
    if(e.target.id!=='console')return;
    e.preventDefault();if(!kit.paused)terminal(el('command').value.trim().toLowerCase());
  });
  main.addEventListener('click',e=>{
    const button=e.target.closest('button[data-op]');
    if(!button||button.disabled||kit.paused)return;
    const a=button.dataset.op,i=Number(a.replace(/\D/g,''));
    if(a==='read'){
      if(speech().speaking)return stop();
      const u=new SpeechSynthesisUtterance(main.innerText.slice(0,3500));u.lang='de-DE';u.rate=.92;speech().speak(u);return;
    }
    stop();
    if(a==='home')return hub();
    if(a==='training')return training();
    if(a.startsWith('level')){setLevel(i);store();return hub();}
    if(a==='launch'||a==='daily')return launch(a==='daily');
    if(a==='certificate')return certificate();
    if(a==='print')return window.print();
    if(a==='restart'){profile().run=fresh(random());store();return launch(false);}
    if(a.startsWith('proof')){
      el('archive').innerHTML='<div class="brief">'+build(profile().run.seed,level())[i].proof+'</div>';
      return el('archive').scrollIntoView({block:'nearest'});
    }
    if(!active)return;
    if(a==='next')return loadStep();
    if(a==='hint')return giveHint();
    if(a==='check')return check();
    if(a==='book'||a==='terminal'){
      tool=tool===a?'':a;
      el('tool').innerHTML=!tool?'':tool==='book'?'<section class="panel">'+note()+'</section>':
        '<form id="console" class="panel"><b>LABOR / SIMULATION</b><div class="row"><input id="command" aria-label="Laborbefehl" placeholder="hilfe" autocomplete="off"><button type="submit">Ausführen</button></div><pre id="output"></pre></form>';
      if(tool==='terminal'){terminal('hilfe');el('command').focus();}
      return;
    }
    message='';
    const s=run.selection;
    if(a.startsWith('open')){
      if(!run.opened.includes(i))run.opened.push(i);
    }else if(a==='undo')s.pop();
    else if(a.startsWith('choose')){
      if(task.kind==='pick')run.selection=[i];
      else if(s.includes(i))s.splice(s.indexOf(i),1);
      else s.push(i);
    }
    board(a);store();
  });
  return hub;
}
