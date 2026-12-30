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
    192031574: (-26, -16.56, -14.04, 19.66),  # Tannenweg 4, Ersatzbau 2024
    191982542: (-13, -2.31, -2.31, 0),  # Silostrasse 9, Attika separat
    191744471: (-13, -6.22, -5.65, -26.57),  # Fiechtenstrasse 13a
    191744472: (-13, -6.22, -5.65, -28.08),  # Fiechtenstrasse 13b
    191744473: (-12, -6.22, -5.65, -25.85),  # Fiechtenstrasse 13c
    191744474: (-12, -6.22, -5.65, -28.22),  # Fiechtenstrasse 13d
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
    502116454: (-27, -22.45, -21.91, -37.4),  # Buchenweg 18a
    192090902: (-17, -11.86, -11.86, 0),  # Buchenweg 19a
    502116427: (-19, -14.04, -14.04, 0),  # Fiechtenmühle 5a
    502116426: (-19, -13.87, -12.76, 53.37),  # Fiechtenmühle 5b
    502116425: (-18, -13.24, -12.85, 54.11),  # Fiechtenmühle 5c
    502116421: (-25, -19.48, -18.84, -86.34),  # Fiechtenmühle 6c
    502116420: (-24, -18.98, -18.42, -83.85),  # Fiechtenmühle 6d
    502116995: (-24, -18.73, -18.05, 83.52),  # Heirihüsli 4a
    502116392: (-20, -14.96, -14.11, -14.72),  # Huttwilwald 7a
    502116391: (34, 39.13, 39.96, -58.01),  # Huttwilwald 9a
    502116941: (-31, -25.33, -24.69, 55.24),  # Häbernbadstrasse 14a
    502116938: (-28, -21.38, -19.65, -79.64),  # Häbernbadstrasse 15b
    502116930: (-31, -24.96, -24.65, -63.95),  # Häbernbadstrasse 30d
    502116929: (-32, -26.07, -25.04, 23.93),  # Häbernbadstrasse 30e
    502116860: (-26, -18.94, -18.94, 0),  # Lochmühleweg 2a
    502116690: (-29, -23.04, -22.12, -69.34),  # Rotbachweg 11c
    191946375: (-11, 0.39, 3.16, -30.26),  # Silostrasse 8a
    190768609: (-19, -13.56, -11.72, 63.43),  # Wiesenstrasse 11b
    502116495: (-20, -14.86, -14.86, 0),  # Wiesenstrasse 16a
    502116494: (-23, -18.43, -17.91, -87.47),  # Wiesenstrasse 17a
    502116492: (-25, -20.12, -20.12, 0),  # Wiesenstrasse 21a
    502116491: (-16, -11.06, -11.06, 0),  # Wiesenstrasse 4a
    502117201: (-17, -11.85, -11.38, -80.73),  # Alte Rohrbachstrasse 22a
    502117200: (-17, -11.96, -11.60, -80.63),  # Alte Rohrbachstrasse 24a
    502117194: (-18, -12.23, -12.23, 0),  # Alte Rohrbachstrasse 38a
    192005121: (20, 34.89, 34.89, 0),  # Brückenstrasse 11
    502117136: (21, 26.07, 27.02, -63.98),  # Brückenstrasse 8b
    191996591: (20, 34.89, 34.89, 0),  # Brückenstrasse 9
    192088718: (20, 34.65, 34.65, 0),  # Brückenstrasse 9a
    502117073: (-12, -7.14, -6.69, -9.15),  # Feldstrasse 3a
    502117072: (-11, -6.41, -5.89, 62.6),  # Feldstrasse 6a
    502117070: (-10, -5.14, -4.59, -23.9),  # Feldstrasse 9c
    502117069: (-12, -7.54, -7.11, -9.13),  # Fiechtenstrasse 11a
    502117068: (-12, -7.04, -7.04, 0),  # Fiechtenstrasse 11b
    502117061: (-16, -10.74, -10.41, 62.79),  # Fiechtenstrasse 24c
    502117021: (-15, -8.60, -8.60, 0),  # Gartenstrasse 15a
    502117020: (-12, -7.61, -7.00, 65.62),  # Gartenstrasse 3a
    191968990: (-13, -4.48, -4.48, 0),  # Gartenstrasse 6
    502117019: (-15, -9.74, -9.74, 0),  # Gartenstrasse 8a
    502116948: (-15, -8.71, -7.37, -4.68),  # Hubweg 4a
    191722633: (22, 26.45, 26.45, 0),  # Ibachstrasse 15a
    502116905: (27, 32.12, 32.12, 0),  # Industriestrasse 1d
    502116904: (28, 32.87, 33.48, 28.37),  # Industriestrasse 1e
    502116898: (32, 36.88, 36.88, 0),  # Industriestrasse 7b
    192002585: (36, 45.53, 45.53, 0),  # Industriestrasse 9c
    191968325: (33, 45.18, 45.18, 0),  # Kammernwaldstrasse 2
    191968328: (31, 44.67, 44.67, 0),  # Kammernwaldstrasse 2a
    502116700: (-21, -15.73, -15.73, 0),  # Ringstrasse 14a
    502116699: (-22, -16.85, -15.90, 3.26),  # Ringstrasse 15a
    502116698: (-16, -10.97, -10.01, -29.44),  # Ringstrasse 5a
    502116697: (-16, -11.01, -11.01, 0),  # Ringstrasse 5b
    502116696: (-17, -12.48, -12.10, 68.7),  # Ringstrasse 9a
    502116591: (22, 26.54, 27.14, -3.28),  # Thülboden 9a
    502116518: (11, 16.54, 17.04, 2.96),  # Weierhaus 40c
    502116504: (26, 31.27, 31.76, -75.91),  # Weierhaus 52d
    502116503: (27, 32.45, 33.41, 28.52),  # Weierhausstrasse 17a
    502116502: (25, 29.40, 29.40, 0),  # Weierhausstrasse 18a
    191990499: (35, 57.85, 57.85, 0),  # Ziegelbachstrasse 4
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
# Die drei Silos Weierhaus 52f–h tragen im 3D-Modell nur interne IDs.
COMPLETED = {
    -104944613: 191674026, -47559601: 191674027, -23833526: 191674028,
    -163786772: 192088716, -259901894: 192088715, -113662153: 192088714,
}


def mesh(egid, polygon, profile=None):
    bottom, eave, ridge, angle = profile or (HOUSES | SHEDS)[egid]
    cm = lambda pts: np.rint(np.array(pts).ravel()*100).astype(int).tolist()
    ring = np.asarray(orient(polygon, sign=-1).exterior.coords)[:-1, :2]
    if egid == 191990499 and profile is None:
        # Ziegelbachstrasse 4. Eine Adresse, ein Umriss, drei Dachhöhen.
        # Der niedrigere Holzbau endet am Rücksprung vor dem Hochlager.
        origin = np.array([1358.19, 138.38])
        u = np.array([24.87, 15.83])
        u /= np.linalg.norm(u)
        v = np.array([-u[1], u[0]])
        mask = geo.Polygon([origin+u*i+v*j for i, j in
                           [(-20, -20), (40, -20), (40, 27.2), (-20, 27.2)]])
        dock = geo.Polygon([origin+u*i+v*j for i, j in
                           [(-20, 5), (.06, 5), (.06, 30), (-20, 30)]])
        body = polygon.intersection(mask)
        front = mesh(egid, body.difference(dock), (bottom, 54.3, 54.3, 0))
        ramp = mesh(egid, body.intersection(dock), (bottom, 50.2, 50.2, 0))
        rear = mesh(egid, polygon.difference(mask), (bottom, eave, ridge, angle))
        return [egid, False, cm(ring), front[3]+ramp[3]+rear[3],
                front[4]+ramp[4]+rear[4]]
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
    return [egid, egid in HOUSES, cm(ring), cm(walls), cm(roofs)]


def add(cache, out, bodies):
    # Im GWR als abgebrochen vermerkt, neue AV-Konturen statt Altbestand.
    for old in (1441322, 1441479):
        bodies.pop(old, None)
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
