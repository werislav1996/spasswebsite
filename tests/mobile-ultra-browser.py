"""Mobile Ultra in den beiden Diana-Missionen, Serious Ted, Ted 'em Up,
Ted Invaders, Ted Wars und Martin City mit lokal ausgelieferten Originaldateien.

python -X utf8 tests/mobile-ultra-browser.py [--out ORDNER] [--base QUELLSTAND]
"""
import argparse
import json
import mimetypes
import statistics
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PAGES = {'03a':'callofteddy.html','03b':'terminal-ted.html','06':'serious-ted/index.html?test',
         '16':'ted-shooter.html','17':'ted-invaders/index.html','19':'ted-wars.html','21':'martin-city.html'}
INIT = """(() => {
 let seed=12901;
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 Element.prototype.requestPointerLock=undefined;
 const raf=window.requestAnimationFrame.bind(window);
 window.requestAnimationFrame=fn=>{
   if(['frame','loop','draw'].includes(fn.name)){window.tickGame=fn;return 1}
   return raf(fn);
 };
 window.tick=(n=1,hz=60)=>{for(let i=0;i<n;i++) tickGame(window.nowGame=(window.nowGame||performance.now())+1000/hz)};
 window.clickId=id=>document.getElementById(id).click();
 window.stats=()=>({});
})()"""
# Probes are injected only into this test's local responses.
HOOKS = {
 'serious-ted/effects.js':('function tick(g, dt, t, cam) {','window.fxCount=()=>pool.filter(v=>v.t>0).length;'),
 'serious-ted/weapon-effects.js':('function tick(gun, g, dt) {','window.flashState=()=>[light.intensity,haze.filter(v=>v.t>0).length];'),
 'serious-ted/render.js':('let list = buckets.get(key);','if(d>20&&d<30&&!e.t.boss)window.actorDetail=[d,far];'),
 'callofteddy.html': ('window.TeddyGame={',"""window.stats=()=>({quality,tier,W,H,floor:floorCanvas.width,age:game.s.shotAge,weapon:game.s.weaponIndex,aim:focusMix,ammo:game.s.weapons[game.s.weaponIndex].ammo,calm:reducedMotion});
 window.tickHero=dt=>loop(lastTime*1000+dt);window.hero=game;"""),
 'assets/callofteddy/terminal.js':('reset();checkpoint=readChapter();',"""window.stats=()=>({preference,quality,geometry:geometryLevels.length,reflections:reflections.filter(r=>r.visible).length,age:player.shotAge,weapon:player.weapon,aim:aimMix,ammo:player.ammo,calm,atlas:window.atlasSize?.()});
 window.tickHero=dt=>draw(last+dt);window.getHero=()=>player;"""),
 'ted-shooter.html':('renderer = new window.TedRenderer(canvas,images);',"""window.stats=()=>({dpr:renderer._dpr,reducedFx,world:game.world,weapon:game.player.weapon,particles:renderer.particles.length,rings:renderer.rings.length,energy:game.player.energy});
 window.gamePair=()=>[game,renderer];"""),
 'ted-wars.html':('renderer=new WarRenderer(canvas,Object.fromEntries(entries));',"""window.stats=()=>({dpr:renderer.dpr,reduced:renderer.reducedMotion,phase:game.phase,weapon:game.active?.weapon,particles:renderer.particles.length,seed:game.seed});
 window.gamePair=()=>[game,renderer,replay];"""),
}
def host(route, root):
    name=urlsplit(route.request.url).path.lstrip('/')
    file=(root/name).resolve()
    if not file.is_relative_to(root) or not file.is_file():
        return route.fulfill(status=404,body='')
    if name in HOOKS or name=='assets/callofteddy/terminal-light.js':
        data=file.read_text('utf8')
        if name in HOOKS:
            marker,code=HOOKS[name]
            assert data.count(marker)==1,marker
            data=data.replace(marker,code+marker)
        elif 'const floorMap=' not in data:
            data=data.replace('shadows.flipY=false','window.atlasSize=()=>shadows.image.width;shadows.flipY=false')
        else:
            data=data.replace('let previous=-1;', 'window.atlasSize=()=>floorMap.value.image.width;let previous=-1;')
        data=data.encode()
    else:
        data=file.read_bytes()
    route.fulfill(body=data,content_type=mimetypes.guess_type(name)[0] or 'application/octet-stream')

def scene(browser, key, root, touch, base, out, size=(844,390), dpr=2, hz=60, reduced=False, seconds=0):
    label=('vorher-PC' if base else 'Ultra-Touch' if touch else 'Ultra-PC')+f'-{size[0]}-{dpr}x-{hz}Hz'+('-ruhig' if reduced else '')
    dest=out/key[:2]/(key+'-'+label) if out else None
    if dest:
        dest.mkdir(parents=True,exist_ok=True)
    print('Start',key,label,flush=True)
    p=browser.new_page(viewport=dict(zip(('width','height'),size)),has_touch=touch,is_mobile=touch,
                       device_scale_factor=dpr,reduced_motion='reduce' if reduced else 'no-preference')
    p.set_default_timeout(30000)
    p.route('**/*',lambda route:host(route,root))
    p.add_init_script(INIT)
    errors=[]
    p.on('pageerror',lambda e:(print(str(e),flush=True),errors.append(str(e))))
    ev=p.evaluate
    def click(selector):
        p.locator(selector).first.evaluate('el=>el.click()')
    def step(n):
        ev('([n,hz])=>tick(n,hz)',[n,hz])
    def select(selector,value):
        p.locator(selector).evaluate("""(el,v)=>{el.value=v;for(const type of ['input','change'])
          el.dispatchEvent(new Event(type,{bubbles:true}))}""",value)
    values={}
    def snap(phase):
        values[phase]=ev("""()=>({...stats(),canvases:[...document.querySelectorAll('canvas')].filter(c=>c.clientWidth>0).map(c=>[c.id,c.width,c.height])})""")
        if dest:
            p.screenshot(path=dest/(phase+'.png'),animations='disabled')
    try:
        p.goto('http://games.test/'+PAGES[key])
        p.wait_for_function("!!window.tickGame",polling=50)
        if key.startswith('03'):
            term=key=='03b'
            if not term:
                p.wait_for_function('TeddyGame.getState().ready',polling=50)
            select('#quality' if term else '#graphicsMenu',('2' if term else 'high') if base else 'ultra')
            click('#go' if term else '#startBtn')
            ev('window.tick=(n=1,hz=60)=>{for(let i=0;i<n;i++)tickHero(1000/hz)}')
        if key=='06':
            click('[data-cmd=options]')
            select('[data-opt=quality]','2' if base else '3')
            click('[data-cmd=back]')
            ev("""()=>{seriousTed.start('campaign',0);window.stats=()=>{
             const {g,settings}=seriousTed;return {tier:settings.quality,parts:window.fxCount?.(),flash:window.flashState?.(),lod:window.actorDetail,limit:g.limit,alive:g.enemies.filter(e=>e.hp>0).length,
             arrays:Object.fromEntries(Object.keys(g).filter(k=>Array.isArray(g[k])).map(k=>[k,g[k].length]))}}}""")
        if key in ('16','19'):
            if not base:
                click('#ultraSetting')
            click('#startMission' if key=='16' else '#startButton')
            ev('window.nowGame=performance.now()+1900')
        if key=='17':
            if not base:
                click('#ultra')
            click('#play')
            ev('window.stats=()=>({state:g.state,mono,armada:g.fleet.length,shot:!!g.shot,score:g.score,ruhig:reduced.matches})')
        if key=='21':
            if not base:
                click('#settings')
                click('#choices button:text("Grafik")')
                click('#choices button:last-child')
            click('#new')
            ev("""()=>{window.G=martinCity.game;window.S=G.s;window.stats=()=>({prefs:MC.Kit.prefs,mode:S.mode,weapon:S.selected,fx:S.fx.length,shots:S.shots?.length,pose:S.pose,kick:S.kick,visual:S.visual.map(v=>v.cue),low:martinCity.view.lowDetail})}""")
            ev('S.ammo[1]=36;G.select(1)')
            step(hz//2)
        step(4)
        snap('01-start')
        if key=='06':
            ev("document.getElementById('world').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'mouse',button:0}))")
        elif key=='21':
            p.mouse.move(size[0]*.63,size[1]*.51)
            p.mouse.down()
        elif key=='16':
            p.keyboard.press('3')
            p.keyboard.press('Shift')
        elif key=='19':
            p.keyboard.down('Space')
            step(hz//3)
            p.keyboard.up('Space')
        else:
            p.keyboard.press('Space')
        step(max(1,round(hz*.033)))
        snap('02-schuss')
        if key=='16':
            p.keyboard.press('Space')
        if key=='21':
            p.mouse.up()
        if key=='06':
            ev("window.dispatchEvent(new PointerEvent('pointerup',{pointerType:'mouse',button:0}))")
        step(max(1,round(hz*.2)))
        snap('03-nachlauf')
        print(values['02-schuss'],flush=True)
        if seconds:
            frames=ev("""ms=>new Promise(resolve=>{
              let begin,prev;
              const frames=[];
              function sample(t){
                if(!begin)begin=t;
                if(t-begin>1500 && prev)frames.push(t-prev);
                prev=t;
                tick(1,60);
                if(t-begin<1500+ms)requestAnimationFrame(sample);
                else resolve(frames);
              }
              requestAnimationFrame(sample);
            })""",seconds*1000)
            values['timing']={'n':len(frames),'median_ms':round(statistics.median(frames),3),
                'p95_ms':round(sorted(frames)[int(.95*len(frames))],3),
                'duration_ms':round(sum(frames)),'after':ev('stats()')}
            print(key,label,'Frames',values['timing'],flush=True)
        assert not errors,errors
        if dest:
            (dest/'werte.json').write_text(json.dumps(values,ensure_ascii=False,indent=2),'utf8')
        return values
    finally:
        p.close()

def main():
    cli=argparse.ArgumentParser()
    cli.add_argument('--out',type=Path)
    cli.add_argument('--base',type=Path)
    cli.add_argument('--games',nargs='+',default=list(PAGES))
    cli.add_argument('--seconds',type=int,default=0)
    args=cli.parse_args()
    failed=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        for key in args.games:
            try:
                for touch in ([False] if args.base else [False,True]):
                    scene(browser,key,args.base or ROOT,touch,bool(args.base),args.out,seconds=args.seconds)
            except Exception as exc:
                print('FAIL',key,exc,flush=True)
                failed.append(key)
        browser.close()
    assert not failed,failed
if __name__=='__main__':
    main()
