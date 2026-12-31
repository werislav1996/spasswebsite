import {westUnten} from './puwest.js'
import {bahnhofwege} from './bahnhofweg.js'
import {zugang} from './pfade.js'
// Ausschnitt in denselben lokalen Metern wie die begehbare Karte.
// Schriftpositionen entlang amtlicher Strassenachsen, ©swisstopo.
const paper='#f4f0df', ink='#202225', red='#c32523', mint='#84f2e4'
const colours={
 turf:'#adca89',trackred:'#b7614d',court:'#ca826f',runout:'#ddcbae',grit:'#c1b49b',
 field:'#e4e5c9',crop:'#e5d2aa', garden:'#d2ddb7',grove:'#9fad86',yard:'#dfd7c0', patio:'#cfb795',
 forest:'#b8c3a5', water:'#7eadac', paved:'#ded8c9',parking:'#babab1',bus:'#9b998e',
 rail:'#cec7b6', path:'#bab4a6', road:'#9b998e', walk:'#fffef5',
 island:'#f9f6ea', platform:'#fff9e7', track:'#615950', house:ink
}
const west=-3200, north=-2400, east=2800, south=2800
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))

// Pfade nur einmal aufbauen. Beim Verschieben werden nur die sichtbaren
// Ausschnitte gestempelt. Innenringe sind Aussparungen der jeweiligen Fläche.
export function prepare(ways,buildings){
 // Wie in der 3D-Welt stehen die Parkbuchten nach den Gehwegflächen.
 const layers=[]
 function add(type,rings){
  if(!colours[type]||!rings.length)return
  const path=new Path2D()
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
  for(const ring of rings){
   for(let i=0;i<ring.length;i+=2){
    const x=ring[i],z=ring[i+1]
    if(i)path.lineTo(x,z)
    else path.moveTo(x,z)
    x0=Math.min(x0,x); x1=Math.max(x1,x)
    z0=Math.min(z0,z); z1=Math.max(z1,z)
   }
   if(type!=='track')path.closePath()
  }
  if(layers.at(-1)?.[0]!==type)layers.push([type,[]])
  const trail=type==='path'?ways.trails?.get(rings[0]):undefined
  let route
  if(trail?.line){
   route=new Path2D()
   route.moveTo(...trail.line[0])
   for(let i=1;i<trail.line.length;i++)route.lineTo(...trail.line[i])
  }
  layers.at(-1)[1].push({path,route,x0,z0,x1,z1})
 }
 for(const {type,surface,rings} of ways.layers??ways.areas){
   const finish=surface==='insel'?'garden':surface==='parkfeld'?'parking':surface
   add(Object.hasOwn(colours,finish)?finish:type,rings)
 }
 for(const t of ways.tracks)add('track',[t])
 for(const b of buildings)add('house',b.rings)
 return layers
}

export function createPlan(canvas,{ways,buildings,places,move,valid}){
 const ctx=canvas.getContext('2d',{alpha:false}), fingers=new Map()
 let names=[],front=null,walking=null
 // Die kleine, lokale Schriftdatei darf das Öffnen der Karte nicht blockieren.
 fetch(new URL('./data/labels.json',import.meta.url))
  .then(r=>{if(!r.ok)throw Error(String(r.status));return r.json()})
  .then(data=>{names=data;request()})
  .catch(e=>console.warn('Huttwil · Schriftpositionen fehlen',e))
 let w,h,k,min,cx,cz,player,layers,frame=0,targets=[],drag=false,start,scaleWidth
 canvas.style.touchAction='none'
 canvas.style.cursor='crosshair'
 const px=x=>w/2+(x-cx)*k, py=z=>h/2+(z-cz)*k
 function bound(v,r,a,b){return r*2>=b-a?(a+b)/2:clamp(v,a+r,b-r)}
 function limit(){
  cx=bound(cx,w/(2*k),west,east)
  cz=bound(cz,h/(2*k),north,south)
 }
 function center(){
  if(!player)return
  cx=player.x;cz=player.z
  request()
 }
 function open(p){
  const box=canvas.getBoundingClientRect()
  if(box.width<1||box.height<1)return
  const ratio=Math.min(3,window.devicePixelRatio||1), oldWidth=w, oldMin=min
  w=box.width; h=box.height
  canvas.width=Math.round(w*ratio); canvas.height=Math.round(h*ratio)
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
  layers??=prepare(ways,buildings)
  min=Math.min(w/(east-west),h/(south-north))*.96
  if(!player){
   // Bahnhof und Brunnenplatz sind auch im Hochformat gemeinsam sichtbar.
   k=Math.min(w/680,h/260)
   cx=-55;cz=-190
   if(Math.abs(p.x-cx)*k>w*.46||Math.abs(p.z-cz)*k>h*.43){cx=p.x;cz=p.z}
  }else k=k===oldMin?min:clamp(k*w/oldWidth,min,30)
  const start=!player
  player=p
  if(start&&(walking==='passage'||walking==='raum'))fit()
  limit()
  render()
  document.fonts.ready.then(request)
 }
 function close(){
  player=null
  front=null
  fingers.clear()
  canvas.style.cursor='crosshair'
  cancelAnimationFrame(frame);frame=0
 }
 function request(){
  if(!player)return
  limit()
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(player)render()})
 }
 function zoom(factor,x=w/2,y=h/2){
  if(!player)return
  const next=clamp(k*factor,min,30)
  cx+=(x-w/2)*(1/k-1/next)
  cz+=(y-h/2)*(1/k-1/next)
  k=next
  request()
 }
 function showFront(axis,label,visit){
  if(!player)return
  front={...axis,label,visit}
  cx=axis.x;cz=axis.z
  k=axis.lines?clamp(Math.min(w/268,h/172),min,8):clamp(Math.min(w/99,h/67),min,10)
  request()
 }
 // Auf dem Grundriss dieselbe Wandspanne hervorheben, nach der sich
 // die Kamera ausrichtet. Die Beschriftung ist ebenfalls ein Sprungziel.
 function markFront(used){
  const {x,z,dx,dz,width,label,visit}=front
  const u=px(x),v=py(z),r=k*width/2
  if(front.lines){
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    ctx.beginPath()
    for(const line of front.lines){
      ctx.moveTo(px(line[0]),py(line[1]))
      for(let i=2;i<line.length;i+=2)ctx.lineTo(px(line[i]),py(line[i+1]))
    }
    ctx.strokeStyle=ink;ctx.lineWidth=7;ctx.stroke()
    ctx.strokeStyle=mint;ctx.lineWidth=4;ctx.stroke()
    ctx.restore()
  }
  if(u<0||u>w||v<0||v>h)return
  const half=Math.min(w*.35,ctx.measureText(label).width*.5+9)
  const tx=clamp(u,half+4,w-half-4),ty=v<53?v+34:v-34
  const box=[tx-half,ty-12,tx+half,ty+12]
  ctx.save()
  ctx.lineCap='round'
  ctx.strokeStyle=ink;ctx.lineWidth=3
  ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(u,v);ctx.stroke()
  ctx.beginPath();ctx.moveTo(u-r*dx,v-r*dz);ctx.lineTo(u+r*dx,v+r*dz)
  ctx.lineWidth=9;ctx.stroke();ctx.lineWidth=5;ctx.strokeStyle=mint;ctx.stroke()
  ctx.fillStyle=ink;ctx.fillRect(tx-half-2,ty-14,2*half+4,28)
  ctx.fillStyle=mint;ctx.fillRect(tx-half,ty-12,2*half,24)
  ctx.fillStyle=ink;ctx.fillText(label,tx,ty+5,2*half-6)
  ctx.restore()
  used.push(box,[u-r-6,v-8,u+r+6,v+8])
  targets.unshift({x:u,y:v,box,visit})
 }

 function footways(filter){
  walking=filter
  front=null
  // Die verkürzte Zielliste gibt dem Plan mehr Höhe.
  open(player)
  if(filter)fit()
 }
 function fit(){
   // Bei der PU Ost gehören der Rampenknick und der Weg durch die
   // Parkfelder ebenfalls in den Ausschnitt.
   const targets=places.filter(p=>p[walking])
   if(walking==='passage')for(const {line} of bahnhofwege){
     for(const [x,z] of line)targets.push({x,z})
   }
   const xs=targets.map(p=>p.x),zs=targets.map(p=>p.z)
   const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs)
   cx=(l+r)/2
   cz=(t+b)/2
   const reserve=walking==='passage'?Math.min(122,h*.36):70
   k=clamp(Math.min((w-72)/(r-l),(h-reserve)/(b-t)),min,5)
   request()
 }
 function geography(){
  const x0=cx-w/(2*k),z0=cz-h/(2*k),x1=cx+w/(2*k),z1=cz+h/(2*k)
  ctx.fillStyle='#d7d3c5';ctx.fillRect(0,0,w,h)
  if(px(west)>0||py(north)>0){
   ctx.beginPath()
   for(let x=-h;x<w;x+=8){ctx.moveTo(x,0);ctx.lineTo(x+h,h)}
   ctx.strokeStyle='#5e59451f';ctx.lineWidth=1;ctx.stroke()
  }
  ctx.save()
  ctx.translate(px(0),py(0))
  ctx.scale(k,k)
  ctx.beginPath()
  ctx.rect(west,north,east-west,south-north)
  ctx.clip()
  ctx.fillStyle=paper;ctx.fillRect(west,north,east-west,south-north)
  for(const [key,paths] of layers){
   ctx.fillStyle=colours[key]
   const track=key==='track'
   ctx.lineWidth=track?Math.max(.32,1/k):.58/k
   ctx.strokeStyle=track?colours.track:'#f4f0df9c'
   for(const a of paths){
    if(a.x1<x0||a.x0>x1||a.z1<z0||a.z0>z1)continue
    if(!track)ctx.fill(a.path,'evenodd')
    if(a.route&&walking!=='passage'&&walking!=='raum'&&(walking||k>.46)){
     ctx.save()
     ctx.lineCap='round'
     ctx.strokeStyle=paper
     ctx.lineWidth=(walking?4:2.6)/k
     ctx.stroke(a.route)
     ctx.setLineDash([walking?6/k:3/k,4/k])
     ctx.strokeStyle=walking?'#af421e':'#765939'
     ctx.lineWidth=(walking?2.35:1.27)/k
     ctx.stroke(a.route)
     ctx.restore()
    }
    if(track||key==='house'&&k>.5)ctx.stroke(a.path)
   }
  }
  if(walking==='passage'){
   ctx.save()
   ctx.lineJoin=ctx.lineCap='round'
   ctx.beginPath()
   for(const {line} of bahnhofwege){
     ctx.moveTo(...line[0])
     for(const pos of line.slice(1))ctx.lineTo(...pos)
   }
   ctx.strokeStyle=paper;ctx.lineWidth=7/k;ctx.stroke()
   ctx.strokeStyle='#164362';ctx.lineWidth=4.4/k;ctx.stroke()
   ctx.setLineDash([3/k,6/k])
   ctx.strokeStyle=mint;ctx.lineWidth=1.65/k;ctx.stroke()
   ctx.restore()
  }
  // Dezentes Messraster über der Kartengrafik.
  const step=k<.3?1000:k<.8?250:k<3?100:k<8?50:10
  ctx.beginPath()
  for(let x=Math.ceil(x0/step)*step;x<x1;x+=step){ctx.moveTo(x,z0);ctx.lineTo(x,z1)}
  for(let z=Math.ceil(z0/step)*step;z<z1;z+=step){ctx.moveTo(x0,z);ctx.lineTo(x1,z)}
  ctx.strokeStyle='#443b3030';ctx.lineWidth=.7/k;ctx.stroke()
  ctx.restore()
 }
 function legend(){
  ctx.save()
  ctx.translate(26,34)
  ctx.font='16px Block, sans-serif'
  ctx.textAlign='center'
  ctx.fillStyle=paper;ctx.fillRect(-14,-25,28,48)
  ctx.fillStyle=ink;ctx.fillText('N',0,-9)
  ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(-9,19);ctx.lineTo(0,13);ctx.fill()
  ctx.fillStyle=red
  ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(9,19);ctx.lineTo(0,13);ctx.fill()
  ctx.restore()
  const max=Math.min(115,w*.28)/k,power=10**Math.floor(Math.log10(max))
  const metres=(max>=5*power?5:max>=2*power?2:1)*power
  const length=metres*k
  ctx.save()
  ctx.translate(12,h-12)
  scaleWidth=Math.max(54,length+10)
  ctx.fillStyle=paper;ctx.fillRect(-4,-22,scaleWidth,28)
  ctx.fillStyle=ink;ctx.font='bold 11px monospace'
  ctx.fillText(metres>=1000?metres/1000+' km':metres+' m',0,-9)
  ctx.fillRect(0,-4,length,5)
  ctx.fillStyle=paper
  for(let i=1;i<4;i+=2)ctx.fillRect(i*length/4,-3,length/4-1,3)
  ctx.restore()
 }
 function render(){
  geography()
  targets=[]
  const x=px(player.x),y=py(player.z),small=w<540||h<300||k<.35
  const used=[[x-18,y-18,x+18,y+18],[0,0,46,60],[w-59,0,w,151],[0,h-38,140,h]]
  const available=([l,t,r,b])=>l>3&&t>3&&r<w-3&&b<h-3&&!used.some(([L,T,R,B])=>r>L&&l<R&&t<B&&b>T)
  ctx.save()
  ctx.lineJoin='round';ctx.textAlign='center'
  ctx.font=(small?15:18)+'px Block, sans-serif'
  if(front)markFront(used)
  const visible=places.filter(p=>walking?p[walking]:!p.raum).map(p=>({p,x:px(p.x),y:py(p.z)})).filter(a=>a.x>0&&a.x<w&&a.y>0&&a.y<h)
  // Bei niedriger Vergrösserung zuerst den Durchgang beschriften.
  if(walking==='passage')visible.sort((a,b)=>Number(b.p.name.startsWith('PU '))-Number(a.p.name.startsWith('PU ')))
  else visible.sort((a,b)=>w<540?b.x-a.x:a.y-b.y)
  const labelled=new Set()
  for(const a of visible)used.push([a.x-9,a.y-9,a.x+9,a.y+9])
  for(const a of visible){
   const name=(a.p.label??a.p.name).toUpperCase(),rw=ctx.measureText(name).width/2+7,rh=small?11:13
   // Platz für die Ortsnamen auch zwischen dicht benachbarten Markierungen.
   const shift=clamp(a.x,rw+6,w-rw-6)-a.x
   const positions=[[shift,-rh-24],[shift,rh+24],[rw+21,0],[-rw-21,0],
    [rw,-rh-22],[-rw,-rh-22],[rw,rh+22],[-rw,rh+22],[shift,-rh-50],[shift,rh+50]]
   if(walking==='passage'){
     if(a.p.name.startsWith('PU ')||a.p.name==='Laubengang')positions.unshift([shift,rh+26])
     if(a.p.name==='Rampe')positions.unshift([rw+24,-rh-22])
     if(a.p.name==='Gleis 2 / 3')positions.unshift([-rw+5,-rh-21])
     if(a.p.name==='Abzweig'||a.p.name==='Nordportal')positions.unshift([rw+27,0],[-rw-27,0])
   }
   // Bei Gesamtansicht nur die beiden Enden des Rundgangs beschriften.
   const major=walking||k>=.35||a.p.name==='Bahnhof'||a.p.name==='Brunnenplatz'
   if(major)for(const [dx,dy] of positions){
    const u=a.x+dx,v=a.y+dy,box=[u-rw,v-rh,u+rw,v+rh]
    if(!available(box))continue
    // Der Strich zum Ortsnamen darf nicht über eine Nachbarmarke laufen.
    if((walking||k>=.35)&&visible.some(b=>{
     if(b===a)return false
     const bx=b.x-a.x,by=b.y-a.y
     const t=clamp((bx*dx+by*dy)/(dx*dx+dy*dy),0,1)
     return t>0&&Math.hypot(bx-t*dx,by-t*dy)<9
    }))continue
    ctx.strokeStyle=red;ctx.lineWidth=2
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(u,v);ctx.stroke()
    ctx.fillStyle=paper;ctx.fillRect(box[0]-1,box[1]-1,2*rw+2,2*rh+2)
    ctx.fillStyle=red;ctx.fillRect(box[0],box[1],2*rw,2*rh)
    ctx.fillStyle='#fffdf3';ctx.fillText(name,u,v+(small?5:6))
    used.push([box[0]-3,box[1]-3,box[2]+3,box[3]+3])
    a.box=box;labelled.add(a.p.name);break
   }
   ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.PI/4)
   if(k<.35){const size=major ? .65 : .36;ctx.scale(size,size)}
   ctx.fillStyle=paper;ctx.fillRect(-7,-7,14,14)
   ctx.fillStyle=red;ctx.fillRect(-5,-5,10,10)
   ctx.restore()
   targets.push(a)
  }
  ctx.font='bold '+(small?10:12)+'px Text, sans-serif'
  ctx.fillStyle='#37352f';ctx.strokeStyle='#faf7e9';ctx.lineWidth=3
  for(const [name,length,anchors] of names){
   if(k<.24||length*k<80||labelled.has(name))continue
   const r=ctx.measureText(name).width/2
   const candidates=anchors.map(([X,Z,angle])=>({u:px(X),v:py(Z),angle}))
    .filter(p=>p.u>0&&p.v>0&&p.u<w&&p.v<h)
   candidates.sort((a,b)=>(a.u-w/2)**2+(a.v-h/2)**2-(b.u-w/2)**2-(b.v-h/2)**2)
   for(const {u,v,angle} of candidates){
    const dx=Math.abs(Math.cos(angle))*r+8,dy=Math.abs(Math.sin(angle))*r+10
    const box=[u-dx,v-dy,u+dx,v+dy]
    if(!available(box))continue
    used.push(box)
    ctx.save();ctx.translate(u,v);ctx.rotate(angle)
    ctx.strokeText(name,0,4);ctx.fillText(name,0,4);ctx.restore()
    break
   }
  }
  ctx.translate(x,y);ctx.rotate(player.yaw)
  ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(11,12);ctx.lineTo(0,7);ctx.lineTo(-11,12);ctx.closePath()
  ctx.strokeStyle=paper;ctx.lineWidth=6;ctx.stroke()
  ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.stroke()
  ctx.fillStyle=mint;ctx.fill()
  ctx.restore()
  legend()
 }

 function point(e){
  const r=canvas.getBoundingClientRect()
  return {x:e.clientX-r.left,y:e.clientY-r.top}
 }
 function pinch(){
  const [a,b]=fingers.values()
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 canvas.addEventListener('wheel',e=>{
  if(!player)return
  e.preventDefault()
  const p=point(e)
  zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?18:1)*.0025,-.5,.5)),p.x,p.y)
 },{passive:false})
 canvas.addEventListener('pointerdown',e=>{
  if(!player||e.button!==0||fingers.size>=2)return
  canvas.setPointerCapture(e.pointerId)
  start=point(e); fingers.set(e.pointerId,start)
  drag=fingers.size>1
 })
 canvas.addEventListener('pointermove',e=>{
  const prev=fingers.get(e.pointerId)
  if(!prev)return
  const p=point(e)
  if(fingers.size===2){
   const a=pinch()
   fingers.set(e.pointerId,p)
   const b=pinch()
   cx+=(a.x-b.x)/k;cz+=(a.y-b.y)/k
   zoom(b.d/a.d,b.x,b.y)
  }else if(drag||Math.hypot(p.x-start.x,p.y-start.y)>5){
   drag=true;canvas.style.cursor='grabbing'
   fingers.set(e.pointerId,p)
   cx+=(prev.x-p.x)/k;cz+=(prev.y-p.y)/k
   request()
  }
 })
 function release(e){
  if(!fingers.delete(e.pointerId)||fingers.size)return
  canvas.style.cursor='crosshair'
  if(drag||e.type!=='pointerup')return
  const {x,y}=point(e)
  if(Math.hypot(x-start.x,y-start.y)>5)return
  if((x<42&&y<59)||(x<scaleWidth+12&&y>h-37))return
  let hit=targets.find(t=>t.box&&x>=t.box[0]&&x<=t.box[2]&&y>=t.box[1]&&y<=t.box[3])
  if(!hit){
   let dist=12
   for(const t of targets){
    const d=Math.hypot(t.x-x,t.y-y)
    if(d<dist){hit=t;dist=d}
   }
  }
  if(hit?.visit)return hit.visit()
  if(hit)return move(hit.p.x,hit.p.z)
  const X=cx+(x-w/2)/k,Z=cz+(y-h/2)/k
  if(walking&&walking!=='raum'){
   // Auch auf dem Handy den schmalen Strich treffen. Den Standort auf
   // die Achse projizieren und in Richtung des Weges schauen.
   let best=Math.min(12/k,24),view
   const lines=walking==='passage'?bahnhofwege:ways.trails.values()
   for(const {pieces,distance,tief} of lines)for(const p of pieces){
    const {x,z,dx,dz,len}=p
    if(Math.abs(x-X)>len+best||Math.abs(z-Z)>len+best)continue
    const t=clamp((X-x)*dx+(Z-z)*dz,0,len)
    const u=x+t*dx,v=z+t*dz,d=Math.hypot(X-u,Z-v)
    if(d>=best)continue
    const dir=p.dist+t>distance-2?-1:1
    const unten=!!tief&&westUnten(u,v)
    const [a,b]=unten?[u,v]:zugang(u,v,dx*dir,dz*dir,valid)
    if(!valid(a,b,unten))continue
    best=d
    view={x:a,z:b,unten,yaw:Math.atan2(dx*dir,-dz*dir),pitch:-.156}
   }
   if(view)return move(view.x,view.z,view)
  }
  if(X>=west&&X<=east&&Z>=north&&Z<=south)move(X,Z)
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,release)
 return {open,close,zoom,center,showFront,footways}
}
