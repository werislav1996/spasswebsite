"""Browser acceptance and reproducible contact sheets for Last Boarding."""
from pathlib import Path
from threading import Thread
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import sys
import os
import tempfile

ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get("BOARDING_SHOTS",tempfile.gettempdir()))/'boarding-arsenal'
OUT.mkdir(parents=True,exist_ok=True)

class Files(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT),**kwargs)
    def copyfile(self,source,outputfile):
        try:
            super().copyfile(source,outputfile)
        except (BrokenPipeError,ConnectionResetError,ConnectionAbortedError):
            pass  # Closing the training page cancels in-flight audio.
    def log_message(self,*args):
        pass

def inject(route):
    source=(ROOT/'last-boarding/mission.js').read_text(encoding='utf8').replace('requestAnimationFrame(draw);','')
    harness=Path(__file__).with_suffix('.js').read_text(encoding='utf8')
    source=source.replace('reset();resize();\n})();','reset();resize();\n'+harness+'\n})();')
    route.fulfill(body=source,content_type='text/javascript')

def page_for(browser,url,mobile=False):
    page=browser.new_page(viewport=dict(width=844 if mobile else 1100,height=390 if mobile else 650),has_touch=mobile)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)+str(e.stack)))
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    page.add_init_script("""localStorage.setItem('ted.boarding.quality','2');
      HTMLElement.prototype.requestPointerLock=()=>Promise.resolve();""")
    page.add_init_script("Object.defineProperty(navigator,'maxTouchPoints',{value:"+str(5 if mobile else 0)+"})")
    page.route('**/mission.js*',inject)
    page.goto(url,wait_until="load")
    assert not errors,errors
    return page,errors

def sample(browser,url):
    page,errors=page_for(browser,url)
    page.evaluate('armTest.menu()')
    page.wait_for_timeout(250)
    page.screenshot(path=OUT/'menu.png')
    page.evaluate("document.querySelector('#gearClose').click();armTest.start()")
    for i,pose,phase in [(0,'hip',0),(0,'aim',0),(2,'aim',0),(4,'reload',.32),(14,'hip',0),(5,'inspect',0)]:
        page.evaluate(f"armTest.load({i});armTest.pose('{pose}',{phase})")
        page.screenshot(path=OUT/f'{i}-{pose}.png')
        assert not errors,errors
    page.close()

def acceptance(browser,url):
    page,errors=page_for(browser,url)
    page.evaluate("armTest.start()")
    print("Web Audio",page.evaluate("armTest.sound()"),flush=True)
    weapons=page.evaluate("boardingGear.map(g=>g.name)")
    for i,name in enumerate(weapons):
        print("range",i,name,page.evaluate("id=>{armTest.load(id);return armTest.range(id)}",i),flush=True)
    for i in range(len(weapons)):
        assert page.evaluate("id=>armTest.field(id)",i)==weapons[i]
    assert not errors,errors
    print("field",len(weapons),flush=True)
    print("terminal",page.evaluate("armTest.terminal()"),flush=True)
    assert not errors,errors
    page.close()
    page,errors=page_for(browser,url,True)
    page.evaluate("armTest.start()")
    def tap(selector):
        page.locator('#'+selector).tap(timeout=3000)
    def state(dt):
        return page.evaluate("dt=>{armTest.advance(dt);return armTest.state()}",dt)
    for i,name in enumerate(weapons):
        page.evaluate("i=>armTest.load(i)",i)
        tap('aim')
        assert state(.46)['aimMix']==1, name
        tap('fire')
        assert state(.08)['shots']==1, name
        tap('load')
        # The chamber must finish ejecting and a committed burst must finish.
        state_after=state(.76)
        assert state_after['reload']>0, (name,state_after)
        assert state_after['shots']==(3 if i in (16,17) else 1), (name,state_after)
        state(3.6)
        tap('switch')
        assert state(.72)['id']!=i,name
        tap('switch')
        assert state(.72)['id']==i,name
        tap('inspectGear')
        assert state(.1)['inspect']>0,name
        print('touch',i,name,flush=True)
    assert not errors,errors
    page.close()

def gallery(browser,url,only_sides):
    import base64
    page,errors=page_for(browser,url)
    page.set_viewport_size(dict(width=1440,height=900))
    page.evaluate("armTest.menu()")
    page.wait_for_timeout(220)
    page.screenshot(path=OUT/'werkstatt.png')
    page.evaluate("""() => {
        document.querySelector('[data-kind="smg"]').click();
        document.querySelector('[data-type="5"]').click();
        document.querySelector('[data-page="stats"]').click();
    }""")
    page.screenshot(path=OUT/'vergleich.png')
    page.evaluate("document.querySelector('#gearClose').click();armTest.start()")
    page.set_viewport_size(dict(width=960,height=540))
    rows=page.evaluate("boardingGear.map(({id,model,kind,name,label})=>({id,model,kind,name,label,frames:[armTest.side(id)]}))")
    assert not errors,errors
    if not only_sides:
        for row in rows:
            i=row['id']
            page.evaluate("id=>armTest.load(id)",i)
            for j,action in enumerate(['','armTest.pose("aim")','armTest.reloadFrame(.28)','armTest.reloadFrame(.54)','armTest.reloadFrame(.82)']):
                if action:
                    page.evaluate(action)
                frame=page.screenshot(type='png')
                row['frames'].append('data:image/png;base64,'+base64.b64encode(frame).decode())
                if (i,j) in [(2,1),(4,2),(5,0),(14,1),(9,3)]:
                    (OUT/f'pose-{i}-{j}.png').write_bytes(frame)
            assert not errors,errors
            print('capture',row['name'],flush=True)
    page.close()
    sheet=browser.new_page()
    layout=Path(__file__).with_name('last-boarding-gallery.js').read_text(encoding='utf8')
    def render(name,title,items,all_models=False):
        data=sheet.evaluate(layout,dict(title=title,rows=items,all=all_models))
        (OUT/f'{name}.webp').write_bytes(base64.b64decode(data))
    classes=dict(ar='Sturmgewehre',smg='Maschinenpistolen',sniper='Scharfschützengewehre',
                 lmg='Leichte Maschinengewehre',shotgun='Schrotflinten',pistol='Pistolen')
    overview=[]
    for key,title in classes.items():
        group=[r for r in rows if r['kind']==key]
        if not only_sides:
            render(key,title,group)
        overview.extend([{**row,'frames':row['frames'][:1]} for row in group])
    render('arsenal','Ausrüstung    /    29 Modelle',overview,True)
    for source in ['werkstatt.png','vergleich.png','pose-2-1.png','pose-4-2.png','pose-5-0.png']:
        if not (OUT/source).exists():
            continue
        data=sheet.evaluate("""async src=>{
            const img=new Image();img.src=src;await img.decode();
            const canvas=document.createElement('canvas');
            canvas.width=img.width;canvas.height=img.height;
            canvas.getContext('2d').drawImage(img,0,0);
            return canvas.toDataURL('image/webp',.93).split(',')[1];
        }""",'data:image/png;base64,'+base64.b64encode((OUT/source).read_bytes()).decode())
        (OUT/(source.split('.')[0]+'.webp')).write_bytes(base64.b64decode(data))
    sheet.close()

def workshop(browser,url):
    page,errors=page_for(browser,url,True)
    page.evaluate('armTest.menu()')
    for width,height in [(844,390),(390,844),(360,640)]:
        page.set_viewport_size(dict(width=width,height=height))
        page.wait_for_timeout(80)
        page.screenshot(path=OUT/f'mobile-{width}.png')
        assert page.evaluate("""()=>{
          const dialog=document.querySelector('#gearDialog');
          return dialog.clientWidth>=dialog.scrollWidth-2;
        }"""),(width,height)
    page.set_viewport_size(dict(width=844,height=390))
    def tap(selector):
        page.locator(selector).tap(timeout=3500)
    # Empty and tactical feeds must drive the same hand and cue count as play.
    page.evaluate("""()=>{
      const original=window.boardingFoley;
      window.feedCues=[];
      window.boardingFoley=(...args)=>{
        const mix=original(...args),cue=mix.cue;
        mix.cue=(id,key)=>{if(id===26)feedCues.push(key);return cue(id,key);};
        return mix;
      };
      document.querySelector('#audio').click();
    }""")
    tap('[data-kind="shotgun"]')
    tap('[data-type="26"]')
    tap('[data-mod="extended"]')
    for demo,count in [('empty',11),('reload',3)]:
        page.evaluate('feedCues.length=0')
        tap(f'[data-demo="{demo}"]')
        page.wait_for_function("!document.querySelector('[data-demo].playing')",timeout=8000)
        cues=page.evaluate('feedCues')
        assert cues.count('shell')==count and ('snap' in cues)==(demo=='empty'),cues
    tap('[data-kind="ar"]')
    tap('[data-type="7"]')
    assert page.locator('#gearApply').is_disabled()
    tap('[data-type="15"]')
    tap('[data-optic="holo"]')
    for key in ['laser','grip','silenced','extended']:
        tap(f'[data-mod="{key}"]')
    tap('[data-page="skins"]')
    tap('[data-skin="night"]')
    tap('[data-page="stats"]')
    assert page.locator('.gear-metrics>div').count()==7
    tap('[data-page="mods"]')
    tap('#gearTrain')
    state=page.evaluate('armTest.state()')
    assert state['training'] and state['id']==15 and state['ammo']==48,state
    assert state['mods']==dict(optic='holo',skin='night',laser=True,grip=True,extended=True,silenced=True)
    assert not errors,errors
    page.close()
    print('workshop',state,flush=True)

if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Files) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        url=f'http://127.0.0.1:{server.server_port}/last-boarding/'
        browser=(pw.firefox.launch(firefox_user_prefs={'webgl.force-enabled':True,'media.autoplay.default':0})
                 if '--firefox' in sys.argv else pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader']))
        print(browser.version, OUT,flush=True)
        if 'sample' in sys.argv:sample(browser,url)
        elif 'gallery' in sys.argv or 'sides' in sys.argv:gallery(browser,url,'sides' in sys.argv)
        else:
            workshop(browser,url)
            if 'workshop' not in sys.argv:acceptance(browser,url)
        browser.close()
        server.shutdown()
