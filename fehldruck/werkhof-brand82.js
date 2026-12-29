// Zeitlich und räumlich begrenzte Brandstellen. Ein Wrack ist nach der
// Bergung des Fahrzeugs nur noch flaches Blech, kein neuer Wegblocker.
import {clear,len,eyes,sound,wall} from './space.js'
import {hurt,active,injure} from './combat.js'
import {blastDamage} from './environment.js'
import {werkhof} from './werkhof-plan.js'

const trafos=werkhof.bruch.filter(b=>b.hofBruch&&b.art==='trafo')
const erfasst=new WeakSet()
const unten={x:0,y:-1,z:0}
export const wrackLimit=10
function brand(h,v,y,art,wasser=false){
 const w=h.wracks??=[]
 if(w.length>=wrackLimit)w.shift()
 w.push({x:v.x,z:v.z,y,art,wasser,yaw:v.yaw||0,ab:h.zeit,bis:h.zeit+(wasser?6:32),
  impuls:h.zeit+1.8,naechster:h.zeit+.3,quelle:v.hofWaffe||'sonstige'})
}
function hitze(s,b,knall,emit){
 const src={x:b.x,y:b.y+1,z:b.z},r=knall?5.25:2.75
 if(knall){
  sound(emit,'explode',src,{klasse:2})
  emit({type:'boom',pos:src,klasse:2,id:'nachbrand',ball:2.2,mat:'metal'})
  blastDamage(s,src,emit,r,2)
 }
 if(s.hof.phase!=='welle')return
 for(const e of [s.p,...s.enemies]){
  if(e!==s.p&&(!active(s,e)||e.friendly||e.protected||e.civilian||e.abgerechnet))continue
  const p=eyes(e),d=len(p,src)
  if(d>=r||!clear(s,src,p))continue
  const wert=Math.ceil((knall?64:10)*(1-d/r))
  if(e===s.p)hurt(s,wert,src,emit)
  else injure(s,e,wert,p,knall?'grenade':'flamer',emit,{owner:'player',hofWaffe:b.quelle,
   source:src,environment:true,explosive:knall,druck:wert})
 }
}
export function nachbrand(s,emit){
 const h=s.hof
 for(const v of h.wagen)if(!v.hp&&v.hofWaffe&&!erfasst.has(v)){
  erfasst.add(v)
  const y=v.y>2?wall(s,v,unten,v.y+1).at.y:v.y
  brand(h,v,Math.max(0,y),v.kind,v.front==='Kanal')
 }
 for(const b of trafos){
  const q=s.damage[b.damageId]
  if(q?.level&&!erfasst.has(q)){
   erfasst.add(q)
   if(!q.geborgen)brand(h,b,0,'trafo')
  }
 }
 const w=h.wracks
 if(!w)return
 for(let i=w.length-1;i>=0;i--){
  const b=w[i]
  if(h.zeit>=b.bis){w.splice(i,1);continue}
  if(b.wasser||h.zeit-b.ab>=9)continue
  const knall=b.impuls!=null&&h.zeit>=b.impuls
  if(!knall&&h.zeit<b.naechster)continue
  if(knall)b.impuls=null
  b.naechster=h.zeit+.55
  hitze(s,b,knall,emit)
 }
}
