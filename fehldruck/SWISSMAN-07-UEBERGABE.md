# Sonnrain · Übergabe von 07 an den separaten Auftrag für Adlerauge

**Letzter gemeinsamer Ort ist der überdachte Vorhof.** Martin hat den Transport R 17 vom unteren Portal bis zum Festungstor verfolgt. Auf der Zufahrt steht [SONNRAIN · WERKSBAHN](previews/schoellenen-07/nachher/17-vorhof.jpg). Er geht in Richtung +X in den Vorhof. Das Ziel bleibt bei X 411, Y 65, Z −135. Dahinter quert [Gleis 2](previews/schoellenen-07/nachher/16-werkbahn.jpg) bei X 416 in Z-Richtung. Das beleuchtete Schild weist nach rechts, aus der Anmarschrichtung also nach +Z. Am Gleis erklingt einmal das vorhandene Bremsgeräusch. Das Verschwinden der Lastwagen am Tor steht im Bericht. Am Tor gibt es keine zweite Fahrzeugsequenz.

**Wortlaut von `swiss07.result`**

> Die Lastwagen verschwinden im Tor von Sonnrain. Martin folgt ihnen in den überdachten Vorhof. Hinter der Mauer quietschen Räder auf Schienen. Ein beleuchteter Wegweiser zeigt zur Werksbahn.

07 beginnt an Tag II um 07.35 Uhr. Der Kapitelwechsel kann die Zeit bis 08.15 Uhr überbrücken. Am Tor endet die reguläre sechste Phase ohne weitere Interaktion. Eine neue Aufnahme, ein Zug und der Einstieg ins Folgekapitel gehören nicht zu dieser Szene.

**Übergang mit Adlerauge**

Nach 07 starten Weiter und Fortsetzen jetzt **08 Adlerauge** (`swiss13`). Die Fahrzeughalle am Ende von Adlerauge führt zu **09 Réduit** (`swiss08`). Bestehende Réduit-Sicherungen bleiben dort spielbar. Die [gemeinsame Abnahme nach PR 26](SWISSMAN-ADLERAUGE-ABNAHME.md#gemeinsame-abnahme-nach-pr-26) beschreibt die Prüfungen.

**Historischer Stand vor der Integration**

Auf `7365f322132fdda4aa1748e4789f91d261ae039f` ist `swiss08` weiterhin Réduit. Nach regulärem Abschluss von 07 öffnen Weiter und Fortsetzen hier Réduit. Die Kapitelwiederholung von 07 lässt diesen Stand unverändert. Es gibt keine Abhängigkeit von einem anderen Arbeitslauf. Der getrennte Integrationsauftrag verantwortet die endgültige Zuordnung, Freischaltung und Behandlung alter Spielstände. Die lokale Folgeprüfung in `tests/schoellenen-stand.mjs` prüft ausdrücklich den jetzigen Zwischenstand und wird bei der Integration an die dann gültige Folge anzupassen sein.

Vor dem Zusammenführen den realen Stand prüfen und PR #20 nur einmal berücksichtigen. 01 bis 07 abschnittsweise übernehmen. In `swiss-kulisse-mitte.js` müssen Luzern, Seeufer, Schlucht und Festung erhalten bleiben. Die [Dateigrenzen und Einzelmessungen](SWISSMAN-SCHOELLENEN-ABNAHME.md) beziehen sich ausschliesslich auf diesen Branch.

**Ursprüngliche Prüfliste für den kombinierten Stand**

- Vom Zürcher TV über Kloten, Mittelland, Meggen, Luzern und Tiefflug bis zum Transporthof spielen. Beide Schöllenenwege bis zum gleichen Vorhof prüfen.
- Nach frischem Abschluss und nach Fortsetzen über die reguläre Reihenfolge in Adlerauge starten. Wiederholen von 07 separat auf unveränderten Kampagnenfortschritt prüfen.
- Direkten Start und Fortsetzen in Adlerauge, Weiter nach Réduit sowie das Laden einer alten Réduit-Sicherung in Réduit prüfen. Kapitelwahl und Freischaltung dabei mitprüfen.
