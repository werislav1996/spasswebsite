// Sichtprobe auf den fahrenden Produktionsleiter vor der Raststätte.
// Nur Blickbefehle an step(). Die Bildmitte muss die Karosserie tatsächlich
// zuerst treffen. Auch eine Scheibe wird bei dieser Probe nicht übersprungen.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {fahrtBlick} from '../swiss-fahrt.js'
import {angle,clamp,dist,eyes,face,len,vec,wall} from '../space.js'
import {steuern} from './swiss-fahrer.mjs'

const map=karte('swiss03'),dt=1/120,r=x=>+x.toFixed(3)
const ort=p=>[r(p.x),r(p.y),r(p.z)]
for(const [tempo,ufer,fuss] of [[29.4,false,false],[29.4,true,false],[34.4,false,true]]){
 const s=newGame(false,map.id)
 s.difficulty='normal'
 const w=s.sw.konvoi.find(q=>q.id==='swiss03/kolonne'),auto=s.sw.ride.flotte[0]
 const blick=()=>fahrtBlick(s,map)||{...eyes(s.p),yaw:s.p.yaw,pitch:s.p.pitch}
 const bilder=[]
 let fenster=0,lang=0,beleg
 function tick(i){
  const dreht=fuss?!s.sw.seat:s.sw.seat==='car1'&&dist(w,map.nodes.Aussenring)<24
  if(dreht){
   const b=blick()
   i.dx=clamp(angle(face(b,w)-b.yaw),-.031,.031)
   i.dy=clamp(Math.atan2(w.y+1.23-b.y,dist(b,w))-b.pitch,-.021,.021)
  }
  step(s,i,dt)
  assert.equal(s.mode,'play')
  if(!dreht||w.speed<5||w.escaped||w.gone||!w.hp)return
  const b=blick(),h=wall(s,b,vec(b.yaw,b.pitch),len(b,w)+4)
  if(h.body?.fahrzeug!==w.id){fenster=0;return}
  lang=Math.max(lang,++fenster)
  if(fuss&&process.argv[2]&&[1,35,70,105,135].includes(fenster))bilder.push(structuredClone(s))
  const abstand=dist(w,map.nodes.Aussenring)
  if(!beleg||(fuss?dist(b,w)<beleg.entfernung:abstand<beleg.zumRing)){
   beleg={zeit:r(s.t),auge:ort(b),wagen:ort(w),tempo:r(w.speed),entfernung:r(dist(b,w)),zumRing:r(abstand),
    blickGrad:r(angle(b.yaw-auto.yaw)*180/Math.PI),erstkontakt:ort(h.at)}
  }
 }
 steuern(s,map,tick,ufer,{tempo,ziele:[]})
 assert(s.sw.passed.car1&&!s.sw.seat)
 if(fuss)for(let j=0;j<180;j++)tick({})
 if(fuss&&process.argv[2])writeFileSync(process.argv[2],JSON.stringify(bilder))
 console.log(JSON.stringify({id:w.id,tempo,ufer,fuss,beleg,durchgehend:r(lang*dt)}))
 assert(lang>=30,'Keine Viertelsekunde freier Blick auf die fahrende Kolonne')
}
