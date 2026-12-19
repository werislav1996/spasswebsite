# FEHLDRUCK · Ton der Nachtschicht und der fünf Sondereinsätze

## Musik und Räume

«Nachtsatz» spielt in 96 Vierteln pro Minute. [Die Partitur](audio/partitur.js) setzt jeden zweiten Walzenschlag auf denselben Takt wie die in der Spielsimulation lauten 1,25-Sekunden-Zyklen. Die Basslinie hat acht Takte mit kurzen und ausgehaltenen Tönen. Zum gezupften Bass und zu den Besen kommen bei Verdacht gedämpftes Messing und Felgenschläge, im Kampf versetzte Bassdrums, Snare und Hi-Hat. Nach Entwarnung setzt die Musik aus. Beim Maschinenstopp verstummen Papierbahn, Walzen und das Metrum. Übrig bleiben unter anderem die Werksuhr und das Halsband. Drei abfallende Messingtöne kündigen den Korrektor an. Nach dem Neustart greifen Musik und Presse denselben Puls auf. Am Kiosk bleibt General Teds Schnurren unter dem Regen.

[createAudio](audio.js) mischt in der Kampagne sieben Raumtypen. Die Schussantworten variieren in Verzögerung, Pegel und Höhenanteil. Der Blickwinkel steuert die Stereoposition. Entfernung und die Kollisionsprüfung aus [space.js](space.js) dämpfen verdeckte Quellen. Die Dauerschichten blenden über. Einzelne Kontakte wie Tritte, Kette, Kopierer und Luftventil entstehen an Positionen im Spiel. Der Sequenzer plant höchstens 130 ms vor und verwendet keine zusätzlichen Intervalle. Bei Pause hält der Audiokontext, beim Neustart werden Quellen, Schleifen und Automationen freigegeben.

Spieler und Gegner haben getrennte Schussuhren. Der erste Schuss beginnt sofort. Liegen mehrere Ereignisse in einem Bild, übernimmt `onset` ihre Zeitabstände aus der Simulation. Der Vorlauf für diese kurzen Folgen ist auf 155 ms begrenzt. Bei Pause werden noch ausstehende Schüsse mitsamt ihren Reflexionen verworfen. Die Raumantwort wechselt mit einer Zeitkonstante von 190 ms. Am Boden klingende Hülsen erhalten je nach Untergrund einen zweiten Anschlag und auf Papier oder nassem Asphalt eine kürzere, gedämpfte Fahne.

Die Dauerschleifen von Laster, Rotation, Förderband, Laborlicht und Schnurren haben eigene Tiefpassfilter. Bei einem Raumwechsel ändern sich Filter, Pegel und Richtung am laufenden Klang. Beim Laster sitzt der Schallaustritt auf der zugewandten Blechfläche, damit die Karosserie den eigenen Motor nicht abschirmt. Die Drehzahl folgt der Fahrt. Rolle, Band und fallendes Bündel benutzen denselben Bewegungsverlauf wie die sichtbaren Objekte. Beim misslungenen Stempelschlag sind die Platte, der Aufschlag auf Beton und die zurückschnellende Feder getrennt hörbar.

`tedPosition` in [layout.js](layout.js) liefert die Position für die Pfoten auf nassem Asphalt, im Metallschacht und auf dem Stahlrost, den Ruf, das Halsband am Leitstand und das Schnurren am Kiosk. Während Teds Sprung bleiben die Pfoten stumm. Beim Blick zurück von der Galerie schnurrt er kurz. Die Werksuhr tickt aus der Richtung des nahen Zifferblatts. Die fünf frisch gedruckten Exemplare rascheln zeitversetzt bei der Ausgabe. Die Abfahrt folgt dem Beladen.

## Die fünf Sondereinsätze

Jede Karte hat eine eigene [Partitur](audio/fahrplan.js) mit acht Takten, Grundtönen, Bassfigur und Antwortstimme. Mit dem Fortschritt kommen Gegenstimmen dazu. Im Kampf wechseln Schlagzeug und Bass in eine dichtere Begleitung. Jede der fünf sechssekündigen Abschlussfahrten bekommt eine eigene Schlusswendung. Die vier letzten Töne beginnen erst nach vier Sekunden. So bleiben das ungeschnittene Interview und die anderen Schlussworte frei.

| Stück | Takt und Tempo in Vierteln pro Minute | Ort und charakteristische Schichten |
| --- | --- | --- |
| Aufzug nach oben | 4/4 · 103 | Celesta über E-Piano. Im Turm summen die Leuchten bis zum Stromausfall. Luft pfeift durch zerstörte Scheiben. Die Seile laufen auf der einen Seite der Kabine, der Motor dreht beim Anfahren hoch. Auf dem Dach rauscht der Wind durch die Abspannung. Die Spule läuft an und der Korrektor ist auf dem Originalband zu hören. |
| Rangiergang | 4/4 · 122 | Marimba und kurze Messingstösse. Die beiden Drehgestelle schlagen nacheinander über die Schienenfugen. Druckluft begleitet die Türen, der Stromabnehmer knistert beim Funken. Die Weichenzungen rasten ein. Im Finale folgt das Rollgeräusch der Neun bis zur Bremse am Abstellgleis. |
| Halbe Fahrt | 6/8 · 90 | Holzbläser und Cello. Wellen an der Kaimauer, Möwen, Schiffshorn, ein langsamer Diesel an Bord des Frachters und das schneller drehende Beiboot. Die Winde läuft nur beim Drehen. Die Kette schlägt beim Anziehen und beim Einrasten an. |
| Unter der Sihl | 7/8 · 113 | Kurze Cellobögen und versetzte Marimba. Verladung und Postbahn führen in die Druckkammer. Die Ventile zischen, die Leitung füllt sich. Das Laufgeräusch der Kapsel wandert mit ihr. An den Rohrweichen klackt der Verschluss. |
| Gegenbuchung | 5/4 · 84 | E-Piano und Celesta. Ein leises Lüftungsgeräusch, die Uhr an der Wand und das Register lassen Raum für die schweren Riegel. Beim Abgleich und im Kundensaal bestätigen aufsteigende Töne die Anzeige. |

[einsatzklang.js](audio/einsatzklang.js) ordnet den 51 Arbeitsschritten eigene Kombinationen aus Kontakten, Maschinen und Rückmeldungen zu. Entfernte Tore haben ihren eigenen Schallort. `tramPose`, `boatPose` und `tubePose` in [extras.js](extras.js) liefern die Positionen von Wagen, Boot und Kapsel für Bild und Ton. Die Simulation liefert die Stellung der Liftkabine. Die räumliche Mischung verwendet zwölf weitere Reflexionsprofile. Der Regler für Dialog steuert auch den Sprechfunk und das Originalband.

Beim manuellen Druck des Fahrbefehls, der Druckprüfung und am Kran zählen die tatsächlich zurückgelegten Schritte am Rad. Solange die Bedienung die Spieluhr anhält, bleiben diese Geräusche und die Dialoge hörbar. Die Musik und der übrige Spielton blenden aus. Ein Abbruch oder Ortswechsel gibt die laufende Winde frei.

In der Kampagne haben Laras Hinweis nach dem dritten Beleg, der Türcode, Dianas Deckung am Posttor, die geöffnete Abkürzung und das Kleingedruckte am Kiosk eigene Sprachaufnahmen.

## Hörbare Deckung

[Die Geräuschfenster](soundscape.js) folgen der gespeicherten Spielzeit. `noiseAt(s,p)` ermittelt am Ort des Schrittes oder Schusses die Stärke zwischen 0 und 1. Überlagern sich zwei Quellen, zählt die stärkere. `noiseCue` liefert ab 0,34 den Namen der Quelle für die Anzeige. Die Lautstärkeregler des Geräts beeinflussen das Gehör der Wachen nicht. Beim Laden oder nach einer Lesepause setzt ein bereits laufender Effekt an der passenden Stelle der Aufnahme ein.

| Einsatz | Wann die Umgebung Geräusche verdeckt |
| --- | --- |
| Turm | Auf dem Dach dauert eine Böe 3,18 s. Vor der Fahrt läuft am Schacht das Gegengewicht an. Beim Fahren folgt der Motor der Geschwindigkeit der Kabine. |
| Depot | Während der Rangierfahrt zählt der Abstand zum Wagen. Hält die Lichtschranke die Tram an, entfallen Rollgeräusch und Maskierung. |
| Hafen | Das Schiffshorn trägt weit über das Becken. Die Krankette schlägt abwechselnd auf beiden Seiten an. |
| Posttunnel | Die Ventile lassen abwechselnd Druck ab. In der Verladung und bei der Sortierung übertönt das Anschlagen der Sendungen die Tritte. |
| Bank | Wenn das Zählwerk anläuft, sind Schritte in seiner Nähe schwerer zu orten. Auf dem Marmor der Schalterhallen reicht ein Tritt sonst 48 % weiter. Vier eigene Absatz- und Ballenklänge erhalten je zwei Raumantworten bei freier Kapazität. |

An den fünf Handventilen verdeckt der erste 2,49 s lange Druckstoss zusätzlich Geräusche. Die Wolke verdeckt sechs Sekunden lang die Sicht. Das Rollen der verschiebbaren Deckung folgt ihrem Weg und setzt bei einer blockierten Spur aus. Ein ausgeschalteter Stromkreis nimmt auch das Summen der örtlichen Leuchten aus der Mischung.

Die Partituren nehmen sich bei hörbarer Deckung zurück. Geducktes Schleichen in ruhigen Abschnitten reduziert die Instrumentierung. Bei höchstens 25 Lebenspunkten setzt ein tiefer Doppelschlag ein. Während eine Wache funkt, antworten Messing und Felge. Warnsignale bekommen selbst bei 40 gleichzeitig laufenden Schüssen noch zwei Plätze.

## Schäden und Lesepause

Das Versandtor gibt zuerst einen Zweiklang von sich. Beim Schliessen sinkt die Tonhöhe des Motors, beim Öffnen steigt sie. Die Lichtschranke stoppt das Rattern der Lamellen auch mitten in der Fahrt. Der schwere Anschlag kommt getrennt dazu. Der Korrektor kann die Stempelplatte in einen Arbeitstisch schlagen. Dann klingen die Metallplatte und das nachgebende Holz zusammen.

Beim Durchschuss einer Scheibe folgen auf den kurzen Riss viele zeitlich versetzte Splitter. Eine beschädigte Leuchte knistert, bevor das Glas zerfällt. Ihr Vorschaltgerät verstummt und gegebenenfalls übernimmt die nächste intakte Leuchte. Der erste Treffer auf einer Papierrolle reisst einzelne Fasern, der zweite löst die äussere Lage und bringt den hohlen Kern zum Schwingen. Für jede dieser vier Reaktionen und für Schritte auf dem Stahlrost liegen vier eigene Varianten vor.

Für Schall aus anderen Räumen gilt dieselbe Sichtprüfung wie für die Spielfiguren. Eine ausgeschlagene Scheibe, eine dünner gewordene Rolle oder ein angehobenes Tor kann den Weg freigeben. Glas, Holz, Papier, Metall, Fliesen und Beton haben unterschiedliche Durchlasspegel und Tiefpassfrequenzen. In grossen Hallen kommt bei geringer Last eine späte dritte Schussreflexion hinzu. Die Höhenlage eines Tritts beeinflusst sein Spektrum. Ein Einschlag wird mit der Entfernung leiser und kürzer. Sein Einsatz folgt der Schalllaufzeit mit 343 m/s bis zu einer Obergrenze von 96 ms.

Beim Öffnen einer Akte, des Leuchttischs oder des Schlosses blenden die Spielgeräusche und die Musik aus. Die Spieluhr steht still, der Audio-Kontext läuft weiter. Ein gesprochener Satz kann zu Ende gehen. Papier, Schloss und Kamera bleiben über einen eigenen Zweig des Effektreglers hörbar. Beim Schliessen setzt die Partitur zur aktuellen Spielzeit wieder ein. Ein echter Fokusverlust hält den ganzen Kontext an.

## Gespräche und vier Ausgaben

In der Pförtnerloge spricht Diana über den fehlenden Eintrag für ihren Vater. Lara erklärt im Fotolabor, wer das Bild beschnitten hat. Im Versand erkennt Diana den Tourenstempel. Alle drei Gespräche verwenden dieselbe Spielpause wie der Leuchttisch. Eine Entscheidung ist bereits während der Frage möglich. Die Antwort übernimmt den Sprachkanal und der Spielton kehrt zurück.

Für die vier Ausgaben gibt es je einen eigenen Dialog beim Druckbeginn und ein Schlusswort am Kiosk. «Ein Exemplar, bitte» und Dianas Antwort bleiben in allen vier Fassungen erhalten. Der zweite Teil beginnt nach 5,95 Sekunden. Die Tabelle gibt die berechneten Sprechblasenzeiten einschliesslich Vorlauf, Mindestanzeige und Nachlauf an. Bis zum Abspann bleiben dafür 4,05 Sekunden.

| Ausgabe | Beim Druckbeginn | Am Kiosk ab 5,95 s |
| --- | ---: | ---: |
| Die echte Ausgabe | 4,123 s | 3,338 s |
| Die erste Zustellung | 4,431 s | 2,036 s |
| Mit eigenem Namen | 4,028 s | 2,620 s |
| Die offene Redaktion | 5,991 s | 2,600 s |

Die Aufnahme des Korrektors, die beiden Entdeckungen an Teds Halsband und die fünf Fundstücke der Sondereinsätze haben eigene Sprachzeilen. Bei der Erweiterung um 33 Sätze wurden die PCM-Daten und Positionen der bisherigen 69 Aufnahmen byteweise mit `e0ff3fc` verglichen und unverändert übernommen.

## Herkunft

- [presswerk.py](audio/presswerk.py) erzeugt sämtliche 237 eigenen Effekt- und Instrumentenaufnahmen einschliesslich Raumtexturen. [werk.wav](audio/werk.wav) enthält PCM mit 32 kHz, 16 Bit und einem Kanal. [werk.js](audio/werk.js) verzeichnet die Samplegrenzen. Das Skript verwendet NumPy, Hüllkurven, Resonanzmodelle, Tonhöhenverläufe, gefiltertes Rauschen und deterministische Varianten. Es benötigt kein Ausgangssample.
- Korrex, gedämpfte Korrex, Lettern, Falke, Setzer, Randnotiz, Walze und Spalte haben je vier separat gerenderte Takes. Die Doppel-Korrex verwendet beide Pistolen versetzt. Die Sehne hat eine ausklingende harmonische Reihe, die Flinte mehrere gestaffelte Rauschbänder, das Gewehr eigene verzögerte Echos. Der Aufschlag des Bolzens entsteht beim Kontakt im Spiel. Trommel, Ladegriff, Repetieren und Hülsen werden getrennt ausgelöst. Ein leeres Magazin trifft nach 380 ms auf dem Boden auf. Bei einem taktischen Wechsel hört man den Stoff der Magazintasche. Das Rollenpaar der Schnellzug-Armbrust erklingt beim Spannen und beim Abschuss. Die Mündungsbremse des Sturmkarabiners bekommt zwei kurze, leicht versetzte Druckstösse.
- [stimmen.py](audio/stimmen.py) vertont die 102 gesprochenen deutschen Zeilen aus [dialogue.js](dialogue.js) lokal mit Piper 1.9.2. Mit `--ergaenzen` übernimmt es die bereits vorhandenen Aufnahmen bei unverändertem Wortlaut. [satz.wav](audio/satz.wav) enthält Mono-PCM mit 16 kHz, [stimmen.js](audio/stimmen.js) den Index nach Rolle und Wortlaut. Die Rollenstimmen beruhen auf den Modellen de_DE-thorsten-high und de_DE-kerstin-low. Ihre lokal geprüften Modellkarten nennen [Thorsten-Voice](https://github.com/thorstenMueller/Thorsten-Voice) und [dataset-voice-kerstin](https://github.com/rhasspy/dataset-voice-kerstin) mit CC0. Diana und Lara haben unterschiedliche Geschwindigkeit, Lage und Filterung. Der Korrektor hat eine tiefe Maskenresonanz, die Wache einen schmalen Funkkanal. Es wurden keine Personenstimmen nachgeahmt. Die Modelle gehören nicht zur Auslieferung.
- Ted verwendet die lokalen Ausschnitte mew, mrr und purr von Kerzoven aus [Cat Purr & Meow](https://opengameart.org/content/cat-purr-meow), CC0 1.0, über [clips.js](../assets/audio/clips.js). Siehe [Credits](../assets/audio/CREDITS.txt). Die übrigen Sprach- und Effektclips dieser gemeinsamen Sammlung werden nicht abgespielt.

## Mischung und Prüfung

Die Regler für Gesamtpegel, Musik, Effekte und Dialog wirken auf getrennte Busse. Gesprochene Zeilen senken Musik, Raum und Nebengeräusche ab. Eigene Schüsse und Warnungen haben Vorrang, unter Last werden zuerst leise Reflexionen verworfen. Maximal 42 Einzelquellen stehen neben separat verwalteten Atmosphärenschleifen. Kompressor und eine weiche Spitzenbegrenzung liegen vor der Hauptlautstärke. Die beiden PCM-Bänke laden bereits vor dem ersten Schuss. Der erste Nutzerkontakt entsperrt die Ausgabe und startet die Dekodierung der drei Katzenlaute.

Vom Stammverzeichnis der Spielbibliothek aus ausführen. Die Browserprüfung benötigt Python, Playwright und lokal installiertes Chrome.

~~~powershell
node fehldruck/tests/audio-bank.mjs
node fehldruck/tests/audio-fenster.mjs
node fehldruck/tests/revier.mjs
python -B -X utf8 fehldruck/tests/audio.browser.py --gpu
python -B -X utf8 fehldruck/tests/panels.py --gpu
node fehldruck/tests/audio-bank.mjs --blind "$env:TEMP\fehldruck-hoerprobe.wav"
~~~

Die optionale Blindprobe schreibt sieben zufällig angeordnete Schüsse mit jeweils zwei Sekunden Platz. Der Lösungsschlüssel steht in der gleichnamigen Datei mit angehängtem .txt. Bereits bestehende Dateien werden geschützt.

Die technische Prüfung am 19. Dezember 2026 ergab für den untersuchten Stand folgende Resultate.

| Prüfung | Ergebnis |
| --- | --- |
| PCM-Grenzen, Inhalt, vier verschiedene Takes, Wortlautindex, Einsatz der Instrumente und Maschinenstille | Bestanden. 237 eigene Klänge und 102 gesprochene Zeilen. Die grösste gemessene Verzögerung bis zur Amplitude 2000/32768 in den Schussdateien betrug 0,281 ms. Dies misst den Dateianfang, die Audiolatenz des Geräts ist separat. |
| Chrome 159.0.8154.108, Desktop 1366 × 768 und emuliertes Mobilformat 740 × 360 | Bestanden. Alle 342 Clips einschliesslich Ted geladen. Die Prüfung ordnete jedem gesprochenen Satz seinen Web-Audio-Puffer mit korrekter Länge, Abtastrate und Rolle zu. Zwei einzeln abgegriffene Kanäle am Desktop, Mono bei 9 % Hauptpegel im Touchformat. Beim Signal von rechts betrugen die gemessenen Effektivwerte links 0,035, rechts 0,258 und im separaten Monotest 0,016. |
| Laufende Gespräche | Bei allen sechs Entscheidungen aus Loge, Fotolabor und Versand war der Ausgangspegel während der Frage messbar. Die frühe Auswahl stoppte jeweils deren Quelle und startete die richtige Antwort. Die Prüfung lief in beiden Kanalformaten. |
| Last und Wiederholung | Bestanden. In der Kampagne und auf jeder zusätzlichen Karte starteten nach 90 konkurrierenden Metallkontakten alle acht angeforderten Spielerschüsse sowie die Warnung. Obergrenze 42 eingehalten. Nach drei Neustarts am selben Ort in der Kampagne jeweils fünf Atmosphärenschleifen. |
| Geräuschfenster und Waffen | Die Node-Prüfung erfasste alle sieben periodischen Fenster sowie Liftfahrt, stehende Tram, Dampf, Wagenstopp und Marmor. Chrome prüfte beide Varianten, Magazintasche und Aufschlag, drei Startzeiten pro Marmortritt, den Wiedereinstieg in fünf laufende Aufnahmen sowie zwei Warnsignale nach 40 Schüssen. |
| Fünf Sondereinsätze | Die Klangprüfung durchlief 51 Bedienstellen, fünf Partituren mit Kampfwechsel, die handbetätigten Räder und alle Schlussfahrten in simulierten Zeitschritten. Die fünf Schlussdialoge dauern einschliesslich Einblendung zwischen 2,52 und 3,87 Sekunden. |
| Zusätzliche Reflexionen | Turmhalle 52 ms, Archiv 19 ms, Kabine 11 ms, Dach 113 ms, Depot 67 ms, Stellwerk 23 ms, Zoll 26 ms, Kai 107 ms, Postverlad 46 ms, Tunnel 81 ms, Banksaal 48 ms und Tresor 32 ms. |
| Dauer bis zur ersten Schussreflexion | Strasse 96 ms, Hof 61 ms, Rotation 42 ms, Büro 16 ms, Treppenhaus 28 ms, Versand 33 ms, Falzwerk 45 ms. Gemessen an den Startzeiten der Audioquellen. |
| Lesepause | Die Welt und die Musik blendeten beim Lesen aus. Die laufende Sprachquelle blieb bis zur Rückkehr aktiv. Die Testfolge enthielt einen zusätzlichen Stopp und Neustart des Kontexts. |
| Hindernisse und Treffer | Die Grenzfrequenz für den Testkontakt stieg hinter der zerbrochenen Scheibe und dem geöffneten Versandtor von 2,17 bzw. 1,25 auf jeweils rund 14,09 kHz. Der Motor hielt auf das Stoppsignal hin an. Der Treffer in 24 m Abstand wurde mit rund 70 ms Verzögerung angesetzt. |
| Drei Schüsse in einem Bild | Für Spieler und Gegner je 72 ms Abstand zwischen den angeforderten Startzeiten der Web-Audio-Quellen. Die erste nach Pause neu ausgelöste Quelle startete ohne aufgelaufenen Vorlauf. |
| Verdeckung und Richtung | Der Tiefpass für denselben Metallkontakt lag mit geschlossenem Annahmetor bei rund 1,25 kHz, nach dem Öffnen bei 14,09 kHz. Beim Wechsel hinter eine Wand sank die Grenzfrequenz des laufenden Bandes von rund 15 auf unter 2 kHz. Nach Drehung um 180 Grad wechselte Teds Halsband die Stereoseite. |
| Menschliche Blindprobe, Bewertung der Aussprache und Lautsprecher eines echten Telefons | Nicht geprüft. Pegel, Dateiunterschiede und gestartete Quellen belegen keine subjektive Verständlichkeit. |

Nur für eine Neuproduktion der ausgelieferten Dateien werden NumPy, Piper und beide lokalen ONNX-Modelle mit Konfigurationsdateien benötigt. Die Sprachsynthese kann bei einer erneuten Aufnahme leicht abweichen.

~~~powershell
python -B -X utf8 fehldruck/audio/presswerk.py
python -B -X utf8 fehldruck/audio/stimmen.py $env:THORSTEN_ONNX $env:KERSTIN_ONNX --ergaenzen
~~~
