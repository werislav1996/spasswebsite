// Bewegte Fronten dürfen bereits ruhende Körper wieder anschieben.
// Sie erhalten dabei weder einen zweiten Treffer noch eine Tötungswertung.
import {fahrzeugMasse,lokal,vorOrt} from './swiss-fahrzeugrahmen.js'
import {radien,ruhepunkt} from './impact-gelenke.js'
import {truck,wall} from './space.js'
const boden=new Set(['van','car','truck','bus','tow','tractor','tank','apc','snow','tram'])

function lieferwagen(s){
 if(s.op||s.practice||!s.flags?.call)return
 const v=truck(s)
 if(!v.speed)return
 // Der Lieferwagen fährt bei positivem Tempo entlang +z. Die Konvois
 // verwenden für Vorausfahrt die entgegengesetzte lokale Achse.
 return [{id:'lieferwagen55',kind:'truck',hp:1,x:v.x,y:v.y,z:v.z,yaw:-v.angle,speed:-v.speed}]
}

export function front55(s,e,b,dt){
 const wagen=s.hof?.wagen||s.schwer142?.wagen||s.sw?.konvoi||lieferwagen(s)
 if(!wagen?.length||!b.rest&&!b.simple&&!b.nodes)return
 for(const v of wagen){
  if(!v||!(v.hp>0)||!boden.has(v.kind)||!vorOrt(v)||
     Math.abs(e.x-v.x)>9||Math.abs(e.z-v.z)>9||Math.abs(e.y-v.y)>4)continue
  const bahn=v.box?.bahn142
  const tempo=bahn?5.67*Math.cos(v.phase):v.speed
  if(!(Math.abs(tempo)>.18))continue
  const vor=tempo>0?1:-1,geschw=Math.min(12,Math.abs(tempo))
  const {w,d,h}=bahn?{w:v.box.d,d:v.box.w,h:v.box.h}:v.id==='lieferwagen55'?{w:2.48,d:7,h:3}:fahrzeugMasse(v.kind)
  const yaw=bahn?Math.PI/2:v.yaw||0
  const rechts={x:Math.cos(yaw),y:0,z:Math.sin(yaw)}
  const richtung={x:rechts.z*vor,y:0,z:-rechts.x*vor}
  const live=b.nodes||b.simple
  for(const i of [1,2,0]){
   const p=live?live[i]:ruhepunkt(e,b.rest,i)
   const z=bahn?{x:p.z-v.z,y:p.y-v.y,z:v.x-p.x}:lokal(v,p)
   const r=radien[i],abstand=-vor*z.z-d/2
   if(z.y+r<.04||z.y-r>h||Math.abs(z.x)>w/2+r||
       abstand<-.63||abstand>r+geschw*dt+.027)continue
   const zurueck={x:-richtung.x,y:0,z:-richtung.z}
   if(abstand>0&&wall(s,p,zurueck,abstand,null,false,null,null,v.id).body)continue
   return {id:v.id,richtung,rechts,seite:Math.sign(z.x)||(e.id%2?1:-1),geschw,p}
  }
 }
}

export function schieben55(n,front,masse){
 const {richtung,rechts,geschw,seite}=front
 for(let i=0;i<n.length;i++){
  const p=n[i],tempo=p.vx*richtung.x+p.vz*richtung.z
  const schub=Math.max(0,geschw*1.14-tempo)
  const quer=seite*Math.min(2.6,geschw*.45)/masse
  const gleiten=Math.max(0,Math.abs(quer)-seite*(p.vx*rechts.x+p.vz*rechts.z))
  p.vx+=richtung.x*schub+rechts.x*seite*gleiten
  p.vz+=richtung.z*schub+rechts.z*seite*gleiten
  if(i===2&&schub>2)p.vy=Math.max(p.vy,Math.min(1.4,schub*.17))
 }
}
