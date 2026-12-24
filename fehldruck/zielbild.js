import {unterName} from './unterlauf.js'
import {papierRuhe} from './training.js'
import {loadName} from './munition.js'
import {vec} from './space.js'
import {naechste,richtungen,schussbild} from './streuung.js'
import {current,weaponSpec,messweite,cartridge} from './weapons.js'
import {groups} from './ausruestung.js'

// Perspektivische Projektion von Richtungen, ohne Mündungsparallaxe. Die
// Kamera enthält den aktuellen Zoom, ihre Drehung auch die Blickberuhigung.
export function ebene(yaw,pitch,f){
 const co=Math.cos(yaw),si=Math.sin(yaw),ct=Math.cos(pitch),st=Math.sin(pitch)
 return d=>{
  const z=d.x*si-d.z*co,k=f/(z*ct+d.y*st)
  return {x:k*(d.x*co+d.z*si),y:k*(z*st-d.y*ct)}
 }
}
// Der Schnitt eines schrägen Kreiskegels mit der Bildebene ist eine
// Ellipse. A und B sind Halbachsen in CSS-Pixeln, auch am Bildrand.
export function schirmkreis(a,yaw,pitch,fov,h){
 const f=h*.5/Math.tan(fov*Math.PI/360)
 const m=ebene(yaw,pitch,1)(vec(a.yaw,a.pitch))
 const r=Math.tan(a.kreis.radius),q=m.x*m.x+m.y*m.y,k=1/(1-r*r*q)
 return {x:f*m.x*k*(1+r*r),y:f*m.y*k*(1+r*r),winkel:Math.atan2(m.y,m.x),
  A:f*r*(1+q)*k,B:f*r*Math.sqrt((1+q)*k)}
}
function linie(c){
 c.strokeStyle='#0a0c11df';c.lineWidth=3.7;c.stroke()
 c.strokeStyle='#fff9e7';c.lineWidth=1.8;c.stroke()
}
export function fadenkreuz(c,s,camera,h,aim){
 const g=current(s.w),modul=g.under?.active,id=modul?g.support:g.id
 // Die Schutzscheibe hat keinen Zielpunkt. Kreis und Fächer bleiben
 // deshalb auch im vollständigen Anschlag sichtbar.
 if(id==='xm25'&&aim>=.74){
  const d=messweite(s),gueltig=d!=null,luft=g.luft&&gueltig
  const radius=Math.min(h,c.canvas.clientWidth||c.canvas.width)*.418
  const farbe=gueltig?'#a0ffe1':'#ffca72'
  c.save()
  c.globalAlpha=Math.min(1,(aim-.74)/.15)
  c.scale(radius/160,radius/160)
  c.strokeStyle=farbe;c.lineWidth=1.8;c.shadowColor='#061414';c.shadowBlur=2
  c.beginPath()
  for(let j=0;j<4;j++){
   c.rotate(Math.PI/2);c.moveTo(6,0);c.lineTo(32,0)
   for(let k=1;k<5;k++){c.moveTo(24+k*12,-3);c.lineTo(24+k*12,3)}
   c.moveTo(85,62);c.lineTo(85,85);c.lineTo(62,85)
  }
  c.stroke();c.fillStyle=farbe;c.fillRect(-1.5,-1.5,3,3)
  c.textAlign='center';c.font='bold 14px monospace'
  const zeile=(y,text)=>{c.fillStyle='#081818e0';c.fillRect(-89,y-14,178,19);c.fillStyle=farbe;c.fillText(text,0,y)}
  zeile(-95,(g.zoom?4:2)+'×  '+(gueltig?d.toFixed(1)+' m  OK':'KEIN MESSPUNKT'))
  zeile(91,luft?'LUFT':g.luft?'LUFT → AUFSCHLAG':'AUFSCHLAG')
  zeile(112,g.mag?loadName(id,cartridge(s.w,g))+'  × '+g.mag:'LEER')
  c.restore()
  return
 }
 const scheibe=id==='flamer'&&g.optic==='screen'
 if(aim>=.77&&!g.akimbo&&!modul&&!scheibe)return
 // Auch im Paar zeichnet nur die nächste Hand. Sind beide gerade leer
 // oder verdeckt, bleibt das normale Kreuz wie bei der Einzelwaffe stehen.
 const a=naechste(s)[0]??(g.akimbo?schussbild(s,g,weaponSpec(s.w,g,g.turn),g.turn):null)
 if(!a)return
 const {x,y,A,B,winkel}=schirmkreis(a,-camera.rotation.y,camera.rotation.x,camera.fov,h)
 c.save();c.translate(x,y)
 if(!g.akimbo&&!modul&&!scheibe)c.globalAlpha=Math.min(1,(.77-aim)/.44)
 const r=Math.max(4,A),flinte=a.kreis.korn>0
 c.beginPath()
 if(id==='werfer'){
  // Die fehlende obere Hälfte lässt die Flugbahn im Blick.
  c.arc(0,0,Math.max(13,r),0,Math.PI)
  for(const d of [-1,1]){c.moveTo(5*d,0);c.lineTo(18*d,0)}
  for(let k=1;k<=3;k++){c.moveTo(-6+k,12+8*k);c.lineTo(6-k,12+8*k)}
  c.moveTo(-1,0);c.lineTo(1,0)
 }else if(id==='flamme'){
  c.arc(0,0,Math.max(6,Math.min(10,r)),0,Math.PI*2)
 }else if(modul&&!flinte){
  c.moveTo(-8,0);c.lineTo(-2,0);c.moveTo(2,0);c.lineTo(8,0)
  c.moveTo(0,3);c.lineTo(0,9)
 }else if(flinte){
  // Kompakte Anzeige. Die volle Streuellipse bleibt im Schussbild erhalten.
  const auto=id==='automatik'||(id==='rotation'||id==='aa12')&&g.fireMode==='auto'
  const rx=auto?Math.max(4,A*.5):r,ry=Math.max(4,auto?B*.5:B)
  for(let i=0;i<4;i++){
   const t=i*Math.PI/2,anfang=t+.21-winkel
   if(auto){
    const u=rx*Math.cos(anfang),v=ry*Math.sin(anfang)
    c.moveTo(u*Math.cos(winkel)-v*Math.sin(winkel),u*Math.sin(winkel)+v*Math.cos(winkel))
   }else c.moveTo(r*Math.cos(t+.21),r*Math.sin(t+.21))
   c.ellipse(0,0,rx,ry,winkel,anfang,t+1.36-winkel)
  }
 }else if(id==='taser'){
  for(const d of [-1,1]){c.moveTo(r*d,-3);c.lineTo(r*d,3)}
 }else if(id==='flamer'){
  const k=Math.max(.85,Math.min(1.45,h/780))
  if(g.alt)c.roundRect(-15*k,-6*k,30*k,12*k,4*k)
  else c.arc(0,0,9*k,-Math.PI*.39,Math.PI*1.39)
 }else{
  const werfer=['gl','sechser','rocket','quad','flare'].includes(id)
  const kurz=['pistol','compact','revolver','eagle','shield'].includes(id)
  for(let i=0;i<4;i++){
   if(i!==2||!werfer){c.moveTo(0,r);c.lineTo(0,r+(kurz?7:5))}
   c.rotate(Math.PI/2)
  }
  if(werfer)for(let i=1;i<=3;i++){c.moveTo(-5+i,r+6+i*7);c.lineTo(5-i,r+6+i*7)}
 }
 linie(c)
 c.restore()
}
// Normiertes Auswerteblatt für den freien Stand. Es vergleicht die
// Abgangsrichtung relativ zur jeweiligen Blickachse, ohne Fall und Mündung.
export function blattwechsel(s,neu=false){
 if(!s.practice||s.drill)return
 const b=s.papier
 if(!b||neu||!b.vorher&&b.serie.length){
  s.papier={vorher:b?.serie.length?b:b?.vorher,serie:[]}
  if(s.papier.vorher)delete s.papier.vorher.vorher
 }else delete s.papier
 if(!b||!s.papier)papierRuhe(s)
}
export function papierSchuss(s,a){
 const b=s.papier
 if(!b||!a.kreis||a.id==='bar')return
 const g=current(s.w),p=s.p
 const name=weaponSpec(s.w,g).name+(g.under?.active?' · '+unterName(g,a.load):a.load&&a.load!=='normal'?' · '+loadName(g.id,a.load):'')
 const teile=groups(g,a.variant).filter(r=>['grip','support','fireMode'].includes(r.key)&&
  !['none','factory'].includes(g[r.key])&&(r.key!=='support'||!g.akimbo)).map(r=>r.options.find(o=>o.value===g[r.key])?.label)
 const art=(g.akimbo?'Paar':'Einzel')+(teile.length?' · '+teile.join(' · '):'')
 const pose=(p.motion||p.ground===false?'Sprung':p.speed>.36?'Lauf':s.w.brace>.65?'Auflage':p.crouch?'Hocke':'Stand')+(s.w.aim>.75?' · Ziel':' · Hüfte')
 if(!b.serie.length)Object.assign(b,{name,pose,art})
 if(name!==b.name||art!==b.art)b.art='Gemischte Ausrüstung'
 if(pose!==b.pose)b.pose='Haltung gewechselt'
 b.serie.push({hand:a.hand,punkte:richtungen(a).map(ebene(p.yaw,p.pitch,12))})
 if(b.serie.length>90)b.serie.shift()
}
export function vergleich(c,s,w,h,mobile=false,links=false){
 const b=s.papier
 const items=b.vorher?[b.vorher,b]:[b]
 const hoch=w/h<.85
 // In der schmalen Ansicht bleibt Platz für die beiden Lehntasten,
 // die Zahlen oben und den rechten Daumen. Gespiegelt gilt derselbe Rand.
 const doppelt=mobile&&items.length===2
 const platz=!doppelt?Infinity:hoch?Math.max(130,(h-263)/2):Math.max(116,(w-286)/2)
 const side=Math.floor(Math.min(323,h*(hoch?.31:.48),w*(hoch?.65:.39),platz))
 const rand=hoch?(w-side)/2:w/2-side-6
 const versatz=!doppelt?0:hoch?Math.min(Math.max(0,106-rand),rand-7):Math.min(0,rand-166)
 const mitte=w/2+(links?-versatz:versatz)
 const hoehe=doppelt&&hoch?Math.min(h*.445,h-193-side):h*.445
 let limit=.32
 for(const blatt of items)for(const gruppe of blatt.serie)for(const p of gruppe.punkte)limit=Math.max(limit,Math.abs(p.x),Math.abs(p.y))
 const cm=Math.ceil(limit*10)*10,scale=side*.355*100/cm
 const dy=hoch?side*.5+6:0,dx=hoch?0:side*.5+6
 items.forEach((q,i)=>{
  const d=items.length===1?0:i*2-1
  c.save();c.translate(mitte+dx*d,hoehe+dy*d);c.scale(side/300,side/300)
  const rot='#b42d21',schwarz='#171c1b'
  c.fillStyle='#0b0e11b8';c.fillRect(-146,-144,300,300)
  c.fillStyle='#f3ecd9';c.fillRect(-150,-150,300,300)
  c.fillStyle=schwarz;c.fillRect(-150,-150,300,30)
  c.textAlign='left';c.fillStyle='#fcf1de';c.font='19px Block'
  c.fillText((i?'B':'A')+'   /   '+(q.name||'Neue Serie'),-139,-128,183)
  c.textAlign='right';c.fillStyle='#91ffea';c.fillText('12 M   ·   '+q.serie.length,-139+278,-128)
  c.translate(0,3)
  c.lineWidth=1;c.strokeStyle='#806e5666'
  for(let n=-5;n<=5;n++){
   c.beginPath();c.moveTo(n*21,-105);c.lineTo(n*21,105);c.moveTo(-105,n*21);c.lineTo(105,n*21);c.stroke()
  }
  for(let n=1;n<=5;n++){c.beginPath();c.arc(0,0,n*21,0,Math.PI*2);c.strokeStyle=n===1?rot:'#3e3d38';c.stroke()}
  c.fillStyle=rot;c.fillRect(-9,-1,18,2);c.fillRect(-1,-9,2,18)
  c.fillStyle=schwarz;c.font='14px Text';c.fillText('±'+cm+' cm',138,-99)
  for(const [j,gruppe] of q.serie.entries())for(const p of gruppe.punkte){
   const x=p.x*scale*300/side,y=p.y*scale*300/side
   c.beginPath();c.arc(x,y,gruppe.punkte.length>1?2.8:3.85,0,2*Math.PI)
   c.strokeStyle='#fffbee';c.lineWidth=1.6;c.stroke()
   c.fillStyle=gruppe.hand==='L'?rot:gruppe.punkte.length>1?['#1f3747','#aa3b21','#117161','#815395'][j%4]:schwarz;c.fill()
  }
  c.textAlign='center';c.font='bold 14px Text';c.fillStyle=schwarz
  c.fillText(q.art||'Abgangsrichtung · ohne Geschossfall',0,126,284)
  c.font='13px Text';c.fillText(q.pose||'Zum Vergleich feuern',0,141)
  c.restore()
 })
}
