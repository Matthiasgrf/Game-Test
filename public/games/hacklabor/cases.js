// Fall = Titel | entscheidender Befund | Ablenkung | Aktion | Erklärung | Situation | Auftrag
export const missions = [
  ['Köder im Postfach','Untersuche Nachrichten und sortiere die Post.','Link-Lupe',
   ['Melden','Behalten','Nachfragen'],
   ['Schau auf die echte Adresse. Unser Club heißt fuchs.test. Geheimzahlen bleiben privat.',
    'Der Name vor dem / muss fuchs.test sein oder auf .fuchs.test enden. Frage bei unbekannten Partnern über einen bekannten Kontakt nach.',
    'Vertraut sind fuchs.test und seine Subdomains. Prüfe Zielhost und Inhalt getrennt. Ungeklärte externe Anfragen separat bestätigen.',
    'Richtlinie: interne Links nur unter fuchs.test. DMARC muss bei internen Absendern bestehen. Partner separat verifizieren. Keine Codes teilen.']],
  ['Spur im Archiv','Spule die Aufzeichnung zurück und sichere die Spur.','Logfilter',
   ['Alarm','Alles normal','Weiter prüfen'],
   ['Das Archiv öffnet um 8 Uhr und schließt um 18 Uhr. Nur das Team darf hinein. Bleibt ein Gast draußen, prüfe weiter.',
    'Teamzeiten 08–18 Uhr. Gäste dürfen nicht hinein. Der Sicherungsroboter darf nur lesen. Ein abgelehnter Versuch allein ist noch kein Einbruch.',
    'Team 08–18 Uhr Ortszeit, Backup nur lesend. Prüfe Sitzung und Ergebnis. Gäste haben keinen Zutritt. Abgelehnte Anfragen weiter prüfen.',
    'Gäste haben keinen Zutritt. Team 08–18 Uhr MEZ (UTC+1). Backup darf nur lesen. Widerruf gilt sofort. Dedupliziere nach ID. Unbestätigte Versuche untersuchen.']],
  ['Tresor sichern','Programmiere die Schlüssel und teste die Tür.','Rechtevergleich',
   ['Recht entfernen','So lassen','Recht ergänzen'],
   ['Gäste dürfen nur schauen. Baumeister dürfen auch malen. Niemand darf löschen.',
    'Gäste lesen, Baumeister lesen und schreiben. Löschen ist verboten. Gib nur die benötigten Rechte.',
    'Soll: Gast R, Bau RW, Bot R. Gruppenrechte kommen hinzu. D steht für Löschen und ist immer verboten. – bedeutet kein Recht.',
    'Soll: Gast R, Bau RW, Bot R. Effektiv = (direkt ∪ geerbt) minus Sperren. D ist nie zulässig. Prüfe nur effektive Rechte.']]
];

const data = [
[
`Gratis Sterne|Schick mir deine Geheimzahl!|Bild vom Club|0|Eine Geheimzahl gehört nur dir. Zeige die Nachricht einem Erwachsenen.|Hallo! Ich schenke dir 100 Sterne. Schick mir deine Geheimzahl, dann bekommst du sie sofort!|Darfst du deine Geheimzahl für Sterne verraten?
Unser Spielplan|Ziel fuchs.test/plan|Betreff Spielplan|1|Das Ziel passt genau zum Club und der Plan fragt keine Geheimnisse ab.|Hallo Team! Am Samstag spielen wir wieder. Die Uhrzeit findest du hier: Spielplan ansehen.|Führt „Spielplan ansehen“ wirklich zur Seite des Fuchsclubs?
Neue Helferin|Ein fremder Verein möchte mitspielen.|Bild von einem Fuchs|2|Frag die Clubleitung, ob sie den Verein kennt.|Hallo, ich bin Lina vom Bärenverein. Können wir am Samstag bei euch mitspielen? Bitte sag heute noch zu.|Weißt du schon, ob der Club die Bären eingeladen hat?
Du hast gewonnen|Ziel fuchs-trick.test|Name Fuchsclub|0|Der Name sieht richtig aus. Die Adresse führt aber woanders hin.|Glückwunsch! Dein Preis wartet auf der Clubseite. Hier geht es zum Gewinn: Preis abholen.|Gehört die Seite hinter „Preis abholen“ wirklich zum Fuchsclub?
Warnung vor Tricks|Clubseite fuchs.test warnt davor, Geheimzahlen zu teilen.|Betreff Geheimzahl|1|Über eine Gefahr zu sprechen ist etwas anderes, als eine Geheimzahl zu verlangen.|Hallo vom Fuchsclub! Verrate deine Geheimzahl niemandem, auch wenn dir jemand Sterne verspricht.|Will hier jemand deine Geheimzahl haben oder dich vor einem Trick schützen?`,
`Neues Abzeichen|Ziel fuchs.test.falle.test|Text fuchs.test|0|Am Ende des Namens steht falle.test. Das ist eine fremde Adresse.|Dein neues Abzeichen ist da! Hol es dir über den Link „fuchs.test“.|Passt das echte Linkziel zum angezeigten Namen?
Spielplan|Ziel plan.fuchs.test/heute|Name Planer|1|Der Punkt vor fuchs.test trennt die erlaubte Unteradresse ab.|Die Anstoßzeiten haben sich geändert. Schau im heutigen Spielplan nach.|Gehört die Seite mit den neuen Zeiten zum Club?
Partnerturnier|Ein neuer Verein bittet um Zusage.|Betreff Einladung|2|Prüfe beim Club, ob die Partnerschaft besteht.|Wir sind der Eulenverein. Bestätige bitte eure Teilnahme an unserem ersten gemeinsamen Turnier.|Ist die Einladung schon durch euren Club bestätigt?
Hilfe vom Trainer|Sende deinen Anmeldecode im Chat.|Name Trainer|0|Auch ein vertrauter Name darf keinen Anmeldecode verlangen.|Hier ist dein Trainer. Schick mir den Code aus deiner Anmeldung, damit ich dich ins Team holen kann.|Darf der Trainer deinen Anmeldecode verlangen?
Gratis Training|Ziel fuchs.test/gratis ohne Datenabfrage|Betreff Gratis|1|Gratis allein beweist keinen Trick. Prüfe immer auch das Ziel.|Diese Woche ist das Training kostenlos. Hier findest du die Termine. Du musst dich dafür nicht anmelden.|Ist das Gratisangebot auf einer Clubseite oder auf einer fremden Seite?`,
`Dokument bereit|Host fuchs.test.docs.test|Pfad /fuchs.test|0|Der Host gehört zu docs.test. Ein Pfad kann den Betreiber nicht ändern.|Die Turnierliste liegt bereit. Eure Startnummern findet ihr hier: Dokument ansehen.|Wer betreibt die Zielseite laut Hostnamen?
Sicherheitsmeldung|Host info.fuchs.test · reine Warnung|Titel Code gestohlen|1|Der Host ist intern. Die Warnung fordert keinen Code an.|Ein Code wurde gestohlen. Lies die Warnung des Clubs. Du musst nichts eingeben.|Warnt die Nachricht vor einem Vorfall oder verlangt sie Daten?
Neue Kooperation|Externer Absender bittet um Terminbestätigung.|Signatur Partnerteam|2|Die Signatur belegt die Kooperation nicht.|Unser Verein möchte mit euch trainieren. Bestätige bitte den vorgeschlagenen Termin.|Kannst du die Kooperation anhand der Mail bestätigen?
Support|Interne Mail fordert einen zweiten Faktor per Antwort.|Host mail.fuchs.test|0|Auch ein internes Konto kann missbraucht werden. Teile keine Einmalcodes.|Wir prüfen dein Konto. Antworte bitte mit dem zweiten Code aus deiner App.|Ist die Aufforderung trotz der internen Absenderadresse zulässig?
Rückblick|Ziel archiv.fuchs.test/extern.test · nur Text|Betreff extern.test|1|Der fremde Name steht hier lediglich im Pfad.|Hier findest du den Bericht über unser Treffen mit extern.test im Clubarchiv.|Steht der fremde Name im Host oder nur im Pfad?`,
`Interne Rechnung|From fuchs.test · DMARC fail|SPF pass für versand.test|0|SPF für eine andere Domain belegt keine Ausrichtung zur sichtbaren Absenderdomain.|Die Buchhaltung des Clubs bittet um Freigabe der letzten Turnierrechnung.|Besteht die Nachricht die vorgeschriebene Prüfung der sichtbaren Absenderdomain?
Archivmeldung|DMARC pass · Ziel archiv.fuchs.test · Lesetext|SPF fail|1|Ein ausgerichtetes DKIM kann DMARC trotz SPF-Fehler bestehen lassen.|Die Archivwartung ist abgeschlossen. Den Bericht gibt es jetzt im internen Lesebereich.|Reicht das SPF-Ergebnis allein aus, um die Nachricht zu verwerfen?
Partnerfreigabe|From partner.test · DMARC pass · Termin erbeten|TLS aktiv|2|Authentizität einer Domain bestätigt keine Geschäftsbeziehung.|Bitte bestätigen Sie im Namen des Clubs den gemeinsamen Termin mit unserem Partnerteam.|Belegt die Domainprüfung auch die Freigabe des Partners?
Support-Ticket|Ziel support.fuchs.test · Einmalcode per Mail gefordert|DMARC pass|0|Ein authentifizierter Absender kann trotzdem unzulässige Daten verlangen.|Den Status Ihres Tickets finden Sie im Portal. Bitte antworten Sie mit dem aktuellen Einmalcode.|Ist die Datenanforderung bei erfolgreicher Absenderprüfung zulässig?
Schulungslink|DMARC pass · Host lernen.fuchs.test · statischer Text|Pfad /warnung/fremd.test|1|Der Pfad ändert den Zielhost nicht. Die Richtlinie ist erfüllt.|Die neue Lerneinheit zeigt Beispiele fremder Domains. Öffnen Sie den Lesetext.|Verlässt der Link den zugelassenen Namensraum?`],
[
`Nacht im Archiv|23 Uhr · Team ging hinein|12 Uhr · Team ging hinein|0|Um 23 Uhr war das Archiv geschlossen.|Im Archiv der Baupläne brennt spät am Abend noch Licht.|Durfte das Team so spät noch hineingehen?
Morgentreff|9 Uhr · Team ging hinein|9 Uhr · Licht an|1|Das Team darf um 9 Uhr hinein.|Das Team will morgens die Pläne für das Baumhaus holen.|War das Archiv beim Eintritt schon offen?
Klopfen an der Tür|10 Uhr · Gast blieb draußen|10 Uhr · Licht an|2|Die Tür blieb zu. Finde heraus, warum der Gast hinein wollte.|Ein Gast hat an die Tür geklopft. Pixel weiß nicht, ob die Tür aufging.|Ist der Gast wirklich hineingekommen?
Fremder Besuch|12 Uhr · Gast ging hinein|12 Uhr · Team ging hinein|0|Gäste dürfen nicht ins Archiv, auch mittags nicht.|Zur Mittagszeit waren das Team und ein Gast vor der Tür.|Durfte der Gast mit ins Archiv?
Feierabend|17 Uhr · Team ging hinein|17 Uhr · Licht an|1|Um 17 Uhr hat das Archiv noch offen.|Kurz vor dem Abendessen holt das Team noch eine Zeichnung.|Kam das Team vor der Schließzeit hinein?`,
`Spätschicht|21:00 Team Eintritt erlaubt|16:00 Team Eintritt erlaubt|0|Der Eintritt war nach Schließung.|Ein Teammitglied hat abends noch einmal die Türkarte benutzt.|War der letzte Eintritt noch erlaubt?
Nachtkopie|02:00 Roboter liest|02:00 Licht an|1|Für die Sicherung ist Lesen erlaubt.|Der Roboter macht nachts eine Kopie der Baupläne.|Hat er dabei nur gelesen oder auch etwas verändert?
Verschlossene Tür|10:05 Gast abgelehnt|10:05 Team erlaubt|2|Der Gast war nicht erfolgreich. Prüfe, ob er wiederkommt.|Ein Gast hat seine Karte an die Tür gehalten.|Zeigt das Protokoll einen Eintritt oder nur einen Versuch?
Defekte Sicherung|02:10 Roboter schreibt|02:09 Roboter liest|0|Schreiben geht über den Auftrag hinaus.|Der Roboter hat während der Sicherung zwei Dinge getan.|Ist auch seine zweite Aktion erlaubt?
Frühstart|08:00 Team Eintritt erlaubt|07:59 Licht an|1|Ab acht Uhr darf das Team hinein.|Das Team wartet schon kurz vor der Öffnung an der Tür.|War es beim tatsächlichen Eintritt schon spät genug?`,
`Sitzung S7|S7 Team 18:12 READ OK|S2 Team 17:59 READ OK|0|S7 liegt außerhalb der Teamzeit.|Die Spätschicht meldet einen Zugriff kurz vor Dienstschluss.|Lag der erfolgreiche Zugriff von S7 innerhalb der Teamzeit?
Sitzung S3|S3 Backup 23:00 READ OK|S4 Team 23:00 READ DENY|1|Ein nächtlicher Lesezugriff gehört zum Backup.|Bei der Nachtsicherung erscheint auch eine abgewiesene Anfrage.|War der Zugriff von S3 für das Dienstkonto zulässig?
Sitzung S8|S8 Gast 15:00 READ DENY|S6 Team 15:00 READ OK|2|Die Sperre griff. Ein erfolgreicher Zugriff ist nicht belegt.|Ein Gast behauptet, die Baupläne gelesen zu haben.|Belegt S8 einen erfolgreichen Lesezugriff?
Sitzung S4|S4 Backup 12:00 WRITE OK|S9 Backup 12:00 READ OK|0|Der Bot darf zu keiner Zeit schreiben.|Der Sicherungsdienst meldet eine abgeschlossene Dateioperation.|Passt die Operation in S4 zum Auftrag des Dienstes?
Sitzung S1|S1 Team 08:02 READ OK|S5 Gast 08:02 READ DENY|1|Die abgelehnte Gastanfrage gehört zu einer anderen Sitzung.|Morgens tauchen ein Teamzugriff und ein abgewiesener Gast im selben Protokoll auf.|Welche Bewertung gilt nur für S1?`,
`S7 · Zeitgrenze|S7 Team 17:04Z READ OK|S9 Team 16:59Z READ OK|0|17:04 UTC ist 18:04 MEZ, also nach Dienstschluss.|Die Teamzeit wird lokal festgelegt, der Server protokolliert in UTC.|War S7 nach Umrechnung vor 18 Uhr MEZ aktiv?
S3 · Zeitgrenze|S3 Team 07:02Z READ OK|S4 Team 06:59Z READ DENY|1|07:02 UTC entspricht 08:02 MEZ.|Die Frühschicht beginnt um 08:00 MEZ. Das System meldet eine frühe Sitzung.|Lag S3 bereits im zulässigen Zeitfenster?
S8 · Anzahl Versuche|S8 ID42 Gast DENY ×2 gleiche ID|S9 ID43 Gast DENY|2|Nach Deduplizierung bleibt für S8 nur ein abgelehnter Versuch.|Die Überwachung meldet mehrere abgelehnte Zugriffe. Ein Ereignis kann mehrfach geliefert werden.|Bleibt in S8 nach Abgleich der Ereignis-IDs mehr als ein Versuch übrig?
S4 · Widerruf 12:00Z|S4 Team 13:01 MEZ READ OK|S4 Team 11:59Z READ OK|0|13:01 MEZ liegt eine Minute nach Widerruf.|Der Zugriff für S4 wurde um 12:00 UTC widerrufen. Zwei Einträge verwenden verschiedene Zeitzonen.|Gab es nach dem Widerruf noch einen erfolgreichen Zugriff?
S1 · Dienstkonto|S1 Backup 23:00Z READ OK|S2 Backup 23:00Z WRITE DENY|1|Die erlaubte Leseoperation in S1 ist unabhängig von S2.|Der Nachtlauf enthält einen erfolgreichen und einen blockierten Vorgang.|Verstößt die tatsächlich ausgeführte Aktion von S1 gegen die Richtlinie?`],
[
`Gast Mia|Mia darf schauen und malen|Mia trägt Blau|0|Nimm Mia das Malrecht weg.|Mia ist zu Besuch. Sie möchte den Bauplan anschauen.|Kann Mia mehr tun, als ein Gast darf?
Baumeister Tom|Tom darf schauen und malen|Tom trägt Rot|1|Tom braucht beide Rechte.|Tom soll den Bauplan ansehen und ein Fenster einzeichnen.|Hat Tom genau die Knöpfe, die er zum Bauen braucht?
Gast Leo|Leo darf gar nichts|Leo trägt Grün|2|Leo braucht das Recht zum Schauen.|Leo ist zu Besuch und möchte den Plan sehen.|Kann Leo den Plan so öffnen, wie es Gäste dürfen?
Baumeister Ida|Ida darf schauen, malen und löschen|Ida trägt Blau|0|Entferne nur das Löschen.|Ida soll eine Tür malen. Die Zeichnung soll dabei sicher bleiben.|Darf Ida etwas tun, das selbst Baumeister nicht dürfen?
Gast Kim|Kim darf nur schauen|Kim trägt Rot|1|Schauen reicht für einen Gast.|Kim besucht den Club und will das fertige Baumhaus sehen.|Passen Kims Rechte zu einem Gast?`,
`Gast Mia|Mia liest und schreibt|Mia ist seit Montag dabei|0|Entferne das Schreiben.|Mia darf als Gast die Pläne ansehen. Änderungen übernimmt das Bauteam.|Kann Mia auch etwas verändern?
Baumeister Tom|Tom liest und schreibt|Tom hat zwei Geräte|1|Beide Rechte gehören zur Rolle.|Tom soll den Plan lesen und die neue Treppe einzeichnen.|Kann Tom seinen Auftrag mit den vorhandenen Rechten erledigen?
Baumeister Leo|Leo liest nur|Leo hat ein Gerät|2|Zum Bauen fehlt Schreiben.|Leo soll den Bauplan um ein Fenster ergänzen.|Reichen seine Rechte zum Bearbeiten aus?
Gast Ida|Ida liest und löscht|Ida ist neu|0|Entferne das Löschrecht.|Ida bekommt als Gast Zugang zu den Zeichnungen.|Kann sie versehentlich einen Plan entfernen?
Gast Kim|Kim liest nur|Kim ist seit Dienstag dabei|1|Die Rechte passen genau.|Kim möchte die fertigen Pläne als Gast lesen.|Hat Kim genau die vorgesehenen Rechte?`,
`Bot A|A direkt R · Gruppe W|B direkt R|0|Das geerbte W muss für A entfallen.|Bot A erstellt eine Kopie und ist zusätzlich Mitglied einer Gruppe.|Erhält der Bot über die Gruppe ein überflüssiges Recht?
Bau C|C direkt R · Gruppe W|A direkt R|1|Zusammen ergibt das RW.|Person C wechselt ins Bauteam. Die Rechte stammen aus zwei Quellen.|Ergeben beide Quellen zusammen die benötigten Baurechte?
Bau B|B direkt – · Gruppe R|C direkt RW|2|W fehlt auch nach Berücksichtigung der Gruppe.|Person B soll eine Zeichnung bearbeiten und hat nur Gruppenrechte.|Kann B den Plan auch ändern?
Gast D|D direkt RD · Gruppe R|C direkt R|0|Entferne das direkte Löschrecht D.|Gast D hat noch eine direkte Zuweisung aus einem früheren Projekt.|Passen die wirksamen Rechte zum Gastprofil?
Bot E|E direkt – · Gruppe R|B direkt W|1|Das geerbte R reicht aus.|Bot E hat keine direkte Zuweisung. Der Dienst liest die Baupläne für die Sicherung.|Deckt die Gruppe den Auftrag bereits ab?`,
`Bot A|A direkt R · geerbt RWD · gesperrt D|B direkt R · geerbt –|0|Effektiv RW. Entziehe A das geerbte W oder sperre es für A.|Bot A übernimmt eine Gruppenrolle mit einer zusätzlichen Sperre.|Welche Rechte bleiben nach der Sperre wirksam?
Bau B|B direkt W · geerbt RD · gesperrt D|A direkt RW · gesperrt W|1|D ist gesperrt, RW bleibt wirksam.|Bau B erhält Schreibzugriff direkt und weitere Rechte über die Gruppe.|Entspricht die wirksame Kombination nach Abzug der Sperre dem Soll?
Bau C|C direkt RW · geerbt W · gesperrt W|B direkt RW · gesperrt D|2|Hebe die W-Sperre für C auf. Eine weitere Zuweisung hilft nicht.|Bau C erhält dasselbe Recht aus zwei Quellen. Eine Sperre gilt für beide.|Kann C den Plan effektiv bearbeiten?
Gast D|D direkt – · geerbt RWD · gesperrt W|C direkt RW · gesperrt W|0|RD bleibt. Entziehe oder sperre D für diesen Gast.|Gast D übernimmt die Gruppenrechte. Die Administration hat das Schreiben gesperrt.|Ist damit auch das Entfernen von Plänen ausgeschlossen?
Bot E|E direkt D · geerbt RW · gesperrt WD|A direkt R · geerbt W|1|Effektiv bleibt R. Überflüssige Zuweisungen separat bereinigen.|Bot E hat eine alte Direktzuweisung und zwei explizite Sperren.|Erfordert der effektive Zugriff eine Änderung der Rechte?`]
];

export const cases = (m,l) => data[m][l].split('\n').map(line => line.split('|'));

