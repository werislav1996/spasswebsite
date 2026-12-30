import {fronts,dress,dressed,streetLights} from './fronts.js'
import {roofDetails,roofColour} from './roofs.js'
// Die Originaldreiecke bleiben erhalten. Nur die Fensterachsen werden aus
// den kollinearen Strecken der Umrisse und der Traufhöhe berechnet.
const wallTones=[0xebdbb8,0xe1d1b3,0xcbab87,0xe4d8bf,0xd8b090,0xe6cf9b,0xdedbc6,0xb9bda7,0xd7c9b5]
const roofTones=[0x995b42,0x8b5140,0x6e4a39,0xa56147,0x834b34,0x735245,0x744338]
const church=191069470,station=191613311
const special = new Set([church,station])
const color=(n,t)=>[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255,t]

function sides(ring,height){
 const pts=[]
 for(let i=0;i<ring.length;i+=2)pts.push([ring[i],ring[i+1]])
 for(let i=pts.length-1;i>=0&&pts.length>3;--i){
   const [x,z]=pts[i],[l,t]=pts[(i+pts.length-1)%pts.length],[u,v]=pts[(i+1)%pts.length]
   if(Math.abs((x-l)*(v-t)-(z-t)*(u-l))<.035*Math.hypot(u-l,v-t))pts.splice(i,1)
 }
 return pts.map(([x,z],i)=>{
   const [r,b]=pts[(i+1)%pts.length]
   const len=Math.hypot(r-x,b-z)||1,dx=(r-x)/len,dz=(b-z)/len
   const midX=(x+r)/2,midZ=(z+b)/2
   return {x,z,midX,midZ,dx,dz,len,h:height(midX,midZ)}
 })
}
function nearest(x,z,sides){
 let best=Infinity,face
 for(const f of sides){
   const u=Math.min(f.len,Math.max(0,(x-f.x)*f.dx+(z-f.z)*f.dz))
   const dist=(f.x+f.dx*u-x)**2+(f.z+f.dz*u-z)**2
   if(dist<best){best=dist;face=f}
 }
 return face
}
function shopFront(k,f,id,height,ground){
 const {x,z,dx,dz,len}=f
 let h=f.h
 const angle=Math.atan2(-dz,dx)
 const xyz=(u,y,v)=>[x+u*dx-v*dz,h+y,z+u*dz+v*dx]
 const box=(u,y,v,w,H,d,c,m=0)=>k.box(...xyz(u,y,v),w,H,d,c,m,0,angle)
 const trim=[0x244441,0x38454a,0x7b3429,0x644134,0x485549][id%5]
 const bays=Math.max(1,Math.floor((len-.7)/7.4))
 for(let i=0;i<bays;i++){
   const width=len/bays-.62,u=(i+.5)*len/bays
   const left=u-width/2,right=left+width
   const pavement=t=>height(x+t*dx-.41*dz,z+t*dz+.41*dx)
   const doorLevel=pavement(right-.8)
   const minY=Math.min(pavement(left),doorLevel,pavement(u),pavement(right))-.24
   h=doorLevel
   const base=h+.31
   box(u,(minY+base)/2-h,.12,width,base-minY,.274,0x897e70,37)
   ground?.block([[left,0],[right,0],[right,.39],[left,.39]].flatMap(([t,v])=>
      [x+t*dx-v*dz,z+t*dz+v*dx]))
   box(u,1.37,.075,width,2.95,.15,trim)
   box(u,.22,.18,width,.56,.28,0x939080,5)
   box(u,2.86,.23,width+.15,.2,.46,trim)
   const door=right-.8,front=(left+right-1.5)/2,w=width-1.85
   box(door,1.22,.19,1.16,2.43,.14,0x332c22,19)
   box(door,1.49,.274,.9,1.67,.04,0x405459,34)
   box(door+.39,1.07,.33,.05,.45,.064,0xd4af6a)
   box(door,-.053,.28,1.34,.235,.47,0x939383,5)
   box(front,1.52,.144,w,2.02,.05,0x282d2e)
   for(let j=0;j<2;++j){
     box(front,.56+j*.68,.242,w,.05,.23,0xb5946c)
     const goods=[0xdbb668,0xa94833,0xc4c6a5,0x7a957b,0xd9d4c1,0x7c5046]
     for(let l=0;l<Math.floor(w/.47);++l){
       const kind=(id+j*17+l*71)%goods.length,H=.16+.065*kind
       box(front-w/2+.27+l*.47,.588+j*.68+H/2,.256,.33,H,.135,goods[kind],0)
     }
   }
   box(front,1.58,.39,w,2.12,.045,0x9fbcc6,8)
   for(let j=0;j<=3;j++)box(front+w*(j/3-.5),1.58,.397,.062,2.15,.074,trim)
   box(front,2.4,.367,w,.045,.082,0xffdd98,12)
   if((id+i)%3!==1){
     const awning=width/Math.ceil(width/.32)
     for(let j=0;j<Math.ceil(width/.32);j++){
       const shade=j%2?0xe3dcc2:trim,mid=left+awning*(j+.5)
       k.box(...xyz(mid,2.82,.57),awning+.002,.045,1.02,shade,0,.285,angle)
       box(mid,2.61,1.05,awning,.136,.03,shade)
     }
   }
 }
}

function streetFront(f,id){
 // Die Fensterreihe an der Marktgasse folgt beiden gebogenen Strassenfronten.
 if(f.len<5.5||id<=0)return false
 const {midX:x,midZ:z,dx,dz}=f
 if(x< -330||x>281||Math.abs(dz)>.59)return false
 const middle=x< -122?-183+(x+122)*.195:x<62?-182-(x+122)*.07:x<110?-195+(x-62)*.15:-187.6+(x-110)*.36
 const offset=middle-z
 return offset*dx>0&&Math.abs(offset)>3&&Math.abs(offset)<(x>112?11.8:15.2)
}
export function drawHouses(model){
 const {THREE,root,kit,material,buildings,height}=model
 roofDetails(model)
 streetLights(model)
 const cells=new Map()
 for(const {id,walls,roofs,rings} of buildings){
   const key=Math.floor(roofs[0]/128)*1024+Math.floor(roofs[2]/128)
   if(!cells.has(key))cells.set(key,{xyz:[],color:[],panels:[]})
   const b=cells.get(key)
   const faces=rings.flatMap(r=>sides(r,height))
   const custom=fronts(id)
   if(custom)for(const front of custom)dress(model,front)
   let low=Infinity,high=-Infinity
   for(let j=1;j<roofs.length;j+=3){low=Math.min(low,roofs[j]);high=Math.max(high,roofs[j])}
   const flat=high-low<.88
   const seed=Math.abs(Math.imul(id,1597334677))
   const plaster=id===church?0xf5ecd4:id===station?0xb3755a:custom?.[0].tint??(flat?0xb6b3a9:wallTones[seed%wallTones.length])
   const top=roofColour(id)??(flat?0x736e64:roofTones[seed%roofTones.length])
   const colors=color(plaster,id===station?33:30),tiles=color(top,31)
   const canopy=color(0x65707a,6), brick=color(0xaf7359,33),green=color(0x748259,23)
   // Die Traufe der eigenen Wand bestimmt die Anzahl Geschosse. Ein
   // tiefer Anbau darf die Fenster sämtlicher anderer Fassaden nicht löschen.
   const wallFaces=[]
   for(let i=0;i<walls.length;i+=9){
     const f=nearest((walls[i]+walls[i+3]+walls[i+6])/3,(walls[i+2]+walls[i+5]+walls[i+8])/3,faces)
     wallFaces.push(f)
     if(f)f.top=Math.max(f.top??-Infinity,walls[i+1],walls[i+4],walls[i+7])
   }
   for(const f of faces){
     if(dressed(custom,f)){
       f.pitch=0;f.floor=0
       continue
     }
     const sample=t=>height(f.x+t*f.dx-.26*f.dz,f.z+t*f.dz+.26*f.dx)
     f.h=Math.max(f.h,sample(.24),sample(f.len-.24),sample(.5*f.len))
     const h=(f.top??low)-f.h
     f.pitch=h>2.2&&f.len>1.7&&!special.has(id)?f.len/Math.max(1,Math.round(f.len/2.79)):0
     f.floor=Math.max(2.6,Math.min(3.75,h/Math.max(1,Math.round(h/3.14))))
     if(h>3.1 && !special.has(id) && !custom && streetFront(f,id))shopFront(kit,f,id,height,model.ground)
   }
   for(let i=0;i<walls.length;i+=9){
     const f=wallFaces[i/9]
     for(let j=i;j<i+9;j+=3){
       const x=walls[j],y=walls[j+1],z=walls[j+2]
       b.xyz.push(x,y,z)
       b.color.push(...colors)
       if(f)b.panels.push((x-f.x)*f.dx+(z-f.z)*f.dz,y-f.h,f.pitch,f.floor)
       else b.panels.push(0,0,0,0)
     }
   }
   for(let i=0;i<roofs.length;i+=9){
     // Das TLM vereinfacht den Zwiebelhelm der Kirche zu einer Pyramide.
     // Die Originaldaten bleiben im Paket, hier ersetzt ihn das Detailmodell.
     const ridge=Math.max(roofs[i+1],roofs[i+4],roofs[i+7])
     if(id===church&&ridge>40)continue
     const finish=id===station?(ridge<3?canopy:Math.min(roofs[i+1],roofs[i+4],roofs[i+7])>12.39?green:brick):id===-9842944?canopy:tiles
     for(let j=i;j<i+9;j+=3){
       b.xyz.push(roofs[j],roofs[j+1],roofs[j+2])
       b.color.push(...finish)
       b.panels.push(0,0,0,0)
     }
   }
 }
 const groups=[]
 for(const data of cells.values()){
   const g=new THREE.BufferGeometry()
   for(const [name,array,count] of [['position',data.xyz,3],['panel',data.panels,4],['pigment',data.color,4]])
     g.setAttribute(name,new THREE.Float32BufferAttribute(array,count))
   g.computeVertexNormals()
   g.computeBoundingSphere()
   const mesh=new THREE.Mesh(g,material(0xffffff,30))
   mesh.name='Huttwil · Häuser'
   mesh.layers.enable(2)
   root.add(mesh)
   groups.push(mesh)
 }
 return (x,z)=>{
   for(const m of groups){
     const {center:p,radius}=m.geometry.boundingSphere
     m.visible=(x-p.x)**2+(z-p.z)**2<(radius+1200)**2
   }
 }
}
