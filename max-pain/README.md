# MAX PAIN – Martins Montag

[Spiel starten](index.html) · [Bildnachweis und Prompts](BILDER.md) · [Cover](../assets/thumbnails/max-pain.webp)

Überarbeitung vom 17. Dezember 2026 auf Basis des lokalen Commits `7677bb4`. Alle elf Schauplätze und der bereits spielbare Einschub «Der Albtraum» bleiben in drei Akten erhalten. Das ergibt weiterhin zwölf anwählbare Kapitel und einen Epilog.

## Räume, Türen und Fahrzeuge

Die zwölf Kapitel behalten ihre Reihenfolge und die beiden Fortschrittsschritte pro Schauplatz. Die Grundrisse haben versetzte Zugänge, Seitentrakte und verschieden breite Durchgänge. Die Fallakte zeigt die Namen der Bereiche. Einige führen zu zusätzlichen Spuren, andere bieten Deckung oder Raum zum Erkunden.

- In der Wohnung führen die Pfotenabdrücke vom Fenster weg. Neben der Küche stehen Teds Napf und der gestürzte Stuhl. Hinter der beschädigten Tür liegen Bad, Schlafzimmer und Hausflur. Die rote Feuerschutztür führt zum Keller.
- In der Tiefgarage stehen Parkscheinautomat, Technikbereich, Querfahrbahn und die Rampe nach B1 an getrennten Stellen. Untersuche mit E das Ende des linken Reifenprofils vor dem Wagen. Beide Abdrücke beginnen an den Rädern. In Dianas Parkhaus liegt das Handschuhfach am blauen Wagen auf der gegenüberliegenden Seite von Diana.
- Im Imbiss verbinden die Pendeltüren Küche und Gastraum. Kasse, Kühlraum und Lieferhof liegen in eigenen Bereichen. Die U-Bahn besitzt einen Schalterbereich und ein Fundbüro. Im Hotel stehen das Gästebuch am Empfang und der Koffer im Gästezimmer. Treppe, Balkon und Lift führen auf die Terrasse.
- Garderobe, Tanzfläche, WC und Backstagebereich gliedern den Nachtclub. Ins Parkhaus fährt Querverkehr durch Wandöffnungen. Der zweite Lieferwagen bremst auf dem oberen Deck vor Figuren. Ein seitlicher Durchgang bleibt bei geschlossenem Rolltor frei.
- Der Albtraum verengt sich zwischen gestaffelten Eiswänden. Im Lager führen Wege zwischen Packerei, Verlad und Zollbüro hindurch. Laras Büro hat ein Archiv und einen Konferenzraum. Im Turm steht der Tresor neben dem Dachzugang. In der Zentrale liegen Personalabteilung und Betriebsküche vor dem letzten Doppelflügel.

Die Türrahmen bleiben stehen. Die Flügel schwingen oder fahren seitlich in den Rahmen, Rolltore ziehen ihre Lamellen nach oben. Bei normalen Durchgängen schaltet die Spiellogik den Weg beim Öffnungssignal frei. Die kurze Animation läuft danach weiter. Die Kollisionsprüfung behandelt den Durchgang als Ganzes. Griffe, Lamellen und der Schwenkbereich bleiben dabei frei. Aufzüge verbinden weiterhin feste Haltepunkte. Die beiden ermittelbaren Reifenprofile gehören zu geparkten Fahrzeugen. Vorbeifahrende Fahrzeuge zeichnen keine fortlaufenden Spuren.

## Start und Spielziel

`max-pain/index.html` in einem Browser mit WebGL 2 öffnen. Alternativ im Wurzelordner der Website `python -m http.server 8000 --bind 127.0.0.1` ausführen und [die lokale Spielseite](http://127.0.0.1:8000/max-pain/) öffnen. Alle Laufzeitdateien liegen im Repository. Es gibt keinen Build-Schritt. Der Ton beginnt nach der ersten Benutzeraktion. „Beenden“ führt zum Spielekatalog.

Im ersten Zimmer steht der Kühlschrank schräg links. Untersuche ihn mit E, sieh dir die Pfotenabdrücke beim Fenster an und sprich mit Ted. Eine der beiden letzten Spuren genügt für den Anrufbeantworter. Öffne mit Tab die Fallakte. Auf dem Plan stehen ein Dreieck für Martin, ein roter Ring für das Ziel und blaue Punkte für zusätzliche Spuren. In der Welt sind Ziele weiss, weitere Spuren blau und Geheimnisse gold markiert.

Auf Martins Ermittlungsboard zwei Karten auswählen. Ein falscher Vergleich ist folgenlos. Ein passendes Paar deckt einen Zusammenhang auf, füllt die Zeitreserve und kann einen Weg oder eine Abkürzung öffnen. Die Belege der laufenden Ermittlung bestimmen den Fortschritt. Im Ermittlungsarchiv der Fallakte lassen sich auch Funde früherer Läufe nachlesen. Die Fallakte pausiert die Welt.

| Aktion | Tastatur und Maus | Touch |
| --- | --- | --- |
| Bewegen | WASD, Umschalt zum Sprinten, Alt zum Gehen | Linker Stick, bis an den Rand zum Sprinten |
| Zielen und feuern | Maus und linke Taste, alternativ Pfeile und Eingabe | Rechts wischen, Feuer halten und ziehen |
| Zeitlupe | Rechte Maustaste oder T halten | Zeit halten |
| Shootdodge | Richtung und Leertaste, ohne Richtung nach vorn | Stick und Sprung |
| Bodenposition | Feuer halten zum Liegenbleiben, Bewegung oder Leertaste zum Aufstehen | Feuer und Stick |
| Ducken und Rolle | C, dann Leertaste | Über die Bildschirmtasten ist der Shootdodge verfügbar |
| Waffe und Nachladen | Mausrad, Ziffern für die ersten zehn Waffen, B für alle mitgeführten Waffen, R | Waffe, Akte → Waffen und Laden |
| Optik | X bei Prisma und beiden Präzisionsgewehren | Optik |
| Interaktion und Heilung | E und F für Espresso | Hand und Kreuz |
| Kamera | Q wechselt die Schulter, V zeigt Martin von vorn | Wischen zum Zielen |
| Fallakte und Pause | Tab und Esc | Akte und Pause |

Die vier Schwierigkeitsgrade ändern gegnerische Präzision, Feuerpausen und Schaden. In den Optionen ist die filmische Kamera für den letzten Gegner standardmässig ausgeschaltet. Sie bleibt bei reduzierter Bewegung deaktiviert. Gehen, Zielen mit der Maus, ein neuer Klick oder ein Sprung beenden die Kamerafahrt.

## Waffen und Sonderakten

Die Ausrüstung wächst im Lauf der Geschichte. Die bisherigen zwölf Waffen behalten ihre Kennungen 0 bis 11. Das Arsenal umfasst 26 Profile. Schläger und Rohr prüfen kurze Schläge gegen Körper und Hindernisse. Pistolenpaare und Doppel-MP wechseln die Hand. Die Prisma-MP vergrössert 1,8-fach, das Präzisionsgewehr vierfach und der Halbautomat dreifach. G79 und bisheriger Granatwerfer haben unterschiedliche Magazine. Impulswürfel wirken beim Aufprall, Glutkugeln hinterlassen eine vier Sekunden brennende Zone. Ein leeres Magazin lässt sich mit R oder der Feuertaste nachladen. Bei erschöpften Reserven aller Schusswaffen gibt es Pistolenmunition.

<details>
<summary>Versteckte Belohnungen pro Lauf</summary>

- Drei Geheimnisse schalten Martins Burgerwerfer frei.
- Für Dianas Feierabend die Kamera und ihre Aussage im Parkhaus vergleichen und das Handschuhfach finden.
- Fünf aufgeklärte Zusammenhänge bringen Teds Dosenwerfer.
- Zehn Geheimnisse und acht Vergleiche schalten Die letzte Bestellung frei.

</details>

Die Herausforderungen beginnen in der Wohnung. Der Zeitmodus wird am Ende der Kampagne frei und zählt aktive Zeit inklusive Zeitlupe, ohne Menüs und Comics. Ein gelöster Vergleich öffnet «Doppelter Einsatz» mit einer oder zwei Standardpistolen. Drei verschiedene Geheimnisse im Archiv öffnen «Schwarzer Kaffee». Dort gibt es innerhalb eines Kapitels keine Heilung. Automaten füllen die Zeitreserve.

Ein neuer Lauf oder eine Kapitelwiederholung ersetzt den automatischen Kontrollpunkt. Die drei manuellen Plätze bleiben erhalten. «Kapitel neu starten» setzt die Statistik auf den Kapitelbeginn zurück. Bei gesperrtem oder vollem Browserspeicher bleiben Spielstände nur in der Sitzung.

## Kapitel und Suchanker

| Akt | Kapitel | Schauplatz und spielerische Besonderheit |
| --- | --- | --- |
| I | 01 Die Wohnung | Sichere Spurensuche bei Ted, Wachs, Kühlschrank und Anrufbeantworter. Kellerabgang auch unter Beschuss. |
| I | 02 Die Tiefgarage | Rollender Wagen, flackernde Lampen, Alarm und Hinterhalt am oberen Deck. Der Parkschein liefert einen Ausweg. |
| I | 03 Der letzte Imbiss | Koch, Grill und Kassenbon. Ein Vergleich öffnet den Fluchtweg durch den Hof. |
| I | 04 Die U-Bahn | Einfahrt hinter der Glastür abwarten. Durch den Mittelgang dem Kurier folgen und hinten rechts zur Notbremse aussteigen. |
| II | 05 Hotel Edelweiss | Gästezimmer, Zimmertür, Westbalkon, Treppe und Personalaufzug. Zum Lift passen Schlüsselbrett und Gästebuch. |
| II | 06 Der Nachtclub | Zwei Ebenen, Monitorfunk, Licht und wechselnde Musik. Beim Abhören am Pult bleiben oder den Takt entschlüsseln. |
| II | 07 Dianas Parkhaus | Kamera zwei Weltsekunden im Blick halten und Standbild sichern. Nach dem Dosenfund bleiben zwölf Weltsekunden zur Flucht vor dem Rolltor. Bei geschlossenem Tor seitlich ausweichen. |
| II | 08 Der Albtraum | Spiegel, Wecker und ein Zeitbruch am Schalter. Ted beobachtet den Ausgang. |
| III | 09 Das Lagerhaus | Förderband einschalten und die wandernde rote Fracht mit dem Frachtbrief abgleichen. |
| III | 10 Laras Bürokomplex | Laras Mails prüfen, Lift rufen und nochmals E für die Fahrt zur Konferenzetage. |
| III | 11 Der Turm der Geschäftsleitung | Signatur aus Funk und Protokoll gewinnen. An der Antenne bis zum Ende der Übertragung bleiben. |
| III | 12 Der letzte Bissen | Haupt- und Hilfssicherung kombinieren, die Wachmaschine abschalten oder das Gefecht bestehen. Doppeltür und neun Bilder zur Auflösung. |

### Code und Daten

| Datei und Suchanker | Aufgabe |
| --- | --- |
| `../index.html` · `data-game="max-pain"` | Stabile Karte unter Action & Kampf mit eigenem Cover. |
| `story.js` · `chapters`, `cases`, `interludes`, `recordings` | Drei Akte, Belegtexte, Gesprächspaare, neun zusätzliche Comicbilder und Zuordnung der fünf aufgezeichneten Nachrichten. |
| `maps.js` · `MP_FLOORPLANS`, `build` | In `MP_ARCHITECTURE` verbinden `divide`, `bay` und `terminal` die Durchgänge mit Wandflanken und Stürzen. `profile` leitet das Reifenpaar von der Achse ab. `display` setzt kleine Belege auf Möbel. Neue Kollisionskörper folgen hinter den alten Objekt-IDs. |
| `game.js` · `MP_CLOCKS`, `MP_DIVE`, `diveBlend`, `MP_SWEEP` | Fester Takt von 1/120 s mit Restzeit. Weltfaktor 0,30 in Zeitlupe, 0,235 im Flug und 0,14 bei Sondereffekten. Martins Bewegungs- und Waffenfaktoren betragen 0,72, 0,62 und 0,58. Zielsteuerung bleibt direkt. Projektile prüfen das gesamte Bewegungssegment. |
| `game.js` · `required`, `blocked`, `compare`, `environment`, `MP_TACTICS`, `MP_FLOW` | Missionsbedingungen je Schauplatz, Geräuschsuche, Sicht, Deckung, Türen, Verfolgung, Endgegner einer Begegnung und feste Wachgruppen. |
| `game.js` · `guns`, `melee`, `fire`, `damage`, `impact`, `bullets` | Trefferzonen, Waffen, Geschosse, Flächenwirkung und Objektreaktionen. Grenzen von 128 Partikeln, 48 Einschlägen und sechs Brandstellen. |
| `actors.js` · `hardware`, `MP_RIG` | Eigene Waffenanbauten, Gelenke, Mantelschösse, Rückstoss je Hand, Trefferposen und gemeinsame Übergänge mit der Trefferbox. |
| `view.js` · `kitFor`, `buildWorld`, `MP_SHOULDER`, `draw` | `passage`, `fittings` und `floorMap` zeichnen Türtypen, Treppen, Fahrwege, Bodenbeläge und Details. Instanzen, bewegliche Objekte, Sichtprüfung und Kamerafahrt, Optiken und Geschosse. |
| `main.js` · `insert`, `comic`, `evidenceBoard`, `archive`, `arsenal`, `challenges`, `MP_HUD` | Comicmontagen, Fallakte mit Lageplan, Belegvergleich, Waffenwahl, Sonderakten und Touchsteuerung. |
| `main.js` · `readable`, `persist`, `load` und `game.js` · `snapshot`, `restore` | Gleicher Browser-Schlüssel `nassfutter.maxpain.v1`. Alte Plätze werden beim Laden im Speicher ergänzt. Bei Ständen vor Edition 3 bleiben feste Objekte an den neuen Baupositionen. Blockierte Figuren wechseln auf eine freie Fläche. Für Martin und aktive Gegner prüft die Migration auch, ob diese Fläche vom Eingang aus erreichbar ist. Neue Zustände enthalten `state.edition = 3`, Türstellungen, Spuren, Auslöser, Munition, Schüsse, Feuer und Objektzustände. Partikel, laufender Ton und Schlusskamera starten beim Laden nicht erneut. |
| `sound.js` · `MP_SCORE`, `message`, `chirp`, `shot` | Eigene Klavier- und Streichermusik, Clubwechsel, Funk, Alarm und Waffengeräusche. [Nachrichtendatei](art/messages.js) mit synthetischer deutscher Telefonstimme. Die Windows-Erzeugung über [max-pain-messages.ps1](../tools/max-pain-messages.ps1) benötigt Microsoft Hedda Desktop und Node. Im Spiel genügt Web Audio. |
| `../tools/max-pain-offline.cjs` | Erzeugt `art/offline.js` nach Änderungen an Cast-, Stadt- oder Wandtexturen. Nur der Dateistart benötigt diese Texturkopie. |

### Bezug zum vorhandenen Code

Die Website liefert Three.js r180 aus `assets/cast/three.min.js`. `last-boarding/mobility.js` liefert `boardingStride` für Beschleunigung und Schrittdämpfung. `last-boarding/foley.js` liefert `boardingFoley` für Waffen und Räume. `assets/audio/scene.js` spielt über `TedScene` lokale Ausschnitte aus `assets/audio/clips.js`. Quellen und CC0-Hinweise stehen in [CREDITS.txt](../assets/audio/CREDITS.txt).

Die ursprüngliche Entwicklung berücksichtigte ausserdem die getrennten Bewegungs- und Zielrichtungen in `martin-city/combat.js`, die Stadtansicht in `martin-city/view.js` und `TEDDY_PROJECTILE_PHYSICS` in `callofteddy.html`. Die Segmentprüfung wurde hier um die Höhe erweitert. In Last Boarding dienten `mission.js` und `view.js` als Referenzen für Schleife und Ausrüstung, `sequence.js` für zeitabhängige Szenen, `general.js` für gegliederte Figuren mit Cast-Porträt und `effects96.js` für die Sicht um das Fadenkreuz. Die Flughafenmission und ihre First-Person-Kamera werden nicht gestartet.

Die 3D-Welt ist stilisiert. Kollisionskörper, Mantelbewegungen und Objektimpulse sind vereinfachte Spielphysik. Der Zug fährt hinter einer gesperrten Tür ein und wird beim Halt begehbar. Die Querverkehrsfahrzeuge bremsen vor Figuren. Der zweite Lieferwagen hält an der Ladebucht. Spiegelungen bestehen aus Lichtstreifen, Texturen und Glanzlichtern. Die Bilder und Suchanker zu allen Prompts stehen in [BILDER.md](BILDER.md).

## Verifikation am 17. Dezember 2026

Die Prüfungen liefen lokal unter Windows mit Node 24.15.0 und Chrome über Python und Playwright. Alle Kommandos beziehen sich auf das Wurzelverzeichnis von spasswebsite. Testprofile sind vom persönlichen Browserprofil getrennt.

| Prüfung | Status und Beobachtung |
| --- | --- |
| Architektur · `node tests/max-pain.architecture.cjs` | 36 gerahmte Durchgänge in 14 Ausführungen, 35 erreichbare Bereiche, 25 zugeordnete Objekte und 648 Blickwinkel. Prüft ausserdem Überschneidungen, Fahrwege, vorzeitige Abkürzungen und das Speichern während einer Türbewegung. Ein optionaler JSON-Pfad prüft frühere Stände. Lokal wurden 36 vor dem Umbau erzeugte Zustände der Edition 2 geladen, umgewandelt und nochmals geladen. Die Teststände liegen ausserhalb des Repositorys. |
| M1–M5, M7 · `node tests/max-pain.test.cjs` | Bestanden. Die Steuerungssimulation mit aktiver KI absolvierte alle zwölf Kapitel auf «Kleiner Hunger» mit 69 besiegten Gegnern, 220 Schüssen und 189 Treffern. Sie kennt den Grundriss. Ein eigener Routentest isolierte die Belege und Geheimnisse, indem er die Gegner gezielt ausschaltete. Weitere Fälle prüften Ausgänge mit lebenden Gegnern, das Abbrechen einer Übertragung, Beobachtung, Türen, Aufzüge, Bremsen und Feuerflächen. |
| M1, P2 · Zeit und Kamera | Bestanden. Acht Sprungrichtungen bei 30, 60 und 120 Hz mit Flug- und Bodenfeuer. Vergleich derselben Bewegung mit 15 bis 240 Hz. 1’728 Stichproben an Aussenwänden und 576 im Schlafzimmer, Hotel, Büro und Zug. Der erste Innenraumtest fand bei steilen Winkeln Kollisionen mit Sitz und Wagenwand. Nach der Korrektur entlang der Blickachse bestanden alle Stichproben. Die Rolle endet direkt im Stand. |
| T4, T5 · `node tests/max-pain.migration.cjs` | Bestanden. Das Skript benötigt den Git-Stand `7677bb4` und erzeugt mit dessen Code 36 Teststände aus zwölf Kapiteln und drei Missionsphasen. Geprüft wurden Übernahme, unveränderte Eingabedaten, neuer Speicherstand und erneutes Laden. |
| A1, A4–A6, A8, P1, P3, T1, T2, T4–T7 · `python -X utf8 tests/max-pain.browser.py` | Bestanden für die automatisierten Abläufe. Chrome mit WebGL 2 auf 1120 × 630 und 1366 × 768, emulierter Touchscreen mit 390 × 844 und 844 × 390. Start unter `/spasswebsite/` und als Datei, Steuerung, Pause, Speichern, ungültiger Platz, simuliertes Speicherlimit, Belegvergleich, Comic- und Ermittlungsarchiv, Kamera, Waffenmodelle, Optik und Herausforderungen. Alle elf Übergänge und der Epilog wurden an gezielt vorbereiteten Ausgangspunkten geprüft. |
| A7, T8 · `python -X utf8 tests/catalog-browser.py` | Beim vorangegangenen Ausbau bestanden. Katalog, Suche, Navigation, Speicher und zwölf Layouts im gemeinsam bearbeiteten Checkout. Beim Umbau der Räume blieben Katalog und gemeinsame Bibliotheken unverändert. Der lokale HTTP-Server meldete abgebrochene Verbindungen bei Seitenwechseln. Der Katalogtest endete mit Exitcode 0. |
| A9, D1–D4 · Umfang und Anleitung | Geprüft. Spiel, eigene Tests, Generator, Vorschaubilder, Spielprofil, Figuren- und Asset-Leitfaden. Keine Änderung am Spielekatalog oder an gemeinsam ausgeführten Bibliotheken für diesen Auftrag. |

**T3 · Kurztest.** Bei 1120 × 630 und einer Zeichenfläche von 728 × 409 Pixeln erreichte Chrome im 2,5-Sekunden-Fenster beim Einstieg ins Lagerhaus 49,38 Bilder pro Sekunde. Das zweisekündige Lastfenster im Finale mit neun Gegnern und 128 aktiven Partikeln erreichte 35,82 Bilder pro Sekunde. Zeitgleich liefen lokale Node-Prüfungen. Dies ist eine Stichprobe unter Last. Der automatisierte Browserlauf meldete keine Seiten-, HTTP- oder Konsolenfehler.

**Grenzen.** Nicht geprüft sind eine vollständige menschliche Spielrunde, die komplette Kampagne auf allen vier Schwierigkeitsgraden und in jeder Sonderakte, physische Mobilgeräte, andere Browser, alle Menü- und Abbruchkombinationen, die subjektive Klangwirkung und langfristige Speicherentwicklung. M6 entfällt als eigenständiger Bossmodus. Die benannten Gegner gehören zu endlichen Begegnungen. Es wurde keine Website veröffentlicht.

**Vorschaubilder aus dem Browser.** [Menü](previews/start.jpg) · [Wohnung](previews/chapter-1.jpg) · [Kellertür](previews/keller.jpg) · [Reifenprofil](previews/tread.jpg) · [Dachterrasse](previews/terrace.jpg) · [Sprung](previews/dive.jpg) · [Ermittlungsboard](previews/board.jpg) · [Zug](previews/train.jpg) · [Comic](previews/rain.jpg) · [Touch](previews/landscape.jpg). Mit der Umgebungsvariable `PAIN_SHOTS` schreibt der Browsertest neue Bilder in ein separates Verzeichnis.
