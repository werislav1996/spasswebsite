"""Chrome/WebGL · Sprung, Sturz und Hilfe. Optionales Argument ist der Ordner für die Bildfolge."""
import base64
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SCENE = r"""() => {
  const T=THREE, g=L4.game({seed:418,humans:[0,1,2,3],level:0}), s=g.state
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.03,170)
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  renderer.setSize(580,580)
  const world=L4.world(scene,g.map,{motion:false,quality:'high'})
  const models=L4.models(scene,camera,()=>true,{...g.nav,floor:g.map.floor,zoneAt:g.map.zoneAt})
  const key=new T.DirectionalLight(0xffedd4,1.35)
  key.position.set(-1,3,4);scene.add(key)
  const [p,d,l,t]=s.heroes,dt=1/60
  s.enemies=[];s.items=[];s.projectiles=[]
  Object.assign(p,{x:-.55,z:0,y:0,yaw:Math.PI/2,hp:1})
  Object.assign(t,{x:.55,z:0,y:0,yaw:-Math.PI/2})
  d.z=l.z=15
  const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')
  sheet.width=4*460;sheet.height=2*508
  const position=(bone,y=0)=>bone.localToWorld(new T.Vector3(0,y,0))
  const at=(id)=>scene.getObjectByName('Figur hero'+id)
  const bone=(id,name)=>at(id).skeleton.getBoneByName(name)
  function draw(rescue=false){
    camera.fov=rescue?44:57;camera.updateProjectionMatrix()
    camera.position.set(rescue?-.6:1.26,rescue?1.3:1.65,rescue?3.03:3.15)
    camera.lookAt(rescue?-.03:-.19,rescue?.83:1.51,0);camera.updateMatrixWorld()
    models.update(s,-1,dt);world.update(s,camera,dt);renderer.render(scene,camera)
    if(renderer.getContext().getError())throw Error('WebGL-Fehler')
  }
  function frame(i,title){
    draw(i>=4)
    const x=i%4*460,y=i<4?0:508
    ctx.fillStyle='#0b1418';ctx.fillRect(x,y,460,508)
    ctx.drawImage(renderer.domElement,x+2,y+2,456,456)
    ctx.fillStyle='#90dacc';ctx.font='bold 19px Arial';ctx.fillText('0'+(i+1),x+16,y+489)
    ctx.fillStyle='#f0f1ed';ctx.fillText(title,x+53,y+489)
  }
  const jointY=(id,name)=>position(bone(id,name)).y
  const hip=id=>jointY(id,'hips'),knee=id=>jointY(id,'calf-1')
  draw()
  // Im Flug darf auch bei vollem Horizontaltempo kein Bein mehr durchtakten.
  window.flight=()=>{
    Object.assign(p,{speed:4.85,y:1.1,airborne:true,vy:3})
    const leg=()=>bone(0,'calf1').rotation.x
    draw()
    const initial=leg()
    for(let i=0;i<17;i++)models.update(s,-1,dt)
    const tucked=leg()
    p.vy=-5.8;draw()
    const extended=leg()
    Object.assign(p,{speed:0,y:0,airborne:false,vy:0})
    return {initial,tucked,extended}
  }
  window.trial=()=>{
    const report={}
    for(let j=0;j<86;j++){
      if(j===24)s.projectiles.push({id:955,kind:'fire',owner:2,x:p.x,y:0,z:0,life:.12,radius:.55})
      g.step(dt,{0:{jump:!j}})
      models.update(s,-1,dt)
      if(j===9)frame(0,'Absprung')
      if(j===30)frame(1,'Treffer am Scheitel')
      if(j===43){frame(2,'Sturz'); report.fall=hip(0)-p.y}
      if(j===52){frame(3,'Bodenkontakt');report.contact=hip(0)}
      if(Math.abs(at(0).position.y-p.y)>1e-6)throw Error('Figur weicht von Simulation ab')
    }
    report.down=p.down;report.floor=p.y;report.rest=hip(0)
    let previous=hip(0)
    report.drop=0
    for(let j=0;j<225;j++){
      const turn=Math.max(0,(j-190)/34)
      g.step(dt,{0:{yaw:Math.PI/2+turn},3:{use:true,yaw:-Math.PI/2-turn}})
      models.update(s,-1,dt)
      if(j>165)report.drop=Math.max(report.drop,previous-hip(0))
      previous=hip(0)
      if(j===26){frame(4,'Ted kniet ab');report.early=hip(0)}
      if(j===106){
        frame(5,'Griff am Unterarm')
        report.middle=hip(0);report.knee=knee(3)
        const palm=position(bone(3,'fore1'),-.3)
        report.gap=palm.distanceTo(position(bone(0,'fore-1'),-.21))
      }
      if(j===175){frame(6,'Hochziehen');report.late=hip(0);report.lift=hip(3)}
      if(j===224){frame(7,'Wieder auf den Beinen');report.standing=hip(0)}
    }
    report.revives=t.revives
    g.step(dt,{3:{yaw:-Math.PI/2,slot:4,shove:true}})
    for(let j=0;j<75;j++)g.step(dt,{3:{slot:4,shove:true}})
    draw(true)
    const kit=at(3).getObjectByName('prop:kit')
    report.kit=kit?.visible;report.treatment=knee(3);report.kind=t.useKind
    g.step(dt,{});models.update(s,-1,dt)
    report.cancelled=!at(0).getObjectByName('Status aid')?.visible&&at(0).getObjectByName('prop:pistol')?.visible
    // Alle zwölf Paarungen, auch Ted auf der Patientenseite. Am Rand
    // der Benutzen-Reichweite muss das vordere Knie weiter ausgreifen.
    // Ein einzelnes Netzbild muss bei reduzierter Bewegung für den Griff reichen.
    report.contacts=[]
    for(const progress of [.56,.83,.9])for(const distance of [1.10,1.5,1.85,2.18]){
      for(const a of s.heroes)for(const b of s.heroes)if(a!==b){
        const heroes=s.heroes.map(h=>({...h,z:15,progress:0,aidTarget:null}))
        Object.assign(heroes[a.id],{x:distance/2,z:0,progress,aidTarget:b.id,useKind:'revive',weapon:'pump'})
        Object.assign(heroes[b.id],{x:-distance/2,z:0,down:true,hp:0,temp:0,eye:.62,weapon:'pistol'})
        models.update({...s,time:s.time+1,events:[],heroes},-1,.13,false)
        const hand=position(bone(a.id,'fore1'),-.3)
        report.contacts.push(hand.distanceTo(position(bone(b.id,'fore-1'),-.21)))
      }
    }
    models.dispose();world.dispose();renderer.dispose()
    return report
  }
  window.sheet=()=>sheet.toDataURL('image/webp',.94)
}"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.add_script_tag(path=ROOT / 'assets/cast/three.min.js')
    for script in ('portraits','world','world-art','world-details','world-crossings','world-surfaces',
                   'world-render','nav','sim','models-geometry','models-actors','models-arms','models'):
        page.add_script_tag(path=ROOT / 'left-4-ted' / (script + '.js'))
    page.evaluate(SCENE)
    flight = page.evaluate('flight()')
    print(browser.version, flight)
    assert abs(flight['initial']-flight['tucked']) < .01
    assert flight['tucked'] > flight['extended']+.4
    result = page.evaluate('trial()')
    print({k:v for k,v in result.items() if k!='contacts'})
    print('Abstand der Hand zum Unterarm in Metern', min(result['contacts']), max(result['contacts']))
    if len(sys.argv) > 1:
        out = Path(sys.argv[1])
        out.mkdir(exist_ok=True, parents=True)
        (out / 'sturz-und-rettung.webp').write_bytes(base64.b64decode(page.evaluate('sheet()').split(',')[1]))
    assert not errors, errors
    assert result['down'] and result['floor'] == 0 and result['revives'] == 1
    assert result['fall'] > result['contact'] > result['rest']
    assert abs(result['middle']-result['early']) < .035
    assert result['middle']+.18 < result['late'] < result['standing']
    assert .035 < result['knee'] < .165 and result['lift'] > .51
    assert result['gap'] < .17 and result['drop'] < .035
    assert result['kit'] and result['kind'] == 'heal' and result['treatment'] > .27
    assert result['cancelled']
    assert len(result['contacts']) == 144 and max(result['contacts']) < .17
    browser.close()
