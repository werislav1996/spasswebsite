# THE LAST CAN · Bildquellen und Abnahme

## Figuren

Die vier transparenten 2×2-Bögen in `art/` kommen unverändert aus dem lokalen Bestand von Nassfutter Duels. Dessen Bildnachweis führt die vier Originalporträts aus `assets/cast/` als Vorlage der illustrierten Gesichter auf. Die Bögen liegen hier für die unabhängige Auslieferung des Spiels. Sie enthalten oben Martin und Diana, darunter Lara und General Ted.

| Datei | Einsatz |
| --- | --- |
| `cast.webp` | Leerlauf, Bewegung, Waffen und Aufbau. Augenlider und Teds Uniform liegen im Körpermodell. |
| `victory.webp` | Jubel, Auswahlreaktion und Stufenaufstieg |
| `shock.webp` | Treffer und Ausweichen |
| `defeat.webp` | Niederlage |

`art/actors.js` zeichnet die Körper, Rucksäcke, Gelenke und persönlichen Ausrüstungsteile. Die Beine folgen der Laufrichtung. Zielwinkel, Rückstoss und Haltungen bewegen die Arme unabhängig davon. Martins Burgerabzeichen, Dianas roter und Laras violetter Schal sowie Teds Kappe, Pfoten und Schwanz bleiben an ihrer Figur. Die Kamera zeigt Vorderansichten mit Spiegelung und Neigung. Es gibt keine modellierte 360-Grad-Rückansicht. Abhängig vom Betriebssystem kann die Kantenglättung der Köpfe bei geringer Bildschirmauflösung sichtbar abweichen.

Bei der Auswahl hebt Martin den Daumen, Diana die Faust, Lara zwei Finger und Ted seine Pfote. `art/actors.js` trennt Laufphase, Rumpfneigung, Griff und projizierten Zielwinkel. Die Animationen unterscheiden sich auch bei den Spezialfähigkeiten. Martin stemmt sich hinter seine Schulterplatte, Diana zieht Feuerspuren, Lara legt das Gewehr an und Ted gibt Funksignale. Der Magazinwechsel folgt der Waffendauer. Das Ladebild wartet den letzten Rückstoss ab. Die Waffe in der Hand folgt dem letzten Handwaffenschuss. Zeitgleich abgefeuerte weitere Waffentypen erscheinen für die Dauer ihres Schussereignisses an einer Schulterhalterung. Das Trefferzentrum berechnet weiterhin die Simulation. Die Länge der gezeichneten Läufe ist waffenspezifisch.

## Welt und Material

Der türkise Schildrand folgt dem Blickwinkel in der Kartenebene. Erst danach wird seine Höhe mit der Schrägprojektion verkürzt. Die voll gezeichneten Maschinen und die vereinfachten Gruppen erhalten dieselbe Richtungsanzeige. Der erste Funke sitzt am berührten Rand. Nur die gezeichnete Platte federt ein oder der Rumpf zuckt. Die Kollisionskreise bleiben gleich.

Beim Pistolenschuss läuft der Schlitten kurz zurück. Die Schrotflinte bewegt Schulter und Vorderschaft, die Füsse behalten Bodenkontakt. Beim schweren MG bestimmt der Anlauf den Hub und den Laufreflex. Die Bewegung bleibt bei ausgeschalteten Blitzen sichtbar. Der Magazinwechsel nutzt die noch laufende Feuerpause der Waffe. Eine andere Handwaffe kann jederzeit übernehmen.

Die übrigen Spielgrafiken sind eigene Canvas-Zeichnungen. `art/paint.js` enthält Zeichenprimitiven. `art/land.js` zeichnet die sechs Entwürfe aus `maps/`, ihren Boden und die Landmarken. `art/fort.js` setzt Kern, goldene Dose und 19 Bauwerke zusammen. `art/machines.js` enthält die 24 normalen Roboter und zehn Bossmodelle. `art/actors.js` baut Grundwaffen und Entwicklungsteile im selben lokalen Koordinatensystem auf. `art/effects.js` setzt Gefahrenflächen, Geschosse, Treffer, Beute und Atmosphäre um.

`renderer.js` projiziert den Boden mit dem Faktor 0,68 in Bildschirmhöhe. Schatten und Sortierung nach Fussposition geben die räumliche Tiefe. Die Spiellogik bleibt davon unabhängig. In der Bauansicht verschiebt ein Zug die Kamera und ein kurzes Antippen wählt einen Platz oder eine Anlage. `Renderer.world` und `Renderer.screen` rechnen inklusive dieses Versatzes in beide Richtungen.

Die Ebene auf dem Gotthard und die vier Rampen verwenden gemeinsam mit der Wegsuche die Masse aus `maps/gotthard.js`. Die Höhenfunktion `heightAt` verschiebt Figuren, Häuser, Geschosse, Gefahren, Zielpunkte und die Bauvorschau. Beim Antippen rechnet `Renderer.world` die Rampenhöhe zurück. Wo die hintere Felskante einen Punkt verdeckt, hat die sichtbare obere Fläche Vorrang. `art/scenery.js` zeichnet die Stützwand, die Richtungspfeile, die Ufer und die Holz- und Stahlbrücken aus den Linien der jeweiligen Karte.

`climate.js` liefert Sonnenstand, Dunkelheit, Wind und Wetter für den aktuellen Zeitpunkt. Bodenschatten drehen und verlängern sich, während die Kontaktschatten an den Füssen bleiben. Der Tagesverlauf verändert die Fensterbeleuchtung und die Farbe des Himmelslichts. Die Vegetation folgt den Böen. Wellen, Regenringe auf dem Asphalt, Schneeverwehungen, die Glut am Werk, die Leuchtkäfer im Wald und Energieimpulse auf dem Testgelände stammen aus den jeweiligen Karten. Die Darstellung des Schneesturms blendet beim Beginn und Ende ein oder aus.

Zur Laufzeit bleibt nur der aktuelle Vollformatboden im Renderer. Die kleineren Gebietsvorschauen teilen sich einen Cache mit höchstens sechs Einträgen. Die Laufanimationen erzeugen bei Bedarf höchstens 24 × 6 Roboterbilder. Statische Gebäude der Umgebung sowie Laub- und Nadelbäume werden einmalig gerastert. Bewegungen, Effekte und der Tagesverlauf kommen separat hinzu. Die Zufallsfolge für die Bodenstruktur hängt nur von der Kartennummer ab. Sie beeinflusst keine Spielentscheidung.

Ab 141 Gegnern verwendet die Darstellung für reguläre Gegner gespiegelte Bildstreifen mit kompakten Statussymbolen. Im automatischen Grafikmodus sinkt bei grosser Last die Auflösung der Spielfläche stufenweise. Bedienelemente, Trefferflächen und Simulation bleiben unverändert.

## Sichtprüfung

Aus dem Spielordner führt `python tools/illustrations.py PFAD_ZUM_AUSGABEORDNER` die isolierte Bildprüfung aus. Voraussetzung sind Python, Playwright und ein lokal installierter Chrome. Der lokale Testserver beendet sich mit dem Skript. Es zeichnet die sechs Karten, eine komponierte Kampf- und Festungsszene, die Inventarbögen, je acht Posen der vier Figuren, vier Lichtstimmungen, einen Schneesturm und einen gleichzeitigen Handwaffenschuss an der Brücke. Sieben Prüfpunkte kontrollieren die Umkehrung der Höhenprojektion in der Ebene und auf allen vier Rampen. Anschliessend öffnet es die echte Spielseite bei 844 × 390 CSS-Pixeln und betätigt die Bauansicht mit emulierten Berührungen. Das Skript prüft, dass ein Zug keine Auswahl auslöst und dass der verschobene Kern danach antippbar bleibt. Die erzeugten Übersichtsbögen sind Inszenierungen für die Sichtkontrolle. Sie belegen keine erreichte Welle.

Am 18. Dezember 2026 wurden die sechs Gelände, die Figuren, die Modelle, die Grundwaffen und die Evolutionen in Chrome kontrolliert. Die Sichtung führte unter anderem zu mehr Bodendetails, Schatten, Gesichtsausdrücken, unterscheidbaren Evolutionsteilen, zusätzlichen Bossdetails und mehr Platz für den Scharfschützenturm. Eine beim ersten Touchversuch bildschirmfüllende Bauleiste wurde mit horizontaler Anordnung korrigiert. Der anschliessende Test mit Ziehen und Antippen bestand. Das ist ein emulierter Browserlauf auf dem Entwicklungsrechner. Aussagen zu realen Telefonen benötigen einen Gerätetest.
