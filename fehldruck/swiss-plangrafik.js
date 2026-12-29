// Nord ist -Z. Dieselbe Transformation gilt für Linien, Pins und Eingaben.
import {installation142} from './installation142.js'
import {trennwaende142} from './trennwand142.js'
const weiss='#f6f2df',blau='#71e6fe',rot='#ff8272',gold='#ffca5c',gruen='#82efae',tinte='#0c2029'
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export function plangrafik(canvas,waehle){
 const c=canvas.getContext('2d'),finger=new Map()
 let m,s,f,ziel,hoehe,neben=[],weg=[],pins=[],rahmen,anfang,versetzt
 let x=0,z=0,w=0,h=0,k=1,anfrage=0,ansicht
 const X=p=>w/2+(p.x-x)*k,Y=p=>h/2+(p.z-z)*k
 const passt=y=>hoehe===null||Math.abs(y-hoehe)<.15
 function grenzen(punkte){
  const xs=punkte.map(p=>p.x),zs=punkte.map(p=>p.z)
  return {x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}
 }
 function einpassen(bereich=rahmen){
  const {x0,x1,z0,z1}=bereich
  x=(x0+x1)/2;z=(z0+z1)/2
  k=clamp(Math.min((w-88)/Math.max(16,x1-x0),(h-88)/Math.max(16,z1-z0)),.01,54)
 }
 function fokus(p,spanne=68){
  if(!p){ansicht=null;einpassen()}
  else{x=p.x;z=p.z;k=Math.min(w,h)/spanne;ansicht=p}
  neu()
 }
 function zoom(faktor,u=w/2,v=h/2){
  const alt=k
  k=clamp(alt*faktor,.01,54)
  x+=(u-w/2)*(1/alt-1/k);z+=(v-h/2)*(1/alt-1/k)
  ansicht=true;neu()
 }
 function neu(){
  if(!anfrage)anfrage=requestAnimationFrame(zeichnen)
 }
 function linie(a,b,d,farbe,strich=[]){
  c.strokeStyle=farbe;c.lineWidth=d;c.setLineDash(strich)
  c.beginPath();c.moveTo(X(a),Y(a));c.lineTo(X(b),Y(b));c.stroke();c.setLineDash([])
 }
 function zeichnen(){
  anfrage=0
  const W=canvas.clientWidth,H=canvas.clientHeight
  if(!m||!W||!H)return
  const ratio=Math.min(2,window.devicePixelRatio||1)
  if(w!==W||h!==H||canvas.width!==Math.round(W*ratio)){
   if(w&&h&&ansicht)k*=Math.min(W,H)/Math.min(w,h)
   w=W;h=H;canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
   c.setTransform(ratio,0,0,ratio,0,0)
   if(!ansicht)einpassen()
  }
  c.fillStyle=tinte;c.fillRect(0,0,w,h)
  const mass=[1,2,5,10,20,50,100,200,500,1000,2000,5000].find(d=>d*k>=42)||5000
  const g=mass*k
  c.fillStyle='#1c343e'
  for(let u=X({x:0})%g;u<w;u+=g)c.fillRect(Math.round(u),0,1,h)
  for(let v=Y({z:0})%g;v<h;v+=g)c.fillRect(0,Math.round(v),w,1)
  // Auf einer Einzelhöhe bleiben die Zu- und Abgänge anderer Ebenen blass.
  c.lineCap='round'
  for(const e of m.ways){
   const {a,b,kind}=e
   if(kind==='air')continue
   if(Math.max(X(a),X(b))< -80||Math.min(X(a),X(b))>w+80||Math.max(Y(a),Y(b))< -80||Math.min(Y(a),Y(b))>h+80)continue
   c.globalAlpha=passt(a.y)||passt(b.y)?1:.21
   const breit=Math.max(2,e.w*k)
   const strasse=['road','bridge','tunnel','piste'].includes(kind)
   const wasser=kind==='water'
   if(kind==='cable'){linie(a,b,2,'#90aeb7',[6,5]);continue}
   linie(a,b,breit+1.5,wasser?'#29637a':strasse?'#52656a':'#496570')
   linie(a,b,breit,wasser?'#183d50':strasse?'#36454c':'#2d4c58')
   if(strasse&&breit>6)linie(a,b,1,'#89958e',[7,6])
  }
  c.globalAlpha=1
  c.lineCap='butt'
  const sichtbar=r=>X(r)+r.w*k/2>0&&X(r)-r.w*k/2<w&&Y(r)+r.d*k/2>0&&Y(r)-r.d*k/2<h
  const raeume=m.rooms.filter(sichtbar).sort((a,b)=>a.y-b.y)
  const ecke=r=>[X(r)-r.w*k/2,Y(r)-r.d*k/2,r.w*k,r.d*k]
  const raum=m.nodes[f?.raum]
  for(const r of raeume){
   if(!passt(r.y))continue
   c.fillStyle=r===raum?'#24606e':r.inside?'#385662':'#263f48'
   c.fillRect(...ecke(r))
   c.lineWidth=r===raum?2:r.inside?1.4:1
   c.strokeStyle=r===raum?blau:r.inside?'#a2b6b6':'#617980'
   c.strokeRect(...ecke(r))
  }
  if(k>=3){
   c.fillStyle='#203c46';c.lineWidth=1;c.strokeStyle='#61838b'
   for(const b of m.props){
    if(!passt(b.y-b.h/2)||!sichtbar(b)||Math.max(b.w,b.d)*k<3)continue
    c.fillRect(...ecke(b));c.strokeRect(...ecke(b))
   }
  }
  for(const {a,b,w:breite,kind} of m.ways){
   if(kind!=='stairs'||!passt(a.y)&&!passt(b.y))continue
   linie(a,b,clamp(breite*k,2,40),'#c1b38d',[2,3])
  }
  if(k>1.8)for(const d of m.doors){
   if(!passt(d.y-d.h/2)||!sichtbar(d))continue
   c.fillStyle=s?.sw.doors[d.id]?.locked?rot:'#d7d4bf'
   c.fillRect(X(d)-Math.max(3,d.w*k)/2,Y(d)-Math.max(3,d.d*k)/2,Math.max(3,d.w*k),Math.max(3,d.d*k))
  }
  for(const ast of neben)for(let i=1;i<ast.length;i++){
   const a=ast[i-1],b=ast[i]
   c.globalAlpha=passt(a.y)||passt(b.y)?1:.2
   linie(a,b,5,tinte)
   linie(a,b,2.8,gruen)
  }
  for(let i=1;!neben.length&&i<weg.length;i++){
   c.globalAlpha=passt(weg[i].y)||passt(weg[i-1].y)?1:.31
   linie(weg[i-1],weg[i],2.5,blau,[6,4])
  }
  c.globalAlpha=1
  c.textAlign='center';c.textBaseline='middle'
  const belegt=[[0,0,48,68],[0,h-46,Math.max(105,g+38),h],[w-58,h-108,w,h]]
  function platz(u,v,b,d,fest=false){
   const l=u-b/2,r=u+b/2,o=v-d/2,a=v+d/2
   if(!fest&&(l<2||o<2||r>w-2||a>h-2||belegt.some(([x,y,X,Y])=>x<r&&X>l&&y<a&&Y>o)))return false
   belegt.push([l,o,r,a]);return true
  }
  function label(text,u,v,farbe=weiss){
   c.font='bold 12px Text, sans-serif'
   const b=c.measureText(text).width+10
   if(!platz(u,v,b,19))return false
   c.fillStyle='#10242eec';c.fillRect(u-b/2,v-9,b,18)
   c.fillStyle=farbe;c.fillText(text,u,v+.5);return true
  }
  if(s){
   const u=X(s.p),v=Y(s.p)
   platz(u,v,30,30,true)
   c.save();c.translate(u,v);c.rotate(s.p.yaw)
   c.beginPath();c.moveTo(0,-14);c.lineTo(10,11);c.lineTo(0,7);c.lineTo(-10,11);c.closePath()
   c.lineWidth=4;c.strokeStyle=tinte;c.stroke();c.fillStyle=gruen;c.fill();c.restore()
  }
  for(const [p,wort,farbe] of s?[[ziel,'Ziel',gold]]:[[m.start,'Start',gruen],[m.exit,'Ausgang',gold]]){
   if(!p)continue
   const u=X(p),v=Y(p)
   platz(u,v,18,18,true)
   c.save();c.translate(u,v);c.rotate(Math.PI/4);c.fillStyle=farbe;c.fillRect(-6,-6,12,12);c.restore()
   label(wort,u,v-21,farbe)
  }
  pins=[]
  for(const a of [f,...m.auslagen.filter(a=>a!==f)]){
   if(!a||!passt(a.boden))continue
   const u=X(a),v=Y(a)
   if(u<0||v<0||u>w||v>h)continue
   let U=u,V=v
   // Bei dicht benachbarten Fächern im Gesamtplan den Pin versetzen
   // und den exakten Ort mit einer Führungslinie zeigen.
   for(let i=0;!platz(U,V,33,33)&&i<90;i++){
    U=u+Math.cos(i*2.4)*14*Math.sqrt(i+1);V=v+Math.sin(i*2.4)*14*Math.sqrt(i+1)
   }
   if(U!==u||V!==v){
    c.strokeStyle='#c6e2df';c.lineWidth=1;c.beginPath();c.moveTo(u,v);c.lineTo(U,V);c.stroke()
   }
   pins.push({u:U,v:V,a})
  }
  for(const {a,u,v} of pins){
   const farbe=s&&!s.items[a.id]?'#a2a8a6':a.traeger==='reserve'?blau:a.traeger==='arsenal'?'#ffb55c':weiss
   c.fillStyle=farbe;c.strokeStyle=tinte;c.lineWidth=2
   c.fillRect(u-13,v-12,26,24);c.strokeRect(u-13,v-12,26,24)
   if(a===f){c.strokeStyle=blau;c.strokeRect(u-16,v-15,32,30)}
   c.font='18px Block';c.fillStyle=tinte;c.fillText(a.nr,u,v)
  }
  const akt=pins.find(p=>p.a===f)
  if(akt)label(f.raum,akt.u,akt.v-29,blau)||label(f.raum,akt.u,akt.v+29,blau)
  // Nur vergrössert in der Nebenwegansicht. Defekte Stromkreise,
  // entleerte Löscher und durchbrochene Wände nicht erneut anbieten.
  if(neben.length&&k>=2){
   const text={strom:'Verteiler',wasser:'Wasserleitung',loescher:'Löscher'}
   for(const b of installation142(m)){
    if(!text[b.art]||s?.installation142?.[b.art]!=null||b.art==='strom'&&s?.installation142?.licht!=null)continue
    if(!passt(b.y-({strom:1.46,wasser:1.33,loescher:1.04})[b.art]))continue
    const farbe=b.art==='wasser'?blau:b.art==='strom'?gold:rot
    const u=X(b),v=Y(b)
    if(!platz(u,v,10,10))continue
    c.fillStyle=farbe;c.fillRect(u-4,v-4,8,8)
    label(text[b.art],u,v-16,farbe)||label(text[b.art],u,v+16,farbe)
   }
   for(const b of trennwaende142(m)){
    if(!passt(b.y-b.h/2)||!sichtbar(b)||s?.holz142?.[b.planke142]>=120)continue
    c.fillStyle='#c99660';c.fillRect(X(b)-b.w*k/2,Y(b)-1.5,b.w*k,3)
    if(k>=5)label(b.schrank53?'Holzmöbel':'Holzwand',X(b),Y(b)-16,'#ffc889')
   }
  }
  for(const r of raeume){
   if(!passt(r.y)||r===raum||Math.max(r.w,r.d)*k<35||!r.name)continue
   label(r.name,X(r),Y(r),'#cddfdd')
  }
  c.fillStyle=tinte;c.fillRect(8,8,31,52)
  c.font='bold 12px monospace';c.fillStyle=weiss;c.fillText('N',23,19)
  c.beginPath();c.moveTo(23,28);c.lineTo(31,51);c.lineTo(23,46);c.lineTo(15,51);c.fill()
  c.fillStyle=tinte;c.fillRect(9,h-41,g+18,34)
  c.fillStyle=weiss;c.fillText(mass+' m',18+g/2,h-29)
  c.fillRect(18,h-16,g,2);c.fillRect(18,h-20,2,6);c.fillRect(16+g,h-20,2,6)
 }
 const ort=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.8:1.25,...ort(e))}
 canvas.onpointerdown=e=>{
  if(e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  anfang=ort(e);finger.set(e.pointerId,anfang);versetzt=finger.size>1
 }
 function geste(){
  const [[a,b],[d,e]=[a,b]]=finger.values()
  return [(a+d)/2,(b+e)/2,Math.hypot(d-a,e-b)]
 }
 canvas.onpointermove=e=>{
  if(!finger.has(e.pointerId))return
  const [a,b,d]=geste(),p=ort(e)
  finger.set(e.pointerId,p)
  const [u,v,l]=geste()
  if(Math.hypot(p[0]-anfang[0],p[1]-anfang[1])>4)versetzt=true
  if(!versetzt)return
  x-=(u-a)/k;z-=(v-b)/k;ansicht=true
  if(d>3&&l>3)zoom(l/d,u,v)
  neu()
 }
 canvas.onpointerup=e=>{
  if(!finger.delete(e.pointerId)||versetzt)return
  const [x,y]=ort(e),pin=pins.find(p=>Math.hypot(p.u-x,p.v-y)<20)
  if(pin)waehle(pin.a)
 }
 canvas.onpointercancel=canvas.onlostpointercapture=e=>finger.delete(e.pointerId)
 canvas.onkeydown=e=>{
  const richtung={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]}[e.key]
  if(richtung){x+=richtung[0]*46/k;z+=richtung[1]*46/k;ansicht=true;neu()}
  else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?.7:1.4)
  else return
  e.preventDefault()
 }
 new ResizeObserver(neu).observe(canvas)
 document.fonts.ready.then(neu)
 return {
  laden(karte,spiel,auftrag){
   m=karte;s=spiel;ziel=auftrag;f=null;weg=[];pins=[]
   const punkte=[m.start,m.exit,...m.rooms,...m.auslagen,...m.ways.flatMap(e=>e.kind==='air'?[]:[e.a,e.b])]
   if(s)punkte.push(s.p)
   if(ziel)punkte.push(ziel)
   rahmen=grenzen(punkte)
   w=canvas.clientWidth;h=canvas.clientHeight
   canvas.width=0
  },
  setzen(fach,ebene,pfad){f=fach;hoehe=ebene;weg=pfad;neu()},
  neben(linien){
   neben=linien
   if(linien.length){ansicht=true;einpassen(grenzen(linien.flat()))}
   neu()
  },
  schliessen(){m=s=f=ziel=ansicht=null;neben=[];weg=[];pins=[];finger.clear()},
  route(){ansicht=true;einpassen(grenzen([...weg,f]));neu()},
  fokus,zoom
 }
}
