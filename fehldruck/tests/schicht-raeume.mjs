// Möbel, echte Gangbreiten und beidseitige Verbindungen auf allen sechs Plänen.
// Die alten Originalfahrten ergänzen diese gezielt aufgestellten Grenzfälle.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {editions} from '../extras.js'
import {folge} from '../schicht-orte.js'
import {floorAt} from '../layout.js'
import {floorGain} from '../soundscape.js'
import {impact} from '../environment.js'
import {ground,clear,move,path,stand,wall} from '../space.js'

const reload=s=>restore(JSON.stringify(s),s.op)
const ort=([x,y,z])=>({x,y,z})
const abstand=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
function alt(id){
 const s=newGame(false,id,1)
 delete s.schutzplan
 for(const e of s.enemies){delete e.slot;delete e.posten}
 return s
}
let stellen=0
for(const id of folge){
 const m=editions[id],s=newGame(false,id)
 for(const q of m.solids.filter(b=>b.kind==='supply'))for(const b of m.solids.filter(b=>b.mobiliar)){
  const schnitt=achse=>Math.abs(q[achse]-b[achse])
  assert(schnitt('x')>=(q.w+b.w)/2||schnitt('z')>=(q.d+b.d)/2||schnitt('y')>=(q.h+b.h)/2,id+' / '+q.key+' frei')
 }
 for(const b of m.solids.filter(q=>q.mobiliar)){
  const y=b.y-b.h/2
  if(y!==0&&y!==5)continue
  // Die alte Messe war ein massiver Container. Hier gab es keinen
  // möglichen Speicherpunkt. Die Tür ist heute ein freier Durchgang.
  if(id==='sturm'&&b.x>=44.5&&b.x<=51.5&&b.z>=31.5&&b.z<=40.5)continue
  const q=alt(id)
  Object.assign(q.p,{x:b.x,y,z:b.z})
  if(id==='hotel'&&y===5){
   q.stage=q.checkpoint=2;q.flags.buch=q.flags.cabinRide=q.flags.hotelLift=true;q.actionAt={buch:0,hotelLift:0}
  }
  const name=id+' / '+(b.ausbau||b.kind)
  assert(stand(q,b.x,y,b.z,.308,1.74,v=>v.mobiliar),name+' war zuvor frei')
  assert(!stand(s,b.x,y,b.z),name+' hat eine feste Form')
  const a=reload(q)
  assert(a?.umgestellt,name+' aus alter Sicherung laden')
  assert(stand(a,a.p.x,y,a.p.z,.308,1.74)&&a.p.y===y,name+' auf gleicher Etage')
  assert(abstand(a.p,q.p)<=2.401)
  assert.deepEqual(reload(a)?.p,a.p,name+' zweites Laden')
  assert.deepEqual(a.flags,q.flags)
  assert.deepEqual(a.w.slots,q.w.slots)
  const neu=newGame(false,id)
  Object.assign(neu.p,q.p)
  if(id==='hotel'&&y===5){
   neu.flags.buch=neu.flags.cabinRide=neu.flags.hotelLift=true;neu.actionAt={buch:0,hotelLift:0};neu.stage=neu.checkpoint=2
  }
  assert(!reload(neu),name+' aktuelle Stände im Möbel sind ungültig')
  stellen++
 }
}
assert(stellen>=24)
{
 const s=alt('hotel'),q=s.enemies[0]
 Object.assign(q,{x:15,y:0,z:15.3})
 const e=reload(s)?.enemies[0]
 assert(e&&stand(s,e.x,0,e.z,.32)&&e.posten==='hotel/Réception')
 assert.deepEqual(e.home,q.home)
 Object.assign(s.p,{x:15,y:0,z:13})
 assert(!reload(s),'Die alte geschlossene Wand darf keine Ausweichsuche auslösen')
}
const wege={
 bahnhof:[[[18,0,49],[18,5,27],[18,0,10],[11,0,7]]],
 hotel:[[[24,5,26],[24,5,30],[42,5,30],[42,5,41],[39,5,41],[39,10,27]],
        [[24,5,26],[21,5,35],[21,5,41],[6,5,41],[6,10,27]],
        [[24,0,12],[37,0,17],[44,0,17],[44,0,29],[41,0,41],[30,0,59],[20,0,38],[24,0,26]],
        [[42,5,31],[42,5,18],[23,5,18],[17,5,21],[17,5,25],[19,5,30]]],
 server:[[[31,0,53],[52,0,33],[52,0,29],[57,0,27],[57,5,9]],
         [[31,0,12],[53,0,14],[62,0,29],[62,0,33],[56,0,44]]],
 zug:[[[1,0,193],[1,0,190],[3,0,175],[3,3.2,165],[2,3.2,100],[3,3.2,33],[3,0,23],[4,0,10],[2,0,4]],
      [[4,0,193],[4,0,190],[1,0,165],[2,0,128],[4,0,108],[1,0,82],[2,0,40],[1,0,27],[4,0,10]]],
 sturm:[[[30,5,12],[44,5,12],[54,5,36],[48,5,36]],
        [[48,5,36],[54,5,36],[59,5,36],[55,5,52],[55,5,64]]],
 villa:[[[21,0,53],[18,0,49],[14,0,38],[16,0,32],[14,0,13],[16,0,7]],
        [[34,0,22],[34,0,26],[43,0,33]],[[48,0,21],[51,0,26],[46,0,36]]]
}
let strecken=0
for(const [id,ketten] of Object.entries(wege)){
 const s=newGame(false,id)
 if(id==='server')s.klappe=1
 for(const kette of ketten)for(const k of [kette,kette.toReversed()]){
  for(let j=1;j<k.length;j++){
   const a=ort(k[j-1]),b=ort(k[j]),route=path(s,a,b,6000,.33)
   const name=id+' / '+k[j-1]+' → '+k[j]
   assert(stand(s,a.x,a.y,a.z)&&stand(s,b.x,b.y,b.z),name+' Start oder Ziel belegt')
   assert(route.length&&abstand(route.at(-1),b)<.76,name+' endet vor dem Ziel')
   strecken++
  }
 }
}
{
 const h=newGame(false,'hotel'),p=ort([14,5,30])
 const kopf=wall(h,ort([18.29,6.06,34.89]),ort([0,0,1]),5)
 assert.equal(kopf.body.kind,'kopfteil','107 hält einen Treffer am Kopfteil auf')
 assert(clear(h,ort([18.29,6.46,34.89]),ort([18.29,6.46,38])),'Freie Sicht darüber')
 assert(stand(h,13,5,27,.34),'Die Munitionskiste im Wäscheraum ist erreichbar')
 assert.equal(ground(p,h),'filz')
 assert(floorGain(h,p)<floorGain(h,ort([20,5,36])))
 assert.equal(ground(ort([18,0,43]),h),'tile')
 const treffer=wall(h,ort([24,1.5,13]),ort([0,-1,0]))
 impact(h,treffer,{id:'rifle'},()=>{})
 assert.equal(h.marks.at(-1).mat,'paper')
 assert.deepEqual(reload(h)?.marks,h.marks)
 assert.equal(ground(ort([20,5,37]),h),'wood')
 const v=newGame(false,'villa')
 assert(!clear(v,ort([9,.45,14]),ort([9,.45,5])),'Die Bank deckt die Füsse')
 assert(clear(v,ort([9,.45,10.292]),ort([9,.45,6])),'Freier Spalt unter dem Flügel')
 assert(!clear(v,ort([9,.95,14]),ort([9,.95,5])),'Der Resonanzboden hält das Geschoss auf')
}
{
 const s=newGame(false,'sturm')
 for(const versatz of [-.52,0,.88])for(const richtung of [1,-1]){
  s.stegVersatz=versatz
  const figur=ort([richtung>0?32:43,5,12])
  for(let j=0;j<440;j++){
   move(s,figur,.025*richtung,0,.33)
   assert.equal(floorAt(figur.x,figur.z,5,s),5,'Durchgehend Boden unter der Streife')
  }
  assert(Math.abs(figur.x-(richtung>0?43:32))<.001)
 }
 // Ein seitlich versetzter Anlauf endet am Kai. Der feste und der
 // bewegliche Belag müssen sich an derselben Stelle berühren.
 s.stegVersatz=.88
 const p=ort([32,5,10.49])
 for(let j=0;j<200;j++)move(s,p,.025,0,.33)
 assert(p.x<=33&&p.y===5)
}
console.log(stellen+' geprüfte Ausweichstellen, '+strecken+' Teilstrecken mit Rückwegen, Beläge, Flügel und beide Stegenden bestanden.')
