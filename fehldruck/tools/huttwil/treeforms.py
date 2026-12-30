"""Schätzt die Breite und den Habitus der bereits importierten Kronen.

Nach trees.py und landscape.py ausführen. Grundlage sind swissSURFACE3D
Raster 2023, swissALTI3D 2025 und SWISSIMAGE 2024 ©swisstopo. Das Ergebnis
ist kein Artenkataster. Hangschatten, Nachbarbäume und Aufnahmemonat
beeinflussen den Farbwert und die Ausdehnung der sichtbaren Krone.
"""
import argparse
import gzip
import json
from collections import defaultdict
from pathlib import Path

import numpy as np
from rasterio.enums import Resampling
from trees import OUTPUT, tile


def profile(cache, key, points):
    with tile(cache, key, 'swisssurface3d-raster', 2023, '0.5_2056_5728') as dom, \
         tile(cache, key, 'swissalti3d', 2025, '0.5_2056_5728') as dtm, \
         tile(cache, key, 'swissimage-dop10', 2024, '0.1_2056') as image:
        if dtm.transform != dom.transform or image.bounds != dtm.bounds:
            raise ValueError(key)
        heights = dom.read(1) - dtm.read(1)
        r, g, b = image.read(out_shape=(3, *heights.shape), resampling=Resampling.bilinear).astype('float32')

    # Zwölf Speichen bis zum ersten deutlichen Höhenabfall. Am Kachelrand
    # nur Richtungen mit genügend Messpunkten für die Quantile benutzen.
    angle = np.arange(12)[:, None] * np.pi / 6
    radius = np.arange(1, 15, dtype=float) * .5
    dx = np.rint(np.cos(angle) * radius * 2).astype(int)
    dz = np.rint(np.sin(angle) * radius * 2).astype(int)
    _, e, s, h = np.array(points).T
    i = (e % 4000 // 2)[:, None, None] + dx
    j = (s % 4000 // 2)[:, None, None] + dz
    valid = (i >= 0) & (i < 2000) & (j >= 0) & (j < 2000)
    ij = j.clip(0, 1999), i.clip(0, 1999)
    rel = heights[ij] * 4 / h[:, None, None]
    # Benachbarte höhere Wipfel nicht zur selben Krone zählen.
    crown = (rel > .55) & (rel < 1.30) & valid
    extent = np.logical_and.accumulate(crown, axis=2).sum(2)
    width = np.quantile(extent, .55, axis=1)
    shoulder = ((rel > .84) & crown).sum(2)
    breadth = np.median(shoulder, axis=1) / np.maximum(width, 1)
    mask = crown & (radius <= 2.5)
    lum = (g[ij] * mask).sum((1, 2)) / np.maximum(mask.sum((1, 2)), 1)
    warmth = ((r[ij] - b[ij]) * mask).sum((1, 2)) / np.maximum(mask.sum((1, 2)), 1)
    # 4 Bit Radius in Halbmeterstufen, 2 Bit Form, 2 Bit Laubton.
    tone = np.digitize(lum + warmth * .58, [70, 96, 122])
    shape = np.digitize(breadth, [.34, .55, .77])
    return (width.round().clip(1, 14).astype(int) + 16 * shape + 64 * tone).tolist()


def run(cache):
    central = json.loads((OUTPUT / 'trees.json').read_text())
    regional = json.loads(gzip.decompress((OUTPUT / 'landscape.bin').read_bytes()))['crowns']
    groups = defaultdict(list)
    for i, (e, s, h) in enumerate(central + regional):
        key = f'{2631 + e // 4000}-{1217 - s // 4000}'
        groups[key].append((i, e, s, h))
    forms = [0] * (len(central) + len(regional))
    for key, points in sorted(groups.items()):
        for (i, *_), value in zip(points, profile(cache, key, points)):
            forms[i] = value
        print(key, len(points), flush=True)
    data = dict(version=1, central=len(central), profiles=forms)
    raw = json.dumps(data, separators=(',', ':')).encode()
    (OUTPUT / 'treeforms.bin').write_bytes(gzip.compress(raw, mtime=0))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, required=True)
    run(parser.parse_args().cache)
