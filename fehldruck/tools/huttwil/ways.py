"""Huttwil: Bodenbedeckung, Perrons und Gleisachsen in LV95.

Amtliche Vermessung vereinfacht © Amt für Geoinformation des Kantons Bern.
https://www.agi.dij.be.ch/de/start/geoportal/geodaten/detail.html?type=geoproduct&code=MOPUBE

Python 3.10+, shapely >= 2, pyarrow >= 14. Der öffentliche GeoParquet-Download
wird regelmässig aktualisiert. Für identische Ergebnisse denselben Cache nutzen.
"""
from argparse import ArgumentParser
import gzip
import hashlib
import json
from pathlib import Path
import shutil
from urllib.request import Request, urlopen

import pyarrow.compute as pc
import pyarrow.parquet as pq
import shapely as geo
from shapely.affinity import affine_transform
from shapely.geometry import box

BASE = "https://geofiles.be.ch/geoportal/pub/download/MOPUBE/mopube_{}.parquet"
CREDIT = "Amtliche Vermessung vereinfacht © Amt für Geoinformation des Kantons Bern"
OUT = Path(__file__).resolve().parents[2] / "huttwil" / "data"
E, N = 2631000, 1218000
BOUNDS = box(-3200, -2400, 2800, 2800)
# Flächenarten der Bodenbedeckung (BBF).
COVER = {11: "garden", 17: "forest", 6: "water", 14: "water", 15: "water",
         7: "paved", 4: "rail", 1: "road", 2: "walk", 3: "island"}


def source(cache, key):
    dest = cache / (key + ".parquet")
    if not dest.exists():
        request = Request(BASE.format(key), headers={
            "User-Agent": "FEHLDRUCK-Huttwil/1.0 (https://github.com/werislav1996/spasswebsite)"
        })
        tmp = dest.with_suffix(".part")
        with urlopen(request, timeout=180) as response, tmp.open("wb") as out:
            shutil.copyfileobj(response, out)
        pq.read_schema(tmp)
        tmp.replace(dest)
    digest = hashlib.sha256()
    with dest.open("rb") as file:
        for block in iter(lambda: file.read(1024 * 1024), b""):
            digest.update(block)
    print(key, "sha256", digest.hexdigest(), flush=True)
    return dest


def features(cache, key, kinds):
    w, n, e, s = BOUNDS.bounds
    # GeoParquet nutzt E/N. Das Spiel verwendet X nach Osten und Z nach Süden.
    x0, y0, x1, y1 = [pc.field(("bbox", name)) for name in ("min_x", "min_y", "max_x", "max_y")]
    where = ((x0 <= E + e) & (y0 <= N - n) & (x1 >= E + w) & (y1 >= N - s)
             & pc.field("art").isin(list(kinds)))
    data = pq.read_table(source(cache, key), columns=["objectid", "art", "geometry"],
                         filters=where).sort_by("objectid").to_pydict()
    for art, wkb in zip(data["art"], data["geometry"]):
        g = affine_transform(geo.from_wkb(wkb), [1, 0, 0, -1, -E, N])
        if not g.is_valid:
            g = geo.make_valid(g)
        yield art, g.intersection(BOUNDS)


def parts(g, kind):
    if g.is_empty:
        return
    if g.geom_type == kind:
        yield g
    elif hasattr(g, "geoms"):
        for part in g.geoms:
            yield from parts(part, kind)


def encode(points):
    """Erster Punkt absolut, Folgewert als Zentimeterdifferenz."""
    x = z = 0
    values = []
    for px, pz in points:
        nx, nz = round(px * 100), round(pz * 100)
        values.extend((nx - x, nz - z))
        x, z = nx, nz
    return values


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, default=Path.home() / ".cache/fehldruck/ways")
    parser.add_argument("--out", type=Path, default=OUT)
    args = parser.parse_args()
    args.cache.mkdir(exist_ok=True, parents=True)
    args.out.mkdir(exist_ok=True, parents=True)
    areas = {name: [] for name in ("garden", "forest", "water", "paved", "rail",
                                   "path", "road", "walk", "island", "platform")}
    tracks = []
    for art, geom in features(args.cache, "bbf", COVER):
        areas[COVER[art]].extend(parts(geom, "Polygon"))
    for art, geom in features(args.cache, "eof", [7]):
        areas["platform"].extend(parts(geom, "Polygon"))
    for art, geom in features(args.cache, "eol", [25, 26, 29]):
        if art == 29:
            tracks.extend(parts(geom, "LineString"))
        else:
            # Rinnsale und schmale Wege sind als Achsen vermessen. Nur ihre
            # Darstellungsbreite ist eine Annahme (0.5 m bzw. 1.1 m).
            strip = geom.buffer(.25 if art == 25 else .55, quad_segs=2, join_style="mitre")
            areas["water" if art == 25 else "path"].extend(parts(strip.intersection(BOUNDS), "Polygon"))

    # Nur den gemeinsamen Rand zur Fahrbahn als Bordstein zeichnen.
    roads = geo.union_all(areas["road"])
    curbs = []
    for a in areas["walk"] + areas["island"]:
        shared = geo.line_merge(roads.boundary.intersection(a.boundary))
        curbs.extend(g for g in parts(shared, "LineString") if g.length > .3)

    data = {"version": 1, "source": CREDIT, "areas": [], "tracks": [], "curbs": []}
    for style, polys in areas.items():
        for poly in polys:
            # Auf den Zentimeter runden, sehr kleine Splitter entfallen.
            for part in parts(geo.set_precision(poly, .01), "Polygon"):
                rings = [encode(r.coords[:-1]) for r in [part.exterior, *part.interiors]]
                data["areas"].append([style, *rings])
        print(style, len(polys), f"{sum(p.area for p in polys):,.0f} m²")
    for name, lines in [("tracks", tracks), ("curbs", curbs)]:
        for line in lines:
            if line.length > .01:
                data[name].append(encode(line.coords))
        print(name, len(data[name]), f"{sum(p.length for p in lines):,.1f} m")

    if not (data["tracks"] and data["curbs"] and all(areas.values())):
        raise ValueError("Unvollständige Vermessung")
    source_data = json.dumps(data, separators=(",", ":"), ensure_ascii=False).encode()
    packed = gzip.compress(source_data, compresslevel=7, mtime=0)
    print("ways.bin", len(packed), "Bytes")
    (args.out / "ways.bin").write_bytes(packed)


if __name__ == "__main__":
    main()
