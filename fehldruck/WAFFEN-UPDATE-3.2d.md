# FEHLDRUCK · Waffenwerkstatt 3.2d

Alle **22 Gewehre, vier DMRs und neun Sniper** haben jetzt eine eigene Sonderprobe. Die 24 neuen Vorführungen zeigen mechanische Bewegungen in der Nahaufnahme. Im gesamten Arsenal findest du damit **103 Sonderproben für 95 der 120 Modelle**. An 87 Modellen lässt sich ein Detail des taktischen Kits separat wechseln.

## Ausprobieren

1. Öffne **Archiv → 3D-Werkstatt** und suche nach **3.2d**. Die Klassen **Gewehre**, **DMRs** und **Sniper** grenzen die Auswahl ein.
2. Wähle **Modernisierungskit → Taktisch**. Unter der 3D-Ansicht erscheint die Sonderprobe. Bei einem gespeicherten Kit II mit Serienteil nennt der Hinweis die dafür nötige Option.
3. Halte den Film mit **Pause** an und springe über die Liste der Handgriffe zur gewünschten Stelle. Mit **−1** und **+1** bewegst du die Animation in Schritten von 1/120 Sekunde. Die Zeitlupe lässt die Tonhöhe unverändert.
4. Probiere **Sonderprobe Drehkammer** oder **Sonderprobe Geradezug** in der Suche aus. Zum Gegenüberstellen zweier Ausführungen öffne [Waffen und Umbauten vergleichen](WAFFEN-UPDATE-3.3.md#zwei-umbauten-vergleichen).

## Gewehre

| Modell | Kit-II-Teil | In der Sonderprobe |
|---|---|---|
| AKM | Lamellenhandschutz mit Fenster | Eine helle Nase zeigt den Weg des Verschlussträgers. |
| Winchester 1894 | Breiter Hebelschuh | Die gerippte Unterseite folgt dem Bogen des Unterhebels. |
| Steyr AUG A1 | Optikbrücke und Magazinwippe | Die Wippe am hinteren Schacht gibt das teilgefüllte Magazin frei. |
| FAMAS F1 | Durchbrochener Tragegriff mit Stützenlager | Die beiden Beine schwenken aus dem Tragegriff. |
| HK G36C | Flache Visierschiene mit Klappraste | Die Raste löst sich vor dem Schwenk der Schulterstütze. |
| SIG Stgw 57 | Lochmantel mit Gelenkschellen | Die Manschetten bewegen sich mit den Stützfüssen. |
| HK G11 | Sichtfenster über der Drehkammer | In achtfacher Zeitlupe lassen sich die drei Takte der Salve einzeln verfolgen. |
| FN FAL | Gerippter Handschutz mit Verschlussfang | Beim Leerwechsel gibt die Wippe den Verschluss frei. |
| AN-94 | Rücklauffenster mit Wegmarken | Zwei Schüsse und ein gemeinsamer Rücklauf sind in Zeitlupe zu hören und zu sehen. |
| HK G3A3 | Profilwange und Schlagkappe | Die Kappe folgt dem Spannhebel beim Abschlag nach dem Magazinwechsel. |
| SIG SG 553 | Kompakte Vorderschale mit Fangklinke | Die Klinke nimmt die seitlich angeklappte Stütze auf. |
| SKS | Ladebrücke mit Federbacken | Die Backen führen den Ladestreifen. Zehn Patronen wandern in den festen Kasten. |

## DMRs

| Modell | Kit-II-Teil | In der Sonderprobe |
|---|---|---|
| Dragunov SVD | Höhenverstellbare Schaftbacke | Beim Anheben werden die Kerben der Führungen sichtbar. |
| M14 EBR | Längsschlitten am Chassis | Die Rasttaste läuft über die seitlichen Stellmarken. |
| SIG SG 550-1 Sniper | Klappbare Heckstütze | Erst schwenkt die Auflage aus, dann fährt der Fuss aus. |

## Sniper

| Modell | Kit-II-Teil | In der Sonderprobe |
|---|---|---|
| Remington 700 | Kammerführung im Präzisionschassis | Der Mitnehmer gleitet beim Repetieren über die Schiene. |
| Accuracy International AWM | Absenkbare Wangenauflage | Das Polster gibt den Weg für den Verschluss frei. |
| Barrett M82A1 | Rücklauffenster im Laufmantel | Ein markierter Bund macht den kurzen Rücklauf sichtbar. |
| VSS Vintorez | Geteilter Hitzeschild | Die Aussenschale schwenkt vom integrierten Dämpfer weg. |
| Solothurn S18-1000 | Doppelhebel am Seitenschacht | Die Klinken rasten beim Einsetzen des seitlichen Magazins ein. |
| Karabiner 31 | Geriffelte Griffrolle | Der Griff folgt dem geraden Weg der Kammer. |
| Walther WA 2000 | Nussbaumgriff mit Daumenauflage | Die Auflage schwenkt aus dem Holz. |
| Mosin-Nagant M91/30 | Chassis mit Spannzeiger | Der Zeiger dreht sich mit dem Kammergriff und bewegt sich anschliessend zurück. |
| Barrett M95 | Hinterer Einführtrichter | Die Sperre am hinteren Schacht rastet vor der Kammerbewegung ein. |

## Was bleibt gespeichert?

Die Vorlage **Taktisch** wählt das neue Teil aus. Mit **Übernehmen** speicherst du den Entwurf. Alte Profile, laufende Montagen und Spielstände behalten ihre bisherigen Teile. Beim manuellen Einbau von Kit II ist die Serienausführung vorausgewählt.

Sonderproben laufen auf einer Kopie. Für das HK G11 und die AN-94 verwendet die Kopie den Salvenmodus. Die SKS zeigt den festen Kasten und die offene Visierung. Für Stützen und Schaftbewegungen erhält das Vorführstück die benötigten Teile. Eigene Magazine, Unterlaufmodule, Licht und Munition bleiben am Original erhalten. Modellnummern, Fundorte und die Spielwerte der vorhandenen Teile bleiben gleich.

## Tests

Im Verzeichnis `fehldruck` lassen sich die Modell-, Ton- und Werkstatttests einzeln ausführen.

```sh
node tests/werkstatt32d.mjs
node tests/kit32d-gewehre.mjs
node tests/kit32d-praezision.mjs
node tests/werkstatt32d-klang.mjs
node tests/werkstatt32a.mjs
node tests/kit32-details.mjs
python -B tests/werkstatt32a.py --bilder /tmp/werkstatt-32d
python -B tests/werkstatt29d-klang.py --32d --clips /tmp/werkstatt-32d-ton
```
