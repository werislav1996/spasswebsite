import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {ai,injure,fly,active} from '../combat.js'
import {restore} from '../save.js'
import {koerper} from '../impact-pose.js'
import {igniteTarget,imFeuer,wasserziel} from '../wirkung.js'
import {schreck,morale} from '../dienst-hilfe.js'
import {face,eyes,ground} from '../space.js'

const dt=1/120,kopie=({x,y,z})=>({x,y,z}),laden=s=>restore(JSON.stringify(s),s.op)
function szene(){
 const s=newGame(),[a,,b]=s.enemies,log=[],emit=v=>log.push(v)
 s.t=s.uiTime=8;s.flags.shot=s.flags.call=true;s.vanAt=0;s.stage=b.group
 Object.assign(s.p,{x:17,z:63,yaw:0})
 for(const e of s.enemies)if(e!==a&&e!==b)e.stun=100
 for(const e of [a,b])Object.assign(e,{x:e===b?17:18.1,z:55,yaw:Math.PI,shot:20,
  state:'combat',visible:true,goal:kopie(s.p),lastSeen:s.t,seekAt:99})
 const deckung=()=>s.clouds.push({x:17,y:1,z:59,until:13,rauch:true})
 const schuss=(e,zone,detail,schaden=63,id='pistol',optionen={})=>
  injure(s,e,schaden,koerper(e,s.t)[zone],id,emit,{direct:true,owner:'player',source:eyes(s.p),
   distance:8,serial:23,contact:{zone,detail},...optionen})
 const feuer=()=>igniteTarget(s,b,{id:'flamer',serial:3},eyes(s.p),emit,koerper(b,s.t).chest)
 const sound=name=>log.filter(v=>v.type==='sound'&&v.name==='hilfe51'&&v.detail.action===name)
 return {s,a,b,log,emit,deckung,schuss,feuer,sound}
}
function takt(s,emit=()=>{},n=1){
 for(let i=0;i<n;i++){s.t+=dt;s.uiTime=s.t;fly(s,dt,emit);ai(s,dt,emit)}
}

// Funktionsunfähiges rechtes Knie, aber noch eine geladene Reservepistole.
// Der Kamerad zieht den Schützen in den Rauch und versorgt genau dieses Bein.
{
 const {s,a,b,emit,deckung,schuss,sound}=szene()
 deckung();schuss(b,'legR','knee',63,'pistol',{exposure:{legR:93}})
 assert.equal(b.impact.posture,'fall')
 takt(s,emit,236)
 assert.equal(b.impact.posture,'ground')
 assert(b.impact.pistol&&b.wasDragged&&b.rescuedBy===a.id&&a.assisting===b.id)
 const q=laden(s)
 assert(q)
 for(const v of [s,q]){
  takt(v,v===s?emit:undefined,323)
  const e=v.enemies[b.id]
  assert.equal(e.hp,22);assert.equal(e.verbandZone,'legR')
  assert.equal(e.verbandTeil,'knee');assert.equal(e.rescuedBy,undefined)
  assert(e.impact.damage.legR>=100&&e.impact.posture!=='stand')
  assert(laden(v))
 }
 assert.equal(q.enemies[b.id].verbandAt,b.verbandAt)
 assert.equal(sound('treat').length,1)
 assert.equal(sound('bandaged').length,1)
 b.verbandTeil='forearm';assert(!laden(s))
}

// Ohne einsatzfähigen Kameraden ist eine eigene Binde nur in Deckung möglich.
for(const abbruch of ['treffer','sicht',null]){
 const {s,a,b,emit,deckung,schuss,sound}=szene()
 a.stun=100;deckung();schuss(b,'armL','forearm')
 takt(s,emit,161)
 assert(b.versorgungSeit&&laden(s))
 assert.equal(sound('help').length,1);assert.equal(sound('selfCare').length,1)
 const q=structuredClone(s);q.enemies[b.id].versorgungSeit=s.t+2;assert(!laden(q))
 if(abbruch==='treffer')schuss(b,'chest','chest',4)
 if(abbruch==='sicht')s.clouds=[]
 takt(s,emit,162)
 assert.equal(b.versorgungSeit,undefined)
 if(abbruch)assert.equal(b.verbandAt,undefined)
 else{
  assert.equal(b.verbandZone,'armL');assert.equal(b.verbandTeil,'forearm')
  assert.equal(b.hp,22);assert.equal(sound('bandaged').length,1)
 }
 assert(laden(s))
}

// Nach der Zündung muss der Helfer erst heranlaufen und am Partner bleiben.
// Beschuss, ein erneuter Strahl oder der Tod des Patienten lösen den Griff.
for(const abbruch of ['treffer','strahl','tod',null]){
 const {s,a,b,emit,schuss,feuer,sound}=szene()
 feuer();assert(imFeuer(s,b))
 takt(s,emit,42)
 assert.equal(a.hilftBrand,b.id);assert(a.loeschenSeit)
 assert.equal(sound('quench').length,1)
 const q=laden(s);assert(q)
 const fehler=structuredClone(s)
 fehler.enemies[a.id].hilftBrand=a.id;assert(!laden(fehler))
 if(abbruch==='treffer')schuss(a,'armR','upperarm',22)
 if(abbruch==='strahl')feuer()
 if(abbruch==='tod')schuss(b,'chest','chest',123)
 takt(s,emit,40)
 assert.equal(a.hilftBrand,undefined)
 if(!abbruch){
  assert(!b.burn&&b.glow&&b.russ&&b.hp===75)
  assert.equal(sound('doused').length,1)
  takt(q,undefined,40)
  const d=q.enemies[b.id]
  assert(!d.burn&&d.hp===b.hp&&d.glow.until===b.glow.until)
 }else{
  assert.equal(sound('doused').length,0)
  assert(abbruch==='tod'?!b.hp:!!b.burn)
 }
 assert(laden(s))
}

// Eine geplatzte Leitung hilft nur mit begehbarem Zugang auf derselben Höhe.
for(const [id,x,z] of [['wasserWest',3.38,62.16],['wasserFalz',58.98,33.68]]){
 const {s,b,emit,feuer,sound}=szene()
 Object.assign(b,{x,z});assert(!wasserziel(s,b))
 s.damage[id]={level:1,from:1,at:8}
 assert(wasserziel(s,b));assert(!wasserziel(s,{x,y:5,z}))
 feuer();takt(s,emit,65)
 assert.equal(ground(b,s),'wet');assert(!b.burn&&b.russ&&b.hp===80)
 assert.equal(sound('doused').length,1)
 assert(laden(s))
}

// Nur echte Zeugen werden erschüttert. Wände, Rauch und Blickrichtung
// verhindern die Reaktion und ein Spezialtreffer darf sie nicht duplizieren.
for(const blind of ['ruecken','rauch','trupp',null]){
 const {s,a,b,emit,schuss,sound}=szene()
 a.yaw=face(a,b)+(blind==='ruecken'?Math.PI:0)
 if(blind==='rauch')s.clouds.push({x:17.5,y:1,z:55,until:13,rauch:true})
 if(blind==='trupp')a.group++
 const ziel=kopie(a.goal)
 schuss(b,'head','face',99,'m82')
 assert.equal(sound('panic').length,blind?0:1)
 assert.deepEqual(a.goal,ziel)
 if(!blind){
  assert(a.schreckBis>s.t+.8&&a.schreckZiel&&laden(s))
  schreck(s,b,{lethal:true},{},emit,active);assert.equal(sound('panic').length,1)
  takt(s,emit,157)
  assert(!a.schreckZiel&&a.schreckBis<s.t)
  a.schreckBis=s.t+6;assert(!laden(s))
 }
}
{
 const {s,a,b,emit,schuss,sound}=szene()
 schuss(b,'chest','chest',13,'pistol',{druck:38,impuls:.14,explosive:true})
 assert(b.schreckBis>s.t&&sound('shock').length===1)
 assert(!b.wind&&!b.aim)
 assert(laden(s))
}
// Eine isolierte Wache mit frischem Schreck reagiert früher. Der Torposten
// und die Schweizer Kampagne verwenden weiterhin ihre eigenen Regeln.
for(const fall of ['allein','gruppe','tor','wechsel','ruhig']){
 const {s,a,b,emit}=szene(),e=fall==='tor'?a:b
 Object.assign(e,{hp:26,hit:s.t-1.1,visible:true,schreckBis:s.t-.2})
 if(fall!=='gruppe')s.enemies[e===a?2:0].stun=100
 if(fall==='wechsel')s.sw={n:2}
 if(fall==='ruhig')delete e.schreckBis
 let weg=false
 assert.equal(morale(s,e,emit,()=>{weg=true}),fall==='allein')
 assert.equal(weg,fall==='allein')
}
// Die Schreckdauer unterscheidet sich nach Ausbildung und Rückhalt.
// Selbst beim selben Treffer bleibt ein anwesender Gruppenführer einsatzfähig.
for(const fuehrung of [false,true]){
 const {s,a,b,schuss}=szene(),elite=s.enemies[8],chef=s.enemies[16]
 a.yaw=face(a,b)
 for(const [j,q] of [elite,chef].entries()){
  Object.assign(q,{group:b.group,x:b.x-1.25-j,y:0,z:b.z,stun:j&&!fuehrung?100:0})
  q.yaw=face(q,b)
 }
 schuss(b,'head','face',99,'m82')
 assert.equal(chef.schreckBis,undefined)
 assert(elite.schreckBis>s.t&&elite.schreckBis<a.schreckBis)
 assert.equal(a.schreckBis<s.t+.7,fuehrung)
}
{
 const s=newGame(false,'server'),p={x:51.6,y:0,z:38.2}
 assert(!wasserziel(s,p))
 s.flags.rueckleitung=true
 const ziel=wasserziel(s,p)
 assert(ziel&&ground(ziel,s)==='wet')
}
console.log('5.1 · Bodenbergung, Eigenversorgung, Flammenhilfe, Löschwasser, Schreck und Moral inklusive Speicher- und Abbruchfällen geprüft.')
