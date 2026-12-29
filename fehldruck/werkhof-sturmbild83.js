// Gemeinsame Instanzen für Spezialausrüstung, Schirme, Seile, Rotoren
// und Feuerstösse. Keine zusätzlichen Szenenknoten beim Truppwechsel.
const schiefer=0x35424c,grau=0x89969b,hell=0xf8eed3,schwarz=0x131c25
const rot=0xe43c24,orange=0xff9e30,gruen=0x6cffe5,gelb=0xffcd58
const farben={
 sanitaeter:hell,techniker:gelb,pionier:orange,flammen:rot,stoersender:gruen,sturmtrupp:0x629db5,
 operator:0x61adff,bastionsschild:0xff7251,sprenger:rot,luftjaeger:0xbae383,schwimmer:0x35babb,
 elektroniker:0xca77ff,kommandeur:gelb,mechaniker:orange,beobachter:0xf3423b,rueckeroberer:0xc71955,
 mgtrupp:0x919e6f,drohne:0x48a8ed,nachtsicht:0x8eff50,fallschirm:0xb7c167,abseiler:0x7392aa
}
export function sturmbild(root){
 const T=globalThis.THREE,obj=new T.Object3D(),farbe=new T.Color(),achse=new T.Vector3(0,1,0),delta=new T.Vector3()
 const stoff=new T.MeshBasicMaterial()
 function gruppe(geometrie,anzahl,name){
  const m=new T.InstancedMesh(geometrie,stoff,anzahl)
  m.name='Werkhof · '+name;m.frustumCulled=false;m.count=0
  m.setColorAt(0,farbe);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage)
  root.add(m)
  return m
 }
 const kasten=gruppe(new T.BoxGeometry(),18*44,'Spezialtrupps')
 const rund=gruppe(new T.SphereGeometry(.5,10,6),18*15,'Schirme und Einsatzmittel')
 let ir=false,dunkel=false
 function speichern(m,c){
  if(m.count>=m.instanceMatrix.count)return
  obj.updateMatrix()
  m.setMatrixAt(m.count,obj.matrix)
  m.setColorAt(m.count++,farbe.setHex(ir?dunkel?0x363636:0xcacaca:c))
 }
 function teil(m,x,y,z,w,h,d,c,ry=0,rz=0){
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,ry,rz,'YXZ');speichern(m,c)
 }
 function stange(x,y,z,u,v,w,r,c){
  delta.set(u-x,v-y,w-z)
  obj.position.set((x+u)/2,(y+v)/2,(z+w)/2)
  obj.scale.set(r,delta.length(),r)
  obj.quaternion.setFromUnitVectors(achse,delta.normalize())
  speichern(kasten,c)
 }
 function absprung(e,t,ruhig){
  const a=e.hang83
  if(a.schwimmen85){
   if(e.y<-.2&&e.y> -1.7)for(const i of [-1,1]){
    const u=ruhig?.5:.5+.5*Math.sin(t*12*i)
    teil(rund,e.x+i*.32,-.165,e.z+.32+u*.46,.21,.046,.44+.39*u,0x98c9d4,.42*i)
   }
   return
  }
  if(a.ortsfest86)return
  if(a.rampe86){
   const u=ruhig?1:Math.min(1,.03+(t-a.start)/.82),x=a.x+(9.15*a.a-a.x)*u
   for(const j of [-1,1]){
    const z=12.17+j*.47
    stange(a.x,.02,z,x,5.18*u,z,.093,gelb)
   }
   for(let i=0;i<=20;i++){
    const v=u*i/20
    teil(kasten,a.x+(x-a.x)*i/20,5.18*v,12.17,.29,.084,.98,i%4?schiefer:grau)
   }
   return
  }
  if(a.einstieg84){
   // Die Leiter fährt vor dem ersten Schritt aus. Die Sprossen sind im
   // gleichen Abstand angeordnet wie der Höhenzyklus der Figur.
   if(!a.y)return
   const u=ruhig?1:Math.max(.05,Math.min(1,(t-a.start)/.84))
   const x=a.x-a.a*.32,z=12.17
   for(const j of [-1,1]){
    const v=z+j*.32
    stange(x,.03,v,x,5.42*u,v,.054,schiefer)
    stange(x,5.42*u,v,x-a.a*.18,5.42*u,v,.062,gelb)
   }
   for(let i=0;i<16&&.21+i*.32<5.42*u;i++){
    const y=.21+i*.32
    stange(x,y,z-.32,x,y,z+.32,.047,i%4?grau:gelb)
   }
   return
  }
  if(a.fall)return
  const {x,y,z}=e
  if(a.seil){
   stange(a.x,a.oben+.15,a.z,x+.14,y+1,z,.042,schwarz)
   stange(x+.14,y+1,z,x+.26,0,z+.18,.033,grau)
   teil(kasten,x+.15,y+1.1,z,.11,.15,.16,orange)
   return
  }
  // Gewölbte Zellen und vier Leinenpaare, deren Enden den pendelnden
  // Aufhängepunkten folgen. Kurz vor der Landung sackt die Kappe ein.
  const f=Math.min(1,.18+(t-a.start)*2.5,.06+Math.max(0,y)*.58)
  const winkel=ruhig?0:Math.cos((t-a.start)*2)*.12
  const cy=y+1.78+3.2*f,cx=x+winkel*3.1
  for(let j=-4;j<=4;j++){
   const u=cx+j*.54*f,v=cy+(.42-j*j*.068+winkel*j*.5)*f
   teil(rund,u,v,z,.85*f,.71*f,2.65*f,e.typ==='luftjaeger'?j%3?schiefer:0xbae383:j%3===0?orange:j%2?0x414c38:0x7a8251,0,winkel-j*.16)
   if(!(j%2))continue
   for(const k of [-1,1])stange(x+Math.sign(j)*.18,y+1.36,z+k*.12,u,v-.14*f,z+k*.78*f,.023,hell)
  }
 }
 // Die Abzeichen folgen dem Rumpf. Werkzeuge und Zielstrahlen sind nur
 // während der jeweiligen, unterbrechbaren Aktion sichtbar.
 function verband(e,t,ruhig,c){
  const typ=e.typ,q=e.aktion85,{x,z,yaw}=e,y=e.y-(e.duck||0)
  const dx=Math.sin(yaw),dz=-Math.cos(yaw)
  const puls=ruhig?.5:.5+.5*Math.sin(13*t)
  const u=q?Math.max(0,Math.min(1,(t-q.von)/(q.bis-q.von))):0
  const v=ruhig?.5:u
  const signal=q&&puls>.5?hell:c
  function lokal(m,r,h,f,w,b,d,farbe,winkel=0){
   teil(m,x+dx*f+dz*r,y+h,z+dz*f-dx*r,w,b,d,farbe,-yaw+winkel)
  }
  if(typ==='schwimmer'){
   for(const a of [-1,1]){
    lokal(rund,.116*a,1.21,-.24,.194,.69,.19,schwarz)
    lokal(kasten,.116*a,1.37,-.246,.195,.058,.18,c)
    lokal(rund,.067*a,1.61,.167,.139,.103,.081,gruen)
   }
   lokal(rund,0,1.48,.16,.143,.15,.12,schwarz)
   return
  }
  lokal(kasten,0,1.15,-.22,.44,.54,.22,schiefer)
  lokal(kasten,0,1.27,-.34,.39,.077,.037,signal)
  if(typ==='luftjaeger'||typ==='kommandeur'||typ==='bastionsschild'){
   for(const a of [-1,1]){
    lokal(kasten,a*.29,1.38,0,.19,.27,.38,schwarz)
    lokal(kasten,a*.29,1.45,0,.205,.053,.401,signal)
    if(typ==='luftjaeger')lokal(kasten,a*.138,1.2,.175,.068,.52,.093,grau)
    if(typ==='bastionsschild'&&e.shield?.[a===1?1:0]){
     lokal(kasten,a*.295,.91,.446+.14*Math.sin(Math.PI*u),.074,1.43,.079,schiefer)
     lokal(kasten,a*.295,1.37,.45+.14*Math.sin(Math.PI*u),.089,.13,.09,signal)
    }
   }
   if(typ==='kommandeur'){
    for(let i=-1;i<=1;i++)lokal(kasten,i*.095,1.13,-.341,.059,.081,.028,c)
    if(q)lokal(kasten,-.28,1.7,.05,.09,.28,.13,signal)
   }
  }else if(typ==='beobachter'){
   for(const a of [-1,1]){
    lokal(kasten,a*.101,1.58,.185,.18,.14,.22,schwarz)
    lokal(rund,a*.101,1.58,.303,.107,.107,.058,signal)
   }
   if(q)stange(x+dx*.3,y+1.6,z+dz*.3,q.ziel.x,q.ziel.y+1.37,q.ziel.z,.012+.01*v,c)
  }else if(typ==='sprenger'){
   for(let i=-1;i<=1;i++)lokal(kasten,.121*i,1.03,-.34,.089,.241,.114,i?c:schwarz)
   if(q){
    const b=q.ziel
    teil(kasten,b.x-dx*.33,b.y+.69,b.z-dz*.33,.4,.24,.13,schwarz,-yaw)
    teil(kasten,b.x-dx*.41,b.y+.69,b.z-dz*.41,.29*v,.072,.056,signal,-yaw)
   }
  }else if(typ==='mechaniker'){
   lokal(kasten,0,1,-.34,.42,.19,.14,c)
   lokal(kasten,0,1.123,-.35,.19,.063,.06,grau)
   if(q){
    lokal(kasten,.163,1.11,.57,.094,.1,.37,signal)
    for(const a of [-1,1])lokal(rund,.166+a*.07*puls,1.08+.08*a*puls,.769,.049,.11,.046,gelb)
   }
  }else if(typ==='rueckeroberer'){
   lokal(kasten,.17,1.6,-.29,.036,.97,.036,grau)
   lokal(kasten,.02,1.962,-.29,.32,.199,.048,signal,puls*.3)
   if(q)stange(x,y+1.24,z,q.ziel.x,q.ziel.y,q.ziel.z,.021,c)
  }else{
   for(const a of [-1,1]){
    lokal(kasten,.181*a,1.53,-.29,.036,.77,.036,schwarz)
    lokal(rund,.181*a,1.92,-.29,.092,.092,.092,signal)
   }
   if(typ==='elektroniker'){
    lokal(kasten,0,1.74,-.29,.52,.14,.08,c,ruhig?0:t*(q?7:2))
   }else if(q?.drohnen)for(const a of q.drohnen){
    if(!a.hp)continue
    const f=ruhig?1:Math.min(1,u*1.7)
    const i=x+(a.x-x)*f,j=y+1.65+(a.y-y-1.65)*f,k=a.z
    teil(kasten,i,j,k,.39,.133,.31,schwarz)
    teil(rund,i,j-.098,k,.135,.137,.136,signal)
    for(const r of [-1,1])for(const m of [-1,1]){
     stange(i,j,k,i+r*.269,j+.063,k+m*.202,.047,grau)
     teil(kasten,i+r*.269,j+.08,k+m*.202,.39,.018,.064,c,ruhig?0:t*41*r*m)
    }
   }
  }
 }
 function ausruestung(e,t,ruhig){
  const typ=e.typ,q=e.salven83,farbe=farben[typ]||(e.boss83?rot:0)
  if(!farbe)return
  if(e.suche85!=null)return verband(e,t,ruhig,farbe)
  const {x,z,yaw}=e,y=e.y-(e.duck||0)
  const dx=Math.sin(yaw),dz=-Math.cos(yaw),w=x-dx*.226,l=z-dz*.226
  if(e.boss83){
   const c={Funkmeister:gruen,Panzerwart:orange,Bastionschef:rot,Korrektor:hell}[e.boss83]
   for(const a of [-1,1]){
    teil(kasten,x+dz*.35*a,y+1.45,z-dx*.35*a,.24,.13,.36,c,-yaw)
    if(e.boss83==='Funkmeister')teil(kasten,w+dz*.24*a,y+1.66,l-dx*.24*a,.036,.63,.036,schwarz,-yaw)
   }
   return
  }
  teil(kasten,w,y+1.15,l,.44,.52,.23,schiefer,-yaw)
  teil(kasten,w-dx*.12,y+1.24,l-dz*.12,.4,.092,.025,farbe,-yaw)
  if(typ==='sanitaeter'){
   teil(kasten,w-dx*.12,y+1.24,l-dz*.12,.087,.34,.032,hell,-yaw)
  }else if(typ==='techniker'||typ==='stoersender'){
   for(const a of [-1,1]){
    const i=w+dz*a*.15,k=l-dx*a*.15
    teil(kasten,i,y+1.54,k,.031,.64,.031,schwarz)
    teil(rund,i,y+1.88,k,.07,.08,.07,ruhig||Math.sin(t*7)>0?rot:farbe)
   }
  }else if(typ==='flammen'){
   for(const a of [-1,1])teil(rund,w-dx*.09+dz*a*.113,y+1.2,l-dz*.09-dx*a*.113,.23,.67,.23,rot,-yaw)
  }else if(typ==='nachtsicht'){
   for(const a of [-1,1])teil(rund,x+dx*.19+dz*a*.076,y+1.6,z+dz*.19-dx*a*.076,.12,.11,.21,farbe,-yaw)
  }else if(typ==='pionier')stange(w+dz*.22,y+.86,l-dx*.22,w-dz*.29,y+1.61,l+dx*.29,.065,orange)
  if(e.hilfe83){
   const b=e.hilfe83.ziel
   const u=ruhig?.5:Math.min(1,1-(e.hilfe83.bis-t)/1.1)
   teil(kasten,w,y+1.51,l,.44*u,.053,.26,farbe,-yaw)
   teil(rund,b.x,b.y+.51,b.z,.21,.21,.21,farbe)
  }
  if(!q)return
  const entfalt=Math.min(1,(t-q.von)/(q.ab-q.von))
  if(typ==='mgtrupp'){
   for(const a of [-1,1]){
    const d=.46*entfalt
    stange(x+dx*.82,y+1.28,z+dz*.82,x+dx*.78+dz*a*d,y+1.28*(1-entfalt),z+dz*.78-dx*a*d,.045,schwarz)
   }
  }
  if(typ==='drohne'){
   const a=q.pos,u=a.x,v=a.y-1.86*(1-entfalt)+(ruhig?0:.049*Math.sin(t*8)),w=a.z
   teil(kasten,u,v,w,.37,.13,.29,schiefer)
   teil(rund,u,v-.096,w,.16,.15,.16,rot)
   for(const i of [-1,1])for(const j of [-1,1]){
    stange(u,v,w,u+i*.35,v,w+j*.28,.05,schwarz)
    teil(kasten,u+i*.35,v+.06,w+j*.28,.47,.017,.063,grau,ruhig?0:t*36*i*j)
   }
  }
 }
 function feuer(e,t,low){
  const q=e.flamm83
  if(!q||t>=q.bis)return
  const a=q.pos,b=q.ziel,n=low?5:10
  for(let i=0;i<n;i++){
   const f=.14+.86*(i+(t-q.ab)*4.5)/n,r=.16+.56*f
   teil(rund,a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f-.2+.17*Math.sin(i+t*15),a.z+(b.z-a.z)*f,
    r*1.28,r,r*1.28,i%2?orange:gelb)
  }
 }
 return (s,auge,opt={})=>{
  kasten.count=rund.count=0
  ir=s.hof.luft?.waerme;dunkel=s.hof.schwarz
  for(const e of s.enemies){
   if(!e.hp||e.escaped||e.resigned||e.ko)continue
   if(e.hang83)absprung(e,s.t,opt.motion)
   if(e.impact&&e.impact.posture!=='stand')continue
   if(!e.hang83&&auge&&Math.hypot(e.x-auge.x,e.y-auge.y,e.z-auge.z)>(opt.low?40:74))continue
   ausruestung(e,s.t,opt.motion)
   feuer(e,s.t,opt.low)
  }
  for(const m of [kasten,rund]){
   m.visible=m.count>0
   if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
  }
 }
}
