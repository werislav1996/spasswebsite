# Prüfung vom 17. Dezember 2026

Lokale Arbeitskopie von `spasswebsite` unter Windows. Node.js 24.15.0, Python 3.10, Playwright und Chrome 159.0.8154.60. Alle Browserläufe verwendeten eigene Testprofile. Die Angaben beziehen sich auf automatisierte Prüfungen. Der LAN-Test benutzte Loopback.

## Automatisierte Prüfung

Im Stammverzeichnis der Website ausführen.

```powershell
node --test tests/miaulennium-rules.cjs tests/miaulennium-combat.cjs tests/miaulennium-lan.cjs
node tests/miaulennium-traversal.cjs
node tests/miaulennium-bots.cjs
python tests/miaulennium-browser.py
python tests/miaulennium-render.py
python tests/miaulennium-touch.py
python tests/miaulennium-lan-browser.py
python tests/catalog-browser.py
python tools/miaulennium-model-art.py --check
python tools/miaulennium-screens.py --out ../Miaulennium-Pruefung-20261217
```

| Bereich aus der [Checkliste](../QUALITY_CHECKLIST.md) | Status | Was beobachtet wurde |
| --- | --- | --- |
| A1, A7–8, T7–8 · Einstieg und Website | Bestanden | Die Suche nach Capture the Can öffnete das Spiel unter einem HTTP-Unterpfad. Der Rücklink führte zum Katalog mit Verlaufseintrag. Die bestehende Katalogprüfung bestand in zwölf Layouts einschliesslich anderer Spiele. Der Download entsprach Byte für Byte der erzeugten Datei. Bei abgeschaltetem Netzwerk starteten Ordner und Einzeldokument eine Runde samt lokal dekodierter Sprache. |
| A2–6, T4 · Menü, Pause, Speicherung | Bestanden | 1366 × 768, Maus und Tastatur. Vorschauen, Optionen, Schiessen mit Munitionsverbrauch, Pointer Lock, Tab, eingefrorene Matchzeit, Fortsetzen und Rückkehr. Ein gezielt herbeigeführter letzter Frag in der Qualifikation öffnete Liga zwei. Nach dem Neuladen blieb Liga zwei frei und drei gesperrt. |
| M1–3, M8–10 · Simulation und LAN | Bestanden | 29 Node-Tests. Beide Feuerarten aller 13 Plätze einschliesslich Schockkombo am Flugort, Reflexion, Raketenbündel und Raketensprung, Fernlenkung und Abschuss, beschädigbarer Sender und Dosenverlust. Ebenfalls Teamschaden, Gleichstand, Verlängerung, Rückgabe nach Tod und Zeit, Wiedereinstieg, Nachschub, vier Ausweichrichtungen, Schwerkraft, Sichtschutz, vier Bot-Liftfahrten, Assault-Rollenwechsel und LAN-Protokoll. |
| M4–6 · Turnier | Bestanden | Acht simulierte Etappen mit einem Bot auf dem Spielerplatz erreichten die jeweilige Wertung. Das Finale verwendete Axiom. Die Prüfung des Speicherübergangs erfolgte getrennt im Browser. |
| M3, M5 · Laufgeometrie | Bestanden | 1’372 gerichtete gewöhnliche Wegverbindungen, 25 Sprungpads, 16 Portale, vier Liftfahrten, erreichbare Gegenstände, Graphverbindungen und verdeckte gegnerische Startplätze. Die isolierten Liftfahrten begannen bei unten wartenden Plattformen. |
| P1–2 · Bilder und Modelle | Bestanden | 64 unterschiedliche WebGL-Kartenansichten in 1280 × 720, acht pro Arena. Die Galerie öffnete Bilder und blätterte per Pfeiltaste. Der Modelltest zeichnete 25 transparente Vorschaubilder und prüfte 2’496 Modellzustände auf gültige Transformationen und Geometriebereiche. |
| T1–2 · Touch in Chrome | Bestanden | 844 × 390, 390 × 844 und emuliertes Pixel 7 im Querformat mit 863 × 360. Vier gleichzeitige Kontakte bewegten den Spieler und veränderten Blick, Höhe und Munition. Geprüft wurden ausserdem sekundäres Feuer, Dodge, Waffenrad, letzter Platz, Abbruch, Pause, Optionen und Listen mit 16 Einträgen in CTC und Last Man Standing. |
| T3 · 16 Teilnehmer | Bestanden | Der Offline-Lauf zeichnete alle acht Arenen und sieben Modi mit je 16 Teilnehmern und prüfte auf WebGL- und Seitenfehler. Zwischen Einzelbildern lief die Simulation beschleunigt. Das ist keine Echtzeitmessung. |
| M10 · Netzwerk | Bestanden | Zwei lokale Browserprofile. Raum, Chat vor und im Match, Kartenauswahl, Figur, Teams, bestätigte Bewegung, Rückkehr nach Neuladen und Übernahme durch Bots. Für Zuschauer und Serverentscheidungen siehe [LAN-Prüfung](LAN.md). |

## Capture the Can über 40 simulierte Minuten

Pro Karte spielten acht Bots bei Stufe Veteran fünf Minuten mit festem Startwert. Die beiden Seiten mussten jeweils eine Dose abliefern. Erfasste Höhen sind die tiefste und höchste Fussposition bei Bodenkontakt in Metern. «Still» ist die längste auf Sekunden gerundete Zeit, in der sich ein lebender Bot ausserhalb der festen Wächterrolle höchstens einen Meter vom Messpunkt entfernte. Auch taktisches Warten zählt.

| Arena | Rot | Blau | Aufnahmen | Rückgaben durch Spieler | Frags | Waffenfunde | Höhe | Still |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Orbital Divide | 4 | 5 | 30 | 19 | 137 | 174 | −4 bis 5 | 5 s |
| Iron Cathedral | 3 | 10 | 39 | 22 | 163 | 173 | −4 bis 5 | 1 s |
| Magma Foundry | 3 | 7 | 41 | 23 | 182 | 178 | 0 bis 7 | 2 s |
| Skyline 2099 | 1 | 6 | 37 | 21 | 165 | 162 | 0 bis 6 | 4 s |
| Polar Front | 2 | 10 | 45 | 28 | 136 | 162 | −5 bis 4 | 5 s |
| Sunken Temple | 8 | 7 | 42 | 21 | 148 | 175 | −4 bis 6 | 1 s |
| Reactor Nine | 7 | 8 | 77 | 49 | 179 | 172 | 0 bis 9 | 1 s |
| Desert Citadel | 4 | 5 | 28 | 9 | 119 | 196 | −3 bis 6 | 7 s |

Alle acht Partien zeigten Abschüsse, Funde, Diebstähle und Eroberungen durch beide Teams. In Skyline 2099 standen Bots während der Fahrten zusammen 40,1 Sekunden auf bewegten Liften. Die freien Partien belegen weder jeden Weg noch gleich hohe Siegchancen. Die gezielten Tests prüfen die übrigen Verbindungen getrennt.

## Korrekturen und Grenzen

- Anfangs endeten fünf der acht CTC-Läufe ohne Eroberung. Nach Änderungen an Wegwahl, Verteidigung, Patrouillen und Wiedereinstiegszeit ergab der Wiederholungstest die Tabelle oben.
- Bei 844 × 390 fehlten in der Rangliste zwei Zeilen. Die kompakte Ansicht zeigte im erneuten Test alle 16. Die Blickrichtung am Start berücksichtigt nun die Lage des Tors.
- Ein Berührungsabbruch während des Countdowns hinterliess anfangs einen vorgemerkten Schuss und Sprung. Im Wiederholungstest mit fünf abgebrochenen Kontakten blieben 48 Patronen und Bodenkontakt erhalten.
- **Nicht geprüft** wurden ein vollständiges menschlich gespieltes Turnier, die subjektive Mischung aller Sprachclips und Musikstücke, mehrstündiger Speicherverbrauch, die Bildrate auf echter Android-Hardware, unterschiedliche Mobilbrowser und LAN-Partien über mehrere physische Rechner. Beliebige Abfahrtszeitpunkte der Lifte und jede Kombination aus Karte, Teilnehmerzahl, Modus und Bot-Stärke sind nicht abgedeckt.
- **Nicht zutreffend** sind die Migration einer früheren MIAULENNIUM-Version und das Laden laufender Match-Checkpoints. Das neue Spiel speichert absolvierte Ligen, Statistik und Optionen.
- Statische Kollisionskörper vereinfachen einzelne Kulissen und bewegte Maschinen. Die befahrbaren Aufzüge haben bewegliche Kollisionsflächen. Die Galerie zeigt die Karten mit Dosen und Gegenständen ohne laufendes Gefecht.
