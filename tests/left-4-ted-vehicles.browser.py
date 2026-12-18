"""Anfahrt, Einstieg und Abfahrt in Chrome. Erster Parameter ist der optionale Bildordner."""
import json
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if OUT:
    OUT.mkdir(parents=True, exist_ok=True)

SETUP = r"""() => {
  const T=THREE,renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,16/9,.052,270);
  document.body.style='margin:0';
  document.body.appendChild(renderer.domElement);
  const fixed=new T.Sprite(new T.SpriteMaterial({transparent:true,opacity:0}));
  fixed.position.z=-1;
  scene.add(fixed);
  renderer.render(scene,camera);
  const counts=()=>({...renderer.info.memory});
  const baseline=counts();
  scene.remove(fixed);
  let m,world,opts,body,kind;
  const check=(ok,msg)=>{if(!ok)throw Error(kind+' / '+msg)};
  window.mount=level=>{
    m=L4.map(level);
    opts={quality:'high',motion:true};
    world=L4.world(scene,m,opts);
    kind=m.rescue.kind;
    body=scene.getObjectByName('Rettung/'+kind);
    check(body,'Fahrzeug fehlt');
  };
  window.removeWorld=()=>{
    world.dispose();renderer.render(scene,camera);
    const end=counts();
    check(!scene.children.length,'Licht oder Objekt zurückgelassen');
    check(end.geometries===baseline.geometries&&end.textures===baseline.textures,
      'Restbestand '+JSON.stringify({baseline,end}));
    return end;
  };
  const state=(phase,t)=>({time:phase==='depart'?60+t:phase==='boarding'?59:56+t,
    stage:phase==='approach'?1:2,open:{},
    rescue:{kind,phase,arrivalAt:56,phaseAt:phase==='depart'?60:phase==='boarding'?56:35}});
  window.draw=([phase,t,w,h,motion])=>{
    const s=state(phase,t),pose=L4.rescuePose(m,s,motion);
    opts.motion=motion;
    opts.quality=motion?'high':'low';
    renderer.setSize(w,h);
    camera.aspect=w/h;
    camera.fov=camera.aspect<1?82:58;
    camera.updateProjectionMatrix();
    if(phase==='depart')world.departureCamera(camera,s);
    else{
      const x=m.exit.x+(kind==='train'?4.1:kind==='heli'?4.8:2.2),z=m.exit.z+5;
      camera.position.set(x,m.floor(x,z)+1.63,z);
      camera.lookAt(pose.x,pose.y+1.91,pose.z);camera.updateMatrixWorld();
    }
    world.update(s,camera,1/60);
    renderer.render(scene,camera);
    check(body.visible===pose.visible,'falsche Phase');
    const model=[];
    body.traverse(o=>{if(o.isGroup)model.push(...o.matrixWorld.elements)});
    const dust=scene.getObjectByName('Rettung/Wirbel');
    check(dust.visible===pose.visible,'Wirbelzustand');
    if(pose.visible){
      const right=body.getObjectByName('Rettung/Tür1'),left=body.getObjectByName('Rettung/Tür-1');
      check(right&&left&&Math.abs(right.position.x+left.position.x)<1e-6,'Türhälften');
      check((right.position.x>.90)===(pose.door>.94)||pose.door>0&&pose.door<1,'Türstellung');
      check(camera.position.distanceTo(body.position)>5,'Kamera im Fahrzeug');
      if(kind==='gondola'){
        const truck=scene.getObjectByName('Rettung/Laufwerk');
        check(Math.abs(truck.position.y-pose.y-5.88)<.0001,'Laufwerk am Seil');
      }
    }
    return {pose,model,draws:renderer.info.render.calls};
  };
  // Auch die Zwischenbilder auf Portraitgeräten mit schmalem Sichtfeld
  // müssen das Fahrzeug erfassen. Die ruhige Einstellung ist ein Stativbild.
  window.cameraSweep=()=>{
    let minimum=Infinity,maxShift=0;
    for(const aspect of [16/9,9/19.5,4/3])for(const motion of [true,false]){
      camera.aspect=aspect;
      camera.fov=aspect<1?82:58;
      camera.updateProjectionMatrix();opts.motion=motion;
      let last;
      for(let i=0;i<=300;i++){
        const s=state('depart',i/60),p=L4.rescuePose(m,s,motion);
        world.departureCamera(camera,s);
        const focus=new T.Vector3(p.x,p.y+2,p.z);
        const distance=camera.position.distanceTo(focus);
        minimum=Math.min(minimum,distance);
        check(distance>6.5,'zu nah bei '+i);
        focus.project(camera);
        check(Math.abs(focus.x)<.85&&Math.abs(focus.y)<.85&&Math.abs(focus.z)<1,
          'Fokus ausserhalb '+JSON.stringify({motion,aspect,i,focus}));
        if(last){
          const step=last.position.distanceTo(camera.position);
          maxShift=Math.max(maxShift,step);
          check(step<.3&&last.quaternion.angleTo(camera.quaternion)<.06,'Kamerasprung');
          if(!motion)check(step<1e-8&&last.quaternion.angleTo(camera.quaternion)<1e-6,'Stativ bewegt');
        }
        last={position:camera.position.clone(),quaternion:camera.quaternion.clone()};
      }
    }
    return {minimum,maxShift};
  };
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", headless=True, args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 960, "height": 540})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.set_content("<body></body>")
    page.add_script_tag(path=str(ROOT / "assets/cast/three.min.js"))
    for script in ["world", "world-art", "world-details", "world-crossings", "world-surfaces",
                   "world-vehicles", "world-render"]:
        page.add_script_tag(path=str(ROOT / "left-4-ted" / (script + ".js")))
    page.evaluate(SETUP)
    report = []
    for level in [3, 7, 11]:
        page.evaluate("mount", level)
        row = {"level": level, "camera": page.evaluate("cameraSweep()"), "frames": []}
        def frame(name, phase, t, width=960, height=540, motion=True):
            page.set_viewport_size({"width": width, "height": height})
            data = page.evaluate("draw", [phase, t, width, height, motion])
            row["frames"].append({"name": name, "pose": data["pose"], "draws": data["draws"]})
            if OUT and name:
                page.screenshot(path=str(OUT / f"{level}-{name}.jpg"), quality=94)
            return data["model"]

        frame(None, "approach", -10)
        model = frame("Anfahrt", "approach", -4.4)
        frame("Stillstand", "approach", -.85)
        frame("Tueroeffnung", "approach", -.43)
        frame("Einstieg", "boarding", 0)
        for t in [0, .5, 1, 2.5, 4, 5]:
            frame(f"Abfahrt-{t}", "depart", t)
            frame(f"Hochformat-{t}", "depart", t, 396, 858)
        frame("Reduziert-0", "depart", 0, motion=False)
        frame("Reduziert-5", "depart", 5, motion=False)
        row["firstCleanup"] = page.evaluate("removeWorld()")
        page.evaluate("mount", level)
        # Neues Weltobjekt, kein Ablauf der vorherigen Bilder.
        rejoined = frame("Koop-Rueckkehr", "approach", -4.4)
        assert model == rejoined, f"Veränderte Modellstellung bei Wiederverbindung in {level}"
        row["secondCleanup"] = page.evaluate("removeWorld()")
        report.append(row)
        print(level, row["camera"], row["secondCleanup"])
    assert not errors, errors
    if OUT:
        (OUT / "Fahrzeugpruefung.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    browser.close()
