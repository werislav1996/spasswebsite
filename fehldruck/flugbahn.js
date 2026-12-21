// Geschosse führen ihre eigene Flugzeit in Sekunden. Diese Spielwerte beschreiben
// Flugtempo, Fall, Auftrieb am Austritt und sichere Grenzen für Spielstände.
import {solids} from './layout.js'
import {allEditions} from './extras.js'
import {config,validConfig,migrateConfig} from './ausruestung.js'
import {FOKUS} from './fokus.js'
import {GUNS,VARIANTS,takesLoad} from './weapons.js'

const profile=(speed,gravity,lift,maxRange,maxDamage)=>Object.freeze({speed,gravity,lift,maxRange,maxDamage})
export const flightProfiles=Object.freeze({
 bow:profile(52,5.5,.64,90,140),
 nail:profile(69,6.9,.45,38,97),
 rivet:profile(45,8.1,.84,56,157),
 flare:profile(26,4.2,.51,38,28),
 paint:profile(32,4.4,.44,42,34),
 air:profile(26,5,.28,12,9),
 taser:profile(34,1.7,.09,11,0),
 gl:profile(24,12,1.43,65,135),
 sechser:profile(24,12,1.43,65,135),
 rocket:profile(56,.51,.06,110,190)
})
export const flightItem=id=>typeof id==='string'&&Object.hasOwn(flightProfiles,id)
const envelopes=new Map()
// Die ursprüngliche Grenze von 95 m schnitt den erweiterten Kai, den
// Rollenhof und hinter der Werkstatt mehr als die Hälfte des Zugs ab.
export function inMap(s,q){
 const id=s.op||'story'
 let b=envelopes.get(id)
 if(!b){
  const blocks=s.op?allEditions[s.op].solids:solids
  b={left:-5,right:0,back:-5,front:0,top:24}
  for(const a of blocks){
   if(a.dynamic&&id!=='zug')continue
   b.right=Math.max(b.right,a.x+a.w/2+3)
   b.front=Math.max(b.front,a.z+a.d/2+3)
   b.top=Math.max(b.top,a.y+a.h/2+1)
  }
  envelopes.set(id,b)
 }
 return q.x>=b.left&&q.x<=b.right&&q.y>=-2&&q.y<=b.top&&q.z>=b.back&&q.z<=b.front+(id==='zug'?(s.wagenWeg||0):0)
}

const finite=Number.isFinite
const point=p=>p&&[p.x,p.y,p.z].every(finite)
const size=v=>Math.hypot(v.x,v.y,v.z)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const old=new Set(['bow','nail','rivet'])
const thrown=new Set(['grenade','guardGrenade','bottle','ashtray'])
const inside=(x,lo,hi)=>finite(x)&&x>=lo&&x<=hi
const bool=x=>typeof x==='boolean'
const axis=n=>point(n)&&[n.x,n.y,n.z].every(a=>[0,1,-1].includes(a))&&size(n)===1

export function launchBolt(s,a,origin,target){
 const {speed,lift}=flightProfiles[a.id]
 const len=distance(origin,target)
 if(!(len>1e-7))return false
 const v={x:(target.x-origin.x)/len,y:(target.y-origin.y)/len,z:(target.z-origin.z)/len}
 const {x,y,z}=origin
 s.projectiles.push({item:a.id,x,y,z,origin:{x,y,z},vx:v.x*speed,vy:v.y*speed+lift,vz:v.z*speed,
   born:s.t,age:0,damage:a.damage,owner:'player',alt:!!a.alt,range:a.range,
   flight:1,hand:a.hand||'R',direction:v,setup:config(a),variant:a.variant??null,load:a.load??'normal'})
 return true
}
function intact(s,q){
 const id=q.item,p=flightProfiles[id]
 if(q.owner!=null&&q.owner!=='player'||id!=='bow'&&q.owner!=='player')return false
 if(!inside(q.damage,0,1000)||id!=='taser'&&!q.damage||id==='taser'&&q.damage!==0)return false
 if(q.range!=null&&!inside(q.range,1e-9,120))return false
 if(q.origin!=null&&(!point(q.origin)||!inMap(s,q.origin)))return false
 if(['alt','glass','through'].some(k=>q[k]!=null&&!bool(q[k])))return false
 if(q.sheet!=null){
  const a=q.sheet
  if(id!=='rivet'||q.through||!point(a.exit)||!inMap(s,a.exit)||!axis(a.normal)||
   !['wood','paper'].includes(a.mat)||!bool(a.mark)||distance(q,a.exit)>1.67||
   !inside(a.left,1e-9,1.66)||!inside(a.damage,1,q.damage)||!inside(a.range,0,120))return false
 }
 if(id!=='rivet'&&q.through!=null||!old.has(id)&&q.glass!=null)return false
 if(id!=='bow'&&(!q.origin||q.range==null||!bool(q.alt)))return false
 // Alte Pfeile konnten ausserdem ohne Besitzer, Startpunkt und Restweg
 // unterwegs sein. Keine nachträgliche Gutschrift für unbekannte Herkunft.
 if(q.flight===undefined)return old.has(id)&&q.setup==null&&q.direction==null&&(q.age==null||inside(q.age,0,4))
 if(q.flight!==1||q.owner!=='player'||!q.origin||!q.range||!bool(q.alt)||q.hand!=='R'||
    q.load!=='normal'||!validConfig({id},q.variant,q.setup)||!point(q.direction)||
    Math.abs(size(q.direction)-1)>1e-6||!validClock(s,q,4))return false
 const d=q.direction,age=q.age
 // Ein Schuss darf im selben Schritt wie sein Entstehen schon bewegt
 // worden sein. Die Positionsprobe schliesst eine frei versetzte Bahn aus.
 const span=age+1/60
 if(Math.abs(q.vx-d.x*p.speed)>.001||Math.abs(q.vz-d.z*p.speed)>.001||
    Math.abs(q.vy-(d.y*p.speed+p.lift-age*p.gravity))>p.gravity/60+.001||
    distance(q.origin,q)>span*(p.speed+p.lift+p.gravity*span/2)+.08)return false
 if(q.range>p.maxRange+.001||q.damage>p.maxDamage)return false
 if(!old.has(id)){
  if(q.alt&&id!=='paint'&&id!=='flare')return false
  if(q.damage!==(id==='paint'&&q.alt?21:p.maxDamage))return false
 }
 // Seitlicher Versatz ist auch nach einem Durchschuss unzulässig.
 const dx=q.x-q.origin.x,dz=q.z-q.origin.z
 if(Math.abs(dx*d.z-dz*d.x)>.002||dx*d.x+dz*d.z<-.001)return false
 return true
}
// Übernahme nur auf der eingelesenen Kopie und vor der normalen Prüfung.
// Pfeile der ältesten Ausgabe können weder Ursprung noch Besitzer belegen.
export function migrateFlights(s){
 if(!Array.isArray(s.projectiles))return false
 for(const q of s.projectiles){
  if(!q||!flightItem(q.item)||q.flight!==1)continue
  if(q.age==null)q.age=Math.max(0,s.t-q.born)
  if(!validConfig({id:q.item},q.variant,q.setup)){
   const c=migrateConfig(q.item,q.variant,q.setup)
   if(!c)return false
   q.setup=c
  }
 }
 return true
}
function validClock(s,q,max){
 const elapsed=s.t-q.born
 // Beim Aktivieren und Beenden kann eine einzelne Welttaktgrenze
 // zwischen Geburt, Schritt und Sicherung liegen.
 return inside(q.age,0,max)&&elapsed>=-.001&&q.age>=elapsed-.018&&
   q.age<=(q.owner==='guard'?elapsed:elapsed/FOKUS.rate)+.035
}
export const bulletSpeed=120
export const instant=new Set(['pistol','compact','eagle','revolver','mp','mp5','uzi','carbine','sg550','akm',
 'lmg','rifle','m82','lever','double','pump','rotation','shield'])
const service=new Set(['pistol','mp','compact','carbine','revolver','lever','lmg','rifle','pump','double'])
const position=({x,y,z})=>({x,y,z})
// Eine Patrone belegt genau einen Platz in der Simulation. Schrotkörner
// behalten ihre Richtungen und können zu verschiedenen Zeiten eintreffen.
export function launchSalvo(s,a,vectors,guard){
 if(!vectors.length)return
 const origin=position(a.origin)
 const rays=vectors.map((v,index)=>({...origin,direction:position(v),damage:a.damage,index}))
 const q={flight:2,item:a.id,origin,born:s.t,age:0,range:a.range,damage:a.damage,
  owner:guard?'guard':'player',hand:a.hand||'R',rays}
 if(guard)Object.assign(q,{shooter:guard.id,boss:guard.kind==='boss',passed:false})
 else Object.assign(q,{alt:!!a.alt,setup:config(a.variant==='kurier'?{...a,silencer:false}:a),variant:a.variant??null,load:a.load||'normal',
  silent:!!a.silent,ruhig:!!a.ruhig})
 s.projectiles.push(q)
 return q
}
function validSalvo(s,q){
 if(!point(q.origin)||!inMap(s,q.origin)||!finite(q.born)||!validClock(s,q,145/bulletSpeed)||
    !inside(q.range,.001,145)||q.age*bulletSpeed>=q.range+.001||
    !Array.isArray(q.rays)||!q.rays.length||!instant.has(q.item))return false
 const id=q.item,guard=q.owner==='guard'
 let count
 if(guard){
  const e=Number.isInteger(q.shooter)&&s.enemies[q.shooter]
  if(!e||!service.has(id)||q.boss!==(e.kind==='boss')||q.hand!=='R'||!bool(q.passed)||
    q.range>90||!inside(q.damage,1,22)||q.setup!=null||q.load!=null)return false
  count=id==='double'?7:id==='pump'?5:1
 }else{
  if(q.owner!=='player'||q.shooter!=null||!validConfig({id},q.variant,q.setup)||
     !bool(q.alt)||!bool(q.silent)||!bool(q.ruhig)||!['R','L'].includes(q.hand)||
     q.hand==='L'&&!q.setup.akimbo||!['normal','hard','soft'].includes(q.load)||
     q.load!=='normal'&&!takesLoad(id))return false
  const spec=VARIANTS[q.variant]||GUNS[id],soft=q.load==='soft'
  if(!spec||q.range>spec.range*(soft?.78:1)+.001||q.damage!==(soft?Math.ceil(spec.damage*.71):spec.damage))return false
  count=spec.pellets*(id==='double'&&q.alt?2:1)
 }
 let prior=-1
 return q.rays.length<=count&&q.rays.every(r=>{
  if(!point(r)||!inMap(s,r)||!point(r.direction)||Math.abs(size(r.direction)-1)>1e-6||
    !Number.isInteger(r.index)||r.index<=prior||r.index>=count||!inside(r.damage,1,q.damage))return false
  prior=r.index
  if(r.through!==undefined&&(guard||r.through!==true||!takesLoad(id))||!r.through&&r.damage!==q.damage)return false
  if(r.sheet!=null){
   const a=r.sheet
   if(guard||r.through||!takesLoad(id)||!point(a.exit)||!axis(a.normal)||!bool(a.mark)||
      !['paper','wood'].includes(a.mat)||!inside(a.left,.000001,1.125)||
      !inside(a.damage,1,r.damage)||!inside(a.range,0,q.range))return false
   for(const k of ['x','y','z'])if(Math.abs(a.exit[k]-r[k]-r.direction[k]*(a.left-.004))>.001)return false
  }
  for(const k of ['x','y','z'])if(Math.abs(r[k]-q.origin[k]-r.direction[k]*q.age*bulletSpeed)>.001)return false
  return true
 })
}
// Maximal ein Wurfbestand von 24, dazu Schüsse aus zwei Händen bei
// kürzestem MP-Intervall und je ein voller Fünferstoss pro Wachposten.
// Die Grenzen betreffen Sicherungen, niemals den Effektspeicher.
const playerLimit=2*Math.ceil(145/bulletSpeed/.045)
export function validProjectiles(s,xyz){
 if(!Array.isArray(s.enemies)||!Array.isArray(s.projectiles)||s.projectiles.length>24+playerLimit+6*s.enemies.length)return false
 const guards=new Map()
 let thrownCount=0,own=0
 return s.projectiles.every(q=>{
  if(q?.flight===2){
   if(!validSalvo(s,q))return false
   if(q.owner==='player')return ++own<=playerLimit
   const n=1+(guards.get(q.shooter)||0)
   guards.set(q.shooter,n)
   return n<=6
  }
  if(!point(q)||![q.vx,q.vy,q.vz,q.born].every(finite)||q.born>s.t+.001)return false
  if(flightItem(q.item)){
   const p=flightProfiles[q.item]
   const maximum=q.flight?p.speed+p.lift+p.gravity*(q.age+.018):120
   return ++own<=playerLimit&&size({x:q.vx,y:q.vy,z:q.vz})<=maximum+.001&&inMap(s,q)&&intact(s,q)
  }
  if(++thrownCount>24||Math.hypot(q.vx,q.vy,q.vz)>120||!thrown.has(q.item)||q.flight!=null||q.sheet!=null||q.origin!=null||
     !(xyz?xyz(q):inMap(s,q))||!Number.isInteger(q.bounces)||q.bounces<0||q.bounces>2)return false
  if(q.item==='guardGrenade')return q.owner==='guard'&&Number.isInteger(q.shooter)&&!!s.enemies[q.shooter]
  return q.owner==null||q.owner==='player'
 })
}
