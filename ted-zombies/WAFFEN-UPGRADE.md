# Waffen-Upgrade im Bergkino Rex

Basis `ac20615a3bc215889270a9673967c6e9dbf7724d` auf main. Vergleich mit [PR #8](https://github.com/werislav1996/spasswebsite/pull/8) bei `ade99442bb8eee062f9562540b432a101633afe4`. Eigener Branch `codex/zombies-weapon-overhaul-v2`. Kein Merge des alten Vorschlags.

## Aufgaben und Abnahme

- [x] 1. Beide Quellstände, gemeinsame Basis und Tests abgleichen. Unveränderten Ausgangsstand separat auschecken, Kamera und Spieluhr festlegen, WebGL-Bilder vor dem Umbau sichern.
- [ ] 2. 48 Rückstossfolgen, Masse, Anlegezeit, Dämpfung, Stufen, Richtungsübergabe vor dem Impuls, Gegensteuern, Visier, Wechsel, Sprint, Trägheit und Lexikon verbinden. ShotMotion und Feuerfreigabe erhalten.
- [ ] 3. Colt in eigener Pose führen. Rotationen entkoppeln, Griff, Finger und Ärmel binden, leeres und taktisches Laden mit getrennten Magazinen, Schlitten und loadMarks synchronisieren. Hoch- und Querformat vermessen.
- [ ] 4. Alle Modelle prüfen. P90, M4A1, AK-47 und MG4 individuell führen. Schacht, Gurt, Deckel, Repetition, Pistolen, Schrot je Patrone und Spezialzellen prüfen.
- [ ] 5. Kurze bewegte Spuren und reale Schrotstrahlen, Mündung zwischen Kameras, Nahschutz, Weltkontakte, einheitliche Popcorn- und Burgerflüge, 18 Spezialwirkungen prüfen.
- [ ] 6. Blitzkern, Flammen, Reflex, Rauch, Auswurf, Hülsenflug und Aufprall mit begrenzten Pools und reduzierter Bewegung ausarbeiten.
- [ ] 7. Treffer nach Material, Zonen und Seite, Fenster, Durchschüsse, spätere Treffer, Seriennummer und Audio an der Spieluhr sichern.
- [ ] 8. Schiessstand über Menü und URL mit 48 × 4 Varianten, Reserve, Zielbewegung, Distanzen, Vergleich, Streuung, Zeitlupe, Touch und Messanzeigen vom Spielstand trennen.
- [ ] 9. Auto und Ultra, Hoch- und Querformat, Visierung, Touch-Abstände, Wechsel, Speicher und Bildzeiten prüfen.
- [ ] 10. Node-Suiten beider Generationen, Schüsse, Laden, Kontakte, Arsenal, Posen und kompakte Ansichten ausführen. Colt mit mindestens 40 Posen je Ablauf, Projektilfälle, acht Formate, 20/30/60/120 Hz, Bewegung, Fokuswechsel und Eingaben prüfen.
- [ ] 11. Aktive WebGL-Ausgabe mit zwölf Colt-Phasen, Zeitlupen, Spuren, beiden Würfen, 48 Rückstössen, vier Ladegriffen, Hüfte/Visier, Gefecht, Schiessstand, Auto und Ultra aufnehmen und sichten. Abweichungen korrigieren und erneut prüfen.
- [ ] 12. Anleitung, ARSENAL, WAFFENTEST, Berichte und Cache-Versionen aktualisieren, Diff und Branch prüfen, neuen PR mit Nachweisen und Grenzen gegen main öffnen. Beide PRs offen lassen.


## Funktionsvergleich vor dem Port

Der gemeinsame Vorfahr ist `be1f894`. Gegen ihn ändert der alte PR sieben JS-Dateien. Der direkte Vergleich der Spitzen umfasst auch die zwischenzeitlich auf main ausgelieferten Arbeiten. Zur Reproduktion ab Repo-Stamm dienen `git diff be1f894 ade9944 -- ted-zombies` und `git diff ade9944 ac20615 -- ted-zombies`.

| Bereich | Beibehalten auf main | Gezielter Port und Konflikt |
|---|---|---|
| game.js, handling.js | Match.fire mit serial, at, Hand, Kontaktpunkten, Durchschlägen, Fenster- und Höhenlogik. reloadPlan, loadMarks und exakte Patronenzahl. | Recoil vor dem nächsten Schuss abtasten. Den alten fire/trace-Pfad, die fünf pauschalen Ladetöne und die alte Gegnerlogik verwerfen. RangeMatch separat an die heutige Simulation anbinden. |
| armory.js, arsenal.js | 48 Katalog-IDs, vier Profile, Modellzeichnungen, Hitze, Bewegungsanschläge, ShotMotion für einzelne Impulse. | Zeitprofile, Griff- und Auswurfpunkte aus dem PR nutzen. Keine zweite Kamerakurve oder ältere Katalogdaten einspielen. |
| theater.js | Handkamera, Trefferzonen, begrenzte Splitter, Pumpen, Hebel, Magazin und separate Verschlussgruppe, Gegner und Auto/Ultra. | Ärmel, Kontakt mit dem Magazin, kurze Spuren und Hülsen portieren. Die alte Rig-Drehung, nachträgliche Flugkorrektur und generische Wechselpose lösen die gemeldeten Probleme in keiner Fassung. |
| audio.js | blast, actionAt, loadSound, räumliche Stimmen, Prioritäten und gemeinsame Ereignisuhr. | Akzente, Material- und Hülsenklang ergänzen. Keine doppelte Auslösung von Schuss und Ladegeräusch. |
| main.js, archive.js, index.html | Touch, Qualität, Audio, Spielstand, Lexikon, Serien-Deduplizierung, Teilschritte. | Testschalter, Beschreibung und Visierprojektion in aktuelle Oberfläche einfügen. Neue Skripte vor ihren Verbrauchern laden. |
| Tests | reload, impacts, motion, sound, entry, castings, Arsenal und Browserprüfungen verbleiben. | handling, recoil und beide PR-Browserprüfungen an die heutigen Kontakte und Uhren anbinden. Colt, Projektilflug und Testmodus separat prüfen. |

**Ausgangsbilder** vom unveränderten Checkout `ac20615` mit Chrome 159 und WebGL 2.0. Mit `REX_SOURCE` auf dessen Stamm und `REX_OUT` auf einen leeren Bilderordner zeigt `python -B ted-zombies/tests/vergleich.browser.py` 110 Aufnahmen mit fester Zufallsfolge, Zeit und Figur. Je 15 Phasen bei 390 × 844 und 844 × 390, je sieben Ladegriffe für vier Modelle und je 13 Bilder für M4A1, SPAS-12, Popcorn und Burger. Bei Phase 0,46 liegt das Magazin der Colt im Hochformat ausserhalb des Bilds. Im Querformat ist die Manschette quer im Bild und das Magazin am unteren Rand angeschnitten.
