# Grand Ted Auto – Nachtschicht in Martin City

## Vom Start bis zur ersten Verfolgung

1. [Martin City](../martin-city.html) öffnen und **Freie Fahrt** wählen. In einer neuen Stadt mit **M** den Stadtplan öffnen und **☎ Falsche Frequenz · Telefonzelle** markieren. **E** steigt in den Wagen beim Start ein. Die Übernahme eines fremden Wagens kann die Polizei alarmieren.
2. Nach rechts zur ersten Strasse fahren, dann nach unten und am Markt nach rechts. Beim Klingeln an der Telefonzelle **F** drücken. Wer weiterfährt, kann später zurückkommen. Wenn die Leihgabe angezeigt wird, gibt ein zweites **F** eine Helvetia 9 mit 24 Schuss für diesen Auftrag.
3. Weiter nach rechts, an der nächsten grossen Querstrasse nach oben und auf die Strasse vor dem Hauptbahnhof nach rechts einbiegen. Zwei Hecktüren gehen auf, der dritte Lieferwagen fährt sofort los. Der richtige Wagen hat einen stolpernden Bass und ein Rücklicht im selben Takt. Am Tonsymbol ist er auch stumm zu erkennen.
4. Hinterherfahren oder direkt zum gemeldeten Umschlagort abbiegen. Die Kiste lässt sich auch ohne Schuss aufnehmen. Am Club langsam ankommen. Die nächsten Kontakte warten am Hafen und am Werkhof.

## Fahren und feuern

| Eingabe | Wirkung |
| --- | --- |
| WASD oder Pfeile, Leertaste | Richtung und Gas, dazu Handbremse. Beim Zielen bleibt die Fahrtrichtung unabhängig. |
| Maus und linke Taste | Auf der Spielfläche zielen und zum Feuern gedrückt halten. Rot bedeutet, dass der Schuss am Fenster blockiert ist. |
| X | Zielhilfe gegen sichtbare aktive Gegner. Ohne Ziel erscheint «Ziehen zum Zielen». Mit freien Händen im Auto hupt X. Bei leerer Waffe bleibt die Hupe auf H. |
| 1, 2, 0 | Pistole, Maschinenpistole, freie Hände. Erneut drücken wechselt das Modell der Gruppe. Im Auto sind die übrigen Gruppen im Rad gedimmt. |
| Tab, Q, Mausrad | Ausrüstungsrad öffnen oder durch verfügbare Modelle wechseln. |
| H, R, E, F | Hupen, Radiosender wechseln, ein- und aussteigen, angezeigte Aktion ausführen. Zum Aussteigen erst bremsen. |
| M, P oder Escape | Stadtplan, Pause. In der Pause sind Wiederholen und Abbrechen erreichbar. |

**Touch** – Links mit dem Stick fahren und zum Bremsen zurück in die Mitte ziehen. Rechts auf **X** in Zielrichtung ziehen und halten. Ein kurzer Tipp löst bei freier Schussfolge und sichtbarem Gegner genau einen Schuss aus. Der Stick und das Feuerfeld arbeiten mit getrennten Fingern. **H**, **STOP**, **E**, **⇄**, Radio und Ausrüstungsanzeige bleiben separat bedienbar. Die beschriftete Kontexttaste übernimmt **F**.

## Ablauf und Speicherstand

| Auftrag | Kennung | Entscheidung und Wiederanlauf |
| --- | --- | --- |
| Falsche Frequenz | `frequency` | Folgen oder abfangen. Kontrollpunkt nach Erkennen des Wagens. |
| Letzte Ausfahrt Kai | `quay` | Kai oder Promenade. Bei verspäteter Ankunft bleibt der Ersatzkai gegen 180 CHF offen. Kontrollpunkt bei Übernahme. |
| Blech mit Geschichte | `evidence` | Rigi selbst fahren oder mit F anhängen. Bei Totalschaden das Kennzeichen bergen. Kontrollpunkt beim Einstieg oder Anhängen. |
| Der Nachtzug wartet nicht | `nighttrain` | Reihenfolge der Ausgänge frei. Im Zweisitzer am Nordhalt mit F den Bus verabreden oder vorher mit F zwei Fahrten wählen. Kontrollpunkte nach dem ersten Einstieg und nach einer einzelnen Ablieferung. |
| Alle hören mit | `listeners` | Als Ablenkung im Clubwagen fahren oder die Platte selbst transportieren. Kontrollpunkt nach Rollenwahl. |
| Sendeschluss | `signoff` | F öffnet die Wahl. Kontrollpunkte vor der Wahl und beim Beginn der Übertragung vor Ort. |

Nach dem ersten Auftrag sind Kai und Werkhof in beliebiger Reihenfolge offen. Erst danach folgen Nachtzug, Testlauf und Finale. In der Kampagne bleiben die bestehenden Episoden und die Marktentscheidung eigenständig. Die Nachtschicht ist in den kompatiblen Phasen `pickup`, `cab` und `meet` erreichbar, solange kein anderer Auftrag, Passagier oder Gegenstand gebunden ist.

Die Schienenfüchse öffnen den Bahnhofshof und warnen vor einer belegten Ausfahrt. Das Kai-Kollektiv stellt am freien Pier-Stellplatz einen Transporter bereit. Rostwerk repariert am Werkhof bis zu 25 Punkte pro Spieltag. Ein Spieltag zählt 1 440 Sekunden laufende Simulation. Die Uhr im Kalender umzustellen erneuert den Bonus nicht.

`night.version` ist 1. Die erledigten Kennungen, Zahlungen, Crewentscheidung und Wege liegen unter `night`. `nightRetry` enthält genau eine Kopie des letzten Kontrollpunkts ohne weitere Verschachtelung. Vorhandene Speicherstände ohne Nachtschicht starten mit leerem Fortschritt. Die freie Fahrt behält ihren eigenen Speicherplatz. Bewegliche Objekte der Strassenszenen und laufende Schüsse werden beim Laden verworfen. Die Figuren und Fahrzeuge eines laufenden Auftrags gehören zum Kontrollpunkt.

## Dateien und Suchanker

Die Pfade beziehen sich auf dieses Verzeichnis, soweit kein anderer Pfad angegeben ist.

| Dateien | Zuständigkeit und Suchanker |
| --- | --- |
| [night.js](night.js) | Auftragslogik, Checkpoints, Gegnerfahrzeuge und lokale Meldungen. `MC_NIGHTSHIFT_STORY`, `MC_NIGHTSHIFT_BRANCHES`, `MC_NIGHTSHIFT_SAVE`, `MC_RIVAL_VEHICLES`, `MC_CITY_RADIO` |
| [combat.js](combat.js) | Zielrichtung, Fenster, Flugbahn, erster Kontakt und Deckung. `MC_VEHICLE_AIM`, `MC_VEHICLE_SHOTS` |
| [encounters.js](encounters.js) | Acht Verkehrsszenen und zwei freiwillige Gefechte. `MC_STREET_EVENTS`, `MC_COMBAT_ENCOUNTERS` |
| [play.js](play.js), [style.css](style.css), [../martin-city.html](../martin-city.html) | Tastatur, Maus, Touch, Menüs, HUD und Einbindung im Browser. `MC_VEHICLE_FIRE_INPUT` |
| [pursuit.js](pursuit.js) | Fahndung, Sichtungen, Einsatzfahrzeuge, Strassensperre und Zielhilfe. `MC_WANTED_RESPONSE` |
| [game.js](game.js), [extra.js](extra.js), [outings.js](outings.js), [district.js](district.js) | Spielschleife, Speicherstände, Node-Einbindung, laufende Aufträge, Fahrdienste und Gebietswechsel |
| [driving.js](driving.js), [flow.js](flow.js), [city.js](city.js), [transit.js](transit.js), [streets.js](streets.js), [layout.js](layout.js) | Fahrzeuge, Passanten, Regen, Durchfahrten und Verkehr |
| [kit.js](kit.js), [kit-art.js](kit-art.js), [wheel.js](wheel.js) | Ausrüstungsgruppen, Darstellung und Auswahlrad |
| [spectacle.js](spectacle.js), [view.js](view.js), [audio.js](audio.js) | Trefferreaktionen, Kamera, Karte, Ton und Funk |
| [Simulation](../tests/martin-night.test.cjs), [Rundfahrt](../tests/martin-night-drive.cjs), [Chrome](../tests/martin-night.browser.py) | `MC_NIGHTSHIFT_TESTS` |

## Prüfung am 17. Dezember 2026

Im Projektstamm ausführen. Für den Browsertest werden Python, Playwright und ein lokal installiertes Chrome benötigt. Er schreibt Bildschirmbilder in ein temporäres Verzeichnis.

```powershell
node --test "tests/*.test.cjs"
node --test tests/martin-night.test.cjs
node tests/martin-night-drive.cjs
python -X utf8 -u tests/martin-night.browser.py
```

- **Node** prüft unter anderem beide Reihenfolgen von Kai und Werkhof, beide Rollen im Testlauf, alle drei Sendestellen, Wiederanlauf jedes Auftrags, Zahlungen, Altdaten, Fahrzeugwechsel, die fünf Fahndungsstufen, Deckung, Hindernisse und bewegte Ziele bei 30 und 60 Simulationsschritten pro Sekunde. Für lange Verbindungsstrecken setzen die Auftragstests Fahrzeuge und Figuren an die jeweiligen Orte. Der Einstieg und die Zeitfahrten verwenden die Fahrphysik.
- **Chrome mit Playwright** fährt ab dem Menü per Tastatur über Telefonzelle und Bahnhof bis zur ersten Verfolgung im selben Wagen. Die erste Abfahrt kam im beobachteten Lauf nach 5,25 Sekunden ab Annahme. Die Eingabeprüfungen verwenden vorbereitete Szenen, zwei Desktopgrössen und emulierte Zweifingerbedienung in 844 × 390 und 390 × 844. Sie prüfen unter anderem Zielrichtung, Verbrauch, Bremsen, Pause, Karte, Rad, Abbruch und erneutes Laden der freien Fahrt. Die Spieluhr wird dabei schrittweise weitergeschaltet.
- **Zehn Minuten freie Fahrt in Node** mit dem Säntis Kombi ergaben 88 passierte Wegpunkte. Die längste Standzeit des Autos betrug 0,1 Sekunden. Ein Passant stand 57 Sekunden an seinem Startpunkt und bewegte sich ab Sekunde 343 weiter. Am Ende gab es keine temporären Szenenwagen und keine Fahndung. Die Fahrt endete mit 19 Fahrzeugpunkten. Dieses Ergebnis gilt für die gefahrene Strecke.
- **Ausgelöste Szenen nach Spielsekunden** waren Taxi 19, Markt 68, Abschlepper 113, Verfolgung am Kai 166, Taxi 210, Abschlepper 267, Markt 315, Fähre 355, Taxi 450, Markt 506 und Taxi 573. Ein Gefecht mit zwei Schüssen. Keine direkte Wiederholung. Die längste Lücke betrug 95 Sekunden. Das Protokoll zählt ausgelöste Szenen, auch wenn sie ausserhalb des Bildausschnitts begannen.

### Zeitreserven

Die Messungen verwenden die normale Fahrzeugsteuerung auf freier Strecke ohne Verkehr. Die Rampenzeiten enthalten 2,5 Sekunden Halten. Die Vorplatzmessung startet auf der westlichen Zufahrt. Bei Verkehr, Verfolgung oder anderer Ausgangsposition ändern sich die Werte.

| Strecke | Säntis Kombi | Kurier 9 | Zeitfenster |
| --- | ---: | ---: | ---: |
| Kurzer Kai | 3,63 s | 4,18 s | 31 s |
| Promenade | 7,12 s | 8,08 s | 31 s |
| Rampe A | 5,13 s | 5,50 s | 12 s |
| Rampe B | 6,30 s | 6,82 s | 12 s |
| Bahnhofsvorplatz | 2,27 s | 2,58 s | 16 s |

### Bildzeiten und Grenzen

Chrome bei 1280 × 720, Start an der Kreuzung (1200, 1120). Je Zustand drei Läufe mit 30 Bildern zum Aufwärmen und 120 Messwerten. Gemessen wurden die JavaScript-Zeiten für `update`, `draw` und jedes sechste Bild die Minikarte. Die Verfolgung startet fahrend mit drei Sternen und einer sichtbaren Streife. Die Tabelle zeigt den Median der drei jeweiligen Laufwerte. Ausgangsstand war `6a55414`.

| Szene | Median vorher | Median mit Nachtschicht | 95. Perzentil vorher | 95. Perzentil mit Nachtschicht |
| --- | ---: | ---: | ---: | ---: |
| Kreuzung | 3,1 ms | 3,4 ms | 5,6 ms | 6,6 ms |
| Verfolgung | 4,2 ms | 4,4 ms | 13,0 ms | 7,6 ms |

Diese Stichprobe erfasst die CPU-Arbeit der Spielschleife. Die tatsächliche Bildausgabe des Geräts und die Latenz eines echten Touchscreens bleiben offen. Die Browserfahrten waren automatisiert. Ein manueller Durchlauf der ganzen Handlung und ein Test auf einem physischen Handy stehen aus. Neue Dialoge und Funkdurchsagen verwenden Texte und Tonhinweise. Für sie wurden keine neuen Stimmen aufgenommen.
