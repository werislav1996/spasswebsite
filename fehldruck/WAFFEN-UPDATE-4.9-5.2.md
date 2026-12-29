# Waffenwerkstatt 4.9 bis 5.2

Öffne **Archiv → 3D-Werkstatt** und suche nach `5.1`. Wähle eines der vier Feldgeräte und dann **Klassisch** oder **Modern**. Der Knopf für die passende Sonderprobe erscheint neben den Vorführungen. Mit **Verwerfen** kehrst du zu deiner Ausrüstung zurück. Erst **Übernehmen** speichert den Vorschlag.

| Suche | Modelle | Was du ausprobieren kannst |
| --- | ---: | --- |
| `4.9` | 4 | Schuss, Schaum und Zielstrahl im Übungshof |
| `5.0` | 6 | Die vier Feldgeräte, die Neostead und das Murmeltier |
| `5.1` | 4 | Acht Sonderproben in den klassischen und modernen Gehäusen |
| `5.2` | 42 | Überarbeitete Gehäuse im Seitenvergleich |

## 4.9 · Austritt und Stativ

- Der Steinwächter übernimmt beim Aufstellen deine Ausrüstung. Das Dreibein fährt die Mittelsäule aus. Beim Schwenken, Neigen und Rücklauf folgen Mündungsfeuer und Leuchtspur dem Geschütz. Gurtglieder und Magazinfüllstand nehmen mit den Schüssen ab.
- Beim Gletscher beginnt der Schaum direkt an der eingesetzten Düse. Auch bei einem längeren Sprührohr bleibt der Anfang während des Sprühens an der Waffe.
- Bei Metal Storm behält jeder Schuss seine Rohrnummer. So starten kurz aufeinanderfolgende Spuren aus unterschiedlichen Rohren, auch wenn sich zwei Rohre gleichzeitig zurückbewegen.
- Beim Alpenblick beginnt der rote Zielstrahl schon vor der Auslösung am Entfernungsmesser zwischen den Objektiven. In der Vollbildoptik bleibt die Zielmarkierung sichtbar.

## 5.0 · Gehäuse und Teile

Jedes Feldgerät erhält eigene Formen für **Klassisch**, **Modern** und **Freier Umbau**. Auch die zwei Kitgehäuse unterscheiden sich in der Seitenansicht. Die Vorlagen kombinieren die Teile so, dass du ihre Unterschiede direkt am Modell sehen kannst.

| Modell | Klassisch | Modern | Freier Umbau |
| --- | --- | --- | --- |
| Steinwächter | Feldwache mit Kurzlauf, kleinem Gurtkasten und ohne Schaft | Vorfeld mit Skelettschaft, 100er-Gurttrommel und Weitsensor | Passsperre mit langem Lauf, verstärktem Stativ und 120er-Kasten |
| Gletscher | Rettungsdienst mit Bündeldüse und Klarsichttank | Werkfeuerwehr mit Schlitzdüse und durchsichtigem Doppeltank | Schneefächer mit Fächerdüse und geschlossenem Doppeltank |
| Metal Storm | Viererkammer mit kurzem Rohrblock, Stummelschaft und Klarsichtkassette | Pulsfolge mit Schubschaft und 48er-Kassette | Feuerfront ohne Schaft, mit Salvenkühler und Brandmunition |
| Alpenblick | Aussichtskanzel mit kurzen Objektiven und zwei Karten | Bergspäher mit langen Objektiven, Zielhilfe und fünf Karten | Fernsicht mit Skelettgriff, Wärmebild und Kontrastfilter |

Beim Gletscher beeinflussen Düse und Rohr die Reichweite. Die Bündeldüse legt eine 0,85 m breite Schicht, die Runddüse 1,20 m, die Fächerdüse 1,60 m und die Schlitzdüse 1,95 m. Im Vergleich siehst du die Werte deiner Kombination. Beide Doppeltanks fassen 90 Einheiten.

Beim Alpenblick bestimmt der Kartensatz die Kapazität. Die Serienreserve von drei Karten bleibt erhalten. Für einen leeren Fünfersatz brauchst du zwei weitere Karten, wenn du ihn vollständig laden möchtest.

Bei der Neostead kippen die Verbindungsstege mit den beiden Magazinröhren. Beim Murmeltier schwenken die Lagerplatten mit dem Fahrmonitor. Die Bildfläche bleibt frei.

## 5.1 · Bewegung und Sonderproben

| Modell | Klassisch | Modern |
| --- | --- | --- |
| Steinwächter | Deckel öffnen, Gurt anheben und einlegen | Stativ aufstellen, zur Steuerung wechseln und Geschütz aufnehmen |
| Gletscher | Tank entriegeln und aus der Kupplung drehen | Drucknadel während des Sprühens beobachten |
| Metal Storm | Kassettenriegel öffnen und Kassette tauschen | Einzelschuss, Dreier- und Sechsersalve nacheinander abspielen |
| Alpenblick | Kartenfach öffnen und Satz wechseln | Beide Fokusringe mit den Händen einstellen |

Die Suche `Sonderprobe Drucknadel` führt zum Gletscher. Über die Zeitleiste kannst du einzelne Bewegungen wiederholen. Die Proben laufen mit einer Kopie der Waffe und des Munitionsvorrats.

## 5.2 · Gehäusevergleich und Prüfung

Die 42 Modelle lassen sich über `5.2` finden. Bei Winchester 1887, HS10 und Garand setzen die modernen Vorschläge bereits verfügbare, eigenständige Gehäuse ein. Bei Colt M4A1 und USAS-12 liegt die Lichtquelle an den breiten Gehäusen weiter aussen.

Die Konturprüfung vergleicht die Seitenflächen der eigentlichen Gehäuse ohne Farbe, Optik, Magazin oder Lauf. Sie vergleicht beim Arsenal 142 alle sechs Ansichten paarweise, bei den übrigen 38 Modellen jeweils Klassisch, Modern und Freier Umbau. Die übrigen Prüfungen ergänzen diesen Vergleich um Anschlussstellen, Sichtachsen und Bewegung. Die Kombinationstests decken die verfügbaren Formen systematisch ab, ohne jedes mögliche Kreuzprodukt aller Teile zu erzeugen.

### Prüfungen im Projektordner

```sh
node tests/werkstatt49.mjs
node tests/werkstatt50-teile.mjs
node tests/werkstatt51.mjs
node tests/werkstatt52-konturen.mjs
node tests/arsenal142.mjs
node tests/arsenal142-bild.mjs
node tests/arsenal142-werkstatt.mjs
node tests/werkstatt37.mjs
node tests/werkstatt37-achsen.mjs
node tests/werkstatt37-leistung.mjs
node tests/werkstatt48.mjs
python3 -B tests/werkstatt48.py touch desktop
```

Die Browserprüfung nutzt Chromium mit WebGL. Die Touch-Variante simuliert einen kleinen Bildschirm und gedrosselte CPU-Leistung.
