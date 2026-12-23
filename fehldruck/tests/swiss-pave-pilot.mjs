// Flugbegleitung im Test. Nur Eingaben, keine Änderungen am Spielzustand.
// Für Vergleichsläufe wird die Zielführung unterschiedlich genau geführt.
// Der schnelle Fahrer arbeitet mit Vorhalt, die anderen mit trägerem Blick,
// ungenauem Vorhalt und Feuerstössen. Alle verlangen einen freien Erstkontakt.
import {angle,clamp,dist,face,vec,add,len,wall} from '../space.js'
import {heliAchse} from '../swiss-heligeschuetz.js'
import {bugWinkel} from '../swiss-pave-waffen.js'
const rangfolge=['R1','boot1','boot2','begleitheli','rampe','transporter','boot4','boot5','boot3',
 'transportheli','radpanzer','streife','R2','ufer']
const letzte=new WeakMap(),druck=new WeakMap()
export function sichtbar(s,v,b,w){
 const a=v.pave,bug=a.station==='bug'
 if(!bug&&a.station!=='tuer'||w.zustand==='abgesetzt'||w.gone||!w.sitze.some(j=>{
  const e=s.enemies[j]
  return e?.hp>0&&e.board===w.id&&!e.escaped
 }))return
 const d=len(b,w)
 if(d>440||d<3)return
 const z={x:w.x,y:w.y+(w.kind==='boat'?.54:w.kind==='heli'?1.23:w.kind==='apc'?1.22:.91),z:w.z}
 const yaw=face(b,z),pitch=Math.atan2(z.y-b.y,dist(b,z))
 const rel=angle(yaw-v.yaw-(bug?0:Math.PI/2))
 const [links,rechts,unten,oben]=bug?bugWinkel:[-1.35,1.30,-1.31,.49]
 if(rel<links+.012||rel>rechts-.012||pitch<unten+.012||pitch>oben-.012)return
 if(wall(s,b,vec(yaw,pitch),d+7).body?.fahrzeug!==w.id)return
 return {b,z,d,yaw,pitch}
}
export function pilot(s,map,v,optionen,fenster){
 const a=v.pave,t=a.zeit,bug=a.station==='bug',g=bug?a.bug:v
 const varian=optionen.pilot||'schnell',stil=Number(varian.at(-1))||0
 const unsicher=varian==='schwach',genau=!stil&&!unsicher,aktiv=varian!=='ohne'
 if(!bug&&a.station!=='tuer')return {}
 const ziele=optionen.ziele??rangfolge
 let wahl,sicht
 for(const id of ziele){
  const w=s.sw.konvoi.find(q=>q.id==='swiss06/'+id)
  if(!w)continue
  const q=fenster(s,map,w)
  if(q){sicht=q;wahl=w;break}
 }
 const x=bug&&optionen.pilot&&aktiv?clamp(Math.sin(t*.35+stil)*1.6,-1,1):0
 if(!wahl){
  letzte.delete(s)
  if(!optionen.pilot)return {}
  return {x,dx:clamp(angle(v.yaw+(bug?.13:Math.PI/2)-s.p.yaw),-.007,.007),
   dy:clamp(-.19-s.p.pitch,-.006,.006)}
 }
 let ziel=letzte.get(s)
 if(ziel?.id!==wahl.id){ziel={id:wahl.id,seit:t};letzte.set(s,ziel)}
 const {b,z,d}=sicht,sek=!bug&&optionen.granate===true&&wahl.kind==='boat'
 const basis=bug?b:heliAchse(v).basis
 const vorhalt=genau?1:unsicher?.06:.31+.16*Math.sin(t*2+stil)
 const auf=add(z,vec(wahl.yaw),wahl.speed*d/(bug?868:sek?264:818)*vorhalt)
 const fehler=genau?0:unsicher?.075:.021+stil*.003
 const yaw=angle(face(basis,auf)+fehler*Math.sin(t*3.3+stil))
 const pitch=Math.atan2(auf.y-basis.y+(sek?.134:0),dist(basis,auf))+fehler*.65*Math.cos(t*2.1+stil)
 const tempo=genau?.039:unsicher?.007:.011+stil*.0008
 const dx=clamp(angle(yaw-s.p.yaw),-tempo,tempo),dy=clamp(pitch-s.p.pitch,-tempo,tempo)
 const ausgerichtet=Math.abs(angle(yaw-b.yaw))*d<(genau?1.35:6)&&Math.abs(pitch-b.pitch)*d<(genau?1:5)
 const stoss=genau||Math.sin((t-ziel.seit)*(unsicher?2.6:2.1)+stil)>(unsicher?.56:.33)
 const fire=aktiv&&ausgerichtet&&stoss&&v.secondary===sek&&!g.hot&&(genau||t-ziel.seit>.72)
 if(fire)optionen.abzug?.(s,wahl,sicht)
 const rakete=bug&&aktiv&&optionen.raketen!==false&&!!optionen.pilot&&fire&&!a.raketenTakt&&
  !a.abzug&&Math.abs(angle(yaw-v.yaw-a.rohrYaw))<.049&&Math.abs(pitch-a.rohrPitch)<.052
 if(!bug)return {x,dx,dy,aim:d>183&&ausgerichtet,fire,alt:v.secondary!==sek}
 const bisher=druck.get(s)
 const gehalten=aktiv&&bisher?.id===wahl.id&&t<bisher.bis&&ausgerichtet
 const neu=rakete&&!gehalten&&!a.laden&&a.raketen.some(Boolean)&&(!bisher||t>bisher.pause)
 if(neu)druck.set(s,{id:wahl.id,bis:t+(unsicher?.23:.58),pause:t+(genau?1:2.3)})
 else if(!gehalten&&bisher)bisher.bis=0
 const laden=aktiv&&!unsicher&&!a.laden&&a.reserve>0&&a.raketen[0]+a.raketen[1]<=4&&
  !neu&&!gehalten&&t>122&&t<144
 return {x,dx,dy,aim:d>183&&ausgerichtet,fire,alt:!!neu,altHeld:!!(gehalten||neu),paveLaden:laden}
}
