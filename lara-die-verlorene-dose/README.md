# LARA – Die verlorene Dose

Eigenständiges Third-Person-Abenteuer für den Katalog von Nassfutter Studios. General Ted entdeckt eine Karte in einem Karton. Lara sucht mit ihm die goldene Futterdose, während Martin die Verpflegung und Diana den Transport übernehmen.

## Starten

Im Stammverzeichnis von `spasswebsite` einen statischen Webserver starten.

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

[Expedition öffnen](http://127.0.0.1:8000/lara-die-verlorene-dose/index.html) oder im [Katalog](http://127.0.0.1:8000/) unter **Abenteuer & Story** auswählen. WebGL 2, JavaScript und HTTP(S) sind erforderlich. Browser blockieren die ES-Module beim direkten Öffnen über `file://`. Sämtliche Spielressourcen liegen im Repository. Kein Build, CDN oder Onlinekonto erforderlich.

## Bedienung

| Aktion | Tastatur und Maus | Touch und Gamepad |
| --- | --- | --- |
| Auswahl im Hauptmenü | Pfeile, A/D, Mausrad, Objekt oder Diamant anklicken, Enter | Wischen, Pfeile oder Objekt antippen. Steuerkreuz und A |
| Bewegung und Blick | WASD, zum Umsehen mit gedrückter Maustaste ziehen | Linker Stick und freie Fläche rechts. Beide Gamepad-Sticks |
| Sprint und vorsichtiger Schritt | Shift und Strg | Touch-Stick weit auslenken oder fein dosieren. RB und LB |
| Springen und hochziehen | Leertaste | ↑ oder A |
| Greifen und Benutzen | E, beim Sprung gedrückt halten | E oder X |
| Klettern und Hangeln | W/S an Kletterhilfen, A/D an Kanten. Strg lässt los | Stick, ✧ oder LB zum Loslassen |
| Kriechen und Tauchen | C halten, mit Leertaste auftauchen | ↓ und ↑ oder B und A |
| Abwehr und Licht | Q für den Lichtblitz, F für die Stirnlampe | Sonne und Ausrüstungsmenü oder RT und LT |
| Rucksack | I, Pfeile, mit der Maus drehen oder R drücken | I oder Y, Objekt ziehen. Steuerkreuz und A |
| Tagebuch und Hilfe | Tab und H. Wiederholte Hinweise werden genauer | ☷ oder View, dann „Hinweis“ |
| Pause und Speichern | Esc | Ⅱ oder Start |
| Filme überspringen | Leertaste, Enter, Esc oder E | Schaltfläche, A oder B |

An goldenen Kanten springen und E halten. Im Hang mit Leertaste hochziehen. Oben am Rand mit E kontrolliert hinunterlassen. Die Greifhilfe ist abschaltbar. Blöcke von der breiten Seite aus mit E nach Osten schieben und mit C + E zurückziehen. An einem Relief A/D oder die eingeblendeten Pfeile verwenden und jedes Zeichen einzeln bestätigen. Die Reihenfolge steht im Tagebuch. Für ein Siegel beide Hälften sammeln und unter **Schlüssel & Rätsel** kombinieren.

Die Villa ist vom ersten Start an offen. Martin wartet beim Kühlschrank, Diana in der Garage. Der lose Buchrücken im Westflügel öffnet die Schatzkammer im Nordwesten. Die Uhr beginnt erst an der Startglocke. Mauer, Sprungstein und Balken in dieser Reihenfolge betreten und die Zielglocke läuten.

## Kapitel und Fundorte

Die Karte zeigt Norden oben. Ein grosser Pfeil zeigt Laras Position und Blickrichtung. Rauten stehen für erreichbare Aufgaben im Gebiet, drei Striche für Aufstiege. Die Artefakte sind auf der Karte verborgen. Jedes Kapitel enthält drei miteinander verbundene Hauptbereiche, zwei seitliche Geheimräume und fünf Funde.

| Kapitel | Hauptaufgaben | Geheimräume |
| --- | --- | --- |
| 1 · Teds geheimer Keller | Doppelhebel, Wappenstein, Katzenklappe | Familiengruft, Speicher |
| 2 · Das Geheimnis der Alpen | Bronzerad, Gegengewicht, Sanduhr mit Steinlawine | Eisgrotte, Aussichtshütte |
| 3 · Der Tempel der neun Leben | Mondrelief, Gewichtsschalter, Pfotenplatte | Orchideenaltar, Brunnen der Neun |
| 4 · Die versunkene Stadt | Fluten, Uhrwerk, Ablassen | Korallenhöhle, Luftkammer |
| 5 · Die Pyramide des Futternapfs | Sonnenspiegel, Symbolfolge, Siegel | Königinnengrab, Sonnenarchiv |
| 6 · Die vergessene Festung | Zugbrücke, Zeittor, Archivhebel | Wachturm, Lastenaufzug |
| 7 · Die Stadt der Katzen | Kanal entleeren, Ted schicken, Licht umlenken | Fischmarkt, Kanalpalast |
| 8 · Die Dose der ewigen Fütterung | Siegel, Uhrwerk, Wächter mit zwei Energiequellen | Vorraum des Orakels, Sternenbrücke |

Das Finale führt nach dem Öffnen der Dose über fünf zusammenbrechende Platten zurück zu Martin und Diana. Der Puls des Wächters lässt sich überspringen. Q hält patrouillierende Gegner kurz auf Abstand. Die angesammelten Funde bleiben in der Sammlung und erscheinen nach dem Öffnen der Schatzkammer in der Villa.

## Dateien und Suchanker

Alle folgenden Dateien liegen in `lara-die-verlorene-dose/`, soweit kein anderer Pfad angegeben ist.

| Datei | Verantwortung und Suchanker |
| --- | --- |
| `index.html` | Einstieg, WebGL-Canvas, Wappen, `#wheel`, `#touch`, `#glyphPad`, HUD und Filmrahmen |
| `style.css` | Menü, Rucksack, Tagebuchseiten und responsive Darstellung über `pointer: coarse` und Seitenverhältnis |
| `game.js` | `game.begin`, `save`, `movie`, `skip`, `report`, Eingaben, `gamepad`, `step`, `draw` und `frame`. Eine Animationsschleife, fester Simulationsschritt von 1/90 s |
| `expedition.js` | `chapters`, `routes`, `layout`, `wingAreas`. Positionen, Höhen, Kollisionskörper, Wasser, Sammelobjekte, Türen, Fallen, Aufzug und Villa |
| `simulation.js` | `start`, `enter`, `sync`, `floor`, `blocked`, `nearby`, `grab`, `climbStep`, `locomotion`, `recover`, `companion`, `danger` und `tick` |
| `puzzles.js` | `target`, `pattern`, `hint`, `label`, `combine`, `use` und `solve`. Rätsel, Hilfestufen, Zwischenspeicherung und Torfahrten |
| `world.js` | `mechanism`, `World.update`, `World.camera` und `World.dispose`. Perspektive, Kollisionsabstand, Mechanik, Schatten, Lichtstrahl und Figuren |
| `landmarks.js` | `landmarks`, `frieze`, `horizon`. Kapitelarchitektur, Fenster, Bewuchs, Fernsilhouetten und Reliefbänder |
| `scenery.js` | `decorate`, `fire`, `liquid`, `ripple`, `motes`, `sign`. Wiederverwendbare Kulissen und Effekte |
| `art.js` | `surface`, `face`, `model`, `idol`, `batch`, `dispose`. Geometrien, Texturen, Instancing, Inventarmodelle und Freigabe |
| `actors.js` | `human`, `animate`, `ted`, `catPose`. Gelenkhierarchie, Expeditionskleidung, prozedurale Posen und Fixierung der Handschuhe am Kontaktpunkt |
| `stage.js` | `Stage`, `intro`, `choices`, `Wheel.pick` und `Wheel.draw`. Kamerafahrt, Karton und Karte sowie räumliche Objektwahl mit Strahltest |
| `story.js` | `films` und `dialogue`. Drei überspringbare Szenen und 80 gebiets-, zeit- oder fundabhängige Zeilen |
| `interface.js` | `bag`, `map`, `show`, `hud` und `action`. Fünf Kategorien, Objektdetails, Aktionsmenüs, Karte, Berichte und Einstellungen |
| `audio.js` | `themes`, `Audio.init`, `fx`, `tick`. Modal komponierte Kapitelmotive, Filter, Wind, Entdeckungs- und Fluchtakzente |
| `ferne.webp` | Fernkulisse hinter dem in Echtzeit gerenderten Hauptmenü |
| `README.md` | Start, Bedienung, Technik, Testumfang und Bildnachweise |
| `../index.html` | Bestehender Katalog, neuer Eintrag mit `data-game="lara-die-verlorene-dose"` unter `data-category="abenteuer"` |
| `../assets/thumbnails/lara-die-verlorene-dose.webp` | Individuelles Cover, 1600 × 900 Pixel |
| `../assets/thumbnails/720/lara-die-verlorene-dose.webp` | Zweite Auflösung für das Katalog-`srcset`, 720 × 405 Pixel |
| `../tests/lara-route.mjs` | `driver`, `play`, `villa`. Reproduzierbare Wege über die echte Bewegungssimulation |
| `../tests/lara-browser.py` | `desktop`, `mobile`. Playwright, temporärer HTTP-Server, Speichern, Eingaben und Browserdurchlauf |

### Übernommene Technik und eigener Zustand

Die lokal vorhandene Three.js r180 in `assets/cast/three.min.js` und die vier WebP-Porträts aus `assets/cast/` werden direkt geladen. Die Gesichter liegen auf gekrümmten Flächen am jeweiligen Kopf. Die Körper und die Kleidung sind neu modelliert. `assets/audio/clips.js` und `assets/audio/scene.js` liefern lokale Geräusche und den Mixer `TedScene`. Die Zuordnung der CC0-Aufnahmen steht in `assets/audio/CREDITS.txt`.

Bei der Sichtung dienten `last-boarding/mission.js` und `sequence.js` als Vorbild für gruppierte Instanzen und Szenenwechsel. `general.js` und `cast.js` zeigen die Bindung von Porträts an animierte Köpfe. `mobility.js`, `foley.js` und `soundtrack.js` lieferten Ansätze für gedämpfte Bewegung und Klänge. Für Zeitsteuerung und Spielzustand waren `martin-city/game.js` und `view.js` relevant. Die eingebettete Technik von `martin-kart.html` und die Porträt- und Menülogik von `mortaltedbat.html` wurden zum Vergleich gesichtet. Die anderen Spiele laufen unabhängig.

Die Logik verwendet positive Z-Werte nach Norden. Im Renderer entspricht das der negativen Z-Achse. Das aktuelle Kapitel wird beim Betreten aufgebaut. Die statische Geometrie wird in Abschnitten von 20 Metern gebündelt und nach Abstand und Sichtfeld ausgeblendet. Die Kamera prüft den Weg von der Figur zur gewünschten und zur geglätteten Position. Hohe Qualität aktiviert einen begrenzten Schattenbereich, die beiden anderen Stufen senken das Pixelbudget. Beim Kapitelwechsel werden Weltgeometrien, Instanzpuffer, individuelle Materialien und Lichtressourcen freigegeben. Gemeinsame Geometrien und Texturen bleiben im Cache.

`localStorage` trennt das Profil `lara.dose.v1.profile` mit Optionen, Bestzeit, Sammlung und Freischaltungen von der Automatik `lara.dose.v1.0` und den manuellen Plätzen `.1` bis `.3`. Der Zustand enthält Spielzeit, Inventar, Position, Begleiter, Wasserfortschritt, Schalter, Blöcke, Türzustände, Hinweise und besuchte Räume. Beim Laden rekonstruiert `enter` die Welt aus der Kapitelnummer und `sync` überträgt die gespeicherten Werte. Im Training bleibt der automatische Kampagnenspielstand erhalten. Eine neue Expedition oder Kapitelwiederholung ersetzt den automatischen Stand. Manuelle Stände bleiben erhalten. Die Daten sind an Browserprofil, Protokoll, Host und Port gebunden.

## Prüfung am 17. Dezember 2026

Ausgeführt im lokalen Hauptbranch auf Basis von `ce29308`. Die folgenden Befehle werden im Stammverzeichnis ausgeführt.

```powershell
node tests/lara-route.mjs
python tests/lara-browser.py
python tests/catalog-browser.py
```

- Node 24.15.0 hat die Routen aller acht Kapitel, 24 gelöste Aufgaben, 40 Funde, 40 besuchte Kapitelbereiche, alle zwölf Villabereiche und den vollständigen Parcours bestätigt. Alle JavaScript-Dateien wurden zusätzlich mit `node --check` geprüft.
- Chrome über Playwright für Python 1.63.0 hat die acht Kapitel aufeinanderfolgend über die Berichte durchlaufen. Die Kampagnenroute speist Richtung und Aktion in den echten Simulationsschritt ein. Sie setzt weder Spielerposition noch Rätsellösungen. Sie überspringt die Wartezeit der Kamerafahrten. Die Browserprüfung kombiniert beide Siegel über das Inventar, öffnet die Dose, überspringt die Filme und erreicht über die fünf Platten das Team.
- Separat geprüft wurden die Bewegung mit Tastatur und Maus, Sprung und Landung, Kollision mit einer geschlossenen Tür, Kameraabstand, beide Handschuhpositionen beim Hangeln, Loslassen, Aufziehen, Leiter, Seil, Felswand, Tauchen, Auftauchen und Treppen. Die Routentests verwenden auch den beweglichen Aufzug und die Kletterpassagen der Seitenräume.
- Teds drei Pfotenplatten wurden im Browser jeweils über den tatsächlichen Durchlass ausgelöst. Geprüft wurden auch das erneute Starten eines abgelaufenen Zeittors, ein verschobener Block nach erneutem Laden, ein laufender Wasserstandswechsel, manuelle Speicherplätze, Neuladen der Seite, Rucksackpause, Untersuchung, Drehung, Lampe, Hinweise und Sammlung.
- Touch wurde in Chrome mit emuliertem Mobilgerät und echten Touch-Ereignissen bei 390 × 844 sowie im Querformat bei 844 × 390 geprüft. Der Test betätigt Stick, Kamera, Sprung, Inventar, Tagebuch, Reliefwahl, Bestätigung und Pause. Für die Gamepad-API wurden Tasten- und Achsenwerte simuliert.
- Der vorhandene Katalogtest hat Suche, Navigation, lokale Merkliste und zwölf Kombinationen aus Auflösung und Farbschema bestanden. Visuell gesichtet wurden unter anderem Hauptmenü, Rucksack, Tagebuch, Intro, mehrere Schauplätze, Lichtstrahl und Abschlussbericht.

### Grenzen der Prüfung und Gestaltung

Die Kampagne besteht aus kompakten, miteinander verbundenen Räumen mit wiederkehrenden Bauteilen. Die Figuren nutzen prozedurale Gelenkbewegungen und projizierte Gesichtsbilder. Die Dialoge erscheinen als Untertitel. Die Wachen haben festgelegte Bewegungsmuster und reagieren auf den Lichtblitz. Ted nutzt lokale Hindernisvermeidung. Falls er eine Pfotenplatte nicht erreicht, verhindert eine zeitgesteuerte Ersatzentriegelung nach neun Sekunden eine Sackgasse.

Die Prüfung belegt jeweils einen funktionierenden Weg zu jedem Pflichtziel und Fund. Sie deckt nicht alle denkbaren Sprungwinkel, Tastenkombinationen oder alternativen Wege ab. Der Kampagnendurchlauf läuft beschleunigt in der Simulation. Es gab keinen vollständigen manuellen Echtzeitdurchlauf und keine Messung auf physischer Mobilhardware oder mit einem echten Controller. Safari, Firefox und die veröffentlichte Website wurden nicht geprüft. Ohne freigegebenen Browserspeicher gibt es keine dauerhaften Spielstände.

## Bildnachweis

Beide Bilder wurden mit der integrierten Bildgenerierung (Imagegen) erstellt und als WebP für die Website ausgegeben. Für das Cover dienten `assets/cast/lara.webp`, `ted.webp` und `martin.webp` in dieser Reihenfolge als Referenzen.

<details>
<summary>Vollständiger Prompt für das Cover</summary>

Use case: illustration-story. Create a premium widescreen 16:9 game cover, landscape 2048x1152. Match the identities from the three supplied reference images exactly: Lara (1, adult woman with shoulder-length wavy chestnut hair, little nose hoop and distinctive smile), General Ted (2, round-faced shorthaired grey cat with a stern gaze), Martin (3, smiling male hiker). Cinematic hand-painted vintage adventure key art with luminous realistic faces and richly detailed gouache texture. At the left in foreground Lara, in a dark pine-green trekking jacket, headlamp on forehead, climbing pack and gloves, holds a glowing golden cat food tin with embossed paw and pull tab. At right, proud Ted with small khaki expedition hat perched atop a carved ancient cat statue. Further back, a tiny comical Martin struggling with a ridiculously overstuffed pack on a rope bridge. Layered deep teal jungle, a waterfall and ruined temples dominated by an enormous monumental golden feline idol, dramatic honey-coloured sun shafts in mist. Design a beautifully typeset integrated two-line title centered across the lower third, readable at small scale, huge dimensional antique incised gold serif "LARA" above smaller bold pale gold "DIE VERLORENE DOSE". Keep faces and can clear of typography. Generous safe margins. No other lettering, no logo, no border. Original standalone characters and mythology.

</details>

<details>
<summary>Vollständiger Prompt für die Fernkulisse</summary>

Use case: stylized-concept. Wide 16:9 panoramic environment matte painting for the distant background layer in an original cinematic 3D exploration game. A sublime immense abandoned ancient temple of the cats in a lost jungle gorge, viewed from a shadowy limestone cavern. Deep mysterious petrol teal and turquoise atmospheric perspective, waterfalls descending from countless weathered stepped towers, exquisitely carved stone colonnades with gold accents, draping vines, huge lush arching ferns silhouette the upper corners. The left 35% fades into rich dark inky blue green shade. The focal point is on the right at 70% width: slanted dramatic pale golden sunbeams streaming from the upper right through emerald canopy into mist, illuminating a monumental glowing ring with geometric ancient gold etchings set in the far wall and distant hanging gardens. A sliver of luminous turquoise pool along lower quarter. Highly detailed painterly realism for a prestige adventure game with a touch of retro fantasy, strong depth, dark moody foreground. No characters, no animals, no foreground statues, no UI or text, no watermark, no borders.

</details>
