"""Draw real shots in Firefox. Compare the framebuffer with and without the emitters."""
from http.server import ThreadingHTTPServer
from threading import Thread
from pathlib import Path
import runpy
import sys
import subprocess
from playwright.sync_api import sync_playwright

tests=Path(__file__).resolve().parent
scenes=runpy.run_path(str(tests/'last-boarding-scenes.py'))
baseline='--baseline' in sys.argv
out=scenes['OUT']/('fire-before' if baseline else 'fire')
out.mkdir(exist_ok=True,parents=True)
source=scenes['sources'](False)
if baseline:
    for name in ('index.html','gear.js','view.js','effects96.js','feedback.js','foley.js','mission.js','field.css','boarding94.css','foundry.js'):
        source['/last-boarding/'+name]=subprocess.check_output(['git','show','f8f829f:last-boarding/'+name],cwd=tests.parent)
key='/last-boarding/mission.js'
game=source[key].decode().replace('\r\n','\n').replace('requestAnimationFrame(draw);','')
hook=(tests/'last-boarding-arsenal.js').read_text(encoding='utf8')
hook+=r"""
window.fireFrame=({id=0,ads=false,quiet=false,ms=0,optic='dot',lastRound=false,mark='',feed=0})=>{
  trainingRoom.reset();stats.heads=0;
  loadWeapon(id,{...boardingKit.defaults(id),optic,silenced:quiet});
  player.series=0;player.recover=0;hit=0;
  if(lastRound)player.clips[0]=player.ammo=1;
  focus(ads);
  for(let i=0;i<26;i++){advanceTime(.02);poseView(.02,false,.7);}
  drawTraining(0);
  if(feed){
    player.ammo=0;reload();advanceTime(player.loadSpan*feed);drawTraining(0);
    verify(camera.getObjectByName('Ladepatrone')?.visible||camera.getObjectByName('Gurtdeckel')?.rotation.x<-.8,'feed');
  }else if(ms>=0){
    fire();verify(stats.shots===1,'no shot');
    drawTraining(0);
    for(let left=ms;left>0;left-=20){
      const dt=Math.min(20,left)/1000;
      advanceTime(dt);poseView(dt,false,.7);
    }
    if(mark)confirmHit(mark==='final',mark==='head');
    drawTraining(0);
  }
  const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
  const pixels=()=>{
    renderer.render(trainingRoom.scene,camera);
    const data=new Uint8Array(w*h*4);
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data);return data;
  };
  const names=['Lichtschein','Rauch','Feuerstrahl','Dämpferfahne'];
  const emit=names.map(n=>camera.getObjectByName(n)).filter(o=>o?.visible);
  const actual=pixels();
  for(const o of emit)o.visible=false;
  const hidden=pixels();
  for(const o of emit)o.visible=true;
  renderer.render(trainingRoom.scene,camera);
  let changed=0,bright=0,centre=0;
  for(let i=0;i<actual.length;i+=4){
    const delta=Math.max(Math.abs(actual[i]-hidden[i]),Math.abs(actual[i+1]-hidden[i+1]),Math.abs(actual[i+2]-hidden[i+2]));
    if(delta<10)continue;
    changed++;
    if(actual[i]-hidden[i]>50)bright++;
    if(Math.hypot(i/4%w-w/2,Math.floor(i/4/w)-h/2)<h*.009)centre++;
  }
  const tip=new T.Vector3();view.muzzle(tip);tip.project(camera);
  return {changed,bright,centre,stroke:getComputedStyle(hitX).stroke,emit:emit.map(o=>o.name),tip:[tip.x.toFixed(3),tip.y.toFixed(3)]};
};
"""
tail='reset();resize();\n})();'
assert tail in game
source[key]=game.replace(tail,'reset();resize();\n'+hook+'\n})();').encode()
ThreadingHTTPServer.request_queue_size=128
with ThreadingHTTPServer(('127.0.0.1',0),scenes['Files']) as server,sync_playwright() as engine:
    server.source=source
    Thread(target=server.serve_forever,daemon=True).start()
    browser=engine.firefox.launch(firefox_user_prefs={'webgl.force-enabled':True,'webgl.disabled':False})
    try:
        errors=[]
        page=browser.new_page(viewport={'width':960,'height':540})
        page.on('pageerror',lambda e:errors.append(str(e)+str(e.stack)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.add_init_script("""localStorage.setItem('ted.boarding.quality','2');
          HTMLElement.prototype.requestPointerLock=()=>Promise.resolve();
          let seed=71;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);""")
        page.goto(f'http://127.0.0.1:{server.server_port}/last-boarding/',timeout=90000)
        assert not errors,errors
        if not baseline:
            page.evaluate('armTest.menu()')
            page.wait_for_selector('#gearDialog[open] [data-demo=shot]')
            page.evaluate('''()=>{
              const raf=window.requestAnimationFrame;
              window.requestAnimationFrame=cb=>{window.nextDemo=cb;return 1;};
              window.restoreRAF=()=>window.requestAnimationFrame=raf;
              document.querySelector('[data-demo=shot]').click();
            }''')
            page.screenshot(path=out/'workshop.jpg',quality=93)
            page.evaluate('''()=>{
              document.querySelector('[data-mod=silenced]').click();
              document.querySelector('[data-demo=shot]').click();
              window.nextDemo(performance.now()+165);
            }''')
            page.screenshot(path=out/'workshop-quiet.jpg',quality=93)
            page.evaluate('''()=>{
              window.nextDemo(performance.now()+1300);
              window.restoreRAF();
              document.querySelector('#gearClose').click();
            }''')
            assert not errors,errors
        page.evaluate('armTest.start()')
        cases={'hip':{},'aim':{'ads':True},'smoke':{'quiet':True,'ms':200},
               'quiet-aim':{'quiet':True,'ads':True,'ms':240},
               'pistol':{'id':14,'optic':'iron','ms':40,'lastRound':True},
               'pump':{'id':9,'ms':360},'bolt':{'id':2,'ms':400,'optic':'acog'},
               'hit':{'ads':True,'ms':40,'mark':'final'},'head':{'ms':70,'mark':'head'}}
        if not baseline:
            cases.update({'tube':{'id':26,'feed':.417},'belt':{'id':25,'feed':.28}})
        for name,opts in cases.items():
            r=page.evaluate('o=>fireFrame(o)',opts)
            assert not errors,errors
            print(name,r,flush=True)
            page.screenshot(path=out/(name+'.jpg'),quality=93)
            if not baseline:
                assert r['centre']==0,(name,r)
                if name in ('hip','aim'):assert r['bright']>45,(name,r)
                if name=='head':assert r['stroke']=='rgb(255, 68, 60)',r
                if name=='hit':assert r['stroke']=='rgb(255, 203, 84)',r
                if name in ('smoke','quiet-aim'):assert r['changed']>80 and 'Lichtschein' not in r['emit'],(name,r)
        if not baseline:
            for w,h in [(390,844),(844,390)]:
                page.set_viewport_size({'width':w,'height':h})
                page.evaluate('window.dispatchEvent(new Event("resize"))')
                for label,opts in [('flash',{}),('quiet',dict(quiet=True,ads=True,ms=240))]:
                    r=page.evaluate('o=>fireFrame(o)',opts)
                    print(w,h,label,r,flush=True)
                    assert r['changed']>40 and not r['centre'],r
                    assert not errors,errors
                    page.screenshot(path=out/(str(w)+'-'+label+'.jpg'),quality=90)
        print(out)
    finally:
        if errors:print(errors[:3])
        browser.close()
        server.shutdown()
