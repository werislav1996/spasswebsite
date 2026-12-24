import {alt47} from './arsenal63-liste.mjs'
// Das Studio entfernt verborgene Teile. Geprüft wird die wirklich sichtbare Geometrie.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {suppressorLength,suppressorSize,laserOffset} from '../arms-punkte.js'
import {schalldaempfer as alleDaempfer} from '../werkstatt-teile.js'
import {groups,canPair} from '../ausruestung.js'
import {GUNS,makeGun} from '../weapons.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {benchModel}=await import('../arms.js')
const nah=(a,b)=>assert(Math.abs(a-b)<.001,[a,b].join(' ≠ '))
const alt={eagle:[166,48,16.5],revolver:[122,42,16],m82:[213,76,28],rotation:[184,60,20.5],
 pump:[173,56,19.5],fern:[209,52,19],lmg:[193,50,25],scar:[173,46,23],aa12:[168,60,30]}
const schalldaempfer=alleDaempfer.filter(id=>alt47.includes(id))
const ids=Object.keys(GUNS).filter(id=>alt47.includes(id))
assert.deepEqual(ids.filter(id=>suppressorLength(id)>0).sort(),[...schalldaempfer].sort())
assert.equal(schalldaempfer.length,33)
let haende=0
for(const id of schalldaempfer){
 const g={...makeGun(id),muzzle:'suppressor',silencer:true,akimbo:canPair(id)}
 const modell=benchModel(id,g),l=suppressorLength(id),mass=suppressorSize(id)
 const {width,height,offsetY,faceted}=mass
 const oben=offsetY+height/2,unten=offsetY-height/2
 assert(width>0&&height>0&&unten<0&&oben>0,id)
 if(alt[id]){
  const [frueher,breite,grenze]=alt[id]
  assert(l>frueher&&width>breite&&oben<=grenze,id+' mehr Volumen bei freier Sicht')
 }
 assert.equal(modell.children.length,g.akimbo?2:1)
 assert(!benchModel(id,{...g,muzzle:'standard',silencer:false}).getObjectByName('Schalldämpfer'))
 assert(!modell.getObjectByName('Anker · Dämpferform'))
 for(const hand of modell.children){
  const can=hand.getObjectByName('Schalldämpfer')
  assert(can?.visible,id+' ohne Gehäuse')
  const pos=can.children.find(q=>q.geometry?.attributes.paint).geometry.attributes.position
  const ring=[],deckel=[]
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   if(Math.abs(z+9.5)<.001)deckel.push(y)
   if(z< -l+2.4)ring.push({x,y})
  }
  assert(ring.length>5,id+' ohne Stirnfläche')
  if(id==='double'){
   assert.equal(can.parent.name,'Kipplauf')
   assert(ring.some(p=>p.x< -27)&&ring.some(p=>p.x>27))
   assert(!ring.some(p=>Math.abs(p.x)<1),'Steg zwischen beiden Öffnungen fehlt')
  }else if(faceted){
   nah(Math.min(...deckel),unten)
   nah(Math.max(...deckel),oben)
   const y=ring.map(p=>p.y)
   nah(Math.min(...y),-Math.max(...y))
   nah(Math.max(...y),oben*.58+1.3)
  }else assert(width===height&&!offsetY)
  if(groups(g).some(q=>q.key==='laser')){
   const a=laserOffset(g,hand.name.endsWith('-L')?'L':'R')
   assert(Math.abs(a.right*1000)>width/2||a.up*1000<unten,id+' Gehäuse im Laserstrahl')
   nah((a.back-laserOffset({...g,muzzle:'standard',silencer:false}).back)*1000,l)
  }
  haende++
 }
}
console.log(schalldaempfer.length,'Aufsätze,',haende,'Mündungen einschliesslich aller Paare, Laser, Kipplauf und Visierhöhen geprüft.')
