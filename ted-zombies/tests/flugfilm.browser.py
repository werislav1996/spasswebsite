"""Record two independent WebGL canvases with identical inputs and fixed clocks.

Set REX_BASE to the main checkout, REX_OUT to a separate output folder and,
optionally, REX_SOURCE to a second checkout. Requires Playwright, NumPy and OpenCV.
"""
import base64
from contextlib import ExitStack
from importlib.util import module_from_spec, spec_from_file_location
import os
from pathlib import Path

import cv2
import numpy as np
from playwright.sync_api import sync_playwright
from rex_browser import launch, monitor

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(os.environ["REX_OUT"])
OUT.mkdir(exist_ok=True, parents=True)
FPS, WIDTH, HEIGHT = 25, 768, 432
CLOCK = """
let seed=9631;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const raf=requestAnimationFrame.bind(window);
window.requestAnimationFrame=f=>f.name==='frame'?1:raf(f);
localStorage.setItem('rex-1957.v1',JSON.stringify({mute:true,touchOpt:false,reduce:false}));
"""
SETUP = """
label=>{
  const w=rexGame.world,gl=w.renderer.getContext(),screen=document.querySelector('#screen');
  const c=document.createElement('canvas'),ctx=c.getContext('2d');
  c.width=innerWidth;c.height=innerHeight+96;
  let m,start,scene,pulses;
  w.quality=1;w.resize();
  function step(dt,side=0){
    for(let left=dt;left>1e-9;left-=1/120)m.tick(Math.min(left,1/120),{side});
    w.begin(m,{reduce:false});
    for(const e of m.events.splice(0)){
      if(e.type==='pulse'&&e.id===scene)pulses++;
      w.event(e,m);
    }
    w.average=1/60;w.tick=0;
    w.update(m,dt,m.time,{reduce:false});
  }
  window.arm=id=>{
    m=new Rex.Match(()=>0);scene=id;pulses=0;
    Object.assign(m,{time:20,round:5,countdown:0,remaining:20,nextSpawn:1e6,ringAt:1e6,weatherAt:1e6,safe:99});
    m.give(id);m.player.pitch=id===1?.045:id===16?-.088:0;
    for(let j=0;j<13;j++)step(.08);
    if(id===1){
      m.spawn();
      Object.assign(m.enemies[0],{x:0,z:16.9,inside:true,type:0,hp:500,stage:'walk',speed:0,angle:0});
    }
    step(.04);start=m.time;
  };
  window.take=([frame,dt,title,pace])=>{
    if(frame===0)m.fire();
    const age=m.time-start;
    const side=(scene===1||scene===16)&&age>=.04&&age<.30?1:0;
    step(dt,side);
    ctx.fillStyle='#0b1116';ctx.fillRect(0,0,c.width,c.height);
    ctx.drawImage(screen,0,51,c.width,innerHeight);
    const accent=label==='VORHER'?'#bfced3':'#f7bd67';
    ctx.textAlign='left';ctx.font='bold 16px Arial';ctx.fillStyle=accent;
    ctx.fillText(label,20,32);
    ctx.fillStyle='#f2f6f7';ctx.font='bold 22px Arial';ctx.fillText(title,136,34);
    ctx.textAlign='right';ctx.fillStyle='#aebdc4';ctx.font='bold 14px Arial';
    ctx.fillText('BERGKINO REX    /    WAFFENTEST',c.width-20,32);
    ctx.textAlign='left';ctx.fillStyle='#c3d2d7';ctx.font='16px Arial';
    ctx.fillText(pace,20,c.height-16);
    ctx.fillStyle=accent;ctx.fillRect(0,48,c.width,3);
    ctx.textAlign='right';ctx.font='bold 17px monospace';
    ctx.fillText(frame<0?'BEREIT':Math.round(1000*(m.time-start))+' ms',c.width-20,c.height-16);
    if(gl.isContextLost())throw Error('WebGL lost');
    return c.toDataURL('image/jpeg',.965).split(',')[1];
  };
  window.finish=()=>{
    if(m.shots!==1||(scene===1||scene===16)&&pulses!==1)throw Error('Simulation '+[m.shots,pulses]);
    return {shots:m.shots,pulses,time:m.time-start};
  };
  return gl.getParameter(gl.VERSION);
}
"""


def serve(stack, directory):
    path = directory / "ted-zombies/tests/rex_browser.py"
    spec = spec_from_file_location("flight_server", path)
    server = module_from_spec(spec)
    spec.loader.exec_module(server)
    return stack.enter_context(server.game_url())


def picture(page, args):
    data = page.evaluate("args=>take(args)", args)
    frame = cv2.imdecode(np.frombuffer(base64.b64decode(data), np.uint8), cv2.IMREAD_COLOR)
    assert frame[80:-80].std() > 12, "Empty WebGL frame"
    return frame


def record(pages, movie, wid, title, steps, poster):
    for page in pages:
        page.evaluate("id=>arm(id)", wid)
    for frame, dt in enumerate([0] + steps, -1):
        pace = ("Zeitlupe   /   " + str(round(1 / FPS / dt)) + "× langsamer" if dt < .04
                else "Zeitraffer   /   2× schneller") if dt else "Gleiche Startposition"
        views = [picture(page, [frame, dt, title, pace]) for page in pages]
        pair = np.hstack(views)
        pair[:, WIDTH - 1:WIDTH + 1] = (22, 17, 11)
        for _ in range(12 if frame == -1 else 1):
            movie.write(pair)
        if frame == poster:
            assert cv2.imwrite(str(OUT / f"flug-{wid}.jpg"), pair, [cv2.IMWRITE_JPEG_QUALITY, 95])
    for page in pages:
        print(wid, page.evaluate("finish()"), flush=True)


if __name__ == "__main__":
    assert not os.getenv("REX_URL"), "Use two local checkouts"
    sources = [Path(os.environ["REX_BASE"]), Path(os.environ.get("REX_SOURCE", ROOT))]
    assert sources[0].resolve() != sources[1].resolve()
    errors = []
    with ExitStack() as stack, sync_playwright() as pw:
        browser = launch(pw, os.getenv("REX_BROWSER", "chrome"))
        pages = []
        for source, label in zip(sources, ["VORHER", "NACHHER"]):
            page = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT})
            monitor(page, errors)
            page.add_init_script(CLOCK)
            page.goto(serve(stack, source))
            page.click("#start")
            print(label, browser.version, page.evaluate(SETUP, label), flush=True)
            pages.append(page)
        movie = cv2.VideoWriter(str(OUT / "flugvergleich.webm"), cv2.VideoWriter_fourcc(*"VP80"),
                                FPS, (2 * WIDTH, HEIGHT + 96))
        assert movie.isOpened()
        try:
            for wid, title in [(18, "Colt M1911"), (23, "M4A1"), (19, "SPAS-12")]:
                record(pages, movie, wid, title, [.0025] * 44, 1)
            record(pages, movie, 1, "Popcorn-Popper", [.01] * 118, 26)
            record(pages, movie, 16, "Martins Burgerkanone", [.005] * 86 + [.08] * 34 + [.01] * 73, 30)
        finally:
            movie.release()
        assert not errors, errors
        browser.close()
