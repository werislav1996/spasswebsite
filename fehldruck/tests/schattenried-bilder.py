"""WebGL-Vergleich in einem frischen Chromium-Profil, mit --staende aus schattenried-staende.mjs."""
from argparse import ArgumentParser
from io import BytesIO
from json import loads
from zipfile import ZipFile
from pathlib import Path
from subprocess import check_output
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = '901028dd9880d99f5f1c7f98536b7a6de2e298aa'
OUT = ROOT / 'previews' / 'schattenried-11'
# x, y, z, Blickziel x, y, z. Separate Posen für Fotos, keine Begehungsnachweise.
POSEN = {
    'waldrand': [-218,0,-114,-132,9,-40],
    'steg': [-208.8,0,-70,-205,.25,-53],
    'zaun': [-154,0,-114,-118,1,-94],
    'wetter': [-218,0,-132.64,-220,1,-137.8],
    'h1-nord': [-135,0,-82,-135,5,-50],
    'schlepper': [-111,0,-36,-105.5,1.2,-41],
    'packtisch': [117,0,-8,112,1.1,-14],
    'buero': [104,0,-33.2,98.25,1.4,-44],
    'disposition': [154,0,-41,164,1.2,-40],
    'tor': [-202,0,-27,-157,4,-27],
    'h1': [-165,0,-27,-114,5,-27],
    'bucht': [-91,0,-27,-61,2.2,-26],
    'werkstiege': [-42,0,-27,-37,4,-13],
    'podest': [-40,4,-13,-12,8,-13],
    'ost': [40,0,-3,11,7,-3],
    'leitstand': [1,8,-5,-1.6,9.4,.2],
    'fenster': [-.5,8,-.65,14,2,63],
    'vorfeld': [-30,0,119,-31,1.8,71],
    's17': [29,0,39,26,3,60],
    's18': [84,0,162,91,3,185],
    'h2': [81,0,-3,119,3,-3],
    'ausgang': [172,0,123,232,2,123],
    'talstrasse': [161,0,158,162,3,190],
    'gabel': [300,2,60,415,12,35],
    'portal': [378,1,61,435,6,60],
    'talblick': [100,19,80,5,15,235],
    'hang': [-178,10,38,-117,35,-150],
    'h1-ost': [-111,0,-32,-143,4,-36],
}
# Gleiche gültige Stände, gleicher Spieltakt. Die Optik folgt dem echten Orbit.
PROBE = """
const {lesen:standLesen}=await import('./swiss-lauf.js')
window.aufnahme=({pose,save,sek,ziel,aus,sprung})=>{
 s=save?standLesen(save):newGame(false,'swiss10')
 if(!s||s.op!=='swiss10')throw Error('Ungültige Aufnahme')
 if(!save)s.t=4
 if(sprung)Object.assign(s.p,sprung)
 if(sek!=null){
  const f=s.sw.flugplatz
  if(!s.sw.seat)step(s,{use:true},1/120,()=>{})
  for(let j=0;j<14000 && f.sekunden<sek;j++)step(s,{},1/120,()=>{})
  if(!s.sw.seat||s.mode!=='play'||f.sekunden<sek)throw Error('Umlauf '+f.sekunden)
  if(aus){
   step(s,{use:true},1/120,()=>{})
   for(let i=0;i<170&&s.sw.seat;i++)step(s,{},1/120,()=>{})
   if(s.sw.seat)throw Error('Ausstieg fehlt')
  }
 }
 if(pose){
  const [x,y,z,X,Y,Z]=pose
  Object.assign(s.p,{x,y,z,yaw:Math.atan2(X-x,z-Z),pitch:Math.atan2(Y-y-1.65,Math.hypot(X-x,Z-z))})
 }
 if(ziel){
  const v=s.sw.ride.flotte.find(q=>q.id==='ac'),a=v.optik
  const [x,y,z]=ziel
  if(ziel.length===4){
   // Nur zur Bildkomposition. Der Eingabetest fährt die Optik über controls.
   v.bildwinkel=ziel[3]
  }
  Object.assign(s.p,{yaw:Math.atan2(x-a.x,a.z-z),pitch:Math.atan2(y-a.y,Math.hypot(x-a.x,z-a.z))})
 }
 previous=null
 // Die Edition wertet das Sichtfeld des letzten Bildes aus.
 render(0);render(0)
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 return [renderer.domElement.width,renderer.domElement.height,ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
         s.sw.flugplatz.sekunden,s.sw.flugplatz.kurs,renderer.info.render.calls]
}
window.bildzeit=async()=>{
 const werte=[]
 for(let i=0;i<46;i++){
  const t=await new Promise(requestAnimationFrame)
  render(1/60)
  if(i>=5)werte.push(t)
 }
 const ms=werte.slice(1).map((t,i)=>t-werte[i]).sort((a,b)=>a-b)
 return [ms[19],ms[37],ms.at(-1)].map(n=>+n.toFixed(2))
}
"""
def aufnehmen(browser, args, mobil=False):
    page = browser.new_page(viewport={'width': 780 if mobil else 1088, 'height': 360 if mobil else 612},
                            is_mobile=mobil, has_touch=mobil)
    errors=[]
    page.on('pageerror', lambda e: (errors.append(e.stack), print(e.stack,flush=True)))
    # Vor Adlerauge hatten Atlas, Kapitelwahl und Lauf gemeinsam zwölf Einträge.
    # Für die Vergleichsbilder immer den vollständigen damaligen Modulstand laden.
    alt = None
    if args.serie=='vorher':
        files=check_output(['git','ls-tree','-r','--name-only',BASE,'--','fehldruck'],cwd=ROOT.parent,encoding='utf8')
        scripts=[name for name in files.splitlines() if name.endswith('.js')]
        with ZipFile(BytesIO(check_output(['git','archive','--format=zip',BASE,'--',*scripts],cwd=ROOT.parent))) as archiv:
            alt = {n:archiv.read(n) for n in archiv.namelist() if n.endswith('.js')}
    def script(route):
        p=route.request.url.split('/fehldruck/')[1].split('?')[0]
        src=alt['fehldruck/'+p].decode('utf8') if alt is not None else (ROOT/p).read_text('utf8')
        if p=='main.js':
            src=src.replace('resize();menu()',PROBE+'\nresize();menu()').replace(
                'function animate(now){','function animate(now){if(s.sw){requestAnimationFrame(animate);return}')
        route.fulfill(content_type='text/javascript; charset=utf-8',body=src)
    page.route('**/fehldruck/**/*.js*' if alt is not None else '**/fehldruck/main.js*',script)
    page.add_init_script("localStorage.setItem('nassfutter.fehldruck.swissman.v1.kapitel','10')")
    page.set_default_timeout(100000)
    page.goto(args.url)
    page.click('#swissman')
    rang = '10' if alt is not None else '11'
    page.locator('.swListe').get_by_role('button',name=rang+' Schwarzer Himmel',exact=True).click()
    def stand(name):
        return (args.staende/(name+'.json')).read_text('utf8')
    bilder={'start':{},**{k:{'pose':v} for k,v in POSEN.items()}}
    bilder.update({
        'sitz':dict(save=stand('konsole')),
        'vor-abfahrt':dict(save=stand('konsole'),pose=[-24,0,81,-31,1,108]),
        'nach-abfahrt':dict(save=stand('rueckkehr'),pose=[-24,0,81,-31,1,108]),
        'crew-am-tor':dict(save=stand('rueckkehr'),pose=[-60,0,-5,-67,1.3,-14]),
        'west':dict(save=stand('konsole'),sek=12,ziel=[-67,0,43]),
        'halt':dict(save=stand('fahrt'),ziel=[-29,1,95,5]),
        'aussteigen':dict(save=stand('ausstieg'),ziel=[-64,1,-12,5]),
        'geleit':dict(save=stand('konsole'),sek=59,ziel=[58,0,106]),
        'sued':dict(save=stand('konsole'),sek=64,ziel=[58,0,106]),
        'gabel-luft':dict(save=stand('konsole'),sek=81,ziel=[323,0,44]),
        'zurueck':dict(save=stand('konsole'),sek=112,aus=True),
    })
    if args.sprung and not mobil and args.serie=='nachher':
        for frame in loads(args.sprung.read_text('utf8')):
            bilder[f"sprung-{frame['t']:03d}"]={'sprung':frame['p']}
    for name,spec in bilder.items():
        if args.nur and name not in args.nur:continue
        if mobil and name not in ('sitz','west','sued','zurueck'):continue
        hud=mobil or name in ('west','sued','halt','aussteigen','geleit','gabel-luft')
        page.evaluate("hud=>document.getElementById('game').style.visibility=hud?'visible':'hidden'",hud)
        print(name,page.evaluate('a=>aufnahme(a)',spec),flush=True)
        if name in ('tor','fenster','west','zurueck') and not mobil and not args.schnell:
            print('p50/p95/max',name,page.evaluate('bildzeit()'),flush=True)
        page.screenshot(path=OUT/f"{args.serie}-{'mobil-' if mobil else ''}{name}.jpg",quality=89)
    assert not errors,errors
    page.close()

if __name__=='__main__':
    ap=ArgumentParser()
    ap.add_argument('serie',choices=['vorher','nachher'])
    ap.add_argument('--staende',required=True,type=Path)
    ap.add_argument('--url',default='http://127.0.0.1:8227/fehldruck/')
    ap.add_argument('--nur',nargs='+')
    ap.add_argument('--ausgabe',type=Path,default=OUT)
    ap.add_argument('--sprung',type=Path)
    ap.add_argument('--schnell',action='store_true')
    args=ap.parse_args()
    OUT=args.ausgabe
    OUT.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
        aufnehmen(b,args)
        if args.serie=='nachher' and (not args.nur or set(args.nur)&{'sitz','west','sued','zurueck'}):
            aufnehmen(b,args,True)
        b.close()
