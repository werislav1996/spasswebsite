# Swissman · Gegner, Türen, Waffenbeute und Versorgung

Stand vom 22. Dezember 2026. Ausgangspunkt war die veröffentlichte Fassung `7a1d8c9` von FEHLDRUCK. Die Regeln gelten für **Operation Alpenrot**. Die übrigen Spielmodi behalten ihre bisherigen Reichweiten, Beutemengen und Suchzeiten.

[Alle 72 Routen und Bestände](SWISSMAN-ROUTENBILANZ.md) · [Fundorte pro Stufe](SWISSMAN-FUNDORTE.md) · [Waffentabelle und Kompatibilität](SWISSMAN-BEUTE.md) · [Verfolgungsprotokoll](SWISSMAN-VERFOLGUNG.md)

## Was beim Spielen auffällt

- Eine geschlossene Tür gewinnt Zeit. Die erste mobile Wache geht zur Klinke, dreht sich, greift zu und wartet auf das Türblatt. Hinter ihr staffelt sich die Gruppe. Wer ausser Sicht leise abbiegt, kann die Verfolger abschütteln.
- Eine laute Waffe weckt örtlichen Verdacht, auch wenn ein Gegner schiesst. Ein abgeschlossener Funkspruch kann eine Reserve in Bewegung setzen. Eine blosse Schallquelle zählt weder als bestätigte Sichtung noch als Abschnittsalarm.
- Bei **X** oder **↻** wechselt das Ziel zwischen Tür, Waffe und Vorrat. **F** oder die Aktionstaste bestätigt. Die Wechselvorschau nennt Modell, Ladung, Reserve, Platz und bisherige Waffe. Automatische Munition und kleine Verbände oder Platten lassen sich getrennt einstellen.
- Wer ein normales Set bei 92 Gesundheit benutzt, erhält 8 Punkte. 32 bleiben liegen. Auch die Bestände an einem gemeinsamen Depot bleiben einzeln erhalten.
- Während der Fernsteuerung in Kapitel 10 schliessen und verriegeln die drei vorhandenen Türen zur Fernstation. Die normale Kollisionsprüfung bleibt aktiv. Kämpft im Raum noch eine Wache, warnt das Pult vor der Übernahme. Beim Aufstehen gibt es die Türen wieder frei. Diese Ergänzung entstand aus dem Geleittest, in dem der Spieler während der gebundenen Wärmebildansicht wehrlos unter Beschuss geriet.

## Wie die Wachen entscheiden

`swiss-verfolgung.js` hält Sichtung, Richtung, Höhe, zuletzt beobachteten Durchgang, Geräusch und Meldung pro Person fest. Alle Positionen werden zum Zeitpunkt der Beobachtung kopiert. Zwischen den Sichtproben unterbindet eine neue Verdeckung eine frische Zielaufnahme. Eine bereits angekündigte erste Kugel kann in die Deckung einschlagen. Der verdeckte Spieler wird dabei nicht weiter anvisiert. Nachfolgende Kugeln einer Salve benötigen wieder eine freie Linie.

`swiss-wege.js` trennt das begehbare Netz von Wasser-, Seil- und Luftwegen. Der Abgleich mit dem Boden geschieht einmal pro Karte. Beim Planen zählen erreichbare Anschlüsse, dreidimensionale Strecke, Türen und reale Blockaden. Kurze Umwege bewahren die Türnummer. Ankunft, Rückkehr, Flanke und Suche berücksichtigen Höhe und begehbare Verbindung. Nach 5,4 Sekunden ohne Wegfortschritt sichert die Wache den erreichbaren Zugang. Ansonsten richtet sich die Frist nach dem verbleibenden Weg einschliesslich der Bedienzeiten.

Die Suche beginnt bei Ankunft. Bei einem gemeinsamen unbestätigten Hinweis übernehmen in der näheren Gruppe auf Leicht bis zu eine und sonst bis zu zwei geeignete Wachen die Verfolgung. Andere sichern Zugänge. Eine eigene Sichtung, ein bereits laufender Einsatz oder eine besondere Rolle kann das Verhalten ändern. Deckung, versetzter Magazinwechsel, Flankenwechsel und Rückzug berücksichtigen Zustand und Partner. Die Fernstation, die Kabelwachen und der Rückzug des Kommandanten bleiben an die Missionslogik gebunden. Ein unbeteiligter Posten hinter der Trennwand zur Bühne hält die Sendung nicht auf.

### Zürcher Abnahme

Im Eingabelauf sieht eine reguläre Streife den Spieler. Dieser schliesst die Türen 7 und 8 und hinterlässt beim Abstieg zwei hörbare Schüsse. Die Wache passiert Küche, Diele, Stockflur und Treppenhaus und steigt über beide Wendepodeste von 12 auf 4 Meter ab. Auf Normal beginnt sie die Öffnungen nach 3,61 und 5,83 Sekunden aus 1,16 und 1,15 Metern. Die Wiederentdeckung gelingt nach 21,93 Sekunden. Beim Öffnen und auf dem Podest wurde gespeichert und der geladene Zustand weitergespielt.

Beide Treppen, beide Laufrichtungen und alle drei Stufen ergeben zwölf erfolgreiche Wiederentdeckungen. Im Gegenversuch ohne Schüsse führen zwei unterschiedliche verdeckte Spielerwege pro Stufe zu identischen Hinweisen, Wegpunkten, Blickrichtungen und Positionen der Wache bis zum Rückweg. Die gemessene Suche dauert 6, 10 oder 15 Sekunden. In Kloten braucht die direkt unter der Galerie gestartete Streife 22,27 Sekunden für den echten Weg. Weitere Prüfungen decken Gegenverkehr, erneutes Schliessen vor dem Nachfolger, Ausfall des Öffners, einen hinkenden Nachfolger, blockierten Lift, Umwege und Sackgassen ab. Der [Einzelbericht](SWISSMAN-VERFOLGUNG.md) enthält die Zeiten pro Ort und die Grenzen der isolierten Versuche.

## Schall und Alarm

Der Schuss wird einmal pro Abzug an der Mündung gemeldet, auch bei feindlichem Schrot und bei fliegenden Geschossen im Fokus. Verschluss, Einschlag, Glas, Schritte und Türgriff haben eigene Reize. Der Schütze scheidet als Hörer seines Schusses aus. Schwächere Einschläge verdrängen den stärkeren Schuss nicht. Bei einer Salve zählt die jüngste Kugel für die Bereitschaft. Eine zugeschlagene Tür auf der bereits verfolgten Route bestätigt den Weg, ohne die Klinke zum Endziel zu machen.

| Art | Freie Hörweite in Metern |
|---|---:|
| Gedämpfte Schüsse | 8–30 |
| Pistolen und Revolver | 44–55 |
| MP | 55–63 |
| Gewehre | 77–91 |
| Flinten | 77–86 |
| MG und Gatling | 111–119 |
| Präzisionsgewehre | 110–148 |
| Explosive Wirkung | 100–220 |

`swiss-schall.js` sortiert ausserhalb des Radius liegende Personen vorab aus. Für die übrigen vergleicht es den durch Material und Türstellung gedämpften direkten Weg mit einem gemeinsamen, begrenzten Durchlauf durch den Gebäudegraphen. Glas kostet weniger als Beton. Offene Treppen verbinden Etagen. Die Villa hat zusätzliche abschnittsabhängige Dämpfung. Motoren und andere Umgebungsgeräusche wirken über `soundscape.js`. Die Menülautstärke geht nicht in die Rechnung ein. Bei raschem Feuer bleibt die Dämpfung naher Schallwege bis zu 0,23 Sekunden wiederverwendbar. Bewegte Türen, ein Bruch oder deutliche Ortswechsel erzwingen eine neue Probe.

Der Pistolenversuch am Rollweg trennt 46,95 von 47,05 Metern auf allen Stufen. Beim MP5-Fehlschuss antworten örtlich die Posten 1 und 2. Ein abgebrochener Funkruf erzeugt keine Bestellung, ein beendeter genau eine. Die Fahrzeugproben umfassen 24 eigene und neun feindliche Schüsse sowie 18 Explosionen. In Kapitel 10 hören die Wachen den entfernten Einschlag, ohne über den Schuss eine Position des Spielers an der Fernstation zu erhalten. Die Tests zählen gespeicherte Hinweise. Ein schwächerer Folgeknall kann einen stärkeren Hinweis stehen lassen.

## Mengen, Plätze und Spielstände

| Spielwert | Leicht | Normal | Schwer |
|---|---:|---:|---:|
| Optionale Orte je Ressource und Mission | 5 | 4 | 3 |
| Erste Lettern 36, geladen + Reserve | 30 + 60 | 30 + 30 | 30 + 30 |
| MG, geladen + Reserve | 60 + 60 | 60 + 40 | 60 + 20 |
| Kleiner Fund für die 30er-MP | 45 | 30 | 23 |
| Mittlerer Fund für die 30er-MP | 90 | 60 | 45 |
| Grosse Kiste je regulärer Hauptwaffe in Magazinen | 4 | 3 | 2 |
| Verband / Set / Koffer | 25 / 50 / 80 | 20 / 40 / 70 | 15 / 30 / 50 |
| Einzelne / mehrere Platten | 12 / 24 | 10 / 20 | 8 / 15 |
| Kontrollpunktminimum Gesundheit / Rüstung | 80 / 20 | 60 / 10 | 40 / 5 |
| Mindestreserve in Magazinen | 2 | 1 | 0,5 |
| Lokale Suche ab Ankunft in Sekunden | 6 | 10 | 15 |

Das Profil in `swiss-profil.js` wird mit der endgültigen Schwierigkeit ausgewählt. Der Plan bleibt von den individuellen Restbeständen der Partie getrennt. 80 Prozent von vier optionalen Orten ergeben gerundet drei. Alle garantierten Depots bleiben auf jeder Stufe bestehen. Auf Normal bekommen Sicherungsposten und Kommandant zwei Reservemagazine. Eine Weste füllt bis 30, die Station bis 100. Kontrollpunkte ergänzen vor dem Speichern ausschliesslich die fehlende Differenz. Die Regeln `spar`, `ueberleben` und `ohne` werden bei der jeweiligen Quelle berücksichtigt.

Der erste Abwurf verwendet die echte Kapazität der Waffe, einschliesslich Trommel, Röhre, Gurt oder Paar. Ein eigener Dienstbestand begrenzt weiterhin das gegnerische Feuer. Wiederaufnahme, Teilentnahme und Rücktausch erhalten die Herkunft und den echten Rest. Standardmunition darf innerhalb der belegten MP- und Flintengruppen weitergegeben werden. Besondere Sorten und Unterläufe bleiben getrennt. Die [Waffentabelle](SWISSMAN-BEUTE.md) zeigt alle elf bewaffneten Postentypen. Der [Fundplan](SWISSMAN-FUNDORTE.md) enthält alle dauerhaften und optionalen Orte je Stufe, die Spezialwaffenmengen und die einzelnen Regeln der Herausforderungen.

Bei alten Spielständen bleiben verbrauchte Patronen verbraucht. Die Validierung prüft unter anderem Vorratsprofil, stabile Kennungen, Kontrollpunkthilfe, Türgriff, Durchlass, aktive Suche, letzte Quelle und Zeit der letzten Kugel. Zwei Reihen mit je 67 Ständen aus `f999369` und `7a1d8c9` bestanden. Bei elf älteren Ständen standen sieben verschiedene Wachen 14 bis 20 Millimeter zu nahe an einer Kante für die strengere Standprobe. Die einmalige Korrektur bleibt auf derselben Bodenfläche. Das zweite Laden aller 134 Zustände war stabil.

## Zwölf Missionen und beide Routen

**72 von 72 Eingabeläufen erreichten den Missionsabschluss.** Bei 120 Simulationsschritten pro Sekunde ergaben sich zusammen 20 502,74 Sekunden aktive Spielzeit, 6 455 Schüsse, 2 502 registrierte Treffer, 960 Waffenwechsel und 321 erfolgreich gelesene Speicherereignisse. Der kürzeste Weg dauerte 140,71 Sekunden, der längste 389,52 Sekunden. Die Spannen unten zeigen die drei Stufen in Sekunden. Die Spalte mit den Depots gilt auf allen drei Stufen. Die [Ortsliste mit Ressourcentypen und allen drei Verteilungen](SWISSMAN-FUNDORTE.md) ergänzt diese garantierten Stellen.

| Mission | Hauptweg | Alternative | Garantierte Depots | Zusätzlich geprüft |
|---|---:|---:|---|---|
| 01 Zürich | 228,6–230,7 | 232,9–238,6 | Gemeinschaftshof, Drucksaal | Haus- und Hofstiege, Wiederaufnahme nach Tod |
| 02 Kloten | 304,1–310,9 | 266,5–267,9 | Wartung, Standplatz | Vier Treppenantritte, beide Galerien, Höhe unter der Galerie |
| 03 Werkhof | 295,4–298,1 | 293,9–294,6 | Parkfelder, Gastraum | Gesperrte Tür 4, Umweg durch die Küche, Fahrzeugwechsel |
| 04 Villa | 140,7–144,7 | 261,6 | Waldtor, Dachflur | Beide Treppen, Gästezimmer, Aufgabe und Schleichweg |
| 05 Luzern | 257,0–257,6 | 252,7–253,6 | Kornmarkt, Brückenbogen, Hallenstiege | Kaistiege, Bildwagen und Unterbrechung am Kabel |
| 06 Werft | 363,4–364,8 | 363,0 | Flughalle, Aussentor | Landung, Werkbank, Hallensteg und fehlender Fussweg über den See |
| 07 Gotthard | 269,4–270,5 | 267,7–272,8 | Alte Strasse, Wendeplatz | Schall am Knick, Podeste und Brückenansatz |
| 08 Réduit | 235,1–239,9 | 276,7–278,5 | Kantine, Schaltgang | Schichtzimmer, Servicetreppe, Lift und Bergportal |
| 09 Hotel | 366,6–367,4 | 365,9–370,2 | Talstation, Empfang | Hotelbar, Dachtreppe und Trennung vom Seilweg |
| 10 Flugplatz | 326,6–328,2 | 387,5–389,5 | Westhangar, Nordhalle | Dunkelheit, Fernstation und vier Geleitvarianten |
| 11 Industriegebiet | 232,4–237,3 | 235,8–238,6 | Personalgang, Montage, Kulissenbau | Umkleide, Montage, Panzerwaffen, Ausstieg und Fahrzeuglift |
| 12 Bern | 295,5–304,9 | 277,2–280,5 | Passage, Bühne, Hofeingang | Hoftreppe, Rang, Sendung und Kommandant |

Die Villa blieb auf der Alternative in allen drei Stufen über 261,57 Sekunden ohne Schuss, bestätigte Sichtung, Alarm oder Schaden. Die [Einzelbilanz](SWISSMAN-ROUTENBILANZ.md) trennt für jeden Weg Angebot, physisch erreichte Vorräte und tatsächliche Entnahme. Sie enthält die Bestände vor den einzelnen Gefechten sowie ungenutzte Funde und Kontrollpunkthilfe.

| Stufe, je 24 Läufe | Feste Patronen angeboten / erreicht / genommen | Beutepatronen angeboten / erreicht / genommen | Gesundheit angeboten / erreicht / genommen | Rüstung angeboten / erreicht / genommen |
|---|---:|---:|---:|---:|
| Leicht | 14 655 / 9 620 / 3 245 | 27 030 / 10 866 / 432 | 9 000 / 5 165 / 0 | 3 636 / 2 250 / 51 |
| Normal | 9 690 / 6 540 / 3 340 | 19 736 / 7 786 / 432 | 7 380 / 4 060 / 0 | 3 060 / 1 870 / 120 |
| Schwer | 5 890 / 4 440 / 2 958 | 18 224 / 7 346 / 480 | 3 660 / 2 750 / 0 | 2 004 / 1 557 / 110 |

In 30 der 72 Läufe fing die Rüstung insgesamt 342 Schadenspunkte ab. Kein Lauf brauchte die Pistolen-Notreserve oder eine Kontrollpunktgutschrift. Es gab keine Feueranforderung mit zwei leeren Hauptwaffen. Der niedrigste gemeinsame Bestand zu Beginn eines Fussgefechts lag am Gotthard im sechsten Abschnitt auf Normal bei 148 MP- und 45 Gewehrpatronen. Vor dem letzten Gefecht auf der Berner Alternative auf Schwer waren es 209 und 149. In Reichweite blieben 61 Munitionsfunde, 276 Sanitätsfunde und 251 Rüstungsfunde vollständig unbenutzt.

## Fehlversuche und Belastung

Im Zürcher [Fehlversuch](tests/swiss-neuversuch.mjs) erreicht der Spieler den dritten Kontrollpunkt vor den Parkfeldern und speichert nach der Entnahme am Dienstwagen erneut. Er schiesst zehnmal absichtlich daneben und stirbt in der Tiefgarage. Beim Laden hat er wieder 100 Gesundheit, 30 Rüstung und 30 Schuss in der MP5. Auf Normal bleiben 180 Patronen in Reserve und das Paket ist leer. Auf Leicht erreicht die MP5 mit Doppeltrommel die Reservegrenze von 350. Die [Teilentnahme am Dienstwagen](SWISSMAN-ZUERICH-FUNDE.md) lässt 118 Patronen im Paket, nach dem zweiten Griff noch 71.

Sechs zusätzliche Durchläufe mit `--spaet` verzögern die erste Reaktion nach einer Gefechtspause auf 0,75 bis 1,24 Sekunden. Der Testspieler verzieht das Visier für 39 von 119 Takten. Alle sechs erreichten das Ziel. Die Spalten für Entnahmen zählen nur die festen Vorräte.

| Weg | Schüsse / Treffer | Schaden | Niedrigste Gesundheit | Patronen / Heilung / Rüstung genommen |
|---|---:|---:|---:|---:|
| 01 Hauptweg, Leicht | 157 / 39 | 5 | 100 | 200 / 0 / 5 |
| 05 Hauptweg, Schwer | 184 / 60 | 22 | 100 | 200 / 0 / 0 |
| 06 Alternative, Normal | 127 / 30 | 13 | 100 | 120 / 0 / 13 |
| 07 Hauptweg, Normal | 208 / 57 | 18 | 100 | 170 / 0 / 13 |
| 09 Alternative, Schwer | 185 / 43 | 41 | 89 | 160 / 11 / 30 |
| 12 Alternative, Schwer | 197 / 55 | 75 | 77 | 185 / 23 / 52 |

Die Läufe zeigen, dass die Erholungsmöglichkeiten auf den beiden besonders belasteten Alternativwegen erreichbar sind. Die festen Mengen folgen weiter den Vorgaben. Die automatisierte Routensteuerung erkennt freie Schusslinien früh. In der normalen Messreihe blieben deshalb viele Sanitätsfunde unangetastet. Die Zahlen beschreiben diese Eingaben und erlauben keine Aussage über durchschnittliche Spielzeit oder Schwierigkeit für menschliche Erstspieler.

## Browser und Bedienung

Chrome lief lokal über Playwright mit dem normalen Renderer. Die Kampagne startete mit frischem Browserspeicher über das Menü. Nach dem Abschluss in Bern waren zwölf Kapitel und zwölf lokale Berichte verfügbar. Andere Speicherbereiche blieben unverändert.

Bei den Einzelproben wurden gezielt Startpositionen eingerichtet, die Spieluhr schrittweise weitergeführt und die normale Eingabeverarbeitung verwendet. Tastatur und Touch wurden mit 1366 × 768 und 844 × 390 geprüft. Die Verfolgung benutzt in beiden Ansichten das gemeinsame Eingabeskript. Die Interaktionen verwenden echte Tastendrücke und Browser-Touchereignisse. Es gab keinen Test auf einem physischen Smartphone.

| Beobachtung | Spielbild |
|---|---|
| Wiederentdeckung nach zwei Etagen in Zürich | [Treppenpodest](previews/alpenrot/ki/Touch-Verfolgung-38.jpg) |
| Neben Tür 9 zunächst Tür, nach dem Umschalten Lettern 36 gegen MP5, Platz 1, 30 + 30. Nach Bestätigung liegt die MP5 am Boden. | [Wechselvorschau](previews/alpenrot/ki/Touch-Auswahl.jpg) |
| Villa, Tür 20 leise halten. Beide Schlafenden bleiben sitzen. | [Gästezimmer](previews/alpenrot/ki/Desktop-Gaestetuer-offen.jpg) |
| Réduit, Tür 6 öffnet das Schichtzimmer. Der Hinweis wechselt auf Schliessen. | [Schichtzimmer](previews/alpenrot/ki/Touch-Schichttuer-offen.jpg) |
| Set bei 92 Gesundheit, sichtbarer Gewinn 8, Restbestand 32 | [Waldtor vor der Entnahme](previews/alpenrot/ki/Desktop-Villa.jpg) und [Unterkunft nach der Entnahme](previews/alpenrot/ki/Touch-Bunker-Quittung.jpg) |

## Leistung

Windows x64, AMD Ryzen 7 7445HS mit Radeon 740M, Node 24.15.0. Der [Vergleich](tests/swiss-feuerlast.mjs) beginnt an der Wartungsbrücke in Mission 08 auf Normal. Elf Posten befinden sich innerhalb von 39 Metern. Pro Messung laufen 300 Schritte mit 120 Hz, 30 eigene und acht gegnerische Schüsse. Gemessen wurde die Simulationszeit auf der CPU ohne Bildaufbau. Die Zahlen sind keine Aussage über die Bildrate auf einem Telefon.

Vier Serien je Fassung mit jeweils fünf Aufwärmdurchläufen und 19 Messungen liefen nacheinander in der Reihenfolge alt, neu, neu, alt, neu, alt, alt, neu. Über alle 76 Messungen je Fassung ergaben sich folgende Werte.

| Fassung | Median für 300 Schritte | 95. Perzentil | Median je Schritt |
|---|---:|---:|---:|
| Ausgangsstand 7a1d8c9 | 59,10 ms | 68,74 ms | 0,197 ms |
| Neue Regeln | 63,40 ms | 77,20 ms | 0,211 ms |

Die Mehrkosten im Median betragen rund 7,3 Prozent oder 0,014 ms je Schritt. Die Messung gilt für diese Szene auf diesem Rechner. Im Profil fiel vor allem die wiederholte Standprobe von Wachen auf, die bereits genau auf ihrem Dienstort standen. Für identische Koordinaten entfällt diese Probe. Ein Schallereignis teilt seine Wegberechnung mit allen Hörern. Eine Überschreitung der Hörweite beendet den direkten Strahl, der alternative Raumweg bleibt erhalten.

## Nachprüfen

Aus dem Verzeichnis `fehldruck` lassen sich die beiden Wege direkt mit `node tests/swiss-weg.mjs 1,2,3,4,5,6,7,8,9,10,11,12 0,1 easy,normal,hard` starten. Die ausführliche Bilanz verwendet zusätzlich Waffenwechsel, bewusstes Verziehen, eine Reaktionszeit von 0,27 bis 0,50 Sekunden und das manuelle Greifen erreichbarer Vorräte. Sie validiert jedes Speicherereignis durch erneutes Lesen. Die 72 Ergebnisse lassen sich in PowerShell mit folgendem Ablauf neu erzeugen.

```powershell
$ordner = Join-Path $env:TEMP "fehldruck-bilanz"
New-Item -ItemType Directory -Force -Path $ordner | Out-Null
foreach ($n in 1..12) {
  foreach ($weg in 0,1) {
    foreach ($stufe in 'easy','normal','hard') {
      $ziel = Join-Path $ordner "$n-$weg-$stufe.json"
      node tests/swiss-bilanz.mjs $n $weg $stufe $ziel
      if ($LASTEXITCODE) { throw "Lauf $n $weg $stufe" }
    }
  }
}
node tests/swiss-auswertung.mjs $ordner
```

Die Zusatzvariante wird etwa mit `node tests/swiss-bilanz.mjs 12 1 hard "$ordner/bern-spaet.json" --spaet` ausgeführt. Die wichtigsten eigenständigen Prüfungen sind in der folgenden Tabelle nach Zweck gruppiert.

| Bereich | Ausgeführte Prüfungen unter `tests/` |
|---|---|
| Laufwege und Kampf | `swiss-verfolgung.mjs`, `swiss-dienst-wege.mjs`, `swiss-sicht.mjs --galerie`, `swiss-dienst-villa.mjs`, `swiss-dienst-arbeit.mjs`, `swiss-dienst-sender.mjs`, `swiss-dienst-rollen.mjs` |
| Alarm, Fahrzeuge und Übergänge | `swiss-schall.mjs`, `swiss-bordschall.mjs`, `swiss-fahrt.mjs`, `swiss-fahrer.mjs`, `swiss-fahrt-takte.mjs`, `swiss-folge.mjs` |
| Aufnahme und Speichern | `swiss-fundorte.mjs --alt` mit beiden Altstandordnern, `swiss-umbau.mjs` je Ordner, `swiss-stand.mjs`, `swiss-neuversuch.mjs`, `swiss-beute.mjs`, `beute.mjs`, `munition.mjs`, `fundorte.mjs`, `waffenablage.mjs` |
| Raum und Welt | `swiss-zugang.mjs`, `swiss-geometrie.mjs`, `swiss-strassen.mjs`, `swiss-welt.mjs`, `swiss-einrichtung.mjs`, `swiss-zuerich.mjs` |
| Gemeinsame Systeme | `combat.mjs`, `save.mjs`, `gameplay.mjs`, `training.mjs`, `dienst.mjs`, `dienst-trupp.mjs`, `dienst-wege.mjs`, `fokus.mjs`, `flugbahn.mjs`, `impulse.mjs`, `impact-serie.mjs`, `impact-umgebung.mjs`, `arsenal.mjs`, `schwer.mjs`, `unterlauf.mjs`, `trommelmagazine.mjs` |
| Browser | `python -B -X utf8 tests/swiss-ki-browser.py --shots <Ordner>` und `python -B -X utf8 tests/swiss-kampagne.py` |

Die Prüfungen kombinieren vollständige Eingabedurchläufe, gezielte Ausgangsszenen und Modelltests. Die 675 lokalen Fundproben kontrollieren jeden geplanten Ort auf allen Stufen. Ein einzelner Missionsweg führt jeweils nur an einem Teil dieser Orte vorbei. Keine der Prüfungen ersetzt einen offenen Test mit unterschiedlichen menschlichen Spielweisen.
