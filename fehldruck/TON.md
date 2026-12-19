# FEHLDRUCK · Ton der Nachtschicht

## Musik und Räume

«Nachtsatz» spielt in 96 Vierteln pro Minute. [Die Partitur](audio/partitur.js) setzt jeden zweiten Walzenschlag auf denselben Takt wie die in der Spielsimulation lauten 1,25-Sekunden-Zyklen. Die Basslinie hat acht Takte mit kurzen und ausgehaltenen Tönen. Zum gezupften Bass und zu den Besen kommen bei Verdacht gedämpftes Messing und Felgenschläge, im Kampf versetzte Bassdrums, Snare und Hi-Hat. Nach Entwarnung setzt die Musik aus. Beim Maschinenstopp verstummen Papierbahn, Walzen und das Metrum. Übrig bleiben unter anderem die Werksuhr und das Halsband. Drei abfallende Messingtöne kündigen den Korrektor an. Nach dem Neustart greifen Musik und Presse denselben Puls auf. Am Kiosk bleibt General Teds Schnurren unter dem Regen.

[createAudio](audio.js) mischt sieben Raumtypen. Die Schussantworten variieren in Verzögerung, Pegel und Höhenanteil. Der Blickwinkel steuert die Stereoposition. Entfernung und die Kollisionsprüfung aus [space.js](space.js) dämpfen verdeckte Quellen. Die Dauerschichten blenden über. Einzelne Kontakte wie Tritte, Kette, Kopierer und Luftventil entstehen an Positionen im Spiel. Der Sequenzer plant höchstens 130 ms vor und verwendet keine zusätzlichen Intervalle. Bei Pause hält der Audiokontext, beim Neustart werden Quellen, Schleifen und Automationen freigegeben.

## Herkunft

- [presswerk.py](audio/presswerk.py) erzeugt sämtliche 166 eigenen Effekt- und Instrumentenaufnahmen einschliesslich Raumtexturen. [werk.wav](audio/werk.wav) enthält PCM mit 32 kHz, 16 Bit und einem Kanal. [werk.js](audio/werk.js) verzeichnet die Samplegrenzen. Das Skript verwendet NumPy, Hüllkurven, Resonanzmodelle, Tonhöhenverläufe, gefiltertes Rauschen und deterministische Varianten. Es benötigt kein Ausgangssample.
- Korrex, gedämpfte Korrex, Lettern, Falke, Setzer, Randnotiz, Walze und Spalte haben je vier separat gerenderte Takes. Die Doppel-Korrex verwendet beide Pistolen versetzt. Die Sehne hat eine ausklingende harmonische Reihe, die Flinte mehrere gestaffelte Rauschbänder, das Gewehr eigene verzögerte Echos. Der Aufschlag des Bolzens entsteht beim Kontakt im Spiel. Trommel, Ladegriff, Repetieren und Hülsen werden getrennt ausgelöst.
- [stimmen.py](audio/stimmen.py) vertont die 30 gesprochenen deutschen Zeilen aus [dialogue.js](dialogue.js) lokal mit Piper 1.9.2. [satz.wav](audio/satz.wav) enthält Mono-PCM mit 16 kHz, [stimmen.js](audio/stimmen.js) den Index nach Rolle und Wortlaut. Die Rollenstimmen beruhen auf den Modellen de_DE-thorsten-high und de_DE-kerstin-low. Ihre lokal geprüften Modellkarten nennen [Thorsten-Voice](https://github.com/thorstenMueller/Thorsten-Voice) und [dataset-voice-kerstin](https://github.com/rhasspy/dataset-voice-kerstin) mit CC0. Diana und Lara haben unterschiedliche Geschwindigkeit, Lage und Filterung. Der Korrektor hat eine tiefe Maskenresonanz, die Wache einen schmalen Funkkanal. Es wurden keine Personenstimmen nachgeahmt. Die Modelle gehören nicht zur Auslieferung.
- Ted verwendet die lokalen Ausschnitte mew, mrr und purr von Kerzoven aus [Cat Purr & Meow](https://opengameart.org/content/cat-purr-meow), CC0 1.0, über [clips.js](../assets/audio/clips.js). Siehe [Credits](../assets/audio/CREDITS.txt). Die übrigen Sprach- und Effektclips dieser gemeinsamen Sammlung werden nicht abgespielt.

## Mischung und Prüfung

Die Regler für Gesamtpegel, Musik, Effekte und Dialog wirken auf getrennte Busse. Gesprochene Zeilen senken Musik, Raum und Nebengeräusche ab. Eigene Schüsse und Warnungen haben Vorrang, unter Last werden zuerst leise Reflexionen verworfen. Maximal 42 Einzelquellen stehen neben separat verwalteten Atmosphärenschleifen. Kompressor und eine weiche Spitzenbegrenzung liegen vor der Hauptlautstärke. Die beiden PCM-Bänke laden bereits vor dem ersten Schuss. Der erste Nutzerkontakt entsperrt die Ausgabe und startet die Dekodierung der drei Katzenlaute.

Vom Stammverzeichnis der Spielbibliothek aus ausführen. Die Browserprüfung benötigt Python, Playwright und lokal installiertes Chrome.

~~~powershell
node fehldruck/tests/audio-bank.mjs
python -X utf8 fehldruck/tests/audio.browser.py
node fehldruck/tests/audio-bank.mjs --blind "$env:TEMP\fehldruck-hoerprobe.wav"
~~~

Die optionale Blindprobe schreibt sieben zufällig angeordnete Schüsse mit jeweils zwei Sekunden Platz. Der Lösungsschlüssel steht in der gleichnamigen Datei mit angehängtem .txt. Bereits bestehende Dateien werden geschützt.

Die technische Prüfung am 19. Dezember 2026 ergab für den untersuchten Stand folgende Resultate.

| Prüfung | Ergebnis |
| --- | --- |
| PCM-Grenzen, Inhalt, vier verschiedene Takes, Wortlautindex, Einsatz der Instrumente und Maschinenstille | Bestanden. 166 eigene Klänge und 30 gesprochene Zeilen. Die grösste gemessene Verzögerung bis zur Amplitude 2000/32768 in den Schussdateien betrug 0,281 ms. Dies misst den Dateianfang, die Audiolatenz des Geräts ist separat. |
| Chrome 159.0.8154.108, Desktop 1366 × 768 und emuliertes Mobilformat 740 × 360 | Bestanden. Alle 199 Clips einschliesslich Ted geladen. Ausgabe auch über eine auf Mono eingestellte Messstelle bei 9 % Hauptpegel geprüft. Raumwechsel, Unterbrechung und Fortsetzen erfolgreich. |
| Last und Wiederholung | Bestanden. Nach 90 konkurrierenden Metallkontakten starteten alle acht angeforderten Spielerschüsse sowie die Warnung. Obergrenze 42 eingehalten. Nach drei Neustarts am selben Ort jeweils vier Atmosphärenschleifen. |
| Menschliche Blindprobe, Bewertung der Aussprache und Lautsprecher eines echten Telefons | Nicht geprüft. Pegel, Dateiunterschiede und gestartete Quellen belegen keine subjektive Verständlichkeit. |

Nur für eine Neuproduktion der ausgelieferten Dateien werden NumPy, Piper und beide lokalen ONNX-Modelle mit Konfigurationsdateien benötigt. Die Sprachsynthese kann bei einer erneuten Aufnahme leicht abweichen.

~~~powershell
python -X utf8 fehldruck/audio/presswerk.py
python -X utf8 fehldruck/audio/stimmen.py $env:THORSTEN_ONNX $env:KERSTIN_ONNX
~~~
