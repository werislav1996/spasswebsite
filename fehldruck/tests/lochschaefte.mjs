// Seitlicher Durchblick durch die fertigen Geometrien von beiden Seiten.
// Die Werkstatt baut alle zugelassenen Kombinationen von Schaft und Griff.
import assert from 'node:assert/strict'
import {probe,V,lokal,hand} from './animationsprobe.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {config,groups,klappbar,validConfig,waehleTeil} from '../ausruestung.js'
const {benchModel}=await import('../arms.js')

const messpunkte={
 fern:{frei:[[54,-57],[79,-74],[91,-48]],fest:[[96,-10],[68,-99],[150,-55],[195,23],[277,-65]]},
 vss:{frei:[[71,-50],[105,-63],[185,-48],[204,-50]],fest:[[106,-8],[139,-54],[181,-87],[245,-46]]},
 svd:{frei:[[68,-55],[128,-44],[167,-70],[195,-42]],fest:[[146,15],[118,-7],[133,-91],[248,-45]]},
 pkm:{frei:[[139,-33],[179,-49],[201,-39]],fest:[[85,-16],[181,-7],[174,-73],[249,-52]]}
}
function profil(id){
 const b=benchModel(id)
 b.updateMatrixWorld(true)
 const teile=[]
 b.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.paint&&!o.material.defines?.INK)teile.push(o)})
 for(const seite of [-1,1]){
  const r=new THREE.Raycaster(new V(),new V(-seite,0,0))
  function trifft(z,y,soll){
   r.ray.origin.set(seite*400,y,z)
   const treffer=r.intersectObjects(teile,false)
   assert.equal(treffer.length>0,soll,[id,seite,z,y,treffer[0]?.object.parent.name].join(' '))
  }
  const {frei,fest}=messpunkte[id]
  for(const [z,y] of frei)trifft(z,y,false)
  for(const [z,y] of fest)trifft(z,y,true)
  // Unterer Holm bis in die Handfläche, beim PKM separat am Gehäuse.
  if(id==='pkm'){
   trifft(30,-104,true)
   trifft(54,-104,false)
  }else for(let z=14;z<=56;z+=2)trifft(z,-104,true)
 }
}

let faelle=0
const optionen=(g,key)=>groups(g).find(t=>t.key===key).options.map(o=>o.value)
for(const id of Object.keys(messpunkte)){
 const g={id},serie=config(g)
 profil(id)
 for(const typ of optionen(g,'gehaeuse')){
  const basis=waehleTeil(g,'gehaeuse',typ)
  assert(basis&&basis.gehaeuse===typ,id+' '+typ)
  const modell={id,...basis}
  for(const schaft of optionen(modell,'schaft'))for(const grip of optionen(modell,'grip')){
   for(const geklappt of klappbar(schaft)?[false,true]:[false]){
    const c={...basis,schaft,grip,geklappt}
    if(!validConfig(g,null,c))continue
    const bild=benchModel(id,{config:c}),inseln=getrennt(bild)
    const name=[id,typ,schaft,grip,geklappt].join(' ')
    assert.equal(inseln.length,1,name+' '+inseln.map(o=>o.name))
    // SVD und VSS versetzen den Schacht beim Heckumbau hinter die Hand. Auch beim
    // Serienschaft ist damit der separate Griff der Schulterbrücke nötig.
    const heck=id==='svd'&&typ==='heck46'||id==='vss'&&typ==='heck56'
    if(heck)assert(bild.getObjectByName('mag').position.z>0,name)
    const original=grip==='factory'&&!heck&&(schaft===serie.schaft||
      id==='fern'&&['brace','pad','precision'].includes(schaft))
    assert.equal(!!bild.getObjectByName('Lochschaftgriff'),original,name)
    assert.equal(!!bild.getObjectByName('Griff für Wechselschaft'),grip==='factory'&&!original,name)
    faelle++
   }
  }
 }
 // Nach dem Wechsel zurück muss auch der wiederverwendete Rahmen stimmen.
 profil(id)
 const p=probe(id)
 p.draw()
 const ort=lokal(hand('R'),p.b)
 const alt=probe(id,60,{schaft:'none'})
 alt.draw()
 assert(ort.distanceTo(lokal(hand('R'),alt.b))<.001,id+' Griffanker')
}
assert(faelle>800)
console.log('Vier Lochschäfte beidseitig vermessen, '+faelle+' Werkstattkombinationen geprüft.')
