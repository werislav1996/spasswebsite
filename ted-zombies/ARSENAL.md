# Call of Teddy: Zombies · Das Arsenal des Bergkinos Rex

## Waffenhandling vom 21. Dezember 2026

Im Hauptmenü öffnet **Waffentest** den [Schiessstand](WAFFENTEST.md) mit vier Plätzen, allen 192 Varianten, beweglichen Zielen, Vergleichsreihe und Zeitlupe. Die normalen zwei Plätze und die lokalen Entdeckungen bleiben vom Test getrennt. Das Waffenlexikon zeigt auch das Bewegungsprofil und die Anlegezeit. [Vergleich mit main, Bilder, Filme und Messdaten](WAFFEN-UPGRADE.md).

* `handling.js` definiert 48 Impulsfolgen mit Anlegezeit, Spitze, Rückkehr, Seitenbewegung und Dämpfung. `Match.fire` wertet zuerst die früheren Impulse und die aktuelle Eingabe aus. `sightYaw` und `sightPitch` steuern den Schuss. Erst danach fügt `Recoil.add` den neuen Impuls hinzu. `ShotMotion.sample` bewegt die Teile in den Händen. Bei ruhiger Kamera zeigt das verschobene Visier dieselbe Schussrichtung. Die bisherige Beschreibung einer unabhängigen Kamera weiter unten bezieht sich auf die frühere Modellrunde.
* Beim Colt trägt die rechte Hand die Pistole durchgehend. `coltPose` bewegt das entnommene und das frische Magazin getrennt. Der Schlitten bleibt beim leeren Wechsel bis zum Einsetzen offen. Beim taktischen Wechsel bleibt er vorn. P90, M4A1, AK-47 und MG4 erhalten über `feedPose` eigene Griffwege. `reloadPlan` und `loadMarks` bestimmen die Zeitpunkte auch für einzelne Flintenpatronen und Geräusche.
* `Theater.shotMuzzle` überträgt die Mündungsposition zwischen beiden Kameras. `Match.trace` berücksichtigt die Deckung am Lauf. Normale Treffer wirken sofort. Kurze, bewegte Spuren folgen ausgewählten Schüssen und Schrotstrahlen. Die Sonderwirkungen verwenden die jeweilige Weltposition, auch bei einem Echo oder einer Explosion. Der Burger lockt ab der Landung. Das Auswerfen der letzten Hülse von Pumpe, Hebel und Handrepetierer wartet bis zum Verschlussgriff.
* Die Spielwerte in `arsenal.js`, Karten und Preise sind unverändert. Durch tatsächlichen Rückstoss und durch Deckung zwischen Auge und Lauf können Folgeschüsse anders treffen. Der historische Balancing-Bericht enthält keine neuen Gefechtsmessungen für diese Änderungen.

![Colt im Querformat vor und nach der Änderung](abnahme/v2/colt-quer.jpg)

## Frühere Modellrunde und damalige Abnahme

18. Dezember 2026 · Modellrunde ab `de30eac` · Branch `codex/ted-zombies-arsenal-overhaul`

**48 Waffen vorher und nachher.** Alle 30 Klassiker von ID 18 bis 47 haben neue 3D-Modelle. Die 18 Ted-Spezialwaffen behalten ihre Formen. Es kamen keine Waffen hinzu. IDs, Fundorte, Preise, Effekte, Schaden, Sounds, Nachladezeiten, Spielstände und alle vier Verbesserungsstufen bleiben erhalten. Der [Balancing-Bericht](BALANCE.md) beschreibt die unveränderten Spielwerte der ersten Arsenalrunde.

![P90, M4A1 und AK-47 in Seitenansicht, beim Tragen und beim Zielen](abnahme/leitmodelle.jpg)

Die mittlere und rechte Spalte stammen aus der laufenden Spielszene. Für die linke Spalte rendert die Prüfroutine dieselben Geometrien mit einer orthografischen Kamera. Sie passt jedes Modell einzeln ins Bild ein. Die Bilder eignen sich für den Vergleich von Form und Haltung. Die Breiten sind deshalb kein Längenmass.

| Vergleich im Spiel | Schwerpunkte |
|---|---|
| [Pistolen](abnahme/pistolen.jpg) | Fünf Schlittenformen, darunter der offene M9-Schlitten und der feste Vorderteil der Desert Eagle |
| [Maschinenpistolen](abnahme/mp.jpg) | P90 mit zwei Öffnungen und Magazin auf dem Gehäuse, tiefer Unterbau der Vector, Vordergriff der MP5K |
| [Sturmgewehre](abnahme/gewehre.jpg) | Teleskopschaft der M4A1, Festschaft der M16A4, gewölbter AK-Deckel und unterschiedliche Tragebügel |
| [Schrotflinten](abnahme/flinten.jpg) | Gefaltete SPAS-12-Stütze, AA-12-Trommel, getrennte Röhren der M1014 und offener Hebel der 1887 |
| [Leichte Maschinengewehre](abnahme/mg.jpg) | Trommel, Gurtkasten, Deckel und die nach hinten versetzte Magazinposition der AUG HBAR |
| [Präzisionsgewehre](abnahme/praezision.jpg) | Offener Schaft der Intervention, durchgehendes Barrett-Gehäuse, Holzrahmen der WA2000 und Schaftlinie der M21 |

[Ansicht vor der Modellrunde](https://github.com/werislav1996/spasswebsite/blob/de30eac53bc692be256e67ef4987f66c99ac33f8/ted-zombies/abnahme/vergleich.jpg) · [Nachladen in drei Phasen](abnahme/ladephasen.jpg) · [Übersicht aller 48 Modelle](abnahme/vergleich.jpg) · [Messdaten der Spielwerte](abnahme/balance.csv)

Die fünf Reihen der Nachladeansicht zeigen P90, M4A1, AK-47, MG4 und Winchester bei 23, 45 und 79 Prozent der durch `reloadPhase` geformten Bewegung. Die Ansichten sind Momentaufnahmen. Es gab keinen millimetergenauen Abgleich mit kalibrierten Produktfotos und keinen verblindeten Erkennungstest.

### Erste Arsenalrunde im Rückblick

Beim ersten Umbau ab `eae0a05` wuchs das Arsenal von 30 auf 48 Waffen. Die Namen und IDs 0–29 blieben erhalten. Zwölf Wandwaffen übernahmen die Rolle passender Klassiker, die 18 zusätzlichen Modelle erhielten die IDs 30–47 in der Filmkiste. Zusammen ergeben sich acht Familien und 192 Varianten.

## Einstieg und Bedienung

Im Hauptmenü **Waffenlexikon** öffnen, zwischen Klassikern und Ted-Spezial wechseln, ein Modell auswählen und mit Maus oder Finger drehen. Bei fokussierter Vorschau drehen auch die Pfeiltasten. Die vier Stufenschalter ändern Modell, Werte, Effekt und Preis. Alle Modelle sind von Anfang an einsehbar. Da das Spiel keine Erwerbssperren hat, zeigt der Status, ob die Waffe in diesem Browser bereits aufgenommen wurde. Der Colt ist die Startwaffe.

Im Spiel zielt man mit der rechten Maustaste oder C und feuert mit Linksklick oder Leertaste. Für Halbautomaten einzeln drücken. R lädt nach, Q oder 1 und 2 wechseln den Platz, I zeigt die Waffe und E kauft oder bestätigt. Auf dem Touchscreen stehen die entsprechenden Tasten einschliesslich Auge und Zielschalter bereit. Die aufgenommene Waffe belegt zuerst den freien Platz. Sind beide belegt, müssen zwei Eingaben den Tausch bestätigen. Ein Platzwechsel hebt die Bestätigung auf.

## Wandwaffen mit erhaltenen IDs

| ID | Name im Rex | Modell | Ort | Kauf / Munition in P | Rolle |
|---:|---|---|---|---:|---|
| 18 | Colt | M1911 | Kasse | 0 / 0 | Reserve regeneriert, verstärkter letzter Schuss |
| 19 | Kurzlauf | SPAS-12 | Buffet | 450 / 225 | Fächer und kurzer Stopp |
| 20 | Loge | Desert Eagle | Buffet | 650 / 325 | Einzelaktion, ab Polarlicht automatisch |
| 21 | Express | MP5K | Perron | 450 / 225 | Steigender Takt |
| 22 | Transit | UMP45 | Perron | 900 / 450 | Schusspaar mit Lichtbogen |
| 23 | Werk 1 | M4A1 | Werkstatt | 1’100 / 550 | Präzision durch Trefferfolgen |
| 24 | Sprint | Vector | Werkstatt | 1’250 / 625 | Bewegungsbonus beim Feuern |
| 25 | Takt 3 | M16A4 | Maschinenraum | 1’100 / 550 | Dreierfolge mit Druckimpuls |
| 26 | Guss | RPD | Maschinenraum | 1’450 / 725 | Glut bei Dauerfeuer |
| 27 | Parkett | M1014 | Kinosaal | 1’500 / 750 | Zweiter Fächer schiebt zurück |
| 28 | Fokus | FAL | Vorführung | 1’800 / 900 | Munition durch Kopftreffer |
| 29 | Gipfel | M240 | Bergstation | 2’200 / 1’100 | Nachführen aus der Reserve bei Abschuss |

Die Kreidesilhouette und das HUD entstehen aus der Geometrie. Die Leiste beleuchtet die Wand. Der Hinweis unterscheidet Kauf, Besitz, Magazin und Reserve, Nachkauf, vollen Vorrat und fehlende Punkte. Die Kasse füllt die aktive Waffe für 450 P auf, den Colt gratis. Die Standorte in [grundriss.js](grundriss.js) unter `placement`, die 19 Durchgänge, Türen und Strombedingungen blieben unverändert.

## Die Filmkiste

**Bisherige IDs 0–13** bleiben REX 1917, Popcorn-Popper, Ticketknipser, Filmspuler, Frostlicht, Bassbox, Minzmond, Projektor 13, Pfotenblitz, Schattenkuss, Neonfalter, Blitzbillett, Nordstern und Donnerglocke. Die Modelle tragen unter anderem Popcornbecher, perforierte Billette, Filmrollen, Kristalle, Schalltrichter und Sterne. **IDs 14–17** bleiben Teds Katzenstrahl, Dianas Mittelfinger, Martins Burgerkanone und Laras Geisterprojektor. Verwandlung, Druckwelle, zeitversetzter Köder und eigenständig kämpfende Geister bleiben erhalten.

| Neue ID | Modell | Besonderheit bis Premiere |
|---:|---|---|
| 30 | USP .45 | Präzisionsprämie und Reserve bei Kopf-Abschüssen |
| 31 | M9 | Verstärkter Auftakt nach einer Pause, durch zwei Gäste |
| 32 | Glock 18 | Kurze Trefferfolge löst Kältefeld aus |
| 33 | P90 | Periodischer Durchschlag bis zu vier Gäste |
| 34 | Mini-Uzi | Verstärktes Magazinende und Schlussimpuls |
| 35 | SCAR-H | Bossbonus und zusätzlicher Durchschlag |
| 36 | ACR | Beruhigt nach Treffern, später Lichtbogen |
| 37 | FAMAS | Verstärkter dritter Schuss mit Kältestoss |
| 38 | AK-47 | Stromsprünge nach bestätigten Treffern |
| 39 | TAR-21 | Laufbonus auf Schaden und Verlangsamung |
| 40 | AA-12 | Automatische Fächer mit wiederkehrender Druckwelle |
| 41 | Winchester 1887 | Nahschaden und zweireihiges Finale |
| 42 | AUG HBAR | Nachführen bei Kopf-Abschuss und Kälte |
| 43 | MG4 | Lang anhaltende Serien mit Kälteimpulsen |
| 44 | Intervention | Langsamer Repetierer, bis zu sechs Gäste in Reihe |
| 45 | Barrett M82 | Schwerer Halbautomat mit Druckwelle |
| 46 | WA2000 | Bremst direkt getroffene Gäste und später die Gruppe |
| 47 | M21 | Rasche Einzelschüsse und verzögertes Kopfecho |

Eine Ziehung kostet 950 P. Metallbeschläge, Filmspulen, Pfote, warmer Innenraum, Deckel, Modellwechsel und Schlussakkord begleiten drei Sekunden Wartezeit. Zehn Sekunden bleiben für die Entnahme. Das Angebot enthält weder einen belegten Platz noch das unmittelbar vorige Modell. Die Animation läuft durch den zulässigen Vorrat und verbraucht keine weiteren Zufallswerte der Simulation.

Die erste Ziehung hat unverändert 16 % Chance auf eine der vier Wunderwaffen. Ohne Ausschlüsse entfallen damit je 4 % auf die vier seltenen und je 2,625 % auf die übrigen 32 Modelle. Bisher waren es je 6 % für 14 gewöhnliche Modelle. Innerhalb der gewählten Gruppe teilen sich die zulässigen Modelle die Chance gleichmässig. Fünf gewöhnliche Angebote erzwingen beim nächsten Mal eine Wunderwaffe. Daraus folgen langfristig 0,16 / (1 − 0,84⁶) ≈ **24,66 %** seltene Angebote. Die feste Testfolge ergab **12’333 von 50’000** und 7’689 Ortswechsel bei offenen Räumen. Nach fünf bis acht Ziehungen wechselt die Kiste beim Schliessen, sofern Werkstatt, Maschinenraum oder Dachkino als anderer geöffneter Standort zur Verfügung stehen. Abgelaufene Angebote kosten keinen weiteren Betrag.

## Darstellung, Zeit und Ton

Die Form orientiert sich an den realen Modellen. Bildaufbau und Bewegungsrhythmus greifen das schnelle Spielgefühl von Ego-Shootern um 2009 auf. Die Entwürfe für das Rex sind eigene, vereinfachte 3D-Requisiten. Die [29 Entwürfe von Last Boarding](../last-boarding/WAFFEN.md) dienten zum Vergleich. Die Technik für Konturen mit Aussparungen und getrennt zusammengefasste bewegliche Teile stammt aus der [Flughafenwerkstatt](../last-boarding/foundry.js). Rex verwendet eigene Profile, Haltepunkte und Oberflächen. Es lädt weder eine zweite Spielinstanz noch fremde Spieldaten.

* `R.casting` fasst die festen Flächen jeder Bewegungsgruppe in einer indizierten Geometrie zusammen. Farbe, Glanz und Holzmaserung werden am Modell gespeichert. Griff, Gehäuse, Stütze, Visier und Magazin folgen den Konturen und Haltepunkten aus `drawings`. Der obere Deckel von RPD, M240 und MG4 hebt sich beim Nachladen. Verschluss, Hebel und Vorderschaft haben separate Bewegungsgruppen.
* Die Handkamera hat im Anschlag dieselbe Blickachse wie die Weltkamera. Beim Tragen erhält sie einen eigenen Bildwinkel. Die Projektion der Mündung wird für die Schusseffekte umgerechnet. Beim Zielen blendet `view.sighted` das HUD-Fadenkreuz aus. Eine Tiefenmaske hält beim Blick durch ein Zielfernrohr das Sichtfeld frei. Klone für das Lexikon, die Kiste und die Presse starten ohne diese Maske in Ruheposition.
* Die Modelltests prüfen unter anderem geschlossene Flächen und Durchbrüche per Strahltest. Die Browserprüfung zählt Geometriepunkte und prüft Gehäuse sowie Magazin, weil zusammengefasste Flächen die Zahl einzelner Zeichenobjekte verringern. `arsenal.poses.py` prüft den projizierten Visiermittelpunkt in 1’280 × 720, 390 × 844 und 844 × 390. Bei allen 90 ruhenden Positionen in Chrome blieb die Abweichung unter zwei CSS-Pixeln.

* Stahl, Brünierung, Holz, Gummi, lackierte Gehäuse, Glas und Leuchtteile verwenden unterschiedliche Materialien. Im separaten Handbild beleuchten Hauptlicht, Himmelslicht und kühles Kantenlicht die Waffen. Magazin, Schlitten, Vorderschaft, Stütze und optische Teile haben je nach Bauform eigene Positionen.
* Ausrüsten, Platzwechsel, Aufnehmen, Entnahme aus der Kiste und Rückgabe bewegen das Modell unterschiedlich. Atem, Schritt, Sprint, Zielen und Rückstoss folgen den Spielzuständen. Der linke Handschuh folgt dem Magazin, dem oberen P90-Fach, den Ladebewegungen der Flinten oder dem Verschluss. Leere Pistolen bleiben offen. Bei einer Unterbrechung durch Wechsel klingt die Bewegung am nächsten Griff aus.
* Bei Wechselmagazinen liegen die fünf Ladeimpulse bei 6, 22, 64, 75 und 91 % der durch `reloadPhase` geformten Zeit. Für Röhrenmagazine gilt seit dem 20. Dezember der unten beschriebene Ablauf. Ausschliesslich `Match.tick` überträgt beim regulären Abschluss die fehlende Munition aus der Reserve. Auch bei sichtbar einzeln geladenen Patronen bleibt das ein gemeinsamer Spielvorgang. Nachkauf und Vorratsfund füllen separat auf. Ein Abbruch überträgt keine Teilmenge.
* Die Presse kostet 4’000, 7’500 und 12’000 P. Sie hält das ursprüngliche Platzobjekt für 2,65 s besetzt. Der andere Platz bleibt spielbar. Serie zeigt die Grundmaterialien, Goldkopie eingravierte Inventarzeichen, Polarlicht farblich gemischte Laufmuster und Premiere pulsierende Einlagen. Die Einstellung für ruhige Kamera reduziert Bewegung und stoppt diese Lichtläufe.
* Web Audio erzeugt Impuls, Rauschanteil, Ausklang, mechanische Geräusche, Leeranschlag und Stufenmotive. Die einzelnen Profile verwenden eigene Tonhöhen und Zeitverläufe. Der Effektkanal mischt über die Türschwellen unterschiedliche Reflexionen für Kinosaal, Werkstatt, Maschinenraum, Buffet, Bergstation und Aussenbereiche. Die vorhandenen Stimmen und Musikdateien bleiben unverändert.
* Der lokale Schlüssel `rex-1957.v1` erhält optional `found` mit den entdeckten IDs. Ein alter Stand ohne Feld startet mit dem Colt. Bestenliste, Optionen und Statistik bleiben lokal. Weder die laufende Runde noch das Inventar werden als Spielstand gespeichert.

## Browser und Bildzeiten

Die Modellrunde lief mit `workbench.js`, `armory.js`, `theater.js` und `main.js` in Version `rex261`. Die drei Browser riefen die statische Seite unter Windows mit getrennten Profilen per HTTP auf. Die Prüfung umfasst 1’280 × 720, zwei Touch-Formate von 390 × 844 und 844 × 390 sowie 960 × 540 unter Last.

| Browser mit Messdaten | Modelle und Stufen | Bedienung und Speicherung | Sichtbare Ausgabe |
|---|---|---|---|
| [Chrome 159.0.8154.108](abnahme/browser.json) | 192/192 bestanden | Bestanden | 24/24 Bildprüfungen bestanden |
| [Firefox 155.0](abnahme/browser-firefox.json) | 192/192 bestanden | Bestanden | 24/24 Bildprüfungen bestanden |
| [WebKit 26.6](abnahme/browser-webkit.json) | 192/192 bestanden | Bestanden | 24/24 Bildprüfungen bestanden |

**Modelle und Bedienung.** Alle 192 Varianten lieferten sichtbare Geometrie, endliche Transformationen und vier unterschiedliche Bilder pro Modell. Die 48 Bilder in Serie unterschieden sich auch ohne Beschriftung. Im Sichtvergleich bleiben kompakte Pistolen sowie verwandte Sturmgewehre in kleinen Umrissen am ähnlichsten. Das ist kein Erkennungstest mit Versuchspersonen.

Die Läufe prüften Wandkauf, Kiste mit Tausch, Presse, Nachladeabbruch, Zielen, Touch-Schuss, Pause, Fortsetzung, gespeicherte Entdeckungen und eine ältere Bestenliste. Die HTTP-Läufe meldeten keine Konsolen-, Seiten- oder Ladefehler. Die fünf zusätzlichen Aufnahmen mit der normalen Spielschleife umfassen das Lexikon in beiden Formaten und einen Schuss im Querformat, nach dem Wechsel ins Hochformat und nach dem Zurückdrehen. Vor jedem Bild wartet der Test auf die neue Fenstergrösse und mehrere Browserbilder.

### WebKit unter Windows

**Ausgangslage vor der ersten WebKit-Korrektur.** Bei 11 von 24 Aufnahmen fehlte die 3D-Ebene oder der Kontrast war zu gering. Eine unabhängige Kontrollseite zeigte den gleichen Ausfall bei einer Änderung der WebGL-Puffergrösse. Der ausgelesene Pixel war rot, die Aufnahme zeigte den blauen Hintergrund. Blieb die Puffergrösse konstant, funktionierte der Wechsel. Ein erhaltener Zeichenpuffer allein half nicht.

**Korrektur im Spiel.** `R.createDisplay` trennt unter Windows-WebKit die WebGL-Zeichenfläche von der sichtbaren Ausgabe. Die bestehende Three.js-Szene bleibt aktiv. `present()` überträgt das fertige Bild einmal nach Welt und Händen oder nach einer Änderung der Lexikonansicht. Der Modus `copy` ersetzt auch transparente Bereiche, damit beim Drehen keine Reste der vorigen Silhouette stehen bleiben. Die sichtbare Zeichenfläche behält ihre Touch-, Maus- und Tastaturereignisse. Chrome und Firefox zeichnen weiterhin direkt. Das Lexikon vergleicht ganzzahlige Puffergrössen, damit ein gebrochener Pixelfaktor keine laufenden Grössenänderungen auslöst.

**Bildprüfung.** Alle 24 WebKit-Aufnahmen einschliesslich der elf zuvor auffälligen Bilder bestanden dieselbe Kontrastprüfung. Der Grenzwert von 650 Helligkeitswechseln im Bildausschnitt blieb unverändert. Der ergänzende [Farbtest](tests/arsenal.display.py) prüfte in drei Browsern je fünf Bilder mit transparenter und undurchsichtiger Ausgabe. Er wechselt Puffergrösse, Ausrichtung und Farbflächen und liest die sichtbare Aufnahme aus. Alle 30 Bilder lagen innerhalb von zwei RGB-Stufen pro Kanal. Der Test prüft auch, dass Chrome und Firefox weiterhin direkt rendern. Nach einem abgewiesenen Skriptabruf beim parallelen Start lädt der lokale Python-Testserver mit einer Warteschlange für 32 Verbindungen. Diese Einstellung betrifft ausschliesslich die Testumgebung.

Historische WebKit-Aufnahmen aus der ersten Runde · [Lexikon vor der Korrektur](abnahme/webkit-befund.jpg) · [Lexikon nach der Korrektur](abnahme/webkit-lexikon.jpg) · [Nach dem Zurückdrehen](abnahme/webkit-quer.jpg) · [16 Gegner unter Last](abnahme/webkit-last.jpg)

Der zusätzliche Kopiervorgang kostet auf dem betroffenen System Rechenzeit. Die Kurztests isolieren diesen Anteil nicht. Die Korrektur gilt für die Spielausgabe. Der Fehler der unabhängigen WebKit-Kontrollseite kann weiterhin auftreten. Beim direkten Öffnen über `file://` blockierte WebKit ausserdem lokale Bilder wegen der Herkunftsprüfung. Über HTTP wurden sie geladen.

### Kurze Lastszene

| Premiere bei 960 × 540 | Schüsse | Chrome Median / P95 | Firefox Median / P95 | WebKit Median / P95 |
|---|---:|---:|---:|---:|
| MG4 | 32 | 16,7 / 17,1 ms | 31,0 / 34,0 ms | 90,0 / 165,0 ms |
| Neonfalter | 32 | 16,7 / 17,0 ms | 29,0 / 53,0 ms | 50,0 / 61,0 ms |
| Frostlicht | 18 | 16,7 / 17,0 ms | 32,0 / 52,0 ms | 49,0 / 60,0 ms |

In zwei WebKit-Durchgängen schlug die Pausenprüfung fehl. Beim zweiten Lauf war die Runde bereits zu Ende. In der Lastszene konnten Gegner mit Tempo null noch einen zeitgesteuerten Sturmangriff starten. Wie im Dauerlauf setzt die Testszene nun auch die Angriffspause der 16 Gegner über die Messdauer hinaus. Das Verhalten im regulären Spiel blieb unverändert.

Je Modell 42 Bilder mit 16 verstärkten Gegnern vor der Kamera, davon sechs zum Aufwärmen und 36 gemessen. Ein Aufruf simuliert 60 ms Spielzeit in Teilschritten und wartet auf den nächsten Browserframe. Gemessen wird die reale Zeit dieses Ablaufs inklusive Wartezeit. Die Werte sind Momentaufnahmen. WebKit meldet auf dem Windows-PC die Rendererbezeichnung «Apple GPU». Daraus lässt sich keine Apple-Hardware ableiten.

### Vergleich vor und nach der Modellrunde

Drei Durchgänge in Chrome bei 960 × 540 mit Welle 50, 16 stationären Gegnern und Stufe Premiere. Pro Waffe wurde acht Sekunden lang die Feuertaste gehalten. Die Tabelle zeigt für jeden Durchgang das 95. Perzentil des Bildabstands in Millisekunden. Kleinere Werte sind besser. Der Median der drei P95-Werte verringert den Einfluss einzelner langsamer Durchgänge.

| Waffe | Vorher in ms | Nachher in ms | Median vorher → nachher |
|---|---|---|---|
| MG4 | 16,8 · 33,4 · 16,8 | 33,3 · 16,9 · 16,8 | 16,8 → 16,9 |
| Neonfalter | 16,8 · 33,4 · 16,8 | 16,8 · 16,8 · 33,2 | 16,8 → 16,8 |
| Frostlicht | 17,2 · 17,0 · 16,8 | 16,8 · 16,9 · 33,4 | 17,0 → 16,9 |

Die Bildrate mit dem neuen MG4 lag in den drei Abschnitten bei 54,39, 58,75 und 59,50 Bildern pro Sekunde. Der längste Bildabstand beim ersten MG4-Durchgang betrug 133,3 ms. Der Median blieb für alle drei Waffen innerhalb der vorgesehenen Toleranz von zehn Prozent. Die kurzen Durchgänge schwanken sichtbar und belegen keine Mindestbildrate auf anderer Hardware.

Die Messung lässt sich mit `REX_BROWSER=chrome`, `REX_SECONDS=8`, `REX_CYCLES=3` und [arsenal.soak.py](tests/arsenal.soak.py) wiederholen. Diese Kurzkonfiguration schreibt nur auf die Konsole. Der frühere Sechs-Minuten-Bericht bleibt separat erhalten.

### Sechs Minuten Dauerfeuer in Chrome

**Bestanden im früheren Stand `8dccf9f`.** Auf der Radeon 740M liefen bei 960 × 540 insgesamt 21’076 Spielbilder mit 3’017 Schüssen und 56 Nachladevorgängen. Die Spiel- und Audiouhren liefen in jedem Abschnitt weiter. Der WebGL-Kontext blieb erhalten, Pause und Fortsetzung funktionierten anschliessend. Fünf Bildabstände lagen über 50 ms. Der längste betrug 200,2 ms im ersten MG4-Abschnitt. [Alle sechs Messabschnitte](abnahme/dauerlast-chrome.json)

| Durchgang | Premiere | Schüsse | Nachladen | Bilder/s | P95 in ms | Maximum in ms | Max. Effekte |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1 | MG4 | 580 | 5 | 56,24 | 33,2 | 200,2 | 20 |
| 1 | Neonfalter | 589 | 12 | 59,39 | 16,8 | 33,6 | 37 |
| 1 | Frostlicht | 339 | 11 | 58,55 | 16,9 | 50 | 39 |
| 2 | MG4 | 580 | 5 | 59,32 | 16,8 | 66,7 | 19 |
| 2 | Neonfalter | 590 | 12 | 59,85 | 16,8 | 33,5 | 38 |
| 2 | Frostlicht | 339 | 11 | 57,84 | 16,9 | 33,6 | 39 |

Der Test hält die Feuertaste pro Waffe 60 Sekunden auf einer festen Sichtlinie mit 16 verstärkten, stationären Gegnern in Welle 50. Die Spielschleife läuft in Echtzeit. Die Reserve wurde pro Abschnitt einmal bei null aufgefüllt. Magazin und Nachladen folgen der normalen Spiellogik. Die Bildrate ergibt sich aus den tatsächlich gezählten Spielbildern pro Sekunde. P95 bezeichnet den Bildabstand, den 95 % der Messungen einhalten. Die adaptive Renderqualität durfte sich wie im Spiel ändern.

Nach jeweils 1,8 Sekunden ohne Feuer war `world.fx` leer. Ab Ende des ersten Durchgangs meldete Three.js an allen Messpunkten 54 Texturen, 108 Geometrien und 56 Shaderprogramme. Diese Zähler erfassen nur einen Teil des Speichers. Die Messung belegt weder eine bestimmte Temperatur noch die Leistung bei frei laufenden Gegnern oder auf einem Smartphone.

### Android und niedrige Querformate

Der Emulatorbericht und die Android-Bilder stammen aus der vorherigen Arsenalrunde. Der aktuelle Modelltest verwendet Touch-Ansichten der Desktopbrowser.

**Android 15, Chrome 124.0.6367.219, emuliertes Pixel 5.** Im Lexikon mit 393 × 722 und 802 × 289 CSS-Pixeln liessen sich die Desert Eagle und Premiere per Touch auswählen. Mit sichtbarer Browserleiste rutschten die Stufentasten im Querformat unter den sichtbaren Rand. Im Spiel berührte die Feuertaste die Munitionsanzeige. Die Korrektur in `cinema.css` gilt nur im Querformat bis 365 Pixel Höhe. Die Beschreibung scrollt separat. Modell und Stufen bleiben sichtbar. Die Feuertaste sitzt über der Munition. `index.html` lädt die neue CSS-Version `rex259`.

**Wiederholung im früheren Emulatorlauf.** Bei 800 × 288 lagen alle vier Stufen im sichtbaren Bereich. Der Abstand zwischen Feuertaste und Magazin betrug 17,2 CSS-Pixel. Die Prüfung umfasste Start, Zielen, Feuern, vollständiges Nachladen, Wechsel auf 392 × 720, erneutes Feuern, Pause und Fortsetzung. Der Zähler erfasste zwei Schüsse, das Magazin enthielt danach 15 Patronen. Der erste Start hatte das Zeitlimit überschritten. Der Wiederholungslauf mit reduzierter Emulatorauflösung von 720 × 1’560, ruhiger Kamera, stummem Ton und verzögertem Gegnereintritt prüft die Bedienung. Der Emulator war zeitweise stark ausgelastet. Die Messwerte des Desktop-Dauerlaufs sind nicht auf ihn übertragbar.

**Layouttest.** In der Modellrunde prüfte `arsenal.compact.py` bei 800 × 288, 568 × 320, 740 × 340 und 844 × 390 in Chrome, Firefox und WebKit die Erreichbarkeit aller Stufen, die Trennung der Tasten und des Magazins und einen Schuss pro Format. Diese zwölf Prüfungen betreffen die Positionen und Eingaben. Die separate WebKit-Bildprüfung ist oben dokumentiert.

**Nicht geprüft.** Es war kein physisches Smartphone verfügbar. Tests auf iOS, thermische Langzeitmessungen und ein Hörvergleich über verschiedene Lautsprecher stehen aus.

* Android-Emulator im [Spiel hoch](abnahme/android-hoch.png) und [quer](abnahme/android-quer.png)
* Android-Emulator im [Lexikon hoch](abnahme/android-lexikon-hoch.jpg) und [quer](abnahme/android-lexikon-quer.png)

### Bilder der Abnahme

* [Ego](abnahme/ego.jpg) · [Visier](abnahme/visier.jpg) · [Nachladen](abnahme/nachladen.jpg) · [Inspektion](abnahme/inspektion.jpg)
* [Wand](abnahme/wand.jpg) · [Ziehung](abnahme/kiste-lauf.jpg) · [Angebot](abnahme/kiste.jpg) · [Presse](abnahme/presse.jpg)
* [Lexikon](abnahme/lexikon.jpg) · [Ted-Spezial](abnahme/ted-spezial.jpg) · [Serie](abnahme/serie.jpg) · [Goldkopie](abnahme/goldkopie.jpg) · [Polarlicht](abnahme/polarlicht.jpg) · [Premiere](abnahme/premiere.jpg)
* [Hochformat im Spiel](abnahme/handy-hoch.jpg) · [Querformat im Spiel](abnahme/handy-quer.jpg) · [Lexikon hoch](abnahme/lexikon-hoch.jpg) · [Lexikon quer](abnahme/lexikon-quer.jpg) · [Lastszene](abnahme/last.jpg)

## Nachprüfen und Suchanker

Die Befehle gelten ab dem Repository-Stamm in PowerShell. Die Browsertests verwenden Python, Playwright, ein lokales Chrome und die beiden Testbrowser aus `python -m playwright install firefox webkit`. Jeder Lauf startet kurz eine statische Auslieferung auf `127.0.0.1` mit einem freien Port. Das Spiel selbst braucht keinen zusätzlichen Dienst. `REX_URL` kann auf einen vorhandenen Testpfad zeigen.

Chrome aktualisiert die Bilder unter `abnahme/`. Firefox und WebKit legen die Bilder standardmässig vorübergehend ab. Mit `REX_OUT` lässt sich ein separates Bilderverzeichnis wählen. Die Messungen werden pro Browser in JSON gespeichert. Den Dauerlauf einzeln auf einem ansonsten wenig belasteten Rechner ausführen.

```text
node --test tests/ted-zombies.test.cjs ted-zombies/tests/*.test.cjs
node ted-zombies/tests/balance.cjs
$env:REX_BROWSER = 'chrome'
python -B ted-zombies/tests/arsenal.browser.py
python -B ted-zombies/tests/arsenal.poses.py
python -B ted-zombies/tests/arsenal.soak.py
python -B ted-zombies/tests/arsenal.compact.py
python -B ted-zombies/tests/arsenal.display.py
$env:REX_BROWSER = 'firefox'
python -B ted-zombies/tests/arsenal.browser.py
$env:REX_BROWSER = 'webkit'
python -B ted-zombies/tests/arsenal.browser.py
Remove-Item Env:REX_BROWSER
```

Vor dem Umbau bestanden 87 Node-Tests. Mit der ersten Erweiterung waren es 94. Nach der Modellrunde bestehen **97 von 97**. Die bestehenden Tests für die 19 Übergänge, Navigation, Rundensystem, Wiederbelebung, Flucht, Highscores, Musik und Dialoge laufen mit. Die neue Matrix schliesst jede legale Teilmenge der fünf Perks bis zu vier gleichzeitig ein.

| Datei | Sucheinstieg |
|---|---|
| [arsenal.js](arsenal.js) | `register`, `reel`, `gear`, `families`, `capacities`, `starter`, `displayName`, `upgradePrices` ersetzen die positionsabhängige Kopplung von `boxModels`, `wallModels`, `reloadPhase` und `upgradeEffects` |
| [game.js](game.js) | `inventory`, `this.slots`, `describe`, `boxPool`, `draw`, `closeBox`, `change`, `fill`, `fire(assist=false)`, `reelEffect`, `chainEffect`, `this.pack`, `loadBeat` |
| [armory.js](armory.js) | `drawings`, `build`, `switch(name)`, `feed`, `sight`, `aperture` |
| [Geometrie](workbench.js) | `R.casting`, `plate`, `casing`, `seal`, `finish.onBeforeCompile` |
| [Formtests](tests/castings.test.cjs), [Aufnahmen](tests/arsenal.poses.py) | `solid`, `drawGroup`, `reloadSheet`, `max_error` |
| [theater.js](theater.js) | `R.createDisplay`, `present`, `chalkDrawing`, `wallDrawing`, `customTrim`, `filmPress`, `boxMagic`, `propModel`, `finishStage`, `view.sighted`, `view.worldFov`, `view.preview`, `R.collection` |
| [audio.js](audio.js) | `reelAudio`, `voices`, `space`, `blast`, `pressSound`, `offerReady`, `loadBeat` |
| [index.html](index.html), [cinema.css](cinema.css) | `#archive`, `#turn`, `#grade`, `#outline`, `#loadingBar`, `#slotinfo` und Skriptreihenfolge |
| [archive.js](archive.js), [main.js](main.js) | `R.archive`, `populate`, `update`, `render`, `found`, `panel`, `hud`, `events` |
| [Bestehende Tests](../tests/ted-zombies.test.cjs) | `48 different models`, `36 box models`, `All models use the same cadence` und längere Testuhren für die grössere Matrix |
| [Neue Tests](tests/arsenal.test.cjs) | `Stable IDs`, `each legal perk set`, `offer`, `Premiere abilities`, `Foley` |
| [Wellentest](tests/balance.cjs), [Browserprüfung](tests/arsenal.browser.py) | `simulate`, `effectiveDps`, `selectProp`, `rexFrame`, `maxFx`, `capture`, `resize`, `webgl_control` |
| [Sichtbare Bildausgabe](tests/arsenal.display.py) | `paintSample`, `sizes`, `expected` |
| [Kleine Querformate](tests/arsenal.compact.py), [Darstellung](cinema.css) | `sizes`, `gap`, `max-height:365px`, `#touch #fire`, `#archiveGrid` |
| [Testbrowser](tests/rex_browser.py), [Dauerlauf](tests/arsenal.soak.py), [Messung](tests/arsenal.soak.js) | `game_url`, `monitor`, `secondsPerBlock`, `gameFrames`, `restFx` |
| [Spielverzeichnis](../GAME_REFERENCES.md), [Asset-Übersicht](../ASSET_GUIDE.md) | `spiel-ted-zombies`, `Requisitenwerkstatt` |

## Nachprüfung der Angriffe und Fenster vom 19. Dezember 2026

**Call of Teddy: Zombies** · `ted-zombies` · Ausgangsstand `64e2f68` · Spielskripte `rex262`

Diana und Ted legen die Richtung beim Ausholen fest. Seitlich aus der Bahn gehen, bevor sie die Kontaktgrenze von 1,35 m erreichen. Die Untertitel folgen der Blickrichtung. Am offenen Fenster kann man sichtbare Körperteile treffen oder mit gehaltenem E wieder ein Brett einsetzen.

[Simulation](game.js) · `Match.move` zeichnet auch den Knick an einer Wand auf. `firstContact` prüft die Bewegung beider Figuren im selben Zeitabschnitt und die freie Sicht beim Eintritt in den Radius. Der Anlauf dauert höchstens 0,56 s bei 7 m/s. `attackPose` und `houndPosture` steuern die [Darstellung](theater.js) und die Höhe der Kopfzone. Die [Schrittgeräusche](audio.js) folgen den Fussaufsätzen nach 0,93, 2,28 und 3,63 m. Ted beendet nach dem Biss seinen Sprung am Ort des Kontakts. Nur ein reguläres Aufsetzen löst `land` aus.

### M1–M3, M8, P2–P4 und T8 · Bestanden im beschriebenen Testumfang

| Messung im Modell | 30 Hz | 60 Hz | 90 Hz | 120 Hz | 144 Hz | 240 Hz |
|---|---:|---:|---:|---:|---:|---:|
| Diana aus 5,22 m, HP vorher | 100 | 100 | 75 | 75 | 75 | 75 |
| Diana aus 5,22 m, HP jetzt | 75 | 75 | 75 | 75 | 75 | 75 |
| Ted aus 3,30 m, grösster Höhenabfall in m | 0,044 | 0,044 | 0,029 | 0,022 | 0,018 | 0,011 |

Die [Modelltests](../tests/ted-zombies.test.cjs) verwenden die Teilschritte aus `main.js`. Alle 61 Abstände von 4,90 bis 5,50 m ergaben pro Abstand dasselbe Resultat. Bei 5,22 m blieben beim Seitwärtsschritt ab 1,322 s jeweils 100 HP und ab 1,323 s jeweils 75 HP. Der Test setzt den Beginn der Seitwärtsbewegung auf eine feste Simulationszeit. Aus 6 m lief Diana 3,92 m mit 9,1223 Radiant Gangphase. Ted landete je Versuch einmal. Mit vorgegebener Ausrüstung und automatischem Zielen gelangen die Runden 1, 5, 10 und die Flucht ab Runde 15.

Die [Fenstertests](tests/entry.test.cjs) prüfen alle 26 Eingänge an allen drei Kistenpositionen. `entryPose` und `windowContact` nutzen die Rahmenmasse aus [grundriss.js](grundriss.js). Trefferzonen nähern die Körperformen an. Bei Fenster-ID 1 aus 6 m Entfernung zeigten die Browser in 50-ms-Stichproben erste Pixel nach 250 ms, einen Treffer bei −0,16 rad nach 350 ms und einen horizontalen Treffer nach 550 ms.

| Aufnahmen in Chrome | Vorher | Kontakt oder Rahmen | Danach |
|---|---|---|---|
| Diana | [Anlauf](abnahme/angriff/sprint-before.jpg) | [Treffer](abnahme/angriff/sprint-contact.jpg) | [Erholung](abnahme/angriff/sprint-after.jpg) |
| Ted | [Ausholen](abnahme/angriff/hound-before.jpg) | [Standbild am Scheitel](abnahme/angriff/hound-contact.jpg) | [Landung](abnahme/angriff/hound-after.jpg) |
| Kasse | [0 ms](abnahme/angriff/entry-0.jpg) | [550 ms](abnahme/angriff/entry-550.jpg) | [1’100 ms](abnahme/angriff/entry-1100.jpg) |

### A5, A8, T1 und T2 · Browserprüfung

Die [Angriffsszene](tests/attack.browser.py) lief mit kontrollierter Spieluhr unter Windows in Chrome 159, Firefox 155 und WebKit 26.6. Geprüft wurden 1’280 × 720 mit Tastatur und 844 × 390 mit Touch-Emulation, Pause im Ausholen, Einfrieren am Scheitel, Untertitel, reduzierte Bewegung und niedrige Qualität. Der gehaltene Stick nutzt in Chrome emulierte Touch-Ereignisse, in Firefox und WebKit synthetische Pointer-Ereignisse. Chrome und Firefox prüften räumliche Audioquellen bei 12 % Effektpegel und Stummschaltung. In diesem Windows-WebKit fehlte Web Audio. Ein Hörvergleich über Kopfhörer und ein Test auf einem physischen Smartphone stehen aus.

**Android 15 im Emulator.** Chrome 124.0.6367.219 stürzte bei der Ersteinrichtung ab. Mit deaktiviertem Vulkan bestand die Angriffsszene bei 814 × 287 CSS-Pixeln und gesteuerter Spieluhr. Aus 5,22 m blieben im Stand 75 HP. Ein über das Chrome DevTools Protocol ausgelöster, 475 ms gehaltener Touch am Stick verschob die Figur um 3,11 m zur Seite und liess ihr 100 HP. Der Lauf verwendete stummen Ton, reduzierte Bewegung und Grafikqualität 0,6.

Auf der ersten Android-Aufnahme nach dem Ausweichen fehlte eine Ziffer der Munitionsanzeige. Im frischen Emulatorprofil zeigten fünf zeitversetzte Kontrollen über 12,4 Sekunden jeweils 16/80. Spielmodell, HUD und Bilder aus Android und Chrome stimmten überein. Eine schmale Helligkeitskante im Kinoboden blieb sichtbar.

Erneut ausführen mit den oben beschriebenen Browseroptionen und `python -B ted-zombies/tests/attack.browser.py`. Mit `REX_OUT` bleiben die Bilder erhalten. Der gesamte Node-Lauf bestand mit 118 Tests. Die Balance-CSV mit 1’536 Messungen blieb unverändert. In Chrome bestanden alle 192 Arsenalvarianten und 24 Bildprüfungen.

## Schuss und Treffer vom 20. Dezember 2026

**Stand rex263** · Spielbasis `fe93eb1`, im Auftragsbereich identisch mit `d2b1d580e`. Die oben verlinkten Abnahmebilder und Browserberichte zeigen die früheren Prüfläufe.

* `Match.fire` gibt jedem Schuss eine Seriennummer, Simulationszeit, Waffen-ID, Stufe, Hand und den tatsächlichen Abstand zum nächsten zulässigen Schuss. Die Zeit berücksichtigt den im Teilschritt verbleibenden Rest. `events` in [main.js](main.js) liefert jeden Schuss einmal an Klang und Bühne. Rückmeldungen von Schrot, Durchschlag und späteren Effekten sind davon getrennt.
* `ShotMotion.sample` in [armory.js](armory.js) wertet die Einzelschüsse aus `pendingShots` je Hand aus. Masse und Rückstoss kommen bei den Klassikern aus den Modellzeichnungen. Schulterdruck, Hub, Verschluss und Stützhand haben verschiedene Zeitverläufe. Die Kamera bewegt sich unabhängig vom simulierten Zielstrahl. Bei mehreren Schüssen in einem Bild werden die Bewegungen überlagert. Pro Mündung kann das Bild nur einen gleichzeitig sichtbaren Blitz zeigen.
* Der Blitzkern dauert höchstens 35 ms und höchstens 40 % des Schussabstands. Das erste dargestellte Bild eines neuen Schusses erhält auch nach einem langen Bildabstand einen kurzen Blitz. Rauch, Reflexion und Rückkehr in die Ausgangslage laufen separat aus. Die ruhige Kamera unterdrückt Mündungsblitz, Lichtstoss und Blickbewegung.
* `Match.trace` speichert die Position auf dem tatsächlichen Strahl. Ein Fächer verwendet pro Gast einen getroffenen Strahl und bevorzugt einen Kopftreffer. Die Rückmeldung am Körper verändert weder Kollisionsvolumen noch Angriffszeitpunkte. Das weisse oder rote X für Körper oder Kopf erhält beim Abschuss Doppelstriche. `Theater.contact`, `impact` und `fragment` in [theater.js](theater.js) unterscheiden die Kontakte und begrenzen die Splitter. Flächenschaden ohne direkten Strahl erhält keinen erfundenen Einschlagpunkt.
* `reloadPlan` und `loadMarks` in [game.js](game.js) führen Hand und `loadBeat` auf derselben Uhr. SPAS-12, M1014 und Winchester 1887 zeigen genau so viele Patronen, wie aus der Reserve ins Magazin passen. Die Gutschrift erfolgt weiter gemeinsam am Ende. Bei 14 Patronen mit der M1014 auf Premiere und Kino-Fizz bleiben rund 44,9 ms pro Einsetzbewegung. Bei 30 Bildern/s kann ein einzelner Einsatz nur ein Bild belegen. Unterhalb davon können mehrere Kontakte auf dasselbe Bild fallen.
* `Sound.cue`, `blast`, `space` und `loadSound` in [audio.js](audio.js) verwenden getrennte Zeitmarken für die Schussfolge und das Laden. Die Verschlusszeit stammt aus `ShotMotion.actionAt`. Unter Dauerfeuer werden zuerst Raumrückwürfe und Nebenklänge reduziert. Warnungen und Schritte von hinten haben Vorrang.

### Wiederholen

Zusätzlich zu den oben aufgeführten Befehlen ab dem Repository-Stamm mit einem eigenen `REX_OUT` pro Lauf ausführen. Die neuen Prüfungen schreiben keine Messungen ins Spielverzeichnis, wenn `REX_OUT` gesetzt ist. Bei `arsenal.browser.py` und `balance.cjs` weiterhin die Berichte unter `abnahme/` beachten.

```text
python -B ted-zombies/tests/shots.browser.py
python -B ted-zombies/tests/reload.browser.py
python -B ted-zombies/tests/impacts.browser.py
```

[Schussfolge](tests/shots.browser.py) prüft die Zuordnung aller 192 Varianten, Mehrfachschritte und den zweiten Griff der Doppelwaffe. In der späten Testwelle stehen 16 Ziele. Die fünf Prüfwaffen durchlaufen Stufenwechsel, Schiessen bei 30, 60 und 120 simulierten Bildern/s, Pause, Platzwechsel und Neustart. Der Test prüft Modellzustände und zeichnet ausgewählte Bilder. Die [Ladeprüfung](tests/reload.browser.py) tastet die tatsächlichen Hand- und Magazingruppen ab. Die [Trefferprüfung](tests/impacts.browser.py) vergleicht die 3D-Ausgabe mit und ohne lokale Rückmeldung. Touch-Eingaben sind in Chrome emuliert, die anderen beiden Browser verwenden synthetische Pointer-Ereignisse. Die Prüfungen ersetzen weder ein physisches Mobilgerät noch einen menschlichen Hörvergleich.
