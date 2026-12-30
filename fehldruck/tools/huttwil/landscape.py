"""Flächen und Wege für Huttwil im lokalen X/Z-System, 1 Einheit = 1 m.

Bodenbedeckung, bestockte Flächen und Mauern aus MOPUBE © Kanton Bern.
Strassenachsen aus dem amtlichen Strassenverzeichnis ©swisstopo.
Schätzung für Gärten aus SWISSIMAGE 2024 und Höhendifferenz zwischen
swissSURFACE3D Raster 2023 und swissALTI3D 2025 ©swisstopo.
"""
import argparse
import gzip
import json
from pathlib import Path

import fiona
import numpy as np
import rasterio.features as rf
from affine import Affine
from rasterio.enums import Resampling
from scipy import ndimage as ndi
from shapely import get_parts
from shapely.affinity import affine_transform
from shapely.geometry import box, shape

import labels
from plots import Plots
from trees import tile
from ways import BOUNDS, E, N, OUT, features, parts


def delta(coords):
    # Dezimeter. Die Grundrisse aus ways.bin bleiben zentimetergenau.
    a = b = 0
    values = []
    for x, z, *_ in coords:
        i, j = round(x * 10), round(z * 10)
        if values and i == a and j == b:
            continue
        values.extend([i - a, j - b])
        a, b = i, j
    return values


def encode(poly):
    rings = [delta(r.coords[:-1]) for r in [poly.exterior, *poly.interiors]]
    return [r for r in rings if len(r) >= 6] if len(rings[0]) >= 6 else []


def streets(cache):
    file = labels.source(cache)
    with fiona.open(file, layer='PURE_STR') as streets:
        ids = {r.properties['STR_ESID'] for r in streets.filter(
            where='COM_FOSNR=954 AND STR_OFFICIAL=1 AND STR_STATUS=1')}
    query = 'STR_ESID IN (' + ','.join(map(str, sorted(ids))) + ')'
    with fiona.open(file, layer='PURE_STN') as stn:
        names = {r.properties['STR_ESID']: r.properties['STN_TEXT'] for r in stn.filter(where=query)}
    network = {}
    with fiona.open(file, layer='PURE_LIN') as lines:
        if lines.crs.to_epsg() != 2056:
            raise ValueError('LV95 erforderlich')
        for r in lines.filter(bbox=labels.BOUNDS.bounds):
            name = names.get(r.properties['STR_ESID'])
            if not name:
                continue
            geo = affine_transform(shape(r.geometry), [1, 0, 0, -1, -E, N]).intersection(BOUNDS)
            for line in get_parts(geo):
                if line.length >= 2:
                    network.setdefault(name, []).append(delta(line.simplify(.12).coords))
    return sorted(network.items())


def scan(cache, east, north, gardens, survey):
    key = f'{east}-{north}'
    x, z = (east - 2631)*1000, (1217 - north)*1000
    square = box(x, z, x + 1000, z + 1000)
    transform = Affine(.5, 0, x, 0, .5, z)
    plots = [p for p in gardens if p.intersects(square)]
    with tile(cache, key, 'swisssurface3d-raster', 2023, '0.5_2056_5728') as dom, \
         tile(cache, key, 'swissalti3d', 2025, '0.5_2056_5728') as dtm, \
         tile(cache, key, 'swissimage-dop10', 2024, '0.1_2056') as image:
        if dtm.transform != dom.transform or image.bounds != dtm.bounds:
            raise ValueError('Abweichender Raumbezug ' + key)
        base = dtm.read(1)
        h = dom.read(1) - base
        r, g, b = image.read(out_shape=(3, *h.shape), resampling=Resampling.average).astype('float32')
    yard = (rf.rasterize(plots, out_shape=h.shape, transform=transform, dtype='uint8').astype(bool)
            if plots else np.zeros(h.shape, bool))
    # Erst den Grünanteil im Bild schätzen. Kleine Flecken auf Wegen und
    # in Baumkronen entfernen. Weder RGB-Pixel noch Orthofotos exportieren.
    green = (2*g-r-b > 9) & (g > .88*r) & (g > b*.96)
    vegetation = ndi.gaussian_filter(green.astype('float32'), .83)
    hard = ndi.binary_closing(vegetation < .43, iterations=1) & yard
    paths = []
    for geom, _ in rf.shapes(hard.astype('uint8'), mask=hard, transform=transform):
        p = shape(geom)
        if p.area < 3.5:
            continue
        for simple in parts(p.buffer(0).simplify(.39), 'Polygon'):
            rings = encode(simple)
            if rings:
                paths.append(['yard', *rings])
    # Lage und Höhe einzelner Strauchgruppen im Hausumschwung. Leicht
    # versetzte Stützstellen, keine Büsche aus den Schatten von Gebäuden.
    rise = ndi.uniform_filter(h.clip(-1, 25), 3)
    survey.scan(x, z, np.stack([r, g, b]), h, base, yard, vegetation, plots)
    hedge = (rise > .58) & (rise < 3.45) & (vegetation > .7) & ndi.binary_erosion(yard)
    hedge &= ndi.uniform_filter(hedge.astype('float32'), 3) > .54
    shrubs = []
    for j, i in np.argwhere(hedge):
        if j % 3 or (i+j//3) % 3:
            continue
        shrubs.append([int(4*x+2*i+1), int(4*z+2*j+1), int(round(rise[j, i]*10))])
    # Zusätzliche Kronen ausserhalb der vier bereits importierten Kacheln.
    crowns = []
    if abs(x+500) > 500 or abs(z+500) > 500:
        peaks = ndi.gaussian_filter(h, 1.9)
        roughness = ndi.uniform_filter(abs(h-peaks), 7)
        mask = (peaks > 3.4) & (peaks < 41) & (roughness > .30)
        mask &= ndi.uniform_filter(green.astype('float32'), 8) > .28
        for j, i in np.argwhere(mask & (peaks == ndi.maximum_filter(peaks, size=11))):
            crowns.append([int(x*4+2*i+1), int(z*4+2*j+1), int(round(peaks[j, i]*4))])
    print(key, len(paths), 'Vorplätze,', len(shrubs), 'Sträucher,', len(crowns), 'Kronen', flush=True)
    return paths, shrubs, crowns


def generate(cache, out):
    cache.mkdir(exist_ok=True, parents=True)
    out.mkdir(exist_ok=True, parents=True)
    data = dict(version=2, streets=streets(cache), areas=[], shrubs=[], crowns=[], walls=[])
    gardens = []
    for art, g in features(cache, 'bbf', [8, 10, 11, 13]):
        for p in parts(g, 'Polygon'):
            if art == 11:
                gardens.append(p)
            elif p.area > 5:
                rings = encode(p.simplify(.29))
                if rings:
                    data['areas'].append(['crop' if art == 10 else 'field', *rings])
    for art, g in features(cache, 'eof', [0, 24]):
        for p in parts(g, 'Polygon'):
            if p.area < 1.5:
                continue
            rings = encode(p.simplify(.15 if art == 0 else .38))
            if not rings:
                continue
            if art == 0:
                data['walls'].append(rings)
            else:
                data['areas'].append(['grove', *rings])
    survey = Plots(cache, data)
    tiles = [(e, n) for e in range(2629, 2633) for n in range(1216, 1220)]
    tiles.extend((e, 1215) for e in range(2628, 2634))
    tiles.extend([(2628, 1216), (2628, 1217), (2628, 1218), (2633, 1216), (2633, 1217)])
    # Das nördliche Ende von Ettishäusern und die anschliessenden Felder.
    tiles.extend([(2631, 1220), (2632, 1220)])
    data['tiles'] = []
    for east, north in tiles:
        data['tiles'].append([east - 2631, 1217 - north])
        paths, shrubs, crowns = scan(cache, east, north, gardens, survey)
        data['areas'].extend(paths)
        data['shrubs'].extend(v for v in shrubs if -3200 <= v[0]/4 <= 2800 and -2400 <= v[1]/4 <= 2800)
        data['crowns'].extend([v for v in crowns if -3200 < v[0]/4 < 2800 and -2400 < v[1]/4 < 2800])
    survey.write(out.parent / 'roofsurvey.js')
    print({k:len(v) for k,v in data.items() if k != 'version'})
    if len(data['streets']) < 90 or not data['crowns'] or not data['shrubs']:
        raise ValueError('Unvollständige Daten für das Siedlungsgebiet')
    packed = gzip.compress(json.dumps(data, separators=(',', ':'), ensure_ascii=False).encode(),
                           compresslevel=8, mtime=0)
    (out / 'landscape.bin').write_bytes(packed)
    print(len(packed), 'Bytes')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, required=True)
    parser.add_argument('--out', type=Path, default=OUT)
    args = parser.parse_args()
    generate(args.cache, args.out)
