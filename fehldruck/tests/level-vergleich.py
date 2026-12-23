"""Baut Vergleich.html neben vor/ und nach/ aus den Aufnahmen von level-blick.py."""
import argparse
import json
import math
from pathlib import Path
import re
from statistics import median

TITEL = ('Der erste Schuss', 'Ground Zero', 'Feindliche Übernahme', 'Stille Nacht',
         'Die letzte Brücke', 'Tiefschlag', 'Teufelsbrücke', 'Adlerauge', 'Réduit',
         'Weisser Tod', 'Schwarzer Himmel', 'Stahlgewitter', 'Eidgenosse')


def folge():
    src = (Path(__file__).resolve().parents[1] / 'swiss-reihenfolge.js').read_text('utf-8')
    ids = json.loads(re.search(r'const folge\s*=\s*Object\.freeze\((\[[\d,\s]+\])\)', src)[1])
    if sorted(ids) != list(range(1, len(TITEL)+1)):
        raise ValueError('Unerwartete Kapitelfolge')
    return ids


def laden(ordner, nummer):
    quelle = ordner / f'{nummer:02}.json'
    daten = json.loads(quelle.read_text('utf-8'))
    reihe = daten['bilder']
    if not reihe or len(reihe) != len(daten['liste']):
        raise ValueError(f'{quelle} enthält unvollständige Aufnahmen')
    for i, bild in enumerate(reihe):
        name = f'{nummer:02}-{i:04}.jpg'
        if bild['datei'] != name or not (ordner / name).is_file():
            raise ValueError(f'Bild fehlt oder ist falsch zugeordnet bei {ordner / name}')
    return daten


def werte(daten):
    zeiten = sorted(b['ms'] for b in daten['bilder'])
    return [daten['gruppen'], daten['anzahl'], median(zeiten),
            zeiten[math.ceil(.95*len(zeiten))-1], daten['bau'], len(daten['fehler'])]


def vergleich(ordner):
    reihen, fehlt = [], []
    for rang, n in enumerate(folge(), 1):
        titel = f'{rang:02} {TITEL[rang-1]}'
        if not all((ordner / teil / f'{n:02}.json').is_file() for teil in ('vor', 'nach')):
            fehlt.append(titel)
            continue
        a, b = (laden(ordner / teil, n) for teil in ('vor', 'nach'))
        if a['liste'] != b['liste']:
            raise ValueError(f'{titel} hat abweichende Kameras. Nachher mit --vor neu aufnehmen.')
        reihen.append(dict(titel=titel, id=f'swiss{n:02}', liste=a['liste'],
                            bilder=[[q['datei'], q['ms'], r['ms']] for q, r in zip(a['bilder'], b['bilder'])],
                            vor=werte(a), nach=werte(b), browser=[a['browser'], b['browser']]))
    if not reihen:
        raise ValueError('Keine gemeinsamen Kapitel in vor/ und nach/')
    daten = json.dumps(dict(reihen=reihen, fehlt=fehlt), ensure_ascii=False, allow_nan=False,
                       separators=(',', ':')).replace('<', '\\u003c')
    ziel = ordner / 'Vergleich.html'
    ziel.write_text(SEITE.replace('@@DATEN@@', daten), encoding='utf-8')
    print(ziel, len(reihen), 'Kapitel,', sum(len(k['liste']) for k in reihen), 'Bildpaare')


SEITE = r"""<!doctype html>
<html lang="de-CH"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fehldruck · Ortsvergleich</title>
<style>
:root{font:16px/1.4 system-ui,sans-serif;color:#e7ece9;background:#111a1c;color-scheme:dark;--gelb:#ffd069;--mint:#91e6c9}
*{box-sizing:border-box}body{max-width:1800px;margin:0 auto;padding:clamp(12px,2.5vw,40px)}
h1,h2,p,figure{margin:0}h1{font-size:clamp(22px,3vw,37px);letter-spacing:-.03em}h2{font-size:1.2rem}
header,nav,.titel,figcaption{display:flex;gap:10px;justify-content:space-between;align-items:center;flex-wrap:wrap}
.mini,figcaption strong{font:700 13px/1.4 ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--mint)}
a{color:var(--mint)}button,select{color:inherit;background:#223134;border:1px solid #586d6e;border-radius:5px;padding:.57em;font:inherit;max-width:100%;min-height:42px}
button,select,a{cursor:pointer}button:disabled{opacity:.42;cursor:auto}button:hover:enabled,select:hover{border-color:var(--mint)}
nav{margin:20px 0 16px;justify-content:flex-start}label{display:grid;gap:.32em;min-width:0;font-size:.88rem;color:#c1d0ce}nav label:nth-child(3){flex:1 1 325px}
nav div{align-self:end;display:flex;gap:5px}.titel{margin:12px 0 6px}.titel span{color:var(--gelb);font-variant-numeric:tabular-nums}
.paar{display:grid;grid-template-columns:1fr 1fr;gap:10px}.paar figure{min-width:0}.paar img{display:block;width:100%;aspect-ratio:16/9;background:#070d0e;object-fit:contain}
figcaption{padding:.55em .75em;background:#243435;font-size:.88rem}.paar figure:first-child strong{color:var(--gelb)}
#ort{color:#bdcccc;overflow-wrap:anywhere;font:14px/1.6 ui-monospace,monospace;padding:.7em 0 1.3em}
.metrics{overflow:auto}table{font-size:14px;text-align:right;white-space:nowrap;border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}
th,td{padding:.6em .8em;border-bottom:1px solid #354445}th:first-child,td:first-child{text-align:left}
th{color:#b9ccca}tr.aktiv{background:#1c3835}td button{border:0;background:transparent;text-align:left;color:var(--mint);min-height:24px;padding:0}
small,#version{color:#b4c6c6}#fehlt,#fehler{color:var(--gelb)}footer{max-width:100ch;font-size:.9rem;color:#c6d2cf}footer p{margin:.85em 0}
@media(max-width:800px){.paar{grid-template-columns:1fr}nav{align-items:end}nav label:nth-child(3){flex-basis:100%}nav div{width:100%}nav button{flex:1}}
</style></head><body>
<header><div><div class="mini">Fehldruck / Swissman</div><h1>Ortsvergleich</h1></div><a href="#messung">Zu den Messwerten ↓</a></header>
<p id="fehlt"></p>
<nav aria-label="Bildauswahl">
<label>Kapitel<select id="kapitel"></select></label>
<label>Ansicht<select id="typ"></select></label>
<label>Kameraliste<select id="liste"></select></label>
<div><button id="zurueck">← Zurück</button><button id="vor">Weiter →</button></div></nav>
<div class="titel" aria-live="polite"><h2 id="name"></h2><span id="nummer"></span></div>
<div class="paar">
<figure><figcaption><strong>Vorher</strong><span id="zeit0"></span></figcaption><a id="link0"><img id="bild0" alt=""></a></figure>
<figure><figcaption><strong>Nachher</strong><span id="zeit1"></span></figcaption><a id="link1"><img id="bild1" alt=""></a></figure>
</div>
<div id="fehler" role="alert"></div><div id="ort"></div>
<h2 id="messung">Messwerte je Kapitel</h2><p><small>Je Zelle stehen die Werte vor und nach dem Umbau. Kapitelnamen öffnen die erste Aufnahme.</small></p>
<div class="metrics"><table><thead><tr><th>Kapitel</th><th>Paare</th><th>Gruppen</th><th>Objekte</th><th>Median · ms</th><th>p95 · ms</th><th>Aufbau · ms</th><th>Fehler</th></tr></thead>
<tbody id="werte"></tbody></table></div>
<footer>
<p>Die Bilder stammen aus dem statischen WebGL-Aufbau von <code>tests/level-blick.py</code>. Pro Paar stimmen Augenpunkt und Blickziel überein. Die Koordinaten stehen in Spielmetern, die zweite Zahl ist die Höhe. Die Türen sind geöffnet. Figuren, Spielablauf und Steuerung werden hier nicht geprüft. Der Typ «Zurück» verwendet die reduzierte Detailstufe.</p>
<p>Die Gruppen zählen Meshes der Welt, die Objekte ihre Instanzen samt einzeln gezeichneten Meshes. Die Aufbauzeit umfasst die Erzeugung von Spielzustand, Karte, WebGL-Renderer und Welt. Ein Aufwärmbild je Kapitel und Fassung bleibt ausserhalb der Statistik. Gemessen wird das Zeichnen jeder Perspektive mit synchronem Auslesen eines Pixels. Die JPEG-Kodierung gehört nicht dazu. Beim 95. Perzentil zählt der erste Rang, der 95 Prozent erreicht.</p>
<p>Chromium läuft mit zugelassenem SwiftShader. Die Quelldaten nennen keinen Grafikadapter. Die Zeiten hängen von der Auslastung ab und erlauben keine Aussage über die Bildrate im laufenden Spiel oder auf einem Telefon.</p>
<p id="version"></p>
</footer>
<script type="application/json" id="daten">@@DATEN@@</script>
<script>
const el=id=>document.getElementById(id),{reihen,fehlt}=JSON.parse(el('daten').textContent)
const kapitel=el('kapitel'),typ=el('typ'),liste=el('liste'),zurueck=el('zurueck'),vor=el('vor')
const zahl=n=>n.toLocaleString('de-CH',{maximumFractionDigits:2})
const text=(id,t)=>el(id).textContent=t
const waehle=(feld,optionen)=>feld.replaceChildren(...optionen.map(([titel,id])=>new Option(titel,id)))
let reihe,auswahl,position,abruf=0
if(fehlt.length)text('fehlt','Ohne vollständiges Vergleichspaar · '+fehlt.join(' · '))
waehle(kapitel,reihen.map((k,i)=>[k.titel,i]))
for(const [i,k] of reihen.entries()){
 const tr=el('werte').insertRow(),knopf=document.createElement('button')
 knopf.textContent=k.titel
 knopf.onclick=()=>{wechsel(i);window.scrollTo(0,0)}
 tr.insertCell().append(knopf)
 tr.insertCell().textContent=k.liste.length
 k.vor.forEach((v,j)=>tr.insertCell().textContent=zahl(v)+' → '+zahl(k.nach[j]))
}
function wechsel(n){
 kapitel.value=n
 reihe=reihen[n]
 for(const [i,tr] of Array.from(el('werte').rows).entries())tr.classList.toggle('aktiv',i===+n)
 waehle(typ,[['Alle',''],...Array.from(new Set(reihe.liste.map(q=>q.typ)),t=>[t,t])])
 text('version',reihe.titel+' · Chromium vor und nach dem Umbau '+reihe.browser.join(' / '))
 filtern()
}
function filtern(){
 auswahl=reihe.liste.map((q,i)=>i).filter(i=>!typ.value||reihe.liste[i].typ===typ.value)
 waehle(liste,auswahl.map((i,j)=>{const q=reihe.liste[i];return [(i+1)+' · '+q.ort+' / '+q.typ,j]}))
 zeige(0)
}
async function zeige(j){
 if(j<0||j>=auswahl.length)return
 position=j;liste.value=j;zurueck.disabled=!j;vor.disabled=j===auswahl.length-1
 const i=auswahl[j],q=reihe.liste[i],werte=reihe.bilder[i],token=++abruf
 text('name',q.ort+' · '+q.typ)
 text('nummer',(j+1)+' / '+auswahl.length+' · Bild '+(i+1)+' von '+reihe.liste.length)
 text('ort',reihe.id+' · Auge ('+q.auge.join(', ')+') · Ziel ('+q.ziel.join(', ')+')')
 text('fehler','')
 const paar=['vor/','nach/'].map((pfad,k)=>{
  const bild=new Image()
  bild.id='bild'+k;bild.alt=(k?'Nachher':'Vorher')+' · '+q.ort+' · '+q.typ
  bild.src=pfad+werte[0]
  el('link'+k).hidden=true
  text('zeit'+k,werte[0]+' · '+zahl(werte[1+k])+' ms')
  return bild
 })
 try{
  await Promise.all(paar.map(b=>b.decode()))
  if(token!==abruf)return
  paar.forEach((b,k)=>{const link=el('link'+k);link.href=b.getAttribute('src');link.replaceChildren(b);link.hidden=false})
 }catch(e){if(token===abruf)text('fehler','Bildpaar konnte nicht geladen werden · '+werte[0])}
}
kapitel.onchange=()=>wechsel(+kapitel.value)
typ.onchange=filtern;liste.onchange=()=>zeige(+liste.value)
vor.onclick=()=>zeige(position+1);zurueck.onclick=()=>zeige(position-1)
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault();zeige(position+(e.key==='ArrowRight'?1:-1))
})
wechsel(0)
</script></body></html>
"""

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('ordner', type=Path)
    try:
        vergleich(parser.parse_args().ordner)
    except (OSError, ValueError, KeyError) as exc:
        parser.error(str(exc))
