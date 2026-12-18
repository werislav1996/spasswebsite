# Nassfutter Sports · Feinschliff für Klang, Menüs und Spielgefühl

**18. Dezember 2026 · Konzept zum Spielstand `28aa58b`**
[Hörvergleich öffnen](HOERVERGLEICH.html) · [Aktueller Ton](SOUND.md) · [Letzte Spieltests](SPIELGEFUEHL-PLAN.md) · [Spielanleitung](README.md)

## Stand der Umsetzung

Die [Anleitung](README.md) und der [Tonbericht](SOUND.md) beschreiben das überarbeitete Spiel. Sportwahl, gemeinsame Aufstellung, Schnellstart und Figuren-Demonstration sind eingebaut. Die sechs neu erzeugten Sprachdateien enthalten 218 Abschnitte. Die Stimme bleibt vorläufig das deutsche Piper-Modell. Der Hörvergleich zeigt die beiden Entwurfsfassungen. Die [aktuelle Hörprobe](previews/hoerprobe.mp3) kommt direkt aus dem Spielmischer.

20 Regeltests bestanden. Im Firefox-Test gelangen sechs Rückschläge hintereinander, die Übergaben aller vier Doppelzonen, vier Baseball-Wurfarten mit kurzen und langen Gesten sowie Putts aus 2, 4, 6 und 8 m. Die Browserprüfung umfasste Zwei- bis Vierergruppen, Langfassungen, Meisterschaft, erneutes Stechen, Revanche, Einstellungen und Ton. Ausstehend sind der Vergleich mit einer menschlichen Aufnahme, die Hörabnahme, externe Spielgruppen und Messungen an echten Mobilgeräten.

## Ursprünglicher Plan und Ausgangsmessung

Alle folgenden Vergleiche beziehen sich auf `28aa58b`. Die Angaben «heute» und «bisher» beschreiben diesen früheren Stand.

**Erste Ausbaustufe für die nächste spielbare Version**

Vom Startbild direkt ins Tennis, einen Ballwechsel spielen, danach einen Bowlingwurf. An diesen beiden Szenen müssen Sprachregie, Geräusche, Kamera, Bewegung und Anzeige zusammenpassen. Erst dann die übrigen Disziplinen und Sprachaufnahmen ausarbeiten. Für das erste Arbeitspaket würde ich etwa die Hälfte der Zeit für den Ton reservieren.

Der [Hörvergleich](HOERVERGLEICH.html) ist ein separater Entwurf und lässt sich lokal im Browser öffnen. A verwendet vorhandene Sprachclips. B verwendet neue Fassungen mit demselben deutschen Piper-Modell. Beide laufen wahlweise allein oder mit denselben neu entworfenen Geräuschen. Die Sprachpegel sind für den Vergleich angeglichen. Die Probe vergleicht Regie und Timing. Die endgültige Sprecherwahl ist offen.

## 1 · Warum der Sprecher Vorrang hat

Die [Schnittmarken](core/stimmen.js) enthalten 195 Abschnitte. Das aktuelle System verbindet Ruf und Nachsatz mit einer festen Pause von 155 ms. Die Länge des nächsten Spielabschnitts berücksichtigt es bei der Auswahl der Pointe bisher nicht.

| Szene | Bis zum nächsten Spielabschnitt | Ruf mit erstem Nachsatz heute | Vorschlag |
| --- | ---: | ---: | --- |
| Tennis · Netz | 1,30 s | 2,11 s | «Netz!» in 0,38 s. Der nächste Aufschlag gehört den Spielenden. |
| Bowling · Strike | 1,40 s | 2,12 s | Normaler Frame nur «Strike!». Beim Schlusswurf mit Zeit für die Siegerehrung zusätzlich «War das Absicht?» |
| Golf · Putt | 1,40 s | 2,12 s | Erst den Becher hören, dann «Schöner Putt!» in 0,57 s. |
| Baseball · Home Run | Wiederholung kann übersprungen werden | 2,23 s | «Home Run!» sofort. «Der gehört jetzt dem Nachbarn.» nur bei ausreichend langer Wiederholung. |
| Boxen · Rundenpause | 2,00 s | 1,44 s | Auf die Glocke folgen «Pause!» und trocken «Wovon?». Vor dem nächsten Gong bleibt Ruhe. |

Die Sprachdauer schliesst die Sprechpause ein, aber keine Ladezeit und keinen Vorlauf nach dem Ereignis. **Alle 17 vorhandenen Tennisvarianten mit Nachsatz dauern länger als die 1,30 s bis zur erneuten Aufschlagbereitschaft.** Bei sofortigem Weiterspielen kann der nächste Schlag einen laufenden Satz abschneiden. Nicht jede Ansage erhält heute eine Pointe. Die Zahlen beschreiben das Risiko für den Fall, dass eine ausgewählt wird.

### Die Stimme

Der gewünschte Wiedererkennungseffekt entsteht durch ein sportliches, sehr kurzes Urteil, eine kleine Pause und den überraschend höflichen Nachsatz. Die Stimme bleibt eigenständig. Keine übernommenen Aufnahmen, Melodien oder nachgeahmte Identität des Originalsprechers.

| Rolle | Regie | Einsatz |
| --- | --- | --- |
| Platzsprecher | Klarer Antritt, hörbares Lächeln, ein betontes Wort, knackiges Ende. Bei besonderen Treffern hörbar mehr Luft und Höhe. | «Strike!», «Ass!», «Home Run!» |
| Schiedsrichter | Ruhig, präzise, gleichmässige Zählzeiten. Keine Pointe während einer Entscheidung. | Fehler, Aus, Anzählen, Rundenbeginn |
| Gastgeber | Gleiche Stimme, näher am Mikrofon, etwas leiser und mit fallender Satzmelodie. Nie auf die eigene Pointe lachen. | Schlusswurf, Wiederholung, Podest |

**Stimmvergleich vor einer Neuproduktion.** Dieselben zwölf kurzen Texte mit der aktuellen Stimme, einer neu inszenierten synthetischen Alternative und einer eingesprochenen deutschen Stimme vergleichen. Die Aufnahmerechte vor dem Einbau klären. Gleiche Lautheit, identische Spielszenen, wechselnde Reihenfolge. Zwei Interpretationen für einen normalen und einen entscheidenden Punkt aufnehmen. «Strike», «Spare», «Putt», «Home Run» und «General Ted» auf Natürlichkeit prüfen. Erst nach der Auswahl die häufigsten Rufe ersetzen, anschliessend seltene Ansagen und Duelle.

**Persönliche Sticheleien für besondere Momente.** Diese Texte sind weitere Vorschläge. Die Figur reagiert möglichst schon vor dem letzten Wort.

- Martin rettet einen Spare gegen Diana. «Diana, den zweiten Versuch bitte auch ins Protokoll.» Diana prüft die Anzeige noch einmal.
- Diana gewinnt gegen Martin. «Martin, das zählt auch ohne deine Unterschrift.» Martin setzt zum Widerspruch an und lässt die Hand sinken.
- Lara gewinnt nach Rückstand gegen Ted. «Ted, die Führung war nur ausgeliehen.» Ted schaut demonstrativ zur Anzeigetafel.
- Ted schlägt Lara. «Lara, die Geschäftsleitung nennt das jetzt Teamarbeit.» Lara applaudiert genau zweimal.

Bei eigenen Namen bleiben die Sprüche situationsbezogen. Im Training hat ein konkret nutzbarer Hinweis Vorrang. Keine Häme nach jedem Anfängerfehler. Die bisherigen Einstellungen **Bissig**, **Nur Rufe** und **Aus** bleiben erhalten.

### Die Ansage bekommt nur die freie Zeit

1. Das Sportmodul meldet das Ergebnis, die Bedeutung des Moments und den frühesten nächsten Einsatz. [announcer.js](core/announcer.js) prüft unmittelbar vor der Wiedergabe die verbleibende Zeit.
2. Zuerst Kontakt oder Glocke, dann der Ruf. Als Ausgangswert 80–180 ms Abstand testen, bei Pinfall etwas mehr. Vor einer Pointe 220–340 ms lassen. Dauer der Clips, Sprechpause und 150 ms Sicherheitsabstand müssen zusammen hineinpassen. Sonst entfällt der Nachsatz. Bei einem offenen Zeitfenster nur kurze Rufe zulassen.
3. Anzählen, Spielentscheidung und Übergabe haben Vorrang. Späte Kommentare verwerfen. Bei Abbruch oder übersprungener Wiederholung kurz ausblenden und ausstehende Untertitel löschen. Das Spiel wartet nie auf einen Spruch.
4. Als ersten Richtwert maximal eine normale Pointe in 12 s und denselben Nachsatz frühestens nach 60 s prüfen. Bei einer direkten Revanche den letzten Duellspruch überspringen. Bei langen Folgen von Fehlern kurze Hilfestellung oder Ruhe.

## 2 · Sounddesign, das den Spielzug erklärt

Heute laufen Musik und alle Effekte in [audio.js](core/audio.js) gemeinsam auf 36 % Verstärkung herunter, sobald der Sprecher einsetzt. Damit werden auch Ballkontakt und andere wichtige Signale leiser. Die Menüfigur wiederholt sich rechnerisch nach 32 Schritten zu je 206 ms, also nach rund 6,6 Sekunden. Das Bowlingrollen verwendet einen festen Rauschanteil von 2,1 Sekunden, selbst wenn die Kugel länger unterwegs ist.

| Bereich | Nächste Fassung | Hörtest |
| --- | --- | --- |
| Menü | Eigenes kurzes Motiv aus E-Piano, gezupftem Bass und leichter Perkussion. Zwei wechselnde 8-Takt-Phrasen, dazwischen bewusst Luft. Auswahl, Bestätigung, Zurück und gesperrte Wahl erhalten vier verwandte Klangzeichen. | Nach zwei Minuten Ruhe im Menü fällt keine harte Schleife auf. Zurück und Bestätigen sind mit geschlossenen Augen unterscheidbar. |
| Spielfeld | Eigene Aufnahmen oder nutzungsrechtlich geklärte Geräusche für Material und Kontakt. Je drei bis fünf Varianten pro häufigem Treffer. Lautstärke aus dem tatsächlichen Impuls, Panorama aus der Position. | Ein Streifschuss ist vom satten Treffer hörbar verschieden. Zehn Schläge hintereinander klingen nicht mechanisch gleich. |
| Publikum | Ein leiser Grundraum pro Sport. Einzelne Gruppen reagieren um 80–300 ms versetzt. Bei knappen Bällen zunächst Spannung, danach Jubel oder hörbares Bedauern. | Ein gewöhnlicher Punkt, ein langer Ballwechsel und ein Matchball haben drei unterschiedliche Reaktionen. |
| Ergebnis | Kleines Bestätigungsmotiv beim Punkt, kurze eigene Fanfare beim Match, ausgearbeiteter Abschluss auf dem Podest. Nur die höchste erreichte Stufe abspielen. | Der letzte Strike löst keine drei parallel laufenden Erfolgsmelodien aus. |

**Mischung für den ersten Test.** Stimme, Treffer und Regelsignale, Publikum und Raum, Musik sowie Menütöne getrennt regeln. Während der Sprache Musik um etwa 6 dB, Publikum um 4 dB und unmittelbare Treffer um höchstens 1–2 dB senken. Die Glocke und das Anzählen bleiben verständlich. Rückkehr über 200–350 ms. Diese Werte sind Startpunkte. Die endgültige Mischung auf Telefonlautsprecher, Kopfhörer und in Mono abstimmen. Bestehende Lautstärke- und Stummschalter weiterverwenden.

## 3 · Eine vertraute, eigenständige Oberfläche

Die [Wii-Sports-Anleitung, Seiten 4–5](https://csassets.nintendo.com/noaext/image/private/t_KA_PDF/Wii_Wii_Sports?_a=DATAg1AAZAA0#page=3) zeigt die Sportauswahl vor Spielerzahl und Figurenwahl. Dieses Prinzip passt zu einer spontanen Runde. Im [aktuellen Spiel](main.js) führen Spielen, Anzahl, Namen und Figuren zuerst durch mehrere Entscheidungen, bevor die Sportarten erscheinen.

**Neuer Weg für eine erste Runde**
Start → Sport → Besetzung und Spielvariante → Los. Auf dem Startbildschirm genügt die erste Berührung auch zur Audiofreigabe. Wer zuletzt mit Martin und Diana spielte, kann direkt «Wieder mit Martin und Diana» wählen. Die bisherigen Sitzungsdaten reichen dafür aus. Keine zusätzliche Anmeldung oder Speicherung persönlicher Namen.

| Ansicht | Was sichtbar sein soll | Was sich bei der Bedienung tut |
| --- | --- | --- |
| Sportwahl | Fünf grosse, helle Sportflächen und separat die Meisterschaft. Eigene Piktogramme, viel Freiraum, Seepanorama am Horizont. Training als gut lesbare Umschaltung. | Beim Fokussieren hebt sich die Fläche leicht, bekommt eine türkise Kontur und spielt einen leisen Ton. Auf Touch genügt ein Tippen. |
| Besetzung | Zwei bis vier grosse Plätze mit den Gesichtern von Martin, Diana, Lara und Ted. Namen lassen sich direkt am Platz ändern. Optionen bei der gewählten Sportart. | Nach der Wahl dreht sich die Figur zur Gruppe. Bei Doppel steht schon hier fest, wer mit wem und in welcher Zone spielt. |
| Einstieg | Eine animierte Bewegung, ein kurzer Satz und eine Startfläche. Die bekannten Figuren zeigen den Schwung. | Erfahrene Spieler überspringen die Demonstration. Ein Probeschwung im Training wird unmittelbar beantwortet. |
| Während der Partie | Oben der wesentliche Spielstand, unten die zuständige Person. Die Mitte bleibt für Ball, Netz, Pins und Handschuhe frei. | Form, Name und Farbe wechseln gemeinsam. Eine kurze Einblendung erklärt den Fehler. Untertitel beanspruchen einen eigenen Bereich. |
| Pause und Ergebnis | Weiterspielen, Steuerung und Ton direkt erreichbar. Auf dem Podest Platzierung, eine sportliche Kennzahl und die Revanche. | Die Revanche erhält Besetzung und Regeln. Ein Sportwechsel behält die Gruppe. Ein Rücksprung verliert keine bereits gewählte Figur. |

**Gestaltungsrichtwerte.** Offwhite `#F7FCFF`, Schrift `#093665`, Fokus `#00A3D2`, aktiver Spieler `#FFDA4A`. Die vorhandenen Schriften DM Sans und Barlow Condensed sowie Pfote, Bergkulisse und Spielerfarben behalten. Mindestens 48 × 48 CSS-Pixel pro wichtigem Touchziel anstreben. Druckreaktion in 80–120 ms, Ansichtswechsel in 180–240 ms. Keine Eingabesperre durch Animationen. Bei reduzierter Bewegung genügen Farb- und Konturwechsel. Die [Hörprobe](HOERVERGLEICH.html) zeigt die vorgeschlagene Gestaltung an einer bedienbaren Auswahl.

## 4 · Mechanik, Körperbewegung und Klang je Sport

Ein Kontakt soll **ein einziges Ereignis** auslösen. Die Spielsimulation bestimmt Zeitpunkt, Ort, Stärke und Ergebnis. Die [Figuren](characters/athlete.js), Kamera, [Tribüne](core/world.js), Geräusche und Anzeigen erhalten dieselbe Information. So wird ein lauter Treffer erst hörbar, wenn Schläger, Kugel oder Handschuh sein Ziel erreicht.

| Sport | Was als Nächstes besser werden soll | Bild und Ton | Nachweis |
| --- | --- | --- | --- |
| [Tennis](sports/tennis.js) | Das grosszügige Rückschlagfenster erhalten. Platzierung bei flachen und steilen Diagonalgesten ohne plötzlichen Richtungswechsel abstimmen. Im Doppel früh die zuständige Person zeigen. | Kleiner Vorbereitungssprung, Blick zum Ball, Standbein setzen, Schulter drehen, Kontakt und Ausschwingen. Saitenknall, Schnitt, Boden und Netz separat. Zuschauer folgen dem Ball. | Sechs Rückschläge bleiben möglich. Bei fast identischen Winkeln um 45° darf der Zielpunkt nicht von einer Seite zur anderen springen. |
| [Bowling](sports/bowling.js) | Startposition und reproduzierbaren Drall behalten. Den Übergang von Gleiten zu Rollen spürbarer machen. Eintrittswinkel und verbleibende Pins im Training erklären. | Letzter Gleitschritt, Knie federt, Hand öffnet sich an der Foullinie. Rollgeräusch folgt Tempo und seitlicher Lage bis zu Pins oder Rinne. Hohler erster Schlag, Kettenreaktion, einzelner Nachzügler. | Langsamer und schneller Wurf enden akustisch am tatsächlichen Kontakt. Einzelnen Aussenpin räumen. Wurfspur und Pinstand bleiben sichtbar. |
| [Golf](sports/golf.js) | Auf dem Grün eine Übungslinie für die ersten Meter anbieten. Probeschwung und echten Schlag klar unterscheiden. Hang, Wind und Untergrund bleiben entscheidend. | Ruhiger Stand, Gewichtsverlagerung, Kopf erst nach dem Kontakt heben. Driver, Eisen, Sand, Gras und Becher klingen verschieden. Leise Umgebung beim Zielen. | Putts aus 2, 4, 6 und 8 m wiederholen. Zielen kostet keinen Schlag. Ein Fehlschlag erklärt Richtung oder Tempo. |
| [Baseball](sports/baseball.js) | Derzeit zählt der Schlag beim Loslassen. Beginn des Schwungs und Durchgang an der Platte getrennt prüfen. Ein gut begonnener normaler Wisch soll zur grünen Zone passen. | Schritt, Hüftdrehung, Schläger am Ball, Loslaufen. Holztreffer, Handschuhleder und Rückwurf unterscheiden. Bei knappen Entscheidungen Base und Läufer gemeinsam zeigen. | Vier Wurfarten mit kurzen und langen Wischbewegungen. Schlag ins Feld, Foul, Fly Out, Doppelspiel und übersprungene Wiederholung prüfen. |
| [Boxen](sports/boxing.js) | Deckung, Ausdauer und den Moment für einen Konter deutlicher zeigen. Nach einer Kombination braucht die Figur wieder einen stabilen Stand. | Schulter führt, Ellbogen folgt, Faust kehrt zur Deckung zurück. Luftzug, gedämpfter Block und Treffer unterscheiden sich. Beim Anzählen tritt das Publikum zurück. | Block lösen ohne Gegenschlag. Zwei Personen können gleichzeitig reagieren. Glocke und jede Zahl bleiben klar hörbar. |

**Figuren und Kamera.** Die vorhandenen Reaktionen auf Sieg und Niederlage um «knapp», «überrascht» und «erleichtert» erweitern. Martin prüft beim knappen Aus die Linie, Diana zählt zurück, Lara federt schon zur nächsten Aktion, Ted legt ein Ohr an. Kleine Reaktionen laufen während der Erholung. Nahaufnahmen sind dem Punktende vorbehalten und jederzeit überspringbar. Keine Kamera schneidet aus einer laufenden Geste heraus.

## 5 · Reihenfolge und Abnahme

| Priorität | Arbeitspaket | Fertig, wenn … |
| --- | --- | --- |
| P0 · zuerst | [Hörvergleich](HOERVERGLEICH.html) anhören, zwölf Stimmproben produzieren, Sprecher wählen. Parallel die diagonale Tennissteuerung korrigieren. | Ein kurzer Ruf ist auf dem Telefon verständlich. Fast gleiche Gesten ergeben benachbarte Zielpunkte. |
| P0 · danach | In Tennis und Bowling den Ton mit der Bewegung verbinden. Sprachdauer, getrennte Lautstärken, Ballkontakt und Publikum zusammen prüfen. | Keine Pointe überlebt ungewollt den Spielerwechsel. Der erste Pin ist einzeln hörbar. Der Rückschlag gelingt mit oder ohne Ton. |
| P1 | Sportwahl, Mannschaftsaufstellung, Kurzhilfe, Spielstand, Pause und Podest als zusammenhängenden Ablauf bauen. | Eine neue Gruppe beginnt ohne Erklärung. Die gleiche Gruppe startet eine Revanche mit einem Tastendruck. |
| P1 | Die anderen drei Sportarten nach dem gleichen Prinzip überarbeiten. Figuren und Zuschauer bekommen situationsbezogene Reaktionen. | Alle fünf Disziplinen lassen sich am Klang unterscheiden. Die Abläufe bleiben auch stumm vollständig verständlich. |
| P2 | Restliche Sprachvarianten, persönliche Duelle, Musik und Feinabstimmung fertigstellen. | Eine ganze Meisterschaft funktioniert ohne auffällig wiederholte Sprüche, überlagerte Signale oder verlorene Einstellungen. |

**Reproduzierbarer Tennisfall.** In [placement](sports/tennis-rules.js) wechselt die Achse bei gleich grosser horizontaler und vertikaler Bewegung. Im lokalen Test ergaben `dx = 0.20`, `age = 0.20`, `gap = 0.65` und `dy = 0.200` einen Zielwert von −2,548 m. Bei `dy = 0.201` lag er bei +2,548 m. Das ist ein Sprung um 5,096 m bei weniger als einem Bildschirmpixel Unterschied auf 390 Pixel Höhe. Die Achse über einen schmalen Winkelbereich kontinuierlich überblenden. Als Ziel bei dieser Messreihe höchstens 0,10 m Sprung zulassen. Für beide Seiten, Aufschläge und Rückschläge testen. Gerade Gesten müssen weiterhin mittig landen.

### Prüfliste vor der Freigabe

- **Hören.** Fünf Personen hören die zwölf Rufe zunächst ohne Untertitel in wechselnder Reihenfolge. Mindestens elf von zwölf sollen auf Anhieb verständlich sein, jeweils bei mindestens vier Personen. Danach dieselben Szenen mit Publikum und Musik spielen. Nach zehn Minuten fragen, welche Ansage sie gern noch einmal hören würden und welche nervt.
- **Spielen.** Fünf neue Zweierteams beginnen ohne Einweisung. Ziel sind bei vier Teams in der ersten Minute ein Aufschlag und drei Rückschläge. Im Bowling sollen sie nach einem Fehlwurf die Linie bewusst zu einer benannten Seite verschieben können.
- **Sehen.** Kleine Querformate ab 640 × 360, Hochformatpause, lange Namen, vier Touchzonen, Tastatur, Untertitel und reduzierte Bewegung prüfen. Trefferbild, Tonbeginn und sichtbaren Ballabflug in einer Aufnahme vergleichen. Zielwert für den Abstand auf kabelgebundener Ausgabe höchstens 50 ms. Bluetooth-Verzögerung getrennt protokollieren.
- **Technik.** [Regeltests](tests/rules.mjs), [Gesten](tests/controls.py), [Ton](tests/sound.py), [Feldspiel](tests/field.py) und [Turniere](tests/browser.py) erweitern. Schnelles Weiterspielen, Ladefehler, Pause mitten im Satz, übersprungene Wiederholung und deaktivierten Ton prüfen. Lokale Dateien, Unterpfad, zwei bis vier Personen, Solotraining, Statistiken und Spielstände erhalten.

### Was hier geprüft wurde

Die 51 lokalen Spieldateien stimmten beim Einstieg mit dem Git-Stand `28aa58b` überein. Ausgewertet wurden Quellcode, Menübilder, Clipzeiten und die diagonale Tennisberechnung. Der separate Hörvergleich enthält sechs Szenen mit je zwei Fassungen und zwei Tonspuren. Alle 24 MP3-Varianten liessen sich in Chrome 159 dekodieren und starten. Wechsel, Stopp, automatisches Ende und Seitenbreiten von 320 bis 1230 Pixeln wurden geprüft. Die neuen Geräusche der Probe sind eigens synthetisierte Skizzen. Grundlage der Sprache ist [Piper mit de_DE-thorsten-high](SOUND.md#herkunft-und-erzeugung).

**Offen bleiben** die Beurteilung nach Gehör, der Vergleich unterschiedlicher Stimmen, echte Mobilgeräte und die Spieltests mit neuen Gruppen. Die Hörprobe und dieser Plan sind vom laufenden Spiel getrennt.
