// Die Bedienung mit F geht über die reguläre Simulation. Fernbefehle
// prüfen dieselben Sperren, die beim Schliessen im Weg stehen können.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {werkhofStart} from '../werkhof.js'
import {werkhof,hqHoehe} from '../werkhof-plan.js'
import {hoch85,sperren84,flugort85} from '../werkhof-hqbau84.js'
import {station} from '../werkhof-handel.js'
import {bedarfAngebote,bedarfKaufen} from '../werkhof-bedarf.js'
import {buche} from '../werkhof-kasse.js'
import {hqSchritt84,hqRettung84,hqBedienen84,leitstelle85,reparatur85,gueltigHQ84} from '../werkhof-zitadelle84.js'
import {etagenlage,kurzbericht} from '../werkhof-lage83.js'
import {blick84,wechsel84} from '../werkhof-monitor83.js'
import {netzSchritt} from '../werkhof-module83.js'
import {plan} from '../werkhof-wellen.js'
import {stand,wall,move,obstacle} from '../space.js'
import {floorAt} from '../layout.js'
import {impact} from '../environment.js'
import {sichern,auspacken} from '../werkhof-stand.js'

const neu=(hp=15000)=>{
 const s=werkhofStart(newGame(),222)
 const h=s.hof
 h.hp=h.maxHp=hp;h.phase='pause';h.bis=260
 h.fertig=40;h.welle=41;h.plan=plan(h.seed,41)
 return s
}
const ereignisse=[],emit=e=>ereignisse.push(e)
const exakt=(a,b)=>assert(Math.abs(a-b)<.0001,a+' ≠ '+b)
const hin=(s,x,y,z)=>{
 assert(stand(s,x,y,z),'Zugang gesperrt '+[x,y,z])
 exakt(floorAt(x,z,y,s),y)
 Object.assign(s.p,{x,y,z,ground:true})
}
{
 const s=neu(7500),h=s.hof
 hin(s,-6.41,0,10.45)
 assert.equal(station(s),null)
 assert(!leitstelle85(s,'zu').ok)
 hin(s,-5.18,hqHoehe,2.32)
 assert.equal(station(s)?.key,'schrank')
 assert(buche(h,50000,'Bonus','aufgabe'))
 h.shop='schrank'
 for(const [ab,hp,preis,posten] of [[30,10000,18000,30],[40,15000,25000,36]]){
  h.fertig=ab-1
  const stufe=bedarfAngebote(s,'ausbau').liste[0]
  assert.equal(stufe.preis,preis)
  assert.match(stufe.wert,new RegExp(posten+' Posten'))
  assert.match(stufe.sperre,new RegExp('Welle '+ab))
  assert(!bedarfKaufen(s,'ausbau','stufe'))
  h.fertig=ab
  assert(bedarfKaufen(s,'ausbau','stufe'))
  h.zeit++
  assert.equal(h.maxHp,hp);assert.equal(h.hp,hp)
 }
 assert.equal(h.geld,8000)
 assert(!bedarfKaufen(s,'ausbau','stufe'))
 h.shop=null
 // Zweite Werkbank: tatsächlicher Kauf, Countdown- und Entfernungsprüfung.
 hin(s,-6.41,0,10.45)
 assert.equal(focus(s)?.key,'schrank')
 step(s,{use:true},1/30,emit)
 assert.equal(h.shop,'schrank')
 const rest=h.bis-h.zeit
 step(s,{},1/30,emit);exakt(h.bis-h.zeit,rest)
 s.p.hp=66
 assert(bedarfKaufen(s,'medizin','verband'))
 assert.equal(s.p.hp,86)
 hin(s,0,0,7)
 step(s,{},1/30,emit)
 assert(!h.shop)
}
{
 const s=neu()
 for(const t of hoch85){
  const u=t.unten,o=t.oben
  hin(s,u.x,u.y,u.z)
  for(const ziel of [o,u]){
   assert.equal(focus(s)?.key,'hq84-aussicht',t.name)
   step(s,{use:true},1/30,emit)
   assert.equal(s.hof.fahrt84?.art,'aussicht')
   for(let i=0;i<150&&s.hof.fahrt84;i++)step(s,{},1/30,emit)
   step(s,{},1/30,emit)
   for(const k of ['x','y','z'])exakt(s.p[k],ziel[k])
   assert(s.p.ground)
  }
  exakt(floorAt(o.x,o.z,o.y,neu(10000)),hqHoehe)
 }
 const l=etagenlage([{x:0,z:7,y:-3.2},{x:0,z:12,y:15.46},...hoch85.map(t=>t.oben),{x:19,z:7,y:-3.2}])
 assert.deepEqual([l.keller,l.drohnen,l.turm,l.wehr,l.alarm],[1,1,4,1,3])
 assert.match(kurzbericht(s.hof,l),/Drohnendeck/)
 assert.match(kurzbericht(s.hof,l),/Keller/)
}
{
 const s=neu(10000),h=s.hof
 for(const [x,y,z] of [[6.34,0,3.65],[-.42,8.26,7],[-2.57,15.46,12]]){
  hin(s,x,y,z)
  assert.equal(focus(s)?.key,'hq84-leitstelle')
  hqBedienen84(s,{use:true},emit)
  assert.equal(ereignisse.at(-1).type,'hofLeitstelle')
 }
 // Vom Aufzug in den Schutzraum, durch die nördliche Tür zur Quergasse.
 hin(s,-2.7,-3.2,14.75)
 move(s,s.p,0,-1.45);move(s,s.p,-3,0)
 exakt(s.p.x,-5.7)
 assert.equal(focus(s)?.key,'hq84-hilfe')
 s.p.hp=40;s.p.armor=5
 hqBedienen84(s,{use:true},emit)
 assert.equal(s.p.hp,90);assert.equal(s.p.armor,20)
 move(s,s.p,0,-4.5);move(s,s.p,1.63,0);move(s,s.p,0,-1.8);exakt(s.p.z,7)
 hin(s,-6.25,4.26,3.47)
 assert.equal(focus(s)?.key,'hq84-hilfe')
 hqBedienen84(s,{use:true},emit)
 assert.equal(s.p.hp,90)
 hin(s,-2.7,-3.2,2)
 move(s,s.p,-5.3,0);exakt(s.p.x,-8)
 assert.equal(s.p.y,-3.2)
 h.welle++;h.fertig++;h.plan=plan(h.seed,h.welle)
 hin(s,-6.25,4.26,3.47)
 hqBedienen84(s,{use:true},emit)
 assert.equal(s.p.hp,100);assert.equal(s.p.armor,30)
}
{
 const s=neu(),h=s.hof
 hin(s,0,0,1)
 assert(leitstelle85(s,'zu',emit).ok)
 assert.equal(h.quartier84.tore.nord,undefined)
 assert.equal(Object.keys(h.quartier84.tore).length,sperren84.length-1)
 hin(s,0,0,3)
 assert(leitstelle85(s,'nord',emit).ok)
 assert(!stand(s,0,0,1))
 h.quartier84.tore.nord=84
 h.quartier84.tore.ost=-1
 assert(leitstelle85(s,'auf',emit).ok)
 assert.equal(h.quartier84.rest.nord,84)
 h.hp-=15
 s.damage['hof-relais-ersatz']={level:1,at:s.t}
 assert.equal(reparatur85(s),120+60+30+45)
 h.phase='welle'
 assert(!leitstelle85(s,'reparatur').ok)
 h.phase='pause'
 assert(buche(h,-765,'Test','abwehr'))
 assert(!leitstelle85(s,'reparatur').ok)
 assert.equal(h.geld,235)
 assert.equal(h.quartier84.tore.ost,-1)
 assert(buche(h,20,'Bonus','aufgabe'))
 const erfolg=leitstelle85(s,'reparatur',emit)
 assert(erfolg.ok);assert.equal(erfolg.preis,255)
 assert.equal(h.geld,0);assert.equal(h.hp,h.maxHp)
 assert.equal(reparatur85(s),0)
 assert(leitstelle85(s,'zu',emit).ok)
 assert.equal(h.quartier84.tore.nord,168)
 assert.equal(h.quartier84.tore.ost,168)
 assert(gueltigHQ84(h))
}
{
 const s=neu(),h=s.hof
 h.welle=45;h.fertig=44;h.plan=plan(h.seed,45)
 h.phase='welle'
 const takt=()=>{hqSchritt84(s,.02,emit);netzSchritt(s,.02,emit)}
 takt();assert(h.dunkel83)
 hin(s,4.98,-3.2,3)
 assert.equal(focus(s)?.key,'hq84-diesel')
 hqBedienen84(s,{use:true},emit)
 takt()
 assert(h.notbetrieb85&&!h.dunkel83)
 assert(leitstelle85(s,'netz',emit).ok)
 takt();assert(h.dunkel83)
 for(const id of ['netz','ersatz']){
  const b=werkhof.bruch.find(b=>b.anlage84===id)
  assert.equal(!!obstacle(neu(7500),b),id==='netz')
  const x=Math.sign(b.x),hit=wall(s,{x:b.x-x,y:b.y,z:b.z},{x,y:0,z:0},1.5)
  assert.equal(hit.body?.damageId,b.damageId)
  impact(s,hit,{id:'rocket',damage:1000},emit);takt()
  assert.equal(h.dunkel83,id==='ersatz')
 }
 assert(h.generatorDefekt85)
 assert(!leitstelle85(s,'netz',emit).ok)
 h.phase='pause'
 assert(leitstelle85(s,'reparatur',emit).ok)
 assert(leitstelle85(s,'netz',emit).ok)
 h.nacht85=true;h.dachblick84=7
 let json
 globalThis.localStorage={setItem(k,v){json=v},getItem(){return null}}
 assert.equal(sichern(s),'gespeichert')
 const geladen=auspacken(json)
 assert(geladen.hof.notbetrieb85&&geladen.hof.nacht85)
 assert.equal(geladen.hof.dachblick84,7)
 for(const [k,v] of [['generator85',2],['hilfe85',-1],['hilfe85',46]]){
  const q=JSON.parse(json)
  q.hof.quartier84[k]=v
  assert.equal(auspacken(JSON.stringify(q)),null)
 }
}
{
 const s=neu(),h=s.hof
 h.phase='welle'
 h.wracks=[{x:0,y:0,z:6,ab:0},{x:31,y:0,z:7,ab:0}]
 h.gluht83={bis:s.t+4}
 h.hp-=100
 hqSchritt84(s,.1,emit)
 assert.equal(h.wracks[0].ab,-9)
 assert.equal(h.wracks[1].ab,0)
 assert(!h.gluht83)
 assert(!leitstelle85(s,'drohne',emit).ok)
 h.marke83={x:'1',z:0,y:0}
 assert(!leitstelle85(s,'drohne',emit).ok)
 h.marke83={x:0,z:-11,y:0}
 assert(leitstelle85(s,'drohne',emit).ok)
 assert(!leitstelle85(s,'drohne',emit).ok)
 const e={hp:180,x:0,z:-11,y:0,eye:1.61,typ:'drohne',salven83:{}}
 s.enemies.push(e)
 for(let i=0;i<85;i++){
  s.t+=.1;h.zeit+=.1;hqSchritt84(s,.1,emit)
 }
 assert.equal(h.hp,h.maxHp-80)
 assert(e.markiert83>h.zeit)
 assert.match(h.luftalarm85,/Angriffsdrohne/)
 assert.equal(ereignisse.filter(e=>e.name==='hofLeitwarn85').length,1)
 h.hp=0;hqRettung84(s,emit)
 assert.equal(h.hp,1800);assert(h.quartier84.reserve)
 h.hp=0;hqRettung84(s,emit);assert.equal(h.hp,0)
}
{
 const s=neu(),h=s.hof
 h.phase='welle'
 s.enemies.push({x:0,z:-11,y:0,hp:100,eye:1.5})
 hqSchritt84(s,.04,emit)
 const park=flugort85(h)
 h.zeit=1.74
 const vor=flugort85(h)
 assert.notDeepEqual(vor,park)
 h.marke83={x:-70,z:-42,y:0}
 assert(leitstelle85(s,'drohne',emit).ok)
 assert.deepEqual(flugort85(h),vor)
 h.zeit+=7.1
 hqSchritt84(s,.04,emit)
 assert.deepEqual(flugort85(h),park)
}
{
 const h=neu().hof
 h.reviere84=15
 for(let i=1;i<=8;i++){
  wechsel84(h)
  assert.equal(h.dachblick84,i);assert(blick84[i])
 }
 wechsel84(h);assert.equal(h.dachblick84,0)
 h.reviere84=4;h.dachblick84=4;wechsel84(h)
 assert.equal(h.dachblick84,7)
 wechsel84(h);assert.equal(h.dachblick84,0)
}
for(const name of ['hofLeitwarn85','hofBrandwache85','hofDiesel85','hofLeitstelle85','hofSani85','hofService85','hofTurmleiter85','hofFlug85'])
 assert(ereignisse.some(e=>e.type==='sound'&&e.name===name),name)
console.log('HQ 8.5 · Welle 30/40, fünf Aufgänge, EG-Werkbank, Sanität, Fernsteuerung, W45, Löschung, Drohne, Kameras und Pausenstand bestanden')
