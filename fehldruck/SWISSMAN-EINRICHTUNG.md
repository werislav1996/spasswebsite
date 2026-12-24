# SWISSMAN · Einrichtung

## Nachprüfung vom 24. Dezember 2026

Die Prüfung in [tests/swiss-einrichtung.mjs](tests/swiss-einrichtung.mjs) erfasst die Karten-IDs `swiss01` bis `swiss12`. Sie prüft 1’955 Requisiten einschliesslich der Aussenflächen und 243 Wandmontagen. Die Vergleichszahlen weiter unten beschreiben den früheren Umbau.

- In Kloten gibt der Raumplan die Wandseite vor. Das Zwischenlager nutzt die Nordwand, Werkstatt und Rücklauf die Westwand. [terminalMoebel](swiss-kloten-terminal.js) aktualisiert beim Anschluss des Gepäckbands an die Ladeschurre auch den Standort im Stellprotokoll.
- In Schattenried enthält die Reprografie Kopierer, Rollen und Akten. Im Tankhof stehen vier Zapfsäulen. Die Prüfung vergleicht den Abstand jeder Säule zur nächsten Stelle jedes Strassenabschnitts mit der halben Strassenbreite zuzüglich der halben Säulendiagonale im Grundriss.
- [tests/zuerich-garagentreppe.mjs](tests/zuerich-garagentreppe.mjs) prüft beim Auf- und Abstieg 16 seitliche Kontakte am Treppenholm, dessen Sicherungsfunktion und die Lage auf der Handlaufachse.

## Vergleich beim damaligen Umbau

Die zwölf Karten hatten 244 Innenräume. Für jeden davon legt [swiss-raumplan.js](swiss-raumplan.js) die Nutzung, den Boden, die Leuchten, die bevorzugte Wand, das Motiv und gegebenenfalls zusätzliche Möbel mit Position und Ausrichtung fest. Namen mit Stockwerkzusatz erhalten einen eigenen Eintrag. [Die Gesamtübersicht](SWISSMAN-AAA-FORTSCHRITT.md) ordnet die Einrichtung in den restlichen Umbau ein.

| Mission | Innenräume | Feste Requisiten innen vorher → nachher | Beispiele |
| --- | ---: | ---: | --- |
| Zürich | 27 | 129 → 190 | Seebild und Bücherbrett, bündige Spüle, Korrekturplatz, Backstube und sieben Druckmaschinen |
| Kloten | 24 | 144 → 232 | Gepäckscanner, Wartezonen, Kaffeeausgabe und freie Galerietreppen |
| Mittelland | 12 | 54 → 91 | Küche mit Kühlung und Backofen, Hebebühnen, montierte Reifensätze |
| Meggen | 41 | 92 → 137 | Weinkeller, Waschturm, Wohnküche, Bibliothek, Kostüm und Regie mit Gegensprechanlage |
| Luzern | 11 | 68 → 102 | Marktschütten, Mehllager, Konditorei und Kühlraum |
| Seeflugplatz | 16 | 56 → 98 | Triebwerkständer, Tauwerk, Segelzuschnitt und Nähmaschinen |
| Schöllenen | 14 | 25 → 52 | Stollenplan, Schaltkästen, Bauhütte und Streckenposten |
| Réduit | 32 | 166 → 254 | 16 Etagenbetten, Grossküche, Tabletts auf den Tischen und Behandlungswagen |
| Passroute | 17 | 107 → 151 | Hotelbar, Suite, Trockenraum, Skiverleih und Bergrettung |
| Schattenried | 15 | 74 → 109 | Nachtdienst, Prüfstände, Triebwerke und Reprografie |
| Thun | 15 | 80 → 126 | Montage, Werkzeuglager, Malersaal, Requisite und Fundus |
| Bern | 20 | 114 → 168 | Rang mit Sitzreihen, Kamerafahrwerke, Presselounge, Maske und Setzerei |
| **Gesamt** | **244** | **1 109 → 1 710** | |

Die Vergleichszahlen zählen pro Raum die gebauten Objekte aus `m.props`. Mit den Aussenflächen sind es 1 387 vor und 2 004 nach dem Umbau. Die 548 zusätzlichen Stellaufträge ergeben zusammen mit wiedergewonnenen Plätzen aus dem früheren Plan den neuen Bestand. Die 13 reinen Treppenbereiche behalten ihre freie Lauffläche. Ihre Wandbilder und Leuchten zählen ebenso wenig als Bodenmöbel wie die sieben Einbauten an bestehenden Trägern.

## Einbau und Prüfung

[swiss-stellplan.js](swiss-stellplan.js) prüft die Ausdehnung jedes Objekts gegen Baukörper, Türschwellen, Rampen, Wege und Dienstplätze. Bei Konflikten prüft der Plan weitere Positionen, Drehungen und kleinere Modelle. Ein Arbeitsstuhl richtet sich am tatsächlich gebauten Tisch aus. Durchgehende Verbindungen haben Vorrang. Vor beiden Seiten einer Tür bleiben 75 cm zuzüglich Körperradius frei.

`m.moebelbericht` hält pro Auftrag die Ausgangslage, den ersten Konflikt, die Versuchszahl und das Ergebnis fest. Ein separates Möbel hat den tatsächlichen Standort in `ort`. Ein Einbau nennt seinen Träger in `traeger`. Die übrigen Informationen zum Raum stehen unter `r.ausbau`. Der Eintrag `anker` entspricht einem vermessenen, geschlossenen Wandstück. Ein ungeklärter Stellauftrag lässt die Einrichtungskontrolle scheitern.

Die Masse und Materialangaben kommen aus [swiss-inventar.js](swiss-inventar.js). Die 38 Sondermodelle in [swiss-inventar-bild.js](swiss-inventar-bild.js) verwenden die vorhandenen Geometrien. [swiss-aushang.js](swiss-aushang.js) zeichnet Kleinformate in den gemeinsamen Druckbogen. [swiss-innenbild.js](swiss-innenbild.js) montiert Leuchten, Vorhänge und Schalter und legt Teppiche oder Arbeitsmarkierungen auf die tatsächlichen Bodenplatten. Flache Wanddetails, Tischauflagen und Lichtflecken verwenden den vorhandenen Träger und erzeugen keine eigenen Kollisionskörper.

| Prüfung | Kontrolliert |
| --- | --- |
| `node tests/swiss-einrichtung.mjs` | Alle Raumnamen, montierte Motive, Licht, vollständige Aufträge, kritische Ausstattungen, Türfreiheit, Treppen in Kloten und Modellmasse einschliesslich Bodenkontakt |
| `node tests/swiss-welt.mjs` | Requisiten gegen Baukörper, Türen und Startpunkte, ausserdem die bestehenden Weltprüfungen |
| `node tests/swiss-zuerich.mjs` | Treppen, Podeste, Küchendurchgang und spielbarer Rundweg bis zum Lieferhof |
| `node tests/swiss-dienst-villa.mjs` und `node tests/swiss-dienst-arbeit.mjs` | Türen, Schleich- und Sturmweg, Übergaben in Küche und Gepäcksortierung |
| `node tests/swiss-dienst-runden.mjs` | Tatsächliche Rundwege der Wachen |
| `python tests/swiss-welt.py --blicke --shots <Verzeichnis>` | Reproduzierbare Browseransichten der Spielorte und Freigabe der Grafikressourcen beim Kartenwechsel |

Bei der Bildkontrolle wurden drei Ansichten nachgebessert. Das Schild am Stegaufgang in Mission 6 sitzt über dem Handlauf in einem freien Feld der Südwand. In der Segelmacherei markieren vier vollständige gelbe Winkel den Zuschneidetisch. In der Suite in Mission 9 hängt das Seebild zwischen den Stahlprofilen über der Sitzgruppe. Im Liftvorraum von Mission 8 steht das Schild zum Schacht auf eigenen Füssen vor der neuen Kavernenwand. Montagehöhen, Wandfelder, die acht Streifen der vier Winkel und das Schachtschild sind Teil der Einrichtungskontrolle.

Die Kontrolle der Geometrieaufrufe misst die Sondermodelle ohne Bodenflecken und dünne Leitungen. Für Griffe und Frontplatten erlaubt sie neun Zentimeter Überstand. Eine Kameraprobe lässt sich mit `python tests/swiss-welt.py 4 --ort Regie --shots <Verzeichnis>` auf einen Ort beschränken.
