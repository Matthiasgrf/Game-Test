# Pip schmückt den Weihnachtsbaum

Ein 3D-Suchspiel für Kinder von 4 bis 6 Jahren in der Gruppe Kindergarten.

## So spielst du

1. Suche im Weihnachtszimmer drei Kugeln, eine Glocke, eine Zuckerstange und einen Stern.
2. Tippe auf ein Schmuckstück. Pip fliegt hin und nimmt es mit.
3. Tippe auf den Baum. Pip hängt den Schmuck auf. Die Glühbirne zeigt dir bei Bedarf das nächste Ziel.
4. Wenn alles hängt, erscheinen drei Geschenke unter dem Baum. Tippe jedes einzeln an. Was kommt heraus? Vielleicht eine Rakete, ein Einhorn oder ein Roboter?

Mit der Maus geht es genauso. Am Computer kannst du auch mit den Pfeiltasten links und rechts ein Ziel auswählen und mit der Leertaste bestätigen. Bei jedem Neustart wird der Schmuck neu verteilt.

## Technik

Das Spiel nutzt Three.js und das gemeinsame Spiele-Kit. Es gibt keine Zeitbegrenzung, Punkte, Rangliste oder Käufe. Alle Inhalte sind auch für den Admin ohne Freischaltung verfügbar. Die 36 Überraschungen werden im gleichen Browser-Tab ohne Wiederholung in zwölf Dreiergruppen verteilt. Auch beim Neumischen bleibt die letzte Dreiergruppe für die nächste Runde ausgeschlossen. Der Tab merkt sich nur die Geschenkverteilung, keinen Spielstand.

Mit `node tools/spieltest.js weihnachtsvogel` lässt sich der Ablauf vom Start bis zur nächsten Runde auf dem Computer und in beiden Handy-Ausrichtungen prüfen.
