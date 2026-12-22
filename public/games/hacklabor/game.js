import { campaign } from './campaign.js';
import { startKit } from '../shared/kit/kit.js';
import { mailFor, records, localTime, effective, rightsFor } from './lab.js';
import { cases, missions } from './cases.js';

const main = document.querySelector('main');
const lab = document.querySelector('#lab');
const levels = ['8 Jahre','10–12 Jahre','16–18 Jahre','Experten'];
const kit = startKit({ key: 'hacklabor', orientation: 'any', pause:()=>window.speechSynthesis?.cancel(), saveKey: 'hacklaborStand' });
const raw = kit.storage.loadProgress();
const saved=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
let level = levels[saved.level] ? Number(saved.level) : 0;
const practice=saved.practice??={};
const best = Array.from({length:12}, (_,i) => [0,1,2,3,4,5].includes(saved.best?.[i]) ? saved.best[i] : -1);
let mission, deck, step, correct, mistakes, elapsed, last, round, solved, streak, topStreak, bonus;
const button = (action, label, cls='', attrs='') =>
  '<button class="'+cls+'" data-action="'+action+'" '+attrs+'>'+label+'</button>';
const pressed = value => 'aria-pressed="'+value+'"';
function shuffle(a) {
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function show(html) {
  main.innerHTML=html;
  lab.scrollTop=0;
  const title=main.querySelector('h1,h2');
  title.tabIndex=-1;
  title.focus({preventScroll:true});
}
function menu() {
  kit.setState('menu');
  show(`<div class="hero"><div><b>FREIES TRAINING</b>
  <h1>Übungs<em>labor</em></h1>
  <p>Übe mit Pixel an fünf Fällen und einem Finale. Deine Sterne zählen separat.</p>
  </div><img src="fox.svg" alt="Pixel mit leuchtender Datenbrille"></div>
  ${button("hub","‹ Zur Kampagne","primary")}<br><br><b>01 / WÄHLE DEINE STUFE</b>
  <div class="grid">${levels.map((l,i)=>button('level'+i,l,'',pressed(i===level))).join('')}</div>
  <div class="row"><b>02 / MISSION STARTEN</b><small>5 Fälle + Finale · ca. 5 Min.</small></div>
  ${missions.map(([name,desc],i)=>{
    const score=best[level*3+i],resume=practice[level*3+i];
    return button('start'+i,`<b>0${i+1}</b><span>${name}<small>${resume?(resume.step===5?'Finale fortsetzen':'Weiter bei Fall '+(resume.step+1)+'/5'):desc}</small></span><em>${score<0?'→':'★ '+score+'/5'}</em>`,'case');
  }).join('')}
  <small>Nur im Übungslabor und mit Erlaubnis testen. Alle Spuren sind erfunden. Pixel hilft dir mit den Regeln.</small>`);
}
function start(i){
  mission=i;

  const old=practice[level*3+i];
  const rows=cases(i,level);
  const order=old?.order||shuffle(rows.map((_,id)=>id));
  deck=order.map(id=>({row:rows[id],id}));
  streak=old?.streak||0;topStreak=old?.topStreak||0;bonus=old?.bonus||0;
  step=old?.step||0;correct=old?.correct||0;elapsed=old?.elapsed||0;
  last=performance.now();
  kit.setState('play');
  if(step===5)finale();else next();
  mistakes=old?.mistakes||0;
}
function checkpoint(position=step){
  practice[level*3+mission]={step:position,order:deck.map(c=>c.id),correct,elapsed,streak,topStreak,bonus,mistakes:position===step?mistakes:0};
  kit.storage.saveProgress({...saved,level,best});
}
function clock(){
  const now=performance.now();
  if(!kit.paused && document.querySelector('#clock')){
    elapsed+=now-last;
    const s=Math.floor(elapsed/1000);
    document.querySelector('#clock').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  }
  last=now;
}
setInterval(clock,500);

const $=id=>document.getElementById(id);
const pieces=['Stamm','Plattform','Wände','Dach','Flagge'];
const rights=()=>level===0?['Schauen','Malen','Löschen']:['Lesen','Schreiben','Löschen'];
const statusText=mask=>rights().filter((_,i)=>mask&(1<<i)).join(' + ')||'Kein Zugriff';
const routeLabels=[['⚑ Melden','✉ Behalten','☎ Club fragen'],['⚑ Alarm','✓ Alles erlaubt','⌕ Weiter prüfen']];
function house(n){
  const shapes=[
    '<path fill="#975737" d="M56 96l7-57h15l8 57z"/><path d="M67 76L36 49M74 75l25-36" stroke="#975737" stroke-width="8"/>',
    '<rect x="22" y="61" width="95" height="8" rx="3" fill="#ffb360"/><path d="M91 68v29m13-29v29M90 76h15M90 85h15M90 94h15" stroke="#ffb360" stroke-width="3"/>',
    '<path fill="#32c2b1" d="M37 60V32l32-16 32 16v28z"/><path fill="#073044" d="M48 60V40h15v20z"/><rect x="74" y="39" width="15" height="13" fill="#ffda85"/>',
    '<path d="M26 36L69 10l43 26" stroke="#ff8556" fill="none" stroke-width="9" stroke-linejoin="round"/>',
    '<path d="M93 22V2" stroke="#fff" stroke-width="3"/><path d="M94 2h24l-7 6 7 6H94z" fill="#ffce55"/>'
  ];
  return `<svg viewBox="0 0 140 102" role="img" aria-label="Baumhaus, ${n} von 5 Teilen" class="house">
    <g fill="#175968"><circle cx="41" cy="49" r="31"/><circle cx="99" cy="49" r="28"/><circle cx="65" cy="32" r="30"/></g>
    ${shapes.map((x,i)=>'<g opacity="'+(i<n?1:.15)+'">'+x+'</g>').join('')}</svg>`;
}
function hud(n){
  return house(n)+`<div class="grow"><b>${missions[mission][0]}</b>
  <div class="track">${pieces.map((x,i)=>'<span class="'+(i<n?'done':i===n?'current':'')+'">'+(i<n?'✓':i+1)+'</span>').join('')}</div>
  <small>${n===5?'Finale':pieces[n]+' · '+(n+1)+'/5'} · ★ ${correct} · Serie ${streak}</small></div>`;
}
function say(msg,good=false){
  const f=$('feedback');
  f.className=good?'good':'';
  f.textContent=msg;
  f.scrollIntoView({block:'nearest'});
}
function fail(msg){
  mistakes++;
  streak=0;
  checkpoint();
  kit.sound.falsch();
  $('hud').innerHTML=hud(step);
  say(msg);
}
function next(){
  solved=false;
  mistakes=0;
  const {row,id}=deck[step];
  const [title,,,,,story,question]=row;
  round={row,id,found:new Set(),mail:mailFor(level,id),log:records(level,id,row),keys:rightsFor(level,id),
    filter:'',position:-1,local:false,unique:false,tested:false};
  const intro=mission===0?mailView():mission===1?archiveView():vaultView();
  show(`<div class="row top">${button('menu','‹ Missionen')}<b>${levels[level]} · <span id="clock"></span></b></div>
    <div id="hud">${hud(step)}</div>
    <div class="workspace"><section class="brief">
      <b>${['EINGANG','EINSATZ','SCHLÜSSELAUFTRAG'][mission]}</b><h2>${title}</h2>
      ${mission===0?'':'<p id="story">'+story+'</p>'}
      <strong id="question">${question}</strong>
      <p class="rule">${missions[mission][4][level]}</p>
      ${button('ai','✦ Pixel fragen','ai')}
      <div id="advice" aria-live="polite"></div></section>
    <section class="panel" id="desk">${intro}
      <div id="feedback" role="status"></div>
    </section></div>`);
  if(mission===0)bindMail();
  if(mission===1)scan();
  if(mission===2)updateKeys();
  clock();
}
function win(detail){
  solved=true;
  const [,fact,,answer,reason,story]=round.row;

  if(!mistakes){correct++;streak++;topStreak=Math.max(streak,topStreak);}
  checkpoint(step+1);
  kit.sound.richtig();
  $('hud').innerHTML=hud(step+1);
  $('desk').innerHTML=`<div class="reward"><div class="trophy">${house(step+1)}</div>
    <b>${mistakes?'GELÖST':'★ AUF ANHIEB'} · ${pieces[step]} gesichert</b>
    <h3>${detail}</h3><p>${reason}</p>
    ${button('next',step===4?'Zum Finale →':'Weiter →','primary gt-btn')}</div>`;
  main.querySelector('[data-action=ai]').disabled=true;
  const go=main.querySelector('[data-action=next]');
  go.focus({preventScroll:true});
  $('desk').scrollIntoView({block:'nearest'});
}

function mailView(){
  const [type,sender,label]=round.mail;
  const story=round.row[5];
  const link=type==='link'||type==='both';
  const inspect=link?button('link',label+' ↗','fake','aria-controls="target" aria-expanded="false"'):label;
  const body=type==='text'?story.split(/(?<=[.!?]) /).map((part,i)=>button('part'+i,part,'phrase')).join(' '):
    link?story.replace(label,()=>inspect):story;
  const prompt=link?'Untersuche den unterstrichenen Link. Maus darüber halten, lange drücken oder die Lupe benutzen.':
    type==='text'?'Tippe im Brief auf den Satz, in dem es um die Geheimzahl oder den Code geht.':
    type==='book'?'Öffne das Kontaktbuch und prüfe den Absender. Steht seine Adresse schon darin?':'Prüfe den Absender im Prüfbericht des Mailservers.';
  return `<div class="paper"><div class="sender">✉ &nbsp; ${sender}</div>
    <div id="story">${body}</div></div>
    <p class="tip">${prompt}${type==='both'?' Prüfe auch den Mailkopf.':''}</p>
    <div class="row">
      ${link?button('lens','⌕ Link-Lupe'):''}
      ${type==='book'?button('book','▤ Kontaktbuch öffnen'):''}
      ${type==='both'||type==='header'||type==='book'?button('head','✉ Absender prüfen'):''}
    </div>
    <div id="target" aria-live="polite"></div><div id="head"></div><div id="book"></div>
    ${routes()}`;
}
function bindMail(){
  const link=main.querySelector('[data-action=link]');
  if(!link)return;
  const inspect=()=>{if(link.isConnected&&!kit.paused)reveal('link');};
  link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')inspect();});
  link.addEventListener('focus',e=>{if(link.matches(':focus-visible'))inspect();});
  let timer;
  link.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse') timer=setTimeout(inspect,480);});
  for(const name of ['pointerup','pointercancel','pointerleave'])link.addEventListener(name,()=>clearTimeout(timer));
  link.addEventListener('contextmenu',e=>{e.preventDefault();inspect();});
}
function reveal(key){
  const [type,sender,label,addr,header]=round.mail;
  if(round.found.has(key))return;
  round.found.add(key);
  if(key==='link'){
    const [host,...path]=addr.split('/');
    $('target').innerHTML=`<div class="readout"><b>ECHTES LINKZIEL</b><div class="url"><strong>${host}</strong>${path.length?'/'+path.join('/'):''}</div>
      <small>Vergleiche den hellen Teil mit <strong>fuchs.test</strong>. Die Seite bleibt geschlossen.</small></div>`;
    main.querySelector('[data-action=link]').setAttribute('aria-expanded','true');
  }
  if(key==='head')$('head').innerHTML='<div class="readout"><b>ABSENDER</b><p>'+sender+' · post@'+(type==='book'?addr:'fuchs.test')+'</p>'+(type==='header'?label:header||'')+'</div>';
  if(key==='book')$('book').innerHTML='<div class="readout"><b>BESTÄTIGTE VEREINE</b><p>Fuchsclub · fuchs.test<br>Otterteam · otter.test</p></div>';
  ready();
}
function routes(){
  return `<div class="dispatch" hidden><div class="stamp" draggable="true">✦ ${mission?'Spur':'Brief'} ziehen oder Ziel antippen</div>
    <div class="row">${routeLabels[mission].map((x,i)=>button('send'+i,x,'bin')).join('')}</div></div>`;
}
function ready(){
  const {found,mail}=round;
  const canSend=mission===1?!!round.pinned:
    ({link:found.has('link'),both:found.has('link')&&found.has('head'),header:found.has('head'),
      book:found.has('book')&&found.has('head'),text:found.has('part')})[mail[0]];
  main.querySelector('.dispatch').hidden=!canSend;
  if(canSend)$('feedback').textContent='';
}
function send(i){
  if(main.querySelector('.dispatch').hidden)return;
  if(mission===1&&round.pinned!==round.log.event)return fail('Diese Spur gehört zu einem anderen Ereignis. Prüfe Zeit, Person und Aktion und sichere die passende Zeile.');
  if(i!==Number(round.row[3])){
    const tips=mission?['Ein Alarm passt, wenn etwas Verbotenes wirklich passiert ist.','Prüfe, ob die Aktion erlaubt war und tatsächlich stattgefunden hat.','Prüfe weiter, wenn nur ein Versuch zu sehen ist. Bei einem erfolgreichen Verstoß wähle Alarm.']:
      ['Melde einen Trick oder eine verbotene Bitte. Ein unbekannter Verein allein ist noch kein Trick.',
       'Prüfe die echte Adresse und die Bitte im Text. Ist der Absender bestätigt?',
       'Frage beim Club nach, wenn eine Einladung noch nicht bestätigt ist.'];
    return fail(mistakes?round.row[4]:tips[i]);
  }
  win((mission?'Spur':'Nachricht')+' → '+routeLabels[mission][i]);
}

function archiveView(){
  const {log,id}=round;
  const filters=level<2?['Team','Gast',level?'Roboter':'Licht'].filter(f=>log.rows.some(x=>x.includes(f))):[...new Set(log.rows.map(x=>x.split(' ')[0]))].sort();
  round.filters=filters;
  const special=level===3?(id===2?button('unique','Doppelte IDs bündeln','',pressed(false)):button('local','Uhr auf MEZ stellen','',pressed(false))):'';
  return `<b>◉ ARCHIV / AUFZEICHNUNG</b>
    <p>Filtere nach ${level<2?'der Person':'der Sitzung'}. Spule zum gesuchten Ereignis und sichere die Spur.</p>
    <div class="row filters">${filters.map((x,i)=>button('filter'+i,x,'',pressed(false))).join('')}</div>
    ${special}
    <div id="monitor"></div>
    <div class="row">${button('prev','◀','', 'aria-label="Zurückspulen"')}<b id="counter"></b>${button('forward','▶','','aria-label="Vorspulen"')}</div>
    <input id="seek" type="range" min="0" aria-label="Aufzeichnung durchsuchen">
    ${button('pin','⌖ Spur sichern','primary')}
    <div id="evidence"></div>${routes()}`;
}
function scan(){
  const r=round;
  const rows=r.log.rows.filter(x=>!r.filter||(level<2?x.includes(r.filter):x.startsWith(r.filter+' ')));
  const ids=new Set();
  r.visible=r.unique?rows.filter(x=>{
    const id=x.match(/\bID\d+\b/)?.[0];
    if(!id)return true;
    if(ids.has(id))return false;
    ids.add(id);return true;
  }):rows;
  r.position=Math.max(0,Math.min(r.position,r.visible.length-1));
  const line=r.visible[r.position];
  const screen=r.local?localTime(line):line;
  const denied=/DENY|abgelehnt|draußen/.test(line);
  const event=/Team|Gast|Backup|Roboter/.test(line);
  const icon=denied?'🔒':/WRITE|schreibt/.test(line)?'✎':event?'📂':'◉';
  $('monitor').innerHTML=`<div class="monitor"><span>${icon}</span><div><b>${r.filter||'ALLE EREIGNISSE'}</b><div id="event">${screen}</div></div></div>`;
  $('counter').textContent=(r.position+1)+' / '+r.visible.length;
  $('seek').max=r.visible.length-1;
  $('seek').value=r.position;
  $('seek').disabled=r.visible.length===1;
  main.querySelector('[data-action=pin]').disabled=!r.filter;
  main.querySelector('[data-action=prev]').disabled=!r.position;
  main.querySelector('[data-action=forward]').disabled=r.position===r.visible.length-1;
  r.pinned=null;
  $('evidence').textContent='';
  $('feedback').textContent=r.filter?'':'Wähle zuerst einen Filter.';
  ready();
}
function archiveAction(a,i,target){
  const r=round;
  if(a.startsWith('filter')){
    r.filter=r.filters[i];
    main.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b===target)));
    r.position=0;
  }else if(a==='local'||a==='unique'){
    r[a]=!r[a];
    target.setAttribute('aria-pressed',String(r[a]));
    target.textContent=a==='local'?(r.local?'✓ MEZ · Original anzeigen':'Uhr auf MEZ stellen'):
      (r.unique?'✓ IDs gebündelt · Alle zeigen':'Doppelte IDs bündeln');
  }else if(a==='prev'||a==='forward')r.position+=a==='prev'?-1:1;
  else if(a==='pin'){
    if(level===3&&r.id===2&&!r.unique)return say('Bündele zuerst gleiche Ereignis-IDs.');
    if(level===3&&r.id!==2&&!r.local)return say('Stelle zum Vergleich beide Uhren auf MEZ.');
    r.pinned=r.visible[r.position];
    $('evidence').textContent='Gesichert · '+$('event').textContent;
    ready();
    return;
  }else return;
  scan();
}
main.addEventListener('input',e=>{
  if(e.target.id==='seek'&&!kit.paused){round.position=Number(e.target.value);scan();}
});

function vaultView(){
  const {row,keys}=round;
  round.goal=row[0].startsWith('Bau')?3:1;
  return `<b>🔑 SCHLÜSSELWERKSTATT</b><p>Stelle die Rechte für ${row[0]} ein. Wenn alles passt, teste den Schlüssel. Ändere so wenige Schalter wie möglich.</p>
    <div id="keypad" style="--cols:${keys.length}">
    <small>Recht</small>${['Direkt','Gruppe','Sperre'].slice(0,keys.length).map(x=>'<small>'+x+'</small>').join('')}
    ${rights().map((name,k)=>'<strong>'+name+'</strong>'+keys.map((mask,j)=>
      button('key'+j+k,'','switch','aria-label="'+name+' '+['direkt','Gruppe','sperren'][j]+'"')).join('')).join('')}</div>
    <div class="readout"><b>MIT DIESEM SCHLÜSSEL MÖGLICH</b><div id="effective"></div></div>
    ${button('try','⚙ Schlüssel testen','primary')}
    <div id="trial" aria-live="polite"></div>
    ${button('seal','🔒 Tresor sichern','primary gt-btn','disabled')}`;
}
function updateKeys(){
  const r=round;
  main.querySelectorAll('.switch').forEach(b=>{
    const [j,k]=b.dataset.action.slice(3).split('').map(Number);
    const on=!!(r.keys[j]&(1<<k));
    b.setAttribute('aria-pressed',String(on));
    b.textContent=on?(j===2?'⛔':'✓ An'):'Aus';
  });
  $('effective').textContent=statusText(effective(r.keys));
  $('trial').innerHTML='';
  $('feedback').textContent='';
  r.tested=false;
  main.querySelector('[data-action=seal]').disabled=true;
}
function testKeys(){
  const r=round;
  const mask=effective(r.keys);
  $('trial').innerHTML=rights().map((name,k)=>{
    const bit=1<<k, correct=!((mask^r.goal)&bit);
    return '<div class="probe '+(correct?'pass':'miss')+'">'+(correct?'✓ ':'! ')+name+' · '+(mask&bit?'erlaubt':'gesperrt')+'</div>';
  }).join('');
  if(mask===r.goal){
    const original=rightsFor(level,r.id);
    const bits=x=>x.toString(2).split('1').length-1;
    const edits=r.keys.reduce((n,k,i)=>n+bits(k^original[i]),0);
    if(edits>bits(effective(original)^r.goal)){
      r.keys=original;
      updateKeys();
      return fail('Die Rechte stimmen, aber du hast mehr Schalter als nötig verändert. Zurück am Start. Ändere nur das betroffene Recht.');
    }
  }
  if(mask!==r.goal){
    const extra=mask&~r.goal;
    fail(extra?'Zu viel erlaubt. Entferne oder sperre '+statusText(extra)+'.':'Noch gesperrt: '+statusText(r.goal&~mask)+'. Prüfe auch die Sperren.');
    return;
  }
  r.tested=true;
  main.querySelector('[data-action=seal]').disabled=false;
  say('Der Schlüssel passt. Sichere jetzt den Tresor.',true);
}

// Drei neue Einsätze im Finale. Ein Fehlversuch behält bereits gesicherte Teile.
function finale(){
  solved=false;
  const count=3+level;
  const seq=shuffle(Array.from({length:count},(_,i)=>i));
  const links=['fuchs.test/plan','fuchs.test.post.test','post-fuchs.test','team.fuchs.test/plan','fuchs.test.info.test/club','fuchs.test/bericht.test'];
  const events=['09:00 Gast · abgewiesen','10:00 Gast · Eintritt','12:00 Team · Eintritt','01:00 '+(level<2?'Roboter':'Backup')+' · schreibt','17:59 Team · Eintritt','17:05Z Team · Eintritt'];
  const crew=['Gast','Bau','Gast',level===1?'Bau':'Bot','Bau','Bot'];
  const masks=crew.map(x=>x==='Bau'?3:1);
  round={seq,links,events,crew,masks,opened:new Set(),marked:new Set(),codes:crew.map(()=>0)};
  const goal=[
    'Prüfe jeden Paketlink mit der Lupe. Erlaube nur fuchs.test oder Namen, die auf .fuchs.test enden. Der Name endet vor dem ersten /. Hier geht es nur um das Linkziel.',
    'Spule durch alle Ereignisse. Markiere nur erfolgreiche Regelverstöße.',
    'Alle brauchen neue Schlüssel. Schalte für jede Rolle genau die erlaubten Rechte ein. Bau steht für Baumeister.'
  ][mission];
  show(`<div class="row top">${button('menu','‹ Missionen')}<b>FINALE · <span id="clock"></span></b></div>
    <div id="hud">${hud(5)}</div><h2>${['Paketpost retten','Alarmanlage scharfstellen','Die letzte Tür'][mission]}</h2>
    <p id="question">${goal}</p><small>${missions[mission][4][level]}</small>
    <div id="finalBoard" class="panel"></div>
    <div id="feedback" role="status"></div>${button('run','Baumhaus aktivieren →','primary gt-btn')}`);
  if(mission===0){
    $('finalBoard').innerHTML=seq.map((n,j)=>`<div class="parcel">
      ${button('box'+n,'⌕ Paket '+(j+1),'fake','aria-expanded="false"')}
      <span class="grow" id="addr${n}">Ungeprüft</span>${button('mark'+n,'Ablegen','','disabled '+pressed(false))}</div>`).join('');
    main.querySelectorAll('.parcel .fake').forEach(b=>{
      const open=()=>{if(!kit.paused&&b.isConnected)openBox(b);};
      b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')open();});
      b.addEventListener('focus',open);
      b.addEventListener('contextmenu',e=>{e.preventDefault();open();});
      let timer;
      b.addEventListener('pointerdown',()=>{timer=setTimeout(open,480);});
      for(const ev of ['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,()=>clearTimeout(timer));
    });
  }else if(mission===1){
    const minutes=n=>{const [h,m]=events[n].slice(0,5).split(':').map(Number);return 60*(h+Number(events[n].includes('Z')))+m;};
    round.seq.sort((a,b)=>minutes(a)-minutes(b));
    round.cursor=0;
    $('finalBoard').innerHTML='<div id="frame"></div><div class="row">'+button('back','◀ Zurück')+button('advance','Weiter ▶')+'</div><div id="flags"></div>';
    replay();
  }else{
    $('finalBoard').innerHTML=seq.map((n,j)=>'<div class="parcel"><b>'+crew[n]+' '+(j+1)+'</b><div class="row grow">'+rights().map((x,k)=>button('code'+n+k,x,'',pressed(false))).join('')+'</div></div>').join('');
  }
  clock();
}
function openBox(b){
  const n=Number(b.dataset.action.slice(-1));
  round.opened.add(n);
  $('addr'+n).textContent=round.links[n];
  b.setAttribute('aria-expanded','true');
  main.querySelector('[data-action=mark'+n+']').disabled=false;
}
function replay(){
  const {cursor,seq,events,opened,marked}=round;
  const n=seq[cursor];
  opened.add(n);
  $('frame').innerHTML='<b>EREIGNIS '+(cursor+1)+' / '+seq.length+'</b><div class="monitor">'+events[n]+'</div>'+
    button('mark'+n,marked.has(n)?'⚑ Markierung entfernen':'⚑ Alarm markieren','line',pressed(marked.has(n)));
  $('flags').textContent='Markiert: '+(seq.filter(x=>marked.has(x)).map(x=>events[x]).join(' · ')||'–');
}
function finalAction(a,i,target){
  const r=round;
  if(a.startsWith('box'))openBox(target);
  if(a.startsWith('mark')){
    if(r.marked.has(i))r.marked.delete(i);else r.marked.add(i);
    if(mission===0){
      target.textContent=r.marked.has(i)?'✓ Im Haus':'Ablegen';
      target.setAttribute('aria-pressed',String(r.marked.has(i)));
    }else replay();
  }
  if(a==='back'||a==='advance'){
    r.cursor=(r.cursor+(a==='back'?-1:1)+r.seq.length)%r.seq.length;
    replay();
  }
  if(a.startsWith('code')){
    const n=Number(a.at(-2));
    r.codes[n]^=1<<i;
    target.setAttribute('aria-pressed',String(!!(r.codes[n]&(1<<i))));
  }
  $('feedback').textContent='';
  if(a!=='run')return;
  if(mission!==2&&r.opened.size!==r.seq.length)return say('Prüfe zuerst alle '+r.seq.length+' '+(mission?'Ereignisse.':'Pakete.'));
  const bad=r.seq.filter(n=>mission===2?r.codes[n]!==r.masks[n]:
    r.marked.has(n)!==(mission===1?[1,3,5].includes(n):[0,3,5].includes(n)));
  if(bad.length){
    bonus++;checkpoint();
    kit.sound.falsch();
    const j=r.seq.indexOf(bad[0])+1;
    return say(['Prüfe Paket '+j+'. Lies den Namen vor dem ersten Schrägstrich von rechts nach links.',
      'Prüfe Ereignis '+j+'. War die Aktion erfolgreich und erlaubt?',
      'Schlüssel '+j+' passt noch nicht. Vergleiche die Rolle mit der Regel.'][mission]);
  }
  finish();
}

function finish(){
  kit.setState('end');
  kit.sound.gewonnen();
  const id=level*3+mission;
  delete practice[id];
  best[id]=Math.max(best[id],correct);
  Object.assign(saved,{level,best});kit.storage.saveProgress(saved);
  const all=best.slice(level*3,level*3+3).every(n=>n>=0);
  show(`<div class="hero"><div><b>${levels[level]} / MISSION 0${mission+1}</b>
  <h1>${all?'Training geschafft!':'Haus gebaut!'}</h1>
  <p>${correct} von 5 Fällen gleich richtig · Bestwert ${best[id]}/5</p></div><img src="fox.svg" alt="Pixel"></div>
  <div class="panel"><h2>${['Postfach geprüft','Archiv untersucht','Tresor gesichert'][mission]}</h2>
  ${['Prüfe das echte Ziel und die Bitte im Text. Ein Logo kann jeder kopieren. Im Archiv warten die Spuren der Besucher.',
    'Unterscheide Versuch und Erfolg. Prüfe jetzt, wer die Pläne überhaupt verändern darf.',
    'Gib jedem nur die Rechte, die er braucht. Prüfe nach jeder Änderung, was wirklich erlaubt ist.'][mission]}
  <p>Beste Serie: ${topStreak} · Finale in ${bonus+1} ${bonus?'Versuchen':'Versuch'} · Zeit ${Math.floor(elapsed/60000)}:${String(Math.floor(elapsed/1000)%60).padStart(2,'0')}</p><div class="trophy">${house(5)}</div></div>
  ${mission<2?button('start'+(mission+1),'Weiter zu '+missions[mission+1][0]+' →','gt-btn primary'):''}
  <div class="row">${button('start'+mission,'Nochmal')}${button('menu','Stufe wählen')}</div>`);
}

function askPixel(){
  const r=round;
  r.asks=(r.asks||0)+1;
  const tip=mission===0?({book:'Vergleiche die Adresse mit dem Kontaktbuch. Frage den Club über einen bekannten Kontakt.',text:'Warnt jemand vor dem Teilen oder will er deinen Code?',header:'Welches Ergebnis zeigt DMARC?',both:'Prüfe Link, Mailkopf und die Bitte im Text einzeln.',link:'Die Lupe zeigt das Ziel. Lies den Namen bis zum ersten /.'})[r.mail[0]]:
    mission===1?'Filtere nach '+r.log.who+'. Suche die Zeile mit der tatsächlichen Aktion. Ein gescheiterter Versuch allein belegt keinen Eintritt.':
    'Vergleiche die angezeigten Rechte mit der Rolle. '+(level>=2?'Beachte auch Gruppenrechte und mögliche Sperren.':'Ändere nur das, was nicht zur Rolle passt.');
  $('advice').textContent=r.asks===1?tip:r.row[4];
}
main.addEventListener('dragstart',e=>{
  if(!e.target.matches('.stamp')||kit.paused)return;
  e.dataTransfer.setData('text/plain','pixel');
  e.dataTransfer.effectAllowed='move';
});
main.addEventListener('dragover',e=>{
  if(e.target.closest('.bin'))e.preventDefault();
});
main.addEventListener('drop',e=>{
  e.preventDefault();
  const bin=e.target.closest('.bin');
  if(bin&&e.dataTransfer.getData('text/plain')==='pixel')bin.click();
});
main.addEventListener('click',e=>{
  const target=e.target.closest('button');
  if(!target||target.disabled||kit.paused)return;
  const a=target.dataset.action;
  if(!a)return;
  if(a==='hub')return hub();
  const i=Number(a.slice(-1));
  if(a==='menu'){if(kit.state==='play'&&!solved)checkpoint();return menu();}
  if(a.startsWith('level')){level=i;return menu();}
  if(a.startsWith('start'))return start(i);
  if(a==='next'&&solved)return ++step===5?finale():next();
  if(solved)return;
  if(step===5)return finalAction(a,i,target);
  if(a==='ai')return askPixel();
  if(a.startsWith('send'))return send(i);
  if(mission===0){
    if(a.startsWith('part')){
      if(!target.textContent.includes(round.mail[2]))return fail('Markiere den Satz, der etwas über den geheimen Code sagt.');
      target.setAttribute('aria-pressed','true');
      round.found.add('part');
      ready();
    }else if(['link','lens','book','head'].includes(a))reveal(a==='lens'?'link':a);
  }else if(mission===1)archiveAction(a,i,target);
  else if(a.startsWith('key')){
    round.keys[Number(a.at(-2))]^=1<<i;
    updateKeys();
  }else if(a==='try')testKeys();
  else if(a==='seal'&&round.tested)win('Schlüssel aktiviert');
});
const hub=campaign({main,kit,save:saved,level:()=>level,setLevel:i=>{level=i;},training:menu,house,show});
hub();
