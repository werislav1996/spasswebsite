// Amtliche Strassenachsen ©swisstopo, Distanz ab dem Brunnenplatz.
// Kurven, Abzweige und unterbrochene Segmente bleiben getrennte Linien.
const centre=[199.1,-126.2]
const length=(x,z)=>Math.hypot(x-centre[0],z-centre[1])
const clamp=t=>Math.max(0,Math.min(1,t))
function project({x,z,dx,dz,len},X,Z){
 const u=len*clamp(((X-x)*dx+(Z-z)*dz)/len)
 return Math.hypot(X-x-dx*u,Z-z-dz*u)
}

export function streets(ways,floor,height){
 const edges=[],list=[]
 for(const {name,lines} of ways.land.streets){
   let distance=Infinity
   const chain=[]
   for(const line of lines){
     const forward=length(line[0],line[1])<=length(line.at(-2),line.at(-1))
     let along=0
     for(let i=forward?0:line.length-2;i>=0&&i<line.length-1;i+=forward?2:-2){
       const j=i+(forward?2:-2)
       if(j<0||j>=line.length)break
       const x=line[i],z=line[i+1],a=line[j]-x,b=line[j+1]-z,len=Math.hypot(a,b)
       if(len<.02)continue
       const edge={name,x,z,dx:a/len,dz:b/len,len,along}
       distance=Math.min(distance,project(edge,...centre))
       chain.push(edge);edges.push(edge)
       along+=len
     }
   }
   const candidates=[]
   for(const {x,z,dx,dz,len,along} of chain){
     const n=Math.max(1,Math.ceil(len/9))
     for(let j=0;j<n;j++){
       const t=len*(j+.5)/n,X=x+dx*t,Z=z+dz*t
       if(!floor.inside(X,Z))continue
       let visible=0
       for(const d of [2,5,9,16,23,32]){
         if(floor.occupied(X+dx*d,Z+dz*d,.58))break
         visible=d
       }
       const kind=ways.cover(X,Z)
       const street=kind==='road'||kind==='path'||kind==='walk'
       const score=length(X,Z)*.19+Math.max(0,18-along-t)*.85-visible*.88+(street?0:180)
       candidates.push({x:X,z:Z,dx,dz,score})
     }
   }
   candidates.sort((a,b)=>a.score-b.score)
   let site
   for(const offset of [0,1,-1,2,-2,3,-3]){
     const c=candidates.find(({x,z,dx,dz})=>floor.valid(x-offset*dz,z+offset*dx))
     if(!c)continue
     const x=c.x-offset*c.dz,z=c.z+offset*c.dx
     const slope=height?Math.atan2(height(x+c.dx*12,z+c.dz*12)-height(x,z),12):0
     site={x,z,yaw:Math.atan2(c.dx,-c.dz),pitch:.046+Math.max(-.16,Math.min(.16,slope))}
     break
   }
   if(site)list.push({name,lines,site,distance,candidates})
 }
 list.sort((a,b)=>a.distance-b.distance||a.name.localeCompare(b.name,'de-CH'))
 // Nächster Strassenname auch zwischen zwei Sprungpunkten.
 function nearest(x,z){
   let best=21,name=''
   for(const edge of edges){
     if(Math.abs(x-edge.x)>edge.len+best||Math.abs(z-edge.z)>edge.len+best)continue
     const d=project(edge,x,z)
     if(d<best){best=d;name=edge.name}
   }
   return name
 }
 return {list,nearest}
}

export function streetSigns({ground,kit:k,height,ways},list){
 const posts=[]
 for(const {name,candidates,site} of list){
   if(['Brunnenplatz','Bahnhofstrasse','Marktgasse'].includes(name))continue
   let found=false
   for(const c of candidates){
     if(found)break
     const {x,z,dx,dz}=c
     if(ways.cover(x,z)!=='road')continue
     for(const side of [1,-1]){
       for(let v=1.6;v<8.4;v+=.28){
         const X=x-side*dz*v,Z=z+side*dx*v
         const cover=ways.cover(X,Z)
         if(cover==='road'||cover==='island')continue
         if(!['walk','garden','field','paved','yard'].includes(cover))break
         if(v<2.5||ground.occupied(X,Z,.76)||posts.some(p=>Math.hypot(p.x-X,p.z-Z)<12))continue
         if(Math.hypot(X-site.x,Z-site.z)<1.8)continue
         const a=-Math.atan2(dz,dx),w=Math.min(2.46,.24+.104*name.length),y=height(X,Z)
         k.cyl(X,y+1.32,Z,.067,2.72,.067,0x676862)
         k.cyl(X,y+.17,Z,.138,.42,.138,0x394341)
         k.box(X,y+2.48,Z,w,.334,.085,0xf9f4d9,0,0,a)
         for(const sign of [-1,1])k.sign(name,X-sign*.05*dz,y+2.48,Z+sign*.05*dx,
           w-.045,.292,a+(sign<0?Math.PI:0),0xfff6e4,0x203e5d)
         posts.push({x:X,z:Z})
         ground.post(X,Z,.075)
         found=true;break
       }
       if(found)break
     }
   }
 }
 return posts
}

export function streetWalk(controls,list,plan,go){
 const select=controls.querySelector('select')
 const back=controls.querySelector('[data-back]'),next=controls.querySelector('[data-next]')
 const destination=controls.querySelector('[data-visit]')
 for(const [i,{name}] of list.entries()){
   select.append(new Option(String(i+1).padStart(2,'0')+' · '+name,String(i)))
 }
 const current=()=>list[select.selectedIndex]
 let visited=false
 function jump(){
   visited=true
   const p=current().site
   go(p.x,p.z,p)
 }
 function show(){
   const {name,lines,site}=current()
   plan.showFront({...site,lines,width:0,dx:0,dz:0},name.toUpperCase(),jump)
 }
 function cycle(n,instant){
   if(instant&&!visited&&n>0)return jump()
   select.selectedIndex=(select.selectedIndex+n+list.length)%list.length
   if(instant)jump()
   else show()
 }
 back.onclick=()=>cycle(-1,false)
 next.onclick=()=>cycle(1,false)
 select.onchange=show
 destination.onclick=jump
 return n=>cycle(n,true)
}
