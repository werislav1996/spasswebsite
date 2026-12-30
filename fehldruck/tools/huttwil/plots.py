"""Lokale Dachfarben, Balkonspuren und Gartenplätze.

HWB1 aus buildings.py und Eingänge aus homes.py. MOPUBE EOF 2 und EOL 2
bezeichnen Gebäudeteile allgemein. Erst der Vergleich mit der Wand, dem
Oberflächenmodell und dem Grundriss liefert einen möglichen Balkon.
Keine Fotos oder Bildausschnitte werden exportiert.
"""
from collections import defaultdict
import gzip
import json
from pathlib import Path
import re
import struct

import numpy as np
import shapely as geo
from shapely.affinity import affine_transform

from ways import features, parts

ROOT = Path(__file__).resolve().parents[2] / 'huttwil'
# Separat modellierte Häuser im zentralen Rundgang.
SPECIAL = {1441588, 1441682, 1441709, 1441673, 1441674, 1441679, 1441584,
           1441718, 1441721, 1441722, 1441723, 1441731, 1441739, 1441596,
           9017370, 1441595, 191613311, 191069470}


def buildings():
    data = gzip.decompress((ROOT / 'data/buildings.bin').read_bytes())
    if data[:4] != b'HWB1':
        raise ValueError('HWB1 erwartet')
    pos = 8
    for _ in range(struct.unpack_from('<I', data, 4)[0]):
        egid, x, z, nv, nw, nr, nc = struct.unpack_from('<iii4H', data, pos)
        pos += 20
        vertices = np.frombuffer(data, '<H', nv * 3, pos).reshape(-1, 3).astype(np.int32)
        vertices[:, 1] = vertices[:, 1].astype(np.int16)
        vertices += (x, 0, z)
        width = 2 if nv > 256 else 1
        pos += nv * 6 + 3 * width * nw
        idx = np.frombuffer(data, '<u' + str(width), 3 * nr, pos)
        roof = vertices[idx] / 100
        pos += 3 * width * nr
        rings = []
        for _ in range(nc):
            n = struct.unpack_from('<H', data, pos)[0]
            pos += 2
            ring = np.frombuffer(data, '<H', n * 2, pos).reshape(-1, 2)
            rings.append((ring.astype(np.int32) + [x, z]) / 100)
            pos += 4 * n
        yield egid, roof, rings
    if pos != len(data):
        raise ValueError('Gebäudedaten unvollständig')


def tone(samples, flat):
    # Schatten filtern. Nur typische Ziegel-, Blech- und Kiesfarben aus
    # der Druckpalette auswählen, keine wechselnden Beleuchtungen einbacken.
    if not len(samples):
        return None
    light = samples.mean(axis=1)
    a, b = np.percentile(light, [24, 91])
    typical = samples[(light >= a) & (light <= b)]
    if len(typical) < 6:
        return None
    r, g, b = np.median(typical, axis=0)
    y = (r + g + b)/3
    warm = (r-b)/(y+1)
    if g > r+7 and g > b+9:
        return 0x838766 if flat else 0x76776c
    if warm > .45 and r > g+13:
        return 0x954f38 if y < 84 else 0xb46846 if y < 120 else 0xbb7850
    if warm > .205 and r > g+5:
        return 0x7b5141 if y < 84 else 0x945f49 if y < 115 else 0xa77a5b
    if warm > .073:
        return 0x70584a if y < 82 else 0x877060 if y < 110 else 0x9b866e if y < 146 else 0xb5a28b
    if b > r + 10:
        return 0x404d58 if y < 87 else 0x607080 if y < 125 else 0x8797a0
    return 0x535256 if y < 68 else 0x676364 if y < 95 else 0x7c7b77 if y < 127 else 0x999a93 if y < 168 else 0xc0bfb2


def bands(flags):
    edges = np.flatnonzero(np.diff(np.r_[0, flags, 0]))
    return edges.reshape(-1, 2)


class Plots:
    def __init__(self, cache, data):
        self.data = data
        data.update(patios=[], borders=[])
        self.roofs = defaultdict(list)
        self.balconies = defaultdict(list)
        self.cells = defaultdict(list)
        points = (ROOT / 'homepoints.js').read_text()
        self.doors = {int(i): np.array(json.loads(p)).reshape(-1, 2)
                      for i, p in re.findall(r'(\d+):(\[[^\]]+\])', points)}
        solids = []
        for i, roof, rings in buildings():
            centre = (roof[:, (0, 2)].min(axis=0)+roof[:, (0, 2)].max(axis=0))/2
            self.cells[tuple(np.floor(centre/1000))].append((i, roof, rings))
            solids.extend(geo.Polygon(r).buffer(0) for r in rings)
        self.houses = geo.STRtree(solids)
        objects = [p for _, g in features(cache, 'eof', [2]) for p in parts(g, 'Polygon')]
        # Manche Auskragungen sind als offene U-Linie mit Anschluss an
        # der Fassade statt als Polygon vermessen.
        for _, g in features(cache, 'eol', [2]):
            for line in parts(g, 'LineString'):
                if len(line.coords) >= 4:
                    p = geo.Polygon(line.coords)
                    if p.is_valid and 2 < p.area < 55:
                        objects.append(p)
        self.parts = geo.STRtree(objects)
        self.existing = []

    def scan(self, x, z, rgb, rise, dtm, yard, veg, plots):
        self.rgb, self.rise, self.dtm, self.yard, self.veg = rgb, rise, dtm, yard, veg
        self.origin = np.array([x, z])
        for i, roof, rings in self.cells[x//1000, z//1000]:
            outline = geo.MultiPoint(roof[:, (0, 2)]).convex_hull.buffer(-.65)
            if outline.is_empty:
                continue
            l, n, r, s = outline.bounds
            X, Z = np.meshgrid(np.arange(l, r, .67), np.arange(n, s, .67))
            keep = geo.contains_xy(outline, X, Z)
            ii, jj = self.pixels(np.stack([X[keep], Z[keep]], axis=-1))
            color = tone(rgb[:, jj, ii].T, np.ptp(roof[:, 1]) < .88)
            if color is not None:
                self.roofs[color].append(i)
            if i not in self.doors or i in SPECIAL:
                continue
            choices = []
            for ring in rings:
                for a, b in zip(ring, np.roll(ring, -1, axis=0)):
                    width = np.linalg.norm(b-a)
                    if width < 2.35:
                        continue
                    side = (b-a) / width
                    normal = np.array([-side[1], side[0]])
                    self.balcony(i, a, b, width, side, normal)
                    # Sitzplätze bevorzugt an den langen besonnten Wänden.
                    if width >= 4.75 and normal[1] > -.58:
                        self.patio(i, a, width, side, normal, choices)
            if choices:
                _, placement = max(choices)
                self.data['patios'].append(placement)
        # Nur die Ränder der erfassten Gartenflächen. Wechsel von Rasen zu
        # Zufahrt oder Vorplatz unterbrechen den Saum auch mitten in der Kante.
        for p in plots:
            for inner, ring in enumerate([p.exterior, *p.interiors]):
                coords = np.asarray(ring.simplify(.12).coords)
                if not ring.is_ccw:
                    coords = coords[::-1]
                for a, b in zip(coords, coords[1:]):
                    w = np.linalg.norm(b-a)
                    if w < 2.8:
                        continue
                    side = (b-a)/w
                    normal = np.array([-side[1], side[0]])
                    if inner:
                        normal *= -1
                    self.border(a, w, side, normal)

    def pixels(self, points):
        return np.clip(np.floor((points-self.origin)*2).astype(int), 0, 1999).T

    def balcony(self, i, a, b, width, side, normal):
        line = geo.LineString([a, b])
        for j in self.parts.query(line, predicate='dwithin', distance=.25):
            p = self.parts.geometries[j]
            if not 2.35 <= p.area <= 62:
                continue
            pts = np.asarray(p.exterior.coords)[:, :2] - a
            u, v = pts@side, pts@normal
            lo, hi, depth = max(.09, min(u)), min(width-.09, max(u)), max(v)
            w = hi-lo
            if not (2.18 <= w <= 16 and 1.05 <= depth <= 3.6 and min(v) > -.48
                    and w > depth*1.21 and .74 <= p.area/(depth*w) <= 1.22):
                continue
            q = a + side*(lo+hi)/2
            sample = np.array([q + side*k*w + normal*d*depth
                               for k in (-.36, -.18, 0, .18, .36) for d in (.54, .74, .91)])
            col, row = self.pixels(sample)
            height = self.rise[row, col]
            top = float(np.median(height))
            if not 2.35 <= top <= 18 or np.count_nonzero(height < 1.46) > 5:
                continue
            footprint = geo.Polygon([q+side*t*w+normal*d for t,d in
                                     ((-.47,.29),(.47,.29),(.47,depth),(-.47,depth))])
            if self.houses.query(footprint, predicate='intersects').size:
                continue
            if any(footprint.intersection(g).area > footprint.area*.28 for g in self.existing[-12:]):
                continue
            self.existing.append(footprint)
            self.balconies[i].append([*np.round(q, 2), *np.round(side, 4), round(w, 2),
                                      round(depth, 2), round(top, 1)])

    def patio(self, i, a, width, side, normal, choices):
        # Suche einen ebenen, befestigten Fleck mit freier Rasenseite.
        # Autozufahrten und der Bereich vor der Haustüre bleiben offen.
        steps = np.arange(.35, width-.3, .4)
        line = a + steps[:,None]*side
        depths = np.array([1.32, 1.74, 2.16, 2.58, 3., 3.42, 3.84, 4.26, 4.68, 5.1, 5.52])
        grid = line[:,None,:] + depths[None,:,None]*normal
        if np.any(grid < self.origin) or np.any(grid >= self.origin+1000):
            return
        col, row = self.pixels(grid.reshape(-1, 2))
        def sample(field):
            return field[row, col].reshape(len(steps), -1)
        garden, trees, green, dtm = map(sample, (self.yard, self.rise, self.veg, self.dtm))
        stone = (green < .42) & (trees < 1.6) & garden
        flags = stone[:, :4].sum(axis=1) >= 3
        for l, r in bands(flags):
            if r-l < 8:
                continue
            w = min(6.3, (r-l)*.4-.16)
            k = (l+r)//2
            off = steps[k]
            if off < w/2 or off > width-w/2:
                continue
            q = a + off*side
            if np.linalg.norm(self.doors[i]-q,axis=1).min() < w*.5+1.28:
                continue
            rows = slice(k-int(w/.8),k+int(w/.8)+1)
            open_end = garden[rows, 6:] & (green[rows, 6:] > .53)
            if open_end.mean() < .54 or stone[rows,:4].mean() < .76:
                continue
            d = 2.7
            for n in [4,5,6]:
                if stone[rows,n].mean() < .68:
                    break
                d = depths[n]+.15
            if np.ptp(dtm[rows,:round((d-1.3)/.42)+1]) > .29:
                continue
            quad = geo.Polygon([q+side*t*w+normal*v for t,v in
                                ((-.5,.24),(.5,.24),(.5,d),(-.5,d))])
            if self.houses.query(quad,predicate='intersects').size:
                continue
            choices.append((w*d+normal[1], [i,*np.round(q,2),*np.round(side,4),round(w,2),round(d,2)]))

    def border(self, a, length, side, normal):
        centres = np.arange(.28, length-.21, .45)
        points = a + np.outer(centres, side)
        xy = points + normal*.49
        keep = np.all((xy>=self.origin)&(xy<self.origin+1000),axis=1)
        if keep.sum() < 6:
            return
        col, row = self.pixels(xy)
        green = keep & self.yard[row,col] & (self.veg[row,col]>.55)
        rise = self.rise[row,col]
        inner = self.dtm[row,col]
        c, r = self.pixels(points - normal*.62)
        free = green & ~self.yard[r,c] & (rise<3.3) & (self.rise[r,c]<1.4)
        for l, h in bands(free):
            if h-l < 6:
                continue
            delta = np.median(inner[l:h]-self.dtm[r[l:h],c[l:h]])
            high = np.median(rise[l:h])
            if high >= .53:
                style = 1
            elif delta > .18:
                style = 2
            else:
                # Lesbare Rasenkante, tiefe Stauden nur auf unebenen Säumen.
                style = 3 if high > .17 else 0
            self.data['borders'].append([*np.round(points[l],2), *np.round(points[h-1],2),
                                         style, round(float(high),1)])

    def write(self, path):
        lines = ['// SWISSIMAGE, swissALTI3D und swissSURFACE3D ©swisstopo.',
                 '// Gebäudeteile aus MOPUBE © Kanton Bern. Erzeugt mit landscape.py.',
                 'const colours=new Map()', 'for(const [tone,ids] of [']
        for tone, ids in sorted(self.roofs.items()):
            lines.append(f' [0x{tone:06x},[{",".join(map(str,sorted(ids)))}]],')
        lines += ['])for(const id of ids)colours.set(id,tone)',
                  'export const surveyRoof=id=>colours.get(id)',
                  '// EGID → Wandmitte X/Z, Richtung, Breite, Tiefe, Oberflächenhöhe über Grund.',
                  'export const landings=new Map([']
        for i, groups in sorted(self.balconies.items()):
            lines.append(' '+json.dumps([i, groups], separators=(',',':'))+',')
        lines.append('])')
        path.write_text('\n'.join(lines)+'\n',encoding='utf-8')
        print('Dächer',sum(map(len,self.roofs.values())),'Balkonspuren',
              sum(map(len,self.balconies.values())), 'an',len(self.balconies),'Gebäuden')
