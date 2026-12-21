# Spürnase auf Weltreise

Detektivspiel für die 3. Klasse (Erdkunde): Die Langfinger-Bande hat etwas gestohlen. Die Kinder folgen der Spur
durch 5 Länder, sammeln Hinweise und schnappen den Dieb mit einem Haftbefehl. Eigene Idee mit eigener Geschichte,
eigenen Figuren und eigenem Aussehen – nach dem Spielprinzip klassischer Detektiv-Lernspiele („Wo ist der Dieb?“).

## Inhalt

- **34 Länder** auf allen Kontinenten, je mit Stadt, Sehenswürdigkeit, Essen, Fahne, Sprache, oft einem Tier und
  einem kurzen Satz zum Lernen (`daten.js`).
- **Ein Fall:** In der ersten Stadt wurde etwas gestohlen. In jeder Stadt gibt es drei Orte (Museum, Markt, Hafen …).
  Zwei Leute geben einen Hinweis auf das **nächste Land** (Sehenswürdigkeit, Essen, Tier, Fahne, Sprache, Stadt
  oder Kontinent), einer einen Hinweis auf den **Dieb** (Kopf, Hobby, Fahrzeug).
- **Fliegen:** Aus vier Ländern (Fahne und Name) das richtige wählen. Die anderen drei passen auf keinen der Hinweise.
  Falsches Land: Niemand hat etwas gesehen, ein Knopf fliegt zurück.
- **Akte:** Die Merkmale aus den Hinweisen auswählen, bis nur noch eine der 8 Personen der Bande passt, dann den
  Haftbefehl ausstellen.
- **Im 5. Land** haben zwei Leute den Dieb gesehen, am dritten Ort versteckt er sich. Mit dem richtigen Haftbefehl
  wird er geschnappt. Ohne Haftbefehl gibt es einen Hinweis auf die Akte, mit einem falschen einen neuen Versuch.
- **Rang** nach gelösten Fällen: Junior-Spürnase, Spürnase, Meister-Spürnase, Super-Spürnase, Welt-Detektiv.

## Steuerung

- Tippen oder klicken: Orte, ✈️ Fliegen, 📁 Akte, Länder und Merkmale.
- Tastatur: 1–3 = Orte, F = fliegen, A = Akte, Tab/Enter, P/Esc = Pause, M = Ton.
- Handy hoch: Bedienfeld unten. Handy quer, Tablet und Computer: Bedienfeld rechts. Die Stadt rückt dabei in die
  freie Mitte der Karte.

## Highscore

Fehlversuche = falsche Flüge + falsche Haftbefehle, weniger ist besser. Bei Gleichstand zählt die kürzere Zeit.
Es gibt kein Zeitlimit.

## Spielstand

`saveKey` `spuernase_weltreise_v1`: Anzahl der gelösten Fälle (für den Rang), pro Spieler in der Datenbank.

## Besonderheiten

- 3D-Weltkarte mit Three.js (`szene.js`): dieselben Ländergrenzen wie „Flug über die Welt“
  (`../shared/welt/geo.js`, Natural Earth, gemeinfrei), Berge, Wolken und Wellen. Flugzeug und Flugspur zwischen den
  Städten, Stecknadeln mit Fahnen. Flüge über die Datumsgrenze nehmen den kurzen Weg.
- Fahnen aus `../shared/vendor/flag-icons-7.9.0/`.
- Ladegröße: rund 0,8 MB (Three.js und Weltkarte).
- Test-Zugang `window.SPIEL` für `tools/spieltests/spuernase-weltreise.js`.
