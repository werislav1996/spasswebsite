import {editions} from './extras.js'
import {pending} from './assignments.js'
import {gateLift} from './layout.js'
import {clamp} from './space.js'
import {stairwork} from './world.js'
import {pressKit,black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
const T=globalThis.THREE,P=Math.PI,R=P/2,gold=0xf2ad43,blue=0x23577b,sea=0x25464e

export function buildEdition(scene,id){
 const root=new T.Group(),m=editions[id],k=pressKit(root),moving=[]
 const {box,sign,wire,cyl,flat,ell,halo,shade,quad,begin,end}=k
 const tower=id==='tower',port=id==='port',depot=id==='depot'
 const accent=tower?red:port?gold:blue
 const {width:w,depth:d}=m
 scene.add(root)
 function city(){
  // Die Stadt reicht unter die Sky-Lobby. Die Fassaden liegen ausserhalb der Spielfläche.
  const base=tower?-64:-2
  box(w/2,base-.36,d/2,240,.5,238,port?sea:slate,4)
  for(const side of [-1,1])for(let i=-2;i<10;i++){
   const x=i*13-12,z=side<0?-18: d+18
   for(const along of [true,false]){
    const cx=along?x:(side<0?-26:w+26),cz=along?z:x
    const h=(tower?34:5)+k.random()*(tower?58:29)
    box(cx,base+h/2,cz,11,h,11,charcoal,17)
    box(cx,base+h,cz,11.55,.45,11.55,black)
    box(cx,base+h+1,cz,4,2,4,slate,6)
    if(i%3===0)wire(cx,base+h+1,cz,cx,base+h+7,cz,.14,black)
    for(let j=2;j<h&&j<38;j+=3.8)for(const u of [-3,0,3]){
     const lit=k.random()>.71
     box(cx+(along?u:-side*5.54),base+h-j,cz+(along?-side*5.54:u),along?2:.1,1.5,along?.1:2,lit?0xe4b678:black,12)
    }
   }
  }
 }
 function panel(b,y,h,c,mode=0,delta=.04){
  const {x,z,w,d}=b
  box(x,y,z,w+(w<d?delta:0),h,d+(w>=d?delta:0),c,mode)
 }
 function structure(b){
  const {x,y,z,w,h,d,kind,key}=b,lo=y-h/2,hi=y+h/2,wide=w>d,L=Math.max(w,d)
  const edge=(at,height,span,depth,c,offset=0,mode=0)=>box(x+(wide?0:offset),at,z+(wide?offset:0),wide?span:depth,height,wide?depth:span,c,mode)
  if(!['water','roof','glass','shutter','cabin'].includes(kind))shade(x,lo,z,w+1,d+1)
  switch(kind){
  case 'glass':
   box(x,y,z,w,h,d,0x7db1bb,8)
   for(let u=-L/2;u<=L/2;u+=3)box(x+(wide?u:0),y,z+(wide?0:u),.36,h,.36,black)
   for(let j=lo;j<hi-.1;j+=5)for(const n of [.18,1.12,4.59])edge(j+n,n===1.12?.085:.38,L,.39,slate)
   break
  case 'rim':case 'wall':case 'pier':case 'emblem':
   box(x,y,z,w,h,d,kind==='emblem'?charcoal:kind==='pier'?slate:kind==='rim'?steel:depot?0x947771:light,depot?2:17)
   panel(b,lo+.18,.36,charcoal)
   panel(b,hi-.1,.2,black)
   if(h>2)panel(b,lo+1.13,.18,accent)
   if(kind==='pier')panel(b,lo+1.62,.48,white,11)
   if(depot&&kind==='wall'&&h>8){
    edge(7,3,L,.49,0xb8d2da,12)
    for(let u=-L/2;u<L/2;u+=2)box(x+(wide?u:0),7,z+(wide?0:u),.54,3,.54,black)
   }
   break
  case 'desk':
   box(x,y,z,w-.24,h,d-.2,slate,17);box(x,hi-.05,z,w,.1,d,paper)
   for(const u of [-1,1]){
    const a=x+u*w*.29
    box(a,hi+.07,z,.68,.13,.4,black)
    box(a,hi+.41,z,.88,.55,.08,black)
    for(const j of [-1,1])box(a,hi+.41,z+j*.05,.78,.44,.014,j===1?sea:steel,6)
    for(let i=0;i<4;i++)box(a+.64,hi+.012+i*.024,z+.1,.41,.025,.31,paper,0,0,i*.13)
   }
   break
  case 'planter':
   if(h>1.5){
    box(x,lo+1.19,z,w,1.48,.25,sea,6)
    sign(x<29?'←  LOGE':'TECHNIK  →',x,lo+1.57,z+.14,3.75,.47,0,paper,black)
   }
   box(x,lo+.37,z,w,.74,d,light,3)
   box(x,lo+.75,z,w+.12,.16,d+.12,black)
   for(let i=0;i<17;i++)ell(x+(i/17-.47)*w,lo+1.03,z+.31*Math.sin(i*9),.55,.5+.52*k.random(),.6,i%2?sea:0x537561)
   break
  case 'shelf':
   box(x,y,z,w,h,d,charcoal)
   for(let i=0;i<5;i++){
    panel(b,lo+.16+i*.49,.08,steel)
    for(let j=0;j<L-.3;j+=.41){
     const dx=j-L/2+.23
     box(x+(wide?dx:0),lo+.397+i*.49,z+(wide?0:dx),wide?.38:w+.02,.365,wide?d+.02:.38,
      i===2&&j<2?ox:k.random()<.3?slate:light,6)
    }
   }
   break
  case 'crate':case 'container':case 'supply':
   box(x,y,z,w,h,d,kind==='container'?[ox,sea,blue,0xbf763b,slate][(x+z)%5]:0x926f52,kind==='container'?6:14)
   for(const j of [-1,1]){
    box(x,y+j*(h*.5-.075),z,w+.06,.14,d+.06,charcoal)
    box(x+j*w*.33,y,z,.12,h,d+.04,steel)
    box(x,y,z+j*d*.34,w+.04,h,.12,steel)
   }
   if(kind==='container'){
    for(let a=.2;a<L;a+=.62)box(x+(wide?a-L/2:0),y,z+(wide?0:a-L/2),wide?.07:w+.07,h-.3,wide?d+.07:.07,black)
    for(const side of [-1,1])sign('ZH  •  '+(100+x*7+z),x+(wide?0:side*(w/2+.06)),hi-.8,z+(wide?side*(d/2+.06):0),3.8,.73,wide?side<0?P:0:R*side,black,paper)
   }
   if(kind==='supply'){
    const med=key.startsWith('med'),g=begin(x,hi,z)
    box(x,hi+.21,z,1,.42,.6,med?paper:sea)
    for(const j of [-1,1])sign(med?'+':'MUN',x,hi+.22,z+j*.31,med?.37:.84,.36,j<0?P:0,med?red:white,med?paper:sea)
    end();moving.push(s=>g.visible=!s.flags[key])
   }
   break
  case 'console':{
   const {tag,angle}=m.tasks[key]
   box(x,y,z,w,h,d,charcoal,6);box(x,hi-.07,z,w+.08,.14,d+.08,steel)
   for(const j of [-1,1]){
    const a=angle+(j<0?P:0)
    sign(tag,x+Math.sin(a)*.6,y+.23,z+Math.cos(a)*.49,1.1,.31,a,black,paper)
   }
   const g=begin(x,hi,z)
   box(x,hi+.07,z,.95,.1,.72,petrol,12)
   if(['orders','print','bill','manifest','index','proofBox','pass'].includes(key)){
    for(let i=0;i<4;i++)box(x,hi+.15+.034*i,z,.52,.033,.38,paper,0,0,i*.095)
    box(x,hi+.289,z,.42,.02,.07,red)
   }else if(['original','reel'].includes(key)){
    box(x,hi+.2,z,.86,.14,.56,black)
    for(const j of [-1,1]){
     cyl(x+j*.205,hi+.28,z,.36,.05,.36,light)
     cyl(x+j*.205,hi+.32,z,.1,.06,.1,ox)
    }
   }else if(['a','b','winch','crane','brake','couple'].includes(key)){
    wire(x,hi+.08,z,x+.26,hi+.58,z,.07,black);cyl(x+.26,hi+.58,z,.12,.36,.12,red,0,R)
   }else if(['air','radio','studio'].includes(key)){
    cyl(x,hi+.36,z,.05,.54,.05,slate)
    ell(x,hi+.68,z,.26,.35,.26,black)
    box(x,hi+.47,z,.39,.17,.38,red)
   }else{
    cyl(x,hi+.19,z,.19,.16,.19,black);cyl(x,hi+.3,z,.22,.1,.22,red,12)
   }
   halo(x,hi+1.18,z,.55,.55,.55,petrol,12)
   end();moving.push((s,active)=>{g.visible=active.includes(key);g.rotation.y=s.t*1.6})
   break
  }
  case 'wreck':
   for(let i=0;i<4;i++)box(x,lo+.21+i*.29,z-1.5+i*.57,w-.12,.31,.6,slate,7,0,0,i*.065)
   for(const j of [-1,1]){
    wire(x-1.8,lo+.5,z+j*1.53,x+1.8,lo+2.94,z+j*1.53,.21,red,'beam',11)
    wire(x+1.8,lo+.5,z+j*1.53,x-1.8,lo+2.94,z+j*1.53,.21,red,'beam',11)
    box(x,y,z+j*1.38,w,h,.1,black,10)
   }
   break
  case 'shutter':{
   const g=begin(x,lo,z)
   box(x,y,z,w,h,d,steel,6);panel(b,y,.32,red,11);panel(b,lo+.089,.17,black)
   end()
   moving.push(s=>{
    const u=b.gate?gateLift(s,'lift'):s.flags.riding?1-clamp((s.t-(s.transit?.start??-5))/.36):1
    g.visible=u<.999;g.position.y=lo+h*u
   })
   break
  }
  case 'fan':
   box(x,y,z,w,h,d,slate,6)
   for(const j of [-1,1]){
    box(x,hi,z+j*d*.5,w,.19,.12,steel)
    cyl(x+j*w*.23,hi,z,d*.68,.26,d*.68,black)
    halo(x+j*w*.23,hi+.17,z,d*.66,d*.66,d*.66,steel,0,R)
   }
   break
  case 'mast':
   for(const j of [-1,1])for(const l of [-1,1])wire(x+j*1.46,lo,z+l*1.46,x,hi,z,.24,red)
   for(let n=0;n<12;n++)box(x,lo+n,z,3-n*.22,.13,3-n*.22,white)
   cyl(x,hi+.1,z,.4,.4,.4,red,12)
   break
  case 'roof':box(x,y,z,w,h,d,slate,7);break
  case 'car':
   box(x,lo+.62,z,w,1.24,d,blue)
   box(x,hi-.4,z,w,.8,d,white);box(x,y+.24,z,w,1.49,d,0x487481,9)
   box(x,lo+1.13,z,w+.06,.13,d,paper)
   for(let i=-d/2;i<=d/2;i+=1.25)box(x,y,z+i,w+.05,h,.075,black)
   break
  case 'cab':
   box(x,y,z,w,h,d,paper)
   panel(b,lo+.59,1.18,blue);panel(b,lo+2.1,1.42,sea)
   for(const j of [-1,1])cyl(x+j,lo+.82,z+b.side*1.06,.37,.17,.37,white,12,R)
   sign('9   SONDERFAHRT',x,hi-.44,z+b.side*1.06,3,.51,b.side<0?P:0,gold,black)
   wire(x,hi,z,x,6.7,z-b.side*2,.08,black)
   wire(x-1,6.7,z-b.side*2,x+1,6.7,z-b.side*2,.09,black)
   break
  case 'freight':{
   const load=begin(x,lo,z)
   box(x,y,z,w,h,d,ox,6)
   for(const j of [-1,1]){
    box(x+j*1.25,y,z,.19,h+.04,d+.06,black)
    sign(b.serial,x,y,z+j*1.52,1.8,1.47,j<0?P:0,black,paper)
   }
   end()
   const ropes=begin(x,14,z)
   for(const j of [-1,1])wire(x+j*1.25,hi,z,x+j*1.25,14,z,.09,black)
   end()
   moving.push(s=>{
    load.position.y=b.travel*gateLift(s,'crane')
    ropes.scale.y=1-load.position.y/(14-hi)
   })
   break
  }
  case 'water':
   flat(x,.022,z,w,d,sea,4)
   for(const j of [-1,1]){
    box(x+j*2.97,lo+.78,z,.14,1.56,d,slate,10)
    for(const h of [.12,1.51])box(x+j*2.97,h,z,.17,.1,d,gold,11)
    for(let n=0;n<d;n+=3)box(x+j*2.97,.78,z-d/2+n,.13,1.56,.13,black)
   }
   break
  }
 }
 if(!depot)city()
 box(w/2,-.18,d/2,w,.36,d,tower?light:steel,tower?3:port?4:5)
 for(const [a,b,c,d,y] of m.decks)box((a+b)/2,y-.12,(c+d)/2,b-a,.24,d-c,tower?y===15?slate:light:steel,tower?3:7)
 for(const b of m.solids)structure(b)
 for(const a of m.signs)sign(...a)
 stairwork(k,m.ramps,m.rails)
 if(tower){
  flat(29,.019,36.4,6.51,23,ox,17)
  for(const x of [25.9,32.1])flat(x,.025,36.4,.1,23,gold)
  for(const y of [4.65,9.65,14.65])for(let x=9;x<55;x+=8)for(let z=7;z<46;z+=9){
   if(y<5&&x>19&&x<39&&z>15&&z<33)continue
   box(x,y,z,4,.16,.43,black);box(x,y-.09,z,3.77,.08,.34,white,12)
   flat(x,y-4.61,z,7,5,paper,13)
  }
  for(const x of [24.22,33.78])wire(x,7.23,15.06,x,9.81,15.06,.08,black)
  box(29,8.11,15,10.3,2.56,.19,black)
  for(const y of [4.85,9.8])for(const z of [14.94,33.07])box(29,y,z,20,.25,.1,red)
  for(const x of [19,39])box(x,4.85,24,.14,.26,18,red)
  for(const x of [4,54]){
   sign('19 ↑',x,4.28,18.9,3,.8,0,black,gold)
   sign('21 ↑',x,14.28,27.1,3,.8,P,black,gold)
  }
  for(const j of [-1,1]){
   const x=j<0?6:52
   cyl(x,16.5,5,.23,3,.23,steel)
   const dish=begin(x,18,5)
   ell(x,18,5,3.6,3.6,.58,light,3,-.52)
   wire(x,18,5,x,18.77,6.3,.12,red)
   end();moving.push(s=>dish.rotation.y=s.flags[j<0?'west':'east']?0:j*1.2)
  }
  // Offene Glasrückwand mit Aussicht, gerahmte Kabine und mitfahrende Bedieneinheit.
  const car=begin(29,5,2.5)
  box(29,4.9,2.5,6,.2,5,slate,7);box(29,8.24,2.5,6,.22,5,black)
  for(const x of [26.3,31.7]){
   box(x,6.54,2.5,.12,3.17,4.95,steel,6)
   box(x,8.07,2.5,.47,.08,3.67,white,12)
   box(x,6.07,2.5,.25,.1,4.72,gold)
  }
  box(29,6.36,.42,.72,1.21,.15,black)
  sign('20 ↑',29,6.62,.51,.68,.41,0,petrol,black)
  cyl(29,6.18,.52,.21,.08,.21,red,12,R)
  sign('AUSGANG',29,7.94,4.76,2.16,.34,P,black,petrol)
  end()
  moving.push(s=>car.position.y=s.flags.lift?10:s.transit?.kind==='lift'?s.p.y:5)
 }
 if(depot){
  box(47,11.18,44,94,.36,88,slate,6)
  for(let z=6;z<88;z+=11){
   box(47,9.6,z,94,.44,.31,charcoal)
   for(let x=7;x<92;x+=12){
    box(x,9.25,z,5.6,.27,.7,black)
    box(x,9.1,z,5.25,.09,.58,white,12)
    wire(x-6,9.65,z,x,10.97,z,.18,steel,'beam')
    wire(x,10.97,z,x+6,9.65,z,.18,steel,'beam')
   }
  }
  for(const x of [10,25,40,54,69,84]){
   for(const j of [-1,1]){
    flat(x+j*.82,.022,44,.14,88,black);flat(x+j*2.29,.027,44,.14,88,gold,11)
   }
   wire(x,6.7,0,x,6.7,88,.059,black)
  }
  for(const x of [20,74])for(const z of [37,43])sign('↑ STELLWERK',x,7.54,z,4.1,.77,z===37?P:0,black,gold)
  for(const [x,z,key] of [[6,8,'a'],[88,11,'b']]){
   cyl(x,1.82,z-1,.11,3.64,.11,steel)
   const arm=begin(x,3.41,z-1)
   box(x+.66,3.41,z-1,1.5,.31,.14,red,11)
   end();moving.push(s=>arm.rotation.z=s.flags[key]?1.12:0)
  }
 }
 if(port){
  for(const z of [17,41,72])for(const x of [59,65])flat(x,.032,z,.38,5.95,gold,11)
  flat(80,.013,45,30,90,0x7d6652,14)
  for(const z of [36,46]){
   box(64,14,z,42,1.27,1.45,gold,6);box(64,13.35,z,42,.21,1.62,black)
   wire(51,14,z,61,19,z,.32,gold,'beam');wire(61,19,z,82,14,z,.32,gold,'beam')
  }
  for(const [x,z] of [[72,85.3],[85,3.7]]){
   box(x,14,45,1.08,1.35,86,gold,6)
   box(x,13.4,z,3.5,.8,1.43,slate)
   for(const a of [2,88])box(x,7,a,1,14,1,gold,11)
  }
  // Dianas Beiboot längsseits am Pier.
  box(100,.04,86,4.8,2.33,11.8,sea,6)
  for(const x of [97.66,102.34])box(x,1.11,86,.21,.5,11.8,white)
  box(100,2,85,3.86,2.45,4.73,paper)
  box(100,2.77,85,3.96,.83,4.85,sea)
  box(100,3.29,85,4.19,.15,5.21,red)
  sign('DIANA',98.03,1.86,85,2.72,.55,-R,black,paper)
  for(const z of [82.5,89.5])halo(97.52,1.27,z,1.02,1.02,1.02,red,0,0,R)
  for(let z=6;z<91;z+=16){
   cyl(95,3.4,z,.18,6.8,.18,black)
   cyl(95,6.92,z,.65,.3,.65,gold,12)
  }
  for(const x of [75,87])box(x,1.94,89.1,.14,3.88,.14,black)
  sign('MS  MORGENROT',81,3.3,89,12,1.16,P,black,gold)
 }
 k.finish()
 return {id,update(s){
  k.uniforms.tick.value=s.t
  const active=pending(s)
  for(const fn of moving)fn(s,active)
 },dispose(){
  root.removeFromParent()
  const materials=new Set()
  root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.dispose?.();materials.add(o.material)}})
  materials.forEach(mat=>mat.dispose());k.uniforms.sheet.value.dispose()
 }}
}
