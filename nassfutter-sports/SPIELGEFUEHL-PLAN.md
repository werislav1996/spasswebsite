# Nassfutter Sports · Steuerung und Ballphysik

**Arbeitsplan vom 18. Dezember 2026** · [Spielanleitung](README.md) · [Bisheriger Entwicklungsplan](PLAN.md) · [Spielprofil](../GAME_REFERENCES.md#spiel-nassfutter-sports)

**Zuerst muss ein Ballwechsel gelingen.** Zwei Personen sollen ohne Erklärung aufschlagen, den Ball zurückspielen und erkennen, wer als Nächstes dran ist. Beim Bowling soll man nach einem Fehlwurf gezielt genau eine Sache ändern können, etwa den Startpunkt oder den Drall. Daran messen wir die Überarbeitung.

## Umsetzung und Nachprüfung vom 18. Dezember 2026

Die fünf Sportarten verwenden die überarbeitete Steuerung. Die folgenden Ergebnisse stammen aus lokalen Läufen in Chrome 159 unter Windows. Die Abschnitte 1 bis 5 darunter halten den ursprünglichen Befund und die geplanten Abnahmen fest.

| Prüfung | Beobachtung nach der Änderung |
| --- | --- |
| Tennis | Ein 140-Pixel-Wisch zum Gegner war gültig. Mit laufender Spieluhr gelangen sowohl der beim Aufprall als auch der erst an der Figur begonnene Rückschlag. In der Zeitreihe gelangen je nach Gestendauer 67, 76 bzw. 86 aufeinanderfolgende Startzeitpunkte im Abstand von 1/120 s. Das sind rund 0,55 bis 0,71 s Spielraum für den Beginn der Geste. Die alte Messung erfasste das Loslassen. |
| Ballwechsel | [controls.py](tests/controls.py) prüfte bei drei Wischlängen in beiden Grundrichtungen den Aufschlag und sechs weitere gültige Landungen. Die vier Doppelzonen, ein abgebrochener vorgemerkter Schlag, ein Doppelfehler und Mausgesten bestanden die Prüfung. Die Ballmaschine konnte dasselbe Zuspiel wiederholen. |
| Bowling | Nach sechs Schritten nach rechts startete die Kugel bei +27 cm und rollte bei 17,9 m rund 0,6 cm neben der Mitte. Derselbe Bogen mit 4 bzw. 24 Abschnitten ergab rund 13,6 bzw. 14,3 cm Versatz. Die Tests für 30, 60 und 120 Abtastungen pro Sekunde, Spiegelung und Tempo bestanden. |
| Golf und Boxen | Die schräge Zielgeste änderte nur den Winkel. Die Putts aus 2, 4, 6 und 8 m meldeten «Eingelocht!». Nach 183, 200 und 225 ms Deckung entstand beim Loslassen keine Gerade mehr. |
| Baseball | Die beiden um 100 ms versetzten Schläge flogen 8° und 15° nach rechts. Der Feldtest spielte einen Single, ein Doppelspiel mit zwei Würfen und ein Fly Out mit Seitenwechsel aus. |
| Bestehende Abläufe | 16 Regel- und Physiktests bestanden. Chrome prüfte auch lange Partien, Meisterschaft, wiederholtes Stechen, Turniere mit drei und vier Personen, Trainingsauswahl, Ton, Rotation und Revanchen. |

**Offen** · Die Geräteprüfung auf Android und iOS, ein Hörtest auf den Geräten und die Spielversuche mit fünf neuen Zweierteams sind ausstehend. Die automatisierten Tests decken Stichproben ab. Sie belegen keine Erfolgsquote im freien Spiel.

## 1 · Ausgangslage vor der Überarbeitung

| Sport | Im Browser beobachtet | Auswirkung |
| --- | --- | --- |
| Tennis | Ein Wisch von 140 Pixeln nach rechts zum Gegner ergab beim ersten Aufschlag «Erster Fehler». Nach einem gültigen Aufschlag endete ein bei der Figur begonnener Wisch mit «Verpasst». | Wischen zum Gegner und Wischen beim Erreichen der Figur scheitern aus unterschiedlichen Gründen. |
| Bowling | Sechs Schritte nach rechts verschoben den Start auf +27 cm. Die Kugel startete bei 0 cm und lag nach 17,9 m rund 28 cm links der mittigen Ziellinie. | Die sichtbare Korrektur kann den Wurf auf die andere Seite schicken. |
| Golf | Eine Bewegung von 102 Pixeln nach rechts und 19 nach oben löste einen Schlag mit rund 9 % Kraft aus. Ein versenkter Trainingsputt über 4 m hiess «Hole-in-One». | Beim Zielen kann ein Schlag verloren gehen. Die Erfolgsmeldung passt nicht zur Übung. |
| Baseball | Bei demselben Schlag nach rechts änderten 100 ms Unterschied den Abflugwinkel von 11° links auf 34° rechts. Noch 42 ms später folgte ein Foul. | Der Zeitpunkt kann die gewählte Richtung umkehren. Das ist eine Frage der Abstimmung, kein nachgewiesener Regelfehler. |
| Boxen | Nach 183, 200 und 225 ms Halten war die Deckung aktiv. Loslassen löste jedes Mal zusätzlich eine Gerade aus. Bei 233 ms blieb sie aus. | Ein reiner Block verbraucht ungewollt Kraft und öffnet die Deckung. |

## 2 · Tennis hat Vorrang

### Warum der erste Rückschlag so oft scheitert

Im [Tennismodul](sports/tennis.js) zählt erst das Loslassen. Danach vergehen nochmals rund 50 ms bis zur Kontaktprüfung. Gleichzeitig fordert die [Anleitung im Spiel](ui/data.js) dazu auf, beim Erreichen der Figur zu wischen.

| Nach Loslassen des Aufschlags | Beobachtung beim geraden Testaufschlag |
| --- | --- |
| 1,075 s | Ein unmittelbar vor dem Aufprall beendeter Wisch wird verworfen. |
| 1,083 s | Der Ball springt auf. Wer jetzt loslässt, schwingt ins Leere. Die Schlaganimation sperrt einen erneuten Versuch rund 280 ms lang. |
| 1,225 bis 1,442 s | In diesem Bereich gelang der Rückschlag bei 27 aufeinanderfolgenden Prüfschritten. Der Ball landete jeweils gültig im Gegenfeld. |
| 1,425 s | Der Ball erreicht die Längsposition der Figur. Zum Loslassen bleiben rund 17 ms. Ein jetzt begonnener Wisch über 200 ms scheitert. |

Der Ablauf wiederholte sich auf beiden Seiten und beiden Aufschlagdiagonalen. Exakt getimte Eingaben erlaubten längere Ballwechsel. Im Doppel konnte bei den geprüften ersten Aufschlägen nur die untere Zone der empfangenden Seite antworten. Der Hinweis nannte lediglich die Seite.

### So soll sich der nächste Ballwechsel spielen

1. **Aufschlag.** Das diagonale Zielfeld leuchtet kurz auf. Ein normaler Wisch zum Gegner oder der bisherige gerade Wisch nach oben spielt sicher in die Mitte des gültigen Aufschlagfelds. Bisher wurde die volle horizontale Strecke als seitliche Zielabweichung verrechnet. Künftig zählt die Bewegung zum Gegner als Schwung. Wer schräg zum Gegner wischt, verschiebt das Ziel mit der Neigung stufenlos zur nahen oder fernen Seitenlinie. Erst an den Rändern entsteht ein Fehlerrisiko. Den zweiten Aufschlag und echte Doppelfehler erhalten.
2. **Vorbereitung.** Die empfangende Figur läuft zur erreichbaren Schlagposition, dreht die Schulter und holt aus. Ein Ring am Boden markiert den Aufprall. Danach zieht er sich am Treffpunkt zusammen. Name und Eingabezone leuchten passend auf, etwa «Diana · jetzt wischen». Im Doppel die Aufschlagdiagonale pro Punkt wechseln und die zuständige Person in ihrem tatsächlichen Eingabefeld markieren.
3. **Kontakt.** Während des Wischens den ersten klar gerichteten Bewegungsabschnitt erkennen. Eine leicht frühe Bewegung bis zum erreichbaren Kontakt vormerken. Als Startwert 160 ms Vorlauf testen. Beim Aufschlag erst nach dem gültigen Bodenkontakt zurückspielen. Die Figur darf einen kleinen Schritt zum Ball machen. Das Loslassen beendet die Geste. Es löst keinen weiteren Schlag aus. Ein zu früher Versuch ausser Reichweite darf den anschliessenden gültigen Versuch nicht sperren. Pro Ball und Team nur einen Treffer zulassen.
4. **Flug.** Den Schläger zum berechneten Kontakt führen. Ballabflug, Schlaggeräusch und Treffpose verwenden denselben Zeitpunkt. Ein neutraler Schlag hat sichere Netzhöhe. Richtung lenkt, Tempo verlängert, ein deutlich hoher Wisch spielt einen Lob, eine Abwärtsbewegung Slice. Frühes oder spätes Treffen korrigiert den Winkel nur leicht. Vorhand und Rückhand folgen der Ballseite.
5. **Lernen.** Bei Fehlern genau einen Grund nennen, etwa «Zu früh», «Zu spät», «Netz» oder «Falsches Aufschlagfeld». Im Training dieselbe Zuspielart wiederholen können. Der Kommentar hat in der nächsten Schlagphase Pause.

**Abnahme vor dem nächsten Arbeitspaket**

- Auf beiden Seiten und Diagonalen kurze, mittlere und schnelle Standardaufschläge in beiden Grundrichtungen testen. Jeweils mindestens sechs gültige Rückschläge in Folge mit neutralen Schlägen erreichen. Netzüberquerung, Landung, aktive Seite und Punktestand prüfen.
- Beim mittleren Aufschlag mindestens 300 ms zusammenhängenden Spielraum für den **Beginn** einer normalen Geste anstreben. Je eine 120, 200 und 300 ms lange Geste prüfen. Wer bei Ankunft der Kugel an der Figur beginnt, muss einen erreichbaren Ball noch treffen können. Dazu bei Bedarf das Anflugtempo reduzieren oder den Laufweg anpassen.
- Grenzfälle getrennt prüfen. Keine Eingabe ergibt keinen Rückschlag. Ein unerreichbarer Ball bleibt unerreichbar. Keine verbotene Annahme vor dem Aufsprung, kein zweiter Treffer durch Loslassen, keine gespeicherte Aktion nach Pause oder Punktwechsel. Alle vier Doppelzonen, zweiter Aufschlag, Einstand und Ballmaschine abdecken.

## 3 · Bowling präzise steuerbar machen

Die [Simulation](sports/bowling-rules.js) kennt bereits Reibung, stärkeres Greifen am Bahnende, Pin-Kontakte und Kippen. Zuerst die Abweichung zwischen Anzeige und [Abwurf](sports/bowling.js) korrigieren. Dann die Bewegung auf der Bahn abstimmen.

| Was ich ändern will | Geste | Sichtbare Wirkung |
| --- | --- | --- |
| Standort | Pfeile | Figur, Kugel und Anfang der Linie wandern gemeinsam. Der Zielpunkt bleibt stehen. |
| Ziel | Quer ziehen und loslassen | Die Linie dreht sich um den gewählten Start. Es fällt kein Wurf. |
| Tempo | Zurückziehen und langsam oder schnell nach vorn führen | Die Linie bleibt beim Ausholen fest. Das Tempo des Vorwärtsschwungs bestimmt die Startgeschwindigkeit. |
| Richtung | Gerade oder leicht schräg durchziehen | Eine gerade Bewegung folgt dem gewählten Ziel. Eine schräge Bewegung ändert den Startwinkel. |
| Drall | Den Schwung am Ende nach links oder rechts abrunden | Eine kleine gebogene Markierung zeigt die Drehrichtung. Die Kugel zieht auf den letzten Metern sichtbar zur Seite. |

**Umsetzung in drei Schritten**

1. Beim Loslassen den tatsächlich gewählten Start in die Kugelphysik übernehmen. Anlauf, Hand, Schatten und erste Rollposition müssen ohne Sprung ineinander übergehen. Die Zielhilfe aus demselben Start und Abwurfwinkel berechnen. Beim zweiten Wurf die gewählte Linie mit den verbliebenen Pins beibehalten. Beim Spielerwechsel die Linie zurücksetzen.
2. Die Fingerbahn in gleichmässigen Zeitabständen auswerten. Den Anfang des Vorwärtsschwungs für die Richtung und die Änderung der Richtung am Ende für den Drall verwenden. Kleine Zitterbewegungen ausfiltern. Bei zu wenig Messpunkten den Drall begrenzen. Im Versuch erzeugte derselbe Bogen mit vier statt 24 Abschnitten rund 15 statt 20 cm seitliche Abweichung.
3. Gleiten, Übergang zum Rollen und seitlichen Griff aus Geschwindigkeit, Rotation und Bahnreibung ableiten. Die sichtbare Kugelrotation daran koppeln. Bei Treffern den seitlichen Impuls an Kugel und Pins weitergeben. Erst werten, wenn wackelnde Pins stehen oder gefallen sind. Im Training nach dem Wurf die tatsächliche Spur kurz neben der Ziellinie zeigen.

**Abnahme.** Von Mitte und ±27 cm jeweils gerade auf die Mitte werfen. Der Startfehler darf höchstens 1 cm betragen, der seitliche Fehler nach 17,9 m höchstens 3 cm. Dieselben aufgezeichneten Bögen bei 30, 60 und 120 Eingabeereignissen pro Sekunde dürfen dort höchstens 3 cm auseinanderliegen. Gespiegelte Gesten müssen spiegelbildlich laufen. Bei gleicher Drehbewegung soll ein langsamer Wurf stärker abbiegen. Zusätzlich einen einzelnen Aussenpin gezielt räumen, beide Rinnen, einen Streifschuss, einen Strike, einen Spare, den zehnten Frame und das Stechen prüfen. Die Physik entscheidet über die Pins.

## 4 · Golf, Boxen und Baseball

| Reihenfolge | Änderung | Abnahme |
| --- | --- | --- |
| 3 · [Golf](sports/golf.js) | Sobald die Bewegung überwiegend quer verläuft, bis zum Loslassen nur zielen. Für den Schlag Ausholen oder einen klaren Vorwärtsimpuls erkennen. Kraftbalken und Distanzschätzung aus derselben Berechnung wie den Startimpuls ableiten. Auf dem Grün feinere Dosierung und Gefälle anzeigen. «Eingelocht» für die Puttübung verwenden. | Die gemessene schräge Zielgeste kostet keinen Schlag. Drei Kraftstufen rollen auf ebenem Grün zunehmend weit. Putts aus 2, 4 und 8 m, Wind, Sand, Wasser, Strafschlag und echtes Hole-in-One prüfen. |
| 4 · [Boxen](sports/boxing.js) | Tippen, Halten und Wischen pro Finger eindeutig trennen. Sobald die Deckung sichtbar ist, beendet Loslassen nur die Deckung. Ausweichen, Haken und Aufwärtshaken über die dominante Richtung unterscheiden. Kurzes Treffergeräusch und Rückbewegung erst bei Kontakt. | 100 ms Tippen ergibt genau eine Gerade. Ab sichtbarer Deckung kein Schlag beim Loslassen, auch bei 183, 200 und 225 ms. Beide Seiten gleichzeitig, Konter, leere Ausdauer, Anzählen, Pause und abgebrochene Berührung prüfen. |
| 5 · [Baseball](sports/baseball.js) | Die Wurfzone beim Anflug sichtbar halten. Vor der Platte ein kurzes optisches Timingzeichen geben. Im guten Treffbereich bestimmt die Wischrichtung das Ziel, das Timing vor allem die Qualität. Ausserhalb bleiben Foul und Fehlschlag möglich. Bei knappen Würfen Läufer, Ball und entscheidende Base zusammen zeigen. | Gleicher gerichteter Schlag bei idealem Zeitpunkt und ±50 ms bleibt auf der gewählten Seite. Alle vier Wurfarten, bewusstes Durchlassen, Fly Out, Bodenball, Doppelspiel, Home Run, Wiederholung und Rollenwechsel prüfen. |

## 5 · So wird geprüft

- **Vor jeder Änderung** den jeweiligen Fehler als wiederholbaren Test festhalten. [Eingabeverlauf](core/input.js) und [Spieluhr](main.js) gemeinsam prüfen. Zeitabstände, Startzone und Zwischenpunkte erhalten. Einen begonnenen Wisch beim Überschreiten der Mittellinie weiter derselben Person zuordnen. Bei Abbruch, Rotation und Pause vorgemerkte Aktionen löschen.
- **Automatisiert** die [Regeltests](tests/rules.mjs) weiterführen und die [Browserprüfung](tests/browser.py) erweitern. Der bisherige Tennischeck prüft nach einem festen Schlagzeitpunkt nur «Links am Ball». Künftig die Landung des Rückschlags und mehrere Seitenwechsel prüfen. Die aktuelle Erwartung «Hole-in-One» im Putttraining korrigieren. [Feldspiel](tests/field.py) und [Ton](tests/sound.py) erneut prüfen.
- **Im Spiel** zuerst bei 844 × 390 und 640 × 360, dann auf einem echten Android-Gerät und iPhone im Querformat testen. Maus, Tastatur, gleichzeitige Berührungen und unterschiedliche Bildraten abdecken. Pro Sport ein Training und ein Duell, danach Meisterschaft mit Übergaben, Pause, Fortsetzung und Revanche. Anleitung, Pausenhilfe und eingeblendete Gesten im selben Schritt aktualisieren.
- **Ohne Einweisung** fünf neue Zweierteams testen lassen. Mindestens vier Teams sollen in der ersten Minute einen gültigen Aufschlag mit drei Rückschlägen schaffen. Beim Bowling sollen mindestens vier Teams nach einem Fehlwurf auf Ansage weiter links oder rechts treffen und erklären können, wie sie den Drall geändert haben. Erfolg und häufigste Fehlinterpretation je Team notieren.

### Nachweis zum Ausgangsstand

Geprüft wurde `nassfutter-sports` lokal unter Windows mit Chrome 159.0.8154.108 bei 844 × 390. Die 49 Spieldateien entsprachen vor der Prüfung dem Stand `87694c0`. Für Messungen wurden nur die im Testbrowser ausgelieferten Module instrumentiert. Eingaben kamen über emulierte Berührungen, Maus und reproduzierbare Gesten. Die Tennisversuche liefen mit fortlaufender Spieluhr und zusätzlich in festen Schritten von 1/120 s. Der gerade Testaufschlag war 30 % der Fensterhöhe lang, dauerte 200 ms und hatte keinen Rückschwung. Die Zeiten beschreiben diesen Versuch.

**Bestanden** · Alle zwölf bestehenden Regeltests mit `node --test --test-isolation=none nassfutter-sports/tests/rules.mjs`. Die gezielten Browserläufe meldeten keine JavaScript- oder Ladefehler.

**Fehlgeschlagen** · Die in Abschnitt 1 beschriebenen Bedienfälle bei Tennis, Bowling, Golf und Boxen. Beim Baseball wurde die Empfindlichkeit gemessen.

**Nicht geprüft** · Echte Mobilgeräte, Spielversuche mit neuen Teams und die Abnahmekriterien für die geplanten Änderungen. Die Browserwerte sind keine Erfolgsquoten menschlicher Spieler.
