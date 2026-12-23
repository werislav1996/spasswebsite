"""Vergleichsindex zu swiss-v6-bauprobe.py, ohne externe Ressourcen."""
import argparse
import html
import json
import statistics
from pathlib import Path

def lade(p):
    return json.loads(p.read_text(encoding='utf-8'))

def ort(p):
    return ' / '.join(f'{v:.2f}' for v in p)

def messung(serie):
    werte=[e['ms'] for e in serie]
    return statistics.median(werte),statistics.quantiles(werte,n=20)[18],statistics.median(e['calls'] for e in serie)

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('out',type=Path)
    basis=ap.parse_args().out
    plan=lade(basis/'nachher.json')
    folge=[1,2,3,4,5,6,7,13,8,9,10,11,12]
    namen=['Zürich','Kloten','Mittelland','Meggen','Luzern','Tiefschlag','Teufelsbrücke','Adlerauge','Réduit','Weisser Tod','Schwarzer Himmel','Stahlgewitter','13 Eidgenosse']
    seite=['''<!doctype html><html lang="de-CH"><meta charset="utf-8"><title>SWISSMAN · Rundgang</title>
<style>body{max-width:1090px;margin:auto;font:16px/1.5 system-ui;background:#181e21;color:#f6f2e8;padding:2em}
summary{font-weight:700;cursor:pointer;padding:1em;background:#25404b;margin:4px 0}figure{margin:0 0 2em}img{max-width:49%;height:auto}small{color:#94ddd3}a{color:#f2cf75}figcaption{margin:.8em 0}</style>
<h1>SWISSMAN · Rundgang</h1>
<p>Links die Ausgangsfassung V4, rechts V6. Blickpunkt und Ziel in Metern nach x / y / z. Das zweite Bildpaar je Ort verwendet die reduzierte Detailstufe. Alle Bilder stammen aus der Spielwelt ohne HUD und Figuren. Eine offene Tür ist kein Nachweis für den Stand der ungespielten Mission.</p>
<p>Die Laufprobe misst pro Durchgang drei Bahnen in beide Richtungen, jeweils im Stehen, geduckt und im Sprint. Die Augenhöhe der Kamera liegt bei 1,57 m. Die Bildzeiten umfassen Rendering und synchrones Auslesen eines Pixels und sind keine Messung der gesamten Spielschleife.</p>''']
    alle=[[],[]]
    for rang,n in enumerate(folge,1):
        alt,neu=[lade(basis/v/f'{n:02}.json') for v in ['v4','v6']]
        assert len(alt)==len(neu)
        proben={k:[r for r in plan if r['n']==n and r['art']==art] for k,art in [('T','Tür'),('S','Treppe'),('P','Portal')]}
        statistik=' / '.join(f'{messung(d)[0]:.2f}' for d in [alt,neu])
        seite.append(f'<details><summary>{rang:02} · {namen[rang-1]} · {len(neu)} Blickrichtungen · Median V4 / V6 in ms {statistik}</summary>')
        print(rang,n,[len(proben[k]) for k in 'TSP'],len(neu),statistik)
        for i,d in enumerate([alt,neu]):
            alle[i].extend(d)
        for a,b in zip(alt,neu):
            for k in ['datei','auge','ziel','low','um']:
                assert a[k]==b[k],(n,k,a[k],b[k])
            bild=b['datei']
            typ=b['id'][0]
            if not b['um']:
                pruefung=proben[typ].pop(0) if typ in proben else None
            zusatz=''
            if pruefung:
                assert pruefung['gesperrt']==0 and pruefung['wege']==18
                zusatz=' · 18 von 18 Laufproben bestanden'
            elif typ=='M':
                zusatz=f' · <a href="raster/{bild}">Trefferflächen einblenden</a>'
                assert (basis/'raster'/bild).is_file()
            richtung='zurück · Details reduziert' if b['um'] else 'hin · volle Details'
            name=html.escape(b['ort'].strip(' –') or 'Werksbahn')
            seite.append(f'<figure><figcaption>{b["id"]} · {name} · {richtung}{zusatz}<br><small>{ort(b["auge"])} → {ort(b["ziel"])}</small></figcaption>')
            for v in ['v4','v6']:
                assert (basis/v/bild).stat().st_size>400
                seite.append(f'<a href="{v}/{bild}"><img loading="lazy" alt="{v.upper()} · {name}" src="{v}/{bild}" width="512" height="288"></a>')
            seite.append('</figure>')
        assert not any(proben.values())
        seite.append('</details>')
    for v,werte in zip(['V4','V6'],alle):
        print(v,len(werte),'Median/P95 ms und Drawcalls',messung(werte))
    (basis/'Rundgang.html').write_text('\n'.join(seite+['</html>']),encoding='utf-8')

if __name__=='__main__':
    main()
