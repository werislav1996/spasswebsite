"""Render the Colt in slow motion, a live skirmish and mobile controls.
Use REX_SOURCE for a detached baseline, REX_OUT and REX_FFMPEG for output.
"""
import base64
import json
import os
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

if os.getenv("REX_SOURCE"):
    sys.path.insert(0, str(Path(os.environ["REX_SOURCE"]) / "ted-zombies/tests"))
from rex_browser import game_url, launch, monitor

out = Path(os.environ["REX_OUT"])
out.mkdir(parents=True, exist_ok=True)
errors = []
init = """
let seed=1957;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const raf=requestAnimationFrame.bind(window);
window.requestAnimationFrame=f=>f.name==='frame'?(window.drawNext=f,1):raf(f);
let t=1000;
window.advance=(seconds=1/24)=>drawNext(t+=seconds*1000);
localStorage.setItem('rex-1957.v1',JSON.stringify({mute:true,touchOpt:TOUCH,reduce:false}));
"""
ready = """
()=>{
  const {match:m,world:w}=rexGame;
  Object.assign(window,{w,m});
  Object.assign(m,{time:10,round:5,countdown:0,remaining:16,nextSpawn:1e6,weatherAt:1e6,ringAt:1e6,safe:4,random:()=>.347});
  for(let j=0;j<9;j++)advance(.1);
  const gl=w.renderer.getContext();
  if(gl.isContextLost()||!gl.getParameter(gl.VERSION).includes('WebGL'))throw Error('No WebGL');
  const film=document.createElement('canvas'),ctx=film.getContext('2d');
  film.width=innerWidth;film.height=innerHeight;
  window.frameImage=(dt,label)=>{
    advance(dt);
    if(rexGame.state!=='play'||gl.isContextLost())throw Error('Game stopped');
    ctx.drawImage(document.getElementById('screen'),0,0,film.width,film.height);
    ctx.fillStyle='#0b1318e3';ctx.fillRect(0,0,film.width,42);
    ctx.fillStyle='#efb962';ctx.font='bold 17px monospace';
    ctx.fillText(label,15,27);
    return film.toDataURL('image/jpeg',.94).split(',')[1];
  };
}
"""
def start(browser,url,touch):
    page=browser.new_page(viewport={"width":960,"height":540},has_touch=touch)
    monitor(page,errors)
    page.add_init_script(init.replace("TOUCH",str(touch).lower()))
    page.goto(url)
    page.click("#start",timeout=120000)
    page.evaluate(ready)
    return page

def record(page,name,scenes):
    encoder=os.environ["REX_FFMPEG"]
    with subprocess.Popen([encoder,"-hide_banner","-loglevel","error","-y","-f","image2pipe",
        "-vcodec","mjpeg","-r","24","-i","pipe:0","-an","-c:v","libvpx","-b:v","2400k",
        "-deadline","realtime","-cpu-used","5",str(out/(name+".webm"))],stdin=subprocess.PIPE) as video:
        for label,seconds,rate in scenes:
            for i in range(round(seconds*24/rate)):
                data=page.evaluate("args=>frameImage(...args)",[rate/24,label])
                blob=base64.b64decode(data)
                if i%20==0:
                    (out/f"{name}-{label[:2]}-{i:03}.jpg").write_bytes(blob)
                video.stdin.write(blob)
                assert not errors, errors
                yield i
    assert video.returncode==0

def mobile(browser,url):
    page=start(browser,url,True)
    for quality in ["auto","ultra"]:
        page.evaluate("""q=>{
          const select=document.querySelector('#quality');select.value=q;select.dispatchEvent(new Event('change'));
          if(w.ultra!==(q==='ultra'))throw Error('quality');
        }""",quality)
        for width,height in [(390,844),(844,390),(360,800),(800,360),(568,320),(768,1024),(1366,768),(1920,1080)]:
            page.set_viewport_size(dict(width=width,height=height))
            page.evaluate("""()=>{
              w.resize();m.reload=0;m.restock(m.item);m.cool=0;m.item.ammo=5;m.fill();
              const dt=m.reloadDuration*.511**(1/Rex.gear[18].reloadPhase)/10;
              for(let i=0;i<10;i++)advance(dt);
            }""")
            page.screenshot(path=out/f"{quality}-{width}.jpg",quality=93)
            assert page.evaluate("rexGame.state==='play'&&m.reload>0&&!w.renderer.getContext().isContextLost()")
            assert not errors, errors
    page.close()

with game_url() as url, sync_playwright() as pw:
    browser=launch(pw,os.getenv("REX_BROWSER","chrome"))
    if not os.getenv("REX_ONLY_MOVIES"):
        mobile(browser,url)
        print("16 mobile views",flush=True)
    if os.getenv("REX_FFMPEG"):
        page=start(browser,url,False)
        for empty,name in [(True,"leer"),(False,"taktisch")]:
            duration=page.evaluate("""empty=>{
              m.restock(m.item);m.item.ammo=empty?0:5;m.fill();return m.reloadDuration;
            }""",empty)
            title=("01   M1911   /   Leer" if empty else "02   M1911   /   Taktisch")+"     ·     0,25×"
            for _ in record(page,"colt-"+name,[(title,duration+.18,.25)]):
                pass
            assert page.evaluate("!m.reload&&m.item.ammo===m.item.cap")
            print(name,duration,flush=True)
        page.evaluate("""()=>{
          m.give(23);m.safe=0;
          for(let j=0;j<6;j++){
            if(!m.spawn())throw Error('spawn');
            const e=m.enemies.at(-1);
            Object.assign(e,{x:m.player.x+[0,-1,1,-1.6,.42,1.58][j],z:m.player.z-4-j*.82,
              type:j%3,hp:175,max:175,stage:'walk',inside:true,crawl:false,rest:0,boss:false});
          }
          for(let i=0;i<9;i++)advance(.1);
          m.player.pitch=-.083;
        }""")
        page.keyboard.down("Space")
        for i in record(page,"gefecht",[("03   M4A1   /   Kasse   ·   Runde 5",5,1)]):
            if i==18:page.keyboard.down("c")
            if i==48:page.keyboard.up("c")
            if i in (10,25,47,66,85):
                page.evaluate("""()=>{
                  if(!m.enemies.length)return;
                  const e=m.enemies[0],p=m.player;
                  p.yaw=Math.atan2(e.x-p.x,p.z-e.z);p.pitch=Math.atan2(-.3,Rex.dist(e,p));
                }""")
            if i in (1,30):page.screenshot(path=out/("huefte.jpg" if i==1 else "visier.jpg"),quality=94)
        page.keyboard.up("Space")
        stats=page.evaluate("({shots:m.shots,hits:m.hits,kills:m.kills,remaining:m.enemies.length})")
        print(stats,flush=True)
        assert stats["shots"]>10 and stats["hits"]>0 and stats["kills"]>0,stats
        (out/"gefecht.json").write_text(json.dumps(stats))
        page.close()
    assert not errors,errors
    browser.close()
