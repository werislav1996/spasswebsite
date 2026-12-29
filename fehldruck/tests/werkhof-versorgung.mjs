// 8.0e/g · Transaktionen und reale Treffer im laufenden Werkhof.
import assert from 'node:assert/strict'
import {alle142} from './arsenal142-liste.mjs'
import {hqHoehe} from '../werkhof-plan.js'
import {newGame} from '../mission.js'
import {werkhofStart,starten,hofSchritt,hofAuftrag,hofEingabe} from '../werkhof.js'
import {startLuft,endeLuft,ladezeit} from '../werkhof-luft.js'
import {fahrzeug} from '../werkhof-fahrzeuge.js'
import {posten,ladungen,gültigeVersorgung} from '../werkhof-schutz.js'
import {bedarfAngebote,bedarfKaufen,bereiche} from '../werkhof-bedarf.js'
import {hurt} from '../combat.js'
import {makeGun,current,maxReserve} from '../weapons.js'
import {loadTypes,validAmmo,reserveOf} from '../munition.js'
import {targetSlot} from '../ausruestung.js'

const still=()=>{}
function neu(){
 const s=werkhofStart(newGame(),31)
 s.hof.shop='schrank';s.hof.geld=10000
 return s
}
function kauf(s,art,key,seite){
 const h=s.hof
 h.zeit++
 const a=bedarfAngebote(s,art,seite).liste.find(q=>q.key===key)
 assert(a&&!a.sperre&&a.preis>0,[art,key,seite,a?.sperre].join('/'))
 const vorher=h.geld,aus=h.konto.ausgaben
 assert(bedarfKaufen(s,art,key,seite),key)
 assert.equal(h.geld,vorher-a.preis)
 assert.equal(h.konto.ausgaben,aus+a.preis)
 assert.equal(h.konto.posten.at(-1).art,art)
 assert(!bedarfKaufen(s,art,key,seite),'keine Doppelklicks')
 assert(gültigeVersorgung(JSON.parse(JSON.stringify(h.versorgung)),h.maxHp))
}
function welle(s){
 s.hof.shop=null
 assert(starten(s))
 hofSchritt(s,.01,still)
 return s.enemies[0]
}

{
 const s=neu(),h=s.hof
 assert.equal(Object.keys(bereiche).length,7)
 // Bei fehlendem Guthaben, geschlossenem Schrank und ungültigen
 // Positionen dürfen sich weder Inventar noch Ledger verändern.
 for(const [shop,phase,geld,x,key,seite] of [
  ['schrank','welle',10000,-5,'geschütz','Nord'],
  ['pult','pause',10000,-5,'geschütz','Nord'],
  ['schrank','pause',10000,4,'geschütz','Nord'],
  ['schrank','pause',789,-5,'geschütz','Nord'],
  ['schrank','pause',10000,-5,'geschütz','__proto__'],
  ['schrank','pause',10000,-5,'gurt','Nord'],
  ['schrank','pause',10000,-5,'constructor','Ost']
 ]){
  Object.assign(h,{shop,phase,geld});s.p.x=x
  const vor=structuredClone(h)
  assert(!bedarfKaufen(s,'abwehr',key,seite))
  assert.deepEqual(h,vor)
 }
 for(const falsch of [{weste:1},{helm:-1},{helm:26},{ladungen:{}},{posten:null}]){
  assert(!gültigeVersorgung({...h.versorgung,...falsch},1000))
 }
 assert(!gültigeVersorgung(h.versorgung,1200))
 h.versorgung.posten.West.schuss=1
 assert(!gültigeVersorgung(h.versorgung,1000))
}

// Gemeinsame Reserve mit sämtlichen Sorten aller Serienmodelle.
let pakete=0
{
 const s=neu(),w=structuredClone(s.w)
 s.hof.geld=1e7
 assert.equal(alle142.length,142)
 for(const id of alle142){
  s.w=structuredClone(w);s.w.slot=targetSlot(s.w,id,0);s.w.slots[s.w.slot]=makeGun(id)
  if(!maxReserve(id)){
   assert.equal(id,'bar')
   assert.equal(bedarfAngebote(s,'munition').liste.length,1)
   continue
  }
  for(const k of loadTypes(id)){
   const g=s.w.slots[s.w.slot]=makeGun(id)
   // Die Gämse beginnt mit vollem Vorrat.
   if(reserveOf(g)===maxReserve(id))g.reserve--
   const vorher=reserveOf(g)
   if(g.selected!==undefined)g.selected=k
   if(g.ksg)g.ksg.wahl[g.ksg.aktiv]=k
   const wahl=g.selected
   assert.deepEqual(bedarfAngebote(s,'munition').liste.map(a=>a.key),['alle'])
   kauf(s,'munition','alle')
   assert.equal(current(s.w).selected,wahl)
   assert(validAmmo(current(s.w),null),id)
   assert(reserveOf(current(s.w))>vorher&&reserveOf(current(s.w))===maxReserve(id),id)
   pakete++
   s.w=structuredClone(w);s.w.slot=targetSlot(s.w,id,0)
  }
 }
}
{
 const s=neu(),vor=reserveOf(current(s.w))
 kauf(s,'munition','alle')
 assert(reserveOf(current(s.w))>vor)
 const g=current(s.w),h=s.hof
 h.zeit++;g.reserve=maxReserve(g.id)-1
 kauf(s,'munition','alle')
 h.zeit++
 assert(!bedarfKaufen(s,'munition','alle'))
 assert.equal(reserveOf(current(s.w)),maxReserve(g.id))
 current(s.w).reserve=3;s.w.ready=s.t+5
 const kasse=h.geld
 assert(!bedarfKaufen(s,'munition','fire'))
 assert.equal(current(s.w).reserve,3)
 assert.equal(h.geld,kasse)
}
{
 const s=neu(),h=s.hof,v=h.versorgung
 h.phase='welle';h.modus.ohneHeilung=true
 kauf(s,'schutz','weste');kauf(s,'schutz','helm')
 assert.equal(s.p.armor,60)
 hurt(s,30,{x:1,y:1,z:1,kind:'round'},still)
 assert.deepEqual([s.p.hp,s.p.armor,v.helm],[100,40,15])
 hurt(s,60,{x:1,y:1,z:1},still)
 assert.deepEqual([s.p.hp,s.p.armor,v.helm],[80,0,15])
 kauf(s,'schutz','platte');kauf(s,'medizin','verband')
 assert.deepEqual([s.p.hp,s.p.armor],[100,30])
 s.p.hp=12;kauf(s,'medizin','koffer')
 assert.equal(s.p.hp,100)
 for(let j=0;j<4;j++)kauf(s,'sprengmittel','granate')
 h.zeit++
 assert.equal(s.w.grenades,4)
 assert(!bedarfKaufen(s,'sprengmittel','granate'))
 assert(!bedarfKaufen(s,'medizin','verband'))
 assert(!bedarfKaufen(s,'schutz','weste'))
}
{
 const s=neu(),h=s.hof
 kauf(s,'ausbau','ausbau');kauf(s,'ausbau','ausbau')
 kauf(s,'ausbau','gehäuse');h.zeit++
 assert(!bedarfKaufen(s,'ausbau','ausbau'))
 assert.equal(h.maxHp,1300)
 const e=welle(s)
 Object.assign(e,{x:0,y:hqHoehe,z:10,yaw:0,auftrag:true})
 for(let i=0;i<26;i++)hofAuftrag(s,e,.1,still)
 assert.equal(h.hp,1245)
}
for(const [seite,p] of Object.entries(posten)){
 const s=neu(),h=s.hof,q=h.versorgung.posten[seite]
 kauf(s,'abwehr','sperre',seite);kauf(s,'abwehr','geschütz',seite)
 const e=welle(s)
 Object.assign(e,{x:p.x+p.dx*.8,y:0,z:p.z+p.dz*.8})
 for(let i=0;i<10;i++)assert(hofAuftrag(s,e,.5,still))
 assert.equal(q.halt,0)
 // Hinter dem Geschütz keine Zielerfassung, vor der Tür bis zum Abschuss.
 Object.assign(e,{x:p.x-p.dx,y:0,z:p.z-p.dz})
 hofSchritt(s,.18,still);assert.equal(q.schuss,60)
 Object.assign(e,{x:p.x+4*p.dx,y:0,z:p.z+4*p.dz})
 for(let i=0;i<6;i++)hofSchritt(s,.33,still)
 assert(q.schuss<60);assert.equal(e.hp,0);assert.equal(e.hofWaffe,'steinwaechter')
 assert(gültigeVersorgung(h.versorgung,h.maxHp))
 h.phase='pause';h.shop='schrank';kauf(s,'abwehr','gurt',seite)
 assert.equal(q.schuss,60)
}
for(const [seite,p] of Object.entries(posten)){
 const s=neu(),q=s.hof.versorgung.posten[seite]
 kauf(s,'sprengmittel','mine'+seite)
 const e=welle(s)
 Object.assign(e,{x:p.x+p.dx*2.6,y:0,z:p.z+p.dz*2.6})
 hofSchritt(s,.02,still)
 assert(!q.mine);assert.equal(e.hp,0);assert.equal(e.hofWaffe,'grenade')
}
for(const [seite,p] of Object.entries(ladungen)){
 const s=neu(),h=s.hof
 kauf(s,'sprengmittel','ladung'+seite);welle(s)
 const v=fahrzeug('car',10,seite)
 h.wagen.push(Object.assign(v,p))
 hofSchritt(s,.02,still)
 assert(!h.versorgung.ladungen[seite]);assert.equal(v.hp,0);assert.equal(v.hofWaffe,'grenade')
}
{
 const s=neu(),h=s.hof
 kauf(s,'luft','kühler');kauf(s,'luft','funk')
 s.p.x=5.33;assert(startLuft(s,'ac'))
 const ac=h.luft,f=ac.flugschutz
 hofEingabe(s,{flare:true},.01,still);assert.equal(f.vorrat,7)
 ac.stoerung=h.stoerung=h.zeit+1.7
 for(let j=0;j<86;j++){hofEingabe(s,{},.01,still);hofSchritt(s,.01,still)}
 assert(h.stoerung<=h.zeit)
 assert(f.kuehlung>4&&f.kuehlung<4.3)
 endeLuft(s);s.p.x=-5;h.shop='schrank'
 kauf(s,'luft','flares')
 assert.equal(f.vorrat,8);assert.equal(ladezeit,2)
 s.p.x=5.33;assert(startLuft(s,'predator'));endeLuft(s)
 assert(startLuft(s,'ac'));assert.equal(h.luft,ac)
}
console.log('Werkhof 8.0e/g · 142 Modelle · '+pakete+' Munitionsvarianten · Schutz, Nachschub, Stellungen und Luftsysteme OK')
