"""Run the local body, vault and weapon checks against the actual game renderer."""
import runpy
from pathlib import Path
from threading import Thread
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright

scenes = runpy.run_path(str(Path(__file__).with_name('last-boarding-scenes.py')))
source = scenes['sources'](False)
key = '/last-boarding/mission.js'
game = source[key].decode().replace('\r\n','\n').replace('requestAnimationFrame(draw);','')
hook = Path(__file__).with_name('last-boarding-scenes.js').read_text(encoding='utf8')
checks = r'''
window.bodyProof=function(name){
  const rail=vaultBars[0];
  prepare(2,-.6,13.35,0,-1.42);
  if(name==='crouch')stride.toggle(true);
  if(name==='wall')Object.assign(player,{x:15.44,z:8.43,yaw:Math.PI/2,pitch:0});
  if(name==='vault')Object.assign(player,{x:rail.x,z:rail.z+.74,pitch:-.96});
  if(name==='reload'||name==='floor')Object.assign(player,{pitch:-.1,ammo:1});
  pointCamera();advanceFrames(14);
  const valid=(ok,reason)=>{if(!ok)throw Error(reason);};
  const pants=scene.getObjectByName('Martin · Bekleidung');
  if(name==='stand'||name==='crouch'){
    valid(pants.visible&&stride.crouching>(name==='stand'?-.01:.98),'body and stance');
  }else if(name==='wall'){
    const muzzle=new T.Vector3();view.muzzle(muzzle);
    const raised=camera.worldToLocal(muzzle).clone();
    valid(raised.x<-.36,'weapon still fully extended near the wall');
    valid(!pants.visible,'body in normal view');
  }else if(name==='vault'){
    jumpOrCross();advanceFrames(4);
    const hand=scene.getObjectByName('Martins Stützhand'),pos=new T.Vector3();
    hand.getWorldPosition(pos);
    valid(hand.visible&&moves.crossing&&Math.abs(pos.y-.802)<.002&&Math.abs(pos.z-rail.z)<rail.d,'unanchored vault');
  }else{
    fire();advanceFrames(2);
    const shells=scene.getObjectByName('Patronenhülsen');
    valid(shells.count===1,'ejected round');
    if(!player.reload)reload();
    for(let i=0;i<60&&player.reload/player.loadSpan>.61;i++)advanceFrames(1);
    const dropped=[];
    scene.traverse(m=>{if(m.name==='Leeres Magazin'&&m.visible)dropped.push(m);});
    valid(dropped.length===1,'magazine release');
    if(name==='floor'){
      player.pitch=-1.4;advanceFrames(28);
      valid(shells.count===1&&dropped[0].visible&&pants.visible,'lost world effects when looking down');
    }
  }
  return name;
};
'''
needle='window.shots={'
assert needle in hook
hook=hook.replace(needle,checks+needle)
tail='reset();resize();\n})();'
assert tail in game
source[key]=game.replace(tail,'reset();resize();\n'+hook+'\n})();').encode()
out=scenes['OUT']/'body'
out.mkdir(parents=True,exist_ok=True)
ThreadingHTTPServer.request_queue_size=128
with ThreadingHTTPServer(('127.0.0.1',0),scenes['Files']) as server, sync_playwright() as pw:
    server.source=source
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.firefox.launch(firefox_user_prefs={'webgl.force-enabled':True,'webgl.disabled':False})
    try:
        page=browser.new_page(viewport={'width':960,'height':540})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)+str(e.stack)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.add_init_script("localStorage.setItem('ted.boarding.quality','2');HTMLElement.prototype.requestPointerLock=()=>Promise.resolve()")
        page.goto(f'http://127.0.0.1:{server.server_port}/last-boarding/',timeout=100000)
        assert not errors,errors
        print(page.evaluate('shots.start()'),flush=True)
        for name in ['stand','crouch','wall','vault','reload','floor']:
            assert page.evaluate('name=>bodyProof(name)',name)==name
            assert not errors,errors
            page.screenshot(path=out/(name+'.jpg'),quality=91)
            print(name,'ok',flush=True)
        print(out,flush=True)
    finally:
        browser.close()
        server.shutdown()
