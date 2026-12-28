# FEHLDRUCK · Waffen-Update 3.0

## Trefferwirkung und Kampfphysik

Bei einer Wache im Hof kannst du den Unterschied zwischen der MP 40 und dem G28 beobachten. Trifft die MP 40 auf kurze Distanz ein Bein, knickt das Knie ein. Ein zweiter Volltreffer auf derselben Seite kann die Wache zu Boden bringen. Auf 45 Meter bleibt die MP 40 mit dem ersten Treffer unter der Schwelle für eine anhaltende Einschränkung. Beim G28 ist die Reaktion auch auf diese Distanz noch deutlich zu sehen.

### Was sich im Kampf ändert

- **Körperzonen.** Ein Brusttreffer bewegt den ganzen Oberkörper stärker als ein Arm- oder Beintreffer. Die betroffene Seite entscheidet weiterhin darüber, welche Hand die Waffe halten kann und welches Bein nachgibt.
- **Schutz.** Fängt die Weste einen Teil des Treffers ab, fällt die Bewegung kürzer und schwächer aus. Hartkernmunition überträgt entsprechend mehr Wucht. Ein Slug berücksichtigt nun ebenfalls die Restwirkung. Glas und durchschlagene Deckung dämpfen den Impuls in Echtzeit und im Fokus.
- **Schrot.** Bei allen 13 Flinten und beiden Schrotunterläufen verstärken zeitversetzt eintreffende Körner die laufende Bewegung. Pro Patrone gelten höchstens 130 Belastungspunkte je Zone und 6,7 Schub für die gesamte Garbe. Feinschrot erreicht höchstens 4,1 Schub. Ein Slug zählt als einzelnes Geschoss.
- **Salven.** Bei 47 Waffen mit Salven- oder Dauerfeuer verstärken kurze Trefferfolgen die Bewegung. Der Restdruck klingt spätestens nach 0,35 Sekunden Spielzeit aus. Andere Waffen übernehmen ihn beim nächsten Treffer nicht. Bei automatischen Flinten gilt die Begrenzung je Garbe.
- **Schwere Treffer.** M95 und S18 verwenden dieselbe schwere Reaktion wie die M82. Die neuen Flinten und schweren Revolver können wie ihre bisherigen Gegenstücke den Schild einer gewöhnlichen Wache brechen. Bosse behalten ihre Sonderregeln.

### Vergleich am gleichen Ziel

Im [Stand 2.9a](https://github.com/werislav1996/spasswebsite/commit/5cb461506384bced0f7c5a573ae30bc793cf4d15) hatten 20 der 87 Grundmodelle mit direkter Schussbahn ein eigenes Trefferprofil. Jetzt sind es 87. Die übrigen 13 Grundmodelle im Arsenal verwenden eigene Mechaniken, etwa für Projektile, Druckwellen oder Nahkampf.

Der Vergleich verwendet immer denselben ungeschützten Armkontakt mit neun Punkten Schaden. Die Tabelle zeigt die **lokale Belastung**. Ab 40 Punkten ist die Funktion eingeschränkt, ab 100 fällt sie aus. Diese Werte addieren sich je Arm oder Bein. Die Grundwerte für Schaden, Feuerrate und Magazin bleiben unverändert.

| Modell | 5 m | 20 m | 45 m |
| --- | ---: | ---: | ---: |
| MP 40 | 54 | 50,4 | 32,7 |
| HK G3A3 | 86 | 86 | 67 |
| G28 | 97 | 97 | 89,7 |
| M95 | 180 | 180 | 178,7 |
| MG 34 | 77 | 77 | 64,4 |
| Benelli M4, je Korn | 19 | 10,7 | ausser Reichweite |

### Nachprüfen

Die [Profile](impact-profile.js) enthalten Reichweite, Belastung und Schubgrenzen. [Trefferauswertung](impact.js) und [Kampfablauf](combat.js) verarbeiten die Kontakte. Vorhandene Spielstände verwenden dieselben Felder wie bisher.

Im Verzeichnis `fehldruck` prüfen diese Aufrufe die wichtigsten Fälle.

```sh
node tests/waffen30.mjs
node tests/koerper.mjs
node tests/impact-serie.mjs
node tests/impact-bestand.mjs
node tests/swiss-v6-glas.mjs
node tests/b05-munition.mjs
```

Der [Vergleichstest](tests/waffen30.mjs) lädt für alle 87 Modelle den Zustand nach einem Armkontakt. Anschliessend vergleicht er echte Schussbahnen in Echtzeit und im Fokus bei gleicher Ausrichtung und ohne Streuung. Weitere Proben decken Schutzplatten, Feinschrot, Slugs, Brandmunition, Schusspausen und die getrennte Auswertung beider Hände ab.

### Spielkamera im Hof

Für die Kameraprobe liefen die Szenen `boden` und `arm` aus [impact.py](tests/impact.py) mit der MP 40 und der M95 anstelle der ursprünglichen Testwaffen. In Chromium zeigten Maus und simulierte Touch-Eingaben denselben Verlauf. Zwei Treffer mit der MP 40 am rechten Bein senkten die Lebenspunkte von 85 auf 56 und dann auf 27. Die Wache fiel, verlor ihre MP und feuerte nach 1,725 Sekunden mit der Reservepistole. Beim Treffer der M95 am rechten Arm blieb der Spielzustand beim Wechsel der drei Darstellungsstufen gleich.
