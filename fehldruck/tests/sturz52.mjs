// node tests/sturz52.mjs · Kontakte werden auf der echten Turmkarte geprüft.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {injure} from '../combat.js'
import {koerper,zwischen} from '../impact-pose.js'
import {bodyStep,fallUebergabe,weaponStep,nachstoss,ruhePose,verlust51,validateFalls} from '../dienst-sturz.js'
import {mitfuehren} from '../impact-gelenke.js'
import {entzuendeTeil52} from '../impact-teile.js'
import {auswurf51} from '../sturz-zeug.js'
import {restore} from '../save.js'
import {add,dist,len} from '../space.js'

const dt=1/120,pi=Math.PI,unten={x:0,y:-1,z:0}
function neu(){
 const s=newGame(false,'tower'),e=s.enemies[0],log=[]
 s.uiTime=s.t=10
 Object.assign(s.p,{x:16,z:26,yaw:0})
 Object.assign(e,{x:16,y:0,z:21,yaw:pi,vest:0})
 return {s,e,log,emit:a=>log.push({...a,t:s.t})}
}
function zeit({s,e,emit},anzahl,voll=true){
 for(let j=0;j<anzahl;j++){
  s.uiTime=s.t+=dt
  weaponStep(s,e,dt,emit)
  if(!e.hp)bodyStep(s,e,dt,emit,voll)
  assert(validateFalls(s,e))
 }
}
function laden(s){
 const kopie=restore(JSON.stringify(s),s.op)
 assert(kopie)
 return {s:kopie,e:kopie.enemies[0],emit:()=>{}}
}
function fall(werte={},info={}){
 const a=neu()
 Object.assign(a.e,{hp:0,dead:a.s.t,fall:pi,push:2.7,state:'dead',fallStyle:'back'},werte)
 fallUebergabe(a.s,a.e,koerper(a.e,a.s.t),info)
 return a
}
const ton=(a,art)=>a.log.filter(q=>q.name==='stuetze52'&&q.detail.art===art)
const tisch={x:21.8,y:10,z:6.6,fall:pi}
{
 const a=fall({...tisch,push:4}),b=fall({...tisch,push:2})
 zeit(a,28);zeit(b,28)
 for(const q of [a,b]){
  const p=ruhePose(q.e)
  assert(p.chest.y>11.1&&p.handR.y>=10.99&&p.handL.y>=10.99)
  assert.equal(ton(q,'moebel').length,1)
  assert.equal(ton(q,'moebel')[0].detail.surface,'wood')
  assert.equal(q.log.filter(x=>x.name==='anprall51').length,1)
 }
 const kaputt=structuredClone(a.e)
 kaputt.bodyFall.stuetz52.dx=1
 assert(!validateFalls(a.s,kaputt))
 zeit(a,25);zeit(b,25)
 const fest=ruhePose(a.e),schwach=ruhePose(b.e)
 assert(fest.hip.z>7.25&&fest.feet.y>11.15&&fest.feet.y<12.1)
 assert(schwach.hip.z<7.1&&schwach.feet.y<10.25)
 const vorher=a.e.bodyFall.stuetz52.z
 mitfuehren(a.s,'z',.1,()=>true)
 assert.equal(a.e.bodyFall.stuetz52.z,vorher+.1)
 mitfuehren(a.s,'z',-.1,()=>true)
 zeit(a,510);zeit(b,510)
 assert(a.e.bodyFall.rest&&b.e.bodyFall.rest)
 assert(!a.e.bodyFall.stuetz52&&!b.e.bodyFall.stuetz52)
}
{
 const a=fall({...tisch,push:2})
 zeit(a,17)
 assert(a.e.bodyFall.stuetz52.gegriffen>=0)
 a.s.damage['tisch-20']={level:1,from:1,at:a.s.t}
 zeit(a,32)
 assert(!a.e.bodyFall.stuetz52)
}
{
 const a=fall({x:13.5,fall:pi/2,push:4})
 zeit(a,16)
 const hoch=ruhePose(a.e).chest
 const y=hoch.y,x=hoch.x
 zeit(a,26)
 const unten=ruhePose(a.e)
 assert(Math.abs(x-unten.chest.x)<.055&&y-unten.chest.y>.44)
 assert(unten.feet.x<unten.hip.x-.36)
 assert.equal(ton(a,'wand').length,1)
 assert.equal(ton(a,'gleiten').length,1)
 assert(ton(a,'wand')[0].t<ton(a,'gleiten')[0].t)
}
{
 const a=fall()
 zeit(a,40)
 const hand=ton(a,'hand')[0],boden=a.log.find(x=>x.name==='punch')
 assert(hand&&boden&&hand.t<boden.t)
 const ohne=fall({impact:{damage:{armL:100,armR:100},missing:{armL:true,armR:true},posture:'stand'}})
 zeit(ohne,90)
 assert(!ton(ohne,'hand').length)
 const schwer=fall({kind:'heavy'}),leicht=fall()
 assert(schwer.e.bodyFall.simple[2].vz<leicht.e.bodyFall.simple[2].vz)
 const klein=fall(tisch)
 zeit(klein,500,false)
 assert(!ton(klein,'moebel').length&&klein.e.bodyFall.rest)
}
function treffer(){
 const a=neu(),{s,e,emit}=a
 injure(s,e,300,koerper(e,s.t).chest,'pistol',emit,{owner:'player',direct:true,contact:{zone:'chest',grade:1}})
 return a
}
const a=treffer()
{
 const {s,e}=a
 assert(!e.hp&&s.stats.kills===1)
 assert.equal(e.bodyFall.stuetz52.art,'sinken')
 zeit(a,22)
 assert(ruhePose(e).chest.y>1.15)
 const b=laden(s)
 zeit(a,428);zeit(b,428)
 assert(e.bodyFall.rest&&s.stats.kills===1)
 assert.deepEqual(ruhePose(e),ruhePose(b.e))
}
const abrechnung=({s,e})=>structuredClone([e.hp,e.dead,e.drop.gun,e.drop.dropId,s.stats,s.energy,e.impact.last,e.impact.lache])
for(const [detail,zone] of [['hand','armL'],['forearm','armR'],['shin','legL'],['foot','legR'],['head','head'],['chest','chest']]){
 const q=laden(a.s),{s,e}=q,p=ruhePose(e),konto=abrechnung(q),log=[]
 q.emit=ereignis=>log.push(ereignis)
 const ziele={chest:p.chest,head:p.head,hand:p.handL,foot:p.footR,
  forearm:zwischen(p.armR,p.handR,.47),shin:zwischen(p.legL,p.footL,.62)}
 const herkunft=add(ziele[detail],unten,-.37)
 const neu=nachstoss(s,herkunft,unten,.47,{id:'m82',damage:130},q.emit)
 assert.equal(neu,e)
 const aus=log.find(x=>x.type==='nachstoss')
 assert(aus&&aus.bodyZone===zone)
 assert(e.impact.spuren.some(x=>x.zeit===s.t&&x.zone===zone))
 if(detail==='head')assert(aus.headBreak&&e.impact.missing.head&&e.impact.kopf52)
 else if(detail!=='chest'){
  const teil=e.parts[zone]
  assert(teil.motion&&teil.bend===0&&aus.abtrennen)
  assert.equal(e.impact.schnitt52[zone],detail)
  const ende=p[zone.startsWith('arm')?'handR':'footL']
  const mitte=detail==='hand'||detail==='foot'?ziele[detail]:zwischen(p[zone],ende,.5)
  assert(len(teil,mitte)<.001,detail)
 }
 assert(!nachstoss(s,herkunft,unten,.47,{id:'m82'},q.emit))
 assert.deepEqual(abrechnung(q),konto)
 const b=laden(s)
 zeit(q,370);zeit(b,370)
 assert.deepEqual(e.parts,b.e.parts)
 assert.deepEqual(ruhePose(e),ruhePose(b.e))
 assert.deepEqual(abrechnung(q),konto)
 assert(!log.some(x=>x.type==='kill'))
 if(detail==='hand'){
  const teil=e.parts[zone],alt=structuredClone(e.bodyFall),spuren=structuredClone(e.impact.spuren)
  // Ein separates Teil darf sich auch jenseits des Körperradius bewegen.
  Object.assign(teil,{x:18,y:.058,z:23})
  const vor={...teil}
  nachstoss(s,add(teil,{x:0,y:0,z:1},.29),{x:0,y:0,z:-1},.45,{id:'rifle',damage:100},q.emit)
  assert(log.at(-1).losesTeil52&&teil.motion)
  zeit(q,50)
  assert(dist(vor,teil)>.3)
  assert.deepEqual(e.bodyFall,alt)
  assert.deepEqual(e.impact.spuren,spuren)
  assert.deepEqual(abrechnung(q),konto)
  laden(s)
 }
}
{
 const q=neu(),{s,e}=q
 e.burn={since:s.t-.28,stark:true}
 verlust51(s,e,koerper(e,s.t),{thermal:true,explosive:true,abgefangen:true},45)
 delete e.burn
 const [tasche,magazin,platte,splitter]=e.zeug51
 assert(tasche.glutBis52>platte.glutBis52&&platte.glutBis52>magazin.glutBis52)
 assert(!splitter.glutBis52&&!entzuendeTeil52(s,splitter))
 assert(!entzuendeTeil52(s,{gun:{},art:'tasche'}))
 assert(!entzuendeTeil52(s,tasche))
 const kaputt=structuredClone(e)
 kaputt.zeug51[0].glutBis52=s.t+6
 assert(!validateFalls(s,kaputt))
 const b=laden(s)
 zeit(q,620);zeit(b,620)
 assert.deepEqual(e.zeug51,b.e.zeug51)
 assert(!tasche.glutBis52&&tasche.verkohlt52&&magazin.verkohlt52&&platte.verkohlt52)
 assert(!splitter.verkohlt52)
 globalThis.window=globalThis
 await import('../../assets/cast/three.min.js')
 const root=new THREE.Group(),modell=auswurf51(root)
 modell.zeigen(s,{physik:'voll'})
 const dunkel=root.children[0].instanceColor.getX(0)
 const alt=structuredClone(s)
 delete alt.enemies[0].zeug51[0].verkohlt52
 modell.zeigen(alt,{physik:'voll'})
 assert(root.children[0].instanceColor.getX(0)>dunkel)
}
console.log('5.2 · Tisch, Wand, Abstützen, Verzögerung, Teilgelenke, Nachtreffer, Glut und Wiederaufnahme bestanden.')
