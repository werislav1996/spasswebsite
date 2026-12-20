# BLACK, WHITE & TED · Kampf und Spielbalance

Stand 18. Dezember 2026. Die Simulation läuft in [combat/game.js](combat/game.js) mit 60 festen Schritten pro Spielsekunde. [Datenblatt](combat/rules.js), [Wertungen](combat/scoring.js), [Bossmuster](combat/patterns.js) und [Aufgaben](combat/challenges.js) enthalten die verwendeten Zahlen. Die Uhr hält im Trefferstopp an. Die unten genannten Zeiten messen Spielzeit ohne Titelpanels, Pausen und Trefferstopp.

## Der erste Treffer

Ein gültiger Kontakt braucht ein aktives Zeitfenster, Reichweite, Richtung, passende Höhe und freie Sicht. Jeder Angriff merkt sich seine bereits getroffenen Körper. Bei Specials beginnt für jeden Puls ein separates Fenster. Werden mehrere Gegner gleichzeitig getroffen, gilt die längste verbleibende Trefferpause. Neue Tastendrücke bleiben währenddessen erhalten. Der Puffer reicht 175 ms ab Wiederaufnahme. Eine Eingabe im letzten Drittel der Erholung kann die nächste Aktion verknüpfen. Ab dem Kontakt lässt sich ein normaler Angriff mit einer Rolle abbrechen.

| Grundbewegung | Kontakt ab–bis | Gesamtdauer | Reichweite | Schaden | Hitstop |
|---|---:|---:|---:|---:|---:|
| Leicht | 92–184 ms | 315 ms | 2,18 m | 12 | 36 ms |
| Zweiter Hieb | 110–205 ms | 330 ms | 2,35 m | 14 | 42 ms |
| Abschluss | 170–268 ms | 460 ms | 2,52 m | 19 | 48 ms |
| Schwer | 185–320 ms | 560 ms | 2,65 m | 27 | 76 ms |
| Aufgeladen | 145–350 ms | 630 ms | 3,22 m | 48 | 88 ms |
| Aufwärtshieb | 104–204 ms | 345 ms | 2,56 m | 9 | 62 ms |
| Luftangriff | 68–149 ms | 259 ms | 2,75 m | ab 10 | 41 ms |
| Sturzschlag | 126–268 ms | 490 ms | 3,48 m | 32 | 85 ms |
| Ausweichschlag | 80–200 ms | 380 ms | 2,95 m | 20 | 41 ms |
| Konter | 45–220 ms | 380 ms | 3,05 m | 32 | 75 ms |

Halten ab 380 ms lädt den schweren Angriff auf. Nach 800 ms löst er selbst aus. Die Uhr für den eigentlichen Schlag beginnt beim Loslassen oder Auslösen. Waffe und Figur verändern Tempo, Reichweite und Kraft. Bei 60 Hz fallen Beginn und Ende auf den nächsten passenden Simulationsschritt. Die sichtbare Animation liest die tatsächlichen Kontaktzeiten des jeweiligen Körpers. Die Trefferprüfung arbeitet mit einem gerichteten räumlichen Volumen. Einzeln kollidierende Finger oder Werkzeugkanten werden nicht simuliert.

## Bodenfolgen und Rollabschluss

[Die zwölf Aktionen](combat/rules.js) haben eigene Trefferfenster und Bewegungsbereiche. [routes.js](combat/routes.js) unterscheidet den ersten und zweiten bestätigten schnellen Bodentreffer. Ein verfehlter oder abgewehrter Schlag öffnet keine eigene Folge. Nach dem Einzelkontakt muss das Ausgangsziel noch leben. Die zweite Folge benötigt zwei bestätigte Treffer und darf die Gegner wechseln. Die Kettenfrist beträgt 730 ms. Ein kurzes Antippen von Schwer reicht. Bei langsamen Waffen beginnt die Anzeige erst, wenn der 175-ms-Puffer bis zum frühesten erlaubten Anschluss reicht. Während der Rolle wird die Wahl ab 110 ms bis zum Rollenende separat gemerkt. Konter, Sprung mit Schwer, Spezialzweige und die vorhandenen Griffaktionen behalten Vorrang.

[Wertung](combat/scoring.js) führt die drei Wege als eigene Familien. Mehrere Ziele im selben Abschluss erhöhen die Zahl der Treffer, erzeugen aber keinen neuen Wechsel innerhalb der Aktion. Der erste Kontakt oder das erste Geschoss verbraucht höchstens einen Haltbarkeitspunkt pro Aktion. Bei den ersten beiden schnellen Schlägen ist der zusätzliche Federhub auf 5,5 und der Schub von Boxhandschuh bzw. goldener Dose auf 7 begrenzt. So bleibt das Ziel für den Abschluss erreichbar. Die letzte Technik behält ihre volle Wirkung. Ein Rangierstoss kann eine Maschine auslösen. Nur der eigentliche Wurf bringt die zugehörige Wurfwertung.

## Vier Stile

| Figur | Leben | Bewegung | Dauerfaktor | Kraft | Konterfenster | Eigenheit |
|---|---:|---:|---:|---:|---:|---|
| Martin | 160 | 5,70 m/s | 1,00 | 1,17 | 160 ms | 30 % mehr Wurfkraft, 15 % längeres Taumeln. Überstunden trifft im Radius von 6,85 m. |
| Diana | 119 | 7,45 m/s | 0,74 | 0,89 | 180 ms | Schnelle Kette mit verlängertem Taumeln beim Abschluss. Feierabendverkehr zieht sie in vier Vorstössen zum Ziel. |
| Lara | 124 | 6,80 m/s | 0,90 | 1,00 | 255 ms | Luftangriff und Konter mit 34 % mehr Schaden. Perfekte Haltung bremst Gegner und Objekte auf 34 % und trifft dreimal im Sprung. |
| General Ted | 175 | 5,15 m/s | 1,14 | 1,24 | 130 ms | Grosse Reichweite beider Druckwellen von Vorstandsbeschluss mit 7,35 m. Kürzestes Konterfenster. |

### Luftkombinationen und Abschluss

**Schwer halten und Sprung antippen** oder beide gleichzeitig drücken. Der Aufwärtshieb hebt die Figur erst bei einem Treffer mit an. Leicht setzt in der Luft nach. Die anvisierte Figur bleibt bei Sichtkontakt das bevorzugte Ziel. Jeder bestätigte Hieb korrigiert den Auftrieb beider Körper, maximal einmal pro aktivem Fenster. Der zweite Treffer derselben Luftkette zählt als «Luftkette» für die Regie. Schwer löst jederzeit den Sturzschlag aus. Bei weiter gehaltenem Leicht folgt er automatisch nach drei Hieben mit Martin oder Ted, vier mit Diana und fünf mit Lara. Mit der Landung endet die Zählung. Ohne Gegner entsteht kein endloser Auftrieb.

**Greifen, dann Schwer** löst den persönlichen Finisher bei einem tragbaren Gegner aus. Erneutes Greifen bleibt der Wurf. Das Opfer wird bis zum aktiven Moment gehalten. Nur ein bestätigter Abschluss bringt 950 Kreativitätspunkte. Weitere Figuren in Reichweite können mitgetroffen werden.

| Figur | Finisher | Dauer | Wirkung auf die Gruppe |
|---|---|---:|---|
| Martin | Feierabendhammer | 920 ms | Der Schlag drückt das Opfer zu Boden und wirft Gegner im Umkreis von 3,65 m weg. |
| Diana | Doppelzündung | 730 ms | Beide Werkzeuge schicken die Gruppe quer zur Blickrichtung. |
| Lara | Luftpost | 860 ms | Lara hebt mit den Nebenfiguren ab und kann direkt in eine Luftkette wechseln. |
| General Ted | Feindliche Übernahme | 1’050 ms | Der Mech zieht Gegner im Umkreis von 4,75 m heran und erhält 20 Spezialenergie. |

**Spezial ohne Zusatztaste** verwendet die oben beschriebene Grundbewegung. Leicht oder Schwer kann gleichzeitig oder vor dem ersten Kontakt gewählt werden. Leicht ergänzt zwei schnelle, enger geführte Impulse mit Verfolgung. Schwer verzögert den ersten Kontakt auf 365 ms und bündelt die Kraft auf ein bis zwei Schläge mit grösserem Radius. Spezial im Sprung löst drei Luftimpulse und die Landung aus, bei Lara vier Impulse. Jeder Zweig kostet eine einzige Aktivierung. Die Angriffsart fliesst in die Abwechslungswertung ein.

Der Spezialbalken startet bei 75. Leichte Treffer liefern 6, kräftige 9 und ein Abschluss weitere 7 Einheiten. Spezialtreffer laden sich selbst nicht wieder auf. Der letzte Spezialpuls hält das Spiel 118–119 ms an. Blocken aus passender Richtung lässt 15 % Schaden durch. Nach einem freien Treffer schützen 680 ms vor weiteren Treffern.

## Wertung und Zugang

Ein leichter Treffer bringt 115, ein kräftiger 240, ein Konter 250, ein Lufttreffer 400 und ein Wurfaufprall 350 Grundpunkte. Die K.-o.-Prämie einer Klasse kommt hinzu. Ein Boss zählt 5’000. Ein Spezialangriff verteilt 1’000 Grundpunkte pro Gegner auf seine Pulse. Die zweite Figur im selben Trefferfenster bringt 750 extra, ein Maschinentreffer 500 Umgebungspunkte. Vier verschiedene Aktionen unter den letzten sieben liefern einmal pro Serie 2’000 Kreativitätspunkte. Schnelle Wechsel, Konter und der erste Treffer innerhalb von 1,25 s nach perfektem Ausweichen erhalten weitere Prämien.

Die drei leichten Kettenglieder zählen als dieselbe Technik. Nach n direkten Wiederholungen gilt der Gewichtsfaktor max(0,28, 1 / (1 + 0,46 × n)). Ab der vierten Wiederholung sinkt der Stil leicht. Die Stufengrenzen liegen bei 3, 6, 10, 15, 21 und 28. Aus Rang, Serienlänge und Anzahl verschiedener Aktionen entsteht ein Faktor bis 5,0 vor Endlosboni. Nach 3,2 s ohne Treffer oder spätestens nach 99 Kontakten schliesst die Serie. Die Abrechnung zeigt den gewichteten mittleren Faktor. In Ruhe sinkt der Stil um 1,7 Einheiten pro Sekunde.

| Bezirk | Station | Aufgabe 1 | Tor | Aufgabe 2 | Boss |
|---|---:|---:|---:|---:|---:|
| Zürich Underground | 5’000 | 12’000 | 20’000 | 35’000 | 50’000 |
| Industriebetrieb 13 | 5’600 | 13’500 | 22’400 | 36’800 | 53’500 |
| Autobahn A1 | 6’100 | 14’800 | 23’900 | 38’100 | 56’000 |
| Shopping Hell | 6’700 | 15’400 | 24’750 | 39’600 | 58’000 |
| Lunapark | 7’200 | 16’100 | 25’800 | 41’200 | 60’500 |
| Block 9 | 7’600 | 17’300 | 27’100 | 43’500 | 63’000 |
| Nassfutter Industries | 8’100 | 18’400 | 29’200 | 45’700 | 65’500 |
| The Boardroom | 8’800 | 19’600 | 31’800 | 49’300 | 70’000 |

Zusätzlich zur nächsten Punkteschwelle gibt es je einen Regieauftrag. Das Publikum akzeptiert entweder die geforderte Technik oder eine bestimmte Zahl K. o. Eine schon erreichte Punkteschwelle bleibt gutgeschrieben. Beim Wechsel beginnt die nächste Aufgabe bei null. Für Neueinsteiger bleibt somit jeder Abschnitt auch ohne eine bestimmte Waffe oder einen präzise getroffenen Konter lösbar. Ein Treffer, der mehrere Schwellen überspringt, erledigt höchstens einen Auftrag.

| Bezirk | Station | Aufgabe 1 | Tor | Aufgabe 2 | Boss |
|---|---|---|---|---|---|
| Zürich | 4 Waffentreffer | 2 Fallentreffer | 4 Lufttreffer | 2 Finisher | 3 Wurftreffer |
| Industriebetrieb | 3 Wurftreffer | 4 Waffentreffer | 4 Ladetreffer | 2 Finisher | 2 Fallentreffer |
| A1 | 3 Ausweichschläge | 4 Waffentreffer | 2 Fallentreffer | 3 Wurftreffer | 2 Sturzschläge |
| Shopping Hell | 4 Waffentreffer | 3 Wurftreffer | 2 Fallentreffer | 2 Luftketten | 2 Konter |
| Lunapark | 4 Lufttreffer | 3 Ausweichschläge | 2 Luftketten | 2 Fallentreffer | 2 Finisher |
| Block 9 | 2 Konter | 3 Wurftreffer | 2 Finisher | 2 Fallentreffer | 2 Sturzschläge |
| Nassfutter Industries | 4 Ladetreffer | 3 Wurftreffer | 4 Waffentreffer | 2 Fallentreffer | 2 Finisher |
| The Boardroom | 3 Ausweichschläge | 2 Konter | 2 Sturzschläge | 2 Finisher | 2 Fallentreffer |

Die K.-o.-Alternativen lauten 5, 8, 9, 10 und 11 in den ersten drei Bezirken, 6, 9, 10, 11 und 12 in den Bezirken vier bis sechs und 7, 10, 11, 12 und 13 in den letzten beiden. Die Storyfolge wurde verlängert, ohne die ursprünglichen Punktegrenzen, Lebenspunkte oder Angriffszeiten zu strecken.

Ein Story-Kontrollpunkt speichert die zuletzt erreichte Schwelle. Fortsetzen startet am Bezirkseingang mit diesem Punktestand, offenen Toren und frischen Gegnern. Laufende Würfe, getragene Gegenstände und überschüssige Punkte werden nicht gespeichert. Der Bossaufruf bringt die Figur direkt in die markierte Zone und heilt bis zu 36 % des Maximums. Ein Boss Rush füllt beim Wechsel das Leben auf.

## Gegner, Bosse und Physik

Die [16 Zusatztechniken](combat/foeMoves.js) werden in [tactics.js](combat/tactics.js) abhängig von Stellung, freiem Weg, sichtbarer Bewegung, vorherigen Angriffen und Verbündeten ausgewählt. Bei einem möglichen ersten Grundangriff hat dieser Vorrang. Eine wiederholt unterbrochene Wache kann die Flanke wechseln. Der Angriffsbeginn ist an die freie Kapazität der Gruppe gebunden. Für voraussichtliche Einschläge gelten zusätzlich 350 ms Abstand auf den beiden unteren und 220 ms auf den oberen Stufen. Die Auswahl prüft freie Positionen rund um die Figur. Bewegungen nach der Ankündigung können die Situation wieder verändern. Fliegende Geschosse bleiben nach einer Unterbrechung auf ihrer Bahn.

[Die Bodenanzeigen](levels/telegraphs.js) verwenden die vorbereiteten Kontaktbereiche und die Simulationszeit. Bei versetzten Zielen sind ein und zwei Balken sowie verschiedene Ränder sichtbar. Körperpose, Ton und Ausrufezeichen zeigen die Vorbereitung. Ab Phase zwei kann ein Boss nach einem regulären Angriff ein [Sondermanöver](combat/encounters.js) einsetzen. Dann folgen mindestens zwei reguläre Angriffe. Eine aktive Bodengefahr sperrt die Wahl. Bei Distanztechniken kann der Boss vor dem Anlauf verwundbar zurücksetzen. Der Kontrolleur fährt nach dem zweiten Stempel zur ersten Spur zurück. [Alle Klassen, Konter und acht Manöver](KAMPFPLAN.md).


Auf Praktikum und Normalbetrieb beginnt höchstens ein Angreifer gleichzeitig einen Angriff. Auf Überstunden und Geschäftsleitung sind zwei Plätze frei. Der globale Abstand zwischen Angriffsbeginn liegt je Stufe bei 1,03 / 0,72 / 0,54 / 0,36 s. Die oberen Stufen mischen weitere Spezialisten in die späteren Bezirke und schützen die Endphase der Vorbereitung besser gegen leichte Treffer.

- Strassenkämpfer schlagen gerade. Akrobaten springen aus dem Seitenschritt. Schwergewichte drücken beim Ausholen weiter. Schildträger lassen frontal wenig durch.
- Werfer schleudern Dosen. Wachmaschinen führen den Schlagstock. Sicherheitsroboter brauchen Brechstange, Störung oder Kraft. Rollschuhkämpfer stürmen aus der Kurve.
- Boxer setzen schnell nach. Hammerroboter schlagen im Kreis. Springer überbrücken Distanz. Drohnen wechseln schwebend Schusspositionen.
- Elitekämpfer decken die erste Vorbereitung. Unterstützer reparieren verletzte Partner oder feuern allein. Tarnroboter verraten ihre Nähe und den Anlauf. Mini-Mechs halten viel aus und schiessen aus der zweiten Reihe.

Bei einem Boss verursacht ein offenes Zeitfenster nach dem Angriff 160 % des Rohschadens. Konter und Umgebungsangriffe nutzen dieselbe Schwäche. Normale Schläge während der Vorbereitung bewirken je nach Stufe nur 77 / 63 / 48 / 34 %. Maximal 92 Schaden je Kontakt. Bei halbem Leben wechseln die ersten sieben Bosse die Phase. Sie eröffnen eine neue Viererfolge mit je einem abgewandelten Angriff und durchlaufen danach ihre bisherigen Muster rückwärts. Die neuen Angriffe sind in Bezirksfolge die Billettsalve, der ziehende Kranhaken, der Brückensprung, das Kassenband, die Trampolinwelle, das Räumkommando und das kreisende Drehmesser. Zum Schluss bleibt der besiegte Boss 2,35 Simulationssekunden für seinen Abgang in der Szene. Eingaben lösen währenddessen keine weiteren Wertungen aus. Erst anschliessend kommt das Ergebnis oder der nächste Boss.

Arena und Endless Madness kombinieren ab Welle zwei die lokale Besetzung mit wechselnden Formationen. Die Sprintstaffel schliesst schnell auf, der Deckungstrupp verbindet Schilde mit Fernangriffen und der Schwertransport drängt die Figur zurück. Flugshow, Nachtwache und Werksschutz ergänzen fliegende, getarnte oder unterstützende Angreifer. Von der zweiten bis zur fünften Welle wächst die Zahl der Formationsmitglieder von einem auf drei.

| Boss | Lesen und reagieren |
|---|---|
| Der Kontrolleur | Dem Stempel seitlich ausweichen, von der Rollplattform lösen, über die Glockenwelle springen. Auf den Drucklufttank an der Wand achten. |
| Herr Schrott | Dem Magnetzug entkommen, die Lücke zwischen den Schrottgeschossen nutzen, beim Kranschlag springen. |
| Dr. Stau | Aus der Überholspur rollen, Reifen ausweichen, bei der Vollbremsung abheben. Die Walze kann mitrollen. |
| Die Filialleitung | Paketen ausweichen, die Schlange seitlich verlassen, Abstand zum Räumungsverkauf halten. |
| King Klown | Zirkussprung unterlaufen, durch die Konfettilücke treten, über den Karussellschlag springen. |
| Der Direktor | Dem schnellen Suchstrahl ausweichen, Schlagstock blocken, aus dem Gitterkreis rollen. |
| Dosenöffner 3000 | Der Klinge entkommen, Ansaugung auf Distanz begegnen, dann seitlich aus der Dosenstaffel laufen. |
| Der Aufsichtsrat | Bis 67 % Sendestart, Dividende, Traktanden. Danach Bürostühle, Sendepause, Publikumswahl und Schnitt. Ab 33 % kommen Fernsehgeräte, Abstimmung, Live-Sprung und Wiederholung. |

Die Wände und Tore nutzen ein Raster von vier Metern. Gegner suchen bei verdeckten Zielen einen Weg über sichtbare Ecken. Wurfkraft hängt von Masse, Lauftempo, Figur und Endlosbonus ab. Der Wurf kann andere Körper einmal pro Flug treffen und Maschinen auslösen. Wände reflektieren 54 % der normalen Geschwindigkeitskomponente. Bis zu vier nahe humanoide Ragdolls innerhalb von 14 m nutzen je 15 Massepunkte, feste Gliederlängen, Winkelgrenzen und eigene Kontakte mit Körpern, Boden und Wänden. Die Treffer- und Wurflogik behält zusätzlich einen gemeinsamen Schwerpunkt. Die Drohne und die Bosse verwenden eigene Reaktionen. Gleichzeitig sind höchstens 32 Projektile aktiv.

## Ausrüstung und Kulissen

Die 24 Werteprofile stehen in [rules.js](combat/rules.js), Bewegungs- und Projektilregeln in [arsenal.js](combat/arsenal.js). Kontakt oder Abschuss verbraucht je einen Einsatz. Ein Schwung durch leere Luft kostet bei Nahkampfwaffen nichts. Schwere Gegenstände bremsen beim Laufen.

| Gegenstand | Wirkung | Gegenstand | Wirkung |
|---|---|---|---|
| Baseballschläger | Bonusimpuls gegen Angreifer | Aktenkoffer | Prämie bei Abschluss |
| Vorschlaghammer | Flächenhieb und Taumeln | Golfschläger | Hoher Abschlag |
| Schraubenschlüssel | Mechanik verlangsamen | Waschbrett | Schneller Takt, längeres Taumeln |
| Verkehrsschild | Weiter Seitenbogen | Boxhandschuh | Gerader Federstoss |
| Klappstuhl | Gegner kurz anheben | Federhammer | Hoher Rücksprung |
| Brechstange | Deckung umgehen | Riesiger Fisch | Seitlich wegschlagen |
| Metallrohr | Langer, enger Stich | Schutzschild | Angriffsdeckung und Projektile zurückwerfen |
| Holzbrett | Drei fliegende Splitter | Industriemagnet | Anziehen, Zusatzschaden an Maschinen |
| Bühnengitarre | Vorbereitung unterbrechen | Schallkanone | Radialer schwerer Stoss |
| Einkaufswagen | Anlauf und Kettenreaktion | Greifarm | Heranziehen, auf kurze Distanz abstossen |
| Schaumlöscher | Drei Sekunden Verlangsamung | Druckluftwerfer | Geschoss mit starkem Rückstoss |
| Bowlingkugel | Rollender Mehrfachtreffer | Goldene Nassfutterdose | Spezialenergie und Flächenschlag |

Die 54 benannten Objekte in [levels/data.js](levels/data.js) verwenden 15 gemeinsame Wirkungen in [combat/props.js](combat/props.js). [Maschinenprofile](combat/devices.js) definieren für jeden Typ die Masse, Kontaktbreite, Aufprallstärke, Ausstossgeschwindigkeit, Flughöhe, Abpralldämpfung, Bodenreibung und Rückstellzeit. Dazu gehören Wurf, Rollen, Schieben, Ziehen, Schleudern, Federn, Betäubung, Druckwelle, Bruch, Stromschlag, Presse, Einfrieren, Drehung, Band und Heilung. Der Spieler kann ein Objekt direkt auslösen, einen Gegner hineinschleudern oder eine Kettenreaktion starten. Das Zielsystem priorisiert erreichbare Wurffallen in Blickrichtung und prüft die Sichtlinie zwischen den Ebenen. Bei getragenem Gegner schaltet der Zielwechsel zwischen Geräten um. Gleiche Aufprallprofile werden erst nach dem Rückstellen wieder aktiv. Auf bis zu drei aufeinanderfolgende Geräte kann der Spieler mit einer Richtungseingabe einen vierten Kontakt folgen lassen. [Die Wurfentscheidung](combat/throws.js) übernimmt die kollisionsgeprüfte Trageposition, Richtung, Ziel, Tempo und Hub vor dem Zustandswechsel. [Die Flugrechnung](combat/flight.js) verwendet denselben Schritt wie der Körper in [Floor.integrate](combat/collision.js). Pro 1/60 s wird horizontal erst verschoben und dann gedämpft. Die Vorschau interpoliert zwischen den Schritten und endet am ersten erkannten Kontakt. Die 38 cm Höhenversatz in [der Anzeige](core/effects.js) ändern die Physik nicht. Die Wertung folgt dem tatsächlichen Kontakt. Der erste Wurf in eine Maschine zählt sowohl für «Wurftreffer» als auch für «Fallentreffer». Beim gleichzeitigen Drücken von Greifen und Schwer hat der Wurf Vorrang. Eine schon vor dem Greifen gehaltene Taste für «Schwer» löst keinen Finisher aus.

## Dynamische Musik

In [band.js](audio/band.js) liegen acht eigenständige Arrangements. Auf dem Nachtperron beantwortet eine Glocke den Gitarrentakt, auf der A1 treibt ein schneller Wechselanschlag den Rhythmus voran. Der Lunapark verwendet eine Aufteilung in 3 + 3 + 2, Block 9 einen schweren Halftime-Rhythmus. Jeder Bezirk wechselt nach zwei Takten den harmonischen Abschnitt. Nach acht Takten beginnt die Folge von vorn. Erkundung, Kampf, hohe Ränge, Sonderaufgaben und beide Bossstufen verändern Tempo und Besetzung. Die zweite Bossstufe ergänzt zusätzliche Bassdrums und schnellere Sololinien.

Zwölf lokal erzeugte Klangfarben kommen ohne Musikdownload aus. Ein Karplus-Strong-Saitenmodell mit gedämpften oder offenen Anschlägen, Verstärkerverzerrung und Lautsprecherfilter liefert Gitarren und Bass. Für den Stereoeindruck haben beide Gitarrenseiten eigene, leicht versetzte Anschläge und Stimmungen. Die Trommeln verbinden gedämpfte Eigenschwingungen mit einem kurzen Rauschimpuls.

Der technische Hörsignaltest mit Chromes `OfflineAudioContext` renderte Stereo bei 24 kHz. Alle acht Bezirke liefen mit je sechs Intensitäten und jeweils 128 Sechzehnteln, insgesamt 6’144 Schritten. Der höchste absolute Abtastwert vor dem Musikregler lag bei 0,998. Kein Messwert überschritt 1 im Betrag. Die Effektivwerte der 48 Abschnitte reichten von 0,0715 bis 0,2094. Die Messung erfasst die isolierte Band. Die Gesamtmischung mit Sprache und Kampf sowie der subjektive Höreindruck bleiben dabei offen.

## Automatisierte Läufe

Aus dem Spielordner unter Node 24.15.0 ausführen.

```sh
node --test --test-isolation=none tests/*.mjs characters/models.test.mjs levels/*.test.mjs
node tools/fightstats.mjs
```

60 Tests bestanden, davon 58 für die Simulation und zwei für Instrumente und Taktfolgen. Der Testspieler liest die Position des Ziels und die sichtbare Vorbereitungszeit, nähert sich, drückt Leicht, wechselt periodisch zu Schwer und nutzt Rolle und Spezial. Dabei gehen nur Eingaben an die laufende Story. Alle 32 Kombinationen aus Figur und Bezirk gewannen im Normalbetrieb. Die Tests für einzelne Kontakte verwenden zusätzlich kontrollierte Ausgangspositionen. Die Zeiten messen weder menschliches Spieltempo noch Browser-FPS.

| Figur | Zürich | Fabrik | A1 | Shopping | Lunapark | Block 9 | Dosenwerk | Vorstand |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Martin | 63 s | 62 s | 65 s | 70 s | 69 s | 71 s | 82 s | 75 s |
| Diana | 64 s | 64 s | 66 s | 70 s | 71 s | 72 s | 83 s | 79 s |
| Lara | 67 s | 65 s | 64 s | 69 s | 74 s | 70 s | 79 s | 87 s |
| General Ted | 61 s | 64 s | 66 s | 76 s | 78 s | 74 s | 85 s | 86 s |


Im [Vergleichslauf](tools/fightstats.mjs) erreichten **181 von 635** angekündigten Angriffen der normalen Gegner die Ausführung (28,5 %). Im Ausgangslauf waren es 89 von 549 (16,2 %). Das ist ein Wechsel von Vorbereitung zu Ausführung. Ein ausgelöster Angriff kann vorbeigehen oder geblockt werden. Alle acht neuen Bossmanöver kamen im aktiven Vergleich vor. Der Testspieler löste 194 neue Spielerfolgen aus. Die Auswahl hängt vom Verhalten ab. Beispielsweise provoziert dieser Testspieler die beiden gegen länger gehaltene Deckung gerichteten Techniken kaum. Für alle 16 Klassen gibt es deshalb zusätzlich gezielte Situationen in [tactics.mjs](tests/tactics.mjs).

Mit demselben aktiven Testspieler dauerte der erste Stand 22 bis 42 s, der zweite 60 bis 86 s und der aktuelle 61 bis 87 s je Bezirk. Der getrennte Zürcher Test mit gehaltenem Schnell erreichte nach 58 s die Bossfreigabe und nach 70 s mit 75 LP den Sieg. Mit gehaltenem Schwer waren es 82 s bzw. 100 s mit 30 LP. Beide stationären Varianten verloren auf Geschäftsleitung. Die Tests messen festgelegte Spielweisen. Eine menschliche Schwierigkeitseinschätzung steht aus.

| Aufgabe | Zeit | Bronze / Silber / Gold | Testpunkte |
|---|---:|---:|---:|
| Gepäckwagen-Slalom | 25 s | 4 / 8 / 12 | 33 |
| Gleis-Bowling | 28 s | 3 / 6 / 10 | 34 |
| Kran-Steuerung | 24 s | 3 / 6 / 9 | 16 |
| Förderband-Rodeo | 27 s | 5 / 10 / 16 | 24 |
| Schilderwurf | 30 s | 2 / 4 / 7 | 18 |
| Freie Fahrt | 28 s | 3 / 7 / 11 | 18 |
| Einkaufsrausch | 32 s | 3 / 6 / 10 | 25 |
| Jackpot | 22 s | 3 / 6 / 10 | 14 |
| Trampolin-Kombo | 28 s | 3 / 6 / 10 | 19 |
| Autoscooter | 30 s | 3 / 6 / 9 | 22 |
| Schleusendienst | 28 s | 3 / 6 / 9 | 19 |
| Zugangscode | 30 s | 3 / 6 / 9 | 16 |
| Dosenstapel | 24 s | 4 / 8 / 12 | 20 |
| Greifarm-Express | 34 s | 2 / 4 / 7 | 27 |
| Kopierer-Chaos | 30 s | 4 / 8 / 12 | 32 |
| Bürostuhlrennen | 34 s | 4 / 8 / 13 | 46 |

Alle 16 Aufgaben erreichten mit gezielten Eingaben Gold und im Leerlauf null Punkte. Der erste Schilderwurf-Test blieb an einer zu weit entfernten Scheibe stehen. Die Reihe der Ziele und die maximale Ladung wurden korrigiert und erneut geprüft. Pro gewonnener Medaillenstufe zahlt eine Story-Aufgabe einmalig 2’000 Grundpunkte im laufenden Bezirk. Die Einzelwiederholung bewertet jeden Aufgabenpunkt mit 500 und hat eine eigene Ergebnisanzeige.

An einer Ecke jeder Hochfläche wurde zusätzlich jeder zufällige Einstieg auf denselben unbrauchbaren Ort gelenkt. Drei nähere Suchkreise fanden für die Gruppe jeweils getrennte, freie Standorte auf der Hochfläche.

Weitere geprüfte Fälle sind Haltbarkeit aller 24 Waffen, Aktivierung aller 54 Objekttypen, Angriffsankündigung und Kontakt aller 16 Klassen, geöffnete und geschlossene Tore, die acht Bossplätze, begrenzte Ragdolls, Boss Rush bis zum achten Sieg, drei Endloswahlen, vier Arenawellen und Ende des Zeitangriffs. Nicht abgedeckt sind alle denkbaren Reihenfolgen, beliebig lange Endlosläufe, ein menschlicher Schwierigkeitsvergleich und Messungen auf physischen Mobilgeräten.
