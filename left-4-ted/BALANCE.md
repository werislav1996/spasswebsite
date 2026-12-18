# LEFT 4 TED · Balance, grössere Horden und neue Infizierte

**Stand 18. Dezember 2026 · Runden 1 bis 4 integriert**

Arbeitsplan (lokales Arbeitsdokument) · [Spiel](index.html) · [Bisherige Balanceprüfung](TESTS.md#zufallsereignisse) · [Ereignisregeln](ZUFALLSEREIGNISSE.md) · [Infizierte und Ton](INFIZIERTE.md)

## Was im Spiel steckt

1. Ein zuständiger Bot pro Griff, schnelle Hilfe bei bereits erfasstem Ziel, auf Einfach und beim letzten möglichen Helfer. Die anderen decken freie Seiten. Die kontrollierte Serie umfasst je zehn Startwerte bei 30 und 60 Hz für beide Grifftypen.
2. Zusätzliche Läufer nach der regulären Startbelegung und zwischen den Reihen geeigneter freier Wellen. Die Obergrenzen beziehen sich auf freie Plätze. Der tatsächliche Zuwachs hängt vom Verlauf ab.
3. Ein Schildträger mit gerichteter Deckung, der Rammbock mit festem Anlauf und der Ätzer mit unterbrechbarem Wurf und zwei Fluchtwegen. Alle drei haben eigene Modelle, Rufe, Angriffsfolgen, stumme Warnungen und Handbucheinträge.
4. Die ersten beiden Spezialrollen werden getauscht. Die Regie kann höchstens zwei weitere Plätze pro Kampagne aus gewöhnlichen Läufern bilden. In Wellen, die bereits zwei Spezialisten enthalten, entfällt dieser Zusatz. Das geschieht bei gut ausgerüsteten Teams häufig.

## Eigener Beitrag auf Normal

Die Messlatte für die drei Kampagnen liegt bei **0 von 30** Siegen ohne eigene Angriffe, **21 bis 26** mit verzögertem Zielen und **27 bis 30** mit präzisem Zielen. Jede Reihe läuft bei 30 und 60 Hz. Diese Werte dienen der Auswertung. Ein Sieg bleibt mit jeder Spielweise möglich. Die Regie wertet weder Schüsse noch Treffer oder Abschüsse der Spielenden aus.

- **Rückendeckung** · Auf Normal und Schwer kostet der direkte Wechsel zwischen Zielen bei einem ungeschützten gewöhnlichen Gegner zusätzlich 0,52 bis 0,76 Sekunden. Bewegung und Distanz beeinflussen den Zielpunkt der ganzen Schrotladung. Nach einem Treffer braucht der Bot kurz, um den Lauf zu stabilisieren. Ein Stoss gegen gewöhnliche Angreifer schafft nur vor dem eigenen Lauf Platz. Die rasche Befreiung aus einem Griff bleibt erhalten.
- **Munition** · Ab Normal beginnt jeder Bot mit vollem Magazin und einer Reserve von zehn Patronen je Flinte, 64 für die Uzi, 60 für die M16 oder 21 für die Mini-14. Auf Normal und Schwer holt er ab halber Reserve einmal pro Kiste Nachschub. Solange er noch Reservemunition hat, überlässt er die Mini-14 dem Menschen. Eine menschliche Figur kann die Kiste immer wieder benutzen. Ein Wechsel der Steuerung verändert den aktuellen Bestand nicht.
- **Verbände** · Auf Normal und Schwer lassen gesunde Begleiter den Verband für eine nahe Person ohne Set liegen. Sie sparen das letzte Set gewöhnlich bis unter 26 Lebenspunkte und bevorzugen nach zwei Stürzen den Verband. Auf Experte gelten wegen des höheren Schadens die bisherigen Reaktions- und Versorgungszeiten.
- **Verteidigung** · Ab Normal können bei einer Pflichtwelle mehrere Läufer den ersten Spezialisten decken. Ist eine zweite Rolle vorgesehen, verbindet die Regie einen Griff mit einer Markierung. Bei geeigneter Deckung greifen die Gegner aus zwei Richtungen an. Bei hoher Belastung entfällt die Reserve. Auf dem Spitaldach bleibt ein zweiter verdeckter Weg bei mittlerer Belastung möglich. An der Bergstation kündigt sich bei langem Stillstand der Bremse auf Normal und Schwer einmalig eine Horde an. Rechtzeitiges Lösen verhindert den Angriff.
- **Ausnahmen** · Einfach, Überleben und die Grundkarte ohne Einsatzvariante verwenden die bisherigen Regeln. Die Zielwahl und die Waffenwerte menschlicher Figuren bleiben unverändert.

[Aktuelle Prüfung](TESTS.md#teambalance) · [Frühere Messwerte](TESTS.md#balance-und-neue-infizierte) · [Gegenwehr](README.md#infizierte-erkennen) · [Technische Zuständigkeiten](technik.md#befreiungen-und-zusätzliche-gegner)

## Ausgangsplan und bisherige Vergleichswerte

Die folgenden Befunde und Grenzwerte dokumentieren die Ausgangslage. Sie bleiben als Vergleich zur aktuellen Messreihe erhalten.

**So soll sich der erste Spieltest auf Normal anfühlen.** Beim Verlassen des Tramdepots schiebt sich ein infizierter Werkhofmitarbeiter mit einer verbogenen Absperrtafel vor die Gruppe. Hinter ihm kommen weitere Läufer. Eine Person kann die Tafel mit einem Stoss zur Seite drehen. Die anderen haben kurz freie Sicht. Wer allein mit Bots spielt, kann auf die Beine zielen oder den Gegner zum Ausholen bringen. Auch in einer gesperrten Gasse muss es eine Lösung von vorne geben.

**Empfohlene Reihenfolge** · Erst die sofortigen Botrettungen korrigieren. Dann 10 bis 15 % mehr gewöhnliche Infizierte pro Kapitel anstreben. Danach den Schildträger, den Rammbock und den Ätzer einzeln erproben. Zum Schluss die Häufigkeit der Spezialangriffe abstimmen. Diese Reihenfolge macht erkennbar, welche Änderung den Unterschied ausmacht. Sämtliche neuen Zahlen ab Runde 1 sind Testwerte.

[Befunde](#ausgangslage) · [Bots](#runde-1--bots-helfen-gezielt) · [Horden](#runde-2--mehr-gewöhnliche-infizierte) · [Gegner](#runde-3--drei-neue-gegnertypen) · [Häufigkeit](#runde-4--spezialgegner-etwas-häufiger-kombinationen-begrenzen) · [Aufgaben und Abnahme](#umsetzung-und-abnahme)

## Ausgangslage

Für diese Planung wurden die regulären Kampagnenläufe mit `--normal --einsatz` bei 30 und 60 Simulationsschritten pro Sekunde erneut ausgeführt. Drei Startwerte, drei Kampagnen, zwei Spielweisen und zwei Schrittweiten ergeben **36 Kampagnenversuche und 141 gestartete Kapitel**. Die Testfigur läuft, bedient Ziele und kann helfen. In der aktiven Variante zielt sie automatisch. In der passiven Variante feuert, wirft und stösst sie nie. Drei Bots begleiten sie.

| Simulation | Spielweise | Siege | Kapitel | Stürze im Team | Griffe | Median bis zur Lösung | Zeit mit mindestens drei gewöhnlichen Gegnern in der Nähe |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 30 Hz | aktiv | 9/9 | 36 | 0 | 34 | 0,033 s | 1,10 % |
| 30 Hz | ohne Angriff | 7/9 | 34 | 19 | 66 | 0,083 s | 11,15 % |
| 60 Hz | aktiv | 9/9 | 36 | 0 | 26 | 0,017 s | 0,79 % |
| 60 Hz | ohne Angriff | 8/9 | 35 | 26 | 59 | 0,067 s | 11,15 % |

Bei 30 Hz ohne Angriff gab es eine Niederlage und eine Überschreitung der 180-Sekunden-Prüfgrenze. Der bereits dokumentierte längere Kontrolllauf erreichte den Heli nach 219,8 Sekunden. Für den direkten Vergleich bleibt die Überschreitung separat. Die früher gemeldeten **9/9 passiven Siege bei 60 Hz** stammen aus der historischen Vergleichsreihe mit expliziten Kampfwerten. Die Tabelle verwendet die Auslosung des Spiels.

### Drei Befunde für die nächste Runde

1. **Die Rettung ist oft schneller als die sichtbare Gefahr.** Bei 60 Hz ohne eigene Angriffe beendeten Bot-Stösse 42 von 59 Griffen. 16 davon endeten schon im ersten möglichen Simulationsschritt. Sechs weitere Griffe löste ein Treffer auf die Verbindung, fünf ein Armtreffer, einer der Tod des Angreifers. Fünf endeten bei der Prüfung des Kontakts durch den Angreifer. Insgesamt endeten 54 von 59 Griffen vor 0,54 s. Bei 30 Hz waren es 65 von 66. Deshalb zuerst die Reaktion der Helfer prüfen. Treffer auf die Verbindung und gute menschliche Rettungen sind erwünscht.
2. **Beim Vorrücken fehlt oft die zweite Reihe.** In 36 aktiven Kapiteln bei 60 Hz erschienen insgesamt 1 776 gewöhnliche und 199 besondere Infizierte einschliesslich der Startbelegung. Trotzdem waren in nur 0,79 % der Schritte mindestens drei gewöhnliche Gegner innerhalb von sechs Metern um das Team. Von sechs geplanten Flanken erreichte in dieser Reihe nur eine den zweiten Eintritt. Die Gründe pro Welle untersuchen, bevor die Höchstzahl steigt.
3. **Die Bedrohung durch die Rollen unterscheidet sich.** Bei 60 Hz ohne Angriffe entfielen 49 Griffe auf den Fänger und zehn auf den Springer. In der aktiven Reihe gab es bei 56 Aufgeblähten zwölf angesetzte Sprühstösse. Für neue Rollen zuerst messen, ob sie hörbar werden und überhaupt zum Angriff kommen. Der häufigste Griff braucht vorerst keinen weiteren Partner.

**Messweg.** Grundlage sind [Kampagnentest](../tests/left-4-ted-balance.cjs), [Eingabeläufer](../tests/left-4-ted-driver.js) und [Simulation](sim.js). Die Zusatzmessung protokollierte im Arbeitsspeicher bei `release` den Aufrufgrund und die Zeit seit `grab`. Für die Nähe zählt jeder noch lebende gewöhnliche Gegner einmal, wenn sein horizontaler Abstand zu mindestens einer lebenden Teamfigur kleiner als 6 m ist. Eine Wand kann dazwischenliegen. Der Anteil bezieht sich auf alle simulierten Schritte, einschliesslich Lauf- und Ruhezeiten. Kapitelstatus, Spielzeit auf 0,01 s und Abschüsse pro Figur stimmten in allen 141 Kapiteln mit den vorhandenen Laufprotokollen überein. Höchststand der Gegnerliste in diesen Läufen war 35 von 45 Einträgen. Der Messwert umfasst auch kurz sichtbare Leichen und sagt wenig über die Leistung bei voller Belegung aus.

## Runde 1 · Bots helfen gezielt

Im [Simulationscode](sim.js) laufen `heroTick` und damit die Botentscheidungen vor `infected`. Ein Griff am Ende eines Schritts kann im nächsten Schritt bereits wieder gelöst werden. Der nahe Bot prüft bei einem festgehaltenen Teammitglied direkt Abstand, Blickwinkel und Sicht und ruft dann `bash` auf. Dabei gilt kein eigener Reaktionsbeginn für den eben bemerkten Griff. Die übliche Zielerfassung aus `closestThreat` greift hier nur teilweise. Der erste reguläre Griffschaden ist nach 0,54 s möglich.

- [x] **R1.1 · Rettung koordinieren.** Pro Griff den nächsten handlungsfähigen Bot mit erreichbarem Weg oder freier Schusslinie wählen. Die übrigen decken die offenen Seiten. Bei Sichtverlust, eigenem Griff, fehlendem Fortschritt nach 0,6 s oder Ausfall sofort neu vergeben. Bei mehreren Opfern getrennt zuweisen. Kein Bot darf dauerhaft auf einen unerreichbaren Platz zulaufen.
- [x] **R1.2 · Reaktion an Wahrnehmung binden.** Wer den Angreifer bereits anvisiert, schiesst weiter. Ein neu bemerkter Griff benötigt zunächst 0,18–0,30 s für die gezielte Botreaktion. Die Figur darf sich währenddessen drehen und bewegen. Erst stossen, wenn das Opfer tatsächlich in Reichweite und die Sicht frei ist. Ein schon begonnener Stoss, ein menschlicher Treffer, ein Schuss auf den Greifarm oder das Durchtrennen der Verbindung wirkt sofort. Keine künstliche Mindestdauer für einen Griff. Beim letzten freien Helfer und auf Einfach die schnelle Hilfe behalten.
- [x] **R1.3 · Wirkung einzeln prüfen.** Erst die Zuordnung, dann die Reaktionszeit getrennt einschalten. Nur falls das Team weiterhin fast alle Flanken zugleich beherrscht, die Feuerpausen der Bots bei bewegten Fernzielen ab 9 m um 0,08 s verlängern. Nahverteidigung, Wiederbeleben, Verband und Notrettung separat prüfen. Keine Nachteile wegen geringer Trefferzahl, langsamem Spiel oder fehlender eigener Schüsse.
- [x] **R1.4 · Abnahme.** In kontrollierten Szenen mit neu entdecktem Griff keine absichtliche Botbefreiung im ersten Schritt. Bei direktem Sichtkontakt und einsatzbereitem Bot soll die Rettung in mindestens 9 von 10 Fällen vor dem zweiten Schaden gelingen. Zusätzlich Fälle hinter Glas, hinter einer Wand, mit zwei Opfern, beim Nachladen und bei Übergabe zwischen Mensch und Bot prüfen. Erfolg durch Schuss, Stoss, Sichtabbruch, Tod oder Sturz getrennt zählen.

## Runde 2 · Mehr gewöhnliche Infizierte

**Ziel für Normal** sind zunächst 10 bis 15 % mehr gewöhnliche Infizierte pro vollständig gespieltem Kapitel. Vor allem die zweite Reihe einer Horde soll beim Nachladen noch ankommen. Trefferpunkte, Schaden, Bewegungstempo und die bestehenden Ruhezeiten bleiben für diesen Versuch gleich.

| Schwierigkeit | Zusätzliche Gegner bei Kapitelstart | Zusätzliche gewöhnliche Gegner je geeigneter freier Welle | Begrenzung |
| --- | ---: | ---: | --- |
| Einfach | 0 | 0 | Nur die neuen Gegner einzeln kennenlernen |
| Normal | bis 3 | rund 20 %, höchstens 3 | Erst nach der Einstiegszone |
| Schwer | bis 4 | rund 20 %, höchstens 4 | Erst nach bestandener Normal-Probe |
| Experte | bis 4 | rund 15 %, höchstens 4 | Bestehenden hohen Schaden berücksichtigen |

1. **Startbelegung.** In `populate` erst die regulären Gegner und den Innenraumhinterhalt festlegen. Danach zusätzliche gewöhnliche Gegner aus einem eigenen Zufallsstrom verteilen. Mindestens 20 m vom Start entfernt, bevorzugt in Höfen und Seitengassen mit Deckung. Schutzraum, Lager, Schalter, Rückweg und die freie Gasse an der Trauernden schützen. Fehlt Platz, entfällt der Zusatz.
2. **Wellen.** In `horde` und `planFree` die Rollen und Form anhand der bisherigen Grösse bestimmen. Erst danach die gewöhnliche Gruppe vergrössern und auf Schübe verteilen. Beispiel auf Normal mit zehn gewöhnlichen Gegnern und einem Spezialgegner in einer Staffelung ergibt zwölf gewöhnliche Gegner und denselben Spezialgegner. Das Überschreiten der heutigen Schwellen bei 10 und 15 darf keinen zweiten Spezialgegner oder eine zusätzliche Flanke auslösen. Den kurzen Vorstoss weiterhin kürzer halten.
3. **Schutzregeln.** Zusatz bei freien Wellen nur bei `director.pressure < 0.38`, `director.strain < 0.34` und ohne laufende Sondergefahr. Sobald die Lage kippt, ausstehende Zusatzgegner streichen. Keine Nachholwelle. Die Sperre für neue Gefahren ab Druck 0,55, das bestehende Startfenster, Rückzugswege und die [Priorität der Missionen](ZUFALLSEREIGNISSE.md) gelten weiter. Keine Aufschläge für markierte Teams, Alarme, Hinterhalte, Pflichtverteidigungen oder Rettungswellen.
4. **Grenzen.** `dispatch` hält bei 45 Einträgen in `s.enemies` an. Darin bleiben auch Tote bis zu 2,2 s. Die Warteschlange ist auf 55 begrenzt. Die heutige Prüfung `2 + difficulty` bezieht sich auf alarmierte Spezialgegner im Umkreis von 18 m. Sie ist keine weltweite Obergrenze. Vor dem Freigeben einer Rolle bereits angekündigte Gegner mitrechnen. Keine dieser Grenzen im ersten Test anheben.
5. **Wirkung.** Pro Kapitel getrennt zählen, wie viele Gegner geplant, tatsächlich erschienen, sichtbar geworden und bis auf 6 m an ein lebendes Teammitglied herangekommen sind. Bei abgebrochenen Flanken den Grund festhalten. Lieber vorhandene gedeckte Zugänge verbessern, wenn Zusatzgegner das Team kaum erreichen. Niemals einen sichtbaren Eintritt erzwingen.

## Runde 3 · Drei neue Gegnertypen

Als Referenz für den Schild dient die Frontpanzerung eines seltenen gewöhnlichen Gegners in *Left 4 Dead 2*. Der [Spielguide von Prima Games](https://primagames.com/eguides/left-4-dead-2-eguide/essentials/the-infected/uncommon-infected) beschreibt Frontschutz, Wegstossen und Angriffe von hinten. In Ried bekommt der Gegner eine sichtbar bewegliche, zerstörbare Tafel. Figuren, Ausrüstung, Bewegungen und Geräusche werden für die drei Schweizer Schauplätze eigenständig entworfen.

### 3A · Schildträger

**Rolle.** Eine seltene Variante der gewöhnlichen Infizierten drückt die erste Reihe nach vorne. Sie ersetzt genau einen Läufer. Auf Normal beim ersten geeigneten Aufeinandertreffen pro Kapitel mit 45 % Wahrscheinlichkeit prüfen, höchstens ein Schildträger gleichzeitig und zwei pro Kampagne. Der normale Vorrat an Spezialgegnern bleibt davon getrennt.

- **Erkennen.** Schräg getragene orange-weisse Absperrtafel, freiliegende Beine, fehlende obere Ecke und ein sichtbar belasteter Arm. Zwei metallische Schläge und ein schleifender Rand vor dem Kontakt. Ein dumpfer Treffer auf der Tafel klingt anders als ein Treffer am Körper.
- **Kontern.** 58 Lebenspunkte wie ein gewöhnlicher Infizierter. Die Tafel hält als Startwert 100 Schadenspunkte. Sie deckt ausschliesslich die getroffene Fläche. Schüsse auf Hände, Füsse und die offene Seite bleiben möglich. Ein Stoss dreht die Tafel für 1,2 s weg. Beim eigenen Schlag öffnet der Gegner die Deckung für 0,8 s. Nach dem Bruch kämpft er ohne Tafel weiter. Die Rohrbombe lenkt ihn ab.
- **Umsetzen.** `kind:'common'` und gesonderte Ausrüstung verwenden. `traceBody` und `bullet` müssen für jedes Geschoss die nächste Fläche aus Wand, Schild, Körper und Greifverbindung vergleichen. Der Schild kann auch die Person dahinter decken. Jedes Schrotkorn trifft höchstens einmal. Schlag, Drehung, Bruch und Trefferfläche folgen derselben Pose im Server und im Bild. Bots wechseln den Zielpunkt oder stossen, sobald das Schild Schüsse abfängt. Kein Wissen über ungesehene Schwachstellen.
- **Probeorte.** Tramdepot auf Gleis sieben, Waschstrasse bei Letzter Halt und Holzverlad im Sägewerk. Erst auf breiter Fläche zeigen. Mit einer gesperrten Gasse, leerer Hauptwaffe und alleine mit Pistole sowie Stoss wiederholen. Kein Schild unmittelbar vor Leitern, Türschwellen, Rettung oder Pflichtpulten.

### 3B · Rammbock

**Rolle.** Trennt eng stehende Gruppen kurz. Breiter Oberkörper, eingerissener Bergungsgurt, nach vorne gestellte Schulter. Zwei schwere Schritte, ein kurzes Schnauben und ein deutliches Absenken kündigen den Anlauf an.

- **Angriff.** 240 Lebenspunkte. Aus 7 bis 13 m Entfernung mindestens 0,95 s ausholen. Nach dem Antritt die Richtung halten. Höchstens 10 m geradeaus laufen. Ein Treffer auf Normal verursacht zunächst 10 Schaden und versetzt die Figur maximal 1,8 m. Pro Anlauf dieselbe Person nur einmal treffen. Kein Festhalten und kein Entzug der Blicksteuerung.
- **Konter.** Seitlich ausweichen. Nach einem Wandtreffer ist der Rammbock 1,6 s benommen und zeigt seine ungeschützte Seite. Mindestens 9 s bis zum nächsten Anlauf. Beim Versetzen denselben Bewegungs- und Hindernistest wie beim Team verwenden. Vor Absturzkanten, Feuer, geschlossenen Toren und unerreichbaren Flächen stoppen.
- **Probeorte.** Offener Abschnitt vor dem Zollfreilager, Parkdeck und Kurpark. Nur mit nachweislich freier Ausweichseite. Keine Ramme auf Brücken, Treppen, Dachkanten, an der Gondel oder während eines Griffs. Bots verlassen den Korridor, ohne den menschlichen Fluchtweg zuzustellen.

### 3C · Ätzer

**Rolle.** Bewegt Gruppen aus einer zu sicheren Schussposition. Eine undichte Sprühflasche am Rücken, eine hochgezogene Schulter und ein rasselndes Ventil unterscheiden ihn vom Aufgeblähten. Er markiert keine Figuren und ruft keine Horde.

- **Angriff.** 115 Lebenspunkte. Nach 1,1 s hörbarem Druckaufbau fliegt ein sichtbarer Behälter zu einer vorher erkennbaren Stelle. Er trifft Decken und Wände. Nach 0,7 s Vorwarnung bleibt dort für 3,5 s eine Gefahrenzone mit 1,5 m Radius. Startwert auf Normal sind 3 Schaden alle 0,5 s, höchstens 15 pro Figur und Fläche. Eine aktive Fläche im gesamten Teamgebiet. Frühestens nach 12 s erneut angreifen.
- **Konter.** Während des Druckaufbaus treffen oder seitlich aus dem markierten Bereich gehen. Der Rand ist auch bei Notlicht an Form, sichtbaren Blasen und Zischen erkennbar. Die Bodenprüfung trennt übereinanderliegende Höhen und geschlossene Wände. Bots umgehen die Fläche und können weiterhin Hilfe leisten.
- **Probeorte.** Breite Teile des Ambulanzhofs, der Anlieferung und der Sägerei. Ziel verwerfen, wenn die Fläche den letzten begehbaren Ausweg, eine liegende oder festgehaltene Figur, deren Rettungsposition, einen Schalter, den Landekreis oder einen Schutzraum berühren würde. Nach dem Flug vor Aktivierung nochmals prüfen. Eine ungültige Fläche verpufft.

## Runde 4 · Spezialgegner etwas häufiger, Kombinationen begrenzen

Zuerst Rammbock und Ätzer **anstelle vorhandener freier Spezialrollen** einstreuen. Die erste geeignete Begegnung pro Kampagne bevorzugt eine noch ungesehene neue Rolle. Erst wenn beide Rollen einzeln funktionieren, auf Normal bei bis zu zwei geeigneten freien Angriffen je Kampagne eine zusätzliche Spezialrolle zulassen. Dafür eine Welle mit mindestens zehn Gegnern, genau einer bisherigen Spezialrolle, Druck unter 0,38 und genügend Platz für einen zeitversetzten Auftritt wählen. Mindestens 45 s zwischen zwei solchen Auftritten. Dabei jeweils einen gewöhnlichen Platz umwandeln. Gegenüber rund 22 besonderen Infizierten je aktiver Kampagne bei 60 Hz entspricht das höchstens zwei zusätzlichen Rollen in der Planung. Die tatsächliche Zahl hängt von Druck, Platz und Restzeit ab.

| Situation | Erlaubter Versuch | Ausschluss |
| --- | --- | --- |
| Breiter Hof, wenig Druck | Schildträger mit gewöhnlicher Gruppe | Kein zweiter Schild und keine neue Raumgefahr im selben Schub |
| Freie Querbewegung | Rammbock mit gewöhnlichen Nachzüglern | Kein gleichzeitiger Anlauf mit Sprung, Griff oder Bodenfläche |
| Zwei sichere Ausgänge | Ätzer und eine kleine Gruppe | Kein Sprühstoss des Aufgeblähten, kein Rammbock und keine zweite Fläche |
| Koloss, jagende Trauernde, Alarm, Rettung, laufender Hinterhalt oder zweite Flanke | Bestehenden Ablauf ausspielen | Keine neuen Zusatzrollen und kein späteres Nachholen |
| Teammitglied am Boden oder im Griff | Hilfe und Rückzug ermöglichen | Keine neue Verdrängung, keine Gefahrenfläche im Rettungsweg |

Auf Einfach nur eine neue Rolle zurzeit durch Tausch, ohne Zusatzplätze. Auf Schwer und Experte dieselben zwei Zusatzplätze erst nach der Normal-Abnahme testen. Den ersten Einsatz des Schildträgers, den ersten Anlauf und die erste Fläche jeweils einzeln zeigen. Vorgegebene Rollen der drei Finale, reguläre Ruhezeiten und der Modus Überleben bleiben in dieser Ausbaustufe unverändert.

## Umsetzung und Abnahme

Die drei Fachrollen arbeiten pro Runde an denselben Gegnern. In [sim.js](sim.js) schreibt nur die Regierolle. Die Integration vereinbart vorab Kennungen, Zeiten, Abbruchgründe und den gemeinsamen Spielzustand. Im ersten Durchgang reichen die Messung und die Botrettung aus Runde 1. Für einen sauberen Vergleich bleiben Gegnerzahlen dort unverändert.

| Zuständigkeit | Nächste Aufgabe | Betroffene Bereiche |
| --- | --- | --- |
| Integration und Messung | Aufrufgründe für Befreiungen als dauerhafte Testausgabe, Messung der Nähe, Anteile je Rolle und identische Vergleichsläufe | [Balanceprüfung](../tests/left-4-ted-balance.cjs), [Eingaben](../tests/left-4-ted-driver.js), [Koop](server.cjs), [Offline-Bau](../tools/left-4-ted-offline.cjs) |
| Regie und Team | Botrettung, zusätzliche gewöhnliche Gegner, Rollenvergabe, Treffer, Ausweichwege und Ausfallregeln | [Simulation](sim.js), [Wegsuche](nav.js), [Regietests](../tests/left-4-ted-waves.test.cjs) |
| Modelle und Bewegung | Eigene Silhouetten, Schildhaltung, Trefferreaktion, Bruch, Anlauf, Wandtreffer, Druckaufbau und Bodenwirkung | [Figuren](models-actors.js), [Modelle](models.js), [Darstellung](play.js) |
| Ton und Bedienung | Getrennte Schritte, Ruf, Angriff, Entwarnung, stumme Richtungsanzeige und Feldhandbuch mit drei neuen Einträgen | [Gegnerstimmen](audio-infected.js), [Mischung](audio.js), [Anzeige](presentation.js), [Feldhandbuch](field-guide.js) |

### Wann eine Runde weitergehen kann

- [ ] **Messung vor jeder Änderung.** Auf Normal die Startwerte 9137, 7342 und 1925 mit `--einsatz` bei 30 und 60 Hz vergleichen. Historische Kampfwerte separat ausweisen. Für die Schlussprobe die in dieser Messung ungenutzten Startwerte 30000 bis 30009 je Kampagne reservieren. Pro Änderung nur einen Einfluss ändern und bei Verschlechterung genau diesen zurücknehmen.
- [x] **Dritte Spielweise ergänzen.** Neben dem präzisen und dem kampflosen Läufer einen Test mit verzögertem Zielwechsel, kurzen Feuerstössen und verfehlten Schüssen einführen. Zeiten in Sekunden steuern. Der bisherige Läufer verwendet etwa beim Stoss `step % 20`. Das ergibt bei 30 und 60 Hz verschiedene Zeitabstände. Die bisherige Reihe unverändert weiterführen und zusätzlich mit denselben Zeitpunkten vergleichen.
- [ ] **Normal einordnen.** Vorläufiges Ziel auf den 30 neuen Kampagnen je Frequenz sind mindestens 27 aktive Siege, mindestens 21 mit verzögertem Zielen und höchstens 15 ohne eigene Angriffe. Kein Einbruch nur an einer einzigen Pflichtstelle. Bei starker Abweichung zuerst den betroffenen Raum, die Botentscheidungen und Ausfallgründe prüfen. Keine künstliche Niederlage, wenn jemand nicht schiesst. Zeitüberschreitungen nach 180 s separat ausweisen und bis 300 s untersuchen.
- [ ] **Begegnungen prüfen.** Pro Rolle mindestens eine sichere und eine abzubrechende Situation in jeder Kampagne. Schild vorne, seitlich, bei einer Drehung und nach dem Bruch testen. Beim Anlauf Hindernisse und Kanten prüfen. Bei der Bodenfläche den einzigen Ausweg und die Botrettung prüfen. Keine gleichzeitigen Kontrolleffekte. Mindestens 8 von 10 richtigen Zuordnungen je Rolle in getrennten menschlichen Bild- und Hörproben anstreben.
- [ ] **Spielablauf schützen.** Alle [36 Kartenvarianten](../tests/left-4-ted-variation-routes.cjs) und [48 aktiven Wege](../tests/left-4-ted-sim-route.cjs) wiederholen. Zusätzliche Gegner dürfen keinen Pflichtweg zustellen. Keine Ausrüstungswechsel direkt hintereinander. Medizin, Munition, Hilfszeiten, Niederlagen, tatsächliche Eintritte und Ausfälle je Kampagne aufschlüsseln.
- [ ] **Koop, Leistung und Offline.** Der Server entscheidet über Schildwinkel, Haltbarkeit, Anlauf, Treffer und Ablaufzeit der Bodenfläche. Zwei Browser vor und während jedes Angriffs trennen und wieder verbinden. Keine doppelte Wirkung und keine wiederholte Warnung. Vier technische Clients, anschliessend vier Menschen prüfen. Beide Grafikstufen, Maus, Touch, Notlicht und stumme Spuren testen. Auf derselben Hardware bei gleicher Renderauflösung im dichten Kampf das 95. Perzentil der Bilddauer höchstens 10 % über dem Vergleichslauf anstreben. Automatische Auflösungswechsel separat ausweisen. Alte Spielstände und die neu gebaute Einzeldatei prüfen.

### Befehle für den Ausgangsvergleich

Im Website-Ordner ausführen. `L4_SHOTS` für jeden Stand auf einen eigenen Ordner ausserhalb der Website setzen. Der Nachlauf erhält den Befund zur ursprünglichen Prüfgrenze.

```powershell
node tests/left-4-ted-balance.cjs --normal --einsatz --hz=30 --nachlauf
node tests/left-4-ted-balance.cjs --normal --einsatz --hz=60 --nachlauf
node tests/left-4-ted-balance.cjs --normal --hz=30
node tests/left-4-ted-balance.cjs --normal --hz=60
node --test tests/left-4-ted-sim.test.cjs tests/left-4-ted-waves.test.cjs tests/left-4-ted-variations.test.cjs
node tests/left-4-ted-variation-routes.cjs
```

### Aktuelle Prüfungen

`--einsatz` benutzt die Kampagnenauslosung, `--nachlauf` verfolgt nach 180 s weiter bis 300 s. Mit `--style=passive`, `--style=paced` oder `--style=active` lässt sich eine Spielweise auswählen. `--validation` verwendet zehn Startwerte ab 30000. Für den Vorher-Nachher-Vergleich dient `--seed-start=31000`. Die Startwerte 31000 bis 31009 sind dafür bereits mehrfach verwendet worden. Mit `--part=1 --parts=5` wird die erste von fünf disjunkten Gruppen gewählt. `--round=0` ist der interne Vergleich ohne die neuen Regeln, `0.5` schaltet die Zuteilung zu. Die Stufen 1 bis 4 bauen darauf auf.

```powershell
node tests/left-4-ted-team.test.cjs
node tests/left-4-ted-pressure.test.cjs
node tests/left-4-ted-support.test.cjs
node tests/left-4-ted-specials.test.cjs
$ziel = Join-Path $env:TEMP ("Ted-Pruefung-" + (Get-Date -Format yyyyMMdd-HHmmss))
foreach ($hz in 30,60) {
    $env:L4_SHOTS = Join-Path $ziel "Abnahme-$hz"
    node tests/left-4-ted-balance.cjs --normal --einsatz --nachlauf --all-styles --validation --diagnose --hz=$hz --seed-start=31000
}
python tests/left-4-ted-balance-report.py $ziel
Remove-Item Env:L4_SHOTS
python tests/left-4-ted-new-actors.browser.py
python tests/left-4-ted-new-sounds.browser.py
python tests/left-4-ted-specials.browser.py
node tools/left-4-ted-offline.cjs --check
```

Die Spieltests schreiben ihre Protokolle bei gesetztem `L4_SHOTS` ins externe Prüfverzeichnis. Der separate [Bilddauervergleich](../tests/left-4-ted-crowd.browser.py) erwartet zusätzlich in `L4_PREVIOUS` den alten Projektordner. Bei der Spielstandprüfung mit `left-4-ted-variations.browser.py` bezeichnet diese Variable die frühere Einzeldatei.
