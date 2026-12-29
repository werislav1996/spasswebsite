import './swiss-three.mjs'
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {makeGun,current,updateWeapons} from '../weapons.js'
import {restore} from '../save.js'
import {shot,fly} from '../combat.js'
import {eyes,face,vec,len} from '../space.js'
import {sensor} from '../spezial120.js'
import {befehle,befehl,gueltig,marken53,merken53} from '../funk53.js'
import {auftraege53,sperre53} from '../flug53.js'
const {welt142}=await import('../anzeige142.js')
const dt=1/120
function probe(id,schwer=false,op='tower'){
 const s=schwer?newGame('schwer'):newGame(false,op),w=s.w
 if(!schwer){
  s.t=s.uiTime=5;s.startSide='pistol';s.startGuns=[id,'pump']
  w.slots=[s.startSide,...s.startGuns].map(makeGun)
  w.slot=1
 }else w.slots[w.slot]=makeGun(id)
 const g=current(w),events=[],emit=a=>events.push(a)
 function tick(i={},n=1){for(let j=0;j<n;j++)step(s,i,dt,emit)}
 function ruhe(i={},n=1){
  for(let j=0;j<n;j++){
   s.t+=dt;s.uiTime=s.t
   updateWeapons(s,i,dt,a=>a.type==='shot'?shot(s,a,emit):emit(a))
   fly(s,dt,emit)
  }
 }
 function wahl(key){assert(befehl(s,g,'funk'+key,emit),key)}
 function schauen(p){
  const a=eyes(s.p)
  s.p.yaw=face(a,p)
  s.p.pitch=Math.asin((p.y-a.y)/len(a,p))
 }
 function pruefen(){
  assert(gueltig(s),id+' · Funkdaten')
  if(!schwer)assert(restore(JSON.stringify(s),s.op),id+' · Kontrollpunkt')
 }
 return {s,w,g,events,emit,tick,ruhe,wahl,schauen,pruefen}
}
for(const [id,info] of Object.entries(auftraege53)){
 const {s,w,g,events,tick,wahl,schauen,pruefen}=probe('alpenblick',true)
 const ziel=s.schwer142.wagen[0],boden={x:52,y:0,z:140}
 const fahrend=!['kiste','predator'].includes(id)
 tick({},230)
 w.slots[0].reserve=0
 wahl('Luft'+id)
 for(let i=0;i<160;i++){
  schauen(fahrend?ziel.box:boden)
  tick({fire:true,pressed:!i})
 }
 tick()
 assert.equal(s.anflug142?.art53,id);pruefen()
 assert.equal(g.mag,2)
 const q=s.anflug142
 for(let i=0;i<Math.ceil(info.dauer*120)+8;i++){
  if(i===25&&id==='ac'){
   assert.equal(sensor(s).art,'anflug')
   tick({aim:true,dx:.02,dy:-.01});assert.notEqual(q.x53,0)
  }
  if(i===10&&id==='predator'){tick({dx:.1,dy:.05});assert(q.x53>1)}
  tick(id==='ac'?{fire:true}:{})
  if(i%45===0)pruefen()
 }
 assert(!s.anflug142,id+' beendet')
 assert(events.some(e=>e.name==='radio'));assert(events.some(e=>e.name===(id==='heli'?'rotor':['ac','kiste'].includes(id)?'propeller53':'ueberflug53')))
 if(['heli','ac','punkt'].includes(id))assert(s.schwer142.treffer>0)
 if(id==='ac')assert.equal(q.rest53,0)
 if(id==='predator')assert(events.some(a=>a.type==='boom'))
 if(id==='spion')assert(s.aufklaerung53.punkte.length)
 if(id==='kiste'){
  assert(s.kiste53)
  Object.assign(s.p,boden);tick();assert(!s.kiste53);assert(w.slots[0].reserve>0)
 }
}
const abzug={fire:true,pressed:true}
{
 const {s,w,g,tick,wahl,pruefen}=probe('murmeltier')
 tick(abzug);tick({},38);tick({under:true})
 const d=s.boden138
 s.p.pitch=-.45;wahl('A')
 s.p.pitch=-.256;wahl('B')
 assert(d.plan53);pruefen()
 const strecken=new Set()
 for(let j=0;j<310;j++){
  tick()
  if(d.plan53)strecken.add(d.plan53.index)
  if(j%40===0)pruefen()
 }
 assert.equal(strecken.size,2);assert(d.plan53)
 wahl('Halt');assert(!d.plan53)
 s.p.pitch=-.37;wahl('Ort')
 tick({},120);assert(!d.plan53)
 const beute=makeGun('pistol')
 const vor=beute.mag+beute.reserve
 s.enemies[0].drop={x:d.x,y:d.y+.09,z:d.z,gun:beute}
 w.slots[0].reserve=0;wahl('Fracht');tick()
 assert(d.ladung53);assert.equal(d.ladung53.n,vor-beute.mag-beute.reserve)
 const n=d.ladung53.n
 delete s.enemies[0].drop;pruefen()
 wahl('Fracht');tick({},740)
 assert(!s.boden138);assert.equal(w.slots[0].reserve,n)
 pruefen()
}
{
 const {s,g,tick,wahl,pruefen}=probe('hornisse')
 tick({alt:true});tick({},28);tick(abzug);tick({},48)
 const d=s.drohne136
 wahl('Stand')
 const p={x:d.x,y:d.y,z:d.z}
 tick({x:1,z:1},48)
 assert.equal(len(p,d),0)
 for(const e of s.enemies.slice(0,2))merken53(s,{id:e.id,generation:e.generation??0,p,bis:s.t+24})
 assert.equal(marken53(s).length,2)
 wahl('Peil0');assert.equal(s.peil142.id,0);pruefen()
 wahl('Peil1');assert.equal(s.peil142.id,1);pruefen()
 d.zeit=d.limit-1;tick({},9)
 assert(!s.drohne136);assert.equal(g.mag,1);pruefen()
}
{
 const {s,g,ruhe,wahl,pruefen}=probe('steinwaechter')
 ruhe({under:true})
 wahl('Modul');wahl('Achse')
 assert(s.turm142.abwehr53);pruefen()
 ruhe({},100)
 const q={x:s.p.x,y:1,z:s.p.z-4,owner:'guard',item:'guardGrenade',born:s.t-.3,bounces:0,vx:0,vz:0,vy:0}
 s.projectiles.push(q);ruhe()
 assert(!s.projectiles.includes(q));assert.equal(g.mag,77)
 wahl('Modul');wahl('Sektor');wahl('Prio');wahl('Alarm');wahl('Spar')
 assert.equal(s.turm142.bogen53,120)
 const e=s.enemies[0];Object.assign(e,{x:s.p.x,z:s.p.z-5,y:0,state:'idle'})
 wahl('Ziel');assert.equal(s.turm142.ziel53.id,e.id)
 ruhe({},100);assert.equal(g.mag,77)
 e.state='combat';ruhe({},50)
 assert(g.mag<77&&g.mag>=75)
}
for(const id of Object.keys(auftraege53)){
 const {s,g,wahl,schauen,ruhe,pruefen}=probe('alpenblick',false,'port')
 wahl('Luft'+id)
 schauen({x:32.5,y:0,z:69.25})
 ruhe({fire:true},152);ruhe();ruhe({},27)
 const q=s.anflug142
 assert.equal(q?.art53,id)
 pruefen()
 q.live=false
 let teile=0
 const put=(m,...v)=>{teile++;assert(v.every(Number.isFinite))}
 welt142(s,{line(){},put})
 assert(teile>0,id+' Geometrie')
 const kopie=structuredClone(s);kopie.anflug142.dauer=1000
 assert.equal(restore(JSON.stringify(kopie),s.op),null)
 if(['kiste','spion'].includes(id)){ruhe({},842);pruefen()}
}
assert(sperre53({op:'swiss04'},'ac'))
assert(sperre53({op:'swiss08'},'ac'))
assert(sperre53({op:'swiss09'},'kiste'))
assert(!sperre53({op:'swiss04'},'spion'))
{
 const {s,g,tick,pruefen}=probe('hornisse')
 tick(abzug);tick({},35);tick({z:1},18)
 const d=s.drohne136
 assert(!d.spion)
 d.zeit=d.limit-1
 tick()
 assert(d.heim);pruefen()
 tick({},48);assert(!s.drohne136);assert.equal(g.mag,1)
}
{
 const {installUmwelt}=await import('../audio/umwelt.js')
 const clips=new Map()
 installUmwelt({createBuffer:(_,n)=>{
  const a=new Float32Array(n)
  return {getChannelData:()=>a}
 }},clips)
 for(const k of ['propeller53','ueberflug53']){
  const a=clips.get(k).getChannelData(0)
  assert(a.every(Number.isFinite)&&a.some(n=>n>.35))
 }
}
console.log('Vier Funkgeräte, sechs Luftaufträge, Geometrie, Anflüge, Frachtbilanz, Kontrollpunkte und Steuerung geprüft')
