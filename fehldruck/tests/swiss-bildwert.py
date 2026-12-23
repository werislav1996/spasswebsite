"""B2. Numerischer Vergleich zweier gerenderter Posen am selben Weltort.
Die Messfenster sind Projektionen auf die Kaiebene bzw. das Hallendach.
Alle Originalaufnahmen bleiben unverändert.
"""
import argparse,json
from pathlib import Path
import cv2,numpy as np

def projektion(mat,y,w,h):
    m=np.array(mat).reshape(4,4,order='F')
    m[:,3]+=y*m[:,1]
    return np.array([[w/2,0,w/2-.5],[0,-h/2,h/2-.5],[0,0,1.]])@m[[0,1,3],:][:,[0,2,3]]

def messung(ordner,name,daten,ort):
    w,h=daten['konfig']['w'],daten['konfig']['h']
    l,r,t,b,y=ort
    p=projektion(daten['vp'],y,w,h)
    q=projektion(daten['vp2'],y,w,h)
    xx,zz=np.meshgrid(np.arange(l,r,.11),np.arange(t,b,.11))
    ziel=np.stack([xx.ravel(),zz.ravel(),np.ones(xx.size)])
    def auswahl(m):
        u=m@ziel
        x,z=u[:2]/u[2:]
        return x,z,(u[2]>0)&(x>=1)&(x<w-2)&(z>=1)&(z<h-2)
    x,z,ok=auswahl(p)
    X,Z,gut=auswahl(q)
    mask=ok&gut
    if not mask.any():return None
    def werte(art,x,z):
        pfad=ordner/(name+'-'+art+'.png')
        feld=cv2.imdecode(np.frombuffer(pfad.read_bytes(),dtype=np.uint8),cv2.IMREAD_COLOR)
        x,z=x[mask],z[mask]
        i,j=x.astype(int),z.astype(int)
        u,v=(x-i)[:,None],(z-j)[:,None]
        return (feld[j,i]*(1-u)+feld[j,i+1]*u)*(1-v)+(feld[j+1,i]*(1-u)+feld[j+1,i+1]*u)*v
    def diff(a,b):
        fehler=np.abs(a-b).max(axis=1)
        return dict(mittel=round(float(fehler.mean()),4),p95=round(float(np.percentile(fehler,95)),4),
                    anteil12=round(float((fehler>12).mean()*100),4))
    return dict(proben=int(mask.sum()),ort=ort,
                material=diff(werte('material',x,z),werte('versatzID',X,Z)),
                farbe=diff(werte('spiel',x,z),werte('versatz',X,Z)))

def auswerten(quelle,ziel):
    felder={'Kai':(1058,1248,189,253,0),'Markierung':(2157,2183,302,328,0),
        'Strasse':(2096,2220,339,351,0),'Dach':(2123,2225,357,401,16)}
    tab={}
    for fassung in ['vorher','nachher']:
        ordner=quelle/('messreihe-'+fassung)
        daten=json.loads((ordner/'messung.json').read_bytes())
        for name,d in daten.items():
            k=d['sekunde']
            art=['Kai'] if k==101 else ['Markierung','Strasse','Dach'] if k in (166,173,178) else []
            e=tab.setdefault(name,{})
            g=next(q for q in d['grenzen'] if q['near']==d['aktiv'][0])
            e[fassung]=dict(ebenen={a:messung(ordner,name,d,felder[a]) for a in art},grenzen=g,
                nah=d['aktiv'][0],fern=d['aktiv'][1],pose=d['position']+d['richtung'],wasser=d['kante'],
                uhr=d['zeitWasser'],wiederholt=d['wiederholt'],details=d['details'])
    for name,beide in tab.items():
        a,b=beide['vorher'],beide['nachher']
        assert np.allclose(a['pose'],b['pose'],atol=1e-6,rtol=0),name
        print(name,[q['grenzen']['id']['pixel'] for q in (a,b)],
              [round(q['wasser']['sprung'],2) for q in (a,b)],{k:[q['ebenen'][k]['farbe']['anteil12'] for q in (a,b)] for k in a['ebenen'] if a['ebenen'][k]})
    ziel.write_text(json.dumps(tab,indent=1),encoding='utf8')
if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('quelle',type=Path)
    cli.add_argument('ziel',type=Path)
    opt=cli.parse_args()
    auswerten(opt.quelle,opt.ziel)
