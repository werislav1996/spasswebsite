// Die Vorlagen hängen direkt auf den zwei Bühnenrückwänden. Die beiden
// markanten Details und der Bildabzug müssen zusammen im Blickfeld liegen.
import {angle,clear,dist,eyes,face,len,sound,wall} from './space.js'
import {senderSchritt,gefahr} from './swiss-sender.js'

const imBild=(p,a,b)=>Math.abs(angle(face(a,b)-p.yaw))<.56&&
 Math.abs(Math.atan2(b.y-a.y,dist(a,b))-p.pitch)<.46

export function buehnen(m){
 return m.props.filter(b=>b.room==='Kulissenbau'&&b.type==='buehne')
}
export function vorlage(b,u=0){
 const c=Math.cos(b.angle),s=Math.sin(b.angle)
 return {x:b.x+c*u-s*.408,y:b.y+.49,z:b.z-s*u-c*.408}
}
export function nachbau(s,m){
 if(s.sw.seat||Math.abs(s.p.y-m.nodes.Kulissenbau.y)>1.1)return
 const a=eyes(s.p)
 for(const b of buehnen(m)){
  const mitte=vorlage(b),d=len(a,mitte)
  if(d<2||d>18||(a.x-b.x)*Math.sin(b.angle)+(a.z-b.z)*Math.cos(b.angle)<d*.38)continue
  const sichtbar=[-1.2,0,1.2].every(u=>{
   const p=vorlage(b,u)
   if(!imBild(s.p,a,p))return false
   const l=len(a,p),hit=wall(s,a,{x:(p.x-a.x)/l,y:(p.y-a.y)/l,z:(p.z-a.z)/l},l,undefined,true).body
   return !hit||hit.x===b.x&&hit.y===b.y&&hit.z===b.z
  })
  if(sichtbar)return b.angle===0?'Atelier':'Montage'
 }
}

// Schritt 1 bleibt im Regiepult. Erst Schritt 2 erreicht die öffentlichen
// Geräte. Zur Bestätigung stehen Saal und Foyer unabhängig zur Verfügung.
export const schirme=[
 {x:95.78,y:16.44,z:13.3,nx:-1,nz:0},
 {x:25.35,y:17.66,z:18.81,nx:0,nz:-1}
]
export function projektorpult(m){
 const p=m.props.find(b=>b.room==='Projektorgang'&&b.type==='steuer')
 return {x:p.x,y:m.nodes.Projektorgang.y,z:p.z-p.d/2-.52}
}
export function fernbild(s){
 const a=eyes(s.p)
 return schirme.some(b=>{
  const d=len(a,b)
  return d<25&&(a.x-b.x)*b.nx+(a.z-b.z)*b.nz>d*.26&&imBild(s.p,a,b)&&clear(s,a,b,.04,true)
 })
}
export const sendefrist54=78
export function einspeisen(s,m,emit){
 const q=s.sw
 if(q.connected)return false
 q.connected=true
 q.sendeschritt=2
 q.signal=2/3
 q.sendezeit54=0
 q.rows[s.stage-1].acts++
 sound(emit,'camera')
 emit({type:'hint',text:'Original auf Sendung · Regie sichern. Freie Stellung im Saal, auf dem Rang oder im Foyer.',duration:4})
 return true
}
export function sendekontrolle(s,m,emit,zuweisen,dt){
 const q=s.sw
 // Alte Stände vor dem Projektorpult nehmen ebenfalls automatisch auf.
 if(q.sendeschritt===1){q.sendeschritt=2;q.signal=2/3}
 senderSchritt(s,m.nodes.Bildtechnik,emit)
 if(q.sendeschritt!==2||q.unterbruch)return
 const zeit=q.sendezeit54=(q.sendezeit54??0)+dt
 // Erst nach dem Funkruf die Zufahrten prüfen. Eine leere Regie
 // ohne anrückende Kräfte erzwingt keine zusätzliche Wartezeit.
 if(zeit<sendefrist54){
  if(zeit<3||zeit<(q.pruefung54??0))return
  q.pruefung54=zeit+.4
  if(gefahr(s,m.nodes.Bildtechnik))return
 }
 delete q.pruefung54
 delete q.sendezeit54
 q.sendeschritt=3;q.signal=1;q.sendestart=s.t
 sound(emit,'camera')
 // Der öffentliche Vergleich ist bestätigt. Der letzte Trupp verlässt
 // die Sendetechnik und versucht, beide Terrassenzugänge abzuriegeln.
 let angriff=false
 for(const e of s.enemies){
  if(!e.hp||e.board||e.ko||e.disarmed||e.escaped||e.resigned||e.amKabel)continue
  const steg=e.sw.herkunft==='Seitensteg'
  if(!steg&&e.sw.reserve!=='R3'&&!(e.sw.herkunft==='Dachterrasse'&&e.kind==='radio'))continue
  zuweisen(s,e,steg?['Seitenausgang']:['Publikumsfoyer','Terrassentreppe'])
  angriff=true
 }
 emit({type:'hint',text:angriff?'Vergleich auf Sendung · Gegenangriff am Terrassenaufgang!':'Der Platz sieht die Gegenüberstellung. Zur Dachterrasse!',duration:4})
 emit({type:'swissSave',beleg:true})
}
export function belegstand(q){
 if(q.n===11){
  // Der frühere optionale Nachweis galt bereits als Beleg. Er bleibt gültig.
  if(q.vergleich===undefined)q.vergleich=q.evidence?'Bestand':null
  if(q.evidence?!['Atelier','Montage','Bestand'].includes(q.vergleich):q.vergleich!==null)return false
 }else if(q.vergleich!==undefined)return false
 if(q.n!==12)return q.sendeschritt===undefined
 if(q.sendeschritt===undefined){
  // Früher gab es nur einen Anschluss und eine laufende Zeitanzeige.
  q.sendeschritt=q.signal===1?3:q.connected?1:0
  q.signal=q.sendeschritt/3
 }
 if(q.sendezeit54!==undefined&&(!Number.isFinite(q.sendezeit54)||q.sendezeit54<0||q.sendezeit54>sendefrist54||q.sendeschritt!==2))return false
 delete q.pruefung54
 return [0,1,2,3].includes(q.sendeschritt)&&q.connected===(q.sendeschritt>0)&&q.signal===q.sendeschritt/3&&
  (!q.unterbruch||q.connected&&q.sendeschritt<3)
}
