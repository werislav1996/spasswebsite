# Waffentest im Bergkino Rex

Im [Hauptmenü](index.html) **Waffentest** wählen. Über [die Vorschau](index.html?waffentest) steht der Waffentest an erster Stelle, die normale Solopartie bleibt verfügbar. Die Testvorstellung beginnt mit P90, M4A1, AK-47 und MG4 im Kinosaal.

[Schiessstand im Film](abnahme/v2/schiessstand.webm) · [Vergleich zweier Messreihen](abnahme/v2/schiessstand-vergleich.jpg) · [Touch-Hochformat](abnahme/v2/teststand-hoch.png) · [Alle Prüfungen](WAFFEN-UPGRADE.md)

## Bedienung

| Aktion | Maus und Tastatur | Touch |
| --- | --- | --- |
| Messblatt öffnen | M | Test · M |
| Waffe oder Stufe frei wählen | Auswahlfelder im Messblatt | Auswahlfelder im Messblatt |
| Platz wechseln | 1 bis 4, Q oder Mausrad | ⇄ |
| Nächste Vierergruppe | N | Gruppe im Messblatt |
| Nächste Stufe | E | ↑ |
| Feuern, zielen | Linksklick oder Leertaste, Rechtsklick oder C halten | ◎ halten, ⊕ zum Umschalten |
| Nachladen | R | R |
| Bewegen, umsehen | WASD, Maus oder Pfeiltasten | Linker Stick, rechts wischen |
| Pause und Optionen | P oder Esc | Ⅱ |

Die zwölf Gruppen enthalten zusammen alle 48 Waffen. Im Messblatt lässt sich jedes Modell direkt wählen. Die Auswahl gilt für alle vier Stufen von Serie bis Premiere. Pro Waffe bleiben Magazin und Stufe bis zum Verlassen des Tests erhalten. Ein Stufenwechsel füllt das Magazin auf und setzt die laufende Schussfolge zurück. Während des Nachladens ist die Stufenwahl gesperrt. Ein Waffenwechsel bricht das Nachladen ab.

Die Reserve ist unbegrenzt. Zum taktischen Nachladen einige Schüsse abgeben und R drücken. Für einen leeren Wechsel das Magazin leerschiessen. Bei Halbautomaten einzeln drücken. Die normalen Ladezeiten und die Gutschrift am Ende der Animation gelten auch im Test.

## Vergleich

1. Über **Auf Startpunkt** die Ausgangsposition und Blickrichtung wiederherstellen. Entweder vier gestaffelte Ziele oder ein einzelnes Ziel in 3, 5, 10 oder 13 Metern Abstand wählen. Die Distanz bezieht sich auf die Mittellinie ab Start. Bewegliche Ziele laufen quer dazu. Nach einem Abschuss kehren sie zurück.
2. Zum Beispiel eine Sekunde mit der P90 aus der Hüfte feuern. Im Messblatt **Reihe merken** wählen. Die türkis gezeichnete Kopie bleibt beim Wechsel von Waffe und Stufe erhalten.
3. Eine andere Waffe wählen oder für den Vergleich zwischen Visier und Hüfte **Neue Messung** drücken. Das löscht nur die aktuelle Messreihe. Erneut feuern. Die orange Reihe und die türkisfarbene Referenz haben denselben Massstab. Über **Zeitlupe** sinkt das Tempo der Simulation auf ein Viertel.
4. **Messwerte im Bild** blendet Zielpunkt und Streukreis in Türkis ein. Orange markiert die Mündung, Rot einen gerade berechneten Kontakt oder Einschlag. Links stehen die Bildrate, die Entfernung zum nächsten Ziel und die Ladephase oder Haltung. Darunter erscheint der Rückstossverlauf mit 4° Aussenradius.

Die Trefferquote zählt bestätigte Schüsse. Ein Schrotfächer oder ein Durchschuss liefert höchstens eine Bestätigung. Verspätete Treffer werden der ursprünglichen Waffe und Stufe zugeordnet. Die Kopfzahl zählt Schüsse mit mindestens einer bestätigten Kopfzone. Der angegebene Winkel ist der grösste gemessene Ausschlag des Rückstosses.

Das linke Diagramm zeigt die letzten 180 Messpunkte des Rückstosses. Das rechte zeigt bis zu 80 tatsächliche direkte Kontakte relativ zur Blickrichtung der Spielereingabe im Schussmoment. Für einen reinen Flächen- oder Geistereffekt wird kein Kontakt erfunden. Deswegen kann die Zahl der Punkte von der Trefferzahl abweichen. Bei der Glocke und dem Verwandlungszauber markiert das Bild einen direkten Kontakt oder, wenn dieser fehlt, die Mitte der Wirkung. Der vom Spieler ausgehende Impuls erzeugt keine künstliche Wandmarkierung.

## Trennung vom Solospiel

`RangeMatch` in [range.js](range.js) nutzt die normale Simulation für Schüsse, Flugbahnen, Schaden, Magazin und Ladezeit. Die Zielbahnen ersetzen die Angriffsroutinen. Wellen, Käufe und Gegenstände sind im Test deaktiviert. Keine Messreihe landet in der Bestenliste oder im Waffenlexikon. **Hauptmenü** beendet den Test. Die nächste Solopartie startet mit dem Colt und zwei Inventarplätzen. Die normalen Audio-, Grafik- und Steuerungsoptionen bleiben für beide Modi gemeinsam.

## Reproduzierbare Prüfungen

Aus dem Repository-Stamm ausführen.

```sh
node --test ted-zombies/tests/range.test.cjs
python -B ted-zombies/tests/range.browser.py
```

Die fünf Logikprüfungen kontrollieren 192 Auswahlmöglichkeiten, die Unabhängigkeit vom Solospiel, Nachladen und Abbruch, Zielbewegung und Wiederkehr, Schrot, verspätete Popcorntreffer, Vergleichskopien und begrenzte Listen bei 1’000 Schüssen.

Die Browserprüfung startet eine isolierte lokale Vorschau mit Playwright. Standard ist Firefox. `REX_BROWSER` wählt einen anderen installierten Browser, `REX_OUT` den Ausgabeordner. Maus, Tastatur und emulierte Touch-Eingaben werden getrennt ausgeführt. Die Prüfung steuert die Bildzeit für reproduzierbare Schritte und verlangt aktive WebGL-Ausgabe. Sie prüft auch Drehung, Fokusverlust, Wiedereinstieg und den gespeicherten Teststand vor und nach einer Rückkehr zum Solospiel. Mit `REX_FFMPEG` als Pfad zu FFmpeg folgt ein eigener, stummer WebM-Mitschnitt der gerenderten Browserbilder mit Bedienoberfläche bei 20 Schritten pro Sekunde. Die Menü- und Messblattbilder stehen zum Lesen kurz still. Die angezeigte Bildrate aus den gesteuerten Testschritten ist kein Leistungsmesswert.

Die Browserprüfung ersetzt keine Abnahme auf einem physischen Smartphone.
