// node tests/schwer142.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
const {newGame,step,objective}=await import('../mission.js')
const {neuAntreten}=await import('../training.js')
const {wall,eyes,vec,stand,face}=await import('../space.js')
const {peilziel142}=await import('../spezial136.js')
const {makeGun,current}=await import('../weapons.js')
const {weltSchwer142,treffer142,druck142}=await import('../schwer142.js')
const {uebung}=await import('../trageplan.js')

const dt=1/120,leer=()=>{}
function versuch(id){
 const s=newGame('schwer'),bahn=s.schwer142,events=[]
 s.w.slots[s.w.slot]=makeGun(id)
 function tick(input={},n=1){
  for(let i=0;i<n;i++)step(s,input,dt,e=>events.push(e))
 }
 function zielen(v){
  const a=eyes(s.p),b=v.box
  s.p.yaw=face(a,b)
  s.p.pitch=Math.atan2(b.y-a.y,Math.hypot(a.x-b.x,a.z-b.z))
 }
 return {s,bahn,events,tick,zielen}
}
for(const modus of [true,'combat']){
 const alt=newGame(modus),s=neuAntreten(newGame('schwer'),alt)
 assert.equal(s.training,'schwer')
 assert(s.practice&&!s.sw&&!s.enemies.length)
 assert.equal(current(s.w).id,'javelin')
 assert.match(objective(s)[0],/Schwere Waffen/)
 assert(stand(s,s.p.x,s.p.y,s.p.z))
 assert(!stand(s,52,0,114))
 assert.equal(wall(s,eyes(s.p),vec(0),155).body.fahrzeug,s.schwer142.wagen[0].id)
 const neu=neuAntreten(newGame(modus),s)
 assert(!neu.schwer142)
 assert.equal(neu.training,alt.training)
}
for(const id of ['javelin','alpenblick','metalstorm'])for(const index of [0,2]){
 const {s,bahn,tick,events,zielen}=versuch(id),v=bahn.wagen[index]
 const x=v.x
 for(let i=0;i<800;i++){
  zielen(v)
  tick({aim:true,pressed:i===230,fire:i>=230&&i<395})
 }
 assert(x!==v.x)
 assert(v.hp<v.max&&bahn.treffer>0,id+' '+v.kind)
 if(id==='metalstorm'){
  assert.equal(bahn.treffer,3)
  assert.equal(current(s.w).mag,21)
 }else{
  assert.equal(v.hp,0,id)
  assert(!bahn.boxen.includes(v.box))
  assert.equal(bahn.helis+bahn.panzer,1)
  assert(events.some(e=>e.type==='boom'))
  tick({},780)
  assert.equal(v.hp,v.max)
  assert(bahn.boxen.includes(v.box))
 }
}
{
 // Aufklärung am fahrenden Panzer. Die Markierung folgt der Kennung und
 // erlischt beim Abschuss noch vor dem nächsten Übungsziel.
 const {s,bahn,tick}=versuch('hornisse')
 tick({alt:true});tick({},28)
 tick({pressed:true,fire:true});tick({},30)
 assert(s.drohne136.spion)
 tick({alt:true})
 const z=peilziel142(s),v=bahn.wagen[0]
 assert.equal(z.wagen,v.id)
 tick({under:true});tick({},120)
 assert(s.drohne136.kreisen142)
 assert.notEqual(z.p.x,peilziel142(s).p.x)
 tick({reload:true});tick({},210)
 assert(!s.drohne136)
 assert.equal(current(s.w).mag,1)
 tick({slot:uebung.indexOf('javelin')});tick({},130);tick({under:true})
 assert.equal(peilziel142(s).system,'javelin')
 tick({pressed:true,fire:true});tick({},380)
 assert.equal(v.hp,0)
 assert(!peilziel142(s))
}
{
 const {s,bahn,tick}=versuch('rocket'),w=bahn.waende[0],a=w.box
 const src={x:a.x,y:a.y,z:a.front}
 assert(!stand(s,a.x,0,a.z))
 assert.equal(treffer142(s,{body:a,at:src},{id:'rocket',damage:250},leer),false)
 assert.equal(w.hp,w.max)
 druck142(s,src,2,60,leer,a)
 assert(!w.hp)
 assert(stand(s,a.x,0,a.z))
 Object.assign(s.p,{x:a.x,z:a.z})
 tick({},1730)
 assert(!w.hp)
 Object.assign(s.p,{x:52,z:160})
 tick()
 assert.equal(w.hp,w.max)
 assert(!stand(s,a.x,0,a.z))
}
{
 const {s,bahn,tick}=versuch('rocket')
 for(const x of [14,90]){
  const teile=bahn.waende.filter(k=>k.haus===x)
  assert(stand(s,x-2,0,122.84))
  assert(!stand(s,x+1,0,122.84))
  const dach=teile.find(k=>k.teil==='dach')
  const schuss=teil=>druck142(s,teil.box,.3,500,leer,teil.box)
  const tragend=teile.filter(k=>k.tragend)
  schuss(tragend[0]);assert(dach.hp)
  schuss(tragend[1]);assert(!dach.hp)
  assert(!bahn.boxen.includes(dach.box))
  Object.assign(s.p,{x,z:120});tick({},1730)
  assert(!dach.hp)
  Object.assign(s.p,{x:52,z:160});tick()
  assert(teile.every(w=>w.hp===w.max))
 }
}
{
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({measureText:t=>({width:t.length*43})},{get:(a,b)=>a[b]??leer})})}
 const {baueBahn142}=await import('../world-schwer142.js')
 const {s,bahn}=versuch('gletscher'),umgebung=baueBahn142(new THREE.Scene(),bahn.karte)
 umgebung.update(s,{low:true})
 assert(umgebung.root.children.length>0)
 for(const m of umgebung.root.children)assert(m.instanceMatrix.array.every(Number.isFinite))
 let n=0
 weltSchwer142(s,{put:(_, ...daten)=>{n++;assert(daten.every(Number.isFinite))}})
 assert(n>90&&n<=240)
}
console.log('Schwere Waffen · drei Waffen gegen beide Zieltypen, Hornisse mit Übergabe, Wanddurchbruch, Freiraum und Szenengraph geprüft.')
