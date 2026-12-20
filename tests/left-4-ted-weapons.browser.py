"""Feste Schusswand, echte Eingaben und WebGL-Kamera. Start mit Python, Chrome und Playwright.

Die Messung benutzt die Stahlwand am Start des Sonnenhofs. Deren identische
Kollisionsfläche wird für diese Prüfung einzeln dargestellt. Alle Einschläge
stammen aus der Simulation. Das MG wird für den Vergleich an die Wand versetzt.
"""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
TARGET = sys.argv[1] if len(sys.argv) > 1 else os.getenv("L4_SHOTS")
OUT = Path(TARGET) if TARGET else None
if OUT:
    OUT.mkdir(parents=True, exist_ok=True)

FIXTURE = r"""() => {
  const L=L4,T=THREE
  const require=(ok,text)=>{if(!ok)throw Error(text)}
  const options={quality:'low',motion:true}
  let weaponScene,worldScene,wallZ,received=[]
  const view=L.display(options), r=view.renderer
  const render=r.render.bind(r)
  r.render=(scene,camera)=>{
    if(camera!==view.camera)weaponScene=scene
    return render(scene,camera)
  }
  // Keine Kulissen verdecken die Einschlagstellen in der Vergleichsaufnahme.
  L.world=(scene,map)=>{
    const wall=map.blocks.find(b=>b.mat==='metal'&&b.z===4&&b.w>=16)
    require(wall,'Stahlwand am Start fehlt')
    wallZ=wall.z-wall.d/2
    const mesh=new T.Mesh(new T.BoxGeometry(wall.w,wall.h,wall.d),new T.MeshBasicMaterial({color:0x3c5159}))
    mesh.position.set(wall.x,wall.y+wall.h/2,wall.z);scene.add(mesh)
    scene.background=new T.Color(0x162634)
    worldScene=scene
    return {update(){},dispose(){mesh.geometry.dispose();mesh.material.dispose()}}
  }
  function setup(weapon,flags={},hz=60){
    const g=L.game({level:0,seed:832713,humans:[0,1,2,3],carry:[{primary:weapon,dual:weapon==='dual'}]})
    const s=g.state,p=s.heroes[0],dt=1/hz,base={yaw:Math.PI,pitch:-.048,crouch:!!flags.crouch}
    if(weapon==='turret')s.items.push({kind:'turret',id:99001,x:p.x,y:p.y,z:p.z+.68,yaw:Math.PI})
    const advance=(i={})=>g.step(dt,{0:{...base,...i}})
    advance({slot:weapon==='pistol'||weapon==='dual'?2:1,use:weapon==='turret',zoom:flags.zoom})
    for(let n=0;n<Math.ceil(hz*.25);n++)advance()
    require(p.weapon===weapon,weapon+' Ausrüstung fehlt')
    if(flags.zoom)require(p.zoom,'Zoom fehlt')
    if(!worldScene)view.load(g.map,s)
    view.skipEvents(s)
    const paint=(snapshot=s,delta=dt,look=base)=>{
      weaponScene=null
      // Simulation und die Kamera bleiben echt, fremde Figuren und Bodengut
      // gehören nicht zum Zielversuch. Die Ereignisse bleiben unverändert.
      received=view.draw({...snapshot,heroes:[snapshot.heroes[0]],enemies:[],items:[],projectiles:[]},0,delta,look,true)
      const camera=view.camera,dir=new T.Vector3(0,0,.5).unproject(camera).sub(camera.position).normalize()
      const face=camera.position.clone().addScaledVector(dir,(wallZ-camera.position.z)/dir.z)
      return {position:camera.position.toArray(),dir:dir.toArray(),center:face.toArray(),fov:camera.fov}
    }
    return {g,s,p,base,advance,paint,dt}
  }
  window.measure=(weapon,mode,flags,hz,motion)=>{
    options.motion=motion
    const {s,p,base,advance,paint,dt}=setup(weapon,flags,hz)
    const w=L.weapons[weapon]
    const rounds=mode==='Einzelschuss'?1:mode==='Salve'?3:w.automatic?11:5
    let count=0,next=0
    const recorded=[]
    for(let tick=0;count<rounds&&tick<6*hz;tick++){
      const fire=w.automatic||tick>=next
      const before={...s,heroes:[{...p}],events:[...s.events]}
      const last=s.events.at(-1)?.id||0
      advance({fire})
      if(fire&&!w.automatic)next=tick+Math.ceil(w.interval*hz)+1
      const events=s.events.filter(e=>e.id>last&&e.who===0)
      const shot=events.find(e=>e.kind==='shot')
      if(!shot)continue
      const target=events.filter(e=>e.kind==='impact')
      require(target.length===1,weapon+' '+mode+' '+count+' Einschläge '+target.length)
      // Exakt der Stand vor dem abfeuernden Simulationsschritt. Kein
      // Rückstoss des soeben erfolgten Schusses im Messwert der Zielmitte.
      const pre=paint(before)
      const aim=new T.Vector3(Math.sin(shot.aimYaw)*Math.cos(shot.aimPitch),Math.sin(shot.aimPitch),
        -Math.cos(shot.aimYaw)*Math.cos(shot.aimPitch))
      const axis=new T.Vector3().fromArray(pre.dir)
      const err=aim.distanceTo(axis)
      const impact=target[0]
      require(err<1e-8,weapon+' Kamera weicht ab '+err)
      require(Math.abs(impact.z-wallZ)<1e-7,weapon+' falsche Wand')
      const origin=new T.Vector3(p.x,p.y+p.eye,p.z)
      require(origin.distanceTo(new T.Vector3().fromArray(pre.position))<1e-8,'Falscher Augenpunkt')
      const actual=new T.Vector3(impact.x,impact.y,impact.z).sub(origin).normalize()
      const deviation=actual.angleTo(aim)
      require(deviation<=w.spread*(p.zoom?.18:p.crouch?.69:1)+1e-7,weapon+' Streuung '+deviation)
      require(pre.fov===(flags.zoom?25:70),'Sichtfeld')
      recorded.push({tick,weapon,mode,flags,hz,motion,sequence:++count,
        time:shot.time,yaw:shot.aimYaw,pitch:shot.aimPitch,axis:aim.toArray(),visible:pre,
        hit:[impact.x,impact.y,impact.z],aimError:err,deviation})
    }
    require(count===rounds,weapon+' fehlende Schüsse')
    if(rounds>=3)require(recorded[1].pitch>recorded[0].pitch,'Kein Folgeimpuls '+weapon)
    return recorded
  }
  const named=(root,name)=>{
    const nodes=[]
    root?.traverseVisible(o=>{if(o.name===name)nodes.push(o)})
    return nodes
  }
  const dump=()=> {
    const list=[]
    weaponScene?.traverseVisible(o=>{if(o.name)list.push({
      name:o.name,v:o.position.toArray(),r:o.rotation.toArray().slice(0,3),replacement:!!o.userData.replacement
    })})
    return list
  }
  window.rejoin=()=>{
    options.motion=true
    const {s,p,advance,paint}=setup('uzi')
    advance({fire:true});paint()
    require(named(weaponScene,'flash').length===1,'Erstes Feuer fehlt')
    view.skipEvents(s)
    const skipped=paint()
    require(!received.length&&!named(weaponScene,'flash').length,'Alter Schuss nach Wiedereintritt')
    require(worldScene.getObjectByName('fragments').count===0,'Alte Splitter')
    require(!worldScene.children.some(o=>o.isPointLight&&o.intensity>0),'Altes Schusslicht')
    const aim=L.aimAngles(p)
    const resumed=skipped.dir
    require(Math.abs(Math.asin(resumed[1])-aim.pitch)<1e-9,'Dauerzustand Rückstoss fehlt')
    for(let k=0;k<7;k++)advance()
    advance({fire:true});paint()
    require(received.some(e=>e.kind==='shot'&&e.who===0),'Erster frischer Schuss fehlt')
    require(named(weaponScene,'flash').length===1,'Frischer Blitz fehlt')
    paint(s,.05)
    require(!received.length&&named(weaponScene,'casefalse').length===1,'Schuss doppelt oder Hülse fehlt')
    paint(s,.05)
    require(!received.length&&named(weaponScene,'casefalse').length===1,'Hülse doppelt')
    const near={...p,z:2},far={...p,z:5}
    require(view.sight(p,near)&&!view.sight(p,far),'Verdeckung')
    return {resumed,ids:s.events.slice(-4).map(e=>e.id)}
  }
  window.limit=()=>{
    const {p,s,paint,advance}=setup('turret')
    const values=[]
    for(const sign of [-1,1]) {
      advance({yaw:Math.PI+sign*2,pitch:sign*1.2})
      const center=paint(s,1/60,{yaw:0,pitch:-.217}),[x,y,z]=center.dir
      const err=Math.atan2(Math.sin(Math.atan2(x,-z)-Math.PI),Math.cos(Math.atan2(x,-z)-Math.PI))
      require(Math.abs(err-sign*1.14)<1e-7&&Math.abs(Math.asin(y)-(sign<0?-.45:.55))<1e-7,'Schwenkgrenze')
      values.push(center)
    }
    return values
  }
  function spendTwo(p,advance,dt) {
    const start=p.mag
    for(let i=0;i<2;i++){
      advance({fire:true})
      for(let j=0;j<Math.ceil(L.weapons[p.weapon].interval/dt)+2;j++)advance()
    }
    require(p.mag===start-2,'Vorbereitung für Nachladen')
  }
  window.switchAtPump=()=>{
    const {p,advance,paint}=setup('pump')
    advance({fire:true});paint()
    for(let i=0;i<6;i++){advance();paint()}
    advance({slot:2});paint()
    for(let i=0;i<16;i++){advance();paint()}
    require(p.weapon==='pistol'&&!named(weaponScene,'casetrue').length,'Auswurf nach Wechsel')
    const actual=setup('dual')
    actual.advance({slot:1})
    for(let i=0;i<12;i++)actual.advance()
    actual.advance({fire:true});actual.paint()
    actual.advance({slot:2})
    for(let i=0;i<12;i++)actual.advance()
    actual.advance({fire:true});actual.paint()
    const active=named(weaponScene,'flash')
    require(active.length===1&&active[0].parent.parent.position.x>0,'Falsche Hand nach Hauptwaffe')
    return {switched:p.weapon,dualRounds:actual.p.side}
  }
  window.stride=()=>{
    const out=[]
    for(const motion of [true,false]){
      options.motion=motion
      const {s,p,advance,paint}=setup('m16')
      for(let i=0;i<10;i++)advance({right:1})
      const before=paint()
      require(p.speed>0&&before.position[1]===p.y+p.eye,'Augenhöhe beim Laufen')
      out.push({motion,roll:view.camera.rotation.z,dir:before.dir})
      advance({fire:true})
      const shot=s.events.find(e=>e.who===0&&e.kind==='shot')
      const ray=new T.Vector3(Math.sin(shot.aimYaw)*Math.cos(shot.aimPitch),Math.sin(shot.aimPitch),
        -Math.cos(shot.aimYaw)*Math.cos(shot.aimPitch))
      require(ray.distanceTo(new T.Vector3().fromArray(before.dir))<1e-8,'Laufbewegung ändert Achse')
    }
    require(out[1].roll===0&&Math.abs(out[0].roll)>.001,'Rollwinkel bei Bewegung')
    require(out[0].dir.every((d,i)=>Math.abs(d-out[1].dir[i])<1e-8),'Bewegungsoption ändert Achse')
    return out
  }
  // Identische Kamerazeit und Blickrichtung. Nur Zustand und Schrittgeschwindigkeit wechseln.
  window.hands=()=>{
    const {s,p,paint}=setup('uzi')
    const pose=(patch={},motion=true)=>{
      options.motion=motion
      const frame={...s,heroes:[{...p,...patch}]}
      const camera=paint(frame,.16),parts={}
      weaponScene.traverseVisible(o=>{
        if(o.name.startsWith('fp:'))parts[o.name]=o.getWorldPosition(new T.Vector3())
      })
      return {parts,roll:view.camera.rotation.z,dir:camera.dir}
    }
    const hand=f=>f.parts['fp:grasp:0:1']
    const air=pose({airborne:true,speed:4.8}),idle=pose({airborne:true})
    require(air.roll===0&&hand(air).distanceTo(hand(idle))<1e-7,'Laufwippen im Flug')
    const landed={impact:6,landedAt:s.time-.055}
    const contact=pose(landed),rest=pose()
    require([air,contact].every(f=>f.dir.every((d,i)=>Math.abs(d-rest.dir[i])<1e-8)),'Sprung ändert Zielachse')
    const offset=hand(contact).y-hand(rest).y
    require(offset<-.006&&offset>-.04,'Aufsetzen fehlt oder zu stark')
    require(hand(pose(landed,false)).equals(hand(pose({},false))),'Nachfedern bei reduzierter Bewegung')
    require(hand(pose({...landed,landedAt:s.time-.4})).equals(hand(pose())),'Dauerhafter Versatz')
    const aid={aidTarget:1,useKind:'revive',progress:.46}
    for(const weapon of ['uzi','kit','dual','pills']){
      const before=pose({weapon}),reach=pose({weapon,...aid}),pull=pose({weapon,...aid,progress:.92})
      const key='fp:'+(weapon==='dual'?'pistol':weapon)
      require(before.parts[key]&&!reach.parts[key]&&!pull.parts[key],'Ausrüstung beim Aufhelfen '+weapon)
      require(hand(pull).y>hand(reach).y+.035&&hand(pull).z>hand(reach).z+.04,'Zug fehlt '+weapon)
      require(Object.keys(reach.parts).filter(k=>/^fp:(grasp|carry)/.test(k)).length===2,'Hände fehlen '+weapon)
      const cancel=pose({weapon,useKind:'revive'})
      require(cancel.parts[key]&&hand(cancel).equals(hand(before)),'Griff nach Abbruch '+weapon)
    }
    require(pose({useKind:'task',progress:.8}).parts['fp:uzi'],'Freie Hände am Schalter')
    const dressing=pose({weapon:'kit',...aid,useKind:'heal'})
    const released=pose({weapon:'kit'})
    require(dressing.parts['fp:kit']&&dressing.parts['fp:bandage']&&!released.parts['fp:bandage']&&
      hand(dressing).distanceTo(hand(released))>.045,'Verband fehlt oder bleibt in der Hand')
    require(hand(pose(aid,false)).equals(hand(pose({...aid,progress:.92},false))),'Zug bei reduzierter Bewegung')
    require(pose({weapon:'pistol',down:true,...landed}).parts['fp:pistol'],'Pistole beim Sturz')
    return {offset,roll:air.roll}
  }
  window.interrupt=(k)=>{
    const {s,p,paint,advance,dt}=setup(k)
    // Zwei Patronen fehlen. Ein vollständiger Zyklus, danach Abbruch mitten
    // im nächsten Einschub. Der echte Schuss darf nur die erste verbrauchen.
    spendTwo(p,advance,dt)
    advance({reload:true});paint()
    const before=p.mag
    let seats=0,peak=-Infinity,minZ=Infinity,progress=0
    for(let i=0;i<128;i++) {
      const id=s.events.at(-1)?.id||0
      advance()
      const seat=s.events.find(e=>e.id>id&&e.kind==='reloadSeat'&&e.who===p.id)
      if(seat){
        seats++
        require(seat.mag===before+1&&p.mag===seat.mag,'Patronenzahl nach Einschub')
      }
      if(i%3===0||seat) {
        paint(s,3*dt)
        const round=named(weaponScene,'fp:round')[0]
        if(round){peak=Math.max(peak,round.position.z);minZ=Math.min(minZ,round.position.z)}
        if(seat)require(!round,'Alte Patrone nach neuem Ladebeginn')
      }
      if(seats===1&&p.reload>=.52){progress=p.reload;break}
    }
    require(seats===1&&progress>.5&&peak-minZ>58,'Einschub fehlt '+JSON.stringify({seats,progress,peak,minZ,before,mag:p.mag,reload:p.reload,k}))
    paint()
    const beforeHand=named(weaponScene,'fp:carry:0:1')[0].position.clone()
    advance({fire:true});paint()
    require(received.some(e=>e.kind==='reloadCancel'&&e.who===p.id),'Abbruchereignis')
    require(received.some(e=>e.kind==='shot'&&e.who===p.id),'Schuss bei Abbruch')
    require(!named(weaponScene,'fp:round').length&&!p.reload&&p.mag===before,'Phantompatrone')
    const muzzle=named(weaponScene,'flash')[0].getWorldPosition(new T.Vector3())
    require(Math.abs(muzzle.x/muzzle.z)<.045,'Lauf schwenkt beim Abbruch zur Seite')
    const afterHand=named(weaponScene,'fp:carry:0:1')[0].position.clone()
    require(afterHand.distanceTo(beforeHand)<20,'Hand springt beim Abbruch')
    for(let j=0;j<14;j++){advance();paint()}
    const recovered=named(weaponScene,'fp:carry:0:1')[0].position.clone()
    require(recovered.distanceTo(beforeHand)>80&&recovered.z<-242,'Hand am Schacht hängen geblieben')
    return {weapon:k,seats,progress,before,after:p.mag,muzzle,beforeHand,afterHand,recovered}
  }
  window.phase=(weapon,progress)=>{
    const {p,s,advance,paint,dt}=setup(weapon)
    spendTwo(p,advance,dt)
    advance({reload:true})
    for(let i=0;i<170&&p.reload<progress;i++)advance()
    require(p.reload>=progress,'Nachladen nicht erreicht')
    for(let i=0;i<3;i++)paint(s,.07)
    return {weapon,progress:p.reload,parts:dump()}
  }
  window.photo=(k,pose)=>{
    options.motion=true;options.quality='high'
    const {p,s,advance,paint,dt}=setup(k)
    spendTwo(p,advance,dt)
    view.skipEvents(s)
    advance({reload:true})
    let progress=pose==='early'?.28:pose==='insert'?.84:.54
    for(let i=0;i<180&&p.reload<progress;i++)advance()
    for(let i=0;i<4;i++)paint(s,.05)
    if(pose==='cancel'||pose==='return'){
      advance({fire:true});paint()
      require(received.some(e=>e.kind==='reloadCancel'),'Abbruchfoto fehlt')
      if(pose==='return')for(let i=0;i<12;i++){advance();paint()}
    }
  }
  window.done=()=>{view.dispose();return r.getContext().getError()}
}"""

def run(page):
    result = {"shots": [], "phases": []}
    for hz in (60, 30):
        for weapon in ("uzi", "m16", "pistol", "dual", "mini", "pump", "auto", "turret"):
            modes = ["Einzelschuss", "Salve", "Dauerfeuer"] if weapon in ("uzi", "m16", "turret") else ["Einzelschuss", "Salve", "Folgeschüsse"]
            for mode in modes:
                flags = {"zoom": weapon == "mini" and mode == "Salve",
                         "crouch": weapon != "turret" and mode == "Einzelschuss"}
                normal, reduced = [
                    page.evaluate("a=>window.measure(...a)", [weapon, mode, flags, hz, motion])
                    for motion in [True, False]
                ]
                assert len(normal) == len(reduced)
                for a, b in zip(normal, reduced):
                    assert a["hit"] == b["hit"] and a["axis"] == b["axis"], (a, b)
                result["shots"].extend(normal + reduced)
    result["rejoin"] = page.evaluate("window.rejoin()")
    result["limit"] = page.evaluate("window.limit()")
    result["motion"] = page.evaluate("window.stride()")
    result["hands"] = page.evaluate("window.hands()")
    result["switch"] = page.evaluate("window.switchAtPump()")
    result["interrupt"] = [page.evaluate("k=>window.interrupt(k)", k) for k in ["pump", "auto"]]
    for weapon in ["uzi", "m16", "pistol", "dual", "mini"]:
        for at in [.33, .56, .82]:
            phase = page.evaluate("a=>window.phase(...a)", [weapon, at])
            base = "pistol" if weapon == "dual" else weapon
            mags = [o for o in phase["parts"] if o["name"] == "fp:mag:" + base]
            assert len(mags) == (2 if weapon == "dual" else 1)
            if weapon != "dual":
                mag = mags[0]
                if at == .33:
                    assert not mag["replacement"] and mag["v"][1] < -110
                elif at == .56:
                    assert mag["replacement"] and mag["v"][1] < -15
                else:
                    assert mag["replacement"] and abs(mag["v"][1]) < .001
                    assert any(o["name"] == "fp:action:" + base and o["v"][2] > 23 for o in phase["parts"])
            elif at == .33:
                assert mags[0]["replacement"] and not mags[1]["replacement"]
            elif at == .82:
                assert mags[0]["replacement"] and mags[1]["replacement"]
                assert all(abs(n) < .001 for n in mags[0]["v"]) and mags[1]["v"][1] < 0
            result["phases"].append(phase)
    if OUT:
        page.set_viewport_size({"width": 1024, "height": 576})
        for weapon in ("m16", "pump", "auto"):
            phases = ["early", "hold", "insert"]
            if weapon != "m16":
                phases += ["cancel", "return"]
            for phase in phases:
                page.evaluate("a=>window.photo(...a)", [weapon, phase])
                page.screenshot(path=OUT / (weapon + "-" + phase + ".png"))
    assert page.evaluate("window.done()") == 0
    return result


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 416, "height": 234})
    errors = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_content('<style>body {margin:0} canvas {display:block;width:100vw;height:100vh}</style><canvas id="screen"></canvas><div id="siteEvent"></div><div id="attackSide"></div>')
    for name in ["assets/cast/three.min.js", *["left-4-ted/" + n + ".js" for n in
                ("portraits", "world", "nav", "sim", "models-geometry", "models-actors", "models-arms", "models", "play")]]:
        page.add_script_tag(path=ROOT / name)
    page.evaluate(FIXTURE)
    data = run(page)
    assert not errors, errors
    data["chrome"] = browser.version
    data["maxAimError"] = max(row["aimError"] for row in data["shots"])
    print(f'{len(data["shots"])} Schüsse, maximaler Richtungsfehler {data["maxAimError"]:.2g}. '
          f'{len(data["phases"])} Magazinphasen, zwei Abbrüche, MG-Anschläge und Wiedereintritt bestanden.')
    if OUT:
        (OUT / "waffen.json").write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
    browser.close()
