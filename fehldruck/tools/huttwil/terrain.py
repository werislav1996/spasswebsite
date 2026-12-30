"""Huttwil – swissALTI3D ©swisstopo (LV95/LN02), Python 3.10+, numpy, Pillow.

python terrain.py --cache /tmp/fehldruck/terrain
Die Rohdaten und STAC-Kataloge bleiben ausserhalb der Spielauslieferung.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import gzip
import hashlib
import json
from pathlib import Path
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

import numpy as np
from PIL import Image

STAC = "https://data.geo.admin.ch/api/stac/v1/collections/ch.swisstopo.swissalti3d/items"
AGENT = "FEHLDRUCK-Huttwil/1.0 (https://github.com/werislav1996/spasswebsite)"
OUT = Path(__file__).resolve().parents[2] / "huttwil" / "data"
E, N, H = 2631000, 1218000, 640
REGION = (-3200, -2400, 2800, 2800, 4)
CENTRE = (-1200, -1000, 1200, 800, 1)
# Die Randstreifen verwenden die gleichen Zentimeterwerte an den Nähten.
EAST = (1200, -1000, 1800, 800, 1)
NORTH = (200, -2400, 1800, -1000, 1)
WEST = (-2400, -1000, -1200, 1800, 1)
NORTHWEST = (-2400, -1400, 200, -1000, 1)
TILES = [(1, CENTRE), ('east', EAST), ('north', NORTH), ('west', WEST), ('northwest', NORTHWEST)]


def download(url, dest, checksum=None):
    def valid(data):
        return checksum is None or ("1220" + hashlib.sha256(data).hexdigest()) == checksum.lower()

    if dest.exists() and valid(dest.read_bytes()):
        return dest
    for attempt in range(4):
        try:
            with urlopen(Request(url, headers={"User-Agent": AGENT}), timeout=120) as res:
                data = res.read()
            if not valid(data):
                raise ValueError(f"Ungültige STAC-Prüfsumme für {dest}")
            dest.write_bytes(data)
            print(dest.name, len(data), flush=True)
            return dest
        except (HTTPError, URLError, TimeoutError) as err:
            if attempt == 3 or isinstance(err, HTTPError) and err.code not in (429, 500, 502, 503, 504):
                raise
            time.sleep(2 ** (attempt + 1))


def geotiffs(cache):
    # Stand 2025. Am Ostrand (2633-1218) blieb die letzte Ausgabe von 2022.
    assets = {}
    for year, bbox in ((2025, "7.801,47.082,7.884,47.14"), (2022, "7.873,47.112,7.884,47.121")):
        dates = f"{year}-01-01T00:00:00Z/{year}-12-31T23:59:59Z"
        url = f"{STAC}?bbox={bbox}&datetime={dates}&limit=100"
        doc = download(url, cache / f"stac-{year}.json")
        for item in json.loads(doc.read_bytes())["features"]:
            assets.update(item["assets"])
    jobs = {}
    for i in range(2627, 2634):
        for j in range(1215, 1221):
            year = 2022 if (i, j) == (2633, 1218) else 2025
            fine = ((2628 <= i <= 2632 and 1217 <= j <= 1219)
                    or (2628 <= i <= 2629 and j == 1216)
                    or (2631 <= i <= 2632 and j == 1220))
            for step in ([2, 0.5] if fine else [2]):
                name = f"swissalti3d_{year}_{i}-{j}_{step}_2056_5728.tif"
                asset = assets[name]
                jobs[i, j, step] = asset["href"], cache / name, asset["file:checksum"]
    with ThreadPoolExecutor(max_workers=3) as pool:
        return dict(zip(jobs.keys(), pool.map(lambda j: download(*j), jobs.values())))


def grid(files, bounds):
    x0, z0, x1, z1, step = bounds
    pixel = step / 2
    tiles = [(i, j, p) for (i, j, resolution), p in files.items() if resolution == pixel]
    west = min(i for i, _, _ in tiles)
    north = max(j for _, j, _ in tiles) + 1
    size = int(1000 / pixel)
    nx = max(i for i, _, _ in tiles) - west + 1
    nz = north - min(j for _, j, _ in tiles)
    raster = np.full((size * nz, size * nx), np.nan, dtype=np.float32)
    for i, j, file in tiles:
        with Image.open(file) as tiff:
            if (tiff.mode != "F" or tiff.size != (size, size)
                    or tiff.tag_v2[33550][:2] != (pixel, pixel)
                    or tiff.tag_v2[33922][3:5] != (i * 1000, (j + 1) * 1000)):
                raise ValueError(f"Falsche Lage oder Auflösung für {file}")
            u = (i - west) * size
            v = (north - j - 1) * size
            raster[v:v + size, u:u + size] = np.asarray(tiff)

    # Die Messwerte liegen im Zentrum der Rasterzellen. Die Spielstützpunkte
    # auf ganzen Metern liegen genau zwischen den vier benachbarten Werten.
    u = int((E + x0 - west * 1000) / pixel)
    v = int((north * 1000 - N + z0) / pixel)
    width = (x1 - x0) // step + 1
    depth = (z1 - z0) // step + 1
    sample = raster[v - 1:v - 1 + 2 * depth, u - 1:u - 1 + 2 * width]
    heights = sample.reshape(depth, 2, width, 2).mean(axis=(1, 3), dtype=np.float64)
    cm = np.rint((heights - H) * 100)
    if not (np.isfinite(cm).all() and abs(cm).max() < 32768):
        raise ValueError("Fehlende oder nicht darstellbare Daten")
    return cm.astype("<i2")


def encode(cm, step, out):
    # Kreuzdifferenzen kleiner als eine Höheneinheit komprimieren besonders gut.
    delta = cm.copy()
    delta[1:] -= cm[:-1]
    delta[:, 1:] -= delta[:, :-1].copy()
    data = gzip.compress(delta.astype("<i2").tobytes(), compresslevel=7, mtime=0)
    (out / f"terrain-{step}.bin").write_bytes(data)
    print(f"terrain-{step}: {cm.shape}  {H+cm.min()/100:.2f} – {H+cm.max()/100:.2f} m ü. M.  {len(data)} Bytes")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, default=Path.home() / ".cache/fehldruck/terrain")
    parser.add_argument("--out", type=Path, default=OUT)
    args = parser.parse_args()
    args.cache.mkdir(exist_ok=True, parents=True)
    args.out.mkdir(exist_ok=True, parents=True)
    files = geotiffs(args.cache)
    for label, bounds in [(4, REGION), *TILES]:
        encode(grid(files, bounds), label, args.out)


if __name__ == "__main__":
    main()
