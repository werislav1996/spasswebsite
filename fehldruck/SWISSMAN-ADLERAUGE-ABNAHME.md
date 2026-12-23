# SWISSMAN · 08 Adlerauge
## Der letzte Zug aus Sonnrain

Der [Nachtrag zum Leveldesign und zum steuerbaren Sinkflug](SWISSMAN-ADLERAUGE-LEVELDESIGN.md) beschreibt die Fassung nach der Überarbeitung von Sonnrain. Die folgenden Abnahmen dokumentieren ihre jeweiligen früheren Prüfstände.

## Gemeinsame Abnahme nach PR 26

Basis ist [`4f18ab3`](https://github.com/werislav1996/spasswebsite/commit/4f18ab35fbde24a53579fba07ea1dddeb0116f72). Sie enthält die bisherigen Änderungen an 01–07 einschliesslich Zürich, Kloten, Vierwaldstättersee, Meggen und Schöllenen. Die Einträge für Adlerauge kamen zu diesem Stand hinzu. In den sieben gemeinsam bearbeiteten Dateien `swiss-atlas.js`, `swiss-plan.js`, `swiss-fundplan.js`, `swiss-kulisse.js`, `swiss-kulisse-ton.js`, `swiss-ortsbau.js` und `swiss-requisiten.js` entsprechen alle hinzugefügten und entfernten Zeilen dem isolierten Adlerauge-Diff. Der [Bericht am Festungstor](SWISSMAN-07-UEBERGABE.md) bleibt erhalten.

- **Vergleich mit der Basis** · Alle sieben Kartendefinitionen und Startzustände stimmten überein. Eine lokale Node-Probe verglich je Karte die ersten sechs Sekunden auf Normal mit gleichen Eingaben und fester Zufallsfolge. Alle 5’040 Spielzustände und 243 Ereignisse stimmten überein. In den 21 Three-Szenen bei 0, 3 und 6 Sekunden stimmten Geometrien, Transformationen, Sichtbarkeit und die geprüften Materialwerte überein. Die Schriftmessung war emuliert. Pixel und Ton wurden dabei nicht verglichen.
- **Kampagne im Browser** · `python -B -X utf8 tests/swiss-kampagne.py --limit 180` lief in Chrome mit einem frischen Profil auf Normal von Zürich bis zum Ende von Kapitel 13. Der automatisierte Testspieler steuerte alle 13 Missionen. Die Menüs zeigten die Folge 06 Tiefschlag → 07 Teufelsbrücke → 08 Adlerauge → 09 Réduit. Nach jeder Mission bestätigte der Test die Freigabe und den Bericht mit sechs Abschnitten. Am Ende waren alle Kapitel wählbar und alle 13 Berichte abrufbar.
- **Übergang und Speicherstände** · `node tests/schoellenen-stand.mjs` prüft Tod, Neuversuch, Fortsetzen, Wiederholung und den Wechsel von 07 zu Adlerauge. `node tests/swiss-adlerauge-speicher.mjs --referenz ../tmp/adlerauge/vorher` las mit Spielcode von PR 26 erzeugte Sicherungen von Kontrollpunkt 3 in 07 und Réduit. Die laufenden Missionen blieben erhalten. Réduit liegt jetzt auf Rang 9. Für die Referenz wurden die JavaScript-Dateien sowie die Testspieler aus dem Basiscommit in ein lokales Verzeichnis exportiert.
- **Karten und Eingaben** · `node tests/swiss-weg.mjs 7,13 1 normal` erreichte beide Missionsenden auf dem Alternativweg. Die Einzeltests für Karte, Zug, Scharfschützen, Drohnen, Speicherung und alle 13 Welten liefen durch. `node tests/swiss-fundorte.mjs` prüft jetzt auch die erhöhten Ablagen in 04, 06 und 07. Alle 675 Fundproben der zwölf bisherigen Missionen bestanden. Hinzu kommen 39 Fundproben von Adlerauge im Speichertest.

Die Befehle in diesem Abschnitt laufen in `fehldruck/`. Die Messwerte und lokalen Bildbelege im folgenden Abschnitt entstanden vor der Integration.

## Abnahme des Adlerauge-Einzelbranches

**Prüfstand vom 22. Dezember 2026** im eigenen Worktree von `werislav1996/spasswebsite`, Branch `codex/swissman-level-08-adlerauge`. Der Ausgangscommit ist `901028dd9880d99f5f1c7f98536b7a6de2e298aa` auf dem abgerufenen `origin/main` nach PR 23. Die Referenz `f2ab73764d7ad19960dda040fabae4bbe2a9fa9b` nach PR 21 liegt davor. Zürich und Kloten waren schon enthalten. Vor dem Anlegen des Worktrees wurden Status, Branch, HEAD und Worktree-Liste geprüft. Der neue Arbeitsbaum war sauber und `swiss13` frei. Die Arbeitsbäume mit laufenden Änderungen blieben unberührt. Kein Merge, Rebase, Push oder Deployment.

### Spielen

Im Repository mit `python fehldruck/serve.py --port 8224` starten und [FEHLDRUCK](http://127.0.0.1:8224/fehldruck/) öffnen. **SWISSMAN → Neue Kampagne** führt nach 07 Teufelsbrücke über **Weiter** zum Festungstor. Nach der Freischaltung ist **SWISSMAN → 08 Adlerauge** ein separater Wiederholungsversuch.

Am Lieferhof die Westtreppe oder den Kabelstollen wählen. Von beiden Wegen gelangt man zur Beobachtungsebene. Der erste freie Blick startet den Einstieg. Auf A die Westgalerie und das Abfahrtssignal beobachten, auf B den Viadukt und auf C den Torantrieb. Bei einem Reflex hinter die Wange oder in den Quergang treten. Der kurze Ton und der rote Streckenabschnitt zeigen eine Übernahme an. Nach der Einfahrt des **zweiten** Wagens schliesst das Schutztor. Die Wartungsschleuse öffnet und der Rückweg führt bis auf die Eingangsebene der Halle. Erst dort erscheint der Bericht. **Weiter** öffnet 09 Réduit.

| Aktion am Pult hinter dem Sichtschutz in B | PC | Standardcontroller | Touch |
| --- | --- | --- | --- |
| Übernehmen oder verlassen | F | A | Drohne oder Zurück |
| Schwenken und nach dem Start lenken | Maus | Rechter Stick | Wischen |
| Predator wechseln | B | RB kurz | Wechsel |
| Vergrössern | Rechte Maustaste | LT | Lupe |
| Nach Freigabe feuern | Linke Maustaste erneut drücken | RT | Feuer |

Die beiden Kameras folgen demselben laufenden Gefecht. Je zwei Angriffe gelten ausschliesslich für die beiden Panzerfahrzeuge und die beiden Helis. Ein gefährdeter Zug, ein Hindernis oder ein ungültiges Ziel sperren die Freigabe. Nach der Freigabe erneut feuern und im Sinkflug mit Blickbewegungen korrigieren. Die Optik zeigt direkt in Flugrichtung. Ein Abbruch über Zurück beendet den Flug und die Ladung bleibt verbraucht. Eine Streife kann den Bediener erreichen. Beim Rückwechsel bleiben Waffen, Optik, Haltung und Standort erhalten.

Die Standardausgabe umfasst SG 550, Barrett M82 mit 4–8×-Optik und eine passende Seitenwaffe. Nach dem ersten erfolgreichen Missionsabschluss sind auch in Adlerauge alle 31 tragbaren Modelle auf ihren passenden Plätzen wählbar. Wer ohne M82 startet, findet eine im **Leitstand links vom mittleren Fenster**. Der gelb markierte Koffer liegt am Boden. Wähle den gewünschten Hauptplatz und tausche mit **F**. Die abgelegte Waffe bleibt samt Restmunition im Koffer. **X** wechselt zwischen überlappenden Aktionen.

Das Standardmagazin der M82 enthält fünf Patronen, die Startreserve acht. Die Fächer im Leitstand enthalten je acht, jenes am Oststeg fünf. Am roten Fach gibt es bei leerer Waffe pro aktiver Fahrzeugbedrohung einmal die fehlenden Treffer plus zwei normale Patronen. Weitere Details stehen in [Fundorte und Vorräte](SWISSMAN-FUNDORTE.md).

`node tests/startwaffen-adlerauge.mjs` prüft Altstände, wiederholte Bestätigung, Tausch und Rücktausch sowie die sichtbaren Modelle. Der vollständige Eingabelauf startet mit Pistole, SG 550 und Walze 12, holt die M82 am Leitstand und sichert den Zug. Die vier Kontrollpunkte halten vor und nach dem Tausch fest, welche Waffe im Koffer liegt.

### Einfügung und Spielstände

| Sichtbar | 01–07 | 08 | 09 | 10 | 11 | 12 | 13 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Intern | swiss01–07 | swiss13 | swiss08 | swiss09 | swiss10 | swiss11 | swiss12 |
| Kapitel ab der Einfügung | bis Teufelsbrücke | Adlerauge | Réduit | Weisser Tod | Schwarzer Himmel | Stahlgewitter | Eidgenosse |

Die einzige Reihenfolge steht in [swiss-reihenfolge.js](swiss-reihenfolge.js) unter `folge`. `rangVon`, `internAn`, `nachfolger`, `kennung`, `kapitel` und `istFinale` trennen Anzeige und Kartenkennung. Der Atlas bleibt nach interner Nummer indiziert. Die 373 regulären Posten und 96 Reservisten der früheren zwölf Karten werden getrennt geprüft. Mit 24 regulären Personen in sechs Gruppen (4, 6, 5, 5, 4, 0) und dreimal vier Reservisten ergeben sich **397 + 108**. Fahrer und Piloten zählen einmal, die acht Techniker separat.

Unter `nassfutter.fehldruck.swissman.v1.` hat ein gültiges `freigabe.v2` Vorrang. Ein alter Wert `kapitel` von 1 bis 7 bleibt gleich, 8 bis 12 werden zu Rang 9 bis 13. Erst ein bestätigtes Ende schliesst die Kampagne ab. Die Umrechnung validiert und liest nach dem Schreiben zurück. Die alten Kennungen, Berichte und Kontrollpunkte bleiben beim Umrechnen erhalten. Altes aktives Réduit öffnet wieder Réduit. Eine alte abgeschlossene Kampagne bietet Adlerauge zum Nachholen an. Ein bestätigter Neustart behält offene Kapitel. `probe` schreibt keinen Kampagnenfortschritt.

Die Mission führt den Zustand in `sw.adlerauge` mit Version 1. Bahn und Türen, acht Passagierwege, Fahrzeugzustände, Sitzwechsel, Schützen und Ladungen werden zusammen mit Dienst, Beute, Waffen und Statistik gelesen. Der Abschnittswechsel wird sofort gezählt. Kontrollpunkte 2–5 entstehen im nächsten sicheren Fenster. Während Alarm, Zielwarnung, gefährlichem Beschuss, Ausstieg, Pultbedienung oder offenem Angriff bleibt die frühere Generation massgeblich. Ohne geladene Drohne und ohne einsetzbare Barrett-Patrone bleibt sie ebenfalls erhalten. Die Wiederaufnahme liest `aktuell`, bei Fehlern `zuvor`. Der Archivpfad `vorUmbau` und die Fortsetzung im Tab bei vollem Speicher bleiben erhalten. Ein ungültiger Bericht vor dem Halleneintritt öffnet kein Folgekapitel.

### Karte und Zeitablauf

Die Draufsicht (`draufsicht.svg`), die beiden Höhenschnitte (`hoehenschnitte.svg`) und der Plattformplan (`plattform.svg`) stammen aus der laufenden Kartendefinition. Die Dateinamen der lokalen Belege beziehen sich auf `tmp/adlerauge/` im Prüfworktree. Die Skripte unten erzeugen die Belege getrennt von den Spieldateien.

| Messung | Ergebnis |
| --- | --- |
| Festungstor / Lieferhof / Werkzeugausgabe / Pumpenraum | 25 × 14 m / 25 × 16 m / 11 × 8 m / 14 × 10 m. Die überdachte Einfahrt verteilt sich auf Tor und Hof. |
| 3D-Wegpunkte vom Festungstor nach A / C | 200,50 m / 211,85 m |
| Gegangene Strecke bis zum Auslösen der Bahnhofsphase auf Normal | 194,6 m / 206,7 m |
| Rückweg ab C / tatsächlich gezählte Phase 6 | 151,90 m / 149,7 m |
| Niveaus und Plattform | 10, 18, 26, 36 m, also 26 m Aufstieg. Platte von x −17 bis +17, Quergang 3 m tief |
| Treppen, Türen, Durchgang | 21 Treppenläufe mit 2,38 m Breite. Kleinste Tür 1,90 m. Bewegungsproben mit 2,06 m Kopfhöhe, an Türmitten 2,17 m |
| Gleis und Wagen | z −76, Höhe 8 m. Zwei 10,60 m lange Wagen mit 11,40 m Versatz. Zugspitze von x −42 bis +81,42 m, Tunnelmund bei +59 m |

Die Phasengrenze liegt beim Eintritt in den Sichtbereich vor dem äussersten Wegpunkt. Im Spiel kürzt die Steuerung Kurven ab. Deshalb unterscheiden sich Wegpunktlängen und gelaufene Abschnitte. Die Messdatei (`karte.json`) enthält 18 Sichtlinien in beide Richtungen. Geprüft wurden unter anderem Treppen vorwärts, rückwärts und diagonal, der unterbrochene Quergang auf Höhe 18, die Durchgänge auf Höhe 36, verdeckte Gegenseiten, der Pultplatz und die M82-Mündung mit beiden Vergrösserungen und Fokus. A erreicht S1 auf 108,90 m, C erreicht S3 auf 109,45 m. Auf dem oberen Aussenpodest ist die Westgalerie bereits sichtbar.

Die Übernahme verlangt eine tatsächliche Bedienung oder einen aktiven Fahrzeugangriff. Mehrere Ursachen teilen die Frist von 24 / 18 / 15 s. Der Wegfall der letzten Ursache im Grenztakt hat Vorrang. Im isolierten Zugversuch dauerte die Talfahrt 196,25 s, bei früher Abwehr 178,85 s. Der zweite Wagen und die Lücke zwischen den Wagen halten das Tor offen. Die Rettung beendet die Angriffe und gibt den Rückweg frei.

S1 trifft zuerst die vorhandene Fensterkante. S2 steigt zur Dachstellung auf und wechselt nach dem Schuss hinter dem Aufbau die Seite. S3 stammt aus dem Transportheli. Nur diese drei Schützen verwenden das Fernprofil bis 145 m. Im Einzelversuch auf Normal lagen 1,500 bis 1,508 Simulationssekunden zwischen Warnung und Schuss. Jeder Schadensschuss kostete 18 Schutzpunkte. Der Warnschuss war harmlos. Zwei verdeckte Wege, Rauch, der Leitstand, Fokus, erneute Sicht und das unveränderte Gefechtsprofil einer anderen Karte waren Teil der Prüfung.

### Läufe mit Spieleingaben

Der Testspieler steuert Bewegung, Zielen, Abzug, Nachladen, Pult und Kamera über das normale `step` mit 120 Hz. Er kennt die Karte und die Ziele. Die sechs Hauptläufe verwenden ausschliesslich Spieleingaben für Bewegung, Kampf und Missionsfortschritt. Alle enden an der Hallentür. West nutzt keinen Fokus und fängt den Transportheli in der Luft ab. Ost benutzt Fokus und lässt dessen Besatzung aussteigen. Beide Panzerfahrzeuge werden gestoppt, der Angriffsheli dreht ab. Die folgenden Tabellen verwenden die sechs vollständigen Messreihen (`wege-final.log`).

| Route | Meter | Sekunden | HP | Schüsse gesamt | M82 übrig, Magazin + Reserve | Angriffe P1 / P2 |
| --- | --- | --- | --- | --- | --- | --- |
| West · Leicht | 492,6 | 280,84 | 100 | 45 | 1 + 3 | 2 / 2 |
| West · Normal | 492,6 | 279,62 | 54 | 55 | 1 + 3 | 2 / 2 |
| West · Schwer | 492,6 | 279,67 | 89 | 55 | 1 + 3 | 2 / 2 |
| Ost · Leicht | 543,3 | 283,97 | 100 | 50 | 1 + 0 | 2 / 1 |
| Ost · Normal | 543,3 | 286,38 | 100 | 60 | 3 + 0 | 2 / 1 |
| Ost · Schwer | 543,3 | 286,38 | 84 | 60 | 3 + 0 | 2 / 1 |

Die Abschnittswerte zeigen **Meter / Sekunden gesamt / Sekunden mit Kampf-Eingabe / Wartezeit in Sekunden / Schüsse**. Kampf-Eingabe ist die Dauer der Takte mit Feuer-, Abzugs- oder Nachladebefehl. Die Wartezeit folgt der Spielstatistik `row.wait` ohne Weg, Feuer, Benutzen, Zielen, Blickbewegung oder Fahrzeugsitz. Die Werte sind keine lückenlose Aufteilung der Zeit. Beispielsweise kann ein Nachladeimpuls im Stillstand liegen.

| Route | Festungstor | Aufstieg | Westfenster | Viadukt | Oststeg | Rückweg |
| --- | --- | --- | --- | --- | --- | --- |
| West · Leicht | 23,5 / 9,53 / 3,67 / 0,00 / 25 | 171,1 / 47,92 / 0,39 / 0,00 / 6 | 39,6 / 49,97 / 0,55 / 35,16 / 6 | 43,0 / 59,05 / 2,64 / 39,10 / 4 | 65,7 / 73,00 / 5,39 / 47,12 / 4 | 149,7 / 41,37 / 0,00 / 0,00 / 0 |
| West · Normal | 23,5 / 9,98 / 3,74 / 0,00 / 39 | 171,1 / 49,10 / 1,60 / 0,00 / 3 | 39,6 / 49,97 / 0,55 / 36,05 / 5 | 43,1 / 56,18 / 4,37 / 39,39 / 4 | 65,7 / 73,00 / 2,22 / 49,04 / 4 | 149,7 / 41,37 / 0,00 / 0,00 / 0 |
| West · Schwer | 23,5 / 9,98 / 3,74 / 0,00 / 39 | 171,1 / 49,16 / 1,66 / 0,00 / 3 | 39,6 / 49,97 / 0,55 / 36,05 / 5 | 43,1 / 56,18 / 4,37 / 39,22 / 5 | 65,7 / 73,00 / 2,21 / 49,51 / 3 | 149,7 / 41,37 / 0,00 / 0,00 / 0 |
| Ost · Leicht | 23,5 / 9,53 / 3,67 / 0,00 / 25 | 183,2 / 52,11 / 0,71 / 0,00 / 13 | 80,0 / 51,77 / 0,28 / 22,52 / 5 | 41,3 / 56,18 / 1,12 / 40,87 / 3 | 65,7 / 73,00 / 2,47 / 45,87 / 4 | 149,7 / 41,37 / 0,00 / 0,00 / 0 |
| Ost · Normal | 23,5 / 9,98 / 3,74 / 0,00 / 39 | 183,2 / 54,07 / 2,69 / 0,00 / 11 | 80,0 / 51,77 / 0,03 / 24,30 / 3 | 41,3 / 56,18 / 3,34 / 41,31 / 3 | 65,7 / 73,00 / 2,47 / 48,61 / 4 | 149,7 / 41,37 / 0,00 / 0,00 / 0 |
| Ost · Schwer | 23,5 / 9,98 / 3,74 / 0,00 / 39 | 183,2 / 54,07 / 2,69 / 0,00 / 11 | 80,0 / 51,77 / 0,03 / 24,30 / 3 | 41,3 / 56,18 / 3,34 / 41,31 / 3 | 65,7 / 73,00 / 2,47 / 48,61 / 4 | 149,7 / 41,37 / 0,00 / 0,00 / 0 |

Auf Normal erreicht R1 auf West nach 77,32 s den Zustand «vor Ort», auf Ost nach 82,28 s. Auf West fällt R2 aus. Auf Ost erreicht R2 diesen Zustand nach 145,16 s und S3 kann zum Wachhaus laufen. R3 trifft nach 166,31 bzw. 171,28 s ein. Die engste Stelle auf West war ein Verfolger auf dem Weg zum Pult. Wer über C eintritt, muss zuerst nach Westen gelangen. Auf Ost kommen zusätzlich die Landung und das Wachhaus ins Spiel. Frühes Abfangen spart einen Gegnerweg und kostet die vierte Ladung.

Die zwei zusätzlichen Barrett-Läufe (`barrett.log`) verwenden keine Drohnenangriffe. Mit dem normalen Startinventar endete der Weg nach 283,13 s und 408,1 m bei 98 HP, 65 Schüssen und unveränderten Ladungen 2/2 und 2/2. Die Fahrzeuge brachen nach jeweils drei Treffern auf die Panzerfahrzeuge und zwei auf die Helis ab. Im Belastungstest (`barrett-leer.log`) wurden nur die anfänglichen Drohnenladungen auf null gesetzt. Die Sonderpatronen wurden regulär verbraucht. Nach dem Leerstand bei 206,73 s gab das Fach bei 213,45 s vier Patronen für H2 aus. Bei 224,81 s folgte der zweite Treffer. Ergebnis 294,38 s, 454,3 m, 98 HP und 78 Schüsse.

**Die Zeitvorgabe für menschliche Erstläufe bleibt offen.** Die automatisierten Normalläufe dauerten 4:40 bzw. 4:46. Die Phasen 3–5 beanspruchten rund drei Minuten. Der Entwurf sah 6:25 im Tal und 10:20 insgesamt vor. Der Testspieler wartet lange auf die nächsten Fahrzeugpositionen. Die Bahn beschleunigt auf freier Strecke, ein zusätzlicher Mindesttimer fehlt bewusst. Ob die Wegwahl, Warnungen und Fensterwechsel den gewünschten Median von 9 bis 11 Minuten ergeben, lässt sich erst mit fünf unabhängigen menschlichen Erstläufen auf Normal beurteilen.

### Bilder und Bedienung

Die lokale Galerie (`index.html`) enthält die Pläne, die Räume und beide Heli-Ausgänge. Die Kapitelwahl bei 740 × 360 (`bilder/Kapitel-740.jpg`) und der Einstieg bei 1440 × 900 (`bilder/Einstieg-1440.jpg`) stammen aus dem regulären Menü mit separatem Browserprofil. Die Freigabe der Kapitelwahl erfolgte hier über ein synthetisches Altprofil. Der durchgehende Browserlauf begann getrennt davon mit leerem Speicher.

- `welt/` und `touch/` enthalten je 19 statische Ortsproben vom Tor bis zur Halle, einschliesslich Werkzeugausgabe, Aussenpodeste, Pumpenraum, Gittersteg, A–C und Pult.
- `szenen/` enthält Momentaufnahmen aus den beiden Normal-Läufen. Für die Nahaufnahmen in `bilder/` setzt die Bildprüfung die Kamera und den Bildwinkel separat. Beim Warnschuss (`bilder/Einschlag.jpg`) laufen ab der Sichtung von S1 erneut echte Simulationstakte bis zum Einschlag. Die Nahaufnahmen dienen der Sichtprüfung. Weg und Sieg wurden unabhängig davon im Eingabelauf gemessen.
- `pult-vergleich/` zeigt die Kameras, gesperrte Ziele, Anflug und Rückkehr im Spiel. `ki/` und `bedienung/` zeigen die früheren Missionen. Die Sichtprüfung führte unter anderem zu lesbareren Wegweisern, einer Korrektur der Strasse bei R1 und einer kleineren Abgasfahne direkt vor der Drohnenkamera. Der Transport R 17 (`bilder/Anlieferung.jpg`) trägt am Tor und in der Halle die rote Kabine und Kennzeichnung aus der späteren Übergabe von 07.

Windows, Node 24.15.0, Python 3.10, Playwright mit Chrome 159.0.8154.108, ANGLE D3D11 auf AMD Radeon 740M. Auf 740 × 360 wurden die Eingaben gespiegelt und auf 115 % vergrössert, auf 844 × 390 lagen sie rechts bei 100 %. Beide Touchgrössen sind **emuliert**. Controllerbewegungen, Auslöser und Trennung wurden mit virtuellen Signalen geprüft. Zusätzlich liefen Zoom, gehaltenes Feuer, Fokusverlust, Pause, Abbruch und erneuter Einstieg. Der Tontest prüft die verfügbaren Aufnahmen einschliesslich der separat geladenen Zürcher Antwort. Die akustische Ortung über Lautsprecher und physische Telefone und Controller bleiben offen.

Die Pultmessungen stammen aus dem Stand vor der letzten Anpassung der Kennzeichnung am Lastwagen. Je Ansicht wurden 24 Bildintervalle gemessen. Die ersten drei Messspalten enthalten **P50 / P95 in ms und sichtbare Weltobjekte**. Die letzte Spalte nennt den JavaScript-Speicher nach Speicherbereinigung vor der Bedienung, in der Fernansicht und nach der manuellen Rückkehr in MB. Die Bildzeiten der Rückkehr stammen aus der separaten Wiederholung unmittelbar nach einem Angriff.

| Format und Grafik | Gewehr | Predator | Zurück | Heap in MB |
| --- | --- | --- | --- | --- |
| 1440 × 900 · normal | 33,2 / 33,4 · 687 | 16,7 / 17,0 · 307 | 33,3 / 33,6 · 692 | 53,43 / 53,70 / 54,76 |
| 1440 × 900 · reduziert | 16,7 / 33,4 · 688 | 16,7 / 16,9 · 315 | 33,2 / 34,5 · 691 | 54,10 / 53,83 / 54,02 |
| 740 × 360 · normal | 16,8 / 33,4 · 689 | 16,6 / 17,1 · 333 | 16,8 / 33,5 · 694 | 54,09 / 54,11 / 54,38 |
| 740 × 360 · reduziert | 16,8 / 33,4 · 689 | 16,7 / 16,8 · 334 | 16,7 / 33,4 · 692 | 53,41 / 54,12 / 54,45 |
| 844 × 390 · normal | 16,7 / 33,4 · 690 | 16,6 / 16,8 · 371 | 16,7 / 33,5 · 695 | 54,38 / 53,55 / 54,26 |
| 844 × 390 · reduziert | 33,2 / 33,4 · 690 | 16,7 / 16,8 · 372 | 33,2 / 33,8 · 693 | 54,95 / 53,73 / 53,96 |

Nach sechs Wechseln zum Aufwärmen blieben bei zehn weiteren Wechseln am Desktop 256 Listener an Fenster und Dokumentbaum, 1 846 DOM-Knoten, 15 Texturen und die fünf Geometrien der Drohnenanzeige konstant. Der globale Zähler weiterer Ereignisquellen schwankte. Der JavaScript-Speicher lag zwischen 53,96 und 55,87 MB, zu Beginn bei 54,21 und am Ende bei 54,53 MB. Ohne weitere Wechsel lag er zwischen 54,47 und 55,14 MB. Die globale Geometriezahl stieg mit weiteren Figuren von 1 213 auf 1 218 und erreichte auch ohne Wechsel 1 220. In dieser Stichprobe gab es keinen fortgesetzten Anstieg durch den Kamerawechsel. Eine Langzeitmessung auf echter Mobilhardware steht aus.

### Prüfungen und Reproduktion

Alle Befehle beziehen sich auf die Repository-Wurzel. Unter Windows wurde `python` verwendet. Playwright lief mit separaten Browserprofilen ausserhalb der Prozessbeschränkung der Sandbox. Die drei Einstiegsgrössen wurden über die reguläre Seite geöffnet. Die Pult-, Nahbild- und Kampagnentreiber nutzen zusätzlich gezielte Testinstrumentierung.

**Bestanden** sind die sechs Hauptrouten, beide Gewehrvarianten, die vier sicheren Kontrollpunkte auf beiden Normal-Routen, die einzelnen Karten-, Zug-, Wahrnehmungs-, Kamera- und Speicherprüfungen sowie der gesamte Kampagnenpfad in Node und Chrome. Der Browser begann mit leerem Speicher und prüfte jeweils Freigabe, Folge-ID, Bericht und Weiter-Knopf bis zum bestätigten Ende in Bern. Die weiteren Browserproben decken Pause, Rückkehr, die beiden Eingabegrössen, ältere Missionen und die 13 erreichbaren Kapitelknöpfe ab.

```powershell
node fehldruck/tests/swiss-adlerauge-karte.mjs
node fehldruck/tests/swiss-adlerauge-zug.mjs
node fehldruck/tests/swiss-adlerauge-sniper.mjs
node fehldruck/tests/swiss-adlerauge-drohnen.mjs
node fehldruck/tests/swiss-adlerauge-speicher.mjs
node fehldruck/tests/swiss-adlerauge-szenen.mjs tmp/adlerauge/szenen
node fehldruck/tests/swiss-adlerauge-barrett.mjs normal
node fehldruck/tests/swiss-adlerauge-barrett.mjs normal --leer
node fehldruck/tests/swiss-weg.mjs 13 0,1 easy,normal,hard
node fehldruck/tests/swiss-folge.mjs
python -B -X utf8 fehldruck/tests/swiss-kampagne.py --limit 90
python -B -X utf8 fehldruck/tests/swiss-browser.py --ids 13,8,12 --shots tmp/adlerauge/einstieg
python -B -X utf8 fehldruck/tests/swiss-adlerauge-bilder.py --port 8224
python -B -X utf8 fehldruck/tests/swiss-adlerauge-bilder.py --port 8224 --nur-bilder
python -B -X utf8 fehldruck/tests/swiss-adlerauge-pult.py --breiten 740,844,1440 --bilder 24 --shots tmp/adlerauge/pult-vergleich
python -B -X utf8 fehldruck/tests/swiss-welt.py 13 --blicke --ton --shots tmp/adlerauge/welt
python -B -X utf8 fehldruck/tests/swiss-welt.py 13 --blicke --touch --shots tmp/adlerauge/touch
python -B -X utf8 fehldruck/tests/swiss-ki-browser.py --shots tmp/adlerauge/ki
python -B -X utf8 fehldruck/tests/swiss-fahrt-bedienung.py --shots tmp/adlerauge/bedienung
```

Die Freigabeprüfung umfasst auch ungültige Werte, beschädigte Daten, Speicherfehler, Tab-Fortsetzung, Wiederholen, Neustart und ein bestehendes Ende. Die Wiederaufnahmeprüfung (`wiederaufnahme-r17.log`) vergleicht nach dem Lesen Bahn, Drohnen, Bestände, Reserven, Sitze und Ausstiege. Für jeden der vier gespeicherten Abschnitte auf beiden Wegen spielt sie die folgenden Eingaben bis zum nächsten Kontrollpunkt oder zum Bericht erneut ab. Alle acht Fortsetzungen erreichten mit denselben Ladungen, Schusszahlen, Vorräten und Warnschussdaten den erwarteten Zustand. Sie verwirft einen unmöglichen Alarm, eine laufende Flugübergabe und den Versuch, ohne Abwehrmittel den vorherigen Stand zu ersetzen. Nach dem echten Bericht in Adlerauge öffnen Fortsetzen und Weiter auch bei drei neuen Lesern jeweils Réduit. Ein absichtlich beschädigter Folgeeintrag fällt auf Abschnitt 5 zurück.

Zusätzlich erzeugten der damalige Spielcode und Eingabespieler von **PR 21** und **der tatsächlichen Basis** jeweils einen laufenden Kontrollpunkt in Abschnitt 3 von Teufelsbrücke (329,41 m) und Réduit (273,52 m). Nach dreimaligem Laden blieben Position, Waffen, Statistik und gespeicherter Originaltext erhalten. Die freigegebenen Ränge waren 7 und 9. Die Exporte enthielten die damaligen JavaScript-Module und `tests/swiss-weg.mjs` sowie `tests/swiss-fahrer.mjs` aus `fehldruck/`. Für die Wiederholung sind die Ordner aus dem jeweiligen Commit per `git archive` zu exportieren. Die Prüffunktion erwartet den Ordner, der `mission.js` enthält.

```powershell
node fehldruck/tests/swiss-adlerauge-speicher.mjs --referenz tmp/adlerauge/altprofil/pr21
node fehldruck/tests/swiss-adlerauge-speicher.mjs --referenz tmp/adlerauge/altprofil/basis
```

**Regressionsprüfungen** · Alle folgenden Node-Prüfungen wurden erfolgreich beendet. Die früheren zwölf Karten behalten ihre eigenen Prüfungen für Wachdienst, Vorräte und Fahrzeugrollen. Die Aufrufe von `swiss-umbau.mjs` und `swiss-altbau.mjs` ohne zusätzlichen Datensatz prüften die eingebauten Fälle, darunter Stützpunkte, Kutterausstieg, Versionsprüfung und zwölf Plausibilitätsproben. Die oben beschriebene Altprofilprobe ist davon getrennt.

```powershell
node fehldruck/tests/swiss-neuversuch.mjs
node fehldruck/tests/swiss-umbau.mjs
node fehldruck/tests/swiss-altbau.mjs
node fehldruck/tests/swiss-welt.mjs
node fehldruck/tests/swiss-sicht.mjs
node fehldruck/tests/swiss-dienst-wege.mjs
node fehldruck/tests/swiss-dienst-villa.mjs
node fehldruck/tests/swiss-verfolgung.mjs
node fehldruck/tests/swiss-fundorte.mjs
node fehldruck/tests/swiss-beute.mjs
node fehldruck/tests/swiss-fahrt.mjs
node fehldruck/tests/swiss-bord.mjs
node fehldruck/tests/swiss-heliflug.mjs
node fehldruck/tests/swiss-fernstation.mjs
node fehldruck/tests/swiss-flugplatz.mjs
node fehldruck/tests/swiss-panzer.mjs
node fehldruck/tests/munition.mjs
git status --short
git diff --check 901028dd9880d99f5f1c7f98536b7a6de2e298aa
```

**Wiederholungen während der Entwicklung** · Der erste Eingabespieler wartete nach einer unterbrochenen Pultansicht zu kurz auf den Einschlag. Der korrigierte Treiber verfolgt den bestätigten Angriff unabhängig von der Ansicht. Eine Speicherprobe erzeugte irrtümlich einen zweiten frischen Einstieg vor dem Rückfalltest. Sie vergleicht nun die tatsächlich gesicherte Vorgängergeneration. Bei den Browserproben waren längere Ladefristen und die Berücksichtigung der separat geladenen Zürcher Tonaufnahme nötig. Die endgültigen Ergebnisdateien verwenden `wege-final.log`, `wiederaufnahme-r17.log`, `folge-final.log`, `kampagne-browser.log`, `alt-pr21.log`, `alt-basis.log` und `pult-vergleich/`. Erstversuche sind keine Abnahmeergebnisse.

### Dateien und Suchanker

Alle Quellpfade in diesem Abschnitt beginnen in `fehldruck/`. Die temporären Belege liegen ausschliesslich in `tmp/adlerauge/`.

| Neue Spieldatei | Einstieg und Zuständigkeit |
| --- | --- |
| `swiss-reihenfolge.js` | `folge`, `rangVon`, `internAn`, `nachfolger`, `istFinale` |
| `swiss-adlerauge.js` | `beginn`, `bahnhof`, `angekommen`, `sicher`, `pruefeAdlerauge`, `nachschub` |
| `swiss-adlerauge-karte.js` | `adlerAtlas`, `sonnrain`, `lieferung`, Plattform, Treppen und Hallenschleuse |
| `swiss-adlerauge-kartebild.js` | `sonnrainBild`, Vorhof, Räume und bewegte Einrichtung |
| `swiss-adlerauge-talplan.js` | `talPlan`, `kurse`, `antritt`, `treppen` |
| `swiss-adlerauge-tal.js` | `talStart`, `talSchritt`, `auftrag`, `pruefeTal` |
| `swiss-adlerauge-talbild.js` | `talBild`, Strecke, Fahrzeuge, Techniker und Signale |
| `swiss-adlerauge-zug.js` | `bahnSchritt`, `wagen`, `techniker`, `uhr` |
| `swiss-adlerauge-fahrzeuge.js` | `fahrzeuge`, `talSchranken`, `talTreffer`, `talAbfangen` |
| `swiss-adlerauge-schuss.js` | `fernwache`, `sichtbar`, `beton` |
| `swiss-adlerauge-drohnen.js` | `uebernehmen`, `drohnenBlick`, `drohnenZiel`, `drohnenSchritt`, `pruefeDrohnen` |
| `swiss-adlerauge-anzeige.js` | `adlerAnzeige`, `drohnenBild`, Strecke und Kamerabild |
| `swiss-adlerauge-funde.js` | `adlerFunde`, `notOrt`, feste Fund-IDs |

Neue Prüfdateien in `tests/` sind `swiss-adlerauge-karte.mjs`, `swiss-adlerauge-zug.mjs`, `swiss-adlerauge-sniper.mjs`, `swiss-adlerauge-drohnen.mjs`, `swiss-adlerauge-speicher.mjs`, der von `swiss-weg.mjs` verwendete Eingabespieler `tests/swiss-adlerauge-lauf.mjs`, `swiss-adlerauge-barrett.mjs`, `swiss-adlerauge-szenen.mjs`, `swiss-adlerauge-bilder.py` und `swiss-adlerauge-pult.py`. Neu ist ausserdem dieser Bericht `SWISSMAN-ADLERAUGE-ABNAHME.md`.

| Gemeinsam genutzter Bereich | Angepasste Dateien |
| --- | --- |
| Kampagne, Registrierung, Freigaben, Menü und Layout | `swiss-atlas.js`, `swiss-karte.js`, `extras.js`, `swiss-lauf.js`, `swiss-menue.js`, `index.html`, `style.css` |
| Startpaket, Versorgung, Tausch und Fundmodelle | `progress.js`, `beute.js`, `swiss-fundplan.js`, `swiss-fundbild.js`, `swiss-versorgung.js` |
| Kartenbau, Licht, Kollision und Wegsperren | `swiss-plan.js` am Ende des Schalters, `swiss-kulisse.js`, `swiss-welt.js`, `swiss-ortsbau.js`, `swiss-raumplan.js`, `swiss-requisiten.js`, `swiss-wege.js`, `space.js` |
| Besetzung, Wahrnehmung und Fernschüsse | `swiss-dienstplan.js`, `swiss-postenorte.js`, `swiss-schichtorte.js`, `swiss-dienst.js`, `swiss-schall.js`, `combat.js`, `flugbahn.js`, `actors.js`, `fx.js` |
| Fahrzeuge, Rampenneigung und räumlicher Ton | `swiss-fuhrpark.js`, `swiss-konvoi.js`, `swiss-cockpit-modelle.js`, `swiss-kulisse-ton.js`, `audio/fahrplan.js` |
| Simulation, Kamera, Eingaben, HUD und Abbruch | `swiss-einsatz.js`, `mission.js`, `main.js`, `hud.js`, `controls.js`, `leitstand.js`, `tastenbild.js`, `aktionen.js`, `aktionszeichen.js`, `bedienung.css` |
| Gemeinsame Testtreiber | `tests/swiss-folge.mjs`, `tests/swiss-weg.mjs`, `tests/swiss-altbau.mjs`, `tests/swiss-kampagne.py`, `tests/swiss-browser.py`, `tests/swiss-welt.mjs`, `tests/swiss-welt.py` |
| Aktuelle Anleitung und frühere Messstände | `README.md`, `SWISSMAN.md`, `SWISSMAN-FUNDORTE.md` |

### Prüfung der Übergabe

Der vollständige Diff umfasst die Änderungen gegen den Basiscommit und die neuen Dateien in `fehldruck/`. Er lässt sich mit `git apply --cached --check --whitespace=error-all` gegen die unveränderte Basis und mit `git apply --reverse --check` gegen den Arbeitsbaum prüfen. Alle 71 betroffenen JavaScript- und Python-Dateien wurden auf Syntax geprüft. Chrome hat alle 46 Bilder und Pläne der Galerie bei 1440 und 740 Pixeln Breite geladen. Die Dateiliste des Diffs (`git-diff.txt`) und der Status des Arbeitsbaums (`git-status.txt`) liegen bei den Belegen. Für frühere Karten angegebene historische Zeiten stammen aus der damaligen Dokumentation.
