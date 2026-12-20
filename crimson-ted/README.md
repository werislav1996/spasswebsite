# Crimson Ted

[Spiel öffnen](index.html) · [Nassfutter Studios](../index.html) · [Bilder und Quellen](BILDER.md) · [Testprotokoll](TESTS.md) · Ausbauplan (lokal unter `planung/crimson-ted/README.md`)

Eine offene Dose **Nassfutter Extreme – Formel 9** verwandelt Martins Garten in ein Schlachtfeld. Hinter der Fabrik steht ein Konkurrent. Ted will sein Abendessen. Die acht Kapitel führen von den ersten Mäusen über den Elektromarkt und die Chefetage bis in die Dose.

## 200 Waffen, 300 Gegner und 300 Perks

In **Waffenarsenal**, **Gegnerarchiv** und **Perk-Lexikon** findest du Namen, Eigenschaften und deinen Entdeckungsstand. Gib etwa «Deckel», «Kabelmaus» oder «Sprung» ein. Mit **▶** startest du ein Training für genau diesen Eintrag. Über **Pause → Zum Archiv** kommst du zur gleichen Suche zurück. Der Übungsbetrieb schreibt weder Funde noch Rekorde. Die acht Bosse bleiben eigene Einträge ausserhalb der 300 regulären Gegner.

Probier den **Pfandwerfer**. Schiesse an einer Gruppe vorbei und bewege dich seitlich, damit der zurückfliegende Deckel sie trifft. Wer ihn nach einem Treffer fängt, erhält eine Patrone zurück. Die **Kabelmaus** kündigt Strom mit einer gestrichelten Linie an. Triff einen Pol, weiche um das Ende aus oder springe mit **Isolierpfoten** durch die aktive Leitung.

- Das Spiel mischt die Waffen für Beute und Weapon Chaos und zieht sie ohne Zurücklegen. Es überspringt die getragene Waffe und bereits sichtbare Funde. Bei «Zweites Angebot» und aufeinanderfolgenden Funden bevorzugt es verschiedene Familien. Schon das Angebot zählt als Ziehung. Beim nächsten Lauf werden die letzten zwölf Einträge nach Möglichkeit zurückgestellt. Feste Startwaffen und die vorübergehende Superwaffe folgen den jeweiligen Modusregeln. Tagesläufe ignorieren die persönliche Historie.
- Die ersten drei Stufenwechsel bleiben bei 80, 221 und 421 EP. Danach wachsen die Abstände. Bei 22’082 EP gibt es 23 statt 25 reguläre Angebote, bei 93’168 EP 46 statt 50. Das sind 8 % weniger bei gleicher EP-Menge an diesen Vergleichspunkten. Bossboni zählen separat. Die Zahl der Pausen pro Minute hängt vom Kampfverlauf ab.
- Zu Beginn gibt es bevorzugt je eine Karte für Angriff und Schutz. Weitere Karten können Bewegung, Waffentausch, Nachladen oder Treffer belohnen. Die Auswahl berücksichtigt Ausrüstung, Spielregeln und die letzten zwei Angebote. Ein aktivierter Ereignisperk erscheint auf grossen Bildschirmen kurz unter der Waffenanzeige.
- Jede Arena hat 32 zusätzliche heimische Gegner. Ab der dritten Welle können Gäste hinzukommen. Die 17 Gäste und die 27 bisherigen Typen ergänzen die 256 neuen ortsgebundenen Gegner. Der erste Kampagneneinsatz bleibt eine Mäusejagd.

## Erste Schicht

Öffne die Spielkarte unter **Action & Kampf** oder starte [index.html](index.html) direkt. Es gibt keinen Build-Schritt. Bei statischem Hosting müssen die relativen Pfade zu `../assets/` und `../index.html` erhalten bleiben. Für einen lokalen Test im Repository-Stamm genügt `python -m http.server 8000 --bind 127.0.0.1` und der Pfad `/crimson-ted/`.

Bei Flucht und Eskorte sperren rote Kreuze nach der ersten Station den direkten Weg. Grün führt über den Umweg, Gelb durch die Wache zu einem anderen Ausgang. Diana muss mit dir am selben Tor ankommen.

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

Der rechte Touch-Stick unterstützt auf Wunsch die Zielrichtung. Grösse, Höhe und Seitenabstand beider Sticks sind einstellbar. Vollbild hängt vom Browser ab. Briefings, Funkmeldungen und Bossansagen erscheinen als Text. Die Erzählerstimme ist deaktiviert. «Funkton & Ted» regelt das kurze Funksignal und Teds Laute. Musik und Effekte haben eigene Regler. Effekte, Kamerawackeln, Lichtblitze und Schadenszahlen lassen sich anpassen.

## Impuls und Bewegung

Lauf zum Ausweichen quer zur Schussrichtung oder feuere beim Rückzug weiter. Teds Pfoten folgen dem Weg am Boden. Wenn ein Hindernis ihn vollständig blockiert, kann er auch mit gedrücktem Stick nach zwei Sekunden «Lauerstellung» und die anderen Stand-Perks auslösen. Ein Schritt zur Seite, ein Sprung oder eine tatsächliche Verschiebung durch Gegner beendet die Standserie.

Der Impuls stösst Gegner auf freiem Boden um 88 Einheiten zurück. Steht ein fester Gegenstand im Weg, endet der Stoss am ersten Kontakt. Zerbricht die Deckung durch die Welle, wird der Weg sofort frei. Die [Bildfolge](kontakt.webp) zeigt, wie Käfer, Ratte und Fabrikarbeiter den Stoss abfangen.

- **Pfoten vom Napf** · Erst von unten, dann von links und rechts. Warte beim linken Anlauf, bis der Fächer-Käfer zwischen Ted und dem Pflanztopf steht. Für die seltene Waffe im Norden musst du kurz aus dem Kreis. Nur innerhalb des Radius von 158 Einheiten zählen die 35 Sekunden.
- **Letzter Bus** · Nach dem Sammelpunkt steht eine gelb markierte Wache vor dem Servicetor. Der grüne Umweg zum Notausgang gibt mehr Platz, doch aus der Seitenstrasse kommen Kuriere. Achte an jedem Tor darauf, dass Diana bei dir ist.

## Beute und Fortschritt

- **Waffe** · Ted trägt eine Hauptwaffe. Mit E oder Tausch ersetzt er sie durch den nahen Fund. Die Farbe steht für Gewöhnlich, Verbessert, Selten, Episch oder Legendär. Jede Stufe gibt 15 % mehr Schaden. Die Stufen ergänzen nacheinander schnelleres Nachladen, Durchschlag, Feuer und ein weiteres Geschoss.
- **Perks** · Abschüsse geben EP. Während der Wahl steht der Kampf still. Die Geschäftsleitung erweitert das Angebot von drei auf bis zu fünf. Dreifachschuss setzt Doppelschuss voraus. Heilfunde und Nachtmahl schliessen sich aus. Hardcore sperrt Wiederbelebungen. Sind weniger als drei passende Verbesserungen übrig, gibt es stattdessen einen Schildbonus.
- **Ziele** · Grüne Pfeile zeigen zu Vorräten, Schutzbereichen und Begleitern. Rote Pfeile markieren Nester, Bosse und die letzten Gegner eines Räumungsauftrags. Martin muss abgeholt werden. Diana und Ted müssen gemeinsam die Kontrollpunkte erreichen. Bei einer Verteidigung zählt nur die Zeit im Kreis.
- **Spielstand** · Jede gewonnene Mission schaltet die nächste frei. Fortsetzen beginnt beim nächsten offenen Auftrag. Leben, Beute und Perks gelten pro Lauf. Statistik, 35 Erfolge, Einstellungen, Freischaltungen und lokale Rekorde liegen unter `nassfutter.crimsonTed.v1`. Bei blockiertem Speicher bleibt der Stand für die Sitzung erhalten. Datei- und Webstart oder unterschiedliche Ports können getrennte Speicher verwenden.

## Modi

Die Kampagne bietet acht Kapitel mit je sechs Aufträgen, zwölf Zielarten und illustrierten Kapitelabschlüssen. Survival steigert den Druck ohne Zeitlimit. Rush endet nach 90 Sekunden. Weapon Chaos wechselt die Waffe alle zwölf Sekunden. Boss Rush schickt alle acht Bosse nacheinander in die gewählte Arena. Hardcore halbiert Heilung und erhöht den Druck. Der Katzenminzenmodus beschleunigt Ted und verdoppelt die Salven. Die tägliche Herausforderung bestimmt Arena, Startwaffe, Gegner und eine Sonderregel über das UTC-Datum. Lokale Tagesrekorde werden separat gespeichert.

## Technik

Die klassischen Skripte verwenden den Namensraum `CT`. Es gibt keine externen Laufzeitdienste. Die Eingabe bleibt vom Bildaufbau getrennt. Getrennte reproduzierbare Zufallsfolgen bestimmen Kampf, Waffenreihenfolge, Kartenauswahl und neue Gegnergruppen. Kosmetische Effekte ändern die Gegnerauswahl nicht.

| Datei | Aufgabe |
| --- | --- |
| [data.js](data.js), [campaign.js](campaign.js) | 38 Waffen, 52 Perks, 14 Power-ups, 27 reguläre Gegner, acht Bosse, acht Arenen, 48 Missionsdatensätze, Dialoge und Kapitelenden |
| [arsenal.js](arsenal.js) | 162 weitere Waffen, Spezialregeln der Klassiker, gemischte Ziehung, Flugbahnen und Treffereffekte |
| [bestiary.js](bestiary.js) | 273 zusätzliche Gegner, Zuordnung über `enemyById`, Arenagruppen, Warnungen, Stromleitungen, Angriffe und zeitlich begrenzte Flächen |
| [talents.js](talents.js) | 248 zusätzliche Perks, EP-Schwellen, Voraussetzungen, Angebote, Auslöser, Abklingzeiten und Wirkungen |
| [game.js](game.js) | `Game.step` mit 60 Simulationsschritten pro Sekunde, Bewegung, Perk-Wahl, Ziele, Begleiter, Tagesregel und räumliches Raster mit 64 Einheiten Zellbreite |
| [combat.js](combat.js) | Waffen, Projektilpool, Schadenseffekte, Flächentreffer, Beute und Serien |
| [horde.js](horde.js) | `direct` bestimmt Gruppen und freie Richtungen. `horde` bewegt Gegner und `command` steuert die Bossmuster. |
| [art.js](art.js), [render.js](render.js) | Vorbereitete Sprites, Arena, animierte Figur, Fadenkreuz und HUD. Sichtprüfung, begrenzte Spuren, Partikel und adaptive Effektzahl entlasten die Darstellung. |
| [app.js](app.js), [input.js](input.js), [style.css](style.css) | Menü, Briefings, Ergebnis, Fokuswechsel, Eingaben und eine gemeinsame Animationsschleife |
| [audio.js](audio.js), [profile.js](profile.js) | Web Audio, lokale Katzenlaute, Funksignale, Profile und Erfolge |

Für bisherige Profile bleiben die Waffennummern 0 bis 37, die Perk-Schlüssel sowie die Gegnernummern 0 bis 26 und Bossnummern 27 bis 34 erhalten. 35 ist das Nest. Die neuen regulären Gegner tragen 36 bis 308. Die Sammlungserfolge «Waffenkammer» und «Alles inklusive» bleiben mit den ursprünglichen 38 Waffen bzw. 52 Perks erreichbar. Die gespeicherten Angaben `defeated` und `recentGuns` halten zusätzlich besiegte Standardgegner und die jüngsten Waffen fest.

Als Spielreferenzen dienen Crimsonland (2003) und Crimsonland Remastered (2014). Die wiederkehrende Entscheidung ist, ob Ted für einen Fund seine sichere Route verlässt. Die älteren Studiotitel lieferten Anhaltspunkte für Bewegung und Schussrichtung (Martin City), Projektilpool und Eingangskontrolle (Serious Ted), wiederverwendbare Zeichnungen (Heli Ted), Pausen und Audiostart (Metal Ted, TEDOOM und Call of Teddy: Zombies). Crimson Ted lädt keinen Laufzeitcode eines anderen Spiels.
