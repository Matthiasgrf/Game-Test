// Reproduzierbare Fälle. Die Beweise stammen immer aus demselben Laborlauf.
export const stages = [
  ['Postfach','Der erste Hinweis','Briefdetektiv'],
  ['Netzkarte','Das gesuchte Gerät','Netzlotse'],
  ['Zeitleiste','Die verlorene Minute','Spurenleser'],
  ['Firewall','Der Paketfilter','Torwache'],
  ['Tresor','Der Schlüsseltest','Schlüsselprofi'],
  ['Planvergleich','Zwei Zeichnungen','Planprüfer'],
  ['KI-Labor','Der zweite Blick','Faktenchecker'],
  ['Leitstand','Rettung bei Nacht','Baumhausretter']
];
export const levels=['8 Jahre','10–12 Jahre','16–18 Jahre','Experten'];
export function build(seed,level){
  let x=seed>>>0;
  const rand=n=>((x=(Math.imul(x,1664525)+1013904223)>>>0)>>>8)%n;
  const mix=list=>{
    const a=list.slice();
    for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]];}
    return a;
  };
  const tech=level>=2, pro=level===3;
  // Eine Fallakte bestimmt die Fakten aller acht Stationen.
  const path=seed%8;
  const [subject,mail,trigger,events,role,conclusion,repair]=[
    ['Heute im Finale','Hol dein Trikot! Gib den Anmeldecode auf fuchs.test.los.test ein.','Code auf fremder Seite benutzt',['Anmeldung mit fremdem Code','Plan nach draußen kopiert','Plan verändert'],'Gast','Codefalle und unerlaubte Kopie','Zugang erneuern'],
    ['Nachricht von Mira','Mein Konto verschickt Briefe, obwohl ich abgemeldet bin.','Mira widerspricht der Anmeldung',['Von Mira nicht genehmigte Anmeldung','Plan verändert','Plan nach draußen kopiert'],'Zeichner','Fremde Anmeldung mit Miras Konto','Zugang erneuern'],
    ['Besuch im Club','Ich kann den Plan ohne Anmeldung bearbeiten. Soll das so sein?','Öffentliche Freigabe gemeldet',['Offenen Link ohne Erlaubnis benutzt','Plan verändert','Link weitergegeben'],'Besucher','Bearbeitung über offenen Link','Öffentlichen Link schließen'],
    ['Aufräumtag','Beim Aufräumen ist unsere Zeichnung verschwunden.','Löschung gemeldet',['Aufräumprogramm für alte Entwürfe gestartet','Aktuelle Plandatei versehentlich gelöscht','Plan beim Öffnen nicht gefunden'],'Aufräumbot','Versehentliche Löschung durch Aufräumbot','Aufräumbot stoppen'],
    ['Schwarzes Bild','Die Kamera zeigt nichts mehr. Der Rest läuft.','Kamera ohne Bild',['Batterie bei 1 %','Strom ausgefallen','Bild fehlt'],'Kamera','Leere Kamerabatterie','Batterie tauschen'],
    ['Spätschicht','Der Club hat heute eine Nachtkopie genehmigt.','Geplante Nachtkopie',['Freigegebene Sicherung gestartet','Kopie im Clubtresor gespeichert','Prüfung erfolgreich'],'Sicherung','Genehmigte Sicherung ohne Angriff','Freigabe bestätigen'],
    ['Probe im Labor','Unser Roboter, der Lesebot, hat gerade einen Strich auf den Plan gemalt!','Lesebot schreibt',['Lesebot gestartet','Plan verändert','Test beendet'],'Lesebot','Schreibrecht für den Lesebot zu weit gefasst','Bot neu starten'],
    ['Warnung der KI','Laut KI (einem Computerprogramm) hat jemand den Plan gestohlen. Prüfe bitte das digitale Tagebuch.','KI meldet Datendiebstahl',['Falscher Code','Anmeldung abgelehnt','Versand blockiert'],'Gast','KI-Fehlalarm nach blockiertem Versuch','KI-Meldung korrigieren']
  ][path];
  const attack=path<3, damage=attack||path===3||path===6, sent=path<2, camera=path===4;
  const titles=['Wolkentor','Doppelspur','Glastür','Leeres Blatt','Nachtlicht','Mondpost','Tintentropfen','Echo'];
  const token=['Blitz','Stern','Komet','Sonne'][rand(4)]+(10+rand(89));
  const session='S'+(100+rand(800)), min=12+rand(20), ip=20+rand(60);
  const time=(i,z=false)=>(z?'22':'23')+':'+(min+i)+(z?'Z':'');
  const tasks=[];
  function stage(story,proof){tasks.push({story,proof,steps:[]});}
  function puzzle(kind,title,rule,items,answer,hint,why,extra={}){
    const choices=mix(items);
    tasks[tasks.length-1].steps.push({kind,title,rule,choices,goal:answer.map(v=>choices.indexOf(v)),hint,why,...extra});
  }
  const pick=(title,rule,items,target,hint,why,extra)=>puzzle('pick',title,rule,items,[target],hint,why,extra);
  const names=['Tablet','Bauplatz','Gastgerät','Zeichenbrett','Uhr'];
  const device=camera?'Kamera':path===5?'Sicherung':path===3||path===6?'Roboter':names[rand(3)];
  const id=device+' '+device[0]+ip;
  const tag='Fall '+titles[path];
  const target=path===0?['Turnierliste','Dein Trikot','Teamfoto','Preis für dich'][rand(4)]:subject;
  const fake=['fuchs.test.los.test','foto-fuchs.test','fuchs.test.foto.test/club','verein.test/fuchs.test'][rand(4)];
  const mails=[
    [target,mail.replace('fuchs.test.los.test',fake)],
    ['Preisverleihung','Die Fotos sind auf foto.fuchs.test/club. Du brauchst keinen Code.'],
    ['Clubtipp','Gib deinen Anmeldecode niemals weiter.'],
    ['Neues Training','Der Plan steht auf fuchs.test/sport.'],
    ['Termin','Können wir am Samstag trainieren?']
  ].slice(0,level+2);
  const intro=path===0?'Jemand hat seinen Code auf einer falschen Clubseite eingegeben.':[
    '', 'Mira bestreitet eine Anmeldung.', 'Ein fremder Besucher konnte zeichnen.', 'Nach dem Aufräumen fehlt eine Datei.',
    'Ein Gerät liefert kein Bild.', 'Eine Kopie lief spät in der Nacht.', 'Ein Roboter hat etwas gezeichnet.', 'Ein Computerprogramm meldet einen Diebstahl.'
  ][path];
  stage('23:47 Uhr · '+tag+'. '+intro+' Finde heraus, was wirklich passiert ist.',trigger+' · Spur '+token+'.');
  const search=[
    'In welchem Brief sollst du deinen geheimen Code eingeben?',
    'In welchem Brief steht, dass Miras Konto ohne sie Briefe verschickt?',
    'In welchem Brief steht, dass man ohne Anmeldung zeichnen kann?',
    'In welchem Brief geht es um eine verschwundene Zeichnung?',
    'In welchem Brief geht es um eine Kamera ohne Bild?',
    'In welchem Brief erlaubt der Club eine Kopie in der Nacht?',
    'In welchem Brief malt ein Roboter auf den Plan?',
    'In welchem Brief warnt ein Computerprogramm vor einem Diebstahl?'
  ][path];
  pick('Finde den passenden Brief.',level&&path===0?'Zum Club gehören nur fuchs.test und Namen, die auf .fuchs.test enden. Lies bis zum ersten /.':'',
    mails.map(m=>m[0]),target,path===0?'Wo sollst du ein Geheimnis eingeben?':'Lies den Satz über der Spur. '+search,path===0?'Der Name '+fake.split('/')[0]+' gehört nicht zum Club. Codes bleiben geheim.':'Unten im Brief steht eine Spur aus einem Wort und einer Zahl. Suche sie gleich auf einem Gerät wieder.',
    {search,objects:'Briefe',look:'Lies den Text unter dem Titel.',inspect:Object.fromEntries(mails.map(([n,s],i)=>[n,s+'\nSpur '+(i?'Wald'+(ip+i):token)]))});
  if(level>0){
    const host=['foto.fuchs.test','fuchs.test.foto.test','post-fuchs.test','club.fuchs.test'][rand(4)];
    const good=host.endsWith('.fuchs.test');
    pick('Gehört dieser Link zum Club?',host+'/fuchs.test · Prüfe den Namen vor dem ersten /. Er muss fuchs.test sein oder auf .fuchs.test enden.',
      ['Clubadresse','Fremde Adresse'],good?'Clubadresse':'Fremde Adresse','Lies den Namen von rechts nach links.','Der Pfad nach dem / sagt nichts über den Betreiber aus. Auch bei einer Clubadresse bleiben Codes geheim.');
  }
  if(pro)pick('Was belegt der Prüfbericht einer zweiten Mail?','From fuchs.test · SPF pass für post.test · DKIM none · DMARC fail. Der Club verlangt DMARC pass.',
    ['Clubprüfung gescheitert','Absender bestätigt','Diebstahl bewiesen'],'Clubprüfung gescheitert','Welche Domain hat SPF bestanden?','Der SPF-Erfolg für post.test bestätigt die sichtbare Clubdomain hier nicht.');
  const rest=mix(['Sicherung',...names].filter(x=>x!==device));
  if(device!=='Kamera')rest.unshift('Kamera');
  const devices=[id,...rest.slice(0,2+level).map((x,i)=>x+' '+x[0]+(ip+i+1))];
  const info=Object.fromEntries(devices.map((x,i)=>[x,'Spur '+(i?'Wald'+(ip+i):token)+' · '+(i?'S0'+(10+i):session)+(tech?' · 192.0.2.'+(ip+i):'')]));
  stage('Der Club hat den Brief mit der Spur des betroffenen Geräts verknüpft. Tippe die Geräte am Verteiler an.',id+' · Spur '+token+' · Vorgang '+session+'.');
  pick('Welches Gerät trägt '+token+'?', 'Suche hinter „Spur“ genau das Wort und die Zahl aus dem Brief.',devices,id,
    'Suche die gleiche Kombination aus Wort und Zahl.','Eine Spur ordnet ein Gerät zu. Sie verrät nicht sicher, wer es benutzt hat.',{map:true,objects:'Geräte',look:'Vergleiche die Spuren mit '+token+'.',inspect:info});
  if(tech)pick('Welcher Vorgang gehört zu 192.0.2.'+ip+'?', 'Vergleiche die letzte Zahl. Nutze das Terminal oder öffne die Einträge.',
    [session,'S011','S012'],session,'Vergleiche die Nummer mit dem Netzplan.','Die Adresse verbindet in diesem Labor das Gerät mit dem Vorgang.',
    {objects:'Vorgänge',look:'Vergleiche die Adressen.',inspect:{[session]:'192.0.2.'+ip,S011:'192.0.2.'+(ip+1),S012:'192.0.2.'+(ip+2)}});
  const entries=events.map((e,i)=>session+' · '+time(i,pro&&i===1)+' · '+e);
  const logs=[...entries];
  if(level)logs.push('S011 · '+time(1)+' · Licht an');
  if(tech)logs.push('S012 · '+time(2)+' · Fenster zu');
  stage('Das digitale Tagebuch nennt Uhrzeiten und Vorgänge. Rekonstruiere '+session+'.',events.map((e,i)=>time(i)+' '+e).join(' → ')+'.');
  puzzle('order','Was geschah zuerst?',(pro?'Z ist UTC. Addiere eine Stunde für MEZ. ':'')+'Suche '+session+'. Lies die Uhrzeit in der Mitte. Beginne mit der frühesten Zeit.',logs,entries,'Die kleinste Uhrzeit von '+session+' kommt zuerst.','Erst die Reihenfolge macht den Ablauf sichtbar.');
  if(pro)pick('Wie viele erfolgreiche Prüfungen gab es?',session+' · ID7 TEST OK / ID7 TEST OK / ID9 TEST DENY. Dieselbe ID ist dasselbe Ereignis.',
    ['1','2','3'],'1','Zähle verschiedene IDs mit OK.','Eine doppelte Meldung ist kein zweiter Erfolg.');
  const allow=['Bauplatz → Plan lesen','Sicherung → Plan lesen',...(level?['Kamera → Bild senden']:[])];
  const flow=[...allow,'Gast → Plan ändern','Plan → Fremdnetz senden',...(tech?['Sicherung → Plan löschen']:[])];
  stage('Im Testnetz prüfst du die Tore. Ein grüner Weg lässt Daten durch. Die Regeln gelten für diese Übung.', 'Der Plan bleibt im Club. Bauplatz und Sicherung können ihn lesen.');
  puzzle('switch','Welche Wege dürfen offen sein?', 'Stelle beide Wege mit „Plan lesen“ auf „Offen“.'+(level?' Öffne auch „Kamera → Bild senden“.':'')+' Alle anderen Wege sollen „Gesperrt“ zeigen.',flow,allow,
    'Alle Wege zu schließen legt die Arbeit lahm.','Die nötigen Wege sind offen. Eine neue Sperre holt eine bereits versandte Kopie nicht zurück.',{on:'Offen',off:'Gesperrt',initial:mix(flow).slice(0,2)});
  if(tech){
    const rules=['Sperre Gast → Plan','Erlaube Club → Plan','Sperre alle übrigen'];
    puzzle('order','Baue die Filterkette.','Die erste passende Regel gilt. Gast und Bauplatz sind im Clubnetz. Nur der Bauplatz darf zum Plan. Alle anderen Verbindungen müssen scheitern.',rules,rules,
      'Welcher Einzelfall muss vor der allgemeinen Clubregel stehen?','Die Ausnahme für den Gast greift vor der Clubfreigabe.');
  }
  const rights=['Lesen','Ändern','Löschen'];
  const mask=path===1?3:camera||path===2?0:1;
  const before=[3,3,3,5,0,1,3,1][path];
  const desired=rights.filter((_,k)=>mask&(1<<k));
  const policy=role+' darf '+(mask===3?'lesen und ändern':mask?'nur lesen':'gar nichts am Plan tun')+'.';
  stage('Teste einen Übungsschlüssel für die Rolle „'+role+'“. Ein passender Schlüssel darf bleiben.',policy+' Vorher war erlaubt: '+(rights.filter((_,k)=>before&(1<<k)).join(', ')||'nichts')+'.');
  if(!tech)puzzle('switch','Was darf '+role+' am Plan tun?',policy+' Prüfe rechts „Erlaubt“ und „Gesperrt“. Passt schon alles? Dann teste sofort.',rights,desired,'Lesen heißt anschauen. Ändern heißt ummalen.','Der Schlüssel passt zur Aufgabe.',{initial:rights.filter((_,k)=>before&(1<<k)),on:'Erlaubt',off:'Gesperrt',key:true});
  else{
    const switches=['Direkt · Lesen','Direkt · Ändern','Direkt · Löschen','Sperre · Lesen','Sperre · Ändern','Sperre · Löschen'];
    const inherited=before|(pro?4:0);
    const denied=bits=>rights.flatMap((_,i)=>bits&(1<<i)?[switches[3+i]]:[]);
    puzzle('switch','Korrigiere den Zugriff mit möglichst wenigen Änderungen.',policy+' Gruppe gibt '+(rights.filter((_,k)=>inherited&(1<<k)).join(' und ')||'keine Rechte')+'. Sperren haben Vorrang. Die Gruppe bleibt unverändert.',
      switches,denied(inherited&~mask),'Sperre überflüssige Gruppenrechte. Lass nötige Rechte bestehen.','Der Test berücksichtigt alle Quellen und Sperren.',{initial:denied(inherited&~before),rights:inherited,key:true});
    if(pro)pick('Was passiert, wenn die Gruppe später entfällt?','Keine direkten Rechte. Die Sperren bleiben.',['Kein Zugriff','Lesen','Ändern'],'Kein Zugriff','Woher kamen die Freigaben?','Ohne Quelle gibt es keine Freigabe.');
  }
  const parts=mix(['Leiter','Dach','Brücke','Fenster','Tür','Seil']).slice(0,3+level);
  const changed=path===3?parts:damage?mix(parts).slice(0,1+Math.floor(level/2)):[];
  const values=Object.fromEntries(parts.map(p=>{const n=2+rand(3);return [p,[n,path===3?0:n+(changed.includes(p)?(rand(2)?1:-1):0)]];}));
  const seal='P'+(100+rand(899));
  stage('Vergleiche die Zeichnung der Werkstatt mit dem Archiv.'+(path===3?' Die leere Seite steht für eine gelöschte Datei.':''), (changed.length?'Abweichung bei '+changed.join(', '):'Beide Zeichnungen stimmen überein')+'. Geprüftes Siegel '+seal+'.');
  puzzle('diff','Wo hat sich die Anzahl geändert?','Vergleiche in jeder Reihe die Zahlen unter den Bildern. Links ist der alte Plan, rechts der heutige.',parts,changed,
    'Zähle die Teile auf beiden Seiten.','Ein Unterschied allein erklärt noch nicht, wer ihn verursacht hat.',{values});
  if(tech)pick('Welche Quelle eignet sich zum unabhängigen Vergleich?','Das Archiv steht unter Verdacht. Die Werkstatt bewahrt eine getrennte Prüfliste auf.',
    ['Prüfliste der Werkstatt','Name der Datei','Notiz im Archiv'],'Prüfliste der Werkstatt','Welche Quelle ist vom Archiv getrennt?','Gleiche Dateinamen belegen keinen gleichen Inhalt.');
  const claims=[
    ['Das Tagebuch zeigt „'+events[1]+'“.',true],
    ['Das Gerät beweist, wer vor dem Bildschirm saß.',false],
    ['Der Plan weicht von der Vorlage ab.',damage],
    ['Eine Kopie ging nach draußen.',sent],
    ['Der neue Filter macht jede frühere Übertragung rückgängig.',false],
    ['Die Meldung trägt die Spur '+token+'.',true]
  ].slice(0,3+level);
  stage('Eine KI hat die Spuren ausgewertet. Sie kann sich irren. Prüfe die Aussagen im Beweisordner.','KI-Aussagen geprüft. Die Identität einer Person ist durch ein Gerät allein nicht bewiesen.');
  puzzle('switch','Welche Aussagen stimmen?','Lies oben die Beweise. Stelle passende Sätze auf „Belegt“. Ein Gerät verrät dir nicht, wer es benutzt hat.',claims.map(c=>c[0]),claims.filter(c=>c[1]).map(c=>c[0]),
    'Vergleiche Tagebuch und Zeichnung. Ein Gerät ist keine Person.','Gut geprüft. Eine Vermutung bleibt eine Vermutung.',{on:'Belegt',off:'Nicht belegt'});
  const [falseClaim,source,why]=[
    [damage?'Alle Bauteile sind unverändert.':'Im Archiv fehlt mindestens ein Teil.','Planvergleich','Dort sind Vorlage und Archiv direkt verglichen.'],
    ['Der Vorgang gehört zu Gerät X99.','Netzkarte','Die Gerätespur zeigt auf '+id+'.'],
    ['Der erste Eintrag lautet „'+events[2]+'“.','Zeitleiste','Der erste Eintrag lautet „'+events[0]+'“.'],
    ['Die Meldung trägt die Spur Nebel00.','Postfach','Im Brief steht '+token+'.']
  ][rand(4)];
  pick('Die KI sagt: „'+falseClaim+'“','Die KI hat sich geirrt. In welchem der vier Beweise oben siehst du den Fehler?',['Postfach','Planvergleich','Netzkarte','Zeitleiste'],source,'Lies die ursprüngliche Spur im Beweisordner nach.',why,{bonus:25});
  const reason=path===5?'Geplante Arbeit':path===7?'Fehlalarm der KI':camera?'Technischer Ausfall':attack?'Unbefugter Zugriff':'Fehler im Club';
  stage('Leite den Einsatz. Nutze deine Beweise und halte den Club arbeitsfähig.',conclusion+'. '+(sent?'Die versandte Kopie ist gemeldet. ':'')+(damage?'Der geprüfte Plan ist zurück.':camera?'Die Kamera läuft wieder.':'Der Originalplan blieb erhalten.'));
  pick('Was ist passiert?','Lies oben die drei Ereignisse. Welche Erklärung passt dazu?', ['Geplante Arbeit','Fehlalarm der KI','Technischer Ausfall','Unbefugter Zugriff','Fehler im Club'],reason,'Unterscheide einen erfolgreichen Zugriff von einem Versuch.',conclusion+'.');
  if(damage){
    const copies=[time(-1)+' · '+seal,time(3)+' · '+seal,time(-2)+' · '+seal+'X'];
    if(tech)copies.push(time(-3)+' · '+seal);
    pick('Welche Kopie hältst du bereit?', 'Wähle die neueste geprüfte Kopie vor '+time(0)+'. Vergleiche die Nummer mit P im Planvergleich oben. Sie muss genau gleich sein.',copies,copies[0],
      'Vergleiche erst das Siegel und dann die Uhrzeit.','Die Kopie liegt für die Wiederherstellung bereit.');
  }
  if(pro)pick('Ordne die zweite Meldung dem Original zu.','Vergleiche die Uhrzeit im Tagebuch. Z bedeutet MEZ minus eine Stunde.',[time(1,true),time(1)+'Z',time(2,true)],time(1,true),'Rechne die Ortszeit zurück.','Zeit und Vorgang passen zusammen.');
  const fix=attack?'Vorgang '+session+' stoppen':repair;
  const actions=['Spuren sichern',fix,...(attack?[repair]:[]),...(damage?['Plan zurückholen']:[]),'Club informieren'];
  const trash=['Alle Beweise löschen','Gesamtes Netz abschalten',...(damage?[]:['Plan zurückholen']),...(attack?['Vorgang S011 stoppen']:[])];
  puzzle('response','Wie rettest du den Club?',conclusion+'. '+(attack?'Stoppe zuerst den fremden Vorgang '+session+', bevor du den Zugang sicherst. ':'')+(damage?'Sichere die Spuren und behebe das Problem, bevor du den Plan zurückholst. ':'Sichere die Spuren. Der Plan ist in Ordnung. ')+'Lass das Netz an. Informiere den Club zuletzt.',
    [...actions,...trash],actions,'Du kannst zuerst die Spuren sichern oder die Ursache beheben. Der Bericht kommt zuletzt.','Der Club hat deinen Bericht erhalten.',{fix,repair,damage,attack});
  tasks.meta={path,tag,id,device,session,damage,sent,camera,attack,conclusion,token};
  return tasks;
}

export function correct(task,selected){
  if(selected.length!==task.goal.length||new Set(selected).size!==selected.length||
    !task.goal.every(id=>selected.includes(id)))return false;
  if(task.kind==='response'){
    const a=selected.map(i=>task.choices[i]),pos=x=>a.indexOf(x);
    return a[a.length-1]==='Club informieren'&&(!task.attack||pos(task.fix)<pos(task.repair))&&
      (!task.damage||pos('Plan zurückholen')>Math.max(pos('Spuren sichern'),pos(task.repair)));
  }
  return task.kind!=='order'||task.goal.every((id,i)=>selected[i]===id);
}

export function points(run){
  return Math.max(50,100-(run.cost||0)-10*run.fail);
}
// Spielstände kommen auch aus früheren Installationen. Nur bekannte Zahlenfelder übernehmen.
export function readProgress(raw){
  const int=(n,max=1e9)=>Number.isInteger(n)&&n>=0&&n<=max;
  const validIds=(ids,size)=>Array.isArray(ids)&&ids.every(n=>int(n,size-1))&&new Set(ids).size===ids.length;
  const data={level:int(raw?.level,3)?raw.level:0,best:Array.from({length:12},(_,i)=>int(raw?.best?.[i],5)?raw.best[i]:-1),operation:{},practice:{}};
  function resume(r,l,daily){
    if(!int(r?.seed,2147483647)||!int(r.m,daily?6:8)||!int(r.step,20)||!int(r.xp,800)||!int(r.hints,3)||!int(r.fail))return;
    const list=build(r.seed,l);
    if(r.version!==3&&r.step<6){
      r={...r,step:0,opened:[],selection:null,hints:0,fail:0,migrated:true};
    }
    const task=list[r.m]?.steps[r.step];
    if(r.m!==8&&(!task||!validIds(r.opened,task.choices.length)||(r.selection!==null&&!validIds(r.selection,task.choices.length))))return;
    return {version:3,seed:r.seed,m:r.m,step:r.step,xp:r.xp,hints:r.hints,fail:r.fail,opened:r.opened,selection:r.selection,done:daily&&r.done===true,
      cost:[15,50].includes(r.cost)?r.cost:0,bonus:int(r.bonus,45)?r.bonus:0,extra:r.extra===true,
      learn:r.learn===true,migrated:r.migrated===true,cut:validIds(r.cut,list[1].steps[0].choices.length+1)?r.cut:[],
      outages:int(r.outages)?r.outages:0,found:r.found===true};
  }
  for(let l=0;l<4;l++){
    const p=raw?.operation?.[l],run=resume(p?.run,l,false);
    if(run)data.operation[l]={run,solved:int(p.solved,255)?p.solved:0,record:int(p.record,800)?p.record:0,finished:int(p.finished)?p.finished:0,daily:resume(p.daily,l,true)};
  }
  for(let i=0;i<12;i++){
    const r=raw?.practice?.[i];
    if(!validIds(r?.order,5)||r.order.length!==5||!int(r.step,5)||!int(r.correct,r.step)||!int(r.streak,5)||!int(r.topStreak,5)||!int(r.mistakes)||!int(r.bonus)||!Number.isFinite(r.elapsed)||r.elapsed<0)continue;
    data.practice[i]={order:r.order,step:r.step,correct:r.correct,streak:r.streak,topStreak:r.topStreak,mistakes:r.mistakes,bonus:r.bonus,elapsed:r.elapsed};
  }
  return data;
}
