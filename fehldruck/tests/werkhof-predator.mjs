// Nur die Gegnerpositionen und die Zeitabstände sind vorgegeben. Abzug,
// Lenkung, Schadenswirkung und Gutschrift laufen über den Werkhof.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,hofEingabe,hofSchritt,starten} from '../werkhof.js'
import {startLuft,fussgegner,prognose} from '../werkhof-luft.js'
import {verzeichnis} from '../werkhof-wellen.js'
import {fahrzeug,fahrdienst} from '../werkhof-fahrzeuge.js'

const klick={pressed:true,fire:true},still=()=>{}
const nah=(x,y)=>assert(Math.abs(x-y)<1e-7,x+' / '+y)
function probe(fps=60){
 const dt=1/fps,s=werkhofStart(newGame(),31),h=s.hof,ereignisse=[]
 const tick=(i={},d=dt)=>hofEingabe(s,i,d,e=>ereignisse.push(e))
 Object.assign(s.p,{x:5.33,y:0,z:4})
 assert(!startLuft(s,'predator'));assert(starten(s))
 hofSchritt(s,dt,still)
 const e=s.enemies[0]
 Object.assign(e,{x:0,y:0,z:-10})
 assert(startLuft(s,'predator'))
 const a=h.luft
 assert.equal(a.schluessel,'person/0');assert.equal(a.ziel,0)
 assert.equal(a.artZiel,'Infanterie');assert.equal(a.frei,1)
 const bisEinschlag=(i={})=>{
  for(let n=0;n<fps*5&&h.ladungen.length;n++)tick(i)
  assert.equal(h.ladungen.length,0);assert(!h.luft?.flug)
 }
 return {s,h,a,e,tick,dt,bisEinschlag,ereignisse}
}
for(const fps of [15,30,60,144]){
 const zeiten=[]
 for(const boost of [false,true]){
  const {s,h,a,e,tick,dt,bisEinschlag,ereignisse}=probe(fps)
  tick(klick)
  const q=a.flug
  assert(!q.losgelassen&&!q.boost);assert.equal(q.speed,21)
  tick(klick);assert(!q.boost)
  tick();assert(q.losgelassen)
  if(boost){
   tick(klick);assert(q.boost);nah(q.speed,37.8)
   tick();tick(klick);nah(q.speed,37.8)
  }
  bisEinschlag({fire:true});zeiten.push(h.zeit)
  assert.equal(h.quittung.text,'Treffer');assert.equal(e.hp,0)
  assert.equal(a.vorrat,2);assert.equal(a.grund,'Lädt')
  assert.equal(ereignisse.filter(e=>e.type==='shot').length,1)
  assert.equal(ereignisse.filter(e=>e.type==='boom'&&e.id==='rocket').length,1)
  hofSchritt(s,dt,still);hofSchritt(s,dt,still)
  assert.equal(h.verdient,50);assert.equal(s.stats.kills,1)
  nah(a.schuss,6+dt)
  tick(klick,a.schuss-h.zeit);assert.equal(a.vorrat,2)
  tick();tick(klick);assert.equal(a.vorrat,1)
  assert.equal(a.flug.speed,21);assert(!a.flug.boost)
  const vor=prognose(s)
  tick({dx:.08,dy:-.09});tick(klick)
  const nach=prognose(s)
  assert(nach.x>vor.x+1&&nach.z>vor.z+1)
  bisEinschlag();tick({},a.schuss-h.zeit);tick(klick)
  bisEinschlag();assert.equal(a.grund,'Keine Ladung')
  tick(klick,7);assert.equal(a.vorrat,0);assert(!a.flug)
  tick({},30-h.zeit);assert(!h.luft);nah(h.bereit.predator,60)
 }
 assert(zeiten[1]<zeiten[0]*.65)
 console.log(fps+' Hz · normal / Boost in s',zeiten.map(n=>+n.toFixed(3)))
}
{
 const {s,h,a,e,tick,bisEinschlag}=probe()
 for(const [typ,daten] of Object.entries(verzeichnis)){
  Object.assign(e,{typ,posten:'Hof/'+typ})
  assert.equal(fussgegner(s,e),!daten[6],typ)
 }
 Object.assign(e,{typ:'watch',posten:'Hof/watch'})
 for(const feld of ['friendly','civilian','protected','board','ko','escaped','resigned']){
  e[feld]=true;assert(!fussgegner(s,e));delete e[feld]
 }
 e.faction='ally';tick(klick);assert.equal(a.grund,'Person geschützt')
 assert.equal(a.vorrat,3);delete e.faction
 s.clouds.push({x:0,y:0,z:-10,until:4,rauch:true})
 tick();assert.equal(a.schluessel,null);assert.equal(a.frei,1)
 s.clouds.length=0;tick();assert.equal(a.schluessel,'person/0')
 h.stoerung=h.zeit+.5;tick();assert.equal(a.ziel,null);assert.equal(a.frei,1)
 tick({},.5);assert.equal(a.ziel,0)
 tick(klick);e.x=15
 bisEinschlag();assert(e.hp>0);assert.equal(h.quittung.text,'Einschlag')
 assert.equal(a.ziel,null)
}
{
 const {e,h,tick,bisEinschlag,ereignisse}=probe()
 tick(klick);e.protected=true
 bisEinschlag();assert(e.hp>0)
 assert.equal(h.quittung.text,'Person geschützt')
 assert(!ereignisse.some(e=>e.type==='boom'))
}
{
 const {s,h,a,e,tick,dt,bisEinschlag}=probe()
 e.z=-29
 const v=fahrzeug('car',44)
 h.wagen.push(v);Object.assign(v,{x:0,z:-10})
 fahrdienst(s,v,.001,still,still,still)
 tick();assert.equal(a.schluessel,'fahrzeug/'+v.id)
 tick(klick);tick();tick(klick)
 tick({cancel:true});assert(!h.luft);assert.equal(h.ladungen.length,1)
 bisEinschlag();assert.equal(v.hp,0)
 hofSchritt(s,dt,still);hofSchritt(s,dt,still)
 assert.equal(h.verdient,350);assert.equal(s.stats.kills,1)
}
{
 const {a,e,tick,ereignisse}=probe()
 // Die Figur kreuzt zwischen zwei Bildern den Strahl, an beiden
 // Endpositionen hätte der Schuss erst den Boden getroffen.
 e.x=-1;e.z=-9.8
 tick(klick);tick();tick(klick)
 const q=a.flug
 tick({},(q.pos.y-1.95)/(-q.v.y*q.speed))
 e.x=1;tick({},.06)
 assert.equal(e.hp,0);assert(!a.flug)
 assert(ereignisse.find(e=>e.type==='boom').pos.y>.5)
}
{
 const {a,e,tick,h,ereignisse}=probe()
 a.z=e.z=4;tick();assert.equal(a.ziel,null);assert.equal(a.frei,1)
 tick(klick);tick();tick(klick,2)
 assert(!a.flug);assert(e.hp>0);assert.equal(h.hp,1000)
 assert(ereignisse.find(e=>e.type==='boom').pos.y>4)
}
console.log('OK · Werkhof West · Erkennung, freie Einschläge, Steuerung, Boost, Deckung, Credits und Einsatzzeit')
