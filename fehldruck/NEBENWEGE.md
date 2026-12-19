# FEHLDRUCK · Nebenwege und Haustechnik

Die beiden Umwege sind freiwillig. Die Karte für den Zutritt und die Druckplatte bleiben für die Geschichte erforderlich. Ein Tritt gegen eine der drei Holztüren öffnet den Weg und alarmiert Wachen in Hörweite. Auch Beschuss oder eine Explosion können die Tür brechen. An zwei Türen hilft General Ted auf den ersten beiden Etappen. Die kleine Glocke mit seinem Namen anvisieren, die angezeigte Aktion wählen und warten, bis er den Riegel löst.

<details>
<summary>Wege, Geschichten und Fundstücke anzeigen</summary>

- **Botenzimmer** · Westlich der Loge führt die Tür neben der ersten Glocke zu den Sortierfächern. Am Pult unter «Dienst / 17» liegen die Briefe eines pensionierten Boten und der Umbau **Kurier** für die MP. Am Ende des Raums unter «Ducken» in die niedrige Aktenrutsche gehen. Ihr Ausgang liegt bei den Papierrollen.
- **Retusche** · An der Nordwand der Rotation führt eine Holztür ins Fotolabor. Links am Pult unter «Negativ / 2» verrät Laras Abzug, wer aus dem Bild verschwinden sollte. Dort liegt **Prisma** für das Gewehr. Rechts führt die Aussentreppe zum Dach. Ted kann die Tür oben zum Steg öffnen.
- Die Notizen lassen sich wiederholt lesen. Die Entdeckung und der eingesprochene Kommentar werden pro Fund und Partie einmal ausgelöst.

</details>

## Was ein Treffer verändert

- Die blauen Ventile sprühen zwölf Sekunden lang Wasser. Eine Lache bleibt liegen und verändert die Schritte. Dampf aus den roten Ventilen unterbricht sieben Sekunden lang die Sicht.
- Die beiden Verteiler schalten bei einem Treffer getrennte Stromkreise ab. Nach dem Funkenflug leuchtet das Notlicht. Die Wachen sehen dort schlechter. Einzelne Lampen lassen sich unabhängig davon zerschiessen.
- Aktenschränke brechen ein und geben den Weg frei. Eine Explosion wirft Papierkörbe um, wenn die Druckwelle sie direkt erreicht.

## Umsetzung und Prüfung

`layout.js` und `space.js` definieren die begehbaren Flächen, die Kollision und Teds Position. `nebenwege.js` verwaltet die Aktionen, Funde, Schadensmeldungen und Stromkreise. `environment.js` verarbeitet Treffer und Explosionen. `world-nebenwege.js` und `world-technik.js` bauen die beiden Räume und berechnen Bewegungen aus dem gespeicherten Trefferzeitpunkt. Die Darstellung im Kontaktstreifen verwendet dieselbe Spielzeit.

Im Verzeichnis `fehldruck` ausführen.

```sh
node tests/nebenwege.mjs
python -B -X utf8 tests/nebenwege.py --gpu --shots ../pruefbilder-nebenwege
```

Der Node-Test legt die Startpositionen fest und hält die Posten für den Laufweg an. Er geht beide Strecken mit der Spielsteuerung ab, lädt Zwischenstände unter anderem in der Rutsche und auf der Treppe und prüft alle 15 neuen Schadensstellen. Der Browser-Test benötigt Playwright und Chrome. Er zeigt feste Blickpunkte in 1366 × 768 und 390 × 844, prüft beide Pulte mit F und emulierter Touch-Eingabe und speichert auf Wunsch 32 Bilder. Ohne `--gpu` verwendet er SwiftShader. Die schmale Ansicht ist eine Browser-Emulation. Prüfungen an physischen Telefonen bleiben separat.
