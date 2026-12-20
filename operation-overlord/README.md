# Call of Teddy – Operation Overlord

**6. Juni 1944 – Omaha Beach** · Ein eigenständiges, fiktionalisiertes 3D-Spiel für die Spasswebsite. Martin und General Ted suchen den abgeschnittenen Trupp „Linde“. Ort, Einheit, Einsatzverlauf und Dialoge sind erfunden. Die historische Einordnung steht in [HISTORIE.md](HISTORIE.md).

## Vom Westtor zum Landgut · Kapitel 6–12

[Spielablauf, Testläufe und Bildraten](INLAND.md) · [24 Aufnahmen](previews/inland/)

| Auf der Strasse nach Sainte-Luce | Nachts am Güterbahnhof |
| --- | --- |
| ![Verfolger hinter dem Nachschubwagen](previews/inland/06-heck.jpg) | ![Der Suchscheinwerfer streift den Bahndamm](previews/inland/15-bahndamm.jpg) |

Zum direkten Einstieg unter **Missionsakten** die **Küstenbatterie** auswählen. Wähle im Einsatzbuch vorher einen freien Platz, wenn du eine laufende Kampagne behalten möchtest. Am Westtor kannst du den Riegel öffnen oder das Tor sprengen. Sichere dann den Raum für Cole. Am Generator siehst du an der Kontrolllampe und am Schwungrad, wann der Antrieb steht. Die Namensanzeige verrät, wer gerade arbeitet. Bei einem Ausfall kann ein Kamerad übernehmen.

## The Longest Morning · 18. Dezember 2026

[Prüfbericht und Vorher-Nachher-Vergleich](MORNING.md) · [Aufnahmen und Bildserien](previews/morning/)

![Kreuzfeuer bei der Landung](previews/morning/04-kreuzfeuer.jpg)

**Erste Deckung**. Verlasse die Rampe, laufe nach links oder rechts und ducke dich direkt hinter einer der beiden Sandsackreihen. Links führt der Weg durch einen tiefen Trichter zu einem ausgebrannten Lastwagen. Rechts kannst du hinter Beton und anschliessend in einer Mulde nachladen. Die Stahligel halten nur dort Kugeln auf, wo Stahl im Weg ist.

**Vormarsch**. Schau nach den Feuerstössen in den Scharten über deiner Strandhälfte. Ziele auf die Schützen und nutze die Pausen zum Vorrücken. Auch deine Kameraden können die beiden MGs ausschalten. Der Trupp rückt in Etappen vor. Am Kieswall nimmt Martin bei Bedarf Munition oder Verbandsmaterial auf. Evans versorgt die Verwundeten. Die Entscheidung, Baker zu helfen, bleibt bei dir.

**Aufstieg**. Sichere den Zugang vor dem Draht. Sobald Cole den Kontakt hergestellt und der Trupp die Sperre geöffnet hat, geh durch die Mitte in den Laufgraben. Im Bunker liegt die Karte westlich des Gangs. Von der Scharte daneben kannst du auf den Strand zurückblicken. Das MG auf der gegenüberliegenden Seite deckt den Hohlweg im Hinterland.

## Spielen

**Direkt starten** — Im vollständigen Ordner `spasswebsite` die Datei [operation-overlord/index.html](index.html) doppelklicken oder das Spiel über die [Startseite](../index.html) öffnen. „Neue Kampagne“ anklicken, die Schwierigkeit wählen und mit „Kampagne starten“ bestätigen. „Fortsetzen“ wird nach dem ersten gespeicherten Kontrollpunkt aktiv.

**General Ted in 3D** ist im Hauptmenü und als [eigene Vorschau](ted-preview.html) verfügbar. Ziehen dreht Ted, das Mausrad oder der Schieberegler ändert den Zoom. „Vorne“, „Seite“ und „Hinten“ stellen die Ansicht direkt ein. Die Liste enthält zwölf Bewegungen und Haltungen, darunter Schleichen, Winken, Fernglas und Fellpflege. Helm und Sprechen lassen sich einzeln umschalten. „Feldration“ spielt Teds Teil der Schlussszene mit automatischer Helmbewegung. Die Vorschau läuft stumm und verändert keine Spielstände.

Das Spiel braucht JavaScript und WebGL 2. Es läuft ohne Installation, Konto und CDN-Abruf. Ton startet nach einer Benutzeraktion. Die Menümusik lässt sich auch vor dem Spielstart einschalten. Beim Wechsel zwischen direktem Dateistart und Webserver kann der Browser getrennte Spielstände verwenden.

Für die Entwicklung mit den einzelnen JavaScript-Modulen optional im Stammverzeichnis von `spasswebsite` ausführen.

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

[Spiel öffnen](http://127.0.0.1:8000/operation-overlord/) · [Katalog öffnen](http://127.0.0.1:8000/)

### Missionsakten und Tagebuch

Die **Missionsakten** führen durch alle zwölf Kapitel. Jedes Briefing enthält eine Einsatzskizze, eine Aufnahme aus der Spielwelt und einen Hinweis für den ersten Auftrag. In der fortlaufenden Kampagne gehen die Kapitel direkt ineinander über. Die Karte im Menü zeigt einen schematischen Anmarsch auf Omaha Beach. Sie dient der Orientierung in der erfundenen Geschichte.

**Martins Tagebuch** ist im Menü und auf der Feldkarte verfügbar. Es enthält die besuchten Kapitel des Spielstands. Rettungen, Nachschub, der Evakuierungswagen und die Entscheidung am Verteiler ergänzen einzelne Einträge. Die Brücke schliesst den Vormarsch von der Küste ab. Danach folgen die drei bestehenden Einsätze am Bahnhof, an der Mühle und am Landgut.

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
| Q bei einer Wegwahl | Feldkarte und Zielmarke wechseln. E bestätigt am gewählten Ort. |
| E oder Q am Verteiler | Sanitätswagen oder Munitionswagen für den letzten Einsatz |
| Tab, Esc, Enter | Feldkarte und Auftrag, Pause, Film überspringen |

Auf Touchgeräten steuerst du links mit dem Stick und blickst mit einem Wischen rechts umher. Bei 90 % Auslenkung nach vorne beginnt der Sprint. Unter 81 %, beim Zielen und Feuern oder in tiefer Haltung endet er. Der Stick hat eine Totzone von 15 %. Tippe die Soldatensilhouette zum Ducken oder Aufstehen an. Halte sie 400 ms zum Hinlegen oder zum Aufstehen aus der Bauchlage. Das Fadenkreuz schaltet den Zielanschlag um. Die Faust führt einen Nahkampfangriff aus. Bei einer verfügbaren Aktion ersetzt das passende Symbol die Faust. Die Gabelung zeigt eine Wegwahl an. Am Geschütz bleiben Feuer, Visierung, Nachladen, Ausstieg, Pause und Karte. Im Jeep steigt Martin erst nach der Fahrt aus.

Bei aktivierter Wegführung bezeichnet ↳ den nächsten errechneten Richtungswechsel. Die Feldkarte zeichnet den lokalen Weg und die anschliessende Richtung zum Ziel ein. Die Suche deckt bis zu 36 Meter pro Aktualisierung ab. Während des Zielens und unter Beschuss verschwinden zusätzliche Richtungsmarker.

## Wegwahl im Feld

Die goldene Raute und **ZIEL** auf der Feldkarte zeigen den gewählten Weg. **WAHL** markiert die Alternative. Mit Q kannst du bis zur Aktion vor Ort beliebig oft umplanen. Erst E schliesst den Auftrag ab. Auf dem Touchscreen erscheinen dafür die Gabelung und der Aktionsknopf.

| Einsatz | Erster Weg | Zweiter Weg |
| --- | --- | --- |
| Die Höhen von Omaha | Sichere den Funkposten. Owen bekommt einen zusätzlichen MG-Gurt für die Verteidigung. | Am westlichen Feldsender kannst du sofort Kontakt aufnehmen. Die verbleibende Besatzung ist gewarnt und du verzichtest auf den Gurt. |
| Die Küstenbatterie | Nimm das westliche Geschütz. Der Trupp arbeitet unter Gegenfeuer am östlichen. | Sabotiere den östlichen Geschützstand und decke die Pioniere auf der Westseite. |
| Im Schutz der Nacht | Schleiche am Lichtkegel vorbei zum Westmast. Dort kannst du den Strom leise abstellen. | Der Ostverteiler liegt ausserhalb des Lichtkegels. Ein Kurzschluss schaltet das Licht ab und alarmiert die Patrouillen. |

Die gewählte Lösung bleibt im Kontrollpunkt und in Martins Tagebuch erhalten. Die spätere Entscheidung am Deich funktioniert weiterhin direkt mit E oder Q.

## Kampagne

| Kapitel | Spielbare Aufgaben und Ereignisse |
| --- | --- |
| 1 · Der längste Morgen | 68 Sekunden Überfahrt mit freiem Blick, Einschlag am Nachbarboot und mechanischer Rampe. Überspringen ist jederzeit möglich. |
| 2 · Omaha Beach | Zwei Deckungswege, vier MG-Scharten, gestaffelte Infanterie, Feuerunterstützung und gemeinsamer Vormarsch zum Kieswall |
| 3 · Durch das Feuer | Evans hilft, Cole funkt, Baker oder ein anderer Kamerad schneidet den Draht. Baker zu verbinden ist freiwillig. |
| 4 · Die Höhen von Omaha | Hang, Laufgraben, Verbindungsgang, Karte und Funkposten. Wahl zwischen Räumung und Ersatzsender |
| 5 · Haltet die Stellung! | Das MG 42 übernehmen, den Transporter aufhalten und an beiden Zugängen gegenhalten. Der Trupp versorgt das MG und ruft Unterstützung. |
| 6 · Die Küstenbatterie | Öffne oder sprenge das Tor, schütze die Arbeiten an Generator und Aufzug und teile die beiden Geschütze mit dem Trupp auf. Verteidige drei Lastwagen mit der Flak. |
| 7 · Hinter den Linien | Schütze den Wagen auf 408 Metern Landstrasse. Halte mit dem M2 zwei Verfolger auf und achte auf die Schützen hinter den Hecken. |
| 8 · Das französische Dorf | Befreie Linde, decke den Funker und suche vom Kirchturm aus die Brücke. Bleib bei der Familie und sichere die Gasse, wenn sie in Deckung geht. |
| 9 · Die Brücke | Halte den Brückenkopf über vier Angriffe. Unterdrücke das MG am Nordufer, damit der Evakuierungswagen das Südufer erreicht. Folge den Pionieren. |
| 10 · Im Schutz der Nacht | Beobachte Lichtkegel und Blickrichtung der Patrouillen. Decke den Trupp am Güterwagen, stelle das Signal auf Halt und sichere die Abholung. |
| 11 · Unter Strom | Sichere die Arbeiten an Mühle und Leitung, entscheide über den Nachschub und verteidige die Antenne gegen fünf Angriffe. Feinde am Mast unterbrechen die Übertragung. |
| 12 · Der letzte Widerstand | Sichere den Obstgarten und die Scheune. Markiere den Panzer für die Shermans oder triff ihn mit der Bazooka. Decke den Trupp am Hoftor und erobere den Innenhof. Danach folgen Feldration und Auswertung. |

### Verteidigung und Übergänge

Die fünf Angriffe beginnen nach der vollständigen Übernahme des MG 42. Auf die Aufklärung folgen der Transporter und ein Angriff aus mehreren Richtungen. Im vierten Abschnitt wird die Stellung beschädigt. Cole stellt die Funkverbindung wieder her, Owen bringt nach den ersten drei Gurten einen letzten Gurt. Beim Schlussangriff mit Panzerunterstützung gibt der Trupp das Leuchtsignal. Ein Sherman und sechs Soldaten lösen den Trupp ab. Bleibt Martin am Geschütz, kann er alle fünf Phasen ohne Botengang verteidigen. Beim Absteigen übernimmt Owen, sobald er die Stellung erreicht hat. Ausrichtung, Gurte und Wärme bleiben am Geschütz.

Jede Phase erfasst die tatsächlich eingetroffenen Gruppen, die verbleibenden Angreifer und den Stand der Unterstützung. Übrig gebliebene Angreifer ziehen sich nach Ablauf ihrer Angriffsfrist zurück. Vier Sekunden Ruhe trennen die Phasen. Ein beim Update bereits laufender alter Gegenangriff behält seine Funk- und Signalaufträge samt automatischer Hilfe.

An der Brücke brechen Mauer und Dach im Verlauf der Kämpfe ein. Im dritten Abschnitt kann Martin am M1919 bleiben. Cole oder ein einsatzbereiter Kamerad geht ans Feldtelefon. Wer absteigt, kann den Anruf selbst übernehmen. `s.bridgeCall` meldet die Freigabe. Der Fahrer hält unter dem Feuer des MGs am Nordufer an. Erst die tatsächliche Ankunft am Südufer setzt `s.flags.evacSafe` und ermöglicht den Kampf um die Nachhut. Ältere Stände mit fehlendem Wagen oder festgefahrener Überfahrt haben eine eigene Wiederanlaufhilfe.

Die Flak beginnt erst nach der Übernahme. Die Jäger treffen nach 34 Sekunden oder beim dritten Abschuss ein. Mindestens ein Lastwagen muss durchkommen. Je nach Zahl der geretteten Wagen hat der Begleitlaster auf der anschliessenden Fahrt 124, 148 oder 172 Trefferpunkte. Nach der Schranke gibt es einen zusätzlichen Kontrollpunkt, wenn Martin mehr als 35 Gesundheit und der Wagen noch mehr als die Hälfte seines Schutzes haben.

### Entscheidungen und Begleiter

Baker erinnert sich am Güterwagen an seine Rettung und hilft, die Gefangenen herauszuholen. Cole meldet sich vom Funkgerät und verlegt die Leitung am Fluss. Owen bringt Gurte und springt am MG ein, wenn Martin absteigt. Der Sanitätswagen bringt am Landgut drei zusätzliche Soldaten und volle Gesundheit, der Munitionswagen eine Bazooka und zusätzliche Granaten. Bei der Schlusssequenz zählen die Rettungen sowie Alarm und Stromverteilung. „Alle am Tisch“ erfordert Baker, die Familie und die Rettung am Bahnhof. Ansonsten entscheidet die gerettete Familie in Verbindung mit Alarmstatus und Hilfe über „Ein Licht im Dorf“ oder „Die letzte Wache“.

Ted kann Martin bei weniger als 27 Gesundheit aus der Gefahrenzone ziehen, wenn er in Reichweite ist und selbst einsatzbereit bleibt. Danach vergehen mindestens 75 Sekunden bis zur nächsten Hilfe. Evans unterstützt ausgefallene Kameraden. Gegner wechseln Deckung, versuchen seitliche Wege und können Granaten werfen. Ein Hinweis kündigt den Wurf an.

### Bewaffnung

Die [Waffenprüfung](WAFFENPRUEFUNG.md) dokumentiert Handkontakt, Schuss, Nachladen und Ton für alle 19 Modelle sowie die gemessenen Bildzeiten und die Grenzen der Prüfungen.

- US-Infanterie hat M1 Garand mit ausgeworfenem Laderahmen und Ping, Thompson M1A1, M1 Carbine, BAR M1918A2, Springfield M1903, Colt M1911A1, Bazooka M1A1 und Mk 2.
- Die deutschen Modelle umfassen Karabiner 98k, MP 40, MG 34, MG 42, Gewehr 43, Walther P38, Panzerschreck und Stielhandgranate.
- An den Stellungen stehen MG 42, 2-cm-Flak 38 und Browning M1919A4. Das M2 fährt auf dem Jeep. Die Waffenübersicht zeigt alle 19 Modelle einschliesslich beider Granaten. Im Spiel reagieren Hände und Waffe auf Sprint, Zielanschlag und Nachladen. Rauch und ausgeworfene Hülsen begleiten die Schüsse. Nahe Explosionen dämpfen den Umgebungston kurz. Beute ersetzt die aktive Waffe oder ändert den Granatentyp.

## Dateien und Suchanker

Alle Pfade der Tabelle sind relativ zu diesem Verzeichnis.

| Dateien | Zuständigkeit und Suchanker |
| --- | --- |
| `index.html`, `style.css` | Menü, Spielfeld, Dialog, HUD, Touchflächen, responsive Anordnung und reduzierte Bewegung |
| `game.js` | `boot`, `step`, `loop`, `g.restore`, `g.retry`. Ein zentraler Simulationsschritt und eine Darstellung pro Bild |
| `media.js`, `local-entry.js`, `game.local.js` | Ressourcen für Stimmen und Martins Porträt. Der lokale Einstieg bündelt sie zusammen mit dem Spielcode für den Dateistart. |
| `campaign.js` | `chapters`, `mounts`, `person`, `ground`, `read`, `store`. Ziele, Geländeprofil und persistente Daten |
| `beach.js`, `coast.js` | `defenders`, `dormant`, `beachOrders`, `assign`, `landingTick`, `approaches`, `beachRelief`. Höhenprofil, Feuerstellungen, Aktivierung, Arbeitsaufträge und Gefechtsziele |
| `mount-frame.js`, `field-lod.js` | `mountFrame`, `stationFrame`, `fieldLOD`. Gemeinsame Drehpunkte, Visier, Mündung und animierte Fernmodelle |
| `field-materials.js`, `uniform-fabric.js`, `vehicle-paint.js` | Wiederverwendbare Oberflächen für Terrain, Gebäude, Soldaten und Fahrzeuge |
| `touch.js` | `touchControls`, `choiceLabel`. Zeiger, zeitbasierte Gesten, kontextabhängige Symbole und Sprint |
| `missions.js` | `newStory`, `enter`, `next`, `save`, `nearby`, `movies`, `movie`, `boat`, `land`, `mount`, `tick`. Aufträge, Filme, Übergänge und Speichern |
| `inland.js` | `prepareField`, `fieldTarget`, `fieldTick`, `finishField`. Trupparbeiten, Gefahren, Beobachtung, Familie und Panzerziel |
| `convoy.js` | `convoyController`, `planes`, `drive`, `convoyStatus`. Tiefflieger, Nachschub, Verfolgung, Kontrollpunkt und Zustandsanzeige |
| `night.js` | `illuminated`, `nightWatch`, `workParty`, `transmit`. Gemeinsamer Lichtkegel mit `weather.js`, Sicht und Alarm, Ersatzleute, Verteidigung des Funkhofs |
| `landmarks.js` | `landmarks`. Ortsmerkmale und bewegliche Baugruppen. `world.js` lädt die Abschnitte und wendet den Spielstand auf die Darstellung an. |
| `crossing.js`, `staging.js` | `deckOrders`, `patrol`, `stage`, `exchanges`. Wege auf dem bewegten Deck, Gespräche, Begleitfahrzeug, Ereignisse je Ziel und musikalische Spannung |
| `defence.js` | `beginDefence`, `defenceController`, `defenceTask`, `defenceStatus`, `defence`, `wave`, `assist`, `crossing`, `endDefence`. Gemeinsame Steuerung von Bunker und Brücke |
| `terrain.js` | `skyAndWater`, `surface`, `physics`, `ray`, `sight`. Wasser- und Wolken-Shader, Boden, räumlich aufgeteilte Kollisionskörper und Sichtprüfung |
| `world.js` | `world`, `start`, `bunker`, `tunnel`, `house`, `stairs`, `load`, `unload`. Instanzgruppen, Beschriftungen, zerstörbare Teile und abschnittsweise aufgebaute Grafik |
| `navigation.js`, `squad.js` | `navigation`, `populate`, `orders`, `plan`, `vault`, `cover`, `choose`, `shoot`, `walk`. Lokales A*, Rollenziele, Sichtlinien und individuelle Bewegung |
| `cast.js` | `uniform`, `root.animate`. Wählt Teds Modell aus und animiert die menschlichen Figuren, Martins Feldration und die Ausrüstung der Soldaten |
| `ted-model.js` | `generalTed`, `headRig`, `helmet`, `kit`, `legs`, `tailMesh`, `root.animate`. Eigenes Katzenskelett, Fell, Gesicht, Ausrüstung und Bewegungen. Statische Geometrie wird je Gelenk und Material zusammengefasst. |
| `ted-preview.html`, `ted-preview.css`, `ted-preview.js`, `ted-preview.local.js` | `preview` erzeugt ein Exemplar von `generalTed` mit eigener Kamera und Beleuchtung. Der Dateistart lädt die gebündelte Fassung. |
| `mouse.js`, `controls.js` | `TeddyMouseController`, `controls`, `look`, `action`, `tick`. Tastatur, Mausfang, Ersatzmodus und Mehrfingerbedienung |
| `timing.js` | Gemeinsame Kontaktzeiten für die Bewegung der Waffenteile und die Ladegeräusche je Bauart |
| `weapons.js` | `weapons`, `combat`, `reload`, `swap`, `fire`, `blast`, `grenade`. Lademechanik, Kontaktgeräusche, Magazine, Hitze, Reichweiten, Durchschlagsregeln und Treffer |
| `weapon-models.js` | `weaponModel`, `build`, `mechanisms`, `stance`, `animateHands`, `disposeWeaponModels`. Getrennte Sicht- und Weltmodelle mit gemeinsamem Geometriecache |
| `vehicle-models.js` | `vehicleModel`, `boat`, `ship`, `armour`, `truck`, `jeep`, `aircraft`, `battery`. Neun Modelle mit beweglichen Teilen und Distanzstufen |
| `renderer.js` | `renderer`, `camera`, `mountShape`, `atmosphere`, `draw`, `inspectWeapon`. Welt, Sichtmodell, Kamera, Vorschau und Grafikeinstellungen |
| `effects.js` | `effects`, `smoke`, `burst`, `line`, `impact`. Begrenzte Pools für Rauch, Feuer, Hülsen, Einschlagspuren und Leuchtspuren |
| `audio.js`, `cues.js`, `voices.mp3`, `dialogue.js`, `squad.mp3` | `sound`, `speak`, `shot`, `ping`, `spatial`. Eigene Musik und Effekte. Die beiden bisherigen Audiodateien enthalten 112 und 42 Dialogausschnitte. Zusätzliche Zeilen ohne passenden Clip stehen als Untertitel im Spiel. Für die Rollen werden zwei lokal synthetisierte deutsche Windows-Stimmen (Karsten und Stefan) mit unterschiedlichem Sprechtempo und Klang verwendet. |
| `dossier.js`, `stills/*.jpg` | `files`, `dossier`, `journal`, `operationsMap`. Animierte Lagekarte, Missionsakten und Tagebuch. Zwölf Kapitelbilder und ein Schlussbild aus der eigenen Spielwelt ohne HUD. |
| `operations.js` | `deploy`, `sortieTick`, `prepareDrill`, `drillTick`, `equip`, `plateHit`, `awards`, `ending`. Zusatzeinsätze, Übungsmodi, Auszeichnungen und Schlussvarianten |
| `fieldbook.js`, `flyover.js` | `fieldbook`, `keyName`, `briefing`, `flyover`. Speicherplatzwahl, Übungsplatz, Tasten, Einsatzskizzen und Flugzeugformation im Menü |
| `weather.js` | `weather`, `landing`. Gewitter, Suchscheinwerfer, Tageslicht, Feuerschein sowie Gischt und Einschläge während der Landung |
| `hud.js`, `map.js` | `hud`, `panel`, `pause`, `arsenal`, `fieldMap`, `finish`. Kartenprojektion aus Spielgeometrie, Einstellungen, Untertitel und Auswertung |
| `BlackOpsOne.ttf`, `BlackOpsOne-OFL.txt` | Lokal ausgelieferte Schablonenschrift Black Ops One und mitgelieferte SIL Open Font License |
| `README.md`, `MORNING.md`, `INLAND.md`, `HISTORIE.md` | Technik, Bedienung, Testumfang, Fiktion und Quellen |
| `previews/*.jpg` | Die bisherigen Aufnahmen bleiben zum Vergleich erhalten. Neue Aufnahmen liegen unter [morning](previews/morning/) und [inland](previews/inland/). Beide Prüfberichte nennen die Aufnahmeskripte. |

### Integration und Wiederverwendung

- Die Katalogkarte in `../index.html` verweist auf diesen Ordner. Das mit Teds Porträt generierte Motiv liegt in der Studio-Fassung unter `../assets/studio/operation-overlord-menu.webp`. Die responsive Karte verwendet `../assets/thumbnails/operation-overlord.webp` und `../assets/thumbnails/720/operation-overlord.webp`. Das Serienlogo kommt aus `../assets/studio/call-of-teddy.webp`.
- Das lokale `../assets/cast/three.min.js` ist Three.js r180. Martins Kopf verwendet `martin.webp`. Teds Foto `ted.webp` dient als visuelle Vorlage und Seitensymbol. Sein Gesicht und seine vier Pfoten entstehen im Spiel und in der Vorschau aus 3D-Geometrie. Die Hände entstehen zusammen mit den Waffen in 3D.
- Aus `../last-boarding/` werden `mobility.js` mit `boardingStride`, `feedback.js` mit `boardingSpread` und `boardingFeedback` sowie `foley.js` mit `boardingFoley` direkt geladen. `../assets/audio/clips.js` liefert vorhandene kurze Geräusche. Herkunft und Rechte stehen in `../assets/audio/CREDITS.txt`.
- `TeddyMouseController` wurde aus `../callofteddy.html` isoliert. Das alte Spiel zeichnet per 2D-Canvas. Sein Waffenbild und seine flache Trefferprüfung eignen sich nicht zum direkten Einhängen in die Three.js-Szene. Magazin, Nachladen, Wechsel und Zielhilfe folgen dem dortigen Zustandsmodell mit dreidimensionaler Sichtprüfung.
- Die Gelenk- und Instanztechnik aus `general.js`, A* aus `navigation.js`, die getrennte Sichtszene aus `view.js` und die Kamera- und Missionsmuster aus `mission.js` wurden für die neuen Figuren und die längere Karte angepasst. Die flughafenspezifischen Regler in `airport-ai.js`, `action.js`, `squad.js`, `sequence.js`, `setpieces.js`, `production.js`, `effects96.js` und `soundtrack.js` dienen als Referenz. Die Mission lädt weder deren Flughafeninhalt noch die dortige Musik.

### Laufzeit und Spielstand

Ted erhält ein Startfeld, Bewegungsziel, Wegpunkte, Blickrichtung, Haltungs- und Waffenstatus. Auf dem Boot plant Ted seine Wege im lokalen Deckkoordinatensystem um die Kameraden und Martin herum. Seine Position folgt dem Boot und seinem eigenen Weg. Im Jeep hat er einen Sitzplatz. Zu Fuss wechselt er zwischen Vorauslaufen, Warten, Rückkehr, Deckung und Hilfe. Martins Blickrichtung versetzt ihn dabei nicht. `walk` erhöht die Schrittphase mit der zurückgelegten Strecke. Teds Navigation prüft 1,06 m Höhe und 0,235 m Radius. Vor einem Sprung über niedrige Hindernisse prüft `vault` den Bogen und den Landeplatz. `eye` passt die Sichtlinie an seine Haltung an. In der Schlussszene sitzt Ted auf der Mauer, legt den Helm seitlich ab, schnuppert an Martins Dose und legt die Ohren an. Die Kamera liest Figurenpositionen für Filmfahrten. Das Gelände ist in Metern entlang der negativen Z-Achse aufgebaut. Die Kapitelkennungen 0–9 bleiben gültig. Die Reihenfolge in `campaign.js` ist 0–8, 10, 11, 9. An den Übergängen zu den zusätzlichen Gebieten und zurück versetzt `deploy` den Trupp an den nächsten Einsatzort. Übungen finden in einem separaten Bereich der Karte statt.

Die Einstellungen liegen unter `overlord.opts`. Der erste Platz liegt unter `overlord.campaign.v1`, die weiteren haben die Endungen `.2` und `.3`. `overlord.slot` wählt den aktiven Platz. `overlord.record` und `overlord.awards` speichern Rekord und Orden. Gespeichert werden unter anderem Ziel, Kapitel, Zeiten, Spieler, Munition, Ted, Trupp, Gegner, Rettungen, Fahrzeuge, Geschütze, Beute, Schäden und ausgelöste Ereignisse. Beim Erreichen eines Ziels sowie an wichtigen Verteidigungsphasen wird gespeichert. Ein neuer Kampagnen- oder Kapitelstart überschreibt den aktiven Platz. Bei blockiertem Webspeicher bleibt der Kontrollpunkt während der Sitzung verfügbar. Effekte und Audio werden neu aufgebaut.

Die Speicherkennung bleibt bei Version 1. `migrateStory` erkennt einen alten Stand am fehlenden `beach`-Objekt. Weggefallene Ziele werden in den Kapiteln vor dem Aufstieg am Boot, in der ersten Deckung oder am Kieswall fortgesetzt. Das laufende Strandgefecht wird dabei neu besetzt. Ausrüstung, Entscheidungen, Rettungen, Statistik und besuchte Kapitel bleiben erhalten. Ab dem Aufstieg bleiben die Kapitel- und Zielnummern bestehen. Der Übergang in den Graben wird für diese Stände freigegeben. Neue Stände sichern die Stellungsschützen, Hilfsaufträge und Gefechtsbedingungen mit den übrigen Akteuren. `g.restore` legt bei älteren Spielständen das Tagebuch ab dem gespeicherten Kapitel an. Frühere, nicht protokollierte Kapitel werden nicht erfunden. `beginDefence` rekonstruiert fehlende Phasendaten aus dem laufenden Auftrag, den bereits ausgelösten Ereignissen und der verstrichenen Zeit. An der Brücke zählt der Zustand von Durchbruch, Telefon und Wagen, da ältere Stände noch die Phasennummer vom Bunker enthalten können. Neue Stände enthalten in `s.front` die bereits eingesetzten Gruppen, Auftragshilfen und den Stand von Beschuss, Überfahrt oder Entsatz. `s.journal` enthält die besuchten Kapitelkennungen.

Für die späteren Kapitel speichert der Kontrollpunkt auch die Geschützwahl, laufende Arbeiten, den Konvoi, die Überfahrt, den Alarm, die Funkwelle und eine ausstehende Zielmeldung. Wie das Spiel fehlende Angaben älterer Stände behandelt, beschreibt der [Prüfbericht zum Hinterland](INLAND.md#spielstände).

## Direktstart aktualisieren

Bei `file://` blockiert Chrome ES-Modulimporte und den Abruf der Sprachdateien über `fetch`. Deshalb lädt `index.html` von der Festplatte die mitgelieferte `game.local.js` mit eingebetteten Stimmen und Martins Porträt. Die 3D-Vorschau lädt bei Dateistart `ted-preview.local.js`. Über HTTP und HTTPS laden die Seiten `game.js` bzw. `ted-preview.js` als Module.

Die beiden Befehle im Stammverzeichnis mit Node.js und npm ausführen. Nach Änderungen am gemeinsamen Katzenmodell beide Dateien neu erzeugen und mit den Quellen einchecken.

```powershell
npx.cmd --yes esbuild@0.25.5 operation-overlord/local-entry.js --bundle --format=iife --target=es2020 --loader:.mp3=binary --loader:.webp=dataurl --minify --charset=utf8 --outfile=operation-overlord/game.local.js
npx.cmd --yes esbuild@0.25.5 operation-overlord/ted-preview.js --bundle --format=iife --target=es2020 --charset=utf8 --minify --outfile=operation-overlord/ted-preview.local.js
```

## Abnahme

```powershell
python tests/operation-overlord.browser.py
python tests/operation-overlord-pilots.py
python tests/operation-overlord-touch.py
python tests/operation-overlord-input.py
python tests/operation-overlord-performance.py
python tests/operation-overlord-performance.py --inland
node --test tests/operation-overlord*.test.cjs
node --test tests/last-boarding*.test.cjs
```

Die Browserprüfung lädt auch `../tests/operation-overlord-handling.js`. Sie kontrolliert Lade- und Schussfolgen bei simulierten 30, 60 und 120 Hz, ausgelassene Bilder, Abbrüche, Granaten und Blickwechsel. `operation-overlord-input.py` bedient den Übungsplatz über HTTP und `file://` mit Maus, Tastatur und emuliertem Touch. Die Node-Tests prüfen die Handpositionen an bewegten Teilen und die Tonsteuerung.

Die Zusatzprüfungen umfassen acht durchgehende Landungen auf Normal, fünf Touchgrössen mit Mehrfingereingaben sowie die Bildzeiten an der Rampe und an den sieben späteren Kapiteleinstiegen. Details stehen in den Berichten zu [Omaha](MORNING.md) und zum [Hinterland](INLAND.md).

Der Test benötigt Python, Playwright und lokal installiertes Chrome. Er öffnet den Katalog per `file://` und prüft über echte Menüeingaben den Kampagnenstart, die Sprachausgabe und das Fortsetzen nach dem Neuladen. Für die Modulversion startet er seinen eigenen HTTP-Server auf der Loopback-Adresse und beendet ihn wieder. Mit `$env:OVERLORD_SHOTS='test-output/overlord'` legt er auch die Aufnahmen ab. Für wiederholte Tests einen separaten Ausgabeordner verwenden, damit die Vergleichsbilder erhalten bleiben. `../tests/operation-overlord-route.js` steuert die beschleunigte Kampagne. Die Test-Schnittstelle wird nur für localhost bzw. 127.0.0.1 mit dem Parameter `?test` freigeschaltet.

- Die Browserprüfung spielt beide Geschützvarianten auf Normal bis über die Brücke und den Westweg am Bahnhof separat auf Leicht. Sie testet zusätzlich die Auswirkungen von Verlusten im Konvoi, Ersatzleute, die Beobachtung vom Turm, den unterbrochenen Funkspruch und die Darstellung der Gebäude nach erneutem Laden.
- `../tests/operation-overlord-v2.js` testet Ausrüstung, Scheibentreffer, Wellenwechsel, Alarm, zwei Entscheidungen mit Folgewirkung, drei Schlussvarianten, Rettung, Fassaden- und Kettenschaden. Die Prüfung beendet Wellen gezielt durch simulierte Treffer. Sie belegt keine natürlich gespielte Überlebensdauer.
- Die Browserprüfung verwendet echte Menü-, Tastatur-, Maus- und Touchereignisse sowie gezielte Simulationsschritte. Sie prüft Dialogdaten, natürliches und übersprungenes Intro, Deckung, Haltungen, Sprung, Waffenwechsel, Zielen, Nachladen, Granate, Pause, Karte, Tod und Wiederholung. Beim achten Garand-Schuss beobachtet sie zusätzlich den Start des Ping-Oszillators im Web-Audio-Kontext.
- Der Browsertest öffnet die 3D-Vorschau per Dateistart und HTTP, wechselt Ansichten und Haltungen und prüft die Bedienelemente in beiden Bildschirmausrichtungen. Im Spiel prüft er vier Pfoten, zwei Ohren, Kiefer- und Schwanzbewegung, das Winken, einen Sprung über ein eigens gesetztes Hindernis sowie Helm und Kopfhaltung beim Essen.
- Bei angehaltener Uhr wird Teds vollständiger Figurenzustand vor und nach drei Drehungen verglichen. Anschliessend bewegt sich Martin rückwärts und beobachtet Ted 30 simulierte Sekunden. Der Test verlangt Vorwärtsbewegung, Winken und Warten in der ersten Deckung. Die Rettungsprüfung verfolgt Evans separat.
- Die MG-Prüfung umfasst Ein- und Ausstieg, erneute Übernahme, beide Schwenkgrenzen, Überhitzung, Abkühlung, Nachladen, Lieferung, Tod und Fortsetzen nach einem echten Seitenneuladen. Die separate Route prüft Coles Funkverbindung, die automatische Unterstützung, Flak, Jeep, Eskortierung, Brücke und Finale.
- Die Prüfung fährt alle zwölf Kapitel zweimal in der Reihenfolge 0–8, 10, 11, 9 ab, einmal je Wegvariante. Eine getrennte Prüfung wechselt die Auswahl, lädt den Kontrollpunkt und löst bereits abgeschlossene Aktionen erneut aus. Die Route startet auf Leicht mit festem Zufallsstartwert, berechnet Wege, setzt Blick und Bewegungseingaben, bedient Waffen und Interaktionen und überspringt Filme. Sie läuft mit normaler Kollision und nutzt die vorgesehenen Ortswechsel zwischen den Kapiteln. Für einige der **separaten** Bildschirmaufnahmen werden Kapitel, Blickpunkt und Ereignis explizit vorbereitet.

### Bekannte Grenzen

Die Steuerung ist auf ein Arcadespiel ausgelegt. Treffer, Fahrzeugpanzerung, Rolle der Begleiter, Heilung, Hitze und Entfernungen sind vereinfacht. Die menschlichen Figuren teilen sich Skelett und Bewegungsabläufe. Ted hat ein eigenes Skelett. Bewegliche Arme, Gesten und die Abfolge der Aufnahmen ersetzen keine vollständige Gesichts- oder Bewegungsaufnahme. Teile von Gebäuden und Deckungen haben vorbereitete Schadenszustände. Der grösste Teil der Tragwerke bleibt statisch. Wasserreflexe und Rauch entstehen mit Shadern und Sprites. Teds Gesicht ist stilisiert. Ohren, Lider, Augen und Kiefer bewegen sich unabhängig. Die Mundbewegung folgt dem Sprachpegel, ohne einzelne Laute zu erkennen. Das Menü kombiniert die Illustration mit einer 3D-Flugzeugformation. Die Einsatzkarten sind schematische Zeichnungen des fiktiven Wegs.

Die Pfadsuche arbeitet auf dem Höhenprofil mit einem lokalen Suchfenster. Bei dicht belegten Türen können sich Figuren überlagern oder neu ansetzen. Verkürzte Kampagnentests liefern keine belastbare Spieldauer für Menschen. Die mobile Prüfung verwendet Chrome-Emulation. Reale iOS- und Android-Geräte, Safari, Firefox, ein kompletter Lauf auf jedem Schwierigkeitsgrad, Langzeit-Speicherverbrauch und eine Veröffentlichung wurden nicht verifiziert.

## Archiv · Prüfergebnis des Kampagnenupdates vom 17. Dezember 2026

Dieser Abschnitt bezieht sich ausschliesslich auf die vorherige Fassung. Die Prüfungen zur Überarbeitung stehen unter [Omaha](MORNING.md) und [Hinterland](INLAND.md).

Lokale Arbeitskopie von `spasswebsite`, Spiel-ID `overlord`, auf Basis von `7612d90`. Geprüft wurde in Chrome über Playwright mit WebGL 2, Maus und Tastatur sowie emulierten Touchereignissen. Die Kürzel beziehen sich auf die [Qualitätskontrolle](../QUALITY_CHECKLIST.md).

| Prüfung | Status | Beobachtung |
| --- | --- | --- |
| A1–A3, A7–A8, T7 · Einstieg | Bestanden | Kataloglink, Direktstart über Datei, HTTP unter dem Projektpfad, Menü, alle zwölf Akten mit Bild und Karte, vier Schwierigkeitsstufen zur Auswahl, Tagebuch, Hilfe, Einstellungen, Kampagnenstart und Fortsetzen. Keine gemeldeten Seitenfehler im Testlauf. |
| A4–A6, T1–T2 · Eingaben | Bestanden | Desktop 1280 × 720, mobile Chrome-Emulation 844 × 390 und 390 × 844. Laufen und Blick gleichzeitig, Zielen, Schuss, Haltung, Pause, Tod und Wiederholung. Ein zusätzlicher Fokusverlust bei gedrücktem W stoppte die Simulation und löste die Bewegung. |
| M1–M4, M9 · Kampagne | Bestanden | Die beschleunigte Route bei 960 × 540 erreichte auf Rekrut ohne Wiederholung den Abschluss nach zwölf Kapiteln. Funk, Unterstützung, drei abgeschossene Flugzeuge, Evakuierung, Familie, Güterwagen und Sanitätswagen wurden bestätigt. Alle zwölf Tagebucheinträge lagen vor. |
| M3–M4, M7 · Bunker und Brücke | Bestanden | `../tests/operation-overlord-cinematic.js` prüft den Start nach der Übernahme, einen frühen Phasenwechsel, abgefangenen Transporter, einmalige Gurtlieferung, Ersatzleitung, Signal, Entsatz und sechs nachgestellte Fälle für alte Verteidigungsstände. Die Brückentests decken auch fehlende Freigabe, fehlenden Wagen und Stillstand vor und kurz hinter dem Brückenende ab. Der neue Film läuft bis zur Rückgabe der Steuerung. |
| M7, T4 · Kontrollpunkte | Bestanden | `campaignCheckpoints` zeichnete alle 81 Speicherungen des Durchlaufs für 66 verschiedene Ziele auf, darunter alle fünf MG- und vier Brückenphasen. Jede Kopie wurde mit `g.restore` geladen, mit dem gespeicherten Zustand verglichen und 0,1 Sekunden simuliert. Bei der MG-Stellung kam ein vollständiges Neuladen der Seite hinzu. |
| T4–T5 · Kompatibilität | Bestanden | Drei Plätze und geänderte Tasten nach Neuladen geprüft. In einem separaten Chrome-Profil erzeugte die frühere Fassung aus `7612d90` zwölf Kapitelstarts und zwei laufende Verteidigungen. Alle 14 Kopien liessen sich laden, speichern und erneut laden. Ein simulierter Schreibfehler liess eine Wiederholung aus dem Arbeitsspeicher zu. |
| M3, P2 · Figuren | Bestanden | Auf dem Deck wurden Teds Abstände zu Martin und der Besatzung, Weg und Blickziele geprüft. An Land bestanden Rückkehr, Warten, Vorauslaufen, Sprung, Coles Versorgung, Bakers Anschluss und Owens Erholung. Ted und Mason erreichen den Jeep auch von der zuvor problematischen Ecke beim Generatorraum. |
| M8, P1–P3, P5 · Darstellung und Abschluss | Bestanden | Drei Schlussvarianten, Auswertung, 19 Waffenmodelle, Teds Vorschau, Feldration, Untertitel, Briefings und Aufnahmen in verschiedenen Fenstergrössen. Der Test vergleicht den Spielzustand nach regulärer und übersprungener Überfahrt. |
| P3–P4 · Ton | Bestanden | Alle 112 bisherigen und 42 neuen Ausschnitte liegen innerhalb der dekodierten Tonspuren und enthalten Signal. Beim Dateistart wurden die bisherige Sprache und separat Owens neuer Satz am MG über Web Audio beobachtet. Musikschalter und Garand-Ping geprüft. |
| A9, T8, D3–D4 · Regression | Bestanden | 56 von 56 Node-Tests aus `tests/last-boarding*.test.cjs` bestanden. 37 JavaScript-Dateien mit `node --check` geprüft. Ein zweiter lokaler Build von `game.local.js` ergab dieselbe SHA-256-Prüfsumme. Die gemeinsamen Serienressourcen blieben unverändert. |
| M4, M7, P4, T1, T3, T5–T6 · Weitere Varianten | Nicht geprüft | Kein kompletter Restdurchlauf ab jedem Kontrollpunkt, keine Abdeckung aller möglichen Reihenfolgen und beschädigten Speicherinhalte. Keine vollständige Hörprüfung oder Messreihe zu Langzeitlast und Speicherverbrauch. Die Geräte- und Browsergrenzen stehen oben. |
| M5–M6, M10 · Neue Rätsel, Bossmodus und Mehrspieler | Nicht zutreffend | Das Update betrifft die bestehende Einzelspielerkampagne. |

### Aufnahmen

[Menü](previews/01-menue.jpg) · [Anfahrt](previews/02-anfahrt.jpg) · [Rampe](previews/03-rampe.jpg) · [MG42](previews/04-mg42.jpg) · [Laufgraben](previews/04b-laufgraben.jpg) · [Küstenbatterie](previews/05-batterie.jpg) · [Flak](previews/06-flak.jpg) · [Jeep](previews/07-jeep.jpg) · [Dorf](previews/08-dorf.jpg) · [Kirchturm](previews/08b-kirchturm.jpg) · [Brücke](previews/09-bruecke.jpg) · [Landgut](previews/10-landgut.jpg) · [Feldration](previews/11-feldration.jpg) · [Touchsteuerung](previews/12-mobil.jpg) · [Nacht](previews/13-nacht.jpg) · [Gewitter](previews/14-gewitter.jpg) · [Schiessstand](previews/15-schiessstand.jpg) · [Letzter Posten](previews/16-posten.jpg) · [General Ted in 3D](previews/17-general-ted.jpg) · [Missionsakte](previews/18-missionsakte.jpg) · [Übergang](previews/19-uebergang.jpg)
