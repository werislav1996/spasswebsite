import {clamp} from './space.js'
import {feuerrate,reichweite} from './werkhof-upgrades.js'
import {flotte87,folge87,modus87,windradius87} from './werkhof-flotte87.js'
import {magazin87} from './werkhof-flug87.js'

// Skalen und Rahmen bleiben auf dem zweidimensionalen Sichtgerät. Der
// Mittelpunkt ist auf allen Zoomstufen die tatsächliche Schussachse.
export function flugbild87(c,h,b,w,v,pad,mobil,text,projekt,marken){
 const a=h.luft,f=flotte87[a.art],m=modus87(a),q=magazin87(a),t=h.zeit
 const jet=a.art==='a10',drohne=a.art==='reaper',leicht=a.art==='littlebird'
 const x=w*.5,y=v*.5,eng=mobil||v<510||w<900,em=clamp(v*.022,11,18),r=em*(eng?1.3:1.64)
 const rate=feuerrate(h,a.art),laden=m.laden/rate
 const frei=t+1e-8>=a.schuss,farbe=f.farbe
 const zeile=(s,l,k,breite,col=farbe)=>text(s,l,k,em,col,0,breite)
 const linie=(...punkte)=>{
  c.beginPath();c.moveTo(punkte[0],punkte[1])
  for(let i=2;i<punkte.length;i+=2)c.lineTo(punkte[i],punkte[i+1])
  c.stroke()
 }
 const ring=(radius,start=0,ende=2*Math.PI)=>{
  c.beginPath();c.arc(0,0,radius,start,ende);c.stroke()
 }
 c.save()
 // Zwei Cockpitrahmen und eine offene Kanzel für den leichten Heli.
 // Die Drohne hat stattdessen einen flachen Sensorrahmen mit Eckmarken.
 c.strokeStyle='#101a20d9';c.lineJoin='round'
 for(const seite of [1,-1]){
  c.save()
  if(seite===-1){c.translate(w,0);c.scale(-1,1)}
  if(drohne||a.zoom){
   c.lineWidth=2;c.strokeStyle=farbe
   for(const oben of [true,false]){
    c.save()
    if(!oben){c.translate(0,v);c.scale(1,-1)}
    linie(w*.035,v*.21,w*.035,v*.09,w*.09,v*.09)
    c.restore()
   }
  }else{
   const u=jet?.16:leicht?.05:.105
   c.lineWidth=eng?8:16
   linie(w*u,-12,0,v*.34,-4,v*.72,w*u,v+8)
   c.strokeStyle='#889fa581';c.lineWidth=2
   linie(w*u+7,0,7,v*.34,5,v*.72,w*u+9,v)
   if(!leicht){
    c.lineWidth=eng?7:13;c.strokeStyle='#0c181edb'
    linie(0,v*.86,w*.12,v*.94,w*.19,v*.94,w*.25,v)
   }
  }
  c.restore()
 }
 marken()
 if(!(h.stoerung>t)&&!h.radarDefekt84){
  // Der Trupp sendet seine eigene Position. Für Bergung und Nachschub
  // erscheinen nur Kameraden, die den jeweiligen Dienst brauchen.
  if(m.dienst)for(const e of h.soldaten87){
   if(m.dienst==='bergung'?e.hp:m.dienst==='fracht'?!e.hp||e.mag===e.magMax&&e.hp===e.maxHp:!e.hp)continue
   const p=projekt({x:e.x,y:e.y+1.8,z:e.z})
   if(!p.visible||p.y<v*.25||p.y>v*.77)continue
   if(m.dienst==='fracht')zeile('↓',p.x,p.y-em,em*2,'#82ffec')
  }
  if(drohne)for(const q of h.ladungen){
   const e=q.folge87
   if(!e)continue
   const p=projekt({x:e.x,y:e.box?e.box.y:e.y+1,z:e.z})
   if(!p.visible||p.y<v*.2||p.y>v*.79)continue
   const alpha=h.kontaktstaerke?.(e)??1
   if(!alpha)continue
   if(alpha<1){c.save();c.globalAlpha*=alpha}
   c.strokeStyle='#ffda89';c.lineWidth=1.5
   const d=r*(1.4+.15*Math.sin(t*7))
   linie(p.x,p.y-d,p.x+d,p.y,p.x,p.y+d,p.x-d,p.y,p.x,p.y-d)
   if(alpha<1)c.restore()
  }
 }
 const kurs=((Math.round((b.yaw-b.roll)*180/Math.PI)+360)%360).toString().padStart(3,'0')
 if(!eng){
  c.strokeStyle=farbe;c.lineWidth=1.35
  const l=x-w*.28
  for(let i=-5;i<=5;i++){
   const j=y+(i+b.pitch*180/Math.PI/5%1)*em*1.62
   linie(l,j,l+em*(i%2?.46:.82),j)
  }
  linie(l-em*.8,y-em*.35,l,y,l-em*.8,y+em*.35)
  zeile(Math.round(b.pitch*180/Math.PI)+'°',l-em*2.5,y,em*3)
  zeile(f.ruf+'   /   '+Math.round(b.y)+' m',l,y-em*10,w*.2)
  zeile(kurs+'°   /   '+Math.round(a.tempo)+' m/s',x+w*.28,y+em*10,w*.23)
 }
 c.save();c.translate(x,y)
 c.shadowColor='#030f14';c.shadowBlur=3;c.lineWidth=1.75;c.strokeStyle=farbe
 if(m.dienst){
  ring(r*1.27)
  linie(-r*.46,-r*.64,-r*.46,r*.64);linie(r*.46,-r*.64,r*.46,r*.64)
  linie(-r*.46,0,r*.46,0)
 }else if(drohne||m.id==='rocket'){
  c.save()
  if(!drohne)c.rotate(Math.PI/4)
  for(let j=0;j<4;j++){linie(-r,-r*.38,-r,-r,-r*.38,-r);c.rotate(Math.PI/2)}
  c.restore()
  linie(-r*.3,0,r*.3,0);linie(0,-r*.3,0,r*.3)
 }else{
  const rd=r*(.7+.27*a.pull)
  if(!leicht)ring(rd)
  for(let j=0;j<4;j++){
   if(leicht)linie(-rd*.7,-rd,0,-rd*.58,rd*.7,-rd)
   else linie(0,rd*.63,0,rd*1.42)
   c.rotate(Math.PI/2)
  }
  ring(1.8)
 }
 if(jet){
  // Das Dreieck führt den Flugkurs relativ zum unabhängigen
  // Zielbehälter, auch beim Überflug über die gespeicherte Marke.
  c.save();c.rotate(a.kurs-b.yaw+b.roll)
  linie(-r*.22,-r*1.96,0,-r*2.28,r*.22,-r*1.96)
  c.restore()
  c.rotate(-a.bank*.43)
  for(const d of [-1,1])linie(d*r*2.8,0,d*r*1.5,0,d*r*1.5,r*.22)
 }
 c.restore()
 if(!frei&&(!q.mag||!m.auto)){
  c.save();c.translate(x,y);c.lineWidth=3;c.strokeStyle='#ffc366'
  ring(r*1.57,-Math.PI/2,-Math.PI/2+6.28*clamp(1-(q.bis-t)/(q.mag?m.takt/rate:laden)))
  c.restore()
 }
 if(a.last&&t-a.last.ab<1.25){
  const pos=projekt(a.last),phase=(t-a.last.ab)/1.25
  if(pos.visible){
   c.strokeStyle=farbe;c.lineWidth=1.65
   const z=pos.y-(a.last.art==='bergung'?phase:1-phase)*r*4
   linie(pos.x,pos.y-r*5,pos.x,z);c.strokeRect(pos.x-r*.27,z,r*.54,r*.54)
  }
 }
 if(h.nurOptik){c.restore();return}
 if(m.dienst&&!eng&&!h.bordName){
  const auftrag=m.dienst==='trupp'?'Lufttrupp   '+h.soldaten87.filter(e=>e.dienst==='luft').length+' / 6':
   (m.dienst==='bergung'?'+  Verwundete':'↓  Nachschub')+'   /   '+Math.round(windradius87[m.dienst]*reichweite(h,a.art)*10)/10+' m'
  zeile(auftrag,x,y+3.6*r,w*.28)
 }
 const qtt=h.quittung
 if(a.bis>t||qtt?.bis>t)zeile(a.bis>t?a.hinweis:qtt.text,x,y+2.4*r,w*.38,'#ffda89')
 const sek=(q.bis-t).toFixed(1)+' s'
 const zustand=m.dienst?frei?'BEREIT':sek:q.mag?q.mag+' / '+m.mag:sek
 // In Huttwils Hochformat oberhalb der regulären Touch-Tasten bleiben.
 const hoch=a.fernoptik&&mobil&&w<v
 const leiste=hoch?clamp(v-212-em,v*.59,v*.745):eng?y+v*.245:v*.846
 const breite=Math.min(w*(eng?.43:.5),em*25)
 c.fillStyle='#0c191ee6';c.fillRect(x-breite*.5,leiste-em,breite,em*2)
 c.fillStyle=farbe;c.fillRect(x-breite*.5,leiste+em,breite*(q.mag?q.mag/m.mag:clamp(1-(q.bis-t)/laden)),2.5)
 zeile((h.bordName?h.bordName(m):m.name)+'   /   '+zustand+(a.zoom?'   '+(a.fernoptik?.faktor??3)+'×':''),x,leiste,breite*.93)
 if(!mobil){
  const naechste=f.modi[folge87(a)],wechsel=h.bordName?h.bordName(naechste):naechste.name
  const steuern=jet?'Lenken · Tempo':'Fliegen'
  zeile((pad?'LS ':'WASD ')+steuern+'    '+(pad?'RB ':'B ')+wechsel+'    '+(pad?'LT':'RMB')+' Zoom',x,leiste+em*2.3,w*.58)
 }
 c.restore()
}
