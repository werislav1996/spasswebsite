"""Chrome, Python Playwright. Testprofil im Speicher, lokaler HTTP-Unterpfad."""
import argparse
import functools
import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
arg = argparse.ArgumentParser()
arg.add_argument('--bench', action="store_true")
arg.add_argument('--shots', type=Path)
args = arg.parse_args()


class Site(SimpleHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith('/spasswebsite/'):
            self.send_error(404)
            return
        self.path = self.path.removeprefix('/spasswebsite')
        super().do_GET()

    def log_message(self, *_):
        pass


def page_for(browser, size=(1366, 768), touch=False):
    page = browser.new_page(viewport=dict(zip(['width', 'height'], size)), has_touch=touch)
    page.set_default_timeout(5000)
    page.on('pageerror', lambda err: errors.append(err.stack))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    return page


def click(page, act):
    page.locator(f'[data-act="{act}"]:visible').first.click()


def shot(page, name):
    if args.shots:
        page.wait_for_timeout(170)
        args.shots.mkdir(exist_ok=True, parents=True)
        page.screenshot(path=args.shots / (name + '.jpg'), quality=93)


def check(page):
    page.goto(base)
    page.keyboard.press('/')
    page.locator('#search-input').fill('Crimson Ted')
    row = page.locator('.projects li:visible')
    assert row.count() == 1 and row.get_attribute('data-game') == 'crimson-ted'
    assert row.locator('a').inner_text() == 'Crimson Ted'
    row.locator('.info').click()
    assert 'Unzählige Waffen' in page.inner_text('#detail-text')
    page.locator('#dismiss').click()
    row.locator('a').click()
    page.wait_for_url(url)
    page.locator('a').click()
    page.wait_for_url(base+'index.html')
    # Auch bei installierter deutscher Stimme und altem Lautstärkewert bleibt der Funk Text.
    page.add_init_script("""(() => {
        window.narrationCalls = [];
        Object.defineProperty(window, 'speechSynthesis', {value:{
          getVoices(){narrationCalls.push('voices');return [{lang:'de-CH',localService:true}]},
          speak(){narrationCalls.push('speak')},
          cancel(){narrationCalls.push('cancel')}
        }});
    })()""")
    page.goto(url+'?test')
    page.wait_for_function('document.fonts.status==="loaded"')
    shot(page, 'start')
    page.wait_for_function("CT.imgs.sheet.naturalWidth && CT.imgs.arsenal.naturalWidth")
    assert page.evaluate("""() => {
      const c=document.createElement('canvas'); c.width=c.height=90;
      const ctx=c.getContext('2d',{willReadFrequently:true});
      function key(draw) {
        ctx.clearRect(0,0,90,90);draw();
        const pixels=new Uint32Array(ctx.getImageData(0,0,90,90).data.buffer);
        if (!pixels.some(p=>p!==0)) throw Error('Leeres Archivbild');
        return pixels.reduce((hash,n)=>Math.imul(hash^n,16777619)>>>0,2166136261);
      }
      return [new Set(CT.guns.map(g=>key(()=>ctx.drawImage(g,0,0,90,40)))).size,
        new Set(CT.enemies.map(e=>key(()=>CT.sprite(ctx,e.id,45,45,90)))).size];
    }""")==[200,300]
    for action, count in [('guns',200),('perks',300),('enemies',308),('awards',35),('stats',0),('settings',0)]:
        click(page, action)
        if count:
            assert page.locator('.row').count() == 18
            assert page.locator('#pages').inner_text().startswith(str(count))
            page.locator('#newer').click()
            assert '2 / ' in page.locator('#pages').inner_text()
            page.locator('#older').click()
        if action in ('guns','perks','enemies'):
            name={'guns':'Pfandwerfer','perks':'Isolierpfoten','enemies':'Kabelmaus'}[action]
            page.locator('#lookup').fill(name)
            assert page.locator('.row').count()==1
            assert name in page.locator('.row').text_content()
            page.locator('.row').click()
            page.wait_for_function('crimson.game?.time>.15')
            assert page.evaluate('crimson.game.practice.name')==name
            if action=='guns':
                assert page.evaluate('crimson.game.gun.id')==38
            if action=='enemies':
                assert page.evaluate('crimson.game.enemies.some(e=>e.skill==="wire")')
            if action=='perks':
                assert page.evaluate('crimson.game.k.insulate')==1
            page.keyboard.press('Escape')
            click(page,'archiveBack')
            assert page.locator('#lookup').input_value()==name
            assert page.evaluate('crimson.profile.s.plays')==0
            page.locator('#lookup').fill('')
            page.locator('#newer').click()
            page.locator('#newer').click()
            shot(page,'neu-'+action)
            page.locator('#older').click()
            page.locator('#older').click()
        if action == 'guns':
            shot(page, 'arsenal')
        if action == 'settings':
            page.locator('[data-setting="music"]').fill('27')
            page.locator('[data-setting="voice"]').fill('100')
            page.locator('[data-setting="numbers"]').check()
        page.keyboard.press('Escape')
    page.reload()
    assert page.evaluate('crimson.app.s.numbers && crimson.app.s.music===27 && crimson.app.s.voice===100')
    click(page, 'sound')
    assert page.evaluate('crimson.app.audio.muted')
    click(page, 'sound')
    click(page, 'full')
    page.wait_for_function('!!document.fullscreenElement')
    click(page, 'full')
    page.wait_for_function('!document.fullscreenElement')
    click(page, 'campaign')
    assert page.locator('.row:disabled').count() == 5
    click(page, 'brief:0')
    assert page.evaluate("document.querySelector('.dialogue').textContent.includes(CT.missions[0].line)")
    assert page.evaluate("narrationCalls") == []
    click(page, 'start:0')
    page.wait_for_function("crimson.game.time>.05")
    assert page.evaluate("""() => {
        const g=crimson.game;
        g.say('Diana · Funkprobe',true);
        return g.radioTime>0 && g.speech==='Diana · Funkprobe' && crimson.app.audio.voice.gain.value>.9;
    }""")
    assert page.evaluate("narrationCalls") == []
    page.mouse.move(920, 410)
    page.mouse.down()
    page.keyboard.down('d')
    page.wait_for_function('crimson.game.p.x>22&&crimson.game.shots>=1')
    page.keyboard.up('d')
    page.mouse.up()
    page.keyboard.press('r')
    page.wait_for_function('crimson.game.p.reload>0')
    page.keyboard.press('Space')
    page.wait_for_function('crimson.game.p.dodge>0')
    page.mouse.click(950,410,button='right')
    page.wait_for_function('crimson.game.p.special>0')
    page.keyboard.down('Tab')
    assert page.evaluate('crimson.input.tab')
    page.keyboard.up('Tab')
    page.keyboard.press('Escape')
    t=page.evaluate('crimson.game.time')
    page.wait_for_timeout(160)
    assert page.evaluate('crimson.game.time') == t
    click(page,'settings')
    click(page,'back')
    click(page,'resume')
    page.evaluate("crimson.game.drop(crimson.game.p,21,3)")
    page.keyboard.press('e')
    page.wait_for_function('crimson.game.id===21')
    page.evaluate('crimson.game.xp=crimson.game.need')
    page.wait_for_function("crimson.app.screen==='perk'")
    shot(page, 'perk')
    t=page.evaluate('crimson.game.time')
    page.wait_for_timeout(200)
    assert page.evaluate('crimson.game.time')==t
    page.keyboard.press('2')
    page.wait_for_function("crimson.app.screen==='play'&&Object.values(crimson.game.k).includes(1)")
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    page.wait_for_function("crimson.app.screen==='pause'")
    click(page,'restart')
    assert page.evaluate('crimson.game.level===1 && !crimson.game.shots')
    page.evaluate("crimson.game.hurt(900,crimson.game.p)")
    page.wait_for_function("crimson.app.screen==='result'")
    click(page,'restart')
    # Drive an entire normal campaign mission solely through movement/fire input.
    page.evaluate("""() => {
        const g=crimson.game;
        for(let f=0;f<3600;f++){
          if(g.state==='perk')g.select(0);
          if(g.state!=='play')break;
          const e=g.enemies.slice().sort((a,b)=>CT.dist(g.p,a)-CT.dist(g.p,b))[0];
          g.step(1/60,{fire:!!e,aim:e?CT.angle(g.p,e):0,special:e&&CT.dist(g.p,e)<120})
        }
    }""")
    page.wait_for_function("crimson.app.screen==='result'&&crimson.game.state==='won'")
    click(page,'next')
    click(page,'start:1')
    page.reload()
    assert page.evaluate("crimson.profile.next===1 && crimson.profile.s.kills>=20")
    for mode in range(1,8):
        if mode==1:
            click(page,'survival')
            click(page,'arena:3')
        else:
            click(page,'modes')
            click(page,'mode:'+str(mode))
        click(page,'launch')
        page.wait_for_function('crimson.game.time>.2')
        assert page.evaluate('crimson.game.mode')==mode
        assert page.evaluate("crimson.app.audio.ctx.state==='running' && crimson.app.audio.music.gain.value<.3")
        if mode in (2,4):
            page.wait_for_timeout(650)
            shot(page, 'modus'+str(mode))
        page.keyboard.press('Escape')
        click(page,'home')
    # Each chapter finale must load its panel and allow continuation or restart.
    for mission in range(5,48,6):
        page.evaluate("""id=>{
          crimson.start({mode:0,mission:id});
          const g=crimson.game;
          g.boss.guard=false;g.hit(g.boss,999999);
          while(g.state==='play')g.step(1/60);
        }""",mission)
        page.wait_for_function("crimson.app.screen==='result'")
        assert page.locator('.scene').count()==1
        if mission==47:
            page.wait_for_timeout(480)
            shot(page,'feierabend')
        click(page,'home')
    # Synthetic standard browser gamepad.
    page.evaluate("""() => {
      window.buttons=Array.from({length:17},()=>({pressed:false}));
      navigator.getGamepads=()=>[{connected:true,buttons,axes:[1,0,0,1]}];
      crimson.start({mode:1}); buttons[7].pressed=true;
    }""")
    page.wait_for_function('crimson.game.p.x>15 && crimson.game.shots>0 && crimson.game.p.a>1.5')
    page.evaluate('buttons[9].pressed=true')
    page.wait_for_function("crimson.app.screen==='pause'")
    assert page.evaluate("narrationCalls") == []
    page.close()


def mobile(browser, size):
    p=page_for(browser,size,True)
    p.goto(url+'?test')
    shot(p,'touch-menu-'+str(size[0]))
    p.locator('[data-act="guns"]').tap()
    p.locator('#family').select_option(label='Werkstatt')
    assert p.locator('.sample').count()==12
    assert p.evaluate("document.querySelector('.sheet').scrollWidth<=document.querySelector('.sheet').clientWidth+1")
    shot(p,'touch-archiv-'+str(size[0]))
    p.locator('#close').tap()
    p.locator('[data-act="survival"]').tap()
    p.locator('[data-act="launch"]').tap()
    p.wait_for_function("crimson.input.mobile && !document.querySelector('#touch').hidden")
    left,right=[p.locator('#'+s).bounding_box() for s in ('left','right')]
    assert left['x'] + left['width'] < right['x']
    cdp=p.context.new_cdp_session(p)
    points=[{'x':o['x']+o['width']*.78,'y':o['y']+o['height']*.48,'id':i+1} for i,o in enumerate((left,right))]
    cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=points))
    p.wait_for_function("crimson.game.p.x>16 && crimson.game.shots>0")
    cdp.send('Input.dispatchTouchEvent',dict(type='touchCancel',touchPoints=[]))
    p.wait_for_function("crimson.input.pointers.size===0")
    p.locator('[data-key="special"]').tap()
    p.wait_for_function("crimson.game.p.special>0")
    shot(p,'touch-'+str(size[0]))
    p.locator('#pause').tap()
    p.wait_for_function("crimson.app.screen==='pause'")
    p.set_viewport_size(dict(width=size[1],height=size[0]))
    click(p,'resume')
    p.wait_for_function("crimson.app.screen==='play'")
    p.close()


def bench(browser):
    page=page_for(browser)
    page.goto(url+'?test')
    for count in [60,300,1000]:
        result=page.evaluate("""async count=>{
          crimson.start({mode:1,seed:19,arena:1});
          const g=crimson.game;
          crimson.input.mobile=false;crimson.app.updateTouch();
          g.clock=1e6;g.p.inv=1e6;g.enemies.length=0;
          g.equip(6);g.buffs[7]=60;
          const r=CT.random(7132);
          for(let i=0;i<count;i++){
            const a=r()*Math.PI*2,d=140+Math.sqrt(r())*635;
            g.spawn([0,1,2,3,4,5,6,7,8,9,36,38,40,45,51,65,82,110,213,308][i%20],{x:Math.cos(a)*d,y:Math.sin(a)*d*.7},false,{hp:1e9,max:1e9})
          }
          const frame=()=>new Promise(requestAnimationFrame);
          const intervals=[];let t=await frame(),begin=t,peak=0;
          crimson.input.held=true;
          while(t-begin<4600){
            const u=await frame();
            if(u-begin>600)intervals.push(u-t);
            t=u;crimson.input.mouse={x:683+300*Math.cos(t*.003),y:384+300*Math.sin(t*.003)};
            peak=Math.max(peak,g.bullets.length)
          }
          const mean=intervals.reduce((a,b)=>a+b)/intervals.length;
          intervals.sort((a,b)=>a-b);
          return {enemies:g.enemies.length, shots:g.shots, peak, frames:intervals.length,
            fps:+(1000/mean).toFixed(1),p95ms:+intervals[Math.floor(intervals.length*.95)].toFixed(1),
            simSeconds:+g.time.toFixed(2)}
        }""",count)
        assert result['enemies']==count
        print(json.dumps(result))
        shot(page,'test-'+str(count))
    page.close()


if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=96
    http=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Site,directory=ROOT))
    Thread(target=http.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{http.server_port}/spasswebsite/'
    url=base+'crimson-ted/index.html'
    errors=[]
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(channel='chrome')
        print('Chrome',browser.version)
        if args.bench:
            bench(browser)
        else:
            check(page_for(browser))
            for size in [(390,844),(844,390)]:mobile(browser,size)
            p=page_for(browser)
            p.add_init_script('Object.defineProperty(window,"localStorage",{get(){ throw Error("blocked") }})')
            p.goto((ROOT/'crimson-ted/index.html').as_uri()+'?test')
            assert p.evaluate('crimson.profile.failed')
            click(p,'survival')
            click(p,'launch')
            p.wait_for_function("crimson.game.time>.1")
            print('Desktop, Touch, Gamepad-Simulation, Audio, Spielstand und Direktstart OK')
        assert not errors,errors
        browser.close()
    http.shutdown()
