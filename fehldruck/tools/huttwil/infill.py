"""Gebäude, deren Umriss in der amtlichen Vermessung (MOPUBE BBF 0,
Kanton Bern) bereits vorliegt, aber im CityGML fehlt. Firstachsen und
Dachformen nach SWISSIMAGE 2024. Höhen in Metern über 640 m aus
swissSURFACE3D 2023 oder bei neueren Dächern rekonstruiert. ©swisstopo.
Ausnahme Ahornweg 4: Fläche und Lage aus dem GWR, Form angenähert.
"""
import gzip
import json
import numpy as np
import shapely as geo
import pyarrow.compute as pc
import pyarrow.parquet as pq
from shapely.affinity import affine_transform
from shapely.geometry.polygon import orient
from ways import E, N, parts, source

# EGID: Unterkante Sockel, Traufe, First und Richtung des Firsts in Grad.
# Die kleinen Bauten sind Garagen oder Schöpfe, keine Wohngebäude.
HOUSES = {
    192094875: (49, 62.62, 64.85, 8.2),  # Ahornweg 4, schmaler Hangbau
    191751631: (29, 37.35, 40.35, -3.76),  # Blumenweg 1
    191751712: (29, 37.43, 40.38, -3.77),  # 3a
    191751711: (29, 37.41, 40.42, -3.78),  # 3b
    191954336: (20, 29.78, 31.53, 15.45),  # Fluhstrasse 7
    191975918: (20, 30.77, 33.04, 15.43),
    191988631: (19, 31.34, 33.22, 15.36),
    191976828: (21, 32.13, 34.58, 14.96),
    191975815: (36, 47.91, 49.94, 17.94),  # Alpenstrasse 52, 58
    191979776: (39, 49.11, 51.14, 17.77),
    # Diese zwei älteren Luftbildausschnitte zeigen noch Wiese.
    192062198: (60, 72.88, 75.11, 32.84),  # Lindenstrasse 30
    192051436: (28, 40.63, 40.63, -3.8),   # Tscharandistrasse 16
    # Dählenweg 3 und 10. Die zwei Doppelhäuser 14 und 16 sind auf dem
    # Orthofoto im Bau. Dachhöhen nach der Hanglage und dem Nachbarhaus.
    191971162: (68, 77.24, 80.04, 17.18),
    191946922: (71, 79.91, 81.26, 40.87),
    191984127: (70, 80.98, 82.55, 35.91),
    191984128: (70, 80.98, 82.55, 35.91),
    191984125: (70, 80.78, 82.35, 32.83),
    191984126: (70, 80.78, 82.35, 32.83),
}
SHEDS = {
    502116866: (29, 34.37, 34.37, 80.32),    # Lerchenweg 6a
    502117082: (63, 68.22, 68.94, -25.72),   # Ettishäusern 8b
    502117088: (59, 62.84, 63.14, -49.80),   # 12a
    502116916: (31, 36.49, 37.66, -82.81),   # Hübeliwaldweg 16a
    190620668: (26, 31.07, 31.32, 22.60),    # Rüttistaldenstrasse 14a
    191776774: (13, 20.06, 22.55, 87.16),    # 8d
    192088708: (13, 25.52, 25.52, 0),        # Silos 8h und 8g
    192088709: (13, 25.52, 25.52, 0),
    502117110: (10, 15.20, 15.86, 65.44),    # Eichenweg 1b
    192100783: (64, 69.61, 69.61, 3.21),     # Ahornweg 11b
    191864491: (26, 32.23, 33.03, -3.9),  # Blumenweg 12b
    192044784: (25, 31.4, 31.4, 14.9),    # Fluhstrasse 13a
    502116584: (16, 23.45, 23.45, 0),     # Tscharandistrasse 6a
    502116965: (3, 8.46, 8.46, 0),        # Hohlenstrasse 17a
    502116872: (-21, -14.43, -14.43, 0),  # Langenthalstrasse 39a
    191947468: (-4, 2.9, 2.9, 0),         # Bernstrasse 38a
}
COMPLETED = {-104944613: 191674026, -47559601: 191674027, -23833526: 191674028}


def mesh(egid, polygon):
    bottom, eave, ridge, angle = (HOUSES | SHEDS)[egid]
    ring = np.asarray(orient(polygon, sign=-1).exterior.coords)[:-1, :2]
    a = np.radians(angle)
    along = np.array([np.cos(a), np.sin(a)])
    across = np.array([-np.sin(a), np.cos(a)])
    depth = ring @ across
    centre = (depth.min()+depth.max())/2
    slope = 2*(ridge-eave)/np.ptp(depth)

    def point(p):
        return [p[0], ridge-slope*abs(p@across-centre), p[1]]

    walls, roofs = [], []
    # Auch geteilte Giebel bleiben mit dem Dach fluchtend.
    for p, q in zip(ring, np.roll(ring, -1, axis=0)):
        u, v = p@across-centre, q@across-centre
        edges = [p, q]
        if u*v < 0 and slope > 0:
            edges.insert(1, p+(q-p)*u/(u-v))
        for x, y in zip(edges, edges[1:]):
            l, r = [x[0], bottom, x[1]], [y[0], bottom, y[1]]
            walls.extend([l, r, point(x), point(x), r, point(y)])
    # Beim Verschnitt bleiben auch die Rücksprünge an der Gartenseite frei.
    cover = polygon.buffer(.37 if slope else .13, join_style='mitre')
    # Der kleine Dachüberstand endet an der gemeinsamen Trennwand.
    # Die beiden Hälften teilen sich First- und Traufhöhe.
    if egid in (191984125, 191984126, 191984127, 191984128):
        cut = np.argmax(np.linalg.norm(np.roll(ring, -1, axis=0)-ring, axis=1))
        side = (ring[(cut+1)%len(ring)]-ring[cut])
        side = side/np.linalg.norm(side)
        inward = np.array([side[1], -side[0]])
        if np.dot(inward,np.mean(ring,axis=0)-ring[cut]) < 0:
            inward = -inward
        half = geo.Polygon([ring[cut]+side*x+inward*z for x,z in
                            [(-30,0),(30,0),(30,30),(-30,30)]])
        cover = cover.intersection(half)
    mid = across*centre+along*np.mean(ring@along)
    for sign in (-1, 1):
        strip = geo.Polygon([mid+along*x+across*v*sign for x, v in
                             [(-80, 0), (80, 0), (80, 80), (-80, 80)]])
        for p in parts(cover.intersection(strip), 'Polygon'):
            for tri in geo.get_parts(geo.constrained_delaunay_triangles(p)):
                roofs.extend(point(v) for v in np.asarray(orient(tri, -1).exterior.coords)[:3])
    cm = lambda pts: np.rint(np.array(pts).ravel()*100).astype(int).tolist()
    return [egid, egid in HOUSES, cm(ring), cm(walls), cm(roofs)]


def add(cache, out, bodies):
    for old, new in COMPLETED.items():
        if old in bodies and new not in bodies:
            bodies[new] = bodies.pop(old)
    ids = sorted((HOUSES.keys() | SHEDS.keys()) - bodies.keys())
    table = pq.read_table(source(cache, 'bbf'), columns=['gwr_egid', 'geometry'],
                          filters=(pc.field('art') == 0) & pc.field('gwr_egid').isin(ids))
    items = []
    for row in table.sort_by('gwr_egid').to_pylist():
        i = row['gwr_egid']
        poly = geo.force_2d(geo.from_wkb(row['geometry']))
        p = affine_transform(poly, [1, 0, 0, -1, -E, N])
        if p.geom_type != 'Polygon' or not p.is_valid or i in bodies:
            raise ValueError(f'Grundriss prüfen {i}')
        bodies[i] = [p]
        items.append(mesh(i, p))
    # Der Vermessung nachführen, sobald die amtliche Kontur vorliegt.
    # GWR Huttwil, EGID 192094875, Stand 30.12.2026. 92 m², 2 Geschosse.
    # Ausrichtung wie am Ahornweg. Der Adresspunkt liegt an der Ostseite.
    i = 192094875
    if i in ids and i not in bodies:
        angle = np.radians(HOUSES[i][-1])
        c, s = np.cos(angle), np.sin(angle)
        w, d = 7.90/2, 92/7.90/2
        p = geo.Polygon([(857.241+c*x-s*z, -510.900+s*x+c*z)
                         for x,z in [(-w,-d),(-w,d),(w,d),(w,-d)]])
        bodies[i] = [p]
        items.append(mesh(i,p))
    if len(items) != len(ids):
        raise ValueError('Ergänzende Gebäude fehlen')
    raw = json.dumps(dict(version=1, items=items), separators=(',', ':')).encode()
    (out/'infill.bin').write_bytes(gzip.compress(raw, mtime=0))
