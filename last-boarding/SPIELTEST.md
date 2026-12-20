# Last Boarding · Spieltest vom 18. Dezember 2026

[Aufgabenliste](AUFGABEN.md) · [Spielcode `c402c7b`](https://github.com/werislav1996/spasswebsite/commit/c402c7b238c16887c286d35077d70133e0758fb0) · [Boden und Grafikprüfung `aafdf7e`](https://github.com/werislav1996/spasswebsite/commit/aafdf7e1cce52ac174a893e91da83081dda1cb8b) · [Ausgangsstand `6220969`](https://github.com/werislav1996/spasswebsite/commit/622096960ac50ae974e45dcbc06a750421ea7f59) · [PR #3](https://github.com/werislav1996/spasswebsite/pull/3)

**Am Check-in lohnt sich der Wechsel zwischen Deckung und freier Schussbahn.** Hinter der Platte schützt Ducken vor direktem Feuer. Beim Hervorlehnen kann der Lauf noch am Rand anstossen. Die Wachen kommen aus der oberen Etage, steigen über zwei Rolltreppen ab und warten am geschlossenen Gitter. Das gibt Martin Zeit, den Ausgang zu öffnen.

[Schalter und Café im Vergleich](flughafenbilder/05-vergleich.jpg) · [Evakuierung und Aufgang](flughafenbilder/01-terminal.jpg) · [Wachen auf den Stufen](gegnerbilder/stufen.jpg) · [Training mit der DONNERPFOTE](terminalbilder/schiessstand.jpg)

## Evakuierung

Die Teststeuerung geht von Schalter 03 über die Flugtafel zum Kurier, öffnet das Gitter mit dem grünen Taster und begleitet die Reisenden zum Ausgang. In jedem Durchgang lädt sie nach Beginn der Begleitung den gespeicherten Kontrollpunkt und prüft die Freigabe des Aufgangs. Die Route verwendet die normale Bewegung und die Kamera des Spielers. Die Startwaffe wird vorgegeben. Es gibt in diesem Test weder Positionssprünge zum Ziel noch zusätzliche Gesundheit.

Windows-PC, Firefox 155.0 mit Playwright, 960 × 540 Pixel, Grafikstufe 2, Standardschwierigkeit **Normal**. Die Werte stammen aus je einem Durchgang pro Fassung. Zeiten sind Missionszeit nach dem erneuten Laden. Die Trefferstatistik zählt den Abzug einer Flinte einmal.

| Strecke | Rettungen | Zeit vorher → nachher | Treffer / Schüsse vorher → nachher | Ausgang |
| --- | --- | ---: | ---: | --- |
| TED-AR | keine | 24,16 → 24,71 s | 12/12 → 11/11 | frei |
| DONNERPFOTE | Mia, Leo, Katze | 24,16 → 24,71 s | 6/6 → 9/9 | frei |
| TED-AR im Zeitrennen | Mia, Leo, Katze | 24,19 → 24,74 s | 10/10 → 10/12 | frei |

Mit beiden Modellen gelang der Weg bis zur Rolltreppe. Für einen direkten Schadensvergleich eignen sich die [Messungen am selben Ziel](WAFFEN-TEST.md) besser. Bei drei Metern treffen neun Schrotkugeln aus einer Patrone. Bei zwölf Metern verursacht das Gewehr am selben Gegner 0,97 Trefferpunkte, die DONNERPFOTE 0,49. Die [Anmarschprüfung](GEGNER-TEST.md) deckt auch eine blockierte Spur und die Sicht vom oberen Ende der Treppe ab.

Die begrenzte Reserve bleibt vorerst auf die **reguläre Evakuierung** beschränkt. Je eine Kiste steht an Schalter 01 und 04. Sind beide Waffen samt Reserve leer, gibt auch eine schon genutzte Kiste ein Notmagazin aus. Der Rest der Kampagne, Training, Kapitelwahl und Zeitrennen behalten ihre bisherigen Regeln.

## Gegenstände und Deckung

- **Schalter und Pflanze** · Im Szenentest ist die Schusslinie über die Platte im Stehen frei und in der Hocke blockiert. Blätter bleiben durchlässig. Die Rundung des Topfs und die sichtbaren Körperteile der Wachen bestimmen, wo ein Schuss trifft. Vor dem Feuern prüft die Wache auch den Weg zu ihrer Mündung.
- **Bewegliche Teile** · Ein Treffer kippt einen Pflanzkübel oder einen losen Sitz und öffnet den Deckel des Koffers. Die Schussflächen bewegen sich mit. Bei Topf und Sitz ändert sich auch die begehbare Fläche. Einschläge auf markierten Oberflächen hinterlassen Holzsplitter, Funken oder helle Staubspuren. Bis zu 48 Einschlagmarken werden wiederverwendet.
- **Scheiben und Technik** · Die erste Kugel beschädigt ein freigegebenes Glasfeld, die zweite öffnet den Schussweg. Pfosten und äussere Laufgrenzen bleiben erhalten. Eine beschädigte Anzeige blockiert das Missionsziel nicht. Getroffene Deckenleuchten bleiben auch beim Wechsel der Alarmbeleuchtung dunkel.
- **Kontrollpunkt** · [`fixtures.js`](fixtures.js) stellt Schäden anhand von Objekttyp und Position wieder her. Ein alter Spielstand ohne Schadensliste startet mit intakter Einrichtung. Gesichert wird der Zustand des Gegenstands. Lose Partikel und einzelne Einschlagmarken verschwinden beim Laden.

## Bewegung

**Nachtrag vom 20. Dezember 2026** · Der [aktuelle Test der Absperrungen](QUERUNG.md) zeigt das seitliche Ausweichen, den geprüften Rückweg und die Pause am Scheitelpunkt. Die Tabelle darunter beschreibt den Stand vom 18. Dezember.

| Eingabe | Wirkung und Prüfung |
| --- | --- |
| **V** halten und **A** oder **D** drücken | Seitlich um die Ecke sehen. Die Kamera stoppt vor der Scheibe. Loslassen oder Pausieren beendet das Lehnen. Beim Schiessen wird zusätzlich die Strecke zur Mündung geprüft. |
| Linken oder rechten Stick drücken, auf Touch die Zieltaste seitlich ziehen | Die gleiche Bewegung über eine andere Eingabe. Die Eingaben wurden in der Testumgebung nachgebildet. |
| Vor einer gelben Barriere mit Pfeilen **Sprung** drücken | Erst nach Prüfung der Strecke und der Landefläche steigt Martin hinüber. Eine besetzte Landung verhindert den Start. Wird die Fläche während des Kletterns gesperrt, kehrt Martin zurück. |
| Zu einem Taster gehen und kurz stehen bleiben | Vor dem Kontakt weggehen bricht die Aktion ab. Der grüne Taster löst einmal aus. Der gelbe [Rufknopf in Reihe drei](flughafenbilder/zurueck-reihe.jpg) ist im Stehen und in der Hocke auf derselben Seite wie Martins Handziel. |

Beim ersten Test endete die Kletterbewegung im Bereich einer Passagiergruppe. Die Barriere wurde versetzt. Der Rufknopf hatte anfangs einen Handkontakt auf der gegenüberliegenden Gangseite. Modell und Handziel beziehen ihre Position jetzt aus demselben Objekt. Die [Eingabeprüfung](WAFFEN-TEST.md) beschreibt die Korrektur für Schuss und sofortigen Waffenwechsel.

## Missionshinweise

Die Durchsagen folgen Alarm, Freigabe und Einstieg. Im Test führt die Freigabe zum Hinweis auf den Ausgang. Bei einer sichtbaren Flanke erscheint Teds Warnung links oder rechts entsprechend der Blickrichtung. Der Richtungstext lässt sich ohne Ton lesen. Eine weitere Warnung ist frühestens nach 13 Sekunden möglich.

Das Lesegerät in der Lounge oder der Beleg im Café führt auf Dianas Spur. Beim Neustart des Bandes weist die zweite Spur auf B7. Beide Hinweise werden auf beiden Kampagnenwegen geprüft. Nach der Evakuierung und vor dem Aufruf am Gate gibt es bis zu 3,2 Sekunden Ruhe. Martin kann sofort weitergehen oder durch einen Schuss die Pause beenden. Kapiteltraining und Zeitrennen lassen diese Pause aus.

## Leistung

Ausgangsstand und `c402c7b` liefen direkt nacheinander auf demselben Windows-PC mit Firefox 155.0 und ANGLE über Direct3D 11. Firefox meldet eine ungefähre Radeon-Klasse. Das konkrete GPU-Modell lässt sich daraus nicht zuverlässig bestimmen. Auflösung und Grafikstufe entsprechen dem Evakuierungstest. Die Kamera steht bei der Pflanze am Check-in mit `x = −1,1`, `z = 10,4` und Blickwinkel `−0,21 rad`.

| Szene und Fassung | Bilder/s | 95. Perzentil der Bilddauer | Längstes Bild |
| --- | ---: | ---: | ---: |
| Ohne Gefecht · vorher | 56,9 | 24 ms | 116 ms |
| Ohne Gefecht · nachher | 59,0 | 20 ms | 96 ms |
| Mit Gefecht · vorher | 49,6 | 34 ms | 217 ms |
| Mit Gefecht · nachher | 50,6 | 35 ms | 177 ms |

Die Messung zählt Aufrufe von `requestAnimationFrame` mit anschliessender Darstellung im Testbrowser über je 30 Sekunden. Pro Bild simuliert der Test 50 ms Spielzeit auf Stufe **Entspannt**. Im Gefecht hält er die Gesundheit und den Munitionsvorrat aufrecht und feuert durchgehend. Diese Eingriffe sind auf die Lastmessung beschränkt. Der Testumfang ist zeitlich identisch, die Anzahl der Simulationsschritte hängt von der erreichten Bildrate ab.

**Einzelne Ruckler bleiben sichtbar.** Im letzten Lauf trat die längste Verzögerung der neuen Fassung beim Dauerfeuer vor der Rolltreppe auf. Der genaue Auslöser innerhalb des Frames ist offen. Kein Bild dauerte länger als eine halbe Sekunde. Vor der Wiederholung ergaben sich in separaten Läufen 57,2 Bilder/s für die Ausgangsfassung und 52,7 beziehungsweise 50,5 für Zwischenstände. Die Schwankung ist grösser als der Unterschied im letzten Vergleich. Ein stabiler Leistungsgewinn ist damit nicht belegt.

## Prüfungen

Die folgenden Befehle laufen ab Projektwurzel. Die Browserprüfungen verwenden Playwright und einen lokalen HTTP-Server. Chrome beendete sich bei späteren Versuchen auch mit leerem Profil vor dem Seitenaufruf. Für den gemeinsamen Stand wurden die Durchgänge deshalb mit Firefox ausgeführt.

| Befehl | Ergebnis |
| --- | --- |
| `node --test tests/last-boarding*.test.cjs` | 92 bestanden. Enthalten sind Treffer, KI, Bewegung, Deckung, Munition, Profile und ältere Speicherformate bis zur Übernahme von Waffenvarianten. |
| `python -X utf8 tests/last-boarding-browser.py --firefox` | Vier Siege über Café und Lounge. Mit und ohne optionale Rettungen, mit und ohne übersprungene Filme, beide Rückwege ins Terminal, Wiederaufnahme der Fahrt, Kapitelwahl, reduzierte Bewegung und Tonprüfung. Das Wiederholen des Alarmkapitels liess das gespeicherte Profil unverändert. |
| `python -X utf8 tests/last-boarding-arsenal.py --firefox` | Alle 29 Waffen im Training, Einsatz und mit emulierten Touch-Eingaben geprüft. |
| `python -X utf8 tests/last-boarding-ballistics.py --firefox` | 29 Modelle auf drei Distanzen, Teildeckung, Nachladen, Kisten und Schuss beim Wechsel. Eingaben über Tastatur und Maus, Touch und virtuelles Gamepad. |
| `python -X utf8 tests/last-boarding-scenes.py --firefox --check --reverse` | 41 Szenenprüfungen bestanden und vier Gegenansichten geprüft. |
| `python -X utf8 tests/last-boarding-scenes.py --firefox --routes` | Drei Evakuierungen pro Fassung. Mit `--baseline` wird der Ausgangsstand aus Git geladen. |
| `python -X utf8 tests/last-boarding-scenes.py --firefox --bench` | Je 30 Sekunden ohne und mit Gefecht. Ebenfalls mit `--baseline` wiederholen. |
| `python -X utf8 tests/last-boarding-scenes.py --firefox --gallery` | 27 Ansichten je Durchgang. Zusätzlich mit `--baseline` sowie separat mit `--quality 0` aufgenommen. [Bildtafeln aller zehn Abschnitte](FLUGHAFEN-TEST.md). |

Die [Messung in Bewegung](FLUGHAFEN-TEST.md#fugen-in-bewegung) vergleicht die Bodenfugen vor und nach der letzten Korrektur. Kampagne, Waffenprüfung, 41 Szenenprüfungen und die 92 Node-Tests wurden nach dieser Korrektur erneut ausgeführt. Die Bildraten oben sowie der Waffen- und Routenvergleich beziehen sich auf den Stand vor der Entfernung der doppelten Bodenfugen.

Der [Lichtvergleich vor der Fensterfront](FLUGHAFEN-TEST.md#gegenlicht-beim-ausgang) zeigt die gleichen Blickrichtungen vor und nach dem Alarm auf beiden Grafikstufen.

Die Galerie und die gezielten Szenenprüfungen setzen kontrollierte Ausgangszustände. Die Kampagnensteuerung durchläuft die Missionen separat. In den vier Durchgängen wurden die Rettungen dreimal vollständig und einmal gar nicht ausgeführt. Die [Teststeuerung](../tests/last-boarding-browser.js) und die [Szenenprüfungen](../tests/last-boarding-scenes.js) werden nur vom Testserver eingebunden.

## Offene Prüfungen

| Aufgabe | Noch zu prüfen |
| --- | --- |
| B05 | Den Zeitpunkt von Handkontakt, Ton und Zustandswechsel an Liste, Türen, Tastern und Koffer in beiden Haltungen Bild für Bild vergleichen. Die Zustands- und Positionsprüfungen decken nur einen Teil davon ab. |
| Q04 | Auf einem physischen Mobilgerät und mit einem physischen Controller die Eingaben, das Pausieren und die Ausrichtung der Bedienelemente prüfen. Bisher wurden schmale und breite Browserfenster, emulierter Touch und ein virtuelles Gamepad verwendet. |

Die Änderungen betreffen ausschliesslich Last Boarding, seine Tests und seine Einträge in der gemeinsamen Dokumentation. Es wurden keine neuen Laufzeitdienste oder externen Spielressourcen ergänzt.
