"""Vergleichsbilder und Eingabeläufe am lokalen serve.py. Je Lauf ein frisches Profil."""
import argparse
from pathlib import Path
from subprocess import check_output
from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parents[1]
BILDER = GAME/'previews'/'kloten-02'
BASIS = '7df27531db8c9d82750d2200b7fd6476bebbcb37'
# Fussposition, Drehung und Neigung. Nur für Bildmessungen und nie im Wegtest.
BLICKE = {
    'parkdeck': [-268,12,-96,1.76,-.04,1],
    'abflug': [-119,6,-62,1.06,.27,2],
    'podest': [-120,9.62,-71.54,2.54,-.32,2],
    'ankunft': [-162,0,54,1.38,.025,2],
    'band': [14,0,3.7,1.07,-.08,3],
    'tunnel': [51,0,87,1.571,.02,3],
    'werkzeuggang': [135,0,208,2.34,-.025,5],
    'abfahrt': [212,0,251,-2.685,-.045,6],
}
DETAILS = {
    'check-in': [-175,6,-60,-.17,.06,2],
    'passerelle': [-268,6,-42,2.1,-.18,1],
    'brueckenkopf': [-74,6,-63,2.03,.045,2],
    'material': [111,0,86,-3.03,-.09,4],
    'werkbank': [135,0,182,-2.8,-.135,5],
    'frachthangar': [272,0,190,-1.76,.12,5],
}
PROBE = """
const {verkehr:klotenVerkehr}=await import('./swiss-requisiten.js')
window.klotenBild=([x,y,z,yaw,pitch,phase])=>{
 s=newGame(false,'swiss02')
 s.stage=s.sw.phase=phase
 s.t=8
 if(phase===6){s.sw.abfahrt=6.6;s.sw.fluchtweg=1.4/10.8;klotenVerkehr(s,0)}
 Object.assign(s.p,{x,y,z,yaw,pitch})
 previous=null
 render(0)
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 return [renderer.domElement.width,renderer.domElement.height,ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)]
}
window.klotenZeit=async()=>{
 const a=[]
 for(let j=0;j<133;j++){
  const t=await new Promise(requestAnimationFrame)
  render(1/60)
  if(j>11)a.push(t)
 }
 const ms=a.slice(1).map((t,i)=>t-a[i]).sort((a,b)=>a-b)
 return [...[ms[59],ms[113],ms[119]].map(t=>+t.toFixed(2)),ms.filter(t=>t>40).length]
}
window.klotenWeg=async modus=>{
 const {spielen}=await import('./tests/swiss-weg.mjs')
 // Die Kapitelwahl ist eine Probe ohne Weiter-Knopf. Für den Folgetest
 // dasselbe Kapitel über den regulären Kampagnenspeicher beginnen.
 const {lauf}=await import('./swiss-lauf.js')
 begin(lauf(localStorage).start(2,false,'normal'),true)
 const gezeigt=new Set()
 const result=spielen(s,modus,e=>{if(e.type==='swissSave')emit(e)},{
  nachTakt(q){
   if(q.mode!=='play'||gezeigt.has(q.stage))return
   previous=null
   render(0)
   if((getComputedStyle($('game')).visibility==='hidden')!==!!modus)throw Error('HUD')
   gezeigt.add(q.stage)
  }
 })
 if(gezeigt.size!==6)throw Error('Fehlende Phase')
 if(!s.sw.connected||!s.sw.fracht||!s.sw.abfahrt||s.mode!=='report')throw Error('Abschluss fehlt')
 report()
 return [result.sekunden,result.meter,result.hp,s.sw.fluchtweg]
}
window.klotenStatus=()=>[s.op,s.mode,s.difficulty,s.sw?.phase]
"""

def vorbereiten(page, url, extra='', basis=False):
    # Auch die gemeinsame Bewegung und der Testspieler stammen bei
    # Vergleichsbildern des alten Standes aus dem damaligen Commit.
    alt=set()
    if basis:
        alt.update(check_output(['git','diff','--relative','--name-only','--diff-filter=M',
                                 BASIS,'--','*.js','*.mjs'],cwd=GAME,encoding='utf8').splitlines())
    def script(route):
        pfad=route.request.url.split('/fehldruck/')[1]
        src=(check_output(['git','show',BASIS+':fehldruck/'+pfad],cwd=GAME,encoding='utf8')
             if pfad in alt else (GAME/pfad).read_text('utf8'))
        if pfad=='main.js':
            src=src.replace('resize();menu()',PROBE+extra+'\nresize();menu()').replace(
                'function animate(now){','function animate(now){if(s.sw){requestAnimationFrame(animate);return}')
        elif pfad.startswith('tests/'):
            src=src.replace("import assert from 'node:assert/strict'", """
const process={env:{},argv:[]}
function assert(ok,msg){if(!ok)throw Error(msg)}
assert.equal=(a,b)=>assert(a===b,a+' != '+b)
""")
        route.fulfill(content_type='text/javascript; charset=utf-8',body=src)
    for f in alt | {'main.js','tests/swiss-weg.mjs','tests/swiss-fahrer.mjs'}:
        page.route('**/fehldruck/'+f,script)
    errors=[]
    page.on('pageerror',lambda e:(errors.append(e.stack),print(e.stack,flush=True)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.add_init_script("localStorage.setItem('nassfutter.fehldruck.swissman.v1.kapitel','2')")
    page.set_default_timeout(75000)
    page.goto(url)
    page.click('#swissman')
    page.click('.swListe button:nth-child(2)')
    if not basis:page.click('#ausgabeplan .red')
    page.wait_for_function("klotenStatus()[0]==='swiss02'")
    return errors

def lauf(browser, args, modus):
    page=browser.new_page(viewport={'width':1120,'height':630})
    errors=vorbereiten(page,args.url,basis=args.serie=='vorher')
    print('Start',page.evaluate('klotenStatus()'),flush=True)
    if modus==1:
        page.add_style_tag(content='#game{visibility:hidden!important}')
    print('Lauf',modus,page.evaluate('(m)=>klotenWeg(m)',modus),flush=True)
    page.click('#alpenrot button.red')
    if args.serie!='vorher':page.click('#ausgabeplan .red')
    status=page.evaluate('klotenStatus()')
    assert status[:2]==['swiss03','play'],status
    print('Weiter',status,flush=True)
    assert not errors,errors
    page.close()

def bilder(browser,args,mobil):
    page=browser.new_page(viewport={'width':740 if mobil else 1120,'height':360 if mobil else 630},
                          is_mobile=mobil,has_touch=mobil)
    errors=vorbereiten(page,args.url,basis=args.serie=='vorher')
    if not mobil:
        page.add_style_tag(content='#game{visibility:hidden!important}')
    BILDER.mkdir(exist_ok=True,parents=True)
    blicke=DETAILS if args.nur=='details' else BLICKE
    for name,blick in blicke.items():
        if args.nur=='zeit' and name not in ('abflug','band','tunnel'):continue
        if mobil and name not in ('parkdeck','abfahrt'):continue
        info=page.evaluate('q=>klotenBild(q)',blick)
        if name=='parkdeck':print(args.serie,info,flush=True)
        if not mobil and name in ('abflug','band','tunnel'):
            print(args.serie,name,'p50/p95/max ms, >40 ms',page.evaluate('klotenZeit()'),flush=True)
        if args.nur=='zeit':continue
        prefix='hud' if mobil else 'detail' if args.nur=='details' else args.serie
        page.screenshot(path=BILDER/f"{prefix}-{name}.jpg",quality=90)
    assert not errors,errors
    page.close()

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('serie',choices=['vorher','nachher'])
    ap.add_argument('--url',default='http://127.0.0.1:8218/fehldruck/')
    ap.add_argument('--nur',choices=['bilder','wege','zeit','details'])
    args=ap.parse_args()
    if args.nur=='details' and args.serie=='vorher':
        ap.error('Details gelten nur für die umgebaute Karte.')
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
        if args.nur!='wege':
            bilder(b,args,False)
            if args.serie=='nachher' and args.nur not in ('zeit','details'):bilder(b,args,True)
        if args.nur in (None,'wege'):
            for modus in (0,1):lauf(b,args,modus)
        b.close()
