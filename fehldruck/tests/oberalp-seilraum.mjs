// Sichtgeometrie, getrennt vom Stand- und Türtest in oberalp-gondel.mjs.
// Optionaler Parameter: unverändertes fehldruck-Verzeichnis zum Vergleich.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>new Proxy({measureText:()=>({width:100})},
 {get:(o,k)=>o[k]||(()=>{})})})}
await import('../../assets/cast/three.min.js')
const basis=process.argv[2],quelle=basis?pathToFileURL(resolve(basis)+'/'):new URL('../',import.meta.url)
const lade=name=>import(new URL(name+'.js',quelle))
const {newGame,step}=await lade('mission')
const {karte}=await lade('swiss-karte')
const {buildSwiss}=await lade('swiss-welt')
const {pressKit}=await lade('world-ink')
const {modell}=await lade('swiss-cockpit-modelle')
const T=globalThis.THREE,V=T.Vector3,m=karte('swiss09'),s=newGame(false,m.id)
assert.equal(m.name,'Weisser Tod');assert.equal(m.n,9)
const v=s.sw.ride.flotte.find(q=>q.id==='gondel')
const welt=buildSwiss(new T.Group(),m,{},new T.PerspectiveCamera())
const bahn=new T.Group(),k=pressKit(bahn),kabine=modell(k,v,m)
k.finish()
for(const e of s.enemies)e.drillAbsent=true
Object.assign(s.p,{x:-.25,z:2.69,yaw:Math.PI/2,pitch:0})
const tick=(use=false)=>step(s,{use},1/120,()=>{})
for(let i=0;i<60;i++)tick()
kabine.update(v,s)
const fmt=x=>+x.toFixed(4)
const ort=p=>p.toArray().map(fmt).join('/')
const feld=b=>ort(b.getCenter(new V()))+' · '+ort(b.getSize(new V()))
// Alle räumlichen Gruppen in Weltkoordinaten auflösen. Pro Instanz erst
// die grobe Vorauswahl, dann die tatsächlichen Dreiecke, auch bei Glas.
function geometrie(root,pruefe){
 root.updateMatrixWorld(true)
 root.traverseVisible(o=>{
  if(!o.isMesh||o.frustumCulled===false)return // kamerafester Himmel und Wetter
  const g=o.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
   const matrix=new T.Matrix4()
   if(o.isInstancedMesh)o.getMatrixAt(i,matrix)
   matrix.premultiply(o.matrixWorld)
   const b=g.boundingBox.clone().applyMatrix4(matrix)
   pruefe(b,g,matrix)
  }
 })
}
const fest=[],hang=[]
const lot=p=>p.y-p.x*136/402
function umfeld(root,art){
 geometrie(root,(b,g,matrix)=>{
  if(b.min.x>404||b.max.x< -2||b.min.z>1.8||b.max.z< -1.8)return
  if(b.min.y>b.max.x*136/402+7||b.max.y<b.min.x*136/402-8)return
  const p=g.attributes.position,index=g.index,teile=[]
  const punkt=i=>new V().fromBufferAttribute(p,index?index.getX(i):i).applyMatrix4(matrix)
  for(let i=0;i<(index||p).count;i+=3){
   const a=punkt(i),b=punkt(i+1),c=punkt(i+2)
   if(Math.min(a.z,b.z,c.z)>1.8||Math.max(a.z,b.z,c.z)< -1.8)continue
   const oben=Math.max(lot(a),lot(b),lot(c))
   if(oben>=-8&&art==='Ortsbau'&&Math.max(a.x,b.x,c.x)>12&&Math.min(a.x,b.x,c.x)<392)
    hang.push(new T.Triangle(a,b,c))
   if(oben< -1||Math.min(lot(a),lot(b),lot(c))>7)continue
   teile.push(new T.Triangle(a,b,c))
  }
  if(!teile.length)return
  const seil=art==='Portal'&&b.max.x-b.min.x>400
  fest.push({b,art:seil?'Tragseil':art,teile})
 })
}
umfeld(welt.root,'Ortsbau')
kabine.root.visible=false
umfeld(bahn,'Portal')
kabine.root.visible=true
// Die Kabine steht auch im Gefälle lotrecht. Die Maximalhülle schliesst
// Dach, Türblätter und Fensterleisten ein. Über dem Kabinendach werden
// Haltestange, Achsträger und Rollen je für sich geprüft.
const rumpf=new T.Box3(),teile=[]
geometrie(kabine.root,(b,g)=>{
 if(b.max.y<=2.751)rumpf.union(b)
 else teile.push({b,name:b.min.y<3?'Stange':g.type==='BoxGeometry'?'Träger':'Rolle'})
})
teile.push({b:rumpf,name:'Kabine'})
console.log(m.name,'Hülle Mitte · Masse',feld(rumpf),teile.map(t=>t.name),fest.length)
assert.equal(teile.length,5)
assert(rumpf.max.x>1.82&&rumpf.max.z>1.7)
const treffer=new Map(),pos=new V(),box=new T.Box3(),strahl=new T.Ray(),ziel=new V()
strahl.direction.set(0,-1,0)
let luft=Infinity,boden=0
const richtung=v.yaw
function probe(){
 assert.equal(v.yaw,richtung)
 pos.set(v.x,v.y,v.z)
 // Abstand der bergseitigen Bodenkante einschliesslich beider Ecken.
 if(v.x>16&&v.x<389){
  for(const z of [rumpf.min.z,0,rumpf.max.z]){
   strahl.origin.set(v.x+rumpf.max.x,v.y+rumpf.min.y,z)
   let hoehe=-Infinity
   for(const tri of hang)if(strahl.intersectTriangle(tri.a,tri.b,tri.c,false,ziel))hoehe=Math.max(hoehe,ziel.y)
   if(Number.isFinite(hoehe)){luft=Math.min(luft,strahl.origin.y-hoehe);boden++}
  }
 }
 for(const t of teile){
  box.copy(t.b).translate(pos)
  for(const q of fest){
   if(!box.intersectsBox(q.b)||!q.teile.some(tri=>box.intersectsTriangle(tri)))continue
   const mass=feld(q.b)
   let kontakt
   // Die Platte am Talhalt liegt 3,25 cm über der Unterkante der
   // Bodenschürze und 7,05 cm unter der Trittfläche des Fahrgastraums.
   if(t.name==='Kabine'&&mass==='0/-0.115/0 · 20/0.23/13'&&v.x<.1)kontakt='Talboden / Schürze'
   else if(t.name!=='Kabine'&&q.art==='Tragseil')kontakt='Tragseil / Laufwerk'
   else if(t.name!=='Kabine'&&q.art==='Portal'&&(v.x<5.1||v.x>401.2))
    kontakt=(q.b.max.x-q.b.min.x<1&&q.b.max.y-q.b.min.y>.5?'Stationsrolle':'Portalriegel')+' / '+t.name
   else if(t.name!=='Kabine'&&[
    '-3.7/5.54/0 · 7.87/0.46/10.85','-3.7/5.88/0 · 7.93/0.27/10.92',
    '405.7/141.54/0 · 7.87/0.46/10.85','405.7/141.88/0 · 7.93/0.27/10.92'
   ].includes(mass))kontakt='Standarddach / '+t.name
   else kontakt='Konflikt / '+t.name+' / '+mass
   kontakt+=' / '+(v.x<201?'Tal':'Berg')
   if(!treffer.has(kontakt))treffer.set(kontakt,{von:fmt(v.x),bis:0})
   treffer.get(kontakt).bis=fmt(v.x)
  }
 }
}
probe()
tick(true)
assert.equal(s.sw.seat,'gondel')
let n=1,abstand=0,x=0
while(v.state!=='halt'&&n<7000){
 tick()
 abstand=Math.max(abstand,v.x-x)
 x=v.x
 probe()
 n++
}
assert.equal(v.state,'halt');assert.equal(v.x,402)
assert(abstand<.074)
console.log(n,'Standorte, maximaler Δx',fmt(abstand))
console.log(boden,'Lotproben unter der bergseitigen Bodenkante, kleinster Abstand',fmt(luft))
assert(boden>15000&&luft>0)
for(const [name,fenster] of treffer)console.log(name,fenster)
const fehler=[...treffer.keys()].filter(k=>k.startsWith('Konflikt'))
// Beim optionalen Altvergleich ist genau der Gegenbeweis interessant.
// Der reguläre Lauf darf keinen der alten Sockel- und Plattenkontakte haben.
if(!basis)assert.deepEqual(fehler,[])
else console.log('Vergleichsstand',basis,fehler.length,'Konflikte')
