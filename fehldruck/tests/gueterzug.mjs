// Der Innenweg bleibt vom Dach getrennt, bis eine der vier Treppen
// betreten wird. In den vollständigen Fahrten übernimmt der Testfahrer
// in zweite-schicht.mjs die Eingaben, hier prüfen wir nur die Geometrie.
import assert from 'node:assert/strict'
import {bahn,luken} from '../gueterzug.js'
import {newGame} from '../mission.js'
import {floorAt} from '../layout.js'
import {stand,move,path,clear} from '../space.js'
import {trennung} from '../schicht-lage.js'
import {schichtAktion,schichtZiel} from '../schicht-weg.js'
import {restore} from '../save.js'
const laden=s=>restore(JSON.stringify(s),'zug')
const {dach:h,kupplung:k}=bahn
const ort=([x,y,z])=>({x,y,z})
const abstand=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const wegInnen=[[1,0,193],[1,0,190],[2,0,177],[1,0,165],[2,0,150],[2,0,128],[3,0,115],[4,0,108],[2,0,94],[1,0,82],[1,0,67],[3,0,54],[2,0,40],[1,0,27],[3,0,20],[4,0,10],[2,0,3]]
const wegDach=[[4,0,193],[4,0,190],[3,0,175],[3,h,165],[2,h,100],[2,h,66],[3,h,33],[3,0,23],[3,0,20],[4,0,10],[2,0,3]]
let meter=0
function gehen(s,weg,innen){
 const p=s.p
 for(const ziel of weg){
  const q=ort(ziel),route=path(s,p,q,6000,.33)
  assert(route.length&&abstand(route.at(-1),q)<.76,'Kein Fussweg '+ziel)
  for(const r of route){
   for(let n=0;n<42&&abstand(p,r)>.01;n++){
    const vor={...p},f=Math.max(1,Math.hypot(r.x-p.x,r.z-p.z)/.048)
    move(s,p,(r.x-p.x)/f,(r.z-p.z)/f)
    assert(stand(s,p.x,p.y,p.z)&&Math.abs(floorAt(p.x,p.z,p.y,s)-p.y)<.001)
    assert(abstand(vor,p)<.06&&(!innen||p.y===0),'Unzulässiger Übergang bei '+[p.x,p.y,p.z])
    meter+=abstand(vor,p)
   }
   assert(abstand(p,r)<.01,'Stillstand bei '+JSON.stringify([p,r]))
  }
 }
}
for(const weg of [wegInnen,wegDach]){
 const s=newGame(false,'zug')
 s.enemies=[]
 gehen(s,weg,weg===wegInnen)
 gehen(s,weg.toReversed().slice(1),weg===wegInnen)
}
for(const [a,b,hin] of luken){
 const s=newGame(false,'zug')
 const tief=hin?b+1:a-1,hoch=hin?a-1:b+1
 Object.assign(s.p,{x:3,y:0,z:tief})
 gehen(s,[[3,h,hoch],[3,0,tief]],false)
}
{
 const s=newGame(false,'zug')
 assert(bahn.tunnel>h+1.76+.5)
 assert(!clear(s,ort([2,1.62,88]),ort([2,h+1.62,88])),'Schüsse treffen das Dach')
 assert(clear(s,ort([2,1.62,87]),ort([2,1.62,91])),'Seitengang offen')
 assert(!clear(s,ort([3,h+.41,155]),ort([3,h+.41,151])),'Dachlüfter schützt beim Ducken')
 assert(clear(s,ort([3,h+1.65,155]),ort([3,h+1.65,151])))
}
for(const x of bahn.bruecken){
 const s=newGame(false,'zug'),e=s.enemies[0]
 const lauf=()=>{s.t+=1/120;trennung(s,()=>{})}
 // Den Frachtschein wirklich nehmen. Ohne ihn hält der Postwagen
 // unabhängig von der Belegung beider Brücken an der Kupplung.
 Object.assign(s.p,{x:x<bahn.mitte?2:2.6,z:196.5})
 schichtAktion(s,'post',()=>{})
 assert(s.flags.post)
 const [text,ziel]=schichtZiel(s)
 assert.equal(ziel[0],x)
 assert.match(text,x<bahn.mitte?/Links/:/Rechts/)
 for(let i=0;i<160&&s.p.z>k-1;i++){
  const [X,,Z]=schichtZiel(s)[1],dx=X-s.p.x,dz=Z-s.p.z,f=Math.max(1,Math.hypot(dx,dz)/.045)
  move(s,s.p,dx/f,dz/f,.32)
 }
 assert(s.p.z<=k-1,'Direkt vom Frachtschein auf die Brücke bei X '+x)
 Object.assign(s.p,{x,z:k-.37})
 for(let n=0;n<1200;n++)lauf()
 assert(!s.flags.wagenAb&&stand(s,x,0,k),'Füsse auf der Brücke')
 Object.assign(s.p,{x,z:k-3});Object.assign(e,{x,z:k+.14})
 for(let n=0;n<130;n++)lauf()
 assert(!s.flags.wagenAb,'Wache im Übergang')
 e.z=k-4;lauf()
 assert(s.flags.wagenAb&&!stand(s,x,0,k-.11))
 assert(laden(s))
 for(let n=0;n<1050;n++)lauf()
 assert.equal(s.wagenWeg,46)
 assert.equal(floorAt(x,k+2,0,s),-50)
 assert(!path(s,s.p,{x,y:0,z:k+6},500).some(q=>q.z>=k))
 const f=structuredClone(s)
 f.enemies[0].z=k+48
 assert(!laden(f),'Lebende Wache auf abgetrenntem Wagen nicht übernehmen')
 f.enemies[0].z=189;f.p.z=k+48
 assert(!laden(f),'Kein Spieler im abgetrennten Wagen')
}
const alt=newGame(false,'zug',2)
delete alt.wagenplan
Object.assign(alt.p,{x:6,z:87})
const heim=[[3,0,77],[9,0,72],[5,0,66],[3,0,58],[9,0,54],[10,5,36],[4,5,32],[8,5,28],[4,0,19],[7,0,12],[2,0,15],[10,0,13],[10,0,5],[2,0,6],[5,0,5],[8,0,7]]
for(const e of alt.enemies){
 e.home=ort(heim[e.slot]);Object.assign(e,e.home)
}
alt.enemies[2].hp-=7
for(const [x,y,z] of [[6,0,87],[7,0,11.9],[6,5,36],[6,2.5,48]]){
 Object.assign(alt.p,{x,y,z})
 const q=laden(alt)
 assert(q&&q.wagenplan===1&&stand(q,q.p.x,q.p.y,q.p.z))
 assert.equal(q.enemies[2].hp,alt.enemies[2].hp)
 assert.deepEqual(q.stats,alt.stats)
 assert.deepEqual(laden(q)?.p,q.p)
}
for(const falsch of [s=>s.enemies[0].home.x++,s=>s.p.z=110,s=>s.p.x=13,s=>s.enemies[3].z=128,s=>s.wagenplan=9]){
 const q=structuredClone(alt);falsch(q);assert(!laden(q))
}
console.log(meter.toFixed(1)+' m Fusswege, vier Dachtreppen, beide Brücken, Schusslinien und alte Zugstände bestanden.')
