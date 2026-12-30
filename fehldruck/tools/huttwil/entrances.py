"""Huttwil, Eingänge der Hauptgebäude entlang des Rundgangs.

Amtliches Verzeichnis der Gebäudeadressen ©swisstopo, LV95. Originaldatei
vom 30.12.2026, SHA-256 90fa67e03b241c5698fdd6c0bf14f048339f68253cf5eafcfe84abe1693f8421.
Für eine neue Ausgabe einen frischen Cache verwenden.
"""
import argparse
import csv
from datetime import datetime
from pathlib import Path
import re
import shutil
import tempfile
import urllib.request
from zipfile import ZipFile

NAME = 'amtliches-gebaeudeadressverzeichnis_ch_2056.csv'
URL = ('https://data.geo.admin.ch/ch.swisstopo.amtliches-gebaeudeadressverzeichnis/'
       'amtliches-gebaeudeadressverzeichnis_ch/' + NAME + '.zip')
OUT = Path(__file__).resolve().parents[2] / 'huttwil/entrances.js'
ROUTE = {'Bahnhofstrasse': (1, 44, {'3a', '29a'}), 'Marktgasse': (1, 17, {'7a', '7b'}),
         'Brunnenplatz': (6, 18, set())}


def source(cache):
    file = cache / 'adr.zip'
    if not file.exists():
        cache.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(URL, headers={
            'User-Agent': 'Fehldruck/1 (https://github.com/werislav1996/spasswebsite)'})
        tmp = file.with_suffix('.part')
        with urllib.request.urlopen(req, timeout=240) as src, tmp.open('wb') as dst:
            shutil.copyfileobj(src, dst)
        tmp.replace(file)
    return file


def huttwil(file):
    # In der nationalen Datei nur die Zeilen der Gemeinde BFS 954 dekodieren.
    yield next(file).decode('utf-8-sig')
    for row in file:
        if b';954;Huttwil;' in row:
            yield row.decode('utf-8')


def generate(cache, out):
    archive = source(cache)
    date = datetime.fromtimestamp(archive.stat().st_mtime).strftime('%d.%m.%Y')
    points = {}
    with ZipFile(archive) as zf, zf.open(NAME) as file:
        for row in csv.DictReader(huttwil(file), delimiter=';'):
            street, num = row['STN_LABEL'], row['ADR_NUMBER']
            if street not in ROUTE or row['COM_FOSNR'] != '954' or row['ADR_STATUS'] != 'real':
                continue
            first, last, extra = ROUTE[street]
            if num not in extra and not (num.isdecimal() and first <= int(num) <= last):
                continue
            egid = int(row['BDG_EGID'])
            if egid in points:
                raise ValueError(f'Mehrere Zugänge zu EGID {egid}, Zuordnung prüfen')
            x = round(float(row['ADR_EASTING']) - 2631000, 3)
            z = round(1218000 - float(row['ADR_NORTHING']), 3)
            points[egid] = (street, int(re.match(r'\d+', num)[0]), f' {egid}:[{x},{z}], // {street} {num}')
    if {p[0] for p in points.values()} != set(ROUTE):
        raise ValueError('Strassen im Verzeichnis unvollständig')
    rows = [f'// Amtliches Verzeichnis der Gebäudeadressen ©swisstopo, {date}.',
            '// LV95 am Gebäudeeingang, in lokale X/Z-Meter umgerechnet. Die EGID',
            '// verknüpft die Tür mit dem Gebäude, nicht mit einem bestimmten Betrieb.',
            'export const entrances={']
    rows.extend(line for _, _, line in sorted(points.values(), key=lambda item: item[:2]))
    out.write_text('\n'.join(rows + ['}', '']), encoding='utf-8')
    print(len(points), 'Gebäudeeingänge')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, default=Path(tempfile.gettempdir()) / 'huttwil-addresses')
    parser.add_argument('--out', type=Path, default=OUT)
    args = parser.parse_args()
    generate(args.cache, args.out)
