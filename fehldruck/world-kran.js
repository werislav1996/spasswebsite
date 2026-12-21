import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {ease,lens} from './world-night.js'
import {boatPose} from './extras.js'
import {FREI,FALLHOEHE,KONTAKT,ENDE,fracht} from './kran.js'
const T=globalThis.THREE,P=Math.PI,R=P/2,gold=0xf2ad43

export function kranPult(k,b,moving){
 const {box,cyl,sign,begin,end}=k,{x,y,z,w,h,d}=b,hi=y+h/2,X=x-.22,Z=z-.105
 box(x,y,z,w,h,d,slate,6)
 box(x,hi-.092,z,w+.055,.18,d+.058,charcoal)
 box(x,hi-.014,z,w+.06,.028,d+.063,gold,11)
 box(x,hi+.01,z,w-.075,.02,d-.06,steel)
 sign('K 04',x,y+.034,z-d/2-.006,.73,.32,P,black,gold)
 sign('LAST AUSKLINKEN',x,hi+.024,z+.215,.968,.17,P,white,black,0,-R)
 for(const j of [-1,1]){
  box(x+.258,hi+.031,z-.1+j*.089,.395,.025,.128,black)
  for(let i=0;i<5;i++)box(x+.409-i*.074,hi+.048,z-.1+j*.089,.045,.01,.076,i===4?red:gold,12)
 }
 cyl(X,hi+.041,Z,.439,.042,.439,black)
 cyl(X,hi+.068,Z,.389,.035,.389,gold)
 cyl(X,hi+.091,Z,.293,.044,.293,charcoal)
 const cap=begin(X,hi+.128,Z)
 cyl(X,hi+.128,Z,.196,.123,.196,ox)
 cyl(X,hi+.18,Z,.309,.074,.309,red,12)
 cyl(X,hi+.219,Z,.239,.009,.239,red)
 end()
 // Die Signallampe zeigt neben der Taste, dass der Doppelhub noch verriegelt ist.
 const lampe=x+.49
 cyl(lampe,hi+.314,z+.246,.044,.586,.044,charcoal)
 cyl(lampe,hi+.646,z+.246,.099,.137,.099,black)
 cyl(lampe,hi+.647,z+.246,.112,.094,.112,slate)
 const on=begin()
 cyl(lampe,hi+.647,z+.246,.114,.091,.114,petrol,12)
 cyl(X,hi+.09,Z,.375,.017,.375,petrol,12)
 end()
 moving.push(s=>{
  cap.position.y=hi+.128-.101*(s.flags.crane?1:ease(((s.kranZeit??0)-.063)/.074))
  on.visible=!s.flags.crane&&(s.kranZeit??0)<FREI
 })
}

// Die zwei Gebinde wechseln nur ihre Höhe. Jede Kontur folgt dem Körper aus kran.js.
function gebinde(k,moving,n,serial){
 const {box,wire,cyl,sign,halo,begin,end,shade}=k,{w,h,d,z}=fracht({},n)
 const load=begin();load.name='cargo-'+serial
 for(const i of [-1,0,1])box(i*1.36,.113,0,.366,.226,d,0x9f673a,14)
 box(0,.263,0,w,.124,d,0xd59e63,14)
 box(0,1.28,0,w-.178,1.93,d-.1,charcoal)
 for(let i=0;i<9;i++)box(0,.424+i*.214,0,w-.092,.182,d-.079,i%2?steel:slate,6)
 box(0,h-.096,0,w,.192,d,0xbb8753,14)
 for(const i of [-1,1]){
  box(i*1.247,h-.013,0,.154,.04,d,red)
  box(0,h-.012,i*1.025,w,.04,.155,red)
  for(const j of [-1,1]){
   box(i*1.247,h/2,j*(d/2-.021),.154,h-.025,.057,ox)
   box(i*(w/2-.026),h/2,j*1.025,.052,h-.02,.155,ox)
  }
  sign(serial,0,1.357,i*(d/2-.017),1.66,1.357,i<0?P:0,black,paper)
  sign('R  /  '+serial,i*(w/2-.019),1.425,0,1.712,.951,i*R,white,black)
  sign('DRUCKPLATTEN',i*(w/2+.009),.622,0,2.458,.339,i*R,black,gold)
  const a=i*(w/2+.022)
  wire(a,2.298,-1.014,a,1.866,-1.169,.032,steel)
  cyl(a,1.801,-1.169,.297,.057,.297,red,0,0,0,R)
  sign('ZH',a+i*.03,1.801,-1.169,.21,.137,i*R,paper,red)
 }
 end()
 const shadow=begin()
 shade(0,.023,0,w+.32,d+.27)
 end()
 const hook=begin()
 box(0,-1.59,0,3.35,.263,.478,gold,11)
 for(const i of [-1,1]){
  const x=i*1.247
  cyl(x,-.156,0,.47,.554,.47,black,0,R)
  for(let j=0;j<7;j++)halo(x,-.366-j*.181,0,.162,.322,.127,j%2?black:slate,0,0,j%2?R:0)
  box(x,-1.866,0,.167,.304,.276,charcoal)
  for(const j of [-1,1])wire(x,-1.593,0,x,-2.033,j*1.036,.06,steel)
 }
 end()
 moving.push((s,_,u,options)=>{
  const v=fracht(s,n),t=Math.max(0,zeit(s)-FREI)
  load.position.set(v.x,v.y,z)
  shadow.position.set(v.x,0,z);shadow.scale.setScalar(1+v.y*.022)
  const recoil=Math.exp(-2.24*t)*(options?.motion?0:1)
  hook.position.set(v.x,FALLHOEHE+h+2.035+.13*recoil*Math.sin(14*t),z)
  hook.rotation.z=(n?1:-1)*.24*recoil*Math.sin(7*t)
 })
}

function zeit(s){
 // Nach der Rückgabe an den Spieler weht der Staub noch kurz über den Kai.
 return s.flags.crane?ENDE+s.t-(s.actionAt?.crane??-30):s.kranZeit??0
}

function staubUndHolz(root,moving){
 const tr=new T.Object3D()
 for(const holz of [false,true]){
  const mat=new T.MeshBasicMaterial({color:holz?0xc08042:0xe6d9bc,transparent:!holz,depthWrite:holz})
  const mesh=new T.InstancedMesh(holz?new T.BoxGeometry():new T.IcosahedronGeometry(1,0),mat,holz?32:24)
  mesh.name=holz?'Holzsplitter':'Kaistaub'
  mesh.frustumCulled=false;mesh.visible=false;root.add(mesh)
  moving.push((s,_,u,options)=>{
   const t=zeit(s)-KONTAKT,still=options?.motion
   mesh.visible=t>=0&&t<(holz?.88:1.61)
   if(!mesh.visible)return
   const f=fracht(s,0),a=t*(still?.46:1),r=1-Math.exp(-a*5.1)
   mesh.count=still?10:mesh.instanceMatrix.count
   mat.opacity=holz?1:.409*(1-ease(t/1.61))
   for(let i=0;i<mesh.count;i++){
    const phi=i*2.39997,dx=Math.cos(phi),dz=Math.sin(phi),k=(i*13%19)/19
    const spread=holz?(1.42+3.34*k)*a:r*(.46+1.29*k)
    const y=holz?.061+t*(1.88+2.155*k-4.905*t):.078+r*(.06+.47*k)+.19*t
    tr.position.set(f.x+Math.sign(dx)*1.64+dx*spread,y,f.z+(i%2?3.2:0)+dz*(1.52+spread))
    tr.rotation.set(a*dx*13,phi,a*dz*17)
    if(holz)tr.scale.set(.142+.18*k,.045,.052)
    else tr.scale.set(.22+r*.68,.18+r*k*.63,.23+r*.73)
    tr.updateMatrix();mesh.setMatrixAt(i,tr.matrix)
   }
   mesh.instanceMatrix.needsUpdate=true
  })
 }
}

export function portal(root,k,m,moving){
 const {box,wire,cyl,sign,begin,end,shade}=k
 for(const z of [69,79]){
  box(57.3,14.392,z,36.4,.918,.746,gold)
  for(const h of [13.925,14.845])box(57.3,h,z,36.4,.138,.865,charcoal)
  for(const x of [39.6,59]){
   box(x,7,z,.78,14,.77,gold)
   box(x,1.022,z,.813,2.044,.82,charcoal)
   box(x,1.405,z,.826,.47,.832,gold,11)
   wire(x,10.72,z,x+(x<55?3:-3),14.12,z,.41,gold,'beam')
   shade(x,.014,z,1.38,1.38)
  }
  wire(59,10.73,z,64.1,14.12,z,.41,gold,'beam')
  for(let j=0;j<14;j++){
   wire(39.33+j*2.56,14.88,z,40.61+j*2.56,16.26,z,.127,gold,'beam')
   wire(40.61+j*2.56,16.26,z,41.89+j*2.56,14.88,z,.127,gold,'beam')
  }
  box(57.3,16.29,z,36.4,.19,.26,gold)
  sign('K 04    /    DOPPELHUB',49.3,14.39,z+(z<74?-.381:.381),10.4,.824,z<74?P:0,black,gold)
 }
 for(const x of [39.6,59,75])box(x,14.38,74,.84,.772,10.1,gold)
 const trolley=begin()
 box(0,13.778,74,3.94,.524,10.62,slate,6)
 for(const i of [-1,1])cyl(i*1.247,13.55,73.7,.521,6.642,.521,black,0,R)
 end()
 const barrier=begin()
 for(const x of [39.8,44.2])for(const z of [70.1,77.3]){
  box(x,.625,z,.134,1.25,.134,red)
  box(x,.066,z,.31,.132,.31,charcoal)
 }
 for(const h of [.425,1.114]){
  for(const z of [70.1,77.3])box(42,h,z,4.4,.163,.12,gold,11)
  for(const x of [39.8,44.2])box(x,h,73.7,.12,.163,7.2,gold,11)
 }
 end()
 moving.push(s=>{
  trolley.position.x=fracht(s,0).x
  barrier.visible=!!s.rules?.includes('friedlich')
 })
 m.solids.filter(b=>b.kind==='freight').forEach((b,n)=>gebinde(k,moving,n,b.serial))
 staubUndHolz(root,moving)
}

export function kranKamera(cam,s,options){
 const {x,y,w,h}=fracht(s,0),t=s.kranZeit??0,after=t-KONTAKT,still=options?.motion
 if(after>.265){
  const b=boatPose(s)
  lens(cam,[65.7,3.42,74.83],[b.x,b.y+.71,b.z-.45])
  cam.fov=Math.atan(Math.max(.25,.506/cam.aspect))*360/P
  return
 }
 // Ober- und Unterkante bleiben selbst im Hochformat gemeinsam im Bild.
 const height=still?FALLHOEHE:y,side=x<45?1:-1
 const d=7.95+1.87*height/FALLHOEHE,eye=1.51+height*.221
 const top=Math.atan2(height*1.166+h+.45-eye,d-w/2),base=Math.atan2(-eye-.29-height*.141,d-w/2)
 const kick=still||after<0?0:Math.sin(after*59)*.109*Math.exp(-15*after)
 lens(cam,[x+side*d,eye+kick,74.51],[x,eye+d*Math.tan((top+base)/2),73.7])
 cam.fov=Math.max((top-base)*180/P,Math.atan(.67/cam.aspect)*360/P)
}
