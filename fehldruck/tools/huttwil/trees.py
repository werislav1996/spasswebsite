"""Baumkronen aus swissSURFACE3D Raster und swissALTI3D, Farbe aus SWISSIMAGE.
Liest die vier zentralen Alti-Kacheln von terrain.py aus dem Cache.
Die Spitzen sind Schätzungen. Antennen, Dachkanten und Vegetation sind nicht
in allen Fällen trennbar. Gebäude und Verkehrsflächen werden im Spiel geprüft.
"""
import argparse
import json
import subprocess
from pathlib import Path

import numpy as np
import rasterio
from rasterio.enums import Resampling
from scipy import ndimage as ndi

OUTPUT = Path(__file__).resolve().parents[2] / 'huttwil' / 'data'


def tile(cache, key, layer, year, suffix):
    item = f'{layer}_{year}_{key}'
    filename = f'{item}_{suffix}.tif'
    out = cache / filename
    if not out.exists():
        url = f'https://data.geo.admin.ch/ch.swisstopo.{layer}/{item}/{filename}'
        temp = out.with_suffix('.tmp')
        subprocess.run(['curl', '-fsSL', '-A', 'Fehldruck/1.0 (https://github.com/werislav1996/spasswebsite)',
                        '--retry', '3', '-o', str(temp), url], check=True)
        temp.replace(out)
    return rasterio.open(out)


def peaks(cache, east, north):
    key = f'{east}-{north}'
    with tile(cache, key, 'swisssurface3d-raster', 2023, '0.5_2056_5728') as dom, \
         tile(cache, key, 'swissalti3d', 2025, '0.5_2056_5728') as dtm, \
         tile(cache, key, 'swissimage-dop10', 2024, '0.1_2056') as image:
        if dtm.transform != dom.transform or image.bounds != dtm.bounds:
            raise ValueError('Abweichender Raumbezug ' + key)
        h = dom.read(1) - dtm.read(1)
        r, g, b = image.read(out_shape=(3, *h.shape), resampling=Resampling.average).astype('float32')
    # Echte, begrünte Kronen von glatten Flächen (z.B. Dächern) unterscheiden.
    green = ndi.uniform_filter((2*g-r-b > 10).astype('float32'), 8)
    tops = ndi.gaussian_filter(h, 1.9)
    roughness = ndi.uniform_filter(abs(h - tops), 7)
    mask = (tops > 3.4) & (tops < 41) & (green > .28) & (roughness > .30)
    points = np.argwhere(mask & (tops == ndi.maximum_filter(tops, size=11)))
    for j, i in points:
        yield [int((east - 2631) * 4000 + 2*i + 1), int((1217 - north) * 4000 + 2*j + 1),
               int(round(tops[j, i] * 4))]


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--cache', type=Path, required=True)
    args = p.parse_args()
    args.cache.mkdir(exist_ok=True, parents=True)
    trees = [pt for e in (2630, 2631) for n in (1217, 1218) for pt in peaks(args.cache, e, n)]
    if not trees:
        raise ValueError('Keine Baumkronen gefunden')
    OUTPUT.mkdir(exist_ok=True, parents=True)
    (OUTPUT / 'trees.json').write_text(json.dumps(trees, separators=(',', ':'))+'\n')
    print(len(trees), 'Baumkronen im zentralen Ausschnitt')
