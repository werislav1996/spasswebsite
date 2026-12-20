"""Exercise shot delivery, actual hand meshes, restart and independent pointers."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from rex_browser import game_url, launch, monitor

name = os.getenv("REX_BROWSER", "chrome")
errors = []
clock = """
const nativeRAF=requestAnimationFrame.bind(window);
window.requestAnimationFrame=f=>f.name==='frame'?(window.frameRex=f,1):nativeRAF(f);
let ms=1000;
window.advance=(n=1,hz=60)=>{while(n-->0)frameRex(ms+=1000/hz)};
localStorage.setItem('rex-1957.v1',JSON.stringify({mute:true,touchOpt:false,reduce:false,
  effects:50,music:0,voices:0,trackMode:'score'}));
"""
setup = """
()=>{
  const w=rexGame.world,s=rexGame.audio,r=w.renderer;
  const render=r.render.bind(r),depth=r.clearDepth.bind(r),blast=s.blast.bind(s);
  Object.assign(window,{w,s,draw:false,sounds:[],frames:[],emitted:[]});
  // The long matrix walks the real scene and cameras. Only selected frames
  // are submitted to WebGL. The unmodified RAF runs in arsenal.browser.py.
  r.render=(...args)=>{if(draw)render(...args)};
  r.clearDepth=()=>{if(draw)depth()};
  s.blast=e=>{sounds.push(e.serial);blast(e)};
  const event=w.event.bind(w);
  w.event=(e,m)=>{if(e.type==='shot')emitted.push(e);event(e,m)};
  const sample=w.prop.motion.sample.bind(w.prop.motion);
  w.prop.motion.sample=(m,t,batch,still)=>{
    sample(m,t,batch,still);
    for(const {shot} of batch)frames.push(shot.serial);
  };
  window.check=(ok,label)=>{if(!ok)throw Error(label)};
  window.ready=(id,level)=>{
    window.m=rexGame.match;
    Object.assign(m,{time:10,round:50,countdown:0,remaining:20,nextSpawn:1e6,ringAt:1e6,
      weatherAt:1e6,safe:99,random:()=>.351});
    m.give(id);m.item.level=level;m.restock(m.item);
    advance(11,10);frames.length=emitted.length=sounds.length=0;
  };
  window.press=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
  window.verify=()=>{
    const ids=emitted.map(e=>e.serial);
    check(ids.length>0&&new Set(ids).size===ids.length&&ids.join()===sounds.join()&&
      ids.join()===frames.join()&&!w.pendingShots.length,'delivery '+[ids,sounds,frames]);
  };
  advance();
}
"""
matrix = """
()=>{
  const result=[];
  for(const g of Rex.gear)for(let level=0;level<4;level++){
    if(g.id===0&&level===1)ready(23,0); // return to a previously hidden right model
    ready(g.id,level);
    const ammo=m.item.ammo;
    press('Space',true);advance();press('Space',false);verify();
    const shot=emitted[0],motion=w.prop.motion,tip=w.prop.right,root=tip.parent;
    w.handCam.updateMatrixWorld(true);
    check(shot.id===g.id&&shot.level===level&&ammo-m.item.ammo===1,'identity '+g.id);
    check(tip.visible&&root.visible&&motion.fresh&&motion.right.press>0&&motion.pitch>0,'impulse '+g.id);
    check(tip.matrixWorld.elements.every(Number.isFinite),'finite muzzle '+g.id);
    check(!!root.getObjectByName('receiver')===g.classic,'receiver '+g.id);
    check(shot.plus===!!level&&Rex.profile(m.item)===g.levels[level]&&Rex.profile(m.item).effect,'tier');
    const signature=[g.id,level,shot.serial,shot.ends.length,motion.profile.mass,motion.pitch];
    result.push(signature);
    if(g.id===0&&level){
      advance(15);press('Space',true);advance();press('Space',false);verify();
      check(!tip.visible&&w.prop.left.visible&&w.prop.left.parent.visible&&emitted[1].left&&motion.left.press>0,'left muzzle');
    }
    m.burstLeft=0;advance(7,10);
    check(!tip.visible&&motion.pitch===0&&motion.right.press===0,'rest '+g.id);
  }
  ready(24,3);
  press('Space',true);advance(1,8);press('Space',false);verify();
  check(frames.length>=2&&w.prop.motion.history.length===frames.length,'catch-up');
  const batch=frames.slice(),n=sounds.length;
  m.events.push(emitted[0]);advance();
  check(sounds.length===n&&frames.length===n,'duplicate replay');
  return {variants:result,batch};
}
"""
late = """
()=>{
  const rows=[];
  for(const id of [33,23,38,18,19]){
    rexGame.start();ready(id,1);
    for(let j=0;j<16;j++){
      m.spawn();Object.assign(m.enemies.at(-1),{inside:true,type:j%3,hp:1e6,max:1e6,
        x:(j%4-1.5)*1.22,z:m.player.z-4-Math.floor(j/4)*1.48,
        rest:1e6,stage:'walk',speed:0,boss:false,crawl:false});
    }
    m.player.yaw=Math.atan(.61/4);m.player.pitch=-.067;
    m.pack={item:m.item,next:2,left:.05,slot:m.slot};
    advance(5);check(m.item.level===2&&!m.pack,'upgrade');
    advance(12,10);
    for(const hz of [30,60,120]){
      m.cool=0;m.restock(m.item);
      const start=m.shots,ammo=m.item.ammo;
      let visible=0;
      for(let j=0;j<hz;j++){
        if(j===0||Rex.profile(m.item).single&&j%(hz/10)===0)press('Space',true);
        const n=m.shots;
        draw=j===0;advance(1,hz);
        if(Rex.profile(m.item).single)press('Space',false);
        if(n!==m.shots&&w.prop.right.visible)visible++;
      }
      draw=false;press('Space',false);advance(1,hz);
      const count=m.shots-start;
      check(count>0&&visible===count&&ammo-m.item.ammo===count&&m.enemies.length===16,'shots '+[id,hz,count,visible]);
      check(m.hits>0,'contacts '+id);
      rows.push({id,hz,count,visible,ammo:ammo-m.item.ammo});
    }
    verify();
    const t=m.time;rexGame.pause();advance(5);check(t===m.time,'pause');
    rexGame.resume();advance();
    m.change(0);advance();check(m.slot===0&&!w.prop.motion.history.length,'other slot');
    m.change(1);advance(3,10);check(m.item.id===id&&!w.prop.right.visible,'return');
    rexGame.start();advance();check(!rexGame.match.shots&&!w.prop.motion.latest,'restart');
  }
  return rows;
}
"""

with game_url() as url, sync_playwright() as pw:
    browser = launch(pw, name)
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    monitor(page, errors)
    page.add_init_script(clock)
    page.goto(url)
    page.click("#start", timeout=90000)
    ev = page.evaluate
    ev(setup)
    report = ev(matrix)
    assert len(report["variants"]) == 192
    ev("document.querySelector('#mute').click()")
    # Suppress mouse lock requests during programmatic restarts.
    ev("document.querySelector('#touchOpt').click()")
    report["late"] = ev(late)
    assert not errors, errors
    page.close()

    page = browser.new_page(viewport={"width": 1366, "height": 768}, has_touch=True)
    monitor(page, errors)
    page.add_init_script(clock)
    page.goto(url)
    page.click("#start", timeout=90000)
    ev = page.evaluate
    ev(setup)
    ev("ready(33,2);draw=true")
    page.keyboard.down("w")
    page.mouse.down(button="right")
    page.mouse.down()
    ev("advance(5,30)")
    assert ev("m.focus&&m.motion>.1&&m.shots>=2")
    page.mouse.up()
    ev("window.n=m.shots;advance(4,30)")
    assert ev("m.focus&&m.shots===n")
    page.mouse.up(button="right")
    page.keyboard.up("w")
    ev("window.before=m.shots;advance(4,30)")
    assert ev("!m.focus&&m.shots===before")
    page.keyboard.press("p")
    assert ev("rexGame.state==='paused'")
    page.click("#resume")
    ev("document.querySelector('#touchOpt').click();document.querySelector('#reduce').click();w.quality=.6;w.resize()")
    report["pointers"] = []
    cdp = page.context.new_cdp_session(page) if name == "chrome" else None
    for width, height in [(390, 844), (844, 390)]:
        page.set_viewport_size(dict(width=width, height=height))
        page.wait_for_function("document.querySelector('#weather').width===innerWidth")
        ev("draw=false;ready(33,2);w.quality=.6;w.resize();w.tick=0;draw=true")
        points = {}

        def contact(action, control, ident):
            if action == "down":
                box = page.locator("#"+control).bounding_box()
                pos = dict(x=box["x"]+.5*box["width"], y=box["y"]+(.2 if control=="stick" else .5)*box["height"], id=ident)
                points[ident] = pos
            else:
                pos = points.pop(ident)
            if cdp:
                kind = {"down":"touchStart","up":"touchEnd","cancel":"touchCancel"}[action]
                # Chrome takes the identifiers to end, not the remaining touches.
                touches = [pos] if action == "up" else list(points.values())
                cdp.send("Input.dispatchTouchEvent", {"type":kind,"touchPoints":touches})
            else:
                page.dispatch_event("#"+control, "pointer"+action, dict(pointerId=ident,pointerType="touch",clientX=pos["x"],clientY=pos["y"]))

        contact("down","stick",1)
        contact("down","aim",2)
        contact("down","fire",3)
        ev("advance(4,30)")
        assert ev("m.focus&&m.shots>0&&m.motion>.1&&!w.prop.right.visible&&!w.flare.intensity&&w.camera.rotation.x===m.player.pitch")
        ev("""()=>{
          const before=w.fx.length;
          for(const id of [1,19])w.event({type:'pulse',id,x:0,y:1,z:20,explosion:id===19,radius:2},m);
          check(w.fx.length===before+4&&!w.fx.slice(before).some(q=>q.obj.isSprite),'reduced flash');
        }""")
        contact("up","aim",2)
        ev("window.n=m.shots;advance(4,30)")
        assert ev("m.focus&&m.motion>.1&&m.shots>n")
        contact("up","stick",1)
        ev("window.n=m.shots;window.z=m.player.z;advance(5,30)")
        assert ev("m.shots>n&&m.player.z===z")
        contact("cancel","fire",3)
        ev("window.n=m.shots;advance(5,30)")
        assert ev("m.shots===n")
        contact("down","fire",4)
        ev("advance(3,30);rexGame.pause();window.t=m.time;advance(3,30)")
        contact("up","fire",4)
        assert ev("m.time===t&&rexGame.state==='paused'")
        page.click("#resume")
        ev("window.n=m.shots;advance(4,30);verify()")
        assert ev("!m.focus&&m.shots===n&&m.time>t")
        report["pointers"].append([width,height,ev("m.shots"),"touch" if cdp else "pointer"])
    assert not errors, errors
    report.update(browser=name, version=browser.version, errors=errors)
    if os.getenv("REX_OUT"):
        out = Path(os.environ["REX_OUT"])
        out.mkdir(exist_ok=True, parents=True)
        (out/"shots.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf8")
    print(name, len(report["variants"]), report["batch"], report["late"], report["pointers"])
    browser.close()
