# SWISSMAN 02 · Ground Zero

**Kloten · Terminal Nord · 23.05 Uhr**

Abnahme des Einzelbranches `codex/swissman-level-02-kloten` am 22.12.2026. Ausgangspunkt war `7df27531db8c9d82750d2200b7fd6476bebbcb37` nach PR #19. Der eigene Worktree `spasswebsite-kloten-02` liegt ausserhalb der laufenden Zürcher Arbeit. Die Tests liefen mit `serve.py` auf Port 8218, getrennten Chrome-Kontexten und eigenen Testständen.

**Ergebnis** — Beide Wege erreichen auf allen drei Schwierigkeitsstufen den Bericht und den spielbaren Start von Mission 03. Auch der Wechsel im Abgang funktioniert. Zwei ortsfeste Zusatzwaffen warten auf eine gemeinsame Schnittstelle für Waffenfunde. Die anschliessende [Prüfung mit dem veröffentlichten Zürich](#integration-mit-zürich-nach-pr-20) ist unten getrennt dokumentiert.

## Vor dem Umbau

Auf Normal erreichte der Eingabespieler mit beiden Weglisten das Ende ohne dauerhafte Blockade. Über Abflug brauchte er 306,22 s für 1 001,0 m, über Ankunft 270,19 s für 899,4 m. Am Ende beider Durchgänge blieben 100 HP. Es gab jeweils zwei Alarme, auf dem ersten Weg 39 Abschüsse bei 197 Schüssen, auf dem zweiten 18 bei 95. Die Flucht, die Übernahme und „Weiter“ zu `swiss03` funktionierten.

* Der erste Blick zeigte die Parkplatzreihe und die Ausfahrt. Die zwei Fusswege waren am Start schwer auseinanderzuhalten. Das ist eine Einschätzung anhand der [ersten Spielansicht](previews/kloten-02/vorher-parkdeck.jpg).
* Zwischen Parkdeck und Parktreppe lagen 118 m in der Kartenebene. Nach Abzug der halben Deckstiefe blieben 101,5 m durchgehender Abstieg für 12 m Höhenunterschied. Der Weg vom Brückenkopf zur Bandzufuhr hatte nach dem Wandanschnitt noch 62,625 m für 6 m Abstieg.
* Von der Ankunft führte die Verbindung zum Tunnelmund an der Wartung. Der Weg ins Zwischenlager und der anschliessende Weg zum Tunnel führten zweimal durch Wartung. Zwischen den getrennten Aussenflächen folgte der begehbare Boden einzelnen Verbindungen.
* Der reguläre Kapitelstart blieb gleich. Martin hat 100 HP, 30 Schutzpunkte, Pistole 12/36, MP5 30/90, SG 550 20/60 und zwei Granaten. Die MP5 ist ausgewählt.

## Wege und Spielbetrieb

**P3 und Ankunft** — Farblich getrennte Wegweiser vor der Gabel, Geschosszahl am Betonpfeiler, freie Stellplätze, Dachboxen, Fussmarkierungen und der Blick zum beleuchteten Terminal leiten zum gedeckten Steg. Am Lift führen zwei Läufe zum Check-in. Auf der anderen Seite teilen vier je 8,4 m lange Läufe mit je 3 m Höhenunterschied, zwei Podeste und eine 60,7 m lange Passerelle den Abstieg. Die Schiebetürflügel stehen offen. Hinter Glas ist die tiefere Verkehrsebene mit Bahn- und Tramhinweis zu sehen.

**Abflug** — Vier Waagen in zwei Gruppen, ein zurückgebliebener Koffer, getrennte Bandzuführungen und Statusleuchten geben dem Schalterbereich eine Arbeitsrichtung. Sitzgruppen und Abflugtafel liegen im Norden, die geschlossene Ladenfront im Süden. Beide Galerien haben durchgehende Podeste mit freien Durchlässen. Crewlicht, Reinigungswagen mit nasser Spur und die Trolleys in der Ankunft markieren den späten Dienst.

**B 14 und Sortierung** — Die Brücke endet am Flugzeug. Seitlich führt der Dienstabgang über Treppenabsatz, Bandebene und Bandwarte zur Bandzufuhr. Ein verglaster Kanal mit ein- und auslaufenden Koffern, Übergaberollen, eingefasste Öffnungen und Wagen verbinden die Stationen optisch. Die Markierungen lassen den Querweg frei. Über Abgang und Sortierband geht es zur Fahrspur. Die Ankunft führt jetzt durch die Gepäckpassage und Annahme West zum neuen Westdurchlass im Zwischenlager. Es folgen Rücklauf, Gepäckzüge, Wartung und Gepäcktunnel. Bandaufsicht und Werkstatt bleiben zugänglich. Alle neun Bestandsräume und ihre IDs blieben erhalten.

**Standplatz und Fracht** — Einzelne an den Raumkanten geschnittene Betonplatten auf Höhe 0 schliessen die Lücken um Flugzeug, Flügel und Vorfeldbogen. Die Kontur des Jets, beleuchtete Triebwerke, Bus, Schlepper und Gepäckzug gliedern den Platz. Der grosse Weg führt über Busausgang, Serviceweg, Hangarwerkstatt, die nummerierten Tore und die Kulisse zum Verladehof. Auf dem zweiten Weg führen Geräteausgabe, Werkzeuggang mit ausgebautem Rad und Montagetisch sowie die Motorenprüfung zum Hof Werkdienst. Beide Höfe münden direkt in die Fahrzeughalle.

**Gestaltungsbezug** — Für die fiktive Karte dienten die öffentliche [Wegführung am Flughafen Zürich](https://www.flughafen-zuerich.ch/de/passagiere/praktisches/orientierung/neue-wegfuehrung), das [SBB Reisezentrum](https://www.flughafen-zuerich.ch/de/passagiere/einkaufen-und-geniessen/dienstleistungen/alle-dienstleistungen/sbb-reisezentrum), die Glas- und Dachkonstruktion von [Dock B](https://www.flughafen-zuerich.ch/en/company/flughafen-zuerich/airport-development/old-conctruction-projects/dock-b) und der [Blick aufs Vorfeld](https://www.flughafen-zuerich.ch/de/unternehmen/magazin/2023/erlebnisse_4_originelle_foto_spots) als Anregung. Modelle, Lackierung und Schilder sind Spielgrafik. Die Wege und Entfernungen sind frei gestaltet.

## Durchgänge nach dem Umbau

Der vorhandene Testspieler `tests/swiss-weg.mjs` gibt bei 120 Hz Blick-, Bewegungs-, Kampf- und Aktionsbefehle an `step`. Die vollständigen Durchgänge beginnen auf P3 mit regulären Gegnern, ohne Positionssprünge oder Unverwundbarkeit. Zeiten sind aktive Spielsekunden. Jeder folgende Durchgang endete mit 100 HP, einer Fluchtmeldung, einer Übernahme, `sw.connected`, `sw.done`, Bericht und `swiss03` in Phase 1 auf derselben Stufe.

| Stufe | Weg | Zeit | Strecke | Abschüsse | Auslöser für `sw.fracht` |
|---|---|---:|---:|---:|---|
| Normal | Abflug | 310,08 s | 1 031,2 m | 34 | Frachtannahme |
| Normal | Ankunft | 252,88 s | 843,5 m | 18 | Motorenprüfung |
| Normal | Abflug, Wechsel am Abgang | 244,89 s | 811,0 m | 22 | Motorenprüfung |
| Leicht | Abflug | 312,26 s | 1 031,2 m | 34 | Frachtannahme |
| Leicht | Ankunft | 253,60 s | 843,5 m | 16 | Motorenprüfung |
| Schwer | Abflug | 312,69 s | 1 031,2 m | 34 | Frachtannahme |
| Schwer | Ankunft | 253,72 s | 843,5 m | 18 | Motorenprüfung |

Auf Normal registrierte der direkte Abflugweg 159 Schüsse und drei Funkmeldungen der vorhandenen Posten A/4, B/7 und F/35. Auf dem Ankunftsweg waren es 92 Schüsse ohne Alarm. Die drei Meldungen kamen nach 7,58 s, 53,88 s und 301,17 s aus dem regulären Dienstsystem.

Der neue Ankunftsweg spart in diesem Normal-Lauf 55,9 m und 17,31 s. Alle Läufe durchliefen Parkdeck → Abflughalle → Sortierhalle → Standplatz → Frachthangar → Fahrzeughalle in dieser Reihenfolge. Auch ohne Besuch der Abflughalle und des Frachthangars wechselten die entsprechenden Phasen. Beim Wechsel vom Abgang ins Zwischenlager schickte die Zielhilfe Martin an keinen ausgelassenen Punkt zurück.

Die zwei Normal-Wege liefen zusätzlich in Chrome über die Kapitelwahl und den regulären Kampagnenspeicher. „Weiter“ öffnete beide Male `swiss03` im Spielmodus. Die Hauptstrecke lief mit HUD, die Ankunft mit ausgeblendetem HUD. Je Phase wurde die Darstellung geprüft. Der Testspieler kennt den Weggraphen. Die Bilder dokumentieren die sichtbaren Hinweise, eine unabhängige Orientierung durch menschliche Erstspieler bleibt offen.

## Kollisionsproben, Dienst und Speicherstände

| Probe | Beobachtung am Endstand |
|---|---|
| Schranke auf P3 | Der Kontrolleur hatte Sicht auf das Seitenfenster. Freigabe bei 2,075 s, Wagen am Halt bei 7,775 s. Drei Querungen hinter dem Arm und sechs Wege an den Parkreihen frei. |
| Treppen und Galerie | 14 Läufe × 24 Sprünge = 336 Landungen auf dem erwarteten Profil. Hin und zurück, zwei Kanten, zwei Absprungabstände, gerade sowie diagonal nach innen und aussen. Nach dem Aufsetzen jeweils vorwärts und rückwärts gelaufen. Die vier Durchlässe waren links, mittig und rechts frei. Zwei zusätzliche volle Wege über die Galerien dauerten 378,87 s und 364,50 s. |
| Öffnungen und Möbel | 64 Zargenpositionen in Terminal und Sortierung sowie 26 an den Hallen in beide Richtungen geprüft. Zwölf Gleit- und Sprungproben an Theke, Sitzbank und Band sowie neun Sprünge an Gepäckwagen, Transportkiste, Werkbank und Fahrertür bestanden. An der Stirnseite der Werkbank löst sich Martin rückwärts. |
| Freiflächen | 38 412 Bodenproben und zehn diagonale Querungen in beiden Richtungen. Bus, Zugmaschine, Masten, Montagetisch und Rad sperren ihre sichtbaren Standorte. Weitere 85 268 Strassenproben in Kloten ohne Kollisionskandidaten. |
| Leitwerk | Acht freie Sichtstrahlen bis zum Leitwerk auf 10,7 und 13 m Höhe von Südgalerie, Standplatz, Hangar und Tunnelseite. Aus rund 303 m bleibt das Zeichen hinter dem Galerieglas klein und blass. Nur die zwölf Heckteile haben eine eigene Nebelabstufung. Die übrige Sichtweite blieb bei 240 m. |
| Dienst | Bestehende 36 Fusspositionen, zehn Reserven und elf Patrouillen geprüft. Erste Ankunft der Nachrücker nach 44,0 s auf R1, 19,6 s auf R2 und 54,4 s auf R3. Keine zusätzliche Welle. |
| Ton | Ein Aufruf von `swissKloten` bei Hin- und Rückweg. Lokale Bandquellen in Sortierung und Rücklauf, keine am Tunnel- oder Standplatzanker. Raumwechsel `tube` → `street`. Rückfahrimpulse bei Fahrspur und draussen an der Busgarage. Die Probe erfasst Quellen und Räume. Eine subjektive Hörprobe für Schritte und Hinweise steht aus. |

### Während des Umbaus behobene Fehler

* Beim Sprung vom oberen Nordwestlauf nach unten an der äusseren Glaskante blieb Martin bei z = −70,116 hängen. Die Glasfelder folgen jetzt der Treppenhöhe. Beim diagonalen Aussensprung vom Taxiruf zum Taxisteg lag die problematische Landung bei (−187,177 / 7,126 / −78,455). Der seitliche Abschluss reicht jetzt über den Absatz.
* Beim diagonalen Sprung nach Westen entlang der Sitzbank in der Ankunft von (−135,845 / 0 / 61,86) landete Martin bei (−137,165 / 0 / 61,570) im Rand des niedrigen Körpers. Die Klotener Sitzbänke haben höhere gezeichnete Lehnen, die Bänder seitliche Führungen. Die Kollisionshöhen entsprechen diesen Modellen. Sprunghöhe und Radius blieben unverändert.
* Bei seitlicher Annäherung an Schalter- und Hallenöffnungen fehlte vor der Zarge teilweise die Auflage. Dazu kamen Gegenstände im seitlichen Anmarsch. Schwellenplatten, versetzte Theke, Palette und Arbeitsmittel halten die Öffnungen frei. Im Hangar liegen die Binderstützen neben den Toren. Am Ostausgang des Schleusengangs (−208,5 / 0 / 38,12) ragte die rechnerische Öffnung 8 cm über die Südwand hinaus. Die Wegprobe mit Radius 0,302 m bestand, Martin mit 0,32 m klemmte beim Laufen. Der Gang ist jetzt 12 statt 11 m tief. Alle 90 Randpositionen wurden mit `move` und Spielerradius in beiden Richtungen nachgeprüft.
* Ein erster Rolltorentwurf liess den gemeinsamen Schranken-Test in `tests/swiss-welt.mjs` scheitern. Das Tor nutzt jetzt den vorhandenen Typ `shutter` und `gateLift`. Der unveränderte Test besteht.

### Abfahrt und Fortsetzen

`swiss-einsatz.js#beleg` setzt die Frachtfreigabe im Radius von 66 m um die Frachtannahme oder 24 m um die Motorenprüfung. Auf Normal begann die Abfahrt vom Verladehof bei (207,78 / 239,35), vom Werkdienst bei (190,22 / 248,87) in x/z. Beide Male waren der Abstand unter 17,75 m und die Sicht auf (206 / 1,57 / 260,18) geprüft. Das Tor war nach 0,558 s aus der Durchfahrt, der vordere Stossfänger nach 1,058 s an der Schwelle. Die Bremsprobe mit besetzter Fahrbahn, Wiederanfahren und der separate Lauf bis z = 353,7 an der Zollschleuse gelangen. Bei zügiger Übernahme endet die Mission bereits während der Fahrt.

* Jeder vollständige Weg schrieb die automatischen Kontrollpunkte 2–5 und las sie wieder. Zusätzlich wurden vor der Halle unter 19,5 m Abstand und nach Beginn der Abfahrt eigene Kopien geladen. Dieselben Folgeeingaben ergaben genau eine Übernahme und keine doppelte Flucht. Zwei weitere Läufe luden während des Torhubs. Bei älteren Abfahrten ohne `klotenR17` stellt der erste Verkehrstakt den Hub aus `sw.abfahrt` wieder her.
* Die Altstände auf Galerie Nord (−113,53 / 9,62 / −76,88) und am Sortierband (23,22 / 0 / 3,71) liessen sich laden und je 50 Takte weiterspielen. Von acht alten automatischen Speicherstellen hatten beim ersten Vergleich zwei keinen Boden und eine lag 1,25 m zu hoch. Taxisteg, Bandwarte und der Verlauf der Gepäckpassage erhalten diese Standorte. Jetzt liegen alle acht Abweichungen unter 2 cm.
* Ein absichtlich ungeschützter Versuch auf P3 endete nach 17,43 s mit dem Tod. Fortsetzen lud den unverletzten Anfang. Wiederholen als Kapitelprobe startete auf P3 und liess den Fortsetzungsstand in Mission 03 bestehen.

## Versorgung und Grenzen

Die Verteilung erhält IDs, Arten, Ränge und Mengen. Auf Leicht sind 21, auf Normal 18, auf Schwer 15 Funde aktiv. Alle **54** Fälle bestanden Anmarsch vom Raumanker, Auflage, Sichtschutz hinter der Rückwand, Fokus, Entnahme und Laden ohne Doppelentnahme. Automatik für kleine Vorräte und Bedienung der grösseren Packungen wurden getrennt geprüft. Auch drei Altstände mit bereits angebrochenen Vorräten blieben gültig.

Abflug und Ankunft haben Erste-Hilfe-Stellen, die Ankunft einen offenen Dienstschrank. Im Crewraum liegt das kleine Set auf einem niedrigen Bord. Zwischenlager und Werkstatt trennen Munition und Verbandsmaterial. In der Wartung verteilen sich die drei Vorräte auf getrennte Halter, Schrank und Materialwagen. Die gemeinsame Nische am Standplatz liegt geschützt am Rand vor dem offenen Gefecht. Niedrige Auflagen von 0,12–0,21 m halten die Höhenprüfung in `swiss-versorgung.js#erreichbar` ein.

**Noch offen sind die festen Zusatzwaffen in Hangarwerkstatt und Geräteausgabe.** `swiss-einsatz.js#vorbereiten` beginnt mit leerem `s.items`. `swiss-fundplan.js#arten` und `swiss-versorgung.js#entnehmen` kennen Gesundheit, Schutz und Munition. `mission.js#focus` bietet für SWISSMAN die reguläre Gegnerbeute an. `save.js#pruefeSwissBestand`, `inventory` und `swissBeute` prüfen Bestand und Herkunft. Ein ansonsten gültiger Teststand mit nur einer zusätzlichen Uzi in `s.items` wurde durch `swiss-lauf.js#lesen` verworfen.

Für die Integration braucht es stabile Waffenfund-IDs je Ort, ein Weltmodell mit Auflage und Sichtprüfung, Fokus und Tausch über `beute.js#take` sowie eine gespeicherte Zuordnung von mitgenommener und zurückgelegter Waffe. Alte Stände brauchen einen gültigen Anfangswert. Die Dienstwaffen der Gegner 28 und 30 (`compact` in der Hangarwerkstatt und `pump` im Werkzeuggang) wurden regulär fallengelassen, getauscht, geladen, zurückgetauscht und erneut geladen. Diese Probe deckt nur Gegnerbeute ab.

## Bedienung und Bilder

In Chrome bestanden alle zwölf Kombinationen. Playwright steuerte Tastatur und Maus, Chrome DevTools emulierte Touch, ein synthetisches Standard-Gamepad lieferte Achsen und Tasten. Pro Gerät liefen der Auf- und Abstieg an der Nordgalerie mit Blickwechsel, das Öffnen der Tür Abgang–Zwischenlager, der Tausch „Walze 12 gegen MP5“ und die Übernahme mit Bericht. Die Einzelproben setzen einen definierten Startort und halten Gegner vorübergehend an. Physische Mobilgeräte und Hardware-Controller wurden nicht getestet.

Die Vergleichsbilder verwenden dieselbe Fussposition, Blickrichtung, Neigung, Waffe und Auflösung von 1120 × 630. `tests/kloten-bilder.py` enthält die genauen Einstellungen. Die Abfahrt zeigt einen vorbereiteten Bildzeitpunkt 1,4 s nach dem Auslöser. Die Bewegung und der Abschluss wurden separat im Durchgang geprüft.

| Standort | Vorher | Nachher |
|---|---|---|
| Parkdeck zum Terminal | [Ausgangsstand](previews/kloten-02/vorher-parkdeck.jpg) | [Umbau](previews/kloten-02/nachher-parkdeck.jpg) |
| Abflughalle nach oben | [Ausgangsstand](previews/kloten-02/vorher-abflug.jpg) | [Umbau](previews/kloten-02/nachher-abflug.jpg) |
| Oberes Podest nach unten | [Ausgangsstand](previews/kloten-02/vorher-podest.jpg) | [Umbau](previews/kloten-02/nachher-podest.jpg) |
| Ankunft | [Ausgangsstand](previews/kloten-02/vorher-ankunft.jpg) | [Umbau](previews/kloten-02/nachher-ankunft.jpg) |
| Sortierband | [Ausgangsstand](previews/kloten-02/vorher-band.jpg) | [Umbau](previews/kloten-02/nachher-band.jpg) |
| Tunnel zum Flugzeug | [Ausgangsstand](previews/kloten-02/vorher-tunnel.jpg) | [Umbau](previews/kloten-02/nachher-tunnel.jpg) |
| Werkzeuggang zur Halle | [Ausgangsstand](previews/kloten-02/vorher-werkzeuggang.jpg) | [Umbau](previews/kloten-02/nachher-werkzeuggang.jpg) |
| Abfahrt | [Ausgangsstand](previews/kloten-02/vorher-abfahrt.jpg) | [Umbau](previews/kloten-02/nachher-abfahrt.jpg) |

* Schmaler Bildschirm mit HUD, 740 × 360 — [P3](previews/kloten-02/hud-parkdeck.jpg) und [Abfahrt](previews/kloten-02/hud-abfahrt.jpg).
* Detailansichten — [Check-in](previews/kloten-02/detail-check-in.jpg), [Passerelle](previews/kloten-02/detail-passerelle.jpg), [B 14](previews/kloten-02/detail-brueckenkopf.jpg), [Materialnische](previews/kloten-02/detail-material.jpg), [Werkbank](previews/kloten-02/detail-werkbank.jpg) und [Tore](previews/kloten-02/detail-frachthangar.jpg).
* Leitwerk, 1600 × 900 — [Südgalerie](previews/kloten-02/kloten-leitwerk-galerie.jpg), [Standplatz](previews/kloten-02/kloten-leitwerk-standplatz.jpg) und [Rückblick aus dem Hangar](previews/kloten-02/kloten-leitwerk-hangar.jpg). Blickziel (179,05 / 10,7 / 87) von (−93,15 / 9,62 / −44,8), (141 / 0 / 107) und (260 / 0 / 192).

### Bildzeiten

Chrome mit ANGLE/D3D11 auf Radeon 740M. Jeweils 120 Abstände von `requestAnimationFrame` nach zwölf Aufwärmbildern, fester Bildausschnitt ohne HUD, 1120 × 630. Gemessen wird der Bildtakt beim Zeichnen der Szene. Die Werte enthalten weder eine vollständige Kampfsimulation noch eine isolierte GPU-Zeit. Die übrige Systemlast war nicht kontrollierbar.

Im Vergleichslauf wurde der Ausgangsstand zwischen zwei Läufen des Umbaus gemessen. Jede Zelle enthält Median / 95. Perzentil / Maximum in ms, dahinter die Anzahl der Abstände über 40 ms.

| Blick | Ausgangsstand | Umbau, erster Lauf | Umbau, Wiederholung |
|---|---|---|---|
| Abflug und Glas | 16,7 / 33,3 / 33,6 · 0 | 16,7 / 33,3 / 33,5 · 0 | 16,9 / 33,4 / 49,7 · 1 |
| Sortierband | 16,7 / 33,4 / 50,0 · 1 | 16,7 / 16,8 / 33,6 · 0 | 16,7 / 33,4 / 49,9 · 1 |
| Tunnel zum Vorfeld | 16,7 / 33,5 / 49,5 · 1 | 16,8 / 33,5 / 50,2 · 1 | 33,2 / 33,5 / 34,2 · 0 |

**Keine gesicherte konstante Bildrate.** Die ersten kurzen Messungen vor dem Umbau ergaben an allen drei Blicken einen Median von 16,7 ms, also rund 60 Bildern/s. In einem weiteren Vergleich stieg der Median nach dem Umbau am Band und am Vorfeld auf 33,2 bzw. 33,3 ms, also etwa 30 Bilder/s. Ein einzelner Durchlauf des Umbaus fiel noch stärker ab. An Glas, Band und Vorfeld gab es dabei 39, 40 und 75 Intervalle über 40 ms, das Maximum lag bei 199,9 ms. Diese Aussetzer waren im anschliessenden Dreiervergleich nicht in diesem Ausmass reproduzierbar. Die Ursache ist offen. Für einen belastbaren Leistungstest die drei Ansichten mit `--nur zeit` auf einem unbelasteten Zielgerät wiederholen. Die Sichtweite wurde für die Fernansicht ausschliesslich am Leitwerk erweitert. Spielrelevante Objekte blieben erhalten.

## Änderungen und Wiederholung der Prüfung

| Gemeinsame Datei | Begrenzter Eingriff |
|---|---|
| `swiss-plan.js` | Ein benannter Import und innerhalb `case 2` der Westdurchlass, die Tiefe des Schleusengangs, Anschlüsse, Aufruf `kloten(m,b)` und die beiden `Z`-Listen. Ende von `case 1` und Beginn von `case 3` unverändert. |
| `swiss-bau.js` | Import der örtlichen Bauhelfer, Blickwinkel beim Klotener Start und Aufrufe in `einbauten` für Fall 2. |
| `swiss-requisiten.js` | Klotener Importe und Aufrufe für Schwellen, Vorfeld, Ablagen und Möbelhöhen. Vier Stellplätze in `objekte[2]` angepasst. In `verkehr` übernimmt nur `q.n===2` die Abfahrtszeit für den vorhandenen Torantrieb. |
| `swiss-ortsbau.js` | Drei Importe und ausschliesslich `kloten` als Zeichenfunktion. Veraltete doppelte Markierungen, Stangen und Anzeigetafeln entfernt, Kofferhöhe und Binderpositionen berichtigt. Dieser Anschluss ist nötig, um die örtlichen Modelle und bewegten Anzeigen in die vorhandene Szene einzuhängen. |
| `swiss-kulisse-ton.js` | Nur `if(n===2)` mit den örtlichen Quellen. |
| **`swiss-fundplan.js`** | **Eine Kloten-Zeile** in `bauen` nach den Extras und vor der Schwierigkeitsauswahl. Sie ergänzt Ortsdaten je stabiler ID. Die ersten beiden `orte`-Einträge, Depot-Schleife, Arten und Standardwerte sind bytegleich zum Ausgangsstand. |

Die neuen Module [swiss-kloten.js](swiss-kloten.js), [Terminal](swiss-kloten-terminal.js), [Sortierung](swiss-kloten-sortierung.js), [Vorfeld](swiss-kloten-vorfeld.js) und [Funde](swiss-kloten-funde.js) enthalten den örtlichen Entwurf. Die neun neuen Tests sind unten aufgeführt. Dazu kommen dieser Bericht und 27 Bilder in `previews/kloten-02/`. `swiss-anbauten.js`, `swiss-atlas.js`, `swiss-dienstplan.js`, alle anderen Missionen sowie gemeinsame Physik, Inventar, Kampf, Eingabe, Speicher und Audio-Engine blieben unverändert. Alle Änderungen einschliesslich der neuen Dateien wurden gegen den Ausgangscommit geprüft. `git diff --check` war sauber.

Aus `fehldruck/` mit Node 24, Python, Playwright und Chrome ausführen. Für die Browserläufe `python serve.py --port 8218` in einem eigenen Terminal starten. Der erste Befehl liest mit `git show` die seit PR #19 veränderten Ausgangsmodule und erzeugt ausschliesslich temporäre Kloten-Spielstände. Die Vergleichstests berücksichtigen auch die späteren Änderungen der Bewegung und des Testspielers aus PR #20.

~~~text
node tests/kloten-kontrollpunkte.mjs --sichern
node tests/kloten-kontrollpunkte.mjs
node tests/kloten-altstand.mjs
node tests/kloten-funde.mjs --alt
node tests/kloten-terminal.mjs
node tests/kloten-sortierung.mjs
node tests/kloten-vorfeld.mjs
node tests/kloten-wege.mjs
python -B tests/kloten-bedienung.py
python -B tests/kloten-bilder.py vorher
python -B tests/kloten-bilder.py nachher
python -B tests/kloten-bilder.py nachher --nur details
~~~

Die vorhandenen Tests `swiss-welt.mjs`, `swiss-geometrie.mjs`, `swiss-strassen.mjs`, `swiss-fundorte.mjs`, `swiss-einrichtung.mjs`, `swiss-dienst-posten.mjs`, `swiss-dienst-wege.mjs 2` und `swiss-sicht.mjs --galerie` bestanden. `swiss-umbau.mjs` bestand ebenfalls, fand im isolierten Verzeichnis aber keine exportierten Altstände. Die oben beschriebenen Ladeproben verwenden deshalb eigene, nachweislich alte Kloten-Stände.

## Integration mit Zürich nach PR #20

Der Veröffentlichungsbranch basiert auf `7365f322132fdda4aa1748e4789f91d261ae039f` mit den Zürcher Änderungen aus [PR #20](https://github.com/werislav1996/spasswebsite/pull/20). Der Vergleich mit dem getrennten Kloten-Commit `b2a7688` ergab in allen sechs gemeinsamen Spieldateien dieselben Kloten-Änderungen. Die Änderungen aus Zürich sind vollständig erhalten. In `swiss-fundplan.js` steht die Zeile für Level 2 jetzt am Ende von `depotsUndExtras`. Zürich nutzt weiterhin `m.ablagen` mit eigenen Waffen und Vorräten.

* `node tests/kloten-uebergang.mjs` spielte auf Normal den TV-Einstieg, „NEI“, die Waffenaufnahme und den Weg zum Lieferhof in 242,60 s. Der direkte Wechsel und das Fortsetzen aus einer Kopie desselben Spielstands führten auf P3 mit voller Startausrüstung, 18 Klotener Vorräten und ohne Zürcher Auftakt, Waffenfunde oder Quartierdaten.
* Abflug dauerte 310,02 s, Ankunft 252,67 s. Auf beiden Wegen folgten die Frachtfreigabe, eine Fluchtmeldung, die Übernahme und der spielbare Start von Mission 03. `node tests/kloten-wege.mjs normal` prüfte zusätzlich den Wechsel im Abgang in 245,14 s und das Laden vor und nach der Abfahrt.
* Im kombinierten Stand bestanden 1 800 Zürcher und 336 Klotener Sprungproben, die Galeriedurchlässe, die Sitzbank- und Zargentests sowie die Fundproben beider Level. Die acht alten Kontrollpunkte und die beiden älteren Spielstände auf der Galerie und am Sortierband liessen sich laden. In Chrome liefen der reguläre Zürcher Start, das Fortsetzen ohne wiederholte Ansage und die Klotener Kapitelwahl ohne Seitenfehler.
* Die beiden zusätzlichen festen Waffen bleiben offen. Die neuen Waffenablagen aus PR #20 sind an Zürich gebunden. Die oben beschriebenen Messungen auf Leicht und Schwer und die Bildzeiten stammen aus der Einzelabnahme.
