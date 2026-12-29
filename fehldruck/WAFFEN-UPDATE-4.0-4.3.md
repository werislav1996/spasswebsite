# Waffenwerkstatt 4.0 bis 4.3 · Einsatz 8

Öffne im **Archiv** die **3D-Werkstatt** und wähle **Einsatz 8**. Der Filter enthält die Modelle 129 bis 136. Mit der Suche nach `Sonderprobe 4.2` findest du dieselbe Gruppe. Der Schiessstand übernimmt den aktuellen Entwurf. Eine laufende Kampagne behält die dort montierten Teile.

## 4.0 · Gehäuse

Wechsle unter **Gehäuse** zwischen Klassisch, Modern und Freier Umbau und lasse die anderen Teile gleich. Jede Schale hat eine eigene Kontur und einen Einsatz, der sich mit der Waffe bewegt. Bei der M200 folgt der Rändelkranz dem Höhenturm, bei der Gämse dreht sich die Nabe mit der Seilrolle. Über **Einbau ansehen** kannst du den Wechsel für alle 24 Gehäuse abspielen.

## 4.1 · Wählbare Teile

| Modell | Teile zum Ausprobieren |
| --- | --- |
| Chronos | Draht- oder Stummelschaft, kompakte 32er-Trommel, Speichen- oder Ausgleichsring |
| Gämse | Felszahn oder Eiskralle, kurze Schulterstütze |
| Javelin | Schrägtubus oder Rippenblock am Sucher |
| M200 Intervention | Offener Dreiecksbügel oder Fingermulden, Klarsichtmagazin für sieben Patronen |
| Tomahawk und Pistole | Hammerkopf oder zweite Schneide, Doppelholm oder Eschenstiel, langes Pistolenmagazin |
| GL06 Billard | Offene Wangen oder Blockauflage, unterschiedlich lange Läufe, abnehmbarer Schaft |
| FPV Hornisse | Fachwerkrahmen für mehr Reichweite oder Delta-Rahmen für mehr Flugzeit |
| Browning M2 | Gitter- oder Kufenstativ, verlängerter Lauf |

Die Stiele des Tomahawks lassen sich mit jedem Axtkopf kombinieren. Die GL06 legt das Polster ab, sobald der Schaft entfernt wird. Beim Einklappen bleiben das Polster der GL06 und die Wangenauflage der Intervention am Schaft.

## 4.2 · Vorführungen

Mit **Prüfen** startest du die Inspektion. Die drei Gehäuse und Kit I bieten pro Modell je eine Sonderprobe. **Taktisch** aktiviert zusätzlich die Nahaufnahme von Kit II. Wähle in der Zeitleiste eine Marke oder springe mit **−1** und **+1** einen Takt weiter oder zurück.

| Waffe | Bewegung im Spiel | Nahaufnahme in Kit II |
| --- | --- | --- |
| Chronos | Der Daumen dreht den Fokusring. | Die Klinke wandert mit den Fokusmarken. |
| Gämse | Der Greifkopf öffnet und schliesst sich beim Auswerfen und Einholen. | Die Führungsrolle dreht sich mit der Winde. |
| Javelin | Die Kappe schwenkt aus dem Weg und das Rohr gleitet aus der Halterung. | Die Sucherfassung dreht sich bei der Zielerfassung. |
| M200 | Beim Repetieren hebt der Zubringer eine Patrone an. | Der Rastzeiger folgt der Entfernungseinstellung. |
| Tomahawk | Die freie Hand hebt das zurückgeholte Beil an. | Der Fangbügel öffnet sich und schliesst beim Bergen. |
| GL06 | Das Rohr gleitet zuerst nach vorn, dann kippt es zum Auswerfen der Hülse. | Das Kippsegment folgt der Kammer. |
| Hornisse | Die Daumen folgen den Steuerknüppeln, die Halterung gibt die Drohne frei. | Die Verriegelung greift beim Einsetzen. |
| M2 | Beim Einpacken falten sich die Beine zurück. | Die Vorschubklinke bewegt sich mit dem Gurt. |

Die Werkstatt spielt Begegnungen mit Zielen und das Wiederaufnehmen des Beils an einer Kopie nach. Im Einsatz entscheidet die Spielsituation, wann ein Kontakt zustande kommt.

## 4.3 · Prüfungen und Darstellung

Ladestände verwenden gemeinsame Geometriepuffer. Jeder abgelegten Waffe bleibt ihre eigene sichtbare Patronenzahl erhalten. Die Werkstatt bündelt die Skalenstriche der acht Kit-Details und aktualisiert die festen Flächen der Modelle über ihre beweglichen Träger.

Für die automatischen Prüfungen im Verzeichnis `fehldruck` die folgenden Befehle ausführen.

```sh
node tests/werkstatt40-form.mjs
node tests/werkstatt41-teile.mjs
node tests/werkstatt42-bewegung.mjs
node tests/werkstatt43.mjs
node tests/werkstatt43-bestand.mjs
node tests/werkstatt37.mjs
node tests/werkstatt37-achsen.mjs
node tests/werkstatt37-leistung.mjs
```

Der Kontakttest prüft die sichtbaren Baugruppen anhand ihrer Begrenzungsboxen. Für jedes Gehäuse wählt er alle angebotenen Schaft- und Magazinformen mindestens einmal. Der Bewegungstest durchläuft das Arsenal mit reduzierter Darstellungsqualität und prüft in Stichproben sichtbares Zubehör und gültige Transformationen. Eigene Tests kontrollieren die Lage der Anbauteile während des Klappens und den zeitlichen Verlauf der acht Spezialmechaniken.
