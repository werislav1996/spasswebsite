# LEFT 4 TED · Abwechslung in den drei Kampagnen

**Umgesetzt am 18. Dezember 2026 · Drei Kampagnen mit zwölf Kapiteln**

[Spiel öffnen](index.html) · Arbeitsplan (lokales Arbeitsdokument) · [Anleitung](README.md#wege-durch-ried) · [Laufwege](previews/wege.svg) · [Prüfbericht](TESTS.md#zufallsereignisse) · [Technik](technik.md)

## 1 · Was sich beim nächsten Durchgang ändert

Auf **Gleis sieben** kann eine liegen gebliebene Tram eine der beiden Gassen versperren. Im Wartesaal lohnt sich der Umweg, wenn das Vorratsschild leuchtet. Wer durch das Gepäckzentrum läuft, hört vielleicht Schritte hinter den Koffern. Im nächsten Einsatz bleiben beide Gassen offen und im Zug piept ein defekter Sensor.

Alle sechs Änderungen gelten in der Solokampagne, in der Offline-Datei und im Koop. Die [Simulation](sim.js) plant mögliche Ereignisse und prüft beim Spielen, welche davon gerade sicher sind. Der Modus Überleben behält seine eigenen Wellen und offenen Zugänge. Die festen Waffen, regulären Vorräte, Autoalarme, Zusatzpulte und drei Rettungsabläufe bleiben erhalten.

## 2 · Häufigkeit und Grenzen

Die Ziehungen gelten für alle vier Schwierigkeitsgrade. Eine Kampagne umfasst vier Kapitel. Ein neuer Durchgang zieht die Kapitelvarianten einmal. Wo zur Laufzeit keine sichere Gelegenheit entsteht, entfällt das betreffende Ereignis.

| Element | Ziehung | Was die Gruppe merkt |
| --- | --- | --- |
| Seltenes Ausrüstungslager | 65 % je Kampagne, höchstens ein Lager | Ein sonst gewöhnlicher Nebenraum lohnt den Umweg. |
| Überraschung von zwei Seiten | 25 % je geeigneter regulärer Horde, höchstens einmal pro Kapitel | Die zweite Gruppe fällt der ersten zeitversetzt in die Flanke. |
| Hinterhalt im Gebäude | 35 % je Kapitel mit geeignetem Raum, höchstens einmal | Eine kleine Gruppe wird aus der Deckung aktiv. |
| Wellen und Ruhephasen | Bei jeder freien Angriffswelle | Kurzer Vorstoss, gestaffelter Angriff oder längere Atempause. |
| Blockierter Weg | 60 % je Kampagne, höchstens eine Verzweigung | Eine erkennbare Sperre lenkt das Team durch die andere Gasse. |
| Seltenes Ereignis | Je Kampagne 20 % Stromausfall, 20 % Alarm, 60 % keines | Ein lokaler Zwischenfall mit Vorwarnung und klarer Reaktion. |

**Verteilung** · Zuerst die Kampagnenereignisse ziehen, danach pro Treffer ein geeignetes Kapitel und einen zulässigen Ort wählen. Jeder zugelassene Ort erhält anfangs dasselbe Gewicht. Stromausfall und Zufallsalarm sind gegenseitig ausgeschlossen. Lager und Wegsperre dürfen im selben Kapitel liegen, falls das Lager über den freien Weg erreichbar bleibt. In einem Kapitel mit seltenem Ereignis entfällt der geplante Innenraumhinterhalt. Pro Kapitel höchstens zwei besondere Gefahrensituationen, nie gleichzeitig. Ein Lager und eine beim Start feststehende Sperre zählen dabei als Kartenmerkmale.

**Schutz vor Kettenreaktionen** · Keine neue Gefahr in den ersten 15 Sekunden, im Schutzraum, beim Bedienen eines Pults, während einer Verteidigung oder ab dem Rettungsruf. Eine Figur am Boden oder im Griff, ein aktiver Koloss, eine jagende Trauernde, eine Markierung oder ein laufender Alarm sperren neue Zufallsangriffe. Bei `director.pressure >= 0.55` ebenfalls aussetzen. Nach dem Ende einer besonderen Gefahr oder einer Missionswelle mindestens 15 Sekunden bis zur nächsten besonderen Gefahr.

**Vorrang** · Laufende Rettung und Missionsaufgaben vor ausgelöstem Autoalarm oder Markierung, danach die neuen Zwischenfälle, zuletzt die nächste freie Welle. Ein vom Team ausgelöster Alarm oder eine Markierung läuft wie bisher weiter. Er verwirft eine noch ausstehende Zufallsverstärkung. Bereits sichtbare Gegner bleiben. Bei gleichzeitigen Auslösern entscheidet die Simulation einmal pro Schritt. Ausgefallene Angriffe werden später nicht nachgeholt.

## 3 · Spielregeln der sechs Änderungen

### A · Seltene Räume mit guter Ausrüstung

- Bestehende Nebenräume erhalten eine zweite Ausstattung mit ortstypischem Einsatzschrank, geöffneten Transportkisten, Gebrauchsspuren und einer kleinen, erkennbaren Lichtquelle. Ein Hinweis am Zugang ist auch ohne aktive Taschenlampe sichtbar. Ein normaler Raum zeigt keinen falschen Fundhinweis.
- Ein Fund enthält **eine** zur Umgebung passende Hauptwaffe aus M16, Selbstladeflinte oder Mini-14, **einen** Heilgegenstand und **ein** Wurfobjekt. Wenn möglich eine andere Waffe als im nächsten regulären Fund wählen. Keine neue Waffenstufe, kein zusätzlicher unbegrenzter Munitionsplatz.
- Beide Zugänge bleiben begehbar. Im Lager gibt es keinen gesonderten Hinterhalt. Bots lassen die Bonuswaffe liegen, bis alle anwesenden Menschen den Raum verlassen haben. In Not dürfen sie sofort heilen. Das Team teilt eine einzige Beute. Zwei gleichzeitige Eingaben können ein Objekt nur einmal vergeben.

### B · Überraschungshorde aus zwei Richtungen

- Eine geeignete freie Welle mit mindestens zehn Gegnern auf etwa **60 zu 40** aufteilen. Die zweite Gruppe startet nach 3 bis 5 Sekunden. Die Anzahl der Gegner und Spezialrollen bleibt die der ursprünglich berechneten Welle.
- Die ersten begehbaren Wegstücke aus Sicht der Gruppe müssen mindestens 70 Grad auseinanderliegen. Zwei unterschiedliche Startpunkte im selben Flur genügen nicht. Für die zweite Gruppe kurz vor dem Eintritt die Sicht aller menschlichen Figuren, Deckung, Abstand und Weg erneut prüfen. Mehr als 8 m zu jeder menschlichen Figur und mindestens 6 m zu allen übrigen lebenden Figuren des Teams einhalten. Keine Erscheinung in einer beobachteten Tür.
- Schritte oder ein Ruf kündigen die zweite Richtung mindestens 1,2 Sekunden vor dem frühestmöglichen Kontakt an. Ein kurzer Richtungshinweis ergänzt den Ton entsprechend den Einstellungen. Den ersten Zugriff durch zwei festhaltende Spezialgegner vermeiden.
- Fehlt der zweite Zugang schon bei der Planung, bleibt es bei einer normalen Welle. Wird er unterwegs unsicher, entfällt der Rest der Flanke. Die zweite Gruppe darf weder die erste verstärken noch den Rundenzähler erneut erhöhen.

### C · Zufälliger Hinterhalt im Innenraum

- Zwei bis vier bereits für das Kapitel vorgesehene gewöhnliche Infizierte hinter einer Sichtblende, in einem Nebenraum oder hinter Regalen platzieren. Sie warten dort ab Kapitelstart. Wer die Deckung von der Seite untersucht, kann sie früh entdecken und bekämpfen.
- Beim Betreten einer festgelegten Zone mindestens 1,5 Sekunden Vorwarnung durch Schritte, ein umstürzendes Objekt und einen lesbaren Hinweis. Direkter Beschuss weckt die getroffenen Gegner sofort. Wer stehen bleibt oder zurückweicht, kann Distanz gewinnen. Ein Bot allein löst den Hinterhalt nicht aus.
- Die Gruppe braucht einen freien Rückzug. Keine Hinterhalte an Leitstellen, engen Treppen, Pflichtpulten, Lagern oder auf dem einzigen sicheren Weg an einer Trauernden vorbei. Ist die Lage beim ersten Eintritt ungeeignet, verhalten sich die Figuren wie gewöhnliche Infizierte. Kein zweiter Versuch beim Zurücklaufen.

### D · Variable Wellen und Ruhephasen

- Die vorhandene Regie bewertet weiterhin Verletzungen, Vorräte, Tempo und laufenden Kampf. Erst danach bestimmt sie den Verlauf. Eine Welle hat genau eine Form. Eine geeignete Überraschung aus B ersetzt den normalen Verlauf.
- **Kurzer Vorstoss** · Rund 80 % der berechneten Gruppe, danach 16 bis 22 Sekunden Ruhe. **Gestaffelt** · Die berechnete Gruppe in zwei Schüben mit 4 bis 6 Sekunden Abstand, danach 20 bis 28 Sekunden Ruhe. **Erholung** · Bei hoher Belastung die nächste freie Welle um 8 Sekunden verschieben und neu bewerten.
- Ruhe beginnt nach dem letzten geplanten Schub und dem Abklingen des Nahkampfs. Auf Normal zu Beginn gleich häufig zwischen Vorstoss und Staffelung wählen, dieselbe Form höchstens zweimal hintereinander. Die Erholung hat Vorrang. Bei Alarmen den nächsten freien Termin neu berechnen.
- Auf Einfach beträgt der zweite Schub rund 30 % und die Warnzeiten sind länger. Auf den übrigen Stufen beträgt er rund 40 %. Die bisherigen Multiplikatoren für Schaden und Lebenspunkte bleiben erhalten.

### E · Zufällig versperrte Wege

- Nur vorab geprüfte Stellen auf einer der beiden Gassen einer Verzweigung verwenden. Tram, Container, Sperrgitter, Bauabsperrung, Isolationswand und Holzstapel verwenden dieselben Grundmasse für Modell, Kollision, Schüsse und Sicht. Die Sperre steht ab dem ersten Bild fest.
- Der freie Weg ist schon vor dem Abzweig erkennbar. Der Umweg darf keinen Missionsschalter überspringen, kein Zusatzpult verdecken und keinen Rückweg abschneiden. Munition und Erste Hilfe bleiben zugänglich. Die Trauernde kann im gesperrten Ast sitzen. Fehlt eine sichere Position mit über sechs Metern Abstand zur freien Gasse und zum Botweg, entfällt diese Gegnerin. Die Karte bleibt für alle gleich.
- Bei ungültiger Platzierung bleibt die Grundkarte offen. Die erzwungene Gegenkehre, Brücke, Liftfahrt, Rettungsfläche und der letzte Zugang zur Schutztür sind ausgeschlossen.

### F · Stromausfall oder ausgelöste Alarmanlage

| Phase | Stromausfall | Alarmanlage |
| --- | --- | --- |
| Vorwarnung | Ein Relais klickt, der Lüfter läuft aus, das Licht wird über 2 s schwächer. | Ein defekter Sensor piept 3 s lang. Ein gelbes Signal und ein Hinweis zeigen das Abschaltfeld. |
| Reaktion | Taschenlampe einsetzen oder über die Notbeleuchtung weitergehen. | Am Feld 1,2 s die vorhandene Aktionstaste halten. Wer rechtzeitig abschaltet, verhindert die Alarmwelle und gewinnt mindestens 15 Sekunden bis zur nächsten freien Welle. |
| Folge | 10 bis 15 s lokales Notlicht. Keine automatische Horde. | Nach Ablauf 8 s Sirene. Sechs bis acht Infizierte ersetzen die nächste freie Welle. Bei inzwischen unsicherer Lage bleibt es beim Alarmton. |
| Ende | Das Netz kehrt hörbar zurück. Keine Schalterstellung wird geändert. | Der Sensor ist verbraucht. Sirene und Warnlicht enden auch nach einer Wiederverbindung pünktlich. |

Ausgangsschilder, Pflichtpulte, Notlampen, Teamumrisse und Bedienelemente bleiben lesbar. Bei reduzierter Bewegung sanft dimmen, ohne Blitzfolge. Bei stummem Ton müssen Ursache, Richtung und verbleibende Reaktionszeit erkennbar sein. Im Markt hebt ein Zufallsalarm die stillgelegte Sicherung nie auf. Im Spital widerspricht kein Ausfall dem gerade aktivierten Notstrom.

## 4 · Orte in den zwölf Kapiteln

Die [Karte](world.js) legt mögliche Vorratsräume, Gassen und Sensorpositionen fest. Die [Regie](sim.js) wählt Räume für Hinterhalt und Stromausfall. Bei einer gewählten Anlage oder einem Ausfall entfällt der Hinterhalt im selben Kapitel. Die Standorte in der Tabelle sind Alternativen.

| Kapitel | Vorrat | Verzweigung | Hinterhalt | Stromausfall | Alarmfeld |
| --- | --- | --- | --- | --- | --- |
| Sonnenhof | Sanitätsposten | Backsteinhof | Tiefgarage | Tiefgarage | – |
| Die Altstadt | Laubengang | Fischmarkt | Apotheke | – | – |
| Gleis sieben | Wartesaal | Tramdepot | Gepäckzentrum | Wagen 2 | Wagen 2 |
| Rangierfeld | Gleisunterhalt | Zollfreilager | Generatorraum | Generatorraum | Generatorraum |
| Letzter Halt | Werkzeuglager | Waschstrasse | Werkstatt | Werkstatt | Werkstatt |
| Das Atrium | Kühlraum | Westgalerie | Modegeschäft | Modegeschäft | Supermarkt |
| Station Süd | Pflegestation | Isolation | Trakt B | Aufnahme | – |
| Über den Dächern | Wartungssteg | Solardach | – | – | – |
| Eichenalp | Skiverleih | Kurpark | Hotel | Hotel | Hotel |
| Das Sägewerk | Holzlager | Bachbett | Sägerei | Sägerei | – |
| Die Galerie | Fluchtstollen | Werkzentrale | Querschlag | Querschlag | – |
| Bergstation | Schleusenhaus | Talblick | Windenraum | Windenraum | Billettschalter |

Auf Gleis sieben und im Rangierfeld folgten die ursprünglich vorgesehenen Sensoren direkt auf eine Pflichtverteidigung. In schnellen Durchgängen verhinderte die Schonzeit dort die Auslösung. Die Sensoren stehen jetzt im Wagen und vor dem Notstrompult. Auch die Sensoren am Rastplatz und im Ski-Raum zogen weiter nach vorne. Auf dem Dach fehlt ein passender geschützter Innenraum. Hier können weiterhin Lager, Sperren, wechselnde Wellen und Flanken auftreten.

## 5 · Gemeinsamer Spielzustand

1. [main.js](main.js) vergibt für jeden neuen Einsatz einen Startwert. Ein alter Einstieg erhält ihn einmalig. Im lokalen Speicher bleiben Kapitel, Inventar, Figur und Schwierigkeit erhalten. Wiederholung und Fortsetzen beginnen mit der gleichen Variante wieder am Kapitelanfang.
2. [sim.js](sim.js) zieht unabhängige Pläne für Ausrüstung, Wegsperre und seltenes Ereignis. Auch die direkte Kapitelwahl verwendet den Vierkapitelplan. Die tatsächlichen Begegnungen hängen ausserdem vom Weg, den Eingaben und der Belastung des Teams ab.
3. [world.js](world.js) ergänzt die gültigen Blöcke und Gegenstände vor der [Wegsuche](nav.js). Tür- und Missionsindizes bleiben stabil. Unzulässige Platzierungen entfallen.
4. Im Koop erzeugt [server.cjs](server.cjs) den Startwert einmal pro Raum. Jeder Client erhält die bestätigte Variante, verbliebene Beute, laufende Warnungen und Fristen. [net.js](net.js) interpoliert Bewegungen. Der Server entscheidet, wer ein Objekt erhält und wann ein Ereignis endet.
5. [Anzeige](presentation.js), [Raumlicht](world-render.js) und [Ton](audio.js) lesen die Spielzeit. Bei Rückkehr laufen Licht und Ton für die Restdauer weiter. Frühere Einzelgeräusche werden übersprungen.

## 6 · Arbeitspakete für mehrere Agenten

| Rolle | Abgeschlossen | Nachweis |
| --- | --- | --- |
| Integration | Einsatzplan, Sensoren, alte Spielstände, Koop, Offline-Bau und Wegläufe | [Varianten](../tests/left-4-ted-variations.test.cjs), [zwei Browser](../tests/left-4-ted-variations.browser.py), [36 Wege](../tests/left-4-ted-variation-routes.cjs) |
| Regie | Wellen, Erholung, geteilte Angriffe, Hinterhalte und Ausweichweg an der Trauernden | [Regietests](../tests/left-4-ted-waves.test.cjs) |
| Karten | Lager, ausgeschilderte Gassensperren und sechs Sensororte | [Wege und Beute](../tests/left-4-ted-layouts.test.cjs), [Browseransichten](../tests/left-4-ted-layouts.browser.py) |
| Wahrnehmung | Raumlicht, Warnungen, Ton, Richtungs- und Bedienhinweise | [Bild und Ton](../tests/left-4-ted-incidents.browser.py) |

## 7 · Prüfkriterien

Die [Ergebnisse mit Einschränkungen](TESTS.md#zufallsereignisse) stehen im Prüfbericht. Die folgende Tabelle hält die vereinbarten Prüfkriterien für spätere Änderungen fest.

| Nachweis | Bestanden, wenn … |
| --- | --- |
| Verteilung | 1 000 Kampagnenstartwerte je Kampagne ohne Vollsimulation auswerten. Die Ziehungen für Lager, Sperre und seltene Ereignisse liegen jeweils höchstens fünf Prozentpunkte vom Soll entfernt. Geeignete, ausgelöste und verworfene Fälle getrennt mit Grund zählen. |
| Wiederholbarkeit | Gleicher Startwert und gleiche Eingaben bei gleichem Zeitschritt ergeben dieselben Ereignisse. Lager und Sperren bleiben bei 30 und 60 Hz sowie nach Wiederholung identisch. Unterschiedliches Schiessen darf die Versorgungslage, aber keine vorab gezogene Sperre verändern. |
| Wege | Für zwölf Kapitel je Grundkarte und zwei Sperrrichtungen prüfen. Alle 36 Fälle bis zum Ende mit Eingaben durchlaufen oder einen ausdrücklich abgelehnten Kandidaten samt offener Ersatzkarte nachweisen. Alle Missionsschalter, Winde B, freiwilligen Pulte, Rettungskammern und Einstiege bleiben erreichbar. Kein Überspringen geschlossener Tore. |
| Gefechte | Für jede besondere Begegnung einen zulässigen und einen gesperrten Fall erzwingen. Kein sichtbares Erscheinen, kein zweiter Auslöser beim Zurücklaufen und keine doppelte Welle. Getrennte Wege an der Gruppe messen. In einer Sackgasse muss der zweite Angriff ausfallen. |
| Ton und Licht | Mit und ohne Lampe, auf beiden Grafikstufen, bei reduzierter Bewegung sowie mit stummen Infizierten und vollständig stumm testen. Bei gleichzeitigem Hilferuf und Alarm müssen Angriff und Bedienhinweis nachvollziehbar bleiben. Menschen beurteilen die Verständlichkeit separat. |
| Koop und Speicher | Zwei Browser und vier technische Clients prüfen gleichzeitiges Plündern, Bot-Übernahme und Wiederverbindung vor und während beider Zwischenfälle. Alte Solo-Einstiege laden. Offline und Website müssen denselben Grundriss zeigen. |
| Balance | Die bisherigen 48 aktiven Kapitelwege und die neun Normal-Kampagnen je Spielweise bei 30 und 60 Hz erneut laufen lassen. Auf Normal zunächst 9/9 aktive Siege anstreben. Niederlagen, Stürze, Befreiungszeiten, Schaden und verbrauchte Vorräte je Kampagne ausweisen. Keine Verschärfung allein wegen der Gesamtsiegquote. |

**Prüfwerkzeuge** · Für Einzelmechaniken die [Simulationstests](../tests/left-4-ted-sim.test.cjs) und [Welttests](../tests/left-4-ted-world.test.cjs) erweitern. Für reale Wege den [Testläufer](../tests/left-4-ted-driver.js) und den [Kampagnenvergleich](../tests/left-4-ted-balance.cjs) nutzen. [Koop-Rückkehr](../tests/left-4-ted-reconnect.browser.py), [Ton](../tests/left-4-ted-audio.browser.py) und [Bildvergleiche](../tests/left-4-ted-places.browser.py) ergänzen. Die bestehenden Prüfbefehle (lokales Arbeitsdokument) bleiben der Ausgangspunkt.

**Offene Spieltests** · Verständlichkeit der Signale, Entdeckung der Lager und subjektive Schwierigkeit mit vier Menschen prüfen. Für den Ton Kopfhörer und einfache Lautsprecher vergleichen.
