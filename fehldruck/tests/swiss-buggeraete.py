"""W1/W7. Kurze Ergänzung ab echtem, weitergeflogenem V3-Cockpitstand."""
import argparse,importlib,json
from pathlib import Path
from playwright.sync_api import sync_playwright
film=importlib.import_module('swiss-luftfilm')
film.BRIDGE+="""
 window.sperrprobe=()=>{
  const v=fahrzeug(s),a=v.pave
  return {mode:s.mode,n:a.raketen.slice(),r:a.reserve,m:a.modus,angriff:s.sw.ride.schuss,
      slot:s.w.slot,g:s.w.slots[s.w.slot].id,quelle:eingabeart,ton:audio.stats().miniguns}
 }
 window.padCheck=()=>pad.poll(performance.now())
 window.weiterTest=()=>resume()
 window.bugLaden=()=>{const raw=JSON.stringify(s);return spurStart(raw)}
"""
def test(pg,url,spur,ziel,ger):
    pad=ger=='pad'
    touch=ger in ('links','rechts','eng')
    if pad:
        pg.add_init_script("""window.t=[];window.an=true
        Object.defineProperty(navigator,'getGamepads',{value:()=>an?[{index:0,connected:true,axes:[0,0,0,0],
        buttons:Array.from({length:17},(_,n)=>({pressed:t.includes(n),value:Number(t.includes(n))}))}]:[]})""")
    if ger=='links':
        pg.add_init_script("""localStorage.setItem('nassfutter.fehldruck.touch.v1',JSON.stringify({landscape:{mirror:true,profil:'kompakt'}}))""")
    film.laden(pg,url,spur)
    daten=[]
    def tick(n=5):
        aktuell=pg.evaluate('n=>eingabetest(n)',n)
        daten.append(aktuell)
        return aktuell
    def foto(name):pg.screenshot(path=ziel/(ger+'-'+name+'.jpg'),type='jpeg',quality=94)
    ori=tick()
    if touch:
        def tippen(k):
            b=pg.locator('#bugfelder [data-key='+k+']')
            ort=b.bounding_box()
            assert ort['height']>=44 and ort['width']>=44
            b.tap()
            assert b.evaluate("b=>getComputedStyle(b).backgroundColor")=='rgba(0, 0, 0, 0)'
            return tick(7)
        pg.keyboard.press('h')
        assert tick()['quelle']=='tastatur'
        assert tippen('paveModus')['modus']=='frei'
        assert tippen('paveModus')['modus']=='lock'
        foto('modus')
        assert tippen('paveModus')['modus']=='frei'
        pg.locator('#touch [data-key=alt]').tap()
        assert sum(tick(30)['munition'])==7
        q=tippen('paveLaden')
        assert q['laden'] and q['hand']==ori['hand']
        foto('laden')
        assert tick(390)['reserve']==23
        # Die beiden Schaltflächen dürfen weder unter Zoom noch Feuer liegen.
        assert pg.evaluate("""()=>[...document.querySelectorAll('#bugfelder button')].every(b=>{
         const r=b.getBoundingClientRect()
         return [0.1,0.5,0.9].every(f=>document.elementFromPoint(r.left+r.width*f,r.top+r.height/2)===b)
        })""")
    elif pad:
        pg.evaluate('()=>{t=[5,7]}')
        q=tick(28)
        assert q['munition']==[3,3]
        pg.evaluate('()=>{an=false;padCheck()}')
        assert pg.evaluate('sperrprobe().mode')=='paused'
        pg.evaluate('()=>{an=true;padCheck();weiterTest()}')
        z=tick(110)
        assert z['munition']==q['munition'] and z['schuss']==q['schuss']
        pg.evaluate('()=>{t=[]}');tick(10)
        pg.evaluate('()=>{t=[5]}')
        assert sum(tick(8)['munition'])==5
    else:
        pg.keyboard.down('h');pg.keyboard.down('h')
        assert tick()['modus']=='lock'
        pg.keyboard.up('h');pg.keyboard.press('h')
        assert tick()['modus']=='frei'
        pg.keyboard.down('b')
        q=tick(27)
        assert q['munition']==[3,3]
        pg.evaluate("()=>dispatchEvent(new Event('blur'))")
        assert pg.evaluate('sperrprobe().mode')=='paused'
        pg.evaluate('weiterTest()')
        pg.keyboard.down('b')
        assert tick(95)['munition']==[3,3]
        pg.keyboard.up('b');tick()
        pg.keyboard.down('b')
        q=tick(27)
        pg.evaluate('bugLaden()')
        z=tick(90)
        assert q['munition']==[2,2]==z['munition']
        assert z['hand']==ori['hand'] and z['schuss']==q['schuss']
        pg.keyboard.up('b')
    (ziel/(ger+'.json')).write_text(json.dumps(daten,indent=1),encoding='utf8')
    print(ger,'OK',flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('spur',type=Path)
    p.add_argument('ziel',type=Path)
    p.add_argument('geraete',nargs='*')
    opt=p.parse_args()
    opt.ziel.mkdir(exist_ok=True,parents=True)
    web=film.server()
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
            for ger in opt.geraete or ['links','rechts','eng','pad','tastatur']:
                mobil=ger in ('links','rechts','eng')
                w,h=(667,320) if ger=='eng' else (844,390) if mobil else (1280,720)
                pg=browser.new_page(viewport={'width':w,'height':h},has_touch=mobil,is_mobile=mobil)
                test(pg,'http://127.0.0.1:%d/fehldruck/'%web.server_port,opt.spur,opt.ziel,ger)
                pg.close()
            browser.close()
    finally:web.shutdown()
