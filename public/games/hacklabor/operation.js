// Reproduzierbare Fälle. Die Beweise stammen immer aus demselben Laborlauf.
export const stages = [
  ['Postfach','Der Köder','Briefdetektiv'],
  ['Netzkarte','Der stille Gast','Netzlotse'],
  ['Zeitleiste','Die verlorene Minute','Spurenleser'],
  ['Firewall','Der Paketfilter','Torwache'],
  ['Tresor','Ein Recht zu viel','Schlüsselprofi'],
  ['Planvergleich','Der falsche Bauplan','Planprüfer'],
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
  const villain=['Nebelpfote','Krähenflug','Mondschweif','Eispranke'][rand(4)];
  const token=['Blitz','Stern','Komet','Sonne'][rand(4)]+(10+rand(89));
  const box=['Eule','Dachs','Luchs','Igel'][rand(4)];
  const ip=20+rand(60), id='G'+ip, session='S'+(100+rand(800));
  const min=12+rand(20), time=(offset,z=false)=>(z?'22':'23')+':'+(min+offset)+(z?'Z':'');
  const stamp=i=>time(i,pro&&i%2===1);
  const fake=['fuchs-preis.test','fuchs.test.preis.test','fuchs.test.post.test/club','portal.fuchs.test.fremd.test/fuchs.test'][level];
  const rule='Im Spiel gehört nur fuchs.test oder ein Name mit der Endung .fuchs.test zum Club. Vergleiche den Teil vor dem ersten /.';
  const tasks=[];
  function stage(story,proof){tasks.push({story,proof,steps:[]});}
  function puzzle(kind,title,rule,items,answer,hint,why,extra={}){
    const choices=mix(items);
    const goal=answer.map(v=>choices.indexOf(v));
    tasks[tasks.length-1].steps.push({kind,title,rule,choices,goal,hint,why,...extra});
  }
  const pick=(title,rule,items,target,hint,why,extra)=>puzzle('pick',title,rule,items,[target],hint,why,extra);
  const bait='Preis für '+box;
  const clues=[
    [bait,'Fuchsclub · „Hier ist dein Preis! Gib deinen Anmeldecode ein.“',fake,pro?'From fuchs.test · DMARC fail':''],
    ['Spielplan','Team · „Die Zeiten für morgen stehen fest.“','fuchs.test/plan',pro?'From fuchs.test · DMARC pass':''],
    ['Warnung','Club · „Gib niemals einen Code weiter!“','info.fuchs.test/tipps',pro?'From fuchs.test · DMARC pass':''],
    ['Treffen','Partner · „Ist Samstag frei?“','otter.test/termin','From otter.test · DMARC pass']
  ].slice(0,level===0?2:level===1?3:4);
  stage('23:47 Uhr. Auf dem Baumhausplan fehlen Teile! '+box+' hat vorhin einen Code auf einer Seite eingetragen. Finde die Nachricht, die ihn dorthin gelockt hat.',
    'Die Preisfalle fragte nach einem Code. Der Browser von '+box+' meldet dazu die Spur '+token+'.');
  pick('Welche Nachricht lockte '+box+' auf eine fremde Seite und verlangte den Code?',rule,clues.map(c=>c[0]),bait,
    'Unterscheide eine Warnung vor Codes von einer Bitte um den Code.','Die Preisnachricht führt zu '+fake+' und verlangt ein Geheimnis. Melde sie und hole Hilfe bei einer vertrauten Person.',
    {inspect:Object.fromEntries(clues.map(([name,...rest])=>[name,rest.filter(Boolean).join('\n')]))});
  if(tech)pick('Welcher Teil bestimmt das Ziel?',rule,[fake.split('/')[0],'fuchs.test','/'+fake.split('/')[1]],fake.split('/')[0],
    'Lies den vollständigen Namen links vom ersten Schrägstrich.','Der Pfad hinter dem Schrägstrich kann wie eine Clubadresse aussehen.');
  if(pro)pick('Was zeigt die Absenderprüfung der Preisnachricht?','From fuchs.test · SPF pass für preis.test · DKIM none · DMARC fail. Im Labor brauchen interne Mails ein DMARC pass.',
    ['Interne Prüfung gescheitert','Die Mail ist intern bestätigt','Der Link ist dadurch geprüft'],'Interne Prüfung gescheitert',
    'Vergleiche die SPF-Domain mit der sichtbaren Absenderdomain.','Das SPF-Ergebnis für preis.test bestätigt hier fuchs.test nicht.');
  const devices=[['Gastgerät '+id,token,'unbekannt'],['Kamera K2','Bild01','bekannt'],['Bauplatz B1','Plan04','bekannt'],['Gastgerät G'+(ip+1),'Gast09','unbekannt'],['Sicherung A2','Safe22','bekannt']].slice(0,3+Math.min(level,2));
  stage('Der Code wurde kurz danach auf einem anderen Gerät benutzt. Suche auf der Karte nach der Spur '+token+'.',
    id+' hat die Spur '+token+'. Die Anmeldung trägt die Nummer '+session+'.');
  pick('Welches Gerät gehört zur Spur '+token+'?', 'Tippe die Geräte am Verteiler an. Ein unbekanntes Gerät allein ist kein Beweis.',devices.map(d=>d[0]),devices[0][0],
    'Vergleiche Buchstaben und Zahlen der Spur.','Nur '+id+' hat genau diese Spur. Die Anmeldung wurde deshalb zur Prüfung markiert.',
    {map:true,inspect:Object.fromEntries(devices.map(([name,t,status],i)=>[name,status+' · Spur '+t+(tech?' · 192.0.2.'+(ip+i*2):'')]))});
  if(tech)pick('Welche Sitzung gehört zu dem Gerät?', 'Gerät '+id+' · 192.0.2.'+ip+'. Im Labor zählt die genaue Adresse.',
    [session,'S012','S034'],session,'Vergleiche die letzte Zahl.','Die Adresse verbindet die Spur mit '+session+'.',
    {inspect:{[session]:'192.0.2.'+ip,S012:'192.0.2.'+(ip+2),S034:'192.0.2.'+(ip+4)}});
  const entries=['Code benutzt','Kopie verschickt','Plan verändert'].map((s,i)=>stamp(i)+' · '+s);
  const clock=pro?'Alle Zeiten ohne Z sind MEZ. Für Z addierst du eine Stunde. ':'';
  stage('Suche die drei Ereignisse aus '+session+'. Die Kamera hat zur gleichen Zeit eigene Meldungen geschickt.',
    'Um '+time(1)+' ging eine Kopie an '+villain+'. Um '+time(2)+' wurde der Plan verändert.');
  const logs=entries.map((e,i)=>session+' · '+e+(i===1?' → '+villain:''));
  if(level>0)logs.push('S000 · '+time(1)+' · Kamera an');
  if(tech)logs.push('S099 · '+time(0)+' · Zugriff abgelehnt');
  puzzle('order','Was geschah zuerst?',clock+'Tippe die drei Meldungen von '+session+' von früh nach spät an.',logs,logs.slice(0,3),
    'Beginne mit der Anmeldung per Code. Beachte die Nummer der Sitzung.','Die Kopie ging vor der Änderung hinaus. Das Sendeprotokoll nennt '+villain+' als Ziel.');
  if(pro)pick('Wie viele erfolgreiche Kopien sind belegt?',session+' · ID7 KOPIE OK / ID7 KOPIE OK / ID9 KOPIE DENY. Dieselbe ID bezeichnet dasselbe Ereignis.',
    ['1','2','3'],'1','Zähle verschiedene IDs mit OK.','Eine doppelt übermittelte Meldung ist kein zweiter Versand.');
  const flow=['Bauplatz → Plan · lesen','Gast → Plan · ändern','Sicherung → Plan · lesen',id+' → '+villain+' · senden','Sicherung → Plan · ändern','Bauplatz → Fremdnetz · senden'].slice(0,4+Math.min(level,2));
  stage('Ein zweites Paket wartet am Tor. Stelle die Firewall ein. Sie entscheidet, welche Pakete passieren dürfen.',
    'Die Firewall stoppt den Versand an '+villain+'. Eine weitere Kopie ist blockiert.');
  puzzle('switch','Welche Pakete dürfen durch?', 'Nur Bauplatz und Sicherung dürfen den Plan lesen. Alles andere bleibt zu. Schalte alle erlaubten Wege ein.',flow,[flow[0],flow[2]],
    'Prüfe für jede Zeile, wer etwas tut und ob nur gelesen wird.','Die Sicherung kann lesen. Der zweite Versand kommt nicht durch.',{on:'Durchlassen',off:'Blockiert'});
  if(tech){
    const rules=['Sperre Gast → Plan','Erlaube Club → Plan','Sperre alle übrigen'];
    puzzle('order','Baue die Filterkette.','Die erste passende Regel gilt. Gast und Bauplatz sind im Clubnetz. Nur der Bauplatz darf zum Plan. Alle anderen Verbindungen müssen scheitern.',rules,rules,
      'Die allgemeine Sperre würde jede nachfolgende Ausnahme verdecken.','Der Bauplatz bleibt erreichbar. Alle übrigen Wege sind gesperrt.');
  }
  const rights=['Lesen','Ändern','Löschen'];
  stage('Die Anmeldung '+session+' nutzte das Gastkonto. Warum konnte es den Plan ändern? Teste die Rechte an einer Übungskopie.',
    'Das Gastkonto durfte den Plan ändern. Jetzt darf es nur noch lesen.');
  if(!tech)puzzle('switch','Baue den Gastschlüssel.','Ein Gast darf den Plan nur anschauen. Schalte überflüssige Rechte aus.',rights,[rights[0]],
    'Lesen heißt anschauen. Ändern heißt etwas ummalen.','Der Schlüssel lässt Gäste jetzt nur noch lesen.',{initial:rights.slice(0,2+level),on:'Erlaubt',off:'Gesperrt'});
  else {
    const switches=['Direkt · Lesen','Direkt · Ändern','Direkt · Löschen','Sperre · Lesen','Sperre · Ändern','Sperre · Löschen'];
    puzzle('switch','Repariere den Gastzugang mit möglichst wenigen Änderungen.','Die Gruppe gibt Lesen und Ändern'+(pro?' sowie Löschen':'')+'. Eine Sperre hat Vorrang. Nur Lesen darf übrig bleiben. Die Gruppe bleibt unverändert.',
      switches,pro?[switches[4],switches[5]]:[switches[4]],'Sperre geerbte Rechte einzeln. Eine direkte Freigabe ist nicht nötig.',
      'Das Konto behält das Leserecht aus der Gruppe. Die Sperren greifen nur für diesen Gast.',{initial:pro?[switches[5]]:[],rights:pro?7:3});
    if(pro)pick('Was passiert, wenn die Gruppe später entfällt?','Keine direkten Rechte. Sperren für Ändern und Löschen.',['Kein Zugriff','Lesen','Ändern'],'Kein Zugriff','Woher kam das Leserecht?','Ohne die Gruppe fehlt auch Lesen.');
  }
  const parts=mix(['Leiter','Dach','Brücke','Fenster','Tür','Seil']).slice(0,3+level);
  const changed=mix(parts).slice(0,1+Math.floor(level/2));
  const values=Object.fromEntries(parts.map(p=>{const n=2+rand(7);return [p,[n,n+(changed.includes(p)?1:0)]];}));
  stage('Die Werkstatt hat eine geprüfte Zeichnung aufgehoben. Vergleiche sie mit dem Plan im Archiv.',
    'Abweichung bei '+changed.join(' und ')+'. Die letzte geprüfte Kopie vor dem Vorfall hat das Siegel '+token+'-A.');
  puzzle('diff','Markiere alle veränderten Bauteile.','Links steht die geprüfte Anzahl, rechts der aktuelle Plan.',parts,changed,
    'Vergleiche jede Zeile einzeln. Auch ein Teil mehr ist eine Änderung.','Diese Änderungen waren nicht freigegeben. Bewahre beide Fassungen als Beweis auf.',{values});
  if(tech)pick('Welcher Vergleich ist unabhängig?','Das Archiv wurde verändert. Das getrennte Prüfregister blieb geschützt.',
    ['Mit dem Prüfregister vergleichen','Nur den Dateinamen prüfen','Der Notiz im Archiv vertrauen'],'Mit dem Prüfregister vergleichen',
    'Welche Quelle war vom Vorfall getrennt?','Ein passender Name belegt nicht, dass der Inhalt stimmt.');
  stage('Pixel hat eine automatische Auswertung gefunden. Manche Aussagen sind falsch. Prüfe jede Aussage mit deinen Beweisen.',
    'Das Protokoll belegt den Versand an '+villain+'. Wer das Konto bedient hat, ist unbekannt.');
  const claims=[
    ['Die Kopie ging an '+villain+'.',true],
    ['Ein abgewiesener Versuch beweist einen Einbruch.',false],
    ['Die Kopie wurde vor der Änderung verschickt.',true],
    ['Das Gastgerät beweist, wer davor saß.',false],
    ['Die neue Firewall holt die erste Kopie zurück.',false],
    ['Die falsche Seite hat nach einem Code gefragt.',true]
  ].slice(0,3+level);
  puzzle('switch','Welche Aussagen stimmen?','Nur hier darf die Labor-KI absichtlich irren. Schalte alle belegten Aussagen ein. Im Beweisordner kannst du nachsehen.',claims.map(c=>c[0]),claims.filter(c=>c[1]).map(c=>c[0]),
    'Ein Versuch kann scheitern. Ein Gerät verrät nicht sicher, wer es benutzt hat.','Ein belegter Versand bleibt ein Vorfall. Aussagen über Personen brauchen weitere Beweise.',{on:'Belegt',off:'Nicht belegt'});
  stage('Letzter Einsatz! Die Firewall hält. Sichere die Beweise, beende den fremden Zugriff und hole den geprüften Plan zurück.',
    'Sitzung beendet, Zugang erneuert, Plan geprüft und zurückgespielt. Der Club wurde über die verschickte Kopie informiert.');
  const plan=['Beweise sichern','Fremde Sitzung beenden','Zugang erneuern','Kopie prüfen','Plan zurückholen','Club informieren'];
  puzzle('order','Starte das Rettungsprotokoll.','Im Labor zuerst Spuren aufheben. Dann abmelden und den Zugang erneuern. Prüfe die Kopie vor dem Einspielen. Schließe mit dem Bericht ab.',plan,plan,
    'Erst Beweise, dann die beiden Schutzschritte, dann die beiden Schritte für den Plan. Zum Schluss berichten.','Das Protokoll steht. Jetzt musst du die passenden Daten einsetzen.');
  pick('Welche Sitzung musst du beenden?', 'Suche die Nummer aus der Netzkarte im Beweisordner.',[session,'S000','S099'],session,
    'Die markierte Anmeldung gehört zu '+id+'.','Der fremde Zugang ist beendet. Das Team hat den Anmeldecode ersetzt.');
  const copies=[time(-1)+' · '+token+'-A',time(3)+' · '+token+'-A',time(-2)+' · '+token+'-B'];
  if(tech)copies.push(time(-3)+' · '+token+'-A');
  pick('Welche Kopie spielst du ein?',clock+'Wähle die neueste Kopie vor der Anmeldung um '+time(0)+' mit dem geprüften Siegel aus dem Planvergleich.',copies,copies[0],
    'Vergleiche erst das Siegel, dann die Uhrzeit.','Der Plan stimmt wieder mit der Zeichnung überein. Das Team meldet dem Club den Verlust der Kopie.');
  if(pro){
    const choices=['ID7 · '+session+' · '+time(1,true)+' · OK','ID8 · S000 · '+time(1,true)+' · DENY','ID9 · '+session+' · '+time(2,true)+' · BLOCK'];
    pick('Ordne den Versand dem richtigen Protokolleintrag zu.','Im Beweisordner stehen Sitzung und Ortszeit. Z bedeutet MEZ minus eine Stunde. Nur OK belegt Erfolg.',choices,choices[0],
      'Nutze die Netzkarte und die Zeitleiste. Ein blockierter Versand zählt nicht.','Uhrzeit, Sitzung und Erfolg stimmen mit dem Beweis überein.');
  }
  if(tech)puzzle('switch','Schließe den Vorfall ab.','Bestätige nur Aussagen, die du im Beweisordner belegen kannst.',
    ['Versand an '+villain,'Gast darf nur lesen','Keine Daten verschickt','Person eindeutig ermittelt','Zweiter Versand blockiert'],
    ['Versand an '+villain,'Gast darf nur lesen','Zweiter Versand blockiert'],'Trenne beobachtete Handlungen von Vermutungen.','Der Bericht umfasst die Kopie und die Schutzmaßnahmen.',{on:'Im Bericht',off:'Weglassen'});
  return tasks;
}

export function correct(task,selected){
  return selected.length===task.goal.length && new Set(selected).size===selected.length &&
    task.goal.every((id,i)=>task.kind==='order'?selected[i]===id:selected.includes(id));
}

// Spielstände kommen auch aus früheren Installationen. Nur bekannte Zahlenfelder übernehmen.
export function readProgress(raw){
  const int=(n,max=1e9)=>Number.isInteger(n)&&n>=0&&n<=max;
  const validIds=(ids,size)=>Array.isArray(ids)&&ids.every(n=>int(n,size-1))&&new Set(ids).size===ids.length;
  const data={level:int(raw?.level,3)?raw.level:0,best:Array.from({length:12},(_,i)=>int(raw?.best?.[i],5)?raw.best[i]:-1),operation:{},practice:{}};
  function resume(r,l,daily){
    if(!int(r?.seed,2147483647)||!int(r.m,daily?6:8)||!int(r.step,20)||!int(r.xp,800)||!int(r.hints,2)||!int(r.fail))return;
    const task=build(r.seed,l)[r.m]?.steps[r.step];
    if(r.m!==8&&(!task||!validIds(r.opened,task.choices.length)||(r.selection!==null&&!validIds(r.selection,task.choices.length))))return;
    return {seed:r.seed,m:r.m,step:r.step,xp:r.xp,hints:r.hints,fail:r.fail,opened:r.opened,selection:r.selection,done:daily&&r.done===true};
  }
  for(let l=0;l<4;l++){
    const p=raw?.operation?.[l],run=resume(p?.run,l,false);
    if(run)data.operation[l]={run,record:int(p.record,800)?p.record:0,finished:int(p.finished)?p.finished:0,daily:resume(p.daily,l,true)};
  }
  for(let i=0;i<12;i++){
    const r=raw?.practice?.[i];
    if(!validIds(r?.order,5)||r.order.length!==5||!int(r.step,5)||!int(r.correct,r.step)||!int(r.streak,5)||!int(r.topStreak,5)||!int(r.mistakes)||!int(r.bonus)||!Number.isFinite(r.elapsed)||r.elapsed<0)continue;
    data.practice[i]={order:r.order,step:r.step,correct:r.correct,streak:r.streak,topStreak:r.topStreak,mistakes:r.mistakes,bonus:r.bonus,elapsed:r.elapsed};
  }
  return data;
}
