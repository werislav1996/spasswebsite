import assert from 'node:assert/strict'
import {bau,still,dt} from './werkhof-abwehr-hilfen.mjs'
import {bauen,preisService} from '../werkhof-basis82.js'
import {bauEingabe83,fern86} from '../werkhof-ego83.js'
import {sockel} from '../werkhof-dach.js'
import {geschuetz86,vorrat86} from '../werkhof-posten86.js'
import {schussfeld,bauGeschuetz} from '../werkhof-schussfeld91.js'
import {relaisInfo} from '../werkhof-hud80.js'
import {bezirke84} from '../werkhof-felder85.js'
import {lokal86,nachladen91,nachschub85} from '../werkhof-logistik85.js'
import {hofSchritt,starten} from '../werkhof.js'
import {sichern,fortsetzen} from '../werkhof-stand.js'

{
 const s=bau(),h=s.hof
 for(const art of [...geschuetz86,'nest','bunker']){
  const teil={...sockel[1],art}
  assert.equal(bauGeschuetz({teil,art}),teil)
  assert(Number.isFinite(schussfeld(s,teil).p.y),art)
 }
 assert(!bauGeschuetz({teil:{art:'mauer'}}))
 const b={art:'tacker',...sockel[1]}
 const geld=h.geld
 assert(schussfeld(s,b).frei(2,-24))
 assert(!schussfeld(s,b).frei(2,16),'Das Dach selbst verdeckt die Gegenseite')
 assert(!schussfeld(s,b).frei(2,-79))
 h.technik={tacker:[0,0,1,0]}
 assert(schussfeld(s,b).frei(2,-79))
 const wand={left:1,right:3,low:0,high:20,back:-12,front:-11}
 h.deckung83=[wand]
 assert(!schussfeld(s,b).frei(2,-24))
 h.deckung83=[]
 const nest={x:0,y:0,z:-5,art:'nest',grundwinkel:0}
 assert(schussfeld(s,nest).frei(0,-10))
 assert(!schussfeld(s,{...nest,grundwinkel:Math.PI}).frei(0,-10))
 assert(!schussfeld(s,{...nest,art:'kanone'}).frei(0,-10))
 assert.equal(h.geld,geld)
 assert.equal(h.versorgung.bauten.length,0)
 console.log('Schussfeld · Deckung, Dachkante, Sektor, Mindestabstand und Reichweite OK')
}
{
 const s=bau(),h=s.hof
 for(const i of [1,3,2,8,11])assert(bauen(s,'tacker',sockel[i]))
 const [n,sw,no,w,o]=h.versorgung.bauten
 no.rest=0;o.ausBis83=h.zeit+15
 const {yaw,pitch}=s.p
 s.mode='play';assert(starten(s));assert(fern86(s,n))
 const wechsel=dachWechsel=>bauEingabe83(s,{dachWechsel},dt,still)
 wechsel(1);assert.equal(h.mg83,sw)
 wechsel(1);assert.equal(h.mg83,w)
 wechsel(1);assert.equal(h.mg83,n)
 wechsel(-1);assert.equal(h.mg83,w)
 n.rest=sw.rest=0
 wechsel(1);assert.equal(h.mg83,w)
 bauEingabe83(s,{use:true},dt,still)
 assert(!h.mg83)
 assert.deepEqual([s.p.yaw,s.p.pitch],[yaw,pitch])
 console.log('Wechsel · Umlauf, Leerstand, Störung und Rückkehr OK')
}
{
 const s=bau(),h=s.hof,r=bezirke84[1],info=()=>relaisInfo(h,r)
 assert.equal(info().art,'frei')
 h.besetzt86=2;assert.equal(info().art,'feind')
 h.besetzt86=0;h.reviere84=2;h.phase='welle'
 assert.equal(info().wert,100)
 h.vorwarn85=[0,h.zeit+22];assert.equal(info().art,'anmarsch')
 h.druck84=[0,30];h.tempo86=[0,1.5]
 assert.equal(info().art,'alarm');assert.equal(info().wert,34);assert.match(info().text,/10 s/)
 h.phase='pause';assert.equal(info().wert,100)
 console.log('Außenposten · Besitz, Anmarsch, Kontrolle und Verlustzeit OK')
}
{
 const s=bau(),h=s.hof,v=h.versorgung
 assert(bauen(s,'tacker',sockel[1]))
 const b=v.bauten[0],tor=Object.values(v.posten)[0]
 b.rest=1
 const geld=h.geld,vor=h.konto.ausgaben
 h.autoLaden91=true
 lokal86(h)[4].voll=false
 s.mode='play';assert(starten(s));assert(fern86(s,b))
 bauEingabe83(s,{pressed:true},dt,still)
 hofSchritt(s,dt,still)
 assert.equal(h.mg83,b)
 assert.equal(b.rest,vorrat86(b));assert(b.zeit>1)
 assert.equal(geld-h.geld,preisService({...b,rest:0}))
 tor.geschütz=true;tor.schuss=0
 h.lauf=h.plan.menge;h.nach=[]
 for(const e of s.enemies)e.hp=0
 hofSchritt(s,dt,still)
 assert.equal(h.phase,'pause')
 assert.equal(tor.schuss,60)
 assert.equal(h.abschluss.service86,h.konto.ausgaben-vor)
 assert.equal(sichern(s),'gespeichert')
 assert.equal(fortsetzen().hof.autoLaden91,true)
 console.log('Automatik · Handbetrieb, Tor, Wellenabrechnung und Pausenstand OK')
}
{
 const s=bau(),h=s.hof
 const turm={art:'wache',rest:0,zeit:0,revier85:0},mauer={art:'mauer',rest:0,zeit:0}
 h.versorgung.bauten.push(turm,mauer)
 h.phase='welle'
 const laden=()=>{h.zeit+=.3;nachladen91(h,still)}
 h.reviere84=1;laden();assert.equal(turm.rest,0)
 h.autoLaden91=true;h.reviere84=0;laden();assert.equal(turm.rest,0)
 h.reviere84=1;h.plan.blockade88=true;laden();assert.equal(turm.rest,0)
 h.plan.blockade88=false;h.baureserve88=h.geld;laden();assert.equal(turm.rest,0)
 h.baureserve88=0;h.budget85=250;lokal86(h)[4].voll=false
 const geld=h.geld
 laden();assert(turm.rest>0);assert.equal(mauer.rest,0)
 turm.rest=0;laden();nachschub85(h,still)
 assert(geld-h.geld<=250);assert.equal(h.bilanz87[0].aus,geld-h.geld)
 assert.equal(mauer.rest,0)
 console.log('Automatik · Aus, Gebietsverlust, Blockade, Reserve und gemeinsames Limit OK')
}
