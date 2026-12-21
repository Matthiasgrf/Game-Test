// Alle Adressen, Ereignisse und Rechte bleiben reine Spieldaten.
// Die Texte der Nachrichten sind vom tatsächlichen Ziel getrennt.
const inbox = [
  [
    ['text','Sternenpost','Schick mir deine Geheimzahl'],
    ['link','Fuchsclub','Spielplan ansehen','fuchs.test/plan'],
    ['book','Bärenverein','Lina','baeren.test'],
    ['link','Fuchsclub','Preis abholen','fuchs-trick.test'],
    ['text','Fuchsclub','Verrate deine Geheimzahl niemandem']
  ],[
    ['link','Abzeichen-Team','fuchs.test','fuchs.test.falle.test'],
    ['link','Planer','heutigen Spielplan','plan.fuchs.test/heute'],
    ['book','Eulenverein','Turnierbüro','eulen.test'],
    ['text','Trainer','Schick mir den Code aus deiner Anmeldung'],
    ['link','Fuchsclub','Termine','fuchs.test/gratis']
  ],[
    ['link','Turnierbüro','Dokument ansehen','fuchs.test.docs.test/fuchs.test'],
    ['link','Sicherheitsteam','Warnung des Clubs','info.fuchs.test/warnung'],
    ['book','Partnerteam','Koordination','partner.test'],
    ['text','Support','Antworte bitte mit dem zweiten Code aus deiner App'],
    ['link','Clubarchiv','Bericht','archiv.fuchs.test/extern.test']
  ],[
    ['header','Buchhaltung','SPF pass · versand.test / DKIM none / DMARC fail'],
    ['both','Archiv','internen Lesebereich','archiv.fuchs.test','SPF fail / DKIM pass · fuchs.test / DMARC pass'],
    ['book','Partnerteam','Koordination','partner.test','TLS aktiv / DMARC pass'],
    ['both','Support','Tickets','support.fuchs.test','DMARC pass · Einmalcode per Mail gefordert'],
    ['both','Lernteam','Lesetext','lernen.fuchs.test/warnung/fremd.test','DMARC pass / DKIM pass · fuchs.test']
  ]
];
const configs = [
  [[3],[3],[0],[7],[1]],
  [[3],[3],[1],[5],[1]],
  [[1,2],[1,2],[0,1],[5,1],[0,1]],
  [[1,7,4],[2,5,4],[3,2,2],[0,7,2],[4,3,6]]
];
export const effective=([direct,group=0,deny=0])=>(direct|group)&~deny;
export const rightsFor=(level,id)=>[...configs[level][id]];
export const mailFor=(level,id)=>inbox[level][id];
export function records(level,id,row){
  const [title,fact,other]=row;
  const who=level<2 ? (level===0?['Team','Team','Gast','Gast','Team']:['Team','Roboter','Gast','Roboter','Team'])[id] : title.split(' ')[level===2?1:0];
  const extra=level<2 ? [
    '06:20 · Lichttest','07:10 · Türsensor bereit','08:45 · Fenster zu',
    '13:10 · Licht aus','15:30 · Kamera bereit','16:01 · Türsensor bereit'
  ] : ['S6 Team 09:00 READ OK','S2 Gast 10:30 READ DENY','S5 Team 14:02 READ OK','S9 Backup 15:10 READ OK','S6 Gast 16:00 READ DENY','S2 Team 17:00 READ OK'];
  const event=level===3&&id===2 ? fact.split(' ×')[0] : fact;
  const before=level<2 ? who+' · Karte erkannt' : who+' · Sitzung gestartet';
  const after=level<2 ? who+' · Türsensor bereit' : who+' · Sitzung beendet';
  const earlier=(id===0||level===1&&id===3||level===3&&id===3);
  const rows=[extra[0],before,...(earlier?[other,event]:[event,other]),...extra.slice(1,3+level),after];
  if(level===3&&id===2) rows.splice(rows.indexOf(event)+1,0,event);
  return {who,rows,event};
}
export function localTime(line){
  return line.replace(/(\d\d):(\d\d)Z/g,(_,h,m)=>String((Number(h)+1)%24).padStart(2,'0')+':'+m+' MEZ'+(h==='23'?' (+1 Tag)':''));
}
