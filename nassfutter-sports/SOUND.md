# Der Platzkommentar

[Sechs Sportszenen, 23 Sekunden](previews/hoerprobe.mp3) · [Vier Duellsprüche, 20 Sekunden](previews/duelle.mp3) · [Anleitung](README.md) · [Texte bearbeiten](tools/sprecher.py)

Der Platzsprecher verkündet das Ergebnis mit sportlichem Elan. Kurz danach klingt er, als hätte er gerade die letzte Runde mit euch durchgestanden.

| Situation | Ruf | Nachsatz |
| --- | --- | --- |
| Sieben oder acht Pins | Schöner Wurf! | Für deine Verhältnisse. |
| Tennisball im Netz | Netz! | Das steht da seit Spielbeginn. |
| Bunker | Im Bunker! | Soll ich dir noch ein Förmchen bringen? |
| Dritter Strike im Baseball | Drei Strikes! Aus! | Du kannst den Schläger unbenutzt zurückgeben. |
| Rundenende | Pause! | Wovon denn? |
| Sieg von General Ted | General Ted gewinnt! | Wie vor Spielbeginn schriftlich festgehalten. |

## Im Spiel

Unter **Einstellungen** lässt sich der Kommentar auf **Bissig**, **Nur Rufe** oder **Aus** stellen. Der Regler für die Stimme startet bei 80 Prozent. Die optionalen Untertitel zeigen die Pointe erst nach dem Ausruf. Die Hörprobe im Menü wechselt zwischen fünf Sportszenen und vier Siegesansagen. Beide MP3-Vorschauen enthalten den Ton aus dem Spiel.

Die Sportmodule melden Ereignisse über `say` und `sound` an [main.js](main.js). Die [Sprachsteuerung](core/announcer.js) legt eine Pause von 155 Millisekunden zwischen Ruf und Nachsatz. Wenn gerade jemand spricht, entfallen weniger wichtige Kommentare. Die Ringrichteransagen haben Vorrang. Für normale Nachsätze gelten mindestens 4,4 Sekunden Abstand, für dieselbe Situation 16 Sekunden. Die Varianten wechseln im Lauf der Sitzung. Die Siegerehrung wartet auf die letzte Ansage. In einem Einzelduell mit Standardnamen wählt der Sprecher einen von zwölf Nachsätzen, passend zur siegreichen und zur unterlegenen Figur. Gewinnt beispielsweise Diana gegen Martin, sagt er «Martin, deine Ausrede steht noch vom letzten Mal im Protokoll.» Bei eigenen Namen entfallen die persönlichen Sticheleien. Training, Gleichstand, Doppel und Meisterschaft behalten ihre eigenen Ansagen.

Der [Audiomischer](core/audio.js) startet nach einer Eingabe. Er erzeugt Musik, Publikum und Sportgeräusche im Browser. Die drei getrennten Spuren für Musik, Effekte und Stimme laufen durch einen gemeinsamen Kompressor. Während eines Kommentars sinkt die Verstärkung der ersten beiden Spuren auf 36 Prozent. Die Rückkehr zum normalen Pegel hat eine Zeitkonstante von 240 Millisekunden. Die Sprachspur filtert tiefe Frequenzen unter 82 Hz, hebt den Bereich um 2,45 kHz leicht an und dämpft die Höhen über 5,9 kHz. Eine Pause oder ein Sportwechsel beendet noch laufende Ansagen. Die Optionen liegen im Browserspeicher unter `nfs.1.options`.

## Herkunft und Erzeugung

Alle Texte wurden für Nassfutter Sports geschrieben. Die deutsche Stimme wurde lokal mit Piper und [de_DE-thorsten-high](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/high) synthetisiert. Die [Modellkarte](https://huggingface.co/rhasspy/piper-voices/blob/main/de/de_DE/thorsten/high/MODEL_CARD) führt den Trainingsdatensatz [Thorsten Voice](https://github.com/thorstenMueller/Thorsten-Voice) unter CC0 und die Vortrainingsstimme Lessac auf. Musik, Sprachaufnahmen und Effekte von Nintendo sind nicht enthalten.

Das Spiel verwendet ausschliesslich lokale Dateien. Die sechs [MP3-Dateien](assets/stimmen) belegen zusammen rund 2,28 MB. Für jede Sportart wird beim Öffnen des Spielhinweises eine Datei vorbereitet. Die Schlussansagen liegen separat. Der Browser behält komprimierte Daten bis zum Neuladen der Seite. Dekodiert hält die Sprachsteuerung nur die aktuelle Sportart und die Schlussansagen vor. Bei Ladefehlern läuft die Partie weiter und eine spätere Ansage kann den Download erneut versuchen.

Nur zur Neuproduktion der Stimme werden die Modelldateien `de_DE-thorsten-high.onnx` und `de_DE-thorsten-high.onnx.json` zusammen in einem lokalen Ordner sowie eine Python-Umgebung benötigt. Im Projektverzeichnis mit aktivierter separater Umgebung ausführen.

```sh
python -m pip install piper-tts==1.9.2 numpy==2.2.6 lameenc==1.9.0
python -B nassfutter-sports/tools/sprecher.py pfad/zum/modell/de_DE-thorsten-high.onnx
python -B nassfutter-sports/tests/sound.py
```

In `LINES` steht der Ruf jeweils vor seinen möglichen Nachsätzen. Die Einträge `duel01` bis `duel32` enthalten nur Nachsätze. Ihre Ziffern bezeichnen Sieger und Verlierer in der Reihenfolge Martin, Diana, Lara und Ted, beginnend bei null. `SPOKEN` steuert die Aussprache einzelner Begriffe unabhängig vom sichtbaren Text. Der Generator schneidet Stille ab, passt Tonhöhe und Pegel an und schreibt Mono-MP3 mit 22,05 kHz und 64 kbit/s. Beim Neugenerieren können sich die Zeiten ändern. Die MP3-Dateien und [Schnittmarken](core/stimmen.js) deshalb gemeinsam aktualisieren. Bei Textänderungen auch die Beispiele und die erwarteten Anzahlen im Test prüfen. Die Pegelberechnung ignoriert leise Pausen in 40-ms-Fenstern. [hoerproben.py](tests/hoerproben.py) nimmt die beiden Vorschauen mit Chrome und FFmpeg auf. Der Pfad zu FFmpeg kann über `FFMPEG` gesetzt werden.

## Prüfung

Der [Tontest](tests/sound.py) braucht dieselbe Browserumgebung wie die [übrigen Tests](README.md#prüfungen). Er dekodiert die sechs Dateien in Chrome, kontrolliert die 195 Abschnitte für 86 Ereignisse und zwölf Duellvarianten auf Dauer, Überlappungen und Signalpegel und löst Spielsituationen in allen fünf Sportarten aus. Er prüft ausserdem die Hörprobe, die zeitversetzten Untertitel, die Einstellungen, Pausen, die Priorität des Anzählens und die Erholung nach einem Ladefehler. Die zweite Browserprüfung [field.py](tests/field.py) spielt einen Single, ein Double Play und einen Fly Out mit Seitenwechsel.

Eine Messung mit dem FFmpeg-Filter `ebur128=peak=true` ergab für die sechs Sprachdateien −19,4 bis −19,1 LUFS integriert. Die Sportvorschau erreicht −13,3 LUFS und −0,9 dBTP, die Duellvorschau −12,8 LUFS und −1,3 dBTP. Das sind Messwerte der gespeicherten Dateien. Die Verständlichkeit, Betonung und Wiedergabe auf dem Handy müssen noch nach Gehör beurteilt werden.
