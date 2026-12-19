import {clamp,dist,face,truck,angle} from './space.js'
import {labGlass,laraWalk} from './labor.js'
const T=globalThis.THREE,ink=0x101017,coat=0x313136,gray=0x7d7b77,red=0xd52a29,paper=0xeee9d7,teal=0x158988,brass=0xc89a51
const forms=[new T.BoxGeometry(),new T.SphereGeometry(.5,12,8),new T.CylinderGeometry(.5,.5,1,12),new T.CylinderGeometry(.31,.5,1,9),new T.ConeGeometry(.5,1,6)].map(g=>g.index?g.toNonIndexed():g)
const paint=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
function joint(parent,x=0,y=0,z=0){
 const j=new T.Group();parent.add(j);j.position.set(x,y,z);return j
}
// Statische Elemente eines Gelenks belegen gemeinsam einen Zeichenaufruf.
function shape(o,c,x,y,z,w,h,d,k=0,rx=0,ry=0,rz=0){
 const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d))
 const color=new T.Color(c),g=forms[k],p=g.attributes.position,n=g.attributes.normal,normal=new T.Matrix3().getNormalMatrix(m)
 const a=o.buffer??={pos:[],col:[],norm:[]},v=new T.Vector3()
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(m);a.pos.push(v.x,v.y,v.z)
  v.fromBufferAttribute(n,i).applyMatrix3(normal).normalize();a.norm.push(v.x,v.y,v.z);a.col.push(color.r,color.g,color.b)
 }
}
function bake(root){
 root.traverse(o=>{
  if(!o.buffer)return
  const g=new T.BufferGeometry()
  for(const [n,a] of [['position','pos'],['normal','norm'],['color','col']])g.setAttribute(n,new T.Float32BufferAttribute(o.buffer[a],3))
  o.add(new T.Mesh(g,paint));delete o.buffer
 })
}
function portrait(o,img,w,h,z){
 const c=document.createElement('canvas');c.width=256;c.height=Math.round(256*img.height/img.width)
 const ctx=c.getContext('2d');ctx.filter='grayscale(1) contrast(1.4)';ctx.drawImage(img,0,0,c.width,c.height)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,alphaTest:.4}))
 m.position.z=z;o.add(m);return m
}
function person(root,kind,images){
 const boss=kind==='boss',large=boss||kind==='shield',ally=!!images[kind]
 const body=joint(root,0,.88),head=joint(body,0,.77,0),l=large?1.21:1
 const suit=ally?teal:boss?paper:kind==='radio'?0x4b4847:coat
 const limbs=[],hinges=[]
 shape(body,ink,0,.28,0,.56*l,.69,.375,3,Math.PI)
 shape(body,suit,0,.33,-.01,.52*l,.62,.38,3,Math.PI)
 shape(body,ink,0,.06,0,.51*l,.11,.39)
 shape(body,paper,0,.05,.21,.092,.069,.032)
 shape(body,ink,0,-.074,-.04,.55*l,.3,.43,3)
 for(const side of [-1,1]){
  shape(body,suit,.145*side,-.07,-.032,.24,.31,.445,0,0,0,side*.13)
  shape(body,ally?paper:gray,side*.11,.455,.184,.095,.32,.033,0,0,0,-side*.39)
  shape(body,ink,.21*side,.14,.192,.13,.16,.08)
  const leg=joint(root,side*.147,.83,0),knee=joint(leg,0,-.39,0)
  shape(leg,coat,0,-.195,0,.217,.446,.237,3,Math.PI)
  shape(knee,ink,0,-.19,0,.197,.413,.202,3)
  shape(knee,gray,0,-.04,.095,.14,.13,.042)
  shape(knee,ink,0,-.357,.052,.21,.156,.315)
  shape(knee,gray,0,-.417,.053,.214,.025,.315)
  const arm=joint(body,side*.323*l,.535),elbow=joint(arm,0,-.322,0)
  shape(arm,suit,0,-.15,0,.195,.365,.23,3,Math.PI)
  shape(arm,ink,0,-.015,0,.226,.215,.253,1)
  shape(arm,ally?teal:red,0,-.104,0,.218,.067,.242,2)
  shape(elbow,suit,0,-.149,0,.19,.29,.213,3)
  shape(elbow,ink,0,-.314,0,.163,.19,.18,1)
  limbs.push({arm,elbow,leg,knee,side})
 }
 shape(body,ink,0,.61,0,.386,.15,.424,3,Math.PI)
 shape(head,ally?0xb79b86:ink,0,0,0,.37,.443,.365,1)
 if(ally){
  const hair=kind==='lara'?0x472e29:0x272124
  shape(head,hair,0,.048,-.039,.419,.418,.38,1)
  if(kind==='lara')for(const t of [-1,1])shape(head,hair,t*.164,-.04,0,.133,.45,.26,1,0,0,.22*t)
  else shape(head,hair,0,.118,-.245,.24,.316,.217,1,.44)
  portrait(head,images[kind],.365,kind==='lara'?.419:.496,.215)
  shape(body,paper,.15,.363,.212,.117,.152,.011);shape(body,teal,.15,.386,.22,.084,.057,.011)
 }else{
  shape(head,boss?brass:paper,0,-.01,.074,.326,.375,.295,3,Math.PI)
  shape(head,ink,0,.038,.2,.347,.096,.066)
  for(const j of [-1,1]){
   shape(head,boss?red:paper,j*.087,.041,.239,.087,.021,.01,0,0,0,j*.21)
   shape(head,ink,j*.128,-.063,.193,.04,.165,.034,0,0,0,-j*.39)
  }
  shape(head,boss?0xffdc86:gray,0,-.025,.232,.06,.113,.069,4)
  for(let j=-2;j<=2;j++)shape(head,ink,j*.029,-.11,.212,.015,.064,.025)
  shape(head,ink,0,.158,-.02,.446,.194,.401,3)
  shape(head,kind==='sniper'?paper:red,0,.13,-.01,.452,.047,.41,2)
  shape(head,ink,0,.109,.085,.5,.033,.535,2)
  shape(body,red,0,.498,.208,.07,.171,.056,0,0,0,.08)
  if(kind==='radio'){
   shape(body,ink,.056,.402,-.235,.41,.48,.216)
   shape(body,gray,.225,.85,-.21,.025,.78,.025);shape(body,red,.225,1.24,-.21,.056,.092,.056)
  }
  if(kind==='sniper'){
   shape(head,ink,-.093,.055,.308,.133,.147,.302,2,Math.PI/2)
   shape(head,red,-.093,.055,.46,.098,.098,.015,1)
  }
  if(boss)for(let j=-4;j<=4;j++){
   const cape=joint(body,j*.09,.595,-.254);cape.rotation.set(.22,0,j*.106)
   shape(cape,j%2?paper:0xbabab6,0,-.478,0,.125,1.038,.09)
   for(let k=0;k<7;k++)shape(cape,ink,0,-.58-k*.05,-.05,.086,.021,.01)
   shape(cape,red,0,-.937,0,.135,.039,.11)
  }
 }
 const weapon=joint(limbs[0].elbow,0,-.315,0),stamp=joint(limbs[1].elbow,0,-.29,0)
 if(!ally){
  const length=kind==='sniper'?.94:.54
  shape(weapon,ink,0,-.158,.045,.117,length,.16)
  shape(weapon,gray,0,-.14,.139,.092,length*.76,.045)
  shape(weapon,ink,0,-length*.6-.165,.059,.081,.223,.081,2)
  shape(weapon,red,0,-length*.6-.28,.059,.075,.02,.075,2)
  shape(weapon,paper,.06,-.27,.017,.078,.185,.078,2)
  shape(stamp,brass,0,-.18,0,.072,.6,.072,2)
  shape(stamp,ink,0,-.515,0,.413,.118,.235)
  shape(stamp,red,0,-.579,0,.392,.029,.215)
  if(boss)stamp.scale.setScalar(1.65)
 }
 const shield=joint(body,0,-.12,.43)
 if(large){
  for(const side of [-1,1]){
   shape(shield,ink,side*.305,.29,0,.661,1.31,.124,0,0,side*.18)
   shape(shield,gray,side*.305,.262,.051,.59,1.17,.052,0,0,side*.18)
   shape(shield,red,side*.304,.208,.091,.61,.106,.019,0,0,side*.18)
   const h=joint(shield,-side*.46,.52,.078);hinges.push(h)
   shape(h,brass,0,0,0,.157,.295,.105);shape(h,paper,0,0,.06,.123,.243,.055)
   shape(h,ink,0,0,.105,.065,.065,.012,1)
  }
  shape(shield,ink,0,.727,.117,.61,.102,.056)
 }
 bake(root)
 return {root,body,head,limbs,shield,stamp,weapon,hinges,kind}
}
function pose(r,e,t){
 const {body,head,root,limbs,weapon,shield,stamp,hinges}=r
 const boss=e.kind==='boss',hit=clamp(1-(t-e.hit)/.29),dead=e.dead>=0?clamp((t-e.dead)/.43):0
 const swing=e.wind?clamp((t-e.raise)/(e.wind-e.raise)):0,attack=clamp(1-(t-(e.slam??-3))/.55)
 const reload=clamp((e.reload-t)/2.2),walk=clamp(e.walk/1.7),phase=e.phase
 root.position.set(e.x,e.y+.012+dead*.22,e.z)
 root.rotation.set(0,Math.PI-(dead?e.fall:e.yaw),0);root.rotateX(1.53*dead*dead)
 root.scale.setScalar(boss?1.145:1)
 body.position.y=.875+Math.abs(Math.sin(phase))*.038*walk+.009*Math.sin(t*2.6+e.id)
 body.rotation.set(.13*walk-.31*hit+.33*attack,hit*.37*e.direction,hit*.24*e.direction)
 head.rotation.set(-hit*.39+.19*reload,.44*Math.sin(t*2+e.id)*(e.state==='combat'?.08:1),-.17*hit)
 shield.visible=!!e.shield;shield.rotation.x=e.shield?.12*Math.sin(t*2):1.28
 hinges.forEach((m,i)=>m.visible=!!e.shield?.[i])
 stamp.visible=e.kind==='melee'||boss&&!e.shield;weapon.visible=!stamp.visible
 for(const {side,arm,elbow,leg,knee} of limbs){
  const q=Math.sin(phase)*side*walk
  leg.rotation.x=q*.51;leg.rotation.z=side*.085;knee.rotation.x=Math.max(0,-Math.cos(phase)*side)*walk*.73
  arm.rotation.z=side*(.09+.44*hit+dead*.6)
  arm.rotation.x=stamp.visible?(side>0?-1.02-swing*1.86+attack*1.13:-.49+q*.63):-.45+q*.28-(e.state==='combat'?.71:0)+reload*.69
  elbow.rotation.x=stamp.visible?-.39:e.state==='report'?-2.21:side>0?-.96-reload:.0-.48
  arm.rotation.y=-side*.24
 }
}
function cat(scene,images){
 const root=joint(scene),head=joint(root,0,.38,.296),tail=joint(root,0,.28,-.308),paws=[]
 shape(root,0x54535a,0,.267,0,.395,.421,.76,1);shape(root,paper,0,.28,.269,.26,.29,.166,1)
 shape(head,coat,0,0,0,.45,.392,.377,1);portrait(head,images.ted,.45,.449,.202)
 shape(root,teal,0,.274,.251,.411,.068,.359,2)
 for(const side of [-1,1]){
  shape(head,gray,.147*side,.164,0,.146,.217,.165,4,0,0,-side*.29)
  shape(root,brass,side*.04,.273,.434,.053,.07,.033)
  for(const f of [-1,1]){
   const paw=joint(root,side*.122,.214,.225*f)
   shape(paw,gray,0,-.087,0,.124,.214,.135,1);shape(paw,paper,0,-.167,.027,.13,.083,.167,1)
   paws.push({paw,sign:side*f})
  }
 }
 for(let i=0;i<7;i++)shape(tail,i%2?coat:gray,.064*Math.sin(i*.53),.075*i,-Math.sin(i*.39)*.23,.109,.172,.123,1)
 bake(root)
 const curl=joint(root)
 for(let j=0;j<13;j++){
  const a=-2.7+j*.212
  shape(curl,j%2?gray:coat,Math.sin(a)*.285,.099,Math.cos(a)*.354,.13,.126,.15,1)
 }
 bake(curl)
 return {root,head,tail,paws,curl}
}
function delivery(scene,images){
 const root=joint(scene),cab=joint(root,0,0,2.14),door=joint(cab,-1.16,1.45,.86),wheels=[]
 shape(root,ink,0,.575,0,2.4,.422,6.71);shape(root,paper,0,1.928,-1.115,2.48,2.46,4.74)
 shape(root,red,0,1.57,-1.12,2.505,.33,4.76)
 shape(cab,teal,0,1.115,.18,2.37,1.04,2.37);shape(cab,ink,0,2.66,0,2.49,.179,2.18)
 shape(cab,ink,0,.704,1.42,2.54,.24,.229)
 for(let i=-3;i<=3;i++)shape(cab,ink,0,1.084+i*.071,1.402,1.188,.042,.08)
 const lights=joint(root)
 for(const j of [-1,1]){
  for(const f of [-1,1])shape(cab,teal,j*1.12,2,.89*f,.13,1.22,.116)
  shape(cab,paper,j*.878,1.153,1.399,.41,.296,.077)
  shape(lights,red,j*.986,.983,-3.508,.314,.218,.125)
  shape(root,ink,j*.072,1.92,-3.496,.046,2.45,.038)
  for(const z of [-2.15,2.32]){
   const pivot=joint(root,j*1.138,.521,z),wheel=joint(pivot)
   shape(wheel,ink,0,0,0,1.016,.37,1.016,2,0,0,Math.PI/2)
   shape(wheel,gray,j*.198,0,0,.644,.032,.644,2,0,0,Math.PI/2)
   for(let a=0;a<6;a++)shape(wheel,ink,j*.219,Math.sin(a*1.047)*.224,Math.cos(a*1.047)*.224,.045,.068,.068,1)
   wheels.push({wheel,pivot,front:z>0})
  }
 }
 shape(door,teal,0,0,-.901,.093,.612,1.78);shape(door,ink,-.053,.17,-1.39,.065,.071,.32)
 bake(root)
 const diana=person(joint(cab,-.6,.66,.18),'diana',images)
 for(const l of diana.limbs){l.arm.rotation.x=-1.25;l.elbow.rotation.x=-.39;l.leg.rotation.x=-1.41}
 return {root,door,diana,lights,wheels}
}
export function cast(scene,images,s){
 const rigs=s.enemies.map(e=>person(joint(scene),e.kind,images)),ted=cat(scene,images),van=delivery(scene,images)
 const lara=person(joint(scene,85,5,27.52),'lara',images)
 lara.root.rotation.y=Math.PI
 const reflection=person(joint(scene),'boss',images),twin=person(joint(scene),'boss',images)
 labGlass(scene,twin)
 const shadowMat=new T.MeshBasicMaterial({color:0x080808,transparent:true,opacity:.51,depthWrite:false})
 for(const r of [...rigs,lara,ted]){
  const m=new T.Mesh(new T.CircleGeometry(.47,12),shadowMat);m.rotation.x=-Math.PI/2;m.position.y=.019;m.scale.y=.65;r.root.add(m)
 }
 function update(s,dt,options={}){
  const {t,flags:f,p}=s
  for(const e of s.enemies){
   const r=rigs[e.id]
   r.root.visible=e.group<=s.stage&&dist(p,e)<48&&(!f.bossDead||e.hp<=0||t-s.victoryAt<5)
   if(r.root.visible){
    pose(r,e,t);r.limbs[0].arm.visible=!(e.sever&&options.gore==='full'&&e.dead>=0)
    if(e.kind==='boss'&&f.crushed&&t-e.dead>.25)r.root.visible=false
   }
  }
  const car=truck(s)
  van.root.position.set(car.x,0,car.z);van.root.rotation.y=car.angle
  van.door.rotation.y=s.stage<4?clamp(1-(t-s.vanAt)*1.95)*.83:0
  van.diana.head.rotation.y=car.speed?-.94:-.28+.26*Math.sin(t*1.43);van.diana.body.rotation.y=car.speed?-.6:0
  for(const w of van.wheels){w.wheel.rotation.x-=car.speed*dt*1.95;w.pivot.rotation.y=w.front?car.steer:0}
  van.lights.visible=Math.abs(car.speed)<1
  const a=clamp((t-(s.tableAt??1e6))/.94),b=clamp((t-(s.proofAt??1e6))/1.3)
  const wave=s.stage===2&&!f.blind&&p.x>39&&p.z<28
  lara.root.position.set(85+3*b,5,27.52)
  lara.root.rotation.y=Math.PI
  const running=laraWalk(lara,s)
  lara.head.rotation.set(.18*Math.sin(t*1.67),clamp(angle(Math.PI-face(lara.root.position,p)-lara.root.rotation.y),-.56,.56),.085)
  for(const j of lara.limbs){
   const cycle=running?Math.sin(13*t)*j.side:0
   j.leg.rotation.x=cycle*.62;j.knee.rotation.x=running?.63*Math.max(0,Math.cos(13*t)*j.side):0
   j.arm.rotation.set(-.37-.8*Math.sin(a*Math.PI)-1.1*Math.sin(b*Math.PI)-.43*cycle,0,j.side*.06)
   j.elbow.rotation.x=-.81+Math.sin(3*t)*.062
  }
  if(wave){lara.limbs[0].arm.rotation.x=-2.5;lara.limbs[0].elbow.rotation.x=-.36;lara.limbs[0].arm.rotation.z=.33*Math.sin(t*7)}
  const gone=t-(s.proofAt??1e6)
  reflection.root.visible=gone>=0&&gone<3.68
  twin.root.visible=reflection.root.visible&&p.z<26.51&&p.x>81&&p.x<94&&p.z>19
  if(reflection.root.visible){
   const retreat=clamp((gone-1.24)/2.44),turn=clamp((gone-1.09)*2.2)
   const ghost={...s.enemies.at(-1),x:88.48+retreat*retreat*7.2,y:5,z:20.63-3.88*retreat,
    yaw:-2.68+3.99*turn,walk:2*turn,phase:gone*10,shield:null,hit:-5,wind:0,reload:0}
   for(const r of [reflection,twin]){
    pose(r,ghost,t);r.stamp.visible=false;r.weapon.visible=false
    r.head.rotation.y=-.18+.23*Math.sin(gone*2.6)
   }
  }
  const u=clamp((t-2.02)/1.84),q=clamp((t-s.tedAt)/1.94),end=f.started&&dist(p,{x:16,z:74})<13
  ted.root.visible=s.mode==='title'||t<3.86&&!s.practice||f.calledTed&&q<1||end
  const sleeping=s.mode==='ending'
  if(end){const settle=sleeping?clamp((t-s.endAt)/1.48):0
   ted.root.position.set(15.92,1.061,74.02);ted.root.rotation.y=1.02-.5*settle;ted.root.scale.set(1,1-.23*settle,.87)}
  else if(f.calledTed){ted.root.position.set(64.335,5.62,44.52-4.28*q);ted.root.rotation.y=Math.PI}
  else{ted.root.position.set(16.13-u*1.18,1.035-u*.99,73.27-u*.9);ted.root.rotation.y=1.01-2.71*u;ted.root.scale.setScalar(1)}
  ted.head.position.set(sleeping?.09:0,sleeping?.297:.38,sleeping?.191:.296)
  ted.head.rotation.set(sleeping?-.46:-.11+.11*Math.sin(t*3),sleeping?.68:.29*Math.sin(t*2.27),sleeping?-.27:.12*Math.sin(t*2))
  ted.tail.visible=!sleeping;ted.curl.visible=sleeping
  if(sleeping)ted.head.scale.set(1,1.18,1)
  else ted.head.scale.setScalar(1)
  ted.tail.rotation.x=sleeping?-1.33:Math.sin(t*3)*.18;ted.tail.rotation.z=.43*Math.sin(t*2)
  for(const {paw,sign} of ted.paws)paw.rotation.x=q>.84&&sign>0?-1.22:(q>0&&q<1||u>0&&u<1)?sign*Math.sin(t*22)*.69:0
 }
 return {rigs,update,pose}
}
