# Bewegungsprüfung vom 20. Dezember 2026

**Unreal Tedament** · `miaulennium` · Basis `42b1350` von `werislav1996/spasswebsite`. Windows, Node.js 24.15.0, Python 3.10 und isolierte Playwright-Profile. Die früheren Prüfungen weiter unten beziehen sich auf ihre jeweiligen Stände.

## Sprung auf der Mittelinsel

Sunken Temple, Start bei (0, 0, 5), Anlauf mit 9,5 m/s nach −Z, Sprung im ersten Tick. Beide CommonJS-Diagnosen liefen getrennt aus dem Repository-Stamm. Die [Bewegungstests](../tests/miaulennium-movement.cjs) vergleichen Strecke, Geschwindigkeit und ersten Bodenkontakt.

| Stick | Tempo nach 0,60 s vorher → jetzt (m/s) | Strecke nach 0,60 s vorher → jetzt (m) | Landung vorher → jetzt (m) |
| ---: | ---: | ---: | ---: |
| 0 % | 9,5 → 9,5 | 5,700 → 5,700 | 7,125 → 7,125 |
| 25 % | 12,5 → 9,5 | 6,625 → 5,700 | 8,563 → 7,125 |
| 50 % | 15,5 → 9,5 | 7,550 → 5,700 | 10,286 → 7,125 |
| 75 % | 12,667 → 9,5 | 7,289 → 5,700 | 9,189 → 7,125 |
| 100 % | 9,5 → 9,5 | 5,700 → 5,700 | 7,125 → 7,125 |

Alle fünf Landungen erfolgten im Nachtest in Tick 45. Der halbe Ausschlag hatte vorher einen zusätzlichen Flugtick. Der Richtungsanteil bestimmt jetzt das gemessene Tempo, die Stärke den gewünschten Vortrieb. Die bisherige quadratische Querdämpfung bleibt erhalten.

## Wasser und Landung

Am Grund bei (0, −4, 14) erreichten Leertaste und Touch vorher in Tick 41 die Oberfläche und lagen nach zwei Sekunden wieder bei −4 m. Der erzwungene Dauerbefehl löste 29 Sprungereignisse aus. Im Nachtest erreichten alle drei Versuche in Tick 30 die Linie bei −1 m und blieben bis Tick 120 bei 0 m/s Vertikaltempo. Es gab jeweils **kein Sprungereignis**.

Im [Audiotest](../tests/miaulennium-feedback.py) wurde die Taste nach Tick 120 freigegeben. Die Tabelle zeigt alle Wasserkontakte dieses Versuchs. Jeder Kontakt wurde einzeln mit demselben Wasserpuffer in einem OfflineAudioContext gerendert. Bei stummgeschalteten Effekten startete kein weiterer Puffer.

| Tick | Ereignis | Wiedergabefaktor | Effektivwert links |
| ---: | --- | ---: | ---: |
| 26 | Schwimmbewegung | 1,00 | 0,00932 |
| 30 | Auftauchen | 1,24 | 0,01562 |
| 121 | Eintauchen | 0,76 | 0,02317 |
| 184 | Schwimmbewegung | 1,00 | 0,00932 |

Die [Bildfolge](pruefung/dodge-landung.webp) zeigt denselben seitlichen Dodge in zwei Durchläufen mit identischen Eingaben und je fünf WebGL-Aufnahmen. Nach 7,84 m in Tick 28 (467 ms) meldete das Spiel einen Steinkontakt und einen Pistolenschuss. Die Munition sank von 48 auf 47. [Aufnahme wiederholen](../tests/miaulennium-sequence.py).

## Ergebnisse der Nachprüfung

| Prüfpunkte | Status | Nachweis |
| --- | --- | --- |
| M1, A4, P2 · Ausgangslage | Fehlgeschlagen | Die neuen Tests wiesen den zusätzlichen Schub, den verlorenen Haltezustand und die unpassende Fussphase nach. Beim Hineinfallen mit gehaltener Taste folgten in einer Zwischenfassung zwei Wasserakzente direkt aufeinander. |
| M1–M4, M6–M9, T8 | Bestanden | 83 Node-Prüfungen der neun bestehenden Dateien und 20 neue Prüfungen bestanden. Ein stillgelegter LAN-Test blieb übersprungen. Die Abschaltprüfung, Dosenabwurf am Ausgangsort, Schock-Kombo am Projektil, Dodge, Wandabsprung, Raketensprung, Haste, Analogbefehl eines Bots und Landung am Rand bestanden. |
| M3, M4 | Bestanden | 2’114 gerichtete Laufwege, zusätzlich 33 Sprungfelder, 20 Portale und 7 Lifte. Alle 14 Zusatzwege mit Bot und direkter Steuerung in beiden Richtungen. Beide Flutstiegen bei x = ±4,5 mit gehaltenem Aufstieg, Durchgang unter der Insel und freier Ausstieg. In 54 CTC-Partien über 405 simulierte Minuten punkteten beide Teams auf allen sechs Stufen in allen neun Arenen. Insgesamt 866 Eroberungen. |
| A4, T1, T2 | Bestanden | [Eingabe](../tests/miaulennium-input.py) und [Touch](../tests/miaulennium-touch.py) in Chrome 159.0.8154.108 mit SwiftShader per HTTP und als Offline-Datei. Maus und Tastatur bei 1366 × 768. Vier gleichzeitige Kontakte für Laufen, Zielen, Springen und Feuern bei 844 × 390 und 390 × 844 sowie emuliertes Pixel 7 mit 863 × 360. Tipp zwischen Ticks, erneuter Druck am Scheitel und Abbruch geprüft. [Node-Eingabetests](../tests/miaulennium-input.cjs) ergänzen Mehrfingerfreigabe, Fokus- und Gerätewechsel. |
| T3 · Zeitsteuerung | Bestanden | Bei vorgegebenen 30, 60 und 120 Renderaufrufen/s waren alle 48 verglichenen Simulationszustände identisch. Die Touchprobe wiederholte dieselbe halbe Stickstellung mit 120, 30 und 60 Meldungen/s. Eine Rundungstoleranz von 1 ns im Zeitvergleich verhindert den zuvor beobachteten fehlenden zweiten Tick im ersten 30-Hz-Bild. |
| P1–P5, T6 | Bestanden | [Modelle](../tests/miaulennium-models.py) mit 507 freien Zielmitten, Zoom, Doppelpistolen, Wechsel, Fernkamera und vier Ressourcenzyklen. Die vier mechanischen Klauen sanken zunächst bis zu 17,7 cm ein. Nach Korrektur blieb die tiefste Klaue in vier geprüften Phasen innerhalb von 1,5 cm der Bodenhöhe. Modellwerkzeug mit 25 Bildern und 2’496 Zuständen. Bewegung, Kontaktseite, Atmung, Einfedern und ruhige Anzeige geprüft. |
| P3, P4 | Bestanden | Spielseite und Einzeldatei mit vier dekodierten Ansagebänken, 13 Waffen- und sechs Bodenpuffern, Wasserereignissen, Stereo, Wanddämpfung und HRTF. Der erste Offline-Audiolauf blieb hängen. Die vollständige Wiederholung in einem neuen Profil bestand bei 1440 × 810, 844 × 390 und 390 × 844. |
| A1–A8, T4–T7 | Bestanden | Katalog im HTTP-Unterpfad, Menü, Pause, Profil mit früherem Speicherstand, gezielt ausgelöste Ligawertungen und Abschlussliga, HUD und Dominion. Der Download startete ohne Netz. 72 verschiedene Kartenansichten und die zugehörige Galerie geprüft. Neun Arenen mit je 16 Plätzen über sieben Modi in der Einzeldatei mit beschleunigter Simulation und echten WebGL-Bildern. |
| T7 · weitere Browser | Bestanden | Einzeldatei zusätzlich mit Firefox 155.0 und WebKit 26.6 bei 1366 × 768. Leertaste und W, 45 feste Schritte bis zur Landung, dann 120 Schritte mit gehaltenem Aufstieg und jeweils ein WebGL-Bild geprüft. WebKits Offline-Schalter blockierte bereits die lokale Navigation. Beim Nachtest blieben stattdessen HTTP- und HTTPS-Anfragen gesperrt. |
| A9, D1–D4 | Bestanden | Arbeitsumfang, Katalog-ID, Spielstand, Anleitung und Diff geprüft. Zwei lokale Paketläufe ergaben je 5’594’187 Bytes mit SHA-256 `30537869707f6c5388e12b01ab39d3ba8ef3b1029d49177b9fec79f581fd5e6f`. Der Wert gilt für den Windows-Bau mit den lokalen Zeilenenden. |
| M5, M10 | Nicht zutreffend | Keine Rätsel, LAN weiterhin deaktiviert. |
| P4, T1, T3 | Nicht geprüft | Keine subjektive Hör- oder Spielprobe, keine physische Mobilhardware und keine Leistungsmessung auf einer Hardware-GPU. Die vorgegebenen Renderzeiten prüfen die Simulation. |

### Wiederholen im Repository-Stamm

```bash
node --test tests/miaulennium-{rules,combat,difficulty,traversal,passages,dominion,living,league,lan}.cjs
node --test tests/miaulennium-{input,movement}.cjs
node tests/miaulennium-bots.cjs 0 1 2 3 4 5
node tools/miaulennium-offline.cjs
python tests/miaulennium-browser.py
python tests/miaulennium-menu.py
python tests/miaulennium-render.py
python tests/miaulennium-models.py
python tools/miaulennium-model-art.py --check
python tests/catalog-browser.py
python tests/miaulennium-touch.py
python tests/miaulennium-touch.py --offline
for doc in index.html MIAULENNIUM.html; do
  for check in input feedback league hud dominion sequence; do
    MIA_DOCUMENT="$doc" python "tests/miaulennium-$check.py" || exit 1
  done
done
```

---

# Prüfung vom 18. Dezember 2026

**Unreal Tedament** · Spiel-ID `miaulennium` · Windows, lokales Chrome 159.0.8154.108 mit SwiftShader und isolierten Playwright-Profilen. Geprüft wurden der [Ordnerstart](index.html), der Start über die Website und der [Offline-Download](MIAULENNIUM.html). Der frühere Stand ist unten getrennt protokolliert.

| Prüfpunkte | Status | Ergebnis und Nachweis |
| --- | --- | --- |
| A1–A8, T4–T7 | Bestanden | [Browserlauf](../tests/miaulennium-browser.py), [Menü](../tests/miaulennium-menu.py) und [Turnier](../tests/miaulennium-league.py) mit Start, Eingabe, Pause, Fortsetzen, Wertung, Niederlage, Rückkehr, Profil und Offline-Download. Die Turnierergebnisse wurden für die Prüfung gezielt herbeigeführt. |
| M1–M4, M6–M9, T8 | Bestanden | 81 Node-Tests bestanden, 0 fehlgeschlagen und ein stillgelegter LAN-Test übersprungen. 2114 gerichtete Laufwege. Der [Routentest](../tests/miaulennium-passages.cjs) prüft alle 14 zusätzlichen Wege mit Bewegungsbefehlen und Bot-Navigation in beide Richtungen. 54 CTC-Partien über neun Karten und sechs Stufen mit insgesamt 405 simulierten Minuten. |
| M4, P3 · erster Sichtlinientest | Fehlgeschlagen | Bei zwei der 26 Einbauten auf Orbital Dominion traf der Strahl vor der Lampe ein Schott. Das Umdrehen aller tiefen Leuchten und Displays hätte zwei andere Anzeigen verdeckt. |
| M4, P3 · Nachprüfung | Bestanden | Nur die schmalen Gehäuse im unteren Gang gedreht. [Prüfung der Einbauten](../tests/miaulennium-living.cjs) mit echten Treffern aus zwei Metern auf alle 120 Fronten. Wiederholung, Fehlschuss, Abdeckung, Explosion, Projektile, unberührte Kollision und neuer Matchzustand geprüft. |
| P1–P3, P5 | Bestanden | [Ego-Modelle](../tests/miaulennium-models.py) mit 13 Waffen und 312 Fadenkreuzkombinationen. Zusätzlich Doppelpistolen, Zoom, Supernova-Steuerung und Tod geprüft. Modellwerkzeug mit 25 Bilddateien und 2496 Modellzuständen. 72 Kartenansichten und ein Zugang je Arena im lokalen Chrome gesichtet. |
| P3–P4 | Bestanden | [Gefecht und Ton](../tests/miaulennium-feedback.py) in 1440 × 810, 844 × 390 und 390 × 844. Aus- und eingehende Treffer, Abschuss, Restleben beim Tod, Wiedereinstieg, deaktivierte Schadenszahlen und Glasschaden. Alle vier Sprachdateien dekodiert. Die 13 Schusspuffer und sechs Bodenklänge lieferten ein Signal. Nach einer Drehung um 180 Grad wechselte der stärkere Schrittkanal von links nach rechts. Eine Wand reduzierte den gemessenen Effektivwert von 0,0403 auf 0,0122. |
| P4 · Wortlaut | Bestanden | Für alle englischen Ansagen wurde dieselbe Stimme neu gerendert. Die automatische Transkription verwechselte beim ersten Durchlauf einzelne Wörter der Führungs- und Niederlagenmeldungen. Die Zeitfenster wurden verlängert, die betroffenen Sätze umformuliert und die vier MP3-Dateien erneut transkribiert. «Red team pulls ahead» und «Blue team pulls ahead» wurden getrennt erkannt. |
| T1–T3 | Bestanden | [Touch](../tests/miaulennium-touch.py) in beiden Ausrichtungen und mit emuliertem Pixel 7, [Hybridsteuerung](../tests/miaulennium-input.py), [Richtungsanzeige](../tests/miaulennium-hud.py), [Orbital Dominion](../tests/miaulennium-dominion.py) und [16 Teilnehmer pro Arena](../tests/miaulennium-render.py). |
| T6 · Speicherprüfung | Fehlgeschlagen | Mit aktivierten Schatten stieg der Texturzähler beim wiederholten Kartenwechsel. Das zuvor geteilte Tiefenmaterial konnte eine bereits freigegebene Kartentextur erneut laden. |
| T6 · Nachprüfung | Bestanden | Eigenes Tiefenmaterial je Arena, Freigabe der Schatten und Instanzpuffer beim Zurücksetzen. Vier Durchgänge über alle neun Karten. Nach der Aufwärmphase blieben die Geometrie- und Texturzähler je Karte konstant. |
| A9, D1–D4 | Bestanden | Ausgangsstand mit Änderungen verglichen. Lokale Anleitungen, Mediennachweise, Skriptliste des Galeriewerkzeugs und Prüfungen ergänzt. Der wiederholte Offline-Bau und die ausgelieferte Kopie enthalten 5 557 796 Bytes mit SHA-256 `788e88cfed3895e7a252faf06b9e40cdaf28ce36992869c020ff978fb9d45af6`. |
| M5, M10 | Nicht zutreffend | Kein Rätsel und kein aktiver Mehrspielermodus. |
| P4, T1, T3 | Nicht geprüft | Keine subjektive Hörprobe, keine Bildratenmessung auf echter Mobilhardware oder dedizierter Grafikkarte, keine weiteren Browser und keine Veröffentlichung. |

Zusätzliche Prüfkommandos im Website-Stamm

```powershell
node --test tests/miaulennium-living.cjs tests/miaulennium-passages.cjs
python tests/miaulennium-feedback.py
python tools/miaulennium-screens.py --out ../Unreal-Tedament-Pruefung/Combat-Arenen/Arenen
```

## Prüfung vom 17. Dezember 2026

Lokale Arbeitskopie von `spasswebsite` unter Windows. Node.js 24.15.0, Python 3.10, Playwright und Chrome 159.0.8154.60. Alle Browserläufe verwendeten eigene Testprofile. Die Angaben beziehen sich auf automatisierte Prüfungen. LAN ist abgeschaltet. Frühere Netzwerkprüfungen beziehen sich auf den damaligen Stand.

## Überarbeitete Spielfassung mit Rivalen und Siegerehrung

Spiel-ID `miaulennium`, statischer Einstieg über [index.html](index.html) und [Einzeldatei](MIAULENNIUM.html). Die Browserprüfungen liefen mit Chrome und SwiftShader. Die Prüfungen der Menügestaltung weiter unten dokumentieren den vorangehenden Stand.

| Prüfpunkte | Status | Beobachtung |
| --- | --- | --- |
| A1–A3, A5–A8, T7 | Bestanden | [Browserlauf](../tests/miaulennium-browser.py) ab Katalog im Unterpfad, Seitenwechsel, Formationsflug, Schuss mit Mausfang, Pause, Optionen und Rückkehr. Download bytegleich mit der Offline-Datei. [Menütest](../tests/miaulennium-menu.py) mit sechs Grössen. Die Einzeldatei startete auch aus einem anderen Ordner ohne Netz. |
| A4, P5, T1–T2 | Bestanden | [Hybridsteuerung](../tests/miaulennium-input.py), [Touch](../tests/miaulennium-touch.py) und [Trefferanzeigen](../tests/miaulennium-hud.py) mit Maus, Tastatur und emulierten Touch-Kontakten. Geprüft wurden unter anderem 844 × 390, 390 × 844 und ein emuliertes Pixel 7. Vier gleichzeitige Kontakte, Abbruch, Waffenrad und beide 16er-Tabellen funktionieren. |
| P1, P5 · erste Sichtprüfung | Fehlgeschlagen | Beim Einflug überdeckten Touch-Tasten den Namen der Arena. Die Rüstungswahl schnitt lange Namen ab. Im Etappenfenster fehlte unten Platz für den Taktikhinweis. |
| P1, P5 · Nachprüfung | Bestanden | Tasten während des Einflugs reduziert, Waffenrad nach oben verschoben, Name der Rüstung über die ganze Breite und Etappenkopf kompakter gesetzt. 1440 × 810, 844 × 390 und 390 × 844 erneut geöffnet. Das Hochformat lässt die Menüs vertikal scrollen. |
| A5–A6, M2, M6–M9, T4–T6 | Bestanden | [Turnierlauf](../tests/miaulennium-league.py) mit zwei bereits gewonnenen Etappen und altem Profil ohne Rüstungsfelder. Geringere Ausrüstung gewählt und durch sechs weitere Siegerehrungen beibehalten. Kamerafahrt pausiert, übersprungen und automatisch beendet. Axioms letzte Phase, Niederlage, Neustart und Meisterkrone nach dem Neuladen geprüft. Die Endzustände wurden gezielt ausgelöst. |
| M1–M4, M8, T8 | Bestanden | 60 Node-Prüfungen bestanden. Ein stillgelegter LAN-Test wurde übersprungen. Der separate Test bestätigt, dass der LAN-Dienst keinen Port öffnet. 1930 gerichtete Wege einschliesslich Sprungpads, Toren und Liften. [Langlauf](../tests/miaulennium-bots.cjs) mit allen neun Arenen und sechs Stufen über zusammen 405 simulierte Minuten Capture the Can. |
| M2 · Nahkampf | Bestanden | Zusatzmessung mit 48 Durchgängen auf ein ruhendes Ziel. Auf Neuling sank der Schaden der Splitterkanone aus 6 m von 55,1 auf 17,5 pro Sekunde, bei Raketen aus 9 m von 45,0 auf 17,5. Auf Rekrut sanken die Werte von 66,6 auf 42,1 und von 69,9 auf 42,8. Das sind kontrollierte Stichproben. |
| P2–P4, T3, T6 | Bestanden | [Modelltest](../tests/miaulennium-models.py) und Bildprüfung mit 25 Exporten und 2496 Modellzuständen. 105 Geometrien, 21 Texturen und sieben Programme nach vier Durchgängen. Alle 16 Figuren und 13 Waffen aus der Offline-Datei geöffnet. Neun Arenen mit je acht Perspektiven. 16 Teilnehmende pro Karte im [Rendertest](../tests/miaulennium-render.py). Der Browser dekodierte auch die vierte Sprachdatei. |
| A9, D1–D4 | Bestanden | Dateistand und neue Dateien mit dem Ausgangsstand verglichen. Titel, Katalog-ID, Speicheranker und statische Pfade bleiben bestehen. Anleitungen, Mediennachweise und Prüfkommandos ergänzt. Zwei Paketläufe ergaben dieselben 5 324 872 Bytes und denselben SHA-256-Wert `c377e46eba143175c361e87699a33e817684796999d2627febeffc6345a43a65`. |
| T8 · Leerzeichen im Einzeldokument | Fehlgeschlagen | `git diff --check` meldet vier Zeilen im unverändert eingebetteten Three.js-Block. Die lokale Bibliothek bleibt bytegleich. Die bearbeiteten Quelldateien enthielten keine solchen Beanstandungen. |
| M5, M10 | Nicht zutreffend | Keine Rätsel und kein aktiver Mehrspielermodus. |
| M2, M4, P4, T1, T3 | Nicht geprüft | Kein von Menschen durchgespieltes Turnier, keine subjektive Hör- oder Schwierigkeitsbewertung, kein reales Smartphone, keine Bildratenmessung auf dedizierter Grafik und keine weiteren Browser. Keine Veröffentlichung. |

## Frühere Prüfung des freigegebenen Spielstils

Die Stilvorschau (lokal unter `planung/unreal-tedament/vorschau/README.md`) ist ein eigenständiger Entwurf. Geprüft wurden das [Spiel](index.html) und die [Einzeldatei](MIAULENNIUM.html). Der lokale Testserver stellte das Spiel im Unterpfad `/spasswebsite/` bereit. Die Browserläufe verwendeten Chrome 159 mit SwiftShader unter Windows.

| Bereich | Status | Ergebnis und Nachweis |
| --- | --- | --- |
| A1–A4 · Einstieg und Menüs | Bestanden | [Menütest](../tests/miaulennium-menu.py) für beide Startarten. Schriftzug und erste Schaltfläche bleiben getrennt. Titelbild dekodiert, Bot-Stärke per Pfeil und Auswahlfeld geändert, Navigation per Tastatur, Direktstart, Ligaobergrenze, Pausenwechsel und erneutes Laden geprüft. Sechs Fenstergrössen von 320 × 568 bis 1366 × 768. |
| A · Katalog und Runde | Bestanden | [Browserdurchlauf](../tests/miaulennium-browser.py) über die Katalogsuche zu den Untermenüs, Modellen, Kamerawechsel, Formationsflug, Start, Schuss, Rangliste, Pause, Optionen und Fortsetzen. Ein gezielt hergestellter letzter Abschuss in der Qualifikation öffnete die Wertung mit Freischaltung. Wechsel in Liga zwei und erneutes Laden bestanden. [Plattformtest](../tests/catalog-browser.py) mit zwölf Layouts bestanden. |
| M · Regeln und Wege | Bestanden | 57 erfolgreiche Node-Prüfungen, darunter 1’930 gerichtete Laufwege und alle acht Etappen in simulierten Runden. Der Abschalttest für LAN bestand. Das frühere Netzwerkspiel wurde übersprungen. In neun [Bot-Partien](../tests/miaulennium-bots.cjs) auf Rekrut mit je acht Spielern und fünf simulierten Minuten punkteten beide Seiten auf jeder Karte. |
| M · Darstellung im Spiel | Bestanden | [Renderlauf](../tests/miaulennium-render.py) in der Einzeldatei mit 16 Teilnehmenden je Karte. Neun Arenen mit allen sieben Modi abgedeckt, beschleunigte Simulationsuhr und echte WebGL-Bilder. Keine gemeldeten WebGL-Fehler. |
| P · Modelle und Arenen | Bestanden | [Modelltest](../tests/miaulennium-models.py) mit 312 freien Zielmitten und vier stabilen Ressourcenzyklen. Der [Modellexport](../tools/miaulennium-model-art.py) prüfte 25 Bilder und 2’496 Modellzustände. Zusätzlich Drehung der 29 Modelle in drei Formaten, beide Grafikstufen und [72 verschiedene Kamerabilder](../tools/miaulennium-screens.py) mit je acht Ansichten pro Karte geprüft. |
| P · Treffer | Bestanden | [HUD-Prüfung](../tests/miaulennium-hud.py) von Spielseite und Einzeldatei in 1280 × 720, 844 × 390 und 390 × 844. [Dominion-Test](../tests/miaulennium-dominion.py) der Einzeldatei mit echtem Gegnerstrahl, Mündung und Seitenanzeige. 40 Schaden ergaben bei 40 Leben und 40 Rüstung einen Abzug von 14 Leben und 26 Rüstung. |
| P · Rangliste im Querformat | Fehlgeschlagen | Der erste Versuch mit 16 Plätzen in 844 × 390 hatte 30 Pixel Überlauf. Die Zeilenhöhe der eingeblendeten Liste wurde reduziert. |
| T · Lauf während der Bearbeitung | Fehlgeschlagen | Ein paralleler Durchlauf meldete in einem Testprofil die noch fehlende Menüton-Funktion. Der komplette Test wurde mit zusammengehörenden Dateien neu gestartet. |
| P und T · Wiederholungen | Bestanden | [Touch-Test](../tests/miaulennium-touch.py) in 844 × 390, 390 × 844 sowie mit emuliertem Pixel 7 im Querformat. Lauf, Blick, Sprung und Feuer gleichzeitig. 16er-Ranglisten in CTC und LMS sowie Waffenrad ohne Überlauf. Zusätzlich zehn Fenstergrössen für die Rangliste und [Hybridsteuerung](../tests/miaulennium-input.py) geprüft. |
| T · Dateien und Speicherung | Bestanden | Identische Hashes der drei freigegebenen WebP-Bilder und ihrer Spielkopien. Titel, Speicheranker und Katalog-ID unverändert. Spielerwechsel, bestehendes Profil mit acht Siegen in der Leiter, erweiterte Einstellungen und Direktstart bei blockiertem lokalen Speicher geprüft. Der Download war bytegleich zur Einzeldatei und startete offline in einem leeren Ordner. Zwei Paketläufe erzeugten denselben SHA-256-Wert. |
| T · Leerzeichen | Bestanden | Keine überzähligen Leerzeichen in den bearbeiteten Quelltexten. Die vier Hinweise von `git diff --check` für das Einzeldokument betreffen den darin bytegleich enthaltenen Three.js-Block. |
| D · Grenzen | Nicht geprüft | Keine echte Mobilhardware, keine Messung auf einer Hardware-GPU, keine anderen Browser und keine subjektive Hörprobe oder Bewertung der Schwierigkeit durch Menschen. Kein Deployment. |

Zusätzliche Befehle für diesen Stand im Website-Stamm

```powershell
node tests/miaulennium-bots.cjs 1
python tools/miaulennium-screens.py --out ../Unreal-Tedament-Pruefung/Spielstil/Arenen
```

## Frühere Prüfung von Waffen, Trefferanzeige und Bot-Stufen

Vorher und nachher (lokal unter `planung/unreal-tedament/VERGLEICH.md`) · Abnahme der vier Arbeitspakete (lokal unter `planung/unreal-tedament/README.md`)

| Bereich | Status | Nachweis |
| --- | --- | --- |
| Spielregeln, Treffer, Wege und Stufen | Bestanden | 57 erfolgreiche Node-Prüfungen. Enthalten sind 1’930 gerichtete Laufwege, das achtstufige Turnier, Schadensquellen, Schutz und Bot-Stufen. Der frühere LAN-Spieltest wurde übersprungen. |
| LAN deaktivieren | Bestanden | Der Abschalttest prüfte den Modulaufruf und den direkten Serverstart. In der Spielseite und der Einzeldatei fehlen Lobby, Netzwerkmodul und Anfragen an die frühere API. |
| Start und Speicherung | Bestanden | Im Menütest für Spielseite und Einzeldatei waren alle sechs Stufen erreichbar. Der Standard war Rekrut. Auswahl im Hauptmenü, Direktstart, Sofortspiel, Änderung in der Pause, Neustart, Ligaobergrenze und erneutes Laden mit einem gespeicherten Stand auf Stufe 7 funktionierten. Sechs Fenstergrössen von 320 × 568 bis 1366 × 768. |
| 3D-Modelle | Bestanden | 13 Symbole und zwölf Vorschauporträts geprüft. 2’496 Modellzustände, 16 Figuren, vier vollständige Wechselzyklen ohne Zuwachs an Geometrien, Texturen oder Shaderprogrammen. Bei 312 geprüften Posen blieb die Zielmitte frei. Die vier Prototypen konnten anhand zufällig angeordneter Silhouetten zugeordnet werden. |
| Ziel und Schuss | Bestanden | In 1440 × 810, 844 × 390 und 390 × 844 bei 97°, 118° und 75° Sichtfeld begann der Schockstrahl an der projizierten Mündung. Die Kugel erschien dort, ihre physische Position blieb unverändert. Ein gegnerischer Strahl von rechts verursachte 45 Schaden und zeigte rechts den Bogen. |
| HUD und Ton | Bestanden | Die Quellfassung und die neu gebaute Einzeldatei bestanden den HUD-Test in 1280 × 720, 844 × 390 und 390 × 844. Geprüft wurden acht Richtungen, Dauer, Mehrfachschaden, Umweltschaden, Plasmageschoss von hinten, Verlustwerte, 29,75 Leben als 29 mit «KRITISCH», ruhige Anzeige, Pause, Lautstärke und Stereoausgabe mit OfflineAudioContext. |
| Bedienung und Wettkampf | Bestanden | Chrome mit Maus und Tastatur sowie emulierten Kontakten. Vier gleichzeitige Eingaben in beiden Ausrichtungen und im emulierten Pixel 7. HUD zusätzlich mit 70 und 135 % Tastengrösse, Adrenalin, Waffenrad und Zoom. In der Einzeldatei liefen die neun Arenen mit jeweils 16 Figuren über alle sieben Modi. |
| Katalog und Offline-Download | Bestanden nach Korrektur | Die erste Fassung band nur das erste Stylesheet ein. Nach der Korrektur lud der Browser die bytegleiche Einzeldatei unter dem Namen `Unreal-Tedament.html` in einen leeren Ordner herunter. Ohne Netzwerk startete eine Runde samt eingebetteten HUD-Stilen. Der Katalogtest deckte 12 Layouts ab. |
| Geräte und Spielgefühl | Nicht geprüft | Keine Messung auf physischer Mobilhardware oder anderen Browsern. Die Softwaredarstellung mit SwiftShader belegt keine Bildrate auf Hardware. Klangbalance und persönliche Schwierigkeit erfordern einen menschlichen Spieltest. |

**Dateiprüfung** · Zwei Meldungen von `git diff --check` betreffen Leerzeichen nach Shader-Direktiven in der erzeugten Einzeldatei. Der 705’406 Byte grosse Three.js-Block ist in der alten und neuen Datei bytegleich zur lokalen Bibliothek. Die übrigen Quelltexte und der Rest der Einzeldatei bestanden die Leerzeichenprüfung. Ein zweiter Offline-Bau ergab denselben SHA-256-Wert.

### Schiessstand

Die KI schiesst bei freier Sicht mit der Pistole aus 16 m auf ein seitlich laufendes und springendes Ziel. Je Stufe und Waffe 48 reproduzierbare Durchläufe von je acht Sekunden. Die Werte sind Mittelwerte am Schiessstand. Sie sagen keine Siegchance im Match voraus. Die erste Messung entstand mit dem vorherigen Bot-Modul und denselben Bewegungsfolgen.

| Stufe | Erster Schuss vorher | Erster Schuss jetzt | Schussabstand jetzt | Treffer vorher | Treffer jetzt |
| --- | ---: | ---: | ---: | ---: | ---: |
| Neuling | 0,45 s | 0,98 s | 0,88 s | 20 % | 11 % |
| Rekrut | 0,39 s | 0,75 s | 0,59 s | 26 % | 20 % |
| Veteran | 0,33 s | 0,57 s | 0,46 s | 36 % | 27 % |
| Profi | 0,26 s | 0,41 s | 0,35 s | 49 % | 41 % |
| Meister | 0,20 s | 0,28 s | 0,33 s | 78 % | 53 % |
| Titan | 0,14 s | 0,17 s | 0,31 s | 100 % | 76 % |

Das Schockgewehr verursachte auf 16 m bei Rekrut zuvor 19,0 und jetzt 8,6 Schaden pro Sekunde. Der Test erfasst ausserdem Fusion Link, Raketen und das Bossverhalten. Axiom erhält seine Sonderrolle nur im Finale.

**Capture the Can** · 54 Partien mit acht Bots, sechs Stufen und neun Arenen. Neuling bis Veteran liefen jeweils fünf Minuten, Profi bis Titan jeweils zehn. In allen Partien fiel innerhalb von fünf Minuten mindestens ein Punkt. Auf Titan lag in drei Partien nach fünf Minuten noch ein Team bei null. Bis zum Ende hatten beide Teams auf jeder Karte mindestens eine Eroberung erzielt. Zusammen 405 simulierte Minuten und 859 Eroberungen.

## Prüfkommandos im Website-Stamm

```powershell
node --test tests/miaulennium-dominion.cjs tests/miaulennium-rules.cjs tests/miaulennium-combat.cjs tests/miaulennium-difficulty.cjs tests/miaulennium-traversal.cjs tests/miaulennium-lan.cjs tests/miaulennium-league.cjs
node tests/miaulennium-difficulty.cjs --measure
node tests/miaulennium-bots.cjs 0 1 2 3 4 5
python tools/miaulennium-model-art.py --check
python tests/miaulennium-models.py
node tools/miaulennium-offline.cjs
python tests/miaulennium-menu.py
python tests/miaulennium-browser.py
python tests/miaulennium-league.py
python tests/miaulennium-input.py
python tests/miaulennium-touch.py
python tests/miaulennium-render.py
python tests/catalog-browser.py
$env:MIA_DOCUMENT = 'index.html'
python tests/miaulennium-hud.py
python tests/miaulennium-dominion.py
$env:MIA_DOCUMENT = 'MIAULENNIUM.html'
python tests/miaulennium-hud.py
python tests/miaulennium-dominion.py
Remove-Item Env:MIA_DOCUMENT
```

---

## Frühere Prüfungen vor der Waffen- und Bot-Überarbeitung

Diese Ergebnisse dokumentieren die vorangegangenen Entwicklungsstände einschliesslich der früheren LAN-Funktion. Für die aktuelle Fassung gelten die Prüfungen oben.

### Nachprüfung zur Umbenennung in Unreal Tedament

Der folgende Durchlauf betrifft den neuen Titel und die Vorbereitung der Aufgaben (lokal unter `planung/unreal-tedament/README.md`). Die früheren Prüfungen des Spielausbaus stehen weiter unten.

| Prüfung | Status | Beobachtung |
| --- | --- | --- |
| A1, A7, A8 · Katalog und Spielstart | Bestanden | `tests/miaulennium-browser.py` fand die Karte mit «Unreal Tedament», «Miaulennium», «Arena Tournament» und «Capture the Can». Ein Testprofil mit der bisherigen Favoriten-ID, 27 Abschüssen und 54 % Effektlautstärke behielt alle Werte. Spiel, Tabtitel, Menülogo, Verlauf und Ligafortschritt funktionierten unter dem Unterpfad. `tests/catalog-browser.py` prüfte 12 Layouts. |
| A1, P1, T1 · Darstellung und Offline-Download | Bestanden | Chrome 159 lud `Unreal-Tedament.html` bytegleich zur neu gebauten `MIAULENNIUM.html` herunter. Die lokale Startseite und Einzeldatei starteten offline. Menü und Starttaste in 1366 × 768, 844 × 390 und 390 × 844 geprüft. Die beiden kleinen Ansichten verwendeten emulierte Touch-Eingabe. |
| M1, M10 · Regression | Bestanden | Alle 39 Node-Tests und `tests/miaulennium-lan-browser.py` mit zwei Profilen über Loopback bestanden. |
| P1 · Ausgangsbilder | Bestanden | `tests/miaulennium-dominion.py` zeichnete die vier Waffen und einen kontrollierten Schadensfall vor und nach der Verrechnung auf. 40 Schaden bei 40 Leben und 40 Rüstung ergab 26 Leben und 14 Rüstung. Vergleichsbilder (lokal unter `planung/unreal-tedament/VERGLEICH.md`) mit feststehender Kamera. |
| Geplante Modelle und Richtungsanzeige | Nicht geprüft | Zum Zeitpunkt der Umbenennung erfasste der Test den umlaufenden roten Rand. Die Prüfung auf physischen Mobilgeräten und mit getrennten LAN-Rechnern bleibt offen. |

### Orbital Dominion

| Bereich aus der [Checkliste](../QUALITY_CHECKLIST.md) | Status | Was beobachtet wurde |
| --- | --- | --- |
| A1, A7–8, T7–8 · Einstieg und Website | Bestanden | Die Suche nach Capture the Can öffnete das Spiel unter einem HTTP-Unterpfad. Der Rücklink führte zum Katalog mit Verlaufseintrag. Die bestehende Katalogprüfung bestand in zwölf Layouts einschliesslich anderer Spiele. Der Download entsprach Byte für Byte der erzeugten Datei. Bei abgeschaltetem Netzwerk starteten Ordner und Einzeldokument eine Runde samt lokal dekodierter Sprache. |
| A2–6, T4 · Menü, Pause, Speicherung | Bestanden | 1366 × 768, Maus und Tastatur. Vorschauen, Optionen, Schiessen mit Munitionsverbrauch, Pointer Lock, Tab, eingefrorene Matchzeit, Fortsetzen und Rückkehr. Ein gezielt herbeigeführter letzter Frag in der Qualifikation öffnete Liga zwei. Nach dem Neuladen blieb Liga zwei frei und drei gesperrt. |
| M1–3, M8–10 · Simulation und LAN | Bestanden | 39 Node-Tests. Darunter zehn gezielte Prüfungen für Startausrüstung, Doppelsprung, Wandabsprung, Dodge-Jump, Schwerkraftwechsel, Hammersprung, Adrenalin und die Fusion Link. Beide Feuerarten aller 13 Plätze einschliesslich Schockkombo am Flugort, Reflexion, Raketenbündel und Raketensprung, Fernlenkung und Abschuss, beschädigbarer Sender und Dosenverlust. Ebenfalls Teamschaden, Gleichstand, Verlängerung, Rückgabe nach Tod und Zeit, Wiedereinstieg, Nachschub, vier Ausweichrichtungen, Schwerkraft, Sichtschutz, vier Bot-Liftfahrten, Assault-Rollenwechsel und LAN-Protokoll. |
| M4–6 · Turnier | Bestanden | Acht simulierte Etappen mit einem Bot auf dem Spielerplatz erreichten die jeweilige Wertung. Das Finale verwendete Axiom. Die Prüfung des Speicherübergangs erfolgte getrennt im Browser. |
| M3, M5 · Laufgeometrie | Bestanden | 1’930 gerichtete gewöhnliche Wegverbindungen, 33 Sprungpads, 20 Portale, sieben Liftfahrten, erreichbare Gegenstände, Graphverbindungen und verdeckte gegnerische Startplätze. Die isolierten Liftfahrten begannen bei unten wartenden Plattformen. |
| P1–2 · Bilder und Modelle | Bestanden | 72 unterschiedliche WebGL-Kartenansichten in 1280 × 720, acht pro Arena. Die Galerie öffnete Bilder und blätterte per Pfeiltaste. Der Modelltest zeichnete 25 transparente Vorschaubilder und prüfte 2’496 Modellzustände auf gültige Transformationen und Geometriebereiche. |
| T1–2 · Touch in Chrome | Bestanden | 844 × 390, 390 × 844 und emuliertes Pixel 7 im Querformat mit 863 × 360. Vier gleichzeitige Kontakte bewegten den Spieler und veränderten Blick, Höhe und Munition. Geprüft wurden ausserdem sekundäres Feuer, Dodge, Waffenrad, letzter Platz, Abbruch, Pause, Optionen und Listen mit 16 Einträgen in CTC und Last Man Standing. |
| T3 · 16 Teilnehmer | Bestanden | Der Offline-Lauf zeichnete neun Partien auf den neun Karten mit jeweils 16 Teilnehmenden. Er deckte alle sieben Modi ab und prüfte auf WebGL- und Seitenfehler. Zwischen Einzelbildern lief die Simulation beschleunigt. Das ist keine Echtzeitmessung. |
| M10 · Netzwerk | Bestanden | Zwei lokale Browserprofile. Raum, Chat vor und im Match, Kartenauswahl, Figur, Teams, bestätigte Bewegung, Rückkehr nach Neuladen und Übernahme durch Bots. Für Zuschauer und Serverentscheidungen siehe [LAN-Prüfung](LAN.md). |

Der [Szenentest](../tests/miaulennium-dominion.py) öffnete die HTML-Einzeldatei bei abgeschaltetem Netz. Die Schaltfläche auf der Startseite führte in eine Partie mit acht Figuren und aktivem Schockgewehr. Acht Kamerastandorte wurden auf WebGL-Fehler geprüft. Für die Waffenbilder sind Ausrüstung und Kameraposition gezielt gesetzt. Der Geschehensablauf zwischen Aufnahmen ist beschleunigt. Die Bilder zeigen die tatsächliche WebGL-Darstellung.

Der [Eingabetest](../tests/miaulennium-input.py) prüfte 1366 × 768, 844 × 390 und 390 × 844. Er erreichte den Direktstart, die zwei automatischen Grafikstufen und die Aktivierung bei gesetztem vollem Adrenalin über B und Touch. Die Hybridprüfung kombinierte einen simulierten Touch-Pointer mit einem Mausklick. Die getrennte Mehrfingerprüfung auf Orbital Divide behält die Pistole zur Überprüfung der Munition. Die 16er-Ranglisten im Touchtest starten auf Dominion.

Auf Dominion liegen 61 Gegenstände an 277 Wegpunkten. Vier begehbare Routen wurden separat und ohne Kampf bei identischem Liftstart in beide Richtungen gemessen. Rot und Blau brauchten je 13,48 s über den Hauptsteg, 13,92 s durch den Maschinenraum, 20,23 s durch die Wartung und 33,07 s über Treppen und die gesamte Aussenbrücke. Lifte und Sprungpads bieten Abkürzungen. Die Messung belegt die Laufzeiten dieser vier Routen unter den genannten Bedingungen.

### Capture the Can über 45 simulierte Minuten

Pro Karte spielten acht Bots bei Stufe Veteran fünf Minuten mit festem Startwert. Die beiden Seiten mussten jeweils eine Dose abliefern. Erfasste Höhen sind die tiefste und höchste Fussposition bei Bodenkontakt in Metern. «Still» ist die längste auf Sekunden gerundete Zeit, in der sich ein lebender Bot ausserhalb der festen Wächterrolle höchstens einen Meter vom Messpunkt entfernte. Auch taktisches Warten zählt.

| Arena | Rot | Blau | Aufnahmen | Rückgaben durch Spieler | Frags | Waffenfunde | Höhe | Still |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Orbital Divide | 3 | 6 | 30 | 19 | 135 | 173 | −4 bis 5 | 5 s |
| Iron Cathedral | 4 | 10 | 43 | 21 | 169 | 169 | −4 bis 5 | 2 s |
| Magma Foundry | 8 | 8 | 44 | 21 | 168 | 179 | 0 bis 7 | 4 s |
| Skyline 2099 | 3 | 4 | 38 | 27 | 165 | 169 | 0 bis 6 | 4 s |
| Polar Front | 4 | 7 | 47 | 30 | 131 | 164 | −5 bis 4 | 4 s |
| Sunken Temple | 6 | 5 | 38 | 19 | 150 | 173 | −4 bis 6 | 5 s |
| Reactor Nine | 9 | 10 | 80 | 48 | 169 | 164 | 0 bis 9 | 2 s |
| Desert Citadel | 2 | 5 | 27 | 15 | 128 | 189 | −3 bis 6 | 1 s |
| Orbital Dominion | 5 | 3 | 21 | 8 | 89 | 179 | −6 bis 11 | 8 s |

Alle neun Partien zeigten Abschüsse, Funde, Diebstähle und Eroberungen durch beide Teams. In Skyline 2099 standen Bots während der Fahrten zusammen 41,4 Sekunden auf bewegten Liften, in Dominion 3,7 Sekunden. Auf Dominion gab es 43 Schockkombinationen und 19 Tempoaktivierungen. In dieser einen Partie wurde keine Fusion-Link-Verbindung registriert. Die gezielten Tests prüften Verstärkung, Abbruch und Hindernisse. Die freien Partien belegen weder jeden Weg noch gleich hohe Siegchancen. Die gezielten Tests prüfen die übrigen Verbindungen getrennt.

### Korrekturen und Grenzen

- Bei der Erstfassung ohne Dominion endeten fünf der acht CTC-Läufe ohne Eroberung. Die Tabelle dokumentiert einen neuen Durchlauf mit geänderter Navigation, Adrenalin und neun Karten.
- Chrome meldete zehn Touchpunkte und gleichzeitig die Maus als primäres Eingabegerät. Nun steuert der primäre Zeigertyp die erste Auswahl, und der Eingabemodus kann während des Spiels wechseln.
- Bei 844 × 390 fehlten in der Rangliste zwei Zeilen. Die kompakte Ansicht zeigte im erneuten Test alle 16. Die Blickrichtung am Start berücksichtigt nun die Lage des Tors.
- Ein Berührungsabbruch während des Countdowns hinterliess anfangs einen vorgemerkten Schuss und Sprung. Im Wiederholungstest mit fünf abgebrochenen Kontakten blieben 48 Patronen und Bodenkontakt erhalten.
- **Nicht geprüft** wurden ein vollständiges menschlich gespieltes Turnier, die subjektive Mischung aller Sprachclips und Musikstücke, mehrstündiger Speicherverbrauch, die Bildrate auf echter Android-Hardware, unterschiedliche Mobilbrowser und LAN-Partien über mehrere physische Rechner. Beliebige Abfahrtszeitpunkte der Lifte und jede Kombination aus Karte, Teilnehmerzahl, Modus und Bot-Stärke sind nicht abgedeckt.
- Der Speicherschlüssel und die bisherigen Karten-IDs bleiben erhalten. Die neue Detailoption erhält bei älteren Spielständen den geräteabhängigen Standard. Laufende Partien werden weiterhin nicht gespeichert. Der Test prüfte Neuladen und Freischaltung im aktuellen Stand.
- Statische Kollisionskörper vereinfachen einzelne Kulissen und bewegte Maschinen. Die befahrbaren Aufzüge haben bewegliche Kollisionsflächen. Die Galerie zeigt die Karten mit Dosen und Gegenständen ohne laufendes Gefecht.
