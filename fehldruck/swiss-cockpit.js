import {bugTafel,bugZiel,bugHitze} from './swiss-buginstrumente.js'
import {bugAchse,raketenAchse,imWechsel} from './swiss-pave-waffen.js'
import {waermeWagen,waermeSicht,kombi53} from './swiss-waerme.js'
import {fernstand,feindzeichen} from './swiss-fernstand.js'
import {schutzbild} from './swiss-flugschutz-bild.js'
import {treffervisier,trefferbild} from './swiss-trefferbild.js'
import {fahrzeugMasse} from './swiss-fuhrpark.js'
import {modell} from './swiss-cockpit-modelle.js'
import {werkverkehr} from './swiss-werktross.js'
import {eigeneFahrt,zivil,achse,vorOrt} from './swiss-fuhrpark.js'
import {clear,clamp,face,angle,vec as richtung} from './space.js'
import {aimHit} from './combat.js'
import {dachWaffe,dachAchse,dachProbe} from './swiss-dachstation.js'

const B=0x111418,K=0x242a2e,S=0x535c5a,E=0x959a96,L=0xd8d5c7,G=0xeeb94d,rot=0xd22c2b,mint=0x33dbbe
const PI=Math.PI,R=PI*.5
import {stand,richtskala,spiegel} from './swiss-richtstand.js'
function sichtschirm(){
 const spiel=document.getElementById('game'),bild=document.getElementById('view'),ammo=document.getElementById('ammo')
 const ruf=document.getElementById('bubble'),abstand=ruf?.style.marginBottom
 const panel=document.createElement('canvas')
 panel.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
 panel.hidden=true
 panel.setAttribute('aria-hidden','true')
 spiel.insertBefore(panel,document.getElementById('touch'))
 const ctx=panel.getContext('2d'),farbe=bild.style.filter,munition=ammo.style.visibility
 let aktiv=false,waerme=false
 return {
  sichtbar(ja,ac){
   if(ja!==aktiv){
    aktiv=ja;panel.hidden=!ja;ammo.style.visibility=ja?'hidden':munition
    // Der Untertitel sitzt oberhalb der Instrumente, auch bei kleiner
    // Bildschirmhöhe und aktivierter Touch-Steuerung.
    if(ruf)ruf.style.marginBottom=ja?'max(4vh, 40px)':abstand
   }
   if(ac!==waerme){
    waerme=ac
    bild.style.filter=ac?'grayscale(1)':farbe
   }
   if(!ja)return null
   const w=innerWidth,h=innerHeight
   if(panel.width!==w||panel.height!==h){panel.width=w;panel.height=h}
   ctx.clearRect(0,0,w,h)
   return ctx
  },
  dispose(){
   bild.style.filter=farbe;ammo.style.visibility=munition
   if(ruf)ruf.style.marginBottom=abstand
   panel.remove()
  }
 }
}
const beschriftung={gondel:'GONDEL',kabine:'AUFZUG',tank:'PZ · 17',car:'A 1',ac:'FERNSTATION',heli:'KAMERA · 2'}
function miniatur(ctx,karte,v,x,y,einheit){
 const plan=karte.routes[v.id],w=einheit*2.83
 ctx.save()
 ctx.translate(x,y)
 ctx.fillStyle='#0c1114e8';ctx.fillRect(-w,-w,2*w,2*w)
 ctx.beginPath();ctx.rect(-w+2,-w+2,2*w-4,2*w-4);ctx.clip()
 ctx.rotate(-v.yaw)
 const mass=w/(v.kind==='car'?184:111)
 function route(liste,color,stärke){
  ctx.lineWidth=stärke;ctx.strokeStyle=color;ctx.lineJoin='round';ctx.beginPath()
  for(const p of liste)ctx.lineTo((p.x-v.x)*mass,(p.z-v.z)*mass)
  ctx.stroke()
 }
 for(const e of karte.ways)if(['road','tunnel'].includes(e.kind))route([e.a,e.b],'#78817c',Math.max(2,e.w*mass))
 if(v.kind==='tank'){
  for(const id of ['ostring','waschplatz'])route(karte.routes[id],'#60d7c4',1.75)
 }
 route(plan,'#ffe3a1',2.13)
 if(dachWaffe(v))route(karte.routes[v.id==='car1'?'ufer':'obst'],'#60d7c4',1.75)
 ctx.rotate(v.yaw)
 ctx.fillStyle='#37e0c1';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(-5,5);ctx.lineTo(0,3);ctx.lineTo(5,5);ctx.fill()
 if(v.kind==='tank'||dachWaffe(v)){
  ctx.rotate(angle(v.turret-v.yaw));ctx.fillStyle='#f65345';ctx.fillRect(-1.5,-17,3,13)
 }
 ctx.restore()
}
function dachAnzeige(ctx,s,v,camera,vec,basis,klein){
 const {width:w,height:h}=ctx.canvas,x=w/2,y=h/2
 const schwer=v.id==='car2',pruefung=v.id==='car1'&&!s.sw.ride.schuss&&s.sw.ride.zeit<1.55
 const gesperrt=v.dach.blockiert,heiss=v.hot
 const text=v.look?'RÜCKBLICK · GESICHERT':gesperrt?'LAUF BLOCKIERT':heiss?'HEISS · KÜHLUNG':
  pruefung?'MG · SELBSTTEST':(schwer?'MG 12.7':'MG 7.5')+(v.zoom?' · OPTIK':v.reload?'':' · BEREIT')
 const farbe=heiss||gesperrt?'#ff7150':v.look||v.heat>.68?'#ffc15d':'#68ebd6'
 const anzeige=Math.round(v.speed*3.6)+' km/h    '+Math.ceil(100*v.hp/v.maxHP)+' %    '+text
 const u=klein?Math.min(basis,12):basis,b=Math.min(w*.49,Math.max(u*19,ctx.measureText(anzeige).width+24))
 const cy=h-u*1.66,links=x-b/2
 ctx.fillStyle='#0e191df2';ctx.fillRect(links,cy-u,b,u*2.03)
 ctx.fillStyle='#365456';ctx.fillRect(links,cy+u*.9,b,u*.24)
 ctx.fillStyle=v.hp>v.maxHP*.5?'#4be5bc':v.hp>v.maxHP*.23?'#efae46':'#fb6548'
 ctx.fillRect(links,cy+u*.9,b*clamp(v.hp/v.maxHP),u*.24)
 ctx.fillStyle=farbe;ctx.fillText(anzeige,x,cy,b-u)
 ctx.fillStyle='#132027e8';ctx.fillRect(links,cy-u*1.45,b,u*.38)
 for(let j=0;j<20;j++){
  const wert=pruefung?Math.sin(s.sw.ride.zeit/1.55*PI):v.heat
  ctx.fillStyle=j>=wert*20?'#415053':j>15?'#ff5b45':j>10?'#f5bc51':'#64e2d3'
  ctx.fillRect(links+j*b/20+1,cy-u*1.38,b/20-2,u*.25)
 }
 for(const q of s.sw.konvoi){
  if(!vorOrt(q)||!q.zielt||!q.hp||!q.sichtung||s.t-q.sichtung.t>.13)continue
  const richtung=angle(face(v,q)-(v.look?v.yaw+PI:s.p.yaw))
  ctx.save();ctx.translate(x,y);ctx.rotate(richtung)
  ctx.strokeStyle=q.warnung-s.t<.45?'#ff5b37':'#ffd455'
  ctx.lineWidth=klein?3:4;ctx.beginPath()
  ctx.moveTo(-u,-y*.45);ctx.lineTo(0,-y*.45-u*.51);ctx.lineTo(u,-y*.45);ctx.stroke()
  ctx.restore()
 }
 if(v.look)return
 // Das reale erste Hindernis bestimmt die Parallaxe zwischen Fahrer und
 // Dach. Der Strahl ändert weder den Zielwinkel noch die Geschossbahn.
 const {start,richtung}=dachAchse(v)
 const p=gesperrt?dachProbe(s,v).at:aimHit(s,start,richtung,390).at
 vec.set(p.x,p.y,p.z).project(camera)
 const px=x+clamp(vec.x||0,-.88,.88)*x,py=y-clamp(vec.y||0,-.78,.78)*y
 const r=u*(schwer?1.09:.91)+v.pull*3
 ctx.save();ctx.translate(px,py)
 for(const schatten of [true,false]){
  ctx.lineWidth=schatten?3.7:1.55
  ctx.strokeStyle=schatten?'#081519dd':gesperrt||heiss?'#ff6b43':v.reload?'#ffd777':'#fffde6'
  ctx.beginPath()
  if(gesperrt){
   ctx.arc(0,0,r,0,2*PI);ctx.moveTo(-r*.7,r*.7);ctx.lineTo(r*.7,-r*.7)
  }else for(const a of [-1,1]){
   ctx.moveTo(a*r*.38,0);ctx.lineTo(a*r,0)
   ctx.moveTo(0,a*r*.38);ctx.lineTo(0,a*r*.81)
  }
  ctx.stroke()
 }
 if(!gesperrt){
  ctx.fillStyle='#ff7c52';ctx.fillRect(-1.5,-1.5,3,3)
  if(!trefferbild(s)&&s.t-(s.sw.ride.treffer??-1)<.19){
   ctx.beginPath();ctx.lineWidth=2.2;ctx.strokeStyle='#40ffcc'
   for(const a of [-1,1])for(const b of [-1,1]){
    ctx.moveTo(a*r*.42,b*r*.42);ctx.lineTo(a*r*.84,b*r*.84)
   }
   ctx.stroke()
  }
 }
 ctx.restore()
}
function bugvisier(ctx,s,v,camera,vec,t){
 const a=v.pave,b=a.bug,cx=ctx.canvas.width/2,cy=ctx.canvas.height/2
 ctx.save()
 ctx.shadowColor='#0b171a';ctx.shadowBlur=2
 const naechste=raketenAchse(s,v)
 bugTafel(ctx,a,naechste)
 bugZiel(ctx,a,camera,vec,t)
 bugHitze(ctx,a,cx,cy+t*1.6,t)
 for(const [seite,pod] of [[-1,false],[1,false],[naechste?.seite,true]]){
  if(pod&&!naechste)continue
  const {block,start,richtung}=pod?naechste:bugAchse(s,v,seite)
  const p=block.body?block.at:aimHit(s,start,richtung,1350).at
  vec.set(p.x,p.y,p.z).project(camera)
  if(vec.z>1||!Number.isFinite(vec.x))continue
  const x=cx+cx*clamp(vec.x,-.86,.86),y=cy-cy*clamp(vec.y,-.74,.74)
  const r=pod?t*.26:t*.103
  ctx.lineWidth=1.75
  ctx.strokeStyle=block.body?'#fc5e40':pod?(a.raketenTakt?'#afb6aa':'#ffbc42'):'#8fffe6'
  ctx.beginPath()
  if(pod){
   ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath()
   ctx.moveTo(x+seite*r,y);ctx.lineTo(x+seite*r*1.9,y)
  }else{
   ctx.moveTo(x+seite*r*.4,y);ctx.lineTo(x+seite*r*1.8,y)
   ctx.lineTo(x+seite*r*1.8,y+r)
  }
  ctx.stroke()
 }
 const k=t*1.43
 ctx.strokeStyle='#ffd87b';ctx.lineWidth=2;ctx.beginPath()
 for(const a of [-1,1]){
  if(a*b.yaw>.886){ctx.moveTo(cx+a*k,cy-.54*k);ctx.lineTo(cx+a*k,cy+.54*k)}
  if((a===1?b.pitch>.207:b.pitch<-.845)){ctx.moveTo(cx-.54*k,cy-a*k);ctx.lineTo(cx+.54*k,cy-a*k)}
 }
 ctx.stroke()
 const y=cy*1.66
 ctx.fillStyle='#081519b8';ctx.fillRect(cx-3*t,y,6*t,3)
 ctx.fillStyle='#8fffe6';ctx.fillRect(cx+(a.quer/4)*t-2,y-2,4,7)
 ctx.restore()
}
function instrumente(ctx,s,v,karte,camera,vec,options){
 const {width:w,height:h}=ctx.canvas
 const ac=v.kind==='ac',str=v.kind==='car'||v.kind==='tank',schuss=['ac','tank','heli'].includes(v.kind)
 const klein=options.mobile||h<550,basis=clamp(h*.022,12,22),cx=w*.5,cy=h*.5
 if(ac){
  ctx.fillStyle='#0000000c'
  for(let y=0;y<h;y+=5)ctx.fillRect(0,y,w,1)
  ctx.strokeStyle='#eff9eea1';ctx.lineWidth=1
  for(const a of [-1,1])for(const b of [-1,1]){
   const x=cx+a*w*.272,y=cy+b*h*.26
   ctx.beginPath();ctx.moveTo(x-a*w*.044,y);ctx.lineTo(x,y);ctx.lineTo(x,y-b*h*.045);ctx.stroke()
  }
 }
 ctx.textAlign='center';ctx.textBaseline='middle'
 const anzeige=str?Math.round(v.speed*3.6)+' KM/H':v.kind==='ac'?Math.round(v.optik.y)+' M':Math.round(v.y)+' M'
 const bug=v.pave?.station==='bug',um=imWechsel(v),heiss=bug?v.pave.bug.hot:v.hot
 const r=bug?'2 × MINIGUN':v.kind==='heli'?v.secondary?'SPRENG':v.lafette?.spin>0&&v.lafette.spin<.8?'ANLAUF':'MINIGUN':v.secondary?'MG':'KANONE'
 const seite=um?(v.pave.station==='vor'?'ZUM COCKPIT':'ZUR TÜR'):schuss?(heiss?'KÜHLUNG':r)+((bug?v.pave.bug.zoom>.5:v.zoom&&v.kind!=='tank')?'  ·  ENG':''):v.look?'RÜCKBLICK':v.kind==='car'?'VORWÄRTS':v.state==='halt'?'STAND':'FAHRT'
 const label=(v.pave?'PAVE LOW':beschriftung[v.kind])+'    '+anzeige+'     '+seite+(bug?'   '+(v.pave.quer>0?'+':'')+v.pave.quer.toFixed(1)+' M':'')
 ctx.font='700 '+basis+'px "Arial Narrow", sans-serif'
 const breite=Math.min(w*.66,ctx.measureText(label).width+29)
 const y=h-(klein?basis*1.44:basis*1.931)
 const dach=dachWaffe(v)
 if(dach)dachAnzeige(ctx,s,v,camera,vec,basis,klein)
 if(v.kind==='tank'){
  const messung=aimHit(s,camera.position,richtung(v.turret,v.pitch),450)
  richtskala(ctx,v,basis,s,messung.d)
 }
 if(!ac&&!dach){
  ctx.fillStyle='#101316ec';ctx.fillRect(cx-breite*.5,y-basis,breite,basis*1.99)
  ctx.fillStyle='#f7f1df';ctx.fillText(label,cx,y,breite-13)
 }
 if(!ac&&!dach&&v.maxHP>1){
  const q=v.hp/v.maxHP
  ctx.fillStyle=q>.6?'#2ae5cb':q>.29?'#f7bc38':'#ff5044'
  ctx.fillRect(cx-breite*.5,y+basis*.83,breite*q,basis*.21)
 }
 if(s.t-v.hit<.39){
  ctx.strokeStyle='rgba(255,94,43,'+(.64*(1-(s.t-v.hit)/.39))+')'
  ctx.lineWidth=klein?11:18;ctx.strokeRect(0,0,w,h)
 }
 if(v.pave&&!um){
  for(const q of s.sw.konvoi){
   if(!werkverkehr(q.id)||!vorOrt(q)||!q.hp||q.defekt)continue
   const p={x:q.x,y:q.y+(q.kind==='truck'?3.3:2.3),z:q.z}
   vec.set(p.x,p.y,p.z).project(camera)
   if(vec.z<0||vec.z>1||Math.abs(vec.x)>.92||Math.abs(vec.y)>.76||!clear(s,camera.position,p,.03,false,q.id))continue
   const x=cx*(1+vec.x),y=cy*(1-vec.y)-basis*1.4
   ctx.save();ctx.font='bold '+basis+'px monospace'
   ctx.fillStyle='#141514df';ctx.fillRect(x-basis*2.8,y-basis*.7,basis*5.6,basis*1.4)
   ctx.fillStyle='#ffc15e';ctx.fillText(q.kind==='truck'?'PASS LKW':'PASS PKW',x,y)
   ctx.restore()
  }
 }
 if(v.kind==='tank')feindzeichen(ctx,s,camera,vec,klein)
 if(str)miniatur(ctx,karte,v,klein?w*.228:Math.max(70,w*.096),klein?h*.315:h*.707,klein?9.3:basis)
 if(schuss&&!um){
  const t=clamp(h*.052,18,52)+(ac?v.pull*basis*.47:0)
  const g=bug?v.pave.bug:ac?v.bord[v.waffe]:v
  ctx.lineWidth=1.6;ctx.strokeStyle=g.hot?'#fd553e':g.reload>.1?'#ffcf73':'#fff'
  ctx.beginPath()
  for(const a of [-1,1]){
   ctx.moveTo(cx+a*t*.39,cy);ctx.lineTo(cx+a*t*1.23,cy)
   ctx.moveTo(cx,cy+a*t*.38);ctx.lineTo(cx,cy+a*t*.88)
   ctx.moveTo(cx+a*t*.22,cy+t*.707);ctx.lineTo(cx+a*t*.04,cy+t*.707)
  }
  ctx.stroke()
  ctx.beginPath();ctx.arc(cx,cy,t*.69,0,PI*2);ctx.stroke()
  ctx.fillStyle='#ff6047';ctx.fillRect(cx-1.25,cy-1.25,2.5,2.5)
  if(bug)bugvisier(ctx,s,v,camera,vec,t)
  else if(!ac&&v.kind!=='tank'){
   ctx.fillStyle='#0d1419bb';ctx.fillRect(cx-t,cy+t*1.6,t*2,4)
   ctx.fillStyle=g.hot?'#f34930':'#f7ba42';ctx.fillRect(cx-t,cy+t*1.6,t*2*g.heat,4)
  }
  if(!trefferbild(s)&&s.t-(s.sw.ride.treffer??-1)<.206){
   ctx.lineWidth=2.2;ctx.strokeStyle='#55fadc';ctx.beginPath()
   for(const a of [-1,1])for(const b of [-1,1]){
    ctx.moveTo(cx+a*t*.16,cy+b*t*.16)
    ctx.lineTo(cx+a*t*.36,cy+b*t*.36)
   }
   ctx.stroke()
  }
  if(v.kind==='tank'){
   const dx=angle(s.p.yaw-v.turret),dy=s.p.pitch-v.pitch
   // Die kleine Raute fordert eine Richtung an. Das Fadenkreuz bleibt
   // auf dem Rohr, bis der Turm tatsächlich nachgezogen hat.
   if(Math.abs(dx)+Math.abs(dy)>.012){
    const f=cy/Math.tan(camera.fov*PI/360)
    const x=cx+clamp(dx*f,-cx*.71,cx*.71),y=cy-clamp(dy*f,-cy*.57,cy*.57)
    ctx.lineWidth=1.5;ctx.strokeStyle='#ffbf49'
    ctx.beginPath();ctx.moveTo(x,y-6);ctx.lineTo(x+6,y);ctx.lineTo(x,y+6);ctx.lineTo(x-6,y);ctx.closePath();ctx.stroke()
   }
  }
  if(!ac){
   for(const q of s.sw.konvoi){
    if(!vorOrt(q)||!q.zielt||!q.hp||!q.sichtung||s.t-q.sichtung.t>.12)continue
    const a=angle(face(v,q)-(v.kind==='tank'?v.turret:s.p.yaw))
    ctx.save();ctx.translate(cx,cy);ctx.rotate(a)
    ctx.lineWidth=3;ctx.strokeStyle=q.warnung-s.t<.48?'#ff633e':'#ffc555'
    ctx.beginPath();ctx.arc(0,0,cy*.49,-R-.088,-R+.088);ctx.stroke()
    ctx.restore()
   }
  }
  if(ac)fernstand(ctx,s,v,camera,vec,basis,klein)
 }
}
export function fuhrpark(scene,camera,map,k,renderer){
 const rueckspiegel=map.n===3?spiegel(scene,renderer):null
 const T=globalThis.THREE
 const fahrzeuge=new Map(),pulte=new Map(),linien=[],alteSpuren=[],gegenlinien=[],vektor=new T.Vector3(),laengsachse=new T.Vector3(0,0,1)
 const anzeige=sichtschirm()
 let gegenwehr
 const richtung=new T.Vector3()
 function fertig(s){
  let update=false
  if(!gegenwehr&&(s.sw.schutzflug||s.sw.werk)){gegenwehr=schutzbild(k,s);update=true}
  for(const f of [s.sw.konvoi,zivil(s)])if(f)for(const v of f){
   if(fahrzeuge.has(v.id)&&fahrzeuge.get(v.id).bau!==!!v.pave){
    fahrzeuge.get(v.id).root.removeFromParent()
    fahrzeuge.delete(v.id)
   }
   if(!fahrzeuge.has(v.id)){
    const q=modell(k,v,map)
    q.bau=!!v.pave
    if(v.kind!=='ac')q.ir=waermeWagen(q.root,fahrzeugMasse(v.kind))
    fahrzeuge.set(v.id,q);update=true
   }
  }
  for(const v of s.sw.ride?.flotte||[]){
   if(pulte.has(v.kind)||!['tank','car'].includes(v.kind))continue
   pulte.set(v.kind,stand(k,v.kind));update=true
  }
  if(update)k.finish()
 }
 return {
  update(s,dt,options={}){
   fertig(s)
   const infrarot=waermeSicht(s,camera)||kombi53(s)
   for(const q of fahrzeuge.values())q.root.visible=false
   for(const flotte of [s.sw.konvoi,zivil(s)])if(flotte)for(const v of flotte){
    const bild=fahrzeuge.get(v.id)
    bild.update(v,s,options,camera);bild.ir?.zeige(v,s,bild.root.visible&&infrarot)
   }
   const v=eigeneFahrt(s),aktiv=v&&['halt','fahrt'].includes(v.state)&&s.mode==='play'&&
    (v.kind!=='tank'||Math.hypot(camera.position.x-v.x,camera.position.z-v.z)<=4.1)
   gegenwehr?.(s,v)
   rueckspiegel?.update(s,v)
   for(const [art,pult] of pulte){
    pult.visible=!!aktiv&&v.kind===art&&!v.look&&(!dachWaffe(v)||(v.antrieb?.glas||0)<.19)
    if(pult.visible)pult.fuehren(v,camera,options)
   }
   // V4 hat für beide Bugwaffen eigene Instanzen in paveBild. Bereits
   // fliegende V3-Ladungen behalten bis zum Aufprall das alte Linienbild.
   const flug=s.sw.ride?.flug||[]
   let p=flug
   if(s.sw.ride?.paveVersion===3){
    alteSpuren.length=0
    for(const q of flug)if(q.version!==4)alteSpuren.push(q)
    p=alteSpuren
   }
   if(p.length>linien.length){
    for(let j=linien.length;j<Math.max(8,p.length);j++){
     const spur=k.begin()
     k.box(0,0,0,.047,.047,2.97,0xffcf72,12)
     k.end();linien.push(spur)
    }
    k.finish()
   }
   for(const [j,spur] of linien.entries()){
    const q=p[j]
    // Der Schweif reicht höchstens bis zur Mündung. Besonders in der
    // 5°-Optik würde er sonst im ersten Bild die Kamera durchschneiden.
    spur.visible=!!q&&q.flug>.02&&(q.waffe!=='minigun'||q.nr%3===1)
    if(!spur.visible)continue
    const n=q.richtung,halb=Math.min(2.97,q.flug)*.5
    const kaliber=q.art==='tank'&&!q.sek?3.6:q.pave==='rakete'?3.4:q.pave==='bugmg'?1.32:q.waffe==='schwer'?4.7:q.waffe==='spreng'?2.4:1
    const staerke=kaliber*Math.min(1,q.flug/(kaliber*12))
    spur.scale.set(staerke,staerke,halb/1.485)
    spur.position.set(q.x-n.x*halb,q.y-n.y*halb,q.z-n.z*halb)
    spur.quaternion.setFromUnitVectors(laengsachse,richtung.set(n.x,n.y,n.z))
   }
   const gegen=s.sw.ride?.beschuss||[]
   if(gegen.length>gegenlinien.length){
    for(let j=gegenlinien.length;j<Math.max(4,gegen.length);j++){
     const spur=k.begin()
     k.box(0,0,0,.115,.115,3.96,0xff7947,12)
     k.box(0,0,1.74,.142,.142,.48,0xffea92,12)
     k.end();gegenlinien.push(spur)
    }
    k.finish()
   }
   for(const [j,spur] of gegenlinien.entries()){
    const q=gegen[j];spur.visible=!!q
    if(!q)continue
    const {dir:n,start:a}=q,d=Math.max(0,q.weg-1.98)
    spur.position.set(a.x+n.x*d,a.y+n.y*d,a.z+n.z*d)
    spur.quaternion.setFromUnitVectors(laengsachse,richtung.set(n.x,n.y,n.z))
   }
   const ctx=anzeige.sichtbar(!!aktiv,!!aktiv&&(v.kind==='ac'||v.kind==='tank'&&v.waerme))
   if(ctx){
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
    instrumente(ctx,s,v,map,camera,vektor,options)
    if(!v.look)treffervisier(ctx,s,clamp(ctx.canvas.height*.022,12,22))
   }
  },
  dispose(){
   // Die zugehörige Ortsgruppe besitzt Chargen, Licht und Texturatlas.
   // buildSwiss.dispose gibt sie nach diesem Aufruf gemeinsam frei.
   for(const q of fahrzeuge.values())q.ir?.dispose()
   rueckspiegel?.dispose()
   anzeige.dispose();fahrzeuge.clear();pulte.clear();linien.length=gegenlinien.length=alteSpuren.length=0
  }
 }
}
