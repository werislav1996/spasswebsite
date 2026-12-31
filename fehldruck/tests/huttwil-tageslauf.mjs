// Ortszeit, zyklische Spielzeit und das gemeinsame Lichtmodell.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {spieluhr,sonne,ortszeit,ziffern,himmel} from '../huttwil/tageslauf.js'
import {tageslicht} from '../huttwil/atmosphaere.js'

const uhr=spieluhr(),licht=tageslicht(THREE)
const nahe=(x,y)=>assert(Math.abs(x-y)<1e-7,x+' ≠ '+y)
const ort=(m,t,h)=>ortszeit(Date.UTC(2026,m-1,t,h,30))
assert.deepEqual(ort(3,29,0),{stunde:1.5,tag:88,zone:1})
assert.deepEqual(ort(3,29,1),{stunde:3.5,tag:88,zone:2})
assert.equal(ort(10,25,0).stunde,2.5)
assert.equal(ort(10,25,1).stunde,2.5)
assert.equal(ort(12,31,23).tag,1)
const l=licht.uniforms
for(let h=0;h<24;h+=.125){
 const [x,y,z]=sonne(h)
 nahe(Math.hypot(x,y,z),1)
 if(h===8)assert(x>0&&y>0)
 if(h===19)assert(x<0&&y>0)
 if(h===13)assert(y>.8&&z>.3)
 if(h===0)assert(y<0)
 assert.equal(ziffern(h),ziffern(h+24))
}
uhr.stellen('lauf',23.5,'klar',true)
nahe(uhr.tick(75).stunde,0)
nahe(uhr.tick(3600).stunde,0)
uhr.stellen('ch',0,'klar')
assert.equal(ziffern(uhr.tick(0,Date.UTC(2026,6,19,21,15)).stunde),'23:15')
uhr.stellen('fest',10+11/60+23/3600,'klar')
const fest=uhr.tick(145)
assert.equal(ziffern(fest.stunde),'10:11')
licht.setze(fest)
nahe(l.zeiger.value.x/(2*Math.PI),fest.stunde/12)
nahe(l.zeiger.value.y/(2*Math.PI),11/60+23/3600)
nahe(l.zeiger.value.z/(2*Math.PI),23/60)
uhr.stellen('fest',13,'regen')
const halb=uhr.tick(1.8)
nahe(halb.regen,.43)
nahe(halb.nass,.5)
uhr.stellen('fest',13,'schnee')
nahe(uhr.tick(0).regen,halb.regen)
assert.equal(uhr.tick(4).decke,1)
uhr.stellen('fest',23,'gewitter',true)
assert(uhr.tick(5.62).blitz>.8)
assert.equal(uhr.tick(0,0,true).blitz,0)
const namen=new Set()
uhr.stellen('lauf',0,'auto',true)
for(let i=0;i<3600;i++){
 const s=uhr.tick(1)
 namen.add(s.name)
 for(const k of ['nacht','direkt','rot','blitz','wolken','nass','decke','regen','schnee','wind','dunst']){
   assert(s[k]>=0&&s[k]<=1,k)
 }
 if(s.stunde<4||s.stunde>22.5)assert(s.nacht>.97&&s.direkt===0)
 if(s.stunde>9&&s.stunde<18)assert(s.nacht===0&&s.direkt>.1)
 licht.setze(s)
 for(const v of Object.values(l))assert(v.value.toArray().every(Number.isFinite))
}
assert.deepEqual(namen,new Set(Object.keys(himmel).filter(k=>k!=='auto')))
console.log('24 Stunden, Ortszeit in beiden Zeitumstellungen, Zifferblätter und alle sechs Wetterlagen OK')
