"""Modellprüfung mit lokalem Chrome und Python-Playwright. Optionale Bildausgabe als erstes Argument."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if OUT:
    OUT.mkdir(exist_ok=True, parents=True)

SETUP = """
() => {
  const T=THREE, renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  renderer.setSize(1024,576)
  document.body.style='margin:0;background:#10181c'
  document.body.append(renderer.domElement)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,16/9,.02,100)
  scene.background=new T.Color(0x64747b)
  const floor=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshLambertMaterial({color:0x4e5a5f}))
  floor.rotation.x=-Math.PI/2;scene.add(floor)
  scene.add(new T.HemisphereLight(0xdce5f1,0x938675,1.6))
  const rim=new T.DirectionalLight(0xffdbb9,2.24)
  rim.position.set(-2,3,4);scene.add(rim)
  const back=new T.DirectionalLight(0xaaccff,2.3)
  back.position.set(2,1,-2);scene.add(back)
  // Die globale Sprite-Geometrie gehört Three.js und wird u.a. für Rauch,
  // im eigentlichen Spiel auch für den Hof der Strassenlampen, geteilt.
  const shared=new T.Sprite(new T.SpriteMaterial({opacity:0,transparent:true}))
  camera.position.set(0,1,3);camera.lookAt(0,0,0)
  scene.add(shared);renderer.render(scene,camera)
  window.baseline={...renderer.info.memory}
  const models=L4.models(scene,camera),x=()=>{
    const g=L4.game({seed:243,level:0})
    return {...g.state,enemies:[],items:[],events:[],projectiles:[]}
  }
  let state=x(), weaponScene=null, sequence=0
  const render=renderer.render.bind(renderer)
  renderer.render=(s,c)=>{ if(s!==scene)weaponScene=s; return render(s,c) }
  window.draw=(kind,arg,frame=0,options={})=>{
    state.time=1+frame
    const p=state.heroes[0]
    let who=0
    camera.position.set(0,1.52,3.15);camera.lookAt(0,1.13,0)
    if(kind==='gun'){
      p.weapon=arg;p.reload=frame;p.yaw=0;p.pitch=0;p.progress=0
      Object.assign(p,{shots:0,flash:0},options)
      state.heroes=[p];state.enemies=[];state.items=[]
      state.events=options.flash?[{kind:'shot',who:0,id:++sequence,time:state.time,weapon:arg}]:[]
    }else if(kind==='cast'){
      who=-1
      state=x()
      state.heroes.forEach((a,i)=>Object.assign(a,{x:(i-1.5)*1.12,y:0,z:0,yaw:Math.PI+arg,weapon:['m16','pump','uzi','auto'][i]}))
      camera.position.set(0,1.24,3.1)
      camera.lookAt(0,.96,0)
    }else if(kind==='horde'){
      who=-1;state.heroes=[]
      state.enemies=arg.map((k,i)=>({id:i+4,kind:typeof k==='string'?k:'common',variant:typeof k==='string'?0:k,
        x:(i-(arg.length-1)*.5)*1.06,z:0,y:0,yaw:Math.PI,hp:100,speed:0,rage:frame,action:'idle',...options}))
      camera.position.set(0,1.38,3.71);camera.lookAt(0,1.14,0)
    }else if(kind==='play'){
      const g=L4.game({seed:29,level:arg})
      g.step(1/30,{0:{forward:1,yaw:0,pitch:0}})
      state=g.state;const a=state.heroes[0];camera.position.set(a.x,a.y+a.eye,a.z);camera.lookAt(a.x,a.y+a.eye,a.z-1)
    }
    if(options.flash)models.update(state,who,.001)
    else if(options.afterShot){
      state.time+=options.afterShot
      models.update(state,who,options.afterShot)
    }else for(let t=0;t<5;t++)models.update(state,who,.06)
    renderer.render(scene,camera);models.render(renderer)
    const invalid=[], figures=[], active=[], photos=[]
    scene.traverse(o=>{
      if(o.name.startsWith('Figur '))figures.push(o.name.slice(6))
      if(o.material?.emissiveMap?.image?.width)photos.push(o.material.emissiveMap.image.width)
      if(!o.matrixWorld.elements.every(Number.isFinite))invalid.push(o.name+' matrix')
      if(o.geometry&&!Number.isFinite(o.geometry.boundingSphere?.radius??0))invalid.push(o.name+' geometry')
    })
    if(kind==='gun')weaponScene.traverseVisible(o=>{
      if(o.name)active.push(o.name)
      if(!o.matrixWorld.elements.every(Number.isFinite))invalid.push(o.name+' gun transform')
    })
    return {invalid,figures,active,photos,gl:renderer.getContext().getError()}
  }
  window.release=()=>{
    models.dispose();renderer.render(scene,camera)
    return {...renderer.info.memory}
  }
}
"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 1024, "height": 576})
    errors = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    for path in ["assets/cast/three.min.js", *["left-4-ted/" + n + ".js" for n in
                ("portraits", "world", "nav", "sim", "models-geometry", "models-actors", "models-arms", "models")]]:
        page.add_script_tag(path=ROOT / path)
    page.evaluate(SETUP)

    def frame(name, *args):
        result = page.evaluate("a => window.draw(...a)", list(args))
        assert not errors and not result["invalid"] and result["gl"] == 0, (name, errors, result)
        if OUT:
            page.screenshot(path=OUT / (name + ".png"))
        return result

    frame("cast-first", "cast", 0)
    page.wait_for_timeout(240)
    faces = frame("cast", "cast", 0)
    assert sorted(faces["photos"]) == [346, 475, 524, 1200], faces
    assert faces["figures"] == ["hero0", "hero1", "hero2", "hero3"], faces
    frame("profile", "cast", 1.21)
    frame("rear", "cast", 3.14)
    for start in range(0, 16, 4):
        indexes = list(range(start, start+4))
        group = frame("group" + str(start), "horde", indexes)
        assert group["figures"] == ["common" + str(index) for index in indexes], group
    special = ["springer", "faenger", "blaeh", "koloss", "trauernde"]
    assert frame("special", "horde", special)["figures"] == special
    frame("climb", "horde", [1, 2, 3], 0, {"climb": .5, "action": "climb", "y": .4})
    frame("special-attack", "horde", special, 1, {"speed": 3, "attack": .22})
    frame("fall", "horde", [0, 1, 2, 3], 0, {"dead": True, "death": 1.93})
    frame("restore", "cast", 0)
    for k in ["pistol", "dual", "uzi", "pump", "m16", "auto", "mini", "turret", "molotov", "pipe", "kit", "pills"]:
        model = "pistol" if k == "dual" else k
        drawing = frame(k, "gun", k)
        assert drawing["active"].count("fp:" + model) == (2 if k == "dual" else 1), drawing
        if k in ["pistol", "dual", "uzi", "pump", "m16", "auto", "mini"]:
            reload = frame(k + "-reload", "gun", k, .26 if k == "dual" else .52)
            part = "fp:round" if k in ["pump", "auto"] else "fp:mag:" + model
            assert part in reload["active"], reload
            frame(k + "-closed", "gun", k, .96)
        if k in ["pistol", "dual", "uzi", "pump", "m16", "auto", "mini", "turret"]:
            shot = frame(k + "-shot", "gun", k, 0, {"shots": 1, "flash": .085})
            assert "flash" in shot["active"] and not any(s.startswith("case") for s in shot["active"]), shot
            if k == "pump":
                rear = frame("pump-early", "gun", k, 0, {"shots": 1, "afterShot": .18})
                assert not any(s.startswith("case") for s in rear["active"]), rear
            ejected = frame(k + "-case", "gun", k, 0, {"shots": 1, "afterShot": .09})
            assert "flash" not in ejected["active"]
            assert sum(s.startswith("case") for s in ejected["active"]) == 1, ejected
    frame("fire", "play", 0)
    frame("play", "play", 3)
    results = page.evaluate("window.release()")
    assert not errors, errors
    assert results == page.evaluate('window.baseline'), results
    print("3D-Modelle, alle Ansichten, Varianten und Nachladen ohne WebGL-Fehler. Verbleibender Speicher", results)
    browser.close()
