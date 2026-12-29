import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {ai,injure} from '../combat.js'
import {feldposten} from '../dienst.js'
import {ladebild} from '../dienst-ladebild.js'
import {stance} from '../dienst-haltung.js'
import {schonung} from '../dienst-wunden.js'
import {gefahr,geschuetzt,gefahrBlick} from '../dienst-schutz.js'
import {allEditions} from '../extras.js'
import {impact} from '../environment.js'
import {fireZone} from '../wirkung.js'
import {dist,stand,wall} from '../space.js'
import {restore} from '../save.js'
import {lesen} from '../swiss-lauf.js'
import './anwesenheit.mjs'

const {cast}=await import('../actors.js')
const bilder=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
const dt=1/120,kopie=({x,y,z})=>({x,y,z}),still=()=>{}
const szene=new THREE.Scene(),crew=cast(szene,bilder,newGame())
function bild(s,e){
 crew.update(s,dt,{gore:'off'})
 const r=crew.rigs[e.id]
 r.root.updateMatrixWorld(true)
 r.root.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
 return r
}
const punkt=g=>g.getWorldPosition(new THREE.Vector3())
{
 const s=newGame(false,'swiss01'),e=s.enemies[0]
 const geprueft=new Set()
 Object.assign(e,{state:'combat',yaw:0,walk:0,kind:'guard',shield:null})
 Object.assign(s.p,{x:e.x,y:e.y,z:e.z-2})
 for(const [rolle,job] of Object.entries(feldposten)){
  const id=job.id
  if(!id||geprueft.has(id))continue
  e.sw.rolle=rolle;crew.select(s)
  const r=crew.rigs[e.id]
  assert.equal(r.job.id,id)
  const dauer=job.reload
  e.reload=8+dauer
  const ansichten=new Set(),teile=new Set()
  for(const u of [0,.21,.32,.41,.48,.56,.68,.772,.81,.875,.95,1]){
   s.t=8+u*dauer
   const erwartet=ladebild(id,e.reload-s.t,dauer,50)
   const vor=JSON.stringify(e)
   bild(s,e)
   assert.equal(JSON.stringify(e),vor)
   assert(r.root.visible&&r.weapon.visible,id)
   assert.equal(r.mag.visible,erwartet.sichtbar,id)
   if(id==='revolver'){
    const achse=r.weapon.worldToLocal(r.mag.localToWorld(new THREE.Vector3(0,.044,.123)))
    assert(Math.abs(achse.z-.085)<.0001&&Math.abs(achse.x-erwartet.achse)<.0001)
   }
   assert(Math.abs(r.mag.position.z-erwartet.z)<1e-6,id)
   assert(punkt(r.limbs[0].wrist).distanceTo(punkt(r.weapon))<.002,id)
   ansichten.add([...r.mag.position.toArray(),...r.mag.quaternion.toArray()].map(n=>n.toFixed(3)).join())
   for(const [name,g] of r.extras)if(g.visible)teile.add(name)
  }
  assert(ansichten.size>=3,id)
  const name=({lmg:'Gurtdeckel',revolver:'Trommellader',double:'Nachschub double',
    pump:'Nachschub pump',lever:'Nachschub lever'})[id]||'Schieber '+id
  assert(teile.has(name)&&!r.extras.get(name).visible,id)
  assert.equal(r.mag.position.y,-.132)
  assert.equal(r.mag.rotation.x,0)
  geprueft.add(id)
 }
 assert.equal(geprueft.size,13)
}
console.log('13 Gegnerwaffen mit Griff, Magazin, sichtbarer Mechanik und Rückkehr in den Anschlag geprüft.')
{
 const e=newGame().enemies[0]
 Object.assign(e,{hit:1,impactWeight:1})
 const reaktion=(zone,zeit)=>{e.zone=zone;return stance(e,1+zeit,0).hit}
 assert(reaktion('head',.037)>reaktion('leg',.037))
 assert(reaktion('leg',.36)>reaktion('torso',.36))
 assert.equal(reaktion('leg',.45),0)
}

for(const abbruch of ['treffer','rauch',null]){
 const s=newGame(),[a,,b]=s.enemies,ereignisse=[],emit=v=>ereignisse.push(v.action)
 s.t=8;s.flags.shot=s.flags.call=true;s.vanAt=0;s.stage=b.group
 Object.assign(s.p,{x:17,z:63,yaw:0})
 for(const e of s.enemies)if(e!==a&&e!==b)e.stun=100
 for(const e of [a,b])Object.assign(e,{x:e===b?17:18.1,z:55,yaw:Math.PI,
  state:'combat',visible:true,goal:kopie(s.p),lastSeen:s.t,seekAt:99})
 s.clouds.push({x:17,y:1,z:59,until:13,rauch:true})
 injure(s,b,63,{x:b.x,y:1,z:b.z},'pistol',emit)
 const hp=b.hp
 assert.equal(a.assisting,b.id)
 const takt=()=>{s.t+=dt;ai(s,dt,emit)}
 for(let i=0;i<540&&a.behandlung==null;i++)takt()
 assert(a.behandlung&&b.wasDragged&&dist(a,b)<1.09)
 assert(schonung(b,s.t)>.9)
 const geladen=restore(JSON.stringify(s))
 assert(geladen)
 const defekt=structuredClone(s)
 defekt.enemies[a.id].behandlung=99
 assert.equal(restore(JSON.stringify(defekt)),null)
 crew.select(s)
 assert(!bild(s,a).weapon.visible)
 if(abbruch==='rauch')s.clouds=[]
 if(abbruch==='treffer')injure(s,a,4,{x:a.x,y:1,z:a.z},'pistol',emit)
 for(let i=0;i<143;i++)takt()
 assert(a.behandlung==null&&b.rescuedBy==null&&a.assisting==null)
 assert.equal(b.hp,hp)
 assert.equal(ereignisse.includes('bandaged'),!abbruch)
 if(abbruch)assert(b.verbandAt==null)
 else{
  assert(b.verbandAt&&schonung(b,s.t)===0)
  assert(dist(a,b)>.5)
  assert(bild(s,b).extras.get('Druckverband').visible)
  assert(restore(JSON.stringify(s)))
  for(let i=0;i<143;i++){geladen.t+=dt;ai(geladen,dt,still)}
  assert.equal(geladen.enemies[b.id].verbandAt,b.verbandAt)
 }
}
console.log('Bergung, Verband, Abbruch bei Beschuss und Sichtkontakt sowie Laden mitten in der Versorgung geprüft.')

// Das Regal im Hafen lässt sich mit zwei echten Treffern zerstören.
for(const grund of ['regal','besetzt','feuer','gas']){
 const s=newGame(false,'port'),e=s.enemies[0],events=[]
 stand(s,s.p.x,s.p.y,s.p.z)
 const b=allEditions.port.breakables.find(b=>b.kind==='shelf')
 const schutz={x:b.x,y:0,z:b.front+1}
 Object.assign(s.p,{x:b.x,y:0,z:b.back-1})
 Object.assign(e,{...schutz,x:schutz.x+1.4,state:'combat',visible:false,goal:kopie(s.p),reload:13,cover:schutz})
 s.t=10
 s.flags.shot=s.flags.call=true;s.vanAt=0;s.stage=e.group
 Object.assign(e,{check:91,shot:20,seekAt:25,lastSeen:10})
 for(const w of s.enemies)if(w!==e)w.stun=100
 const emit=v=>{if(v.action)events.push(v.action)}
 const blick=gefahrBlick(s,e)
 assert(geschuetzt(s,blick,schutz))
 ai(s,dt,emit)
 assert.equal(e.cover,schutz)
 s.t+=.5
 if(grund==='regal'){
  const h=wall(s,{...s.p,y:1.25},{x:0,y:0,z:1},2)
  for(const id of ['pistol','rifle'])impact(s,h,{id},still)
  assert(!geschuetzt(s,blick,schutz))
 }else if(grund==='besetzt')s.enemies[2].cover=kopie(schutz)
 else{
  const quelle=grund==='gas'?{id:'gl',load:'gas'}:{id:'akm',load:'fire'}
  fireZone(s,quelle,{...schutz,y:.048},still)
  assert(gefahr(s,schutz),grund+' am bisherigen Deckungsplatz')
 }
 e.route=[schutz];e.think=12
 const abstand=dist(e,schutz)
 ai(s,dt,emit)
 if(grund==='feuer'){
  // Die Wache weicht dem sichtbaren Brand sofort aus. Erst außerhalb
  // des Fluchtbereichs übernimmt die normale Deckungssuche wieder.
  assert(dist(e,schutz)>abstand,'Wache muss sich vom Brand entfernen')
  const frist=Math.min(s.fireZones[0].until,e.reload)
  while(e.cover===schutz&&s.t+dt<frist){
   assert(!e.route.includes(schutz),'Rückweg ins Feuer')
   s.t+=dt
   ai(s,dt,emit)
  }
  assert(gefahr(s,schutz),'Deckungswechsel noch während des Brands')
  assert(dist(e,schutz)>abstand,'Abstand zum Feuer nach dem Ausweichen')
 }
 assert.notDeepEqual(e.cover,schutz)
 assert(!e.route.includes(schutz))
 assert.equal(e.reload,13)
 if(grund==='regal')assert.equal(e.cover,null)
 else{
  assert(e.cover&&!gefahr(s,e.cover)&&geschuetzt(s,blick,e.cover))
  assert.deepEqual(events,['relocate'])
 }
}
{
 const s=newGame(false,'swiss01')
 s.enemies[0].behandlung=0
 assert(!lesen(JSON.stringify(s)))
}
console.log('Zerstörte Deckung, Reservierung, Feuer und Gas sowie ungültige Hilfszustände geprüft.')
