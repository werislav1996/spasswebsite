# BLACK, WHITE & TED · Wurfprüfung vom 20. Dezember 2026

Zürich Underground, Arena, Martin mit der ersten Wache. Der freie Wurf geht mit vollem Anlauf ohne Zielhilfe in Richtung 180°. Gemessen wird ab dem jeweiligen Abwurfpunkt, jetzt an der getragenen Wache. Für 0,42 s werden die Schritte 25 und 26 interpoliert. Der Zieltest verwendet 55° mit Zielhilfe.

| Messung | Vorher | Nachher |
| --- | --- | --- |
| Vorschau und erster Schritt | 18,708 und 16,900 m/s | beide 18,708 m/s |
| Vorschau und Strecke nach 0,42 s | 6,960 und 6,318 m | beide 6,994 m |
| Angekündigt und getroffen bei 0,20 | Schirmständer und Warteschlange | zweimal Schirmständer |

[Flugtests](tests/throw-flight.mjs) prüfen alle vier Figuren, zwei Gewichtsklassen, drei Anlaufstufen, vier kleine Lenkausschläge, Hindernisse und die vierte Wahl. [Darstellung und Ton](tests/throw-presentation.mjs) prüfen Handpositionen, Standbein, Gerätebewegung, Kameraziel und die Zahl der Tonereignisse. [Die Trainingsfälle](tests/training-throws.mjs) spielen die beiden Standorte jeder Variante mit und ohne Zielhilfe durch.

Die [Browserprüfung](tests/throw-browser.py) lädt lokale Dateien unter `/spasswebsite/` und speichert je eine Bildfolge für Griff, ersten freien Flugschritt und Gerätetreffer. [Die Sandboxprüfung](tests/training-browser.py) spielt beide Varianten mit Tastatur und simulierten Eingaben. Die [Befehle](README.md) stehen in der Anleitung. 30, 60 und 120 Hz sind simulierte Bildtakte. Echte Touchscreens, physische Controller, Bildraten auf Zielgeräten und die klangliche Abstimmung nach Gehör bleiben offen. In der frontalen Ansicht kann Teds Hammer kurz die Presse verdecken.

## Arbeitsstand vom 18. Dezember 2026

Lokaler Arbeitsstand von `werislav1996/spasswebsite` · ID `black-white-ted` · [Spiel](index.html) · [Anleitung](README.md). Der Zürcher Abschnitt lief zunächst mit Kopien der lokalen Website-Abhängigkeiten. Die folgenden Abschlussläufe erfolgten im integrierten Projekt unter einem HTTP-Unterpfad. Der Stand ist lokal und unveröffentlicht.

## Aktueller Stand der Angriffserweiterung

[Angriffe und Gegenaktionen](KAMPFPLAN.md) · [Bedienung](README.md) · [Werte und Zeitmessungen](BALANCING.md). Der lokale Spielstand enthält alle zwölf neuen Folgen, die zweite Aktion jeder der 16 Klassen und acht zusätzliche Bossmanöver. Die drei Steuerfolgen ändern keine vorhandene Tastenbelegung. Das Speicherschema bleibt gleich.

- **Simulation.** 250 Prüfungen bestanden, darunter 300 Kombinationen der zwölf Angriffe mit leerer Hand oder einer der 24 Waffen. Die Tests prüfen Griff, Konter, gehaltene und frühe Eingaben, Wiederholungen, Flugbahnen, Rückstoss, die 128 Wurfgeräte und die Trennung der Stockwerke. Der Belastungslauf umfasste 80 Runden mit 188’899 Schritten, maximal 8 gleichzeitig verwalteten Gegnerkörpern und 45 Objekten. Alle 16 Aufgaben erreichten Gold. Auf Normalbetrieb gab es 32 Siege in 32 aktiven Vergleichsrunden.
- **Gegenwehr.** Im [Vergleichslauf](tools/fightstats.mjs) erreichten **181 von 635** angekündigten Angriffen der normalen Gegner die Ausführung (28,5 %). Im Ausgangslauf waren es 89 von 549 (16,2 %). Das ist ein Wechsel von Vorbereitung zu Ausführung. Ein ausgelöster Angriff kann vorbeigehen oder geblockt werden. Alle acht neuen Bossmanöver kamen im aktiven Vergleich vor. Der Testspieler löste 194 neue Spielerfolgen aus. Die Auswahl hängt vom Verhalten ab. Beispielsweise provoziert dieser Testspieler die beiden gegen länger gehaltene Deckung gerichteten Techniken kaum. Für alle 16 Klassen gibt es deshalb zusätzlich gezielte Situationen in [tactics.mjs](tests/tactics.mjs).
- **Korrekturen.** Alle normalen Anstürme sind bis zur gewählten Startgrenze geprüft. Beim Magneten und den anderen Zugmustern gelten Reichweite, Winkel, freie Sicht und Höhe beim tatsächlichen Auslösen. In Zürich blieb der Kontrolleur im ersten Versuch nach dem zweiten Stempel zu weit weg. Er kehrt nun sichtbar in die erste Spur zurück. Der Test mit ausschliesslich gehaltenem Schwer gewinnt wieder auf Normalbetrieb und verliert auf Geschäftsleitung.
- **Bilder.** [fightcheck.py](tools/fightcheck.py) legt reproduzierbare Kampfsituationen an und hält die Spielzeit zwischen den Eingaben an. Die Browserprüfung löst alle zwölf Abschlüsse über Tastatur und mit Martin die drei Wege zusätzlich über Touch und simuliertes Gamepad aus. Für die Warnbilder werden Gegnertechnik und Bossphase gezielt vorbereitet. Der separate [Kampagnenlauf](tools/campaign.py) verwendet nur Steuerbefehle und erreicht auf Praktikum alle acht Ergebnisse in rund 62 bis 78 Spielsekunden je Bezirk. Export, Neuladen, Import und Boss Rush funktionierten.
- **Browser.** Chrome 159.0.8154.108 hat die drei Touchgrössen, Desktopmenüs, Bezirke und Bossansichten ohne gemeldete Seitenfehler abgeschlossen. Bei den ersten Versuchen verweigerte der lokale Testserver einzelne gleichzeitige Modulabrufe. Die Warteschlange wurde auf 128 erhöht und der Test vollständig wiederholt. Die Messwerte im unteren Abschnitt gehören zum vorigen Ausbau.
- **Bildrate.** Chrome am PC auf der Radeon 740M, je mindestens acht Sekunden mit Ton und automatischer Auflösung. 844 × 390 Arena mit 55,04 FPS und P95 22,6 ms. 1366 × 768 Arena mit 59,45 FPS und P95 20,9 ms. 1366 × 768 Finale mit 59,11 FPS und P95 24,6 ms. Die kleinere Ansicht ist eine Touch-Emulation.
- **Offen.** Physische Mobilgeräte, Bluetooth-Controller, Hörprobe und menschliche Bewertung der Lesbarkeit bei gleichzeitigem Angriff bleiben offen. Die Tests mit mehreren Eingaben ersetzen keinen Vergleich der Spielschwierigkeit durch Menschen.

## Dokumentation der beiden vorherigen Fassungen

Alle folgenden Messwerte und Einschränkungen beziehen sich auf den damaligen Stand. Für den neuen Kampf gelten die Angaben oben.

## Erste Fassung in elf Phasen

1. [Referenzanalyse](ART_DIRECTION.md), Studio-Anleitungen, Katalog, lokale Three.js-Fassung, Originalporträts und CATGPT gesichtet.
2. Tuschematerial mit Skelett- und Instanzunterstützung, Tiefenabstufung, Schraffur und zweiter Kontur im Browser geprüft.
3. Martin mit Trefferfenstern und Griffposen am Gelenkgerüst. Die erste Hammerbewegung durchdrang den Boden, die korrigierte Fassung hat einen Regressionstest.
4. **Prüfung vor dem Ausbau**. Eine eigene Zürcher Runde mit Martin, vier Gegnertypen, sechs Waffen, zwölf Maschinenarten, zwei Aufgaben und Kontrolleur lief in Chrome bis zum Ergebnis. Nach echter Tastenaufnahme des Schlägers und leichten Angriffen führte ein automatisierter Spieler die Runde mit Richtungs-, Angriffs-, Spezial- und Bossbefehlen fort. 105’981 Punkte, 112 von 160 LP. Keine Behauptung einer menschlichen Bewertung des Spielspasses. Erneute Läufe nach Anpassungen von Bossrüstung und Werthaltigkeit liefern andere Ergebnisse.
5. Alle vier [Gelenkmodelle und 16 Zusatzkostüme](characters/README.md) gebaut. Sechs Modelltests und Sichtproben.
6. [Kampf, 24 Waffen, 16 Klassen, Physik und Stil](BALANCING.md) umgesetzt. Getestet sind auch einzelne Kontaktfenster, Haltbarkeit, Punkte und Abbruch.
7. [Acht Bezirke](levels/README.md), 54 Objekttypen, 16 Aufgaben, acht Bosse. Die Goldtests deckten einen zu weit entfernten Zielpunkt im Schilderwurf auf. Nach der Korrektur bestehen alle 16.
8. Eigene Story, 16 sammelbare Comicdialoge, 324 Kommentarzeilen mit 573 gesprochenen Varianten, acht musikalische Themen und Geräusche aus dem Studiobestand.
9. Sechs Modi, Archiv, Kontrollpunkte, Bestleistungen, Erfolge und Spielstandimport. Tests für Sicherung, Migration und die Trennung der Sandbox.
10. Bildrate, Kontraste, Farbkanäle, Steuerung und Kampfbalance im Browser und in der Simulation überprüft. Titelüberlagerung, doppelte Aufgabeneinführung, verdeckte Bossvorstellung, ein stehen gebliebener roter Trefferblitz und Farbsäume der Schrift wurden korrigiert.
11. Karte unter Action & Kampf, zwei WebP-Grössen, Katalogabnahme, vier Studioanleitungen und [Betriebsanleitung](README.md) im Zielprojekt ergänzt. Die vorhandene Kataloglogik verarbeitet die neue Karte ohne Änderungen an `assets/catalog.js`.

## Zweiter Ausbau vom 18. Dezember

- [Würfe und Geräte](combat/machines.js) verwenden die Bewegungsrichtung, eine manuelle Zielwahl und eine berechnete Flugbahn. 16 Geräte pro Bezirk verteilen sich auf die Kernzone, die Bossfläche und die neue Tribünenseite. Bei allen 128 Geräten ist mindestens ein erfolgreicher Wurf von einer freien Standposition belegt. [Tests](tests/machines.mjs) prüfen zusätzlich die Trennung durch Wände und Decken, Folgekontakte und die Eingabepriorität.
- [Kampfsystem](BALANCING.md) mit Luftketten, Sturzschlag, vier Griffabschlüssen, schnellen, schweren und gesprungenen Spezialvarianten. Die fünf Aufträge je Bezirk lassen sich mit einer passenden Technik oder mit weiteren K. o. erfüllen. Der Spielstand behält die Version 2. Die neuen Zähler für Fallentreffer, Wurftreffer, Finisher, Luftserien und Sturzschläge beginnen bei fehlenden Werten mit null.
- [Modelle](characters/README.md) mit neuen Gesichtern, verbesserten Übergängen, Nahaufnahme im HUD und beweglicher Ausrüstung. Die Simulation führt bis zu vier humanoide Stürze im Umkreis von 14 m mit je 15 Massepunkten, Winkelbeschränkungen sowie Boden-, Wand- und Körperkontakten. Acht Bossabgänge, ablösbare Teile und begleitende Kamera.
- [Schauplätze](levels/README.md) mit je zwei Rampen, bespielbarer Über- und Unterführung, 39 Zuschauern, eigener Bühnenmechanik und neun Warnmustern einschliesslich des Phasenwechsels im Finale. Die rechteckige Grundfläche nahm je nach Bezirk um 52 bis 76 Prozent zu.
- [Acht Kapitel und 16 Sammlermotive](ART_DIRECTION.md) mit sechs neuen Bildtafeln. Die [Musik](audio/band.js) schichtet Gitarren, Bass und Schlagzeug nach Intensität. Der [Kommentar](audio/lines.js) umfasst 182 Dialogpaare in 22 Kategorien mit einer neuen lokalen Piper-Vertonung.

## Abnahme im Zielprojekt

Windows, Chrome 159.0.8154.108 über Playwright mit neuen Profilen, ANGLE auf AMD Radeon 740M über Direct3D 11. Tastatur, Maus und emulierte Touch-Ereignisse. Node 24.15.0. Befehle in der [Anleitung](README.md). Die Kürzel beziehen sich auf die [Prüfliste](../QUALITY_CHECKLIST.md). Die Angaben gelten für die jeweils genannten Fälle.

| Prüfung | Status | Beobachtung und Nachweis |
|---|---|---|
| A1, A7, T7 | Bestanden | Direkter Start und Katalog unter `/spasswebsite/`. [Katalogtest der ersten Fassung](../tests/catalog-browser.py) mit 64 Karten und 12 Layouts in zwei Farbschemata. [Neue Karte](tools/catalog.py) mit Suchtext, Kategorie, Herz, Neuladen, Start, Rückweg und Verlauf bei 1366, 390 und 844 Pixel Breite. |
| A2, A3, A5, A6 | Bestanden | [Browser](tools/browser.py), [Kampagne](tools/campaign.py) und [Wechsel](tools/transitions.py) prüfen Startwarnung und reduzierte Effekte, Menüs, Besetzung, Karten, Ziele, Hilfe, Pause, Rückkehr, Sieg, Niederlage, Weiter und Neustart. Die Uhr stand in Pause still. |
| A4, T1, T2 | Bestanden | Bewegung mit gleichzeitigem Angriff über zwei Touch-IDs, Seitenwechsel, Rotation und Rückkehr bei 667 × 375, 844 × 390 und 915 × 412. Tastatur und Mausklick, simuliertes Fokusverlust-Ereignis, [simuliertes Gamepad](tools/soundcheck.py) mit Stick, Angriff, Start und Trennung. Desktopbilder in 1024 × 768, 1366 × 768, 1920 × 1080. |
| A8, T8 | Bestanden | Die abgeschlossenen Läufe melden keine JS-Fehler oder fehlerhaften HTTP-Antworten in den überwachten Seiten. Alle 146 Node-Tests bestanden. [Belastungslauf](tools/soak.mjs) mit 80 Runden, 188’359 Schritten, höchstens sieben Gegnern und 45 Objekten zugleich. Keine ungültigen Koordinaten oder negativen Lebenspunkte. |
| M1–M5, M8 | Bestanden | [Balanceprotokoll](BALANCING.md) mit 32 Siegen im Normalbetrieb, 16 Goldwertungen und 16 Fehlversuchen ohne Eingabe. Kontakte, Schadensfenster, Abbruch, Wiederholungen, alle Waffen und Klassen, Torzustände und Wege zu den Fundorten wurden geprüft. Die [Archivtests](tests/archive.mjs) stellen die Figur an die Fundorte und prüfen die echte Aufnahme. Die 50 Bedingungen wurden zusätzlich mit vorbereiteten Zählerständen ausgelöst. |
| M6, M7, M9 | Bestanden | Alle acht Story-Bosse inklusive dritter Schlussphase in einem Durchlauf mit Martin auf Praktikum bei 844 × 390. Die Steuerung lieferte Richtungen und Aktionen in beschleunigten Simulationsschritten. Zürcher Niederlage auf Geschäftsleitung vor und nach der ersten Freischaltung, korrekte Wiederaufnahme auch nach Neuladen. Alle sechs Modi im Simulationstest, darunter kompletter Boss Rush, Zeitende und drei Wahlen im Endlosmodus. |
| M10 | Nicht zutreffend | Einzelspiel ohne weitere Spielerplätze. |
| P1, P2, P5 | Bestanden | Porträts, Modelle, Gesten, Schrift, Bossfahrten, Kampfszenen und fünf aufeinanderfolgende Ansichten stichprobenweise betrachtet. [Comicprobe](tools/comics.py) mit allen 16 Seiten aus einem vorbefüllten Testprofil. [Farbprüfung](tools/palette.py) über 154 Spielaufnahmen mit 103’355’700 Pixeln. Die maximale Abweichung von G = B und R ≥ G betrug eine Kanalstufe. Kein Pixel überschritt die Prüftoleranz von acht Stufen. Die drei Aufnahmen der normalen Website sind getrennt. |
| P3, P4 | Bestanden | Die Dialogregie startete beide Rollen, beendete die Ausgabe beim Verlassen und dekodierte alle 616 Schlüssel ohne stummen Clip. 1’052,65 Sekunden inklusive sämtlicher Namensvarianten und MP3-Ränder. Musikregler auf null, Kontext bei Pause angehalten und danach wieder aktiv. |
| T3 | Bestanden | [Isolierter Messlauf](tools/performance.py) mit Ton und automatischer Auflösung. Die Werte unten gelten für diese Hardware. |
| T4, T5 | Bestanden | Neuladen nach dem Finale, Kostüm 5, 16 offene Aufgaben, Export, bestätigtes Löschen und Import, dann Boss Rush gestartet. Zusätzlich Migration eines v1-Teststands, Rückfall auf Sicherung, blockierter Speicher, defekte Daten und Sandbox-Isolation. |
| T6 | Bestanden | Fünf Starts von Nassfutter Industries und Rückkehr ins Menü. Three.js meldete danach jedes Mal acht Geometrien und zwei Texturen im Menü. |
| A9, D1–D4 | Bestanden | Neue Dateien, Änderungen an der Website und am Katalogtest sowie Studioanleitungen mit dem lokalen Ausgangsstand abgeglichen. Der übrige Arbeitsbaum bleibt erhalten. |
| A2–A4, M1–M9, P2–P5, T1–T6 | Nicht geprüft | Vollständige Kombination aller Menüs, Schwierigkeitsgrade, Kostüme und Gegenstände, Scheitern bei jedem einzelnen Boss, alle 50 Erfolge in einem natürlichen Durchlauf, Langzeitprofil des gesamten Speichers, Hörbeurteilung, menschliche Blindtests, echte Smartphone-Hardware und physische Controller. Chrome ist der getestete Browser. |

### Gemessene Bildabstände

Je 2,2 s Vorlauf und mindestens 8 s echte Bildabstände über `requestAnimationFrame`. Ein frisches Profil je Szene, laufender Ton, gehaltener Angriff und automatische Auflösung. Der Schlusskampf startet im Test über die fünfte Punktemarke. Der Wert P95 gibt den Bildabstand an, den 95 Prozent der beobachteten Intervalle höchstens erreichen.

| Szene | Bildgrösse | Bilder | FPS | P95 | Höchste Zahl an Zeichenaufrufen | Maximale Dreiecke |
|---|---|---:|---:|---:|---:|---:|
| Zürich Arena mit Touch-Anzeige | 844 × 390 | 481 | 60,03 | 19,3 ms | 156 | 171’260 |
| Zürich Arena | 1366 × 768 | 481 | 60,03 | 18,7 ms | 154 | 169’104 |
| Aufsichtsrat | 1366 × 768 | 474 | 59,16 | 19,4 ms | 75 | 131’458 |

In allen drei Läufen blieb die interne Auflösung bei 100 Prozent. Der kürzere Screenshotlauf ergab über je 5,5 s 60,10 und 59,99 FPS. Die Werte sind Stichproben am PC. Die Ziele von 30 bzw. 60 FPS auf tatsächlichen Mobilgeräten bleiben offen.

### Befunde und Nachtests

- Der erste Druckfilter entfernte stellenweise auch rote Akzente. Die Oberfläche verbindet die korrigierten Farbkanäle nun ausdrücklich mit dem Druckbild. Die Messung ist in der Tabelle oben dokumentiert.
- [Szenenprüfung](tools/showtime.py) mit vorgegebenen Startlagen und festem Spieltakt. In Zürich lösten E, Tab und E über die Tastatur einen Griff, einen Zielwechsel und einen bestätigten Treffer aus. Vier Finisher und Laras Luftserie wurden durch die reguläre Kampfsimulation geführt. Für die acht Abgänge wurde jeweils der letzte Lebenspunkt gesetzt. Für neun Warnbilder wurden Phasen über die Lebenspunkte gewählt. Die drei Bildpaare auf und unter den Stegen zeigen Zürich, Shopping Hell und Nassfutter Industries.
- [Kampagne](tools/campaign.py) durch alle acht Bezirke auf Praktikum ohne gesetzte Punkte, Treffer oder Standorte. Der Browser-Spieler brauchte mit Martin pro Bezirk rund 57 bis 79 Spielsekunden. Im getrennten Normalbetrieb mit je vier Kandidaten brauchte der [Simulationsspieler](tests/sim-content.mjs) 60 bis 86 Spielsekunden gegenüber früher 22 bis 42. Das sind optimierte Durchläufe ohne Sammelrunde. Die gemessene Zeit schliesst Pausen, Trefferstopp und Kapitelbilder aus.
- Alle 616 Sprachvarianten wurden im isolierten Chrome-Profil dekodiert. Der Offline-Musiktest führte 6’144 Sechzehntel bei 24 kHz Stereo durch, verteilt auf acht Bezirke mit je sechs Intensitätsstufen. Die isolierte Musikspur erreichte einen Spitzenwert von 0,998. Die Lautstärkebalance von Kampf, Stimmen und Musik braucht noch eine Hörprobe.

## Grenzen und nächste Arbeit

Die Trefferprüfung nutzt vereinfachte Volumen. Einzelne Teile können sich in extremen Posen überschneiden. Trümmer springen auf der lokalen Bodenebene auf und besitzen keine eigenen Wand- und Körperkontakte. Kleidung und Finger haben keine eigene Physiksimulation. Für die 54 physikalischen Profile gibt es 15 gemeinsame Wirkungsfamilien. Die Kapitelbilder sind animiert inszenierte Comicpanels. Die Musik ist synthetisch. Die zwei Kommentarrollen basieren auf den Aufnahmen desselben deutschen Sprechers.

Offen sind längere Durchläufe auf physischen Android- und iOS-Geräten, Bluetooth-Controller, die Klangmischung auf kleinen Lautsprechern sowie ein menschlicher Vergleich von Spieltempo, Kamera und Schwierigkeitsgraden. Der Stand ist lokal und wurde nicht veröffentlicht.
