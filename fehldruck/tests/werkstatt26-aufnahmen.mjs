// Die Aufnahmen an der Werkbank und in der Handkamera müssen auch mit
// mehreren montierten Teilen auf der gewählten Modellschale sitzen.
import assert from 'node:assert/strict'
import {probe,hand,lokal,matrix,nearMatrix,nah,V} from './animationsprobe.mjs'
import {neu37} from './arsenal100-liste.mjs'
import {config,groups,setConfig} from '../ausruestung.js'
import {modell100} from '../arms-100-daten.js'
import {vorderteile} from '../vorderschaft.js'
const {benchModel}=await import('../arms.js')
const formen={
 ...Object.fromEntries(['lewis','bren','m1919','dp27'].map(id=>[id,['bogen70','leiter70']])),
 mg34:['sattel74','spange74'],ppsh:['wabe74','nuss74'],mp40:['keil74','spange74'],
 chauchat:['bogen70','leiter70','sattel74','nuss74'],striker:['bogen70','leiter70','keil74','spange74','gurt79','fach79'],
 m95:['loch','rippen','steg'],w1887:['holz','tulpe85','laminat85'],hs10:['rippen','raute85','kufen85'],benelli:['rippen','sport'],w1897:['holz','laminat85','kufen85'],
 shockwave:['rippen','holz'],six12:['rippen','keil74','wabe74'],thompson:['holz','fisch79','gurt79'],garand:['holz','fisch79','mulde79'],
 fal:['holz','loch'],an94:['rippen','raute85','flosse85'],stg44:['loch','flosse85','kufen85'],wa2000:['holz','fach79','gurt79'],mosin:['holz','tulpe85','laminat85'],
 g3:['holz','rippen'],sg553:['steg','rippen','sport'],m1918:['holz','tulpe85','raute85'],rpd:['holz','mulde79','fach79'],
 mag58:['loch','rippen','steg']
}
const name=k=>'Vorderschaft · '+vorderteile[k][0]
const werte=(id,key)=>groups({id}).find(r=>r.key===key)?.options.map(o=>o.value)??[]
function box(g){
 g.updateWorldMatrix(true,true)
 return new THREE.Box3().setFromObject(g)
}
let schalen=0,huebe=0,sitze=0
for(const id of neu37){
 const varianten=formen[id]??[]
 assert.deepEqual(werte(id,'vorderschaft'),varianten.length?['standard',...varianten]:[],id)
 const griffe=werte(id,'grip')
 assert.equal(griffe.filter(k=>k==='struktur').length,1,id)
 assert.equal(griffe.length,new Set(griffe).size)
 for(const vorderschaft of varianten)for(const gehaeuse of werte(id,'gehaeuse')){
  const bild=benchModel(id,{gehaeuse,vorderschaft}),profil=bild.getObjectByName(name(vorderschaft))
  bild.updateMatrixWorld(true)
  const rahmenbox=box(profil),z=-modell100[id].hand
  assert(rahmenbox.min.z<z-24&&rahmenbox.max.z>z+24,id+' Auflage an der Stützhand')
  assert(rahmenbox.min.z>-modell100[id].front+18,id+' Mündung frei')
  // Der Handschutz muss von der Seite sichtbar sein. Eine am selben Ort
  // liegende Schale im Inneren des Seriengehäuses erfüllt dies nicht.
  const teile=[]
  bild.traverseVisible(q=>{if(q.isMesh&&q.geometry.attributes.paint)teile.push(q)})
  const offen=[z,z-22,z+22].some(t=>[-12,-21,1].some(y=>{
   const strahl=new THREE.Raycaster(new V(-200,y,t),new V(1,0,0))
   return strahl.intersectObjects(teile,false)[0]?.object.parent===profil
  }))
  assert(offen,id+' '+gehaeuse+' '+vorderschaft+' verdeckt')
  schalen++
 }
}
// Eine unterhalb der Auflage befestigte Stütze folgt beim Rückbau der
// neuen Höhe. Die Hand bleibt am ausgewählten Griff statt in der Schale.
for(const [id,optionen] of [['sg553',['bridge','kurz','vertical','angled']],['thompson',['vertical']]]){
 for(const support of optionen){
  const p=probe(id,60,{support})
  p.draw()
  const teil=p.b.getObjectByName(({bridge:'Brückengriff',kurz:'Kurzgriff',vertical:'Vordergriff',angled:'Handstopp'})[support])
  const y=teil.position.y
  for(const vorderschaft of formen[id]){
   setConfig(p.g,{...config(p.g),vorderschaft})
   p.draw()
   const griff=p.b.getObjectByName(name(vorderschaft))
   assert(teil.position.y<y&&teil.visible&&griff.visible)
   assert(lokal(hand('L'),teil).length()<85,id+' '+support)
   const bild=benchModel(id,{support,vorderschaft})
   const klemme=bild.getObjectByName(teil.name).children.find(q=>q.isMesh)
   const oben=box(klemme).max.y
   const unten=box(bild.getObjectByName(griff.name)).min.y
   assert(oben>unten&&oben<unten+17,id+' '+support+' '+vorderschaft)
   sitze++
  }
  setConfig(p.g,{...config(p.g),vorderschaft:'standard'})
  p.draw()
  nah(teil.position.y,y)
 }
}
for(const id of ['w1897','shockwave'])for(const vorderschaft of formen[id])for(const gehaeuse of werte(id,'gehaeuse')){
 const laser=id==='shockwave'?'on':'none'
 const p=probe(id,60,{vorderschaft,gehaeuse,laser})
 p.draw()
 const f=p.b.getObjectByName(name(vorderschaft)),schlitten=p.b.getObjectByName('Pumpenschlitten')
 assert.equal(f.parent,schlitten)
 const band=schlitten.getObjectByName('Handschlaufe')
 if(id==='shockwave'){
  assert(band.visible)
  const bild=benchModel(id,{vorderschaft,gehaeuse,laser})
  const licht=box(bild.getObjectByName('Laser')),front=box(bild.getObjectByName('Pumpenschlitten'))
  assert(licht.max.z<front.min.z,'Licht im Weg des Pumpenschlittens')
 }
 const sitz=lokal(hand('L'),f),anfang=lokal(f,p.b).z
 let hub=0
 p.step({pressed:true})
 for(let j=0;j<56;j++){
  p.step()
  hub=Math.max(hub,lokal(f,p.b).z-anfang)
  assert(lokal(hand('L'),f).distanceTo(sitz)<.01,id+' Hand auf der Pumpe')
 }
 assert(hub>96)
 nah(lokal(f,p.b).z,anfang)
 setConfig(p.g,{...config(p.g),vorderschaft:'standard'})
 p.draw()
 assert(!f.visible&&schlitten.children.some(n=>n.isMesh&&n.visible))
 huebe++
}
// Optik und Gehäusedeckel bilden beim Gurtwechsel eine starre Einheit.
for(const optic of ['dot','prism','panorama','holo','variable']){
 const p=probe('mag58',60,{optic})
 p.fill(0)
 p.draw()
 const deckel=p.b.getObjectByName('Gehäusedeckel'),glas=p.b.getObjectByName('Visieraufnahme')
 const start=lokal(glas,p.b),sitz=matrix(glas,deckel)
 p.step({reload:true})
 const r=p.w.reload
 p.phase(r,.32)
 assert(deckel.rotation.x<-.9)
 assert(lokal(glas,p.b).distanceTo(start)>110)
 nearMatrix(matrix(glas,deckel),sitz)
 p.phase(r,1.02)
 assert(lokal(glas,p.b).distanceTo(start)<.01)
}
// Der Magazinboden muss sich aus dem Formgriff lösen können.
for(const id of ['p08','m1911','m92','p210']){
 const bild=benchModel(id,{grip:'target'})
 bild.updateMatrixWorld(true)
 const strahl=new THREE.Raycaster(new V(.2,-170,modell100[id].mz),new V(0,1,0))
 const treffer=strahl.intersectObjects([bild.getObjectByName('mag'),bild.getObjectByName('Griff · target')],true)
 assert(treffer.length&&treffer[0].object.parent.name!=='Griff · target',id+' Magazinboden')
}
console.log({schalen,huebe,sitze})
