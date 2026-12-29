// Welt, Kameras, Magazinbilanz und Speicherstände ohne Renderer.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {shot,fly} from '../combat.js'
import {makeGun,current,updateWeapons} from '../weapons.js'
import {restore} from '../save.js'
import {vec,wall,len,eyes,stand} from '../space.js'
import {karte} from '../swiss-karte.js'
import {sensor} from '../spezial120.js'
import {trennwaende142} from '../trennwand142.js'
import {verbinde138,schritt138} from '../technik138.js'
import {fireZone} from '../wirkung.js'
let staende=0
const feuer={fire:true,pressed:true},leer=()=>{}
function probe(id,op='tower'){
 const s=newGame(op==='schwer'?'schwer':false,op==='schwer'?null:op),w=s.w,alle=[]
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
  const k=restore(JSON.stringify(s),s.op)
  assert(k,id+' '+s.t)
  assert.deepEqual(current(k.w),current(w));staende++
  return k
 }
 return {s,w,g,tick,real,alle,laden}
}
for(const n of [1,3,6]){
 const {s,w,g,real,alle,laden}=probe('metalstorm')
 for(let i=0;i<3&&(g.salven142||3)!==n;i++)real({alt:true})
 real(feuer);const k=laden()
 real({fire:true},96)
 for(let j=0;j<96;j++)step(k,{fire:true},1/120,leer)
 assert.equal(g.mag,24-n);assert.equal(current(k.w).mag,g.mag)
 assert.deepEqual(alle.filter(q=>q.type==='shot').map(q=>q.lauf),[0,1,2,3,0,1].slice(0,n));laden()
}
{
 const {s,g,tick,laden}=probe('steinwaechter'),e=s.enemies[0]
 Object.assign(e,{x:s.p.x,z:s.p.z-4.5,y:0})
 const hp=e.hp
 tick({under:true});laden();tick({},127)
 assert(e.hp<hp);assert(g.mag<80);assert(g.stand142);laden()
 const f=structuredClone(s);f.turm142.hp=1500
 assert(!restore(JSON.stringify(f),f.op))
}
{
 const {s,g,real,laden,alle}=probe('steinwaechter')
 real({under:true});real({},98);real({alt:true});real({},12)
 assert.equal(sensor(s).art,'turm');laden()
 real({aim:true});assert.equal(sensor(s).fov,32)
 real({fire:true},62)
 const spur=alle.find(a=>a.type==='trace'&&a.stand142)
 assert(spur&&len(spur.start,sensor(s))>.5)
 real({alt:true});real({},10)
 assert(g.mag>0&&g.mag<80);assert(!sensor(s));laden()
 const rest=g.mag
 real({under:true});real({},115)
 assert(!s.turm142&&!g.stand142);assert.equal(g.mag,rest);laden()
}
{
 const {s,g,tick,laden,alle}=probe('gletscher')
 s.p.pitch=-.35
 const boden=wall(s,eyes(s.p),vec(0,-.35),18).at
 fireZone(s,{id:'flamer',boden138:true},boden,leer)
 assert(s.fireZones.length>=2)
 tick(feuer,92)
 assert(!s.fireZones.length)
 const b=s.schaum142[0]
 assert(!stand(s,b.x,b.low,b.z));assert.equal(b.h,1.96)
 const k=laden();k.schaum142[0].right+=10
 assert(!restore(JSON.stringify(k),k.op))
 const e=s.enemies[0];Object.assign(e,{x:s.p.x,y:0,z:s.p.z-1.6})
 s.p.pitch=-.18;tick(feuer,29)
 assert(e.schaumBis142>s.t);assert(alle.some(a=>a.type==='signalHit'&&a.id==='gletscher'))
 laden()
 s.t=b.bis+.01;tick();assert(!s.schaum142.length)
}
{
 const {s,g,tick,laden}=probe('alpenblick')
 s.p.pitch=-.16;tick(feuer,158);tick()
 assert.equal(g.mag,3);assert(!s.anflug142);laden()
}
{
 const {s,g,real}=probe('gaemse','schwer'),v=s.schwer142.wagen[0]
 Object.assign(s.p,{x:v.x,z:v.z+14,yaw:0,pitch:-.013})
 const x=s.p.x,z=s.p.z
 real(feuer);real({},118)
 assert.equal(s.w.seil136.art,'wagen')
 assert(s.p.z<z-6&&s.p.x>x+1)
 real({alt:true});assert(!s.w.seil136);assert.equal(g.mag,1)
}
{
 const {s,tick,w,laden}=probe('sticky')
 s.p.pitch=-.19;tick(feuer);tick({},92)
 s.p.pitch=-.365;tick(feuer);tick({},92)
 for(let j=0;j<4;j++)tick({under:true})
 assert.equal(w.wahl138,-2);laden();tick({},110)
 const [a,b]=s.haft120,e=s.enemies[0]
 Object.assign(e,{x:(a.x+b.x)/2,y:0,z:(a.z+b.z)/2});tick()
 assert(!s.haft120.length);assert(!s.laserpaar142);laden()
}
{
 const {s,g,real,laden}=probe('shield')
 real({under:true});real({},96)
 const strahl=()=>wall(s,{x:s.p.x+.87,y:1,z:s.p.z},vec(0),2).body?.kind
 assert.notEqual(strahl(),'deckschirm')
 real({alt:true});assert.equal(strahl(),'deckschirm');laden()
 real({alt:true});assert.notEqual(strahl(),'deckschirm')
}
{
 const {s,g,real,alle}=probe('gotthard','swiss02')
 const r=trennwaende142(karte(s.op))[0]
 s.energy=200
 Object.assign(s.p,{x:r.x,z:r.z+1.83,y:r.y-1.03,ground:true,yaw:0,pitch:-.14})
 assert.equal(wall(s,eyes(s.p),vec(0,-.14),2).body.kind,'planke142')
 real({fire:true},157);real({slowPress:true});real({},4)
 assert.equal(g.mag,5);assert.equal(sensor(s).art,'durchblick')
 assert(s.lichtbogen142);assert(alle.some(e=>e.action==='through'))
 real({alt:true});assert(!sensor(s))
 assert.notEqual(wall(s,eyes(s.p),vec(0,-.14),2).body?.kind,'planke142')
}
{
 const {s}=probe('harpoon'),e=s.enemies[0],q={koppel138:true}
 Object.assign(e,{x:29,y:0,z:41})
 const p={x:29,y:1,z:38}
 verbinde138(s,q,{victim:e,at:eyes(e)},leer)
 verbinde138(s,q,{body:{mat:'concrete'},at:p},leer)
 for(let j=0;j<142;j++)schritt138(s,1/120)
 assert(e.stun>s.t&&len(p,{...e,y:1})<.82)
 s.abgelegt142=[{x:29,y:0,z:41,gun:makeGun('mp')}]
 verbinde138(s,q,{body:{floor:true},at:{x:29,y:0,z:41}},leer)
 verbinde138(s,q,{body:{mat:'concrete'},at:p},leer)
 for(let j=0;j<142;j++)schritt138(s,1/120)
 assert(s.abgelegt142[0].z<39)
}
console.log(staende+' Kontrollpunkte, Salven, Geschütz, Schaum, Zugseil, Lichtschranke, Schild, Durchschlag und Harpune geprüft')
