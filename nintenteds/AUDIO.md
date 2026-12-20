# NINTENTEDS · Ton und Lizenzen

[Zur Hörprobe](tools/hoerprobe.html) · Vier Hörpositionen und acht Einzelgeräusche lassen sich direkt im Browser vergleichen. Das Werkzeug lädt keine Spieldaten und fordert keine Mikrofonfreigabe an.

## Woher Teds Stimme kommt

Im gesichteten Stand von CATGPT (d9f4e9b) erzeugt `src/audio.js` die Miau-Melodie und die Effekte mit Web Audio. `AUDIO.md` nennt «Bruder Jakob» als Vorlage. Im Git-Dateibestand fand sich keine Tonaufnahme des echten Ted. NINTENTEDS hat eine eigene Musik, verwendet Aufnahmen anderer Katzen und ergänzt sie mit synthetischen Körpergeräuschen. Die Stimme ist eine Interpretation.

Die 25 MP3-Dateien in [assets/audio/](assets/audio/) sind unveränderte Kopien der bereits bearbeiteten Tondateien aus [TALKING TED](../talking-ted/credits/Credits.txt). Alle Lizenzangaben gelten für die jeweiligen Aufnahmen. Beim Weitergeben der Dateien die Urheber, Quellen, Bearbeitungen und Lizenzlinks mitführen. Die Klanggestaltung während des Spiels umfasst Ausschnitte, Hüllkurven, veränderte Wiedergaberaten, Filter und räumliche Mischung.

### Aufnahmen unter Creative Commons mit Namensnennung und Weitergabe unter gleichen Bedingungen

Die folgenden drei Aufnahmen wurden für TALKING TED geschnitten, ein- und ausgeblendet, im Pegel angepasst, mit Hoch- und Tiefpass sowie spektraler Rauschminderung bearbeitet und als MP3 gespeichert. Für jede bearbeitete Aufnahme gilt die beim Original vermerkte Lizenz.

| Datei | Urheber und Quelle | Lizenz |
| --- | --- | --- |
| [katze_miau.mp3](assets/audio/katze_miau.mp3) | Dcrosby · [Meow.ogg](https://commons.wikimedia.org/wiki/File:Meow.ogg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [katze_betteln.mp3](assets/audio/katze_betteln.mp3) | Yair Haklai · [Audio file of cat meowing.ogg](https://commons.wikimedia.org/wiki/File:Audio_file_of_cat_meowing.ogg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [katze_schnurren.mp3](assets/audio/katze_schnurren.mp3) | Sgerbic · [Cat Purring.ogg](https://commons.wikimedia.org/wiki/File:Cat_Purring.ogg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |

### Aufnahmen unter [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)

Die Studiofassungen enthalten Ausschnitte mit angepassten Pegeln. `slide` und `water` wurden zusätzlich gefiltert und an den Rändern weich ein- und ausgeblendet.

| Dateien ohne Endung | Urheber und Quelle |
| --- | --- |
| mew, mrr | Kerzoven · [Cat Purr & Meow](https://opengameart.org/content/cat-purr-meow) |
| bite1, bite2, bite3 | qubodup · [Eating With Open Mouth](https://freesound.org/people/qubodup/sounds/210426/) |
| crunch | BorzSounds · [Eating Sound Effects](https://freesound.org/people/BorzSounds/sounds/843304/) |
| blob0, blob1 | MrFossy · [erste](https://freesound.org/people/MrFossy/sounds/589491/) und [zweite Aufnahme](https://freesound.org/people/MrFossy/sounds/589512/) |
| drop0, drop1, drop2 | GammaGool · [Tropfen](https://freesound.org/people/GammaGool/sounds/860797/) |
| step0, step1, step2 | mikeask · [Steps in wood floor](https://opengameart.org/content/steps-in-wood-floor) |
| bird | syncopika · [Bird chirping sounds](https://opengameart.org/content/bird-chirping-sounds) |
| water, paper, switch, relay | laleksic · [Various Sound Effects](https://opengameart.org/content/various-sound-effects) |
| wood, wood2, slide | rubberduck · [100 CC0 metal and wood SFX](https://opengameart.org/content/100-cc0-metal-and-wood-sfx) |

## Klanggestaltung und Schnittstellen

[core/audio.js](core/audio.js) stellt mit `createAudio()` einen Mixer pro Besuch bereit. `unlock()` wird aus einer Eingabe heraus aufgerufen. `resume()` allein legt vor der ersten Eingabe keinen Kontext an. Lautstärken zwischen 0 und 1 für `master`, `voice`, `purr`, `ambience`, `toys`, `music` und `ui` über `setVolumes` setzen. `suspend()` pausiert den Kontext und beendet das Mikrofon. `dispose()` schliesst ihn.

- Das Schnurren kombiniert einen überblendeten Aufnahmezyklus, einen unregelmässigen Impulszug um 25 Hz mit hörbaren Oberwellen und ein leises Luftgeräusch. Teds Atemphase verändert die Tonhöhe der Impulse und die Lautstärke. Die Intensität beeinflusst das Anschwellen und den weichen Ausklang. Ein Filter bei 365 Hz stützt den Klang auf kleinen Lautsprechern.
- Zehn Miau-Varianten und fünf Triller teilen sich vier Aufnahmen. Tempo, Tonhöhenverlauf, Resonanz, Lautstärke und Höhenanteil unterscheiden sich. Bei Wiederholung wechselt die Quellaufnahme. Pro 24 ms erhält der Kiefer einen interpolierten Wert aus der Energie des tatsächlich gespielten Ausschnitts. Schritte und Zungenbewegungen werden vom Modell gemeldet. Die Zahl der benannten Ereignisse beschreibt die Ansteuerung und umfasst keine 55 unterschiedlichen Aufnahmen.
- Bei beweglichen Spielzeugen meldet [`advance`](toys/mechanics.js) den stärksten Aufprall eines Schritts. Erst über 1,08 m/s fordert [das Spiel](toys/free.js) mit `impact` einen kurzen Aufsetzer an. Die Geschwindigkeit begrenzt den Pegel, Parkett, Fliesen, Teppich und Gras bestimmen Klangfarbe und Lautstärke. Das Geräusch läuft auf dem Spielzeugkanal und hat eine eigene Wiederholungssperre, damit eine Pfotenberührung unmittelbar danach hörbar bleibt. [Die Modellprüfung](tests/throws.test.mjs) zählt gemeldete Aufpralle und prüft die an den Mixer übergebenen Werte. Die Zahl hörbarer Einsätze hängt auch von Stummschaltung, Wiederholungssperre und verfügbaren Stimmen ab.
- Die Funktion `update` erhält unter anderem `distance` in Metern, `pan` von −1 bis 1, Atemphase und Schnurrstärke von 0 bis 1, Raum von Kamera und Katze, Wetter, Uhrzeit und Musikszene. Eine Wand dämpft Höhen und Pegel. Die frühe Reflexion und das Umgebungsgeräusch ändern sich je nach Raum. Während einer Katzenstimme sinkt die Hintergrundmusik ab. Maximal 24 kurzlebige Quellen laufen gleichzeitig oder sind eingeplant. Dazu kommen die kontinuierlichen Schichten für Wetter und Schnurren. Die Ausgangsstufe komprimiert Pegelspitzen und begrenzt das Summensignal oberhalb eines Betrags von 0,64 mit einer weichen Kennlinie. Die Pegelmessung erfasst links und rechts getrennt.
- Die Musik besteht aus acht wechselnden 6/8-Takten mit Melodie, Bass, Zupf- und Streichstimme. Klavier, Glocken und Saiten verwenden eigene Obertonreihen. Die Varianten `menu`, `morning`, `afternoon`, `play`, `garden`, `evening`, `sleep` und `album` haben eigene Folgen, Tonlagen und Ruhephasen. `success` und `unlock` sind kurze Erfolgsmotive.
- Die optionale Funktion `startMic(callback)` fragt das Mikrofon erst bei bewusstem Einschalten an. Sie erkennt kurze Pegelanstiege relativ zum Ruhepegel, keine Wörter. Der Eingang speist ausschliesslich einen lokalen Analysator. Es gibt keine Aufzeichnung und keinen Upload. `stopMic()` beendet auch eine verspätet erteilte Freigabe. Der Browser verlangt einen sicheren Ursprung wie HTTPS oder localhost.

### Klangereignisse zum Probehören

Der Export `soundNames` führt die Namen für `play(name, {surface, volume})`. Für das Schnurren `update({purr: …})` verwenden.

| Bereich | Namen |
| --- | --- |
| Miauen | greet, expect, hungry, question, sleepy, excited, attention, soft, happy, sad |
| Triller | trill, hello, chirrup, reply, query |
| Körper und Pflege | breath, sniff, yawn, sleep, lick, groom, brush, scratch, tree, chatter |
| Küche | wet, dry, drink, swallow, can, pour |
| Bewegung | step, jump, land mit wood, rug bzw. carpet, tile, grass, sofa oder pillow |
| Spielzeug | box, paper, ball, impact, ring, roll, pop, feather, rustle, toy, bell, mouse, squeak, spring, light |
| Umgebung und Bedienung | bird, drop, thunder, click, success, unlock |

## Erster Prüfstand vom 18. Dezember 2026

Alle 25 Dateien wurden in lokalem Chrome 159 mit Web Audio dekodiert und einzeln auf Länge, Signal und Pegel untersucht. Die Messung ergab 208 592 Byte komprimierte Daten. [tests/audio-storage.test.mjs](tests/audio-storage.test.mjs) prüft zusätzlich den Mixer während der Wiedergabe. Bei diesem früheren Durchlauf wurden alle 55 benannten Ereignisse aufgerufen. Durch die wechselnden Varianten brauchte der Mixer dabei 22 dekodierte Dateien. Es gab keine Dekodierfehler. Über die Messfenster betrug der mittlere Effektivwert des Schnurrens 0,0348 in der Nähe und 0,0076 bei sechs Metern Abstand im anderen Zimmer. Stumm ergab 0. Der höchste beobachtete Momentanwert betrug 0,5625. Es waren höchstens 22 kurzlebige Quellen gleichzeitig aktiv. Ein künstlicher Mikrofoneingang löste genau einmal aus und endete beim Abschalten. Ein echtes Mikrofon, die akustische Wirkung durch menschliches Anhören und die Wiedergabe auf Telefonlautsprechern sind offen.

Für den isolierten Browserlauf ein neues Testprofil auf `http://127.0.0.1:<Port>/nintenteds/tests/?nintenteds-audio-test` verwenden. Dazu im Katalogordner beispielsweise `python -m http.server 8000 --bind 127.0.0.1` starten. Auf eine freie Stelle der lokalen Verzeichnisansicht klicken und in der Konsole `await (await import('./audio-storage.test.mjs')).browserTest()` starten. Er legt eigene Probedaten an, prüft Export und Rückimport eines PNG-Fotos mit Titel und Favorit und setzt nur die Testdaten zurück. Die Node-Prüfungen laufen aus dem Spielordner mit `node --test tests/audio-storage.test.mjs`.


### Nachprüfung des Albums

In Playwright-WebKit 26.6 unter Windows schlug das Speichern einer PNG-Datei als `Blob` zunächst mit `Error preparing Blob/File data to be stored in object store` fehl. [core/storage.js](core/storage.js) legt seither die PNG-Bytes als `ArrayBuffer` in IndexedDB ab. Für die Anzeige und den Download liefert die Schnittstelle ein `Blob` zurück. Danach bestanden derselbe Albumtest und der fehlerhafte Testimport in WebKit und Chrome. In diesem WebKit-Build fehlte die Web Audio API. Dort wurde der Betrieb ohne Ton geprüft. In Chrome liefen die 55 Klangereignisse erneut ohne Dekodierfehler. Die abschliessende Messung ergab 0,0328 in der Nähe, 0,00745 im Nachbarzimmer und 0 bei Stummschaltung.

## Überarbeiteter Mixer und Vergleichsmessung

Die Schnurrspur erhält beim Dekodieren einen sanften Pegelausgleich aus benachbarten 90-ms-Fenstern. Die Berechnung läuft über das Ende der Schleife hinweg. Der zugeladene Anteil blendet weich ein. Die sichtbare Atmung ändert zusätzlich zur Intensität die Geschwindigkeit der Aufnahme. Beim Einatmen löst die ansteigende Brustbewegung das Atemgeräusch aus. Eine Sperre von 1,45 Sekunden verhindert Mehrfachauslösungen während eines Posenwechsels.

Die Entfernungsdämpfung gleitet mit Zeitkonstanten von 140 bis 190 ms zwischen den Räumen. Bei der Auswertung der Kieferspur werden die vom Browser gemeldeten Ausgabelatenzen begrenzt berücksichtigt. Vorbereitete Biss-, Trink- und Schrittgeräusche verkürzen die Wartezeit bis zum ersten Kontakt. Ist ein Geräusch mehr als 120 ms verspätet, entfällt dieser Einsatz. Die Wiederaufnahme wartet ein noch ausstehendes Pausieren ab. Nach einer Systemunterbrechung kann eine neue Eingabe den zuvor freigegebenen Kontext wieder aktivieren. Das Mikrofon bleibt ausgeschaltet.

### Ergebnisse vom 18. Dezember 2026

[tests/audio-signal.mjs](tests/audio-signal.mjs) misst über einen AudioWorklet parallel zum Ausgang. Beide Durchläufe verwendeten denselben Testablauf, eine fest vorgegebene Zufallsfolge und identische Lautstärken. Der Browser war Chrome 159.0.8154.108 mit stummer Geräteausgabe und simulierten Mediengeräten. Auswertung mit 48 kHz, zwei Kanälen und Fenstern von rund 100 ms. Bei der Nahmessung wurden pro Fassung 612 864 Kanalwerte über eine ganze Schnurrschleife erfasst. Die Streuung bezeichnet den Unterschied zwischen dem 90. und dem 10. Perzentil der Fensterpegel.

| Messung | Vorher | Überarbeitet |
| --- | ---: | ---: |
| Spitzenbetrag in 68 cm Entfernung | 0,7894 | 0,7003 |
| Effektivwert in 68 cm Entfernung | 0,0756 | 0,0742 |
| Streuung der Nahpegel | 12,13 dB | 10,26 dB |
| Pegel im Nachbarzimmer bei 6 m relativ zur Nähe | −24,28 dB | −23,10 dB |
| Spitzenbetrag bei wiederholten gleichzeitigen Effekten | 0,7558 | 0,6831 |
| Kanalwerte ab Vollaussteuerung | 0 | 0 |

Die Spitzen der Nahaufnahme fielen bei ähnlichem Effektivwert niedriger aus. Die Nebenraumprobe erfasst nach dem Übergang eine Sekunde. Unter Last beeinflusst die zeitliche Staffelung, wie viele Klänge gleichzeitig zugelassen werden. Im gemessenen Lauf akzeptierte die frühere Fassung 202 und die überarbeitete 193 Auslösungen. Aus diesen kurzen Stichproben folgt keine Garantie für beliebige Spielsituationen.

In einem weiteren Lauf bestanden alle 55 Klangereignisse, sechs unmittelbar aufeinanderfolgende Wechsel zwischen Pausieren und Fortsetzen, die Erkennung einer einzelnen Atemflanke und die Stereoausrichtung. Die stumme Mischung ergab 0. Der Test des Mikrofons nutzte ausschliesslich eine künstliche Web-Audio-Spur. Die separate Hörprobe liess sich bei emulierten 390 × 844 CSS-Pixeln per Touch bedienen. Alle vier Hörpositionen waren wählbar, es gab keinen Aufruf des Mikrofons und keinen Eintrag im lokalen Webspeicher. Eine menschliche Hörabnahme, reale Geräteunterbrechungen und die Ausgabe über echte Smartphone-Lautsprecher bleiben offen.

Für die aktuelle Messung im oben beschriebenen isolierten Testtab `await (await import('./audio-signal.mjs')).measure()` aufrufen. Die Werte schwanken geringfügig mit dem Gerät und dem Zeitpunkt der Audioblöcke.

## Aufprall im Spielzeugkanal am 20. Dezember 2026

Im leeren lokalen Testtab lässt sich die Messung mit `await (await import('./audio-signal.mjs')).measureImpacts()` wiederholen. Der Mixer lädt `wood` und `wood2` bereits bei der Audiofreigabe. In Chrome 159.0.8154.108 mit stummer Geräteausgabe ergab eine Stichprobe bei `volume` 0,55 Spitzenbeträge von 0,05594 auf Parkett, 0,09605 auf Fliesen, 0,02496 auf Teppich und 0,02119 auf Gras. Der stumme Spielzeugkanal ergab 0. Ein Aufsetzer und ein unmittelbar anschliessender Pfotenschlag wurden beide zugelassen. In Pause blieb die Auslösung gesperrt, nach Wiederaufnahme lief der Kontext ohne Dekodierfehler. Die ausgewählten Aufnahmen und Pegel variieren. Die Messung erfasst den Browsermix vor der Ausgabe an Lautsprecher.
