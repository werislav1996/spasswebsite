# TEDOLUTION · Entwicklungsstand vom 18. Dezember 2026

[Start und Steuerung](README.md) · [Missionsführung](MISSIONEN.md) · [Kampfbalance](BALANCING.md) · [Gestaltung](ART_DIRECTION.md) · [Ton und Quellen](AUDIO.md)

Die lokale Fassung lässt sich vom Anflug bis zur Aktivierung der Orbitalgeschütze durchspielen. Die vollständige Kampagne wurde mit automatisierter Steuerung durchlaufen. Ausstehend sind die Bewertung durch echte Erstspieler, die Geräteprüfung auf Mobiltelefonen und die künstlerische Endabnahme.

[Waffen und Gegner · Vergleich, technische Änderungen und Messergebnisse](UMSETZUNG.md)

## Überprüfbarer Umfang

| Bereich | Stand | Nachweis |
| --- | --- | --- |
| Spielerfigur | 1 von 1 | Nur General Ted nimmt Spielereingaben an. Gesicht, Modellbau und Bildvergleich in [Figuren](characters/README.md). |
| Begleiter | 3 von 3 | Martin, Diana und Lara. Zusätzlich kämpft die Garnison. [Verhalten](combat/ai.js) |
| Waffen | 12 von 12 Fernkampf, 6 von 6 Nahkampf | Zehn Hauptwaffen, zwei Pistolen und sechs Nahkampfsets. [Werte und Bedienung](BALANCING.md), [Modelle](characters/weapons.js) |
| Fraktionen und Klassen | 3 von 3, jeweils 8 Klassen | 24 reguläre Gegner mit gegenseitiger Feindschaft, getrennten Werten und Erscheinungsbildern. [Arsenal](combat/arsenal.js) |
| Bosse | 3 von 3 | Gromm und Vorax mit je zwei Phasen, Malachor mit drei. [Ablauf und Schwächen](BALANCING.md) |
| Kampagne | 7 von 7 Abschnitten, 43 Ziele | [Missionen](MISSIONEN.md), [Szenen](world/README.md), [Kontrollpunkte](mission.js) |
| Bewegung | 47 anwählbare Zustände, 12 Finisher-Verläufe | [Eigene Schlüsselbilder und Kurven je Zustand](characters/tracks.js) auf gemeinsamem Skelett, [Handgriffe](characters/service.js), [Finisher](characters/clips.js) und Stiefelkontakt auf Stufen. |
| Ton | 13 Themen, 12 Instrumentalaufnahmen, 136 Funkzeilen | [Sechs synthetische Sprecherrollen, Servos, Waffenklänge und Quellen](AUDIO.md). 5 210 624 Bytes MP3-Daten. |
| Physik und Wege | 14 begehbare Seitengebäude, Treppen und Rampen | [Gelände und Mauerwerk](world/README.md), [Gelenke und Panzerplatten](effects/README.md). Je Gebiet zwei Waffenkisten und drei Versorgungskisten. |
| Licht und Regie | Bewegliche Schatten auf Hoch und Ultra, Lichtstreuung ab Mittel | [Atmosphäre](world/atmosphere.js), [Regie](direction.js), [Mündungsfeuer und Explosionen](effects/pyro.js). |
| Benutzeroberfläche | Hauptmenü, Archiv, Rüstkammer, Rekorde, Pause und HUD | [Spielablauf](main.js), [Anzeigen](hud.js), vier Schwierigkeitsgrade, vier Grafikstufen und Automatik |
| Hordenmodus | 3 Arenen, 8 Verbesserungen, Boss alle 5 Wellen | Sieg schaltet die Horde frei. Punkte, bester und letzter Einsatz sowie Gesamtwerte werden pro Arena geführt. Der bisherige Wellenrekord bleibt erhalten. |
| Website | Karte, 2 WebP-Grössen, Spiel- und Rücklink | [Katalog](../index.html), [Test der Website](../tests/catalog-browser.py), [Test des Spiels](tests/browser.py) |

## Umsetzung und Korrekturen

- [x] Studioarchive und lokale CATGPT-Fotoreferenzen gesichtet. Vorhandene Three.js-Bibliothek, Gesichter und den auf Ted abgestimmten Kopf weiterverwendet. Keine Originalfotos aus CATGPT in die Website kopiert.
- [x] Kathedralenplatz als Prüfbereich aufgebaut. Geprüft wurden Schulterkamera, Bewegung, Waffenwirkung, Nahangriff, Zeitlupe, Deckungen, Feuerlicht, HUD und gleichzeitige Berührungen. Modell-, Welt- und Kampfarbeiten liefen teilweise parallel. Es gab keine gesonderte menschliche Abnahme vor Beginn der anderen Abschnitte.
- [x] Unter anderem die Befestigung eines Gürtelteils, Dianas verdecktes Gesicht, Helm- und Waffenproportionen, Licht im Hangar, Brückenseile und den Sichtbereich des Kampfläufers korrigiert. Beim ersten Kameratest fiel eine fehlerhafte Zielwahl im Nahbereich auf. Der Regressionstest unterscheidet ein Ziel zwei Meter vor Ted von einem hinter ihm.
- [x] Flankieren des Schattenläufers, Gegnerdruck bei Malachor und Platzierung der Hordenwellen angepasst. Nach dem ersten kurzen Durchlauf weitere Begegnungen und das Klettern über offene Brückenkanten ergänzt. Beim Anmarsch auf das Schott bereitet der Browser die nächste Umgebung vor.
- [x] Hängende Maustasten ohne Zeigersperre, Eingaben nach der Controllerpause und ungültige gespeicherte Grafikeinstellungen geprüft und behandelt. Der Entwicklungsmodus erhält ein flüchtiges Profil.
- [x] Lokale Auslieferung unter einem Website-Unterpfad, Rückkehr zum Katalog, Start per Einzeldatei und Speicherung getestet.

## Ausbau und Bildkontrolle

Die [Nahaufnahmen und Bewegungsstudien](characters/bewegung.jpg) zeigen Teds neu geformten Fang, Augen, Wangen und 15 400 kurze Deckhaare. Die Rüstkammer stellt zwei Waffen in einer Tabelle gegenüber. Zur Vorführung gehören je nach Waffentyp der Magazinwechsel, die Kühlung oder der Schlagablauf. Die [Galerie der Umgebung](world/README.md) zeigt die Treppe der Seitenkapelle, das Innere und einen brechenden Türpfeiler.

Im Gefecht folgen Figuren, Treffer und Kamera dem Höhenprofil. Nach den ersten Prüfungen wurden die Unterseiten der Türstürze für lose Körper korrigiert und die Splitterwirkung des Standardgewehrs vom grossen Explosionsschaden getrennt. Das Laden eines Kontrollpunkts stellt abgebrochene Bauteile, das Brückennebenfeld, den Zustand der Bastionsmauer und die gekippten Reaktorpfeiler passend zum Missionsziel wieder her.

## Wie gemessen wurde

**Kampagne mit Browser-Spielschleife.** In Chrome auf Veteran erreichte der Pilot alle 43 Ziele, die drei Bosskämpfe, das Brückenereignis und den Schlussfilm. Der Testspieler schloss die Kampagne ohne Niederlage in **971,42 Sekunden** ab. Das entspricht abgerundet **16:11**.

[Der Browserlauf](tests/campaign.js) verwendet eine beschleunigte Uhr mit 30 Schritten pro Sekunde. Er berechnet alle drei Schritte die Eingaben, zielt direkt in Weltkoordinaten und zeichnet pro simulierter Sekunde ein Bild. Die Rüststation wird sofort mit der bestehenden Ausrüstung verlassen. Weder Schaden noch Ziele werden übersprungen. Die Messung umfasst Filmsequenzen, Zeitlupe und den echten Übergang zwischen Gebieten. Sie belegt weder Echtzeit-Performance noch die Spielzeit eines Menschen.

**Reine Simulation.** [Die Node-Läufe](combat/README.md) starten jedes Kapitel separat mit der Standardausrüstung, realem Höhenprofil, durchbrechbaren Hindernissen und regulärem Schaden. Sie enthalten keine Filme, Menüs oder Ladezeiten. Alle sieben Enden wurden auf Veteran mit einem regulären Gegnerlimit von 19 in 841,43 s und mit einem Limit von 10 in 871,03 s erreicht. Rekrut mit Limit 19 benötigte 760,83 s. Die fünfte Hordenwelle auf dem Kathedralenplatz dauerte im separaten Test 38,47 s.

**Bildrate.** Die [Vergleichsmessung](UMSETZUNG.md) enthält je drei Läufe auf dem Kathedralenplatz vor und nach der Überarbeitung und ein einminütiges Gefecht an der Bastion. Für die Messung ist Ted unverwundbar. Die Ergebnisse beziehen sich auf den getesteten Rechner und die angegebenen Szenen.

[Der getrennte Lasttest](combat/README.md) misst die CPU-Zeit für 10, 25, 50 und 100 aktive Gegner. Der Hintergrund besteht aus instanzierten Formationen mit festgelegten Bewegungen. Die Kampf-KI simuliert jeden aktiven Gegner im Spielbereich. Der reguläre Grenzwert richtet sich nach der Grafikstufe. Beschwörungen können ihn kurz überschreiten.

**Funktionstests.** 99 Node-Tests bestanden. Die Modellprüfung in Chrome umfasste 139 031 Einzelprüfungen an 32 Figuren, 47 Bewegungskurven mit je 21 Abtastpunkten und den 18 Waffen. Chrome dekodierte alle 136 Sprachclips und zwölf Instrumente. Die reine Sprachdauer beträgt 449,46 Sekunden. Die für die Sprechpausen reservierte Zeit ist darin nicht enthalten. Der Test erkennt Stille und prüft Datenbereiche. Die Aussprache aller Zeilen ist noch nicht durchgehört.

Geprüft wurden Suche, Favorit, Verlauf, Schwierigkeitswahl, Rüststation, Ausrüstungswechsel, Schiessen und Zielen ohne Zeigersperre, Pause, Neuladen, Kontrollpunkt, Übergang und Rücklink. Ein eigens gesetzter Testspielstand vor der letzten Konsole prüft zusätzlich die einmalige Freischaltung im normalen Profil. Ein kontrolliertes Wellenende prüft die Auswahl der Verbesserungen und das Erscheinen des Elitegegners. Die Kampagnenmessung läuft getrennt davon ab dem ersten Kapitel.

**Bildschirme und Bedienung.** Menü und Touch-HUD wurden bei 667 × 375, 844 × 390, 915 × 412, 1024 × 768, 1366 × 768 und 1920 × 1080 aufgenommen. Die Bedienelemente lagen bei Standardgrösse innerhalb des Bildschirms. Im emulierten mobilen Chrome mit 844 × 390 wurden drei gleichzeitige Berührungen für Bewegung, Kamera und Feuer sowie deren Abbruch geprüft. Ein simuliertes Gamepad deckte Laufen, Schiessen, Pause und Fortsetzen ab. Eine verschobene Feuertaste löste im laufenden Spiel per Touch einen Schuss aus. Der Maus-Test kontrollierte Speichern, Neuladen, Zurücksetzen und Abbrechen. Ausserdem wurden Waffenvergleich, Waffentausch, Aufnahme in der Seitenkapelle, die getrennten Arenatabellen, die geladenen Instrumente und die Kieferbewegung während einer Funkzeile geprüft. Die Modellübersichten, die Kapitelbilder, der Mehrfraktionen-Kampf, die Bossbilder, Bildfolgen von Angriffen und die Abschlussanzeige befinden sich in der separaten lokalen Prüfgalerie.

## Prüfungen wiederholen

Aus dem Stamm der Website. Verwendet wurden Node 24.15.0, Python 3.10, Playwright für Python und Chrome. Das Spiel selbst benötigt diese Werkzeuge nicht.

```sh
node --test --test-isolation=none tedolution/tests/*.test.mjs tedolution/world/geometry.test.mjs
node tedolution/tools/playthrough.mjs
node tedolution/tools/playthrough.mjs --difficulty 0
node tedolution/tools/playthrough.mjs --limit 10
node tedolution/tools/playthrough.mjs --chapter 2 --wave 5
node tedolution/tools/combat-load.mjs
python tedolution/tests/browser.py
python tedolution/tests/browser.py --campaign
python tedolution/tests/browser.py --benchmark
python tedolution/tests/inszenierung.py ../spielbilder --only all
python tedolution/tests/inszenierung.py ../spielbilder/klein --only guns --width 667 --height 375
python tedolution/tests/inszenierung.py ../spielbilder/touch --only touch --width 844 --height 390
python tedolution/tests/inszenierung.py ../spielbilder/bewegung --only motion --width 960 --height 540
python tedolution/tests/inszenierung.py ../spielbilder/bastion --only bastion
python tests/catalog-browser.py
```

Der Spieltest liefert die Dateien direkt aus dem Checkout unter dem simulierten HTTP-Pfad `/spasswebsite/` aus. Mit `--evidence` und einem vorhandenen Zielordner werden Screenshots bzw. die Bildzeiten in `frames.json` gespeichert. Die neun Spalten enthalten Intervall in ms, Zeichenaufrufe, Dreiecke, Auflösungsfaktor, Einheiten im Speicher, JS-Heap in Bytes, Anzahl Geometrien, Anzahl Texturen und vergangene Simulationszeit in Sekunden. Der separate Katalogtest startet einen lokalen HTTP-Server.

## Dateien und offene Abnahme

Der neue Ordner [tedolution](./) enthält das Spiel, Quelltexte, Sprachbank, [Werkzeuge](tools/), [Tests](tests/) und die Dokumentation. Die beiden neuen Cover liegen in [assets/thumbnails](../assets/thumbnails/tedolution.webp) und [assets/thumbnails/720](../assets/thumbnails/720/tedolution.webp). Geändert wurden [index.html](../index.html), [GAME_REFERENCES.md](../GAME_REFERENCES.md), [CHARACTERS.md](../CHARACTERS.md), [ASSET_GUIDE.md](../ASSET_GUIDE.md) und [tests/catalog-browser.py](../tests/catalog-browser.py). Die vorhandene Kataloglogik liest das Markup ein. Sie benötigt keine eigene Fallunterscheidung für TEDOLUTION.

- [ ] Auf physischen Android- und iOS-Geräten mindestens 30 FPS unter längerer Last, Wärmeentwicklung, sichere Bildschirmränder, gleichzeitiges Zielen und Erreichbarkeit der Tasten prüfen. Einen echten Controller und weitere Browser erproben.
- [ ] Spielzeit und Schwierigkeit mit unvorbereiteten Personen auf Veteran prüfen. Die schweren Stufen und lange Hordensitzungen haben keinen vollständigen Dauertest.
- [ ] Teds Wiedererkennbarkeit durch die Bezugspersonen, Handkontakte, Waffenüberschneidungen, Fussgleiten, Kameraverdeckung und die Sprachmischung mit menschlichem Feedback abnehmen.
- [ ] Die [physikalischen Grenzen](effects/README.md) betreffen vor allem vereinfachte Körperformen und Überschneidungen verschiedener gefallener Figuren. Nur vorbereitete Teile der Gebäude zerbrechen. Die Seitenräume sind einstöckig. Die Skyline, die entfernten Truppen und der Einsturz des Brückennebenfelds sind inszeniert. Die Volumenbeleuchtung arbeitet in lokalen Staubfeldern.
- [ ] Bewegungen kombinieren individuelle Kurven auf einem gemeinsamen Skelett. Bei raschen Richtungswechseln können Stiefel rutschen und Waffen Wände durchdringen. Die Lippenbewegung wertet die Lautstärke aus. Eine lautgenaue Sprachsynchronisation und professionelle Studioaufnahmen bleiben offen.
- [ ] Die Veröffentlichung auf GitHub Pages und ein Test der öffentlichen Adresse stehen aus. Der lokale Unterpfad wurde geprüft.
