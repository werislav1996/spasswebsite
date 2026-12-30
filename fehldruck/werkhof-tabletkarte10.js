import {hintergrund,lage} from './werkhof-karte80.js'
import {ort87} from './werkhof-abwehr87.js'
import {bezirke84,imBesitz} from './werkhof-felder85.js'
import {bereit} from './werkhof-ego83.js'

// Die Anzeige verwendet die Kartengeometrie des laufenden Einsatzes.
// Ein zweiter Tipp auf einen Stapel wählt die nächste Stellung darunter.
export function tabletkarte(s,canvas,waehlen){
 const h=s.hof,c=canvas.getContext('2d'),karte=hintergrund(true,h.maxHp)
 const w=canvas.width=karte.width,z=canvas.height=karte.height
 let marker=[]
 canvas.onclick=e=>{
  const rect=canvas.getBoundingClientRect(),f=w/rect.width
  const x=(e.clientX-rect.left)*f,y=(e.clientY-rect.top)*f
  const nah=marker.map(q=>({...q,d:Math.hypot(q.x-x,q.y-y)})).filter(q=>q.d<19*f).sort((a,b)=>a.d-b.d)
  if(!nah.length)return
  waehlen(nah.map(q=>q.b),x/5,y/5)
 }
 return (liste,wahl)=>{
  const bild=lage(s)
  marker=[]
  c.drawImage(karte,0,0)
  const punkt=(p,r,farbe,label)=>{
   const x=w/2+5*p.x,y=z/2+5*p.z
   c.fillStyle=farbe;c.strokeStyle='#09191e';c.lineWidth=5
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke()
   if(label){
    c.font='bold 46px Text,sans-serif';c.textAlign='center';c.lineWidth=12
    c.strokeText(label,x,y-37);c.fillText(label,x,y-37)
   }
   return {x,y}
  }
  for(const r of bezirke84)punkt(r,22,imBesitz(h,r)?'#6ffaca':'#ffcc7c',r.name)
  for(const e of bild.aktiv)punkt(e,13,'#ff7061')
  for(const b of liste){
   const p=ort87(b)
   marker.push({...punkt(p,16,bereit(h,b)?'#8bdeff':'#899eaa'),b})
  }
  if(wahl){
   const p=ort87(wahl)
   c.strokeStyle='#fff';c.lineWidth=7;c.beginPath()
   c.arc(w/2+p.x*5,z/2+p.z*5,34,0,Math.PI*2);c.stroke()
  }
  punkt(s.p,16,'#fff','Du')
  return bild.warnung
 }
}
