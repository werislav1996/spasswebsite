import assert from 'node:assert/strict'
import './swiss-three.mjs'
const {newGame}=await import('../mission.js')
const {karte}=await import('../swiss-karte.js')
const {impact}=await import('../environment.js')
const {wetterlage}=await import('../swiss-wetter.js')

// Echtes Szenenmodell, nur die Textur für die Beschriftung braucht einen Canvas.
const pinsel=new Proxy({measureText:text=>({width:text.length*24})},{get:(o,k)=>o[k]??(()=>pinsel)})
globalThis.document={createElement:()=>({getContext:()=>pinsel})}
const {buildSwiss}=await import('../swiss-welt.js')
// Fest montierte Wegweiser an der Wand hinter dem Gerät bleiben lesbar.
// Die Beschriftung der Anzeige selbst dreht sich mit ihrem eigenen Rahmen.
function wegweiser(root,anlagen){
 root.updateMatrixWorld()
 const mat=new THREE.Matrix4()
 root.traverseVisible(g=>{
  if(!g.isInstancedMesh||g.geometry.type!=='PlaneGeometry'||g.parent.name.startsWith('anlage-'))return
  const farbe=g.geometry.attributes.pigment
  for(let i=0;i<g.count;i++){
   if(farbe.getW(i)!==1)continue
   g.getMatrixAt(i,mat)
   mat.premultiply(g.matrixWorld)
   const e=mat.elements,w=Math.hypot(e[0],e[1],e[2]),h=Math.hypot(e[4],e[5],e[6])
   if(w<.39||h<.075)continue
   for(const b of anlagen){
    if(b.art==='mast'||b.nx*e[8]+b.nz*e[10]<.81)continue
    const x=e[12]-b.x,z=e[14]-b.z,tiefe=x*b.nx+z*b.nz
    if(tiefe< -1.84||tiefe>.4||Math.abs(e[13]-b.y)>(b.h+h)/2+.11)continue
    assert.ok(Math.abs(x*b.nz-z*b.nx)>(Math.max(b.w,b.d)+w)/2+.1,b.raum+' · Beschriftung verdeckt')
   }
  }
 })
}
const scene=new THREE.Scene()
// Zerstörbares Inventar je Karten-ID, einschliesslich der Nebenwege ab 5.4.
const bruchbilder=[54,30,25,25,26,14,12,23,30,9,17,10,4]
let anzahl=0,voegel=0
for(let n=1;n<=13;n++){
 const id='swiss'+String(n).padStart(2,'0'),s=newGame(false,id),m=karte(id)
 const welt=buildSwiss(scene,m,{},new THREE.PerspectiveCamera())
 const {root,kit}=welt,gruppen=new Map()
 root.traverse(g=>{if(g.name)gruppen.set(g.name,g)})
 const regen=root.children.find(g=>g.isLineSegments&&g.material.uniforms?.dichte)
 const w=wetterlage(n,0),t=w.dauer*(1.54-w.phase)
 const bild=(t,optionen={})=>{s.t=t;welt.update(s,1/60,optionen)}
 const [schild,rad,,mast]=m.anlagen
 const flug=root.children.filter(g=>g.name.startsWith('Flug über '))
 voegel+=flug.length
 if(flug.length){
  const q=m.nodes[flug[0].name.slice(10,-2)]
  Object.assign(s.p,{x:q.x,y:q.y,z:q.z})
 }
 for(const b of m.anlagen){
  const rahmen=gruppen.get(b.damageId+'/Rahmen')
  assert.deepEqual(rahmen.position.toArray(),[b.x,b.y,b.z])
 }
 bild(t)
 wegweiser(root,m.anlagen)
 assert.ok(regen.visible&&regen.geometry.drawRange.count>0)
 assert.equal(kit.uniforms.witterung.value.w,wetterlage(n,t).aufhellung)
 const rotor=gruppen.get(rad.damageId+'/Laufrad'),winkel=rotor.rotation.z
 const socke=gruppen.get(mast.damageId+'/Windstreifen 5'),spitze=socke.position.clone()
 const alarm=gruppen.get(schild.damageId+'/Anzeigefeld 2')
 assert.ok(!alarm.visible)
 const flugort=flug[0]?.position.clone()
 s.alert=2;bild(t+.4)
 assert.ok(alarm.visible)
 assert.notEqual(rotor.rotation.z,winkel)
 assert.ok(socke.position.distanceTo(spitze)>.001)
 if(flug.length)assert.ok(flug[0].visible&&flug[0].position.distanceTo(flugort)>1)
 bild(t,{mobile:true,flash:true})
 assert.ok(regen.geometry.drawRange.count<=712)
 assert.equal(kit.uniforms.witterung.value.w,0)
 assert.ok(flug.every(g=>!g.visible))
 bild(t,{motion:true})
 assert.equal(regen.visible,false)
 const ladung=m.props.filter(b=>b.bruchgut)
 assert.equal(ladung.length,bruchbilder[n-1],id)
 const treffen=b=>impact(s,{body:b,at:{x:b.x,y:b.y,z:b.z}},{id:'pistol'},()=>{})
 for(const b of [...ladung,...m.anlagen])treffen(b)
 bild(t+.5)
 for(const b of m.anlagen)assert.ok(gruppen.get(b.damageId+'/Defekt').visible)
 assert.ok(!alarm.visible&&!rotor.visible&&!socke.visible)
 for(const b of ladung){
  assert.ok(gruppen.get('intact-'+b.damageId).visible)
  assert.ok(gruppen.get('anbruch-'+b.damageId).visible)
  treffen(b)
 }
 bild(t+1)
 for(const b of ladung){
  assert.ok(!gruppen.get('intact-'+b.damageId).visible)
  assert.ok(!gruppen.get('anbruch-'+b.damageId).visible)
  assert.ok(gruppen.get('broken-'+b.damageId).visible)
  anzahl++
 }
 welt.dispose()
 assert.equal(scene.children.length,0)
}
assert.equal(voegel,21)
assert.equal(anzahl,242+37)
console.log('13 Szenen ·',voegel,'Vögel ·',anzahl,'Bruchbilder · Wetter, Warnung, Animationen und Grafikeinstellungen geprüft')
