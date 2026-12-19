# TED INVADERS · Prüfbericht vom 19. Dezember 2026

[Spiel](index.html) · [Bedienung und vier Lösungswege](README.md) · [Regeltests](../tests/ted-invaders.test.cjs) · [Browserprüfung](../tests/ted-invaders.browser.py)

**Ergebnis.** Alle 27 Regeltests, beide Browserprüfungen und die Aufnahme der drei Bildfolgen bestanden. Auf dem Grünmonitor mit reduzierter Bewegung und in Farbe endete der Einsatz mit identischen Eingaben nach 4353 Simulationsschritten mit **1415 Punkten und drei Leben**. Die Bunkermasken stimmten nach jedem Raum überein.

## Deckung und Treffer

Die drei Ausgangsdateien im lokalen Arbeitsbaum entsprachen den geprüften GitHub-Blobs `7cf9bc184bc2`, `a7642dc1f741` und `5254f88fce80`. Gemessen wurde ab Start mit genau einem Schuss. Die Paare zeigen jeweils vorher → nachher.

| Schritte links | Mitte x | Zustände im Material | Entfernte Pixel | Punkte | Ergebnis nachher |
| ---: | ---: | ---: | ---: | ---: | --- |
| 5 | 155 | 0 → 0 | 0 → 0 | 10 → 20 | Sauger bleibt, Maus in Zeile 2 und Spalte 4 fällt |
| 6 | 154 | 0 → 0 | 0 → 0 | 0 → 0 | Freier Fehlschuss |
| 56 | 103 | 0 → 0 | 13 → 13 | 0 → 0 | Mitte am Rand |
| 57 | 102 | 9 → 0 | 0 → 13 | 10 → 0 | Rechte Kante trifft Material bei x = 103 |
| 58 | 101 | 0 → 0 | 0 → 0 | 10 → 10 | Sauger in Zeile 3 und Spalte 2 fällt |

Zeilen und Spalten zählen ab null. Der Krater liegt auf dem berührten Pixel. Die Tests vergleichen die gesamte Maske, das entfernte Ziel und das Trefferereignis.

![Schuss bei x = 102 vor dem Bunker, an seiner linken Kante und nach dem Abtrag](pruefung/bunkerrand.png)

![Grünmonitor mit marschierendem Sauger, geöffneter Klappe über dem Warnpfeil und abgefeuertem Geschoss](pruefung/warnung.png)

![Zwei Bürsten, offener Motor mit Doppelwarnung und die fallende Dose](pruefung/chefsauger.png)

## Wiederholung und Grenzen

| Prüfung | Status und Beobachtung |
| --- | --- |
| `node --test tests/ted-invaders.test.cjs` mit Node 24.15.0 | **Bestanden.** Vorher 7, nachher 27 Tests. Der unveränderte Pilot schaffte vor und nach dem Umbau je 50 von 50 Startwerten pro Formation und den zusammenhängenden Arcade-Lauf. |
| Formationszeiten des Piloten in Sekunden | **Bestanden.** Klassik 25,87–33,42 → 26,59–33,52. Keil 18,98–23,32 → 19,52–25,69. Flanken 24,78–32,10 → 25,57–34,57. Raute 16,58–21,37 → 16,79–20,82. |
| Einsatz mit Richtung und Feuer | **Bestanden.** Links zuerst 1415 Punkte, rechts zuerst 1425 durch einen zusätzlichen Sauger. Kontrolliert wurden auch leere Wachreihen, ein unterbrochener Schuss, Pausen, eine Kiste mit einer offenen Klammer, ein verpasstes Motorfenster, Schutzzeit, letztes Leben, Übung und Neustart. |
| `python tests/ted-invaders.browser.py` | **Bestanden.** Alle Arcade-Wellen, Tastatur, Maus, zwei gleichzeitige Touchpunkte, `pointercancel`, Fokusverlust, gespeicherte Rekorde, Neuladen, Vorschauübernahme, defekte Daten, Schreibfehler und blockierter Speicher. Der Einsatzpilot schickt Tastaturereignisse an den normalen Bildablauf mit kontrollierter Uhr. |
| `python tests/catalog-browser.py` | **Erster Lauf fehlgeschlagen.** Die feste Erwartung endete bei 65 Karten. «Fehldruck» war bereits als Karte 66 vorhanden. **Wiederholung bestanden.** 65 Spiele plus Extra, 16 Layouts, Suche, getrennte Favoriten und Verläufe von TED INVADERS und TED ’EM UP sowie Rückkehr zum Katalog unter dem HTTP-Unterpfad. |
| `python tests/ted-invaders.frames.py` | **Bestanden.** Je drei Ausschnitte aus dem Spielraster, aus Simulation und Renderer erzeugt und visuell kontrolliert. |
| Bildzeiten und Ton | **Bestanden im Stichprobentest.** 180 Bildabstände mit 34 Gegnern bei 1366 × 768. Median 16,7 → 16,7 ms, 95. Perzentil 16,8 → 16,9 ms. Web Audio lieferte bei 17 Signalen messbare Pegel. Acht-Stimmen-Grenze, Pause und Stummschaltung geprüft. |

**Umgebung.** Windows, Python 3.10.11, Playwright mit Chrome 159.0.8154.108 im isolierten Profil. Desktopfenster 1280 × 720 und 1366 × 768. Mobile Ansichten in Chrome emuliert mit 320 × 568, 320 × 640, 360 × 800, 390 × 844, 568 × 320 und 844 × 390 CSS-Pixeln. Direktstart über die lokale Datei und Katalogstart über HTTP.

**Nicht geprüft.** Physische Smartphones, Safari, Firefox, subjektiver Klang und Schwierigkeitsgrad mit menschlichen Testspielern. Die Zeitwerte betreffen den Piloten bzw. diesen Browser. Es gab keinen Langzeittest des Speicherverbrauchs.

**Geänderte Dateien.** Im Spielordner liegen die Änderungen in `rules.js`, `mission.js`, `art.js`, `warehouse-art.js`, `game.js`, `index.html`, `style.css`, `README.md`, diesem Bericht und den drei PNG-Dateien in `pruefung/`. Hinzu kommen in `tests/` die Dateien `ted-invaders.test.cjs`, `ted-invaders.mission.cjs`, `ted-invaders.pilot.js`, `ted-invaders.browser.py`, `ted-invaders.frames.py` und `catalog-browser.py`. Die Einträge zu TED INVADERS in `GAME_REFERENCES.md`, `ASSET_GUIDE.md` und `CHARACTERS.md` beschreiben Modi, Speicher und Figuren.
