// Fall = Titel | entscheidender Befund | Ablenkung | Aktion | Erklärung
export const missions = [
  ['Köder im Postfach','Prüfe Links und Absender.','Link-Lupe',
   ['Melden','Behalten','Nachfragen'],
   ['Schau auf die echte Adresse. Unser Club heißt fuchs.test. Geheimzahlen bleiben privat.',
    'Nur fuchs.test und seine Unterseiten sind bestätigt. Frage bei unbekannten Partnern über einen bekannten Kontakt nach.',
    'Vertraut sind fuchs.test und seine Subdomains. Prüfe Zielhost und Inhalt getrennt. Ungeklärte externe Anfragen separat bestätigen.',
    'Richtlinie: interne Links nur unter fuchs.test. DMARC muss bei internen Absendern bestehen. Partner separat verifizieren. Keine Codes teilen.']],
  ['Spur im Archiv','Filtere das Protokoll und finde den Vorfall.','Logfilter',
   ['Alarm','Alles normal','Weiter prüfen'],
   ['Das Archiv ist von 8 bis 18 Uhr offen. Nur das Team darf hinein. Ein Versuch kann auch scheitern.',
    'Teamzeiten 08–18 Uhr. Der Sicherungsroboter darf nachts lesen. Ein abgelehnter Versuch allein ist noch kein Einbruch.',
    'Team 08–18 Uhr Ortszeit, Backup nur lesend. Prüfe Sitzung und Ergebnis. Ein einzelner Fehler bleibt ungeklärt.',
    'Team 08–18 Uhr MEZ (UTC+1). Backup darf nur lesen. Widerruf gilt sofort. Dedupliziere nach ID. Unbestätigte Versuche untersuchen.']],
  ['Tresor sichern','Vergleiche Rechte und schütze die Baupläne.','Rechtevergleich',
   ['Recht entfernen','So lassen','Recht ergänzen'],
   ['Gäste dürfen nur schauen. Baumeister dürfen auch malen. Niemand darf löschen.',
    'Gäste lesen, Baumeister lesen und schreiben. Löschen ist verboten. Gib nur die benötigten Rechte.',
    'Soll: Gast R, Bau RW, Bot R. Gruppenrechte kommen hinzu. D steht für Löschen und ist immer verboten. – bedeutet kein Recht.',
    'Soll: Gast R, Bau RW, Bot R. Effektiv = (direkt ∪ geerbt) minus Sperren. D ist nie zulässig. Prüfe nur effektive Rechte.']]
];

const data = [
[
`Gratis Sterne|Schick mir deine Geheimzahl!|Bild vom Club|0|Eine Geheimzahl gehört nur dir. Zeige die Nachricht einem Erwachsenen.
Unser Spielplan|Ziel fuchs.test/plan|Betreff Spielplan|1|Das Ziel passt genau zum Club und der Plan fragt keine Geheimnisse ab.
Neue Helferin|Ein fremder Verein möchte mitspielen.|Bild von einem Fuchs|2|Frag die Clubleitung, ob sie den Verein kennt.
Du hast gewonnen|Ziel fuchs-trick.test|Name Fuchsclub|0|Der Name sieht richtig aus. Die Adresse führt aber woanders hin.
Warnung vor Tricks|Clubseite fuchs.test warnt davor, Geheimzahlen zu teilen.|Betreff Geheimzahl|1|Über eine Gefahr zu sprechen ist etwas anderes, als eine Geheimzahl zu verlangen.`,
`Neues Abzeichen|Ziel fuchs.test.falle.test|Text fuchs.test|0|Am Ende des Namens steht falle.test. Das ist eine fremde Adresse.
Spielplan|Ziel plan.fuchs.test/heute|Name Planer|1|Der Punkt vor fuchs.test trennt die erlaubte Unteradresse ab.
Partnerturnier|Ein neuer Verein bittet um Zusage.|Betreff Einladung|2|Prüfe beim Club, ob die Partnerschaft besteht.
Hilfe vom Trainer|Sende deinen Anmeldecode im Chat.|Name Trainer|0|Auch ein vertrauter Name darf keinen Anmeldecode verlangen.
Gratis Training|Ziel fuchs.test/gratis ohne Datenabfrage|Betreff Gratis|1|Gratis allein beweist keinen Trick. Prüfe immer auch das Ziel.`,
`Dokument bereit|Host fuchs.test.docs.test|Pfad /fuchs.test|0|Der Host gehört zu docs.test. Ein Pfad kann den Betreiber nicht ändern.
Sicherheitsmeldung|Host info.fuchs.test · reine Warnung|Titel Code gestohlen|1|Der Host ist intern. Die Warnung fordert keinen Code an.
Neue Kooperation|Externer Absender bittet um Terminbestätigung.|Signatur Partnerteam|2|Die Signatur belegt die Kooperation nicht.
Support|Interne Mail fordert einen zweiten Faktor per Antwort.|Host mail.fuchs.test|0|Auch ein internes Konto kann missbraucht werden. Teile keine Einmalcodes.
Rückblick|Ziel archiv.fuchs.test/extern.test · nur Text|Betreff extern.test|1|Der fremde Name steht hier lediglich im Pfad.`,
`Interne Rechnung|From fuchs.test · DMARC fail|SPF pass für versand.test|0|SPF für eine andere Domain belegt keine Ausrichtung zur sichtbaren Absenderdomain.
Archivmeldung|DMARC pass · Ziel archiv.fuchs.test · Lesetext|SPF fail|1|Ein ausgerichtetes DKIM kann DMARC trotz SPF-Fehler bestehen lassen.
Partnerfreigabe|From partner.test · DMARC pass · Termin erbeten|TLS aktiv|2|Authentizität einer Domain bestätigt keine Geschäftsbeziehung.
Support-Ticket|Ziel support.fuchs.test · Einmalcode per Mail gefordert|DMARC pass|0|Ein authentifizierter Absender kann trotzdem unzulässige Daten verlangen.
Schulungslink|DMARC pass · Host lernen.fuchs.test · statischer Text|Pfad /warnung/fremd.test|1|Der Pfad ändert den Zielhost nicht. Die Richtlinie ist erfüllt.`],
[
`Nacht im Archiv|23 Uhr · Team ging hinein|12 Uhr · Team ging hinein|0|Um 23 Uhr war das Archiv geschlossen.
Morgentreff|9 Uhr · Team ging hinein|9 Uhr · Licht an|1|Das Team darf um 9 Uhr hinein.
Klopfen an der Tür|10 Uhr · Gast blieb draußen|10 Uhr · Licht an|2|Die Tür blieb zu. Finde heraus, warum der Gast hinein wollte.
Fremder Besuch|12 Uhr · Gast ging hinein|12 Uhr · Team ging hinein|0|Gäste dürfen nicht ins Archiv, auch mittags nicht.
Feierabend|17 Uhr · Team ging hinein|17 Uhr · Licht an|1|Um 17 Uhr hat das Archiv noch offen.`,
`Spätschicht|21:00 Team Eintritt erlaubt|16:00 Team Eintritt erlaubt|0|Der Eintritt war nach Schließung.
Nachtkopie|02:00 Roboter liest|02:00 Licht an|1|Für die Sicherung ist Lesen erlaubt.
Verschlossene Tür|10:05 Gast abgelehnt|10:05 Team erlaubt|2|Der Gast war nicht erfolgreich. Prüfe, ob er wiederkommt.
Defekte Sicherung|02:10 Roboter schreibt|02:09 Roboter liest|0|Schreiben geht über den Auftrag hinaus.
Frühstart|08:00 Team Eintritt erlaubt|07:59 Licht an|1|Ab acht Uhr darf das Team hinein.`,
`Sitzung S7|S7 Team 18:12 READ OK|S2 Team 17:59 READ OK|0|S7 liegt außerhalb der Teamzeit.
Sitzung S3|S3 Backup 23:00 READ OK|S4 Team 23:00 READ DENY|1|Ein nächtlicher Lesezugriff gehört zum Backup.
Sitzung S8|S8 Gast 15:00 READ DENY|S6 Team 15:00 READ OK|2|Die Sperre griff. Ein erfolgreicher Zugriff ist nicht belegt.
Sitzung S4|S4 Backup 12:00 WRITE OK|S9 Backup 12:00 READ OK|0|Der Bot darf zu keiner Zeit schreiben.
Sitzung S1|S1 Team 08:02 READ OK|S5 Gast 08:02 READ DENY|1|Die abgelehnte Gastanfrage gehört zu einer anderen Sitzung.`,
`S7 · Zeitgrenze|S7 Team 17:04Z READ OK|S9 Team 16:59Z READ OK|0|17:04 UTC ist 18:04 MEZ, also nach Dienstschluss.
S3 · Zeitgrenze|S3 Team 07:02Z READ OK|S4 Team 06:59Z READ DENY|1|07:02 UTC entspricht 08:02 MEZ.
S8 · Anzahl Versuche|S8 ID42 Gast DENY ×2 gleiche ID|S9 ID43 Gast DENY|2|Nach Deduplizierung bleibt für S8 nur ein abgelehnter Versuch.
S4 · Widerruf 12:00Z|S4 Team 13:01 MEZ READ OK|S4 Team 11:59Z READ OK|0|13:01 MEZ liegt eine Minute nach Widerruf.
S1 · Dienstkonto|S1 Backup 23:00Z READ OK|S2 Backup 23:00Z WRITE DENY|1|Die erlaubte Leseoperation in S1 ist unabhängig von S2.`],
[
`Gast Mia|Mia darf schauen und malen|Mia trägt Blau|0|Nimm Mia das Malrecht weg.
Baumeister Tom|Tom darf schauen und malen|Tom trägt Rot|1|Tom braucht beide Rechte.
Gast Leo|Leo darf gar nichts|Leo trägt Grün|2|Leo braucht das Recht zum Schauen.
Baumeister Ida|Ida darf schauen, malen und löschen|Ida trägt Blau|0|Entferne nur das Löschen.
Gast Kim|Kim darf nur schauen|Kim trägt Rot|1|Schauen reicht für einen Gast.`,
`Gast Mia|Mia liest und schreibt|Mia ist seit Montag dabei|0|Entferne das Schreiben.
Baumeister Tom|Tom liest und schreibt|Tom hat zwei Geräte|1|Beide Rechte gehören zur Rolle.
Baumeister Leo|Leo liest nur|Leo hat ein Gerät|2|Zum Bauen fehlt Schreiben.
Gast Ida|Ida liest und löscht|Ida ist neu|0|Entferne das Löschrecht.
Gast Kim|Kim liest nur|Kim ist seit Dienstag dabei|1|Die Rechte passen genau.`,
`Bot A|A direkt R · Gruppe W|B direkt R|0|Das geerbte W muss für A entfallen.
Bau C|C direkt R · Gruppe W|A direkt R|1|Zusammen ergibt das RW.
Bau B|B direkt – · Gruppe R|C direkt RW|2|W fehlt auch nach Berücksichtigung der Gruppe.
Gast D|D direkt RD · Gruppe R|C direkt R|0|Entferne das direkte Löschrecht D.
Bot E|E direkt – · Gruppe R|B direkt W|1|Das geerbte R reicht aus.`,
`Bot A|A direkt R · geerbt RWD · gesperrt D|B direkt R · geerbt –|0|Effektiv RW. Entziehe A das geerbte W oder sperre es für A.
Bau B|B direkt W · geerbt RD · gesperrt D|A direkt RW · gesperrt W|1|D ist gesperrt, RW bleibt wirksam.
Bau C|C direkt RW · geerbt W · gesperrt W|B direkt RW · gesperrt D|2|Hebe die W-Sperre für C auf. Eine weitere Zuweisung hilft nicht.
Gast D|D direkt – · geerbt RWD · gesperrt W|C direkt RW · gesperrt W|0|RD bleibt. Entziehe oder sperre D für diesen Gast.
Bot E|E direkt D · geerbt RW · gesperrt WD|A direkt R · geerbt W|1|Effektiv bleibt R. Überflüssige Zuweisungen separat bereinigen.`]
];

export const cases = (m,l) => data[m][l].split('\n').map(line => line.split('|'));
