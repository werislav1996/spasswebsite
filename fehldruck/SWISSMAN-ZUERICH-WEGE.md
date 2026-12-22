# Zürich · Hof, Tram und Druckerei

## Ausgangsbefund

Vergleichsbasis ist `e0ca0ff` im Repository `werislav1996/spasswebsite`. Beide bisherigen Eingabeläufe auf Normal endeten im Lieferhof. Die Haupttreppe führte über Garage und Versand dorthin, die linke Hoftreppe über Einkaufshalle, Pressesteg und Redaktion. Die [Treppenprüfung](SWISSMAN-ZUERICH-TREPPEN.md) dokumentiert die Landungen in beiden Stiegenhäusern.

Die vorgegebenen Weglinien waren begehbar. Abseits davon lieferte `untergrund()` für mehrere freie Stellen den Wert −50, also keinen Boden. Die Tabelle nennt einzelne Messpunkte in Metern. Die neue Höhe ist jeweils mit der Standprobe geprüft.

| Abschnitt | x / z | Früher | Jetzt |
| --- | --- | --- | --- |
| Zugang zum Wohnhof | 12 / 43 | kein Boden | 0 |
| Spielhof | 17 / 76 | kein Boden | 0 |
| Parkfelder | −27 / 113 | kein Boden | 0 |
| Durchfahrt Richtung Tram | 18 / 154 | kein Boden | +2,84 |
| Tor im Gewerbehof | 46 / 210 | kein Boden auf Quartierniveau | +4 |
| Gewerbehof und Anlieferung | 93 / 245 und 150 / 250 | kein Boden auf Quartierniveau | +4 |
| Laderampe und Hofausgang | 260 / 255 und 292 / 243 | kein Boden | +4 |

Die alte Rampe zwischen Einkaufshalle und Marktgasse stieg auf ihrer Mittellinie bereits stetig von 0 auf +4 m. Einen unvermittelten Höhensprung dort konnte ich nicht reproduzieren. Die Tramquerung selbst war passierbar. Hinter dem Südtrottoir führte der alte Weg auf +10 m, wo die Brücke den Zugang zur Redaktion bildete.

Bei der Tiefgarage ergänzte `schliessen()` die zwei geplanten Öffnungen auf der Südseite um zwei weitere Ausschnitte entlang der Wegachsen. Einer lief von x = −52,73 bis −49,13 mitten durch die Trennung zwischen Auto- und Fussweg. Am Drucksaal traf ein 11 m breiter Weg auf einen nur 3,6 m breiten Wandausschnitt.

## Aufbau und Wege

- `swiss-strassenraum.js` legt den Belag, die Bodenfläche und die Trefferfläche zusammen fest. `swiss-karte.js` trennt in Zürich die flachen Wege für Patrouillen und Wegweisung in `m.wegachsen` vom Bodenindex `m.boden`. Die zwölf Läufe im Haus und die vier geneigten Verbindungen ausserhalb bleiben begehbare Flächen. `swiss-einsatz.js` nutzt den separaten Index zur Orientierung. `swiss-welt.js` und `swiss-kulisse.js` lassen die früheren aufgemalten Wegstreifen mit runden Enden weg.
- Die beiden Ausgänge münden über Trockenplatz oder Hoftor in den Hof. Der Gemeinschaftshof misst weiterhin 45 × 33 m. `grundstuecke()` in `swiss-zuerich.js` schliesst freie äussere Grundstückskanten mit sichtbaren Mauern. Nachbarflächen, Rampenanschlüsse und Hauszugänge bleiben offen. Velo-, Durchgangs- und Haltestellendach sind als Regenschutz erfasst.
- Garage und Fussweg steigen zwischen Stützwänden auf +4 m und haben oben einen gemeinsamen ebenen Austritt. Die Einkaufshalle hat zwei Ausgänge nach oben. Die östliche Rampe führt in die Marktgasse, die südliche unter dem Vordach zur Haltestelle. Die beiden abgesenkten Querungen liegen bei x = −25 und x = 32.
- `swiss-plan.js` und `swiss-atlas.js` führen ab Tramquerung über Südtrottoir, Hofdurchfahrt, Hallentor und Gewerbehof auf +4 m. Der kleinere Seiteneingang hinter dem Pfeiler ist eine bedienbare Tür zum Papierlager. Über Arkaden, Ladenpassage, Versand und Rollenbahn bleibt der zweite Zugang zum Drucksaal offen. Beide Seiten erreichen vor dem Saal den optionalen [Sanitätsraum](SWISSMAN-ZUERICH-FUNDE.md). Er hält den Nachschub aus der Schusslinie im Saal und lässt sich auf beiden Hauptwegen auslassen.
- Die festen Tore in `swiss-zuerich.js` und `schliessen()` teilen sich die vorgegebenen Wandöffnungen. Die Südwand der Garage hat 9,2 m für Fahrzeuge und 2,5 m für Fussgänger. Der Drucksaal öffnet sich mit einem 8 m breiten, 4,65 m hohen Ladetor und einem separaten 1,6 m breiten Personaldurchgang zur überdachten Laderampe. Der Lieferhof bleibt Missionsende.
- `swiss-dienstplan.js`, `swiss-postenorte.js` und `swiss-schichtorte.js` teilen die vier alten Posten auf. 21 und 22 stehen in der Lieferbucht, 26 sichert das Hallentor, 27 den Versand. Die drei Posten im Drucksaal bleiben erhalten. Von keinem dieser sieben Startplätze besteht zugleich freie Sicht auf Ladenpassage und Seiteneingang.

## Bestehende Spielstände

`swiss-lauf.js` ruft beim Einlesen `zuerichAlt()` aus `swiss-zuerich-alt.js` auf. Neue und bereits überführte Zürcher Stände tragen `sw.quartier = 1`. Der Umbau läuft einmalig auf der eingelesenen Kopie.

| Früherer Standort | Neuer Anschluss |
| --- | --- |
| Aufgang ab Tramquerung | Je nach Weganteil Südtrottoir, Hofdurchfahrt, Hallentor oder Werkplatz |
| Brücke zur Redaktion | Entsprechende Position zwischen Werkplatz und Gewerbehof |
| Redaktion und Disposition | Gewerbehof vor der Anlieferung |
| Abstieg zum Papierlager | Gewerbehof über Anlieferung bis zur Torstütze |
| Garagenrampe und Fussweg | Gleicher Weganteil auf der angepassten Steigung und am oberen Austritt |

Falls ein neuer Pfeiler, ein Möbel oder eine Figur den Standort belegt, sucht die Übernahme im unmittelbaren Umfeld auf derselben Höhe freien Boden. Türnummern bleiben stabil. Die letzte, früher zur Disposition gehörende Türnummer startet an der neuen Personalpforte geschlossen. Die vier geänderten Posten erhalten ihre neuen Dienstorte. Bereits laufende Gefechte, verlorene Waffen, Munitionsreste, Lebenspunkte, Checkpoint und Messreihen werden berücksichtigt.

## Nachprüfung

Alle Befehle laufen im Verzeichnis `fehldruck`. Für den Vergleich bezeichnet `ALT` den unveränderten Ordner `fehldruck` aus `e0ca0ff`.

| Probe | Ergebnis |
| --- | --- |
| `node tests/swiss-zuerich-wege.mjs` | 310 Strecken in beiden Richtungen zusammen, 64’132 Schritte mit `move()` über rund 4,8 km. Darunter 20 Querwege in beiden Richtungen abseits der Wegführung, diagonale Türdurchgänge, 27 Schwellen und 8 Sichtpaare. |
| `node tests/swiss-zuerich-wege.mjs --referenz ALT --lauf` | 385 vom alten Spiel als begehbar bestätigte Positionen auf Rampen und Stegen übernommen. Start, elf Zwischenpositionen, fallengelassene Waffe sowie je vier automatische Sicherungen der beiden Originalwege geladen und erneut eingelesen. |
| `node tests/swiss-weg.mjs 1 0,1 normal` | Beide vollständigen Wege vom TV bis zum Bericht bestanden. Der erste Sichtkontakt auf dem Hofweg erfolgte erst im Freien. |
| `node tests/swiss-strassen.mjs` | Alle zwölf Karten bestanden. In Zürich ergaben 80’814 Proben keine verdächtige Überschneidung zwischen sichtbarer Architektur und begehbarem Raum. |
| `node tests/swiss-geometrie.mjs` | 40 Wegarme, 138 Profile und 112 Bauten über die Kampagne geprüft. |
| `node tests/swiss-einrichtung.mjs` | 243 Innenräume über alle Karten geprüft. In Zürich sind es 26 Innenräume mit 218 festen Objekten. |
| `python -B tests/swiss-zuerich.py --modus 0 1` | Beide Eingabeläufe mit Chrome und gerenderten Zwischenbildern bei 1366 × 768 abgeschlossen. Keine ausgelassene Etappe. |
| `python -B tests/swiss-zuerich.py --mobil --modus 0 1` | Beide Eingabeläufe bei emulierten 844 × 390 mit Touch-Unterstützung abgeschlossen. Keine ausgelassene Etappe. |

Die Sichtprobe verfolgt Hin- und Rückstrahlen durch das Treppenfenster zum Hofvordach, aus der Durchfahrt zum Tramdach sowie von Querung und Warteinsel zum Tor. Beim letzten Paar werden drei Trampositionen geprüft. Für die Gehprobe sind Türen und Schranke geöffnet. Die geschlossene Personalpforte, die Stützmauer und eine gesperrte Parzelle werden separat geprüft. Der Weg des Reservewagens vom Ladebüro bleibt der Fahrzeugprobe überlassen.

Die Browserläufe verwenden die automatisierten Bewegungs- und Kampfeingaben aus `tests/swiss-weg.mjs`. Die mobile Auflösung ist eine Browseremulation. Aus diesen Läufen ergibt sich keine Aussage über Bedienung oder Bildrate auf einem physischen Mobiltelefon.
