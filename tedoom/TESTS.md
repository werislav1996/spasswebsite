# TEDOOM · Prüfprotokoll

## Vier Episoden und Arena

Aus dem Stammverzeichnis des Repositories ausführen.

```sh
node --test tests/tedoom.test.cjs tests/tedoom.modes.cjs tests/tedoom.enemies.cjs tests/tedoom.world.cjs
python -B tests/tedoom.browser.py
```

Der Browsertest benötigt Playwright für Python und Chrome. Mit `TEDOOM_EXECUTABLE` lässt sich der Pfad zu Chromium wählen. Der Standardlauf umfasst den statischen HTTP-Unterpfad und einen zusätzlichen Start per Datei. Für Browser mit gesperrtem Dateizugriff führt `TEDOOM_HTTP_ONLY=1` die HTTP-Prüfungen aus. Mit `TEDOOM_SHOTS` werden Bildschirmfotos im angegebenen Verzeichnis abgelegt.

- Die Wegprüfung löst die 32 Hauptmissionen und die Route über alle 36 Karten. Start und Speicherstand werden in 180 Kombinationen aus Karte und Schwierigkeit geprüft. Die Kampfprüfungen umfassen alle vier Episodenfinale mit acht Schildkernen.
- Die Arenatests versetzen die Simulation durch 24 Wellen pro Schwierigkeitsgrad und alle drei Bosskämpfe. Sie lösen Treffer gezielt aus und prüfen Nachschub, Finisher, Punkte und Übergänge. Auf Albtraum werden Rückkehr, Mindestabstand und einmalige Wertung geprüft.
- Die Gegnertests prüfen Ausweichen, koordinierte Salven und die Todesursache für alle neun Waffen. Die Welttests prüfen Trefferpositionen und Materialien, die Obergrenzen für Spuren, zerbrechliche Objekte sowie gültige und beschädigte Spielstände.
- Der Browser prüft Sicht und Licht an einer Tür getrennt, sichtbare Einschüsse, Waffenanimationen, Raumklänge, Bossanzeigen, die interaktive Karte, beide Arenamenüs und den Fortbestand des Kampagnenspielstands. Die Tests laufen auf Desktop- und emulierten Touch-Ansichten.
- Für die 21 Gegnertypen und drei Bossformen platziert der Browsertest das Ziel in Reichweite und löst den Finisher über die Spielsteuerung im Modell aus. Er prüft vier Animationsphasen, den einmaligen Treffer, die Heilung von 63 auf 88 Lebenspunkte und die Rückkehr zur gewählten Waffe. Mit `TEDOOM_SHOTS` entstehen zusätzlich Bildfolgen für Sturm-Martin und Titan Martin.

Die folgenden Abschnitte dokumentieren frühere Versionen.

<a id="tueren-und-feuerfolge"></a>

## Türen und Feuerfolge vom 20. Dezember 2026

Ausgangsstand `64e2f68` in `werislav1996/spasswebsite`. Die drei geprüften Blobs `a2c80c81dba1`, `0ce6af2382ed` und `34fee337e06d` stimmten mit dem Auftrag überein und blieben bis zum Abgleich mit `3bda864` unverändert. Windows, Node 24.15.0, Python 3.10.11, Playwright und Chrome 159.0.8154.108 im Headless-Modus. Die beiden Diagnosen aus dem Auftrag liefen vor und nach der Änderung als separate temporäre Node-Dateien. Die dauerhaften Prüfungen stehen in [tedoom.test.cjs](../tests/tedoom.test.cjs) und [tedoom.browser.py](../tests/tedoom.browser.py).

```powershell
node --test tests/tedoom.test.cjs
$env:TEDOOM_SHOTS = Join-Path $env:TEMP 'TEDOOM-Abnahme'
python -B tests/tedoom.browser.py
```

Unter Windows verweist `python3` hier auf den Store. `python` startet den installierten Python-3-Interpreter. Die optionale Variable `TEDOOM_SHOTS` aktiviert Bildschirmfotos und den Unterordner `Bildfolgen`.

### Toxinwerk in E1M1

[Bildpaare ohne und mit Fass](pruefung/Toxinwerk.png) bei 400 × 225 Pixeln, unveränderter Zeit, ruhender Pistole und Blick von (24, 34.5) nach Westen. Nur das Testfass bei (20.5, 34.5) wechselt zwischen beiden Aufnahmen. Gezählt werden geänderte Pixel. Die Tests prüfen die Verdeckung und die relativen Veränderungen, keine festgeschriebene Pixelzahl.

| Öffnung | Lichte Höhe | Fasspixel vorher → nachher | Plasma vorher → nachher | Ted kann passieren |
| ---: | ---: | ---: | --- | --- |
| 0 % | 0,000 | 0 → 0 | stoppt → stoppt | nein |
| 25 % | 0,650 | 0 → 602 | stoppt → stoppt | nein |
| 40 % | 1,040 | 0 → 1’740 | stoppt → trifft | nein |
| 60 % | 1,560 | 0 → 1’740 | stoppt → trifft | nein |
| 84 % | 2,184 | 0 → 1’740 | stoppt → trifft | nein |
| 85 % | 2,210 | 1’740 → 1’740 | trifft → trifft | ja |
| 100 % | 2,600 | 1’740 → 1’740 | trifft → trifft | ja |

Die Zielerfassung wechselte vorher bei 85 %. Jetzt erreicht der dünne, abwärts gerichtete Strahl zur Fassmitte bereits bei 25 % die Eintrittskante auf Höhe 0,591. Die horizontale Plasmakugel benötigt mit ihrer Oberkante 0,78 + 0,10 = 0,88. Auch der reguläre Plasma-Napf mit Zielhilfe bleibt bei 25 % hängen. Die sichtbaren Beine allein genügen im Gegnertest weder für die Pistole noch für einen Treffer durch das Türblatt.

**Bestanden (M1–M3, P1–P3).** Geprüft wurden Gegenrichtung, schräge Bahnen, seitliche Streifschüsse, versenkte und hintereinanderliegende Türblätter, laufende Öffnung, Boden und Decke, Zielhilfe, Gegenschüsse und Explosionen. In E1M6 blockiert die Ecke zwischen Stromtor und Wand in beiden Richtungen. In E1M2 schützen Ted und ein lebender Gegner das Zeitschott vor dem Schliessen. Ein Geschoss im Schott kann abgefangen werden. Schlüssel, Schalter und Finisher bleiben hinter der gesperrten Tür ausser Reichweite. Im Browser wurden auch Gegner, Gegenstand, Plasma und zwei getrennt sichtbare Streifen eines Sprites verglichen.

### Sechs Sekunden Dauerfeuer

| Waffe | Vorher bei 20 / 30 / 45 / 60 / 90 / 120 / 144 Hz | Nachher bei jeder Rate |
| --- | --- | ---: |
| Pfotenhieb | 12 / 12 / 13 / 13 / 13 / 13 / 13 | 13 |
| Maus-Pistole | durchgehend 20 | 20 |
| Futterflinte | durchgehend 7 | 7 |
| Dosenwerfer | durchgehend 6 | 6 |
| Maus-Gatling | 60 / 60 / 54 / 60 / 60 / 60 / 58 | 60 |
| Plasma-Napf | 30 / 36 / 34 / 36 / 36 / 36 / 36 | 38 |
| BFG | durchgehend 3 | 3 |
| Nassfutter-Säge | 40 / 45 / 45 / 45 / 50 / 48 / 48 | 50 |
| Super-Futterflinte | durchgehend 4 | 4 |

**Bestanden (A4, A5, M1, P3, P4).** Die 63 festen Kombinationen liefen im Modell und in Chrome. Zwei weitere Folgen pro Waffe wechselten die Zeitschritte im Modell, eine enthielt 180-ms-Bilder. Gezählt wird Spielzeit mit der bestehenden Grenze von 50 ms pro Bild. Auch bei 30 Sekunden Unterbrechung gibt es keine nachgeholte Salve. Geprüft wurden Abgabezeit, Ereignisse, Munitionsverbrauch, Kontakt und Schaden der Säge, Loslassen, Wechsel, Pause, leerer Vorrat, Finisher und Laden. Die BFG begann vier Ladungen, verbrauchte 160 Zellen und feuerte drei Geschosse nach je 0,60 s Ladezeit ab.

Die [Doppelflinte](pruefung/Doppelflinte.png) klappt auf, wirft beide Hülsen aus, nimmt zwei Patronen auf und schliesst. Web Audio setzte die Marken bei 0,25 / 0,43 / 0,51 / 0,83 / 0,97 / 1,19 s. Die einfache Flinte pumpt bei 0,32 und 0,52 s. Nach Wechsel blieben keine geplanten Ladegeräusche, nach Pause keine aktiven Stimmen. Der Werfer startete einmal. Plasmapuls und Geschossstart fielen zusammen, Licht und Einschlagklang kamen mit der Kollision. Die Anzeige der Schussbereitschaft wurde für alle Plätze mit reduzierter Bewegung geprüft.

### Gefechte und Leistung

**Bestanden (M1–M3, T3).** Für die beiden reproduzierbaren Kämpfe versetzt der Browsertest reguläre Gegner in E1M1. Die Simulation übernimmt Bewegungen, Gegnerverhalten und Schaden. Im [Türkampf](pruefung/Tuerkampf.png) öffnete Ted das Tor, feuerte, wich seitwärts aus und besiegte zwei Gegner mit zehn Schüssen und neun Treffern. Der erste Treffer fiel bei 72,3 % Öffnung. In der [Gangwelle](pruefung/Gangwelle.png) besiegte Ted sechs Gegner mit 29 Schüssen und 24 Treffern. Bis zu sechs gegnerische Geschosse flogen gleichzeitig. Ted behielt 91 Leben.

Im Höllenhof E3M7 liefen je drei Messungen pro Fassung am gleichen Kartenpunkt mit 37 aktivierten Gegnern, bis zu zehn Geschossen und 512 × 288 Pixeln. `combat_cost` misst Modell und Canvas bei 1/60 s pro Schritt, nach 30 Aufwärmbildern jeweils 120 Bilder. Der Median der drei Laufmediane lag vorher und nachher bei **4,4 ms**. Der Median der 95. Perzentile stieg von **7,1 auf 7,5 ms**. In 150 Schritten fielen 15 bzw. 16 Schüsse. DOM, Ton und Bildschirmdarstellung fehlen in dieser Teilmessung. Separate Live-Stichproben über 120 Browserbilder bei 1366 × 768 ergaben vorher 30,64 und nachher 42,76 sowie 43,27 Bilder/s. Die Taktung schwankt mit der Systemlast und belegt für sich allein keinen Geschwindigkeitsgewinn.

**Bestanden (A1, A4–A9, M4–M8, T1, T2, T4–T8).** Beide Suiten liefen durch. Die Modellprüfung umfasst 135 Karten- und Schwierigkeitskombinationen, beide Kampagnenwege, alle drei persönlichen Endgegner und v4-Import. Chrome prüfte unter anderem Katalog und Rückweg, alle 27 Starts, Maus und Tastatur, gleichzeitiges Laufen und Feuern, beide Flinten, Automap, Pause, Vollbild, Speicherplätze und die drei Migrationen nach `tedoom.checkpoint.v5`. Der Desktop-Test deckt auch diagonales Laufen mit Feuer im Hochformat bei 768 × 1024 ab. Die emulierten Touchansichten massen 390 × 844 und 844 × 390. Der Start als lokale Datei und unter `/spiele/` gelang.

**Nicht geprüft.** Physische Touchgeräte, Hörprobe über Lautsprecher, weitere Browser, vollständige menschliche Kampagnenläufe und öffentliche Bereitstellung.

---

## Kampagnenerweiterung vom 17. Dezember 2026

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
