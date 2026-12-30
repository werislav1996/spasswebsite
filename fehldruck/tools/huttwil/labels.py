"""Schriftpositionen im Huttwiler Ortsplan. Benötigt Fiona und Shapely 2.

Quelle ©swisstopo, Amtliches Strassenverzeichnis (LV95). Die Ausgabe in
data/labels.json enthält nur die Strassen der Gemeinde Huttwil (BFS 954).
Für eine Aktualisierung einen frischen Cache verwenden. Originaldatei vom
30.12.2026, SHA-256 7eda33be381814197c8a8dca3262b1a52a4798782b941ae50d56745f25904edf.
"""
import argparse
import json
import math
from pathlib import Path
import shutil
import tempfile
import urllib.request

import fiona
from shapely import box, get_parts
from shapely.geometry import shape

URL = ('https://data.geo.admin.ch/ch.swisstopo.amtliches-strassenverzeichnis/'
       'amtliches-strassenverzeichnis_ch/amtliches-strassenverzeichnis_ch_2056.gdb.zip')
OUT = Path(__file__).resolve().parents[2] / 'huttwil/data/labels.json'
BOUNDS = box(2627800, 1215200, 2633800, 1220400)


def source(cache):
    file = cache / 'streetlines.gdb.zip'
    if not file.exists():
        cache.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(URL, headers={
            'User-Agent': 'Fehldruck/1 (https://github.com/werislav1996/spasswebsite)'})
        tmp = file.with_suffix('.part')
        with urllib.request.urlopen(req, timeout=180) as src, tmp.open('wb') as out:
            shutil.copyfileobj(src, out)
        tmp.replace(file)
    return 'zip://' + str(file.resolve())


def anchors(line):
    """Pro Abschnitt einen geraden Platz und seine lesbare Richtung finden."""
    n = math.ceil(line.length / 90)
    span = line.length / n
    radius = min(27, span * .3)
    for i in range(n):
        candidates = []
        for t in (.5, .4, .6, .3, .7):
            d = (i + t) * span
            a, b = line.interpolate(d - radius), line.interpolate(d + radius)
            score = a.distance(b) / (2 * radius) - abs(t - .5) * .04
            angle = math.atan2(a.y - b.y, b.x - a.x)
            readable = (angle + math.pi / 2) % math.pi - math.pi / 2
            p = line.interpolate(d)
            candidates.append((score, round(p.x - 2631000, 1), round(1218000 - p.y, 1), round(readable, 3)))
        yield max(candidates)[1:]


def generate(cache, out):
    file = source(cache)
    with fiona.open(file, layer='PURE_STR') as roads:
        ids = {row.properties['STR_ESID'] for row in roads.filter(
            where='COM_FOSNR=954 AND STR_OFFICIAL=1 AND STR_STATUS=1')}
    if not ids:
        raise ValueError('Gemeinde Huttwil im Strassenverzeichnis nicht gefunden')
    query = 'STR_ESID IN (' + ','.join(map(str, sorted(ids))) + ')'
    with fiona.open(file, layer='PURE_STN') as streets:
        names = {row.properties['STR_ESID']: row.properties['STN_TEXT']
                 for row in streets.filter(where=query)}
    rows = []
    with fiona.open(file, layer='PURE_LIN') as lines:
        if lines.crs.to_epsg() != 2056:
            raise ValueError('Strassenachsen müssen in LV95 vorliegen')
        for row in lines.filter(bbox=BOUNDS.bounds):
            key = row.properties['STR_ESID']
            if key not in ids:
                continue
            geom = shape(row.geometry).intersection(BOUNDS)
            segments = sorted(get_parts(geom), key=lambda p: -p.length)
            points = [p for line in segments if line.length >= 15 for p in anchors(line)]
            if points:
                rows.append((names[key], round(geom.length), points))
    if not {'Bahnhofstrasse', 'Marktgasse', 'Hofmattstrasse'} <= {r[0] for r in rows}:
        raise ValueError('Zentrumsachsen fehlen')
    rows.sort(key=lambda row: (-row[1], row[0]))
    out.parent.mkdir(exist_ok=True, parents=True)
    out.write_text(json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(len(rows), 'Strassen,', sum(len(row[2]) for row in rows), 'Schriftpositionen')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, default=Path(tempfile.gettempdir()) / 'huttwil-labels')
    parser.add_argument('--out', type=Path, default=OUT)
    args = parser.parse_args()
    generate(args.cache, args.out)
