const ramp=(x,a,b)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
const hub=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d))
export function pose142(a,g,v){
 const {neu:f,id,body}=a,{waffe:w,t,rp:p,test,age}=v
 switch(id){
 case 'steinwaechter':{
  const r=w.aufbau142
  const zeit=r?ramp(t-r.start,0,.75):1
  const auf=v.view.ablage||v.view.menu||v.view.install?0:r?r.weg?1-zeit:zeit:+!!g.stand142
  const winkel=Math.max(ramp(auf,.05,.61),.37*test)
  for(const {q,fuss,s} of f.stuetzen){
   q.rotation.set((-1.45+.29*Math.abs(s))*winkel,s*.71*winkel,0)
   fuss.scale.z=1+3*winkel
  }
  a.slide.position.z=66*hub(age,0,.019,.027,.079)+19*test
  const runter=ramp(auf,.16,.81)
  const funk=ramp(auf,.64,1)
  f.funk.visible=funk>0
  f.funk.position.set(0,766*funk,0)
  body.position.y-=766*runter
  body.position.z-=179*hub(auf,0,.55,.78,1)
  v.umstieg142=funk
  v.klappen142=hub(auf,.04,.21,.57,.73)
  break
 }
 case 'gletscher':{
  const strahl=1-ramp(age,.018,.15)
  const druck=v.reload?1-hub(p,.06,.22,.69,.92):1
  f.zeiger.rotation.z=1.96-3.92*g.mag/v.cap*druck+.21*strahl-.16*test
  f.duese.rotation.z=1.21*test+strahl*.37
  f.duese.position.z=-459+8*strahl
  f.hebel.rotation.x=-1.17*hub(p,.09,.19,.73,.84)-.23*test
  body.rotation.z-=.25*test*v.view.amount
  break
 }
 case 'metalstorm':{
  const aktiv=(v.cap-g.mag+3)%4
  for(const [j,{p,licht}] of f.lauefe.entries()){
   const da=j===aktiv
   licht.visible=da&&age<.082
   p.position.z=-598+(da?15*hub(age,0,.012,.028,.092):0)
   if(da){a.flash.position.x=p.position.x;a.flash.position.y=p.position.y}
  }
  for(const [j,k] of f.salve.entries())k.visible=j<(g.salven142||3)
  a.slide.position.z=39*Math.max(hub(p,.1,.19,.69,.82),test*.49)
  break
 }
 case 'alpenblick':{
  const vis=w.laser142==null?0:ramp(t-w.laser142,0,g.zubehoer==='ziel'?.65:1)
  for(const [i,k] of f.ziele.entries())k.visible=i<g.mag
  for(const ring of f.ringe)ring.rotation.z=1.27*test+1.4*vis+.47*v.aim+(g.zoom||0)*.35
  f.pegel.visible=vis>0
  f.pegel.scale.x=Math.max(.001,vis)
  f.wippe.rotation.x=-.27*Math.max(vis,test)
  break
 }
 }
}
export function hand142(a,g,v,folgen,off,track){
 if(a.id==='alpenblick'&&!v.reload){
  track(off.g,a.body,-115,-57,-57,-.14,.15,.13)
  if(v.fassen)folgen(a.neu.ringe[0],-17,-19,6,v.fassen,.25)
  return true
 }
 if(a.id==='steinwaechter'&&v.klappen142)folgen(a.neu.teller,-41,-27,0,v.klappen142)
 if(a.id==='gletscher'&&v.reload){
  const hebel=Math.max(hub(v.rp,.02,.1,.16,.21),hub(v.rp,.74,.79,.87,.96))
  if(hebel){folgen(a.neu.hebel,-18,-17,-15,hebel);return true}
 }
 return false
}
