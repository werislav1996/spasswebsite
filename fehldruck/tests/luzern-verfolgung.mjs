// Isolierter Startaufbau wie bei den Verfolgungsproben der Kampagne.
// Alle Posten bleiben aktiv. Ab Sichtkontakt gibt es nur noch Tasteneingaben.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {face,angle,stand,len} from '../space.js'
const m=karte('swiss05'),N=m.nodes
for(const [start,...route] of [
 ['Kapellplatz','Kapellknick','Kapellkai','Schwanenquai','Theaterplatz'],
 ['Rathaus Nord','Rathaus Süd','Theaterplatz','Theaterquai']
]){
 const s=newGame(false,m.id),p=s.p,e=s.enemies[6],a=N[start],b=N[route[0]]
 const anteil=4/len(a,b)
 Object.assign(p,{x:a.x+(b.x-a.x)*anteil,y:4,z:a.z+(b.z-a.z)*anteil})
 Object.assign(e,{x:a.x,z:a.z,y:4,yaw:face(a,b)})
 for(const q of [p,e])assert(stand(s,q.x,q.y,q.z,.34))
 const ziele=route.map(name=>N[name])
 let i=0,sicht=false,ankunft=false,weg=0
 for(let j=0;j<120*55&&s.mode==='play';j++){
  if(e.spotted)sicht=true
  if(i<ziele.length&&len(p,ziele[i])<.21)i++
  const alt={x:e.x,y:e.y,z:e.z}
  step(s,sicht&&i<ziele.length?{dx:angle(face(p,ziele[i])-p.yaw),z:len(p,e)>13?.44:1,sprint:true}:{},1/120)
  weg+=len(e,alt)
  assert(len(e,alt)<.16&&Math.abs(untergrund(m,e.x,e.z,e.y)-e.y)<.21,start+' Wasser')
  if(e.z>.45&&e.x>ziele.at(-2).x+5&&sicht&&e.state==='combat'){ankunft=true;break}
 }
 console.log(start,{sicht,ankunft,weg,ort:[e.x,e.y,e.z],zustand:e.state,zeit:s.t,modus:s.mode})
 assert(ankunft&&weg>20)
}
