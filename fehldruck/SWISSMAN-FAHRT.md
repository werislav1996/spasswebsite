# SWISSMAN im Fahrzeug

Im FEHLDRUCK-Menü **SWISSMAN** öffnen und eine neue Kampagne, Fortsetzen oder eine freigeschaltete Mission wählen. Beim Fortsetzen zeigen Sitz und Fahrzeug dieselbe Position wie am letzten gespeicherten Kontrollpunkt.

## Bedienung

| Aktion | Tastatur und Maus | Touch | Standard-Gamepad |
| --- | --- | --- | --- |
| Einsteigen, aufstehen, Kabine rufen oder verlassen | F antippen | Aktion | A |
| Gas geben, mit Gegenrichtung bremsen, zurücksetzen | W / S | Bewegungsstick vor / zurück | linker Stick |
| Lenken oder Wanne drehen | A / D | Bewegungsstick seitlich | linker Stick |
| Bis zum Stillstand bremsen | Leertaste oder C | Springen oder Ducken | LB oder B |
| Umsehen, Geschütz führen | Maus | rechts wischen | rechter Stick |
| Rückblick oder Waffenwechsel | B | B | RB |
| Visier vergrössern | rechte Maustaste | Zielen | LT |
| Abfeuern | linke Maustaste | Feuer | RT |

- **03** beginnt auf der Parkrampe am Steuer. Der kleine Plan dreht sich mit dem Wagen. Über den Tunnel oder die Uferstrecke zur Raststätte fahren. Anhalten und zur freien Seite aussteigen. Der Wagen bleibt dort stehen. Am Werkhof steht ein zweiter Wagen für die Fahrt zum Waldrand. Bei einem zerstörten abgestellten Fahrzeug startet die Einstiegsaktion den Notbetrieb mit eingeschränkter Leistung.
- **06 und 09** nutzen automatisch fliegende Kameraträger. Martin zielt vom Seitensitz aus und bestimmt die Feuerpausen. B wechselt zwischen Serie und Sprengladung. Der Balken unter dem Absehen zeigt die Wärme an. Bei Überhitzung erst abkühlen lassen. Nach dem Aufsetzen mit F aussteigen. Die Landung erfordert keinen Abschuss. In 09 bleibt die Strecke auch bei Verlust des Führungshelis erhalten.
- **08, 09 und 12** haben einen Aufzug oder eine Gondel. F ruft die leere Kabine an den eigenen Halt oder steigt dort ein. In der Kabine kann man sich bewegen und umsehen. Nach dem Öffnen mit F aussteigen. Zum Zurückfahren die Kabine erneut besteigen.
- **10** wechselt am Steuerplatz über dem Hangar ins Wärmebild. Der Blick folgt der Flugkurve. Man kann ihn selbst nachführen und zwischen 53° und 15° wechseln. B wählt das Kaliber. Bei bewegten Zielen die Flugzeit berücksichtigen. Nach der Südwende lässt sich die Station verlassen. Martin steht am selben Platz auf.
- **11** kombiniert Fahrer und Schütze. Die obere Spitze im Plan zeigt die Richtung der Wanne, der rote Strich die Lage des Turms. Beim Schwenken folgt die Optik dem begrenzt drehbaren Turm. B wechselt zwischen Kanone und MG. Der Balken unter dem Fahrzeugnamen zeigt die verbleibende Widerstandskraft. Unterführung und Ostring führen zum Glasdach. Bei belegtem Ausstieg einige Meter vor- oder zurücksetzen.

## Zielerfassung und Folgen

Der orange Kreisbogen warnt aus der Richtung eines Schützen mit Sichtkontakt. Bleibt sein Schwenk frei, folgen Mündungsgeräusch und eine sichtbare Leuchtspur. Ein Richtungswechsel, Deckung oder eine vorher ausgeschaltete Besatzung können den Angriff vereiteln. Die Türkismarke am Fadenkreuz bestätigt einen tatsächlichen Kontakt. Ein rot aufleuchtender Rand meldet Schaden. Die gelbe Raute im Panzer zeigt den angeforderten Blickwinkel, solange der Turm nachführt. Das Fadenkreuz folgt der wirklichen Schussachse.

Am Rollweg unterscheiden sich kalte Karosserien, Motoren und auskühlende Wracks in der Helligkeit. Die Anzeige „Im Flug“ zählt ausstehende Ladungen. Beide Brennweiten halten denselben Bezugspunkt auf der Rollwegebene. Dach und Tunnel halten die Sichtprobe und die Schüsse auf. Die erste Kurve ermöglicht einen Angriff auf den ausrückenden Bus und den Transporter zum Südhof. Wenn die Optik den östlichen Bogen erreicht, beginnt die Abfahrt des Geleits. Nach der Rückkehr sitzen Martin und Kamera wieder an der Bodenstation.

## Durchgehende Eingabevergleiche

Alle Aufrufe erfolgen in `fehldruck`. `node tests/swiss-fahrt-vergleich.mjs` spielt jedes Kapitel vom regulären Einstieg bis zum Bericht, auf Normal mit `mission.step` und 120 Schritten pro Sekunde. Eine Kapitelnummer beschränkt den Lauf. Die Fusswege bedienen denselben Testspieler wie die Kampagne. Die Zeitspalte misst die Fahrt ab der Kontrolle über den Sitz bis zum Halt oder Ausstiegsbeginn. Das sind automatisierte Messungen. Ein Mensch benötigt für Orientierung und Zielwechsel eigene Zeit.

Die letzten beiden Zahlen beziehen sich auf tatsächlich abgefeuerte gegnerische Bordgeschosse und deren Treffer. Zusammenstösse und Handwaffen können zusätzlichen Schaden verursachen. Die Tests enthalten keine Vorgabe einer Mindestschadensmenge.

| Kapitel und Eingabe | Fahrt | Zustand am Ende | Gegnerische Schüsse / Treffer |
| --- | ---: | ---: | ---: |
| 03 Tunnel, dann Landstrasse | 99,03 + 64,73 s | 334,96 und 340 von je 340 | – |
| 03 Ufer, dann Obstgarten | 101,03 + 62,13 s | 334,96 und 340 von je 340 | – |
| 06 ohne Feuer | 224,51 s | 277 / 420 | 25 / 13 |
| 06 gezieltes MG | 224,51 s | 398 / 420 | 2 / 2 |
| 06 nur Hafenboot mit Granaten | 224,51 s | 332 / 420 | 16 / 8 |
| 09 ohne Feuer | 179,13 s | 262 / 420 | 28 / 14 |
| 09 nur Luftziele | 179,13 s | 325 / 420 | 12 / 7 |
| 09 nur Raupen | 179,13 s | 330 / 420 | 23 / 10 |
| 10 ohne Feuer, Geleit oder Auslader | je 112,00 s | dieselbe Bodenstation | – |
| 11 Unterführung ohne Feuer | 113,42 s | 293,98 / 630 | 9 / 8 |
| 11 zurück hinter den Pfeiler, dann Westtor angreifen | 119,58 s | 394,98 / 630 | 7 / 6 |
| 11 Kanone gegen beide Panzer | 110,02 s | 600,58 / 630 | 1 / 0 |
| 11 ausschliesslich MG | 110,02 s | 506,98 / 630 | 3 / 2 |
| 11 Ostring ohne Feuer | 117,29 s | 414,36 / 630 | 4 / 4 |

### Sicht und Anschlusskampf

`sichtfenster` tastet bei den Vergleichsfahrten alle 100 ms die Verbindung von der wirklichen Optik zur Fahrzeughülle ab. Die angegebenen Zeitfenster nennen erreichbare Ziele in Sekunden nach Sitzübernahme. Hindernisse, Schwenkwinkel und die vom Testfahrer gewählte Einsatzentfernung zählen mit. Zum Schuss muss das Rohr auf dem vorausberechneten Punkt liegen. Der Testfahrer verfolgt nur vorgegebene Ziele und schiesst nach erfolgreicher Sichtprüfung.

- **03** Die Strecke beträgt 2 819,93 und 1 811,84 m, über Ufer und Obstgarten 2 878,74 und 1 735,25 m. Der Mindestabstand der Wagenmitten an der Einmündung beträgt 4,90 m auf der direkten und 279,53 m auf der alternativen Route. Der Querwagen bleibt bei der Umfahrt ohne Sicht am Ausgangsort. Die schwarze Kolonne fährt unabhängig weiter. Nach 2 627,13 m steigen `swiss03/B/3` und `swiss03/B/4` beim zweiten Anschluss aus.
- **06** R1 ist bei 4,6–24,9 s erreichbar, boot1 bei 26,5–27,5 und 28,0–63,6 s, boot2 bei 58,3–83,3 s. Der Flug passiert die Felsnase und erreicht boot3 bei 131,2–160,7 und 220,4–224,5 s. Ohne Feuer legt boot3 nach 2 369,95 m an. `swiss06/C/9` und `swiss06/C/10` gehen bei 250,44 und 252,57 s Missionszeit über den Seitensteg an Land. Beim Abfangen bleibt dasselbe Wrack auf dem See. Am Ausstieg sind im 85-m-Umkreis neun bzw. sieben lebende Gegner zu Fuss. Die zusätzliche Fähre setzt in diesen Läufen nach dem Absenken der Rampe die drei Personen `swiss06/R2/33` bis `/35` ab. Der Heli legt 4 600,49 m zurück.
- **08 und 12** Beide Liftkabinen fahren zwölf Höhenmeter. Boden, Dach, Schacht und die beiden Haltestellentore halten Beschuss auch zwischen den Stockwerken ab.
- **09** Die Gondel überwindet 424,38 m in 49,71 s. Im Heli folgen 3 811,78 m. Der Führungsheli ist bei 6,2–6,6 s, 7,0–26,3 s und nach dem Felssporn wieder bei 33,2–74,9 s erreichbar. Die obere Raupe kommt bei 84,5–99,0 s ins Feld, die untere bei 114,5–140,6 s und nochmals im Endanflug. R3 erreicht das Fenster bei 155,5–173,5 s. Nur der Bodenangriff stoppt beide Raupen vor der letzten Kurve. Bei reiner Luftabwehr bleiben die Raupen handlungsfähig. Der Verlust des Führungshelis ändert die Landung nicht.
- **10** Der Auslader ist zu Beginn für 9,4 s erreichbar. Ohne Eingriff stehen nach dem Flug drei seiner Leute im 85-m-Umkreis der Station, nach seinem Ausfall keine. Die 1 375,74 m lange Optikbahn zeigt R3 nach der Ausfahrt bei 58,2–93,0 s, den zweiten Wagen bei 58,4–94,0 s. Die Auswirkung auf 11 hängt vom vollständigen Entkommen ab.
- **11** Auf dem direkten Weg liegt der erste Panzer bei 26,8–59,6 s im Schwenkbereich, der Gegenpanzer bei 58,0–60,3 und 72,8–90,8 s. Beim Zurücksetzen reisst der zweite Kontakt bei 77,0 s ab und beginnt bei 82,3 s erneut. Der 1 328,66 m lange Ostring umgeht den Gegenpanzer. Beim Einzelausstieg bleiben in allen Varianten vier Gegner zu Fuss im Umkreis von 85 m. Die Abschlussstrecke wurde jeweils zu Fuss beendet.

### Kontrollen und Übergaben

`node tests/swiss-fahrt.mjs` lädt reguläre Kontrollpunkte einschliesslich laufender Geschosse, prüft Pause, Eingabesperre und Zoom, verwirft manipulierte Daten und verfolgt jede Übernahme bis zum nächsten Bericht. `--geleit` beschränkt den Test auf die acht vollständigen Kapitel 10 und 11. Die beiden unversehrten Wagen müssen ihren gesamten Weg mit lebendem Fahrer auf Sitz 0 zurücklegen. Sitznummer, Identität, Gesundheit, Helm und Entwaffnung werden nach der Übernahme verglichen.

| In 10 abgefangen | In 11 angekommen | Besatzung |
| --- | --- | --- |
| keiner | `swiss10/escort` und `swiss10/R3` | E/22–24 und R3/38–39 |
| nur R3 | `swiss10/escort` | E/22–24 |
| nur escort | `swiss10/R3` | R3/38–39 |
| beide | keiner | keine |

`node tests/swiss-fahrt-takte.mjs` stellt für isolierte Fälle die Figur am Einstieg auf. Es prüft bei 30, 60 und 120 Eingabeabfragen je Sekunde dieselben festen 120 Simulationsschritte wie im Hauptprogramm. Alle drei Frequenzen ergeben nach sechs Sekunden im Auto 109,65 m und nach sieben Sekunden im Panzer 59,37 m. Die aktive Probe benötigt in 06 jeweils sechs, in 09 fünf und in 10 einen Schuss. Der erste erreichbare Sichtkontakt weicht um höchstens eine Eingabeperiode ab. Dazu kommen die beiden Schachtabschlüsse, der belegte Start von R3 in 09, der blockierte Fahrzeuglift, der Ausstieg auf der Gegenseite, die Rückkehr nach Totalschaden, ein Vorbeischuss, acht Zoomwechsel, ein Treffer auf das schützende Hallendach, der Tunnelhalt mit anschliessendem Zurücksetzen auf −9 m/s und das frühe Stoppen der Kolonne in einer getrennten Kontrollpunktkopie.

`node tests/swiss-dienst-wege.mjs 3,6,8,9,10,11,12` prüft zusätzlich Anrufe, Blockaden, Rampen und Sitzfolgen. Der Mindestabstand der beiden Begleitwagen an der Kreuzung betrug bei 30, 60 und 120 Hz 9,35, 9,50 und 9,58 m.

## Browser und Bilder

```powershell
python -B -X utf8 tests/swiss-fahrt.py --profil --hafen --kontakt --shots "$env:TEMP\alpenrot-probe\fahrt-nachher"
python -B -X utf8 tests/swiss-fahrt.py --touch --profil --hafen --kontakt --shots "$env:TEMP\alpenrot-probe\fahrt-nachher"
```

Die Standbilder `probe`, `start`, `weiter` und `ende` verwenden einen definierten Einstieg mit ruhender KI. `--hafen` prüft das Bootshaus vor, während und nach der Toröffnung. `--kontakt` spielt zusätzlich die sieben betroffenen Kapitel mit den normalen Eingaben durch. Gespeicherte Takte zeigen dieselbe Welt mit Besatzung und Türen. Beispielsweise zeigen `03-fahrt-car1-sek-42-1366.jpg`, `09-fahrt-heli-ziel-844.jpg` und `10-fahrt-ac-geschoss-1366.jpg` Einfädeln, Raupe und Schuss aus der Fernoptik. Die Fahrzeugprobe besitzt ein eigenes Prüf-HUD mit den Spielinstrumenten. Die vollständige Benutzeroberfläche wird im separaten Kampagnentest geprüft.

Chrome 159.0.8154.108 unter Windows mit ANGLE/D3D11, 1366 × 768 und emuliertem Touch-Querformat 844 × 390. Die Referenz `230a3b0` und der neue Stand verwenden denselben Messcode, dieselben Eingaben und die Position `weiter`. Je 24 Bildabstände nach dem Aufwärmen. Pro Zelle stehen Median / 95. Perzentil, Renderaufrufe / Geometrien und der vom Browser gemeldete belegte JavaScript-Heap. Jeweils eine gemeldete Textur. Nach Freigabe jeder Szene blieben null Geometrien und Texturen im Renderer. Die Belegung des Heaps schwankt durch die Speicherbereinigung. Die Standprobe enthält weder laufende Gefechte noch Audiowiedergabe. Die Angaben messen keine Prozess- oder GPU-Speicherspitzen und keine physische Mobilhardware.

| Sitz und Breite | Referenz | Neuer Stand |
| --- | --- | --- |
| 03 Geländewagen · 1366 | 16,7 / 16,8 ms · 75 / 75 · 16,6 MiB | 16,7 / 16,8 ms · 81 / 81 · 16,8 MiB |
| 03 Werkstattwagen · 1366 | 16,7 / 16,8 ms · 72 / 85 · 38,7 MiB | 16,7 / 16,7 ms · 72 / 83 · 44,9 MiB |
| 06 Heli · 1366 | 16,6 / 16,8 ms · 98 / 101 · 21,6 MiB | 16,7 / 16,8 ms · 97 / 101 · 14,7 MiB |
| 08 Lift · 1366 | 16,7 / 16,7 ms · 23 / 26 · 40,4 MiB | 16,7 / 17,2 ms · 22 / 25 · 38,9 MiB |
| 09 Gondel · 1366 | 16,7 / 16,8 ms · 51 / 54 · 24,4 MiB | 16,7 / 16,8 ms · 52 / 55 · 18,8 MiB |
| 09 Heli · 1366 | 16,7 / 16,8 ms · 151 / 176 · 22,1 MiB | 16,7 / 16,8 ms · 156 / 198 · 54,2 MiB |
| 10 AC · 1366 | 16,7 / 16,8 ms · 99 / 137 · 39,9 MiB | 16,7 / 16,8 ms · 113 / 128 · 32,6 MiB |
| 11 Panzer · 1366 | 16,7 / 16,8 ms · 105 / 112 · 20,4 MiB | 16,7 / 16,8 ms · 113 / 121 · 20,4 MiB |
| 12 Lift · 1366 | 16,7 / 16,8 ms · 176 / 179 · 15,9 MiB | 16,7 / 16,8 ms · 180 / 183 · 16,6 MiB |
| 03 Geländewagen · 844 | 16,7 / 16,7 ms · 76 / 76 · 38,6 MiB | 16,7 / 16,9 ms · 82 / 82 · 17,6 MiB |
| 03 Werkstattwagen · 844 | 16,7 / 16,8 ms · 73 / 87 · 39,8 MiB | 16,7 / 17 ms · 73 / 84 · 44,9 MiB |
| 06 Heli · 844 | 16,7 / 16,8 ms · 103 / 106 · 51,8 MiB | 16,7 / 16,8 ms · 103 / 106 · 22,7 MiB |
| 08 Lift · 844 | 16,7 / 16,9 ms · 23 / 26 · 12,6 MiB | 16,7 / 16,8 ms · 22 / 25 · 17,4 MiB |
| 09 Gondel · 844 | 16,7 / 16,8 ms · 55 / 61 · 31,1 MiB | 16,7 / 16,8 ms · 58 / 64 · 19,1 MiB |
| 09 Heli · 844 | 16,7 / 16,8 ms · 151 / 176 · 22,2 MiB | 16,7 / 16,8 ms · 159 / 198 · 52,5 MiB |
| 10 AC · 844 | 16,7 / 16,8 ms · 103 / 140 · 39,9 MiB | 16,7 / 16,8 ms · 117 / 130 · 35,5 MiB |
| 11 Panzer · 844 | 16,7 / 16,8 ms · 105 / 113 · 20,5 MiB | 16,7 / 16,8 ms · 113 / 123 · 20,5 MiB |
| 12 Lift · 844 | 16,7 / 16,8 ms · 183 / 186 · 14,6 MiB | 16,7 / 16,9 ms · 185 / 188 · 22,6 MiB |

### Standard-Gamepad und Touch im laufenden Spiel

```powershell
python -B -X utf8 tests/swiss-fahrt-bedienung.py --shots "$env:TEMP\alpenrot-probe\sitz-bedienung"
```

Der lokale Testserver stellt die Figur am Fahrzeug auf und liest den Sitzstatus aus. Anschliessend laufen die Bedienelemente über `main.js`, `leitstand.js`, `controls.js` und die normale Animation. Ein virtuelles Standard-Gamepad bedient die Desktopansicht. In der zweiten Runde treffen emulierte Fingerkontakte die echten Tasten auf dem 844 × 390 Pixel grossen Bildschirm. Die zehn Bilder zeigen das vollständige Spiel-HUD.

Beide Reihen haben in 03 den Rückblick ein- und ausgeschaltet. In 06, 09, 10 und 11 gelangen Einstieg, Waffenwechsel, Zielen mit Blickbewegung, Schuss und Rückkehr zur weiten Sicht. In 03 und 11 gelangen zusätzlich Anfahren, Stillstand und Ausstieg ohne Schuss der Handwaffe. Die Spielfigur wurde nur am Anfang der jeweiligen Einzelprobe aufgestellt. Die in dieser isolierten Sitzung mögliche Meldung zur lokalen Sicherung ist keine Prüfung des regulären Kampagnenspeichers. Physische Controller und Mobilgeräte waren nicht Teil der Messung.

Bei der Bildkontrolle verdeckte die Instrumentenzeile einen kurzen Funkspruch. Die Meldungen erhalten während der Sitzbedienung nun Abstand zur Unterkante. Nach dem Ausstieg gilt wieder der normale Abstand. Ein zweiter Fehler betraf eine Leuchtspur, die im ersten Bild bis hinter die Optik reichte. Ihre sichtbare Länge endet jetzt an der Mündung.

## Suchanker

- `swiss-fahrt.js` führt Sitzwechsel, Fahrwerk, Optik, Mündung, Bordgeschosse und `pruefeFahrt`.
- `swiss-fuhrpark.js` enthält `sitz`, `ausstieg`, `fuhrparkSperre`, `tunnelprofil`, `aufFahrzeug` und `fahrklang`.
- `swiss-bordabwehr.js` verbindet Sichtproben und Schwenken in `bordziel` mit `gegenflug` und der Speicherprüfung `abwehrGueltig`. `swiss-konvoi.js` verwaltet Bewegungen, Gegenfeuer, das Absetzen und die Abfahrt in der zweiten Kurve.
- `swiss-cockpit-modelle.js` baut Karosserien, Bremslicht, Drehtürme, Rampen, Türen, Seile und Lifte. `swiss-cockpit.js` verbindet sie mit Kamera, Instrumenten, Warnungen und Wärmebild.
- `tests/swiss-fahrer.mjs` liefert `sichtfenster`, `bordEingabe` und `steuern`. `tests/swiss-weg.mjs` nutzt diese Funktionen auch vor und nach der Sitzphase.
