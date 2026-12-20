# Paws, Please · Prüfprotokoll Nordposten

Stand 20. Dezember 2026 · [Spiel starten](../paws-please.html) · [Spielprofil](../GAME_REFERENCES.md#spiel-paws-please)

Geprüft wurde die Einzeldatei `paws-please.html` mit der Katalog-ID `paws-please`. Ausgangsblob `11710a92563f`, geprüfter Spielblob `591bbe3a0e8e`. Windows, Node 24.15.0, Python 3.10.11, Playwright und Chrome 159.0.8154.108 im Headless-Betrieb. Die beiden Mobilgrössen sind emuliert.

## Entscheidung am Schalter

Die 36 früheren Akten behalten ihre internen IDs und Belege. Neun neue Paare bringen den Bestand auf 54. Jede Schicht zieht höchstens eine Variante je Paar. Auf den Kopien werden achtstellige Nummern und je Person acht mögliche Einstiege unabhängig vom Fallstapel gewählt. Beim Wiederkommen verweist das Gespräch auf ein früheres Problem. Die frühere Dokumentnummer führt zum passenden Eintrag in der Ablage.

Ein markiertes Passfeld bleibt über dem Register sichtbar. Erst die Durchsuchung ergänzt den Taschenfund. Nach dem Urteil stehen die Vergleichswerte unter der zugehörigen Regel, bei einer Fehlentscheidung sofort, sonst unter «Details». Die einmalige Nachfrage ist freiwillig. Ein Widerspruch genügt zum Abweisen.

## Vorher und nachher

Die erste Strategie wertet nur acht Endungen der sichtbaren Nummer aus. Die zweite lernt in den ersten zehn Schichten jedes Bereichs den Wortlaut der Begrüssung und das erwartete Urteil. Unbekannte Texte und Gleichstände gelten als Einlass. Wie in der Ausgangsdiagnose stempelt die Nummernstrategie auch in den Lernschichten. Das sind Modellversuche ohne Spielerdaten.

| Seeds | Nummer vorher | Nummer nachher | Begrüssung vorher | Begrüssung nachher |
| --- | ---: | ---: | ---: | ---: |
| 0–499 | 6’000/6’000 | 2’979/6’000 | 5’558/5’880 | 2’937/5’880 |
| 47’000–47’499 | 6’000/6’000 | 2’985/6’000 | 5’333/5’880 | 3’004/5’880 |

**Bestanden · M1, M2, M5, M8, T8.** `node --test tests/paws-please.test.cjs` mit 12 Tests. Die 36 bisherigen Akten und die 18 neuen haben getrennte Sollwerte für jede der drei Stufen. In 500 Schichten wurden alle 54 erreicht, alle 6’000 Urteile anhand der Belege richtig gefällt und alle drei Personen in jedem Viererblock gesehen. Die erste Akte war jeweils gültig. Die späteren Blöcke enthielten je nach Schicht null bis drei gültige Fälle und mindestens einen Verstoss gegen die neue Vorschrift. Die reine Zählstrategie erreichte im Mittel 7,314/12. Der Kollisionstest erzwingt gleiche Startwerte für alle Nummern.

**Bestanden · Wiederkehr.** Zusätzlich 20’000 Schichten mit Seeds 190’000–209’999 und wechselnden ersten Entscheiden geprüft. Jede hatte eine tatsächliche Korrektur, zwölf verschiedene Nummern und zwölf verschiedene Einstiege. 10’383 der erneuten Besuche waren zulässig, 9’617 hatten einen anderen Mangel.

## Stempel und Ton

Vorher begannen der tiefe Schlag bei 0 ms, Holz bei 28 ms und die Feder bei 125 ms. Die erste volle CSS-Deckkraft lag rechnerisch bei 153 ms, der gezeichnete Kontakt bei 340 ms. Das Holz war 312 ms zu früh.

**Bestanden · P2, P3, T6.** Die Browserprüfung steuert die Bildzeit, führt die Spielschleife aus und vergleicht die gezeichnete Stempelposition, den sichtbaren HTML-Abdruck und die angeforderten Audiozeiten. Alle Zeitangaben in ms ab dem Entscheid. Das erste Bild ab 340 ms hält den Kontakt einmal fest.

| Simulierter Takt | Papierkontakt | Sichtbare Tinte | Holz und Papier angefordert | Grösster Versatz |
| --- | ---: | ---: | ---: | ---: |
| 30 Hz | 366,67 | 366,67 | 366,67 | 0,00 |
| 60 Hz | 350,00 | 350,00 | 350,00 | 0,00 |
| 120 Hz | 341,67 | 341,67 | 341,67 | 0,00 |
| Bildsprung von 310 auf 810 ms | 810,00 | 810,00 | 810,00 | 0,00 |

Die Feder folgt beim Entlasten. Stimme und Weg richten sich nach Einlass oder Abweisung, der Prüfklang nach der Richtigkeit. Sofortiges Weiterblättern, Neustart, Pause, ausgeblendeter Tab und Schichtende erzeugten keinen nachträglichen Schlag. Bei reduzierter Bewegung erschienen sofort ein statischer Abdruck und bei aktivem Ton ein einzelner Ton.

**Nachtest bestanden · Web Audio.** Bei einer Zwischenmessung fehlten zwei bereits dekodierte Samples. Die Frist gegen verspätetes Starten gilt jetzt nur für ausstehende Dekodierungen. Ein zusätzlicher Node-Test simuliert einen Sprung der Audiouhr um 12 ms. Im abschliessenden separaten Chrome-Lauf mit echtem AudioContext bei 48 kHz wurden die Startaufrufe von Holz und Papier mit 0 ms Abstand zum Kontakt angefordert, die Feder folgte nach 98,7 ms. Bei abgeschalteter Aussenkulisse stieg der Spitzenwert am Spielkanal von 0 auf rund 0,23 im Messfenster 60 ms nach Kontakt.

**Nicht geprüft · Physische Audioausgabe.** Chrome meldete 10 ms Basislatenz und 40 ms geschätzte Ausgabelatenz. Der Signalpegel vor der Ausgabe belegt keine akustische Laufzeit bis zum Ohr. Es gab keine Lautsprecher- oder Mikrofonmessung.

## Browser und Handprüfung

**Bestanden · A1–A6, A8, M4, M9, P4, P5, T1, T2, T8.** `python -B tests/paws-please.browser.py` mit lokalem Dateistart. Der Windows-Befehl `python3` verwies auf den Store. Für die Urteile liest der Test die angezeigten Regeln und Werte und vergleicht die Bildpunkte beider Fotos in der Lupe. Erst nach Abschluss zählt er die erreichten Paarvarianten. Die fünf festen Seeds sichern die Abdeckung der 18 neuen Akten.

| Grösse | Eingabe | Reduziert und stumm | Normale Bewegung und Ton aktiv |
| --- | --- | --- | --- |
| 1280 × 720 | Maus | Menüstart, 12/12 | Seed 4247, 12/12 |
| 360 × 800 | Touch | Seed 4, 12/12 | Seed 492, 12/12 |
| 844 × 390 | Touch | Seed 14, 12/12 | Seed 8, 12/12 |

Alle sechs Schichten erreichten je 1’950 Punkte. Die mobile Markierung blieb beim Registerwechsel stehen. Der verdeckte Inhalt war vor der Durchsuchung weder in den Labels noch in der Vorschau zu erkennen. Die beiden Reisetaschen von Diana erzeugten zudem im Node-Test vor dem Öffnen dieselbe Haltung und dieselben Audioanforderungen. Ein gleichzeitiger Tastendruck und Touchkontakt bei 179’999 ms führte zu einer Buchung. Nach Ablauf blieb die nächste Akte offen.

**Nachtest bestanden · Druck und Lesbarkeit.** Im ersten Drucktest schnitt der Scrollbereich die Nummer ab. Nach Anpassung waren am Desktop die acht Ziffern auch im Druckmedium sichtbar. Die zugänglichen Feldnamen, die Vorschau und die Ablage wurden auf verräterische interne IDs geprüft. Im Querformat nutzt «Nächster» den Platz der inaktiven Entscheidknöpfe.

**Handprüfung · Seed 2638434172.** Die erste Schicht wurde über die sichtbaren Unterlagen, die Lupe und den Taschenfund entschieden. 11/12 und 1’575 Punkte. Bei Vorgang 6 übersah ich Dianas Foto in Laras Pass. Die Ablage nannte Foto und Person richtig. Beim erneuten Durchgang mit der Lupe ergaben sich 12/12 und 1’950 Punkte. Vorgang 5 erlaubte das Anheben des Schals. Bei Vorgang 10 lag eine Katze auf Dianas Wolldecke, die Genehmigung fehlte. Bei Vorgang 12 verwies Lara auf Pass 15260905 aus Vorgang 4. Die Gültigkeit war von Schicht 15 auf 18 korrigiert. Die Katze ohne Genehmigung erforderte erneut eine Abweisung.

**Bestanden · A7, A9, T4, T5, T7, D1–D4.** Zusätzlich über einen lokalen HTTP-Server unter `/spasswebsite/` aus der Katalogsuche gestartet. Hilfe, Regeln, Pause, Fortsetzen, Neustart und Menü bedient. Isoliertes Chrome-Profil mit bestehendem Bestwert, defekten Speicherdaten und gespeicherter Stummschaltung neu geladen. Keine Seitenfehler oder fehlenden HTTP-Ressourcen in diesem Lauf. Alle fünf eingebetteten Bilder stimmen byteweise mit dem Ausgangsstand überein. Die Git-Blobs von `assets/audio/clips.js` und `assets/audio/paws-lines.js` sind unverändert. `git diff --check` war sauber.

**Nicht geprüft.** Physische Mobilgeräte, andere Browser, reale Bildwiederholraten, Langzeitlast und vollständig gesperrter Browserspeicher. Keine Prüfung einer veröffentlichten Website. Multiplayer, Bosskämpfe, Checkpoints und Gamepad-Steuerung sind für dieses Spiel nicht zutreffend.
