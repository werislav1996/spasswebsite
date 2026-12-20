"""Deterministic close encounters in the actual game loop. Set REX_OUT to keep images."""
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright
from rex_browser import game_url, launch, monitor


# Only the game's RAF is controlled. Input, Web Audio, HUD and Three.js stay live.
CLOCK = """
const nativeRAF = requestAnimationFrame.bind(window);
window.requestAnimationFrame = fn => fn.name === 'frame' ? (window.rexFrame=fn,1) : nativeRAF(fn);
let ms=1000;
window.advance = duration => {
  while (duration>100) {rexFrame(ms+=100);duration-=100}
  rexFrame(ms+=duration);
};
"""

FIXTURE = """
() => {
  const {match:m, world:w, audio:s}=rexGame, p=m.player;
  Object.assign(window,{m,w,s,p,cues:[],spatial:[]});
  if (s.opts.touchOpt) {w.quality=.6;w.resize()}
  advance(16);
  Object.assign(m,{time:10,countdown:0,round:1,remaining:5,nextSpawn:90,ringAt:90,weatherAt:90,random:()=>.5});
  const cue=s.cue.bind(s);
  s.cue=(event,game)=>{
    cues.push(event.type);
    const old=new Set(s.playing);
    cue(event,game);
    if([...s.playing].some(a=>!old.has(a)&&a.pan))spatial.push(event.type);
  };
  window.meshes=()=>{
    const result=[];
    w.actors[0].p.traverseVisible(o=>{if(o.isMesh)result.push(...o.matrixWorld.elements)});
    return result;
  };
  window.attack=(type,d)=>{
    cues.length=spatial.length=m.enemies.length=0;
    Object.assign(p,{hp:100,x:0,z:24.5,yaw:0,pitch:type===3?-.26:-.12});
    m.safe=0;m.lastHurt=-10;
    m.spawn();m.events.length=0;
    window.enemy=Object.assign(m.enemies[0],{inside:true,stage:'walk',type,rest:-1,
      x:0,z:p.z-d,angle:0});
    advance(100);
  };
  window.pose=()=>[m.time,enemy.stage,enemy.x,enemy.z,enemy.timer,enemy.walk,Rex.houndLift(enemy),p.hp,cues.length];
}
"""

# Keep one open entrance available, even though the player looks straight at it.
# Draw twice without ticking. The only difference is the guest in the real scene.
WINDOW = """
() => {
  const b=Rex.windows[1];
  Object.assign(p,{x:b.x-6*b.dx,z:b.z-6*b.dz,yaw:Math.atan2(b.dx,-b.dz),pitch:0});
  m.boards[b.id]=0;
  m.enemies=Rex.windows.filter(g=>g.r===b.r&&g!==b).map(entry=>({entry,inside:false}));
  if (!m.spawn()) throw Error('window occupied');
  window.enemy=m.enemies.pop();
  m.enemies=[enemy];
  const surface=document.querySelector('#screen');
  const pen=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  const half=140,size=2*half;
  pen.canvas.width=pen.canvas.height=size;
  const pixels=()=>{
    w.renderer.render(w.scene,w.camera);
    w.display.present();
    pen.drawImage(surface,(surface.width-size)/2,(surface.height-size)/2,size,size,0,0,size,size);
    return pen.getImageData(0,0,size,size).data;
  };
  window.probe=dt=>{
    advance(dt);
    const root=w.actors[0].p,show=root.visible;
    root.visible=false;
    const empty=pixels();
    root.visible=show;
    const full=pixels();
    const pitch=-.16,offset=Math.round(-Math.tan(pitch)*surface.height/2/Math.tan(w.camera.fov*Math.PI/360));
    let changed=0,center=0,lower=0;
    for(let i=0;i<size*size;i++){
      const j=4*i;
      if(Math.abs(empty[j]-full[j])<12 && Math.abs(empty[j+1]-full[j+1])<12 &&
         Math.abs(empty[j+2]-full[j+2])<12)continue;
      changed++;
      if(Math.abs(i%size-half)<7){
        const y=Math.floor(i/size)-half;
        if(Math.abs(y)<7)center++;
        if(Math.abs(y-offset)<7)lower++;
      }
    }
    const eye={x:p.x,z:p.z,y:Rex.altitude(p)+1.56};
    const hit=angle=>m.trace(eye,p.yaw,angle,25,1,false).contacts.some(q=>q.e===enemy);
    advance(0);
    return {id:enemy.entry.id,stage:enemy.stage,changed,center,lower,hit:hit(0),lowHit:hit(pitch)};
  };
}
"""


def shot(page, title):
    page.evaluate("async()=>{for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)}")
    page.screenshot(path=out / (title + ".jpg"), type="jpeg", quality=92)


def entry(page):
    ev = page.evaluate
    ev(WINDOW)
    samples = []
    for i in range(23):
        sample = ev("probe(50)" if i else "probe(0)")
        samples.append(sample)
        if i in (0, 8, 11, 16, 22):
            shot(page, f"entry-{50*i}")
    assert samples[0]["id"] == 1 and samples[0]["changed"] == 0
    first = {key: next((i * 50 for i, s in enumerate(samples) if s[key]), None)
             for key in ("changed", "lowHit", "hit")}
    print("Kasse 1, first sample in ms", first, flush=True)
    assert all(v is not None for v in first.values()) and 0 < first["changed"] <= first["lowHit"] < first["hit"]
    for hit, target in [("lowHit", "lower"), ("hit", "center")]:
        assert any(s[hit] and s["stage"] == "entry" for s in samples)
        assert all(not s[hit] or s[target] > 0 for s in samples), (hit, samples)
    assert ev("cues.includes('arrive') && cues.includes('knock')")
    if ev("!!s.c"):
        assert ev("spatial.includes('arrive') && spatial.includes('knock')")


def encounter(page, touch):
    ev = page.evaluate
    ev("attack(2,5.22)")
    before = ev("pose()")
    assert before[1] == "wind"
    if touch:
        page.tap("#pauseButton")
    else:
        page.keyboard.press("p")
    page.wait_for_function("rexGame.state==='paused' && (!s.c || s.c.state==='suspended')")
    ev("advance(600)")
    assert ev("pose()") == before
    if touch:
        page.tap("#resume")
    else:
        page.keyboard.press("p")
    page.wait_for_function("rexGame.state==='play' && (!s.c || s.c.state==='running')")
    ev("advance(16); advance(400)")
    warning = page.locator("#line").inner_text().lower()
    assert "diana" in warning and "vorn" in warning, warning
    if touch:
        shot(page, "touch-warning")
        box = page.locator("#stick").bounding_box()
        finger = {"x": box["x"] + .92 * box["width"], "y": box["y"] + .5 * box["height"]}
        if name in ("firefox", "webkit"):
            # Playwright only offers a held touchscreen contact via Chromium's CDP.
            pointer = dict(pointerId=7, pointerType="touch", clientX=finger["x"], clientY=finger["y"])
            page.dispatch_event("#stick", "pointerdown", pointer)
            ev("advance(475)")
            page.dispatch_event("#stick", "pointerup", pointer)
        else:
            cdp = page.context.new_cdp_session(page)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [finger]})
            ev("advance(475)")
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        ev("advance(540)")
        print("Dodge", ev("({x:p.x,hp:p.hp,muted:s.opts.mute,quality:w.quality})"), flush=True)
        assert ev("p.x>2 && p.hp===100 && enemy.stage==='rest' && Math.abs(enemy.x)<1e-6")
        assert ev("spatial.length===0 && (!s.c || s.fx.gain.value<.001) && w.reduced && w.quality<.7")
        shot(page, "touch-dodge")
        return
    ev("p.yaw=Math.PI/2;advance(80)")
    assert "links" in page.locator("#line").inner_text().lower()
    ev("p.yaw=0;advance(470)")
    shot(page, "sprint-before")
    ev("advance(350)")
    shot(page, "sprint-contact")
    assert ev("p.hp===75 && enemy.stage==='rest' && cues.filter(t=>t==='hurt').length===1"), ev("pose()")
    ev("advance(330)")
    shot(page, "sprint-after")
    print("Sprint", ev("({cues,spatial,gain:s.fx?.gain.value})"), flush=True)
    assert ev("cues.includes('sprint') && [2,3].includes(cues.filter(t=>t==='sprintStep').length)")
    if ev("!!s.c"):
        assert ev("spatial.includes('sprint') && [2,3].includes(spatial.filter(t=>t==='sprintStep').length)")
        assert ev("Math.abs(s.fx.gain.value-.12)<.005")
    ev("attack(3,3.30); advance(560)")
    assert "ted" in page.locator("#line").inner_text().lower()
    shot(page, "hound-before")
    ev("advance(480)")
    apex = ev("pose()")
    assert apex[1] == "dash" and apex[6] > .46 and apex[7] == 75
    skeleton = ev("meshes()")
    ev("m.effects.freeze=.25;advance(200)")
    assert skeleton and ev("meshes()") == skeleton
    assert ev("pose().slice(1)") == apex[1:]
    shot(page, "hound-contact")
    page.keyboard.down("ArrowDown")  # Follow the landing to the floor.
    ev("advance(390)")
    page.keyboard.up("ArrowDown")
    shot(page, "hound-after")
    assert ev("enemy.stage==='rest' && Rex.houndLift(enemy)===0 && p.hp===75")
    assert ev("cues.filter(t=>t==='land').length===1")
    if ev("!!s.c"):
        assert ev("spatial.filter(t=>t==='land').length===1")
    print("Hound", {"lift": apex[6], "hp": apex[7], "spatial": ev("spatial")}, flush=True)


name = os.getenv("REX_BROWSER", "chrome")
errors = []
with game_url() as url, sync_playwright() as pw, TemporaryDirectory() as tmp:
    out = Path(os.getenv("REX_OUT", tmp))
    out.mkdir(exist_ok=True, parents=True)
    browser = launch(pw, name)
    print(name, browser.version, flush=True)
    for touch, width, height in [(False, 1280, 720), (True, 844, 390)]:
        page = browser.new_page(viewport={"width": width, "height": height}, has_touch=touch)
        monitor(page, errors)
        opts = dict(touchOpt=touch, reduce=touch, mute=touch, captions=True, effects=12,
                    voices=0, music=0, trackMode="score")
        page.add_init_script(CLOCK + "localStorage.setItem('rex-1957.v1',JSON.stringify(" + json.dumps(opts) + "))")
        page.goto(url)
        if touch:
            page.tap("#start")
        else:
            page.click("#start")
        page.evaluate(FIXTURE)
        if page.evaluate("!!(window.AudioContext || window.webkitAudioContext)"):
            assert page.evaluate("!!s.c")
        else:
            print("Web Audio unavailable, checking cue delivery and subtitles only", flush=True)
        if not touch:
            entry(page)
        encounter(page, touch)
        page.close()
        assert not errors, errors
        print(f"{width} x {height} OK", flush=True)
    browser.close()
