# Crimson Ted · Prüfprotokoll

Geprüft wurde der lokale Stand der Karte `crimson-ted` unter **Action & Kampf**. Der Test verwendet eigene Browserprofile, einen lokalen HTTP-Server unter `/spasswebsite/` sowie einen separaten Dateistart. Die Prüfpunkte beziehen sich auf die [Qualitätscheckliste](../QUALITY_CHECKLIST.md).

## Wiederholen

Im Repository-Stamm mit Node.js 24.15.0, Python 3.10, Playwright für Python und installiertem Chrome ausführen. Die Tests installieren keine Abhängigkeiten. Das Spiel selbst benötigt nur einen Browser.

```powershell
node --test tests/crimson-ted.test.cjs tests/crimson-ted-expansion.test.cjs
node --test tests/crimson-ted-routes.test.cjs
node tests/crimson-ted-run.cjs
node tests/crimson-ted-stress.cjs
node planung/crimson-ted/perk-takt.cjs --vergleich
python tests/crimson-ted.browser.py
python tests/catalog-browser.py
python tests/crimson-ted.browser.py --bench
python tests/crimson-ted.browser.py --kontakt crimson-ted/kontakt.webp
```

Mit `--shots VERZEICHNIS` speichert der Spieltest zusätzlich Screenshots. Die optionale URL-Ergänzung `?test` gibt den laufenden Zustand für den automatisierten Browserzugriff frei. Tests von Eingaben und Grenzen benutzen getrennte Verfahren. Die Missionsläufe steuern Ted über den Eingabevektor der Simulation. Der Grenztest setzt gezielt Position, Treffer, verbleibende Zeit und Bossleben, um einzelne Übergänge auszulösen.

## Bewegung, Impuls und Einsätze vom 20. Dezember 2026

Vergleich mit `e900bd9` unter Windows, Node.js 24.15.0 und Chrome 159.0.8154.108 über Playwright. Im ersten Einsatz mit Startwert 71 stand der Käfer eine Einheit vor dem ersten festen Pflanztopf, Ted 210 Einheiten links von dessen Mitte. Der Versatz umfasst den KI-Schritt. Für den freien Vergleich fehlte nur dieser Topf in einer zweiten Instanz.

| Messung | Vorher | Nachher |
| --- | ---: | ---: |
| Käfer mit Topf, horizontale Verschiebung | +108,42 | +0,07 |
| Käfer ohne Topf, horizontale Verschiebung | +87,07 | +87,07 |
| 150 Schritte gegen den Topf, Weg / Schrittphase / Laufpose | 0 / 30,55 / 1 | 0 / 0 / 0 |
| Lauerstellung nach 2,5 s unter Druck | inaktiv | aktiv |
| Bildrate bei 60 / 300 / 1’000 Gegnern | 56,5 / 60,0 / 57,0 FPS | 57,8 / 60,0 / 60,0 FPS |
| 95. Perzentil der Bildintervalle | 16,8 / 16,8 / 32,9 ms | 17,1 / 17,1 / 16,8 ms |

Die Lastzeilen zeigen je den Median aus drei kurzen `--bench`-Läufen pro Stand bei 1366 × 768. Die Szene mit unbegrenzter Minigun-Munition und hohen Gegnerleben misst nach 0,6 s Aufwärmzeit rund vier Sekunden. Die 1’000 Gegner überschreiten absichtlich die reguläre Nachschubgrenze. Bei 1’000 Gegnern reichten die Einzelwerte vorher von 16,9 bis 59,8 FPS, nachher lagen sie dreimal bei gerundet 60,0 FPS. Bei 60 Gegnern reichten sie vorher von 47,2 bis 60,0 und nachher von 51,3 bis 58,0 FPS. Gerade beim Start schwankte die Last. Daraus lässt sich kein allgemeiner Geschwindigkeitsgewinn ableiten.

**Bestanden · M1, M3, M8, M9, T8.** 43 Tests in [Grundfunktionen](../tests/crimson-ted.test.cjs) und [Erweiterung](../tests/crimson-ted-expansion.test.cjs). Ratte, Käfer und Fabrikarbeiter bleiben auf der Ausgangsseite, der Käfer auch in allen acht Survival-Arenen. Geprüft sind unter anderem schräge Kontakte, zwei nahe Kreise, Platzierung am Rand, Zug und Schub, Sprung, zerstörbare Deckung, 100 gleichzeitige Kontakte, einmalige Beute und ein weiterer Treffer nach dem Zellwechsel. Nach dem ersten Test federte Ted zwischen zwei Kreisen abwechselnd in beide Richtungen. Im Nachtest blieb der Kontaktpunkt über 120 Versuche stabil. Alle neun Stand-Perks wurden einzeln mit Wirkung, sechs Sekunden Abklingzeit, Perk-Pause und erneutem Auslösen geprüft.

### Drei festgelegte Missionsläufe

**Bestanden · M2–M4, M8, M9.** Die [zehn Routentests](../tests/crimson-ted-routes.test.cjs) enthalten sieben Geometrieprüfungen und die folgenden drei vollständigen Kämpfe. Je ein Lauf auf Normal mit Startwert 71 und gewöhnlicher Startausrüstung. Der Test steuert Bewegung, Schüsse, Impuls, Tausch und Kartenwahl. Er protokolliert Ankünfte und kontrolliert die Abstände zu Ted und Diana.

| Situation | Beobachtung |
| --- | --- |
| Pfoten vom Napf | Mit der Maschinenpistole begonnen. Impuls bei 7,52 s gegen den Fächer-Käfer vor dem westlichen Pflanztopf. Nach 24 s im Kreis fünf Sekunden Nachschubpause. Waffe nach 25,33 s ausserhalb getauscht. Die Uhr blieb dort stehen. Sieg nach 35,45 s für 35 s im Radius 158. |
| Letzter Bus · Umweg | Die Kuriere kamen quer zum Weg. Mit dem Sturmgewehr zum Notausgang in 10,93 s. Diana erreichte ihn mit 240/240 Leben. |
| Letzter Bus · Abkürzung | Wache am gelben Weg, keine seitlichen Kuriere. Mit dem Sturmgewehr zum Servicetor in 9,32 s. Diana erreichte es mit 240/240 Leben. |

In der ersten Chrome-Ansicht lag die Wache unter dem Bildrand. Nach dem Versetzen eines Postens war sein gelber Ring mit Ausrufezeichen bei der Wegwahl über dem Funktext sichtbar.

**Bestanden · M4, M6, M8, T3.** Der [allgemeine Testspieler](../tests/crimson-ted-run.cjs) gewann alle 48 Einsätze auf Normal und erfüllte die Prüfziele aller sieben Zusatzmodi. Er verwendet bis zu vier Startwerte. Bei den Einsätzen 5, 15, 21, 25, 32, 33, 37 und 46 brauchte er weitere Versuche. Die drei gezielten Läufe oben verwenden unabhängig davon ausschliesslich den Startwert 71. Rush endete nach 90 s, Boss Rush nach 69 s mit acht besiegten Bossen. Der [Dauerlauf](../tests/crimson-ted-stress.cjs) umfasste 20 simulierte Minuten ohne Grafik, alle 200 Waffen und einen unverwundbaren Testspieler. Er verzeichnete 42’643 Abschüsse. Höchststände waren 286 Gegner, 236 Projektile, 127 Felder, 48 zusätzliche Wirkungszonen und 70 Funde. Alle Positions- und Mengenprüfungen bestanden.

### Bildfolge und Browser

![Vier Zeitpunkte am Pflanztopf mit Käfer, Ratte und Fabrikarbeiter](kontakt.webp)

Die [Browserprüfung](../tests/crimson-ted.browser.py) zeichnet vor dem Impuls sowie nach 1, 4 und 8 Schritten mit 60 Hz. Für den sichtbaren Anlauf stehen die Gegner 30 Einheiten vor dem Topf und Ted 220 Einheiten links von der Topfmitte. Kamerawackeln und Lichtblitze sind für die Aufnahme aus. Die Prüfung zählt einen Impulsring und einen Kontakt je Szene.

**Bestanden · A1, A4–A8, P2–P4, T1, T2, T4–T7.** Chrome im Headless-Modus, Katalog und Spiel im Unterpfad, Dateistart mit gesperrtem Speicher, Profil unter `nassfutter.crimsonTed.v1`, UTC-Tageslauf und unverändertes Profil nach allen drei Trainingsarten. Rückwärtsfeuer mit Maus und Tastatur, Fokusverlust mit gehaltenen Tasten, Pause und Perk-Wahl mit eingefrorenen Zuständen. Standard-Gamepad simuliert. Touch in 390 × 844 und 844 × 390 emuliert, beide Sticks gleichzeitig mit Impuls durch den dritten Finger. Echter Audiokontext nach Interaktion, kein Aufruf der Sprachsynthese. Instrumentierte Tonaufrufe für Holz, Stein, Metall, Stummschaltung, Bossvorrang und 100 Kontakte. Partikelrichtung und reduzierte Effekte separat geprüft.

**Nicht geprüft.** Physisches Gamepad und Touchgerät, Firefox, Safari und weitere Browser, subjektive Hörprobe, Eingabelatenz am Gerät und mehrstündige Speicherentwicklung. Die Kampagne wurde automatisiert gespielt. Die älteren Abschnitte dokumentieren frühere Stände.

## Prüfung der Erweiterung am 17. Dezember 2026

**22 Node-Testgruppen bestanden** · [Grundfunktionen](../tests/crimson-ted.test.cjs) und [Erweiterung](../tests/crimson-ted-expansion.test.cjs). Die Prüfungen laufen mit lokalem Code und festgelegten Eingaben.

| Bereich | Befund |
| --- | --- |
| Katalog | 200 Waffen, 300 reguläre Gegner, 300 Perks. Alle 800 Namen einmalig. Acht zusätzliche Bosse, Nest und Kampagnenziele behalten ihre Nummern. |
| Waffen | Alle 200 Waffen haben geschossen, getroffen und nachgeladen. Der Vergleich von Salven, Projektilen, Trefferfolgen und Zuständen ergab 200 verschiedene Testergebnisse. Zwölf Startwerte ohne doppelte Ziehung bis zum Ende der ersten Waffenliste. Wechsel in Weapon Chaos, Bossbeute und Ausschluss sichtbarer Funde separat geprüft. |
| Gegner | Alle 300 Typen einzeln geprüft. Für die 273 neuen Typen zusätzlich Grundwerte angeglichen und das Verhalten in fünf Situationen sowie beim Angriff verglichen. 273 unterscheidbare Ergebnisse. Stromwarnung, Poltreffer, Schaden und Sprung mit Isolierpfoten separat geprüft. |
| Perks | Alle 300 Karten einzeln gewählt. Je 10’000 Angebote in den acht Modi ohne doppelte Karte im selben Angebot. Zusammen wurden alle 300 Perks angeboten. Bei 225 Ereigniskarten Auslöser einzeln aufgerufen und Zustandsänderung sowie Abklingzeit kontrolliert. EP-Übertrag und zusätzlicher Bossbonus auch bei 409’643 EP geprüft. |
| Spielfortschritt | Alle 48 Einsätze mit dem [Testspieler](../tests/crimson-ted-run.cjs) auf Normal gewonnen. Bei 10, 15, 21, 41 und 48 waren weitere Versuche nötig. Die sieben Zusatzmodi erreichten ihre jeweiligen Prüfziele. Rush endete nach 90 s und Boss Rush nach rund 72 s mit acht Bossen. |
| Browser | [Chrome-Prüfung](../tests/crimson-ted.browser.py) mit Desktop, simuliertem Gamepad, emulierten Touchansichten in beiden Ausrichtungen und Dateistart. Archivsuche, Blättern, Gruppenfilter, Trainingsstart für alle drei Kategorien, Rückkehr zur Suche und unveränderter Spielzähler geprüft. Die Bildprüfung fand nach der Korrektur von zwei gleichen Waffenkacheln 200 verschiedene Waffen- und 300 verschiedene Gegnerbilder. |
| Dauerlauf | [20 simulierte Minuten](../tests/crimson-ted-stress.cjs) ohne Grafik mit unverwundbarem Testspieler und Waffenwechsel alle sechs Sekunden. Alle 200 Waffen auf höchstem Rang, 42’221 Abschüsse. Spitzenwerte von 382 Gegnern, 213 Projektilen, 109 Feldern, 36 zusätzlichen Wirkungszonen und 70 Funden. Alle Positionsprüfungen und Obergrenzen eingehalten. |

### Kurzer Lasttest nach der Erweiterung

Chrome 159.0.8154.60 unter Windows, 1366 × 768, 20 gemischte Gegnertypen, künstlich hohe Lebenspunkte und kein regulärer Nachschub. Im letzten Messlauf lagen die mittleren Bildraten bei 59,5 FPS mit 60 Gegnern und 60,0 FPS mit 300 sowie 1’000 Gegnern. Das 95. Perzentil der Bildintervalle lag bei 17,4, 17,3 und 16,9 ms. Andere Geräte und längere Sitzungen können abweichen. Die Szene mit 1’000 Gegnern überschreitet absichtlich die reguläre Nachschubgrenze.

### EP-Kurve im erweiterten Spiel

Verglichen wurden die frühere Kostenformel und der schonende Einstieg aus dem Rechenmodell (lokal unter `planung/crimson-ted/perk-frequenz.md`) bei identischem erweitertem Katalog. Die Startwerte 9 bis 108 und 100 simulierte UTC-Tagesdaten ab dem 17. Dezember 2026 ergaben 400 automatische Läufe. Ziel waren je mindestens 180 Sekunden aktive Spielzeit und ein besiegter Boss. Die Pausenrate ist die Summe der regulären Auswahlpausen geteilt durch die Summe der aktiven Spielminuten.

| Modus | Prüfziel mit alter Kurve | Prüfziel mit aktiver Kurve | Reguläre Pausen pro Minute vorher → jetzt |
| --- | ---: | ---: | ---: |
| Hardcore | 50/100 | 46/100 | 12,72 → 11,39 |
| Tageslauf | 94/100 | 98/100 | 10,40 → 9,45 |

Bei gleichen 22’082 EP ergeben sich 23 statt 25 reguläre Angebote. Die unterschiedlichen Kampfverläufe führten zu rund 10,5 % weniger Pausen pro Minute in Hardcore und 9,2 % weniger im Tageslauf. Der Rückgang von vier Prozentpunkten beim Hardcore-Prüfziel liegt innerhalb der im Plan vorgesehenen fünf Prozentpunkte. Die Zahlen betreffen einen automatisierten Spieler. Wie unterschiedlich sich sämtliche Kombinationen für Menschen anfühlen, lässt sich daraus nicht ableiten. Die Tests decken keine vollständige Kreuzung aller Waffen, Gegner, Perks, Ränge und Modi ab.

### Nachtest zur abgeschalteten Erzählerstimme

Am 17. Dezember 2026 in Chrome 159.0.8154.60 unter Windows geprüft. Der Browser-Test stellt eine deutsche lokale Stimme über eine nachgebildete Schnittstelle bereit. Nach Neuladen mit gespeichertem Wert 100 für «Funkton & Ted» waren das erste Briefing und der Text der ausgelösten Funkmeldung verfügbar. Der Audiokanal blieb aktiv. Der Test zählte bis zum Ende der Desktop-Prüfung **keinen** Aufruf von `getVoices`, `speak` oder `cancel`. Die Kontrolle prüft den Aufruf der Sprachsynthese und den Spielzustand. Eine Hörprobe fand nicht statt.

Die folgenden älteren Tabellen dokumentieren die Prüfung vor der Erweiterung. Die damals aufgeführten Bestandszahlen und Systemstimmen beziehen sich auf diese Version.

## Ergebnisse der ursprünglichen Spielprüfung

| Bereich | Status | Beobachtung |
| --- | --- | --- |
| A1, A7, A8, T7 | Bestanden | Die Suche nach Crimson Ted ergab eine Karte mit exakter Beschreibung. Hin- und Rücklink, Unterpfad, Spielstart als Datei und die lokalen Medien funktionierten. Keine unbehandelten Seitenfehler oder HTTP-Fehler im Test. |
| A2–A6, T1, T2 | Bestanden | Chrome 159.0.8154.60 unter Windows, 1366 × 768. Alle Hauptmenübereiche, Spielmodi, erste Kampagnenmission bis zum Sieg, Sperren, Neustart, Niederlage, Fokusverlust, Esc, Tab, Nachladen, Waffentausch, Sprung, Impuls, Vollbild ein und aus. Die Zeit steht in Pause und Perk-Auswahl still. |
| M1–M4, M6–M9 | Bestanden | Der Testspieler gewann 48 von 48 Missionen mit Schwierigkeit Normal. Er darf pro Mission vier Startwerte ausprobieren. Bei den Missionen 21, 33, 41 und 48 brauchte er weitere Versuche. Die Eingaben entstehen aus dem bekannten Spielzustand, ohne Veränderungen an Schaden, Zielen, Gesundheit oder Zeit. Die Missionen werden einzeln gestartet. |
| M3, M4, M6–M9, T8 | Bestanden | Elf Node-Testgruppen. Alle 38 Waffen gegen ein Ziel samt Nachladen. Alle 52 Perks einzeln und ausgewählte Kombinationen. Alle 14 Power-ups, 27 Gegnerarten, Bossmuster mit drei Lebensbereichen, Komponenten, Rangwechsel, Wiederbelebungen, Hindernisse, Spawnabstand, Zielgrenzen, Begleiterverlust und Zeitüberschreitung. Alle 35 Erfolgsbedingungen sind mit Testdaten auslösbar. |
| M8, M9 | Bestanden | Ein Lauf je Zusatzmodus mit festem Startwert. Rush gewann nach 90 s, Boss Rush nach rund 49 s mit acht Bossen. Survival, Weapon Chaos und der Tageslauf erreichten je 224 s, Hardcore 220 s und der Katzenminzenmodus 211 s. Diese fünf Läufe endeten am Testlimit mit je zwei besiegten Bossen. Gleicher UTC-Tag und gleiche Eingaben erzeugten im Vergleichslauf gleiche Gegnerdaten. |
| T1, T2 Mobil und Gamepad | Bestanden | Emulierte Touchansichten 390 × 844 und 844 × 390. Zwei gleichzeitige Berührungen, Abbruch, Impuls, Pause, Drehung und Fortsetzen. Simuliertes Standard-Gamepad über die Browser-API für Bewegung, Zielen, Schiessen und Start. |
| P1, P2, P5 | Bestanden | Screenshots von Hauptmenü, Auswahl, Waffen, Spielfeld, HUD, Perks, Boss und Schlussbild kontrolliert. Die Kapitelübergänge wurden in Chrome über gezielte Bossniederlagen geöffnet. |
| P3, P4 | Bestanden | AudioContext startet nach Interaktion. Stummschaltung, Musikwert nach Neuladen und aktiver Audiokanal im Spiel geprüft. Hinweise, Ziele und Funk bleiben als Text verfügbar. |
| T3 | Bestanden | Siehe Bildmessung unten. Der getrennte Projektiltest begrenzt 1’200 Anforderungen auf 900 Geschosse und prüft danach die Wiederverwendung im Pool. |
| T4, T5, T6 | Bestanden | Erster Checkpoint, gespeicherte Abschüsse und Einstellungen nach Reload, Rekorde, Schutz vor Doppelzählung, ungültiges JSON, blockierter Speicher und simulierte Schreibfehler. Mehrfacher Wechsel zwischen Start, Spiel und Menü. |
| A7, A9, D1–D4 | Bestanden | Der vorhandene Katalogtest prüft 53 Karten in zwölf Kombinationen aus Fenstergrösse und Design sowie Suche, Filter, Verlauf, Favoriten und Links. Spielprofil, Figuren, Bildquellen, Gestaltung, Anleitung und Katalogtest angepasst. Fremde Änderungen in der gemeinsamen Arbeitskopie blieben erhalten. |
| M5, M10, T5 Altdaten | Nicht zutreffend | Einzelspielershooter ohne Rätselkampagne und ohne älteres Crimson-Ted-Speicherformat. |
| M1, M4, M6, P2–P5, T1–T3, T6 ergänzend | Nicht geprüft | Keine vollständige manuelle Kampagne, keine erschöpfende Kombination aller Perks, Waffen, Schwierigkeitsgrade oder Abbruchzeitpunkte. Keine subjektive Hörprüfung, keine Prüfung aller deutschen Systemstimmen, kein physisches Touchgerät oder Gamepad, kein Safari oder Firefox. Keine Messung der Eingabe-zu-Bildschirm-Latenz am Gerät und kein mehrstündiger Speicher-Dauertest. |

## Bildmessung

AMD Ryzen 7 7445HS, Windows, Chrome 159.0.8154.60 im Headless-Modus, 1366 × 768. Pro Szene lief eine Minigun mit unbegrenztem Magazin. Der Test verteilte zehn Gegnertypen um Ted, setzte hohe Gegnerleben und machte Ted für das Messfenster unverwundbar. Der reguläre Nachschub war ausgesetzt. Gegner bewegten sich, griffen an und kollidierten. Die Kamera blendete ausserhalb liegende Figuren aus. Nach 0,6 s Aufwärmzeit wurden rund vier Sekunden zwischen den Aufrufen von `requestAnimationFrame` ausgewertet.

| Aktive Gegner | Bildintervalle | FPS im Mittel | 95. Perzentil der Bildzeit | Maximale gleichzeitige Projektile |
| ---: | ---: | ---: | ---: | ---: |
| 60 | 240 | 59,7 | 17,0 ms | 19 |
| 300 | 242 | 60,0 | 16,9 ms | 23 |
| 1’000 | 241 | 60,0 | 16,8 ms | 74 |

Der vorherige Messlauf mit 1’000 Gegnern erreichte 59,5 FPS. Beide Messreihen sind kurze synthetische Lastfälle. Die 1’000 Gegner werden im Test gezielt erzeugt. Der reguläre Director begrenzt seinen Nachschub auf rund 680 aktive Gegner. Der Test belegt weder 1’000 gleichzeitig sichtbare Figuren noch eine Mindestbildrate für andere Geräte.

## Befunde und Nachtests

- Im ersten Browserlauf fehlten die Winkelfunktionen im animierten Menü. Nach Korrektur starteten Dateiversion und HTTP-Version wiederholt.
- Im ersten Gegnerlauf fehlten die Spuren des Wischroboters und der Zombie-Maus. Der Folgetest prüft beide Flächen. Der Schleimspawn wurde so versetzt, dass die Aufteilung auch nahe bei Ted funktioniert.
- Im ersten vollständigen Missionslauf leerte ein Bossabschuss die Projektilsammlung während der Iteration. Das Aufräumen erfolgt jetzt im Folgeschritt. Alle acht Einzelbosse, die Folge in Boss Rush und die acht Abschlussbilder bestanden den Nachtest.
- Weitere Nachtests betrafen die Schutzroute um Lara, phasenweisen Sog beim Dysonator, Dianas gemeinsame Kontrollpunkte und genügend Platz für die Pausentaste neben den Funkmeldungen.
