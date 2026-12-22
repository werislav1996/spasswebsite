# Schwarzer Himmel · Flugplatz Schattenried

**Abnahme des Arbeitslaufs 11 · Tag II, 21.15 Uhr · 22. Dezember 2026**

Beide Zugänge, beide Treppen, die drei Konsolenzugänge, der volle Umlauf und der Fahrzeugausgang sind spielbar. Alle sechs Normal-Läufe endeten mit dem erwarteten Bericht und der passenden Übergabe an Thun. Die beiden zusätzlichen Waffen bleiben wegen der gemeinsamen Bestandsprüfung offen. Beim Sitzwechsel gibt es ein Bild Verzögerung bis zur IR-Darstellung. Mit Adlerauge ist Schwarzer Himmel als Kapitel 11 geprüft, auch beim Fortsetzen eines älteren Spielstands.

[Waldrand](previews/schattenried-11/nachher-start.jpg) · [Werkstiege](previews/schattenried-11/nachher-werkstiege.jpg) · [Blick vom Sitz](previews/schattenried-11/nachher-sitz.jpg) · [West](previews/schattenried-11/nachher-west.jpg) · [Süd](previews/schattenried-11/nachher-sued.jpg) · [beide Fahrkurven](previews/schattenried-11/dienstwagen.svg) · [Bildvergleich](#bildvergleich)

## Integration für die Veröffentlichung

Der Veröffentlichungsbranch `codex/swissman-schattenried-live-2212` baut auf `5dfc3a6c1b40d0c8d06cab30192d6be38508a436` auf. Dieser Stand enthält die Arbeiten an den sichtbaren Leveln 1 bis 10 bis einschliesslich PR #29. Aus dem separaten Arbeitslauf wurde `328ef8ec449336159d0138bd0e8d48a565446388` übernommen. Der Integrationstest nutzte einen eigenen Worktree auf Port 8247.

- Die Imports für Adlerauge und Oberalp in `swiss-plan.js` und `swiss-kulisse-ende.js` bleiben erhalten. In `swiss-kulisse-ton.js` bleibt der Oberalp-Zweig `n===9` unverändert. Der neue Ton gilt nur für `n===10`.
- In zwei getrennten Node-Prozessen wurden die aus `karte(id)` erzeugten Kartendaten aller 13 internen IDs mit dem Stand von PR #29 verglichen. Die SHA-256-Prüfsummen über `JSON.stringify(karte(id))` sind bei allen zwölf übrigen Karten gleich. Nur `swiss10` weicht ab. Diese Prüfung betrifft die Kartendaten. Die Änderungen an Bild und Ton wurden zusätzlich im Diff geprüft.
- `node fehldruck/tests/swiss-folge.mjs` bestand mit allen 13 Kapiteln, einschliesslich **10 Weisser Tod → 11 Schwarzer Himmel → 12 Stahlgewitter**. `swiss-adlerauge-speicher.mjs` und alle sechs alten Stände bestanden. `schattenried-staende.mjs --lesen` prüft zusätzlich die alte Freigabe 10 samt aktivem `swiss10` bei 18 s Flugzeit. Nach der Migration und beim zweiten Öffnen gilt Rang 11. Alter Schlüssel und gespeicherter Spielstand bleiben bytegleich.
- Der gemeinsame Test `tests/swiss-flugplatz.mjs` erwartete noch die alte Formulierung «Tor der Festung» aus dem Kapitel vor Adlerauge. Die Prüfung verlangt nun das Tor von Sonnrain und die Werksbahn sowie die genaue ID und Zone von Adlerauge. Die vier Geleitfälle und die sechs Normal-Läufe A–F bestanden erneut. Der Spieltext blieb unverändert.
- Die eigenen Browserhelfer berücksichtigen den zusätzlichen Import von Adlerauge und wählen «Schwarzer Himmel» über den jeweiligen Kapitelnamen. Der Vergleich von Start und H1 sowie der Sitztest mit dem alten Konsolenstand bestanden in Chrome. Die übrigen Bildpaare und Zeitreihen unten dokumentieren den ursprünglichen Arbeitslauf.

## Ursprünglicher Arbeitslauf und Abgrenzung

| Merkmal | Geprüfter Stand |
| --- | --- |
| Repository | `werislav1996/spasswebsite`, nur `fehldruck/` |
| Arbeitsverzeichnis | `%TEMP%\spasswebsite-schattenried-11` unter Windows |
| Branch | `codex/swissman-level-11-schattenried` |
| Basis | `901028dd9880d99f5f1c7f98536b7a6de2e298aa`, lokaler Stand von `origin/main` mit PR #23, einschliesslich PR #22 (`cb77710a01386aa3c1e36181f097d101f5c81c5d`) |
| Start ab Repository-Stamm | `python fehldruck/serve.py --port 8227` · [lokaler Einstieg](http://127.0.0.1:8227/fehldruck/) |
| Spielstände | `%TEMP%\schattenried-11-spielstaende`, je Lauf eigener Speicher bzw. frischer Chrome-Kontext. Keine Profildaten im Repository. |
| Identität | `swiss10`, `n=10`, `case 10`, **Schwarzer Himmel**, Waldrand → Fahrzeugausgang. Nachbarn `swiss09` und `swiss11`. |

Vor dem ersten Schreiben wurden Status, Branch, HEAD, Worktrees und die beiden Suchläufe in Atlas und Plan geprüft. Der vorhandene Hauptcheckout enthielt fremde Änderungen. Der neue Worktree war sauber. Auf der neueren Basis wurden die Anker erneut geprüft. In `swiss-atlas.js` stehen die drei Abschnitte ab Zeilen 2043, 2244 und 2448, im ursprünglichen `swiss-plan.js` ab Zeile 432 bis zum `break`. Keine Änderung am Hauptcheckout, an Switch Monitor, anderen Aufträgen, Abhängigkeiten oder Benutzerprofilen. Kein Merge, Rebase, Push oder Deployment.

Die Folge vor der Integration lautete **09 Weisser Tod → 10 Schwarzer Himmel → 11 Stahlgewitter**. `swiss13` fehlt auf dieser Basis. Die damals offenen Prüfungen von Reihenfolge und Spielstand wurden bei der Integration nachgeholt. Der Thuner Einzelstart wurde mit leerem Übernahmebestand geprüft. Vom parallelen Oberalp-Stand wurde nichts übernommen. Für den späteren Anschluss an Auftrag 10 dienen [H1 von Norden](previews/schattenried-11/nachher-h1-nord.jpg) und [das Westtor](previews/schattenried-11/nachher-tor.jpg).

## Umbau und Suchanker

Die Masse folgen **x / z / Höhe y** in Spielmetern. Die Detailkarte beginnt bei −12 / −16 / 8. Weltkoordinaten entstehen aus x − 12 und z − 16. Die Renderhelfer erhalten x, **y**, z. Die Fernstation behält `doors = be ce de ef eg eh fg gh`, `open = ae`, die Anker Wendeltreppe, Treppenhaus und Verbindung und die Raumhöhe 4,4. Die drei angegebenen lokalen Standorte und der zweite Streifengänger sind frei.

| Datei unter `fehldruck/` | Eingriff und Suchanker |
| --- | --- |
| [swiss-plan.js](swiss-plan.js) | Zwei Einzelimporte. Nur in `case 10` unmittelbar nach `R('ac',orbit,1,'air')` die beiden Ortsaufrufe. `K(3,-12,-16,8`, die 25 Punkte einschliesslich Abschluss und `Z('Waldrand','Fahrzeugausgang'` bleiben bestehen. |
| [swiss-bau.js](swiss-bau.js) | Nur `if(m.n===10)m.start.yaw`. Der ursprüngliche Blick `Math.PI-.3` führte zum kleinen Werkbau. Mit `Math.atan2(86,-74)` liegen H1 und Mast zwischen den Stämmen. |
| [swiss-anbauten.js](swiss-anbauten.js) | In `case 10` zwei Ausstattungslisten. `Reprografie` hat genau einen vom Bestand ergänzten Kopierer, Rollen und Akten. `Druckvorstufe` enthält Versandunterlagen. Rundgang und Schlüssel bleiben. |
| [swiss-fundplan.js](swiss-fundplan.js) | Nur der Block `[['Westhangar','Nordhalle']` erhält einen Positionsabruf nach Raum und Typ. |
| [swiss-kulisse-ende.js](swiss-kulisse-ende.js) | Zwei direkte Importe und `function flugplatz(k,m,c,bewegt,stadt)`. Mast, Hallenabschlüsse, Buchten und Tal. Aufruf `if(m.n===10)flugplatz`, `bodendienst`, `oberland` und `werk` unverändert. |
| [swiss-kulisse-ton.js](swiss-kulisse-ton.js) | Nur `if(n===10)` mit Wasser am Wehrsteg, Tropfen am Rolltor, Werkstattlüfter, Werkzeug und am Sitz gedämpftem `vaultVent`. |
| [swiss-schattenried-bau.js](swiss-schattenried-bau.js) | `flaechen`, `treppen`, `schattenriedBau` ergänzen Bodenindex, Läufe, Holme, Fundamente, Torstürze, Zaun und massive Geräte. |
| [swiss-schattenried-bild.js](swiss-schattenried-bild.js) | `wehr`, `hangar`, `station`, `hof`, `schattenriedBild`. Ortsdetails, Anschriften, Fensterplan, Buchtendiagonale und Versandbüros. |
| [swiss-schattenried-funde.js](swiss-schattenried-funde.js) | `plaetze`, `schattenriedAblagen`, `geraetefach`. Auflagen, Unterbau und offene Seiten folgen derselben Platzierung. |
| [swiss-schattenried-tal.js](swiss-schattenried-tal.js) | `haslital` baut Tal, Wiesen, Fluss, Piste, Felsentor, Strassengabel und Tunnel. |

**Zusammenführung.** Importe und die Nachbarschaft von `oberland` und `flugplatz` in derselben Datei von Hand vergleichen. Ebenso Fälle 9/10 und 10/11 in Plan, Anbauten, Ton, Startausrichtung und den unnummerierten Listen in den Funddaten kontrollieren. Atlas, Dienstplan, Flugplatzlogik, Fernstand, Flugkurve, Steuerung, globale Physik, Inventar, Speicherung und Thun blieben unverändert.

### Sechs Abschnitte und belegte Befunde

1. **Waldrand.** Vorher lieferte `untergrund` auf sichtbaren freien Flächen bei −195/−90, −155/−90 und −211/−56 den Wert −50. Nach dem Zuschnitt der Wiesen und Plätze liefern diese Punkte 0. Dasselbe gilt für −12/38 und 149/19. Der Kontrollpunkt 0/98 ausserhalb des Platzes bleibt bei −50. Der Steg überspannt den Graben, die Böschung ist querbar. Die Zaunholme sperren Körper, ein Blick zwischen ihnen bleibt frei. Die Öffnung bei −135/−103 ist passierbar.
2. **Westhangar.** Die 10,4 im H1-Profil und 7,4 in der Werkbucht bestimmen Torbreiten. Die Planhöhen bleiben 12 und 7. Über der festen Decke schliessen Lichtband und Ortgänge die Dachsegmente. Tragende Binder, zwei Lichtreihen, Prüfbank, hoher Schrank, Schlepper, Geräte und die Wartungstreppe markieren die Ränder. Die nördliche Prüfbank wurde aus dem Torbereich versetzt. Unter dem Werkbuchtsturz ist der Strahl bei 1,70 frei und bei 5,35 gesperrt.
3. **Fernstation.** Zuvor fehlten eigene Rampen und Holme im Kartenindex. Die Westläufe steigen an x = −40 von z = −25,3 bis −14,7 und an z = −13 von x = −38,3 bis −12 je 4 m. Das ebene Wendepodest misst 3,4 × 3,4 m. Ost führt bei z = −3 von x = 36 bis 12 auf 8 m. Treppen und Podest verwenden die gemeinsame Kollision. Der geschlossene Sockel folgt den acht Räumen. Die alte rechteckige Verkleidung entfällt. Der Monitor übernimmt die Positionen von `dienst`, `hofbus`, `ausladen` und `escort`. Eine anfängliche Spiegelung fiel in der Projektionsprobe auf. Beim Blick nach +z liegt Osten links. Der Plan braucht keine zweite Kamera.
4. **Luftbild West.** Der Knoten Stopplinie bei −31/60, der tatsächliche Halt der Wagenmitte bei −31/75, die Vorderkante bei z ≈ 72,15 und die Doppelmarkierung bei 70,2 und 69,4 haben verschiedene Funktionen. Die [Kurvenzeichnung](previews/schattenried-11/dienstwagen.svg) stammt aus A und B. Beide Wege führen ab −31/108 zum Tor bei −67/−10,5. Fahrzeughülle und drei Vorderachsproben bei ±0,94 und 0 mit Längsversatz −2,64 blieben frei. `f.stau` blieb null. Die Haltezeit durch Posten ist gesondert gemessen.
5. **Luftbild Süd.** S 17 hat eine schräge Dachmarkierung am freien Hof, S 18 eine zurückgesetzte Garage. Beide behalten feste Dächer. Die Gabel und die beiden in den Hang eingebetteten Portale folgen den Fahrwegen. Die Abfahrt bleibt in der vorhandenen Fahrzeuglogik. Es gibt keine Kopie des Bildwagens oder des Geleits.
6. **Fahrzeugausgang.** H2 hat niedrigere Dachfelder, Packtische, Versandhüllen, Rollcontainer und einen frei gewordenen Stellplatz. Der direkte Weg und der Rundgang über Betriebsbüro und Disposition münden in die Hofgasse. Der letzte Abschnitt führt durch die Hallengasse zum bestehenden Ausgang. Kein neues Ziel und keine Fahrt nach Thun.

Für den Talquerschnitt dienten die längliche Lage des Platzes im Talboden im [VBS-Bericht, Abbildung 3-1](https://www.vbs.admin.ch/dam/fr/sd-web/3FRW5jatQ2vZ/Militaerflugplatz-Meiringen-FA-35-Umweltvertraeglichkeitsbericht-d.pdf#page=14), die historische Verbindung zum Felsbau bei [armasuisse, S. 30–31](https://www.ar.admin.ch/dam/it/sd-web/eOhRC-WZKsZF/9f92c924-a15a-40b5-b27a-01514472b3f0.pdf) und der Wechsel von engen Flanken zu Wiesen entlang der [Haslital-Route](https://www.myswitzerland.com/de/erlebnisse/route/haslital-route/) als Vorbilder. Die Betriebswege, Gebäude, Beschriftungen und Ereignisse sind fiktiv. Das Gelände nutzt ein gemeinsames Netz mit 5’958 Dreiecken und gebündelte Baumgruppen. Es gibt keine zusätzlichen simulierten Hintergrundfahrzeuge, dynamischen Schatten oder Spiegelkameras.

## Laufzeiten und Übergabe

**Methode.** A–F sind sechs neue Normal-Spiele mit aktiver KI, Bewegung, Blick, Feuer, Benutzen, regulärem Sitzwechsel, Abschlussbericht und `lauf.ziel` bis zum geladenen `swiss11`. Der Wegspieler gibt Eingaben an `step` bei 120 Hz. Keine Versetzung auf den Laufwegen. Die Zeitwerte sind Spielsekunden. Erste Aktion umfasst Feuer oder Benutzen. Die erste Benutzen-Aktion kann vor dem erfolgreichen Einstieg liegen. Sitz schliesst die Übergänge ein, AC misst die eigentliche Fernphase. Rückweg beginnt nach dem Aufstehen. Halt misst die Blockade durch Posten, bei D einschliesslich der Fortsetzung nach Abbruch.

| Lauf | Erste Aktion | Erstes Benutzen | Einstieg | Sitz | AC | Halt | Rückweg | Gesamt | Meter |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 36,88 | 107,23 | 107,23 | 67,16 | 66,26 | 0 | 108,44 | 282,83 | 712,7 |
| B | 7,43 | 158,94 | 158,94 | 112,91 | 112 | 40,18 | 132,65 | 404,50 | 961,1 |
| C | 36,88 | 110,09 | 111,91 | 79,66 | 78,77 | 12,51 | 199,60 | 391,17 | 1’039,6 |
| D | 7,43 | 106,47 | 108,29 | 42,91 | 42,01 | 40,19 | 107,45 | 258,65 | 723,1 |
| E | 36,88 | 163,50 | 163,50 | 112,91 | 112 | 0 | 110,51 | 386,92 | 892,9 |
| F | 7,43 | 199,10 | 200,07 | 112,90 | 112 | 40,18 | 135,47 | 448,44 | 1’107,1 |

| Lauf | Hinweg und Bedienung | Ergebnis und Rückweg | In Thun |
| --- | --- | --- | --- |
| A | Graben, Rolltor, Werkstiege, Gang. Rollweg früh frei. | `sicher`, drei angekommen. Hoftreppe und H2 direkt. | keiner |
| B | Zaun, Werkbucht, Südhof, Vorfeldtreppe. Blockade bis zur Schutzspur. | Drei steigen aus. Wertung `ausfall` wegen des Umwegs. Hoftreppe und Büros. | beide |
| C | Graben, Werkstiege, Prüfplatz. Freigabe nach Blockade, Speichern und Laden bei 2,3 s Ausladezeit. | `sicher`. Rückweg über die Werkstiege. Alle drei beim Besuch der Werkbucht bereits westlich von x = −101. | keiner |
| D | Zaun, Werkstiege, Prüfplatz. Vor 42 s kein vorzeitiger Ausstieg angeboten, Abbruch bei 42,01 s. | `abbruch`, genau eine Abbruchmeldung, Geleit fährt weiter. Zu Fuss über H2. | beide |
| E | Graben, Rollweg, Osttreppe. Treffer aus der vorhandenen Bordwaffe auf den Dienstwagen. | `ausfall`, keine zweite Crew, regulärer Rückweg trotz Wrack. | beide |
| F | Zaun und Nordhalle vor dem Sitz. Kein vorzeitiger Abschluss. Alle Optiken und Modi, kein Schuss. | Schutzspur, `ausfall`. Nach Aufstehen geladen, Büros und Disposition bis zum Ausgang. | beide |

Die bestehende Auswertung bleibt massgebend. Der Bericht in B und F lautet «Der Rollweg blieb besetzt. Die Bodencrew musste auf die Schutzspur ausweichen. Beide Begleitwagen erreichen Thun einsatzbereit.» Der räumliche Phasenwechsel lag bei 61,00 s. Die Fahrt begann bei 15 s, die reguläre Weiterfahrt in A bei 22,82 s. Ansage um 55,01 s, Abfahrtsfreigabe ab 56 s, Umweg bei weiter besetztem Halt um 63,01 s. In einer separaten Kopie wurden die Sperrposten kurz vor der Grenze betäubt. Die Freigabe bei 62,967 s führte noch über den Rollweg. Die drei Fusswege beginnen bei 1,92 / 3,07 / 4,22 s Ausladezeit. Beim Ausfall nach 2,308 s lief Person 1 in sechs Sekunden von 1,34 auf 21,86 m weiter, die anderen blieben bei 0. Die Funkereignisse wiederholten sich beim Laden nicht. `sw.passed.ac` schliesst den Sitz ab.

### Beide Standardwege

`swiss-weg.mjs` bildet aus `process.argv[2]` über `'swiss'+num.padStart(2,'0')` die interne ID. Die sechs Datensätze melden **swiss10**. Der Ortstest prüft zusätzlich Name, Nummer, Start und Ziel. Vor dem Umbau ergaben die beiden Normal-Wege 331,73 s / 712,6 m und 388,53 s / 913,9 m. Beide schlossen den Umlauf ein.

| Standardweg | Easy · s / m | Normal · s / m | Hard · s / m |
| --- | ---: | ---: | ---: |
| 0 · Graben / West | 326,68 / 712,7 | 329,95 / 712,7 | 327,40 / 712,7 |
| 1 · Zaun / Ost | 388,74 / 918,5 | 386,27 / 913,5 | 386,62 / 913,5 |

### Besetzung und unabhängige Geleitfälle

Die regulären Gruppen A–F haben 5 / 7 / 4 / 6 / 6 / 4 Posten. R1 und R2 haben je drei mit Schlüssel `AB`, R3 zwei mit `abzug`. Das ergibt 32 reguläre und bis zu 8 Reserveposten. Die drei Crewmitglieder zählen separat. `swiss-dienstplan.js` mit `posten[10]`, `ersatz[10]` und `platzposten` bleibt in derselben Reihenfolge. In `swiss-flugplatz.js` bleibt `angriff` auf 16–21 und 25–27 begrenzt. Die Sitzlisten sind Hofbus 16–17, escort 22–24, ausladen 25–27, R1 32–34, R2 35–37, R3 38–39. Die Ladeproben vergleichen Posten, Fahrzeug, Sitz und Lebenspunkte.

| Fall in `swiss-flugplatz.mjs` und `swiss-fahrt.mjs` | Tatsächliche Übernahme in `swiss11` |
| --- | --- |
| keine | Leere Übergabe |
| escort | Nur `swiss10/escort`, drei besetzte Sitze |
| R3 | Nur `swiss10/R3`, zwei besetzte Sitze |
| beide | Je genau ein Fahrzeug, drei und zwei besetzte Sitze |
| Zusatzfall mit Verlust und Verletzung | Sitz 1 leer, Sitz 2 mit 64 von 85 Lebenspunkten. Keine Nachbesetzung. |

Die Tests verfolgen die konkreten IDs, Plätze und Personen. Der Bildwagen erhält kein weiteres Abschlussziel.

## Bestände, Spielstände und Grenzen

Die Depotpositionen folgen den bestehenden Fund-IDs, Typen und Rängen. Die beiden Depots sind H1 und H2. Verbände, Platten und Munition auf den übrigen 15 Ablagen liegen auf ortsfesten Trägern. Dazu gehören `swiss10/Tankhof/armor`, `swiss10/Tankhof/ammo`, `swiss10/Hofbus/armor` und `swiss10/Begleitgarage/{armor,ammo}`. Exakte Auflagen und Seiten stehen in `plaetze`, die vollständige Sollfolge in `tests/schattenried-funde.mjs` unter `vorher`.

| Profil | Orte | Gesundheit / Schutz / Munition in Stück | Lebenspunkte | Schutzpunkte | Schuss für MP5 / SG 550 zusammen |
| --- | ---: | ---: | ---: | ---: | ---: |
| Easy | 21 | 7 / 7 / 7 | 355 | 144 | 605 |
| Normal | 18 | 6 / 6 / 6 | 290 | 120 | 390 |
| Hard | 15 | 5 / 5 / 5 | 140 | 76 | 236 |

Die isolierte Easy-Probe lief rund 1,45 km am Stück über alle 21 Auflagen einschliesslich der drei Fahrzeughöfe. Die Posten waren betäubt, der blockierende Konsolenposten wurde gezielt ausgeschaltet und die Bestände vor der Entnahme geleert. Greifen, Benutzen, Verbrauch, Durchgang zur Konsole sowie Bestände nach der Fernphase und nach Laden wurden geprüft. Separate Gegenproben sperren die Rückseite und die darunterliegende Ebene. Das ist ein Erreichbarkeitstest. Die sechs Gefechtsläufe verwenden den regulären Bestand.

### Offener Befund für gemeinsame Inventar- und Speicherlogik

**Die beiden freiwilligen Waffen sind nicht aufnehmbar.** Die Gerätefächer sind gebaut und erreichbar, enthalten aber keine Attrappen oder versteckten Ersatzgegenstände. Das Startinventar in `swiss10` ist `pistol`, `mp5`, `sg550`. Beide geprüften Kandidaten passen gemäss `fitsSlot` in Platz 1 oder 2 und sind keine garantierten Doppel.

| Vorgesehener Schlüssel | Modell und ID | Normal mit `initialAmmo` · Magazin + Reserve | Auflage x / z / y |
| --- | --- | ---: | --- |
| `swiss10/Westhangar/fach` | Schlussstrich · `double` | 2 + 16 | −159 / −49,5 / 0,62 |
| `swiss10/Prüfplatz/fach` | Mini-Uzi · `uzi` | 32 + 96 | −7,95 / −0,85 / 8,88 |

`swiss-einsatz.js:15–23` initialisiert `s.items` leer und ergänzt nur Zürich. `pickups.js:181` liest bei SWISSMAN nur dort die ortsfesten Waffen. `save.js:43–49,142` fordert exakt den jeweiligen Schlüsselsatz. Der Fundtest erzeugt je einen frischen gültigen Stand. Sowohl ein befüllter zusätzlicher Schlüssel als auch derselbe Schlüssel mit `null` führen zu `lesen(...) === null`. Ohne den Schlüssel lädt der Stand wieder. Die Gegnerbeute ist an die tatsächliche Entwaffnung und Herkunft gebunden (`save.js`, `swissBeute` und `inventory`). Die regulären Kampagnenwaffen werden automatisch ausgegeben.

Der gemeinsame Anschluss müsste die zulässigen lokalen Waffen, Darstellung und Bestandsprüfung konsistent je Mission kennen und bisherige Spielstände akzeptieren. Die Dateigrenzen dieses Auftrags schliessen diese Änderung aus. Die Aufnahme bei vollem und freiem Platz, Abbruch, Liegenlassen bis nach der Fernphase, Tod und Laden bleiben deshalb für **diese beiden Waffen** offen.

### Laden und Altstände

Sechs gültige Basisstände wurden mit dem normalen Profilweg gesichert und auf dem Umbau gelesen. Verglichen wurden unter anderem Spielerpose, Stufe und Spielzeit, Gegner und Schäden, Türen, Sitz, Fahrt, Crew, Konvoi und offene Wagen, Vorräte, Reserven, Abschlussflags, Übergabedaten und Waffenplätze samt Munition. Alle sechs bestanden.

| Stand | Spielzeit | Fernzeit | Zustand |
| --- | ---: | ---: | --- |
| `stiege` | 89,33 | 0 | Vor der ersten Treppe |
| `konsole` | 108,99 | 0 | `vorEinstieg(10,'normal')`, danach echtes `step` mit `use:true` |
| `fahrt` | 127,44 | 18,00 | AC, Wagen fährt |
| `ausstieg` | 157,08 | 47,63 | AC, eine Person ausgestiegen |
| `rueckkehr` | 221,90 | 112 | Wieder auf den Beinen |
| `ausgang` | 330,64 | 112 | Im Spiel vor dem Abschluss |

Bei blossem Vorbeigehen, durch die Rückwand und vom Erdgeschoss erfolgt kein Einstieg. Die Rückkehr bewahrt Position und Blickwinkel. Die Kompatibilitätsprobe erzeugt auf einer Kopie bei 43 s die ältere Orbit-Struktur und prüft den geladenen `f.alt`-Ablauf ohne zusätzliche Crew. Dafür stand kein historisches Spielerprofil zur Verfügung.

## Bewegung, Optik, Eingabe und Leistung

**Bewegung.** Elf definierte Quer- und Randwege benutzen echte Bewegung ab festen Startpunkten mit betäubten Gegnern. Beide Treppen wurden mit Seitenwechseln hinauf und hinunter ohne Sprung begangen, West 95,9 m und Ost 68,3 m einschliesslich der Anläufe. Dazu kommen 16 diagonale Sprünge bei 30 und 120 Hz an Podest, Vorfeldtreppe, Steg, Rangierwagen, Spind, Sitz, Rolltor und Hallenstütze. Nach Landung folgen sofort Seitenwechsel und Rückwärtsschritt. Weitere 24 Sprünge betreffen Bank, Spind und Rollcontainer.

| Reproduzierter Hänger während des Umbaus | Kontakt und Korrektur |
| --- | --- |
| Leiterhaus, Start −8,22 / −13,43 / 8, Blick nach Norden, vorwärts + rechts + Sprung | Landung nahe −7,41 / −14,7 / 8 auf Bodenhöhe 8 mit dem Spielerrand in der niedrigen Bankplatte `swiss10/Leiterhaus/ammo`. Zwei sichtbare Armlehnen sichern die Ecken. |
| Rangierwagen, 120 Hz, Start −164,6 / −13,2 / 0, Blick π/2, vorwärts + rechts + Sprung | Landung bei −163,38 / −11,98 / 0 auf Bodenhöhe 0 am niedrigen Ladekörper. Sichtbare Seitenwände und Griffe bis 1,07 m halten den Rand frei. Danach Landung bei rund −163,08 / −12,04 / 0 mit freiem Rückschritt. |

**Podestfolge bei 120 Hz.** [Anlauf](previews/schattenried-11/nachher-sprung-000.jpg) → [Takt 20](previews/schattenried-11/nachher-sprung-020.jpg) → [Takt 42](previews/schattenried-11/nachher-sprung-042.jpg) → [Landung](previews/schattenried-11/nachher-sprung-065.jpg) → [seitlich und zurück](previews/schattenried-11/nachher-sprung-117.jpg). Landung −38,76 / −14,08 / 4, danach −39,68 / −14,68 / 4. Die Kamera übernimmt die gemessenen Posen aus `step`. Keine Änderung an Spielerradius, Sprung oder globaler Kollision.

**Optik.** Der Test wertet alle 0,2 s im echten Umlauf die Three-Projektion, die Sichtstrahlen und die Ausgabe von `fernstand` bei 1366 × 768 und 844 × 390 aus. Die Crew war in 60 Proben verdeckt und wurde danach wieder angezeigt. Während des Markerfensters war escort in der Ausgangsrichtung 33 von 50 Mal sichtbar. R3 lag ausserhalb des Standardbilds. Beim Schwenk auf R3 waren 15 Proben verdeckt und anschliessend 35 frei. Der Test erzwingt keinen Marker. Für den Schutzspurüberbau, S 17, S 18, H1 und H2 prüfen Strahlen von oben und unten die festen Dächer. Der Taltest prüft 5’436 Geländepunkte und 18 Längsstrahlen durch beide Portale.

**Eingaben.** Drei automatisierte Chrome-Läufe erreichten den Abschlussbericht. Der erste Schritt und die Bedienung am Sitz liefen über die Browser-Eingabepfade. Die längeren Fusswege übernahm der Wegspieler im selben Spielstand. Das sind gemischte Durchläufe ohne durchgehende manuelle Bedienung.

| Eingabepfad | Weg | Spielzeit | Meter | Fernzeit |
| --- | ---: | ---: | ---: | ---: |
| Tastatur und Maus über Playwright, Chrome mit Zeigerfang | 0 | 333,48 s | 713,1 | 112 s |
| Emulierter Touch über Chrome DevTools, 740 × 360 | 1 | 400,62 s | 924,4 | 112 s |
| Emuliertes Standard-Gamepad über die Browser-Schnittstelle | 0 | 333,08 s | 713,1 | 112 s |

Geprüft wurden Fokus, Schwenken, Optiken 53° → 15° → 5° → 53°, Feuer, Pause mit einer fliegenden Ladung, Wiederaufnahme, `minigun` → `spreng` → `schwer` → `minigun`, Aufstehen, Blick und normales Fadenkreuz. Die Bordtests decken zusätzlich Erwärmung und Feuerfolgen ab. Keine physischen Mobil- oder Controllergeräte getestet. Raumton wurde über Quellenaufrufe geprüft, einschliesslich fehlendem Dauerrotor am Start, gedämpftem Sitzton und ausbleibendem Fahrton bei stehendem oder zerstörtem Begleitfahrzeug. Subjektive Sprachverständlichkeit, Latenz am Gerät und jede mögliche KI- oder Türkonstellation bleiben unvermessen.

**Offener Befund im gemeinsamen Renderer.** Alle drei Browserläufe melden im ersten und zweiten Bild nach dem Hinsetzen IR = 0 und 1. Bei 53° wäre IR bereits im ersten Bild zu erwarten. `main.js:403` ruft `edition.update` vor `fahrtBlick` und der Zuweisung von `camera.fov` in Zeilen 439–443 auf. `swiss-welt.js` prüft in `buildSwiss` den vorherigen Wert mit `camera?.fov<=53`. Für die gemeinsame Renderlogik ist zu prüfen, ob der aktuelle Kamerawinkel beim Aktualisieren bereits vorliegen kann. Beide Dateien liegen ausserhalb von Auftrag 11. Die Vergleichsbilder zeigen den stabilisierten zweiten Renderdurchgang.

### Bildzeiten

Chrome ohne sichtbares Fenster, ANGLE / Direct3D 11 auf AMD Radeon 740M, 1088 × 612. Gemessen wurden pro Ort 40 Intervalle von `requestAnimationFrame` nach fünf Aufwärmbildern. Das sind kurze Stichproben bei festgehaltener Szene. Die Rückkehrmessung beginnt unmittelbar nach dem vollzogenen Sitzwechsel. Sie misst die ersten Bilder am Sitz und keine vollständige Eingabelatenz oder GPU-Zeit. Parallel liefen weitere lokale Tests.

| Messpunkt | Vorher p50 / p95 / max in ms | Nachher p50 / p95 / max in ms |
| --- | ---: | ---: |
| Hangartor | 16,9 / 33,4 / 33,5 | 16,9 / 33,6 / 50,3 |
| Fenster | 16,7 / 33,4 / 33,5 | 16,7 / 33,7 / 50,0 |
| Luftbild West, 53° | 16,7 / 33,3 / 33,6 | 16,7 / 33,3 / 34,6 |
| Zurück am Sitz | 16,8 / 33,4 / 33,5 | 16,7 / 33,4 / 33,9 |

Die Mediane blieben nahe 16,7 ms. Am Tor und Fenster traten nach dem Umbau einzelne Spitzen um 50 ms auf. Aus der kurzen Messreihe lässt sich keine dauerhafte Bildrate für reale Mobilgeräte ableiten.

## Prüfprotokoll des ursprünglichen Arbeitslaufs

Alle folgenden Bestandsprüfungen wurden vom Repository-Stamm ohne abgesenkte Sollwerte ausgeführt und endeten mit Code 0. Die Regressionen liefen während des Umbaus. Nach den letzten örtlichen Korrekturen wurden insbesondere die sechs Standardwege, A–F, Flugplatz, Welt, Sicht, Fundorte, Beute, Umbau, Altstände, Optik und Bewegungsproben erneut geprüft.

```text
node fehldruck/tests/swiss-weg.mjs 10 0,1 easy,normal,hard
node fehldruck/tests/swiss-flugplatz.mjs
node fehldruck/tests/swiss-bord.mjs
node fehldruck/tests/swiss-fahrt.mjs
node fehldruck/tests/swiss-welt.mjs
node fehldruck/tests/swiss-sicht.mjs
node fehldruck/tests/swiss-dienst-wege.mjs
node fehldruck/tests/swiss-verfolgung.mjs
node fehldruck/tests/swiss-fundorte.mjs
node fehldruck/tests/swiss-beute.mjs
node fehldruck/tests/swiss-neuversuch.mjs
node fehldruck/tests/swiss-umbau.mjs
node fehldruck/tests/swiss-folge.mjs
git diff --check
git status --short
```

Die Folge lief durch alle zwölf vorhandenen Kapitel. Die Dienstwegprobe 10 → 11 meldete zwei Wagen, fünf Personen und 9,58 m Mindestabstand. Die Statuskontrolle ergab nur die sechs gemeinsamen Dateien, vier neuen Ortsmodule, neun Testdateien, diesen Bericht und die Dateien in `previews/schattenried-11/`. Der Vergleich auf Leerraumfehler berücksichtigt auch die hinzugefügten Dateien über `git diff --cached --check`.

### Eigene, wiederholbare Prüfschritte

Die Befehle verwenden PowerShell. Für Basisstände den Test `schattenried-staende.mjs` in einer isolierten Kopie des angegebenen Basiscommits unter `fehldruck/tests/` ausführen. Für eine Wiederholung einen **neuen** leeren Zielordner wählen. Die Sicherung überschreibt keine Stände. Die übrigen Befehle laufen auf dem Umbau. Ohne Argumente erzeugt der Ständetest aktuelle Referenzen im Arbeitsspeicher. Der Bildvergleich liest die ursprünglichen Module mit `git archive`. Python mit Playwright und lokales Chrome werden für die Bildserie benötigt. Der Eingabetest nutzt Playwright aus Node oder dem installierten Python-Paket. Beide benötigen den Server auf 8227.

```powershell
$stand = Join-Path $env:TEMP 'schattenried-11-spielstaende'
$sprung = Join-Path $env:TEMP 'schattenried11-sprung.json'
# Auf der Basis, nur einmal je leerem Zielordner
node fehldruck/tests/schattenried-staende.mjs --sichern $stand
# Auf dem Umbau
node fehldruck/tests/schattenried-staende.mjs --lesen $stand
node fehldruck/tests/schattenried-ablauf.mjs ABCDEF --svg
node fehldruck/tests/schattenried-bau.mjs $sprung
node fehldruck/tests/schattenried-tal.mjs
node fehldruck/tests/schattenried-funde.mjs
node fehldruck/tests/schattenried-optik.mjs "$stand\konsole.json"
node fehldruck/tests/schattenried-eingabe.mjs 8227 alle
python -B fehldruck/tests/schattenried-bilder.py vorher --staende $stand
python -B fehldruck/tests/schattenried-bilder.py nachher --staende $stand --sprung $sprung
```

Alle eigenen Prüfungen bestanden einschliesslich der ausdrücklich erwarteten Ablehnung der beiden Inventarschlüssel. `tests/schattenried-kurven.mjs` ist die importierte Hüllkurvenprüfung von `schattenried-ablauf.mjs`. Mit `--svg` werden A und B gemeinsam benötigt. Die sechs Fälle lassen sich auch einzeln über den jeweiligen Buchstaben ausführen.

## Bildvergleich

Die 40 Paare verwenden dieselben Kameraposen oder denselben gespeicherten Zustand und Orbitzeitpunkt. Die erste Zeile zeigt den jeweiligen tatsächlichen Startblick mit geänderter Blickrichtung. Die zweite vergleicht einen identischen Winkel. Für Nahaufnahmen sind Zielrichtung und zum Teil das Sichtfeld im Aufnahmehelfer vorgegeben. Die Fotos belegen das Erscheinungsbild. Die Weg- und Fahrzeugnachweise stehen in den Eingabetests. Bei der Ansage mit 59 s zeigt das HUD noch West, bei 64 s bereits Süd.

| Perspektive | Basis | Umbau |
| --- | --- | --- |
| Start mit jeweiliger Blickrichtung | [vorher](previews/schattenried-11/vorher-start.jpg) | [nachher](previews/schattenried-11/nachher-start.jpg) |
| Waldrand mit festem Blick | [vorher](previews/schattenried-11/vorher-waldrand.jpg) | [nachher](previews/schattenried-11/nachher-waldrand.jpg) |
| Wetterhütte | [vorher](previews/schattenried-11/vorher-wetter.jpg) | [nachher](previews/schattenried-11/nachher-wetter.jpg) |
| Wehrsteg und Graben | [vorher](previews/schattenried-11/vorher-steg.jpg) | [nachher](previews/schattenried-11/nachher-steg.jpg) |
| Zaunweg | [vorher](previews/schattenried-11/vorher-zaun.jpg) | [nachher](previews/schattenried-11/nachher-zaun.jpg) |
| Rolltor West | [vorher](previews/schattenried-11/vorher-tor.jpg) | [nachher](previews/schattenried-11/nachher-tor.jpg) |
| H1 / Wartung von Norden | [vorher](previews/schattenried-11/vorher-h1-nord.jpg) | [nachher](previews/schattenried-11/nachher-h1-nord.jpg) |
| Westhangar innen | [vorher](previews/schattenried-11/vorher-h1.jpg) | [nachher](previews/schattenried-11/nachher-h1.jpg) |
| Gegenblick aus H1 | [vorher](previews/schattenried-11/vorher-h1-ost.jpg) | [nachher](previews/schattenried-11/nachher-h1-ost.jpg) |
| Schlepper | [vorher](previews/schattenried-11/vorher-schlepper.jpg) | [nachher](previews/schattenried-11/nachher-schlepper.jpg) |
| Werkbucht | [vorher](previews/schattenried-11/vorher-bucht.jpg) | [nachher](previews/schattenried-11/nachher-bucht.jpg) |
| Werkstiege | [vorher](previews/schattenried-11/vorher-werkstiege.jpg) | [nachher](previews/schattenried-11/nachher-werkstiege.jpg) |
| Podest West | [vorher](previews/schattenried-11/vorher-podest.jpg) | [nachher](previews/schattenried-11/nachher-podest.jpg) |
| Vorfeldtreppe | [vorher](previews/schattenried-11/vorher-ost.jpg) | [nachher](previews/schattenried-11/nachher-ost.jpg) |
| Fernstation | [vorher](previews/schattenried-11/vorher-leitstand.jpg) | [nachher](previews/schattenried-11/nachher-leitstand.jpg) |
| Fenster über dem Hof | [vorher](previews/schattenried-11/vorher-fenster.jpg) | [nachher](previews/schattenried-11/nachher-fenster.jpg) |
| Vor der Übernahme | [vorher](previews/schattenried-11/vorher-sitz.jpg) | [nachher](previews/schattenried-11/nachher-sitz.jpg) |
| Vorfeld | [vorher](previews/schattenried-11/vorher-vorfeld.jpg) | [nachher](previews/schattenried-11/nachher-vorfeld.jpg) |
| S 17 am Südhof | [vorher](previews/schattenried-11/vorher-s17.jpg) | [nachher](previews/schattenried-11/nachher-s17.jpg) |
| S 18 an der Garage | [vorher](previews/schattenried-11/vorher-s18.jpg) | [nachher](previews/schattenried-11/nachher-s18.jpg) |
| Stellplatz vor der Abfahrt | [vorher](previews/schattenried-11/vorher-vor-abfahrt.jpg) | [nachher](previews/schattenried-11/nachher-vor-abfahrt.jpg) |
| Luftbild West bei 12 s | [vorher](previews/schattenried-11/vorher-west.jpg) | [nachher](previews/schattenried-11/nachher-west.jpg) |
| Dienstwagen vor dem Halt bei 18 s | [vorher](previews/schattenried-11/vorher-halt.jpg) | [nachher](previews/schattenried-11/nachher-halt.jpg) |
| Ausstieg am Tor bei 47,63 s | [vorher](previews/schattenried-11/vorher-aussteigen.jpg) | [nachher](previews/schattenried-11/nachher-aussteigen.jpg) |
| Geleitfenster bei 59 s | [vorher](previews/schattenried-11/vorher-geleit.jpg) | [nachher](previews/schattenried-11/nachher-geleit.jpg) |
| Luftbild Süd bei 64 s | [vorher](previews/schattenried-11/vorher-sued.jpg) | [nachher](previews/schattenried-11/nachher-sued.jpg) |
| Gabel aus der Luft bei 81 s | [vorher](previews/schattenried-11/vorher-gabel-luft.jpg) | [nachher](previews/schattenried-11/nachher-gabel-luft.jpg) |
| Direkt nach dem Aufstehen | [vorher](previews/schattenried-11/vorher-zurueck.jpg) | [nachher](previews/schattenried-11/nachher-zurueck.jpg) |
| Derselbe Stellplatz nach der Abfahrt | [vorher](previews/schattenried-11/vorher-nach-abfahrt.jpg) | [nachher](previews/schattenried-11/nachher-nach-abfahrt.jpg) |
| Rückweg zur Werkbucht | [vorher](previews/schattenried-11/vorher-crew-am-tor.jpg) | [nachher](previews/schattenried-11/nachher-crew-am-tor.jpg) |
| Nordhalle | [vorher](previews/schattenried-11/vorher-h2.jpg) | [nachher](previews/schattenried-11/nachher-h2.jpg) |
| Abfertigung | [vorher](previews/schattenried-11/vorher-packtisch.jpg) | [nachher](previews/schattenried-11/nachher-packtisch.jpg) |
| Betriebsbüro | [vorher](previews/schattenried-11/vorher-buero.jpg) | [nachher](previews/schattenried-11/nachher-buero.jpg) |
| Disposition | [vorher](previews/schattenried-11/vorher-disposition.jpg) | [nachher](previews/schattenried-11/nachher-disposition.jpg) |
| Fahrzeugausgang | [vorher](previews/schattenried-11/vorher-ausgang.jpg) | [nachher](previews/schattenried-11/nachher-ausgang.jpg) |
| Talstrasse | [vorher](previews/schattenried-11/vorher-talstrasse.jpg) | [nachher](previews/schattenried-11/nachher-talstrasse.jpg) |
| Strassengabel | [vorher](previews/schattenried-11/vorher-gabel.jpg) | [nachher](previews/schattenried-11/nachher-gabel.jpg) |
| Tunnelportal | [vorher](previews/schattenried-11/vorher-portal.jpg) | [nachher](previews/schattenried-11/nachher-portal.jpg) |
| Talboden | [vorher](previews/schattenried-11/vorher-talblick.jpg) | [nachher](previews/schattenried-11/nachher-talblick.jpg) |
| Gegenhang | [vorher](previews/schattenried-11/vorher-hang.jpg) | [nachher](previews/schattenried-11/nachher-hang.jpg) |

Schmales Bild bei 780 × 360 · [Konsole](previews/schattenried-11/nachher-mobil-sitz.jpg) · [West](previews/schattenried-11/nachher-mobil-west.jpg) · [Süd](previews/schattenried-11/nachher-mobil-sued.jpg) · [Rückkehr](previews/schattenried-11/nachher-mobil-zurueck.jpg). Die fünf Sprungbilder sind unter «Bewegung, Optik, Eingabe und Leistung» verlinkt.
