// Ein Modell für Zeichnung und Strahlprobe. Die Laufhülle um den Tisch
// bleibt unverändert. Schiefe Dächer schneiden wir im lokalen Koordinatensystem.
const holz=0x99603c,eiche=0xc79761,stahl=0x515457,licht=0xc0beb5,stoff=0xf8f3df,rot=0x812124,gruen=0x275a4a
export function marktstaende(m){
 m.standteile=[]
 for(const b of m.props)if(b.type==='kiosk'){
  const a=b.angle,c=Math.cos(a),s=Math.sin(a),h=b.y-b.h/2,w=Math.abs(c)>.5?b.w:b.d,d=Math.abs(c)>.5?b.d:b.w,f=d/2
  const liste=b.bauteile=[]
  const pos=(u,v,t)=>[b.x+u*c+t*s,h+v,b.z+t*c-u*s]
  function teil(name,mat,u,v,t,W,H,D,farbe,art=0,rx=0,form='box'){
   const [x,y,z]=pos(u,v,t),co=Math.cos(rx),si=Math.sin(rx),tiefe=Math.abs(si)*H+Math.abs(co)*D
   const q={kind:'standteil',stand:b.room,name,mat,nurStrahl:true,x,y,z,w:Math.abs(c)*W+Math.abs(s)*tiefe,
    d:Math.abs(c)*tiefe+Math.abs(s)*W,h:Math.abs(co)*H+Math.abs(si)*D,form,masse:[x,y,z,W,H,D,farbe,art,rx,a]}
   if(mat==='wood'||mat==='paper')q.penetrable=true
   if(mat==='paper'&&form==='box')q.blache=true
   if(rx||form==='ell'||form==='rolle'){
    const lokal=(U,V,T)=>{
     const l=U*s+T*c
     return [U*c-T*s,V*co+l*si,l*co-V*si]
    }
    q.strahl=(p,v,limit)=>{
     const O=lokal(p.x-x,p.y-y,p.z-z),V=lokal(v.x,v.y,v.z),mass=[W/2,H/2,D/2]
     let lo=0,hi=limit,A=0,B=0,C=-1
     for(let i=0;i<3;i++){
      const o=O[i]/mass[i],r=V[i]/mass[i]
      if(form==='ell'||form==='rolle'&&i>0){A+=r*r;B+=o*r;C+=o*o;continue}
      if(Math.abs(r)<1e-9){if(Math.abs(o)>1)return Infinity;continue}
      const l=(-1-o)/r,u=(1-o)/r
      lo=Math.max(lo,Math.min(l,u));hi=Math.min(hi,Math.max(l,u))
      if(lo>hi)return Infinity
     }
     if(form==='ell'||form==='rolle'){
      if(A<1e-12)return C<=0?lo:Infinity
      const D=B*B-A*C
      if(D<0)return Infinity
      const wurzel=Math.sqrt(D)
      lo=Math.max(lo,(-B-wurzel)/A)
      if(lo>Math.min(hi,(-B+wurzel)/A))return Infinity
     }
     return lo
    }
   }
   liste.push(q);m.standteile.push(q)
  }
  // Der Obststand vor dem Café bleibt nachts ohne Rückwand offen.
  const obst=m.n===1&&b.room==='Marktplatz'&&b.x>95&&b.x<100&&b.z>150
  const markt=m.n===1&&b.room==='Marktplatz'&&!obst,halb=markt&&b.x<75&&b.z>140,zu=m.n===1&&b.room==='Arkaden'
  b.standart=halb?'halboffen':markt?'geschlossen':zu?'abgedeckt':'offen'
  teil('Theke','wood',0,.41,0,w,.82,d,holz,19)
  teil('Brett','wood',0,.82,0,w,.085,d,eiche)
  for(const i of [-1,1])for(const j of [-1,1])teil('Pfosten','metal',i*(w/2-.071),1.54,j*(f-.066),.08,1.46,.08,stahl)
  if(markt){
   const ton=b.x>95?gruen:rot
   teil('Rückwand','wood',0,1.56,-f+.05,w-.14,1.43,.079,0x5c5142,19)
   teil('Dach','paper',0,2.316,0,w,.15,d,ton,0,.105)
   if(halb){
    for(const i of [-1,1])teil('Kiste','wood',i*.51,1.035,0,.932,.342,.61,holz,19)
    for(let i=0;i<3;i++)teil('Kiste','wood',-.48,1.212+i*.11,0,1,.104,.672,eiche,19)
    teil('Rolle','paper',0,2.11,f-.046,w-.14,.26,.26,stoff,0,0,'rolle')
   }else{
    teil('Laden','wood',0,1.518,f-.042,w-.157,1.386,.071,ton)
    for(const i of [-1,1])teil('Leiste','wood',i*.786,1.525,f+.003,.041,1.37,.023,holz,19)
    teil('Kante','metal',0,.931,f+.008,w-.157,.057,.036,licht)
   }
  }else{
   if(zu){
    for(const i of [-1,1]){
     teil('Kiste','wood',i*w*.235,.946,-.067,w*.43,.235,d*.68,0x9e6944,19)
     teil('Kiste','wood',i*w*.235,1.02,-.067,w*.44,.058,d*.69,0xd69c45)
     teil('Seitenplane','paper',i*(w*.5-.045),1.4285,0,.051,1.23,d-.069,0x265852)
    }
    teil('Abdeckung','paper',0,2.04,0,w-.022,.072,d-.024,0x265852,0,.078)
    teil('Plane','paper',0,1.436,f-.044,w-.046,1.23,.069,0x265852,6)
    for(let i=0;i<3;i++)teil('Rückwand','wood',0,1.165+.252*i,-f+.052,w-.11,.225,.09,holz,19)
   }else for(let i=0;i<5;i++)for(let j=0;j<3;j++)
    teil('Obst','paper',(i-2)*.36,.967,(j-1)*.231,.302,.222,.224,i%2?0xaeca50:0xed7d43,0,0,'ell')
   for(let i=0;i<9;i++){
    const ton=i%2?rot:stoff
    teil('Dach','paper',(i-4)*w/9,2.31,0,w/9,.132,d,ton,0,.145)
    teil('Saum','paper',(i-4)*w/9,2.136,f,w/9,.247,.026,ton)
   }
  }
 }
}
export function standBild(k,b,m,S,W){
 for(const {form,masse} of b.bauteile){
  if(form==='rolle'){
   const [x,y,z,l,h,d,c,,rx,a]=masse
   k.cyl(x,y,z,h,l,d,c,0,rx,a,Math.PI/2)
  }else k[form](...masse)
 }
 const d=Math.min(b.w,b.d),w=Math.max(b.w,b.d),f=d/2
 if(b.standart==='halboffen')W(-.9,1.99,f,.68,1.27,f,.025,stoff)
 if(b.standart==='abgedeckt')for(const i of [-1,1])W(i*(w/2-.123),2.055,f-.042,i*(w/2-.274),.74,f+.041,.026,0xf9f1d9)
 if(['offen','abgedeckt'].includes(b.standart))S(m.n===12?'BERNER MÄRIT':'FRISCH VOM HOF',0,.517,f+.015,1.81,.31,0xfffdf3,gruen)
}
export function standPruefung(root,m,T){
 if(!m.standteile.length)return
 const farben={metal:0xee4499,paper:0xffe944,wood:0x33e9ec}
 const formen={box:new T.BoxGeometry(),ell:new T.SphereGeometry(.5,8,5),rolle:new T.CylinderGeometry(.5,.5,1,12).rotateZ(Math.PI/2)}
 const material=Object.fromEntries(Object.entries(farben).map(([k,color])=>[k,new T.MeshBasicMaterial({color,wireframe:true,depthTest:false})]))
 for(const {form,masse,mat} of m.standteile){
  const [x,y,z,w,h,d,,,rx,a]=masse
  const o=new T.Mesh(formen[form]||formen.box,material[mat])
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,a,0,'YXZ')
  o.renderOrder=100;root.add(o)
 }
}
