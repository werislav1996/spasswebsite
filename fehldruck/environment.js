import {stadtbruch88,trichter88} from './werkhof-ereignisse88.js'
import {werkhof} from './werkhof-plan.js'
import {haeltBauteil} from './werkhof-bruch81.js'
import {kleinteil,kleinkoerper,anbruch,kippt,scharnier,bedienbar,klappKoerper,klappZeit,auswurf} from './einrichtung.js'
import {notice} from './combat.js'
// Ort und Zeitpunkt des Treffers gelten für Physik, Geräusche und sichtbare Schäden.
import {ignite} from './personal.js'
import {vent} from './revier.js'
import {spielorte as editions} from './extras.js'
import {breakables,damageScale,solids} from './layout.js'
import {clamp,len,wall,obstacle,sound,overlaps} from './space.js'
import {branddauer,brandpunkt} from './brandstellen.js'

export function normalAt(b,p){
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
  if(at.loose){
   const d=Math.min(.09,Math.max(0,s.t-at.loose.time))
   at.loose.time=s.t
   at.loose.v+=14*d
   const hit=wall(s,at,{x:0,y:-1,z:0},at.loose.v*d+.028,undefined,false,at.loose.id)
   if(hit.body){
    at.y=hit.at.y+.028
    delete at.loose
   }else at.y-=at.loose.v*d
   continue
  }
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
const sounds={can:'metal',flask:'paneBreak',chair:'furnitureBreak',shelf:'furnitureBreak',schirm:'paneBreak',sdoor:'doorKick',fuellung:'doorKick',kipptisch:'furnitureBreak',kippakte:'furnitureBreak',brause:'pipeBurst',loescher:'steam',papierschacht:'rollTear',farbwalze:'pipeBurst',serviceDoor:'doorKick',sideboard:'furnitureBreak',waterLine:'pipeBurst',steamLine:'pipeBurst',breaker:'shortCircuit',bin:'metal',screen:'paneBreak',inkCan:'metal',pane:'paneBreak',lamp:'lampBreak',roll:'rollTear'}
function steckbolzen(s,b,pos,normal){
 if(s.bolts.length>=12)s.bolts.shift()
 const at={x:pos.x,y:pos.y,z:pos.z}
 attachBolt(at,b,normal)
 s.bolts.push(at)
}
import {glasbruch} from './swiss-glas.js'
import {durchbruch} from './swiss-thun-sperren.js'
import {bruch142} from './trennwand142.js'
import {relaisTreffer} from './nachtleitung.js'
export function impact(s,hit,a,emit,cosmetic=true){
 if(hit.body?.kind==='planke142'){
  if(a.id!=='saw'||a.staerke>=2)bruch142(s,hit.body,hit.at,a,emit)
  return
 }
 if(glasbruch(s,hit,emit))return
 const {body:b,at:pos}=hit,{mat,damageId:id}=b,kind=b.bruchgut?'shelf':b.kind,normal=normalAt(b,pos)
 if(b.hofHolz||b.hofBruch){
  if(s.damage[id]?.level)return
  if(haeltBauteil(s,b,a)){
   sound(emit,mat,pos)
   emit({type:'impact',id:a.id,kind,pos,mat,force:3,normal,damageId:id})
   return
  }
 }
 if(kind==='bauWand'||kind==='container'){
  if(relaisTreffer(s,pos,normal,emit)){
   notice(s,{...pos,y:0},14)
   emit({type:'impact',id:a.id,kind,pos,mat:'metal',force:6,normal})
   return
  }
 }
 if(pos.x>111.25&&pos.x<112.8&&pos.z<47.66&&pos.z>46&&pos.y<2.16)ignite(s,pos,emit)
 if(kind==='steamPipe')vent(s,emit)
 const roll=kind==='roll',last=s.damage?.[id],level=(last?.level||0)+1
 const heavy=['pump','double','rotation','eagle','rifle','fern','lmg','lever','revolver','grenade','m82'].includes(a.id)||a.id==='bar'&&a.alt||a.staerke>=2
 if(b.werkTeil){
  if(heavy&&mat==='wood'||a.staerke>=3)durchbruch(s,b,emit)
  else emit({type:'impact',mat,pos,normal,force:3})
  return
 }
 // Ein Schrotfächer trennt höchstens eine Lage pro Rolle ab.
 const furniture=kippt(b)
 const woodBolt=a.id==='bow'&&(!a.load||a.load==='normal')&&mat==='wood'
 const weak=kind==='pane'?['ashtray','bottle','taser'].includes(a.id):
  !heavy&&!['tip','dive','kick','doorKick','body'].includes(a.id)
 // Ein leichter Treffer hinterlässt einen örtlichen Riss. Bis zum Bruch
 // bleiben Rahmen, Schusslinie und Laufweg vollständig unverändert.
 if(id&&!last&&anbruch(b)&&weak){
  if(woodBolt)steckbolzen(s,b,pos,normal)
  const wide=b.w>b.d
  s.damage[id]={level:0,at:s.t,from:1,
   u:clamp(((wide?pos.x-b.x:pos.z-b.z)/Math.max(b.w,b.d)), -.5,.5),
   v:clamp((pos.y-b.y)/b.h,-.5,.5)}
  sound(emit,mat,pos)
  emit({type:'impact',id:a.id,kind,pos,mat,force:2,normal,damageId:id})
  return
 }
 const canTip=!furniture||(heavy||a.id==='tip'||kind==='chair'||last?.level===0)&&!occupiedSweep(s,b)
 const tear=!b.protectedBy&&!b.brand&&canTip&&id&&(kind!=='bin'||a.id==='grenade')&&
   (roll?heavy&&level<=2&&last?.at!==s.t:!last?.level||kind==='flask'&&last.level===1)
 if(b.brand&&!last&&(a.load==='fire'||a.load==='dragon'||a.id==='flamer'||
    a.staerke>=(b.brand==='tank'?3:2)))anzuenden(s,b,emit)
 if(tear){
  const from=roll?damageScale(s,b):1
  const h=s.damage[id]={level,at:s.t,from}
  if(s.hof&&(b.typ88||b.steg86||b.stufe84))stadtbruch88(s,b,emit)
  if(s.hof&&(b.art==='kiste'||b.leitung84)&&(a.staerke>=2||a.id==='flamer'||a.id==='grenade'||['brand','fire','dragon'].includes(a.load)))h.brand83=true
  if(kind==='chair')h.slide=gleitweg(s,b)
  if(kind==='can')anrollen(s,b,a.src||{x:b.x+normal.x,z:b.z+normal.z},heavy?5.2:3.8)
  if(kind==='flask')h.level=2
  if(kind==='sdoor'){
   Object.assign(s.sw.doors[b.door],{open:1,ziel:1,used:true})
   if(s.sw.griff?.id===b.door)delete s.sw.griff
  }
  if(kind==='kipptisch')for(const o of fixtures(s)){
   if(o.support!==id||s.damage[o.damageId]?.level===2)continue
   const loose=s.damage[o.damageId]
   if(loose&&(loose.y<b.high-.03||Math.abs(loose.x-b.x)>b.w/2||Math.abs(loose.z-b.z)>b.d/2))continue
   // Der Gegenstand gleitet von der Hochkante weg.
   anrollen(s,o,{x:o.x,z:o.z+b.fall},1.8)
  }
  // Tinte gehört zum getroffenen Objekt. Nach dem Bruch schwebt keine
  // alte Markierung in der Tür. Geborgene Bolzen landen auf der Schwelle.
  if(s.marks.length)s.marks=s.marks.filter(m=>m.id!==id)
  if(mat==='wood')for(const bolt of s.bolts){
   if(Math.abs(bolt.x-b.x)<=b.w/2+.003&&Math.abs(bolt.z-b.z)<=b.d/2+.003&&Math.abs(bolt.y-b.y)<=b.h/2+.003){
    bolt.loose={time:s.t,id,v:0};bolt.ny=1;bolt.nx=bolt.nz=0
   }
  }
  if(kind==='steamLine'){
   if(s.clouds.length>=8)s.clouds.shift()
   const steam=b.art==='druck'?
    {x:b.x+1.18*b.nx,y:b.y-.54,z:b.z+1.18*b.nz,until:s.t+7,steam:true}:
    {x:b.x+(b.w<b.d?1.18:0),y:b.y,z:b.z+(b.w>b.d?1.18:0),until:s.t+7,steam:true}
   s.clouds.push(steam)
  }
  if(auswurf(b)){
   const y=kind==='brause'?b.y-2.1:b.y+.45
   if(s.clouds.length>=8)s.clouds.shift()
   s.clouds.push({x:b.x,y,z:b.z,until:s.t+(kind==='loescher'?5:kind==='brause'?6:3.5),steam:true})
   notice(s,{x:b.x,y:y-.7,z:b.z},14,true)
  }
  if(furniture||['fuellung','sdoor','shelf','schirm','screen','flask','pane','lamp'].includes(kind)||b.dive)notice(s,{x:pos.x,y:b.low,z:pos.z},s.flags['quiet_'+id]?2:b.dive?19:11,true)
  emit({type:'damage',id,kind:kind==='schirm'?'monitor':kind==='shelf'?'regal':kind,level:h.level,pos,normal})
  if(b.hofBruch)emit({type:'boom',pos,mat,normal,klasse:2,ball:.82,id:'bruch'})
  const bruch=b.hofBruch?(mat==='metal'?'metal':'concrete'):b.hofHolz?(b.art==='holztuer'?'doorKick':'furnitureBreak'):sounds[kind]
  sound(emit,s.flags['quiet_'+id]?'latch':b.art==='luefter'?'metal':bruch,pos,kind==='waterLine'?'water':kind==='steamLine'?'steam':level)
 }else if(cosmetic)sound(emit,mat,pos)
 if(tear||cosmetic)emit({type:'impact',id:a.id,alt:!!a.alt,kind,pos,mat,force:heavy?6:3,normal,damageId:id})
 if(woodBolt&&!tear)steckbolzen(s,b,pos,normal)
 if(!cosmetic||tear||last||b.brand&&s.damage[id]||furniture||kind==='bin'||b.dynamic||b.gate||b.requires||!kind&&!b.floor||
    ['grenade','ashtray','bottle','bow'].includes(a.id))return
 if(s.marks.length>=32)s.marks.shift()
 const mark={x:pos.x,y:pos.y,z:pos.z,nx:normal.x,ny:normal.y,nz:normal.z,mat}
 if(id)mark.id=id
 if(a.id==='nail'&&mat==='wood')mark.effect='nail'
 s.marks.push(mark)
}
export function blastDamage(s,src,emit,reach=5.3,staerke=3,teile){
 if(s.hof)trichter88(s.hof,src,reach,staerke)
 // Die vorderste Scheibe hält die Druckwelle dieses Wurfs noch zurück.
 const hits=[]
 for(const base of s.hof?werkhof.bruch:s.op?editions[s.op].breakables:breakables){
  if(teile?.includes(base.damageId))continue
  const b=obstacle(s,base)
  if(!b)continue
  // Am Glas sitzt der erste freie Punkt etwas innerhalb des vorspringenden Rahmens.
  const nearest=(v,lo,hi)=>clamp(v,lo,hi)*.8+(lo+hi)*.1
  const target=b.left==null?
   {x:nearest(src.x,b.x-b.w/2,b.x+b.w/2),y:nearest(src.y,b.y-b.h/2,b.y+b.h/2),z:nearest(src.z,b.z-b.d/2,b.z+b.d/2)}:
   {x:nearest(src.x,b.left,b.right),y:nearest(src.y,b.low,b.high),z:nearest(src.z,b.back,b.front)}
  if(b.kind==='roll'){target.x=b.x;target.z=b.z}
  const d=len(src,target)
  if(d>reach+b.w/2||d<1e-6)continue
  const hit=wall(s,src,{x:(target.x-src.x)/d,y:(target.y-src.y)/d,z:(target.z-src.z)/d},d+.01)
  if(hit.body?.damageId===b.damageId&&hit.d<reach)hits.push(hit)
 }
 // Kleine Geschosse können Glas brechen. Die volle Wirkung auf Behälter
 // und Tanks ist für schwere Sprengladungen reserviert.
 // Unterlagen vor losen Teilen auswerten, unabhängig von der Baureihenfolge.
 hits.sort((a,b)=>Number(kleinteil(a.body))-Number(kleinteil(b.body))||
  (a.body.damageId<b.body.damageId?-1:1))
 for(const hit of hits){
  // Die kurzen Wellen einer Patrone tragen höchstens eine Lage je Objekt ab.
  if(teile){
   if(teile.length>=128||teile.includes(hit.body.damageId))continue
   teile.push(hit.body.damageId)
  }
  impact(s,hit,{id:staerke>=3?'grenade':'explosive',staerke,src},emit,false)
 }
}

const brandstellen=new WeakMap()
function brennbar(s){
 const liste=fixtures(s)
 if(!brandstellen.has(liste))brandstellen.set(liste,liste.filter(b=>b.brand))
 return brandstellen.get(liste)
}
function anzuenden(s,b,emit){
 const id=b.damageId
 if(s.damage[id])return
 s.damage[id]={level:1,at:s.t,from:1}
 if(s.marks.length)s.marks=s.marks.filter(m=>m.id!==id)
 const pos=brandpunkt(b)
 sound(emit,b.brand==='tank'?'steam':'rollTear',pos)
 notice(s,pos,10,true)
}
// Die Weltuhr läuft auch in Zeitlupe nur einmal weiter. Ein Folgetreffer
// setzt weder die Warnfrist zurück noch kann er ein Wrack erneut zünden.
export function folgebrand(s,emit,explosion){
 // Jede Quelle kommt höchstens einmal pro Weltschritt an die Reihe.
 // Neu entzündete Nachbarn haben immer ihre eigene volle Warnfrist.
 let budget=8
 for(const b of brennbar(s)){
  const hit=s.damage[b.damageId]
  if(hit?.level!==1||s.t-hit.at+1e-8<branddauer(b))continue
  if(budget--<=0)break
  hit.level=2
  hit.at=s.t
  const pos=brandpunkt(b)
  if(b.brand==='tank'){
   // Erst den endgültigen Zustand setzen, dann die Welle vor der
   // Karosserie auslösen. Die Rückseite bleibt abgeschirmt.
   explosion(pos,{...pos,x:pos.x+.09})
   continue
  }
  // Papier schwelt ohne eigene Explosion. Nur offen nebeneinander
  // liegende Ballen geben das Feuer an der gemeinsamen Kante weiter.
  for(const q of brennbar(s)){
   if(q.brand!=='papier'||s.damage[q.damageId]||len(b,q)>2.5)continue
   const y=Math.min(b.high,q.high)-.15
   const start={x:b.x,y,z:q.z>b.z?b.front+.01:b.back-.01}
   const d=len(start,q)
   if(!d)continue
   const other=wall(s,start,{x:(q.x-start.x)/d,y:(q.y-y)/d,z:(q.z-start.z)/d},d)
   if(other.body?.damageId===q.damageId&&other.d<.65)anzuenden(s,q,emit)
  }
 }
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

const fixtures=s=>s.hof?[]:s.op?editions[s.op].breakables:breakables
const occupiedBy=(s,v)=>[s.p,...s.enemies].some(p=>p.hp>0&&overlaps(v,p.x,p.y,p.z,.334,p.crouch?1.1:1.78))
function occupiedSweep(s,b){
 for(let n=1;n<=8;n++)if(occupiedBy(s,klappKoerper(s,b,n/8)))return true
 return false
}
export function einrichtungZiele(s){
 const targets=[]
 for(const b of fixtures(s)){
  if(!bedienbar(b)||s.damage[b.damageId]?.level||Math.abs(b.y-s.p.y)>2.52||Math.abs(s.p.x-b.x)+Math.abs(s.p.z-b.z)>5.4)continue
  const x=clamp(s.p.x,b.left,b.right),z=clamp(s.p.z,b.back,b.front)
  const text=b.kind==='fuellung'?(s.p.speed>4?'Tür aufstossen':'Tür leise öffnen'):b.kind==='loescher'?'Pulver freisetzen':b.kind==='kippakte'?'Schrank kippen':'Tisch umwerfen'
  targets.push(['objekt-'+b.damageId,[x,b.kind==='kipptisch'?b.high:b.y,z],text])
 }
 return targets
}
export function bedieneEinrichtung(s,target,emit){
 if(!target.key.startsWith('objekt-'))return false
 const b=fixtures(s).find(b=>'objekt-'+b.damageId===target.key)
 if(!b||s.damage[b.damageId]?.level)return false
 if(!auswurf(b)&&occupiedSweep(s,b)){
  emit({type:'hint',text:'Schwenkbereich belegt'});return true
 }
 if(b.kind==='fuellung')s.flags[(s.p.speed>4?'fast_':'quiet_')+b.damageId]=true
 impact(s,{body:b,at:target.pos},{id:'tip'},emit,false)
 return true
}
// Ein Nachzügler im Schwenkbereich hält den Körper an Ort und Stelle.
// Der nächste Takt setzt die Bewegung ohne zweiten Impuls fort.
export function updateEinrichtung(s,dt,emit){
 for(const b of fixtures(s)){
  const hit=s.damage[b.damageId]
  if(!hit?.level)continue
  if(kleinteil(b)){bewegeTeil(s,b,hit,dt,emit);continue}
  if(!kippt(b)&&b.kind!=='fuellung')continue
  if(s.t-hit.at>(b.kind==='chair'?.8:klappZeit(s,b))+dt||!kippt(b)&&!scharnier(s,b))continue
  if(occupiedBy(s,klappKoerper(s,b)))hit.at=Math.min(s.t,hit.at+dt)
 }
}

// Der Weg des Stuhls wird einmal gegen die drei Kanten vor der Lehne
// gemessen. Danach hängt die Pose nur noch von der Spieluhr ab.
function gleitweg(s,b){
 const v={x:0,y:0,z:b.fall},edge=b.z+b.fall*(b.d*.5+.001)
 let free=b.h+.68
 for(const k of [-.49,0,.49]){
  const p={x:b.x+k*b.w,y:b.low+.24,z:edge}
  free=Math.min(free,wall(s,p,v,free,undefined,false,b.damageId).d)
 }
 return clamp(free-b.h-.025,0,.65)
}
function anrollen(s,b,from,speed){
 const q=s.damage[b.damageId],p=q?.x!=null?q:b
 const dx=p.x-from.x,dz=p.z-from.z,d=Math.hypot(dx,dz)
 s.damage[b.damageId]={at:s.t,from:1,level:1,x:p.x,y:p.y,z:p.z,
  vx:d?speed*dx/d:0,vz:d?speed*dz/d:speed,vy:.48,spin:0,rest:false}
}
function bewegeTeil(s,b,h,dt,emit){
 if(h.level===2||h.rest)return
 const id=b.damageId,koerper=kleinkoerper(s,b)
 const speed=Math.hypot(h.vx,h.vz),age=s.t-h.at
 const dropped=b.support&&s.damage[b.support]?.level?b.support:null
 if(speed>.001){
  const dir={x:h.vx/speed,y:0,z:h.vz/speed},d=Math.min(dt*speed,Math.max(0,3.85-h.spin*b.w*.5))
  const radius=(Math.abs(dir.x)*koerper.w+Math.abs(dir.z)*koerper.d)*.5
  const hit=wall(s,h,dir,d+radius,undefined,false,id,dropped)
  const weg=Math.max(0,hit.d-radius)
  h.x+=dir.x*weg;h.z+=dir.z*weg
  h.spin+=weg/(b.w*.5)
  if(hit.body||d<dt*speed){h.vx=h.vz=0;if(hit.body)sound(emit,'metal',hit.at)}
 }
 h.vy-=dt*15
 const radius=koerper.h*.5,down={x:0,y:-1,z:0}
 const hit=wall(s,h,down,radius+Math.max(0,-h.vy*dt)+.006,undefined,false,id,dropped)
 if(!hit.body||h.vy>0){h.y+=dt*h.vy;return}
 h.y=hit.at.y+radius
 if(b.kind==='flask'&&h.vy<-1.3){
  impact(s,{body:koerper,at:hit.at},{id:'floor'},emit,false)
  return
 }
 const f=Math.max(0,1-dt*6.8/Math.max(speed,.001))
 h.vx*=f;h.vz*=f
 if(h.vy<-1.3)sound(emit,'metal',hit.at)
 h.vy=h.vy<-1.3?-h.vy*.23:0
 if(age>.2&&speed<.04&&!h.vy){
  h.vx=h.vz=0;h.rest=true
 }
}
