# FEHLDRUCK · Klang der beiden Kampagnen und der fünf Sondereinsätze

## Werkhof West 8.8

Die [zwölf neuen Funksprüche](audio/hofruf88.wav) melden Zielwahl, Beförderungen, Verstärkung, Umwege, Rückzug, Versorgungsausfall, Verwundetenbergung, Munitionsmangel, LKW-Bergung, Fahrzeugbesatzung, Abwurf und Nachladen. `python audio/stimmen.py de_DE-thorsten-high.onnx de_DE-kerstin-low.onnx --hofruf88` erzeugt die Sprachbank und den [Index](audio/hofruf88.js). Zu den 53 neuen Geräuschmischungen zählen die Geschütze, der Bahnverkehr und der Anflug auf das HQ. `node tests/werkhof-ton83.mjs` prüft 58 Sprachsegmente und 215 verschiedene Effektsignale.

## Werkhof West 8.7

Die zwölf neuen Funksprüche begleiten die Truppbefehle, Verwundetenhilfe, LKW, Panzerabwehr und die fünf Fluggeräte. `python audio/stimmen.py de_DE-thorsten-high.onnx de_DE-kerstin-low.onnx --hofruf87` erzeugt [Sprachbank](audio/hofruf87.wav) und [Index](audio/hofruf87.js). Die Effekte für Festung, Fahrzeuge, Fluggeräte und Soldaten mischt der Werkhof aus den vorhandenen Quellen. `node tests/werkhof-ton83.mjs` prüft 46 Sprachsegmente und 162 Effektsignale.

## Werkhof West 8.6

[Zwölf weitere Durchsagen](audio/hofruf86.wav) melden unter anderem eine Rückeroberung, Gegenangriffe, Bergung und Störungen. Die drei Werkhof-Sprachbanken teilen sich eine Sprechpause. Die 40 neuen [Geräuschmischungen](audio/werkhof83.js) nutzen die vorhandenen Aufnahmen für Abwehr, Fahrzeuge, Haustechnik, Versorgung und Feindbewegungen. Die Geräusche am Einsatzort folgen Richtung und Entfernung.

Mit den unten genannten Modellen erzeugt `python audio/stimmen.py de_DE-thorsten-high.onnx de_DE-kerstin-low.onnx --hofruf86` die Sprachbank und [ihre PCM-Bereiche](audio/hofruf86.js). `node tests/werkhof-ton83.mjs` prüft alle 34 Sprachsegmente und 115 Effektsignale.

## Werkhof West 8.5

Die [zwölf zusätzlichen Funksprüche](audio/hofruf85.wav) melden unter anderem Angriffe auf die Aussenposten, Gegner am Luftleitstand, Störungen und den Start der Aufklärungsdrohne. Die alten und neuen Funkmeldungen teilen sich eine Sprechpause. Die 35 zusätzlichen Geräuschfolgen für Posten, Gegner, Leitstelle und Schächte verwenden die vorhandenen Einzelgeräusche. Insgesamt prüft der Tontest 75 verschiedene Mischungen und 22 Funksprüche.

Mit den unten genannten Modellen erzeugt `python audio/stimmen.py de_DE-thorsten-high.onnx de_DE-kerstin-low.onnx --hofruf85` die neue Sprachbank und [ihre PCM-Bereiche](audio/hofruf85.js).

## Werkhof West 8.4

Die [zehn deutschen Funksprüche](audio/hofruf84.wav) melden die Gefahrenstufe im Haus, Ausfälle von Strom und Funk, die Aktivierung des Reservekerns, Bezirkswechsel und bestätigte Lufttreffer. Die Leitstelle und der Pilot verwenden die beiden vorhandenen Piper-Rollen. Während einer Meldung bleibt der Funkkanal belegt. Mechanische Geräusche und Warnsignale spielen weiter.

Mit den unten genannten Modellen erzeugt `python audio/stimmen.py de_DE-thorsten-high.onnx de_DE-kerstin-low.onnx --hofruf84` die Sprachbank und [ihre PCM-Bereiche](audio/hofruf84.js). [40 Tonsignale](audio/werkhof83.js) mischen die vorhandenen Effekte, davon 25 neue für Posten, Trupps, Gebäude, Bezirke und Verkehr. `node tests/werkhof-ton83.mjs` prüft die Mischungen und Sprachdaten.

## Einsatzrufe, Atem und Bewegung 5.6

Die [Rufauswahl](audio/rufwahl56.js) verwendet 25 zusätzliche Sätze zu Trefferort, Ausrüstung, Deckung, Bergung und Feuer. Wache, Streife und Wachleiter haben je zwei Besetzungen. Die [150 neuen Sprachaufnahmen](audio/rufe56.wav) liegen als Mono-PCM mit 16 kHz vor. Bei unbekannter oder stummer Aufnahme bleibt der einmal gewählte Wortlaut im Untertitel und im Film erhalten. Ein neuer schwerer Treffer ab 25 Schadenspunkten, Bewusstlosigkeit oder Tod bricht einen laufenden Ruf ab. Ein leichter Treffer lässt ihn ausklingen. Der Regler **Gesprochene Hilferufe** erfasst auch das kurze Abrissgeräusch.

Die [Klangbank](audio/reaktion56.js) erzeugt 100 zusätzliche Geräusche im Browser. Jede der 25 Arten hat vier Varianten mit unterschiedlichen Zeitverläufen, Resonanzen und Rauschfolgen. Acht Arten reagieren auf Ausrüstung, Trefferort, Schrot und Explosionsdruck, fünf auf einen schweren Sturz und seinen Untergrund. Sechs begleiten Verbände und Löschen, zwei herunterfallende Ausrüstung und eine den unterbrochenen Ruf. Bei mehreren offenen Wunden, Erschöpfung und starkem Rauch ändern sich Atmung und Husten. Diese drei Laute richten sich nach **Schmerzlaute**. Die leisen Zusatzgeräusche entfallen in der Ferne und ab 19 aktiven Quellen. Der Hauptkontakt behält Vorrang.

In der [Nahansicht](dienst-gesichter.js) reagieren die Brauen einzeln auf seitliche Kopftreffer und gemeinsam auf einen Stirntreffer. Blick, Lider und Kiefer folgen Druckwelle, Verletzungsseite, Erschöpfung und Versorgung. Die Bewegung wird zur jeweiligen Spielzeit berechnet. Das funktioniert auch beim Zurückspulen.

Im Spielordner prüft `node tests/klang56.mjs` die 100 Einzelgeräusche, 620 Modellbelegungen, Rollentexte und Gesichtsausdrücke. `node tests/audio-bank.mjs` kontrolliert die PCM-Daten. Mit `python -B tests/klang56.py /tmp/treffer56.wav` entsteht eine isolierte 35-Sekunden-Stereoprobe im Web-Audio-Mischer. Der Test prüft alle 25 Arten, beide Besetzungen jeder Rolle, Stimmenunterbrechung, Panorama, Stummschaltung, Kanalgrenzen und Zurücksetzen.

## Verletzungen und Bergung 5.5

Die [Rufauswahl](audio/rufwahl55.js) ergänzt 20 deutsche Sätze für Wache, Streife und Wachleiter. Jede Rolle hat zwei Besetzungen. Die [Sprachbank](audio/rufe55.wav) enthält damit 120 neue Aufnahmen mit 16 kHz. Drei Texte werden direkt bei Druckwellen, schweren Mehrfachtreffern und Bergung ausgelöst. Weitere 17 Formulierungen wechseln abhängig von Verletzung, Panik, Zeitpunkt und Dienstposten. Einmal gewählt, bleibt der Wortlaut in Textblase, Ton und Film gleich. Mit stummgeschalteten Hilferufen oder fehlenden Audiodaten bleibt die Textanzeige erhalten.

[80 neue Geräusche](audio/reaktion55.js) entstehen beim Freischalten des Tons. Die 20 Quellen haben je vier Takes mit eigenem Rauschen, Schwingungsverlauf und Anschlag. Am Ort des Treffers sind neun Arten von Nachgeräuschen zu hören. Die Waffenabstimmung steuert Pegel und Tonhöhe. Beim Sturz unterscheiden sich Dielen, harter Stein, Metallrost, nasser und weicher Boden. Weitere vier Geräusche begleiten das Anlegen und Schliessen eines Verbands sowie das Abklopfen und Löschen. Bei schwerem Brand und mehreren Verletzungen wechseln Husten und Atem. Der Regler **Schmerzlaute** gilt für beide. Unter hoher Last fallen zuerst die leisen Zusatzgeräusche weg.

Vom Spielordner aus prüft `node tests/klang55.mjs` alle 80 Varianten, die Zuordnung der 620 Belegungen und die Satzwahl. `node tests/audio-bank.mjs` kontrolliert die PCM-Daten. `python -B tests/klang55.py /tmp/treffer55.wav` rendert eine 27 Sekunden lange Stereo-Hörprobe im Web-Audio-Mischer. Für diese Probe sind nur die neuen Ebenen hörbar.

## Trefferfolgen 5.4

Der [Waffenvergleich](UPDATE-5.4.md) verwendet für die räumliche Mischung die Position und Blickrichtung der Filmkamera. [Zehn Geräuscharten](audio/reaktion54.js) mit je drei Varianten ergänzen Stoff, Visier, Schutz, Atem, Aufprall und Feuer. Die [60 neuen Sprachaufnahmen](audio/rufe54.js) verteilen sich auf zehn Texte, drei Rollen und zwei Stimmen. Die Einstellungen für gesprochene Hilferufe gelten auch für diese Sätze.

Mit `python -B tests/klang53.py /tmp/treffer54.wav` kannst du im Spielordner eine 28 Sekunden lange Stereo-Hörprobe rendern. Bei 16,1 und 17 Sekunden bleibt die Quelle fest und die Kamera dreht sich um 180 Grad. Der Test vergleicht die Energie beider Kanäle.

## Waffenklang und Mündungsgeräusch

Die ursprüngliche Grundausstattung vor den Treffererweiterungen umfasste **1 026 Klänge**. Die Werkbank enthält 402 PCM-Aufnahmen, die Sprachbank 238 deutsche Zeilen. Dazu kommen drei Katzenlaute. Beim Freischalten des Tons erzeugen [sonderklang.js](sonderklang.js) 27 Puffer für Leuchtfeuer, Nietwerk und Deckblatt, [arsenalklang.js](arsenalklang.js) weitere 317, [nachtsatz.js](audio/nachtsatz.js) fünf für Ohrensausen, Gürtelschnalle und Brand sowie [handgriffe.js](audio/handgriffe.js) 34 für Untergründe, Waffenwechsel, Flugabwehr, Treffer und Glas.

Der [Klangvergleich](tests/audio-bank.mjs) wertet pro Aufnahme die ersten 140 ms bei normierter Energie aus. Für 47 Modelle und die Doppel-Korrex wurden 189 von 192 Durchgängen dem passenden Modell zugeordnet. Der [Puffertest](tests/arsenalklang.mjs) prüft die 317 erzeugten Signale auf getrennte Anschläge, Ausklang und Pegel. Das sind Signalprüfungen. Hörbarkeit auf Telefonlautsprechern und im Gefecht erfordert Hörproben.

Die eigene Sohle verwendet einen separaten Zähler pro Material. Beton, Asphalt, Holz, Fliesen, Erde, Schnee, Blech und Rost wechseln zwischen vier Varianten. `mission.js` bezieht den Belag über `ground` von der Auftrittsfläche. Für das Gehör der Wache gilt die bisherige Materialzuordnung. Die Gürtelschnalle spielt beim Sprint mit 0,157 gegenüber früher 0,28, rund 5 dB leiser. Beim Gehen und Schleichen entfällt sie.

Beim Absenken der alten Waffe ertönt ein Stoffkontakt. Der Griff der neuen folgt bei `w.draw`, der Schulterkontakt bei `w.ready`. Die Gruppen Pistole, MP, Gewehr und schwere Waffe haben jeweils eigene Puffer. Die Ereignisse liegen auf der Simulationsuhr. Schnelle Wahl, Abbruch, Nachladen und Zustieg verwerfen ausstehende Teile.

Beim Flug warnt ein Puls vor der Erfassung. Ein Doppelton meldet den Start. Die Flugabwehr behält unter Last hohe Priorität. Die Fernstation gibt den Rotor der Angreifer während der ersten 7,5 Sekunden der jeweiligen Warnung mit der Richtung aus Sicht der Optik wieder.

**Fernsatz** hat einen langen, tiefen Nachhall. Der Verschluss meldet sich einzeln beim Anheben, Zurückziehen, Vorschieben und Schliessen. Bei **Hitzesatz** startet der Zündimpuls einmal pro Feuerstoss. Eine einzige Schleife trägt den Strahl. Beim Loslassen klingt das Ventil kurz aus. Pause und Neustart trennen die Schleife vom Audiobus. Die Wirkungstakte lösen keine weiteren Zündungen aus.

M60, MG42, Nachtrag, Deckblatt und Schlussstrich haben gedämpfte Schussklänge. Die Doppelflinte verwendet für beide gleichzeitig abgefeuerten Läufe einen eigenen gedämpften Klang. Der fiktive Dämpfer des **Setzers** lässt die Trommel hörbar. **Rotationsdruck** und **M82** haben mit Dämpfer mehr Direktpegel und stärkeren Raumhall als die **MP5**. Die **Prisma 7** behält auch mit Dämpfer den metallischen Einsatz der Hartkernladung. Bei **Dragon’s Breath** klingt der Funkenfächer separat aus. Die Betäubungsmunition hat einen eigenen leiseren Klang ohne Dämpfer. Eine Explosion am Ziel bleibt eine separate, räumliche Quelle.

## Körper und Ausrüstung

[combat.js](combat.js) meldet den tatsächlichen Kontakt mit Ort, Zone, Gewicht, Distanz, Schutz und Schadensanteil. [trefferklang.js](trefferklang.js) sammelt die Körner pro Ziel und Schuss. Im Fokus startet der erste Kontakt den Ton. Spätere Körner derselben Flugbahn ändern die Verstärkung der laufenden Stimme. Die Flugbahn und die Figur dienen nur zur Laufzeit als Schlüssel. Der Spielstand bleibt frei von Ton- und Animationsdaten.

Für Torso, Arm samt Schulter, Bein und freien Kopf gibt es je vier Aufnahmen. Die Stofflage setzt vor dem kurzen, tieferen Impuls ein. Kopf und Gliedmassen klingen schneller ab. [audio.js](audio.js) bestimmt Laufzeit, Richtung, Abschattung und Pegel aus der Kontaktposition. Die Weste ergänzt den Plattenschlag um eine leise Körperlage, deren Pegel mit dem durchgelassenen Anteil skaliert. Nur beim Aufbrauchen der Platte knackt es. Schild, blockierendes Visier und Gurtkasten haben eigene kurze Anschläge. Hinter einem vollständigen Block bleibt die Körperlage stumm. Beim Entzünden enthält derselbe kurze Laut das abklingende Knistern. Der Nachbrand startet keine weiteren Treffer.

Bei einer Bitte um Feuerschutz wählt `cover` in [dienst-taktik.js](dienst-taktik.js) die Meldung erst nach der Partnersuche. Zuvor belegte der einzelne Rückzugsruf die Sprachausgabe, ehe die Frage und Antwort an der Reihe waren. Ein verfügbarer Partner erhält jetzt das Gespräch. Ohne Partner bleibt der einzelne Ruf erhalten. [tests/audio-hof.py](tests/audio-hof.py) spielt beide Stimmen aus ihren tatsächlichen Richtungen und lässt den zweiten Sprecher in einer weiteren Runde vor der Antwort ausfallen.

### Hörvergleich mit 3e9acab

[In der Galerie einzelne Paare abspielen](previews/soldaten/index.html#sound)

Jedes Paar spielt zuerst die frühere und dann die neue Aufnahme. Beide Hälften sind auf denselben Effektivwert abgeglichen. Der Abgleich gilt nur für diese Hörproben. In der Spielsituation wirken weiterhin Entfernung, Gewicht und Deckung.

- [Kopfhörer](previews/werksschutz/treffer-kopfhoerer.wav) und [Telefonprofil in Mono](previews/werksschutz/treffer-telefon.wav) spielen Korrex auf Torso, Arm und Kopf im Übungshof, Platte und Schild im Einsatz, danach Holz, Stahl, drei Schüsse Rotationsdruck, fünf MP-Schüsse und Korrex im Fokus.
- [Einzelquellen](previews/werksschutz/treffer-einzeln.wav) spielen Lauf, Raumantwort, Hülse auf Beton, Hülse auf Stahl, letzte Patrone, Kamera, Torso im Hof, Torso im Einsatz ohne Weste, Arm, Kopf, Platte, Schild, Holz und Stahl.

[Die Messung](tests/audio-treffer.py) verwendet den Web-Audio-Graphen in Chrome 159.0.8154.108 mit acht Metern horizontalem Abstand. Alle Figurentreffer laufen über die Schusssimulation mit einem erhöhten Lebenspunktevorrat, damit weder Abschuss noch Waffenabwurf den Vergleich verfälschen. Für die Materialkontrollen wird ein Einschlag an derselben Stelle eingespielt. Die Hülse trifft nach fest vorgegebenen 360 ms auf Beton. Kamera und letzte Patrone werden gesondert ausgelöst. Musik und Umgebung sind ausgeblendet. Die Raumprobe trennt Direktweg, Faltung und gerichtete Reflexionen am Ausgang der Schussstimme.

| Messung beim ersten Korrex-Take | Bisher | Neu |
| --- | --- | --- |
| Torso im Hof und ohne Weste im Einsatz | je eine Körperstimme | je eine Körperstimme |
| Weste mit Plattenbruch | Stahlwand und voller Körper gleichzeitig | Platte, anteiliger Körper und einmaliges Knacken |
| Schild | Stahlwand | eigener Schildanschlag |
| Hülse auf Stahl, Stereo vor Pegelabgleich | −39,7 dBFS RMS | −44,0 dBFS RMS |
| Schuss mit Torso, Stereo vor Pegelabgleich | −22,9 dBFS RMS | −23,1 dBFS RMS |
| Beginn des Körperlauts ab Schuss, direkt und im Fokus | 23 ms und 98 ms | 23 ms und 98 ms |

Im Hof kam beim freien Körpertreffer kein Plattenklang hinzu. Der alte Stahlanteil der Hülse nutzte denselben Take wie ein Projektil in der Wand. Die Hülse hat jetzt eine kürzere und stärker gefilterte Auflage. Welche Quelle als Klingeln auffällt und welche Zonen ohne Bild erkennbar sind, bleibt eine Hörfrage. Der Telefonfilter simuliert keine bestimmte Lautsprecherhardware.

Zum Nachstellen im Ordner `fehldruck` einen zweiten Stand mit dem Spielordner aus 3e9acab bereithalten.

~~~powershell
node tests/trefferklang.mjs
node tests/audio-bank.mjs
node tests/arsenalklang.mjs
python -B -X utf8 tests/audio.browser.py
python -B -X utf8 tests/audio-treffer.py PFAD_ZUM_ALTEN_SPIELORDNER
~~~

## Druck, Distanz und Funk

Eine nahe Explosion dämpft kurz die Höhen im Spielkanal. Stärke und Erholung hängen vom Abstand und den Hindernissen ab. Dialog und Menü bleiben verständlich. Geschlossene Tore dämpfen Pegel und Höhen. Die Ausrüstung klappert beim Sprint deutlicher als beim Gehen. In geduckter Haltung bleibt sie still. Die Werkstatt hat Metallboden, der Waschraum Fliesen, das Pausenzimmer Holz und das Büro einen mit Papier bedeckten Boden.

Diana antwortet mit Blechbläsern, Lara mit gedämpften Saiten, Ted mit einem kurzen rhythmischen Motiv. Jeder der sechs Zwischengegner hat eine eigene Tonlage für seinen Befehl. In der [Zweiten Schicht](ZWEITE-SCHICHT.md) folgen sechs Partituren der jeweiligen Umgebung. Zugfahrt und Gewitter steuern auch, wann Schritte im Lärm untergehen. Die vier Schlussszenen der ersten Ausgabe haben je einen gesprochenen Nachtrag.

Der Browserlauf in [audio.browser.py](tests/audio.browser.py) prüft beide Kanalbelegungen, die Dämpfer, die Abschaltung des Hitzesatzes, Gehäuse, Abstand zur Explosion und Begleitmotive. Für den Lautsprechertest auf iPhone und Android gilt [SPIELTEST.md](SPIELTEST.md).

## Phase 6 · Raumklang, Atem und Werksschutz

Der erste Schallwurf folgt der näheren Wand. Danach klingen zwei getrennte Stereofelder aus [raum.js](audio/raum.js) aus. Im Büro und in der Liftkabine dominiert der kurze Nachhall von 230 ms. Bei der Rotation, in der Tresorhalle und im Posttunnel überwiegt die 820 ms lange Fahne. Auf der Strasse und über dem offenen Wasser sind beide leiser. Die vier Impulsantworten stammen aus `overtime` in [presswerk.py](audio/presswerk.py). Ihre Energie ist pro Ohr normiert. Alle Schüsse nutzen dieselben zwei Faltungsknoten. Bei Neustart und Lesepause werden sie getrennt.

Beim Schuss einer Wache zählt der kürzeste Abstand der freien Flugbahn zum Ohr. Ein Fehlschuss mit weniger als 2,2 m Abstand erzeugt den Überschallknall und einen kurzen Ton, der im Vorbeiflug an Höhe verliert. Ein vorheriges Hindernis oder ein Treffer unterbindet den Effekt. Pro Schrotladung klingt höchstens ein solcher Vorbeiflug. Für die Seite, den Pegel und den Höhenanteil zählen Richtung und Abstand. Das Ergebnis beeinflusst den Puls.

[Puls und Atem](audio/puls.js) folgen der Spieluhr. Ein Sprint über 4,3 m/s baut die Belastung auf. Beim Ducken erholt sich Martin schneller. Bei einer Verletzung oder nach einem nahen Fehlschuss wird der Herzschlag schneller. Ein- und Ausatmen bekommen getrennte, abwechselnde Aufnahmen. Kurze Atempausen im Visier der Randnotiz lassen den Puls weiterlaufen. Der Effekt verändert keine Simulationswerte.

| Musikstufe | Was sich im Takt ändert |
| --- | --- |
| Ruhezustand | Die Grundpartitur des Einsatzes ist zu hören. |
| Verdacht | Das Zählrad antwortet kurz vor dem nächsten Takt. |
| Gefecht | Der gezupfte Drahtbass betont Grundton und Quinte. |
| Hohe Gefahr | Beim Kampf gegen mehrere nahe Schützen, eine Elitewache oder mit höchstens 34 Lebenspunkten kommen ein gestrichenes Oktavpaar und Schienenschläge hinzu. Die Stimmen klingen vor dem Rückwechsel weiter. |

Die Stimmen halten den jeweiligen Takt der sechs Schauplätze ein. Bei Maschinenstopp, auf dem Übungsplatz und im Finale schweigen die Zusatzstimmen. Die bestehenden Schlussmotive bleiben erhalten.

Die drei Stimmen des Werksschutzes unterscheiden sich in Tonlage, Artikulation, Rhythmus und Filterung. Jede Wache erhält ihre Stimme über die Postennummer. Bei gegenseitigem Feuerschutz ruft der zurückweichende Posten, worauf der Partner von seiner aktuellen Position aus antwortet. Ist er inzwischen gefallen, entfällt die Antwort. Wachen melden getrennt Blutspuren, aufgebrochene Türen und Sachschäden. Ein aufgehobenes Gewehr rastet hörbar ein. Bei den beiden Geheimfunden erzählt Diana von der Posttasche ihres Vaters und Lara vom zweiten Fotoabzug.

Kurier 17 und Prisma 7 haben je vier eigene Schussaufnahmen. Hartkern betont den oberen, metallischen Anschlag. Die leisere Betäubungsmunition dämpft die Schussquelle auf 4,53 kHz und reduziert ihren Hallanteil. Die Gegenseite einer durchschossenen Holz- oder Papierfläche bekommt einen kurzen eigenen Kontakt. Tritt, Schrankbruch, Kurzschluss und das Öffnen eines Verstecks haben unterschiedliche Impulse. Ein geborstenes Rohr klingt am Ort des Austritts weiter, bei Wasser zwölf und bei Dampf sieben Sekunden.

Unter **Optionen → Telefonlautsprecher** lässt sich die Ausgabe auf kleine Lautsprecher abstimmen. Bei einem primären Touch-Zeiger ist die Funktion voreingestellt. Der Regler senkt den Tiefbass bei 164 Hz um 7,6 dB ab, betont die Sprachmitten bei 2110 Hz um 2,65 dB und nimmt über 6830 Hz bis zu 2,8 dB zurück. Für Kopfhörer lässt sich die Abstimmung jederzeit ausschalten. Der Wechsel gleitet ohne Neustart. Die gespeicherte Wahl hat Vorrang vor der Voreinstellung.

## Unterwegs im Fokus

Die zusätzlichen 42 Aufnahmen liegen hinter dem letzten bisherigen Sample in `audio/satz.wav`. Die alten Indizes bleiben im Archiv erhalten. Die Wachen rufen ihre Umgehung, das Aufbrechen einer Tür oder einen Wurf aus. Der Lautstärkeverlauf des Postzugs folgt `postBahnX` und verstummt bei einem Halt. Das Horn des Frachters, die Kette und die Druckluftbremse verwenden räumliche Quellen am Ort des Ereignisses.

In `audio.js` liegen `focusMusic` und `focusRoom` zwischen der Sprachabsenkung und der Leseblende. Musik geht auf 68 Prozent, Raum und Hall auf 75 Prozent. Die Zeitkonstanten betragen 78 und 65 ms beim Einschalten, 170 und 130 ms beim Ausschalten. Stimmen, Warnrufe und Schritte behalten ihren eigenen Weg. Die Web-Audio-Probe prüft beide Regler, die Leseblende, den Lichtschalter und die Rückkehr zum normalen Klang.

## Musik und Räume

«Nachtsatz» spielt in 96 Vierteln pro Minute. [Die Partitur](audio/partitur.js) setzt jeden zweiten Walzenschlag auf denselben Takt wie die in der Spielsimulation lauten 1,25-Sekunden-Zyklen. Die Basslinie hat acht Takte mit kurzen und ausgehaltenen Tönen. Zum gezupften Bass und zu den Besen kommen bei Verdacht gedämpftes Messing und Felgenschläge, im Kampf versetzte Bassdrums, Snare und Hi-Hat. Nach Entwarnung setzt die Musik aus. Beim Maschinenstopp verstummen Papierbahn, Walzen und das Metrum. Übrig bleiben unter anderem die Werksuhr und das Halsband. Drei abfallende Messingtöne kündigen den Korrektor an. Nach dem Neustart greifen Musik und Presse denselben Puls auf. Am Kiosk bleibt General Teds Schnurren unter dem Regen.

[createAudio](audio.js) mischt in der Kampagne sieben Raumtypen. Die Schussantworten variieren in Verzögerung, Pegel und Höhenanteil. Der Blickwinkel steuert die Stereoposition. Entfernung und die Kollisionsprüfung aus [space.js](space.js) dämpfen verdeckte Quellen. Die Dauerschichten blenden über. Einzelne Kontakte wie Tritte, Kette, Kopierer und Luftventil entstehen an Positionen im Spiel. Der Sequenzer plant höchstens 130 ms vor und verwendet keine zusätzlichen Intervalle. Bei Pause hält der Audiokontext, beim Neustart werden Quellen, Schleifen und Automationen freigegeben.

Jede Wache hat eine eigene Schussuhr. Die Abstände der Spielerschüsse bleiben davon unabhängig. Der erste Schuss beginnt sofort. Liegen mehrere Ereignisse in einem Bild, übernimmt `onset` ihre Zeitabstände aus der Simulation. Der Vorlauf für diese kurzen Folgen ist auf 155 ms begrenzt. Bei Pause werden noch ausstehende Schüsse mitsamt ihren Reflexionen verworfen. Die Raumantwort wechselt mit einer Zeitkonstante von 190 ms. Am Boden klingende Hülsen erhalten je nach Untergrund einen zweiten Anschlag und auf Papier oder nassem Asphalt eine kürzere, gedämpfte Fahne.

Die Dauerschleifen von Laster, Rotation, Förderband, Laborlicht und Schnurren haben eigene Tiefpassfilter. Bei einem Raumwechsel ändern sich Filter, Pegel und Richtung am laufenden Klang. Beim Laster sitzt der Schallaustritt auf der zugewandten Blechfläche, damit die Karosserie den eigenen Motor nicht abschirmt. Die Drehzahl folgt der Fahrt. Rolle, Band und fallendes Bündel benutzen denselben Bewegungsverlauf wie die sichtbaren Objekte. Beim misslungenen Stempelschlag sind die Platte, der Aufschlag auf Beton und die zurückschnellende Feder getrennt hörbar.

`tedPosition` in [layout.js](layout.js) liefert die Position für die Pfoten auf nassem Asphalt, im Metallschacht und auf dem Stahlrost, den Ruf, das Halsband am Leitstand und das Schnurren am Kiosk. Während Teds Sprung bleiben die Pfoten stumm. Beim Blick zurück von der Galerie schnurrt er kurz. Die Werksuhr tickt aus der Richtung des nahen Zifferblatts. Die fünf frisch gedruckten Exemplare rascheln zeitversetzt bei der Ausgabe. Die Abfahrt folgt dem Beladen.

## Am Kiosk und bei der Rückwärtsfahrt

Am Kiosk raschelt das Zeitungsblatt. Bei neu gestarteten Kampagnen hört man Dianas Antwort aus Richtung des Fahrerhauses. «Ich warte am Tor. Gib mir ein Zeichen.» dauert mit Einblendung 2,317 Sekunden. Der Knopf klickt, das Relais zieht an und Diana bestätigt «Verstanden. Hinter mir hast du Deckung.» in 2,560 Sekunden. Ein früher Druck unterbricht das Warten.

Nach dem Einweisen rastet der Rückwärtsgang ein. Zwischen 0,41 und 4,51 Sekunden gibt die Anlage sechs kurze Warnsignale im Abstand von 820 ms ab. Bei 4,90 Sekunden entweicht Bremsluft. Die Federung setzt mit dem Ende der 5,1 Sekunden langen Anfahrt auf. Die Kontakte beziehen Position und Verdeckung vom fahrenden Wagen. Die Spielzeit bestimmt die Einsätze, daher laufen sie während eines Gesprächs nicht weiter. Ältere Spielstände behalten die ursprüngliche Anfahrt, Dianas frühere Antwort und die bisherigen Motor- und Bremsgeräusche.

## Waffen, Beute und Warnungen

Jede Waffe besitzt vier eigene Aufnahmen für den Abzug oder Schlag und eine gesonderte Gehäuseresonanz. Die Hand löst zuerst den mechanischen Kontakt aus. Danach folgen Rasten, Feder und Gehäuse mit zur Waffe passender Verzögerung. Links und rechts geführte Magazine bleiben im Panorama unterscheidbar. An der näheren Seitenwand erklingt die erste Reflexion stärker. Papier dämpft sie mehr als Holz oder Beton.

| Waffe | Erkennbarer Klang |
| --- | --- |
| Doppelflinte | Der zweite Lauf schwingt mit. Beim Doppelabzug folgen zwei Zündungen im Abstand von rund 13 ms, mit einem tieferen Druckstoss. |
| MG | Kurzer tiefer Rücklauf, loses Gurtglied und Rastpunkt. Im Dauerfeuer bewegt sich ein Glied pro Schuss. Beim Einlegen läuft der ganze Gurt durch die Führung. |
| Unterhebel | Heller Anriss, Holzresonanz und eigener Hebelweg. Der schnelle Anschlag verkürzt die Abstände für Öffnen und Schliessen. |
| Kompaktpistole | Sehr kurzer Knall und leichter, schnell zurückkehrender Schlitten. Die beiden Schüsse der zweiten Schussart kommen einzeln aus der Simulation. |
| Druckluftlocher | Kurzer Kolbenschlag und Abluft. Hochdruck betont den tieferen Anschlag. Aufsetzen und metallisches Nachklingen liegen am Trefferort. |
| Brechstange | Luftzug beim Ausholen, Nachfedern im Griff und ein eigener harter Aufschlag bei Kontakt. Der schwere Schlag hat einen längeren Luftzug. |

Die entwaffnete Wache verliert ihre Waffe mit einem verzögerten Aufschlag nach 390 ms. Munition, Aufnehmen, Tauschen, volle Reserve und Öffnen einer Kiste haben eigene Klänge. Der Gehäuseklang beim Aufnehmen bleibt getrennt vom Anschlagen einer bereits getragenen Waffe. Das Nachladen einer Wache ist an ihrem Standort hörbar. Ein tiefer Doppelanschlag warnt vor MG oder Doppelflinte. Der hohe ansteigende Ton kündigt den gezielten Gewehrschuss an. Für beide Warnungen bleiben unter Last Plätze frei.

## Die fünf Sondereinsätze

Jede Karte hat eine eigene [Partitur](audio/fahrplan.js) mit acht Takten, Grundtönen, Bassfigur und Antwortstimme. Mit dem Fortschritt kommen Gegenstimmen dazu. Im Kampf wechseln Schlagzeug und Bass in eine dichtere Begleitung. Jede der fünf sechssekündigen Abschlussfahrten bekommt eine eigene Schlusswendung. Die vier letzten Töne beginnen erst nach vier Sekunden. So bleiben das ungeschnittene Interview und die anderen Schlussworte frei.

| Stück | Takt und Tempo in Vierteln pro Minute | Ort und charakteristische Schichten |
| --- | --- | --- |
| Aufzug nach oben | 4/4 · 103 | Celesta über E-Piano. Lara erklärt die Reserveleitung. Am Empfang sendet das Studio den Nachruf. Vor dem Türspalt hört man den Posten, den Schild und die Glocke. Luft pfeift durch zerstörte Scheiben. Die Seile laufen auf der einen Seite der Kabine, der Motor dreht beim Anfahren hoch. Auf dem Dach rauscht der Wind durch die Abspannung. Der Schalter am Mast bringt das Geständnis des Korrektors auf die Lautsprecher. |
| Rangiergang | 4/4 · 122 | Marimba und kurze Messingstösse. Die beiden Drehgestelle schlagen nacheinander über die Schienenfugen. Druckluft begleitet die Türen, der Stromabnehmer knistert beim Funken. Die Weichenzungen rasten ein. Das Rollgeräusch der Neun folgt der gemessenen Wagenbewegung bis zum Halt durch Bremse oder Sperrsignal. |
| Halbe Fahrt | 6/8 · 90 | Holzbläser und Cello. Wellen an der Kaimauer, Möwen, Schiffshorn, ein langsamer Diesel an Bord des Frachters und das schneller drehende Beiboot. Die Last hängt beim Eintreffen bereits am Kran. Die Sicherung knallt, dann schlägt der Stapel aus Stahl und Holz auf dem Kai auf. |
| Unter der Sihl | 7/8 · 113 | Kurze Cellobögen und versetzte Marimba. Der Wagen R 17 rollt bis zur Übergabe oder zur Endstation. Die Ventile zischen, die Leitung füllt sich. Das Laufgeräusch der Kapsel wandert mit ihr. An den Rohrweichen klackt der Verschluss. |
| Gegenbuchung | 5/4 · 84 | E-Piano und Celesta. Ein leises Lüftungsgeräusch, die Uhr an der Wand und das Register lassen Raum für die schweren Riegel. Der Transport bringt das Doppelbuch in den Kundensaal. Die Kamera bestätigt die Projektion mit aufsteigenden Tönen. |

[einsatzklang.js](audio/einsatzklang.js) ordnet den zehn Bedienstellen der fünf Sondereinsätze eigene Kombinationen aus Kontakten, Maschinen und Rückmeldungen zu. `tramPose`, `boatPose` und `tubePose` in [extras.js](extras.js) liefern die Positionen von Wagen, Boot und Kapsel für Bild und Ton. Die Simulation liefert die Stellung der Liftkabine. Die räumliche Mischung verwendet zwölf weitere Reflexionsprofile. Der Regler für Dialog steuert auch den Sprechfunk und das Originalband.

[Der Fall der Druckplatten](kran-szene.js) löst beim Ausklinken und beim Bodenkontakt je ein Tonereignis aus. Nach dem Kameraschnitt hört man die Kette und das Holz direkt aus der Ladebucht. Der Aufschlag folgt der Fallhöhe und derselben Uhr wie die Treffer. Die Musik und der übrige Spielton laufen durch. Der Motor von Dianas Beiboot folgt ihrer Anfahrt.

In der Kampagne haben Laras Hinweis nach dem dritten Beleg, der Türcode, Dianas Deckung am Posttor, die geöffnete Abkürzung und das Kleingedruckte am Kiosk eigene Sprachaufnahmen.

## Hörbare Deckung

[Die Geräuschfenster](soundscape.js) folgen der gespeicherten Spielzeit. `noiseAt(s,p)` ermittelt am Ort des Schrittes oder Schusses die Stärke zwischen 0 und 1. Überlagern sich zwei Quellen, zählt die stärkere. `noiseCue` liefert ab 0,34 den Namen der Quelle für die Anzeige. Die Lautstärkeregler des Geräts beeinflussen das Gehör der Wachen nicht. Beim Laden oder nach einer Lesepause setzt ein bereits laufender Effekt an der passenden Stelle der Aufnahme ein.

| Einsatz | Wann die Umgebung Geräusche verdeckt |
| --- | --- |
| Turm | Auf dem Dach dauert eine Böe 3,18 s. Vor der Fahrt läuft am Schacht das Gegengewicht an. Beim Fahren folgt der Motor der Geschwindigkeit der Kabine. |
| Depot | Während der Rangierfahrt zählt der Abstand zum Wagen. Hält die Lichtschranke die Tram an, entfallen Rollgeräusch und Maskierung. |
| Hafen | Das Schiffshorn trägt weit über das Becken. Die Krankette schlägt über der belegten Bucht an, bis die Sicherung ausklinkt. |
| Posttunnel | Die Ventile lassen abwechselnd Druck ab. In der Verladung und bei der Sortierung übertönt das Anschlagen der Sendungen die Tritte. |
| Bank | Wenn das Zählwerk anläuft, sind Schritte in seiner Nähe schwerer zu orten. Auf dem Marmor der Schalterhallen reicht ein Tritt sonst 48 % weiter. Vier eigene Absatz- und Ballenklänge erhalten je zwei Raumantworten bei freier Kapazität. |

An den fünf Handventilen verdeckt der erste 2,49 s lange Druckstoss zusätzlich Geräusche. Die Wolke verdeckt sechs Sekunden lang die Sicht. Das Rollen der verschiebbaren Deckung folgt ihrem Weg und setzt bei einer blockierten Spur aus. Ein ausgeschalteter Stromkreis nimmt auch das Summen der örtlichen Leuchten aus der Mischung.

Die Partituren nehmen sich bei hörbarer Deckung zurück. Geducktes Schleichen in ruhigen Abschnitten reduziert die Instrumentierung. Bei höchstens 25 Lebenspunkten setzt ein tiefer Doppelschlag ein. Während eine Wache funkt, antworten Messing und Felge. Warnsignale bekommen selbst bei 40 gleichzeitig laufenden Schüssen noch zwei Plätze.

## Schäden und Lesepause

Das Versandtor gibt zuerst einen Zweiklang von sich. Beim Schliessen sinkt die Tonhöhe des Motors, beim Öffnen steigt sie. Die Lichtschranke stoppt das Rattern der Lamellen auch mitten in der Fahrt. Der schwere Anschlag kommt getrennt dazu. Der Korrektor kann die Stempelplatte in einen Arbeitstisch schlagen. Dann klingen die Metallplatte und das nachgebende Holz zusammen.

Beim Durchschuss einer Scheibe folgen auf den kurzen Riss viele zeitlich versetzte Splitter. Eine beschädigte Leuchte knistert, bevor das Glas zerfällt. Ihr Vorschaltgerät verstummt und gegebenenfalls übernimmt die nächste intakte Leuchte. Der erste Treffer auf einer Papierrolle reisst einzelne Fasern, der zweite löst die äussere Lage und bringt den hohlen Kern zum Schwingen. Für jede dieser vier Reaktionen und für Schritte auf dem Stahlrost liegen vier eigene Varianten vor.

Für Schall aus anderen Räumen gilt dieselbe Sichtprüfung wie für die Spielfiguren. Eine ausgeschlagene Scheibe, eine dünner gewordene Rolle oder ein angehobenes Tor kann den Weg freigeben. Glas, Holz, Papier, Metall, Fliesen und Beton haben unterschiedliche Durchlasspegel und Tiefpassfrequenzen. In grossen Hallen kommt bei geringer Last eine späte dritte Schussreflexion hinzu. Die Höhenlage eines Tritts beeinflusst sein Spektrum. Ein Einschlag wird mit der Entfernung leiser und kürzer. Sein Einsatz folgt der Schalllaufzeit mit 343 m/s bis zu einer Obergrenze von 96 ms.

Beim Öffnen einer Akte, des Leuchttischs oder des Schlosses blenden die Spielgeräusche und die Musik aus. Die Spieluhr steht still, der Audio-Kontext läuft weiter. Ein gesprochener Satz kann zu Ende gehen. Papier, Schloss und Kamera bleiben über einen eigenen Zweig des Effektreglers hörbar. Beim Schliessen setzt die Partitur zur aktuellen Spielzeit wieder ein. Ein echter Fokusverlust hält den ganzen Kontext an.

## Gespräche und vier Ausgaben

In der Pförtnerloge spricht Diana über den fehlenden Eintrag für ihren Vater. Lara erklärt im Fotolabor, wer das Bild beschnitten hat. Im Versand erkennt Diana den Tourenstempel. Alle drei Gespräche verwenden dieselbe Spielpause wie der Leuchttisch. Eine Entscheidung ist bereits während der Frage möglich. Die Antwort übernimmt den Sprachkanal und der Spielton kehrt zurück.

Für die vier Ausgaben gibt es je einen eigenen Dialog beim Druckbeginn und ein Schlusswort am Kiosk. «Ein Exemplar, bitte» und Dianas Antwort bleiben in allen vier Fassungen erhalten. Der zweite Teil beginnt nach 5,95 Sekunden. Die Tabelle gibt die berechneten Sprechblasenzeiten einschliesslich Vorlauf, Mindestanzeige und Nachlauf an. Bis zum Abspann bleiben dafür 4,05 Sekunden.

| Ausgabe | Beim Druckbeginn | Am Kiosk ab 5,95 s |
| --- | ---: | ---: |
| Die echte Ausgabe | 4,123 s | 3,338 s |
| Die erste Zustellung | 4,431 s | 2,036 s |
| Mit eigenem Namen | 4,028 s | 2,620 s |
| Die offene Redaktion | 5,991 s | 2,600 s |

Die Aufnahme des Korrektors, die beiden Entdeckungen an Teds Halsband und die fünf Fundstücke der Sondereinsätze haben eigene Sprachzeilen. Phase 5 ergänzte die beiden Sätze am Hoftor und 97 Geräuschaufnahmen. Ein byteweiser Vergleich der PCM-Daten beider Tonbänke mit `e06e4ac` bestätigte, dass die 102 älteren Sprachaufnahmen und alle 237 bisherigen Geräusche und Instrumente unverändert übernommen wurden.

Phase 6 ergänzt 45 Aufnahmen für Geräusche, Musik und Raumantworten, 34 gesprochene Wachzeilen und die beiden Geheimraumdialoge. Die PCM-Daten der 334 bisherigen Klänge und 104 bisherigen deutschen Zeilen aus `9ec421e` blieben bytegleich erhalten.

## Herkunft

- [presswerk.py](audio/presswerk.py) erzeugt sämtliche 402 eigenen Effekt- und Instrumentenaufnahmen einschliesslich Raumtexturen. [werk.wav](audio/werk.wav) enthält PCM mit 32 kHz, 16 Bit und einem Kanal. [werk.js](audio/werk.js) verzeichnet die Samplegrenzen. Das Skript verwendet NumPy, Hüllkurven, Resonanzmodelle, Tonhöhenverläufe, gefiltertes Rauschen und deterministische Varianten. Es benötigt kein Ausgangssample.
- Die gedämpfte Korrex, Doppelabzug, Hochdruck und schwerer Stangenschlag haben je vier eigene Aufnahmen. Die Doppel-Korrex spielt die Schüsse versetzt. Die Sehne hat eine ausklingende harmonische Reihe, die Flinte mehrere gestaffelte Rauschbänder, das Gewehr eigene verzögerte Echos. Der Aufschlag des Bolzens entsteht beim Kontakt im Spiel. Trommel, Ladegriff, Repetieren und Hülsen werden getrennt ausgelöst. Ein leeres Magazin trifft nach 380 ms auf dem Boden auf. Bei einem taktischen Wechsel hört man den Stoff der Magazintasche. Das Rollenpaar der Schnellzug-Armbrust erklingt beim Spannen und beim Abschuss. Die Mündungsbremse des Sturmkarabiners bekommt zwei kurze, leicht versetzte Druckstösse.
- **5.6 · Einsatzrufe.** Mit `python audio/stimmen.py de_DE-thorsten-high.onnx de_DE-kerstin-low.onnx --rufe56` erzeugt Piper die [Sprachbank](audio/rufe56.wav) und den [Wortlautindex](audio/rufe56.js).
- **5.5 · Verletzungen und Bergung.** Mit `python audio/stimmen.py de_DE-thorsten-high.onnx de_DE-kerstin-low.onnx --rufe55` erstellt Piper die [Sprachbank](audio/rufe55.wav) und den [Wortlautindex](audio/rufe55.js).
- **5.4 · Trefferfolgen.** Mit `python audio/stimmen.py de_DE-thorsten-high.onnx de_DE-kerstin-low.onnx --rufe54` erzeugt Piper die [Rufbank](audio/rufe54.wav) und den Wortlautindex neu.
- **5.3 · Reaktionen.** Mit `python audio/stimmen.py de_DE-thorsten-high.onnx de_DE-kerstin-low.onnx --rufe53` erzeugt Piper 1.9.3 die [Ergänzung](audio/rufe53.wav) und ihren [Satzindex](audio/rufe53.js). Die 105 zusätzlichen Aufnahmen enthalten zehn neue Sätze sowie eine zweite Besetzung für alle drei Rollen. Mit der bisherigen Rufbank stehen 25 Texte in je sechs Kombinationen von Rolle und Stimme zur Verfügung. Der Posten bestimmt die Stimme, die akute Lage den Wortlaut. [reaktion53.js](audio/reaktion53.js) erzeugt 38 Monoquellen für Stoffe, Schutzausrüstung, Stürze, Reflexe und Atem. [Die Waffenprofile](reaktionsprofil53.js) bestimmen mit derselben Kennung die Bewegung und den Klang am Kontakt. `node tests/reaktion53.mjs` prüft die Zuordnung, `python -B tests/klang53.py probe.wav` nimmt eine 16-sekündige Hörprobe im Browser auf.
- **5.2 · Hilferufe.** Mit `python audio/stimmen.py de_DE-thorsten-high.onnx de_DE-kerstin-low.onnx --rufe52` erzeugt Piper 1.9.3 die separate [Rufbank](audio/rufe52.wav) und den [Satzindex](audio/rufe52.js). Jede der drei bisherigen Rollen Wache, Streife und Wachleiter übernimmt 15 Sätze. Die 45 Aufnahmen verwenden denselben 16-kHz-Monoaufbau und dieselben Rollenfilter wie die Dialoge. Die Sprachausgabe richtet sich nach dem eingeblendeten Ruf und dem Standort des Sprechers. [reaktion52.js](audio/reaktion52.js) erzeugt elf zusätzliche Kontaktgeräusche lokal mit 32 kHz.
- [stimmen.py](audio/stimmen.py) vertont die 238 gesprochenen deutschen Zeilen aus [dialogue.js](dialogue.js) lokal mit Piper 1.9.2. Mit `--ergaenzen` übernimmt es die bereits vorhandenen Aufnahmen bei unverändertem Wortlaut. [satz.wav](audio/satz.wav) enthält Mono-PCM mit 16 kHz, [stimmen.js](audio/stimmen.js) den Index nach Rolle und Wortlaut. Die Rollenstimmen beruhen auf den Modellen de_DE-thorsten-high und de_DE-kerstin-low. Ihre lokal geprüften Modellkarten nennen [Thorsten-Voice](https://github.com/thorstenMueller/Thorsten-Voice) und [dataset-voice-kerstin](https://github.com/rhasspy/dataset-voice-kerstin) mit CC0. Diana und Lara haben unterschiedliche Geschwindigkeit, Lage und Filterung. Der Korrektor hat eine tiefe Maskenresonanz, die Wache einen schmalen Funkkanal. Es wurden keine Personenstimmen nachgeahmt. Die Modelle gehören nicht zur Auslieferung.
- Ted verwendet die lokalen Ausschnitte mew, mrr und purr von Kerzoven aus [Cat Purr & Meow](https://opengameart.org/content/cat-purr-meow), CC0 1.0, über [clips.js](../assets/audio/clips.js). Siehe [Credits](../assets/audio/CREDITS.txt). Die übrigen Sprach- und Effektclips dieser gemeinsamen Sammlung werden nicht abgespielt.

## Mischung und Prüfung

Die Regler für Gesamtpegel, Musik, Effekte und Dialog wirken auf getrennte Busse. Gesprochene Zeilen senken Musik, Raum und Nebengeräusche ab. Eigene Schüsse und Warnungen haben Vorrang, unter Last werden zuerst leise Reflexionen verworfen. Maximal 42 Einzelquellen stehen neben separat verwalteten Atmosphärenschleifen. Kompressor und eine weiche Spitzenbegrenzung liegen vor der Hauptlautstärke. Die beiden PCM-Bänke laden bereits vor dem ersten Schuss. Der erste Nutzerkontakt entsperrt die Ausgabe und startet die Dekodierung der drei Katzenlaute.

Vom Stammverzeichnis der Spielbibliothek aus ausführen. Die Browserprüfung benötigt Python, Playwright und lokal installiertes Chrome.

~~~powershell
node fehldruck/tests/arsenalklang.mjs
node fehldruck/tests/audio-bank.mjs
node fehldruck/tests/audio-fenster.mjs
node fehldruck/tests/revier.mjs
python -B -X utf8 fehldruck/tests/audio.browser.py --gpu
python -B -X utf8 fehldruck/tests/audio-hof.py --gpu
python -B -X utf8 fehldruck/tests/einweisen.py --gpu
python -B -X utf8 fehldruck/tests/panels.py --gpu
node fehldruck/tests/audio-bank.mjs --blind "$env:TEMP\fehldruck-hoerprobe.wav"
~~~

Die Torprobe setzt reproduzierbare Standplätze und taktet die Simulation bildweise. Sie gibt die Aktionen über F oder die Touch-Taste in Chrome ein. Die Blickrichtungen lassen sich mit `--shots ORDNER` festhalten. Für die Beuteprobe liegen in einer Korrex elf Patronen, fünf passen noch in die Reserve. Die Prüfung verlangt dieselbe Teilübernahme bei automatischer und manueller Aufnahme und behält die gewählte MP.

Die optionale Blindprobe schreibt 14 zufällig angeordnete Schüsse und Schläge mit jeweils zwei Sekunden Platz. Der Lösungsschlüssel steht in der gleichnamigen Datei mit angehängtem .txt. Bereits bestehende Dateien werden geschützt.

Im früheren Stand vom 21. Dezember 2026 hat `tests/audio.browser.py` in Chrome 159.0.8154.108 den Stereo- und Monolauf mit jeweils 759 Puffern und 238 Sprachzeilen abgeschlossen. Alle zehn Bedienstellen, die fünf Schlussklänge und die Liftfahrt wurden erfasst. Die Hafenprobe prüfte beide Tonereignisse beim tatsächlichen 120-Hz-Fall. Zwei frühere Durchläufe meldeten Timingabweichungen bei Raumreflexionen. Der separate Lauf bestand in Stereo und Mono. Die Tramprobe nimmt die Geschwindigkeit jetzt in kurzen Schritten vor dem Halt ab. `tests/zeitlupe.py` prüfte Waffenton und Animation, einschliesslich 442 Ladeabbrüchen. Beim Fokus senkt ein Tiefpass die Umgebung mit einer Zeitkonstante von 35 ms auf 1150 Hz und öffnet in 92 ms wieder auf 21 kHz. Sprache hat einen eigenen Signalweg. Die akustische Wirkung auf Telefonlautsprechern und die Latenz der Hardware wurden nicht gemessen.

## Archiv früherer Messungen

Die technische Prüfung am 19. Dezember 2026 ergab für den untersuchten Stand folgende Resultate.

| Prüfung | Ergebnis |
| --- | --- |
| PCM-Grenzen, Inhalt, vier verschiedene Takes, Wortlautindex, Einsatz der Instrumente und Maschinenstille | Bestanden. 379 eigene Klänge in der Werkbank und 195 gesprochene Zeilen. Die grösste gemessene Verzögerung bis zur Amplitude 2000/32768 in den Schussdateien betrug 0,469 ms. Dies misst den Dateianfang, die Audiolatenz des Geräts ist separat. |
| Chrome 159.0.8154.108, Desktop 1366 × 768 und emuliertes Mobilformat 740 × 360 | Bestanden. Alle 522 Clips einschliesslich Ted geladen. Die Prüfung ordnete jedem gesprochenen Satz seinen Web-Audio-Puffer mit korrekter Länge, Abtastrate und Rolle zu. Zwei einzeln abgegriffene Kanäle am Desktop, Mono bei 9 % Hauptpegel im Touchformat. Beim Signal von rechts betrugen die gemessenen Effektivwerte links 0,035, rechts 0,278 und im separaten Monotest 0,016. |
| Bedienung und Wachwechsel | `tests/audio-hof.py` speicherte die umgeschaltete Abstimmung auf Desktop und Touch, lud die Spieleinstellungen neu und aktivierte die ursprüngliche Abstimmung. Bei der Paarung im Hof antwortete der zweite Posten von seiner neuen Position. Im zweiten Versuch blieb der gefallene Partner stumm. |
| Faltung und Vorbeiflug | Die Messung hinter beiden Faltungen ergab beim langen Feld einen Spitzenwert von rund 0,007 im Büro und 0,187 an der Rotation. Der Vorbeiflug wechselte die Stereoseite. Mehrfachereignisse derselben Schrotladung wurden abgefangen. |
| Atem und Musik | Die Simulation verglich Sprint, Erholung und wechselnde Atemphasen bei 30, 60 und 120 Hz und die vier Musikstufen in allen sechs Partituren. Chrome spielte die jeweiligen Quellen auch im Monoversuch ab. |
| Lecktöne und Ladung | Nach dem Dampfende war das Wasser weiter hörbar. Beide Spezialwaffen und die Ladungswechsel wurden als getrennte Quellen gemessen. Im Versuch mit der Spalte 5 lag die Verstärkung der ersten Reflexion für Standard bei 0,123 und für die seither als Betäubung geführte Ladung bei 0,030. |
| Lautsprecherfilter | Nach 250 ms lagen die Werte bei −7,60, +2,65 und −2,80 dB. Nach dem Ausschalten lag der Betrag je Band unter 0,04 dB. |
| Waffen und Zweitfunktionen | Alle 60 Aufnahmen der 15 Waffen wurden im Vergleich der ersten 140 ms anhand der Hüllkurven in acht Frequenzbändern der richtigen Waffe zugeordnet. Die Vergleichsprobe verwendet dieselbe Energie und Länge. Die gedämpfte Korrex und vier weitere Sonderfunktionen haben zusätzliche Aufnahmen. |
| Kiosk und Anfahrt | Der Druckknopf, die Zeitung und der Motor waren als eigene Quellen nachweisbar. Beide Browserprofile starteten nach dem Einweisen Gangwahl, sechs Signale und einmal die Bremse. In der alten Anfahrt blieben diese Quellen aus. Nach einer Drehung vor dem Kiosk wechselte die erste Wandreflexion die Stereoseite. |
| Laufende Gespräche | Bei allen sechs Entscheidungen aus Loge, Fotolabor und Versand war der Ausgangspegel während der Frage messbar. Die frühe Auswahl stoppte jeweils deren Quelle und startete die richtige Antwort. Die Prüfung lief in beiden Kanalformaten. |
| Last und Wiederholung | Bestanden. In der Kampagne und auf jeder zusätzlichen Karte starteten nach 90 konkurrierenden Metallkontakten alle 15 angeforderten Spielerschüsse und Schläge sowie die Warnung. Obergrenze 42 eingehalten. Nach drei Neustarts am selben Ort in der Kampagne jeweils fünf Atmosphärenschleifen. |
| Geräuschfenster und Waffen | Die Node-Prüfung erfasste alle sieben periodischen Fenster sowie Liftfahrt, stehende Tram, Dampf, Wagenstopp und Marmor. Chrome prüfte beide Varianten, Magazintasche und Aufschlag, drei Startzeiten pro Marmortritt, den Wiedereinstieg in fünf laufende Aufnahmen sowie zwei Warnsignale nach 40 Schüssen der MP und beide neuen Warnungen nach 40 Schüssen des MG. |
| Fünf Sondereinsätze | Die Klangprüfung durchlief 51 Bedienstellen, fünf Partituren mit Kampfwechsel, die handbetätigten Räder und alle Schlussfahrten in simulierten Zeitschritten. Die fünf Schlussdialoge dauern einschliesslich Einblendung zwischen 2,52 und 3,87 Sekunden. |
| Zusätzliche Reflexionen | Turmhalle 52 ms, Archiv 19 ms, Kabine 11 ms, Dach 113 ms, Depot 67 ms, Stellwerk 23 ms, Zoll 26 ms, Kai 107 ms, Postverlad 46 ms, Tunnel 81 ms, Banksaal 48 ms und Tresor 32 ms. |
| Dauer bis zur ersten Schussreflexion | Strasse 96 ms, Hof 61 ms, Rotation 42 ms, Büro 16 ms, Treppenhaus 28 ms, Versand 33 ms, Falzwerk 45 ms. Gemessen an den Startzeiten der Audioquellen. |
| Lesepause | Die Welt und die Musik blendeten beim Lesen aus. Die laufende Sprachquelle blieb bis zur Rückkehr aktiv. Die Testfolge enthielt einen zusätzlichen Stopp und Neustart des Kontexts. |
| Hindernisse und Treffer | Die Grenzfrequenz für den Testkontakt stieg hinter der zerbrochenen Scheibe und dem geöffneten Versandtor von 2,17 bzw. 1,25 auf jeweils rund 14,09 kHz. Der Motor hielt auf das Stoppsignal hin an. Der Treffer in 24 m Abstand wurde mit rund 70 ms Verzögerung angesetzt. |
| Drei Schüsse in einem Bild | Für Spieler und Gegner je 72 ms Abstand zwischen den angeforderten Startzeiten der Web-Audio-Quellen. Die erste nach Pause neu ausgelöste Quelle startete ohne aufgelaufenen Vorlauf. |
| Verdeckung und Richtung | Der Tiefpass für denselben Metallkontakt lag mit geschlossenem Annahmetor bei rund 1,25 kHz, nach dem Öffnen bei 14,09 kHz. Beim Wechsel hinter eine Wand sank die Grenzfrequenz des laufenden Bandes von rund 15 auf unter 2 kHz. Nach Drehung um 180 Grad wechselte Teds Halsband die Stereoseite. |
| Menschliche Blindprobe, Bewertung der Aussprache und Lautsprecher eines echten Telefons | Nicht geprüft. Pegel, Dateiunterschiede und gestartete Quellen belegen keine subjektive Verständlichkeit. |

Beim Entfernen der ausgemusterten Waffen wurden nur die zugehörigen Abschnitte aus `werk.wav` geschnitten und die Positionen in `werk.js` angepasst. Die verbleibenden Aufnahmen blieben bitgenau erhalten. Der aktuelle Generator überspringt dieselbe Anzahl von Zufallswerten wie die entfallenen Geräuschlagen. Für die zehn Kontaktarten gibt es einen eigenen Zufallsstart (495078). Mit NumPy 2.2.6 blieben beim vollständigen Rendern alle 362 übernommenen PCM-Aufnahmen gegenüber 3e9acab bytegleich. Nur die bisherigen vier Torsoaufnahmen wurden ersetzt, weitere 36 kamen hinzu.

Nur für eine Neuproduktion der ausgelieferten Dateien werden NumPy, Piper und beide lokalen ONNX-Modelle mit Konfigurationsdateien benötigt. Die Sprachsynthese kann bei einer erneuten Aufnahme leicht abweichen.

~~~powershell
python -B -X utf8 fehldruck/audio/presswerk.py
python -B -X utf8 fehldruck/audio/stimmen.py $env:THORSTEN_ONNX $env:KERSTIN_ONNX --ergaenzen
~~~
