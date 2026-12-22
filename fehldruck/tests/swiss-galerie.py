"""Erzeugt eine eigenständig lesbare Galerie aus den echten Kamerabildern."""
from argparse import ArgumentParser
from html import escape
import json
from pathlib import Path

ap=ArgumentParser()
ap.add_argument('ordner',type=Path)
ap.add_argument('--serie',default='nachher')
ap.add_argument('--bogen',action='store_true')
ap.add_argument('--mobil',action='store_true')
ap.add_argument('--mission',nargs='*',type=int)
a=ap.parse_args()
basis=a.ordner.resolve()
vor='mobil-vorher' if a.mobil else 'vorher'
daten=json.loads((basis/'vorher.json').read_text('utf8'))
inventar=basis/'nachher.json'
plan={m['n']:m for m in json.loads(inventar.read_text('utf8'))} if inventar.exists() else {}
inhalt=[];links=[];bogen={};auswahl=[]
for m in daten:
 n=m['n']
 if a.mission and n not in a.mission:continue
 k=f'{n:02}'
 def lese(serie):
  return json.loads((basis/serie/k/'liste.json').read_text('utf8'))
 alt,neu=lese(vor),lese(a.serie)
 bilder=[]
 optionen=[]
 for key,info in neu['bilder'].items():
  i,j=map(int,key.split('-'))
  r=neu['raeume'][i-1] if i else None
  name=escape(info['name'])
  if not j:
   if bilder:inhalt.append('</article>')
   optionen.append(f'<option value="m{k}-{i}">{k} / {i:02} · {name}</option>')
   meta=f" · {r['y']:g} m · {r['w']:g} × {r['d']:g} m" if r else ''
   inhalt.append(f'<article id="m{k}-{i}"><h3>{i:02} &nbsp; {name}<small>{meta}</small></h3>')
   if r and n in plan:
    ort=plan[n]['räume'][i-1]
    assert ort['name']==info['name']
    hinweise=[ort.get('details',{}).get('hinweis'),*ort.get('bauten',[])]
    schicht=list(dict.fromkeys(t[1] for t in ort['posten'] if t[1]))
    if schicht:hinweise.append('Wachdienst · '+', '.join(schicht))
    hinweise.append('Anschlüsse · '+', '.join(ort['zugang']))
    inhalt.append('<p>'+'<br>'.join(escape(s) for s in hinweise if s)+'</p>')
  quellen=[]
  for ordner,titel in [(vor,'Bisher'),(a.serie,'Überarbeitet')]:
   path=f'{ordner}/{k}/{key}.jpg'
   if not (basis/path).exists():continue
   if ordner==vor and alt['bilder'].get(key,{}).get('name')!=info['name']:continue
   quellen.append(f'<a href="{path}"><img width="{844 if a.mobil else 960}" height="{390 if a.mobil else 540}" loading="lazy" alt="{titel} · {name}" src="{path}"><span>{titel}</span></a>')
  warn='' if info['vergleich'] else ' · Standort für den freien Blick angepasst'
  if len(quellen)==1:warn=' · ohne entsprechende Aufnahme im alten Stand'
  inhalt.append(f'<small>Blick {j+1}{warn}</small><div>{"".join(quellen)}</div>')
  bilder.append(f'<section><label>{i:02}/{j+1} {name}</label>{quellen[-1]}</section>')
 if bilder:inhalt.append('</article>')
 start=next(i for i in range(len(inhalt)) if inhalt[i].startswith(f'<article id="m{k}-'))
 label=f'{k} &nbsp; {escape(m["name"] or m["ort"])}'
 auswahl.append(f'<optgroup label="{label}">{"".join(optionen)}</optgroup>')
 einsatz=[]
 for bild in sorted((basis/'kampagne').glob(k+'-*.jpg')):
  ort=bild.stem[3:].replace('Tuer','Tür').replace('-',' ')
  einsatz.append(f'<a href="kampagne/{bild.name}">{escape(ort)}</a>')
 serie=f'<details><summary>Durchlauf mit HUD · {len(einsatz)} Aufnahmen</summary>{" ".join(einsatz)}</details>' if einsatz else ''
 inhalt.insert(start,f'<h2 id="m{k}">{label}</h2><p>{escape(m["ort"])} · {len(optionen)-1} Schauplätze · {len(bilder)} Ansichten</p>{serie}')
 links.append(f'<a href="#m{k}">{k}</a>')
 bogen[k]=bilder
css="""*{box-sizing:border-box}body{max-width:1400px;margin:auto;padding:3vw;background:#171b1d;color:#f6f1e4;font:16px/1.5 system-ui}
h1,h2{letter-spacing:-.045em}h2{margin-top:3em;color:#fdc258;font-size:2rem}article,h2{scroll-margin-top:9rem}
small{font-weight:400;color:#b5c1bc;margin-left:.5em}nav{position:sticky;top:0;background:#171b1df7;padding:.65rem 0;z-index:1;display:flex;flex-wrap:wrap;gap:.55rem}
nav a{background:#343d41;border-radius:2px;padding:.28em .65em;color:white;text-decoration:none}nav a:hover{background:#8c3d20}
article{margin:1.6em 0 3em;border-top:1px solid #556269}div{display:grid;grid-template-columns:1fr 1fr;gap:.52em;margin:.5em 0 1.8em}
img{display:block;width:100%;height:auto}a{position:relative}span{position:absolute;bottom:.55rem;left:.55rem;background:#101415cf;color:white;padding:.3em .75em;font-size:.82rem}
article p{color:#c5d1ce;font-size:.91rem}dialog{background:#151b1e;color:#fff;border:1px solid #59676a;padding:.75rem;max-width:98vw;max-height:97vh}dialog::backdrop{background:#0c0f10ed}
dialog img{object-fit:contain;max-height:76vh;width:auto;max-width:100%;margin:0 auto}footer{display:flex;gap:.5em;align-items:center;flex-wrap:wrap;margin-top:.6em}footer b{flex:1}button{font:inherit;padding:.32em .7em}dialog a{color:#f6cc8c}
h2{margin-bottom:.2rem}h2+p{margin-top:0}details a{color:#f6cc8c;display:inline-block;padding:.5rem .7rem .5rem 0}summary{cursor:pointer}
select{font:inherit;background:#f9f4e8;border:0;padding:.3rem;max-width:100%;min-width:0;flex:1 1 17rem} @media(max-width:650px){article,h2{scroll-margin-top:12rem}}
@media(max-width:650px){div{grid-template-columns:1fr}nav{gap:.22em}nav a{padding:.2em .4em}}"""
pfad=basis/('mobil.html' if a.mobil else 'index.html')
wechsel='<a href="index.html">Desktop</a>' if a.mobil else '<a href="mobil.html">Touch</a>'
for datei,name in [('abnahme.html','Abnahme'),('raeume.html','Raumliste'),('grundriss/index.html','Grundriss'),('posten/swissman-dienst.png','Rollen')]:
 if (basis/datei).exists():wechsel+=f'<a href="{datei}">{name}</a>'
direkt=f'<select aria-label="Raum" onchange="if(this.value)location.hash=this.value"><option value="">Raum wählen …</option>{"".join(auswahl)}</select>'
betrachter="""<dialog aria-label="Bildbetrachter"><img alt=""><footer>
<button id="zurueck" aria-label="Vorheriges Bild">←</button><button id="weiter" aria-label="Nächstes Bild">→</button><b></b>
<a target="_blank" rel="noopener">Original</a><button id="zu">Schliessen</button></footer></dialog>
<script>
const dialog=document.querySelector('dialog'),fotos=[...document.querySelectorAll('main a[href$=".jpg"]')]
let nr=0
function zeige(i){
 nr=(i+fotos.length)%fotos.length
 const a=fotos[nr],img=dialog.querySelector('img'),klein=a.querySelector('img')
 img.alt=klein?.alt||a.textContent
 img.src=dialog.querySelector('a').href=a.href
 dialog.querySelector('b').textContent=img.alt+' · '+(nr+1)+' / '+fotos.length
 if(!dialog.open)dialog.showModal()
}
fotos.forEach((a,i)=>a.onclick=e=>{
 if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return
 e.preventDefault()
 zeige(i)
})
dialog.querySelector('#zu').onclick=()=>dialog.close()
dialog.querySelector('#zurueck').onclick=()=>zeige(nr-1)
dialog.querySelector('#weiter').onclick=()=>zeige(nr+1)
dialog.onkeydown=e=>{
 if(e.key==='ArrowLeft')zeige(nr-1)
 if(e.key==='ArrowRight')zeige(nr+1)
}
</script>"""
pfad.write_text(f'''<!doctype html><html lang="de-CH"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Alpenrot · Raumvergleich</title>
<style>{css}</style><h1>FEHLDRUCK / Operation Alpenrot</h1><p>Spielansichten auf Augenhöhe in Chrome · {'Touch-Simulation' if a.mobil else 'Desktop'}. Ein Klick vergrössert das Bild. Mit den Pfeiltasten wechselst du zur nächsten Aufnahme. Die Zahlen zeigen die Höhe im Missionsplan und die Raumabmessungen.</p>
<nav>{''.join(links)}{wechsel}{direkt}</nav><main>{''.join(inhalt)}</main>{betrachter}</html>''','utf8')
print(pfad,sum(map(len,bogen.values())))
if a.bogen:
 from playwright.sync_api import sync_playwright
 with sync_playwright() as pw:
  browser=pw.chromium.launch(channel='chrome')
  seite=browser.new_page(viewport={'width':1152,'height':300})
  for k,bilder in bogen.items():
   for j in range(0,len(bilder),60):
    html=''.join(bilder[j:j+60]).replace('loading="lazy"','')
    spalten=4 if a.mobil else 6
    style=f'*{{margin:0;padding:0;box-sizing:border-box}}body{{display:grid;grid-template-columns:repeat({spalten},1fr);background:#20272a;color:white;font:12px/18px Arial}}section{{min-width:0}}label{{display:block;height:18px;white-space:nowrap;overflow:hidden}}img{{display:block;width:100%;height:auto}}span{{display:none}}'
    ziel=basis/f'{a.serie}-{k}-{j//60}.html'
    ziel.write_text(f'<!doctype html><meta charset="utf-8"><style>{style}</style>{html}','utf8')
    seite.goto(ziel.as_uri())
    assert seite.evaluate('[...document.images].every(e=>e.naturalWidth>0)')
    seite.screenshot(path=str(ziel.with_suffix('.jpg')),full_page=True,quality=89)
  browser.close()
