"""Belagwechsel innerhalb der befestigten AV-Flächen in Huttwil.

Nach ways.py ausführen. Quellen ©swisstopo: SWISSIMAGE 2024, swissALTI3D
2025 und swissSURFACE3D Raster 2023. Keine Textur im Spiel. Die Grundfarbe
je AV-Fläche und grobe Umrisse grösserer Belagwechsel sind Schätzungen.
"""
import argparse
import gzip
import json
from collections import Counter
from contextlib import ExitStack
from math import floor, ceil
from pathlib import Path

import numpy as np
from affine import Affine
from rasterio import features
from rasterio.enums import Resampling
from rasterio.merge import merge
from scipy import ndimage as ndi
from shapely import Polygon, get_parts, set_precision
from shapely.geometry import shape
from trees import OUTPUT, tile


def sample(sources, bounds, layer):
    x, z, u, v = bounds
    files = [sources(i, j, layer)
             for i in range(x // 1000, (u - 1) // 1000 + 1)
             for j in range(z // 1000, (v - 1) // 1000 + 1)]
    field, _ = merge(files, bounds=(2631000+x, 1218000-v, 2631000+u, 1218000-z),
                     res=.5, resampling=Resampling.bilinear)
    return field.astype('float32')


def encode(ring):
    xy = np.rint(np.asarray(ring.coords)[:-1] * 10).astype(int)
    xy[1:] -= xy[:-1]
    return xy.ravel().tolist()


def survey(sources, polygon, patches):
    x, z, u, v = polygon.bounds
    bounds = floor(x)-1, floor(z)-1, ceil(u)+1, ceil(v)+1
    tx = Affine(.5, 0, bounds[0], 0, .5, bounds[1])
    r, g, b = sample(sources, bounds, 0)
    high = (sample(sources, bounds, 1)-sample(sources, bounds, 2))[0]
    mask = features.rasterize([polygon], out_shape=r.shape, transform=tx,
                              dtype='uint8').astype(bool)
    # Kies, alter Belag und dunklerer Asphalt. Dächer, Fahrzeugdächer,
    # tiefe Schatten und Kronen als unbekannt behandeln. Die nähere
    # Umgebung gleicht kleine Lücken aus, grössere behalten den Grundton.
    low = mask & (high < .75) & (high > -.65) & (g > 63) & (g < 215)
    green = (2*g-r-b > np.maximum(12., .13*g)) & (g > .96*r) & (g > b)
    hard = (low & ~green & (abs(r-b) < 32)).astype('float32')
    valid = ndi.gaussian_filter(hard, 2.8)
    shade = ndi.gaussian_filter((.35*r+.45*g+.2*b)*hard, 2.8) / np.maximum(valid, .001)
    ground = shade[valid > .38]
    default = int(np.digitize(np.median(ground), [119, 156])) if ground.size else 1
    kinds = np.where(valid > .36, np.digitize(shade, [119, 156]), default)
    kinds[ndi.uniform_filter((green & low).astype('float32'), 4) > .73] = 3
    for i in range(4):
        if i == default:
            continue
        area = ndi.binary_opening((kinds == i) & mask, iterations=2)
        # Auf die Originalringe zurückschneiden, auch in Innenhöfen.
        for geom, _ in features.shapes(area.astype('uint8'), mask=area, transform=tx):
            p = shape(geom).buffer(0)
            if p.area < (7 if i == 3 else 24):
                continue
            p = p.simplify(.74).intersection(polygon.buffer(-.08))
            for piece in get_parts(set_precision(p, .1)):
                if piece.geom_type == 'Polygon' and piece.area > 6:
                    patches.append([i, encode(piece.exterior),
                                    *(encode(h) for h in piece.interiors if Polygon(h).area > .1)])
    return default


def run(cache):
    layers = [('swissimage-dop10', 2024, '0.1_2056'),
              ('swisssurface3d-raster', 2023, '0.5_2056_5728'),
              ('swissalti3d', 2025, '0.5_2056_5728')]
    ways = json.loads(gzip.decompress((OUTPUT / 'ways.bin').read_bytes()))
    tones, patches, files = [], [], {}
    with ExitStack() as stack:
        def source(i, j, layer):
            key = f'{2631+i}-{1217-j}'
            if (key, layer) not in files:
                files[key, layer] = stack.enter_context(tile(cache, key, *layers[layer]))
            return files[key, layer]

        for kind, *paths in ways['areas']:
            if kind != 'paved':
                continue
            rings = [np.asarray(r).reshape(-1, 2).cumsum(axis=0)/100 for r in paths]
            p = Polygon(rings[0], rings[1:]).buffer(0)
            tones.append(survey(source, p, patches))
    data = dict(version=1, tones=tones, patches=patches)
    raw = json.dumps(data, separators=(',', ':')).encode()
    (OUTPUT / 'platzboden.bin').write_bytes(gzip.compress(raw, mtime=0))
    print(len(tones), Counter(tones), len(patches), Counter(p[0] for p in patches))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, required=True)
    run(parser.parse_args().cache)
