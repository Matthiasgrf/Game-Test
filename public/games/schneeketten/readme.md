# GLS-Schneeketten-Chaos

ab 18 Jahren · Gruppe Fisser-Flitzer · 3D (Three.js r128).

Die vier Freunde Alex, Dani, Matze und Gabor fahren im Mercedes GLS 580 die Serpentinen hinauf nach Fiss zu
Gregors Hütte. Die Rollen werden am Anfang ausgelost: wer fährt, wer vorne und wer hinten die Ketten aufzieht.
Gabor bekommt nie eine Aufgabe, er steht nur daneben.

1. **Etappe 1 – Schnee**: im Schnee bergauf fahren. Unterwegs misst die Polizei mit der Laserpistole
   (über 50 km/h kostet es ein Organmandat).
2. **Glatteis**: plötzlich spiegelglatt, der GLS rutscht und bleibt stecken.
3. **Schneeketten aufziehen**: an jedem Rad überwerfen (Zeitleiste), einhaken (leuchtende Haken tippen) und
   spannen (schnell drücken). Nach den Vorderrädern fährt der Fahrer ein Stück vor (Gas halten und rechtzeitig
   loslassen). Die Polizei kommt dazu und kontrolliert am Ende die Ketten.
4. **Etappe 2 – mit Ketten** bis zu Gregors Hütte, mit Radarkasten (über 50 km/h).

Die Fähigkeiten unterscheiden sich (Datei `texte.js`, `KOENNEN`):
- **Dani** ist handwerklich ungeschickt: kleine grüne Bereiche, wenig Kraft. Er verletzt sich regelmäßig
  (Blut, roter Blitz), dann kommt der Notarzt und verbindet ihn (Finger, Kopf, Arm, Nase).
- **Alex** ist geschickt und stark.
- **Matze** ist noch stärker und größer (1,97 m), aber langsamer: große Bereiche, langsame Nadel.
- **Gabor** pinkelt ab und zu freche Bilder in die Schneewand. Ein Foto davon (📸 oder F) gibt Punkte;
  schaut die Polizei zu, gibt es ein Organmandat.

Wirt Gregor ruft beim Fahren und beim Kettenaufziehen mit dummen Tipps an. Abheben gibt Punkte, kurz vor der
Laserkontrolle kostet Telefonieren am Steuer aber eine Strafe.

## Steuerung

- Computer: Pfeiltasten oder WASD fahren (↑ Gas, ↓ Bremse, ←/→ lenken), Leertaste = Aktion beim
  Kettenaufziehen, Pfeiltasten = Haken einhaken, F = Foto, J = Anruf annehmen, N = ablehnen/auflegen,
  P = Pause, M = Ton.
- Tablet/Handy: links ◀ ▶ lenken, rechts ▲ Gas und ▼ Bremse, großer Aktionsknopf unten rechts,
  📸 unten links, Anruf-Knöpfe oben. Das Spiel läuft quer (Drehen-Hinweis vom Kit).
- Zwischenszenen (Polizei, Notarzt, Kettenkontrolle) lassen sich mit „⏩ Weiter“ überspringen.

## Highscore

Punkte, mehr ist besser, bei Gleichstand die kürzere Zeit. Punkte gibt es für die gefahrene Strecke, jede
Kette (je besser getroffen, desto mehr), die Kettenkontrolle, Fotos von Gabors Kunst, abgehobene Anrufe und
einen Zeitbonus (bis 7 Minuten). Abzüge: Schneewand gestreift, Organmandate, jeder Notarzt-Einsatz für Dani.
Am Ende steht die Abrechnung aller Posten.

## Aufbau

- `index.html` – Gerüst, Anzeigen, Minispiel-Feld, Anruf, Fenster (Start, Rollen, Ende)
- `game.js` – Ablauf, Fahrphysik (Reibung Schnee/Eis/Ketten), Minispiele, Zwischenszenen, Kamera
- `welt.js` – Serpentinenstraße, Gelände, Schneewände, Wald, Dorf mit Kirche, Gregors Hütte, Sessellift, Himmel,
  Schneefall
- `figuren.js` – GLS, Polizeiauto, Notarztwagen, Radarkasten, Personen mit Posen, Porträts, Schneeketten
- `texte.js` – Fähigkeiten, Sprüche, Gregors Tipps, Gabors Bilder
- `ton.js` – Motor, Sirene und Geräusche mit WebAudio (keine Tondateien)

Alle Texturen werden im Browser gezeichnet (Canvas), es gibt keine Bilddateien außer dem Vorschaubild.
Die Figuren tragen die Kleidung vom Foto der Gruppe (Mützen, Jacken, Brille), Gesichter sind bewusst nicht
nachgebildet, weil die Seite öffentlich erreichbar ist. Gabors Bilder sind frech, aber nicht anstößig.

## Test

`node tools/spieltest.js schneeketten` – fährt mit dem Autopiloten, löst die Ketten-Schritte über
`window.SPIEL`, prüft Leiste, Pause, Ergebnis und fotografiert Handy hoch und quer.
