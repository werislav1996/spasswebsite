// Die Winde von R3 zieht den Bildwagen rückwärts aus der Ladebucht.
// Alle Aufbauten, die Anschlussstelle und die Zielraute folgen demselben Wagen.
import {dist,clamp,sound} from './space.js'
import {achse,wrackKontur} from './swiss-fuhrpark.js'
import {protokoll,verschieben} from './swiss-konvoi.js'
const wagen=q=>q.konvoi.find(v=>v.id==='swiss05/bildwagen')
const dienst=q=>q.konvoi.find(v=>v.id==='swiss05/R3')
function stellung(u){
 // Zuerst gerade von den beiden geöffneten Kabinentüren lösen. Erst
 // wenn die Vorderachse frei ist, lenkt der Einweiser in die Kaibucht.
 const kurve=Math.max(0,(u-.4)/.6)
 return {x:19-2.85*kurve**2,z:12.2+7.2*u,y:4,yaw:Math.atan(5.7*kurve/4.32)}
}
export function buchse(q,ort){
 if(!q.bergung)return ort
 const v=wagen(q)
 return {...ort,x:v.x+5,z:v.z+3.8}
}
export function nachziehen(s,dt,emit){
 const q=s.sw,b=q.bergung,v=wagen(q),r=dienst(q)
 if(!b||!b.zieht)return
 // Bei einem Hindernis an der nächsten sicheren Stelle abbremsen.
 // Ein unterbrochener Zug lässt den Wagen am erreichten Ort bedienbar.
 const u=Math.min(1,b.u+dt/6)
 if(r.hp>0&&v.hp>0&&verschieben(s,v,stellung(u))){
  b.u=u;b.stau=0
  wrackKontur(s)
  if(u<1)return
 }else if(v.hp&&r.hp&&(b.stau+=dt)<1.5)return
 b.zieht=false;v.speed=0
 protokoll(s,v.id,'Winde gestoppt',v)
 emit({type:'hint',text:'Bildwagen steht · Einspeisung an der neuen Buchse wiederherstellen',duration:4})
}
export function ankuppeln(s,emit){
 const q=s.sw
 if(q.bergung||!q.unterbruch)return
 const e=s.enemies.find(e=>e.amKabel&&e.sw.reserve==='R3')
 const r=dienst(q),v=wagen(q)
 if(!e||!r?.hp||!v?.hp||r.stand==null||dist(r,v)>18||v.ausstieg||v.sitze.some(i=>s.enemies[i].board===v.id))return
 // Erst der ausgerückte Einweiser kann die Winde bedienen. Eine
 // Betäubung, Deckung oder Gegenwehr bricht seine Kabelarbeit vorher ab.
 if(s.t-e.amKabel<4.2)return
 q.bergung={u:0,stau:0,zieht:true,offen:true,helfer:e.id}
 q.unterbruch=false
 delete e.amKabel
 sound(emit,'latch',v)
 protokoll(s,r.id,'Bildwagen angekuppelt',v,e.id)
 emit({type:'hint',text:'Abschleppdienst zieht den Bildwagen aus der Bucht',duration:3})
}
export function bergungGueltig(s){
 const q=s.sw,b=q.bergung
 if(b===undefined)return true
 if(q.n!==5||!q.connected||!b||typeof b.offen!=='boolean'||typeof b.zieht!=='boolean'||b.zieht&&!b.offen||
    b.offen&&(q.signal===1||q.unterbruch)||!Number.isFinite(b.u)||b.u<0||b.u>1||b.zieht&&b.u===1||
    !Number.isFinite(b.stau)||b.stau<0||b.stau>2||!Number.isInteger(b.helfer)||s.enemies[b.helfer]?.sw?.reserve!=='R3')return false
 const v=wagen(q),p=stellung(b.u)
 return !!v&&Math.hypot(v.x-p.x,v.z-p.z,v.y-p.y,v.yaw-p.yaw)<.002
}
export function wagenGruppe(k,bewegt,bau,x=19,y=4,z=12.2){
 const g=k.begin(x,y,z)
 bau()
 k.end()
 bewegt.push(s=>{
  const v=wagen(s.sw)
  g.position.set(x+v.x-19,y+v.y-4,z+v.z-12.2)
 })
}
// Der Stecker dreht mit der Karosserie, die flache Kabelbrücke wird
// seitlich der Fahrspur weitergezogen. Nur das Zwischenstück ändert Länge.
export function schlauch(k,bewegt){
 const g=k.begin()
 k.box(0,0,.5,.064,.064,1,0x922e29)
 k.end()
 bewegt.push(s=>{
  const v=wagen(s.sw),a=achse(v,1.541,2.243,.298)
  const x=v.x+1.94-a.x,z=v.z+4.24-a.z,y=4.019-a.y
  g.position.set(a.x,a.y,a.z)
  g.rotation.set(-Math.atan2(y,Math.hypot(x,z)),Math.atan2(x,z),0,'YXZ')
  g.scale.z=Math.hypot(x,y,z)
 })
}
export function windenbild(k,bewegt){
 const g=k.begin()
 k.box(0,0,.5,.041,.041,1,0x39362f,6)
 k.box(0,0,.96,.085,.09,.06,0xeabc51)
 k.end()
 bewegt.push(s=>{
  const q=s.sw,r=dienst(q),v=wagen(q)
  const e=q.unterbruch&&s.enemies.find(p=>p.amKabel&&p.sw.reserve==='R3')
  g.visible=!!(r.hp&&v.hp&&r.stand!=null&&(q.bergung?.zieht||e&&!q.bergung))
  if(!g.visible)return
  const {x,z}=achse(r,.79,1.95),haken=achse(v,-.35,2.76),dx=haken.x-x,dz=haken.z-z
  g.position.set(x,4.6,z)
  g.rotation.y=Math.atan2(dx,dz)
  g.scale.z=Math.hypot(dx,dz)*(q.bergung?1:clamp((s.t-e.amKabel)/3.4))
 })
}
