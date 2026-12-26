# FEHLDRUCK 4.3 · Handkamera und Papierprobe

## Animationen in der Werkstatt abspielen

Öffne **Archiv → 3D-Werkstatt öffnen** und wähle ein Modell. Unter dem 3D-Bild kannst du zwischen vier Ansichten wechseln.

| Taste in der Werkstatt | Was du siehst und hörst |
| --- | --- |
| **Modell** | Das drehbare Modell mit deinen Anbauteilen. Winkel und Zoom bleiben beim Abspielen erhalten. |
| **Schuss** | Die Handkamera zeigt den Rückstoss und die Mechanik mit der gewählten Ausstattung. Bei der Brechstange heisst die Aktion **Schlag**. |
| **Nachladen** | Der komplette Ladevorgang aus leerem Zustand. Die Brechstange hat keinen Ladevorgang. |
| **Prüfen** | Die Inspektion mit den Handgriffen und Geräuschen aus dem Spiel. |

Alle 63 Modelle verwenden die Spielsimulation. Beim Schild stehen die Animationen in der **Gesamtansicht** zur Verfügung. Mit **Pause** hältst du das Bild an. Verschiebe den Zeitregler für einzelne Details, auch rückwärts. **½×** halbiert das Tempo der Bewegung. Die Geräusche beginnen am jeweiligen Handgriff und behalten ihre Tonhöhe. Du kannst den Ton für die Vorschau abschalten. Die Lautstärke im Spiel bleibt erhalten.

Probier beim **HK G11** die Dreiersalve aus oder vergleiche beim **Model 500** die einzeln geladenen Patronen mit dem Schnelllader. Beim Spulen bleibt der Ton stumm. Ein Wechsel von Modell oder Ausstattung beendet die Wiedergabe. Die Vorschau benutzt eine eigene Kopie der Waffe und verbraucht keine Spielmunition.

## Zwei Modelle auf Papier vergleichen

1. Wähle in der Werkstatt das **HK G28** und klicke auf **Papierprobe starten**.
2. Gib mehrere Schüsse in derselben Haltung ab. Öffne mit **P** die Pause und wähle **Mit Blatt A zur Werkstatt**.
3. Wähle die **Dragunov SVD** oder ändere die Ausstattung des G28. Klicke auf **Mit Blatt A vergleichen** und schiesse die zweite Serie auf Blatt B.
4. Beide Blätter haben denselben Massstab. Über die Pause kannst du weitere Modelle mit A vergleichen. **Blatt A lösen** entfernt die Vorlage aus der Werkstatt. Ein Neuladen der Webseite löscht sie ebenfalls.

**Am Schiessstand testen** startet weiterhin die freie Übung. Dort kannst du das Papier wie bisher mit **O** oder über die Anzeige oben links einblenden. Nur die Papierprobe misst die Streuung. Die Zeitprüfungen behalten ihre eigene Wertung.

### Was die Zahlen bedeuten

- **R90** ist der kleinste Radius um die Zielmitte, der mindestens 90 % aller Punkte enthält. Der grüne gestrichelte Kreis zeigt ihn auf dem Blatt.
- **≤ 10 cm** zählt die Punkte im roten Kreis und auf dessen Rand. Bei Schrot zählt jedes Korn als eigener Punkt. Die Zahl oben rechts zählt die Schussereignisse.
- Die Auswertung projiziert die Schussrichtungen relativ zum Blick auf eine Ebene in 12 m Entfernung. Geschossfall und Versatz der Mündung gehen dabei nicht ein. Pro Blatt zählen die letzten 90 Schussereignisse. Eine einzelne Beobachtung sagt wenig über die typische Streuung aus.

## Tests

Im Ordner `fehldruck` prüft `node tests/update43.mjs` die Vorschau aller 63 Modelle, das Zurückspulen und Wiederholen, ausgewählte Umbauten, Waffenpaare und den Wechsel von A nach B. `node tests/streuung.mjs` prüft die Projektion, `node tests/training.mjs` den Übergang zum freien Gefecht.
