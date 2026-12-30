"""Zugänge und Vorgärten an den Strassen 11 bis 90 des Rundgangs.

Amtliches Gebäudeadressverzeichnis, SWISSIMAGE 2024, swissALTI3D 2025
und swissSURFACE3D 2023 ©swisstopo. Gartenflächen der amtlichen Vermessung
vereinfacht © Kanton Bern. Auslieferung nur als Umrisse und Stützpunkte.
"""
import argparse
import infill
from homes import VERIFIED
import csv
import gzip
import json
from collections import defaultdict
from contextlib import ExitStack
from pathlib import Path
from zipfile import ZipFile

import numpy as np
import rasterio.features as rf
from affine import Affine
from rasterio.enums import Resampling
from rasterio.windows import Window
from scipy import ndimage as ndi
import shapely as geo
from shapely.geometry import shape

from entrances import NAME, huttwil, source
from landscape import encode
from plots import buildings
from trees import tile
from ways import OUT, features, parts

STREETS = ('Spitalstrasse', 'Mühleweg', 'Eriswilstrasse', 'Pappelweg',
           'Allmendstrasse', 'Thomasbodenstrasse', 'Dornackerweg', 'Schultheissenstrasse',
           'Flurweg', 'Heimstrasse', 'Südstrasse', 'Höhenweg', 'Meisenweg',
           'Sonnhaldenstrasse', 'Floraweg', 'Sonneggstrasse',
           'Weidweg', 'Alpenstrasse', 'Blumenweg', 'Mühlerain', 'Moosstrasse', 'Fluhstrasse',
           'Bergstrasse', 'Krummackerweg', 'Hohlenstrasse', 'Tscharandistrasse', 'Walkestrasse',
           'Haldenstrasse', 'Bernstrasse', 'Langenthalstrasse', 'Lindenstrasse', 'Bubenbergstrasse',
           'Ettishäusern', 'Rainweg', 'Rüttistaldenstrasse', 'Dählenweg', 'Nelkenweg',
           'Eichenweg', 'Lerchenweg', 'Ahornweg', 'Hirschmattstrasse', 'Weierackerweg',
           'Birkenweg', 'Signalstrasse', 'Burgstrasse', 'Rosenweg', 'Hübeliwaldweg', 'Friloweg',
           'Weierhausstrasse', 'Fiechtenstrasse', 'Industriestrasse', 'Ibachstrasse',
           'Feldstrasse', 'Brückenstrasse', 'Alte Rohrbachstrasse', 'Ziegelbachstrasse',
           'Gartenstrasse', 'Kammernwaldstrasse', 'Thülboden', 'Hubweg',
           'Roggenweg', 'Weierhaus', 'Kornstrasse', 'Ringstrasse',
           'Lochmühleweg', 'Silostrasse', 'Neuhausstrasse', 'Wiesenstrasse',
           'Buchenweg', 'Schwende', 'Häbernbadstrasse', 'Rotbachweg',
           'Tannenweg', 'Fiechtenberg', 'Bäch', 'Fiechtenmühle',
           'Heirihüsli', 'Feldmoos', 'Widisberg', 'Huttwilwald')


def addresses(cache, ids):
    found = []
    with ZipFile(source(cache)) as archive, archive.open(NAME) as file:
        for row in csv.DictReader(huttwil(file), delimiter=';'):
            street, nr = row['STN_LABEL'], row['ADR_NUMBER']
            if (street not in STREETS or not nr or row['COM_FOSNR'] != '954'
                    or row['ADR_STATUS'] != 'real' or (row['ADR_OFFICIAL'] != 'true' and int(row['BDG_EGID']) not in VERIFIED)):
                continue
            i = int(row['BDG_EGID'])
            if i not in ids:
                continue
            x = round(float(row['ADR_EASTING']) - 2631000, 2)
            z = round(1218000 - float(row['ADR_NORTHING']), 2)
            found.append([i, STREETS.index(street), nr, x, z])
    return sorted(found)


def scan(ortho, dom, alti, i, j, tx, tz, patch, areas, beds):
    # 100 m pro Block plus ein kleiner Rand für die Nachbarschaftsfilter.
    left, top = max(0, i*100-3), max(0, j*100-3)
    w, h = min(1000, i*100+103)-left, min(1000, j*100+103)-top
    ox, oz = tx+left, tz+top
    transform = Affine(.2, 0, ox, 0, .2, oz)
    actual = geo.box(tx+100*i, tz+100*j, tx+100*i+100, tz+100*j+100)
    size = (h*5, w*5)
    mask = rf.rasterize([patch], out_shape=size, transform=transform, dtype='uint8').astype(bool)
    rgb = ortho.read(window=Window(left*10, top*10, w*10, h*10),
                     out_shape=(3, *size), resampling=Resampling.average)
    r, g, b = rgb.astype('float32')
    win = Window(left*2, top*2, w*2, h*2)
    rise = dom.read(1, window=win, out_shape=size)-alti.read(1, window=win, out_shape=size)
    # Auch im Halbschatten grün. Schmale Plattenwege im Rasen bleiben
    # sichtbar. Eine Krone darf keine fiktive Abstellfläche auslösen.
    green = (2*g-r-b > np.maximum(6., .076*g)) & (g > .89*r) & (g > .948*b)
    plants = ndi.gaussian_filter(green.astype('float32'), 1.04)
    stone = (plants < .41) & (rise < 2.2) & mask
    stone = ndi.binary_closing(stone) & mask
    colour = ndi.gaussian_filter((r+g+b)/3, 1.5)
    wide = ndi.maximum_filter(ndi.distance_transform_edt(stone), 12) > 6.5
    # Einfahrten, schmale Wege und helle Kiesplätze unterscheiden. Das
    # Baumaterial ist eine Farbinterpretation, keine Vermessungsklasse.
    kinds = np.where(wide, np.where(colour > 149, 3, 2), 1)
    typ = ndi.median_filter(kinds.astype('uint8'), size=5)
    for polygon, value in rf.shapes(typ, mask=stone, transform=transform):
        poly = shape(polygon)
        if poly.area < 1.75:
            continue
        p = poly.buffer(0).simplify(.17).intersection(actual)
        for piece in parts(p, 'Polygon'):
            if piece.area > .72:
                areas[int(value)].append(piece)
    # Farbige, leicht erhabene Pflanzsäume an der Garten- oder Wegkante.
    # Den Übergang auf die Seite der Grünfläche legen.
    edge = ndi.distance_transform_edt(~stone)
    flower = mask & (plants > .64) & (rise > .13) & (rise < .88) & (edge > 1.6) & (edge < 6.4)
    fill = ndi.uniform_filter(flower.astype('float32'), size=5)
    for a, c in np.argwhere(flower & (fill > .44) & (fill == ndi.maximum_filter(fill, size=7))):
        x, z = ox+c*.2+.1, oz+a*.2+.1
        if not (tx+100*i <= x < tx+100*i+100 and tz+100*j <= z < tz+100*j+100):
            continue
        if any((x-p[0])**2+(z-p[1])**2 < .78**2 for p in beds[-85:]):
            continue
        beds.append([round(x, 1), round(z, 1), round(float(rise[a, c]), 2)])


def generate(cache, out):
    cache.mkdir(parents=True, exist_ok=True)
    out.mkdir(parents=True, exist_ok=True)
    bodies = {n: [geo.Polygon(r).buffer(0) for r in rings] for n, _, rings in buildings() if rings}
    infill.add(cache, out, bodies)
    entries = addresses(cache, bodies)
    neighbourhood = geo.union_all([p.buffer(15, quad_segs=3)
                                   for i in sorted({r[0] for r in entries}) for p in bodies[i]])
    gardens = geo.union_all([part for _, g in features(cache, 'bbf', [11])
                            for part in parts(g, 'Polygon') if part.intersects(neighbourhood)])
    gardens = gardens.intersection(neighbourhood)
    geo.prepare(gardens)
    areas, beds = defaultdict(list), []
    l, n, r, s = gardens.bounds
    for tx in range(int(l//1000)*1000, int(r)+1, 1000):
        for tz in range(int(n//1000)*1000, int(s)+1, 1000):
            if not gardens.intersects(geo.box(tx, tz, tx+1000, tz+1000)):
                continue
            key = f'{2631+tx//1000}-{1217-tz//1000}'
            print('Gärten', key, flush=True)
            with ExitStack() as files:
                ortho = files.enter_context(tile(cache, key, 'swissimage-dop10', 2024, '0.1_2056'))
                dom = files.enter_context(tile(cache, key, 'swisssurface3d-raster', 2023, '0.5_2056_5728'))
                alti = files.enter_context(tile(cache, key, 'swissalti3d', 2025, '0.5_2056_5728'))
                if ortho.bounds != alti.bounds or alti.transform != dom.transform:
                    raise ValueError('Abweichender Raumbezug '+key)
                for i in range(10):
                    for j in range(10):
                        x, z = tx+i*100, tz+j*100
                        cell = geo.box(x-3, z-3, x+103, z+103)
                        if gardens.intersects(cell):
                            scan(ortho, dom, alti, i, j, tx, tz, gardens.intersection(cell), areas, beds)
    paths = []
    for tag, polys in [(0, [gardens]), *sorted(areas.items())]:
        # Erst nach dem Verknüpfen der Kachelgrenzen die Konturen glätten.
        for p in parts(geo.union_all(polys).simplify(.17), 'Polygon'):
            rings = encode(p)
            if rings and p.area > 1.:
                paths.append([tag, *rings])
    data = dict(version=1, streets=STREETS, entries=entries, paths=paths, beds=beds)
    packed = gzip.compress(json.dumps(data, ensure_ascii=False, separators=(',', ':')).encode(), mtime=0)
    (out / 'quarters.bin').write_bytes(packed)
    print('Adressen', len(entries), 'Gartenflächen und Wege', len(paths),
          'Pflanzpunkte', len(beds), 'Bytes', len(packed))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, default=Path.home()/'.cache/fehldruck/quarters')
    parser.add_argument('--out', type=Path, default=OUT)
    args = parser.parse_args()
    generate(args.cache, args.out)
