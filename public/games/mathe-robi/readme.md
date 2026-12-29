# Robi in der Zahlenfabrik

Mathe, 3. Klasse. Jump-&-Run-Spiel: Roboter Robi läuft und hüpft durch eine Fabrik und bringt an
10 Stationen die Maschinen wieder zum Laufen. Dazu springt er von unten gegen den Block mit dem
richtigen Ergebnis. Am Ende wartet der Schrott-Roboter als Endgegner mit 3 weiteren Aufgaben.

Themen (am Start wählbar, in drei Gruppen, passend zum Bildungsplan 2016 Baden-Württemberg, Klassen 3/4):
- Rechnen: Einmaleins, Teilen, Plus bis 1000, Minus bis 1000, Zehner-Einmaleins (6 · 70, 420 : 6)
- Zahlen: Doppelt und Hälfte, Nachbarn und Runden (Vorgänger, Nachfolger, auf Zehner und Hunderter runden),
  Zahlenfolgen
- Größen: Größen umwandeln (Längen, Gewichte, Geld, Rauminhalt, Zeit)
- Alles: Bunt gemischt aus allen neun Themen

Die Aufgaben werden bei jedem Spiel neu gewürfelt, die falschen Antworten sind typische Rechenfehler.

Damit niemand die Aufgaben auswendig kennt, gibt es in jedem Thema mehrere Aufgabenformen:
- Mal und Geteilt: normale Aufgaben, Platzhalter (`? · 6 = 42`, `56 : ? = 7`), Sachaufgaben („5 Kisten mit je
  7 Äpfeln“, aufteilen und verteilen), Nachbaraufgaben (`7 · 8 = 56. Und 8 · 8 = ?`), ab Stufe 4 Geteilt mit Rest
  und ab Stufe 5 Mal mit Zahlen bis 19 (`6 · 14`).
- Plus und Minus: ab Stufe 2 auch Platzhalter und kleine Rechengeschichten (Punkte, Zug, Buch, Kino).
- Zehner, Doppelt/Halb, Folgen: mehr Zahlen und Formen (·100 und :100, Sachaufgaben, mehr Schrittweiten).
- Größen: dazu Einkaufen mit Rückgeld, „70 cm + ? cm = 1 m“ und Zeitspannen („Von 8:15 Uhr bis 9:00 Uhr“).
Das Spiel merkt sich pro Thema die letzten 30 Aufgaben (`seen`) und stellt sie so bald nicht wieder.
Lange Aufgaben bekommen im Banner eine kleinere Schrift (Klasse `lang`).

Auch das Level wird bei jedem Spiel neu gewürfelt: Zwischen den Stationen liegen 9 Lauf-Abschnitte,
gezogen aus einem Vorrat von 27 (erst 3 leichte, dann 4 mittlere, dann 2 schwere). Darin gibt es Gruben,
Förderbänder, Rampen zum Hinauflaufen, Treppen-Berge, Aufzüge und fahrende Plattformen (beide orange).
Pro Schwierigkeitsstufe wird ein Abschnitt aus drei neuen Varianten frisch aufgebaut. So wechseln unter anderem
die Anzahl und Höhe der Berge, die Länge der Gipfel, die Breite der Lücken und die Zahl der Trittplattformen.
Beim direkten Neustart beginnt die Strecke mit einem anderen Abschnitt.

Lernen:
- Fünf Stufen pro Thema. Jede richtige Antwort beim ersten Versuch hebt die Schwierigkeit um eine halbe
  Stufe, ein Fehler senkt sie um eine. Stufe 3 ist der Kern-Stoff der 3. Klasse, Stufe 1 und 2 sind leichter,
  4 und 5 schwerer (z. B. 345 + 278, Platzhalter-Aufgaben, Kommaschreibweise bei Geld und Längen).
  Das Spiel merkt sich pro Thema die erreichte Stufe und beginnt das nächste Mal eine darunter.
- Nach einem Fehler erscheint ein Tipp zur Aufgabe, der die Lösung nicht verrät.
- Aufgaben, die nicht beim ersten Versuch klappten, kommen beim Endgegner noch einmal. Außerdem merkt sich
  das Spiel bis zu 6 davon pro Thema und stellt im nächsten Spiel 2 davon wieder (Stationen 2 und 4).
  Wer sie dann gleich löst, hat sie abgehakt.
- Der Gewinn-Bildschirm zeigt die kniffligen Aufgaben mit Lösung und die erreichte Stufe.

Belohnungen:
- Unter **Admin → Verwaltung → Robi in der Zahlenfabrik** kann ein Admin einem Spieler pro Buchung
  1 bis 100.000 Zahnräder schenken. Bei Spielstart und beim Öffnen der Werkstatt wird die Summe
  aus `robi_credits` abgerufen. Der Spielstand merkt sich in `credited`, wie viel davon bereits
  in `bank` eingeflossen ist. Die Gutschrift verändert keine Highscores oder Spielrechte.
- Robis Werkstatt: Die gesammelten Zahnräder kommen nach jedem geschafften Level aufs Konto. Damit kaufen
  die Kinder neue Farben (u. a. 🌈 Regenbogen für 500, 💎 Diamant für 1000, 🌋 Lava für 1500 – glüht und sprüht
  Funken –, 🌌 Galaxie für 2500 – funkelt bunt), Hüte (u. a. 🎓 Doktorhut, ⚔️ Wikingerhelm, 😇 Heiligenschein,
  Raumhelm für 600), Antennen (u. a. 🎈 Luftballon, 🍭 Lutscher, 🪐 Planet mit Mond) und Gesichter (Brillen,
  🧐 Monokel, 🦸 Heldenmaske, Schnurrbart) für Robi (Knopf „🔧 Werkstatt“ auf Start- und Gewinn-Bildschirm).
  In der Werkstatt sind die Teile nach Preis sortiert. Drei weitere Kombinationen mit bewegtem Farbglanz
  lassen sich auch frei mischen. Die Preise gelten pro Teil in Zahnrädern.
  - Polarlicht (3200), Eiskrone (1200) und Eisstern (800)
  - Sonnensturm (4500), Phönixhelm (2200) und Mini-Sonne (1500)
  - Zeitreise (6000), Portalhut (3500) und Atom (2800)
- Animierte Gesichtsteile für Zahnräder. Beim Laservisier (500) wandert ein Lichtpunkt hin und her,
  die DJ-Brille (1000) zeigt bunte Balken und beim Sternblick (2000) funkeln zwei Sterne.
  Die Drachenmaske (3500) schaut sich um und in der Galaxie-Brille (5000) kreisen zwei Spiralgalaxien.
- Superkräfte (Reihe „⭐ Superkräfte“, 500 bis 10 000 Zahnräder): mehrere gleichzeitig, jede an- und ausschaltbar
  (ausgeschaltete stehen im Spielstand unter `off`). An Robi sieht man sie: Federn unter den Füßen, Raketen und
  Flügel auf dem Rücken, Magnet in der Hand, Fahrtwind beim Laufen, Panzer-Schulterplatten.
  - 🦘 Sprungfedern (500): springt 22 % höher – Robi kommt damit auch oben auf die Antwort-Blöcke (ging mit dem
    Doppelsprung schon vorher)
  - ⚡ Turbo-Räder (750): läuft 35 % schneller
  - 🪂 Gleitschirm (1000): Sprung-Knopf in der Luft festhalten → schwebt langsam herab
  - 🧲 Super-Magnet (1200): Zahnrad-Magnet immer an, mit größerer Reichweite
  - 🚀 Raketen-Düsen (1500): Doppelsprung immer an
  - 🛡️ Schild-Generator (2000): Schutzschild zu Beginn und nach jeder gelösten Station
  - 💰 Zahnrad-Verdoppler (3000): jedes Zahnrad zählt doppelt (Anzeige „⚙️ 12 ×2“)
  - 🫧 Rettungs-Blase (5000): Fällt Robi in eine Grube, schwebt er in einer Blase zurück auf den letzten festen
    Boden (kein Band, keine fahrende Plattform) – statt zurück zum Fähnchen
  - 💥 Rempel-Panzer (5000): Gegner, die Robi seitlich berühren, purzeln um und geben ein Zahnrad
  - 💰 Zahnrad-Verdreifacher (7500): jedes Zahnrad zählt dreifach (Anzeige „×3“); sind Verdoppler und Verdreifacher
    an, gilt ×3 (nicht ×6)
  - 🪽 Flügel (10 000): in der Luft beliebig oft springen – Robi fliegt (oben ist die Welt zu Ende, die Tore der
    Stationen reichen bis ganz oben, Aufgaben lassen sich also nicht überfliegen)
  - 🌠 Zahnrad-Regen (10 000): Bei jeder Aufgabe, die beim ersten Versuch klappt, fallen 8 Zahnräder rund um Robi
    vom Himmel und bleiben auf Boden oder Plattformen liegen (über Gruben fallen sie hinunter). Belohnt Nachdenken
    statt Raten.
  Hat Robi Schild, Magnet und Doppelsprung schon durch Superkräfte, gibt der Serien-Bonus stattdessen 5 Extra-Zahnräder.
  Die Superkräfte ändern nichts an der Bestenliste (Fehlversuche), höchstens etwas an der Zeit.
- Serien-Bonus: Drei Aufgaben in Folge beim ersten Versuch richtig geben eine Extra-Kraft, der Reihe nach
  Schutzschild (fängt einen Gegner-Treffer ab), Zahnrad-Magnet und Doppelsprung. Magnet und Doppelsprung
  halten bis zur nächsten gelösten Station, der Schild, bis er gebraucht wird. Die Serie steht oben rechts.
- Farbwelten: Jedes Spiel würfelt eine von vier Welten (Tagschicht, Nachtschicht, Kesselraum, Dach).
- Musik: einfache Melodie im Hintergrund. Der Ton-Knopf hat drei Zustände: 🔊 alles an, 🔉 nur Geräusche, 🔇 aus.

Steuerung: Computer: Pfeiltasten oder A/D zum Laufen, Leertaste (auch Pfeil hoch oder W) zum Springen ·
Tablet/Handy: Knöpfe ◀ ▶ links unten und Sprung-Knopf rechts unten. Läuft im Quer- und Hochformat.

Hinweise:
- Kein Zeitdruck beim Rechnen: An den Stationen gibt es keine Gegner. Bei einer falschen Antwort
  darf man es noch einmal versuchen, bei der richtigen erscheint der Rechenweg.
- Keine Leben: Nach einem Gegner oder einer Grube geht es am letzten Fähnchen weiter.
- Sterne am Ende: 3 Sterne ab 12 von 13 Aufgaben beim ersten Versuch, 2 Sterne ab 8, sonst 1.
- Spielstand im Browser unter `mathe_robi_v1`: beste Sterne pro Thema (`best`), Ton an/aus (`mute`),
  Zahnräder auf dem Konto (`bank`), gekaufte Teile (`own`), was Robi trägt (`wear`), ausgeschaltete Superkräfte (`off`), Musik an/aus (`music`),
  Stufe pro Thema (`lvl`), Aufgaben zum Wiederholen pro Thema (`again`) und die zuletzt gestellten Aufgaben pro
  Thema (`seen`, höchstens 30).
- Neue Teile für die Werkstatt kommen in die Tabelle `SHOP` (Superkräfte in die Reihe mit `multi: true`, ihre Wirkung
  über `G.k.<id>`), neue Farbwelten in `THEMES`
  (zum Ansehen: `?test&welt=<nr>`).
- Grafik und Töne entstehen im Code, es werden keine Bilder oder fremden Dateien geladen.
- Neue Abschnitte kommen in `buildLevel` in die Listen `EASY`, `MID` oder `HARD`. Mit `?test&alle` enthält
  das Level alle Abschnitte hintereinander, so lässt sich prüfen, ob jeder schaffbar ist.
- Durchspiel-Test: `node tools/spieltest.js mathe-robi` (Datei `tools/spieltests/mathe-robi.js`). Bei Änderungen
  am Spiel den Test mit anpassen.
- Für automatische Tests: Mit `?test` in der Adresse ist der Spielzustand als `window.ROBI` erreichbar.

## In Game-Test

Übernommen aus dem Repository 3c-Lernspiele (Ordner `games/mathe-robi/`). Läuft in der App im iframe (`src/games/HtmlGame.tsx`).
Angepasst: Zoom-Schutz und `game-test.js` aus `../shared/`, die Links „🏠 Alle Spiele“ führen zur App-Übersicht (`../../#/`, `target="_top"`).
Zusätzlich zählt das Spiel Fehlversuche (Sprung gegen einen falschen Block) und Zeit und meldet sie am Ende mit `GameTest.reportScore` für die Bestenliste.
Spielstand pro Spieler: `persist()` meldet den Stand zusätzlich mit `GameTest.saveState(store)`. Die App speichert ihn in
der Tabelle `game_states` und legt ihn vor dem nächsten Start wieder unter `mathe_robi_v1` ab (`"saveKey"` in games.json).
So hat jedes Kind seine eigenen Zahnräder, Werkstatt-Teile, Stufen und Wiederholungs-Aufgaben – auf jedem Gerät.
Highscore: Punkte = Fehlversuche (weniger ist besser), bei Gleichstand die kürzere Zeit. Jedes Thema hat eine eigene
Bestenliste (`variant` = Thema, z. B. `mal`, `geteilt`, `plus`, `mix`; Liste `variants` in games.json). Ergebnisse von vor der Aufteilung (ohne Thema) stehen unter „📜 Ältere Ergebnisse“ (`id: ""`). Fehlversuche und Zeit stehen auf dem Gewinn-Bildschirm.

Durchspiel-Test: `node tools/spieltest.js mathe-robi`

## Adminrechte

Die Werkstatt zeigt ∞ Zahnräder. Alle Teile und Superkräfte sind ohne Kauf verfügbar. Das echte Konto und die Liste der Käufe bleiben beim Ausrüsten unverändert.
