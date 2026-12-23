# Fahrten und Fusswege im Vergleich

Die Zeiten sind simulierte Spielsekunden in den beiden automatisierten Durchläufen ab Kapitelstart. Die zurückgelegte Strecke stammt aus dem Spiel. Jede Route hat den Missionsbericht erreicht. Die Zahl in der letzten Spalte zählt geprüfte Speicherereignisse, einschliesslich Mehrfachspeicherungen in einer Phase.

| Kapitel | Route | Basis s | Umbau s | Basis m | Umbau m | HP | Laden |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 01 Zürich | Hauptweg | 240,57 | 240,57 | 777,10 | 777,10 | 100 | 7 |
| 01 Zürich | Nebenweg | 207,83 | 207,83 | 689,20 | 689,20 | 100 | 7 |
| 02 Kloten | Hauptweg | 279,41 | 281,18 | 927,00 | 934,50 | 100 | 4 |
| 02 Kloten | Nebenweg | 253,23 | 253,18 | 843,90 | 843,90 | 100 | 4 |
| 03 Mittelland | Hauptweg | 306,33 | 312,72 | 5166,90 | 5186,40 | 100 | 6 |
| 03 Mittelland | Nebenweg | 309,16 | 315,09 | 5203,90 | 5223,40 | 98 | 6 |
| 04 Meggen | Hauptweg | 144,16 | 142,27 | 464,40 | 464,40 | 100 | 4 |
| 04 Meggen | Nebenweg | 272,62 | 272,62 | 467,80 | 467,80 | 100 | 4 |
| 05 Luzern | Hauptweg | 259,80 | 270,05 | 858,70 | 891,00 | 100 | 4 |
| 05 Luzern | Nebenweg | 250,67 | 263,42 | 828,90 | 869,60 | 100 | 4 |
| 06 See und Werft | Hauptweg | 394,41 | 393,55 | 4965,10 | 4965,00 | 100 | 5 |
| 06 See und Werft | Nebenweg | 390,28 | 400,58 | 4965,50 | 5006,30 | 100 | 5 |
| 07 Schöllenen | Hauptweg | 266,42 | 268,77 | 873,30 | 870,60 | 100 | 4 |
| 07 Schöllenen | Nebenweg | 267,67 | 269,97 | 882,90 | 884,20 | 100 | 4 |
| 08 Adlerauge | Hauptweg | 283,15 | 281,14 | 492,60 | 492,60 | 100 | 4 |
| 08 Adlerauge | Nebenweg | 283,52 | 287,08 | 543,30 | 543,30 | 98 | 4 |
| 09 Réduit | Hauptweg | 243,12 | 245,05 | 777,30 | 777,30 | 100 | 5 |
| 09 Réduit | Nebenweg | 239,81 | 235,92 | 778,70 | 778,70 | 100 | 4 |
| 10 Oberalp | Hauptweg | 353,18 | 352,66 | 4196,60 | 4196,60 | 100 | 4 |
| 10 Oberalp | Nebenweg | 352,37 | 354,03 | 4188,70 | 4196,20 | 96 | 4 |
| 11 Schattenried | Hauptweg | 459,28 | 456,92 | 712,70 | 713,80 | 100 | 5 |
| 11 Schattenried | Nebenweg | 520,08 | 521,64 | 918,50 | 918,60 | 100 | 5 |
| 12 Thun | Hauptweg | 236,32 | 236,32 | 1645,10 | 1645,10 | 100 | 5 |
| 12 Thun | Nebenweg | 240,04 | 248,41 | 1711,40 | 1806,90 | 100 | 5 |
| 13 Bern | Hauptweg | 300,88 | 301,18 | 952,40 | 954,30 | 100 | 5 |
| 13 Bern | Nebenweg | 248,43 | 260,54 | 804,80 | 832,00 | 100 | 4 |

## WebGL mit identischer Kamera

Chromium mit SwiftShader, 384 × 216. Die Hauptserie enthält die Blickpunkte der Referenz. Die zweite Serie übernimmt zusätzliche Standorte aus dem Umbau. Ein Messwert umfasst Rendern und das synchrone Auslesen eines Pixels. Laufende Paralleltests beeinflussen die Wandzeit. Der Aufbau schliesst Karte und Szene ein. Die Zahl der Instanzen zählt sichtbare und zunächst verborgene Objekte gemeinsam.

| Kapitel | Hauptbilder | Zusatzbilder | Instanzen vorher / nachher | Median ms vorher / nachher | p95 ms vorher / nachher | Aufbau ms vorher / nachher |
| --- | ---: | ---: | --- | --- | --- | --- |
| 01 Zürich | 172 | 61 | 47405 / 47448 | 414 / 416 | 809 / 779 | 845 / 435 |
| 02 Kloten | 288 | 315 | 18331 / 18505 | 175 / 217 | 254 / 355 | 353 / 509 |
| 03 Mittelland | 71 | 56 | 27756 / 27853 | 122 / 159 | 255 / 308 | 431 / 872 |
| 04 Meggen | 175 | 296 | 13212 / 13382 | 262 / 260 | 454 / 456 | 260 / 973 |
| 05 Luzern | 107 | 31 | 24677 / 25265 | 337 / 418 | 599 / 772 | 230 / 392 |
| 06 See und Werft | 74 | 24 | 30464 / 30413 | 260 / 285 | 390 / 463 | 370 / 552 |
| 07 Schöllenen | 122 | 10 | 7484 / 7496 | 130 / 147 | 247 / 284 | 242 / 256 |
| 08 Adlerauge | 120 | 15 | 8952 / 9390 | 185 / 180 | 273 / 275 | 200 / 252 |
| 09 Réduit | 118 | 26 | 16789 / 16956 | 186 / 193 | 357 / 347 | 255 / 386 |
| 10 Oberalp | 95 | 31 | 17169 / 17284 | 204 / 151 | 553 / 373 | 392 / 314 |
| 11 Schattenried | 85 | 74 | 12238 / 11979 | 166 / 171 | 318 / 336 | 257 / 251 |
| 12 Thun | 75 | 27 | 13761 / 13998 | 104 / 145 | 246 / 375 | 252 / 410 |
| 13 Bern | 148 | 197 | 28440 / 28672 | 231 / 230 | 614 / 549 | 380 / 243 |

Die Galerie zeigt paarweise dieselben Positionen, auch dort, wo die alte Fassung noch keinen Weg hatte. Einige Aufnahmen treffen deshalb eine Wand. Die isolierten Kameras verwenden geöffnete Türen und vier Blickrichtungen an Verzweigungen. Sie prüfen keine Gegnerlogik.

70 Ortsbild · 326 Treppe · 339 Vor · 339 Links · 342 Rechts · 339 Zurück · 1058 Fenster
