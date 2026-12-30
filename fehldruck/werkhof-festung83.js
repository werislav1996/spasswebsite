// Ein Bauplan für Körper, Trefferstrahlen und Darstellung. Die Wachen
// behalten ihre Laufgassen an den Treppen und zu den drei Dachstationen.
import {hqEtagen,hqHoehe} from './werkhof-haus82.js'

export function ausstattung({teil,dach,ramps,rails}){
 const metall=(art,x,z,w,d,h,y=0)=>teil(art,x,z,w,d,h,y,'metal')
 function bruch(art,x,z,w,d,h,y,feste=100){
  return Object.assign(metall(art,x,z,w,d,h,y),{feste,neu83:true})
 }
 function schutz(stufe,x,z,w,d,h,y){
  // Schutzplatten fahren innerhalb bestehender Wand- und Brüstungssockel
  // hoch. Kein nachträglicher Einbau trennt den Spieler von seinem Posten.
  metall('ausbau',x,z,w,d,h,y).abAusbau=stufe
 }
 for(const a of [-1,1]){
  const x=a*7.69
  metall(a<0?'empfang':'sicherung',x,3.65,.42,2.5,1.18)
  metall('spind',x,10.45,.42,2.25,1.19)
  const eins=hqEtagen[1],zwei=hqEtagen[2]
  metall(a<0?'sanitaet':'munition',x,3.47,.42,2.76,1.94,eins)
  metall(a<0?'werkmann':'notstrom',x,10.54,.42,2.3,1.23,eins)
  metall('rack',x,7,.42,2.4,2.74,zwei)
  // Seitliche Rauchschürzen neben den Brückenzugängen. Die Durchgänge
  // liegen innen, der für schwere Gegner nötige Meter bleibt immer offen.
  bruch('schott',a*5.04,4.82,1,.14,2.7,eins,120)
  bruch('schott',a*5.04,9.26,1,.14,2.7,eins,120)
  for(let i=0;i<3;i++){
   bruch('leuchte',1.27*a,7,.18,4.7,.17,hqEtagen[i]+3.4,34)
  }
  for(const j of [-1,1]){
   schutz(1300,a*12.83,7+j*6.5,.27,1.94,.38,hqHoehe+.78)
   schutz(1300,a*7.4,7+j*10.83,3.9,.27,.38,hqHoehe+.78)
   schutz(1700,a*5.35,7+j*6,1.47,.26,.72,.78)
   schutz(1700,a*8,7+j*3.62,.29,1.78,.55,eins+.92)
   schutz(2200,a*8,7+j*3.62,.29,2.42,.89,zwei+.92)
   schutz(2200,a*7.4,7+j*10.83,1.46,.27,.78,hqHoehe+1.16)
   schutz(3000,a*12.83,7+j*6.5,.27,1.1,.74,hqHoehe+1.16)
  }
 }
 schutz(2200,7.66,3.58,.31,2.5,1.33,hqHoehe+1.04)
 // Rangierbahnhof. Die Elektrolok mit zwei seitlichen Einstiegen ist
 // durch die Fahrerkabine begehbar. Das Stellwerk hat einen Dachweg.
 function raum(x,z,w,d,h,art){
  for(const a of [-1,1]){
   const u=x+a*w/2
   for(const j of [-1,1]){
    const laenge=d/2-1.67
    metall('wand',u,z+j*(d/2-laenge/2),.26,laenge,h)
    const breit=w/2-1.62
    metall('wand',x+j*(w/2-breit/2),z+a*d/2,breit,.2,1)
    metall('schacht',x+j*(w/2-breit/2),z+a*d/2,breit,.2,h-2.9,2.9)
   }
   metall('schacht',u,z,.26,3.34,h-2.8,2.8)
   metall('schacht',x,z+a*d/2,3.24,.2,h-2.8,2.8)
  }
  const q=dach(art,x,z,w+.5,d+.5,h)
  return q
 }
 const stellwerk=raum(48,-80,15,8,4.24,'signal')
 stellwerk.floor=true
 for(const z of [-84.25,-75.75])rails.push([40.25,z,55.75,z,4.5])
 for(const x of [40.25,55.75]){
  for(const z of [-84.25,-78.5])rails.push([x,z,x,z+2.75,4.5])
 }
 ramps.push([29.25,40.25,-81.5,-78.5,'x',0,4.5,28],[55.75,66.75,-81.5,-78.5,'x',4.5,0,28])
 for(const a of [-1,1]){
  metall('fahrpult',48+4.1*a,-80+a*3.3,4.4,1.01,1.09)
  bruch('schott',48+a*5,-80,2.86,.14,2.54,0,90)
 }
 // Eingänge an den langen Seiten von Lok und Depotbussen.
 function fahrgast(art,x,z,l){
  const lok=art==='lok'
  const h=lok?3.68:3.26
  metall(art+'dach',x,z,l,3.4,.26,h-.26)
  for(const a of [-1,1]){
   metall(art,x+a*(l/2-.11),z,.22,3.4,h-.26)
   const seite=z+a*1.61
   metall(art,x,seite,l-7,.18,1.16)
   metall(art,x,seite,l,.18,h-2.71,2.45)
   for(const j of [-1,1]){
    metall(art,x+j*(l/2-.6),seite,1.19,.18,2.45)
    metall(lok?'fahrpult':'sitz',x+j*(l/2-.61),z,1,2.7,1.1)
   }
   metall(lok?'motorblock':'sitz',x,z+a*1.23,l-7.4,.59,1.27)
  }
 }
 fahrgast('lok',30,-72,15)
 for(const x of [-106,-94])fahrgast('stadtbus',x,-30,10.5)
 // Kleine Reparaturgrube zwischen den Hebebühnen. Über acht Stufen
 // hinunter, durch die Grube und über die Gegentreppe wieder hinaus.
 for(const x of [-108,-89]){
  metall('hebebock',x,-40,.53,.68,3.8)
  metall('werkmann',x,-34,4.8,.86,1.04)
 }
 ramps.push([-109,-106,-38.5,-35.5,'x',0,-1.25,8],[-103,-100,-38.5,-35.5,'x',-1.25,0,8])
 metall('keller',-104.5,-37,3,3,.23,-1.48).floor=true
 for(const z of [-38.5,-35.5]){
  rails.push([-109,z,-100,z,0])
  metall('keller',-104.5,z,9.09,.12,1.25,-1.25)
 }
 // Generatorhalle mit Durchgang zum Umspannwerk und einer auslösbaren
 // Löschleitung. Auch von der kurzen Stirnseite her begehbar.
 raum(98,-58,29,10,5.2,'kraft')
 for(const x of [89,106])for(const z of [-61,-55])metall('diesel',x,z,6.8,2.5,2)
 for(const a of [-1,1]){
  bruch('schott',98+a*9,-58,3,.18,2.7,0,145)
  bruch('rohr',98+4*a,-58,.36,7.25,.36,3.71,60)
 }
 // Verladekai. Der Frachter liegt im Trockendock. Zwischen den
 // Ladeluken führen zwei Treppen über die Brücke mit freier Sicht zum HQ.
 const schiff=raum(17,78,28,10,3.74,'frachter')
 schiff.floor=true
 for(const z of [72.75,83.25])rails.push([2.75,z,31.25,z,4])
 for(const x of [2.75,31.25]){
  rails.push([x,72.75,x,76.5,4],[x,79.5,x,83.25,4])
 }
 ramps.push([-6.25,2.75,76.5,79.5,'x',0,4,25],[31.25,38.25,76.5,79.5,'x',4,0,25])
 for(const a of [-1,1]){
  metall('ladung83',17+a*7,81,7.6,2.78,2.24)
  bruch('schott',17+a*7,75,7.6,.22,2.41,0,140)
  metall('fahrpult',17+6*a,81.15,4.8,1.4,1.24,4)
 }
 for(const [x,z,w,d] of [[56,71,10,3],[67,75,3,12],[56,81,11,3],[74,74,3,10],[93,79,3,10],[103,71,11,3]]){
  metall('fracht',x,z,w,d,3)
 }
 // Abreissbare Seitenbleche öffnen Alternativen durch die Containergasse.
 for(const [x,z] of [[56,76],[70.5,76],[100,80]])bruch('schott',x,z,3.95,.24,2.64,0,160)
}
