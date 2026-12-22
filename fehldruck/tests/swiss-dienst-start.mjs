import {newGame,step} from '../mission.js'
import {len,clear,angle,face,eyes} from '../space.js'
import {writeFileSync} from 'node:fs'
// Reine Beobachtung mit neutraler Eingabe. Das optionale erste Argument ist
// der Pfad des Platzprotokolls mit vollständigen Messpunkten.
const rund=q=>Math.round(q*100)/100
const daten=[]
for(let n=1;n<=12;n++){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0'));s.difficulty='normal'
 const z=s.enemies.filter(e=>!e.sw.reserve&&!e.board),beginn=z.map(e=>({...e})),aufnahmen=[],maximum=z.map(()=>0)
 for(const sek of [0,15,30,60]){
  for(let j=0;j<(sek===60?30:sek===0?0:15)*120&&s.mode==='play';j++){
   step(s,{},1/120)
   for(let k=0;k<z.length;k++)maximum[k]=Math.max(maximum[k],len(z[k],beginn[k]))
  }
  const leute=z.map((e,i)=>({
   id:e.posten,status:e.state,taetigkeit:e.sw.arbeit,ablauf:e.sw.dienst?.pose,geraet:e.sw.gerät,
   ziel:e.route.at(-1)||e.sw.blick,ort:[e.x,e.y,e.z].map(rund),blick:rund(e.yaw),weg:len(e,beginn[i]),maximum:maximum[i],
   sichtbar:len(s.p,e)<=15&&Math.abs(angle(face(s.p,e)-s.p.yaw))<=Math.PI/4&&clear(s,eyes(s.p),eyes(e),.03,true),
   schusslinie:len(s.p,e)<=15&&Math.abs(angle(face(s.p,e)-s.p.yaw))<=Math.PI/4&&clear(s,eyes(s.p),eyes(e))
  }))
  aufnahmen.push({t:rund(s.t),modus:s.mode,lp:s.p.hp,entdeckt:s.stats.detections,alarm:s.stats.alarms,inSicht:leute.filter(q=>q.sichtbar).map(q=>q.id),unterwegs:maximum.filter(d=>d>1).length,bewegt:leute.filter(q=>q.weg>1).length,leute})
 }
 daten.push({n,aufnahmen})
 console.log(n,aufnahmen[0].inSicht,aufnahmen.at(-1).t,aufnahmen.at(-1).bewegt,z.length)
}
console.log('Bewegt nach 60 Sekunden',daten.reduce((n,q)=>n+q.aufnahmen.at(-1).bewegt,0))
console.log('Über 1 m im Zeitfenster',daten.reduce((n,q)=>n+q.aufnahmen.at(-1).unterwegs,0))
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(daten))
