"""Playwright + Chrome. Isolated origin, local assets, simulated movement and checkpoints.
Run with python -X utf8 tests/dianas-revenge-browser.py.
Only the test response exposes the two simulations. The game files stay unchanged.
"""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import mimetypes
from tempfile import TemporaryDirectory
repo=Path(__file__).resolve().parents[1]
shots=TemporaryDirectory(prefix='diana-test-')
base=Path(shots.name)
probe="""
window.qa={
  state:()=>({stage,mode,position:[player.x,player.z],checkpoint:checkpoint?.stage,hp:player.hp,carrier:stage===8&&!caseMesh.visible,stats,task:currentTask()[0]}),
  draw:()=>{pointCamera();hud();carryCase();},
  die:()=>{player.hp=0;step(.02)},
  run:stop=>{
    const path=(x,z,r)=>{
      const k=.25;
      const q=[[player.x,player.z,[]]],seen=new Set();
      for(const [a,b,p] of q){
        if(Math.hypot(a-x,b-z)<r)return p;
        for(const [i,j] of [[a+k,b],[a-k,b],[a,b+k],[a,b-k]]){
          const key=Math.round(i/k)+':'+Math.round(j/k);
          if(seen.has(key)||!walkable(i,j))continue;
          seen.add(key);q.push([i,j,[...p,[i,j]]]);
        }
      }
      throw Error('no path '+[player.x,player.z,x,z,r,stage]);
    };
    let last='',steps=[],stuck=0;
    for(let i=0;i<3800&&mode==='play'&&stage<stop;i++){
      let id=stage+':'+search;
      if(search){const bag=lobby.bagAt(0);baggage[1]=bag.x;baggage[2]=bag.z;}
      if(stage===6){
        keys.clear();firing=true;player.yaw=Math.atan2(captain.x-player.x,player.z-captain.z);player.pitch=-.018;
      }else {
        firing=false;
        const [,x,z,r]=currentTask();
        if(last!==id||stuck>30){steps=path(x,z,r*.88);last=id;stuck=0;}
        while(steps.length&&Math.hypot(steps[0][0]-player.x,steps[0][1]-player.z)<.14)steps.shift();
        keys.clear();player.pitch=0;
        if(steps.length){
          const [a,b]=steps[0];player.yaw=Math.atan2(a-player.x,player.z-b);keys.add('KeyW');
        }
      }
      const x=player.x,z=player.z;
      step(.02);
      stuck=Math.hypot(x-player.x,z-player.z)<.001?stuck+1:0;
    }
    return qa.state()
  }
};
"""
def route(r):
    path=urlparse(r.request.url).path.lstrip('/')
    if '..' in path: return r.abort()
    f=repo/path
    if not f.is_file():return r.fulfill(status=404,body='')
    data=f.read_bytes()
    if path.endswith('terminal.js'):
        data=data.replace(b'reset();checkpoint=readChapter();',probe.encode()+b'reset();checkpoint=readChapter();')
    if path=='callofteddy.html':
        data=data.replace(b'window.TeddyGame={start,',b'window.depot=()=>game;window.TeddyGame={start,')
    r.fulfill(body=data,content_type=mimetypes.guess_type(path)[0] or 'application/octet-stream')
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=browser.new_page(viewport={'width':360,'height':800},is_mobile=True,has_touch=True,reduced_motion='reduce')
    p.route('**/*',route)
    e=[];p.on('pageerror',lambda x:e.append(str(x)))
    p.add_init_script("window.requestAnimationFrame=cb=>{window.tick=cb;return 1};")
    p.goto('http://teddy.test/callofteddy.html')
    p.wait_for_function('window.TeddyGame?.getState().ready',polling=50,timeout=6000)
    print('depot')
    test=(repo/'tests/dianas-revenge.test.cjs').read_text(encoding='utf8')
    p.evaluate("""()=>{const model=TeddyModel;const assert={equal:(a,b)=>{if(a!==b)throw Error(a+'!==' +b)}};"""
        +test[test.index('function navigate'):test.index('function follow')]+"""
        const checkpoint=collectCase().events.find(e=>e.type==='caseCheckpoint');
        localStorage.setItem('callofteddy.case.v1',JSON.stringify(checkpoint.data))
    }""")
    for a,b in [(360,800),(844,390)]:
        p.set_viewport_size({'width':a,'height':b});p.reload()
        p.wait_for_function('window.TeddyGame?.getState().ready',polling=50,timeout=6000)
        p.evaluate('tick(200)')
        box=p.locator('#continueCase').bounding_box()
        assert box and box['x']>=0 and box['x']+box['width']<=a and box['y']+box['height']<=b
        assert p.evaluate('document.documentElement.scrollWidth')<=a
        p.screenshot(path=str(base/f'menu{a}.png'))
        p.evaluate('document.getElementById("continueCase").click();tick(400);tick(460);tick(520)')
        assert p.evaluate('TeddyGame.getState().carryingCase&&!depot().isWall(17.5,21.5)')
        p.screenshot(path=str(base/f'depot{a}.png'))
        if a==844:
            p.evaluate("""()=>{const assert={ok:(ok)=>{if(!ok)throw Error('point')},equal:(a,b)=>{if(a!==b)throw Error(a+'!='+b)}};"""
                       +test[test.index('function follow'):test.index("test('both routes")]+"""
                       follow(depot(),TeddyModel.returns[1].points);tick(610)}""")
            assert p.evaluate("TeddyGame.getState().screen==='result'&&JSON.parse(localStorage.getItem('callofteddy.case.v1'))===null")
    p.goto('http://teddy.test/terminal-ted.html')
    print('terminal',p.locator('#go').inner_text(),e)
    for n in [1,2,5,6,8,9]:
        p.set_viewport_size({'width':360,'height':800} if n in [2,6,9] else {'width':844,'height':390})
        p.evaluate('document.getElementById("go").click();qa.draw()')
        current=p.evaluate('qa.state()')
        print('from', current)
        if n==9:assert current['carrier']
        if n==5:
            p.evaluate('qa.die();document.getElementById("go").click();qa.draw()')
            assert p.evaluate('qa.state().stage===2&&qa.state().hp===100')
        if n in [2,5,9]:p.screenshot(path=str(base/f'terminal{n}.png'))
        res=p.evaluate('n=>qa.run(n)',n)
        print('to',res,e)
        if n==9:assert res['mode']=='won' and res['stats']['hits']>=8
        else:
            assert res['stage']==n and res['checkpoint']==n
            p.reload()
            assert p.evaluate('qa.state().checkpoint')==n
    assert not e,e
    print('OK')
    browser.close()
    shots.cleanup()
