# Känguru-Training

3.–4. Klasse. Training für den Mathematik-Wettbewerb „Känguru der Mathematik“ (nächster Termin: Donnerstag,
8. April 2027). Das Spiel benutzt die echten Aufgaben der Klassenstufen 3 und 4 aus den Jahren 2010 bis 2026.
Ein Känguru hüpft auf einem Pfad durchs Outback von Aufgabe zu Aufgabe – grüne Steine sind 3-Punkte-Aufgaben,
orange 4-Punkte-Aufgaben und rote 5-Punkte-Aufgaben.

Zwei Arten zu spielen:
- **🎯 Training** – 12 Aufgaben aus verschiedenen Jahren (je 4 mit 3, 4 und 5 Punkten). Aufgaben, die das Kind schon
  gesehen hat, kommen erst wieder, wenn alle anderen einer Gruppe dran waren.
- **🏆 Ganzer Wettbewerb** – alle 24 Aufgaben eines Jahres, so wie im echten Wettbewerb (Jahr auswählen).

Punkte wie beim echten Känguru: Start mit so vielen Punkten wie Aufgaben (24 bzw. 12), richtig +3/4/5,
falsch −¼ der Aufgabenpunkte, auslassen 0. Anders als auf dem Papier darf das Kind nach einer falschen Antwort
weiter probieren (es zählt nur die erste Antwort) oder sich die Lösung zeigen lassen. Der „Kängurusprung“ zählt
die Aufgaben, die hintereinander richtig waren (wie beim T-Shirt-Preis im Wettbewerb). Am Ende zeigt ein
Antwortbogen jede Aufgabe; ein Tipp darauf öffnet sie noch einmal mit Lösung. Kein Zeitdruck.

Steuerung: Antwort A–E antippen bzw. anklicken oder die Tasten A–E drücken (P = Pause, M = Ton).
🔍 bzw. ein Tipp auf das Bild zeigt die Aufgabe doppelt so groß (verschiebbar). Auf dem Handy ist die Aufgabe
quer gehalten am besten lesbar, das Spiel gibt dazu einen Hinweis.

Ausrichtung: any (hoch und quer).

Highscore: eigene Bestenliste für „Ganzer Wettbewerb“ und „Training“: Känguru-Punkte (mehr ist besser,
`pointsDecimals: 2`, gespeichert als Hundertstel), bei Gleichstand die kürzere Zeit.

Spielstand pro Spieler (`saveKey` `kaenguru_v1`): welche Aufgaben schon gesehen und welche Jahre ganz gespielt wurden.

Aufbau: `index.html` (Gerüst und Fenster), `game.js` (Spiellogik und Zeichnen der Szene), `aufgaben.js` (Lösungen
und Bildgrößen aller Aufgaben), `assets/aufgaben/<jahr>-<nr>.webp` (384 Aufgabenbilder). Leiste, Pause, Ton,
Vollbild, Drehen-Hinweis und Speicher kommen aus `../shared/kit/` (docs/GAME_STANDARD.md).

Hinweise:
- Quelle der Aufgaben und Lösungen: Mathematikwettbewerb Känguru e. V. (www.mathe-kaenguru.de). Die Aufgaben sind
  urheberrechtlich geschützt und hier nur zum Üben für die eigene Klasse gedacht (Freigabe nur für die Gruppe
  Klasse-3c), nicht zum Weitergeben.
- Die Aufgaben wurden als Bilder aus den Original-Aufgabenblättern ausgeschnitten (180 dpi, verlustfreies WebP mit
  wenigen Farben), damit Text, Zeichnungen und Antworten genau wie im Original aussehen. Alle Bilder sind auf die
  gleiche Schriftgröße skaliert.
- 1998–2009 fehlen, weil die Schrift in diesen Blättern nur als Grafik vorliegt und sich die Aufgaben nicht
  zuverlässig trennen ließen; 2022 fehlt in der Vorlage.
- Ladegröße: Die Bilder zusammen sind etwa 6 MB groß, geladen wird aber immer nur das Bild der aktuellen Aufgabe
  (im Schnitt etwa 17 KB).

Durchspiel-Test: `node tools/spieltest.js kaenguru`
