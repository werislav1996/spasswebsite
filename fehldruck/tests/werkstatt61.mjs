// Die Optionen als echte Werkhofprofile anwenden, durchladen und wieder
// ausbauen. Die übrigen Aufsatzkombinationen prüfen die beiden 37er-Tests.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {ids61,schaefte61,magazine61,rahmen61,heck61,kurz61} from '../werkstatt-61.js'
import {capacity,config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {makeGun,current,planConfig,createWeapons,hauptSpec,updateWeapons} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {setRounds,roundsOf} from '../munition.js'
import {befehl} from '../umbau53.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {laufDelta} from '../arms-punkte.js'
import {laufspitze} from '../muendungsbild.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel,createArms}=await import('../arms.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const draw=s=>rig.probe(renderer,s,{})[0]
const auswahl=process.argv.length>2?process.argv.slice(2):ids61
const fehler=[]
let profile=0,bilder=0,achsen=0,wechsel=0,mix=0
const zahl=q=>q.children[0].geometry.drawRange.count/q.userData.indices
for(const id of auswahl){
 const [key,titel]=rahmen61[id]
 const grund=config({id})
 const w=createWeapons(),g=w.slots[w.slot]=makeGun(id)
 function einbau(c,k,v){
  const zeile=groups({id,...c}).find(o=>o.key===k)
  const opt=zeile?.options.filter(o=>o.value===v)
  assert(opt?.length===1&&opt[0].label&&!opt[0].disabled,id+' '+k+' '+v)
  const neu=waehleTeil({id,...c},k,v)
  assert(validConfig({id},null,neu),id+' '+JSON.stringify(neu))
  assert.equal(neu[k],v)
  const mods={[id]:{config:neu}}
  assert.deepEqual(decodeProfiles({version:9,mods}),mods)
  const umbau=planConfig(w,neu)
  assert(umbau.ok,id+' '+umbau.reason)
  assert.equal(umbau.gun.mag+umbau.gun.reserve,g.mag+g.reserve)
  profile++
  return neu
 }
 function foto(c,mag=capacity({id,...c})){
  const b=benchModel(id,{config:c},false,false,{mag})
  const gruppen=getrennt(b)
  if(gruppen.length!==1)fehler.push([id,c.schaft,c.geklappt,c.magazine,c.barrel,mag,gruppen.map(o=>o.name)])
  bilder++
  return b
 }
 const rahmen=einbau(grund,'gehaeuse',key)
 const lauf=kurz61[id]?einbau(rahmen,'barrel','compact61'):rahmen
 if(kurz61[id]){
  const neu=hauptSpec(w,{...g,...lauf}),alt=hauptSpec(w,{...g,...rahmen})
  assert(neu.range<alt.range&&neu.ads<alt.ads&&neu.kick>alt.kick,id)
  assert.equal(laufDelta({id,...lauf}),-kurz61[id])
 }
 const mag=Object.keys(magazine61).find(k=>magazine61[k][id])
 const c=mag?einbau(lauf,'magazine',mag):lauf
 const profil={config:c}
 if(mag){
  const n=magazine61[mag][id]
  assert.equal(capacity({id,...c}),n)
  for(const rest of [0,1,n-1,n]){
   const q=foto(c,rest).getObjectByName('Magazin · '+mag)
   const innen=q.getObjectByName('Sichtpatronen')
   const felder=innen?.userData.felder??n
   assert.equal(innen?zahl(innen):0,rest?Math.max(1,Math.floor(felder*rest/n)):0,id)
   if(mag==='clear')assert(q.getObjectByName('Klarsichthülle')?.material.transparent,id)
   if(mag==='curve')assert(q.getObjectByName('Bogenmagazin'))
   if(mag==='twin')for(const k of ['links','rechts'])assert.equal(q.getObjectByName('Doppeltrommel · '+k)?.rotation.y,0)
  }
  const s=schiessstand(id,{[id]:profil})
  const film=vorfuehrung(current(s.w),profil,'reload')
  for(const u of [.21,.51,.87,1,.51,0]){
   const probe=film.zeige(u*film.dauer),a=draw(probe)
   if(id==='nail'){
    assert(a.rail.visible&&a.schiene61.visible&&!a.schieneSerie.visible)
    assert.equal(a.nails,a.naegel61)
   }else{
    assert(a.magHold.every(Number.isFinite),id)
    assert.equal(a.magHold,a.holds[mag])
    if(u===1)assert(a.mag.visible&&!a.spare.visible)
   }
   if(u===1||u===0)assert.equal(current(probe.w).mag,n*u,id+' '+mag)
  }
  wechsel++
 }
 for(const [k,liste] of Object.entries(schaefte61))if(liste.includes(id)){
  const basis=id==='double'?einbau(c,'extra','holder'):c
  const schulter=einbau(basis,'schaft',k)
  const q=foto(schulter)
  assert(q.getObjectByName('Schaft · '+k),id+' '+k)
  if(k!=='skeleton'){
   const kurz=foto(einbau(schulter,'geklappt',true))
   const kappe=k==='draht'?'Drahtkappe':'Schubkappe'
   assert(kurz.getObjectByName(kappe).position.z<0,id)
  }
 }
 for(const v of lauf===rahmen?[c]:[rahmen,c]){
  const b=foto(v)
  assert(b.getObjectByName('Gehäuse · '+titel),id)
  const s=schiessstand(id,{[id]:{config:v}}),g=current(s.w),a=draw(s)
  assert.equal(g.gehaeuse,key)
  if(key==='karabinerrahmen')assert(a.karabinergriff?.parent===a.rahmenAktiv&&a.karabinergriff.visible,id)
  if(heck61[id]){
   assert.equal(a.magHome[2],heck61[id])
   assert.equal(a.mag.position.z,a.magHome[2])
   assert(a.heckschlitten.position.z>150&&a.fenster.position.z>100,id)
  }
  if(id==='double')assert(a.rahmenAktiv.gelenkTeil.parent===a.lauf)
  const teile=[]
  a.body.traverseVisible(o=>{if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)})
  for(let j=0;j<(id==='metalstorm'?4:id==='double'?2:1);j++){
   const p=laufspitze(a,j)
   if(id==='double'&&j)p.x=-p.x
   assert(Math.abs(p.z+a.front+laufDelta(g))<.001,id)
   const start=a.body.localToWorld(p.clone().add(new THREE.Vector3(0,0,-60)))
   const vektor=a.body.localToWorld(p.clone()).sub(start).normalize()
   const hit=new THREE.Raycaster(start,vektor).intersectObjects(teile,false)[0]
   assert(hit&&a.body.worldToLocal(hit.point).distanceTo(p)<4,id+' '+key+' '+v.barrel+' '+hit?.object.parent.name)
   achsen++
  }
  const serie=draw(schiessstand(id,{}))
  assert.equal(serie.rahmenAktiv,serie.serienRahmen)
  if(heck61[id]){
   assert(serie.magHome[2]<0&&serie.fenster.position.z<0)
   assert.equal(serie.heckschlitten.position.z,0)
  }
 }
 if(id!=='metalstorm')continue
 // Je nach erstem aktiven Lauf sind vier gleich grosse Säulen auch bei
 // gleichem Füllstand unterschiedlich belegt. Auf jede einzelne prüfen.
 const s=schiessstand(id,{[id]:profil}),kanone=current(s.w)
 for(const k of ['bauRohr0','bauRohr1','bauRohr1'])assert(befehl(s,kanone,k,()=>{}))
 const rohre=kanone.bau53.rohre
 function belegung(b,n,ab){
  const kassette=b.getObjectByName('Röhrenkassette')
  assert(!kassette.getObjectByName('Sichtpatronen'))
  const stapel=kassette.children.filter(o=>o.name.startsWith('Ladung · '))
  assert.equal(stapel.length,Math.min(4,n))
  for(const o of stapel){
   const j=+(o.position.x>0)+2*(o.position.z>0)
   assert.equal(o.name,'Ladung · '+rohre[j])
   const anzahl=Array.from({length:n},(_,i)=>(ab+i)%4).filter(k=>k===j).length
   assert.equal(zahl(o),anzahl)
   assert(o.children[0].geometry.drawRange.count<=o.children[0].geometry.index.count)
  }
  mix++
 }
 const bild=()=>benchModel(id,{},false,false,kanone)
 const n=capacity(kanone)
 kanone.salven142=1
 setRounds(kanone,Array.from({length:n},(_,j)=>rohre[j%4]))
 const voll=bild()
 for(let i=0;i<5;i++){
  const vor=kanone.count
  for(let j=0;j<120&&kanone.count===vor;j++){
   s.t+=1/60
   updateWeapons(s,{pressed:j%15===0,fire:true},1/60)
  }
  assert.equal(kanone.count,vor+1)
  assert.equal(kanone.mag,n-i-1)
  assert.equal(roundsOf(kanone)[0],rohre[kanone.count%4])
  belegung(bild(),kanone.mag,kanone.count)
 }
 for(let rest=0;rest<=n;rest++){
  setRounds(kanone,Array.from({length:rest},(_,j)=>rohre[(j+kanone.count)%4]))
  belegung(bild(),rest,kanone.count)
 }
 belegung(voll,n,0)
}
// Die Baikal wechselt als Paar auf den vorgesehenen Kurzlauf und
// löst auch eingeschobene Schäfte. Die gewählte Kippgabel bleibt dran.
for(const id of ['double','mp7','mp9'])if(auswahl.includes(id)){
 const teil=(c,key,v)=>waehleTeil({id,...c},key,v)
 const form=teil(config({id}),'gehaeuse',rahmen61[id][0])
 for(const schaft of id==='double'?['draht','telescopic']:[null]){
  const einzel=schaft?teil(teil(teil(form,'barrel','compact61'),'schaft',schaft),'geklappt',true):teil(form,'magazine','curve')
  const paar=teil(einzel,'akimbo',true)
  assert(paar.akimbo&&validConfig({id},null,paar),id)
  assert.equal(paar.gehaeuse,form.gehaeuse)
  if(schaft){
   assert.equal(paar.barrel,'short')
   assert.equal(paar.schaft,'none')
   assert.equal(paar.geklappt,false)
   assert.equal(teil(paar,'barrel','compact61').akimbo,false)
  }else assert.equal(paar.magazine,'curve')
  const p={config:paar},s=schiessstand(id,{[id]:p}),g=current(s.w)
  assert(g.akimbo,id)
  const film=vorfuehrung(g,p,'reload')
  const haende=new Set()
  for(const t of [.23,.71,1,.23]){
   const bild=film.zeige(t*film.dauer)
   // Beim Laden steckt die andere Waffe im Holster. Nach dem letzten
   // Handgriff kommen beide mit ihrem zugehörigen Gehäuse zurück.
   const teile=rig.probe(renderer,bild,{}).filter(a=>a.body.visible)
   assert.equal(teile.length,t===1?2:1,id+' '+t)
   for(const a of teile){
    if(t<1)haende.add(a.side)
    assert.equal(a.rahmenAktiv.name,'Gehäuse · '+rahmen61[id][1])
    if(!schaft)assert.equal(a.magHold,a.holds.curve)
   }
  }
  assert.equal(haende.size,2,id)
 }
}
console.log({modelle:auswahl.length,profile,bilder,achsen,wechsel,mix})
assert.deepEqual(fehler,[])
