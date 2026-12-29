# FEHLDRUCK · Waffenwerkstatt 5.8 bis 6.2

Öffne im **Archiv** die **3D-Waffenbank**. Mit `6.1` im Suchfeld findest du die zehn Waffen mit neuen Teilen. Wähle unter **Gehäuse** eine der neuen Formen und starte die dazugehörige Sonderprobe. Über die Zeitleiste kannst du zu einem Handgriff springen und die Bewegung bildweise prüfen.

## 5.8 · Feldteile und Sichtlinien

- Das 45°-Visier sitzt bei Solothurn S18-1000 und Browning M2 höher. Bei Lewis und DP-27 greift die Montage hinter dem Tellermagazin an. Die Kamera folgt dem neuen Sitz.
- **Einbau ansehen** übernimmt beim Einrasten die Feldteile und die tatsächliche Mischladung des vorgeführten Exemplars. Beim Zurückspulen beginnt die Montage wieder mit der Serienwaffe.
- Wähle unter **Feldteile** die Kantenstütze und starte **Kantenstütze ausfahren**. In der Zeitlupe siehst du, wie die Beine ausschwenken, sich spreizen und wieder anlegen. Die Marken **Aufgelegt** und **Eingeklappt** führen zu den Endstellungen.
- Mit montiertem Zweibein heisst die Probe **Zweibein auflegen**. Das gilt auch für die FAMAS mit integriertem Zweibein und das Stgw 57 im Seriengehäuse. Die Werkstatt simuliert die Auflagekante. Im Einsatz muss eine geeignete Kante vorhanden sein.

## 5.9 · Gehäusekonturen

Die Suche `5.9` zeigt 68 Modelle. 96 zuvor deckungsgleiche Gehäusepaare und drei ähnliche Kit-Paare haben neue Konturen. Dazu gehören geformte Vorderschäfte, offene Tragbügel und unterbrochene Rippen. Vergleiche beispielsweise die beiden Kits der SIG Sauer P229, der FN SCAR-H und der Barrett M82A1 von der Seite.

## 6.0 · Sonderproben

`Sonderprobe 6.0` findet 101 Waffen mit 325 zusätzlichen Vorführungen. Davon zeigen 114 den Schuss, 111 das Nachladen und 100 eine Inspektion. Der Film richtet sich nach dem gewählten Gehäuse. Für die 21 neuen Rahmen aus 5.6 und 6.1 sind auch die Griffbewegungen, die Kameraführung und je nach Modell der Ladeweg oder der Rückstoss angepasst. In den Griffansichten einer einzelnen Waffe siehst du beide Hände.

## 6.1 · 30 weitere Teileoptionen

| Modell | Gehäuse | Weitere Optionen |
| --- | --- | --- |
| Remington 700 | Bullpup mit Repetierchassis | Magazin und Repetiergruppe hinter dem Griff |
| Barrett M82A1 | Bullpup mit Rücklaufbrücke | Heckschacht und verlegte Rücklaufgruppe |
| Nagelpistole | Setzkarabiner | Kompaktlauf, Draht- und Skelettschaft, Klarsichtschiene für 15 Nägel |
| Schweres Nagelgewehr (Nietgerät) | Nietkarabiner | Draht- und Einschubschaft, Klarsichtmagazin für 4 Nieten |
| HK MP7 | Bügelkarabiner | Gebogenes Magazin für 48 Patronen |
| B&T MP9 | Stegkarabiner | Gebogenes Magazin für 42 Patronen |
| XM25 | Offener Dreiecksträger | Kompaktlauf, Einschubschaft, Doppeltrommel mit 12 Plätzen |
| Striker | Offene Gabelwiege | Kompaktlauf und Einschubschaft |
| Baikal MP-43 | Offene Kippgabel | Kompaktlauf, Draht- und Einschubschaft |
| Metal Storm | Vierholm | Kurzblock, Drahtschaft, Röhrenkassette für 32 Ladungen |

Die fünf Kompaktläufe erlauben schnelleres Anlegen und haben weniger Reichweite und mehr Rückstoss. Bei Metal Storm lassen sich über **Feldteile** die vier Reihen mit je acht Plätzen einzeln belegen. Jede Reihe zeigt ihren eigenen Restbestand.

Bei der Baikal MP-43 bleibt die offene Kippgabel auch als Akimbo-Paar erhalten. Das Paar verwendet den regulären Kurzlauf und nimmt den Schaft ab. Wählst du den Kompaktlauf oder einen Schaft, kehrst du zur Einzelwaffe zurück. MP7 und MP9 können ihre neuen Bogenmagazine auch paarweise tragen.

## 6.2 · Magazinmechanik und Kontrolle

Bei 59 Waffen mit transparenten Magazinen folgt die Zubringerplatte der letzten sichtbaren Patrone. Bei der Bren läuft die Platte von oben, bei der Solothurn von der Seite und bei der P90 längs durch die Zuführung. Die Feder dehnt sich aus, wenn sich das Magazin leert. Vergleiche in Zeitlupe ein teilgefülltes Magazin mit dem neuen in der zweiten Hand. Beim schnellen Abwurf behält das fallende Magazin seinen Füllstand.

Die Kontrollen laufen aus dem Verzeichnis `fehldruck`. Die grossen Kombinationstests wechseln die Anbauteile systematisch durch. Sie prüfen eine Auswahl der möglichen Kombinationen.

| Test | Inhalt |
| --- | --- |
| `node tests/werkstatt58.mjs` | 246 Feldteilkonfigurationen, Rücklauf und sieben integrierte Zweibeine |
| `node tests/werkstatt58-sicht.mjs` | Sichtlinie durch das 45°-Visier aus der Handkamera |
| `node tests/werkstatt59.mjs` | Konturvergleich, Kontakt und Platz für Laser und Lampe |
| `node tests/werkstatt60.mjs` und `node tests/werkstatt60-bild.mjs` | Vorführungen, Kamerafahrten und Handpositionen |
| `node tests/werkstatt61.mjs` | Teile, Profilwechsel, Laufenden, Wechsel der Magazine und Mischladungen |
| `node tests/werkstatt62.mjs` | Füllstände, Zubringer, Übergabe und Abwurf |
| `node tests/werkstatt37.mjs`, `node tests/werkstatt37-achsen.mjs` und `node tests/werkstatt48.mjs` | Montage, Optiken, Lichtachsen und Schussursprung im Arsenal |
| `python3 -B tests/werkstatt48.py touch desktop` | Bedienung in Chromium mit Maus und emuliertem Touchscreen |

[Zum Waffenverzeichnis](WAFFEN.md) · [Zurück zu FEHLDRUCK](README.md)
