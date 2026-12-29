# SWISSMAN 5.4 · Wege durch die Kampagne

Öffne **SWISSMAN → Einsatzplan → Nebenwege**. Die grünen Linien zeigen den zusätzlichen Zugang des gewählten Kapitels. Zoome näher heran, um Stromverteiler, Wasserleitungen, Feuerlöscher und Holz zu sehen. Die Nummern der Waffenfächer stehen auch in den Räumen. Mit **Übersicht** kommst du zur ganzen Karte zurück.

Die goldene Raute gehört zum aktuellen Auftrag. Alle Kapitel bleiben mit der normalen Startausrüstung lösbar. Die vierte Position im Waffenrad ist für taktische Geräte verfügbar.

## Wo sich ein Umweg lohnt

| Kapitel | Neuer Weg | Was sich dort ausprobieren lässt |
| --- | --- | --- |
| 01 · Der erste Schuss | An den Arkaden durch die Buchbinderei oder zum Zeitungsschalter. Die Mitte am Brunnen bleibt offen. | Chronos in der Ladenpassage, Kettensäge in der Backstube. |
| 02 · Ground Zero | Von der Ankunftshalle durch Sperrgepäck, Fundbüro und Zoll zur Annahme West. | Hornisse in der Ankunftshalle, Schild in der Personalkontrolle, Gletscher in der Wartung. Die Durchreiche hat eine freie Öffnung. |
| 03 · Feindliche Übernahme | In der Servicehalle über die Prüfspur, Diagnose und Teilelager neben der Waschbucht. | Murmeltier im Café. Der gegnerische Wagen reagiert im Dorf und im Obstgarten unterschiedlich auf Sichtkontakt. |
| 04 · Stille Nacht | Vom Heckenweg durch die Orangerie zur Garagenrampe oder zum Seitentor. | Luchs in der Pförtnerloge. Nur Aufklärung und Abwurf sind in der Villa verfügbar. Der leise Weg bleibt möglich. |
| 05 · Die letzte Brücke | Vom Werfttor über die Bootswinde in die Bootswerkstatt und am Sliptor vorbei zum Seehangar. | Steinwächter am Kornmarkt und Gecko am Brückenkopf. Den Bildwagen aus einer selbst gewählten Stellung schützen. |
| 06 · Tiefschlag | Nach der Landung durch Werftpumpen und Motorenservice zur Umkleide. | Hornisse am Landefeld. Die Betriebsanzeige zeigt, welche Transporte noch an die Passstrasse gelangen können. |
| 07 · Teufelsbrücke | Die Passwerkstatt verbindet Pannenbucht, Kontrollstiege und Wartungsnische. | Gämse an der Alten Strasse und Steinwächter im Bauhof. Die Höhe des Seilankers bezieht sich auf Martins Standort. |
| 08 · Adlerauge | Nach der Zugrettung über Prüfsteg und Kranpodest zur Achsenprüfung in der Fahrzeughalle. | Alpenblick in der Garderobe. Vor der Rettung bleiben die Angriffe dem Predator am Leitstand vorbehalten. |
| 09 · Réduit | Oben am Lastenlift über die Verladebucht und die seitliche Ausfahrt zum Bergportal. | Luchs in der Kantine. Für die Aufnahme genügen Regie, Schnittplatz oder Filmarchiv. |
| 10 · Weisser Tod | Durch die Wäscherei über den Wäschesteg zur Gepäckannahme und über den Personalaufgang zur Dachtreppe. | Gämse am Empfang. Der Aushang am Hotel ist eine Orientierungshilfe, der Weg zum Helideck bleibt frei. |
| 11 · Schwarzer Himmel | Von der Hofgasse über Frachtprüfung und Sortierhof zur Hallengasse. | Der Ausfall von P2 öffnet das seitliche Frachttor. Leuchten und Tor teilen sich den Zustand. Die anderen Ausgänge bleiben nutzbar. |
| 12 · Stahlgewitter | Vom Pausenraum durch Schreinerei und Farbmischraum zum Kulissenbau. | Murmeltier in der Prüfhalle, Javelin im Werkzeugbereich und Metal Storm im Kulissenbau. |
| 13 · Eidgenosse | Vom Publikumsfoyer durch die Pressepassage zur Kabeltrasse. Der Monitor zeigt die Sendung. | Das Original einmal einspeisen. Den Sender aus dem Saal, vom Rang oder vom Foyer aus schützen. Danach über einen der Terrassenzugänge abziehen. |

## Was sich ins nächste Kapitel überträgt

- Ein entkommener, noch einsatzfähiger Verfolger kann die Torwache in Meggen vorwarnen. Die Wachen gehen von ihrem bestehenden Posten los.
- Wer die Villa ohne Entdeckung und Alarm verlässt, hält die erste Reserve am Luzerner Busrondell zurück.
- Die Transporter von der Werft, die Techniker aus Adlerauge und die Fahrzeuge aus Schattenried behalten ihre bisherigen Auswirkungen auf das Folgekapitel.
- Fallen in Thun mindestens zwei gegnerische Transport- oder Panzerfahrzeuge aus, entfällt der erste Transport in Bern.

Beim direkten Wiederholen eines Kapitels gilt der reguläre Dienstplan. In Bern gibt es bei freier Leitung nach kurzer Prüfung die Freigabe. Bei heranrückenden Gegnern läuft die Verteidigung bis zu 78 Sekunden. Wer gerade das Kabel blockiert, muss sich tatsächlich vom Anschluss lösen. Es gibt keinen zweiten Schalter und keine Pflicht, auf einen Bildschirm zu schauen.

## Prüfungen

Die folgenden Befehle laufen im Verzeichnis `fehldruck` mit Node.js. Die interne ID 13 steht für Adlerauge an achter Stelle. Bern trägt die interne ID 12.

```sh
node tests/swiss-begehung54.mjs
node tests/swiss-v6-uebergaenge.mjs
node tests/swiss-v6-schwellen.mjs
node tests/swiss-v6-glas.mjs
node tests/swiss-v6-abzweige.mjs
node tests/swiss-v6-auslagen.mjs
node tests/swiss-systeme54.mjs
node tests/stadt54.mjs
node tests/see54.mjs
node tests/berge54.mjs
node tests/bern-signal.mjs
node tests/swiss-dienst-sender.mjs --isoliert
node tests/swiss-szenen54.mjs
node tests/swiss-weg.mjs 1,2,3,4,5,6,7,13,8,9,10,11,12 0,1 normal
node tests/swiss-nebenwege54.mjs
node tests/see54.mjs 5 6 7 13
```

Die Geometrieprüfung öffnet die Türblätter separat. Sie prüft in jedem der 457 Räume 25 Standorte und sucht einen begehbaren Übergang über den Raumrand. Von 1’669 Wegabschnitten sind 27 durchgehende Bodenflächen mit Umgehungen im Wegnetz, zwölf Fahrzeug- oder Liftanschlüsse und fünf gerichtete Pistenabschnitte. Für die 659 Strassen-, Flug-, Seilbahn- und Wasserabschnitte prüft sie die Streckendaten. Die tatsächlichen Fahrten und Freigaben laufen separat in der Spielsimulation.

Der Übergangstest prüft 127 Türen, 154 Treppen und 54 Portale in beiden Richtungen mit drei seitlichen Versätzen und drei Bewegungsarten. Das ergibt 6’030 Durchgänge. Die zusätzliche Schwellenprüfung erfasst 755 beidseitig begehbare Öffnungen sowie 18 Fenster und Brüstungen. Die Kampagnenläufe nutzen Spieleingaben ab Kapitelstart. Sie setzen den Spieler nicht an die Zielpunkte. Ihre Laufzeiten sind keine Schätzung für einen ersten menschlichen Durchgang. Der Szenentest baut die Three.js-Objekte und den Einsatzplan ohne GPU auf. Flackern, Lesbarkeit auf echten Displays und Bildrate müssen im Browser beurteilt werden.
