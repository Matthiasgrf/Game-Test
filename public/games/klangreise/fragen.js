// Längen in Viertelschlägen. Die Bilder funktionieren auch ohne Musikschrift.
const namen = ['Ganze Note','Halbe Note','Viertelnote','Achtelnote'];
const dauer = ['4 Schläge','2 Schläge','1 Schlag','½ Schlag'];
const teile = ['Notenkopf','Notenhals','Fähnchen'];
const wahl = liste => liste[Math.floor(Math.random() * liste.length)];
function note(i, teil) {
  const farbe = n => n === teil ? '#df2763' : '#203052';
  return `<svg viewBox="0 0 64 84" aria-hidden="true">
    ${i ? `<path stroke="${farbe(1)}" stroke-width="5" d="M34 65V6"/>` : ''}
    ${i===3 ? `<path fill="${farbe(2)}" d="M31.5 6h5C38 24 72 26 48 59Q60 33 32 27Z"/>` : ''}
    <ellipse cx="${i?21:32}" cy="${i?66:44}" rx="14" ry="10" transform="${i?'rotate(-24 21 66)':''}"
    stroke="${farbe(0)}" stroke-width="5" fill="${i<2?'white':farbe(0)}"/></svg>`;
}
const triangel = '<path d="M53 72H8L32 14L56 64M32 14V3M38 52L61 29" fill="none" stroke="#516789" stroke-linejoin="round" stroke-width="5"/>';
const rassel = '<rect x="28" y="35" width="8" height="45" rx="4" fill="#ad562e"/><ellipse cx="32" cy="27" rx="20" ry="24" fill="#ec5353"/><path d="M13 21l10 10 9-10 10 10 9-10" fill="none" stroke="#ffe46b" stroke-width="6"/>';
const xylofon = '<path d="M6 22H58V62H6Z" fill="#713d29"/>'+Array.from({length:6},(_,i)=>
  `<rect x="${2+i*10}" y="${5+i*4}" width="9" height="${74-i*8}" rx="2" fill="#de9046" stroke="#7b4024"/>`).join('');
const bilder = [triangel,rassel,xylofon];
const instrumente = ['Triangel','Maraca','Xylofon'];
const spielweise = ['Schlagen','Schütteln','Ratschen'];
const stoff = ['Holz','Metall','Fell'];
function frage(q, liste, index, e, bild='', takt=[]) {
  return {q,a:liste,r:index,e,bild,takt};
}

function mischen(liste) {
  const kopie = [...liste];
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
  }
  return kopie;
}

const takte = [[1,.5,.5,1,1],[1,1,1,.5,.5],[.5,.5,1,.5,.5,1]];
const zaehlen = ['1 · 2 und · 3 · 4','1 · 2 · 3 · 4 und','1 und · 2 · 3 und · 4'];
function musikmix() {
  const teil = wahl([0,1,2]), bild = wahl([0,1,2]), rhythmus = wahl([0,1,2]);
  return [
    frage('Welcher Teil ist pink?',teile,teil,['Der Kopf ist unten rund.','Der Hals ist der lange Strich.','Das Fähnchen hängt oben am Hals.'][teil],note(3,teil)),
    ...namen.map((name,i)=>frage('Wie lange dauert diese Note?',dauer,i,name+' – '+dauer[i]+'.',note(i))),
    frage('Wie viele Achtel ersetzen eine ganze Note?',['2','4','8'],2,'Vier Viertel sind acht Achtel.',note(0)),
    frage('Wie zählst du? Klatsche mit!',zaehlen,rhythmus,'Zwei Achtel teilen sich einen Schlag.',takte[rhythmus].map(d=>note(d===1?2:3)).join(''),takte[rhythmus]),
    frage('Wie heißt dieses Instrument?',instrumente,bild,['Der Metallstab hat eine offene Ecke.','Eine Maraca ist eine Rassel.','Die Klangstäbe sind aus Holz.'][bild],`<svg viewBox="0 0 64 84">${bilder[bild]}</svg>`),
    wahl([frage('Wie spielst du die Maracas?',spielweise,1,'Beim Schütteln rasseln die Körner.'),
      frage('Wie spielst du die Rillen des Güiros?',spielweise,2,'Streiche mit dem Stab über die Rillen.')]),
    wahl([frage('Was schwingt bei den Bongos?',stoff,2,'Du schlägst auf das gespannte Fell.'),
      frage('Woraus besteht eine Triangel?',stoff,1,'Der gebogene Metallstab klingt hell.'),
      frage('Woraus sind die Stäbe des Xylofons?',stoff,0,'Beim Metallofon sind sie aus Metall.')]),
    frage('Wer schrieb „Carmina Burana“?',['Carl Orff','Mozart','Beethoven'],0,'Carl Orff lebte von 1895 bis 1982.'),
    frage('Was wollte Carl Orff für Kinder?',['Selbst musizieren','Nur zuhören','Nur Noten lesen'],0,'Mit Orff-Instrumenten spielt ihr gemeinsam Musik.')
  ];
}

import { bildVon } from './instrumente.js';

function erkennen([name,merkmal,b,c]) {
  return frage('Welches Instrument siehst du?', [name,b,c], 0, merkmal, bildVon(name));
}
const seite1 = [
  ['Tamburin','Hier hat die Rahmentrommel ein Fell und keine Schellen.','Schellenring','Becken'],
  ['Glockenspiel','Die kleinen Metallstäbe klingen hell.','Klanghölzer','Xylofon'],
  ['Xylofon','Auf dem Kasten liegen Holzstäbe.','Metallofon','Glockenspiel'],
  ['Holzblocktrommel','Im Holzblock ist ein langer Schlitz.','Röhrentrommel','Klanghölzer'],
  ['Maracas','Schüttle die beiden Rasseln an den Griffen.','Kastagnetten','Eggshaker'],
  ['Kastagnetten','Zwei Schalen klappern aufeinander.','Bongos','Maracas'],
  ['Schellenstab','Am geraden Griff sitzen kleine Metallscheiben.','Schellenkranz','Triangel'],
  ['Metallofon','Auf dem großen Holzkasten liegen Metallstäbe.','Xylofon','Holzblocktrommel'],
  ['Triangel','Eine Ecke des Metalldreiecks ist offen.','Becken','Güiro'],
  ['Becken','Die große Metallscheibe klingt lange nach.','Tamburin','Glockenspiel'],
  ['Schellentrommel','Sie hat ein Fell und Schellen am Rand.','Schellenring','Schellenstab'],
  ['Fingerzimbeln','Die kleinen Becken haben Schlaufen für die Finger.','Bongos','Kastagnetten'],
  ['Klanghölzer','Schlage die beiden Holzstäbe aneinander.','Xylofon','Schellenstab']
].map(erkennen);
const seite2 = [
  ['Schellenring','Ein ganzer Ring mit Schellen, aber ohne Fell.','Schellentrommel','Glockenkranz'],
  ['Shaker','In dieser Dose rasselt eine Füllung.','Eggshaker','Güiro'],
  ['Glockenkranz','Am Bogen hängen kleine Glocken.','Schellenkranz','Schellenring'],
  ['Schellenkranz','Am Bogen sitzen Paare von Metallscheiben.','Glockenkranz','Schellenstab'],
  ['Eggshaker','Diese kleine Rassel hat die Form eines Eis.','Maracas','Kastagnetten'],
  ['Röhrentrommel','Schlage die hohlen Röhren mit dem Schlägel an.','Güiro','Holzblocktrommel'],
  ['Güiro','Mit dem Stab ratschst du über die Rillen.','Röhrentrommel','Shaker']
].map(erkennen);

// Name, Spielweise, klingender Teil und Material beim Modell vom Arbeitsblatt.
const schlag = [
  ['Bongos',0,'Bespannung',2,'Trommle mit den Fingern auf den beiden Fellen.'],
  ['Zimbeln',0,'Scheiben',1,'Schlage die beiden Metallscheiben aneinander.'],
  ['Handtrommel',0,'Bespannung',2,'Tippe mit der Hand auf das Fell.'],
  ['Güiro',2,'gerillter Körper',0,'Ziehe den Stab über die Rillen im Holz.'],
  ['Xylofon',0,'Klangstäbe',0,'Schlage mit dem Schlägel auf die Holzstäbe.'],
  ['Triangel',0,'Dreieck',1,'Schlage den Metallstab leicht an.'],
  ['Klanghölzer',0,'Stäbe',0,'Die Holzstäbe klacken beim Zusammenschlagen.'],
  ['Maracas',1,'Körper im Heft',0,'Diese Holzrasseln klingen beim Schütteln.']
];
const orff = [
  ['Wann wurde Carl Orff geboren?','1895','1795','1982','Sein Geburtstag war der 10. Juli 1895.'],
  ['Wo wurde Carl Orff geboren?','München','Berlin','Wien','Er kam in München in Bayern zur Welt.'],
  ['Welchen Beruf hatte Carl Orff?','Komponist','Maler','Arzt','Ein Komponist erfindet Musikstücke.'],
  ['Welches Instrument lernte er schon als Kind?','Klavier','E-Gitarre','Synthesizer','Mit fünf Jahren bekam er Klavierunterricht.'],
  ['Mit wem entwickelte er das Orff-Schulwerk?','Gunild Keetman','Clara Schumann','Maria Montessori','Gunild Keetman schrieb viele Stücke für Kinder.'],
  ['Was gehört zum Orff-Schulwerk?','Musik, Sprache und Bewegung','Rechnen und Zeichnen','Lesen und Malen','Sprich einen Reim und klatsche dazu!'],
  ['Woher kamen Instrumente laut Heft?','Afrika und Südamerika','Europa und Australien','Asien und Nordamerika','Orff nutzte Instrumente aus verschiedenen Teilen der Welt.'],
  ['Welches Werk machte Orff berühmt?','Carmina Burana','Die Zauberflöte','Der Nussknacker','1937 erklang es erstmals in Frankfurt am Main.'],
  ['Was war Orff im Unterricht wichtig?','Freude am Musizieren','Nur still zuhören','Möglichst schnell spielen','Alle Kinder können selbst Musik machen.'],
  ['Wann starb Carl Orff?','1982','1895','1937','Er starb mit 86 Jahren in München.']
].map(([q,a,b,c,e])=>frage(q,[a,b,c],0,e));

const aufgaben = [
  ...seite1, ...seite2, ...orff,
  ...schlag.map(([name,art,,,e])=>frage(name+' – wie spielst du?',spielweise,art,e,bildVon(name))),
  ...schlag.map(([name,,teil,m,e])=>frage(name+' – welches Material? ('+teil+')',stoff,m,e,bildVon(name)))
];

export function neueFragen() {
  const pool = [...musikmix(), ...aufgaben];
  return mischen(pool).slice(0, 12).map(f => {
    const a = mischen(f.a);
    return { ...f, a, r: a.indexOf(f.a[f.r]) };
  });
}
