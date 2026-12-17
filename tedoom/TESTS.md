# TEDOOM · Prüfprotokoll der Kampagnenerweiterung

Stand 17. Dezember 2026, lokaler Arbeitsstand in [spasswebsite](../tedoom.html), Katalog-ID `tedoom`. Getestet unter Windows mit Node.js 24.15.0, Python 3.10, Playwright und Chrome 159.0.8154.60 im Headless-Modus. Tastatur, Maus und emulierte Touch-Eingaben. Browserprofile und Speicherdaten waren für die Tests isoliert.

**Alle 27 Karten wurden automatisch geprüft. Keine Karte wurde von einem Menschen vollständig durchgespielt.** Die getestete Weglogik deckt beide Routen und alle Ausgänge ab. Sie belegt weder eine bestimmte Spieldauer noch die Überlebenschancen eines Spielers. Die angestrebten 6 bis 15 Minuten pro regulärer Mission und mehrere Stunden Gesamtspielzeit bleiben Ziele für einen Spieltest.

## Wiederholen

Im Stammverzeichnis des Repositories ausführen. Für den Browsertest müssen Playwright für Python und Chrome vorhanden sein.

```powershell
node tests/tedoom.test.cjs
python tests/tedoom.browser.py
```

Für Bildschirmfotos kann vor dem zweiten Befehl `$env:TEDOOM_SHOTS` auf einen Ausgabeordner gesetzt werden. Der Test betreibt nur für seine Laufzeit einen lokalen HTTP-Server unter dem Pfad `/spiele/` und prüft zusätzlich den Dateistart. [Anleitung und Kartentabelle](README.md) beschreiben die Kampagne.

### Was der Modelltest nachweist

- [tedoom.test.cjs](../tests/tedoom.test.cjs) erzeugt je 27 Karten auf fünf Stufen. Alle 135 Kombinationen prüfen begehbare Startpositionen, Gegner, Gegenstände, Verstärkung, Schalter, Portale, Statistik und Speichern mit anschliessendem Laden. Die 27 Grundrisse haben unterschiedliche Wandgitter.
- Auf Normal beginnt der Wegtest bei E1M1. Mit Pistol Start nimmt er die 24 normalen Ausgänge, mit Übernahme der Ausrüstung besucht er auch alle drei Geheimmissionen. Beide Wege enden bei E3M8. Es gibt elf benannte Zwischenbosse, drei Episodenfinale und drei frühere Bossbegegnungen auf den alten Karten.
- Die Breitensuche verwendet Kollision und Stufenhöhe der Simulation. Der Test setzt Ted an nachweislich erreichbare Aktionspunkte, löst dort die Spielaktionen aus und berechnet die Reichweite mit dem geänderten Schlüssel-, Schalter- und Türzustand neu. Türbewegungen werden bis zur Öffnung vorgezogen. Eine getrennte Probe prüft das Schliessen und die Blockiersicherung des Zeitschotts. Die Prüfung der Rückwege berücksichtigt auch die umgekehrte Laufrichtung.
- Der normale Ausgang muss vor dem ersten Ziel gesperrt und am Schluss ohne Geheimnis erreichbar sein. Auf der zweiten Route werden alle 81 Verstecke geöffnet. Für bewegliche Sektoren werden zwölf Zeitpunkte geprüft. In E2M7 und E3M5 wird zusätzlich auf jeder der elf Galerien der Ausstieg nach einer tatsächlichen Aufzugfahrt im Modell geprüft. Die Teleporter werden ausgelöst und die Rücksprünge E1M9 → E1M4, E2M9 → E2M6 und E3M9 → E3M6 geprüft.
- Bossaktivierung, Phasen, Kerne, Schutz, Erschöpfung und Finisher laufen über Modellfunktionen. Für die Wegprüfung wird Schaden gezielt zugefügt. Gegner blockieren die Breitensuche nicht. Dadurch bleiben Munition, Ausweichen und der Zeitdruck unter Beschuss separat zu beurteilen.
- Weitere Fälle prüfen die Zweischusskosten und Sperrzeit der Super-Futterflinte, die Säge ohne Treibstoff, BFG-Aufladung, Berserker, Zielwechsel, Wiederbelebung, Beschwörungsgrenzen, den Notstopp in E2M2 und ungültige Speicherdaten. Jede Karte läuft anschliessend fünf simulierte Sekunden mit Bewegung und Feuer. Der laufende Zustand einschliesslich Geschossen wird erneut geladen und verglichen.
- [tedoom-v4.json.gz](../tests/tedoom-v4.json.gz) enthält drei mit dem früheren Spielmodell im Browser erzeugte Kontrollpunkte nach der Kartenaufnahme. Es sind Testdaten. Der Test lädt diese Dateien und zusätzlich auf «Entspannt» umgestellte Kopien. Das Browserprofil prüft auch die frühere Hülle, alte Bestzeiten und erhaltene v4-Daten.

### Umfang des Browsertests

[tedoom.browser.py](../tests/tedoom.browser.py) öffnet das Spiel über den Katalog und per URL. Die ersten Schritte laufen mit echten Browserereignissen. Zum Prüfen aller Szenen startet der Test die Karten gezielt über `TEDOOM_API.begin`. Für den Waffenvergleich setzt er Ted auf die beiden Flinten und feuert per Tastatur. Für die Abschlussseite und den Tod setzt er die jeweiligen Zustände gezielt. Der Modelltest prüft die entsprechenden Siegbedingungen unabhängig davon.

Die Sichtprüfung umfasste Startmenü, Automap, Spielansichten, HUD, beide Touchformate, die Flintenphasen mit Auswurf und Einlegen, das Missionsende sowie eine im Browser gerenderte Übersicht der persönlichen Gegner und Bossformen. Die Übersicht half, eine überzählige alte Waffe an Schrotflinten-Martin zu entdecken. Die korrigierte Pose und die drei unterschiedlichen Bossaufbauten wurden nochmals betrachtet.

## Leistung

Lokaler Dateistart in Chrome, 1366 × 768, gleicher Rechner und stehender Spieler. Gemessen wurde die Zeit vom Navigationsbeginn bis zum bereiten Titelmenü. Anschliessend folgten Kartenstart, 350 ms Wartezeit und 120 Browser-Bildzeitpunkte. Die Bildrate entspricht 119 Intervallen zwischen erstem und letztem Zeitstempel. Bei den Werten handelt es sich um die Taktung von `requestAnimationFrame`. Sie misst keine Eingabelatenz.

| Ursprünglicher Spielort | Menü vorher | Menü nachher | Bilder/s vorher | Bilder/s nachher |
| --- | ---: | ---: | ---: | ---: |
| Hangar 01 | 686 ms | 735 ms | 60,00 | 60,00 |
| Nassfutterwerk | 345 ms | 383 ms | 60,00 | 60,00 |
| Kathedrale der Dosen | 331 ms | 348 ms | 60,00 | 59,01 |

Die Tabelle zeigt den Median aus drei Durchläufen je Fassung mit wechselnder Reihenfolge. Der Hangar war der erste Start je Browserprofil. Die beiden weiteren Navigationen nutzten dasselbe Profil. Einzelläufe schwankten erheblich. Beim ersten Vergleich vor dem Umbau lagen die Werte bei 1924/452/428 ms und 60,00/56,22/60,00 Bildern/s. Nach dem Umbau wurden in einem einzelnen Durchlauf 3100/738/701 ms und 60,00/52,50/52,50 Bilder/s gemessen. Deshalb folgte der wiederholte Vergleich. Die Unterschiede lassen sich nicht vollständig der Änderung zuschreiben.

Für den Vergleich braucht es eine separate Kopie der alten, eigenständigen HTML-Datei. [tedoom.benchmark.py](../tests/tedoom.benchmark.py) enthält die Messfolge. Aufruf mit `python tests/tedoom.benchmark.py PFAD_ZUR_ALTEN_DATEI`. Die Vergleichswerte stammen aus der Arbeitsfassung des Messskripts. Die alte Datei wird nicht nochmals ins Repository kopiert.


### Höllenhof unter Last

Der Browser setzt Ted in E3M7 zur roten Karte, aktiviert alle dort vorhandenen Gegner und gibt ihm für die Probe Schutz und Plasma-Dauerfeuer. Über 120 Bildzeitpunkte wurden zunächst 21,51 Bilder/s und bis zu neun gleichzeitige Geschosse bei 37 Gegnerobjekten einschliesslich Verstärkung gemessen. Nach dem Umbau der Wegsuche und der Kollisionsprüfungen waren es 19,83 Bilder/s. Ein Geschwindigkeitsgewinn war in diesen Läufen nicht messbar.

Eine zusätzliche Stichprobe ergab im Hangar 56,67 Bilder/s mit der alten Fassung und 50,28 mit der Erweiterung. In E3M7 ergab sie 46,36 am Start und 14,97 beim Schiessen im Hof. Diese Stichprobe lief teilweise parallel zu einer weiteren Browserprüfung. Die Streuung und der Lastfall begrenzen die Übertragbarkeit der Mediane aus der Tabelle. Für den Höllenhof gibt es keine entsprechende v4-Karte.

Die anschliessend ergänzte Anpassung greift bei mindestens zehn aktiven Gegnern oder sechs Projektilen und durchschnittlich mehr als 31 ms pro Simulationsschritt über mindestens 0,85 Sekunden. Sie reduziert die interne Breite der Welt von maximal 512 auf 320 Pixel. Das HUD bleibt bei 320 × 32. Die Simulation verwendet weiterhin dieselben Bewegungs- und Waffenwerte.

Im letzten Belastungslauf wurden 26,74 Bilder/s und maximal neun gleichzeitige Geschosse bei 37 Gegnerobjekten gemessen. Die Welt war am Ende dieses Laufs 512 Pixel breit. Der Messwert allein belegt keinen Gewinn durch die Umschaltung. Ein separater Test mit kontrollierten Zeitschritten im Browser prüft normale Breite, Verringerung unter anhaltender Last, Stabilität in kurzen Feuerpausen, Erholung und Kartenwechsel. Die sechs gemessenen Breiten waren 512, 320, 320, 512, 320 und 512 Pixel. Eine durchgehend hohe Bildrate in grossen Kämpfen ist nicht belegt.

## Prüfliste

Die Nummern entsprechen der [Qualitätskontrolle](../QUALITY_CHECKLIST.md). Ein Ergebnis bezieht sich jeweils auf den beschriebenen Teilschritt.

| Nr. | Ergebnis | Aktion und Beobachtung |
| --- | --- | --- |
| A1 | Bestanden | Kataloglink, neuer Start, Neuladen, Dateistart und Fortsetzen im Browser. |
| A2 | Bestanden | Episoden, Schwierigkeit, Start, Steuerung, Arsenal, Missionsbuch, Einstellungen, Speichern, Laden und Pause geöffnet und bedient. |
| A2 | Nicht geprüft | Jede mögliche Reihenfolge von Maus-, Touch- und Tastaturnavigation durch die Dialoge. Fokusprobleme in Sonderfällen bleiben möglich. |
| A3 | Bestanden | Einstieg mit Geschichte, aktueller Karte und offenen Aufgaben im Bild. Erledigte Ziele verschwinden im Modell. |
| A3 | Nicht geprüft | Verständlichkeit für eine unvorbereitete Person. |
| A4, A5 | Bestanden | Gehen, Linksklick, Dauerschuss, Waffenwechsel, künstlicher Fokusverlust und Fortsetzen. Spielzeit stand in der Pause still, die Laufbewegung endete. |
| A6 | Bestanden | Erzwungene Abschluss- und Todessituation im Browser, anschliessend Folgekarte, Kontrollpunkt und Menü. Beide Endrouten im Modell. |
| A6 | Nicht geprüft | Vollständige Folge aus natürlichem Sieg, Tod und Neustart in einem menschlichen Durchlauf. |
| A7 | Bestanden | Projektlink im Katalog geöffnet und über «Zur Website» zurückgekehrt. |
| A7 | Nicht zutreffend | Filter, Favoriten und Verlauf wurden für diesen Auftrag nicht verändert. |
| A8 | Bestanden | Browser überwacht unbehandelte Seitenfehler und HTTP-Fehlerantworten des Spiels. Keine in den abgeschlossenen Läufen. Beim schnellen Verlassen des Katalogs protokollierte der lokale Testserver vereinzelt abgebrochene Verbindungen. Die Katalogprobe überspringt fremde Vorschaubilder. |
| A9 | Bestanden | Eingrenzung auf TEDOOM, zugehörige Tests und Dokumentation. Den vorhandenen übrigen Arbeitsstand belassen. |
| M1 | Bestanden | Alte und neue Einstiegssicht verglichen, Gehen und Feuern in der neuen Fassung geprüft. Bewegungsformel, Waffensitz und HUD-Raster beibehalten. |
| M1–M3 | Nicht geprüft | Vergleich des Steuergefühls durch Spieler, Ausweichraum und Fairness aller Begegnungen. Schwierigkeitskurve, Pistol-Start-Balance und Ressourcenbedarf bleiben offen. |
| M2, M3 | Bestanden | Gegnerbelegungen auf fünf Stufen, Warnposen, zeitlich begrenzte Zielwechsel, unterbrochener Fluch und begrenzte Beschwörungen geprüft. |
| M4, M5 | Bestanden | Beide beschriebenen Modellrouten, Riegel, Platten, Geheimtüren, Teleporter, Aufzüge und Rückwege. |
| M4, M5 | Nicht geprüft | Beliebige Reihenfolgen, jede mögliche Bewegung und jeder Zeitpunkt unter Feinddruck. Der Wegtest abstrahiert Wartezeiten und Schaden. |
| M6 | Bestanden | Aktivierung, zwei Phasenwechsel, Schutz durch Kerne, Finisher und Ausgang in den sechs Bossbegegnungen im Modell. |
| M6 | Nicht geprüft | Alle Bosse vom ersten Projektil bis zur Wiederholung durchgespielt. Die Probe verwendet gezielten Schaden. |
| M7 | Bestanden | Zustand am Start, bei aktiven Geschossen und vor dem Ausgang verglichen. Wiederherstellung nach simuliertem Tod und Übernahme von v4 geprüft. |
| M7 | Nicht geprüft | Natürlicher Tod direkt vor und hinter jeder Speicherstelle. |
| M8 | Bestanden | Zu früher Abschluss abgelehnt, reguläre und geheime Ausgänge akzeptiert, E1M9 im Browser nach dem Wechsel sichtbar und nach Neuladen fortsetzbar. |
| M9 | Nicht geprüft | Vollständige Nutzung jeder Kombination aus Modus, Schwierigkeit und Kartenwahl bis zum Kampagnenende. |
| M10 | Nicht zutreffend | Einzelspiel. |
| P1, P2 | Bestanden | Menü, Ego-Kamera, Teds Gesicht, HUD, Waffenbilder und Gegnerübersicht einschliesslich Warn- und Niederlagenposen stichprobenweise angesehen. |
| P2 | Nicht geprüft | Alle Zeichnungen und Blickrichtungen in Bewegung. Die Ergänzungen nutzen gemeinsame Grundposen und teilweise Spiegelung. |
| P3, P4 | Bestanden | Sichtbare Rückmeldungen und Waffenphasen, Musik auf null, Effektlautstärke geändert, Werte nach Neustart abgerufen. |
| P3, P4 | Nicht geprüft | Hörvergleich von Lautheit, Timing, Ortung und Musikübergängen an Lautsprechern oder Kopfhörern. |
| P5, T1 | Bestanden | Chrome mit 1366 × 768, 1280 × 720 und 1024 × 768 sowie emuliert mit 390 × 844 und 844 × 390. Fenstergrösse gewechselt und Vollbild betreten und verlassen. |
| P5, T1 | Nicht geprüft | Physische Mobilgeräte, weitere Browser, alle Textlängen und alle Einstellungen für reduzierte Bewegung. |
| T2 | Bestanden | Tastatur, Maus und zwei gleichzeitig aktive emulierte Touchpunkte für Laufen und Feuern. |
| T2 | Nicht geprüft | Ergonomie auf Touchglas und Abbruch jeder möglichen Gestenkombination. |
| T2 | Nicht zutreffend | Das Spiel bietet keine Gamepad-Steuerung. |
| T3 | Bestanden | Vergleich der drei alten Starts und separater Belastungslauf im Höllenhof. Messwerte und Grenzen siehe Leistungsabschnitt. |
| T3 | Nicht geprüft | Eingabeverzögerung, Langzeit-Speicherverlauf und schlechtester Fall auf echten Mobilgeräten. |
| T4, T5 | Bestanden | Drei manuelle Plätze geschrieben, einen davon nach Neuladen geöffnet, F6/F9, automatischer Wechsel, Archiv, Freischaltung, ungültige Daten und simulierte Quotenüberschreitung. Ein fehlerhafter Schnellstand veränderte das laufende Spiel nicht. |
| T5 | Nicht geprüft | Komplett gesperrter Lesezugriff eines Browsers im Privatmodus. |
| T6 | Bestanden | Wiederholter Start aller Karten in einer Seite, danach Waffenwechsel, Schusskosten und Kartenwechsel geprüft. |
| T6 | Nicht geprüft | Kein Langzeitprofil aller Timer, Audiostimmen und Listener. |
| T7, T8 | Bestanden | Lokaler Projektpfad und Direktstart, Modell- und Browsersuite. Keine gemeinsam genutzte Laufzeitdatei geändert. |
| T7 | Nicht geprüft | Öffentliche Bereitstellung auf GitHub Pages. Es wurde nichts veröffentlicht. |
| D1–D4 | Bestanden | Katalog, Profil, Speicheranker, Figuren, Gestaltung, Material, Anleitung, Prüfgrenzen und geänderte Dateien abgeglichen. |

## Korrekturen aus den Tests

- Der leere Speicher konnte irrtümlich auf die erste Karte ohne Altindex zeigen. Der Import verlangt jetzt einen ganzzahligen Altindex. Die Browserprüfung startet bei E1M1.
- Die Tastenkombination 3/3 setzte im ersten Test beide Flinten voraus, obwohl Pistol Start nur die Super-Futterflinte eingesammelt hatte. Der Nachtest sammelt beide ein und wechselt per Tastatur. Mit ausschliesslich der Doppelflinte wählt 3 diese direkt.
- Die fünfsekündige Probe fand in E1M3 ein nicht serialisierbares, leeres Projektilziel. Jetzt steht dort explizit `null`. Der Vergleich mit dem neu geladenen Zustand gelang auf allen Karten.
- Der Modelltest vergleicht gespeicherte und geladene Zustände auf allen fünf Stufen. Bei übernommenen leichten v4-Ständen bleiben Inventar und eingesammelte Objekte erhalten, die noch vorhandenen Vorräte erhalten die neuen Mengen.
