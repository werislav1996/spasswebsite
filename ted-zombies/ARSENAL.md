# Call of Teddy: Zombies · Das Arsenal des Bergkinos Rex

18. Dezember 2026 · Ausgangsstand `eae0a05` · Branch `codex/ted-zombies-arsenal-overhaul`

**30 bisherige Waffen, 48 nach dem Umbau.** Alle Namen und IDs 0–29 bleiben erhalten. Zwölf bestehende Wandwaffen übernehmen die Rolle passender Klassiker. Die 18 neuen Modelle belegen die IDs 30–47 in der Filmkiste. Die 18 bisherigen Kinowaffen bleiben eigenständig. Zusammen ergeben sich acht Familien und 192 Varianten.

[Vergleich aller 48 Modelle](abnahme/vergleich.jpg) · [Balancing und Messmethode](BALANCE.md) · [Rohdaten](abnahme/balance.csv) · [Browsermessung](abnahme/browser.json)

![Alle 48 Requisiten mit ID und Modellname](abnahme/vergleich.jpg)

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

Die visuelle Orientierung ist das Gewicht und die schnelle Reaktion klassischer Ego-Shooter von 2009. Alle Modelle sind eigene stilisierte Spielrequisiten. In [Last Boarding](../last-boarding/view.js) gibt es bereits 15 andere Entwürfe. `createParts`, `design` und `rig` verwenden einen eigenen Griffursprung, `window.boardingGear`, Zubehör und den Flughafen-Materialaufbau. Rex übernimmt die Techniken für gefaste Gehäuse, erhabene Pfotenprägung, zusammengefasste starre Teile und getrennte Bewegungsgruppen. Die Modelle selbst wurden für Rex konstruiert. Es gibt keine gemeinsame Laufzeit, importierten Flughafenwerte, kopierten Fremdassets oder Änderungen an anderen Spielen.

* Stahl, Brünierung, Holz, Gummi, lackierte Gehäuse, Glas und Leuchtteile verwenden unterschiedliche Materialien. Im separaten Handbild beleuchten Hauptlicht, Himmelslicht und kühles Kantenlicht die Waffen. Magazin, Schlitten, Vorderschaft, Stütze und optische Teile haben je nach Bauform eigene Positionen.
* Ausrüsten, Platzwechsel, Aufnehmen, Entnahme aus der Kiste und Rückgabe bewegen das Modell unterschiedlich. Atem, Schritt, Sprint, Zielen und Rückstoss folgen den Spielzuständen. Der linke Handschuh folgt dem Magazin, dem oberen P90-Fach, den Ladebewegungen der Flinten oder dem Verschluss. Leere Pistolen bleiben offen. Bei einer Unterbrechung durch Wechsel klingt die Bewegung am nächsten Griff aus.
* Die fünf Ladeimpulse liegen bei 6, 22, 64, 75 und 91 % der durch `reloadPhase` geformten Zeit. Ausschliesslich `Match.tick` überträgt beim regulären Abschluss die fehlende Munition aus der Reserve. Auch bei sichtbar einzeln geladenen Patronen bleibt das ein gemeinsamer Spielvorgang. Nachkauf und Vorratsfund füllen separat auf. Ein Abbruch überträgt keine Teilmenge.
* Die Presse kostet 4’000, 7’500 und 12’000 P. Sie hält das ursprüngliche Platzobjekt für 2,65 s besetzt. Der andere Platz bleibt spielbar. Serie zeigt die Grundmaterialien, Goldkopie eingravierte Inventarzeichen, Polarlicht farblich gemischte Laufmuster und Premiere pulsierende Einlagen. Die Einstellung für ruhige Kamera reduziert Bewegung und stoppt diese Lichtläufe.
* Web Audio erzeugt Impuls, Rauschanteil, Ausklang, mechanische Geräusche, Leeranschlag und Stufenmotive. Die einzelnen Profile verwenden eigene Tonhöhen und Zeitverläufe. Der Effektkanal mischt über die Türschwellen unterschiedliche Reflexionen für Kinosaal, Werkstatt, Maschinenraum, Buffet, Bergstation und Aussenbereiche. Die vorhandenen Stimmen und Musikdateien bleiben unverändert.
* Der lokale Schlüssel `rex-1957.v1` erhält optional `found` mit den entdeckten IDs. Ein alter Stand ohne Feld startet mit dem Colt. Bestenliste, Optionen und Statistik bleiben lokal. Weder die laufende Runde noch das Inventar werden als Spielstand gespeichert.

## Browser und Bildzeiten

Chrome 159.0.8154.108 unter Windows, AMD Radeon 740M über ANGLE/D3D11. Die Testseite lief mit isoliertem Profil. Alle **192** Varianten wurden gerendert, ausgelesen und auf sichtbare Geometrie, endliche Transformationen und unterschiedliche Bilder geprüft. Die 48 Bilder in Serie unterschieden sich auch ohne Beschriftung. Im Sichtvergleich bleiben kompakte Pistolen sowie verwandte Sturmgewehre in kleinen Umrissen am ähnlichsten. Griff, Magazin, Schaft und Optik sind dort wichtige Merkmale. Ein Bildvergleich ist kein Erkennungstest mit Versuchspersonen.

Der Lauf prüfte Wandkauf, Kiste mit Tausch, Presse, Nachladeabbruch, Zielen, Touch-Schuss, Pause, Fortsetzung, gespeicherte Entdeckungen und eine ältere Bestenliste. Keine abgefangenen Konsolen-, Seiten- oder Ladefehler. Der normale Bildlauf wurde zusätzlich nach dem Drehen des Fensters und mit lokal abgefangenen statischen Anfragen unter `/studio/ted-zombies/` geprüft. Die automatisierte Aufnahme wartet beim Formatwechsel auf das Resize-Ereignis. Der erste Versuch hatte das geleerte Zeichenfeld vor dem nächsten Bild erfasst.

| Premiere bei 960 × 540 | Schüsse | Gleichzeitige Einträge in `world.fx`, Maximum | Median | 95. Perzentil |
|---|---:|---:|---:|---:|
| MG4 | 32 | 18 | 17,5 ms | 25,8 ms |
| Neonfalter | 32 | 36 | 16,7 ms | 25,4 ms |
| Frostlicht | 18 | 40 | 16,8 ms | 20,0 ms |

Je Modell 42 Bilder mit 16 verstärkten Gegnern vor der Kamera, davon sechs zum Aufwärmen und 36 gemessen. Ein Aufruf simuliert 60 ms Spielzeit in Teilschritten, dann wartet der Test auf den nächsten Browserframe. Gemessen wird die reale Zeit dieses Ablaufs inklusive Frame-Wartezeit. `world.fx` enthält unter anderem Spuren, Funken und Wellen. Die Werte gelten für diesen kurzen Durchlauf. Ein physisches Smartphone, weitere Browser, lange Wärmelast und eine subjektive Hörprobe an unterschiedlichen Lautsprechern wurden nicht geprüft.

### Bilder der Abnahme

* [Ego](abnahme/ego.jpg) · [Visier](abnahme/visier.jpg) · [Nachladen](abnahme/nachladen.jpg) · [Inspektion](abnahme/inspektion.jpg)
* [Wand](abnahme/wand.jpg) · [Ziehung](abnahme/kiste-lauf.jpg) · [Angebot](abnahme/kiste.jpg) · [Presse](abnahme/presse.jpg)
* [Lexikon](abnahme/lexikon.jpg) · [Ted-Spezial](abnahme/ted-spezial.jpg) · [Serie](abnahme/serie.jpg) · [Goldkopie](abnahme/goldkopie.jpg) · [Polarlicht](abnahme/polarlicht.jpg) · [Premiere](abnahme/premiere.jpg)
* [Hochformat im Spiel](abnahme/handy-hoch.jpg) · [Querformat im Spiel](abnahme/handy-quer.jpg) · [Lexikon hoch](abnahme/lexikon-hoch.jpg) · [Lexikon quer](abnahme/lexikon-quer.jpg) · [Lastszene](abnahme/last.jpg)

## Nachprüfen und Suchanker

Vom Repository-Stamm aus sind die Prüfungen mit Node sowie Python, Playwright und lokalem Chrome wiederholbar. Für Playwright Chromium kann `REX_BROWSER=chromium` gesetzt werden. Der Browserlauf schreibt die Bilder und Messdaten neu.

```text
node --test tests/ted-zombies.test.cjs ted-zombies/tests/*.test.cjs
node ted-zombies/tests/balance.cjs
python ted-zombies/tests/arsenal.browser.py
```

Vor dem Umbau bestanden 87 Node-Tests. Jetzt bestehen **94 von 94**. Die bestehenden Tests für die 19 Übergänge, Navigation, Rundensystem, Wiederbelebung, Flucht, Highscores, Musik und Dialoge laufen mit. Die neue Matrix schliesst jede legale Teilmenge der fünf Perks bis zu vier gleichzeitig ein.

| Datei | Sucheinstieg |
|---|---|
| [arsenal.js](arsenal.js) | `register`, `reel`, `gear`, `families`, `capacities`, `starter`, `displayName`, `upgradePrices` ersetzen die positionsabhängige Kopplung von `boxModels`, `wallModels`, `reloadPhase` und `upgradeEffects` |
| [game.js](game.js) | `inventory`, `this.slots`, `describe`, `boxPool`, `draw`, `closeBox`, `change`, `fill`, `fire(assist=false)`, `reelEffect`, `chainEffect`, `this.pack`, `loadBeat` |
| [armory.js](armory.js) | `patterns`, `build`, `side`, `feed`, `sight` |
| [theater.js](theater.js) | `chalkDrawing`, `wallDrawing`, `customTrim`, `filmPress`, `boxMagic`, `propModel`, `finishStage`, `view.preview`, `R.collection` |
| [audio.js](audio.js) | `reelAudio`, `voices`, `space`, `blast`, `pressSound`, `offerReady`, `loadBeat` |
| [index.html](index.html), [cinema.css](cinema.css) | `#archive`, `#turn`, `#grade`, `#outline`, `#loadingBar`, `#slotinfo` und Skriptreihenfolge |
| [archive.js](archive.js), [main.js](main.js) | `R.archive`, `populate`, `update`, `render`, `found`, `panel`, `hud`, `events` |
| [Bestehende Tests](../tests/ted-zombies.test.cjs) | `48 different models`, `36 box models`, `All models use the same cadence` und längere Testuhren für die grössere Matrix |
| [Neue Tests](tests/arsenal.test.cjs) | `Stable IDs`, `each legal perk set`, `offer`, `Premiere abilities`, `Foley` |
| [Wellentest](tests/balance.cjs), [Browserprüfung](tests/arsenal.browser.py) | `simulate`, `effectiveDps`, `selectProp`, `rexFrame`, `maxFx` |
| [Spielverzeichnis](../GAME_REFERENCES.md), [Asset-Übersicht](../ASSET_GUIDE.md) | `spiel-ted-zombies`, `Requisitenwerkstatt` |
