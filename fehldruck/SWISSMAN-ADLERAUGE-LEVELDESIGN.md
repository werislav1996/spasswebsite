# 08 Adlerauge · Sonnrain und Werksbahn

Die interne Kennung bleibt `swiss13`. Das nächste Kapitel ist Réduit mit der Kennung `swiss08`. Die Bild- und Messreihen weiter unten dokumentieren den früheren Stand auf Basis von `a550161c706fd8f183865c44d24324eeb6b47d14`.

## #01 · Bedienung am Pult

Am Pult hinter der Sichtschutzwand in der mittleren Beobachtungsbucht mit **F**, **A** oder **Drohne** einsteigen. Einen Gegner zu Fuss, einen Heli oder ein Panzerfahrzeug 0,35 Sekunden im Visier halten und bei Freigabe feuern. Die Blickbewegung steuert den ganzen Anflug. Auf bewegten Zielen den Kurs bis zum Kontakt korrigieren.

| Aktion | Maus und Tastatur | Standardcontroller | Touch |
| --- | --- | --- | --- |
| Station vor dem Start wechseln | B | RB | Wechsel |
| Start | Linke Maustaste | RT | Feuer |
| Nach dem Loslassen einmalig beschleunigen | Erneut links klicken | RT erneut drücken | Boost |
| Schwenken und lenken | Maus | Rechter Stick | Wischen |
| Optik mit 3× verwenden | Rechte Maustaste | LT | Lupe |
| Abbrechen und zurück zum Gewehr | F | A | Zurück |

Der Boost erhöht das Tempo auf das 1,8-Fache bei gleicher Reichweite. Jede Kamera besitzt zwei Ladungen. Eine gegen einen Fussgegner gestartete Ladung kann am Einschlag andere ungeschützte Gegner treffen. Gegen ein Fahrzeug zählt nur die bestätigte Hülle. Zug, Techniker und Transporter bleiben geschützt. Der Test `node tests/swiss-adlerauge-predator.mjs` prüft die beiden Fluggeschwindigkeiten, Deckung und Zielschutz im Spielverzeichnis.

### Frühere Bild- und Messreihe

[Freigabe](previews/leveldesign-08/freigabe.jpg) · [Ostportal im Anflug](previews/leveldesign-08/ostportal.jpg) · [Touch](previews/leveldesign-08/touch.jpg) · [Touch im Zoom](previews/leveldesign-08/touch-zoom.jpg) · [Kontakt](previews/leveldesign-08/kontakt.jpg) · [Verfehlt](previews/leveldesign-08/verfehlt.jpg) · [Zurück am Pult](previews/leveldesign-08/zurueck.jpg)

| Korrektur links | Ohne Korrektur | Korrektur rechts |
| --- | --- | --- |
| ![Links gelenkt](previews/leveldesign-08/links.jpg) | ![Gerader Flug](previews/leveldesign-08/kurs.jpg) | ![Rechts gelenkt](previews/leveldesign-08/rechts.jpg) |
| x −20,91 m | x −15,48 m | x −9,95 m |

Die Bilder zeigen denselben Start mit je 212 Spieltakten. Nach 1,77 Sekunden liegen zwischen den seitlichen Flugwegen knapp elf Meter in x-Richtung, bei gleicher Kamerahöhe von 39,05 m. Der normale Geradeausflug gegen das stehende Westfahrzeug dauerte 3,50 Sekunden. Die beiden absichtlichen Fehlschüsse in der separaten Physikprobe endeten nach 3,81 und 4,33 Sekunden. Der Flug endet spätestens nach 5,4 Sekunden. Die Ergebnisanzeige bleibt 0,62 Sekunden stehen. Eine Ladung ist auch bei Abbruch verbraucht.

- `swiss-adlerauge-drohnen.js` führt Eingaben in `schwenken` zusammen. `drohnenBlick` übernimmt Position und Winkel aus dem laufenden Flug. `anflug` begrenzt Drehung und Neigung und prüft jedes Segment mit `aimHit`. Nur die zuerst berührte, weiterhin aktive und ursprünglich bestätigte Fahrzeughülle kann `talAbfangen` auslösen. Züge samt Sicherheitsabstand, Personen, andere Fahrzeuge, Rauch und feste Deckung beenden den Versuch ohne Fahrzeugwirkung.
- `drohnenSchritt` wertet den Abbruch vor dem nächsten Kontakt aus. `drohneZurueck` entfernt Sicht und laufenden Flug zusammen. Die drei aktiven Bahnabschnitte bleiben bedienbar. Mit der gesicherten Bahn endet die Bedienung. `pruefeDrohnen` sperrt die Speicherung bis zur Rückkehr.
- `swiss-adlerauge-anzeige.js` trennt `kamera` und `sinkflug`. Nur die offene Zielmarke steht im Zentrum. Am Kontakt endet das Kamerabild direkt auf der Oberfläche. Der Ergebnisbildschirm verhindert Einblicke ins getroffene Modell. `tastenbild.js` lässt im Flug Zoom und Rückkehr stehen. `bedienung.css` hält die Stationsnummer auch bei gespiegelter Touchbelegung frei.

## #02 bis #04 · Wege und Blickrichtungen

- [Am Materialtor](previews/leveldesign-08/tor.jpg) trennen sich die farbigen Bodenlinien zur Werkzeugausgabe und zum schmaleren [Kabelstollen](previews/leveldesign-08/kabel.jpg). Der Lieferhof schliesst auf 10 m an den 19 m breiten Vorplatz an. An der [markierten Querung](previews/leveldesign-08/querung.jpg) liegt eine gemeinsame Standfläche. Die Stollenwände sind für den Fussweg ausgespart. Das Licht wird erst nach dem Heck des zweiten Transporters grün.
- Die [Westtreppe](previews/leveldesign-08/west.jpg) behält alle Wenden über Verteiler West, Wartungsraum und Westschleuse. Felssockel und Stahlkonsolen tragen die Aussenläufe. Die gegensätzlichen Sichtachsen sind auf die Westseite verteilt. Durch das neue [Südfenster](previews/leveldesign-08/hofblick.jpg) im Gang der Westschleuse sieht man neben der Treppeneinhausung einen Teil des unteren Lieferhofs. Das [offene Westfenster](previews/leveldesign-08/bahn.jpg) behält die geschützte Sicht zur Bahn.
- Im Osten führen die Wartungsfelder und Kabel zur Pumpenzentrale, unter dem Gittersteg weiter zur Kabelkammer und über die Ostschleuse zum [Oststeg](previews/leveldesign-08/steg.jpg). Die offene Kante trägt jetzt ein Konsolentragwerk. Vom Beobachtungspunkt führt der [Weg um die Sichtschutzwand](previews/leveldesign-08/pultweg.jpg) zum Pult. Der Quergang und die separate Wartungsschleuse bleiben der Weg zum [Hallenpodest](previews/leveldesign-08/hallenpodest.jpg) und zum Prüfstand.
- `swiss-adlerauge-karte.js` enthält `sonnrain`, `verbindung` und `anschliessen`. `swiss-plan.js` ruft die Ergänzungen nach `talPlan` auf. Alle 140 bisherigen Kartenpunkte behalten Index, Namen und Koordinaten. Auch die ursprünglichen Schadenskennungen liegen weiter an den alten Weltpositionen. Neu sind zwei Punkte und drei zusätzliche Kanten. Die Karte hat 33 Räume und 125 Verbindungen.
- `swiss-adlerauge-kartebild.js` enthält `hof`, `kabelweg`, `beobachtung` und `sonnrainBild`. `swiss-adlerauge-talbild.js` ergänzt mit `dachseiten` die Werkszufahrten, Tunnelportale, Dachabschlüsse, rückwärtigen Fallrohre und Wasserauslässe. Bahndamm, Viadukt und Wasserlauf bleiben erhalten.

## Prüfungen

| Prüfung | Ergebnis |
| --- | --- |
| Karte und Bewegung | Westaufstieg 200,50 m, Ostaufstieg 211,85 m und Rückweg 151,90 m. 21 Treppenläufe in beiden Richtungen, 18 Sichtachsen, Hofblick, freie und belegte Querung sowie direkter Pultwinkel bestanden. |
| West zuerst, Normal | 281,14 s bis zum Bericht, vier verbrauchte Ladungen. Beide APC und beide Helis abgewehrt. |
| Ost zuerst, Normal | 287,08 s bis zum Bericht, drei verbrauchte Ladungen. Der Transportheli konnte seine Gruppe absetzen. |
| Wiederaufnahme | Pro Route die Abschnitte 2 bis 5 gespeichert, gelesen und mit identischen Folgeeingaben bis zum nächsten Stand oder Bericht fortgesetzt. Weiterleitung nach Réduit und Rückfall auf die vorige Sicherung geprüft. |
| Fluggrenzen | Vier freigegebene Fahrzeuge, entleerte Stationen, Zoom, Gegenlenken, fehlendes Ziel, Rauch, Person, anderes Fahrzeug, Zug, Schaden, Abbruch, Phase, Pause und Gerätewechsel geprüft. Nach der Rückkehr bleiben Ladungsstand und Gewehrzustand erhalten. |
| WebGL | Chrome mit SwiftShader in 1440 × 900 und emulierten 740 × 360, je normal und reduziert. Mausbewegung, rechter Stick eines virtuellen Standardcontrollers, Trennen des Controllers, Fokusverlust, Touch-Wischen, Zoom und Abbruch geprüft. Die separate Bildreihe verwendet 1120 × 630. |

Die langen Läufe sind automatisierte Spielereingaben mit regulären Kampf- und Bewegungsregeln. Die Bildreihe setzt den Spieler separat an die dokumentierten Blickpunkte und hält für ein reproduzierbares Bild nach echten Spieltakten an. Die Browserprobe am Pult läuft mit der Spieluhr. Die kurzen Bildzeitstichproben unter Software-Rendering eignen sich nicht zur Prognose auf echter Mobilhardware. Ein physisches Telefon und ein physischer Controller blieben ungeprüft.

### Wiederholen im Ordner fehldruck

```text
node tests/swiss-adlerauge-karte.mjs
node tests/swiss-adlerauge-drohnen.mjs
node tests/swiss-adlerauge-zug.mjs
node tests/swiss-adlerauge-sniper.mjs
node tests/swiss-adlerauge-barrett.mjs
node tests/swiss-adlerauge-speicher.mjs
node tests/swiss-adlerauge-szenen.mjs ../tmp/level08-wege
python -B -X utf8 tests/swiss-adlerauge-sinkflug.py --rundgang
python -B -X utf8 tests/swiss-adlerauge-pult.py --shots ../tmp/level08-pult --breiten 740,1440 --stufen normal,reduziert --bilder 4 --software
```

Der [ältere Abnahmebericht](SWISSMAN-ADLERAUGE-ABNAHME.md) dokumentiert die früheren Prüfstände und die Integration in die Kampagne.
