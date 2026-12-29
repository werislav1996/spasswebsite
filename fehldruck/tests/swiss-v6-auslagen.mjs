// Echte Möbel und Waffen aus der laufenden Karte. Jeder Arbeitsplatz
// beginnt isoliert am Ortsknoten. Die letzten Meter gehen über step().
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {newGame,focus,step,available} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {sicher} from '../swiss-adlerauge.js'
import {lesen} from '../swiss-lauf.js'
import {path,stand,angle,eyes,dist,face,clear} from '../space.js'
import {gang,weg,gesperrt} from '../swiss-wege.js'
import {greifbar,patronen,take} from '../beute.js'
import {makeGun} from '../weapons.js'
import {targetSlot} from '../ausruestung.js'
import {zielId} from '../eingabeart.js'
import {steuern} from './swiss-fahrer.mjs'
import './anwesenheit.mjs'
const {createPickups}=await import('../pickups.js')
const welt=new THREE.Scene(),bilder=createPickups(new THREE.Group(),welt)
const alt=process.argv[2]&&await import(pathToFileURL(resolve(process.argv[2],'mission.js')))
const neu=id=>{const s=newGame(false,id);s.difficulty='normal';return s}
const inventar=s=>[...s.w.slots,...Object.values(s.items)].filter(Boolean).map(g=>[g.id,patronen(g)]).sort()
const tick=(s,i)=>step(s,{autoAmmo:false,autoCare:false,...i},1/120)
const nahe=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' statt '+b)
const gueltig=s=>{
 const q=lesen(JSON.stringify(s))
 assert(q,s.op+' · Laden '+s.t)
 assert.deepEqual(q.items,s.items)
 assert.deepEqual(q.w.slots,s.w.slots)
 return q
}
function stelle(p,f,d=1.36){
 Object.assign(p,{x:f.x+Math.sin(f.winkel)*d,z:f.z+Math.cos(f.winkel)*d,y:f.boden})
 p.yaw=face(p,f);p.pitch=Math.atan2(f.y+.106-eyes(p).y,dist(p,f))
}
function auflage(s,f){
 bilder.update(s)
 const root=welt.children.find(o=>o.visible&&o.name==='Einsatzreserve'&&Math.abs(o.position.x-f.x)<1e-5&&Math.abs(o.position.z-f.z)<1e-5)
 assert(root,f.id+' Koffer')
 nahe(root.rotation.y,f.winkel)
 const g=root.getObjectByName('Exemplar · '+s.items[f.id].id)
 assert(g,f.id+' Exemplar')
 g.updateWorldMatrix(true,true)
 const box=new THREE.Box3().setFromObject(g),c=box.getCenter(new THREE.Vector3())
 nahe(c.x,f.x);nahe(c.z,f.z);nahe(box.min.y,f.y+.046)
 const x=box.max.x-box.min.x,z=box.max.z-box.min.z
 assert((Math.abs(Math.sin(f.winkel))>.5?x<=.92&&z<=1.83:x<=1.83&&z<=.92),f.id+' '+x+' / '+z)
}
// Auch in möblierten Räumen den Weg vom Anschluss bis zur tatsächlichen
// Griffseite und zurück mit step() gehen. Der Panzer belegt die Raummitte.
function antritt(s,r){
 if(stand(s,r.x,r.y,r.z,.34))return r
 assert(s.sw.n===11&&r.name==='Vorführpanzer')
 const p={x:r.x-5,y:r.y,z:r.z}
 assert(stand(s,p.x,p.y,p.z,.34))
 return p
}
function laufen(s,ziel){
 if(!gang(s,s.p,ziel)){
  const strecke=path(s,s.p,ziel,1600,.39)
  assert(strecke.length&&dist(strecke.at(-1),ziel)<1,s.op+' Umgehung '+[ziel.x,ziel.z])
  for(const punkt of strecke)gerade(s,punkt)
 }
 gerade(s,ziel)
}
function gerade(s,ziel){
 const p=s.p
 for(let i=0;dist(p,ziel)>.09&&i<800;i++)tick(s,{dx:angle(face(p,ziel)-p.yaw),dy:-p.pitch,z:1})
 assert(dist(p,ziel)<.1,s.op+' Gehprobe '+JSON.stringify([p.x,p.y,p.z,ziel.x,ziel.y,ziel.z]))
}
const selten=new Set()
let sum=0,reserven=0,arsenal=0
for(let n=1;n<=13;n++){
 const id='swiss'+String(n).padStart(2,'0'),m=karte(id),start=neu(id)
 assert.equal(m.auslagen.filter(f=>f.selten).length,1)
 assert(m.auslagen.some(f=>!f.selten))
 if(alt){
  const a=alt.newGame(false,id);a.difficulty='normal'
  const b=lesen(JSON.stringify(a));assert(b,id+' V4')
  // V4 kennt z.B. Lauf, Schaft und Gehäuse noch nicht. Nur fehlende
  // Eigenschaften dürfen den Serienwert erhalten, alle alten bleiben gleich.
  const erwartet=a.w.slots.map(g=>g&&({...makeGun(g.id),...g}))
  assert.deepEqual(b.w.slots,erwartet,id+' V4-Waffen und Serienausstattung')
  assert.deepEqual(gueltig(b).w.slots,erwartet)
  assert.deepEqual(b.items,start.items)
  assert.deepEqual(b.enemies.map(e=>e.sw.rolle),a.enemies.map(e=>e.sw.rolle))
  if(n===2){
   // Alte Kontrollpunkte durften auf der heutigen Stellfläche liegen.
   const f=a.sw.auslagen===4?m.auslagen.find(f=>f.ausgabe===5):a.sw.auslagen===3?m.auslagen.find(f=>f.ausgabe===4):a.sw.auslagen===2?m.auslagen.find(f=>f.traeger==='arsenal'):a.sw.auslagen===1?m.auslagen.find(f=>f.traeger==='reserve'):m.auslagen[0]
   Object.assign(a.p,{x:f.x,y:f.boden,z:f.z})
   const q=lesen(JSON.stringify(a))
   assert(q&&stand(q,q.p.x,q.p.y,q.p.z,.34))
   nahe(dist(q.p,f),1.36);nahe(q.p.y,f.boden)
   assert.deepEqual(gueltig(q).items,b.items)
   delete q.sw.auslagen
   assert.equal(lesen(JSON.stringify(q)),null,'Kein zweites Bestücken')
  }
 }
 if(n===1)start.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
 if(n===3)steuern(start,m,i=>step(start,i,1/120))
 assert(!start.sw.seat,id+' zu Fuss')
 for(const f of m.auslagen){
  let s=structuredClone(start)
  const r=m.nodes[f.raum],p=s.p,vor={},ziel={...f,y:f.y+.106},k=f.id
  stelle(vor,f)
  // Ein bereits getragenes Modell bietet nur Munition an. Für die
  // Tauschprobe mit einer anderen Startwaffe desselben Platzes beginnen.
  const j=s.w.slots.findIndex(g=>g?.id===f.waffe)
  if(j>=0){
   s.w.slots[j]=makeGun(j===0?'compact':'akm')
   if(j===0)s.startSide='compact'
   else s.startGuns=s.w.slots.slice(1).map(g=>g.id)
  }
  if(f.traeger==='arsenal')arsenal++
  assert.equal(s.items[k].id,f.waffe)
  assert(available(s,k)&&stand(s,vor.x,vor.y,vor.z,.34),k)
  const teile=m.solids.filter(o=>o.auslage===k)
  assert(teile.length>=6&&teile.some(o=>o.y+o.h/2===f.y),k+' Tischplatte')
  const ein=antritt(s,r)
  if(f.traeger==='reserve')reserven++
  if(f.selten||f.traeger==='reserve'){
   if(f.selten)selten.add(f.waffe)
   assert(m.guides.every(l=>!l.some(q=>q.name===r.name)),k+' abseits')
   assert(teile.some(o=>o.stil===12)&&teile.filter(o=>o.farbe===(f.selten?0xe7b457:0x60e7ff)).length>=3)
   const a=m.points[m.links[r.i][0][0]]
   const anschluss=a.door==null?a:m.points[m.links[a.i].find(([j])=>j!==r.i)[0]]
   if(a.door!=null)assert(!gesperrt(s,a.door),k+' Tür')
   assert(weg(s,anschluss,r,true).length&&weg(s,r,anschluss,true).length,k+' Zugang')
   stelle(p,f,-.94)
   assert(!clear(s,eyes(p),ziel,.025)&&!greifbar(s,ziel),k+' Rückwand')
   const g=s.items[k];take(s,k,null,p,()=>{});assert.equal(s.items[k],g)
  }
  stelle(p,f,2.8)
  assert(!greifbar(s,ziel),k+' Reichweite')
  stelle(p,f);p.y+=3
  assert(!greifbar(s,ziel),k+' Etage')
  Object.assign(p,{x:ein.x,y:ein.y,z:ein.z})
  laufen(s,vor)
  p.yaw=face(p,f);p.pitch=Math.atan2(ziel.y-eyes(p).y,dist(p,f))
  assert(greifbar(s,ziel),k+' Griff')
  auflage(s,f)
  const angebot=focus(s)
  assert.equal(angebot?.key,k,k+' · '+angebot?.text)
  const alt=s.items[k],platz=targetSlot(s.w,alt.id),ablegen=s.w.slots[platz]??null,vorher=inventar(s)
  tick(s,{use:true,...(f.selten||f.traeger==='reserve'?{touchZiel:zielId(s,angebot)}:{})})
  assert.equal(s.w.slots[platz],alt,k+' Tausch')
  assert.equal(s.items[k],ablegen,k+' Rücklage')
  assert.deepEqual(inventar(s),vorher)
  if(n===13&&!sicher(s)){
   // Am Lieferhof steht man vor dem Fenster der Pförtnerloge. Hinter
   // der Wandecke bleibt das Fach für den Rücktausch in Reichweite.
   if(f.raum==='Lieferhof'){
    assert.equal(lesen(JSON.stringify(s)),null,k+' Speichersperre unter Beschuss')
    gerade(s,{x:-62.6,z:99.6})
   }
   // Ducken ist ein Umschalter. Bis zum Ende der Salve geduckt bleiben.
   for(let i=0;i<120*8&&!sicher(s);i++)tick(s,{crouch:!p.crouch})
  }
  assert(sicher(s),k+' Speicherfenster')
  s=gueltig(s)
  if(ablegen){
   auflage(s,f)
   take(s,k,null,f,()=>{})
   assert.equal(s.items[k].id,f.waffe,k+' Rücktausch')
  }else{
   assert.equal(platz,3)
   assert.equal(s.items[k],null,k+' · leerer Geräteplatz')
   assert.equal(s.w.slots[3].id,f.waffe)
  }
  assert.deepEqual(inventar(s),vorher)
  gueltig(s)
  laufen(s,ein)
  const defekt=structuredClone(start)
  delete defekt.items[k];assert(!lesen(JSON.stringify(defekt)),k+' fehlender Platz')
  sum++
 }
 console.log(id,m.auslagen.map(f=>f.raum+' '+f.waffe).join(' · '))
}
assert.equal(selten.size,13)
assert.equal(sum-reserven-arsenal,36)
assert.equal(arsenal,113)
assert.equal(reserven,16)
// Alte Positionen neben der Garagenkiste bleiben frei. Nur bei einer
// Überlappung mit der versetzten Kiste ist eine Korrektur nötig.
for(const z of [8.6,9.72,14.7]){
 const s=neu('swiss04')
 s.sw.ortsplan=1
 Object.assign(s.p,{x:10.77,y:0,z,ground:true})
 const q=gueltig(s)
 assert.equal(q.sw.ortsplan,2)
 assert(stand(q,q.p.x,q.p.y,q.p.z))
 assert.equal(q.p.x,s.p.x)
 if(z===9.72)assert(q.p.z<z&&q.p.z>z-1)
 else assert.equal(q.p.z,z)
 assert.equal(gueltig(q).p.z,q.p.z)
}
console.log(sum,'Gehproben mit Entnahme und bei belegtem Platz Rücktausch, davon',selten.size,'seltene Spinde und',reserven,'Reservefächer',alt?'mit 13 älteren Spielständen':'')
