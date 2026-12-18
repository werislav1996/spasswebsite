# Ton in TEDOLUTION

Die deutsche Funkspur umfasst **136 synthetisch erzeugte Sätze** für sechs Rollen. Der Browser spielt sie aus einer lokalen Datei ab. Die Musik entsteht während des Spiels aus **13 Themen**, zwölf aufgenommenen Instrumentalklängen und synthetischen Stimmen. Für Rüstung, Waffen und Umgebung erzeugt Web Audio die Geräusche direkt.

## Funk und Untertitel

[radio.js](radio.js) ordnet die Sätze 71 Spielsituationen zu. Die Rollenbezeichnung und der vollständige Text bilden gemeinsam den Schlüssel in [voice-index.js](voice-index.js). Die Warteschlange unterdrückt Wiederholungen und lässt bei starkem Funkverkehr weniger dringende Meldungen aus. Eine priorisierte Meldung kann eine laufende Zeile ablösen. Daher sind in einem Durchgang je nach Spielverlauf unterschiedlich viele Sätze zu hören.

| Rolle | Sätze | Piper-Modell | Kennung im Modell |
| --- | ---: | --- | --- |
| Ted | 40 | `de_DE-thorsten_emotional-medium` | Ausdruck 4, für ausgewählte Befehle 1 |
| Lara | 36 | `de_DE-mls-medium` | 10 |
| Martin | 33 | `de_DE-mls-medium` | 3 |
| Diana | 25 | `de_DE-mls-medium` | 19 |
| Malachor | 1 | `de_DE-mls-medium` | 6 |
| Garnison | 1 | `de_DE-mls-medium` | 23 |

[tools/voices.py](tools/voices.py) erzeugt die Sätze vor der Auslieferung mit Piper. Für die standarddeutsche Aussprache passt das Skript einzelne Schreibweisen an. Die Untertitel behalten die Schweizer Rechtschreibung. Das Skript kürzt längere Pausen, bearbeitet Tempo, Tonhöhe, Präsenz und Dynamik, gleicht die Pegel an und blendet die Enden aus. Malachors Stimme erhält zusätzlich eine Modulation mit 39 Hz.

[radio.bin](radio.bin) enthält die aneinandergereihten MP3-Clips in Mono mit 22 050 Hz und 80 kbit/s. Der Index hält pro Satz den Start und die Länge in Bytes sowie eine Zeitangabe für die Untertitel fest. Diese Zeitangabe enthält 120 ms Zugabe. Für die Anzeige berücksichtigt das Spiel ausserdem die Textlänge und eine Mindestdauer von 2,32 Sekunden.

[audio.js](audio.js) dekodiert die Clips bei Bedarf und hält bis zu zwölf davon im Speicher. Die Wiedergabe braucht weder ein Sprachmodell im Browser noch einen externen Sprachdienst. Für die Mundbewegung misst `articulation()` den Pegel der laufenden Sprachspur über 44 ms. Damit folgen die Kiefer den Sprechpausen und der Betonung. Einzelne Laute oder Lippenstellungen erkennt das Verfahren nicht.

### Herkunft der Stimmen

* **Ted.** Die [Modellkarte zu Thorsten Emotional](https://huggingface.co/rhasspy/piper-voices/blob/main/de/de_DE/thorsten_emotional/medium/MODEL_CARD) nennt als Datengrundlage [Thorsten Voice von Thorsten Müller](https://github.com/thorstenMueller/Thorsten-Voice) unter [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Die acht Kennungen stehen für unterschiedliche Ausdrucksweisen derselben Stimme.
* **Lara, Martin, Diana, Malachor und die Garnison.** Die [Modellkarte zu MLS](https://huggingface.co/rhasspy/piper-voices/blob/main/de/de_DE/mls/medium/MODEL_CARD) verweist auf den deutschen Teil von [Multilingual LibriSpeech, OpenSLR 94](https://www.openslr.org/94/). Der aus LibriVox-Hörbüchern gewonnene Datensatz steht unter [Creative Commons Namensnennung 4.0 International](https://creativecommons.org/licenses/by/4.0/). Urheber der zugehörigen [Publikation von 2020](https://arxiv.org/abs/2012.03411) sind Vineel Pratap, Qiantong Xu, Anuroop Sriram, Gabriel Synnaeve und Ronan Collobert.

Die Angaben zur Lizenz der Sprachdaten beziehen sich auf die in den Modellkarten ausgewiesenen Datensätze. Die ausgelieferte Sprachbank enthält neu synthetisierte Spieltexte. Die Trainingsaufnahmen und die ONNX-Modelle gehören nicht zur Sprachbank.

## Musik und Originalaufnahmen

Die Partitur in [audio.js](audio.js) legt für jedes Thema Tempo, Bassgang und Melodieintervalle fest. [soundscape.js](soundscape.js) verteilt die Töne auf die Instrumente. Im Hangar stehen lange Streicher- und Orgeltöne im Vordergrund. Steigt die Gefechtsintensität, kommen kurze Cellostriche, Blechbläser und Schlagwerk hinzu. Gromm, Vorax und Malachor haben eigene Themen. Im Siegesmotiv wechselt die Terz von Moll nach Dur.

Die einzelnen Instrumentaltöne stammen aus [VS Chamber Orchestra 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) unter [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). **Sam Gossner und Simon Dalzell** nahmen die Instrumente auf. **Elan Hickler von Soundemote** schnitt die Samples. Die folgende Auswahl ist im [verwendeten Dateibaum der Bibliothek](https://api.github.com/repos/sgossner/VSCO-2-CE/git/trees/440300901dfe9275fd84e0b7763af1f8443ae62e?recursive=1) verzeichnet.

| Kennung | Klang | Ursprüngliche WAV-Datei in der Bibliothek |
| --- | --- | --- |
| `cello` | Celli mit Vibrato | `Strings/Cello Section/susvib/susvib_D2_v3_1.wav` |
| `pulse` | Celli, Spiccato | `Strings/Cello Section/spic/spic_A2_v2_RR1.wav` |
| `viola` | Bratschen, Tremolo | `Strings/Viola Section/trem/Violas_trem_D3_v2_rr1.wav` |
| `violins` | Violinen mit Vibrato | `Strings/Violin Section/susVib/VlnEns_susVib_D3_v2.wav` |
| `horn` | Horn in F | `Brass/F Horn/sus/MOHorn_sus_D2_v2_1.wav` |
| `brass` | Tuba, Staccato | `Brass/Tuba/stac/Tuba3_stac_A#0_v2_rr1_Sum.wav` |
| `organ` | Orgel | `Keys/Organ/Loud/Rode_Man3Open_13.wav` |
| `timpani` | Paukenschlag | `Percussion/Timpani/Timpani1_Hit_v3_rr1_Sum.wav` |
| `roll` | Paukenwirbel | `Percussion/Timpani/Rolls/Timpani2_Roll_v3_rr1_Sum.wav` |
| `bass` | Grosse Trommel | `VSCO 1 Percussion/drums/bass/bdrum3_fff_1.wav` |
| `snare` | Marschtrommel | `VSCO 1 Percussion/drums/snare/drum3_marching/snare3_f_1.wav` |
| `crash` | Becken | `VSCO 1 Percussion/varMetal/Cymbals/clash/crash_hit_mp_loose.wav` |

Für [orchestra.bin](orchestra.bin) wurden die Stereoaufnahmen zu Mono gemischt, am Einsatz zugeschnitten, gefiltert, im Pegel angepasst und ausgeblendet. Die Clips liegen als MP3 mit 22 050 Hz und 96 kbit/s vor. [orchestra-index.js](orchestra-index.js) verzeichnet die Bytebereiche. Das Spiel transponiert die Töne über die Abspielgeschwindigkeit. Dadurch verändern sich bei grossen Intervallen auch Klangfarbe und Länge.

## Lokale Neuerzeugung

Die beiden Werkzeuge benötigen Python ab Version 3.10 mit NumPy und lameenc. [orchestra.py](tools/orchestra.py) liest die WAV-Dateien im oben angegebenen Verzeichnisbaum. Eine erneute Kodierung mit lameenc 1.9.0 ergab identische SHA-256-Prüfsummen für Bank und Index. Für [voices.py](tools/voices.py) sind zusätzlich die Piper-Python-Bindung `piper_tts`, die beiden lokalen ONNX-Modelle mit ihren JSON-Konfigurationen und Node zum Auslesen der Dialoge nötig. Der folgende Aufruf erfolgt im Verzeichnis `tedolution`. Er ersetzt die jeweiligen Banken und Indizes.

```sh
python tools/orchestra.py Pfad/VSCO-2-CE
python tools/voices.py Pfad/de_DE-thorsten_emotional-medium.onnx Pfad/de_DE-mls-medium.onnx
```

## Mischung und Geräusche

Musik, Sprache und Effekte haben getrennte Lautstärkeregler. Während einer Funkmeldung sinkt die Musikverstärkung vom Faktor 0,76 auf 0,32 des eingestellten Werts. Ein Tiefpass bei 5,4 kHz färbt die Stimmen. Ein gemeinsamer Kompressor begrenzt Pegelspitzen.

Die Servos reagieren auf Schritte, Drehungen, Ausweichbewegungen und Schläge. Der Antrieb der Rotationskanone läuft nach. Waffenklänge kombinieren gefiltertes Rauschen und Oszillatoren. Beim Nachladen orientieren sich die mechanischen Impulse an der Dauer der jeweiligen Waffe. Entfernung und Blickrichtung beeinflussen Lautstärke und Stereoposition fremder Geräusche. Innenräume verlängern das Echo.

[Soundscape](soundscape.js) trennt beim Nahkampf den Luftzug während des Ausholens vom Kontakt mit einem Körper. Erst der erste tatsächliche Kontakt einer Schlagfolge löst den schweren Schlagton aus. Ein Fehlschlag gegen eine Wand kann ein Oberflächengeräusch erzeugen. [Die Raumklänge](acoustics.js) unterscheiden Metall, Chitin, Gewebe, Schutzfeld, Kern und Mauerwerk. Die eigene Waffe bleibt in der Mitte. Einschlag und Explosion folgen auch bei Teds eigenen Geschossen der Richtung und Entfernung. Warnungen an Ted haben Vorrang vor weiteren Hintergrundtreffern.

[Die Zeitmarken der drei Auftritte](entrance.js) lösen unter anderem Gromms Fräse, Vorax’ Klauen und Malachors Verriegelungen aus. Bei Malachor sinkt die Musik zwischen 35 und 64 Prozent des Films auf den Faktor 0,055. Beim Überspringen entfallen alle folgenden Marken. Ein bereits laufender Klang kann ausklingen.

## Prüfstand und Grenzen

* Die 136 verschiedenen Zeilen aus [radio.js](radio.js) haben je einen Eintrag im Sprachindex. Chrome konnte alle 136 Sprachclips und alle zwölf Instrumentalaufnahmen dekodieren. Beide Indizes decken ihre Dateien lückenlos ab, mit 4 494 661 Bytes für Sprache und 715 963 Bytes für Instrumente.
* Bei fehlender MP3-Unterstützung oder einem Ladefehler bleiben die aktivierten Untertitel lesbar. Die synthetischen Musikstimmen können unabhängig von der Instrumentenbank spielen, sofern Web Audio verfügbar und freigeschaltet ist.
* Ein vollständiger Hörtest aller Zeilen im laufenden Gefecht steht aus. Die Dekodierprüfung gibt keine Auskunft über Aussprache, Natürlichkeit der Betonung oder Verständlichkeit bei gleichzeitigem Waffenfeuer.
