import {build,stages,levels,correct,points} from './operation.js';

const btn=(action,text,cls='',attrs='')=>'<button data-op="'+action+'" class="'+cls+'" '+attrs+'>'+text+'</button>';
const pressed=on=>'aria-pressed="'+on+'"';
const pad=n=>String(n).padStart(2,'0');
const day=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();};
const random=()=>Math.floor(Math.random()*2147483647);
const speech=()=>window.speechSynthesis;
const fresh=(seed,m=0)=>({version:3,learn:false,cut:[],outages:0,extra:false,found:false,bonus:0,cost:0,seed,m,step:0,opened:[],selection:null,fail:0,xp:0,hints:0});
const rank=x=>x>=700?'Einsatzleitung':x>=400?'Spurensucher':x>=200?'Netzwache':'Azubi';
const shape={
  Leiter:'M5 2v20M17 2v20M5 6h12M5 12h12M5 18h12',
  Brücke:'M2 19V8h20v11M3 19q9-17 18 0M2 5h20',
  Dach:'M2 16L12 5l10 11H2zM6 17v4h12v-4',
  Fenster:'M3 3h18v18H3zM12 3v18M3 12h18',
  Tür:'M5 22V2h14v20zM14 13h2',
  Seil:'M12 1v6c-13 13 13 13 0 0v15'
};
const sketch=(part,n)=>'<span class="sketch">'+Array.from({length:n},()=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+shape[part]+'"/></svg>').join('')+'<small>× '+n+'</small></span>';
const ending=r=>r.outages?'Netz wieder online':r.extra?'Spurenprofi':'Fall gelöst';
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
    display(`<div class="hero command"><div><b>FUCHS IM NETZ / 03</b><h1>Operation<br><em>Schattenfuchs</em></h1>
      <p>${done?'Das Baumhaus ist wieder sicher. Deine Beweise sind im Archiv.':n?history[n-1].proof:'Alarm im Baumhaus! Angriff, Panne oder falscher Alarm? Sammle mit Pixel Beweise und halte den Club am Laufen.'}</p>
      </div><img src="fox.svg" alt="Pixel, dein Coach"></div>
      <div class="row"><b>EINSATZSTUFE</b>${voice()}</div>
      <div class="grid">${levels.map((x,i)=>btn('level'+i,x,'',pressed(i===level()))).join('')}</div>
      <div class="row"><b>${history.meta.tag}</b>${!done&&!n&&!r.step&&r.selection===null?btn('mode',r.learn?'Lernmodus · ohne Wertung':'Challenge · mit XP','compact'):''}</div>
      ${r.migrated?'<p>Neues Labor! Abgeschlossene Stationen und Punkte bleiben. Deine aktuelle Station beginnt mit einer neuen Akte. Lies die Beweise noch einmal.</p>':''}
      <div class="brief"><div class="row">${house(Math.floor(n*5/8))}<div class="grow"><b>${r.learn?'Lernmodus':rank(r.xp)+' · '+r.xp+' XP + '+(r.bonus||0)+' Bonus'}</b>
      <progress value="${n}" max="8" aria-label="Gelöste Missionen"></progress><small>${n}/8 Abzeichen · Rekord ${Math.max(p.record,r.xp)} XP</small></div></div>
      ${done?btn('certificate','✦ Urkunde ansehen','primary'):btn('launch',name(n)+' · '+(n||r.step||r.opened.length||r.selection?'Fortsetzen':'Fall starten')+' →','primary')}</div>
      <h2>Einsatzkarte</h2><small>Fallarchiv · ${(p.solved||0).toString(2).split('1').length-1}/8 Ursachen aufgeklärt</small><div class="collection">${Array.from({length:8},(_,i)=>'<span class="'+((p.solved||0)&(1<<i)?'lit':'')+'">'+((p.solved||0)&(1<<i)?'◆':pad(i+1))+'</span>').join('')}</div><div class="stationlist">${stages.map(([label,title,badge],i)=>btn(i<n?'proof'+i:'launch',
      '<b>'+pad(i+1)+'</b><span>'+label+'<small>'+(i<n?'✓ '+badge:title)+'</small></span>'+(i<n?'◆':i===n?'→':'○'),'station '+(i===n?'current':i<n?'done':''),i>n?'disabled':'')).join('')}</div>
      <div id="archive" role="status"></div>
      <div class="row">${btn('daily',p.daily?.seed===day()&&p.daily.done?'✓ Tagesfall gelöst':'◷ Tagesfall','',p.daily?.seed===day()&&p.daily.done?'disabled':'')}${btn('training','Freies Training · 60 Fälle')}</div>
      ${done?btn('restart','Neue Ermittlung starten','primary'):''}
      <p><small>Nur im erfundenen Übungsnetz mit Erlaubnis testen. Deine Ermittlung wird nach jedem Schritt gespeichert. Challenge · 100 XP je Einsatz. Erster Tipp frei, zweiter −15, Lösung höchstens 50 XP, Fehler −10 bis zum Minimum von 50. Im Lernmodus kannst du ohne Wertung üben.</small></p>`);
  }
  function launch(isDaily){
    daily=isDaily;
    const p=profile();
    if(daily&&p.daily?.seed!==day()){p.daily=fresh(day(),day()%7);p.daily.learn=p.run.learn;}
    run=daily?p.daily:p.run;
    run.migrated=false;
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
    display(`<div class="row tools">${btn('home','‹ Zentrale')}${btn('book','▤ Beweise')}${btn('network','◉ Netz')}${btn('terminal','>_ Terminal')}${voice()}</div>
      <div id="gauges"></div><div id="tool" aria-live="polite"></div>
      <div class="row"><b>${daily?'TAGESFALL':name(run.m)} / ${run.step+1} VON ${chapter.steps.length}</b><em>${run.learn?'Lernen':run.xp+' XP · +'+run.bonus+' Bonus'}</em></div>
      <h2>${stages[run.m][1]}</h2>
      <div class="workspace"><section class="brief">
      <p>${chapter.story}</p>
      ${first?'<p class="tutorial"><strong>So geht’s</strong><br>1. Öffne die Briefe im Labor.<br>2. Lies die Briefe und ihre Spuren.<br>3. Markiere den passenden Brief und prüfe deine Wahl. Kein Link öffnet eine Seite.</p>':''}
      ${level()<2?'<details><summary>Wörterbuch</summary><p>Firewall = digitaler Türsteher. Vorgang = zusammengehörige Schritte. Sicherung = Ersatzkopie. KI = Computerprogramm, das sich irren kann. Archiv = Ordner für Baupläne. Siegel = Prüfzeichen.</p></details>':''}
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
  const links=()=>list[1].steps[0].choices;
  function network(){
    const items=links(),off=run.cut.includes(items.length);
    return '<div class="panel network"><b>ÜBUNGSNETZ · VERBINDUNGEN TESTEN</b><p>Tippe auf einen Anschluss. Trenne und verbinde ihn wieder. Am Ende müssen alle Geräte online sein.</p>'+
      btn('cut'+items.length,'◉ Verteiler · '+(off?'aus':'an'),'router',pressed(!off))+
      '<div class="nodes">'+items.map((x,i)=>btn('cut'+i,x+'<small>'+(off?'Verteiler aus':run.cut.includes(i)?'Getrennt':'Online')+'</small>','line',pressed(!off&&!run.cut.includes(i)))).join('')+'</div>'+
      '<div class="evidence">'+(off?'Alle Geräte im Übungsnetz sind offline. Auch die Kamera kann kein Bild senden.':run.cut.length?'Kein Datenaustausch mit '+run.cut.map(i=>items[i]).join(', ')+'.':'Alle Übungswege sind verbunden.')+'</div>'+
      (run.m>=1?items.map((x,i)=>btn('inspect'+i,'⌕ '+x,'compact')).join(''):'Netzdetails ab Station 2.')+
      '<div id="probe"></div></div>';
  }
  function gauges(){
    const s=run.selection, chosen=s.map(i=>task.choices[i]),total=links().length;
    const dark=run.cut.includes(total)||chosen.includes('Gesamtes Netz abschalten');
    let availability=dark?0:Math.round(100*(total-run.cut.length)/total);
    let security=run.m<3?50:run.m<5?75:100;
    let effect='';
    if(run.m===3&&task.kind==='switch'){
      const bad=s.filter(i=>!task.goal.includes(i)).length;
      security=Math.max(0,100-40*bad);
      availability=Math.min(availability,Math.round(100*task.goal.filter(i=>s.includes(i)).length/task.goal.length));
      effect=bad?'Ein unerlaubter Weg ist offen.':availability<100?'Ein benötigter Weg fehlt.':'Der Club arbeitet. Fremde Wege sind zu.';
    }
    if(task.key){
      const on=k=>task.rights!==undefined?((task.rights&(1<<k))||chosen.includes('Direkt · '+['Lesen','Ändern','Löschen'][k]))&&!chosen.includes('Sperre · '+['Lesen','Ändern','Löschen'][k]):chosen.includes(['Lesen','Ändern','Löschen'][k]);
      const allowed=['lesen','ändern','löschen'].filter((_,k)=>on(k));
      effect='Probelauf · Die Rolle kann '+(allowed.join(', ')||'nichts')+'.';
      security=correct(task,s)?100:60;
    }
    if(task.kind==='response'){
      security=chosen.includes(task.fix)?100:50;
      if(chosen.includes('Alle Beweise löschen'))effect='Die Beweise wären verloren. Nimm den Schritt zurück.';
      else if(dark)effect='Das Netz steht still. Auch die Sicherung ist unerreichbar.';
      else if(chosen.includes('Plan zurückholen')&&!chosen.includes(task.repair))effect='Die Ursache ist noch aktiv. Der Plan ist gefährdet.';
      else effect=chosen.includes(task.fix)?'Ursache bearbeitet. Prüfe nun die übrigen Maßnahmen.':'Die Ursache ist noch offen.';
    }
    el('gauges').innerHTML='<div class="meters">'+[['Schutz',security],['Verfügbar',availability],['Ermittelt',Math.floor(100*(run.m+run.step/chapter.steps.length)/8)]].map(([label,v])=>'<span>'+label+' '+v+' %<progress aria-label="'+label+'" value="'+v+'" max="100"></progress></span>').join('')+'</div>';
    if(task.kind==='response'){
      const state=[
        [chosen.includes('Spuren sichern')&&!chosen.includes('Alle Beweise löschen'),'Spuren gesichert'],
        [chosen.includes(task.repair)&&chosen.includes(task.fix),'Ursache geklärt'],
        [!task.damage||chosen.includes('Plan zurückholen'),task.damage?'Plan zurückgeholt':'Original erhalten'],
        [chosen.includes('Club informieren'),'Bericht']
      ];
      return '<div class="readout"><b>PROBELAUF</b><div class="timeline">'+state.map(([on,label])=>'<span>'+(on?'✓ ':'○ ')+label+'</span>').join('')+'</div>'+effect+'</div>';
    }
    return effect?'<div class="readout" role="status">'+effect+'</div>':'';
  }
  function inspect(i){
    const x=links()[i],data=list[1].steps[0].inspect[x];
    if(x===list.meta.id)run.found=true;
    store();
    return x+' · '+data+(x===list.meta.id?' · Gleiche Spur wie im Postfach.':'');
  }
  function collect(){
    if(!run.found)return 'Untersuche im Netz zuerst das Gerät mit der Spur aus dem Postfach.';
    if(run.extra)return 'Diese Spur ist bereits gesichert.';
    run.extra=true;
    if(!run.learn)run.bonus+=20;
    store();
    return 'Zusatzbeweis gesichert · '+list.meta.id+' gehört zu '+list.meta.token+(run.learn?'':' · +20 Bonus-XP');
  }
  function board(focus){
    const s=run.selection;
    const {kind,choices,inspect,values}=task;
    let html='';
    const ordered=kind==='order'||kind==='response';
    if(inspect){
      html+=(task.map?'<div class="router">◉ &nbsp; NETZVERTEILER</div>':'')+'<div class="'+(task.map?'nodes':'')+'">';
      html+=choices.map((x,i)=>btn('open'+i,(run.opened.includes(i)?'✓ ':task.map?'◉ ':'✉ ')+x,'line','aria-expanded="'+run.opened.includes(i)+'"')).join('')+'</div>';
      html+=run.opened.map(i=>'<div class="readout"><b>'+choices[i]+'</b><div class="evidence">'+inspect[choices[i]]+'</div></div>').join('');
      html+='<small>'+run.opened.length+' / '+choices.length+' untersucht · Tippe dann auf deine Wahl.</small>';
    }
    if(ordered)html+='<div class="readout">'+(s.length?s.map((v,i)=>(i+1)+'. '+choices[v]).join('<br>'):'Noch keine Reihenfolge')+'</div>'+btn('undo','↶ Letzten Schritt zurück','compact',s.length?'':'disabled');
    if(kind==='diff')html+='<small>Bauteil · Geprüft → Heute</small>';
    html+=choices.map((x,i)=>{
      const on=s.includes(i);
      const mark=kind==='switch'?(on?'✓ '+(task.on||'An'):'– '+(task.off||'Aus')):ordered&&on?s.indexOf(i)+1:on?'✓':'○';
      const text=values?'<b>'+x+'</b><span class="pair">'+sketch(x,values[x][0])+sketch(x,values[x][1])+'</span>':x;
      const packet=run.m===3&&kind==='switch'?'<i class="wire" aria-hidden="true"></i>':'';
      return btn('choose'+i,'<span>'+text+packet+'</span><strong>'+mark+'</strong>','option',pressed(on)+(ordered&&on||inspect&&!run.opened.includes(i)?' disabled':''));
    }).join('');
    if(run.m===3&&kind==='order'){
      const test=['Gast','Bauplatz','Fremdnetz'].map(source=>{
        const match=s.map(i=>choices[i]).find(rule=>rule.includes('übrigen')||rule.includes('Club')&&source!=='Fremdnetz'||rule.includes('Gast')&&source==='Gast');
        return source+' · '+(!match?'offen zur Prüfung':match.startsWith('Erlaube')?'durchgelassen':'blockiert');
      });
      html+='<div class="readout"><b>PROBELAUF</b><br>'+test.join('<br>')+'</div>';
    }
    if(task.rights!==undefined){
      const names=['Lesen','Ändern','Löschen'];
      html+='<div class="readout">Wirksam · '+(names.filter((x,k)=>((task.rights&(1<<k))||s.includes(choices.indexOf('Direkt · '+x)))&&!s.includes(choices.indexOf('Sperre · '+x))).join(', ')||'Kein Zugriff')+'</div>';
    }
    el('board').innerHTML=html+gauges();
    el('response').textContent=message;
    if(task.inspect&&focus?.startsWith('open')){
      const index=Number(focus.slice(4));
      el('board').querySelectorAll?.('.readout')[run.opened.indexOf(index)]?.scrollIntoView({block:'nearest'});
    }
    if(focus)main.querySelector('[data-op="'+focus+'"]:not(:disabled)')?.focus({preventScroll:true});
  }
  function giveHint(next=true){
    if(next)run.hints=Math.min(3,run.hints+1);
    const labels=task.goal.map(x=>task.choices[x]);
    if(!run.learn)run.cost=Math.max(run.cost,run.hints===3?50:run.hints===2?15:0);
    const second=task.kind==='response'?'Löse das Problem an der Quelle. Sichere die Beweise vor der Wiederherstellung.':
      task.kind==='order'?'Beginne mit „'+labels[0]+'“.':
      task.kind==='pick'&&task.choices.length>2?'Du kannst „'+task.choices.find(x=>!labels.includes(x))+'“ ausschließen.':
      task.kind==='pick'?'Lies die Meldung noch einmal. Begründe deine Wahl mit der passenden Spur.':
      'Genau '+labels.length+' Felder müssen markiert sein.';
    hint=run.hints===1?task.hint:run.hints===2?second:'Beispiellösung · '+(labels.join(['order','response'].includes(task.kind)?' → ':' / ')||'Alles frei lassen');
    const button=main.querySelector('[data-op="hint"]');
    button.textContent=run.hints===1?'Zweiter Tipp'+(run.learn?'':' (−15 XP)'):run.hints===2?'Lösung zeigen'+(run.learn?'':' (max. 50 XP)'):'Lösung sichtbar';
    button.disabled=run.hints===3;
    el('help').textContent=hint;
    store();
  }
  function check(){
    const s=run.selection;
    if(run.cut.length)message='Öffne „Netz“ und verbinde die getrennten Geräte wieder.';
    else if(task.kind==='pick'&&!s.length)message='Markiere zuerst eine Antwort.';
    else if(task.inspect&&run.opened.length<task.choices.length)message='Öffne erst alle Hinweise. Vergleiche auch die anderen Möglichkeiten.';
    else if(task.kind==='order'&&s.length<task.goal.length)message='Es fehlen noch Schritte. Wähle insgesamt '+task.goal.length+'.';
    else if(correct(task,s)){
      kit.sound.richtig();
      const last=run.step===chapter.steps.length-1;
      const score=run.learn?0:points(run);
      const bonus=task.bonus&&!run.learn&&!run.cost&&!run.fail?task.bonus:0;
      run.bonus+=bonus;
      if(last){
        run.xp+=score;
        if(daily)run.done=true;
        else{
          run.m++;
          const p=profile();
          if(run.m===8){p.solved=(p.solved||0)|(1<<list.meta.path);p.finished++;p.record=Math.max(p.record,run.xp);}
        }
        run.step=run.fail=run.cost=0;
      }else run.step++;
      run.hints=0;run.opened=[];run.selection=null;store();
      const end=last&&(daily||run.m===8);
      if(end){kit.setState('end');kit.sound.gewonnen();}
      const m=daily||!last?run.m:run.m-1;
      display(`<div class="panel reward"><b>${last?'◆ '+stages[m][2]+(run.learn?'':' · +'+score+' XP')+(bonus?' · +25 Bonus':''):'✓ TEILSCHRITT GESCHAFFT'}</b>
      <div class="trophy">${house(last?Math.ceil((m+1)*5/8):Math.floor(m*5/8))}</div>
      <h2>${end?daily?'Tagesfall gelöst!':ending(run)+'!':last?'Beweis gesichert':'Richtig kombiniert!'}</h2>
      <p>${task.why}</p>${last?'<div class="brief">'+chapter.proof+'</div>':''}
      ${btn(end?daily?'home':'certificate':'next',end?daily?'Zur Zentrale':'Urkunde ansehen':last?'Weiter zu '+name(run.m)+' →':'Weiter →','primary')}
      ${!end?btn('home','Zur Zentrale','compact'):''}${voice()}</div>`);
      return;
    }else{
      run.fail++;kit.sound.falsch();
      const wrong=s.find((v,i)=>task.kind==='order'?v!==task.goal[i]:!task.goal.includes(v));
      message=task.kind==='order'?'Die Reihenfolge stimmt ab Schritt '+(s.findIndex((v,i)=>task.goal[i]!==v)+1)+' noch nicht. Nimm die letzten Schritte zurück.':
        wrong!==undefined?'Prüfe „'+task.choices[wrong]+'“ noch einmal.':'Da fehlt noch etwas. '+task.hint;
      if(task.kind==='response')message=wrong!==undefined?'Passt „'+task.choices[wrong]+'“ zu den Beweisen? Nimm unpassende Schritte zurück.':
        s.length<task.goal.length?'Noch nicht vollständig. Prüfe die Ursache, die Spuren und die Meldung.':s.at(-1)!==task.goal.at(-1)?'Informiere den Club über das Ergebnis erst zum Schluss.':task.attack&&s.indexOf(task.goal[1])>s.indexOf(task.goal[2])?'Stoppe den fremden Vorgang vor der weiteren Reparatur.':'Sichere die Spuren und behebe die Ursache vor dem Zurückspielen.';
      if(run.m===3&&task.kind==='switch'&&wrong!==undefined)message+=' Dieser Weg würde die Regel verletzen. Das Paket bleibt im Testnetz.';
      if(task.key)message+=' Der Testschlüssel wurde nicht aktiviert.';
      store();
    }
    el('response').textContent=message;el('response').scrollIntoView({block:'nearest'});
  }
  function certificate(){
    const p=profile();
    display(`<div class="panel reward cert"><b>HACKLABOR / OPERATION SCHATTENFUCHS</b>
      <h1>Urkunde</h1><div class="trophy">${house(5)}</div>
      <h2>Baumhausretter · ${levels[level()]}</h2><p>${ending(p.run)} · ${build(p.run.seed,level())[7].proof}</p>
      <strong>${p.run.learn?'Lernmodus':p.run.xp+' / 800 XP + '+p.run.bonus+' Bonus'} · ${p.finished} abgeschlossene Ermittlungen</strong>
      <p>${stages.map(a=>'◆ '+a[2]).join(' · ')}</p>
      ${btn('print','Drucken / PDF','primary')}${btn('home','Zentrale','compact')}</div>`);
  }
  function terminal(cmd){
    const commands={hilfe:'geräte · untersuche 1 · log · beweis sichern · beweise · regel',regel:task.rule,beweise:list.slice(0,run.m).map(x=>x.proof).join('\n')||'Noch keine Beweise.',
      netz:run.m>=1?Object.entries(list[1].steps[0].inspect).map(([k,v])=>k+' · '+v).join('\n'):'Netzkarte ab Einsatz 2.',
      log:run.m>=2?list[2].steps[0].choices.join('\n'):'Protokoll ab Einsatz 3.'};
    const i=Number(cmd.match(/^untersuche (\d+)$/)?.[1])-1;
    commands.geräte=links().map((x,i)=>(i+1)+' · '+x).join('\n');
    if(run.m>=1&&links()[i])commands[cmd]=inspect(i);
    if(cmd==='beweis sichern')commands[cmd]=collect();
    el('output').textContent=Object.hasOwn(commands,cmd)?commands[cmd]:'Unbekannter Laborbefehl oder Gerät noch gesperrt. Tippe hilfe.';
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
    if(a==='mode'){profile().run.learn=!profile().run.learn;store();return hub();}
    if(a==='training')return training();
    if(a.startsWith('level')){setLevel(i);store();return hub();}
    if(a==='launch'||a==='daily')return launch(a==='daily');
    if(a==='certificate')return certificate();
    if(a==='print')return window.print();
    if(a==='restart'){const old=profile().run;profile().run=fresh((random()&2147483640)+((old.seed+1)%8));profile().run.learn=old.learn;store();return hub();}
    if(a.startsWith('proof')){
      el('archive').innerHTML='<div class="brief">'+build(profile().run.seed,level())[i].proof+'</div>';
      return el('archive').scrollIntoView({block:'nearest'});
    }
    if(!active)return;
    if(a==='next')return loadStep();
    if(a==='hint')return giveHint();
    if(a==='check')return check();
    if(a.startsWith('cut')){
      if(run.cut.includes(i))run.cut.splice(run.cut.indexOf(i),1);
      else{run.cut.push(i);run.outages++;}
      message='';el('tool').innerHTML=network();board();store();return;
    }
    if(a.startsWith('inspect')){
      el('probe').innerHTML='<p>'+inspect(i)+'</p>'+btn('collect','Spur sichern','compact');return;
    }
    if(a==='collect'){el('probe').textContent=collect();return;}
    if(a.startsWith('cmd')){terminal(button.textContent);return;}
    if(a==='book'||a==='terminal'||a==='network'){
      tool=tool===a?'':a;
      el('tool').innerHTML=!tool?'':tool==='network'?network():tool==='book'?'<section class="panel">'+note()+'</section>':
        '<form id="console" class="panel"><b>LABOR / SIMULATION</b><div class="row"><input id="command" aria-label="Laborbefehl" placeholder="hilfe" autocomplete="off"><button type="submit">Ausführen</button></div><pre id="output"></pre></form>';
      if(tool==='terminal'){
        const cmds=['geräte','log','regel','beweise',...(run.m>=1?[...links().map((_,i)=>'untersuche '+(i+1)),'beweis sichern']:[])];
        el('tool').innerHTML+='<div class="row">'+cmds.map((c,i)=>btn('cmd'+i,c,'compact')).join('')+'</div>';
        terminal('hilfe');if(level()>=2)el('command').focus();
      }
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
