# SWISSMAN · Seitengeschütz und Heliflüge

## Flug und Begegnungen

Am 22. Dezember 2026 wurden die beiden Flüge mit aktiver KI und 120 Simulationstakten pro Sekunde geprüft. Alle Flugzeiten beginnen mit dem besetzten Sitz nach dem Einstieg. Die Vorherwerte stammen aus den Kapitelläufen von `caef2ae`. Die Nachmessung in `tests/swiss-heliflug.mjs` richtet den Start an der Kabinentür ein und benutzt ab dort die normale Simulation. Der Kapitelvergleich in `tests/swiss-fahrt-vergleich.mjs` umfasst zusätzlich den Fussweg.

| Mission | Vorher | Neue Strecke | Längste Lücke bei intaktem Verband |
| --- | --- | --- | --- |
| 06 · Tiefschlag | 4 600,49 m in 224,51 s | 2 900,80 m in 142,80 s | 7,0 s |
| 09 · Weisser Tod | 3 811,78 m in 179,13 s | 3 311,77 m in 156,10 s | 6,8 s |

Die Lücken betreffen erreichbare Sichtlinien im rechten Schwenkbereich. Eine Probe alle 0,1 s verlangt einen freien Strahl bis zum jeweiligen Fahrzeug, maximal 282 m Entfernung und passende Seiten- und Höhenwinkel. Wer in eine andere Richtung schaut oder Fahrzeuge früh ausschaltet, sieht andere Zeitfenster.

**06.** Die frühere Pause von 83,3 bis 131,2 s ist im alten Fahrtprotokoll nachweisbar. Nach 160,7 s war die Fähre ab 218,5 s sichtbar und das Hafenboot ab 220,4 s. Jetzt scheren die ersten beiden Wachboote nach der Begegnung mit R1 auf unterschiedlichen Kursen ein. Die Maschine steigt vor der Felsnase und fällt hinter dem Kap auf rund 15 m über Wasser. Der Fels schirmt die Anfahrt von `boot3` ab. Ab 74,5 s ist es im Nahbereich erreichbar. Auf dem Rückweg in den Hafen beschleunigt es, während die Fähre bei der Einfahrt in die Bucht vom zweiten Anleger ausläuft. Überlebt das Boot, gehen nach 1 957,03 m exakt `swiss06/C/9` und `swiss06/C/10` an der Kaimauer von Bord. Nach dem Abfangen entfallen beide Ausstiege. Die Fähre bringt ihre eigene Besatzung.

**09.** Der Führungsheli holt seitlich auf, ist zwischen 4,2 und 25,8 s erreichbar, verschwindet hinter dem Felssporn und kommt zwischen 32,6 und 73,8 s von der Talseite wieder ins Blickfeld. Die Strahlprüfung trifft 6,7 s lang den massiven Felskern. Die beiden Raupen fahren zeitversetzt an. Ihre Fenster liegen bei 56,7–91,3 und 102,0–112,5 s. Die reguläre Reserve begleitet den Talbogen ab 88,7 s. Die Gondel bleibt mit 424,38 m und rund 49,7 s eine eigenständige Fahrt.

**Früher Ausfall in 09.** Nach einem Abschuss der Führung vor dem Grat startet die noch auf der Landepiste stehende R3 zum Suchflug. Die Maschine steigt nach dem Rotoranlauf vom vorhandenen Standort auf, kehrt vor dem Grat um und nimmt nach der Schneise wieder ihren ursprünglichen Auftrag auf. Im Test fiel die Führung nach 5,3 s aus. Das gerichtete Suchlicht kam bei freier Sicht zwischen 15,2 und 18,2 s sowie 23,8 und 30,1 s durch. Die Bugleuchte sitzt am Modell und hat eine Tiefenprüfung. Beim Blick durch den Grat bleibt sie verdeckt. Die längste Pause einschliesslich dieser Fernkontakte betrug 9,9 s. Das erste nahe Schussfenster lag bei 39,7–46,3 s. Eine getrennte Fortsetzung ab dem gespeicherten Suchkontakt führte über zwei aufeinanderfolgende Sichtmessungen vor und traf die anfliegende R3 bei 913 m Entfernung mit der Minigun. Das Licht verlängert die Reichweite der feindlichen Waffe nicht. Die Reserve feuerte 19 Salven. Die Landung gelang mit 176,40 von 420 Hüllenpunkten. Die Werte gelten für den gemessenen Abschusszeitpunkt. Weitere erfolgreiche Abschüsse entfernen auch die zugehörigen späteren Begegnungen.

## Projektion ohne Zoom

`tests/swiss-heliflug.mjs` projiziert die acht Ecken der Fahrzeughülle mit der aktuellen Kamera, einschliesslich der Rollbewegung. Es prüft mindestens drei unterschiedliche Fahrzeuge mit je mindestens 2,5 s zwischen 8 und 15 Prozent Bildbreite. Beide Kapitel erreichen vier. Diese Rechnung lässt den Heckausleger des Helis ausserhalb der Hülle.

`tests/swiss-helibild.py --film sicht` misst ergänzend in Chrome mit aktiver KI. Bei 61° vertikalem Sichtfeld wird die gesteuerte Kamera beibehalten. Ein separater WebGL-Durchgang misst die Breite der sichtbaren Modellgruppe im Pixelpuffer. Die Flugzeugzelle zählt einschliesslich Heckausleger, ohne Rotoren. Die Bootsmessung lässt Kielwasser weg. HUD und Markierungen sind im Messpuffer ausgeschlossen. Der Test protokolliert die freie Sichtlinie zur Fahrzeugmitte separat. Die Tabelle gibt Minima und Maxima der Einzelproben im Sekundenabstand an. Die unterschiedlichen Bildformate erklären, warum das gleiche Fahrzeug auf Touch weniger Bildbreite beansprucht.

| Fahrzeug | Sekunden | 1152 × 648 | 844 × 390 mit Touch-Emulation |
| --- | --- | --- | --- |
| 06 · R1 | 29–32 | 8,85–16,06 % | 7,23–13,15 % |
| 06 · boot1 | 37–40 | 9,72–12,85 % | 7,94–10,55 % |
| 06 · boot2 | 52–55 | 11,72–14,06 % | 9,60–11,49 % |
| 06 · boot3 | 99–102 | 9,90–13,19 % | 8,18–10,90 % |
| 06 · Fähre R2 | 132–135 | 14,15–21,09 % | 11,61–17,30 % |
| 09 · leitung | 61–65 | 8,33–13,72 % | 6,87–11,26 % |
| 09 · raupe2 | 82–88 | 8,94–15,97 % | 7,70–13,15 % |
| 09 · raupe1 | 106–109 | 9,29–15,10 % | 7,58–12,32 % |
| 09 · R3 | 123–127 | 10,76–14,32 % | 8,89–11,73 % |

Beim besonders nahen Vorbeiflug der Führung zwischen 50 und 53 s erreicht ihre Silhouette auf dem Desktop bis zu 21,44 Prozent. Der Zielbereich von 8–15 Prozent ist ein Richtwert für mehrere Sekunden pro Begegnung. Die grösseren und kleineren Randwerte wurden mitgemessen.

## Gegenwehr und Bedienung

| Landung ohne eigenes Feuer | Leicht | Normal | Schwer |
| --- | --- | --- | --- |
| 06 · Rest von 420 | 235,20 | 161,28 | 88,48 |
| 09 · Rest von 420 | 219,00 | 138,60 | 64,90 |

Die sechs Flüge endeten mit möglichem Ausstieg. Die Prüfung kontrolliert den Schwenksektor bei jeder gegnerischen Salve. Beim Verlust der Sicht bricht die Zielerfassung ab. Abgefeuerte Geschosse folgen der ursprünglichen Richtung. Die Anflugposition und das Schwenken beeinflussen die Treffer, die Tabelle ist keine garantierte Resthülle.

- `swiss-heligeschuetz.js` berechnet mit `schwenken`, `heliAchse`, `heliBlick` und `rotorLauf` die begrenzte Dreh- und Höhenbewegung, die Lage der Kabine, das Höhenlager, beide Mündungen und den Nachlauf. Die Seitenwinkel reichen von −1,35 bis +1,30 rad, die Höhe von −1,31 bis +0,49 rad. Die Kamera korrigiert die Parallaxe am ersten Hindernis bis 160 m. Die Zoomfahrt reicht von 61° bis 31°. Reduzierte Bewegung unterdrückt die Vibration und dämpft Rollbewegung und Rücklauf.
- `swiss-fahrt.js` nutzt in `schiessen` die wirkliche Rohrrichtung und prüft den Weg vom Lager zur Mündung. Die Minigun benötigt rund 0,24 s Anlauf und erreicht 20 Schüsse pro Sekunde im 120-Hz-Takt. Der zweite Lauf bleibt für Sprenggeschosse verfügbar. `fahrweg` hält den alten und den neuen Pfad getrennt.
- `swiss-helibild.js` verankert die Bodenplatte, den Schwenkarm und den Drehkranz am Rumpf. Die Hände sitzen im Schlitten, die Oberarme führen zu den Schultern. Die Gurtsegmente verbinden den festen Kasten mit dem beweglichen Einzug. `swiss-cockpit-modelle.js` baut Kabine, Triebwerke, Kufen, Scheiben, Kennungen und beide Rotorgruppen. Die Innenausstattung fremder Helis wird in der Nähe zugeschaltet. `swiss-cockpit.js` führt den Heli ausserhalb der Bedienstände von Auto und Panzer.
- `swiss-plan.js` enthält die Stützpunkte von `tiefflug`, die Bojen und beide Luftkurse. `swiss-konvoi.js` steuert das zeitversetzte Auslaufen und den Alarmstart, `swiss-dienst.js` die Fähre, `swiss-bordabwehr.js` den erreichbaren Schusssektor und die Schadensstufen. `swiss-kulisse-ende.js` hält die sichtbare Schulter des Grats am massiven Kern. Die Rollen und Sitzlisten in `swiss-dienstplan.js` bleiben gleich.
- `audio.js`, `swiss-fuhrpark.js` und `swiss-kulisse-ton.js` koppeln Waffenmotor, Rotorlauf, Fahrtwind und Kielwasser an die Bewegung. Die WebM-Belege enthalten nur das Bild.

## Wiederholbare Prüfungen

Im Verzeichnis `fehldruck` ausführen. Python benötigt Playwright mit Chrome und für die WebM-Dateien FFmpeg mit libvpx. Der Generator findet auch die FFmpeg-Kopie von Playwright.

```text
node tests/swiss-heliflug.mjs
node tests/swiss-fahrt-vergleich.mjs 6 9
node tests/swiss-dienst-wege.mjs
python -B tests/swiss-helibild.py --shots <Ausgabe> --film lafette rotor sitz anschlag
python -B tests/swiss-helibild.py --shots <Ausgabe> --film sicht suche
python -B tests/swiss-helibild.py --shots <Ausgabe> --film sicht suche --touch
python -B tests/swiss-helibild.py --shots <Ausgabe> --kurz --vorher <alter-Spielordner>
```

Die WebM-Prüfung erzeugte `06-lafette.webm` und `09-rotor.webm` mit je fünf Sekunden und 120 Bildern. Chrome spielte beide bis zum Ende ab. In den geprüften Bildern stimmte das Ende des modellierten Laufbündels auf weniger als 0,00001 m mit der berechneten Achse überein. Der zusätzliche Anschlaglauf deckte einen anfangs zu hoch verlegten Munitionsgurt auf. Nach der Korrektur blieb die Sicht in den geprüften Endlagen frei. Die Aussenkameras für Lafette und Rotor dienen nur der Belegaufnahme.

Die Mechanikprüfung speichert während des Anlaufs, setzt daraus dieselbe Eingabe fort und verwirft ungültige Winkel, Drehzahlen und Zoomdaten. Zwei zusätzlich mit dem alten Code erzeugte Flugstände nach je 60 s liessen sich ohne Positionsänderung laden. Beide flogen ihren gespeicherten Kurs bis zum bisherigen Ende von 4 600,49 bzw. 3 811,78 m und waren danach erneut ladbar. Neue Flüge verwenden die kürzere Route. Vollständige Bedienungs- und Bildzeitvergleiche stehen in der gemeinsamen Fahrtdokumentation.
