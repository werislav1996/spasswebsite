# Der Platzkommentar

[Hörprobe mit sechs Szenen, rund 20 Sekunden](previews/hoerprobe.mp3) · [Anleitung](README.md) · [Texte bearbeiten](tools/sprecher.py)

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

Unter **Einstellungen** lässt sich der Kommentar auf **Bissig**, **Nur Rufe** oder **Aus** stellen. Der Regler für die Stimme startet bei 80 Prozent. Die optionalen Untertitel zeigen die Pointe erst nach dem Ausruf. Die Hörprobe im Menü wechselt zwischen sechs Beispielen. Beim Abspielen des oben verlinkten MP3-Zusammenschnitts sind die Spieloptionen ohne Wirkung.

Die Sportmodule melden Ereignisse über `say` und `sound` an [main.js](main.js). Die [Sprachsteuerung](core/announcer.js) legt eine Pause von 155 Millisekunden zwischen Ruf und Nachsatz. Wenn gerade jemand spricht, entfallen weniger wichtige Kommentare. Die Ringrichteransagen haben Vorrang. Für normale Nachsätze gelten mindestens 4,4 Sekunden Abstand, für dieselbe Situation 16 Sekunden. Die Varianten wechseln im Lauf der Sitzung. Die Siegerehrung wartet auf die letzte Ansage. Bei selbst vergebenen Namen bleibt der Siegesruf allgemein.

Der [Audiomischer](core/audio.js) startet nach einer Eingabe. Er erzeugt Musik, Publikum und Sportgeräusche im Browser. Die drei getrennten Spuren für Musik, Effekte und Stimme laufen durch einen gemeinsamen Kompressor. Während eines Kommentars sinkt die Verstärkung der ersten beiden Spuren auf 42 Prozent. Eine Pause oder ein Sportwechsel beendet noch laufende Ansagen. Die Optionen liegen im Browserspeicher unter `nfs.1.options`.

## Herkunft und Erzeugung

Alle Texte wurden für Nassfutter Sports geschrieben. Die deutsche Stimme wurde lokal mit Piper und [de_DE-thorsten-high](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/high) synthetisiert. Die [Modellkarte](https://huggingface.co/rhasspy/piper-voices/blob/main/de/de_DE/thorsten/high/MODEL_CARD) führt den Trainingsdatensatz [Thorsten Voice](https://github.com/thorstenMueller/Thorsten-Voice) unter CC0 und die Vortrainingsstimme Lessac auf. Musik, Sprachaufnahmen und Effekte von Nintendo sind nicht enthalten.

Das Spiel verwendet ausschliesslich lokale Dateien. Die sechs [MP3-Dateien](assets/stimmen) belegen zusammen rund 1,92 MB. Für jede Sportart wird beim Öffnen des Spielhinweises eine Datei vorbereitet. Die Schlussansagen liegen separat. Der Browser behält komprimierte Daten bis zum Neuladen der Seite. Dekodiert hält die Sprachsteuerung nur die aktuelle Sportart und die Schlussansagen vor. Bei Ladefehlern läuft die Partie weiter und eine spätere Ansage kann den Download erneut versuchen.

Nur zur Neuproduktion der Stimme werden die Modelldateien `de_DE-thorsten-high.onnx` und `de_DE-thorsten-high.onnx.json` zusammen in einem lokalen Ordner sowie eine Python-Umgebung benötigt. Im Projektverzeichnis mit aktivierter separater Umgebung ausführen.

```sh
python -m pip install piper-tts==1.9.2 numpy==2.2.6 lameenc==1.9.0
python -B nassfutter-sports/tools/sprecher.py pfad/zum/modell/de_DE-thorsten-high.onnx
python -B nassfutter-sports/tests/sound.py
```

In `LINES` steht der Ruf jeweils zuerst. Es folgen null oder mehrere Nachsätze. `SPOKEN` steuert die Aussprache einzelner Begriffe unabhängig vom sichtbaren Text. Der Generator schneidet Stille ab, passt Tonhöhe und Pegel an und schreibt Mono-MP3 mit 22,05 kHz und 64 kbit/s. Beim Neugenerieren können sich die Zeiten ändern. Die MP3-Dateien und [Schnittmarken](core/stimmen.js) deshalb gemeinsam aktualisieren. Bei Textänderungen auch die Beispiele und die erwarteten Anzahlen im Test prüfen. Die Hörprobe ist eine separate Aufnahme des Spielmischers.

## Prüfung

Der [Tontest](tests/sound.py) braucht dieselbe Browserumgebung wie die [übrigen Tests](README.md#prüfungen). Er dekodiert die sechs Dateien in Chrome, kontrolliert die 179 Abschnitte für 84 Ereignisse auf Dauer, Überlappungen und Signalpegel und löst Spielsituationen in allen fünf Sportarten aus. Er prüft ausserdem die Hörprobe, die zeitversetzten Untertitel, die Einstellungen, Pausen, die Priorität des Anzählens und die Erholung nach einem Ladefehler. Hörverständlichkeit und Lautstärke auf konkreten Geräten müssen nach Gehör beurteilt werden.
