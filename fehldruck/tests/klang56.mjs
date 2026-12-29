import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {igniteTarget} from '../wirkung.js'
import {koerper} from '../impact-pose.js'
import {eyes} from '../space.js'
import {callGuard} from '../dienst-einsatz.js'
import {bank56,farben56,kontakt56,atem56,bewegung56,fall56} from '../audio/reaktion56.js'
import {rufe56} from '../audio/rufe56.js'
import {rufe55} from '../audio/rufe55.js'
import {rufe54} from '../audio/rufe54.js'
import {rufe53} from '../audio/rufe53.js'
import {rufe52} from '../audio/rufe52.js'
import {texte56} from '../audio/rufwahl56.js'
import './anwesenheit.mjs'
import {modelle} from '../werkstatt-suche.js'
import {MODULE} from '../weapons.js'
import {loadTypes} from '../munition.js'
import {profil53} from '../reaktionsprofil53.js'

const bank=new Map()
bank56({createBuffer(n,length,hz){
 assert(n===1&&hz===32000)
 const pcm=new Float32Array(length)
 return {getChannelData:()=>pcm}
}},bank)
assert.equal(bank.size,100)
assert.equal(farben56.length,25)
const signaturen=new Set()
for(const art of farben56)for(let take=0;take<4;take++){
 const name='r56'+art+take
 const pcm=bank.get(name).getChannelData(0)
 assert(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<.621),name)
 assert(pcm[0]===0&&pcm.at(-1)===0,name)
 assert(pcm.reduce((n,x)=>n+x*x,0)/pcm.length>.0005,name)
 signaturen.add(pcm.slice(320,405).join())
}
assert.equal(signaturen.size,100)
// Die Unterbrechung einer laufenden Aufnahme wird im Browser geprüft.
const arten=new Set(['abbruch'])
for(const q of [
 {material:'visor'}, {material:'plate'}, {helm:true}, {explosive:true}, {pellets:5},
 {ort:'hand'}, {ort:'shoulder'}, {weight:.85}
])arten.add(kontakt56({ort:'chest',zone:'torso',id:'pistol',...q}))
for(const boden of ['metal','tile','concrete','wood','filz','earth','wet','snow'])arten.add(fall56(boden))
for(const action of ['hold','selfCare','treat','bandaged','doused','quench'])arten.add(bewegung56('hilfe51',{action}))
for(const art of ['tasche','magazin'])arten.add(bewegung56('teilFall',{art}))
arten.add(atem56({burn:{stark:true},russ:{stufe:2}},'husten'))
arten.add(atem56({blut51:{stellen54:[{},{}]}},'flach'))
arten.add(atem56({wundSeit52:1},'keuchen'))
assert.deepEqual(arten,new Set(farben56))
assert(!atem56({burn:{stark:true}},'husten'))
assert(!atem56({blut51:{stellen54:[{}]}},'flach'))
assert(!kontakt56({ort:'hand',id:'pistol',material:'shield'}))
let zahl=0
for(const id of [...modelle,...Object.keys(MODULE)])for(const ladung of loadTypes(id)){
 const profil=profil53(id,ladung)
 const art=profil.pegel&&kontakt56({id,ladung,ort:'chest',zone:'torso',weight:.84})
 if(art)assert(bank.has('r56'+art+'0')&&profil.ton>0)
 if(['soft','gas','signal','smoke','emp','decoy','buoy','flash'].includes(ladung)||id==='taser')assert(!art)
 zahl++
}
assert.equal(zahl,620)
const alt=new Set([...Object.keys(rufe52),...Object.keys(rufe53),...Object.keys(rufe54),...Object.keys(rufe55)].map(k=>k.split('/')[2]))
const neu=new Set()
const e=newGame().enemies[0]
for(const satz of alt)for(const hp of [18,85])for(let i=0;i<7;i++){
 Object.assign(e,{hp,rufZeit52:i/10,burn:{stark:true,anchor:'chest'},impact:{last:{at:0}}})
 callGuard(e,satz,q=>{
  assert.equal(q.actor,e.id)
  if(alt.has(q.text))return
  for(const rolle of ['Wache','Streife','Wachleiter'])for(const bank of ['ruf56','ruf56b'])
   assert(rufe56[bank+'/'+rolle+'/'+q.text],q.text)
  neu.add(q.text)
 })
}
assert.deepEqual(neu,new Set(texte56))
assert.equal(neu.size,25)

assert.equal(Object.keys(rufe56).length,150)
callGuard({...e,burn:null},'Feuer!',q=>assert.equal(q.text,'Feuer!'))

// Tatsächliche Brandmeldung über Wirkung, Dienst und Textblase.
// Mehrfacher Kontakt startet im selben Schritt keinen zweiten Satz.
{
 const s=newGame(),e=s.enemies[0],meldungen=[]
 s.t=s.uiTime=8
 Object.assign(s.p,{x:17,z:63,yaw:0})
 Object.assign(e,{x:17,z:55,yaw:Math.PI,state:'combat',visible:true})
 for(const ort of ['chest','armL'])
  igniteTarget(s,e,{id:'flamer',serial:7},eyes(s.p),q=>meldungen.push(q),koerper(e,s.t)[ort],ort)
 const rufe=meldungen.filter(q=>q.type==='say')
 assert.equal(rufe.length,1)
 assert.equal(rufe[0].text,'Hilfe, ich brenne!')
 assert.equal(rufe[0].actor,e.id)
 assert.equal(rufe[0].pos.z,e.z)
}

const {cast}=await import('../actors.js')
const {expression}=await import('../dienst-gesichter.js')
const bilder=Object.fromEntries(['martin','lara','ted','diana'].map(k=>[k,{width:30,height:40}]))
const s=newGame('combat'),crew=cast(new THREE.Scene(),bilder,s)
crew.update(s,0,{gore:'uncut',blutmenge:1})
const r=crew.rigs[1]
const {lids,pupils,jaw,braueL,braueR}=r.mimic
function blick(details={},awake=1){
 const e={...s.enemies[1],...details}
 expression(r,e,2,awake,0,0)
 const werte=[lids.scale.y,pupils.position.y,pupils.position.x,jaw.rotation.x,braueL.position.y,braueR.rotation.z]
 assert(werte.every(Number.isFinite))
 return werte
}
const ruhe=blick()
blick({impact:{last:{zone:'head',kopf52:'schlaefe',at:1.8}}})
assert.notEqual(braueL.position.y,braueR.position.y)
blick({impact:{last:{zone:'head',kopf52:'stirn',at:1.8}}})
assert.equal(braueL.position.y,braueR.position.y)
const druck=blick({impact:{folgen55:[{druck:1,druckAt:1.94}]}})
assert(druck[0]<ruhe[0]&&druck[3]>ruhe[3])
const rauch=blick({burn:{stark:true,since:1.872,until:3}})
assert(rauch[0]<ruhe[0]&&rauch[3]>ruhe[3])
assert(blick({blut51:{stellen54:[{},{}]}})[1]<ruhe[1])
const hilfe=zone=>blick({behandlung:1.4,impact:{last:{zone,at:1.8}}})
assert(hilfe('armL')[2]<hilfe('armR')[2])
assert.deepEqual(blick(),ruhe)
assert.deepEqual(blick({behandlung:1.4,blut51:{stellen54:[{},{}]}},0),blick({},0))
console.log('100 Klänge, 25 Ursachen, 620 Modellbelegungen, 150 Rollenaufnahmen und Gesichtsausdrücke geprüft.')
