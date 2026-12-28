# FEHLDRUCK · Waffenwerkstatt 2.3

Öffne **Archiv → 3D-Werkstatt** und suche nach einem Teil. **Wechselglas** zeigt die 22 passenden Modelle. **DMR Wärmebild** findet die vier DMRs. Mit **Kapitel 7 DMR Wechselglas** grenzt du die Auswahl auf Dragunov SVD und HK G28 ein. Der Kartensprung führt zum passenden Fundort.

## Drei Umbauten zum Ausprobieren

| Modell | Teile | Am Schiessstand |
| --- | --- | --- |
| Colt M4A1 | Skelettgriff, Brückengriff und Wechselglas | Beim Zielen **M** drücken. Der Leuchtring wechselt zu einem feinen Absehen mit Haltemarken. |
| Glock 18 | Trichtergriff, Panoramavisier und Trommel | Mit **R** nachladen. Der Trichter bleibt am Griff, die Trommel wechselt. Bei Akimbo bleibt die Visierwahl für die Einzelwaffe gespeichert. |
| M14 EBR | Formgriff, Brückengriff und Wärmebild | Zwischen 2× und 5× umschalten und mit dem Wechselglas vergleichen. |

**Am Schiessstand testen** übernimmt dein Archivprofil in die Übung. **U** öffnet den Umbau der gezogenen Waffe. Unter **Hauptgriff**, **Unterlauf** oder **Stützhand** und **Visier** kannst du die Teile einzeln wählen. Der Brückengriff nutzt denselben Platz wie andere Stützgriffe und Unterlaufwaffen. Ein Vorderschaft aus [Version 2.2](WAFFENWERKSTATT-2.2.md) bleibt montiert.

## Griffe

Die vier Hauptgriffe ergeben 104 neue Auswahlmöglichkeiten über 54 Modelle. Die Werte unten gelten im Vergleich zur jeweiligen Serienausführung, bevor weitere Teile und die Grenzen des Modells wirken.

| Teil | Modelle | Form | Wirkung im Spiel |
| --- | ---: | --- | --- |
| Steilgriff | 36 | Gerader Rücken mit Querrippen | 12,5 % kürzere Anlegezeit, 5 % längerer Rücklauf |
| Skelettgriff | 34 | Offene Streben mit diagonaler Verbindung | Je 9 % kürzere Anlegezeit und kürzerer Rücklauf, 10 % mehr Hochschlag |
| Formgriff | 24 | Geformte Holzschalen mit breiter Handballenauflage | 14 % weniger Hochschlag, 18 % kürzerer Rücklauf, 12 % längere Anlegezeit |
| Trichtergriff | 10 | Ausgestellter Abschluss am Magazinschacht | 9 % kürzere Nachladezeit, 4 % längere Anlegezeit |
| Brückengriff | 15 | Offener Dreiecksgriff für die Stützhand | 16 % kürzerer Rücklauf, 4,5 % längere Anlegezeit |

MP9 und FMG-9 haben jetzt gerade Griffschalen um das Magazin. Der Brückengriff folgt dem Vorderschaft. Im Paarbetrieb ruht er, während beide Waffen den gewählten Hauptgriff tragen.

## Optiken

| Visier | Modelle | Sichtbild |
| --- | ---: | --- |
| Panoramavisier | 42 | Offenes Fenster ohne Vergrösserung. Die Spitze des Leuchtwinkels liegt in der Bildmitte. |
| Wechselglas | 22 | **1×** mit offenem Leuchtring und **6×** mit feiner Skala. Der Zoomring am Modell folgt dem Wechsel. |
| AC-130-Wärmebild | 13 | **2×** für die Übersicht und **5×** für Details. Warme Ziele erscheinen hell auf grauem Grund. |

Das Wärmebild ist neu auf Colt M4A1, SIG SG 550, FN SCAR-H, Remington 700, VSS Vintorez, Dragunov SVD, M14 EBR und SIG SG 550-1 Sniper. Die bisherigen fünf Modelle behalten ihre Optik.

Beim Wechselglas kannst du die Startstufe in der Werkstatt wählen. Im Einsatz schaltest du mit **M** oder über das Aktionsrad um. Bei der Winchester 1894 wechselt **B** weiterhin die Schussart. Ein aktiver Unterlauf behält seine eigene Zielansicht.

## Spielstände und Prüfungen

Die Auswahl verwendet die bestehenden Profilfelder. Bisherige Profile behalten die gewählten Teile. Ein Griff- oder Visierwechsel lässt Magazininhalt und Reserve unverändert.

[Werkstatttest 2.3](tests/werkstatt23.mjs) prüft die neuen Optionen, die Montagepunkte auf den Gehäusen, den Zoomwechsel und Spielstände während des Umbaus. [Wärmebildtest](tests/werkstatt-umbau.mjs) prüft die beiden Stufen auf allen 13 Modellen.

[Arsenal](ARSENAL.md) · [Bedienung](WAFFEN.md) · [Gehäuse](WAFFENWERKSTATT-2.0.md) · [Magazine und Schäfte](WAFFENWERKSTATT-2.1.md)
