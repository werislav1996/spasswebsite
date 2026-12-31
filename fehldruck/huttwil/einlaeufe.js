// Die Strasseneinläufe sind dem Gefälle nachgebildet. Beide Kanten einer
// Einfahrt und die abgesenkten Querungen sollen auch in Kurven frei bleiben.
// Grundlage sind die vermessenen Kanten und die fertige Laufhöhe.
import {freieDeckel} from './strassenbelag.js'

export function einlaeufe(ways,parts,margins,root,base,standing){
 const {cover}=ways
 if(!cover)return []
 const orte=[]
 function rand(x,z,u,v,hoch){
   const l=Math.hypot(u-x,v-z)
   if(l<.9)return
   const dx=(u-x)/l,dz=(v-z)/l
   const n=Math.max(1,Math.floor(l/1.78))
   for(let j=0;j<n;j++){
     const s=(j+.5)*l/n
     const X=x+s*dx,Z=z+s*dz
     const p=(a,b)=>[X+a*dx-b*dz,Z+a*dz+b*dx]
     const y=(a,b)=>base(...p(a,b))
     if(hoch){
       // Kein Einlauf im Seitenast oder dort, wo das Trottoir in die
       // Fahrbahn ausläuft. Der Rost liegt bündig vor der Granitrinne.
       const hochbord=a=>{
         const q=p(a,-.11)
         return cover(...q)==='walk'&&standing(...q)-base(...q)>.069
       }
       if(!hochbord(0)||!hochbord(-.74)||!hochbord(.74))continue
     }else if(cover(...p(0,-.32))!=='garden')continue
     if(cover(...p(-.67,.33))!=='road'||cover(...p(.67,.33))!=='road'||
        cover(...p(0,1.25))!=='road'||cover(...p(0,.12))!=='road')continue
     const h=y(0,.33),innen=y(0,1.25)-h
     if(innen<-.029||innen>.095)continue
     // Mulden vor Längsgefälle, keine Hochpunkte. Bei insgesamt
     // gleichmässiger Neigung den tieferen Rand der Fahrbahn wählen.
     const links=y(-2.12,.33)-h,rechts=y(2.12,.33)-h
     if(Math.max(links,rechts)<-.006||Math.abs(links-rechts)>.62)continue
     const wert=Math.min(.12,Math.min(links,rechts))+.8*innen+.014*(hoch?1:0)
     const [a,b]=p(0,hoch?.33:.372)
     orte.push({x:a,z:b,dx,dz,rost:true,hoch,wert})
   }
 }
 for(const {r,kind,front} of parts)if(kind==='walk'){
   for(let i=0;i<r.length;i+=2)if(front[i/2]){
     const j=(i+2)%r.length
     rand(r[i],r[i+1],r[j],r[j+1],true)
   }
 }
 for(const {x,z,u,v,drive,verge} of margins)if(!drive&&!verge)rand(u,v,x,z,false)

 // Die Farbflächen sind jetzt vollständig. Die Prüfung sperrt auch
 // Verkehrszeichen, die nur eine Ecke des rechteckigen Rahmens treffen.
 const deckel=ways.belag?.deckel??[]
 const raster=new Map(),stelle=(x,z)=>Math.floor(x/32)*4096+Math.floor(z/32)
 const roste=[]
 for(const e of freieDeckel(orte,root,base,standing).sort((a,b)=>b.wert-a.wert)){
   const {x,z,dx,dz}=e
   const gruppe=raster.get(stelle(x,z))
   if(gruppe?.some(g=>(x-g.x)**2+(z-g.z)**2<(dx*g.dx+dz*g.dz>.32?28:11)**2))continue
   if(deckel.some(g=>Math.abs(g.x-x)<.94&&Math.abs(g.z-z)<.94))continue
   let passt=true
   for(const a of [-.324,0,.324])for(const b of [-.145,.145]){
     const u=x+a*dx-b*dz,v=z+a*dz+b*dx
     if(cover(u,v)!=='road'||standing(u,v)!==base(u,v))passt=false
   }
   if(!passt)continue
   roste.push(e)
   const k=stelle(x,z)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const key=k+4096*i+j
     if(!raster.has(key))raster.set(key,[])
     raster.get(key).push(e)
   }
 }
 return roste
}

export function einlauf(out,{x,z,dx,dz,hoch},base,tile,quad){
 const p=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
 const platte=(ziel,a,b,l,r,dy)=>{
   tile([p(a,l),p(b,l),p(b,r),p(a,r)],ziel,(x,z)=>base(x,z)+dy)
 }
 // Rahmen und Gussschlitze werden mit dem ALTI-Raster geschnitten.
 // Der äussere Betonkragen reicht auf allen vier Seiten unter den Belag.
 const w=hoch?.319:.288,d=.143
 tile([p(-w,-d),p(w,-d),p(w,d),p(-w,d)],poly=>{
   for(let i=0,j=poly.length-1;i<poly.length;j=i++){
     const [a,b]=poly[j],[u,v]=poly[i],s=(a+u)*.5-x,t=(b+v)*.5-z
     if(Math.abs(dx*s+dz*t)<w-.00001&&Math.abs(dx*t-dz*s)<d-.00001)continue
     const h=base(a,b),k=base(u,v)
     quad(out.side,[a,h+.013,b],[u,k+.013,v],[u,k-.029,v],[a,h-.029,b])
   }
   return out.side
 },(x,z)=>base(x,z)+.013)
 platte(out.drain,-w+.026,w-.026,-.121,.121,.016)
 const n=hoch?5:4
 for(let i=-n;i<=n;i++){
   const t=i*(w-.075)/n
   platte(out.side,t-.011,t+.011,-.104,.104,.019)
 }
 platte(out.side,-w+.043,w-.043,-.014,.014,.019)
}
