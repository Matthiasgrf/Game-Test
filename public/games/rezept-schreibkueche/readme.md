# Rezept-Schreibküche

3. Klasse, Deutsch – für die Klasse 3c. Aufsatz „Ein Rezept schreiben“ (Vorgangsbeschreibung): Das Spiel gibt ein
Thema vor, und die Kinder schreiben mit Koch Krümel Schritt für Schritt ein Koch- oder Backrezept. Das Rezeptblatt
(liniertes Papier mit Handschrift) füllt sich dabei – am Ende steht das ganze Rezept da und wird ins Heft abgeschrieben.

8 Themen: Obstsalat, Pfannkuchen, Schoko-Muffins, Pizza-Toast, Kräuterquark, Bananen-Milchshake, Waffeln,
Spaghetti mit Tomatensoße. Das Thema wird zufällig vorgegeben (noch nicht geschriebene zuerst);
„🎲 Anderes Thema“ zieht ein neues.

Die 8 Schritte – so ist ein Rezept aufgebaut:
1. **Überschrift**: die passende aus drei wählen (falsch: passt nicht zum Rezept, viel zu lang).
2. **Zutaten**: alle Zutaten antippen; witzige falsche dazwischen (Ketchup im Obstsalat?).
3. **Mengen**: zu zwei Zutaten die passende Menge wählen (200 g Mehl, nicht 200 Meter Mehl) – mit Erklärung
   (Gramm, Milliliter, Bund, Päckchen …).
4. **Geräte** („Das brauchen wir“): Küchengeräte antippen.
5. **Reihenfolge**: die Schritte als Stichwörter der Reihe nach antippen – der Schreibplan. Wo zwei Schritte
   unabhängig sind (Backofen vorheizen), ist jede sinnvolle Reihenfolge richtig.
6. **Sätze schreiben**: aus jedem Stichwort einen Satz bauen – erst den Satzanfang (jeder nur einmal), dann das Verb
   in der Wir-Form der Gegenwart („Zuerst waschen wir das Obst.“). Falsche Verben: du-Form oder Vergangenheit,
   mit passendem Hinweis.
7. **Schluss**: passender Schlusssatz („Guten Appetit! …“), nicht der Schluss einer Geschichte.
8. **Dein Tipp**: einen eigenen Tipp selbst schreiben (Wir-Form). Eine Prüfliste hilft (großer Anfangsbuchstabe, mindestens
   4 Wörter, Punkt am Ende). „📋 Beispiel nehmen“ setzt einen Beispiel-Tipp ein. Zählt nie als Fehler.

**Satzanfänge** (wie auf dem Arbeitsblatt der Klasse): für den Anfang Zuerst, Als Erstes, Zunächst · für die Mitte
Dann, Danach, Anschließend, Etwas später, Im Anschluss daran, Inzwischen, Jetzt, Nun · für den Schluss Schließlich,
Zuletzt, Zu guter Letzt, Zum Schluss.

## Satz-Werkstatt (zweite Spielart)

Nach dem Arbeitsblatt „Sätze formulieren in Rezepten“: 12 Aufgaben mit Stichwörtern (z. B. „Restliche Zutaten,
Rührschüssel, hinzufügen“), aus denen ein Satz in der Wir-Form wird – „Anschließend fügen wir die restlichen Zutaten
in die Rührschüssel hinzu.“ Je Satz drei Schritte:
1. **Satzanfang** – jeder höchstens 2× (Punkte auf dem Knopf zeigen, wie oft noch); erster Satz mit einem
   Anfangswort, letzter mit einem Schlusswort.
2. **Verb** in der Wir-Form; falsch sind du-Form, Vergangenheit und bei geteilten Verben die Grundform
   („bereitstellen“ → „wir stellen … bereit“).
3. **Satzteile** der Reihe nach antippen. Die Reihenfolge in der Mitte ist frei, der Verbteil bzw. das Ergebnis
   („bereit“, „hinzu“, „zu einer glatten Masse“) kommt ans Ende. Je Satz eine „Stichwort-Falle“ ohne Begleiter
   („Teig“ statt „den Teig“, „Pfanne“ statt „in der Pfanne“) mit Hinweis.

Das Blatt links füllt sich mit den 12 Sätzen; am Ende stehen alle zum Abschreiben da. Etwa 6–8 Minuten.
Sterne: 0–2 Fehler ⭐⭐⭐, bis 6 ⭐⭐, sonst ⭐. Die Aufgaben stehen in `rezepte.js` (`WERKSTATT`).

Eine Rezept-Runde dauert etwa 4–6 Minuten. Kein Zeitdruck. Bei Fehlern wackelt Krümel, es gibt einen freundlichen
Hinweis und einen neuen Versuch. Auf jeder Aufgabe steht ein kurzer Merksatz (💡). 🔊 liest die Aufgabe vor
(Sprachausgabe des Geräts).

Steuerung: Computer: Maus, Tab und Enter (Enter = weiter, P/Esc = Pause, M = Ton) · Tablet/Handy: antippen,
beim Tipp mit der Bildschirm-Tastatur schreiben.

Ausrichtung: any. Quer liegen Rezeptblatt (links) und Aufgabe (rechts) nebeneinander, hoch die Aufgabe oben und
das Blatt darunter – beide auf einem Küchentisch (Canvas, von oben).

Highscore: Fehlversuche (weniger ist besser), bei Gleichstand die Zeit. Der eigene Tipp zählt nicht mit.
Zwei Bestenlisten: „🧑‍🍳 Rezept schreiben“ (Ergebnisse ohne Variante, auch alle älteren) und „✏️ Satz-Werkstatt“
(Variante `werkstatt`).
Sterne am Ende: 0–1 Fehler ⭐⭐⭐, bis 4 ⭐⭐, sonst ⭐.

Spielstand (`saveKey` `rezept_schreibkueche_v1`, pro Spieler in der Datenbank): das Rezeptbuch – welche Themen
schon geschrieben sind (beste Sterne je Thema), dazu `werkstatt`: beste Sterne in der Satz-Werkstatt. Der selbst geschriebene Tipp wird nicht gespeichert.

**Neue Themen**: in `rezepte.js` ein Rezept an `REZEPTE` anhängen (Felder oben in der Datei beschrieben). Höchstens
6 Schritte (so viele Satzanfänge gibt es). Der Durchspiel-Test prüft die Daten jedes Rezepts.

Aufbau: `index.html` (Gerüst, Rezeptblatt, Aufgaben-Tafel, Fenster), `game.js` (Spiellogik, Szene als Canvas),
`rezepte.js` (Themen). Leiste, Pause, Ton, Vollbild, Drehen-Hinweis und Speicher kommen aus `../shared/kit/`
(docs/GAME_STANDARD.md). Keine Bilder oder Töne als Dateien – Szene und Klänge werden im Browser erzeugt.

Hinweise:
- Aufbau nach dem üblichen Schema für Rezept-Aufsätze in der Grundschule (Überschrift, Zutaten mit Mengen, Geräte,
  Zubereitung mit Satzanfängen in der Gegenwart, Schluss). Alle Rezepttexte
  (Sätze, Schluss, Beispiel-Tipp) stehen in der Wir-Form – der Durchspiel-Test prüft das. Rezepte und Texte sind für das Spiel geschrieben.
- Rezepte mit Herd oder Ofen erinnern im Tipp daran, einen Erwachsenen zu fragen.

Durchspiel-Test: `node tools/spieltest.js rezept-schreibkueche`
