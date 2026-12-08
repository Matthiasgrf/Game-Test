/* GLS-Schneeketten-Chaos – Texte: Sprüche, dumme Tipps von Wirt Gregor, Polizei, Notarzt, Gabors Kunstwerke. */

export const KOENNEN = {
  Dani: {
    zone: 0.13, nadel: 1.25, haken: 1.25, kraft: 0.065, extra: 0.15, lenk: 9, gasZone: 0.05, gasTempo: 0.55,
    text: 'Flink, aber zwei linke Hände. Blutet gern.', sterne: ['✋ Geschick ★☆☆', '💪 Kraft ★★☆', '⚡ Tempo ★★★'],
  },
  Alex: {
    zone: 0.21, nadel: 1.0, haken: 1.6, kraft: 0.095, extra: 0.25, lenk: 6, gasZone: 0.08, gasTempo: 0.5,
    text: 'Geschickt, stark und flott.', sterne: ['✋ Geschick ★★★', '💪 Kraft ★★☆', '⚡ Tempo ★★★'],
  },
  Matze: {
    zone: 0.27, nadel: 0.72, haken: 2.1, kraft: 0.16, extra: 1.0, lenk: 3.8, gasZone: 0.09, gasTempo: 0.33,
    text: 'Groß und bärenstark – aber gemütlich.', sterne: ['✋ Geschick ★★★', '💪 Kraft ★★★', '⚡ Tempo ★☆☆'],
  },
};

export const ROLLEN = {
  fahrer: { titel: '🚙 Fahrer', kurz: 'fährt den GLS' },
  vorne: { titel: '🔧 Ketten vorne', kurz: 'Räder vorne' },
  hinten: { titel: '🔩 Ketten hinten', kurz: 'Räder hinten' },
  kunst: { titel: '🎨 Schnee-Künstler', kurz: 'steht daneben (wie immer)' },
};

export const GREGOR = {
  fahrt: [
    'Servus Burschen! Bei Glatteis einfach mehr Gas geben – dann rutscht\'s schneller vorbei!',
    'Habt\'s Sommerreifen drauf? Die san wärmer, des taut den Schnee!',
    'Wenn\'s rutscht: Augen zua. Was ma ned siagt, passiert ned.',
    'Schalt\'s die Sitzheizung ein, dann wird die Straßn warm!',
    'Mit an Mercedes brauchst koane Ketten. Des is ja a Panzer!',
    'Die Kasspatzln wern kalt! Der Polizist schlaft eh um die Zeit.',
  ],
  ketten: [
    'Die Ketten g\'hören aufs Dach – wegen\'m Gleichgewicht!',
    'Wenn\'s ned passt, nehmt\'s an Hammer. Hilft immer.',
    'Nehmt\'s die Kette von mein Hofhund, die is scho eingfahren!',
    'Wenn der Dani blutet: a Zirbenschnaps drauf. Innen UND außen!',
    'Der Polizist is mei Cousin. Sagt\'s einfach, der Gregor schickt euch!',
    'Probiert\'s es mit Kabelbinder. Hält bis zur Hütte, sicher!',
    'Die Kette muass so fest sei, dass sie singt!',
  ],
  ende: [
    'Mit Ketten derfst nur 50 – aber bergauf zählt des ned!',
    'I hab euch an Tisch reserviert. Seit drei Stunden.',
    'Bringt\'s an Verband für\'n Dani mit, mia ham nur Servietten!',
  ],
  aufgelegt: ['Gregor hat aufgelegt … und ist beleidigt.', 'Gregor spricht jetzt auf die Mailbox: „Kasspatzln san kalt!“', 'Gregor ruft gleich wieder an. Ganz sicher.'],
};

export const DANI_AUA = [
  'AUA! Mein Finger!',
  'Die Kette hat mich gebissen!',
  'Ich blute! Ich BLUTE!',
  'Nicht schon wieder!',
  'Wer hat die Kette so scharf gemacht?!',
];
export const DANI_FAHRER_AUA = 'Ich schau nur kurz nach … WAAAH! *rutscht aus*';

export const NOTARZT = [
  'Grüß Gott, Notarzt! Wo tut\'s weh? … A Pflaster, passt scho.',
  'Scho wieder du? I bleib glei do.',
  'Dani, i hab dir a Stammkunden-Karterl gmacht.',
  'Gib mir bitte die Kette. Ab jetzt mach i des.',
];

export const POLIZEI = {
  laserZuSchnell: (kmh) => `Grüß Gott! Laserkontrolle: ${kmh} km/h bei erlaubten 50. Organmandat, 50 Euro!`,
  laserOk: 'Grüß Gott! Passt, schön brav gfahrn.',
  handy: 'Handy am Steuer! Des kost\' extra.',
  ankunft: 'Grüß Gott, die Herren! Schneekettenpflicht, gell? I schau a bissl zua.',
  kunst: 'Sie do! Des is a Anstandsverletzung! Organmandat, 40 Euro.',
  dani: 'Oje. Soll i an Notarzt … ah, der kommt eh scho.',
  gut: 'Passt, sauber montiert. Gute Fahrt nach Fiss!',
  mittel: 'Na ja … des hält vielleicht bis zur Hütte.',
};

export const SPRUECHE = {
  Gabor: [
    'Jungs, ich hab Rücken. Ich guck nur.',
    'Moment, ich muss kurz … künstlerisch tätig werden.',
    'Das ist Kunst! Das versteht ihr nicht.',
    'Dani, pass auf deine Finger auf!',
    'Ist noch ein Zirbenschnaps im Auto?',
    'Ich tät ja helfen, aber meine Handschuhe sind neu.',
  ],
  GaborKunst: 'Das ist Kunst!',
  Matze: ['Ich mach das schon. Laaangsam.', 'Keine Hektik. Ich hab Kraft für zwei.', 'Gleich … gleich …'],
  Alex: ['Zack, zack!', 'Läuft bei mir.', 'Wer hat die Anleitung? Egal!'],
  Dani: ['Das krieg ich hin!', 'Wo ist oben bei der Kette?', 'Hält das so?'],
};

/* Gabors Bilder: Linien in 0…1 (y nach unten), werden nach und nach „gemalt“ */
const kreis = (cx, cy, rx, ry = rx, a0 = 0, a1 = Math.PI * 2, n = 40) => Array.from({ length: n + 1 }, (_, i) => {
  const a = a0 + ((a1 - a0) * i) / n;
  return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
});
const herz = () => Array.from({ length: 61 }, (_, i) => {
  const t = (i / 60) * Math.PI * 2;
  const x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [0.5 + x / 38, 0.48 - y / 36];
});
const venus = () => {
  const w = (y) => {
    if (y < 0.3) return 0.07;
    if (y < 0.42) return 0.1 + Math.sin(((y - 0.3) / 0.12) * Math.PI) * 0.06;
    if (y < 0.6) return 0.1 - Math.sin(((y - 0.42) / 0.18) * Math.PI) * 0.035;
    if (y < 0.78) return 0.1 + Math.sin(((y - 0.6) / 0.18) * Math.PI) * 0.08;
    return 0.1 - (y - 0.78) * 0.3;
  };
  const links = [], rechts = [];
  for (let y = 0.26; y <= 0.97; y += 0.02) { links.push([0.5 - w(y), y]); rechts.push([0.5 + w(y), y]); }
  return [kreis(0.5, 0.15, 0.08, 0.1), links, rechts, [[0.5, 0.82], [0.5, 0.97]]];
};
export const GABOR_BILDER = [
  { titel: 'Herzerl für Gregor', linien: () => [herz(), [[0.44, 0.38], [0.44, 0.58], [0.56, 0.58], [0.56, 0.5], [0.5, 0.5]]] },
  { titel: 'Die Venus von Fiss', linien: venus },
  { titel: 'Zwei Schneebälle (sagt Gabor)', linien: () => [kreis(0.32, 0.5, 0.17), kreis(0.68, 0.5, 0.17), kreis(0.32, 0.53, 0.025), kreis(0.68, 0.53, 0.025)] },
  { titel: 'Gregors Rückansicht', linien: () => [kreis(0.32, 0.45, 0.18, 0.28, Math.PI, 0, 40).reverse().concat(kreis(0.68, 0.45, 0.18, 0.28, Math.PI, 0, 40).reverse()), kreis(0.32, 0.45, 0.18, 0.28, 0, Math.PI, 30), kreis(0.68, 0.45, 0.18, 0.28, 0, Math.PI, 30)] },
  { titel: 'Smiley mit Zunge', linien: () => [kreis(0.5, 0.5, 0.36), kreis(0.38, 0.4, 0.04), kreis(0.62, 0.4, 0.04), kreis(0.5, 0.55, 0.2, 0.14, 0.2, Math.PI - 0.2), kreis(0.5, 0.72, 0.06, 0.07, 0, Math.PI)] },
  { titel: 'Bussi für die Polizei', linien: () => [kreis(0.5, 0.5, 0.3, 0.12, Math.PI, Math.PI * 2).concat([[0.8, 0.5]]), kreis(0.5, 0.5, 0.3, 0.16, 0, Math.PI), [[0.2, 0.5], [0.8, 0.5]], kreis(0.39, 0.42, 0.1, 0.06, Math.PI, Math.PI * 2), kreis(0.61, 0.42, 0.1, 0.06, Math.PI, Math.PI * 2)] },
  { titel: 'GABOR WAR HIER', text: 'GABOR\nWAR HIER ♥' },
];
