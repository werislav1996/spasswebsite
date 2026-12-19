# Ted Pinball · Rampen und Ringbonus

Geprüft am 19. Dezember 2026 in der lokalen Arbeitskopie von `werislav1996/spasswebsite`. Der Git-Blob von `game.js` war vor der Änderung `13e8aa1a7460`, danach `6890452ce894`. Der Ausgangsstand enthielt bereits die aktuellen Bossduelle und die Tests dazu. Alle Vergleiche liefen in isolierten Chrome-Profilen ohne echte Spielstände.

### Geänderte Dateien

- [game.js](game.js) ordnet die Einfahrten, hält die Kugeln auf Abstand und wertet den Druck am Ring aus. Die Fahrposition bestimmt Rollgeräusch, Reflex und Lichtsignale. Die Spielschule erklärt den zweiten Schlag.
- [cabinet.js](cabinet.js) stellt die Höhenkurve für beide Ansichten bereit und richtet die 3D-Objekte an den Kontaktpunkten aus. [showdown.js](showdown.js) löscht offene Eingaben beim Wechsel ins und aus dem LED-Spiel.
- [GAME_REFERENCES.md](../GAME_REFERENCES.md#spiel-ted-pinball) beschreibt die Rampenregel und verlinkt diesen Bericht sowie die Tests. Neu sind dieser Bericht und die beiden Tests [ted-pinball-ramps.browser.py](../tests/ted-pinball-ramps.browser.py) und [ted-pinball-play.browser.py](../tests/ted-pinball-play.browser.py).

## Simulation im Browser

Die beiden unveränderten Diagnosefunktionen stehen in [ted-pinball-ramps.browser.py](../tests/ted-pinball-ramps.browser.py). Playwright unterdrückt ausschliesslich den automatischen Aufruf von `frame`. Die echte Spielphysik läuft in Schritten von 1/240 s. Für den Grenzfall starten zwei Kugeln 11 Einheiten links und rechts der Spurmitte mit gleicher Aufwärtsgeschwindigkeit. Die Messung über 400 Schritte sagt nichts darüber aus, wie oft dieser Fall im freien Spiel vorkommt.

**Alle 16 Doppelanfahrten bestanden den Nachtest.** Vorher belegten beide Kugeln die Schiene 250 Takte gemeinsam und erhielten zwei Locks. Jetzt fährt eine ein und bekommt einen Lock. Die andere prallt spielbar ab. Der Austritt der angenommenen Kugel liegt in allen Fällen weiterhin bei Takt 251, also 250 Takte oder rund 1,042 s nach der Einfahrt.

Die Tabelle zeigt pro Anfahrt die drei Rückgabewerte der Diagnose in der Reihenfolge **gemeinsame Rampentakte / Austritt nach gemeinsamer Fahrt / anschliessende Takte mit identischem Mittelpunkt**. Die mittlere Null nach der Änderung entsteht, weil die Diagnose den Austritt nur nach gemeinsamer Fahrt setzt. Die letzte Spalte misst den ersten echten Austritt unabhängig davon.

| Tisch | Links vorher | Links nachher | Rechts vorher | Rechts nachher | Austritt links / rechts |
| --- | --- | --- | --- | --- | --- |
| 1 · Ted’s Nassfutter Factory | 250 / 251 / 43 | 0 / 0 / 0 | 250 / 251 / 43 | 0 / 0 / 0 | 251 / 251 |
| 2 · Martin’s Burger Paradise | 250 / 251 / 150 | 0 / 0 / 0 | 250 / 251 / 150 | 0 / 0 / 0 | 251 / 251 |
| 3 · Diana’s Chaos Casino | 250 / 251 / 103 | 0 / 0 / 0 | 250 / 251 / 103 | 0 / 0 / 0 | 251 / 251 |
| 4 · Lara’s Executive Tower | 250 / 251 / 65 | 0 / 0 / 0 | 250 / 251 / 4 | 0 / 0 / 0 | 251 / 251 |
| 5 · Ted’s Haunted Mansion | 250 / 251 / 150 | 0 / 0 / 0 | 250 / 251 / 150 | 0 / 0 / 0 | 251 / 251 |
| 6 · Space Ted 3000 | 250 / 251 / 150 | 0 / 0 / 0 | 250 / 251 / 150 | 0 / 0 / 0 | 251 / 251 |
| 7 · Martin’s Mitternachtsgrill | 250 / 251 / 150 | 0 / 0 / 0 | 250 / 251 / 150 | 0 / 0 / 0 | 251 / 251 |
| 8 · Diana’s Neonpass | 250 / 251 / 150 | 0 / 0 / 0 | 250 / 251 / 108 | 0 / 0 / 0 | 251 / 251 |

Eine zweite Zählung ab dem tatsächlichen Austritt ergab insgesamt **1819 → 0** Takte mit identischen Mittelpunkten. Alle 16 abgewiesenen Kugeln waren beim Austritt noch im Spiel. Ohne Eingaben liefen vier davon später regulär ab, auf Tisch 2 links bei Takt 383, Tisch 4 rechts bei 299 und Tisch 7 links und rechts bei 325 bzw. 347.

| Eingabe auf Tisch 1, linke Rampe | Vorher | Nachher |
| --- | --- | --- |
| Zu früh halten (`early`) | Treffer | Kein Treffer |
| Zwischen zwei Takten tippen (`tap`) | Kein Treffer | Treffer |
| Im Fenster drücken und halten (`hold`) | Treffer | Treffer |
| Zu spät drücken (`late`) | Kein Treffer | Kein Treffer |
| Falscher Flipper (`wrong`) | Kein Treffer | Kein Treffer |
| Keine Eingabe (`none`) | Kein Treffer | Kein Treffer |

### Kontakt- und Rücklaufprüfungen

- **Bestanden** – 128 Anfahrten mit 0, 1, 3 und 12 Takten Versatz, jeweils in beiden Arrayreihenfolgen. Jede angenommene Fahrt endete. Einfahrt, 2200 Grundpunkte, Aufgabe und Lock wurden getrennt gezählt. Die Tests unterscheiden gezielte Schüsse, freie Einfahrten und erneute Anläufe.
- **Bestanden** – Zwei getrennte Rampen, Warp-Pfade mit unterschiedlichen Startpunkten, dritter Lock, Multiball mit insgesamt drei Kugeln, Finale mit fünf Kugeln, belegter Auswurf und fünf aufeinanderfolgende Fahrten pro Spur. Neu erzeugte Kugeln bewegten sich erstmals im Folgetakt. Eine freie Kugel unter der Oberführung blieb unbeeinflusst.
- **Zunächst fehlgeschlagen** – Gegenverkehr konnte eine wartende Kugel am Auslauf durchqueren. Die reine Trennung quer zur schmalen Seitengasse liess Kugeln überlappen. Ein weiterer Test mit fünf Kugeln ergab am Auslauf von Tisch 1 rechts noch 19,999034 Einheiten Abstand.
- **Nachtest bestanden** – Kontakte an beiden Enden, schräge Ersatzrichtung und erneute Prüfung von Banden, Pfosten und Nachbarkugeln. Kleinste gemessene Mittelpunktabstände über die geprüften Schritte in Tischeinheiten, auf sechs Stellen gerundet, waren 20,000002 auf der Schiene, 20,000001 auf dem Feld, 20,020000 am Eingang und 20,000000 am Auslauf. Der Durchmesser beträgt 20. Ruhende Kontakte erzeugten keine wiederholten Klicks.
- **Bestanden** – Die Tangente jedes Auslaufs stimmt mit der Fahrtrichtung überein. Die Rückläufe wurden mit offenen und gehaltenen Flippern verglichen. Für die acht Tische wurden 395, 400, 325, 380, 425, 390, 440 und 450 Einheiten/s gewählt. Die Bahn bleibt bis nach dem Ring zeitlich unverändert und bremst im letzten Viertel auf das jeweilige Auslauftempo ab.
- **Zusatzlauf bestanden** – Je Tisch 12 000 Physiktakte mit automatischen Flipperschlägen und Nachfüllen auf fünf Kugeln. In den 96 000 Takten wurde bei freien Kugelpaaren und Paaren auf derselben Schiene kein Abstand unter 19,999 gemessen. Dieser Lauf verwendete ein temporäres Prüfskript.

## Browser und Ansichten

Chrome 159.0.8154.108 unter Windows mit Playwright. Die drei Befehle werden im Stammverzeichnis von `spasswebsite` ausgeführt.

| Befehl | Ergebnis |
| --- | --- |
| `python tests/ted-pinball.browser.py` | Bestanden. Alle acht Bossrouten mit einer und drei Kugeln in drei Ansichten, Finale mit fünf Kugeln, gespeicherte Bossphasen der sechs Kampagnentische und Touch-Impuls. |
| `python tests/ted-pinball-ramps.browser.py` | Bestanden. Beide Originaldiagnosen und die zusätzlichen Physikfälle oben. |
| `python tests/ted-pinball-play.browser.py` | Bestanden. Eingaben, Fang und Freigabe beidseits, schnelle Bande, Tilt und Erholung, Kugelrettung, Spielerwechsel, beide LED-Spiele, Freischaltungen, Ton und Spielstände. |

| Ansicht | Canvas ohne WebGL | WebGL 2 mit SwiftShader |
| --- | --- | --- |
| Desktop 1280 × 800 | Bestanden | Bestanden |
| Mobil emuliert, hoch 390 × 844 | Bestanden | Bestanden |
| Mobil emuliert, quer 844 × 390 | Bestanden | Bestanden |

Alle 36 kurzen Tastatur- und Touch-Eingaben auf beiden Rampen bei simulierten Bildintervallen von 30, 60 und 120 Hz ergaben 2200 + 3500 Punkte. Zusätzlich bestanden Maus und Touch direkt auf dem Tisch, simulierte Gamepad-Schultertasten, zwei Quellen für dieselbe Taste, erneutes Drücken nach dem Loslassen, Pause mit gehaltener Taste, Neustart und Tischwechsel. Bei zwei bereiten Kugeln zählt ein Druck nur für die der Ringmitte nähere.

Ein synthetischer älterer `tedpinball.v1`-Stand ohne Boss- und Bonusfelder behielt Farbe, Lautstärken, alle acht klassischen und acht Zeitrekorde sowie die sechs Kampagnenstände. Alle 16 Rekorde liessen sich über das Rundenende verbessern und neu laden. Die Freischaltungen durch LED-Sieg, Boss und Kampagnensiege wurden getrennt geprüft.

Zusätzliche Browserprüfungen bestanden mit temporären Skripten. Bei 1366 × 768 funktionierten Katalogstart unter dem lokalen HTTP-Unterpfad `/spasswebsite/`, Anleitung, Abschuss im laufenden Spiel, Pause, Neustart, Automatenwahl, gespeicherte Lautstärke und Rückkehr ohne Seiten- oder HTTP-Fehler. Bei 1440 × 1080 wurden alle acht Tische in Software-WebGL per Bildschirmaufnahme geprüft. Mit und ohne Neigung lag die rechnerische Abweichung der projizierten Kugelmitten, Flipperachsen und Spitzen unter 0,00001 Tischeinheiten. Auf Space Ted können sich die Kugeln auf den beiden unterschiedlichen Höhen bei der Kreuzung kurz optisch decken. Getrennte Lichtspuren, Pfeile und Ringhälften zeigen beide Fahrten.

## Echte Geräte und Grenzen

**Nicht geprüft** – Physische Mobilgeräte, echte Gamepads, Hardware-WebGL, reale 30-/60-/120-Hz-Bildschirme und der Höreindruck über Lautsprecher oder Kopfhörer. Die Audioprüfung verifizierte im Browser die Dekodierung von Anschlag, Glocke und Auslauf, die geschwindigkeitsabhängige Wiedergaberate, Stereowanderung, Begrenzung der fünf Rollgeräusche, Stummschaltung und Pause. Die Messungen belegen weder die Latenz auf einem bestimmten Gerät noch die Häufigkeit des Grenzfalls in normalen Partien.
