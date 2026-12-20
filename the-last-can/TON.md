# Der Klang der letzten Dose

Die gesamte Partitur und alle Effekte entstehen in [audio.js](audio.js) über die Web Audio API. Das Spiel lädt keine Aufnahmen oder Instrumente nach. Erst eine Eingabe öffnet den Kontext. Die Musik hat eine eigene Uhr mit 50 ms Planungstakt und 160 ms Vorschau. Die Simulationszeit bleibt davon unabhängig.

## Die vier Töne des Nachschubs

Die Melodie beginnt auf D, springt über die Quinte zur Sexte und landet eine Oktave höher. Auf die Frage folgen drei verschiedene Antworten. Vier Betonungsmuster verschieben einzelne Töne, jedes vierte Taktende bekommt ein Echo, im vierten Viertakt steigt ein Teil der Melodie um eine Oktave. Der Bass betont die Harmonie, ein schwebender Dreiklang setzt leicht versetzt ein. Trommel, Rauschtrommel und kurze metallische Schläge folgen dem Gefecht.

| Szene | Tempo | Charakter |
| --- | ---: | --- |
| Hauptmenü | 101 | Marsch mit schräger Antwort |
| Figuren | 109 | kürzere Begleitung, deutlicherer Puls |
| Forschung | 83 | leises Arpeggio, mehr Raum |
| Bauzeit | 87 | wenige Melodietöne über einem ruhigen Fundament |
| Frühe, mittlere und späte Wellen | 108, 120, 130 | Verdichtung von Bass, Gegenstimme und Schlagzeug |
| Elite, Boss | 135, 140 | Halbtonschritte und Tritonus |
| Dosenöffner | 148 | eigenes Schneidwerk-Motiv mit chromatischem Abstieg |
| Sieg | 117 | Durfanfare |
| Niederlage | 65 | absteigendes Thema ohne Schlagzeug |

Bei einem Wechsel bleiben bereits angestossene Instrumente im Raum. Neue Schichten setzen mit dem nächsten geplanten Sechzehntel ein. Die sechs Karten verschieben die Tonhöhe und mischen eigene Geräusche ein, von Vogelrufen und filigranem Regenrauschen über Bergwind, Metall und Wald bis zum Summen der Forschungsanlage.

## Wind, Untergrund und Bewegung

Die Spielschleife übergibt dem Mixer die aktuelle Szene. [climate.js](climate.js) liefert dieselben Werte für Bild und Ton. Tageszeit und Nebel färben den Wind, Regen legt eine helle Rauschschicht darüber. Bei Schneefall pfeift der Wind im mittleren Frequenzbereich. Sturm und Schneesturm ergänzen tiefes Grollen. Der Wetterregler blendet die wetterabhängigen Schichten aus. Die Grundatmosphäre der Karte bleibt erhalten.

Für jeden Schritt wird die Position der Füsse gegen die Wege in der [Kartenbeschreibung](maps.js) geprüft. So klingt ein Holzsteg anders als das Wasser darunter. Auf Asphalt, Metall und Schnee ändern sich Anschlag und Höhenanteil. Auf nassem Boden kommt ein Spritzer hinzu.

Flammenwerfer und Laser setzen mit einem kurzen Angriff ein. Weitere Schüsse halten das Rauschen beziehungsweise den ansteigenden Strahlton ohne Neustart. Nach einer Feuerpause von 0,31 Sekunden klingen die Stimmen ab. Waffen der Spielfigur und Türme haben getrennte Kanäle für diesen Effekt. Höchstens drei nahe Drohnenmotoren und zwei Raketenflüge sind gleichzeitig einzeln zu hören. Die Position jedes Motors und die Flugrichtung der Raketen verändern Panorama, Pegel und Tonhöhe.

## Schalter und Schutz

Die Schutzplatte antwortet mit einem hohen, kurzen Abprallen. Der Rumpf klingt tiefer und mechanischer. Beide laufen über den Waffenregler und bündeln gleichzeitige Treffer getrennt für 85 beziehungsweise 65 Millisekunden. Ein Energieschild allein erzeugt keinen Plattenton. Für Brennen und Gift erklingt kein neuer Aufprall.

- Gesamtpegel, Musik und Effekte haben eigene Regler. Unter Effekten liegen Waffen, Gegner, Figuren, Umgebung und Bedienung. Ein Kompressor begrenzt die Summe.
- Die 24 Waffen haben getrennte Anschläge. Bei einer Schrotflinte folgt der Pumpmechanismus, die Tesla-Spule knistert in vier Sprüngen, der Bumerang pfeift hin und zurück. Türme greifen mit niedrigerem Pegel auf ihre Waffen zurück.
- Entfernung dämpft, seitlicher Versatz verschiebt nach links oder rechts. Kleine Schwankungen der Tonhöhe und des Rauschens verändern den Spielzufall nicht.
- Kurze Sperrzeiten bündeln gleichzeitige Treffer. Nach 55 aktiven Stimmen haben Signale, Musik und Figuren Vorrang. Von höchstens 86 Stimmen belegen die beweglichen Quellen und das Wetter zusammen maximal 14 Dauerstimmen. Pause hält die Audiouhr an und beendet die Dauertöne. Beim Verlassen des Einsatzes werden die Klangquellen der Szene freigegeben. Ohne Web Audio bleibt das Spiel bedienbar.

## Prüfen

Seit dem 20. Dezember 2026 gehört der Plattentreffer als 38. Geräuschereignis zur Prüfung. [Treffer und Klang](tests/feedback.test.js) prüfen auch die Drosselung und den unveränderten Zufallszustand. Die folgende Messung vom 18. Dezember beschreibt den früheren Stand.

Mit Python und lokal installiertem Playwright startet `python tests/audio.py firefox` den Test ohne Lautsprecher. Er rendert zwölf Musikzustände, 37 Ereignisarten und alle 24 Waffen im OfflineAudioContext. Er prüft Signal, Spitzenwerte, Stummschaltung, Stereorichtung und die Stimmenbegrenzung bei 1000 Aufrufen. Er überprüft ausserdem den Belag an drei Stellen im Mittelland, Tag und Nacht, die Schneesturm-Schichten, Motoren und Dauerfeuer, die Wiederverwendung bewegter Klangquellen und das Ende der Dauertöne beim Szenenwechsel. Die Module kommen aus dem lokalen Spielordner über eine abgefangene Playwright-Route. Der Test lief am 18. Dezember 2026 unter Firefox erfolgreich. Das lokale Windows-WebKit stellte weder AudioContext noch OfflineAudioContext bereit. Dort prüfte `python tests/audio.py webkit` den lautlosen Betrieb. Lautsprecher, Mobilhardware und eine Hörprobe unter Gefechtslast sind damit nicht geprüft.
