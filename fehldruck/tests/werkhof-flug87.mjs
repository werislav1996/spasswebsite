import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,starten,hofEingabe,hofSchritt} from '../werkhof.js'
import {startLuft,endeLuft,blick} from '../werkhof-luft.js'
import {flotte87,modus87} from '../werkhof-flotte87.js'
import {flugstand87,magazin87} from '../werkhof-flug87.js'
import {hofruf87} from '../audio/hofruf87.js'
import {flugton87} from '../werkhof-flugton87.js'
import {schnell86,merken86,zielalarm86,orte86} from '../werkhof-anflug86.js'
import {sichern,auspacken} from '../werkhof-stand.js'
import {waffenAktion} from '../aktionen.js'
import {plan} from '../werkhof-wellen.js'
import {dach87} from '../werkhof-hqbau84.js'
import {clear} from '../space.js'
import {orbit,sensor} from '../werkhof-luftbahn.js'
import {randX,randZ} from '../werkhof-plan.js'

function probe(art){
 const s=werkhofStart(newGame(),31),h=s.hof,events=[],emit=e=>events.push(e)
 Object.assign(s.p,{x:5.33,z:4})
 assert(startLuft(s,art,emit),art)
 return {s,h,a:h.luft,tick:(i={},dt=1/60)=>hofEingabe(s,i,dt,emit),events,emit}
}
const feuer={pressed:true,fire:true}
assert.equal(Object.keys(flotte87).length,5)
for(const [art,f] of Object.entries(flotte87)){
 const {s,h,a,tick,events,emit}=probe(art),b=blick(h),ir=a.waerme
 assert(flugton87[f.ton]&&hofruf87['funk87/'+f.funk])
 tick({x:1,z:1,dx:.02,dy:.03,aim:true,reload:true})
 assert.notEqual(a.waerme,ir)
 assert.equal(blick(h).fov,b.fov/3)
 assert.notEqual(blick(h).x,b.x)
 assert(events.some(e=>e.name===f.ton))
 assert.equal(waffenAktion(s).text,f.modi[1].name)
 tick({alt:true})
 assert.equal(modus87(a),f.modi[1])
 assert.match(merken86(s,0),/gespeichert/)
 schnell86(h,2,emit);assert.equal(a.x,orte86[2].x)
 schnell86(h,5,emit);assert.equal(a.z,h.quartier84.preset86[0].z)
 assert(starten(s))
 h.lauf=h.plan.menge;hofSchritt(s,.01,emit)
 assert.equal(h.phase,'pause')
 assert.equal(h.luft,a)
 assert(endeLuft(s));assert(startLuft(s,art,emit))
 assert.equal(h.luft,a)
 assert.equal(a.wahl,1)
 assert.notEqual(a.waerme,ir)
 for(let j=0;j<300;j++){
  tick({x:1,z:1},.05)
  const b=blick(h)
  assert(Math.abs(b.x)<=randX&&Math.abs(b.z)<=randZ)
  assert(Number.isFinite(b.pitch)&&Number.isFinite(b.yaw))
 }
 assert.equal(events.filter(e=>e.name===f.funk).length,2)
 assert(events.filter(e=>e.name===f.ton).length>2)
 for(const [wahl,m] of f.modi.entries()){
  if(m.dienst)continue
  const {s,h,a,tick,events,emit}=probe(art)
  for(let n=0;n<wahl;n++)tick({alt:true})
  starten(s);hofSchritt(s,.01,emit)
  const e=s.enemies[0]
  Object.assign(e,{x:0,y:0,z:-21})
  Object.assign(a,{x:0,y:1,z:-21})
  tick(feuer)
  assert.equal(s.stats.shots,1)
  assert.equal(magazin87(a).mag,m.mag-1)
  const q=h.ladungen[0]
  assert.equal(q.art87,art)
  if(m.gelenkt){assert.equal(q.folge87,e);assert(events.some(e=>e.name==='hofLaser87'))}
  assert(endeLuft(s))
  for(let j=0;j<300&&h.ladungen.length;j++){
   if(m.gelenkt)e.x+=.05
   tick()
  }
  assert.equal(h.ladungen.length,0)
  assert.equal(e.hp,0,art+' · '+m.name+' · '+q.ergebnis)
  assert.equal(e.hofWaffe,art)
  assert.equal(events.filter(e=>e.type==='boom'&&e.id===m.id).length,1)
 }
}
{
 const {s,h,a,emit}=probe('ac')
 for(const hp of [40000,55000,75000]){
  h.hp=h.maxHp=hp
  schnell86(h,4,emit)
  assert(a.y>dach87(h))
  for(let t=0;t<300;t+=2){
   assert(clear(s,orbit(t),a),'Dach '+hp+' bei '+t)
   assert(clear(s,orbit(t),{x:0,y:0,z:-21}))
   for(const j of [0,1])assert(clear(s,sensor(j,t),{x:0,y:0,z:-10}))
  }
 }
}
for(const art of ['apache','a10','littlebird'])for(const hz of [15,30,60,144]){
 const {s,a,tick}=probe(art)
 tick(feuer,0)
 for(let j=0;j<hz;j++)tick({fire:true},1/hz)
 assert.equal(s.stats.shots,1+Math.floor(1/modus87(a).takt),art+' · '+hz+' Hz')
}
{
 const {s,h,a,tick,events}=probe('blackhawk')
 tick(feuer)
 assert.equal(h.soldaten87.length,3)
 const [e,b]=h.soldaten87
 e.hp=0
 tick({alt:true})
 tick(feuer)
 assert.equal(e.hp,0)
 tick({},6)
 tick(feuer)
 assert.equal(e.hp,e.maxHp)
 b.mag=0
 tick({alt:true},6)
 tick(feuer)
 assert.equal(b.mag,b.magMax)
 assert.equal(events.filter(e=>e.name==='hofWinde87').length,3)
 assert.equal(s.stats.shots,0)
 assert(a.schuss>h.zeit)
}
{
 const {h,a,emit,events}=probe('reaper')
 Object.assign(h,{phase:'welle',quartier84:{auto86:true,tore:{}},reviere84:15,druck84:[40,32,0,0],tempo86:[.25,2,0,0]})
 zielalarm86(h,{fire:true},emit)
 assert.equal(h.gemeldet86,undefined)
 zielalarm86(h,{},emit)
 assert.equal(a.x,orte86[1].x)
 zielalarm86(h,{},emit)
 assert.equal(events.filter(e=>e.name==='hofRelaisflug86').length,1)
 h.tempo86[1]=0
 zielalarm86(h,{},emit)
 assert.equal(a.z,orte86[0].z)
 h.tempo86[1]=3
 zielalarm86(h,{},emit)
 assert.equal(a.x,orte86[1].x)
 assert.equal(events.filter(e=>e.name==='hofRelaisflug86').length,3)
}
{
 const {s,h,tick}=probe('apache')
 for(const art of Object.keys(flotte87)){
  if(!h.luft)assert(startLuft(s,art))
  tick({alt:true,reload:true,dx:.05,x:.6})
  if(art!=='blackhawk')tick(feuer)
  assert(endeLuft(s))
 }
 Object.assign(h,{phase:'pause',bis:h.zeit+90,fertig:1,welle:2,plan:plan(h.seed,2)})
 let json
 globalThis.localStorage={setItem(k,v){json=v},getItem(){return null}}
 assert.equal(sichern(s),'gespeichert')
 const q=auspacken(json)
 assert(!q.hof.luft&&!q.hof.ladungen.length)
 assert.deepEqual(flugstand87(q.hof.systeme),flugstand87(h.systeme))
 for(const aendern of [f=>f.reaper.wahl=9,f=>f.a10.optik.x=randX+1,f=>f.apache.fach[1].mag=9999,
   f=>f.blackhawk.fach[0].bis=900,f=>f.littlebird.waerme='ja',f=>f.unbekannt={}]){
  const obj=JSON.parse(json)
  aendern(obj.hof.systeme.flotte87)
  assert.equal(auspacken(JSON.stringify(obj)),null)
 }
}
console.log('Werkhof 8.7 · fünf Fluggeräte, 11 Waffen, Winde und Schnellabsetzen, Alarmfolge, 15–144 Hz, Pausen und Spielstände geprüft')
