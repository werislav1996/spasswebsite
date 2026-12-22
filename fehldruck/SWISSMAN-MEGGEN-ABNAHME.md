# SWISSMAN 04 · Stille Nacht

**Meggen am Vierwaldstättersee · Tag II · 02.17 Uhr**

[26 Vorher-nachher-Vergleiche](previews/meggen-04/index.html) · [Blick vom Pool](previews/meggen-04/nachher-parkblick.jpg) · [Wohnen](previews/meggen-04/wohnen.jpg) · [Alle Auflagen](previews/meggen-04/funde.jpg)

## Stand und Geltungsbereich

Am 22.12.2026 ergaben `git status --short`, `git branch --show-current`, `git rev-parse HEAD` und `git worktree list` lokale Änderungen im Hauptverzeichnis auf `main` bei `eae0a054c5a809510c7068cd46557f865512113a` sowie mehrere laufende Missionszweige. Das Hauptverzeichnis blieb unangetastet. Der separat abgefragte gemeinsame Stand von `origin/main` war **`f2ab73764d7ad19960dda040fabae4bbe2a9fa9b`** mit den bereits vereinten Aufträgen aus Zürich und Kloten. Die Anker aus PR 19 wurden dort erneut gesucht. Davon zweigt der zunächst saubere Worktree `spasswebsite-meggen-04-2212` auf `codex/swissman-level-04-meggen` ab.

Spieländerungen in `32aff303097034c7eb2f1ec52a8a45eda86edfc3`. Eigene Prüfungen, Bilder und Bericht folgen separat. Kein Merge, Rebase, Push oder Deployment. Die Tests nutzten den lokalen Server auf 127.0.0.1, Port 8220, flüchtige Chrome-Kontexte und getrennte Testspeicher. Es wurden keine laufenden Server oder fremden Spielstände ersetzt.

## Messung am Waldtor und am Steg

Die Argumente von `tests/swiss-weg.mjs` sind Missionsnummern, Modi und Stufen. Der Lauf steuert die Figur mit Eingaben bei 120 Hz. Beide Messungen begannen mit `node tests/swiss-weg.mjs 4 0,1 normal` im Verzeichnis `fehldruck/`. Die zweite Matrix umfasste zusätzlich easy und hard. Alle sechs Varianten erreichten über die sechs Phasen die Aufnahme und den regulären Bericht. Der separate Einsatztest prüfte auch die Fortsetzung in `swiss05`.

| Stand | Weg | Strecke | Simulationszeit | HP | Schüsse | Abschüsse | Alarm |
|---|---|---:|---:|---:|---:|---:|---:|
| Vorher · Normal | Garage | 467,6 m | 146,02 s | 100 | 121 | 18 | 3 |
| Vorher · Normal | Hecke | 449,4 m | 261,57 s | 100 | 0 | 0 | 0 |
| Neu · Easy | Garage | 465,6 m | 140,56 s | 100 | 62 | 21 | 3 |
| Neu · Normal | Garage | 465,6 m | 142,10 s | 100 | 85 | 21 | 4 |
| Neu · Hard | Garage | 465,6 m | 139,52 s | 100 | 55 | 22 | 4 |
| Neu · Easy | Hecke | 467,8 m | 272,62 s | 100 | 0 | 0 | 0 |
| Neu · Normal | Hecke | 467,8 m | 272,62 s | 100 | 0 | 0 | 0 |
| Neu · Hard | Hecke | 467,8 m | 272,62 s | 100 | 0 | 0 | 0 |

**Leise blieben auch die Entdeckungen in allen drei Stufen bei null.** Der unveränderte Test verwirft den Lauf schon bei einer Entdeckung. Der Zähler entsteht beim ersten Sichtkontakt eines Gegners. Die separate Auswertung von `s.stats.detections ?? 0` liefert auf Normal offen 13 und leise 0. Die im Wegprotokoll gemeldete erste Sicht nach 63,41 s bezeichnet Martins Blick auf einen Posten. Auf dem leisen Weg blieben alle drei Reserven bereit.

Die älteren Angaben 467,5 m in 2:19 und 446,5 m in 4:19 stammen aus dem früheren Bericht. Die Messwerte oben beziehen sich auf den tatsächlichen Ausgangscommit. Die neue leise Route gewinnt 18,4 m durch die Wegführung über echte Podeste, den überdeckten Gartenzugang und den abgeknickten Uferweg. Es gibt keine neue Wartebedingung, Aufgabe oder Schlüsselpflicht. Die automatisierten Zeiten erlauben keine Aussage über die Spielzeit eines Erstspielers.

## Haus und Garten

Die [Villa am See von :mlzd](https://mlzd.ch/de/architektur/vsm-villa-am-see-neubau) gab die Idee des in den Hang eingeschnittenen Sockels. Für den gedeckten Übergang zwischen Wohnen und Garten diente die [Villa von Loeliger Strub](https://loeligerstrub.ch/nproject/villa-am-see-meggen/) als Anregung. Die Steinkante, die Pfetten und das zum See flacher geneigte Dach greifen die Entwurfsidee des [Pavillons von Meili, Peter & Partner](https://www.meilipeterpartner.ch/projekte/wohn-und-konferenzpavillon-r-meggen) auf. Die Trennung von Rosengarten, Baumgruppen und offenem Aussichtspunkt folgt der Gartenidee des [Schlossparks Meggenhorn](https://www.meggenhorn.ch/topics/portraet/schlosspark). Haus, Zufahrten, Posten und Grundriss sind fiktiv. Die Raumaufteilung stammt aus dem Spiel.

| Geschoss | Höhe | Bereiche | Vor dem Detailbau | Ausführung |
|---|---:|---:|---|---|
| 2 · Sockel | 0 m | 9 | [Bestand](previews/meggen-04/bestand-plan-2.svg) | [Garage und Wirtschaftsräume](previews/meggen-04/plan-2.svg) |
| 3 · Wohnen | 4 m | 10 | [Bestand](previews/meggen-04/bestand-plan-3.svg) | [Wohnküche und Terrasse](previews/meggen-04/plan-3.svg) |
| 4 · Privat | 8 m | 9 | [Bestand](previews/meggen-04/bestand-plan-4.svg) | [Galerie und Balkon](previews/meggen-04/plan-4.svg) |
| 5 · Studio | 12 m | 10 | [Bestand](previews/meggen-04/bestand-plan-5.svg) | [Dachgeschoss](previews/meggen-04/plan-5.svg) |

Der [Schnitt vom Wald zum Wasser](previews/meggen-04/schnitt.svg) projiziert mehrere Wege schematisch auf eine Ebene. Die Pläne unterscheiden die Raumcodes je Phase. In der Ausführung liegen die Geschossdecken auf dem Viermeterraster. Die bisherige Dachplatte misst 11 cm und der gezeichnete Boden 23 cm. Bei 3,85 m Wandhöhe fehlen der Dachplatte bis zur Oberkante 4 cm, die der Boden darüber normalerweise überdeckt. Eine durchgehende offene Fuge an jeder Decke war daher nicht belegt. Nun schliessen auch freie Plattenränder auf Höhe 4, 8, 12 und 16 m. Der verbundene Glasboden und die Treppenöffnungen bleiben ausgespart.

Vom [Waldtor](previews/meggen-04/nachher-waldtor.jpg) führt die Kiesrampe unter den Garagensturz. Der andere Weg bleibt neben dem offenen Windschutz frei. In der Garage führt der Weg vom geöffneten Kofferraum über die Innentür zum Waschraum. Vorrat, Werkzeug, Kleidung und Leuchten sind an den Gebrauchsorten untergebracht. Über der Garage öffnen sich Wohnräume, ein zur Seite geschobener Glasflügel und die Loggia zur Poolterrasse. Die Aussenverglasung des Wintergartens ist geschlossen. Sichtbar sind dort Pool und Fernlichter. An der Hausschwelle bleibt der See wegen der Tiefe des Gartens ein schmaler Streifen. Die volle Wasserfläche öffnet sich am [seeseitigen Poolrand](previews/meggen-04/nachher-poolrand.jpg) und auf dem [Balkon](previews/meggen-04/nachher-aussicht.jpg).

Der alte Balkon hatte südlich und östlich volle Wände von 3,85 m. Jetzt tragen die Seiten eine 1,17 m hohe Glasbrüstung. Die Bibliothek, das gebrauchte Gästezimmer und das Elternzimmer unterscheiden sich von der nachgerüsteten Regie. Unten setzt sich der Stein an Garten und Pool fort. Am Bootshaus liegt der vorhandene Laden auf der Nordseite. Die neue südliche Öffnung erlaubt den Blick zur Anlegestelle. Das [Boot](previews/meggen-04/nachher-boot.jpg) liegt vertäut neben der letzten Plattform.

## Belegte Fehler und Nachprüfungen

- **Wege im Freien.** Vor dem Umbau meldeten 23 von 24 Querproben ausserhalb der schmalen Wegkorridore keinen Boden. Der direkte Pfad von der Pergola über die Pforte traf bei ungefähr x = −31,9 und z = 39,9 die Westwand des Badehauses. Er führt nun über Laubengang und Nordseite. 24 Flächenproben, 166 Richtungsprüfungen und fünf Sichtlinien bestanden. Die freien Felder nutzen den vorhandenen Bodenindex. Der Pool trägt keine unsichtbare Platte.
- **Treppen.** Die horizontalen Zwischenstücke waren physisch eben. Der allgemeine Wegbau zeichnete darunter bis zu 4,37 m tiefen Unterbau. Die Glaskerne hatten sichtbare Scheiben ohne zugehörige feste Aussenkante. Nun verbinden fünf Wenden mit je zwei Läufen die Hausgeschosse. Dazu kommen zwei Gartenläufe und sechs Läufe von 12 über 4 auf 0 m. Jeder Lauf hat zwölf Tritte. Die 3’294 Schnittproben ergaben mindestens 3,652 m Kopffreiheit. Alle zehn geprüften Schwellen blieben frei.
- **Landungen.** In einer Zwischenfassung überholte die zu steile Gartenstiege beim Sprint von (31,97 / 0,99 / 17,36) in Richtung +Z die Figur. Sie landete bei 0 statt 2 m. Eine längere Steigung mit 4,50 m Lauftiefe sowie bündige Glas- und Handlaufkanten behoben das örtliche Problem. Der Rundgang über 950,2 m in 275,67 s endete bei 100 HP. Alle 18 Läufe waren rückwärts in beiden Richtungen passierbar. Die 288 geraden, schrägen und geländernahen Sprünge aus zuvor erspielten Zuständen erlaubten danach mindestens 0,69 m Rückweg. Weitere Proben deckten Balkon, Terrasse, Dachausgang, Steg, seitliches Gleiten am Terrassentisch und die offene Schiebeschwelle ab. Kein verbliebener allgemeiner Sprungfehler aus diesen Proben.
- **Küche und Galerie.** Die 1,28 m breite Wegverbindung vom Wintergarten durch Kräuterbank, Spülplatz und Anrichte zur Diensttreppe bleibt im alternativen Leitweg. 16 Strahlen von beiden Küchenposten zu stehenden und geduckten Zielpunkten endeten an der Insel. Die Glasfläche von x = 2,42 bis 7,51 und z = 5,22 bis 8,78 trug Martin über die Profilfugen bei 8 m. Vier senkrechte Treffertests endeten am Verbundglas. Im Spiel wurde dazu ein Schuss nach unten abgegeben.
- **Aufnahme.** Getrennte Versuche ab geprüften Zwischenständen sicherten das Original am Monitor im Schnitt, am Pult in der Regie und an der Bühne im Aufnahmeraum. Ein abgewandter Blick reichte an keinem dieser Orte. Auch die Rückseite des Schnittmonitors und das durch den hölzernen Paravent bei x = 8,99 verdeckte Pult lösten keine Sicherung aus. Nach dem ersten Beleg lautete das Ziel weiter Badesteg.
- **Mischwege.** Der Wechsel von der Garage über die Küche zur Diensttreppe mit Aussenabstieg erreichte den Bericht nach 381,3 m in 114,98 s. Über Garten und Küche zur Haupttreppe und über den Wohnbereich zurück waren es 556,9 m in 168,08 s. Beim vorzeitigen Besuch des Stegs blieb der Einsatz ohne Beleg aktiv. Es folgten die Rückkehr über Terrasse und Studio sowie der zweite Abstieg zum Bericht nach 528,0 m in 162,66 s.
- **Türen.** Genau 3f–3g und 5c–5g blieben stürmbar. Beide wurden regulär, leise und im Sprint bedient. Der erste Sturm bei Bedrohung ergab in 180 Echtzeittakten 0,525 s Weltzeit. Normaler Fokus hatte Vorrang. Durchgehen, Schliessen von der anderen Seite, erneuter Sturm ohne Bedrohung, Laden und Rückzug funktionierten ohne zweiten Türfokus.
- **Dienst.** Die 17 Posten verteilen sich mit 2 / 3 / 4 / 3 / 3 / 2 auf die Abschnitte. Alle 22 Personen einschliesslich der fünf Reservisten hatten zulässige Standorte. Kleinster Abstand 1,17 m. Die sechs Patrouillen absolvierten je zwei Runden. Der vorhandene Diensttest löst gezielt einen Melderreiz aus und prüft die anschliessende Bewegung. Die ersten Mitglieder von R1, R2 und R3 trafen dabei nach 77,2 / 9,2 / 17,5 s ein. Im offenen Frühbesuch erreichte R1 das Ziel nach 100,43 s. In echten Gefechten können die anderen Gruppen unterwegs ausfallen.
- **Geräusche.** Die Laufprobe protokollierte den Villa-Fernseher, Waschraum, Uhr, zwei Pegel für Regen und Wasser sowie einmal die unterbrochene Aufnahme und die um 3,69 s versetzte Regieantwort. Keine erneute Zürcher Reaktion und kein Waffenauftrag. Die leise Strecke alarmierte auch beim Übergang durchs Haus niemanden. Der Test misst die Aufrufe der Tonquellen. Die Verständlichkeit über echte Lautsprecher und die subjektive Lautstärke des knarrenden Parketts wurden nicht durch Hörpersonen beurteilt.
- **Speichern.** Zehn gesicherte Originalstände von beiden Normalwegen mit je fünf Kontrollpunkten liessen sich mit gültigem Stand, Türen, Vorräten, Waffen, Reserven und Nachweis laden. Neue Stände vor und nach der Sicherung wurden mit einem zweiten Leser verglichen. Tod an der Studiotür und Wiederaufnahme von Phase 5 mit 100 HP ohne vorweggenommenen Beleg bestanden. Der Bericht legte den nächsten Einsatz in Luzern mit leerem Nachweis an.

## Vorräte und Waffen

Die alten Kennungen bleiben stabil. Die Lager am Waldtor und im Dachflur wurden auf Möbel in 18 Räumen verteilt. Die Höhenschnittstelle trennt begehbaren Boden, Oberkante der Auflage und Griffpunkt. Easy enthält 21, Normal 18 und Hard 15 Objekte. Rang, Art und Mengenprofil blieben erhalten. Die Loge bekommt einen Schutzfund. Garage, Waschraum, Wohnküche, Familienbad und Bibliothek erhalten erreichbare Auflagen. In der Requisite und am Kofferboden stehen Ausrüstungskoffer. Seitengang und Bootshaus versorgen den Rückweg.

Der Versorgungsrundgang endete nach 822,3 m in 245,57 s. Alle 21 Objekte wurden von erspielten Standorten aus geprüft. Volle Lebens- und Schutzwerte führten korrekt zu keiner Entnahme. Von 200 Schuss am Seitengang wurden 140 entnommen. Nach dem Laden blieben 60. Der reguläre Tausch SG 550 gegen MP aus der Beute `4:drop` blieb nach dem Laden eindeutig. Im stillen Lauf blieben Schüsse und Alarm bei null.

**Grenze der festen Waffenverstecke.** In `mission.js`, `pickups.js`, `beute.js` und `save.js` ist die Verwendung fester Zusatzwaffenorte auf `swiss01` beschränkt. Die Koffer in 04 enthalten deshalb funktionierende Vorräte. Für frei platzierte, dauerhaft tauschbare Waffen in 04 müssten diese vier geschützten Systeme gemeinsam einen missionsabhängigen Ortskatalog mit Darstellung, Fokus, Tausch und Speicherprüfung unterstützen. Es gibt keine nachgebildete zweite Beuteverwaltung.

## Bildvergleich und Bedienung

Die [lokale Vergleichsgalerie](previews/meggen-04/index.html) zeigt alle 26 Blickpaare mit identischen Standpunkten und Blickzielen, einschliesslich Eingang, Küchenweg, Treppen von oben und unten, Glasboden, Studio, See und Rückblick vom Steg. Am Regler lässt sich jede Hälfte verschieben. Die 52 Bilder wurden in Chrome geladen und die Navigation bei 375, 844 und 1’152 Pixeln Breite geprüft. Die reinen Architekturaufnahmen verwenden normale Augenhöhe 1,65 m, 67° vertikales Sichtfeld, 1’152 × 648 Pixel und offene Türblätter. Sie dienen der Sichtprüfung. Für Abschlüsse, Kollisionen, Sicht und Vorräte laufen die jeweiligen Eingabetests mit Dienst und tatsächlichen Türzuständen.

| Ansicht | Vorher | Nachher |
|---|---|---|
| Waldtor und Auffahrt | [Bild](previews/meggen-04/vorher-waldtor.jpg) | [Bild](previews/meggen-04/nachher-waldtor.jpg) |
| Einfahrt zur Doppelgarage | [Bild](previews/meggen-04/vorher-garage.jpg) | [Bild](previews/meggen-04/nachher-garage.jpg) |
| Diensttreppe von unten | [Bild](previews/meggen-04/vorher-wende.jpg) | [Bild](previews/meggen-04/nachher-wende.jpg) |
| Wintergarten zur Küche | [Bild](previews/meggen-04/vorher-kueche.jpg) | [Bild](previews/meggen-04/nachher-kueche.jpg) |
| Galerie und Verbundglas | [Bild](previews/meggen-04/vorher-glasboden.jpg) | [Bild](previews/meggen-04/nachher-glasboden.jpg) |
| Bibliothek zum Balkon | [Bild](previews/meggen-04/vorher-bibliothek.jpg) | [Bild](previews/meggen-04/nachher-bibliothek.jpg) |
| Sturmtür im Dachflur | [Bild](previews/meggen-04/vorher-studiotuere.jpg) | [Bild](previews/meggen-04/nachher-studiotuere.jpg) |
| Terrasse zum Wasser | [Bild](previews/meggen-04/vorher-terrasse.jpg) | [Bild](previews/meggen-04/nachher-terrasse.jpg) |
| Aussentreppe von unten | [Bild](previews/meggen-04/vorher-aussentreppe.jpg) | [Bild](previews/meggen-04/nachher-aussentreppe.jpg) |
| Badesteg zurück zur Villa | [Bild](previews/meggen-04/vorher-badesteg.jpg) | [Bild](previews/meggen-04/nachher-badesteg.jpg) |

Für die Bildzeit folgten auf vier Aufwärmbilder je elf Messungen mit synchronem Pixelabruf. Der Median der 26 Kameramediane stieg **von 6,6 auf 8,5 ms**, der langsamste Kameramedian von 9,6 auf 9,8 ms. Der Median der sichtbaren Dreiecke stieg von 186’136 auf 233’916. Entfernte Vegetation und Heckenkronen wurden vereinfacht, doppelte Pfosten des allgemeinen Glasmodells entfernt. Die Wasserreflexe brauchen keinen zusätzlichen Spiegelpass. Der Mehraufwand bleibt messbar. Die Messung in Chrome mit ANGLE und D3D11 ist kein Bildratenversprechen für Gefechte oder Telefone.

[Mobiles HUD im Wintergarten](previews/meggen-04/mobil-wintergarten.jpg) · [Mobiles HUD an der Studiotür](previews/meggen-04/mobil-studio.jpg)

Playwright führte die echten Eingabepfade in einem getrennten Chrome-Kontext je Variante aus. Getestet wurden Tastatur und Maus im Ziehmodus, Touch mit 844 × 390 Pixeln und Mehrfingergesten sowie ein virtueller Standard-Controller über die Gamepad-API. Alle drei bedienten die Studiotür kurz, gehalten und mit Sprint, wechselten die Waffe und drehten die Kamera vom abgewandten Blick bis zur Aufnahme im Schnitt. Das Testfenster taktet die normale Simulation kontrolliert. Die Eingaben für beide Sturmtüren und die übrigen Sicherungsorte wurden zusätzlich mit `step` geprüft. Kein physisches Touchgerät oder Gamepad, keine vollständige manuelle Kampagnenrunde und keine Messreihe mit Erstspielern.

## Dateien und Konfliktstellen

| Datei | Ausschliesslich betroffener Bereich |
|---|---|
| `swiss-villa.js` | Vorhandene Küche, Pforte, Paravent und Laden bleiben im Einstieg. Die neuen Meggen-Module folgen dem bisherigen Aufruf in Fall 4. |
| `swiss-meggen-haus.js`, `-park.js`, `-stiegen.js`, `-wohnen.js`, `-funde.js` | Eigene Bau-, Material-, Einrichtungs- und Funddaten einschliesslich lokaler Kollisionskörper. |
| `swiss-bau.js` | Ein Aufruf nach der Brieföffnung in Fall 4, sobald Wände, Türen und Glasboden existieren. |
| `swiss-requisiten.js` | Ein Aufruf nur für 04 am Ende von `einrichten` nach dem Stellplan. |
| **`swiss-fundplan.js`** | **Ein Anschluss für 04 am Ende von `depotsUndExtras` direkt nach Kloten.** Ergänzt aufgelöste Ortsdaten je stabiler ID. Keine Änderung der benachbarten Budgetzeilen. |
| `swiss-kulisse-orte.js` | Das frühere `meggen` mit doppelter Landschaft und alten Glaskernen wurde durch den Import und Aufruf von `villaBild` für 04 ersetzt. |
| `swiss-ortsbau.js` | Alte Tordetails im Villenblock entfallen. Die Standardpfosten überspringen nur die eigens gerahmten Meggener Scheiben. |
| `swiss-kulisse.js` | Import und Auswahl des lokalen Lichteinfalls in `haut` nur für 04. |

Plan, Atlas, Dienstplan, Tonbedingungen, Bewegung, Fokus, Kamera, Schadenssystem, Waffen, Spielstand und Skripte der anderen Missionen blieben unverändert. Es gibt keine neue Sprecheraufnahme, kein zusätzliches Ziel und keine Änderung an Martins Beruf, Ted, Adlerauge oder der Reihenfolge. Keine gemeinsame Vorschau, Tabelle oder bestehende Testdatei wurde überschrieben.

## Prüfungen wiederholen

Aus `fehldruck/` mit Node.js 24. Für die Browserprüfungen muss der eigene Server im Repository auf Port 8220 laufen. Die Bildprobe verwendet das lokale Three.js. Das Prüfmodul kann die Node- oder die im Python-Paket mitgelieferte Playwright-Installation verwenden.

```powershell
node tests/swiss-weg.mjs 4 0,1 normal
node tests/swiss-weg.mjs 4 0,1 easy,normal,hard
node tests/meggen-plan.mjs
node tests/meggen-stiegen.mjs
node tests/meggen-park.mjs
node tests/meggen-wohnen.mjs
node tests/meggen-funde.mjs
node tests/meggen-dienst.mjs
$env:MEGGEN_STAND = Join-Path $env:TEMP ('meggen-' + [guid]::NewGuid())
node tests/meggen-einsatz.mjs
node tests/meggen-browser.mjs eingabe $env:MEGGEN_STAND
```

Die Routenvergleiche brauchen keine persistenten Testdaten. Für die Browserbedienung schreibt `MEGGEN_STAND` die erspielten Zwischenstände. Mit `MEGGEN_ALT` als Pfad zu einem entpackten `fehldruck/` des genannten Ausgangscommits lassen sich über `node tests/meggen-bestand.mjs` Vergleichsstände nochmals einspielen. Ein Verzeichnis mit den zehn ursprünglichen Exporten kann alternativ als erstes Argument dienen. `node tests/meggen-browser.mjs bilder vorher` und `node tests/meggen-browser.mjs bilder nachher` schreiben gezielt die Vergleichsfotos der Mission. `meggen-bilder.mjs` liefert dazu die Kameras.

Bestanden haben auch `swiss-dienst-villa`, `swiss-dienst-runden 4`, `swiss-dienst-wege 4`, `swiss-geometrie`, `swiss-sicht`, `swiss-stand`, `swiss-einrichtung` und `swiss-schall` aus den bestehenden Tests. Die szenischen Einzelprüfungen des Bestands enthalten teils definierte Anfangssituationen. Die Wegzeiten und die neuen Spielerproben stammen aus regulären Durchgängen oder deren geprüften Speicherständen.

### Drei offene gemeinsame Testmeldungen

1. `tests/swiss-fundorte.mjs:91` meldet im neuen Stand `swiss04/Waldtor/hp fehlt Boden`. Die alte ID bezeichnet das Seitenfach der Wohnküche. Der Test erwartet ausserhalb von Zürich eine begehbare Bodenplatte exakt auf Fundhöhe. Der Boden liegt bei 4,00 m, die Auflage bei 4,985 m und der Griff bei 5,09 m. Der lokale Test prüft alle drei Höhen getrennt. Für einen gemeinsamen Folgeschritt sollte die Auflagenprüfung anhand vorhandener Trägerdaten gewählt werden. Kein künstlicher Boden wurde in den Schrank gezogen.
2. `tests/swiss-zugang.mjs:57` zählt bereits im unveränderten Ausgangsstand 390 statt der fest eingetragenen 375 Räume. Beide Versionen melden `Zugangsproben 390 []`. Die Fehlerliste für die Erreichbarkeit ist leer. Die gemeinsame Gesamtzahl muss nach Zusammenführung neu geprüft werden.
3. `tests/swiss-strahl.mjs:30` stoppt in beiden Versionen bei `swiss02 #1499` im Gepäckgang. Der Index liefert 24 m, die Vollsuche 3,7166 m. Für 04 wurde der identische Vergleich in einer temporären Kopie auf den vierten Schleifendurchlauf eingegrenzt. Alle 5’202 Kontaktvergleiche stimmten überein. Der Klotener Befund bleibt beim zuständigen Arbeitslauf.

### Für den später vereinten Stand vorgemerkt

Erst die Bewegungskorrekturen aus 01 prüfen, dann 02, 03 und 04 abschnittsweise übernehmen. Im Konflikt die vier Missionsfälle, Importe und Fundlisten getrennt erhalten. Den gesamten Weg ab Zürcher TV und Waffenaufnahme über Kloten und beide Fahrzeuge im Mittelland bis zum Waldtor fahren, danach beide Villenwege bis Luzern spielen. Zürcher Hoftreppe, Klotener Galerien, Werkstattgalerie und beide Villenkerne erneut mit Sprüngen prüfen. Am zweiten Fernseher dürfen weder «NEI!» noch der Zürcher Waffenauftrag erneut starten. Ausrüstung, entnommene Vorräte und Kontrollpunkte getrennt pro Kapitel abgleichen. Dieser verbundene Lauf war im isolierten Auftrag nicht vorgesehen und wurde nicht ausgeführt.
