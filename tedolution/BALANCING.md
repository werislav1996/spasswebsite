# TEDOLUTION · Kampfbalance

Stand 18. Dezember 2026. Alle Grundwerte gelten für **Veteran**, ohne Hordenverbesserungen. LP bezeichnet Lebenspunkte. Zeiten beziehen sich auf die Simulation. Wenn ein Angriff angekündigt wird, kommt die Vorbereitung zur Pause zwischen zwei Angriffen hinzu. Schussraten sind nominell. Ladung, Anlauf, Nachladen und Zeitschritte beeinflussen die tatsächlich erreichbare Kadenz.

Die Werte stammen aus [Arsenal und Fraktionen](combat/arsenal.js), [Kampfsimulation](combat.js), [Steuerung und Nahkampf](combat/player.js), [Schussprüfung](combat/shots.js), [KI](combat/ai.js) und [Missionsablauf](mission.js). Das [Messprotokoll](combat/README.md) trennt automatische Durchläufe von noch offenen Gerätetests und der Spielzeit beim ersten Durchspielen.

## Was Ted am Leben hält

Ted beginnt mit **100 LP und drei Rüstungssegmenten zu je 25 Punkten**. Auf Veteran halten volle Lebenspunkte und intakte Panzerung zusammen 175 unmodifizierte Schadenspunkte aus. Die Rüstung nimmt zuerst den Schaden auf. Was ein Segment übersteigt, geht direkt an das nächste Segment oder an die Lebenspunkte. Ein aktives Schutzfeld lässt 27 % des Schadens durch.

| Aktion | Wirkung | Zeit oder Bedingung |
| --- | --- | --- |
| Block | 22 % des normalen Nahkampfschadens bleiben übrig. Aegis wehrt ihn vollständig ab und lässt 38 % gewöhnlichen Fernschadens durch. | Schwere Angriffe umgehen den Block. |
| Perfekte Parade | +0,7 Segmente, 0,35 s Schutz, 1,35 s Schwachstelle am Angreifer. Gewöhnliche Gegner taumeln. | Innerhalb des Eingabefensters zu Beginn des Blocks gegen einen normalen Nahkampftreffer. |
| Ausweichen | Schritt in Bewegungsrichtung oder rückwärts aus dem Stand. Im Sprint rollt Ted. | 0,55 s Bewegung, während der ersten 86 % geschützt. Frühestens nach 0,92 s erneut möglich. |
| Konter | Der nächste Nahkampfangriff verursacht ×2,3 Schaden. | 1,35 s nach perfekter Parade oder perfektem Ausweichen. |
| Finisher | +1 Segment bei erfolgreichem Kontakt. Zwei Abläufe pro Nahkampfwaffe, abhängig von Grösse und Eliteklasse des Ziels. | Unter 3,15 m bis zum Zielrand, höchstens 34 % LP oder mehr als 0,6 s Restbetäubung. Bosse sind ausgeschlossen. |
| Medikit | +52 LP bis höchstens 100 LP. | Pro Anwendung wird nur bei fehlenden LP ein Medikit verbraucht. |
| Schutzimpuls | Bis 190 Schaden in 9 m Umkreis. Jeder lebende Truppangehörige erhält 1 Segment und 3 s Schutzfeld. | 35 s Wiederaufladung. |
| Wiederbelebung | 61 % der maximalen LP, 1 Segment und 2 s Schutzfeld für den Kameraden. | Unter 2,6 m zum Körperrand und freie Sicht. Hat Vorrang vor einem Finisher. |
| Versorgung | Stellt den Trupp wieder her, füllt die Magazine und Vorräte auf und hebt Wärmesperren auf. | Bei voller Versorgung an Missionskontrollpunkten, Waffenstationen und zwischen Hordenwellen. |

Ein Treffer schützt Ted für 0,26 s vor weiteren Treffern, ein schwerer für 0,5 s. Kleine Finisher dauern 0,88 s mit Kontakt nach 51 % der Bewegung, schwere 1,06 s mit Kontakt nach 68 %. Ted und Ziel drehen sich zueinander. Der reservierte Gegner bleibt bis zum Kontakt vor Fremdschaden geschützt.

## Schwierigkeit und Reaktionsfenster

| Stufe | Schaden an Ted | Gegner-LP | Reserve | Granaten / Medikits | Vorwarnzeit | Gegnerpause | Zusatzgegner je regulärer Kampagnenwelle |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Rekrut | ×0,59 | ×0,83 | ×1,45 | 4 / 2 | ×1,17 | ×1,20 | 0 |
| Veteran | ×1 | ×1 | ×1 | 3 / 2 | ×1 | ×1 | 0 |
| Elite | ×1,28 | ×1,07 | ×0,80 | 3 / 1 | ×0,92 | ×0,87 | 1 |
| Kommandant | ×1,55 | ×1,13 | ×0,68 | 3 / 1 | ×0,84 | ×0,73 | 3 |

Die Reserven und Gegner-LP werden nach der Skalierung auf ganze Zahlen gerundet. Die Menge im eingesetzten Magazin bleibt gleich. Die zusätzlichen Einheiten gelten für reguläre Kampagnenwellen ausserhalb der Bosskämpfe. Die Hordenstärke folgt einer eigenen Formel.

| Stufe | Maus (ms) | Controller (ms) | Touch (ms) | Faktor für Zielhilfe |
| --- | ---: | ---: | ---: | ---: |
| Rekrut | 283,8 | 336,6 | 422,4 | ×1,40 |
| Veteran | 215 | 255 | 320 | ×1 |
| Elite | 184,9 | 219,3 | 275,2 | ×0,85 |
| Kommandant | 163,4 | 193,8 | 243,2 | ×0,70 |

Die Fenster gelten ab Beginn der Parade oder des perfekten Ausweichens. Vigil erweitert nur die Parade um 65 ms. Der Kreis kündigt einen parierbaren Hieb an, das gezackte Zeichen einen schweren Angriff. Auf Veteran beträgt die Vorbereitung 0,56 s für normale Hiebe, 0,45 s für gewöhnliches Fernfeuer und 0,94 s für schwere Angriffe. Scharfschützen zielen 1,34 s, Malachors Überladung kündigt sich 1,52 s vorher an. Einfache Bossaktionen dauern in der Vorbereitung 0,75 s.

## Waffen und Treffer

Ted trägt eine der ersten zehn Fernwaffen, Sentinel oder Ember als Seitenwaffe und eine von sechs Nahkampfwaffen. Das Magazin einer einzelnen Waffe wird erst nach Ende der Ladebewegung aus ihrer eigenen Reserve ergänzt. Waffenwechsel, Rollen und Nahkampfschläge können das Nachladen abbrechen.

| Waffe | Schaden | Schuss/s | Meter | Magazin + Reserve | Laden (s) | Einsatz |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Judicator | 31 | 5 | 58 | 30 + 210 | 1,85 | Splitterschaden 8 im Umkreis von 0,94 m, ausgenommen das direkte Ziel |
| Dominion | 23 | 9 | 52 | 72 + 288 | 3 | Unterdrückt Gegner im Umkreis von 3,1 m für 0,75 s |
| Vesper | 30 | 6 | 74 | 27 + 162 | 1,6 | Dreierstoss mit 72 ms zwischen den Schüssen, anschliessend 356 ms Pause |
| Helios | 72 | 2 | 58 | 23 % Wärme | – | Plasma bis 266,4 Schaden, Explosionsradius 1,8 bis 4,5 m |
| Solaris | 162 | 0,8 | 11 | 7 + 42 | 2,4 | Breiter thermischer Kegel mit kräftigem Rückstoss |
| Infernum | 12 | 11 | 13 | 66 + 264 | 2,25 | Enger Feuerkegel und Brandfläche mit 1,55 m Radius |
| Bastion | 16 | 16 | 49 | 112 + 336 | 3,55 | Erster Schuss ab 42 % Drehzahl, volle Drehzahl nach rund 0,56 s |
| Longinus | 166 | 0,93 | 105 | 6 + 42 | 2,45 | Trifft hintereinander bis zu drei Gegner mit 100 %, 84 % und 68 % Schaden |
| Tremor | 154 | 1,15 | 44 | 5 + 25 | 2,6 | Ballistische Sprenggranate, 4,15 m Radius |
| Tempest | 50 | 2,9 | 29 | 16 + 80 | 2,3 | Drei weitere Ziele in jeweils weniger als 7,8 m Entfernung, je Sprung ×0,74 |
| Sentinel | 46 | 3,1 | 44 | 11 + 88 | 1,12 | Einzelschuss pro Betätigung |
| Ember | 24 | 6,5 | 41 | 10,8 % Wärme | – | Schnellfeuer oder in Zielhaltung aufladen, bis 72 Schaden |

**Energie und Feuer.** Die Tabelle zeigt die Wärme eines ungeladenen Schusses. Volle Ladung verdoppelt den Wärmezuwachs. Helios lädt in rund 1,18 s, Ember in rund 0,63 s. Bei 100 % sperrt die Waffe und kühlt mit 35 Prozentpunkten pro Sekunde, bis die Wärme unter 18 % sinkt. Ausserhalb der Sperre sinkt sie bei losgelassenem Abzug oder verstauter Waffe um 23 Prozentpunkte pro Sekunde. Brandflächen halten 2,8 s. Brennende Einheiten erhalten während 2,15 s alle 0,33 s sieben Punkte Grundschaden. Erneuter Feuerkontakt verlängert den Zustand.

**Sprengwirkung und Deckung.** Handgranaten verursachen bis zu 245 Schaden bei 5,4 m Radius. Innerhalb einer Explosion fällt der Schaden linear auf 46 % am Rand ab. Wände unterbrechen Schüsse, Flächenschaden, Kettenblitze und Nahkampfkontakte. Longinus durchschlägt Körper. Die Zielhilfe berücksichtigt nur sichtbare Ziele vor Ted. In Zielhaltung sinkt die Streuung auf 22 % des Grundwerts.

**Trefferzonen.** Bei Schüssen mit Zonenprüfung gelten die obersten 21 % des Kollisionszylinders als kritischer Treffer. Das ergibt ×1,68 Schaden, bei Bossen ×1,35. Laras Markierung erhöht den Schaden um 22 %, eine offene Schwachstelle um 37 %. Gegnerische Schilde lassen ohne offene Schwachstelle 42 % durch.

**Gegnerpanzerung.** Solange Panzerung besteht, lassen gewöhnliche Platten 69 % des Schadens durch, bei Longinus 91 %. Eine volle Platte verliert ihre Wirkung nach 82 Punkten eingehender Belastung, bei Bossen nach 1’050. Kritische Treffer, Titan und offene Schwachstellen umgehen diese Reduktion. Der Schildträger reduziert gewöhnliche Schüsse aus seinem vorderen 120°-Bereich zusätzlich auf 28 %. Tempest wirkt gegen den Laufpanzer und Gromm mit Faktor 1,55.

## Nahkampf

Je Zeile stehen die Werte in der Reihenfolge des ersten, zweiten und dritten Hiebs. Die Kontaktzeit ist der Anteil der jeweiligen Schlagdauer, an dem der Treffer geprüft wird. Der Zielradius erweitert den wirksamen Bogen bei grossen Gegnern.

| Waffe | Grundschaden | Meter | Schadensfaktoren | Winkel (°) | Dauer (s) | Kontakt (%) |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Requiem | 64 | 2,85 | 1 / 1,1 / 1,65 | 112 / 143 / 360 | 0,39 / 0,42 / 0,62 | 38 / 47 / 57 |
| Cathedral | 124 | 3,25 | 1 / 1,24 / 1,78 | 120 / 168 / 360 | 0,74 / 0,82 / 1,05 | 59 / 62 / 70 |
| Titan | 105 | 2,45 | 1 / 1,2 / 1,92 | 77 / 102 / 80 | 0,58 / 0,66 / 0,84 | 46 / 51 / 59 |
| Vigil | 61 | 3,15 | 1,1 / 1 / 1,68 | 68 / 108 / 156 | 0,34 / 0,36 / 0,53 | 40 / 36 / 48 |
| Executor | 94 | 3,45 | 1 / 1,22 / 1,65 | 166 / 198 / 360 | 0,61 / 0,62 / 0,82 | 41 / 46 / 54 |
| Aegis | 53 | 2,55 | 0,92 / 1,17 / 1,66 | 110 / 91 / 157 | 0,39 / 0,3 / 0,5 | 33 / 38 / 45 |

Nach einem Hieb folgen mindestens 55 ms Pause. Innerhalb von 0,89 s kann die Kombo fortgesetzt werden. Ein Sprintangriff und die erste Aegis-Attacke erhalten eine Ramme mit Faktor 1,42. Bei einem Konter entfällt die Ramme. Für diesen Hieb gilt der Konterfaktor 2,3. Cathedral erreicht beim dritten Hieb 5,8 m. Wer in Zielhaltung den Nahkampfangriff hält, lädt diesen Bodenschlag in rund 1,11 s bis auf 8 m und weitere 74 % Schaden auf.

Ted erreicht im Lauf 4,14 m/s, im Sprint 7,05 m/s und beim Zielen 2,4 m/s. Beim Blocken sinkt das Tempo auf 1,68 m/s und während eines Hiebs auf 1,05 m/s. Beim ungezielten Feuern mit Dominion oder Bastion bewegt sich Ted mit 1,56 m/s. Niedrige Deckung bis 1,32 m übersteigt er bei mehr als 40 % Ausschlag in 0,67 s mit höchstens 6,7 m/s. Der Anlaufwinkel, die Tiefe der Deckung und Teds Radius bestimmen, ob er den freien Auslauf erreichen kann.

## Trupp und Zielwahl

Die Begleiter verwenden eigene Angriffswerte. Ein automatischer Schuss von Martin hat deshalb andere Werte als Teds Bastion. Jedes Rüstungssegment der Begleiter und Verteidiger hält 20 Punkte aus.

| Einheit | LP | Segmente | Fernschaden / Pause | Nahschaden / Bewegung | Auftrag |
| --- | ---: | ---: | --- | --- | --- |
| Martin | 138 | 3 | 3,1 / 0,19 s | 18 / 0,89 s | Priorisiert Gruppen und grosse Ziele. Bei gefährdetem Trupp alle 22 s bis zu 0,45 Segmente und 3 s Schild für lebende Kameraden innerhalb von 13 m. |
| Diana | 113 | 3 | 6 / 0,54 s | 15 / 0,62 s | Priorisiert Nahkämpfer und laufende Angriffe. Springt aus 4 bis 10 m Entfernung in 0,55 s an das Ziel. |
| Lara | 100 | 3 | 32 / 1,87 s | – | Priorisiert Schützen und Eliten. Alle 9 s markiert sie ein Ziel für 6 s und tarnt sich für 4 s. Unter 6 m wechselt sie zur Seitenwaffe. |
| Verteidiger | 84 | 1 | 8 / 0,78 s | – | Halten eine Stellung am Einsatzort. |

Ted und die Verteidiger sind verbündet. Vesperbrut, Aschenlegion und Eisenhorde greifen einander und beide verbündeten Gruppen an. Einheiten berücksichtigen Entfernung, frühere Angreifer, Verluste in der Nähe und ihr bisheriges Ziel. Die normale Sichtweite beträgt 35 m, bei Scharfschützen 51 m und bei Bossen 70 m. Schussgeräusche werden innerhalb von 21 m berücksichtigt. Die zuletzt bekannte Position bleibt 3,4 s relevant.

## Gegnerklassen

Die Reichweite bezeichnet den Grundwert für gewöhnliche Angriffe. Für Sturmangriffe, Flächenwirkung und Unterstützungsfähigkeiten gelten eigene Entfernungen. Der Schaden pro Angriff steht vor Schwierigkeitsgrad, Schadensabfall und Verteidigung.

### Vesperbrut

| Einheit | LP | Panzerung | m/s | Schaden | Meter | Pause (s) | Verhalten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Kriecher | 65 | 0 | 4,25 | 9 | 1,25 | 1,48 | Flankiert und überwindet Barrieren unter 1,6 m |
| Springer | 81 | 0 | 4,05 | 13 | 1,48 | 1,85 | Sprung aus 3,6 bis 9 m Entfernung |
| Speier | 93 | 0 | 2,68 | 14 | 23 | 2,68 | Säuregeschoss mit 1,5 m Explosionsradius |
| Chitinwächter | 184 | 2 | 2,78 | 18 | 2,15 | 2,2 | Schwerer Überkopfhieb |
| Flügeljäger | 87 | 0 | 4,98 | 14 | 2 | 2,06 | Sinkt unter 3,8 m Distanz zum Angriff ab |
| Brutträger | 201 | 1 | 1,9 | 14 | 1,94 | 2,65 | Bis zu zweimal zwei Kriecher, mindestens 7 s Abstand |
| Schattenläufer | 124 | 0 | 4,62 | 15 | 1,79 | 1,7 | 3,4 s Tarnung im Abstand von 8 s, Treffer beenden sie |
| Belagerungsbestie | 457 | 3 | 2,51 | 26 | 3,1 | 2,68 | Schwerer Stampfer mit 4 m Radius |

### Aschenlegion

| Einheit | LP | Panzerung | m/s | Schaden | Meter | Pause (s) | Verhalten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Aschensoldat | 125 | 1 | 2,78 | 9 | 24 | 1,95 | Gewehrfeuer und Deckung |
| Schildbrecher | 221 | 2 | 2,65 | 20 | 2,35 | 2,46 | Schwerer Hieb, der den Block durchbricht |
| Scharfschütze | 97 | 0 | 2,35 | 23 | 44 | 3,7 | Lange angekündigter Präzisionsschuss |
| Flammenwächter | 146 | 1 | 2,9 | 11 | 12 | 2,7 | Kegel und Brandfläche mit 2,3 m Radius |
| Schwerer Legionär | 223 | 2 | 2,13 | 12 | 29 | 2,84 | Explosivgeschoss mit 2,3 m Radius |
| Resonanzpriester | 140 | 1 | 2,36 | 10 | 21 | 2,42 | Alle 5 s 0,5 Segmente und 3 s Schutz für einen Verbündeten |
| Gefallener Kommandant | 212 | 2 | 2,73 | 12 | 23 | 2,2 | Alle 7 s gemeinsames Ziel und 4 s lang auf 60 % verkürzte Pausen |
| Aschenritter | 335 | 3 | 3,5 | 23 | 2,58 | 1,9 | Nach jedem ungeraden Hieb nur 0,24 s Pause |

### Eisenhorde

| Einheit | LP | Panzerung | m/s | Schaden | Meter | Pause (s) | Verhalten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Plünderer | 95 | 0 | 3,74 | 12 | 1,61 | 1,57 | Direkter Vorstoss in den Nahkampf |
| Schrottschütze | 112 | 1 | 2,92 | 7 | 19 | 1,82 | Vier Streugeschosse pro Salve |
| Rammer | 192 | 1 | 3,39 | 18 | 2 | 2,6 | Sturmangriff aus 3 bis 14 m Entfernung |
| Schildträger | 193 | 2 | 2,36 | 16 | 2,19 | 2,15 | Frontaler Schild bei intakter Panzerung |
| Sprungkämpfer | 135 | 1 | 3,49 | 16 | 1,93 | 2,29 | Mechanischer Sprung mit 4,7 s Wiederaufladung |
| Mechaniker | 101 | 0 | 2,79 | 9 | 16 | 2,24 | Alle 5 s bis zu 45 LP für einen gepanzerten Verbündeten |
| Schwerer Brecher | 289 | 2 | 2,53 | 23 | 2,5 | 2,49 | Schwerer Überkopfhieb |
| Laufpanzer | 490 | 3 | 1,96 | 20 | 32 | 2,82 | Unter 5 m Stampfer mit 4 m Radius, sonst Geschütz |

## Bosse

| Einheit | LP | Panzerung | m/s | Schaden | Meter | Pause (s) | Verhalten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gromm – Der Eisenfürst | 5500 | 3 | 2,82 | 26 | 3,8 | 2,22 | Eisenhorde · zwei Phasen |
| Vorax – Die Belagerungsbrut | 6700 | 3 | 3,15 | 25 | 4,5 | 2,08 | Vesperbrut · zwei Phasen |
| Malachor – Der Aschenregent | 9500 | 3 | 3,24 | 27 | 3,8 | 2,04 | Aschenlegion · drei Phasen |

| Boss | Phase und Beginn | Reguläre Angriffsfolge |
| --- | --- | --- |
| Gromm | I · Beginn | Ansturm → Stampfer → Rundumschlag → Kanone |
| Gromm | II · unter 51 % LP | Ansturm → Rundumschlag → Kanone → Ansturm → Stampfer |
| Vorax | I · Beginn | Beben → Ansturm → Kriecher rufen → Säure |
| Vorax | II · unter 51 % LP | Springer rufen → Ansturm → Beben → Säure → Ansturm |
| Malachor | I · Beginn | Kanone → Hieb → Impuls → Stampfer |
| Malachor | II · unter 67 % LP | Ansturm → Hieb → Rundumschlag → Energiekugeln → Hieb |
| Malachor | III · unter 33 % LP | Überladung → Hieb → Impuls → Rundumschlag → Überladung → Ansturm |

Ab Phase II steigt das Verfolgungstempo um 36 %. Die reguläre Angriffspause fällt auf 77 %. Jeder Phasenwechsel unterbricht den bisherigen Angriff, entfernt die Panzerung und öffnet eine Schwachstelle für 1,6 s. Nach einer Attacke ist Vorax 1,55 s verwundbarer, Gromm und Malachor jeweils 0,78 s. Nach Ende eines Ansturms gilt ein Fenster von 1,35 s. Andere Einheiten verursachen bei Bossen 55 % ihres sonstigen Schadens und können sie höchstens auf 1 LP bringen. Ted muss den letzten Treffer selbst landen.

Der reguläre Ablauf kann sich je nach Entfernung ändern. Bei mehr als 9 m ersetzen die Bosse bestimmte Nahkampfangriffe durch einen Ansturm. Dieser beginnt aus höchstens 17 m zuzüglich Zielradius und dauert bis zu 0,79 s bei 19 m/s. Stampfer, Rundumschlag, Beben und Überladung haben Radien von 6,2 m, 6,6 m, 7,5 m und 10,3 m.

Vorax ruft zwei Kreaturen, wenn noch weniger als neun Einheiten seiner Fraktion leben. Malachor kann ab Phase II zwei Erscheinungen mit je 74 LP rufen, wenn sich im Umkreis von 12 m kein lebender Verbündeter befindet. Er prüft dies alle 14 s, in Phase III alle 10 s. Dann erhält er zugleich ein dreisekündiges Schutzfeld, das beim Angriff endet. Ab Phase II folgt auf jede ungerade Attacke eine Pause von nur 0,24 s.

## Kampagne und Hordenmodus

Die folgende Zählung umfasst die im Missionsskript vorgesehenen Gruppen einschliesslich der drei Bosse. Nachträglich beschworene Gegner und die Verstärkung auf Elite und Kommandant kommen hinzu.

| Gebiet | Wellen | Einheiten | Haltezeiten | Schwerpunkt |
| --- | ---: | ---: | ---: | --- |
| Landung | 8 | 43 | 25 s | Leitfeuer und Evakuierung |
| Kathedralenplatz | 14 | 94 | 56 s | Vorhut, Schleuse und Portal |
| Avenue | 8 | 59 | – | Front, Panzerzug und Gromm |
| Brücke | 9 | 63 | 57 s | Magnetanker und Vorax |
| Maschinendom | 13 | 84 | 45 s | Drei Verteiler |
| Bastion | 11 | 138 | 48 s + 39 s | Synchronisation und letzte Linie |
| Reaktorplattform | 9 | 55 | – | Zwei Verriegelungen, Malachor und Orbitalgeschütze |

Die Haltezeit läuft nur im goldenen Kreis. Die Radien betragen am Landeplatz 7 m, an der Kapellentreppe 5 m, auf der Brücke erst 6 m und im Stellwerk 3,6 m, im Turbinenraum 3,6 m und an der Bastion erst 7 m und dann 6 m. Der Wechsel zum Stellwerk erfolgt nach 28,5 s innerhalb derselben Verteidigung. Nach Ablauf müssen die verbliebenen Gegner der vorgesehenen Wellen fallen. Die Grafikstufen Niedrig, Mittel, Hoch und Ultra begrenzen die reguläre gleichzeitige Aufstellung auf 10, 14, 19 und 24 Feinde. Beschworene Einheiten können diesen Wert zeitweise überschreiten.

Nach dem Kampagnensieg stehen Kathedralenplatz, Brücke und Reaktorplattform für die Horde zur Verfügung. Eine Welle enthält fünf reguläre Gegner plus zwei je Wellennummer, höchstens 50. Jede fünfte Welle fügt abwechselnd Gromm, Vorax und Malachor hinzu. Pro überstandener Welle steht eine von drei angebotenen Verbesserungen für den laufenden Einsatz zur Wahl.

| Verbesserung | Wirkung pro gewählter Stufe |
| --- | --- |
| Geschossschaden | +14 % des Grundwerts, auch für Handgranaten |
| Feuerrate | +13 % auf den Kadenzfaktor |
| Panzerung | +4 Punkte pro Segment bei Ted |
| Nachladen | +20 % auf das Nachladetempo |
| Impulsaufladung | +20 % auf das Wiederaufladetempo |
| Nahkampfkraft | +18 % des Grundwerts |
| Granatenvorrat | +1 Granate bei Versorgung, höchstens fünf zusätzliche |
| Truppunterstützung | +16 % auf den Schaden der drei Begleiter |

Die Zuschläge einer Kategorie addieren sich auf den jeweiligen Grundwert. Zwei Nachladestufen teilen die ursprüngliche Ladezeit durch 1,4. Bei perfekter Parade pausiert die Simulation für 75 ms. Perfektes Ausweichen und Finisher senken die Simulationsgeschwindigkeit für 0,39 s beziehungsweise 0,49 s auf 42 %.
