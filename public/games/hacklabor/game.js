import { startKit } from '../shared/kit/kit.js';
import { cases, missions } from './cases.js';

const main = document.querySelector('main');
const lab = document.querySelector('#lab');
const levels = ['8 Jahre','10–12 Jahre','16–18 Jahre','Experten'];
const kit = startKit({ key: 'hacklabor', orientation: 'any', saveKey: 'hacklaborStand' });
const saved = kit.storage.loadProgress() || {};
let level = levels[saved.level] ? Number(saved.level) : 0;
const best = Array.from({length:12}, (_,i) => [0,1,2,3,4,5].includes(saved.best?.[i]) ? saved.best[i] : -1);
let mission, deck, step, correct, mistakes, elapsed, last, training, lines, selected, choice, solved;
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
  show(`<div class="hero"><div><b>WELFENSTR / CYBER-TEAM</b>
  <h1>Fuchs im <em>Netz</em></h1>
  <p>Rette die Baupläne des Clubs! Pixel, dein KI-Fuchs, sucht Spuren. Du prüfst, ob er recht hat.</p>
  </div><img src="fox.svg" alt="Pixel mit leuchtender Datenbrille"></div>
  <b>01 / WÄHLE DEINE STUFE</b>
  <div class="grid">${levels.map((l,i)=>button('level'+i,l,'',pressed(i===level))).join('')}</div>
  <div class="row"><b>02 / MISSION STARTEN</b><small>5 Fälle · ca. 5 Min.</small></div>
  ${missions.map(([name,desc],i)=>{
    const score=best[level*3+i];
    return button('start'+i,`<b>0${i+1}</b><span>${name}<small>${desc}</small></span><em>${score<0?'→':'✓ '+score+'/5'}</em>`,'case');
  }).join('')}
  <small>Nur im Übungslabor und mit Erlaubnis testen. Alle Spuren sind erfunden. Pixel lernt lokal aus Beispielen.</small>`);
}
const examples = [
 ['geheimzahl code senden gratis gewonnen falle.test einmalcode trick schick anmeldecode faktor fail','plan.fuchs.test spielplan intern warnung archiv.fuchs.test text lesen schulung','partner verein termin extern neu kooperation'],
 ['gast eintritt erlaubt nacht 23 schreibt write ok widerruf','team liest 9 uhr read backup roboter team erlaubt','gast draußen deny abgelehnt versuch'],
 ['löschen schreibt gast rw d rwd rd malen','liest schauen team r rw bau malen','nichts fehlt nur bau gesperrt']
];
// Multinomial Naive Bayes with Laplace smoothing and equal class priors.
// Only the visible case text and previously resolved examples enter the model.
function classify(sentence) {
  const tokens=s=>s.toLowerCase().match(/[\p{L}\d.]+/gu)||[];
  const bags=training.map(tokens);
  const vocab=new Set(bags.flat());
  const known=tokens(sentence).filter(t=>vocab.has(t));
  const scores=bags.map(bag=>known.reduce((sum,t)=>
    sum+Math.log((1+bag.filter(w=>w===t).length)/(bag.length+vocab.size)),0));
  const winner=scores.indexOf(Math.max(...scores));
  const clues=[...new Set(known.filter(t=>bags[winner].includes(t)))].slice(0,4);
  return clues.length ? 'Ich tippe auf „'+missions[mission][3][winner]+'“. Meine Wortspuren: '+clues.join(', ')+'.' :
    'Dafür kenne ich noch zu wenige passende Wörter. Was sagt die Regel?';
}
function start(i){
  mission=i;
  training=examples[i].slice();
  deck=shuffle(cases(i,level));
  step=correct=elapsed=0;
  last=performance.now();
  kit.setState('play');
  next();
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
function next(){
  selected=choice=-1;
  mistakes=0;
  solved=false;
  const [name,,tool,actions,rules]=missions[mission];
  const [title,fact,noise,,,story,question]=deck[step];
  const subject=['Nachricht','Vorfall','Auftrag im Club'][mission];
  const decision=['Was machst du mit der Nachricht?', 'Wie bewertest du den Vorfall?', 'Was soll sich an den Rechten ändern?'][mission];
  lines=shuffle([fact,noise,['Bildgröße 64 × 64','System · Lichttest OK','Ordnerfarbe Grün'][mission]]);
  show(`<div class="row">${button('menu','‹ Missionen')}<b>${levels[level]} · <span id="clock"></span></b></div>
  <progress max="5" value="${step}" aria-label="Gelöste Fälle"></progress>
  <b>${name} / FALL ${step+1} VON 5</b><h2>${title}</h2>
  <section class="brief" aria-label="Deine Aufgabe">
    <b>${subject}</b>
    <p id="story">${mission===0?'„'+story+'“':story}</p>
    <b>Deine Aufgabe</b>
    <p id="question">${question}</p>
    <small>Tippe auf den wichtigsten Hinweis. Wähle dann unten, was du tun willst.</small>
  </section>
  <div class="panel"><div class="row"><b>${tool}</b>${button('ai','✦ Pixel fragen','ai')}</div>
  <div id="advice" aria-live="polite"></div>
  <section id="inspect"><p>${rules[level]}</p>
  <b>1 / Welcher Hinweis hilft dir bei der Antwort?</b>
  ${mission===1?'<div class="row">'+['Alle','Team','Gast',level<2?'Roboter':'Backup'].map((x,i)=>button('filter'+i,x,'',pressed(!i))).join('')+'</div><small id="count"></small>':''}
  ${lines.map((l,i)=>button('line'+i,l,'line',pressed(false))).join('')}
  <div>${button('focus','✦ Nur diese Spur analysieren','ai','disabled')}</div>
  <small id="focused" aria-live="polite"></small>
  <p><b>2 / ${decision}</b></p>
  <div class="row">${actions.map((x,i)=>button('pick'+i,x,'',pressed(false))).join('')}</div>
  <div id="feedback" role="status"></div>
  ${button('check','Entscheidung prüfen','gt-btn primary','disabled')}
  </section></div>`);
  clock();
}
// Final practical task. Each row has an independent on/off state.
function practiceData(m,l){
  if(m===0)return [
    'Markiere alle Club-Adressen. Nur fuchs.test und Namen mit einem Punkt direkt davor gehören zum Club. Der Teil nach dem ersten / zählt nicht.',
    ['fuchs.test', 'fuchs-trick.test', 'plan.fuchs.test', 'fuchs.test.falle.test',
      'abc-fuchs.test/plan','info.fuchs.test/falle.test','falle.test/fuchs.test','a.b.fuchs.test/info'].slice(0,4+l+(l===3?1:0))
      .map(x=>[x, /(^|\.)fuchs\.test$/.test(x.split('/')[0])]),
    'Lies den Namen von rechts nach links. Ein Bindestrich ersetzt keinen Punkt.'
  ];
  if(m===1)return [
    l<2?'Baue einen Filter. Zeige nur Gäste, die wirklich ins Archiv kamen. Wähle genau zwei Bedingungen.':
    'Baue einen Filter für erfolgreiche Schreibzugriffe des Backup-Dienstes zu jeder Zeit. Alle gewählten Bedingungen müssen gleichzeitig gelten.',
    l<2?[['Person = Gast',true],['Person = Team',false],['Tür = offen und Eintritt',true],['Tür = abgewiesen',false]]:
      [['role = Backup',true],['result = OK',true],['action = WRITE',true],['hour = 7',false],['action = READ',false],['result = DENY',false],['role = Team',false]],
    'Wer war es? War der Versuch erfolgreich? Nur bei einer geforderten Uhrzeit brauchst du auch einen Zeitfilter.'
  ];
  return [
    'Setze die Rechte für den Tresor neu. Aktiviere nur erlaubte Felder. '+missions[m][4][l],
    (l<2?['Gast','Baumeister']:['Gast','Bau','Bot']).flatMap((role,i)=>
      (l===0?['schauen','malen','löschen']:['lesen','schreiben','löschen']).map((r,j)=>[role+' · '+r,j===0||(j===1&&i===1)])),
    'Alle brauchen Lesezugriff. Nur wer baut, darf etwas ändern.'
  ];
}
let switches;
function practice(){
  const [task,items]=practiceData(mission,level);
  switches=shuffle(items);
  show(`<b>FINALE / ${missions[mission][2]} · <span id="clock"></span></b>
    <h2>Jetzt bist du dran!</h2><p>${task}</p>
    <div class="grid">${switches.map(([x],i)=>button('set'+i,x,'',pressed(false))).join('')}</div>
    <div id="feedback" role="status"></div>
    ${button('run','Auswahl testen','gt-btn primary')}`);
  clock();
}
function finish(){
  kit.setState('end');
  kit.sound.gewonnen();
  const id=level*3+mission;
  best[id]=Math.max(best[id],correct);
  kit.storage.saveProgress({level,best});
  const all=best.slice(level*3,level*3+3).every(n=>n>=0);
  show(`<div class="hero"><div><b>${levels[level]} / MISSION 0${mission+1}</b>
  <h1>${all?'Pläne gerettet!':'Fall gelöst!'}</h1>
  <p>${correct} von 5 Fällen gleich richtig · Bestwert ${best[id]}/5</p></div><img src="fox.svg" alt="Pixel"></div>
  <div class="panel"><h2>${['Postfach geprüft','Archiv untersucht','Tresor gesichert'][mission]}</h2>
  ${['Prüfe das echte Ziel und die Bitte im Text. Ein Logo kann jeder kopieren. Im Archiv warten die Spuren der Besucher.',
    'Unterscheide Versuch und Erfolg. Prüfe jetzt, wer die Pläne überhaupt verändern darf.',
    'Gib jedem nur die Rechte, die er braucht. Prüfe nach jeder Änderung, was wirklich erlaubt ist.'][mission]}
  <p>Teamfrage: Hat Pixel richtig geraten? Zeige deinem Team die Spur, die deine Entscheidung belegt.</p></div>
  ${mission<2?button('start'+(mission+1),'Weiter zu '+missions[mission+1][0]+' →','gt-btn primary'):''}
  <div class="row">${button('start'+mission,'Nochmal')}${button('menu','Stufe wählen')}</div>`);
}
function check(){
  const [,fact,,answer,reason]=deck[step];
  const fb=document.querySelector('#feedback');
  if(lines[selected]!==fact || choice!==Number(answer)){
    kit.sound.falsch();
    mistakes++;
    fb.textContent=lines[selected]!==fact ? 'Suche den Beleg für „'+deck[step][0]+'“. '+['Ein Bild oder Name allein reicht nicht.','Achte auf die passende Person und das Ergebnis.','Suche die Rechte der genannten Rolle.'][mission]:
      'Die Spur stimmt! Prüfe die Regel noch einmal. '+(mistakes>=2?reason:'');
    return;
  }
  if(!mistakes) correct++;
  solved=true;
  kit.sound.richtig();
  training[answer]+=' '+deck[step][0]+' '+deck[step][5]+' '+fact;
  main.querySelectorAll('button:not([data-action=menu])').forEach(b=>b.disabled=true);
  fb.innerHTML='<p><b>✓ SPUR BESTÄTIGT</b><br>'+reason+'</p>';
  const b=main.querySelector('[data-action=check]');
  b.disabled=false;
  b.dataset.action='next';
  b.textContent=step===4?'Zum Finale →':'Nächster Fall →';
  fb.scrollIntoView({block:'nearest'});
  b.scrollIntoView({block:'nearest'});
}
main.addEventListener('click',e=>{
  const target=e.target.closest('button');
  if(!target||target.disabled||kit.paused)return;
  const a=target.dataset.action;
  const i=Number(a.slice(-1));
  if(a==='menu')return menu();
  if(a.startsWith('level')){level=i;return menu();}
  if(a.startsWith('start'))return start(i);
  if(a==='next'&&solved)return ++step===5?practice():next();
  if(a.startsWith('set')){
    target.setAttribute('aria-pressed',String(target.getAttribute('aria-pressed')!=='true'));
    document.querySelector('#feedback').textContent='';
    return;
  }
  if(a==='run'){
    const errors=switches.filter(([,active],j)=>main.querySelector('[data-action=set'+j+']').getAttribute('aria-pressed')!==String(active));
    if(!errors.length)return finish();
    kit.sound.falsch();
    document.querySelector('#feedback').textContent='Noch '+errors.length+' Änderungen. '+practiceData(mission,level)[2];
    return;
  }
  if(solved)return;
  if(a==='focus'){
    document.querySelector('#focused').textContent=classify(lines[selected]);
    return;
  }
  if(a==='ai'){
    const advice=document.querySelector('#advice');
    advice.innerHTML='<p><img class="mini" src="fox.svg" alt="Pixel"> '+classify([deck[step][0],deck[step][5],...lines].join(' '))+' Ich erkenne Wörter, aber keine Regeln. Prüfe meinen Tipp!</p>';
    target.disabled=true;
  }
  if(a==='check')return check();
  if(/^(line|pick|filter)/.test(a)){
    const group=a.slice(0,-1);
    main.querySelectorAll('[data-action^='+group+']').forEach(b=>b.setAttribute('aria-pressed',String(b===target)));
    if(group==='filter'){
      let n=0;
      main.querySelectorAll('.line').forEach((b,j)=>{
        b.hidden=i!==0&&!lines[j].includes(target.textContent);
        if(!b.hidden)n++;
        if(b.hidden&&selected===j){selected=-1;b.setAttribute('aria-pressed','false');}
      });
      document.querySelector('#count').textContent=n+' Treffer · „Alle“ zeigt das ganze Protokoll.';
    }
    if(group==='line')selected=i;
    if(group==='pick')choice=i;
    else {
      main.querySelector('[data-action=focus]').disabled=selected<0;
      document.querySelector('#focused').textContent='';
    }
    document.querySelector('#feedback').textContent='';
    main.querySelector('[data-action=check]').disabled=selected<0||choice<0;
  }
});
menu();
