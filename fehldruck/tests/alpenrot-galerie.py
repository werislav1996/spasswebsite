"""Statische Auswertung der WebGL-Vergleiche, auch über file:// lesbar.

Erwartet zwei Aufnahmeserien in vorher/ und nachher/ unterhalb des Arguments.
Die weiteren Tests liefern optionale Serien für Adlerauge und die Bewegung.
"""
import argparse
import csv
import json
from pathlib import Path
from shutil import copyfile
from statistics import median
from subprocess import run

ZIEL = Path(__file__).resolve().parents[1] / 'previews' / 'alpenrot-2412'
STUFEN = ('ultra', 'low')
STAENDE = ('vorher', 'nachher')
PLAN = ('01', '02', '03', '04', '05', '06', '07', '13', '08', '09', '10', '11', '12')
VERGLEICH = ('p', 'ziel', 'fov', 'format', 'szene', 'phase')


# Die Webfassung benötigt Sharp nur beim Packen. Die Originale bleiben
# für den Abgleich der Kameras und die lokale Auswertung unverändert.
webbilder = None


def kopie(quelle, ziel, pfad):
    datei = ziel / pfad
    datei.parent.mkdir(parents=True, exist_ok=True)
    if webbilder is not None and datei.suffix in ('.jpg', '.png'):
        ausgabe = datei.with_suffix('.avif')
        webbilder[str(ausgabe)] = str((quelle / pfad).resolve())
        return ausgabe.relative_to(ziel).as_posix()
    copyfile(quelle / pfad, datei)
    return pfad


def serie(quelle, ziel):
    bilder = {}
    werte = []
    auswahl = sorted(p.stem[:-6] for p in (quelle / 'nachher').glob('*-ultra.json'))
    assert {name[:2] for name in auswahl} == set(PLAN)
    for name in auswahl:
        blick = bilder[name] = {}
        for stufe in STUFEN:
            messung = blick[stufe] = []
            for stand in STAENDE:
                pfad = f'{stand}/{name}-{stufe}'
                b = json.loads((quelle / (pfad + '.json')).read_text(encoding='utf8'))
                assert b['format'] == [960, 540] and len(b['ms']) == 3, pfad
                for k in VERGLEICH:
                    assert blick.setdefault(k, b[k]) == b[k], (pfad, k, blick[k], b[k])
                messung.append([b['calls'], b['triangles'], median(b['ms'])])
                kopie(quelle, ziel, pfad + '.jpg')
                werte.append([PLAN.index(name[:2]) + 1, name, stufe, stand, *b['p'], *b['ziel'],
                              b['fov'], *b['format'], b['phase'], b['szene'], *messung[-1], *b['ms']])
    with (ziel / 'messungen.csv').open('w', encoding='utf8', newline='') as f:
        tab = csv.writer(f, lineterminator='\n')
        tab.writerow(['Rang', 'Blick', 'Qualitaet', 'Stand', 'x', 'y', 'z', 'Ziel_x', 'Ziel_y', 'Ziel_z',
                      'FOV', 'Breite', 'Hoehe', 'Abschnitt', 'Szene', 'Aufrufe', 'Dreiecke',
                      'Median_ms', 'Bild_1_ms', 'Bild_2_ms', 'Bild_3_ms'])
        tab.writerows(werte)
    for stufe in STUFEN:
        for stand in range(2):
            saetze = [v[stufe][stand] for v in bilder.values()]
            print(stufe, STAENDE[stand], 'n', len(saetze), 'Median Aufrufe, Dreiecke, ms',
                  [round(median(z), 3) for z in zip(*saetze)])
    return bilder


def extras(quelle, ziel):
    paare = []

    def paar(name, links, rechts, a='Vorher', b='Nachher'):
        paare.append([name, kopie(quelle, ziel, links + '.jpg'), kopie(quelle, ziel, rechts + '.jpg'), a, b])

    if (quelle / 'evakuierung').is_dir():
        for ort in ['Start', 'Visier', 'VisierNord', 'West', 'Ost']:
            paar('Tal · ' + ort, 'evakuierung/vorher/' + ort, 'evakuierung/nachher/' + ort)
        for ort in ['West', 'Ost']:
            basis = 'evakuierung/nachher/' + ort
            paar(ort + ' · Anflug', basis, basis + '-Anflug', 'Vor dem Einsatz', 'Anflug')
            paar(ort + ' · Rückzug', basis + '-Abzug', basis + '-Entfernt', 'Abdrehen', 'Abgeflogen')
        paar('Techniker · Schutz', 'evakuierung/nachher/Perron', 'evakuierung/nachher/Verlust',
             'Am Perron', 'Nach Verlust')
        paar('Techniker · Neustart', 'evakuierung/nachher/Niederlage', 'evakuierung/nachher/Neustart',
             'Letzter Verlust', 'Neustart')
        for stand in STAENDE:
            kopie(quelle, ziel, f'evakuierung/{stand}/zustand.json')
    if (quelle / 'predator').is_dir():
        for bild, titel in [('freigabe', 'Freigabe'), ('kurs', 'Lenkung'), ('kontakt', 'Kontakt'),
                            ('verfehlt', 'Verfehlt'), ('zurueck', 'Zurück am Pult')]:
            paar('Predator · ' + titel, 'predator/vorher/' + bild, 'predator/nachher/' + bild)
        for breite in [1120, 800, 640]:
            paar(f'Fussziel · {breite} px', f'predator/nachher/figur-{breite}',
                 f'predator/nachher/boost-{breite}', 'Erfassung', 'Boost')
        for format_, modus in [('740x360', 'Touch'), ('1440x900', 'Maus')]:
            basis = 'predator/interaktiv/' + format_ + '-normal'
            paar(modus + ' · ' + format_, basis + '-west', basis + '-boost', 'Westkamera', 'Boost')
    if (quelle / 'evakuierung/werkhof').is_dir():
        for modus, a, b in [('Maus', 'Normal', 'Boost'), ('Gamepad', 'RT', 'Pad-Boost'),
                            ('Touch', 'Touch-Anflug', 'Touch-Boost')]:
            links, rechts = [kopie(quelle, ziel, f'evakuierung/werkhof/Werkhof-{k}.png') for k in (a, b)]
            paare.append(['Werkhof West · ' + modus, links, rechts, 'Anflug', 'Boost'])
    if (quelle / 'evakuierung/nachher/Hauptmenue.jpg').is_file():
        basis = 'evakuierung/nachher/'
        paar('Adlerauge · Kapitelwahl', basis + 'Hauptmenue', basis + 'Kapitel', 'Hauptmenü', 'Kapitelwahl')
        paar('Adlerauge · Einstieg', basis + 'Waffenwahl', basis + 'Einstieg', 'Ausgabe', 'Am Tor')
    if (quelle / 'evakuierung/oberalp/nach').is_dir():
        basis = 'evakuierung/oberalp/nach/'
        for l, r, a, b in [('platz', 'mitte', 'Platz', 'Aufstieg'), ('wagen', 'tafel', 'Gondel', 'Tafel'),
                           ('deck', 'grat', 'Helideck', 'Grat'), ('gratmitte', 'gratende', 'Anflug', 'Überflug')]:
            paar('Oberalp · ' + a + ' und ' + b, basis + l, basis + r, a, b)
    return paare


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('quelle', type=Path)
    parser.add_argument('--avif', action='store_true', help='Webbilder für die Veröffentlichung mit Sharp packen')
    args = parser.parse_args()
    if args.avif:
        webbilder = {}
    ZIEL.mkdir(parents=True, exist_ok=True)
    daten = dict(bilder=serie(args.quelle, ZIEL), extras=extras(args.quelle, ZIEL), bewegung=[])
    for pfad in sorted((args.quelle / 'bewegung').glob('*-ultra-0.jpg')):
        name = pfad.stem[:-8]
        for stufe in STUFEN:
            for i in range(5):
                kopie(args.quelle, ZIEL, f'bewegung/{name}-{stufe}-{i}.jpg')
        daten['bewegung'].append(name)
    if webbilder is not None:
        run(['node', str(Path(__file__).with_name('alpenrot-avif.cjs'))],
            input=json.dumps(webbilder).encode('utf8'), check=True)
        daten['endung'] = 'avif'
    print('Zusatzpaare', len(daten['extras']), 'Bewegungsfolgen', len(daten['bewegung']))
    (ZIEL / 'bilder.js').write_text('const daten = ' + json.dumps(daten, ensure_ascii=False,
                                    separators=(', ', ': ')) + '\n', encoding='utf8')
