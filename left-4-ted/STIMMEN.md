# LEFT 4 TED · Stimmen und Klangquellen

## Was im Spiel zu hören ist

Die vier Figuren reagieren auf Spielereignisse. Die gesprochenen Rufe sind synthetische Rollenstimmen. Sie imitieren keine Person aus dem Freundeskreis. Fotos und Namen aus dem Spiel wurden für die Sprachsynthese nicht benötigt. Weder private Sprachaufnahmen noch Audiodateien aus fremden Spielen wurden verwendet.

| Figur | Umsetzung |
| --- | --- |
| Martin | Tiefe Stimme mit dem deutschen Piper-Modell [Thorsten High](https://huggingface.co/rhasspy/piper-voices/blob/main/de/de_DE/thorsten/high/MODEL_CARD). Das Modellblatt nennt für den deutschen Datensatz [Thorsten-Voice](https://github.com/thorstenMueller/Thorsten-Voice) CC0 und beschreibt die Vortrainierung. |
| Diana | Ruhigere, tiefer abgestimmte Version von [Kerstin Low](https://huggingface.co/rhasspy/piper-voices/blob/main/de/de_DE/kerstin/low/MODEL_CARD). Das Modellblatt nennt für [dataset-voice-kerstin](https://github.com/rhasspy/dataset-voice-kerstin) CC0. |
| Lara | Dasselbe deutsche Grundmodell wie Diana, mit höherer Tonlage, anderem Sprechtempo und eigenen Formulierungen. |
| Ted | [audio-voices.js](audio-voices.js) erzeugt seine Laute aus periodischen Impulsen, Rauschen und Resonanzfiltern. Die Kontur ändert sich bei Gefahr. Der Untertitel nennt den Anlass. |

Der Spieltext und die 26 Einsätze je menschlicher Figur sind in [left-4-ted-speech.py](../tools/left-4-ted-speech.py) festgelegt. Die drei Rollen haben zusammen 78 Einträge. Dazu gehören die fünf Spezialgegner, Hilferufe, Befreiung aus der Schutzkammer, Aufhelfen, Alarm und die Schritte der drei Rettungen. Für die Freigabe der Bremse gibt es einen Ruf an der Raste.

## Erzeugung und Auslieferung

Die Aufnahmen entstanden lokal mit Piper 1.9.2. Dafür wurden die beiden Modellpaare aus [thorsten/high](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/high) und [kerstin/low](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/kerstin/low) jeweils als `.onnx` und `.onnx.json` verwendet. Die beiden Modelle, Piper und die temporären WAV-Dateien werden nicht mit dem Spiel ausgeliefert.

Für eine neue Aufnahme werden Python 3.10 mit `audioop`, NumPy und `piper-tts` sowie ein lokaler Ordner mit den vier Modelldateien benötigt. `$env:L4_MODELS` muss dafür auf diesen Ordner zeigen. Eine neue Synthese kann in der Aussprache leicht abweichen. Die aktuellen Clips müssen für einen gewöhnlichen Offline-Bau nicht neu erzeugt werden.

```powershell
python -X utf8 tools/left-4-ted-speech.py $env:L4_MODELS --wav "$env:TEMP\left-4-ted-stimmen"
node tools/left-4-ted-offline.cjs
node tools/left-4-ted-offline.cjs --check
python -X utf8 tests/left-4-ted-departure.browser.py
```

[voices.js](voices.js) speichert Wortlaut und je einen unabhängigen IMA-ADPCM-Block in Mono mit 16 kHz. [speech.js](speech.js) entpackt einen Ruf beim ersten Gebrauch und hält ihn im jeweiligen Audiokontext bereit. Die Website und die [Offline-Datei](Left-4-Ted-offline.html) brauchen dafür weder einen Sprachdienst noch einen zusätzlichen Abruf. Die prozeduralen Ersatzlaute für Menschen bleiben verfügbar, falls kein passender Clip existiert.

## Stimmen der Infizierten

Die Gegnerlaute in [audio-infected.js](audio-infected.js) entstehen aus selbst programmierten Stimmpulsen, Resonanzen, gefiltertem Rauschen und kurzen Geräuschfolgen. Normale Infizierte besitzen vier Profile, die fünf Spezialtypen je ein eigenes. Die Auswahl hängt von der Figur und ihrem Zustand ab. Es sind keine Sprecheraufnahmen nötig. Die Klänge stehen auch in der Einzeldatei zur Verfügung.

Unter **Infizierte** lassen sich Ruf und Angriff einzeln anhören. Die [verdeckten Hörproben](TESTS.md#runde-4a) trennen die Erkennung des Gegners von der Verständlichkeit eines gesprochenen Teamrufs.

## Musik und Geräusche

[audio-score.js](audio-score.js) enthält drei eigene Motive mit synthetisierten Instrumenten und einem eigenen Einsatz für den Koloss. [audio.js](audio.js) erzeugt die Waffen, Gefahren, Schritte, Wetterschichten, Fahrzeugantriebe und Türgeräusche in Web Audio. Die Kampagnen verwenden keine vorproduzierte Hintergrundmusik. Die Einstellungen trennen Teamstimmen, Infizierte, Umgebung mit Waffen und Musik. Ältere Spielstände verwenden beim Umstieg für die beiden Stimmregler den bisherigen Effektpegel. Teamruf und Springer lassen sich einzeln probehören. Raumtyp und Verdeckung beeinflussen den Klang. Rolltor, Lift, Notstrom, Brücke und Rauchabzug richten sich nach dem tatsächlichen Auftrag und seiner Restzeit.

Die [Messungen](TESTS.md#runde-3) prüfen Pegel, Priorität und die Wiedergabe bei unterbrochener Verbindung. Die Erkennung der Figuren und einzelner Warnwörter durch Menschen unter Gefechtslärm bleibt offen.
