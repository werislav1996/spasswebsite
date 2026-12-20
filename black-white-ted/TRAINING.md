# Sandbox und Gegnergruppen

Öffne **Sandbox**, wähle eine Figur und einen Bezirk. Im freien Training kannst du eine bis drei Wachen, ihre Aufstellung und Angriffsart, eine Waffe oder leere Hände sowie eine Maschine wählen. Die sieben Übungen stellen die benötigte Szene selbst auf. Bahnsteigwechsel und Schichtwechsel laden ihren eigenen Bezirk. Wechselst du anschliessend zur nächsten Grundübung oder zurück ins freie Training, gilt wieder deine Bezirkswahl.

| Aktion im Kampf | Tastatur | Touch | Standard-Gamepad |
| --- | --- | --- | --- |
| Übung zurück oder vor | 1 oder 2 | Zurück oder Weiter | Steuerkreuz links oder rechts |
| Versuch neu aufstellen | R | Neu | Steuerkreuz oben |
| Gruppe im freien Training wechseln | T | Gruppe | Steuerkreuz unten |
| Greifen oder werfen | E | C | RB |
| Wurfziel wechseln | Tab | Ziel | LB |
| Schnell oder Schwer | J oder K | A oder B | X oder Y |
| Ausweichen | Leertaste | D | B |
| Springen | F | Sprung | A |

Punkte und Treffer zeigen nur den laufenden Versuch. Neu setzt Wachen, Geräte, Ausrüstung, Wertung und Übungsschritt zurück. Leben und Energie bleiben im Training aufgefüllt. `core/save.js` nimmt über `milestone` keine Sandbox-Ereignisse in Rekorde, Erfolge, Bezirksfortschritt oder Laufstatistik auf.

## Gezielte Versuche

- **Slalom mit Diana.** Drei Wachen in einer Reihe, leere Hände, zweimal Schnell und danach Schwer kurz antippen. Beide leichten Schläge müssen treffen. Die Route erfasst alle drei Wachen.
- **Doppelkolben mit Ted.** Zwei Wachen auf den Flanken, dieselbe Folge. Bei eingeschalteter Zielhilfe richtet Ted die schnellen Schläge zwischen den beiden Flanken aus. Bei fest gewähltem Ziel oder freiem Zielen steuerst du die Richtung selbst.
- **Angriffsarten.** Freie Wahl reagiert auf den Kampf. Grundangriff und Zweite Technik isolieren die jeweilige Aktion. Bei Stillhalten warten die Wachen auf Treffer. Die Unterstützungseinheit erhält für den Verbindungsstrahl bei Bedarf einen verwundeten Helfer. Er greift nicht an.
- **Aufstellung.** Im freien Anlauf starten die Wachen mit Abstand. Reihe und Flanken halten die Startposition 1,48 Sekunden. Bei Einkreisung steht mindestens eine weitere Wache hinter dir, wenn du zwei oder drei wählst. Besiegte Wachen werden einzeln ersetzt.

## Die sieben Übungen

| Übung | Ablauf | Wenn es nicht klappt |
| --- | --- | --- |
| Wurfkette | Wache greifen, Gepäckschleuder als Wurfziel wählen und werfen. Der Körper muss von dort in die Tramtür fliegen. | Ein direkter Wurf zur Tür zählt nur als ein Gerätekontakt. |
| Bahnsteigwechsel · Zürich Underground | Zuerst in die Vorplatzlüftung werfen. Sie befördert die Wache zur Gepäcksortierung. Am zweiten Standort direkt in die Gepäcksortierung werfen. | Entscheidend ist der erste Kontakt. Ein direkter Treffer in der ersten Runde überspringt die Lüftung. |
| Schichtwechsel · Industriebetrieb 13 | Zuerst direkt in die Einzugspresse werfen. Am zweiten Standort über die Lastwiege in dieselbe Presse werfen. | Die Lastwiege allein genügt im zweiten Versuch noch nicht. Erst wenn die Wache auch die Presse erreicht, ist die Übung geschafft. |
| Konter | Die Wache vor dir halten. Im letzten Moment auf sie zurollen und mit dem automatischen Gegenschlag treffen. | Die Meldung unterscheidet frühes Rollen und einen verspäteten Versuch. Das Zeitfenster gehört zur Figur. |
| Luftserie | Schwer halten und springen. In der Luft zwei schnelle Treffer setzen und mit einem Sturzschlag treffen. | Die Anzeige unterscheidet einen verfehlten Aufwärtshieb, einen frühen Sturz und eine vorzeitige Landung. |
| Rollenangriff | Ohne Richtung ausweichen, während der Rolle Schwer kurz antippen und damit die Wache treffen. | Zu frühes Drücken, zu langes Halten, eine abgelaufene Rolle und Verfehlen haben eigene Hinweise. |
| Griff-Finisher | Greifen und beim Tragen Schwer drücken. | Bei zu grossem Abstand näher herangehen. Erneutes Greifen löst den Wurf aus. |

`combat/training.js` prüft Treffer und den Zustand der beteiligten Körper in der laufenden Simulation. `ui/training.js` gibt pro Schritt die Tasten für das aktuelle Eingabegerät aus. Das Ereignis `trained` wird pro erfolgreichem Versuch einmal ausgelöst. Ein Neustart meldet `trainingReset` an Kamera und Anzeige.

### Zwei Winkel, dieselbe Wache

Du findest die beiden freiwilligen Varianten direkt nach der Wurfkette. Die Nummern 0 bis 5 bleiben den bisherigen Übungen zugeordnet. Bahnsteigwechsel und Schichtwechsel haben die Nummern 6 und 7. Die Wache steht jeweils vor dem anderen Gerät. Greife sie und richte den Wurf beim Gehen aus oder wechsle mit Tab, Ziel oder LB. Das rote Schild über der erreichten Maschine erklärt den Verlauf. **R, Neu oder Steuerkreuz oben** stellen die Wache jederzeit neu auf, auch im Flug. Nach dem ersten gelungenen Wurf wechselst du damit zum zweiten Standort. Bei einem Fehlversuch bleibst du am aktuellen Standort. Nach beiden Würfen kannst du wieder von vorne beginnen.

Die Übung verwendet nur die beiden beteiligten Wurfstationen aus dem [Bezirksplan](levels/extensions.js) mit ihren [Raummodellen](levels/rooms.js). Die Position, Höhe, Richtung und Gerätewirkung kommen aus demselben Aufbau wie in der Arena. Die Anzeige folgt der tatsächlichen Reihenfolge in `trapHistory` der geworfenen Wache. Ein Stoss oder ein bloss ausgewähltes Ziel zählt nicht.

| Übung | Erster Standort (x, z) | Zweiter Standort (x, z) | Wurfstationen (x, z) |
| --- | --- | --- | --- |
| Bahnsteigwechsel | (−0,90 / 11,35) | (0,90 / 11,25) | Vorplatzlüftung (4 / 2,5), Gepäcksortierung (−4 / 4) |
| Schichtwechsel | (−2,4 / 9,2) | (−1 / 10,75) | Einzugspresse (1,7 / 5,5), Lastwiege (−3 / 1) |

## Gegenwehr und Gruppen

`combat/tactics.js` bewertet pro Simulationsschritt die verfügbaren Angriffe. `combat/squad.js` teilt die regulären Wachen in Front, Flankenschutz und Fernkampf ein. Die nächste Rolle erhält Vorrang, sofern sie angreifen kann. Wartezeit, Blickrichtung und Reichweite entscheiden mit. Die Front bleibt während des Angriffs besetzt. Die Flanke kann seitlich nachziehen und meidet den vorgesehenen Ausweg.

Auf den ersten zwei Schwierigkeitsstufen holt jeweils eine Wache aus oder greift an, auf den oberen zwei dürfen es zwei sein. Gegen bereits geplante Gefahren hält die Gruppe 0,35 beziehungsweise 0,22 Sekunden Abstand zwischen den prognostizierten Kontakten. Für zeitgleiche Gefahren sucht `opening` in 16 Richtungen nach einem begehbaren Weg aus dem Wirkungsbereich. Es prüft Boden, Sicht, Körper, Höhe und mehrere Zwischenpunkte. Das gilt für die Planung zum Zeitpunkt der Zusage. Bewegliche Gegenstände oder nachträgliche Richtungswechsel können den Weg verändern.

- **Hinterhalt.** Ein Angriff von hinten erhält eine Ansage, eine sichtbare Warnung und ein akustisches Gefahrensignal. Bis zum Angriff vergehen mindestens 0,8 Sekunden auf den ersten zwei Stufen und 0,66 Sekunden auf den oberen zwei.
- **Schnelle Schläge.** Zwei bestätigte schnelle Kontakte mit derselben Wache in höchstens 0,95 Sekunden können einen Schritt auf eine freie Rückzugsposition auslösen. Der mechanische Wachmann kann stattdessen parieren. Die KI liest keine Eingabetasten. Ein Wechsel zu einem schweren Angriff oder einer anderen Technik beendet das Muster.
- **Dauerblock.** Nach 1,05 Sekunden durchgehender Deckung können Nahkämpfer in Sicht- und Schlagweite einen Brecher ankündigen. Seitliches Gehen verlässt den festgelegten Kegel. Ein bereits angesagter Angriff bleibt berechenbar. Fernkämpfer und der Roboter mit eigenem Klammergriff nutzen ihre bisherigen Mittel. Der Zwischenboss hat seinen eigenen Schild.
- **Messung.** `g.foeStats[type]` trennt `base`, `alternate` und `breaker`. `announced` zählt begonnenes Ausholen, `executed` den Übergang zum Angriff, `interrupted` Abbrüche davor. `hits` zählt Kontakte mit Lebensverlust einschliesslich Schaden durch Deckung, `healed` erfolgreiche Heilimpulse. Geschosse behalten die Zuordnung beim Abschuss. `retreats` zählt begonnene Rückzüge und `ambushes` angekündigte Hinterhalte. Die Zähler gehören nur zur laufenden Begegnung.

## Prüfung

`node --test --test-isolation=none tests/training*.mjs` prüft die fünf Grundübungen mit vier Figuren in acht Bezirken, mit und ohne Zielhilfe, die beiden Gruppenfolgen, Fehlversuche, Wiederherstellung und den Ausschluss der Wertung. [Die Wurfvarianten](tests/training-throws.mjs) prüfen die Geräte gegen die Arena, beide Standorte, Reichweite, Sicht, Zielwahl, Kontakte und Rücksetzen sowie den Wechsel aus allen Bezirken.

`python -B tests/training-browser.py` startet einen lokalen Webserver und einen frischen Browserkontext. Mit der Umgebungsvariable `TRAINING_BROWSER=firefox` läuft derselbe Test in Firefox. Der Test prüft Auswahl, Wechsel, Griff, Finisher und Rücksetzen. Aus dem Lunapark geht es zu den beiden Wurfvarianten und danach zurück. Mit `TRAINING_PICTURES` als Ausgabeverzeichnis speichert der Test Bilder der vier Trefferfolgen. Er prüft die Treffflächen und Überlappungen der Übungsschalter und Hinweise bei 568 × 320, 667 × 375, 844 × 390 und 390 × 844 Pixeln. Touch und die Standardbelegung des Gamepads werden im Browser simuliert. Ein physischer Controller und echte Mobilgeräte gehören nicht zu diesem Test.
