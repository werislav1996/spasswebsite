"""Measure mesh projections on the live cameras, then compare WebGL pixels."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from rex_browser import game_url, launch, monitor, REPORTS

out = Path(os.environ.get("REX_OUT", REPORTS))
out.mkdir(exist_ok=True, parents=True)
sizes = [(390,844),(844,390),(360,800),(800,360),(568,320),(768,1024),(1366,768),(1920,1080)]
engine = os.getenv("REX_BROWSER","chrome")
errors = []
measure = """
([width,height,reduce])=>{
  const {world:w,match:m}=rexGame,cam=w.handCam,T=THREE;
  cam.aspect=width/height;
  const fail=msg=>{throw Error([width,height,mode,i,msg].join(' '))};
  let mode,i,roll=0,angle=0,gap=0,step=0,magRight=0,lowest=0,edge=0,samples=0;
  const p=new T.Vector3(),other=new T.Vector3(),bounds=new T.Box3();
  function project(o,mesh=false){
    bounds.makeEmpty();
    if(mesh){
      if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
      const {min,max}=o.geometry.boundingBox;
      for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z])
        bounds.expandByPoint(p.set(x,y,z).applyMatrix4(o.matrixWorld).project(cam));
    }else bounds.expandByPoint(o.getWorldPosition(p).project(cam));
    if(!Number.isFinite(bounds.max.x)||bounds.max.z>=1||bounds.min.z<=-1)fail(o.name+' clip plane');
    return bounds;
  }
  const pose=(dt,pending=[])=>w.prop(m,m.time,pending,cam.aspect,dt,{reduce}).parent;
  for(mode of ['empty','tactical','auto','aim','sprint','moving','fizz','switch']){
    m.perks.clear();m.give(23);m.change();m.give(18);m.item.level=mode==='fizz'?3:0;
    if(mode==='fizz')m.perks.add(4);
    m.restock(m.item);m.cool=0;m.focus=mode==='aim';m.events.length=0;
    for(let k=0;k<70;k++){
      m.tick(.016,mode==='sprint'?{forward:1,run:true}:{});
      pose(.016);
    }
    m.focus=false;
    const a=m.item;
    a.ammo=mode==='tactical'?5:mode==='auto'?1:0;
    const reserve=a.reserve,needed=a.cap-(mode==='tactical'?5:0);
    if(mode==='auto')m.fire();else m.fill();
    if(!m.reload||m.reloadEmpty!==(mode!=='tactical'))fail('load');
    const dt=m.reloadDuration/80;
    const batch=m.events.filter(e=>e.type==='shot').map(shot=>({shot,match:m}));
    const root=pose(.00001,batch),rig=cam.getObjectByName('weapon rig');
    const grip=cam.getObjectByName('trigger hand'),left=cam.getObjectByName('support hand');
    const mag=root.getObjectByName('magazine'),spent=root.getObjectByName('spent magazine');
    const slide=root.getObjectByName('action'),well=root.getObjectByName('magazine well');
    const receiver=root.getObjectByName('receiver');
    const rightHome=grip.position.clone(),prev=new Map();
    for(i=0;i<=80;i++){
      if(i){m.tick(dt,mode==='moving'?{side:.4}:{});pose(dt)}
      const f=(1-m.reload/m.reloadDuration)**Rex.gear[18].reloadPhase;
      cam.updateMatrixWorld(true);
      samples++;
      roll=Math.max(roll,Math.abs(rig.rotation.z)*180/Math.PI);
      gap=Math.max(gap,grip.position.distanceTo(rightHome));
      const wrist=grip.getObjectByName('wrist cuff');
      angle=Math.max(angle,Math.acos(wrist.position.clone().normalize().z)*180/Math.PI);
      if(Math.abs(wrist.position.length()-.104)>1e-6||Math.abs(left.getObjectByName('wrist cuff').position.length()-.104)>1e-6)fail('cuff');
      if(left.position.distanceTo(grip.position)<.065)fail('palm collision');
      if(f>.1&&f<.79&&Math.abs(slide.parent.position.z-(mode==='tactical'?0:.045))>1e-5)fail('slide lock');
      if(f>.92&&slide.parent.position.z>1e-5)fail('slide open');
      for(const obj of [receiver,well,slide,grip,left,grip.getObjectByName('index finger'),grip.getObjectByName('thumb')]){
        const b=project(obj,!!obj.geometry);
        edge=Math.max(edge,b.max.x);
        if(b.max.x>1||b.min.x< -1&&obj!==left)fail(obj.name+' width '+JSON.stringify(b));
        if(obj!==left&&(b.min.y< -1||b.max.y>1))fail(obj.name+' height '+JSON.stringify(b));
        const c=b.getCenter(new T.Vector3());
        if(prev.has(obj))step=Math.max(step,c.distanceTo(prev.get(obj)));
        prev.set(obj,c);
      }
      if(f>.48&&f<=Rex.loadMarks.seat){
        if(!mag.parent.visible||spent.visible)fail('exchange');
        const b=project(mag,true);
        magRight=Math.max(magRight,(1+b.max.x)/2);
        lowest=Math.max(lowest,(1-b.min.y)/2);
        if(Math.max(b.max.x,b.max.y,-b.min.x,-b.min.y)>1)fail('fresh magazine '+JSON.stringify(b));
        p.copy(left.position).sub(mag.parent.position).applyQuaternion(mag.parent.quaternion.clone().invert());
        if(p.distanceTo(other.set(-.046,-.024,.008))>1e-6)fail('magazine contact');
      }
      if(f<.22&&!spent.visible)fail('early drop');
      if(mode==='switch'&&i===44){
        m.change();pose(dt);
        if(m.item.id!==23||m.reload||a.ammo||a.reserve!==reserve)fail('switch credited');
        break;
      }
    }
    if(mode!=='switch'){
      m.tick(.001);
      if(a.ammo!==a.cap||a.reserve!==reserve-needed)fail('accounting');
    }
  }
  if(roll>25||roll<15||gap>1e-6||angle>78||step>.56)fail(JSON.stringify({roll,angle,gap,step}));
  return {width,height,reduce,samples,roll,angle,gap,step,magRight,lowest,edge};
}
"""
pixels = """
()=>{
  const {world:w,match:m}=rexGame, r=w.renderer;
  m.give(18);m.tick(.3);m.item.ammo=0;m.fill();
  for(let i=0;i<15;i++)w.prop(m,m.time+=.1,[],w.camera.aspect,.1,{reduce:true});
  m.reload=m.reloadDuration*(1-.5**(1/Rex.gear[18].reloadPhase));
  const mag=w.prop(m,m.time,[],w.camera.aspect,.01,{reduce:true}).parent.getObjectByName('magazine').parent;
  const gl=r.getContext(),width=gl.drawingBufferWidth,height=gl.drawingBufferHeight;
  const sample=visible=>{
    mag.visible=visible;r.clear();r.render(w.hands,w.handCam);
    const data=new Uint8Array(width*height*4);
    gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,data);return data;
  };
  const a=sample(true),b=sample(false),c=sample(true);
  let changed=0,unstable=0;
  for(let j=0;j<a.length;j+=4){
    if(Math.abs(a[j]-b[j])+Math.abs(a[j+1]-b[j+1])+Math.abs(a[j+2]-b[j+2])>24)changed++;
    if(Math.abs(a[j]-c[j])+Math.abs(a[j+1]-c[j+1])+Math.abs(a[j+2]-c[j+2])>24)unstable++;
  }
  if(changed<width*height*.00025||unstable>changed*.005||gl.isContextLost())throw Error('image '+[changed,unstable]);
  return {width,height,changed,unstable};
}
"""
with game_url() as url, sync_playwright() as pw:
    browser = launch(pw,engine)
    page = browser.new_page()
    monitor(page,errors)
    page.add_init_script("""
      const native=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=f=>f.name==='frame'?1:native(f);
      localStorage.setItem('rex-1957.v1',JSON.stringify({mute:true,touchOpt:false}));
    """)
    page.goto(url)
    page.click("#start",timeout=90000)
    page.evaluate("Object.assign(rexGame.match,{countdown:1e6,regen:1e6,time:10});void 0")
    results,images=[],[]
    for width,height in sizes:
        page.set_viewport_size({"width":width,"height":height})
        page.evaluate("rexGame.world.resize()")
        for reduced in [False,True]:
            results.append(page.evaluate(measure,[width,height,reduced]))
        images.append(page.evaluate(pixels))
        print(results[-1],images[-1],flush=True)
    assert not errors, errors
    (out/"colt.json").write_text(json.dumps(dict(browser=browser.version,poses=results,images=images),indent=2))
    browser.close()
