import {bruchSpur} from './world-damage.js'
import {klappKoerper,kippt,auswurf,kleinteil,kleinkoerper} from './einrichtung.js'
import {black,charcoal,slate,steel,paper,white,red,ox,petrol} from './world-ink.js'

// Für die beweglichen Möbel gibt es nur eine Pose. Die Projektion ihrer
// Aussenkanten wird in space.js auch für Kollision und Schussabfragen benutzt.
export function einrichtungBild(k,b,moving){
 const {x,y,z,w,h,d,kind,damageId:id}=b
 if(!kippt(b)&&kind!=='fuellung'&&!auswurf(b)&&!kleinteil(b))return false
 const {box,cyl,wire,begin,end,shade,sign}=k,wide=w>d
 const lo=y-h*.5,hi=y+h*.5,span=Math.max(w,d),depth=Math.min(w,d)
 const across=(u,v,r,l,t,q,c,m=0)=>box(x+(wide?u:r),v,z+(wide?r:u),wide?l:q,t,wide?q:l,c,m)
 if(kind==='kipptisch'||kind==='fuellung')bruchSpur(k,b,moving)
 const model=begin(x,y,z)
 model.name='einrichtung-'+id
 if(kind==='can'){
  cyl(x,y,z,w,h-.016,d,red,6)
  for(const a of [-1,1])cyl(x,y+a*(h/2-.008),z,w,.016,d,steel,6)
  cyl(x,y+.011,z,w+.002,.051,d+.002,paper)
  box(x,hi+.003,z,.03,.005,.043,black)
  box(x,hi+.007,z-.019,.019,.006,.033,steel)
 }else if(kind==='flask'){
  cyl(x,y-.046,z,w,h-.092,d,0x284534,6)
  cyl(x,y-.046,z,w+.002,.098,d+.002,paper)
  cyl(x,y-.065,z,w+.003,.019,d+.003,red)
  cyl(x,hi-.097,z,w*.78,.043,d*.78,0x244732,6)
  cyl(x,hi-.056,z,w*.45,.097,d*.45,0x1d3f32,6)
  cyl(x,hi-.009,z,w*.55,.018,d*.55,ox,6)
 }else if(kind==='chair'){
  box(x,lo+.457,z,w,.074,d,0x976036,17)
  box(x,lo+.493,z,w-.038,.037,d-.036,ox)
  for(const a of [-1,1]){
   const X=x+a*(w/2-.049)
   box(X,lo+.217,z-d/2+.043,.063,.434,.066,0x6c4028,17)
   box(X,lo+h/2,z+d/2-.046,.069,h,.068,0x764026,17)
   box(X,lo+.219,z,.064,.049,d-.085,charcoal,6)
  }
  for(const k of [0,1])box(x,hi-.088-k*.162,z+d/2-.046,w-.06,.12,.056,0xaa7349,17)
 }else if(kind==='kipptisch'){
  box(x,hi-.073,z,w,.14,d,0xa67648,17)
  box(x,hi-.163,z,w-.04,.062,d-.04,black)
  for(const a of [-1,1]){
   across(a*(span*.5-.15),y-.07,0,.12,h-.14,depth-.19,charcoal,6)
   across(0,hi-.305,a*(depth*.5-.11),span-.36,.25,.067,slate)
  }
  across(-span*.23,hi+.007,0,.32,.012,.27,paper)
  across(-span*.23,hi+.016,0,.21,.011,.058,red)
 }else if(kind==='kippakte'){
  box(x,y,z,w-.07,h,d-.07,slate,6)
  for(let j=0;j<4;j++)for(const a of [-1,1]){
   const H=lo+(j+.5)*h/4
   across(0,H,a*(depth*.5-.034),span-.12,h/4-.047,.044,charcoal,6)
   across(0,H+.044,a*(depth*.5-.005),.36,.08,.041,steel)
   across(0,H-.094,a*(depth*.5+.009),.21,.084,.025,j===1?red:paper)
  }
 }else if(kind==='fuellung'){
  box(x,y,z,w,h,d,0x986138,17)
  for(const a of [-1,1]){
   across(0,y,a*depth*.52,span-.21,h-.28,.025,0xc79a66,17)
   across(0,y+.33,a*depth*.63,span-.18,.12,.022,black)
   across(span*.35,lo+1.14,a*(depth*.5+.035),.21,.047,.082,steel)
   across(span*.37,lo+1.04,a*(depth*.5+.01),.082,.24,.031,charcoal)
  }
 }else if(kind==='loescher'){
  const r=Math.min(w,d)
  cyl(x,y-.048,z,r,h-.13,r,red);cyl(x,y-.04,z,r+.012,h*.29,r+.012,paper)
  cyl(x,hi-.13,z,r*.56,.113,r*.56,steel)
  box(x,hi-.034,z,r,.063,r*.35,black)
  wire(x+.05,hi-.11,z,x+r*.52,hi-.23,z,.052,black)
  wire(x+r*.52,hi-.23,z,x+r*.52,y-.11,z,.052,black)
 }else if(kind==='brause'){
  cyl(x,y,z,w*.28,h,w*.28,steel)
  cyl(x,lo+.069,z,w,.083,w,charcoal)
  cyl(x,lo+.018,z,w*.59,.05,w*.59,red,12)
  wire(x,hi,z,x,hi+.75,z,.062,steel)
 }else{
  box(x,y,z,w,h,d,charcoal,6)
  for(const a of [-1,1]){
   across(0,y+.04,a*depth*.5,span*.91,h*.56,.045,kind==='farbwalze'?ox:paper)
   across(0,y,a*(depth*.5+.035),span*.62,.061,.032,black)
  }
 }
 end()
 if(kleinteil(b)){
  moving.push(s=>{
   const v=kleinkoerper(s,b)
   model.visible=!!v
   if(!v)return
   model.position.set(v.x,v.y,v.z)
   model.rotation.set(v.tilt||0,v.spin||0,0)
  })
 }else if(auswurf(b)){
  moving.push(s=>model.visible=!s.damage?.[id])
  // Die ersten Bogen und Farbtropfen bleiben auch auf der niedrigen Stufe sichtbar.
  const stream=begin(x,y,z),paperJet=kind==='papierschacht',wet=kind==='brause'||kind==='farbwalze'
  for(let j=0;j<12;j++){
   const a=j*2.4,r=.3+j*.085
   box(x+Math.cos(a)*r,y-.26-(j%4)*.33,z+Math.sin(a)*r,paperJet?.25:.037,paperJet?.024:.37,paperJet?.36:.037,
    paperJet?paper:kind==='farbwalze'?ox:wet?petrol:white,0,a,.27*j,.52)
  }
  end()
  moving.push(s=>{
   const hit=s.damage?.[id],age=s.t-(hit?.at??-10)
   stream.visible=!!hit&&age>=0&&age<(wet?3.3:1.86)
   if(!stream.visible)return
   stream.rotation.y=age*1.35
   stream.position.y=y+(kind==='brause'?-.8:.56)+Math.sin(age*6)*.27
   stream.scale.setScalar(.38+Math.min(1,age*3))
  })
 }else{
  const shadow=begin(x,lo+.009,z)
  shade(x,lo,z,w+.28,d+.28);end()
  moving.push(s=>{
   const v=klappKoerper(s,b)
   shadow.visible=model.visible=!!v
   if(!v)return
   model.position.set(v.x,v.y,v.z)
   if(kind==='fuellung')model.rotation.y=v.angle||0
   else if(wide)model.rotation.x=v.angle||0
   else model.rotation.z=v.angle||0
   shadow.position.set(v.x,lo+.009,v.z)
   shadow.scale.set((v.w+.28)/(w+.28),1,(v.d+.28)/(d+.28))
  })
 }
 return true
}
