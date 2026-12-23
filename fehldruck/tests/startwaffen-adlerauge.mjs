// Eigener Speicher für diese Probe. Der Vollauf verwendet nur die normalen
// Steuerbefehle, auch beim zusätzlichen Abstecher über den Leitstand.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
// Die Modellprüfung benötigt die echte Szene, aber keine Rasterung der Schilder.
const ctx=new Proxy({measureText:()=>({width:42})},{get:(o,k)=>o[k]||(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const {fresh}=await import('../progress.js')
const {newGame,step,available,focus}=await import('../mission.js')
const {karte}=await import('../swiss-karte.js')
const {vorschlag,bestaetigen}=await import('../startauswahl.js')
const {lesen,lauf}=await import('../swiss-lauf.js')
const {leitstandId:key}=await import('../swiss-adlerauge-funde.js')
const {stand,face,eyes,dist}=await import('../space.js')
const {greifbar,patronen,take}=await import('../beute.js')
const {zielId}=await import('../eingabeart.js')
const {spielen}=await import('./swiss-weg.mjs')

const op='swiss13',m=karte(op),f=m.waffenorte[key],ziel={...f,y:f.y+.106}
const standard=['pistol','sg550','m82'],wahl=['pistol','sg550','pump']
const speichern=s=>lesen(JSON.stringify(s))
const bestand=s=>[...s.w.slots,...Object.values(s.items)].filter(Boolean).map(g=>[g.id,patronen(g)]).sort()
function laden(s){
 const q=speichern(s)
 assert(q,s.op+' · '+s.stage+' · '+s.t)
 assert.deepEqual(q.items,s.items)
 assert.deepEqual(q.w.slots,s.w.slots)
 assert.deepEqual(q.startGuns,s.startGuns)
 assert.equal(bestand(q).filter(([id])=>id==='m82').length,1)
 return q
}
function defekt(s,fehler){
 const q=structuredClone(s)
 fehler(q)
 assert.equal(speichern(q),null,String(fehler))
}
assert.deepEqual(m.spots[key],[ziel.x,ziel.y,ziel.z])
assert(!m.auslagen.some(q=>q.id===key),'Kein zweites Exemplar in der allgemeinen Ausgabe')
for(const s of [fresh(op),newGame(false,op)]){
 s.difficulty='normal'
 assert.deepEqual(vorschlag(s,true),standard)
 assert(!Object.hasOwn(s.items,key)&&!available(s,key))
 assert(!bestaetigen(s,wahl,[]),'Vor der Freischaltung gilt die Vorgabe')
 laden(s)
 defekt(s,q=>q.items[key]=q.w.slots[2])
 // Vor Einführung der allgemeinen Auslagen fehlten diese drei Plätze.
 delete s.sw.auslagen
 for(const f of m.auslagen)delete s.items[f.id]
 const alt=speichern(s)
 assert(alt&&!Object.hasOwn(alt.items,key))
 laden(alt)
}

const {createPickups}=await import('../pickups.js')
const {buildSwiss}=await import('../swiss-welt.js')
const szene=new THREE.Scene(),objekte=new THREE.Scene(),bilder=createPickups(new THREE.Group(),objekte)
const kamera=new THREE.PerspectiveCamera(76,16/9,.04,500),welt=buildSwiss(szene,m,{},kamera)
function sichtbar(s,id){
 kamera.position.copy(eyes(s.p))
 bilder.update(s)
 welt.update(s,0,{low:false,mobile:false},kamera.position)
 const koffer=objekte.children.filter(g=>g.visible&&g.name==='Einsatzreserve'&&
  Math.abs(g.position.x-f.x)<1e-5&&Math.abs(g.position.z-f.z)<1e-5)
 assert.equal(koffer.length,id?1:0)
 assert.equal(szene.getObjectByName('Leitstand · Koffermarkierung').visible,!!id)
 if(!id)return
 const g=koffer[0].getObjectByName('Exemplar · '+id)
 assert(g,id)
 g.updateWorldMatrix(true,true)
 const box=new THREE.Box3().setFromObject(g)
 assert(Math.abs(box.min.y-f.y-.046)<1e-5)
 assert(box.min.x>=f.x-.84&&box.max.x<=f.x+.84&&box.min.z>=f.z-.455&&box.max.z<=f.z+.455)
}
function betrachten(s){
 const p=s.p
 Object.assign(p,{x:f.x,y:f.boden,z:f.z+1.38})
 assert(stand(s,p.x,p.y,p.z))
 p.yaw=face(p,f);p.pitch=Math.atan2(ziel.y-eyes(p).y,dist(p,f))
}
{
 const s=fresh(op)
 betrachten(s)
 for(const ids of [wahl,wahl,['taser','m82','quad'],standard,['eagle','bar','rocket'],standard]){
  assert(bestaetigen(s,ids,[],true))
  assert.equal(available(s,key),!ids.includes('m82'))
  assert.equal(Object.hasOwn(s.items,key),!ids.includes('m82'))
  sichtbar(s,ids.includes('m82')?null:'m82')
  laden(s)
 }
 // Auch bei einem anderen regulären Tauschplatz darf ein abgelegtes
 // Startgewehr beim Laden keinen weiteren Koffer auslösen.
 const fach=m.auslagen[0]
 Object.assign(s.p,{x:fach.x,y:fach.boden,z:fach.z-1.36})
 s.w.slot=2
 take(s,fach.id,null,fach,()=>{})
 assert.equal(s.items[fach.id]?.id,'m82')
 assert(!Object.hasOwn(laden(s).items,key))
}
{
 let s=fresh(op)
 assert(bestaetigen(s,['taser','mp5','quad'],[false,true],true))
 const g=s.items[key]
 assert.deepEqual([g.id,g.optic,g.mag,g.reserve,patronen(g)],['m82','scope',5,8,13])
 assert(bestaetigen(s,['taser','mp5','quad'],[false,true],true))
 assert.equal(s.items[key],g)
 assert(!greifbar(s,ziel))
 take(s,key,null,ziel,()=>{})
 assert.equal(s.items[key],g)
 for(const fehler of [
  q=>delete q.items[key],q=>q.items[key]=null,q=>q.items[key].herkunft='0:drop',
  q=>q.items[key].mag=11,q=>q.items[key]=q.w.slots[1],q=>q.items.kopie=g,
  q=>q.startGuns[1]='m82',q=>q.startGuns=['taser','mp5'],q=>delete q.startGuns,
  q=>q.sw.adlerauge.version=4,q=>q.sw.doors[m.wartung].open=1
 ])defekt(s,fehler)
 betrachten(s)
 assert(greifbar(s,ziel))
 const vorher=bestand(s),angebot=focus(s)
 assert.equal(angebot.key,key)
 assert.match(angebot.text,/Barrett M82/)
 step(s,{use:true,touchZiel:zielId(s,angebot)},1/120)
 assert.equal(s.w.slots[1],g)
 assert(s.items[key].akimbo)
 assert.deepEqual(bestand(s),vorher)
 sichtbar(s,'mp5')
 s=laden(s)
 assert.equal(focus(s)?.key,key)
 step(s,{use:true},1/120)
 assert(s.w.slots[1].akimbo)
 assert.equal(s.items[key].id,'m82')
 assert.deepEqual(bestand(s),vorher)
 sichtbar(s,'m82')
 laden(s)
}
console.log('Adlerauge · Direktstarts, Altstände, Platzwechsel, Paar, Sichtbarkeit, Rückgabe und beschädigte Bestände geprüft')

const db=new Map(),speicher={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
const s=fresh(op),punkte=[]
assert(bestaetigen(s,wahl,[],true))
let tausch
const bericht=spielen(s,0,e=>{
 if(e.type!=='swissSave')return
 assert(lauf(speicher).schreibe(s))
 const neu=lauf(speicher).weiter()
 assert.deepEqual(neu.w.slots,s.w.slots)
 assert.deepEqual(neu.items,s.items)
 punkte.push([neu.stage,neu.items[key].id])
},{zwischenhalt({z,lauf,tick,nach,N}){
 if(z!==N.Westfenster||tausch)return
 const weg=[N['Quergang West'],{x:-2.55,y:36,z:6},N.Leitstandzugang,N.Funkplatz,{x:f.x,y:f.boden,z:f.z+1.38}]
 for(const q of weg)lauf(q,.15,false)
 tick({...nach(ziel),slot:2})
 for(let j=0;j<100&&s.w.slot!==2;j++)tick({...nach(ziel),slot:2})
 assert.equal(focus(s)?.key,key)
 const vorher=bestand(s)
 tick({...nach(ziel),use:true})
 assert.equal(s.w.slots[2].id,'m82')
 assert.equal(s.items[key].id,'pump')
 assert.deepEqual(bestand(s),vorher)
 laden(s)
 tausch=s.t
 for(const q of weg.slice(0,-1).reverse())lauf(q,.15,false)
 lauf(N.Westfenster,.15,false)
}})
assert.deepEqual(punkte,[[2,'m82'],[3,'m82'],[4,'pump'],[5,'pump']])
assert(tausch&&s.sw.adlerauge.zug.gesichert&&s.sw.done&&s.mode==='report')
console.log('M82 getauscht bei',tausch.toFixed(2),'s · vier Kontrollpunkte · Einsatzbericht nach',bericht.sekunden,'s')
