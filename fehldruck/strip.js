import {setAppearance,heldModel} from './actors.js'
import {trefferStoff,bindenFarbe52} from './impact-stoff.js'
import {focusLeft} from './fokus.js'
import {clear,eyes,add,vec,clamp,dist,wall,len,machineBoxes} from './space.js'
import {floorAt,machineProgress} from './layout.js'

const T=globalThis.THREE,W=208,H=123
const ink='#15151a',paper='#fffbed',red='#be2026',petrol='#09554e'
const machineIds=['roll','conveyor','bundle']
const soundWords={bow:'SIRR',roll:'RUMMS',conveyor:'RATTER',bundle:'WUMM',grenade:'BUMM',
 pump:'KRAK',rifle:'KRACH',mp:'TRRT',revolver:'PENG',carbine:'TAK',push:'HOPP',punch:'UFF',fall:'AH!',
 chair:'KRACK',bottle:'KLIRR',ashtray:'KLONG',press:'ABGELEHNT'}

// Nur die beweglichen Gelenke und Kinematik speichern. Meshes und Texturen
// bleiben in der Szene. Die letzte Spalte umfasst die Sichtbarkeit des Gelenks.
function transforms(nodes,buffer=new Float32Array(nodes.length*11)){
 let k=0
 for(const n of nodes){
  n.position.toArray(buffer,k);n.quaternion.toArray(buffer,k+3);n.scale.toArray(buffer,k+7)
  buffer[k+10]=+n.visible;k+=11
 }
 return buffer
}
function restore(nodes,a){
 let k=0
 for(const n of nodes){
  if(k>=a.length){n.visible=false;continue}
  n.position.fromArray(a,k);n.quaternion.fromArray(a,k+3);n.scale.fromArray(a,k+7)
  n.visible=!!a[k+10];k+=11
 }
}
function room(s){
 const {t,stage,vanAt,officeAt,entryAt,sideAt,plateAt,printAt,grateAt,unlockedAt,rollAt,bundleAt,conveyorAt}=s
 return {op:s.op,armory:s.armory,bellAt:s.bellAt,catVanAt:s.catVanAt,plus:s.plus,rules:s.rules,legacyVan:s.legacyVan,practice:s.practice,training:s.training,shuntTime:s.shuntTime,lineTime:s.lineTime,hoist:s.hoist,kranZeit:s.kranZeit,serviceAt:s.serviceAt,actionAt:s.actionAt&&{...s.actionAt},
   stats:{alarms:s.stats.alarms},command:s.command&&{...s.command},
   notlichtAt:s.notlichtAt,seilZeit:s.seilZeit,frachter:s.frachter,postFahrt:s.postFahrt,toreAb:s.toreAb,
   bankTore:s.bankTore?.slice(),p:s.op?{x:s.p.x,y:s.p.y,z:s.p.z}:undefined,transit:s.transit&&{kind:s.transit.kind,start:s.transit.start},remoteEntryAt:s.remoteEntryAt,gepaeckZeit:s.gepaeckZeit,openAt:s.openAt,hoistAt:s.hoistAt,t,stage,vanAt,officeAt,entryAt,sideAt,plateAt,printAt,grateAt,unlockedAt,
   rollAt,bundleAt,conveyorAt,schutzAt:s.schutzAt,klappe:s.klappe,falzAt:s.falzAt,gleisZeit:s.gleisZeit,wagenWeg:s.wagenWeg,stegVersatz:s.stegVersatz,
   druckStart:s.druckStart,trennWarnung:s.trennWarnung,bossAt:s.bossAt,victoryAt:s.victoryAt,
   dispatchLift:s.dispatchLift,tracks:s.tracks?.slice(),damage:{...s.damage},marks:s.marks?.slice()||[],
   stamps:s.enemies.filter(e=>e.tableHit).map(e=>({tableHit:{...e.tableHit},yaw:e.yaw})),flags:{...s.flags}}
}
function icon(c,e){
 c.save();c.translate(6,98);c.rotate(-.04);c.fillStyle=paper;c.fillRect(-4,-4,58,29)
 c.fillStyle=ink;c.strokeStyle=ink;c.lineWidth=2.5
 const line=(...points)=>{c.beginPath();for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1]);c.stroke()}
 const disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 if(e.ko){
  c.fillStyle=petrol;c.font='21px Block';c.fillText('GRIFF',0,16,50)
 }else if(e.id==='roll'){
  disc(30,10,11,ink);disc(30,10,8,paper);disc(30,10,3,ink)
  line(0,6,15,6);line(6,11,17,11);line(2,20,31,20)
 }else if(e.id==='bundle'||e.id==='conveyor'){
  c.fillRect(12,4,31,14);c.fillStyle=paper
  for(const x of [18,35])c.fillRect(x,4,2,14)
  if(e.id==='bundle')for(const x of [5,47]){line(x,-1,x,13);line(x-3,10,x,14,x+3,10)}
  else for(let x=8;x<47;x+=8)disc(x,20,2.4,ink)
 }else if(e.press){
  c.fillRect(4,0,41,6);c.fillRect(4,16,41,5);c.fillRect(18,-4,12,5)
  line(11,9,17,13,25,8,32,13,40,9)
 }else if(e.id==='grenade'){
  disc(22,13,8,ink);line(19,5,22,0,31,1,36,11);line(9,7,4,3);line(9,14,2,16)
 }else if(['push','fall','melee','punch','chair','bottle','ashtray'].includes(e.id)){
  c.font='18px Block';c.fillText(({push:'STOSS',fall:'FALL',melee:'HAU',punch:'STOSS',chair:'STUHL',bottle:'GLAS',ashtray:'ASCHER'})[e.id],0,16,49)
 }else if(e.id==='bow'){
  line(2,10,48,10);line(38,6,48,10,38,14)
  c.beginPath();c.moveTo(16,0);c.quadraticCurveTo(42,10,16,20);c.lineTo(4,10);c.closePath();c.stroke()
 }else{
  const long=['mp','rifle','pump','carbine'].includes(e.id)
  c.fillRect(long?1:5,4,long?47:36,5);line(15,8,11,18,15,18,19,8)
  if(long){c.fillRect(1,5,9,8);c.fillRect(21,8,15,3)}
  if(e.id==='revolver')disc(19,7,6,ink)
  if(e.id==='dual'){c.fillRect(24,12,25,5);c.fillRect(28,16,5,5)}
  if(e.id==='mp'||e.id==='carbine')line(23,8,26,18,30,18,27,8)
  if(e.id==='rifle')c.fillRect(15,-1,20,4)
  if(e.id==='pump')c.fillRect(31,9,15,4)
 }
 c.restore()
}
export function develop(c,e,i,multi,falling,hit,opt){
 const accent=e.ko||opt.gore==='off'?petrol:red
 const word=e.ko?'Z Z Z':soundWords[e.id]||(e.boss?'SCHLUSS':'PAK')
 if(i===1&&hit&&!e.ko){
  // Der Ausschnitt bestimmt den Ort des Prüfzeichens, auch im Sparmodus.
  c.save();c.translate(hit.x,hit.y);c.rotate(-.12)
  for(let j=0;j<8;j++){
   c.beginPath();c.moveTo(9,-1);c.lineTo(j%2?17:24,-2);c.lineTo(11,2);c.closePath()
   c.fillStyle=accent;c.strokeStyle=paper;c.lineWidth=1.4;c.stroke();c.fill()
   c.rotate(.785398)
  }
  c.restore()
 }
 if(i===1||!multi||i===2&&falling){
  const text=i===2?'STURZ':word
  c.save();c.translate(W*.76,H*.8);c.rotate(-.14);c.textAlign='center';c.font='29px Block'
  c.lineWidth=5;c.strokeStyle=paper;c.strokeText(text,0,0,86)
  c.fillStyle=accent;c.fillText(text,0,0,86);c.restore()
 }
 c.fillStyle=ink;c.fillRect(0,0,30,21);c.font='17px Block';c.fillStyle=paper;c.fillText('0'+(i+1),7,16)
 icon(c,e)
}
export function contactStrip(renderer,scene,cast,main,audio){
 let lastGore
 // Grosse Spielwelten halten Nahfiguren in einem Pool. Ihre Aufnahmen
 // verwenden dieselbe Kamera und Zeitfolge mit einer eigenen Posenquelle.
 const gast=cast.kontakt
 const raum=gast?gast.raum:room
 const strip=document.getElementById('strip'),cam=new T.PerspectiveCamera(43,W/H,.035,70)
 if(gast)cam.layers.enable(1)
 const target=new T.WebGLRenderTarget(W,H,{depthBuffer:true})
 target.texture.colorSpace=T.SRGBColorSpace
 // Die GPU übergibt jede Aufnahme in einen eigenen Puffer. Die Fenster
 // bleiben in zeitlicher Reihenfolge, auch wenn eine Aufnahme später ankommt.
 const buffers=[],data=new ImageData(W,H)
 // Feste Plätze für Vorlauf, Treffer und Folge. Durch die Prüfung auf
 // dieselbe Sequenz überschreibt ein verspäteter Transfer keine neue Kachel.
 const tiles=Array.from({length:3},()=>{
  const canvas=document.createElement('canvas')
  canvas.width=W;canvas.height=H
  return canvas
 })
 const effects=gast?.effekte??scene.getObjectByName('Druckfarbe und Hülsen'),pieces=[]
 const printMarks=scene.getObjectByName('Einschüsse')?.userData.printMarks
 if(!gast)scene.traverse(o=>{if(machineIds.includes(o.name)||/^(gate|intact|broken|reel)-/.test(o.name))pieces.push(o)})
 function joints(r){
  if(!r.bones||r.boneGrip!==r.griff){
   r.boneGrip=r.griff;r.bones=[];r.boneCount=-1
   r.root.traverse(o=>{if(o.isGroup)r.bones.push(o)})
   // Die Uniform reagiert auf Gelenkabstände. Diesen Massstab muss ein
   // Kontaktabzug ebenso zurückgeben wie die Griffseite und den Helm.
   for(const j of r.limbs)for(const node of [j.arm,j.leg,j.elbow,j.knee]){
    const mesh=node.children.find(c=>c.isMesh)
    if(mesh)r.bones.push(mesh)
   }
  }
  // Nach einem Treffer kommen einmalig Manschetten und lose Teile hinzu.
  // Frühere Einträge behalten ihre Indizes, fehlende bleiben ausgeblendet.
  if(r.extras&&r.boneCount!==r.extras.size){
   for(const g of r.extras.values())g.traverse(o=>{if(o.isGroup&&!r.bones.includes(o))r.bones.push(o)})
   r.boneCount=r.extras.size
  }
  return r.bones
 }
 const ring=[],projection=new T.Vector3()
 let last=-1,sequence=null,rare=-5
 // Die sRGB-Ausgabe ins kleine Ziel benötigt auf einigen Treibern eigene
 // Shaderprogramme. Beim ersten Treffer darf keine Kompilierung anfallen.
 async function prepare(){
  const before=renderer.getRenderTarget()
  cam.position.set(17,1.65,62);cam.lookAt(17,1.3,52)
  try{
   renderer.setRenderTarget(target)
   await renderer.compileAsync(scene,cam)
   // Dieselbe Zielgrösse und drei getrennte Puffer wie beim ersten Treffer.
   for(const [i,canvas] of tiles.entries()){
    if(i===1){cam.position.set(22,1.72,29);cam.lookAt(23,1.3,14)}
    if(i===2){cam.position.set(50,2.7,51);cam.lookAt(51,5.7,38)}
    renderer.render(scene,cam)
    const pixels=new Uint8Array(W*H*4)
    await renderer.readRenderTargetPixelsAsync(target,0,0,W,H,pixels)
    buffers.push(pixels)
    data.data.set(pixels)
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    ctx.putImageData(data,0,0)
    ctx.clearRect(0,0,W,H)
   }
  }finally{renderer.setRenderTarget(before)}
 }
 function reset(){ring.length=0;last=-1;sequence=null;rare=-5;strip.replaceChildren();strip.hidden=true}
 function remember(s){
  if(s.t-last<.047)return
  last=s.t
  const view=new Map(),look=eyes(s.p)
  if(gast)gast.merken(view,look,projection)
  else for(const e of s.enemies){
   const r=cast.rigs[e.id]
   if(!r.root.visible||e.hp<=0)continue
   const chest={x:e.x,y:e.y+1.22,z:e.z}
   projection.copy(chest).project(main)
   if(Math.abs(projection.x)>1.17||Math.abs(projection.y)>1.24||Math.abs(projection.z)>1)continue
   if(!clear(s,look,chest)&&!clear(s,look,{...chest,y:e.y+1.65}))continue
   // Ein Folgetreffer kann eine bereits vorhandene Stelle vergrössern.
   // Die lokalen Wunden und der Bindenstand gehören zur früheren Pose.
   const actor={x:e.x,y:e.y,z:e.z,yaw:e.yaw,verbandZone:e.verbandZone,verbandAt:e.verbandAt,russ:e.russ&&{...e.russ,zonen52:{...e.russ.zonen52}},rallyAt:e.rallyAt,helmetOff:e.helmetOff}
   if(e.impact?.spuren)actor.impact={spuren:e.impact.spuren.map(q=>({...q})),missing:{...e.impact.missing},schnitt52:{...e.impact.schnitt52},kopf52:e.impact.kopf52}
   view.set(e.id,{identity:e,profile:r.profile,hand:r.weapon.parent,equipped:r.equipped||r.job?.id,actor,bones:transforms(joints(r))})
  }
  ring.push({time:s.t,view,look,world:raum(s),pieces:transforms(pieces)})
  while(ring.length&&ring[0].time<s.t-.31)ring.shift()
 }
 function start(s,e,opt){
  if(opt.strip==='off'||focusLeft(s))return
  if(sequence&&!e.boss&&s.t-sequence.start<1.1){
   sequence.others.push(e.target);strip.dataset.count='×'+(sequence.others.length+1);return
  }
  const falling=e.id==='fall'||e.fall===true
  const multi=(e.boss||(e.special||falling)&&s.t-rare>=1.5)&&opt.strip==='full'
  if(multi)rare=s.t
  const identity=s.enemies[e.target]
  const old=ring.find(q=>q.time>s.t-.22&&q.time<s.t&&q.view.get(e.target)?.identity===identity)
  const enemy=gast?gast.aufnahme(identity,e):{...identity},rig=cast.rigs?.[e.target]
  if(enemy.shield)enemy.shield=[...enemy.shield]
  // Bei Eintritt ins Sichtfeld direkt vor dem Treffer gibt es allenfalls erst
  // die Pose des letzten Hauptbilds. Niemals einen Lebenszustand erfinden.
  const prev=old?.view.get(e.target)
  const saved=prev?.bones??(rig?.actor===identity&&rig.root.visible&&dist(rig.root.position,enemy)<1?transforms(joints(rig)):null)
  const before=prev?.actor||(saved?{...enemy,x:saved[0],y:saved[1]-.012,z:saved[2]}:enemy)
  sequence={paused:[],ready:Promise.resolve(),start:s.t,e:{...e,at:{...e.at}},others:[],multi,falling,index:0,
    old,saved,before,enemy,identity,profile:prev?.profile??rig?.profile,equipped:prev?.equipped||rig?.equipped||rig?.job?.id,world:raum(s),look:eyes(s.p)}
  strip.replaceChildren();strip.dataset.count='';strip.hidden=false;strip.className=multi?'triple':'single';audio.play('camera')
 }
 function capture(s,seq,i,opt){
  const {e,old}=seq,r=cast.rigs?.[e.target],now=s.enemies[e.target]||seq.enemy
  const at=i===0?seq.before:i===1?seq.enemy:now
  const world=i===0&&old?old.world:i===2?s:seq.world
  const look=i===0&&old?old.look:i===2?eyes(s.p):seq.look
  const {lod,profile}=r||{},equipped=r?.equipped||r?.job?.id
  const bones=r&&joints(r),present=r&&transforms(bones),objects=transforms(pieces),hand=r?.weapon.parent
  const visibleFX=effects?.visible,previousTarget=renderer.getRenderTarget()
  const canvas=tiles[i],ctx=canvas.getContext('2d')
  ctx.clearRect(0,0,W,H)
  let hit,transfer,pixels,zurueck
  try{
   if(i<2)printMarks?.(world)
   if(gast)zurueck=gast.stellen(seq,i,at,opt)
   else if(i===0&&seq.saved){
    const grip=old?.view.get(e.target)?.hand
    if(grip&&grip!==r.weapon.parent)grip.add(r.weapon)
    restore(bones,seq.saved)
    trefferStoff(r,seq.before,old?.time??(seq.start-.001),opt)
    bindenFarbe52(r,seq.before,old?.time??(seq.start-.001),opt)
    heldModel(r,{id:seq.equipped})
   }
   else cast.pose(r,at,i===2?s.t:seq.start+(i===1?.065:0),null,null,null,0,s,opt)
   // Der Abzug hat eine eigene Nahkamera. Für sie gilt der Kopf des
   // Postens im aufgenommenen Moment, unabhängig vom Zoom im Hauptbild.
   if(r?.mimic)setAppearance(r,seq.profile,2)
   if(r)r.root.visible=!(i===2&&e.press&&s.flags.crushed)
   if(i===0){
    if(effects)effects.visible=false
    if(old)restore(pieces,old.pieces)
   }
   if(i===1)for(const o of pieces){
    // Die Schaltzeit und die Berührung sind zwei verschiedene Momente.
    if(!machineIds.includes(o.name))continue
    const u=machineProgress(world,o.name)
    if(o.name==='roll'){o.position.x=14+9*u;o.rotation.z=-9*u/1.175}
    if(o.name==='conveyor')o.position.x=77-9*u
    if(o.name==='bundle'){o.position.y=8.07-u*2.44;o.rotation.z=-u*.17;o.visible=e.id==='bundle'||u<1}
   }
   const fall=i===2&&seq.falling,machine=i>0&&machineIds.includes(e.id)
   const y=e.vehicle?Math.max(.9,at.h*.48||1.25):i===0?(e.boss?1.72:1.42):i===1?clamp(e.at.y-at.y,.47,e.boss?2.05:1.73):fall?.83:.76
   let focus={x:at.x,y:at.y+y,z:at.z}
   let bearing=Math.atan2(look.x-at.x,at.z-look.z),height=i===2?1.54:i===1?-.13:.12
   let d=e.vehicle?(at.heli?15:8):i===0?(e.boss?2.23:1.78):i===1?(e.boss?2.77:2.26):4.02
   const chest={...focus}
   if(machine){
    const piece=pieces.find(o=>o.name===e.id)
    if(piece&&piece.visible){
     const p=piece.position
     focus.x+=clamp((p.x-at.x)*.41,-1.1,1.1);focus.y+=clamp((p.y-focus.y)*.45,-.36,.86)
     focus.z+=clamp((p.z-at.z)*.41,-.83,.83)
    }
    // Von der Seite des weggedrückten Körpers fotografieren.
    bearing=e.id==='bundle'?0:at.z<(e.id==='roll'?20.5:50)?Math.PI:0
    height=i===1?.81:1.86;d=i===1?4.33:5.41
    if(e.id==='bundle'){height=i===1?.64:2.2;focus.y=at.y+(i===1?1.44:.86)}
   }else if(fall){bearing=at.fall??bearing;d=3.65;height=-.53}
   else if(e.id==='fall'){bearing=seq.enemy.fall;d=i===0?2.48:3.09;height=.43}
   if(i===2){
    if(e.press)focus={x:37.9,y:1.63,z:55}
    else if(seq.others.length){
     const others=seq.others.map(id=>s.enemies[id]).filter(q=>q&&dist(q,at)<6&&Math.abs(q.y-at.y)<1.5)
     if(others.length){
      const far=others.sort((a,b)=>dist(b,at)-dist(a,at))[0]
      focus.x=(at.x+far.x)/2;focus.z=(at.z+far.z)/2;d=Math.max(d,dist(at,far)*1.1+1.5)
     }
    }
   }
   const offsets=fall?[.68,-.68,0,1.28,-1.28]:machine?[.26,-.26,0,Math.PI,1.21,-1.21]:
     [[-.38,.32,0,.95,-.95,1.75,-1.75],[.34,-.36,0,1.3,-1.3,2.28,-2.28],[-.61,.61,0,1.25,-1.25,2.6]][i]
   // Das bewegliche Papier gehört selbst ins Bild. Die Sichtprobe darf auf
   // dieser Oberfläche enden, niemals auf einem anderen verdeckenden Quader.
   const subject=machine?machineBoxes(world)[e.id]:null
   function inSight(p,q,tolerance){
    if(!subject)return clear(world,p,q,tolerance)
    const length=len(p,q)
    if(length<tolerance)return false
    const v={x:(q.x-p.x)/length,y:(q.y-p.y)/length,z:(q.z-p.z)/length}
    const ray=wall(world,p,v,length-tolerance)
    return !ray.body||ray.body===subject&&ray.d>1.05
   }
   let pos
   search:for(const factor of [1,.7,.46])for(const a of offsets){
    const p=add(focus,vec(bearing+a),d*factor);p.y+=height*factor
    if(p.y<(gast?gast.boden(p):0)+.19||!inSight(p,focus,.085)||!clear(world,p,chest,.19))continue
    pos=p;break search
   }
   if(!pos){
    focus=chest
    if(clear(world,look,chest,.14))pos=look
    else{
     // Auch wenn das Ziel jetzt im Rücken oder hinter einer Türe liegt,
     // erst eine kurze, freie Achse finden, bevor das Objektiv gesetzt wird.
     for(const offset of offsets){
      const side=add(focus,vec(bearing+offset),1.38);side.y+=.41
      if(clear(world,side,chest,.24)){pos=side;break}
     }
     if(!pos)pos=add(focus,vec(bearing),1.88)
    }
   }
   cam.position.copy(pos);cam.lookAt(focus.x,focus.y,focus.z)
   const cropped=opt.low&&i>0&&!machine&&!fall&&!e.press&&crop()
   if(!cropped){
    renderer.setRenderTarget(target);renderer.render(scene,cam)
    pixels=buffers.pop()||new Uint8Array(W*H*4)
    transfer=renderer.readRenderTargetPixelsAsync(target,0,0,W,H,pixels)
    if(i===1){
     const p=projection.copy(e.at).project(cam)
     hit={x:(p.x+1)*W/2,y:(1-p.y)*H/2}
    }
   }
   function crop(){
    // Nur ein wirklich sichtbares Ziel aus dem vor den Waffen gerenderten
    // Hauptbild ausschneiden. Eine Projektion alleine prüft keine Verdeckung.
    const point=projection.copy(chest).project(main)
    if(Math.abs(point.x)>.94||Math.abs(point.y)>.93||Math.abs(point.z)>=1||
       !clear(s,main.position,chest,.09)||!clear(s,main.position,{...now,y:now.y+1.18},.13))return false
    const src=renderer.domElement
    const h=Math.min(src.height*(i===1?.47:.72),src.width*H/W),w=h*W/H
    const x=clamp((point.x+1)*src.width*.5-w/2,0,src.width-w),y=clamp((1-point.y)*src.height*.5-h/2,0,src.height-h)
    if(i===1){
     const p=projection.copy(e.at).project(main)
     hit={x:((p.x+1)*src.width*.5-x)*W/w,y:((1-p.y)*src.height*.5-y)*H/h}
    }
    ctx.drawImage(src,x,y,w,h,0,0,W,H)
    return true
   }
  }finally{
   if(gast)zurueck?.()
   else{
    heldModel(r,{id:equipped})
    if(r.mimic)setAppearance(r,profile,lod)
    if(r.weapon.parent!==hand)hand.add(r.weapon)
    restore(joints(r),present);restore(pieces,objects)
    trefferStoff(r,now,s.t,opt)
    bindenFarbe52(r,now,s.t,opt)
   }
   if(i<2)printMarks?.(s)
   if(effects)effects.visible=visibleFX
   renderer.setRenderTarget(previousTarget)
  }
  seq.ready=Promise.allSettled([seq.ready,transfer]).then(([,read])=>{
   try{
    if(sequence!==seq||s.mode==='dead'||opt.strip==='off'||read.status==='rejected')return
    if(pixels){
     for(let n=0;n<H;n++)data.data.set(pixels.subarray((H-1-n)*4*W,(H-n)*4*W),n*W*4)
     ctx.putImageData(data,0,0)
    }
    if(i===0&&!seq.multi&&at.y>1.25&&!e.ko&&opt.strip==='full'){
     // Das erste Bild vor einem späteren Sturz ohne erneuten GPU-Zugriff sichern.
     seq.clean=new ImageData(data.data.slice(),W,H)
    }
    develop(ctx,e,i,seq.multi,seq.falling,hit,opt)
    if(['paused','table','lock'].includes(s.mode)||seq.paused.length)seq.paused.push(canvas)
    else if(s.mode==='play')show(canvas)
   }finally{if(pixels&&buffers.length<4)buffers.push(pixels)}
  })
 }
 function show(canvas){
  if(innerWidth<760||innerHeight<470)strip.replaceChildren()
  strip.append(canvas)
 }
 function render(s,opt){
  const stufe=opt.gore+'-'+opt.blutmenge
  if(lastGore!==stufe){if(lastGore)reset();lastGore=stufe}
  if(opt.strip==='off'||focusLeft(s)){if(sequence||ring.length)reset();return}
  // Während des Lesens steht die Spieluhr. Bereits angeforderte GPU-Bilder
  // landen weiter in derselben Folge und erscheinen erst nach der Rückkehr.
  if(s.mode==='table'||s.mode==='lock'){strip.hidden=true;return}
  if(s.mode==='play')remember(s)
  if(!sequence)return
  const q=sequence,age=s.t-q.start,now=s.enemies[q.e.target]
  if(age>=1.16||s.mode!=='play'||now!==q.identity){strip.hidden=true;sequence=null;return}
  strip.hidden=false
  if(q.paused.length){for(const tile of q.paused)show(tile);q.paused.length=0}
  if(!q.falling&&now&&now.fallFrom-now.y>.01&&
      now.fallFrom-floorAt(now.x,now.z,now.y,s)>1.25){
   q.falling=true
   if(opt.strip==='full'&&!q.multi&&s.t-rare>=1.5&&age<.78){
    q.multi=true;rare=s.t;strip.className='triple'
    if(q.clean&&strip.firstChild){
     const c=strip.firstChild.getContext('2d')
     c.putImageData(q.clean,0,0);develop(c,q.e,0,true,true,null,opt);q.clean=null
    }
   }
  }
  if(age>.89&&!q.out){q.out=true;audio.play('paper')}
  strip.style.transform='translate(-50%,'+(-130*clamp((age-.91)/.24))+'%)'
  if(q.index<(q.multi?3:1)&&age>=[0,.095,.24][q.index])capture(s,q,q.index++,opt)
 }
 function dispose(){reset();target.dispose();buffers.length=0}
 return {prepare,start,render,reset,dispose,get ready(){return sequence?.ready}}
}
