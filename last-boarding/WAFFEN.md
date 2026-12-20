# Last Boarding · Waffen und Testbericht

## Visierungen und Handgriffe vom 20. Dezember 2026

Im Training die TED-AR mit Offen, Rotpunkt, Holo und ACOG vergleichen. Das offene Visier zielt über die Kornspitze in der Mitte der Kimme. Bei der TED-VENTION kurz anlegen, lösen und gleich wieder anlegen. Mit dem ACOG öffnet sich die grosse Maske ab 68 % des Zielübergangs und ist bei 92 % vollständig sichtbar. Die Bewegung kehrt bei einer Unterbrechung aus der erreichten Stellung um. Die PAW-90 zieht ihr Magazin seitlich unter der Brücke hervor. Das lässt sich in der Werkstatt auch mit XL-Magazin ansehen.

- [view.js](view.js) verwendet mit `mounts`, `stations` und `glassFrame` dieselben Montagepunkte für Vorschau, Fundstück und ausgerüstete Waffe. Die Modellmasse stehen in [foundry.js](foundry.js). Die Klasse gibt die Grundhaltung vor. Schiene, Kornauflage und hintere Öffnung bestimmen die Visierlinie. Beide Bildschirmachsen erhalten denselben Projektionsfaktor. Die Kamera der Spielwelt behält den Zoom aus [gear.js](gear.js). Der kurze Schussimpuls dreht die Waffe um die hintere Öffnung.
- [mission.js](mission.js) liest den Übergang der Maske aus der Waffenansicht. Die Zeittoleranz von einer Nanosekunde verhindert, dass eine auslaufende Lade- oder Wechselzeit den ersten möglichen Schuss um ein Bild verschiebt. Das Profil `ted.boarding.profile.2`, die IDs, Aufsätze und Spielwerte bleiben erhalten.
- [foley.js](foley.js) mischt bei rascher Folge weniger lange Reflexionen bei. Während des Funks sinkt der Raumanteil stärker als der direkte Schuss. Das gilt für den Waffenmixer von Last Boarding. Der gemeinsame Aufruf mit zwei Argumenten bleibt erhalten.

Die folgenden Zusatzprüfungen laufen ab dem Repo-Stamm. `BOARDING_SHOTS` bezeichnet einen separaten Testordner. Die Visierprüfung erzeugt unter `visiere` pro Breite eine lokale `index.html` mit 116 Aufnahmen und `messung.json`. Orange markiert besondere Montagen und die Extremgrössen je Rundvisier. Das Skript projiziert die Ringpunkte vor der Rasterung und kontrolliert die Lage beider Visierpunkte sowie die HUD-Mitte in CSS-Pixeln. Die verdeckten Tuben der Präzisionsgewehre werden geometrisch mitgeprüft. Die Messung ist unabhängig von zufälliger Streuung.

```powershell
python -X utf8 tests/last-boarding-sights.py
python -X utf8 tests/last-boarding-aim-controls.py
python -X utf8 tests/last-boarding-cadence.py
python -X utf8 tests/last-boarding-fire.py --arsenal-sparks
```

In Chrome 159 hielten die 348 Kombinationen bei 390 × 844, 844 × 390 und 1366 × 768 die Grenzwerte von 2 CSS-Pixeln Achsversatz und 2 % Ringabweichung ein. Bei 36 Eingabefolgen fiel der Schuss nach dem Laden und nach dem Wechsel jeweils ins erste erlaubte Bild. Die Prüfung simuliert Bildaufrufe mit 30, 60 und 120 Hz. Bei 120 Hz verarbeitet die mobile Ansicht wegen ihrer 14-ms-Grenze jeden zweiten Aufruf. Touch wurde emuliert. Die Fingerprüfung verwendet vereinfachte Kontaktflächen, die Klangprüfung technische Signalwerte.

## Frühere Berichte

[Waffenprofile, Schussablauf und neue Messungen vom 19. Dezember 2026](WAFFENGEFUEHL.md) · Die folgenden Bilder und Messwerte dokumentieren den früheren Stand vom 18. Dezember.

Stand 18. Dezember 2026 · Ausgangspunkt [eae0a05](https://github.com/werislav1996/spasswebsite/commit/eae0a054c5a809510c7068cd46557f865512113a) · [Missionsablauf](ENTWICKLUNG.md)

[Schuss, Dämpferrauch und Trefferfeedback mit Bildern und Tonmessung](SCHUSS.md) · Die bisherigen Modelltafeln und die folgenden historischen Messwerte bleiben als Vergleich erhalten.

Alle 29 Modelle lassen sich in der Werkstatt drehen, vergrössern und mit dem anderen Platz vergleichen. Unter **Ansehen**, **Nachladen**, **Leer** und **Schuss** spielt die Vorschau die jeweilige Aktion ab. Mit **Training** lässt sich die Auswahl direkt ausprobieren. Die Werkstatt zeigt Stärke, Schussfolge, Zeit zum Zielen, Rückstoss, Mobilität, Ladezeit und Kapazität als Spielwerte.

[![Werkstatt mit TED-AR, drehbarem Modell und Aufsätzen](waffenbilder/werkstatt.webp)](waffenbilder/werkstatt.webp)

[Wertevergleich](waffenbilder/vergleich.webp) · [Werkstatt auf dem Handy](waffenbilder/mobile-390.png) · [PAW-90 in der Ego-Sicht](waffenbilder/pose-5-0.webp) · [Absehen der TED-VENTION](waffenbilder/pose-2-1.webp) · [CAT-47 beim Nachladen](waffenbilder/pose-4-2.webp)

## Bildvergleich

Jede Klassenübersicht zeigt pro Waffe sechs Aufnahmen. Auf das Seitenprofil folgen die Ego-Sicht, die Zielansicht und drei Phasen des Nachladens bei leerem Magazin mit 28 %, 54 % und 82 % der jeweiligen Dauer. Die Seitenansichten sind für den Formvergleich auf das Bildfeld eingepasst. Die fünf übrigen Aufnahmen stammen aus dem Training bei 960 × 540 Pixeln mit dem Standardvisier der jeweiligen Waffe.

| [8 Sturmgewehre](waffenbilder/ar.webp) | [5 Maschinenpistolen](waffenbilder/smg.webp) | [4 Scharfschützengewehre](waffenbilder/sniper.webp) |
| --- | --- | --- |
| [4 leichte Maschinengewehre](waffenbilder/lmg.webp) | [4 Schrotflinten](waffenbilder/shotgun.webp) | [4 Pistolen](waffenbilder/pistol.webp) |

[![Alle 29 Modelle nach Klasse und Speicher-ID](waffenbilder/arsenal.webp)](waffenbilder/arsenal.webp)

Beim Vergleich der ersten Aufnahmen fielen Lücken an Zweibeinen und Kornsockeln sowie die verdeckte zweite Grifföffnung der PAW-90 auf. Die neue Geometrie verbindet die Gelenke und lässt beide Öffnungen frei. Die TED-AR hat eine offene Schulterstütze. Die AERO-C hebt sich durch eine geschlossene Klappstütze mit erhöhter Wangenauflage ab. Bei den Pistolen unterscheiden sich unter anderem die Kontur des Schlittens, der freiliegende Lauf der SAMT-9 und die Griffschalen.

## Prüfung pro Waffe

Die Nummer links entspricht der gespeicherten ID. **Animation** nennt die sichtbare Bewegung und die Zeit für reguläres Nachladen. Bei leerem Magazin dauert die Sequenz 22 % länger und erhält eine zusätzliche Verschlussbewegung. Im damaligen Stand führte die Hand bis zu drei Patronen einzeln zu. Die aktuelle Fassung zeigt die vollständige Füllung. **Sound** nennt den Grundfrequenzparameter der Synthese und den Test beider Klangvarianten. Die Frequenz ist kein Messwert aus einer Tonaufnahme.

**Aufsätze** zählt Kombinationen mit jeweils einer von vier Visierungen, optionalem Laser, Schalldämpfer und XL-Magazin sowie vier Oberflächen. Ein zusätzlicher Vordergriff verdoppelt die Zahl bei den 15 dafür vorgesehenen Modellen. **Gameplay-Test** nennt den geprüften Feuermodus. Jeder Eintrag umfasst auch den unten beschriebenen Missions- und Touchtest.

| Waffe | Klasse | Modell | Animation | Sound | Aufsätze | Gameplay-Test | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 00 · TED-AR | Sturmgewehr | [M4A1](waffenbilder/ar.webp) | Kurvenmagazin · 1,35 s | 108 Hz · 2/2 | 256 mit Griffoption | Automatik | Bestanden |
| 04 · CAT-47 | Sturmgewehr | [AK-47](waffenbilder/ar.webp) | Bogenmagazin · 1,55 s | 101 Hz · 2/2 | 256 mit Griffoption | Automatik | Bestanden |
| 07 · GOLDEN TED | Sturmgewehr | [SCAR-H](waffenbilder/ar.webp) | Kastenmagazin · 1,26 s | 119 Hz · 2/2 | 256 mit Griffoption | Automatik | Bestanden |
| 15 · AERO-C | Sturmgewehr | [ACR](waffenbilder/ar.webp) | Kurvenmagazin · 1,44 s | 118 Hz · 2/2 | 256 mit Griffoption | Automatik | Bestanden |
| 16 · FÉLIN F1 | Sturmgewehr | [FAMAS](waffenbilder/ar.webp) | Magazin hinten · 1,64 s | 136 Hz · 2/2 | 256 mit Griffoption | 3er-Serie | Bestanden |
| 17 · GATE-16 | Sturmgewehr | [M16A4](waffenbilder/ar.webp) | Kurvenmagazin · 1,48 s | 112 Hz · 2/2 | 256 mit Griffoption | 3er-Serie | Bestanden |
| 18 · FALKE | Sturmgewehr | [FAL](waffenbilder/ar.webp) | Kastenmagazin · 1,69 s | 83 Hz · 2/2 | 256 mit Griffoption | Einzelfeuer | Bestanden |
| 19 · TATZE-21 | Sturmgewehr | [TAR-21](waffenbilder/ar.webp) | Magazin hinten · 1,71 s | 125 Hz · 2/2 | 256 mit Griffoption | Automatik | Bestanden |
| 01 · MIAU-7 | MP | [MP5K](waffenbilder/smg.webp) | Kurzes Gehäuse, langer Magazinweg · 1,04 s | 153 Hz · 2/2 | 128 | Automatik | Bestanden |
| 05 · PAW-90 | MP | [P90](waffenbilder/smg.webp) | Magazin oben · 1,73 s | 175 Hz · 2/2 | 128 | Automatik | Bestanden |
| 13 · LYNX 3 | MP | [Vector](waffenbilder/smg.webp) | Versetztes Magazin · 1,29 s | 149 Hz · 2/2 | 256 mit Griffoption | Automatik | Bestanden |
| 20 · UMPF-45 | MP | [UMP45](waffenbilder/smg.webp) | Stangenmagazin · 1,34 s | 139 Hz · 2/2 | 256 mit Griffoption | Automatik | Bestanden |
| 21 · MINI MIEZ | MP | [Mini-Uzi](waffenbilder/smg.webp) | Magazin im Griff · 1,17 s | 193 Hz · 2/2 | 128 | Automatik | Bestanden |
| 11 · ATLAS B7 | Leichtes MG | [M240](waffenbilder/lmg.webp) | Gurtkasten und Deckel · 2,58 s | 94 Hz · 2/2 | 256 mit Griffoption | Automatik | Bestanden |
| 12 · FELIX MAX | Leichtes MG | [RPD](waffenbilder/lmg.webp) | Trommel · 2,87 s | 82 Hz · 2/2 | 256 mit Griffoption | Automatik | Bestanden |
| 24 · AUGE H | Leichtes MG | [AUG HBAR](waffenbilder/lmg.webp) | Magazin hinter dem Griff · 2,09 s | 106 Hz · 2/2 | 128 | Automatik | Bestanden |
| 25 · MOGGI 4 | Leichtes MG | [MG4](waffenbilder/lmg.webp) | Gurttasche und Deckel · 2,76 s | 89 Hz · 2/2 | 256 mit Griffoption | Automatik | Bestanden |
| 02 · TED-VENTION | Präzision | [Intervention](waffenbilder/sniper.webp) | Kammerstängel · 1,85 s | 88 Hz · 2/2 | 256 mit Griffoption | Repetierer | Bestanden |
| 03 · BARRETTED | Präzision | [Barrett M82](waffenbilder/sniper.webp) | Kastenmagazin · 2,04 s | 71 Hz · 2/2 | 256 mit Griffoption | Einzelfeuer | Bestanden |
| 22 · WACHT-2K | Präzision | [WA2000](waffenbilder/sniper.webp) | Kurzes Magazin hinten · 2,16 s | 92 Hz · 2/2 | 128 | Einzelfeuer | Bestanden |
| 23 · MOND-21 | Präzision | [M21](waffenbilder/sniper.webp) | Kastenmagazin · 1,74 s | 97 Hz · 2/2 | 128 | Einzelfeuer | Bestanden |
| 09 · DONNERPFOTE | Flinte | [SPAS-12](waffenbilder/shotgun.webp) | Vorderschaft · 1,82 s | 73 Hz · 2/2 | 128 | Vorderschaft | Bestanden |
| 10 · KATER 12 | Flinte | [AA-12](waffenbilder/shotgun.webp) | Trommel · 1,96 s | 86 Hz · 2/2 | 128 | Automatik | Bestanden |
| 26 · MURR-14 | Flinte | [M1014](waffenbilder/shotgun.webp) | Röhrenmagazin · 1,97 s | 79 Hz · 2/2 | 128 | Einzelfeuer | Bestanden |
| 27 · WESTERN 87 | Flinte | [Winchester 1887](waffenbilder/shotgun.webp) | Unterhebel · 1,78 s | 69 Hz · 2/2 | 128 | Unterhebel | Bestanden |
| 06 · TED-45 | Pistole | [USP .45](waffenbilder/pistol.webp) | Griffmagazin · 0,88 s | 134 Hz · 2/2 | 128 | Einzelfeuer | Bestanden |
| 08 · SAMT-9 | Pistole | [M9](waffenbilder/pistol.webp) | Offener Schlitten · 1,08 s | 162 Hz · 2/2 | 128 | Einzelfeuer | Bestanden |
| 14 · DESERT EAGLE · GOLD | Pistole | [Desert Eagle](waffenbilder/pistol.webp) | Schlitten und Glanz bei Inspektion · 1,42 s | 77 Hz · 2/2 | 128 | Einzelfeuer | Bestanden |
| 28 · GLÖCKLI | Pistole | [Glock 18](waffenbilder/pistol.webp) | Kompakter Schlitten · 1,12 s | 181 Hz · 2/2 | 128 | Automatik | Bestanden |

## Was bleibt im Spielstand erhalten?

- Der Schlüssel `ted.boarding.profile.2`, Revision 6 und die Plätze im Flugbuch bleiben bestehen. Die IDs 0–14 behalten Namen, Kapazität, Schussintervall, reguläre Ladezeit, Gewicht und Stärke. Neue Modelle belegen 15–28. GOLDEN TED übernimmt die SCAR-H-Rolle und bleibt die Belohnung für den Kampagnenabschluss. Alle 14 Ergänzungen stehen ab dem Start zur Verfügung.
- Basis und Nacht sind sofort verfügbar. Sand wird nach dem ersten Aktenfund oder dem Abschluss freigeschaltet, Aurora nach dem Abschluss. Die drei Werkstattprofile speichern die Wahl unabhängig vom aktuell aufgehobenen Modell.
- [gear.js](gear.js) legt Modell, Klasse, Feuermodus und Spielwerte fest. `boardingKit.normalize` verwirft inkompatible Griffe. [flightbook.js](flightbook.js) berücksichtigt auch Holo und Griff beim Unterscheiden zweier Feldvarianten derselben ID. [pickups.js](pickups.js) übergibt Ausführung und verbleibende Munition. Die bisherigen Gegnerrollen und ihre Fundstücke bleiben zugeordnet.
- [foundry.js](foundry.js) liefert die Gehäuse, Magazine und beweglichen Teile. [view.js](view.js) baut daraus Vorschau, Bodenmodell und Ego-Sicht mit Handschuhen. Der HUD-Pfad in [outlines.js](outlines.js) ist die projizierte Standardform der ID. Geometrien und Materialien werden wiederverwendet. Die Tafeln in diesem Bericht werden vom Spiel nicht geladen.
- [mission.js](mission.js) steuert Anlegen, Sprintende, Schussfolge, Streuung, Wechsel und Nachladen. Die Werkstatt und das Spiel verwenden dieselben Zeitmarken für die Geräusche. [foley.js](foley.js) erzeugt den Klang lokal und kombiniert ihn mit der Raumantwort von Kabine, Brücke, Halle, Tower, Terminal oder Vorfeld. Nur Last Boarding aktiviert die erweiterten Klangprofile.

## Ergebnisse und Grenzen

Geprüft unter Windows mit Node.js 24.15.0, Playwright und Chrome 159.0.8154.108. Die Browserläufe verwenden einen lokalen HTTP-Server und WebGL mit aktiviertem SwiftShader-Fallback. Der Testtreiber injiziert die Steuerung in die Browserantwort, taktet die Simulation und ersetzt für die beschleunigten Läufe den Mausfang. Im ausgelieferten Spiel gibt es keinen Testzugang.

| Bereich | Ergebnis | Geprüfter Umfang |
| --- | --- | --- |
| Automatisierte Tests | 59 bestanden, 0 übersprungen | Bestehende Missions-, Speicher- und Eingabetests sowie Katalog, Modelle, Optiken, Aufsätze und Klang. |
| Werkstatt im regulären Spiel | Bestanden | Ohne Eingriff in die Spielskripte mit der Tastatur gedreht, vergrössert, automatische Drehung gestartet, alle vier Vorschauaktionen abgespielt und die AERO-C mit Holo und Griff nach einem Neuladen wieder vorgefunden. |
| Varianten | 5’632 von 5’632 | Pro Kombination Kapazität, Modellgrösse und gültige Transformationsmatrizen in Ruhe, beim Schuss, bei der Inspektion und in zwei Ladephasen. Zusätzlich Geometriewechsel für Optiken und XL-Magazin sowie die sichtbaren Zusatzteile je Modell. |
| Training | 29 von 29 | Ausrüsten, Sprint und Verzögerung beim Anhalten, einmal drücken und halten, gezielter Treffer, Inspektion, teilweise nachladen, leerschiessen, automatisch nachladen, wechseln und zurückwechseln. |
| Mission | 29 von 29 | Neustart über die Schaltfläche. Pro Waffe ein gezielt platzierter Bodenfund in Abschnitt `stage=2`. Tausch, drei verbleibende Patronen, Aufsätze und abgelegte Waffe mit zwei Patronen nach dem Lesen des gespeicherten Kontrollpunkts geprüft. |
| Touch | 29 von 29 | In Chrome bei 844 × 390 über die Touch-Tasten gezielt, geschossen, nachgeladen, hin- und zurückgewechselt und inspiziert. Werkstatt zusätzlich bei 390 × 844 und 360 × 640 geprüft. Sperre von GOLDEN TED sowie Übergabe der AERO-C mit Holo, Laser, Griff, Schalldämpfer, XL-Magazin, Nachtlack und 48 Patronen ans Training geprüft. |
| Audio | 116 gestartete Quellen | Pro ID je ein normaler und ein gedämpfter Schuss samt Raumantwort. Keine Starts bei Stummschaltung oder Effektpegel null. Gedämpfte Varianten haben weniger Signalenergie. Die 110 Abschnitte der Funkspur liessen sich dekodieren. |
| Kampagne | 4 von 4 bis zum Ende | Café und Lounge je einmal am Desktop und mit emulierter Touch-Eingabe, darunter ein Durchlauf mit reduzierter Bewegung. Beide mobilen Läufe laden den Fahrzeugkontrollpunkt nach einem echten Seitenneustart. |
| Gemeinsamer Ton | Identische Audiodaten | Über 18 Aufrufe von `Pain.Sound.shot` mit der bisherigen Zwei-Argument-Schnittstelle stimmte die SHA-256-Prüfsumme der erzeugten ersten Audiokanäle mit dem Ausgangsstand überein. Es wurde keine Datei eines anderen Spiels geändert. |
| Geometrie | Mittel 6’660, Maximum 10’692 Dreiecke | Gemessen an den 29 zusammengefassten Standardmodellen ohne Hände und Effekte. Bei den 15 Vorgängern lagen Mittel und Maximum bei 8’066 und 11’564. |

Die vier Kampagnenläufe ergänzen die 29 Einzeltests. Der Variantenlauf prüft die Daten und die Geometrie. Die Bildtafeln dokumentieren die Standardausführungen. Für jede Kombination und jeden Zwischenframe lässt sich damit keine Überschneidungsfreiheit garantieren. Bildrate, Touchgefühl und Klang auf physischen Mobilgeräten sowie ein subjektiver Hörvergleich sind offen.

## Reproduzieren

Die Befehle laufen im Repository-Stamm. Die Browserprüfungen benötigen Python mit Playwright und lokal installiertem Chrome. Nur die Neuberechnung der HUD-Konturen benötigt zusätzlich NumPy und OpenCV. Diese Werkzeuge gehören ausschliesslich zur Entwicklung.

```sh
node --test tests/last-boarding*.test.cjs
python -X utf8 tests/last-boarding-arsenal.py
python -X utf8 tests/last-boarding-browser.py
python -X utf8 tests/last-boarding-arsenal.py gallery
```

Das [Browserprogramm](../tests/last-boarding-arsenal.py) schreibt Bilder in `boarding-arsenal` unterhalb des temporären Verzeichnisses oder des in `BOARDING_SHOTS` gesetzten Pfads. [Die Teststeuerung](../tests/last-boarding-arsenal.js) erfasst die Posen, [das Layout](../tests/last-boarding-gallery.js) ordnet die Bilder nebeneinander an. Nach Geometrieänderungen vor den Tests mit `python -X utf8 tests/last-boarding-outlines.py` die Standardkonturen aktualisieren.
