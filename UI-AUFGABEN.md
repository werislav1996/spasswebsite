# Nassfutter Studios – Aufgabenliste für die Spieloberflächen

Planungsstand 15.12.2026 · Ausgangsversion `e8a8dd8` · 22 Spiele

**Stand nach Phase 5** – Martin City, Super Martin und Teddlings sind überarbeitet. Mortal Tedbat wurde auf Wunsch ausgelassen. Die Weltkarte für Super Martin wartet auf weitere Level. Sound und Musik übernimmt der Nutzer. Moorhuhn bleibt unverändert. „Ein Herz für Martin“ ist ein Extra und gehört nicht zum ursprünglichen Plan mit 22 Spielen. Metal Ted, Tedoom, Where Is My Nassfutter und Age of Ted kamen später hinzu.

## Entscheidungen vor dem Start

- [x] Für Phase 1 eine eigene Stilrichtung je Spiel verwenden (Variante C).
- [x] Phase 1 für Martin City, Super Martin und Teddlings umsetzen.
- [ ] Pro Spiel klären, welche neuen Hintergründe, Porträts, Menüillustrationen und Symbole gebraucht werden. Eigene Figuren, Logos und Humor beibehalten.

## Übersicht

| Reihenfolge | Umfang | Schwerpunkt | Stand |
| --- | --- | --- | --- |
| 1 | 4 Spiele | Menüs und Spielanzeigen umfassend überarbeiten | 3 umgesetzt, Mortal Tedbat zurückgestellt |
| 2 | 5 Spiele | Figuren, Übergänge und Inszenierung | 5 umgesetzt |
| 3 | 7 Spiele | Arcade-Bedienung, Effekte und Belohnungen | 7 umgesetzt |
| 4 | 5 Spiele | Details und Atmosphäre | 5 umgesetzt |
| 5 | 4 Spiele | Neuere Titel und mobile Bedienung | 4 umgesetzt |
| Zurückgestellt | 1 Spiel | Moorhuhn | Keine Änderung geplant |

Die Pakete geben die vorgeschlagene Reihenfolge an. Die Priorität beim Spiel beschreibt den Umfang des UI-Bedarfs. P1 bedeutet grössere Überarbeitung, P2 gezielte Aufwertung, P3 Feinschliff.

## Prüfliste für jedes Spiel

Diese Liste bei der Umsetzung pro Spiel verwenden. Einzelaufgaben erst nach Prüfung abhaken. Bereits vorhandene Funktionen erhalten und nur dort anpassen, wo es dem Spiel hilft.

- [ ] **Einstieg** – Die Spielwelt ist schon im Menü erkennbar. Start und Fortsetzen sind gut erreichbar. Keine Downloads der Spiele als HTML oder ZIP anbieten.
- [ ] **Darstellung** – Desktop, Handy hoch und quer sowie Vollbild prüfen. Spielfläche ausnutzen, Überlagerungen und abgeschnittene Bedienelemente vermeiden.
- [ ] **Bedienung** – Touch-Ziele bequem erreichbar, Eingaben sofort sichtbar, Maus und Tastatur weiterhin nutzbar.
- [ ] **Einführung** – Kurze Hinweise direkt im Spiel zeigen und nach der ersten erfolgreichen Aktion ausblenden.
- [ ] **Navigation** – Pause, Fortsetzen, Neustart, Einstellungen und Rückweg zu Nassfutter Studios prüfen.
- [ ] **Übergänge** – Bei tatsächlichen Ladezeiten eine passende Illustration oder Animation verwenden. Keine künstlichen Wartezeiten.
- [ ] **Spielende** – Erfolg, Niederlage und Wiederholen klar darstellen. Wo sinnvoll, persönliche Rekorde und Fortschritt zeigen.
- [ ] **Abnahme** – Einstieg, Spielrunde, Pause, Ende und erneuten Start testen. Bestehende Spielstände, Freischaltungen und Audiofunktionen erhalten.

## Paket 1 – Die Aushängeschilder

### Grand Ted Auto – Martin City · P1 · grosser Aufwand
[Spiel öffnen](martin-city.html) · Gangster-Comic der frühen 2000er, inspiriert von San Andreas

- [x] Graffiti-Schrift mit kräftigen Konturen und illustrierte Ladebilder mit den eigenen Figuren gestalten.
- [x] Runden Stadtplan unten links mit Strassen und farbigen Symbolen zeigen. Geld, Leben und Fahndungssterne oben rechts bündeln.
- [x] Missionsnamen in Gold einblenden und beim Gebietswechsel den Stadtteil anzeigen.
- [x] Erfolg und Scheitern mit eigenen Einblendungen wie „Mission geschafft – Respekt +“ und „Erwischt von Chief Ted“ inszenieren.
- [x] Grün-schwarzes Pausenmenü mit Stadtkarte gestalten. Touch-Elemente dezenter und transparent darstellen, auch bei den neuen Nebenaufträgen.

### Mortal Tedbat · P1 · grosser Aufwand
[Spiel öffnen](mortaltedbat.html) · Düsteres Arcade-Turnier

- [ ] Animiertes Titellogo mit eigenem Ted-Emblem gestalten. Titel und Kämpfername auf kleinen Bildschirmen klar trennen.
- [ ] Vier grosse animierte Porträts mit eigenen Farben und Hintergründen gestalten. Arena separat auswählen lassen.
- [ ] Turnierbaum mit nächsten Gegnern und einen VS-Bildschirm vor jedem Kampf zeigen.
- [ ] Lebensbalken mit Porträts, Rundeneinblendungen und animierten Kombozähler überarbeiten.
- [ ] Touch-Aktionen mit verständlichen Symbolen darstellen und Beschriftungen in der Hilfe erhalten.
- [ ] Finisher mit grosser Typografie inszenieren. Jeder Figur eine eigene Siegespose und einen Spruch geben.

### Super Martin · P1 · grosser Aufwand
[Spiel öffnen](super-martin.html) · 16-Bit-Jump-’n’-Run

- [x] Pixelgrafik und Pixelschrift durchziehen. Im Titelbild eine kleine Spielszene laufen lassen.
- [x] Martin, Münzen, Welt und Zeit kompakt anzeigen. Punkte beim Münzsammeln animieren.
- [x] Beim Levelstart die Weltbezeichnung auf schwarzem Hintergrund einblenden und Retro-Übergänge zwischen Bereichen gestalten.
- [x] Hochformat besser ausnutzen und ein virtuelles Retro-Gamepad gestalten.
- [x] Levelabschluss mit Flaggenanimation und Punkteabrechnung inszenieren.
- [ ] **Später, sobald es mehrere Level gibt** – Begehbare Weltkarte mit Levelpunkten ergänzen.

### Teddlings · P1 · mittlerer bis grosser Aufwand
[Spiel öffnen](teddlings.html) · Pixel-Rätsel im Stil klassischer Lemmings-Spiele

- [x] Kleine Teds im Menü animieren. Timer, Raumwechsel und Werkzeuge des Finales hinter dem Startmenü ausblenden.
- [x] Wohnung als Levelauswahl mit Vorschau und Rettungsziel für Regal, Nachzügler, Karton und Finale gestalten.
- [x] Animierte Werkzeugsymbole und mechanische Schalter für Pause und Zeitraffer gestalten. In den Übungen nur relevante Werkzeuge zeigen.
- [x] Gewählten Ted mit einem Auswahlring markieren und Brücke, Stopp und Kratzen durch eigene Arbeitsanimationen verdeutlichen.
- [x] Gerettete und verbleibende Teds klar anzeigen. Im Ergebnis Anzahl, Prozent und Bewertung zeigen.
- [x] Drei Übungen mit je drei Teds, direkten Einstieg ins Finale, Rettungsziel 16 von 20 und gespeicherten Fortschritt erneut prüfen.

## Paket 2 – Charakter und Inszenierung

Im Browser geprüft wurden die Menüs und Spielstarts auf Desktop sowie im Hoch- und Querformat. Für die Ergebnisanzeigen wurden Spielstände im Test gezielt gesetzt. Die Verständlichkeit des Sandwich-Streichs ohne Erklärung bleibt für eine erste Spielrunde mit neuen Spielern offen.

Der Burger Cup umfasst drei Rennen ab der gewählten Strecke. Die Plätze bringen 5, 3, 2 und 1 Punkt. Bei Gleichstand entscheidet das letzte Rennen. Der Cup läuft in der aktuellen Sitzung.

### Ted Wars · P1 · grosser Aufwand
[Spiel öffnen](ted-wars.html) · Insel-Comedy im Stil von Worms

- [x] Inselmenü und Teamvorstellung animieren. Comic-Schrift, Sprechblasen und lebendige Namens- und Lebensanzeigen gestalten.
- [x] Wind als Fahne darstellen und die Auswahl als aufklappbaren Koffer mit illustrierten Symbolen gestalten.
- [x] Auf dem Handy nur gerade benötigte Bedienelemente zeigen. Inselübersicht und Zoom erhalten.
- [x] Kamera beim Zugwechsel führen, lustige Momente kurz verlangsamen und persönliche Auszeichnungen in der Abschlussstatistik vergeben.

### Ted’s Pro Skater · P1 · mittlerer bis grosser Aufwand
[Spiel öffnen](teds-pro-skater.html) · Skatevideos und Punk-Magazine der 2000er

- [x] Beklebtes Skateboard als Menü, schräge Schrift, Papierschnipsel, animierte Skater und Polaroids für die Spots gestalten.
- [x] Tricknamen gross einblenden, Kombo-Farben steigern sowie Balance und Special klar hervorheben.
- [x] Kurze Standbilder bei starken Tricks erproben, ohne den Spielfluss zu unterbrechen. Besten Trick und längste Kombo im Ergebnis zeigen.

### Call of Teddy – Diana’s Revenge · P2
[Spiel öffnen](callofteddy.html) · Filmischer Einsatz

- [x] Briefing mit Einsatzkarte und animierte Titel für Hauptquartier, Dianas Gegenangriff und Rückweg mit dem Futterkoffer gestalten.
- [x] Funksprüche als kurze Untertitel zeigen. Ziel, Radar und Hinweise auf dem Handy so anordnen, dass die Sicht frei bleibt.
- [x] Einsatzbericht mit den drei abgeschlossenen Abschnitten gestalten.
- [x] 1.4 · Animiertes Titelbild, vier Raumstile, Alarmbeleuchtung und Rückwegmarkierungen umsetzen.
- [x] Dianas drei Rollen mit unterschiedlichen Bewegungen, Pulshandschuhen und Trefferreaktionen ausstatten.
- [x] Hinweise als kurze Texteinblendungen priorisieren, Kompass ergänzen und den Bericht mit General Ted abschließen.
- [x] Automatische Auflösung und drei wählbare Grafikstufen in Hoch- und Querformat mit Chrome-Touchemulation prüfen.
- [x] 1.5 · Neue Ich-Perspektive mit animierten Handschuhen, Modellwechsel, Fokus und Rückmeldung bei kurzen Eingaben gestalten.
- [x] HUD mit Kompassskala, Munitionssegmenten und reduzierten Statusanzeigen überarbeiten. Einsatzzeit und Abschnitt in die Pause verschieben.
- [x] Raumgrafik um Fenster, Lichtstreifen, Technikschränke und detailliertere Oberflächen erweitern.
- [x] 1.6 · TED-47 und MIAU-9 mit eigenen Bewegungen, Lichtimpulsen und animiertem Zellwechsel ausstatten. Aktuelles Modell, Reserve, Restladezeit und Wechselziel sichtbar machen.
- [x] Dianas drei Rollen mit eigenen Impulswaffen, animierten Posen und farblich passenden Projektilen gestalten.
- [x] 1.7 · General Ted als animierte Figur mit Originalgesicht ins HQ stellen. Patrouille, Salut, Empfang beim Rückweg und Position auf dem Radar synchronisieren.
- [x] TED-47 und MIAU-9 mit schlankeren Formen, beweglichen Leuchtelementen und neuer Fokusansicht der TED-47 zeichnen.
- [x] 1.8 · Depot 17 als offenen Industriehof mit Förderturm, Containern und neuer Wegführung gestalten. Patrouillen, Lageplan und Rückweg anpassen.
- [x] TED-AR und MIAU-7 mit eigenem Profil und Rotpunkt im Fokus gestalten. Dianas Team mit Wüstenfarben, Schutzbrillen und neuen Uniformen ausstatten.
- [x] 1.9 · Beide Modelle in der normalen Ich-Perspektive durch neue transparente WebP-Grafiken ersetzen. Darstellung im Hoch- und Querformat mit Joystick und HUD prüfen.
- [x] Gerade Ansicht beim Feuern, stabileres Rotpunktvisier und eigene ZIELEN-Taste mit Wischsteuerung für Mobilgeräte.
- [x] Späherin und gepanzerte Diana, neue Waffenansichten für die Gegner sowie sichtbare Geschosse mit Leuchtspuren und Einschlägen.
- [x] Depot 17 auf 30 × 24 Felder erweitert. Förderturm, Rohrhof, Südtrasse, neun Patrouillen, markierter Rückweg und schnellere Gegnerschüsse mit kurzem Schussgeräusch.
- [x] Terminal 3.0 · TED-AR und MIAU-7 als eigene 3D-Modelle, beide mit sichtbarem Visier, Wechsel und Nachladeanimation.
- [x] Sieben Diana-Rollen mit animierten Körpern, Lichtspuren und Trefferrückmeldung.
- [x] Ladenpassage, Gepäckband, Gate, Vorfeld und Kabine mit animierten Details erweitern.
- [x] Tageslicht, Bodenschatten, Glasflächen und Materialien an die Grafikstufe anpassen.
- [x] Fünf Kapitel, vier Kontrollpunkte im laufenden Durchgang, optionaler Snack und Finale in zwei Phasen.
- [x] Minikarte, Kompass, Gesundheitsregeneration, Einsatzbericht und optionaler Funk bei lokal verfügbarer deutscher Stimme.
- [x] Grafikeinstellungen und automatische Anpassung im Browser prüfen. Die frühere Vorschau bleibt unter dem Git-Tag `terminal-vorschau-d47373e` erhalten.
- [x] Terminal 3.1 · General Ted begleitet Martin vom Check-in bis zur Kofferübergabe. Gepäckband, Gate-Scan und Rückweg durch die Kabine sind spielbar.
- [x] Schritte, Kamerabewegung und Steuerung an das Lauftempo anpassen und die Bewegung im Mittelgang stabilisieren.
- [ ] Bildrate und Bedienung über eine vollständige Mission auf einem älteren Android-Gerät und einem iPhone prüfen.

### Martin Kart – Burger Cup · P2
[Spiel öffnen](martin-kart.html) · Farbenfroher Fun-Racer

- [x] Fahrerwahl animieren, Fahrzeug drehbar präsentieren und Cup-Auswahl übersichtlich gestalten.
- [x] Platzierung vergrössern und das aktuelle Item dynamisch hervorheben.
- [x] Pokalsiegerehrung mit den eigenen Fahrern inszenieren.

### Untitled Ted Game · P2
[Spiel öffnen](untitled-ted-game.html) · Minimalistisches, humorvolles Bilderbuch

- [x] Aufgaben handschriftlich darstellen und bei Erfolg sichtbar durchstreichen. Bedienelemente dezent halten.
- [x] Bewohner auf fehlende Gegenstände mit Gedankenblasen und sichtbaren Reaktionen antworten lassen.
- [x] Sandwich-Streich in beiden Tagesabläufen prüfen, einschliesslich Martins Reaktion und abgehakter Aufgabe.
- [ ] Mit neuen Spielern prüfen, ob der Streich ohne Erklärung verständlich ist.
- [x] In Frühstück und Feierabend prüfen, ob das kurze Ablenkungsfenster nach dem Miau gut erkennbar bleibt.

## Paket 3 – Arcade-Feeling

Menü und Start wurden in Chrome auf Desktop und mit emulierten Touch-Ansichten (hoch und quer) geprüft. Für die Anzeigen nach Treffern, Reihen und Spielende wurden zusätzlich Testzustände gesetzt. Keine vollständigen Durchläufe auf physischen Geräten.

Mac Man speichert die drei besten Runden lokal. Ted Shooter führt eigene lokale Ranglisten pro Modus und Schwierigkeit. Die bisherigen Rekorde bleiben erhalten. Bei Ted gegen die Staubsauger zeigt die Sekundenzahl den regulären Nachschub bis zum Kauf. Der Balken zeigt den Ladefortschritt des nächsten einsatzbereiten Exemplars je Typ.

### Mac Man vs Ted · P2
[Spiel öffnen](mac-man/index.html) · Neon-Spielautomat der 80er

- [x] Pixeltypografie, blinkenden Start und eine animierte Highscore-Liste gestalten.
- [x] Punkte direkt im Labyrinth einblenden und kurze Zwischenszenen gestalten. Platz für den mobilen Joystick erhalten.

### Angry Ted · P2
[Spiel öffnen](angry-ted.html) · Gezeichnetes Schleuder-Spiel

- [x] Gezeichnete Levelkarte und ausdrucksstärkere Figuren gestalten.
- [x] Auf dem Handy die Festung und Figuren grösser zeigen. Sterne bei der Auswertung physisch hereinfallen lassen.

### Bomber Ted · P2
[Spiel öffnen](bomber-ted.html) · Pixel-Arena

- [x] Charakterauswahl animieren, Pixelstil vereinheitlichen und Statussymbole lebendiger gestalten.
- [x] Arena im Hochformat vergrössern und jede Runde mit einer kleinen Siegerehrung abschliessen.

### Tedris · P2
[Spiel öffnen](tedris.html) · Neon-Blockpuzzle

- [x] Blockkonturen schärfen und volle Reihen deutlich animieren.
- [x] Levelwechsel, Kombo und Spielende hervorheben, ohne das Spielfeld während des Spiels zu verdecken.

### Stinkefinger Ninja · P2
[Spiel öffnen](stinkefinger-ninja.html) · Wisch-Arcade

- [x] Moduswahl durch Wischen ermöglichen. Tippen und Klicken als Alternative erhalten.
- [x] Schnittspuren und Komboanzeigen ausdrucksstärker gestalten.

### Ted Shooter – Feierabend gestrichen · P2
[Spiel öffnen](ted-shooter.html) · Neon-Weltraumarcade

- [x] Neon-Schrift, animierte Gegnerankündigungen und gut erkennbare Boss-Lebensanzeigen gestalten.
- [x] Kombos visuell belohnen und eine Arcade-Rangliste zeigen.

### Ted gegen die Staubsauger · P2
[Spiel öffnen](ted-defense.html) · Humorvolle Haushaltsverteidigung

- [x] Illustrierte Auswahlkarten mit sichtbaren Abklingzeiten gestalten.
- [x] Fortschritt als Staubsaugerroute zeigen und einen humorvollen Haushaltskatalog entwerfen.

## Paket 4 – Feinschliff

Die vier Spiele in diesem Repository wurden im Browser bei 390 × 844, 720 × 390 und 1280 × 720 geprüft. Bei Cut the Burger wurde die erste Bestellung mit drei Pommes abgeschlossen, bei Paws, Please eine Schicht mit zwölf Akten. Im Weihnachtsalbum wurden Kapitelmenü, Album und Bildwechsel geprüft. Bei Corporate Ladder wurde der Rang Teamleiter über einen Testspielstand erreicht. Die Urkunden gelten für den laufenden Run.

CATGPT wird separat veröffentlicht. Die Tests im CATGPT-Repository umfassen auch die vollständige Geschichte mit allen 33 Fotos. Ein Tippen auf Teds Text zeigt die ganze Antwort sofort.

### Cut the Burger · P3
[Spiel öffnen](cut-the-burger.html)

- [x] Levelauswahl als Speisekarte gestalten, Bewertung animieren und Martins Gesichtsausdrücke erweitern.

### Paws, Please · P3
[Spiel öffnen](paws-please.html)

- [x] Dokumente mit Gebrauchsspuren versehen, Stempel kräftiger animieren und die Aktenablage greifbarer gestalten. Prüfdaten lesbar halten.

### Ted rettet Weihnachten · P3
[Spiel öffnen](ted-weihnachten.html)

- [x] Kapitel wie Fotoalbumseiten umblättern und Weihnachtskarten animieren. Persönliche Fotos im Mittelpunkt lassen.

### Corporate Ladder · P3
[Spiel öffnen](corporate-ladder/index.html)

- [x] Büro mit der Karriere sichtbar verändern, Beförderungsurkunden gestalten und Karriereübersicht animieren.

### CATGPT · P3 · separates Repository
[Spiel öffnen](https://werislav1996.github.io/CATGPT/) · [Quellprojekt](https://github.com/werislav1996/CATGPT)

- [x] Schreibanimationen, humorvolle Statusmeldungen und kleine Reaktionen auf Entscheidungen im CATGPT-Projekt ergänzen.

## Paket 5 – Neuere Titel

- [x] [Metal Ted](metal-ted.html) mit Arcade-Start, Missionsroute, Bossvorstellung, Funkporträts und animierter Auswertung.
- [x] [Tedoom](tedoom.html) mit drei Episodenbildern, Bestzeitmarkierung, angepasstem Kartenausschnitt, deutlicheren Touch-Tasten und animierter Statistik.
- [x] [Age of Ted](age-of-ted.html) mit wechselnder Epoche im Menü, sieben Gestaltungen für die Befehlsleiste, passenden Porträts und einer Feldchronik.
- [x] [Where Is My Nassfutter](where-is-my-nassfutter.html) mit Kapitelregal, Fischwertung, Anprobe und Übergang zum nächsten Rätsel.
- [x] Spiel-Downloads aus den HTML-Seiten entfernt. Die Menü-Patenschaftsurkunde nutzt die Druckansicht. Spielstand und Textbericht bleiben exportierbar.

Geprüft in Chrome auf dem Desktop und mit emulierten Touch-Ansichten. Für Bossauftritt, Ergebnisse, Epochenwechsel und Freischaltung wurden Testzustände gesetzt. Die Druckansicht wurde mit einem simulierten Druckaufruf geprüft.

## Bewusst zurückgestellt

### Moorhuhn – Ted Redemption · P3
[Spiel öffnen](federjagd/index.html)

Landschaft, Einstieg und Spielfluss beibehalten. Eine stilisierte Rekordtafel ist eine Idee für später und aktuell kein Arbeitsauftrag.
