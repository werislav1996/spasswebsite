# Waffentest im Bergkino Rex

18. Dezember 2026 · Vorschau auf dem Waffenbranch · Ausgangsstand des Spiels `a77058f`

[Aufnahme in Echtzeit und mit vierfacher Zeitlupe](abnahme/waffentest.webm) · [Vergleichsbild](abnahme/waffentest.jpg) · [Firefox-Protokoll](abnahme/handling-firefox.json)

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
