import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {active,injure} from '../combat.js'
import {igniteTarget,advanceEffects} from '../wirkung.js'
import {weaponStep} from '../dienst-sturz.js'
import {koerper} from '../impact-pose.js'
import {restore} from '../save.js'
import {stand53} from '../spritzer-bestand53.js'
import {brandzone55,brandstoff55,daempfung55} from '../brandstoff55.js'
import {aufwirbeln55} from '../druckteile55.js'
import {aufstellung53} from '../trefferhof53.js'

const dt=1/120,stumm=()=>{}
{
 const s=newGame(false,'tower'),e=s.enemies[1]
 s.t=s.uiTime=4
 Object.assign(e,{x:16,y:0,z:21,yaw:Math.PI,vest:0,direction:-1})
 Object.assign(s.p,{x:16,y:0,z:26,yaw:0})
 assert.equal(brandzone55(e,'chest',2),'armL')
 assert.equal(brandzone55(e,'legR',2),'legL')
 const material=new Set(['legR','armL','chest'].map(z=>brandstoff55(e,z)))
 material.add(brandstoff55({...e,helmetOff:true},'head'))
 material.add(brandstoff55({...e,vest:12},'chest'))
 assert.equal(material.size,5)
 igniteTarget(s,e,{id:'flamer',hand:'R',load:'normal',serial:4},s.p,stumm,koerper(e,s.t).chest,'chest')
 assert.equal(daempfung55(s,e),1)
 for(let i=0;i<100;i++){
  s.t+=dt;s.uiTime=s.t
  advanceEffects(s,dt,stumm,active,injure,stumm)
  weaponStep(s,e,dt,stumm)
  if(i===15)assert(!e.zeug51?.length)
  if(i===45)assert.deepEqual(e.zeug51.map(q=>q.art),['tasche'])
 }
 assert.deepEqual(e.zeug51.map(q=>q.art),['tasche','fetzen'])
 assert(e.zeug51.every(q=>q.glutBis52>s.t))
 const geladen=restore(stand53(s),s.op)
 assert(geladen)
 assert.deepEqual(geladen.enemies[1].zeug51,e.zeug51)
 const helfer=s.enemies[0]
 Object.assign(helfer,{hilftBrand:e.id,loeschenSeit:s.t-.3})
 assert(daempfung55(s,e)<.5)
 delete helfer.hilftBrand
 assert.equal(daempfung55(s,e),1)
 Object.assign(e.impact,{posture:'roll',rollUntil:s.t+.04})
 assert(daempfung55(s,e)<.3)
 e.burn.strahlBis=s.t+.1
 assert.equal(daempfung55(s,e),1)
}
for(const material of ['wood','glass','metal','concrete']){
 const s=aufstellung53(newGame('combat'),{id:'pistol',ladung:'normal',distanz:6,haltung:'deckung',material,anzahl:1,tempo:1,ziel:'chest'})
 const {x,z}=s.platten55[0],p={x,y:.64,z:z+.48}
 const huelse={x,y:.64,z:z-.48,dx:0,dy:0,dz:0,turn:0,kind:'case',life:1}
 const frei={...huelse,z:z+.8},geschoss={...frei,schuss:true}
 aufwirbeln55(s,p,2,[[huelse,frei,geschoss]])
 assert.equal(huelse.dz,0,material)
 assert.equal(geschoss.dz,0)
 assert(frei.dz>0&&frei.dy>0)
}
console.log('5.5 · 5 Materialien, Ausbreitung, Abwurf, Löschen, Spielstand und 4 Druckbarrieren')
