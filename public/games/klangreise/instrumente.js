// Kleine Instrumentenzeichnungen für die Bildkarten.
const reihe = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
const gruppe = (transform, inhalt) => `<g transform="${transform}">${inhalt}</g>`;
const oval = (x,y,rx,ry,farbe) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${farbe}"/>`;
const kasten = (x,y,w,h,farbe,r=4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${farbe}"/>`;
const linie = (d,farbe='#453044',breite=3) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${breite}"/>`;
const holz='#db8544', gold='#ffc84b', silber='#b7d5e5', fell='#fff0cc', rot='#ed5963';
const stab = gruppe('rotate(-27 75 78)',kasten(11,74,128,8,holz)+oval(14,78,10,10,rot));
const schelle = oval(0,0,10,5,silber)+oval(0,5,10,5,silber);
const glocke = '<path fill="#ffc84b" d="M-9 12 Q-6 8 -6 1 A6 6 0 0 1 6 1 Q6 8 9 12Z"/>'+oval(0,13,3,3,holz);
function trommel(h,mitSchellen=false) {
  return kasten(18,34,124,h,holz,12)+oval(80,34,62,24,fell)+reihe(5,i=>
    gruppe('translate('+(26+i*27)+' '+(46+14*Math.sin(i*Math.PI/4))+')',mitSchellen?schelle:kasten(-2,-3,5,h-23,silber)));
}
function staebe(farbe,kiste) {
  return (kiste?kasten(7,38,146,53,holz):kasten(7,33,146,29,rot))+
    reihe(9,i=>kasten(12+i*15,7+i*2,13,71-i*4,farbe)+oval(18+i*15,31,1,1,'#433'));
}
const rassel = kasten(34,40,11,54,holz)+oval(40,31,22,27,rot)+linie('M20 24 L30 36 40 24 50 36 60 24',gold,6);
const becken = oval(80,59,68,29,gold)+oval(80,53,24,13,'#eda637')+linie('M78 52 Q57 3 81 8 Q104 9 83 52','#7c422d',6);
const kranz = teil => linie('M28 25 A52 52 0 0 0 132 25',holz,10)+kasten(24,16,112,13,holz)+
  reihe(7,i=>gruppe('rotate('+(i-3)*26+' 80 25) translate(80 84)',teil));
const bilder = {
  Tamburin:trommel(36),
  Xylofon:staebe(holz,true),
  Maracas:rassel+gruppe('translate(80 0)',rassel),
  Schellenstab:kasten(12,44,138,14,holz)+reihe(3,i=>gruppe('translate('+(78+28*i)+' 48) rotate(90)',linie('M-24 0H24')+gruppe('translate(-18 0)',schelle)+gruppe('translate(15 0)',schelle))),
  Triangel:linie('M112 87 H24 L80 10 L133 78','#536982',8)+linie('M82 69L146 36',silber,6),
  Schellentrommel:trommel(36,true),
  Klanghölzer:gruppe('rotate(30 80 50)',kasten(10,42,140,16,holz,8))+gruppe('rotate(-30 80 50)',kasten(10,42,140,16,holz,8)),
  Glockenspiel:staebe(silber,false),
  Holzblocktrommel:kasten(10,10,140,47,holz)+kasten(24,30,112,7,'#723922')+gruppe('translate(22 16) scale(.74)',stab),
  Kastagnetten:linie('M44 34 Q45 -16 80 19 Q114 -14 116 34')+reihe(2,i=>gruppe('translate('+(45+70*i)+' 59)',kasten(-11,-37,22,20,holz)+oval(0,0,30,32,holz)+oval(0,0,21,23,'#9b5035'))),
  Metallofon:staebe(silber,true),
  Becken:becken,
  Fingerzimbeln:gruppe('translate(0 26) scale(.5)',becken)+gruppe('translate(80 26) scale(.5)',becken),
  Schellenring:linie('M18 50a62 31 0 1 0 124 0a62 31 0 1 0 -124 0',rot,14)+reihe(8,i=>gruppe('translate('+(80+62*Math.cos(i*Math.PI/4))+' '+(47+31*Math.sin(i*Math.PI/4))+')',schelle)),
  Glockenkranz:kranz(glocke),
  Eggshaker:'<path fill="#3ec3ae" d="M80 5C53 5 21 94 80 94S107 5 80 5Z"/>'+linie('M65 36L70 25','white',5),
  Güiro:oval(71,44,60,24,holz)+kasten(126,39,30,10,holz)+reihe(12,i=>linie('M'+(42+i*5)+' 24v40'))+linie('M80 92L136 14','#753f2c',5),
  Shaker:kasten(54,14,52,77,rot,9)+oval(80,15,26,9,gold)+kasten(54,43,52,16,gold),
  Schellenkranz:kranz(schelle),
  Röhrentrommel:kasten(14,16,132,34,holz)+oval(145,33,8,17,holz)+oval(145,33,4,11,'#62392b')+linie('M14 33H61 M98 33H145')+kasten(73,15,12,37,'#974825')+gruppe('translate(22 16) scale(.74)',stab),
  Bongos:gruppe('translate(3 35) scale(.48 .65)',trommel(57))+gruppe('translate(72 4) scale(.56 .95)',trommel(57)),
  Handtrommel:trommel(36)+gruppe('translate(20 9) scale(.8)',stab),
  Zimbeln:gruppe('translate(7 4) scale(.56 .95)',becken)+gruppe('translate(68 4) scale(.56 .95)',becken)
};
export function bildVon(name) {
  return `<svg class="instrument" viewBox="0 0 160 102" stroke="#432e42" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${bilder[name]}</svg>`;
}
