import {glasshouses} from './valleyBuildings.js'

// Die Dachhaut der Häuser bleibt die gemeinsame Quelle für Bild und Bewegung.
// Abweichende Staffelgeschosse und hohe Aufbauten meldet der Modellbau direkt.
export function dachformen(){
 const platten=new Map(),teile=[]
 function platte(id,a,b,c,d){
   if(!platten.has(id))platten.set(id,[])
   platten.get(id).push(...a,...b,...c,...a,...c,...d)
 }
 function sperre(x,y,z,w,d,yaw=0){
   teile.push({x,y,z,u:w/2,v:d/2,c:Math.cos(yaw),s:Math.sin(yaw)})
 }
 return {platten,teile,platte,sperre}
}

const zelle=x=>Math.floor(x/8)
const rand=[[.28,0],[-.28,0],[0,.28],[0,-.28]]
export function dachnetz({buildings,dachformen:form}){
 const zellen=new Map()
 function eintrag(art,wert,x0,z0,x1,z1){
   for(let i=zelle(x0);i<=zelle(x1);i++)for(let j=zelle(z0);j<=zelle(z1);j++){
     const key=i*8192+j
     let fach=zellen.get(key)
     if(!fach){fach={dach:[],teil:[]};zellen.set(key,fach)}
     fach[art].push(wert)
   }
 }
 for(const haus of buildings){
   const id=haus.id,p=form?.platten.get(id)??haus.roofs
   for(let i=0;i<p.length;i+=9){
     const x=p[i],y=p[i+1],z=p[i+2],bx=p[i+3],bz=p[i+5],cx=p[i+6],cz=p[i+8]
     const dx=bx-x,dz=bz-z,ex=cx-x,ez=cz-z,det=dx*ez-dz*ex
     if(Math.abs(det)<.00001)continue
     const ux=ez/det,uz=-ex/det,vx=-dz/det,vz=dx/det
     const dy=p[i+4]-y,ey=p[i+7]-y,sx=ux*dy+vx*ey,sz=uz*dy+vz*ey
     // Auch die steile Turmspitze und Glasdächer versperren die Sicht.
     const fest=sx*sx+sz*sz<=1.78**2&&!glasshouses.has(id)&&
       !(id===191069470&&Math.max(y,p[i+4],p[i+7])>40)
     eintrag('dach',{id,x,y,z,ux,uz,vx,vz,sx,sz,fest},
       Math.min(x,bx,cx),Math.min(z,bz,cz),Math.max(x,bx,cx),Math.max(z,bz,cz))
   }
 }
 for(const teil of form?.teile??[]){
   const {x,z,u,v}=teil,r=Math.hypot(u,v)+.28
   eintrag('teil',teil,x-r,z-r,x+r,z+r)
 }
 function flaeche(x,z,abstand=0){
   const fach=zellen.get(zelle(x)*8192+zelle(z))
   if(!fach)return
   let y=-Infinity,dach
   for(const f of fach.dach){
     const dx=x-f.x,dz=z-f.z
     const u=dx*f.ux+dz*f.uz
     if(u<-.00001||u>1.00001)continue
     const v=dx*f.vx+dz*f.vz
     if(v<-.00001||u+v>1.00001)continue
     const h=f.y+dx*f.sx+dz*f.sz
     if(h>y){y=h;dach=f}
   }
   let fest=dach?.fest
   for(const t of fach.teil){
     if(t.y<=y)continue
     const dx=x-t.x,dz=z-t.z
     if(Math.abs(dx*t.c-dz*t.s)>t.u+abstand||Math.abs(dx*t.s+dz*t.c)>t.v+abstand)continue
     y=t.y
     fest=false
   }
   if(y!==-Infinity)return {id:dach?.id,y,fest,steil:fest&&dach.sx**2+dach.sz**2>1.35**2}
 }
 // Die grobe Zielsuche kann schmale Giebelspitzen übersehen. Den endgültigen
 // Sehstrahl exakt an den Dreiecksseiten und den gedrehten Aufbauten kürzen.
 function sichtbar(a,b){
   const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z
   let l,r
   function halbebene(w,d){
     if(d>0)l=Math.max(l,-w/d)
     else if(d<0)r=Math.min(r,-w/d)
     else if(w<0)return false
     return l<=r
   }
   function verdeckt(h,d){
     return Math.max(h+l*d,h+r*d)>.001
   }
   const x1=zelle(Math.max(a.x,b.x)),z1=zelle(Math.max(a.z,b.z))
   for(let i=zelle(Math.min(a.x,b.x));i<=x1;i++)for(let j=zelle(Math.min(a.z,b.z));j<=z1;j++){
     const fach=zellen.get(i*8192+j)
     if(!fach)continue
     for(const f of fach.dach){
       l=0;r=1
       const x=a.x-f.x,z=a.z-f.z,u=x*f.ux+z*f.uz,v=x*f.vx+z*f.vz
       const du=dx*f.ux+dz*f.uz,dv=dx*f.vx+dz*f.vz
       if(halbebene(u,du)&&halbebene(v,dv)&&halbebene(1-u-v,-du-dv)&&
          verdeckt(f.y+x*f.sx+z*f.sz-a.y,dx*f.sx+dz*f.sz-dy))return false
     }
     for(const t of fach.teil){
       l=0;r=1
       const x=a.x-t.x,z=a.z-t.z,u=x*t.c-z*t.s,v=x*t.s+z*t.c
       const du=dx*t.c-dz*t.s,dv=dx*t.s+dz*t.c
       if(halbebene(t.u+u,du)&&halbebene(t.u-u,-du)&&halbebene(t.v+v,dv)&&
          halbebene(t.v-v,-dv)&&verdeckt(t.y-a.y,-dy))return false
     }
   }
   return true
 }
 // Nur landen, wenn auch um die Schuhe herum eine zusammenhängende
 // Fläche liegt. Firste gehen nahtlos ineinander über, Abstürze nicht.
 function stand(x,z){
   const f=flaeche(x,z,.28)
   if(!f?.fest)return
   for(const [dx,dz] of rand){
     const k=flaeche(x+dx,z+dz)
     if(!k?.fest||Math.abs(k.y-f.y)>.53)return
   }
   return f
 }
 function gehen(p,dx,dz){
   const n=Math.ceil(Math.hypot(dx,dz)/.13)
   if(!n)return
   function schritt(x,z){
     const f=stand(x,z)
     if(!f||Math.abs(f.y-p.dachY)>.26)return false
     // Das Lauftempo gilt entlang der Dachfläche, auch am steilen Walmdach.
     const d=Math.hypot(x-p.x,z-p.z),dy=f.y-p.dachY
     if(!d)return false
     const k=d/Math.hypot(d,dy)
     const nx=p.x+(x-p.x)*k,nz=p.z+(z-p.z)*k
     const fuss=k===1?f:stand(nx,nz)
     if(!fuss||Math.abs(fuss.y-p.dachY)>.26)return false
     p.x=nx;p.z=nz;p.dachY=fuss.y
     return true
   }
   dx/=n;dz/=n
   for(let i=0;i<n;i++){
     if(schritt(p.x+dx,p.z+dz))continue
     if(dx&&dz&&!schritt(p.x+dx,p.z))schritt(p.x,p.z+dz)
   }
 }
 return {flaeche,stand,gehen,sichtbar}
}
