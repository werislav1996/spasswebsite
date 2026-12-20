"""Compare the rendered, depth-tested hit cues with the original simulated rays."""
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright
from rex_browser import game_url, launch, monitor


CLOCK = """
const native=requestAnimationFrame.bind(window);
window.requestAnimationFrame=fn=>fn.name==='frame'?(window.rexFrame=fn,1):native(fn);
let ms=1000,seed=891;
Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
window.step=dt=>rexFrame(ms+=dt);
localStorage.setItem('rex-1957.v1',JSON.stringify({mute:true,reduce:false,touchOpt:false}));
"""

SETUP = """
()=>{
  const {world:w,match:m}=rexGame,p=m.player,events=[];
  const forward=w.event.bind(w);
  w.event=(e,m)=>{events.push(e);forward(e,m)};
  Object.assign(window,{w,m,events});
  m.open.add(11);m.rebuild();
  Object.assign(m,{time:20,countdown:0,round:12,remaining:5,nextSpawn:500,random:()=>0,ringAt:999,weatherAt:999,safe:99});
  step(16);
  window.pose=([pitch,hp,x=0,yaw=0])=>{
    m.enemies=[];m.version++;
    Object.assign(p,{x,z:20,pitch,yaw});
    for(let i=0;i<15;i++)step(100);
    w.quality=.92;w.resize();w.tick=0;
    if(hp){
      m.spawn();
      Object.assign(m.enemies[0],{x:.12,z:16,angle:0,inside:true,stage:'walk',speed:0,hp,type:0,gait:0});
    }
    step(16);events.length=0;
  };
  window.sample=()=>{
    const shot=events.find(e=>e.type==='shot'),hit=events.find(e=>e.type==='impact');
    const mark=w.fx.find(q=>q.contact),end=shot.ends[0];
    const debris=w.fx.filter(q=>q.fragment);
    const stamp=w.marks.find(q=>q.visible&&q.position.distanceTo(end)<1e-6);
    // Isolate the cue in the same WebGL view so a detached or fully occluded
    // fragment cannot pass by merely having the right world coordinates.
    const gl=w.renderer.getContext(),size=180;
    const read=()=>{
      const pixels=new Uint8Array(size*size*4);
      w.renderer.render(w.scene,w.camera);
      gl.readPixels((gl.drawingBufferWidth-size)>>1,(gl.drawingBufferHeight-size)>>1,
        size,size,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      return pixels;
    };
    const cue=mark?[mark]:debris;
    const full=read();
    for(const q of cue)q.obj.visible=false;
    const empty=read();
    for(const q of cue)q.obj.visible=true;
    let pixels=0;
    for(let i=0;i<full.length;i+=4){
      const delta=Math.abs(full[i]-empty[i])+Math.abs(full[i+1]-empty[i+1])+Math.abs(full[i+2]-empty[i+2]);
      if(delta>24)pixels++;
    }
    return {pixels,end,point:shot.contacts?.[0],crit:hit?.crit,lethal:hit?.lethal,
      position:mark?.obj.position.toArray(),surfaceMark:!!stamp,
      fragments:debris.length,shape:debris[0]?.obj.scale.toArray()};
  }
}
"""

POOL = """
()=>{
  const point={x:0,y:1,z:16,surface:'metal'};
  const results=[];
  for(const [quality,reduce] of [[.9,false],[.6,false],[.6,true]]){
    rexGame.audio.opts.reduce=reduce;w.quality=quality;w.tick=0;
    for(let i=0;i<9;i++)step(100);
    for(let i=0;i<80;i++)w.impact(point,m.time);
    const live=w.fx.filter(a=>a.fragment);
    for(let i=0;i<6;i++)step(100);
    const retired=live.every(a=>w.fragments.includes(a)&&!a.obj.parent);
    w.impact(point,m.time);
    results.push({quality,reduce,count:live.length,retired,reused:live.some(a=>w.fx.includes(a))});
  }
  return results;
}
"""


def capture(page, url, out):
    page.add_init_script(CLOCK)
    page.goto(url)
    page.click("#start")
    page.evaluate(SETUP)
    frames = {}
    for key, args in [
        ("body", [-.07, 999]), ("head", [.065, 999]), ("lethal", [.065, 1]),
        ("wood", [-.32, 0, 4.6]), ("metal", [0, 0]),
        ("glass", [.14, 0, 45]), ("plaster", [.12, 0, 0, 3.141592653589793]),
    ]:
        page.evaluate("pose", args)
        page.keyboard.down("Space")
        page.evaluate("step(16)")
        page.keyboard.up("Space")
        page.evaluate("step(42)")
        page.screenshot(path=out / (key + ".jpg"), type="jpeg", quality=94)
        frames[key] = page.evaluate("sample()")
    return frames


def verify(frames, pool):
    for key, f in frames.items():
        assert f["pixels"] >= 6, (key, f)
    for key, crit, lethal in [("body", False, False), ("head", True, False), ("lethal", True, True)]:
        f = frames[key]
        assert (f["crit"], f["lethal"]) == (crit, lethal), f
        assert f["position"] == [f["end"][k] for k in "xyz"] == [f["point"][k] for k in "xyz"], f
    materials = ["wood", "metal", "glass", "plaster"]
    for key in materials:
        f = frames[key]
        assert f["end"]["surface"] == key and f["surfaceMark"] and f["fragments"], f
    assert len({tuple(frames[k]["shape"]) for k in materials}) == 4
    for row, limit in zip(pool, [42, 12, 0]):
        assert row["count"] == limit and row["retired"] and row["reused"] == bool(limit), row


if __name__ == "__main__":
    errors = []
    name = os.getenv("REX_BROWSER", "chrome")
    with game_url() as url, sync_playwright() as pw, TemporaryDirectory() as tmp:
        out = Path(os.getenv("REX_OUT", tmp))
        out.mkdir(exist_ok=True, parents=True)
        browser = launch(pw, name)
        page = browser.new_page(viewport={"width": 1366, "height": 768})
        monitor(page, errors)
        frames = capture(page, url, out)
        pool = page.evaluate(POOL)
        report = dict(browser=name, version=browser.version, frames=frames, pool=pool, errors=errors)
        (out / "impacts.json").write_text(json.dumps(report, indent=2))
        print(report, flush=True)
        assert not errors, errors
        verify(frames, pool)
        browser.close()
