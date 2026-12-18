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

## Zufallsrunde

„Los geht’s“ und „Nochmal spielen“ mischen jeweils alle 58 Aufgaben aus dem Musikmix, beiden Orff-Blättern, Carl Orffs Leben, Spielweisen und Materialien. Zwölf Aufgaben werden ohne Zurücklegen gezogen. Auch die Antwortmöglichkeiten werden neu gemischt. Jede Runde zählt für die Bestenliste.
