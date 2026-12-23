// Gezielte Stand- und Blickproben. Vollständige Wege und die drei
// Aufnahmen im Spielfluss prüft swiss-meggen-lauf.mjs.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {swissSound} from '../swiss-kulisse-ton.js'
import {etappe} from '../swiss-auftrag.js'
import {aufgabe} from '../swiss-einsatz.js'
import {lesen} from '../swiss-lauf.js'
import {angle,dist,eyes,face,stand} from '../space.js'

const m=karte('swiss04'),dt=1/120
const bild=(name,index)=>m.motive.filter(b=>b.raum===name)[index]
function probe(name,x,z,erwartet,{y=12,dx=0,dy=0,index=0}={}){
 const s=newGame(false,m.id),b=bild(name,index),a=s.p
 s.difficulty='normal'
 assert(stand(s,x,y,z,.32),[name,x,y,z].join(' '))
 Object.assign(a,{x,y,z,yaw:face({x,z},b)+dx})
 a.pitch=Math.atan2(b.y-eyes(a).y,dist(a,b))+dy
 const ereignisse=[],emit=e=>ereignisse.push(e)
 etappe(s,m)
 if(erwartet)assert.equal(aufgabe(s)[0],'Originalaufnahme sichern')
 step(s,{},dt,emit)
 assert.equal(s.sw.evidence,erwartet,[name,x,y,z,dx,dy].join(' '))
 if(erwartet){
  assert.equal(s.sw.belegort,name)
  assert.match(aufgabe(s)[0],/^Badesteg/)
  const raw=JSON.stringify(s),geladen=lesen(raw)
  assert.equal(geladen.sw.belegort,name)
  step(geladen,{},dt,emit)
  const alt=JSON.parse(raw)
  delete alt.sw.belegort
  assert(lesen(JSON.stringify(alt)).sw.evidence)
  alt.sw.belegort='Badesteg'
  assert.equal(lesen(JSON.stringify(alt)),null)
 }
 assert.equal(ereignisse.filter(e=>e.name==='camera').length,+erwartet)
 assert.equal(ereignisse.filter(e=>e.text==='Original gesichert · zum Badesteg'&&e.motiv?.raum===name).length,+erwartet)
 return s
}
for(const [name,x,z] of [['Schnitt',9,2.5],['Regie',10.35,8.14],['Aufnahmeraum',18,8.5]]){
 probe(name,x,z,true)
 probe(name,x,z,false,{dx:Math.PI})
}
probe('Regie',7.01,7.69,false,{index:1})
probe('Aufnahmeraum',23.32,8.03,false)
probe('Aufnahmeraum',16.52,4.2,false)
probe('Aufnahmeraum',18,7,false,{y:8})
for(const sign of [-1,1]){
 probe('Aufnahmeraum',18,8.5,true,{dx:sign*.488})
 probe('Aufnahmeraum',18,8.5,false,{dx:sign*.492})
 probe('Aufnahmeraum',18,8.5,true,{dy:sign*.388})
 probe('Aufnahmeraum',18,8.5,false,{dy:sign*.392})
}
// Quer am Rednerpult vorbei, ohne es anzusehen.
const sprint=probe('Aufnahmeraum',18,8.5,false,{dx:-Math.PI/2})
const start={...sprint.p}
for(let i=0;i<32;i++)step(sprint,{z:1,sprint:true,dx:angle(-sprint.p.yaw)},dt)
assert(dist(start,sprint.p)>1&&sprint.p.sprinting&&!sprint.sw.evidence)
console.log('Bühne, Regie und Schnitt, Gegenrichtung, Etage, Tür, Rückseiten, Sprint, Winkel, einmaliger Hinweis und Ton, alter und neuer Stand.')

// Die eingeschaltete Sendung bleibt für den ersten Besuch oben erhalten.
// Gemessen wird die Ansteuerung der Quellen vor dem WebAudio-Raummischer.
const s=newGame(false,m.id),history=new Map(),dialog=[]
function hoeren(x,y,z){
 Object.assign(s.p,{x,y,z})
 const quellen={}
 swissSound(s,history,k=>{dialog.push(k);return true},(k,ort,v)=>quellen[k]={ort,v},()=>{},true)
 return quellen
}
const wald=hoeren(-56,4,-41),garage=hoeren(4.52,0,11.57),wasch=hoeren(15,0,8.25)
assert.equal(wasch.belt.ort.type,'waschturm')
assert.equal(garage.quayWater.v,0)
assert(!dialog.includes('swissNachricht'))
hoeren(3.41,4,9.94)
hoeren(3.41,4,9.94)
assert.equal(dialog.filter(k=>k==='swissNachricht').length,1)
const ufer=hoeren(6,0,63),steg=hoeren(-12.68,0,84.51)
assert(wald.quayWater.v<ufer.quayWater.v&&ufer.quayWater.v<steg.quayWater.v)
console.log('TV einmal im Wohnzimmer, Waschmaschine am Turm, Wasser Wald / Ufer / Steg',...[wald,ufer,steg].map(q=>q.quayWater.v))
const decke=m.solids.find(b=>b.kind==='sroof'&&b.y>11&&b.y<12&&Math.abs(13.9-b.x)<b.w/2&&Math.abs(8.5-b.z)<b.d/2)
assert(decke.belag>0&&decke.belag<decke.h&&Math.abs(decke.y+decke.h/2-12)<1e-6)
console.log('Galeriedecke unter dem Regieparkett, Belag in mm',decke.belag*1000)
