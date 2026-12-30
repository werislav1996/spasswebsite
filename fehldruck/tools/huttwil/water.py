"""Uferprofil und Flussrichtung nach swissALTI3D, Becken nach SWISSIMAGE
©swisstopo und MOPUBE BBF 6, 14, 15 © Kanton Bern. Aufruf nach terrain.py
und ways.py. Die Darstellung der Becken orientiert sich am Sommerbetrieb.
"""
import argparse
import gzip
import json
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree
import shapely as geo
from terrain import CENTRE, EAST, NORTH, REGION

FINE = (CENTRE[0], NORTH[1], EAST[2], CENTRE[3], 1)
from ways import features, OUT, parts

# Gerundete Schwerpunkte der im Luftbild erkennbaren Gartenbecken. Die
# BBF-Klasse Wasserbecken enthält auch Klär-, Speicher- und Güllebecken.
GARDEN = {(915,-61),(-989,-363),(210,344),(-1300,-484),(-832,-614),(-1096,-128),(-960,-267),
          (-99,-77),(1103,-558),(1138,-490),(70,-514),(114,-527),(953,147),(-125,-17),
          (917,-524),(73,175),(-1020,-1000),(127,211),(-1360,42),(341,1845),(-1027,-372),
          (1228,-514),(1228,-560),(-1114,-724),(-2703,2002),(-1676,-1844),(145,240)}
SPORT = {(628,-56),(649,-62),(672,-49)}
TANK = {(-1077,-680),(-989,108),(82,85),(-350,1034),(-138,591),(1740,1030),(-1100,-778),
        (-1178,623),(-713,406),(475,-1568),(-1622,1791),(-564,2128),(-1198,792),
        (915,825),(2391,2774),(-1167,2711),(-1146,2735)}
def load_grid(out, extent, label=None):
    l, n, r, s, step = extent
    a = np.frombuffer(gzip.decompress((out/f'terrain-{label or step}.bin').read_bytes()), '<i2')
    return a.reshape((s-n)//step+1, -1).cumsum(1).cumsum(0)/100


def channel(p, dem):
    # Messungen im Bett gewichten. So folgt der Wasserspiegel dem Fall
    # des Baches, statt die steilen seitlichen Böschungen zu übernehmen.
    l, n, r, s = p.bounds
    x0, z0, x1, z1, _ = FINE
    x, z = np.mgrid[max(x0+5,int(l)-1):min(x1-4,int(r)+2),
                    max(z0+5,int(n)-1):min(z1-4,int(s)+2)].reshape(2,-1)
    if not x.size:
        return []
    geo.prepare(p)
    inside = geo.contains_xy(p,x,z) & np.isfinite(dem[z-z0,x-x0])
    if inside.sum()<7:
        return []
    x,z = x[inside],z[inside]
    pts = np.column_stack((x,z))
    a = dem[z-z0,x-x0]
    dist,idx = cKDTree(pts).query(pts,k=min(len(x),43),distance_upper_bound=6.3)
    h = np.where(idx<len(x),a[idx.clip(max=len(x)-1)],np.nan)
    # Ein einzelner besonders tiefer Punkt soll keinen Strudel erzeugen.
    low = np.nanpercentile(h,22,axis=1)
    weights = np.exp(-dist**2/9 - np.maximum(0,h-low[:,None])**2/.055)
    height = np.nansum(weights*h,1)/np.nansum(weights,1)
    height = np.clip(height,a-.95,a+.16)
    return np.column_stack((x,z,np.rint(height*100))).astype(int).ravel().tolist()


def generate(cache,out):
    contours=[(art,p) for art,g in features(cache,'bbf',[6,14,15]) for p in parts(g,'Polygon')]
    index = geo.STRtree([p for _,p in contours])
    outer = load_grid(out,REGION)
    l,t,r,b,_ = FINE
    dem = np.full((b-t+1,r-l+1), np.nan)
    for extent,key in [(CENTRE,1),(EAST,'east'),(NORTH,'north')]:
        x,z,u,v,_ = extent
        dem[z-t:v-t+1,x-l:u-l+1] = load_grid(out,extent,key)
    def at(x,z):
        if l<x<r and t<z<b:
            h = dem[round(z)-t,round(x)-l]
            if np.isfinite(h):
                return h
        return outer[round((z-REGION[1])/4),round((x-REGION[0])/4)]
    rows=[]
    for kind,*rings in json.loads(gzip.decompress((out/'ways.bin').read_bytes()))['areas']:
        if kind!='water':
            continue
        v=[np.asarray(t).reshape(-1,2).cumsum(0)/100 for t in rings]
        p=geo.Polygon(v[0],v[1:])
        art,q=contours[index.nearest(p.representative_point())]
        if p.hausdorff_distance(q)>.1:
            art=25
        key=round(p.centroid.x),round(p.centroid.y)
        if art==6:
            label='pool' if key in GARDEN else 'bath' if key in SPORT else 'tank' if key in TANK else 'basin'
        else:
            label={14:'pond',15:'stream',25:'rill'}[art]
        flow=[0,0]
        patch=[]
        if label in ('stream','rill'):
            # Hauptachse mit Richtung von der hohen zur tiefen Seite.
            points=v[0]
            axis=np.linalg.eigh(np.cov(points.T))[1][:,-1]
            y=np.array([at(x,z) for x,z in points])
            if np.dot(points@axis,y-y.mean())>0:
                axis=-axis
            flow=np.round(axis,4).tolist()
            if label=='stream' and p.area>18 and p.intersects(geo.box(*FINE[:4])):
                patch=channel(p,dem)
        rows.append([rings[0][:2],label,*flow,patch])
    out_file=out/'water.bin'
    out_file.write_bytes(gzip.compress(json.dumps(rows,separators=(',',':')).encode(),mtime=0))
    from collections import Counter
    print(Counter(r[1] for r in rows),sum(len(r[-1]) for r in rows)//3,'Höhen',out_file.stat().st_size,'Bytes')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache',type=Path,default=Path.home()/'.cache/fehldruck/ways')
    parser.add_argument('--out',type=Path,default=OUT)
    args=parser.parse_args()
    generate(args.cache,args.out)
