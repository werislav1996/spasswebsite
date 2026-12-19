import {workshop} from './layout.js'
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'

const T=globalThis.THREE,P=Math.PI,R=P/2,wood=0x8f6242,honey=0xdca45a,blue=0x14608b,sky=0x73cff0
const cut=t=>Math.max(0,Math.min(1,t))
const age=(s,b)=>s.damage?.[b.damageId]?s.t-s.damage[b.damageId].at:-1
const yaw=b=>b.w>=b.d?0:b.x>90?-R:R
// Der Schaden liegt im gespeicherten Zustand. Auch das Zurückspulen eines
// Kontaktstreifens darf keine neue Animation auf der laufenden Uhr starten.
export function fittings(k,moving,label){
 const {box,cyl,halo,begin,end,wire,flat,ell}=k
 function mount(b,dy=0){
  const g=begin(b.x,b.y+dy,b.z)
  g.rotation.order='YXZ';g.rotation.y=yaw(b)
  return g
 }
 function cabinet(b){
  const {x,y,z,w,d,h}=b,a=yaw(b),L=Math.max(w,d),floor=y-h*.5
  const frame=mount(b)
  box(x,y,z-.352,L,h,.066,wood,17)
  for(const i of [-1,1])box(x+i*(L*.5-.039),y,z,.078,h,.78,wood,17)
  for(const j of [-1,0,1])box(x,y+j*(h*.5-.04),z,L,.077,.78,honey,17)
  for(let i=0;i<8;i++){
   const xx=x-L*.439+i*L*.119
   box(xx,y+.28,z+.105,L*.096,.407,.41,[blue,light,ox,slate][i%4])
   box(xx,y+.308,z+.319,L*.076,.14,.035,paper)
   box(xx,y+.186,z+.322,.042,.031,.039,black)
  }
  end()
  const drawer=mount(b)
  box(x,y-.278,z+.298,L-.15,.464,.16,wood,17)
  box(x,y-.242,z+.404,.32,.065,.076,black)
  for(let i=0;i<5;i++)box(x+.024*i,y-.064,z+.04,L-.53,.014,.52,i%2?paper:light,14,0,.034*i)
  end()
  const debris=mount(b)
  for(let i=0;i<6;i++){
   const u=(i-2.5)*L*.133
   box(x+u,floor+.023+i*.013,z+(i%2)*.22,.225,.046,.64,i%2?wood:honey,17,0,.39*Math.cos(i*3))
  }
  for(let i=0;i<4;i++)box(x-L*.24+.271*i,floor+.109,z+.14*Math.cos(i),.205,.068,.41,[blue,light,ox,slate][i],0,0,.64*Math.sin(i))
  end()
  moving.push(s=>{
   const t=age(s,b),r=cut(t/.55),q=cut(t/.86)
   frame.visible=t<.54;frame.scale.y=1-.96*r*r;frame.rotation.z=.059*Math.sin(r*P)
   frame.position.y=y-h*.48*r*r
   drawer.visible=t<0||q<1
   const f=.64*q
   drawer.position.set(x+Math.sin(a)*f,y+.21*Math.sin(q*P)-.29*q*q,z+Math.cos(a)*f)
   drawer.rotation.x=-.67*q;drawer.rotation.z=.25*q
   drawer.scale.setScalar(1-cut((q-.8)*5))
   debris.visible=t>.37
  })
 }
 function basket(b){
  const {x,y,z}=b,dir=x>90?-1:1
  const bin=begin(x,y,z)
  cyl(x,y,z,.544,.713,.544,charcoal)
  for(let j=0;j<3;j++)cyl(x,y+(j-1)*.316,z,.569,.072,.569,j===1?ox:steel)
  for(let j=0;j<8;j++){
   const a=j*P*.25
   box(x+.264*Math.sin(a),y,z+.264*Math.cos(a),.027,.61,.032,black)
  }
  cyl(x,y+.354,z,.482,.013,.482,black)
  for(let j=0;j<3;j++)ell(x+.11*Math.sin(j*2.08),y+.384,z+.12*Math.cos(j),.242,.135,.219,j===0?light:paper)
  end()
  // Der Korb kippt über seinen unteren Rand und rollt auf einer
  // Vierteldrehung aus. Die leichten Papiere fliegen separat in fx.js.
  moving.push(s=>{
   const t=age(s,b),u=cut(t/.87),arc=(1-u)**2
   bin.position.set(x+dir*.824*(1-arc),y+.35*Math.sin(P*u)-.096*u,z+.18*u)
   bin.rotation.set(.17*u,u*.27,-dir*(R*cut(u*1.42)-.21*Math.sin(P*cut((u-.69)/.31))))
   bin.scale.y=1-.31*u
  })
 }
 function line(b){
  const {x,y,z}=b,water=b.kind==='waterLine',tint=water?blue:ox,a=yaw(b)
  mount(b)
  for(const side of [-1,1]){
   cyl(x,y+side*.617,z-.097,.151,.989,.151,tint)
   cyl(x,y+side*.278,z-.097,.242,.068,.242,steel)
   box(x,y+side*.79,z-.16,.279,.092,.193,black)
  }
  cyl(x,y,z-.097,.271,.482,.271,steel)
  cyl(x,y,z+.076,.214,.25,.214,charcoal,0,R)
  label(water?'WASSER':'DAMPF',x,y+.524,z+.082,.819,.218,0,white,tint)
  end()
  const valve=mount(b)
  halo(x,y,z+.224,.526,.526,.124,tint)
  cyl(x,y,z+.228,.136,.138,.136,steel,0,R)
  for(let j=0;j<4;j++)box(x,y,z+.234,.046,.482,.043,tint,0,0,0,j*P/4)
  end()
  const wet=begin(x+Math.sin(a)*1.09,.015,z+Math.cos(a)*1.09)
  if(water){
   ell(wet.position.x,.016,wet.position.z,2.33,.019,2.51,0x21435b)
   for(let i=0;i<9;i++)box(wet.position.x-.24+Math.sin(i*3)*.34,.026,wet.position.z+(i-4)*.193,
    .22+.51*(1+Math.sin(7*i))*.5,.008,.035,i%3?sky:white,12)
  }
  end()
  moving.push(s=>{
   const t=age(s,b)
   valve.visible=t<0
   wet.visible=water&&t>.2
   if(wet.visible){const r=cut((t-.2)/3);wet.scale.set(r,1,r)}
  })
 }
 function fuse(b){
  const {x,y,z}=b,north=b.damageId==='stromNord'
  box(x,y,z-.112,.782,1.021,.242,black)
  box(x,y,z+.016,.715,.923,.049,slate,6)
  box(x,y+.09,z+.049,.59,.426,.067,black)
  for(let i=0;i<3;i++){
   box(x-.163+.162*i,y+.1,z+.089,.104,.241,.073,light)
   box(x-.163+.162*i,y+.1,z+.138,.071,.074,.032,red)
  }
  label(north?'F1  /  ROTATION':'F2  /  VERSAND',x,y+.68,z+.084,1.45,.223,0,black,0xffb225)
  for(const side of [-1,1])wire(x+.209*side,y+.45,z-.064,x+.209*side,8.46,z-.064,.042,black)
  const lid=begin(x-.364,y,z+.19)
  box(x,y,z+.176,.723,.952,.072,honey,6)
  box(x+.27,y,z+.222,.068,.214,.069,black)
  box(x,y+.021,z+.226,.331,.336,.03,black)
  for(let i=0;i<2;i++)box(x+.059*(i-.5),y+.083-.104*i,z+.245,.05,.169,.01,honey,12,0,0,.51)
  box(x,y+.043,z+.244,.139,.041,.012,honey)
  end()
  const redLight=begin(),strip=0xff4622
  for(const v of (north?[[10,14,0],[24,21,0],[42,12,0],[55,18,5]]:[[42,42,0],[51,54,0],[65,57,0],[89,54,0],[75,38,5]])){
   const [px,pz,py]=v
   box(px,7.866,pz,1.16,.172,.422,black)
   box(px,7.752,pz,1.041,.102,.315,strip,12)
   flat(px,py+.031,pz,6.8,6.3,red,13)
   for(let j=-2;j<=2;j++)box(px+j*.638,py+.041,pz,.384,.024,.087,strip,12)
  }
  end()
  moving.push(s=>{
   const t=age(s,b)
   redLight.visible=t>=.127
   const q=cut(t/.48)
   lid.rotation.y=-1.36*q-.14*Math.sin(5*P*q)*(1-q)
   lid.rotation.z=-.21*q
  })
 }
 for(const b of workshop){
  if(b.kind==='sideboard')cabinet(b)
  if(b.kind==='bin')basket(b)
  if(b.kind==='waterLine'||b.kind==='steamLine')line(b)
  if(b.kind==='breaker')fuse(b)
 }
 // Ein Zeichenaufruf für alle Wasserstrahlen und Lichtbögen. Dampfwolken
 // teilen sich die räumliche Sichtprüfung und Darstellung des Löschnebels.
 const group=begin();end()
 const pts=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),144)
 pts.frustumCulled=false
 group.add(pts);group.name='Druckleitungen und Sicherungen'
 const dot=new T.Object3D(),tint=new T.Color()
 moving.push((s,dt,phase,options={})=>{
  let n=0
  for(const b of workshop){
   if(!['waterLine','breaker','steamLine'].includes(b.kind))continue
   const t=age(s,b),electric=b.kind==='breaker',steam=b.kind==='steamLine'
   const life=electric?.91:steam?7:12
   if(t<0||t>=life||electric&&options.flash)continue
   const scale=cut((life-t)*2.3),a=yaw(b)
   const count=electric?17:steam?8:36
   for(let i=0;i<count;i++){
    const k=i*.671,j=(k+(options.motion?.1:t)*(electric?1.85:1.62))%1
    if(electric&&j>.77||j>t*2+.076)continue
    const vx=Math.sin(k*7.687),vy=Math.cos(i*1.642)
    const r=electric?.026:steam?.052:.031
    const flight=.21+j*(electric?.677:1.47+.318*vy)*scale,offset=vx*j*(electric?.71:.312)
    const rise=(electric?1.838*vy:steam?1.34:.685+.211*vy)*j
    const y=Math.max(.059,b.y+rise-j*j*(steam?.21:2.192))
    dot.position.set(b.x+Math.sin(a)*flight+Math.cos(a)*offset,y,b.z+Math.cos(a)*flight)
    dot.rotation.set(1.5-Math.atan2(3.19*j-.411,1.78),a,.261*vx,'YXZ')
    dot.scale.set(r,r+(electric?.211:steam?.068:.146)*scale,r)
    dot.updateMatrix();pts.setMatrixAt(n,dot.matrix)
    pts.setColorAt(n++,tint.setHex(electric?i%3?0xffb832:white:steam?light:i%4?sky:white))
   }
  }
  pts.visible=!!n;pts.count=n
  if(n){pts.instanceMatrix.needsUpdate=true;pts.instanceColor.needsUpdate=true}
 })
}
