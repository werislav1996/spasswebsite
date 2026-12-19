# Last Boarding · Ballistik und Reservemunition

[Waffenprofile, Schussablauf und neue Messungen vom 19. Dezember 2026](WAFFENGEFUEHL.md) · Die folgenden Bilder und Messwerte dokumentieren den früheren Stand vom 18. Dezember.

18. Dezember 2026 · [Aufgaben C02, W01 bis W06 und B01](AUFGABEN.md) · [Werkstatt](WAFFEN.md)

## Nachspielen

In der Werkstatt unter **Werte** zwischen 3, 6 und 12 m wechseln. **Rumpf-TP** zeigt den Schaden, wenn alle Geschosse den Rumpf treffen. Die Zahl hinter dem Namen einer Flinte gibt die Anzahl der Schrotkugeln an. Im Training auf der gelben Linie die eigene Spur wählen. Die festen Gepäckstücke 01, 03 und 05 stehen 3, 6 und 12 m vor der Linie. Nummer 02 und 04 bewegen sich seitlich, sofern reduzierte Bewegung ausgeschaltet ist.

Die Anzeige nennt die mittlere Entfernung der Treffer, die Anzahl der treffenden Geschosse und den erzielten Schaden. Sterne geben einen Bonus. Die letzten 45 Treffer bleiben als Punkte auf den Gepäckstücken sichtbar. Trefferquote und Serie zählen pro Patrone höchstens einen Treffer, auch bei mehreren berührten Gegnern.

## Vergleich der Klassen

| Modell | Klasse | Geschosse | 3 m | 6 m | 12 m | Äusserster Treffer bei 12 m |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| TED-AR | Sturmgewehr | 1 | 1,00 | 1,00 | 0,97 | 0,6 cm |
| MIAU-7 | MP | 1 | 1,00 | 1,00 | 0,81 | 1,1 cm |
| TED-VENTION | Präzisionsgewehr | 1 | 3,00 | 3,00 | 3,00 | 0,2 cm |
| TED-45 | Pistole | 1 | 2,00 | 1,91 | 1,39 | 0,9 cm |
| ATLAS B7 | Leichtes MG | 1 | 1,00 | 1,00 | 0,95 | 1,1 cm |
| DONNERPFOTE | Flinte | 9 | 3,00 | 2,57 | 1,29 | 80,9 cm |
| KATER 12 | Flinte | 8 | 3,00 | 2,49 | 1,28 | 91,6 cm |
| MURR-14 | Flinte | 8 | 3,00 | 2,66 | 1,31 | 69,0 cm |
| WESTERN 87 | Flinte | 7 | 3,00 | 2,76 | 1,32 | 56,7 cm |

Die Schadenswerte sind anhand der Werkstattformel berechnete volle Rumpftreffer. Die letzte Spalte misst für **eine** reproduzierbare Patrone den grössten Abstand zum Zielpunkt auf einer unbegrenzten Ebene. Sie gilt für ruhiges Zielen im Stand, Standardausrüstung und Startwert 141 des Testgenerators. Die Streuung variiert im Spiel. [`ballistics.js`](ballistics.js) liefert `pattern`, `dispersion` und `damage` für Werkstatt, Training und Kampagne.

## Prüfung im Spiel

Der Browserablauf verwendet die echte Schussfunktion in [`mission.js`](mission.js) und kontrollierte Ausgangspositionen. Für die halbe und vollständige Deckung fügt der Test am Check-in eine schmale undurchlässige Platte zwischen Martin und einer Wache ein. Die Messung verwendet dieselbe animierte Wache in derselben Pose für alle Waffen.

- **Treffer und Deckung.** Bei 3 m treffen bei der DONNERPFOTE alle neun Kugeln die Wache und verursachen 3,00 TP. Hinter der halben Deckung kommen 1,00 TP an. Volle Deckung stoppt alle Kugeln. Bei 12 m ergeben sich ohne Deckung 0,49 TP, mit dem TED-AR 0,97 TP. Das breitere Trainingsziel fängt auf 12 m sieben der neun Kugeln ab.
- **Reaktionen.** Einzelschüsse auf Kopf, Rumpf, Schulter, Arm und Bein melden jeweils die passende Zone. Die Prüfung erfasst den Kopf zusätzlich in der veränderten Trefferpose.
- **Rückstoss.** Auf einer Ebene bei 12 m beträgt die maximale Abweichung zum ersten Schuss mit dem TED-AR nach drei und zehn Schüssen 2,46 und 3,17 cm. Mit Griff sind es 1,93 und 2,49 cm. Nach 1,5 Sekunden Ruhe sind beide Rückstossachsen wieder bei null.
- **Werkstatt.** Vergleich und Distanzwechsel wurden bei 360 × 640, 844 × 390 und 1100 × 650 geprüft. Alle 29 Waffen wurden auf den drei Trainingsdistanzen ausgelöst.

## Reserve am Check-in

Für den ersten Spielversuch gilt die Begrenzung in der regulären Kampagne vom Alarm bis zum Abschluss der Evakuierung. Kapiteltraining, Zeitrennen, Schiessstand und spätere Abschnitte behalten das bisherige Nachladen. Ein **+** in der Munitionsanzeige zeigt die verbleibende Reserve an.

Je Startmodell steht ein Magazin als Reserve bereit. Beim Nachladen wird nur die tatsächlich ergänzte Menge abgezogen. Ein Waffenfund überträgt das Magazin. Varianten desselben Modells teilen ihre Reserve. An Schalter 01 und 04 füllt jede Kiste die Reserve der getragenen Modelle einmal auf. Wenn beide Waffen samt Reserve leer sind, gibt auch eine verbrauchte Kiste ein Notmagazin für die aktive Waffe aus.

[`pickups.js`](pickups.js) stellt die Kisten bereit. Der Kontrollpunkt speichert Restmengen und bezogene Kisten in `story.ammoStock`. Der Test lädt das TED-AR von vier auf 30 Patronen nach, prüft die vier verbleibenden Reservepatronen über einen Waffenfund und einen gespeicherten Kontrollpunkt hinweg und erreicht beide Kisten sowie das Notmagazin. Die Begrenzung bleibt für die weitere Erprobung auf diesen Abschnitt beschränkt.

## Wechsel nach dem Sprint

Bei einem kurzen Schuss und einem Waffenwechsel zwischen zwei Simulationsschritten behält `switchWeapon` den bereits angenommenen Schuss. Nach der Sprintpause löst `triggerStep` ihn mit der ursprünglichen Waffe aus und beginnt dann den Wechsel.

Der Test führt je Eingabe zwei Folgen aus. Einmal kommen Schuss und Wechsel während der Sprintpause vor demselben Simulationsschritt, einmal folgt der Wechsel 20 ms nach dem Schuss bei vollem Zielen. Mit Tastatur und Maus, emuliertem Touch und virtuellem Standard-Gamepad waren es jeweils ein Schuss, 29 Patronen im TED-AR und zwölf in der nun aktiven MIAU-7. Die grösste gemessene Verschiebung an sichtbaren Waffen- und Handpositionen betrug 7,43 cm je 10 ms im lokalen Modellraum. Geprüft wurde dieses Waffenpaar. Ein physisches Handy oder Gamepad wurde nicht verwendet.

## Nachweise

| [Werkstatt bei 844 × 390](terminalbilder/distanzvergleich.jpg) | [Training bei 1100 × 650](terminalbilder/schiessstand.jpg) |
| --- | --- |
| ![Rumpfschaden mit 12 m Distanz](terminalbilder/distanzvergleich.jpg) | ![Neun Treffer aus einer Patrone auf sechs Meter](terminalbilder/schiessstand.jpg) |

- `node tests/last-boarding-ballistics.test.cjs` · [Fünf Tests](../tests/last-boarding-ballistics.test.cjs) zu Streuung, Trefferverteilung, Erholung und Reserven bestanden.
- `python -X utf8 tests/last-boarding-ballistics.py --firefox` · [Browserprüfung](../tests/last-boarding-ballistics.py) mit [Teststeuerung](../tests/last-boarding-ballistics.js) in Firefox 155 bestanden. Ohne den Schalter startet Chrome. Frühere Teilprüfungen liefen in Chrome 159, beim Folgelauf beendete sich Chrome vor dem Seitenaufruf. Der vollständige Prüflauf einschliesslich der Eingabefolgen stammt aus Firefox.
