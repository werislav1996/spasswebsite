import {industry,weather} from './world-revier.js'
import {shiftSet,shiftPiece} from './welt-schicht.js'
import {special,bank,post} from './world-below.js'
import {damagePiece,lighting,secretRoom,printLight,progress,rooftop} from './world-night.js'
import {tramway,harbour} from './world-transport.js'
import {editions,extraPose} from './extras.js'
import {pending} from './assignments.js'
import {stairwork} from './world.js'
import {pressKit,black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
const T=globalThis.THREE,P=Math.PI,R=P/2,gold=0xf2ad43,blue=0x23577b,sea=0x25464e

export function buildEdition(scene,id,images){
 const root=new T.Group(),m=editions[id],k=pressKit(root),moving=[]
 const {box,sign,wire,cyl,flat,ell,halo,shade,quad,begin,end}=k
 const tower=id==='tower',port=id==='port',depot=id==='depot'
 const tunnel=id==='tunnel',vault=id==='vault'
 const accent=tower?red:port||tunnel?gold:vault?0xc6994c:blue
 const {width:w,depth:d}=m
 scene.add(root);root.name='edition-'+id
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
  if(b.track||key==='tram'||kind==='freight'||kind==='gantry')return
  if(m.chronik&&shiftPiece(k,b,moving,m))return
  if(damagePiece(k,b,moving)||special(k,b,moving,id))return
  const edge=(at,height,span,depth,c,offset=0,mode=0)=>box(x+(wide?0:offset),at,z+(wide?offset:0),wide?span:depth,height,wide?depth:span,c,mode)
  if(!['water','roof','glass','shutter','cabin'].includes(kind))shade(x,lo,z,w+1,d+1)
  switch(kind){
  case 'glass':
   box(x,y,z,w,h,d,0x7db1bb,8)
   for(let u=-L/2;u<=L/2;u+=3)box(x+(wide?u:0),y,z+(wide?0:u),.36,h,.36,black)
   for(let j=lo;j<hi-.1;j+=5)for(const n of [.18,1.12,4.59])edge(j+n,n===1.12?.085:.38,L,.39,slate)
   break
  case 'hideWall':case 'rim':case 'wall':case 'pier':case 'emblem':
   box(x,y,z,w,h,d,kind==='emblem'?charcoal:kind==='pier'?slate:kind==='rim'?steel:depot?0x947771:tunnel?0x83574a:vault?0x466253:light,depot||tunnel?2:vault?3:17)
   panel(b,lo+.18,.36,charcoal)
   panel(b,hi-.1,.2,black)
   if(h>2)panel(b,lo+1.13,.18,accent)
   if(tunnel&&h>5){panel(b,lo+.69,1.31,0x395355,3,.08);panel(b,lo+1.37,.123,gold,0,.094);panel(b,6.12,.33,charcoal)}
   if(vault&&h>5){
    panel(b,lo+.62,1.14,0x172f2a,17,.088)
    for(const Y of [1.28,1.46,h-.94,h-.64])panel(b,lo+Y,.094,accent,0,.11)
    for(let i=3;i<L-1;i+=6)box(wide?x+i-L/2:x,y,wide?z:z+i-L/2,wide?.081:w+.13,.98*h,wide?d+.13:.081,accent)
   }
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
   if(['buch','fracht','brief','ausgabe','satz','post','billet','orders','print','bill','manifest','index','proofBox','pass','bag','postmark','routeCard','carriage','sealBook','ledger','duplicate','compare','witness','secure','publish'].includes(key)){
    for(let i=0;i<4;i++)box(x,hi+.15+.034*i,z,.52,.033,.38,paper,0,0,i*.095)
    box(x,hi+.289,z,.42,.02,.07,red)
   }else if(['bankrot','linse','original','reel'].includes(key)){
    box(x,hi+.2,z,.86,.14,.56,black)
    for(const j of [-1,1]){
     cyl(x+j*.205,hi+.28,z,.36,.05,.36,light)
     cyl(x+j*.205,hi+.32,z,.1,.06,.1,ox)
    }
   }else if(['stromkai','ketteA','ketteB','weiche','bremse','kaltA','kaltB','strom','a','b','winch','crane','brake','couple','points','pressure','address','relay','screen'].includes(key)){
    wire(x,hi+.08,z,x+.26,hi+.58,z,.07,black);cyl(x+.26,hi+.58,z,.12,.36,.12,red,0,R)
   }else if(['seefunk','antenne','loge','air','radio','studio'].includes(key)){
    cyl(x,hi+.36,z,.05,.54,.05,slate)
    ell(x,hi+.68,z,.26,.35,.26,black)
    box(x,hi+.47,z,.39,.17,.38,red)
   }else{
    cyl(x,hi+.19,z,.19,.16,.19,black);cyl(x,hi+.3,z,.22,.1,.22,red,12)
   }
   halo(x,hi+1.18,z,.55,.55,.55,petrol,12)
   end();moving.push((s,active)=>{g.visible=active.includes(key);g.rotation.y=angle||0;g.position.y=hi+.033*Math.sin(s.t*3.9)})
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
    const {dy,gone}=extraPose(s,b)
    g.visible=!gone;g.position.y=lo+dy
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
  case 'water':
   for(const j of [-1,1]){
    box(x+j*2.97,lo+.78,z,.14,1.56,d,slate,10)
    for(const h of [.12,1.51])box(x+j*2.97,h,z,.17,.1,d,gold,11)
    for(let n=0;n<d;n+=3)box(x+j*2.97,.78,z-d/2+n,.13,1.56,.13,black)
   }
   break
  }
 }
 if(tower||port)city()
 if(!port&&!m.chronik)box(w/2,-.18,d/2,w,.36,d,tower?light:vault?0xc9bda3:tunnel?0x716f67:steel,tower||vault?3:5)
 for(const [a,b,c,d,y] of m.decks)if(!(id==='hotel'&&a===21&&c===0))box((a+b)/2,y-.12,(c+d)/2,b-a,.24,d-c,tower?y===15?slate:light:steel,tower?3:7)
 for(const b of m.solids)if(b.kind!=='steamPipe'&&b!==m.cart)structure(b)
 industry(k,id,m,moving,structure)
 lighting(k,id,m,moving);if(m.secret)secretRoom(k,id,m)
 for(const a of m.signs)sign(...a)
 stairwork(k,id==='bahnhof'?[]:m.ramps,m.rails)
 if(tower){
  flat(29,.019,36.4,6.51,23,ox,17)
  for(const x of [25.9,32.1])flat(x,.025,36.4,.1,23,gold)
  for(const y of [4.65,9.65,14.65])for(let x=9;x<55;x+=8)for(let z=7;z<46;z+=9){
   if(m.lamps.some(l=>Math.abs(l.y-y)<1&&Math.hypot(l.x-x,l.z-z)<4.9))continue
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
   end();moving.push(s=>dish.rotation.y=j*1.2*(1-progress(s,j<0?'west':'east',1.25)))
  }
  // Offene Glasrückwand mit Aussicht, gerahmte Kabine und mitfahrende Bedieneinheit.
  const car=begin(29,5,2.5)
  box(29,4.9,2.5,6,.2,5,slate,7);box(29,8.24,2.5,6,.22,5,black)
  for(const x of [26.3,31.7]){
   box(x,6.54,2.5,.12,3.17,4.95,0x739eaa,8)
   box(x,8.07,2.5,.47,.08,3.67,white,12)
   box(x,6.07,2.5,.25,.1,4.72,gold)
  }
  box(29,6.54,.31,5.4,3.17,.086,0x739eaa,8)
  for(const a of [-1,1])box(29+a*2.46,6.54,.32,.081,3.17,.163,black)
  box(29,6.08,.4,5.39,.092,.104,gold)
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
  }
  for(const x of [20,74])for(const z of [37,43])sign('↑ STELLWERK',x,7.54,z,4.1,.77,z===37?P:0,black,gold)
  for(const [x,z,key] of [[6,8,'a'],[88,11,'b']]){
   cyl(x,1.82,z-1,.11,3.64,.11,steel)
   const arm=begin(x,3.41,z-1)
   box(x+.66,3.41,z-1,1.5,.31,.14,red,11)
   end();moving.push(s=>arm.rotation.z=progress(s,key,.76)*1.12)
  }
 }
 if(port){
  for(const z of [17,41,72])for(const x of [59,65])flat(x,.032,z,.38,5.95,gold,11)
  flat(80,.013,45,30,90,0x7d6652,14)
  for(const z of [36,46]){
   box(64,14,z,42,1.27,1.45,gold,6);box(64,13.35,z,42,.21,1.62,black)
   wire(51,14,z,61,19,z,.32,gold,'beam');wire(61,19,z,82,14,z,.32,gold,'beam')
  }
  for(let z=6;z<91;z+=16){
   cyl(95,3.4,z,.18,6.8,.18,black)
   cyl(95,6.92,z,.65,.3,.65,gold,12)
  }
  for(const x of [75,87])box(x,1.94,89.1,.14,3.88,.14,black)
  sign('MS  MORGENROT',81,3.3,89,12,1.16,P,black,gold)
 }
 const dock=port?harbour(root,k,m,moving,images):null
 const cameraWork=m.chronik?shiftSet(k,m,moving):tower?rooftop(k,moving):port?dock.finale:depot?tramway(k,m,moving):tunnel?post(k,moving):bank(k,moving)
 k.finish()
 printLight(root,k,id)
 weather(root,k,id,moving)
 function animate(s,u=0,options={}){
  k.uniforms.tick.value=s.t+u*6
  const active=s.stage>=1&&s.stage<=4?pending(s):[]
  for(const fn of moving)fn(s,active,u,options)
 }
 return {id,
  update(s,dt,options){animate(s,0,options)},
  crane(camera,s){dock?.crane(camera,s)},
  finale(camera,s,u,options){animate(s,u,options);cameraWork(camera,s,u,options)},
  dispose(){
  root.removeFromParent()
  const materials=new Set()
  root.traverse(o=>{if(o.isMesh||o.isLineSegments){o.geometry.dispose();o.dispose?.();materials.add(o.material)}})
  materials.forEach(mat=>{mat.uniforms?.photo?.value?.dispose();mat.dispose()});k.uniforms.sheet.value.dispose()
 }}
}
