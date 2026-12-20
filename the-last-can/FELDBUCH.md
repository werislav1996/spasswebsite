# Feldbuch der Geschäftsleitung

## Karte und Taktik

Die sechs handgezeichneten Lagepläne liegen als Koordinaten in [maps/](maps/). Jede Datei legt Strassen, Felder, Requisiten und Angriffsachsen fest. [maps.js](maps.js) kopiert den Zustand zerstörbarer Deckung in den laufenden Einsatz. Sichtprüfung und Bewegung berücksichtigen zerstörte Objekte sofort. Die Strassen zeigen die Anmarschrichtungen. Die Maschinen können die Strassen verlassen, laufen um feste Bauten herum und brechen durch Deckung.

| Einsatz | Mechanik | Bosse in den Wellen 10, 20, 30 und 40 |
| --- | --- | --- |
| [Das Mittelland](maps/mittelland.js) | Vier grosse Feldwege, zwei Seitenarme. Der Bach bündelt Angriffe aus dem Westen auf zwei Brücken. Zäune und Heu halten Bodentruppen zeitweise auf und unterbrechen Sichtlinien. | Schrottkönig, Mutter aller Staubsauger, Schwarm, Koloss |
| [Zürich Zero](maps/zuerich.js) | Die Wege durchs Tramkreuz sind lang. Autos geben nach, zwei Unterführungen verkürzen den Anmarsch. | Mutter aller Staubsauger, General Rost, Blackout, Schwarm |
| [Operation Gotthard](maps/gotthard.js) | Die Basis liegt auf einem Hochplateau. Vier Rampen verbinden es mit den Tunneln und dem Tal. Von Süden führt eine Brücke über den gefrorenen Bach. Bei Schneesturm verkürzt sich das Lawinenintervall von 14 auf 8 Sekunden. Auf Normal bleiben 2,8 Sekunden Vorwarnung. Rechtzeitig aus der angezeigten Bahn gehen. Die Lawine trifft beide Seiten und lässt Gebäude heil. | Maulwurf, Eisbrecher, Koloss, General Rost |
| [Industriegebiet 13](maps/industrie.js) | Gegenläufige Förderbänder, Dampf und heisse Bodenstreifen betreffen beide Seiten. Vier Einheiten Netzstrom von Anfang an. Ein zerlegter Container bringt acht Schrott. | Schrottkönig, General Rost, Blackout, Koloss |
| [Black Forest](maps/forest.js) | Zwei Holzbrücken verbinden die westlichen Waldwege mit der Lichtung. Nebel verbirgt entfernte Feinde. Ein betriebsbereites Radar, eine Markierung oder ein nahender Angriff hebt die Tarnung auf. Baumstämme versperren Schussbahnen. | Maulwurf, Königin, Schwarm, Eisbrecher |
| [Area 51½](maps/area.js) | Wechselnde Portale, Blitzfelder, abschaltbare Barrieren und stärkere Elite. Die Zäune schliessen nie über einer Figur oder einem Gebäude. | Schwarm, Blackout, Königin, Koloss |

Bäche, Brücken und Rampen bleiben als Bauplätze gesperrt. Bodentruppen und die Spielfigur wechseln das Ufer auf den Brücken. Am Gotthard können sie die Felskante nur über die Rampen überwinden. Eine Ramme stoppt am Ufer oder am Fels. Geschosse fliegen über den Bach. Drohnen und unterirdische Gräber sind von der Wegführung unabhängig. Beim Fortsetzen alter Spielstände sucht [restoreTerrain](maps.js) für Bodenfiguren im Wasser oder auf der Felskante einen freien Platz in der Nähe. Bei der Spielfigur prüft die Suche zusätzlich, ob es von dort einen begehbaren Weg zurück zur Basis gibt. Damit erfasst sie auch trockene Stellen, die Felsen und Rampen inzwischen vollständig einschliessen. Alte Mauern zählen als Hindernisse, Tore bleiben passierbar.

Welle 50 endet auf jeder Karte mit dem Dosenöffner 9000. Die Wahl des Endlosmodus erhält den bestehenden Ausbau.

## Ablauf eines Angriffs

**Das Mittelland, Welle 13.** Der Schildträger kommt von Westen. Nach 3,3 und 3,9 Sekunden folgen zwei Krabbler. Auf der Westbrücke schützt die Platte die Kolonne vor direkten Schüssen. Für den Wechsel ans andere Ufer bleibt der südwestliche Zugang die ersten neun Sekunden frei. Mit dem zweiten Krabbler erscheint die Warnung aus dem Osten. Dort startet der Sprinter nach sechs Sekunden.

**Industriegebiet 13, Welle 17.** Der Schildträger nähert sich von Osten. Eine Sekunde später erscheint der Schrottschütze im Süden. Lass die Container zwischen dir und der Front und geh am östlichen Ende der Reihe ins Heck. Achte auf die Schusslinie über das südliche Band und die Dampfwarnung. Beide Aufstellungen verwenden die bereits bezahlten Einheiten der Welle. Der übrige Wellenplan bleibt bestehen.

[threats.js](threats.js) beschreibt alle 50 Wellen mit eigenem Budget, Formation, Zusammensetzung und Zeitfenster. [waves.js](waves.js) verteilt die Kontingente bei Wellenbeginn auf Front, Zange, versetzte Bögen, kurze Gruppen oder Kreuzfeuer. An normalen Zugängen ist der Weg zum Kern in den ersten vier Wellen kürzer. Unterführungen in Zürich, beide Tunnel am Gotthard und das jeweils aktive Portal in Area 51½ behalten von Anfang an ihre festen Austrittspunkte. Nur bei versperrtem Ausgang oder zu geringem Abstand zur Spielfigur weicht der Aufmarsch auf eine freie Position aus. Die ersten Einheiten sichern die vorgesehenen Gegnertypen. Wiederholte Einträge erhöhen die Wahrscheinlichkeit im Restbudget. Elite verbraucht das 1,65-Fache der normalen Bedrohungskosten. Jeder fünfte Einsatz zwischen den Hauptbossen beginnt mit Elite. Die höheren Schwierigkeiten mischen zusätzliche Konter in die Auswahl.

Ab Welle 51 wechseln Sturmlauf, Schildkolonne, Luftbrücke, Zangenangriff und Doppelkommando. Die Reihenfolge der späten Grundwellen ändert sich, ein weiterer Gegnertyp wird aus einer Spezialistengruppe gezogen. In der Doppelkommando-Welle kommt ein Boss hinzu, an jeder zehnten Welle gleichzeitig mit dem regulären Boss.

[director.js](director.js) bewegt jede Einheit auf ihr taktisches Ziel zu. Ein gemeinsames, vom Kern aus berechnetes Wegfeld pro Karte und Grössenklasse weist bei Hindernissen die Richtung. Das Raster prüft im Abstand von 20 Weltpixeln die begehbaren Punkte und die Verbindungen dazwischen. Bei einem Umweg am Fluss oder am Plateau zählt die verbleibende Wegstrecke für die Fortschrittsprüfung. Die Neigung jeder Rampe folgt dem Höhenprofil aus [maps/gotthard.js](maps/gotthard.js). Zerstörbare Mauern erfordern keinen Neubau des Felds, weil eine Maschine die Mauer bei Kontakt angreift. Fehlt der Fortschritt mehrfach, zeigt ein Ring das Ausweichziel an. Im Schlussangriff prüft die Wegsuche bei Ufern und Rampen auch die Reststrecke des Ausweichziels. Falls der ursprünglich freie Punkt keine ausreichende Verkürzung bringt, sucht die Einheit auf konzentrischen Kreisen einen sicheren Punkt mit mindestens 60 m kürzerem Weg. Der Ring kündigt den Wechsel vorher an und verursacht keinen Schaden. Die letzten Einheiten geben ihre Tarnung auf. Sechs Sekunden nach Ende des Aufmarschfensters rücken auch die Fernkämpfer zum Kern vor. Diese Regel verhindert endlosen Beschuss einer Aussenstellung, die sich schneller repariert, als ein einzelner Schütze sie beschädigen kann.

[hazards.js](hazards.js) unterscheidet fest ausgerichtete Trefferzonen von beweglichen Geschossen. Unterbrich vorbereitete Angriffe durch Einfrieren oder Betäuben. Bereits abgefeuerte Geschosse fliegen weiter. Die Schutzdrohne kann sie abfangen. Ein Schuss aus der Luft überfliegt eine Mauer. Ein Rammbock kommt an der ersten Sperre zum Stehen.

## Feindkontakt

| Maschine | Gegenmassnahme |
| --- | --- |
| Langsamer Läufer | Das Ausholen ausnutzen und kurz vor dem Einschlag ausweichen. |
| Schneller Sprinter | Nach dem Sprint zurückschlagen. |
| Schwarmkrabbler | Die Schlangenlinien mit Flächenschaden abdecken. |
| Panzerläufer | Platten mit Rüstungsdurchdringung oder Säure schwächen. |
| Schildträger | Die Front absorbiert 72 % des Schadens. Die Flanke ist offen. |
| Schrottschütze | Seitlich aus der angekündigten Schussbahn laufen. |
| Sprengroboter | Vor der Zündung ausschalten oder die Zone verlassen. |
| Flugdrohne | Direkt am Kern Flugabwehr bereitstellen. |
| Belagerer | Aus der markierten Einschlagzone gehen. Deckung schützt vor dem Bogenwurf nicht. |
| Gräber | Abstand zur Austrittsmarkierung halten, dann gezielt treffen. |
| Feldmechaniker | Die Reparatur der verwundeten Spitze verhindern. |
| Taktgeber | Vor dem nächsten Tempopuls aus der Gruppe lösen. |
| Giftspucker | Die Säurefläche auch nach dem Einschlag meiden. |
| Frostwerfer | Den bremsenden Geschossen quer ausweichen. |
| Lichtbogen | Anlagen mit Abstand platzieren. |
| Unsichtbarer Jäger | Mit Radar aufdecken. Kurz vor dem Angriff wird er sichtbar. |
| Scharfschütze | Die feststehende Ziellinie seitlich verlassen. |
| Rammbock | Seine Route mit einer Mauer abfangen. |
| Schwarmbrüter | Vor dem zweiten Gelege ausschalten. |
| Teleporter | Das angezeigte Ziel auf der anderen Flanke sichern. |
| Kettenroboter | Den versetzten Granaten ausweichen und auf das Heck schiessen. |
| Schildgenerator | Die Quelle des Schutzfelds zuerst ausschalten. |
| Energieentzieher | Stromverbraucher voneinander trennen und den Gegner früh stoppen. |
| Elitejäger | Zwischen den beiden Sprüngen nur kurz versetzen, die Rolle für den zweiten aufheben. |

## Bossprotokoll

[bosses.js](bosses.js) schaltet bei 68 und 34 Prozent Restleben um. Die Phasen verkürzen Angriffspausen, verändern das Tempo und verstärken die jeweiligen Muster. Abgeschossene Komponenten bleiben zerstört. Begleitroboter und Komponenten geben weder Schrott noch Erfahrung.

| Gegner | Angriffsmuster und Schwachstellen |
| --- | --- |
| Der Schrottkönig | Metallfächer, Ansturm und Feldmechaniker. Reparaturen unterbinden. |
| Mutter aller Staubsauger | Sog, Bürstenkranz und Staubfelder. Vor der Bürste aus dem Sog laufen. |
| Der Maulwurf | Untertauchen mit angekündigtem Austritt, drei Bodenrisse, Geröll und Bohrstoss. |
| Der Schwarm | Drohnen, Kreuzfeuer und Laser. Beide Seitenmodule bestimmen Schutz und Nachschub. |
| Der Eisbrecher | Eisfelder, radialer Stoss und Frostfächer. Aus dem Ring in eine Lücke ausweichen. |
| General Rost | Zielsalven, schwenkendes Geschütz und Ramme. Hecktreffer verursachen doppelten Schaden. |
| Die Königin | Brut, Giftpfützen und Giftring mit Geschossen. Die Front öffnet sich periodisch. |
| Blackout | Netzimpuls, versetzte Blitze und Stromstrahl. Stromunabhängige Türme sichern Lücken. |
| Der Koloss | Stampfer, Einsturz und Bodenring mit Ansturm. Vier einzeln zerstörbare Beine reduzieren Schutz und Radius. |
| Dosenöffner 9000 | Erst Greifer, Ansturm und Presse. Dann fällt die Frontplatte, Drohnen und Laser übernehmen. Zuletzt folgen Schneidräder und Überhitzung mit markiertem Kern. |

## Prüfungen

`node --test --test-isolation=none tests/director.test.js` prüft unter anderem die Angriffswirkung jeder regulären Einheit, Bossübergänge und Seitenmodule, alle 37 Anmarschwege mit allen 24 Elitevarianten, unterbrechbare Angriffe, Deckung, Kartenereignisse und die Fortsetzung mitten in einer Salve.

`node --test --test-isolation=none tests/terrain.test.js` prüft die festen Ausgänge, offene Übergänge, Rampenhöhen, das Verhalten von Ramme und Geschossen am Bach sowie die Korrektur alter Standorte. 85 Anmärsche über die drei Karten mit Wasser prüfen, ob unterschiedliche Gewichtsklassen ohne Notversetzung in Angriffsreichweite gelangen.

`node tools/stress-sim.js` führt die gleiche Spielschleife wie der Browser aus. Die Testszene hat sechs entwickelte Waffen, sechs Geschütze und ein Kraftwerk. Die Sollzahl an Gegnern wird vor jedem Schritt ergänzt. Die Testfigur und ihre Basis sind unverwundbar. Beute, Ton und Grafik bleiben für vergleichbare Messungen deaktiviert. Nach 60 Schritten zum Aufwärmen folgen 300 Messungen pro Szene.

| Mindestzahl Gegner | Mittelwert pro Schritt | 95. Perzentil | Grösster Stichprobenwert des JS-Heaps |
| --- | ---: | ---: | ---: |
| 100 | 0,530 ms | 1,256 ms | 12,97 MiB |
| 250 | 0,632 ms | 1,663 ms | 14,95 MiB |
| 500 | 1,078 ms | 2,676 ms | 22,40 MiB |
| 1000 | 1,833 ms | 4,104 ms | 35,19 MiB |

Lokale Einzelmessung vor der Abstimmung der Lebenspunkte, der Pendelkorrektur im Wald und der Einführung der begehbaren Höhenstufen und Brücken, 18. Dezember 2026 mit Node 24.15.0 auf einem AMD Ryzen 7 7445HS. Im Messfenster dauerte kein Schritt länger als die vorgesehenen 33,3 ms. Die Zahlen betreffen allein die Simulation und erlauben keine Aussage zur Bildrate auf einem Smartphone.
