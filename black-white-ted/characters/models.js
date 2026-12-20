import {probe,touchStage} from './contact.js'
import {canvas,finish,joint,sides} from './sculpt.js'
import {martin} from './cast.js'
import {rider} from './riders.js'
import {mech} from './mech.js'
import {executive} from './bosses.js'
import {rival,inspector} from './rivals.js'
import {curtain,resetExit} from './curtain.js'
import {transition,blend} from './performance.js'
import {servos} from './servos.js'
import {animate} from './animation.js'
import {createWeapon} from './weapons.js'
export {createWeapon}

function armature(root,kind,id){
  const hips=joint(root,'Becken',0,.89,0)
  const body=joint(hips,'Brust')
  const head=joint(body,'Kopf',0,.879,.041)
  const limbs=sides.map(a=>{
    const leg=joint(hips,'Hüfte'+a,a*.135,0,0)
    const knee=joint(leg,'Knie'+a,0,-.372,0)
    const foot=joint(knee,'Schuh'+a,0,-.372,0)
    const arm=joint(body,'Schulter'+a,a*.373,.549,0)
    const elbow=joint(arm,'Ellenbogen'+a,0,-.336,0)
    const palm=joint(elbow,'Griff'+a,0,-.323,0)
    return {a,leg,knee,foot,arm,elbow,palm,weapon:-1}
  })
  return {hips,body,head,limbs,kind,id,eyes:[],wheels:[],clock:0,motion:0,step:0,
    width:1,height:1,primary:-1,secondary:-1}
}

function equip(limb,id,ink){
  if(limb.weapon===id)return
  if(limb.tool){
    limb.tool.removeFromParent()
    limb.tool.children[0].geometry.dispose()
    limb.tool=null
  }
  limb.weapon=id
  if(id>=0){
    const tool=createWeapon(id,ink)
    probe(tool)
    tool.position.set(0,-.046,.034)
    limb.palm.add(tool)
    limb.tool=tool
    ink.outline?.(tool)
  }
}

export function createActor(kind,index,costume,ink){
  const root=canvas()
  const b=armature(root,kind,index)
  if(kind==='hero')[martin,rider,rider,mech][index](b,costume||0)
  else if(kind==='boss')index===0?inspector(b):executive(b,index)
  else rival(b,index)
  if(kind!=='hero')servos(b)
  const mesh=finish(root,ink)
  if(kind==='hero'&&index!==3){
    b.head.scale.set(index===0?.94:1,index===0?.926:.898,.948)
    b.head.position.y-=.017
  }
  mesh.scale.set(b.width,b.height,b.height)
  function update(a,dt=0,floor=null){
    if(a.state!=='dead'&&b.exitParts)resetExit(b)
    transition(b,a,dt)
    const weapon=['finisher','launch','air','plunge','special'].includes(a.state)?-1:a.weapon??-1
    equip(b.limbs[0],weapon<0?b.primary:weapon,ink)
    equip(b.limbs[1],weapon<0?b.secondary:-1,ink)
    for(const l of b.limbs)if(l.tool){
      l.tool.scale.setScalar(1)
      l.tool.visible=!['carry','throw','grab','held','loss'].includes(a.state)
    }
    animate(b,a,dt)
    if(a.move?.technique&&a.weapon!==a.move.weapon){
      // Nach dem Bruch erscheint das Grundwerkzeug erst nach dem Ausschwingen.
      for(const l of b.limbs)if(l.tool)l.tool.visible=false
    }
    blend(b,a)
    if(floor)touchStage(b,a,floor)
    if(a.state==='dead'&&!a.machine){
      mesh.boundingSphere.radius=5.3
      curtain(b,mesh,a)
    }
  }
  update({state:'idle',speed:0,t:0})
  return {root,rig:b,update,dispose(){
    for(const l of b.limbs)equip(l,-1,ink)
    mesh.geometry.dispose()
    mesh.skeleton.dispose()
  }}
}
