/* Rezept-Schreibküche – die Themen (Rezepte) für den Aufsatz „Ein Rezept schreiben“ (Deutsch, 3. Klasse).

   Aufbau eines Rezepts, so wie es die Kinder im Heft schreiben:
     Überschrift · Zutaten (mit Mengen) · Geräte („Das brauchen wir“) · Zubereitung in Schritten
     (Satzanfänge wie „Zuerst, Dann, Danach …“, Gegenwart, Wir-Form) · Schlusssatz · eigener Tipp

   Felder je Rezept:
     id, thema, emoji, art ('Kochrezept' | 'Backrezept')
     titel:   { r: richtige Überschrift, f: [[falsche Überschrift, warum sie nicht passt], …] }
     zutaten: [{ z: Name auf dem Knopf, m: Menge im Rezept, e: Emoji }]  (alle gehören ins Rezept)
     falscheZutaten: [{ z, e }]                                       (passen nicht – witzig, aber freundlich)
     mengen:  [{ z: Name der Zutat (wie in zutaten), r: richtige Menge, f: [2 unsinnige Mengen], e: Erklärung }]
     geraete, falscheGeraete: [{ z, e }]
     schritte: [{ stich: Stichwort für den Schreibplan, v: Verb in der Wir-Form, rest: Rest des Satzes (beginnt mit „wir“),
                  f: [du-Form, Vergangenheit (wir)], nach: [Schritte, die vorher fertig sein müssen] }]
              Der Satz lautet: „<Satzanfang> <v> <rest>.“ – fehlt „nach“, muss der Schritt davor fertig sein.
     schluss: { r: guter Schlusssatz, f: [[falscher Schluss, warum], …] }
     tipp:    Beispiel für den eigenen Tipp */

/* Satzanfänge wie auf dem Arbeitsblatt „Sätze formulieren in Rezepten“ (Klasse 3c) */
export const SATZANFAENGE = {
  anfang: ['Zuerst', 'Als Erstes', 'Zunächst'],
  mitte: ['Dann', 'Danach', 'Anschließend', 'Etwas später', 'Im Anschluss daran', 'Inzwischen', 'Jetzt', 'Nun'],
  ende: ['Schließlich', 'Zuletzt', 'Zu guter Letzt', 'Zum Schluss'],
};

/* Satz-Werkstatt: die 12 Stichwort-Aufgaben vom Arbeitsblatt „Sätze formulieren in Rezepten“.
   Aus den Stichwörtern wird ein Satz in der Wir-Form: „<Satzanfang> <v> wir <mitte …> <ende>.“
     stich: Stichwörter wie auf dem Blatt
     v:     Verb in der Wir-Form, f: [du-Form, Vergangenheit (wir)], inf: Grundform bei geteilten Verben (ab|schmecken)
     mitte: Satzbausteine, Reihenfolge frei
     ende:  Baustein, der ans Satzende gehört (Verbteil wie „bereit“, „zu einer glatten Masse“) – optional
     falle: [[Stichwort-Form, Hinweis]] – Bausteine ohne Begleiter/Verhältniswort, die so nicht in den Satz passen
   Jeder Satzanfang darf höchstens 2× vorkommen. */
export const WERKSTATT_MAX = 2;
const STICHWORT = 'klingt noch wie ein Stichwort.';
export const WERKSTATT = [
  { stich: 'Zutaten, Küchengeräte, bereitstellen', v: 'stellen', f: ['stellst', 'stellten'], inf: 'bereitstellen',
    mitte: ['die Zutaten und die Küchengeräte'], ende: 'bereit',
    falle: [['Zutaten, Küchengeräte', `„Zutaten, Küchengeräte“ ${STICHWORT} Im Satz heißt es: die Zutaten und die Küchengeräte.`]] },
  { stich: '250 g Butter, Rührschüssel, schaumig rühren, Handmixer', v: 'rühren', f: ['rührst', 'rührten'],
    mitte: ['250 g Butter', 'in der Rührschüssel', 'mit dem Handmixer'], ende: 'schaumig',
    falle: [['Handmixer', `„Handmixer“ ${STICHWORT} Womit rühren wir? Mit dem Handmixer.`]] },
  { stich: 'Restliche Zutaten, Rührschüssel, hinzufügen', v: 'fügen', f: ['fügst', 'fügten'], inf: 'hinzufügen',
    mitte: ['die restlichen Zutaten', 'in die Rührschüssel'], ende: 'hinzu',
    falle: [['restliche Zutaten', `„restliche Zutaten“ ${STICHWORT} Mit Begleiter heißt es: die restlichen Zutaten.`]] },
  { stich: 'Alle Zutaten, glatte Masse, verrühren, Kochlöffel', v: 'verrühren', f: ['verrührst', 'verrührten'],
    mitte: ['alle Zutaten', 'mit dem Kochlöffel'], ende: 'zu einer glatten Masse',
    falle: [['glatte Masse', `„glatte Masse“ ${STICHWORT} Wozu verrühren wir die Zutaten? Zu einer glatten Masse.`]] },
  { stich: '4 Eier, trennen in Eiweiß und Eigelb', v: 'trennen', f: ['trennst', 'trennten'],
    mitte: ['4 Eier'], ende: 'in Eiweiß und Eigelb',
    falle: [['Eiweiß, Eigelb', `„Eiweiß, Eigelb“ ${STICHWORT} Wir trennen die Eier in Eiweiß und Eigelb.`]] },
  { stich: 'Eiweiß in Rührschüssel geben und unterheben', v: 'geben', f: ['gibst', 'gaben'],
    mitte: ['das Eiweiß', 'in die Rührschüssel'], ende: 'und heben es unter',
    falle: [['und unterheben es', '„unterheben“ wird im Satz geteilt: Wir heben es unter.'],
      ['in Rührschüssel', 'Hier fehlt ein kleines Wort: in die Rührschüssel.']] },
  { stich: '500 g gemischtes Obst, Messer, schneiden, kleine Stücke', v: 'schneiden', f: ['schneidest', 'schnitten'],
    mitte: ['500 g gemischtes Obst', 'mit dem Messer'], ende: 'in kleine Stücke',
    falle: [['Messer', `„Messer“ ${STICHWORT} Womit schneiden wir? Mit dem Messer.`]] },
  { stich: '1 Zwiebel, hacken, scharfes Messer, Küchenbrett, kleine Stücke', v: 'hacken', f: ['hackst', 'hackten'],
    mitte: ['eine Zwiebel', 'mit einem scharfen Messer', 'auf dem Küchenbrett'], ende: 'in kleine Stücke',
    falle: [['scharfes Messer', `„scharfes Messer“ ${STICHWORT} Im Satz heißt es: mit einem scharfen Messer.`]] },
  { stich: 'Pfanne, zwei Esslöffel Öl, erhitzen', v: 'erhitzen', f: ['erhitzt', 'erhitzten'],
    mitte: ['zwei Esslöffel Öl', 'in der Pfanne'],
    falle: [['Pfanne', `„Pfanne“ ${STICHWORT} Wo erhitzen wir das Öl? In der Pfanne.`]] },
  { stich: '2 Becher Sahne, 1 Becher Schmand, 1 Prise Salz, Rührschüssel, Schneebesen, glatter Masse, vermengen',
    v: 'vermengen', f: ['vermengst', 'vermengten'],
    mitte: ['2 Becher Sahne, 1 Becher Schmand und 1 Prise Salz', 'in der Rührschüssel', 'mit dem Schneebesen'], ende: 'zu einer glatten Masse',
    falle: [['glatter Masse', `„glatter Masse“ ${STICHWORT} Richtig heißt es: zu einer glatten Masse.`]] },
  { stich: 'Teig, 1 Prise Salz, abschmecken', v: 'schmecken', f: ['schmeckst', 'schmeckten'], inf: 'abschmecken',
    mitte: ['den Teig', 'mit 1 Prise Salz'], ende: 'ab',
    falle: [['Teig', `„Teig“ ${STICHWORT} Hier fehlt der Begleiter: den Teig.`]] },
  { stich: 'Alle Zutaten, glatter Teig, kneten', v: 'kneten', f: ['knetest', 'kneteten'],
    mitte: ['alle Zutaten'], ende: 'zu einem glatten Teig',
    falle: [['glatter Teig', `„glatter Teig“ ${STICHWORT} Wozu kneten wir die Zutaten? Zu einem glatten Teig.`]] },
];

const ZU_LANG = 'Das ist viel zu lang. Eine Überschrift ist kurz.';
const PASST_NICHT = 'Diese Überschrift passt nicht zu deinem Rezept.';
const ERZAEHLUNG = 'Das passt zu einer Geschichte, nicht zu einem Rezept.';
const KEIN_SATZ = 'Das ist kein richtiger Schlusssatz. Wünsch zum Beispiel „Guten Appetit!“.';

export const REZEPTE = [
  {
    id: 'obstsalat', thema: 'Obstsalat', emoji: '🍓', art: 'Kochrezept',
    titel: { r: 'Bunter Obstsalat', f: [['Mein schönster Ferientag', PASST_NICHT], ['Wie ich einmal mit Oma ganz viel Obst geschnitten habe', ZU_LANG]] },
    zutaten: [
      { z: 'Äpfel', m: '2', e: '🍎' }, { z: 'Bananen', m: '2', e: '🍌' }, { z: 'Orange', m: '1', e: '🍊' },
      { z: 'Weintrauben', m: '1 Handvoll', e: '🍇' }, { z: 'Joghurt', m: '1 Becher', e: '🥛' },
    ],
    falscheZutaten: [{ z: 'Ketchup', e: '🥫' }, { z: 'Würstchen', e: '🌭' }, { z: 'Zwiebeln', e: '🧅' }],
    mengen: [
      { z: 'Joghurt', r: '1 Becher', f: ['1 Meter', '1 Stunde'], e: 'Joghurt kauft man im Becher.' },
      { z: 'Weintrauben', r: '1 Handvoll', f: ['1 Liter', '1 Kilometer'], e: 'Weintrauben kann man mit der Hand abmessen.' },
    ],
    geraete: [{ z: 'Schneidebrett', e: '🟫' }, { z: 'Messer', e: '🔪' }, { z: 'Schüssel', e: '🥣' }, { z: 'Löffel', e: '🥄' }],
    falscheGeraete: [{ z: 'Hammer', e: '🔨' }, { z: 'Fußball', e: '⚽' }, { z: 'Regenschirm', e: '☂️' }],
    schritte: [
      { stich: 'Obst waschen', v: 'waschen', rest: 'wir das Obst gründlich', f: ['wäschst', 'wuschen'] },
      { stich: 'Obst klein schneiden', v: 'schneiden', rest: 'wir das Obst in kleine Stücke', f: ['schneidest', 'schnitten'] },
      { stich: 'Stücke in die Schüssel geben', v: 'geben', rest: 'wir die Stücke in die Schüssel', f: ['gibst', 'gaben'] },
      { stich: 'Joghurt darübergießen', v: 'gießen', rest: 'wir den Joghurt darüber', f: ['gießt', 'gossen'] },
      { stich: 'alles umrühren', v: 'rühren', rest: 'wir alles vorsichtig um', f: ['rührst', 'rührten'] },
    ],
    schluss: { r: 'Guten Appetit! Frisch schmeckt der Obstsalat am besten.', f: [['Und dann bin ich ins Bett gegangen.', ERZAEHLUNG], ['Ende.', KEIN_SATZ]] },
    tipp: 'Wir können auch Nüsse darüberstreuen.',
  },
  {
    id: 'pfannkuchen', thema: 'Pfannkuchen', emoji: '🥞', art: 'Kochrezept',
    titel: { r: 'Leckere Pfannkuchen', f: [['Mein Hund Bello', PASST_NICHT], ['Pfannkuchen, die man in der Pfanne macht und dann mit Apfelmus isst', ZU_LANG]] },
    zutaten: [
      { z: 'Mehl', m: '200 g', e: '🌾' }, { z: 'Eier', m: '2', e: '🥚' }, { z: 'Milch', m: '300 ml', e: '🥛' },
      { z: 'Salz', m: '1 Prise', e: '🧂' }, { z: 'Butter', m: '1 Esslöffel', e: '🧈' },
    ],
    falscheZutaten: [{ z: 'Gurke', e: '🥒' }, { z: 'Fischstäbchen', e: '🐟' }, { z: 'Popcorn', e: '🍿' }],
    mengen: [
      { z: 'Mehl', r: '200 g', f: ['200 Meter', '200 Liter'], e: 'Mehl wiegt man mit der Waage in Gramm (g).' },
      { z: 'Milch', r: '300 ml', f: ['300 Stück', '300 Kilometer'], e: 'Flüssiges misst man in Millilitern (ml).' },
    ],
    geraete: [{ z: 'Schüssel', e: '🥣' }, { z: 'Schneebesen', e: '🥄' }, { z: 'Pfanne', e: '🍳' }, { z: 'Pfannenwender', e: '🍴' }],
    falscheGeraete: [{ z: 'Gitarre', e: '🎸' }, { z: 'Taschenlampe', e: '🔦' }, { z: 'Fernseher', e: '📺' }],
    schritte: [
      { stich: 'Mehl, Eier, Milch und Salz in die Schüssel geben', v: 'geben', rest: 'wir Mehl, Eier, Milch und Salz in die Schüssel', f: ['gibst', 'gaben'], nach: [] },
      { stich: 'zu einem Teig verrühren', v: 'verrühren', rest: 'wir alles mit dem Schneebesen zu einem glatten Teig', f: ['verrührst', 'verrührten'], nach: [0] },
      { stich: 'Butter in der Pfanne erhitzen', v: 'erhitzen', rest: 'wir die Butter in der Pfanne', f: ['erhitzt', 'erhitzten'], nach: [] },
      { stich: 'Teig in die Pfanne gießen', v: 'gießen', rest: 'wir etwas Teig in die Pfanne', f: ['gießt', 'gossen'], nach: [1, 2] },
      { stich: 'Pfannkuchen wenden', v: 'wenden', rest: 'wir den Pfannkuchen, wenn er unten goldbraun ist', f: ['wendest', 'wendeten'], nach: [3] },
      { stich: 'auf einen Teller legen', v: 'legen', rest: 'wir den fertigen Pfannkuchen auf einen Teller', f: ['legst', 'legten'], nach: [4] },
    ],
    schluss: { r: 'Guten Appetit! Mit Apfelmus schmecken die Pfannkuchen besonders gut.', f: [['Plötzlich klingelte das Telefon.', ERZAEHLUNG], ['Ende.', KEIN_SATZ]] },
    tipp: 'Am Herd lassen wir uns von einem Erwachsenen helfen.',
  },
  {
    id: 'muffins', thema: 'Schoko-Muffins', emoji: '🧁', art: 'Backrezept',
    titel: { r: 'Saftige Schoko-Muffins', f: [['Mein neues Fahrrad', PASST_NICHT], ['Muffins sind toll und ich backe sie gerne mit Mama am Sonntag', ZU_LANG]] },
    zutaten: [
      { z: 'Mehl', m: '150 g', e: '🌾' }, { z: 'Zucker', m: '100 g', e: '🍬' }, { z: 'Eier', m: '2', e: '🥚' },
      { z: 'Butter', m: '100 g', e: '🧈' }, { z: 'Kakao', m: '2 Esslöffel', e: '🍫' }, { z: 'Backpulver', m: '1 Päckchen', e: '📦' },
    ],
    falscheZutaten: [{ z: 'Senf', e: '🌭' }, { z: 'Spinat', e: '🥬' }, { z: 'Fischstäbchen', e: '🐟' }],
    mengen: [
      { z: 'Zucker', r: '100 g', f: ['100 Meter', '100 Stunden'], e: 'Zucker wiegt man in Gramm (g).' },
      { z: 'Backpulver', r: '1 Päckchen', f: ['1 Eimer', '1 Kilometer'], e: 'Backpulver gibt es in kleinen Päckchen.' },
    ],
    geraete: [{ z: 'Schüssel', e: '🥣' }, { z: 'Rührgerät', e: '🌀' }, { z: 'Muffinform', e: '🧁' }, { z: 'Backofen', e: '🔥' }],
    falscheGeraete: [{ z: 'Hammer', e: '🔨' }, { z: 'Fußball', e: '⚽' }, { z: 'Kamm', e: '💇' }],
    schritte: [
      { stich: 'Backofen vorheizen', v: 'heizen', rest: 'wir den Backofen auf 180 Grad vor', f: ['heizt', 'heizten'], nach: [] },
      { stich: 'Butter, Zucker und Eier verrühren', v: 'verrühren', rest: 'wir Butter, Zucker und Eier in der Schüssel', f: ['verrührst', 'verrührten'], nach: [] },
      { stich: 'Mehl, Kakao und Backpulver dazugeben', v: 'geben', rest: 'wir Mehl, Kakao und Backpulver dazu', f: ['gibst', 'gaben'], nach: [1] },
      { stich: 'Teig in die Muffinform füllen', v: 'füllen', rest: 'wir den Teig in die Muffinform', f: ['füllst', 'füllten'], nach: [2] },
      { stich: '20 Minuten backen', v: 'backen', rest: 'wir die Muffins 20 Minuten im Ofen', f: ['backst', 'backten'], nach: [0, 3] },
    ],
    schluss: { r: 'Wir lassen die Muffins kurz abkühlen. Guten Appetit!', f: [['Am nächsten Tag war Schule.', ERZAEHLUNG], ['Ende.', KEIN_SATZ]] },
    tipp: 'Mit Puderzucker sehen die Muffins hübsch aus.',
  },
  {
    id: 'pizzatoast', thema: 'Pizza-Toast', emoji: '🍕', art: 'Backrezept',
    titel: { r: 'Knuspriger Pizza-Toast', f: [['Ein Tag im Schwimmbad', PASST_NICHT], ['Toast mit Tomatensoße und Käse, der im Ofen ganz heiß und knusprig wird', ZU_LANG]] },
    zutaten: [
      { z: 'Toastbrot', m: '4 Scheiben', e: '🍞' }, { z: 'Tomatensoße', m: '4 Esslöffel', e: '🍅' }, { z: 'Schinken', m: '4 Scheiben', e: '🥓' },
      { z: 'Mais', m: '2 Esslöffel', e: '🌽' }, { z: 'Käse', m: '100 g', e: '🧀' },
    ],
    falscheZutaten: [{ z: 'Schokolade', e: '🍫' }, { z: 'Gummibärchen', e: '🐻' }, { z: 'Vanilleeis', e: '🍨' }],
    mengen: [
      { z: 'Toastbrot', r: '4 Scheiben', f: ['4 Eimer', '4 Stunden'], e: 'Brot schneidet man in Scheiben.' },
      { z: 'Käse', r: '100 g', f: ['100 Liter', '100 Meter'], e: 'Käse wiegt man in Gramm (g).' },
    ],
    geraete: [{ z: 'Backblech', e: '⬛' }, { z: 'Backpapier', e: '📃' }, { z: 'Löffel', e: '🥄' }, { z: 'Backofen', e: '🔥' }],
    falscheGeraete: [{ z: 'Schlitten', e: '🛷' }, { z: 'Hammer', e: '🔨' }, { z: 'Gießkanne', e: '🌻' }],
    schritte: [
      { stich: 'Backofen vorheizen', v: 'heizen', rest: 'wir den Backofen auf 200 Grad vor', f: ['heizt', 'heizten'], nach: [] },
      { stich: 'Toast auf das Blech legen', v: 'legen', rest: 'wir die Toastscheiben auf das Backblech', f: ['legst', 'legten'], nach: [] },
      { stich: 'Tomatensoße daraufstreichen', v: 'streichen', rest: 'wir Tomatensoße auf jede Scheibe', f: ['streichst', 'strichen'], nach: [1] },
      { stich: 'mit Schinken und Mais belegen', v: 'belegen', rest: 'wir den Toast mit Schinken und Mais', f: ['belegst', 'belegten'], nach: [2] },
      { stich: 'Käse darüberstreuen', v: 'streuen', rest: 'wir den Käse darüber', f: ['streust', 'streuten'], nach: [3] },
      { stich: '10 Minuten backen', v: 'backen', rest: 'wir die Toasts 10 Minuten im Ofen', f: ['backst', 'backten'], nach: [0, 4] },
    ],
    schluss: { r: 'Vorsicht, heiß! Jetzt lassen wir es uns schmecken!', f: [['Dann haben wir Fußball gespielt.', ERZAEHLUNG], ['Ende.', KEIN_SATZ]] },
    tipp: 'Statt Schinken können wir auch Paprika nehmen.',
  },
  {
    id: 'kraeuterquark', thema: 'Kräuterquark', emoji: '🌿', art: 'Kochrezept',
    titel: { r: 'Frischer Kräuterquark', f: [['Meine Katze Mimi', PASST_NICHT], ['Ein Quark mit grünen Kräutern, den man mit Gemüse und Kartoffeln essen kann', ZU_LANG]] },
    zutaten: [
      { z: 'Quark', m: '250 g', e: '🥣' }, { z: 'Milch', m: '3 Esslöffel', e: '🥛' }, { z: 'Schnittlauch', m: '1 Bund', e: '🌿' },
      { z: 'Salz', m: '1 Prise', e: '🧂' }, { z: 'Möhren', m: '2', e: '🥕' }, { z: 'Gurke', m: '1', e: '🥒' },
    ],
    falscheZutaten: [{ z: 'Bonbons', e: '🍬' }, { z: 'Kekse', e: '🍪' }, { z: 'Erdbeermarmelade', e: '🍓' }],
    mengen: [
      { z: 'Schnittlauch', r: '1 Bund', f: ['1 Liter', '1 Meter'], e: 'Kräuter kauft man im Bund.' },
      { z: 'Quark', r: '250 g', f: ['250 Stück', '250 Kilometer'], e: 'Quark wiegt man in Gramm (g).' },
    ],
    geraete: [{ z: 'Schüssel', e: '🥣' }, { z: 'Löffel', e: '🥄' }, { z: 'Messer', e: '🔪' }, { z: 'Schneidebrett', e: '🟫' }],
    falscheGeraete: [{ z: 'Schlitten', e: '🛷' }, { z: 'Fußball', e: '⚽' }, { z: 'Föhn', e: '💨' }],
    schritte: [
      { stich: 'Quark und Milch in die Schüssel geben', v: 'geben', rest: 'wir den Quark und die Milch in die Schüssel', f: ['gibst', 'gaben'], nach: [] },
      { stich: 'glatt rühren', v: 'rühren', rest: 'wir alles glatt', f: ['rührst', 'rührten'], nach: [0] },
      { stich: 'Schnittlauch klein hacken', v: 'hacken', rest: 'wir den Schnittlauch klein', f: ['hackst', 'hackten'], nach: [] },
      { stich: 'Schnittlauch und Salz untermischen', v: 'mischen', rest: 'wir den Schnittlauch und das Salz unter den Quark', f: ['mischst', 'mischten'], nach: [1, 2] },
      { stich: 'Gemüse in Stifte schneiden', v: 'schneiden', rest: 'wir die Möhren und die Gurke in Stifte', f: ['schneidest', 'schnitten'], nach: [] },
    ],
    schluss: { r: 'Jetzt können wir das Gemüse in den Quark dippen. Guten Appetit!', f: [['Danach waren wir alle sehr müde.', ERZAEHLUNG], ['Ende.', KEIN_SATZ]] },
    tipp: 'Der Quark schmeckt auch zu Kartoffeln.',
  },
  {
    id: 'milchshake', thema: 'Bananen-Milchshake', emoji: '🍌', art: 'Kochrezept',
    titel: { r: 'Cremiger Bananen-Milchshake', f: [['Mein Geburtstag', PASST_NICHT], ['Ein Getränk aus Bananen und Milch, das man im Sommer gerne trinkt', ZU_LANG]] },
    zutaten: [
      { z: 'Bananen', m: '2', e: '🍌' }, { z: 'Milch', m: '400 ml', e: '🥛' }, { z: 'Vanilleeis', m: '2 Kugeln', e: '🍨' },
      { z: 'Honig', m: '1 Teelöffel', e: '🍯' },
    ],
    falscheZutaten: [{ z: 'Zwiebel', e: '🧅' }, { z: 'Würstchen', e: '🌭' }, { z: 'Pommes', e: '🍟' }],
    mengen: [
      { z: 'Milch', r: '400 ml', f: ['400 Meter', '400 Stück'], e: 'Flüssiges misst man in Millilitern (ml).' },
      { z: 'Vanilleeis', r: '2 Kugeln', f: ['2 Eimer', '2 Kilometer'], e: 'Eis gibt man in Kugeln dazu.' },
    ],
    geraete: [{ z: 'Messer', e: '🔪' }, { z: 'Mixer', e: '🌀' }, { z: 'Gläser', e: '🥛' }, { z: 'Strohhalme', e: '🥤' }],
    falscheGeraete: [{ z: 'Bratpfanne', e: '🍳' }, { z: 'Regenschirm', e: '☂️' }, { z: 'Hammer', e: '🔨' }],
    schritte: [
      { stich: 'Bananen schälen', v: 'schälen', rest: 'wir die Bananen', f: ['schälst', 'schälten'] },
      { stich: 'in Stücke schneiden', v: 'schneiden', rest: 'wir die Bananen in Stücke', f: ['schneidest', 'schnitten'] },
      { stich: 'alles in den Mixer geben', v: 'geben', rest: 'wir die Bananen, die Milch, das Eis und den Honig in den Mixer', f: ['gibst', 'gaben'] },
      { stich: 'kräftig mixen', v: 'mixen', rest: 'wir alles, bis es schön schaumig ist', f: ['mixt', 'mixten'] },
      { stich: 'in Gläser füllen', v: 'füllen', rest: 'wir den Milchshake in Gläser', f: ['füllst', 'füllten'] },
    ],
    schluss: { r: 'Wir stecken einen Strohhalm hinein. Jetzt lassen wir es uns schmecken!', f: [['Und dann ging die Sonne unter.', ERZAEHLUNG], ['Ende.', KEIN_SATZ]] },
    tipp: 'Im Sommer können wir Eiswürfel dazugeben.',
  },
  {
    id: 'waffeln', thema: 'Waffeln', emoji: '🧇', art: 'Backrezept',
    titel: { r: 'Goldene Waffeln', f: [['Der Ausflug zum Bauernhof', PASST_NICHT], ['Waffeln mit Puderzucker, Kirschen und Sahne für die ganze Familie am Nachmittag', ZU_LANG]] },
    zutaten: [
      { z: 'Butter', m: '125 g', e: '🧈' }, { z: 'Zucker', m: '100 g', e: '🍬' }, { z: 'Eier', m: '3', e: '🥚' },
      { z: 'Mehl', m: '250 g', e: '🌾' }, { z: 'Milch', m: '200 ml', e: '🥛' },
    ],
    falscheZutaten: [{ z: 'Pommes', e: '🍟' }, { z: 'Gurke', e: '🥒' }, { z: 'Fischstäbchen', e: '🐟' }],
    mengen: [
      { z: 'Eier', r: '3', f: ['3 Liter', '3 Meter'], e: 'Eier zählt man einfach: 3 Eier.' },
      { z: 'Butter', r: '125 g', f: ['125 Liter', '125 Meter'], e: 'Butter wiegt man in Gramm (g).' },
    ],
    geraete: [{ z: 'Schüssel', e: '🥣' }, { z: 'Rührgerät', e: '🌀' }, { z: 'Waffeleisen', e: '🔥' }, { z: 'Kelle', e: '🥄' }],
    falscheGeraete: [{ z: 'Sandschaufel', e: '🏖️' }, { z: 'Fußball', e: '⚽' }, { z: 'Gitarre', e: '🎸' }],
    schritte: [
      { stich: 'Butter und Zucker schaumig rühren', v: 'rühren', rest: 'wir die Butter und den Zucker schaumig', f: ['rührst', 'rührten'], nach: [] },
      { stich: 'Eier dazugeben', v: 'geben', rest: 'wir nacheinander die Eier dazu', f: ['gibst', 'gaben'], nach: [0] },
      { stich: 'Mehl und Milch untermischen', v: 'mischen', rest: 'wir das Mehl und die Milch unter den Teig', f: ['mischst', 'mischten'], nach: [1] },
      { stich: 'Waffeleisen vorheizen', v: 'heizen', rest: 'wir das Waffeleisen vor', f: ['heizt', 'heizten'], nach: [] },
      { stich: 'Waffeln goldbraun backen', v: 'backen', rest: 'wir die Waffeln nacheinander goldbraun', f: ['backst', 'backten'], nach: [2, 3] },
    ],
    schluss: { r: 'Mit Puderzucker schmecken die Waffeln super. Guten Appetit!', f: [['Zum Glück war der Hund wieder da.', ERZAEHLUNG], ['Ende.', KEIN_SATZ]] },
    tipp: 'Wir bitten einen Erwachsenen, uns am Waffeleisen zu helfen.',
  },
  {
    id: 'spaghetti', thema: 'Spaghetti mit Tomatensoße', emoji: '🍝', art: 'Kochrezept',
    titel: { r: 'Spaghetti mit Tomatensoße', f: [['Mein Lieblingstier', PASST_NICHT], ['Lange Nudeln mit roter Soße, die alle Kinder in meiner Klasse gerne mögen', ZU_LANG]] },
    zutaten: [
      { z: 'Spaghetti', m: '250 g', e: '🍝' }, { z: 'Tomaten', m: '1 Dose', e: '🥫' }, { z: 'Zwiebel', m: '1', e: '🧅' },
      { z: 'Öl', m: '1 Esslöffel', e: '💧' }, { z: 'Salz', m: '1 Prise', e: '🧂' }, { z: 'Käse', m: '2 Esslöffel', e: '🧀' },
    ],
    falscheZutaten: [{ z: 'Schokolade', e: '🍫' }, { z: 'Gummibärchen', e: '🐻' }, { z: 'Bananen', e: '🍌' }],
    mengen: [
      { z: 'Tomaten', r: '1 Dose', f: ['1 Meter', '1 Stunde'], e: 'Gehackte Tomaten gibt es in der Dose.' },
      { z: 'Spaghetti', r: '250 g', f: ['250 Liter', '250 Kilometer'], e: 'Nudeln wiegt man in Gramm (g).' },
    ],
    geraete: [{ z: 'Topf', e: '🍲' }, { z: 'Pfanne', e: '🍳' }, { z: 'Sieb', e: '🥣' }, { z: 'Kochlöffel', e: '🥄' }],
    falscheGeraete: [{ z: 'Hammer', e: '🔨' }, { z: 'Regenschirm', e: '☂️' }, { z: 'Gitarre', e: '🎸' }],
    schritte: [
      { stich: 'Wasser mit Salz kochen', v: 'kochen', rest: 'wir Wasser mit etwas Salz in einem großen Topf', f: ['kochst', 'kochten'], nach: [] },
      { stich: 'Spaghetti ins Wasser geben', v: 'geben', rest: 'wir die Spaghetti ins Wasser und kochen sie 10 Minuten', f: ['gibst', 'gaben'], nach: [0] },
      { stich: 'Zwiebel in Öl anbraten', v: 'braten', rest: 'wir die klein geschnittene Zwiebel in Öl an', f: ['brätst', 'brieten'], nach: [] },
      { stich: 'Tomaten dazugießen', v: 'gießen', rest: 'wir die Tomaten dazu und lassen die Soße köcheln', f: ['gießt', 'gossen'], nach: [2] },
      { stich: 'Spaghetti abgießen', v: 'schütten', rest: 'wir die Spaghetti in das Sieb', f: ['schüttest', 'schütteten'], nach: [1] },
      { stich: 'mit Soße und Käse anrichten', v: 'verteilen', rest: 'wir Nudeln und Soße auf die Teller und streuen Käse darüber', f: ['verteilst', 'verteilten'], nach: [3, 4] },
    ],
    schluss: { r: 'Guten Appetit! Dazu passt ein frischer Salat.', f: [['Danach sind wir nach Hause gefahren.', ERZAEHLUNG], ['Ende.', KEIN_SATZ]] },
    tipp: 'Beim heißen Wasser lassen wir uns von einem Erwachsenen helfen.',
  },
];
