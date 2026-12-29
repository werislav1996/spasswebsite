// Echte Laufwege und Eingaben, mit denselben Kollisionsflächen wie im Spiel.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {dienste86} from '../werkhof-abwehr86.js'
import {werkhofStart,starten,hofSchritt} from '../werkhof.js'
import {werkhof,hqHoehe} from '../werkhof-plan.js'
import {podium86,kellertore86,lasten86,hilfe85} from '../werkhof-hqbau84.js'
import {stand,obstacle} from '../space.js'
import {floorAt} from '../layout.js'
import {plan} from '../werkhof-wellen.js'
import {schaechte85} from '../werkhof-trassen85.js'
import {leitstelle85,hqSchritt84,hqSperre84,hqRettung84} from '../werkhof-zitadelle84.js'
import {sichern,auspacken} from '../werkhof-stand.js'
import {schaden86} from '../werkhof-technik86.js'
import {schnell86,merken86,zielalarm86,orte86} from '../werkhof-anflug86.js'
import {system,luftSchritt} from '../werkhof-luft.js'
import {reserveOf} from '../munition.js'
import {current} from '../weapons.js'

const ton=[],emit=e=>{if(e.type==='sound')ton.push(e.name)}
const exakt=(a,b)=>assert(Math.abs(a-b)<.0001,a+' ≠ '+b)
function neu(hp=30000){
 const s=werkhofStart(newGame(),71),h=s.hof
 Object.assign(h,{hp,maxHp:hp,phase:'pause',bis:295,fertig:65,welle:66,plan:plan(h.seed,66)})
 return s
}
function ort(s,{x,y,z}){
 assert(stand(s,x,y,z),'Blockierter Zugang '+[x,y,z])
 exakt(floorAt(x,z,y,s),y)
 Object.assign(s.p,{x,y,z,ground:true})
}
function fahrt(s,art,ziel){
 const h=s.hof
 assert.equal(focus(s)?.key,'hq84-'+art)
 step(s,{use:true},1/30,emit)
 assert.equal(h.fahrt84?.art,art)
 for(let n=0;n<200&&h.fahrt84;n++){
  step(s,{},1/30,emit)
  const {x,y,z}=s.p
  if(art==='seil'&&y<16.1)assert(stand(s,x,y,z),'Seil durch Gebäude bei '+[x,y,z])
 }
 assert(!h.fahrt84)
 step(s,{},1/30,emit)
 assert(s.p.ground)
 for(const k of ['x','y','z'])exakt(s.p[k],ziel[k])
}
{
 const s=neu(15000)
 for(const id of ['licht','platte0','fenster2','ugw'])assert(!leitstelle85(s,id,emit).ok)
 for(const p of podium86){
  const s=neu(20000)
  ort(s,p.unten)
  fahrt(s,'aussicht',p.oben)
  assert(!leitstelle85(s,'platte'+p.id,emit).ok)
  fahrt(s,'aussicht',p.unten)
  assert(leitstelle85(s,'platte'+p.id,emit).ok)
  assert.notEqual(focus(s)?.key,'hq84-aussicht')
  assert(floorAt(p.oben.x,p.y,p.oben.z,s)<p.y-.1)
  assert(leitstelle85(s,'platte'+p.id,emit).ok)
  ort(s,p.start)
  fahrt(s,'seil',{...schaechte85[p.id],y:0})
 }
}
{
 const s=neu(),h=s.hof
 ort(s,{...lasten86,y:hqHoehe})
 fahrt(s,'last',{...lasten86,y:-3.2})
 fahrt(s,'last',{...lasten86,y:hqHoehe})
 ort(s,{x:2.81,y:-3.2,z:2.57})
 const g=current(s.w),vorher=reserveOf(g)
 step(s,{},1/30,emit)
 assert(reserveOf(g)>vorher)
 const danach=reserveOf(g)
 step(s,{},1/30,emit)
 assert.equal(reserveOf(g),danach)
 ort(s,{...hilfe85[0],x:-6.25})
 s.p.hp=10;s.p.armor=0
 step(s,{use:true},1/30,emit)
 assert.equal(s.p.hp,85);assert.equal(s.p.armor,25)
 for(const t of kellertore86){
  assert(leitstelle85(s,t.id,emit).ok)
  assert.equal(h.quartier84.tore[t.id],320)
  const e={x:t.x+.65,y:t.y,z:t.z,hp:100}
  assert(hqSperre84(s,e,1,emit))
  assert.equal(h.quartier84.tore[t.id],288)
 }
 const fenster=werkhof.solids.filter(b=>b.laden86!==undefined)
 assert.equal(fenster.length,10)
 for(const b of fenster){
  assert(!obstacle(s,b))
  assert(leitstelle85(s,'fenster'+b.laden86,emit).ok)
  assert(obstacle(s,b))
  assert(!obstacle(s,werkhof.solids.find(q=>q.tor84===b.tor84&&q.art==='sperre84')))
 }
 assert(leitstelle85(s,'koppeln',emit).ok)
 assert(fenster.every(b=>!obstacle(s,b)))
}
{
 const s=neu(),h=s.hof
 for(const id of ['ugw','ugo','platte2','licht','fenster5'])assert(leitstelle85(s,id,emit).ok)
 h.reviere84=15
 const a=h.luft=h.systeme.ac=system('ac',h.zeit)
 schnell86(h,0,emit)
 assert.equal(a.x,orte86[0].x)
 assert.match(merken86(s,1),/gespeichert/)
 schnell86(h,4,emit)
 assert.equal(a.x,0)
 schnell86(h,6,emit)
 assert.equal(a.x,orte86[0].x)
 h.phase='welle';h.druck84=[0,4,11,0];h.tempo86=[0,1,2,0]
 zielalarm86(h,{},emit)
 assert.equal(a.x,orte86[0].x)
 h.quartier84.auto86=true
 zielalarm86(h,{fire:true},emit)
 assert.equal(a.x,orte86[0].x)
 zielalarm86(h,{},emit)
 assert.equal(a.x,orte86[2].x);assert.equal(h.dachblick84,7)
 a.x=43
 zielalarm86(h,{},emit)
 assert.equal(a.x,43)
 const d=h.luft=h.systeme.predator=system('predator',h.zeit)
 d.schuss=1.72
 schnell86(h,1,emit)
 luftSchritt(s,{},1/120,emit)
 assert(d.x< -58)
 const y=d.yaw
 d.flug={}
 schnell86(h,2,emit)
 assert.equal(d.yaw,y);assert.equal(d.schuss,1.72)
 delete d.flug
 h.phase='pause';h.luft=null;h.reviere84=0;h.dachblick84=0
 let json
 globalThis.localStorage={setItem(k,v){json=v},getItem(){return null}}
 assert.equal(sichern(s),'gespeichert')
 const geladen=auspacken(json)
 assert.deepEqual(geladen?.hof.quartier84,h.quartier84)
 for(const [k,v] of [['tore',{ugw:321}],['park86',16],['licht86',3],['laden86',{10:true}],['preset86',[null,null,{x:163,y:2,z:2}]],['auto86','ja']]){
  const alt=JSON.parse(json)
  alt.hof.quartier84[k]=v
  assert.equal(auspacken(JSON.stringify(alt)),null,k)
 }
}
{
 const s=neu(),h=s.hof
 h.phase='welle'
 for(const [hp,n] of [[30000,0],[29000,1],[21000,2],[14000,3],[6000,4],[2300,5],[0,6]]){
  h.hp=hp
  hqSchritt84(s,1/120,emit)
  assert.equal(schaden86(h),n)
 }
 h.quartier84={tore:{},reserve:true}
 hqRettung84(s,emit)
 assert.equal(h.kanonen86.length,4)
 assert.equal(h.flickbasis86.art,'flickdrohne')
}
{
 const s=werkhofStart(newGame(),222),h=s.hof
 h.maxHp=h.hp=30000
 assert(starten(s))
 hofSchritt(s,.01,emit)
 // Freie Schussgassen neben Halle und Lager, keine Treffer durch Wände.
 for(const t of podium86){
  const versatz=[0,-9,15,0][t.id]
  Object.assign(s.enemies[0],{x:t.x+t.a*31-t.b*versatz,z:t.z+t.b*31+t.a*versatz,y:0,hp:5000,vest:0})
  const b=h.kanonen86[t.id],vorher=b.rest
  h.zeit+=2;hqSchritt84(s,2,emit)
  assert(b.rest<vorher,t.name)
 }
 const a={x:1,y:hqHoehe,z:11,art:'mauer',rest:20}
 h.versorgung.bauten=[a]
 h.zeit+=8;hqSchritt84(s,8,emit)
 assert.equal(h.flickflug86?.a,a)
 assert.equal(a.rest,20)
 h.zeit=h.flickflug86.bis+.01
 dienste86(s,emit)
 assert(a.rest>20)
 h.hp=11600;hqSchritt84(s,.01,emit)
 assert.equal(werkhof.bruch.filter(b=>b.art==='glas'&&s.damage[b.damageId]?.level).length,2)
}
for(const id of ['Pionier','Seil','Ankunft','Last','Platte','Laden','Sucher','Lieferung','Gefahr','Ausfall','Peilung','Relaisflug'])
 assert(ton.includes('hof'+id+'86'),id)
console.log('HQ 8.6 · Plattformen, Seilrutschen, Lastenaufzug, Schotts, Sanität, Reserven, Alarmkameras und Spielstände bestanden')
