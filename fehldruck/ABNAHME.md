# FEHLDRUCK · Prüfung vom 19. Dezember 2026

## Phase 7 und 8 · Nacht- und Frühschicht

[Aufgabenliste](PHASE-7-8.md) · [Waffen](WAFFEN.md) · [Gegner](WERKSSCHUTZ.md) · [Zweite Schicht](ZWEITE-SCHICHT.md) · [Geräteprotokoll](SPIELTEST.md)

Die Prüfungen liefen unter Windows. Für vollständige Fahrten speisen die Tests Eingabefolgen in die normale Simulation ein. Für einzelne Bedienstellen, Perspektiven und Messungen setzen sie im Testfenster gezielt Startzustände. Die veröffentlichte Spiellogik benötigt keine Testschalter. Aussagen über die öffentliche Version stehen getrennt in [AUFGABEN.md](AUFGABEN.md).

| Bereich | Geprüftes Ergebnis |
| --- | --- |
| Abschlüsse | Die ursprüngliche Kampagne erreichte über vier Ausgaben und Teds Zustellweg den Abspann. Vier Szenen mit eigenen Kameraeinstellungen und gesprochenem Nachtrag wurden als Bilder verglichen. Nach zweimaligem Laden von Kontrollpunkt 6 blieben ein Abschluss und ein Freischaltpunkt erhalten. |
| Langzeitdaten | 186 Kontrollpunkte aus 31 Kampagnenfahrten über acht frühere Git-Stände und 175 Sicherungen aus fünf Serien der Sondereinsätze wurden geladen und zwölf Takte fortgeführt. 361 Prüfungen bestanden. Der Import nahm alle elf Einsatztypen an, wies falsche Einträge zurück und stellte beim simulierten Schreibfehler die vorherigen Daten wieder her. |
| Personaltrakt | Beide Verbindungen zum Versand und das Tor zur Strasse waren zu Fuss passierbar. Alle acht Bedienpunkte waren aus mehreren Richtungen erreichbar. Brand, Löschwolke, Licht, Kamerameldung, Unterbrechung und vier gesammelte Artikel wurden geprüft. Eine überstehende Nachbarfassade und die Verbindung der Sicherung zum Licht wurden korrigiert. |
| Werksschutz | 84 bestehende Fahrten, fünf Sondereinsätze in Chrome und sechs Duelle bis zur Wertung. Die sechs Ortsaktionen liessen sich am Schalter und per Treffer unterbrechen. |
| Waffen | 20 Modelle, 71 Füllstände, 290 unterbrochene Ladevorgänge, fünf Spezialwerkzeuge mit 45 eigenen Klangpuffern, Einzelprofile, Auflage, Wetter, Farbspritzer und Laufhitze. |
| Grafik und Ton | 16 Scheiben und zwei Pfützen. Die Reflexion setzt bei verdecktem Blick, auf niedriger Stufe und bei Touch den Zusatzpass aus. Chrome lud 627 Klänge inklusive 195 gesprochener Zeilen in Stereo und Mono. Türdämpfung, Ohrensausen, Gürtelschnalle und drei Begleitmotive bestanden die Messungen. |
| Eingabe | Neun Funkbefehle, Steuerkreuz, Menüs, Rätsel, Geräteverlust und unterdrückter Schuss beim Wiederverbinden mit simuliertem Standard-Gamepad. Chrome mit Maus und Tastatur sowie Touch-Emulation in 844 × 390, 740 × 360, 390 × 844 und 1024 × 768. |
| Laufbahn | Ausgabe und Ausgabe+ mit unabhängiger Wiederaufnahme in Chrome, Firefox und WebKit. WebKit meldete beim Neuladen einen vorübergehenden Verlust des WebGL-Kontexts. Der Lauf erreichte anschliessend die Ergebnisse aller Prüfungen. |
| Zweite Schicht | Sechs Kapitel mit je vier Abschnitten, 18 Zwischenkontrollpunkte, 29 Aufgaben, drei alternative Zugänge und sechs Partituren. Zwei unterschiedliche Entscheidungen am Magnetband und im Finale bis zur Schlussbilanz, dabei je sechs Wiederaufnahmen und genau eine Wertung. Weitere Fahrten auf Schwer mit unpräzisem Zielen. |

### Wiederholung im Spielordner

```sh
node tests/nachtdienst.mjs
node tests/werksschutz.mjs
node tests/werkstatt7.mjs
node tests/laufbahn.mjs
node tests/schicht-akte.mjs
node tests/zweite-schicht.mjs
python -B -X utf8 tests/altstaende.py
python -B -X utf8 tests/personal7.py --gpu
python -B -X utf8 tests/bedienung7.py --gpu
python -B -X utf8 tests/werkstatt7.py --gpu
python -B -X utf8 tests/duelle.py
python -B -X utf8 tests/spiegelregen.py
python -B -X utf8 tests/audio.browser.py --gpu
python -B -X utf8 tests/ausgaben.py --gpu
python -B -X utf8 tests/laufbahn.py --gpu
python -B -X utf8 tests/zweite-schicht.py --gpu
python -B -X utf8 tests/zweite-schicht.py --gpu --touch --offen
```

**Offen** bleiben ein echtes iPhone, ein Android-Telefon, ein physischer Controller und unabhängige Erstspiele. Der Hörvergleich auf Telefonlautsprechern und die Erwärmung auf längeren Fahrten lassen sich am PC nicht beurteilen.

## Phase 6 · Werksschutz, Nebenwege und Laufbahn

[Aufgabenliste](PHASE-6.md) · [Wegbeschreibung](NEBENWEGE.md) · [Ton](TON.md) · [Stufenvergleich](tests/STUFEN.md) · [Gerätetest](SPIELTEST.md)

Die Spielfahrten verwenden aufgezeichnete oder berechnete Eingaben. Die Browserprüfungen für einzelne Szenen stellen zusätzlich Kameras, Spielzustände und Zeitpunkte im Testfenster ein. Die Auswertung trennt diese Prüfungen von einem freien menschlichen Durchgang.

| Bereich | Ergebnis |
| --- | --- |
| 6A · Munition und Zielwahl | Die Korrex erreicht an der Kiste 60 Reservepatronen. Eine volle Reserve verbraucht die Kiste nicht. Zweimal vier ergibt [eine Meldung über acht](previews/sammelbetrag.jpg). [Zwei Ziele](previews/zielwahl-touch.jpg) lassen sich über X und Antippen des Zählers wechseln. Die Westtür sperrt verdeckte Beute. |
| 6A · Historische Daten | `tests/altstaende.py` erzeugte 162 Kampagnenstände aus 27 Fahrten und 140 Einsatzstände aus vier Serien. Alle 302 luden und liefen zwölf Simulationstakte weiter. Bei alter Besetzung wurde eine Kopie umgestellt und mit den bisherigen Waffen, Werten und Entscheidungen geprüft. Im Browser wurde die alte Fassung nach dem Wechsel wiederhergestellt. Bei gesperrtem Speicher unterbleibt der Wechsel. |
| 6B · Wachen | `tests/dienst6.mjs` prüft Bergung, Feuerschutz, Rückzug, Spuren und Dienstgrade sowie fünf Stürze mit stiller Endlage. Beim Laden während einer Salve, beim Nachladen und nach dem Magazinwechsel blieben 6, 4 und 4 Schuss in der geborgenen MP. Jede der sechs Karten hat einen eigenen Zwischengegner. |
| 6C · Ausrüstung | 15 Waffen, 53 sichtbare Ladestände, 220 Abbrüche vor und nach Lademarken und 728 Inspektionsabbrüche. Die [Prisma 7](previews/prisma-7.jpg) und die [Kurier 17](previews/kurier-17.jpg) sind Umbauten mit eigener Geometrie, Optik oder Dämpfer, Klang und Schussverhalten. Dünne Holz- und Papierflächen wurden auf Durchschuss, berechnete Austrittsstelle und verbleibenden Schaden geprüft. |
| 6D · Druckhaus | Die Simulation erreichte beide Nebenwege zu Fuss, einschliesslich geduckter Aktenrutsche und Dach. Zwei Riegel für Ted, zwei Geschichten und 15 Schadensstellen wurden geprüft. Im Browser wurden beide Funde mit F und Touch bestätigt. [Botenzimmer](previews/botenzimmer.jpg) · [Retusche im Hochformat](previews/retusche-hoch.jpg) · [Notlicht](previews/notlicht.jpg) |
| 6E · Ton | 379 eigene Effekte und Instrumentenklänge, 140 synthetisierte deutsche Zeilen und drei Ted-Laute ergeben 522 Clips. Chrome lud sie in Stereo und emuliertem Touch-Mono. Vier Musikstufen, Reflexionen, Vorbeiflüge, Atem, Puls, der Wechsel der Telefonabstimmung und die ausbleibende Antwort eines gefallenen Partners sind im [Tonprotokoll](TON.md) erfasst. Der Deckungsdialog wurde auch mit 2,62 Sekunden künstlichem Vorsprung der Spieluhr geprüft. Die Antwort wartet auf das tatsächliche Ende der Frage. |
| 6F · Laufbahn | Alle 15 Meisterschaften, sechs Bedingungen, Freischaltpunkte und die fünf Ränge wurden in der Simulation geprüft. Sämtliche Zeitprüfungen liefen mit gezielten Schüssen bis zum Erfolg und separat bis zum Fristablauf. Die erneute Prüfung verschlechterte die Bestmarke nicht. [Bilanz](previews/laufbahn.jpg) · [Setzkasten](previews/setzkasten.jpg) · [Neue Ausgabe+](previews/ausgabe-plus.jpg) |
| Spielfahrten | Zweimal 84 von 84 Fahrten mit allen drei Stufen und zwei Eingabeprofilen. Vier zusätzliche Wege mit Ausgabe+ auf Normal erreichten alle sechs Kontrollpunkte und den Abspann. Chrome erreichte auf den vier regulären Kampagnenwegen den Abspann und den Neustart, dazu alle vier Titelseiten, Teds Zusatzweg und die Schlusswertung der fünf Sondereinsätze. |
| Browser und Touch | Chrome 159 und WebKit 26.6 am Windows-PC mit Desktop und emuliertem Touch sowie Firefox 155 am Desktop. Ausgaben und Ausgabe+ bis zum Ende mit unabhängigen Spielständen und anschliessender Wiederaufnahme. In Chrome zusätzlich drei Finger, Waffenrad, Tabwechsel und Drehung in 844 × 390, 740 × 360, 390 × 844 und 1024 × 768. |
| Grafikunterbrechung | Beim fünften raschen Neuladen meldete WebKit auf Windows während der Grafikvorbereitung einen Kontextverlust. Das Spiel wartet auf Wiederherstellung. Bei ausbleibender Antwort vor dem ersten Bild versucht es bei verfügbarem Sitzungsspeicher einmal einen neuen Seitenstart. Die anschliessenden Touch- und Speicherprüfungen liefen durch. Chrome pausierte nach absichtlich entzogenem WebGL-Kontext mitten im Spiel, behielt den Zustand und setzte nach Wiederherstellung fort. Der lokale Testbericht enthielt beide Formate, Bildtakt, drei Finger und Telefonklang. |
| Leistung am PC | Chrome 159 mit Direct3D 11 auf einer Radeon 740M. Je 66 Messbilder. Bei 1366 × 768 lag der Median bei 16,7 ms und das 95. Perzentil bei 17,4 ms. Bei emulierten 844 × 390 waren es 16,7 und 17,3 ms. Diese kurze Lastprobe misst die PC-Grafikkarte. |

**Offen bleibt 6A.5.** Beim Prüfen waren weder ein Android-Gerät über ADB noch ein iPhone verbunden. Die [Anleitung für beide Telefone](SPIELTEST.md) enthält auch den Klangvergleich am Gerät. Der ältere Erstspieltest F4 mit drei bis fünf unabhängigen Erwachsenen steht weiter aus.

### Phase 6 erneut prüfen

Im Verzeichnis `fehldruck` mit Node, Python, Playwright und den betreffenden Browsern ausführen. Die Prüfung historischer Daten braucht die Git-Historie. Bei den automatisierten Tests dienen die Eingriffe in die Zeitsteuerung nur der Reproduktion im Testfenster.

```sh
node tests/dienst6.mjs
node tests/beute.mjs
node tests/nebenwege.mjs
node tests/laufbahn.mjs
node tests/audio-bank.mjs
node tests/stufen.mjs
node tests/route.mjs direkt --plus
python -B -X utf8 tests/altstaende.py
python -B -X utf8 tests/nebenwege.py --gpu
python -B -X utf8 tests/zeitlupe.py --gpu
python -B -X utf8 tests/audio-hof.py --gpu
python -B -X utf8 tests/recovery.py --gpu
python -B -X utf8 tests/laufbahn.py --gpu
python -B -X utf8 tests/laufbahn.py --browser webkit
python -B -X utf8 tests/laufbahn.py --browser firefox
```

## Phase 5 · Das Signal am Tor

Für die Spielwege wurden Eingaben aufgezeichnet und unter Chrome 159 mit WebGL wiedergegeben. Die gesonderten Ansichten von Tor, Monitor und Farbtöpfen verwenden feste Kamerastandorte. Die Tests verändern keine öffentlich bereitgestellte Eingabesteuerung. Die Stufenfahrten laufen als Simulation unter Node 24.15.

| Bereich | Beobachtung und Nachweis |
| --- | --- |
| Rufknopf | Zehn frontale Stand- und Hockpositionen. 93 Rufzeiten mit gemeinsamer Deckung zwischen Sekunde 4,7 und 6,7 nach dem Signal. Frontal, links und rechts je mit F und Touch über Browserereignisse, frühester Druck bei 2,35 Sekunden. Auch ein zweiter Tastendruck löste nur eine Fahrt aus. Beide Fahrstrecken in `tests/lieferweg.mjs` geprüft. |
| Munition | Die Testfigur hält die Lettern 36. Von elf Korrex-Patronen passen fünf in die Reserve. Sechs bleiben am Boden. Mit und ohne Automatik auf beiden Eingabearten geprüft. Zusätzlich volle Kiste, Stockwerk, Wand, Kartenvorrang, erneutes Aufheben und Tausch in allen Einsätzen. |
| Werksschutz | Zwölf Dienstprofile in sechs Schauplätzen. Einzel-, Doppel-, Drei- und Fünferschüsse, Magazinrest und Nachladen geprüft. Nach dem Sturz bleiben Position, Blick, Gliedmassen und Ausrüstung ohne laufende Gehbewegung. Die Prüfung vergleicht die Gelenkmatrizen mehrmals bis zur siebten Sekunde und nach erneuter Darstellung des Sturzes. Sie umfasst auch den K.o. und den Korrektor. |
| Waffen | 47 Fundorte und Schalter bedient. Sieben neue Koffer aus je zwei Blickwinkeln geprüft. 15 Inspektionen, 15 Nahkampfbewegungen, sechs Magazinübergaben, 53 sichtbare Ladestände, 220 Abbrüche an Lademarken und 728 Inspektionsabbrüche. Die Schussbahnen stimmen bei 0, 40 und 100 Prozent Kameraimpuls mit und ohne Bewegungsreduktion überein. |
| Druckhaus | Vier Monitore und drei Farbtöpfe getroffen. `tests/einweisen.py` vergleicht die Zustände vor und nach dem Treffer und zählt sechs Sohlenabdrücke mit je fünf Profilteilen. Die letzten 18 Schritte mit Farbe bleiben im Spielstand. 198 Farbtreffer auf zerbrechlichen Gegenständen aller Karten gespeichert und geladen. Eine ungültige Objektkennung wird abgelehnt. |
| Ton | [Tonprüfung](TON.md) mit 334 Geräusch- und Instrumentenaufnahmen, 104 Dialogzeilen und drei Katzenlauten. Alle 60 Waffenaufnahmen numerisch zugeordnet. Chrome hat 441 Clips geladen. Stereoposition am PC und Mono im emulierten Touchformat geprüft. |
| Spielwege | Vier reguläre Wege bis zum Abspann und zum Neustart. Fünf weitere Fahrten zu den vier Titelseiten einschliesslich Teds Ersatzweg, PNG und Archiv nach erneutem Laden. Hochhaus, Tramdepot, Güterhafen, Posttunnel und Banktresor im Browser bis zur Auswertung ohne Neustart. Die [84 Fahrten](tests/STUFEN.md) über alle drei Stufen und beide Eingabeprofile waren erfolgreich. |
| Wiederaufnahme | Aus sechs früheren Git-Ständen wurden 138 Kampagnenstände und aus drei davon zusätzlich 105 Einsatzstände erzeugt. Alle 243 liessen sich laden und weitere zwölf Takte simulieren. Frühere Spielstände behalten ihre damalige Ausrüstung, Wachverteilung und Lieferfahrt. |
| Bedienung | Chrome unter Windows mit Maus und Tastatur, Touch emuliert bei 740 × 360, 844 × 390, 390 × 844 und 1024 × 768. Drei Finger, Abbruch, Waffenrad, Drehung, Pause, Tabwechsel, Spielertod, Speichersperre und Rückkehr geprüft. |
| Bildzeit | Kurzer Belastungstest mit je 66 Bildern auf einer Radeon 740M unter Direct3D 11. Bei 1366 × 768 lag der Median bei 16,7 ms und das 95. Perzentil bei 28,0 ms. Bei 844 × 390 waren es 16,6 und 18,8 ms. Die zweite Messung verwendet dieselbe PC-Grafik. |

[Signal](previews/tor-signal.jpg) · [Lieferwagen](previews/tor-einfahrt.jpg) · [Restmunition](previews/restmunition.jpg) · [Satzbild](previews/satzbild.jpg) · [Druckfarbe](previews/druckfarbe.jpg) · [Waffenrad](previews/waffenrad-touch.jpg) · [Waffengriffe I](previews/waffen-1.png) · [II](previews/waffen-2.png) · [Hochformat](previews/waffen-3.png)

Offen bleibt F4 mit echten Android- und iOS-Geräten, einer menschlichen Hörprobe und drei bis fünf unabhängigen Erstspielen. Die älteren Abschnitte dokumentieren die jeweilige frühere Fassung.

## Phase 4D · Die vier Ausgaben

Die Prüfung verwendet Node 24.15 und Chrome 159 unter Windows. Die Eingabefahrten steuern die Spielfigur bis zum Kiosk. Im Browser gibt der Test die Simulationstakte und den Bildaufbau vor. Antworten kommen über die Bedienelemente des Spiels. Bei den Bildern des Druckhauses mit fester Kamera wurde der jeweilige Zustand gezielt eingestellt.

| Bereich | Ergebnis |
| --- | --- |
| Nachtschicht | Die vier bisherigen Wege endeten beim Abspann mit erfolgreichem Neustart. Dazu kamen fünf Fahrten mit Entscheidungen. Die reguläre Ausgabe, Tour 17 und die Fotoausgabe liefen auf dem direkten Weg. Die offene Redaktion war über die Erkundung und über Teds rote Kopie auf dem leisen Weg erreichbar. Beide Abschlüsse des Bosskampfs kamen vor. |
| Bedienung | Drei Gespräche mit je zwei Antworten. Abbruch und erneutes Öffnen, Zahlentasten, Pfeiltasten, Eingabetaste, Maus und Touch. Während der Wahl steht die Spielwelt still. Beim Fensterwechsel pausiert auch die Gesprächsansicht. Im Browser wurden 1366 × 768, 844 × 390 und 390 × 844 geprüft. |
| Ausgabe und Archiv | Vom Abspann aus jede Titelseite als PNG mit 800 × 1024 Pixeln gespeichert. Die vier Drucke liessen sich nach Neuladen im selben Profil aufrufen. Der Weg mit Ted lief in einem getrennten Touchprofil. Ein erneuter Abschluss erhält die erste Zeitung und ihre ursprünglichen Spielwerte. |
| Kontrollpunkte | Beim gemeinsamen Ende nach jeder der drei Antworten neu geladen und zusätzlich «Letzter Kontrollpunkt» benutzt. Die Wahl blieb gesetzt, der frühere Einstieg in der Kapitelwahl unverändert. Die Wiederholung erreicht andere Ausgaben und erhält den laufenden Durchgang und seine Bestzeit. |
| Alte Sicherungen | `tests/altstaende.py` erzeugte mit dem damaligen Spielcode 114 Kampagnenstände aus fünf Git-Versionen und 70 Einsatzstände aus `bffb6f5` und `e0ff3fc`. Alle liessen sich in der neuen Fassung laden und zwölf Takte weiterspielen. |
| Fehlerfälle | `tests/entscheidungen.mjs` prüft 42 Kombinationen der Antworten und Teds Einsatz, 53 fehlerhafte Spielstände sowie 16 beschädigte Archivdatensätze. Blockierte oder still verworfene Schreibvorgänge wurden simuliert. Nach Rückkehr des Speichers bleibt beim nächsten passenden Abschluss der erste Druck erhalten. |
| Stimmen | 33 neue synthetische Sprachzeilen, die bisherigen 69 Clips blieben bytegleich. Web Audio lud 342 Clips einschliesslich Geräuschen und Ted. Die Prüfung umfasst Stereo und Mono, die sechs Antwortfolgen und die drei neuen Schlusszeilen. [Tonregie und Grenzen](TON.md) |
| Rückprüfung | Alle fünf Sondereinsätze bis zur Auswertung und wieder zurück. 84 Simulationsfahrten mit drei Stufen und zwei Eingabeprofilen. Waffenzeitlupe, Lesepause, Katalog und Bedienfelder erneut geprüft. |
| Lastprobe | Je 66 Bilder über ANGLE und Direct3D 11 auf der Radeon 740M. Bei 1366 × 768 lag der Median bei 16,8 ms und das 95. Perzentil bei 44,0 ms. Bei 844 × 390 waren es 16,5 und 30,7 ms. Die Stichprobe zeigt einzelne längere Bilder. Sie erlaubt keine Aussage über die Bildrate auf einem Telefon. |

**Offen** bleiben die Bedienung auf physischen Mobilgeräten, [unabhängige Erstspiele](SPIELTEST.md) und eine Hörprobe auf echten Lautsprechern und Kopfhörern. Die frühere Prüfung weiter unten dokumentiert die damalige Version.

### Bilder aus den Eingabefahrten

| Gespräch oder Szene | Spielansicht |
| --- | --- |
| Pförtnerloge, Leuchttisch und Versand | [Diana](previews/ausgabe-original-list.jpg) · [Lara im Hochformat](previews/ausgabe-ted-hoch.jpg) · [Stempel am Wagen](previews/ausgabe-bund-dispatch.jpg) |
| Kiosk und Nachspiel | [Kiosk mit Ted](previews/ausgabe-bund-kiosk.jpg) · [Laras Abspann](previews/ausgabe-foto-ende.jpg) · [Dianas erste Tour](previews/ausgabe-tour-nachspiel.jpg) |
| Archiv | [Alle vier Ausgaben](previews/ausgabe-bund-archiv.jpg) · [Text und Speicherknopf im Hochformat](previews/ausgabe-ted-leser.jpg) |

### Detailaufnahmen mit fester Kamera

[Fahrerbuch](previews/szene-buch.jpg) · [Laras Unterschrift](previews/szene-hand.jpg) · [Ted bringt die Kopie](previews/szene-post.jpg) · [Tourenstempel](previews/szene-stempel.jpg) · [Diana am Wagen](previews/szene-fahrer.jpg)

### Prüfung ab Projektstamm

~~~powershell
node fehldruck/tests/entscheidungen.mjs
node fehldruck/tests/route.mjs leise --edition ted
python -B -X utf8 fehldruck/tests/ausgaben.py --gpu
python -B -X utf8 fehldruck/tests/druckbilder.py --gpu
python -B -X utf8 fehldruck/tests/altstaende.py
~~~

Ohne `--tapes` erzeugt `tests/ausgaben.py` die Eingabefolgen in einem temporären Ordner. `--shots ORDNER` sichert die Browserbilder. `tests/druckbilder.py` prüft separat die vier Satzspiegel, zwei Varianten mit Pfotenstempel, das Belichten der Platte, den Weg der Pakete und den Tausch der Texturen beim Neustart. Für die Prüfung älterer Stände muss die Git-Historie lokal vorhanden sein.

## Frühere Prüfung der Phasen 4A bis 4C

Geprüft unter Windows mit Node 24.15 und Chrome 159. Die [Aufgabenliste](AUFGABEN.md) führt die Geräteprüfung, unabhängige Erstspiele und die subjektive Hörprobe weiterhin separat auf. Die Zeitangaben stammen aus aufgezeichneten oder berechneten Eingaben.

| Bereich | Beobachtung |
| --- | --- |
| Druckhaus | Vier Chrome-Fahrten über alle sechs Kontrollpunkte zum Abspann und zum Neustart. Die Simulation kam direkt nach 81,29 s ans Ziel, leise nach 210,67 s, mit Erkundung nach 177,08 s und auf dem Weg «Einsatz» nach 96,18 s aktiver Zeit. Beide Abschlüsse des Bosskampfs erreicht. |
| Sondereinsätze | Fünf Schlusssequenzen und fünf Auswertungen. Nach Neuladen «Neu starten» abgebrochen und jeweils Abschnitt vier fortgesetzt. Anschliessend Wiederholung und bestätigten Neustart geprüft. Der Posttunnel erkennt Halten, Loslassen und Ziehen auf dem Touchscreen. Die Bank erkennt Mausklick, Zahlentasten und Pfeiltasten. |
| Stufen | [84 vollständige Simulationsfahrten](tests/STUFEN.md) mit drei Stufen und zwei Eingabeprofilen. Die ungenaue Figur nutzt im Hafen die MP und holt vor dem Endkampf einen Verbandskasten. Alle fünf direkten Browserfahrten mit 23 bis 27 Abschüssen erhielten zwei Stempel. |
| Spielstände | 90 Kontrollpunkte aus vier früheren Kampagnenfassungen sowie 35 alte Sicherungen aus `bffb6f5` für alle 20 Einsatzabschnitte geladen und weitergerechnet. 61 beschädigte Kampagnenstände verworfen. Alle 215 erlaubten Startkombinationen aus beiden Waffenplätzen und fünf Einsätzen samt Schalldämpfer geprüft. |
| Wachen und Umgebung | Der Dachweg über dem Liftschacht bleibt auf 15 m. `tests/kulissen.mjs` geht ihn in 200 Schritten ab. Schutz im Dunkeln, unterbrochene Meldungen, vermisste Partner und Rückzug geprüft. Zehn Schalter, fünf Ventile und fünf Wagen in Chrome einzeln aufgenommen. Die Simulation prüft Standpositionen, Schüsse aufs Ventil, Abklingzeit und beidseitige Wagenfahrt mit Halt vor Martin und vor einer Wache. [Bilder](KULISSEN.md) |
| Waffen | Die Zeitlupenprüfung nutzt die echten 3D-Modelle. Acht Inspektionen und Nahkampfbewegungen, fünf Magazinübergaben mit leerem und angebrochenem Magazin, 30 sichtbare Ladestände, vier Umbauten, 124 Abbrüche beim Nachladen und 11 Holztreffer mit Bolzen. Der Stahltresor nimmt keinen Bolzen auf. |
| Ton | 309 Clips geladen. 19 Raumprofile, 51 Bedienstellen, sieben wiederkehrende Geräuschfenster, Dampf, Wind, Tram und Marmorboden. Stereo und Mono geprüft, ebenso Warnungen bei vielen gleichzeitigen Quellen. Der Web-Audio-Test weist Startaufträge und Signalpegel nach. Lautsprecherlatenz und subjektiver Höreindruck bleiben offen. [Tonregie](TON.md) |
| Eingabe | Verschieben, Spiegeln und Vergrössern der zwölf Tasten, Gehen rechts, Formatwechsel zwischen 844 × 390, 667 × 320 und 390 × 844, Abbruch, Speicherung und Neuladen. Zusätzlich App-Wechsel, Tod, Pause und Rückkehr mit Ton. |
| Bildzeiten | 24 000 kurze Strahlen lieferten denselben Abstand und Treffertyp wie die vollständige Suche. Die Anzeige aktualisiert unveränderte Werte seltener und die Schlusssequenz berechnet die Kartenbewegung einmal pro Bild. |

### Dritter Stempel

Die erste Grenze mit zwei Entdeckungen und vier Abschüssen war schon vor der Direktion im Hochhaus ausgeschöpft. Die endgültige Wertung verlangt einen Durchgang ohne Funkalarm mit höchstens acht Entdeckungen und acht Abschüssen. Die Pause zeigt beide Zähler und den Funkstatus. Frühere Rekorde bleiben erhalten. Die zusätzliche Hochhausfahrt auf Leicht mit gedämpfter Korrex endete mit acht Entdeckungen, acht Abschüssen, einem Griff und keinem Funkalarm. Diese Prüfung belegt eine erreichbare Bestwertung im Hochhaus. Die vier anderen Einsätze und das Druckhaus wurden auf Abschluss geprüft. Für sie liegt kein durchgehender Drei-Stempel-Nachweis vor.

### Lastprobe

`tests/stress.py --gpu` rendert dieselbe Nahszene dreimal. Nach dem Anlauf wurden je Format insgesamt 66 Bilder gemessen. Auf der Radeon 740M unter Direct3D 11 betrug der Median bei 1366 × 768 und 844 × 390 jeweils 16,7 ms. Das 95. Perzentil betrug im letzten Lauf jeweils 17,4 ms, im vorangehenden Lauf 17,2 ms. Diese kurze Stichprobe umfasst keine echten Mobilgeräte oder langen Spielsitzungen. Sie belegt keine garantierte Bildrate.

### Zusätzliche Prüfungen ab Projektstamm

~~~powershell
node fehldruck/tests/stufen.mjs
node fehldruck/tests/schatten.mjs
node fehldruck/tests/strahlen.mjs
node fehldruck/tests/revier.mjs
node fehldruck/tests/taktik.mjs
node fehldruck/tests/audio-fenster.mjs
python -B -X utf8 fehldruck/tests/einsaetze.py --gpu --shots "$env:TEMP/fehldruck-bilder"
python -B -X utf8 fehldruck/tests/zeitlupe.py --gpu
python -B -X utf8 fehldruck/tests/audio.browser.py --gpu
python -B -X utf8 fehldruck/tests/stress.py --gpu
~~~

## Frühere Prüfung der Phasen 2 und 3

Die [Aufgabenliste](AUFGABEN.md) bezieht sich auf die drei bereits in `9e87334` enthaltenen Einsätze. Posttunnel und Banktresor führen die Handlung weiter. Alle neuen Tests liefen unter Windows mit Node 24 und Chrome 159. Für die Browserfahrten wurden Eingaben aufgezeichnet und dem Spiel im Takt von 120 Hz übergeben. Der Browser rendert dabei ausgewählte Zeitpunkte. Die gemessenen Spielzeiten eignen sich zum Vergleichen der Routen. Sie sagen wenig darüber aus, wie lange ein Mensch für sein erstes Spiel braucht.

| Prüfung | Ergebnis |
| --- | --- |
| Druckhaus | Vier Durchgänge bis zum Abspann und zum Neustart. Direkt 81,08 s, leise 210,89 s, Erkundung 177,22 s und Einsatz 94,94 s aktive Zeit. Alle sechs Kontrollpunkte und beide Abschlüsse des Bosskampfs. |
| Sondereinsätze | Fünf direkte Fahrten und fünf mit umgekehrten frei wählbaren Aufgaben. Im Browser erfolgte jeweils vor dem letzten Abschnitt ein Neuladen. Auswertung, Wiederholung und Rückkehr gelangen in allen fünf Fällen. Einträge im Archiv bleiben nach dem Neustart erhalten. |
| Kampf und Wurf | Granate vor dem Lift geworfen, Detonation auf der unteren Etage während der Fahrt. Am sechsten Kontrollpunkt wird die bereits explodierte Granate beim Laden nicht erneut gezündet. 8 Nahkampffolgen, 5 Magazinwaffen und 124 Abbrüche im Zeitlupentest. |
| Spielstände | Je sechs Stände von 15 alten Routen aus `07cd947`, `01ebe88`, `e1c083c` und `9e87334` geladen und weitergerechnet. Weitere Proben prüfen 61 beschädigte Kampagnenstände, Fremddaten im Einsatzspeicher und ausbleibende Schreibvorgänge. |
| Kulissen | Fünf erreichbare Nebenräume. 105 Scheiben, 30 Leuchten, 20 Rollen und 125 freie Wachpositionen in den Einsätzen. Beide Lichtschrankenproben mit Martin und einer Wache bestanden. [Details](KULISSEN.md) |
| Eingabe und Ton | Touch-Belegung für 844 × 390 und 390 × 844 nach Neuladen und Rücksetzen. Lebenszyklus, Steuerung und Rückkehr aus einem anderen Tab zusätzlich in mehreren Desktop- und Touchformaten. 295 Clips, alle 51 Bedienstellen, eigene Stücke und Sprachzeilen. Warnungen und eigene Schüsse blieben bei 90 konkurrierenden Kontakten pro Karte im Mix. [Tonprüfung](TON.md) |
| Lastprobe | Drei Wiederholungen mit je 22 Messbildern. 1366 × 768 mit 19,6 ms Median und 61,3 ms P95. Emuliertes 844 × 390 mit 21,8 ms Median und 59,7 ms P95. Anzahl der Geometrien blieb in beiden Reihen konstant. Einzelne Bilder lagen über 50 ms. Der kurze Lauf auf der Radeon 740M erlaubt keine Aussage zur Dauerleistung auf Telefonen. |

Die Lastprobe ist ein einzelner Messlauf. Für die Mobilformate wurden Chrome-Touchereignisse emuliert. Kein physisches Android-Gerät oder iPhone war angeschlossen. Eine subjektive Hörprobe und Erstspiele durch unabhängige Personen sind offen. Bei aktiviertem [Testbericht](SPIELTEST.md) kann auch die Auswertung eines Sondereinsatzes als lokale Textdatei gespeichert werden.

### Neue Prüfungen im Stammverzeichnis

~~~powershell
node fehldruck/tests/kontrollpunkt.mjs
node fehldruck/tests/archiv.mjs
node fehldruck/tests/kulissen.mjs
node fehldruck/tests/sondereinsaetze.mjs
python -B -X utf8 fehldruck/tests/einsaetze.py --gpu
python -B -X utf8 fehldruck/tests/altstaende.py
python -B -X utf8 fehldruck/tests/replay.py --gpu --route alle
~~~

## Frühere Prüfung von Phase 1

Die folgenden Messwerte und die Kurzaufnahme dokumentieren die frühere Fassung. Die oben genannten Tests beziehen sich auf den aktuellen Ausbau.

Die Prüfung umfasst Phase 1 auf Basis der zuletzt veröffentlichten FEHLDRUCK-Fassung `01ebe88` in `spasswebsite/fehldruck`, Karten-ID `fehldruck`. Die Tests liefen unter Windows in Chrome 159.0.8154.108 mit Playwright und Node 24.15.0. WebGL nutzte auf der AMD Radeon 740M ANGLE mit Direct3D 11. Die Katalogprüfung nutzte SwiftShader. Alle Mobilformate waren emuliert.

## Was sich in Phase 1 geändert hat

- Die Weltuhr ruht beim Lesen, am Leuchttisch und am Schloss. Laras Erklärung und der Untertitel laufen weiter. Ein Tabwechsel hält beide Uhren an.
- 16 Scheiben, sechs Leuchten und 14 Papierrollen ändern nach einem Treffer Sicht, Beleuchtung oder Deckung. Glasrahmen bleiben stehen. Schwere Treffer lösen bis zu zwei Lagen einer Rolle. Der Restkern hält weiterhin Schüsse auf.
- Das Versandtor sichert die belegte Schwelle. Der Korrektor kann den Stempel in die Arbeitsplatte schlagen. Diana reagiert auf die Lieferung, Lara markiert das Foto und Ted springt nach dem Öffnen auf die Galerie.
- I oder «Prüfen» im Touch-Waffenrad startet eine eigene Bewegung je Waffe, einschliesslich der Doppel-Korrex. Der Ton umfasst 25 neue Effektaufnahmen.

[Anleitung zum unabhängigen Erstspiel](SPIELTEST.md) · [Optionalen Testbericht aktivieren](https://werislav1996.github.io/spasswebsite/fehldruck/index.html?spieltest=1)

## Aufnahmen aus dem Spiel

[12,54 Sekunden mit Spielton ansehen](previews/nachtschicht.webm) · [Sieben Waffen ohne Bild hören](previews/hoerprobe.wav)

Der Film enthält den Vorabzug, Ted, den Schuss durchs Blatt, die Inspektion der Korrex, Visier, Kontaktstreifen, Nachladen und den Rufknopf und Dianas Fahrt in den Hof. Er wurde mit echten Eingaben aufgezeichnet, 1280 × 720, VP9, 25 Bilder/s, Opus-Stereo mit 48 kHz. Der Audiomitschnitt liegt am Ausgang der Spielmischung. FFmpeg mass im Clip durchschnittlich −16,0 dB und maximal −3,2 dB. Die Begleitdateien im Ordner previews werden beim Spielstart nicht geladen.

<details><summary>Auflösung der Hörprobe, ein Einsatz alle zwei Sekunden</summary>

1. Falke
2. Setzer .44
3. Randnotiz
4. Spalte 5
5. Korrex 9
6. Lettern 36
7. Walze 12

</details>

| Station | Bilder |
| --- | --- |
| Kiosk | [Menü](previews/kiosk.jpg) · [Vorabzug](previews/vorabzug.jpg) |
| Rotation | [Maschinen](previews/rotation.jpg) · [Kontaktstreifen](previews/streifen.jpg) · [Laufsteg](previews/laufsteg.jpg) |
| Drei Indizien | [Kopierprotokoll](previews/abzug.jpg) · [Korrekturfahne](previews/nachtrag.jpg) · [Registerauszug](previews/archiv.jpg) · [Alle gefunden](previews/indizien.jpg) |
| Inspektion | [Korrex am Desktop](previews/inspektion.jpg) · [Waffenrad](previews/waffenrad.jpg) · [Prüfen auf Touch](previews/inspektion-touch.jpg) |
| Fotolabor | [Bildbeweis](previews/bildbeweis.jpg) · [Korrektor im Glas](previews/spiegel.jpg) |
| Turm 02 | [Plattenwechsel](previews/plattenwechsel.jpg) |
| Korrektor | [Galerie](previews/korrektor.jpg) · [Ziellinie](previews/ziellinie.jpg) · [Nahkampf](previews/konter.jpg) · [Stempel](previews/stempel.jpg) · [Waffensieg](previews/schluss.jpg) · [Makulaturpresse](previews/presse.jpg) |
| Letzte Ausgabe | [Ted am Kiosk](previews/ted.jpg) · [Abspann mit Statistik](previews/abspann.jpg) |

Die folgenden Detailansichten zeigen den Spielrenderer mit gezielt eingerichteten Kameras und Spielzuständen ohne HUD.

| Motiv | Vergleich |
| --- | --- |
| Loge | [Intakt](previews/loge-01-intakt.jpg) · [Scheibe gebrochen](previews/loge-02-glasbruch.jpg) · [Licht aus](previews/loge-03-licht-aus.jpg) |
| Papierrolle | [Vor dem Schuss](previews/rolle-01.jpg) · [Erste Lage](previews/rolle-02.jpg) · [Restkern](previews/rolle-03.jpg) |
| Versand | [Durchfahrt](previews/tor-01-auf.jpg) · [Absenken](previews/tor-02-senken.jpg) · [Geschlossen](previews/tor-03-zu.jpg) |
| Korrektor | [Schalter](previews/korrektor-01-schalter.jpg) · [Schildbruch](previews/korrektor-02-schildbruch.jpg) · [Stempel im Tisch](previews/korrektor-03-stempel.jpg) |
| Team | [Laras Beleg](previews/lara-beleg.jpg) · [Ted am Steg](previews/ted-02-galerie.jpg) · [Diana am Wagen](previews/diana-ladung.jpg) · [Zeitungsstapel](previews/stapel-finale.jpg) |

Die Kampagnenbilder in der ersten Tabelle stammen aus beschleunigten Wiedergaben. Die Inspektion wurde während der normalen Eingabeprüfung aufgenommen. Zwischen den ausgewählten Bildern laufen die Simulationsschritte weiter. Darum können kurzlebige Effekte und Untertitel in diesen Bildern von der Echtzeitwiedergabe abweichen.

## Kampagne und Zeit

`route.mjs` bewegt Martin mit Eingaben auf vorgegebenen Wegen. Der Test kennt die Zielpositionen und zielt bei den ersten drei Routen präzise auf Köpfe und Scharniere. Er benutzt weder Teleportation noch Unverwundbarkeit. Die sechs Kontrollpunkte werden aus den gespeicherten Daten geladen, einschliesslich des Sieges vor dem Starthebel. Die Erkundungsfahrt läuft ohne Sprint, liest alle drei Indizien und prüft alle sieben Waffen sowie die zweite Korrex. Sie wechselt nach der Prüfung der Funde zurück auf die Startpistole. Die leise Route nutzt Schalldämpfer, Ducken, Haken, Küche, Stromschalter, Archiv, Teds Schacht und die Wartungsüberbrückung. Sie vermeidet Funkalarme, enthält aber Kämpfe. Die vierte Fahrt «Einsatz» nutzt Körpertreffer, reagiert nach 330 ms auf neue Ziele und weicht der roten Ziellinie aus. Diese Fahrt lässt den Korrektor den ersten Schuss und den ersten Stempelangriff abschliessen, um beide Vorwarnungen zu prüfen. Die anderen Fahrten greifen bei jeder Gelegenheit an. Alle vier kennen die Karte und die Gegnerpositionen.

**Aktive Simulationszeit der Bots in Sekunden** vom Start bis zur Interaktion mit der letzten Zeitung. Zeiten der Abschnitte sind einzeln gerundet.

| Abschnitt | Direkt | Erkundung | Leise | Einsatz |
| --- | ---: | ---: | ---: | ---: |
| 01 Der eigene Nachruf | 10,94 | 19,52 | 38,17 | 12,09 |
| 02 Die Rotation | 18,92 | 43,18 | 27,12 | 20,89 |
| 03 Der Rand des Bildes | 7,65 | 28,19 | 39,69 | 8,53 |
| 04 Spätausgabe | 24,75 | 50,75 | 74,87 | 28,23 |
| 05 Redaktionsschluss | 20,92 | 28,45 | 31,05 | 33,63 |
| **Gesamt** | **83,19** | **170,10** | **210,89** | **103,38** |
| Schüsse / Abschüsse / Funkalarme | 55 / 24 / 1 | 51 / 25 / 0 | 44 / 23 / 0 | 100 / 23 / 3 |
| Gegnerische Schüsse / erlittener Schaden | 4 / 21 | 3 / 0 | 1 / 0 | 21 / 63 |
| Zeit bis Schildbruch / Sieg | 2,26 / 10,59 | 2,62 / 11,05 | 2,77 / 12,92 | 14,19 / 23,22 |
| Gewehrschüsse / Schläge des Korrektors | 0 / 0 | 0 / 0 | 0 / 1 | 6 / 1 |
| Abschluss | Pistole | Pistole | Presse | Pistole |

Die Zeiten schliessen jetzt die Lese- und Rätselansichten aus. Für einen Vergleich mit der Vorversion ist dieser Unterschied in der Zeitmessung zu beachten. Die Gegenfeuerzählung erfasst nur tatsächlich abgegebene Schüsse der KI. Der Schuss am Kiosk und die drei Einschläge an Laras Jalousie gehören zur Inszenierung. Schaden zählt Weste und Gesundheit vor Heilung. Die schnelle Route und die Erkundung können mit präzisen Treffern beide Angriffe des Korrektors verhindern. Auf dem leisen Weg verfehlt er Martin mit dem Stempel. Bei «Einsatz» trifft der Stempel.

`replay.py --route alle` spielte die vier Eingabespuren in Chrome bis zum Abspann ab. Auf dem lokalen Testserver ersetzt es nur für diese Wiedergabe die Zeitsteuerung und die Eingabequelle im ausgelieferten Skript. Jedes Mal waren zwei Titelseiten sichtbar. Der echte Klick auf «Noch einmal» ergab Abschnitt 1, null Abschüsse und eine zurückgesetzte Presse. Die separaten Tests in `browser.py` prüfen echte Maus-, Tastatur- und Touchereignisse in der laufenden Oberfläche.

**Nicht geprüft** ist die Dauer eines menschlichen Erstspiels. Die gewünschten 10 bis 15 Minuten sind ein Ziel. Die vier Botzeiten liegen deutlich darunter. Sie erlauben keine Hochrechnung auf einen Menschen, der die Bedienung, Wege und Gegner erst kennenlernt.

## Prüfprotokoll

Die Kennungen beziehen sich auf [QUALITY_CHECKLIST.md](../QUALITY_CHECKLIST.md).

| Kennung | Status | Nachweis und Umfang |
| --- | --- | --- |
| A1, A2, A4–A6 | Bestanden | Direktstart, Übung, Optionen, Pause, Fortsetzen, Rückkehr ins Menü, Bestätigung vor Überschreiben und erneuter Start. Ein im Test ausgelöster tödlicher Treffer führte über das Todesbild automatisch zum letzten Kontrollpunkt. Während der Pause blieb die Uhr stehen. |
| A3 | Nicht geprüft | Die Verständlichkeit der Hinweise für Erstspieler wurde mit keiner unabhängigen Person beobachtet. |
| A7, A8, T7 | Bestanden | Katalog unter dem lokalen Testpfad /spiele/, Action, 66 eindeutige IDs und Release-Werte, keine Serienzuordnung, lokaler HTTP-Status der Spielziele, Bilddekodierung 1600 × 900 und 720 × 405, Suche, tatsächlicher Start und Rücklink. Keine Lade- oder Konsolenfehler in den geprüften Läufen. Auch ohne WebGL 2 erschien ein funktionierender Rücklink. |
| A9, T8 | Bestanden | Der Vergleich mit der veröffentlichten Fassung `01ebe88` beschränkt sich auf `fehldruck/`. Katalog, Kartenfolge, gemeinsame Bibliotheken und andere Spiele blieben unberührt. Die Integrationsprüfung in `tests/catalog.py` lief im aktuellen Arbeitsstand. |
| M1, T3 | Bestanden | `lesepause.mjs` vergleicht 18 Kombinationen aus Wurfart, Ansicht und Dauer auf 120 Hz mit einem Kontrolllauf. Zündung, Flugbahn, Funk, Schuss und Nachladen stimmen überein. `lesepause.py` prüft zusätzlich F, gehaltene Eingaben, Fokusverlust, Rückkehr und den freiwilligen lokalen Bericht in Chrome. |
| M1, M3, M6 | Bestanden | `umgebung.mjs` prüft unter anderem Glasfeld und Pfosten, Leuchten, verkleinerte Rolle, Einschüsse, Schrote, Gegenfeuer, Explosion, beide Sicherheitsstopps, A*-Weg und Schuss durch die Toröffnung, Tischkontakt, abgestimmtes Nachladen und die beiden schützenden Pressenschläge. |
| M1, M3 | Bestanden | `combat.mjs` prüft die gestaffelte Öffnung des Rolltors für Boden, Augenhöhe und Durchgang, Deckung zwischen Blick und Lauf, gegnerischen Beschuss, höchstens vier gleichzeitige Angriffe, zehn Strahlen pro Schrotpatrone, Bolzenflug und Bergung, beide Granatenwürfe, zwei Kontakte, Deckung bei Explosionen, Griff und Entdeckung, Rauch, Schild, Weste und Unterbrechung des Funkrufs. |
| M4–M9 | Bestanden | Vier Missionsfahrten, sechs wiederhergestellte Kontrollpunkte je Fahrt, direkte Treppenroute ohne Haken oder zusätzliche Waffe, Schloss, Bildmaske und Plattenwechsel abbrechen und wiederholen, beide Bossabschlüsse sowie Neustart. `fundorte.mjs` prüft lokal je einen begehbaren Zugang und eine wirksame F-Aktion an allen 40 festen Punkten. `lieferweg.mjs` prüft 4680 Fahrzeugposen, fünf Pakete bis zur Ladeluke, Klappen, Teds Rückweg und Laras Übergabe. `physik.mjs` prüft Sturz und Geländer, Treppenstufen, bewegliche Deckung, verfehltes Bündel, Wurfzeitpunkt, drei Jalousietreffer und beide Ausgänge des Gewehr- und Stempelangriffs. |
| M2, M6, M9 | Nicht geprüft | Subjektive Schwierigkeit und Fairness, jede mögliche Reihenfolge und jede denkbare Kombination aus Tod, Unterbrechung und Speicherzeitpunkt. Die einzelnen Kontrollpunkte, der Todesablauf und die beiden Siege sind getrennt geprüft. |
| M10 | Nicht zutreffend | Einzelspiel. |
| P1–P3 | Bestanden | Sichtkontrolle der verlinkten Spielbilder. `panels.py` prüft 22 Desktopfälle und sechs mobile Fälle mit 68 Kacheln sowie 16 Effektprüfungen, darunter Einzelbild, Kopf, Sturz, Rolle, Bolzen, Bündelung, Bossvorrang, bewusstlos, reduzierte und deaktivierte Gewalt, Pause, Tod, kompakt und aus. Bildinhalt, Zeitpunkte, Einzug und laufende Steuerung geprüft. |
| P2, P5 | Nicht geprüft | Lückenlose Kontrolle jedes Gelenkkontakts und jeder möglichen HUD-Kombination auf beliebigen Seitenverhältnissen. |
| P3, P4 | Bestanden | Alle 224 Clips geladen, einschliesslich 30 deutscher Sprachzeilen und drei Katzenlaute. 90 konkurrierende Metallkontakte, danach acht von acht Spielerschüssen und Warnung. Stereo sowie Mono bei 9 % Pegel, sieben Raumprofile, Musikwechsel, Maschinenstille, Glas, Versandtor und beweglicher Stapel als Schallhindernisse. Der gemessene Tiefpass öffnete sich beim Scheibenbruch von rund 1,73 auf 14,09 kHz. Drei zusammen nachgeholte Schüsse behielten je 72 ms Abstand. Details in [TON.md](TON.md). |
| P3, P4 | Nicht geprüft | Menschliche Blindhörprobe, Sprachverständlichkeit und Lautsprecherlatenz. Der technische Vergleich ordnete 28 von 28 zurückgehaltenen Takes über die ersten 140 ms anhand der Energieverteilung in acht Frequenzbändern zu. |
| T1, T2 | Bestanden | 1366 × 768 und 1920 × 1080 mit Pointer Lock, Visier und zusätzlichem Linksklick. Drei gleichzeitige Finger für Laufen, Drehen und Feuern in 844 × 390, 740 × 360, 390 × 844 und 1024 × 768. Waffenrad mit Direktwahl, Abbruch und kurzem Wechsel. Waffenprüfung und Abbruch per Visier oder Schuss. Rotation, Loslassen, Abbruch und Tabwechsel bei gedrückter MP ohne nachgeholte Schüsse. Separat in allen sechs Formaten Tod bei gedrücktem Abzug, Rückkehr zum Kontrollpunkt, Tabwechsel und Fortsetzen mit Ton. |
| T3, T6 | Bestanden | Schussfolge und Mechanik bei simulierten 30, 60 und 120 FPS identisch. Zeitlupe an echten Modellposen und Audiostarts, 364 Inspektionsabbrüche, 124 Unterbrechungen vor und nach Lademarken, sechs Übergaben beim Wurf. Nach einem Wechsel 100 ms nach dem Schuss warf die Flinte bei 410 ms, das Gewehr bei 425 ms genau eine Hülse aus. Lastmessung und drei Neustarts siehe unten. |
| T4, T5 | Bestanden | 61 beschädigte Stände verworfen, blockierter Speicher mit Sitzungsrückfall, Inventar und Einstellungen wiederhergestellt. |
| T5 | Bestanden | 18 v2-Stände aus drei Routen der Fassung `07cd947` und 24 aus vier Routen der Fassung `01ebe88` in isoliertem Speicher geladen. 42 von 42 mit gleicher Kontrollpunktnummer, Zeit, Inventar und Statistik, danach je zwölf weitere Simulationstakte. |

## Lastprobe

`stress.py --gpu` versetzt das Spiel für die Messung in die laufende Rotation. Pro Lauf löst die Walze 12 genau eine Schrotladung, einen Abschuss und eine Comicfolge aus. Drei Starts mit zusammen 66 gemessenen Bildabständen je Format. Die Simulation führt hier pro Bild vier Schritte aus. Der Test misst reale Abstände zwischen Browserbildern.

| Format | Median | 95. Perzentil | Geometrien / Texturen | Aktive Einzelstimmen | JS-Speicher der drei Stichproben |
| --- | ---: | ---: | --- | --- | --- |
| Desktop 1366 × 768 | 16,7 ms | 22,7 ms | 484 / 9 | 25, 25, 25 | 84,7 / 77,2 / 83,2 MB |
| Emuliert 844 × 390 | 16,7 ms | 17,1 ms | 487 / 9 | 25, 25, 25 | 84,4 / 76,5 / 81,4 MB |

Der erste gemeinsame Test von Phase 1 ergab am Desktop 48,7 ms und im Querformat 19,3 ms im 95. Perzentil. Die langen Abstände häuften sich beim ersten Schuss mit Kontaktstreifen. Jetzt bereitet `strip.prepare` drei wiederverwendbare Kacheln in der tatsächlichen Zielgrösse vor. Die Handkamera und mehrere Blickrichtungen der Hallen werden beim Laden gezeichnet. Das erhöht die Zahl der bereits beim ersten Kampf geladenen Geometrien. Für jeden Bildpunkt reicht im Druckhaus der Abstand zur Leuchte des jeweiligen Bereichs. Die Kacheln werden in ihrer ursprünglichen Reihenfolge angezeigt, auch wenn die GPU später antwortet. Ein Wechsel des Spielstands verwirft ausstehende Bilder.

Ein separater Lauf mit zusätzlicher Zeitmessung der einzelnen Simulations- und Zeichenphasen lag bei 24,1 und 17,3 ms. Die vorangegangene Version war mit 25,8 und 17,0 ms dokumentiert. Eine weitere Vergleichsmessung dieser alten Version am selben Tag lag bei 34,7 und 17,0 ms. Die Einzelmessungen schwanken. Ein gesicherter Geschwindigkeitsgewinn gegenüber der vorigen Veröffentlichung lässt sich daraus nicht ableiten.

Jeweils fünf aktive Atmosphärenschleifen. JavaScript-Speicher wird inklusive noch nicht freigegebener Zwischenobjekte erfasst. Die Stichproben sind kein Langzeittest auf Speicherlecks. Die Messung belegt keine durchgehenden 60 FPS auf dem Desktop. 30 FPS auf einem echten mittleren Mobilgerät, mobiles Safari und die Lautsprecher eines Telefons bleiben ungeprüft.

## Reproduktion

Im Stammverzeichnis der Bibliothek. Für die Browserprüfungen werden Python 3, Playwright und lokal installiertes Chrome benötigt. Die Option `--gpu` wählt unter Windows Direct3D 11. Ohne diese Option nutzen die entsprechenden Tests SwiftShader. Die Ton- und Waffentests benötigen keine Verbindung zu externen Diensten. `altstaende.py` benötigt die beiden historischen Commits im lokalen Git-Repository. Das Skript nutzt ein temporäres Verzeichnis und einen isolierten Speicher.

~~~powershell
node fehldruck/tests/route.mjs
node fehldruck/tests/route.mjs erkunden
node fehldruck/tests/route.mjs einsatz
node fehldruck/tests/lesepause.mjs
node fehldruck/tests/umgebung.mjs
node fehldruck/tests/physik.mjs
node fehldruck/tests/fundorte.mjs
node fehldruck/tests/lieferweg.mjs
node fehldruck/tests/weapons.mjs
node fehldruck/tests/combat.mjs
node fehldruck/tests/save.mjs
python -B -X utf8 fehldruck/tests/altstaende.py
node fehldruck/tests/audio-bank.mjs
python -B -X utf8 fehldruck/tests/catalog.py
python -B -X utf8 fehldruck/tests/browser.py --gpu
python -B -X utf8 fehldruck/tests/recovery.py --gpu
python -B -X utf8 fehldruck/tests/lesepause.py --gpu
python -B -X utf8 fehldruck/tests/zeitlupe.py --gpu
python -B -X utf8 fehldruck/tests/audio.browser.py
python -B -X utf8 fehldruck/tests/panels.py --gpu
python -B -X utf8 fehldruck/tests/replay.py --gpu --route alle
python -B -X utf8 fehldruck/tests/stress.py --gpu
~~~

Für neue Aufnahmen ausserhalb des Spiels sind folgende Aufrufe vorgesehen. Für den Film benötigt `record.py` zusätzlich FFmpeg oder imageio-ffmpeg. Die Blindprobe schreibt den Schlüssel separat und schützt vorhandene Dateien.

~~~powershell
python -B -X utf8 fehldruck/tests/replay.py --gpu --route alle --shots "$env:TEMP\fehldruck-bilder"
python -B -X utf8 fehldruck/tests/panels.py --gpu --sheet "$env:TEMP\kontakt.jpg"
python -B -X utf8 fehldruck/tests/record.py --output "$env:TEMP\nachtschicht.webm"
node fehldruck/tests/audio-bank.mjs --blind "$env:TEMP\waffenprobe.wav"
~~~
