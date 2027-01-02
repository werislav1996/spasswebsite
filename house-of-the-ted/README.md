# HOUSE OF THE TED · Arcade Horror Remaster

Nach der letzten Bestellung fällt in Martins Restaurant das Licht aus. Von der Nachtschicht kommen noch Funksprüche. Eine Kellnerin flieht aus dem Gastraum. Im Keller hat eine alte Versuchskultur die Leitungen, die Belegschaft und schliesslich die Maschinen erreicht. Martin und Lara folgen Dianas Anweisungen und suchen General Ted.

Ein deutschsprachiger 3D-Rail-Shooter für ein oder zwei Personen. Das Spiel startet in [index.html](index.html) oder über **Action & Kampf** im [Spielekatalog](../index.html#spiele). Es benötigt einen Browser mit WebGL 2. Alle Spielinhalte liegen im Repository. Auch der direkte Aufruf von der Festplatte ist möglich, solange die gemeinsamen Ressourcen unter `../assets/` und `../last-boarding/` erreichbar sind.

## Steuerung

| Aktion | Martin | Lara | Touch |
| --- | --- | --- | --- |
| Zielen | Mausposition | Linker Stick | Ziel antippen und mit demselben Finger nachführen |
| Feuern | Linksklick | RT oder A | Tippen, bei Automatik halten |
| Waffenwechsel | 1–7, Q oder Mausrad | LB/RB | Waffe › |
| Nachladen | Rechtsklick oder R | X | Nachladen |
| Zeitimpuls | Leertaste | Y | Impuls |
| Pause | Esc | Start | Ⅱ |

Die blaue Anzeige gehört Martin (1P), die rote Lara (2P). Die Punkte stehen oben, Leben, Zeitimpuls und einzelne Patronen unten. Die Markierung am Gegner kündigt einen Angriff an. Der Bossbalken zeigt die drei Abschnitte, das nächste Ziel und die Zeit bis zum nächsten Angriffszyklus. Ein Ziel antippen oder mit der Maus direkt darauf schiessen. Der Lauf folgt dem Ziel. Der Treffer richtet sich nach dem Fadenkreuz.

Bei Doppelpistolen, MP, Energiestrahler und Teds Dosenöffner kannst du den Abzug halten. Dienstpistole, Schrotflinte und schwerer Revolver brauchen für jeden Schuss einen neuen Druck. Das gilt auch für die Varianten. Nachladen bleibt bei allen Waffen Handarbeit.

Auf dem Touchscreen kannst du mit einem Finger feuern und mit einem zweiten den **Impuls** antippen. Das Ziel bleibt beim ersten Finger. Das Dauerfeuer stoppt, sobald du diesen Finger anhebst, die Spielfläche verlässt, nachlädst oder pausierst. Der Impuls verlangsamt die Gegnerwelt für 4,6 Sekunden. Du kannst in dieser Zeit normal schiessen und nachladen.

Auf dem Titelbild starten `1` oder Eingabe einen Sololauf und `2` den Koop. Im Menü **Fallakten** lässt sich das Startkapitel wählen.

**Koop**

Ein einzelnes Gamepad steuert Lara. Während eines Einzeleinsatzes kann sie mit Start oder A einsteigen. Bei zwei Gamepads steuert das erste Martin und das zweite Lara. Wird ein Pad neu zugeordnet, lasse dessen Abzug los und drücke erneut. Das gilt auch nach Fokusverlust, Pause und Continue. Wenn du gleichzeitig mit der Maus feuerst, bleibt diese Eingabe beim Abziehen eines Pads erhalten. Beide sehen denselben Weg. Punkte, Lebenspunkte, Impuls und Magazine sind getrennt. Für einen Continue müssen beide ihre Leben verloren haben.

**Hilfe im Einsatz**

Triff einen regulären Gegner während des Ausholens an seiner Schwachstelle, um den Hieb oder Wurf abzubrechen. Der Gegner weicht zurück. Nutze die Zeit zum Nachladen. Grüne Kreuze kennzeichnen die Belegschaft. Bei einer verschlossenen Tür oder einem Gitter musst du zusätzlich das gelbe Schloss treffen. Gelbe Waffenkisten rüsten den Schützen sofort aus. Rote Ziele zeigen verwundbare Stellen. Fliegende Geschosse lassen sich abschiessen. Verschlossene Kisten mit Kreuzstreben enthalten Goldkonserven für 1’000 Punkte und ein Leben. Rote Gasflaschen explodieren und beseitigen Gegner in der Nähe sowie aktive Geschosse.

**Betriebsarten und Speicherung**

Im Arcade-Modus stehen neun virtuelle Continues zur Verfügung. Der Kampagnenmodus in den Optionen erlaubt unbegrenzte Wiederholungen. Das Spiel setzt zu Beginn jedes Raums einen Checkpoint im Arbeitsspeicher. „Fortsetzen“ behält den aktuellen Kampffortschritt. „Abschnitt wiederholen“ stellt Punkte, Inventar und Entscheidungen vom Raumbeginn wieder her. Ein Neuladen der Seite beendet den Lauf. **Boss-Rush** führt direkt durch alle sechs Gegnerakten. Einsteiger, Arcade und Albtraum verändern Widerstände und Angriffszeiten. Story und Boss-Rush führen je Betriebsart und Schwierigkeit eigene Bestenlisten. Einstellungen, Wertungen und das durch Abschüsse freigeschaltete Archiv mit 26 Kreaturen und sechs Bossen liegen in `house.ted.options`, `house.ted.scores` und `house.ted.archive`. Ältere Highscores werden als Story auf Stufe Arcade gelesen. Bei gesperrtem Browserspeicher sind sie nur in der laufenden Seite verfügbar.

Die gespeicherte Waffenansicht wird übernommen. Bei einem neuen Profil ist sie eingeschaltet. Unter **Optionen** kannst du sie ausblenden, die Kamera beruhigen, den CRT-Effekt einschalten oder das Nachladen am Bildschirmrand aktivieren. Der CRT-Effekt korrigiert auch die Zeigerprojektion. Ein neues Browserprofil oder eine andere Herkunft wie ein Wechsel von HTTP zum Dateistart hat einen eigenen Speicherbereich.

## Kopftreffer, Combo und Wertung

Die Combo erscheint ab drei Treffern über dem Magazin. Jeder erfolgreiche Schuss auf Gegner oder Geschosse erhöht sie einmal, auch bei Schrot. Die fünf Striche darunter zeigen den Fortschritt. Bei 5, 10, 15 und 20 Treffern steigt der Faktor auf ×2, ×3, ×4 und ×5. Nachladen und Treffer auf Gegenstände erhalten die Serie. Ein Fehlschuss, eigener Schaden oder ein Treffer auf die Belegschaft beendet sie. Im Koop zählt jede Person für sich.

- Ein Treffer bringt 60 Punkte, eine Schwachstelle 110. Für einen Kopftreffer auf einen regulären Gegner zeigt **HEADSHOT** zusätzlich 150 Punkte mal Combo-Faktor. Pro Schuss gibt es höchstens einen Kopfbonus. Ein Bosskern oder ein abgefangenes Geschoss gilt als eigenes Ziel.
- Ein Abschuss bringt im ersten Kapitel 230 Punkte, in jedem weiteren Kapitel 25 mehr. Ein Boss zählt 5’000. Der zehnte Treffer als tödlicher Kopfschuss auf einen Infizierten mit verwundbarem Kopf im ersten Kapitel ergibt so 330 + 450 + 230 = 1’010 Punkte.
- Beim letzten Gegner der letzten Welle verlangsamen sich der Treffer, der Sturz und die Partikel. Nachladen und Rettungsfristen laufen weiter. Der Zeitimpuls bleibt verfügbar. Während einer Kamerafahrt, einer offenen Rettung oder eines fliegenden Geschosses bleibt der Blick auf der Spielszene.

Die Kapitelabrechnung zählt Trefferpunkte, Kopfbonus, Abschüsse, Aktionen und Werksmarken einzeln hoch. Sie zeigt die beste Serie im Kapitel und stempelt den **Kapitelrang** auf die Karte. Beim letzten Kapitel zählen auch die Kämpfe auf dem Weg zum Dach. Mit **Überspringen** geht es weiter. Der Punktestand steht bereits fest. Die Option **Ruhige Kamera** zeigt die fertige Summe sofort und hält die Kamera bei Finishern und Bossstürzen ruhig.

Der Kapitelrang berücksichtigt die Trefferquote, die Zahl der Treffer und die Rettung im Kapitel. Im Boss-Rush zählt anstelle der Rettung eine besonders hohe Trefferquote. Der **Gesamtrang** berücksichtigt die Trefferquote über den Lauf, Rettungen bzw. besiegte Bosse, den Abschluss, die beste Combo und verbrauchte Continues. Abspann, Einsatzbericht und Highscore beziehen diesen Rang gemeinsam aus `report()`. In den Kapitelzeilen des Berichts bleibt der jeweilige Einzelrang sichtbar.

## Arsenal und goldene Waffen

Alle sieben Waffen und ihre sieben Varianten sind von Anfang an spielbar. Wähle im **Arsenal** eine Waffe, tippe auf **Standard** oder den Namen der Variante und dann auf **Als Startwaffe wählen**. Diese Auswahl gilt für beide Personen, auch bei der Kapitelwahl und im Boss-Rush.

Im Einsatz wählst du mit **1–7** direkt eine Waffe. **Q** oder die Touch-Taste **Waffe ›** wechselt zur nächsten. Auf dem Gamepad schaltest du mit **LB/RB** zurück und vor. Jede Person behält den Magazinstand jeder Waffe. Beim Wechsel enden die Schussserie und ein laufender Nachladevorgang. Eine gelbe Waffenkiste gibt dir weiterhin die angezeigte Waffe mit vollem Magazin.

Für zehn Treffer in Folge erhältst du Gold für die Dienstpistole. Die anderen sechs Goldversionen verdienst du mit Werksmarken. Ein goldener Reflex am Gerät verrät ein Geheimfach. Die Abdeckung zerbricht für 180 Punkte. Triff die freigelegte Werksmarke mit einem **zweiten Schuss** für 2’500 Punkte und die Goldversion des Kapitels. Auf beiden Routen kannst du alle sechs Marken sammeln. Sie verändern die Bedingungen für die drei Enden nicht.

Mit **Gold anlegen** oder **Gold ablegen** änderst du im Arsenal die Oberfläche. Gold funktioniert für beide Ausführungen einer Waffe und lässt ihre Werte unverändert.

| Gold freischalten | Variante | Basiswaffe | Besonderheit der Variante |
| --- | --- | --- | --- |
| 10 Treffer in Folge | Wachposten | Dienstpistole | 10 Patronen, längere Schusspause |
| Marke in Kapitel 1 | Zwillinge | Doppelpistolen | Höhere Kadenz, 12 Patronen |
| Marke in Kapitel 2 | Engpass | Schrotflinte | Engere Streuung, langsameres Repetieren |
| Marke in Kapitel 3 | Langschicht | Maschinenpistole | 40 Patronen, längerer Magazinwechsel |
| Marke in Kapitel 4 | Schnellzug | Schwerer Revolver | Schnellerer Abzug, weniger Schaden |
| Marke in Kapitel 5 | Hochspannung | Energiestrahler | Höherer Schaden, längerer Zellentausch |
| Marke in Kapitel 6 | Schredder | Teds Dosenöffner | Fünf Projektile, längere Schusspause |

Das Profil unter `house.ted.arsenal` übernimmt frühere Freischaltungen in `found` als Goldbesitz. Die gewählten Varianten in `equipped` bleiben erhalten. `gold` speichert die Waffen mit angelegtem Gold und `startGun` die Startwaffe. Die Freischaltung übersteht einen Neustart des Raums. Dabei kehren Werksmarken und Punkte dieses Laufs zum Checkpoint zurück. Bei gesperrtem Browserspeicher bleibt die Auswahl bis zum Neuladen der Seite erhalten.

## Wege und Enden

Jedes Kapitel führt durch fünf Räume zum Boss. Der dritte und fünfte Raum haben je zwei Varianten. Nach dem Kampf gegen die Mutterkultur folgt die Flucht auf das Dach. Die Rettung am zweiten Halt und der zeitkritische Schalter am vierten bestimmen die Wege. Eine erfolgreiche Umleitung erschliesst eine Akte. Bereits geborgene Akten lassen sich im Pausenmenü nachlesen. Ein vollständiger Storylauf durchquert 37 der 49 Schauplätze. Bei einer Rettung müssen beide Angriffsgruppen rechtzeitig besiegt werden. Die gerettete Person öffnet den Personalweg, weist dort die Richtung und erscheint in der Evakuierung wieder.

| Kapitel | Rettungsweg / Ausweichweg | Schalterweg / Ausweichweg | Gegnerakte |
| --- | --- | --- | --- |
| Die letzte Bestellung | Drive-in / Spülküche | Kühlraum / Räucherkammer | K–01 · Der Nachtkoch |
| Die Fabrik | Werkzeughalle / Walzenwerk | Leitstand / Schrottgrube | M–17 · Der Fleischwolf |
| Tiefkühlware | Eisgalerie / Containerfeld | Probenarchiv / Notlager | E–38 · Frostbeule |
| Die Kanalisation | Schmugglerkanal / Abflussrohr | Messstation / Faulbecken | R–04 · Die Kanalbestie |
| Projekt Katzenminze | Probenkammer / Dekontamination | Genarchiv / Quarantäne | P–09 · Prototyp 09 |
| Die letzte Dose | Rettungstunnel / Kabelschacht | Ursprungsarchiv / Trümmerfeld | Ω–00 · Die Mutterkultur |

### Schleuse vor der Rettung in Kapitel 4

Im Regenüberlauf entscheidest du per Schuss, wohin das Boot fährt. Links lässt du Wasser ab. Am freigelegten Wartungssteg führt der Blick zum Schloss am Gitter der Pumpenwartin. Danach kommen die Kanalbestie und der Kriecher dicht über dem Steg auf dich zu. Sobald das Schloss offen und die erste Gruppe besiegt ist, bleiben dir gut 1,6 Sekunden zum Nachladen. Rechts flutest du die Pumpstation und verteidigst den Wachmann. Achte nach der ersten Gruppe auf die Schaumringe hinter ihm. Die Sprungbestie taucht seitlich versetzt auf. Ohne Schuss bleibt nach neun Sekunden der Weg zur Wache offen. Die Wahl gilt auch bei einer Wiederholung des Rettungsraums.

Pro Durchlauf ist hier eine Person erreichbar. Gelingt die Rettung, geht es durch den Schmugglerkanal, sonst durchs Abflussrohr. Der spätere Schalter am Fluttor zählt separat. Er führt zur Messstation mit Akte 04 oder bei Zeitablauf ins Faulbecken. Beide Wasserstände erlauben alle drei Enden.

<details>
<summary>Die drei Schlussvarianten</summary>

- **Nachschlag** bei weniger als drei Rettungen.
- **Schichtende** ab drei Rettungen, solange die Bedingungen für das beste Ende fehlen.
- **Neue Speisekarte** ab fünf Rettungen, sechs ausgelösten Schaltern und allen sechs Akten.

Die Kapitelauswahl startet einen neuen Einsatz ohne rückwirkenden Fortschritt. Alle Schlussvarianten enthalten den Pizzadialog.

</details>

## Bossakten

| Fall | Angriffsverhalten und Gegenmittel |
| --- | --- |
| K–01 | Erst die Pfanne treffen, dann die Gesichtsmaske absprengen und schliesslich auf das Gasventil zielen. Geworfene Pfannen und Messer abschiessen. |
| M–17 | Die gelben Steuerungen links, rechts und zuletzt auf beiden Seiten zerstören. Das Band und die Pressen halten an, der Fleischwolf wird angreifbar. |
| E–38 | Durch Treffer auf die Heizstäbe schmilzt der Eispanzer. Die Anlage friert beim nächsten Angriff wieder zu. |
| R–04 | Wellen verraten die Auftauchstelle. Die Ratte taucht zwischen ihren Angriffen unter und ruft in der zweiten Phase Verstärkung. |
| P–09 | Auf die offene Stelle zwischen rotierenden Platten zielen. Frühe Kerntreffer können die Salve unterbrechen. |
| Ω–00 | Die Bodenlauerer abwehren, das Auge treffen, die Greifklaue absprengen und im offenen Schlund den Reaktorkern treffen. Mit dem Einsturz wechselt der Blickwinkel. Anschliessend den Weg zum Hubschrauber freikämpfen. |

## Gegner und Bewegung

Die 26 bisherigen Kürzel und die sechs Fallnummern bleiben die Schlüssel der Archivkarten. Von den 157 regulären Gegnern in den 49 Raumdefinitionen sind 94 menschliche Infizierte oder ehemals menschliche Mutanten (59,9 %). Gezählt sind die einzelnen Auftritte in allen Wegvarianten. Die abweichende Besetzung des Wartungsstegs, Bossverstärkungen und Zivilpersonen sind separat. Der Anteil variiert je gewähltem Weg.

| ID | Silhouette und Verhalten | Ziel |
| --- | --- | --- |
| `shift` | Helm, Overall, hängende Schulter und ein kürzerer Schritt | Kopf |
| `cook` | Breite Schultern, Schürze, Messer und Wurfbewegung | Kopf |
| `runner` | Freiliegende Rippen, asymmetrische Beine und ein später Sprint | Kopf |
| `crawl` | Zieht die Beine unter der Maschine hervor und stützt sich auf den Unterarmen ab | Rücken |
| `armor` | Sicherheitshelm, Metallschild und offene Stelle neben dem Schild | Kern |
| `butcher` | Mundschutz, schweres Werkzeug und weit ausgeholter Hieb | Kopf |
| `leap` | Kräftige Hinterbeine, einzelner Sprungsatz und aufklappender Kiefer | Maul |
| `spider` | Acht einzeln angelenkte Beine, Deckenlauf und Drehung im Fall | Rücken |
| `rat` | Zerrupptes Fell, Nagezähne und nachschwingender Schwanz | Kopf |
| `fly` | Flughaut mit Fingerstreben und frei liegender Brust unter dem Kiefer | Kern |
| `bun` | Vierbeiniger Brutkriecher mit Rückenstacheln und äusseren Fangzähnen | Maul |
| `vendor` | Druckbehälter, Schlauch und drei Düsen am verwachsenen Unterarm | Kern |
| `bot` | Fahrgestell, Räder und gegeneinander versetzte Schneidwerkzeuge | Kern |
| `guard` | Geschichtete Brustplatten, Armschienen und mechanischer Arm | Kern |
| `cashier` | Zerrissene Arbeitskleidung, schiefe Haltung und abrupter Richtungswechsel | Kopf |
| `lobster` | Seitwärtsschritte und zwei unterschiedlich grosse bewegliche Greifer | Kopf |
| `grinder` | Eine Hand ist mit dem Trennschleifer verwachsen. Der Körper folgt dem Gewicht des Werkzeugs. | Kern |
| `hook` | Abseilen, pendelnde Kettenglieder und zwei Fleischerhaken | Kopf |
| `shard` | Überstehende Knochenplatten und eine Salve aus Splittern | Rücken |
| `snow` | Steifer Gang, vereiste Glieder und ein brechender Eispanzer | Kern |
| `eel` | Vierzehn seitlich versetzte Segmente und Barteln | Kopf |
| `squid` | Acht Gelenkarme, Gesichtstentakel und zwei Geschosse | Kern |
| `sentry` | Beschädigtes Metallgehäuse, Rotoren, Optik und kreisender Anflug | Kern |
| `vial` | Glaskammern, Schläuche, Tankausbruch und Sprühangriff | Kern |
| `mimic` | Hockt gefaltet am Boden und öffnet den knöchernen Fächer beim Aufrichten | Maul |
| `moth` | Breite, ausgefranste Tragflächen und ein steiler Sturzflug | Kopf |

[anatomy.js](anatomy.js) erzeugt die Querschnitte, Gliedmassen, Köpfe, Werkzeuge und Membranen als lokale Three.js-Geometrien. Die Körper teilen unveränderliche Geometrie und Materialien. Die Gelenke und ablösbaren Ausrüstungsteile gehören jeweils einem Gegner. UV-Koordinaten, Vertexfarben, modellierte Augenhöhlen und Wangen, Kiefer, einzelne Zähne, Finger und Nähte sorgen für Details in Nahaufnahme. Für die Figuren im Eis und hinter Glas fasst `setSpecimen` die Teile einer gehaltenen Pose pro Material zusammen. Diese Figuren haben keine Trefferzonen.

[motion.js](motion.js) steuert Ruhe, Eintritt, Aufrichten, Fortbewegung, Ausholen, Attacke, Erholung, Treffer, Taumeln, Sturz und Tod. Schrittlänge, Vorlage, Asymmetrie, Armweg, Kopfneigung, Vorlauf und Fallrichtung stehen in `House.profiles`. Die zurückgelegte Strecke treibt den Schritt an. Ein Zweigelenkverfahren berechnet die Beugung am Knie und richtet die Sohle aus. `floor` prüft die transformierten Stützpunkte. Für Kriecher und Stürze zählt der gesamte Körper. Beim Schachtjäger wechselt die Bezugsebene von der Decke zum Boden.

Die Trefferzonen in `userData.zone` steuern Schaden und Pose. Ein Kopftreffer schlägt den Kopf zurück, eine getroffene Schulter verdreht den Brustkorb, ein Beintreffer stoppt den Schritt und der Rumpf weicht zurück. Schwere Treffer nehmen den Gegner aus dem Gleichgewicht. Metall, Knochen, Eis, Glas, Staub, Stoff und Gewebe haben unterschiedliche Partikel. Das Spiel begrenzt aktive Fragmente und Trefferstellen pro Raum. Beim Tod kippt die Gelenkhierarchie um. Fluggegner verlieren Höhe, die Maschinenanlage knickt ein, Eis bricht ab und die Kanalbestie versinkt.

## Schauplätze, Kamera und Ton

| Kapitel | Räume | Inszenierung |
| --- | ---: | --- |
| Die letzte Bestellung | 8 | Regen auf Asphalt, Lieferwagen mit beschädigten Scheiben, verlassene Sitznischen, Küche und Stromausfälle |
| Die Fabrik | 8 | Rollen, Werkzeugwände, Arbeitsstege, Hochdruckleitungen, hängende Ketten und bewegte Pressen |
| Tiefkühlware | 8 | Leitungsbündel, Proben, vereiste Körper, blaue Signale, Kühlnebel und Heizelemente |
| Die Kanalisation | 8 | Gemauerte Bögen, Gitter, Pegel, Rohrauslässe, bewegtes Wasser und ein beschädigter Steg |
| Projekt Katzenminze | 8 | Kontrollfenster, Quarantäne, Glasbehälter, OP-Licht, Liegen und Probenregale |
| Die letzte Dose | 9 | Gerissene Stützen, Schläuche aus Gewebe, Reaktorringe, Feuer, Trägersturz und Landeplatz mit Helikopter |

[locations.js](locations.js) verknüpft jedes Raumkürzel mit zwei charakteristischen Einrichtungen. `House.origin` wählt anhand von Gegner, Schauplatz, Position und Wassertiefe den Einstieg. Die Gitter und Türen aller geplanten Wellen sind bereits während der Anfahrt sichtbar. [scenery.js](scenery.js) öffnet oder zerlegt sie bei `fx.appear`. Weitere Auftritte führen über Geländer, durch Fenster, aus dem Wasser, aus Eis und Tanks, am Kettenzug oder von oben in den Raum.

Lokale Lampen, Nebel, Niederschlag, Funken und Dampf reagieren auf die Szene. Zu den weichen Kontaktschatten kommt der gerichtete Schatten der beweglichen Körper auf Böden und Wänden. Die Röhrenansicht ist optional.

[director.js](director.js) führt die Kamera entlang von Kurven für Position und Blick. Sie zögert kurz vor einer Schwelle, folgt der Richtung des Auftritts und weicht beim Angriff zurück. Ein kräftiger Schwenk oder eine Verdeckung setzt die Sichtzeit zurück. Das erste freie Bild startet die Messung. `expose` prüft Bildausschnitt und Sichtlinie mit der normalen Trefferabfrage. Vor Schaden zählen mindestens 0,76 Sekunden für Nahkampf und 0,85 Sekunden für Geschosse. Die Anfahrt lässt frühe Schüsse zu und sperrt Schaden am Spieler. `intersect` berücksichtigt feste Hindernisse, bewegliche Abdeckungen, Sichtbarkeit und die CRT-Verzeichnung.

[bosses.js](bosses.js) verbindet die sechs Auftritte mit den drei Phasen pro Gegner. Ein gemeinsamer Zeitpunkt steuert das Ausholen, das Auslösen und das Ausschwingen einer Salve. Der Wechsel der Phase setzt die Angriffsuhr zurück. Beschädigte Ausrüstung, Bedienelemente, Heizung, Wellen, Schutzplatten und Reaktoreinsturz bestimmen, wann die Schwachstelle offenliegt. [finales.js](finales.js) richtet die Kamera über den Einschlag auf die zusammenbrechende Figur aus. Der Nachtkoch verliert sein Beil, der Fleischwolf wirft zwei Sägeblätter ab, der Eispanzer zersplittert, die Kanalbestie versinkt, der Prototyp verliert seine drei Platten und die Mutterkultur zieht sich unter Dampfstössen zusammen. `detach` in [creatures.js](creatures.js) gibt den abgetrennten Teilen eigene Flugbahnen und entfernt ihre Trefferzonen. Die Laserscanner vor den Labortüren fahren bei der Annäherung der Kamera hoch.

[sound.js](sound.js) legt tiefe, leicht gegeneinander verstimmte Synthesizer, doppelte Pulsschläge und metallische Schläge unter den Funk. Maschinen, entfernte Rufe und Hall variieren pro Kapitel. Schritte folgen Wegstrecke und Gewicht. Warnungen, Einschläge und Schritte haben eine Stereoposition. Die 116 Sprachclips und ihre Zuordnung in [voices.js](voices.js) und [intercom.js](intercom.js) blieben erhalten, auch die Dialogwitze über das Essen.

Der **Arcade-Sprecher** lässt sich in den Optionen unabhängig von den Funkstimmen abschalten. [announcer.js](announcer.js) enthält elf lokal erzeugte MP3-Clips mit der synthetischen deutschen Windows-Stimme Stefan. `call` und `announce` in [sound.js](sound.js) priorisieren Freischaltungen und Serien vor häufigen Kopftreffern. Funk hat Vorrang. Verspätete Ansagen verfallen, damit sie nicht in den nächsten Kampf hineinragen.

### Was beim Raumwechsel sichtbar bleibt

Nach dem letzten Treffer bleibt das Zeitfenster zum Einsammeln offen. Sobald die Kamera zum Ausgang fährt, senken Martin und Lara die Waffen. Kisten, Gasflaschen und die Rahmen der gegnerischen Zugänge bleiben an Ort und Stelle. Das grüne Licht zeigt den gewählten Durchgang. Die Lamellen fahren hinter den Türsturz, dann gleiten die inneren Flügel auseinander. In der Fabrik, in den Kanälen und im letzten Kapitel entriegelt zuerst das Rad. Der Schliessmechanismus hat eigene Geräusche für Riegel, Fahrt und Anschlag.

- `prepare` und `fixtures` in [director.js](director.js) bauen Zugänge, Gegenstände und wartende Personen in der Zielhalle auf. `stage` in [bosses.js](bosses.js) platziert den Boss in seiner Ausgangspose. [creatures.js](creatures.js) ordnet diese Modelle über `arrivals` der nächsten Halle zu. Durch das offene Tor sieht man bereits die später spielbaren Modelle. Schüsse, Rettungsfristen und Gegnerwellen beginnen erst am jeweiligen Einsatzpunkt.
- `depart` und `pointCamera` führen den Blick durch den gewählten Ausgang. Die Kurve läuft an den feststehenden Rahmen vorbei. Bei normalen Durchgängen bleibt die Kamera über die Schwelle in Bewegung. Die Option **Ruhige Kamera** bremst dort sanft ab. Der Blick folgt beim Aussteigen der Höhe des Stegs. Das Boot legt vor dem Schleusenring an. Vor der Flucht aufs Dach sinkt die Mutterkultur unter den Laufweg.
- `connect`, `passage`, `lightPass` und `build` in [factory.js](factory.js) verbinden die Hallen. Die nächste Halle steht um 20,5 Spielmeter versetzt hinter dem ausgewählten Tor. Lichtquellen, Schattenziel, Nebel und Himmel gehen während der Fahrt in den nächsten Raum über. Beim Übertritt wird dieselbe Halle zum neuen lokalen Ursprung. Erst dann werden die bisherige Halle und ihre verbliebenen Gegenstände freigegeben. Gemeinsame Texturen und Modelle bleiben verfügbar.
- [locations.js](locations.js) hält bei Abzweigungen beide Gänge frei. Auf der Reaktorebene drehen sich die Ringe über den Seitenbereichen. [scenery.js](scenery.js) animiert die Einzelteile an ihren festen Aufhängungen. Die Aufzugsplattform und die Handläufe bleiben nach der Fahrt am Boden sichtbar.

## Waffen und Bedienoberfläche

Beim Zielen folgen Griff und Lauf dem Fadenkreuz horizontal und vertikal. Die Hand schwingt bei einem schnellen Richtungswechsel kurz nach. Der erste Schuss nach dem Schwenk verwendet sofort die neue Zielposition. **Ruhige Kamera** nimmt das Nachschwingen und die Atembewegung heraus und reduziert Hochschlag und Lichtblitz. **Waffenansicht** blendet die Modelle auf Wunsch aus. Beim gemeinsamen Spiel haben Martin und Lara eigene Hände, Mündungen, Magazine und Ladebewegungen.

[armory.js](armory.js) baut die sieben 3D-Modelle samt Handschuhen und Unterarmen. Starre Teile eines Gelenks teilen sich Geometrie und Material. [weapons.js](weapons.js) richtet die Waffen mit einer eigenen Perspektivkamera aus. `pose` führt den Lauf zum Zielstrahl, `mechanisms` bewegt die Gelenke und `effects` setzt Licht, Rauch und ausgeworfene Hülsen. Die Hülsen bewegen sich nach dem Auswurf unabhängig von der Waffe. [factory.js](factory.js) zeichnet die Hände nach dem Raum und vor dem optionalen CRT-Effekt.

[cabinet.js](cabinet.js) ordnet den Abzug der Zeiger-ID oder der Kombination aus Gamepad-Index und Taste zu. Die Spielschleife verarbeitet das Loslassen vor dem Zeitschritt und neue Gamepad-Schüsse an dessen Ende. Ein Zeigerdruck wirkt sofort. Das nächste Intervall beginnt genau im Moment des Drucks.

In [director.js](director.js) trennt `fire` die verbleibende Sperre `delay` vom nächsten Termin `nextShot` einer gehaltenen Serie. `automatic` verarbeitet die fälligen Schüsse beider Personen nach Spielzeit. Bei höchstens 100 ms pro Bild und der schnellsten Waffe mit 76 ms Abstand sind das bis zu zwei Schüsse pro Person. `discharge` koppelt den Munitionsverbrauch an Hand, Ziel, Zeitpunkt, Hülsen und Ton. Ein Bossphasenwechsel stoppt ausstehende Treffer auf die alte Phase. `reload` und `intersect` steuern das Nachladen und die Trefferprüfung.

Der Hülsenauswurf der Schrotflinte folgt dem Vorderschaft nach 40 % der Repetierzeit. Das entspricht 233,2 ms bei der Standardwaffe und 276,8 ms bei **Engpass**. Im Koop wirkt der Rückstoss auf die eigene Waffe. Während Funksprüchen und Ansagen senkt [sound.js](sound.js) den Pegel der Waffen. Liegen die Tonaufrufe derselben Person weniger als 16 ms auseinander, erklingt der zweite um 24 ms versetzt.

Die Animation folgt den Zeitwerten aus [casebook.js](casebook.js) und der gewählten Variante in [arcade.js](arcade.js). Eine Leuchtspur verbindet die beim Schuss projizierte Mündung mit der gespeicherten Zielposition. Ein Schwenk während der kurzen Leuchtdauer verschiebt die Spur nicht. Der Wechsel an einer gelben Kiste bricht die alte Mechanik ab. Auf dem Weg durch den nächsten Durchgang bleibt die Waffe tief im Bild. Vor der Bossakte senkt sie sich ganz ab. Vor dem ersten möglichen Schuss richtet sie sich wieder am Fadenkreuz aus.

| Waffe | Patronen | Bewegung |
| --- | ---: | --- |
| Dienstpistole | 8 | Kurzer Hochschlag, Schlittenrücklauf, offener Verschluss bei leerem Magazin und Magazinwechsel mit der freien Hand |
| Doppelpistolen | 16 | Links und rechts abwechselnd feuern, eigene Schlitten und zeitversetzter Magazinwechsel |
| Schrotflinte | 5 | Starker Rückstoss, bewegter Vorderschaft mit Stützhand, Hülsenauswurf und einzelne Patronen beim Nachladen |
| Maschinenpistole | 28 | Kurze Impulse, Verschlussgriff, fliegende Messinghülsen und langes Stangenmagazin |
| Schwerer Revolver | 6 | Hochschlag, Hahn, Trommeldrehung und ausschwenkende Trommel für sechs Patronen |
| Energiestrahler | 20 | Pulsierende Spulen, blaue Entladung, auseinanderfahrende Schienen und Zellentausch |
| Teds Dosenöffner | 9 | Schwerer Verschluss, Dreifachsalve, sichtbares Zahnrad und drei Läufe, die nach dem Blitz weiterdrehen |

[index.html](index.html), [cabinet.css](cabinet.css) und [cabinet.js](cabinet.js) tragen die Automatenoberfläche. `logo` zeichnet den verwitterten Schriftzug. `weather` setzt die verregnete Fabrik in Bewegung. `best` zeigt den passenden Rekord und die Credits. `box` baut Kapitelwahl, Akten, Arsenal, Optionen, Pause, Rangliste, Ergebnis und Continue auf. `arsenal` verwendet über `preview` die gleichen Modelle wie das Spiel. `action`, `pointer`, `gamepads`, `sync`, `frame` und `draw` verbinden Eingabe, Anzeigen und Spielschleife. Die Wartezeit auf dem Titelbild startet die Vorführung.

`hud`, `chain`, `hitCards`, `results`, `reticle`, `threat`, `dossier`, `bossHud` und `subtitle` in [display.js](display.js) teilen Farben und Schrift der Menüs. Herzsymbole, Patronen und Spielerkürzel bleiben getrennt. Runde und eckige Zielmarken unterscheiden die Personen auch ohne Farbe. Im Hochformat rücken die Bossinformationen zwischen die sicheren Ränder. Auf Touchgeräten bleiben Impuls und Nachladen über eigene Tasten erreichbar. Archiv und Bossakte verwenden orthografische Aufnahmen der tatsächlichen 3D-Modelle über `photo` und `portrait`.

## Weitere Einstiegspunkte

- [casebook.js](casebook.js) enthält `guns`, `species`, `chapters`, `route`, `boss` und `endings`. In `wave` trennt ein Schrägstrich zwei Gruppen.
- [arcade.js](arcade.js) enthält die sieben Varianten in `House.mods`. `strike` wertet den Schuss einmal aus. `credit` führt die Punkte pro Kategorie. `grade` berechnet pro Kapitel die Differenz zum Start und `count` spielt den Ton zur Abrechnung ab.
- [finales.js](finales.js) steuert den letzten Treffer über `last`, `track`, `speed` und `fall`. `begin`, `camera` und `breakdown` steuern die sechs Bosssequenzen.
- [director.js](director.js) verknüpft `railFor`, `loadRoom`, `depart`, `pointCamera`, `entryFor`, `spawn`, `nextWave`, `enemy`, `resolve`, `checkpoint`, `revive`, `nextAttract` und `report`.
- [creatures.js](creatures.js) verwaltet `make`, `pose`, `react`, `floor`, `impact`, `particles`, `remove` und `clear`. [anatomy.js](anatomy.js) enthält `biped`, `beast`, `wings`, `parasite`, `machine`, `colony` und `bossParts`.
- [bosses.js](bosses.js) führt `create`, `reveal`, `setPhase`, `bossCycle`, `bossAI`, `device` und `hitBoss` aus. Phasengrenzen lassen sich auch mit einer ganzen Schrotladung nicht überspringen.
- [local-face.js](local-face.js) enthält die lokale Kopie von `assets/cast/ted.webp` für Three.js beim Dateistart. Über HTTP wird das gemeinsame Bild direkt geladen.
- Der [Katalogeintrag](../index.html#spiele) behält `data-game="house-of-the-ted"`, Kategorie und Spieladresse bei.

## Stand und Herkunft

Der Remaster basiert auf `origin/main` mit dem Stand `5de3bbc9f57d67e26698f03d199b53dc7e38dbb2`. Die Überarbeitung der Raumwechsel baut auf dem anschliessenden Stand `de30eac` von `origin/main` auf. Die japanischen Lichtpistolenautomaten der Jahre 1996 bis 2004 dienten als gestalterische Referenz. Das Spiel hat eigene Karten, Gegner, Anzeigen, Musik und Kamerafahrten und bezieht zur Laufzeit keine externen Dateien.

- Der Renderer stammt aus `assets/cast/three.min.js`. Die Porträts zeigen die vier vorhandenen Figuren. `last-boarding/general.js` animiert General Ted über `createGeneralTed`.
- `last-boarding/foley.js` liefert Schüsse und Mechanik über `boardingFoley`. Der Rauch verwendet `boardingResidue.smoke` aus `last-boarding/effects96.js`. Umgebungsgeräusche nutzen `assets/audio/scene.js`, `clips.js` und die [dortigen Quellenangaben](../assets/audio/CREDITS.txt).
- Die Dialoge verwenden die lokalen Windows-Stimmen Stefan, Hedda, Katja und Karsten. Das sind synthetische Stimmen. Die Schlüssel in `House.voices` sind die vollständigen Funkzeilen inklusive Sprecherkennung. Jede Zeile enthält die Abspieldauer und die MP3-Daten. Die Schriftarten Barlow Condensed, Jersey 10 und DM Sans liegen mit ihren Lizenzen in `assets/fonts/`.
- Das integrierte Imagegen-Werkzeug lieferte das [Titelmotiv](factory.webp), die überarbeitete Illustration für das [Cover in 1600 × 900](../assets/thumbnails/house-of-the-ted.webp) und die [Katalogfassung in 720 × 405](../assets/thumbnails/720/house-of-the-ted.webp). Für das alte Titelbild des Katalogs dienten die drei Originalporträts als Grundlage. Auf dem aktuellen Motiv ersetzt ein Infizierter den alten Automaten.
- Zwei neue Texturbögen liefern 16 Materialflächen sowie vier Gesichter erwachsener Infizierter. [surfaces.js](surfaces.js) enthält die mit Sharp getrennten und als WebP eingebetteten Felder zu 256 × 256 Pixeln. [Bildanweisungen und Verarbeitung](art-prompts.txt) nennen die ursprüngliche Fassung vom 17. Dezember und die Änderungen vom 18. Dezember getrennt. Modellierung, Gelenke, Bewegungen, Waffen, Logo und Anzeigen entstehen im Code.

## Prüfung am 20.12.2026

Die [Logiktests](../tests/house-of-the-ted.test.cjs) laufen mit Node.js und dem echten Director ohne Rendering. Der [Browsertest](../tests/house-of-the-ted.browser.py) lädt die zusätzlichen Prüfungen für [Waffen und Ton](../tests/house-of-the-ted-weapons.js) sowie [Rettungen und Sichtlinien](../tests/house-of-the-ted-rescues.js) über Playwright.

```powershell
node --test tests/house-of-the-ted.test.cjs
python -X utf8 tests/house-of-the-ted.browser.py
```

Die Tabelle zeigt die Spielzeit vom ersten Schuss bis zum Bild mit Schuss 28 der Standard-MP. Die Ausgangsmessung stammt aus `director.js` mit dem Git-Blob `7572abe1ff4d`. Der Sollzeitpunkt liegt bei 27 × 76 ms = 2,052 s.

| Simulation | Vorher | Jetzt | Abstand zum Soll |
| --- | ---: | ---: | ---: |
| 30 Hz | 2,7000 s | 2,0667 s | +14,7 ms |
| 60 Hz | 2,2500 s | 2,0667 s | +14,7 ms |
| 90 Hz | 2,1000 s | 2,0556 s | +3,6 ms |
| 120 Hz | 2,2500 s | 2,0583 s | +6,3 ms |
| 144 Hz | 2,0625 s | 2,0556 s | +3,6 ms |
| 8 / 17 / 33 / 100 ms im Wechsel | 4,2660 s | 2,0540 s | +2,0 ms |

Bei denselben wechselnden Schritten brauchte **Langschicht** für 40 Schüsse vorher 6,162 s und jetzt 3,002 s bei einem Soll von 2,964 s. Die zwölf Schüsse der **Zwillinge** dauerten vorher 1,738 s und jetzt 1,164 s bei einem Soll von 1,155 s.

**Bestanden** in Node.js 24.15.0 und Chrome 159.0.8154.108 auf Windows mit isolierten Browserprofilen, unter anderem bei 1120 × 630, 390 × 844 und 844 × 390.

- Alle 13 Logiktests einschliesslich der Einzelzeitpunkte, Magazine und Tonereignisse für sieben Standardwaffen und sieben Varianten. Bei Einzelschuss setzt der Test jeweils einen neuen Druck zum Sollzeitpunkt. Eine eigene Prüfung hält den Abzug nach dem ersten Schuss gedrückt.
- Die beiden Touch-Serien in Chrome ergaben je sieben Schüsse in 0,5 s mit gleichem Ziel und einem verbrauchten Impuls. Loslassen, Abbruch, Verlust der Zeigererfassung, Verlassen der Fläche, Nachladen, Pause und Fokuswechsel stoppten das Feuer. Zwei simulierte Pads mit den Indizes 2 und 5 prüften Abziehen, Neuzuordnung, gleichzeitige Mausbedienung und Continue.
- Beim Wechsel der Waffe oder der Bossphase blieb die Folgekugel aus dem alten Zeitfenster gesperrt. Streutreffer verschonten die Zivilperson. Ein gezielter, nicht tödlicher Kopftreffer unterbrach Hieb und Messerwurf lange genug zum Nachladen.
- Alle sechs Kapitel, 49 Schauplätze, 58 Durchfahrten, 18 Bossphasen, Koop-Boss-Rush und alle drei Enden bei beiden Wasserständen. Beide Rettungen gelangen solo und zu zweit auch nach einem Continue. Die Sichtprüfung lief mit und ohne ein vorübergehendes Hindernis im Trefferstrahl. Arsenal, Optionen, Archiv und Highscores blieben unter den vier bisherigen Schlüsseln lesbar.
- Die Audioprüfung renderte alle sieben Waffen einzeln und zu zweit in Stereo mit 48 kHz. Bei zwei gleichzeitig geleerten MP-Magazinen in 100-ms-Schritten wurden 56 direkte Schussklänge und 56 Raumantworten erzeugt. Der höchste absolute Abtastwert betrug 0,6956 ohne und 0,8344 mit Funk bei einem digitalen Vollpegel von 1. Der seitliche Signalanteil sank während des Funks auf 51 % der Vergleichsmessung.

**Nicht geprüft** sind physische Touchgeräte und Controller, das subjektive Abhören über Kopfhörer oder Lautsprecher sowie die Verständlichkeit des Funks im Raum. Chrome emulierte die Eingaben. Die Pegelmessungen stammen aus `OfflineAudioContext`.

## Prüfung am 18.12.2026

Der [Browsertest](../tests/house-of-the-ted.browser.py) benötigt Python, Playwright und lokal installiertes Chrome. Im Stammverzeichnis des Repositorys ausführen. Die Umgebungsvariable ist optional und aktiviert die Bildausgabe.

```powershell
$env:HOUSE_SHOTS = Join-Path $env:TEMP 'house-of-the-ted-bilder'
python -X utf8 tests/house-of-the-ted.browser.py
```

Der lokale HTTP-Testserver bündelt weitere Anfragen über dieselbe Verbindung und lässt bis zu 64 Verbindungsanfragen in der Warteschlange zu. Schliesst Chrome eine unbenutzte Verbindung, beendet der Server das Warten auf die nächste Anfrage. Fehlende Skripte werden mit ihrer URL gemeldet. Nur `?test` legt `window.cabinet` und `inspectRoom` offen. `remaster` isoliert nacheinander jeden Gegner in einem vorgesehenen Raum. `weapon_checks` prüft Griff, Mündung und bewegliche Teile nach Mausbewegung, Schuss, Rückkehr und Nachladen. Die Schussprüfung projiziert die Geometrie und ruft die echte Trefferabfrage auf. `arcade_checks` prüft Kopftreffer, Combo, Finisher, Geheimfächer, Sprecher und Varianten in einem eigenen Browserprofil. `passage_checks` durchfährt jede Raumverbindung und vergleicht Geometrie, Türstellung und Kameraposition vor und nach dem Wechsel. `pilot` spielt die Wege separat mit den regulären Schuss- und Nachladefunktionen. Die reproduzierbaren Durchläufe verwenden Zeitschritte bis 50 ms. Am Schluss läuft die unveränderte Animationsschleife in einem eigenen Browserfenster.

**Bestanden in Chrome 159.0.8154.108**

- 26 Bewegungsprofile, 2’491 Messzeitpunkte während der Bewegungen, 1’594 Kontaktmessungen und 26 über den Trefferstrahl erreichbare Schwachstellen. Die Kontakttoleranz liegt bei 0,035 Spielmetern. Einzelprüfungen für Kopf, Schulter, Rumpf, Bein, Sturz, Entfernen, zwei Pistolenschlitten, Hülsenauswurf und Schadenssperre beim Schwenk.
- Drei vollständige Storywege mit je 37 Halten, zusammen alle 49 Schauplätze, alle drei Enden und zusätzliche Prüfungen beider Wasserstände für jedes Ende. Sechs erfolgreiche Rettungen, sechs Wegführer, sechs Akten und sechs Schalter auf dem Rettungsweg. Der Ausweichweg gelingt mit der Dienstpistole.
- 58 Durchfahrten über gerade, linke und rechte Ausgänge einschliesslich der beiden Wasserstände. Der Test prüft die direkte Sicht vor der Kamera, die Bewegung der Türflügel, die festen Rahmen, liegen gebliebene Gegenstände, den Pausenzustand und die Identität der nächsten Halle samt Ausstattung. Die kleinsten gemessenen Abstände betrugen 0,600 Spielmeter zu den Begrenzungsboxen und 0,624 zu den Eintrittsrahmen. Beim Wechsel des Ursprungs lag der grösste Positionsunterschied zwischen zwei Messbildern bei 0,015 Spielmetern. Dazu kamen zwei Hochformatfahrten zur Pumpstation und zum Wartungssteg, einmal mit und einmal ohne **Ruhige Kamera**.
- Sechs Bossauftritte, synchronisierte Angriffssignale, Zusammenbrüche und alle 18 Phasen. Pfannenschutz, Geschosse, Bandstopp, erneutes Einfrieren, Untertauchen, Plattenwechsel und Öffnung des Schlunds sind zusätzlich einzeln geprüft.
- Alle sieben Waffen mit beiden Zielachsen, Hochschlag und Rückkehr, festem Ursprung der Schussspur, getrennten Schlitten und vier Pistolen im Koop. Ein echter Mausklick direkt nach dem Schwenk trifft den Körper. Das Nachladen schliesst bei jedem Modell mit der richtigen Kapazität ab.
- Einzelschuss mit 490 Punkten, zehnter Treffer mit 1’010 Punkten, getrennte Kopfboni im Koop, eine Wertung pro Schrotladung, Abbruch bei Fehlschuss, ausstehende Welle ohne Finisher, Zeitlupe mit laufender Ladezeit und eingefrorene Pause. Alle elf Sprecherclips wurden dekodiert und auf ein hörbares Signal geprüft. Der Test erfasst den Wiedergabestart des Kopftreffers im Browser und prüft, dass das Abschalten des Sprechers eine weitere Ansage unterbindet.
- 42 reguläre Schauplätze mit 43 geprüften Gerätepositionen einschliesslich beider Ausführungen der Pumpstation. Neun erreichbare Fundorte für die sechs Marken. Der Rettungsweg erreichte alle sechs. Die sieben Varianten wurden im Menü ausgerüstet, nach dem Neuladen abgefeuert und nachgeladen. Auch die Rückkehr zur Standardwaffe blieb gespeichert.
- Die fünf Punktkategorien ergeben exakt die Kapitelsumme. Die sechs Kapitel ergeben auf allen drei Wegen exakt den Gesamtstand. Auf dem Weg ohne Rettungen hatte Kapitel 6 den Rang A, der Lauf 309’910 Punkte und den Gesamtrang S. Der Test liest S direkt aus dem gezeichneten Abspann, dem Bericht und dem gespeicherten Eintrag. Beim sechsten Boss blieb die Bewertung bis nach der Flucht offen. Das Überspringen einer Abrechnung vergab keine weiteren Punkte.
- 32 Archivkarten, zwei Werksdurchsagen und alle 116 dekodierten Funkclips. Boss-Rush auf Albtraum zu zweit, eigene Wertung, später Beitritt, zwei simulierte Gamepads, getrennte Schüsse und Nachladen, Wiederholung, Countdown und zehn Wiederholungen in der Kampagne.
- Katalogeinstieg, lokaler HTTP-Server mit und ohne `/spasswebsite/`, direkter Dateistart, keine externen Anfragen beim geprüften Unterpfadstart, bisherige Optionen, ältere Highscores und Freischaltungen für `bun` und `Ω–00`. Maus, Touch, Drehung, CRT-Bild, Pause und Vorführung.
- Die Sichtprüfung umfasste vorab acht Aufnahmen der bisherigen Fassung. Der neue Lauf schrieb 421 Einzelbilder. Darunter sind 32 Modellporträts, 49 Raumansichten, sechs Bewegungsstufen je regulärem Gegner, sechs Stationen je Boss, je sechs Bilder zu vier Trefferzonen, 26 Waffenbilder, 15 Aufnahmen zu Menüs, Spiel und Geräten sowie 45 zusätzliche Bilder zu Combo, Trefferbonus, Finisher, Bossstürzen, Abrechnung, Werksmarken, Arsenal und den beiden Rangarten. Hinzu kommen sechs Bildfolgen mit je sechs Stationen zwischen den Räumen und zwei Hochformatbilder der Schleuse. Die Dateien stehen in `HOUSE_SHOTS`.
- Im direkten Filmvergleich ab `de30eac` waren zuvor das Verschwinden der Waffenkiste auf dem Parkplatz, seitlich wandernde Rahmen, ein Beleuchtungssprung und die Fahrt durch die besiegte Mutterkultur sichtbar. In der neuen Fassung blieben die Rahmen stehen und die Sicht zum Dach wurde frei. Die zusätzliche Kontrolle im Hochformat führte zu einem früheren Anlegen des Boots.
- Die Sichtkontrolle des Arcade-Updates führte zu mehr Abstand zwischen Bonuszahl und Kopftreffer, einem eigenen Platz für den Gamepad-Hinweis und einer sichtbaren Arsenalvorschau in beiden Ausrichtungen. Die Aufnahmen nach der Drehung warten auf die tatsächliche Grössenänderung der Zeichenfläche. Der bestehende Türtest deckte einen Scanner auf Augenhöhe beim Übergang zur Isolation auf. Seit dem Hochfahren des Scanners blieb der Eintritt frei.
- Die Bildkontrolle der Waffen führte zur sichtbaren Magazinübergabe, zur festen Schussposition am Laufbündel und zur Platzierung der Funksprüche zwischen den Punkteständen im breiten Bild. Bei Bossen und laufenden Rettungen bleibt der Platz für den Status reserviert.
- Die Bildkontrolle führte unter anderem zur Freilegung des Brustziels beim Flügelparasiten, zur Korrektur der Kanalabzweigung, zu unterschiedlichen Durchgängen, detaillierteren Körpern in Eis und Tanks und zur Trennung von Bossbalken und Pausentaste. Die fest verbauten Bosse brechen jetzt an ihren Gelenken zusammen. Der Test kontrolliert die Bodenlage der Maschine und der Mutterkultur sowie die Tauchtiefe der Kanalbestie. Die Kapitelwertung wartet das Ende der Sturzbewegung ab.

**Messgrenzen**

Die Kameraabstände beziehen sich auf Stichproben an den im Test erfassten Begrenzungsboxen. Beim Rettungsweg lag der kleinste Abstand bei 0,60 Spielmetern. Die Mobilmessung ergab 150 Bilder in 2,506 Sekunden (59,9 Bilder pro Sekunde) bei 382 × 827 Renderpixeln. Gezählt werden vollständig gezeichnete Spielbilder in `cabinet.js`. Der letzte erfasste Frame hatte 413 Zeichenaufrufe über alle Renderdurchgänge. Touch, Hoch- und Querformat sowie Gamepads wurden im Desktop-Browser emuliert. Physische Geräte, weitere Browser und eine Veröffentlichung auf GitHub Pages wurden nicht geprüft.
