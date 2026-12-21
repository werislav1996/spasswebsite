# FEHLDRUCK · Handgriffe im Schiessstand

[Erste Abnahme mit Kontrollpunkt](previews/umbau/index.html) · [Fünf Spielaufnahmen](previews/umbau/technik/index.html) · [Waffen und Werkstatt](WAFFEN.md)

## Was im Bild passiert

Mit **I** prüft Martin die geladene Waffe. Mit **U** dreht er sie in 256 ms vor die Kamera. Die Beschriftung folgt dem Modell. Beim Bestätigen greift er an die gewählten Teile und führt die Waffe zurück. Im Paar bleiben die beiden Optiken montiert, das Absehen erlischt. Zum Nachladen sinkt eine Waffe ab, damit die freie Hand am anderen Magazin oder an der Trommel arbeiten kann.

| Modell | Bewegung und sichtbarer Zustand |
| --- | --- |
| MP5 | Beim taktischen Wechsel hält die Hand für einen Moment beide Magazine. Bei leerer Waffe zieht sie zuerst den Spannhebel zurück und löst ihn nach dem Einsetzen. |
| Mini-Uzi | Der schlanke Magazinkörper gleitet direkt aus dem Griff. Der obere Schieber läuft beim Schuss zurück. |
| SG 550 | Der lange Vorderschaft bleibt abgestützt. Der Blick auf das Magazin zeigt die verbleibenden Patronen. Der Wahlhebel hat drei Stellungen. |
| AKM | Beim Herausnehmen und Einsetzen schwenkt das gebogene Magazin um die vordere Kante. Nach dem Leerwechsel folgt die Hand dem Verschluss. |
| Barrett M82 | Der Lauf mit der Mündungsbremse bewegt sich getrennt vom Verschluss. Beim Abstützen schwenken die beiden Füsse aus. Beim Prüfen greift die Hand an den Optikturm. |
| Granatwerfer | Der Hebel entriegelt den Kipplauf. Die Hülse verlässt das offene Ende. Martin schiebt die neue Wurfpatrone ein und schliesst den Lauf. |
| Raketenwerfer | Der Schulterpuffer liegt neben dem Kopf. Zum Laden senkt Martin das Rohr, öffnet die hintere Luke, führt den Ladekörper ein und schliesst die Luke. |
| Distanz-Taser | Mit dem Abschuss erlischt die Ladeanzeige. Die freie Hand zieht die leere Doppelkartusche vorn ab und setzt die nächste ein. |
| Korrex 9 | Der Schlitten trägt das kleine Reflexvisier mit. Die Hand schraubt den Dämpfer auf und ab. Die Doppel-Korrex zeigt je ein eigenes Magazin pro Hand. |
| Kleingedrucktes | Kurzer Schlittenhub und Blick auf den herausgezogenen Magazinboden. Der Hebel schaltet zwischen Einzel- und Doppelschuss. |
| Setzer .44 | Der Daumen spannt den Hahn. Zum Laden schwenkt die Trommel heraus. Der Auswerfer hebt die leeren Hülsen an, der Schnelllader füllt die freien Kammern. |
| Lettern 36 | Das Gehäuse steigt bei längeren Salven an. Nach dem letzten Schuss greift die Hand beim Laden an den Spannhebel. Die Kurier-Variante hat einen fest eingebauten Dämpfer. |
| Spalte 5 | Ein seitlicher Rückstoss und ein kurzer Ruck beim Einrasten begleiten den Wechsel. Beim Prüfen klappt das Visier auf. |
| Randnotiz | Nach dem Schuss hebt, zieht und schliesst die rechte Hand den Kammerstängel. Die Variante Prisma 7 hat eine eigene Optik und ein eigenes Absehen. |
| Falke | Die Wurfarme federn aus. Martin zieht die Sehne zurück und legt den Bolzen auf. Beim Spindelumbau drehen sich zusätzlich die Rollen. |
| Walze 12 | Der Vorderschaft bewegt sich mit der Stützhand. Bei leerer Waffe geht die erste Patrone ins offene Fenster, die folgenden einzeln in die Röhre. |
| Schlussstrich | Der Daumen entriegelt beide Läufe. Die verbrauchten Hülsen stehen beim Öffnen weiter heraus. Nur freie Plätze erhalten frische Patronen. |
| Dauerauftrag | Der Gurt zittert bei der Zuführung. Zum Laden öffnet Martin den Deckel, tauscht den Kasten und legt den Gurt auf. |
| Nachtrag | Bügel, Verschluss und Hahn laufen beim Repetieren zusammen. Jede Patrone passiert einzeln die seitliche Ladeklappe. |
| Blinddruck | Das Rad dreht die nächste Farbkapsel vor den Lauf. Der Träger schwenkt zum Nachfüllen aus. Der Farbkranz zeigt die belegten Plätze. |
| Locher | Die Nase federt ein. Martin zieht die Nagelschiene heraus, setzt sie wieder ein und bedient das Druckventil. |
| Schlagzeile | Der Querhieb zieht die Klaue seitlich durchs Bild. Beim schweren Schlag holt Martin über Kopf aus und fängt die Stange nach dem Kontakt ab. |
| Leuchtfeuer | Der Hahn schlägt vor. Der kurze Lauf kippt ab und die Hand führt eine einzelne Signalpatrone ein. |
| Nietwerk | Der Setzstempel fährt zurück und führt den nächsten Bolzen vor. Bei leerem Magazin spannt die Hand den Stempel neu. |
| Deckblatt | Links hält die Hand den gepolsterten Schildgriff. Beim Schuss öffnet sich die Deckung kurz. Zum Magazinwechsel sinkt die Platte weiter ab. |
| Windstoss | Beim gezielten Schuss verschwindet die weiche Kugel aus der Führung. Der Druckschieber fährt zurück, der Zeiger schlägt aus. Beim breiten Impuls bleibt die Düse frei. Die Kartusche wird herausgedreht. |
| Kurzschluss | Die kurze Spitze fährt zum Kontakt aus. Ladeanzeige, auswechselbarer Zellblock und bei normalen Blitzeinstellungen der Lichtbogen zeigen den Zustand. |

## Wo die Bewegungen entstehen

- [arms-models.js](arms-models.js) baut in `firearm` beide Handversionen auf. [arms-ausgabe.js](arms-ausgabe.js) ergänzt die acht neuen Modelle in `darstellung`, `lang`, `schwer`, `granul`, `rohr` und `taser`. [arms-atelier.js](arms-atelier.js) und [arms-sonder.js](arms-sonder.js) enthalten die bisherigen Werkzeuge und Sondermodelle.
- [arms.js](arms.js) verwendet in `benchModel` und `createArms` dieselben Bauteile. `mount` verbindet Sichtlinie, Lauf und Handhaltung. `recoil` steuert den sichtbaren Impuls, `retain` und `exchange` die beiden Magazine. Die Ärmel schliessen an die Handgelenke aus [arms-mesh.js](arms-mesh.js) an. Bei Missionshandlungen übernimmt `act` in [arms-actions.js](arms-actions.js) die freien Hände.
- [arms-haltung.js](arms-haltung.js) setzt in `seitenlage` die Vorschau und in `anker` die Linienziele. `ladespur` ordnet die simulierte Ladezeit der rechten oder linken Waffe zu. `ausgabePose` bewegt die Beschläge, danach folgt `ausgabeHands` ihren Griffpunkten. Die entsprechenden Funktionen der bisherigen Baureihen heissen `workPose` und `workHands` in [arms-work.js](arms-work.js) sowie `toolPose` und `toolHands` in [arms-sonder.js](arms-sonder.js).
- [arms-optik.js](arms-optik.js) erzeugt in `railsOn` die Befestigungen und schaltet sie in `einrichten` um. `glas` zeichnet den roten Punkt oder den Holo-Ring direkt in die sichtbare Scheibe. `fernblick` blendet beim Durchsehen das Okular ein. Die Weltkamera nutzt `blickfeld` in [blick.js](blick.js). [arms-punkte.js](arms-punkte.js) liefert mit `laserOffset` und `suppressorLength` auch die Abstände für `laserRay` und die Reichweite der Mündung in [weapons.js](weapons.js).

## Nachspielen

Die folgenden Aufrufe laufen aus `fehldruck/` mit Playwright und Chrome. Die GPU-Option ist für das Windows-System mit D3D11 vorgesehen. Ohne diese Option verwenden die Tests SwiftShader.

```sh
python -B tests/zeitlupe.py --gpu
python -B tests/mechanikbild.py --gpu
python -B tests/handgriffe.py --gpu --format desktop
python -B tests/handgriffe.py --gpu --format hoch
python -B tests/handgriffe.py --gpu --format quer
python -B tests/handgriffe.py --gpu --film PFAD_ZU_FFMPEG
```

[zeitlupe.py](tests/zeitlupe.py) prüft unter anderem Auswurf, Tonbeginn, Magazinübergaben und Unterbrechungen. [mechanikbild.py](tests/mechanikbild.py) vergleicht die gezeichneten Modelle, beide Hände, Montagepunkte und Sichtlinien. Mit `--bilder ORDNER` schreibt es zusätzliche Bildtafeln.

[handgriffe.py](tests/handgriffe.py) startet im Browser den Schiessstand. Die Teststeuerung führt pro Bild sechs reguläre Schritte zu je 1/120 Sekunde aus. Beim Umbau steht die Welt still. Die fünf stummen WebM-Dateien zeigen insgesamt 55,75 Sekunden bei 20 Bildern pro Sekunde. Die Aufnahme nutzt 928 × 522 Pixel. Hochformat mit 390 × 844 und Querformat mit 844 × 390 sind emulierte Browserfenster mit Touch-Unterstützung. Das Skript misst die CPU-Zeit für die Spielschritte und das Anstossen des Renderns. Die GPU-Laufzeit, das Auslesen der Bilder und die Kodierung sind darin nicht als vollständige Bildzeit erfasst. Ein physisches Mobilgerät und ein echter Controller wurden mit diesen Skripten nicht geprüft.

Die Messung im lokalen Chrome mit D3D11 ergab für die fünf Durchläufe ohne Aufnahme die folgenden Spannweiten. Die Startbilder sind ausgenommen. Weil auch andere Prozesse den Rechner nutzen, sind die Zahlen als Orientierung zu lesen.

| Bildformat | Median je Szene | 95. Perzentil je Szene |
| --- | --- | --- |
| Desktop · 928 × 522 | 7,6–9,7 ms | 11,1–13,3 ms |
| Emuliertes Hochformat · 390 × 844 | 7,0–9,1 ms | 9,8–13,0 ms |
| Emuliertes Querformat · 844 × 390 | 6,3–7,2 ms | 7,8–10,7 ms |
