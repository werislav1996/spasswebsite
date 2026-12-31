// Ergänzungen auf schmalen freien Gartenstreifen an der vermessenen
// Strassenkante. Es liegt kein amtliches Inventar der einzelnen Geräte vor.
function warnung(k){
 return k.stamp('Huttwil · Spannung',1,(g,w,h)=>{
   g.fillStyle='#dbdbca'
   g.fillRect(0,0,w,h)
   g.fillStyle='#181910'
   g.beginPath();g.moveTo(w*.5,h*.02);g.lineTo(w*.99,h*.924)
   g.lineTo(w*.01,h*.924);g.closePath();g.fill()
   g.fillStyle='#f1c523'
   g.beginPath();g.moveTo(w*.5,h*.132);g.lineTo(w*.907,h*.874)
   g.lineTo(w*.093,h*.874);g.closePath();g.fill()
   g.fillStyle='#272a1f'
   g.beginPath();g.moveTo(w*.55,h*.254);g.lineTo(w*.341,h*.57)
   g.lineTo(w*.49,h*.57);g.lineTo(w*.432,h*.79);g.lineTo(w*.647,h*.476)
   g.lineTo(w*.484,h*.476);g.lineTo(w*.612,h*.254);g.closePath();g.fill()
 },48)
}
export function strassenrand({edges,ways,ground,height,footEdge,kit:k,trees}){
 const items=[]
 const deckel=0x404843,metall=0x949c96
 for(const {x,z,dx,dz,len,kind,bed} of edges){
   if(kind!==0||bed||len<.86||x> -521&&x<500&&z> -312&&z< -85)continue
   const seed=(Math.imul(Math.round(x*100),5032171)^Math.imul(Math.round(z*100),924931))>>>0
   if(seed%12)continue
   const kasten=!!((seed>>4)&1),a=-Math.atan2(dz,dx)
   const X=x+.5*len*dx-.576*dz,Z=z+.5*len*dz+.576*dx
   const at=(u,v)=>[X+dx*u-dz*v,Z+dz*u+dx*v]
   const frei=(u,v)=>ways.cover(...at(u,v))
   if(!['road','walk'].includes(frei(0,-.98))||frei(0,0)!=='garden')continue
   if(footEdge(X,Z,.53)||ground.occupied(X,Z,.66)||items.some(p=>(X-p.x)**2+(Z-p.z)**2<66**2))continue
   const y=height(X,Z),w=kasten?.456:.293
   const ring=[at(-w,-.255),at(w,-.255),at(w,.255),at(-w,.255)]
   if(ring.some(p=>ways.cover(...p)!=='garden'||Math.abs(y-height(...p))>.084||ground.occupied(...p,.15)))continue
   if(trees.some(([x,z])=>Math.abs(x/4-X)<1.45&&Math.abs(z/4-Z)<1.45))continue
   const pt=(u,h,v)=>[X+dx*u-dz*v,y+h,Z+dz*u+dx*v]
   const box=(u,h,v,W,H,D,c,m=0)=>k.box(...pt(u,h,v),W,H,D,c,m,0,a)
   const rund=(h,b,H,c)=>k.cyl(...pt(0,h,0),b,H,b,c,6)
   const art=kasten?(seed>>>18)%3:undefined
   if(kasten){
     const farbe=[0x838d87,0x737f71,0x6a756a,0x888a82,0x516258,0x96968e][(seed>>>9)%6]
     const h=[.83,.717,1.019][art]+(seed>>>12&3)*.081
     const breit=art===1?.657:.829
     box(0,.047,0,breit+.061,.301,.463,0x969380,3)
     box(0,.185+h/2,0,breit,h,.383,deckel)
     box(0,.196+h,0,breit+.044,.058,.413,farbe,6)
     const n=art===1?1:2,w=breit/n
     for(let i=0;i<n;i++){
       const u=(i-(n-1)*.5)*w
       box(u,.185+h/2,-.197,w-.014,h-.027,.036,farbe)
       box(u,.185+h/2,.195,w-.014,h-.027,.025,farbe)
       const griff=n===1?.214:i===1?.047:-.047
       box(griff,.136+h*.58,-.226,.038,.143,.036,deckel)
       box(griff,.164+h*.58,-.25,.022,.045,.016,metall,6)
       if(art!==1)for(let j=0;j<4;j++){
         const v=art===2?h-.134:.286
         box(u,v+j*.044,-.22,w-.134,.017,.023,deckel)
       }
     }
     if(art===2){
       box(0,.278,-.219,.829,.149,.048,0x555c58)
       for(const d of [-1,1])box(.255*d,.278,-.245,.053,.071,.012,metall)
     }
     const schild=art===2?.7:.81
     box(-breit*.31,h*schild+.116,-.218,.123,.057,.016,0xeee8cf)
     box(-breit*.31,h*schild+.116,-.229,.078,.021,.009,deckel)
     if(art!==0)k.poster(warnung(k),...pt(art===1?-.13:.221,h*.684,-.218),.11,.11,a+Math.PI)
   }else{
     const rot=seed&64?0xb43d30:0x305f89
     rund(.041,.348,.281,0x74776e)
     rund(.167,.256,.092,deckel)
     rund(.513,.192,.653,rot)
     for(const h of [.257,.805])rund(h,.229,.041,metall)
     rund(.904,.23,.164,rot)
     k.ell(...pt(0,.977,0),.243,.113,.242,rot)
     rund(1.032,.094,.062,metall)
     for(const s of [-1,1]){
       k.cyl(...pt(.128*s,.683,0),.152,.158,.152,rot,6,0,a,Math.PI/2)
       k.cyl(...pt(.218*s,.683,0),.183,.072,.183,metall,6,0,a,Math.PI/2)
       box(.258*s,.683,0,.038,.056,.136,deckel)
       k.wire(...pt(.187*s,.62,0),...pt(.122*s,.482,-.037),.011,deckel)
     }
   }
   ground.block(ring.flat())
   items.push({x:X,z:Z,dx,dz,kasten,art,ring})
 }
 return items
}
