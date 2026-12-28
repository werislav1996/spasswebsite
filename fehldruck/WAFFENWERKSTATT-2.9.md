# FEHLDRUCK · Waffenwerkstatt 2.9

Unter **Archiv → 3D-Werkstatt → Gehäuse** stehen bei 98 Waffen die Serienform und mindestens drei Umbauten bereit. Die MP 40 und das StG 44 haben je fünf Alternativen. In Version 2.9 waren es 298 Wechselgehäuse. [Version 2.9a](WAFFENWERKSTATT-2.9a.md) ergänzt 56 weitere. In der Suche findet auch der Name des Gehäuses die passende Waffe. Brechstange und Schild behalten ihre bisherigen Teile.

## Sieben neue Gehäuse

| Waffe | Gehäuse | Bewegung am Modell |
| --- | --- | --- |
| Winchester 1894 | Sattelrahmen | Messingbeschläge am Unterhebel schwenken beim Repetieren mit. |
| Steyr AUG A1 | Gabelchassis | Der Schlitten läuft unter dem gegabelten Visierträger am hinteren Schacht. |
| FAMAS F1 | Doppelbogenbrücke | Der Spannhebel hat zwischen den Bögen Platz. Durch den seitlichen Schlitz sieht man den Rücklauf. |
| Remington 870 | Schlittenbett | Der Stahlschuh sitzt auf dem beweglichen Holzvorderschaft. |
| Milkor MGL | Kranrahmen | Beim Öffnen gibt die Trommel unter der Fachwerkbrücke den Blick auf die Kammern frei. |
| Franchi SPAS-12 | Lamellenkäfig | Im Pumpmodus gleitet der Handschlitten unter dem offenen Laufmantel. |
| Magpul FMG-9 | Gelenkrahmen | Beim Vorzeigen klappen die kurzen Streben mit dem Bügel ein. |

## Am Schiessstand ausprobieren

- **PPSh-41 mit Trommel** · Mit Restmunition nachladen. Die Stützhand führt die Trommel aus dem Schacht, bewahrt sie auf und richtet den Ersatz aus. Bei einem Schnellwechsel lässt sie das alte Magazin los.
- **Bren und SIX12** · Die Bren zum Wechsel leicht absenken lassen und das Magazin oben verfolgen. Bei der SIX12 zieht die Hand die Kassette seitlich heraus. Beim Prüfen bleibt der Handkontakt auch nach mehreren Schüssen am Rand.
- **Milkor MGL und DP-27** · Eine Patrone abfeuern und die Waffe inspizieren. Die Hand stützt die Trommel von unten oder hebt das Tellermagazin am Rand an. Die Griffstelle bleibt unabhängig vom Füllstand.
- **G3 und MAC-10** · Der Verschluss des G3 legt einen längeren Weg zurück. Der Ladegriff bleibt beim Schuss vorn. An der MAC-10 ist der kurze Rücklauf besonders in Zeitlupe sichtbar.

Die 37 jüngsten Modelle haben eigene Bewegungsprofile für den Anstieg, den Druck auf die Schulter, die Drehung am Handgelenk und das Abfangen. Auch die sieben Waffen mit neuen Gehäusen besitzen individuelle Profile. Schaden, Streuung, Schussfolge und die Zeitmarken für den Munitionswechsel bleiben unverändert.

## Automatisierte Prüfungen

Die Befehle im Verzeichnis `fehldruck` ausführen.

- `node tests/werkstatt29.mjs` prüft die Gehäuseauswahl, die Gelenke, das Speichern während des Umbaus, den Rücklauf und die Magazinbewegungen.
- `node tests/werkstatt23.mjs` prüft die Visieraufnahme und die freie Sicht durch das Panoramavisier bei allen vier Gehäuseformen.
- `node tests/werkstatt26-teile.mjs` prüft unter anderem die Position der Stützhand an Doppeltrommeln hinter dem Griff.
- `node tests/werkstatt28.mjs` prüft Magazinabstände, Mündungen und die Füllstände transparenter Magazine.
- `node tests/arsenal100-bild.mjs` prüft die Animationen der 37 jüngsten Waffen einschliesslich der acht Paare.
