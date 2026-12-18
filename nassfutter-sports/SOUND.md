# Der Platzkommentar

[Sechs Sportszenen, 20 Sekunden](previews/hoerprobe.mp3) · [Vier Duellsprüche, 20 Sekunden](previews/duelle.mp3) · [A/B-Entwurf](HOERVERGLEICH.html) · [Anleitung](README.md) · [Texte bearbeiten](tools/sprecher.py)

Der Platzsprecher verkündet zuerst das Ergebnis. Nur wenn bis zum nächsten Zug Zeit bleibt, setzt er eine trockene Bemerkung nach. Beim Anzählen und bei schnellen Wechseln bleibt es beim kurzen Ruf.

| Situation | Ruf | Möglicher Nachsatz |
| --- | --- | --- |
| Letzter Strike | Strike! | War das Absicht? |
| Tennisball im Netz | Netz! | Kein Nachsatz vor dem neuen Aufschlag |
| Putt im Training | Schöner Putt! | Kein Nachsatz vor der nächsten Übung |
| Home Run mit Wiederholung | Home Run! | Der gehört jetzt dem Nachbarn. |
| Rundenende | Pause! | Wovon? |
| Diana besiegt Martin | Diana gewinnt! | Martin, das zählt auch ohne deine Unterschrift. |

## Im Spiel

Unter **Einstellungen** lässt sich der Kommentar auf **Bissig**, **Nur Rufe** oder **Aus** stellen. Die Stimme startet bei 80 Prozent. Die Hörprobe wechselt bei jedem Tippen zur nächsten von zwölf Situationen. Hier sind auch längere Pointen hörbar. Die Untertitel zeigen den Nachsatz erst nach dem Ausruf. Die beiden MP3-Vorschauen wurden am Ausgang des Spielmischers aufgenommen. Der separate A/B-Entwurf enthält die vorangegangenen Sprach- und Geräuschskizzen.

Die fünf Sportmodule melden Ereignisse an [main.js](main.js). Die [Sprachsteuerung](core/announcer.js) zieht von der [verfügbaren Zeit](core/commentary.js) die Ladezeit, den Vorlauf und 150 ms Reserve ab. Vor dem Nachsatz liegen je nach Szene weitere 220 bis 340 ms. Die Wiederholung im Baseball gibt die tatsächliche Dauer mit. Wer überspringt, blendet die Stimme aus. Der letzte Bowlingwurf, das letzte Loch und entscheidende Tennis- oder Baseballpunkte haben bis zum Podest mehr Zeit als ein normaler Zug. Anzählen und Rundenwechsel haben Vorrang. Normale Pointen liegen mindestens 12 Sekunden auseinander, derselbe Text ist 60 Sekunden gesperrt. Die Siegerehrung hat 16 persönliche Nachsätze für die zwölf Duelle mit Standardnamen. Bei eigenen Namen, Doppel, Gleichstand und Meisterschaft gelten eigene Ansagen.

Unter **Mischung** lassen sich Musik, Treffer, Publikum und Menütöne einzeln regeln. Der [Audiomischer](core/audio.js) erzeugt die Geräusche und zwei achttaktige Musikphrasen lokal mit Web Audio. Beim Bowling steuern Weg, Tempo und seitliche Lage das Rollgeräusch bis zur Rinne oder zum ersten Pin. Die weiteren Pinimpulse bestimmen Lautstärke und Position. Golf unterscheidet Schläger, Boden und Becher. Zuschauergruppen reagieren mit 80 bis 300 ms Versatz.

Während des Kommentars sinkt die Verstärkung der Musik auf 48 Prozent, des Publikums auf 63 Prozent und der Kontakte auf 89 Prozent. Die Menütöne bleiben unverändert. Die Rückkehr zum normalen Pegel hat eine Zeitkonstante von 250 ms. Die Sprachspur filtert unter 82 Hz, hebt den Bereich um 2,45 kHz leicht an und dämpft die Höhen über 5,9 kHz. Alle Spuren laufen durch einen gemeinsamen Kompressor. Pause, Abbruch und Sportwechsel beenden ausstehende Ansagen. Die Optionen liegen unter `nfs.1.options`.

## Herkunft und Erzeugung

Alle Texte wurden für Nassfutter Sports geschrieben. Die deutsche Stimme wurde lokal mit Piper und [de_DE-thorsten-high](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/high) synthetisiert. Die [Modellkarte](https://huggingface.co/rhasspy/piper-voices/blob/main/de/de_DE/thorsten/high/MODEL_CARD) führt den Trainingsdatensatz [Thorsten Voice](https://github.com/thorstenMueller/Thorsten-Voice) unter CC0 und die Vortrainingsstimme Lessac auf. Musik, Sprachaufnahmen und Effekte von Nintendo sind nicht enthalten.

Das Spiel verwendet ausschliesslich lokale Dateien. Die sechs [MP3-Dateien](assets/stimmen) belegen zusammen rund 2,99 MB. Für jede Sportart wird beim Öffnen des Spielhinweises eine Datei vorbereitet. Die Schlussansagen liegen separat. Der Browser behält komprimierte Daten bis zum Neuladen der Seite. Dekodiert hält die Sprachsteuerung nur die aktuelle Sportart und die Schlussansagen vor. Bei Ladefehlern läuft die Partie weiter und eine spätere Ansage kann den Download erneut versuchen.

Nur zur Neuproduktion der Stimme werden die Modelldateien `de_DE-thorsten-high.onnx` und `de_DE-thorsten-high.onnx.json` zusammen in einem lokalen Ordner sowie eine Python-Umgebung benötigt. Im Projektverzeichnis mit aktivierter separater Umgebung ausführen.

```sh
python -m pip install piper-tts==1.9.2 numpy==2.2.6 lameenc==1.9.0
python -B nassfutter-sports/tools/sprecher.py pfad/zum/modell/de_DE-thorsten-high.onnx
python -B nassfutter-sports/tests/sound.py
```

In `LINES` steht der Ruf jeweils vor seinen möglichen Nachsätzen. Die Einträge `duel01` bis `duel32` enthalten nur Nachsätze. Ihre Ziffern bezeichnen Sieger und Verlierer in der Reihenfolge Martin, Diana, Lara und Ted, beginnend bei null. `SPOKEN` steuert die Aussprache einzelner Begriffe unabhängig vom sichtbaren Text. Der Generator schneidet Stille ab, passt Tonhöhe und Pegel an und schreibt Mono-MP3 mit 22,05 kHz und 80 kbit/s. Beim Neugenerieren können sich die Zeiten ändern. Die MP3-Dateien und [Schnittmarken](core/stimmen.js) deshalb gemeinsam aktualisieren. Bei Textänderungen auch die Beispiele und die erwarteten Anzahlen im Test prüfen. Die Pegelberechnung ignoriert leise Pausen in 25-ms-Fenstern. [hoerproben.py](tests/hoerproben.py) nimmt die beiden Vorschauen mit Web Audio, MediaRecorder und FFmpeg auf. Der Pfad zu FFmpeg kann über `FFMPEG` gesetzt werden.

## Prüfung

Der [Tontest](tests/sound.py) braucht dieselbe Browserumgebung wie die [übrigen Tests](README.md#prüfungen). Er dekodiert die sechs Dateien im Browser, kontrolliert die 218 Abschnitte für 102 Einträge einschliesslich der zwölf Duelle auf Dauer, Überlappungen und Signalpegel und löst Spielsituationen in allen fünf Sportarten aus. Er prüft ausserdem die Hörprobe, die zeitversetzten Untertitel, die Einstellungen, Pausen, die Priorität des Anzählens und die Erholung nach einem Ladefehler. Die zweite Browserprüfung [field.py](tests/field.py) spielt einen Single, ein Double Play und einen Fly Out mit Seitenwechsel.

Der aktuelle Durchlauf mit Firefox 155 hat alle Abschnitte dekodiert. Die kleinste gemessene Effektivamplitude lag bei 0,071. FFmpeg mit `ebur128=peak=true` ergab für die Sportvorschau −15,3 LUFS und −2,1 dBTP, für die Duellvorschau −14,0 LUFS und −2,4 dBTP. Die Werte gelten für die gespeicherten MP3s. Verständlichkeit und Betonung auf Telefonlautsprechern und Kopfhörern müssen noch nach Gehör beurteilt werden.
