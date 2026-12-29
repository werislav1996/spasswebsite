# Waffen-Update 3.1 · Modelle und Handkamera

## Armsel Striker

Wähle im Archiv an der 3D-Waffenbank die Nummer 68 und drehe die Waffe zur Schaftseite. An der Rückseite der Trommel sind alle zwölf Patronenböden zu sehen. Die Klappe sitzt seitlich, der Spannschlüssel vorn. Der Bügel verläuft über der Trommel. Vordergriff, gelochter Laufmantel und Klappschaft haben eigene Konturen.

Auf dem Schiessstand lassen sich die Bewegungen am besten nach zwei Schüssen vergleichen. Die Trommel schaltet nach jedem Schuss weiter. Beim Nachladen öffnet sich die Klappe. Die Hand führt jede Patrone zuerst vor die freie Kammer und schiebt sie dann gerade hinein. Die Trommel dreht erst danach zur nächsten Position. Die Inspektion zeigt die Rückseite mit einer eigenen Drehbewegung.

## Weitere Modelle

| Modelle | Sichtbare Änderungen |
| --- | --- |
| SIX12, Benelli M4, 590 Shockwave | Trommel und Schulteranlage der SIX12, profilierter Schaft der M4 und bewegliche Handschlaufe am Pumpgriff der Shockwave |
| SPAS-12, AA-12, USAS-12, KSG | Faltschaft mit Haken, durchgehender Festschaft, Übergang am Trommelschacht und überarbeitete Front der KSG |
| B&T VP9, Beretta 92FS, Chiappa Rhino | Übergänge am Dämpfer, offener Schlitten mit sichtbarem Lauf und abgeflachte Trommel mit tiefer Laufachse |
| AN-94, SG 553 | Auswurffenster und Lauf der AN-94 folgen gemeinsam dem Rücklauf. Die SG 553 hat einen eigenen Faltstock und Handschutz. |
| WA 2000, Barrett M95, FN MAG | Schulterstücke, Optikträger und Zweibeine der Präzisionsgewehre, Schaft, Gurt und Deckel der MAG |

Bei HS10, FAL und M1918 ersetzt der ausgewählte Vorderschaft die seitlichen Blenden der Modernisierungsgehäuse. Beim Rückbau erscheinen die Blenden wieder.

Der Bestand bleibt bei 100 Grundmodellen. Schadenswerte, Kadenz, Magazingrössen, Fundorte und Speicherformat bleiben gleich.

## Nachprüfen

Aus dem Verzeichnis `fehldruck` starten.

- `node tests/waffen31.mjs` prüft die Trommel und die Ladeklappe bei 30, 60 und 120 Hz, die Lage des eingeklappten Schafts, das Auswurffenster der AN-94 und die Sichtlinien der 16 Modelle.
- `node tests/werkstatt26-aufnahmen.mjs` prüft Vorderschäfte, Griffe und Aufnahmen.
- `node tests/arsenal100-bild.mjs` prüft die neueren Modelle in der Werkstatt und in der Handkamera.
- `node tests/handwege.mjs` prüft Handwechsel und Animationszustände bei unterschiedlichen Bildraten.
