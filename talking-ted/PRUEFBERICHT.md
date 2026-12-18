# TALKING TED · Umsetzungs- und Prüfbericht

**17. Dezember 2026** · Lokale Arbeitskopie von `spasswebsite` · [Spiel](index.html) · [Anleitung](README.md) · [Vorschau auf dem Smartphone](previews/telefon-390.jpg) · [Offline-Spiel](../talking-ted.zip)

## Update vom 18. Dezember 2026 · Zweiter Tipp beim Nachsprechen

Vor der Änderung verwarf ein zweiter Tipp im Sessel bereits aufgenommene Sprache. Beim Nachstellen über HTTP und aus der entpackten ZIP blieb der Ausgang stumm. Jetzt beendet das Dreieck die Aufnahme und spielt den bisherigen Satz einmal ab. Ein Tipp auf das Quadrat stoppt das Echo und unterdrückt den spontanen Nachsatz. Die automatische Sprechpause, der Telefonmodus und der separate Mikrofontest bleiben erhalten.

Der Browserlauf mit Chrome 159.0.8154.108 unter Windows prüfte den manuellen und automatischen Weg über HTTP mit Maus und emulierter Touch-Eingabe sowie in der entpackten ZIP bei gesperrtem Netzwerk. Nach dem zweiten Tipp wurde am Sprachkanal hinter dem Lautstärkeregler ein Audiosignal gemessen. Die Eingabespur war bereits beendet. Beim Stoppen blieb es bei einer Wiedergabe. Auch Telefonantwort, Unterbrechen der Aufnahme, verspätete Freigabe und Mikrofontest wurden geprüft. Die isolierten Audiotests für HTTP und Dateistart sowie die neun Node-Tests für Ball und Verhalten bestanden.

Der Test nutzte eine WAV-Datei als virtuelles Mikrofon. Physische Mikrofone, Lautsprecher und ein echtes Android-Gerät wurden nicht geprüft. Die Änderung liegt lokal vor. Es gab keinen Push und kein Deployment.

## Update vom 17. Dezember 2026 · Mikrofon, Ton und Bedienung

**Freigabe.** Der Fehler liess sich in Chrome mit einem simulierten Fokusverlust während der noch offenen Browseranfrage nachstellen. Früher folgte unmittelbar auf die Anfrage «Aus» und die gerade freigegebene Spur war bereits beendet. Beim selben Ablauf bleibt sie jetzt aktiv. Ein echter Abbruch verwirft auch verspätete Freigaben. Der Pegelbalken zeigt das Eingangssignal. Unter [Einstellungen](previews/mikrofontest.jpg) zeichnet «Test starten» lokal drei Sekunden auf und spielt sie einmal ab. Die Mikrofonspur endet vor der Wiedergabe.

**Ton.** Alle 27 MP3s wurden auf Pegel und Frequenzverteilung untersucht. Sechs lokale Kopien wurden gefiltert. Beim Schnurren sank die gemessene Energie oberhalb von 4 kHz im Vergleich zur alten Datei um rund 51 dB, beim Wasser um rund 20 dB. Gemessen wurde die Änderung der absoluten Energie in diesem Frequenzband mit Hann-Fenstern von 20 ms bei 24 kHz. Die Gesamtpegel sanken um rund 2 bzw. 3,6 dB. Das ist keine Messung der subjektiven Lautheit. Es gibt keine ständige Rauschschleife für Zimmer und Nacht mehr. Die 250 E2-WAVs blieben unverändert.

**Bedienung.** Telefon, Mikrofon, JA, NEIN, Sprechblase und Menü bilden die neue Leiste. Die Sprechblase wählt auch im Gespräch einen Spruch mit Wiederholungsschutz. Bei sitzendem Ted erscheinen Untertitel oberhalb der Gegenstände. Näpfe, Fischpackung, Karotte, Ball, Lampe, Kissen, Spatz, Fliege sowie Fenster und Balkontür sind unmittelbar bedienbar. Die drei Punkte öffnen weitere Aktionen und erlauben während der Balljagd einen Materialwechsel.

**Prüfung des Updates.** Chrome 159, Windows, Playwright. Die sieben unten aufgeführten Bildschirmgrössen wurden erneut mit 14 direkt angetippten Zielen pro Grösse, Zufallssprüchen und einem Telefonat geprüft. Ein virtueller WAV-Eingang durchlief die Desktop- und mobile Ansicht. Der Fokus kehrte dabei einmal vor und einmal nach Erteilung der Freigabe zurück. Geprüft wurden Echo, Pegelanzeige, genau eine Telefonantwort, Mikrofontest, Abbruch und beendete Spuren. Die isolierten Audiotests über HTTP und lokalen Dateistart prüften auch ein leises Eingangssignal, ausbleibenden Pegel, Ablehnung, fehlende und belegte Geräte sowie 80 zusätzliche Zufallsziehungen. Unter HTTP wurden alle 250 Sprachdateien dekodiert. Sechs Balltests bestanden. Die entpackte ZIP lief mit gesperrtem Netzwerk und der Browserdownload entsprach der lokalen Datei. Beim abschliessenden Lauf protokollierte der lokale Testserver einen abgebrochenen Transfer. Der Browser meldete keine fehlgeschlagenen HTTP-Statuscodes, Konsolen- oder Skriptfehler.

Beim 60-Sekunden-Lauf in 1366 × 768 vor der letzten Untertitelverschiebung wurden 3601 Frames, rund 60 FPS und 17,8 ms im 95. Perzentil gemessen. Maximal eine Sprachwiedergabe, acht Audioobjekte und 26 Audiopuffer waren gleichzeitig aktiv. Die mobile Ansicht verwendet emulierte Touch-Eingaben. Ein reales Mobilgerät, ein physisches Mikrofon, der native Berechtigungsdialog und die akustische Wirkung im Raum wurden nicht geprüft. Kein Push oder Deployment.

## Ergebnis

Der Katalog führt das neue Spiel unter der ID `talking-ted` in «Strategie & Simulation». Ein Klick führt ohne Startdialog ins Wohnzimmer. Ted reagiert auf Berührungen, nimmt das Telefon ab, nickt, schüttelt den Kopf und hört auf Wunsch mit dem Mikrofon zu. Für die Antwortauswahl, die 250 festen E2-Sprüche und die vorab berechneten Mundbewegungen ist kein Sprachdienst nötig.

Der Kater hat ein mehrschichtiges 2,5D-Modell mit beweglichen Ohren, Blick, Lidern, Wangen, Schnauze, Pfoten und Schweif. Er sitzt und liegt in mehreren Haltungen, wechselt zum Boden und ans Fenster, zieht sich vom Kraulen zurück und entwickelt eigene Beschäftigungen. Zu den spielbaren Szenen gehören Nass- und Trockenfutter, Wasser, Karotte, Vogel, Balkon, Fliege mit Netz, Ball mit drei Materialien, Schlaf und der nächtliche Weg über die Bettdecke. Der Nebenraum, die Sofarolle und das seltene Lüften sind Teil des selbständigen Verhaltens. Ein Foto erzählt die Ellbogengeschichte.

Die [Bilddokumentation](BILDER.md) enthält die vollständigen Eingaben für Imagegen und die Pfade der Motive. Grundlage waren das Studioporträt sowie `judge`, `tilt` und `director`. Dass die drei im Raum verwendeten Bilder `boss`, `tilt` und `director` den jeweiligen eingebetteten Weihnachtsoriginalen byteweise entsprechen, wurde separat geprüft. Die Figur und das Katalogcover sind daraus entwickelte Illustrationen. Es wurden keine weiteren Fotos aus dem separaten CATGPT-Projekt eingebunden.

### Stimme und Datenschutz

Die 250 Texte stimmen mit dem gelieferten `sprueche.json` überein. Alle 20 gelieferten WAV-Dateien sind bytegleich erhalten. Aus **241 lokalen Synthesen einschliesslich elf Alternativen** wurden 230 zusätzliche WAVs mit Qwen3-TTS-12Hz-0.6B-Base und der geprüften deutschen Referenz E2 übernommen. Alle 250 WAVs haben unterschiedliche SHA-256-Werte. Zusammen umfassen sie 646,56 Sekunden. Die [Einzelprüfung](credits/Sprachpruefung.csv) erfasst unter anderem Pegel, Wortlaut, Sprechpausen und Stimmvergleich. [AUDIO.md](AUDIO.md) enthält Modellwahl, Testverfahren, Lizenzen und technische Abwägung für PC und Android.

Die freie Wiederholung verwendet den lokalen Aufnahme- und Wiedergabemodus in der Stimme der spielenden Person. Während des Telefonats erkennt die Software Pausen und wählt eine spielerische Reaktion. Das Spiel lädt keine Sprachmodelle, verwendet keinen Cloud-Erkennungsdienst und schreibt keine Mikrofonaufnahmen in den Browser-Speicher. Zeitpunkte und Kennungen bereits gespielter Sprüche sowie die Einstellungen bleiben lokal erhalten. Mit gesperrtem Speicher gilt die Auswahl nur für die laufende Sitzung.

## Prüfungen der ersten Fassung vor dem Update

Windows mit installiertem Google Chrome 159.0.8154.60, automatisiert mit Playwright. Der lokale HTTP-Test verwendete den Unterpfad `/spasswebsite/`. Die Mobil- und Tabletansichten liefen mit emulierter Touch-Eingabe und angepasster Pixeldichte. Die nachfolgenden Nummern beziehen sich auf die [Checkliste](../QUALITY_CHECKLIST.md).

| Prüfbereich | Status | Beobachtung |
| --- | --- | --- |
| A1–A5, A7–A8, P5, T1–T2, T7 · Einstieg und Bedienung | Bestanden | Desktop 1920 × 1080 und 1366 × 768, Hochformat 360 × 800, 390 × 844 und 412 × 915, Querformat 844 × 390, Tablet 768 × 1024. Bei allen sieben Grössen stimmten Bildschirmgrenzen und Tastenflächen. JA, NEIN, Abheben, Auflegen, sofortiger Neuanruf und Rückkehr zum Sessel liefen ohne erfasste Skript- oder Konsolenfehler. Zusätzlich Vollbild, Wechsel von Hoch- zu Querformat, Fokusverlust, Einstellungen und Rückkehr in die Übersicht getestet. |
| A4, P3–P4, T6 · Sprache und Mikrofon | Bestanden | Je zwei Durchgänge kurzer und langer Antworten per Tastatur und Taste. 120 direkt aufeinanderfolgende Antworten über die Spielsteuerung ergaben nur einen aktiven Sprachkanal. Alle 250 WAVs in Chrome dekodiert, Mundspuren, Stille, Textausfallpfad, Abbruch und verweigerte Freigabe geprüft. Mit Chromes virtuellem WAV-Eingang folgten auf einen Satz genau eine Echo-Wiedergabe und im Telefonmodus genau eine Pausenreaktion. Tracks waren nach Echo, Auflegen und Öffnen der Einstellungen beendet. |
| M1, M9, P1–P3 · Figur und Spielhandlungen | Bestanden | Kopf, beide Ohren, Nase, Wange, Kinn, Bauch, beide Vorderpfoten und Schwanz über die aktuellen Trefferflächen angeklickt. Kraulen, Rückzug, beide Futtersorten, Trinken, Karotte, Vogel, Balkon, Schlafen, Nacht, Fliege und Ball ausgelöst. Hilfe am Netz und Selbstbefreiung geprüft. Die automatisierte Szenenprüfung wählt Aktionen per UI und springt für einzelne Bilder gezielt innerhalb der Spieluhr vor. Seltene Ereignisse wurden zusätzlich direkt aufgerufen. |
| M9, T8 · Ball | Bestanden | Sechs Node-Tests mit Ziehen, Werfen, Materialwechsel, Wand, Sessel, Kissen, Sofa, Karton, Loslassen, Rückkehr, Drehung und Neustart. Zusätzlich ein gezogener Wurf über die echte Spielfläche im Browser. |
| A7, A9, T4–T5, T8 · Integration | Bestanden | Der Katalogtest bestand zuletzt mit 57 Karten, Suche, Filtern, Favoriten, Verlauf und zwölf Layout-/Farbkombinationen. Weitere Stichproben umfassten TED INVADERS, TED ’EM UP und die beiden Jagdmodi. Der Testserver meldete bei Navigation einen abgebrochenen Transfer. Der Browser meldete dabei keinen HTTP- oder Skriptfehler. Einstellungen über Neuladen geprüft. Für defekte und gesperrte Speicherung gab es ergänzende isolierte UI-Tests. |
| T3, T6 · Dauer und Bildrate | Bestanden | 180 Sekunden bei 1366 × 768 mit wechselnden Aktivitäten. 10 772 gemessene Browserframes, durchschnittlich 59,84 FPS, 95. Perzentil des Frameabstands 17,8 ms. Maximal neun gleichzeitige Audioobjekte einschliesslich Effekten, eine Sprachwiedergabe und 26 zwischengespeicherte Audiopuffer. Keine ungültigen Figurenkoordinaten. Das Ergebnis gilt für diese Testumgebung. |
| T7 · Download und Offline-Spiel | Bestanden | Download über den Einstellungsdialog byteweise mit der lokalen ZIP verglichen. Entpackt mit gesperrtem Netzwerk über `file://` gestartet, die tatsächliche Abspielposition von Anruf und «Ja» sowie das geladene Schlafzimmer geprüft. Die damalige ZIP enthielt 310 Dateien und 24 148 719 Bytes. |
| A6, M2–M8, M10, T5 · Kampagne und Migration | Nicht zutreffend | Freies Haustierspiel ohne Punkte, Schlussbild, Mehrspieler, frühere Spielstände oder Kampagnen-Migration. |
| P2–P4, T1–T3 · Geräte- und Hörabnahme | Nicht geprüft | Kein physisches Android-Gerät, keine Messung auf schwacher Hardware, kein reales Raum- oder Handymikrofon und keine menschliche Hörabnahme aller Varianten. Die Browserprüfung ersetzt keine Messung von Akkulaufzeit, Speicherverbrauch auf Android oder realen Lautsprecherrückkopplungen. |

Die Sichtprüfung zeigte zunächst eine vor Teds Auge liegende Telefonpfote, zu stark abgespreizte Hinterläufe und eine falsche Überdeckung beim Fressen. Die Gelenkführung, die Körpergrafiken und die Zeichenreihenfolge wurden korrigiert und erneut kontrolliert. Für die Sofarolle gibt es eine eigene Perspektive. Am geöffneten Fenster wurde ein sichtbarer Bildausschnitt durch einen schwenkenden Flügel ersetzt. Diese letzte rein visuelle Änderung wurde gezielt mit Berührung, Screenshot und neuem Offline-Download geprüft. Der dreiminütige Messlauf verwendete die Fassung unmittelbar vor der Fensterkorrektur.

[Anruf](previews/telefon-1366.jpg) · [Kissen](previews/kissen.jpg) · [Fenster](previews/window.jpg) · [Wandfoto](previews/erinnerung.jpg) · [Fliegennetz](previews/fly.jpg) · [Nacht](previews/night.jpg) · [Alle gespeicherten Screenshots](previews/)

### Reproduzieren

Im Stammverzeichnis der Arbeitskopie mit Python, Playwright, Chrome und Node.js ausführen. Die Tests ändern keine persönlichen Browserprofile.

```sh
node --test tests/talking-ted-ball.test.cjs
python -X utf8 tests/catalog-browser.py
python -X utf8 tools/talking-ted-audio-test.py
python -X utf8 tests/talking-ted-mic.browser.py --zip
python -X utf8 tools/talking-ted-offline.py --check
python -X utf8 tests/talking-ted.browser.py --minutes 3 --zip
```

Mit `--shots` und einem Verzeichnis schreibt der letzte Test zusätzliche Screenshots. Für die reine Wiedergabe werden diese Werkzeuge nicht benötigt.

## Grenzen

- Die Darstellung ist eine artikulierte 2,5D-Inszenierung mit festgelegten Perspektiven. Wege, Raumtiefe und die Distanz beim Weggehen sind visuell angenähert. Die Balkonvarianten wechseln lokal. Es werden keine persönlichen Standort- oder Wetterdaten abgefragt.
- Die automatischen Prüfungen weisen auf eine mögliche Ausspracheabweichung am Anfang von `nein_10` hin. Beide Whisper-Modelle erkannten «Er» statt «Eher». Die korrekte Textzeile bleibt erhalten. Die automatische Stimmähnlichkeit garantiert keine fehlerfreie Betonung.
- Freies Sprechen mit E2 in Echtzeit ist nicht enthalten. Vordefinierte Sprüche verwenden E2, das Echo die Mikrofonaufnahme mit Pegelausgleich. Beim Dateistart entfällt die räumliche Verarbeitung einzelner Samples. Lokale Dateifreigaben hängen vom Browser ab.
- Für die Website wurde nur die lokale Integration geprüft. Kein Push und kein Deployment. Parallel vorhandene Änderungen an weiteren Spielen sind nicht Teil dieses Berichts.

## Zugehörige Dateien

| Bereich | Pfade |
| --- | --- |
| Spiel | `talking-ted/index.html`, `style.css`, `ui.js`, `game.js`, `life.js`, `cat.js`, `room.js`, `ball.js`, `audio.js` und `lines.js` im Spielordner |
| Material | `talking-ted/art/`, `audio/`, `credits/`, `previews/`, `assets/thumbnails/talking-ted.webp` und `assets/thumbnails/720/talking-ted.webp` |
| Katalog und Dokumentation | `index.html`, `GAME_REFERENCES.md`, `GAME_DESIGN.md`, `CHARACTERS.md`, `ASSET_GUIDE.md` sowie `README.md`, `AUDIO.md`, `BILDER.md` und `PRUEFBERICHT.md` im Spielordner |
| Tests und Werkzeuge | `tests/catalog-browser.py`, `tests/talking-ted.browser.py`, `tests/talking-ted-mic.browser.py`, `tests/talking-ted-ball.test.cjs`, `tools/talking-ted-audio.py`, `tools/talking-ted-audio-produce.py`, `tools/talking-ted-audio-test.py` und `tools/talking-ted-offline.py` |
| Download | `talking-ted.zip` im Repository-Stamm, 310 Dateien, 24 098 049 Bytes, SHA-256 `3ddcab7523b4b304176dc3f905218c1cc63b15ea569f8cbdff97d710a98b4463` |
