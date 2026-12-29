import {alle142} from './arsenal142-liste.mjs'
import assert from 'node:assert/strict'
import {neu100} from '../arsenal100-profile.js'
import {einzeln100,huelsen100} from '../arsenal100-mechanik.js'
import {config,setConfig,canPair,fitsSlot,waehleTeil} from '../ausruestung.js'
import {cartridge,commitConfig,current,makeGun,updateWeapons,capacity,resetTrigger} from '../weapons.js'
import {pruefeMontage,pruefeWaffe} from '../waffen-bestand.js'
import {validAmmo,loadTypes} from '../munition.js'
import {waffenAktion,radAktionen} from '../aktionen.js'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {timeline,radSeiten,nextWeapon} from '../controls.js'
import {uebung,karte,magazinstand} from '../trageplan.js'
import {naechste} from '../streuung.js'
import {worldInput} from '../fokus.js'

const dt=1/120
let phasen=0
function probe(id,paar=false){
 const s=newGame(false,'tower'),w=s.w
 w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id;s.startGuns=[w.slot?id:'mp','lever']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 const g=current(w),events=[]
 s.t=2
 const tick=(i={},d=dt)=>{s.t+=d;updateWeapons(s,i,d,e=>events.push(e))}
 const typ=k=>events.filter(e=>e.type===k)
 function lesen(){
  assert(pruefeWaffe(g,s,w.slot),id+' Exemplar')
  assert(pruefeMontage(s),id+' Montage bei '+w.reload?.at)
  const q=restore(JSON.stringify(s),s.op)
  assert(q,id+' Stand bei '+s.t)
  assert.deepEqual(current(q.w),g);assert.deepEqual(q.w.reload,w.reload)
  phasen++
 }
 const laden=()=>{
  tick({reload:true})
  const r=w.reload
  assert(r,id+' Ladebeginn')
  lesen()
  for(const [zeit] of r.marks){
   tick({},Math.max(0,r.start+zeit+.000001-s.t))
   lesen()
  }
  assert(!w.reload)
 }
 if(paar){
  assert(commitConfig(w,waehleTeil(g,'akimbo',true),s.t))
  tick({},2)
  assert.equal(g.left,g.mag);assert(g.akimbo&&g.leftLoaded)
 }
 return {w,g,s,tick,typ,laden,lesen}
}
assert.equal(neu100.length,37)
assert(radSeiten.every(([,ids])=>ids.length>1&&ids.length<=8))
assert.deepEqual(radSeiten.flatMap(([,ids])=>ids).sort(),uebung.filter(id=>id!=='dual').sort())
{
 const s=newGame(true),g=current(s.w),gesehen=new Set()
 for(let i=0;i<alle142.length;i++){
  gesehen.add(g.id)
  g.id=uebung[nextWeapon(s,1)]
 }
 assert.deepEqual(gesehen,new Set(alle142))
 assert(!gesehen.has('dual'))
 assert.equal(g.id,'pistol')
}
for(const id of neu100){
 const {g,w,lesen,tick,typ,laden}=probe(id)
 lesen()
 tick({pressed:true})
 assert.equal(typ('shot').length,1,id)
 assert.equal(g.mag,capacity(g)-1,id)
 if(id==='benelli')assert.equal(typ('shot')[0].pellets,9)
 lesen()
 tick({},1.9)
 assert.equal(typ('case').length,+!huelsen100(id),id)
 laden()
 assert.equal(g.mag,capacity(g),id)
 assert.equal(typ('case').length,+(id!=='six12'),id)
 assert.equal(g.spent,0)
 tick({inspect:true});assert(w.inspect,id);lesen()
 tick({},4)
 // Bis zum letzten Schuss und zur grösstmöglichen Ladespur.
 g.mag=0
 if(huelsen100(id))g.spent=capacity(g)
 g.reserve=capacity(g)
 laden()
 assert.equal(g.mag,capacity(g))
 assert.equal(g.reserve,0)
}
for(const id of neu100.filter(canPair)){
 const {s,g,w,tick,typ,laden,lesen}=probe(id,true)
 const feuerwahl=['ppsh','thompson'].includes(id),handschalter=feuerwahl?{optik:true}:{alt:true}
 assert.equal(waffenAktion(s).text,feuerwahl?'Einzel':'Getrennt')
 if(feuerwahl){
  assert(radAktionen(s).some(a=>a.key==='optik'&&a.text==='Hände getrennt'))
  tick({alt:true});tick({},.14)
  assert.equal(g.fireMode,'single');assert(!g.handwahl)
  tick({alt:true});tick({},.14)
  assert.equal(g.fireMode,'auto')
 }
 tick({pressed:true});tick({},1.3);tick({pressed:true});tick({},1.3)
 assert.deepEqual(typ('shot').map(e=>e.hand),['R','L'])
 tick(handschalter);tick({},.14)
 assert(g.handwahl);lesen()
 const beide={pressed:true,linksDruck:true,rechtsDruck:true}
 tick(beide);tick({},1.3)
 const schuesse=typ('shot')
 assert.deepEqual(schuesse.slice(-2).map(e=>e.hand),['L','R'])
 assert.equal(schuesse.at(-1).time,schuesse.at(-2).time)
 assert.equal(g.mag,g.left)
 laden();assert.equal(g.mag,capacity(g));assert.equal(g.mag,g.left)
 g.mag=g.left=0;g.reserve=2*capacity(g)
 if(huelsen100(id))g.spent=g.leftSpent=capacity(g)
 laden()
 assert.equal(g.mag,capacity(g));assert.equal(g.mag,g.left);assert.equal(g.reserve,0)
 g.left=0
 tick({pressed:true,linksDruck:true});assert.equal(g.mag,capacity(g))
 assert.equal(typ('dry').at(-1).hand,'L')
 tick({pressed:true,rechtsDruck:true})
 assert.equal(g.mag,capacity(g)-1)
 assert(validAmmo(g))
 tick({},1.3);tick(handschalter);assert(!g.handwahl)
}
// B belegt weiter die Feuerwahl. M oder die eigene Radaktion trennt die Abzüge.
for(const [id,modus] of Object.entries({p90:'auto',bizon:'auto',vector:'burst',double:'both'})){
 const {s,g,tick}=probe(id,true)
 assert(radAktionen(s).some(a=>a.key==='optik'&&a.text==='Hände getrennt'))
 tick({alt:true});tick({},.15)
 assert.equal(g.fireMode,modus,id);assert(!g.handwahl)
 tick({optik:true});tick({},.15)
 assert.equal(g.fireMode,modus,id);assert(g.handwahl)
 if(id==='double'){
  g.left=1
  const [r,l]=naechste(s)
  assert.equal(r.hand,'R');assert.equal(l.hand,'L')
  assert(Math.abs(r.kreis.korn/l.kreis.korn-1.13)<1e-6)
 }
}
{
 const {s,w,g,tick,typ}=probe('lemat',true)
 assert.equal(waffenAktion(s).text,'Schrotlauf')
 tick({alt:true});tick({},.15)
 assert(g.alt&&!g.handwahl)
 tick({optik:true});tick({},.15)
 tick({pressed:true,linksDruck:true})
 assert.equal(typ('shot').at(-1).hand,'L')
 assert.equal(magazinstand(g,true),'0 | 1 + '+g.schrotReserve)
 assert.equal(karte(w,w.slot).stand,'9 | 9 + '+g.reserve+' · Schrot 0 | 1 + '+g.schrotReserve)
 assert.deepEqual(naechste(s).map(q=>q.hand),['R'])
 tick({},1);tick({alt:true})
 assert(!g.alt&&g.handwahl)
 assert.equal(naechste(s).length,2)
}
for(const id of neu100.filter(einzeln100)){
 const {g,s,w,tick,lesen,typ}=probe(id,canPair(id))
 g.mag=0
 if(g.akimbo)g.left=0
 const zusatz=loadTypes(id)[1]
 g.selected=zusatz
 const anfang=g.stock[zusatz]
 tick({reload:true})
 const r=w.reload
 assert(r)
 tick({},r.marks.find(m=>m[1]==='shell')[0]+.001)
 assert.equal(g.mag,1)
 assert.equal(cartridge(w,g,'R'),zusatz)
 assert.equal(g.stock[zusatz],anfang-1)
 lesen()
 tick({pressed:true})
 assert(!w.reload)
 tick({},.321)
 assert.equal(typ('shot').at(-1).load,zusatz)
 assert.equal(g.mag,0)
 assert.equal(g.stock[zusatz],anfang-1)
 lesen()
}
{
 const {tick,typ,g}=probe('garand')
 g.mag=2
 tick({pressed:true});tick({},.5)
 assert(!typ('mechanic').some(e=>e.action==='ping'))
 tick({pressed:true});tick({},.1)
 assert.equal(typ('mechanic').filter(e=>e.action==='ping').length,1)
}
{
 const {tick,typ,g}=probe('an94')
 setConfig(g,{...config(g),fireMode:'burst'})
 tick({pressed:true})
 for(let i=0;i<40;i++)tick()
 const [a,b]=typ('shot')
 assert.equal(typ('shot').length,2)
 assert(Math.abs(b.time-a.time-1/30)<1e-6)
}
{
 const {s,w,g,tick,typ}=probe('b93',true)
 assert(radAktionen(s).some(a=>a.key==='optik'))
 tick({optik:true});tick({},.2)
 assert(g.handwahl)
 setConfig(g,{...config(g),fireMode:'burst'})
 tick({pressed:true,linksDruck:true,rechtsDruck:true})
 for(let i=0;i<60;i++)tick()
 for(const h of ['L','R'])assert.equal(typ('shot').filter(e=>e.hand===h).length,3)
 resetTrigger(w)
}
{
 const {s,tick,typ}=probe('w1887',true)
 tick({alt:true});tick({},.2)
 const q=timeline()
 for(const [seite,druecken] of [['mouseDown','linksDruck'],['mouseAim','rechtsDruck']]){
  q.put(0,seite,true,true);q.put(0,druecken);q.put(.01,seite,false,true)
 }
 const i=q.sample(.02,true)
 assert(i.pressed&&i.linksDruck&&i.rechtsDruck&&!i.aim&&!i.fire)
 s.energy=200
 const warten=worldInput(s,{...i,slowPress:true},dt,()=>{})
 assert.equal(warten,null)
 for(let k=0;k<6;k++){
  const next=worldInput(s,q.sample(.03+k*dt,true),dt,()=>{})
  if(next)tick(next)
 }
 assert.equal(typ('shot').length,2)
 for(const h of ['L','R'])assert(typ('shot').some(e=>e.hand===h))
}
console.log('37 Modelle, automatische und getrennte Hände, Salven, Abbrüche, Fokus und '+phasen+' Speicherphasen geprüft.')
