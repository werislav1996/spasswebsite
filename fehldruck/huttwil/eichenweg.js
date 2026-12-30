// Eichenweg. Die strassenseitigen Kanten der drei in den Hang gebauten
// Garagen sind in der Berner AV in je 3 m breite Abschnitte geteilt.
// Unterkante ab Fahrbahn, Oberkante aus den Höhen der Gärten darüber.
// Torfüllungen und Bepflanzung sind frei nachempfunden.
const rows=[
 [502117109,883.29,90.47,886.55,98.85,3,15.12,15.16,0x777468],
 [502117108,888.84,104.85,898.59,130.01,9,15.29,16.03,0x596465],
 [502117107,898.67,136.46,899.88,160.42,8,16.43,17.18,0x716559]
].map(([id,x,z,X,Z,n,h,H,colour])=>{
 const len=Math.hypot(X-x,Z-z),dx=(X-x)/len,dz=(Z-z)/len
 const p=(u,v)=>[x+u*dx-v*dz,z+u*dz+v*dx]
 const roof=u=>h+(H-h)*u/len
 return {id,x,z,dx,dz,len,n,p,roof,colour}
})

export function byGarage(x,z,reach=.45){
 if(x<879||x>904||z<89||z>162)return false
 return rows.some(r=>{
   const u=(x-r.x)*r.dx+(z-r.z)*r.dz,v=(z-r.z)*r.dx-(x-r.x)*r.dz
   return u> -reach&&u<r.len+reach&&v> -1.24-reach&&v<1.34+reach
 })
}

export function garageGrade(edits,height){
 for(const {x,z,dx,dz,len,p,roof} of rows){
   for(let a=Math.floor(x-5);a<=x+len*dx+5;a++)for(let b=Math.floor(z-3);b<=z+len*dz+3;b++){
     const u=(a-x)*dx+(b-z)*dz,v=(b-z)*dx-(a-x)*dz
     if(u< -1.36||u>len+1.36||v< -2.48||v>3.1)continue
     const drive=height(...p(u,2.48))+.018*(2.48-v)
     const target=v>=-1.35?Math.min(roof(u)+.026,drive):Math.min(roof(u)+.035,height(a,b))
     edits.set(a*8192+b,{a,b,weight:1,target})
   }
 }
}

export function garageSurfaces(){
 const parts=[]
 for(const {p,len} of rows){
   const strip=(a,b)=>[...p(0,a),...p(len,a),...p(len,b),...p(0,b)]
   parts.push({type:'garden',rings:[strip(-5.65,-.01)]},
      {type:'yard',surface:'drive',rings:[strip(-.01,1.83)]})
 }
 return parts
}

export function garagen({ground,kit:k,height}){
 const frame=0x444338,stone=0xa39d8e,lip=0xc4baa6
 ground.garages=new Map()
 for(const {id,dx,dz,len,n,p,roof,colour} of rows){
   const gates=[]
   ground.garages.set(id,gates)
   const yaw=-Math.atan2(dz,dx),w=len/n
   const box=(u,y,v,W,H,D,t,m=0)=>{
     const [x,z]=p(u,v)
     k.box(x,y,z,W,H,D,t,m,0,yaw)
   }
   const ring=[...p(0,.25),...p(len,.25),...p(len,-2.25),...p(0,-2.25)]
   ground.block(ring)
   for(let i=0;i<n;i++){
     const u=(i+.5)*w,y=height(...p(u,.32)),top=roof(u),h=top-y
     const door=Math.min(2.27,h-.416)
     box(u,y+h*.5-.31,-1.46,w+.015,h+.62,2.926,stone,37)
     box(u,top-.095,-1.373,w+.02,.239,3.186,lip,5)
     box(u,top-.28,.064,w+.024,.099,.147,frame)
     // Schmale Grasnarbe über dem Tor, auf der Gartenseite ins
     // Höhenraster eingelassen. Die Betonstirn behält ihre Stärke.
     box(u,top+.028,-1.674,w+.019,.092,3.38,i%3?0x748d45:0x839551,32)
     box(u,y+door/2-.085,.038,w-.16,door+.274,.117,frame)
     const tone=i%4===1?0x797b70:colour
     for(let j=0;j<6;j++)box(u,y+door*(j+.5)/6,.12,w-.304,door/6-.017,.071,tone)
     if(i%3!==0)for(let j=-1;j<=1;j++){
       box(u+.75*j,y+door*.887,.16,.59,.218,.029,frame)
       box(u+.75*j,y+door*.887,.181,.522,.15,.021,0x748789,3)
     }
     box(u,y+.938,.183,.226,.067,.054,0x282b2d)
     box(u,y+door+.206,.102,.463,.121,.136,lip)
     box(u,y+.008,.226,w-.146,.106,.365,0x857b6c)
     if(i===0||i===n-1){
       const end=i===0?.058:len-.058
       box(end,y+h/2-.14,-1.701,.133,h+.32,3.611,stone,37)
       box(end,y+h/2,.167,.073,h,.094,0x515550)
     }
     if((id+i)%4!==1){
       const edge=top+.058
       for(let j=-1;j<=1;j++)k.ell(...at(u+j*.846,edge+.309,-.683),1.28,.72+.063*((i+j+3)%4),.82,
         [0x58693a,0x657843,0x6c803f][(i+j+3)%3],32)
     }
     gates.push({centre:p(u,.32),y,top,door})
   }
   function at(u,y,v){const [x,z]=p(u,v);return [x,y,z]}
 }
}
