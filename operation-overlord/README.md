# Call of Teddy – Operation Overlord

**6. Juni 1944 – Omaha Beach** · Ein eigenständiges, fiktionalisiertes 3D-Spiel für die Spasswebsite. Martin und General Ted suchen den abgeschnittenen Trupp „Linde“. Ort, Einheit, Einsatzverlauf und Dialoge sind erfunden. Die historische Einordnung steht in [HISTORIE.md](HISTORIE.md).

## Spielen

**Direkt starten** — Im vollständigen Ordner `spasswebsite` die Datei [operation-overlord/index.html](index.html) doppelklicken oder das Spiel über die [Startseite](../index.html) öffnen. „Neue Kampagne“ anklicken, die Schwierigkeit wählen und mit „Kampagne starten“ bestätigen. „Fortsetzen“ wird nach dem ersten gespeicherten Kontrollpunkt aktiv.

**General Ted in 3D** ist im Hauptmenü und als [eigene Vorschau](ted-preview.html) verfügbar. Ziehen dreht Ted, das Mausrad oder der Schieberegler ändert den Zoom. „Vorne“, „Seite“ und „Hinten“ stellen die Ansicht direkt ein. Die Liste enthält zwölf Bewegungen und Haltungen, darunter Schleichen, Winken, Fernglas und Fellpflege. Helm und Sprechen lassen sich einzeln umschalten. „Feldration“ spielt Teds Teil der Schlussszene mit automatischer Helmbewegung. Die Vorschau läuft stumm und verändert keine Spielstände.

Das Spiel braucht JavaScript und WebGL 2. Es läuft ohne Installation, Konto und CDN-Abruf. Ton startet nach einer Benutzeraktion. Die Menümusik lässt sich auch vor dem Spielstart einschalten. Beim Wechsel zwischen direktem Dateistart und Webserver kann der Browser getrennte Spielstände verwenden.

Für die Entwicklung mit den einzelnen JavaScript-Modulen optional im Stammverzeichnis von `spasswebsite` ausführen.

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

[Spiel öffnen](http://127.0.0.1:8000/operation-overlord/) · [Katalog öffnen](http://127.0.0.1:8000/)

### Einsatzbuch und Übungsplatz

- Im **Einsatzbuch** wählst du einen von drei Speicherplätzen. Vor dem Kampagnen- oder Kapitelstart zeigt das Briefing den aktiven Platz und warnt bei einem vorhandenen Stand. Platz 1 verwendet den Speicherstand der ersten Fassung weiter. Die acht Orden gelten für das gesamte Browserprofil am jeweiligen Speicherort.
- Der **Schiessstand** hat drei feste und drei bewegliche Scheiben. Mit E öffnest du den Waffenständer. Dort kannst du auch die vier Geschützmodelle ausprobieren. Eine gewählte Granate ersetzt den Granatentyp und wird mit G geworfen. Der Stand füllt Reserven wieder auf.
- In **Letzter Posten** verteidigst du mit Ted den Hof. Nach jeder überstandenen Welle folgen acht Sekunden Pause, Heilung und Munition. Anzahl und Widerstandskraft der Gegner steigen bis zu einer Obergrenze. Der Rekord bleibt erhalten. Beide Übungsmodi lassen die Kampagnenplätze unangetastet.
- Unter **Einstellungen** lässt sich das Sichtfeld von 55 bis 100 Grad einstellen. Die Auflösung skaliert die Zeichenfläche relativ zur gewählten Qualitätsstufe. Optional sind FPS, Wegführung und reduzierte Bewegung. Unter **Tastenbelegung** wählst du eine Aktion und drückst die neue Taste. Bereits belegte Tasten tauschen ihre Funktion.

### Steuerung

| Eingabe | Wirkung |
| --- | --- |
| WASD, Maus oder Pfeiltasten | Bewegen und umsehen. Bei gesperrtem Mausfang dreht der Rand des Spielfelds die Ansicht weiter. |
| Links, rechts | Feuern, über die Visierung zielen |
| R, 1, 2 | Nachladen oder einen der beiden Plätze wählen |
| Shift, Leertaste, C, X | Sprinten, springen, ducken, hinlegen |
| E | Aktion, Waffe aufnehmen, Geschütz übernehmen oder verlassen |
| G, F | Granate oder Nahkampf |
| E oder Q am Verteiler | Sanitätswagen oder Munitionswagen für den letzten Einsatz |
| Tab, Esc, Enter | Feldkarte und Auftrag, Pause, Film überspringen |

Auf Touchgeräten laufen Bewegung und Blick über getrennte Zeiger. Links den Stick ziehen, rechts wischen. „Tief“ schaltet durch die drei Haltungen. „◎“ und „Sprint“ rasten ein. Auf der Jeep-Fahrt bleibt Martin am Browning, bis Mason hält. Bei umkämpften Zielen zeigt die goldene Raute den nächsten zu sichernden Gegner. Bei aktivierter Wegführung bezeichnet ↳ den nächsten errechneten Richtungswechsel. Die Feldkarte zeichnet den lokalen Weg und die anschliessende Richtung zum Ziel ein. Die Suche deckt bis zu 36 Meter pro Aktualisierung ab. Bewegliche Hindernisse und enge Treppen können neue Umwege erfordern.

## Kampagne

| Kapitel | Spielbare Aufgaben und Ereignisse |
| --- | --- |
| 1 · Der längste Morgen | Im fahrenden Boot umsehen, Gespräch, Wassereinschlag und Absenken der Rampe |
| 2 · Omaha Beach | Vom Deck durch das Wasser zu den Stahlhindernissen, zu Ted, Miller und dem Kieswall |
| 3 · Durch das Feuer | Funker, Nachschub, Pionier, Funkkontakt und Durchgang. Ein fahrender Sherman wird zum Wrack. Baker am Wall kann zusätzlich gerettet werden. |
| 4 · Die Höhen von Omaha | Westhang, Laufgraben, Leitung, Verbindungsgang, Karte, Bunkerbesatzung, Funkposten und Scharte |
| 5 · Haltet die Stellung! | Mindestens 210 Sekunden am Bunker. MG42, fünf Angriffsphasen, Transporter, Gurtlieferung, Funkausfall, Panzer und Entsatz. Nach dem Kampf bleiben MG und Stellung zugänglich. |
| 6 · Die Küstenbatterie | Nebentor, Generator, Munitionsaufzug, zwei Geschütze, Flugabwehr und Freigabe der Strasse |
| 7 · Hinter den Linien | Auf den Jeep steigen, Browning M2 bedienen, den Verfolger abwehren, die Strassensperre durchbrechen und Sainte-Luce erreichen |
| 8 · Das französische Dorf | Trupp Linde in der Bäckerei befreien, Leitung wiederherstellen, Kirchturm ersteigen, Familie begleiten, Offizier treffen |
| 9 · Die Brücke | 165 Sekunden den Brückenkopf halten. M1919, Fenster, Dachboden, einstürzende Deckung, Feldtelefon, Evakuierungswagen und Überquerung |
| 10 · Im Schutz der Nacht | Lichtkegel umgehen, Mast abschalten, Bahnhof und Wagen untersuchen, Gefangene befreien, Funksender bergen und Abholung organisieren. Hinlegen schützt vor dem Suchscheinwerfer. Schüsse alarmieren Patrouillen. |
| 11 · Unter Strom | Gewitter an der Mühle, Kabelrollen und Pumpenhaus, Stromverteilung, fünf Angriffe während der 135 Sekunden langen Funkübertragung und Rückfahrt. In einem Radius von 23 Metern um die Antenne bleiben. |
| 12 · Der letzte Widerstand | Zufahrt der Shermans sichern, Scheune, Zielmeldung zum Panzer IV, Tor und Innenhof. Abschluss auf der Mauer mit der Feldration und Auswertung |

Am MG beginnen die Phasen nach 0, 42, 88, 135 und 177 Sekunden. Beim Ausfall des Funkgeräts mit E absteigen und die Leitung rechts vom MG reparieren. Danach an der Kiste links das Signal für die Artillerie geben. Die Panzerung widersteht gewöhnlichen MG-Treffern. Die Verteidigung wartet bei ausstehenden Aufgaben. Die Flak-Welle beginnt erst beim Bemannen. Drei Abschüsse verkürzen die Sequenz. Die alliierten Jäger übernehmen spätestens nach 96 Sekunden. An der Brücke muss der Evakuierungswagen nach dem Funkspruch freigegeben werden.

### Entscheidungen und Begleiter

Wer Baker am Kieswall rettet, erhält am Güterwagen Hilfe. Der Sanitätswagen bringt am Landgut drei zusätzliche Soldaten und volle Gesundheit, der Munitionswagen eine Bazooka und zusätzliche Granaten. Bei der Schlusssequenz zählen die Rettungen sowie Alarm und Stromverteilung. „Alle am Tisch“ erfordert Baker, die Familie und die Rettung am Bahnhof. Ansonsten entscheidet die gerettete Familie in Verbindung mit Alarmstatus und Hilfe über „Ein Licht im Dorf“ oder „Die letzte Wache“.

Ted kann Martin bei weniger als 27 Gesundheit aus der Gefahrenzone ziehen, wenn er in Reichweite ist und selbst einsatzbereit bleibt. Danach vergehen mindestens 75 Sekunden bis zur nächsten Hilfe. Evans unterstützt ausgefallene Kameraden. Gegner wechseln Deckung, versuchen seitliche Wege und können Granaten werfen. Ein Hinweis kündigt den Wurf an.

### Bewaffnung

- US-Infanterie hat M1 Garand mit ausgeworfenem Laderahmen und Ping, Thompson M1A1, M1 Carbine, BAR M1918A2, Springfield M1903, Colt M1911A1, Bazooka M1A1 und Mk 2.
- Die deutschen Modelle umfassen Karabiner 98k, MP 40, MG 34, MG 42, Gewehr 43, Walther P38, Panzerschreck und Stielhandgranate.
- An den Stellungen stehen MG 42, 2-cm-Flak 38 und Browning M1919A4. Das M2 fährt auf dem Jeep. Die Waffenübersicht zeigt alle 19 Modelle einschliesslich beider Granaten. Beute ersetzt die aktive Waffe oder ändert den Granatentyp.

## Dateien und Suchanker

Alle Pfade der Tabelle sind relativ zu diesem Verzeichnis.

| Dateien | Zuständigkeit und Suchanker |
| --- | --- |
| `index.html`, `style.css` | Menü, Spielfeld, Dialog, HUD, Touchflächen, responsive Anordnung und reduzierte Bewegung |
| `game.js` | `boot`, `step`, `loop`, `g.restore`, `g.retry`. Ein zentraler Simulationsschritt und eine Darstellung pro Bild |
| `media.js`, `local-entry.js`, `game.local.js` | Ressourcen für Stimmen und Martins Porträt. Der lokale Einstieg bündelt sie zusammen mit dem Spielcode für den Dateistart. |
| `campaign.js` | `chapters`, `mounts`, `person`, `ground`, `read`, `store`. Ziele, Geländeprofil und persistente Daten |
| `missions.js` | `newStory`, `enter`, `next`, `save`, `nearby`, `movies`, `movie`, `boat`, `land`, `defence`, `planes`, `drive`, `tick` |
| `terrain.js` | `skyAndWater`, `surface`, `physics`, `ray`, `sight`. Wasser- und Wolken-Shader, Boden, räumlich aufgeteilte Kollisionskörper und Sichtprüfung |
| `world.js` | `world`, `start`, `bunker`, `tunnel`, `house`, `stairs`, `load`, `unload`. Instanzgruppen, Beschriftungen, zerstörbare Teile und abschnittsweise aufgebaute Grafik |
| `navigation.js`, `squad.js` | `navigation`, `populate`, `orders`, `plan`, `vault`, `cover`, `choose`, `shoot`, `walk`. Lokales A*, Rollenziele, Sichtlinien und individuelle Bewegung |
| `cast.js` | `uniform`, `root.animate`. Wählt Teds Modell aus und animiert die menschlichen Figuren, Martins Feldration und die Ausrüstung der Soldaten |
| `ted-model.js` | `generalTed`, `headRig`, `helmet`, `kit`, `legs`, `tailMesh`, `root.animate`. Eigenes Katzenskelett, Fell, Gesicht, Ausrüstung und Bewegungen. Statische Geometrie wird je Gelenk und Material zusammengefasst. |
| `ted-preview.html`, `ted-preview.css`, `ted-preview.js`, `ted-preview.local.js` | `preview` erzeugt ein Exemplar von `generalTed` mit eigener Kamera und Beleuchtung. Der Dateistart lädt die gebündelte Fassung. |
| `mouse.js`, `controls.js` | `TeddyMouseController`, `controls`, `look`, `action`, `tick`. Tastatur, Mausfang, Ersatzmodus und Mehrfingerbedienung |
| `weapons.js` | `weapons`, `combat`, `reload`, `swap`, `fire`, `blast`, `grenade`. Magazine, Hitze, Reichweiten, Durchschlagsregeln und Treffer |
| `weapon-models.js` | `weaponModel`, `build`, `mechanisms`, `stance`, `animateHands`, `disposeWeaponModels`. Getrennte Sicht- und Weltmodelle mit gemeinsamem Geometriecache |
| `vehicle-models.js` | `vehicleModel`, `boat`, `ship`, `armour`, `truck`, `jeep`, `aircraft`, `battery`. Neun Modelle mit beweglichen Teilen und Distanzstufen |
| `renderer.js` | `renderer`, `camera`, `mountShape`, `atmosphere`, `draw`, `inspectWeapon`. Welt, Sichtmodell, Kamera, Vorschau und Grafikeinstellungen |
| `effects.js` | `effects`, `smoke`, `burst`, `line`, `impact`. Begrenzte Pools für Rauch, Feuer, Hülsen, Einschlagspuren und Leuchtspuren |
| `audio.js`, `cues.js`, `voices.mp3` | `sound`, `speak`, `shot`, `ping`, `spatial`. Eigene Musik und Effekte, 112 Dialogausschnitte mit Zeitangaben. Lokal synthetisierte deutsche Windows-Stimmen Karsten und Stefan. Keine Aufnahmen der abgebildeten Personen. |
| `operations.js` | `deploy`, `sortieTick`, `prepareDrill`, `drillTick`, `equip`, `plateHit`, `awards`, `ending`. Zusatzeinsätze, Übungsmodi, Auszeichnungen und Schlussvarianten |
| `fieldbook.js`, `flyover.js` | `fieldbook`, `keyName`, `briefing`, `flyover`. Speicherplatzwahl, Übungsplatz, Tasten, Einsatzskizzen und Flugzeugformation im Menü |
| `weather.js` | `weather`, `landing`. Gewitter, Suchscheinwerfer, Tageslicht, Feuerschein sowie Gischt und Einschläge während der Landung |
| `hud.js`, `map.js` | `hud`, `panel`, `pause`, `arsenal`, `fieldMap`, `finish`. Kartenprojektion aus Spielgeometrie, Einstellungen, Untertitel und Auswertung |
| `BlackOpsOne.ttf`, `BlackOpsOne-OFL.txt` | Lokal ausgelieferte Schablonenschrift Black Ops One und mitgelieferte SIL Open Font License |
| `README.md`, `HISTORIE.md` | Technik, Bedienung, Testumfang, Fiktion und Quellen |
| `previews/*.jpg` | 19 Chrome-Aufnahmen. Die Dateinamen und Aufnahmezustände stehen im Browsertest. |

### Integration und Wiederverwendung

- Die Katalogkarte in `../index.html` verweist auf diesen Ordner. Das mit Teds Porträt generierte Motiv liegt in der Studio-Fassung unter `../assets/studio/operation-overlord-menu.webp`. Die responsive Karte verwendet `../assets/thumbnails/operation-overlord.webp` und `../assets/thumbnails/720/operation-overlord.webp`. Das Serienlogo kommt aus `../assets/studio/call-of-teddy.webp`. Die Studio-Gestaltung und die Varianten der Katalogbilder wurden parallel im selben Checkout geändert.
- Das lokale `../assets/cast/three.min.js` ist Three.js r180. Martins Kopf verwendet `martin.webp`. Teds Foto `ted.webp` dient als visuelle Vorlage und Seitensymbol. Sein Gesicht und seine vier Pfoten entstehen im Spiel und in der Vorschau aus 3D-Geometrie. Die Hände entstehen zusammen mit den Waffen in 3D.
- Aus `../last-boarding/` werden `mobility.js` mit `boardingStride`, `feedback.js` mit `boardingSpread` und `boardingFeedback` sowie `foley.js` mit `boardingFoley` direkt geladen. `../assets/audio/clips.js` liefert vorhandene kurze Geräusche. Herkunft und Rechte stehen in `../assets/audio/CREDITS.txt`.
- `TeddyMouseController` wurde aus `../callofteddy.html` isoliert. Das alte Spiel zeichnet per 2D-Canvas. Sein Waffenbild und seine flache Trefferprüfung eignen sich nicht zum direkten Einhängen in die Three.js-Szene. Magazin, Nachladen, Wechsel und Zielhilfe folgen dem dortigen Zustandsmodell mit dreidimensionaler Sichtprüfung.
- Die Gelenk- und Instanztechnik aus `general.js`, A* aus `navigation.js`, die getrennte Sichtszene aus `view.js` und die Kamera- und Missionsmuster aus `mission.js` wurden für die neuen Figuren und die längere Karte angepasst. Die flughafenspezifischen Regler in `airport-ai.js`, `action.js`, `squad.js`, `sequence.js`, `setpieces.js`, `production.js`, `effects96.js` und `soundtrack.js` dienen als Referenz. Die Mission lädt weder deren Flughafeninhalt noch die dortige Musik.

### Laufzeit und Spielstand

Ted erhält ein Startfeld, Bewegungsziel, Wegpunkte, Blickrichtung, Haltungs- und Waffenstatus. Auf Boot und Jeep sind seine Koordinaten an den jeweiligen Transport gebunden. Zu Fuss verfolgt er seine Aufträge und wählt Deckung oder Gegner. `walk` erhöht die Schrittphase mit der zurückgelegten Strecke. Teds Navigation prüft 1,06 m Höhe und 0,235 m Radius. Vor einem Sprung über niedrige Hindernisse prüft `vault` den Bogen und den Landeplatz. `eye` passt die Sichtlinie an seine Haltung an. In der Schlussszene sitzt Ted auf der Mauer, legt den Helm seitlich ab, schnuppert an Martins Dose und legt die Ohren an. Die Kamera liest Figurenpositionen für Filmfahrten. Das Gelände ist in Metern entlang der negativen Z-Achse aufgebaut. Die Kapitelkennungen 0–9 bleiben gültig. Die Reihenfolge in `campaign.js` ist 0–8, 10, 11, 9. An den Übergängen zu den zusätzlichen Gebieten und zurück versetzt `deploy` den Trupp an den nächsten Einsatzort. Übungen finden in einem separaten Bereich der Karte statt.

Die Einstellungen liegen unter `overlord.opts`. Der erste Platz liegt unter `overlord.campaign.v1`, die weiteren haben die Endungen `.2` und `.3`. `overlord.slot` wählt den aktiven Platz. `overlord.record` und `overlord.awards` speichern Rekord und Orden. Gespeichert werden unter anderem Ziel, Kapitel, Zeiten, Spieler, Munition, Ted, Trupp, Gegner, Rettungen, Fahrzeuge, Geschütze, Beute, Schäden und ausgelöste Ereignisse. Beim Erreichen eines Ziels sowie an wichtigen Verteidigungsphasen wird gespeichert. Ein neuer Kampagnen- oder Kapitelstart überschreibt den aktiven Platz. Bei blockiertem Webspeicher bleibt der Kontrollpunkt während der Sitzung verfügbar. Effekte und Audio werden neu aufgebaut.

## Direktstart aktualisieren

Bei `file://` blockiert Chrome ES-Modulimporte und den Abruf der Sprachdatei über `fetch`. Deshalb lädt `index.html` von der Festplatte die mitgelieferte `game.local.js` mit eingebetteten Stimmen und Martins Porträt. Die 3D-Vorschau lädt bei Dateistart `ted-preview.local.js`. Über HTTP und HTTPS laden die Seiten `game.js` bzw. `ted-preview.js` als Module.

Die beiden Befehle im Stammverzeichnis mit Node.js und npm ausführen. Nach Änderungen am gemeinsamen Katzenmodell beide Dateien neu erzeugen und mit den Quellen einchecken.

```powershell
npx.cmd --yes esbuild@0.25.5 operation-overlord/local-entry.js --bundle --format=iife --target=es2020 --loader:.mp3=binary --loader:.webp=dataurl --minify --charset=utf8 --outfile=operation-overlord/game.local.js
npx.cmd --yes esbuild@0.25.5 operation-overlord/ted-preview.js --bundle --format=iife --target=es2020 --charset=utf8 --minify --outfile=operation-overlord/ted-preview.local.js
```

## Abnahme

```powershell
python tests/operation-overlord.browser.py
```

Der Test benötigt Python, Playwright und lokal installiertes Chrome. Er öffnet den Katalog per `file://` und prüft über echte Menüeingaben den Kampagnenstart, die Sprachausgabe und das Fortsetzen nach dem Neuladen. Für die Modulversion startet er seinen eigenen HTTP-Server auf der Loopback-Adresse und beendet ihn wieder. Mit `$env:OVERLORD_SHOTS='operation-overlord/previews'` legt er auch die Aufnahmen ab. `../tests/operation-overlord-route.js` steuert die beschleunigte Kampagne. Die Test-Schnittstelle wird nur für localhost bzw. 127.0.0.1 mit dem Parameter `?test` freigeschaltet.

- `../tests/operation-overlord-v2.js` testet Ausrüstung, Scheibentreffer, Wellenwechsel, Alarm, zwei Entscheidungen mit Folgewirkung, drei Schlussvarianten, Rettung, Fassaden- und Kettenschaden. Die Prüfung beendet Wellen gezielt durch simulierte Treffer. Sie belegt keine natürlich gespielte Überlebensdauer.
- Die Browserprüfung verwendet echte Menü-, Tastatur-, Maus- und Touchereignisse sowie gezielte Simulationsschritte. Sie prüft Dialogdaten, natürliches und übersprungenes Intro, Deckung, Haltungen, Sprung, Waffenwechsel, Zielen, Nachladen, Granate, Pause, Karte, Tod und Wiederholung. Beim achten Garand-Schuss beobachtet sie zusätzlich den Start des Ping-Oszillators im Web-Audio-Kontext.
- Der Browsertest öffnet die 3D-Vorschau per Dateistart und HTTP, wechselt Ansichten und Haltungen und prüft die Bedienelemente in beiden Bildschirmausrichtungen. Im Spiel prüft er vier Pfoten, zwei Ohren, Kiefer- und Schwanzbewegung, das Winken, einen Sprung über ein eigens gesetztes Hindernis sowie Helm und Kopfhaltung beim Essen.
- Bei angehaltener Uhr wird Teds vollständiger Figurenzustand vor und nach drei Drehungen verglichen. Anschliessend bewegt sich Martin rückwärts und beobachtet Ted 30 simulierte Sekunden. Der Test verlangt Vorwärtsbewegung, Winken und Hilfe am Verwundeten.
- Die MG-Prüfung umfasst Ein- und Ausstieg, erneute Übernahme, beide Schwenkgrenzen, Überhitzung, Abkühlung, Nachladen, Lieferung, Tod und Fortsetzen nach einem echten Seitenneuladen. Die separate Route erledigt Funkreparatur, Unterstützungsanforderung, Flak, Jeep, Eskortierung, Brücke und Finale.
- Die Route startet auf Rekrut mit festem Zufallsstartwert, berechnet Wege, setzt Blick und Bewegungseingaben, bedient Waffen und Interaktionen und überspringt Filme. Sie läuft mit normaler Kollision und nutzt die vorgesehenen Ortswechsel zwischen den Kapiteln. Für einige der **separaten** Bildschirmaufnahmen werden Kapitel, Blickpunkt und Ereignis explizit vorbereitet.

### Bekannte Grenzen

Die Steuerung ist auf ein Arcadespiel ausgelegt. Treffer, Fahrzeugpanzerung, Rolle der Begleiter, Heilung, Hitze und Entfernungen sind vereinfacht. Die menschlichen Figuren teilen sich Skelett und Bewegungsabläufe. Ted hat ein eigenes Skelett. Bewegliche Arme, Gesten und die Abfolge der Aufnahmen ersetzen keine vollständige Gesichts- oder Bewegungsaufnahme. Teile von Gebäuden und Deckungen haben vorbereitete Schadenszustände. Der grösste Teil der Tragwerke bleibt statisch. Wasserreflexe und Rauch entstehen mit Shadern und Sprites. Teds Gesicht ist stilisiert. Ohren, Lider, Augen und Kiefer bewegen sich unabhängig. Die Mundbewegung folgt dem Sprachpegel, ohne einzelne Laute zu erkennen. Das Menü kombiniert die Illustration mit einer 3D-Flugzeugformation. Die Einsatzkarten sind schematische Zeichnungen des fiktiven Wegs.

Die Pfadsuche arbeitet auf dem Höhenprofil mit einem lokalen Suchfenster. Bei dicht belegten Türen können sich Figuren überlagern oder neu ansetzen. Verkürzte Kampagnentests liefern keine belastbare Spieldauer für Menschen. Die mobile Prüfung verwendet Chrome-Emulation. Reale iOS- und Android-Geräte, Safari, Firefox, ein kompletter Lauf auf jedem Schwierigkeitsgrad, Langzeit-Speicherverbrauch und eine Veröffentlichung wurden nicht verifiziert.

## Prüfergebnis vom 17. Dezember 2026

Geprüft wurde der lokale Arbeitsstand in `spasswebsite` mit Chrome über Playwright. Der zuletzt abgeglichene Git-Stand von `main` und `origin/main` war `6a55414`. Die Arbeitskopie enthielt zusätzlich parallele Änderungen am Studiodesign. Die Ergebnisse beziehen sich auf die gemeinsam vorliegenden Dateien.

| Prüfung | Ergebnis |
| --- | --- |
| Chrome, direkter Dateistart | Kataloglink, Menüpunkte, Musikschalter, Kampagnenstart, Sprachwiedergabe, Intro überspringen, Karte und „Fortsetzen“ in Kapitel 02 nach dem Neuladen bestanden |
| Chrome, Desktop 1280 × 720 | Menü, Kapitelwahl, Ausrüstung, Einstellungen, Intro, Eingaben, Deckung, Waffen, Ted, Karte, Tod und Wiederaufnahme bestanden |
| Ton | 112 Zeitfenster aus der dekodierten MP3 liegen innerhalb der Datei und enthalten Signal. Dialogstart und Garand-Ping wurden mit Web Audio beobachtet. Keine vollständige Hörabnahme. |
| Geschütze | Schwenkgrenzen, Wiedereinstieg, Überhitzung, Kühlung, Nachladen, Nachschub, Kontrollpunkt und Wiederholung am MG bestanden. Die Route hat MG42, Flak, Jeep-M2 und M1919 benutzt. |
| Erweiterungen | Drei Plätze nach Seitenneuladen, Umbelegung, FOV, Auflösung, FPS, 19 Modelle, fünf simulierte Wellenwechsel, zwei Versorgungswege, drei Schlussvarianten und Ted-Rettung geprüft |
| Kampagnenroute 960 × 540 | Alle zwölf Kapitel bis „Auftrag erfüllt“. 64 Zielzustände, drei Flugzeuge, keine Wiederholung. Funk, Unterstützung, Evakuierung, Familienrettung, Güterwagen und Sanitätswagen abgeschlossen. |
| Spieluhr der automatischen Route | Rund 25 Minuten einschliesslich der Zeitgutschrift übersprungener Filme. Das Ziel von 45–60 Minuten bei menschlichem Spiel bleibt unbestätigt. |
| Mobile Chrome-Emulation | Querformat 844 × 390, Hochformat 390 × 844, Ziel- und Feuertaste, Ducken, gleichzeitige Touchbewegung und Blick, Pause bestanden |
| Katalog | Eine sichtbare Karte, geladenes responsives Bild, Klick zum Spiel und Rückweg zu `index.html#spiele` geprüft |
| Regression | 56 von 56 vorhandenen Node-Tests `tests/last-boarding*.test.cjs` bestanden. Syntax der neuen JS-Module und des Routentests geprüft. |

### Aufnahmen

[Menü](previews/01-menue.jpg) · [Anfahrt](previews/02-anfahrt.jpg) · [Rampe](previews/03-rampe.jpg) · [MG42](previews/04-mg42.jpg) · [Laufgraben](previews/04b-laufgraben.jpg) · [Küstenbatterie](previews/05-batterie.jpg) · [Flak](previews/06-flak.jpg) · [Jeep](previews/07-jeep.jpg) · [Dorf](previews/08-dorf.jpg) · [Kirchturm](previews/08b-kirchturm.jpg) · [Brücke](previews/09-bruecke.jpg) · [Landgut](previews/10-landgut.jpg) · [Feldration](previews/11-feldration.jpg) · [Touchsteuerung](previews/12-mobil.jpg) · [Nacht](previews/13-nacht.jpg) · [Gewitter](previews/14-gewitter.jpg) · [Schiessstand](previews/15-schiessstand.jpg) · [Letzter Posten](previews/16-posten.jpg) · [General Ted in 3D](previews/17-general-ted.jpg)


In einer zusätzlichen Prüfung bei 1600 × 900 renderte Chrome die MG-Stellung in allen vier Qualitätsstufen ohne gemeldeten WebGL-Fehler. Hoch und Ultra nutzten die Schattenkarte. Der separat gestartete Schlussfilm erreichte auch ohne Überspringen die Missionsauswertung.
