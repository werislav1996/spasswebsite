# MAX PAIN – Martins Montag

[Spiel starten](index.html) · [Bildnachweis und Prompts](BILDER.md) · [Cover](../assets/thumbnails/max-pain.webp)

Stand vom 17. Dezember 2026. Die geprüfte GitHub-Basis von `werislav1996/spasswebsite` war `7612d902928490bf4c05bcbbc4b9ce891b9e8468`. Die Katalogtests liefen im gemeinsam bearbeiteten Checkout mit weiteren lokal hinzugekommenen Spielen.

## Start und Spielziel

`max-pain/index.html` in einem Browser mit WebGL 2 öffnen. Alternativ im Wurzelordner der Website `python -m http.server 8000 --bind 127.0.0.1` ausführen und [die lokale Spielseite](http://127.0.0.1:8000/max-pain/) öffnen. Alle Laufzeitdateien liegen im Repository. Es gibt keinen Build-Schritt. Der Ton beginnt nach der ersten Benutzeraktion. „Beenden“ führt zum Spielekatalog.

Die drei Akte führen von der Wohnung über den Kühlbund bis zu Ted. Weisse Lichtpunkte markieren die nächste Untersuchung, goldene einen optionalen Fund. Die Fallakte zeigt den aktuellen Grundriss. Ein rotes Türlicht bedeutet gesperrt, ein grünes Licht eine freigegebene Sensortür. Jeder Abschnitt verlangt eine Untersuchung, zwei Gefechte und weitere Interaktionen. Nach dem letzten Beweis folgt das nächste Kapitel. Ein neues Spiel oder eine Kapitelwiederholung ersetzt den automatischen Kontrollpunkt. Drei manuelle Plätze bleiben separat erhalten.

| Aktion | Tastatur und Maus | Touch |
| --- | --- | --- |
| Bewegen | WASD, Umschalt zum Sprinten, Alt zum Gehen | Linker Stick, bis an den Rand zum Sprinten |
| Zielen und feuern | Maus und linke Taste, alternativ Pfeile und Eingabe | Rechts wischen, Feuer halten und ziehen |
| Zeitlupe | Rechte Maustaste oder T halten | Zeit halten |
| Shootdodge | Richtung und Leertaste, ohne Richtung nach vorn | Stick und Sprung |
| Bodenposition | Weiterfeuern, bewegen oder Leertaste zum Aufstehen | Feuer und Stick |
| Ducken und Rolle | C, dann Leertaste | Über die Bildschirmtasten ist der Shootdodge verfügbar |
| Waffe und Nachladen | Mausrad, Ziffern für die ersten zehn Waffen, R | Waffe und Laden |
| Interaktion und Heilung | E und F | Hand und Kreuz |
| Kamera | Q wechselt die Schulter, V zeigt Martin von vorn | Wischen zum Zielen |
| Fallakte und Pause | Tab und Esc | Akte und Pause |

Die Kampagne gibt kapitelweise weitere Waffen frei. Nach drei Geheimnissen im selben Lauf kommt der Burgerwerfer hinzu. Erschöpfte Reserven aller Waffen lösen beim nächsten Schuss einen Pistolen-Nachschub aus. Die vier Schwierigkeitsgrade beeinflussen gegnerische Präzision, Feuerpausen und Schaden. Der Abschluss schaltet den Zeitmodus mit Bestzeit frei. Dessen Uhr zählt aktive Spielzeit einschliesslich Zeitlupe, ohne Menüs und Comics.

## Kapitel und Suchanker

| Akt | Kapitel | Schauplatz und spielerische Besonderheit |
| --- | --- | --- |
| I | 01 Die Wohnung | Leerer Kühlschrank, Telefon, aufgebrochener Flur |
| I | 02 Die Tiefgarage | Reifenspur, Alarmlicht und Lieferwagen |
| I | 03 Der letzte Imbiss | Gespräch mit dem Koch, Kassenspur, Stromausfall im Hinterhof |
| I | 04 Die U-Bahn | Fahrschein, Notbremse und durchfahrender Zug |
| II | 05 Hotel Edelweiss | Zimmerflügel mit Koffer und Treppe zur Dachterrasse |
| II | 06 Der Nachtclub | Plattenspieler, Funkkanal und pulsierendes Licht |
| II | 07 Dianas Parkhaus | Treffen mit Diana, Rampe und vorbeischiessender Wagen |
| II | 08 Der Albtraum | Riesenkühlschränke, Burger, schwingender Horizont und Ted |
| III | 09 Das Lagerhaus | Frachtpapiere, laufende Förderbänder und markierte Lieferung |
| III | 10 Laras Bürokomplex | Glas, Konferenzraum und Aufzug zur oberen Etage. Erneut E am gerufenen Lift nutzen. |
| III | 11 Der Turm der Geschäftsleitung | Tresor, verschneites Dach und Sendeantenne |
| III | 12 Der letzte Bissen | Sicherung, Zentrale und neun Bilder zur Auflösung |

### Code und Daten

| Datei und Suchanker | Aufgabe |
| --- | --- |
| `../index.html` · `data-game="max-pain"` | Eintrag unter Action & Kampf mit Beschreibung, Suchbegriffen und WebP in 1600 × 900 und 720 × 405. `../tests/catalog-browser.py` prüft Kategorie, Link und die Gesamtzahl im Checkout. |
| `index.html`, `noir.css`, `main.js` · `home`, `screen`, `record` | Einstieg, Menü, Schwierigkeitswahl, Kapitelakten, Optionen, Regen, Neon und Fahrzeugschatten. |
| `story.js` · `chapters`, `ending` | 12 × 9 individuelle Zeilen plus neun im Finale. Je drei Zeilen gehören zum Einstieg, sechs zu Fundstücken und Begegnungen. Dialoge und Monologe erscheinen als Text. |
| `main.js` · `photo`, `comic`, `credits` | Vier 3×3-Tafeln für die Kapitel und eine für das Finale. CSS wählt Ausschnitte, HTML setzt Texte. Vor, zurück, Automatik, Überspringen und Wiederholung im Archiv. |
| `maps.js` · `MP_FLOORPLANS`, `build` | Grundrisse, Masse, Räume, Möbel, Bodenhöhen, Hinweise und Startplätze der zwei Wachgruppen. Der erste Planwert eines Punkts ist die X-Position, die positive Entfernung wird zu negativem Z. |
| `game.js` · `MP_CLOCKS`, `MP_DIVE`, `MP_SWEEP` | Bis zu 1/90 s pro Integrationsschritt. Weltfaktor 0,30 bei gehaltener Zeitlupe und 0,235 im Flug. Spielerfaktoren 0,72 bzw. 0,62. Eingaben bleiben direkt. Der Wurf speichert die Richtung im Weltraum, die Höhe folgt einer Parabel. Rutschen, Liegen und Aufstehen folgen separat. Körper gleiten an achsenparallelen Hindernissen entlang. Projektile prüfen ihr gesamtes Bewegungssegment. |
| `game.js` · `MP_TACTICS`, `MP_FLOW`, `MP_AUTODOOR` | Wache, Läufer, schwerer Gegner, Schütze, Sanitäter, Roboter und Elite. Sichtstrahl, Geräusche, gemeinsames Wegfeld, Deckung, Heilung, Rückzug und Türsensor. Die Gegner sind beim Laden im Raum, die Ermittlungen aktivieren die beiden Gruppen. |
| `game.js` · `guns`, `fire`, `bullets`, `impact`, `burst` | Zwölf Waffenprofile mit Magazin, Reserve, Streuung, Geschossgeschwindigkeit und Nachladezeit. Splitter, Hülsen und Trümmer teilen sich 128 Plätze. Bis zu 48 Einschläge bleiben sichtbar. |
| `actors.js` · `MP_RIG` | Bewegliche Körperteile, Gelenke, zwei Mantelschösse, Griffpunkte, Treffer- und Waffenposen. Ein gebogenes Oberflächennetz trägt die originale Cast-Frontalaufnahme. |
| `view.js` · `MP_SHOULDER`, `MP_SKYLINE`, `kitFor`, `buildWorld` | Kamerakollision, Blickwechsel, FOV, Himmel, Materialien und Wetter. Instanzen bündeln gleiche Geometrien. Der Kapitelwechsel gibt alte Geometrien, Materialien und Texturen frei. |
| `main.js` · `MP_HUD`, `MP_CASE_MAP`, `touchMove`, `input` | Silhouette, Gesundheit, Uhr, Waffenpiktogramme, Richtungsanzeige, Fallskizze, Pointer-Lock, Tastatur und Mehrfingereingabe. |
| `main.js` · `persist`, `load`, `slots` und `game.js` · `snapshot` | `localStorage` unter `nassfutter.maxpain.v1` mit Optionen, Freischaltungen, Statistik und Spielständen. Gespeichert werden auch Projektile, Gegner und Objektzustände. Kurzlebige Effekte entfallen. Bei gesperrtem Speicher bleiben Daten in der Sitzung. Unterschiedliche Browser, Hosts und lokale Datei-URLs können getrennte Speicherbereiche verwenden. |
| `sound.js` · `MP_SCORE` | Eigenes 32-Schläge-Thema „Nachtschicht in d-Moll“ mit synthetischem Klavier, Streichern, Regen und Sirene. AudioContext steuert Hüllkurven, Filter und Tempo. |
| `../tools/max-pain-offline.cjs` | `node tools/max-pain-offline.cjs` erzeugt `art/offline.js` nach Änderungen an Cast-, Stadt- oder Wandtexturen neu. Nur der direkte Dateistart lädt diese Kopie, da Chrome lokale Bilder beim WebGL-Upload sperrt. |

### Bezug zum vorhandenen Code

Die Website liefert Three.js r180 aus `assets/cast/three.min.js`. `last-boarding/mobility.js` liefert `boardingStride` für Beschleunigung und Schrittdämpfung. `last-boarding/foley.js` liefert `boardingFoley` für Waffen und Räume. `assets/audio/scene.js` spielt über `TedScene` lokale Ausschnitte aus `assets/audio/clips.js`. Quellen und CC0-Hinweise stehen in [CREDITS.txt](../assets/audio/CREDITS.txt).

Die Prüfung umfasste ausserdem die getrennten Bewegungs- und Zielrichtungen in `martin-city/combat.js`, die Stadtansicht in `martin-city/view.js` und `TEDDY_PROJECTILE_PHYSICS` in `callofteddy.html`. Die Segmentprüfung wurde hier um die Höhe erweitert. In Last Boarding dienten `mission.js` und `view.js` als Referenzen für Schleife und Ausrüstung, `sequence.js` für zeitabhängige Szenen, `general.js` für gegliederte Figuren mit Cast-Porträt und `effects96.js` für die Sicht um das Fadenkreuz. Die Flughafenmission und ihre First-Person-Kamera werden nicht gestartet.

Die 3D-Welt ist stilisiert. Kollisionskörper, Mantelbewegungen und Objektimpulse sind vereinfachte Spielphysik. Der Zug und der vorbeifahrende Lieferwagen sind animierte Kulissen. Spiegelungen bestehen aus Lichtstreifen, Texturen und Glanzlichtern. Die Bilder und Suchanker zu allen Prompts stehen in [BILDER.md](BILDER.md).

## Verifikation am 17. Dezember 2026

Die Kommandos werden im Stammverzeichnis der Website ausgeführt. Die Browserprüfungen benötigen Python mit Playwright und lokal installiertem Chrome. Die Spielseite selbst benötigt diese Testwerkzeuge nicht.

| Kommando | Beobachtung |
| --- | --- |
| `node tests/max-pain.test.cjs` | Erfolgreich mit Node 24.15.0. 24 Kombinationen aus acht Sprungrichtungen und 30, 60 oder 120 Hz. Geprüft wurden Flugfeuer, Gleiten, Bodenfeuer, Aufstehen, Rolle, Wände, Kameragrenze, Energierechnung, Wiederaufladung, Effektgrenze, alle zwölf Magazine, Nachladen und Waffenwechsel. Zusätzliche Prüfungen für Türsensoren, Aufzug, Heilung, Tod, Scheibe, Geschosstreffer und Laden. |
| `python -X utf8 tests/max-pain.browser.py` | Erfolgreich. Chrome renderte alle zwölf Kapitel, akzeptierte die manuellen Spielstände nach Neuladen und durchlief Epilog, Abspann, Archiv und Zeitmodus-Menü. Pause, Fallakte, Einzelschuss, Mausrad, Bullet Time, Flugfeuer und Dateistart wurden geprüft. Keine Seiten-, HTTP- oder Konsolenfehler im Testprotokoll. |
| `python -X utf8 tests/catalog-browser.py` | Abschliessend Exit 0 für 52 Einträge, Kategorie und Zielpfad, Suche, Navigation, Speicher und zwölf Layoutprüfungen. Ein früherer Wiederholungslauf scheiterte beim Laden des lokalen Katalogs mit `ERR_CONNECTION_REFUSED`. Der gemeinsam bearbeitete Stand verwendet eine Warteschlange von 128 Verbindungen. Im erfolgreichen Endlauf protokollierte der Testserver beim Seitenwechsel 48 abgebrochene Verbindungen. |
| `git diff --check -- index.html tests/catalog-browser.py` | Keine Leerraumfehler. Git meldete für den Katalogtest die lokale Zeilenendenkonvertierung nach CRLF. |

**Kampagnenprüfung.** Im ersten Routentest werden die Gegner gezielt ausgeschaltet, um die Erreichbarkeit aller 36 Untersuchungen und zwölf Geheimnisse, die Ereignisse und die Checkpoints zu isolieren. Der zweite Test unter `MP_PLAYTHROUGH` spielt alle 24 Kämpfe mit simulierten Steuerbefehlen, Projektilen und aktiver Gegner-KI auf „Kleiner Hunger“. Das Ergebnis im letzten Lauf waren 69 besiegte Gegner, 239 Schüsse, 193 Treffer und 320,57 Sekunden simulierte aktive Spielzeit. Der Testfahrer kennt den Grundriss und die Gegnerpositionen. Er nutzt die Zeitlupe und die normale Schusslogik. Die Sprünge und Geheimnisse werden separat geprüft. Die Laufzeit ist keine Schätzung der Spielzeit eines Menschen.

**Browserabdeckung.** Der Browserlauf schaltet die Kapitel in einem isolierten Testprofil frei und lädt sie über die Menüs. Für den Übergang zum Epilog setzt er die letzte Interaktion gezielt auf. Das Durchspielen aller Gefechte erfolgt im Simulationstest. Die Touchprüfung lief mit emulierten Anzeigen von 390 × 844 und 844 × 390 sowie Mehrfingerereignissen über Chrome DevTools. Sie umfasst Stick, Kamerawischen, gleichzeitiges Feuern und Zeitlupe, Sprung, Interaktion, Nachladen und Pause.

**Performance.** Im letzten Browserlauf wurden beim Kapitelstart 82 bis 115 Renderaufrufe pro Bild beobachtet. Beim Lagerhaus ergab das 2,5-Sekunden-Fenster 59,95 Bilder pro Sekunde bei einer Zeichenfläche von 728 × 409 Pixeln, Browserfenster 1120 × 630 und Auflösungseinstellung 65 Prozent. Das misst den Einstieg in die Szene. Ein Lasttest mit allen Effekten, ein physisches Smartphone, andere Browser, eine menschliche Komplettspielrunde, die musikalische Wiedergabe auf verschiedenen Lautsprechern und eine produktive Veröffentlichung sind nicht verifiziert.

**Bildprüfung.** `PAIN_SHOTS` kann auf ein vorhandenes Verzeichnis für neue Screenshots gesetzt werden. Beispiele aus Chrome liegen unter [Menü](previews/start.jpg), [Comic](previews/graphic.jpg), [Martin](previews/portrait-martin.jpg), [Sprung](previews/dive.jpg), [Fallakte](previews/case.jpg), [Albtraum](previews/chapter-8.jpg) und [Touchsteuerung](previews/landscape.jpg).

