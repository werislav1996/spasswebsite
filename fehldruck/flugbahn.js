// Die Geschossuhr läuft in Weltschritten. Diese Spielwerte beschreiben
// Flugtempo, Fall, Auftrieb am Austritt und sichere Grenzen für Spielstände.
import {solids} from './layout.js'
import {allEditions} from './extras.js'
import {config,validConfig} from './ausruestung.js'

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
   born:s.t,damage:a.damage,owner:'player',alt:!!a.alt,range:a.range,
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
 if(q.flight===undefined)return old.has(id)&&q.setup==null&&q.direction==null
 if(q.flight!==1||q.owner!=='player'||!q.origin||!q.range||!bool(q.alt)||q.hand!=='R'||
    q.load!=='normal'||!validConfig({id},q.variant,q.setup)||!point(q.direction)||
    Math.abs(size(q.direction)-1)>1e-6||!inside(s.t-q.born,-.001,4))return false
 const d=q.direction,age=s.t-q.born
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
export function validProjectiles(s,xyz){
 if(!Array.isArray(s.projectiles)||s.projectiles.length>24)return false
 return s.projectiles.every(q=>{
  if(!point(q)||![q.vx,q.vy,q.vz,q.born].every(finite)||q.born>s.t+.001||
     Math.hypot(q.vx,q.vy,q.vz)>120)return false
  if(flightItem(q.item))return inMap(s,q)&&intact(s,q)
  if(!thrown.has(q.item)||q.flight!=null||q.sheet!=null||q.origin!=null||
     !(xyz?xyz(q):inMap(s,q))||!Number.isInteger(q.bounces)||q.bounces<0||q.bounces>2)return false
  if(q.item==='guardGrenade')return q.owner==='guard'&&Number.isInteger(q.shooter)&&!!s.enemies[q.shooter]
  return q.owner==null||q.owner==='player'
 })
}
