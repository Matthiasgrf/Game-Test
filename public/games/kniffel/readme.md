# Kniffel

ab 8 Jahren · für die Fisser-Flitzer. Ein Kniffel-Block fürs Handy, Tablet und den Computer – statt Papier und
Bleistift. Man würfelt mit echten Würfeln am Tisch und tippt die Punkte ein, oder man würfelt direkt in der App.
Der Block rechnet Summen und Bonus selbst aus und zeigt am Ende die Rangliste.

## Ablauf

1. **Start:** Anzahl wählen (1 bis 4 Spieler), Namen eintippen (leer = „Spieler 1“ …), dann „Womit würfelt ihr?“:
   - **✋ Echte Würfel:** Man würfelt am Tisch und tippt danach ein Feld an.
   - **📱 In der App:** 5 Würfel in einer Schale unten (quer am Handy: rechts). Bis zu 3 Würfe je Zug,
     Würfel antippen = halten.
2. **Block:** oben Einer bis Sechser und Bonus, unten 3er-Pasch, 4er-Pasch, Full House, kleine und große Straße,
   Kniffel und Chance. In der Kopfzeile stehen Namen und Gesamtpunkte. Wer dran ist, ist markiert (👉, orange
   Spalte, oben links „Runde 3/13 · Anna“). Nach jedem neuen Eintrag ist automatisch der Nächste dran.
3. **Ende:** Sind alle Felder voll, kommt die Rangliste mit 🥇🥈🥉 (Gleichstand = gleicher Platz) und Konfetti.
   „📋 Block ansehen“ zeigt den fertigen Block, „🏆 Ergebnis“ oben links führt zurück.
   „🔄 Nochmal spielen“ startet einen leeren Block mit denselben Spielern, „👥 Neue Spieler“ geht zum Start.

## Eintragen

| Feld | mit echten Würfeln (Feld antippen) | mit Würfeln in der App |
|---|---|---|
| Einer–Sechser | Anzahl wählen: z. B. 3 × 4 = 12, oder 0 (streichen) | Feld antippen, der Block zählt |
| 3er-/4er-Pasch, Chance | Summe 5–30 wählen **oder** die 5 Würfel antippen (der Block rechnet und prüft, ob es ein Pasch ist), oder streichen | Feld antippen |
| Full House 25, kl. Straße 30, gr. Straße 40, Kniffel 50 | „✓ geschafft“ oder „✗ streichen“ | Feld antippen |

- In der App zeigt der Block nach jedem Wurf in den freien Feldern des Spielers am Zug, was das Feld bringen würde
  (grün = Punkte). Würde ein Feld 0 bringen, fragt das Spiel nach („Feld streichen?“).
- Volle Felder lassen sich immer antippen, ändern oder leeren (Tippfehler). **↶** oben links nimmt den letzten
  Eintrag zurück (auch mehrere nacheinander, mit den Würfeln von damals).
- Bonus-Zeile: Summe oben und darunter, wie gut man im Rennen ist (+2 / −3 gegenüber „3 gleiche je Zahl“, das
  ergibt genau 63). Ab 63 steht dort +35.
- Regeln: Full House = 3 gleiche + 2 gleiche (5 gleiche zählen nicht als Full House), kleine Straße = 4 in Reihe,
  große Straße = 5 in Reihe. Kein Extra-Bonus für einen zweiten Kniffel.

## Steuerung

- Tablet/Handy: alles mit Antippen. Felder und Würfel sind groß genug für den Finger; der ganze Block passt ohne
  Scrollen auf den Bildschirm (hochkant untereinander, quer oberer und unterer Teil nebeneinander).
- Computer: Maus, oder Tab/Enter für Felder und Knöpfe. Leertaste = würfeln (Würfel in der App), P = Pause,
  M = Ton.
- Pause-Fenster (⏸): Weiter, Ton, „🔄 Neues Spiel“ (mit Nachfrage: gleiche oder neue Spieler).

Ausrichtung: hoch und quer (`any`).

## Highscore und Speicher

Keiner: Spiel ohne Bestenliste (`highscore: null`), auf Wunsch wird nichts gespeichert – kein Spielstand, keine
Namen. Der Block gilt nur, solange das Spiel offen ist. Beim Neuladen der Seite ist er leer.

## Besonderheiten

- Kein Zeitdruck, nichts läuft im Hintergrund. Geht das Handy zwischen zwei Würfen aus, ist beim Zurückkommen
  sofort wieder der Block da (das Kit pausiert, das Spiel macht gleich weiter).
- Der Bildschirm bleibt an, solange gespielt wird (Wake Lock, wo der Browser es kann).
- Aufbau: `index.html` (Spieltisch, Block, Fenster) und `game.js` (Regeln, Block, Würfel). Keine Bilddateien:
  Würfel als SVG mit Verlauf, Tisch und Papier mit CSS. Leiste, Pause, Ton, Vollbild und Fenster aus
  `../shared/kit/` (docs/GAME_STANDARD.md).

Durchspiel-Test: `node tools/spieltest.js kniffel`
