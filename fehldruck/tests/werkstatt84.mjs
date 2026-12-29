// Die neuen Karabiner tragen den Vordergriff am Gehäuse. Er muss
// mitwandern, während Schlitten, Schaft und Beleuchtung unabhängig bleiben.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {ids84,rahmen84,schaefte84} from '../werkstatt-84.js'
import {rahmen80} from '../werkstatt-80.js'
import {config,groups,waehleTeil,validConfig} from '../ausruestung.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {current} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {getrennt} from './werkstatt-kontakt.mjs'
import {paarpruefung} from './werkstatt-paargeometrie.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const {Vector3:V,Raycaster}=THREE
const ray=new Raycaster(),hand=rig.scene.getObjectByName('Hand-L'),fehler=[]
const optionen=(g,k)=>groups(g).find(o=>o.key===k)?.options.filter(q=>!q.disabled).map(q=>q.value)??[]
const probe=s=>rig.probe(renderer,s,{low:true})
const auswahl=process.argv.length>2?process.argv.slice(2):ids84
const schnitte=new Set(),kontrolle=paarpruefung(schnitte)
let aufbauten=0,achsen=0,griffe=0,paare=0,wechsel=0,posen=0
function licht(a,name){
 const teile=[]
 function sammeln(m){
  if(!m.visible||m===a.laser)return
  if(m.geometry?.attributes.paint&&!m.material.defines?.INK)teile.push(m)
  for(const q of m.children)sammeln(q)
 }
 sammeln(a.body)
 for(const [quelle,d] of [[a.leuchte,21],[a.led,4]]){
  if(!a.laser?.visible||!quelle.visible)continue
  const p=quelle.localToWorld(new V(0,0,-d))
  ray.set(p,quelle.localToWorld(new V(0,0,-d-1)).sub(p).normalize())
  const hit=ray.intersectObjects(teile,false)[0]
  if(hit)fehler.push([name,quelle.name,hit.object.parent.name])
  achsen++
 }
}

for(const id of auswahl){
 const basis={id,...config({id})}
 const [form,titel]=rahmen84[id]??rahmen80[id]
 const neu=Object.keys(schaefte84).find(k=>schaefte84[k].includes(id))
 function aufbau(c){
  const name=[id,c.gehaeuse,c.schaft,c.geklappt,c.barrel,c.vorderschaft].join('/')
  const profil={config:c},mods={[id]:profil}
  assert(validConfig(basis,null,c),name)
  assert.deepEqual(decodeProfiles({version:9,mods}),mods)
  const s=schiessstand(id,mods),g=current(s.w)
  assert.deepEqual(config(g),c,name)
  const modell=benchModel(id,profil,false,false,{...g,mag:0,rounds:[]}).children[0]
  if(c.gehaeuse===form)assert(modell.getObjectByName('Gehäuse · '+titel),name)
  if(c.schaft===neu)assert(modell.getObjectByName('Schaft · '+neu),name)
  const inseln=getrennt(modell)
  if(inseln.length!==1)fehler.push([name,'Kontakt',inseln.map(e=>e.name)])
  s.t=5
  const [a]=probe(s)
  licht(a,name)
  if(neu&&c.gehaeuse===form){
   const q=a.rahmenAktiv.griff80
   assert.equal(q.parent,a.rahmenAktiv)
   const p=q.worldToLocal(hand.getWorldPosition(new V()))
   if(p.distanceTo(new V(0,-30,0))>=12)fehler.push([name,'Hand',p.toArray()])
   griffe++
  }
  if(c.schaft==='klapp84'){
   assert(a.schaftlager.visible&&a.schaftlager.children.length>0,name)
   assert.equal(Math.abs(a.schulter.klapp84.rotation.y)>3,c.geklappt,name)
  }else if(a.schaftlager)assert(!a.schaftlager.visible,name)
  aufbauten++
 }
 // Jedes neue Schulterstück auch auf allen älteren Gehäusen prüfen.
 if(neu)for(const key of optionen(basis,'gehaeuse')){
  const c=waehleTeil(basis,'gehaeuse',key)
  const laser=optionen({id,...c},'laser').includes('combo')?'combo':c.laser
  for(const geklappt of neu==='klapp84'?[false,true]:[false])
   aufbau({...c,schaft:neu,geklappt,laser})
 }
 const grund=waehleTeil(basis,'gehaeuse',form)
 const b={id,...grund}
 const laser=optionen(b,'laser').includes('combo')?'combo':grund.laser
 for(const barrel of optionen(b,'barrel')){
  for(const vorderschaft of neu?[grund.vorderschaft]:optionen(b,'vorderschaft')){
   for(const schaft of neu?optionen(b,'schaft'):['body','sporn79']){
    aufbau({...grund,laser,barrel,vorderschaft,schaft})
   }
  }
 }
 const c={...grund,laser,schaft:neu??'sporn79'},p={config:c}
 const g=current(schiessstand(id,{[id]:p}).w)
 const f=vorfuehrung(g,p,'install','gehaeuse')
 assert.equal(f.ablauf().marken.filter(q=>q.art==='lock').length,2,id)
 const ende=f.zeige(f.dauer)
 assert.deepEqual(config(current(ende.w)),c,id)
 assert.equal(probe(ende)[0].rahmenAktiv.name,'Gehäuse · '+titel,id)
 wechsel++
 if(!neu)continue
 // Alle Schlitten laufen im neuen Gehäuse und in der älteren Wiege.
 for(const gehaeuse of [form,'wiege80'])for(const slide of optionen(b,'slide')){
  const profil={config:{...c,gehaeuse,slide}}
  assert(validConfig(basis,null,profil.config),id)
  const vorlage=current(schiessstand(id,{[id]:profil}).w)
  const film=vorfuehrung(vorlage,profil,'shot')
  const zeit=film.ablauf().marken.find(o=>o.art==='shot').zeit
  const a=probe(film.zeige(0))[0]
  const ruhe=a.slide.position.z,lage=a.rahmenAktiv.griff80.position.clone()
  const hub=[0,.023,.055,.08].map(d=>{
   const [q]=probe(film.zeige(zeit+d))
   assert(q.rahmenAktiv.griff80.position.equals(lage),id)
   const name=[id,gehaeuse,slide,d].join('/')
   kontrolle.kontakt(q.slide,q.rahmenAktiv,name)
   kontrolle.kontakt(q.laser,q.rahmenAktiv.griff80,name+' Licht')
   posen++
   return q.slide.position.z-ruhe
  })
  assert(Math.max(...hub)>6,id+' Schlitten')
 }
 const paar=waehleTeil({id,...c},'akimbo',true)
 assert(paar.akimbo&&paar.gehaeuse===form&&paar.schaft===neu,id)
 const profil={config:paar},w=schiessstand(id,{[id]:profil}).w
 const laden=vorfuehrung(current(w),profil,'aim')
 const [r,l]=probe(laden.zeige(laden.dauer*.47))
 assert(r.body.visible&&l.body.visible&&r.laser.visible&&l.laser.visible,id)
 assert(r.laser.position.x>0&&l.laser.position.x<0,id)
 licht(r,id+' rechts')
 licht(l,id+' links')
 paare++
}
console.log({aufbauten,achsen,griffe,paare,wechsel,posen,schnitte:[...schnitte].slice(0,10),fehler:fehler.slice(0,12)})
if(auswahl===ids84)assert(aufbauten>=100&&achsen>=140&&griffe>25&&paare===3&&wechsel===5&&posen>=104)
assert.deepEqual(fehler,[])
assert.deepEqual([...schnitte],[])
