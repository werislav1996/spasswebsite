// Werkbank und Handkamera teilen sich den Seriengriff. Beim Wechsel bleibt
// nur die gewählte Kontur sichtbar und der Hebel am selben Drehpunkt.
import assert from 'node:assert/strict'
import {probe,hand,lokal,matrix,nearMatrix,V} from './animationsprobe.mjs'
import {entwurf} from '../werkstatt-vorschlag.js'
const {benchModel}=await import('../arms.js')

function sichtbar(b,name){
 let gefunden
 b.traverseVisible(o=>{
  if(o.name!==name)return
  assert(!gefunden,b.name+' doppeltes Teil '+name)
  gefunden=o
 })
 return gefunden
}
function kontur(b,id){
 const q=sichtbar(b,'Schafthals')
 assert(q&&!sichtbar(b,'Griff für Wechselschaft'),id+' Schafthals')
 const hinten=id==='axe'||id==='w1887'?124:98
 const profil=new Map()
 q.traverseVisible(o=>{
  const p=o.geometry?.attributes.position
  if(!p)return
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   assert(Number.isFinite(x+y+z)&&y>-80,id+' senkrechter Griff im Holz')
   if(Math.abs(x)>12&&z>0)profil.set(z,Math.min(y,profil.get(z)??Infinity))
  }
 })
 assert(profil.size>=8&&profil.get(hinten)<-50,id+' Anschluss am Kolben')
}
const modelle=['lever','rifle','pump','k31','sks','double','gl','nitro','axe','w1887','w1897']
for(const id of modelle){
 const p=probe(id,120)
 p.draw()
 kontur(p.b,id)
 kontur(benchModel(id,p.g),id)
 const pos=lokal(hand('R'),p.b)
 const hals=sichtbar(p.b,'Schafthals')
 hals.updateWorldMatrix(true,false)
 const start=matrix(hals,p.b)
 const unterhebel=['lever','axe','w1887'].includes(id)
 if(unterhebel||['double','nitro'].includes(id)){
  const achse=sichtbar(p.b,unterhebel?'Unterhebel':'Kipplauf')
  if(unterhebel){
   assert(sichtbar(achse,'Flacher Unterhebel')&&!sichtbar(achse,'Hoher Unterhebel'),id)
   p.step({fire:true,firePressed:true})
  }else{
   p.fill(0)
   p.step({reload:true})
  }
  p.until(()=>Math.abs(achse.rotation.x)>.25,{},3)
  hals.updateWorldMatrix(true,false)
  nearMatrix(matrix(hals,p.b),start)
 }
 const alt=probe(id,120,{grip:'struktur'})
 alt.draw()
 assert(!sichtbar(alt.b,'Schafthals')&&!sichtbar(alt.b,'Griff für Wechselschaft'),id)
 if(unterhebel)assert(sichtbar(alt.b,'Hoher Unterhebel')&&!sichtbar(alt.b,'Flacher Unterhebel'),id)
 assert(pos.distanceTo(lokal(hand('R'),alt.b))<.001,id+' Griffachse')
 const kit=probe(id,120,entwurf(id,null,'kitmodern').config)
 kit.draw()
 assert(!sichtbar(kit.b,'Schafthals')&&!sichtbar(kit.b,'Flacher Unterhebel'),id+' Kit')
 const neu=probe(id)
 neu.draw()
 kontur(neu.b,id)
}
const t=probe('thompson')
t.draw()
const stutz=sichtbar(sichtbar(t.b,'Vordergriff'),'Stützhand')
assert(lokal(hand('L'),stutz).distanceTo(new V(-4,-51,-2))<.001,'Thompson Handauflage')
console.log('11 Holzgriffe, 3 Unterhebel, 2 Kippläufe, Thompson, Griffwechsel und Kits geprüft.')
