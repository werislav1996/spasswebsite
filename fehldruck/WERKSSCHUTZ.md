# Werksschutz und Duelle

[Verletzungen, Bodenpistole und Trefferprofile](IMPACT.md) · [Bilder und Weltzeit](IMPACT-BILD.md) · [Physik und Körperbudget](IMPACT-PHYSIK.md)

Der [Ausbau der zwölf Schauplätze](AUSBAU.md) baut auf diesem Dienstplan auf. Im Güterhafen löst das Erreichen der Kanzel den Ruf zur Sperre am Südsteg aus. Die Wachen an der Lieferkante und am Poller Süd laufen vom aktuellen Standort aus. Wer sie vorher ablenkt oder ausschaltet, verändert den Ausgang der Szene. Der Kaivorsteher im Duell bedient weiterhin seine eigene Winde mit Lichtschranke.


## Gesichter, Haltung und Ausrüstung

Die [Vergleichsgalerie](previews/soldaten/index.html) zeigt die Streife aus PR #13 und die neue Streife aus derselben Entfernung durch das 10×-Glas. Im Übungshof tragen die drei Startposten eine Lampe mit Pistole, kompakte MP-Taschen oder einen breiten Gewehrgurt mit Schulterfunk. Jäger, Stempler und der Korrektor zeigen weitere Gesichter. Die Galerie enthält auch die [Hörproben](TON.md) und den [Schwenk mit dem Hitzesatz](WIRKUNG.md).

### Zuständigkeiten

- [dienst-gesichter.js](dienst-gesichter.js) ordnet die drei Hofposten nach ihrem Namen zu. Die übrigen Posten bekommen aus dem festen Dienstplanschlüssel eines von vier Gesichtern. Der Korrektor hat ein eigenes fünftes Profil. Die Gliederung in Kopf, Lider, Pupillen und Kiefer bleibt gleich. Eine Blendung schliesst die Augen fast vollständig. Der Helm selbst gibt keinen Schutz. Das vorhandene Duellvisier behält seine Wirkung.
- [dienst-modelle.js](dienst-modelle.js) zeichnet Kleidung, Taschen, Riemen und Waffen. In [actors.js](actors.js) fügt `regalia` die Winkel und abwerfbaren Platten an. `bakeUniform` hält die Details der Uniform am Ende des jeweiligen Geometriepuffers. Die Fernstufe zeichnet nur den vorderen Teil des Puffers.
- [main.js](main.js) übergibt der Figur Kamera und tatsächliche Höhe des Zeichenpuffers. `detailFor` projiziert 40 cm Kopfhöhe und berücksichtigt so Auflösung und optischen Zoom. Beim Näherkommen wechseln die Stufen oberhalb von 16 bzw. 45 Pixeln, beim Entfernen unter 13 bzw. 37 Pixeln. Ohne Kamera gilt die Nahansicht. Auch in der Ferne bleibt ein modelliertes Gesicht erhalten.
- `cast.select` ordnet die Modelle nach Rolle, Bewaffnung, Rang und Aufgabe zu. Ein Nachrücker mit gleicher Nummer hat ein neues Objekt. `assign` bindet dann Gesicht, Dienstwaffe, Visier, Verletzungsspuren und Gliedmassen neu. `heldModel` wechselt die Waffengeometrie bei einer geborgenen Waffe. `spiegelbild` übernimmt die sichtbaren Geometrien und ihre Weltmatrizen. [strip.js](strip.js) merkt sich für die Rückblende auch die Identität und Waffe. Nach der Nahaufnahme stellt es die Geometrien und Gelenke des Hauptbilds wieder her.
- [dienst-haltung.js](dienst-haltung.js) versetzt Standbein, Atmung und Blick. `followTurn` lässt die Schulter der Blickrichtung folgen. `pose` führt die Hände mit `reach` an die Waffe. Bei gebeugtem Oberkörper weicht die Hüfte zurück. Die Richtung der Spielfigur, Patrouille und Schussbahn liefert weiterhin die Simulation.
- [trefferklang.js](trefferklang.js) hält den ersten Zeitpunkt einer Trefferreaktion am Gegnerobjekt. Körner derselben Schussnummer starten sie einmal. Bei Hitze ist der Impuls kleiner und läuft 380 ms weiter, ohne bei jedem Kontakt neu anzusetzen. Blickverzögerung und Impuls sind reine Laufzeitdaten. Beim Laden steht der letzte gespeicherte Trefferzeitpunkt zur Verfügung.

### Abnahme im Spiel

Die Nahansichten in [tests/soldaten.py](tests/soldaten.py) verwenden die Spielszene und eine Testkamera. Für den Blick über die Kiste stellt der Test die Nachtwache an die Deckung und setzt ihre Duckhöhe. Den Korrektor verfolgt er nach dem Einlegen der Platte durch das Tor. Die Aufnahme im Fernsatz verwendet die Spielkamera. Der Fotostreifen entsteht aus einem Treffer mit drei aufeinanderfolgenden Bildern.

[tests/soldaten.mjs](tests/soldaten.mjs) prüft die Gesichter im Pool, die nächste Trainingswelle, Waffenwechsel, Rückkehr aus anderen Einsätzen, Kontrollpunkt, Blick, Standbein, Kolben und beide Handgelenke. Der Test schneidet das Modell im Stand, in Bewegung und mit 23 cm Duckhöhe von beiden Seiten auf Kiefer-, Augen- und Stirnhöhe. Bei direkten Skriptkontakten im Stand gilt oberhalb von 1,48 m die Kopfwertung. Schüsse prüfen die erste getroffene Körperkapsel. Die obere Kappe endet bei rund 1,92 m. Die Duckhöhe verschiebt Kopf, Augen und Schultern gemeinsam. Bei einer liegenden Wache zählt die tatsächliche Kopfposition. Am Korrektor prüft derselbe Test Hängeschalter, Seil, Scharniere und Stempel. An der Führung prüft er beide fallenden Platten und ein brechendes Duellvisier.

```sh
node tests/soldaten.mjs
node tests/dienst.mjs
node tests/werksschutz.mjs
node tests/training.mjs
node tests/taktik.mjs
node tests/route.mjs leise
node tests/route.mjs leise --friedlich
python -B -X utf8 tests/soldaten.py --gpu --shots previews/soldaten
python -B -X utf8 tests/spiegelregen.py
python -B -X utf8 tests/duelle.py
python -B -X utf8 tests/training.py --dauer
```

Für die beiden früheren Ansichten liest `tests/soldaten.py --vorher <Spielordner> --shots previews/soldaten` einen zweiten Ordner `fehldruck` aus `3e9acab`. Das Skript schreibt ausschliesslich in den gewählten Ausgabeordner.

## Verhalten im Spiel

Wenn mehrere Wachen dasselbe Ziel verfolgen, übernimmt eine bewegliche Wache in der Nähe die Spitze. Die anderen rücken versetzt nach. Schilde gehen am Zugang vor, Funker und schwere Schützen bleiben weiter hinten. Fällt die Spitze aus oder bleibt sie hängen, kann eine andere Wache übernehmen. Getrennte Zugänge und Stockwerke haben jeweils eine eigene Spitze.

Vor dem Schuss und bei jedem weiteren Schuss einer Salve prüft die Wache die Flugbahn. Läuft ein Kamerad vor die Mündung, hält sie das Feuer an und behält die Patrone. Bei Schrot genügt ein einziges gefährliches Korn. Rauch, Gas und eine geschlossene Tür verhindern die weitere Zielverfolgung. Ein bereits angekündigter erster Schuss kann noch die zuletzt anvisierte Stelle treffen.

Eine Wache, die einen Kollegen am Boden findet, ruft Hilfe, geht zum Fundort und beugt sich zur Untersuchung hinunter. Eine zweite Wache kann die Gegenseite des Raums absuchen. Beim Verlust des Sichtkontakts kennen beide nur die letzte gemeldete Position. Auf dem Weg zu einem Geräusch können sie Wartungstüren am Riegel öffnen. Geschlossene Auftragstore behalten ihre Bedingungen.

Kritisch verwundete Wachen können einen Kameraden zum Helfen bewegen. Er läuft zum Verletzten und zieht ihn rückwärts in Richtung Deckung. Ein Treffer, eine Kante oder ein Hindernis kann den Griff lösen. Bereits ausgeschaltete Figuren werden dabei nie wieder aufgerichtet. Ein Schildträger kann sich vor einen nachrückenden Kollegen stellen. Treffer werden direkt an seiner ausgerichteten Schildfläche geprüft.

Ein Treffer in den Waffenarm kann die Wache entwaffnen. Ein wirksamer Treffer am anderen Arm unterbricht das Zielen. Ein einzelner Streifer unter neun Schadenspunkten nach dem Schutz der Weste lässt einen laufenden Angriff bestehen. Kopf, Entwaffnung, schwere Treffer und weitere Körner derselben Schrotladung bleiben wirksam. Am Bein getroffene Wachen hinken, eine angeschlagene Schulter verzögert den nächsten Schuss. Helm und Weste behalten sichtbare Dellen. Wer verwundet und auf sich gestellt ist, kann die Waffe niederlegen oder die Flucht versuchen. Am Rückzugsziel oder nach einem erfolglosen Fluchtversuch heben die Wachen die Hände und bleiben an ihrem Ort. Die Torwache und die Einsatzleitung bleiben am Posten.

## Posten und Ruhewege

`dienstplan.js` ordnet in `schutzplan` jedem Platz der Kartenliste einen festen Schlüssel wie `tower/Studioreserve` und seine ursprüngliche Nummer `slot` zu. Die Startorte stehen in `layout.js`, `extras.js`, `world-maps.js` und `schicht-orte.js`. `auftrag` liefert Einsatzbereich, Blickpunkt, Arbeitsmittel und gegebenenfalls eine Runde. Wegpunkte enthalten x und z, optional die Wartezeit sowie ein eigenes Blickziel. Nach der letzten Station folgt der Rückweg zum Ausgangsort. Der Korrektor wartet am Lesepult in der Maschinenwarte. Seine frühere Heimatkoordinate bleibt im Speicherformat erhalten.

Die zwölf Karten enthalten zusammen **222 besetzte Posten und 28 Rundgänge**. Für die Nachtschicht am HB bleiben der zweite Schalter und Teile der Unterführung frei. Im Hotel sind die beiden Verkehrswege und die Balkonfront besetzt, im Rechenzentrum die Kühlkreise und das Bandarchiv. Auf dem schmalen Zug konzentriert sich die neunköpfige Mannschaft auf die Übergänge und die Zugleitung. Im Sturm sichern die Wachen beide Seiten der Gangway. In der Villa schützt eine grössere Besetzung zusätzlich die beiden Bibliotheksflügel. Neue Partien erhalten keine Nachbesetzung.

Bei der Bewegungsprobe liefen alle Streifen einer Karte gemeinsam. Die Zeitangabe ist die Rückkehr der letzten Streife nach dem ersten vollständigen Umlauf in Weltsekunden. Die Probe ruft `postenDienst` und `combat.js` bei `order` auf dem realen Grundriss auf. Kampf, Verkehrsuhren und Missionsereignisse laufen separat in den Eingabefahrten.

| Ort | Posten | Runden | Letzte Rückkehr | Beobachteter Weg |
| --- | ---: | ---: | ---: | --- |
| Druckhaus | 25 | 4 | 64,73 s | Rollenwagen, südliches Rolltor, Treppenfuss und zurück. Weitere Runden am Nachtdesk, in der Bildredaktion und am Pressenausgang. |
| Hochhaus | 25 | 4 | 33,88 s | Vom Negativtisch zum Rückgabewagen mit 3,7 s Halt. Hinzu kommen Technik, Personalzugang und Antennenprüfung. |
| Tramdepot | 27 | 2 | 32,01 s | Wagenprüfung von der Werkstattseite aus und Kontrollgang am Grubenaufgang. |
| Güterhafen | 25 | 2 | 19,20 s | Papiere am Frachtbüro vergleichen und am südlichen Poller die Leine prüfen. |
| Posttunnel | 24 | 2 | 26,09 s | Neben R 17 am Gleis entlang und ein getrennter Rundgang zur Rohrpost. |
| Banktresor | 24 | 2 | 42,80 s | An der Schleuse von der Südseite der Wagenbahn auf die Nordseite und zurück. Zweite Streife im Kundensaal. |
| Zürich HB | 12 | 2 | 72,55 s | Vom Gepäckdurchgang unter der Galerie bis Gleis 2. Eine zweite Wache prüft die Perronkante. |
| Seehotel | 13 | 2 | 69,89 s | Gästeweg und Personalgang treffen sich am Wäscheschrank vor Zimmer 107. |
| Rechenzentrum | 12 | 2 | 81,10 s | Von der Anzeige des Nordtanks zum Leck am Südring. Im Archiv kontrolliert die zweite Wache Laufwerk 04. |
| Güterzug 40 | 9 | 2 | 25,99 s | Vom Sortiernetz und aus dem Laderaum bis an die beiden Seiten der Kupplung. |
| Industriehafen | 12 | 2 | 34,04 s | Kontrollgang am Kai und Deckrunde durch das Schott zum Aufgang und zurück ins Steuerhaus. |
| Villa | 14 | 2 | 25,95 s | Separate Kontrollen am Gartenhäuschen und am Personalzugang. |

Die Startpause und das Schritttempo hängen vom ursprünglichen Platz ab. Wer an einem Hindernis festläuft, sucht neu und kehrt bei längerem Stillstand nach einer Pause zum Posten zurück. In `actors.js` hängen Liste, Funkgerät oder Schlüsselbund über `handgriff` an der Hand der ruhenden Wache. Je Gerät wird eine gebackene Geometrie wiederverwendet. Ein Blick zur Fracht setzt räumliche Nähe und eine freie Linie zum Wagen voraus.

### Sicht und Fortschritt

Im normalen Einsatz ist `dienst.js` bei `deployed` vom Kontrollpunkt unabhängig. Jenseits von 46 m geht der ruhige Dienst weiter. Die frühere Abschaltung der Modelle bei 82 m entfällt. `actors.js` bei `spiegelbild` übernimmt für das Glas am Leuchttisch die aktuell sichtbaren Modellteile einer tatsächlich anwesenden Wache. Der Strahl von ihr zum Glas muss frei von Hindernissen und Rauch sein. Nach dem Sieg über den Korrektor bleibt das bisherige Fluchtfenster von fünf Sekunden erhalten. Anschliessend zeigen die zurückgebliebenen Wachen sichtbar ihre Aufgabe und lassen Martin zum Kiosk gehen. Die gesonderten Regeln für Übungsziele und Duelle gelten weiterhin.

**Fall A, Steg zur Redaktion.** Mit `19b7547` schaltete der direkte Lauf bei 25,7917 s und (64,4148 / 5 / 17,8) unter anderem die Modelle 9, 10 und 13 ein. Augen, Brust und Beine waren bereits im vorigen Schritt frei und im Bild. Die Distanzen betrugen 11,61, 15,84 und 29,60 m. Die Schwelle in `mission.js` bleibt bei `p.x>64.4`. Im Lauf nach dem Umbau um 25,25 s waren alle drei bereits vor dem Kontrollpunkt ausgeschaltet und ihre Modelle durchgehend vorhanden. Die gesonderte Probe mit lebenden Wachen prüfte die unveränderte Auslösung bei 11,61, 15,84 und 29,61 m. Alle drei waren vorher und nachher sichtbar und angreifbar.

**Fall B, Platte im Versand.** Mit `19b7547` schalteten sich um 58,6583 s bei (50,9378 / 0 / 35,3969) die Wachen 21 und 23 in 27,08 und 12,26 m Entfernung ein. Kopf und Brust lagen frei hinter der Kamera. Im neuen direkten Lauf bei 57,7417 s blieben beide Modelle am Ort. Die zusätzliche Probe liess beide Wachen leben, blickte vor dem Einrasten zu ihnen, dann weg und sofort zurück. Die Figuren in 27,08 und 12,23 m Entfernung waren ununterbrochen anwesend. Das Tor der Maschinenwarte in `layout.js` bei `gateLift` öffnet in 0,63 s. Der Korrektor passierte es in der Probe nach 1,125 s. Die Sicht aus dem Versand war vorher durch die geschlossene Warte versperrt.

### Laden und Reserven

Der Speicherstand enthält `schutzplan`, die lückenlose Laufzeit-ID `id`, den ursprünglichen Platz `slot` und den Postennamen `posten`. `save.js` prüft bei `enemy` und `restore` alle Zuordnungen und bei mobilen Wachen die Wegpunktnummer. Alte Stände ohne Plan behalten die vollständige historische Besetzung von insgesamt 246 Plätzen über zwölf Karten. Auch die ursprünglichen Partnerindices, Ausschaltungen und Bodenwaffen bleiben erhalten. Nur der noch unaufgetretene Korrektor an der alten Startkoordinate wird hinter das geschlossene Tor versetzt. Auf dem abgetrennten Postwagen prüft `lage` Tote und abgelegte Waffen relativ zum geprüften Wagenweg. Für lebende Wachen gilt die vergrösserte Koordinatengrenze nicht.

In `dienst-wege.js` wählen `deployReserve`, `prepareVilla` und `villaReserve` vorhandene Personen anhand ihrer Postennamen aus. Die Regiewache läuft zum Ostaufgang. Der westliche Bibliotheksposten kann nach Alarm bereits das Portal erreichen. Beim Druck rücken die noch verfügbaren Wachen aus beiden Flügeln zu den Eingängen der Druckerei vor. Ausgefallene Kräfte werden nicht ersetzt.

Bei der Liftfahrt in `assignments.js` prüfen `towerEvents` und `einsatzbereit` die Verfügbarkeit der bereits anwesenden Schützen. Die linke und rechte Warnung werden jeweils einmal verbraucht. Bei Betäubung, Nachladen, Entwaffnung, leerer Waffe, Rauch oder einer versperrten Schussbahn unterbleibt der jeweilige Schuss. `tests/sondereinsaetze.mjs` bei `checkExit` prüft Tod in der Kabine, Rückkehr vor die Türöffnung, erneutes Laden zwischen den beiden Warnungen, beide Kopierer und den Durchbruch mit leerem Magazin. Der erste stationäre Schaden auf Normal trat 1,317 s nach dem passierbaren Türspalt ein. Beide Kopierer waren mit und ohne Fokus unverletzt erreichbar.

## Sicherung der Räume

Im **Güterhafen** und **Banktresor** durchsucht eine Wache den Raum der letzten Sichtung. Die zweite sichert, wenn erreichbar, den Ausgang oder die eigene Schwelle. Im **Réduit** sichern Nachrücker bevorzugt die Treppe. In **Schwarzer Himmel** teilen sie sich die Zugänge am Flugplatz. An der **Teufelsbrücke** hat der Posten auf der Felsbank bereits auf Patrouille Fernsicht. Sein Warnsignal lässt Zeit, hinter die Brüstung zu gehen.

Auf 18 hält die Streife den Empfang, während der zweite Schütze durch die Loge oder die Technik kommt. Auf 19 kann er im Gang zwischen den Regalen verschwinden. Gegenüber der Kabine auf 20 stehen ein Schild und zwei Schützen bereits hinter der geschlossenen Tür. Die einsatzfähigen Schützen zielen bei freier Bahn auf den Rahmen. Bis 0,9 Sekunden Weltzeit nach dem begehbaren Türspalt bleibt Zeit zum Schritt hinter einen Kopierer. Der Funker auf 18 meldet die tatsächlich beobachtete Route durch Loge, Technik oder über den roten Teppich. Ein bestätigter früher Alarm schickt die vorhandene Reserve zum Ostaufgang, sobald der Weg aus dem Lift frei ist. Ohne früheren Alarm lässt sich die Verlegung durch Unterbrechen des Funkspruchs in der Direktion verhindern. Der Bruch des Westfensters ist für die nahe Streife hörbar. Sie kann den Tisch durch das benachbarte Büro umgehen. Der Dachschütze sucht nach dem ersten Schuss eine zweite erreichbare Stellung. Der Westaufgang bleibt frei von dieser Verstärkung. Die Posten am Lift zählen weiterhin nicht als Entdeckung.

Alle Posten stehen beim Beginn der Partie auf ihrer Karte, auch die Gruppen auf 20 und 21 und die Wachen hinter dem Rolltor in der Druckerei. Die 102 Sicherungsbereiche in `dienst-wege.js` dienen als taktische Ziele bei Alarm. Die vier Punkte je Bereich bezeichnen Deckung, Zugang, Austritt und Rückzug. Vor dem Aufbruch prüft die Wache den Weg auf ihrer Etage. Auch belegte Deckungen, ein laufender Rettungsgriff und der Weg eines Partners sperren den Zielplatz. Bleibt ein Durchgang blockiert, sucht sie einen Weg direkt zum Austritt oder gibt die Flanke frei.

Hörst du «Ich nehme den Nebenweg!», hält der Partner die letzte bekannte Ecke. Richtungsuntertitel und Schritte folgen den beiden Figuren. Innerhalb von 16 Metern und bei weniger als 2,4 Metern Höhenunterschied beginnt jeweils nur eine koordinierte Flanke. Ein entfernter Trupp kann gleichzeitig seinen eigenen Zugang sichern. Eine Wache reserviert die nächste Engstelle für 0,17 Sekunden. Bei wiederholtem Warten weicht die zweite Wache seitlich aus und berechnet die Strecke neu. Ein einzelner Scharfschütze darf unabhängig davon rückwärts ausweichen. Geräusche hinter einer Wand lenken die Suche bis zur hörbaren Seite des Hindernisses. Zurufe setzen eine freie Verbindung voraus. Beim Funk erfährt die Reserve erst nach Ende des Meldefensters von der Sichtung. Nach einer erfolglosen Suche kehren die Wachen an ihren Posten zurück.

| Einstellung | Leicht | Normal | Schwer |
| --- | --- | --- | --- |
| Mindestabstand zwischen angesetzten ersten Schüssen zweier Wachen | 310 ms | 185 ms | 105 ms |
| Suche nach verlorenem Sichtkontakt | 3 s | 5 s | 7,4 s |
| Mindestpause nach der geplanten Flanke | keine reguläre Flanke | 2,3 s | 0,65 s |

Die Werte beziehen sich auf die Weltzeit. Die Schüsse einer laufenden Salve folgen der Waffe. In Deckung senken Wachen beim Nachladen Knie, Oberkörper, Augen und Trefferfläche um bis zu 23 cm. Im Fokus läuft die Bewegung mit der Welt weiter.

## Rollen und Gegenaktionen

Die Dienstpläne in `dienst.js` bestimmen Ausrüstung und Spezialaufgaben. Die Waffenprofile bleiben auch bei einem Diensttausch getrennt von der aufgenommenen Beutewaffe.

| Wache | Ankündigung und Wirkung | Gegenaktion |
| --- | --- | --- |
| Sturmtrupp | Unter dem Feuerschutz des Partners rückt eine Streife oder Sicherung in eine näher gelegene Deckung vor. | Die deckende Wache binden oder den Zielplatz besetzen. |
| Türbrecher | Die Wache ruft und holt 0,88 Sekunden vor dem Kontakt mit der Türfüllung aus. | Ein wirksamer Treffer stoppt sie. Auftragstore bleiben gesichert. |
| Schwerer Werksschutz | Am rechten Gurt sitzt ein messingfarbener Kasten. Ein direkter Treffer dort mit mindestens elf Schadenspunkten leert den eingelegten Gurt und erzwingt Nachladen. | Den Kasten vor der Salve oder in einer Feuerpause treffen. |
| Grenadier | Helle Kapseln am Riemen. Bei langem Verharren kündigt der Werfer die Granate 1,08 Sekunden vor dem Wurf an. | Während des Ausholens treffen oder aus dem angekündigten Bereich zurückweichen. |
| Spurensucher | Ein Suchspiegel am Helm kennzeichnet die Jäger. Sie können eine sichtbare Verletzungsspur bis 16 Sekunden nach dem Treffer in zwölf Metern Abstand untersuchen. | Den Fundort verlassen. Der Spurensucher erfährt nur die Lage der Spur. |
| Einsatzleitung und Elite | Die Leitung koordiniert Posten per Zuruf. Bei Alarm kann sich die nördliche Vorhut der Villa bereits vor Druckbeginn am Portal sammeln. Beim Druck rücken zwei noch lebende Mitglieder der Elite von ihren tatsächlichen Positionen aus vor. | Funk früh unterbrechen, Ausweichzugang nutzen oder die erste Ausgabe beim Anlaufen abfangen. |

`dienst-trupp.js` hält die letzte beobachtete Kante in `observe` fest. `suppress` erlaubt dort nach Sichtverlust einen angesagten Schuss, sofern Rauch oder eine vorgelagerte geschlossene Tür den Weg nicht sperren. Wer gedeckt die Richtung wechselt, täuscht die Wache. `clearLane` begrenzt gleichzeitig vorbereitete Fernangriffe auf zwei verschiedene Richtungen, auf Schwer auf drei. Schon laufende Salven behalten ihre Kadenz.

Auf Normal und Schwer kommt eine Granate erst nach mindestens 3,6 Sekunden am beobachteten Ort infrage. Der Wurf muss über die Hindernisse passen. Die Wache prüft das zuletzt gesehene Ziel auf vier Meter freien Ausweg, eine Entfernung von sieben bis 15 Metern und mindestens 5,4 Meter Abstand zu Verbündeten. Der eigentliche Wirkungsradius beträgt 3,65 Meter. Nach dem Wurf folgen 17 Sekunden Pause. In die Liftkabine wird nie geworfen. Die ersten 3,5 Weltsekunden nach dem Laden sind für neue Würfe gesperrt. Bereits geworfene Granaten bleiben erhalten und gewähren mindestens 1,48 Sekunden Zeit zum Ausweichen. Für den Rückzug können schwer Verwundete einmalig knapp drei Sekunden Rauch einsetzen. Dieselbe Wolke unterbricht die Sicht beider Seiten.

## Flugbahnen und Stürze

`shot` richtet Falke, Locher und Nietwerk von der tatsächlichen Mündung aus. Die Geschwindigkeiten betragen 52, 69 und 45 Meter pro Weltsekunde. Erst `flyBolt` prüft das durchflogene Segment mit `aimHit` und entscheidet den Schaden in `contactHit`. Nach einer zerstörten dünnen Scheibe bleiben 84 Prozent des Schadens. Ein durchschlagender Bolzen im Papier oder Holz speichert den verbleibenden Weg in `sheet`. Nach dem ersten getroffenen Gegner endet der Flug. Andere Schusswaffen und das gewöhnliche Gegenfeuer entscheiden ihre Treffer weiterhin beim Abzug. Die Granaten des Werksschutzes besitzen einen eigenen Wurfbogen.

`dienst-sturz.js` führt bis zu sechs gleichzeitige Stürze mit einzelnen Kontakten für Schuhe, Hüfte und Schultern. Die Abstände und die maximale Beugung bleiben begrenzt. Gehrichtung, Treffer und Impuls bestimmen die Anfangsbewegung. Wandkontakte bremsen senkrecht zur Wand. Ein kräftiger Stoss kann den Schwerpunkt über ein Geländer heben. Auf einer Treppe kommt die Hangabwärtsbewegung hinzu. Nach dem Auslaufen endet die Gelenkberechnung. Weitere gleichzeitige Fälle und der Korrektor verwenden die bestehende vereinfachte Bewegung. Körper sperren weder die Wege noch die Missionsziele.

`dropGun` löst das ausgegebene Exemplar an der Hand. `weaponStep` prüft Flugweg und Auflage, auch wenn ein Tisch unter einer ruhenden Waffe umkippt. `actors.js` setzt das sichtbare Bodenmodell auf denselben Punkt wie der Griff und die Munitionsübernahme. Die dynamischen Kontaktschatten folgen Schritt und Sturz. Im sparsamen oder mobilen Profil werden entfernte Schatten früher ausgeblendet, die Physik bleibt gleich.

## Treffer und Druckfarbe

`combat.js` entscheidet bei jedem Treffer über Schild, Rüstung, Trefferzone und verbleibende Lebenspunkte. Nur der Wechsel von lebend zu tot mit Spieler als Verursacher ruft `creditKill` auf. Geschosse und Würfe führen die Herkunft mit. Auch ein Sturz nach einem Stoss behält den Verursacher bis zum Aufprall. Ein Aufprall am Kopf durch die Umgebung erhält nur die normale Gutschrift. Unklare Herkunft, Aufgabe und K. o. ergeben keine Punkte.

Ein Schrotfächer wertet die Strahlen bis zum entscheidenden Treffer einzeln aus. Pro Opfer kommen eine gemeinsame Trefferreaktion und ein Trefferton bei Bild und Ton an. `bilanz.js` zählt weiterhin die einzelnen Treffer für die Waffenmeisterschaft. Auf **Voll** können schwere direkte Treffer an Arm, Schulter oder Bein genau das getroffene Glied lösen. Bei Schrot gilt dafür eine Entfernung von höchstens sechs Metern und mindestens 100 lokale Belastung aus Körnern derselben Patrone auf derselben Seite. Wechselt die Darstellung, setzt `actors.js` die Sichtbarkeit aller vier Gliedmassen neu. Reine Schildtreffer erzeugen einen Metalleffekt. Nur der tatsächliche Bruch des zweiteiligen Duellvisiers löst dessen Splitter aus.

## Die sechs Ortsaktionen

Jede Einsatzleitung kann ihren Ortsbefehl einmal auslösen. Die Warnung lässt Zeit, die rote Taste an der Säule zu drücken oder sie zu treffen. Im Duell beginnt der Befehl bei der ersten Begegnung. Dort tragen die sechs ausserdem ein zweiteiliges Visier und haben 235 Lebenspunkte.

| Leitung | Wirkung | Gegenmassnahme |
| --- | --- | --- |
| Falzmeister | Das Band zieht Martin unter den getakteten Stempel. | Seitlich vom Band gehen oder den Antrieb stoppen. |
| Sendeleiter | Nach vier Sekunden folgen bis zu zwei Wachen dem Funkruf. | Den Ruf vor der Bestätigung unterbrechen. |
| Rangiermeister | Der Wagen auf Gleis 69 verschiebt seine reale Deckung um 4,5 Meter. | Die Rangierbremse betätigen. |
| Kaivorsteher | Eine Last senkt sich vor dem Kran und versperrt den Durchgang. | Den Hub umkehren. Eine Lichtschranke verhindert das Einklemmen. |
| Streckenchef | Drei Dampffahnen am Sortierer nehmen beiden Seiten die Sicht. | Das Ventil schliessen oder die Wolken umgehen. |
| Tresorwart | Ein Rollgitter trennt die Schalterhalle ab. Eine Lichtschranke meldet Bewegungen. | Geduckt passieren oder beide Sicherungen am Pult abschalten. |

## Ausrüstung und Regeln

- **Leuchtfeuer** blendet beim Einschlag. Der zweite Modus beleuchtet den Ort und markiert Wachen in Sichtweite für gut sieben Sekunden.
- **Nietwerk** durchdringt im schweren Modus längere Strecken in Papier und dünnem Holz. Der Impuls versetzt das Ziel nach hinten.
- **Deckblatt** fängt Frontaltreffer mit gehobenem Schild ab. Beim Schuss, beim Wechsel und beim Nachladen ist die Deckung offen.
- **Brand und Gas** bringen Wachen dazu, eine freie Route aus der Zone zu suchen. Eine Blendgranate unterbricht das Zielen je nach Abstand, Blickrichtung und Deckung.
- **Explosivbolzen** lenken die Suche zum Einschlag. Ein Schuss mit Dämpfer kann über Verschluss, Mündungslicht oder Treffer weiterhin auffallen. [Beobachtungen im Übungshof](TRAINING.md)
- **Ohne Todesopfer** wertet auch Stürze, Maschinen und den letzten Treffer gegen den Korrektor als K.o. Treffer erzeugen keine Blutspuren. Das Spiel zählt ausgeschaltete Wachen und Todesfälle getrennt.
- **Diensttausch** bestimmt die regulären Waffenprofile aus dem gespeicherten Startwert und den Postennummern. Wachen mit Schlüsselfunktion, Schilden, Funkgeräten und Sonderrängen bleiben an ihrem Platz.

## Zuständigkeiten und Speicherung

| Datei | Aufgabe |
| --- | --- |
| `combat.js`, `dienst.js`, `dienst-taktik.js` | Sicht, Hörweite, Bewaffnung, Trefferzonen, Feuerschutz, Rückzug und Schussabgabe |
| `dienst-wege.js` | Handgesetzte Wege, Platzreservierungen, koordinierte Flanke und Verlegung zum Dachaufgang |
| `dienst-trupp.js` | Beobachtung, Feuerwinkel, Sperrfeuer, Tür, Positionswechsel, Granate und Rauch |
| `dienst-sturz.js` | Begrenzte Gelenke, Auflage der Waffe, Ruhephasen und Prüfung der gespeicherten Bewegung |
| `dienst-hilfe.js` | Untersuchung, gemeinsame Suche, Rettungsgriff, Schilddeckung, Flucht, Aufgabe und Ablenkung |
| `dienst-einsatz.js` | `setDuel`, `runCommand`, `counterTarget`, `stopCommand` und Prüfung der gespeicherten Zustände in `validDuty` |
| `dienst-raum.js`, `space.js`, `extras.js` | Gemeinsame Positionen für den Wagen, die Kranlast und das Gitter. Die Positionen gelten für Wachen, Spieler, Sicht und Schüsse. |
| `dienst-technik.js` | Licht, Abfangen von Treffern, Luftstoss und Entladung |
| `actors.js`, `dienst-zeichen.js`, `fx.js` | Gelenkbewegungen, Ausrüstung, Maschinen, Schaltpulte, Licht und Auswurf |
| `spiegelregen.js` | Tropfen, Rinnsale und gedrosseltes Spiegelbild auf dem Asphalt |

Der Simulationsschritt in `mission.js` führt nach der Waffenaktualisierung die Würfe und anschliessend die Wachen aus. Befehle und Reaktionen verwenden die Spielzeit. Der Spielstand enthält die IDs der beiden Beteiligten eines Rettungsgriffs, das Ziel und das Ablaufdatum. Einseitige Verweise werden beim Laden verworfen. Die zusätzliche Befehlsstruktur ist optional. Ältere Spielstände ohne Ortsbefehl bleiben lesbar.

Der Auswurf nutzt getrennte Ringspeicher für 58 Hülsen und 14 Magazine. Nach dem Aufprall liegen sie ruhig, bis der älteste Eintrag ersetzt oder die Szene zurückgesetzt wird. Solche Spuren gehören zur Darstellung. Das Inventar und der Munitionsstand bleiben davon unabhängig.

Der Spiegelpass nutzt ein gemeinsames Ziel mit 384 × 240 Pixeln. Er läuft höchstens alle 120 Millisekunden Spielzeit und nur bei sichtbarer Wasserfläche. Die Spiegelkamera schneidet die Welt unterhalb des Asphalts ab. Während des Zusatzpasses ist die Regengruppe ausgeblendet. Bei Touch-Bedienung mit grobem Zeiger und auf der niedrigen Grafikstufe bleiben Wellen und Glanz ohne weitere Weltdarstellung erhalten. Jede der 18 Scheiben im Druckhaus folgt dem zugehörigen Schadenseintrag.

## Wiederholbare Prüfungen

### Sicht, Feuer und gemeinsames Vorrücken

Im Verzeichnis `fehldruck` prüft `node tests/gegner-matrix.mjs` den Start und eine Begegnung auf jeder Karte. Mit einer Kennung wie `swiss10` oder `port` als Argument lässt sich eine Karte einzeln prüfen. Nach dem Start folgt eine kontrollierte Begegnung an einem echten Posten mit einem Kameraden in der Schusslinie, Rauch, Gas und erneuter freier Sicht.

Auf Leicht, Normal und Schwer laufen Start und Begegnung mit 15, 20, 24, 30, 45, 50, 60, 75, 90, 100, 120, 144, 165 und 240 simulierten Bildern pro Sekunde. Die Spielschritte bleiben wie im Hauptprogramm bei 120 Hz. Die Begegnung läuft zusätzlich mit 30 und 60 KI-Schritten pro Sekunde. Die Tests messen keine Grafikleistung. Für die vollständigen Wege gibt es eigene Eingabefahrten.

```sh
node tests/dienst-vorstoss.mjs
node tests/dienst-feuerpause.mjs
node tests/dienst-zugaenge.mjs
node tests/swiss-werktross.mjs
```

### Bewegungs- und Sichtprotokoll

`tests/postenwechsel.mjs` wiederholt A und B mit lebenden Wachen, prüft das Tor und verfolgt eine Streife beim Wechsel über 46 und 82 m. Sie legte an beiden Grenzen in 49 Schritten je 0,474 m zurück. `tests/wachrunde.mjs` prüft die Wegpunkte, die Rückkehr, die Zuordnung der früheren Besetzung und ungültige Speicherfelder. `tests/spiegelregen.py` fand nach dem Figurenumbau in Chrome mit SwiftShader 17 zur Figur passende Teile vor dem Laborglas und nach ihrem Weggang kein fremdes Spiegelbild.

Aus `fehldruck` lassen sich die beiden Eingabefahrten pro Ort mit der Anwesenheitsprüfung ausführen. In PowerShell gelten die Variablen bis zum Entfernen für alle folgenden Aufrufe im selben Fenster.

```powershell
$env:POSTENPROBE='1'
$env:SCHWELLEN='1'
node tests/route.mjs
node tests/route.mjs erkunden
node tests/route.mjs einsatz
node tests/sondereinsaetze.mjs
node tests/zweite-schicht.mjs
Remove-Item Env:POSTENPROBE, Env:SCHWELLEN
```

`tests/anwesenheit.mjs` vergleicht bei jedem Spielschritt Anwesenheit und Bewegung. Die Weggrenze berücksichtigt die vergangene Weltzeit, Rückstoss, Rangieren und Fallgeschwindigkeit. Auf Tram, Frachter und bewegtem Steg wird der Plattformweg abgezogen. Für bewegte Figuren werden Mitte und Ende der kurzen Strecke mit einem Radius von 23,5 cm und einer Höhe von 1,65 m geprüft. Für die Spielbewegung selbst gilt weiterhin die normale Kollision. In kritischen Zeitfenstern aktualisiert der Test das tatsächliche Three.js-Modell in jedem Schritt, sonst in jedem vierten. `sicht` trennt für Kopf, Brust und Beine die geometrisch freie Linie, die Kameraprojektion und den Rauch. Die optional gesetzte Variable `POSTENDATEI` hängt diese Daten als JSON-Zeilen an eine lokale Datei an. Die [26 überprüften Fahrten](tests/Sichtwege.csv) einschliesslich Erkundung und Einsatz ergaben keine unerklärten Auftritte, Abgänge oder Wegsprünge lebender Wachen. Die Proben erfassen die Szenenobjekte und Strahlen. Eine optische Prüfung im Browser bleibt separat erforderlich.

Für die historische Reproduktion kombiniert `python -B tests/referenz.py` den Beobachter und die direkte Testfahrt automatisch mit der unveränderten Spiellogik von `19b7547`. Nur dort führt `POSTENPROBE=referenz` beim direkten Lauf die umgekehrte Erwartung für die fünf zuvor unsichtbaren Posten aus. Die alte Fahrt erfasste 9 798 Schritte, 2 547 Modellaktualisierungen und 3 175 Sichtproben. Der Schuss am Kiosk und die drei Einschläge in Laras Jalousie gehören wie bisher zur schadensfreien Inszenierung. Sie werden nicht als neue Wachposten gezählt.

Aus dem Ordner `fehldruck` ausführen.

```text
node tests/postenwechsel.mjs
node tests/wachrunde.mjs
node tests/werksschutz.mjs
node tests/dienst-wege.mjs
node tests/dienst-trupp.mjs
node tests/fokus.mjs
node tests/dienst.mjs
node tests/dienst6.mjs
node tests/taktik.mjs
node tests/combat.mjs
node tests/physik.mjs
node tests/save.mjs
node tests/beute.mjs
node tests/nebenwege.mjs
node tests/stufen.mjs
python -B -X utf8 tests/duelle.py
python -B -X utf8 tests/spiegelregen.py
```

Die Duellprüfung lässt die sechs Manöver anlaufen und beendet jedes Gefecht über reguläre Eingaben mit der MP. In zwölf weiteren Durchgängen werden die Pulte per Benutzen und per Schuss gestoppt. Hinzu kommen unter anderem eine unterbrochene Rettung, ein beschädigter Spielstand, Lichtschranken, die fünf Spezialwaffen und die Auswurfmodelle.

Der Test in `duelle.py` wählt die sechs Karten im Laufbahnmenü von Chrome aus. Er führt die Simulationsschritte mit vorgegebenen Zieleingaben aus und prüft die sichtbare Wertung und die Rückkehr zur Auswahl. Mit `--shots <Ordner>` schreibt er eine Ansicht pro Duell.

`dienst-trupp.mjs` prüft die Umgehung am Westfenster, die Stellung auf dem Dach, abgebrochenen Funk, zwei lokale Flanken, gedeckte Richtungswechsel und den Villa-Einsatz. Die Flugprüfung bündelt die festen Weltzeitschritte zu 30, 60 und 120 Bildern pro Sekunde und lässt die Wache in die Flugbahn laufen oder ausweichen. Die Prüfung vergleicht gespeicherte und durchlaufende Magazin-, Verschluss- und Spannvorgänge bei fünf Waffen. Hinzu kommen der Kontrollpunkt im Holz, eine bereits geworfene Granate nach dem Laden, Gelenkgrenzen und Ruhephasen sowie der Griffpunkt auf einem kippenden Tisch. Das sind Simulationsprüfungen. Sie messen keine physischen Geräte oder menschlichen Reaktionszeiten.

Die Zusatzprüfung in `dienst-wege.mjs` geht alle Sicherungsbereiche auf der jeweiligen Karte durch. Sie prüft die Erreichbarkeit des Austritts vom Zugang, einen nachträglich gesperrten Weg, die Schussstaffelung am Empfang, den unterbrochenen und den bestätigten Funkspruch sowie die tatsächliche Bewegung der Reserve. Hinzu kommen der Magazinwechsel hinter Deckung und ein gespeicherter Pfeil mit und ohne bekannte Herkunft. `physik.mjs` prüft die Gutschrift bei einem Sturz und beim Einsatz beweglicher Maschinen. `werksschutz.mjs` prüft die Körperseiten am wiederverwendeten Three.js-Modell beim Wechsel der Gewaltdarstellung.

Am 21. Dezember 2026 erreichten im lokalen Chrome-Test mit Playwright und SwiftShader alle sechs Duelle die Wertung. Die gesteuerten Eingaben brauchten jeweils sechs Schüsse und 4,842 Sekunden Simulationszeit. Der zusätzliche Tastendruck für Fokus blieb ohne Wirkung und ohne Energiekosten. Die Messung sagt nichts über Eingabeverzögerung, Bildrate oder Spielzeit eines Menschen aus.

Die Stufenmatrix umfasst 84 Fahrten in der Hauptgeschichte und den fünf ursprünglichen Sondereinsätzen. Sie kombiniert drei Schwierigkeitsgrade mit präzisen und ungenauen Eingaben. Der separate Browserlauf nutzt Chrome und Playwright mit WebGL. Er prüft das Spiegelziel, den Blickwechsel, die reduzierte Darstellung und eine zerbrochene Scheibe. Für die Sichtprüfung schreibt `--shots <Ordner>` zwei Bilder. Aussagen über die Bildrate oder den Klang auf echten Telefonen erfordern eigene Gerätetests.
