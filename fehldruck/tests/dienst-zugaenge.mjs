// node fehldruck/tests/dienst-zugaenge.mjs
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {ai,active} from '../combat.js'
import {dist,len,face,stand} from '../space.js'
import {checkRoom} from '../dienst-hilfe.js'
import {stations} from '../dienst-wege.js'
import {karte} from '../swiss-karte.js'
import {gang} from '../swiss-wege.js'
import {spur} from '../swiss-verfolgung.js'
import {pumpenruf} from '../swiss-dienst.js'

const pos=({x,y,z})=>({x,y,z}),still=()=>{}
function start(op,stufe){
 const s=newGame(false,op,undefined,[],stufe)
 s.difficulty=stufe
 return s
}
function allein(s,trupp){
 for(const e of s.enemies)if(!trupp.includes(e))e.drillAbsent=true
}
function bruecke(stufe,hz){
 const s=start('swiss07',stufe),e=s.enemies.find(o=>o.sw.herkunft==='Felsbank'&&o.kind==='sniper')
 const ziel=pos(karte(s.op).nodes.Steinbrücke)
 allein(s,[e])
 Object.assign(s.p,ziel)
 assert.equal(e.state,'patrol')
 assert(dist(e,ziel)>60&&len(e,ziel)<65)
 let gesehen,warnung,schuss
 for(let i=0;i<4*hz&&!schuss;i++){
  s.t+=1/hz
  ai(s,1/hz,x=>{
   if(x.type==='sound'&&x.name==='scopeWarn')warnung=s.t
   if(x.type==='hostile'&&x.attacker===e.id)schuss=s.t
  })
  if(e.visible)gesehen??=s.t
 }
 assert(gesehen>0&&gesehen<warnung&&schuss-warnung>.85&&s.p.armor<30,'Felsbank · '+stufe+' · '+hz)
 return schuss
}
function ausgaenge(op,stufe,hz){
 const s=start(op,stufe),[e,q]=s.enemies.filter(o=>o.kind==='guard'&&o.group===1)
 const plan=stations[op][0][0]
 allein(s,[e,q])
 s.t=10
 Object.assign(e,plan.cover,{yaw:face(plan.cover,plan.entry),goal:pos(plan.cover),evidence:'sight',
  state:'search',until:s.t+4.6,check:s.t+5})
 Object.assign(q,plan.entry,{check:s.t+5})
 checkRoom(s,e,1/hz,still)
 assert.deepEqual(q.goal,plan.exit,op+' · falscher Ausgang')
 assert(e.state==='search'&&q.state==='search'&&dist(q.goal,e.goal)>1.5)
 for(let i=0;i<4*hz&&dist(q,plan.exit)>.82;i++){
  s.t+=1/hz
  ai(s,1/hz,still)
 }
 assert(dist(q,plan.exit)<.85,op+' · Ausgang unerreicht')
}
function wachen(s,n){
 const trupp=s.enemies.filter(e=>active(s,e)&&e.kind==='guard'&&!e.board&&!e.sw.reserve&&
  !e.sw.rang&&!['heavy','ausguck'].includes(e.sw.rolle)).slice(0,n)
 assert.equal(trupp.length,n)
 allein(s,trupp)
 return trupp
}
function suchen(op,stufe,hz){
 const s=start(op,stufe),hof=op==='swiss10',trupp=wachen(s,hof?3:2)
 const ort=pos(karte(op).nodes[hof?'Rollweg':'Wasserwerk'])
 s.t=10
 for(const [i,e] of trupp.entries()){
  const start=hof?{x:ort.x-1.3-2*i,y:0,z:ort.z+1.5*(i-1)}:
   i?{x:3.54,y:0,z:1.04}:{x:3.20,y:0,z:4.22}
  assert(stand(s,start.x,start.y,start.z,.32))
  Object.assign(e,start,{state:'combat',goal:pos(ort),lastSeen:s.t,visible:false,spotted:true,check:15})
  e.yaw=face(e,ort)
  spur(s,e,ort,'sight')
 }
 s.t+=.6
 for(let j=0;j<1.6*hz;j++){s.t+=1/hz;ai(s,1/hz,still)}
 const suche=trupp.map(e=>e.spur.suche)
 assert.equal(suche[0]?.sichern,false,op+' · Raum durchsuchen')
 for(const [i,q] of suche.entries()){
  if(!i)continue
  assert(q?.sichern&&q.ziel&&gang(s,q.ort,q.ziel),op+' · begehbarer Zugang')
  assert(len(q.ziel,ort)>1.9&&len(trupp[i],q.ziel)<.9,op+' · Zugang besetzen')
  if(!hof)assert(len(q.ziel,ort)<2.3&&q.ziel.y===0,'Réduit · Treppenfuss sichern')
  if(i>1)assert(len(q.ziel,suche[1].ziel)>1.32,op+' · getrennte Zugänge')
 }
}
// Auch bei einer laufenden Beorderung muss die vorderste geeignete
// Wache führen. Die Reihenfolge der IDs bestimmt das Ergebnis nicht.
function vorhut(stufe,hz,umgekehrt,kontakt){
 const s=start('swiss10',stufe),ziel=pos(karte(s.op).nodes.Rollweg),trupp=wachen(s,3)
 s.t=10
 for(const [i,e] of trupp.entries()){
  Object.assign(e,{x:ziel.x-(umgekehrt?5+i*2:9-i*2),y:ziel.y,z:ziel.z+1.5*(i-1),
   state:kontakt?'combat':'patrol',goal:pos(ziel),lastSeen:s.t,visible:false,spotted:kontakt,check:15,
   einsatz:['Rollweg'],dispatch:pos(ziel),befehl:0})
  e.yaw=face(e,ziel)
  if(kontakt)spur(s,e,ziel,'sight')
 }
 s.t+=.6
 const vor=trupp.map(pos)
 for(let j=0;j<hz/2;j++){s.t+=1/hz;ai(s,1/hz,still)}
 const tempo=trupp.map((e,i)=>dist(e,vor[i])*2)
 assert.equal(tempo.filter(v=>v>2.5).length,1,'Rollweg · '+tempo)
 assert(tempo[umgekehrt?0:2]>2.5&&tempo.every(v=>v>1.35),'Rollweg · Reihenfolge '+tempo)
}
function pumpen(stufe,hz){
 const s=start('swiss08',stufe),trupp=s.sw.reserve[1].ids.map(id=>s.enemies[id])
 pumpenruf(s,still)
 Object.assign(s.p,{x:9.5,y:0,z:10})
 let rauch=0,gemeinsam=0
 for(let i=0;i<hz*6;i++){
  const vor=trupp.map(pos)
  step(s,{},1/hz)
  if(!rauch&&trupp.every(e=>e.spotted&&e.visible)){
   rauch=s.t
   s.clouds.push({x:9.5,y:1.3,z:10,until:s.t+10})
  }
  if(!rauch||s.t-rauch<.5||!trupp.every(e=>!e.visible&&e.einsatz&&e.spur?.marsch))continue
  gemeinsam++
  assert(trupp.some((e,k)=>dist(e,vor[k])*hz<3.2),'Réduit · gemeinsamer Sprint')
 }
 assert(rauch&&gemeinsam>0,'Réduit · keine gemeinsame Verfolgung nach Sichtverlust')
}
for(const hz of [30,60,120]){
 let vorher=Infinity
 for(const stufe of ['easy','normal','hard']){
  const schuss=bruecke(stufe,hz)
  assert(schuss<vorher)
  vorher=schuss
  for(const op of ['port','vault'])ausgaenge(op,stufe,hz)
  for(const op of ['swiss08','swiss10'])suchen(op,stufe,hz)
  for(const start of [false,true])for(const sicht of [false,true])vorhut(stufe,hz,start,sicht)
  pumpen(stufe,hz)
  console.log(hz+' Hz · '+stufe+' · Felsbank '+schuss.toFixed(2)+' s · Wasserwerk, Rollweg, Zollhof und Kapselstelle bestanden')
 }
}
