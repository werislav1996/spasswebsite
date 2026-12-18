# Waffentest im Bergkino Rex

18. Dezember 2026 · Zweite Vorschau auf dem Waffenbranch · Aufbauend auf `7caeb96`

[Alle 48 Waffen im Video vergleichen](abnahme/rueckstoss.webm) · [Bewegung der ersten vier Modelle](abnahme/rueckstoss.jpg) · [Firefox-Protokoll](abnahme/rueckstoss-firefox.json)

Die Vorschau startet über `/ted-zombies/?waffentest` und **Waffentest starten**. Zum lokalen Ausprobieren im Repository `python ted-zombies/tests/rex_browser.py` starten und [die lokale Vorschau öffnen](http://127.0.0.1:8797/ted-zombies/?waffentest). Das Skript liefert nur Spiel und Assets auf der lokalen Loopback-Adresse aus. Mit Strg+C endet der Server. Der normale Einstieg ohne Parameter führt weiterhin zum Solospiel.

| Eingabe | Wirkung im Waffentest |
|---|---|
| 1 bis 4 | P90, M4A1, AK-47 und MG4 in der ersten Gruppe |
| Q, Mausrad oder Wechselknopf | Nächste Waffe derselben Gruppe |
| N oder Gruppe | Nächste der zwölf Vierergruppen |
| E oder Aktion | Nächste Verbesserungsstufe samt voller Munition |
| R, C, I | Nachladen, durch das Visier schauen, Modell betrachten |
| Umschalt + W, linke Maustaste oder Leertaste | Anlaufen und feuern |

Die vier Ziele im Mittelgang greifen nicht an und kehren nach Abschüssen zurück. Die Reserve wird aufgefüllt. Ein Wechsel bricht den Ladevorgang ab. Das Spiel speichert aus diesem Modus keine Käufe oder Ranglistenergebnisse. Die zweite Gruppe enthält M1911, SPAS-12, Intervention und Popcorn-Popper, die dritte die vier Figurenwaffen.

## Was beim Spielen anders ist

Feuere im Mittelgang mit jeder der vier Startwaffen eine Sekunde auf dasselbe Ziel. Lass die Maus zuerst ruhig liegen und versuche im zweiten Durchgang, die Bewegung auszugleichen. Vergleiche danach mit gedrückter Taste C. Der Waffentest zeigt die Bewegungsart unter dem Ortsnamen an. Im Lexikon steht zusätzlich die Zeit bis 90 % der Zielphase.

| Modell | Anlegen bis 90 % | Was du beim Feuern siehst |
|---|---:|---|
| P90 | 118 ms | Der Lauf pendelt kurz zur Seite und bleibt auf ähnlicher Höhe. |
| M4A1 | 156 ms | Die ersten drei Schüsse steigen leicht. Danach wird die Serie ruhiger. |
| AK-47 | 188 ms | Die Waffe steigt nach rechts und zieht bei längeren Serien wieder nach links. |
| MG4 | 231 ms | Die Mündung bleibt seitlich ruhig. Der Druck nach oben hält an. |

![Die vier Startwaffen im Mittelgang mit ihren gemessenen Rückstossverläufen](abnahme/rueckstoss.jpg)

Im [stummen Vergleichsfilm](abnahme/rueckstoss.webm) stehen jeweils vier Waffen nebeneinander. Die gelbe Linie zeigt den Rückstoss relativ zur Ausgangsrichtung im gleichen Massstab, der weisse Punkt die aktuelle Zielrichtung. Der Film zeigt Hüftfeuer ohne Gegensteuern bei gleicher Eingabedauer. Bei Halbautomaten löst der Test jeden erlaubten Folgeschuss einzeln aus. Für vergleichbare Aufnahmen startet jedes Modell mit denselben vier langlebigen Zielen.

### Umsetzung und Messungen der zweiten Vorschau

- `handling.js` definiert für jede der 48 IDs die Anlegezeit, die Folge von Seiten- und Höhenimpulsen, die Zeit bis zum stärksten Ausschlag, die Rückkehr und die Dämpfung im Visier. `Recoil.add` verwendet bei Salven die tatsächliche Schussnummer. Die RPD reagiert auf Hitze, die Vector taucht kurz ab, die Bassbox und die Donnerglocke schlagen zeitversetzt nach. Upgrades reduzieren die Bewegung pro Stufe um 4,5 Prozentpunkte.
- `game.js` ermittelt mit `sightYaw` und `sightPitch` zuerst die Richtung des Schusses einschliesslich noch wirksamer früherer Impulse. Danach beginnt der neue Impuls. Die Stellung von Maus oder Stick bleibt erhalten. Streuung und Schaden behalten ihre Formeln. Bei Serien können durch die veränderte Zielrichtung andere Gegner oder Trefferzonen getroffen werden.
- `theater.js` richtet die Kamera entlang dieser Achse aus und dreht das Modell im Visier um die Visierlinie. Bei reduzierter Bewegung bleibt die Raumansicht ruhig. Die Projektion verschiebt Waffe und Fadenkreuz gemeinsam. `main.js` und `archive.js` zeigen die Profile an. `audio.js` nutzt die Impulsstärke für den Klang des Schussbeginns.
- Alle 27 Node-Tests bestanden. `tests/recoil.test.cjs` prüft die 48 Verläufe bei 30, 60 und 120 Simulationsschritten pro Sekunde. In Hüftfeuer und Zielansicht ergibt jede der vier Stufen auch bei Rundung auf 0,1 Grad 48 verschiedene Messreihen. Wie leicht Spieler jedes Paar unterscheiden können, lässt sich damit allein nicht beurteilen.
- Firefox 155 prüfte 192 Modellvarianten, die Schussabgabe aller 48 Waffen, 90 ruhende Visierpositionen und vier kompakte Bildschirmformate. `tests/arsenal.recoil.py` prüfte 120 Positionen unter Feuer an den 30 klassischen Modellen, auch mit reduzierter Bewegung. Die grösste Abweichung lag unter 0,001 CSS-Pixel. Mit `REX_FFMPEG` als Pfad zur ausführbaren Datei erzeugt derselbe Test den 30-Sekunden-Film.
- Die [1’536 Balancing-Durchläufe](BALANCE.md) wurden neu gerechnet. Bei 16 Gegnern in Welle 50 mit maximaler Stufe ergaben drei kurze Firefox-Läufe über je zehn Sekunden bei 960 × 540 im Mittel 38,14 Bilder/s für das MG4, 39,14 für Neonfalter und 39,97 für Frostlicht. Das 95. Perzentil lag jeweils bei 33,34 ms. Nach der Auslaufzeit waren die kurzlebigen Effekte vollständig entfernt.
- Chrome und Windows-WebKit beendeten sich beim erneuten Starttest bereits vor dem Laden des Spiels. Ein physisches Smartphone stand nicht zur Verfügung.

## Erste Vorschau mit den vier Nachladebewegungen

Der folgende Abschnitt dokumentiert den vorherigen Stand `7caeb96`. [Zeitlupenaufnahme](abnahme/waffentest.webm) · [damaliges Firefox-Protokoll](abnahme/handling-firefox.json)

![Je eine Zeile für P90, M4A1, AK-47 und MG4. Von links nach rechts sieht man die Ausgangshaltung, das Visier und den Magazinwechsel.](abnahme/waffentest.jpg)

## Änderungen am Arsenal

**Vorher 48, nachher 48.** Alle 30 Klassiker und alle 18 Kino-Waffen mit je vier Stufen bleiben erhalten. Es gibt keine neuen Waffen und keine Änderungen an Schaden, Streuformel, Munitionskapazität, Feuertakt, Nachladedauer, Kosten oder Fundorten. Änderungen an der Darstellung gelten auch im normalen Spiel. Das Übungsinventar und die festen Ziele sind auf den Waffentest begrenzt.

| Datei und Suchanker | Änderung |
|---|---|
| `game.js` · `RangeMatch`, `beginDraw`, `trace`, `fire` | Separater Übungsablauf. Der Wechsel verwendet die Freigabezeit der Simulation. Schüsse transportieren Positionen, Trefferzonen, Flächennormalen und die Kennung des Ausrüstvorgangs. Mehrere Pellets auf demselben Gegner ergeben einen gemeinsamen Akzent. |
| `armory.js` · `motion`, `contacts` | Individuelle Rückstossrichtung, Spitze und Rückkehr für alle 30 Klassiker. Die vier Leitmodelle erhalten eigene Kontakt- und Auswurfpunkte. |
| `theater.js` · `recoilAt`, `feedPose`, `alignSleeves`, `view.stow` | Gedämpfte Einzelimpulse auch bei mehreren Schüssen im Bild, gemeinsame Zielphase mit der Simulation, kürzere Sprintpose beim Feuern und abgesenkter Wechsel aus der laufenden Handhaltung. Finger, Daumen und Ärmel folgen den Handgriffen. Bei der P90 wird das obere Magazin abgehoben, die M4A1 führt gerade, die AK-47 schwenkt ein, das MG4 öffnet und schliesst den Deckel. Die übrigen Klassiker verwenden weiter ihre Bauform und die gemeinsamen Handbewegungen. |
| `theater.js` · `launch`, `contacts`, `PelletFan`, `impact`, `eject`, `stamp` | Klassische Schüsse zeigen ab drei Metern 15 % der Strecke für 36 ms, in Serien den ersten und danach jeden vierten Schuss. Schrot verwendet drei bis fünf echte Strahlen. Der Wechsel lässt bereits bestimmte Einschläge bestehen. Flache Materialspuren, Hülsen sowie zusätzliche Formen für Frost, Minze, Neon und Ted. Dianas Druckwelle und Laras Projektion erhalten räumliche Akzente. Popcorn und Burger behalten ihre simulierten Abläufe. |
| `audio.js` · `switch`, `loadBeat` | Wechselton an die Dauer gekoppelt. Zusätzliche synthetische Anschläge für die vier Leitmodelle und ein Akzent bei leerem Magazin. Die fünf Lademarken folgen weiter `reloadPhase`. |
| `main.js` · `testing`, `hud` und `index.html` | Einstieg, Tasten und Anzeigen für den Waffentest, aktualisierte Skriptversionen. |
| `tests/rex_browser.py`, `tests/arsenal.poses.py` | Lokaler Vorschauserver. Der statische Posenvergleich setzt auch die Zielphase der Simulation. |

## Abnahme

- `node --test --test-isolation=none ted-zombies/tests/*.test.cjs` bestand alle 22 Tests. Die fünf neuen Fälle in `tests/handling.test.cjs` umfassen Inventar, Kontaktpunkte, Deckung, Schrot, Serien und Wechsel an allen fünf Nachlademarken mit und ohne Kino-Fizz bei 30, 60 und 120 Simulationsschritten pro Sekunde.
- `tests/arsenal.handling.py` prüfte in Firefox die vier Leitmodelle im Spiel, ein sofortiges Wechseln nach dem Schuss, das Ende der Schrotspuren, die Stufenwahl, die Schussabgabe aller 48 Waffen auf Stufe vier und reduzierte Bewegung. Das optionale `REX_FFMPEG` zeigt auf die ausführbare FFmpeg-Datei für die Aufnahme. Der Clip ist stumm, hat 602 Bilder bei 24 Bildern pro Sekunde und zeigt die gerenderte Spielansicht mit eingeblendeten Aktionsnamen.
- `tests/arsenal.poses.py` prüfte 90 ruhende Ausrichtungen in drei Formaten. Die grösste Abweichung lag unter 0,001 CSS-Pixel. `tests/arsenal.browser.py` prüfte in Firefox 155 alle 192 Modellvarianten, die normale Partie, das Archiv und simulierte Touch-Eingaben samt Formatwechsel. Verwendet wurden Python, Playwright und `REX_BROWSER=firefox`.
- Die kurzen Lastläufe mit `tests/arsenal.soak.py`, `REX_SECONDS=10` und `REX_CYCLES=1` liefen in Firefox bei 960 × 540 mit 16 Gegnern in Welle 50 und maximaler Stufe. Nach der Auslaufzeit blieben bei allen drei Waffen null kurzlebige Effekte zurück. Eine erste Messung der Vorschau lag bei 23,53, 24,91 und 34,98 Bildern pro Sekunde. Darauf folgten direkt nacheinander der unveränderte Ausgangsstand und ein neuer Durchgang der Vorschau mit denselben Einstellungen.

| Waffe | Ausgangsstand in Bildern/s | Vorschau in Bildern/s | 95. Perzentil der Bildzeit in beiden Läufen | Schüsse in beiden Läufen |
|---|---:|---:|---:|---:|
| MG4 | 40,07 | 40,63 | 33,34 ms | 126 |
| Neonfalter | 40,23 | 40,63 | 33,34 ms | 99 |
| Frostlicht | 39,77 | 40,07 | 33,34 ms | 58 |

**Grenzen der Prüfung.** Die Lastmessung ist eine kurze Stichprobe auf einem Windows-PC. Wegen der Schwankung zwischen den Durchgängen lässt sich aus den kleinen Unterschieden keine gesicherte Verbesserung ableiten. Chrome und die separate Chromium Headless Shell beendeten sich beim Start. WebKit beendete sich beim Anlegen einer leeren Browserseite. Die Spiellogik war zu diesem Zeitpunkt noch nicht geladen. Für diese Fassung liegen daher keine neuen Bildnachweise für diese Browser vor. Für einen Test auf einem echten Smartphone stand kein Gerät bereit.
