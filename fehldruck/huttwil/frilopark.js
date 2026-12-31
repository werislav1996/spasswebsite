// Frilopark, erste Etappe. Die Eingänge liegen an den GWR-Punkten.
// Ungefähre Masse und Staffelung nach den Grundrissen der Häuser 3–5.
// Zum Bauzeitpunkt der Höhenaufnahme war das Baufeld noch ausgehoben.
import {setNumber} from './numberplates.js'

// GWR-Gebäudepunkte und zugehörige Eingänge ergeben jeweils
// den gleichen Achsenabstand von 9,30 m. Grundfläche 400 m².
const angle=-.1074,storey=2.96,deck=.255,recess=7.8
const block=(id,nr,x,z,rotation,y,colour)=>{
 const a=angle+rotation,dx=Math.cos(a),dz=Math.sin(a)
 const point=(u,v)=>[x+dx*u-dz*(v-9.3),z+dz*u+dx*(v-9.3)]
 const [cx,cz]=point(0,0)
 const footprint=[[-10,-10],[10,-10],[10,10],[1.84,10],[1.84,recess],[-1.84,recess],[-1.84,10],[-10,10]]
 return {id,street:'Friloweg',nr,x,z,dx,dz,cx,cz,a,y,colour,point,ring:footprint.flatMap(p=>point(...p))}
}
export const frilopark=[
 block(191811800,'7',-802.16,-391.79,0,-14.68,0xcbb99f),
 block(191811802,'9',-769.14,-374.91,-Math.PI/2,-14.56,0xc8b194),
 block(191811814,'11',-750.86,-367.49,Math.PI/2,-14.41,0xd4c3a9)
]
const blocks=new Map(frilopark.map(b=>[b.id,b]))

// Volumen für die Übersicht und das Kollisionsmodell. Vor der Haustür
// bleibt die überbaute Nische bis zur inneren Glasfront begehbar.
export function projectHouses(list){
 for(const {id,point,ring,y} of frilopark){
   if(list.some(b=>b.id===id))continue
   const v=(u,h,w)=>{const [x,z]=point(u,w);return [x,y+h,z]}
   const quad=(a,b,c,d)=>[...a,...b,...c,...a,...c,...d]
   const h=storey*4,roof=quad(v(-8,h,-8),v(-8,h,8),v(8,h,8),v(8,h,-8))
   const walls=[]
   for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
     const p=(i,h)=>[ring[i],y+h,ring[i+1]]
     walls.push(...quad(p(j,-1),p(j,storey*3),p(i,storey*3),p(i,-1)))
   }
   list.push({id,rings:[ring],roofs:new Float32Array(roof),walls:new Float32Array(walls),project:true})
 }
}

export function friloGrade(edits,height){
 for(const {cx,cz,dx,dz,y} of frilopark){
   for(let a=Math.floor(cx-18);a<=cx+18;a++)for(let b=Math.floor(cz-18);b<=cz+18;b++){
     const u=Math.abs(dx*(a-cx)+dz*(b-cz)),v=dx*(b-cz)-dz*(a-cx)
     const gap=Math.max(u-10.4,Math.abs(v)-10.4)
     const w=Math.min(1,1-gap/3.55)
     if(w<=0||edits.has(a*8192+b))continue
     const old=height(a,b),target=y-.077-.017*Math.max(0,v-6)
     edits.set(a*8192+b,{a,b,weight:1,target:old+(target-old)*w})
   }
 }
}

const lawns=[[-818,-427,-785,-440,-744,-446,-729,-407,-729,-366,-750,-351,-801,-374,-821,-391]]
const routes=[
 [[-802.44,-393.38],[-801,-381.8],[-790,-384],[-785,-390.5],[-759,-394],[-744,-415],[-745,-438]],
 [[-770.78,-374.74],[-762,-376],[-759,-394]],
 [[-749.24,-367.66],[-758,-366.4],[-762,-376]],
 [[-801,-381.8],[-814,-388],[-827,-401],[-845,-400]]
]
export function friloSurfaces(){
 const paths=lawns.map(r=>({type:'garden',rings:[r]}))
 for(const line of routes)for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(u-x,v-z)
   const point=(s,t)=>[x+((u-x)*s-(v-z)*t)/d,z+((v-z)*s+(u-x)*t)/d]
   paths.push({type:'yard',surface:'slabs',rings:[[
     ...point(-.54,-1.13),...point(d+.54,-1.13),...point(d+.54,1.13),...point(-.54,1.13)
   ]]})
 }
 return paths
}

const glass=0x526575,trim=0x38393a,lime=0xe6d5bb,concrete=0x928778
export function friloHouse(model,id){
 const b=blocks.get(id)
 if(!b)return false
 const {kit:k}=model,{a,point,y,colour,nr}=b
 const p=(u,h,v)=>{const [x,z]=point(u,v);return [x,y+h,z]}
 const box=(u,h,v,w,t,d,c,m=0,r=0)=>k.box(...p(u,h,v),w,t,d,c,m,0,-a-r)
 const s=b.nr==='7'?1:b.nr==='9'?2:3
 function side(r){
   const dx=Math.cos(r),dz=Math.sin(r)
   const spot=(u,h,v)=>p(u*dx-v*dz,h,u*dz+v*dx)
   const slab=(u,h,v,w,t,d,c,m=0)=>k.box(...spot(u,h,v),w,t,d,c,m,0,-a-r)
   function opening(u,h,v,w,H,style=0){
     // Fensterrahmen, Glas, Leibungen und Storen liegen unter dem
     // nächsten Deckenrand, auch bei den hohen Schiebeelementen.
     const bottom=H>2?.068:.82,mid=h+bottom+H/2
     slab(u,mid,v+.037,w+.16,H+.153,.107,trim)
     slab(u,mid,v+.098,w,H,.036,style%3===0?0x728086:glass,3)
     const n=Math.ceil(w/1.23)
     for(let i=1;i<n;i++)slab(u+w*(i/n-.5),mid,v+.14,.066,H,.054,trim)
     slab(u,h+bottom-.076,v+.109,w+.244,.086,.239,lime)
     if(style%5===0||style%7===1){
       const drop=.24+.095*(style%6)
       slab(u,h+bottom+H-drop/2,v+.158,w+.05,drop,.054,style%2?0x9e9585:0xd7c6ad,5)
       slab(u,h+bottom+H-drop,v+.16,w+.074,.057,.068,trim)
     }
   }
   function rail(u,h,v,len){
     const n=Math.ceil(len/1.48)
     for(let i=0;i<=n;i++)slab(u+len*(i/n-.5),h+.52,v,.049,1.034,.051,trim)
     slab(u,h+1.044,v,len+.065,.071,.087,trim)
     slab(u,h+.526,v,len,.89,.038,0x94b6be,8)
     slab(u,h+.088,v,len,.063,.066,trim)
   }
   function pot(u,h,v,tone){
     slab(u,h+.216,v,1.12,.432,.47,tone)
     slab(u,h+.426,v,1.17,.08,.502,concrete)
     for(let i=-1;i<=1;i++)k.ell(...spot(u+.313*i,h+.556+.051*i,v),.526,.43,.49,i?0x617142:0x7f8d55,32)
   }
   return {spot,slab,opening,rail,pot}
 }
 // Die vier verschieden ausgerichteten Flügel lassen pro Ecke einen
 // rund 4.5 × 2.5 m tiefen Sitzplatz mit zwei offenen Seiten frei.
 box(0,-.605,0,20,1.205,20,concrete,37)
 box(0,storey*1.5,0,11,storey*3,11,colour,30)
 for(let floor=0;floor<=3;floor++){
   const h=floor*storey
   box(0,h-deck/2,0,20.12,deck,20.12,lime)
   box(0,h-.039,0,20.17,.072,20.17,trim)
 }
 for(let j=0;j<4;j++){
   const r=j*Math.PI/2,{slab,opening,rail,pot,spot}=side(r)
   for(let i=0;i<3;i++){
     const h=i*storey,tone=(i+j+s)%4===0?0xa6654c:0x817767,seed=s*7+j*2+i
     const panel=(l,r)=>slab((l+r)/2,h+(storey-deck)/2,7.75,r-l,storey-deck,4.5,colour,30)
     if(!i&&!j){
       panel(-7.54,-1.84);panel(1.84,recess)
       entrance()
     }else panel(-7.54,5.5)
     for(let q=1;q<=7;q++){
       const band=(l,r)=>slab((l+r)/2,h+q*.341,10.007,r-l,.017,.027,0xa89780)
       if(!i&&!j){band(-7.54,-1.84);band(1.84,recess)}
       else band(-7.54,5.5)
     }
     opening(-5.11,h,10,seed%3===0?3.18:2.82,1.534,seed)
     if(i||j)opening(-.87,h,10,seed%4===1?1.48:2.04,1.534,seed+3)
     opening(3.43,h,10,2.07,1.534,seed+1)
     opening(7.72,h,7.54,3.406,2.265,seed+9)
     rail(7.77,h,9.958,4.528)
     rail(-8.76,h,9.958,2.39)
     if(seed%4!==1)pot(9.246,h,9.369,tone)
     if(seed%3){
       k.cyl(...spot(6.675,h+.696,8.745),.79,.087,.79,0xa37852)
       k.cyl(...spot(6.675,h+.349,8.745),.114,.698,.114,trim)
       k.cyl(...spot(6.675,h+.039,8.745),.466,.078,.466,trim)
     }else{
       slab(6.872,h+.224,9.26,1.73,.426,.62,tone)
       slab(6.872,h+.479,9.26,1.74,.119,.63,lime)
     }
   }
   // Zweiteilige Attika mit seitlich versetzten Wandscheiben.
   const h=3*storey,offset=.76
   model.dachformen?.platte(id,spot(-6.57,h+storey,6.26),spot(8.09,h+storey,6.26),
     spot(8.09,h+storey,8.385),spot(-6.57,h+storey,8.385))
   slab(offset,h+(storey-deck)/2,7.03,14.04,storey-deck,1.54,colour,30)
   slab(offset,h+storey-deck/2,7.32,14.66,deck,2.13,lime)
   slab(offset,h+storey-.025,7.32,14.73,.071,2.17,trim)
   opening(offset-3.36,h,7.8,3.745,2.26,s+j)
   opening(offset+2.48,h,7.8,j%2?3.4:2.66,1.53,s+j+3)
   rail(0,h,9.96,19.95)
   pot(3.286+offset,h,9.378,s%2?concrete:0x945f46)
   if(j%2===0){
     slab(-1.2,h+.349,9.024,2.32,.696,.85,0x83634d)
     slab(-1.2,h+.718,9.024,2.43,.089,.916,lime)
   }
 }
 box(0,3.5*storey-.128,0,12.52,storey-deck,12.52,colour,30)
 box(0,4*storey-deck/2,0,12.62,deck,12.62,lime)
 box(0,4*storey+.044,0,12.16,.093,12.16,0x72735c,32)
 for(const [r,h] of [[10,3*storey],[6.31,4*storey+.09]]){
   model.dachformen?.platte(id,p(-r,h,-r),p(r,h,-r),p(r,h,r),p(-r,h,r))
 }
 model.dachformen?.sperre(...p(1,4*storey+.87,-.72),3.32,3.85,-a)
 box(1,4*storey+.39,-.72,3.17,.69,3.71,concrete,37)
 box(1,4*storey+.79,-.72,3.32,.152,3.85,trim)
 function entrance(){
   box(0,1.349,(recess+5.5)/2,3.68,2.698,recess-5.5,colour,30)
   box(0,1.263,7.872,3.68,2.526,.154,trim)
   box(0,1.156,8.01,1.436,2.312,.146,glass,3)
   for(const n of [-1,1]){
     box(n*1.3,1.238,7.964,.932,2.248,.061,glass,3)
     box(n*1.44,2.631,8.928,.083,.077,1.86,0xe7e0c3)
     box(n*1.3,.99,8.066,.814,.574,.211,0x7a776e)
     for(let i=0;i<4;i++)box(n*1.3,.84+i*.122,8.188,.647,.031,.034,trim)
   }
   box(.55,1.056,8.132,.061,.814,.104,lime)
   box(0,.039,8.24,2.158,.078,.824,concrete)
   setNumber({k,model,f:{dx:b.dx,dz:b.dz,len:3.68},free:()=>true,
     p:(u,h,v)=>p(u-1.84,h-y,v+7.905),
     box:(u,h,v,...args)=>box(u-1.84,h-y,v+7.905,...args),
     poster:(uv,u,h,v,w,t)=>k.poster(uv,...p(u-1.84,h-y,v+7.905),w,t,-a)
   },id,1.84,y,1.46,true)
 }
 ;(model.frilo??=[]).push({id,nr,deck,loggias:12,terraces:2,clear:storey-deck-2.265-.068-.077})
 return true
}
