import {ort87} from './werkhof-abwehr87.js'
import {module82} from './werkhof-basis82.js'
import {clamp} from './space.js'
import {ruf88,heli88} from './werkhof-flug88.js'
import {wetterlage} from './werkhof-wetter82.js'

// Die Wolkenschicht liegt vor der Optik, die Borddaten bleiben darüber
// lesbar. Im Wärmebild erscheint nur der schwache äussere Schleier.
export function wolken88(c,h,w,v,opt){
 const a=h.luft
 if(a.art!=='ac'||opt.low||h.profil83===1)return
 const l=wetterlage(h)
 if(l.himmel==='Klar')return
 const grad=(opt.motion?.35:(h.zeit*.119+h.seed*.02)%1)
 const farbe=a.waerme?'167,180,182':l.nacht?'118,143,170':'224,229,231'
 const dicht=(a.waerme?.084:l.regen?.24:.183)*Math.sin(grad*Math.PI)
 c.save()
 for(let j=0;j<4;j++){
  const x=(grad*2.3-.84+j*.21)*w,y=(j%2?.89:.05)*v,r=v*(.53+.13*Math.sin(j))
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'rgba('+farbe+','+dicht+')');g.addColorStop(1,'rgba('+farbe+',0)')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 c.restore()
}
export function luftzeichen88(c,h,w,v,project,text,eng){
 const a=h.luft
 if(h.stoerung>h.zeit||h.radarDefekt84)return
 const r=eng?4.5:6,besetzt=new Set()
 c.save()
 function freund(p,zustand){
  const b=project(p)
  if(!b.visible||b.y<v*.19||b.y>v*.78||Math.hypot(b.x-w*.5,b.y-v*.5)<19)return
  const id=Math.floor(b.x/18)+Math.floor(b.y/18)*500
  if(besetzt.has(id))return
  besetzt.add(id)
  c.save();c.translate(b.x,b.y)
  c.beginPath()
  if(zustand==='hilfe'){
   c.moveTo(-r,0);c.lineTo(r,0);c.moveTo(0,-r);c.lineTo(0,r)
  }else if(zustand==='wagen'){
   c.rect(-r,-r*.56,r*2,r*1.12)
  }else{
   c.moveTo(0,-r);c.lineTo(r,0);c.lineTo(0,r);c.lineTo(-r,0);c.closePath()
  }
  c.lineWidth=4;c.strokeStyle='#09232fee';c.stroke()
  c.lineWidth=1.9;c.strokeStyle=zustand==='hilfe'?'#ffbc58':'#73edff';c.stroke()
  c.restore()
 }
 for(const e of h.soldaten87)if(!e.fahrzeug88)freund({x:e.x,y:e.y+(e.hp?2.05:1.15),z:e.z},e.hp?'freund':'hilfe')
 for(const e of h.konvoi87)if(!e.fertig)freund({x:e.x,y:(e.y||0)+3.2,z:e.z},'wagen')
 for(const b of h.versorgung.bauten||[])if(module82[b.art]?.mobil){
  const p=ort87(b)
  if(p.hp!==0)freund({x:p.x,y:p.y+2.72,z:p.z},'wagen')
 }
 for(const [j,e] of (a.kontakte88||[]).entries()){
  const p=project({x:e.x,y:e.box?e.box.y:e.y+1.32,z:e.z})
  if(!p.visible)continue
  const alpha=h.kontaktstaerke?.(e)??1
  if(!alpha)continue
  if(alpha<1){c.save();c.globalAlpha*=alpha}
  const d=r*2.7
  c.strokeStyle=j?'#ffb066':'#ffdc83';c.lineWidth=1.64;c.strokeRect(p.x-d,p.y-d,2*d,2*d)
  text('T'+(j+1),p.x+d+r*1.6,p.y-d,eng?11:14,c.strokeStyle)
  if(alpha<1)c.restore()
 }
 c.restore()
}
function cockpit(c,h,w,v,text){
 const a=h.luft
 if(a.art!=='apache'||a.zoom||w<870||v<515)return
 const r=Math.min(w*.068,v*.11),moment=h.zeit,farb='#98ecb1'
 for(const seite of [-1,1]){
  const x=w*.5+seite*w*.361,y=v*.90
  c.save();c.translate(x,y);c.rotate(seite*.046)
  c.fillStyle='#142324';c.strokeStyle='#39504e';c.lineWidth=4
  c.fillRect(-r,-r*.8,2*r,1.8*r);c.strokeRect(-r,-r*.8,r*2,r*1.8)
  c.fillStyle='#050f12';c.fillRect(-r*.87,-r*.66,r*1.74,r*1.5)
  for(let j=-3;j<=3;j++){
   c.fillStyle=j===2?seite<0?'#d9a456':'#94d7a5':'#7f8985'
   c.fillRect(j*r*.23-r*.07,-r*.81,r*.14,r*.064)
  }
  text(seite<0?'AH-64  /  TQ':'TADS  /  '+(a.waerme?'IR':'TV'),0,-r*.45,r*.19,farb)
  if(seite<0){
   for(const d of [-1,1]){
    const wert=clamp(.62+.006*a.tempo+Math.sin(moment*2.1+d)*.009)
    c.strokeStyle=farb;c.lineWidth=2.4;c.beginPath()
    c.arc(d*r*.4,r*.17,r*.304,2.32,2.32+wert*4.71);c.stroke()
    text(Math.round(wert*100)+'',d*r*.4,r*.23,r*.2,farb)
   }
  }else{
   const rubin=a.zelle88<50?'#ffb476':farb
   text('ZELLE    '+a.zelle88+'%',0,-r*.034,r*.2,rubin)
   c.fillStyle=rubin;c.fillRect(-r*.61,r*.16,r*1.22*a.zelle88/100,r*.09)
   text('ALT    '+Math.round(a.optik.y)+' M',0,r*.46,r*.19,farb)
  }
  c.restore()
 }
}
export function flugrahmen88(c,h,w,v,eng,text,opt){
 const a=h.luft,r=clamp(v*.021,11,18),x=w*.5,y=v*.5
 c.save()
 if(a.aussen88){
  const titel=ruf88(a.art)+'   /   '+Math.round(a.optik.y)+' m   /   '+(a.zelle88??100)+' %'
  text(titel,x,v*.754,r*1.28,'#a9ffed')
  const pad=heli88(a.art)&&h.maxHp>=135000
  const landung=pad&&h.landeanflug88===a.art
  const kurs=landung?a.landung88!=null?'Gelandet':'Landeanflug':'Aussenansicht · Feuer gesichert'
  text(kurs+(pad&&!eng?(landung?'    U · Start':'    U · Landung'):''),x,v*.794,r,'#ffcf7d')
  text(eng?'Karte · Aussen aus':'Maus · Umsehen    Leertaste · Zur Zieloptik',x,v*.834,r,'#e8f2ef')
 }else{
  cockpit(c,h,w,v,text)
  if(!eng&&(h.zeit-a.ab<6||a.auto88)){
   const info=a.auto88?'K · Autopilot aus    I · Zielwahl':'K · Autopilot    I · Zielwahl'
   text('1–7 · Wechsel    '+info+'    L · Karte',x,v*(a.art==='ac'?.856:.966),r*.93,'#aed9d3',0,w*.55)
  }
 }
 if(a.zelle88<70&&!opt.motion){
  const grad=c.createRadialGradient(x,y,v*.35,x,y,w*.57)
  grad.addColorStop(0,'rgba(139,18,13,0)')
  grad.addColorStop(1,'rgba(139,18,13,'+(1-a.zelle88/100)*.53+')')
  c.fillStyle=grad;c.fillRect(0,0,w,v)
 }
 if(h.zeit-a.repariert88<1.5)text('Wartung abgeschlossen',x,y+r*5,r,'#75ffca')
 else if(h.zeit-a.letzter88<2)text('Flaktreffer · '+a.zelle88+' %',x,y+r*5,r,'#ffa175')
 c.restore()
}
