"""Langsame WebGL-Kamerafahrten an den vier Kanten aus level-sprung.mjs.

Aus dem Spielverzeichnis mit python -B tests/ort-treppenblick.py starten.
Optional zuerst die unveränderte Kopie mit --spiel PFAD --referenz und
--ausgabe ../.git/Ortspruefung/Treppen/Vorher auswerten. Der anschliessende
Hauptlauf erzeugt dann zusätzlich Vergleich.html.
Die WebGL-Pixel werden vor der JPEG-Kompression verglichen. Die Kameras
dürfen unter einer Platte liegen und sind keine Spieler-Startpositionen.
"""
from argparse import ArgumentParser
from base64 import b64decode
from functools import partial
from pathlib import Path
from threading import Thread
import json
import runpy

from playwright.sync_api import sync_playwright

SPIEL = Path(__file__).resolve().parents[1]
HELFER = runpy.run_path(str(SPIEL / 'tests/level-treppen-bild.py'))
ZIEL = SPIEL.parent / '.git/Ortspruefung/Treppen'
# Interne Kartennummer, Punkt auf der Laufachse bzw. am äusseren Rand.
KANTEN = {5: [-206.34, 3.48, -109], 7: [-129.511875, 14.61, -79.635],
          8: [38.573916, 2.883, 6.500402], 12: [34.26, 14.91, 8.9075]}

AUFBAU = r"""async ([n,ziel])=>{
 const [{karte},{newGame},{buildSwiss,weg},{licht}]=await Promise.all(
  ['swiss-karte','mission','swiss-welt','swiss-kulisse'].map(k=>import('./'+k+'.js')))
 const T=THREE,m=karte('swiss'+String(n).padStart(2,'0')),s=newGame(false,m.id)
 const e=m.ways.find(e=>e.kind==='stairs'&&(n===5?e.a.name==='Treppenfuss':
  n===7?e.a.name==='Bergungsbucht':e.b.name===(n===8?'Abgang':'Seitensteg')))
 const q=e.treppe,{X,Z}=q,W=640,H=360
 const cam=new T.PerspectiveCamera(67,W/H,.048,196),welt=new T.Scene()
 // main.js nutzt WebGL2 ohne Mehrfachabtastung. readPixels und toDataURL
 // greifen noch im selben Aufruf auf das fertig gezeichnete Bild zu.
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
 if(!context)throw Error('WebGL2 fehlt')
 const gl=new T.WebGLRenderer({canvas,context,alpha:false})
 gl.setSize(W,H)
 const c=gl.getContext(),spiel=buildSwiss(welt,m,{},cam),nah=cam.near,fern=cam.far
 for(const d of s.sw.doors)d.open=d.ziel=1
 // Die echte weg()-Geometrie zusätzlich ohne die Umgebung zeichnen.
 // Eigene Farben und umgekehrte Objektfolge machen Gleichstände zweier
 // Flächen im Tiefenpuffer messbar. Die Weltinstanzen bleiben unverändert.
 const einzeln=new T.Scene(),box=new T.BoxGeometry(),teile=[]
 const farben={Tritte:0xe1a458,Kanten:0xfcf45c,Wangen:0x4ba38e,Platten:0x578fce,Holme:0xc65d7f}
 weg({box(x,y,z,w,h,d,farbe,stil,rx=0,ry=0,rz=0){
  const art=h===.234?'Tritte':h===.012?'Kanten':h===.41?'Wangen':h===.186||h===.312?'Platten':'Holme'
  const o=new T.Mesh(box,new T.MeshBasicMaterial({color:farben[art]}))
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz,'YXZ')
  o.name=art;o.renderOrder=teile.length+1;teile.push(o);einzeln.add(o)
 }},m,licht(n),e)
 const gruppen=Object.keys(farben)
 // In Luzern kommt über jedem Tritt ein eigener Belag hinzu. Die im
 // Weltzeichner tatsächlich eingesetzten Matrizen gehören in die Gegenprobe.
 if(n===5){
  const gruppe={Kaibelag:0xe15e3e,Kaikern:0x9167b9}
  for(const o of spiel.root.children)if(o.isInstancedMesh&&o.geometry.type==='BoxGeometry'){
   const mat=new T.Matrix4(),skala=new T.Vector3()
   for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,mat);skala.setFromMatrixScale(mat)
    const [x,y,z]=mat.elements.slice(12,15)
    if(Math.abs(z-q.a.z)>.0001||x<q.a.x||x>q.b.x)continue
    const art=Math.abs(skala.x-q.w+.04)<.0001&&Math.abs(skala.y-.018)<.0001?'Kaibelag':
     Math.abs(skala.x-q.w+.073)<.0001?'Kaikern':null
    if(!art)continue
    // Benachbarte Quader tragen im Spiel denselben Farbton. Abwechselnde
    // Diagnosefarben decken auch überlappende gleichfarbige Flächen auf.
    const index=Math.floor((x-q.a.x)*q.n/q.L)
    const farbe=art==='Kaikern'&&index%2?0xfcba65:gruppe[art]
    const g=new T.Mesh(box,new T.MeshBasicMaterial({color:farbe}))
    g.matrixAutoUpdate=false;g.matrix.copy(mat);g.name=art;g.renderOrder=teile.length+1
    teile.push(g);einzeln.add(g)
   }
  }
  for(const k of Object.keys(gruppe))if(teile.some(o=>o.name===k))gruppen.push(k)
 }
 if(gruppen.some(k=>!teile.some(o=>o.name===k)))throw Error('Baugruppe fehlt '+n)
 const kern=teile.filter(o=>o.name==='Kaikern').map(o=>{
  const x=o.matrix.elements[12],l=new T.Vector3().setFromMatrixScale(o.matrix).z
  return [x-l/2,x+l/2]
 }).sort((a,b)=>a[0]-b[0])
 const fugen=kern.slice(1).map(([x],i)=>+((kern[i][1]-x)*1000).toFixed(3))
 const stirn=kern.map(([x],i)=>+((x-q.a.x-i*q.L/q.n)*1000).toFixed(3))
 if(n===5&&kern.length!==q.n)throw Error('Nicht alle Kaimauern erfasst')
 const jpg=()=>gl.domElement.toDataURL('image/jpeg',.91).split(',')[1]
 const a=W/2,b=H/2
 function pixel(scene,nahe=nah,ferne=fern){
  cam.near=nahe;cam.far=ferne;cam.updateProjectionMatrix()
  gl.render(scene,cam)
  const p=new Uint8Array(a*b*4)
  c.readPixels(a/2,b/2,a,b,c.RGBA,c.UNSIGNED_BYTE,p)
  return p
 }
 function abweichung(p,r,orte=null){
  let z=0
  for(let i=0;i<p.length;i+=4){
   const delta=Math.max(Math.abs(p[i]-r[i]),Math.abs(p[i+1]-r[i+1]),Math.abs(p[i+2]-r[i+2]))
   if(delta<=18)continue
   if(orte&&z<8)orte.push([a/2+i/4%a,H-1-b/2-Math.floor(i/(4*a)),delta])
   z++
  }
  return z
 }
 function mitte(p){
  let summe=0
  for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++){
   const i=((b/2+y)*a+a/2+x)*4
   summe+=.2126*p[i]+.7152*p[i+1]+.0722*p[i+2]
  }
  return +(summe/81).toFixed(2)
 }
 // Der Zielpunkt bleibt fest. Seitliche Bewegung quer zur Laufrichtung,
 // die Untersicht streicht entlang der Treppenkante.
 function kamera(art,t){
  const unten=art==='unten',oben=q.y>0?-1:1
  const u=unten?oben*(.9+t*.52):oben*(n===5?3.35:2.7)
  const v=unten?(n<8?-q.w/2-1.96:-.55):(n<8?.88:-.36)+t*.56
  const h=unten?-1.49:n<8?.73:.52
  const auge=[ziel[0]+X*u+Z*v,ziel[1]+h,ziel[2]+Z*u-X*v]
  const [x,y,z]=auge
  cam.position.set(x,y,z);cam.lookAt(...ziel)
  Object.assign(s.p,{x,z,y:y-1.65})
  // Ein fester Welttakt verhindert, dass Wetter oder Lampen den
  // Bildvergleich bei der Rückfahrt verfälschen.
  spiel.update(s,0,{},cam.position)
  return auge
 }
 let pruefung=[]
 window.foto=([art,i,nr,zurueck])=>{
  const auge=kamera(art,2*i/(nr-1)-1),p=pixel(welt)
  if(zurueck){
   const orte=[]
   return {rueckfahrt:abweichung(p,pruefung[i],orte),orte}
  }
  if(!i)pruefung=[]
  pruefung[i]=p
  const q={auge,mitte:mitte(p),bild:jpg()}
  if([0,Math.floor(nr/4),(nr-1)/2,Math.floor(3*nr/4),nr-1].includes(i)){
   q.wiederholung=abweichung(p,pixel(welt))
   q.nah=abweichung(p,pixel(welt,.085,fern))
   q.fern=abweichung(p,pixel(welt,nah,fern*1.5))
   const basis=pixel(einzeln)
   q.gruppenNah=abweichung(basis,pixel(einzeln,.085,fern))
   q.gruppenFern=abweichung(basis,pixel(einzeln,nah,fern*1.5))
   for(const o of teile)o.renderOrder*=-1
   q.reihenfolge=abweichung(basis,pixel(einzeln))
   for(const o of teile)o.renderOrder*=-1
   if(i===(nr-1)/2){
    q.isoliert={}
    for(const k of [...gruppen,'zusammen']){
     for(const o of teile)o.visible=k==='zusammen'||o.name===k
     pixel(einzeln)
     q.isoliert[k]=jpg()
    }
   }
  }
  return q
 }
 window.ende=()=>{spiel.dispose();for(const o of teile)o.material.dispose();box.dispose();gl.dispose()}
 return {karte:m.id,von:e.a.name,bis:e.b.name,ziel,nah,fern,breite:W,hoehe:H,ueberdeckungMm:fugen,ruecksprungMm:stirn,
  pixel:a*b,tiefenbits:c.getParameter(c.DEPTH_BITS),msaa:c.getContextAttributes().antialias,
  teile:Object.fromEntries(gruppen.map(k=>[k,teile.filter(o=>o.name===k).length]))}
}"""


def lauf(page, ziel, n, art, anzahl):
    reihe = []
    basis = f'{n:02}-{art}'
    for i in range(anzahl):
        q = page.evaluate('p=>foto(p)', [art, i, anzahl, False])
        q['datei'] = f'{basis}-{i:02}.jpg'
        (ziel / q['datei']).write_bytes(b64decode(q.pop('bild')))
        for name, bild in q.pop('isoliert', {}).items():
            (ziel / f'{basis}-{name}.jpg').write_bytes(b64decode(bild))
        reihe.append(q)
    for i in reversed(range(anzahl)):
        reihe[i].update(page.evaluate('p=>foto(p)', [art, i, anzahl, True]))
    # Ein kurzer Ausschlag mit direkter Rückkehr ist verdächtiger als
    # ein kontinuierlich heller werdendes Bild. Der Messwert ist ein Hinweis.
    for vorher, q, nachher in zip(reihe, reihe[1:], reihe[2:]):
        a, b = q['mitte'] - vorher['mitte'], q['mitte'] - nachher['mitte']
        q['ausschlag'] = round(min(abs(a), abs(b)), 2) if a*b > 0 else 0
    maxima = {k: max(q.get(k, 0) for q in reihe) for k in (
        'wiederholung', 'rueckfahrt', 'nah', 'fern', 'gruppenNah', 'gruppenFern', 'reihenfolge', 'ausschlag')}
    print(basis, maxima, flush=True)
    return {'maxima': maxima, 'bilder': reihe}


def vergleich(ziel):
    """Gemeinsame Bildfolge und Messwerte beider Durchläufe, auch offline."""
    vorher = ziel/'Vorher/Treppenkanten.json'
    if not vorher.exists():
        return
    alt = json.loads(vorher.read_text(encoding='utf-8'))
    neu = json.loads((ziel/'Treppenkanten.json').read_text(encoding='utf-8'))
    namen = {'5': 'Luzern', '7': 'Schöllenen', '8': 'Réduit', '12': 'Bern'}
    zeilen, auswahl = [], []
    for k, ort in neu.items():
        for art in ('unten', 'seitlich'):
            a, b = alt[k][art], ort[art]
            assert [q['auge'] for q in a['bilder']] == [q['auge'] for q in b['bilder']]
            text = namen[k]+' · '+art
            auswahl.append({'name': text, 'bilder': [q['datei'] for q in b['bilder']],
                            'gruppen': list(ort['teile'])+['zusammen']})
            werte = ''.join(f'<td>{a["maxima"][f]} → {b["maxima"][f]}</td>' for f in (
                'nah', 'fern', 'reihenfolge', 'wiederholung', 'rueckfahrt'))
            zeilen.append(f'<tr><th>{text}</th>{werte}</tr>')
    seite = """<!doctype html><html lang="de-CH"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Treppenkanten im Vergleich</title>
<style>body{background:#142229;color:#efefe7;font:16px/1.55 system-ui;margin:3vw auto;padding:0 3vw;max-width:1300px}
h1{font-size:1.55em}p{max-width:90ch}label{margin-right:1em}select,button{padding:.38em;font:inherit}
input{display:block;accent-color:#efc070;width:100%}main{display:grid;grid-template-columns:1fr 1fr;gap:1.1em}
img{display:block;width:100%;margin:.5em 0}th,td{padding:.33em .7em;border-bottom:1px solid #425359;text-align:right}
th:first-child{text-align:left}div{overflow:auto}a{color:#efc070}@media(max-width:760px){main{grid-template-columns:1fr}}</style>
<h1>Treppenkanten · seitliche Fahrt und Untersicht</h1>
<label>Ort <select id="ort"></select></label><label>Ansicht <select id="teile"></select></label>
<button id="lauf">Abspielen</button> <output id="bild"></output>
<input id="regler" type="range" min="0" aria-label="Augenposition">
<main><section>Ausgangsstand<img id="alt" alt="Ausgangsstand"></section>
<section>Arbeitsstand<img id="neu" alt="Arbeitsstand"></section></main>
<p>Der Regler führt beide Kameras synchron. Einzelne Baugruppen erscheinen in Diagnosefarben am mittleren Blickpunkt. Am Kai wechseln sich die Farben der Sockel ab, damit ihre Fugen sichtbar werden.</p>
<div><table><thead><tr><th>Position</th><th>Nahgrenze</th><th>Fernweite</th><th>Zeichenfolge</th>
<th>Wiederholung</th><th>Rückfahrt</th></tr></thead><tbody>ZEILEN</tbody></table></div>
<p>Höchste Anzahl veränderter Pixel vor und nach der Korrektur. Pro Stellung wird der mittlere Ausschnitt von 320 × 180 Pixeln vor der JPEG-Kompression verglichen. Ein Kanal muss sich um mehr als 18 von 255 ändern. Die Projektion wechselt von 0,048 auf 0,085 m Nahgrenze oder von 480 auf 720 m Fernweite. Die umgekehrte Zeichenfolge betrifft nur die farbig markierten Treppenteile.</p>
<p>Die Spielwelt steht während der Kamerafahrt still. Die Wiederholung und Rückfahrt zeigen, ob dieselbe Kameraposition wieder dasselbe Bild liefert. Einzelpixel an Kanten bleiben im <a href="Treppenkanten.json">Messprotokoll</a> vermerkt. Die <a href="Vorher/Treppenkanten.json">Referenzmessung</a> enthält die Ausgangswerte.</p>
<script>
const daten=DATEN,feld=id=>document.getElementById(id),ort=feld('ort'),wahl=feld('teile'),regler=feld('regler'),lauf=feld('lauf')
let timer=null
function halt(){clearInterval(timer);timer=null;lauf.textContent='Abspielen'}
function zeige(){
 const liste=daten[ort.selectedIndex].bilder
 const pfad=wahl.value?liste[0].replace(/-00[.]jpg$/,'-'+wahl.value+'.jpg'):liste[+regler.value]
 feld('alt').src='Vorher/'+pfad;feld('neu').src=pfad
 feld('bild').textContent=wahl.value?'Mittelstellung':(+regler.value+1)+' / '+liste.length
}
for(const d of daten)ort.add(new Option(d.name))
ort.onchange=()=>{
 const d=daten[ort.selectedIndex];wahl.replaceChildren(new Option('Spielwelt',''))
 for(const k of d.gruppen)wahl.add(new Option(k))
 regler.max=d.bilder.length-1;regler.value=+regler.max/2;wahl.onchange()
}
wahl.onchange=()=>{halt();lauf.disabled=regler.disabled=!!wahl.value;zeige()}
regler.oninput=()=>{halt();zeige()}
lauf.onclick=()=>{
 if(timer){halt();return}
 let richtung=1;lauf.textContent='Pause'
 timer=setInterval(()=>{if(+regler.value===+regler.max)richtung=-1;if(+regler.value===0)richtung=1
  regler.value=+regler.value+richtung;zeige()},65)
}
ort.onchange()
</script></html>"""
    (ziel/'Vergleich.html').write_text(seite.replace('ZEILEN', ''.join(zeilen))
                                      .replace('DATEN', json.dumps(auswahl, ensure_ascii=False)), encoding='utf-8')


def pruefen(a):
    a.ausgabe.mkdir(exist_ok=True, parents=True)
    server = HELFER['Server']
    handler = partial(HELFER['Lokal'], directory=a.spiel.resolve().parent)
    daten = {}
    with server(('127.0.0.1', 0), handler) as web, sync_playwright() as pw:
        Thread(target=web.serve_forever, daemon=True).start()
        br = pw.chromium.launch(channel='chrome', args=['--enable-gpu', '--use-angle=d3d11', '--mute-audio'])
        try:
            for n in a.kapitel:
                page = br.new_page()
                fehler = []
                page.on('pageerror', lambda exc: fehler.append(str(exc)))
                page.on('console', lambda msg: fehler.append(msg.text) if msg.type == 'error' else None)
                page.route('**/fehldruck/probe', lambda route: route.fulfill(content_type='text/html', body=
                           '<meta charset="utf-8"><link rel="icon" href="data:,"><script src="../assets/cast/three.min.js"></script>'))
                page.goto(f'http://127.0.0.1:{web.server_port}/fehldruck/probe')
                q = page.evaluate(AUFBAU, [n, KANTEN[n]])
                daten[n] = q
                for art in ['seitlich', 'unten']:
                    q[art] = lauf(page, a.ausgabe, n, art, a.bilder)
                page.evaluate('ende()')
                page.close()
                assert not fehler, fehler
                (a.ausgabe/'Treppenkanten.json').write_text(
                    json.dumps(daten, ensure_ascii=False, indent=1)+'\n', encoding='utf-8')
        finally:
            br.close()
            web.shutdown()
    if a.referenz:
        return
    vergleich(a.ausgabe)
    for karte in daten.values():
        # Bei x um -200 m beträgt eine Float32-Einheit rund 0,015 mm.
        assert all(abs(x)<.05 for x in karte['ueberdeckungMm']), karte['ueberdeckungMm']
        assert all(x>.05 for x in karte['ruecksprungMm']), karte['ruecksprungMm']
        for art in ['seitlich', 'unten']:
            m = karte[art]['maxima']
            # Einzelpixel an bewegten Konturen sind im Protokoll samt Lage
            # erhalten. Eine Mehrpixelabweichung am gleichen Blickpunkt gilt als Fehler.
            assert max(m['wiederholung'], m['rueckfahrt'])<=1, (karte['karte'], art, m)
            # Die Farbmarkierung soll auch bei umgekehrter Zeichenfolge
            # und anderer Tiefenpräzision bis auf dünne Schnittkanten stabil sein.
            assert max(m['gruppenNah'], m['gruppenFern'], m['reihenfolge'])<karte['pixel']/1000, m


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--spiel', type=Path, default=SPIEL)
    parser.add_argument('--referenz', action='store_true', help='Ausgangsbefunde ohne Sollvergleich erfassen')
    parser.add_argument('--ausgabe', type=Path, default=ZIEL)
    parser.add_argument('--bilder', type=int, default=33)
    parser.add_argument('--kapitel', type=int, nargs='+', choices=list(KANTEN), default=list(KANTEN))
    args = parser.parse_args()
    if args.bilder < 3 or not args.bilder % 2:
        parser.error('--bilder muss ungerade und mindestens 3 sein')
    pruefen(args)
