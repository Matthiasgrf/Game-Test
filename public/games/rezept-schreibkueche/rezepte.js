/* Rezept-Schreibküche – die Themen (Rezepte) für den Aufsatz „Ein Rezept schreiben“ (Deutsch, 3. Klasse).

   Aufbau eines Rezepts, so wie es die Kinder im Heft schreiben:
     Überschrift · Zutaten (mit Mengen) · Geräte („Das brauchst du“) · Zubereitung in Schritten
     (Satzanfänge wie „Zuerst, Dann, Danach …“, Gegenwart, du-Form) · Schlusssatz · eigener Tipp

   Felder je Rezept:
     id, thema, emoji, art ('Kochrezept' | 'Backrezept')
     titel:   { r: richtige Überschrift, f: [[falsche Überschrift, warum sie nicht passt], …] }
     zutaten: [{ z: Name auf dem Knopf, m: Menge im Rezept, e: Emoji }]  (alle gehören ins Rezept)
     falscheZutaten: [{ z, e }]                                       (passen nicht – witzig, aber freundlich)
     mengen:  [{ z: Name der Zutat (wie in zutaten), r: richtige Menge, f: [2 unsinnige Mengen], e: Erklärung }]
     geraete, falscheGeraete: [{ z, e }]
     schritte: [{ stich: Stichwort für den Schreibplan, v: Verb in der du-Form, rest: Rest des Satzes,
                  f: [Grundform, Vergangenheit], nach: [Schritte, die vorher fertig sein müssen] }]
              Der Satz lautet: „<Satzanfang> <v> <rest>.“ – fehlt „nach“, muss der Schritt davor fertig sein.
     schluss: { r: guter Schlusssatz, f: [[falscher Schluss, warum], …] }
     tipp:    Beispiel für den eigenen Tipp */

export const SATZANFAENGE = {
  anfang: ['Zuerst'],
  mitte: ['Dann', 'Danach', 'Anschließend', 'Nun'],
  ende: ['Zum Schluss'],
};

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
      { stich: 'Obst waschen', v: 'wäschst', rest: 'du das Obst gründlich', f: ['waschen', 'wusch'] },
      { stich: 'Obst klein schneiden', v: 'schneidest', rest: 'du das Obst in kleine Stücke', f: ['schneiden', 'schnitt'] },
      { stich: 'Stücke in die Schüssel geben', v: 'gibst', rest: 'du die Stücke in die Schüssel', f: ['geben', 'gab'] },
      { stich: 'Joghurt darübergießen', v: 'gießt', rest: 'du den Joghurt darüber', f: ['gießen', 'goss'] },
      { stich: 'alles umrühren', v: 'rührst', rest: 'du alles vorsichtig um', f: ['umrühren', 'rührte'] },
    ],
    schluss: { r: 'Guten Appetit! Frisch schmeckt der Obstsalat am besten.', f: [['Und dann bin ich ins Bett gegangen.', ERZAEHLUNG], ['Ende.', KEIN_SATZ]] },
    tipp: 'Du kannst auch Nüsse darüberstreuen.',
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
      { stich: 'Mehl, Eier, Milch und Salz in die Schüssel geben', v: 'gibst', rest: 'du Mehl, Eier, Milch und Salz in die Schüssel', f: ['geben', 'gab'], nach: [] },
      { stich: 'zu einem Teig verrühren', v: 'verrührst', rest: 'du alles mit dem Schneebesen zu einem glatten Teig', f: ['verrühren', 'verrührte'], nach: [0] },
      { stich: 'Butter in der Pfanne erhitzen', v: 'erhitzt', rest: 'du die Butter in der Pfanne', f: ['erhitzen', 'erhitzte'], nach: [] },
      { stich: 'Teig in die Pfanne gießen', v: 'gießt', rest: 'du etwas Teig in die Pfanne', f: ['gießen', 'goss'], nach: [1, 2] },
      { stich: 'Pfannkuchen wenden', v: 'wendest', rest: 'du den Pfannkuchen, wenn er unten goldbraun ist', f: ['wenden', 'wendete'], nach: [3] },
      { stich: 'auf einen Teller legen', v: 'legst', rest: 'du den fertigen Pfannkuchen auf einen Teller', f: ['legen', 'legte'], nach: [4] },
    ],
    schluss: { r: 'Guten Appetit! Mit Apfelmus schmecken die Pfannkuchen besonders gut.', f: [['Plötzlich klingelte das Telefon.', ERZAEHLUNG], ['Ende.', KEIN_SATZ]] },
    tipp: 'Lass dir am Herd von einem Erwachsenen helfen.',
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
      { stich: 'Backofen vorheizen', v: 'heizt', rest: 'du den Backofen auf 180 Grad vor', f: ['vorheizen', 'heizte'], nach: [] },
      { stich: 'Butter, Zucker und Eier verrühren', v: 'verrührst', rest: 'du Butter, Zucker und Eier in der Schüssel', f: ['verrühren', 'verrührte'], nach: [] },
      { stich: 'Mehl, Kakao und Backpulver dazugeben', v: 'gibst', rest: 'du Mehl, Kakao und Backpulver dazu', f: ['dazugeben', 'gab'], nach: [1] },
      { stich: 'Teig in die Muffinform füllen', v: 'füllst', rest: 'du den Teig in die Muffinform', f: ['füllen', 'füllte'], nach: [2] },
      { stich: '20 Minuten backen', v: 'backst', rest: 'du die Muffins 20 Minuten im Ofen', f: ['backen', 'backte'], nach: [0, 3] },
    ],
    schluss: { r: 'Lass die Muffins kurz abkühlen. Guten Appetit!', f: [['Am nächsten Tag war Schule.', ERZAEHLUNG], ['Ende.', KEIN_SATZ]] },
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
      { stich: 'Backofen vorheizen', v: 'heizt', rest: 'du den Backofen auf 200 Grad vor', f: ['vorheizen', 'heizte'], nach: [] },
      { stich: 'Toast auf das Blech legen', v: 'legst', rest: 'du die Toastscheiben auf das Backblech', f: ['legen', 'legte'], nach: [] },
      { stich: 'Tomatensoße daraufstreichen', v: 'streichst', rest: 'du Tomatensoße auf jede Scheibe', f: ['streichen', 'strich'], nach: [1] },
      { stich: 'mit Schinken und Mais belegen', v: 'belegst', rest: 'du den Toast mit Schinken und Mais', f: ['belegen', 'belegte'], nach: [2] },
      { stich: 'Käse darüberstreuen', v: 'streust', rest: 'du den Käse darüber', f: ['streuen', 'streute'], nach: [3] },
      { stich: '10 Minuten backen', v: 'backst', rest: 'du die Toasts 10 Minuten im Ofen', f: ['backen', 'backte'], nach: [0, 4] },
    ],
    schluss: { r: 'Vorsicht, heiß! Lass es dir schmecken!', f: [['Dann haben wir Fußball gespielt.', ERZAEHLUNG], ['Ende.', KEIN_SATZ]] },
    tipp: 'Statt Schinken kannst du auch Paprika nehmen.',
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
      { stich: 'Quark und Milch in die Schüssel geben', v: 'gibst', rest: 'du den Quark und die Milch in die Schüssel', f: ['geben', 'gab'], nach: [] },
      { stich: 'glatt rühren', v: 'rührst', rest: 'du alles glatt', f: ['rühren', 'rührte'], nach: [0] },
      { stich: 'Schnittlauch klein hacken', v: 'hackst', rest: 'du den Schnittlauch klein', f: ['hacken', 'hackte'], nach: [] },
      { stich: 'Schnittlauch und Salz untermischen', v: 'mischst', rest: 'du den Schnittlauch und das Salz unter den Quark', f: ['mischen', 'mischte'], nach: [1, 2] },
      { stich: 'Gemüse in Stifte schneiden', v: 'schneidest', rest: 'du die Möhren und die Gurke in Stifte', f: ['schneiden', 'schnitt'], nach: [] },
    ],
    schluss: { r: 'Jetzt kannst du das Gemüse in den Quark dippen. Guten Appetit!', f: [['Danach waren wir alle sehr müde.', ERZAEHLUNG], ['Ende.', KEIN_SATZ]] },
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
      { stich: 'Bananen schälen', v: 'schälst', rest: 'du die Bananen', f: ['schälen', 'schälte'] },
      { stich: 'in Stücke schneiden', v: 'schneidest', rest: 'du die Bananen in Stücke', f: ['schneiden', 'schnitt'] },
      { stich: 'alles in den Mixer geben', v: 'gibst', rest: 'du die Bananen, die Milch, das Eis und den Honig in den Mixer', f: ['geben', 'gab'] },
      { stich: 'kräftig mixen', v: 'mixt', rest: 'du alles, bis es schön schaumig ist', f: ['mixen', 'mixte'] },
      { stich: 'in Gläser füllen', v: 'füllst', rest: 'du den Milchshake in Gläser', f: ['füllen', 'füllte'] },
    ],
    schluss: { r: 'Steck einen Strohhalm hinein. Lass es dir schmecken!', f: [['Und dann ging die Sonne unter.', ERZAEHLUNG], ['Ende.', KEIN_SATZ]] },
    tipp: 'Im Sommer kannst du Eiswürfel dazugeben.',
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
      { stich: 'Butter und Zucker schaumig rühren', v: 'rührst', rest: 'du die Butter und den Zucker schaumig', f: ['rühren', 'rührte'], nach: [] },
      { stich: 'Eier dazugeben', v: 'gibst', rest: 'du nacheinander die Eier dazu', f: ['dazugeben', 'gab'], nach: [0] },
      { stich: 'Mehl und Milch untermischen', v: 'mischst', rest: 'du das Mehl und die Milch unter den Teig', f: ['mischen', 'mischte'], nach: [1] },
      { stich: 'Waffeleisen vorheizen', v: 'heizt', rest: 'du das Waffeleisen vor', f: ['vorheizen', 'heizte'], nach: [] },
      { stich: 'Waffeln goldbraun backen', v: 'backst', rest: 'du die Waffeln nacheinander goldbraun', f: ['backen', 'backte'], nach: [2, 3] },
    ],
    schluss: { r: 'Mit Puderzucker schmecken die Waffeln super. Guten Appetit!', f: [['Zum Glück war der Hund wieder da.', ERZAEHLUNG], ['Ende.', KEIN_SATZ]] },
    tipp: 'Bitte einen Erwachsenen, dir am Waffeleisen zu helfen.',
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
      { stich: 'Wasser mit Salz kochen', v: 'kochst', rest: 'du Wasser mit etwas Salz in einem großen Topf', f: ['kochen', 'kochte'], nach: [] },
      { stich: 'Spaghetti ins Wasser geben', v: 'gibst', rest: 'du die Spaghetti ins Wasser und kochst sie 10 Minuten', f: ['geben', 'gab'], nach: [0] },
      { stich: 'Zwiebel in Öl anbraten', v: 'brätst', rest: 'du die klein geschnittene Zwiebel in Öl an', f: ['anbraten', 'briet'], nach: [] },
      { stich: 'Tomaten dazugießen', v: 'gießt', rest: 'du die Tomaten dazu und lässt die Soße köcheln', f: ['gießen', 'goss'], nach: [2] },
      { stich: 'Spaghetti abgießen', v: 'schüttest', rest: 'du die Spaghetti in das Sieb', f: ['schütten', 'schüttete'], nach: [1] },
      { stich: 'mit Soße und Käse anrichten', v: 'verteilst', rest: 'du Nudeln und Soße auf die Teller und streust Käse darüber', f: ['verteilen', 'verteilte'], nach: [3, 4] },
    ],
    schluss: { r: 'Guten Appetit! Dazu passt ein frischer Salat.', f: [['Danach sind wir nach Hause gefahren.', ERZAEHLUNG], ['Ende.', KEIN_SATZ]] },
    tipp: 'Lass dir beim heißen Wasser von einem Erwachsenen helfen.',
  },
];
