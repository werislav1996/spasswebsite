import {kaliber,ladezeit} from './swiss-bord.js'
import {vorOrt,fahrzeugMasse} from './swiss-fahrzeugrahmen.js'
import {clear,eyes,smokeFree,clamp} from './space.js'
import {flugauftrag as auftrag} from './swiss-flugplatz.js'
const namen={minigun:'MINIGUN HE',spreng:'SPRENG',schwer:'SCHWER'}
const sek=t=>(Math.ceil(t*10)/10).toFixed(1)
function zielpunkt(ctx,p,camera,vec,u,gefahr=false){
 if(!p)return
 const {width:w,height:h}=ctx.canvas
 vec.set(p.x,p.y,p.z).project(camera)
 if(!Number.isFinite(vec.x+vec.y))return
 const hinter=vec.z>1||vec.z<0
 const dx=vec.x*(hinter?-1:1),dy=-vec.y*(hinter?-1:1)
 const rand=Math.max(Math.abs(dx)/.85,Math.abs(dy)/.55,hinter?1.01:1)
 const x=dx*w/2/rand,y=dy*h/2/rand
 if(Math.hypot(x,y)<u*2.8||gefahr&&rand===1)return
 ctx.save()
 ctx.translate(w/2+x,h/2+y)
 const a=u*.56
 if(rand>1){
  ctx.rotate(Math.atan2(y,x))
  ctx.beginPath();ctx.moveTo(a*2.4,0);ctx.lineTo(a*1.03,-a*.74);ctx.lineTo(a*1.03,a*.74);ctx.closePath()
  ctx.fillStyle=gefahr?'#ff724d':'#ffcf61';ctx.fill()
 }
 for(const dunkel of [true,false]){
  ctx.lineWidth=dunkel?4.5:2;ctx.strokeStyle=dunkel?'#141514':gefahr?'#ff724d':'#ffcf61'
  ctx.beginPath();ctx.moveTo(a,0)
  if(gefahr){ctx.lineTo(-a,-a);ctx.lineTo(-a,a)}
  else{ctx.lineTo(0,-a);ctx.lineTo(-a,0);ctx.lineTo(0,a)}
  ctx.closePath();ctx.stroke()
 }
 ctx.restore()
}
// Derselbe rote Winkel wie im Predator-Bild. Erst nach der Projektion
// die Sichtlinie prüfen. Pro Fahrzeug genügt eine Markierung.
export function feindzeichen(ctx,s,camera,vec,klein){
 const {width:w,height:h}=ctx.canvas
 const panzer=s.sw.seat==='tank'
 function winkel(p,id,werfer=false){
  if(panzer&&Math.hypot(p.x-camera.position.x,p.z-camera.position.z)>230)return
  vec.set(p.x,p.y,p.z).project(camera)
  if(vec.z<0||vec.z>1||Math.abs(vec.x)>.96||Math.abs(vec.y)>.72)return
  if(panzer&&camera.fov<17&&Math.hypot(vec.x*w/h,vec.y)>.95)return
  if(!clear(s,camera.position,p,.015,false,id)||!smokeFree(s,camera.position,p))return
  const x=(1+vec.x)*w/2,y=(1-vec.y)*h/2-10,r=klein?4:5
  ctx.beginPath()
  if(panzer&&id){
   for(const a of [-1,1]){
    ctx.moveTo(x+a*r,y-r);ctx.lineTo(x+a*2*r,y-r);ctx.lineTo(x+a*2*r,y+r)
   }
  }else for(let i=0;i<=(werfer?1:0);i++){
   const cy=y-i*r*1.5
   ctx.moveTo(x-r,cy-r*.7);ctx.lineTo(x,cy+r*.55);ctx.lineTo(x+r,cy-r*.7)
  }
  ctx.strokeStyle='#091416eb';ctx.lineWidth=4;ctx.stroke()
  ctx.strokeStyle='#ff8068';ctx.lineWidth=2;ctx.stroke()
 }
 const aktiv=e=>!e.protected&&!e.friendly&&!e.civilian&&e.hp>0&&!e.escaped&&!e.resigned&&!e.ko&&!e.disarmed
 for(const e of s.enemies)if(!e.board&&aktiv(e))winkel(eyes(e),null,panzer&&e.sw.gerät==='werfer'&&!e.sw.rohrLeer)
 for(const w of s.sw.konvoi){
  if(!vorOrt(w)||w.hp<=0||!w.sitze.some(i=>s.enemies[i].board===w.id&&aktiv(s.enemies[i])))continue
  winkel({x:w.x,y:w.y+fahrzeugMasse(w.kind).h*(panzer?.78:1),z:w.z},w.id)
 }
}
export function fernstand(ctx,s,v,camera,vec,basis,klein){
 const {width:w,height:h}=ctx.canvas,mitte=w/2
 const info=auftrag(s)
 ctx.save()
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='bold '+basis+'px monospace'
 if(v.state==='fahrt')feindzeichen(ctx,s,camera,vec,klein)
 zielpunkt(ctx,info.ziel,camera,vec,basis)
 // Die Kennung sitzt über dem Wagen. Die Fahrzeugkontur bleibt frei.
 for(const p of info?.marker||[]){
  if(p.art==='angriff')zielpunkt(ctx,p,camera,vec,basis,true)
  vec.set(p.x,p.y,p.z).project(camera)
  if(Math.abs(vec.x)>.94||Math.abs(vec.y)>.72||vec.z<0||vec.z>1)continue
  if(!clear(s,camera.position,p,.25))continue
  const x=(vec.x+1)*mitte,y=(1-vec.y)*h/2-1.1*basis
  if(p.art==='freund'){
   const r=Math.max(basis*.31,Math.min(basis,h*.71/vec.set(p.x,p.y,p.z).distanceTo(camera.position)/Math.tan(camera.fov*Math.PI/360)))
   const yy=y+basis*1.12
   ctx.beginPath();ctx.arc(x,yy,r,0,2*Math.PI)
   ctx.strokeStyle='#061a1a';ctx.lineWidth=3.8;ctx.stroke()
   ctx.strokeStyle='#84ffeb';ctx.lineWidth=1.75;ctx.stroke()
   ctx.beginPath();ctx.moveTo(x-r*.48,yy);ctx.lineTo(x+r*.48,yy)
   ctx.moveTo(x,yy-r*.48);ctx.lineTo(x,yy+r*.48);ctx.stroke()
   continue
  }
  const farbe=p.art==='crew'?'#70ffe3':p.art==='hangar'?'#f4fff8':'#ffc764'
  const l=Math.min(10*basis,ctx.measureText(p.text).width+14)
  ctx.fillStyle='#071113e0';ctx.fillRect(x-l/2,y-1.3*basis,l,1.22*basis)
  ctx.fillStyle=farbe;ctx.fillText(p.text,x,y-.66*basis,l-6)
  ctx.beginPath();ctx.moveTo(x-4,y);ctx.lineTo(x+4,y);ctx.lineTo(x,y+4);ctx.fill()
 }
 bordInfo(ctx,v,w,h,basis,klein,camera.fov,s.sw.ride.flug.length,true)
 if(info?.auftrag){
  const text=info.auftrag,breite=Math.min(w*.53,ctx.measureText(text).width+23)
  ctx.textAlign='center';ctx.fillStyle='#081516df';ctx.fillRect(mitte-breite/2,h*.161,breite,1.7*basis)
  ctx.fillStyle='#dbffea';ctx.fillText(text,mitte,h*.161+.88*basis,breite-12)
 }
 ctx.restore()
}

export function bordanzeige(ctx,v,w,h,basis,klein){
 // Im Hochformat liegen die Zoom- und IR-Tasten am unteren Rand.
 const hoch=klein&&w<h
 const mitte=w/2
 ctx.textAlign='center';ctx.textBaseline='middle'
 const b=Math.min(w*(hoch?.24:klein?.142:.17),basis*11.3),y=hoch?h*.155:h-(klein?2.97:3.57)*basis
 const t=klein?basis*.94:basis
 ctx.font='700 '+t+'px monospace'
 for(const [j,id] of kaliber.entries()){
  const g=v.bord[id],aktiv=v.waffe===id,x=mitte+(j-1)*(b+3),links=x-b/2
  const warn=g.hot||g.reload>0||v.altsperre
  const name=b<90?['MG HE','SP','SW'][j]:namen[id]
  const zustand=v.altsperre?'LADEN '+sek(v.altsperre)+'s':id==='minigun'?(g.hot?'KÜHLEN ':g.spin>.1?'LAUF ':'')+Math.round(g.heat*100)+'%':
   g.mag+'/'+(id==='spreng'?4:1)+(g.reload?'  '+sek(g.reload)+'s':'')
  ctx.fillStyle=aktiv?'#d9ffef':'#081516eb';ctx.fillRect(links,y,b,2.59*basis)
  ctx.fillStyle=aktiv?'#041211':'#e3f2ef'
  ctx.fillText((aktiv?'▶ ':'')+name,x,y+.67*basis,b-8)
  ctx.fillStyle=warn?(aktiv?'#992a11':'#ffc066'):aktiv?'#0d5246':'#85dcc4'
  ctx.fillText(zustand,x,y+1.79*basis,b-7)
  ctx.fillRect(links,y+2.34*basis,b*(id==='minigun'?g.heat:1-g.reload/ladezeit[id]),basis*.21)
 }
}

// Derselbe Satz von Instrumenten für Missionskamera und Leitstand.
export function bordRahmen(ctx,w,h){
 const cx=w*.5,cy=h*.5
  ctx.fillStyle='#0000000c'
  for(let y=0;y<h;y+=5)ctx.fillRect(0,y,w,1)
  ctx.strokeStyle='#eff9eea1';ctx.lineWidth=1
  for(const a of [-1,1])for(const b of [-1,1]){
   const x=cx+a*w*.272,y=cy+b*h*.26
   ctx.beginPath();ctx.moveTo(x-a*w*.044,y);ctx.lineTo(x,y);ctx.lineTo(x,y-b*h*.045);ctx.stroke()
  }
}
export const bordRadius=(h,basis,pull)=>clamp(h*.052,18,52)+pull*basis*.47
export function bordVisier(ctx,cx,cy,t,g){
  ctx.lineWidth=1.6;ctx.strokeStyle=g.hot?'#fd553e':g.reload>.1?'#ffcf73':'#fff'
  ctx.beginPath()
  for(const a of [-1,1]){
   ctx.moveTo(cx+a*t*.39,cy);ctx.lineTo(cx+a*t*1.23,cy)
   ctx.moveTo(cx,cy+a*t*.38);ctx.lineTo(cx,cy+a*t*.88)
   ctx.moveTo(cx+a*t*.22,cy+t*.707);ctx.lineTo(cx+a*t*.04,cy+t*.707)
  }
  ctx.stroke()
  ctx.beginPath();ctx.arc(cx,cy,t*.69,0,Math.PI*2);ctx.stroke()
  ctx.fillStyle='#ff6047';ctx.fillRect(cx-1.25,cy-1.25,2.5,2.5)
}
export function bordInfo(ctx,v,w,h,basis,klein,winkel,anflug,ir){
 bordanzeige(ctx,v,w,h,basis,klein)
 ctx.textAlign='left'
 const fov=Math.round(winkel)
 const zeile=(ir?'IR':'TAG')+'  '+fov+'°  /  '+(Math.tan(53*Math.PI/360)/Math.tan(winkel*Math.PI/360)).toFixed(1)+'×'
 const x=w*.232
 ctx.lineWidth=3;ctx.strokeStyle='#06110dad';ctx.fillStyle='#f6fff9'
 for(const [wort,yy] of [[zeile,h*.269],[anflug?'IM FLUG  × '+anflug:'AC-130',h*.725]]){
  ctx.strokeText(wort,x,yy);ctx.fillText(wort,x,yy)
 }
}
