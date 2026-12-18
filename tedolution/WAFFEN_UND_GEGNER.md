# TEDOLUTION – Mehr Gewicht für Waffen und Gegner

**Arbeitsplan vom 18. Dezember 2026 · lokal umgesetzt und geprüft**

Die folgenden Beobachtungen beschreiben den Ausgangsstand. Die [Ergebnisse mit Vergleichswerten, Korrekturen und offenen Prüfungen](UMSETZUNG.md) halten fest, welche Versuchswerte in die lokale Fassung eingeflossen sind.

Als Erstes soll ein kurzer Kampf auf dem Kathedralenplatz zeigen, was ein Treffer wiegt. Ted hebt die Judicator. Der Lauf wird neben der Schulter sichtbar. Beim ersten Schuss drückt der Schaft gegen die Rüstung. Ein Kriecher knickt seitlich ein. Beim gleichen Schuss auf einen Chitinwächter springt ein Splitter von der getroffenen Platte ab, der Wächter marschiert weiter. Der Unterschied muss auch ohne Ton und Schadenszahlen erkennbar sein.

Der erste Vergleich umfasst **Judicator, Bastion und Cathedral**. Sie stehen für Einzeltreffer, anhaltenden Druck und einen schweren Nahkampfschlag. Als Gegenüber dienen Kriecher und Chitinwächter. Die nächste Vergleichsrunde umfasst die Eliten und Gromm. Erst nach diesem Vergleich lohnt sich der Umbau des gesamten Arsenals.

## 1. Was im aktuellen Spiel die Wirkung schmälert

| Beobachtung | Konsequenz für den Umbau |
| --- | --- |
| Auf der Aufnahme `feuer-0.jpg` verdeckt Teds Schulter fast die ganze Judicator. Ein Begleiter füllt den rechten Bildrand. In der Rüstkammer ist das Gewehr gut sichtbar. | Zuerst Kameraposition, Anschlag und Platz des Trupps im Bild vergleichen. Ein dickerer Lauf allein bleibt ebenfalls verdeckt. |
| In [weapons.js](characters/weapons.js) haben die zehn Hauptwaffen ein gemeinsames Grundgehäuse von 22 × 21 cm im Querschnitt. Die Aussenformen unterscheiden sich bereits. | Für jede Waffenfamilie einen anderen tragenden Aufbau entwerfen. Schaft, Aufnahme, Zuführung und Lauf müssen auch im Gegenlicht unterscheidbar sein. |
| Die Hand bewegt sich je nach Waffe unterschiedlich weit. Die gemeinsame Schussbewegung dauert 140 ms, die Trefferreaktion 240 ms. Bei 16 Schuss pro Sekunde setzt die Bastion die Bewegung wiederholt vor dem Ende zurück. | Für jeden Waffentyp einen eigenen Bewegungsverlauf vorsehen. Bei Dauerfeuer geht der erste Rückstoss in eine gehaltene Belastung über. |
| In [combat.js](combat.js) und [ai.js](combat/ai.js) heisst das aktive Schwächefenster `weak`. [invaders.js](characters/invaders.js) fragt für die zusätzliche Öffnung von Kern und Panzerplatten `expose` ab. | Schadensbonus, Anzeige und sichtbare Öffnung aus demselben Zustand ableiten. Eine bloss beschädigte Platte und eine gerade angreifbare Schwäche brauchen unterschiedliche Signale. |
| Auf `boss-kampf-3.jpg` verdeckt der Trupp einen Teil von Gromm. In `boss-4.jpg` ragen Ausrüstung und eine Kiste vor Vorax. Alle drei Auftritte nutzen in [direction.js](direction.js) denselben Grundablauf. | Pro Boss eine eigene Handlung und eine freie Blickachse wählen. Beim Wechsel zurück ins Spiel müssen der Gegner und der erste Angriff lesbar bleiben. |

Die Bildnamen beziehen sich auf die lokale Prüfgalerie `TEDOLUTION-Ausbau-20261218` vom 18. Dezember. Alle folgenden Masse und Zeitangaben für Änderungen sind **Versuchswerte**. Sie werden erst nach einem Vergleich im Gefecht festgelegt.

## 2. Der erste spielbare Vergleich

### A. Das Gewehr im Bild freistellen

Dieselbe Szene dreimal aufnehmen. Ausgangsstand, dann nur mit verändertem Anschlag und Kamera, zuletzt mit neuem Modell. Ted steht an derselben Stelle und zielt auf denselben Gegner. So lässt sich erkennen, ob die Form oder der Blickwinkel den Unterschied macht.

- Die Waffe etwas weiter aussen führen, den Oberkörper zum Schaft drehen und die vordere Schulter beim Zielen senken. Erst danach den seitlichen Kameraversatz in kleinen Schritten testen. Beide Kameraseiten prüfen.
- In Zielhaltung müssen Laufmantel und Mündung neben dem Schulterpanzer zu sehen sein. Zielmitte, anfliegende Geschosse und Angriffswarnungen bleiben frei. Begleiter bei Verdeckung nur für die Kamera ausblenden oder seitlich einordnen.
- An der Kapellentür und hinter niedriger Deckung die Waffe einziehen. Wenn die Mauer den Schuss blockiert, müssen Funken und Spur an dieser Mauer enden. Die Kamera darf keinen Schuss durch eine Ecke ermöglichen.

### B. Drei Waffen mit drei verschiedenen Bewegungen

| Waffe | Modell und Handhaltung | Bewegung, Klang und Treffer |
| --- | --- | --- |
| **Judicator** | Gehäuse mit 27 × 28 cm als erste Variante testen. Breiter Schulteranschlag, gestufter Laufmantel und sichtbarer Verschluss. Griff und Mündung zuerst an den bisherigen Punkten lassen. | Innerhalb von 30–45 ms fährt der Verschluss zurück. Ellbogen und Schulter fangen den Stoss ab. Bis zum nächsten regulären Schuss nach 200 ms ist Ted wieder im Anschlag. Kurzer Knall, tiefer Druck und ein zeitlich abgesetztes Einrasten. |
| **Bastion** | Tiefere Aufhängung, massives Rotorlager, Bügelgriff und seitlicher Gurtkasten. Ted und Martin tragen die Last mit beiden Armen. Beim Schwenken dreht Ted zuerst die Hüfte, dann folgt das Laufbündel. | Der Motor zieht hörbar an. Beim Feuern stemmen sich beide gegen den stetigen Druck. Nach Loslassen laufen Rotor und Gurtmechanik aus, ohne weitere Schüsse auszulösen. Kurze einzelne Metallimpulse bleiben im Motorengeräusch hörbar. |
| **Cathedral** | Breite Kopfaufnahme, abgesetzte Schlagflächen und verstärkter Schaft zwischen den Griffen. Die vordere Hand führt, die hintere holt den Hammer zurück. | Knie und Hüfte laden den Schlag vor. Der Kopf folgt dem Körper verzögert. Erst beim tatsächlichen Kontakt kommen Schlagton, Staub und ein kurzes Abfangen. Ein Fehlschlag hat nur Luftzug und Nachschwung. Der aufgeladene Bodenschlag behält seine eigene Druckwelle. |

Der Test umfasst Ziehen, Feuern oder Schlagen, Bewegung unter Last, Nachladen oder Aufladen, Abbruch, Verstauen und Waffenwechsel. Die vorhandenen Haltepunkte, Mündungen, Nachlademechanismen und Finisher bleiben funktional. Bei Cathedral werden alle drei Kontakte bei 59 %, 62 % und 70 % der jeweiligen Schlagdauer geprüft.

### C. Treffer müssen genau dort wirken, wo sie landen

1. Den berechneten Kontaktpunkt, die Einschlagsrichtung und die getroffene Oberfläche bis zu Ton, Partikeln und Körperreaktion weiterreichen. Bei direkten Treffern müssen Leuchtspur und Einschlag im selben Bild zusammentreffen. Bei fliegenden Geschossen zählt der tatsächliche Aufprall. Die Schadensberechnung bleibt unverzögert.
2. Metall gibt einen hellen Schlag und gerichtete Funken. Chitin platzt in kantigen Splittern auf. Mauerwerk verliert Körner und Staub. Schilde leiten den Impuls zur Kante. Beim Panzerbruch folgt erst der Riss, dann löst sich die betroffene Platte.
3. Leichte Gegner verlieren kurz das Gleichgewicht. Gepanzerte Gegner drehen die getroffene Seite weg. Bei Bossen gibt ein lokales Bauteil nach. Eine sichtbare Reaktion unterbricht keinen laufenden Angriff, solange die Kampfregeln keine Unterbrechung vorsehen.
4. Teds eigener Schuss bleibt nah und mittig. Ferne Treffer und Explosionen klingen aus ihrer tatsächlichen Richtung. Der Kamerastoss nimmt mit der Entfernung ab. Für Serienfeuer gilt eine Obergrenze. Die Kameraerschütterung soll sich unabhängig von der Zielsteuerung reduzieren und abschalten lassen.

## 3. Gegner, die den Raum beherrschen

Ted ist in der Simulation 2,25 m hoch. Zwischen einem 0,92 m grossen Kriecher und dem 5,50 m hohen Vorax liegt bereits ein deutlicher Unterschied. Kleine Gegner bleiben klein. Wie schwer ein Gegner wirkt, zeigen der Abstand seiner Füsse, das Abbremsen, der Blick des Trupps und die Reaktion des Bodens.

| Fraktion | Unverwechselbare Formen und Bewegungen der acht Klassen | Erste Prüfszene |
| --- | --- | --- |
| **Vesperbrut** | Kriecher laufen dicht am Boden, Springer kauern vor dem Satz, Speier blähen den Hals. Chitinwächter schieben eine Schulterplatte vor. Flügeljäger falten sich zum Sturzflug, Brutträger tragen einen pulsierenden Hinterleib. Schattenläufer setzen die Beine lautlos einzeln auf. Die Belagerungsbestie verlagert ihren ganzen Panzer über die vorderen Krallen. | Kathedralentreppe. Kleine Tiere strömen zwischen den Beinen der Bestie hervor. Vor dem Stampfer graben sich zwei Krallen ein. |
| **Aschenlegion** | Aschensoldaten marschieren geordnet. Schildbrecher gehen mit gesenkter Schulter vor, Scharfschützen knien hinter einem langen Visier. Flammenwächter tragen verkohlte Tanks, schwere Legionäre stützen ihre Kanone ab. Der Stab des Resonanzpriesters zeigt die Quelle des Schutzfelds. Zerfetzte Banner kennzeichnen den gefallenen Kommandanten. Der Aschenritter zieht seine Klinge erst im letzten Schritt hoch. | Maschinendom, «Unterbrich die Resonanz». Die Quelle des Schutzfelds muss zwischen den gepanzerten Soldaten zu erkennen sein. |
| **Eisenhorde** | Plünderer laufen vornüber, Schrottschützen stemmen ihre Waffe seitlich ein. Rammer senken einen schweren Keil, Schildträger verankern die Unterkante. Sprungkämpfer landen auf sichtbaren Dämpfern. Mechaniker tragen ausklappbare Werkzeugausleger. Der schwere Brecher holt mit einer übergrossen Armplatte aus. Der Laufpanzer spreizt seine Stützen, bevor das Geschütz zurückschlägt. | Avenue, «Stoppe den Panzerzug». Brecher und Laufpanzer müssen bereits als dunkle Umrisse verschieden wirken. |

Für die 24 Klassen zuerst je eine Seitenansicht und eine Ansicht aus Teds Schulterkamera bei 10 und 20 m vergleichen. Neue Kämme, Banner oder Auspuffrohre dürfen den darunterliegenden Körper bei der automatischen Grössenanpassung nicht verkleinern. Passt die Belagerungsbestie mit ihren breiten Krallen nicht durch die Tür der Kapelle, nimmt sie die Strasse. Dafür die Route ändern und die sichtbaren Gliedmassen an den Engstellen prüfen.

### Drei eigene Bossauftritte

| Boss und aktuelle Spielhöhe | Erster Auftritt | Was sich im Kampf ändert |
| --- | --- | --- |
| **Gromm · 5,20 m** | Ein Stiefel drückt ein Wrack nieder. Die Fräse streift den Asphalt, Funken laufen über die Strasse. Die Kamera fährt am Bein hoch bis zum Cockpit. Gromm senkt die Schultern zum Ansturm. | Nach dem Panzerbruch liegen die Antriebsmodule frei. Der beschädigte Antrieb zieht beim Bremsen nach. Das Ausholen bleibt von der ersten Bewegung an erkennbar. |
| **Vorax · 5,50 m** | Zwei Krallen greifen über die Brückenkante. Erst danach hebt sich der Körper über die Fahrbahn. Beim Aufsetzen federn die sechs Beine nacheinander ein. | Der Kamm spreizt sich passend zum Schwächefenster. Vor dem Beben senkt sich der Körper, Staub rieselt aus den Brückenfugen. Die Kamera zeigt den Boden und einen freien Ausweichweg. |
| **Malachor · 4,85 m** | Vor dem Reaktor schliessen sich die Teile des gebrochenen Nimbus. Die Umgebung wird kurz still. Malachor hebt die Kanone und der Kern zeichnet sich durch die Brustplatten ab. | Phase I zeigt kontrollierte, aufrechte Bewegungen. In Phase II löst sich die Ordnung der Platten und die Erscheinungen treten hervor. In Phase III pulsiert der offene Kern im Rhythmus der angekündigten Überladung. |

Die vorhandenen 4,45 Sekunden pro Auftritt dienen als erster Zeitrahmen. Für die Totale im Querformat etwa 70–75 % der gesamten Bildhöhe und höchstens 90 % der Breite anstreben. Die Filmbalken beanspruchen bereits je 9 % der Höhe. Detailaufnahmen dürfen bewusst enger sein. Kamera gegen Kulisse und bewegte Körper prüfen. Nach Überspringen und beim Laden eines Kontrollpunkts gelten dieselben sicheren Startpositionen, Schadensfenster und Warnzeiten.

## 4. Arbeitsfolge und Abnahme

| Schritt | Umfang | Bedingung für den nächsten Schritt |
| --- | --- | --- |
| 1 · Vergleich aufnehmen | Dieselbe Schussfolge im Bestand und in den beiden Varianten aus Abschnitt 2. Jeweils aus der Spielkamera, in Echtzeit und Zeitlupe. | Die Waffe ist im Gefecht sichtbar. Die drei Bewegungsarten lassen sich auch ohne Ton unterscheiden. |
| 2 · Drei Fraktionen erproben | Chitinwächter und Belagerungsbestie, Aschenritter und Priester, Brecher und Laufpanzer. Gromm als erster vollständiger Bossvergleich. | Klasse und nächster gefährlicher Angriff sind ohne Namensschild erkennbar. Wege und Treffer stimmen mit der sichtbaren Form überein. |
| 3 · Übrige 15 Waffen | Die drei erprobten Bewegungsarten auf die restlichen Waffen übertragen und pro Modell anpassen. | Alle 18 Waffen sind an Profil, Handhaltung und Klang unterscheidbar. Die schnellen Varianten behalten ihre Präzision. |
| 4 · Übrige Klassen und Bosse | Alle 24 Gegnerklassen abschliessen. Vorax und Malachor mit eigenen Auftritten, Phasenwechseln und Reaktionen ausarbeiten. | Kampagne, Begegnungen zwischen den Fraktionen und Hordenmodus funktionieren mit den neuen Formen. |
| 5 · Vergleich und Abnahme | Spieltempo, Eingaben, Ton, Leistung, Speicherstände und Offline-Start prüfen. Vorher-Nachher-Aufnahmen und neue Messwerte dokumentieren. | Die Wirkung ist in der normalen Spielkamera und auf kleinen Bildschirmen sichtbar. Offene Punkte sind mit einer konkreten Szene belegt. |

### Was die übrigen 15 Waffen unterscheidet

| Gruppe | Ausarbeitung |
| --- | --- |
| Gewehre | **Dominion** drückt gleichmässig gegen den Schaft. **Vesper** setzt drei kurze Impulse. Bei **Longinus** gleitet die Schienenaufnahme nach dem Einzelschlag zurück und rastet verzögert ein. |
| Energie und Hitze | Bei **Helios** öffnen sich beim Laden die Kühlringe. **Solaris** stösst eine breite Hitzefront aus. **Infernum** hält den Strahl unter Druck. **Tempest** verbindet die getroffenen Maschinen mit kurzen, verzweigten Entladungen. |
| Granatwerfer und Pistolen | Bei **Tremor** dreht sich die schwere Trommel nach jedem Abschuss weiter. **Sentinel** schlägt aus dem Handgelenk hoch. **Ember** entlüftet nach dem geladenen Schuss. |
| Nahkampf | Bei **Requiem** stockt die Kette beim Kontakt kurz. **Titan** schiebt den Unterarm wie einen Kolben vor. **Vigil** fängt die Klinge rasch ab. **Executor** führt die Axt im weiten Bogen. **Aegis** verlagert das Gewicht hinter den Schild. |

## 5. Technik, Spielbalance und Prüfung

Die geplanten Änderungen haben drei technische Schwerpunkte.

- [Kamera](render.js), [Figuren](characters.js) und [Handgriffe](characters/service.js) bestimmen gemeinsam, wie viel von der Waffe sichtbar bleibt. Das [Bewegungssystem](characters/motion.js) soll die schwere Tragehaltung auch beim Laufen und Feuern berücksichtigen.
- [Schussbahnen](combat/shots.js), [Nahkampf](combat/player.js), [Treffereffekte](effects/pyro.js), [Körper und Panzerteile](effects/remains.js) und [Ton](audio.js) sollen dieselben Kontaktinformationen verwenden.
- [Gegnermodelle](characters/invaders.js), [KI](combat/ai.js), [Trefferregeln](combat.js) und [Warnzeichen](hud.js) müssen die Zeitfenster für Angriff und Schwäche gemeinsam abbilden.

**Die erste Runde verändert keine Waffenwerte, Lebenspunkte, Trefferflächen, Angriffszeiten oder Gegnerzahlen.** Zwei Befunde aus der Simulation verdienen eigene Korrekturen mit separatem Vergleich, weil sie die Spielbalance beeinflussen können.

- **Kadenz.** Im Kurztest bei gehaltenem Abzug kam die Judicator bei 60 Hz auf rund 4,62 statt der vorgesehenen 5 Schuss pro Sekunde. Beim erneuten Setzen der Abklingzeit geht ein Zeitrest verloren. Bei 30, 50, 60 und 144 Hz unter identischen Bedingungen vergleichen. Ziel ist höchstens ein Schuss Differenz in einem gleich langen Zeitfenster nach dem Anlauf und vor dem Nachladen. Zeitreste nur bei weiter gehaltenem Dauerfeuer anrechnen. Nach Loslassen, Wechsel oder Pause darf kein zusätzlicher Schuss entstehen.
- **Sprengwirkung.** Bei einer Tremor-Explosion zwischen zwei Gegnern drückt der aktuelle Impuls beide vom Schützen weg. Die Richtung künftig vom Explosionszentrum ableiten. Die Zuordnung des Abschusses bleibt bei Ted. Zwei gegenüberstehende Ziele, eine Deckung sowie eine frisch gelöste Platte und eine fallende Figur gemeinsam prüfen.

| Prüfung | Abnahmekriterium |
| --- | --- |
| Modell und Hände | Pro Aktion 21 Zeitpunkte prüfen. An den vorgesehenen festen Griffen höchstens 2 cm Abweichung als erster Zielwert. Keine dauerhaften Überschneidungen mit Kopf, Schulter, Rückenhalterung oder Boden. Auch Martin mit der Bastion prüfen. |
| Sicht und Treffer | Beide Schultern bei 1366 × 768 und 667 × 375, zusätzlich Touch bei 844 × 390. Nahdistanz, Treppe, Tür, Deckung, freie Fläche und dichter Schwarm. Treffer auf Panzer, Körper und Schild klar trennen. |
| Ton und Bewegung | Dieselben kurzen Szenen einmal stumm und einmal mit Ton bei vergleichbarer Lautstärke beurteilen. Schwere Waffen müssen ohne starkes Kamerawackeln überzeugen. Funk, Parade und Ausweichwarnung bleiben verständlich. |
| Gegner und Bosse | Jede Fraktion einzeln und an der letzten Bastion zusammen prüfen. Bei Bossen Auftritt, Überspringen, erste Attacke, Phasenwechsel, Schwächefenster, Niederlage und Neustart aufnehmen. Sichtbare Trefferzonen müssen mit den tatsächlichen Kollisionsflächen übereinstimmen. |
| Leistung und Spielfluss | [Bisheriger Vergleichswert](PLAN.md) auf der Radeon 740M am Kathedralenplatz rund 59 FPS über sechs Sekunden. Unter gleichen Bedingungen dreimal vor und nach dem Umbau messen. Zusätzlich eine volle Minute an der Bastion und auf einem echten Mobilgerät prüfen. Bei mehr als 10 % Verlust zuerst entfernte Details und Partikel reduzieren. |
| Regression | [Modelltests](tests/characters.html), [Kampftests](tests/combat.test.mjs), [Physiktests](tests/effects.test.mjs), [Geometrie](world/geometry.test.mjs) und [Browserlauf](tests/browser.py) erweitern. Alle 43 Ziele, drei Arenen, bestehende Spielstände, Touch-Layout und Offline-Datei erneut prüfen. |

**Entscheidung nach dem Prototyp**

Zeigt schon der veränderte Anschlag genug von der Judicator, bleibt die Kamera dort. Die zusätzliche Masse kommt dann aus Gehäuse, Schulterbewegung und Trefferreaktion. Verdrängt die Waffe das Ziel oder die Warnzeichen, wird zuerst ihre Haltung korrigiert. Grössere Trefferflächen und stärkere Gegner wären eine eigene Balanceentscheidung.

[Spielanleitung](README.md) · [Waffenwerte und Angriffsmuster](BALANCING.md) · [Modellbau](characters/README.md) · [Physik](effects/README.md) · [Ton](AUDIO.md)
