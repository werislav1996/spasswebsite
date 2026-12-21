# Moorhuhn: Ted Redemption · Animationen

Stand vom 21. Dezember 2026 für [Federjagd](../index.html), Katalog-ID `moorhuhn`. Grundlage war der lokale, bereits bearbeitete Spielstand. Die Bilder sind beschriftete Ausschnitte aus dem Spielcanvas in Chrome. Für die Aufnahmen wurden über den vorhandenen Testzugang Waffen ausgewählt, Ziele platziert und Zeitpunkte angesteuert. Die WebP-Dateien dienen nur der Dokumentation.

[Das Arsenal mit 45 Waffen](arsenal-45.md) zeigt die 13 neuen Wunderwaffen und zehn Geheimwaffen, ihre Freischaltungen sowie die Ergebnisse der Erweiterungsprüfung. Die folgenden Aufnahmen dokumentieren die ursprünglichen 22 Waffen.

[Treffer und Landungen der Hühner](trefferreaktionen.md) zeigt die ursprünglichen 22 Waffenprofile, die Reaktionen der acht Hühnertypen und die Ergebnisse der anschliessenden Prüfung.

## Ted und die Waffen

![Ted in Ruhe, beim Schuss und beim Nachladen](ted.webp)

`TedDirector.update` führt die Blickrichtung mit einer gedämpften Feder nach. Der Renderer kombiniert Zielen, Atembewegung, Rückstoss, Nachladen, Fang und Schreck am Kragen. `hunter` begrenzt die Verschiebung des Kopfes gegenüber dem Oberkörper pro Achse auf vier lokale Einheiten. Der gesamte Drehwinkel bleibt auch bei einer Explosion unter zwölf Grad. `tedHead` verwendet weiter das eingebettete Foto und die vorhandenen Ausschnitte fürs Blinzeln. Beim Rekord hebt Ted im Ergebnisbild den Kopf.

[Alle 22 Waffen und drei Ladebewegungen ansehen](arsenal.webp)

| Waffen | Sichtbare Bewegung und Auslöser |
| --- | --- |
| Bogen, Bumerang, Armbrust, Doppelarmbrust | Bogenarme und Pfeil folgen dem Auszug. Der Fang richtet sich nach der tatsächlichen Rückkehr. Die beiden Sehnen der Doppelarmbrust schwingen nach dem gemeinsamen Abschuss unterschiedlich aus. |
| Revolver, Pistole, Doppelpistolen | Der Hahn schlägt vor, die Trommel rastet ein und schwenkt zum Auswerfen aus. Die Pistolen haben bewegliche Schlitten und Magazine. Jede Pfote behält ihren eigenen Schusszeitpunkt. |
| Doppelflinte, Pumpgun, Classic-Flinte | Laufwechsel und Scharnier, Auswurf verbrauchter Patronen und Zuführung. Der vordere Griff läuft beim Pumpen mit. Classic übernimmt weiter die laufende Pose beim nächsten Druck. |
| Maschinenpistole, Zwillings-MP, Präzisionsgewehr, Sturmgewehr | Schneller Verschluss, getrennte Seiten, langsamer Kammerstängel und drei Impulse pro vollständig abgegebener Salve. |
| Auto-Shotgun, Trommel-Shotgun, Granatwerfer | Breites Mündungsfeuer und Schrotpatronen, Vorschub der Trommel, aufklappender Werfer mit Druckstoss und Rauchspur. |
| Leichtes und schweres MG, Gatling, Minigun | Der Gurt schwingt beim Einzug nach. Das schwere MG belastet die Schulter stärker. Die Spielzeit treibt Kurbel und Laufbündel auch beim Auslaufen an. Die vorhandene Schussfreigabe bleibt massgebend. |
| Frostkanone, Tesla-Kanone | Kristalle, Nebel und Kältestrahl sowie Spulenentladungen und verzweigte Blitze. Die Verbindungen folgen den vom Spiel ermittelten Kontakten. |

![Gatling und Minigun beim Anlaufen und im Dauerfeuer](dauerfeuer.webp)

![Froststrahl und Tesla-Kette an tatsächlichen Zielen](energie.webp)

## Granatwerfer

![Sechs Phasen eines Einschlags ohne Treffer](explosion.webp)

`explodeProjectile` bestimmt am Einschlagspunkt einmal pro Granate Form und Flugrichtungen. Der Feuerball und die Druckwelle nutzen den vorhandenen `blast`-Eintrag mit 0,48 Sekunden Lebensdauer. Der getrennte Eintrag `blastSmoke` lässt Rauch und Funken bis 0,9 Sekunden ausklingen. Beide werden mit den übrigen Spuren pausiert, skaliert und entfernt. Der Wirkungsradius beträgt weiterhin 108 Einheiten, bei weniger als 700 Pixeln Breite 76 Prozent davon. Pro Granate zählen höchstens sechs Treffer.

## Prüfung der ersten Ausbaustufe mit Ted und den Waffen

Getestet unter Windows mit Node.js 24.15.0 und Chrome 159.0.8154.108 über Playwright. Die folgenden Befehle laufen im Stammverzeichnis von `spasswebsite`.

| Prüfung | Ergebnis und Beobachtung |
| --- | --- |
| M1, M8, T6, T8 · `node tests/federjagd.test.cjs` | **Bestanden.** 39 von 39 Modelltests, davon fünf neu. Abgedeckt sind unter anderem 30, 60 und 120 Hz, Einzelschüsse, Salven, Nachladen, Wechsel, Schlusstreffer und Aufräumen nach Dauerfeuer. |
| A2, A4–A6, A8, T1, T2, T4, T5, T7 · `python -B tests/federjagd.browser.py` | **Bestanden für die getesteten Abläufe.** Maus, Tastatur und emulierter Touch, Kameraschwenk, Deckung, Bumerangfang, Waffenwahl, Fokusverlust, Pause, Fortsetzen, Neustart, Classic und Endlosmodus, Ergebnisansicht, getrennte Rekorde und blockierter Speicher. Keine Konsolen-, Seiten- oder HTTP-Fehler. |
| M1 · Vergleich mit der gesicherten Ausgangsdatei | **Bestanden.** Bei gleichen Eingaben und Zufallsfolgen stimmten 17 940 Simulationsschritte mit insgesamt 2 152 Schüssen überein. Verglichen wurden unter anderem Wertung, Munition, Schusszeiten, Zielzustände und Projektile bei 390 und 1366 Pixeln Breite. Alle nicht textlichen Waffenwerte, der eingebettete Bildblock und der Quelltext von `tedHead` waren identisch. |
| P2, P5, M9 · Zusätzliche Canvas-Prüfung | **Bestanden.** Je 1 171 kontrollierte Renderaufrufe bei 1366 × 768, 390 × 844 und 844 × 390. Alle 22 Waffen mit und ohne reduzierte Bewegung, extreme Zielwinkel, Wechsel, Laden, Rückkehr und überlappende Explosionen. Die Achsen der Kopftransformation blieben rechtwinklig und gleich lang. Der grösste gemessene Drehwinkel lag bei rund 11,95 Grad. |
| P3 · Mündung und Effekte | **Bestanden für die gemessenen Positionen.** Bei den geprüften Direktfeuerwaffen wurden am Schusszeitpunkt Blitz und Spuranfang verglichen, bei den rotierenden Läufen Blitz und Funkenursprung. Die Abweichung lag unter 0,001 CSS-Pixel. Die Kamerabewegung blieb bei reduzierter Bewegung ausgeschaltet. |
| T3 · Kurzvergleich | **Bestanden für die Stichprobe.** Zwei Läufe vor und zwei nach der Änderung mit je 200 gemessenen Bildabständen bei 1366 × 768, Minigun-Dauerfeuer und zwölf anfangs platzierten Zielen. In allen vier Läufen lag der Median bei 16,7 ms und das 95. Perzentil bei 17,0 bis 17,1 ms. Die Läufe hatten unterschiedliche Gesamtzeiten. |
| A9, D1, D4 · Umfang | **Bestanden.** Lokale Änderungen gegen die Ausgangskopien abgeglichen. Andere Spiele, Katalog, gemeinsam genutzte Dateien, Eingaben, Ton und Speicherlogik blieben unberührt. |

**Nicht geprüft** wurden echte Mobilgeräte, weitere Browser, die öffentlich bereitgestellte Website und das Speicherverhalten über mehrere Stunden. Die beiden mobilen Formate wurden in Chrome emuliert. Die zusätzlichen Messungen und Bildtafeln stammen aus einer kontrollierten lokalen Prüfung. Die beiden oben genannten Tests bleiben im Repository ausführbar.
