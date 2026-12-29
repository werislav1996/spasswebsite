import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,hofEingabe,hofSchritt,starten} from '../werkhof.js'
import {blick,endeLuft,startLuft,wechselLuft88} from '../werkhof-luft.js'
import {flugliste88,ruf88,hintergrund88,flakTreffer88,wartung88,repariere88,zielkarte88,
 flugstand88,ladeFlug88,oberkante88} from '../werkhof-flug88.js'
import {flotte87} from '../werkhof-flotte87.js'
import {flugstand87,ladeFlug87,magazin87} from '../werkhof-flug87.js'
import {flugmodell88} from '../werkhof-flugmodell88.js'
import {triebwerk88} from '../werkhof-flugton88.js'
import {helipad88} from '../werkhof-hqbau84.js'
import {len,dist} from '../space.js'
import {sichern,auspacken} from '../werkhof-stand.js'
import './anwesenheit.mjs'

const {pressKit}=await import('../world-ink.js?flug88')
const feuer={fire:true,pressed:true}
function probe(id){
 const s=werkhofStart(newGame(),31),h=s.hof,events=[],emit=e=>events.push(e)
 Object.assign(s.p,{x:5.33,z:4})
 assert(startLuft(s,id,emit))
 const tick=(i={},dt=1/60)=>hofEingabe(s,i,dt,emit)
 return {s,h,tick,emit,events}
}
assert.equal(flugliste88.length,7)
{
 const {s,h,tick,emit}=probe('predator')
 tick(feuer)
 const q=h.luft.flug
 tick({flug88:2})
 assert.equal(h.luft.art,'ac')
 assert(h.ladungen.includes(q))
 assert.equal(h.systeme.predator.schuss-q.ab,2)
 const root=new THREE.Group(),k=pressKit(root),zeigen=flugmodell88(k,root)
 for(const [j,id] of flugliste88.entries()){
  tick({flug88:j+1})
  const a=h.luft
  assert.equal(a.art,id)
  tick({jump:true,koppeln:true,melee:true})
  assert(a.aussen88&&a.waerme&&a.auto88)
  assert.equal(blick(h).far,700)
  zeigen(s,{})
  assert(root.getObjectByName('Werkhof · '+ruf88(id))?.visible)
  tick({jump:true,koppeln:true})
  zeigen(s,{})
  assert(!root.getObjectByName('Werkhof · '+ruf88(id)).visible)
  assert(!a.aussen88&&!a.auto88)
  const vorher=h.geld
  flakTreffer88(h,a,emit)
  assert(a.zelle88<100)
  const kosten=wartung88(h,id)
  assert.equal(kosten,(100-a.zelle88)*4)
  assert(repariere88(h,id,emit))
  assert.equal(h.geld,vorher-kosten)
  assert.equal(a.zelle88,100)
  assert(!repariere88(h,id,emit))
 }
 assert(!wechselLuft88(s,'unbekannt'))
 assert(endeLuft(s))
 assert(!wechselLuft88(s,'apache'))
 const n=root.children.length
 for(let j=0;j<20;j++){
  tick({},.05);zeigen(s,{motion:j%2===0,low:j%3===0});root.updateMatrixWorld()
 }
 assert.equal(root.children.length,n)
 root.traverse(o=>{
  assert(o.matrixWorld.elements.every(Number.isFinite),o.name)
  if(o.isInstancedMesh){
   assert(o.count<=o.instanceMatrix.count)
   assert(o.instanceMatrix.array.every(Number.isFinite))
  }
 })
 for(const id of flugliste88)assert(root.getObjectByName('Werkhof · '+ruf88(id)).visible,id)
}
for(const id of ['blackhawk','apache','littlebird']){
 const {s,h,tick,emit,events}=probe(id),a=h.luft
 h.maxHp=h.hp=135000
 flakTreffer88(h,a,emit)
 tick({x:1,z:1},.2)
 tick({umbau:true})
 assert(a.aussen88&&h.landeanflug88===id)
 for(let j=0;j<250;j++)tick({},.1)
 assert(dist(a.optik,helipad88)<.11)
 assert(a.optik.y>=helipad88.y&&a.optik.y<=helipad88.y+2)
 assert.equal(events.filter(e=>e.name==='hofKufen88').length,1)
 assert.equal(a.zelle88,100)
 const neu={maxHp:135000,zeit:h.zeit,systeme:{},landeanflug88:id}
 assert(ladeFlug87(neu,flugstand87(h.systeme)))
 assert(ladeFlug88(neu,flugstand88(h.systeme)))
 assert(Number.isFinite(neu.systeme[id].landung88))
 assert(!ladeFlug88({...neu,maxHp:1000},flugstand88(h.systeme)))
 const y=a.optik.y
 tick({umbau:true})
 assert(!h.landeanflug88)
 tick({},.12)
 assert(a.optik.y>y)
}
for(const id of ['a10','littlebird']){
 const {s,h,tick}=probe(id),a=h.luft
 const y=a.optik.y
 for(let j=0;j<220;j++){
  tick({z:1,x:.1},.05)
  assert(a.optik.y>oberkante88(s,a.optik.x,a.optik.z)+1)
 }
 assert(a.optik.y<y)
}
{
 const {h,s,tick,emit}=probe('reaper'),a=h.luft
 starten(s);hofSchritt(s,.01,emit)
 const e=s.enemies[0]
 Object.assign(e,{x:0,y:0,z:-21})
 for(let j=1;j<5;j++)s.enemies.push({...e,x:j*1.3,id:j})
 tick({koppeln:true})
 assert.equal(a.kontakte88.length,4)
 assert.equal(a.kontakte88[0],e)
 e.x+=.37;tick()
 assert(Math.abs(a.x-e.x)<.05)
 tick({inspect:true})
 assert.notEqual(a.kontakte88[0],e)
 h.radarDefekt84=true;tick()
 assert.equal(a.kontakte88.length,0)
 assert(!zielkarte88(s,a,e))
 delete h.radarDefekt84
 assert(zielkarte88(s,a,e))
 assert.equal(a.x,e.x)
}
{
 const {s,h,tick,emit}=probe('predator')
 starten(s);hofSchritt(s,.01,emit)
 const e=s.enemies[0]
 Object.assign(e,{x:0,y:0,z:-10})
 tick({inspect:true})
 assert.equal(h.luft.kontakte88[0],e)
 tick(feuer)
 const q=h.luft.flug
 for(let j=0;j<360&&q.ende==null;j++){e.x+=.017;tick()}
 assert.equal(e.hp,0)
 assert(len(blick(h),q.ort)>3)
}
{
 const {h,s,tick}=probe('littlebird')
 tick({alt:true});tick({alt:true});tick(feuer)
 assert.equal(h.soldaten87.length,3)
 assert.equal(magazin87(h.luft).mag,0)
 tick({flug88:7})
 tick({alt:true});tick({alt:true});tick({alt:true})
 tick(feuer)
 assert.equal(s.stats.shots,1)
 tick({alt:true})
 assert.equal(magazin87(h.luft).mag,1)
}
{
 const {s,h,tick,emit}=probe('apache')
 for(let n=2;n<=7;n++)tick({flug88:n})
 flakTreffer88(h,h.luft,emit)
 tick({koppeln:true});tick({alt:true});tick({alt:true});tick({alt:true})
 tick(feuer)
 assert(starten(s))
 h.lauf=h.plan.menge;hofSchritt(s,.01,emit)
 assert.equal(h.phase,'pause')
 endeLuft(s)
 let text
 globalThis.localStorage={setItem(k,v){text=v},getItem(){return null}}
 assert.equal(sichern(s),'gespeichert')
 const t=auspacken(text)
 assert.deepEqual(flugstand87(t.hof.systeme),flugstand87(h.systeme))
 assert.deepEqual(flugstand88(t.hof.systeme),flugstand88(h.systeme))
 const obj=JSON.parse(text)
 obj.hof.systeme.flotte88.blackhawk.zelle=101
 assert.equal(auspacken(JSON.stringify(obj)),null)
 const alt=flugstand87(h.systeme),neu={systeme:{},zeit:h.zeit}
 for(const [id,a] of Object.entries(alt)){
  a.optik.y=flotte87[id].hoehe;a.wahl=0;a.fach.length=id==='blackhawk'?1:2
 }
 assert(ladeFlug87(neu,alt,true)&&ladeFlug88(neu,undefined))
 assert.equal(neu.systeme.blackhawk.fach[1].mag,100)
 assert.equal(neu.systeme.littlebird.fach[2].mag,1)
}
{
 const {h,s}=probe('a10'),a=h.luft
 endeLuft(s)
 const messen=()=>{
  let v
  triebwerk88(s,(clip,vol,pan,zeit,filter,rate,id)=>{
   assert([vol,pan,zeit,filter,rate].every(Number.isFinite))
   if(id==='werkhof88/a10')v={vol,rate}
  })
  return v
 }
 const alt=messen()
 h.zeit+=.12;hintergrund88(s,.12,()=>{})
 const an=messen()
 assert(an.rate>alt.rate&&an.vol>alt.vol)
 const x=a.optik.x
 a.optik.x=x-5;h.zeit+=.12
 assert(messen().rate<alt.rate)
}
console.log('Werkhof 8.8g · 7 Flugkörper, Zielbindung, Wechsel, Flugabwehr, Tiefflug, Helipad, Doppler und alte Fächer geprüft')
