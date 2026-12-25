# Hacklabor – Fuchs im Netz

Operation Schattenfuchs ist eine lokale Simulation in acht Stationen. Eine Spielrunde umfasst eine Fallakte. Die nächste Ermittlung wechselt zur nächsten der acht Ursachen. Daneben gibt es einen Tagesfall und 60 Trainingsaufgaben. Alle Adressen, Personen, Prüfzeichen und Datenwege sind erfunden. Das Terminal wertet nur vorgegebene Wörter aus.

## Umsetzungsplan und Abnahme

| Schritt | Spielerlebnis | Umsetzung und Prüfkriterium |
|---|---|---|
| 1. Zusammenhängende Akten | Angriff, Bedienfehler, Panne oder Fehlalarm erkennen | Ein Startwert erzeugt Briefe, Gerät, Ereignisse, Rechte, Zeichnung und Bericht. Die Aussagen dürfen sich über alle acht Stationen hinweg nicht widersprechen. |
| 2. Selbst ermitteln | Hinweise vergleichen und im Terminal sichern | Netz und Terminal zeigen dieselbe Gerätespur. Die Zusatzspur kann nur einmal pro Akte punkten. |
| 3. Auswirkungen beobachten | Verbindungen testen, Paketwege und Zugriffe freigeben | Der Verteiler legt das Übungsnetz still. Getrennte Geräte müssen vor Abschluss wieder verbunden sein. Die Zugriffsprobe zeigt die Wirkung der Schalter. |
| 4. Änderungen erkennen | Grafische Bauteile vergleichen und KI-Aussagen prüfen | Es gibt Zunahmen, Abnahmen, fehlende Dateien und unveränderte Zeichnungen. Nicht jede Warnung belegt einen Angriff. |
| 5. Vorfall abschließen | Eine passende Reaktion planen | Das Finale erlaubt mehrere Reihenfolgen. Bei Schäden müssen Ursache und Beweissicherung vor der Wiederherstellung erledigt sein. Der Abschlussbericht kommt im Spiel zuletzt. Das ist eine Laborregel. |
| 6. Fortschritt erhalten | Lernen, Punkte sammeln, später fortsetzen | Vier getrennte Stufen, keine öffentliche Bestenliste. Spielstände aus der früheren Kampagne behalten abgeschlossene Stationen und Punkte. Wegen neuer Inhalte beginnt die laufende Station mit einer neuen Akte. |
| 7. Regressionen prüfen | Kampagne, Training und Urkunde erreichen | Logiktests, echte Browserinteraktionen mit nachgestellter App-Anmeldung und Abgleich der Speicherstände. |

## Spielregeln

Der Lernmodus ist ohne Wertung. In der Challenge startet jede Station mit 100 XP. Jeder Fehlversuch kostet zehn XP bis zum Minimum von 50. Ein erster Hinweis ist frei. Für den zweiten Hinweis gilt ein Abschlag von 15 XP je Station. Eine angezeigte Lösung begrenzt die Station auf 50 XP. Der höchste Hilfeabzug je Station gilt auch nach erneutem Laden. Zusätzlich gibt es 20 Bonuspunkte für die Gerätespur und 25 für den KI-Gegenbeweis ohne Fehler oder kostenpflichtige Hilfe. Der Rekord vergleicht nur die acht Grundwertungen.

Die Anzeigen sind vereinfachte Spielwerte. Schutz bezieht sich auf die aktuelle Laboraufgabe. Verfügbarkeit zeigt erreichbare Geräte oder erforderliche Datenwege. Ermittelt zählt die absolvierten Stationen und Teilschritte. Die gezeigten Werte sind keine Risikomessung für reale Systeme.

Das Terminal bietet geräte, untersuche 1, log, regel, beweise und beweis sichern. Für jüngere Spieler sind alle Befehle auch als Knöpfe vorhanden. Die Sprachausgabe hängt vom Browser ab.

## Technische Prüfung

- node --test public/games/hacklabor/operation.test.mjs
- node tools/spieltest.js hacklabor
- Die App übernimmt den Spielstand über das gemeinsame Kit und den Schlüssel hacklaborStand. In der Einzeldatei speichert der Browser lokal, sofern er dies zulässt.
- Nach dem Veröffentlichen zusätzlich mit einem Testkonto die Synchronisierung zwischen zwei Geräten prüfen. Das Browser-Testgerüst simuliert Supabase.

## Adminrechte

Alle acht Stationen sind auf der Einsatzkarte direkt zum Üben verfügbar. Der Tagesfall lässt sich wiederholen. Die Übungen überschreiben weder den laufenden Fall noch die Abzeichen.
