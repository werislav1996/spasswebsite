# Stahlgewitter · Thun, Industriequartier am See

Tag III, 04.55 Uhr · Auftrag 12 · intern `swiss11`, `n=11`, `case 11`

**[32 Bildpaare vergleichen und drei Spielaufnahmen ansehen](previews/thun-12/index.html)** · [Ufer](previews/thun-12/nachher/01-ufer.jpg) · [Prüfhalle](previews/thun-12/nachher/05-montage.jpg) · [Anlieferung mit beiden Fahrzeugen](previews/thun-12/nachher/23-glasdach.jpg)

| Stand | Nachweis |
| --- | --- |
| Repository | `werislav1996/spasswebsite`, ausschliesslich `fehldruck/` |
| Eigener Worktree | `spasswebsite-thun-12` im lokalen Temp-Verzeichnis, Branch `codex/swissman-level-12-thun` |
| Gemeinsame Basis | PR #23, `901028dd9880d99f5f1c7f98536b7a6de2e298aa` |
| Umbau | `170b2b7dc3e2f1ca972996f3e63cdc9013d01caf` |
| Geprüfter Kartenstand mit Fussquerung | `4477b0a4cb78af75ba034fc17ab34fff19c15d8b` |
| Browser und Profil | `127.0.0.1:8228`, separate Chrome-Kontexte, eigene Stände in `spasswebsite-thun-12-qa/basis` |
| Ursprüngliche Folge auf PR #23 | Schwarzer Himmel → Stahlgewitter → Eidgenosse, intern und hier auch sichtbar 10 → 11 → 12 |

Vor dem Schreiben wurden Änderungen, Branch, HEAD, Worktrees und die Anker in Atlas und Plan kontrolliert. Das verwendete Hauptverzeichnis war bereits verändert. Der eigene Worktree entstand auf der gemeinsamen Referenz. Für die Veröffentlichung wurde der Thuner Umbau separat auf den Stand von PR #30 übertragen. Die übrigen Arbeitsverzeichnisse, Kapitelreihenfolge, sechs Abschnitte, Fahrzeugphysik und Dienstpläne bleiben erhalten.

**Ergebnis.** Beide Aufstiege, beide Hauptrouten und die Verbindung über den Waschplatz führen zum regulären Bericht. Am Glasdach sind die drei Zufahrten frei. Der Nachbau lässt sich von der Requisite oder allein über den Pausenraum und Kulissenbau entdecken. Die Sichtprüfung vergibt den Beleg einmal. Wer beide Sichtbereiche am Rand umgeht, erreicht Bern auch ohne Beleg. Die beiden reproduzierbaren Restbefunde betreffen den Hall am Tunnelknick und die Zielzeile im Panzer. Die gemeinsamen Übergänge mit Adlerauge wurden auf dem Stand von PR #30 nachgeprüft.

## Was sich auf dem Weg geändert hat

### Vom Kai in die Montage

Die alte gerade Verbindung zur Spindreihe schnitt die verglaste Werkloge bei x −115,75 bis −115,125 und z 56,74 bis 56,46. Bei x −43 und z 24 lag die alte Treppenfläche bei y 4,114, während die Spindreihe bereits y 6 hatte. Das sind zwei gemessene Befunde. Ein allgemeines Festklemmen nach Sprüngen oder ein Kameradurchstoss liess sich daraus nicht ableiten.

Der öffentliche Weg verzweigt vor der Loge. Rechts führen eingelassene Gleise am Kohlenkai zur Treppe mit zwei Läufen von je 3 m Höhe und dem Seepodest dazwischen. Links führt der Weg beim Velounterstand über den Rampenfuss und die schräge Lieferzufahrt zur Kleiderausgabe. Oben verbinden sich beide Wege auf der Platte bei y 6. Die maximale Höhendifferenz zwischen zwei knapp 4,9 cm entfernten Prüfpunkten betrug vorwärts und rückwärts 0,0146 m auf der Treppe und 0,0054 m auf der Zufahrt. Der Detailkern der Montage ist in x und z unverschoben. Türfolge, offene Übergänge und die drei Aussentore blieben erhalten.

Die neue Verbindung liess den zweiten Stegposten bei wartendem Spieler zunächst über den Startpunkt umkehren. Nach 3,93 s meldete er Martin. Die unveränderte Prüfung auf PR #23 bestand. Der zusätzliche örtliche Wegpunkt `Kaieinfahrt` bei −111 / 63 / 0 führt den Posten um das Zaunende. Nach 12 s bleiben 100 HP, keine Entdeckung und kein Alarm. Während des Einbaus verursachte ein fehlender Höhenwert ungültige Wegkosten und Speicherabbrüche in Zwischenläufen. Der Wert ist gesetzt. `thun-ufer.mjs` prüft vor der Bewegung alle Koordinaten und Wegkosten.

Der Blick vom Wasser verbindet den dunklen See, die fest verankerte Bergkante, das vertäute Boot, die einzelne Lampe und die Kranbahn mit dem Backsteinschlot. Die Bewegung der Laufkatze und des Boots nutzt die bestehende Szenenzeit. Für den am Anfang nur erzählten Bildwagen zeigen Spuren die Abfahrt. Es gibt keine zweite Verfolgung. In der Montage bleiben Lampenkästen, Kettenspuren und die Markierung PZ · 17 über der Prüfspur. Die Kranbahn steht auf vier Stützen. Neben dem Hauptweg führen Umkleide und Werkzeug zur offenen Baugruppe, der Personalgang erhält ein Fenster.

### Mit dem PZ 17 über das Werk

Die hoch liegenden Strassen haben einen Geländeunterbau und seitliche Schotterschultern. Die Messfelder gehen in eine befahrbare Schleife mit Prüfinsel über. Die sichtbaren Kiesflächen und der lokale Kettenton lesen dieselben Rechtecke. In der langsamen Kontrollfahrt blieben über den Belagwechsel 3,216 m/s, 630 Fahrzeug-HP und null Schüsse erhalten. Beim Halt liess sich der Turm zum Hallentor zurückdrehen. Das Rohr und der 30-m-Strahl waren frei. Der Tonpegel der einen Quelle `thunKies` stieg von 0 auf 0,051456. Wasser, Kette, Förderband, Ventil, Wind und Tropfen verwenden bestehende Tonquellen. Es gibt keine zusätzliche Regenkulisse unter Glas. Die Tests prüfen die Quellensteuerung, eine subjektive Hörprobe steht aus.

- **Werkring.** Die Schilder bleiben bei x 138, 320 und 973. Abgenutzte Pfeile ergänzen sie. Über dem ebenerdigen Rangiergleis liegt eine Rohrbrücke. Das obere Gleis folgt dem aufgeschütteten Bahndamm. Die Strasse bleibt bei y 6. Seitliche Widerlager, Decken und getrennte Leuchten schliessen den Knick zwischen den 22 und 24 m breiten Röhren.
- **Ostring.** Containerstapel, offene Ladebrücke und ein geräumtes Feld ersetzen die Wiederholung. Der Rand an der Brückenkurve ist erweitert. Der gefasste Graben mit Auslass erklärt die Kurve. Der Gegenpanzer bleibt auf dieser Route in Bereitschaft bei 0 m. Die örtliche Liftreserve kann unabhängig davon am Ostring angefordert werden.
- **Waschplatz.** Pumpenbau, Lanze, flache Rinnen und Abtropffläche kennzeichnen den Abzweig. Auf dem Weg zum Innenhof wechselt Abschnitt 3 regulär zu 4, ohne Besuch des Werkrings. Die beiden Äste liessen sich auch rückwärts fahren. F kehrt nach einer Wende zur Messstrecke zurück. Eine künstlich zugestellte Waschplatzausfahrt wurde nicht erzwungen.
- **Westtor.** Die Abdeckung und das Blinklicht folgen ausschliesslich dem lokalen `swiss11/R3`. Der blockierte Lift wartete im 120-Hz-Versuch 4,68 s. Der Hub dauerte 4,225 s, das Licht war darin für 2,167 s sichtbar. Nach Freigabe folgte eine Abfahrt über 48,6 m. Die bestehende Plattform bleibt oben.

### Unter Glas und zu Fuss nach Bern

Die alte gleichmässige Gerüstreihe und ihre Dachfelder sind durch ein gestaffeltes Glasdach mit freien Öffnungen ersetzt. Auf der Werkallee sieht man zuerst die Dachkante, von der Liefergasse die Stirnseite. Die Nebenstrasse bleibt dem Geleit zugänglich. Beim seitlichen Einfahren berührte eine Kette zunächst die neue Ladeinsel. Die beiden Auflagen sitzen nun bei x 1199 und 1200,04, z 1,4. Damit liegen sie 2,70 m weiter östlich als die alten Fundversätze. Knoten und Parkpositionen der Fahrzeuge blieben erhalten.

Ein späterer Durchgang über die Werkallee nur mit dem übernommenen R3 und ohne Panzerschuss blieb zu Fuss an der Fahrzeugecke bei x 1195,64 und z −2 hängen. Die gleiche Kombination erreichte auf PR #23 den Bericht. An der Stelle gab es keinen statischen Baukörper. Der neue Fussweg führt über `Fussquerung` und `Inselgang` bei z −4,6 vor der Parkfläche vorbei. Am `Inselende` trifft er wieder auf die ursprüngliche Achse zur Requisitentür. Die Wiederholung erreichte nach 239,17 s den Bericht. Das Geleit behielt seine Abstellpositionen. In Lauf E blockierte die eigene Wanne nach dem Umparken zunächst den Weg für den Testspieler. Beim ersten Halt mit z 9,28 ragte die Wanne noch in die Diagonale zur Requisite. Der Testfahrer setzt deshalb so weit zurück, dass auch der Bug den Gang freigibt, und geht anschliessend an der linken Kette entlang.

Die Nummer und die Stützrahmen der Sperrholzrückseite sind schon vom Fahrzeug aus zu erkennen. Die gemalte Steinfront, der Bogen, die Stufe und die Wandfuge führen zur bestehenden Berner Bühnenform. Weitere Details liegen im Pausenraum, Malersaal und Fundus. Die Paletten stehen auf der seitlichen Ladebucht. Das Tor bewegt sich oberhalb der ebenen Fussverbindung. Die letzte Gasse führt um die Hallenecke nach Bern.

Das reguläre Ereignis prüft Höhe, Nähe und freie Sicht. Bei Requisite zuerst und beim Einstieg über den Pausenraum kamen je ein Kameraton und einmal «Original und Nachbau gesichert». Durch die geschlossene Wand blieb der Beleg aus. Ein ab einer gültigen Abzweigung fortgesetzter Weg entlang der Seitenwand durch Malersaal und Fundus endete mit `done=true`, `evidence=false` und Bericht. Das Ausfalltor erhielt keine zusätzliche Sperre.

## Versorgung und Waffen

Vor dem Umbau wurden für alle Schwierigkeitsgrade `id`, `art`, `rang` und `menge(s,f)` gespeichert und anschliessend vollständig verglichen. Jede ID hat die Form `swiss11/<Raum>/<hp|armor|ammo>`. Die Zahlen sind die angebotenen Einheiten vor Verbrauch und persönlichen Kapazitätsgrenzen. Ein Strich bedeutet, dass der jeweilige Rang entfällt.

| Rang | Gesundheit, Easy / Normal / Hard | Schutz, Easy / Normal / Hard | Munition, Easy / Normal / Hard |
| --- | --- | --- | --- |
| 0 Personalgang | set 50 / 40 / 30 | ersatz 24 / 20 / 15 | mittel 90 / 60 / 45 |
| 0 Kulissenbau | koffer 80 / 70 / 50 | weste 30 / 30 / 30 | gross 200 / 150 / 100 |
| 0 Montage | koffer 80 / 70 / 50 | weste 30 / 30 / 30 | gross 200 / 150 / 100 |
| 1 | Umkleide · verband 25 / 20 / 15 | Umkleide · platte 12 / 10 / 8 | Werkzeug · klein 45 / 30 / 23 |
| 2 | Pausenraum · verband 25 / 20 / 15 | Requisite · platte 12 / 10 / 8 | Pausenraum · klein 45 / 30 / 23 |
| 3 | Requisite · set 50 / 40 / 30 | Glasdach · ersatz 24 / 20 / 15 | Glasdach · mittel 90 / 60 / 45 |
| 4 | Portierloge · station 100 / 100 / – | Fundus · weste 30 / 30 / – | Malersaal · mittel 90 / 60 / – |
| 5 | Reifentreppe · verband 25 / – / – | Prüfstand · platte 12 / – / – | Reifentreppe · klein 45 / – / – |
| **24 / 21 / 18 Funde** | **435 / 360 / 190** | **174 / 150 / 106** | **805 / 540 / 336** |

Der unveränderte Start im isolierten Standardprofil trägt `pistol`, `mp5`, `sg550`. Die beiden zusätzlichen Waffen verwenden `makeGun`, `initialAmmo` und die bestehenden Slotregeln.

| Ort und Schlüssel | Modell und Ladung | Auflage und Handhabung |
| --- | --- | --- |
| [Werkzeug](previews/thun-12/nachher/26-schlussstrich.jpg) · `swiss11/Werkzeug/waffe` | `double` · Schlussstrich, 2 Patronen | x 15,2 / z 43,08 / y 6,49. Passt auf Platzindex 1 oder 2. Beim Versuch vom Seitenplatz wählt der reguläre Austausch einen gültigen Hauptplatz. |
| [Fundus](previews/thun-12/nachher/27-mini-uzi.jpg) · `swiss11/Fundus/waffe` | `uzi` · Mini-Uzi, 32 Patronen | x 1293,7 / z 44,37 / y 6,73. Passt auf Platzindex 0, 1 oder 2. |

Die Unterkante beider Modelle liegt auf dem 4,6 cm hohen Koffereinsatz, der Griffpunkt 10,6 cm über der Auflage. Die Rückwand sperrt den Zugriff. Volle Plätze erlauben einen regulären Tausch. Der Spieler kann zurücktauschen oder die im Fach verbliebene Waffe später wiederfinden. Die neue Handwaffe bringt keine Reservemunition mit. Der bisherige Profilstart gab festen Waffen ausserhalb Zürichs zusätzlich Sondermunition. Die auf `swiss11` begrenzte Ausnahme in `fresh` hält Neustart, Einzelstart und Altstand gleich. Handmunition, Schuss mit der Bordkanone, Nachladen und Ausstieg wurden getrennt geprüft.

## Besetzung, Fortsetzen und Abschluss

Die 34 regulären Posten bleiben in Gruppen von 6, 6, 6, 6, 5 und 5. Die drei lokalen Reserven sind zwei Personen an der Portierloge beim Einstieg, drei am Gegentor und drei am Fahrzeuglift. Mit den fünf möglichen übernommenen Personen ergeben sich höchstens 47 eingeplante Personen. Die Sitzenden sind mitgezählt. Das ist kein Abschussziel und keine Aussage über gleichzeitige Sichtbarkeit.

| Aus Schattenried | Start in Thun | Eingeplante Personen bei voller Übergabe |
| --- | --- | --- |
| keine | beide Zufahrten frei | 42 |
| `swiss10/escort` | Nebenstrasse, Transporter mit bis zu drei Sitzen | 45 |
| `swiss10/R3` | Ostring, Wagen mit bis zu zwei Sitzen | 44 |
| beide | beide vorhandenen Startpunkte | 47 |

Die vier Ausgangslisten entstanden durch vollständige Läufe des lokalen Vorgängers und `uebergabe`. Das bestehende `validGeleit` entscheidet über Fahrer, Fahrzeugzustand und Insassen. `swiss-flugplatz` prüfte zusätzlich die echte lückenhafte Übernahme. Für die separate Rückkehrprobe wurde aus der gültigen Übergabe ein Sonderfall mit Sitz 0 und 2 abgeleitet. `swiss10/E/24` behielt auf Sitz 2 die Rolle, 37 HP, Helmverlust und Entwaffnung. Platz 1 blieb leer. Während des Hubs waren der Wagen `swiss10/R3` und die Liftreserve `swiss11/R3` gleichzeitig unterwegs. Die Aufstellung blieb eindeutig. Der alte Wagen fuhr 707,05 m, der Transporter 136,49 m. Der lokale Liftwagen fuhr 48,6 m und der Wagen vom Gegentor 67,5 m. Beim Laden unmittelbar nach beiden Funkmeldungen und je einer erneuten Anfahrt über die Auslösestelle gab es keine weiteren Hinweise, Funktöne oder Abfahrten. Die unveränderten Funker bleiben C/17 und D/22.

**Spielstände.** Alle 13 vor dem Umbau gesicherten Stände wurden mit `lesen` geladen. Ihre Namen sind `ufer`, `einstieg`, `tor`, `fahrt`, `abzweig`, `knick`, `allee`, `ankunft`, `ausstieg`, `requisite`, `kurve`, `ost` und `kulissenbau`. Die Prüfungen vergleichen Position, Fahrzeugdaten samt Ketten und Turm, Auswahl, Nachladen, HP, Vorräte, Reserven, Geleit, `passed` und `evidence`. Die Wanne wird an drei Querschnitten und den vier Kettenenden geprüft. Zu Fuss wird zusätzlich die Standfläche geprüft. Der Lader beendet gehaltene Eingaben wie bisher.

Leere alte `items` erhalten die beiden Fächer nur in Thun. Ein getauschtes oder bereits entnommenes Exemplar bleibt erhalten, defekte Teilbestände und Duplikate werden abgewiesen. Beim Kontrolldurchgang in Fahrt bei x 102,54 und z 26,70 blieben laufendes Nachladen, Wechsel aufs MG und nach dem Tod der letzte gültige Fahrzeug- und Geleitzustand erhalten. Das Format und der Kampagnenlader blieben unverändert.

## Integration mit Adlerauge und Schattenried

Auf `codex/swissman-thun-live-2212` liegt der Thuner Umbau auf [PR #30](https://github.com/werislav1996/spasswebsite/pull/30), Commit `3df9a0e96b2c18ba751020271b4a09761e7cbd4f`. Die sichtbare Folge lautet 11 Schwarzer Himmel → 12 Stahlgewitter → 13 Eidgenosse. Die internen IDs bleiben `swiss10 → swiss11 → swiss12`. Adlerauge steht mit `swiss13` an Position 8.

Aus den vier tatsächlich gespielten Abschlüssen in Schattenried kamen kein Wagen, nur der Escort, nur R3 oder beide Fahrzeuge in Thun an. Mit diesen Übergaben erreichten die sechs Thuner Fahrten A bis F den Bericht und schalteten Bern auf Rang 13 frei. Alle 13 Thuner Altstände von PR #23 liessen sich weiterverwenden. Ein aktiver Panzerstand vor dem Werkstor blieb beim zweimaligen Öffnen auf Rang 12 samt Fahrzeug und Geleit erhalten. Die beiden alten Speicherschlüssel blieben unverändert.

Die folgenden Aufrufe verwenden getrennte Ordner für die alten Kontrollpunkte und die neuen Übergaben. Die Zeitangaben und Aufnahmen im übrigen Bericht stammen aus der ursprünglichen Einzelabnahme.

```powershell
$basis = Join-Path $env:TEMP 'spasswebsite-thun-12-qa/basis'
$neu = Join-Path $env:TEMP 'spasswebsite-thun-12-qa/live'
New-Item -ItemType Directory -Force -Path $neu | Out-Null
node fehldruck/tests/swiss-flugplatz.mjs --geleit "$neu/geleit.json"
node fehldruck/tests/thun-einsatz.mjs "$neu" ABCDEF
node fehldruck/tests/thun-bestand.mjs nachher "$basis"
node fehldruck/tests/swiss-adlerauge-speicher.mjs
```

## Abnahmefahrten

Alle sechs Normalläufe beginnen am Ufer und nutzen die regulären Eingaben von `step` bei 120 Hz. Der Test wechselt zwischen Fuss- und Fahrzeugsteuerung. Er schreibt weder Spielerposition noch Missionsflags. Für die Rückfahrt von F bekommt nur der Testfahrer andere Navigationspunkte. Die Läufe enden mit `report`, einer einmaligen Entdeckung, je einem Kameraton und einer regulären Fortsetzung nach `swiss12` über den Kampagnenspeicher.

| Lauf | Einstieg und Fahrt | Geleit und Schluss | Gesamt s | Fahrt s | Kontakt s | Lücke s |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| A | Kai, Personaltor, Werkring, Unterführung | keines, Requisite zuerst | 236,27 | 112,58 | 14,54 | 10,5 |
| B | Rampe, Umkleide, Werkzeug, Ostring | R3, Pausenraum, Kulissenbau zuerst | 260,82 | 138,35 | 16,67 | 22,2 |
| C | Kai, Loge, Personalgang, Waschplatz, Innenhof | escort, Requisite, Malersaal und Fundus | 261,09 | 113,93 | 14,89 | 33,6 |
| D | Rampe, Montage, Unterführung, 7,91 s rückwärts | beide, schräger Halt und Laden nach dem Ausstieg | 284,07 | 162,17 | 16,67 | 16,9 |
| E | Kai, Umkleide, Werkzeug, Ostring, 3,91 s rückwärts | beide, linke Seite blockiert, umparken, beide Koffer | 292,22 | 140,22 | 14,54 | 20,9 |
| F | Rampe, Personalgang, Waschplatz, zurück zur Messstrecke, Werkring | keines, früher Aus- und Wiedereinstieg bei x 45,30 | 311,97 | 194,72 | 96,90 | 17,4 |

Die Fahrtzeit umfasst den Zeitraum vom ersten Einsteigen bis zum letzten Ausstieg inklusive Rangieren, bei F auch den Zwischenhalt. Kontakt meint die erste freie Fahrzeug-Sichtlinie nach `sichtfenster` in der Fahrersteuerung. Die erste sichtbare Person zu Fuss meldet `swiss-weg` auf allen sechs Kombinationen bei 0,01 s. Das ist Martins freie Sicht. Ob die Wache Martin bemerkt, prüft der Dienstwegtest separat.

Die Lücke ist der längste zusammenhängende Zeitraum in Fahrt, in dem innerhalb 90 m kein Schildmittelpunkt, Abzweig, Kurven-, Einfahrts- oder Ausstiegspunkt aus der festgelegten Liste im tatsächlichen 16:9-Turmblick liegt. Abtastung alle 0,1 s mit Zoom, Blickwinkel und Verdeckung. Sie misst geometrische Sichtbarkeit, keine menschliche Lesezeit. Das erste Schild ist bei A nach 3,63 s sichtbar, die Messstrecke nach 12,85 s im 20-m-Radius. Das zweite Schild kommt nach 20,53 s, der Werkring nach 30,13 s. Der lange freie Abschnitt auf der Waschplatzroute bleibt in dieser Messung auffällig.

**Gezielte Prüfungen.** Die folgenden Versuche beginnen teils an gesetzten Prüfpositionen und ergänzen die Eingabefahrten.

| Prüfung | Ergebnis |
| --- | --- |
| Standraster mit 0,5 m Abstand, frei / belegt | Kai 4939 / 186, Vorplatz 7209 / 18, Montage 2064 / 323, Prüfbühne 743 / 108, Glasdach 12927 / 145, Laderampe 844 / 52 und Ladebucht 548 / 72 |
| Sprunglandungen | Acht Treppenkanten, Loge, Spind, Werkzeugbank, Prüfbühne, zwei Panzerlagen, Glasdachstütze, Kiste und Laderampe. Die Tests protokollieren Eingabe, Kontakt, Position und Höhe. Bewegung an der Wand und zurück blieb möglich. |
| Einstieg | Vier reale Benutzen-Aktionen, zwei gesperrte Hinterseiten einschliesslich Glas. Kein automatischer Einstieg. |
| Engstellen | Vorwärts und rückwärts durch Hallentor, ebenerdige Bahnquerung, Tunnel beidseitig mit quer gedrehtem Turm, Brückenkurve, Werkallee und Liefergasse. Vier Kettenenden, Wanne, Optik, Mündungsweg und echter Wandkontakt werden getrennt geprüft. |
| Rangieren | 112,3 m Schotterschleife. Rückwärts über 469,64 m vom Innenhof zum Waschplatz und 255,71 m weiter zur Messstrecke. Kein Verlust an Fahrzeug-HP in diesen Proben. |
| Glasdach | Acht Abstellproben, beidseitig 22,1 m und 21,9 m vor der Mitte, im Zentrum und schräg. Der frühere Ausstieg bleibt möglich, die Anerkennung des Fahrtziels wechselt an der bisherigen Grenze. Bei belegten Ausstiegsseiten lässt sich das Fahrzeug zurücksetzen. |

## Ansichten, Eingabegeräte und Bildzeiten

Die [lokale Galerie](previews/thun-12/index.html) enthält 32 Paare. Die ersten 30 zeigen feste Kameras bei gleicher Position, Blickrichtung und 62° vertikalem Sichtfeld. Die Ausschnittwahl und der Beobachter für die Objektsichtbarkeit sind nur in der Testseite versetzt. Vorher lädt Chrome die geänderten Module mit `git show` aus PR #23. Der Test schaltet keinen Worktree um. Die Bilder 31 und 32 nutzen die echte Sitzkamera mit HUD und jeweils denselben geladenen Stand. Die feststehenden Vergleichsbilder sind keine Nachweise für eine Fahrt.

| Spielaufnahme | Inhalt |
| --- | --- |
| [Seepodest](previews/thun-12/sequenzen/landung.webm) | Schräger Sprung am Treppenrand, Bodenkontakt auf y 3 und Weiterbewegung, 2,10 s |
| [Tunnelknick](previews/thun-12/sequenzen/knick.webm) | Anfahrt, Bremsen und 13,40 m Rückweg in x-Richtung, 6,70 s |
| [Ankunft unter Glas](previews/thun-12/sequenzen/ausstieg.webm) | Geleit wechselt von unterwegs zu abgesetzt, Ausstieg und Weitergehen, 7,45 s |

Die Videos verwenden die Spielkamera und den HUD-Renderer bei deterministischen Eingaben, ohne Kameraüberschreibung oder Positionskorrektur. Die Aufnahme startet aus einem angespielten Treppenabschnitt bzw. den alten Ständen `knick` und `allee`. Je sechs Schritte bei 120 Hz ergeben ein Bild. WebM/VP8, 960 × 540, 20 Bilder/s, ohne Ton. Ein Chrome-Prüflauf hat alle Bildpaare dekodiert, die Videos angespielt und in jedem Video an eine spätere Stelle gespult. Die Galerie passte bei 390 × 844, 844 × 390 und 1440 × 900 ohne horizontalen Überlauf.

**Bedienung.** Playwright löste in Chrome Maus- und Tastaturereignisse aus. CDP emulierte [Touch bei 844 × 390](previews/thun-12/bedienung/touch-messstrecke.jpg), ein eingespeistes Standard-Gamepad die [Controllerbelegung](previews/thun-12/bedienung/pad-glasdach.jpg). Alle drei Kontexte prüften gleichzeitiges Vorwärtsfahren und Umsehen mit unverändertem Wannenwinkel, Waffenwechsel, eingefrorene Pause, Fortsetzen, Rückwärtsfahrt, Bremsen, Aussteigen und Gehen. Die Schaltflächen lagen im sichtbaren Bereich. Der erste Wegweiser und die [Ausstiegsaktion](previews/thun-12/bedienung/touch-ausstieg.jpg) sind auf der kleinen Ansicht erkennbar. Es gab keinen Versuch mit einem physischen Touchgerät oder Gamepad.

**Messbedingungen.** Chrome 159.0.8154.108, ANGLE auf AMD Radeon 740M mit D3D11, 1152 × 648. Je Standort Median aus elf Messungen nach Aufwärmen. Pro Messung ein synchronisiertes `render(0)` mit Pixelrücklesung. Das misst die Renderzeit mit Synchronisation, keine laufende Bildrate unter Spielsteuerung. Die offene Messstrecke und die Brückenkurve nutzen dieselbe Kamera wie vorher. Am Glasdach stammt die Vollbelegung aus `ankunft.json`. Die globale Qualitätsstufe blieb unverändert.

| Fester Blick | Vorher ms | Nachher ms |
| --- | ---: | ---: |
| Ufer | 19,3 | 20,1 |
| Montage | 19,2 | 19,5 |
| Messstrecke | 16,3 | 18,3 |
| Brückenkurve | 17,3 | 14,3 |
| Glasdach mit beiden Fahrzeugen | 16,6 | 18,2 |

[Rohmessungen vorher](previews/thun-12/vorher/bildzeiten.json) und [nachher](previews/thun-12/nachher/bildzeiten.json) enthalten die Einzelwerte. Andere lokale Prozesse liefen gleichzeitig. Der grösste gemessene Ausschlag lag vorher in der Brückenkurve bei 91,1 ms und nachher unter Glas bei 75,6 ms. Bei dieser kleinen Stichprobe sind die Differenzen als Beobachtungen zu lesen.

## Restbefunde und Zuständigkeiten

1. **Hall in der Unterführung.** Bei x 694,89 / z 20,07 ist eine geschlossene Decke vorhanden. Das Lot auf jede der beiden Wegachsen fällt knapp ausserhalb des entsprechenden Segments. `swiss-strassenantrieb.js → strassenprofil` setzt deshalb `antrieb.hall` kurz auf 0. Bei z-Versatz −6,7 m waren es vorwärts 10 Takte oder 0,983 m und rückwärts 21 Takte oder 0,966 m, entsprechend 83 bzw. 175 ms bei 120 Hz. Auf der Gegenseite trat keine Lücke auf. Die Änderung von Decken oder Stützen wirkt sich darauf nicht aus. Zuständig ist der gemeinsame Strassenantrieb mit Auftrag 03. Eine zusätzliche Wegachse oder ein Hindernis auf der Spur wurde vermieden.
2. **Auftrag im Panzer.** Beim Halt im Ziel lautet die Zone Glasdach und die Aktion Aussteigen. `swiss-einsatz.js → aufgabe` liefert bis zum Ausstieg für den Sitz `tank` weiter «Unterführung oder Ostring». Der Aktionswechsel funktioniert. Für diesen Eingriff in die Zielanzeige lag keine Freigabe vor. Der Test `thun-bestand.mjs nachher … --auftrag` reproduziert den Befund. Die lokale Inventarergänzung ist davon getrennt.
3. **Schilder am Containerweg.** Vom Blickpunkt x 606 kann ein bestehendes grünes Richtungsschild einen Teil der orangefarbenen Beschriftung verdecken. Die beiden blauen Entscheidungsschilder sind davon unabhängig. Die übergreifende Beschilderung und die weiteren Zeilen von `swiss-ortsbau.js` blieben unverändert.
4. **Prüfgrenzen.** Die automatisierten Raster und Eingaben decken festgelegte Standorte und Fahrspuren ab. Eine lückenlose manuelle Kontrolle jedes Blickwinkels, jeder Tür und aller denkbaren Parklagen ist damit nicht belegt. Für die Zeitvorgabe wurde kein Richtwert aus Adlerauge übernommen.

## Veränderte Dateien und Zusammenführung

Alle Pfade sind relativ zu `fehldruck/`. Die neuen Ortsmodule enthalten Platzierung und Darstellung. Die beiden explizit freigegebenen Ausnahmen betreffen die Waffenfächer in Thun und zwei Zeilen im alten Glasdach.

| Datei | Lokaler Suchanker und Umfang |
| --- | --- |
| `swiss-plan.js` | Importe und `case 11` zwischen `A('Prüfhalle',r.e)` und `Z('Uferweg','Ausfalltor'…)`. Die Routen `tank`, `ostring` und der Waschplatz bleiben bestehen. |
| `swiss-thun-ufer.js` · neu | `uferplan`, `uferbild`, `kai`, `tor`, `montage`. Höhen, Ufer, Kran, Böschung, Produktionshalle. |
| `swiss-thun-werk.js` · neu | `werkPlan`, `werkStrassen`, `durchlass`, `weisung`, `messfeld`, `gleis`, `freilager`, `waschplatz`, `hubplatz`. |
| `swiss-thun-glas.js` · neu | `glasPlan`, `glasdach`, `anlieferung`, `nachbau`, `nebenraeume`, `abfahrt`. Öffnungen, Fussquerung, Kulisse, Ladebucht und Ausfallgasse. |
| `swiss-kulisse-ende.js` | Lokale Importe und `werk(k,m,c,bewegt,stadt)`. Die Nachbarn `flugplatz`, `morgenrot`, `abfahrt` und `bern` bleiben erhalten. |
| `swiss-ortsbau.js` | In `montage` entfallen ausschliesslich die zwei alten Gerüst- und Glasfeldschleifen direkt nach «OSTRING / LIEFERUNG». |
| `swiss-bau.js` | Nur `11:{Prüfstand:…}` mit Personalgangfenster. Der Startwinkel bleibt 1,19. |
| `swiss-anbauten.js` | Import und `case 11` nach `Requisite\|Malersaal\|Fundus\|Laderampe`. |
| `swiss-kulisse-ton.js` | Nur `if(n===11)` in `swissSound`. |
| `swiss-thun-funde.js` · neu | `thunerKoffer`, `plaetze`, `thunerFund`, `thunerAblagen`. Möbel und Fundpunkte in Weltkoordinaten. |
| `swiss-fundplan.js` | Import und Thuner Block ab `Personalgang`, `Kulissenbau`, `Montage`. Die Glasdachversätze stecken im lokalen Plan. |
| `swiss-thun-inventar.js` · neu | `thunerWaffen` erzeugt je Spielstand zwei unabhängige Waffen. |
| `swiss-einsatz.js` | Import und `vorbereiten`, bei n 11 die Fächer anlegen. |
| `mission.js`, `pickups.js`, `beute.js` | `available`, `createPickups` und `take` verwenden die bestehende Aufnahme fester Waffen auch für `swiss11`. |
| `save.js`, `progress.js` | `pruefeSwissBestand`, `swissBeute` und die lokale Budgetausnahme in `fresh`. Keine Änderung für Zürich oder andere Aufträge. |
| `tests/thun-*.mjs` · neu | Alle elf Testdateien stehen in der Befehlstabelle unten. |
| `previews/thun-12/` · neu | `index.html`, alle 32 nummerierten JPGs je Ordner `vorher/` und `nachher/` samt `bildzeiten.json`, drei JPGs in `bedienung/`, drei WebMs in `sequenzen/` sowie die Messprotokolle [Fahrten und Funde](previews/thun-12/messwerte.json) und [Bewegung und Kontakte](previews/thun-12/bewegung.txt). |
| `SWISSMAN-THUN-ABNAHME.md` · neu | Dieser Bericht. |

Die Importlisten in Plan und Schlusskulisse behalten die neueren Ortsmodule. Im Tonblock bleiben die neueren Quellen für Oberalp und Schattenried erhalten. Alle hinzugefügten und entfernten Zeilen der 18 Produktionsdateien stimmen mit dem separat geprüften Thuner Umbau überein. Ein Vergleich der serialisierten Karten und Startzustände mit festem Zufallsstartwert gegen PR #30 ergab für die sichtbaren Kapitel 1 bis 11 und 13 jeweils identische Daten. Nur Kapitel 12 unterschied sich.

## Reproduktion

Node 24.15.0. Alle Befehle laufen vom jeweiligen Repository-Stamm. Die Argumentauswertung von `swiss-weg` lädt bei 11 den internen Thuner Atlasplatz. `swiss-panzer` hat eine getrennte Gruppe `sicht`. Die Zeitangaben in den Testtabellen sind reale Laufzeiten auf einem gleichzeitig von mehreren Prüfungen genutzten Rechner. Sie unterscheiden sich von den Spielsekunden oben.

Die Referenzstände werden in einem eigenen Ordner erzeugt. Für eine Wiederholung kann ein frisches, separates Verzeichnis mit den JavaScript-Dateien und Tests von PR #23 verwendet werden. Nur `tests/thun-bestand.mjs` aus diesem Branch dorthin kopieren. `vorher` verweigert einen Stand, auf dem die beiden neuen Waffen bereits vorhanden sind. `$basis` bezeichnet in beiden Verzeichnissen denselben absoluten Pfad. Für die Browserproben den lokalen Server in einem separaten Prozess starten. Sie verwenden Playwright, Chrome und für Videos FFmpeg mit VP8.

```powershell
$basis = Join-Path $env:TEMP 'spasswebsite-thun-12-qa/basis'
# Im eigenen Referenzverzeichnis bei 901028d
node fehldruck/tests/thun-bestand.mjs vorher "$basis"
# Im Thuner Worktree
python fehldruck/serve.py --port 8228
```

Vor dem Umbau erreichten die Referenzfahrten über Unterführung, Ostring und Waschplatz nach 233,47 / 241,57 / 234,66 Spielsekunden den Bericht. Die Bilder auf Basisstand lassen sich über die Git-Objekte von PR #23 erneut erstellen. Kein Test benötigt Dateien der parallel bearbeiteten Missionen.

### Bestehende Regressionstests

| Befehl | Zeit in s | Ergebnis |
| --- | ---: | --- |
| `node fehldruck/tests/swiss-weg.mjs 11 0,1 easy,normal,hard` | 174,39 | 6 von 6 Berichten, je 100 HP |
| `node fehldruck/tests/swiss-panzer.mjs sicht` | 41,51 | beide Sichtfahrten separat bestanden |
| `node fehldruck/tests/swiss-panzer.mjs alle` | 1399,89 | 44 protokollierte Fahrten bestanden, dazu vier lokal gespielte Übergaben aus Schattenried |
| `node fehldruck/tests/swiss-flugplatz.mjs` | 127,28 | alle vier Geleitzustände bestanden |
| `node fehldruck/tests/swiss-fahrt.mjs` | 343,60 | Fahrzeugprüfungen bestanden |
| `node fehldruck/tests/swiss-welt.mjs` | 0,90 | bestanden |
| `node fehldruck/tests/swiss-sicht.mjs` | 0,69 | bestanden |
| `node fehldruck/tests/swiss-dienst-wege.mjs` | 135,83 | nach der Kaikorrektur bestanden. Thuner Teil danach separat in 2,90 s |
| `node fehldruck/tests/swiss-verfolgung.mjs` | 10,54 | bestanden |
| `node fehldruck/tests/swiss-fundorte.mjs` | 1,98 | 675 Fundorte in 36 Plänen |
| `node fehldruck/tests/swiss-beute.mjs` | 7,43 | bestanden |
| `node fehldruck/tests/swiss-neuversuch.mjs` | 32,25 | bestanden |
| `node fehldruck/tests/swiss-umbau.mjs` | 0,72 | bestanden |
| `node fehldruck/tests/swiss-folge.mjs` | 280,23 | zwölf Berichte, Bern zuletzt |
| `git diff --check`, `git diff --cached --check`, `git status --short` | – | nur im eigenen Worktree geprüft |

Der lange Lauf `alle` und die durchgehende alte Kampagne starteten während des Umbaus. Die vier Mittellandvarianten, die zwölf Tempofahrten, die drei Schutzfahrten und die Waschplatzfahrt sind Teil von `alle`. Die zuletzt betroffenen Thuner Gruppen wurden gezielt neu gestartet. Die vier Listen in `geleit.json` stammen aus den vollständigen Referenzläufen. Die Wiederholung verwendet dieselben Sollwerte wie der erste Lauf.

| Zusatzbefehl auf der letzten Fusswegführung | Zeit in s | Ergebnis |
| --- | ---: | --- |
| `node fehldruck/tests/swiss-panzer.mjs direkt "$basis/geleit.json"` | 377,68 | 12 von 12, vier Übergaben × ohne Schuss, MG, gemischt |
| `node fehldruck/tests/swiss-panzer.mjs ost "$basis/geleit.json"` | 383,45 | 12 von 12, gleiche Kombinationen am Ostring |
| `node fehldruck/tests/swiss-panzer.mjs kurve` | 38,46 | Schutzmanöver auf drei Stufen und Waschplatz ohne Geleit |

### Eigene Tests und Aufnahmen

| Befehl | Zeit in s | Nachweis |
| --- | ---: | --- |
| `node fehldruck/tests/thun-bestand.mjs nachher "$basis"` | 1,06 | Inventar, 13 Altstände, Nachladen und Tod |
| `node fehldruck/tests/thun-ufer.mjs` | 1,30 | Koordinaten, Steigungen, Standraster und Sprünge |
| `node fehldruck/tests/thun-werk.mjs` | 2,17 | Kettenenden, Optik, Tunnel, Mündung und Lift |
| `node fehldruck/tests/thun-rangieren.mjs "$basis"` | 8,49 | Langsamfahrt, Ton, Lift, Waschplatz rückwärts, Hallmessung |
| `node fehldruck/tests/thun-glas.mjs` | 138,12 | Parklagen, Stützen, beide Beweise und Umgehung |
| `node fehldruck/tests/thun-funde.mjs "$basis"` | 9,55 | Waffenmodelle, Zugriff, Tausch und Kontrollpunkte |
| `node fehldruck/tests/thun-geleit.mjs "$basis"` | 28,68 | Sonderbesetzung, getrennte R3, Hinweise und Ton nach erneutem Laden |
| `node fehldruck/tests/thun-einsatz.mjs "$basis" ABCDEF` | 20,76 / 15,31 / 18,64 / 88,07 / 37,73 / 79,95 | einzeln mit A bis F ausgeführt, Laufzeiten in der Reihenfolge A bis F |
| `node fehldruck/tests/thun-bedienung.mjs "$basis"` | 40,62 | Maus und Tastatur, Touch und Standard-Gamepad |
| `node fehldruck/tests/thun-bilder.mjs vorher "$basis"` | 44,20 | 32 Vergleichsbilder und fünf Messungen |
| `node fehldruck/tests/thun-bilder.mjs nachher "$basis"` | 45,58 | 32 Vergleichsbilder und fünf Messungen |
| `node fehldruck/tests/thun-sequenzen.mjs "$basis"` | 162,21 | drei Spielvideos. Landung nach der Kaikorrektur zusätzlich in 43,92 s |

**Separate Fehlerproben.** Die folgenden Aufrufe beenden sich bewusst mit Exitcode 1, solange der jeweilige Fehler besteht. Keine bestehende Prüfung und kein Sollwert des Spiels wurde dafür geändert.

| Befehl | Zeit in s | Befund |
| --- | ---: | --- |
| `node fehldruck/tests/thun-werk.mjs --hall` | 1,16 | Einzelposition unter der Decke |
| `node fehldruck/tests/thun-rangieren.mjs --hall` | 3,25 | 31 fehlende Halltakte in vier Spuren |
| `node fehldruck/tests/thun-bestand.mjs nachher "$basis" --auftrag` | 6,22 | unveränderte Zielzeile trotz Ausstiegsaktion |
