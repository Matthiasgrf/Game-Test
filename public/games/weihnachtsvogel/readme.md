# Pip schmückt den Weihnachtsbaum

Ein 3D-Suchspiel für Kinder von 4 bis 6 Jahren in der Gruppe Kindergarten.

## So spielst du

1. Suche im Weihnachtszimmer drei Kugeln, eine Glocke, eine Zuckerstange und einen Stern.
2. Fliege dicht an den Schmuck heran. Pip nimmt ihn automatisch mit. Sein Schatten hilft dir beim Zielen.
3. Fliege zum Weihnachtsbaum. Pip hängt den Schmuck auf.
4. Wenn alles hängt, fliege zu den drei Geschenken unter dem Baum. Was kommt heraus? Vielleicht eine Rakete, ein Einhorn oder ein Roboter?

## So fliegt Pip

- **Computer** – Mit ← und → fliegst du seitwärts, mit ↑ zum Fenster und mit ↓ zurück zum Teppich. E lässt Pip steigen, Q lässt ihn sinken. Auch WASD funktioniert.
- **Handy und Tablet** – Ziehe den Steuerknüppel links mit dem Daumen in die Flugrichtung. Halte rechts ↑ oder ↓ gedrückt, um die Höhe zu ändern. Du kannst beide Hände gleichzeitig benutzen.
- **Flughilfe** – Tippe oder klicke direkt auf Schmuck, Baum oder Geschenk. Pip fliegt selbst hin. Die Glühbirne markiert ein Ziel. Mit der Leertaste kannst du das markierte Ziel anfliegen.

Bei jedem Neustart wird der Schmuck neu verteilt.

## Technik

Das Spiel nutzt Three.js und das gemeinsame Spiele-Kit. Es gibt keine Zeitbegrenzung, Punkte, Rangliste oder Käufe. Alle Inhalte sind auch für den Admin ohne Freischaltung verfügbar. Die 36 Überraschungen werden im gleichen Browser-Tab ohne Wiederholung in zwölf Dreiergruppen verteilt. Auch beim Neumischen bleibt die letzte Dreiergruppe für die nächste Runde ausgeschlossen. Der Tab merkt sich nur die Geschenkverteilung, keinen Spielstand.

Mit `node tools/spieltest.js weihnachtsvogel` lässt sich der Ablauf vom Start bis zur nächsten Runde auf dem Computer und in beiden Handy-Ausrichtungen prüfen.
