import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {callGuard} from '../dienst-einsatz.js'
import {bank55,farben55,kontakt55,atem55,hilfe55,fall55} from '../audio/reaktion55.js'
import {rufe55} from '../audio/rufe55.js'
import {rufe54} from '../audio/rufe54.js'
import {rufe53} from '../audio/rufe53.js'
import {rufe52} from '../audio/rufe52.js'
import {texte55,fest55} from '../audio/rufwahl55.js'
import {modelle} from '../werkstatt-suche.js'
import {MODULE} from '../weapons.js'
import {loadTypes} from '../munition.js'
import {profil53} from '../reaktionsprofil53.js'

const bank=new Map()
bank55({createBuffer(n,length,hz){
 assert(n===1&&hz===32000)
 const pcm=new Float32Array(length)
 return {getChannelData:()=>pcm}
}},bank)
assert.equal(bank.size,80)
assert.equal(farben55.length,20)
const signaturen=new Set()
for(const art of farben55)for(let take=0;take<4;take++){
 const name='r55'+art+take
 const pcm=bank.get(name).getChannelData(0)
 assert(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<.62),name)
 assert(pcm[0]===0&&pcm.at(-1)===0,name)
 assert(pcm.reduce((n,x)=>n+x*x,0)/pcm.length>.0005,name)
 signaturen.add(pcm.slice(320,405).join())
}
assert.equal(signaturen.size,80)
const arten=new Set()
for(const q of [
 {material:'visor'}, {material:'plate'}, {helm:true}, {explosive:true}, {pellets:5},
 {ort:'hand'}, {zone:'leg'}, {ort:'abdomen'}, {}
])arten.add(kontakt55({ort:'chest',zone:'torso',id:'pistol',...q}))
for(const boden of ['metal','tile','concrete','wood','filz','earth','wet','snow'])arten.add(fall55(boden))
for(const aktion of ['treat','bandaged','doused','quench'])arten.add(hilfe55(aktion))
arten.add(atem55({burn:{stark:true}},'husten'))
arten.add(atem55({impact:{spuren:[{},{}]}},'flach'))
assert.deepEqual(arten,new Set(farben55))
assert(!atem55({impact:{spuren:[{}]}},'flach'))
assert(!kontakt55({ort:'hand',id:'pistol',material:'shield'}))
let zahl=0
for(const id of [...modelle,...Object.keys(MODULE)])for(const ladung of loadTypes(id)){
 const profil=profil53(id,ladung)
 const art=profil.pegel&&kontakt55({id,ladung,ort:'chest',zone:'torso'})
 if(art)assert(bank.has('r55'+art+'0')&&profil.ton>0)
 if(['soft','gas','signal','smoke','emp','decoy','buoy','flash'].includes(ladung)||id==='taser')assert(!art)
 zahl++
}
assert.equal(zahl,620)
const alt=new Set([...Object.keys(rufe52),...Object.keys(rufe53),...Object.keys(rufe54)].map(k=>k.split('/')[2]))
const neu=new Set()
const e=newGame().enemies[0]
for(const satz of [...alt,...fest55])for(const hp of [18,85])for(let i=0;i<7;i++){
 Object.assign(e,{hp,rufZeit52:i/10})
 callGuard(e,satz,q=>{
  assert.equal(q.actor,e.id)
  if(alt.has(q.text))return
  for(const rolle of ['Wache','Streife','Wachleiter'])for(const bank of ['ruf55','ruf55b'])
   assert(rufe55[bank+'/'+rolle+'/'+q.text],q.text)
  neu.add(q.text)
 })
}
assert.deepEqual(neu,new Set(texte55))
assert.equal(neu.size,20)
console.log('80 unterschiedliche Klänge, 20 Quellen, 620 Modellbelegungen, 20 neue Sätze und 120 Rollenaufnahmen geprüft.')
