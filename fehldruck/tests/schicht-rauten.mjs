// Ergänzung zu zweite-schicht.mjs. Hier zählt allein der Weg der Raute,
// ohne Gefecht oder Kartenkenntnis. Die echten Fahrten prüfen beide Routen.
import assert from 'node:assert/strict'
import {newGame,focus} from '../mission.js'
import {schichtZiel,schichtPending,schichtAktion} from '../schicht-weg.js'
import {assignmentPoint} from '../assignments.js'
import {move,eyes,dist,face,point} from '../space.js'

for(const [op,start,flags,erwartet] of [
 ['bahnhof',null,{},['billet','gepaeck','fach','perron']],
 ['bahnhof',[36.98,0,59.14],{billet:true},['gepaeck','fach','perron']],
 ['hotel',null,{},['buch','hotelLift']],
 ['hotel',[24,5,25.6],{buch:true,hotelLift:true},['linse','antenne']],
 ['hotel',[21,5,30.32],{buch:true,hotelLift:true,linse:true,laraWeg:true},['antenne']],
 ['server',null,{},['strom','kaltB','bankrot']],
 ['server',[31,0,10],{strom:true,kaltA:true},['bankrot']],
 ['zug',null,{},['post','luke','bremse','brief']],
 ['sturm',null,{},['stromkai','ketteA','praege','original']],
 ['sturm',[54,10,65],{stromkai:true,ketteA:true,seefunk:true},['original']],
 ['villa',null,{},['loge','buchwand','satzkasten','ausgabe']],
 ['villa',[47,0,45],{loge:true,presseWeg:true},['satzkasten','ausgabe']],
 // Auch die ersten Pflichtziele nach den freiwilligen Umwegen sind erreichbar.
 ['sturm',[34.6,0,48.65],{stromkai:true,kaiRelais:true},['ketteA']],
 ['sturm',[49.8,10,61.62],{stromkai:true,ketteA:true,bordweste:true},['seefunk']],
 ['sturm',[49.8,10,61.62],{stromkai:true,ketteA:true,bordweste:true,seefunk:true},['original']],
 ['hotel',[45.94,10,13],{buch:true,hotelLift:true,linse:true,espresso:true},['antenne']],
 ['villa',[25.14,0,14.27],{loge:true,korrektur:true},['buchwand']],
 ['villa',[25.14,0,14.27],{loge:true,presseWeg:true,korrektur:true},['buchwand']],
 ['villa',[25.14,0,14.27],{loge:true,buchwand:true,korrektur:true},['satzkasten']]
]){
 const s=newGame(false,op),p=s.p,erreicht=[]
 if(start)[p.x,p.y,p.z]=start
 Object.assign(s.flags,flags)
 if(start){s.t=20;s.actionAt=Object.fromEntries(Object.keys(flags).map(k=>[k,0]))}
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
  const u=p.x+.05*dx/r,v=p.z+.05*dz/r
  move(s,p,.05*dx/r,.05*dz/r,.32)
  assert(Math.hypot(u-p.x,v-p.z)<.0001,op+' · Wandkontakt bei '+[p.x,p.z]+' auf dem Weg zu '+ziel)
 }
 assert.deepEqual(erreicht,erwartet,op+' · '+schichtZiel(s)[0]+' bei '+[p.x,p.y,p.z].join('/'))
}
// Die Lichtschranke hält eine offene Schnellspur frei. Wer vor dem
// geschlossenen Blatt steht, muss bis hinter die Pfosten geführt werden.
const starts=[
 [59.25,31.46,'Rechts'],[52.35,33,'Links'],[57.25,31.46,'Rechts'],
 [55.5,39,'Links'],[56,43.65,'Links'],[57.42,37.12,'Rechts'],[54.98,37.2,'Links'],
 [52.78,34,'Links'],[54.8,43.61,'Links'],[52.5,42,'Links'],[57,42.53,'Rechts'],
 [57.5,39,'Rechts'],[56.8,39,'Links'],[54.5,41,'Links'],[58.2,38.2,'Rechts']
]
for(const klappe of [0,1])for(const [x,z,seite] of starts){
 const s=newGame(false,'server'),p=s.p
 s.flags.bankrot=true;s.klappe=klappe
 Object.assign(p,{x,z})
 if(klappe&&x===55.5)assert.deepEqual(schichtZiel(s)[1],[52.5,1.22,37.55])
 for(let i=0;i<650&&p.z>26.6;i++){
  const [text,[X,,Z]]=schichtZiel(s)
  if(klappe&&p.z>=31)assert(text.startsWith(seite+' am Schott vorbei'),text)
  const dx=X-p.x,dz=Z-p.z,f=Math.max(1,Math.hypot(dx,dz)/.042)
  const u=p.x+dx/f,v=p.z+dz/f
  move(s,p,dx/f,dz/f,.32)
  assert(Math.hypot(u-p.x,v-p.z)<.0001,'Streift Hindernis ab '+[x,z,klappe]+' bei '+[p.x,p.z])
 }
 assert(p.z<=26.6,'Schott bei '+x+' / '+z+' endet auf '+p.x+' / '+p.z)
 Object.assign(p,{x:57.5,z:30.3})
 assert.match(schichtZiel(s)[0],/Laderampe/,'Hinter dem Schott nicht zurückschicken')
}
console.log('Zwölf Wege nach Zielraute, sieben Rückwege und '+starts.length*2+' Anläufe am offenen und geschlossenen Schott ohne Wandkontakt bestanden.')
