# SWISSMAN · 09 Réduit · Abnahme vom 22. Dezember 2026

Festung Sonnrain am Gotthard, Tag II, 09.00 Uhr. Im isolierten Stand führen beide Abstiege und beide Maschinenwege bis zur Schaltwarte. Eine Aufnahme in Regie, Schnittplatz oder Filmarchiv genügt. Lastenlift und Abluft erreichen das gemeinsame Bergportal. Die acht Normal-Läufe A–H endeten regulär mit dem Anschluss an Weisser Tod.

[Halle](previews/reduit-09/nachher-start.jpg) · [Kantine](previews/reduit-09/nachher-kantine.jpg) · [Maschinenhalle](previews/reduit-09/nachher-montage.jpg) · [Archiv](previews/reduit-09/nachher-koffer.jpg) · [Bergportal](previews/reduit-09/nachher-portal.jpg)

## Integration nach Adlerauge · 22. Dezember 2026

Der nachträgliche Veröffentlichungsauftrag baut auf `852cec775aa6880e50c5c3458ae70552b71137bd` aus PR #27 auf. Der Branch `codex/swissman-reduit-live-2212` übernimmt den separat abgenommenen Réduit-Stand `747a60d`. Die beiden zuvor offenen Integrationsprüfungen sind damit lokal abgeschlossen.

- `node fehldruck/tests/swiss-folge.mjs` führte die Kampagne mit dem geretteten Zug von der Teufelsbrücke durch Adlerauge und Réduit bis zum Anschluss an Weisser Tod. Die Übergänge waren intern `swiss07 → swiss13 → swiss08 → swiss09` und sichtbar 07 → 08 → 09 → 10. Adlerauge dauerte im Eingabelauf 279,62 s, Réduit 244,02 s.
- Die vier alten Spielstände bestanden `reduit-stand.mjs` erneut. Mit dem alten Hallenstand aus `cb77710` und der alten Freigabe 8 zeigte ein frisches Chromium-Profil im tatsächlichen Menü «Fortsetzen / 09 Réduit · Fahrzeughalle». Der Klick öffnete `swiss08`, Abschnitt 1, mit 44 registrierten Posten. 09 war freigeschaltet, 10 blieb gesperrt. Auch `swiss-adlerauge-speicher.mjs` bestand.
- Ein unabhängiger Vergleich gegen die JS-Dateien aus PR #27 prüfte die acht sichtbaren Kapitel 01 bis 08, einschliesslich der internen 13. Erzeugte Kartendaten, Startzustände, Spielereignisse, Zielhinweise und Zustand nach 720 gleichen Simulationstakten je Kapitel waren identisch. Die Probe nutzte für beide Versionen denselben reproduzierbaren Zufallsstart. Sie erfasst weder jede Eingabefolge noch jeden Blickwinkel.
- Die Übernahme erhielt in `swiss-plan.js` die Luzerner und die Adlerauge-Importe. In `swiss-einsatz.js` bleiben `richtung(s,m)` und beide Auftragszweige für Adlerauge wirksam. Nur die interne 8 erhält die lokale Réduit-Führung. Gegenüber dem bereits geprüften Patch änderte sich im Spielcode einzig die Einbindung dieser Zielwahl. Bei der aktuellen Aufteilung der Kulisse steht `festung` hinter `seeufer`. Die Arbeiten der vorigen Kapitel bleiben erhalten.
- Auf dem kombinierten Stand bestanden beide Réduit-Wege auf allen drei Stufen, Welt, Sicht, Fundorte und Beute sowie die lokalen Tests für Schwellen, Halle, Gegenstände, Film, Lift, Sprünge und Ton. Der Bildprüfer wählt Réduit über den Namen und prüft den Rang. Seine Vorher-Serie lädt auch die auf dem Ausgangsstand verwendeten Menümodule aus Git. Der Menüstart beider Serien wurde mit `BILDER=fahrt` geprüft. Die 61 Abnahmebilder unten dokumentieren weiterhin den ursprünglichen Vergleich.

## Ursprünglicher Prüfstand und Abgrenzung

- Repository `werislav1996/spasswebsite`, Basis `cb77710a01386aa3c1e36181f097d101f5c81c5d` von `origin/main` nach PR #22. Der Referenzstand von PR #21 `f2ab73764d7ad19960dda040fabae4bbe2a9fa9b` sowie Zürich und Kloten sind enthalten. Die Zuordnung wurde auf der neueren Basis erneut geprüft.
- Branch `codex/swissman-level-09-reduit` im separaten Worktree `%TEMP%\spasswebsite-reduit-09`. Der gemeinsame Checkout stand beim Anlegen auf `main` bei `eae0a05` mit fremden Änderungen. Er blieb unberührt. Der neue Worktree war vor Beginn sauber. Keine Übernahme aus anderen Arbeitsläufen, kein Merge, Rebase, Push oder Deployment.
- Lokaler Server auf Port 8225, kurzlebige Chromium-Profile ohne vorhandene Benutzerdaten, eigene Speicherschnittstelle pro Referenzstand. Prüfausgaben unter `%TEMP%`. Die vorhandenen Prüfer wurden auf Schreibzugriffe geprüft. Keine gemeinsamen Bilderlisten oder Kampagnentests geändert.
- Vor dem Umbau vom Repository-Stamm ausgeführt und die Treffer mit dem erzeugten Plan abgeglichen.

```sh
git status --short
git branch --show-current
git rev-parse HEAD
git worktree list
git grep -n -E 'swiss08|swiss13|Réduit|Weisser Tod|Adlerauge' -- fehldruck/swiss-atlas.js
git grep -n -E 'case 8:|Prüfstand|Archivschwelle|Lift oben' -- fehldruck/swiss-plan.js
python fehldruck/serve.py --port 8225
```

Der Atlas der Basis nennt bei Zeile 1829 `swiss08` und bei 1831 Réduit. Weisser Tod folgt bei 2045. `swiss-plan.js` beginnt diesen Entwurf bei Zeile 334 in `case 8`. Start Fahrzeughalle −287 / −140 / 10, Blick entlang +x. Rechts liegt +z, dort liegt die Werkstatt. Ziel Bergportal 237 / 27 / 12. Alle Ortsangaben in diesem Bericht folgen **x / z / Bodenhöhe y**. Die Prüfungen sichern zusätzlich Name, ID, n, Start und Ziel. Der Zahlenparameter 8 in `swiss-weg.mjs` lädt die technische ID `swiss08`.

**Reihenfolge** · Die Basis enthält noch kein Adlerauge. Die Anzeige bleibt vor der Integration 08. `swiss-folge` spielte die bestehende Kette Teufelsbrücke → Réduit → Weisser Tod innerhalb der zwölf Kapitel. Die folgenden zwei Prüfungen waren auf dieser Basis noch offen und wurden beim oben beschriebenen Integrationslauf nachgeholt.

1. Vom geretteten Zug über die Hallenschwelle durch Réduit zum regulären Dorfplatz von Weisser Tod, Tag II, 14.30 Uhr. Dabei `swiss07 → swiss13 → swiss08 → swiss09` und sichtbar 07 → 08 → 09 → 10 prüfen. Für den Anschluss dient der [Blick ab Hallenschwelle](previews/reduit-09/nachher-start.jpg).
2. Einen alten `swiss08`-Stand nach der Kampagnenmigration über **Fortsetzen** öffnen und Identität, Fortschritt und Ausrüstung vergleichen.

## Bau, Wege und Befunde

Sonnrain ist erfunden. Als Referenzen dienten das [Festungsmuseum Forte Airolo](https://forteairolo.ch/de/museo/) für Granitmauerwerk und [Sasso San Gottardo](https://www.sasso-sangottardo.ch/entdecken) mit der [Beschreibung der Museen Uri](https://www.museen-uri.ch/museen/sasso-san-gottardo) für die Trennung von Stollen, Unterkunft, Technik und internem Transport. Alle Masse sind Spielmasse. Modelle, Schriften und die Bern-Vorschau entstehen im vorhandenen Spielrenderer. Keine fremden Grundrisse oder Medien.

| Abschnitt | Befund und Umsetzung |
| --- | --- |
| Fahrzeughalle und Prüfstand | Am Start bleiben Fadenkreuz und Fahrspur auf über 65 m frei. Zwei Wege um die Wagen, trockener Wandweg, helle Annahme, Sicherheitsglas, Schlüsselbrett, Schlauch, Schraubstock und Schublade. Die automatisch ausgeschnittenen Wandöffnungen waren breiter als die anschliessenden Röhren. Stahlzargen und Stürze schliessen den seitlichen und oberen Lichtspalt. Die Prüfbühne steht auf Stempeln mit Schienen und Querriegeln. Für beide Posten gibt es darunter Platz. Ihre bestehenden seitlichen Ausgangspositionen sind erhalten. |
| Fahrweg | R17 überschnitt die Druckluftstation. Mit separater Freigabe nur deren Position von −275,4 / −146 nach −269,15 / −150,3 verschoben. Die kleine Insel hinter dem Radkasten schliesst ein sichtbarer Anfahrschutz. Freigabe bei 2,075 s, Rollzeit 4,6 s, 553 Hüllproben inklusive Radflanken und Randweg, kleinster Abstand 0,119 m. Vier Rückfahrimpulse bei 2,625 / 3,933 / 5,242 / 6,550 s. Bei belegter Fahrspur hält der Wagen. |
| Kantine und Wohntrakt | Die alte Achse zur Spülküche schnitt die feste Rückgabe. Eigener Geschirrrücklauf mit südlichem Austritt und westlichem Eintritt an der Spülküche. Der Randweg der Grossküche führt zur Wäscheausgabe. Frühstückstafeln, geschobener Tisch, Stühle, Kaffee, Brot, Tabletts und Haube bilden Gruppen. Sitzflächen und Tische haben gemeinsame Körper. Die Durchreiche ist zwischen Theke und Haube durchsichtig und durchschiessbar. Sockel und Stützen halten Schüsse auf. Schlafräume, Liege und Schrank markieren den Mannschaftsweg. |
| Beide Abstiege | Die alte Liste schickte den Werkdienst von Materialgang zur Kantine und wieder zurück. Der Direktlauf auf der Basis gelang schon ohne diesen Besuch. Die zweite Wegliste folgt jetzt Filterkammer, Rückkühler und Rohrschacht. Der Mannschaftsweg fällt in drei Läufen 10 → 7 → 3,5 → 0 m, der Werkdienst über 10 → 8 → 6 → 4 → 2 → 0 m mit flachen Strecken. Rechteckige Podeste vermeiden die überstehenden runden Gangenden. Die kurzen Treppen unterschritten die 11-m-Grenze des allgemeinen Röhrenbaus und erhielten eigene Wangen, gestaffelte Decken und Raumklang. Auch die kurzen Anschlüsse beim Archiv und im Wohntrakt sind geschlossen. |
| Maschinenring | Der Atlas verwendet hier Rechteckursprünge ab 0 / 0, die übrigen Räume verwenden Mittelpunkte. Die bestehende Empore hebt b bereits auf 3,10 m. Die beiden unbenannten Rampenköpfe an a–b und b–c liegen jetzt auf z 4,95 statt 6,25. Zuvor kreuzte der Rampenauslauf die Tür c–f mit rund 0,37 m Höhenwechsel. Die Längskante b–e hat ein sichtbares Tragwerk und ein Geländer. Der Boden bleibt intakt. Kein Lauf-Link durch die Kante. Das Kontrollfenster lässt Sicht zu, hält Schüsse und Bewegung auf. Der massive Sockel sperrt auch Sicht. Die beiden Maschinen unterscheiden sich durch Wartungsklappe und geschützten Rotor. |
| Schaltwarte und Film | Die Diagonale zur Nottreppe streifte die geschlossene Ostwand. Der Abzweig liegt jetzt im Leitstand. Erst hier beginnen Matten und schwarze Kabel. Die lose Ecke ist rein optisch. Der Kompass folgt der gewählten Seite des Netzes. Am mittleren Archivregal ist der Koffer absichtlich verdeckt. Ein Zwischenhinweis führt zum freien Blick neben dem Regal. Das alte Wandbild zählt nicht als Beleg. |
| Lastenlift und Abluft | Die Halte teilen x 160 / z 27. Fussweg und Zielmarke enden auf der begehbaren Seite der Rufstelle, auch bei leerem Schacht. Nur die bestehende Fahrt `R('lift','Lastenlift\|Lift oben',3.5,'cable')` wechselt die Höhe. Am unteren Halt wählte der Ausstieg vorher ebenfalls Osten. Unten geht es jetzt nach Westen auf 157,66 / 27 / 0, oben nach Osten auf 162,34 / 27 / 12. Die Tür bleibt beim Einstieg offen und wartet auf besetzte Schwellen. Gitter und Kabinenzustand sichern die leere Station. Die Abluft führt über ein Revisionspodest auf 6 m und dann auf 12 m. Die letzte Treppe endet vor dem Vorplatz. Ihre alte Achse bleibt für die Patrouillen aus Spielständen erhalten. |
| Portal | Am Bogen sitzen versetzte Steine, Stahlzarge und Wasserstreifen. Das schräge zweite Mundloch hat eine eigene Laibung. Zwei kleine Randtaschen im Standraster sind mit sichtbaren Schlusssteinen geschlossen. Schneereste, Spuren und die abfahrende Crew liegen im Blick zum Pass. Der Wagen ist Kulisse. Das Ende braucht weder Blickkontakt zum Fahrzeug noch eine Verfolgung. |

Die vier alten Direktachsen an Druckschott, Kühlzelle, Spindwand und Kavernenausgang bleiben im Bodenplan, sind aber in `m.links` durch die beiden Arme des jeweiligen Umlaufs ersetzt. Der Test prüft beide Arme. Alle benannten Ortsanker und die Schachtachse bleiben bestehen. Der statische Grundriss des Förderraums allein beschreibt den offenen Schacht unvollständig. Für die Probe sind die bewegten Sperren des ersten Spieltakts und die jeweilige Kabinenlage massgebend.

## Interaktion, Dienst und Versorgung

**Film** · `beleg` verwendet weiterhin die normale Blickprüfung. Der Spieler muss höchstens 7 m vom jeweiligen Raumknoten entfernt sein und darf höchstens 1,3 m von seiner Höhe abweichen. Zusätzlich zählen Blickwinkel, unverdeckte Sicht auf das konkrete Objekt und bei Monitoren die Vorderseite. An den Bedienplätzen 109 / 27 / 0, 109 / −16 / 0 und 148 / −16 / 0 sind Mischpult bzw. Vorschau, Schnittmonitor und geöffneter Koffer erreichbar. Der erste gültige Blick setzt `sw.evidence` und löst genau einmal den Kameraton sowie «Machtübergabe in Bern · Kopie gesichert» aus. Abgewandter Blick, Regal, massive Flächen, geschlossene Türen, Distanz und andere Etage sind Gegenproben. Das Portal lässt sich vorzeitig erreichen. Lauf G überprüft die Rückführung über die Abluft und den Abschluss nach dem Rückweg. `pflicht` und die eigentliche Endbedingung bleiben erhalten.

**Dienst** · 36 reguläre Posten in Gruppen von 6 / 6 / 6 / 7 / 6 / 5 und bis zu 8 Reserven. A ruft zwei vom Fahrdienst, D drei vom Pumpenraum, der Lift drei aus dem Schichtzimmer. Die Auslöser bleiben im Dienstplan. Auf dem direkten Werkweg kann A bereit bleiben. Beim frühen Archivbesuch mit anschliessender Hin- und Rückfahrt wurde R3 einmal über den Liftmotor bestellt. Die vorhandene Sonderzuweisung in `swiss-dienst.js` teilt die Gruppe nach dem Archiv. Einer geht in die Regie, zwei über Bergportal an den oberen Lift. Diese Aufteilung wurde bewahrt. Es gibt keine Abschussquote. Die drei Detailpunkte liegen auf 2,6 / 2,2 / 0, 32 / 19,6 / 0 und 16 / 7,6 / 3,1 für D/18, D/20 und D/23. Die Standprüfung umfasst alle 44 Positionen. Es wurde keine Reserve zum Erfüllen einer Sollzahl ausgelöst.

**Bestand** · Die Mengen stammen aus `fundorte` und `menge` mit MP5 und SG 550. Patronen sind die möglichen Entnahmen dieser Ausrüstung vor Anwendung individueller Reservegrenzen. Teilbestände bleiben an die einmal angebrochene Packung gebunden.

| Profil | Fundpositionen | Gesundheit | Schutz | Patronen | Kantine HP / Schutz / Patronen | Schaltgang HP / Schutz / Patronen |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| easy | 21 | 355 | 144 | 605 | 50 / 24 / 90 | 80 / 30 / 200 |
| normal | 18 | 290 | 120 | 390 | 40 / 20 / 60 | 70 / 30 / 150 |
| hard | 15 | 140 | 76 | 236 | 30 / 15 / 45 | 50 / 30 / 100 |

15 vorhandene Fundräume erhalten Ablagen, darunter das [geöffnete Depot der Kantine](previews/reduit-09/nachher-ausgabe.jpg). Die ursprünglichen Schlüssel und Rangfolgen entscheiden, welche davon belegt sind. Im Materialgang liegen 45 / 30 / 23 Patronen, ebenso in der Druckschleuse. Der Kabelgang erhält nur auf easy 12 Schutz und 45 Patronen. Auf dem Werkweg bleiben auch ohne Kantine verwendbare Reserven. Volle Gesundheit lässt den Verband liegen. Die grosse Packung bei ausschliesslich seltenen Waffen im Test gibt zwei Patronen ab. Frontzugang, Rückwand, Höhe, Teilentnahme, Laden und Auflage wurden für alle 54 Kombinationen getestet.

**Verstecke** · Für `swiss08` lässt die Spielstandprüfung keine zusätzlichen freien `s.items`-Einträge zu. Die Lösung nutzt zwei vorhandene Dienstwaffen mit nachvollziehbarer Herkunft in `e.drop`. Beide passen gemäss `fitsSlot` in Hauptplatz 1. Bei einem Tausch bleibt die getragene Waffe mit ihrem Bestand im selben Fach.

| Ablage | Schlüssel | Modell und Herkunft | Startladung |
| --- | --- | --- | --- |
| [Koffer hinter der Annahme](previews/reduit-09/nachher-fahrzeugkoffer.jpg) | `swiss08/fahrzeugkoffer` | `double`, A/3 | 2 + 0 |
| [Bereitschaftsschrank](previews/reduit-09/nachher-bereitschaft.jpg) | `swiss08/bereitschaft` | `mp`, F/35 | 12 + 0 |

Die Spielentscheidung betrifft neue Partien. Diese beiden Posten tragen ihre reguläre Pistole mit 6 + 6. Die abgelegte Waffe enthält nur die ausgegebenen Standardpatronen aus `duty`. `initialAmmo` initialisiert sie ohne Sondervorrat. Die Ablage kann kein zweites Exemplar beim Tod des Besitzers erzeugen. Alte Spielstände behalten ihr vorhandenes Inventar und ihre Posten, ohne nachträglich Waffen in die Schränke zu legen. Der erste Schuss, voller und künstlich freigemachter Hauptplatz, Rücktausch, Tod, Laden, Besitzerverlust und unzulässige Herkunft wurden für beide Modelle und alle drei Stufen geprüft. Die reguläre Kampagne startet mit belegten Hauptplätzen.

## Durchläufe auf Normal

Die zwei unveränderten Referenzwege vor der Überarbeitung dauerten 237,13 s auf 757,2 m und 278,32 s auf 912,1 m. Der gesonderte Direktversuch über Werkstatt, Montage und Archiv gelang damals schon in 224,73 s auf 717,5 m. Der unnötige Kantinenbesuch lag in der Wegliste. Mit der neuen zweiten Wegliste sinkt die Strecke auf 778,7 m. Die ausgeführten Treppen und Anschlüsse verlängern den kürzeren Direktversuch F auf 749,6 m.

Alle folgenden Läufe verwenden den Eingabespieler aus `spielen` mit dem regulären Spieltakt von 120 Hz. Die Wegvorgaben bestimmen den jeweils gewählten Ast. In den anderen Filmräumen schaut der Eingabespieler am Beleg vorbei. Während dieser Läufe werden Position, Leben, Reserven und Belegstatus nicht gesetzt. Zeiten sind simulierte Spielzeit, keine Schätzung für menschliche Spieler. Jeweils genau eine Aufnahme, ein Kameraton und ein regulärer Abschluss mit Anschluss an `swiss09`.

| Lauf | Weg und Wechsel | Aufnahme | Ausgang | s | m |
| --- | --- | --- | --- | ---: | ---: |
| A | Prüfstand, Kantine, Unterkunft, Montage | Regie | Lift | 244,48 | 777,3 |
| B | Werkstatt, Filterkammer, Wasserwerk | Regie | Abluft | 239,26 | 778,7 |
| C | Prüfstand, Schichtausgabe → Materialgang, Rückkühler, Montage | Schnittplatz | Lift | 249,28 | 812,8 |
| D | Werkstatt, Materialgang → Kantine, Spülküche, Sanität, Wasserwerk | Schnittplatz | Abluft | 277,58 | 899,3 |
| E | Prüfstand, Druckschleuse → Fahrdienst, Wasserwerk, zurück durch Regie | Filmarchiv | Lift | 288,61 | 928,6 |
| F | Werkstatt, direkter Werkdienst ohne Kantine, Montage | Filmarchiv | Abluft | 230,85 | 749,6 |
| G | Vorzeitig zum Portal, zu Fuss zurück zum Archiv und weiter durch Regie | Filmarchiv | Lift | 329,04 | 1080,1 |
| H | Früh im Archiv, Lift hinauf und wieder hinunter, zurück zum Archiv | Filmarchiv | Abluft | 323,21 | 1048,2 |

Erster Sichtkontakt in A und B nach 0,01 s mit A/0. Die Ruheprobe misst die längste zusammenhängende Strecke ohne Feuer, Zielen, Nachladen, Benutzen, Fahrt oder sichtenden lebenden Gegner. Das ist keine Aussage über völlige Stille. Munitionszahlen folgen der Reihenfolge Pistole, MP5, SG 550, jeweils Magazin + Reserve.

| Lauf | Längste Ruheprobe | Am Kabelgang | Bei Abschluss |
| --- | --- | --- | --- |
| A | ab Sanität 95,93 m / 27,33 s | 12+60 / 8+60 / 0+0 | 12+60 / 22+0 / 0+0 |
| B | ab Werkstatt 306,47 m / 88,40 s | 12+36 / 19+90 / 0+0 | 12+60 / 12+30 / 0+0 |
| F | ab Werkstatt 306,47 m / 88,40 s | 12+36 / 19+90 / 0+0 | 12+60 / 16+30 / 0+0 |

Der lange ruhige Abschnitt des Werkdiensts bleibt ein Befund für die Spielbalance. Die fehlende Sanität und die geringere Zahl der Kontakte unterscheiden ihn vom Mannschaftsweg. Die vorgegebenen Raumanker und die Besetzung wurden dafür beibehalten. Einzelne Wiederholungen liefern je nach Kampfverlauf leicht andere Zeiten und Restbestände.

## Prüfungen und Reproduktion

Alle Befehle laufen vom Repository-Stamm. Node v24.15.0. Die nachstehenden elf vorhandenen Prüfungen wurden im Verlauf der Überarbeitung ausgeführt und bestanden. Die längeren Kampagnenläufe liefen parallel zur Sichtprüfung. Sie wurden nach rein lokalen Detailkorrekturen nicht alle komplett wiederholt. Für die Schlusskontrolle wurden der Sechsfachlauf und die betroffenen Einzelprüfungen erneut ausgeführt.

```sh
node fehldruck/tests/swiss-weg.mjs 8 0,1 easy,normal,hard
node fehldruck/tests/swiss-welt.mjs
node fehldruck/tests/swiss-sicht.mjs
node fehldruck/tests/swiss-dienst-wege.mjs
node fehldruck/tests/swiss-verfolgung.mjs
node fehldruck/tests/swiss-fundorte.mjs
node fehldruck/tests/swiss-beute.mjs
node fehldruck/tests/swiss-fahrt.mjs
node fehldruck/tests/swiss-neuversuch.mjs
node fehldruck/tests/swiss-umbau.mjs
node fehldruck/tests/swiss-folge.mjs
```

Die Referenzläufe verwendeten `node fehldruck/tests/swiss-weg.mjs 8 0,1 normal`. Die vier Altstände wurden einmalig **vor der ersten Spieländerung** mit `node fehldruck/tests/reduit-stand.mjs --sichern` erzeugt. Zum Reproduzieren den Test in einem sauberen Checkout der Basis bereitstellen und mit leerem `REDUIT_STAENDE`-Verzeichnis ausführen. Ohne Pfadangabe ist der Ort `%TEMP%\swissman-reduit-09-alt-cb77710`. Die Dateien werden gegen Überschreiben geschützt und bleiben ausserhalb des Repositorys. Auf dem neuen Stand nur laden.

```sh
node fehldruck/tests/reduit-stand.mjs
node fehldruck/tests/reduit-wege.mjs
node fehldruck/tests/reduit-halle.mjs
node fehldruck/tests/reduit-raster.mjs .05
node fehldruck/tests/reduit-sprung.mjs
node fehldruck/tests/reduit-film.mjs
node fehldruck/tests/reduit-lift.mjs
node fehldruck/tests/reduit-funde.mjs
node fehldruck/tests/reduit-ton.mjs
node fehldruck/tests/reduit-lauf.mjs
node fehldruck/tests/reduit-lauf-eingabe.mjs tastatur
node fehldruck/tests/reduit-lauf-eingabe.mjs touch
node fehldruck/tests/reduit-lauf-eingabe.mjs pad
node fehldruck/tests/reduit-bilder.mjs vorher
node fehldruck/tests/reduit-bilder.mjs nachher
git diff --check
git status --short
```

- **Laden** · Fahrzeughalle 0,008 s, Montageweg 160,075 s, Regie nach Beleg 191,608 s und Einstiegsbereich Lastenlift 207,433 s. Alle vier über `lauf.schreibe` und `weiter`. Identität, Abschnitt, Gegner, Verbrauch, Reserven, Türen, Fahrt, Spieler, Waffen und Beleg mit dem gespeicherten Zustand verglichen. Stand und Bewegung des Spielers, Stand der lebenden Posten sowie vier Sekunden Nachlauf geprüft. Frühere Kollisionen an A/4 und am letzten Aufstieg bei F/34 und F/35 waren damit reproduzierbar und sind behoben.
- **Schnitt und Boden** · 79 Raumschnitte, nach Zusammenfassung und Ergänzung der beiden Aussenanschlüsse 71 Schwellen. Je drei Proben bei −0,45 / 0 / +0,45 m und alle sieben Türblätter vor und nach dem Öffnen. Kleinste gemessene lichte Höhe 2,30 m. 119 aktive Fusskanten in 238 Richtungen mit 53’464 Schritten. Grösster einzelner Höhenwechsel 0,134 m am Brückenantritt. 13 Stiegensegmente, mindestens 3,381 m Höhe auf Achse. Sprünge auf Treppen und an 48 Podestzentren.
- **Raster** · Radius 0,32 m, Höhe 1,76 m. 2’692’800 Proben in 5-cm-Schritten. 2’222’366 freie und innerhalb ihrer Zone zusammenhängende Standpunkte. Halle 572’583 und 572’565 in den beiden Endlagen, Kantine 380’431, Maschinenkern 483’041 und Portal 213’746. Keine isolierte Standfläche im geprüften Schnitt. Für das statische Maschinenraster standen die drei Türen offen. Die Türbedienung prüft der separate Wegtest.
- **Schrägsprung** · Das innere Wandende am Verteiler ragte 25 cm in den Lauf. Die Wangen am Rohrbogen waren um 9 cm versetzt. Beide Korrekturen liegen im lokalen Bau. 20 Varianten × zwei Seiten × vier Zeitfolgen ergeben 160 bestandene Proben. 30, 60, 120 Hz und zyklisch 30 / 120 / 48 / 60 / 90 / 120 / 36 Hz. Auf- und Abstieg, Tisch, Prüfstand, Bett, Pumpe, Brückenköpfe, Koffer und beide Liftkanten. Der Test protokolliert je Fall Position, Boden, benannte Kontaktfläche, Eingaben und erste Schritte parallel und rückwärts. Wachen sind für diese Einzelprobe deaktiviert. Nach dem Setzen der Startpose steuert nur `step` die Figur.
- **Lift** · Beide Rufrichtungen, Leerfahrt, Gitter, Ein- und Ausstieg, seitliches Gehen, Halte auf 0 und 12 m, besetzte Schwelle, Freigabe, synchroner Stand und Laden während der Fahrt bestanden. Die Gegenprobe hält eine Wache gezielt auf der Schwelle und nimmt sie dann weg.
- **Akustik** · 32 lokale Stollenprofile, Nachbarräume von Küche und Maschinen, Rückkühler, Ventil, leises Geschirr, einmaliges `swissSet` und Wind am Hof geprüft. Die allgemeine Gangachse reichte akustisch bis zur Hofmitte. Der lokale Hallbereich endet jetzt an x 224. Messung vor dem Audiomischer. Die subjektive Mischung auf Kopfhörern und Lautsprechern ist offen.
- **Eingaben** · Drei volle Durchläufe über Regie und Lift in der Node-Emulation. Maus/Tastatur 245,56 s, Touch 243,59 s, Controller 261,10 s. Je ein Beleg, zwei Liftaktionen und 887 Takte in der Kabine. Die Ereignisse nutzen `input.sample`, `leitstand.merge` und die Spielsimulation. Keine physische Geräteabnahme. Zusätzlich [Waffentausch im Stand](previews/reduit-09/schmal-koffer.jpg), [Regie geduckt](previews/reduit-09/schmal-regie.jpg) und [Lift geduckt](previews/reduit-09/schmal-lift.jpg) bei 740 × 360 mit HUD geprüft.

## Vergleichsbilder und Bildzeiten

Die 24 Bildpaare stammen aus dem WebGL-Spiel. Der lokale Browserprüfer setzt für Vergleichsbilder feste Kameraorte und blendet das HUD aus. Die Positionen werden in beiden Ständen identisch verwendet. Die beiden neuen Wendepodeste existierten auf der Basis noch nicht. Ihre Gegenbilder zeigen dort den alten Aussenschnitt, keinen damaligen Standplatz. 20 Ursprungsansichten wurden vor dem Umbau aufgenommen. Für die vier zusätzlichen Paare an Wenden, Archivkoffer und Liftgitter liefert der Prüfer die betroffenen Spielquellen aus dem Basiscommit über die lokale Browserantwort aus. Voraussetzung sind der Server auf 8225 und Playwright mit Chromium. Es wird kein Testzugang im Produktionscode installiert.

| Perspektive | Basis | Überarbeitung |
| --- | --- | --- |
| Start | [vorher](previews/reduit-09/vorher-start.jpg) | [nachher](previews/reduit-09/nachher-start.jpg) |
| Werkstattannahme | [vorher](previews/reduit-09/vorher-annahme.jpg) | [nachher](previews/reduit-09/nachher-annahme.jpg) |
| Hallenausfahrt | [vorher](previews/reduit-09/vorher-ausfahrt.jpg) | [nachher](previews/reduit-09/nachher-ausfahrt.jpg) |
| Prüfstand | [vorher](previews/reduit-09/vorher-pruefstand.jpg) | [nachher](previews/reduit-09/nachher-pruefstand.jpg) |
| Kantine | [vorher](previews/reduit-09/vorher-kantine.jpg) | [nachher](previews/reduit-09/nachher-kantine.jpg) |
| Sanität | [vorher](previews/reduit-09/vorher-sanitaet.jpg) | [nachher](previews/reduit-09/nachher-sanitaet.jpg) |
| Mannschaft, Abgang | [vorher](previews/reduit-09/vorher-mannschaft.jpg) | [nachher](previews/reduit-09/nachher-mannschaft.jpg) |
| Mannschaft, Wendepodest | [vorher](previews/reduit-09/vorher-wendeNord.jpg) | [nachher](previews/reduit-09/nachher-wendeNord.jpg) |
| Werkdienst, Rohrschacht | [vorher](previews/reduit-09/vorher-werkdienst.jpg) | [nachher](previews/reduit-09/nachher-werkdienst.jpg) |
| Werkdienst, Rohrbogen | [vorher](previews/reduit-09/vorher-wendeRohr.jpg) | [nachher](previews/reduit-09/nachher-wendeRohr.jpg) |
| Brücke West | [vorher](previews/reduit-09/vorher-brueckeWest.jpg) | [nachher](previews/reduit-09/nachher-brueckeWest.jpg) |
| Brücke Ost | [vorher](previews/reduit-09/vorher-brueckeOst.jpg) | [nachher](previews/reduit-09/nachher-brueckeOst.jpg) |
| Montageweg | [vorher](previews/reduit-09/vorher-montage.jpg) | [nachher](previews/reduit-09/nachher-montage.jpg) |
| Blick von unten | [vorher](previews/reduit-09/vorher-tragwerk.jpg) | [nachher](previews/reduit-09/nachher-tragwerk.jpg) |
| Regie | [vorher](previews/reduit-09/vorher-regie.jpg) | [nachher](previews/reduit-09/nachher-regie.jpg) |
| Schnittplatz | [vorher](previews/reduit-09/vorher-schnitt.jpg) | [nachher](previews/reduit-09/nachher-schnitt.jpg) |
| Archiv, Regalgang | [vorher](previews/reduit-09/vorher-archiv.jpg) | [nachher](previews/reduit-09/nachher-archiv.jpg) |
| Archiv, Ausziehtisch | [vorher](previews/reduit-09/vorher-koffer.jpg) | [nachher](previews/reduit-09/nachher-koffer.jpg) |
| Lift unten | [vorher](previews/reduit-09/vorher-liftUnten.jpg) | [nachher](previews/reduit-09/nachher-liftUnten.jpg) |
| Lift oben, Schott | [vorher](previews/reduit-09/vorher-liftOben.jpg) | [nachher](previews/reduit-09/nachher-liftOben.jpg) |
| Lift oben, Gitter | [vorher](previews/reduit-09/vorher-gitter.jpg) | [nachher](previews/reduit-09/nachher-gitter.jpg) |
| Abluft | [vorher](previews/reduit-09/vorher-abluft.jpg) | [nachher](previews/reduit-09/nachher-abluft.jpg) |
| Tageslicht | [vorher](previews/reduit-09/vorher-austritt.jpg) | [nachher](previews/reduit-09/nachher-austritt.jpg) |
| Portal und Bogen | [vorher](previews/reduit-09/vorher-portal.jpg) | [nachher](previews/reduit-09/nachher-portal.jpg) |

**Schräge Landung** · Sieben aufeinanderfolgende Abtastungen derselben Simulation bei 60 Hz mit HUD. Nach dem Absprung an der Innenwange steht Martin in Takt 52 auf y 7, läuft bis Takt 70 parallel und erreicht in Takt 95 den nächsten Gang. x wechselt dabei von 0,859 auf −0,579 m. Keine Ortskorrektur zwischen den Bildern.

[Takt 00](previews/reduit-09/sprung-00.jpg) → [Takt 12](previews/reduit-09/sprung-12.jpg) → [Takt 24](previews/reduit-09/sprung-24.jpg) → [Takt 38](previews/reduit-09/sprung-38.jpg) → [Takt 52](previews/reduit-09/sprung-52.jpg) → [Takt 70](previews/reduit-09/sprung-70.jpg) → [Takt 95](previews/reduit-09/sprung-95.jpg)

**Bildzeiten** · Chromium im Headless-Betrieb, ANGLE / AMD Radeon 740M / Direct3D 11, 960 × 540. Gleiche Kamerafahrt über 19 m von x −287 bis −268 in der Halle, 120 Intervalle nach Anlauf. Dazu 24 Intervalle je festem Messpunkt. Zeiten in Millisekunden als Median / 95. Perzentil von `requestAnimationFrame`. Die Kamerafahrt ist eine Renderprobe. Die Spielzeiten oben stammen aus den Eingabeläufen.

| Messung | Basis | Überarbeitung |
| --- | --- | --- |
| Hallenfahrt | 16,7 / 33,4 | 16,7 / 33,4 |
| Start | 33,3 / 33,4 | 33,3 / 33,4 |
| Kantine | 16,7 / 33,5 | 16,7 / 33,4 |
| Montage | 16,7 / 33,4 | 16,7 / 33,4 |
| Portal | 16,7 / 33,4 | 16,7 / 33,4 |

Kurze Stichproben bei parallelen Prüfprozessen. Eine weitere Messung unter Last ergab bei der Hallenfahrt 33,3 / 33,4 und am Portal 33,3 / 66,6 ms. Daraus lässt sich keine belastbare Leistungszusage ableiten. Entfernte Rotoren und Lüfter werden lokal gedrosselt. Globale Qualitätsstufen bleiben unverändert.

## Dateigrenzen für die Integration

Alle Pfade liegen unter `fehldruck/`. Die gemeinsamen Dateien tragen nur folgende lokale Anschlüsse.

| Datei und Suchanker | Grund |
| --- | --- |
| `swiss-plan.js` · Importe und `case 8` bis `Z('Fahrzeughalle','Bergportal'` | Geschirrrücklauf, Ost- und Westanschlüsse, lokale Stiegen und Ablagen, zweite Wegliste. Beim Zusammenführen benachbartes `case 7` und die weiteren Importzeilen separat erhalten. |
| `swiss-bau.js` · Importe sowie `einbauten` bei `case 8` vor Prüfloge | `festungsbau` und `hallenBau` erstellen die lokalen Körper. Allgemeine Versiegelung und Röhrenbedingungen bleiben bestehen. |
| `swiss-kulisse-mitte.js` · vor und in `function festung(k,m,c,bewegt)` | Drei lokale Importzeilen, vier Bildaufrufe und Distanzprüfung des Lüfters. `schlucht`, ihr Sonnrain-Schild und der gemeinsame Aufruf in `mitte` bleiben erhalten. |
| `swiss-kulisse-ton.js` · `if(n===8)` bei `reversePulse` | Rückkühler, Abluft, Wind und zwei leise Geschirrimpulse. Nur ein bestehender `swissSet`-Aufruf. |
| `swiss-fundplan.js` · `[['Kantine','Schaltgang']` | Ein lokaler Platzierungsaufruf am Ende der Réduit-Zeile. Alle Einträge und Nachbarindizes bleiben erhalten. |
| `swiss-einsatz.js` · Importe, `vorbereiten` nach `startDienst`, `aufgabe`, `filmziel` | Nur für n 8 die abgelegten Dienstwaffen einrichten, das nächste lokale Ziel bestimmen und die tatsächlich beschrifteten Filmgeräte verwenden. |
| `swiss-fahrt.js` · Import, `ausgang`, `übergang`, `seilfahrt` | Nur für `map.n===8` und `v.id==='lift'` die richtige Stationsseite, die offene Einstiegsschwelle und das Warten bei belegtem Gitter. |
| `swiss-gefechtsraum.js` · `case 8`, Druckluftstation | Separat genehmigte Einzelkorrektur der x/z-Position. Keine weiteren Änderungen in dieser Datei. |

Neue Module sind `swiss-reduit-wege.js` für Plan und Bau, `swiss-reduit-halle.js` für den oberen Trakt, `swiss-reduit-bild.js` für Stollen, Maschinen, Film und Portal, `swiss-reduit-einsatz.js` für Navigation, Geräte und Lift sowie `swiss-reduit-funde.js`, `swiss-reduit-fundebild.js` und `swiss-reduit-funddienst.js` für Ablagen, Modelle und Dienstwaffen. Die zwölf lokalen Prüfer liegen unter `tests/reduit-*.mjs`, alle 61 Aufnahmen unter `previews/reduit-09/`.

Atlas, Dienstplan, Versorgung, allgemeine Kollision, Lauf, Menü, Speicherprüfung, Fortschritt, globale Eingaben, Bildindizes und Kampagnentests blieben unangetastet. Die reproduzierten Blockaden liessen sich im lokalen Bau beheben. In den beschriebenen Proben blieb kein reproduzierbarer systemweiter Bewegungsfehler für Arbeitslauf 01 übrig. Die Prüfungen belegen die vermessenen Wege und Spielzustände. Sie decken nicht jede mögliche freie Kameraposition, Altpartie oder Kampfkonstellation ab.
