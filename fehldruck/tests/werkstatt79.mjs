// Alle zwölf Modelle in allen Gehäusen. Sichtbare Auflage, Fugen, freie
// Lichtachsen und echte Montagebewegung über dieselbe Kamera wie im Spiel.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {laufDelta,aufsatzLaenge} from '../arms-punkte.js'
import {ids79,vorne79,vorderteile79,lauf79,laufText79,schaefte79} from '../werkstatt-79.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current,weaponSpec} from '../weapons.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const {Vector3:V,Raycaster}=THREE
const ray=new Raycaster(),fehler=[]
const auswahl=process.argv.length>2?process.argv.slice(2):ids79
const opt=(g,k)=>groups(g).find(o=>o.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
const zeichne=s=>rig.probe(renderer,s,{low:true})[0]
let kombis=0,achsen=0,wechsel=0
assert.equal(ids79.length,12)
for(const id of auswahl){
 const grund={id,...config({id})},serie=weaponSpec(schiessstand(id).w)
 const vorne=vorne79[id]??[],rohre=Object.keys(lauf79[id]??{})
 const schulter=Object.keys(schaefte79).filter(k=>schaefte79[k].includes(id))
 for(const k of vorne)assert(opt(grund,'vorderschaft').includes(k),id)
 for(const k of rohre)assert(opt(grund,'barrel').includes(k),id)
 for(const k of schulter)assert(opt(grund,'schaft').includes(k),id)
 for(const gehaeuse of opt(grund,'gehaeuse')){
  const b=waehleTeil(grund,'gehaeuse',gehaeuse)
  const laser=opt({id,...b},'laser').includes('combo')?'combo':'none'
  for(const barrel of new Set([...rohre,grund.barrel]))for(const vorderschaft of vorne.length?vorne:[b.vorderschaft]){
   const schaft=schulter[0]??b.schaft
   const c={...b,barrel,vorderschaft,laser,schaft},p={config:c},mods={[id]:p}
   const name=[id,gehaeuse,barrel,vorderschaft,schaft].join('/')
   assert(validConfig(grund,null,c),name)
   assert.deepEqual(decodeProfiles({version:9,mods}),mods)
   const s=schiessstand(id,mods),g=current(s.w)
   assert.deepEqual(config(g),c,name)
   const o=benchModel(id,p,false,false,{...g,mag:0,rounds:[]}).children[0]
   if(schulter.length)assert(o.getObjectByName('Schaft · '+schaft),name)
   if(vorne.length)assert(o.getObjectByName('Vorderschaft · '+vorderteile79[vorderschaft][0]),name)
   const inseln=getrennt(o)
   if(inseln.length!==1)fehler.push([name,'Kontakt',inseln.map(x=>x.name)])
   kombis++
   const a=zeichne(s),teile=[]
   const sammeln=m=>{
    if(!m.visible||m===a.laser)return
    if(m.geometry?.attributes.paint&&!m.material.defines?.INK)teile.push(m)
    for(const q of m.children)sammeln(q)
   }
   sammeln(a.body)
   function treffer(q,xyz,d){
    const start=q.localToWorld(new V(...xyz))
    ray.set(start,q.localToWorld(new V(...xyz).add(new V(...d))).sub(start).normalize())
    achsen++
    return ray.intersectObjects(teile,false)[0]
   }
   const mund=a.points.muzzle
   assert.equal(mund.position.z,-a.front-laufDelta(g)-aufsatzLaenge(g),name)
   if(rohre.includes(barrel)){
    assert(o.getObjectByName(laufText79[barrel][0]),name)
    const spitze=treffer(mund,[0,0,-80],[0,0,1])
    if(!spitze||Math.abs(mund.worldToLocal(spitze.point).z)>4)fehler.push([name,'Mündung'])
   }
   if(laser!=='none')for(const [quelle,d] of [[a.leuchte,21],[a.led,4]]){
    assert(a.laser.visible&&quelle.visible,name)
    const hit=treffer(quelle,[0,0,-d],[0,0,-1])
    if(hit)fehler.push([name,quelle.name,hit.object.parent.name])
   }
   if(vorne.length){
    const sichtbar=[0,-20,20,-35,35].some(z=>[-4,4,-12,-20].some(y=>
     treffer(a.vorn,[-180,y,z],[1,0,0])?.object.parent===a.vorn))
    if(!sichtbar)fehler.push([name,'verdeckt'])
   }
  }
 }
 for(const barrel of rohre){
  const p={config:{...config({id}),barrel}},s=schiessstand(id,{[id]:p}),g=current(s.w)
  assert.equal(weaponSpec(s.w).ads<serie.ads,barrel==='flach79',id)
  const f=vorfuehrung(g,p,'install'),start=f.zeige(.01)
  const r=start.w.install
  assert(r,id)
  const zeit=r.start-start.t+.01,bild=u=>zeichne(f.zeige(zeit+u*r.duration))
  const lage=bild(.52).laeufe[barrel].position.clone()
  assert(lage.x<0,id)
  const a=zeichne(f.zeige(f.dauer))
  assert(lage.z+lauf79[id][barrel][1]<-a.front,id+' Ausschwenken')
  assert.equal(a.laeufe[barrel].position.z,-a.front)
  assert(a.laeufe[barrel].visible)
  assert(bild(.52).laeufe[barrel].position.equals(lage))
  wechsel++
  if(id==='s18'){
   const film=vorfuehrung(g,p,'shot')
   const t=film.ablauf().marken.find(m=>m.art==='shot').zeit
   const schuss=zeichne(film.zeige(t+.09))
   assert.equal(schuss.laeufe[barrel].parent,schuss.returning)
   assert(schuss.returning.position.z>30)
  }
 }
 if(id==='nitro')for(const vorderschaft of vorne){
  const p={config:{...config({id}),vorderschaft}}
  const film=vorfuehrung(current(schiessstand(id,{[id]:p}).w),p,'reload','leer')
  let winkel=0
  for(let i=0;i<16;i++){
   const a=zeichne(film.zeige(film.dauer*i/16))
   assert.equal(a.vorn.parent,a.neu.rohre)
   assert(!a.neu.serienVorderschaft.visible)
   winkel=Math.max(winkel,Math.abs(a.neu.gelenk.rotation.x))
   const bild=a.vorn.localToWorld(new V(-35,0,0))
   assert(bild.distanceTo(a.points.vorderschaft.getWorldPosition(new V()))<.001)
  }
  assert(winkel>.25)
 }
 if(id==='fmg9'){
  const p={config:{...config({id}),schaft:'falt79'}}
  const film=vorfuehrung(current(schiessstand(id,{[id]:p}).w),p,'schaft')
  const lage=u=>zeichne(film.zeige(film.dauer*u)).schulter.falt79.rotation.y
  assert(Math.abs(lage(.5)-lage(0))>3)
  const stock=zeichne(film.zeige(film.dauer*.5)).schulter.falt79
  const kappe=new V(-stock.position.x,0,167).applyQuaternion(stock.quaternion).add(stock.position)
  assert(Math.abs(kappe.x)>60&&kappe.z<0)
  assert.equal(lage(1),lage(0))
  const klappe={config:{...p.config,gehaeuse:'frei29'}}
  const koffer=vorfuehrung(current(schiessstand(id,{[id]:klappe}).w),klappe,'inspect')
  const drehung=u=>zeichne(koffer.zeige(koffer.dauer*u)).schulter.falt79.getObjectByName('Scharnier').rotation.x
  assert(drehung(.45)>3)
  assert.equal(drehung(1),0)
 }
}
console.log({kombis,achsen,wechsel,fehler:fehler.length})
assert.deepEqual(fehler.slice(0,30),[])
