// Eine Körperpose für Animation, Trefferflächen und gespeicherte Folgen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {injure,fly,ai,notice,fireBack} from '../combat.js'
import {koerper} from '../impact-pose.js'
import {belastung55,ueberlagern55} from '../nachwirkung55.js'
import {validImpact} from '../impact-bestand.js'
import {restore} from '../save.js'
import {eyes,len,truck,wall} from '../space.js'
import {morale} from '../dienst-hilfe.js'
import {beugen55} from '../gelenke55.js'
import {front55,schieben55} from '../fahrkontakt55.js'
import {bodyStep,validateFalls,ruhePose} from '../dienst-sturz.js'
import {schwereBahn,tickSchwer142} from '../schwer142.js'
import {fahrzeug} from '../werkhof-fahrzeuge.js'

const dt=1/120
function szene(){
 const s=newGame(),e=s.enemies[2],log=[],emit=q=>log.push(q)
 s.t=s.uiTime=8;s.flags.shot=s.flags.call=true;s.vanAt=0;s.stage=e.group
 Object.assign(s.p,{x:17,z:63,yaw:0})
 Object.assign(e,{x:17,z:55,yaw:Math.PI,state:'combat',visible:true,goal:{x:17,y:0,z:63},shot:25,lastSeen:8,seekAt:99})
 for(const a of s.enemies)if(a!==e)a.stun=100
 let n=0
 const hit=(zone,detail,wert,mehr={})=>injure(s,e,wert,koerper(e,s.t)[zone],'pistol',emit,
  {direct:true,owner:'player',source:eyes(s.p),serial:++n,contact:{zone,detail,grade:1},...mehr})
 const warte=zeit=>s.t=s.uiTime=s.t+zeit
 return {s,e,log,emit,hit,warte}
}

for(const hz of [30,60,120]){
 const {s,e,hit,warte}=szene()
 hit('armL','shoulder',16)
 warte(6/30)
 const p=koerper(e,s.t)
 hit('legR','knee',16)
 const q=koerper(e,s.t)
 for(const k of ['chest','armL','head','legR','muzzle'])assert(len(p[k],q[k])<1e-6)
 warte(6/30)
 hit('abdomen','abdomen',16)
 for(let i=0;i<hz/2;i++)warte(1/hz)
 const w=e.impact
 assert.deepEqual(w.folgen55.map(h=>h.zone),['armL','legR','abdomen'])
 const a=ueberlagern55(e,s.t)
 assert(a.last.armL>0&&a.last.legR>0&&a.neigung<0&&a.knick>0&&a.bauch>0)
 const nurLetzte=structuredClone(e)
 nurLetzte.impact.folgen55.splice(0,2)
 const jetzt=koerper(e,s.t),einzeln=koerper(nurLetzte,s.t)
 assert(len(jetzt.legR,einzeln.legR)>.04)
 assert(len(jetzt.shoulderL,einzeln.shoulderL)>.04)
 assert(belastung55(e,s.t)>belastung55(nurLetzte,s.t))
 const laden=restore(JSON.stringify(s),s.op)
 assert(laden)
 assert.deepEqual(koerper(laden.enemies[e.id],s.t),jetzt)
 const kaputt=structuredClone(s)
 kaputt.enemies[e.id].impact.folgen55[0].kraft=2
 assert(!validImpact(kaputt,kaputt.enemies[e.id]))
 assert(!restore(JSON.stringify(kaputt),s.op))
 kaputt.enemies[e.id].impact.folgen55=structuredClone(w.folgen55).reverse()
 assert(!validImpact(kaputt,kaputt.enemies[e.id]))
 warte(4)
 assert(!ueberlagern55(e,s.t))
 assert(belastung55(e,s.t)>0)
}
{
 const {s,e,hit,log}=szene()
 hit('chest','chest',16,{druck:40,impuls:.08,explosive:true})
 const p=koerper(e,s.t+.26)
 assert(ueberlagern55(e,s.t+.26).ohren>.73)
 assert(p.handL.y>p.chest.y&&p.handR.y>p.chest.y)
 assert(log.some(v=>v.text==='Meine Ohren!'))
 s.t+=.26
 hit('chest','chest',8)
 assert.equal(e.impact.folgen55.at(-1).druckAt,8)
 e.state='patrol'
 notice(s,s.p,10,true)
 assert.equal(e.state,'patrol')
 s.t+=2.4
 notice(s,s.p,10,true)
 assert.equal(e.state,'inspect')
}
{
 // Gleicher Schütze, Ursprung und Ziel. Der erste Schuss weicht sichtbar
 // ab und bleibt auch nach einem Kontrollpunkt reproduzierbar.
 const {s,e,hit,warte}=szene()
 hit('armR','shoulder',17)
 warte(.86)
 const laden=restore(JSON.stringify(s),s.op)
 assert(laden)
 const ursprung=eyes(e),ziel=eyes(s.p)
 function schuss(q){
  const log=[]
  fireBack(q,q.enemies[e.id],ursprung,ziel,false,v=>log.push(v))
  return log.find(v=>v.type==='hostile').end
 }
 const ohne=structuredClone(s)
 delete ohne.enemies[e.id].impact.folgen55
 const treffer=schuss(s)
 assert.deepEqual(schuss(laden),treffer)
 assert(len(schuss(ohne),treffer)>.025)
}
{
 const {s,e,hit,warte,emit}=szene()
 hit('armL','forearm',21)
 warte(.2);hit('abdomen','abdomen',30)
 assert(e.hp===34)
 warte(.8);e.visible=true;s.p.z=60
 const rueckhalt=s.enemies[0]
 Object.assign(rueckhalt,{x:18,z:55,group:e.group,stun:0})
 assert.equal(morale(s,e,emit,()=>{}),false)
 rueckhalt.stun=100
 assert(morale(s,e,emit,()=>{}))
 assert(e.resigned||e.escapeGoal)
}
{
 // Beide starken Stellen bleiben lang genug offen für die zweite Binde.
 const {s,e,hit,warte,emit,log}=szene()
 s.clouds.push({x:17,y:1,z:59,until:15,rauch:true})
 hit('armL','upperarm',43);warte(.24);hit('chest','chest',17)
 assert.equal(e.blut51.stellen54.length,2)
 for(let i=0;i<690;i++){
  warte(dt);fly(s,dt,emit);ai(s,dt,emit)
 }
 assert.equal(log.filter(q=>q.type==='watch'&&q.action==='bandaged').length,2)
 assert.equal(e.hp,25)
 assert(!e.blut51)
 assert(restore(JSON.stringify(s),s.op))
}
{
 const p=(x,y,z)=>({x,y,z}),n=Array.from({length:14},()=>p(0,0,0))
 n[4]=p(-.2,1.2,0);n[5]=p(.2,1.2,0);n[2]=p(0,1.2,0)
 n[1]=p(0,.8,0);n[12]=p(0,.4,.001)
 const alt=structuredClone(n)
 alt[12].z=-.05
 beugen55({},n,alt,.17)
 assert(n[12].z<0)
}
{
 // Die fahrende Front liegt in Bewegungsrichtung. Rückseite, Ruhe und
 // Fahrbahn auf einer anderen Ebene dürfen keine Bewegung verursachen.
 const v=fahrzeug('tank',1)
 Object.assign(v,{x:17,y:0,z:55,yaw:0,speed:4.5,hp:200})
 const {s,e}=szene()
 s.hof={wagen:[v]}
 const n=[.15,.23,.24].map(y=>({x:17,y,z:51.2,vx:0,vy:0,vz:0}))
 e.z=51.2
 const b={simple:n}
 const f=front55(s,e,b,dt)
 assert(f)
 schieben55(n,f,1)
 assert(n.every(q=>q.vz<0&&q.vx!==0))
 for(const [z,speed,y] of [[51.2,0,0],[51.2,4.5,5],[58.8,4.5,0]]){
  Object.assign(v,{speed,y})
  for(const q of n)q.z=z
  assert(!front55(s,e,b,dt))
 }
}
{
 // Dianas Lieferwagen kommt von +z. Nur die bereits auslösende Front
 // wird beim Zurückschieben übersprungen, die Welt bleibt blockierend.
 const {s,e}=szene()
 s.vanAt=s.t-1.32
 const v=truck(s),p={x:v.x,y:.39,z:v.z-3.64,vx:0,vy:0,vz:0}
 Object.assign(e,{x:p.x,z:p.z})
 const n=[p,{...p},{...p}],f=front55(s,e,{simple:n},dt)
 assert.equal(f.id,'lieferwagen55')
 const rueck={x:0,y:0,z:1}
 assert(wall(s,p,rueck,.3).body)
 assert(!wall(s,p,rueck,.3,null,false,null,null,f.id).body)
 schieben55(n,f,1)
 assert(p.vz<0)
 s.t+=5.2
 assert(!front55(s,e,{simple:n},dt))
}
{
 const s=schwereBahn(newGame()),{e}=szene(),log=[]
 Object.assign(e,{x:58,y:0,z:99,yaw:0,fall:0,hp:0,dead:0,push:0,state:'dead',fallStyle:'back'})
 s.enemies=[e]
 const emit=q=>log.push(q)
 for(let i=0;i<520;i++){
  s.t+=dt
  bodyStep(s,e,dt,emit)
 }
 assert(e.bodyFall.rest)
 const alt=ruhePose(e)
 for(let i=0;i<95;i++){
  s.t+=dt;tickSchwer142(s,dt);bodyStep(s,e,dt,emit)
  assert(validateFalls(s,e))
 }
 assert(len(alt.hip,ruhePose(e).hip)>.5)
 assert.equal(log.filter(q=>q.name==='anprall51'&&q.detail.art==='fahrzeug').length,1)
 assert.equal(s.stats.kills,0)
}
console.log('5.5 · Kombinationen bei 30/60/120 Hz, Gehörschutz, Zielen, Moral, Nachversorgung, Gelenkgrenzen und Fahrzeugkontakt bestanden.')
