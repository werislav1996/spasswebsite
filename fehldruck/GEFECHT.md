# FEHLDRUCK · Freies Gefecht, Waffen und Ladungen

[Spiel starten](index.html) · [24 Aufnahmen](previews/gefecht/index.html) · [Kompatibilität und Fundorte](ARSENAL.md) · [Bedienung](TRAINING.md) · [Wirkung und Messwerte](WIRKUNG.md)

Die [Vergleichsgalerie zum Folgeupdate](previews/soldaten/index.html) zeigt die neuen Gesichter, die pegelabgeglichenen Hörproben und beide Flammenvideos. Die folgenden 24 Aufnahmen dokumentieren den Stand von PR #13.

Stand vom 21. Dezember 2026. Grundlage ist `4746f501ddc2b9048724059acda80699cd7f905b` aus `codex/fehldruck-arsenal-2112`. Die Arbeiten liegen im separaten lokalen Branch `codex/fehldruck-gefecht-2112` und betreffen ausschliesslich `fehldruck/`.

## Die erste Runde

1. **Üben** führt direkt zu den drei Wachen. Die Deckung am Start schützt beim Umbau. Mit **Z** ist der Fokus sofort verfügbar. **O** legt die Papierprobe auf. In der Pause kannst du den Spielerschaden ausschalten, die Wachen neu starten, zum Schiessstand wechseln oder eine Zeitprüfung wählen.
2. **3** zieht Falke. Schiesse auf Holz. Öffne **U → Munition**, wähle **Explosivbolzen** und bestätige mit **Übernehmen**. Die Vorschau ändert keinen Bestand. Warte bis zum Einsetzen. **R** lädt diese Sorte weiter. **Esc** verwirft eine offene Vorschau.
3. **Umschalt + 5** zieht den Fernsatz. Mit **U** montierst du den Dämpfer. Am grossen Glas wechselt **B** zwischen 5× und 10×. Im Druckhaus liegt das Gewehr in der oberen Redaktion am Beobachtungsposten in D3 (77/5), im Seehotel bei 38/47.
4. **Umschalt + 9** zieht den Hitzesatz. **B** wechselt zwischen dem langen Strahl und dem kürzeren, breiteren Fächer. Der Fächer verbraucht doppelt so viel. Der Hitzesatz liegt in D4 im Materiallager (70/59) und im Rechenzentrum auf dem Wagen (9/46).
5. Über das Rad erreichst du Rotationsdruck. Vergleiche am selben Brett die Garbe, einen Slug und Dragon’s Breath. Auf Touch öffnet langes Drücken von **⇄** das Rad. Am Pad öffnet langes Drücken des Steuerkreuzes nach oben den Umbau.

## Was geprüft wurde

- **31 Grundmodelle, 32 Plätze im Übungsrad und sechs Varianten.** Die [Modelltabelle](ARSENAL.md) nennt Magazine, Visierung, Trageplätze, Auflagen, Akimbo, Ladungen, Dämpfer und Fundorte. Die Doppel-Korrex ist ein Paar und ein eigener Einstieg im Rad. Die übrigen Direktwahltasten sind unverändert.
- **49 459 Kombinationen.** Der Katalogtest durchläuft die angebotenen Ausbauten mit jeder zulässigen Ladung. Er prüft die Montage, den Mengenvergleich, das serialisierte Werkstattprofil und das deserialisierte Exemplar mit der Waffenprüfung aus dem Spielstand. Separate Prüfungen laden vollständige Partien mitten im Wechsel, beim Einsetzen und mit gemischter Trommel. Die Kombinationen wurden nicht einzeln im Browser angeklickt.
- **954 ältere Sicherungen.** Die Originalrouten aus der Git-Historie erzeugten 55 Serien mit je sechs Kontrollpunkten sowie 624 Stände der Sondereinsätze und der Zweiten Schicht. Beim Durchlauf fiel eine doppelt verwendete MP5-Kennung im alten Hochhaus auf. Nach der Eingrenzung der Bereinigung wurden alle Einsatzgenerationen mit `--side` erneut geprüft. Der Lift und das anschliessende Lüftungsziel `air` bleiben spielbar. Vier aktuelle Kampagnenwege, alle Sondereinsätze, das Hochhaus im Fokus und die Zweite Schicht liefen durch.
- **Waffenstand 5.** [Historische Module aus 3e9acab](tests/waffenstand5.mjs) prüfen die Munitionsübernahme und laufende Projektile. [Lenkflug](tests/lenkflug.mjs) prüft jede Mündung an der Deckung und den Wechsel einer Hofbesetzung. [Dauerfeuer](tests/schwer.mjs) vergleicht die feste Simulation bei 30, 60 und 120 Bildern pro Sekunde.
- **Waffenstand 4.** Der eigene Test mit Originalmodulen aus `4746f50` prüft je vier Situationen mit `paint`, `air` und `baton`, sechs Ladevorgänge bei fliegendem Bolzen, Sicherungsimport, Profile und alte Meisterschaften. Ein zusätzlicher Fall prüft die Standard-Seitenwaffe. Nach erneutem Speichern und Laden bleiben gültige Zustände gleich. Die Dienstplanversion `armory` bleibt unabhängig.
- **Ausgangslage.** Am Ausgangscommit bestanden die 17 vorgegebenen Node-Aufrufe sowie Umbau, Fokus und Spielstandarchiv. Die Papierprobe lief beim Warten auf die Materialausgabe in ein Zeitlimit. Der Test wählt jetzt ausdrücklich den ruhigen Schiessstand und prüft dort die realen Treffer. Die vier vorgegebenen Python-Prüfungen bestanden nach der Überarbeitung über die beschriebenen Läufe.
- **Chrome.** In der [Abnahmeszene](WIRKUNG.md) hörte die Wache die Explosion am Brett. Beim Ausweichen blieb die Rüstung bei 30. Der direkte Kopftreffer erhöhte den Fokus von 100 auf 150. Getestet wurden ausserdem die drei Rotationsdruck-Ladungen, Gas und der Flammenfächer. Der uninstrumentierte lokale Start wurde separat über die Galerie, Üben, beide Direktwahltasten und das Munitionsmenü kontrolliert.
- **Leistung.** Im niedrigen Profil lagen die Bildintervalle vor und nach 180 simulierten Sekunden Mischbetrieb bei 16,7 ms im Median und 16,8 ms am 95. Perzentil. Gleichzeitig belegt waren höchstens 179 von 481 Grafikeinträgen, sechs Flammenfronten und fünf Zonen. Beim separaten [Gefechtslauf](TRAINING.md) stieg das 95. Perzentil von 16,8 auf 17,7 ms. 30 Öffnungen der Materialausgabe liessen die Zahl der Listener, Modelle, Geometrien, Texturen und Programme unverändert.

## Aussagegrenzen

Die Chrome-Läufe nutzten Playwright, synthetische Maus- und Tastaturereignisse, emulierten Touch und ein simuliertes Standard-Gamepad. Die Gefechtsszene lief auf dem Desktop, bei 390 × 844, 844 × 390 und mit Pad. Blick, Anschlag und Takt waren vorgegeben. Die Waffenwahl erfolgte auf Touch über das Rad, beim Pad und teilweise am Desktop über eine vorgegebene Platznummer. Im Pad-Lauf startete ein Mausklick das Training. Zusätzliche Bedienproben liefen bei 320 × 568 und 568 × 320. Physische Mobilgeräte, ein angeschlossener Controller, andere Browser und ein freier menschlicher Durchlauf wurden nicht geprüft.

Die Langläufe nutzten beschleunigte Spielschritte und Stichproben der Bildintervalle in Chrome mit ANGLE/D3D11. Die Werte gelten für diesen Rechner und die dokumentierten Szenen. Messungen über drei Minuten durchgehend in Echtzeit auf einem Mobilgerät stehen aus. Die Aufnahmen sind Standbilder. Es gab keinen Merge und keine Veröffentlichung.

## Ausgeführte Prüfungen

Die folgenden Aufrufe sind relativ zu `fehldruck/` angegeben. Wiederholungen identischer Läufe sind zusammengefasst. Die historische Prüfung benötigt die lokale Git-Historie.

```sh
node tests/arsenal.mjs
node tests/weapons.mjs
node tests/paar.mjs
node tests/ladefolge.mjs
node tests/waffenstand3.mjs
node tests/alt-inventar.mjs
node tests/werkstatt7.mjs
node tests/streuung.mjs
node tests/flugbahn.mjs
node tests/flug-bestand.mjs
node tests/fokus.mjs
node tests/fokusflug.mjs
node tests/fundorte.mjs
node tests/trefferbuch.mjs
node tests/dienst.mjs
node tests/sondereinsaetze.mjs
node tests/sondereinsaetze.mjs tower --fokus
node tests/munition.mjs
node tests/wirkung.mjs
node tests/training.mjs
node tests/beute.mjs
node tests/werksschutz.mjs
node tests/save.mjs
node tests/waffenablage.mjs
node tests/arsenalklang.mjs
node tests/audio-bank.mjs
node tests/archiv.mjs
node tests/combat.mjs
node tests/dienst-wege.mjs
node tests/dienst-trupp.mjs
node tests/gameplay.mjs
node tests/laufbahn.mjs
node tests/mechanik-bestand.mjs
node tests/schicht-ereignisse.mjs
node tests/zweite-schicht.mjs
node tests/waffenstand4.mjs
node tests/waffenstand5.mjs
node tests/schwer.mjs
node tests/lenkflug.mjs
node tests/brandstellen.mjs
node tests/helm.mjs
python -B tests/schwer.py
python -B tests/schwere-modelle.py
node tests/anbauten.mjs
node tests/bestand-waffen.mjs
node tests/audio-fenster.mjs
node tests/dienst6.mjs
node tests/wiederantritt.mjs
node tests/kontrollpunkt.mjs
node tests/arbeitsplatz.mjs
node tests/taktik.mjs
node tests/schwellen.mjs
node tests/schicht-akte.mjs
node tests/postenwechsel.mjs
node tests/route.mjs direkt
node tests/route.mjs leise
node tests/route.mjs erkunden
node tests/route.mjs einsatz
```

```sh
python -B -X utf8 tests/altstaende.py
python -B -X utf8 tests/altstaende.py --side
python -B -X utf8 tests/umbau.py
python -B -X utf8 tests/papier.py
python -B -X utf8 tests/papier.py --gpu
python -B -X utf8 tests/fokus.py
python -B -X utf8 tests/munition.py
python -B -X utf8 tests/werkstatt7.py --gpu
python -B -X utf8 tests/browser.py --gpu
python -B -X utf8 tests/training.py --dauer
python -B -X utf8 tests/wirkung.py --shots previews/gefecht --dauer
python -B -X utf8 tests/wirkung.py --eingaben desktop pad
python -B -X utf8 tests/wirkung.py --eingaben touch-hoch touch-quer
python -B -X utf8 tests/zeitlupe.py --gpu
python -B -X utf8 tests/mechanikbild.py --gpu
python -B -X utf8 tests/modellprobe.py --gpu --bilder previews/gefecht/modelle
python -B -X utf8 tests/audio.browser.py
python -B -X utf8 tests/kimme.py --gpu --format desktop
python -B -X utf8 tests/handgriffe.py --gpu --arsenal --format desktop
python -B -X utf8 tests/kimme.py --gpu --format hoch
python -B -X utf8 tests/handgriffe.py --gpu --arsenal --format hoch
python -B -X utf8 tests/kimme.py --gpu --format quer
python -B -X utf8 tests/handgriffe.py --gpu --arsenal --format quer
```

## Geänderte und neue Dateien

### Spiel, Eingaben und Oberfläche

[actors.js](actors.js) · [assignments.js](assignments.js) · [ausruestung.js](ausruestung.js) · [beute.js](beute.js) · [bilanz.js](bilanz.js) · [combat.js](combat.js) · [controls.js](controls.js) · [dienst-modelle.js](dienst-modelle.js) · [dienst-technik.js](dienst-technik.js) · [dienst-trupp.js](dienst-trupp.js) · [dienst-wege.js](dienst-wege.js) · [dienst.js](dienst.js) · [dienstplan.js](dienstplan.js) · [environment.js](environment.js) · [flugbahn.js](flugbahn.js) · [fokus.js](fokus.js) · [hud.js](hud.js) · [index.html](index.html) · [lauf.js](lauf.js) · [laufbahn.js](laufbahn.js) · [layout.js](layout.js) · [main.js](main.js) · [mission.js](mission.js) · [montage.css](montage.css) · [montage.js](montage.js) · [munition.js](munition.js) · [pickups.js](pickups.js) · [progress.js](progress.js) · [save.js](save.js) · [sicherung.js](sicherung.js) · [space.js](space.js) · [streuung.js](streuung.js) · [strip.js](strip.js) · [style.css](style.css) · [trageplan.js](trageplan.js) · [training.js](training.js) · [trainingsart.js](trainingsart.js) · [trainingshof.js](trainingshof.js) · [waffen-bestand.js](waffen-bestand.js) · [waffenrollen.js](waffenrollen.js) · [weapons.js](weapons.js) · [werkstatt-profil.js](werkstatt-profil.js) · [werkstatt.js](werkstatt.js) · [wirkung.js](wirkung.js) · [world-training.js](world-training.js) · [zielbild.js](zielbild.js)

### Modelle, Effekte und Ton

[arms-anbau.js](arms-anbau.js) · [arms-atelier.js](arms-atelier.js) · [arms-haltung.js](arms-haltung.js) · [arms-ladung.js](arms-ladung.js) · [arms-models.js](arms-models.js) · [arms-optik.js](arms-optik.js) · [arms-posten.js](arms-posten.js) · [arms-punkte.js](arms-punkte.js) · [arms-sonder.js](arms-sonder.js) · [arms-work.js](arms-work.js) · [arms.js](arms.js) · [arsenalklang.js](arsenalklang.js) · [audio.js](audio.js) · [audio/presswerk.py](audio/presswerk.py) · [audio/werk.js](audio/werk.js) · [audio/werk.wav](audio/werk.wav) · [fx.js](fx.js) · [sonderklang.js](sonderklang.js)

### Spielhilfen und Dokumentation

[ARSENAL.md](ARSENAL.md) · [AUFGABEN.md](AUFGABEN.md) · [BEWEGUNGEN.md](BEWEGUNGEN.md) · [FOKUS.md](FOKUS.md) · [GAMEPLAY.md](GAMEPLAY.md) · [GEFECHT.md](GEFECHT.md) · [PHASE-7-8.md](PHASE-7-8.md) · [README.md](README.md) · [STREUUNG.md](STREUUNG.md) · [TON.md](TON.md) · [TRAINING.md](TRAINING.md) · [WAFFEN.md](WAFFEN.md) · [WERKSSCHUTZ.md](WERKSSCHUTZ.md) · [WIRKUNG.md](WIRKUNG.md)

### Automatisierte Prüfungen

[tests/alt-inventar.mjs](tests/alt-inventar.mjs) · [tests/altstaende.py](tests/altstaende.py) · [tests/arsenal.mjs](tests/arsenal.mjs) · [tests/arsenalklang.mjs](tests/arsenalklang.mjs) · [tests/audio-bank.mjs](tests/audio-bank.mjs) · [tests/audio.browser.py](tests/audio.browser.py) · [tests/beute.mjs](tests/beute.mjs) · [tests/browser.py](tests/browser.py) · [tests/dienst.mjs](tests/dienst.mjs) · [tests/flug-bestand.mjs](tests/flug-bestand.mjs) · [tests/flugbahn.mjs](tests/flugbahn.mjs) · [tests/fokus.mjs](tests/fokus.mjs) · [tests/fokusflug.mjs](tests/fokusflug.mjs) · [tests/fundorte.mjs](tests/fundorte.mjs) · [tests/handgriffe.py](tests/handgriffe.py) · [tests/kimme.py](tests/kimme.py) · [tests/ladefolge.mjs](tests/ladefolge.mjs) · [tests/mechanikbild.py](tests/mechanikbild.py) · [tests/modellprobe.py](tests/modellprobe.py) · [tests/munition.mjs](tests/munition.mjs) · [tests/munition.py](tests/munition.py) · [tests/paar.mjs](tests/paar.mjs) · [tests/papier.py](tests/papier.py) · [tests/streuung.mjs](tests/streuung.mjs) · [tests/training.mjs](tests/training.mjs) · [tests/training.py](tests/training.py) · [tests/umbau.py](tests/umbau.py) · [tests/waffenablage.mjs](tests/waffenablage.mjs) · [tests/waffenstand3.mjs](tests/waffenstand3.mjs) · [tests/waffenstand4.mjs](tests/waffenstand4.mjs) · [tests/weapons.mjs](tests/weapons.mjs) · [tests/werksschutz.mjs](tests/werksschutz.mjs) · [tests/werkstatt7.mjs](tests/werkstatt7.mjs) · [tests/werkstatt7.py](tests/werkstatt7.py) · [tests/wirkung.mjs](tests/wirkung.mjs) · [tests/wirkung.py](tests/wirkung.py) · [tests/zeitlupe.py](tests/zeitlupe.py)

### Spielaufnahmen

[previews/gefecht/fernsatz-hof.jpg](previews/gefecht/fernsatz-hof.jpg) · [previews/gefecht/hof-hoch.jpg](previews/gefecht/hof-hoch.jpg) · [previews/gefecht/hof-quer.jpg](previews/gefecht/hof-quer.jpg) · [previews/gefecht/index.html](previews/gefecht/index.html) · [previews/gefecht/ladung-390.jpg](previews/gefecht/ladung-390.jpg) · [previews/gefecht/ladung-844.jpg](previews/gefecht/ladung-844.jpg) · [previews/gefecht/modelle/faecher.jpg](previews/gefecht/modelle/faecher.jpg) · [previews/gefecht/modelle/fernsatz.jpg](previews/gefecht/modelle/fernsatz.jpg) · [previews/gefecht/modelle/funken.jpg](previews/gefecht/modelle/funken.jpg) · [previews/gefecht/modelle/hitzesatz.jpg](previews/gefecht/modelle/hitzesatz.jpg) · [previews/gefecht/modelle/inspektion.jpg](previews/gefecht/modelle/inspektion.jpg) · [previews/gefecht/modelle/munition.jpg](previews/gefecht/modelle/munition.jpg) · [previews/gefecht/modelle/tankpruefung.jpg](previews/gefecht/modelle/tankpruefung.jpg) · [previews/gefecht/modelle/tankwechsel.jpg](previews/gefecht/modelle/tankwechsel.jpg) · [previews/gefecht/modelle/verschluss.jpg](previews/gefecht/modelle/verschluss.jpg) · [previews/gefecht/modelle/wand-fern.jpg](previews/gefecht/modelle/wand-fern.jpg) · [previews/gefecht/modelle/wand-flamer.jpg](previews/gefecht/modelle/wand-flamer.jpg) · [previews/gefecht/modelle/zehnfach.jpg](previews/gefecht/modelle/zehnfach.jpg) · [previews/gefecht/papier-320.jpg](previews/gefecht/papier-320.jpg) · [previews/gefecht/pause-568.jpg](previews/gefecht/pause-568.jpg) · [previews/gefecht/wirkung-bolzen.jpg](previews/gefecht/wirkung-bolzen.jpg) · [previews/gefecht/wirkung-faecher.jpg](previews/gefecht/wirkung-faecher.jpg) · [previews/gefecht/wirkung-fokus.jpg](previews/gefecht/wirkung-fokus.jpg) · [previews/gefecht/wirkung-funken.jpg](previews/gefecht/wirkung-funken.jpg) · [previews/gefecht/wirkung-gas.jpg](previews/gefecht/wirkung-gas.jpg)
