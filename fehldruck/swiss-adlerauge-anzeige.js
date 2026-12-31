import {eyes,face,angle,len,clamp,wall,vec,add,clear} from './space.js'
import {muzzle,current,weaponSpec} from './weapons.js'
import {aimHit} from './combat.js'
import {drohnenBlick,drohnenOrt,kamerarauch,pultGriff,predatorRest,ladezeit,flugtempo,fussgegner,zivilpunkt} from './swiss-adlerauge-drohnen.js'
import {bilanz,wagen} from './swiss-adlerauge-zug.js'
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
 if(s.stage<3)return
 const {leben,bord,gerettet,warnung}=bilanz(q)
 const px=klein?12:15,schmal=w<590
 const y=fern?(schmal?71:klein?20:30):h-(klein?59:83)
 const limit=w*(schmal?.74:klein?.34:.36)
 const status='Am Leben '+leben+'/8 · '+(q.gesichert?'Gerettet '+gerettet+'/8':'An Bord '+bord)
 zeile(c,status,w/2,y,papier,px,limit)
 if(q.gesichert)return
 const text=warnung||(a?a.ort+(a.rest?' · '+Math.ceil(a.rest)+' s':' übernommen'):
  q.tuer?'Abfahrt West':q.x<-17?'West · Viadukt':q.x<59?'Viadukt · Ostportal':'Einfahrt Ostportal')
 zeile(c,text,w/2,y+px+10,warnung||a?papier:mint,px,limit,warnung||a?'#94291ff5':grund)
 const breite=Math.min(limit,klein?154:215),x=w/2-breite/2,Y=y+px*2+22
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
function steuerung(mobile,pad,flug){
 return pad?(flug?'R-Stick lenkt':'RB wechselt')+' · LT Zoom · A zurück':
  mobile?'Wischen lenkt · Zoom · Zurück':(flug?'Maus lenkt':'B wechselt')+' · Rechts Zoom · F zurück'
}
// Die Wärmetaste bleibt im Hochformat neben dem Hinweis.
function hinweisX(a,mobile,w,h,opt){
 return a.fernoptik&&mobile&&w<h ? w*(opt.leftHanded ? 0.67 : 0.33) : w/2
}
// Der Höhenmesser liest den ersten wirklichen Kontakt unter der Kamera.
// Die seitlichen Teilstriche folgen der Neigung und dem aktuellen Sichtfeld.
function instrumente(c,s,w,h,b,klein,d,rest){
 const q=d.angriff,a=d.aktiv
 const px=klein?12:15,rand=klein?12:21,y=rand+9,breite=Math.min(w<590?w*.40:w*.265,px*16)
 const seite=d.wahl?'OST':'WEST',modus=q?q.boost?'BOOST':'NORMAL':seite+' · '+(a.zoom?(a.fernoptik?.faktor??3)+'×':'1×')
 const winkel=Math.round(b.yaw*180/Math.PI+360)%360
 const hoehe=Math.round(b.agl??wall(s,b,{x:0,y:-1,z:0},Math.max(1,b.y+1)).d)
 const x=rand+breite/2,rechts=w-54-x
 zeile(c,'PREDATOR · '+(q?'ANFLUG':modus),x,y,papier,px,breite-12)
 zeile(c,q?modus:'Kurs '+String(winkel).padStart(3,'0')+'°',x,y+px+10,q?.boost?gold:mint,px-1,breite-12)
 const feld=q?Math.round(flugtempo(q))+' m/s · '+Math.round(q.rest)+' m Rest':hoehe+' m AGL'
 zeile(c,feld,rechts,y,papier,px,breite-12)
 zeile(c,rest?'NACHLADEN · '+Math.ceil(rest)+' s':'BEREIT',rechts,y+px+10,rest?gold:mint,px-1,breite-12)
 c.save()
 c.font='bold '+(px-2)+'px monospace'
 c.shadowColor='#000';c.shadowBlur=3
 c.strokeStyle='#fffdf4cd';c.fillStyle=papier;c.lineWidth=1.3
 const brennweite=h*.5/Math.tan(Math.PI*b.fov/360)
 for(let grad=-90;grad<=10;grad+=a.zoom?1:2){
  const delta=grad*Math.PI/180-b.pitch
  if(Math.abs(delta)>.55)continue
  const Y=h*.5-Math.tan(delta)*brennweite
  if(Y<h*.26||Y>h*.74)continue
  const ganz=grad%(a.zoom?5:10)===0
  for(const seite of [-1,1]){
   const X=w*(.5+seite*.398)
   c.beginPath();c.moveTo(X,Y);c.lineTo(X-seite*(ganz?16:6),Y);c.stroke()
   if(ganz)c.fillText(grad+'°',X+seite*19,Y)
  }
 }
 c.restore()
}
function marken(c,s,w,h,project,b,klein){
 const {zug,drohnen:d}=s.sw.adlerauge
 const punkt=p=>{
  const bild=project(p)
  if(!bild.visible||bild.y<Math.max(h*.15,65)||bild.y>h*.86||kamerarauch(s,b,p))return
  return bild
 }
 // Die Konturen sind auch ohne Farbe unterscheidbar. Vor jedem Zeichen
 // wird gegen dasselbe Tal mit den aktuellen Toren und Hüllen geprüft.
 function symbol(p,zivil,warnung){
  const bild=punkt(p)
  if(!bild||!clear(s,b,p,.015))return
  const r=klein?4:5
  c.save();c.translate(bild.x,bild.y-10)
  c.beginPath()
  if(zivil)c.arc(0,0,r,0,Math.PI*2)
  else{c.moveTo(-r,-r*.7);c.lineTo(0,r*.55);c.lineTo(r,-r*.7)}
  c.strokeStyle=grund;c.lineWidth=4;c.stroke()
  c.strokeStyle=warnung?gold:zivil?mint:rot;c.lineWidth=2;c.stroke()
  if(warnung){c.fillStyle=gold;c.fillRect(-1,-13,2,6)}
  c.restore()
 }
 for(const e of s.enemies)if(fussgegner(s,e)&&e.id!==d.aktiv.ziel)symbol(eyes(e),false,zug.angriff?.quelle===e.id)
 for(let i=0;i<zug.passagiere.length;i++){
  const p=zivilpunkt(zug,i)
  if(p&&zug.passagiere[i]<.94)symbol(p,true,zug.angriff?.art==='perron'&&zug.angriff.ziel===i)
 }
 for(const v of talKoerper(s)){
  const zugteil=v.id==='wagen1'||v.id==='wagen2'
  if(!v.aktiv&&!zugteil||d.aktiv.ziel===v.id)continue
  const p=punkt(v)
  if(!p)continue
  const l=len(b,v),dir={x:(v.x-b.x)/l,y:(v.y-b.y)/l,z:(v.z-b.z)/l}
  const hit=wall(s,b,dir,l).body
  if(zugteil){
   if(hit?.kind!=='werksbahn')continue
   c.save();c.translate(p.x,p.y);c.rotate(-.75)
   c.beginPath();c.arc(0,0,8,0,Math.PI*2);c.moveTo(-8,0);c.lineTo(8,0)
   c.strokeStyle=grund;c.lineWidth=4;c.stroke();c.strokeStyle=gold;c.lineWidth=2;c.stroke();c.restore()
  }else if(hit?.fahrzeug===v.id)winkel(c,p.x,p.y,clamp(h*1.84/l/Math.tan(b.fov*Math.PI/360),10,w*.14),rot,1.4)
 }
}
function sinkflug(c,s,w,h,mobile,pad,klein,opt,d,b,rest,zeit){
 const {angriff:q,wahl}=d
 const x=w/2,y=h/2,px=klein?12:16,rand=klein?13:24
 const ende=q.ende!==null,farbe=ende&&q.ergebnis!=='Treffer'?gold:mint
 if(!ende){
  instrumente(c,s,w,h,b,klein,d,rest)
  winkel(c,x,y,klein?8:11,q.boost?gold:papier,1.5)
  const taste=pad?'RT':mobile?'Feuer':'Linksklick'
  const status=q.boost?'BOOST AKTIV':q.losgelassen?taste+' · Beschleunigen':taste+' loslassen'
  const unten=hinweisX(d.aktiv,mobile,w,h,opt)
  zeile(c,status,unten,h-rand-px-24,q.boost?gold:papier,px,w*.46)
  zeile(c,steuerung(mobile,pad,true),unten,h-rand-12,mint,px,klein?w*.46:w*.56)
 }else{
  // Am Kontakt endet die Bildübertragung. Die Kamera steht genau auf
  // der getroffenen Oberfläche, deren Rückseiten sonst sichtbar würden.
  c.fillStyle='#071415';c.fillRect(0,0,w,h)
  zeile(c,'P'+(wahl+1)+' · VERBINDUNG BEENDET',x,y-px-16,papier,px-1,w*.54)
  zeile(c,q.ergebnis.toUpperCase(),x,y+7,farbe,px+3,w*.46)
  c.fillStyle=farbe;c.fillRect(x-52,y+px+17,104*clamp((zeit-q.ende)/.62),2)
  if(!opt.motion){
   c.fillStyle='#071415';c.globalAlpha=clamp((zeit-q.ende-.47)/.15)
   c.fillRect(0,0,w,h)
  }
 }
}
function kamera(c,s,w,h,project,mobile,pad,klein,opt){
 const d=s.sw.adlerauge.drohnen
 predatorAnzeige(c,s,w,h,mobile,pad,klein,opt,{
  drohnen:d,blick:drohnenBlick(s),rest:predatorRest(s),dauer:ladezeit,zeit:s.t,
  markierungen:b=>marken(c,s,w,h,project,b,klein)
 })
}

// Gleiches Visier für beide Einsatzorte. Nur die Uhr, die Ziele und die
// Kamerapose kommen aus dem jeweiligen Spielmodus.
export function predatorAnzeige(c,s,w,h,mobile,pad,klein,opt,{drohnen:d,blick:b,rest,dauer,zeit,markierungen}){
 const a=d.aktiv
 if(d.angriff)return sinkflug(c,s,w,h,mobile,pad,klein,opt,d,b,rest,zeit)
 const farbe=rest?gold:mint
 const x=w/2,y=h/2,px=klein?12:16,rand=klein?13:24
 instrumente(c,s,w,h,b,klein,d,rest)
 markierungen(b)
 const r=klein?15:21
 winkel(c,x,y,r,farbe)
 c.save();c.translate(x,y)
 for(let i=0;i<4;i++){
  c.fillStyle=grund;c.fillRect(4,-1.5,r*.43,3)
  c.fillStyle=farbe;c.fillRect(4,-.5,r*.43,1);c.rotate(Math.PI/2)
 }
 c.restore()
 c.fillStyle=grund;c.fillRect(x-37,y+r+6,74,6)
 c.fillStyle=farbe;c.fillRect(x-36,y+r+7,72*(1-rest/dauer),4)
 const status=(rest?'':(pad?'RT':mobile?'Feuer':'Linksklick')+' · ')+(a.grund||'Freier Schuss')
 const distanz=a.entfernung?' · '+Math.round(a.entfernung)+' m':''
 const unten=hinweisX(a,mobile,w,h,opt)
 zeile(c,status+distanz,unten,h-rand-px-24,farbe,px,klein?w*.46:w*.58)
 zeile(c,steuerung(mobile,pad),unten,h-rand-12,mint,px,klein?w*.46:w*.58)
 const alter=zeit-a.ab
 if(!opt.motion&&alter<.32){
  c.fillStyle='#071415'
  c.globalAlpha=clamp(1-Math.abs(alter-(a.hand?.14:0))/.16)
  c.fillRect(0,0,w,h)
 }
}
// Blickrichtung der aktiven Kamera. Innenkreis am bedrohten Techniker,
// dreieckige Kerbe auf der Seite des Schützen, auch ausserhalb des Bilds.
function zugwarnung(c,s,w,h,project,klein,opt){
 const q=s.sw.adlerauge.zug,a=q.angriff
 if(!a)return
 const b=drohnenBlick(s)||{...eyes(s.p),yaw:s.p.yaw}
 const quelle=typeof a.quelle==='string'?s.sw.konvoi.find(v=>v.id===a.quelle):eyes(s.enemies[a.quelle])
 if(!quelle)return
 const ziel=a.art==='perron'?zivilpunkt(q,a.ziel):wagen(q,a.ziel)
 const rest=a.bis-q.zeit
 const farbe=rest<=3?'#ff7258':gold
 const delta=angle(face(b,quelle)-b.yaw)
 c.save()
 c.translate(w/2,h/2);c.rotate(delta)
 const r=Math.min(h*.283,w*.31)
 c.fillStyle=farbe;c.strokeStyle=grund;c.lineWidth=2
 c.beginPath();c.moveTo(0,-r-12);c.lineTo(-8,-r+3);c.lineTo(8,-r+3);c.closePath();c.fill();c.stroke()
 c.restore()
 if(!ziel)return
 const p=project(ziel)
 if(!p.visible||p.y<h*.12||p.y>h*.84||kamerarauch(s,b,ziel))return
 if(a.art==='perron'&&!clear(s,b,ziel,.05))return
 if(a.art!=='perron'){
  const d=len(b,ziel),dir={x:(ziel.x-b.x)/d,y:(ziel.y-b.y)/d,z:(ziel.z-b.z)/d}
  const hit=wall(s,b,dir,d).body
  if(hit?.kind!=='werksbahn'||hit.x!==ziel.x)return
 }
 const radius=(klein?10:14)+(opt.flash?0:Math.sin(s.t*5)*2)
 c.beginPath();c.arc(p.x,p.y,radius,0,Math.PI*2)
 c.strokeStyle=grund;c.lineWidth=5;c.stroke();c.strokeStyle=farbe;c.lineWidth=2;c.stroke()
 zeile(c,Math.max(0,rest).toFixed(1)+' s',p.x,p.y-radius-12,farbe,klein?11:13,67)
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
  if(!d.angriff)treffervisier(c,s,klein?12:16)
 }
 else{
  if(warnung)reflex(c,s,w,h,project,warnung,klein,opt)
  if(verdeckt(s))zeile(c,'MÜNDUNG VERDECKT',w/2,h*.76,gold,klein?12:16,w*.28)
 }
 if(!d.angriff)zugwarnung(c,s,w,h,project,klein,opt)
 const rest=predatorRest(s)
 if(rest&&(!d.aktiv||d.angriff?.ende!=null))zeile(c,'PREDATOR · '+Math.ceil(rest)+' s',w/2,h*.34,gold,klein?12:16,w*.44)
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
 // Die Flugkamera sitzt am vordersten Punkt. Kein Modell im eigenen Bild.
}
