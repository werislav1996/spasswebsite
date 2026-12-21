# FEHLDRUCK · Blicksteuerung und Mausprobe

[Spiel starten](index.html) · [Mit lokaler Diagnose öffnen](index.html?mausdiagnose=1) · [Wachdienst und Schauplätze](WACHDIENST.md)

## Was sich belegen lässt

Am Stand `19b7547` kamen zwei Dinge zusammen. Die Bewegung wurde bei gedrückter linker oder rechter Taste auch ohne bestätigte Maussperre angenommen. Die Eingabezeitleiste addierte alle Bewegungen bis zum nächsten Simulationsschritt. Ein einzelner senkrechter Rohwert von −700 oder zweimal −350 ergab so bei Standardempfindlichkeit +1,47 rad. Diesen Winkel behielt der Spieler nach dem Loslassen bei. Derselbe Effekt gelang im Fokus und beim Warten auf die Sperre. Die Quelle sporadischer Rohwerte auf echter Hardware bleibt ungeklärt.

Im neuen Stand entscheidet der Besitz der Sperre auf dem aktuellen Spiel-Canvas. Ein Klick zum erneuten Anfordern feuert keine Patrone ab. Bei fehlender Freigabe lässt sich **Ziehen** wählen. Die mittlere Maustaste halten und die Maus bewegen. Beim Absetzen beginnt der nächste Zug an der neuen Cursorposition. Links feuert, rechts zielt. Mit gedrückter linker oder rechter Taste kann man dabei ebenfalls nachführen. In den Optionen lässt sich für die laufende Sitzung zwischen Ziehen und Maussperre wechseln.

## Messwerte im Browser

Chrome 159.0.8154.108 unter Windows, 1366 × 768, Direct3D 11 auf der Radeon 740M. Synthetische Pointer-Ereignisse ab neutralem Blick, ohne Umkehr oder aktiven Zoom. Die beiden Spaltenpaare enthalten die übernommene Änderung und den gespeicherten Endwinkel in Grad. Neun weitere Schritte kontrollieren den ausbleibenden Restimpuls. Positive Blickhöhe zeigt nach oben.

| Rohwert X / Y | Situation | Änderung vorher | Ende vorher | Änderung jetzt | Ende jetzt |
| --- | --- | ---: | ---: | ---: | ---: |
| 0 / −5 | Standard | +0,602 | +0,602 | +0,602 | +0,602 |
| 0 / −700 | Einzelwert | +84,225 | +84,225 | 0 | 0 |
| 0 / −350, 0 / −350 | Ein Schritt | +84,225 | +84,225 | 0 | 0 |
| 0 / −292 | Empfindlichkeit 2,4 | +84,225 | +84,225 | 0 | 0 |
| 0 / +700 | Gegenrichtung | −84,225 | −84,225 | 0 | 0 |
| +12 / +700 | Diagonale, Blickhöhe | −84,225 | −84,225 | 0 | 0 |
| +12 / +700 | Diagonale, seitlich | +1,444 | +1,444 | +1,444 | +1,444 |
| 0 / −700 | Fokus aktiv | +84,225 | +84,225 | 0 | 0 |
| 0 / −700 | Rechte Taste vor Bestätigung | +84,225 | +84,225 | 0 | 0 |
| 0 / −700 | Linke Taste vor Bestätigung | +84,225 | +84,225 | 0 | 0 |

Die linke Taste löste in der Referenz zusätzlich einen Schuss aus. Der Kamerawinkel lag dann mit Rückstoss bei +84,323 Grad. Jetzt bleiben Winkel und Schusszähler bei null. Die kleine Bewegung entspricht 5 × 0,0021 rad. Der durchgehende Schwenk mit insgesamt 1496 / −700 Einheiten in 160 ms erreicht weiterhin die natürliche Blickgrenze und eine halbe Umdrehung. Der auf ±π normierte horizontale Endwert beträgt −179,9996 Grad.

## Was die Prüfung unterscheidet

- `maus.js` führt bei `lock`, `change`, `denied` und `ready` die Zustände frei, angefordert, gesperrt und ziehen. Erst `pointerlockchange` mit dem richtigen Canvas bestätigt. Fehler, eine ausbleibende Bestätigung nach 1,8 s oder ein fehlendes Browser-API zeigen die Alternative an. Eine verspätete Freigabe im Menü wird wieder gelöst.
- `packet` prüft die Zeit relativ zur aktuellen Sitzung und verwendet genau eine Quelle. Ein gültiges Bündel ersetzt das Hauptereignis. Bei fehlenden oder fehlerhaften Teilwerten wird das Hauptereignis geprüft. Eingaben vor dem letzten Zustandswechsel, über 320 ms alte Werte, mehr als 8 ms in der Zukunft liegende oder rückwärts laufende Zeitstempel werden verworfen. Epochenzeit wird auf die Browseruhr umgerechnet. Die Zeittoleranz ist grösser als die maximale Nachholzeit der Spielschleife von 100 ms und lässt einen kurzen Hänger zu.
- `achse` arbeitet vor Zoom und Empfindlichkeit getrennt auf X und Y. Der erste Wert nach dem Wechsel oder nach mehr als 80 ms Ruhe darf bis 112 Geräteeinheiten betragen. Danach gelten 192. Das lässt bei 125 Hz bereits den geprüften schnellen Schwenk mit rund 75 Einheiten je Meldung durch. Bei zwei gleichgerichteten zeitlich getrennten Folgemeldungen innerhalb von jeweils 16 ms wächst der Spielraum bis zum 2,8-Fachen des letzten Werts, höchstens 480. Mehrere abrupte Teilwerte in 2 ms über 220 beziehungsweise der höheren Verlaufstoleranz löschen auch die noch wartenden Anteile dieser Achse. Der andere Bewegungsanteil bleibt erhalten. Es gibt keine nachträgliche Verteilung auf weitere Bilder.
- Die Schwellen sind begründete Startwerte aus synthetischen Proben. Eine sehr schnelle echte Einzelmeldung kann ebenfalls verworfen werden. Zwei identische Folgen aus einer absichtlichen Bewegung und einer Störung lassen sich ohne weitere Informationen nicht unterscheiden. Ein bereits verarbeiteter Wert wird nie rückwirkend zurückgedreht.
- `controls.js` verwendet weiter `timeline` und `sample` für Maus, Berührung und Sensor. `flush` verwirft vorgemerkte Bewegungen, die alte Ziehbasis und die Sensorzeit. `leitstand.js` addiert in `merge` die bewusste Stickbewegung, beim Waffenrad ruht der Blick. Die Totzone von 0,17 bleibt erhalten.
- `mission.js` addiert Gier- und Höhenwinkel einmal vor `worldInput` in `fokus.js`. Der Fokus bremst die Welt. Die Zielhilfe kann bei Touch oder Controller die gespeicherte Richtung im Visier nachführen. Nur während der Liftfahrt dreht `assignments.js` bei `liftTravel` die Kabinenansicht und dämpft die Blickhöhe mit 0,988 pro Weltschritt. Diese vorhandene Regie greift ausserhalb der Fahrt nicht ein. `main.js` addiert bei `camera.rotation.set` Rückstoss und Atembewegung nur für das Bild.

## Reproduzieren

Im Ordner `fehldruck` den Referenzbaum mit der unveränderten Spielversion als `--root` angeben. Das Skript liegt im neuen Baum. Die Testseite friert die Browseruhr kontrolliert ein, ersetzt die Freigabemeldungen und sendet Pointer-Ereignisse an die echte Spielfläche. Sie verwendet die Eingabezeitleiste, den Controller, die Spielsimulation und die gerenderte Kamera. Im regulären Browserlauf prüft Chrome die eigene Maussperre mit Playwright-Eingaben.

```sh
python -B tests/maus.py --vorher --root <Pfad-zum-Referenzbaum>
python -B tests/maus.py
python -B tests/browser.py --gpu
python -B tests/steuerung.py
python -B tests/bedienung7.py --gpu
python -B tests/fokus.py
```

Der Schwenk umfasst 48 Kombinationen aus 30, 60, 120 und 144 vorgegebenen Renderbildern pro Sekunde, 125, 500 und 1000 Ereignissen pro Sekunde, einzeln oder gebündelt und mit oder ohne Fokus. Die Toleranz des Endwinkels beträgt 0,000001 rad. Im selben emulierten Touchfenster mit aktivierter Sensorfreigabe prüft `steuerung.py` den Wechsel vom Fingerzug zur bestätigten Chrome-Maussperre und wieder zurück. Vorgemerkte Bewegungen gehen beim Wechsel verloren, der nächste bewusste Zug bleibt wirksam. Die Prüfung umfasst beide Vorzeichen, ungültige Einzelwerte, veraltete Pakete, 210 und 230 ms Pause zwischen Ereignissen, Visier, Wechsel, Umkehr, Sperrverlust, verspätete und abgelehnte Sperre, Rätsel, Pause, Tabwechsel, Fenstergrösse, Tod, Waffenrad, Stickdrift und kombinierten Stick- und Mausblick. Der Renderplan prüft die Zeitrechnung. Er misst keine 144 Hz auf einem physischen Bildschirm.

## Kurze Probe mit der eigenen Maus

1. [Diagnose einschalten](index.html?mausdiagnose=1), **Üben** starten und die obere Kante eines Ziels anvisieren. Mehrfach waagrecht eine schnelle halbe Drehung versuchen. Beim Absetzen kurz stillhalten. Dann bewusst schnell nach oben ziehen.
2. Mit der rechten Taste zielen, die Waffe wechseln, Esc drücken und fortsetzen. Während der Freigabe die Maus bewegen. In einem Sondereinsatz die Probe mit Z und nach einem Wechsel zu einem anderen Tab wiederholen.
3. Nach einem unerwarteten Sprung pausieren und bei Bedarf in der Browserkonsole `console.table(window.mausbericht().slice(-30))` aufrufen. Die Abfrage gibt eine Kopie zurück. Ereigniszeit, Quelle, Sperrwechsel, Rohwerte, Bündelanzahl und -summen, Empfindlichkeit, Zoom, übernommene Winkel und Blickhöhe vor und nach dem Schritt stehen getrennt von `kick`, `breath` und `camera`. Die Winkel im Puffer sind in Radiant.
4. Das normale Spiel ohne Diagnoseparameter öffnen, um die Probe zu beenden. Höchstens 192 Einträge bleiben im Speicher des Diagnose-Tabs. Es gibt keinen Versand, keine Datei und keine Speicherung der Eingaben im Spielstand.

Für die Messreihe stand keine von Hand bediente Maus zur Verfügung. Betriebssystem, Mausmodell, Abfragerate und die Umstände eines realen Ausreissers bleiben deshalb offen.
