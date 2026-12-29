// Ein gemeinsamer Puffer für Wetter, Wracks und die Druckfronten. Im
// Sparmodus sinkt nur die Dichte, nicht der Radius eines Treffers.
import {sturmbild} from './werkhof-sturmbild83.js'
import {effektbild83} from './werkhof-effekte83.js'
import {wetterlage} from './werkhof-wetter82.js'
import {wall} from './space.js'
import {wrackLimit} from './werkhof-brand82.js'
import {werkhof} from './werkhof-plan.js'

const masten=werkhof.bruch.filter(b=>b.art==='mast')
export function atmosphaere(scene,west){
 const sturm=sturmbild(west.root),wirkung=effektbild83(west.root)
 const T=globalThis.THREE,u=west.uniforms
 const farbe=new T.Color(),obj=new T.Object3D()
 const material=new T.MeshBasicMaterial({depthWrite:false,transparent:true,opacity:.86})
 const modelle=new T.InstancedMesh(new T.BoxGeometry(),material,wrackLimit*18+8*36+410)
 modelle.name='Werkhof · Wetter, Nachbrand und Druckwellen'
 modelle.frustumCulled=false
 modelle.instanceMatrix.setUsage(T.DynamicDrawUsage)
 modelle.setColorAt(0,farbe)
 modelle.instanceColor.setUsage(T.DynamicDrawUsage)
 west.root.add(modelle)
 function setzen(x,y,z,w,h,d,c,ry=0,rz=0){
  if(modelle.count>=modelle.instanceMatrix.count)return
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,ry,rz,'YXZ');obj.updateMatrix()
  modelle.setMatrixAt(modelle.count,obj.matrix)
  modelle.setColorAt(modelle.count++,farbe.setHex(c))
 }
 function rauch(b,t,low,ir){
  const {x,y,z,yaw}=b
  if(!b.geborgen&&b.art!=='trafo'&&b.art!=='lager'&&t>2.45){
   const breit=['tank','apc','bus','truck'].includes(b.art)?2.6:1.85
   const boden=y+.18-(b.wasser?t*.12:0)
   const temperatur=ir?0x454545+0x010101*Math.floor(181*Math.max(0,1-t/38)):null
   setzen(x,boden,z,breit,.36,breit*1.84,temperatur??0x272730,-yaw)
   setzen(x,boden+.19,z,breit*.91,.28,breit*.95,temperatur??0x3c3531,-yaw,.16)
   for(const a of [-1,1]){
    setzen(x+a*.5,boden+.14,z+a*.7,.12,.22,2.5,0x744731,-yaw+a*.37)
    setzen(x+a*1.36,boden-.07,z-a*.8,.57,.18,.57,0x151e26,-yaw,.17)
   }
  }
  if(t>=17||b.wasser)return
  const f=Math.min(1,(17-t)*.4),flamme=Math.min(1,Math.max(0,(9-t)*.52))
  for(let j=0;j<(low?3:7);j++){
   const v=(t*.39+j*.382)%1,r=(.38+v*.89)*f
   const ton=ir?0x555555+Math.floor(150*(1-v)*flamme)*0x010101:
    v>.56?0x706965:v>.26||!flamme?0x34353a:j%2?0xff6122:0xffbe3e
   setzen(x+v*v*2.26+Math.cos(j)*.55,y+.54+v*5.5,z+Math.sin(j)*.44,r,r*1.25,r,ton,t+j,v*5)
  }
  if(!flamme)return
  for(let j=-1;j<=1;j++){
   const l=(.89+.43*Math.sin(t*13+j*4))*flamme
   setzen(x+j*.43,y+.4+l*.53,z,.46*flamme,l,.54*flamme,ir?j===0?0xffffff:0xe8e8e8:j===0?0xffc949:0xe64516,j,j*.24)
  }
 }
 // Die Druckfront läuft zuerst schnell, der nachfolgende Staub verliert
 // früher an Höhe. Maximal 36 Segmente je Treffer, auch im Dauerfeuer.
 function druck(b,t,opt,ir){
  const schwer=b.kaliber==='schwer',dauer=schwer?.94:b.kaliber==='predator'?.82:.67
  if(t<=0||t>=dauer)return
  const v=t/dauer,r=b.radius*(1-(1-v)**2.5),n=opt.low?16:28
  const dicke=(schwer?1.38:1)*(1-v)
  const c=ir?0x9e9e9e:!opt.flash&&v<.22?0xffd699:0xd8c7ab
  for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n
   setzen(b.x+r*Math.sin(a),b.y+.12+.47*v,b.z+r*Math.cos(a),r*5.86/n,.19*dicke,.81*dicke,c,a)
  }
  if(opt.low||v<.13)return
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4+b.ab,d=r*(j%2?.79:.85)
   setzen(b.x+d*Math.sin(a),b.y+.16+.31*v,b.z+d*Math.cos(a),d*.47,.25*dicke,.52*dicke,
    ir?0x737373:0x938777,a)
  }
 }
 const teilchen=Array.from({length:400},(_,i)=>({
  x:((i*.7548777)%1-.5)*36,z:((i*.5698403)%1-.5)*36,y:(i*.89797)%1*15}))
 return (s,auge,opt)=>{
  sturm(s,auge,opt);wirkung(s,auge,opt)
  const h=s.hof,t=h.zeit,l=wetterlage(h)
  const blitz=opt.flash||l.donner<0?0:Math.max(0,1-l.donner*3.6)*.55
  const n=l.nacht
  // Die nächtliche Notbeleuchtung des Kerns bleibt am eigenen Netz.
  u.hofLicht.value.set(n,l.schnee?-1:l.regen,l.dunst,blitz)
  for(const [i,b] of masten.entries())u.hofMasten.value.setComponent(i,l.ausfall||s.damage[b.damageId]?.level?0:1)
  const tag=l.himmel==='Klar'?0xe7d5ba:l.schnee?0xe3eff4:l.regen?0x81949f:0xb4c2c9
  scene.background.setHex(tag).lerp(farbe.setHex(0x192942),n).lerp(farbe.setHex(0xfff9e5),blitz)
  farbe.copy(scene.background).convertLinearToSRGB()
  u.hofHimmel.value.set(farbe.r,farbe.g,farbe.b,1)
  modelle.count=0
  for(const b of h.wracks||[])rauch(b,t-b.ab,opt.low,h.luft?.waerme)
  if(!opt.motion)for(const b of h.wellenbild||[])druck(b,t-b.ab,opt,h.luft?.waerme)
  if(!h.luft&&(l.regen||l.schnee)&&!wall(s,auge,{x:0,y:1,z:0},26).body){
   const menge=(opt.low?90:opt.motion?135:400)*(l.schnee?.75:l.regen)
   for(let j=0;j<menge;j++){
    const p=teilchen[j],v=(p.y+t*(l.schnee?1.55:18)+auge.y+15)%15
    const y=auge.y+6-v
    if(y<0)continue
    // Kacheln um die Kamera verschieben, Tropfen in der Welt belassen.
    const x=p.x+36*Math.round((auge.x-p.x)/36)+(l.schnee?Math.sin(t+j):v*.17)
    const z=p.z+36*Math.round((auge.z-p.z)/36)
    if(l.schnee)setzen(x,y,z,.045,.046,.045,0xf5ffff)
    else setzen(x,y,z,.012,opt.motion?.14:.42,.012,0xaccbd6,0,.17)
   }
  }
  modelle.visible=modelle.count>0
  if(modelle.visible)modelle.instanceMatrix.needsUpdate=modelle.instanceColor.needsUpdate=true
 }
}
