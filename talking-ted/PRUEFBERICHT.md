# TALKING TED · Umsetzungs- und Prüfbericht

**19. Dezember 2026** · Lokale Arbeitskopie von `spasswebsite` · [Spiel](index.html) · [Anleitung](README.md) · [Vorschau auf dem Smartphone](previews/telefon-390.jpg) · [Offline-Spiel](../talking-ted.zip)

## 19. Dezember 2026 · Würfe, Berührungen und Balljagd

Der lokale Ausgangsstand entsprach bei den betroffenen Dateien `64e2f68`. Alle vier Git-Anker stimmten überein (`ball.js` 5f8306aca91d, `game.js` ca4155df9f84, `life.js` 8df2c9184eaf, `cat.js` 692908be8c6b). Die drei Diagnosen aus dem Auftrag reproduzierten die Unterschiede bei Würfen, der geraden Kopfbewegung und dem dritten Stopp. Die 18 bisherigen Node-Tests bestanden bereits vor dem Umbau.

### Modell · M1, M9, P2–P3, T2 und T8 bestanden

**34 von 34 Node-Tests** mit Node.js 24.15.0 unter Windows. Die 16 Ergänzungen stehen in den Tests für Ball, Verhalten und Bewegung. Der Entscheidungstest blieb unverändert.

Bei den Würfen wurden 272 beschleunigte Wege mit dem Wollknäuel bei 390 × 844 geprüft. Die Modellgrenzen des Teppichs lagen bei 730 und 843. Der letzte Eingabeschritt endet exakt bei 200 ms, darauf folgen 50 ms Stillstand. «Frei» bedeutet, dass der Ball in den folgenden 1,5 Sekunden in keinem Versteck verschwand. Ein späteres Versteck ist möglich.

| Variation | Unterschiedliche Ergebnisse vorher | Nachher |
| --- | ---: | ---: |
| Eingabe mit 30, 60, 120 und 240 Hz bei 120 Bildern/s | 30 von 272 | 0 von 272 |
| Eingabe zusätzlich mit 45, 75, 90, 144 und 165 Hz bei 120 Bildern/s | 39 von 272 | 0 von 272 |
| Neun Bildraten bei 120 Hz Eingabe | 41 von 272 nach Korrektur des Wurfs, vor festem Physiktakt | 0 von 272 |
| Alle neun Eingabe- mit allen neun Bildraten, 22 032 Würfe | nicht erhoben | 0 von 272 |

Elf Wege trafen durchgehend den Karton und 81 den Sessel. 80/40 blieb frei, 90/65 traf den Sessel und 100/35 den Karton. Maximale Streuung des Abwurftempos (Maximum geteilt durch Minimum minus eins) **0,0588 %**, Abweichung in Höhen- und Seitenwinkel jeweils **unter 0,00001°**. Für jedes der drei Materialien gab es einen langsamen, einen schnellen und einen gebogenen Zug mit je 81 Frequenzpaaren. Alle 729 Zusatzwürfe blieben innerhalb von 1 % und 1°.

| Weg links/oben | Ziel | Tempo in Spieleinheiten/s | Höhenwinkel | Tiefe hinter der Öffnung | Seitlicher Spielraum |
| --- | --- | ---: | ---: | ---: | ---: |
| 90/35 | Karton | 752,4474–752,8897 | 8,5810° | 0,2410–1,5615 | 26,7830–30,2530 |
| 140/120 | Sessel | 1240,9582–1241,6877 | 18,0705° | 0,0051–1,6915 | 73,8562–77,7305 |

Die Abstände gelten am Ende des ersten Bildes mit registriertem Versteck. Die Tiefe misst den Weg über die Eintrittslinie, der seitliche Spielraum den Abstand zur näheren Grenze in x. Bei 120 Bildern/s betrugen die Tiefen 0,2410–0,3154 bzw. 0,0051–0,4456. Besonders der zweite Weg bleibt knapp. Schon geringfügig andere Fingerwege können ein anderes Ergebnis liefern. Keine Öffnung wurde verändert.

**Grenzfälle ausserhalb der 272 Wege.** Bei einer zusätzlichen Suche in Schritten von 0,01 Spieleinheiten traf 89,92/35 mit 45 und 75 Hz den Karton und blieb bei den sieben übrigen Eingaberaten frei. Bei 140/120,35 verfehlte nur die Eingabe mit 45 Hz den Sessel. Beide Proben liefen mit 120 Bildern/s. Zwischen zwei Abtastungen bleibt der genaue Weg unbekannt.

**Wurf.** `game.js` ordnet gebündelte Pointer-Ereignisse nach Zeit und entfernt doppelte Endpunkte. `TedBall.move` bewahrt absolute Punkte samt Stützpunkt vor den letzten 100 ms echter Bewegung. Lineare Interpolation allein liess noch die zwei Tabellenfälle schwanken. Bei gleichgerichteter Bewegung mit vergleichbaren Zeitabständen schätzt `windowStart` die Krümmung aus drei Punkten. Bei Umkehr, grossen Zeitunterschieden oder drohendem Überschwingen bleibt die Interpolation linear. Bis 50 ms Ruhe bleibt der Impuls erhalten, bis 95 ms klingt er aus. Der Faktor 940, die Mindestdauer 18 ms, die Obergrenze 1810 und die Tippgrenze unter neun Einheiten bleiben erhalten. `TedBall.update` nimmt Restzeit bis zum nächsten festen 1/120-Sekunden-Schritt mit. Das verhindert, dass die Bildrate den Zeitpunkt des ersten Abprallers verändert.

**Nähe.** Die echten Canvas-Handler liefen mit kontrollierter Kopftrefferfläche. Bei 20, 30, 60, 120 und 240 Hz Eingabe und 30, 60 und 120 Bildern/s führten alle 45 geraden, senkrechten und diagonalen Züge über 120 Einheiten in 200 ms zu einem Tipp und zwei Streichelreaktionen. Angerechnet wurden jeweils 0,200 s. Schnurrbeginn nach 71–100 ms, Halten bei leichtem Zittern nach 471–500 ms. Bei gleicher Ausgangsstimmung (Nähe 0,8, Gesellschaft 0,75) zog sich Ted nach 4,892–4,900 s Streicheln bzw. 3,746–3,767 s Kraulen zurück. Zwei kurze bestätigte Wenden lösen Kraulen aus. `petFor` gewichtet die Kontaktdauer dabei mit 1,35. Abbruch, Verlust der Pointer-Erfassung, Verlassen, Wiederaufnahme, Pause, zweiter Finger und Vorrang von Ball, Körper und Futter wurden separat geprüft.

**Pfote.** Bei Seed 96 und 1360 × 800 lag die nähere Zone beim dritten Stopp früher 56 Einheiten entfernt (5,70 s). Nun überschneiden sich die Radien um 11,57 Einheiten (5,05 s bei 60 Hz, mit dem nominalen Ballradius). `TedMotion.forepaw` begrenzt die Bewegung ab der belasteten Schulter. `touches` prüft die relative Bahn mit Teppichtiefe und Höhe sowie die Projektion. 228 Stopps und Schläge ohne Zeichnen bei beiden Formaten, allen drei Materialien, 30/60/120 Hz und beiden Bewegungseinstellungen hatten einen grössten vorzeichenbehafteten Abstand von −2,06. Links und rechts traten auf, Kontaktzeiten blieben bei reduzierter Bewegung gleich. Der separate Zeichentest verglich Pfotenpunkt und Zone. Pro Schlag gab es genau einen Aufruf des Materialeffekts und keine Positionsänderung durch den Impuls.

### Browser · A1–A5, A7–A8, M1, M9, P1–P5, T1–T4 und T6–T8 im geprüften Umfang bestanden

Die Browserprüfungen verwenden `window.onTalkingTedReady` in isolierten Profilen. Chrome 159.0.8154.108 prüfte den Einstieg über den Katalog, die direkte URL unter `/spasswebsite/`, Maus und emulierte Touch-Eingaben in 1920 × 1080, 1366 × 768, 360 × 800, 390 × 844, 412 × 915, 844 × 390 und 768 × 1024. Einzelne und gebündelte Eingaben lieferten in den drei Gestenansichten dieselben Komponenten (−584,374 / −117,801 / 176,701). Geprüft wurden auch Halten per Maus, zweiter Finger, Abbruch, Pause, stummgeschaltete Kanäle, weniger Bewegung, Einstellungen nach Neuladen, kurze und lange Antworten, sofortiger Neuanruf, Ablehnung des Mikrofons und die 50 Entscheidungsmöglichkeiten im ergänzenden Modelltest.

**Drei Minuten bei 1366 × 768.** Die abschliessende Fassung mit festem Physiktakt erreichte 10 787 Bilder, durchschnittlich 59,92 FPS und 18,1 ms im 95. Perzentil. Gleichzeitig aktiv waren höchstens fünf Audioobjekte und eine Sprechstimme. Der Cache enthielt maximal 26 Puffer. Ein Zeitlimit beim Warten auf eine Entscheidung in einem Vorlauf bei 390 × 844 trat bei Wiederholung und in den vollständigen Durchläufen nicht mehr auf. Beim Verlassen des Katalogs meldete der lokale Testserver abgebrochene Verbindungen (WinError 10053). Chrome erfasste keine Konsolen-, HTTP- oder Skriptfehler. Der lokale Start aus der entpackten ZIP mit gesperrtem Netzwerk bestand einschliesslich Telefon, Sprache und Gesten.

Die Bildserie mit `--shots` zeigt bei jeder Ballsorte einen Schritt vor dem ersten Schlag, den Schlag und 100 ms danach. Die Spieluhr wurde dazu in Schritten von 1/120 s geführt. Bei 1366 × 768 mit Gummi sank der projizierte Abstand von +1,87 auf −3,62, die horizontale Geschwindigkeit wechselte von −107,65 auf +716,92 und blieb auch nach 100 ms bei +716,92. Der Browser zeichnete die echte Szene. Bei der Sichtkontrolle verdeckten anfangs Karton bzw. Entscheidungstaste Teile des Gesichts und der Ballbahn. Nach dem Ändern der Zeichenreihenfolge und der Tastenposition waren Pfotenrand und Ball gemeinsam sichtbar.

**Reichweite.** Bei 60 Hz Eingabe und 120 Hz Physik kam ein mittlerer quadratischer Zug von 120/65 in 200 ms mit Wolle im breiten Modell nach 154,21 statt 211,32 Einheiten erstmals auf dem Boden an. Die Scheitelhöhe sank von 10,45 auf 7,67. Der Sessel blieb erreichbar. Beim schnellen hohen Wurf 180/140 blieben 738,18 und 98,14 erhalten. Darum blieb die Verstärkung unverändert. Zusätzlich wurden vier von Hand festgelegte ungleichmässige Mauswege über Chrome in beiden Formaten mit allen Materialien abgespielt. Im breiten Zimmer rollten Wolle, Schelle und Gummi beim sanften Zug in 1,2 s rund 51, 98 und 78 Einheiten weit. Der hohe Zug erreichte 98,83 Einheiten Höhe und 746,56 Einheiten bis zur ersten Landung. Nach 130 ms Halten war das Abwurftempo null. An einer Möbelkante kann der fallende Ball anschliessend abgelenkt werden.

**Ton und Offline-Spiel.** Der Test mit virtuellem WAV-Eingang lief in Chrome auf dem Desktop, mit emulierter Mobilansicht und entpackt ohne Netz. Automatische und manuelle Wiedergabe, Stopp und Freigabe der Spuren bestanden. Unter HTTP gab es je eine Telefonantwort und bei beiden Pegelprüfungen den Spitzenwert 1. Der separate Firefox-Test (155.0) prüfte über HTTP alle 282 WAV-Dateien einschliesslich Mundspuren sowie bei HTTP- und Dateistart die simulierten Audiozustände. Die Zuordnungen in `lines.js`, die Sprachdateien und die Schlüssel `talking-ted.settings.v1` und `talking-ted.sprueche.v1` blieben unverändert.

Der Download aus den Einstellungen war bytegleich mit der neu gepackten ZIP. `--check` verglich jede der 359 Dateien. Im Zusatzlauf wurde die Ansicht beim Ziehen von 390 × 844 auf 844 × 390 gedreht. Drei Materialwechsel per Touch, das Wegziehen langsam abgelegter Wolle unter der Pfote und der Wechsel ins Schlafzimmer bei aktivem Griff bestanden. Ein erster Versuch mit frei laufendem Ball hatte innerhalb von 8,5 s keine Haltegeste erreicht. Der gezielte Versuch legte das Knäuel deshalb langsam ab.

### Reproduzieren und Änderungen · A9, D1–D4

Die Befehle starten im Projektstamm. Die ZIP entstand in einer temporären Arbeitskopie und wurde danach im Checkout mit `--check` gegen die Spieldateien geprüft. Unter Windows kam der Interpreter `python` zum Einsatz. Mit `--shots` und einem Ausgabeordner erzeugt der Browserlauf zusätzlich die Kontaktbilder. Die Tests nutzen simulierte Medien. Die Grenzsuche in Hundertstelschritten und die frei gewählten Mauswege waren ergänzende Einzelprüfungen.

```sh
node --test tests/talking-ted-ball.test.cjs tests/talking-ted-life.test.cjs tests/talking-ted-motion.test.cjs tests/talking-ted-decision.test.cjs
python -B -X utf8 tools/talking-ted-offline.py
python -B -X utf8 tools/talking-ted-offline.py --check
python -B -X utf8 tests/talking-ted.browser.py --minutes 3 --zip
python -B -X utf8 tests/talking-ted-mic.browser.py --zip
python -B -X utf8 tools/talking-ted-audio-test.py --browser firefox
```

Im Spielordner änderten sich `game.js`, `life.js`, `ball.js`, `motion.js`, `cat.js`, `room.js`, `audio.js`, `ui.js`, `style.css`, `index.html`, `README.md` und dieser Bericht. Dazu kommen die drei erweiterten Node-Testdateien, `tests/talking-ted.browser.py` und `talking-ted.zip`. Der Vergleich verwendet die geprüften Ausgangsdateien einschliesslich der im lokalen Git-Index noch fehlenden Dateien. An anderen Spielen, am Katalog und am Packwerkzeug gab es für diesen Auftrag keine Änderungen.

### Gerät und Grenzen

**Nicht geprüft** wurden ein physisches Smartphone, echte Finger- und Stifteingaben, ein physisches Mikrofon, der native Freigabedialog und die akustische Wirkung über Lautsprecher. Die Kalibrierung verwendet vorgegebene Zeigerwege und Sichtkontrollen. Die Ergebnisse zur Bildrate gelten nur für diese Windows-Testumgebung. Keine Veröffentlichung und kein Push.

## Update vom 18. Dezember 2026 · Raumwahl, Entscheidungen und Futtergeräusche

[Das Haus oben rechts](previews/wohnzimmer-mobil.jpg) öffnet die [vier Raumkarten](previews/raumwahl.jpg). Ein Häkchen markiert den aktuellen Ort. Das Schlafzimmer bleibt über die Lampe und die drei Punkte erreichbar. Vom Balkon und Sofa kommt Ted wie bisher von selbst zurück. Im Querformat liegen die Näpfe links und die Karotte rechts neben der Entscheidungstaste. Steht die Schwanzspitze hinter der Karotte, trifft ein Tipp die Karotte.

[Ted überlegt](previews/entscheiden.jpg) kurz, dann wählt er aus 50 Antworten. [Fünf Hörbeispiele](previews/entscheidungen.mp3) zeigen die E2-Stimme. Von den 50 Antworten stammen 18 aus der bisherigen Sammlung. 32 wurden mit der geprüften synthetischen E2-Referenz vorproduziert und auf Satzinhalt, Tonpegel, Pausen und Sprecherähnlichkeit untersucht. Sieben Aufnahmen wurden durch zweite Versionen ersetzt. Das Prüfprotokoll enthält jetzt 282 verschiedene Audiodateien. Den gesprochenen Wortlaut einer Frage wertet das Spiel nicht aus.

Die [Hörprobe für die Näpfe](previews/futter.mp3) enthält Trockenfutter, Nassfutter und Trinken. Für die drei Abläufe wurden 22 kurze Varianten aus den CC0-Quellen und berechneten Anschlägen erzeugt. Der bisherige Wasserstrahl wird nicht mehr geladen. Die lokale Dateifassung startete bei gesperrtem Netz die Klänge für die Verpackungen, beide Futterarten und alle sieben Zungenschläge. Der Test erfasste gestartete Medien und die Reihenfolge der Geräusche. Ihre Natürlichkeit bleibt eine Hörentscheidung.

Alle 18 Node-Tests bestanden, darunter die 50 Entscheidungsmöglichkeiten, Wahrscheinlichkeitsgrenzen, der Abbruch einer Entscheidung und die zeitliche Folge der Futtergeräusche bei 15, 30, 60 und 120 Bildern pro Sekunde. Firefox 155 unter Windows prüfte die nachfolgend dokumentierten sieben Bildschirmgrössen, die Szenen, alle vier Ziele der Raumwahl sowie die Entscheidungstaste per Maus und emuliertem Touch. In 15 Sekunden wurden 901 Bilder und höchstens eine gleichzeitige Sprechstimme gemessen. Der lokale Testserver meldete einzelne abgebrochene Übertragungen. Es gab keine erfassten Konsolen-, HTTP- oder Skriptfehler.

Ein gesonderter Vergleich mit virtuellem Mikrofon zeigte, dass Firefox nach dem Verstummen des Eingangssignals mitunter keine Audioblöcke mehr lieferte. Mit der Korrektur spielte Ted das Echo automatisch ab und gab den Eingang frei. Der Audiotest bestand unter HTTP und beim Dateistart. Unter HTTP wurden alle 282 WAVs dekodiert und die Mundspuren geprüft. Der isolierte Audiotest ersetzt keinen Test mit physischem Mikrofon. Die entpackte ZIP wurde ohne Netz gestartet. Chrome und der Chromium-Testbrowser beendeten sich bereits vor dem Laden der Seite. Ein echtes Mobilgerät wurde nicht geprüft. Es gab keine Veröffentlichung.

## Update vom 18. Dezember 2026 · Teds Körperbewegungen

Die [Spielaufnahme ohne Ton](previews/ted-bewegungen.webm) zeigt den Wechsel des Hörers, das Augenrollen, den Sprung zum Napf, Kauen und Einschlafen. Für die Aufnahme wurde ein Teil der Wartezeit am Telefon übersprungen und eine Fütterung mit herausfallendem Futterstück gewählt. Im Spiel beginnt die [Übergabe](previews/uebergabe.jpg) nach neun Sekunden. Ab der zwölften Sekunde verdreht Ted die Augen.

Im Bett [knetet Ted die Decke](previews/kneten.jpg), läuft [zwei Runden](previews/drehen.jpg) und [rollt sich ein](previews/eingerollt.jpg). Ein Tipp weckt ihn. Die Drehung verwendet acht gezeichnete Kopfansichten. Beim Wechsel der Perspektive können die einzelnen Schritte sichtbar sein. Die Ohren reagieren getrennt, die Pupillen auf Licht und Interesse und die Schwanzspitze auf Teds Geduld. Die Vorderpfoten federn bei der Landung ab. Beim [Kauen](previews/kauen.jpg) folgen Wangen und Schnurrhaare dem Kiefer.

Alle 15 Node-Tests für Bewegungen, Verhalten und Ballphysik bestanden. Firefox 155 prüfte unter Windows in zwei Teilläufen die sieben unten genannten Bildschirmgrössen. Der Ablauf mit Kneten, Drehen, Schlafen, Wecken, Hörerwechsel, Blick, Sprung und Kauen wurde bei 1366 × 768 per Maus und bei 390 × 844 per emulierter Touch-Eingabe geprüft. Der erste Querformattest zeigte einen Rundungsunterschied bei der Messung der 44 CSS-Pixel hohen Taste. Nach einem Zeitlimit beim erneuten Laden bestanden Querformat und Tablet mit längerer Wartezeit. Szenen, Berührungsflächen und die entpackte Offline-Version mit gesperrtem Netz bestanden ebenfalls. Im 15-Sekunden-Lauf wurden 597 Bilder und höchstens eine gleichzeitige Sprechstimme gemessen. Beim Seitenwechsel meldete der lokale Server einzelne abgebrochene Übertragungen. Der Browser erfasste keine Konsolen-, HTTP- oder Skriptfehler.

Der abschliessende Chrome-Lauf scheiterte schon beim Start des Browsers mit dem Windows-Fehlercode 0xC000001D. Die früheren Chrome-Ergebnisse unten betreffen die jeweils dort beschriebenen Versionen. Ein physisches Mobilgerät wurde für dieses Update nicht geprüft. Das Archiv stimmt mit den lokalen Spieldateien überein. Der Stand wurde nicht veröffentlicht.

## Update vom 18. Dezember 2026 · Schlafzimmer und Fütterung

Oben im [Wohnzimmer](previews/start-390x844.jpg) führt der Wegweiser mit Bett und Mond direkt ins [Schlafzimmer](previews/night.jpg). Am selben Ort geht es mit «Zum Sessel» zurück. Die Lampe und das Menü bleiben weitere Zugänge. Bei Telefon und Mikrofon, am Fliegennetz oder bei Teds Rückzug hat die jeweilige Anzeige oder Hilfe Vorrang. Teds Wechsel zur Bettdecke und die Beleuchtung blenden gemeinsam über. Beim Schwenken stammen die Falten unter den Pfoten aus dem sichtbaren Ausschnitt der Decke.

Die [blaue Box](previews/dry-pour.jpg) und der [orange Beutel](previews/wet-pour.jpg) besitzen eigene Berührungsflächen auf dem Teppich. Die gewählte Packung bewegt sich zum Napf, kippt und kehrt zurück. Ausschüttgeräusch, Fallzeit und Füllstand folgen der Spieluhr. Mit «Weniger Bewegung» bleiben die Packungen stehen und der Napf füllt sich trotzdem. Die erhobene Vorderpfote beugt sich in Abhängigkeit vom Abstand zur Schulter. Im [Hochformat](previews/mobile-pour.jpg) bleiben Napf und Futter trotz Untertiteln sichtbar.

Chrome 159.0.8154.108 unter Windows prüfte in den sieben unten aufgeführten Grössen den direkten Hin- und Rückweg, die Menübeschriftung, die Trefferflächen beider Packungen, den Abstand der Untertitel zu den Näpfen, die 14 direkten Ziele im Zimmer und das Verhalten während eines Telefonats. Der Szenentest prüfte Ausgiessen und Rückkehr beider Packungen. Die entpackte ZIP startete ohne Netz und der Download aus den Einstellungen war bytegleich. Der Testserver protokollierte einzelne abgebrochene Übertragungen. Im abgeschlossenen Browserlauf gab es keine erfassten Konsolen-, HTTP- oder Skriptfehler. Die neun Node-Tests für Verhalten und Ball bestanden. Ein virtueller WAV-Eingang bestätigte die automatische und manuelle Mikrofonwiedergabe, den messbaren Ausgabepegel und den Stopp im Desktop- und Mobiltest sowie aus der entpackten ZIP.

Ergänzend wurden kleine Ansichten bis 320 × 568 und 568 × 320, die Drehung im Schlafzimmer und die Fütterung mit reduzierter Bewegung geprüft. In einem separaten Durchgang lehnte der lokale Testserver eine Verbindung ab. Die Wiederholung mit grösserer Warteschlange lief fehlerfrei. Die Touch-Eingaben waren emuliert. Der Stand wurde lokal geprüft und nicht veröffentlicht.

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

Im Stammverzeichnis der Arbeitskopie mit Python, Playwright, Chrome, dem Firefox-Browser von Playwright und Node.js ausführen. Die Tests ändern keine persönlichen Browserprofile.

```sh
node --test tests/talking-ted-ball.test.cjs tests/talking-ted-life.test.cjs tests/talking-ted-motion.test.cjs tests/talking-ted-decision.test.cjs
python -X utf8 tests/catalog-browser.py
python -X utf8 tools/talking-ted-audio-test.py --browser firefox
python -X utf8 tests/talking-ted-mic.browser.py --zip
python -X utf8 tools/talking-ted-offline.py --check
python -X utf8 tests/talking-ted.browser.py --minutes 3 --zip
python -X utf8 tests/talking-ted.browser.py --browser firefox --minutes 0.25 --zip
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
| Spiel | `talking-ted/index.html`, `style.css`, `ui.js`, `game.js`, `life.js`, `motion.js`, `cat.js`, `room.js`, `ball.js`, `audio.js` und `lines.js` im Spielordner |
| Material | `talking-ted/art/`, `audio/`, `credits/`, `previews/`, `assets/thumbnails/talking-ted.webp` und `assets/thumbnails/720/talking-ted.webp` |
| Katalog und Dokumentation | `index.html`, `GAME_REFERENCES.md`, `GAME_DESIGN.md`, `CHARACTERS.md`, `ASSET_GUIDE.md` sowie `README.md`, `AUDIO.md`, `BILDER.md` und `PRUEFBERICHT.md` im Spielordner |
| Tests und Werkzeuge | `tests/catalog-browser.py`, `tests/talking-ted.browser.py`, `tests/talking-ted-mic.browser.py`, `tests/talking-ted-ball.test.cjs`, `tests/talking-ted-life.test.cjs`, `tests/talking-ted-motion.test.cjs`, `tests/talking-ted-decision.test.cjs`, `tools/talking-ted-futter.py`, `tools/talking-ted-audio.py`, `tools/talking-ted-audio-produce.py`, `tools/talking-ted-audio-test.py` und `tools/talking-ted-offline.py` |
| Download | `talking-ted.zip` im Repository-Stamm, 359 Dateien, 26 880 200 Bytes, SHA-256 `39373f0105a056d8157652a296bdd5dd6860117ebd4b8dc23662a15983727ff9` |
