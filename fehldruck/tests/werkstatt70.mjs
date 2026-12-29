// Neue Fronten auf jedem passenden Rahmen mit leerem Magazin prüfen.
// Eine zweite Aufnahme zeigt den tatsächlichen Umbau und den Rückweg.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {laufDelta,aufsatzLaenge} from '../arms-punkte.js'
import {ids70,rahmen70,lauf70,laufText70,profile70,proben70} from '../werkstatt-70.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current,weaponSpec} from '../weapons.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const {Vector3,Raycaster}=THREE
const ray=new Raycaster(),fehler=[]
const auswahl=process.argv.length>2?process.argv.slice(2):ids70
const opt=(g,k)=>groups(g).find(o=>o.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
const zeichne=s=>rig.probe(renderer,s,{low:true})[0]
let kombis=0,achsen=0,vorfuehrungen=0,wechsel=0
assert.equal(ids70.length,7)
for(const id of auswahl){
 const grund={id,...config({id})},[form,titel]=rahmen70[id]
 assert.deepEqual(sonderproben({...grund,gehaeuse:form}),[proben70[id]])
 const serie=weaponSpec(schiessstand(id).w)
 const vorne=Object.keys(profile70),rohre=Object.keys(lauf70[id])
 assert.equal(vorne.length,2)
 assert.equal(rohre.length,2)
 for(const k of vorne)assert(opt(grund,'vorderschaft').includes(k),id)
 for(const k of rohre)assert(opt(grund,'barrel').includes(k),id)
 for(const gehaeuse of opt(grund,'gehaeuse')){
  const b=waehleTeil(grund,'gehaeuse',gehaeuse)
  const laser=opt({id,...b},'laser').includes('combo')?'combo':'none'
  for(const barrel of rohre)for(const vorderschaft of vorne){
   const c={...b,barrel,vorderschaft,laser},p={config:c},mods={[id]:p}
   const name=[id,gehaeuse,barrel,vorderschaft].join('/')
   assert(validConfig(grund,null,c),name)
   assert.deepEqual(decodeProfiles({version:9,mods}),mods)
   const s=schiessstand(id,mods),g=current(s.w),daten=weaponSpec(s.w)
   assert.equal(g.barrel,barrel,name)
   assert.equal(g.gehaeuse,gehaeuse,name)
   assert.equal(g.vorderschaft,vorderschaft,name)
   assert(id!=='vss'||g.muzzle==='suppressor'&&g.silencer)
   const schnell=barrel==='rippe70'
   assert.equal(daten.ads<serie.ads,schnell,name)
   assert.equal(daten.kick>serie.kick,schnell,name)
   const o=benchModel(id,p,false,false,{...g,mag:0,rounds:[]}).children[0]
   if(gehaeuse===form)assert(o.getObjectByName('Gehäuse · '+titel),name)
   assert(o.getObjectByName('Vorderschaft · '+profile70[vorderschaft][0]),name)
   assert(o.getObjectByName(laufText70[barrel][0]),name)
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
   function treffer(q,z,richtung){
    const start=q.localToWorld(new Vector3(0,0,z))
    ray.set(start,q.localToWorld(new Vector3(0,0,z+richtung)).sub(start).normalize())
    achsen++
    return ray.intersectObjects(teile,false)[0]
   }
   const mund=a.points.muzzle
   assert.equal(mund.position.z,-a.front-laufDelta(g)-aufsatzLaenge(g),name)
   const spitze=treffer(mund,-80,1)
   if(!spitze||Math.abs(mund.worldToLocal(spitze.point).z)>3)fehler.push([name,'Mündung'])
   if(laser!=='none')for(const [quelle,d] of [[a.leuchte,21],[a.led,4]]){
    assert(a.laser.visible&&quelle.visible,name)
    const hit=treffer(quelle,-d,-1)
    if(hit)fehler.push([name,quelle.name,hit.object.parent.name])
   }
  }
 }
 for(const barrel of rohre){
  const p={config:{...config({id}),barrel}},g=current(schiessstand(id,{[id]:p}).w)
  const f=vorfuehrung(g,p,'install'),start=f.zeige(.01)
  const r=start.w.install
  assert(r,id)
  const zeit=r.start-start.t+.01, bild=u=>zeichne(f.zeige(zeit+u*r.duration))
  const lage=bild(.52).laeufe[barrel].position.clone()
  assert(lage.x<0,id)
  const a=zeichne(f.zeige(f.dauer))
  assert(lage.z+lauf70[id][barrel][1]<-a.front,id+' Ausschwenken')
  assert.equal(a.laeufe[barrel].position.z,-a.front)
  assert(a.laeufe[barrel].visible)
  assert(bild(.52).laeufe[barrel].position.equals(lage))
  wechsel++
 }
 const p={config:waehleTeil(grund,'gehaeuse',form)},g=current(schiessstand(id,{[id]:p}).w)
 const film=vorfuehrung(g,p,proben70[id].art)
 assert(film.ablauf().marken.length)
 for(const t of [0,.36,.67,1,.36]){
  const a=zeichne(film.zeige(film.dauer*t))
  assert.equal(a.rahmenAktiv.name,'Gehäuse · '+titel)
  assert(a.body.matrixWorld.elements.every(Number.isFinite))
 }
 vorfuehrungen++
}
console.log({kombis,achsen,vorfuehrungen,wechsel,fehler:fehler.length})
assert.deepEqual(fehler.slice(0,20),[])
