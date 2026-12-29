import {koerper} from '../impact-pose.js'
import {ruhePose} from '../impact-gelenke.js'
import {brandPanik} from '../brand.js'

// Drei bewegliche Quellen einschliesslich Ausklang. Die drei lautesten
// Körper nach Entfernung und Abschirmung behalten beim Wechsel ihren Ort.
export function brandMischer(loop,stop,spatial,sound){
 const aktiv=new Map()
 let spaeter=0
 function aus(){
  for(const id of aktiv.keys())stop(id)
  aktiv.clear();spaeter=0
 }
 function update(s,now,leise){
  if(s.mode!=='play'||s.montage||!(s.p.hp>0)){aus();return}
  if(now<spaeter)return
  spaeter=now+.04
  const ziele=[]
  for(const e of s.enemies??[]){
   const q=e.burn||e.glow
   if(!q||s.t>=q.until||e.escaped||e.ko||e.verschüttet||e.drillAbsent||e.impact?.missing[q.anchor])continue
   const d2=(s.p.x-e.x)**2+(s.p.y-e.y)**2+(s.p.z-e.z)**2
   if(d2>26**2)continue
   const id='stoff/'+e.id+'/'+(e.generation??0)
   const alt=aktiv.get(id)
   const glut=!e.burn&&!(q.bisFlamme>s.t)
   const wert=(glut?.27:q.stark===false?.65:1)*(alt?1.1:1)/(1+d2/64)
   ziele.push({e,id,q,alt,glut,wert})
  }
  if(!ziele.length&&!aktiv.size)return
  // Keine Wandabfrage für jede einzelne Wache in einer vollen Welle.
  if(ziele.length>6){ziele.sort((a,b)=>b.wert-a.wert);ziele.length=6}
  for(const z of ziele){
   const p=ruhePose(z.e)||koerper(z.e,s.t)
   z.ort=spatial(p[z.q.anchor]??p.chest,8)
   z.wert*=z.ort.volume
  }
  if(ziele.length>3){ziele.sort((a,b)=>b.wert-a.wert);ziele.length=3}
  for(const [id,b] of aktiv){
   if(ziele.some(z=>z.id===id))continue
   stop(id);aktiv.delete(id)
   if(!b.glut&&b.e.hp>0&&!b.e.burn&&!b.e.escaped&&!b.e.drillAbsent&&!b.e.ko)
    sound('ausglut','foley',.25*b.ort.volume,2,now,.94,b.ort.pan,b.ort.lp)
  }
  for(const z of ziele){
   const {e,id,q,alt,glut,ort:a}=z
   const rolle=e.impact?.posture==='roll',zeit=s.t-(q.since??s.t)
   const hand=brandPanik(e,s.t)&&!rolle&&zeit>.12&&zeit<.29
   const kraft=glut?.11:q.stark===false?.24:.42
   const rate=[.938,1.073,.991,1.13][e.id%4]
   const vol=a.volume*(leise?.53:1)
   loop('stoffFeuer',kraft*vol*Math.min(1,(q.until-s.t)*3),a.pan,.065,
    Math.min(a.lp,glut?1570:rolle?2650:8450),rate*(glut?.75:1),id,'foley')
   if(alt&&!alt.glut&&glut)sound('ausglut','foley',.39*vol,2,now,rate,a.pan,a.lp)
   if(alt&&e.hp>0&&(rolle&&!alt.rolle||hand&&!alt.hand))
    sound('stoffSchlag','foley',vol*(rolle?.46:.29),3,now,rate*(rolle?.82:1),a.pan,a.lp)
   aktiv.set(id,{ort:a,glut,rolle,hand,e})
  }
 }
 return {aus,update}
}
