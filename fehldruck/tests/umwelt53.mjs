import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {shot,fly,notice} from '../combat.js'
import {makeGun,current,updateWeapons} from '../weapons.js'
import {restore} from '../save.js'
import {vec,wall,len,eyes,stand} from '../space.js'
import {karte} from '../swiss-karte.js'
import {sensor} from '../spezial120.js'
import {trennwaende142} from '../trennwand142.js'
import {verbinde138,schritt138} from '../technik138.js'
import {befehle,befehl,gueltig} from '../umwelt53.js'
import {umweltbild53} from '../umweltbild53.js'
import {gesperrt,oeffnen} from '../swiss-wege.js'
import {branddauer142} from '../wetter142.js'
import {spruehen53} from '../film53.js'
import {loeschen142} from '../feld142.js'
const feuer={fire:true,pressed:true},leer=()=>{}
let staende=0
function probe(id,op='tower'){
 const s=newGame(false,op),w=s.w,alle=[]
 if(op==='tower'){
  s.t=s.uiTime=5;s.startSide='pistol';s.startGuns=[id,'pump']
  w.slots=[s.startSide,...s.startGuns].map(makeGun)
  w.slot=1
 }else w.slots[w.slot]=makeGun(id)
 const g=current(w),emit=e=>alle.push(e)
 const dt=1/120
 function tick(i={},n=1){
  for(let j=0;j<n;j++){
   s.t+=dt;s.uiTime=s.t
   updateWeapons(s,j?{fire:i.fire,aim:i.aim}:i,dt,e=>e.type==='shot'?shot(s,e,emit):emit(e))
   fly(s,dt,emit)
  }
 }
 function real(i={},n=1){while(n-->0)step(s,i,dt,emit)}
 function laden(){
  assert(gueltig(s))
  const k=restore(JSON.stringify(s),s.op)
  assert(k,id+' '+s.t)
  assert.deepEqual(current(k.w),current(w));staende++
  return k
 }
 function wahl(key,n=1){
  while(n-->0){
   assert(befehle(s,g).some(([k])=>k==='welt'+key))
   assert(befehl(s,g,'welt'+key,emit))
  }
 }
 return {s,w,g,tick,real,alle,laden,wahl}
}
function bild(s){
 let n=0
 umweltbild53(s,{put:(_, ...v)=>{assert(v.every(Number.isFinite));n++},
  line:(a,b)=>{assert(Number.isFinite(len(a,b)));n++}})
 assert(n>0)
}
for(const art of [1,2]){
 const {s,wahl,real,laden}=probe('gletscher')
 wahl('Bau',art)
 s.p.pitch=-.28;real({fire:true},101)
 assert.equal(s.stege53.length,1);assert.equal(s.stege53[0].teile.length,10)
 bild(s)
 const k=laden()
 k.stege53[0].teile[0].w=90
 assert(!gueltig(k))
 real({z:1},160)
 assert(s.p.z<40.5)
 assert(art===1?s.p.y>1.2:s.p.y>.06&&s.p.y<.07)
 laden()
 if(art===1){
  // Ein Steg auf der fertigen Rampe trägt über den tiefer liegenden Gang.
  real({z:1},10);wahl('Bau');real({fire:true},101);real({z:1},128)
  assert(s.p.ground&&s.p.z<37&&s.p.y>1.3);laden()
 }
 s.t+=20;schritt138(s,1/120);assert(!s.stege53.length)
}
{
 const {s,wahl,tick}=probe('gletscher','swiss04')
 const b=karte(s.op).solids.find(b=>b.door!=null&&b.damageId)
 const yaw=b.d>b.w?Math.PI/2:0,v=vec(yaw)
 Object.assign(s.p,{x:b.x-v.x*1.29,y:b.y-1.22,z:b.z-v.z*1.29,yaw,pitch:-.13})
 assert(!gesperrt(s,b.door))
 wahl('Bau',3);tick(feuer,12)
 assert(gesperrt(s,b.door));assert(!oeffnen(s,b.door));bild(s)
 s.t+=13;tick();assert(oeffnen(s,b.door))
}
for(const art of [1,2]){
 const {s,g,w,real,laden,wahl}=probe('gaemse')
 wahl('Zug',art)
 s.p.pitch=.66;real(feuer)
 assert.equal(w.seil136.art,art===1?'pendel':'fassade')
 real({x:1},64)
 assert.equal(w.slot,0);assert(s.p.y>.42);laden()
 const n=current(w).mag;real(feuer);assert.equal(current(w).mag,n-1)
 real({},100)
 assert(art===1?s.p.x>29.25:s.p.y>2.68)
 assert(stand(s,s.p.x,s.p.y,s.p.z));laden()
 real({alt:true});assert(!w.seil136);assert.equal(g.mag,1)
}
{
 const {s,wahl,laden}=probe('harpoon'),e=s.enemies[0]
 Object.assign(e,{x:29,y:0,z:41})
 const p={x:29,y:1,z:38}
 verbinde138(s,{koppel138:true},{victim:e,at:eyes(e)},leer)
 verbinde138(s,{koppel138:true},{body:{mat:'concrete'},at:p},leer)
 wahl('Kraft',2)
 schritt138(s,.04);assert.equal(e.z,41)
 wahl('Kraft')
 schritt138(s,.04);const dz=41-e.z
 assert(dz>0)
 wahl('Kraft',2)
 schritt138(s,.04);assert(41-e.z>dz*4)
 laden();wahl('Frei');assert(!s.band138)
}
{
 const {s,wahl,real,laden}=probe('flamer')
 s.p.pitch=-.4;wahl('Film')
 real({fire:true},30);real({fire:true,dx:.02},64)
 assert(s.film53.length>3&&!s.fireZones?.length)
 bild(s);laden();wahl('Zuenden')
 real({},24);assert(!s.fireZones?.length);laden()
 real({},47);assert(s.fireZones.length>0);laden()
 real({},160);assert(!s.film53.length)
}
{
 const {s,wahl,real,laden,tick}=probe('luchs')
 s.p.pitch=-.27;wahl('Kopf')
 for(let i=0;i<4;i++){
  s.p.yaw+=.135
  real(feuer);real({},115)
 }
 const nr=s.linse138.nr
 assert.equal(s.kameras53.length,2)
 real({alt:true});assert.equal(sensor(s).art,'bolzen')
 real({under:true});assert.notEqual(s.linse138.nr,nr);laden()
 real({alt:true});wahl('Kopf',2)
 real(feuer);real({},115)
 const f=s.sensoren53[0]
 notice(s,{x:f.x,y:f.y+.35,z:f.z},3)
 assert.equal(f.ton,s.t)
 tick({},22);assert(f.warn>s.t);bild(s);laden()
 s.t+=51;tick()
 assert(!s.linse138&&!s.kameras53.length&&!s.sensoren53.length)
}
for(const n of [2,4,9]){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0'))
 spruehen53(s,{origin:eyes(s.p),yaw:0,pitch:-1.35,range:7.8,serial:0})
 const q=s.film53[0]
 assert.equal(q.bis,14*branddauer142(s,q))
 assert(n===2?q.bis===14:q.bis<14)
 loeschen142(s,q,1,leer);assert(!s.film53.length)
}
for(const schrank of [false,true]){
 const {s,tick}=probe('saw','swiss02')
 const plan=karte(s.op),b=trennwaende142(plan).find(a=>!!a.schrank53===schrank)
 const r=plan.rooms.find(r=>r.name===b.raum142)
 const yaw=r.z<b.z?Math.PI:0,v=vec(yaw)
 Object.assign(s.p,{x:b.x-v.x*1.1,y:b.y-b.h/2,z:b.z-v.z*1.1,yaw,pitch:Math.atan2(b.h*.5-s.p.eye,1.1-b.d*.5)})
 const wand=()=>wall(s,eyes(s.p),vec(s.p.yaw,s.p.pitch),1.8).body
 assert.equal(wand().kind,'planke142')
 tick(feuer,92)
 assert(s.kerben53[b.planke142].length>=1)
 assert(gueltig(s));bild(s)
 assert(wand()?.kind!=='planke142'||wand()?.ort53!=null)
 s.kerben53[b.planke142].push(130)
 assert(!gueltig(s))
}
console.log('Sechs Umweltwaffen mit Flug, Sprühstrahl, Schnitt, Kameras, Seil und '+staende+' Kontrollpunkten geprüft.')
