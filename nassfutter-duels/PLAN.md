# Nassfutter Duels · Stand vom 18. Dezember 2026

[Spiel und Anleitung](README.md) · [55 Aufnahmen](previews/index.html) · [Vier Stimmen](previews/stimmen.mp3) · [Posenprobe](characters/index.html) · [Bildquellen](assets/BILDER.md)

> **Nachtrag vom 19. Dezember 2026** · Der [Abnahmebericht](ABNAHME.md) dokumentiert die nachfolgenden Änderungen an Eingabe, Physik, Figuren und Ton sowie die [20 Bildfolgen](previews/kontakte/index.html). Die folgenden Beobachtungen und Messungen beziehen sich auf den Stand vom 18. Dezember.

## Entwicklung

1. **Bestand.** Lokales Repository `werislav1996/spasswebsite`. Die Karten in `index.html` sind die Quelle für den Katalog. Die ursprüngliche Fahrerliste liegt inzwischen in `trials-and-errors/classic/tracks.js`. Die Porträts aus `assets/cast/`, die Modelle in Trials, Kart und Skater sowie die 2D-Figuren in Hau den Martin und Gold Meiner dienten als Referenz. Vorhandene lokale Änderungen an anderen Spielen bleiben erhalten.
2. **Figuren.** Vier Gesichtssätze auf Basis der vorhandenen Originale, bewegliche Glieder, Blick und Kleidung. Die interne Probe zeigt die Posen über die Auswahlfelder einzeln.
3. **Arena.** Zwei Sitzplätze, Namen, gemeinsame Wertung, Regeln, Vorschau, Audiomischung und Speicher. Start in höchstens zwei Berührungen, bei zusätzlicher Ortswahl entsprechend mehr.
4. **Grundspiele.** Nachtschicht und Doppelpass, Werkbank und Dorffest mit zeitkontinuierlicher Prüfung bewegter Kreise, gemeinsamem Brett oder gleichzeitigen Impulsen.
5. **Brett und Reaktion.** Tic-Tac-Toe, verdeckte Karten, Quickdraw und Koffer mit vorab bestimmtem Auslöser.
6. **Tische.** Pong, Fingerfussball, Münzen und Billard. Unterteilung der Bewegungen für Banden, Taschen und kleine Spielkörper.
7. **Flugbahnen.** Drei Geländeprofile und drei Bogenschiessplätze. Separate Steuerfläche im Hochformat und grosse Seitenansicht im Querformat.
8. **Partien.** Runden, Abbruch, Auflösung, Revanche, Ton und Figuren zusammen geprüft. Siehe Testgrenzen unten.
9. **Integration.** Karte unter Arcade & Geschick, zwei WebP-Cover, Katalogtest und vier Leitfäden aktualisiert. Bestehende Such-, Favoriten- und Verlaufslogik beibehalten.
10. **Nacharbeit.** Erste und überarbeitete Aufnahmen angesehen. Unter anderem überdeckte Gesichter, Griffpositionen, Fussballuntergründe, Gesichtsausdrücke, schmale Kartenüberschriften, Katalogeintrag, Kommandobrücke und Ergebnisaktionen überarbeitet.

## Nacharbeit an Figuren und Ton vom 18. Dezember 2026

Die [Bewegungsprofile](characters/motion.js) trennen die Posen der Figuren, erhalten vorgegebene Griffpositionen und glätten rasche Wechsel. Auf dem [Podest](characters/ceremony.js) bekommt jede Figur eigene Bewegungen und Requisiten. Die [Sprachausgabe](TON.md) verwendet vier lokale synthetische Stimmen. Das Spiel lädt ausschliesslich die zum Anlass gehörenden Dateien. Die Systemoption für weniger Bewegung reduziert die Posen auf den Endzustand.

## Checkliste je Spiel

✓ steht für implementiert und im angegebenen Prüfumfang gesehen oder geprüft. B steht für Browserprüfung oder simulierte Eingabe, ohne Hardwarefreigabe. T steht für eingebundene Klänge, deren Signalweg programmatisch geprüft wurde. Der Höreindruck auf den Zielgeräten bleibt offen.

| Spiel | Mechanik | Figuren | Orte | Bewegung | Ton | Touch | Wertung | Revanche | Mobil | Tests | Sichtung |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Airhockey](games/airhockey/game.js) | ✓ | ✓ | 2/2 | ✓ | T | B | ✓ | B | B | ✓ | [Bild](previews/airhockey0.jpg) |
| [Pong](games/pong/game.js) | ✓ | ✓ | 1/1 | ✓ | T | B | ✓ | B | B | ✓ | [Bild](previews/pong0.jpg) |
| [Tic-Tac-Toe](games/tictactoe/game.js) | ✓ | ✓ | 1/1 | ✓ | T | B | ✓ | B | B | ✓ | [Bild](previews/tictactoe0.jpg) |
| [Fingerfussball](games/fingerfootball/game.js) | ✓ | ✓ | 2/2 | ✓ | T | B | ✓ | B | B | ✓ | [Bild](previews/fingerfootball0.jpg) |
| [Panzerduell](games/tanks/game.js) | ✓ | ✓ | 3/3 | ✓ | T | B | ✓ | B | B | ✓ | [Bild](previews/tanks0.jpg) |
| [Münzschubsen](games/coins/game.js) | ✓ | ✓ | 2/2 | ✓ | T | B | ✓ | B | B | ✓ | [Bild](previews/coins0.jpg) |
| [Tauziehen](games/tugofwar/game.js) | ✓ | ✓ | 1/1 | ✓ | T | B | ✓ | B | B | ✓ | [Bild](previews/tugofwar0.jpg) |
| [Quickdraw](games/quickdraw/game.js) | ✓ | ✓ | 1/1 | ✓ | T | B | ✓ | B | B | ✓ | [Bild](previews/quickdraw0.jpg) |
| [Schiffe versenken](games/battleships/game.js) | ✓ | ✓ | 1/1 | ✓ | T | B | ✓ | B | B | ✓ | [Bild](previews/battleships0.jpg) |
| [Vier gewinnt](games/connectfour/game.js) | ✓ | ✓ | 1/1 | ✓ | T | B | ✓ | B | B | ✓ | [Bild](previews/connectfour0.jpg) |
| [Billard](games/billiards/game.js) | ✓ | ✓ | 1/1 | ✓ | T | B | ✓ | B | B | ✓ | [Bild](previews/billiards0.jpg) |
| [Bogenschützen](games/archery/game.js) | ✓ | ✓ | 3/3 | ✓ | T | B | ✓ | B | B | ✓ | [Bild](previews/archery0.jpg) |
| [Bombenentschärfung](games/bomb/game.js) | ✓ | ✓ | 1/1 | ✓ | T | B | ✓ | B | B | ✓ | [Bild](previews/bomb0.jpg) |

## Prüfungen und Reproduktion

Aus dem Repository-Stamm mit Node 24 und Python 3.10 samt Playwright für Python, Chrome, Firefox und WebKit. Die Browserprogramme starten jeweils einen temporären Server unter `/spasswebsite/`. Über `DUELS_URL` kann stattdessen eine lokale Spiel-URL mit abschliessendem Schrägstrich gesetzt werden. Die Testwerkzeuge gehören nicht zum Spiel.

```powershell
node --test nassfutter-duels/tests/rules.test.mjs nassfutter-duels/tests/motion.test.mjs
python nassfutter-duels/tests/stimmen.py
python nassfutter-duels/tests/browser.py
python nassfutter-duels/tests/scenes.py
python nassfutter-duels/tests/actions.py
python nassfutter-duels/tests/device.py
python tests/catalog-browser.py
```

- **Regeln.** 42 von 42 Node-Tests bestanden. Davon prüfen vier den Figurenwechsel zwischen Posen, individuelle Bewegungsabläufe, reduzierte Bewegung und die Übernahme von älteren Einstellungen. Alle 20 Schauplätze mit simulierter Uhr bis zur einmaligen Abrechnung. Kontrollierte Ausgangslagen für einzelne Tore, Taschen, Geheimnisse und Winde in `tests/play.js`. Zusätzlich Airhockey, Pong, Fussball und Billard ohne Umsetzen der Spielobjekte ab der Startaufstellung durch Eingaben bis zum Ergebnis. Geprüft wurden unter anderem die acht Tic-Tac-Toe-Linien, Remis auf beiden Brettern, volle Spalten, 250 Flotten, Schusswiederholungen, Geheimkabel, Automatik am letzten Kabel, Frühstart, Zeitgleichheit, Pfosten, Schnitt, Fouls, Stechen, Krater, Wasser und Abbruch.
- **Chrome.** 13 simulierte Partien in der geladenen Anwendung bis zum Ergebnis mit anschliessender Revanche und Rückkehr. Die Browserprüfung macht die Spielinstanz nur in der abgefangenen Testantwort zugänglich. Ein vollständiges Tic-Tac-Toe wurde über Touchereignisse gespielt. Gleichzeitige Finger, Beibehalten der Seite nach Überkreuzen, Zusatzfinger, Pointer-Abbruch und getrennte Tastaturen wurden gezielt geprüft. Dazu Auswahl, Doppelbelegung, Name, Speicherung, Einstellungen, Zurücksetzen und Zufallsspiel.
- **Darstellung.** 12 geordnete Figurenpaare × 13 Spiele. Aufrufe beider Figuren je Paar geprüft und verkleinerte Renderbilder je Spiel über Prüfsummen unterschieden. Alle 13 Spiele zusätzlich bei 320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024 und 1920 × 1080 sowie jeweils mit vertauschter Breite und Höhe geladen und auf Feldgrenzen geprüft. In allen 156 Vorschauen lagen «Spiel starten» und «Zurück» ohne Scrollen im sichtbaren Dialog. Die Arena zeigte bei jedem Hochformat zwei Spalten. Alle 55 Galeriebilder liessen sich im Browser laden und dekodieren. Die Galerie enthält eine Auswahl der Formate. WebKit und Firefox auf Windows haben alle 13 Spiele gestartet und verlassen. Bei einem ersten Firefox-Durchlauf trat ein Start-Timeout nach 12 Sekunden auf. Die isolierte Wiederholung und der anschliessende Gesamtdurchlauf bestanden. Die genaue Ursache blieb offen.
- **Lebenszyklus.** Bei 26 aufeinanderfolgenden Wechseln im abschliessenden Chrome-Test vor und nach Speicherbereinigung je 532 DOM-Knoten und 85 Ereignisbehandler. Eine vorgemerkte Hauptschleife. Nach Abbau und Ausklingen bei stummem Menü keine Audioquellen im Spielbus. JS-Heap im Wiederholungstest rund 4,18 MB vor und 4,22 MB nach dem Durchlauf. Der kurze Vergleich deckt keinen Langzeitbetrieb ab.
- **Audio und Unterbrechung.** Im Browser kein AudioContext vor Interaktion, danach Signal am Masterausgang, bei Stummschaltung kein messbares Signal. Verlorene Pointer-Capture, Rotation während des Zielens, Fokusverlust und emulierter Sichtbarkeitswechsel mit Audio-Pause geprüft. Auf dem Testrechner in einer Stichprobe von 60 Bildabständen bei Doppelpass 16,7 ms Median und 16,8 ms am 95. Perzentil.
- **Stimmen und Aufnahmen.** Im Chrome-Test alle 224 Textzuordnungen und Audiosignale kontrolliert. Jede Schnittmarke lag innerhalb der MP3-Datei und die Signalpegel an den Grenzen unter dem Prüfwert. Alle 18 Geräuschaufnahmen dekodiert und je Spiel eine passende Aufnahme ausgelöst. Vier Stimmproben, Abschalten, Speicherung, Absenken der Musik, Sprecherfolge, Wiederholen, Remis, Abbruch durch Revanche und Sichtbarkeitswechsel geprüft. Ein künstlich abgebrochener Abruf und eine absichtlich verspätete Antwort prüften die Fehlerbehandlung. Die Zusatzaufnahmen der Podeste basieren auf vorbereiteten Spielsituationen.
- **Weitere Browser.** Firefox spielte die Stimmprobe mit Web Audio ab. Der Windows-WebKit-Testbrowser stellte keinen AudioContext bereit. Ein Versuch mit MP3-Zeitfragmenten schlug fehl. Die direkte Wiedergabe mit stummem Sprung zur Schnittmarke gelang. Die Testversion spielt damit die Sätze ohne Musik und Effektspuren ab. Im Hochformat verwenden Panzerduell und Bogenschützen für Zielfläche und Spielfigur getrennte Posenverläufe.
- **Katalog.** Bestehender Katalogtest in zwölf Layout-/Farbschema-Kombinationen bestanden. Zusätzlicher Besuch über die Suche nach «Münzschubsen», als Favorit speichern, starten, zum Studio zurückkehren und Verlauf prüfen. Im erfolgreichen Durchlauf keine registrierten Seitenausnahmen oder HTTP-Fehler.

## Grenzen und nächste Geräteprüfung

- Keine echten iPhones, Android-Geräte oder Tablets im Test. Safari auf iOS, tatsächliche Browserleisten und Aussparungen, verzögerte Systemgesten, Berührung durch zwei Personen, Bildrate, thermisches Verhalten und Lautsprechermix auf Hardware sind offen. Die Messwerte gelten nur für den Desktop-Browser.
- Die Bewegungen entstehen aus einem gemeinsamen 2D-Körper mit festen Gelenkpunkten, Aktionszielen und wechselnden Gesichtsgrafiken. Spielsteine tragen Miniaturen. Manche Handaktionen wie der Einwurf und das Schneiden nutzen eine separat gezeichnete Hand oder Pfote in der Nahansicht. Die Gesichtsmimik blendet zwischen Zeichnungen über. Die Kopfbewegung folgt dem Sprachpegel. Es gibt keine phonetische Lippenanimation. Die technische Audioprüfung ersetzt keine Hörprobe aller 224 Sätze auf dem Zielgerät.
- Die Tests mit festen Spielsituationen dienen der Regelprüfung. Sie ersetzen keine längere Balancerunde mit zwei Personen. Für eine solche Runde besonders die Dosierung der Münzwürfe, die Ablesbarkeit der kleinen Querformatfelder und den Schwierigkeitsgrad am Bergsee prüfen.
- Lokaler Arbeitsstand. Die Prüfung unter einem nachgebildeten GitHub-Pages-Unterpfad ist keine Online-Veröffentlichung.
