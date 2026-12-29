import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {waehleTeil} from '../ausruestung.js'
import {makeGun,commitConfig,current,updateWeapons,muzzle,muzzleBlocked} from '../weapons.js'
import {focusLeft} from '../fokus.js'
import {gueltig136,markenLimit136} from '../mechanik136.js'
import {koerper} from '../impact-pose.js'
import {eyes,face,dist} from '../space.js'
import {waffenAktion,radAktionen} from '../aktionen.js'
import {setRounds} from '../munition.js'

function probe(manuell=false,tuer=false){
 const s=tuer?newGame():newGame(false,'tower'),{w,p}=s
 w.slot=0;s.startSide='chronos';s.startGuns=['mp','lever']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 const g=current(w),events=[]
 const tick=(i={},d=1/120)=>{s.t+=d;updateWeapons(s,i,d,e=>events.push(e))}
 const schuesse=()=>events.filter(e=>e.type==='shot')
 s.t=2
 assert(commitConfig(w,waehleTeil(g,'akimbo',true),s.t))
 tick({},2)
 assert.equal(waffenAktion(s).text,'Fokus')
 assert(radAktionen(s).some(a=>a.key==='optik'&&!a.locked))
 if(manuell){tick({optik:true});tick({},.15)}
 assert.equal(!!g.handwahl,manuell)
 assert.equal(focusLeft(s),0)
 tick({alt:true});assert.equal(s.energy,100)
 assert.equal(!!g.handwahl,manuell);assert(focusLeft(s)>0)
 if(tuer)Object.assign(p,{x:8.14,y:0,z:60,yaw:0,pitch:0,eye:1.65})
 function markieren(j,abzug={}){
  const e=s.enemies[j]
  Object.assign(e,{x:tuer?8.14:27.75+j*.5,y:0,z:tuer?57:41})
  const a=eyes(p),z=koerper(e,s.t).chest
  p.yaw=face(a,z);p.pitch=Math.atan2(z.y-a.y,dist(a,z))
  tick({fire:true,...abzug},.05)
 }
 function lesen(){
  assert(gueltig136(s))
  const q=restore(JSON.stringify(s),s.op)
  // Eine geladene Partie beginnt ohne laufende Fokuszeit und Abzugsimpulse.
  assert(q);assert.equal(q.w.marken136,undefined);assert.equal(focusLeft(q),0)
  assert.deepEqual(current(q.w),g)
 }
 return {s,w,g,tick,schuesse,markieren,lesen}
}
{
 const {s,w,g,tick,schuesse,markieren,lesen}=probe()
 for(let j=0;j<6;j++)markieren(j)
 assert.equal(w.marken136.length,5);assert.equal(schuesse().length,0)
 lesen()
 const kaputt=structuredClone(s)
 kaputt.w.marken136[0].hand='L'
 assert(!gueltig136(kaputt))
 const start={R:muzzle(s,'R'),L:muzzle(s,'L')}
 tick()
 const folge=schuesse()
 assert.deepEqual(folge.map(e=>e.hand),['R','L','R','L','R'])
 assert(folge.every(e=>e.time===s.t))
 for(const e of folge)assert.deepEqual(e.origin,start[e.hand])
 assert.deepEqual([g.left,g.mag,s.energy],[10,9,75])
 assert.equal(w.marken136,undefined)
 lesen()
}
for(const [links,rechts,folge] of [[3,0,'LLL'],[0,2,'RR'],[1,3,'RLRR'],[4,1,'RLLLL']]){
 const {s,w,g,tick,schuesse,markieren,lesen}=probe()
 setRounds(g,Array(links).fill('match'),true)
 setRounds(g,Array(rechts).fill('hard'))
 for(let j=0;j<6;j++)markieren(j)
 assert.equal(markenLimit136(g),folge.length)
 assert.equal(w.marken136.length,folge.length)
 lesen();tick()
 assert.equal(schuesse().map(e=>e.hand).join(''),folge)
 assert(schuesse().every(e=>e.load===(e.hand==='L'?'match':'hard')))
 assert.deepEqual([g.left,g.mag,s.energy],[0,0,100-folge.length*5])
 assert.equal(w.marken136,undefined)
}
{
 const {s,w,g,tick,schuesse,markieren,lesen}=probe(true)
 setRounds(g,['normal'],true)
 markieren(0,{links:true});markieren(1,{links:true})
 markieren(2,{rechts:true});markieren(3,{pressed:true,rechtsDruck:true,fire:false})
 assert.deepEqual(w.marken136.map(m=>m.hand),['L','R','R'])
 lesen()
 for(const hand of [undefined,'X','L']){
  const kaputt=structuredClone(s)
  kaputt.w.marken136[1].hand=hand
  assert(!gueltig136(kaputt))
 }
 tick()
 assert.deepEqual(schuesse().map(e=>[e.ziel136.id,e.hand]),[[0,'L'],[2,'R'],[3,'R']])
 assert.deepEqual([g.left,g.mag,s.energy],[0,10,85])
 tick({},.25);markieren(1,{links:true});tick()
 assert.equal(schuesse().length,3)
}
{
 const {w,tick,schuesse,markieren}=probe(true)
 for(let j=0;j<6;j++)markieren(j,{links:true,rechts:true})
 assert.equal(w.marken136.length,5)
 tick()
 assert.deepEqual(schuesse().map(e=>e.hand),['R','L','R','L','R'])
}
// Durch die Logentür sieht die Kamera das Ziel. Links liegt die Mündung
// hinter dem Rahmen, rechts hat sie freie Bahn.
for(const manuell of [false,true]){
 const {s,w,g,tick,schuesse,markieren}=probe(manuell,true)
 g.turn='L'
 markieren(0,{links:true})
 assert(muzzleBlocked(s,'L'));assert(!muzzleBlocked(s,'R'))
 assert.equal(w.marken136.length,1)
 tick()
 assert.deepEqual(schuesse().map(e=>e.hand),manuell?[]:['R'])
 assert.deepEqual([g.left,g.mag,s.energy],manuell?[12,12,100]:[12,11,95])
}
{
 const {s,w,g,tick,schuesse,markieren}=probe(false,true)
 markieren(0)
 g.fireAt=s.t+.1
 tick()
 assert.equal(w.marken136.length,1)
 assert.equal(schuesse().length,0)
 tick({},.11)
 assert.deepEqual(schuesse().map(e=>e.hand),['R'])
}
{
 const {s,w,g,tick,schuesse,markieren,lesen}=probe()
 g.ordnung53=1;g.intervall53=.18
 for(let j=0;j<3;j++)markieren(j)
 g.fireAt=s.t+.1
 tick();assert.equal(w.marken136.length,2)
 lesen()
 tick({},.17);assert.equal(schuesse().length,1)
 tick({},.011);tick({},.181)
 assert.deepEqual(schuesse().map(e=>[e.ziel136.id,e.hand]),[[2,'L'],[1,'R'],[0,'L']])
 assert(schuesse().at(-1).time-schuesse()[0].time>=.36)
 assert(!w.marken136)
}
for(const befehl of ['alt','optik','reload','cancel']){
 const {w,tick,schuesse,markieren}=probe()
 markieren(0);tick({[befehl]:true})
 assert.equal(w.marken136,undefined)
 assert.equal(schuesse().length,0)
}
console.log('Chronos-Paar · Fokus, Einzelfolge, fünf Ziele, getrennte Hände, Türrahmen, Abbruch und Kontrollpunkte geprüft.')
