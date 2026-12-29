import assert from 'node:assert/strict'
import {nah,probe} from './animationsprobe.mjs'
import {seite} from './serienprofil.mjs'

const k=seite('k31')
k(78,17,false)
for(const z of [53,57,62,94])k(z,17)
assert(k(-16,17,true,1)>55)
const sks=seite('sks')
sks(-110,-66)
sks(-155,-66,false)
sks(-519,34)
for(const id of ['sks','k31'])seite(id,{magazine:'long',optic:'scope'})(-115,-102)
const garand=seite('garand')
garand(-345,37)
garand(-489,37,false)
garand(-657,-15)
const mosin=seite('mosin')
assert(mosin(-16,14,true,1)>60)
assert(Math.abs(mosin(-643,-10))<Math.abs(mosin(-212,-10)))
const stg=seite('stg44')
stg(-337,42)
stg(-484,42,false)
stg(-334,-16)
stg(-404,-16,false)
const ppsh=seite('ppsh')
ppsh(-413,32)
ppsh(-413,-8,false)
// Durch ein echtes Loch ist der Lauf sichtbar. Der Nachbarsteg sitzt aussen.
assert(Math.abs(ppsh(-298,13))<16)
assert(Math.abs(ppsh(-284,13))>23)
seite('ppsh',{magazine:'drum'})(-413,32)
const m=seite('thompson')
m(-207,31)
m(-210,31,false)
m(-255,-88)
seite('thompson',{support:'none'})(-255,-88,false)
const mp=seite('mp40')
mp(-342,-9)
mp(-302,-9,false)
const skorpion=seite('vz61')
for(const s of [-1,1])assert(Math.abs(skorpion(-17,10,true,s))>32)
const stgw=seite('stgw57')
stgw(-295,-41)
stgw(-557,54)
for(const support of ['none','bipod']){
 const p=probe('stgw57',60,{support})
 p.draw()
 const fuss=p.b.getObjectByName('Stützfuss')
 assert(fuss.rotation.x<-2.9)
 p.w.brace=1
 p.draw()
 if(support==='bipod')nah(fuss.rotation.x,-1.21)
 else assert(fuss.rotation.x<-2.9)
}
// Griff und Hülse fahren gemeinsam zurück. Keine zusätzliche, unbewegliche
// Griffattrappe bleibt an der alten Position stehen.
for(const id of ['vz61','mosin','k31','sks']){
 const p=probe(id,120)
 p.draw()
 const s=p.b.getObjectByName('slide')
 const start=s.position.z
 if(id==='vz61'||id==='mosin')assert.equal(s.getObjectByName('Ladegriff').parent,s)
 p.step({pressed:true})
 p.until(()=>s.position.z>start+15)
 p.until(()=>s.position.z<start+1)
 assert.equal(p.shots().length,1)
}
console.log('Zehn historische Serienmodelle · Profile, Kontakt, Griffwechsel, Stütze und Verschlüsse geprüft')
