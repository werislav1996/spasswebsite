// Flugkörper in lokalen Metern. Der Bug zeigt nach −Z. Alle Teile eines
// starren Abschnitts werden von pressKit zusammen instanziert.
import {clamp,angle,dist,face,len} from './space.js'
import {flugkurs88} from './werkhof-luftbahn.js'
import {flugliste88,heli88,oberkante88,ruf88} from './werkhof-flug88.js'

const R=Math.PI/2,seite=[-1,1]
const glas=0x305164,visier=0x142732,schwarz=0x171f21,stahl=0x77858d,kante=0x9fafad,
 rot=0xfc5746,mint=0x50f6c4,gelb=0xffcd60,weiss=0xe2e3d2,lack=0x43514a
function knoten(k,parent,name,x=0,y=0,z=0){
 const q=k.begin()
 k.end();if(parent)parent.add(q)
 q.name=name;q.position.set(x,y,z)
 return q
}
function teil(k,parent,name,x=0,y=0,z=0){
 const q=k.begin()
 parent.add(q);q.name=name;q.position.set(x,y,z)
 return q
}
function navigator(k,b,x,y,z){
 const {box,ell}=k
 box(x,y,z,.46,.52,.34,b,6)
 box(x,y+.1,z-.2,.38,.32,.1,schwarz,6)
 ell(x,y+.44,z,.31,.37,.32,0xb58462)
 ell(x,y+.51,z,.37,.3,.37,b)
 box(x,y+.443,z-.144,.265,.107,.088,visier,6)
 for(const d of seite){
  ell(x+d*.164,y+.456,z,.084,.17,.15,schwarz)
  box(x+d*.257,y+.04,z-.1,.113,.325,.134,b,6,.53)
  box(x+d*.244,y-.075,z-.304,.105,.125,.293,b,6,.23)
 }
}
function rotor(k,parent,x,y,z,r,n=4,heck=false){
 const fluegel=teil(k,parent,heck?'Heckrotor':'Rotor',x,y,z)
 const {box,cyl}=k
 cyl(0,0,0,.12*r,.06*r,.12*r,stahl,6)
 for(let j=0;j<n;j++){
  const a=j*4*R/n
  const b=(d,breite,laenge,farbe,stil=6)=>box(r*d*Math.sin(a),0,r*d*Math.cos(a),r*breite,.011*r,r*laenge,farbe,stil,0,a,.07)
  b(.12,.034,.24,kante);b(.561,.061,.823,schwarz);b(.956,.064,.062,gelb,12)
  if(!heck)b(.65,.096,.64,schwarz,13)
 }
 k.end()
 return fluegel
}
export function helikopter(k,o,id){
 const klein=id==='littlebird',hawk=id==='blackhawk',kampf=id==='apache'
 const farbe=hawk?0x354440:klein?0x3f4c51:0x5f684e
 const breite=klein?1.53:hawk?2.1:1.45,t=klein?4.44:hawk?8.6:7.2
 const laenge=klein?2.9:hawk?6.45:5.61
 const {box,ell,cyl,wire}=k
 teil(k,o,'Kabine')
 ell(0,0,0,breite*1.12,breite*1.13,laenge,farbe,6)
 box(0,-.19,.16,breite*.94,breite*.74,laenge*.63,farbe,6)
 box(0,-breite*.43,-.22,breite*.85,.23,laenge*.62,schwarz,6)
 const a=kampf?.77:1
 ell(0,.169,-laenge*.32,breite*a,breite*.87,laenge*.44,glas,6)
 if(kampf){
  box(0,.63,-1.17,.92,.74,2.49,glas,6,.18)
  for(const z of [-2.5,-1.23,-.13])box(0,1.17+.19*z,z,.99,.096,.094,lack,6)
  ell(0,-.2,-3.05,1.12,.76,.82,farbe)
  ell(0,-.22,-3.41,.61,.52,.44,schwarz)
  box(0,-.22,-3.62,.28,.2,.075,0x5caab2,12)
 }else{
  box(0,.25,-laenge*.48,.1,breite*.77,.14,lack,6,.36)
  box(0,.78,-laenge*.35,breite*.83,.11,.15,farbe,6)
 }
 const tiefe=klein?1.06:hawk?1.73:1.83
 for(const d of seite){
  const x=d*breite*.49
  if(!kampf){
   box(x,.06,-laenge*.27,.1,breite*.91,.09,farbe,6,.32)
   const n=hawk?2:1
   for(let j=0;j<n;j++){
    const z=(j-.36)*.89
    box(x*1.033,.12,z,.095,breite*.65,.86,schwarz,6)
    box(x*1.1,.28,z,.085,.53,.79,visier,6)
   }
   box(x*1.13,-.41,.09,.43,.11,1.88,farbe,6)
   navigator(k,0x756b4e,x*.96,-.16,-.095)
   if(hawk){
    box(x*1.09,.02,-.078,.49,.25,.3,schwarz,6)
    cyl(x*1.62,-.043,-.094,.116,.921,.116,schwarz,6,0,0,R)
    box(x*1.47,-.096,-.094,.114,.15,.246,kante,6)
    box(x*1.2,-.022,.92,.09,1.54,1.08,farbe,6)
    box(x*1.25,.19,.92,.049,.56,.87,glas,6)
   }
  }else{
   for(const z of [-2.27,-1.1,-.22])box(.483*d,.64,z,.084,.97,.084,farbe,6,.29)
   box(d*.8,-.24,-1.56,.291,.29,1.86,lack,6)
  }
  if(!klein){
   cyl(d*.71,.754,.69,.82,2.93,.82,farbe,6,R)
   for(const z of [-.81,2.15])cyl(d*.71,.754,z,.61,.126,.61,schwarz,6,R)
   wire(x,-.44,-1.22,d*1.39,-tiefe+.28,-1.42,.166,stahl)
   cyl(d*1.41,-tiefe+.32,-1.42,.64,.31,.64,schwarz,6,0,0,R)
   cyl(d*1.41,-tiefe+.32,-1.42,.35,.34,.35,stahl,6,0,0,R)
  }else{
   for(const z of [-.76,.76])wire(x*.69,-.51,z,d*.92,-.99,z,.084,stahl)
   cyl(d*.92,-.99,0,.14,2.62,.14,schwarz,6,R)
   wire(d*.92,-.99,-1.31,d*.92,-.85,-1.64,.127,schwarz)
  }
  if(!hawk){
   const u=klein?1.48:2.54
   box(d*u*.51,-.36,.21,u,.128,klein?.56:1.04,farbe,6)
   cyl(d*(u-.38),-.69,.14,.51,1.53,.51,schwarz,6,R)
   for(let j=0;j<6;j++)cyl(d*(u-.38)+.143*Math.sin(j*Math.PI/3),-.69+.143*Math.cos(j*Math.PI/3),-.64,.096,.05,.096,stahl,6,R)
   if(kampf)for(const k2 of [-.14,.14])cyl(d*1.27+k2,-.77,.12,.209,1.97,.209,kante,6,R)
  }
  ell(x*1.17,.045,.22,.11,.111,.111,d<0?rot:mint,12)
 }
 wire(0,.13,laenge*.26,0,.79,t,.47,farbe,'beam',6)
 wire(0,.061,laenge*.27,0,.61,t,.31,lack)
 wire(0,.55,t-.17,0,klein?1.74:2.42,t+.21,.42,farbe,'beam',6)
 box(0,.86,t-.52,klein?1.9:3.4,.114,.74,farbe,6)
 for(const d of seite)box(d*(klein?.88:1.6),.89,t-.52,.141,.144,.76,gelb,6)
 if(!klein){
  wire(0,.54,t-1.94,0,-1.04,t-.93,.13,stahl)
  cyl(0,-1.07,t-.91,.41,.21,.41,schwarz,6,0,0,R)
 }
 const y=klein?1.29:1.82
 cyl(0,y-.5,.18,.29,1.17,.29,stahl,6)
 if(kampf){
  cyl(0,2.01,.18,.19,.85,.19,schwarz,6)
  ell(0,2.46,.18,1.27,.61,1.27,farbe,6)
 }
 k.end()
 const haupt=rotor(k,o,0,y,.18,klein?4.15:hawk?7.48:7.2,klein?5:4)
 const heck=rotor(k,o,-.22,klein?1.44:1.71,t+.12,klein?.68:1.22,4,true)
 const achse=knoten(k,o,'Höhenlager',0,-.98,-1.24)
 if(kampf){
  teil(k,achse,'M230')
  box(0,0,0,.43,.35,.76,schwarz,6)
  cyl(0,0,-.91,.14,1.62,.14,stahl,6,R);cyl(0,0,-1.67,.185,.31,.185,schwarz,6,R)
  k.end()
 }
 return (t,v,a,kurs,stoss)=>{
  haupt.rotation.y=v;heck.rotation.set(0,v*3.3,R,'ZYX')
  if(kampf){
   achse.rotation.set(Math.atan2(a.y-a.optik.y,dist(a.optik,a)),-clamp(angle(face(a.optik,a)-kurs),-1.72,1.72),0,'YXZ')
   achse.position.z=-1.24+.22*stoss
  }
 }
}
export function flugzeug(k,o,id){
 const ac=id==='ac',jet=id==='a10',reaper=id==='reaper'
 const {box,cyl,ell,wire}=k
 const lang=ac?29:jet?16:reaper?10.8:8.2
 const w=ac?3.75:jet?1.63:reaper?.96:.74
 const spannweite=ac?39.8:jet?17.4:reaper?20:14.8
 const c=ac?0x64707a:jet?0x687b78:reaper?0xaeb6b6:0xc3cbc6
 teil(k,o,'Rumpf und Leitwerk')
 cyl(0,0,-lang*.044,w,lang*.61,w,c,6,R)
 ell(0,0,-lang*.33,w*1.025,w,lang*.34,c,6)
 ell(0,.14*w,lang*.29,w*.966,w*.84,lang*.39,c,6,.16)
 if(jet||ac){
  ell(0,w*.43,-lang*.33,w*.82,w*.67,lang*.18,glas,6)
  for(const z of [-.36,-.313])box(0,w*.684,z*lang,w*.814,.064*w,.078*w,c,6)
  box(0,w*.6,-lang*.39,.083*w,w*.34,w*.09,c,6)
 }else{
  ell(0,w*.29,-lang*.339,w*1.17,w*.79,w*3.09,c,6)
  ell(0,-w*.52,-lang*.311,w*.671,w*.71,w*.71,schwarz)
  ell(0,-w*.52,-lang*.351,w*.31,w*.31,w*.31,glas)
 }
 const hoehe=ac?1.09:jet?-.47:.23
 for(const d of seite){
  const u=d*spannweite
  for(let i=0;i<5;i++){
   const z=-lang*.073+i*(jet?.078:ac?.209:.125),strecke=lang*(ac?.187:jet?.198:.134)*(1-i*.093)
   box(u*(.05+i*.1),hoehe,z,spannweite*.102,w*(ac?.134:.15),strecke,c,6)
   box(u*(.05+i*.1),hoehe,z+strecke*.46,spannweite*.1,w*.17,strecke*.104,stahl,6)
  }
  ell(u*.498,hoehe,0,.24,.16,.31,d<0?rot:mint,12)
  box(d*lang*.108,w*.36,lang*.395,lang*.216,w*.098,lang*.122,c,6)
  if(!ac){
   const a=jet?0:d*(reaper?.82:-.78)
   box(d*(jet?lang*.196:w*.86),w*(jet?1.02:reaper?.81:-.41),lang*.406,w*.124,w*(jet?1.65:2.11),lang*.119,c,6,.24,0,a)
   for(let j=1;j<=(jet?4:2);j++){
    const x=u*(.061+.075*j),z=-lang*.046+j*.081
    box(x,hoehe-.22,z,.116,.38,.67,stahl,6)
    cyl(x,hoehe-.48,z,.28,1.68,.28,lack,6,R)
    ell(x,hoehe-.48,z-.81,.28,.28,.42,weiss)
    box(x,hoehe-.48,z+.65,.54,.061,.22,kante,6)
   }
  }else{
   for(let j=0;j<8;j++)cyl(d*1.86,.31,-7+j*1.82,.46,.12,.46,visier,6,0,0,R)
   for(const u of [5.45,11.4]){
    cyl(u*d,.86,-1.92,1.76,5.97,1.77,c,6,R)
    cyl(u*d,.86,-4.9,1.09,.64,1.09,schwarz,6,R)
    ell(u*d,.86,-5.32,.81,.81,.97,kante,6)
   }
  }
  if(jet){
   cyl(d*1.31,.75,3.62,1.74,4.27,1.74,c,6,R)
   for(const z of [1.46,5.81]){
    cyl(d*1.31,.75,z,1.64,.21,1.64,kante,6,R)
    cyl(d*1.31,.75,z,1.38,.25,1.38,schwarz,6,R)
    cyl(d*1.31,.75,z,.43,.29,.43,stahl,6,R)
   }
  }
 }
 if(ac){
  box(0,3.72,12.18,.54,8.73,4.03,c,6,.38)
  box(0,7.76,13.72,.56,.49,4.17,gelb,6,.21)
  for(const d of seite)box(d*1.6,-.72,1.5,1.3,1.64,11.94,stahl,6)
 }else if(jet){
  cyl(-.22,-.36,-7.81,.31,1.52,.31,schwarz,6,R)
  for(const d of seite)wire(d*.43,.35,-6.78,d*.19,.11,-7.79,.104,gelb)
 }
 k.end()
 const props=[],waffen={}
 if(ac){
  for(const d of seite)for(const u of [5.45,11.4])props.push(rotor(k,o,d*u,.86,-5.38,2.25,4))
  for(const [id,z,r,l] of [['minigun',-6.1,.33,3.2],['spreng',3.31,.44,3.7],['schwer',6.47,.65,4.88]]){
   const q=teil(k,o,id,-1.72,-.24,z)
   cyl(0,0,-l*.5,r,l,r,schwarz,6,R)
   cyl(0,0,-l*.77,r*1.31,l*.25,r*1.31,stahl,6,R)
   box(0,0,-.47,.95,.92,1.63,stahl,6)
   k.end();waffen[id]=q
  }
 }else if(!jet)props.push(rotor(k,o,0,0,lang*.486,1.2,3))
 return (t,v,a,kurs,stoss)=>{
  for(const p of props)p.rotation.set(R,v*2,0,'XYZ')
  if(ac)for(const [id,q] of Object.entries(waffen)){
   q.rotation.set(Math.atan2(a.y-a.optik.y,dist(a.optik,a)),-angle(face(a.optik,a)-kurs),0,'YXZ')
   q.position.x=-1.72+(a.waffe===id?stoss*.67:0)
  }
 }
}
function flieger(k,id,raum){
 const o=knoten(k,null,(raum?'Fernflug':'Werkhof')+' · '+ruf88(id)),heli=heli88(id)
 const drehen=heli?helikopter(k,o,id):flugzeug(k,o,id)
 const schatten=k.begin(),faktor=id==='ac'?3.63:id==='littlebird'?.63:heli?1.07:1.26
 schatten.name='Schatten · '+ruf88(id)
 k.shade(0,0,0,3.8*faktor,12*faktor)
 k.shade(0,0,0,13*faktor,(heli?8:2.75)*faktor)
 k.end();k.finish()
 // Ein eigener Dunstbereich lässt auch vom Dach aus noch die Silhouette
 // des hoch fliegenden Gunships erkennen. Die Bodenobjekte bleiben gleich.
 const material=new Map()
 o.traverse(b=>{
  if(!b.material)return
  const m=b.material
  if(!material.has(m)){
   const neu=new globalThis.THREE.ShaderMaterial({vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,
    depthWrite:m.depthWrite,transparent:m.transparent,side:m.side,forceSinglePass:m.forceSinglePass})
   neu.uniforms={...m.uniforms,luftsicht:{value:id==='ac'?.22:.54}}
   material.set(m,neu)
  }
  b.material=material.get(m)
 })
 function zeigen(s,a,opt,effekte){
  const h=s.hof,t=h.zeit,p=a?.optik
  if(raum&&p&&!raum.imBild(p)){o.visible=schatten.visible=false;return}
  o.visible=!!p&&(a!==h.luft||!!a.aussen88||!!a.flug&&(!raum||len(a.flug.pos,p)>9))
  if(!p){schatten.visible=false;return}
  // Aus dem hohen Orbit fällt der Schatten seitlich in die Stadt.
  // Bei Bodenkontakt liegen Fahrwerk und Schatten wieder übereinander.
  const sonne=Math.PI*(.5+t/480),hoehe=Math.max(0,(raum?raum.hoehe(p):p.y)-42)
  const fuss={x:p.x+Math.sin(sonne)*hoehe*.64,z:p.z+Math.cos(sonne)*hoehe*.64}
  schatten.visible=raum?raum.imBild(fuss):Math.abs(fuss.x)<157&&Math.abs(fuss.z)<127
  const kurs=flugkurs88(a,t),gelandet=h.landeanflug88===id&&a.landung88!=null
  const seit=gelandet?t-a.landung88:0
  const rotor=(t-seit+Math.min(5,seit)-.1*Math.min(5,seit)**2)*(id==='littlebird'?33:18.1)
  const sonst=opt.motion?0:1,schub=heli?a.tempo*.006:0
  const stoss=clamp(1-(t-(a.abfeuern88??-1))*6),lage=-(a.bank||0)*(heli?.24:.4)+
   (id==='ac'?.35:0)+(a.zelle88<60?.038*Math.sin(t*4.1):0)
  o.position.copy(p)
  o.rotation.set((heli&&!gelandet?.046*Math.sin(t*1.8)-schub:0)*sonst,-kurs,lage*sonst,'YXZ')
  if(o.visible)drehen(t,rotor,a,kurs,stoss)
  if(schatten.visible){
   if(!(a.bodenAb88>t)||!a.schatten88||dist(a.schatten88,fuss)>1.7){
    a.schatten88={...fuss,y:raum?raum.boden(fuss.x,fuss.z):oberkante88(s,fuss.x,fuss.z)};a.bodenAb88=t+.23
   }
   const y=a.schatten88.y
   schatten.position.set(fuss.x,y+.025,fuss.z)
   schatten.rotation.y=-kurs
   if(heli&&p.y-y<21&&!opt.motion&&seit<5)effekte.wind(p,y,seit,opt.low)
  }
  if(o.visible&&a.zelle88<60&&!opt.motion)effekte.rauch(p,kurs)
  if(o.visible&&t-a.repariert88<1.5&&!opt.flash)effekte.schweissen(p,t-a.repariert88)
  if(!raum&&a.last&&t-a.last.ab<1.25)effekte.winde(a.last,p,(t-a.last.ab)/1.25)
 }
 return zeigen
}

// Ein begrenzter Puffer je Geometrie deckt alle sieben Fahrzeuge ab.
// Windenlast, Raketen und Bomben verwenden die echten Weltkoordinaten.
export function flugmodell88(k,root){
 const T=globalThis.THREE,obj=new T.Object3D(),ton=new T.Color(),oben=new T.Vector3(0,1,0),dir=new T.Vector3()
 const pool=new Map()
 function feld(geo,n,name,weich=false){
  const mat=new T.MeshBasicMaterial({transparent:weich,depthWrite:!weich,opacity:weich?.36:1})
  const q=new T.InstancedMesh(geo,mat,n)
  q.frustumCulled=false;q.count=0;q.name='Werkhof · '+name
  q.setColorAt(0,ton)
  q.instanceMatrix.setUsage(T.DynamicDrawUsage);q.instanceColor.setUsage(T.DynamicDrawUsage)
  root.add(q)
  return q
 }
 const staub=feld(new T.IcosahedronGeometry(.5,0),140,'Rotorwind und Abgas',true)
 const lasten=feld(new T.BoxGeometry(),155,'Bergesystem und Luftfracht')
 const rakete=feld(new T.CylinderGeometry(.25,.5,1,8),32,'Bordladungen')
 let zeit=0
 function setzen(q,x,y,z,w,h,d,c,a=0,v){
  if(q.count>=q.instanceMatrix.count)return
  obj.position.set(x,y,z);obj.scale.set(w,h,d)
  if(v)obj.quaternion.setFromUnitVectors(oben,dir.copy(v).normalize())
  else obj.rotation.set(0,a,0)
  obj.updateMatrix()
  q.setMatrixAt(q.count,obj.matrix);q.setColorAt(q.count++,ton.setHex(c))
 }
 const partikel={
  wind(p,y,seit,low){
   const last=clamp(1-(p.y-y)/22)*(1-seit*.2)
   for(let j=0;j<(low?8:23);j++){
    const f=(j*.436+zeit*1.14)%1,u=j*2.39+f*.74,d=(1+6*f)*last,b=last*(1-f)*2.13
    const x=p.x+Math.sin(u)*d,z=p.z+Math.cos(u)*d
    setzen(staub,x,y+.2+f*.7,z,b,b*.58,b,0xc6b498,u)
    if(j%3===0)fracht(x,y+.13+Math.sin(f*3)*last,z,.28,.08,.18,j%2?0xd6d2c1:0x746449,u+7*f)
   }
  },
  rauch(p,kurs){
   for(let j=0;j<10;j++){
    const f=(j*.183+zeit*.61)%1,r=1+f*.8
    setzen(staub,p.x-Math.sin(kurs)*f*9,p.y+1+f*3,p.z+Math.cos(kurs)*f*9,r,r,r,0x384145,j)
   }
  },
  schweissen(p,t){
   for(let j=0;j<14;j++){
    const f=(t*3+j*.17)%1
    fracht(p.x+2*Math.sin(j),p.y+1-1.8*f,p.z+2*Math.cos(j),.036,.15,.036,j%2?weiss:gelb)
   }
  },
  druck(b,t,opt){
   const nah=b.waffe==='minigun',gross=b.waffe==='schwer'
   const f=t/(nah?.34:gross?1.44:.86)
   if(f>=1)return
   const n=opt.low?3:nah?6:gross?12:9
   for(let j=0;j<n;j++){
    const u=b.richtung+(nah?.65*Math.sin(j*2.6):j*2*Math.PI/n)+b.nr*.014
    const weg=(nah?3:gross?17:7)*(j%2?.72:1)*f
    const hoch=4*f*(1-f)*(nah?.74:gross?7:3)*(1-j%3*.23)
    const x=b.x+Math.cos(u)*weg,z=b.z+Math.sin(u)*weg
    const r=(nah?.13:gross?.45:.28)*(1-f)
    fracht(x,b.y+hoch,z,r,.68*r,r*2.15,j%2?0x5a4b42:0x997854,f*9+j)
    if(gross&&!opt.low&&j%2===1){
     const w=2.6*(1-f)
     setzen(staub,x,b.y+hoch*.72,z,w,1.9*w,w,0xb19d82,u)
    }
   }
  },
  winde(b,p,t){
   const f=b.art==='bergung'?t:1-t
   const q={x:b.x+(p.x-b.x)*f,y:b.y+.5+(p.y-b.y-.5)*f,z:b.z+(p.z-b.z)*f}
   if(b.art==='trupp')return
   const r=len(q,p)
   if(r>.01)fracht((p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,.046,r,.046,schwarz,0,{x:p.x-q.x,y:p.y-q.y,z:p.z-q.z})
   if(b.art==='fracht'){
    fracht(q.x,q.y,q.z,1.42,.94,1.19,lack)
    for(const d of seite)fracht(q.x+d*.39,q.y,q.z,.13,1,1.23,gelb)
   }else{
    fracht(q.x,q.y,q.z,.8,.09,2.12,gelb)
    fracht(q.x,q.y+.21,q.z,.56,.35,1.35,lack)
    fracht(q.x,q.y+.26,q.z-.79,.31,.31,.33,0xb58664)
    fracht(q.x,q.y+.4,q.z,.45,.04,.43,weiss)
    for(const d of [true,false])fracht(q.x,q.y+.43,q.z,d?.31:.11,.04,d?.11:.31,rot)
   }
  }
 }
 const fracht=(...args)=>setzen(lasten,...args)
 return (s,opt)=>{
  const h=s.hof
  zeit=h.zeit
  for(const q of [lasten,staub,rakete])q.count=0
  for(const id of flugliste88){
   const a=h.systeme[id]
   if(a&&!pool.has(id))pool.set(id,flieger(k,id,s.luftraum))
   pool.get(id)?.(s,a,opt,partikel)
  }
  if(!opt.motion)for(const b of h.bordstaub88||[])partikel.druck(b,zeit-b.ab,opt)
  for(const q of h.ladungen){
   if(q.id!=='rocket'||h.luft?.flug===q&&!h.luft.aussen88)continue
   const {x,y,z}=q.pos,d=q.bombe88?2.15:1.7,r=q.bombe88?.44:.29
   setzen(rakete,x,y,z,r,d,r,q.bombe88?lack:weiss,0,q.v)
   if(!q.bombe88&&!opt.flash)fracht(x-q.v.x,y-q.v.y,z-q.v.z,.18,.59,.18,gelb,0,q.v)
  }
  for(const q of [lasten,staub,rakete]){
   q.visible=!!q.count
   if(q.visible){q.instanceMatrix.needsUpdate=true;q.instanceColor.needsUpdate=true}
  }
 }
}
