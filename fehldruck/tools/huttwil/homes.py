"""Amtliche Wohngebäudeeingänge in der gesamten Gemeinde Huttwil.

Gleicher Download wie bei entrances.py. Nur die EGID und lokale Koordinaten
der Eingänge werden exportiert. Mehrere Eingänge eines Hauses bleiben erhalten.
"""
import argparse
from collections import defaultdict
import csv
from pathlib import Path
import tempfile
from zipfile import ZipFile

from entrances import NAME, huttwil, source

OUT = Path(__file__).resolve().parents[2] / 'huttwil/homepoints.js'


# Zusätzliche reale, als nicht offiziell markierte Eingänge. Nur bei
# bestätigtem Abgleich von EGID, Berner Grundriss und Gebäude im Modell.
VERIFIED = {191674026, 191674027, 191674028, 191674029, 191674030, 191674031, 191674032,
            191954336, 191975918, 191988631, 191976828, 191975815, 191979776,
            191971162, 191946922, 191984127, 191984128, 191984125, 191984126,
            1441973, 1440966, 9017481,
            1440901, 1440913, 1441370, 1441389, 1441398, 1441411,
            191968325, 191968328, 191968990, 191990499, 191996591, 192002585,
            192005121, 192088715, 192088716, 192088718,
            1441304, 1441321, 1441770, 1441771, 1441772, 190200846,
            191946375, 191982542, 192031574}


def generate(cache, out):
    points = defaultdict(list)
    with ZipFile(source(cache)) as archive, archive.open(NAME) as handle:
        for row in csv.DictReader(huttwil(handle), delimiter=';'):
            if (row['COM_FOSNR'] != '954' or row['ADR_STATUS'] != 'real'
                    or (row['ADR_OFFICIAL'] != 'true' and int(row['BDG_EGID']) not in VERIFIED)
                    or row['BDG_CATEGORY'] not in {'residential', 'other_residential', 'partly_residential'}):
                continue
            x = round(float(row['ADR_EASTING']) - 2631000, 2)
            z = round(1218000 - float(row['ADR_NORTHING']), 2)
            if -3200 <= x <= 2800 and -2400 <= z <= 2800:
                points[int(row['BDG_EGID'])].append((x, z))
    if not points:
        raise ValueError('Keine Wohngebäude gefunden')
    lines = ['// Amtliches Verzeichnis der Gebäudeadressen ©swisstopo.',
             '// EGID und lokale X/Z-Paare. Neu erzeugen mit tools/huttwil/homes.py.',
             'export const homepoints={']
    for egid, doors in sorted(points.items()):
        coords = ','.join(f'{x},{z}' for x, z in sorted(doors))
        lines.append(f' {egid}:[{coords}],')
    out.write_text('\n'.join(lines + ['}', '']), encoding='utf-8')
    print(len(points), 'Wohngebäude,', sum(map(len, points.values())), 'Eingänge')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, default=Path(tempfile.gettempdir()) / 'huttwil-addresses')
    parser.add_argument('--out', type=Path, default=OUT)
    args = parser.parse_args()
    generate(args.cache, args.out)
