# FEHLDRUCK · Bildzeiten an zwölf Orten

[Zur Galerie](../previews/wachdienst/index.html) · [Wachdienst und Sichtwege](../WACHDIENST.md) · [Messprogramm](ortsprobe.py)

Windows, Chrome 159.0.8154.108 im Hintergrund, WebGL 2 über ANGLE und Direct3D 11 auf AMD Radeon 740M. Beide Fassungen liefen nacheinander auf demselben Gerät. Desktop verwendet 1366 × 768 Pixel. Touch quer ist ein emulierter Bildschirm mit 844 × 390, niedrigen Details und einer Zeichenfläche von 548 × 253 Pixeln. Die Grafikausgabe beider Profile stammt von der PC-GPU.

Die Referenz ist `19b7547`. Für jede Aufnahme startet die echte Karte mit denselben Kamerakoordinaten, Blickwinkeln, Weltzeit und demselben Abschnitt in beiden Fassungen. **E** bezeichnet den ersten Blick am Zugang, **L** die Begegnung nach einer Lärmmeldung an Martins Standort, **R** einen kurzen Rückwärtsschritt am Eingang. In der Loge ist deutlich weniger los als nach der Meldung beim Nachtdesk. Auch ohne Lärmmeldung können Wachen Martin sehen. Der Kontrolllauf an der Lobby umfasst den ganzen Empfang. Die obere Galerie im Posttunnel zeigt die lange Sichtachse. Die vollständigen Rückwege und Spielzeiten stehen getrennt in den Eingabefahrten.

Sechs Bilder wärmen jede Einstellung auf. Es folgen 32 gemessene Bilder mit je vier echten 120-Hz-Schritten und einem Aufruf von `render`. Das sind 1,067 Sekunden Weltzeit pro Einstellung. Das Messprogramm steuert den Bildtakt, setzt die Zähler von Three.js pro Bild zurück und zählt Eintritte und Schleifendurchläufe der A*-Suche in `space.js`. Die Bilder werden erst danach gespeichert. Die Kamera war an allen Standorten frei. Bei allen Bildpaaren ohne Rückwärtsschritt blieb ihre Grundposition unverändert.

**Lesart.** In jeder Zelle steht der Referenzwert links vom Pfeil und der neue Wert rechts. Doppelte Zahlen geben Median und 95. Perzentil an. Beim Bildabstand zählen die Wartezeit bis zum nächsten Browserbild und die Arbeit an diesem Bild. Die Simulationszeit gilt für alle vier Schritte zusammen. Die Zeichenaufrufe sind der Median über alle Bilder, die Suchwerte sind Summen pro Einstellung. Der JS-Speicher ist die Momentaufnahme des verwendeten Heaps in MiB, einschliesslich gemeinsam genutzter Objekte und früherer Räume. Er schwankt mit der Speicherbereinigung. Geometrien und Texturen sind die vom Renderer gemeldeten Anzahlen. Der Grafikspeicher in Byte wurde nicht gemessen.

Über die 26 Einstellungen je Profil blieb der Median der Bildmediane bei **16,7 ms**. Der Median der einzelnen P95-Werte ging am Desktop von 17,00 auf 17,15 ms und blieb quer bei 17,10 ms. Der höchste P95 trat am Desktop in der ersten Einstellung des Druckhauses auf und stieg von 25,9 auf 26,5 ms. Quer sank der höchste P95 von 18,8 auf 18,0 ms. Das sind kurze, vom Bildtakt des Rechners begrenzte Stichproben. Ein einzelner Ausreisser kann das P95 verändern.

Die Lobby kostet sichtbar mehr Zeichenaufrufe. Am Eingang stieg der Median am Desktop von 513 auf 656, beim Zurückgehen von 515 auf 657. Quer lag die Spitze beim Rückweg bei 667. Die ruhende Wache behält ihre Silhouette auf Distanz. Bauteile eines Gelenks werden in `actors.js` bei `bake` zusammengefasst, Schatten erhalten auf niedriger Stufe eine kürzere Reichweite. Der Median der Zeichenaufrufe über alle Einstellungen ging am Desktop von 267,5 auf 257,5 und quer von 279 auf 283,5. Der mittlere der 26 Heap-Messwerte stieg am Desktop von 163,5 auf 169 MiB und sank quer von 172,5 auf 170 MiB. Je Profil liefen im Ausschnitt 14 statt 54 Pfadsuchen mit 1168 statt 8592 Schleifendurchläufen. Das Ergebnis hängt von Belegung, Startphasen und Sichtkontakt ab. Die aufwendigste einzelne P95-Simulation am Archiv im Hochhaus brauchte quer 10,7 ms. Aus den Stichproben lässt sich keine Leistungszusage für ein Telefon ableiten.

```sh
python -B tests/ortsprobe.py --gpu --name vorher --root <Referenzbaum>
python -B tests/ortsprobe.py --gpu --name nachher
```

Die JSON-Dateien enthalten zusätzlich Kamerapose, Rendergrösse, Höchstwerte, Bewegung, aktive Posten ausserhalb der Routine und Lebenspunkte. Ein eigener Zielordner lässt sich mit `--ordner` wählen.

## Desktop

[Vorher als JSON](../previews/wachdienst/vorher-desktop.json) · [Nachher als JSON](../previews/wachdienst/nachher-desktop.json)

| Ort | Bild | Abstand ms | Aufrufe | Simulation ms | Suchen / Knoten | Heap MiB | Geometrien / Texturen |
| --- | --- | --- | ---: | --- | --- | --- | --- |
| Druckhaus | E | 16,7/25,9 → 16,7/26,5 | 142 → 159 | 0,8/3,7 → 1,2/4,7 | 0/0 → 0/0 | 189 → 182 | 566/17 → 565/17 |
| Druckhaus | L | 16,6/16,8 → 16,6/17,2 | 240 → 339 | 0,9/2,5 → 1,2/2,7 | 0/0 → 0/0 | 186 → 207 | 656/28 → 717/28 |
| Druckhaus | R | 16,7/17,1 → 16,7/17,1 | 149,5 → 166,5 | 0,8/2 → 0,7/1,5 | 0/0 → 0/0 | 186 → 189 | 656/28 → 717/28 |
| Hochhaus | E | 16,65/17 → 16,65/17 | 513 → 656 | 1,1/4,5 → 1/1,5 | 1/176 → 0/0 | 201 → 197 | 1023/31 → 1167/31 |
| Hochhaus | L | 16,7/17 → 16,7/17,2 | 165 → 200,5 | 1,4/6,4 → 1,55/9,2 | 2/376 → 2/640 | 223 → 220 | 1086/31 → 1246/31 |
| Hochhaus | R | 16,7/16,9 → 16,7/17 | 515 → 657 | 0,85/3,4 → 0,9/2,1 | 1/200 → 0/0 | 216 → 209 | 1087/31 → 1247/31 |
| Tramdepot | E | 16,7/16,9 → 16,7/17,1 | 519 → 583 | 1,1/6,6 → 1/1,6 | 3/653 → 1/13 | 137 → 219 | 1058/32 → 1175/32 |
| Tramdepot | L | 16,7/19,6 → 16,7/17,8 | 211 → 217 | 2,2/11,3 → 1,9/6,4 | 6/1295 → 1/13 | 138 → 139 | 1059/32 → 1176/32 |
| Güterhafen | E | 16,7/17,6 → 16,6/17,1 | 461 → 509 | 0,7/2 → 0,6/1,1 | 1/320 → 0/0 | 151 → 152 | 1118/34 → 1193/34 |
| Güterhafen | L | 16,7/16,9 → 16,7/17,1 | 281 → 287 | 1,25/6,9 → 1,1/6,7 | 4/367 → 2/64 | 160 → 156 | 1191/35 → 1267/35 |
| Posttunnel | E | 16,7/17 → 16,7/17,3 | 487 → 540 | 1,2/6,6 → 1,1/2 | 1/320 → 0/0 | 151 → 169 | 1271/36 → 1321/36 |
| Posttunnel | L | 16,7/17 → 16,7/17,2 | 175 → 177 | 1,1/6,5 → 1,15/4,2 | 1/320 → 0/0 | 157 → 169 | 1271/36 → 1321/36 |
| Banktresor | E | 16,7/17 → 16,7/17,4 | 254 → 256 | 0,95/2,4 → 1,4/2,7 | 2/62 → 1/15 | 157 → 169 | 1181/36 → 1230/36 |
| Banktresor | L | 16,65/17 → 16,65/17,9 | 167 → 169 | 1,1/1,5 → 1,3/1,7 | 0/0 → 0/0 | 178 → 165 | 1266/36 → 1316/36 |
| Zürich HB | E | 16,7/17,1 → 16,7/16,8 | 298 → 259 | 0,55/1,3 → 0,4/0,8 | 1/7 → 0/0 | 160 → 167 | 1270/38 → 1303/38 |
| Zürich HB | L | 16,65/16,9 → 16,6/16,9 | 232 → 217 | 1,2/7,4 → 0,9/7,1 | 8/1036 → 4/352 | 172 → 173 | 1304/38 → 1337/38 |
| Seehotel | E | 16,65/17 → 16,7/17 | 250 → 223 | 0,8/1,5 → 0,4/1 | 1/4 → 0/0 | 175 → 170 | 1218/38 → 1250/38 |
| Seehotel | L | 16,7/17,2 → 16,7/17,5 | 201 → 185 | 0,7/1,7 → 0,55/1,2 | 2/12 → 0/0 | 164 → 182 | 1227/38 → 1259/38 |
| Rechenzentrum | E | 16,7/17,1 → 16,6/17 | 369 → 315 | 0,5/0,9 → 0,3/1 | 1/320 → 0/0 | 160 → 157 | 1255/40 → 1288/40 |
| Rechenzentrum | L | 16,7/16,9 → 16,7/17,1 | 338 → 289 | 0,5/1,4 → 0,4/0,7 | 1/320 → 0/0 | 150 → 169 | 1272/40 → 1305/40 |
| Güterzug 40 | E | 16,6/17 → 16,7/17,2 | 374 → 310 | 0,7/4,3 → 0,4/0,6 | 2/640 → 0/0 | 172 → 167 | 1286/42 → 1323/42 |
| Güterzug 40 | L | 16,7/17,1 → 16,6/17,5 | 308 → 219,5 | 1,05/4,7 → 0,7/4,5 | 6/177 → 2/34 | 154 → 164 | 1305/42 → 1325/42 |
| Industriehafen | E | 16,65/16,8 → 16,7/17 | 450 → 399 | 0,5/2,6 → 0,3/0,8 | 3/960 → 0/0 | 152 → 166 | 1368/49 → 1389/49 |
| Industriehafen | L | 16,7/16,9 → 16,7/17,7 | 99 → 104 | 0,7/4,1 → 0,7/3,7 | 5/970 → 0/0 | 163 → 152 | 1373/49 → 1396/49 |
| Villa | E | 16,7/17 → 16,7/16,9 | 311 → 305 | 0,5/0,7 → 0,4/0,7 | 0/0 → 1/37 | 171 → 167 | 1407/50 → 1424/50 |
| Villa | L | 16,65/17,2 → 16,65/17,8 | 68 → 69 | 0,55/1,4 → 0,7/1,8 | 2/57 → 0/0 | 179 → 176 | 1408/50 → 1425/50 |

## Touch quer

[Vorher als JSON](../previews/wachdienst/vorher-quer.json) · [Nachher als JSON](../previews/wachdienst/nachher-quer.json)

| Ort | Bild | Abstand ms | Aufrufe | Simulation ms | Suchen / Knoten | Heap MiB | Geometrien / Texturen |
| --- | --- | --- | ---: | --- | --- | --- | --- |
| Druckhaus | E | 16,6/17,2 → 16,6/17,1 | 158 → 175 | 0,95/3,1 → 1/3,7 | 0/0 → 0/0 | 187 → 183 | 577/17 → 576/17 |
| Druckhaus | L | 16,6/17,2 → 16,7/18 | 251 → 347 | 1,1/2,4 → 1,4/3 | 0/0 → 0/0 | 185 → 205 | 675/28 → 737/28 |
| Druckhaus | R | 16,7/17,2 → 16,65/17,3 | 165 → 182 | 0,7/2,6 → 0,7/2,3 | 0/0 → 0/0 | 184 → 187 | 675/28 → 737/28 |
| Hochhaus | E | 16,7/17,2 → 16,6/17 | 524 → 664 | 1,2/3,7 → 1,15/1,8 | 1/176 → 0/0 | 196 → 201 | 1058/31 → 1187/31 |
| Hochhaus | L | 16,7/16,9 → 16,65/17,1 | 172 → 205,5 | 1,25/9,6 → 1,3/10,7 | 2/376 → 2/640 | 218 → 198 | 1121/31 → 1266/31 |
| Hochhaus | R | 16,7/17,3 → 16,7/17,1 | 529 → 667 | 0,8/1,5 → 0,9/1,7 | 1/200 → 0/0 | 209 → 212 | 1122/31 → 1267/31 |
| Tramdepot | E | 16,7/17 → 16,65/17 | 556 → 624 | 1,3/6,7 → 1/2,1 | 3/653 → 1/13 | 213 → 202 | 1105/32 → 1209/32 |
| Tramdepot | L | 16,7/18,8 → 16,6/17,7 | 243 → 248 | 2,35/10,2 → 1,7/7,1 | 6/1295 → 1/13 | 227 → 228 | 1105/32 → 1209/32 |
| Güterhafen | E | 16,65/17,1 → 16,7/16,9 | 495 → 542 | 0,8/1,8 → 0,75/1,1 | 1/320 → 0/0 | 147 → 148 | 1173/35 → 1247/35 |
| Güterhafen | L | 16,6/17,3 → 16,7/17,3 | 280 → 288 | 1,1/6,2 → 0,95/6,3 | 4/367 → 2/64 | 155 → 152 | 1213/35 → 1288/35 |
| Posttunnel | E | 16,7/17,4 → 16,7/17 | 515 → 571 | 1,1/6,3 → 0,95/1,6 | 1/320 → 0/0 | 149 → 165 | 1293/36 → 1342/36 |
| Posttunnel | L | 16,7/17,1 → 16,6/17,1 | 185 → 186 | 1/6 → 0,95/4 | 1/320 → 0/0 | 156 → 165 | 1293/36 → 1342/36 |
| Banktresor | E | 16,65/17 → 16,7/17,3 | 278 → 290 | 1/3,2 → 1,3/3 | 2/62 → 1/15 | 158 → 167 | 1213/36 → 1269/36 |
| Banktresor | L | 16,7/16,9 → 16,6/17,2 | 167 → 169 | 0,8/1,4 → 1,1/1,7 | 0/0 → 0/0 | 154 → 164 | 1298/36 → 1355/36 |
| Zürich HB | E | 16,7/16,9 → 16,7/17 | 317 → 279 | 0,7/1,5 → 0,5/0,9 | 1/7 → 0/0 | 167 → 166 | 1303/38 → 1343/38 |
| Zürich HB | L | 16,7/17 → 16,6/17,5 | 234 → 217 | 1,1/6,2 → 1,1/6,4 | 8/1036 → 4/352 | 177 → 170 | 1329/38 → 1369/38 |
| Seehotel | E | 16,7/16,8 → 16,6/17,3 | 248 → 223 | 0,85/1,6 → 0,5/1,3 | 1/4 → 0/0 | 175 → 168 | 1247/38 → 1286/38 |
| Seehotel | L | 16,6/17,3 → 16,7/17,3 | 215 → 202 | 0,7/2,4 → 0,5/1,2 | 2/12 → 0/0 | 164 → 180 | 1253/38 → 1292/38 |
| Rechenzentrum | E | 16,7/16,8 → 16,7/17,5 | 391 → 338 | 0,5/1,1 → 0,3/1,1 | 1/320 → 0/0 | 169 → 178 | 1293/40 → 1333/40 |
| Rechenzentrum | L | 16,7/17,2 → 16,7/17,1 | 346 → 291 | 0,5/1,8 → 0,3/0,6 | 1/320 → 0/0 | 161 → 165 | 1299/40 → 1339/40 |
| Güterzug 40 | E | 16,65/17 → 16,7/17,1 | 370 → 308 | 0,6/4,1 → 0,4/0,7 | 2/640 → 0/0 | 185 → 168 | 1311/42 → 1356/42 |
| Güterzug 40 | L | 16,7/16,8 → 16,6/17 | 307 → 219,5 | 1,05/4,3 → 0,7/2,8 | 6/177 → 2/34 | 167 → 166 | 1328/42 → 1356/42 |
| Industriehafen | E | 16,65/17 → 16,7/17,2 | 466 → 418 | 0,6/3,1 → 0,35/0,6 | 3/960 → 0/0 | 189 → 173 | 1394/49 → 1424/49 |
| Industriehafen | L | 16,65/17,2 → 16,7/17,1 | 98 → 103 | 0,85/4,8 → 0,5/2,7 | 5/970 → 0/0 | 176 → 183 | 1398/49 → 1428/49 |
| Villa | E | 16,7/16,9 → 16,7/16,8 | 348 → 342 | 0,4/0,8 → 0,3/0,6 | 0/0 → 1/37 | 162 → 162 | 1435/50 → 1461/50 |
| Villa | L | 16,65/17,2 → 16,6/17,4 | 69 → 70 | 0,6/2,5 → 0,6/1,1 | 2/57 → 0/0 | 170 → 170 | 1435/50 → 1461/50 |
