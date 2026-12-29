// Feste Anschlüsse und Schliessflächen des HQ. Dieselben Koordinaten
// dienen der Benutzung, der KI, der Sichtprüfung und den bewegten Teilen.
import {hqEtagen,hqHoehe} from './werkhof-haus82.js'
export const schutzdeck84=15.46
export const lift84={x:-2.7,z:14.75},leiter84={x:2.7,z:14.75}
export const sperren84=[
 {id:'nord',name:'Nordtor',x:0,z:1,y:0,w:5,d:.21},
 {id:'west',name:'Westtor',x:-8,z:7,y:0,w:.21,d:4.2},
 {id:'ost',name:'Osttor',x:8,z:7,y:0,w:.21,d:4.2}
]
for(const a of [-1,1])for(let i=0;i<3;i++)sperren84.push({
 id:(a<0?'w':'o')+i,name:(a<0?'Westtreppe':'Osttreppe')+' · '+(i?i+'. OG':'EG'),
 x:a*3.25,z:7+a*3.54,y:hqEtagen[i],w:2.28,d:.15,treppe:true
})
export function hqBau84({teil,solids}){
 const teil84=(x,z,w,d,h,y,art='werk84')=>Object.assign(teil(art,x,z,w,d,h,y,'metal'),{hq84:true})
 function anschluss(name,x,z,w,d,h,y,hp,stufe=0){
  const b=teil84(x,z,w,d,h,y,'relais84')
  return Object.assign(b,{anlage84:name,hofBruch:true,neu84:true,damageId:'hof-relais-'+name,
   feste:hp,abAusbau:stufe})
 }
 // Druckfeste Decke mit Schacht und umlaufendem Rand. Im Osten ist
 // der Kabelkanal bündig zum Fundament offen.
 teil84(0,8,16,16,.24,-3.44).floor=true
 for(const [l,r,a,b] of [[-8,-3.64,0,16],[-1.76,8,0,13.89],[-1.76,-1.03,13.89,16],[1.03,8,13.89,16],[-3.64,-1.76,0,13.81],[-3.64,-1.76,15.69,16]]){
  teil84((l+r)/2,(a+b)/2,r-l,b-a,.24,-.24).floor=true
 }
 teil84(0,14.945,2.06,2.11,.24,-.24,'lastenluke86').floor=true
 for(const z of [-.09,16.09])teil84(0,z,16.3,.18,3.2,-3.2)
 for(const [a,b] of [[0,.52],[3.48,16]])teil84(-8.09,(a+b)/2,.18,b-a,3.2,-3.2)
 for(const [a,b] of [[0,5],[9,16]])teil84(8.09,(a+b)/2,.18,b-a,3.2,-3.2)
 for(const x of [-4.8,4.8])for(const z of [4,10])teil84(x,z,.52,.52,3.2,-3.2)
 teil84(-6.91,7,1.72,5.3,1.85,-3.2,'diesel84')
 teil84(2.8,1,5.9,1.24,1.51,-3.2,'munition84')
 teil84(5.6,14,3.2,1.3,1.04,-3.2,'werkbank84')
 anschluss('netz',-5.93,6.7,.25,1.49,1.25,-2.79,158)
 // Die Sicherungen sitzen als Frontplatten auf den Schränken. Dadurch
 // bleiben die gültigen Stellplätze aus 8.3 unverändert erhalten.
 anschluss('strom',7.4,10.59,.11,1.08,1.03,4.38,166).nurStrahl=true
 anschluss('funk',-7.4,7,.11,1.48,1.91,8.64,184).nurStrahl=true
 // Jede Eingangssperre ist an ein Paar Fensterläden gekoppelt. Gitter
 // an den Treppen sitzen direkt am Fuss des jeweiligen Laufs.
 for(const t of sperren84){
  const b=teil84(t.x,t.z,t.w,t.d,t.treppe?1.69:2.59,t.y,'sperre84')
  b.tor84=t.id
 }
 let fenster=0
 for(const g of solids.filter(q=>q.art==='glas')){
  const quer=g.w>g.d
  const b=teil84(g.x+(quer?0:.236*Math.sign(g.x)),g.z+(quer?.236*Math.sign(g.z-7):0),g.w,g.d,1.98,.78,'laden84')
  b.laden86=fenster++
  b.tor84=g.z===1?'nord':g.x<0?'west':'ost'
 }
 // Schmale seitliche Schiessscharten ergänzen die Dachbrüstung, die
 // breiten Sichtbänder zwischen den bisherigen Platten bleiben frei.
 for(const a of [-1,1])for(const j of [-1,1]){
  const b=teil84(a*12.83,7+j*5.16,.27,.84,.54,hqHoehe+1.16,'scharte84')
  b.abAusbau=4000
 }
 // Eine erhöhte Bank über dem südlichen Querweg, unter der die bisherige
 // Breite und eine lichte Höhe von knapp drei Metern frei bleiben.
 const deck=(...werte)=>Object.assign(teil84(...werte),{abAusbau:5500})
 const boden=deck(0,12,8,2.5,.23,schutzdeck84-.23,'podest84')
 boden.floor=true
 for(const z of [10.84,13.16])deck(0,z,7.92,.14,.75,schutzdeck84,'schutz84')
 deck(-3.91,12,.14,2.4,.75,schutzdeck84,'schutz84')
 for(const z of [11.1,12.9])deck(3.91,z,.14,.68,.75,schutzdeck84,'schutz84')
 // Zitadelle. Der Mittelgang ist das gepanzerte Kommandodeck. Die
 // verstärkten Schotten lassen eine durchgehende Passage in der Mitte.
 for(const a of [-1,1]){
  const x=a*1.87
  for(const z of [4.1,9.9])Object.assign(teil84(x,z,.255,1.21,3.71,8.26,'stahl84'),{abAusbau:7500})
 }
 Object.assign(teil84(1.82,7,.25,2.8,1.24,8.26,'reserve84'),{abAusbau:7500})
 zentrale85(teil84,anschluss)
 militaer86(teil84)
 militaer87(teil84)
}

// Die fünf Podeste haben jeweils eine offene Scharte am Aufstieg. Der umlaufende Wehrgang bleibt frei.
export const hoch85=[
 {name:'Nordplattform',x:0,z:-1.75,w:8,d:3.36,y:16.5,seite:-1}
]
for(const a of [-1,1])for(const j of [-1,1])hoch85.push({
 name:'Turm '+(j<0?'Nord':'Süd')+(a<0?'west':'ost'),x:a*10.65,z:7+j*7.68,w:3.1,d:3.1,y:16.04,seite:-a
})
for(const b of hoch85){
 const {x,y,z,w,seite:a}=b
 b.mitte=x+a*(w/2+.46)
 b.unten={x:x+a*(w/2+(x?.5:.72)),z,y:hqHoehe}
 b.oben={x:x+a*(w/2-.8),z,y}
}
export const schrank85={x:-7.48,z:10.45,y:1.18,text:'Waffenwerkbank · EG'}
export const hilfe85=[{x:-7.45,y:4.26,z:3.47},{x:-7.15,y:-3.2,z:13.3}]
export const pult85=[{x:7.45,y:0,z:3.65},{x:-1.68,y:8.26,z:7},{x:-2.95,y:schutzdeck84,z:12}]

function zentrale85(teil,anschluss){
 const neu=(x,z,w,d,h,y,art,abAusbau=10000)=>Object.assign(teil(x,z,w,d,h,y,art),{abAusbau})
 neu(6.91,3,1.72,3.4,1.85,-3.2,'diesel85')
 anschluss('ersatz',5.93,3,.25,1.49,1.25,-2.79,158,10000)
 // Sanitätsraum im Südwesten. Die Verbindung von der Aufzugstür zum
 // Kabelkanal bleibt auch bei abgeschlossenem Ausbau frei.
 neu(-7.48,13.3,1.04,3.72,.94,-3.2,'sani85')
 neu(-7.37,10.7,1.26,.15,2.96,-3.2,'wand85')
 neu(-4.58,10.7,.88,.15,2.96,-3.2,'wand85')
 neu(-4.24,11.62,.18,1.74,2.96,-3.2,'wand85')
 neu(-4.24,15.37,.18,1.26,2.96,-3.2,'wand85')
 // Beobachtungsfenster des gepanzerten Leitstands, rechts und links
 // des Querwegs. Oben schützt eine zweite Linie das Zentrum.
 for(const z of [5.25,8.75]){
  neu(-1.86,z,.24,1.06,1.26,8.26,'wand85',15000)
  neu(1.86,z,.24,1.06,1.26,8.26,'wand85',15000)
 }
 for(const {x,y,z,w,d,seite:a} of hoch85){
  neu(x,z,w,d,.24,y-.24,'hoch85',15000).floor=true
  neu(x-a*(w/2-.09),z,.17,d-.08,.88,y,'hoch85',15000)
  for(const j of [-1,1]){
   neu(x,z+j*(d/2-.09),w,.17,.88,y,'hoch85',15000)
   neu(x+a*(w/2-.09),z+j*(d/4+.32),.17,d/2-.64,.88,y,'hoch85',15000)
  }
 }
}

// Beim Umlenken eines noch nicht abgeschlossenen automatischen Anflugs
// startet die manuelle Route an der aktuellen Position des Modells.
const parkposition={x:0,y:schutzdeck84+.365,z:12}
export function flugort85(h){
 const d=h.drohne84
 if(!d)return parkposition
 const t=h.zeit-d.ab
 const von=t<=3?d.umleitung||parkposition:parkposition
 const v=Math.min(1,Math.max(0,Math.min(t,7-t)/3)),u=v*v*(3-2*v)
 if(h.maxHp>=40000){
  // Erst den offenen Startschacht verlassen, dann in den Suchflug drehen.
  // Das gilt in umgekehrter Richtung auch für den Rückweg.
  const oben=Math.max(dach87(h)+4.5,27),steg=Math.min(1,v/.31),flug=Math.max(0,(v-.31)/.69)
  const a=flug*flug*(3-2*flug),start=von.y+(oben-von.y)*steg*steg*(3-2*steg)
  return {x:von.x+(d.ziel.x-von.x)*a,y:start+(Math.max(oben,d.ziel.y)-oben)*a+Math.sin(a*Math.PI)*3,z:von.z+(d.ziel.z-von.z)*a}
 }
 return {x:von.x+(d.ziel.x-von.x)*u,y:von.y+(d.ziel.y-von.y)*u+Math.sin(u*Math.PI)*7,z:von.z+(d.ziel.z-von.z)*u}
}

export const lasten86={x:0,z:14.92}
export const kellertore86=[
 {id:'ugw',name:'Keller West',x:-8,y:-3.2,z:2,w:.22,d:2.96,ug:true},
 {id:'ugo',name:'Keller Ost',x:8,y:-3.2,z:7,w:.22,d:4,ug:true}
]
export const schotten87=[
 {id:'bn',name:'Bunker Nord',x:0,y:-3.2,z:4.65,w:2.24,d:.21},
 {id:'bs',name:'Bunker Süd',x:0,y:-3.2,z:9.35,w:2.24,d:.21},
 {id:'bw',name:'Bunker West',x:-3.19,y:-3.2,z:7,w:.21,d:1.58},
 {id:'bo',name:'Bunker Ost',x:3.19,y:-3.2,z:7,w:.21,d:1.58}
].map(t=>({...t,ug:true,hp:55000}))
export const haustore86=[...sperren84,...kellertore86,...schotten87]
export const podium86=[
 {id:0,x:-6,z:-2.64,a:0,b:-1,name:'Nord'},
 {id:1,x:-11.76,z:6.55,a:-1,b:0,name:'West'},
 {id:2,x:11.76,z:5.25,a:1,b:0,name:'Ost'},
 {id:3,x:-6,z:16.68,a:0,b:1,name:'Süd'}
]
for(const p of podium86){
 const {x,z,a,b}=p
 p.y=16.12
 p.unten={x:x-a*2.1,z:z-b*2.1,y:hqHoehe}
 p.oben={x:x-a*.84,z:z-b*.84,y:p.y}
 p.start={x:x+a*1.02,z:z+b*1.02,y:p.y}
 p.mg={x:x+a*.76-b*1.23,z:z+b*.76+a*1.23,y:p.y}
}
export function ausstieg86(p){
 if(p.y===hqHoehe&&podium86.some(t=>Math.hypot(p.x-t.unten.x,p.z-t.unten.z)<1.41))return true
 return (p.y===0||p.y===hqHoehe)&&Math.hypot(p.x-lasten86.x,p.z-lasten86.z)<1.35
}
export const aktivDeck86=(h,id)=>h.maxHp>=20000&&!(h.quartier84?.park86&1<<id)
export function schutz86(h,b){
 if(b.laden86!==undefined&&h?.maxHp>=20000&&h.quartier84?.laden86?.[b.laden86]!=null)
  return h.quartier84.laden86[b.laden86]
 return h?.quartier84?.tore?.[b.tor84]>0
}
function militaer86(teil){
 for(const t of kellertore86)teil(t.x,t.z,t.w,t.d,2.91,t.y,'sperre84').tor84=t.id
 for(const {x,y,z,a,b,id} of podium86){
  const bauteil=(u,v,w,d,h,grund)=>Object.assign(
   teil(x+a*u-b*v,z+b*u+a*v,a?w:d,a?d:w,h,grund,'podium86'),{abAusbau:20000,deck86:id})
  bauteil(0,0,3.28,3.4,.22,y-.22).floor=true
  for(const j of [-1,1]){
   bauteil(0,j*1.62,3.26,.16,.76,y)
   for(const n of [-1,1])bauteil(j*1.57,n*1.09,.14,1.12,.76,y)
  }
 }
 // Der Zugang zum Munitionsraum führt zwischen zwei Schotten hindurch.
 // Der Querweg und die beiden Treppenhäuser bleiben unabhängig nutzbar.
 for(const [x,z,w,d] of [[-.19,2.42,.22,3.24],[5.89,2.21,.18,3.61],[.76,3.97,1.72,.18],[4.96,3.97,2.04,.18]]){
  teil(x,z,w,d,2.93,-3.2,'kammer86').abAusbau=20000
 }
}

// Über den bisherigen Wehrtürmen liegen das geschützte Quartier,
// ein offenes Flugdeck und der westlich versetzte Rundumstand.
export const etagen87=[
 {name:'Kommandobunker',y:-3.2},{name:'EG',y:0},{name:'1. OG',y:4.26},{name:'2. OG',y:8.26},
 {name:'Kerndeck',y:12.26},{name:'Drohnendeck',y:15.46},
 {name:'Mannschaft',y:20.26,hp:40000},{name:'Flugdeck',y:24.26,hp:55000},{name:'Rundumstand',y:28.26,hp:75000},
 {name:'Kommandozentrale',y:32.26,hp:100000},{name:'Heliport',y:36.26,hp:135000},{name:'Panoramadeck',y:40.26,hp:180000}
]
for(const f of etagen87)f.rand=f.hp===135000?12.96:f.hp>=75000?1:10
export const aufbau88=etagen87.slice(6)
export const bauEtagen88=[...hqEtagen,...aufbau88.map(p=>p.y)]
export const helipad88={x:7,y:36.26,z:7}
export const sani88={x:-6,y:32.26,z:4}
export const karte88={x:-4.1,y:32.26,z:7}
export const pult88=[{x:-5.8,y:32.26,z:9.81,hp:100000},{x:-4.8,y:36.26,z:6.2,hp:135000}]
export const halle88={x:6,y:0,z:16.4}
export const dach87=h=>h.maxHp>=180000?40.26:h.maxHp>=135000?36.26:h.maxHp>=100000?32.26:h.maxHp>=75000?28.26:h.maxHp>=55000?24.26:h.maxHp>=40000?20.26:hqHoehe
export const express87={x:-1.37,z:11.95}
export const kern87={x:0,z:7,y:-3.2}
export const flugdeck87={x:6,z:9,y:24.26}
export const pult87=[{x:-4.74,z:7,y:20.26},{x:1.62,z:7,y:-3.2,hp:55000},{x:-5,z:7,y:28.26,hp:75000}]
export function turmorte87(h){
 const y=dach87(h),xOst=h.maxHp>=75000?.12:9.08
 return [[-9.08,-.08],[xOst,-.08],[xOst,h.maxHp>=75000?10.27:13.06],[-9.08,13.06]].map(([x,z],id)=>({id,x,y,z}))
}
function militaer87(teil){
 const neu=(hp,art,x,z,w,d,h,y)=>Object.assign(teil(x,z,w,d,h,y,art),{abAusbau:hp,fest87:true})
 for(const {hp,y} of etagen87.slice(6)){
  const l=-10,r=etagen87.find(f=>f.hp===hp).rand
  // Freier Startkorridor über dem Radar auf dem unteren Drohnendeck.
  const platte=(a,b,c,d)=>neu(hp,'platte87',(a+b)/2,(c+d)/2,b-a,d-c,.29,y-.29).floor=true
  platte(l,r,-1,11.22)
  platte(l,-.52,11.22,14)
  if(r>1)platte(.72,r,11.22,14)
  for(const z of [-.91,13.91]){
   if(z<0)neu(hp,'wehr87',(l+r)/2,z,r-l,.18,.86,y)
   else for(const [a,b] of [[l,-.52],[.72,r]])if(b-a>.5)neu(hp,'wehr87',(a+b)/2,z,b-a,.18,.86,y)
  }
  for(const x of [l+.09,r-.09])neu(hp,'wehr87',x,6.49,.18,14.76,.86,y)
  // Niedrige Brüstung trennt den offenen Flugschacht von der Liftfläche.
  neu(hp,'wehr87',-.582,12.6,.12,2.8,.84,y)
  neu(hp,'wehr87',.12,11.24,1.4,.12,.84,y)
  if(r>1)neu(hp,'wehr87',.79,12.6,.12,2.8,.84,y)
 }
 const stock=(...a)=>neu(40000,...a),y=20.26
 // Zwei Schlafsäle mit durchgängigem Mittelgang. Die Scharten bleiben
 // unter dem Fenstersturz offen, so dass nur die Mündung vorstehen muss.
 for(const a of [-1,1]){
  const x=a*4.87
  stock('dach87',x,6.37,5.9,8.16,.18,y+3.36)
  for(const z of [2.4,10.34]){
   stock('brust87',x,z,5.9,.18,1.19,y)
   stock('sturz87',x,z,5.9,.18,1.44,y+1.92)
   for(const i of [-2.82,0,2.82])stock('pfosten87',x+i,z,.19,.19,.73,y+1.19)
  }
  stock('brust87',7.72*a,6.37,.2,7.97,1.19,y)
  stock('sturz87',7.72*a,6.37,.2,7.97,1.44,y+1.92)
  for(const z of [4.74,7.96])stock('pfosten87',7.72*a,z,.2,.37,.73,y+1.19)
  for(const z of [3.9,8.84])stock('wand87',2.03*a,z,.2,3.05,3.36,y)
  for(const z of [3.48,9.24])stock('koje87',a*6.08,z,2.36,1.15,1.88,y)
  stock('spind87',a*2.66,9.13,.91,1.75,2.41,y)
 }
 stock('pult87',-4.74,7,1.84,.81,.92,y)
 // Der begehbare Bunker behält beide Querwege zum Netz und zur
 // Werkbank. Zwei versetzte Schleusen decken die Zugänge zum Leitstand.
 const bunker=(...a)=>neu(55000,...a)
 for(const t of schotten87)bunker('sperre84',t.x,t.z,t.w,t.d,2.91,t.y).tor84=t.id
 for(const a of [-1,1]){
  for(const z of [5.35,8.65])bunker('schott87',3.19*a,z,.35,1.75,2.96,-3.2)
  for(const x of [-2.21,2.21])bunker('schott87',x,7+a*2.35,2.19,.28,2.96,-3.2)
 }
 bunker('pult87',pult87[1].x,7,.73,1.93,1.09,-3.2)
 neu(75000,'pult87',-5,7,1.92,.82,1.09,28.26)
 neu(75000,'kern87',0,7,1.17,1.17,2.12,-3.2)
 // Die Garage bleibt über der Fahrbahn offen. Somit steht kein früher
 // errichteter Posten nach dem Ausbau in einer Wand oder unter dem Tor.
 neu(100000,'halle88',6.02,16.5,6.8,6.1,.24,3.72)
 for(const p of pult88)neu(p.hp,'pult87',p.x,p.z,1.96,.83,1.04,p.y)
 const raum=(art,x,z,w,d,h,y=0)=>neu(100000,art,x,z,w,d,h,32.26+y)
 raum('tisch88',karte88.x,karte88.z,2.8,1.76,.99)
 raum('bett88',-7.08,3.78,1.13,2.52,.72)
 for(const z of [1.76,10.84]){
  raum('brust87',-4.65,z,7,.2,1.03)
  raum('sturz87',-4.65,z,7,.2,1.41,2.12)
  raum('laden88',-4.65,z,7,.18,1.09,1.03).tor84='nord'
  for(const x of [-8.04,-4.65,-1.26])raum('pfosten87',x,z,.22,.19,1.09,1.03)
 }
 for(const x of [-8.04,-1.26]){
  for(const z of [3.45,9.16]){
   raum('brust87',x,z,.21,3.22,1.03)
   raum('sturz87',x,z,.21,3.22,1.41,2.12)
   raum('laden88',x,z,.18,3.22,1.09,1.03).tor84=x< -5?'west':'ost'
   for(const v of [-1.51,1.51])raum('pfosten87',x,z+v,.21,.18,1.09,1.03)
  }
 }
 raum('dach87',-4.65,6.3,7.2,9.28,.18,3.53)
 // Zwei Schutzschilde auf dem Aussichtsdeck lassen die Schussachsen
 // aller vier Geschütze und den freien umlaufenden Wehrgang offen.
 for(const z of [3,9])neu(180000,'wehr87',-4.51,z,3.6,.36,.91,40.26)
}
