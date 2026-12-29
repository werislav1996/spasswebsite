// Feld-Werkstatt. Echte Spieleraktionen, Treffersuche, Modelle und Prüfpunkte.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {shot,fly} from '../combat.js'
import {makeGun,current,updateWeapons,weaponSpec,zoom} from '../weapons.js'
import {restore} from '../save.js'
import {eyes,face} from '../space.js'
import {karte} from '../swiss-karte.js'
import {trennwaende142} from '../trennwand142.js'
import {befehle,befehl,gueltig,zoom53} from '../umbau53.js'
import {messung53} from '../anzeige-feld53.js'
import {roundsOf,loadTypes,reserveOf} from '../munition.js'
import {schussbild,richtungen} from '../streuung.js'
import {kombi53} from '../swiss-waerme.js'
import {schirmkreis} from '../zielbild.js'

const feuer={fire:true,pressed:true},leer=()=>{}
let pruefpunkte=0
function p(id,op='tower'){
 const s=newGame(op==='schwer'?'schwer':false,op==='schwer'?null:op),w=s.w,alle=[]
 if(op==='tower'){
  s.t=s.uiTime=5;s.startSide='pistol';s.startGuns=[id,id==='pump'?'rifle':'pump']
  w.slots=[s.startSide,...s.startGuns].map(makeGun)
  w.slot=1
 }else w.slots[w.slot]=makeGun(id)
 const g=current(w),emit=e=>alle.push(e)
 function tick(i={},n=1){
  for(let j=0;j<n;j++){
   s.t+=1/120;s.uiTime=s.t
   updateWeapons(s,j?{fire:i.fire,aim:i.aim}:i,1/120,e=>e.type==='shot'?shot(s,e,emit):emit(e))
   fly(s,1/120,emit)
  }
 }
 function laden(){
  assert(gueltig(s));const k=restore(JSON.stringify(s),s.op)
  assert(k,id+' '+s.t)
  assert.deepEqual(current(k.w),current(w));pruefpunkte++
  return k
 }
 function bau(key){
  assert(befehle(s,g).some(a=>a[0]===key),key)
  assert(befehl(s,g,key,emit),key)
 }
 return {s,w,g,tick,alle,laden,bau}
}
{
 const {s,w,g,bau,laden}=p('pump')
 const bild=()=>schussbild(s,g,weaponSpec(w))
 const ein=bild()
 assert(!ein.kreis.form)
 for(const form of [1,2]){
  bau('bauForm')
  const a=bild(),b=schirmkreis(a,s.p.yaw,s.p.pitch,58,720)
  assert.equal(a.kreis.form,form)
  assert(form===1?b.A>2*b.B:b.B>2*b.A)
  const rays=richtungen({...a,yaw:0,pitch:0,seed:6,pellets:256})
  const sum=k=>rays.reduce((n,r)=>n+Math.abs(r[k]),0)
  assert(form===1?sum('x')>sum('y')*2:sum('y')>sum('x')*2)
  laden()
 }
 bau('bauForm');assert.deepEqual(bild(),ein)
}
{
 const {s,w,g,bau,tick,laden}=p('m82')
 bau('bauMess');bau('bauHybrid')
 tick({aim:true,optikRad53:.374},120)
 assert(kombi53(s));assert(Math.abs(zoom(w)-zoom53(g))<1e-6)
 assert(Math.abs(zoom(w)-(4+4*.374))<1e-5)
 bau('bauPlus');tick({aim:true},32);assert(Math.abs(zoom(w)-5.896)<1e-5)
 bau('bauMinus');bau('bauSeite');tick({aim:true},32)
 assert(!kombi53(s));assert.equal(zoom(w),1);laden()
 bau('bauSeite');assert(kombi53(s))
 const f=structuredClone(s);current(f.w).bau53.zoom=1.1
 assert(!restore(JSON.stringify(f),s.op))
}
{
 const {s,w,g,bau}=p('intervention','schwer')
 const v=s.schwer142.wagen[0]
 function zielen(){
  const a=eyes(s.p),b=v.box
  s.p.yaw=face(a,b)
  s.p.pitch=Math.atan2(b.y-a.y,Math.hypot(a.x-b.x,a.z-b.z))
 }
 bau('bauMess');zielen()
 const m=messung53(s,g)
 assert(m.besetzt&&m.d>53)
 for(let i=0;i<8;i++)step(s,{aim:true},1/120,leer)
 zielen()
 const n=messung53(s,g)
 assert(n.tempo>2&&n.tempo<8)
 assert(n.punkt.x>v.x+.7)
 Object.assign(s.p,{x:14,y:0,z:157.21,yaw:0,pitch:0})
 bau('bauStativ')
 for(let i=0;i<129;i++)step(s,{aim:true},1/120,leer)
 assert(w.stand53&&w.brace>.95)
 s.p.z=160;step(s,{aim:true},1/120,leer)
 assert(!w.stand53)
}
for(const id of ['m60','m2','pkm','mg42','lmg','mg34','m1919','mag58','rpd']){
 const {g,bau,tick,laden,alle}=p(id)
 const {mag,reserve}=g
 bau('bauGurt');tick(feuer,4);tick({},65)
 const n=alle.filter(e=>e.type==='shot').length
 assert(n&&g.mag===mag&&g.reserve===reserve-n,id)
 laden()
 bau('bauGurt');tick(feuer)
 assert.equal(g.mag,mag-1)
}
{
 const {s,w,g,bau,tick,laden,alle}=p('metalstorm')
 const inventar=()=>loadTypes(g.id).map(k=>reserveOf(g,k)+roundsOf(g).filter(q=>q===k).length+alle.filter(e=>e.type==='shot'&&e.load===k).length)
 const zuvor=inventar()
 for(const [i,n] of [1,2,3,4].entries())for(let j=0;j<n;j++)bau('bauRohr'+i)
 assert.deepEqual(g.bau53.rohre,['hard','fire','explosive','tracer'])
 assert.deepEqual(inventar(),zuvor)
 tick({alt:true});tick(feuer,5);laden();tick({},91)
 assert.deepEqual(alle.filter(e=>e.type==='shot').map(e=>e.load),['hard','fire','explosive','tracer','hard','fire'])
 assert.deepEqual(inventar(),zuvor)
 tick({reload:true},54);assert(w.reload);laden()
 tick({},155);laden()
 tick({},140);assert(!w.reload)
 assert.equal(g.mag,24);assert.equal(roundsOf(g)[0],'explosive')
 tick(feuer,5);tick({},91)
 assert.deepEqual(alle.filter(e=>e.type==='shot').slice(6).map(e=>e.lauf),[2,3,0,1,2,3])
 assert.deepEqual(inventar(),zuvor)
 laden()
 const f=structuredClone(s);current(f.w).bau53.rohre[2]='gas'
 assert(!restore(JSON.stringify(f),s.op))
 bau('bauSerie');assert(!g.bau53.rohre)
 assert.deepEqual(inventar(),zuvor);laden()
}
{
 const {s,g,bau,tick,laden}=p('gotthard')
 const e=s.enemies[0]
 Object.assign(e,{x:s.p.x,y:0,z:s.p.z-4.5})
 bau('bauImpuls');tick(feuer,160);tick()
 assert(g.pause138>s.t&&g.mag===5)
 assert(s.puls53&&e.stun>s.t&&e.disarmed)
 assert(!s.projectiles.some(q=>q.item==='gotthard'))
 laden()
}
{
 const {s,g,tick}=p('gotthard','swiss02'),r=trennwaende142(karte(s.op))[0]
 Object.assign(s.p,{x:r.x,z:r.z+1.83,y:r.y-1.03,ground:true,yaw:0,pitch:-.14})
 tick(feuer,15);assert(!messung53(s,g).durch)
 tick({fire:true},145);assert(messung53(s,g).durch)
}
console.log('Feldteile · 9 Gurtwaffen, Kantenkontakt, Garben, Zielvorhalt, Hybrid, 45°, stufenloser Zoom, Magnetimpuls, Durchschlag, gemischte Kassetten und '+pruefpunkte+' Kontrollpunkte')
