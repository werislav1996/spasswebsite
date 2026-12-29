# FEHLDRUCK 5.4 · Trefferfolgen und Waffenvergleich

Öffne **Üben → Pause → Trefferlabor**. Stell zum Einstieg die SIG Sauer P226 und als Vergleichswaffe B die Colt M1911A1 ein. Wähle für beide die Standardladung, sechs Meter Abstand, ein stehendes Ziel und den Zielpunkt Brust. Schiesse jeweils einmal und lass die Szene ein paar Sekunden laufen.

## Zwei Aufnahmen vergleichen

1. Nach dem ersten Durchgang öffnest du **Pause → Vergleich starten**. B übernimmt dieselbe Aufstellung mit der zweiten Waffe und ihrer Ladung. Statt zwei Modellen kannst du auch zwei Ladungen derselben Waffe vergleichen.
2. Nach dem zweiten Durchgang öffnest du **Pause → Treffer wiederholen**. Mit **Film A** und **Film B** wechselst du die Ansicht. Beide Kurven beginnen beim jeweiligen Aufnahmestart. Für einen direkten Vergleich solltest du in beiden Durchgängen ungefähr gleich lange bis zum Schuss warten.
3. Mint zeigt A, Gold zeigt B. Die durchgezogene Linie gehört zum sichtbaren Film. Die Zahlen geben den bisherigen und den gesamten LP-Verlust aller Ziele im Ausschnitt an. Oben stehen die verbleibenden LP der zuletzt getroffenen Figur. Ein bereits verletztes Ziel startet mit seinem tatsächlichen LP-Wert.
4. Tippe auf die Kurve, um an eine Stelle zu springen. Mit **−1** und **+1** schaltest du einzelne Bilder weiter. Das Tempo reicht von 10 bis 100 Prozent. Ziehen dreht den Blick, **+ / −** verändern den Abstand. Die freie Kamera fliegt mit **W A S D**, die Höhe steuerst du mit **Q / E**.
5. **Zur Pause → Weiterspielen** setzt die laufende Probe fort. Die Wiedergabe verändert weder Gegner noch Munition oder Fortschritt.

Jede Aufnahme hält bis zu 450 Zustände aus höchstens 15 Spielsekunden im Arbeitsspeicher. Bis zu drei Sekunden nach dem letzten Treffer oder einer Änderung der LP des ausgewählten Ziels bleibt die Aufnahme offen. Weitere Treffer verlängern sie innerhalb des Puffers. Einzelne Partikel entstehen bei der Wiedergabe neu. Die Filme gehören zum laufenden Versuch und werden nicht im Spielstand abgelegt.

## Was sich im Spiel ändert

| Teil | Verhalten |
| --- | --- |
| 5.4a · Verletzungen | Bis zu vier aktive Stellen folgen den jeweiligen Gelenken. Nahe Einschläge können dieselbe Stelle auffrischen. Tropfen, trocknende Spuren und offene Stoffkanten zeigen den Verlauf. Der optionale Blutverlust bleibt bei höchstens einem LP pro Sekunde und Figur und endet spätestens bei einem LP. |
| 5.4b · Kopf und Ausrüstung | Trefferwinkel und getroffene Seite verändern die Form schwerer Treffer. Hitze hinterlässt verkohlte Kanten. Am Visier sitzen sichtbare Splitter, der Ohrbügel kann sich lösen. |
| 5.4c · Fallphysik | Ausrüstung, Dienst und fehlende Körperabschnitte beeinflussen das Gewicht. Gelenke federn beim Aufprall nach. Beim langsamen Zusammensinken entfällt dieser Impuls. |
| 5.4d · Haltung | Nach dem ersten Rückstoss können Wachen länger den Arm hängen lassen, ein Bein entlasten, den Kopf senken oder nach Luft ringen. Hilfe und Sturz übernehmen die Bewegung, wenn sich der Zustand ändert. |
| 5.4e · Brand | Bei starkem Feuer kann eine nahe Wache in Sichtweite einmal Feuer fangen. Der Kontakt gelingt nur für kurze Zeit und bei weniger als 94 Zentimetern zwischen Brandstelle und Brust. Helfende Wachen bleiben verschont. Der Empfänger löst keine weitere Kette aus. Auch lose Teile können verkohlen. |
| 5.4f · Wachdienst | Heftige und wiederholte Vorfälle verlängern die Panik einzelner Wachen. Ruhige Kollegen sichern, warnen oder helfen beim Löschen. |
| 5.4g · Bewegung und Klang | [Die Abstimmung](anschlag54.js) umfasst alle 142 Grundmodelle und vier Unterläufe. Modell und Ladung beeinflussen Ausschlag, Dauer und Tonhöhe. Zehn neue Geräuscharten haben je drei Varianten. Zehn deutsche Sätze liegen für drei Rollen mit jeweils zwei Stimmen vor. |
| 5.4h · Trefferlabor | Ein, drei, neun oder zwanzig Ziele auf 3, 6, 12 oder 20 Metern. Stehen, Lauf, Sprint, Deckung, Nachladen, Knien und eine bestehende Armverletzung sind wählbar. Dienst, Ausbildung, Helm, Visier und Weste lassen sich getrennt einstellen. Der Zielpunkt richtet die Waffe einmal beim Start aus. |

Die Regler **Tropfen an Verletzungen** und **Nachfedern beim Aufprall** ergänzen die vier Stufen der Comicgewalt. Reduzierte Bewegung schaltet beide Zusatzeffekte aus. Die räumlichen Stoffkanten erscheinen bei **Extrem** im hohen Grafikprofil.

## Behobene Fehler

- Die LP-Anzeige im Film folgt dem Nachbrand.
- Ein betäubtes Laufziel stoppt, solange der Taser wirkt. Der erste Druck stellt den Kontakt her, der Puls wird separat ausgelöst.
- Die Schutzweste verändert im Trefferlabor die Ausbildung der Figur nicht mehr.
- Die Stereoausrichtung im Film folgt der Kamera, auch wenn der Spieler stehen bleibt. Atem und Schleifgeräusche behalten ihren Rhythmus über mehrere Bilder.
- Die Serienprüfung wartet auch auf späte Treffer, Zündung und Nachbrand.

## Prüfungen

Vom Spielordner aus lassen sich die Kernprüfungen einzeln starten.

```sh
node tests/folgen54.mjs
node tests/labor54.mjs
node tests/serie53.mjs --lang
node tests/reaktion53.mjs
node tests/zonen53.mjs
node tests/brand53.mjs
node tests/audio-bank.mjs
node --expose-gc tests/impact50-last.mjs
python -B tests/trefferhof53.py --shots /tmp/treffer54
python -B tests/optionen51.py
python -B tests/klang53.py /tmp/treffer54.wav
```

Die lange Serie prüft alle 620 Belegungen mit einem stehenden Ziel auf sechs Metern und acht Spielsekunden ab Schussabgabe. Sie kontrolliert Modell, Ladung, aufgezeichneten Schuss, LP und lesbare Filmzustände. Ein Schuss kann vorbeigehen, ein Hilfsgerät kann ohne Körpertreffer wirken. Bleibt die Meldung aus, müssen die LP des Ziels unverändert und der Trefferzähler bei null bleiben. Die Browserprüfungen verwenden Chromium mit Desktop- und emulierter Touch-Eingabe. Die Hörprobe rendert 28 Sekunden über den Web-Audio-Mischer.
