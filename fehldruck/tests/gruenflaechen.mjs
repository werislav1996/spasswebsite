import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {ortsstand} from '../swiss-ortsstand.js'
import {dist,move,stand,wall} from '../space.js'

// Von der bisherigen Fahrbahn bis über die frühere Bodenkante und zurück.
let wege=0,raender=0
function pruefe(id,y,strecken,grenzen){
 const s=newGame(false,id),m=karte(id),p=s.p
 for(const [x,z,X,Z] of strecken){
  const schritte=Math.ceil(Math.hypot(X-x,Z-z)/.05)
  for(const [a,b] of [[{x,z},{x:X,z:Z}],[{x:X,z:Z},{x,z}]]){
   Object.assign(p,a,{y,ground:true,vy:0})
   const ort=[id,a.x,a.z,b.x,b.z].join(' / ')
   assert(stand(s,p.x,y,p.z,.32),ort)
   for(let i=0;i<schritte;i++){
    move(s,p,(b.x-a.x)/schritte,(b.z-a.z)/schritte,.32,true)
    assert.equal(untergrund(m,p.x,p.z,y),y,ort)
   }
   assert(dist(p,b)<.001,ort)
   wege++
  }
 }
 // An der Aussenkante müssen sowohl der Boden als auch der obere
 // Geländerholm Strahlen treffen. Erst dahinter endet die Standfläche.
 for(const [x,z,u,v] of grenzen){
  const innen={x:x-u,y:y+.98,z:z-v},ort=[id,x,z].join(' / ')
  assert(stand(s,innen.x,y,innen.z,.32),ort)
  assert(Math.abs(wall(s,innen,{x:0,y:-1,z:0},2).d-.98)<.02,ort)
  assert(Math.abs(wall(s,innen,{x:u,y:0,z:v},2).d-1)<.05,ort)
  assert.equal(untergrund(m,x,z,y),y,ort)
  assert(!stand(s,x,y,z,.32),ort)
  assert.equal(untergrund(m,x+.5*u,z+.5*v,y),-50,ort)
  raender++
 }
}
pruefe('swiss03',0,[
 [2778,36,2754,36],[2813,94,2813,102],[2870,94,2870,102],[2960,65,2960,100]
],[[2752.5,36,-1,0],[2813,103,0,1]])
pruefe('swiss10',0,[
 [-212,-121,-212,-137],[-224,-121,-224,-137],[-218,-121,-218,-131],
 [-180,-33,-180,-39],[-174,-25,-174,-39],[-174,-25,-174,8],
 [-200,-16,-200,18],[-130,-1,-130,78]
],[[-212,-139,0,-1],[-180,81,0,1],[-220,34,-1,0]])
pruefe('swiss11',6,[
 [91,-9,53,-9],[97,-32,97,-38.6],[124,-33,124,-49],[86,28,86,48]
],[[97,-39.3,0,-1],[50,-9,-1,0],[86,49.5,0,1],[124,-51,0,-1]])
// Der Werkhof wird zu Fuss erreicht. Ein alter Standort direkt an der
// Warenannahme darf beim Laden nicht im neuen Holm verbleiben.
const s=newGame(false,'swiss03'),m=karte(s.op)
for(const z of [4.2,5]){
 Object.assign(s.sw,{seat:null,ortsplan:1})
 Object.assign(s.p,{x:2780,y:0,z,ground:true})
 assert(ortsstand(s,m))
 assert.equal(s.sw.ortsplan,2)
 assert(stand(s,s.p.x,0,s.p.z))
 const d=dist(s.p,{x:2780,z})
 if(z===5)assert.equal(d,0)
 else assert(d>0&&d<.4)
}
console.log(wege,'Wege über die Grünflächen und',raender,'Geländerkanten geprüft')
