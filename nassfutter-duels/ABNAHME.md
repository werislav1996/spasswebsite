# Nassfutter Duels · Animation und Spielphysik

**Abnahme vom 19. Dezember 2026** · [Spielanleitung](README.md) · [20 Bildfolgen](previews/kontakte/index.html) · [Ton](TON.md) · [Früherer Prüfstand](PLAN.md)

Alle 13 Duelle wurden an allen 20 Orten mit Spielaktion, Ergebnis und Revanche geprüft. Die [Galerie](previews/kontakte/index.html) enthält je eine Folge mit drei Bildern aus dem Spiel-Canvas. Die Tests verwenden vorbereitete Situationen und gesonderte Durchläufe über die Bedienflächen. Die Prüfung zu zweit auf einem echten Smartphone ist offen.

## Vier reproduzierte Fehler

Gemessen am lokalen Ausgangsstand vor dem Umbau und anschliessend mit denselben Vorgaben. Längen und Geschwindigkeiten beziehen sich auf interne Spielkoordinaten. A bis C zeigen einen Schritt von 1/120 s. Bei D zählt der erste Schnitt mit der Zielgeraden. Gerundet wird hier nur für die Tabelle.

| Probe | Vorher | Nachher | Regressionstest |
| --- | --- | --- | --- |
| **A** · Radius 12, Geschwindigkeit (120, ±120), ohne Reibung | Beim Weg (1, −1) blieb die Phase bei 0. Beim Weg (1, 1) betrug sie 0,166667 rad. | Beide Wege bleiben gleich und ergeben je **0,117851 rad** um unterschiedliche Achsen. Beim Zurückrollen kehrt die sichtbare Kugelseite zurück. | [discs](tests/discs.test.mjs) · `A · beide Diagonalen` |
| **B** · Nachtschicht, ruhender Puck bei (200, 360) | Sofortige Fahrt mit `vy = 114,98275` in eine feste Richtung. | **(0, 0)** nach dem ersten Schritt. Nach 0,18 s ohne Kontakt folgt eine angekündigte Freigabe von 0,65 s. Die Richtung wechselt. Für (39, −0,1) bleibt die Steigung erhalten. | [realtime](tests/realtime.test.mjs) · `B · Freier Puck` |
| **C** · Unterer Balken von 200 nach 100, Ball (246, 538), Geschwindigkeit (0, 720) | Ende bei (246, 544), Balken bei 189,8333, kein Treffer. | **Ein Treffer** nach 1,388889 ms bei Ballmitte (246, 539). Der Abstand beträgt 47,6944 bei unveränderter Grenze 54. Nach der Restzeit liegt der Ball bei x = 248,45915 und y = 534,36943. Spiegelprobe und ein Fehlschlag um 0,001 bestanden. | [realtime](tests/realtime.test.mjs) · `C · Beide wegfahrenden Balken` |
| **D** · Apfelwiese, 0,2 rad, Tempo 695, Wind 0, Geste ab (200, 350) | Schrittende bei x = 599,26276 und y = 246,00169, Abstand 20,00169, **6 Punkte**. | Nach 0,712035 s bei x = 598 und y = 245,68932, Abstand 19,68932. Auf beiden Plätzen **8 Punkte**. | [flight](tests/flight.test.mjs) · `D · Apfelwiese` |

## Spiele, Dateien und Suchanker

Der Ortsname öffnet die Bildfolge. Die verlinkten Dateien enthalten die angegebenen Suchtexte. «Bestanden» bezieht sich auf die automatisierten Proben. Die beiden Brettspiele verwenden weiterhin ihre bisherigen Einstiegsmodule.

| Spiel und Orte | Geändertes Verhalten | Dateien und exakte Suchanker | Ergebnis |
| --- | --- | --- | --- |
| Airhockey · [Nachtschicht](previews/kontakte/airhockey0.webp), [Doppelpass](previews/kontakte/airhockey1.webp) | Kellen schützen den Anstoss. Die früheste Kante, Kelle oder der Pfosten entscheidet. Impuls, Griff und Reflex folgen dem Kontakt. | [game.js](games/airhockey/game.js) · `steer(a, dt, live)`, `impact(hit, remaining)`, `this.idle >= 0.18` | Bestanden · B, beide Tore, Bumper, beide Plätze bis fünf |
| Pong · [Röhrenclub](previews/kontakte/pong0.webp) | Relativer Eintritt am fahrenden Balken, Schnitt und Restzeit. Licht am Treffpunkt, beide Arme federn nach. | [game.js](games/pong/game.js) · `entry(b, a, half, limit)`, `this.strike = this.contactFX` | Bestanden · C, Wand und Balken gleichzeitig, beide bis sieben |
| Tic-Tac-Toe · [Kaffeepause](previews/kontakte/tictactoe0.webp) | Bogen, Schatten, Aufsetzen, Rückzug zum Sitz. Die Linie beginnt am früher gesetzten Endfeld. | [board.js](games/shared/board.js) · `placement(a, u)`, `this.moveOrder`, `release(p)` | Bestanden · acht Linien, belegtes Feld, Remis |
| Fingerfussball · [Quartierplatz](previews/kontakte/fingerfootball0.webp), [Hallenpokal](previews/kontakte/fingerfootball1.webp) | Schnippen mit Nachlauf, Drall am Trikotstein, rollender Ball. Netz reagiert bei vollständig überquerter Torlinie. | [game.js](games/fingerfootball/game.js) · `drawFlick(c, p)`, `rebound(a, event, vx, vy)`, `drawNet(c, p)` | Bestanden · vier Schrägen, Pfosten, Eigentor, Partien ab Anstoss |
| Panzerduell · [Jurapass](previews/kontakte/tanks0.webp), [Kieswerk](previews/kontakte/tanks1.webp), [Hafenbecken](previews/kontakte/tanks2.webp) | Rohr, Fahrwerk und Figur reagieren nacheinander. Ketten und Mündung folgen dem Krater. Einschlag und Partikel teilen die Kamera. | [game.js](games/tanks/game.js) · `support(x)`, `groundTime(b, dt)`, `source()`, `recoil(p)` | Bestanden · alle Gelände, Eigentreffer beidseitig, Kiste, Erde, Wasser, maximal 40 Schaden |
| Münzschubsen · [Stammtisch](previews/kontakte/coins0.webp), [Kegelstube](previews/kontakte/coins1.webp) | Hand bleibt am Start. Seitlicher Schub und Stifte drehen die Münze. Beim Kippen verlässt sie sofort die Physik. | [game.js](games/coins/game.js) · `finger()`, `exit(a)`, `speedLimit = 730` | Bestanden · Schublängen 20, 105, 129, 240, Kraftgrenze, Zonen und Stechen |
| Tauziehen · [Dorffest](previews/kontakte/tugofwar0.webp) | Welle läuft durch beide Griffe, Fahne folgt der Wertung. Abwechselnde Schritte, Rutschen, Einknicken und Landung. | [game.js](games/tugofwar/game.js) · `ropeX(offset)`, `const grip = (dy)` · [actors.js](characters/actors.js) · `gripWeight` | Bestanden · synchrone Eingaben beider Reihenfolgen, nach zwölf Sekunden mittig ohne Punkt, zwei Siege |
| Quickdraw · [High Noon](previews/kontakte/quickdraw0.webp) | Erste gezeichnete LOS-Anzeige startet die Messung. Holster, Ziehen, Abbruch, Fähnchen und Hutflug sind gestaffelt. | [game.js](games/quickdraw/game.js) · `this.signal = now`, `this.drawAt[p] = this.t` · [actors.js](characters/actors.js) · `drawPose(age, abort, reduced)` | Bestanden · 24 ms Remis, 25 und 26 ms Sieg, Frühstart, verspätete und vertauschte Eingaben, Pause, drei Siege |
| Schiffe versenken · [Seefunk](previews/kontakte/battleships0.webp) | Markierung und Funkspruch vor dem Treffer. Nach 0,25 s wird genau eine Karte aktualisiert. Wasser und sinkendes Schiff bleiben im gedrehten Feld. | [game.js](games/battleships/game.js) · `arrive(p)`, `transmission(c, p)` | Bestanden · geheime Flotten, zwei Karten, Versenken und Schlussübersicht |
| Vier gewinnt · [Werkbank](previews/kontakte/connectfour0.webp) | Übergabe an der Öffnung, beschleunigter Fall zu Mint, Rückprall, kurzes Nachgeben, Hebel und gestaffelter Auswurf. | [board.js](games/shared/board.js) · `placement(a, u)`, `compression`, `ejection(i)` | Bestanden · alle vier Richtungen, volle Spalte, volles Brett, leere Revanche |
| Billard · [Club 13](previews/kontakte/billiards0.webp) | Queue durchstösst nach 0,2 s am Startpunkt. Ziellinie und tatsächlicher Stoss nutzen dieselben Formen. Kugeln sinken unter den Filz. | [game.js](games/billiards/game.js) · `cuePose()`, `aimHit()`, `boundaries(b, h)`, `exit(b, hole)` | Bestanden · Volltreffer, Schnitt, zwei nahe Treffer, Backe, Bande, langsame Tasche und zwei komplette Touch-Partien |
| Bogenschützen · [Apfelwiese](previews/kontakte/archery0.webp), [Burghof](previews/kontakte/archery1.webp), [Bergsee](previews/kontakte/archery2.webp) | Nocke und Zughand bleiben zusammen. Die Sehne schwingt aus. Zielphase, Wertung, Pfeil und Lupe verwenden denselben Schnittpunkt. | [game.js](games/archery/game.js) · `bowPose()`, `target(t)`, `firstImpact(b, dt)` | Bestanden · D, beide Burgwege und Zielrichtungen, Windpaare und Stechen |
| Bombenentschärfung · [Requisitenkammer](previews/kontakte/bomb0.webp) | Zweite Bestätigung schliesst die Schere in 0,26 s. Ton beim Schnitt, federnde Kabel, gedämpfter Feder-Ted und anschliessendes Konfetti. | [game.js](games/bomb/game.js) · `aperture()`, `springHeight()`, `trigger(winner)` | Bestanden · Korrektur, Geheimhaltung, letztes Kabel, Startwechsel und zwei Siege |

## Gemeinsame Änderungen

- [Engine](core/engine.js) · `SimulationClock` und [Eingabe](core/input.js) · `eventTime` führen zeitgestempelte Eingaben und Bilder im selben 120-Hz-Takt zusammen. Es gibt weiterhin eine Animationsschleife. Quickdraw verwendet die Ereigniszeit relativ zur ersten LOS-Zeichnung. Das Gerät kann die tatsächliche Bildausgabe später anzeigen.
- [Duell](core/duel.js) · `contactFX(` trennt Kontaktzeit, Ort, Platz und Stärke von der Zeichnung. `animate?.(dt)` läuft während gesperrter Auflösungen weiter. `confirmTap(` bestätigt einen Zug beim Loslassen. `wait(delay, cb)` und [Ergebnis](main.js) · `function result(receipt)` schützen gegen doppelte oder veraltete Aufrufe.
- [Physik](core/physics.js) · `roll(b, dt, drag)`, `collide(a, b, e` und [Tischspiele](games/shared/discs.js) · `class Crossing`, `resolve(h)`. Die vier Teilschritte bleiben erhalten. Bei Tempo 920 beträgt der Weg pro Teilschritt rund 1,92 Einheiten. Der kleinste Ballradius beträgt 12 Einheiten. Je Teilschritt werden höchstens 16 Kontakte verarbeitet. Ausgeschiedene Objekte zählen sofort als entfernt. Ihre Kopien bleiben bis zu 0,25 s sichtbar.
- [Flug](games/shared/flight.js) · `crossing(`, `recordImpact(b, kind, time, sound)` und `pointX(x)`. Die Teilstrecke ist auf 2,5 Einheiten ausgelegt. Flug und Hindernisse werden innerhalb dieses Intervalls geschnitten. Die Ansicht dreht einmal mit dem Platz.
- [Figuren](characters/motion.js) · `const follow =` und [Griffe](characters/actors.js) · `o.hideHands`. Martin setzt Körpergewicht ein, Diana führt mit dem Handgelenk, Lara hält kurz inne und Ted balanciert mit dem Schwanz. Rettung, knapper Fehlschlag, Abpraller, Missgeschick und knapper Sieg haben eigene Reaktionen. Reduzierte Bewegung lässt dekorative Partikel und weite Nachbewegungen weg.
- [Mischer](core/audio.js) · `fx(kind =` und [Materialklänge](core/foley.js) · `const signal =` begrenzen die Stärke und halten die Glocke für beide Plätze mittig. Die festen Spielfelder, Illustrationen, Stimmen, Sprüche, Podeste und der Speicherschlüssel `nassfutter.duels.v1` bleiben erhalten.

## Prüfungen und Grenzen

| Methode | Beobachtung |
| --- | --- |
| **Modultests** · Node 24.15.0 | 42 bestehende und 51 zusätzliche Tests bestanden. Die Erwartungen der bestehenden Regel- und Bewegungstests blieben unverändert. |
| **Zeitvergleich** · [cadence](tests/cadence.test.mjs) | 20 Orte mit identischen Zufallsfolgen und Spielzügen aus [play.js](tests/play.js), teils mit vorbereiteten Positionen. Bei 30, 60 und 120 Zeichenaufrufen pro Sekunde je 249 Kontakt- und Einschlagereignisse. Maximale Abweichung der protokollierten Kontakte 0. Zugwechsel, Erstkontakte, Punkte und Endstände stimmten überein. Der 60er-Lauf verwendete reduzierte Bewegung. Die Node-Zeichenschnittstelle erzeugt keine Pixel. Zusätzlich wurden unregelmässige Eingabezeitpunkte bei Airhockey, Pong und Tauziehen sowie Zeiten relativ zum gezeichneten LOS geprüft. |
| **Chrome mit Spiel-Canvas** · [contacts.py](tests/contacts.py) und [contacts.js](tests/contacts.js) | Je Stand 20 Orte × zwei aktive Plätze × vier Figuren ergeben 160 Aktionsfolgen mit je drei Bildern. Martin, Diana, Lara und General Ted wurden oben und unten geprüft. Vorlage war eine lokale Kopie des Ausgangsstands. Die Galerie zeigt je eine Folge des Endstands. Geprüft wurden auch 20 Ergebnisse und Revanchen, Abbrüche, alte Auflösungen und doppelte Ergebnisaufrufe. Die Stellungen für manche Proben sind vorbereitet. Die Galerie ist keine Aufnahme kompletter Partien. |
| **Ansichten und Flug** · [flight.py](tests/flight.py) | 100 Feldgrenzen bei 360×800, 390×844, 844×390, 768×1024 und 1440×900. Zusätzlich 24 hohe Flüge an Bergsee und Hafenbecken mit beiden Plätzen, beiden Ausrichtungen und 30/60/120 Zeichenaufrufen je Sekunde. Drehen beim Zielen verwirft die Geste, Drehen im Flug bewahrt die Bahn. Grösste Abweichung der Canvas-Projektion 0,00002718, zwischen den Layouts 1,57 × 10⁻¹⁰ Spieleinheiten. |
| **Touch-Emulation** · [realtime.py](tests/realtime.py), [discs_touch.py](tests/discs_touch.py) | Chrome 159, zwei gleichzeitig aktive Kontakte, Überkreuzen, beide Loslassreihenfolgen, Weiterziehen, Abbruch, Capture-Verlust, Drehung, Fokuswechsel, Tastatur und Pause. Gehaltenes Escape lässt den Dialog offen, erneutes Drücken setzt das Spiel fort. Zwei Billardpartien über die Touch-Ziele ab regulärer Aufstellung mit 11 und 14 Stössen. Je ein Foul, freie Weisse, Schwarz im eigenen Stoss und Revanche. Zuerst gewann Koralle bei 2 zu 4, dann Mint bei 4 zu 4 nach Gruppenkugeln. Zwischen den Eingaben wurde das Ausrollen beschleunigt. Beide Münz- und Fussballfelder wurden mit beiden Startplätzen bedient. |
| **Verdeckte Informationen** · [hidden_info.py](tests/hidden_info.py) | Für beide Plätze mit und ohne reduzierte Bewegung waren die Prüfsummen der gezeichneten Bilder, die Tonaufrufe und die Punkte vor dem Treffer bzw. Schnitt identisch. Danach unterschieden sich die Bilder. Die Pixelprobe verwendet CPU-Rasterung, weil bei beschleunigter Zeichnung selbst mit identischer Flotte einzelne Pixel schwankten. |
| **Browser, Speicher und Ton** | Chrome mit 13 Auswertungen, Revanchen und Spielwechseln, 12 Figurenpaaren pro Spiel und 12 Bildschirmgrössen. WebKit und Firefox mit je 13 Starts und Ausstiegen. Audiotest mit 224 Sprachmarken, 18 Effekten und 13 Zuordnungen, Lautstärke, Stumm, Unterbrechung und Wiederaufnahme. Der Tabwechsel wurde über `visibilitychange` nachgebildet. In einer zusätzlichen Chrome-Probe mit 26 raschen Wechseln endeten alle 36 beobachteten Audioquellen, kein Zeiger blieb aktiv. |
| **Leistungsstichprobe** | Bei 26 Wechseln in Chrome blieben 531 DOM-Knoten und 85 Ereignislistener erhalten. Der JavaScript-Heap stieg in zwei Messläufen von 4,51 auf 4,55 MB und von 4,46 auf 4,51 MB. Je 60 Bildabstände bei Doppelpass im Desktop-Chrome ergaben beide Male 16,7 ms Median. Das 95. Perzentil lag bei 16,8 und 17,1 ms. Die Stichproben gelten für diesen Rechner. |
| **Offen** | Keine Messung auf physischer Android- oder iOS-Hardware. Zwei Personen sollten am selben Gerät insbesondere Fingerverdeckung, kleine Griffziele, den akustischen Eindruck an beiden Enden, Reaktionsgefühl und längere Partien bei warmem Gerät prüfen. Die emulierten Bildraten messen keine tatsächliche Display- oder Lautsprecherlatenz. |

## Lokal starten und nachprüfen

Ab der Wurzel von `spasswebsite` den statischen Server starten und [Nassfutter Duels](http://127.0.0.1:8934/nassfutter-duels/) oder die [Bildfolgen](http://127.0.0.1:8934/nassfutter-duels/previews/kontakte/) öffnen.

~~~sh
python -m http.server 8934 --bind 127.0.0.1
~~~

Die Tests starten ihren eigenen lokalen Server. Die Browserprüfungen verwenden Python mit Playwright, Chrome, WebKit und Firefox. Die folgenden Befehle wurden ab der Repository-Wurzel ausgeführt.

~~~sh
node --test nassfutter-duels/tests/rules.test.mjs nassfutter-duels/tests/motion.test.mjs
node --test nassfutter-duels/tests/realtime.test.mjs nassfutter-duels/tests/discs.test.mjs nassfutter-duels/tests/flight.test.mjs nassfutter-duels/tests/resolution.test.mjs nassfutter-duels/tests/cadence.test.mjs
python nassfutter-duels/tests/actions.py
python nassfutter-duels/tests/scenes.py
python nassfutter-duels/tests/browser.py
python nassfutter-duels/tests/device.py
python nassfutter-duels/tests/stimmen.py
python nassfutter-duels/tests/realtime.py
python nassfutter-duels/tests/discs_touch.py
python nassfutter-duels/tests/flight.py
python nassfutter-duels/tests/hidden_info.py
python nassfutter-duels/tests/contacts.py
~~~

Wer die vorhandenen Vorschaubilder bewahren möchte, setzt `DUELS_OUT` auf ein separates Ausgabeverzeichnis für die JPG-Dateien. Bei dieser Abnahme war das ein temporärer Ordner. `contacts.py` schreibt die neuen WebP-Folgen standardmässig nach `previews/kontakte/`. Mit `DUELS_CONTACTS` lässt sich dafür ein anderer Ordner wählen. Bei separater Ausgabe entfällt die Prüfung der eingebundenen Galerie.
