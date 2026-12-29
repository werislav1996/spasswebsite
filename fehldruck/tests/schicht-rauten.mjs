// Ergänzung zu zweite-schicht.mjs. Hier zählt allein der Weg der Raute,
// ohne Gefecht oder Kartenkenntnis. Die echten Fahrten prüfen beide Routen.
import assert from 'node:assert/strict'
import {newGame,focus} from '../mission.js'
import {schichtZiel,schichtPending,schichtAktion} from '../schicht-weg.js'
import {assignmentPoint} from '../assignments.js'
import {move,eyes,dist,face,point} from '../space.js'

for(const [op,start,flags,erwartet] of [
 ['bahnhof',null,{},['billet','gepaeck','fach','perron']],
 ['hotel',null,{},['buch','hotelLift']],
 ['hotel',[24,5,25.6],{buch:true,hotelLift:true},['linse','antenne']],
 ['server',null,{},['strom','kaltB','bankrot']],
 ['server',[31,0,10],{strom:true,kaltA:true},['bankrot']],
 ['zug',null,{},['post','luke','bremse','brief']],
 ['sturm',null,{},['stromkai','ketteA','praege','original']],
 ['sturm',[54,10,65],{stromkai:true,ketteA:true,seefunk:true},['original']],
 ['villa',null,{},['loge','buchwand','satzkasten','ausgabe']],
 ['villa',[47,0,45],{loge:true,presseWeg:true},['satzkasten','ausgabe']]
]){
 const s=newGame(false,op),p=s.p,erreicht=[]
 if(start)[p.x,p.y,p.z]=start
 Object.assign(s.flags,flags)
 s.enemies=[]
 if(op==='bahnhof')s.gepaeckZeit=90
 for(let i=0;i<6000&&erreicht.length<erwartet.length;i++){
  s.t+=.02
  for(const k of schichtPending(s)){
   const b=point(assignmentPoint(s,k))
   if(dist(p,b)>2.7)continue
   p.yaw=face(p,b);p.pitch=Math.atan2(b.y-eyes(p).y,dist(p,b))
   if(focus(s)?.key===k){schichtAktion(s,k,()=>{});erreicht.push(k);break}
  }
  const [,ziel]=schichtZiel(s)
  if(!ziel)break
  const [x,,z]=ziel,dx=x-p.x,dz=z-p.z,r=Math.hypot(dx,dz)
  if(r<.04)break
  move(s,p,.05*dx/r,.05*dz/r,.32)
 }
 assert.deepEqual(erreicht,erwartet,op+' · '+schichtZiel(s)[0]+' bei '+[p.x,p.y,p.z].join('/'))
}
console.log('Zehn Wege nach Zielraute durch alle sechs Kapitel bestanden.')
