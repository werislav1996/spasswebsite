# Nassfutter Sports · Arbeitsplan vom 18. Dezember 2026

## 1 · Bestandsaufnahme abgeschlossen
Ziel ist ein eigenes Schweizer Sportfest am See. Die wiederkehrende Entscheidung ist das Zusammenspiel von Richtung, Schwung und Zeitpunkt. Eine Geste soll zuerst ohne Gegner geübt werden können. Wii Sports (2006) dient als Referenz für Zugänglichkeit und lokale Übergaben. Keine übernommenen Nintendo-Inhalte.

Der Checkout von werislav1996/spasswebsite enthält fremde laufende Arbeiten. Bestehende Spiele bleiben unverändert. Gelesen wurden AGENTS.md, Gestaltungs-, Figuren-, Asset- und Prüfvorgaben, Katalog und Sportspiele. Trials & Errors delegiert seine Fahrer inzwischen an classic/tracks.js. Dessen Porträtlösung ist auf Helme zugeschnitten. Martin & Ted bietet in faces.js und ted.js ein besser passendes Kopfmodell mit Gesichtsrelief, Lidern und Katzenohren für die vier vorhandenen WebPs. Dazu entstehen neue Gelenkkörper, Trikots, Gesten und Sportgeräte. Martin Kart und Ted’s Pro Skater bleiben eigenständig. Das lokale Three.js r180 läuft mit WebGL 2. Der Katalog liest die statischen Karten aus index.html. Die Covergrössen sind 1600 × 900 und 720 × 405.

## Umsetzung und Prüfung
2. Ein Renderer, ein Zeitgeber, ein Eingabeverteiler. Szenen besitzen ihre Ressourcen, die Köpfe teilen die vier Porträts. Namen und Spielwahl bleiben in der Sitzung. Lokaler Speicher für Ton, Grafik und Statistik. Menüs und Posen im Browser prüfen.
3. Bowling mit festen Simulationsschritten, Kontakten und getrennten Frame-Listen. Bonusfälle und Übergaben prüfen.
4. Tennis mit Platzkoordinaten, Ballfenstern und eigenem Punktestand. Einstand und Aufschlagwechsel prüfen.
5. Neun Golfbahnen mit gemeinsamen Höhen- und Bodenfunktionen für Landschaft und Ball. Strafschlag, Loch und Reihenfolge prüfen.
6. Baseball mit Flugkurve, Feldspiel, Bases und halben Innings. Zähler und Seitenwechsel prüfen.
7. Boxen mit Handschuhbahnen, Deckung, Runden und Ringrichter. Kontakt und Zeiten prüfen.
8. Paarungen, Trainingsaufgaben, Meisterschaft, Statistik und Podest. Gleichstände und Neustart prüfen.
9. Katalog, eigenes gerendertes Cover, Profil und Anleitungen. Suche, Favoriten und Verlauf prüfen.
10. Eingaben und Screenshots in Chrome mit Playwright, kleine Querformate, Hochformat, Rotation, technische Nachkontrolle. Geräte und Betriebsarten getrennt ausweisen.

## Fortschritt

- Phasen 2 und 3 umgesetzt. Die Sportkörper verwenden gemeinsame Kopfgeometrien und eigene Arm-, Bein-, Schwanz- und Gerätesteuerung. Bowling rechnet mit zwei Kontaktflächen pro kippendem Pin, drehender Kugel, Reibung und Rinne. Die Tests prüfen Bonuswürfe, perfekte und offene Spiele sowie reproduzierbare Treffer.
- Phasen 4 bis 7 umgesetzt. Tennis, Golf, Baseball und Boxen laden getrennt. Die Regelmodule hängen weder vom DOM noch von WebGL ab. Die Browserprüfung verwendet die regulären Eingabe- und Spielschleifen. Eine in der Testantwort ergänzte Uhr überspringt die Wartezeit zwischen Gesten.
- Phase 8 umgesetzt. Geprüft wurden Meisterschaften für zwei, drei und vier Personen, Rundenturniere, Boxhalbfinals, Doppel, die Trainingsauswahl und Revanchen. Bei geteilten Plätzen bleibt die volle Genauigkeit bis zur Anzeige erhalten.
- Phase 9 umgesetzt. Katalogkarte, zwei Renderer-Aufnahmen als WebP und angepasster Katalogtest. Der bestehende Katalogcode liest Titel und Suchbegriffe direkt aus der Karte.
- Phase 10. Im Bildvergleich wurden die Titelaufstellung, der Blick aufs Tennisnetz, die Golfkulisse, die Position des Schlägers und die Sicht auf den Boxring überarbeitet. Beim Sportwechsel wird auch die Sichtbarkeit der Werkzeuge zurückgesetzt. Die [Anleitung](README.md) dokumentiert Prüfwege, Spielvereinfachungen und Gerätegrenzen.
## Prüfergebnis vom 18. Dezember 2026

Neun Node-Tests und die Browserläufe für Kontakte, Meisterschaft, Turniere, lange Matches, Vorschauen und Layouts bestanden. In Chrome 159 unter Windows wurden auch Tennisreturn, Home Run mit übersprungener Wiederholung, Boxdeckung, ein eingelochter Trainingsputt, das Anzählen und ein wiederholtes Bowling-Stechen geprüft. Nach den fünf Revanchen meldete der Renderer bei Rückkehr jeweils elf Geometrien und fünf Texturen. Das ist eine Stichprobe und kein Speicherprofil einer langen Gerätesitzung.

Der Katalogtest bestand in zwölf Kombinationen aus Format und Farbschema. Ein separater Lauf mit aktiven Animationen prüfte am neuen Eintrag Favorit, Aufruf, Rückkehr und Verlauf. Der Startknopf bleibt dafür fest, nur sein Symbol bewegt sich. In der ruhenden Bowlingansicht bei 844 × 390 wurden über 60 Bildabstände rund 60 FPS gemessen (Desktop, AMD Radeon 740M, Direct3D 11). Für laufende Partien auf mobilen Geräten liegt keine FPS-Messung vor.

## Ergänzung zum Ton vom 18. Dezember 2026

Der [Platzkommentar](SOUND.md) umfasst sechs lokal erzeugte Sprachdateien und eine separate Hörprobe. Die fünf Sportmodule melden Spielsituationen an die Sprachsteuerung. Musik und Publikum werden unter der Stimme leiser. Der Browserlauf für den Ton hat in Desktop-Chrome 159 die 179 Ausschnitte, ausgewählte Ereignisse in jeder Sportart, das Abbrechen von Ansagen und den Ausfall einer Sprachdatei geprüft. Eine Hörprobe auf echten Mobilgeräten steht aus.

## Bewegung, Spielfeld und Ton vom 18. Dezember 2026

Die Figuren setzen Schuhe, Knie und Ellbogen nach den Zielen der jeweiligen Bewegung. Nach einem Ereignis wechseln sie kurz in eine persönliche Reaktion. Auf dem Podest folgen die Gesten einem eigenen Ablauf. Die Zuschauer reagieren in sechs versetzten Gruppen je Tribüne. Ihre Reaktion ist unabhängig von der Lautstärke.

Die Bowlingkugel greift am Ende der Bahn stärker. Der Löser unterteilt jeden Simulationsschritt nach der Kugelgeschwindigkeit, koppelt tangentiale Reibung und Kippbewegung und dämpft den ersten Bodenkontakt eines umfallenden Pins. Beim Baseball übernehmen verschiedene Feldspieler den Ball, die Absicherung und die drei Bases. Die Zeit bis zur Ballannahme und die Laufzeit entscheiden über ein einfaches oder doppeltes Aus. Die Regeln und verbleibenden Vereinfachungen stehen in der [Anleitung](README.md).

Der Sprecher hat 195 Abschnitte einschliesslich zwölf persönlicher Nachsätze. Die [Audiodokumentation](SOUND.md) beschreibt Mischung, Messung und beide Hörproben.

| Prüfung | Status | Nachweis |
| --- | --- | --- |
| Regeln und Physik | Bestanden | 12 Node-Tests. Die erste Anpassung ergab acht Pins auf der bisherigen Strike-Linie. Nach einem Vergleich benachbarter Linien und verschiedener Geschwindigkeiten ergibt der Wiederholungstest mit 4 cm Versatz nach beiden Seiten zehn Pins. |
| Baseball in Chrome 159 unter Windows | Bestanden | `tests/field.py` spielt einen Single, das Aus an der zweiten Base, den Rückwurf zum Double Play und den Seitenwechsel durch einen Fly Out. |
| Bewegung und Spielablauf | Bestanden | `tests/browser.py` mit Kontakten, Meisterschaft, Revanche, Rundenturnieren, Doppel, langen Partien, Stechen, Layouts und Vorschauen. Die acht Bilder wurden neu gerendert. |
| Stimme und Ton | Bestanden | `tests/sound.py` prüft alle Clips und die zweistufigen Untertitel, einschliesslich der Ansage für Martin gegen Diana. Nach der langsameren Rückkehr der Musik war die feste Wartezeit von 200 ms zu kurz. Die Prüfung wartet jetzt maximal eine Sekunde auf den tatsächlichen Pegel. |
| Hörurteil und mobile Hardware | Nicht geprüft | Kein subjektiver Hörtest, keine Messung auf einem echten iPhone oder Android-Gerät. |
