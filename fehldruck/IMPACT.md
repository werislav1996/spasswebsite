# FEHLDRUCK · Treffer, Verletzungen und Zerstörung

**[5.6 · Treffer und Folgen](UPDATE-5.6.md)** beschreibt die aktuelle Trefferberechnung, Wunden, Bergung und Wiederholung für 142 Grundmodelle und vier Unterläufe. [5.5 · Uncut, Gegnerreaktionen und Trefferlabor](UPDATE-5.5.md) führte die höchste Detailstufe ein. [5.4 · Trefferfolgen und Waffenvergleich](UPDATE-5.4.md) führte den Vergleich ein. Das [Trefferlabor 5.3](UPDATE-5.3.md) dokumentiert die erste Fassung. Zum Vergleich sind die Stände [5.2 · Treffer, Feuer und Stürze](UPDATE-5.2.md) und [5.1 · Treffer und Rettung](UPDATE-5.1.md) dokumentiert. Die Fassung 5.1 umfasst 138 Modelle. Sie ergänzt die sieben Schadenszonen um 15 genauere Kontaktstellen, die Bergung am Boden und eine eigene Mischung für Schmerzlaute. Die nachfolgenden Messwerte und Aufnahmen dokumentieren frühere Entwicklungsstände.

[Waffen-Update 3.0](WAFFEN-UPDATE-3.0.md) ergänzt 67 Trefferprofile. Die aktuelle Abstimmung für alle 87 Grundmodelle mit direkter Schussbahn steht in [impact-profile.js](impact-profile.js).

Stand der lokalen Abnahme vom 22. Dezember 2026 auf `codex/fehldruck-werksschutz-2112`. Grundlage ist `f87d249` mit allen zwölf SWISSMAN-Missionen. Die vorhandenen Profile für Schaden, Feuerrate, Magazin und Sprengradius bleiben massgebend.

[Spielkamerabilder und Protokolle](previews/impact/index.html) · [Alle 88 Node-Prüfaufrufe](previews/impact/testlaeufe.txt) · [Darstellung und Reproduktion](IMPACT-BILD.md) · [Sturzphysik](IMPACT-PHYSIK.md) · [Einrichtung und Bruch](IMPACT-UMGEBUNG.md)

## Drei Spielproben

1. **Beintreffer und Bodenpistole.** Unter **Üben** in der Pause den Spielerschaden abschalten. Die Streife mit MP und Holster im Westlager am Durchgang zwischen den Containern abpassen. Mit der Korrex 9 zweimal auf dasselbe Knie schiessen. Nach dem ersten Kontakt knickt das Bein kurz ein, nach dem zweiten sinkt die Wache zu Boden. Ihre MP fällt. Bleibt die Sicht offen, zieht sie die Pistole. Hinter die niedrige Kiste **MR / 71** gehen und wieder seitlich hervortreten. Auch wenn der Kopf noch sichtbar ist, kann die Kante den tieferen Lauf sperren.
2. **Waffenarm.** In **Optionen → Comicgewalt** die Stufe **Voll** wählen. Im Hof mit dem Mausrad die **Barrett M82** ziehen. Einer frischen Wache von vorn auf den von dir aus linken, äusseren Ärmel zielen. Das ist ihr rechter Arm. Mit **Z** lässt sich der Moment verlangsamen. Für den Kopfvergleich eine neue Wache wählen. Die normalen 85 Lebenspunkte überstehen einen ungeschützten direkten M82-Treffer nicht.
3. **Büro.** Im Sondereinsatz **Hochhaus** mit dem Lift auf **20 · Direktion** fahren. Im Westbüro aus mehreren Metern Entfernung auf die Scheibe neben dem Holztisch zielen. Eine Granate an das Glas werfen. Tisch, Stuhl, Dose und Flasche beobachten. Der erste Druckstoss wird noch durch die Scheibe abgeschirmt. Die nächste Explosion wirkt durch die Öffnung. Für die Treppenprobe einen liegenden Körper am Absatz mit einer zweiten Explosion erreichen. Die genauen Kamerastandorte und Objektkennungen stehen in [IMPACT-UMGEBUNG.md](IMPACT-UMGEBUNG.md).

## Balance zum Zeitpunkt der Abnahme

Die folgenden Werte bezeichnen lokale Belastung pro ungeschütztem Volltreffer. Links und rechts werden aus Sicht der Wache geführt. Die Prozentwerte beschreiben den gewählten Anteil an überzeichneter Wucht. Sie sind keine Trefferwahrscheinlichkeiten.

| Waffen-ID oder Ladung | Belastung | Arcade-Anteil |
| --- | ---: | ---: |
| pistol, compact, dual, shield | 55 | 10 % |
| mp, mp5, uzi | 50 | 20 % |
| revolver, eagle | 105 | 50 % |
| carbine, sg550, akm | 70 | 30 % |
| lever | 100 | 50 % |
| lmg | 75 | 30 % |
| pump, double, rotation | 20 je Korn, höchstens 130 je Patrone und Zone | 60 % aus der Nähe |
| slug | 125 | 60 % |
| rifle, fern | 135 | 50 % |
| m82 | 180 | 75 % |
| gatling | 60 | 75 % bei Dauerfeuer |
| bow | 64 | 20 % |
| nail | 34 | 10 % |
| rivet | 84 | 35 % |
| grosse Rakete | zonenweise Druckabnahme aus `sprengprofil` | 85 % als Gestaltungsziel |

Bei 1 beginnt die kurze Reaktion, bei 40 die dauerhafte Einschränkung und bei 100 der Funktionsverlust. Der lokale Wert endet bei 180. Streifwinkel, abgefangener Schaden, Durchschuss und Entfernungen über 24 Meter dämpfen ihn. Eine Abtrennung setzt einen entsprechend schweren Einzelkontakt, einen gebündelten Fächer bis sechs Meter oder mindestens 118 Punkte exponierten lokalen Druck voraus. Die besondere Kopfreaktion benötigt den bestätigten Tod und den direkten schweren oder explosiven Kontakt oder mindestens 155 Druck am tatsächlich freien Kopf. Bei normalen leichten Folgetreffern bleibt es beim Funktionsverlust. Eine Kopfbedeckung und das schützende Duellvisier haben unterschiedliche Funktionen.

Die Korrex verbraucht im normalen Hofversuch zwei Patronen. Aus 85 LP werden 48 und 11, die Belastung desselben Beines steigt von 55 auf 110. Je ein Treffer pro Seite ergibt zweimal 55. Die Seitenwaffe der Gewehrschützen enthält sechs Schüsse und sechs in Reserve. Ein Posten mit eigener Kurzwaffe behält deren Bestand. Der Sturz dauert 0,51 Weltsekunden. Der Griff zur Reserve überlappt ihn und dauert 0,80 Sekunden, die Zielaufnahme am Boden weitere 0,44 Sekunden. Nach dem Schuss folgen 1,45 Sekunden Erholung. Der Magazinwechsel dauert 1,73 Sekunden und braucht beide Hände. In der [Desktop-Bildfolge](previews/impact/desktop/protokoll.json) fällt der erste Gegenschuss bei 1,725 Sekunden nach Szenenbeginn.

## Umsetzung und Suchanker

| Etappe | Dateien und Suchanker | Prüfbefund |
| --- | --- | --- |
| 1 · Treffer | `impact-pose.js` mit `koerper`, `schnitt`, `grob`. `combat.js` mit `aimHit`, `contactHit`, `injure`, `outgoing`. `impact.js` mit `treffer`. `flugbahn.js`, `schwer.js`, `space.js`, `mission.js` | Die nächstliegende Kapsel konkurriert mit Wand und Schild. Das relative Geschosssegment berücksichtigt die Zielbewegung. Projektil, Zielgeneration, Material, Weltkontakt, Richtung, Zone, Last und Impuls sind pro Wache nachvollziehbar. Trefferzahl und LP bleiben bei der bestehenden Abrechnung. |
| 2 · Wachdienst | `impact-dienst.js` mit `verletzt`, `ziehen`, `loeschen`. `impact.js` mit `reaktion`. `dienst.js` mit `issuedGun`, `heldDuty`, `emptyHanded`. `dienst-hilfe.js`, `dienst-trupp.js`, `dienst-taktik.js`, `dienst-einsatz.js`, `swiss-dienst.js` | Gehfähigkeit, Hände, Holster und Aktion sind getrennt. Auge und Mündung werden separat geprüft. Die Bodendrehung ist auf 1,33 rad/s begrenzt. Mit einem Arm endet das Feuer beim leeren Magazin. Die Aufgabe in swiss04 hat Vorrang. |
| 3 · Physik | `dienst-sturz.js` mit `fallUebergabe`, `fallAuswahl`, `druckstoss`, `bodyStep`. `impact-gelenke.js`, `impact-kontakt.js`, `impact-teile.js`, `assignments.js`, `schicht-lage.js`, `fahrbetrieb.js` | Sechs detaillierte Körper, darüber drei tragende Kontakte pro weiterem Körper. Ruhepose, Treppe, Geländer, Glas, Waffen und Lift wurden mit echten Weltzeitschritten geprüft. |
| 4 · Brand und Sprengung | `wirkung.js` mit `igniteTarget`, `advanceEffects`, `validEffects`. `combat.js` mit `explode` und `fly`. `impact.js` mit `exponiert` | Druck auf vorhandene Körper und lose Teile läuft vor neuem Schaden und Umgebungsbruch. Sieben Sichtproben gewichten die Exposition. Feuer bleibt an einer Kleidungszone. Nach dem Tod läuft nur die optische Glut aus. Fokus, Pause und Laden nutzen die vorhandene Weltzeit. |
| 5 · Umgebung | `environment.js` mit `impact`, `blastDamage`, `folgebrand`. `einrichtung.js`, `world-damage.js`, `world-einrichtung.js`, `layout.js`, `extras.js`, `swiss-karte.js`, `swiss-wege.js` | Risse, Öffnungen, kippende Möbel, stromlose Geräte, lose Auflagen und Wracks teilen ihren Zustand mit Kollision und Speicherprüfung. In swiss04 sind nur die beiden ausgewiesenen Sturmtüren freigegeben. |
| 6 · Darstellung und Bestand | `actors.js`, `impact-modell.js`, `dienst-gesichter.js`, `fx.js`, `strip.js`, `hud.js`, `beute.js`, `training.js`, `impact-bestand.js`, `save.js`, `swiss-lauf.js`, `schicht-bestand.js`, `zug-bestand.js` | Alle drei Darstellungsstufen erzeugen bei denselben Eingaben denselben Spielzustand. Die vorhandene Klangbündelung in `trefferklang.js` ordnet Kornfolgen einer Patrone zu. Der ursprüngliche Waffenbesitz bleibt nach dem Wechsel zur Pistole nachweisbar. |

Die übrigen Anschlüsse der Umgebung liegen in `druck-ereignisse.js` bei `redaktionGlas`, in `lauf.js` bei `sonderbewegung` und in `swiss-welt.js` bei `bruchSpur`. `world-arbeitsplatz.js` und `world-props.js` verwenden `schirmbruch`. In `world-extras.js` bindet `regalBild` die Regale an den Objektzustand. `world-nebenwege.js` synchronisiert in `serviceWing` Türblatt und Durchgang.

### Speichern und Vergleich mit älteren Fassungen

`alteVerletzung` übernimmt nur dokumentierte Seiten aus alten `sever`-Objekten. Ein früheres Wahrheitsflag ohne Seiteninformation erzeugt kein neues Teil. In älteren Abschlussständen mit `dead = -1` für den bereits besiegten Korrektor liefert `victoryAt` die dokumentierte Zeit. `validImpact` und `validateFalls` prüfen Funktion, Besitz, Bewegungen und Generation. Die Höhengrundlage `eye` gehört weiter zum aufrechten Dienst und zum Ducken. Das tatsächliche Auge beim Sturz und am Boden kommt aus der gespeicherten Haltung über `space.eyes`. Gleiches gilt für die Zielhilfe.

Der allgemeine Grenzwert bleibt bei 260 000 Zeichen. Die Depotprobe mit 27 Wachen, Helm, losen Teilen und noch laufender Bewegung ergab 123 540 Zeichen. Für SWISSMAN bleibt die eigene Grenze von 1 350 000 Zeichen bestehen. Weder Partikellisten noch Audioquellen oder Three.js-Objekte werden gespeichert. Der Archivstand, die Kampagne und die Reservebesetzung bleiben getrennt.

Die präziseren Trefferflächen ersetzen in `tests/flugbahn.mjs` die obere Zylinderkante durch Scheitel- und Schulterkappe. `tests/dienst6.mjs` prüft den tatsächlich hervorschauenden Ellenbogen hinter Papier. `tests/trefferklang.mjs` zielt unter der Stützhand auf die Platte. `tests/schwer.mjs` führt die Salve der gesunkenen Pose nach. Der Helmtest verwendet die Weltzeitschritte der getrennten Physik. Die Schutz-, Munitions- und Trefferprüfungen bleiben erhalten.

## Spielproben und Testbefehle

Die Kommandos laufen ab der Repository-Wurzel. Für die Chrome-Proben werden Python, Playwright und Chrome benötigt. Der lokale Server der Tests stellt das Spiel und die mitgelieferten Assets bereit.

| Probe | Befehl | Ergebnis |
| --- | --- | --- |
| A01 bis A05 | `node fehldruck/tests/koerper.mjs` | Bestanden. Reale Abzüge und Munitionsverbrauch, getrennte Seiten, Schüsse über der liegenden Figur, Auge frei bei verdeckter Mündung, Schrot auf Abstand und vier M82-Treffer auf frische Posten. |
| A06 | `node fehldruck/tests/impact-serie.mjs` | Bestanden. 130 je Zone und maximal 6,7 Wucht beim Fächer. Akimbo und vier Rohre getrennt. Bei 30, 60 und 120 Hz in je zehn Sekunden Gatling 113 Schüsse, 110 Kontakte, 312 heisse Takte, maximal 6,6 Wucht. Die Serie benutzt ein Messziel mit erhöhten LP. |
| A07 | `node fehldruck/tests/impulse.mjs` | Bestanden. Zehn Körper, Wiederanlauf, Treppe, Wand, Glas, Geländer, Lift, Ausrüstung und unveränderte Bilanz. |
| A08 | `node fehldruck/tests/wirkung.mjs` und `node fehldruck/tests/brandstellen.mjs` | Bestanden. Brand- und Gasprofile, Dragon’s Breath, Feuerfront, Flug und Fokus. |
| A09 | `node fehldruck/tests/impact-umgebung.mjs` | Bestanden. Scheibe vor und nach dem Bruch, Deckung, Gehwege, Möbel und Auflagen, Anzeigen, Türen, Kettenzündung und Wracks. |
| A08, A10, A11 | `node fehldruck/tests/impact-bestand.mjs` | Bestanden. Pause, Nachbrand, gespeicherte Rolle, frühere Einschränkung nach dem Löschen, Beute, alte Schnitte, Wiederbesetzung, ungültige Daten und Vorrang der Kapitulation in swiss04. |
| A10, A12 | `node fehldruck/tests/impact-modell.mjs` | Bestanden. Die Darstellung wurde im laufenden Treffer und am selben Körper getauscht. Ein identischer Eingabestrom ergab dieselben Figuren, Waffen, Schüsse, Statistik, Deckung und Energie in allen drei Stufen. |
| A11 | `node fehldruck/tests/swiss-folge.mjs` und `node fehldruck/tests/stufen.mjs` | Alle zwölf [Kampagnenmissionen](previews/impact/swiss-folge.json) mit 48 Zwischenständen und alle 84 Fahrten auf drei Schwierigkeitsstufen bestanden. Die 3 217,02 Sekunden der Kampagne sind simulierte Spielzeit eines automatisierten Eingabelaufs. |
| A12 | `python -B -X utf8 fehldruck/tests/impact.py --gpu --shots previews/impact --vorher "$env:TEMP\fehldruck-vor-impact-f87d249\fehldruck"` | Desktop und emuliertes Querformat bestanden. 124 Aufnahmen im vollständigen lokalen Vergleich, 51 ausgewählte Originalbilder in der [Galerie](previews/impact/index.html). |

Im Ausgangsstand `f87d249` bricht der alte Effektcode beim ersten Scheibenschaden im Hochhaus ab. Der Kartenindex berücksichtigte die geerbten Einträge nicht. Der alte Hochhauslauf liefert deshalb das Ausgangsbild. Für die komplette Explosionsfolge vor und nach dem Umbau dient die Redaktion. Der aktualisierte Stand liefert beide Orte.

Die folgenden Regressionen liefen vor und nach der Umsetzung erfolgreich. Der friedliche Lauf erreichte den Abschluss. In `tests/revier.mjs` markieren die vorbereiteten K.-o.-Fälle jetzt auch den Zeitpunkt und `ko`. In `tests/sonderwege.mjs` öffnet ein echter Treffer die Sicht vom Pult zum Abstellgleis. `tests/kulissen.mjs` prüft die nächste Kollisionsfläche von Bildschirm, Regal und Kleinteilen. Im Hafen muss der Spieler beim Nachladen und Schiessen auf seine Deckung achten. Die acht Granaten aus `tests/arsenal.mjs` zerstören bereits mit dem ersten Treffer das hohe Regal. Der Test wechselt zwischen echten Schusspositionen und prüft zusätzlich den Bruch.

```powershell
foreach ($suite in 'soldaten','werksschutz','dienst','taktik','training','beute','kontrollpunkt','fokus','physik','umgebung','weapons','sondereinsaetze') {
    node "fehldruck/tests/$suite.mjs"
    if ($LASTEXITCODE) { throw $suite }
}
node fehldruck/tests/route.mjs leise --friedlich
python -B -X utf8 fehldruck/tests/soldaten.py --gpu --shots previews/soldaten
python -B -X utf8 fehldruck/tests/browser.py --gpu
```

## Leistung und Speicher

Gemessen auf demselben Windows-Rechner mit Chrome 159.0.8154.108, ANGLE über Direct3D 11 und AMD Radeon 740M. Das zweite Profil emuliert Touch und das mobile Querformat im Desktop-Chrome. Beide Profile nutzten die Grafikkarte. Die Ergebnisse erlauben keine Aussage zur Bildrate eines physischen Telefons oder eines Software-Renderers.

Der Vergleich setzt für beide Spielstände dieselben Kontakte und Granaten im laufenden Hauptloop. Je neun Runden wechseln über das Menü zwischen Übungshof und Hochhaus. Die Zeitmessung umfasst pro Profil 972 aktive Bilder nach dem jeweiligen Aufwärmen. Der Archivserver ergänzt in der alten Fassung nur den lesenden Zugriff auf die Zahl aktiver Partikel. Die Maxima sind Stichproben im Abstand von drei Bildern.

| Fassung und Fenster | Median | P95 | Körper mit voller Simulation | Partikel | Audioquellen | JS-Heap je Hochhausbesuch in MiB |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| [Vorher](previews/impact/last-vorher.json) 1366 × 768 | 16,7 ms | 16,8 ms | 2 | 63 | 26 | 397 / 408 / 390 |
| [Aktuell](previews/impact/last-nachher.json) 1366 × 768 | 16,7 ms | 16,9 ms | 3 | 93 | 16 | 397 / 412 / 427 |
| Vorher 740 × 360 | 16,7 ms | 16,9 ms | 2 | 63 | 22 | 390 / 405 / 404 |
| Aktuell 740 × 360 | 16,7 ms | 16,9 ms | 3 | 93 | 17 | 387 / 401 / 420 |

Im [Dauerlauf mit 24 Runden](previews/impact/last-dauer.json) wurden je 2 592 Bilder gemessen. Der Median blieb bei 16,7 ms. P95 betrug 16,8 und 17,0 ms. Die acht Hochhausbesuche hatten durchgehend 1 217 bzw. 1 245 Geometrien und 21 Texturen. Der noch nicht bereinigte Heap stieg von 401 auf 469 bzw. von 387 auf 476 MiB. In einer getrennten [Kontrollmessung mit expliziter Speicherbereinigung im Menü](previews/impact/last-gc.json) lagen nach dem ersten Kartenwechsel beide Profile über neun weitere Menübesuche bei 212 bis 213 MiB. Das misst den JavaScript-Heap, der gesamte Prozess- und Grafikspeicher ist darin nicht enthalten.

```powershell
python -B -X utf8 fehldruck/tests/impact-last.py --gpu --root "$env:TEMP\fehldruck-vor-impact-f87d249"
python -B -X utf8 fehldruck/tests/impact-last.py --gpu
python -B -X utf8 fehldruck/tests/impact-last.py --gpu --rounds 24
python -B -X utf8 fehldruck/tests/impact-last.py --gpu --rounds 12 --gc
```
