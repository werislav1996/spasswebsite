// An den neuen Anschlüssen reicht ein geometrisch vorhandener Weg nicht.
// Jeder Gitterpunkt muss mit normaler Kollisionsbewegung erreichbar sein.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {stand,move,path,dist,clear} from '../space.js'
import {floorAt} from '../layout.js'

let meter=0,laeufe=0
function weg(s,orte,beide=true){
 for(const reihe of beide?[orte,orte.toReversed()]:[orte]){
  const [x,y,z]=reihe[0],p={x,y,z,ground:true}
  assert(stand(s,x,y,z)&&Math.abs(floorAt(x,z,y,s)-y)<.035,s.op+' Start '+reihe[0])
  for(const a of reihe.slice(1)){
   const [x,y,z]=a,q={x,y,z},w=path(s,p,q,23000,.33)
   const name=[s.op,p.x,p.y,p.z,'→',a].join(' ')
   assert(stand(s,x,y,z)&&Math.abs(floorAt(x,z,y,s)-y)<.06,name+' Ziel belegt')
   assert(w.length&&dist(w.at(-1),q)<.79&&Math.abs(w.at(-1).y-y)<.25,name+' endet vor dem Ziel')
   let strecke=0
   for(const t of w){
    let n=0
    while(dist(p,t)>.009){
     const v=Math.min(.023/dist(p,t),1),vor={...p}
     move(s,p,(t.x-p.x)*v,(t.z-p.z)*v,.33)
     assert(++n<132&&Math.abs(p.y-vor.y)<.049,name+' blockiert bei '+JSON.stringify([p,t]))
     strecke+=dist(p,vor)
    }
   }
   assert(strecke<Math.max(22,2.4*Math.hypot(x-w[0].x,z-w[0].z)),name+' Umweg '+strecke)
   meter+=strecke;laeufe++
  }
 }
}
{
 const s=newGame(false,'bahnhof')
 weg(s,[[27,0,71],[50,0,69],[60,0,66],[60,0,55],[60,0,36],[60,0,19],[60,0,10],[64,0,4],[64,5,19],[60,5,27],[48,5,27],[36,5,29]])
 weg(s,[[51,0,47],[60,0,47],[60,0,29],[50,0,29]])
 assert(clear(s,{x:6.06,y:6.56,z:29},{x:9.65,y:1.01,z:29}),'Sicht auf den Gepäckwagen')
}
{
 const s=newGame(false,'server')
 weg(s,[[62,0,38],[67,0,38],[67,0,33],[67,5,17],[67,5,7],[59,5,7]])
 weg(s,[[62,0,55],[67,0,55],[72,0,58],[72,5,42],[72,5,20],[72,5,14],[67,5,14]])
}
{
 const s=newGame(false,'sturm')
 weg(s,[[44,5,12],[44,5,25],[47,5,25],[47,5,27],[50,5,27],[50,5,34],[50,5,36],[59,5,36]])
 weg(s,[[44,5,40],[44,7.69,48],[44,10,55],[54,10,55],[54,10,64]])
 weg(s,[[65,5,37],[65,7.69,46],[65,10,55],[54,10,55]])
}
{
 const s=newGame(false,'villa')
 weg(s,[[4,0,42],[4,3.5,54],[12,3.5,60],[12,0,74],[18,0,74],[23,0,63],[30,0,61],[52,0,68]])
 weg(s,[[16,0,38],[16,0,30],[16,0,21],[16,0,12],[19,0,3],[23,0,12],[24,0,24],[24,0,27],[28,0,27],[28,0,32]])
 for(const ort of [[18,0,74],[52,0,68],[4,3.5,54]]){
  const [x,y,z]=ort,a=path(s,{x,y,z},{x:41,y:0,z:36},22000)
  assert(!a.length||dist(a.at(-1),{x:41,z:36})>3,'Anlieferung umgeht Zugangskontrolle')
 }
}
{
 const s=newGame(false,'hotel')
 const stiege=[[24,5,26],[42,5,30],[42,5,41],[39,5,41],[39,7.5,36],[39,10,27],[6,10,7]]
 assert(!stand(s,10,0,17),'Foyertreppe vor Liftfahrt geschlossen')
 assert(!stand(s,10,5,32),'Westtür ohne Laras Kontakt geschlossen')
 weg(s,[[24,0,3],[19,0,29],[24,0,26]])
 weg(s,[[24,0,3],[38,0,17],[44,0,17],[44,0,29],[32,0,30],[24,0,26]])
 s.flags.hotelLift=s.flags.cabinRide=true
 weg(s,stiege)
 weg(s,[[24,5,26],[21,5,35],[21,5,41],[6,5,41],[6,7.5,34],[6,10,27],[6,10,7]])
 weg(s,[[24,5,26],[10,5,28],[10,0,16],[24,0,12]])
 weg(s,[[42,5,30],[42,5,18],[23,5,21],[17,5,25],[19,5,30]])
 for(const [x,z] of [[13,36],[21,36],[23,35],[34,36]])weg(s,[[x,5,30],[x,5,z]])
 s.flags.laraWeg=true
 weg(s,[[24,5,26],[10,5,30],[10,5,41],[6,5,41],[6,10,27]])
}
{
 const s=newGame(false,'port'),kanzel=[48,5,55],p={x:48,y:6.56,z:55}
 for(const z of [72.1,75.3]){
  for(const [x,y,Z] of [[20,1.56,76],[22,1.56,73],[32.4,6.26,50.7],[42,6.56,49]]){
   assert(!clear(s,{x,y,z:Z},{x:52,y:1.43,z}),'Deckung bis zur Kanzel')
  }
  assert(clear(s,p,{x:48,y:1.44,z})&&clear(s,p,{x:52,y:1.44,z}),'Bucht vom Pult sichtbar')
 }
 weg(s,[[10,0,85],[22,0,93],[37,0,93],[48,0,83],[55,0,75],[55,5,54],kanzel])
 weg(s,[[20,0,76],[28,0,71],[32,0,65],[32,5,48],[48,5,48],kanzel])
 weg(s,[[17,0,61],[17,0,53],[19,0,25],[30,0,18],[48,0,7],[48,5,28],[48,5,42],[48,5,48],kanzel])
 for(const friedlich of [false,true]){
  s.flags.crane=true;s.frachter=2.2;s.rules=friedlich?['friedlich']:[]
  for(const z of [72.1,75.3]){
   assert.equal(stand(s,48,0,z),friedlich)
   assert.equal(stand(s,42,0,z),!friedlich)
   assert(stand(s,71,0,z))
  }
  weg(s,[kanzel,[55,5,54],[55,0,75],[62,0,72],[75,0,76],[90,0,86]])
  weg(s,[kanzel,[48,5,48],[62,5,42],[74,5,44],[74,0,62],[75,0,76],[90,0,86]])
 }
}
{
 const s=newGame()
 weg(s,[[18,0,79],[26,0,82],[26,0,90],[15,0,90],[10,0,94],[6,0,90],[6,0,82]])
 weg(s,[[50,5,18],[66,5,18],[78,5,17],[89,5,16],[103,5,16],[103,5,24],
  [109,5,24],[111,5,17],[108,5,24],[108,5,30],[103,5,30],[103,5,27],[96,5,27],[92,5,27]])
 weg(s,[[98,0,53],[102,0,53],[102,0,43],[107,0,43],[110,0,41],[108,0,39],
  [107,0,35],[102,0,35],[102,0,48],[98,0,48],[98,0,54]])
 // Durch die Schleuse sind beide Höhen frei. Die Wandstücke neben
 // der Tür stoppen Schüsse auf Kopf und Rumpf.
 for(const [y,z] of [[5,16],[5,27],[0,48]]){
  for(const h of [1.09,1.62]){
   const quer=z=>clear(s,{x:99,y:y+h,z},{x:101,y:y+h,z})
   assert(quer(z)&&!quer(z-1.3)&&!quer(z+1.3))
  }
 }
}
console.log(laeufe+' Teilstrecken und Rückwege, '+meter.toFixed(1)+' m in einzelnen Gehschritten')
