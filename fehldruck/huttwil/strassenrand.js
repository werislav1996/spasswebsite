// Ergänzungen auf schmalen freien Gartenstreifen an der vermessenen
// Strassenkante. Es liegt kein amtliches Inventar der einzelnen Geräte vor.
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
   if(kasten){
     const farbe=[0x838d87,0x737f71,0x6a756a,0x888a82][seed>>>9&3]
     const h=.83+(seed>>>12&3)*.081
     box(0,.047,0,.89,.301,.463,0x969380,3)
     box(0,.185+h/2,0,.829,h,.383,deckel)
     box(0,.196+h,0,.873,.058,.413,farbe,6)
     for(const i of [-1,1]){
       const u=i*.205
       box(u,.185+h/2,-.197,.401,h-.027,.036,farbe)
       box(u,.185+h/2,.195,.402,h-.027,.025,farbe)
       for(let j=0;j<4;j++)box(u,.286+j*.044,-.22,.271,.017,.023,deckel)
       box(i*.044,.136+h*.58,-.226,.038,.143,.036,deckel)
       box(i*.044,.164+h*.58,-.25,.022,.045,.016,metall,6)
     }
     box(-.293,h+.07,-.218,.123,.057,.016,0xeee8cf)
     box(-.293,h+.07,-.229,.078,.021,.009,deckel)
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
   items.push({x:X,z:Z,dx,dz,kasten,ring})
 }
 return items
}
