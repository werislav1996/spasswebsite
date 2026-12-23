# B · Bildprüfung von Waffen und Fahrzeugen

[Integrationsbericht](../../B-INTEGRATION.md) · [Prüfprogramm](../../tests/b-bilder.py) · [Animationsmessungen](../../B07-B12-ANIMATION.md)

43 Einzelbilder aus Chromium mit SwiftShader. Desktop und Touch verwenden 960 × 540 bzw. 844 × 390 CSS-Pixel, die Modellansichten 800 × 450 Pixel. Ein Klick öffnet die jeweilige Aufnahme in Originalgrösse.

## B01, B02 und B04 · Visier und Mündung

Die Materialausgabe zeigt den Dämpfer von der Seite. Darunter folgen Egoansichten aus der Übung. Die letzten drei Aufnahmen dieser Gruppe stammen aus der Touch-Emulation.

| Dämpfer im Paar | Montage mit Laser | Kimme und Korn |
|---|---|---|
| [![Dämpfer im Paar](eagle-seite.jpg)](eagle-seite.jpg) | [![Montage mit Laser](eagle-montage.jpg)](eagle-montage.jpg) | [![Kimme und Korn](eagle-offen.jpg)](eagle-offen.jpg) |

| Mikro-Rotpunkt | Rückstoss | Beide Hände |
|---|---|---|
| [![Mikro-Rotpunkt](eagle-visier.jpg)](eagle-visier.jpg) | [![Rückstoss](eagle-schuss.jpg)](eagle-schuss.jpg) | [![Beide Hände](eagle-paar.jpg)](eagle-paar.jpg) |

| Akimbo im Anschlag | Gebündelter Strahl | Breiter Fächer |
|---|---|---|
| [![Akimbo im Anschlag](touch-akimbo.jpg)](touch-akimbo.jpg) | [![Gebündelter Strahl](touch-buendel.jpg)](touch-buendel.jpg) | [![Breiter Fächer](touch-faecher.jpg)](touch-faecher.jpg) |


## B07 · Einzelschusswerfer

Links steht die isolierte Seitenansicht des animierten Modells mit unbewegtem Gehäuse. Rechts ist derselbe Simulationsschritt im Spiel zu sehen. Die Prozente bezeichnen die verstrichene Nachladezeit. Die Kimme sitzt rechts auf dem Gehäuse. Das Korn links folgt der grünen Laufgruppe.

| Zeit | Modell | Übung |
|---|---|---|
| 0 % | [![Seite bei 0 %](gl-seite-0000.jpg)](gl-seite-0000.jpg) | [![Übung bei 0 %](gl-0000.jpg)](gl-0000.jpg) |
| 15 % | [![Seite bei 15 %](gl-seite-0150.jpg)](gl-seite-0150.jpg) | [![Übung bei 15 %](gl-0150.jpg)](gl-0150.jpg) |
| 21,5 % | [![Seite bei 21,5 %](gl-seite-0215.jpg)](gl-seite-0215.jpg) | [![Übung bei 21,5 %](gl-0215.jpg)](gl-0215.jpg) |
| 30 % | [![Seite bei 30 %](gl-seite-0300.jpg)](gl-seite-0300.jpg) | [![Übung bei 30 %](gl-0300.jpg)](gl-0300.jpg) |
| 55 % | [![Seite bei 55 %](gl-seite-0550.jpg)](gl-seite-0550.jpg) | [![Übung bei 55 %](gl-0550.jpg)](gl-0550.jpg) |
| 78 % | [![Seite bei 78 %](gl-seite-0780.jpg)](gl-seite-0780.jpg) | [![Übung bei 78 %](gl-0780.jpg)](gl-0780.jpg) |
| 100 % | [![Seite bei 100 %](gl-seite-1000.jpg)](gl-seite-1000.jpg) | [![Übung bei 100 %](gl-1000.jpg)](gl-1000.jpg) |

[Inspektion im Anschluss](gl-inspektion.jpg)

## B08 bis B12 · Hände und Rücklauf

Für das AKM ist die Trommel montiert. Die übrigen Wechsel beginnen mit leerem Serienmagazin. Die letzten drei Aufnahmen zeigen den gedämpften M82 nach einem Schuss bei 120 Simulationsschritten pro Sekunde.

| AKM bei 29 % | AKM bei 53 % | AKM bei 72 % |
|---|---|---|
| [![AKM bei 29 %](akm-0290.jpg)](akm-0290.jpg) | [![AKM bei 53 %](akm-0530.jpg)](akm-0530.jpg) | [![AKM bei 72 %](akm-0720.jpg)](akm-0720.jpg) |

| SG 550 bei 29 % | SG 550 bei 53 % | SG 550 bei 72 % |
|---|---|---|
| [![SG 550 bei 29 %](sg550-0290.jpg)](sg550-0290.jpg) | [![SG 550 bei 53 %](sg550-0530.jpg)](sg550-0530.jpg) | [![SG 550 bei 72 %](sg550-0720.jpg)](sg550-0720.jpg) |

| MP5 bei 17 % | Mini-Uzi bei 17 % | Rotationsdruck bei 32 % |
|---|---|---|
| [![MP5 bei 17 %](mp5-0170.jpg)](mp5-0170.jpg) | [![Mini-Uzi bei 17 %](uzi-0170.jpg)](uzi-0170.jpg) | [![Rotationsdruck bei 32 %](rotation-0320.jpg)](rotation-0320.jpg) |

| MP5 bei 82 % | Mini-Uzi bei 82 % | Rotationsdruck bei 70 % |
|---|---|---|
| [![MP5 bei 82 %](mp5-0820.jpg)](mp5-0820.jpg) | [![Mini-Uzi bei 82 %](uzi-0820.jpg)](uzi-0820.jpg) | [![Rotationsdruck bei 70 %](rotation-0700.jpg)](rotation-0700.jpg) |

| M82 nach einem Takt | M82 nach elf Takten | M82 nach 30 Takten |
|---|---|---|
| [![M82 nach einem Takt](m82-0.jpg)](m82-0.jpg) | [![M82 nach elf Takten](m82-1.jpg)](m82-1.jpg) | [![M82 nach 30 Takten](m82-2.jpg)](m82-2.jpg) |


## B15 · Wrackdarstellung

Der Prüfstand rendert das Kampfpanzermodell aus Kapitel 11 in einer eigenen WebGL-Szene. Für die drei Wrackbilder löst die Probe den Ausfall über `einschlagWagen` aus und setzt die Spieluhr auf den angegebenen Zeitpunkt. Die Bilder belegen das Modellverhalten. Den normalen Kampagnenlauf dokumentiert der [Panzerbericht](../../B14-PANZER.md).

| Intakt | Nach 1 s |
|---|---|
| [![Intakt](panzer-0.jpg)](panzer-0.jpg) | [![Nach 1 s](panzer-1.jpg)](panzer-1.jpg) |

| Nach 31 s | Nach 56 s |
|---|---|
| [![Nach 31 s](panzer-31.jpg)](panzer-31.jpg) | [![Nach 56 s](panzer-56.jpg)](panzer-56.jpg) |
