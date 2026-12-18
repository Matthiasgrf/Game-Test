# Klangreise

Klasse 3c ab 8 Jahren. Sammle zwölf Sterne mit Nola. Übe Notenteile, Notenwerte, Zählzeiten, Carl Orff und seine Instrumente.

Steuerung: Computer: Pfeiltasten (P = Pause, M = Ton) · Tablet/Handy: Knöpfe unten oder auf das Ziel tippen.
Antworten durch Tippen oder Tab und Eingabe. „Takt hören“ schaltet den Ton ein.

Ausrichtung: any (wie in games.json; „any“ = hoch und quer).

Highscore: Punkte = Fehlversuche (weniger ist besser), bei Gleichstand die kürzere Zeit.

Aufbau: `index.html` (Gerüst und Fenster), `game.js` (Spiellogik), `assets/` (Bilder als WebP/JPEG, Töne als MP3).
Leiste, Pause, Ton, Vollbild, Drehen-Hinweis und Speicher kommen aus `../shared/kit/` (docs/GAME_STANDARD.md).

Hinweise:
- Aufgaben nach den Musikblättern der 3c. Eigene SVG- und Canvas-Grafiken, synthetische Töne. Die Runde ist ohne Ton und ohne Zeitlimit lösbar.

Durchspiel-Test: `node tools/spieltest.js klangreise`

## Üben ohne Bestenliste

Im Startmenü eine Runde auswählen. Die beiden Bildrunden enthalten alle 13 bzw. 7 Instrumente der Orff-Blätter. Zwei weitere Runden behandeln jeweils alle acht Beispiele des Schlaginstrumente-Blatts (Anspielart und Material des gezeigten Modells). Zehn Fragen behandeln Carl Orffs Leben, Werke und Musikpädagogik. Die Zeichnungen in instrumente.js sind eigene SVGs. Nach jeder Runde führt „Runde wählen“ zurück zur Auswahl. Nur der bisherige Musikmix zählt für die Bestenliste.
