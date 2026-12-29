import {vec,wall} from './space.js'
import {module82} from './werkhof-basis82.js'
import {ort87,hoehe87} from './werkhof-abwehr87.js'
import {hoehe86} from './werkhof-abwehr86.js'
import {geschuetz86} from './werkhof-posten86.js'
import {ausserBetrieb} from './werkhof-module83.js'
import {aktiv85} from './werkhof-posten85.js'

// Horizontale Sichtlinie auf Höhe der Mündung, auf der pausierten
// Einsatzkarte nur für den gewählten Posten berechnen.
export function sektor87(s,b){
 const p=ort87(b),r=module82[b.art].radius
 const y=p.y+(hoehe87[b.art]??hoehe86[b.art]??1.48)
 const winkel=['kamera','nest','bunker','beobachter','claymore'].includes(b.art)?Math.PI/3:b.art==='licht'?Math.PI/2:Math.PI
 const punkte=[]
 for(let i=0;i<=96;i++){
  const a=(b.grundwinkel||0)+winkel*(i/48-1),v=vec(a)
  const {at}=wall(s,{x:p.x,y,z:p.z},v,r)
  punkte.push(at)
 }
 return punkte
}
export function symbole87(c,s,{gross,nah,y,wort,marke}){
 const h=s.hof,b=h.auswahl87
 c.save()
 if(gross&&b&&h.versorgung.bauten?.includes(b)&&(!nah||y===b.y)){
  const p=ort87(b),m=module82[b.art],an=aktiv85(h,b)&&b.rest&&!(b.ausBis83>h.zeit)&&!ausserBetrieb(h,b)
  const ton=an?'#84ffe6':'#ff9976'
  c.strokeStyle=ton;c.fillStyle=ton+'30';c.lineWidth=nah?.13:.58
  c.beginPath()
  if(geschuetz86.has(b.art)||['nest','kamera','licht','beobachter','bunker','claymore'].includes(b.art)){
   c.moveTo(p.x,p.z)
   for(const q of sektor87(s,b))c.lineTo(q.x,q.z)
  }else c.arc(p.x,p.z,m.radius,0,2*Math.PI)
  c.closePath();c.fill();c.stroke()
  marke(c,p.x,p.z,nah?.6:2.2,ton)
  wort(c,(b.name87||m.kurz||m.name)+(an?'':' · inaktiv'),p.x,p.z-(nah?1.7:5),nah?1.2:4.4,ton)
 }
 for(const q of h.konvoi87||[])if(!q.fertig&&(!nah||!y)){
  wort(c,q.hp?'▰':'×',q.x,q.z,nah?2:6,q.hp?'#ffd788':'#ff794f')
 }
 for(const e of h.soldaten87||[]){
  if(nah&&Math.abs(e.y-y)>2)continue
  const ton=e.hp?'#50d4ff':'#ffac63'
  if(gross&&e.befehl==='patrouille'){
   c.strokeStyle='#77ddfebb';c.lineWidth=nah?.11:.46;c.setLineDash([1,.7]);c.beginPath()
   c.moveTo(e.basis.x,e.basis.z);c.lineTo(e.marke.x,e.marke.z);c.stroke();c.setLineDash([])
  }
  marke(c,e.x,e.z,nah?.53:gross?1.46:2.55,ton)
  if(gross&&(!e.hp||nah||e.dienst==='wache'&&!e.slot))
   wort(c,!e.hp?'+':String(e.id+1),e.x,e.z-(nah?.96:2.7),nah?1.14:3.55,ton)
 }
 c.restore()
}
