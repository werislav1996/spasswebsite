"""Native Chrome, real Three renderer and real hit detection. No external server required."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = os.getenv("HOUSE_SHOTS")


class Files(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, *args):
        pass


# Pause the cabinet's RAF only. The harness advances its normal integration step, keeping
# pointer events, layout, Gamepad polling, collision tests and all gameplay code in Chrome.
INIT = """
let rng=97;Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);
const raf = window.requestAnimationFrame;
window.requestAnimationFrame = fn => fn.name==='draw' ? 1 : raf(fn);
window.pads=[];
Object.defineProperty(navigator,'getGamepads',{value:()=>window.pads});
window.pad=()=>({axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))});
window.sounds=0;
const sourceStart=AudioBufferSourceNode.prototype.start;
AudioBufferSourceNode.prototype.start=function(...args){window.sounds++;return sourceStart.apply(this,args)};
"""
HARNESS = """
Object.assign(window,cabinet);const V=THREE.Vector3;
window.step=(time,render=true)=>{
  while(time>1e-6){const d=Math.min(.05,time);frame(d,false);time-=d;}
  if(render)frame(0);
};
window.aimAt=(a,zone)=>{
  const order=a.zones.filter(m=>!zone||zone===m.userData.zone);
  for(const m of order){
    const target=world.curve(m.getWorldPosition(new V()).project(world.camera),true);
    const x=.5+.5*target.x,y=.5-.5*target.y;
    if(x<=0||x>=1||y<=0||y>=1)continue;
    const hit=g.intersect(x,y)?.object.userData;
    if(hit?.actor===a&&(!zone||hit.zone===zone))return {x,y,zone:hit.zone};
  }
};
window.fireAt=a=>{
  const p=g.players[0],aim=aimAt(a,a.boss?'weak':a.spec.weak)||aimAt(a);
  if(!aim)return false;
  p.x=aim.x;p.y=aim.y;g.fire(p);return true;
};
window.pilot=(route,stop)=>{
  const r=window.run, p=g.players[0];
  for(let j=0;j<24000;j++){
    const before=g.mode;
    if(g.mode==='continue'){g.revive(false);continue;}
    if(g.mode==='report'||g.mode==='ending'||stop?.(g))break;
    if(g.mode==='boss')r.phases.add(g.c+':'+g.boss.phase);
    const pos=world.camera.position;
    if(['rail','exit','live','boss','dossier','ted'].includes(g.mode)){
      for(const box of world.obstacles)r.distance=Math.min(r.distance,box.distanceToPoint(pos));
      for(const a of g.actors)if(a.root.visible&&!a.dead){
        const d=Math.hypot(a.root.position.x-pos.x,a.root.position.z-pos.z);
        r.actor=Math.min(r.actor,d);
      }
    }
    const key=g.c+'-'+g.n+'-'+g.mode+'-'+(g.boss?.phase||0);
    if(!r.seen.has(key)){
      r.seen.add(key);frame(0);r.rendered++;
      if(g.mode==='live')r.rooms.add(g.room.kit);
    }
    if(g.line)r.lines.add(g.line);
    if(g.mode==='dossier'&&g.t<.01){
      const box=new THREE.Box3().setFromObject(g.boss.root);
      if(!(box.max.y-box.min.y>1))throw Error('Missing boss silhouette');
    }
    if(g.boss?.warn)r.warned.add(key);
    if(g.active()){
      if(p.ammo===0)g.reload(p);
      if(!p.delay&&!p.load){
        const all=g.actors.filter(a=>!a.dead&&!a.escape&&a.root.visible);
        const targets=[
          ...all.filter(a=>a.role==='civil'&&route==='bad'),
          ...all.filter(a=>a.role==='item'&&((a.id==='crate'&&route!=='bad')||a.id==='lock'||route==='good')),
          ...all.filter(a=>a.role==='hazard'),
          ...all.filter(a=>a.role==='enemy'&&!a.boss),
          ...all.filter(a=>a.boss&&(route!=='good'||a.warn||r.warned.has(key)))
        ];
        targets.some(fireAt);
      }
    }
    r.weapons.add(p.gun);
    for(const a of g.actors){
      if(!r.checked.has(a)){
        r.checked.add(a);
        if(a.zones.some(m=>!m.matrixWorld.elements.every(Number.isFinite)))
          throw Error('Invalid mesh transform: '+a.id);
      }
      if(a.role==='enemy'&&!a.boss)r.species.add(a.id);
    }
    frame(.05,false);
    if(before==='rail'&&g.damage)throw Error('damage during rail');
  }
  frame(0);
  return {mode:g.mode,ending:g.ending,used:g.used,saved:g.rescues,files:g.files,stops:g.stops,
    route:g.routeLog,phases:[...r.phases],distance:r.distance,actor:r.actor,rendered:r.rendered,
    weapons:[...r.weapons],species:[...r.species],lines:r.lines.size,warnings:r.warned.size,report:g.report()};
};
window.fresh=()=>{window.run={distance:100,actor:100,checked:new WeakSet(),seen:new Set(),warned:new Set(),rooms:new Set(),weapons:new Set(),
 species:new Set(),phases:new Set(),lines:new Set(),rendered:0};};
fresh();
"""


def run(browser, base):
    errors = []

    def open_page(mobile=False, local=False, freeze=True):
        page = browser.new_page(viewport=dict(width=390 if mobile else 1120, height=844 if mobile else 630),
                                is_mobile=mobile, has_touch=mobile)
        page.set_default_timeout(15000)
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.on('console', lambda msg: errors.append(msg.text[:400]) if msg.type == 'error' else None)
        if freeze:
            page.add_init_script(INIT)
        page.goto(((ROOT / "house-of-the-ted/index.html").as_uri() if local else base + 'house-of-the-ted/') + '?test')
        page.wait_for_function('!!window.cabinet', polling=100)
        page.evaluate('document.fonts.ready')
        page.evaluate(HARNESS)
        return page

    def shot(name):
        if OUT:
            Path(OUT).mkdir(exist_ok=True, parents=True)
            page.screenshot(path=str(Path(OUT) / (name + '.jpg')), quality=90)

    page = open_page()
    assert 'SCHIESSEN' in page.inner_text('#prompt').upper()
    shot('menu')
    page.evaluate('step(30)')
    assert page.evaluate("g.mode==='attract'")
    page.evaluate('step(32)')
    assert page.evaluate("g.mode==='title'")
    page.click('nav [data-do=solo]')
    page.evaluate('step(.8)')
    page.click('#skip')
    page.click('#skip')
    page.evaluate('step(5.2)')
    shot('parking')
    target = page.evaluate("aimAt(g.actors.find(a=>a.id==='shift'),'head')")
    assert target['zone'] == 'head'
    page.mouse.click(target['x'] * 1120, target['y'] * 630)
    assert page.evaluate("g.players[0].hits===1&&g.players[0].ammo===7")
    page.mouse.click(500, 200, button="right")
    assert page.evaluate('g.players[0].load>0')
    page.evaluate('step(1.2)')
    assert page.evaluate('g.players[0].ammo===8')
    page.keyboard.press("Space")
    assert page.evaluate('g.slow>0')
    page.keyboard.press("Escape")
    assert page.evaluate('g.paused')
    page.click('[data-do=resume]')
    page.evaluate('pads=[pad()];pads[0].buttons[9].pressed=true;step(.06)')
    assert page.evaluate('g.players.length===2'), page.evaluate('[g.mode,g.paused,g.players.length,navigator.getGamepads(),document.querySelector("#overlay").hidden]')
    page.evaluate('pads[0].buttons[9].pressed=false;pads[0].axes[0]=.8;pads[0].buttons[7].pressed=true;step(.2)')
    assert page.evaluate('g.players[1].ammo===7&&g.players[1].x>.62&&g.players[0].ammo===8')
    page.evaluate('pads=[];for(let i=0;i<900&&g.mode!=="continue";i++)step(.05,false);step(.25)')
    assert page.evaluate("g.mode==='continue'"), page.evaluate("g.mode")
    shot('continue')
    page.click('[data-do=repeat]')
    assert page.evaluate("g.mode==='rail'&&g.credits===8&&g.players.length===2")
    page.evaluate('for(let i=0;i<900&&g.mode!==\'continue\';i++)step(.05,false);step(.25)')
    assert page.evaluate("g.mode==='continue'")
    page.click('[data-do=continue]')
    assert page.evaluate("g.active()&&g.credits===7")
    page.evaluate("while(g.mode!=='continue'&&g.t<80)step(.1,false);step(10.05)")
    assert page.inner_text('#counter') == '0'
    page.evaluate('step(4)')
    assert page.evaluate("g.mode==='report'")
    page.fill('#initials', 'TED')
    page.click('[data-do=save]')
    assert 'TED' in page.inner_text('#sheet .row')
    assert page.evaluate('sounds>0')
    page.reload()
    page.click('nav [data-do=scores]')
    assert 'TED' in page.inner_text('#sheet .row')
    page.close()

    page = open_page()
    assert page.evaluate("""async ()=>{
      const ctx=new AudioContext(),clips=Object.values(House.voices);
      for(const [duration,encoded] of clips){
        const data=await ctx.decodeAudioData(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer);
        if(data.duration<.2||Math.abs(duration-data.duration)>.25)return false;
      }
      await ctx.close();return clips.length===107;
    }""")
    rooms = set()
    for variant, end in [('good', 2), ('middle', 1), ('bad', 0)]:
        result = page.evaluate("""route=>{action('home');fresh();g.start(0);return pilot(route);}""", variant)
        print(variant, result, flush=True)
        assert result['mode'] == 'ending'
        assert result['ending'] == end
        assert result['distance'] > .18 and result['actor'] > .75
        assert len(result['phases']) == 18 and len(result['route']) == 36
        if variant == 'good':
            assert result['saved'] == len(result['files']) == result['stops'] == 6
            assert len(result['species']) == 14 and len(result['weapons']) == 7
            assert result['warnings'] == 18
        rooms.update(result['route'])
        page.evaluate('step(22)')
        assert page.evaluate("g.mode==='report'&&g.ended")
    assert len(rooms) == 48, rooms
    print('48 sets, 18 phases, 3 endings and 107 local voice clips passed')
    page.close()
    # Touch and rotation on the actual offline entry point, unlimited campaign and CRT toggle.
    page = open_page(mobile=True, local=True)
    assert "TIPPEN" in page.inner_text("#prompt").upper()
    page.tap('[data-do=options]')
    page.check('[data-key=retro]')
    page.check('[data-key=campaign]')
    page.tap('[data-do=back]')
    page.tap('[data-do=select]')
    page.tap('[data-do=ch2]')
    page.tap('#skip')
    page.evaluate("step(5.62)")
    assert page.evaluate("g.campaign&&g.c===2&&g.mode==='live'&&document.body.classList.contains('retro')")
    target = page.evaluate("aimAt(g.actors.find(a=>a.id==='leap'))")
    page.touchscreen.tap(round(target['x'] * 390), round(target['y'] * 844))
    assert page.evaluate("g.players[0].ammo===7&&g.players[0].hits===1")
    page.tap('[data-do=reload]')
    assert page.evaluate("g.players[0].load>0")
    page.evaluate("step(1.1)")
    assert page.evaluate("g.players[0].ammo===8")
    shot("touch")
    page.set_viewport_size(dict(width=844, height=390))
    page.wait_for_function("Math.abs(world.camera.aspect-844/390)<.01", polling=50)
    page.evaluate("step(.2)")
    shot("landscape")
    for i in range(10):
        page.evaluate("""() => { for(let j=0;j<1000&&g.mode!=='continue';j++)step(.05,false);step(.12) }""")
        assert page.evaluate("g.mode==='continue'")
        page.tap("[data-do=repeat]")
        assert page.evaluate("g.credits===9&&g.n===0&&g.players[0].lives===5")
    page.close()

    # The catalogue link must open the actual game and the large cover must decode.
    page = browser.new_page(viewport=dict(width=1366,height=768))
    page.goto(base)
    card = page.locator('[data-category="action"] [data-game="house-of-the-ted"]')
    assert card.count()==1
    assert page.evaluate("""async ()=>{const img=new Image();img.src='assets/thumbnails/house-of-the-ted.webp';
        await img.decode();return img.naturalWidth===1600&&img.naturalHeight===900;}""")
    card.locator('.project').click()
    page.wait_for_url(base+'house-of-the-ted/index.html')
    page.wait_for_selector('#start')
    assert page.is_hidden('#overlay')
    page.close()

    # Two independent devices. Both pads can move simultaneously and reload separately.
    page = open_page()
    page.click('[data-do=duo]')
    page.evaluate("""()=>{g.skip();g.skip();pads=[pad(),pad()];step(5.2);
        pads[0].axes[0]=-.7;pads[1].axes[0]=.9;
        pads[0].buttons[7].pressed=true;pads[1].buttons[7].pressed=true;step(.1);
        pads[0].buttons[2].pressed=true;step(.1)}""")
    assert page.evaluate("g.players[0].load>0&&!g.players[1].load&&g.players[1].ammo===7&&g.players[0].x<.5&&g.players[1].x>.62")
    shot("pads")
    page.close()

    # Unmodified requestAnimationFrame loop on an emulated mobile viewport.
    page = open_page(mobile=True, freeze=False)
    page.tap('nav [data-do=solo]')
    page.tap('#skip')
    page.tap('#skip')
    page.wait_for_function("g.mode==='live'")
    stats = page.evaluate("""async () => {
      const now=performance.now(),first=world.renderer.info.render.frame;
      await new Promise(resolve=>setTimeout(resolve,2500));
      const elapsed=performance.now()-now,frames=world.renderer.info.render.frame-first;
      return {frames,elapsed,fps:Math.round(frames*10000/elapsed)/10,
        size:[world.renderer.domElement.width,world.renderer.domElement.height],calls:world.renderer.info.render.calls};
    }""")
    print('Mobile emulation', stats, flush=True)
    assert stats['frames']>0
    page.close()
    assert not errors, errors


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), Files) as server, sync_playwright() as api:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = api.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
        try:
            print(browser.version)
            run(browser, 'http://127.0.0.1:%s/' % server.server_port)
        finally:
            browser.close()
            server.shutdown()
