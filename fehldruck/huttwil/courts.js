// Vorbauten mit passender Wandflucht, Form und Höhe aus plots.py.
// Das Raster gibt die äusserste sichtbare Oberfläche wieder. Die Geschosse,
// das Geländer und die Einrichtung sind Annäherungen im FEHLDRUCK-Stil.
import {landings} from './roofsurvey.js'
import {paneMode} from './windowstyles.js'
import {blooms} from './fronts.js'

export const hasBalcony=id=>landings.has(id)
const metals=[0x304743,0x443d3c,0x58605e,0x6b3d34,0x414e5d,0x766556]
const pots=[0x9e5035,0x8b7059,0x776455,0x804b32]
const fabric=[0xe5dbb2,0xe4ad47,0xa83835,0x34817a,0xf1e9cd]
const trim=0xe7dbc2

function rails(s,u,y,w,d,id){
 const {box}=s,ink=metals[id%metals.length],wood=id%5<2
 const span=w/2-.055,colour=wood?(id%2?0x815038:0x724636):ink
 box(u,y-.108,d/2,w,.216,d+.018,id%3===1?0xb9ae98:0x938e80,5)
 box(u,y-.116,d+.02,w+.04,.17,.053,id%4?0xcebea6:ink)
 box(u,y+.985,d-.054,w,.068,.074,ink)
 box(u,y+.117,d-.054,w,.061,.065,ink)
 for(const side of [-1,1]){
   const x=u+side*span
   box(x,y+.50,d-.057,.076,1.005,.082,ink)
   box(x,y+.985,d*.5,.074,.068,d,ink)
   box(x,y+.117,d*.5,.054,.061,d,ink)
   if(wood)box(x,y+.53,d*.5,.066,.707,d-.11,colour,19)
   else for(let j=.21;j<d-.13;j+=.165)box(x,y+.541,j,.029,.851,.029,ink)
   box(u+side*w*.33,y-.241,d*.34,.11,.142,d*.68,ink)
 }
 if(wood){
   box(u,y+.53,d-.055,w-.16,.707,.076,colour,19)
   for(let j=-1;j<=1;j++)box(u+j*w*.28,y+.5,d-.01,.09,.84,.045,ink)
 }else{
   const n=Math.ceil(w/.164)
   for(let j=1;j<n;j++)box(u-span+2*span*j/n,y+.55,d-.052,j%8?.026:.053,.85,.031,ink)
 }
}

function planter(s,u,y,v,w,key){
 s.box(u,y+.10,v,w,.201,.213,pots[key%4],19)
 s.box(u,y+.17,v,w+.031,.049,.24,0x9a6b53)
 s.poster(blooms(s.k,key%3===1),u,y+.258,v+.115,w*1.095,.444)
}

function balconyDoor(s,axis,centre,span,level,id,lowest){
 const {f,box}=s
 // Ist die Fensterachse sehr nahe am Geländer, rückt der Türflügel
 // nach innen. Ein festes Seitenlicht füllt die bisherige Öffnung.
 const wide=f.treatment>=3072&&Math.abs(axis-centre)+1.02<=span*.5&&s.clear(axis,.96)>level+2.16
 // Bei niedrigem Dach zuerst die Achse zur Mitte verlegen. Die Balkonhöhe
 // ist im Höhenmodell nur geschätzt. Eine Korrektur bis 28 cm bleibt
 // möglich, wenn auch unter der Platte genügend Raum zum Gehen bleibt.
 let best
 for(const [pivot,w] of [[axis,wide?1.65:1.12],[centre,.97],[centre-.37,.97],[centre+.37,.97]]){
   const reach=(span-w)/2-.171,u=centre+Math.max(-reach,Math.min(reach,pivot-centre))
   const frame=.5*(u+pivot),width=w+.27+Math.abs(u-pivot)
   const top=s.clear(frame,width/2)
   const y=Math.min(level,top-2.126),offset=level-y
   const cost=offset+Math.abs(pivot-axis)*.07
   if(offset>.28||y<lowest+2.42||best&&best.cost<=cost)continue
   best={u,w,frame,width,top,y,cost,pivot}
   if(!cost)break
 }
 if(!best)return
 const {u,w,frame,width,top,y,pivot}=best
 const tall=Math.min(2.42,.5*f.floor+Math.min(f.floor*.285,.89),top-y-.11)
 if(tall<2.01)return
 box(frame,y+tall*.5,.045,width,tall+.15,.108,trim)
 if(Math.abs(pivot-u)>.185){
   const pane=Math.abs(pivot-u)-.067
   box(frame+Math.sign(pivot-u)*(w+.063)/2,y+tall*.5,.119,pane,tall-.055,.052,0x435a62)
 }
 box(u,y+tall*.5,.119,w,tall-.055,.052,0x374d5d,paneMode(id+u*330+y*95,wide?3:2))
 box(u,y+.131,.153,w,.135,.038,trim)
 box(u+w*.09,y+1.076,.177,.061,.221,.059,0x4a443d)
 box(u,y+.062,.193,w+.22,.084,.21,0xada593,5)
 const door={u,y,w,h:tall,offset:u-centre,lintel:top-y-tall}
 ;(s.balconyDoors??=[]).push(door)
 return door
}

export function attachBalconies(model,id,walls){
 for(const [x,z,dx,dz,width,depth,h] of landings.get(id)??[]){
   const s=walls.find(({f})=>{
     const u=(x-f.x)*f.dx+(z-f.z)*f.dz
     return f.dx*dx+f.dz*dz>.998&&Math.abs((z-f.z)*f.dx-(x-f.x)*f.dz)<.115&&u>=.9&&u<=f.len-.9
   })
   if(!s)continue
   const {f,at,free,box}=s,u=(x-f.x)*f.dx+(z-f.z)*f.dz
   const w=Math.min(width,2*Math.min(u,f.len-u)-.067),d=depth
   if(w<2.03)continue
   const front=at(u,d),end=s.eave(u,w*.46),limit=Math.min(end-1.92,front+h+.59)
   const axis=(Math.floor((u+(f.shift??0))/f.pitch)+.5)*f.pitch-(f.shift??0)
   const lowest=Math.max(...[-.46,0,.46].flatMap(k=>[at(u+w*k,.35),at(u+w*k,d)]))
   if([-.45,0,.45].some(k=>!free(u+w*k,d-.11,.11)))continue
   for(let j=1;j<=5;j++){
     const level=f.h+j*f.floor+.032
     if(level>limit)break
     if(level<lowest+2.42)continue
     const door=balconyDoor(s,axis,u,w,level,id,lowest)
     if(!door)continue
     const y=door.y
     rails(s,u,y,w,d,id)
     const key=Math.abs(id+j*17)
     if(key%5!==0){
       const count=Math.min(3,Math.max(1,Math.floor(w/1.75)))
       for(let k=0;k<count;k++){
         if(count>1&&(k+key)%4===0)continue
         planter(s,u+((k+.5)/count-.5)*w,y+.675,d+.084,Math.min(w/count-.36,1.23),key+k)
       }
     }
     if(key%4===1&&w>3.2&&y+2.55<end){
       // Geneigte Markise mit Stoffkante und seitlichen Gelenkarmen.
       const v=Math.min(d*.71,1.35),wide=w*.87
       box(u,y+2.28,v*.5,wide,.057,v*1.04,fabric[key%5],0,.25)
       box(u,y+2.237-v*.127,v,wide,.159,.047,fabric[key%5])
       for(const t of [-1,1])box(u+t*wide*.43,y+2.216,v*.48,.044,.054,v,trim,0,.25)
     }
     ;(model.balconies??=[]).push({id,x,z,y,w,d,clear:y-lowest,door})
   }
 }
}

// Private Sitzplätze sind flache, befestigte Stellen mit einer offenen
// Gartenseite. Für Tisch und Stühle bleibt die Seite zum Haus frei.
export function gardenSeats({ground,ways,kit:k,height}){
 const seats=[]
 for(const [id,x,z,dx,dz,w,d] of ways.land.patios??[]){
   const a=-Math.atan2(dz,dx)
   const pos=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
   const floor=(u,v)=>height(...pos(u,v))
   const clear=(u,v)=>{
     const p=pos(u,v)
     return !ground.occupied(...p,.22)&&['yard','garden','patio'].includes(ways.cover(...p))
   }
   const v=d*.59,y=floor(0,v)
   if([-1.29,0,1.29].some(t=>!clear(t,v)||!clear(t,d-.34)||Math.abs(floor(t,v)-y)>.157))continue
   const box=(u,h,t,b,r,l,c,m=0)=>k.box(x+dx*u-dz*t,h,z+dz*u+dx*t,b,r,l,c,m,0,a)
   const style=(id^(id>>>7))&3,metal=metals[id%6],wood=id%2?0xa4794f:0xd2bc91
   const cloth=fabric[(id>>>2)%5],bench=style===1,round=style===0
   const [X,Z]=pos(0,v),span=bench?.605:.375
   if(round){
     k.cyl(X,y+.725,Z,.917,.07,.917,trim)
     k.cyl(X,y+.33,Z,.094,.75,.094,metal)
     k.cyl(X,y+.045,Z,.51,.065,.51,metal)
   }else{
     for(const u of [-.39,.39])for(const t of [-1,1])
       box(u,y+.29,v+t*(span-.11),.059,.836,.056,metal)
     if(style===2)box(0,y+.73,v,1.26,.063,span*2,0xe1d6be)
     else for(let j=-2;j<=2;j++)box(0,y+.732,v+j*span*.4,1.23,.064,span*.4-.009,wood)
   }
   for(const side of [-1,1]){
     const s=side*(round?.82:.96),h=floor(s,v)
     for(const r of [-.19,.19])for(const t of [-1,1])
       box(s+r,h+.175,v+t*(span-.176),.047,.55,.044,metal)
     if(bench){
       for(let j=-1;j<=1;j++)box(s+j*.15,h+.442,v,.14,.083,span*2,wood)
       box(s,h+.309,v,.073,.124,1.,metal)
     }else{
       const c=style===3?wood:cloth
       box(s,h+.446,v,.49,.075,.52,c)
       for(const t of [-.202,.202])box(s+.218*side,h+.66,v+t,.042,.473,.043,metal)
       if(round)box(s+.218*side,h+.758,v,.064,.24,.492,c)
       else for(let j=0;j<3;j++)box(s+.225*side,h+.588+j*.129,v,.055,.116,.478,c)
       if(style===2)for(const t of [-.249,.249])box(s,h+.647,v+t,.527,.045,.061,metal)
     }
   }
   const pot=(id%2?-1:1)*(w*.5-.34),pv=d-.351
   if(clear(pot,pv)&&(Math.abs(pot)>1.53||pv-v>span+.27)){
     const level=floor(pot,pv),[px,pz]=pos(pot,pv)
     if(style%2){
       k.cyl(px,level+.206,pz,.485,.478,.485,pots[id%4])
       k.cyl(px,level+.432,pz,.554,.089,.554,0xac7151)
       for(const t of [-.124,0,.124])k.ell(px+dx*t,level+.654-Math.abs(t),pz+dz*t,.345,.551,.316,0x568040,32)
     }else{
       box(pot,level+.183,pv,.573,.432,.435,pots[id%4])
       box(pot,level+.351,pv,.62,.087,.49,wood)
       for(const angle of [a,a+Math.PI/2])k.poster(blooms(k,round),px,level+.524,pz,.74,.56,angle)
     }
     ground.post(px,pz,.252)
   }
   if(!hasBalcony(id)&&id%5===2&&![191751631,191751711,191751712].includes(id)){
     const size=Math.min(2.38,d*.8,w*.72)
     k.cyl(X,y+1.62,Z,.049,1.817,.049,metal)
     k.shaft(X,y+2.311,Z,size,.421,size,cloth)
     k.cyl(X,y+2.1,Z,size,.101,size,cloth)
     k.cyl(X,y+2.536,Z,size*.106,.089,size*.106,metal)
     for(let j=0;j<8;j++){
       const angle=j*Math.PI/4,sx=Math.cos(angle)*size,sz=Math.sin(angle)*size
       k.wire(X+.05*sx,y+2.524,Z+.05*sz,X+.5*sx,y+2.102,Z+.5*sz,.019,trim)
     }
   }else if(style===2){
     k.cyl(X,y+.92,Z,.137,.319,.137,0x336357)
     for(const side of [-1,1]){
       const [xx,zz]=pos(.32*side,v+.13)
       k.cyl(xx,y+.818,zz,.108,.12,.108,trim)
     }
   }else{
     k.cyl(X,y+.85,Z,.171,.18,.171,pots[id%4])
     k.ell(X,y+.97,Z,.202,.156,.202,0x648441,32)
   }
   ground.block([pos(-1.21,v-span),pos(1.21,v-span),pos(1.21,v+span),pos(-1.21,v+span)].flat())
   seats.push({id,x:X,z:Z})
 }
 return seats
}
