# LEFT 4 TED · Befunde und Bearbeitungsstand

**18. Dezember 2026** · [Spiel](index.html) · [Aktuelle Ergebnisse](TESTS.md#balance-und-neue-infizierte) · Arbeitsplan (lokales Arbeitsdokument)

Die Punkte 01 bis 11 sind im Spiel und in der Offline-Datei integriert. Punkt 09 betrifft die Wahl in der Westgalerie. Übereinander begehbare Stockwerke und mitfahrende Lifte bleiben mögliche spätere Ausbauten. Beim [früheren Feinschliff](TESTS.md#feinschliff-vom-18-dezember) gewann die Gruppe auf Normal ohne eigene Angriffe bei 60 Hz sechs von neun Durchgängen. Nach Einbau der Zufallsereignisse gelangen in der historischen Vergleichsreihe neun und mit der regulären Auslosung acht von neun Siegen. Im Spital und am Berg gewannen die Bots bei 60 Hz in beiden Reihen alle Durchgänge.

**Balance** · Die [vier Runden](BALANCE.md) sind integriert. Die [aktuelle Messreihe](TESTS.md#balance-und-neue-infizierte) trennt die drei Spielweisen, beide Frequenzen und die offenen Zielwerte. Das Handbuch stellt neun Gegnertypen vor.

Offen bleiben der Schutz des Solo-Spielstands bei einem Kampagnenwechsel, die Erkennung durch Menschen und die Prüfung auf echten Geräten mit einer Vierergruppe. Der technische Teil der Schlussprüfung ist im [Prüfbericht](TESTS.md) festgehalten.

## Ausgangsbefunde vom 17. Dezember 2026

Die folgenden Beschreibungen und Messwerte dokumentieren die damalige Version. Die Häkchen zeigen, welche Vorschläge seither umgesetzt wurden.

## 1 · Zuerst beheben

- [x] **01 · Bots wechseln beim Heilen ständig die Ausrüstung.** Im Sonnenhof, Normal, Startwert 7342, erzeugten die Bots auf dem Lauf ohne eigene Angriffe 405 Wechsel. Lara wechselte in der Spielsekunde ab 58 s allein 56-mal zwischen Uzi und Verband. In einer zweiten Szene ohne Gegner lief Martin mit 25 Lebenspunkten an Diana vorbei. Sie wechselte in fünf Sekunden 30-mal und heilte ihn nicht. Blieb er stehen, versorgte sie ihn einmal von 25 auf 89 Punkte. Jeder Wechsel kann auch einen Ton auslösen.

  In [sim.js](sim.js) wählt `bot` den Patienten bei jedem Schritt neu innerhalb von 2,15 m. Die laufende Behandlung erlaubt in `help` bis zu 2,4 m. Den begonnenen Versuch über diese Spanne halten, nach einem echten Abbruch kurz warten und bei Gefahr wieder kämpfen. **Prüfung** · In beiden Szenen bei 30 und 60 Hz darf kein Wechsel in unmittelbar aufeinanderfolgenden Schritten entstehen. Nach dem Anhalten muss die Hilfe zuverlässig gelingen.

- [x] **02 · Maus und Touch auf demselben Gerät unterstützen.** Bei emulierter Maus mit zehn Berührungspunkten zeigte das Spiel die Touch-Tasten und forderte auch nach Mausklick keine Mausbindung an. Freies Umsehen per Maus fällt damit aus. Beim reinen Mausprofil funktionierte es. [input.js](input.js) aktiviert anhand von `maxTouchPoints` den Touch-Modus, der `lock` blockiert.

  Zwischen echter Maus- und Fingereingabe umschalten und eine manuelle Auswahl anbieten. **Prüfung** · Auf derselben Seite mit Maus starten, per Finger drehen und nach einem Mausklick wieder frei zielen. Dabei dürfen weder ein Schuss noch eine Bewegung hängen bleiben. Im [HUD-Test](../tests/left-4-ted-hud.browser.py) die erkannten Eingabegeräte protokollieren.

## 2 · Spielgefühl und Gegner

- [x] **03 · Der eigene Beitrag soll auf Normal häufiger entscheidend sein.** Die Bots erledigten in den neun Läufen ohne eigene Angriffe 1 799 Infizierte. Das Team ging insgesamt viermal zu Boden und wurde viermal wieder aufgerichtet. Die Figur lief weiter, bediente Ziele und konnte helfen. Sie stand nicht untätig herum. Zuerst die Heilung korrigieren, dann dieselben Läufe wiederholen. Bei Bedarf Fernfeuer und gleichzeitige Zielerfassung der Bots anpassen. Schnelle Hilfe bei Griffen erhalten. Siegquote, Schaden, Befreiungszeit und verbrauchte Vorräte gemeinsam vergleichen.
- [x] **04 · Aufgeblähten und Trauernde im normalen Lauf besser zur Geltung bringen.** In den 36 aktiven Kapiteln erfasste die Simulation 41 Aufgeblähte und drei Ansätze zum Sprühen. Bei 19 Trauernden gab es einen ersten Ausfall. Der [Testläufer](../tests/left-4-ted-driver.js) vermeidet bewusst das direkte Zielen auf die Trauernde. Die Zahlen belegen weder einen Fehler noch zu wenig Schaden. Beim Aufgeblähten einen gedeckten Zugang mit kurzer Vorwarnung erproben. Die Trauernde an eine hörbare Engstelle mit sicherem, längerem Umweg setzen. Je Szene ruhiges Passieren, Provokation und Gegenwehr vergleichen. Den Schaden von 58 auf Normal vorerst beibehalten.
- [x] **05 · Zwischenziele abwechslungsreicher gestalten.** Alle neun Kapitel vor den Finales enthalten mindestens eine zeitgesteuerte Verteidigung. Der Ablauf in [world.js](world.js) und `taskStart` in [sim.js](sim.js) ähnelt sich trotz verschiedener Schalter. Im Atrium könnte das Team die Lieferzone während der Öffnung wechseln, im Sägewerk die Brücke von zwei Positionen aus sichern und im Tunnel zwischen Rauchabzug und einem längeren Fluchtweg wählen. Jede Lösung muss allein mit Bots funktionieren.
- [x] **06 · Den drei Finales einen eigenen Rhythmus geben.** Weiche, Landekreis und Bremse unterscheiden sich bereits. Alle drei folgen jedoch einer 48-Sekunden-Vorgabe mit Verstärkung bei 35 und 67 Prozent. In den aktiven Läufen dauerten die kompletten Schlusskapitel rund 107 bis 108 Sekunden. Für die Lok einen Stellungswechsel entlang der Gleise, für den Heli wechselnde Anflugseiten und für die Gondel eine frühe Bremsfreigabe mit riskantem Rückweg erproben. Dabei den gemeinsamen Einstieg und die Koop-Rückkehr in jeder Phase erhalten.

## 3 · Karten, Optik und Ton

- [x] **07 · Technikräume erkennbar machen.** Die Bilder Rangierfeld 05, Station Süd 08 und Bergstation 06 zeigen ähnliche Lüfterkästen, Hallenböden und freie Flächen. Dem Stellwerk ein beleuchtetes Gleisbild geben, dem Spital eine abgetrennte Notstromversorgung und der Bergstation ein grosses sichtbares Seilrad. Die Maschinen sollten auch unterschiedliche Deckung bieten. Ortswechsel ohne eingeblendete Namen prüfen.
- [x] **08 · Wohnräume und Schauplätze beleben.** Sonnenhof 04, Altstadt 03 und Eichenalp 06 wiederholen gedeckte Tische und ähnliche Lampen. Die Wohnung könnte einen halb gepackten Esstisch zeigen, das Restaurant einen blockierten Servicegang und das Hotel eine improvisierte Sammelstelle mit Skigepäck. An Wänden und Möbeln vor allem Kanten, Nutzungsspuren und Kontaktschatten verbessern. Anschliessend bei beiden Grafikstufen mit und ohne Lampe vergleichen.
- [x] **09 · Die vorhandenen Umwege spielerisch aufwerten.** Alle zwölf Kapitel haben bereits Kehren und Verzweigungen. Der Warenlift öffnet einen Durchgang. Im Atrium erlaubt [world.js](world.js) pro Grundposition nur eine Bodenhöhe. Zuerst die bestehende Westgalerie zu einer erkennbaren Wahl zwischen guter Schussposition und schnellem Zugang zum Nachschub machen. Echte übereinander begehbare Galerien und mitfahrende Lifte wären ein grösserer Ausbau von Navigation, Sicht und Kollision.
- [x] **10 · Räume und Maschinen hörbar unterscheiden.** [audio.js](audio.js) behandelt in `ambience` sämtliche Innenräume von Gleis sieben, Station Süd und Die Galerie mit demselben erhöhten Hallpegel. Tür und Auftrag teilen einen Klang. Hall und Dämpfung nach tatsächlichem Raumtyp wählen, etwa Zugabteil, Bahnhofshalle, Krankenzimmer und Tunnel. Für Rolltor, Lift und Brücke getrennte Anlauf- und Endgeräusche ergänzen. In einer ruhigen Strassenszene eine ferne Sirene erproben. Die Warnung eines Angreifers hinter der Gruppe muss in jeder Mischung erkennbar bleiben.
- [x] **11 · Warnungen und Stimmen getrennt regelbar machen.** Im Moment regelt «Effekte» auch Teamstimmen und Gegner. Die kurzen Richtungsangaben aus [play.js](play.js) erscheinen nur bei vollständig stummen Effekten. Eigene Regler für Sprache und Gegner sowie zuschaltbare Richtungsangaben bei laufendem Ton anbieten. An einer Szene mit Hilferuf und gleichzeitigem Angriff von hinten prüfen, ob beide Informationen erfassbar sind.
- [ ] **12 · Den einzigen Spielstand vor versehentlichem Ersetzen schützen.** Beim Start von Station Süd ersetzte [main.js](main.js) den gespeicherten Sonnenhof-Einstieg ohne Hinweis. Das entspricht der [Anleitung](README.md#fortschritt). Vor einem Wechsel den bisherigen Einstieg mit Kapitel und Figur anzeigen und bei Bedarf bestätigen lassen. Alternativ je Kampagne einen Einstieg speichern und vorhandene Daten übernehmen. Überleben und Koop dürfen den Solo-Einstieg weiterhin nicht verändern.

## 4 · Noch zu prüfen

- [ ] **13 · Gegnererkennung mit Menschen.** Im [Prüfplan](INFIZIERTE.md#abnahme) stehen die Ziele für zwölf Meter, Bild allein, Ton allein und volles Gefecht. Je Typ mindestens 8 von 10 Bildern und 5 von 6 Geräuschen richtig zuordnen, höchstens ein Fehlalarm bei sechs Kontrollen. Verwechslungen, Richtung und Dringlichkeit getrennt erfassen. Kopfhörer und Lautsprecher vergleichen. Der technische Nachweis eines Signals beantwortet diese Fragen noch nicht.
- [ ] **14 · Echte Geräte und eine Vierergruppe.** Auf einem Android-Gerät nach längerer Spielzeit Bildrate, Wärmeentwicklung, Drehen, gleichzeitiges Zielen und Feuern prüfen. Eine vollständige Koop-Kampagne mit vier Personen und schwankender Verbindung spielen. Rollenwechsel, Aufhelfen, Wiederverbindung während eines Griffs und den gemeinsamen Einstieg protokollieren.
- [x] **15 · Technische Schlussabnahme 4B nach den Korrekturen.** Die bestehende Prüfliste (lokales Arbeitsdokument) mit unveränderten Startwerten durchlaufen. Den Balancevergleich zusätzlich bei 60 Hz ausführen, wie im lokalen Spiel und im Koop-Dienst. Pro Kapitel eine aussagekräftige Gefechtsaufnahme auswählen. Bei «Letzter Halt» verdeckt in Bild 09 ein Pfeiler das Ziel. Erst nach dem Vergleich Vorschauen aktualisieren.

## Belege und Grenzen

| Automatisierte Kampagnen auf Normal | Ohne eigene Angriffe | Mit eigenen Angriffen |
| --- | ---: | ---: |
| 30 Hz · je drei Startwerte pro Kampagne | 8 von 9 gewonnen | 9 von 9 gewonnen |
| 60 Hz · dieselben Startwerte | 9 von 9 gewonnen | 9 von 9 gewonnen |
| 60 Hz · mittlere Laufzeit als Median | 5 min 14 s | 4 min 59 s |
| 60 Hz · zu Boden gegangen im ganzen Team | 4-mal | 0-mal |

Der Vergleich verwendet 9137, 7342 und 1925 zuzüglich Kapitelindex. Bei 30 Hz lief [die bestehende Prüfung](../tests/left-4-ted-balance.cjs). Die zusätzliche Messung bei 60 Hz verwendet dieselbe Wegsteuerung und dieselben Zeitgrenzen. Der Läufer kennt den kürzesten Weg zum Ziel und zielt automatisch. Die Zeiten sind daher keine Schätzung für einen ersten Durchgang mit Menschen.

**Erneut bestanden** · 63 Einzelprüfungen für Simulation, Finale, Karten und Netzwerk, Offline-Dateiabgleich, Tonprüfung, Feldhandbuch und drei lokale Koop-Rückkehrszenen. Alle zwölf Kapitel lieferten acht Blickwinkel und je eine Kampfaufnahme. Der unveränderte HUD-Test scheiterte zweimal am Desktop mit sichtbarer Touch-Aktion und bestand beim dritten Lauf. Die Ursache für das wechselnde Testergebnis ist offen. Das gesondert emulierte Maus-und-Touch-Profil zeigte den Fehler aus Punkt 02.

Die lokale Bildübersicht und die Messdateien liegen neben der Website unter `Left-4-Ted-Pruefung-20261217/Spielpruefung/Analyse-nach-4A-2238/index.html`. Dort befinden sich auch `Normal60.cjs`, `Botspur.cjs`, `HeilenDiana.cjs` und `Eingaben.py`. Sie werden aus dem Stammverzeichnis von `spasswebsite` gestartet. Die Aufnahmen sind kein Bestandteil des Downloads.
