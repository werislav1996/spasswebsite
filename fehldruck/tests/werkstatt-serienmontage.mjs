// node tests/werkstatt-serienmontage.mjs [Modell-ID ...]
// Eine Wahl je Teil mit ihren nötigen Voraussetzungen. Keine beliebigen
// Kreuzprodukte. Alle sechs Vorlagen werden zusätzlich unverändert geprüft.
import assert from 'node:assert/strict'
import {Worker,workerData,parentPort} from 'node:worker_threads'
import {getrennt} from './werkstatt-kontakt.mjs'
import {modelle} from '../werkstatt-suche.js'
import {alle142} from './arsenal142-liste.mjs'
import {entwurf} from '../werkstatt-vorschlag.js'
import {config,groups,validConfig,waehleTeil,capacity,klappbar} from '../ausruestung.js'
import {applyDefault,createWeapons,makeGun} from '../weapons.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {sdLauf,sdProfile} from '../werkstatt-sd.js'
import {gedaempft,mitLicht,mitLaser,gehaeuse} from '../werkstatt-teile.js'
import {laufDelta,aufsatzLaenge,laserOffset} from '../arms-punkte.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {benchModel,createArms}=await import('../arms.js')

const auswahl=workerData?.serie??(process.argv.length>2?process.argv.slice(2):modelle)
assert.deepEqual([...modelle].sort(),[...alle142].sort())
assert.equal(new Set(modelle).size,142)
for(const id of auswahl)assert(modelle.includes(id),id+' ist kein Serienmodell')
const vorlagen={serie:'serie',klassisch:false,modern:true,frei:'frei',kitmodern:'kitmodern',kittaktik:'kittaktik'}
function faelle(id){
 const serie=config({id}),teile=new Map(),angebot=new Set()
 const basis={id,...serie}
 const reihe=(g,key)=>groups(g).find(r=>r.key===key)?.options??[]
 const ausbau=(g,key,value)=>{
  const c=waehleTeil(g,key,value)
  assert.equal(c[key],value,id+' '+key)
  assert(validConfig(basis,null,c),id+' '+key+' '+value+' auf '+g.gehaeuse)
  return c
 }
 function merken(g,key,o){
  const name=key+'='+o.value
  angebot.add(name)
  if(o.disabled||teile.has(name))return
  assert(o.label&&!o.label.includes('undefined'),id+' '+name)
  const c=ausbau(g,key,o.value)
  teile.set(name,c)
 }
 // Erst die Serie. Für kitgebundene Teile genügt das kleinste passende
 // Gehäuse. Der Extended-Schlitten braucht zuvor den langen Lauf.
 for(const {value} of reihe(basis,'gehaeuse')){
  const g={id,...ausbau(basis,'gehaeuse',value)}
  for(const {key,options} of groups(g))for(const o of options)merken(g,key,o)
  if(reihe(g,'slide').some(o=>o.value==='extended')){
   const lang={id,...ausbau(g,'barrel','long')}
   for(const o of reihe(lang,'slide'))merken(lang,'slide',o)
  }
 }
 const bilder=new Map([[JSON.stringify(serie),{wahl:'Grundform',profil:{config:serie}}]])
 for(const [wahl,c] of teile){
  const schluessel=JSON.stringify(c)
  if(!bilder.has(schluessel))bilder.set(schluessel,{wahl,profil:{config:c}})
  const g={id,...c}
  // Diese Schalter werden erst mit der jeweiligen Aufnahme eingeblendet.
  const schalter=wahl.startsWith('schaft=')&&klappbar(c.schaft)?'geklappt':
   wahl.startsWith('optic=')||wahl.endsWith('=lupe')?'zoom':null
  if(!schalter)continue
  for(const o of reihe(g,schalter)){
   merken(g,schalter,o)
   if(!o.value)continue
   const q=ausbau(g,schalter,o.value)
   bilder.set(JSON.stringify(q),{wahl:wahl+' '+schalter+'='+o.value,profil:{config:q}})
  }
 }
 assert.deepEqual([...angebot].filter(k=>!teile.has(k)),[],id+' nicht erreichbare Optionen')
 const tests=[...bilder.values()]
 for(const [wahl,art] of Object.entries(vorlagen))tests.push({wahl,profil:entwurf(id,null,art)})
 return {tests,anzahl:teile.size}
}

const renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const muendungen={suppressor:'Schalldämpfer',duplex:'Doppeldämpfer · Farbringe',brake:'Abnehmbare Mündungsbremse',
 flash:'Mündungsfeuerdämpfer',linear:'Linearkompensator'}
const gesehen=new WeakSet()
const zahl={modelle:0,optionen:0,vorlagen:0,aufbauten:0,kontakte:0,glaeser:0,okulare:0,lichtwege:0}
function geometrie(o){
 assert(o.visible&&!o.userData.build&&o.matrixWorld.elements.every(Number.isFinite),'Pose '+o.name)
 const g=o.geometry
 if(!g||gesehen.has(g))return
 for(const [k,a] of Object.entries(g.attributes)){
  if(a.array instanceof Float32Array||a.array instanceof Float64Array){
   for(const x of a.array)if(!Number.isFinite(x))assert.fail(o.parent.name+' '+k+' nicht endlich')
  }
 }
 gesehen.add(g)
}
function freierWeg(body,meshes,g,hand){
 const lampe=body.getObjectByName('Taschenlampe'),diode=body.getObjectByName('Laserdiode')
 assert.equal(!!lampe,mitLicht(g.laser),'Licht')
 assert.equal(!!diode,mitLaser(g.laser),'Laser')
 if(!lampe&&!diode)return
 const modul=(diode??lampe).parent,eigene=new Set()
 modul.traverse(o=>eigene.add(o))
 const umfeld=meshes.filter(m=>!eigene.has(m))
 for(const [quelle,d] of [[lampe,21],[diode,4]]){
  if(!quelle)continue
  const start=quelle.localToWorld(new THREE.Vector3(0,0,-d))
  const achse=quelle.localToWorld(new THREE.Vector3(0,0,-d-5)).sub(start).normalize()
  const hit=new THREE.Raycaster(start,achse).intersectObjects(umfeld,false)[0]
  assert(!hit,hand+' '+quelle.name+' verdeckt durch '+hit?.object.parent.name)
  zahl.lichtwege++
 }
}
function ablage(b,g){
 const rows=groups(g)
 assert.equal(b.children.length,g.akimbo?2:1,'Waffenanzahl')
 b.updateMatrixWorld(true)
 for(const [j,body] of b.children.entries()){
  const hand=j?'L':'R',meshes=[],namen=[]
  let detail=false
  body.traverse(o=>{
   geometrie(o)
   if(o.name.startsWith('Detail · '))detail=true
   if(o.name.startsWith('Zubehör · '))namen.push(o.name)
   if(o.isMesh&&o.geometry.attributes.paint&&!o.material.defines?.INK)meshes.push(o)
  })
  assert(meshes.length>0,'Leeres Modell')
  const erwartet=[]
  for(const {key,options} of rows){
   const aktiv=options.find(o=>o.value===g[key])
   assert(aktiv,key+' fehlt in der aktuellen Auswahl')
   assert.equal(!!aktiv.disabled,key==='muzzle'&&sdLauf(g.barrel),key+' Sperre')
   if((key==='zubehoer'||key==='beschlag')&&g[key]!=='none')erwartet.push('Zubehör · '+aktiv.label)
  }
  assert.deepEqual(namen.sort(),erwartet.sort(),'Zubehör')
  if(g.gehaeuse!=='none')assert(body.getObjectByName('Gehäuse · '+gehaeuse[g.id][g.gehaeuse][0]),'Gehäuse')
  if(g.detail&&g.detail!=='standard')assert(detail,'Kit-Detail '+g.detail)
  if(g.muzzle!==config({id:g.id}).muzzle)assert(body.getObjectByName(muendungen[g.muzzle]),'Mündung '+g.muzzle)
  if(sdLauf(g.barrel)){
   assert(body.getObjectByName('SD-Lauf · '+sdProfile[g.barrel].name),'SD-Lauf')
   assert(!body.getObjectByName('Schalldämpfer')&&g.muzzle==='standard','Zusätzliche Mündung am SD-Lauf')
  }
  const inseln=getrennt(body)
  // Der Schild liegt im Koffer auf einer eigenen Auflage.
  if(inseln.length!==1&&!(g.id==='shield'&&inseln.length===2))
   assert.fail('Getrennte Teile '+inseln.map(q=>q.name).join(' / '))
  zahl.kontakte++
  freierWeg(body,meshes,g,hand)
 }
}
function handkamera(rig,w,g){
 const s={practice:true,t:5,p:{x:0,y:0,z:0,ground:true,speed:0,eye:1.65,pitch:0,yaw:0,hp:100},w}
 w.aim=g.akimbo?0:1
 w.optic=g.zoom
 if(g.support==='bipod')w.brace=1
 const haende=rig.probe(renderer,s,{}).filter(a=>a.body.visible)
 assert.equal(haende.length,g.akimbo?2:1,'Anzahl geführter Modelle')
 const paarGriff=g.akimbo&&g.support!=='none'
 rig.camera.updateMatrixWorld()
 const okular=rig.scene.getObjectByName('Okular')
 for(const a of haende){
  const z=-a.front-laufDelta(g)-aufsatzLaenge(g)
  assert(Math.abs(a.points.muzzle.position.z-z)<.001&&Math.abs(a.flash.position.z+4-z)<.001,'Mündungsanker')
  if(a.laser?.visible){
   const versatz=laserOffset(g,a.side<0?'L':'R')
   assert(Math.abs(a.laser.position.x-1000*versatz.right)<.001,'Lichtursprung')
  }
  assert(a.schalen[g.grip]?.visible,'Griff '+g.grip)
  if(g.vorderschaft!=='standard')assert(a.vorn?.visible,'Vorderschaft '+g.vorderschaft)
  if(g.slide!=='standard')assert(a.schlittenTeile?.[g.slide]?.visible,'Schlitten '+g.slide)
  if(g.carrier==='strap')assert(a.trager?.visible,'Schildträger')
  for(const [k,lager] of [['schaft',a.schulter],['support',a.supports],['extra',a.extras]]){
   const aktiv=lager[g[k]]
   // Im Paar ruht der Stützgriff im Holster. Nur der Klappgriff bleibt montiert.
   if(k==='support'&&paarGriff)assert.equal(aktiv?.visible,g.support==='fold','Akimbo '+g.support+' '+a.side)
   else if(aktiv)assert(aktiv.visible,k+' '+g[k])
  }
  if(g.support==='bipod'){
   assert.equal(a.bipod?.length,2,'Zweibein')
   for(const f of a.bipod){
    assert(Math.abs(f.rotation.x)>1&&Math.abs(f.rotation.y)>.3,'Zweibein')
    const achse=new THREE.Vector3(0,0,g.id==='famas'?1:-1).applyQuaternion(f.quaternion)
    assert(achse.y<0&&achse.x*f.position.x>0,'Stützfuss zeigt nach innen oder oben')
   }
  }
  if(a.feeder?.[g.magazine]){
   const magazin=a.feeder[g.magazine].mag
   assert(magazin.visible,'Magazin '+g.magazine)
   assert.equal(magazin.userData.rest,a.side<0?g.left:g.mag,'Füllstand')
  }
  if(g.akimbo)continue
  if(g.optic!=='iron')assert(a.sights?.[g.optic]?.g?.visible,'Visier '+g.optic)
  const seitlich=g.optic==='side'&&g.zoom===1
  if(seitlich)assert(!okular.visible,'Hauptoptik im Seitenanschlag aktiv')
  if(okular.visible){
   assert(okular.material.uniforms.blend.value>.99,'Okular')
   zahl.okulare++
   continue
  }
  const meshes=[],glas=[]
  a.body.traverseVisible(m=>{
   if(m.name==='Visierglas')glas.push(m)
   if(m.isMesh&&m.geometry.attributes.paint&&!m.material.defines?.INK)meshes.push(m)
  })
  if(!glas.length&&!seitlich)continue
  const strahl=new THREE.Raycaster()
  strahl.setFromCamera({x:0,y:0},rig.camera)
  const treffer=strahl.intersectObjects([...glas,...meshes],false),hit=treffer[0]?.object
  assert(glas.includes(hit),'Visierglas verdeckt durch '+hit?.parent.name)
  if(seitlich){
   // Hinter dem Glas muss die 45°-Achse auch an der Mündungsbremse vorbeiführen.
   assert(hit===a.sights.side.lens,'Seitenvisier nicht im Anschlag')
   const mitte=hit.getWorldPosition(new THREE.Vector3()).project(rig.camera)
   assert(Math.hypot(mitte.x,mitte.y)<.001,'Seitenvisier ausserhalb der Bildmitte')
   const hindernis=treffer.find(t=>t.object!==hit)
   assert(!hindernis,'Sicht hinter dem Seitenvisier verdeckt durch '+hindernis?.object.parent.name)
  }
  zahl.glaeser++
 }
 if(paarGriff){
  // Am selben Modell muss der gespeicherte Griff bei Einzelführung wieder erscheinen.
  const einzeln=createWeapons()
  einzeln.mods={[g.id]:{config:waehleTeil(g,'akimbo',false)}}
  einzeln.slots[0]=applyDefault(einzeln,makeGun(g.id))
  assert.equal(einzeln.slots[0].support,g.support)
  const sichtbar=rig.probe(renderer,{...s,w:einzeln},{}).filter(a=>a.body.visible)
  assert.equal(sichtbar.length,1,'Rückkehr zur Einzelwaffe')
  assert(sichtbar[0].supports[g.support]?.visible,'Stützgriff nach Akimbo '+g.support)
 }
}
function pruefen(id,rig){
 const {tests,anzahl}=faelle(id)
 for(const {wahl,profil} of tests){
  try{
   const w=createWeapons(),mods=w.mods={[id]:profil}
   const vorher=structuredClone(mods)
   assert.deepEqual(decodeProfiles({version:9,mods}),mods,'Profil')
   const g=w.slots[0]=applyDefault(w,makeGun(id))
   assert.deepEqual(config(g),profil.config,'Wahl im Bestand')
   assert.equal(g.silencer,gedaempft(g.muzzle,g.barrel),'Dämpfung')
   if(profil.load)assert.equal(g.selected,profil.load,'Ladung')
   for(const n of [g.mag,g.left])assert(Number.isInteger(n)&&n>=0&&n<=capacity(g),'Füllstand '+n)
   const zustand=structuredClone(g)
   ablage(benchModel(id,profil,false,false,g),g)
   handkamera(rig,w,g)
   assert.deepEqual(g,zustand,'Darstellung veränderte den Bestand')
   assert.deepEqual(mods,vorher,'Darstellung veränderte das Profil')
   zahl.aufbauten++
   if(Object.hasOwn(vorlagen,wahl))zahl.vorlagen++
  }catch(e){
   console.error(id,wahl,e.message)
   fehler++
  }
 }
 zahl.modelle++
 zahl.optionen+=anzahl
}
// Der 3D-Katalog hält alle einmal gebauten Varianten vor. Gruppenweise
// und nacheinander ausführen, damit der Speicherverbrauch begrenzt bleibt.
let fehler=0
const block=16
if(auswahl.length<=block){
 const rig=createArms({vorladen:false})
 for(const id of auswahl)pruefen(id,rig)
}else for(let i=0;i<auswahl.length;i+=block){
 const serie=auswahl.slice(i,i+block)
 await new Promise((resolve,reject)=>{
  const probe=new Worker(new URL(import.meta.url),{workerData:{serie}})
  probe.on('message',m=>{
   for(const k in zahl)zahl[k]+=m.zahl[k]
   fehler+=m.fehler
  })
  probe.once('error',reject)
  probe.once('exit',code=>code?reject(new Error('Prüfgruppe '+serie.join(', '))):resolve())
 })
}
if(workerData?.serie)parentPort.postMessage({zahl,fehler})
else{
 console.log({...zahl,fehler})
 assert.equal(zahl.modelle,auswahl.length)
 assert.equal(zahl.vorlagen,auswahl.length*Object.keys(vorlagen).length)
 assert.equal(fehler,0)
}
