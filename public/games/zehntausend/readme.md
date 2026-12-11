# 10000

ab 8 Jahren · für die Fisser-Flitzer. Das Würfelspiel „Zehntausend“ mit 6 Würfeln, für 1 bis 6 Spieler – auf Handy,
Tablet und Computer. Man würfelt mit echten Würfeln am Tisch und tippt die Punkte ein, oder man würfelt direkt in der
App. Der Block rechnet alles aus, zeigt, wer vorne liegt, und am Ende die Rangliste. Aufbau wie beim Kniffel-Block.

## Ablauf

1. **Start:** Anzahl wählen (1 bis 6), Namen eintippen (leer = „Spieler 1“ …), dann „Womit würfelt ihr?“:
   - **✋ Echte Würfel:** Man würfelt am Tisch. Unten „✏️ Punkte eintragen“ öffnet ein Zahlenfeld, „💥 Niete“ trägt 0 ein.
   - **📱 In der App:** 6 Würfel auf einem grünen Würfeltisch (hochkant unter dem Block, quer rechts daneben).
   - **🧮 Nur Zähler:** ohne Spieler und ohne Block (siehe unten). Anzahl und Namen werden dann nicht abgefragt.
   - **⚙️ Hausregeln** (aufklappen, werden auf dem Gerät gemerkt): Einstieg ohne / 350 / 500, Straße 1500 / 2000,
     3 Paare zählen nicht / 1500. Standard: ohne Einstieg, Straße 2000, 3 Paare 1500.
2. **Block:** eine Spalte je Spieler mit Gesamtpunkten, Balken bis 10000 und 👑 für den, der vorne liegt; darunter
   eine Zeile je Runde mit dem Stand und dem Zug (+450, ✗ Niete). Wer dran ist, ist markiert (👉, orange Feld,
   oben links der Name). Der Block scrollt bei vielen Runden innen, die neueste Runde ist immer zu sehen.
3. **Ende:** Hat jemand 10000 oder mehr, sind alle anderen noch einmal dran („🏁 Letzte Runde“). Dann kommt die
   Rangliste mit 🥇🥈🥉 (Gleichstand = gleicher Platz), Zügen, bestem Zug und Nieten, dazu Konfetti.
   „📋 Block ansehen“ zeigt den fertigen Block, „🏆 Ergebnis“ oben links führt zurück. „🔄 Nochmal spielen“
   startet einen leeren Block mit denselben Spielern, „👥 Neue Spieler“ geht zum Start.

## Punkte (auch im Spiel: 📜)

| Würfel | Punkte |
|---|---|
| jede 1 / jede 5 | 100 / 50 |
| 3 gleiche | Augenzahl × 100, drei 1er = 1000 |
| 4 / 5 / 6 gleiche | doppelt / 4-mal / 8-mal so viel wie 3 gleiche (z. B. 4 × 4 = 800) |
| Straße 1–6 | 2000 (Hausregel: 1500) |
| 3 Paare | 1500 (Hausregel: zählen nicht) |

- Nach jedem Wurf mindestens einen Würfel mit Punkten rauslegen, dann mit dem Rest weiterwürfeln oder aufschreiben.
- Bringt ein Wurf keine Punkte: **Niete**, die Punkte des Zuges sind weg.
- Sind alle 6 Würfel rausgelegt, geht es mit allen 6 weiter (🔥).
- Punkte zählen nur innerhalb eines Wurfs (3 gleiche aus zwei Würfen sind kein Dreier).
- Mit Einstieg zählt erst ein Zug mit mindestens 350 bzw. 500 Punkten (🔒 im Kopf des Blocks, bis man drin ist).

## Nur Zähler

Für alle, die mit echten Würfeln spielen und die Punkte selbst aufschreiben (oder im Kopf behalten) – die App rechnet
nur die Punkte eines Wurfs aus.

- Unten auf dem Würfeltisch die gewürfelten Augen antippen (1 bis 6, höchstens 6 Würfel). Oben steht groß, was der
  Wurf bringt. Würfel, die nicht zählen, sind durchgestrichen („2, 3 zählen nicht.“); bringt keiner Punkte: 💥 Niete.
  Straße, 3 Paare, 4/5/6 gleiche und die Hausregeln werden erkannt.
- Oben angetippte Würfel antippen = wieder weg, ⌫ = letzten weg, 🗑 Leeren = neuer Wurf.
- Optional: „➕ Zum Zug“ merkt sich die Punkte des Wurfs und zählt die Würfe eines Zugs zusammen („Zug 1150 · +1000
  +150“), 🔄 setzt den Zug auf 0. Es gibt keinen Block, keine Spieler und keinen Gesamtstand.
- Computer: Tasten 1–6 = Würfel antippen, Rücktaste = letzten weg, Leertaste/Enter = Zum Zug.

## Bedienung

| | echte Würfel | Würfel in der App |
|---|---|---|
| Zug eintragen | „✏️ Punkte eintragen“ → Zahlenfeld (50er-Schritte, Einstieg wird geprüft) | „✍️ Aufschreiben“ |
| Niete | „💥 Niete“ (unten oder im Zahlenfeld) | kommt von selbst, wenn ein Wurf keine Punkte bringt |
| Würfel rauslegen | – | Würfel antippen (orange = raus); Würfel mit Punkten leuchten gelb; ✨ legt alle mit Punkten raus |
| Weiterwürfeln | – | „🎲 Weiter“ (zeigt, mit wie vielen Würfeln) |
| Tippfehler | Feld im Block antippen und ändern; ↶ nimmt den letzten Zug zurück | ↶ nimmt den letzten Zug zurück (nicht mitten im Zug) |

- Der Block zeigt in der App schon während des Zugs, was der Spieler hätte („2650?“).
- Computer: Maus, Tab/Enter; Leertaste = würfeln, Tasten 1–6 = Würfel rauslegen, Zahlenfeld auch mit der Tastatur
  (Ziffern, Rücktaste, Enter). P = Pause, M = Ton.
- Pause-Fenster (⏸): Weiter, Ton, „📜 Punkte-Tabelle“, „🔄 Neues Spiel“ (mit Nachfrage: gleiche oder neue Spieler).

Ausrichtung: hoch und quer (`any`).

## Highscore und Speicher

Keiner: Spiel ohne Bestenliste (`highscore: null`), wie Kniffel. Es wird kein Spielstand gespeichert, keine Namen;
der Block gilt nur, solange das Spiel offen ist. Nur die Hausregeln merkt sich das Gerät (`kit.storage.setting`).

## Besonderheiten

- Kein Zeitdruck, nichts läuft im Hintergrund. Geht das Handy zwischen zwei Würfen aus, ist beim Zurückkommen sofort
  wieder der Block da. Der Bildschirm bleibt an, solange gespielt wird (Wake Lock, wo der Browser es kann).
- Aufbau: `index.html` (Spieltisch, Block, Würfeltisch, Fenster) und `game.js` (Regeln, Block, Würfel). Keine
  Bilddateien: Würfel als SVG mit Verlauf, Tisch und Papier mit CSS. Leiste, Pause, Ton, Vollbild und Fenster aus
  `../shared/kit/` (docs/GAME_STANDARD.md).

Durchspiel-Test: `node tools/spieltest.js zehntausend`
