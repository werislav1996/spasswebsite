import {inMap} from './flugbahn.js'
import {naechste} from './streuung.js'
import {wurf,tempo,fall,weg,flugzeit} from './wurfbogen.js'
// Eingaben und Kamera benutzen dieselben Punkte wie die Simulation.
import {zuenden53} from './kampf53.js'
import {kamera142,lenken142} from './feld142.js'
import {linsenbild,linsensteuerung} from './technik138.js'
import {absetzen138} from './bodendrohne138.js'
import {startzeitFPV} from './bewegung44.js'
import {vorschau53} from './salve53.js'
import {kamera136,moerser142,peilziel142} from './spezial136.js'
import {vec,add,eyes,wall,clear,clamp} from './space.js'
import {schnitt120,masse120,arsenal120} from './arsenal120.js'
import {laufDelta,aufsatzLaenge} from './arms-punkte.js'

// Derselbe Schwenkweg für Modell, Mündung, Kamera und Laser. Die
// Kontur vor dem Gelenk wächst beim Lauf- oder Mündungswechsel mit.
export const drehpunkt120=227
const winkel=[0,-1.13,1.13]
export function schwenk120(w,t){
 const i=w.winkel120||0
 const u=Number.isFinite(w.schwenk120)?clamp((t-w.schwenk120)/.18):1
 const blend=u*u*(3-2*u)
 return winkel[(i+2)%3]*(1-blend)+winkel[i]*blend
}
export function ecke(s){
 const {p,w}=s,g=w.slots[w.slot]
 if(g?.id!=='corner'||w.outgoing||w.install||s.sw?.seat)return null
 const seite=schwenk120(w,s.t)
 if(!seite&&!w.winkel120)return null
 const vor=(masse120.corner[0]-drehpunkt120)/1000
 const von=eyes(p),achse=vec(p.yaw,p.pitch),dreh=add(von,achse,arsenal120.corner.gun.reach-vor)
 const yaw=p.yaw+seite
 const ende=add(dreh,vec(yaw,p.pitch),vor+(laufDelta(g)+aufsatzLaenge(g))/1000)
 const frei=!s.flags||clear(s,von,dreh,0)&&clear(s,dreh,ende,0)
 return {...ende,yaw,pitch:p.pitch,frei}
}
export const spannung=(w,t)=>w.zug120==null?0:clamp((t-w.zug120)/.8)
export function rakete(s){
 return s.w.slots[s.w.slot]?.id==='tvrocket'&&!s.sw?.seat&&!s.w.outgoing&&s.p.hp>0?
  s.projectiles?.find(q=>q.item==='tvrocket'&&!q.frei):null
}
export function sensor(s){
 const bild=kamera142(s);if(bild)return bild
 if(s.monitor138)return linsenbild(s)
 if(s.drohne136?.zeit<startzeitFPV||s.boden138?.dienst==='hand'&&s.boden138.zeit<absetzen138)return null
 const neu=kamera136(s)
 if(neu)return neu
 const q=rakete(s)
 if(q)return {...q,yaw:Math.atan2(q.vx,-q.vz),pitch:Math.asin(clamp(q.vy/36,-1,1)),art:'tv',fov:72}
 if(s.w.aim>.52&&!s.w.reload){
  const k=ecke(s)
  if(k?.frei)return {...k,art:'ecke',fov:62}
 }
 return null
}
export function lenke(s,i){
 i=lenken142(s,i);if(i.inputLocked)return i
 if(s.monitor138)return linsensteuerung(s,i)
 const q=rakete(s)
 if(!q)return i
 if(i.alt||i.cancel||i.slot!=null||i.wheel){
  q.frei=true
  return {...i,alt:false,dx:0,dy:0,fire:false,pressed:false}
 }
 const yaw=Math.atan2(q.vx,-q.vz)+(i.dx||0)*.75
 const pitch=clamp(Math.asin(clamp(q.vy/36,-1,1))+(i.dy||0)*.75,-1.49,1.49)
 const d=vec(yaw,pitch)
 q.vx=d.x*36;q.vy=d.y*36;q.vz=d.z*36
 // Der Körper bleibt in der Welt und kann weiterhin getroffen werden.
 return {inputLocked:true,crouch:i.crouch}
}
export function zusatz(s,g,emit){
 const {w,t}=s,id=g.id
 let text
 if(id==='corner'){
  w.schwenk120=t
  w.winkel120=((w.winkel120||0)+1)%3
  text=['Gerade','Links · zum Monitor zielen','Rechts · zum Monitor zielen'][w.winkel120]
 }else if(id==='mortar'){
  w.bogenAb111=t
  w.hoch120=!w.hoch120;text=w.hoch120?'Hoher Bogen':'Flacher Bogen'
 }else if(id==='sticky'){
  if(!w.wahl138&&(g.gruppe53||g.zeit53)){zuenden53(s,g.gruppe53||0,emit);return true}
  if(s.haft120?.length)w.zuenden120=true
  text=w.zuenden120?(w.wahl138>0?'Einzelzündung':'Haftladungen gezündet'):'Keine Haftladung gesetzt'
 }else if(id==='saw'){
  w.motor120=!w.motor120&&g.mag>0
  text=w.motor120?'Motor läuft':'Motor aus'
  w.anlauf120=w.motor120?t:null
 }else if(schnitt120(id)){
  w.hieb120=t
  w.ready=t+.44
  emit({type:'mechanic',id,action:'swing',time:t,hand:'R'})
  return true
 }else return false
 w.ready=t+.18
 emit({type:'mechanic',id,action:'mode',time:t,hand:'R'})
 emit({type:'hint',text,duration:1.12})
 return true
}
// Die Vorschau und das Geschoss erhalten denselben Abflugwinkel.
export {wurf}
export function abflug120(s,von,paar=vorschau53(s,von,peilziel142(s))){
 const ziel=paar??moerser142(s,von),blick=ziel??naechste(s)[0]
 return ziel??{yaw:blick.yaw,pitch:wurf(blick.pitch,s.w.hoch120,von.y-s.p.y)}
}
export function bogenlinie(s,von,paar){
 const {yaw,pitch}=abflug120(s,von,paar)
 const v=vec(yaw,pitch),punkte=[von]
 let rest=weg
 for(let j=1;j<=flugzeit*20&&rest>0;j++){
  const t=j*.05,ziel=add(von,v,tempo*t),p=punkte.at(-1)
  ziel.y-=fall*.5*t*t
  const d=Math.hypot(ziel.x-p.x,ziel.y-p.y,ziel.z-p.z)
  const hit=wall(s,p,{x:(ziel.x-p.x)/d,y:(ziel.y-p.y)/d,z:(ziel.z-p.z)/d},Math.min(rest,d))
  punkte.push(hit.at)
  if(hit.body)break
  rest-=d
 }
 return punkte
}

export function anzeige120(s,g,c,w,h,project,text,muzzle){
 const {id}=g,m=w/2,y=h/2,farbe='#76e4d0'
 const fern=sensor(s)
 if(['anflug','turm','durchblick','bolzen'].includes(fern?.art))return
 if(fern?.art==='fpv'||fern?.art==='lenk'||fern?.art==='kette')return
 c.save()
 if(fern){
  const tv=fern.art==='tv',r=Math.min(m,y)*.63
  c.strokeStyle=farbe;c.lineWidth=2
  c.strokeRect(9,9,w-18,h-18)
  for(const x of [-1,1])for(const d of [-1,1]){
   c.beginPath();c.moveTo(m+x*r,y+d*(r*.68-17));c.lineTo(m+x*r,y+d*r*.68)
   c.lineTo(m+x*(r-17),y+d*r*.68);c.stroke()
  }
  text(tv?'FALKE   /   KAMERA    '+Math.ceil(fern.range)+' m':'C1   /   '+['GERADE','LINKS','RECHTS'][s.w.winkel120],m,y-r*.68-10,15,farbe)
  c.fillStyle=farbe;c.fillRect(m-2,y-2,4,4)
 }else if(id==='corner'&&s.w.winkel120){
  text(ecke(s)?.frei?'Zum Monitor zielen':'Kamera verdeckt',m,y+62,14,farbe)
 }else if(id==='compound'&&s.w.zug120!=null){
  const t=spannung(s.w,s.t)
  c.fillStyle='#101519';c.fillRect(m-46,y+35,92,7)
  c.fillStyle=t===1?'#ffbe57':farbe;c.fillRect(m-44,y+37,88*t,3)
 }else if(id==='sticky'){
  const n=s.haft120?.length||0
  for(let j=0;j<6;j++){
   c.fillStyle=j<n?'#ffad48':'#43505b'
   c.fillRect(m-29+j*10,y-34,8,4)
  }
 }else if(id==='mortar'&&s.w.aim>.4&&!s.w.reload){
  const von=muzzle(s),peilung=peilziel142(s),paar=vorschau53(s,von,peilung)
  if(peilung?.system==='mortar'&&!paar&&!moerser142(s,von)){
   text('Ausser Reichweite',m,y-42,14,'#ffad48')
  }else{
   const punkte=bogenlinie(s,von,paar),ende=punkte.at(-1),punkt=project(ende)
   const modus=paar?(s.w.salvenziel53?'2/2 FLACH':'1/2 HOCH'):s.w.hoch120?'HOCH':'FLACH'
   const imFeld=inMap(s,ende),distanz=Math.hypot(ende.x-von.x,ende.z-von.z)
   text(modus+'  ·  '+(imFeld?Math.round(distanz)+' m':'Ausserhalb'),m,y-42,14,farbe)
   c.strokeStyle=farbe;c.lineWidth=1.6
   c.setLineDash([4,6]);c.beginPath()
   let verbunden=false
   for(const p of punkte){
    const q=project(p)
    if(q.visible){
     if(verbunden)c.lineTo(q.x,q.y)
     else c.moveTo(q.x,q.y)
    }
    verbunden=q.visible
   }
   c.stroke();c.setLineDash([])
   if(imFeld&&punkt.visible){
    c.beginPath();c.arc(punkt.x,punkt.y,8,0,Math.PI*2);c.stroke()
   }
  }
 }
 c.restore()
}
