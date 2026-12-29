// 8.2 · Zusammenhängende Wege vom Hof bis auf die Wehrplattform und
// im Untergrund. Echte Bodenabfrage, Körperbewegung und Schussstrahlen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,starten,hofSchritt} from '../werkhof.js'
import {luftSchritt} from '../werkhof-luft.js'
import {aimHit} from '../combat.js'
import {werkhof,hqHoehe,hqEtagen,hqAufstieg,hofBoden,plaetze,punkt} from '../werkhof-plan.js'
import {podium86} from '../werkhof-hqbau84.js'
import {unterquerung} from '../werkhof-haus82.js'
import {station} from '../werkhof-handel.js'
import {clear,dist,move,stand,wall} from '../space.js'

const s=werkhofStart(newGame(),82)
function strecke(folge){
 for(const weg of [folge,folge.slice().reverse()]){
  const p=punkt(weg[0])
  for(const q of weg.slice(1).map(punkt)){
   const n=Math.ceil(dist(p,q)*10),dx=(q.x-p.x)/n,dz=(q.z-p.z)/n
   for(let j=0;j<n;j++)move(s,p,dx,dz,.46)
   assert(dist(p,q)<.001&&Math.abs(p.y-q.y)<.001,JSON.stringify({p,q}))
  }
 }
}
assert.equal(s.p.y,hqHoehe)
assert(stand(s,s.p.x,s.p.y,s.p.z,.46))
assert.equal(station(s)?.key,'schrank')
for(const b of werkhof.solids){
 // Nur die vier ausfahrbaren HQ-Decks dürfen über die Dachkante ragen.
 if(b.art==='podium86'){
  const p=podium86[b.deck86]
  assert(b.hq84&&b.abAusbau===20000&&p&&Math.abs(p.x-b.x)+b.w/2<=1.701&&Math.abs(p.z-b.z)+b.d/2<=1.701)
 }else if(b.y+b.h/2>hqHoehe+.0001)assert(Math.abs(b.x)<13&&Math.abs(b.z-7)<11,JSON.stringify(b))
}
for(const p of plaetze)assert(stand(s,p.x,p.y,p.z,.46),JSON.stringify(p))
for(const [x,z,key] of [[-4.98,4,'schrank'],[5.33,4,'pult'],[0,6.5,'reparatur']]){
 for(const y of hqEtagen){
  Object.assign(s.p,{x,y,z})
  assert.equal(station(s)?.key,y===hqHoehe?key:undefined)
 }
}
// Zwei Treppenhäuser, Podestwechsel, Durchquerung der Brückenebene.
for(const a of [-1,1]){
 const treppe=hqAufstieg(a)
 strecke([[11*a,7],[6*a,7],[6*a,7+a*4.7],...treppe,[0,7-a*4.7,hqHoehe]])
 strecke([[0,-1],[0,7+a*4.7],...treppe])
 strecke([[6*a,7,4.26],[6*a,7-a*4.7,4.26],...treppe.slice(1)])
 for(const y of hqEtagen)assert(Math.abs(hofBoden(0,5,y)-y)<.001)
 for(const y of hqEtagen.slice(1)){
  const p={x:0,y:y+1,z:5}
  assert(!clear(s,p,{...p,y:y-2}))
 }
}
// Freier Wehrgang hinter allen drei Stationen. Die Geländer verhindern
// Abstürze und lassen den Blick über die vier Kanten und Ecken zu.
strecke([[-9,-.2],[9,-.2],[9,14.2],[-9,14.2],[-9,-.2]].map(([x,z])=>[x,z,hqHoehe]))
for(const dx of [-1,0,1])for(const dz of [-1,0,1]){
 if(!dx&&!dz)continue
 const p={x:12.38*dx,z:7+10.38*dz,y:hqHoehe}
 const d=dx?27:35
 const q=dz?{x:dx*d,z:7+dz*d,y:1.6}:dx<0?{x:-25,z:7,y:7.9}:{x:28,z:7,y:9.7}
 assert(clear(s,{...p,y:p.y+1.64},q),JSON.stringify({p,q}))
 move(s,p,dx*2,dz*2,.32,true)
 assert(Math.abs(p.x)<13&&Math.abs(p.z-7)<11,JSON.stringify(p))
}
// Zwei voneinander getrennte Wege durch die Wagen und über ihre Dächer.
for(const x of [-76,-97])strecke([[x-3,-72],[x,-72],[x+3,-72]])
strecke([[-97,-60],[-97,-72,3.68],[-76,-72,3.68],[-76,-84]])
strecke([[85,36],[94,36],[106,36]])
strecke([[94,31],[94,36]])
// Unterführung und Fahrbahn lassen sich an genau derselben Stelle
// unabhängig queren. Kein unsichtbarer Boden mitten im Treppenschacht.
strecke(unterquerung)
strecke([[59,-16],[72,-16]])
assert(clear(s,punkt([67,-33,-1.61]),punkt([67,1,-1.61])))
assert(!clear(s,punkt([67,-16,-1.61]),punkt([67,-16,1.6])))
assert(clear(s,punkt([67,-38,1.61]),punkt([67,-38,-1])))
for(const [z,y] of [[-16,0],[-38,-1.6],[6,-1.6]]){
 const hit=wall(s,{x:67,y:1.61,z},{x:0,y:-1,z:0},6)
 assert(Math.abs(hit.d-(1.61-y))<.18,JSON.stringify(hit))
}
// Die Haubitze darf durch die offene Treppe schiessen. Der geschlossene
// Teil trägt dagegen den Einschlag und schützt den Trupp im Untergrund.
for(const z of [-16,-37.8,-38]){
 const g=werkhofStart(newGame(),82),ereignisse=[],emit=e=>ereignisse.push(e)
 starten(g);hofSchritt(g,.02,emit)
 const e=g.enemies[0],offen=z<-34
 Object.assign(e,{x:67,y:-3.2,z:offen?-33:z})
 const hp=e.hp
 assert.equal(aimHit(g,{x:67,y:-1.96,z:-10},{x:0,y:0,z:-1},36).victim,e)
 const q={id:'rocket',waffe:'schwer',kraft:1050,radius:25,pos:{x:67,y:84,z},v:{x:0,y:-1,z:0},speed:390,rest:150,ab:0}
 g.hof.ladungen.push(q)
 for(let j=0;j<120&&g.hof.ladungen.length;j++){
  g.hof.zeit+=1/120;luftSchritt(g,{},1/120,emit)
 }
 const hit=ereignisse.filter(a=>a.type==='boom'&&a.kaliber==='schwer')
 assert.equal(hit.length,1)
 assert(Math.abs(hit[0].pos.y-(offen?-1.6:0))<.18)
 assert.equal(e.hp,offen?0:hp)
}
console.log('Werkhof 8.2 · Treppenhäuser, Podeste, Wehrgang, Rundumsicht, Schaltwarte, Doppelwagen und Unterführung')
