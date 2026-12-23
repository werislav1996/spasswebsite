// Ausgabe 5 hatte in Kloten weder die zweite Besetzung noch die heutigen
// Laufzettel des Vorfelds. Nur exakt bekannte Schichten umstellen.
import {posten} from './swiss-dienstplan.js'
import {planeDienst} from './swiss-schicht.js'
import {untergrund} from './swiss-karte.js'

const arbeitsplatz={
 21:['sichern',null],22:['sichern',null],25:['lesen','liste'],26:['sichern',null],
 28:['prüfen','bund'],29:['prüfen','bund'],30:['sichern',null],31:['sichern',null,286,197],
 32:['prüfen','bund'],33:['prüfen','bund'],34:['lesen','liste'],35:['lesen','liste']
}
function vorfeld(s,m){
 let i=0
 for(const plan of posten[2].flat())for(let k=0;k<plan.rollen.length;k++,i++){
  const alt=arbeitsplatz[i]
  if(!alt)continue
  const e=s.enemies[i],d=e?.sw?.dienst,r=e?.sw?.runde
  if(e?.id!==i||!d||e.sw.arbeit!==plan.arbeit||e.sw.wache!==k||d.pose!==alt[0]||e.sw.gerät!==alt[1])continue
  if(alt.length===2?r!=null:r?.x!==alt[2]||r.y!==0||r.z!==alt[3])continue
  const neu={id:i,home:e.home,sw:{wache:k,gerät:plan.gerät||({radio:'funk',foreman:'liste',breach:'bund'})[e.sw.rolle]||null,blick:e.sw.blick}}
  planeDienst(neu,m,plan,true,false)
  d.pose=neu.sw.dienst.pose
  e.sw.gerät=neu.sw.gerät
  e.sw.runde=neu.sw.runde??null
 }
}
// Die Fahrbahn liegt am Portal zwei und an der Ausfahrt einen Meter höher.
// Lediglich das alte Höhenband am unveränderten Knoten darf mitwandern.
function mittelland(s,m){
 const felder=[['Tunnelportal',10],['Ausfahrt',2]]
 const anheben=p=>{
  if(!p||![p.x,p.y,p.z].every(Number.isFinite))return
  for(const [ort,alt] of felder){
   const a=m.nodes[ort]
   if(Math.abs(p.y-alt)>.16||Math.hypot(p.x-a.x,p.z-a.z)>4)continue
   const y=untergrund(m,p.x,p.z,a.y)
   if(Math.abs(y-a.y)<.16)p.y=y
  }
 }
 if(!s.sw.seat&&!s.p.motion&&!s.transit)anheben(s.p)
 for(const e of s.enemies)if(e?.hp&&!e.board&&!e.escaped){anheben(e);anheben(e.home)}
}
export function frueherDienst(s,m){
 const q=s.sw
 if(s.waffenstand!==5||q.bau!==2||q.besetzung!==undefined||q.ausbau!==undefined||!Array.isArray(s.enemies))return
 if(q.n===2)vorfeld(s,m)
 if(q.n===3&&q.strasse===undefined)mittelland(s,m)
}
