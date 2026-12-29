import {aggregat} from './werkhof-plan.js'
import {schaden86} from './werkhof-technik86.js'
import {kranBild} from './werkhof-kran83.js'
import {aussenZiel} from './werkhof-aussen83.js'

// Der Boden trägt eine flache, auf die Einschlagfläche begrenzte Brandspur.
// Frei explodierende Geschosse hinterlassen nur ihren Staub in der Luft.
export function spur83(h,q,treffer){
 const {body,at}=treffer
 if((q.waffe==='minigun'||q.schnell87)&&q.nr%4)return
 const liste=h.einschlaege83??=[]
 const boden=!!body?.floor&&(Math.abs(at.y)<.04||Math.abs(at.y-body.high)<.05)
 const r=q.predator?2.25:q.waffe==='schwer'?3.25:q.schnell87&&q.id==='gl'?.59:q.waffe==='spreng'?1.42:.38
 const dauer=!boden?(r>2?12:r>1?9:6):q.predator?75:q.waffe==='schwer'?96:q.waffe==='spreng'?60:25
 // Ein kurzer Feuerstoss darf die grossen Krater nicht sofort ersetzen.
 // Verbrauchte Spuren zuerst, danach den ältesten kleinen Treffer freigeben.
 if(liste.length>=36){
  let i=liste.findIndex(b=>b.ab+b.dauer<=h.zeit)
  if(i<0)i=liste.findIndex(b=>!b.boden||b.r<1)
  if(i<0&&(!boden||r<1))return
  liste.splice(Math.max(0,i),1)
 }
 liste.push({...at,boden,r,dauer,ab:h.zeit})
}
export function flugspur83(h,q){
 if(!q.predator&&!q.art87||h.zeit<(q.rauchAb||0))return
 q.rauchAb=h.zeit+.058
 const spuren=h.schweif83??=[]
 if(spuren.length>=65)spuren.shift()
 spuren.push({...q.pos,ab:h.zeit})
}

export function effektbild83(root){
 const T=globalThis.THREE,obj=new T.Object3D(),farbe=new T.Color()
 function feld(geo,limit,name,weich=false){
  const mat=new T.MeshBasicMaterial({transparent:weich,opacity:weich?.58:1,depthWrite:!weich})
  const m=new T.InstancedMesh(geo,mat,limit)
  m.frustumCulled=false;m.name='Werkhof · '+name;m.count=0
  m.setColorAt(0,farbe);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage)
  root.add(m)
  return m
 }
 const scheiben=feld(new T.CylinderGeometry(.5,.5,1,13),128,'Brandspuren')
 const staub=feld(new T.IcosahedronGeometry(.5),320,'Asche und Flugspur',true)
 const ding=feld(new T.BoxGeometry(),220,'Bergung und Splitter')
 const box=(...args)=>bau(ding,...args)
 const rand=feld(new T.TorusGeometry(.86,.14,5,15).rotateX(Math.PI/2),36,'Kraterränder')
 const alles=[scheiben,staub,ding,rand]
 function bau(m,x,y,z,w,h,d,c,a=0,r=0){
  if(m.count>=m.instanceMatrix.count||w<.001)return
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,a,r,'YXZ');obj.updateMatrix()
  m.setMatrixAt(m.count,obj.matrix);m.setColorAt(m.count++,farbe.setHex(c))
 }
 function kiste(h,t){
  const q=aussenZiel(h)||h.bergungBild83
  if(!q||q.ab!=null&&t-q.ab>1.2)return
  const {x,y,z}=q,fort=q.ab!=null?1:h.bergung83?Math.min(1,(t-h.bergung83.start)/1.6):0
  const gruen=0x75f8d0,gelb=0xffc243,schwarz=0x172830
  const f=q.ab!=null?1-(t-q.ab)/1.2:1
  const box=(dx,dy,dz,w,h,d,c,rz=0)=>bau(ding,x+dx*f,y+dy*f,z+dz*f,w*f,h*f,d*f,c,0,rz)
  if(q.typ==='rettung'){
   // Mechaniker in Warnweste. Er stützt sich beim Aufstehen am Knie ab.
   for(const a of [-1,1]){
    box(.15*a,.19+fort*.14,.15-.14*fort,.19,.4+fort*.29,.23,0x374655,(1-fort)*.26)
    box(.31*a,.67+fort*.27,.035,.12,.43,.19,gelb,(.32+fort*.24)*a)
   }
   box(0,.68+fort*.28,0,.5,.61,.31,0xec6a27)
   box(0,.66+fort*.28,0,.52,.09,.34,0xffefb6)
   box(0,1.13+fort*.28,.04,.33,.33,.33,0xad765a)
   box(0,1.26+fort*.28,.04,.41,.14,.46,gelb)
  }else{
   box(0,.38,0,1.38,.68,.85,schwarz)
   box(0,.77+fort*.33,0,1.44,.14,.9,0x536c63)
   for(const a of [-1,1])box(a*.49,.4,0,.09,.78,.89,gelb)
   for(const a of [-1,1]){
    box(0,.45,a*.44,.32,.082,.04,gruen)
    box(0,.45,a*.44,.082,.32,.04,gruen)
   }
  }
  box(0,1.82+.05*Math.sin(t*3),0,.34,.34,.34,fort?gruen:gelb,.78)
  if(fort)box(0,1.51,0,fort*1.44,.09,.14,gruen)
 }
 // Der Rauch nutzt denselben begrenzten Puffer wie die Einschläge.
 // Reparaturen halten die Partikel nur bis zum Ende des Schweissbogens.
 function hausbrand(h,t,ir,opt){
  const stufe=schaden86(h),u=t-(h.geflickt86??-4)
  const reparatur=u>=0&&u<1.8
  if(stufe<2&&!reparatur)return
  const zeit=opt.motion?0:t
  for(let i=0;i<(stufe>=5?4:stufe>=3?3:2);i++){
   const kern=i===3,x=kern?aggregat.x:i===2?5.22:i?8.21:-8.21
   const z=kern?aggregat.z:i===2?.58:i?10.9:3.4
   const y=kern?aggregat.y:1.89+i*4
   if(stufe>=2)for(let j=0;j<(opt.low?3:6);j++){
    const v=(zeit*.38+j*.431+i*.09)%1,r=(.43+v*1.3)*(1-v*v)
    const brennt=stufe>=3&&v<.31
    const c=ir?brennt?0xffffff:0x737373:brennt?0xffa532:j%2?0x39373d:0x626062
    bau(staub,x+v*v*2.94+Math.cos(j+i)*.36,y+v*4.9,z+Math.sin(j*2)*.36,r,r*(brennt?2.46:1.21),r,c,j+v)
   }
   if(!opt.flash&&!opt.motion&&(reparatur||stufe>=3)&&!opt.low){
    const dy=reparatur?.73*u:0
    for(let j=0;j<5;j++){
     const k=(t*2.8+.2*j)%1,a=j*1.93+t*.7
     box(x+Math.sin(a)*k,y+dy+k*(1.24-k*3.8),z+Math.cos(a)*k,.026,.14,.023,
      ir?0xffffff:reparatur?0x83faff:0xffb438,a,k*3)
    }
   }
  }
  if(reparatur)for(const a of [-1,1]){
   const x=aggregat.x+a*1.19
   box(x,aggregat.y-.85+u,aggregat.z,.09,.045,1.85,ir?0xffffff:0x80ffe6)
  }
 }
 return (s,auge,opt)=>{
  const h=s.hof,t=h.zeit,ir=h.luft?.waerme
  for(const m of alles)m.count=0
  kiste(h,t)
  kranBild(h,box)
  for(const b of h.blech83||[]){
   const x=(b.right+b.left)*.5,z=(b.back+b.front)*.5
   box(x,.28,z,2.22,.56,2.92,0x25232a)
   const hitze=Math.max(0,1-(t-(b.ab??-40))/38)
   box(x,.68,z,1.96,.38,2.01,ir?0x343434+Math.floor(hitze*202)*0x010101:0x373539,.08,.08)
   for(const a of [-1,1]){
    box(x+a*.96,.42,z,.24,.42,2.52,0x714832,a*.19)
    box(x+.42,.51,z+a*1.31,1.59,.24,.24,0x5d5757)
   }
  }
  hausbrand(h,t,ir,opt)
  for(const p of h.schweif83||[]){
   const u=(t-p.ab)/1.5,w=.32+u*.64
   if(u<0||u>=1||opt.low&&u>.55)continue
   bau(staub,p.x+u*u,p.y+.5*u,p.z,w,w,w,ir?0xc1c1c1:0xe0d8c6,u,.72)
  }
  // Frische Einschläge haben Vorrang im gemeinsamen Staubpuffer.
  const spuren=h.einschlaege83||[]
  for(let i=spuren.length-1;i>=0;i--){
   const b=spuren[i],{x,y,z,r,dauer}=b,u=t-b.ab
   if(u<0||u>=dauer)continue
   if(b.boden){
    const a=Math.min(1,(dauer-u)/4)*r,glut=Math.max(0,1-u/(r>2?15:9))
    bau(scheiben,x,y+.015,z,2.38*a,.023,1.95*a,ir?0x545454:0x58483d,b.ab)
    bau(scheiben,x,y+.032,z,1.84*a,.025,1.65*a,ir?0x202020+0x010101*Math.floor(211*glut):0x282324,b.ab)
    if(r>1){
     const farbe=ir?0x505050+0x010101*Math.floor(153*glut):u<.85?0xba5527:0x433b34
     bau(rand,x,y+.035,z,a,.48*a,.9*a,farbe,b.ab)
     if(!opt.low&&u<1.65)for(let j=0;j<8;j++){
      const theta=b.ab+j*2.4,radius=a*(1+u*.41),l=.08*(1-u/1.65)
      const v=opt.motion?0:Math.max(0,u*(2+j%4-5*u))
      box(x+Math.sin(theta)*radius,y+.16+v,z+Math.cos(theta)*radius,l,l*2,l,ir?0xffffff:0xffb650,theta,theta+u*4)
     }
    }
    if(glut)bau(scheiben,x,y+.049,z,1.28*a*glut,.019,1.01*a*glut,ir?0xfafafa:0xb54725,b.ab)
   }
   const leben=r>2?11:r>1?8:.64
   if(u>=leben)continue
   const f=1-u/leben
   if(r<1){
    // Jede vierte 25-mm-Salve trägt eine kleine, kurzlebige Staubfahne.
    if(!opt.low)bau(staub,x+.23*u,y+.09+.88*u,z,f*.59,f*.94,f*.6,ir?0xb7b7b7:0x957963,b.ab)
    continue
   }
   if(!opt.flash&&u<.48){
    const k=u/.48,w=r*(.74+3.1*Math.sqrt(k))*(1-k*k)
    bau(staub,x,y+w*.31,z,w*1.61,w,w*1.35,ir?0xffffff:u<.14?0xffefaa:0xee7022,b.ab,k)
   }
   if(b.boden&&!opt.motion&&u<1.36){
    // Flacher Auswurf am Boden hinter der schnelleren Druckfront.
    const n=opt.low?5:12,k=u/1.36
    for(let j=0;j<n;j++){
     const a=j*2*Math.PI/n+b.ab,d=r*(.62+2.48*Math.sqrt(k)),w=r*(.49+k*1.13)*(1-k*k)
     bau(staub,x+Math.sin(a)*d,y+.11+w*.18,z+Math.cos(a)*d,w*1.75,w*.57,w,
      ir?0x939393:j%3?0xa9977e:0x716252,a,k*.3)
    }
   }
   for(let j=0;j<(opt.low?4:11);j++){
    const a=j*2.4+b.ab,dx=Math.sin(a),dz=Math.cos(a)
    const dist=r*(.36+Math.sqrt(u)*.77),v=(1+u*.42)*f*r
    bau(staub,x+dx*dist+u*.6,y+.48+u*(.6+j%3*.47),z+dz*dist,
     v,v*1.18,v,ir?0x585858+Math.floor(Math.max(0,1-u/4)*139)*0x010101:!opt.flash&&u<.19?0xffce6f:j%2?0x927965:0x454445,a,opt.motion?0:u)
    const dy=u*(3+j%5-5*u)
    if(dy>0&&!opt.motion)bau(ding,x+r*dx*u*1.95,y+.1+dy,z+r*dz*u*1.95,.17,.31,.15,0x443932,a+u*7,u*9)
   }
  }
  for(const m of alles){
   m.visible=m.count>0
   if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
  }
 }
}
