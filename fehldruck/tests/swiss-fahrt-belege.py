"""Originale aus den getrennten Aufnahmeordnern für die lokale Galerie auswählen."""
from argparse import ArgumentParser
from pathlib import Path
import json
from shutil import copyfile

ordner = Path(__file__).resolve().parents[1] / 'previews' / 'fahrt'
p = ArgumentParser()
p.add_argument('vergleich', type=Path, help='Verzeichnis mit vor/ und nach/')
quelle = p.parse_args().vergleich
ordner.mkdir(exist_ok=True, parents=True)
szenen = [
    ('03', 'Uferstrasse', 'ufer', '28 s ab Parkrampe · Testkamera links hinter dem Spieler'),
    ('03', 'Milchhof', '03-fahrt-car2-sek-29', '29 s ab Werkhof · zweite Fahrt auf der Landstrasse'),
    ('06', 'Querendes Boot', '06-fahrt-heli-sek-36', '36 s ab Abheben · Blick aus der Seitentür'),
    ('06', 'Felsnase', '06-fahrt-heli-sek-73', '73 s ab Abheben · Flugstrecke und Blickrichtung haben sich geändert'),
    ('09', 'Gondel', '09-fahrt-gondel-sek-12', '12 s nach dem Einstieg · unveränderte Seilbahn'),
    ('09', 'Führungsheli', '09-fahrt-heli-sek-22', '22 s ab Abheben · Blick aus der Seitentür'),
    ('10', 'Rollweg', 'rollweg', 'Erstes Bild der Fernstation · Crew und Westhangar'),
    ('10', 'Abwehr', '10-fahrt-ac-sek-2', '2 s im Orbit · Testfahrer folgt der jeweils offenen Aufgabe'),
    ('11', 'Montage', 'montage', 'Vor dem Einsteigen · Testkamera am Hallenboden'),
    ('11', 'Richtstand', 'sitz', '2 s nach Platznahme · Blick auf die Messstrecke'),
    ('11', 'Werkring', '11-fahrt-tank-sek-16', '16 s nach Platznahme · Testfahrer folgt dem ersten erreichbaren Gegner'),
    ('11', 'Glasdach', 'glasdach', 'Nach dem Aussteigen · dieselbe Testkamera am Heck'),
]
filme = [
    ('03', 'Verfolger am Ufer', 'film/uferfahrt', 'Testkamera · zwei Wagen auf getrennten Spuren'),
    ('06', 'Geschütz und Lafette', 'heli/06-lafette', 'Testkamera · Lager, Hände und Laufbündel'),
    ('09', 'Haupt- und Heckrotor', 'heli/09-rotor', 'Testkamera · eigener Heli bei der Passüberquerung'),
    ('10', 'Angriff auf den Rollweg', 'film/abwehr', 'Erste Zielaufnahme und schwerer Schuss'),
    ('10', 'Drei Brennweiten', 'film/zoom', 'Der Blick folgt dem Dienstwagen vom Vorfeld zur Bucht'),
    ('10', 'Nachladen im Wechsel', 'film/laden', 'Schwer, vier Sprengschüsse und Minigun mit zwei laufenden Ladeuhren'),
    ('10', 'Rückzug in den Hangar', 'platz/crew', '5° Nahsicht · Aussteigen und Laufbewegung der Crew'),
    ('11', 'Ketten und Turm', 'film/ketten', 'Testkamera · bremsen, zurücksetzen, schwenken, feuern und auf der Stelle drehen'),
]
for n, name, key, text in szenen:
    for zeit in ['vor', 'nach']:
        for w, art in [(1366, 'desktop'), (844, 'touch')]:
            src = quelle / zeit / (art if '-fahrt-' in key else 'film') / f'{key}-{w}.jpg'
            copyfile(src, ordner / f'{zeit}-{key}-{w}.jpg')
for n, name, key, text in filme:
    copyfile(quelle / 'nach' / (key+'.webm'), ordner / (Path(key).name+'.webm'))
for w in [1366, 844]:
    for key in ['frei', 'kante', 'dach']:
        copyfile(quelle/'nach'/'film'/f'{key}-{w}.jpg', ordner/f'{key}-{w}.jpg')
    for key in ['bedienung-ac', 'nach-abbruch']:
        copyfile(quelle/'nach'/'bedienung'/f'10-{key}-{w}.jpg', ordner/f'{key}-{w}.jpg')
    copyfile(quelle/'nach'/'platz'/f'crew-{w}-045.jpg', ordner/f'crew-{w}.jpg')
daten = {'szenen': szenen, 'filme': [[n, name, Path(key).name, text] for n, name, key, text in filme]}
(ordner/'reihe.js').write_text('const reihe='+json.dumps(daten, indent=1, ensure_ascii=False)+'\n', 'utf8')
print(len(szenen)*2, 'Bildpaare,', len(filme), 'Kurzfilme')
