// Fahren und Schalten in der echten Mission, danach derselbe Zustand
// über die Pausenspeicherung. Geometrie und Zielwahl aller Dachstufen.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {werkhofStart,starten,hofSchritt} from '../werkhof.js'
import {deckungNeu} from '../werkhof-basis82.js'
import {werkhof} from '../werkhof-plan.js'
import {flugort85,dach87,etagen87,express87,flugdeck87,schotten87,turmorte87} from '../werkhof-hqbau84.js'
import {schalte87,kreisAn87,geschuetz87} from '../werkhof-festung87.js'
import {leitstelle85,hqSchritt84,hqRettung84,gueltigHQ84} from '../werkhof-zitadelle84.js'
import {strom86} from '../werkhof-posten86.js'
import {stand,obstacle,clear} from '../space.js'
import {floorAt} from '../layout.js'
import {plan} from '../werkhof-wellen.js'
import {sichern,auspacken} from '../werkhof-stand.js'
import {werkhofKlang} from '../audio/werkhof83.js'
const ton=[],emit=e=>{if(e.type==='sound')ton.push(e.name)}
const exakt=(a,b)=>assert(Math.abs(a-b)<.0001,a+' ≠ '+b)
function neu(hp=75000){
 const s=werkhofStart(newGame(),71),h=s.hof
 Object.assign(h,{hp,maxHp:hp,phase:'pause',bis:295,fertig:125,welle:126,plan:plan(h.seed,126)})
 return s
}
function ort(s,{x,y,z}){
 assert(stand(s,x,y,z),'Blockierter Zugang '+[x,y,z])
 exakt(floorAt(x,z,y,s),y)
 Object.assign(s.p,{x,y,z,ground:true})
}
for(const hp of [30000,40000,55000,75000,100000,135000,180000]){
 const s=neu(hp),h=s.hof
 const deck=etagen87.filter(q=>q.y<=dach87(h))
 if(hp===30000){
  ort(s,{...express87,y:12.26});assert.notEqual(focus(s)?.key,'hq84-express')
  assert(!schalte87(s,'turm',1,'nah',emit))
  for(const b of werkhof.solids.filter(b=>b.fest87))assert(!obstacle(s,b))
  continue
 }
 for(const richtung of [1,-1]){
  const fahrt=richtung===1?deck:[...deck].reverse()
  for(const [i,q] of fahrt.slice(1).entries()){
   ort(s,{...express87,z:express87.z-.32*richtung,y:fahrt[i].y})
   assert.equal(focus(s)?.key,'hq84-express',fahrt[i].name)
   step(s,{use:true},1/30,emit)
   assert.equal(h.fahrt84?.art,'express',fahrt[i].name)
   for(let k=0;k<80&&h.fahrt84;k++)step(s,{},1/30,emit)
   assert(!h.fahrt84)
   step(s,{},1/30,emit);assert(s.p.ground)
   exakt(s.p.y,q.y);exakt(s.p.x,express87.x);exakt(s.p.z,express87.z)
  }
 }
 if(hp>=55000)ort(s,flugdeck87)
 for(const t of turmorte87(h))ort(s,t)
 for(const z of [2.56,7,10.12])ort(s,{x:0,y:20.26,z})
 // Unter der Scharte ist die Wand gepanzert, auf Augenhöhe frei.
 for(const y of [21,21.86]){
  const frei=clear(s,{x:-6,y,z:7},{x:-9,y,z:7})
  assert.equal(frei,y===21.86)
 }
 assert(schalte87(s,'turm',0,'aus',emit));assert(schalte87(s,'turm',1,'spezial',emit))
 assert(!schalte87(s,'turm',4,'stark',emit));assert(!schalte87(s,'turm',2,'fehler',emit))
 assert.equal(!!schalte87(s,'strom',0,null,emit),hp>=55000)
 for(const t of schotten87){
  const b=werkhof.solids.find(a=>a.tor84===t.id)
  assert(!obstacle(s,b))
  assert.equal(leitstelle85(s,t.id,emit).ok,hp>=55000)
  assert.equal(!!obstacle(s,b),hp>=55000)
 }
 assert(gueltigHQ84(h))
 h.welle=1;h.fertig=0;h.plan=plan(h.seed,1)
 assert(starten(s));hofSchritt(s,.01,emit)
 assert.equal(h.batterie87.length,4)
 for(const b of h.batterie87){
  assert.equal(b.art,geschuetz87(h))
  const vorher=b.rest
  Object.assign(s.enemies[0],{x:b.x,z:b.z<1?-39:45,y:9,hp:50000,vest:0})
  h.zeit+=2;hqSchritt84(s,2,emit)
  assert.equal(b.rest<vorher,b.id!==0,hp+' · Geschütz '+b.id)
 }
 if(hp>=55000){
  const n=deck.length-1
  assert(schalte87(s,'strom',n,null,emit))
  assert(!kreisAn87(h,n));assert(!strom86(h,h.batterie87[2]))
  assert(strom86(h,{revier85:0,y:0}))
  assert(schalte87(s,'strom',n,null,emit))
  assert(strom86(h,h.batterie87[2]))
 }
}
{
 const s=neu(),h=s.hof
 h.phase='welle';h.hp=14500
 hqRettung84(s,emit)
 assert(h.eingreif87&&h.letzteWehr87>h.zeit)
 h.eingreif87=false
 h.hp=0;hqRettung84(s,emit)
 assert.equal(h.hp,1800);assert(h.quartier84.reserve);assert(!h.eingreif87)
 h.hp=0;hqRettung84(s,emit)
 assert.equal(h.hp,9500);assert(h.quartier84.kern87)
 h.hp=0;hqRettung84(s,emit);assert.equal(h.hp,0)
 h.phase='pause';h.hp=9500
 assert(schalte87(s,'strom',8,null,emit))
 assert(schalte87(s,'turm',2,'luft',emit))
 assert(leitstelle85(s,'bn',emit).ok)
 let json
 globalThis.localStorage={setItem(k,v){json=v},getItem(){return null}}
 assert.equal(sichern(s),'gespeichert')
 assert.deepEqual(auspacken(json)?.hof.quartier84,h.quartier84)
 for(const [k,v] of [['tore',{bn:941}],['strom87',512],['turm87',['nah']],['kern87','ja']]){
  const alt=JSON.parse(json);alt.hof.quartier84[k]=v
  assert.equal(auspacken(JSON.stringify(alt)),null,k)
 }
}
{
 const s=neu(),h=s.hof
 h.phase='welle';h.hp=73000;h.zeit=4
 const mauer={art:'mauer',x:6,y:0,z:-6,rest:25},mg={art:'m2paar',x:-5,y:0,z:-6,rest:0}
 h.versorgung.bauten=[mauer,mg];deckungNeu(h)
 h.wracks=[{x:4,y:20.26,z:6,ab:3}]
 hqSchritt84(s,4,emit)
 assert(h.hp>73000);assert(mauer.rest>25);assert(mg.rest>0);assert(h.wasser85?.p.y===20.26)
 h.drohne84={ab:h.zeit,ziel:{x:50,y:19,z:17}}
 const start=flugort85(h)
 h.zeit+=.48
 const oben=flugort85(h)
 assert(oben.y>start.y&&oben.z===start.z&&oben.x===start.x)
 h.zeit+=1
 assert(flugort85(h).y>dach87(h))
}
for(const id of ['Flicken','Vorrat','Wasser','Express','Richten','Panzertor','Tiefenkern','Stand','Schalter']){
 assert(ton.includes('hof'+id+'87'),id)
 assert(werkhofKlang['hof'+id+'87']?.length,id)
}
console.log('HQ 8.7c · zwölf Liftstationen, Mannschaftsquartier, Bunker, Scharten, Luftdeck, Geschützsteuerung, Tiefenkern und Speicherprobe bestanden')
