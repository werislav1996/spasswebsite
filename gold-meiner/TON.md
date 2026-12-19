# Ton in GOLD MEINER!

## Musik und Effekte

[sound.js](sound.js) spielt den eigenen «Seilwinden-Swing» mit gezupftem Bass, kurzen Gitarrenschlägen, Banjo, Mundharmonika und Percussion. Die fünf Reviere haben unterschiedliche Tonarten, Akkordfolgen, Tempi und Einsätze. Im Laden spielt die Band langsamer. In den letzten zehn Sekunden macht die Melodie Platz für die Uhr.

Der Ausschwung der Kralle, der Abschuss, das Zuschnappen, ein leerer Versuch und der Einzug lösen unterschiedliche Klänge aus. Material und Art des Fangs bestimmen den Klang der Auszahlung. Die Zündschnur und die Explosion sind getrennt. Bei mehreren Explosionen in enger Folge sinkt der Pegel.

Für die sichtbare Kurbel und die Ratsche gilt derselbe Winkel `(73 − Seillänge) / 26` im Bogenmass. `Sound.update` prüft den tatsächlich zurückgelegten Weg im aktuellen Bild. Beim Einzug schlägt die Ratsche an sechs Stellen pro Umdrehung an. Die Tonhöhe folgt dem Weg pro Simulationssekunde. Unter schwerer Last knarzt die Winde bei jeder halben Umdrehung. Beim Zurückstellen klingt ein leiserer Anschlag. Bei Stillstand und während der Zündschnur setzt kein neuer Kurbelschlag ein. Zünden und Entkommen haben eigene Klänge. Nach dem Laden oder Fortsetzen gibt es keine aufgestauten Schläge.

Die Seite lädt [audio/bank.js](audio/bank.js) vor [sound.js](sound.js). Die Bank enthält die Audiodaten direkt, damit auch der lokale Start über eine entpackte Datei ohne Netzwerkzugriff funktioniert. Ein gemeinsamer Web-Audio-Kontext entsteht beim ersten bedienten Tonstart. Er mischt Musik, Effekte und Stimme getrennt. Der Takt läuft auf der Audiouhr. Pause, Stummschalten und ein ausgeblendeter Tab beenden die laufenden Stimmen und stoppen den Musiktakt.

## Teds Stimme

Die elf vorbereiteten deutschen Aufnahmen stammen unverändert aus dem lokalen Verzeichnis `talking-ted/audio/`. E2 ist die synthetische Stimme «Calm male narrator» von Hangry Labs aus Faster Qwen3-TTS Studio. Sie wurde mit Qwen3-TTS erzeugt. Die Referenz ist in `talking-ted/credits/Ted-E2.json` dokumentiert. Wortlaut, Einsprung und Pegel stammen aus `talking-ted/lines.js`. Tonhöhe und Sprechgeschwindigkeit bleiben erhalten.

| Anlass | Clip aus Talking Ted |
| --- | --- |
| Kleine und grosse Goldfunde | `ja_01.wav`, `kraulen_01.wav` |
| Stein | `nein_01.wav` |
| Futter und Trockenfutter | `nass_01.wav`, `acht_02.wav`, `trocken_07.wav` |
| Karotte und Vogel | `karotte_01.wav`, `vogel_01.wav` |
| Martin und Diana | `abstand_05.wav`, `netz_07.wav` |
| TNT-Fass | `pups_08.wav` |

Die neuen Sprüche zu den Bergbaufunden erscheinen als Text. Eine Sperre lässt zwischen gewöhnlichen Kommentaren sieben bis zehn Sekunden verstreichen. Besondere Fänge können früher zu Wort kommen, sobald die vorige Zeile beendet ist. Die letzten vier verwendeten Sprüche sind für höchstens eine Minute gesperrt. Bei stummem Spiel bleiben die Texte erhalten.

## Weitere lokale Aufnahmen

Sechs kurze MP3-Ausschnitte aus `assets/audio/clips.js` von Nassfutter Studios ergänzen die eigens erzeugten Geräusche. Sie wurden bereits für das Studio gekürzt, gefiltert und im Pegel angepasst. Alle sechs stehen unter [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

- Kerzoven, [Cat Purr & Meow](https://opengameart.org/content/cat-purr-meow), für `mew`, `mrr` und `purr`.
- laleksic, [Various Sound Effects](https://opengameart.org/content/various-sound-effects), für `creak`.
- rubberduck, [100 CC0 metal and wood SFX](https://opengameart.org/content/100-cc0-metal-and-wood-sfx), für `wood` und `clunk`.

## Einzelprüfung

Die isolierte Tonprobe am 17. Dezember 2026 lief mit Playwright und Chrome 159.0.8154.60 unter Windows über `file://`. Alle 17 Aufnahmen wurden dekodiert. Ein AnalyserNode zeigte ein Ausgangssignal für die Menübegleitung und für den E2-Satz «Nimm die Karotte bitte weg.» bei abgeschalteter Musik. Zwei direkt aufeinanderfolgende Karotten lösten nur eine Textzeile aus. Pause und Stummschaltung versetzten den Kontext in den Zustand `suspended`. Nach dem Fortsetzen war ein Signal messbar. Beim abschliessenden Ausschalten der Musik und Abklingen der Effekte waren alle gestarteten Pufferquellen beendet und der Ausgang stumm. Die Probe lief ohne JavaScript-Fehler. Ein Hörtest auf einem physischen Android-Gerät steht aus.

Im Wiederholungstest mit der Spiellogik aus dem ersten Level folgten auf einen zeitlich gesetzten Abschuss die Ereignisse `launch`, `grab/can`, `retract/can` und `deliver/can`. Nach den zusätzlichen Einzelproben waren 161 von 161 gestarteten Pufferquellen beendet.
