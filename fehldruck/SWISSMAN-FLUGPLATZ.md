# Schwarzer Himmel · Flugplatz Schattenried

## Auftrag und Ablauf

«Halte den Rollweg frei. Die Bodencrew muss in den Westhangar.» Martin bleibt im Hangar an der Fernstation. Die Optik legt in 112 Sekunden 1 375,74 m zurück. Der Blick beginnt zwischen dem eigenen Dienstwagen mit Dachkreuz, dem Hofbus und dem gegnerischen Transporter. Das beleuchtete Tor H1 führt durch die Werkbucht in den Westhangar.

| Zeit ab Übernahme | Was die Entscheidung verändert |
| --- | --- |
| 0–15 s | Der Hofbus fährt vor. Sein erster Mann steigt nach rund 8,7 s aus. Der Auslader fährt nach 10 s los. Die Bodencrew bleibt bis Sekunde 15 auf dem Vorfeld. |
| Ab 22,82 s | An der Stopplinie prüft der Fahrer die tatsächlichen Posten zwischen Tankdeckung, Rollweg und Süddeckung. Bei Gefahr wartet er zwischen den Betonwänden. Eine geräumte Zufahrt gibt den Weg sofort frei. |
| Ab 42 s | F zeigt beim vorzeitigen Aufstehen an, ob die Crew oder das Geleit noch unterwegs ist. Der Abbruch wird einmal ausgewertet. Die Bodenszene und der Fahrbefehl für das Geleit laufen weiter. |
| 55–65 s | Der Funk kündigt die noch fahrbereiten Wagen an. Die Markierungen erscheinen während dieser Meldung. Die Abfahrt beginnt ab 56 s. Das Dach der jeweiligen Bucht schützt den Wagen, bis er tatsächlich herausgefahren ist. |
| Ab 63 s | Bei anhaltender Sperre weicht der Fahrer über die gedeckte Betriebsstrasse aus. Die Verteidigung ist misslungen. Überlebende Posten rücken Richtung Südhof und Vorfeldtreppe vor. |
| Ende | Drei Crewmitglieder verlassen nacheinander den Wagen. Erst wenn alle im Westhangar sind, ist die Crew in Sicherheit. Ist auch das Geleit abgefangen oder entkommen, kann Martin sofort aufstehen. Nach spätestens 112 s hält die Optik an. |

Die Sicherung des Rollwegs und das Abfangen des Geleits werden getrennt ausgewertet. Auch wenn beide Begleitwagen ausfallen, führt die Spur des Bildwagens über die Talstrasse zum Montagewerk in Thun. Der Bericht zählt die Wagen, die tatsächlich einsatzbereit übernommen wurden.

## Durchläufe mit aktiver KI

Gemessen mit `tests/swiss-flugplatz.mjs` auf dem normalen Schwierigkeitsgrad über den Hauptweg, 120 Welttakte pro Sekunde. Die vier Läufe beginnen am Waldrand. Der Fahrer nutzt die normalen Eingaben, geht nach dem Orbit zu Fuss bis zum Bericht und lädt die freigeschaltete Mission 11 aus dem Speicher. Die Spalte «Posten» zählt beim Aufstehen lebende Gegner zu Fuss im Umkreis von 85 m. «Fussschüsse» zählt die anschliessenden Schüsse des Testspielers bis zum Ziel. Die früher beendete Verteidigung gibt den Gegnern weniger Zeit zum Vorrücken.

| In Thun angekommen | Eingriff | Bordschüsse | Aufstehen | Posten | Fussschüsse | Kapitelzeit |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Kein Wagen | Rollweg und beide Begleitwagen | 8 | 66,27 s | 2 | 22 | 283,74 s |
| Nur `escort` | R3 abgefangen | 1 | 112 s | 10 | 37 | 330,77 s |
| Nur `R3` | Transporter abgefangen | 1 | 112 s | 10 | 51 | 332,88 s |
| Beide | Kein Bordfeuer | 0 | 112 s | 9 | 34 | 330,06 s |

Bei freier Zufahrt erreichte der Dienstwagen die Werkbucht nach 45,33 s und die letzte Person den Westhangar nach 66,26 s. Ohne Eingriff wartete der Fahrer von 22,82 bis 63,01 s. Der Ausstieg an der Werkbucht begann nach 85,52 s und die Crew erreichte über die Schutzspur nach 106,44 s die Halle. Zum Vergleich dauerte der vollständige Lauf ohne Bordfeuer auf dem Ausgangsstand `caef2ae` 329,33 s.

Der zusätzliche Durchlauf mit verspätetem Eingriff räumte die Sperre nach 33,51 s. Ein geladener Kontrollpunkt mitten im Aussteigen führte bei 76,95 s zur erfolgreichen Rettung. Auf einem getrennten Zweig stand Martin nach 42,21 s auf. Wiederholtes Benutzen und Laden erzeugten keine zweite Abbruchmeldung. Nach 59 s waren beide Begleitwagen in Bewegung. Die Pause liess den gespeicherten Flugauftrag unverändert.

## Sicht und Tiefenprüfung

`sichtfenster` prüft alle 0,1 s die direkte Sichtlinie von der Optik bis zum ersten Treffer auf der Fahrzeughülle. Das sind mögliche Zielwinkel bei freiem Schwenk. Die Werte enthalten auch die Zeit, in der ein bereits entladener Wagen stehen bleibt. Der Auslader ist anfangs durchgehend 19,9 s erreichbar, auf dem Ausgangsstand waren es 9,4 s. Nach der kurzen Deckung bei 20 s erscheint er wieder. Die letzten Insassen verlassen ihn rund 27 s nach Beginn des Orbits. Der Hofbus bleibt während der 112 s erreichbar. Der Wagen aus der Begleitgarage ist von 58,2 bis 93,0 s erreichbar, der aus dem Südhof von 58,4 bis 94,0 s. Die anschliessenden Tunnel begrenzen den Blick.

Die folgenden Breiten beziehen sich auf die acht projizierten Ecken der jeweiligen Fahrzeughülle bei zentrierter Optik im ersten Bild mit 1 366 × 768 Pixeln. Sie beschreiben die Grösse der Fahrzeuge im Bild. Die Breite einer konkreten sichtbaren Silhouette kann durch Deckung kleiner ausfallen.

| Wagen | 53° | 15° | 5° |
| --- | ---: | ---: | ---: |
| Flugplatzdienst | 0,55 % | 2,08 % | 6,28 % |
| Hofbus | 0,52 % | 1,96 % | 5,92 % |
| Auslader | 0,34 % | 1,29 % | 3,89 % |

In der 53°-Übersicht sind die Wagen klein. Das Dachkreuz und die Richtung der Türen erkennt man besser im Zoom. Die Browserprobe `tests/swiss-crew.py` verfolgt die Crew bei 5° über die normalen Blick- und Zoomeingaben. Der Film zeigt sechs Sekunden ab 46,16 s mit 15 Bildern pro Sekunde. Die Welt läuft dabei mit 120 Hz. Die Probe vergleicht an sechs Zeitpunkten dieselbe Szene mit und ohne die drei bewegten 3D-Gruppen. Gezählt werden Pixel mit einem Helligkeitszuwachs von mehr als 28 Graustufen. Bei 49,16 s waren es 1 437 Pixel auf dem Desktop und 358 bei Touch-Emulation mit 844 × 390 Pixeln. Bei 54,40 s hinter dem Torsturz waren es in beiden Ansichten null. Der grösste Ortswechsel eines Crewmitglieds je Welttakt betrug 6,39 cm. Die Probe kontrolliert zusätzlich die Insassen der ursprünglichen Konvois auf Sprünge.

## Übernahme und Spielstände

Der Transporter `swiss10/escort` legt 484 m zurück und behält die Besatzung E/22 bis E/24. Der Wagen `swiss10/R3` fährt 553,12 m mit R3/38 und R3/39. Ein Fahrzeug muss unbeschädigt und mit lebendem Fahrer am Ende seines Kurses angekommen sein. Nur lebende Insassen auf ihren tatsächlichen Sitzen werden übernommen. Geprüft werden Person, Rolle, Sitz, Gesundheit, Helm und Entwaffnung. Eine separate Schadensprobe verletzte mit `injure` zwei Insassen eines fahrenden Wagens. Sitz 1 blieb nach dem Tod des Beifahrers in Thun frei. Der Insasse auf Sitz 2 behielt 64 seiner 85 Lebenspunkte. Diese künstlich ausgelöste Schadensprobe fliesst in keine der vier Eingabefahrten ein.

Die Flugplatzdaten enthalten die Fahrstrecke, den Kurs, die Türstellung, drei Laufstrecken, einmalige Meldungen und den Abbruchzeitpunkt. Ein beschädigter Dienstwagen stoppt. Bereits ausgestiegene Crewmitglieder laufen weiter. Ein alter Kontrollpunkt vor dem Einstieg erhält beim Lesen den neuen Auftrag. Ein bereits begonnener alter Orbit behält seine bisherigen Wagen und bekommt keine nachträgliche Rettung gutgeschrieben. Die drei Vergleichsstände zu Fuss, mit M82 und mit Rakete liessen sich laden und erneut lesen.

## Umsetzung und Wiederholung

| Suchanker | Zuständigkeit |
| --- | --- |
| `swiss-plan.js` und `swiss-strassenraum.js`, jeweils `case 10` | Vorfeld, Schutzspur, Deckung, Torsturz und Fahrwege |
| `swiss-flugplatz.js` mit `platzSchritt`, `bodencrew`, `flugauftrag`, `platzEnde`, `pruefeFlugplatz` | Auftrag, Bewegung, Meldungen, Abschluss und Speicherprüfung |
| `swiss-dienstplan.js` mit `platzposten`, `swiss-dienst.js` mit `dienstSchritt` und `uebergabe`, `swiss-konvoi.js` mit `abflug` | Aufträge der vorhandenen Posten, Abfahrten und Übergabe |
| `swiss-fahrt.js` mit `fahrtZiel`, `swiss-lauf.js` mit `lesen` | Aufstehen, Fortsetzung und ältere Kontrollpunkte |
| `swiss-fuhrpark.js` mit `zivil`, `swiss-cockpit-modelle.js` mit `swiss10/dienst`, `swiss-kulisse-ende.js` mit `bodendienst`, `swiss-kulisse.js` mit `mode==24.` | Wagen, bewegte Crew und Wärmebild der tatsächlichen Geometrie |
| `swiss-atlas.js`, `swiss-einsatz.js` mit `aufgabe`, `swiss-menue.js` mit `bericht` | Briefing, Hinweise und Ergebnis |
| `audio/platzfunk.js`, `audio/swiss-aufnahme.py`, `audio.js` mit `voice` | 15 Funksprüche, Untertitel und lokales [Spracharchiv](SWISSMAN-WELT.md) |

Die Befehle laufen aus `fehldruck/`. Das Zielverzeichnis für die optionale Geleitdatei muss vorhanden sein. Die Dateien für die Sichtprüfung entstehen im angegebenen Vergleichsordner.

```powershell
node tests/swiss-flugplatz.mjs
node tests/swiss-dienst-wege.mjs 10
node tests/swiss-geometrie.mjs
node tests/swiss-strassen.mjs
node tests/swiss-welt.mjs
python -B -X utf8 tests/swiss-welt.py 10 --ton --ort Westhangar
python -B -X utf8 tests/swiss-crew.py --shots vergleich/platz --film
python -B -X utf8 tests/swiss-crew.py --shots vergleich/platz --touch
node tests/swiss-flugplatz.mjs --geleit vergleich/platz/geleit.json
```

Die aufgeführten Proben bestanden. Die lokale Web-Audio-Probe lud alle 23 Sprachclips und startete jede der 15 neuen Meldungen bei stummgeschalteter Ausgabe. Die acht vorhandenen Studioaufnahmen blieben bytegleich. Weitere Fahrzeug-, Bedienungs- und Bildzeitmessungen stehen im [Fahrtbericht](SWISSMAN-FAHRT.md).
