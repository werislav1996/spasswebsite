# Crimson Ted

[Spiel öffnen](index.html) · [Nassfutter Studios](../index.html) · [Bilder und Quellen](BILDER.md) · [Testprotokoll](TESTS.md)

Eine offene Dose **Nassfutter Extreme – Formel 9** verwandelt Martins Garten in ein Schlachtfeld. Hinter der Fabrik steht ein Konkurrent. Ted will sein Abendessen. Die acht Kapitel führen von den ersten Mäusen über den Elektromarkt und die Chefetage bis in die Dose.

## Erste Schicht

Öffne die Spielkarte unter **Action & Kampf** oder starte [index.html](index.html) direkt. Es gibt keinen Build-Schritt. Bei statischem Hosting müssen die relativen Pfade zu `../assets/` und `../index.html` erhalten bleiben. Für einen lokalen Test im Repository-Stamm genügt `python -m http.server 8000 --bind 127.0.0.1` und der Pfad `/crimson-ted/`.

Wähle in der Kampagne den ersten Einsatz oder in Survival eine Arena. Die Stufen Locker, Normal und Brutal verändern Gegnerdruck und Schaden. Das Fadenkreuz folgt der Maus. Bleib in Bewegung und öffne mit dem Impuls einen Fluchtweg, wenn die Gruppe zu dicht wird. Ausweichen schützt kurz. Leere Magazine laden automatisch nach.

| Aktion | PC | Touch | Gamepad mit Standardbelegung |
| --- | --- | --- | --- |
| Laufen | WASD oder Pfeile | Linker Stick | Linker Stick |
| Zielen und feuern | Maus und linke Taste | Rechten Stick ziehen | Rechter Stick und RT oder RB |
| Impuls | Rechte Taste | Impuls | LT |
| Sprung | Leertaste | Sprung | LB oder A |
| Nachladen | R | Laden | X |
| Waffe aufnehmen | E | Tausch | Y |
| Perk wählen | 1 bis 5 oder Klick | Antippen | Steuerkreuz und A |
| Pause | Esc | II | Start |
| Laufende Bilanz | Tab halten | Pausenübersicht | Pausenübersicht |

Der rechte Touch-Stick unterstützt auf Wunsch die Zielrichtung. Grösse, Höhe und Seitenabstand beider Sticks sind einstellbar. Vollbild hängt vom Browser ab. Musik, Effekte sowie Funk und Ted haben separate Regler. Sprachausgabe setzt eine lokale deutsche Browserstimme voraus. Die Funktexte erscheinen auch ohne Stimme. Effekte, Kamerawackeln, Lichtblitze und Schadenszahlen lassen sich anpassen.

## Beute und Fortschritt

- **Waffe** · Ted trägt eine Hauptwaffe. Mit E oder Tausch ersetzt er sie durch den nahen Fund. Die Farbe steht für Gewöhnlich, Verbessert, Selten, Episch oder Legendär. Jede Stufe gibt 15 % mehr Schaden. Die Stufen ergänzen nacheinander schnelleres Nachladen, Durchschlag, Feuer und ein weiteres Geschoss.
- **Perks** · Abschüsse geben EP. Während der Wahl steht der Kampf still. Die Geschäftsleitung erweitert das Angebot von drei auf bis zu fünf. Dreifachschuss setzt Doppelschuss voraus. Heilfunde und Nachtmahl schliessen sich aus. Hardcore sperrt Wiederbelebungen. Sind weniger als drei passende Verbesserungen übrig, gibt es stattdessen einen Schildbonus.
- **Ziele** · Grüne Pfeile zeigen zu Vorräten, Schutzbereichen und Begleitern. Rote Pfeile markieren Nester, Bosse und die letzten Gegner eines Räumungsauftrags. Martin muss abgeholt werden. Diana und Ted müssen gemeinsam die Kontrollpunkte erreichen. Bei einer Verteidigung zählt nur die Zeit im Kreis.
- **Spielstand** · Jede gewonnene Mission schaltet die nächste frei. Fortsetzen beginnt beim nächsten offenen Auftrag. Leben, Beute und Perks gelten pro Lauf. Statistik, 35 Erfolge, Einstellungen, Freischaltungen und lokale Rekorde liegen unter `nassfutter.crimsonTed.v1`. Bei blockiertem Speicher bleibt der Stand für die Sitzung erhalten. Datei- und Webstart oder unterschiedliche Ports können getrennte Speicher verwenden.

## Modi

Die Kampagne bietet acht Kapitel mit je sechs Aufträgen, zwölf Zielarten und illustrierten Kapitelabschlüssen. Survival steigert den Druck ohne Zeitlimit. Rush endet nach 90 Sekunden. Weapon Chaos wechselt die Waffe alle zwölf Sekunden. Boss Rush schickt alle acht Bosse nacheinander in die gewählte Arena. Hardcore halbiert Heilung und erhöht den Druck. Der Katzenminzenmodus beschleunigt Ted und verdoppelt die Salven. Die tägliche Herausforderung bestimmt Arena, Startwaffe, Gegner und eine Sonderregel über das UTC-Datum. Lokale Tagesrekorde werden separat gespeichert.

## Technik

Die klassischen Skripte verwenden den Namensraum `CT`. Es gibt keine externen Laufzeitdienste. Die Eingabe bleibt vom Bildaufbau getrennt. Ein Durchgang verwendet einen eigenen Zufallsstrom. Kosmetische Effekte ändern die Gegnerauswahl nicht.

| Datei | Aufgabe |
| --- | --- |
| [data.js](data.js), [campaign.js](campaign.js) | 38 Waffen, 52 Perks, 14 Power-ups, 27 reguläre Gegner, acht Bosse, acht Arenen, 48 Missionsdatensätze, Dialoge und Kapitelenden |
| [game.js](game.js) | `Game.step` mit 60 Simulationsschritten pro Sekunde, Bewegung, Perk-Wahl, Ziele, Begleiter, Tagesregel und räumliches Raster mit 64 Einheiten Zellbreite |
| [combat.js](combat.js) | Waffen, Projektilpool, Schadenseffekte, Flächentreffer, Beute und Serien |
| [horde.js](horde.js) | `direct` bestimmt Gruppen und freie Richtungen. `horde` bewegt Gegner und `command` steuert die Bossmuster. |
| [art.js](art.js), [render.js](render.js) | Vorbereitete Sprites, Arena, animierte Figur, Fadenkreuz und HUD. Sichtprüfung, begrenzte Spuren, Partikel und adaptive Effektzahl entlasten die Darstellung. |
| [app.js](app.js), [input.js](input.js), [style.css](style.css) | Menü, Briefings, Ergebnis, Fokuswechsel, Eingaben und eine gemeinsame Animationsschleife |
| [audio.js](audio.js), [profile.js](profile.js) | Web Audio, lokale Tonaufnahmen, optionale Sprachausgabe sowie Profile und Erfolge |

Als Spielreferenzen dienen Crimsonland (2003) und Crimsonland Remastered (2014). Die wiederkehrende Entscheidung ist, ob Ted für einen Fund seine sichere Route verlässt. Die älteren Studiotitel lieferten Anhaltspunkte für Bewegung und Schussrichtung (Martin City), Projektilpool und Eingangskontrolle (Serious Ted), wiederverwendbare Zeichnungen (Heli Ted), Pausen und Audiostart (Metal Ted, TEDOOM und Call of Teddy: Zombies). Crimson Ted lädt keinen Laufzeitcode eines anderen Spiels.
