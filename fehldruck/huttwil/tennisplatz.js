// Bäch. Drei gegeneinander versetzte Sandplätze. Ecken, Linienachsen,
// Zugänge und Lichtmasten aus SWISSIMAGE 2024 ©swisstopo.
// Die Aussenlinien werden direkt in die Bodenkacheln gezeichnet.
const ox=-1365.51,oz=-39.14,angle=-.5237
const c=Math.cos(angle),s=Math.sin(angle)
const at=(u,v)=>[ox+c*u-s*v,oz+s*u+c*v]
const courts=[[8.79,18.32],[24.36,18.28],[42.842,39.44]]
const ring=(l,t,r,b)=>[...at(l,t),...at(r,t),...at(r,b),...at(l,b)]
export const clay=[
 {type:'court',rings:[ring(0,0,33.65,36.51)]},
 {type:'court',rings:[ring(33.65,21.35,51.92,57.82)]}
]
export function byCourt(x,z,r){
 if(x< -1366-r||x> -1291+r||z< -58-r||z> -5+r)return false
 const u=(x-ox)*c+(z-oz)*s,v=(z-oz)*c-(x-ox)*s
 return u> -r&&u<33.65+r&&v> -r&&v<36.51+r||
        u>33.65-r&&u<51.92+r&&v>21.35-r&&v<57.82+r
}
export function drawClay(ctx,x,z,len){
 if(x> -1291||x+len< -1366||z> -5||z+len< -58)return
 ctx.save()
 ctx.translate(ox,oz)
 ctx.rotate(angle)
 ctx.lineWidth=.094
 ctx.strokeStyle='#fff1d4'
 for(const [u,v] of courts){
   ctx.strokeRect(u-5.485,v-11.885,10.97,23.77)
   ctx.strokeRect(u-4.115,v-11.885,8.23,23.77)
   ctx.beginPath()
   for(const a of [-6.4,6.4]){
     ctx.moveTo(u-4.115,v+a)
     ctx.lineTo(u+4.115,v+a)
   }
   ctx.moveTo(u,v-6.4);ctx.lineTo(u,v+6.4)
   ctx.stroke()
 }
 ctx.restore()
}

export function tennisGround({ground,height,kit:k}){
 const steel=0x46564d,net=0x34423d,chalk=0xebeadd
 const base=(u,v)=>height(...at(u,v))
 const pt=(u,v,h)=>{
   const [x,z]=at(u,v)
   return [x,base(u,v)+h,z]
 }
 for(const [u,v] of courts){
   for(const a of [-6.396,6.396])k.cyl(...pt(u+a,v,.498),.086,1.169,.086,steel,6)
   // Der Gurt zieht die Mitte des Netzes rund 15 cm nach unten.
   const band=t=>.914+.156*(t/6.396)**2
   for(let j=-6;j<6;j++){
     const a=1.066*j,b=a+1.066
     for(let i=1;i<=8;i++)k.wire(...pt(u+a,v,band(a)*i/8),...pt(u+b,v,band(b)*i/8),
         i===8?.052:.017,i===8?chalk:net,'box')
   }
   for(let j=-40;j<=40;j++){
     const a=.1599*j
     k.box(...pt(u+a,v,band(a)/2),j===0?.046:.013,band(a),.019,j===0?chalk:net,0,0,-angle)
   }
   ground.block(ring(u-6.415,v-.05,u+6.415,v+.05))
 }
 // Kurze freie Passagen beim Klubhaus und zwischen den Spielfeldern.
 function fence(u,v,m,n){
   const len=Math.hypot(m-u,n-v),r=Math.ceil(len/3.451)
   const point=(i,h)=>pt(u+(m-u)*i/r,v+(n-v)*i/r,h)
   for(let i=0;i<=r;i++){
     k.cyl(...point(i,1.415),.081,3.142,.081,steel,6)
     if(!i)continue
     for(const h of [.14,.518,1.045,1.551,2.09,2.582,2.94])
       k.wire(...point(i-1,h),...point(i,h),h===2.94?.048:.019,steel)
     for(let j=1;j<9;j++){
       const slot=i-j/9
       k.wire(...point(slot,.138),...point(slot,2.941),.012,net)
     }
   }
   ground.block(ring(Math.min(u,m)-.052,Math.min(v,n)-.052,Math.max(u,m)+.052,Math.max(v,n)+.052))
 }
 fence(0,0,33.65,0);fence(0,0,0,36.51)
 fence(0,36.51,15.208,36.51);fence(16.692,36.51,32.16,36.51)
 fence(33.65,0,33.65,30.24);fence(33.65,31.72,33.65,34.44)
 fence(33.65,21.35,51.92,21.35);fence(51.92,21.35,51.92,57.82)
 fence(51.92,57.82,33.65,57.82);fence(33.65,57.82,33.65,38.17)
 for(const [u,v] of [[.18,17.79],[33.49,9.441],[33.49,29.963]]){
   k.cyl(...pt(u,v,4.41),.169,9.03,.169,steel,6)
   k.box(...pt(u,v,8.825),.218,.147,1.775,steel,6,0,-angle)
   for(const sign of [-1,1]){
     k.box(...pt(u,v+sign*.594,8.673),.712,.271,.544,steel,6,0,-angle)
     k.box(...pt(u,v+sign*.594,8.524),.636,.056,.469,chalk,12,0,-angle)
   }
   ground.post(...at(u,v),.124)
 }
}
