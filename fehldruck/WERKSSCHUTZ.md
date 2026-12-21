# Werksschutz und Duelle

## Verhalten im Spiel

Eine Wache, die einen Kollegen am Boden findet, ruft Hilfe, geht zum Fundort und beugt sich zur Untersuchung hinunter. Eine zweite Wache kann die Gegenseite des Raums absuchen. Beim Verlust des Sichtkontakts kennen beide nur die letzte gemeldete Position. Auf dem Weg zu einem Geräusch können sie Wartungstüren am Riegel öffnen. Geschlossene Auftragstore behalten ihre Bedingungen.

Kritisch verwundete Wachen können einen Kameraden zum Helfen bewegen. Er läuft zum Verletzten und zieht ihn rückwärts in Richtung Deckung. Ein Treffer, eine Kante oder ein Hindernis kann den Griff lösen. Bereits ausgeschaltete Figuren werden dabei nie wieder aufgerichtet. Ein Schildträger kann sich vor einen nachrückenden Kollegen stellen. Treffer werden direkt an seiner ausgerichteten Schildfläche geprüft.

Ein Treffer in den Waffenarm kann die Wache entwaffnen. Ein wirksamer Treffer am anderen Arm unterbricht das Zielen. Ein einzelner Streifer unter neun Schadenspunkten nach dem Schutz der Weste lässt einen laufenden Angriff bestehen. Kopf, Entwaffnung, schwere Treffer und weitere Körner derselben Schrotladung bleiben wirksam. Am Bein getroffene Wachen hinken, eine angeschlagene Schulter verzögert den nächsten Schuss. Helm und Weste behalten sichtbare Dellen. Wer verwundet und auf sich gestellt ist, kann die Waffe niederlegen oder die Flucht versuchen. Fliehende verschwinden erst ausser Sicht oder in sicherer Entfernung. Bleibt der Weg versperrt, heben sie die Hände. Die Torwache und die Einsatzleitung bleiben am Posten.

## Sicherung der Räume

Auf 18 hält die Streife den Empfang, während der zweite Schütze durch die Loge oder die Technik kommt. Auf 19 kann er im Gang zwischen den Regalen verschwinden. Gegenüber der Kabine auf 20 stehen ein Schild und zwei Schützen bereits hinter der geschlossenen Tür. Die ersten beiden Schüsse treffen den Rahmen. Bis 0,9 Sekunden Weltzeit nach dem begehbaren Türspalt bleibt Zeit zum Schritt hinter einen Kopierer. Der Funker auf 18 meldet die tatsächlich beobachtete Route durch Loge, Technik oder über den roten Teppich. Ein bestätigter früher Alarm schickt die vorhandene Reserve zum Ostaufgang, sobald der Weg aus dem Lift frei ist. Ohne früheren Alarm lässt sich die Verlegung durch Unterbrechen des Funkspruchs in der Direktion verhindern. Der Bruch des Westfensters ist für die nahe Streife hörbar. Sie kann den Tisch durch das benachbarte Büro umgehen. Der Dachschütze sucht nach dem ersten Schuss eine zweite erreichbare Stellung. Der Westaufgang bleibt frei von dieser Verstärkung. Die Posten am Lift zählen weiterhin nicht als Entdeckung.

In den fünf Sondereinsätzen und der zweiten Schicht hängen die Posten vom Raum ab. Die Gruppen im Archiv des Verlagsturms sind schon beim Eintritt in die Lobby aktiv. Erst nach der Ankunft des Lifts beginnt der Dienst auf 20 und 21. In der Druckerei stehen die Wachen in der Rotation beim Öffnen des Rolltors bereit. Entriegelt Ted das Tor aus der Ferne, sieht Martin die Posten schon vor dem Überqueren der Schwelle. Die späteren Posten folgen weiterhin den Abschnittsgrenzen. Der Dienstplan in `dienst-wege.js` umfasst 102 Sicherungsbereiche für 246 Posten auf zwölf Karten. Die vier Punkte je Bereich bezeichnen Deckung, Zugang, Austritt und Rückzug. Vor dem Aufbruch prüft die Wache den Weg auf ihrer Etage. Auch belegte Deckungen, ein laufender Rettungsgriff und der Weg eines Partners sperren den Zielplatz. Bleibt ein Durchgang blockiert, sucht sie einen Weg direkt zum Austritt oder gibt die Flanke frei.

Hörst du «Ich nehme den Nebenweg!», hält der Partner die letzte bekannte Ecke. Richtungsuntertitel und Schritte folgen den beiden Figuren. Innerhalb von 16 Metern und bei weniger als 2,4 Metern Höhenunterschied beginnt jeweils nur eine koordinierte Flanke. Ein entfernter Trupp kann gleichzeitig seinen eigenen Zugang sichern. Eine Wache reserviert die nächste Engstelle für 0,17 Sekunden. Bei wiederholtem Warten weicht die zweite Wache seitlich aus und berechnet die Strecke neu. Ein einzelner Scharfschütze darf unabhängig davon rückwärts ausweichen. Geräusche hinter einer Wand lenken die Suche bis zur hörbaren Seite des Hindernisses. Zurufe setzen eine freie Verbindung voraus. Beim Funk erfährt die Reserve erst nach Ende des Meldefensters von der Sichtung. Nach einer erfolglosen Suche kehren die Wachen an ihren Posten zurück.

| Einstellung | Leicht | Normal | Schwer |
| --- | --- | --- | --- |
| Mindestabstand zwischen angesetzten ersten Schüssen zweier Wachen | 310 ms | 185 ms | 105 ms |
| Suche nach verlorenem Sichtkontakt | 3 s | 5 s | 7,4 s |
| Mindestpause nach der geplanten Flanke | keine reguläre Flanke | 2,3 s | 0,65 s |

Die Werte beziehen sich auf die Weltzeit. Die Schüsse einer laufenden Salve folgen der Waffe. In Deckung senken Wachen beim Nachladen Knie, Oberkörper, Augen und Trefferfläche um bis zu 23 cm. Im Fokus läuft die Bewegung mit der Welt weiter.

## Rollen und Gegenaktionen

Die Dienstpläne in `dienst.js` bestimmen Ausrüstung und Spezialaufgaben. Die Waffenprofile bleiben auch bei einem Diensttausch getrennt von der aufgenommenen Beutewaffe.

| Wache | Ankündigung und Wirkung | Gegenaktion |
| --- | --- | --- |
| Sturmtrupp | Unter dem Feuerschutz des Partners rückt eine Streife oder Sicherung in eine näher gelegene Deckung vor. | Die deckende Wache binden oder den Zielplatz besetzen. |
| Türbrecher | Die Wache ruft und holt 0,88 Sekunden vor dem Kontakt mit der Türfüllung aus. | Ein wirksamer Treffer stoppt sie. Auftragstore bleiben gesichert. |
| Schwerer Werksschutz | Am rechten Gurt sitzt ein messingfarbener Kasten. Ein direkter Treffer dort mit mindestens elf Schadenspunkten leert den eingelegten Gurt und erzwingt Nachladen. | Den Kasten vor der Salve oder in einer Feuerpause treffen. |
| Grenadier | Helle Kapseln am Riemen. Bei langem Verharren kündigt der Werfer die Granate 1,08 Sekunden vor dem Wurf an. | Während des Ausholens treffen oder aus dem angekündigten Bereich zurückweichen. |
| Spurensucher | Ein Suchspiegel am Helm kennzeichnet die Jäger. Sie können eine sichtbare Verletzungsspur bis 16 Sekunden nach dem Treffer in zwölf Metern Abstand untersuchen. | Den Fundort verlassen. Der Spurensucher erfährt nur die Lage der Spur. |
| Einsatzleitung und Elite | Die Leitung koordiniert Posten per Zuruf. Bei Alarm kann sich die nördliche Vorhut der Villa bereits vor Druckbeginn am Portal sammeln. Beim Druck rücken zwei noch lebende Mitglieder der Elite von ihren tatsächlichen Positionen aus vor. | Funk früh unterbrechen, Ausweichzugang nutzen oder die erste Ausgabe beim Anlaufen abfangen. |

`dienst-trupp.js` hält die letzte beobachtete Kante in `observe` fest. `suppress` erlaubt dort nach Sichtverlust einen angesagten Schuss, sofern Rauch oder eine vorgelagerte geschlossene Tür den Weg nicht sperren. Wer gedeckt die Richtung wechselt, täuscht die Wache. `clearLane` begrenzt gleichzeitig vorbereitete Fernangriffe auf zwei verschiedene Richtungen, auf Schwer auf drei. Schon laufende Salven behalten ihre Kadenz.

Auf Normal und Schwer kommt eine Granate erst nach mindestens 3,6 Sekunden am beobachteten Ort infrage. Der Wurf muss über die Hindernisse passen. Die Wache prüft das zuletzt gesehene Ziel auf vier Meter freien Ausweg, eine Entfernung von sieben bis 15 Metern und mindestens 5,4 Meter Abstand zu Verbündeten. Der eigentliche Wirkungsradius beträgt 3,65 Meter. Nach dem Wurf folgen 17 Sekunden Pause. In die Liftkabine wird nie geworfen. Die ersten 3,5 Weltsekunden nach dem Laden sind für neue Würfe gesperrt. Bereits geworfene Granaten bleiben erhalten und gewähren mindestens 1,48 Sekunden Zeit zum Ausweichen. Für den Rückzug können schwer Verwundete einmalig knapp drei Sekunden Rauch einsetzen. Dieselbe Wolke unterbricht die Sicht beider Seiten.

## Flugbahnen und Stürze

`shot` richtet Falke, Locher und Nietwerk von der tatsächlichen Mündung aus. Die Geschwindigkeiten betragen 52, 69 und 45 Meter pro Weltsekunde. Erst `flyBolt` prüft das durchflogene Segment mit `aimHit` und entscheidet den Schaden in `contactHit`. Nach einer zerstörten dünnen Scheibe bleiben 84 Prozent des Schadens. Ein durchschlagender Bolzen im Papier oder Holz speichert den verbleibenden Weg in `sheet`. Nach dem ersten getroffenen Gegner endet der Flug. Andere Schusswaffen und das gewöhnliche Gegenfeuer entscheiden ihre Treffer weiterhin beim Abzug. Die Granaten des Werksschutzes besitzen einen eigenen Wurfbogen.

`dienst-sturz.js` führt bis zu sechs gleichzeitige Stürze mit einzelnen Kontakten für Schuhe, Hüfte und Schultern. Die Abstände und die maximale Beugung bleiben begrenzt. Gehrichtung, Treffer und Impuls bestimmen die Anfangsbewegung. Wandkontakte bremsen senkrecht zur Wand. Ein kräftiger Stoss kann den Schwerpunkt über ein Geländer heben. Auf einer Treppe kommt die Hangabwärtsbewegung hinzu. Nach dem Auslaufen endet die Gelenkberechnung. Weitere gleichzeitige Fälle und der Korrektor verwenden die bestehende vereinfachte Bewegung. Körper sperren weder die Wege noch die Missionsziele.

`dropGun` löst das ausgegebene Exemplar an der Hand. `weaponStep` prüft Flugweg und Auflage, auch wenn ein Tisch unter einer ruhenden Waffe umkippt. `actors.js` setzt das sichtbare Bodenmodell auf denselben Punkt wie der Griff und die Munitionsübernahme. Die dynamischen Kontaktschatten folgen Schritt und Sturz. Im sparsamen oder mobilen Profil werden entfernte Schatten früher ausgeblendet, die Physik bleibt gleich.

## Treffer und Druckfarbe

`combat.js` entscheidet bei jedem Treffer über Schild, Rüstung, Trefferzone und verbleibende Lebenspunkte. Nur der Wechsel von lebend zu tot mit Spieler als Verursacher ruft `creditKill` auf. Geschosse und Würfe führen die Herkunft mit. Auch ein Sturz nach einem Stoss behält den Verursacher bis zum Aufprall. Ein Aufprall am Kopf durch die Umgebung erhält nur die normale Gutschrift. Unklare Herkunft, Aufgabe und K. o. ergeben keine Punkte.

Ein Schrotfächer wertet die Strahlen bis zum entscheidenden Treffer einzeln aus. Pro Opfer kommen eine gemeinsame Trefferreaktion und ein Trefferton bei Bild und Ton an. `bilanz.js` zählt weiterhin die einzelnen Treffer für die Waffenmeisterschaft. Auf **Voll** können schwere direkte Treffer an Arm, Schulter oder Bein genau das getroffene Glied lösen. Bei Schrot gilt dafür eine Entfernung von höchstens sechs Metern und mindestens zwei treffende Körner derselben Ladung. Wechselt die Darstellung, setzt `actors.js` die Sichtbarkeit aller vier Gliedmassen neu. Reine Schildtreffer erzeugen einen Metalleffekt. Nur der tatsächliche Bruch des zweiteiligen Duellvisiers löst dessen Splitter aus.

## Die sechs Ortsaktionen

Jede Einsatzleitung kann ihren Ortsbefehl einmal auslösen. Die Warnung lässt Zeit, die rote Taste an der Säule zu drücken oder sie zu treffen. Im Duell beginnt der Befehl bei der ersten Begegnung. Dort tragen die sechs ausserdem ein zweiteiliges Visier und haben 235 Lebenspunkte.

| Leitung | Wirkung | Gegenmassnahme |
| --- | --- | --- |
| Falzmeister | Das Band zieht Martin unter den getakteten Stempel. | Seitlich vom Band gehen oder den Antrieb stoppen. |
| Sendeleiter | Nach vier Sekunden folgen bis zu zwei Wachen dem Funkruf. | Den Ruf vor der Bestätigung unterbrechen. |
| Rangiermeister | Der Wagen auf Gleis 69 verschiebt seine reale Deckung um 4,5 Meter. | Die Rangierbremse betätigen. |
| Kaivorsteher | Eine Last senkt sich vor dem Kran und versperrt den Durchgang. | Den Hub umkehren. Eine Lichtschranke verhindert das Einklemmen. |
| Streckenchef | Drei Dampffahnen am Sortierer nehmen beiden Seiten die Sicht. | Das Ventil schliessen oder die Wolken umgehen. |
| Tresorwart | Ein Rollgitter trennt die Schalterhalle ab. Eine Lichtschranke meldet Bewegungen. | Geduckt passieren oder beide Sicherungen am Pult abschalten. |

## Ausrüstung und Regeln

- **Leuchtfeuer** blendet beim Einschlag. Der zweite Modus beleuchtet den Ort und markiert Wachen in Sichtweite für gut sieben Sekunden.
- **Nietwerk** durchdringt im schweren Modus längere Strecken in Papier und dünnem Holz. Der Impuls versetzt das Ziel nach hinten.
- **Deckblatt** fängt Frontaltreffer mit gehobenem Schild ab. Beim Schuss, beim Wechsel und beim Nachladen ist die Deckung offen.
- **Windstoss** bewegt Wachen, Körbe, Stühle und Flaschen. Die breite Einstellung verteilt einen schwächeren Impuls auf mehrere Ziele.
- **Kurzschluss** schaltet eine gewöhnliche Wache aus der Nähe lautlos aus. Zwei Zellen überwinden die Weste. Die Duellleitung und der Korrektor halten mehrere Entladungen aus.
- **Ohne Todesopfer** wertet auch Stürze, Maschinen und den letzten Treffer gegen den Korrektor als K.o. Treffer erzeugen keine Blutspuren. Das Spiel zählt ausgeschaltete Wachen und Todesfälle getrennt.
- **Diensttausch** bestimmt die regulären Waffenprofile aus dem gespeicherten Startwert und den Postennummern. Wachen mit Schlüsselfunktion, Schilden, Funkgeräten und Sonderrängen bleiben an ihrem Platz.

## Zuständigkeiten und Speicherung

| Datei | Aufgabe |
| --- | --- |
| `combat.js`, `dienst.js`, `dienst-taktik.js` | Sicht, Hörweite, Bewaffnung, Trefferzonen, Feuerschutz, Rückzug und Schussabgabe |
| `dienst-wege.js` | Handgesetzte Wege, Platzreservierungen, koordinierte Flanke und Verlegung zum Dachaufgang |
| `dienst-trupp.js` | Beobachtung, Feuerwinkel, Sperrfeuer, Tür, Positionswechsel, Granate und Rauch |
| `dienst-sturz.js` | Begrenzte Gelenke, Auflage der Waffe, Ruhephasen und Prüfung der gespeicherten Bewegung |
| `dienst-hilfe.js` | Untersuchung, gemeinsame Suche, Rettungsgriff, Schilddeckung, Flucht, Aufgabe und Ablenkung |
| `dienst-einsatz.js` | `setDuel`, `runCommand`, `counterTarget`, `stopCommand` und Prüfung der gespeicherten Zustände in `validDuty` |
| `dienst-raum.js`, `space.js`, `extras.js` | Gemeinsame Positionen für den Wagen, die Kranlast und das Gitter. Die Positionen gelten für Wachen, Spieler, Sicht und Schüsse. |
| `dienst-technik.js` | Licht, Abfangen von Treffern, Luftstoss und Entladung |
| `actors.js`, `dienst-zeichen.js`, `fx.js` | Gelenkbewegungen, Ausrüstung, Maschinen, Schaltpulte, Licht und Auswurf |
| `spiegelregen.js` | Tropfen, Rinnsale und gedrosseltes Spiegelbild auf dem Asphalt |

Der Simulationsschritt in `mission.js` führt nach der Waffenaktualisierung die Würfe und anschliessend die Wachen aus. Befehle und Reaktionen verwenden die Spielzeit. Der Spielstand enthält die IDs der beiden Beteiligten eines Rettungsgriffs, das Ziel und das Ablaufdatum. Einseitige Verweise werden beim Laden verworfen. Die zusätzliche Befehlsstruktur ist optional. Ältere Spielstände ohne Ortsbefehl bleiben lesbar.

Der Auswurf nutzt getrennte Ringspeicher für 58 Hülsen und 14 Magazine. Nach dem Aufprall liegen sie ruhig, bis der älteste Eintrag ersetzt oder die Szene zurückgesetzt wird. Solche Spuren gehören zur Darstellung. Das Inventar und der Munitionsstand bleiben davon unabhängig.

Der Spiegelpass nutzt ein gemeinsames Ziel mit 384 × 240 Pixeln. Er läuft höchstens alle 120 Millisekunden Spielzeit und nur bei sichtbarer Wasserfläche. Die Spiegelkamera schneidet die Welt unterhalb des Asphalts ab. Während des Zusatzpasses ist die Regengruppe ausgeblendet. Bei Touch-Bedienung mit grobem Zeiger und auf der niedrigen Grafikstufe bleiben Wellen und Glanz ohne weitere Weltdarstellung erhalten. Jede der 18 Scheiben im Druckhaus folgt dem zugehörigen Schadenseintrag.

## Wiederholbare Prüfungen

Aus dem Ordner `fehldruck` ausführen.

```text
node tests/werksschutz.mjs
node tests/dienst-wege.mjs
node tests/dienst-trupp.mjs
node tests/fokus.mjs
node tests/dienst.mjs
node tests/dienst6.mjs
node tests/taktik.mjs
node tests/combat.mjs
node tests/physik.mjs
node tests/save.mjs
node tests/beute.mjs
node tests/nebenwege.mjs
node tests/stufen.mjs
python -B -X utf8 tests/duelle.py
python -B -X utf8 tests/spiegelregen.py
```

Die Duellprüfung lässt die sechs Manöver anlaufen und beendet jedes Gefecht über reguläre Eingaben mit der MP. In zwölf weiteren Durchgängen werden die Pulte per Benutzen und per Schuss gestoppt. Hinzu kommen unter anderem eine unterbrochene Rettung, ein beschädigter Spielstand, Lichtschranken, die fünf Spezialwaffen und die Auswurfmodelle.

Der Test in `duelle.py` wählt die sechs Karten im Laufbahnmenü von Chrome aus. Er führt die Simulationsschritte mit vorgegebenen Zieleingaben aus und prüft die sichtbare Wertung und die Rückkehr zur Auswahl. Mit `--shots <Ordner>` schreibt er eine Ansicht pro Duell.

`dienst-trupp.mjs` prüft die Umgehung am Westfenster, die Stellung auf dem Dach, abgebrochenen Funk, zwei lokale Flanken, gedeckte Richtungswechsel und den Villa-Einsatz. Die Flugprüfung bündelt die festen Weltzeitschritte zu 30, 60 und 120 Bildern pro Sekunde und lässt die Wache in die Flugbahn laufen oder ausweichen. Die Prüfung vergleicht gespeicherte und durchlaufende Magazin-, Verschluss- und Spannvorgänge bei fünf Waffen. Hinzu kommen der Kontrollpunkt im Holz, eine bereits geworfene Granate nach dem Laden, Gelenkgrenzen und Ruhephasen sowie der Griffpunkt auf einem kippenden Tisch. Das sind Simulationsprüfungen. Sie messen keine physischen Geräte oder menschlichen Reaktionszeiten.

Die Zusatzprüfung in `dienst-wege.mjs` geht alle Sicherungsbereiche auf der jeweiligen Karte durch. Sie prüft die Erreichbarkeit des Austritts vom Zugang, einen nachträglich gesperrten Weg, die Schussstaffelung am Empfang, den unterbrochenen und den bestätigten Funkspruch sowie die tatsächliche Bewegung der Reserve. Hinzu kommen der Magazinwechsel hinter Deckung und ein gespeicherter Pfeil mit und ohne bekannte Herkunft. `physik.mjs` prüft die Gutschrift bei einem Sturz und beim Einsatz beweglicher Maschinen. `werksschutz.mjs` prüft die Körperseiten am wiederverwendeten Three.js-Modell beim Wechsel der Gewaltdarstellung.

Am 21. Dezember 2026 erreichten im lokalen Chrome-Test mit Playwright und SwiftShader alle sechs Duelle die Wertung. Die gesteuerten Eingaben brauchten jeweils sechs Schüsse und 4,842 Sekunden Simulationszeit. Der zusätzliche Tastendruck für Fokus blieb ohne Wirkung und ohne Energiekosten. Die Messung sagt nichts über Eingabeverzögerung, Bildrate oder Spielzeit eines Menschen aus.

Die Stufenmatrix umfasst 84 Fahrten in der Hauptgeschichte und den fünf ursprünglichen Sondereinsätzen. Sie kombiniert drei Schwierigkeitsgrade mit präzisen und ungenauen Eingaben. Der separate Browserlauf nutzt Chrome und Playwright mit WebGL. Er prüft das Spiegelziel, den Blickwechsel, die reduzierte Darstellung und eine zerbrochene Scheibe. Für die Sichtprüfung schreibt `--shots <Ordner>` zwei Bilder. Aussagen über die Bildrate oder den Klang auf echten Telefonen erfordern eigene Gerätetests.
