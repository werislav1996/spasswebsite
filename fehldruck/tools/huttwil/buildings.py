"""Huttwil aus swissBUILDINGS3D 3.0 Beta (CityGML 2.0), ©swisstopo.

Aufruf im Repository mit Python 3, numpy, lxml und shapely >=2:
    python3 fehldruck/tools/huttwil/buildings.py --cache /tmp/huttwil-buildings
Die Datenstände und SHA-256-Prüfsummen kommen aus der STAC-Sammlung
ch.swisstopo.swissbuildings3d_3_0. Die Rohdaten gehören nicht ins Repository.
"""
import argparse
import gzip
import hashlib
from pathlib import Path
import struct
import tempfile
import urllib.request
import zipfile

from lxml import etree
import numpy as np
import shapely

PRODUCT = 'swissbuildings3d_3_0'
BASE = 'https://data.geo.admin.ch/ch.swisstopo.' + PRODUCT
TILES = {
    '2024_1128-43': '51a5315562c5e21da0d9f5afad815a10819687c0d316bf3b8e3792e104402c0a',
    '2024_1148-21': 'cba0c67eea9ec0b87335030bff720e30e6ba7126c728c429e5cd52804cc0e0f6',
    '2024_1128-44': 'c4ac7f7613b91f7b4981b1eeb057bc2b52dc20ceda5abe8946da15edb59c5759',
    '2024_1148-22': '272abb01823bdfd5748ed0e7fe09c3d4c4888d43d3623dde229c6741b5e1a6fa',
    '2021_1128-34': 'e9dd96863c3fde7001670220d365707dda81b60f5f3bea3d6d0147bc6f98117a',
    '2021_1148-12': '728ccfe455594aab1700ee5bde8d22dc3a22e5c72821a80e3338c0ea01c0afd7',
}
DEST = Path(__file__).resolve().parents[2] / 'huttwil/data/buildings.bin'
# Ost, Höhe, Nord in LV95/LN02. Die positive Spiel-Z-Achse weist nach Süden.
ORIGIN = [2631000, 640, 1218000]
XMIN, ZMIN, XMAX, ZMAX = -3200, -2400, 2800, 2800


def source(cache, tile):
    stem = f'{PRODUCT}_{tile}'
    filename = f'{stem}_2056_5728.citygml.zip'
    target = cache / filename
    if not target.is_file():
        request = urllib.request.Request(f'{BASE}/{stem}/{filename}', headers={
            'User-Agent': 'Fehldruck/1 (https://github.com/werislav1996/spasswebsite)'})
        with urllib.request.urlopen(request, timeout=120) as response:
            data = response.read()
    else:
        data = target.read_bytes()
    if hashlib.sha256(data).hexdigest() != TILES[tile]:
        raise ValueError(f'STAC-Prüfsumme stimmt nicht für {target}')
    if not target.is_file():
        target.write_bytes(data)
    return zipfile.ZipFile(target)


def triangles(building, name):
    # Die gelieferten Einzeloberflächen sind bereits trianguliert. lod2Solid
    # enthält auch die Unterseiten der Dachüberstände und würde Flächen doppeln.
    text = ' '.join(p.text for part in building.iter('{*}' + name)
                    for p in part.iter('{*}posList'))
    if not text:
        return np.empty((0, 3, 3), dtype=np.int32)
    raw = np.fromstring(text, sep=' ').reshape((-1, 4, 3))
    if not np.array_equal(raw[:, 0], raw[:, 3]):
        raise ValueError('Neue CityGML-Geometrie ohne geschlossenen Dreiecksring')
    points = (raw[:, :3, [0, 2, 1]] - ORIGIN) * [100, 100, -100]
    coords = np.rint(points).astype(np.int64)
    # Sehr schmale Splitter können beim Runden auf Zentimeter kollabieren.
    a, b, c = coords.transpose(1, 0, 2)
    return coords[np.cross(b - a, c - a).any(axis=1)]


def footprints(ground):
    if not len(ground):
        return []
    # Dreiecke zu Aussenringen vereinigen. Dachüberstände bleiben passierbar.
    poly = shapely.union_all(shapely.polygons(ground[:, :, [0, 2]]), grid_size=1)
    result = []
    for piece in shapely.get_parts(shapely.normalize(poly)):
        if piece.geom_type == 'Polygon' and piece.area > 0:
            result.append(np.asarray(piece.exterior.coords, dtype=np.int32)[:-1])
    return result


def encode(building):
    roofs = triangles(building, 'RoofSurface')
    if not len(roofs):
        # Das CityGML liefert ein Flugdach in zwei Datensätzen derselben GML-ID.
        # Diese Kopie enthält nur das Solid, daneben stehen die echten Dachflächen.
        if building.findtext('./*[@name="OBJEKTART"]/{*}value') == 'Flugdach':
            return None
        raise ValueError('Objekt ohne Dach')
    x, _, z = roofs.min(axis=(0, 1))
    X, _, Z = roofs.max(axis=(0, 1))
    if x > XMAX * 100 or X < XMIN * 100 or z > ZMAX * 100 or Z < ZMIN * 100:
        return None
    uid = building.get('{http://www.opengis.net/gml}id')
    egid = building.findtext('./*[@name="EGID"]/{*}value')
    # Offene Perrondächer und andere Bauten ohne EGID werden über die
    # ersten sieben Hexziffern ihrer GML-ID im negativen Bereich adressiert.
    key = int(egid) if egid else -int(uid[3:10], 16)
    walls = triangles(building, 'WallSurface')
    ground = triangles(building, 'GroundSurface')
    rings = footprints(ground)
    if len(walls) and not rings:
        raise ValueError(f'Fehlender Grundriss {key}')

    # HWB1 ist little-endian. Pro Haus ein Index für Wände und Dächer.
    # X und Z relativ zur Nordwestecke des Hauses, alle Längen in Zentimetern.
    xyz = np.concatenate((walls, roofs)).reshape((-1, 3))
    merged = np.concatenate((xyz, ground.reshape((-1, 3))))
    x0, _, z0 = merged.min(axis=0)
    xyz -= [x0, 0, z0]
    if np.abs(xyz[:, 1]).max() > 32767 or xyz[:, [0, 2]].max() > 65535:
        raise ValueError(f'Ausdehnung von {key} überschreitet HWB1')
    points, indices = np.unique(xyz, axis=0, return_inverse=True)
    ix = '<u2' if len(points) > 256 else 'u1'
    data = bytearray(struct.pack('<iiiHHHH', key, x0, z0, len(points), len(walls), len(roofs), len(rings)))
    data += points.astype('<u2').tobytes()
    data += indices.astype(ix).tobytes()
    for ring in rings:
        local = ring - [x0, z0]
        if local.min() < 0 or local.max() > 65535:
            raise ValueError(f'Grundriss von {key} überschreitet HWB1')
        data += struct.pack('<H', len(local)) + local.astype('<u2').tobytes()
    return key, data


def generate(cache, dest):
    cache.mkdir(parents=True, exist_ok=True)
    buildings = {}
    extra = {}
    for tile in TILES:
        with source(cache, tile) as zip_file, zip_file.open(zip_file.namelist()[0]) as stream:
            for _, obj in etree.iterparse(stream, tag='{*}Building', resolve_entities=False):
                encoded = encode(obj)
                if not encoded and obj.find('.//{*}RoofSurface') is None:
                    uid = obj.get('{http://www.opengis.net/gml}id')
                    extra[-int(uid[3:10], 16)] = int(obj.findtext('./*[@name="EGID"]/{*}value'))
                obj.clear()
                if encoded:
                    key, data = encoded
                    if key in buildings and buildings[key] != data:
                        raise ValueError(f'Widersprüchliche Gebäude-ID {key}')
                    buildings[key] = data
        print(tile, len(buildings), 'Bauten bisher', flush=True)
    for fallback, egid in extra.items():
        # Getrenntes Flugdach anhand der gemeinsamen GML-ID zuordnen.
        data = buildings.pop(fallback)
        struct.pack_into('<i', data, 0, egid)
        buildings[egid] = data
    if not buildings:
        raise ValueError('Keine Gebäude')
    dest.parent.mkdir(parents=True, exist_ok=True)
    packed = struct.pack('<4sI', b'HWB1', len(buildings))
    packed += b''.join(buildings[key] for key in sorted(buildings))
    dest.write_bytes(gzip.compress(packed, compresslevel=7, mtime=0))
    print(dest, dest.stat().st_size, 'Bytes')


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('--cache', type=Path, default=Path(tempfile.gettempdir()) / 'huttwil-buildings')
    args.add_argument('--out', type=Path, default=DEST)
    options = args.parse_args()
    generate(options.cache, options.out)
