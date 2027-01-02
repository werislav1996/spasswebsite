# Untitled Ted Game · Die Teepause im Wintergarten

Im [Spiel](../../untitled-ted-game.html) zuerst Frühstück oder Feierabend wählen, dann **Streichliste → Die Teepause**. Die Geschichte hat keine Rundenuhr. Mit WASD oder Pfeiltasten laufen, mit Shift schleichen, mit E oder Leertaste die angezeigte Aktion ausführen. M oder X lockt die WG an. Auf dem Touchscreen lassen sich Joystick, Aktion und Miau gleichzeitig bedienen.

**Feierabend** verändert den Weg durch die Wohnung. Eine Schiebetür verbindet Küche und Pflanzenecke, im Wohnzimmer steht eine Deckenburg. Durch ihre Katzenklappe gelangt Ted schneller zum Karton. Auch die Bewohner nutzen die neue Tür. Beim Frühstück bleibt die bisherige Einrichtung erhalten.

1. **Ein Löffel zu viel.** Den Teelöffel aus der Küche holen. An der Durchreiche die Aktion drücken, oben herumgehen und den Löffel auf der anderen Seite aufnehmen. Wer ihn unten durchträgt, lässt die Dosen klappern. Martin hört, wo der Löffel landet. Bei der Teetasse werfen oder aus der Nähe einsetzen. Unter dem Tisch ist Ted vor Blicken geschützt.
2. **Eine sehr kleine Gartenarbeit.** Am Pflanztisch buddeln, beim Farn die erste Spur setzen und quer über die helle Matte laufen. Dort zählen drei Abdrücke an verschiedenen Stellen. Lara untersucht die Spur. Ein Miau lenkt sie ab.
3. **Alle mal lächeln.** Martin hört Radio oder Löffel, Lara folgt dem Schälchen oder der Spur am Farn. Am Kissen hilft auch ein Miau in Hörweite. Wer schon im Bild ist, steht auf dem Zettel oben links. Am Handy rechts den Selbstauslöser drücken und auf dem Kissen anhalten. Sobald alle bereit sind, posiert Ted kurz. Fehlt jemand, nennt Diana die Namen und das Handy ist wieder bereit.

Der Spielstand unter `untitled-ted:teepause:v1` enthält die abgeschlossenen Abschnitte `spoon`, `garden` und `photo`. Beim Laden beginnt der erste offene Abschnitt. Nach dem Gruppenbild lässt sich die ganze Episode erneut spielen. Die sechs Abzeichen, Bestzeit, Chaosrekord und Tonwahl behalten ihre bisherigen Schlüssel. Das Gruppenbild entsteht lokal im Canvas aus den eingebetteten Figuren.

## Spielprüfung vom 19. Dezember 2026

Ausgangspunkt war die lokale HTML-Datei mit Git-Blob `81786442521a`. Die Einträge beziehen sich auf [QUALITY_CHECKLIST.md](../../QUALITY_CHECKLIST.md). Zeiten sind Spielsekunden aus automatisierten Eingaben. Die Pause zählt nicht mit.

| Umgebung und Weg | Zeit bis zum Foto | Gefangen |
| --- | ---: | ---: |
| Node und Chrome · Frühstück, Durchreiche, Verfolgung um die Bank, unter den Teetisch, Auslöser vor Radio und Schälchen | 45,13 s | 0 |
| Chrome · Feierabend, Tastatur über die Durchreiche, Löffel und Schälchen vor Auslöser | 38,08 s | 0 |
| Node · Frühstück, Dosenweg, Farnspur und Löffel vor Auslöser | 38,63 s | 1 |
| Node · Feierabend, Dosenweg, Farnspur und Löffel vor Auslöser | 33,38 s | 0 |
| Node · Frühstück, Durchreiche, Fehlfoto und zweiter Versuch | 55,23 s | 0 |
| Node · Feierabend, Durchreiche, Fehlfoto und zweiter Versuch | 49,07 s | 0 |

Der längste Anlauf eines Bewohners in den fünf vollständigen Node-Routen dauerte 10,03 s. Im Zusatzlauf mit Schleichen waren es bis zu 11,98 s. Das Zeitfenster betrug jeweils 19 s. Bei längeren Wegen berücksichtigt `photoWindow()` die aktuelle Wegsuche. Die Aufnahme erfolgt früher, sobald die drei eigenen Plätze besetzt sind und Ted auf dem Kissen 0,9 s für Sprung und Pose hatte.

### Nachweise

| Punkte | Status | Beobachtung |
| --- | --- | --- |
| M1, M3, M4, M8, T8 | Bestanden | Node 24.15.0 · `node tests/untitled-ted-game.test.cjs` vor und nach dem Umbau mit 25 WG-Prüfungen. Klassik nachher in 19,6 und 28,4 s ohne Fang, auch Abschluss im letzten zulässigen Schritt. Alle sechs Streiche und beide Richtungen der Durchreiche bestanden. Beim Wurf aus 71,3 Einheiten kamen 0,133 s Ausholen und 0,367 s Flug vor der einzigen Wertung. Abbruch, blockierte Flugbahn, belegtes Ziel und 8696 Ablagen pro Routine geprüft. |
| M2, M3, M4, M5, M7, M8 | Bestanden | `node tests/untitled-ted-tea.test.cjs` mit Bewegung, Aktionen und echter Wegsuche. Löffel wieder aufgenommen, Fang überstanden, Sichtkontakt abgebrochen, Lara abgelenkt und Foto wiederholt. Keine gesetzten Erfolgsflags in den Durchläufen. |
| A4, A5, T1, T2 | Bestanden | `python -X utf8 tests/untitled-ted-game.browser.py` vor und nach der Änderung in Chrome mit Tastatur bei 1440 × 900 und emuliertem Touch in 390 × 844 und 844 × 390. |
| A4, A5, A6, A8, P1, P2, P5, T1, T2, T4 | Bestanden | `python -X utf8 tests/untitled-ted-tea.browser.py` mit Playwright und Chrome 159.0.8154.108. Vollständiger Tastaturlauf und Eingabewiedergabe bei 1366 × 768, drei gleichzeitige Touchpunkte in beiden emulierten Ausrichtungen, Drehung, Stummschaltung, reduzierte Bewegung und Neuladen. Bei 30 Bildern/s und verdecktem Canvas identische gewertete Pfotenpositionen wie in Node. Tabwechsel löste die Pause über Fokusverlust aus. Den separaten Pfad für ein verborgenes Dokument prüfte ein simuliertes `visibilitychange`. |
| T5, T7 | Bestanden | Lokaler HTTP-Unterpfad in Chrome 159, Firefox 155 und WebKit 26.6. Laden, Neustart mit unvollständigen oder ungültigen Kapitelwerten sowie gesperrter lokaler Speicher geprüft. Die vollständigen Browserläufe fanden in Chrome statt. |
| M2, P3, P4, T1, T3 | Nicht geprüft | Unbegleiteter Erstversuch mit einer neuen Person, Hörvergleich an Lautsprechern, physische Mobilgeräte, echte Betriebssystem-Suspendierung und längeres Leistungsprofil. Die vorbereiteten Routen erlauben keine Aussage, ob das erste Entdecken vier bis sechs Minuten dauert. |

### Aufnahmen

[Becherwurf](wurf.webm) · [Verfolgung im Wintergarten](verfolgung.webm) · [Gruppenfoto](gruppenfoto.webm)

Stumme Chrome-Aufnahmen mit 1366 × 768 Pixeln und 30 Bildern/s. Der optionale Parameter `--frames AUSGABEORDNER` des neuen Browsertests erzeugt die Einzelbilder für den Vergleich. Das Spiel benötigt die Aufnahmen nicht.
