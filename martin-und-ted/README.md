# MARTIN & TED – Die Jagd nach der goldenen Dose

Ein lokales WebGL-2-Abenteuer für den Katalog von Nassfutter Studios. Basis der Arbeit war `werislav1996/spasswebsite` auf `7612d90`. Der Ordner braucht die lokalen Bibliotheken, Porträts, Audioaufnahmen und Schriften aus dem übrigen Repository. Es gibt keinen Build, CDN-Zugriff, Login oder Server-Spielstand.

## Spielen

Im Stammverzeichnis des Repositories mit `python -m http.server 8913 --bind 127.0.0.1` starten und [den Garten öffnen](http://127.0.0.1:8913/martin-und-ted/). Alternativ direkt über „Abenteuer & Story“ einsteigen. Der Browser braucht WebGL 2. Musik und Klänge beginnen nach einer Eingabe.

„Neues Abenteuer“ öffnet die drei Plätze. Ein belegter Platz setzt den Spielstand fort. Zum Leeren sind „Löschen“ und „Dauerhaft löschen“ erforderlich. Beim Laden geht es am Eingang der zuletzt gespeicherten Welt weiter. Im Garten lassen sich sowohl die Gegenstände als auch ihre Schaltflächen auswählen.

Die Windmühle links hinter dem grossen Futternapf führt zur Bauernwiese. Mit E am goldenen Reifen eintreten. Beim ersten Besuch einer Welt lernt das Duo die verfügbaren Tricks bis zu ihrer Stufe. Unter „Figuren“ im Reisealbum lässt sich eine Übung auswählen. Das Spiel blendet die Aufgabe ein und erkennt das Ausführen des Tricks.

| Aktion | Tastatur und Maus |
| --- | --- |
| Bewegen, rennen, ducken oder rollen | WASD, Umschalt, C |
| Kamera, Abstand | Maus ziehen oder nach Klick frei drehen, Mausrad |
| Springen, Doppelsprung, Gleiten | Leertaste, in der Luft erneut drücken, im Fallen halten |
| Wirbeln, tragen, werfen | Linksklick oder F, als Martin solo E zum Aufnehmen, dann F |
| Ted-Trick wählen und ausführen | Q, Rechtsklick |
| Radar, Stampfer, Katzensprint | R, C in der Luft, X |
| Klettern, schwingen, Karton | E an der Pfotenwand halten, V am Wollring halten, B |
| Trennen und wechseln, folgen oder warten, vereinen | T, H, G |
| Dialog, Schalter, Fahrt, Foto | E, Dialoge auch mit Eingabe oder Klick |
| Album und Pause | Tab oder Esc. Der Eingang und TEDLAND sind von dort aus erreichbar. |

Am Touchscreen links steuern und rechts wischen. Den Stick ganz auslenken zum Rennen. „Ted“ führt den mit Q gewählten Trick aus. Auf dem Controller bewegen die Sticks Figur und Kamera. A springt, B greift an, X interagiert, Y nutzt den Trick. LB wechselt den Trick, RB sprintet, LT duckt und RT schwingt. Steuerkreuz hoch trennt oder wechselt, unten ruft Ted. Start öffnet die Pause. In der Spielhalle mit den Pfeilen und „Aktion“ spielen. Memory, Schatzsuche und Quiz unterstützen auch direktes Antippen.

## Die acht Reiseziele

| Welt | Zugang ab Dosen | Prüfung im Osten | Spiele an den beiden Buden |
| --- | ---: | --- | --- |
| Bauernwiese | 0 | Auf die Apfelplatte stampfen | Hühner einfangen, Burgerstapeln |
| Burgerbucht | 3 | Mit Katzensprint durchs Tor | Bootsfahrt, Schatzsuche |
| Schweizer Gipfel | 7 | Die Pfotenwand erklimmen | Schlittenrennen, Plattform-Zeitrennen |
| Gigantische Küche | 11 | Am Wollring über das Wasser schwingen | Burgerstapeln, Zielwerfen |
| Jahrmarkt | 16 | Vom Sprungbrett durch den Stern gleiten | Autoscooter, Memory |
| Katzenstadt | 21 | Im Karton zum goldenen Auge schleichen | Katzenrennen, Schatzsuche |
| Nassfutterfabrik | 27 | Martin hält die Platte, Ted geht durch die Klappe und zieht den Hebel. Mit G vereinen und auf den Lift springen. | Zielwerfen, Plattform-Zeitrennen |
| Planet Thunfisch | 34 | Als Martin solo die Kiste auf den Stern legen | Fischfang, Quiz der Geschäftsleitung |

Pro Welt gibt es zehn Dosen. Die Einträge in `canNames` entsprechen den Schlüsseln `can0` bis `can9` im jeweiligen Weltprotokoll.

1. Das erste Erinnerungsstück aus dem Westen zum Auftraggeber am Eingang bringen.
2. Über die sechs Stufen zur Gipfeldose springen.
3. Drei Lichter in der nummerierten Reihenfolge einschalten.
4. Im westlichen Versteck mit R schnuppern. Die östliche Grotte zählt separat als zweites Geheimnis.
5. Alle fünf Katzen retten.
6. Mindestens 70 der 100 Fischlis finden.
7. Die erste Bude gewinnen.
8. Die zweite Bude gewinnen.
9. Die örtliche Teamprüfung lösen.
10. Den Wächter im Norden in drei Phasen besiegen. Der Hinweis am Boss erklärt den passenden Konter.

Die acht Gebiete verwenden dasselbe Grundmuster für diese Aufgaben. Routen, Kulissen, Nebenwege, Prüfungen, Dialoge, Musik und Wächter variieren. Die Budenspiele laufen als eigenständige 2D-Spiele. Siege an den Buden zählen je Welt, die Spielhalle im Album dient zum Üben. Die Fotoapparate an den Nebenwegen speichern die aktuelle 3D-Ansicht als freiwilliges Andenken.

Mit zehn Fischlis erhält man bei Lara den Schlüssel zur Abkürzung. Dieser Nachweis verbraucht keine Sammelpunkte. Auf dem Planeten Thunfisch gibt es einen zusätzlichen Gesundheitsburger für alle weiteren Reisen. Nach acht besiegten Wächtern startet bei Diana an der Garage die Geburtstagsauflösung. Anschliessend kann man weiter sammeln. 100 Prozent entsprechen 960 gespeicherten Funden einschliesslich 16 Geheimnissen. Die Geschichte erfordert kein vollständiges Album.

Zwei optionale Abstecher sind eigene Räume. Im Westen der Burgerbucht führt E am Schild in die Tauchgrotte. Mit gehaltener Leertaste oder dem Sprungknopf aufsteigen, mit C sinken. In Martins Küche öffnet E vor dem Kühlschrank den Weg über acht Fächer. In beiden Räumen führen drei goldene Ringe zur Fotokiste. Am Ausgang kehrt man in die Nähe der jeweiligen Tür zurück. Das Foto ersetzt die vorige Aufnahme derselben Welt.

## Dateien und Suchanker

| Datei | Einstieg und Verantwortung |
| --- | --- |
| `index.html`, `style.css`, `interface.js` | `#garden`, `#hud`, `#overlay`, `#bubble`, `icon` und `paths` für Schriftzug, Symbole, Dialoge, Album und Touch-Layout |
| `game.js` | `setMode`, `begin`, `notify`, `loop`, `poll`, `press`, `album`, `chart` und `startMini` verbinden Browser, Eingaben und Spielzustand |
| `atlas.js` | `worlds`, `skills`, `lines`, `intro`, `jokes`, `finale`, `trials` und `hints` enthalten die Spielinhalte |
| `course.js` | `course`, `route`, `finish`, `legs` und `theme` erzeugen Orte, Kollisionsflächen, Attraktionen, Fischlispuren und Nebenwege |
| `rooms.js` | `room` und `drawRoom` definieren Tauchgrotte und Kühlschrank mit separater Geometrie, Ringkurs und Rückweg |
| `adventure.js` | `Adventure.enter`, `act`, `interact`, `move`, `tick`, `fight`, `award` und `winMini` steuern die Simulation unabhängig von WebGL |
| `models.js`, `scenery.js` | `human`, `cat`, `bag`, `paw`, `prop`, `cabin`, `tree` und `flower` modellieren Gelenke, Gegenstände und Vegetation |
| `stage.js` | `garden`, `landscape`, `puppet`, `duo`, `batch`, `Stage.build`, `draw` und `dispose` verwalten die Szene und Kamera |
| `diorama.js` | `dioramas` und `castPortrait` zeichnen Miniaturen mit demselben WebGL-Kontext |
| `sound.js` | `songs`, `Score.tick`, `play`, `speak` und `note` erzeugen Musik, kurze Geräusche und Sprachsilben |
| `arcade.js` | `Mini.press`, `tap`, `tick` und `draw` verwalten Zeit, Regeln, Eingaben und Zeichnung der zwölf Spiele |
| `../index.html`, `../tests/catalog-browser.py` | `data-game="martin-und-ted"`, `martin-und-ted-title`, `martin-und-ted-description` und Kategorie `abenteuer` |
| `COVER.md` | Werkzeug, Referenzen, Bildprompt und WebP-Dateien in `../assets/thumbnails/` und `../assets/thumbnails/720/` |

## Einbindung und Laufzeit

- Die vier Bilder in `assets/cast/` dienen als Gesichtsreferenzen, als Originalporträts und als Vorlagen des Covers. Die beweglichen Körper, Gesichter und Kulissen bestehen aus eigenen Three.js-Modellen. Lokale Three.js-Revision 180 aus `assets/cast/three.min.js`.
- Untersucht wurden unter anderem Darstellungs- und Charaktercode in `martin-city/view.js`, Auswahl und Streckenbau in `martin-kart.html`, die Gelenke und das Instancing in `last-boarding/general.js` sowie die Szenenzeit in `last-boarding/sequence.js`. Direkt eingebunden ist `boardingStride` aus `last-boarding/mobility.js` für Lenkung und Schrittdynamik.
- `assets/audio/scene.js` und `assets/audio/clips.js` liefern den lokalen Mixer und kurze Aufnahmen wie Papier, Wasser und Miauen. Zuordnung und Lizenzen stehen in `assets/audio/CREDITS.txt`. Die Musik ist synthetisiert. Die Stimmen verwenden eigene Tonfolgen. Die Schriften Lilita und Nunito stammen mit OFL-Hinweisen aus `flappy-ted/art/`.
- Nur Garten oder aktuelle Welt werden aufgebaut. Statische Geometrien werden pro Rasterzelle und Grundform instanziert. Bewegliche Gruppen bleiben separat. Fischlis verwenden dynamische Instanzen. Blickfeld, Entfernung und Qualitätsstufe bestimmen die Sichtbarkeit. Es gibt projizierte Kontaktschatten. `Stage.dispose` gibt szeneneigene Texturen, Instanzen und Materialien frei. Gemeinsame Grundformen, Farben und der Renderer bleiben erhalten.
- `game.js` verwendet `tedland.v1.slot0` bis `slot2`, `last` und `prefs` im lokalen Browser-Speicher. Gesichert wird bei Funden, Szenenwechseln, im laufenden Spiel etwa alle vier Sekunden, beim Öffnen des Albums und beim Verlassen der Seite. Die Schlüssel je Welt verhindern doppelte Belohnungen. Laufende Kämpfe, Sprünge und bewegliche Objekte werden beim Laden neu initialisiert. Bei blockiertem Speicher gilt der Fortschritt nur für die aktuelle Sitzung.

## Durchgeführte Prüfungen am 17. Dezember 2026

Alle Befehle laufen aus dem Stammverzeichnis von `spasswebsite`. Für die Browserprüfungen wurden Python, Playwright und der lokal installierte Chrome verwendet.

| Befehl | Tatsächlich geprüfter Umfang | Ergebnis |
| --- | --- | --- |
| `node tests/martin-und-ted.test.cjs` | Eingabeschritte mit 0,01 Sekunden, Laufen entlang der Sammelziele, Sprünge und Landungen, alle zwölf Fähigkeiten, sechs Stufen je Welt, Schalter, Hebel, Wiedervereinigung auch bei seitlichem Rückruf, Bergbahn und Riesenrad, Wächter und Finale | Bestanden. Je zehn Dosen in allen acht Welten, insgesamt 800 Fischlis, 40 Katzen, 24 Erinnerungen und 16 Geheimnisse. 125 verschiedene Textzeilen in der geprüften Dialogmenge. |
| `python tests/martin-und-ted.browser.py` | Spielstart über Katalog, Tastendrücke, Zoom, Dialoge, sechs Albumseiten, Speichern und Laden, Abbrechen und Bestätigen der Löschung, aktive 3D-Szenen, Kletterwand mit gehaltenem E, Fahrt, Foto, Wasser, Figurenwechsel, simuliertes Gamepad, Finale, Laden des 100-Prozent-Datensatzes und Öffnen sämtlicher Budenspiele | Bestanden. Zusätzlich zwei zeitgleiche Touchpunkte für Stick und Kamera, Sprung, Wechsel des Tricks, Radar, Weltzugang und Angriff bei 390 × 844 sowie Album bei 844 × 390. |
| `python tests/catalog-browser.py` | Katalogzuordnung, Bildladen, Suche, Verlauf, Links und zwölf Layoutvarianten | Bestanden. Beim Wechsel der Testseiten protokollierte der lokale Python-Server abgebrochene Verbindungen. Der Test endete mit Code 0. |
| `node --check` je JavaScript-Datei und `git diff --check -- index.html tests/catalog-browser.py` | Syntax und Leerraum in den geänderten Katalogdateien | Bestanden. |
| Manueller Sichtvergleich in Chrome | Garten, Spielstände, TEDLAND und Bauernwiese sowie Cover und Kataloggrössen | Start auch direkt per lokaler HTML-Datei angesehen. Beim einfachen Python-Vorschauserver fehlten in einem Ladevorgang zwei Ressourcen wegen einer verweigerten Verbindung. Der erneute Aufruf über denselben Server und der separate Browserlauf funktionierten. |

### Aussagekraft der Tests

- Der Simulationstest in `tests/martin-und-ted.test.cjs` bewegt das Duo mit `go`, `jumpTo`, `trial` und `fight` durch die Spielphysik. Er betritt Welten und deren Eingänge über die Szenenfunktion neu. Der Minispielteil prüft Sieg und Zeitablauf für alle zwölf Regeln. Der Testspieler kennt unter anderem das Memory-Deck und das Schatzfeld. Die Belohnung geht nach einem echten Regelsieg über `winMini` an den Spielstand.
- Der Browserlauf setzt Figuren für bestimmte Einzelprüfungen gezielt an Interaktionspunkte. Die Renderprüfung nutzt vorab freigeschaltete Welten. Separat lädt sie das mit `node tests/martin-und-ted.test.cjs --save` erspielte JSON in einem isolierten Profil und prüft den Fortschritt nach dem Neuladen. Es gab keinen durchgängigen manuellen Spieldurchlauf.
- Die acht gemessenen Einstiegsansichten in Chrome mit WebGL 2, zugelassenem Software-Rendering und hoher Qualitätsstufe benötigten 354 bis 463 Zeichenaufrufe und 213.956 bis 391.900 Dreiecke pro Bild. Three.js meldete fünf bis sechs Texturen und zwölf Geometrien. Das ist eine Stichprobe aus `renderer.info`. Bildraten auf echten Mobilgeräten, physische Controller, weitere Browser, Lautsprechermischung und ein veröffentlichtes Deployment wurden nicht verifiziert.
- Die Spielwelten sind kompakte, wiederverwendbar aufgebaute Areale. Gebäude nutzen vereinfachte Kollisionskörper. Die Kamera prüft ausgewählte Gebäude, Wände und Plattformen. Auf den Wasserflächen der Aussenwelt schwimmt die Figur mit einem abgesenkten Tauchzustand. In der Tauchgrotte lässt sich die Tiefe frei steuern.
- Der Simulationstest steuert in beiden Innenräumen durch alle drei Ringe, löst die Fotokiste aus und verlässt den Raum zur ursprünglichen Tür.
- Der letzte Chrome-Lauf hat beide Räume über E geladen und wieder verlassen sowie in der Tauchgrotte die Höhe über eine gehaltene Sprungtaste verändert. Alle Desktop- und Touch-Prüfungen endeten mit Code 0.
