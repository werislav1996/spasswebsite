"""Replay identical inputs on an isolated main checkout or the integrated branch."""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

if os.getenv("REX_SOURCE"):
    sys.path.insert(0, str(Path(os.environ["REX_SOURCE"]) / "ted-zombies/tests"))
from rex_browser import game_url, launch, monitor

out = Path(os.environ["REX_OUT"])
out.mkdir(parents=True, exist_ok=True)
engine = os.getenv("REX_BROWSER", "chrome")
clock = """
let seed=113;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const raf=requestAnimationFrame.bind(window);
window.requestAnimationFrame=f=>f.name==='frame'?(window.nextRex=f,1):raf(f);
let ms=1000;
window.step=(dt=1/60)=>nextRex(ms+=dt*1000);
localStorage.setItem('rex-1957.v1',JSON.stringify({mute:true,touchOpt:false,reduce:false}));
"""
setup = """
()=>{
  const {match:m,world:w}=rexGame;
  Object.assign(window,{m,w});
  Object.assign(m,{time:10,round:5,countdown:0,remaining:20,nextSpawn:1e6,ringAt:1e6,weatherAt:1e6,safe:99,random:()=>.351});
  window.arm=(id,load=true)=>{
    m.give(id);m.cool=0;m.reload=0;
    for(let i=0;i<6;i++)step(.1);
    if(load){
      // Let the HUD refresh the empty magazine before the first still.
      m.time+=.06;m.item.ammo=0;m.fill();
    }
  };
  window.pose=f=>{
    const left=m.reloadDuration*(1-f**(1/Rex.gear[m.item.id].reloadPhase));
    let delta=Math.max(.00001,m.reload-left);
    while(delta>1e-8){
      const dt=Math.min(.05,delta);
      step(dt);delta-=dt;
    }
    if(Math.abs(m.reload-left)>.0001)throw Error('phase '+[f,left,m.reload]);
  };
  step();
  const gl=w.renderer.getContext();
  return [gl.getParameter(gl.VERSION),gl.isContextLost()];
}
"""
with game_url() as url, sync_playwright() as pw:
    browser = launch(pw, engine)
    page = browser.new_page(viewport={"width": 844, "height": 390})
    errors = []
    monitor(page, errors)
    page.add_init_script(clock)
    page.goto(url)
    page.click("#start", timeout=90000)
    gl, lost = page.evaluate(setup)
    print(engine, browser.version, gl, flush=True)
    assert not lost and "WebGL" in gl
    def save(name):
        page.screenshot(path=out / (name + ".jpg"), quality=90)
        assert not errors, errors
    for label, width, height in [("quer",844,390),("hoch",390,844)]:
        page.set_viewport_size({"width":width,"height":height})
        page.evaluate("w.resize();arm(18)")
        for i, f in enumerate([0,.08,.16,.22,.28,.34,.40,.46,.52,.58,.64,.76,.86,.94,.999]):
            page.evaluate("pose("+str(f)+")")
            save(f"{label}-{i:02}")
        print(label, flush=True)
    page.set_viewport_size({"width":960,"height":540})
    page.evaluate("w.resize()")
    for wid in [33,23,38,43]:
        page.evaluate(f"arm({wid})")
        for i,f in enumerate([.1,.3,.44,.55,.64,.77,.88]):
            page.evaluate(f"pose({f})")
            save(f"griff-{wid}-{i}")
    for wid in [23,19,1,16]:
        page.evaluate(f"arm({wid},false);m.player.pitch=.04;m.fire();step(.004)")
        save(f"flug-{wid}-00")
        for i in range(1,13):
            page.evaluate("step(.006)" if wid in (23,19) else "step(.04)")
            save(f"flug-{wid}-{i:02}")
    print("Gesichert",out,flush=True)
    browser.close()
