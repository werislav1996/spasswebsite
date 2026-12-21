"""WebGL check of screen-space origins, fixed world paths and simulated flights."""
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright
from rex_browser import game_url, launch, monitor

CLOCK = """
const native=requestAnimationFrame.bind(window);
window.requestAnimationFrame=fn=>fn.name==='frame'?(window.rexFrame=fn,1):native(fn);
let seed=1932;
Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
localStorage.setItem('rex-1957.v1',JSON.stringify({mute:true,reduce:false,touchOpt:false}));
"""

SETUP = """
()=>{
  const {world:w,match:m}=rexGame,opts={reduce:false},p=m.player;
  const check=(ok,text)=>{if(!ok)throw Error(text)};
  const V=v=>new THREE.Vector3().copy(v);
  const render=dt=>{m.time+=dt;w.update(m,dt,m.time,opts)};
  const ready=(id,low=false,reduced=false)=>{
    Object.assign(m,{time:m.time+2,random:()=>0,countdown:99,safe:99,focus:false,aim:0,stride:0,inspection:null,running:false,reload:0});
    Object.assign(p,{x:0,z:24.5,pitch:0,yaw:0});
    m.enemies=[];m.burgers=[];m.projectiles=[];m.ghosts=[];m.events=[];
    m.give(id);m.cool=0;m.open.add(4);m.power=true;
    opts.reduce=reduced;w.quality=low?.58:.94;w.tick=0;
    render(.4);render(.8);render(.1);
  };
  const fire=()=>{
    const tip=w.prop.right.getWorldPosition(new THREE.Vector3()).project(w.handCam);
    m.fire();
    const shot=m.events.find(e=>e.type==='shot');
    check(shot,'no discharge');
    const projected=V(shot.muzzle).project(w.camera);
    const error=Math.hypot((tip.x-projected.x)*innerWidth/2,(tip.y-projected.y)*innerHeight/2);
    check(error<.001,'projection '+[shot.id,error]);
    for(const e of m.events.splice(0))w.event(e,m);
    render(0);return {shot,error};
  };
  const sample=()=>{
    const obj=m.burgers.length?w.scene.getObjectByName('burger-flight'):w.corn[0];
    const q=m.burgers[0]||m.projectiles[0];
    check(obj?.visible&&q&&obj.position.distanceTo(q)<1e-8,'world/simulation mismatch');
    return obj.position.toArray();
  };
  const flight=(id,dt)=>{
    if(id===1)m.tickCorn(dt);else m.tickMagic(dt);
    render(dt);return sample();
  };
  Object.assign(window,{ready,render,fire,check,sample,flight,m,w,V});
}
"""

SCAN = """
()=>{
  let error=0,tracers=0,fans=0;
  const paths=[];
  for(const g of Rex.gear){
    ready(g.id);
    const result=fire(),e=result.shot;
    error=Math.max(error,result.error);
    const q=w.fx.find(f=>f.tracer&&f.serial===e.serial);
    if(!g.classic){
      check(!q,'classic streak on cinema prop '+e.id);
      if(g.id===1||g.id===16)check(V(e.muzzle).distanceTo(new THREE.Vector3(...sample()))<1e-8,'flight origin');
      continue;
    }
    if(g.pellets>1){
      const paths=w.fan.paths;
      check(paths.length===5&&w.fan.trails.count===5,'pellet budget '+e.id);
      for(const path of paths){
        check(path.start.distanceTo(e.muzzle)<1e-8,'pellet origin');
        check(e.ends.some(p=>path.end.distanceTo(p)<1e-8),'invented pellet');
      }
      render(.041);check(!w.fan.paths.length&&!w.fan.trails.visible,'pellet expiry');
      fans++;continue;
    }
    check(q&&q.obj.isLine&&q.duration>=.025&&q.duration<=.040,'tracer budget '+g.id);
    check(q.start.distanceTo(e.muzzle)<1e-8&&q.end.distanceTo(e.ends[0])<1e-8,'path '+g.id);
    const start=q.start.clone(),end=q.end.clone(),pos=q.obj.position.clone(),alpha=q.obj.material.opacity;
    const ratio=q.obj.scale.z/start.distanceTo(end);
    check(ratio>=.10&&ratio<=.15,'streak length');
    const screen=v=>v.clone().project(w.camera).setZ(0);
    const a=screen(q.obj.localToWorld(new THREE.Vector3(0,0,-.5)));
    const b=screen(q.obj.localToWorld(new THREE.Vector3(0,0,.5)));
    check(a.distanceTo(b)<=screen(start).distanceTo(screen(end))*.205+1e-6,'long streak in perspective');
    if(g.id===18){
      // Verify actual light on the composited 3D frame, including the hand layer.
      const gl=w.renderer.getContext(),width=gl.drawingBufferWidth,height=gl.drawingBufferHeight;
      const pixels=()=>{
        w.renderer.render(w.scene,w.camera);w.renderer.autoClear=false;
        w.renderer.clearDepth();w.renderer.render(w.hands,w.handCam);w.renderer.autoClear=true;
        const out=new Uint8Array(width*height*4);
        gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,out);
        return out;
      };
      const full=pixels();q.obj.visible=false;
      const empty=pixels();q.obj.visible=true;
      let n=0;
      for(let i=0;i<full.length;i+=4)if(Math.abs(full[i]-empty[i])>6)n++;
      check(n>0&&n<80,'streak visibility '+n);
    }
    m.player.yaw=1.4;render(q.duration*.48);
    check(q.start.equals(start)&&q.end.equals(end),'streak follows camera');
    check(q.obj.position.distanceTo(end)<pos.distanceTo(end)&&q.obj.material.opacity<alpha,'motion/fade');
    check(q.obj.position.clone().sub(start).cross(end.clone().sub(start)).length()<1e-6,'off ray');
    paths.push([g.id,q.duration,ratio,alpha]);
    render(.041);check(!w.fx.includes(q)&&w.tracers.includes(q),'streak retirement');
    tracers++;
  }
  ready(19,true);fire();
  check(w.fan.paths.length===3,'mobile pellet budget');
  ready(18,false,true);fire();check(!w.fx.some(q=>q.tracer),'reduced motion');
  for(const d of [.5,1,3,5,10,20]){
    ready(18);m.spawn();
    Object.assign(m.enemies[0],{x:0,z:m.player.z-d,type:0,hp:1000,inside:true,stage:'walk'});
    const {shot}=fire(),q=w.fx.find(f=>f.tracer&&f.serial===shot.serial);
    check(!!q===(d>=3),'near cut-off '+d);
    check(shot.contacts.length===1&&V(shot.contacts[0]).distanceTo(shot.ends[0])<1e-8,'contact '+d);
  }
  // A presentation pose can put the barrel outside the target camera.
  // The trace must use the newly prepared muzzle, before recoil starts.
  const transitions=[];
  for(const id of [1,16,18,23,44])for(const mode of ['sprint','inspection']){
    ready(id);
    if(mode==='inspection')m.inspection={item:m.item,start:m.time-.6,shots:m.shots};
    else m.running=true;
    render(.3);
    check(w.prop.needsReady,'presentation '+[id,mode]);
    m.fire();
    const shot=m.events.find(e=>e.type==='shot');
    check(shot&&!m.inspection&&!w.prop.needsReady,'prepare '+[id,mode]);
    const bore=w.prop.right.getWorldPosition(new THREE.Vector3()).project(w.handCam);
    const actual=V(shot.muzzle).project(w.camera);
    const px=Math.hypot((bore.x-actual.x)*innerWidth/2,(bore.y-actual.y)*innerHeight/2);
    check(px<.001,'resampled barrel '+[id,mode,px]);
    transitions.push({id,mode,px});
  }
  const extracted=[];
  for(const g of Rex.gear.filter(g=>g.cycle)){
    ready(g.id);m.item.ammo=1;
    const {shot}=fire();
    const cases=()=>w.fx.filter(q=>q.casing&&q.serial===shot.serial);
    const rack=m.loadPlan.beats.find(b=>b.action==='rack');
    check(!cases().length&&rack,'premature extraction '+g.id);
    while(m.time<rack.at+.04){
      m.tick(1/60);
      for(const e of m.events.splice(0))w.event(e,m);
      w.update(m,1/60,m.time,{reduce:false});
      check(cases().length===Number(m.time+1e-9>=rack.at),'extraction '+g.id);
    }
    check(Math.abs(cases()[0].at-rack.at)<1e-8,'rack clock '+g.id);
    extracted.push(g.id);
  }
  return {error,tracers,fans,paths,transitions,extracted};
}
"""

if __name__ == "__main__":
    errors = []
    name = os.getenv("REX_BROWSER", "chrome")
    with game_url() as url, sync_playwright() as pw, TemporaryDirectory() as tmp:
        out = Path(os.getenv("REX_OUT", tmp))
        out.mkdir(exist_ok=True, parents=True)
        browser = launch(pw, name)
        page = browser.new_page(viewport={"width": 844, "height": 390})
        monitor(page, errors)
        page.add_init_script(CLOCK)
        page.goto(url)
        page.click("#start")
        page.evaluate(SETUP)
        report = page.evaluate(SCAN)
        assert report["tracers"] + report["fans"] == 30, report
        for width, height in [(844, 390), (390, 844)]:
            page.set_viewport_size({"width": width, "height": height})
            page.evaluate("w.resize()")
            for weapon in (18, 19, 1, 16):
                page.evaluate("id=>{ready(id);fire()}", weapon)
                key = f"{weapon}-{width}"
                if weapon in (1, 16):
                    report[key] = [page.evaluate("sample()")]
                    for _ in range(8):
                        report[key].append(page.evaluate("id=>flight(id,.03)", weapon))
                page.screenshot(path=out / (key + ".jpg"), type="jpeg", quality=94)
        assert not errors, errors
        report.update(browser=name, version=browser.version)
        (out / "projectiles.json").write_text(json.dumps(report, indent=2))
        print(json.dumps(report))
        browser.close()
