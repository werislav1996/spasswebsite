import {aimHit} from './combat.js'
import {granatwerfer} from './werkstatt-klassen.js'
import {bolzenTempo,flightProfiles,flightProfile} from './flugbahn.js'
import {unterName} from './unterlauf.js'
import {papierRuhe} from './training.js'
import {loadName} from './munition.js'
import {vec} from './space.js'
import {leiterwaffe,naechste,richtungen,schussbild} from './streuung.js'
import {muzzle,muzzleBlocked,current,weaponSpec,messweite,cartridge} from './weapons.js'
import {groups} from './ausruestung.js'
import {aktiveHand} from './handwahl.js'
import {handVorrat} from './arsenal112-mechanik.js'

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
 if(a.kreis.form){
  const {mitte,korn,form}=a.kreis
  const r=2.145966026289347*f
  return {x:f*m.x,y:f*m.y,winkel:0,A:r*Math.hypot(mitte,korn*(form===1?1.47:.39)),B:r*Math.hypot(mitte,korn*(form===1?.39:1.47))}
 }
 const r=Math.tan(a.kreis.radius),q=m.x*m.x+m.y*m.y,k=1/(1-r*r*q)
 return {x:f*m.x*k*(1+r*r),y:f*m.y*k*(1+r*r),winkel:Math.atan2(m.y,m.x),
  A:f*r*(1+q)*k,B:f*r*Math.sqrt((1+q)*k)}
}
function linie(c){
 c.strokeStyle='#0a0c11df';c.lineWidth=3.7;c.stroke()
 c.strokeStyle='#fff9e7';c.lineWidth=1.8;c.stroke()
}
export function zielhand(s,kandidaten=naechste(s)){
 const g=current(s.w)
 const aktiv=g.akimbo&&g.handwahl&&aktiveHand(s.w,s.t)
 return aktiv&&kandidaten.find(q=>q.hand===aktiv)||kandidaten[0]
}
function gesperrteHaende(c,g,kandidaten,r){
 for(const h of ['L','R']){
  if(kandidaten.some(q=>q.hand===h))continue
  const geladen=handVorrat(g,h)
  c.fillStyle=geladen?'#ff926c':'#ffdf8a'
  c.font='bold 12px monospace';c.textAlign='center';c.textBaseline='middle'
  c.shadowColor='#0a0c11';c.shadowBlur=2
  c.fillText(h+(geladen?' ×':' 0'),(h==='L'?-1:1)*(r+21),0)
 }
}
// Teilstriche für waagerechten Abschuss. Kein Ziel- oder Einschlagmarker.
const teilungen=[10,15,20,25,30,35,40,50,60,70,75,100,125,150]
export function leiter(c,profil,f,h,id){
 const {gravity,speed,lift,maxRange}=profil
 const kurz=id==='mortar'||id==='werfer'||granatwerfer.includes(id)
 const ende=h*(kurz ? .12 : .4),abstand=kurz?14:12
 c.save()
 c.strokeStyle=c.fillStyle='#f5fff9'
 c.shadowColor='#061414';c.shadowBlur=3
 c.font='bold 11px monospace';c.textAlign='left';c.textBaseline='middle'
 c.lineWidth=1.5;c.beginPath()
 for(const d of [-1,1]){c.moveTo(d*5,0);c.lineTo(d*(kurz?13:20),0)}
 c.moveTo(0,kurz?-10:-14);c.lineTo(0,-5);c.fillRect(-1,-1,2,2)
 // Den Mörser führt der berechnete Einschlagring.
 if(id==='mortar'){c.stroke();c.restore();return}
 // Nur nahe Teilstriche zeigen. Die Position bleibt auch bei Zoom
 // die echte Projektion, damit die Meterangaben weiter stimmen.
 let last=0,anzahl=0
 for(const m of teilungen){
  const y=f*(gravity*m/(2*speed*speed)-lift/speed)
  if(m>maxRange||y>ende)break
  if(y-last<(last?abstand:8))continue
  const b=kurz?(m%10===0?6:4):m%25===0?10:6
  if(!kurz){c.moveTo(0,last+3);c.lineTo(0,y)}
  c.moveTo(-b,y);c.lineTo(b,y)
  c.fillText(String(m),kurz?10:14,y);last=y
  if(kurz&&++anzahl===3)break
 }
 c.stroke();c.restore()
}

// Einmal je Bild für Handkamera und HUD. Absehen auf die Laufachse,
// nicht auf den späteren Einschlag des fallenden Geschosses legen.
export function laufziel(s,camera){
 const w=s.w,g=current(w),id=g.under?.active?g.support:g.id
 if(w.aim>=.77)return
 if(w.inspect||w.reload||w.outgoing||w.sprint>.45||s.pose)return
 const a=zielhand(s)
 if(!a?.laufblick)return
 const von=muzzle(s,a.hand),richtung=vec(a.yaw,a.pitch)
 const hit=aimHit(s,von,richtung,weaponSpec(w,g,a.hand).range)
 const punkt=camera.position.clone().copy(hit.at).project(camera)
 if(muzzleBlocked(s,a.hand))return {x:0,y:0,zu:true,id}
 if(!Number.isFinite(punkt.x+punkt.y)||punkt.z>1)return
 return {x:punkt.x,y:punkt.y,zu:false,id}
}
export function fadenkreuz(c,s,camera,h,aim){
 const g=current(s.w),modul=g.under?.active,id=modul?g.support:g.id
 if(s.w.reload||s.w.sprint>.45||s.w.outgoing)return
 const leiterbild=leiterwaffe(id),profil=leiterbild&&flightProfile(id,modul?g.under.rounds[0]:cartridge(s.w,g))
 const f=h/(2*Math.tan(camera.fov*Math.PI/360))
 // Die Schutzscheibe hat keinen Zielpunkt. Kreis und Fächer bleiben
 // deshalb auch im vollständigen Anschlag sichtbar.
 if(id==='xm25'&&aim>=.74){
  const d=messweite(s),gueltig=d!=null,luft=g.luft&&gueltig
  const radius=Math.min(h,c.canvas.clientWidth||c.canvas.width)*.418
  const farbe=gueltig?'#a0ffe1':'#ffca72'
  c.save()
  c.globalAlpha=Math.min(1,(aim-.74)/.15)
  // Im Hochformat Platz für die Zündart im unteren Glasrand lassen.
  leiter(c,profil,f,Math.min(h,radius*3.3),id)
  c.scale(radius/160,radius/160)
  c.fillStyle=farbe
  c.textAlign='center';c.font='bold 14px monospace'
  const zeile=(y,text)=>{c.fillStyle='#081818e0';c.fillRect(-89,y-14,178,19);c.fillStyle=farbe;c.fillText(text,0,y)}
  zeile(-95,(g.zoom?4:2)+'×  '+(gueltig?d.toFixed(1)+' m  OK':'KEIN MESSPUNKT'))
  zeile(91,luft?'LUFT':g.luft?'LUFT → AUFSCHLAG':'AUFSCHLAG')
  zeile(112,g.mag?loadName(id,cartridge(s.w,g))+'  × '+g.mag:'LEER')
  c.restore()
  return
 }
 const scheibe=id==='flamer'&&g.optic==='screen'
 if(!leiterbild&&aim>=.77&&!g.akimbo&&!modul&&!scheibe)return
 // Auch im Paar zeichnet nur die nächste Hand. Sind beide gerade leer
 // oder verdeckt, bleibt das normale Kreuz wie bei der Einzelwaffe stehen.
 const kandidaten=naechste(s)
 const a=zielhand(s,kandidaten)??(g.akimbo?schussbild(s,g,weaponSpec(s.w,g,g.turn),g.turn):null)
 if(!a)return
 const {x,y,A,B,winkel}=schirmkreis(a,-camera.rotation.y,camera.rotation.x,camera.fov,h)
 const punkt=camera.userData?.laufziel
 c.save()
 if(punkt?.id===id){
  c.translate(punkt.x*h*camera.aspect/2,-punkt.y*h/2)
  if(punkt.zu){
   c.strokeStyle='#ff5145';c.lineWidth=2.5;c.beginPath()
   for(const d of [-1,1]){c.moveTo(-8,8*d);c.lineTo(8,-8*d)}
   c.stroke();c.restore();return
  }
 }else c.translate(x,y)
 if(leiterbild){leiter(c,profil,f,h,id);c.restore();return}
 if(!g.akimbo&&!modul&&!scheibe)c.globalAlpha=Math.min(1,(.77-aim)/.44)
 const r=Math.max(4,A),flinte=a.kreis.korn>0
 c.beginPath()
 if(id==='luchs'){
  // Fallmarken für 20, 40 und 60 m bei waagerechter Schussrichtung.
  const {gravity,lift}=flightProfiles.luchs,v=bolzenTempo(g,cartridge(s.w,g))
  const f=h/(2*Math.tan(camera.fov*Math.PI/360))
  for(const d of [-1,1]){c.moveTo(d*r,0);c.lineTo(d*(r+6),0)}
  c.moveTo(-1,0);c.lineTo(1,0)
  for(const m of [20,40,60]){
   const y=f*(gravity*m/(2*v*v)-lift/v),b=6-m/16
   c.moveTo(-b,y);c.lineTo(b,y)
  }
 }else if(id==='af2011'||id==='snake'||id==='nitro'){
  const beide=id==='af2011'||['both','dualauto','burst'].includes(g.fireMode)
  for(const d of [-1,1]){
   c.moveTo(d*(r+4),-4);c.lineTo(d*r,-4);c.lineTo(d*r,4);c.lineTo(d*(r+4),4)
   if(beide){c.moveTo(d*2,-1);c.lineTo(d*2,1)}
  }
  if(!beide){c.moveTo(-1,0);c.lineTo(1,0)}
 }else if(id==='alien'){
  c.moveTo(-.6,0);c.lineTo(.6,0)
  for(const d of [-1,1]){c.moveTo(d*r,0);c.lineTo(d*(r+3),0)}
 }else if(id==='flamme'){
  c.arc(0,0,Math.max(6,Math.min(10,r)),0,Math.PI*2)
 }else if(modul&&!flinte){
  c.moveTo(-8,0);c.lineTo(-2,0);c.moveTo(2,0);c.lineTo(8,0)
  c.moveTo(0,3);c.lineTo(0,9)
 }else if(flinte&&(!g.akimbo||['axe','judge','shockwave','double','lemat'].includes(id))){
  // Kompakte Anzeige. Die volle Streuellipse bleibt im Schussbild erhalten.
  const auto=id==='automatik'||(id==='rotation'||id==='aa12')&&g.fireMode==='auto'
  const rx=auto?Math.max(4,A*.5):r,ry=Math.max(4,auto?B*.5:B)
  for(let i=0;i<4;i++){
   const t=i*Math.PI/2,anfang=t+.21-winkel
   if(auto||a.kreis.form){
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
  const werfer=['gl','sechser','rocket','quad','flare','gm94','piat'].includes(id)
  const kurz=['pistol','compact','revolver','eagle','shield','rsh12','judge'].includes(id)
  for(let i=0;i<4;i++){
   if(i!==2||!werfer){c.moveTo(0,r);c.lineTo(0,r+(kurz?7:5))}
   c.rotate(Math.PI/2)
  }
  if(werfer)for(let i=1;i<=3;i++){c.moveTo(-5+i,r+6+i*7);c.lineTo(5-i,r+6+i*7)}
 }
 linie(c)
 // Auch bei Schrot gibt es im Paar ein einziges Kreuz. Sein Innenabstand
 // enthält Ladungsversatz und Kornstreuung. Die Seite bleibt erkennbar.
 if(g.akimbo&&g.handwahl)gesperrteHaende(c,g,kandidaten,r)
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
// Eine Vorlage lebt nur in der geöffneten Sitzung. Nach mehreren Vergleichen
// bleibt A die Referenz. Keine Rückverweise auf Übung, Waffen oder Inventar.
export function vorlage(s){
 const a=s.papier?.vorher??s.papier
 return a?.serie.length?structuredClone(a):null
}
export function papierStart(s,a){
 blattwechsel(s)
 if(s.papier&&a?.serie.length)s.papier.vorher=structuredClone(a)
}

// Die Anzahl der Abzüge und die Zahl der Punkte sind bei Schrot verschieden.
// Der Radius bezieht sich wie der Werkstattwert auf die Blickachse bei 12 m.
export function auswertung(serie){
 const radien=[]
 for(const gruppe of serie)for(const p of gruppe.punkte)radien.push(Math.hypot(p.x,p.y)*100)
 if(!radien.length)return null
 radien.sort((a,b)=>a-b)
 return {punkte:radien.length,kern:radien.filter(r=>r<=10).length,r90:radien[Math.ceil(.9*radien.length)-1]}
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
 b.werte=auswertung(b.serie)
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
 for(const q of items)if(q.werte)limit=Math.max(limit,q.werte.r90/100)
 const cm=Math.ceil(limit*10)*10,scale=94*100/cm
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
  const m=q.werte
  c.fillStyle='#dcd5bf';c.fillRect(-150,-120,300,24)
  c.fillStyle=schwarz;c.font='bold 15px Text'
  if(m){
   c.textAlign='left';c.fillText('R90  '+m.r90.toFixed(1).replace('.',',')+' cm',-139,-103,137)
   c.textAlign='right';c.fillText('≤ 10 cm   '+m.kern+' / '+m.punkte,139,-103,144)
  }else{
   c.textAlign='center';c.fillText('Zum Messen feuern',0,-103)
  }
  c.translate(0,6)
  c.lineWidth=1;c.strokeStyle='#806e5666'
  for(let n=-5;n<=5;n++){
   const r=n*18.8
   c.beginPath();c.moveTo(r,-94);c.lineTo(r,94);c.moveTo(-94,r);c.lineTo(94,r);c.stroke()
  }
  for(let n=1;n<=5;n++){c.beginPath();c.arc(0,0,n*18.8,0,Math.PI*2);c.strokeStyle='#3e3d38';c.stroke()}
  c.strokeStyle=rot;c.lineWidth=1.8;c.beginPath();c.arc(0,0,.1*scale,0,Math.PI*2);c.stroke()
  c.fillStyle=rot;c.fillRect(-8,-1,16,2);c.fillRect(-1,-8,2,16)
  if(m){
   c.save();c.strokeStyle='#117161';c.setLineDash([5,4])
   c.beginPath();c.arc(0,0,m.r90*scale/100,0,Math.PI*2);c.stroke();c.restore()
  }
  c.textAlign='right';c.fillStyle=schwarz;c.font='14px Text';c.fillText('±'+cm+' cm',140,-81)
  for(const [j,gruppe] of q.serie.entries())for(const p of gruppe.punkte){
   c.beginPath();c.arc(p.x*scale,p.y*scale,gruppe.punkte.length>1?2.8:3.85,0,2*Math.PI)
   c.strokeStyle='#fffbee';c.lineWidth=1.6;c.stroke()
   c.fillStyle=gruppe.hand==='L'?rot:gruppe.punkte.length>1?['#1f3747','#aa3b21','#117161','#815395'][j%4]:schwarz;c.fill()
  }
  c.textAlign='center';c.font='bold 14px Text';c.fillStyle=schwarz
  c.fillText(q.art||'Rot · 10 cm um die Zielmitte',0,118,284)
  c.font='13px Text';c.fillText(q.pose||'Zum Vergleich feuern',0,141)
  c.restore()
 })
}
