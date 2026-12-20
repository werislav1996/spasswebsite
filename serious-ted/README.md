# SERIOUS TED – Operation Katzenkalypse

[Hauptmenü](previews/menue.jpg) · [Sonnenarchitekt](previews/pharao.jpg) · [300 Gegner im Lasttest](previews/lasttest.jpg) · [Katalogcover](../assets/thumbnails/serious-ted.webp)

General Ted wacht auf. Die Erde wird angegriffen, sein Napf ist leer und die weltweiten Nassfutterreserven sind verschwunden. Martin übernimmt den Funk, Diana koordiniert Luftangriffe und Lara analysiert die Technik der Invasoren.

[Schwerer Revolver](previews/revolver.jpg) · [Geöffnete Doppelflinte](previews/doppelflinte.jpg) · [Sonnenhof](previews/sonnenhof.jpg) · [Dschungelschleusen](previews/schleusen.jpg) · [Formation auf dem Mutterschiff](previews/invasion.jpg)

[Anmarsch im Sonnenhof](previews/ansturm.jpg) · [Flammenwerfer im Einsatz](previews/feuer.jpg) · [Rauch über dem Wrack](previews/wrack.jpg)

[Kettensäge](previews/motorsaege.jpg) · [Hofwerkstatt](previews/werkstatt.jpg) · [Sonnentor](previews/sonnentor.jpg) · [Über dem Eissee](previews/flughoehen.jpg)

## Spielen

[Spiel öffnen](index.html) oder im Katalog unter **Action & Kampf** starten. Das Spiel braucht WebGL 2 und die relativen Pfade im Repository. Für den lokalen HTTP-Betrieb genügt im Stammordner `python -m http.server 8000 --bind 127.0.0.1`. Dann [SERIOUS TED im lokalen Browser](http://127.0.0.1:8000/serious-ted/) öffnen. Es gibt keinen Build-Schritt. Beim direkten Öffnen per Doppelklick gelten die Speicherregeln des Browsers für lokale Dateien. Wenn sich WebGL 2 nicht initialisieren lässt, bietet die Fehleranzeige einen erneuten Start an. Die zusätzlichen Fotoporträts in der 3D-Welt sind nur unter HTTP oder HTTPS aktiv. Die Bilder im Funk funktionieren auch bei Dateistart.

**Kampagne** startet die Geschichte oder lädt den letzten Kontrollpunkt. **Kapitelwahl** öffnet alle acht Einsätze direkt. Jeder neue Missionsstart ersetzt den bisherigen Kontrollpunkt. Achte auf offene Tore, Spuren am Boden und leuchtende Schalter. Am Ausgang drückst du E.

**Überleben** schickt immer grössere Gruppen und jede fünfte Welle einen Boss. **Boss-Rush** führt durch sieben Bosskämpfe. Im **Waffenlabor** sind alle Waffen und unbegrenzte Munition verfügbar. E wechselt die Zielgruppe. **Waffenarsenal** und **Gegnerdatenbank** öffnen die drehbaren Modelle im Feldcomputer. **Geheimnisse** zeigt die dauerhaft vermerkten Funde je Kapitel. Im Hauptmenü beginnt nach 48 Sekunden ohne Eingabe eine bis zu 29 Sekunden lange Vorführung. Sie schreibt keine Punkte oder Kontrollpunkte.

| Eingabe | Funktion |
| --- | --- |
| WASD, Maus, Leertaste | Laufen, umsehen und springen |
| Linke und rechte Maustaste | Links feuern, rechts verstärken. Der verstärkte Schuss kostet bei endlichen Vorräten zwei Einheiten. Ausnahmen sind Zoom und Superbombe. Die Pfanne trifft rechts rundum. |
| Mausrad, Q | Wechseln oder kompakte Waffenauswahl öffnen |
| 1 bis 0, Umschalt + 1 bis 0, Alt + 1 bis 6 | Waffen 1–10, 11–20 und 21–26 direkt wählen |
| E | Schalter, Plattformen, Portale, Pfotensiegel und Geheimgänge nutzen, Einsatz verlassen, im Labor Ziele wechseln |
| F | Diana markiert fünf Einschläge. Türkis ist eigener Beschuss, Rot eine gegnerische Warnung. |
| H | Richtung für sechs Sekunden einblenden. In den Optionen wählst du «Bei Bedarf», «Nur auf Abruf» oder «Immer». |
| Tab, Esc | T.E.D.-NET und Pause. Nach dem Öffnen des Feldcomputers steht die Richtung ebenfalls sechs Sekunden bereit. |
| Touch | Links steuern, auf der freien Fläche wischen. Schaltflächen für beide Feuerarten, Sprung, Luftschlag, E, NET, Waffenauswahl und Pause. Zielhilfe und Automatikfeuer sind einstellbar. |

## Arsenal und Gefechte

Der schwere Revolver hat unendlich Munition. Doppelrevolver und Doppelpistolen wechseln die Schusshand. Messer, Säge und Pfanne decken kurze Distanzen ab. Die Pfanne reflektiert Geschosse. Die Pumpflinte repetiert selbst. Für schnelle Folgeschüsse gibt es die Automatikflinte, für einen dichten Nahkampftreffer die Doppelflinte.

Maschinenpistole und Sturmgewehr teilen sich die Patronen mit dem Scharfschützengewehr. Rechts schaltet dort die vierfache Vergrösserung ein und aus. Die Minigun erreicht ihre höchste Kadenz bei gehaltenem Abzug. Das Lasergewehr feuert links durchschlagende Farbpulse und rechts einen Strahl. Der Flammenwerfer entzündet Gegner bis zu 16 Meter vor Ted. Der Feuerstrahl folgt der Düse. Beim Loslassen löst sich das letzte Stück vom Lauf und die Flammen auf getroffenen Gegnern brennen kurz weiter.

Raketen fliegen gerade. Granaten folgen einem Bogen und springen vom Boden ab. Bei der Schiffskanone links halten und loslassen. Eine längere Ladung vergrössert die Kugel und steigert Schaden und Geschwindigkeit. Die Bowlingkanone folgt dem Boden. Fischli suchen selbständig Ziele, Martins Burger schlagen nach dem zweiten Bodenkontakt ein. Plasma, Kettenblitz, Frost und die Nassfuttervernichtungsmaschine bleiben im Arsenal. Die Katzenminzen-Überladung beschleunigt Ted und verstärkt sein Feuer.

Die Schusszeit steuert die Mechanik. Die Doppelflinte kippt auf, wirft beide Hülsen aus und schliesst sich innerhalb ihres regulären Zyklus von 0,72 Sekunden. Die Pumpflinte führt den Vorderschaft in 0,49 Sekunden zurück und wieder nach vorn. Beides beschleunigt sich mit der Überladung. Die beiden Seiten der Doppelwaffen haben eigene Bewegungsachsen und Mündungen. Der Wechsel bricht die sichtbare Bewegung ab und behält die bereits erreichte Trommelstellung bei. Im Waffenlabor lassen sich die Abläufe ohne Munitionssorgen vergleichen.

Eine Superbombe liegt im letzten Gebiet jedes Kapitels. Sie räumt im Umkreis von 74 Metern auf. Höchstens zwei passen in die Weste. Kisten und Endlosmunition ersetzen sie im Einsatz nicht. Die Anzeige bei der gewählten Waffe zählt ihren eigenen Vorrat.

### Kettensäge, Treffer und Abstürze

Im Dorf liegt die Säge in der offenen Werkstatt links auf der Weide. Folge den Reifenspuren oder nimm im Waffenlabor direkt **Umschalt + 7**. Beim Ziehen springt der Motor an. Im Leerlauf steht die Kette still. Unter Last fällt die Drehzahl, das Schwert kippt leicht ein und am Kontaktpunkt fliegen Späne oder Funken. Gegen Metall hörst du ein höheres Schleifen. Nach dem Loslassen läuft die Kette aus. Beide Feuermodi behalten 3,8 Meter Grundreichweite, 51 Grundschaden und den Takt von 65 Millisekunden.

Ein Einschlag verdreht Schulter, Kopf oder Antrieb in Schussrichtung. Die Pellets einer Ladung lösen eine gemeinsame Bewegung aus. Ein Gegner kann währenddessen weiter angreifen. Beim Abschuss brechen Läufer und Maschinen unterschiedlich zusammen. Eis splittert, Druckwellen schleudern Körper fort und Flieger können auf einem Dach aufschlagen. Die sieben Bossanimationen reichen vom zerfallenden Sonnenring bis zum Erlöschen der Energiekammern. Punkte, Beute und Fortschritt zählen beim Abschuss. Bis zu 32 sichtbare Überreste teilen sich einen separaten Speicher. Nahe Abschüsse und Bosse haben Vorrang. Die Überreste blockieren weder Schüsse noch Wege.

### Anrückende Horden

In der Kampagne und in «Überleben» rücken die Angreifer in Gruppen mit unterschiedlichem Tempo und Startabstand an. Die Vorhut kommt zuerst, während die Flügel seitlich ausholen und Fernkämpfer weiter hinten in Stellung gehen. Achte auf die Lücken zwischen den Gruppen. Sie bieten Platz zum Ausweichen, bis die nächste Gruppe aufschliesst.

Auf breiten Wegen teilen sich Gegner bei gleich langen Routen auf. An engen Brücken und Schleusen benutzen sie die vorhandenen Übergänge. Im Nahkampf machen die hinteren Reihen seitlich Platz. Ein Ansturm endet beim Treffer. Phasenjäger versetzen sich zu unterschiedlichen Zeiten an verschiedene Stellen hinter Ted.

| Flugtyp | Zielhöhe der Körpermitte im Freien | Verhalten |
| --- | ---: | --- |
| Stachelgleiter | 4–7 m | Sinkt zur Doppelsalve ab und dreht seitlich ab. |
| Abfangdrohne | 8–13 m | Fliegt in Bögen und zeigt die Kurve mit den Flügeln an. |
| Plasmaknoten | 6–10 m | Stabilisiert sich beim Laden. Zwischen den Salven bleibt eine Lücke. |
| Schwerer Bombardier | 12–18 m | Fliegt nach dem Abwurf weiter. Den markierten Bereich verlassen. |

Anflug, Angriff und niedrige Decken ändern diese Höhen. Die Steuerung prüft den Platz über dem Boden und unter Dächern und begrenzt die Steiggeschwindigkeit. Zielhilfe, Geschosse und Trefferzonen verwenden die Position des Gegners. Das lebendige Mutterschiff wechselt seine Höhe mit der Bossphase.

## Kampagne

Die drei bisherigen Speichergebiete bleiben pro Mission erhalten. In der Dschungelstadt und in der Nassfutterzentrale gibt es zusätzliche Kontrollpunkte. Die Kampagne nutzt 72 Skripteinträge in [encounters.js](encounters.js), darunter die sieben Bosse. Nachschub kann bereits während eines Gefechts eintreffen. Ein Schlüssel wird durch Berührung aufgenommen, ein roter Generator braucht Beschuss. An einem türkisfarbenen Pult oder im violetten Portal E drücken. Tab zeigt die aktuelle Aufgabe und die Karte.

Bei normalen Übergängen kann der Weg schon offen sein, während einzelne Gegner nachsetzen. Alle vorgesehenen Reserven der Welle müssen vorher eingetroffen sein. Verfolger können den Gebietswechsel überleben. Für abgehängte Gegner gibt es keine Punkte. Rettung, Schleusen, Fluchtfristen und Bossphasen behalten ihre eigenen Bedingungen.

Der Richtungspfeil erscheint in der Standardeinstellung nach acht Sekunden ohne messbaren Fortschritt zum nächsten Ziel sowie während der Flucht. H oder T.E.D.-NET holen ihn auf Abruf zurück. Wenn mehrere Wege offen sind, berücksichtigt die Hilfe den seitlich nächsten Übergang. Beim Erkunden zeigt die Karte die Nebenwege und die bereits freigelegten Verbindungen.

| Einsatz | Gebiete | Besonderheiten |
| --- | --- | --- |
| Der gestohlene Futternapf | Dorfplatz, Kuhweide, Landestelle | Den freiwilligen Köder einstecken oder zum Hoftor laufen. Durch die Werkstatt zur Säge oder mit Sicht auf beide Gatter über die Weide. |
| Das Tal der Katzen | Löwenschlucht, Wasserfall, Königstor | Nach dem Öffnen der Schleuse oben über den Aquädukt oder unten durch das abgelaufene Flussbett. |
| Die Pyramiden des Thunfischs | Sonnenhof, Obelisken, Fischtempel | Direkt durch die Säulen oder links über die gedeckte Westgalerie. Vom Sonnensiegel führen zwei Lichtspuren vorwärts zum Schalter. Danach folgt der Generator. |
| Martins letztes Burgerrestaurant | Marktplatz, Einkaufszentrum, Burgerfabrik | Über den Markt oder durch die Liefergasse zum Kühlraum. Martin 19 Sekunden verteidigen und den Grill anwerfen. |
| Der alpine Widerstand | Talstation, Eissee, Gipfelpass | Über das Eis oder unter dem Viadukt zur Plattform. Mit E losfahren, den Pass gegen 212 Angreifer und Nachschub sichern. |
| Die verlorene Dschungelstadt | Stromschnellen, Steinuhr, Moospalast | Drei Schleusen in freier Reihenfolge verteidigen, danach Omega mit seinen beiden zerstörbaren Energiekammern |
| Invasion der Nassfutterzentrale | Anlieferung, Abfülllinie, Portalkern | Über das Band oder die Seitengänge fliehen, einen von zwei Stegen überqueren und den Invasionsgeneral stoppen |
| Das Mutterschiff | Aussendeck, Reaktorring, Kommandobrücke | Nach der Plattformfahrt über den Glassteg oder den gedeckten Wartungsweg. Die Hangars öffnen sich zwischen den beiden Bosskämpfen. |

Im Dorf führen die Häuserzeilen hinaus zu Weiden und zur Landefläche. Im Tal schränken Felswände und Brücken die Sicht ein. Die Grabhalle unter den Obelisken liegt sieben Meter unter dem Sonnenhof. In der Kleinstadt führen Seitengassen um die Häuserblocks. Vom Eissee steigt der Weg um 23 Meter zum Gipfelpass an. Auf der Kommandobrücke folgen auf den Orbitalschlächter drei Gruppen mit insgesamt 318 Angreifern. Der Nachschub trifft zeitversetzt und über mehrere Zugänge ein.

**Dschungelstadt** — Zwei Inseln und das Nordwehr sind über vier Stege erreichbar. Die Karte im T.E.D.-NET zeigt alle drei Schleusen. Wähle mit E ein goldenes Rad und halte Nahkämpfer davon fern. Fünf Sekunden nach dem ersten Angriff kommt Verstärkung aus anderer Richtung. Sind beide Gruppen besiegt, wird das Rad grün und ein Kontrollpunkt gespeichert. Mit jeder Verteidigung sinkt der Wasserspiegel und ein weiterer Übergang wird begehbar. West liefert Munition, Ost Rüstung und Nord Lebenspunkte. Die Reihenfolge bestimmt, wann du welchen Nachschub bekommst.

**Nassfutterzentrale** — E an der Abfüllmaschine startet die Flucht. Auf dem schnellen Weg durch die Mitte schliessen sieben Pressen. Rote Warnstreifen und das Zischen der Hydraulik kündigen die nächste Reihe an. Über die Seitenstege kannst du ausweichen. Am Signal nach 79 Metern endet die erste Frist von 14 Sekunden. Der neue Kontrollpunkt startet mit zwölf Sekunden für den zweiten Teil. Auf dem direkten Expresssteg schlagen Granaten ein. Der breite Ladesteg links ist länger. Lauf durch die gelbe Säule hinter den Stegen, auch wenn die Nachtschicht noch lebt. Zurückgelassene Gegner zählen nicht als Abschüsse. Zerstöre den Generator im Portalkern und schliesse beide Portale.

In jedem Kapitel gibt es fünf benannte Kammern mit eigenen Fundberichten. Suche die Pfoten an den Seitenwänden. Zwischen den beiden ersten Kammern führt ein Geheimgang. In den anderen findest du eine Miniaturwelt, ein Katapult und ein bewachtes Riesenobjekt. Funde zählen im Ergebnis für den aktuellen Lauf und im Hauptmenü über mehrere Läufe hinweg. Bei einer Niederlage kannst du den letzten erreichten Kontrollpunkt laden.

### Gegner und Bosse

In der Gegnerdatenbank lassen sich 22 reguläre Gegner und sieben Bosse drehen. Achte auf die Körperhaltung vor dem Angriff. Der Kernläufer pulsiert und gibt kurz vor der Detonation ein Warnsignal. Bei den Fluggeräten verraten die Triebwerke den Richtungswechsel. Omega und das lebendige Mutterschiff haben je zwei seitliche Energieziele mit eigenem Schadensstand. Ein zerstörter Knoten unterbricht den laufenden Angriff.

Ein leuchtendes Ziel markiert die Schwachstelle. An den Phasengrenzen bricht jeweils eine Säule weg. Gegen einen vorbereiteten Angriff kann die passende Waffe eine kurze Unterbrechung auslösen.

| Boss | Konter |
| --- | --- |
| Schluchtwächter | Messer, Pumpflinte oder Doppelflinte |
| Produktionskoloss | Flammenwerfer oder Burger-Bombardierer |
| Omega | Laser oder Kettenblitz |
| Orbitalschlächter | Rakete oder Nassfuttervernichtungsmaschine |
| Sonnenarchitekt | Gefrierkanone |
| Invasionsgeneral | Schwerer Revolver, Doppelrevolver oder Scharfschützengewehr |
| Lebendiges Mutterschiff | Bowling- oder Schiffskanone |

## Dateien und Suchanker

Die klassischen Skripte laden in der Reihenfolge aus [index.html](index.html). Die gemeinsame Schnittstelle heisst `ST`. Der Zustand einer Partie entsteht in `game()`. Der Browser liefert Eingaben und empfängt Ereignisse. Die Simulation funktioniert auch ohne DOM und WebGL.

| Datei | Einstieg und Verantwortung |
| --- | --- |
| [main.js](main.js), [game.css](game.css) | `state`, `dispatch`, `frame`, `netPage` für Menüs, Spielzustände und Terminal. Die Simulation unterteilt die verstrichene Bildzeit in Schritte bis 1/90 s. |
| [data.js](data.js) | `missions`, `weapons`, `types`, `powers` für Missionsdaten, 26 Waffen, 22 reguläre Gegner, sieben Bosse und Pickups |
| [levels.js](levels.js), [waves.js](waves.js) | `level`, `datum`, `height`, `legal`, `trace`, `sweep`, `airspace`, `field`, `enter`, `wave`, `checkpoint`, `guide`, `demoInput` für begehbare Flächen, Höhen, Deckung, die übrigen Modi, Speichergrenzen und Vorführung |
| [encounters.js](encounters.js) | `scripts`, `direct`, `crossing`, `approach`, `taskTick`, `enlist`, `deploy`, `herd` und `pastureRun` für Auslöser, Aufgaben, Formationen und Reserven. Die Gegnergrenze verzögert in der Kampagne den Nachschub. |
| [input.js](input.js), [player.js](player.js) | `controls`, `walk`, `pickup`, `equip`, `interact`, `hurt` für Pointer Lock, Maus-Ersatzsteuerung, Multitouch, Bewegung und Inventar |
| [weapons.js](weapons.js), [projectiles.js](projectiles.js) | `aim`, `beam`, `fire`, `socket`, `hit`, `launch`, `missiles`, `contacts`, `exposure`, `explode` für Strahlen, Streuung, Abpraller, Trefferzonen und Flächenschaden |
| [enemies.js](enemies.js) | `spawn`, `fly`, `crowd`, `openRanks`, `makeRoom`, `attack`, `boss` für Nachbarschaftsraster, Flanken, Abstände im Nahkampf, Vorwarnungen, Spezialangriffe und drei Bossphasen |
| [render.js](render.js), [scenery.js](scenery.js), [landmarks.js](landmarks.js), [district.js](district.js) | `renderer`, `view`, `previewFrame`, `skyDome`, `scenery`, `landmarks`, `district` für Welt, separate Waffenkamera, Terminalmodelle und animierte Kulissen |
| [passages.js](passages.js) | `passages` baut Wegeverbindungen, Werkstatt, Torflügel, Lichtspuren, Wehrschwellen, Warnleuchten und Hangars aus dem Missionszustand auf. |
| [reactions.js](reactions.js) | `collapse`, `advanceFall` und `fallPose` übernehmen die letzte Pose, prüfen die Flugbahn und steuern die sieben Bossabschlüsse. |
| [materials.js](materials.js) | `mineral`, `weathered` für die gemeinsame Textur, Oberflächenrelief, Gestein und Metall |
| [combustion.js](combustion.js) | `plumes` und `flameJet` für Rauchschwaden, Feuerzungen, Funken und den Strahl zwischen Mündung und Ziel |
| [models.js](models.js), [effects.js](effects.js) | `batch`, `monster`, `instances`, `effects` für bewegliche Körperteile, Einschläge, Leuchtspuren und Partikel |
| [weapon-parts.js](weapon-parts.js), [arsenal.js](arsenal.js) | `profiles`, `rig`, `engraving`, `weaponModel` für Abmessungen, Gelenke, Griffpunkte und Mündungen aller 26 Modelle |
| [weapon-animation.js](weapon-animation.js), [weapon-effects.js](weapon-effects.js) | `weaponAction`, `weaponPose`, `chainPose`, `weaponEffects` für zeitabhängige Bewegungen, Rauch, Licht und Hülsen |
| [hud.js](hud.js), [radio.js](radio.js), [audio.js](audio.js) | `hud`, `mapView`, `communications`, `lines`, `tone`, `startEngine`, `motor`, `stopEngine`, `tick` für Anzeigen, Karte, situationsabhängige Ted-Texte, Richtungsgeräusche und Musik |
| [save.js](save.js) | `ST.storage` schreibt Einstellungen, einen Kontrollpunkt, abgeschlossene Missionen und die zehn besten Ergebnisse je gewertetem Modus in den lokalen Browser-Speicher unter `serious-ted-v1…`. Bei gesperrtem Speicher gilt der Zustand nur im Tab. `finds` ergänzt das Geheimnisarchiv. `waves.js` übernimmt alte Kontrollpunkte mit den bisherigen Waffen- und Gegenstandsnummern. Bei geänderter Geometrie startet Ted am Eingang desselben Gebiets. Das interne Kontrollpunktformat bleibt bei Version 2. Das optionale Feld `survey: 3` kennzeichnet die neue Kartengeometrie. Die optionalen Felder `followers` und `switches` halten Verfolger und ausgelöste Schalter fest. Bei älteren Ständen bleiben Funde, Schleusenfortschritt und eine laufende Flucht erhalten. |

### Materialien und Darstellung

Die gemeinsame, beim Start erzeugte Textur hat 512 × 512 Pixel. Vier Kanäle speichern grobe Farbunterschiede, feine Körnung, Adern und Rauschen. Mipmaps filtern die Details in der Ferne. Die Oberflächenprogramme kombinieren sie mit Fugen, Relief, Verwitterung und lokalem Glanz. In den Sonnenhöfen sind die Blockkanten und Sandablagerungen sichtbar, im Dschungel bilden sich Moosflecken, in der Fabrik verlaufen dunkle Fugen durch die Metallplatten. Holzgriffe, gerändelter Gummi, Werkzeugspuren, abgenutzte Kanten und Teds Fell reagieren unterschiedlich auf das Licht. Die Texturen benötigen keine externen Bilddateien.

Rauch und Feuer teilen die Rauschtextur der Oberflächen. Die Flammen haben einen hellen Kern und unruhige Ränder. Die Rauchschwaden steigen einzeln auf, driften mit dem Wind, werden grösser und lösen sich auf. Der Renderer reserviert maximal 260 Flächen für Rauch, Feuer und Glut in der Spielwelt und 96 für den Mündungsrauch. Der Strahl des Flammenwerfers verläuft über 32 Segmente zum ermittelten Trefferpunkt. Die gemessene Schussreichweite und der Schaden bleiben in der Simulation.

Die Waffen entstehen in einer eigenen Kamera. Der Renderer projiziert die aktive Mündung für die Leuchtspuren zurück in die Welt. Die Trefferberechnung bleibt in der Simulation. Entfernte Gegner verwenden gröbere Modelle. Die Teile eines Typs teilen sich Geometrie und Instanzpuffer. Die Sichtprüfung verwirft Gegner ausserhalb des Bildes. Hülsen, Partikel und sterbende Gegner nutzen begrenzte Speicherplätze.

### Wiederverwendung und Gestaltung

Die Rollenverteilung im Arsenal und das Erkunden abseits der Hauptroute orientieren sich an den Spielbeschreibungen von [The First Encounter](https://store.steampowered.com/app/41050/Serious_Sam_Classic_The_First_Encounter/) und [The Second Encounter](https://store.steampowered.com/app/41060/Serious_Sam_Classic_The_Second_Encounter/). Die eigenen Schauplätze stellen Ted vor die Wahl, Distanz für einen aufgeladenen Schuss zu schaffen, mit Flächenwaffen eine Gasse freizuhalten oder während der Flucht zum nächsten Ziel durchzulaufen.

Die Umsetzung verwendet die lokale Three.js-Ausgabe r180 und `boardingFoley` aus [foley.js](../last-boarding/foley.js). Das Miauen stammt aus [mew.mp3](../assets/studio/mew.mp3), siehe [Audioquellen](../assets/audio/CREDITS.txt). Beim Feuern werden mehrere Klangschichten mit dem Waffenprofil kombiniert. Die zeitversetzten mechanischen Geräusche und der Nachhall ergänzen den Schuss. Die acht Missionsmotive nutzen eigene Notenfolgen und ein Web-Audio-Arrangement für Erkundung, Gefechte und Bosse. Ted und die Funkzentrale kommunizieren über Texteinblendungen mit Porträts und kurzen Signaltönen.

Als technische Vorbilder dienten `TeddyAudio`, `TeddyMouseController`, `createEnemy`, `reload`, `switchWeapon`, `fire` und `renderWeapon` in [Call of Teddy](../callofteddy.html), `_fire` in [TEDOOM](../tedoom.html) und die Schrotverteilung in [Ted Zombies](../ted-zombies/game.js). Aus Last Boarding wurden `pointCamera` und `poseView` in [mission.js](../last-boarding/mission.js), die Geometriebündelung in [view.js](../last-boarding/view.js), der Porträtaufbau in [general.js](../last-boarding/general.js) und die Audiotrennung in [soundtrack.js](../last-boarding/soundtrack.js) geprüft. Ted schiesst hier direkt aus dem Munitionsvorrat. Es gibt keine Nachladepflicht.

[Grafikquellen und genaue Prompts](BILDER.md) dokumentieren Cover, Menüfigur und Schriftzug. Die Katalogkarte hat den Suchanker `data-game="serious-ted"` in [../index.html](../index.html).

## Deckung und Schiffskanone · Prüfung vom 20. Dezember 2026

**Im Gefecht.** Eine Säule hält die Druckwelle einer Rakete auf. Auf der Einschlagseite bleibt der Bereich gefährlich. Bei grossen Gegnern zählen die Körpermitte und beide Schultern zu je einem Drittel für den Flächenschaden. Die Superbombe und die angekündigten Bodenmarkierungen behalten ihre Flächenwirkung. Aus markierten Angriffen musst du weiterhin herauslaufen oder rechtzeitig springen. Bosswechsel, der Einsturz von Säulen und die Pressen folgen ihren eigenen Auslösern.

**Schiffskanone.** Halte die linke Maustaste oder die Feuertaste auf dem Touchscreen. Der Zeiger steigt in 1,05 Sekunden bis zum Anschlag. Beim Loslassen feuert Ted auch mit aktivem Automatikfeuer sofort, sofern noch ein Geschossplatz frei ist. Ein abgebrochener Touch, ein Fokusverlust oder ein Waffenwechsel verwirft die laufende Ladung. Die abgefeuerte Kugel behält ihren Radius und durchschlägt jeden Gegner auf freier Strecke einmal. Zwischen zwei Säulen kann sich ein kurzer Schuss lohnen. Bei voller Ladung fahren Rohr und Feder weiter zurück. Ein kurzer Ton begleitet jeden Durchschuss. Der schwere Endschlag kommt erst am Hindernis. Die Richtungswarnung des Kernläufers senkt den Pegel der Einschläge vorübergehend.

**Anmarsch.** Auf der Kuhweide führen 13 Klauenjäger die 68 Angreifer des «Alpabzugs» durch das Westgatter an. In der zweiten Herde kommen 11 der 32 Gegner als Kernläufer vom Ostgatter. Das Rasseln warnt vor ihrem Anlauf. Der wiederkehrende Nachschub der Weide nutzt denselben Zugang. In den Pyramiden folgt die Westgalerie auf die Sandfront des Sonnenhofs. Am Ausgang kündigt ein Schaben die Patrouille an. Nach dem Sonnensiegel und dem Schalter rücken bei «Fluch der Klingen» zuerst 48 Gegner in acht Spuren an, dann 27 über die Westflanke. Die Flanke folgt nach 2,6 Sekunden Weltzeit oder bereits beim Räumen der Front. Die regulären Gegnerlimits und Reserven gelten weiter.

### Modell und Routen

Ausgangsstand `e900bd9` mit 48 bestandenen Tests. Die Tabelle vergleicht die gezielten Schüsse bei 30, 60 und 120 Hz mit der Unterteilung aus `main.js`. Beide Werkstattproben starten mit einer neuen Karte, nur für die freie Probe entfällt die Westwand. Das gegnerische Geschoss wurde gezielt gestartet. Die Probe bewertet keine Schussentscheidung der KI.

| Probe | Vorher | Nachher |
| --- | --- | --- |
| Rakete x = −15, Legionär hinter der Säule | tot | 65 von 65 LP |
| Zweiter Legionär auf der Einschlagseite bei (−13, 21) | tot | tot, ausschliesslich durch die Druckwelle |
| Rakete x = −9 | Direkttreffer | Direkttreffer |
| Kanone x = −12, Radius 0,53 m | Treffer | Treffer, 0,27 m Abstand zur Säule |
| Kanone x = −12, Radius 1,32 m | Treffer | Kantenkontakt, Ziel unverletzt |
| Kanone x = −11,3, Radius 1,32 m | Treffer | Treffer |
| Werkstatt mit Wand | −4 LP, −7 Rüstung | kein Verlust |
| Werkstatt ohne Wand | −4 LP, −7 Rüstung | −4 LP, −7 Rüstung |

Die Rakete explodierte vorher je nach Zeitschritt bei z = 17,889 oder 18,083 innerhalb der Säule. Jetzt liegt der Ursprung bei z = 18,201, einen Millimeter vor der Fläche. [levels.js](levels.js) prüft in `sweep` und `sweepFace` den Weg der Kugel gegen Flächen, Kanten und Eckpunkte der aktiven Geometrie. [projectiles.js](projectiles.js) ordnet in `contacts` die Treffer bis zum ersten Hindernis. `explode` prüft für konventionelle Explosionen zuerst die Reichweite, dann die freien Strahlen. `hurt` und `damageCore` verarbeiten den Schaden wie bisher.

- **Bestanden** · Node.js 24.15.0, `node --test tests/serious-ted.test.cjs`, 63 von 63 Tests. Darunter Tangenten, niedrige Durchgänge, Rampen, Deckung im Phasenwechsel, Trefferreihenfolge, Pool, 400er-Grenze, getrennte Weltzeit, Eingabe, Waffenwechsel, die lokalen Three.js-Modelle und beide neuen Formationen.
- **Bestanden** · 78 von 78 Pilotenläufen mit 0,55, 1 und 1,55. Pro Stufe acht Missionen, acht Nebenwege, Halle und Galerie separat sowie sechs Schleusenfolgen und beide Fluchtstege. Auf Stufe 1 dauerte der direkte Bauernhoflauf 111 Sekunden, der Weg über die Säge 104 Sekunden, die Halle 130 und die Galerie 139 Sekunden.
- **Erster Versuch fehlgeschlagen, Wiederholung bestanden** · Der bisherige Pilot verlor auf 1,55 den Gipfelpass nach beiden Anfahrten. In den grossen Gruppen am Pass bevorzugt er jetzt den durchschlagenden Laser vor den Raketen. Damit erreichte er das Ziel mit 100 bzw. 22 LP. Ausrüstung, Schwierigkeitsgrad und Siegbedingungen blieben gleich. Die Läufe belegen die Lösbarkeit mit regulärer Ausrüstung. Sie messen keine menschliche Reaktionszeit.

### Browser und Aufnahme

**Bestanden** · [Browserprüfung](../tests/serious-ted.browser.py) mit Playwright, Chrome 159 unter Windows, lokalem HTTP-Unterpfad und Dateistart. Geprüft wurden unter anderem Maus und Tastatur, Touch-Emulation in beiden Ausrichtungen, Abbruch einer Berührung, Loslassen ausserhalb der Taste mit Automatikfeuer, Fokusverlust, Kamera mit normaler und reduzierter Bewegung sowie das Web-Audio-Signal. Vor der Korrektur löste ein abgebrochener Fingerdruck einen Schuss aus und die Automatik lud beim Loslassen mit Ziel im Visier weiter. Beide Fälle sind als Browserprüfungen enthalten.

Bei 1280 × 720 und einer AMD Radeon 740M über ANGLE/D3D11 erreichte Chrome im Raster mit 64, 128 und 300 Gegnern 60,2, 60,1 und 60,2 Bilder/s. Der Anmarsch mit 300 Gegnern erreichte 60,1 Bilder/s. Mit 72 Abschüssen und Nachschub blieben mindestens 288 Gegner aktiv, bei 60,2 Bildern/s und einem 95. Perzentil der Bildzeit von 17,8 ms. Jedes Messfenster dauerte fünf Sekunden.

Die [Vergleichsaufnahme](../tests/serious-ted-film.py) lässt sich im Repository-Stamm erzeugen. Sie zeigt zwei Schüsse aus derselben Position im Sonnenhof bei x = −12. Für den Vergleich steht das Ziel im Labormodus auf der Kampagnenkarte still. Der erste Schuss nutzt exakt die Mindestgrösse, der zweite die volle Ladung. Die Flugphasen laufen mit einem Viertel des Tempos. Die Draufsicht verwendet die physikalischen Radien.

```powershell
python tests/serious-ted-film.py "$env:TEMP\Schiffskanone-Sonnenhof.webm" cannon
```

**Nicht geprüft** · Physisches Touchgerät, subjektive Klangbalance nach Gehör und veröffentlichte Website. Die Messung am Web-Audio-Ausgang belegt ein Signal und die Kanalverteilung.

## Prüfung vom 18. Dezember 2026

Der Umbau von Wegführung, Kettensäge und Gegnerreaktionen basiert auf `de30eac`. Die früheren Vergleichsaufnahmen und die Ausgangsmessung stammen vom Stand `93820b7`. Während der Arbeit wurde der Remaster auf `5de3bbc` aktualisiert. Die abschliessende Browserprüfung verwendet den aktualisierten Katalog und die WebGL-Fehleranzeige. Der Schalter `?test` stellt in einer Testseite zusätzlich `window.seriousTed` mit Zugriff auf Spielstart und Renderer bereit.

### Reproduzieren

Im Stammverzeichnis des Repositorys unter Windows mit Node.js, Python, Playwright und Chrome ausführen. Die Zielverzeichnisse für Aufnahmen liegen ausserhalb der Website. Die Umgebungsvariable ist nur für das Speichern der Browseraufnahmen nötig.

```powershell
node --test tests/serious-ted.test.cjs
node tests/serious-ted-route.cjs 0.55 routes
node tests/serious-ted-route.cjs 1 routes
node tests/serious-ted-route.cjs 1.55 routes
node tests/serious-ted-route.cjs 0.55
node tests/serious-ted-route.cjs 1
node tests/serious-ted-route.cjs 1.55
foreach ($d in '0.55', '1', '1.55') {
    node tests/serious-ted-route.cjs $d pyramids
    node tests/serious-ted-route.cjs $d explore
}
$env:SERIOUS_TED_SHOTS = "$env:TEMP\serious-ted-pruefung\nachher"
New-Item -ItemType Directory -Force -Path $env:SERIOUS_TED_SHOTS
python tests/serious-ted.browser.py
python tests/serious-ted-gallery.py "$env:TEMP\serious-ted-pruefung\abnahme" guns actors maps action reactions
python tests/serious-ted-gallery.py "$env:TEMP\serious-ted-pruefung\bewegung" sequences assault
python tests/serious-ted-film.py "$env:TEMP\serious-ted-pruefung\saege.webm" saw
python tests/serious-ted-film.py "$env:TEMP\serious-ted-pruefung\westgalerie.webm" gallery
```

### Spielablauf und Bildkontrolle

- Im aktuellen Durchlauf bestanden 48 von 48 Tests. Die neun zusätzlichen Prüfungen decken beide Zugänge zur Weide, den freiwilligen Köder, Verfolger im Speicherstand, beide Wege durchs Grab, gedeckte Stege, die drei Wehrschwellen, die Kettensäge, Trefferreaktionen, Flugraum, Abstürze und die Begrenzung der Überreste ab.
- Bei den [Tests für Spiellogik und Modelle](../tests/serious-ted.test.cjs) bestanden vor dem Umbau 25 von 25 Tests und beim ersten Remaster 34 von 34. Nach der Überarbeitung des Anmarschs und der Partikeleffekte bestanden 39 Tests. Fünf zusätzliche Tests prüfen Breite und Tiefe der Wellen bis 300 Gegner, Treffer bei Anstürmen, Abstände im Nahkampf, Teleportation, wiederverwendete Gegner sowie die Höchstzahl der Rauchflächen und das Abreissen des Feuerstrahls. Die bisherigen Tests prüfen unter anderem die unveränderten Waffenwerte, die Schusszeiten beider Feuermodi mit und ohne Überladung, die Griff- und Mündungshierarchien, unabhängige Trommeln und Verschlüsse, Waffenwechsel, Minigun, Energieziele, Gelände, Flugwege und alte Kontrollpunkte. Die Bewegungsproben verwenden die lokalen Three.js-Modelle bei simulierten 30, 60, 120 und 144 Bildern pro Sekunde.
- Der [Testpilot](../tests/serious-ted-route.cjs) beendete alle 48 regulären und gesonderten Prüfungen der Schleusen und Fluchtstege. Für jede Schwierigkeit liefen die acht Missionen sowie separat die sechs Schleusenfolgen `012`, `021`, `102`, `120`, `201`, `210` und die beiden Wege `ramp` und `express`. Die Fluchtvarianten laden den gespeicherten Zustand vor der zweiten Frist erneut. Der Pilot benutzt reguläre Eingaben und setzt die Blickrichtung. Seine Zielgenauigkeit lässt keinen Rückschluss auf die Schwierigkeit für Menschen zu.
- Hinzu kamen sechs Läufe durch die Pyramiden (Halle und Westgalerie auf drei Stufen) und 24 über die Nebenwege. Insgesamt erreichte der Pilot in der abschliessenden Prüfung 78 von 78 Mal den Ausgang. Die Reihe `explore` benutzt unter anderem die Werkstatt mit der Kettensäge, das Flussbett, die Liefergasse, den Weg unter dem Viadukt und die Wartungsseite auf dem Schiff. Der Test prüft, ob die Abzweigungen wirklich benutzt wurden. Der Pilot weicht auf den offenen Flanken der Weide, des Passes und der Kommandobrücke weiter aus. Die Schadenswerte und die Bedingungen für einen Sieg gelten unverändert.
- Die [Chrome-Prüfung](../tests/serious-ted.browser.py) bestand mit lokalem HTTP-Server unter dem Pfad `/spasswebsite/serious-ted/` und beim Dateistart. Sie prüft unter anderem Katalog, Menü, HUD, T.E.D.-NET, Labor, Kampagnenszenen, Wiederaufnahme, Touch und Drehung. Der Ausfall von WebGL 2 wurde zusätzlich durch einen blockierten Kontext simuliert. Die Touch-Prüfung lief in der Browseremulation. Ein physisches Mobilgerät und eine live veröffentlichte GitHub-Pages-Version wurden nicht geprüft.
- Bei der Kettensäge zählt der Browser die Motorstarts während des Feuerns, beobachtet das Ende des Motors bei Waffenwechsel und Fokusverlust und prüft H und die Karte bei ausgeblendetem Richtungspfeil.
- Eine frühere zusätzliche Messung mit einem Web-Audio-Analyser am Spielausgang ergab ein Signal bei allen 26 Waffen, der Warnung des Kernläufers, dem Hülsenaufprall, dem Portal und den drei Musikzuständen Erkundung, Gefecht und Bosskampf. Klangbalance und räumlicher Eindruck wurden nicht nach Gehör bewertet.
- Der aktuelle [Bilderlauf](../tests/serious-ted-gallery.py) liefert 520 JPEGs. Die 391 bisherigen Motive werden durch 13 Ansichten der Wege und Flughöhen und 116 Nah- und Fernansichten von Treffern und Abschüssen aller 29 Typen ergänzt. Darunter sind acht Zeitpunkte je Waffe, fünf längere Folgen mit je zwölf Bildern, alle 29 Gegner, die beiden weiteren Phasen der sieben Bosse, neun Angriffsvorbereitungen, drei Gebiete und eine Übersicht je Mission sowie vier Formationen. Die Kamera und Teile des Spielzustands sind dafür gezielt gesetzt. Die Bilder stammen aus dem Spielrenderer. Nur eine Auswahl liegt in [previews/](previews/).
- Die Parameter `sequences assault` speichern zusätzlich sieben Bildfolgen mit zusammen 468 Bildern. Für jedes Bild laufen acht Simulationsschritte zu je 1/96 Sekunde und zwei Renderdurchgänge. Die Folgen zeigen den Sonnenhof, «Überleben», das brennende Wrack, den Flammenwerfer, den Raketeneinschlag, die Doppelflinte und einen Test mit 300 anrückenden Gegnern. In diesem Test wird die Anzahl vorgegeben. Die Spielsteuerung verteilt und bewegt die Einheiten selbst. Die Figur hat für die Aufnahme Superschutz.
- Bei der Sichtprüfung wurden unter anderem die Unterarme bei grossen Ausholbewegungen, die Sichtbarkeit der Sägezähne, die Führung der Patronen, die Trennung der Bossphasen und die Positionen der Gebäude korrigiert.

### Spielprobe ohne Richtungspfeil

Der [Aufnahmetest](../tests/serious-ted-film.py) zeichnet das 3D-Bild und den Web-Audio-Ausgang als WebM mit VP8 und Opus auf. Menüs und die separat gezeichnete HUD-Ebene fehlen in der Aufnahme. Die Waffenprobe enthält Leerlauf, freies Hochdrehen, Kontakt mit Säurekäfer und Raketenpanzer, einen Fehlschlag und den Waffenwechsel. Der Test prüft Motorlast und Audiosignal getrennt. Die ungeschnittene Runde über die Westgalerie endete nach rund 125 Sekunden mit 370 Abschüssen und dem Missionssieg. Die automatische Zielwahl dreht die Kamera schneller als ein typischer Spieler.

Für den Zeitvergleich lief der Pilot bei Schwierigkeit 1 mit 40 Schritten pro Sekunde. Gemessen wurde, wie lange weder Gegner noch Reserven vorhanden waren. Der Wert umfasst auch Verschnaufpausen und beschreibt diesen Testlauf. Er sagt wenig darüber aus, wie gut ein neuer Spieler den Weg erkennt.

| Abschnitt | Vorher ab `de30eac` | Jetzt |
| --- | ---: | ---: |
| Dorf bis zur Herde | 12,9 s / 177 m | 4,8 s / 65 m |
| Sonnenhof in die Grabhalle | 22,3 s / 305 m einschliesslich Rückweg zum Schalter | 4,2 s / 57 m |
| Grabhalle zum Generator | 16,1 s / 205 m | 6,4 s / 88 m |
| Dschungelstadt nach der dritten Schleuse | rund 12 s / 165 m | 8,0 s / 98 m |

Die längeren Pausen im neuen Durchlauf liegen zwischen zwei frei wählbaren Schleusen (8,6 Sekunden) und beim Anstieg zum Gipfelpass (8,1 Sekunden). Eine eigene Zeitsteuerung löst dort keine Gegner aus.

### Verteilung der Sandfront

Im Vergleich mit dem ersten Remaster `b3440d1` startet die dritte Mission mit denselben 120 Angreifern. Ted bleibt am regulären Startpunkt stehen. Für die Messung laufen 60 Simulationsschritte pro Sekunde ohne Eingabe mit aktivem Superschutz. Pro Achse wird die Differenz zwischen dem 90. und dem 10. Perzentil gemessen. Der Wert beschreibt die mittleren 80 Prozent und wird auf ganze Meter gerundet.

| Zeitpunkt | Breite vorher | Breite jetzt | Tiefe vorher | Tiefe jetzt |
| --- | ---: | ---: | ---: | ---: |
| Start | 63 m | 96 m | 11 m | 47 m |
| Nach 6 Sekunden | 41 m | 80 m | 29 m | 47 m |

Die Bildfolge der Sandfront beginnt näher an den Gegnern, damit auch der Nahkontakt zu sehen ist.

### Leistung im Browser

Chrome unter Windows, AMD Radeon 740M über ANGLE und Direct3D 11, 1280 × 720 Pixel. Der Test stellt in «Überleben» die angegebene Zahl von Gegnern auf, wartet 1,3 Sekunden, erstellt ein Bild und misst dann fünf Sekunden lang die Abstände zwischen HUD-Aktualisierungen. Die Rasterläufe verwenden die feste Aufstellung des bisherigen Tests. Der zusätzliche Anmarsch verwendet `ST.enlist` mit einer gemischten Gruppe aus zwölf Gegnertypen. Das Minimum zählt aktive Gegner während dieses Fensters. Das 95. Perzentil gibt die Zeit an, die 95 % der gemessenen Bildintervalle höchstens benötigten.

| Stand | Gegner beim Start | Minimum aktiv | Bilder | Bilder/s | 95. Perzentil |
| --- | ---: | ---: | ---: | ---: | ---: |
| Vorher | 128 | 128 | 301 | 60,1 | 17,9 ms |
| Vorher | 300 | 298 | 301 | 60,1 | 19,7 ms |
| Erster Remaster · Raster | 300 | 298 | 301 | 60,1 | 18,9 ms |
| Anmarsch-Update · Raster | 64 | 64 | 301 | 60,2 | 17,6 ms |
| Anmarsch-Update · Raster | 128 | 128 | 301 | 60,2 | 17,7 ms |
| Anmarsch-Update · Raster | 300 | 297 | 300 | 60,0 | 18,7 ms |
| Anmarsch-Update · Anmarsch | 300 | 300 | 300 | 60,2 | 18,1 ms |
| Aktuell · Raster | 64 | 64 | 300 | 60,1 | 18,7 ms |
| Aktuell · Raster | 128 | 128 | 300 | 60,1 | 21,3 ms |
| Aktuell · Raster | 300 | 297 | 259 | 51,9 | 30,6 ms |
| Aktuell · Anmarsch | 300 | 300 | 290 | 58,0 | 23,0 ms |
| Aktuell · Anmarsch mit Abstürzen | 300 | 288 | 283 | 56,5 | 26,4 ms |
| Separater Lauf · Raster | 300 | 299 | 281 | 56,1 | 24,2 ms |
| Separater Lauf · Anmarsch | 300 | 300 | 300 | 59,9 | 19,5 ms |
| Separater Lauf · Anmarsch mit Abstürzen | 300 | 288 | 299 | 59,7 | 19,6 ms |

Beim vollständigen Browserlauf («Aktuell») liefen gleichzeitig mehrere Kampagnenprüfungen. Anschliessend wurden die drei Szenen mit 300 Gegnern separat wiederholt. Der Test löst sechsmal zwölf Abschüsse mit Explosionen aus, bevorzugt Fluggegner und füllt freie Plätze nach. Zwischen den Abschüssen und dem Nachschub sinkt die aktive Zahl kurz auf 288. Die Messreihe erlaubt keinen isolierten Vergleich der Kosten eines einzelnen Effekts.

Eine Partie startet auf dem Desktop mit einer Grenze von 200 aktiven Gegnern, bei Touch mit 64. Etwa alle zwei Sekunden passt das Spiel die Grenze an die Bildrate an. Auf dem Desktop reicht sie von 100 bis 300, bei Touch von 32 bis 96. Die Kampagne hält ausstehende Gegner in Reserve. Bei automatischer Grafikqualität ändert sich zusätzlich die Renderauflösung. Die kurzen Messungen auf diesem Rechner sind keine Garantie für andere Geräte, längere Läufe oder alle Kampfsituationen.
