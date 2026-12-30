// Nordorientierte Bauvorschau. Die Farbe beschreibt die Schussbahn zur
// Zielhöhe, unabhängig von Munition, vorübergehendem Stromausfall und Preis.
import {module82} from './werkhof-basis82.js'
import {geschuetz86} from './werkhof-posten86.js'
import {hoehe86,imFeuerbereich86} from './werkhof-abwehr86.js'
import {hoehe87} from './werkhof-abwehr87.js'
import {amDach,muendung} from './werkhof-dach.js'
import {dachSicht} from './werkhof-dachfeuer.js'
import {reichweite} from './werkhof-upgrades.js'
import {randX,randZ} from './werkhof-plan.js'
import {angle,clamp,clear,dist,face,len,smokeFree} from './space.js'

const achse={wache:1.18,mg:1.56,flak:1.44,granat:1.18,turm:1.52,rakete:1.46,flamme:1.28,
 schrot:1.22,bunker:1.84,praezision:1.65,minigun:1.45,moerser:1.12,abfang:1.52}
export const achse91=art=>module82[art].achse||hoehe87[art]||hoehe86[art]||achse[art]||1.56
const innen={granat:7,rakete:8,praezision:12,moerser:16}
const luftabwehr=new Set(['ciws','abfang','flak'])

function bogenFrei(s,p,q,t){
 let a=p
 for(let i=1;i<=10;i++){
  const f=i/10
  const z={x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f+4.905*t*t*f*(1-f),z:p.z+(q.z-p.z)*f}
  if(!clear(s,a,z))return false
  a=z
 }
 return true
}

export function schussfeld(s,b){
 const art=b.art,m=module82[art],dach=amDach(b)
 const p=dach?muendung(b):{x:b.x,y:b.y+achse91(art),z:b.z}
 const radius=m.radius*(dach?reichweite(s.hof,art):1)
 const luft=m.luft||luftabwehr.has(art)
 const y=luft?b.y+12:art==='wache'?1.1:art==='rakete'?1.12:1.06
 function frei(x,z){
  const q={x,y,z}
  if(dach)return dachSicht(s,b,p,q)
  const d=art==='moerser'?dist(p,q):len(p,q)
  if(!imFeuerbereich86(b,q,d)||d<(innen[art]||0))return false
  if(art==='bunker'&&Math.abs(angle(face(b,q)-b.grundwinkel))>Math.PI/3)return false
  if(!clear(s,p,q)||!smokeFree(s,p,q))return false
  const t=art==='moerser'?2+d/32:art==='granat'?d/38:art==='salve'?d/31:m.bogen?d/m.bogen:0
  return !t||bogenFrei(s,p,q,t)
 }
 return {p,radius,frei,ziel:luft?'Luft +12 m':art==='panzerabwehr'||art==='rakete'?'Fahrzeuge':'Boden'}
}

export function bauGeschuetz(e){
 const b=e?.teil
 if(!b||e.art==='service'||e.art==='verkauf'||e.art==='abbau')return
 if(geschuetz86.has(b.art)||b.art==='nest'||b.art==='bunker')return b
}

// Erst grobe Sektoren, dann verfeinern. Das Zeitbudget gilt pro Bild.
// Bei einem Standortwechsel wird die alte Abdeckung sofort verworfen.
export function feldkarte(canvas){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 const raster=document.createElement('canvas')
 raster.width=w;raster.height=h
 const farbe=raster.getContext('2d')
 let teil,profil,f,x0,z0,spalte,zeile,block,bauNr
 function beginn(s,b){
  teil=b;profil=schussfeld(s,b);bauNr=s.hof.bauNr
  f=Math.max(1,(h-22)/(2*profil.radius))
  x0=clamp(w/2-f*b.x,w-w*f/2,w*f/2)
  z0=clamp(h/2-f*b.z,h-h*f/2,h*f/2)
  farbe.clearRect(0,0,w,h)
  spalte=zeile=0;block=48
 }
 function verfeinern(){
  const bis=performance.now()+2
  do{
   const x=(spalte+block/2-x0)/f,z=(zeile+block/2-z0)/f
   farbe.clearRect(spalte,zeile,block,block)
   if(Math.abs(x)<randX&&Math.abs(z)<randZ&&Math.hypot(x-teil.x,z-teil.z)<=profil.radius){
    farbe.fillStyle=profil.frei(x,z)?'#35e492a6':'#ff534f91'
    farbe.fillRect(spalte,zeile,block,block)
   }
   spalte+=block
   if(spalte>=w){
    spalte=0;zeile+=block
    if(zeile>=h){zeile=0;block/=2}
   }
  }while(block>=6&&performance.now()<bis)
 }
 return (s,b,grund)=>{
  if(!teil||bauNr!==s.hof.bauNr||teil!==b&&['art','x','y','z','grundwinkel'].some(k=>teil[k]!==b[k]))beginn(s,b)
  if(block>=6)verfeinern()
  c.save()
  c.fillStyle='#101e23';c.fillRect(0,0,w,h)
  c.drawImage(grund,x0-w*f/2,z0-h*f/2,w*f,h*f)
  const x=x0+b.x*f,z=z0+b.z*f
  c.beginPath();c.arc(x,z,profil.radius*f,0,2*Math.PI)
  c.save();c.clip();c.drawImage(raster,0,0);c.restore()
  c.strokeStyle='#fff8df';c.lineWidth=2;c.setLineDash([7,5]);c.stroke();c.setLineDash([])
  c.fillStyle='#fff8df';c.font='bold 23px Text';c.textAlign='center'
  c.fillText('N',w/2,24)
  c.translate(x,z);c.rotate(s.p.yaw)
  c.beginPath();c.moveTo(0,-23);c.lineTo(-10,8);c.lineTo(0,4);c.lineTo(10,8);c.closePath()
  c.lineWidth=5;c.strokeStyle='#101e23';c.stroke();c.fillStyle='#ffdc76';c.fill()
  c.restore()
  return profil.ziel+' · '+Math.round(profil.radius)+' m'
 }
}
