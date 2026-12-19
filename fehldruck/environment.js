// Ort und Zeitpunkt des Treffers gelten für Physik, Geräusche und sichtbare Schäden.
import {ignite} from './personal.js'
import {vent} from './revier.js'
import {editions} from './extras.js'
import {breakables,damageScale,solids} from './layout.js'
import {clamp,len,wall,obstacle,sound} from './space.js'

function normalAt(b,p){
 if(b.high===undefined)return {x:0,y:1,z:0}
 const vertical=Math.min(Math.abs(p.y-b.low),Math.abs(p.y-b.high))
 if(b.kind==='roll'&&vertical>.0001){
  const l=Math.hypot(p.x-b.x,p.z-b.z)||1
  return {x:(p.x-b.x)/l,y:0,z:(p.z-b.z)/l}
 }
 const x=Math.min(Math.abs(p.x-b.left),Math.abs(p.x-b.right))
 const z=Math.min(Math.abs(p.z-b.back),Math.abs(p.z-b.front))
 if(vertical<=Math.min(x,z))return {x:0,y:p.y>(b.high+b.low)/2?1:-1,z:0}
 if(x<z)return {x:p.x>(b.left+b.right)/2?1:-1,y:0,z:0}
 return {x:0,y:0,z:p.z>(b.front+b.back)/2?1:-1}
}
// Der Bolzen behält die Normale des getroffenen Körpers. Bei einem Wagen
// oder einer Kranlast bewegt sich auch der greifbare Punkt im Spielstand.
function attachBolt(at,b,n){
 at.nx=n.x;at.ny=n.y;at.nz=n.z
 if(b?.dynamic==='cart'||b?.dynamic==='freight'){
  at.anchor=b.dynamic==='cart'?'cart':b.serial
  at.offset={x:at.x-b.x,y:at.y-b.y,z:at.z-b.z}
 }
}
export function moveBolts(s){
 if(!s.bolts.length)return
 const m=editions[s.op]
 for(const at of s.bolts){
  if(at.nx===undefined){
   // Ältere Ausgaben haben ausschliesslich Weltkoordinaten gespeichert.
   for(const base of m?.solids||solids){
    if(base.mat!=='wood')continue
    const b=obstacle(s,base)
    if(!b)continue
    const x=Math.abs(at.x-b.x)-b.w/2,y=Math.abs(at.y-b.y)-b.h/2,z=Math.abs(at.z-b.z)-b.d/2
    if(Math.abs(Math.max(x,y,z))>.035)continue
    const n=x>y&&x>z?{x:Math.sign(at.x-b.x),y:0,z:0}:y>z?{x:0,y:Math.sign(at.y-b.y),z:0}:{x:0,y:0,z:Math.sign(at.z-b.z)}
    attachBolt(at,b,n)
    break
   }
   if(at.nx===undefined)attachBolt(at,null,{x:0,y:1,z:0})
  }
  if(!m||!at.anchor||!at.offset)continue
  const base=at.anchor==='cart'?m.cart:m.solids.find(b=>b.dynamic==='freight'&&b.serial===at.anchor)
  const b=base&&obstacle(s,base)
  if(!b)continue
  at.x=b.x+at.offset.x;at.y=b.y+at.offset.y;at.z=b.z+at.offset.z
 }
}
const sounds={serviceDoor:'doorKick',sideboard:'furnitureBreak',waterLine:'pipeBurst',steamLine:'pipeBurst',breaker:'shortCircuit',bin:'metal',screen:'paneBreak',inkCan:'metal',pane:'paneBreak',lamp:'lampBreak',roll:'rollTear'}
export function impact(s,hit,a,emit,cosmetic=true){
 const {body:b,at:pos}=hit,{kind,mat,damageId:id}=b,normal=normalAt(b,pos)
 const paint=a.id==='paint'
 if(!paint&&pos.x>111.25&&pos.x<112.8&&pos.z<47.66&&pos.z>46&&pos.y<2.16)ignite(s,pos,emit)
 if(kind==='steamPipe'&&!paint)vent(s,emit)
 const roll=kind==='roll',last=s.damage?.[id],level=(last?.level||0)+1
 const heavy=['pump','double','rifle','lmg','lever','revolver','grenade'].includes(a.id)||a.id==='bar'&&a.alt
 // Ein Schrotfächer trennt höchstens eine Lage pro Rolle ab.
 const tear=!paint&&id&&(kind!=='bin'||a.id==='grenade')&&(roll?heavy&&level<=2&&last?.at!==s.t:!last)
 if(tear){
  const from=damageScale(s,b)
  s.damage[id]={level,at:s.t,from}
  // Tinte gehört zum getroffenen Objekt. Nach dem Bruch schwebt keine
  // alte Markierung in der Tür. Geborgene Bolzen landen auf der Schwelle.
  if(s.marks.length)s.marks=s.marks.filter(m=>m.id!==id)
  if(mat==='wood')for(const bolt of s.bolts){
   if(Math.abs(bolt.x-b.x)<=b.w/2+.003&&Math.abs(bolt.z-b.z)<=b.d/2+.003&&Math.abs(bolt.y-b.y)<=b.h/2+.003){
    bolt.y=b.low+.03;bolt.ny=1;bolt.nx=bolt.nz=0
   }
  }
  if(kind==='steamLine'){
   const steam={x:b.x+(b.w<b.d?1.18:0),y:b.y,z:b.z+(b.w>b.d?1.18:0),until:s.t+7,steam:true}
   s.clouds.push(steam)
  }
  emit({type:'damage',id,kind,level,pos,normal})
  sound(emit,sounds[kind],pos,kind==='waterLine'?'water':kind==='steamLine'?'steam':level)
 }else if(cosmetic&&!paint)sound(emit,mat,pos)
 if(tear||cosmetic)emit({type:'impact',id:a.id,alt:!!a.alt,kind,pos,mat,force:paint?0:heavy?6:3,normal,damageId:id})
 if(a.id==='bow'&&mat==='wood'&&!tear){
  if(s.bolts.length>=12)s.bolts.shift()
  const at={...pos}
  attachBolt(at,b,normal)
  s.bolts.push(at)
 }
 if(!cosmetic||tear||last||kind==='bin'&&!paint||b.dynamic||b.gate||b.requires||!kind&&!b.floor||
    ['grenade','ashtray','bottle','bow'].includes(a.id))return
 if(s.marks.length>=32)s.marks.shift()
 const mark={x:pos.x,y:pos.y,z:pos.z,nx:normal.x,ny:normal.y,nz:normal.z,mat}
 if(id)mark.id=id
 if(paint)mark.effect='paint'
 if(a.id==='nail'&&mat==='wood')mark.effect='nail'
 s.marks.push(mark)
}
export function blastDamage(s,src,emit){
 // Die vorderste Scheibe hält die Druckwelle dieses Wurfs noch zurück.
 const hits=[]
 for(const base of s.op?editions[s.op].breakables:breakables){
  const b=obstacle(s,base)
  if(!b)continue
  // Am Glas sitzt der erste freie Punkt etwas innerhalb des vorspringenden Rahmens.
  const nearest=(v,lo,hi)=>clamp(v,lo,hi)*.8+(lo+hi)*.1
  const target={x:nearest(src.x,b.left,b.right),y:nearest(src.y,b.low,b.high),z:nearest(src.z,b.back,b.front)}
  if(b.kind==='roll'){target.x=b.x;target.z=b.z}
  const d=len(src,target)
  if(d>5.3+b.w/2||d<1e-6)continue
  const hit=wall(s,src,{x:(target.x-src.x)/d,y:(target.y-src.y)/d,z:(target.z-src.z)/d},d+.01)
  if(hit.body?.damageId===b.damageId&&hit.d<5.3)hits.push(hit)
 }
 for(const hit of hits)impact(s,hit,{id:'grenade'},emit,false)
}

const motor={x:64,y:3.7,z:54.5}
const occupied=p=>p.y<5&&Math.abs(p.x-64)<.72&&p.z>51.43&&p.z<57.57
export function prepareGate(s,emit){
 s.dispatchPhase=s.dispatchLift=1
 s.dispatchMotor=0
 sound(emit,'gateWarn',motor)
}
export function restoreGate(s){
 if(!s.flags.swap||s.dispatchPhase!==undefined)return
 // Ältere Kontrollpunkte kannten den Durchlass nur in offener Stellung.
 const k=clamp(1-((s.victoryAt??s.t)-s.bossAt-.54)/1.15)
 const phase=occupied(s.p)||s.enemies.some(e=>e.hp>0&&occupied(e))?1:k
 s.dispatchPhase=phase;s.dispatchLift=phase*phase*(3-2*phase);s.dispatchMotor=0
}
export function advanceGate(s,dt,emit){
 if(!s.flags.swap)return
 restoreGate(s)
 const open=s.flags.bossDead,was=s.dispatchMotor
 let direction=0
 if(open&&s.dispatchPhase<1)direction=1
 if(!open&&s.t>=s.bossAt+.54&&s.dispatchPhase>0&&
    !occupied(s.p)&&!s.enemies.some(e=>e.hp>0&&occupied(e)))direction=-1
 if(direction!==was)sound(emit,direction===1?'gateOpen':direction===-1?'gateClose':'gateStop',motor)
 s.dispatchMotor=direction
 if(!direction)return
 const u=s.dispatchPhase=clamp(s.dispatchPhase+direction*dt/(open?.85:1.15))
 s.dispatchLift=u*u*(3-2*u)
 if(u===0||u===1){s.dispatchMotor=0;sound(emit,'gateStop',motor)}
}
