# Cut the Burger · Eingabe und Abnahme

Stand vom 19. Dezember 2026 für [cut-the-burger.html](../../cut-the-burger.html), ID `cut-the-burger`. Ausgangspunkt war die lokale Arbeitskopie mit Git-Blob `e49e044f5ede`. Die folgenden Messungen gelten für diesen Vergleich.

## Wie der Schnitt entsteht

`samplePointer` wandelt die Punkte mit `screenToWorld` um und verarbeitet auch die vom Browser zusammengefassten Zwischenpunkte. `CB.SwipeClock` führt die Ereigniszeit und die Bildzeit auf einer gemeinsamen Uhr. Bei einem Wisch prüft sie die Teilstrecke bis zur nächsten Grenze von 1/120 s an der dortigen Seilform. Bögen innerhalb eines Schritts bleiben in ihrer Reihenfolge erhalten. Die sichtbare Fingerspur folgt den gemeldeten Punkten sofort.

Während eines Wischs lässt die Bildschleife neuen Punkten bis zu 50 ms Zeit. Eintreffende Punkte lösen die Auswertung sofort bis zur letzten erreichten Schrittgrenze aus. Bei längeren Lücken läuft die Physik weiter. Bereits verarbeitete Schritte werden nie zurückgespult. Stillhalten schneidet kein vorbeischwingendes Seil. Ein Abbruch verwirft offene Teilstrecken. Beim Wechsel zwischen Hoch- und Querformat startet das neue Layout wie bisher pausiert und ohne zusätzlichen Versuch.

`Engine.getRopePoints` liefert die Mittellinie mit Durchhang. Nur die helle Faser bewegt sich um höchstens 0,5 Welteinheiten innerhalb der mindestens sechs Einheiten breiten Schnur. Die positive Fingertoleranz von neun CSS-Pixeln erhält genau diesen Spielraum. Bei Toleranz null gilt die Mittellinie. `ropeContact` ermittelt den ersten Eintritt entlang des Wischs einschliesslich der runden Enden und projiziert ihn auf das Seil. Bei gleichzeitigem Kontakt entscheidet die Schnur-ID.

## Vorher und nachher

**M1 · Vorher fehlgeschlagen, Nachtest bestanden.** In Rätsel 11 hoch führt der Finger bei Massstab 0,6 von (140, 129) nach (345, 129) in 32 Schritten. Der Balg folgt nach 3,5 s und die Blase nach 6 s. Angegeben sind die Schnittticks A/B und die Zahl gesammelter Pommes. «Boden» bedeutet Verlust vor den Folgeaktionen.

| Eingabe | Vorher normal | Vorher reduziert | Jetzt in beiden Modi |
| --- | --- | --- | --- |
| 30 Hz | 4/20 · Sieg mit 3 | 4/20 · Sieg mit 3 | 2/19 · Sieg mit 3 |
| 60 Hz | 2/20 · Boden mit 1 | 2/20 · Boden mit 1 | 2/19 · Sieg mit 3 |
| 120 Hz | 2/19 · Sieg mit 3 | 2/20 · Boden mit 1 | 2/19 · Sieg mit 3 |

Der lange Wisch von rechts bei y = 150 ergab vorher A, B und mit Zwischenpunkt B, A. Jetzt ergibt beides B, A. Von links bleibt es A, B. Ein absichtlich um einen Tick verlängerter Halt nach dem zwölften Schritt des ersten Versuchs verschiebt B auf Tick 21 und verändert die Geschwindigkeit.

## Wege und Spielstand

Nach dem ersten Sieg zeigt die Speisekarte in zwei Rätseln je zwei Stempelplätze. Nur der erfolgreiche Versuch mit drei Pommes kann einen Stempel verdienen. `routeTracker` wertet die Ereignisse dieses Versuchs aus. Ein wirkungsloser Balg zählt nie. Am Bon kann man den anderen Weg probieren oder gleich weitergehen.

| Rätsel | Erster Stempel | Zweiter Stempel |
| --- | --- | --- |
| 11 · Der Küchenumweg | Der Balg trifft die tragende Blase. | Der Burger schwingt ohne Blasenfang und wirksamen Luftstoss zur Rutsche. |
| 37 · Die Pommesgabel | Vom Eis mit Luftstoss durch den rechten Eingang. | Mit dem gegenüberliegenden Balg durch den linken Eingang. |

`cutBurger.progress.v3` erhält optional `routes` mit Listen pro Rätsel-ID. Bei `der-kuechenumweg` gelten `bubble` und `swing`, bei `gabelung` gelten `right` und `left`. Ohne Nachweis bleiben die Listen leer, auch bei älteren perfekten Siegen. Die Goldene Schürze erfordert weiterhin 120 Pommes.

## Durchgeführte Prüfungen

Aus dem Hauptverzeichnis unter Windows mit Node 24.15.0, Python 3.10.11, Playwright und lokalem Chrome 159.0.8154.108 im Headless-Betrieb.

```sh
node --test tests/cut-the-burger.test.cjs
python tests/cut-the-burger.browser.py
```

| Bereich | Status | Beobachtung |
| --- | --- | --- |
| A1, A7, T5, T7 · Katalog und lokaler Unterpfad | Bestanden | Separater Chrome-Lauf mit lokal abgefangenen Abrufen unter `/spasswebsite/`. Kataloglink geöffnet, Spiel neu geladen, lokale Schrift und vier Tonclips geprüft, Rätsel 1 mit drei Pommes gelöst und zum Katalog zurückgekehrt. In fünf isolierten Profilen v1, v2, v3, ungültiges JSON und gesperrten Speicher geprüft. Zeiten und Abschlüsse mit null Pommes blieben erhalten, ein alter perfekter Sieg zeigte zwei leere Stempelplätze. |
| M1, M4, M5, M8, T8 · [Node](../../tests/cut-the-burger.test.cjs) | Bestanden | 98 Bestandstests vor der Änderung, danach 127 Tests. Alle 40 Rätsel in beiden Ausrichtungen. 18 Kombinationen aus je drei Eingabe- und Bildfrequenzen und zwei Bewegungsmodi ergaben je drei einzelne Pommes, genau eine Übergabe und keinen Verlust. Zusätzlich enge Seile, Eis, Punktkontakt, Gleichstand und verworfene Eingaben. |
| M1 · Vergleich mit dem Ausgangsstand | Bestanden | Separater Vergleich bei identischen Aktionszeitpunkten für 80 Standardlösungen und vier Alternativläufe. Über 52 501 Schritte stimmten Position, lineare Geschwindigkeit, Radius, Pommeszahl und Spielphase exakt überein. Die Drehung dient der Darstellung. |
| A4–A6, T1, T2 · [Chrome mit laufender Uhr](../../tests/cut-the-burger.browser.py) | Bestanden | Mauszug bei 1366 × 768, per Chrome DevTools Protocol emulierte Touchzüge bei 390 × 844 und 844 × 390. Jeweils Rätsel 1 mit drei Pommes, danach Tastatur, Pause und Neustart. |
| A2, A4–A6, A8, M9, T1, T4 · Chrome mit gesteuerter Uhr | Bestanden | Fünf Läufe mit je 40/40 und 120/120. Einzelauswahl bei 320 × 568, 667 × 320 und 1366 × 768 mit freiwilligem Wiederholen. Kampagne bei 390 × 844 und 844 × 390 mit je einem Weg pro Zusatzrätsel. Stempel nach Neuladen erhalten. Keine unbehandelten Seitenfehler oder fehlgeschlagenen lokalen Abrufe. |
| A4, T2 · Synthetische PointerEvents | Bestanden | Bei 400 × 844 je Bewegungsmodus die Paare Eingabe/Bild 30/30, 60/60, 120/120, 30/120, 60/30 und 120/60 Hz. Beide Schnitte vor dem Loslassen. Auch Richtungswechsel in zusammengefassten Punkten, letzte Strecke beim Loslassen, Balg-Beschriftung, Mehrfingerabbruch, Fokusverlust, Pause, Drehung, Neustart, pointercancel und verlorene Pointer-Erfassung geprüft. |
| P3, P5 · Zeitlupe und schmale Ansichten | Bestanden | Bei 400 × 844 und doppelter Pixeldichte pro Modus zehn Einzelbilder um die Schnitte. Der Stern lag 7,31 bzw. 9,25 CSS-Pixel vom Finger entfernt, innerhalb der 9,3 Pixel bei diesem Massstab. Im ersten Bild lagen die beiden Stücke auf der Ursprungskurve. Reduziert blieb der Schnitt sichtbar. Stempel und Bon bei 320 × 568 und 667 × 320 lesbar. Nach der Schriftanpassung passt «Küchenumweg» im schmalen Querformat auf eine Zeile. |
| P2–P4, T6 · Kauen und Ton | Bestanden | Bei 60 simulierten Bildern pro Sekunde schloss sich der Mund in Bild 18 und 43 nach der Übergabe. Die Audioaufrufe lagen jeweils im selben Bild. Der Decoder-Vorlauf von rund 49–61 ms wird übersprungen. Zwei und drei Pommes, stumm und neuer Versuch während des Kauens geprüft. Keine nachträgliche zweite Wiedergabe. |
| T4, T5 · Fortschritt | Bestanden | Alte v1-, v2- und v3-Daten mit Bestzeiten und Abschlüssen ohne Pommes, ungültige und doppelte Stempel, wirkungslose Luftstösse, Zwei-Pommes-Siege und Fehlversuche geprüft. |
| A9, D1, D3, D4 · Änderungsumfang | Bestanden | Patch gegen den lokalen Ausgangsstand geprüft. Die drei geänderten Zeilen im Spieleintrag lassen parallele Änderungen an anderen Einträgen bestehen. Die fünf Dateien unten bilden den eigenen Diff. |
| T1–T3, P3 · Geräte und Latenz | Nicht geprüft | Keine physischen Mobilgeräte, keine Messung der Lautsprecherlatenz und kein Leistungstest unter Dauerlast. Die Frequenzreihen simulieren Zeitstempel. Bei Eingabelücken über 50 ms ist die ursprüngliche Bewegung nur noch teilweise rekonstruierbar. |

## Geänderte Dateien

- [Spiel und integrierte Hilfe](../../cut-the-burger.html)
- [Node-Tests](../../tests/cut-the-burger.test.cjs) und [Browserprüfung](../../tests/cut-the-burger.browser.py)
- [Spieleintrag](../../GAME_REFERENCES.md#spiel-cut-the-burger) und dieses Prüfprotokoll

Die [Lösungsfolgen](../../tests/cut-the-burger.routes.json), Rätseldaten, Bilder, Schrift und Tondateien blieben unverändert.
