# SWISSMAN · Strassen und Aussenräume

## Aufbau

`swiss-karte.js` ruft `strassenraum(m)` nach den Raum- und Strassenzügen und vor der Einrichtung auf. Die 39 zusätzlichen Belagfelder gehören zu `m.trottoirs` und `m.decks`. Der Bodenindex berücksichtigt damit dieselben Grenzen wie die gezeichneten Platten und die Trefferprüfung. Das Material liegt als dünne Deckschicht auf der Platte. Die Felder erzeugen keine neuen Missionsziele.

Die 135 Aussenobjekte in `m.strassenraum` sind zugleich Einträge in `m.solids`. `swiss-strassenbild.js` baut das jeweilige Modell an dessen Fuss auf. Der Kollisionskörper beschreibt die feste Grundform. Ein Tisch mit Stühlen hat einen gemeinsamen Körper, ein Baum einen Stamm. Kleine Einzelteile wie Blätter und Schirmstoff bleiben durchlässig. `swiss-strassendetails.js` ergänzt Nutzungs- und Witterungsspuren, Fahrbahnmarkierungen, Fassadenschilder und freitragende Elemente. `swiss-ortskanten.js` ergänzt ortsspezifische Sichtabschlüsse wie die Busremise, die Verladehallen oder die rückwärtigen Wohnhäuser. Alle Module nutzen den bestehenden Instanzrenderer.

## Eingriffe pro Schauplatz

| Mission | Sichtbare und spielbare Änderungen |
| --- | --- |
| 01 Zürich | Überbaute Parzellen erhalten keine Dachaggregate. Die Rampe bleibt zwischen zwei Gleisbögen offen. Zwei Übergänge mit abgesenktem Bord verbinden Ladenseite und Parkstreifen. Hauseingänge, Signalgeber, Briefkasten, Parkuhren, Regeneinläufe, Strassencafés und Spielhöfe gliedern die Wege. |
| 02 Kloten | Erhöhte Taxikante, Rufstelle, beleuchtete Busüberdachung, Wartefelder, Abstellmarken und Gepäckwagen. |
| 03 Autobahn | Unterbrechungen der Leitplanke an Zufahrten, Pannenbucht mit Notrufsäule, Lärmschutz, Entwässerung, Seitenstreifen und Raststättenweg. Das Gehöft steht abseits des Obstgarten-Abzweigs. |
| 04 Villa | Beleuchtete Rosenspaliere, Plattenweg im Rasen, Liegewiese, Steinbelag am Pool und Einstiegsleiter am Badesteg. |
| 05 Luzern | Zurückgesetzte Ladenfronten an Markt und Bäckergasse, freigelegte Aufgänge, Sitzplätze, Pflasterbänder und beidseits der offenen Marktstiege getrennte Kaigeländer. |
| 06 Werft | Ringhalter und Festmacher an der Kaikante, Schiffsdiesel, Kranschienen und gesperrte Hubflächen im Transporthof. |
| 07 Schöllenen | Freie Abzweigungen an der Galerie, angepasste Widerlager, verankerte Felssicherungsnetze, Entwässerung und abgesicherte Bergungsbucht. |
| 08 Bergportal | Träger, Leitungen, Warnleuchten und Abschluss der Passstrasse zwischen den Felsschultern. |
| 09 Dorf | Freier Weg zum Skiverleih und vom Posthalt zum Gasthaus. Varianten der Giebel, Pultdächer und Seitenfenster, unregelmässige Baumgruppen, geräumte Fahrspur, Unterstand und Holzstoss. |
| 10 Flugplatz | Randbefeuerung, Beleuchtung der Wartungsflächen, Tankverteiler und Entwässerungsrinnen. |
| 11 Werk | An die Hofgrenzen angepasste Bahnüberdeckung, abgerückte Widerlager, Werkhallen mit Verladerampen, Rohrbrücke, getrennte Fuss- und Verladezonen. |
| 12 Bern | Freie Häuserlücke um die Marktachse bei x = −90 und z = 109. Strassenleuchten, Zeitungsauslage, Sitzplätze und seitliche Belagfelder fassen den Durchgang. Das Terrassenfundament spart die Treppe aus. |

## Befunde aus den Spielansichten

Die zweite Sichtprüfung bezog die Kontaktbögen aller zwölf Missionen und Einzelvergleiche mit den früheren Spielansichten ein. Diese Zuordnung verwendet die Bildnummern von `tests/swiss-rundblick.py`.

| Ansichten | Befund und Korrektur |
| --- | --- |
| 01/034, 01/044 und 01/048 | Hinter der Streife endete die Seitenstrasse am leeren Horizont. Eine Velowerkstatt, Wohnfronten auf Garagenniveau, gepflasterte Randwege und die beleuchtete Zufahrt fassen das Ende ein. Lieferbucht und Lieferhof bekamen Rolltore und eigene Entladefelder. |
| 02/010, 02/022–026 | Die Fahrzeuge standen auf einzelnen offenen Platten. Der Aufgang am Parkdeck bleibt zwischen zwei Brüstungsstücken frei. Remise und Freilager schliessen die Rückseiten ab. |
| 03/013–014 | Am Werkhof stand die Leitplanke in der Zufahrt, der Waldweg endete vor einzelnen Bäumen. Die Zufahrten haben jetzt Lücken. Hinter der Kontrolllinie folgen Forsthaus, Holzpolter und ein dichter Waldsaum. |
| 04/041, 04/048 und 04/050 | Der Rasen der Villa war als Asphalt gezeichnet. Plattenweg, Spalier und Wiese teilen sich jetzt den Gartenboden. |
| 05/001–009, 05/017–023 | Die Gassen und Brückenzufahrten zeigten offene Seiten zum Wasser. Kaifronten, Lager, Gitter und Lampen rahmen die Ufer, unterbrochen an den Aufgängen. |
| 06/014–015 und 06/019 | Krane und Landefeld standen isoliert im See. Die sichtbaren Lagerhallen erhielten Kaifundamente und die Transportflächen Schienen. |
| 07/011, 07/013–015 und 07/023 | Freie Abbruchkanten erhielten Geländer und Stützbänder. Das Depot schliesst den Rand des Bauhofs ab. |
| 08/021 und 08/034 | Der Liftvorraum gab den Himmel frei. Jetzt ist er eine geschlossene, beleuchtete Betonschleuse mit echten Wänden und Decke. Der vorher isolierte Portalrahmen steht vor einer gesperrten Passstrasse mit Felskulisse. |
| 09/010, 09/013–014 und 09/022 | Kahle Rückseiten, gleichförmige Hütten und offene Buskehre wurden durch Seitenfenster, Dachvarianten, Fahrspuren, Unterstand und Hofabschlüsse überarbeitet. Der neue Abzweig zur Pistenkontrolle erhielt getrennte Schneekronen. |
| 10/009 und 10/014–020 | Am Waldrand verdeckten bodennahe Tannenkronen die Kamera. Die Kronen beginnen jetzt über Kopfhöhe, die hintere Baumgruppe steht neben dem Weg. Remisen und Sicherheitszaun fassen den Rand der Talstrasse ein. |
| 11/012–026 | Der Bahndamm kragte frei in den Innenhof. Die Baukörper folgen nun der gekürzten Tunnelachse. An den zuvor offenen Fahrzeughöfen stehen Tore, Leitungen, Waschfeld und Hallen abseits der Fahrspur. |
| 12/016, 12/021 und 12/025 | Durch die alte Häuserzeile verlief der direkte Weg. Die Gasse hat nun eine echte Öffnung, der grosse leere Innenhof eigene Rückfassaden mit einer freien Achse zur Setzerei. |

## Nachprüfung

- `node tests/swiss-strassen.mjs` prüft alle zwölf Karten. Der Test ruft die Zeichenfunktionen mit einem Messobjekt auf und rechnet die Rotation der sichtbaren Quader zurück. Er beprobt Räume und Trottoirs im Raster von 76 cm, Verbindungen alle 60 cm auf drei Spuren und Körperhöhen von 66 und 151 cm. Ein massiver Quader an einem ungesperrten Punkt lässt den Test scheitern.
- Derselbe Test gleicht Belag, Bodenindex und Trefferplatten ab. Er prüft den Bodenkontakt und die zugängliche Trefferseite aller neuen Strassenobjekte mit `stand` und `wall`. Die beiden Zürcher Übergänge, die Längswege und der Berner Durchgang werden in Zehnzentimeterschritten mit der Spielerfigur geprüft. In Mission 11 werden die Abstände zu allen Fahrkorridoren kontrolliert.
- `node tests/swiss-welt.mjs` prüft den Weltaufbau. `node tests/swiss-zuerich.mjs` kontrolliert Treppen, Tram und Missionsablauf. Mit `python -B tests/swiss-rundblick.py 1 12 --shots <Zielordner> --raum Tramstrasse --raum Marktgasse` lassen sich die beiden Strassenräume im Spielrenderer betrachten.

Die Rasterprüfung erfasst statische Quader mit mindestens 39 cm Seitenbreite, 58 cm Höhe und 0,82 m² Grundfläche. Bewegte Gruppen, dünne Zierleisten, Blätter, Felsdreiecke und Flugbahnen erfordern separate Sicht- und Spielkontrollen. Das Raster kann kleine Überschneidungen zwischen Messpunkten übersehen.
