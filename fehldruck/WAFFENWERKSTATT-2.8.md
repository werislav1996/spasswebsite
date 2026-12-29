# FEHLDRUCK · Waffenwerkstatt 2.8

## Acht Klassiker modernisieren

Öffne **Archiv → 3D-Werkstatt → 2.8 · 8**. Wähle einen der acht Klassiker und klicke auf **Modernisieren**. Die Vorschau zeigt den kompletten Umbau samt Munition. Du kannst jedes Teil ändern und mit **Am Schiessstand testen** sofort ausprobieren. **Übernehmen** speichert den Entwurf für dieses Modell. **Verwerfen** stellt dein bisheriges Profil wieder her.

| Modell | Das kannst du ausprobieren |
| --- | --- |
| Baikal MP-43 | Wähle neben dem breiten Dämpfer auch zwei getrennte Röhren mit Farbringen. Leuchte und Dämpfer kippen beim Öffnen mit den Läufen nach unten. Der dunkle Nussbaumschaft bleibt stehen. |
| Winchester Model 1887 | Der grosse Bügel, das lange Rohr und der kantige Dämpfer sind auch im Paar sichtbar. |
| High Standard Model 10B | Die Leuchte sitzt in der Frontschale. Die breite Dämpferverkleidung folgt dem Umriss der Flinte. |
| MP 40 | Probiere Rotpunkt und Kombimodul mit der phosphatierten Oberfläche oder dem Bronzefinish. Die Drahtstütze bleibt klappbar. |
| StG 44 | Vergleiche das olivfarbene Schienengehäuse mit dem offenen Versuchsrahmen. |
| M1 Garand | Das Prisma sitzt vor dem Laderahmen. Beim letzten Schuss hörst du den ausgeworfenen Clip auch mit Dämpfer. |
| MG 34 | Das Prisma schwenkt mit dem Gurtdeckel. Wechsle zwischen der 50er-Trommel und Gurtkästen für 35 oder 100 Patronen. |
| Colt M1911A1 | Vergleiche den Serienschlitten mit Match, Light, Tactical und Stainless. Der Mikro-Rotpunkt fährt mit dem Schlitten, das Kombimodul bleibt am Rahmen. Dazu passen unter anderem Holz, Gummi oder Leder am Griff. |

Die beiden Akimbo-Flinten starten im modernen Entwurf als Paar. Für das Reflexvisier wähle **Führung → Einzelwaffe**. Im Paar bleibt die Optik gespeichert und ist inaktiv. Alle acht Entwürfe gehören zu den bisherigen 100 Grundmodellen. Fundorte und Meisterschaften bleiben erhalten.

## Licht und Laser

Seit [2.9b und 2.9c](WAFFENWERKSTATT-2.9bc.md) findest du bei 62 Modellen unter **Licht & Laser** die Auswahl **Ohne Modul**, **Laser**, **Taschenlampe** und **Kombimodul**. Bei der 10B heisst die Lampe **Integrierte Leuchte**. Im Einsatz erreichst du dieselbe Auswahl mit **U**.

Der Lichtkegel folgt deinem Blick und erlischt beim Nachladen oder Inspizieren. Bei Akimbo bleibt seine Helligkeit gleich. Nur der Laser verringert die Streuung aus der Hüfte. Nimmst du bei einem Kombimodul den Laser über das Aktionsrad ab, bleibt das Licht an.

## 18 zusätzliche Munitionszuordnungen

| Sorte | Neu wählbar bei |
| --- | --- |
| Feinschrot · 6 | Remington 870, Baikal MP-43, USAS-12, Franchi SPAS-12, AA-12, Kel-Tec KSG |
| Matchpatrone · 5 | Remington 700, Accuracy International AWM, SIG SG 550-1 Sniper, HK G28, SIG SG 550 |
| Unterschall · 3 | SIG Sauer P226, SIG Sauer P229, HK MP5A3 |
| Leuchtspur · 4 | FN Minimi, M60, MG 42, PKM |

Beim Laden eines älteren Spielstands bleiben die bisherigen Vorräte erhalten. Neue Reservefächer starten leer. Nachschub füllt sie im Einsatz auf.

## Nachladen und Vorzeigen

Bei Bullpup-Umbauten führt die rechte Hand den Griff. Der Ellenbogen dreht sich mit der Waffe und lässt dem Magazin hinter dem Griff Platz. Die Stützhand führt lange Magazine seitlich am Schacht vorbei. Doppeltrommeln brauchen einen weiteren Bogen. Bei der AKM dreht sich das Magazin am hinteren Schacht mit einem kürzeren Hebel ein.

Die Haltung gilt auch für die festen hinteren Schächte von AUG, FAMAS, XM25, SIX12, WA 2000 und M95. Beim Wechsel zwischen vorderem und hinterem Schacht geht der Arm bereits vor dem Einsetzen zur Seite. Die Inspektion und die Umbauvorschau nutzen dieselbe Griffhaltung.

Bei der KSG greift die Stützhand die Patrone weiter seitlich. So bleibt beim Einsetzen in beide Röhren die Mitte der Patrone sichtbar.

Zum Vergleichen im Archiv die MP 40 mit Bullpup-Gehäuse und überlangem Magazin oder die AN-94 mit Bullpup-Gehäuse und Doppeltrommel ausrüsten. Am Schiessstand einmal mit Restmunition und einmal leer nachladen.

## Lauf und Anbauteile

- Bei der AN-94 folgen Schalldämpfer und Mündungsbremse dem Rücklauf. Licht, Hitze, Rauch und die Bezugspunkte der Werkstatt bewegen sich mit.
- Bei der Winchester Model 1897 bleibt die Lauföffnung mit Hitzeschutz auch beim kurzen Lauf sichtbar.
- Bei der Barrett M95 bildet die feste Doppelkammerbremse den Abschluss des Laufs.

## Magazine und Nachschub

Die SIG SG 553, die SIG SG 550-1 Sniper und das HK G11 haben durchsichtige Hüllen mit einzeln sichtbaren Patronen. Das längs liegende Magazin der G11 lässt sich besonders gut von oben betrachten. Beim Nachladen auf schmalen Bildschirmen rückt die Kassette weiter in die Bildmitte.

Die Munitionskiste im Druckhaus zählt auch Spezialmunition. Wer bei voller Standardreserve beispielsweise sechs Unterschallpatronen erhält, sieht die Gutschrift und verbraucht die Kiste. Wenn sie gar nichts abgeben kann, bleibt sie stehen.

## Prüfen

Die Befehle im Verzeichnis `fehldruck` ausführen.

- `node tests/werkstatt28-modern.mjs` prüft Entwürfe, Schüsse, Munition, Profilwechsel und die Übernahme älterer Spielstände.
- `node tests/werkstatt28-bild.mjs` prüft beide Hände, die Lichtmodule und die Bewegung von Kipplauf und Gurtdeckel.
- `python -B tests/werkstatt27.py` prüft mit Playwright und Chromium die Werkstatt und den Schiessstand in Desktop- und Handygrösse.
- `node tests/werkstatt28.mjs` vergleicht die Mündungsposition mit der sichtbaren Oberfläche, prüft alle 34 Klarsichtmagazine und misst die Abstände zu Ärmel und Manschette bei 97 Umbauten und 18 Varianten mit festem Heckschacht.
- `node tests/beute.mjs` prüft unter anderem die Munitionskiste bei voller Standardreserve.
- `node tests/waffen41.mjs` prüft den Sichtweg zur Ladung im Quer- und Hochformat.
- `node tests/muendungsbild.mjs` vergleicht die Schussdarstellung von Handkamera und Spielwelt.
