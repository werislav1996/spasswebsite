# Operation Last Boarding – Mission, KI und Tests

[Waffenprofile, Schussablauf und neue Messungen vom 19. Dezember 2026](WAFFENGEFUEHL.md) · DONNERPFOTE, MURR-14 und WESTERN 87 laden jede Patrone einzeln. Feuer beendet das Laden nach der laufenden Zuführung. Bei Dreierserien wartet ein Wechsel bis zum letzten Schuss.

Stand 17. Dezember 2026. Grundlage ist `werislav1996/spasswebsite`, Branch `main`, Commit `20d58a1cfebba29db4aee3dc3d23eb9bce71abd5`. Die Änderungen betreffen dieses Spiel und seine Tests. Die vorhandenen Three.js-Modelle, die Werkstatt, das Training, das Flugbuch, die Zeitrennen und die lokalen Tonspuren bleiben eingebunden.

Ergänzung vom 18. Dezember 2026 · [Waffen, Werkstatt, Bildvergleich und Abnahme](WAFFEN.md). Die folgenden Missions- und Testnotizen beziehen sich weiterhin auf den oben genannten Stand.

Nachtrag vom 18. Dezember 2026 · [Mündungsblitz, Evakuierung, Oberflächen und Trefferprüfung mit Vergleichsbildern und Tests](TERMINAL.md).

**Stand der Überarbeitung vom 18. Dezember 2026** · [Spieltest und Bedienung](SPIELTEST.md) · [Aufgaben und Abnahme](AUFGABEN.md) · [Ballistik und Reservemunition](WAFFEN-TEST.md) · [Gegner und Anmarschwege](GEGNER-TEST.md) · [Flughafen im Bildvergleich](FLUGHAFEN-TEST.md)

**Immersionsmodus** · Unter **Einstellungen** aktivieren und eine neue Kampagne starten. Diebstahl und Alarm sind aus Martins Sicht spielbar. **Tab** oder **Ziel** zeigt Karte, Auftrag und Munition. Der [Bericht mit Bildern und Prüfprotokoll](IMMERSION.md) beschreibt auch die Neuerungen in beiden Modi.

In der **Werkstatt** zeigt **Schuss** die Bewegung und spielt den Ton mit den gewählten Aufsätzen ab. [Bilder, Trefferfarben und Lautstärkevergleich](SCHUSS.md) erklären die Änderungen an allen 29 Waffen.

Zum Lehnen hältst du **V** und **A** oder **D**. Auf einem Controller drückst du den linken oder rechten Stick. Auf einem Touchscreen ziehst du die Taste **Zielen** zur Seite. Vor den gelben Pfeilen steigst du mit **Leertaste**, **A** oder **Sprung** über die Absperrung, wenn der Weg frei ist. Zur Frachtliste an Schalter 03 kannst du auch der goldenen Bodenlinie links um die Absperrung folgen.

**20. Dezember 2026** · [Beide Wege, Handkontakt und Messungen](QUERUNG.md). Bei einer späten Blockade sucht Martin einen freien Stand auf der anderen Seite oder setzt kontrolliert zurück. Eine Pause hält die Querung an. Einen angeforderten Kontrollpunkt schreibt das Spiel beim Absetzen, einschliesslich der Positionen wartender Reisender.

Während der Evakuierung in der regulären Kampagne gibt es Reservemunition an den Schaltern 01 und 04. Der Schiessstand, das Kapiteltraining und das Zeitrennen behalten ihre bisherigen Nachladeregeln. Einen Vergleich bei 3, 6 und 12 Metern bietet die Werkstatt.

## Spielen und Missionsablauf

Die zehn Abschnitte verteilen sich auf die acht bestehenden Kapitelplätze des Flugbuchs. So behalten alte Kapitelstände ihre Zuordnung. Die internen Werte von `stage` sind ebenfalls keine fortlaufenden Kapitelnummern. Tower, Frachthalle und Vorfeld teilen sich `stage === 4` und wechseln über `story.sector` und `story.beat`.

| Abschnitt | Handlung und Spielmechanik |
| --- | --- |
| 1 · Terminal | Diana übernimmt den goldenen Koffer. Ted läuft zum Schalter und prüft die Papiere. Martin sichert die Frachtliste und sucht den Flug auf der Tafel. |
| 2 · Check-in | Rollgitter schliessen, Glas fällt und ein Kurier flieht. Martin kann ihn einholen oder die verlorenen Papiere aufnehmen. Der grüne Taster gibt den Weg frei. Die sechs Reisenden bis zu ihren Plätzen unter dem Ausgangsschild begleiten. Mia, Leo und die Katze kannst du zusätzlich retten. |
| 3 · Aufgang | Eine Wache flieht über die Rolltreppe. Ted benutzt einen der beiden Aufgänge, unabhängig von Martins Seite. Oben warten weitere Gegner. |
| 4 · Abflugebene | Links oder Taste 1 führt in die Lounge, rechts oder Taste 2 über Duty-free zum Café. Auf Touch gibt es zwei Schaltflächen. Im Café folgen ein kippendes Regal, Dampf, Servierwagen und ein Hinterhalt. Wer die Lounge-Karte ohne eigenen Schuss erreicht, vermeidet eine Verstärkung im Tower und verkürzt die Verteidigung. Nach dem Café-Pass zeigt Taste 1 den Rückweg durch die Halle, Taste 2 die Servicetür zum Personaltrakt. Auf Touch gibt es dieselbe Wahl. Die Wegmarkierung ist eine Empfehlung. Am Serviceaufzug bedeutet Grün freie Fahrt, Rot kostet je nach Schwierigkeit 18, 32 oder 46 HP. Ted passiert die Halle unabhängig von Martin. |
| 5 · Tower | Ted geht zum Radar, Martin schaltet bei Gewitter den Notstrom ein. Das Team verteidigt das Pult, bis die Ortung bereit ist. Die Verteidigung dauert 7 Sekunden, auf der leisen Route 4,5 Sekunden. Fehlt Teds Vorbereitung, kommen 1,5 Sekunden hinzu. |
| 6 · Frachthalle | Dem beschrifteten Koffer auf dem linken Band folgen. Der Deckel gibt eine einzelne Socke frei. Nach dem Bandstopp wechselt Ted zur Weiche und kann Martins Arbeit am Wandpult verkürzen. |
| 7 · Vorfeld | Beim Gepäckschlepper einsteigen. Ted fährt und bremst vor dem Querverkehr. Martin behält freie Sicht- und Feuersteuerung. Nach dem Ausstieg geht es an den Paletten vorbei zur Kommandantin und zur Servicetreppe. |
| 8 · B7 | Rechts den letzten Aufruf auslösen, bei Ted sammeln und die Brücke nehmen. Teds Scanner beschleunigt das Andocken. Die Frist beginnt erst nach Freigabe. Je nach Schwierigkeit bleiben 42, 34 oder 29 Sekunden plus 3 Sekunden pro geretteter Person. Die Brücke trennt sich erst, wenn Ted mitgekommen ist. |
| 9 · Kabine | Zwischen den Sitzreihen zum Vorhang vorrücken. Auf Durchsagen, das Gepäck und die Passagiere achten. Zivilisten gehören nicht zu den Trefferzielen. |
| 10 · Diana | Nach dem Wortwechsel wechselt Diana zwischen Deckung und offenen Schussfenstern. Bei vier Trefferpunkten ändern Turbulenzen die Aufgabe. Martin bedient den Rufknopf in Reihe drei, Ted sichert den Riegel. Lara kann nach fünf Sekunden übernehmen. Bei zwei Trefferpunkten zieht sich Diana ins Cockpit zurück. Martin erobert den Koffer und trägt ihn zu Ted. Die Schlussvariante berücksichtigt Rettungen, Akten, Weg und Leistung. |

Mit **T** kann Martin in Reichweite einmal pro Flugbuchkapitel Ted ansprechen. **Tab** zeigt Ziel und Karte. **P** oder **Esc** pausiert. Der Film lässt sich per Schaltfläche, Leertaste, Eingabetaste oder Bewegungstaste überspringen. Bei reduzierter Bewegung, im Zeitrennen und im Kapiteltraining werden die Filmabschlüsse direkt angewendet.

## Weltzustand und Suchanker

- [ted-ai.js](ted-ai.js) ist neu. `boardingTed` besitzt den Zustand `a` mit Weltkoordinaten, Geschwindigkeit, Körperwinkel, Blick, Schrittdistanz, Pfad, Aufmerksamkeit, Aufgabe und Reaktionsfristen. `post` wählt einen festen Arbeitsort passend zum Missionsstand. `think` prüft Distanz, Sichtlinien, Gefahren und freie Wege. `tick` integriert die Bewegung auch ausserhalb des Bildes. Martin dient als Bezugspunkt für Entscheidungen, Abstand und Blick. Die Kamera ist kein Eingang der Simulation.
- [navigation.js](navigation.js) ist neu. `boardingNavigation.route` sucht mit A* in acht Richtungen auf einem 40-cm-Raster. `clear` prüft Geraden und Abkürzungen gegen die aktuellen Begehbarkeitsdaten. Bei einem gesperrten Ziel liefert die Suche einen erreichbaren Annäherungspunkt. Die Arbeitsfelder der Suche werden wiederverwendet. Bei mangelndem Fortschritt plant Ted erneut und berücksichtigt auch Personen beim Umweg.
- [field-events.js](field-events.js) ist neu. `boardingField.obstacles` trennt feste Sperrflächen und bewegliche Personen. `trolley`, `courier`, `bagZ`, `ridePose`, `drive` und `task` liefern zeitabhängige Bewegungen, Sitzpositionen und Ziele. Während der Fahrt bestimmt der Schlepper beide Sitzpositionen. Beim Aussteigen wechseln die Figuren wieder zur Bodennavigation.
- [general.js](general.js) setzt die Pose über `createGeneralTed`, `update` und `place` um. Die Schrittphase wächst mit der tatsächlich zurückgelegten Strecke. Kopf, Ohren, Schwanz, Pfoten, Deckung und Gesten werden darübergelegt. `portrait` bleibt der Menüauftritt. Die frühere Ankunftsroute und die Kamera-Offsets im Modell entfallen.
- [mission.js](mission.js) verbindet `newStory`, `currentTask`, `missionTick`, `operationTick`, `advance`, `enterSet`, `deployTed` und `step`. `walkable` und `floorAt` liefern Durchgänge und Höhe. `ted.tick` läuft in Simulationsschritten von höchstens 20 ms. `general.update` übernimmt anschliessend die Pose. Neusetzen ist auf Start, echte Bereichswechsel und Wiederherstellung beschränkt.
- Die KI wechselt unter anderem zwischen `LEAD`, `LOOK_BACK`, `REGROUP`, `WAIT`, `RESCUE`, `PROTECT`, `INTERACT`, `INVESTIGATE`, `TAKE_COVER`, `ENGAGE`, `SALUTE`, `DRIVE` und `CELEBRATE`. Die Arbeitsschritte `RADAR`, `BELT`, `GATE` und `LATCH` werden am Einsatzort bestätigt. Ziele und Aufmerksamkeit werden je nach Nähe und Gefahr ungefähr alle 0,12 bis 0,34 Sekunden neu bewertet. Ted markiert, lenkt ab und kann reguläre Gegner bis auf einen Trefferpunkt schwächen. Martin entscheidet die Begegnung.

## Film und Ton

Das neue [director.js](director.js) enthält `boardingDirector` mit neun Zeitleisten. `cuts` beschreibt Einstellungen und Ereignisse. `actors` und `pose` bewegen die Beteiligten. `frame` führt die Kamera innerhalb einer Einstellung. Die Einstiegsszene zeigt Flughafen, Transport, Diebstahl, Teds Reaktion und den Wechsel in Martins Perspektive. Die weiteren Szenen heissen `alarm`, `pursuit`, `lift`, `decoy`, `boarding`, `challenge`, `surrender` und `ending`.

Während eines Films bewegt `tick` die Filmzeit. Die Missionsuhr, Gegner und die laufende Aufgabe bleiben stehen. Reguläres Ende und Überspringen laufen durch `close`, `reset` und denselben `finish(id)` in [mission.js](mission.js). Er setzt den Abschlusszustand, beendet den Filmfunk und gibt Kamera und HUD frei. `startFilm`, `pointCamera`, `poseView`, `cameo`, `endingVariant` und `overlay` sind die weiteren Suchanker. Die bisherige Funktion `introClock` entfällt. Bestehende Umgebungsanimationen aus `sequence.js`, `convoy.js`, `airside.js` und `life.js` bleiben Teil der Inszenierung.

Das neue [ted-radio.js](ted-radio.js) enthält **78 verschiedene deutsche Ted-Zeilen in 26 Gruppen**. `boardingBanter.next` führt die Zähler pro Spielstand und lässt nach einem Spruch mindestens 8,6 Sekunden Abstand. `narrative`, `companionTalk`, `callTed` und `message` priorisieren Missionsfunk und Untertitel. Die neue [field-radio.js](field-radio.js) indiziert 110 lokal synthetisierte deutsche Sprachclips in [field-radio.mp3](field-radio.mp3), einschliesslich Filmrollen und Schlussvarianten. Die Stimmen wurden lokal mit Windows-Sprachsynthese erzeugt. Das Spiel braucht dafür keinen Sprachdienst und keine installierten Stimmen. [radio.js](radio.js) nutzt weiterhin die vorhandenen Aufnahmen und bricht überholte Wiedergaben ab. [soundtrack.js](soundtrack.js) steuert Musik, Umgebung, leiseres Mischen bei Funk, räumliche Schritte und Akzente.

## Weitere geänderte Dateien

| Dateien in `last-boarding/` | Aufgabe |
| --- | --- |
| `index.html`, `direction.css` (neu), `itinerary.js` | Skriptreihenfolge, Cache-Versionen, Wegwahl, Filmsteuerung, Schadensrichtung, Phasenanzeige und Wegbeschreibung |
| `action.js`, `airport-ai.js` | Fünf zusätzliche Begegnungsrollen bzw. Einsätze, Wegsuche in den Nebenbereichen, Geräusche, Rückzug, Gruppensignale und Gegnerstände. Einstieg über `boardingAction.ready`, `createAirportAI`, `decide`, `noise` und `restore` |
| `airport.js`, `annex.js`, `lobby.js`, `operation.js` | Reisende, Fluchtwege, Rollgitter, Leser und Türen, B7 und Kollisionsfläche des Tankwagens |
| `rooms.js`, `setpieces.js`, `production.js` | Fördergut, Koffer und Deckel, Radar, Stromausfall, Funken, Schlepper, Verkehr, Personal, Kabine und Licht beim Öffnen |
| `view.js`, `mission.js` | Gedämpfter Rückstoss, Nachladen, Materialeffekte, Gegnerreaktionen, Teamunterstützung, Eingabe und Einsatzbericht. Suchanker sind `shielded`, `damage`, `fire`, `enemies`, `team` und `fieldHUD` |
| `flightbook.js`, `pickups.js` | Profilprüfung und Migration sowie Wiederherstellung abgelegter Ausrüstung |

## Kontrollpunkte

`saveProgress` und `restoreProgress` verwenden weiterhin `ted.boarding.profile.2`. Profilrevision 6 übernimmt gültige frühere Stände mit 15, 22 oder 32 Gegnern und ergänzt die fehlenden Einträge auf 37. Der Dateiimport akzeptiert Revision 5 und 6. Die Einstellungen, Ausrüstung und getrennten Kampagnen- und Zeitrennplätze bleiben erhalten.

Zum gespeicherten Zustand gehören Martins Position und Blick, Magazine, Ausrüstung, Teds Pose und KI, Gegner und deren Entscheidungen, abgelegte Gegenstände, Teamzustand, Wegwahl, Rettungen, Kontrollzeiten, Türen, Filmkennung und Fahrzeug. Es gibt Kontrollpunkte unter anderem vor der Tower-Verteidigung, beim Bandstopp, beim Einstieg in den Schlepper, nach dem Aussteigen, an B7 und in mehreren Phasen der Kabine. Ein gespeicherter Film beginnt beim Laden an seiner ersten Einstellung. Bei älteren Ständen ohne Ted-Daten erhält er einen Startpunkt im gespeicherten Abschnitt. Am Café-Pass und beim anschliessenden Eintritt in den Personaltrakt speichern die Kontrollpunkte die tatsächlichen HP, die Regenerationspause und die bereits erhaltene Ration. Die Servicetür ist nach Benutzung verriegelt. Der normale Personalzugang bleibt zum Zurücklaufen offen. Ältere Stände und andere Kontrollpunkte starten weiter mit 100 HP. Kurzlebige Projektile, Partikel und laufende Sounds werden verworfen.

## Verifikation

Aus dem Repository-Stamm ausführen. Für den Browsertest werden Python, Playwright und ein lokales Chrome benötigt.

```powershell
node --test tests/last-boarding*.test.cjs
python tests/last-boarding-browser.py
```

- **58 Node-Tests bestanden.** Die Tests zu `boardingField.service` prüfen Sperre, einmalige Durchfahrt, alle drei Schadensstufen, sicheren Zeitpunkt und Fehlschlag. Die Chrome-Läufe prüfen beide Café-Rückwege, die Ration, die Weglänge und das Laden auf beiden Seiten. Die beschleunigten Läufe verwenden die Ziehsteuerung, damit verspätete Ereignisse der Maussperre die simulierten Filmpausen nicht überholen. Angepasst wurden `tests/last-boarding-arrival.test.cjs` und `tests/last-boarding.test.cjs`. Neu ist `tests/last-boarding-autonomy.test.cjs`. Die Tests prüfen unter anderem den Weg um ein blockiertes Gepäckband, geschlossene Türen, ein plötzliches Hindernis, das Towerpult, beide Schlepperplätze, den Einfluss des Lounge-Wegs, Dialoggrenzen und die Migration.
- **Vier vollständige Chrome-Durchläufe bis zum Einsatzbericht.** Café und Lounge liefen auf 1024 × 576 mit Qualitätsstufe 2 und allen neun Filmen. Der Café-Lauf schloss Mia, Leo, die Katze und eine Geheimakte ein. Die leise Lounge gelang auch ohne Rettungen und spielte den Lounge-Schluss. Beide Wege führten durch Tower, Frachthalle, Schlepper mit Schusswechsel, B7, Kabine, Riegel, Cockpit und Kofferübergabe.
- **Touch und Überspringen.** Die mobile Lounge lief mit manuellem Überspringen, das mobile Café mit reduzierter Bewegung und automatischem Filmabschluss. Beide nutzten Qualitätsstufe 0, 844 × 390 und einen zusätzlichen Touchtest auf 390 × 844. Bewegungsstick und Blicksteuerung wurden per Chrome-Touchereignis geprüft. Beide Läufe luden den Einstiegskontrollpunkt nach einem simulierten Fehlschlag und anschliessend über „Fortsetzen“ nach einem echten Neuladen der Seite.
- **Teds Weltkoordinaten.** Bei 30 Sekunden Stillstand erledigte er den Auftrag am Schalter. Dort stand er bei ungefähr `(-4.576, 0, 10.874)`. Drehungen, Neigen und Rückwärtsgehen versetzten ihn nicht. Zwei fünfsekündige Läufe mit und ohne Kameradrehung lieferten dieselben 100 Messpunkte für X, Z und Schrittphase. Beim Überholen mit anschliessendem Umweg betrug der Abstand 15,28 m. Der Test prüft auf jedem Spielbild die Bodenhöhe, Begehbarkeit und auffällige Positionssprünge, ausser bei Bereichswechseln und Fahrt.
- **Filme und Ton.** Pausen, Neustart im Intro, Übergabe an die Ego-Kamera, sichtbare Figurenpositionen, eindeutige Filme und Abschlussbericht wurden geprüft. Stichproben der Einstellungen wurden als WebGL-Bilder kontrolliert. Die vier Missionsläufe waren stumm. Ein separater Echtzeitstart mit Ton bestätigte die Wiedergabe des ersten Clips und die Decodierung aller 110 Zeitbereiche mit Audiosignal. In diesen Läufen traten keine JavaScript-Fehler oder blockierten Missionsziele auf.

Die neuen Dateien `tests/last-boarding-browser.py` und `tests/last-boarding-browser.js` starten einen lokalen HTTP-Server und steuern das Spiel in Chrome. Nur für die automatisierten Missionsläufe ergänzt Playwright die ausgelieferte Antwort von `mission.js` um den Testzugang. Der Treiber gibt Bewegung, Blick, Zielwahl und Feuer vor. Er setzt keine Lebenspunkte oder Spielfigurpositionen. Die Simulation läuft in 50-ms-Bildern mit echten Spielschritten und ausgewählten WebGL-Renderbildern. Mit der Umgebungsvariable `BOARDING_SHOTS` lässt sich ein bestehender Ordner für Bildstichproben angeben. Die Spielseite lädt keinen Testcode.

## Grenzen der Prüfung

Die Testläufe messen keine Bildrate auf echten Mobilgeräten. Physische Touchgeräte, Safari, Firefox, Gamepads, jede Waffen- und Schwierigkeitskombination sowie alle möglichen Rettungs- und Schlussvarianten bleiben offen. Die Tonprüfung belegt vorhandenes Signal und Wiedergabestart, keine subjektive Beurteilung jeder Aussprache. Die Navigation verwendet die vereinfachten Kollisionsflächen des Spiels. Bewegliche Personen werden lokal umgangen, Hintergrundfiguren folgen begrenzten Wegen. Einzelne Verdeckungen oder Berührungen in anderen Spielsituationen lassen sich mit den Stichproben nicht ausschliessen.
