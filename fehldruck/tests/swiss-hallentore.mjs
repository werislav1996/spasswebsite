// Tatsächliche Hallenöffnungen einschliesslich Pfosten, Rolltor und Sturz.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {torbild} from '../swiss-hallentore.js'
import {folge,kennung} from '../swiss-reihenfolge.js'
import {stand,move,clear} from '../space.js'

let tore=0,wege=0
for(const n of folge){
 const s=newGame(false,kennung(n)),m=karte(s.op)
 assert(m.hallentore.length,s.op)
 for(const d of s.sw.doors)d.ziel=d.open=1
 if(n===2){
  const tor=m.solids.find(b=>b.id==='Rolltor R17')
  const {x,z,gate}=tor
  assert(!stand(s,x,0,z))
  assert(!clear(s,{x,y:1.5,z:z-1},{x,y:1.5,z:z+1}))
  s.flags[gate]=true
  ;(s.actionAt??={})[gate]=s.t-5
 }
 for(const tor of m.hallentore){
  const {name,seite,x,y,z,w,h,quer,a}=tor,id=[s.op,name,seite].join(' / ')
  const ort=(u,t,H=0)=>({x:x+(quer?u:a*t),y:y+H,z:z+(quer?a*t:u)})
  if(name==='Westhangar'&&seite==='N'){
   assert(Math.abs(w-10.4)<.001)
   assert.equal(h,8.4)
  }
  // Eigene Rahmen bis an den Rand prüfen. In Bestandsbauten die
  // schmalere Zufahrt zwischen Kranstützen bzw. Tunnelwänden nutzen.
  const rand=h?w/2-.44:w*.32
  for(const u of [-rand,0,rand])for(const d of [-1,1]){
   const start=ort(u,-d*.82),ende=ort(u,d*.82),p={...start}
   p.y=untergrund(m,p.x,p.z,y)
   assert(clear(s,ort(u,-d*.82,1.5),ort(u,d*.82,1.5)),id+' Sicht')
   for(let i=0;i<20;i++){
    assert(Math.abs(p.y-y)<.24&&stand(s,p.x,p.y,p.z),id+' Boden')
    move(s,p,(ende.x-start.x)/20,(ende.z-start.z)/20)
   }
   assert(Math.hypot(p.x-ende.x,p.z-ende.z)<.001,id+' Durchgang '+u)
   wege++
   if(h){
    assert(clear(s,ort(u,-d*.82,h-.19),ort(u,d*.82,h-.19)),id+' lichte Höhe')
    assert(!clear(s,ort(u,-d*.82,h+.11),ort(u,d*.82,h+.11)),id+' Sturz')
   }
  }
  if(h)for(const i of [-1,1]){
   const u=i*(w/2+.15),p=ort(u,0)
   assert(!stand(s,p.x,y,p.z),id+' Pfosten')
   assert(!clear(s,ort(u,-1,1),ort(u,1,1)),id+' Deckung')
  }
  // Auch an schmaleren Anschlüssen müssen die vier Ecken aller
  // Bodenbleche, Markierungen und Rinnen auf realem Boden liegen.
  let belag=0
  torbild({box(){},flat(X,Y,Z,W,D,farbe,stil){
   if(stil===13||stil===16)return // Licht und Schatten
   for(const i of [-1,1])for(const j of [-1,1]){
    const f=untergrund(m,X+i*(W/2-.01),Z+j*(D/2-.01),y)
    assert(Math.abs(f-y)<.24,id+' Belag')
   }
   belag++
  }},{hallentore:[tor]})
  assert(belag>0,id)
  tore++
 }
}
assert.equal(tore,42)
console.log(folge.length,'Karten,',tore,'Hallentore,',wege,'Durchgänge einschliesslich Randspuren')
