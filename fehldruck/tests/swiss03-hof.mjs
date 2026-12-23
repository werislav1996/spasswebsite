// Ein durchgehender, bewaffneter Rundgang ab der gültigen Ankunft.
// Direkte Kanten statt kürzester Wege, damit auch die zweite Küchentür
// und beide Zugänge zum Lieferhof in beiden Richtungen benutzt werden.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {gang} from '../swiss-wege.js'
import {len} from '../space.js'
import {spielen} from './swiss-weg.mjs'
import {writeFileSync} from 'node:fs'
const s=newGame(false,'swiss03'),m=karte(s.op),p=s.p
s.difficulty='normal'
const protokoll=[],besucht=new Set(),gesehen=new Set(),offen=[]
const r=x=>+x.toFixed(2),name=a=>a.name||'Durchgang '+a.i
function eintrag(von,nach,art){
 const d=len(p,nach)
 const zeile={art,von:name(von),nach:name(nach),ort:[p.x,p.y,p.z].map(r),blick:r(p.yaw*180/Math.PI),rest:r(d),zeit:r(s.t)}
 if(nach.door!=null)zeile.tuer=m.doors[nach.door].id
 protokoll.push(zeile)
 if(process.env.WEG)console.error(zeile)
 if(d>.49&&nach!==m.nodes.Werkhof&&nach!==m.nodes.Halten)offen.push(zeile)
}
function rundgang({lauf,N}){
 const kanten=m.ways.filter(e=>['indoor','walk'].includes(e.kind)&&e.a.phase>=3&&e.b.phase>=3)
 // Am Reisebus ist die geometrische Mitte ein Fahrzeugkörper.
 // Der begehbare Steig verläuft links am Heck und um den Bus herum.
 const steg={name:'Busbucht',x:2732,y:0,z:5.35}
 function schritte(a,b,art='Verbindung'){
  const ziel=b===N.Busbucht?steg:b
  lauf(ziel,.21);eintrag(a,ziel,art)
 }
 function hinten(a,vor){
  const ziele=[]
  // Die hintere, der Eintrittsrichtung gegenüberliegende Raumhälfte.
  // In möblierten Räumen die freie Stelle entlang der Abschlusswand wählen.
  const dx=a.x-vor.x,dz=a.z-vor.z,horizontal=Math.abs(dx)>Math.abs(dz)
  for(const tiefe of [.72,1.15,1.55,2.1])for(const j of [0,-1,1,-2,2,-3,3,-4,4]){
   const q={name:a.name+' · Rückseite',y:a.y,x:a.x+(horizontal?Math.sign(dx)*(a.w/2-tiefe):j*(a.w-1.4)/8),
    z:a.z+(horizontal?j*(a.d-1.4)/8:Math.sign(dz)*(a.d/2-tiefe))}
   if(gang(s,p,q)&&gang(s,q,a))ziele.push(q)
  }
  if(!ziele.length){offen.push(a.name+' · kein freier Rückweg');return}
  schritte(a,ziele[0],'Raumtiefe');schritte(ziele[0],a,'Rückweg')
 }
 function erkunden(a,vor){
  if(!gesehen.has(a)){
   gesehen.add(a)
   if(a===N.Busbucht){
    const bus=[{x:2725.1,z:5,y:0,name:'Reisebus · Heck'},{x:2725.1,z:11.48,y:0,name:'Bussteig'}]
    schritte(a,bus[0]);schritte(bus[0],bus[1]);schritte(bus[1],bus[0]);schritte(bus[0],a)
   }else if(a===N.Werkhof){
    // Am Wagen vorbei bis zur Rückwand der Bucht und wieder zum Einstieg.
    const ecke={x:3004.5,y:0,z:3.3,name:'Werkhof · Serviceplatz'}
    const ende={...ecke,z:-12.6,name:'Werkhof · Rückseite'}
    schritte(a,ecke);schritte(ecke,ende);schritte(ende,ecke);schritte(ecke,a)
   }else if(a.w&&a.d&&vor)hinten(a,vor)
   if(a===N.Servicehalle){
    const aufgang=[[2818,14,0],[2818,1.4,0],[2828,1.4,3.6],[2850,1.4,3.6],[2860,1.4,0]]
     .map(([x,z,y],j)=>({name:'Werkstattgalerie '+j,x,z,y}))
    let von=a
    for(const b of [...aufgang,...aufgang.slice(0,-1).reverse(),a]){
     schritte(von,b,'Empore');von=b
    }
   }
  }
  for(const e of kanten){
   if(besucht.has(e)||e.a!==a&&e.b!==a)continue
   besucht.add(e)
   const b=e.a===a?e.b:e.a
   schritte(a,b)
   erkunden(b,a)
   schritte(b,a)
  }
 }
 // Vor dem abgestellten Fahrzeug auf die Mittelachse, ohne die Karosserie
 // zu durchqueren. Der Ausstieg selbst ist der Anschluss des Halteplatzes.
 const start={...p,name:'Ausstieg'}
 const frei={x:N.Halten.x+3.5,y:0,z:p.z,name:'Vor dem Wagen'}
 schritte(start,frei)
 const erste=kanten.find(e=>e.a===N.Halten||e.b===N.Halten)
 besucht.add(erste)
 schritte(frei,N.Einfahrtsbogen)
 erkunden(N.Einfahrtsbogen,N.Halten)
 schritte(N.Einfahrtsbogen,frei)
 assert.equal(besucht.size,kanten.length)
 assert(m.doors.every(d=>protokoll.filter(q=>q.tuer===d.id).length>=2))
 assert(m.doors.every(d=>s.sw.doors[d.id].open>.96))
 assert(m.rooms.filter(a=>a!==N.Halten&&a!==N.Waldrand).every(a=>gesehen.has(a)))
}
try{
 const lauf=spielen(s,0,()=>{},{rundgang})
 assert.equal(s.mode,'report')
 console.log(lauf.sekunden,'s',besucht.size,'Kanten in beiden Richtungen,',m.doors.length,'Türen',offen)
 assert.deepEqual(offen,[])
}finally{
 if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({protokoll,offen},null,1))
}
