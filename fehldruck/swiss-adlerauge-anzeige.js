import {eyes,face,angle,len,clamp,wall,vec,add,clear} from './space.js'
import {muzzle,current,weaponSpec} from './weapons.js'
import {aimHit} from './combat.js'
import {drohnenBlick,drohnenOrt,kamerarauch,pultGriff} from './swiss-adlerauge-drohnen.js'
import {talKoerper} from './swiss-adlerauge-fahrzeuge.js'
import {treffervisier} from './swiss-trefferbild.js'

const mint='#99f6d9',gold='#ffd171',rot='#ff8068',papier='#fff9e5',grund='#091416eb'
function zeile(c,text,x,y,farbe,px,limit,band=grund){
 c.font='bold '+px+'px monospace'
 const w=Math.min(limit,c.measureText(text).width)+18,h=px+10
 c.fillStyle=band;c.fillRect(x-w/2,y-h/2,w,h)
 c.fillStyle=farbe;c.fillText(text,x,y+1,w-12)
}
function winkel(c,x,y,r,farbe,dicke=2){
 c.save();c.translate(x,y)
 for(let j=0;j<4;j++){
  c.beginPath();c.moveTo(-r,-r*.56);c.lineTo(-r,-r);c.lineTo(-r*.56,-r)
  c.lineWidth=dicke+2;c.strokeStyle='#101415ce';c.stroke()
  c.lineWidth=dicke;c.strokeStyle=farbe;c.stroke();c.rotate(Math.PI/2)
 }
 c.restore()
}
function reflex(c,s,w,h,project,q,klein,opt){
 const e=s.enemies[q.id],src=eyes(e)
 const u=clamp((s.t-q.ab)/(q.bis-q.ab)),seite=angle(face(s.p,src)-s.p.yaw)
 const glas=project(add(src,vec(e.yaw),.22))
 if(glas.visible){
  c.save();c.translate(glas.x,glas.y)
  // Der kurze Lichtreflex sitzt am Glas des Schützen. Das kleine Randzeichen
  // erinnert danach an die Richtung, ohne dessen Silhouette zu übermalen.
  const r=opt.flash?4:3+Math.sin(Math.PI*clamp(u*3.5))*(klein?10:17)
  c.fillStyle=gold;c.beginPath()
  c.moveTo(-r,0);c.lineTo(-2,-2);c.lineTo(0,-r*.7);c.lineTo(2,-2)
  c.lineTo(r,0);c.lineTo(2,2);c.lineTo(0,r*.7);c.lineTo(-2,2);c.fill()
  c.fillStyle=papier;c.beginPath();c.arc(0,0,2,0,Math.PI*2);c.fill();c.restore()
 }
 const titel=(seite<-.06?'◀ ':seite>.06?'▶ ':'▲ ')+'SCHÜTZE · '+q.name.toUpperCase()
 const y=klein?h*.255:Math.max(82,h*.133)
 zeile(c,titel,w/2,y,gold,klein?12:16,w*.36)
 c.fillStyle=rot;c.fillRect(w/2-58,y+(klein?11:13),116*u,3)
}
function strecke(c,s,w,h,fern,klein){
 const q=s.sw.adlerauge.zug,a=q.alarm
 if(s.stage<3||s.stage>=6)return
 const y=fern?(klein?53:72):klein?45:34
 const text=a?a.ort+' gesperrt · '+Math.max(0,Math.ceil(a.rest))+' s':
  q.tuer?'Abfahrt West':q.x<-17?'West · Viadukt':q.x<59?'Viadukt · Ostportal':'Einfahrt Ostportal'
 zeile(c,text,w/2,y,a?papier:mint,klein?12:16,w*(klein?.34:.4),a?'#94291ff5':grund)
 const breite=klein?154:215,x=w/2-breite/2,Y=y+(klein?15:18)
 c.fillStyle=grund;c.fillRect(x-8,Y-6,breite+16,12)
 c.fillStyle='#808582';c.fillRect(x,Y-1,breite,2)
 for(const j of [0,1,2]){
  c.fillStyle=q.phase>j?mint:q.phase===j&&a?rot:gold
  c.beginPath();c.arc(x+breite*[.05,.24,.84][j],Y,3,0,Math.PI*2);c.fill()
 }
 c.fillStyle=papier;c.fillRect(x+breite*clamp((q.x+42)/123)-2,Y-5,4,10)
}
function verdeckt(s){
 const g=current(s.w)
 if(s.w.aim<.65||g.id!=='m82'||s.w.reload||s.w.outgoing||s.w.inspect)return false
 const auge=eyes(s.p),lauf=muzzle(s),strahl=vec(s.p.yaw,s.p.pitch)
 const ziel=aimHit(s,auge,strahl,weaponSpec(s.w,g).range)
 return !clear(s,auge,lauf,0)||ziel.d>8&&!clear(s,lauf,ziel.at,.06)
}
function kamera(c,s,w,h,project,mobile,pad,klein,opt){
 const d=s.sw.adlerauge.drohnen,a=d.aktiv,b=drohnenBlick(s)
 const farbe=d.angriff?gold:a.frei===1?mint:a.ziel?gold:papier
 const x=w/2,y=h/2,px=klein?12:16,rand=klein?13:24,breite=Math.min(w*.32,px*16.5)
 const titel='PREDATOR '+(d.wahl+1)+' · '+b.name.toUpperCase()
 zeile(c,titel,rand+breite/2,rand+10,mint,px,breite)
 const ladung='P1  '+d.ladungen[0]+'/2   P2  '+d.ladungen[1]+'/2'
 zeile(c,ladung,w-rand-52-breite/2,rand+10,papier,px,breite)
 const nord=((Math.round(a.yaw*180/Math.PI)+360)%360).toString().padStart(3,'0')
 zeile(c,nord+'°  '+b.y+' m  '+(a.zoom?'3×':'1×'),rand+breite/2,rand+px+21,papier,px-1,breite)
 // Nur sichtbare Hüllen erhalten kurze Ecken. Der Zielstrahl entscheidet separat.
 for(const v of talKoerper(s)){
  if(!v.aktiv)continue
  const p=project(v)
  if(!p.visible||p.y<h*.16||p.y>h*.88)continue
  const l=len(b,v),dir={x:(v.x-b.x)/l,y:(v.y-b.y)/l,z:(v.z-b.z)/l}
  if(wall(s,b,dir,l).body?.fahrzeug!==v.id||kamerarauch(s,b,v))continue
  const r=clamp(h*1.84/l/Math.tan(b.fov*Math.PI/360),10,w*.18)
  winkel(c,p.x,p.y,r,v.id===a.ziel?farbe:'#dce9e1b3',v.id===a.ziel?2:1)
 }
 const r=klein?15:21
 winkel(c,x,y,r,farbe)
 c.fillStyle=grund;c.fillRect(x-2,y-2,5,5)
 c.fillStyle=farbe;c.fillRect(x-1,y-1,3,3)
 c.fillStyle=grund;c.fillRect(x-37,y+r+6,74,6)
 c.fillStyle=farbe;c.fillRect(x-36,y+r+7,72*a.frei,4)
 const status=d.angriff?(d.angriff.ende===null?'ANFLUG':'EINSATZ ENDE'):
  (a.frei===1?'FREI · ':a.ziel?'ERFASSE · ':'')+a.grund
 zeile(c,status,x,y+r+29,farbe,px,klein?w*.34:w*.43)
 const hilfe=pad?'A Zurück   RB Predator '+(2-d.wahl)+'   LT Zoom   RT Feuer':
  mobile?'Wechsel · Predator '+(2-d.wahl):'F Zurück    B · Predator '+(2-d.wahl)+'    Rechts Zoom    Links Feuer'
 zeile(c,hilfe,x,h-rand-12,mint,px,klein?w*.47:w*.58)
 const zeit=s.t-a.ab,ende=d.angriff?.ende
 if(!opt.motion&&(zeit<.32||ende!=null)){
  c.fillStyle='#071415'
  c.globalAlpha=ende!=null?clamp((s.t-ende-.25)/.13):clamp(1-Math.abs(zeit-(a.hand?.14:0))/.16)
  c.fillRect(0,0,w,h)
 }
}
export function adlerAnzeige(c,s,w,h,project,mobile,pad,opt){
 const {drohnen:d,warnung}=s.sw.adlerauge,klein=mobile||w<900||h<500
 c.save();c.textAlign='center';c.textBaseline='middle'
 if(pultGriff(s,opt)){
  c.fillStyle='#071415';c.globalAlpha=clamp((s.t-d.aktiv.ab)/.14);c.fillRect(0,0,w,h)
  c.restore();return
 }
 if(d.aktiv){
  kamera(c,s,w,h,project,mobile,pad,klein,opt)
  treffervisier(c,s,klein?12:16)
 }
 else{
  if(warnung)reflex(c,s,w,h,project,warnung,klein,opt)
  if(verdeckt(s))zeile(c,'MÜNDUNG VERDECKT',w/2,h*.76,gold,klein?12:16,w*.28)
 }
 strecke(c,s,w,h,!!d.aktiv,klein)
 c.restore()
}

// Dieselben beiden Umlaufbahnen liefern Modellposition und Sichtpunkt.
export function drohnenBild(k,bewegt){
 const grau=0x71838a,hell=0xc5cdc7,dunkel=0x273a41
 for(const wahl of [0,1]){
  const g=k.begin()
  g.name='Predator '+(wahl+1)
  k.ell(0,0,-.37,.91,.86,5.64,grau)
  k.ell(0,-.36,-1.78,.64,.61,.64,dunkel)
  k.box(0,.07,-.34,9.75,.137,1.05,hell,6)
  k.box(0,.1,2.23,3.75,.12,.58,grau,6)
  for(const j of [-1,1]){
   k.box(1.48*j,.43,2.29,.12,1.23,.64,grau,6,0,0,-j*.55)
   k.box(4.62*j,.08,-.34,.29,.164,1.08,wahl?0xf4b84e:0xbd3f36,6)
   k.ell(j*4.86,.08,-.34,.14,.14,.14,j>0?0x98ffe8:0xff634a,12)
  }
  k.end()
  bewegt.push(s=>{
   const d=s.sw.adlerauge.drohnen,q=drohnenOrt(wahl,s.t)
   g.visible=!d.aktiv||d.wahl!==wahl
   g.position.set(q.x,q.y,q.z);g.rotation.set(0,-q.yaw,wahl?.15:-.15,'YXZ')
  })
 }
 const flug=k.begin()
 flug.name='Predator Anflug'
 k.ell(0,0,0,.21,.21,1.62,dunkel)
 k.ell(0,0,-.91,.33,.33,.66,0xffb349,12)
 k.ell(0,0,-2.15,.17,.17,2.43,0xfff6d1,12)
 k.end()
 bewegt.push(s=>{
  const q=s.sw.adlerauge.drohnen.angriff
  flug.visible=!!q&&q.ende===null
  if(!flug.visible)return
  // Die Abgasfahne beginnt am selben Punkt wie die Optik. Auch bei 3× darf
  // ihr hinteres Ende nie die Kamera schneiden oder das ganze Ziel überdecken.
  const b=drohnenBlick(s),abstand=b?len(q.ort,b):Infinity
  flug.visible=abstand>2
  if(!flug.visible)return
  flug.scale.setScalar(b?clamp((abstand-2)/(b.fov<20?34:14)):1)
  const v=s.sw.konvoi.find(v=>v.id===q.ziel)
  flug.position.copy(q.ort)
  if(v)flug.lookAt(v.x,v.y+1.35,v.z)
 })
}
