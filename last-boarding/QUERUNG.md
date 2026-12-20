# Last Boarding · Über die Absperrung zum Check-in

**Abnahme vom 20. Dezember 2026** · Spiel-ID `boarding` · [Spiel öffnen](index.html) · [Missionsablauf und Flugbuch](ENTWICKLUNG.md)

Vor Schalter 03 teilt sich die goldene Linie. Links geht es zwischen Gepäckband und Absperrung hindurch. Für den direkten Weg auf die gelben Pfeile zulaufen und **Leertaste**, **A** auf dem Gamepad oder **Sprung** auf dem Touchscreen drücken. Der Blick bleibt frei. Beide Wege führen zur [Frachtliste](querung/5-schalter.png), danach zur Abflugtafel.

![Aus Martins Sicht verzweigt die goldene Linie vor der Absperrung. Im Hintergrund steht Schalter 03.](querung/4-wege.png)

## Handkontakt und Landung

| Anlauf | Stütze und führendes Knie | Nach der Landung |
| --- | --- | --- |
| [![Blick auf die Metallkante](querung/1-vorher.png)](querung/1-vorher.png) | [![Die linke Hand stützt Martin, das rechte Knie führt](querung/2-kontakt.png)](querung/2-kontakt.png) | [![Martin steht auf den Fliesen und hebt seine Waffe wieder an](querung/3-nachher.png)](querung/3-nachher.png) |

Die drei Aufnahmen zeigen die rechte Stange während des Alarms mit Blick nach unten. Die Stützhand nimmt ihre Seite und Ausrichtung von der Laufrichtung beim Absprung. Solange die Hand trägt, rechnet die Pose denselben Weltpunkt in den jeweiligen Kameraraum um. Bei einer grossen Drehung löst sie sich weich. Das rechte Knie geht voraus, der linke Fuss folgt. Ein eigener Kontakt spielt den Metallton. Beim Absetzen beginnt die Schrittdistanz wieder bei null.

## Weg pro Schritt

Basis war `e1b40ec` von `werislav1996/spasswebsite`. Die Blobs von `mission.js`, `maneuvers.js` und `mobility.js` begannen mit `dbe70d00e061`, `4fa410940f61` und `fbeb02216e4b`. Im ursprünglichen Node-Versuch stand Martin nach 26 Schritten bei z = 12,740 m und 0,686 m Hub. Eine neu belegte Landung versetzte ihn im 27. Schritt um **164,06 cm** zum Start zurück. Bei freier Bahn waren es 7,75 cm.

Die Tabelle zeigt die neue Fassung mit 60 simulierten Schritten pro Sekunde im lokalen Chrome-Runner. Start war (3,10 | 14,23), die Stange steht bei (3,10 | 13,33). Der Runner misst den euklidischen Abstand zwischen aufeinanderfolgenden Körperpositionen und separat zwischen den tatsächlichen Weltpositionen der Three.js-Kamera. Die Maxima schliessen das Abfedern ein. Der Grenzwert galt für beide Spuren einzeln und lag bei 15 cm.

| Situation ab Schritt 27 | Körper in Schritt 27 | Augen in Schritt 27 | Maximum Körper | Maximum Augen | Stand nach Abschluss (x / z) |
| --- | ---: | ---: | ---: | ---: | --- |
| Frei | 7,75 cm | 7,75 cm | 10,66 cm | 10,66 cm | 3,10 / 12,54 |
| Frei, Start aus vollem Lehnen | 7,75 cm | 7,75 cm | 10,66 cm | 10,66 cm | 3,10 / 12,54 |
| Eine Person auf dem Ziel | 4,26 cm | 4,26 cm | 11,25 cm | 11,25 cm | 3,90 / 12,76 |
| Zielseite durch drei Personen belegt | 8,46 cm | 8,46 cm | 10,66 cm | 10,66 cm | 3,10 / 14,23 |
| Beide Seiten bis Schritt 45 gesperrt | 0 cm | 0 cm | 10,66 cm | 10,66 cm | 3,10 / 12,54 |

- **Freie Bewegung** dauert 0,64 s. Bei 60 Hz fällt die erste Messung am Boden auf Schritt 39. Je nach Abtastrate erreichte der Hub 0,837 bis 0,844 m. Auch die zweite Stange bei (−2,21 | 16,45) liess sich von beiden Seiten überqueren.
- **Vollständige Sperre** im isolierten Node-Versuch bedeutet, dass jeder abgefragte Punkt belegt ist. Die Pose bleibt erhalten. Nach Freigabe setzt Martin die Bewegung fort. Ein ausdrücklicher Neustart verwirft die Pose und überlässt der Mission die neue Startposition.
- **Lehnen** verursachte in einem zusätzlichen Browserlauf anfangs 41,31 cm Augenbewegung in einem Bild. Die Schulter zentriert sich jetzt beim Anheben, bevor die Füsse die Stange überqueren.
- **Handversatz** beim Blickwechsel 89° → 91° → 89° lag in Chrome und Firefox unter 0,001 mm. Im Ausgangsversuch waren es 78,9 cm. Der isolierte Vergleich bei festem Körper und der Browserlauf mit fortschreitender Bewegung prüfen auch das Handgelenk beziehungsweise dessen Orientierung.

## Verhalten bei einer Blockade

Vor dem Start müssen die ganze Strecke und die Landung frei sein. Während der Querung bleiben 74 cm Abstand zu Wachen, 70 cm zu Ted und 64 cm zu Reisenden reserviert. Bei jeder Bewegung prüft das Spiel den verbleibenden Weg mit dem normalen Laufradius. Nur die markierte Stange ist unterwegs ausgenommen. Am Ziel gilt wieder die vollständige Kollisionsprüfung. Die Bodenhöhe darf auf dem Weg höchstens 10 cm vom Start abweichen.

Bei einer frühen Blockade setzt Martin auf der Startseite ab. Ab der Mitte versucht er zuerst eine nahe, erreichbare Landung auf der Zielseite. Scheitert der Versuch, prüft er auch den Rückweg und den ursprünglichen Stand erneut. Nach Beginn der Rückbewegung wechselt er die Richtung nicht nochmals. Sind beide Seiten unzugänglich, wartet er. Taucht in einer späten Aktualisierung eine Person bereits innerhalb des Abstands auf, darf Martin sich nur von ihr entfernen. Der Landeplatz muss frei sein.

**Pause** hält Zeit und Pose an. Tasten, Zeiger, Stick und Abzug werden freigegeben. Ein während der Querung angeforderter Kontrollpunkt wird einmal beim Absetzen geschrieben. Bis dahin bleibt der vorherige Stand erhalten. Tod, Neustart und Laden verwerfen die laufende Querung und die offene Speicheranforderung. Das optionale Feld `waiting` in `ted.boarding.profile.2` enthält die Positionen aufgehaltener Personen. Ältere Stände ohne dieses Feld nutzen die bisherigen zeitabhängigen Positionen. Die zehn Abschnitte, acht Flugbuchplätze und 29 Waffen behalten ihre Zuordnung.

## Ausgeführte Prüfungen

Windows, Node.js 24.15.0, Python 3.10.11, Playwright und Chrome 159.0.8154.108. Alle Befehle laufen vom Repository-Stamm aus. Nur der lokale Runner ergänzt `mission.js` für seine Messungen. Das ausgelieferte Spiel lädt keinen Testzugang.

| Prüfbereich | Ergebnis und Nachweis |
| --- | --- |
| M1, M3, M9, P2, T8 | **Bestanden.** `node --test tests/last-boarding*.test.cjs` bestand 164 von 164 Tests. Bewegung bei 30, 60, 120 und 144 Hz, beide Stangen und Richtungen, bereits beim Start belegtes Ziel, Blockade bei 15, 50 und 85 Prozent, Schritt 27, erneute Sperre, belegter Rückweg, fremde Hindernisse, Sohlen, Ärmel, Hand, Waffe und Kontakte. |
| A4–A6, A8, M4, M7, T2, T4 | **Bestanden.** `python -X utf8 tests/last-boarding-browser.py` prüfte die Querungen, den normalen Sprung, beide Wege zu Schalter 03 mit aktiver und ausgeschalteter Passantenbelegung, Pause am Scheitel, Tod, Neustart, erneutes Laden und vier Kampagnenabschlüsse über Café und Lounge. Beide Wege führten zuerst zur Frachtliste und dann zur Anzeigetafel. Keine doppelte Meldung, kein zweiter Schreibvorgang und kein Schuss durch den gehaltenen Abzug beim Fortsetzen. |
| A4, A5, T1, T2 | **Bestanden.** Maus und Tastatur, simuliertes Standard-Gamepad sowie Touch in 844 × 390 und 1024 × 576. Der erste Zweifingertest in Chrome liess das Spiel weiterlaufen. Nach der Umstellung der Pausentaste auf `pointerdown` pausiert der zweite Finger bei gehaltenem Stick. `python -X utf8 tests/last-boarding-browser.py --firefox vault` bestand ebenfalls. Firefox nutzt für Pause einen einzelnen Touchkontakt. |
| M7, T5 | **Bestanden.** Der Runner lädt die Revisionen 5 und 6 als Testdaten. Zusätzlich erzeugten die früheren Versionen `18e16ae` und `e1b40ec` in isolierten Browserprofilen eigene Kontrollpunkte mit 32 und 37 Gegnern. Beide liessen sich mit Zeit, Abschnitt, Statistik und Ausrüstung übernehmen und nach der Querung als Revision 6 sichern. |
| P2, P3, P4 | **Bestanden.** `python -X utf8 tests/last-boarding-body.py` prüfte sechs Körper- und Waffenszenen in Firefox. `python -X utf8 tests/last-boarding-scenes.py --check` bestand 41 Szenenprüfungen. Eine zusätzliche lokale Chrome-Messung erfasste je einen Metall- und Bodenklang bei freier Bahn, Pause und Rückkehr. Beim frühen Abbruch vor Handkontakt gab es nur den Bodenklang, stumm keinen der beiden. Der Standardlauf prüfte 110 Tonbereiche. |
| M1, T8 | **Bestanden.** `python -X utf8 tests/last-boarding-cadence.py` prüfte je 116 Magazine und 2768 Schüsse bei 30, 60 und 120 Hz. Die Schusszahlen und Zeitabläufe stimmten überein. Die Node-Tests für Martin und Ted sowie Max Pain liefen als ergänzende Prüfung der gemeinsam geladenen Bewegungsdatei. |
| A9, D1, D3, D4 | **Bestanden.** Katalogeintrag, Spielprofil und Suchanker mit dem Ausgangsstand verglichen. Der separate Arbeitsbaum enthält nur Änderungen im Spiel und seinen Tests. |

**Nicht geprüft** wurden ein physisches Mobilgerät, ein Hardware-Gamepad, die echte Maussperre im automatisierten Lauf, die subjektive Klangwirkung über Lautsprecher und die Bildrate auf Zielhardware. Der Runner verwendet die Ziehsteuerung, feste Zeitschritte und ausgewählte WebGL-Bilder. Die hohen Frequenzen sind Simulationstests. Die künstlichen Blockaden stellen gezielte Belegungswechsel dar.

## Geänderte Dateien

- [maneuvers.js](maneuvers.js) verwaltet Start, Stange, Richtung, Fortschritt, reservierte Strecke und geprüfte Landung. [mission.js](mission.js) verbindet sie mit Eingaben, Kameraposition, Pausen, Kontrollpunkten, Figuren und Schrittklang. [index.html](index.html) aktualisiert die Versionen der betroffenen lokalen Skripte.
- [mobility.js](mobility.js) enthält Arm, Beine, Kontakte und Controller-Freigabe. [view.js](view.js) koordiniert das Senken der Waffe mit dem Lösen der linken Hand.
- [ted-ai.js](ted-ai.js), [airport-ai.js](airport-ai.js) und [airport.js](airport.js) behandeln die reservierte Strecke und wartende Reisende. [life.js](life.js) hält die Reinigungsmaschine aus der Landespur. [lobby.js](lobby.js) ergänzt die goldene Weggabelung.
- [Bewegung](../tests/last-boarding-vault.test.cjs), [Stützpose](../tests/last-boarding-brace.test.cjs), [Personen](../tests/last-boarding-clearance.test.cjs) und [Hindernisse](../tests/last-boarding-fixtures.test.cjs) prüfen die Module. [Browsersteuerung](../tests/last-boarding-browser.js) und [Python-Runner](../tests/last-boarding-browser.py) prüfen das Zusammenspiel. Mit `BOARDING_SHOTS` als Ausgabeordner und dem Argument `vault` entstehen die drei Kontaktbilder.
- [Entwicklungsnotizen](ENTWICKLUNG.md) und [Spieltest](SPIELTEST.md) verweisen auf diesen Bericht und die fünf Aufnahmen im Ordner `querung/`.
