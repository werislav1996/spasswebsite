import test from 'node:test'
import {checkMoves} from './combatChecks.mjs'
import assert from 'node:assert/strict'
import {heroes,enemies,weapons} from '../combat/rules.js'
import {Floor} from '../combat/collision.js'
import {ragdoll} from '../combat/ragdoll.js'
import {levels} from '../levels/data.js'

globalThis.window=globalThis
await import('../../assets/cast/three.min.js')
const {createActor,createWeapon}=await import('./models.js')
const {makeInk}=await import('../shaders/ink.js')
const ink=makeInk()
checkMoves(createActor,ink)

test('Ausrüstung besteht aus indizierten, eingefärbten Volumen',()=>{
  const silhouettes=new Set()
  for(const id of weapons.keys()){
    const model=createWeapon(id,ink)
    const {geometry}=model.children[0]
    const box=new THREE.Box3().setFromObject(model,true)
    assert.ok(geometry.index.count>30 && !box.isEmpty(),weapons[id].name)
    assert.ok(geometry.attributes.color.array.every(Number.isFinite))
    silhouettes.add([geometry.index.count,...box.getSize(new THREE.Vector3()).toArray()].join(':'))
    geometry.dispose()
  }
  assert.equal(silhouettes.size,weapons.length)
})

for(const [kind,collection] of Object.entries({hero:heroes,enemy:enemies,boss:levels})){
  test(kind+' · Gelenke, Haut, Phasenwechsel, Konturen und Bewegung',()=>{
    const actions=['idle','run','jump','land','block','counter','dodge','dash','light','heavy','charge','charged','link','finish','finisher','launch','plunge','air','grab','carry','throw','pickup','hurt','stun','fall','rise','special','win','loss','windup','attack','held','thrown','dead']
    for(const id of collection.keys()){
      for(let costume=0;costume<(kind==='hero'?5:1);costume++){
        const model=createActor(kind,id,costume,ink)
        const mesh=model.root.children[0]
        ink.outline(model.root,true)
        assert.ok(mesh.isSkinnedMesh && mesh.skeleton.bones.length>=15)
        const attrs=mesh.geometry.attributes
        assert.equal(attrs.position.count,attrs.skinIndex.count)
        assert.equal(attrs.position.count,attrs.skinWeight.count)
        for(const a of Object.values(attrs))assert.ok(a.array.every(Number.isFinite))
        model.root.updateMatrixWorld(true)
        const bounds=new THREE.Box3().setFromObject(mesh,true)
        assert.ok(bounds.max.y>1.4 && bounds.max.y<4.2,kind+id+' Höhe '+bounds.max.y)
        for(const state of actions){
          for(const t of [.02,.13,.3]){
            model.update({state,t,speed:3.8,forward:1,chain:1,weapon:-1,active:.12,end:.2,duration:.45,phase:2,vx:-5,vz:2,vy:1.3},1/60)
            model.root.updateMatrixWorld(true)
            mesh.skeleton.update()
            assert.ok(mesh.skeleton.boneMatrices.every(Number.isFinite),kind+id+' '+state)
          }
        }
        model.dispose()
      }
    }
  })
}

test('Alle Griffe und Handgelenke bleiben beim Wechsel und beim Zuschlagen endlich',()=>{
  for(const id of heroes.keys()){
    const model=createActor('hero',id,0,ink)
    for(const weapon of weapons.keys()){
      for(const t of [.045,.15,.28,.41]){
        model.update({state:'heavy',weapon,t,active:.15,end:.22,duration:.5},1/60)
        model.root.updateMatrixWorld(true)
        const hand=model.root.getObjectByName('Griff-1')
        const gear=hand.children.filter(child=>!child.isBone)
        assert.equal(gear.length,1)
        assert.ok(gear[0].matrixWorld.elements.every(Number.isFinite))
      }
    }
    model.dispose()
  }
})

test('Martins Hammer trifft den Boden im aktiven Zeitfenster',()=>{
  const model=createActor('hero',0,0,ink)
  model.update({state:'heavy',t:.185,active:.185,end:.32,duration:.56,speed:0,weapon:-1},.016)
  model.root.updateMatrixWorld(true)
  const hammer=model.root.getObjectByName('Griff-1').children[0]
  const box=new THREE.Box3().setFromObject(hammer,true)
  assert.ok(box.min.y>=-.04 && box.min.y<=.1,box.min.y.toFixed(2))
  assert.ok(box.max.z>1.68)
  model.dispose()
})

function fallen(x=0){
  return {type:0,mass:1,state:'fall',x,y:0,z:0,radius:.42,yaw:.4,vx:8,vy:2,vz:2,hp:20}
}
function scene(floor,e,z){
  return {floor,player:{x:e.x+1.33,y:0,z,radius:.48,hp:100},enemies:[e],emit(){}}
}

test('Glieder treffen Boden, Wand und Körper und ergeben die gezeichnete Becken- und Armposition',()=>{
  for(const mode of ['floor','body','wall']){
    const floor=new Floor(0)
    const edge=floor.plan.bounds[1]
    const e=fallen(mode==='wall'?edge-.64:0)
    const g=scene(floor,e,mode==='body'?0:4)
    const a=createActor('enemy',e.type,0,ink)
    for(let i=0;i<90;i++){
      floor.integrate(e,1/60)
      ragdoll(g,e,1/60)
      a.root.position.set(e.x,e.y,e.z)
      a.root.rotation.y=e.yaw
      a.update({...e,t:i/60,duration:2,weapon:-1},1/60)
    }
    const r=e.rag
    assert.equal(r.points.length,15)
    assert.equal(r.links.length,14)
    assert.ok(r.contacts[mode]>0,mode)
    const world=name=>a.root.getObjectByName(name).getWorldPosition(new THREE.Vector3())
    const point=i=>new THREE.Vector3().copy(r.points[i])
    const length=(i,j)=>point(i).distanceTo(point(j))
    for(const p of r.points){
      assert.ok(p.y>=floor.height({...p,y:p.y-p.radius})+p.radius-.003)
      assert.ok(p.x<=edge-p.radius+.002)
    }
    for(const l of r.links)assert.ok(Math.abs(length(l.i,l.j)-l.length)<.02)
    for(const l of r.limits){
      assert.ok(length(l.i,l.k)>=l.low-.012)
      assert.ok(length(l.i,l.k)<=l.high+.012)
    }
    assert.ok(world('Becken').distanceTo(point(0))<.002)
    const forearm=world('Griff-1').sub(world('Ellenbogen-1')).normalize()
    assert.ok(forearm.dot(point(5).sub(point(4)).normalize())>.99)
    e.state='rise'
    ragdoll(g,e,1/60)
    assert.equal(e.rag,null)
    a.update({...e,t:.45,duration:.45,weapon:-1},1/60)
    assert.ok(world('Becken').y>e.y+.6)
    a.dispose()
  }
})

test('Höchstens vier nahe Gliederkörper, keine simulierbaren Glieder bei Drohne und Boss',()=>{
  const e=fallen(),g=scene(new Floor(0),e,4)
  g.enemies=[fallen(20),{...fallen(),type:11},{...fallen(),boss:true},...Array.from({length:5},(_,j)=>fallen(2*j-4))]
  for(const target of g.enemies)ragdoll(g,target,1/60)
  assert.equal(g.enemies.filter(enemy=>enemy.rag).length,4)
  for(const target of g.enemies.slice(0,3))assert.ok(!target.rag)
})

test('Acht eigenständige Abgänge lösen Ausrüstung vom Skelett und setzen es anschliessend zurück',()=>{
  const poses=new Set()
  for(const id of levels.keys()){
    const a=createActor('boss',id,0,ink)
    const mesh=a.root.children[0]
    const detached=()=>mesh.children.filter(n=>n.userData.separated)
    for(let frame=0;frame<=141;frame++){
      a.update({state:'dead',duration:2.35,t:frame/60,phase:2,weapon:-1},1/60)
      a.root.updateMatrixWorld(true)
      mesh.skeleton.update()
      assert.ok(mesh.skeleton.boneMatrices.every(Number.isFinite))
      if(frame===0)assert.equal(detached().length,0)
      if(frame===75){
        const body=a.root.getObjectByName('Brust')
        poses.add(body.quaternion.toArray().map(x=>x.toFixed(3)).join('/'))
        assert.ok(detached().some(n=>Math.abs(n.position.x)>1))
      }
    }
    assert.ok(detached().length>=3)
    a.update({state:'idle',t:0,weapon:-1},.15)
    assert.equal(detached().length,0)
    a.dispose()
  }
  assert.equal(poses.size,8)
})

test('Spezialfolgen erzeugen pro Figur vier verschiedene Posen',()=>{
  for(const id of heroes.keys()){
    const a=createActor('hero',id,0,ink)
    const mesh=a.root.children[0]
    const poses=new Set()
    for(const specialBranch of ['base','rush','power','sky']){
      a.update({state:'special',t:.41,duration:1,active:.4,end:.49,pulse:1,
        move:{name:'special',gap:.2,pulses:3},specialBranch,weapon:-1},.16)
      a.root.updateMatrixWorld(true)
      mesh.skeleton.update()
      assert.ok(mesh.skeleton.boneMatrices.every(Number.isFinite))
      poses.add(['Becken','Brust','Schulter-1'].map(n=>a.root.getObjectByName(n).quaternion.toArray().map(x=>x.toFixed(3)).join('/')).join(' '))
    }
    assert.equal(poses.size,4)
    a.dispose()
  }
})
