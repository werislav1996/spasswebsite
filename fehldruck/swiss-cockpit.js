import {modell} from './swiss-cockpit-modelle.js'
import {eigeneFahrt,zivil,achse} from './swiss-fuhrpark.js'
import {clear,clamp,face,angle} from './space.js'

const B=0x111418,K=0x242a2e,S=0x535c5a,E=0x959a96,L=0xd8d5c7,G=0xeeb94d,rot=0xd22c2b,mint=0x33dbbe
const PI=Math.PI,R=PI*.5
function stand(k,art){
 const gruppe=k.begin(),{box:b,cyl:c,wire}=k
 gruppe.name='Bedienstand · '+art
 const car=art==='car',heli=art==='heli',panzer=art==='tank'
 if(car){
  // Der untere Ring bleibt im Blick. Lenkeinschlag, Griff und Speichen
  // kippen gemeinsam. Hände und Unterarme folgen den beiden Griffstellen.
  k.halo(0,0,0,.416,.416,.395,B)
  c(0,0,0,.126,.071,.126,K,6,R)
  for(const a of [-1,1])b(a*.108,-.018,0,.182,.041,.043,K,6,0,0,a*.115)
  b(0,-.105,0,.046,.166,.036,E,0)
  b(0,.167,.017,.022,.063,.025,G)
  b(0,.007,.042,.064,.026,.012,L)
  for(const a of [-1,1]){
   b(a*.176,.013,.021,.089,.103,.082,0x453d36,0,.15,0,a*.32)
   wire(a*.19,-.015,.015,a*.28,-.173,.306,.086,K)
   for(let j=0;j<4;j++)b(a*(.156+j*.005),.045-j*.022,.052,.064,.02,.031,0x766457,0,0,0,a*.12)
  }
 }else if(heli||panzer){
  const w=heli?.155:.241
  b(0,-.042,-.25,w,.148,.523,K,6)
  c(0,.016,-.658,heli?.068:.143,.63,heli?.068:.143,S,0,R)
  for(const z of [-.493,-.543,-.816,-.914])c(0,.016,z,heli?.089:.161,.026,heli?.089:.161,B,6,R)
  b(0,.042,-.245,w+.022,.049,.301,S,0)
  for(let j=0;j<6;j++)b(0,.074,-.142-j*.04,w*.69,.022,.012,B)
  for(const a of [-1,1]){
   b(a*.102,-.078,-.048,.04,.202,.053,K,0,-.17)
   b(a*.083,.002,-.047,.023,.027,.058,a<0?mint:rot,12)
   b(a*.117,-.059,-.028,.08,.098,.088,0x4b4035,0)
   wire(a*.12,-.059,.018,a*.233,-.168,.256,.078,K)
   for(let j=0;j<4;j++)b(a*.102,-.027-j*.021,.009,.066,.019,.056,0x847369,0)
  }
  if(heli){
   c(0,-.214,-.251,.099,.313,.099,E,0)
   for(let j=0;j<8;j++)c(-.112-.017*j,-.023-.003*j*j,-.176,.022,.136,.022,G,0,R)
  }
 }
 k.end()
 gruppe.visible=false
 return gruppe
}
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
    bild.style.filter=ac?'grayscale(1) contrast(1.3) brightness(.85)':farbe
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
function sichtbareWärme(ctx,s,camera,vec){
 const {width:w,height:h}=ctx.canvas
 const p=camera.position
 const test=(x,y,z,r,fahrer=false,wärme=1)=>{
  const dx=x-p.x,dy=y-p.y,dz=z-p.z,abstand=Math.hypot(dx,dy,dz)
  const vorne=camera.matrixWorldInverse.elements
  if(vorne[2]*x+vorne[6]*y+vorne[10]*z+vorne[14]>=0)return
  vec.set(x,y,z).project(camera)
  if(Math.abs(vec.x)>1||Math.abs(vec.y)>1||vec.z>1||vec.z<0||!clear(s,p,{x,y,z},.24))return
  const radius=clamp(h*r/(abstand*2*Math.tan(camera.fov*PI/360)),.92,22)
  ctx.fillStyle=fahrer?'rgba(255,255,246,'+wärme+')':'#fff'
  ctx.beginPath();ctx.ellipse((1+vec.x)*w*.5,(1-vec.y)*h*.5,radius,radius*(fahrer?.67:1.67),0,0,PI*2);ctx.fill()
 }
 for(const v of s.sw.konvoi){
  if(v.escaped||v.gone)continue
  // Der Motor und das länger auskühlende Wrack sind getrennt vom
  // Umriss lesbar. Auch der kleinere Kern hat seine eigene Sichtprobe.
  const motor=achse(v,0,-1.68,1.25)
  const aus=v.hp<=0,warm=aus?clamp(1-(s.t-v.hit)/18):v.speed>.1?1:v.stand?.65:.31
  test(v.x,v.y+1.39,v.z,1.73,true,aus?.085:.25)
  if(warm>.03)test(motor.x,motor.y,motor.z,.85,true,warm)
 }
 for(const e of s.enemies)if(e.hp>0&&!e.board&&!e.escaped)test(e.x,e.y+1.09-(e.duck||0),e.z,.35)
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
 route(plan,'#ffe3a1',2.13)
 ctx.rotate(v.yaw)
 ctx.fillStyle='#37e0c1';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(-5,5);ctx.lineTo(0,3);ctx.lineTo(5,5);ctx.fill()
 if(v.kind==='tank'){
  ctx.rotate(angle(v.turret-v.yaw));ctx.fillStyle='#f65345';ctx.fillRect(-1.5,-17,3,13)
 }
 ctx.restore()
}
function instrumente(ctx,s,v,karte,camera,vec,options){
 const {width:w,height:h}=ctx.canvas
 const ac=v.kind==='ac',str=v.kind==='car'||v.kind==='tank',schuss=['ac','tank','heli'].includes(v.kind)
 const klein=options.mobile||h<550,basis=clamp(h*.022,12,22),cx=w*.5,cy=h*.5
 if(ac){
  sichtbareWärme(ctx,s,camera,vec)
  ctx.fillStyle='#0002'
  for(let y=0;y<h;y+=4)ctx.fillRect(0,y,w,1)
  ctx.strokeStyle='#eff9eea1';ctx.lineWidth=1
  for(const a of [-1,1])for(const b of [-1,1]){
   const x=cx+a*w*.272,y=cy+b*h*.26
   ctx.beginPath();ctx.moveTo(x-a*w*.044,y);ctx.lineTo(x,y);ctx.lineTo(x,y-b*h*.045);ctx.stroke()
  }
 }
 ctx.textAlign='center';ctx.textBaseline='middle'
 const anzeige=str?Math.round(v.speed*3.6)+' KM/H':v.kind==='ac'?Math.round(v.optik.y)+' M':Math.round(v.y)+' M'
 const r=v.kind==='ac'||v.kind==='heli'?v.secondary?'SPRENG':'SERIE':v.secondary?'MG':'KANONE'
 const seite=schuss?(v.hot?'KÜHLUNG':r)+(v.zoom?'  ·  ENG':''):v.look?'RÜCKBLICK':v.kind==='car'?'B · RÜCKBLICK':v.state==='halt'?'STAND':'FAHRT'
 const label=beschriftung[v.kind]+'    '+anzeige+'     '+seite
 ctx.font='700 '+basis+'px "Arial Narrow", sans-serif'
 const breite=Math.min(w*.66,ctx.measureText(label).width+29)
 const y=h-(klein?basis*1.44:basis*1.931)
 ctx.fillStyle='#101316ec';ctx.fillRect(cx-breite*.5,y-basis,breite,basis*1.99)
 ctx.fillStyle='#f7f1df';ctx.fillText(label,cx,y,breite-13)
 if(v.maxHP>1){
  const q=v.hp/v.maxHP
  ctx.fillStyle=q>.6?'#2ae5cb':q>.29?'#f7bc38':'#ff5044'
  ctx.fillRect(cx-breite*.5,y+basis*.83,breite*q,basis*.21)
 }
 if(s.t-v.hit<.39){
  ctx.strokeStyle='rgba(255,94,43,'+(.64*(1-(s.t-v.hit)/.39))+')'
  ctx.lineWidth=klein?11:18;ctx.strokeRect(0,0,w,h)
 }
 if(str)miniatur(ctx,karte,v,klein?w*.228:Math.max(70,w*.096),klein?h*.315:h*.707,klein?9.3:basis)
 if(schuss){
  const t=clamp(h*.052,18,52)
  ctx.lineWidth=1.6;ctx.strokeStyle=v.hot?'#fd553e':v.reload>.1?'#ffcf73':'#fff'
  ctx.beginPath()
  for(const a of [-1,1]){
   ctx.moveTo(cx+a*t*.39,cy);ctx.lineTo(cx+a*t*1.23,cy)
   ctx.moveTo(cx,cy+a*t*.38);ctx.lineTo(cx,cy+a*t*.88)
   ctx.moveTo(cx+a*t*.22,cy+t*.707);ctx.lineTo(cx+a*t*.04,cy+t*.707)
  }
  ctx.stroke()
  ctx.beginPath();ctx.arc(cx,cy,t*.69,0,PI*2);ctx.stroke()
  ctx.fillStyle='#ff6047';ctx.fillRect(cx-1.25,cy-1.25,2.5,2.5)
  ctx.fillStyle='#0d1419bb';ctx.fillRect(cx-t,cy+t*1.6,t*2,4)
  ctx.fillStyle=v.hot?'#f34930':'#f7ba42';ctx.fillRect(cx-t,cy+t*1.6,t*2*v.heat,4)
  if(s.t-(s.sw.ride.treffer??-1)<.206){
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
    if(!q.zielt||!q.hp||!q.sichtung||s.t-q.sichtung.t>.12)continue
    const a=angle(face(v,q)-(v.kind==='tank'?v.turret:s.p.yaw))
    ctx.save();ctx.translate(cx,cy);ctx.rotate(a)
    ctx.lineWidth=3;ctx.strokeStyle=q.warnung-s.t<.48?'#ff633e':'#ffc555'
    ctx.beginPath();ctx.arc(0,0,cy*.49,-R-.088,-R+.088);ctx.stroke()
    ctx.restore()
   }
  }
  if(ac){
   ctx.fillStyle='#f5fff4'
   ctx.textAlign='left';ctx.font='bold '+basis+'px monospace'
   ctx.fillText('IR  ·  '+(v.zoom?'15°':'53°'),w*.232,h*.306)
   const anzahl=s.sw.ride.flug.length
   ctx.fillText(anzahl?'IM FLUG  × '+anzahl:'R17',w*.232,h*.70)
  }
 }
}
export function fuhrpark(scene,camera,map,k){
 const T=globalThis.THREE
 const fahrzeuge=new Map(),pulte=new Map(),linien=[],gegenlinien=[],vektor=new T.Vector3(),laengsachse=new T.Vector3(0,0,1)
 const anzeige=sichtschirm()
 const richtung=new T.Vector3()
 function fertig(s){
  let update=false
  for(const f of [s.sw.konvoi,zivil(s)])if(f)for(const v of f){
   if(!fahrzeuge.has(v.id)){fahrzeuge.set(v.id,modell(k,v,map));update=true}
  }
  for(const v of s.sw.ride?.flotte||[]){
   if(pulte.has(v.kind)||!['tank','heli','car'].includes(v.kind))continue
   pulte.set(v.kind,stand(k,v.kind));update=true
  }
  if(update)k.finish()
 }
 return {
  update(s,dt,options={}){
   fertig(s)
   for(const q of fahrzeuge.values())q.root.visible=false
   for(const flotte of [s.sw.konvoi,zivil(s)])if(flotte)for(const v of flotte)fahrzeuge.get(v.id).update(v,s)
   const v=eigeneFahrt(s),aktiv=v&&['halt','fahrt'].includes(v.state)&&s.mode==='play'
   for(const [art,pult] of pulte){
    pult.visible=!!aktiv&&v.kind===art&&!v.look&&!v.zoom
    if(!pult.visible)continue
    if(art==='car'){
     const nabe=achse(v,-.46,-1.326,1.307)
     pult.position.set(nabe.x,nabe.y,nabe.z)
     pult.rotation.set(-.14,-v.yaw,-v.steer*.633,'YXZ')
     pult.scale.setScalar(.686)
     continue
    }
    const x=art==='heli'?.058:0,y=art==='heli'?-.191:-.221,z=art==='heli'?-.435:-.496
    vektor.set(x,y,z+v.pull*.069).applyQuaternion(camera.quaternion)
    pult.position.copy(camera.position).add(vektor)
    pult.quaternion.copy(camera.quaternion)
   }
   const p=s.sw.ride?.flug||[]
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
    // 15°-Optik würde er sonst im ersten Bild die Kamera durchschneiden.
    spur.visible=!!q&&q.flug>.02
    if(!spur.visible)continue
    const n=q.richtung,halb=Math.min(2.97,q.flug)*.5
    spur.scale.z=halb/1.485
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
   const ctx=anzeige.sichtbar(!!aktiv,!!aktiv&&v.kind==='ac')
   if(ctx){
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
    instrumente(ctx,s,v,map,camera,vektor,options)
   }
  },
  dispose(){
   // Die zugehörige Ortsgruppe besitzt Chargen, Licht und Texturatlas.
   // buildSwiss.dispose gibt sie nach diesem Aufruf gemeinsam frei.
   anzeige.dispose();fahrzeuge.clear();pulte.clear();linien.length=gegenlinien.length=0
  }
 }
}
