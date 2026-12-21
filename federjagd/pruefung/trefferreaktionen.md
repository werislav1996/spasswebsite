# Moorhuhn: Ted Redemption · Treffer und Landungen

Stand vom 21. Dezember 2026 für [Federjagd](../index.html). Die fünf Bildtafeln zeigen beschriftete Ausschnitte aus Chrome. Für die Aufnahmen wurden Ziele, Trefferwinkel und Zeitpunkte im vorhandenen Testzugang eingestellt. Die Bilder werden vom Spiel nicht geladen. Die [Dokumentation zu Ted und den Waffen](README.md) beschreibt die vorangegangenen Arbeiten.

## Woran man die Waffen erkennt

![Bogen, Bumerang, Armbrust, Revolver, Pumpgun, Zwillings-MP, Präzisionsgewehr, Trommel-Shotgun, Frost, Tesla, Gatling und Minigun](treffer.webp)

![Weitere zehn Waffen sowie die Classic-Flinte und die Minigun mit reduzierter Bewegung](salven.webp)

| Waffe | Bewegung nach dem Treffer |
| --- | --- |
| Bogen | Der Pfeil zieht das Huhn je nach Spannung mit. Nach einem Flügelschlag gleitet es schräg ab. |
| Bumerang | Die Drehung folgt der Flugrichtung am Kontaktpunkt. Sterne kreisen um den Kopf, der Körper beschreibt eine Spirale. |
| Armbrust | Der Bolzen bleibt stecken. Das Huhn klappt die Flügel an und kippt vorwärts. |
| Doppelarmbrust | Einschlagwinkel und Seite des jeweiligen Bolzens bestimmen die Schräglage und die seitliche Bewegung. |
| Revolver | Die Flügel strecken sich beim Rückwärtssalto. Einzelne grosse Federn lösen sich. |
| Pistole | Ein Flügel hängt nach unten, der andere versucht den Sturz abzufangen. |
| Doppelpistolen | Schussseite und Winkel bestimmen, wohin das Huhn kippt und nachschwingt. |
| Doppelflinte | Der Treffer hebt das Huhn mit gestreckten Beinen über eine breite Federwolke. |
| Pumpgun | Beide Flügel schnellen auseinander. Das Huhn trudelt in Schussrichtung. Classic dämpft Impuls und Federzahl. |
| Maschinenpistole | Schnelle kurze Flügelschläge und ein enger Federstoss begleiten das seitliche Kippen. |
| Zwillings-MP | Die Flügel flattern versetzt, der Körper taumelt und zieht eine kurze Federspur. |
| Präzisionsgewehr | Nach einem kurzen Ruck hält das Huhn inne und fällt fast senkrecht. |
| Sturmgewehr | Jeder registrierte Kontakt der Salve löst einen eigenen Ruck aus. Die Schussnummer beeinflusst die Stärke. |
| Auto-Shotgun | Ein energischer Flügelschlag geht in einen schnellen Überschlag mit steilem Fall über. |
| Trommel-Shotgun | Die Rotation klingt langsam ab. Beine und Flügel schwingen über mehrere Drehungen nach. |
| Granatwerfer | Der Abstand vom Zentrum bestimmt den radialen Schub. Russ, Rauch und glimmende Federn begleiten den Sturz. |
| Leichtes MG | Das Huhn wird seitlich mitgerissen, flattert kurz und verliert einzelne Federn. |
| Schweres MG | Der Körper fliegt weiter zur Seite, überschlägt sich langsam und landet schwer. |
| Frostkanone | Die aktuelle Haltung erstarrt. Nach dem letzten Treffer fällt der Eisblock und zerspringt beim Aufprall. |
| Tesla-Kanone | Jedes Glied der Kette reagiert in seiner eigenen Einschlagrichtung. Das Gefieder sträubt sich, Restblitze klingen ab. |
| Kurbel-Gatling | Das Huhn dreht sich spiralförmig und schleudert einzelne Federn nach aussen. |
| Minigun | Auf einen starken gerichteten Federstoss folgt eine schnelle, gedämpfte Drehung mit Federspur. |

## Druckwelle, Körper und Gesichter

![Eine Granate trifft sechs Hühner von verschiedenen Seiten](gruppe.webp)

`explodeProjectile` gibt den Abstand und den bereits für die Trefferprüfung verwendeten Radius an `createBirdHitReaction` weiter. Der visuelle Schub nimmt zum Rand hin ab. Bei einem fast exakt mittigen Treffer wählt das Spiel einmal eine schräge Richtung nach oben. Die vorhandene Bewegung fliesst in den Sturz ein. Maximal sechs Kontakte, der Radius von 108 Einheiten und die Skalierung auf 76 Prozent unter 700 Pixeln Breite bleiben erhalten.

`HIT_PROFILES` enthält die 22 Bewegungsprofile. `BIRD_HIT_MODIFIERS` unterscheidet acht Hühnertypen. Mini-Hühner drehen sich schneller, Turbo-Hühner behalten mehr Geschwindigkeit, Chaos-Hühner flattern unregelmässig. Goldene Hühner glitzern bis zur Landung. Panzer und Boss geben dem Körper mehr Gewicht. Läufer stolpern, rollen und rutschen auf der vorhandenen Laufspur. Das normale Huhn dient als Vergleich.

`birdMotion` berechnet die Stellung beider Flügel, der Beine, des Schwanzes und des Kopfes. Die Rotation in der Spielwelt erfolgt vor der Spiegelung des Körpers. Beim Kopf wird die Spiegelung wieder aufgehoben. Das eingebettete Foto behält seine Proportionen. Zubehör schwingt mit.

![Panzer und Helm lösen sich nacheinander, Frost hält die Haltung fest und der Boss reagiert auf Schaden](panzer.webp)

`shedArmor` vergleicht die Lebenspunkte vor und nach einem Treffer mit beiden Rüstungsschwellen. Auch bei einem einzelnen starken Treffer können beide Teile abfliegen. Bei verbleibenden Lebenspunkten verschiebt sich nur die Zeichnung. `freezeBird` hält unter anderem Flügelschlag, Flugrichtung und Laufphase fest. Die bestehende Verlangsamung läuft weiter.

## Landung und Lebensdauer

![Wasserkrone, Eisbruch, Hügel, Staub, rutschender Läufer und bewegtes Schilf](landung.webp)

`BIRD_SCENE` teilt Hügelkurven, Schilfpositionen und die Wasserhöhe beim Seerosenfeld mit dem Renderer. Die Tiefenebene ergibt sich aus Typ, Grösse, Flughöhe und gegebenenfalls Classic-Distanz. `resolveBirdLanding` erzeugt je nach Kontakt Wellen, schwimmende Federn, Tropfen, Blätter, Staub oder Eissplitter. Hinter dem Hügel und beim Eintauchen wird das Huhn an der Oberfläche abgeschnitten. Ein Boss kann einen kleinen Kamerastoss auslösen, sobald kein stärkerer Impuls aktiv ist. Bei seitlichem Verlassen des Bilds kann die Animation ohne Aufprall enden.

Beim letzten Treffer ist das Ziel sofort aus der Trefferprüfung ausgeschlossen. Der bisherige Zeitpunkt, zu dem ein Platz für neue Ziele frei wird, läuft getrennt von der Zeichnung weiter. Danach können bis zu 32 sichtbare Abstürze in `falls` auslaufen. Die freie Fallphase hat eine Sicherheitsgrenze von 3,15 Sekunden. Ein begonnener Aufprall hat eine eigene begrenzte Dauer. Bei voller Belegung wird der älteste rein visuelle Absturz entfernt. Das gemeinsame Budget bleibt bei 150 Partikeln. Punkteanzeigen, abfliegende Ausrüstung und Wasserwellen erhalten Vorrang.

Pro Huhn ist höchstens eine passende Sonderbewegung möglich. Dazu gehören der Hubschrauberversuch, das Kopfübertaumeln, der Blick zur Kamera, hektisches Strampeln, ein verspäteter Helm, Mehrfachsaltos und kurzes Wiederauftauchen im Wasser. Reduzierte Bewegung dämpft die Rotation, begrenzt die Partikel und unterdrückt Sonderbewegungen, schnelle elektrische Zuckungen und zusätzliche Kamerastösse.

## Prüfung

Getestet unter Windows mit Node.js 24.15.0 und Chrome 159.0.8154.108. Die beiden wiederholbaren Tests werden im Stammverzeichnis von `spasswebsite` ausgeführt.

| Prüfung | Beobachtung |
| --- | --- |
| `node tests/federjagd.test.cjs` | 48 von 48 Tests bestanden, davon neun neu. Dazu zählen alle Waffen und Typen, die Salve gegen Panzerung, Bumerangkontakte in beiden Richtungen, Frost, seltene Varianten und 42 gleichzeitige lange Gleitflüge. |
| `python -B tests/federjagd.browser.py` | Bestanden für die geprüften Eingaben und Abläufe. Classic und Ted Redemption, Maus, Tastatur, emulierter Touch, Drehung, Deckung, Pause, Fortsetzen, Spielende, Neustart, getrennte Rekorde und blockierter Speicher. Keine Konsolen-, Seiten- oder HTTP-Fehler. |
| Vergleich mit der lokalen Ausgangskopie | Bei identischen Eingaben und Zufallsfolgen stimmten in 92 simulierten Runden 38 640 Zustände überein. Verglichen wurden unter anderem aktive Ziele, frei werdende Plätze, Spawnzeiten, Projektile, Wertung, Statistik, Munition und Spielzeit. Insgesamt 2 176 gewertete Hühner. Die vier eingebetteten Bilder, der Fotocode, die Waffenzeichnung und Teds Kopf blieben identisch. |
| Zusätzliche kontrollierte Chrome-Prüfung | Je 704 Kombinationen aus 22 Waffen, acht Typen, zwei Flugrichtungen und zwei Bewegungseinstellungen bei 1366 × 768, 390 × 844 und 844 × 390. Je Format 1 046 Renderaufrufe einschliesslich echter Auslösungen aller Waffen, Bumerang in beiden Richtungen, Tesla-Kette, Salve, Granaten am Rand und in Gruppen sowie Minigun-Dauerfeuer. Die Fotoachsen blieben gleich lang und rechtwinklig, die Orientierung blieb erhalten. Keine Browserfehler. |
| Lasttest mit laufender Spieluhr | Je Format 180 Bildabstände bei neun Explosionen in drei Gruppen mit insgesamt 54 Treffern. Höchstens 150 Partikel, danach keine verbliebenen Ziele, Fallobjekte, Partikel oder Spuren. Median jeweils 16,7 ms. Das 95. Perzentil lag im ersten Desktop-Lauf bei 50,1 ms, in den beiden emulierten Mobilformaten bei 17,0 und 17,1 ms. |
| Wiederholung des Desktop-Lasttests | Je zwei Durchläufe mit der Ausgangskopie und der neuen Version. Median jeweils 16,7 ms. Das 95. Perzentil der Bildabstände lag vorher bei 17,0 bis 17,3 ms und nachher bei 16,9 bis 17,1 ms. Die mediane reine Ausführungszeit des Renderaufrufs stieg von 3,5 bis 3,6 ms auf 4,0 bis 4,1 ms. Die Aussetzer des ersten Laufs traten in den Wiederholungen nicht erneut auf. |

Die zusätzlichen Vergleichs-, Bild- und Lastprüfungen liefen mit temporären lokalen Hilfsskripten. Die Bildtafeln sind Momentaufnahmen. Die Kollisionsflächen für Landungen sind vereinfachte Landschaftsebenen. Echte Mobilgeräte, andere Browser, die öffentliche Website und mehrstündige Sitzungen wurden nicht geprüft.
