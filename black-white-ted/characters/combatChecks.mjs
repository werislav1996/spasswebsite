import test from 'node:test'
import assert from 'node:assert/strict'
import {moves,routes,heroes,weapons} from '../combat/rules.js'
import {variants} from '../combat/foeMoves.js'
import {manoeuvres} from '../combat/encounters.js'

const world=(m,name)=>m.root.getObjectByName(name).getWorldPosition(new THREE.Vector3())
function sample(m,a,dt=.15){
  m.update({speed:0,yaw:0,weapon:-1,...a},dt)
  m.root.updateMatrixWorld(true)
  const mesh=m.root.children[0]
  mesh.skeleton.update()
  assert.ok(mesh.skeleton.boneMatrices.every(Number.isFinite),a.state+' '+(a.variant||a.move?.name||''))
  return mesh.skeleton.bones.slice(0,15).flatMap(b=>b.matrixWorld.elements)
}
function apart(a,b){
  return Math.max(...a.map((x,i)=>Math.abs(x-b[i])))
}
function compare(poses,name,pose){
  for(const [key,other] of Object.entries(poses))assert.ok(apart(pose,other)>.09,name+' wie '+key)
  poses[name]=pose
}
function base(name,weapon=-1){
  const [active,end,duration]=moves[name]
  return {active,end,duration,weapon,move:{name},state:['link','finish'].includes(name)?'light':name}
}
function route(id,route,weapon=-1){
  const data=routes[id][route],factor=weapons[weapon]?.tempo||1
  return {state:'route',weapon,active:data.active*factor,end:data.end*factor,duration:data.duration*factor,
    move:{name:'route',route,side:1,factor}}
}
function tip(m,length=.88){
  const tool=m.root.getObjectByName('Griff-1').children.find(c=>!c.isBone)
  return tool.localToWorld(new THREE.Vector3(0,length,0))
}
function variant(i,boss,state,side=1){
  const spec=(boss?manoeuvres:variants)[i],beats=spec.beats
  const end=spec.end??beats.at(-1)+.12
  const flight=!boss&&(i===4||i===15)?[{start:.08},{start:.32}]:null
  const active=flight?.[0].start??beats[0],waiting=state==='windup'
  return {state,phase:2,variant:spec.id,tech:'variant',plan:{beats,flight,side,parried:true},
    active:waiting?0:active,end:waiting?0:end,duration:waiting?spec.tell:end+(spec.recovery??.22)}
}
export function checkMoves(createActor,ink){
  const actor=(kind,i)=>createActor(kind,i,0,ink)
  test('Grundschläge zeigen an jedem Helden unterschiedliche Kontaktposen, auch mit Schläger',()=>{
    for(const i of heroes.keys()){
      const m=actor('hero',i)
      for(const weapon of [-1,0]){
        const poses={}
        for(const name of ['light','link','finish','heavy','charged','dash','counter']){
          const d=base(name,weapon)
          const draw=sample(m,{...d,t:d.active*.5})
          const pose=sample(m,{...d,t:d.active})
          compare(poses,name,pose)
          assert.ok(apart(draw,pose)>.16,name+' ohne Ausholen')
          assert.ok(apart(pose,sample(m,{...d,t:d.duration*.96}))>.15,name+' ohne Auslauf')
        }
      }
      m.dispose()
    }
  })
  test('Zwölf Abschlüsse durchlaufen mit Grundausrüstung und 24 Fundwaffen alle drei Phasen',()=>{
    for(const i of heroes.keys()){
      const m=actor('hero',i)
      for(let weapon=-1;weapon<weapons.length;weapon++){
        const poses={}
        for(const name of ['single','group','evade']){
          const d=route(i,name,weapon)
          const draw=sample(m,{...d,t:d.active*.44})
          const pose=sample(m,{...d,t:d.active})
          compare(poses,name,pose)
          assert.ok(apart(draw,pose)>.13,i+' '+name)
          if(weapon>=0)assert.ok(tip(m).toArray().every(Number.isFinite))
          const release=sample(m,{...d,t:d.duration*.93})
          assert.ok(apart(pose,release)>.14,i+' '+name)
        }
      }
      m.dispose()
    }
  })
  test('Hammer, Hände und Füsse erreichen am echten Kontakt die beabsichtigte Richtung',()=>{
    const m=actor('hero',0)
    const charged=base('charged')
    sample(m,{...charged,t:charged.active*.39})
    assert.ok(tip(m).y>2.15)
    sample(m,{...charged,t:charged.active})
    assert.ok(tip(m).z>1.39&&tip(m).y<.72)
    const sweep=route(0,'group')
    sample(m,{...sweep,t:sweep.active})
    const start=tip(m)
    sample(m,{...sweep,t:sweep.end})
    const end=tip(m)
    assert.ok(start.x<-.26&&end.x>.58&&Math.abs(start.y-end.y)<.3)
    m.dispose()
    const d=actor('hero',1)
    const slalom=route(1,'group')
    for(let pulse=0;pulse<3;pulse++){
      const active=slalom.active+.192*pulse
      sample(d,{...slalom,active,pulse,t:active,end:slalom.end+.192*pulse,duration:slalom.duration+.192*pulse})
      const lead=pulse%2?1:-1
      assert.ok(world(d,'Griff'+lead).z>world(d,'Griff'+(-lead)).z+.37)
    }
    d.dispose()
    const l=actor('hero',2)
    for(const name of ['single','group','evade']){
      const d=route(2,name)
      sample(l,{...d,t:d.active})
      const boot=world(l,'Schuh-1')
      if(name==='single')assert.ok(boot.y<.36&&boot.z>.32)
      if(name==='group')assert.ok(boot.y>world(l,'Kopf').y+.88)
      if(name==='evade')assert.ok(boot.z<-.31&&boot.y>1.15)
    }
    l.dispose()
    const ted=actor('hero',3)
    const pair=route(3,'group')
    sample(ted,{...pair,t:pair.active})
    assert.ok(world(ted,'Griff-1').x<-.47&&world(ted,'Griff1').x>.47)
    assert.ok(world(ted,'Griff1').z>1.1)
    const vent=route(3,'evade')
    sample(ted,{...vent,t:vent.active})
    const jet=ted.root.getObjectByName('Druckluft1')
    assert.ok(jet.scale.z>.9&&jet.localToWorld(new THREE.Vector3(0,0,-1)).z<-.71)
    sample(ted,{state:'idle',t:1})
    assert.ok(jet.scale.z<.01)
    ted.dispose()
  })
  test('16 Wachen und 8 Bosse unterscheiden Warn-, Auslöse- und Erholungsphase',()=>{
    for(const boss of [false,true])for(const i of (boss?manoeuvres:variants).keys()){
      const m=actor(boss?'boss':'enemy',i)
      const wait=variant(i,boss,'windup'),fire=variant(i,boss,'attack')
      const warning=sample(m,{...wait,t:wait.duration*.91})
      const contact=sample(m,{...fire,t:fire.active})
      const rest=sample(m,{...fire,t:fire.duration*.97})
      assert.ok(apart(warning,contact)>.045,wait.variant+' Warnung')
      assert.ok(apart(contact,rest)>.11,wait.variant+' Erholung')
      for(const t of fire.plan.beats)sample(m,{...fire,t})
      // Auch ein vorzeitiger Griff oder Phasenwechsel darf keinen Versatz hinterlassen.
      sample(m,{state:'idle',t:1})
      if(i===7&&boss)assert.equal(m.root.getObjectByName('Regie10').position.z,-.31)
      m.dispose()
    }
  })

  test('Tiefe Feger, Radschlag und Hammerspitze versinken auch zwischen den Schlüsselposen nicht',()=>{
    for(const [kind,id,name] of [['hero',2,'single'],['hero',2,'group'],['hero',2,'evade'],['enemy',0],['enemy',9]]){
      const m=actor(kind,id)
      const d=kind==='hero'?route(id,name):variant(id,false,'attack')
      for(let step=0;step<=12;step++){
        const t=step<=4?step/4*d.active:step<=8?d.active+(step-4)/4*(d.end-d.active):d.end+(step-8)/4*(d.duration-d.end)
        sample(m,{...d,t})
        const low=new THREE.Box3().setFromObject(m.root,true).min.y
        assert.ok(low>-.115,(name||d.variant)+' '+t.toFixed(3)+' s, Höhe '+low.toFixed(3))
      }
      m.dispose()
    }
  })
  test('30 und 60 Schritte pro Sekunde ergeben am selben Kontakt dieselbe Pose. Trefferstopp hält die Aktion fest',()=>{
    for(const i of heroes.keys())for(const name of ['single','group','evade']){
      const d=route(i,name),poses=[]
      for(const hz of [30,60]){
        const m=actor('hero',i)
        let t=0
        while(t<d.active){
          const next=Math.min(t+1/hz,d.active)
          sample(m,{...d,t:next},next-t)
          t=next
        }
        const hit=sample(m,{...d,t},0)
        poses.push(hit)
        assert.ok(apart(hit,sample(m,{...d,t},0))<.0001)
        m.dispose()
      }
      assert.ok(apart(...poses)<.003,i+' '+name)
    }
  })
  test('Seite des Kantenschlags, Schildrückstoss, seitlicher Treffer und einknickende Knie',()=>{
    const m=actor('enemy',3)
    const pose=s=>sample(m,{...variant(3,false,'windup',s),t:.71})
    assert.ok(apart(pose(-1),pose(1))>.4)
    const reaction=yaw=>sample(m,{state:'hurt',duration:.34,t:.06,flash:.113,reaction:{yaw,blocked:false,heavy:true}})
    assert.ok(apart(reaction(-Math.PI/2),reaction(Math.PI/2))>.8)
    sample(m,{state:'stun',t:.24,duration:.56})
    assert.ok(world(m,'Becken').y<.57)
    m.dispose()
    const hero=actor('hero',0),strike=base('light')
    const pose0=sample(hero,{...strike,t:strike.active}),normal=tip(hero)
    const bounce=sample(hero,{...strike,t:strike.active,rebound:.14},0)
    assert.ok(apart(pose0,bounce)>.4&&normal.distanceTo(tip(hero))>.42)
    hero.dispose()
  })
}
