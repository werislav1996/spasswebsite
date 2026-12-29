// Standorte aus Kartenstand 1. Nur die direkt überlappenden Körper
// verschieben, im richtigen Raum und nur bei der ersten Wiederaufnahme.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {achse} from '../swiss-fahrzeugrahmen.js'
import {fahrwerk} from '../swiss-strassenantrieb.js'
import {stand} from '../space.js'

function muster(n){
 const s=newGame(false,'swiss'+n)
 s.difficulty='normal'
 assert.equal(s.kartenstand,1)
 assert.equal(s.sw.wegestand,1)
 delete s.sw.wegestand
 return s
}
function laden(s){
 const neu=lesen(JSON.stringify(s))
 assert(neu,s.op+' bei '+[s.p.x,s.p.z])
 assert.equal(neu.sw.wegestand,1)
 assert.equal(neu.sw.phase,s.sw.phase)
 assert.equal(neu.p.yaw,s.p.yaw)
 assert.equal(neu.p.y,s.p.y)
 const {x,z}=neu.p
 const zweite=lesen(JSON.stringify(neu))
 assert(zweite&&zweite.p.x===x&&zweite.p.z===z)
 return neu
}
function stelle(s,x,y,z,grenze){
 const alt=structuredClone(s)
 Object.assign(alt.p,{x,y,z})
 const neu=laden(alt),p=neu.p
 const d=Math.hypot(p.x-x,p.z-z)
 if(grenze){
  assert(!stand(alt,x,y,z,.312))
  assert(stand(neu,p.x,y,p.z,.32))
  assert(d>0&&d<=grenze+.001,neu.op+' Korrektur '+d)
 }else assert.equal(d,0)
 return neu
}
{
 const s=muster(10)
 for(const x of [143.1,144.23])stelle(s,x,0,97.8,1.8)
 stelle(s,144.23,0,103.5,0)
 assert(!stand(s,148,0,81))
 stelle(s,148,0,81,0) // Kein Umsetzen durch das geschlossene P2-Tor.
 console.log('Sortierhof · Südkiste, freier Gang, unverändertes P2-Tor')
}
{
 const s=muster(13)
 // Das schmale Stück früherer Schleusenboden liegt im neuen Gang.
 Object.assign(s.p,{x:24,y:36,z:7})
 assert(stand(s,24,36,7,.32))
 assert(laden(s).p.z>7.89)
 for(const z of [7.14,7.5,7.81])assert(stelle(s,24,36,z,.8).p.z>7.89)
 stelle(s,26.4,36,10.18,.5)
 stelle(s,-49.805,18,57.06,.1)
 stelle(s,24,36,6,0)
 assert(!stand(s,39,36,6))
 stelle(s,39,36,6,0)
 console.log('Sonnrain · Schleusenseite, Telefon, Mörser und Personalportal')
}
{
 const s=muster(11)
 stelle(s,562.56,6,-14.48,.6)
 stelle(s,562.15,6,-18.41,0)
 stelle(s,1226,6,3.2,0)
 console.log('Thun · Felsseite der Nische, Fahrbahn und Rasenkante')
}
{
 const m=karte('swiss11')
 for(const [x,z,befreit] of [[565.765,-16.76,true],[565.72,-16.81,false],[562.15,-18.41,false]]){
  const s=muster(11),v=s.sw.ride.flotte[0]
  s.sw.seat=s.sw.belegt='tank'
  Object.assign(v,{x,z,yaw:.49,turret:.63,state:'fahrt'})
  Object.assign(s.p,achse(v,0,-.48,.78),{yaw:.63})
  const neu=laden(s),tank=neu.sw.ride.flotte[0],dx=tank.x-x
  assert(Math.abs(neu.p.x-s.p.x-dx)<1e-6)
  assert.deepEqual(tank,{...JSON.parse(JSON.stringify(v)),x:tank.x})
  if(!befreit){
   assert.equal(dx,0,'Unveränderter Stand oder bereits in der alten Nische')
   continue
  }
  assert(dx>0&&dx<.1)
  for(let i=0;i<30;i++)fahrwerk(neu,m,tank,{z:1},1/60,()=>{})
  assert(tank.x>x+dx+.07,'Die Kette muss wieder frei rollen')
 }
 console.log('Thun · Kettenende zwischen Tunnelwand und Nische, zwei Gegenproben')
}
