// Kleine, ortsfeste Abstandskarte für das diffuse Licht am Boden. Die
// Vermessungsflächen selbst (und damit deren Belagskennung) bleiben intakt.
import {fahrzeuge} from './fuhrpark.js'

const seite=64,dichte=8,n=seite*dichte
export const kontaktlicht=`
 uniform sampler2D kontaktDruck;
 uniform vec2 kontaktEcke;
 float bodenlicht(vec2 p){
   float d=distance(cameraPosition.xz,p);
   if(d>=23.)return 1.;
   float druck=texture2D(kontaktDruck,(p-kontaktEcke)/${seite}.).r;
   return 1.-druck*(1.-smoothstep(15.,23.,d));
 }
`

export function bodenkontakt(T,buildings,ground){
 const data=new Uint8Array(n*n)
 const karte=new T.DataTexture(data,n,n,T.RedFormat)
 karte.minFilter=karte.magFilter=T.LinearFilter
 const ecke=new T.Vector2(Infinity,Infinity)
 const uniforms={kontaktDruck:{value:karte},kontaktEcke:{value:ecke}}
 const waende=[]
 for(const b of buildings)for(const r of b.rings){
   let l=Infinity,t=Infinity,u=-Infinity,v=-Infinity
   for(let i=0;i<r.length;i+=2){
     l=Math.min(l,r[i]);u=Math.max(u,r[i])
     t=Math.min(t,r[i+1]);v=Math.max(v,r[i+1])
   }
   waende.push({l,t,u,v,r})
 }
 // Mit gleicher Rasterphase bleiben die gemeinsamen Pixel beim Verschieben
 // identisch. Am inneren Rand der Blende sind mindestens 24 m verfügbar.
 const start=(a,b)=>Math.max(0,Math.floor((a-b)*dichte))
 const ende=(a,b)=>Math.min(n,Math.ceil((a-b)*dichte))
 function kante(x,z,u,v,r,ton){
   const dx=u-x,dz=v-z,inv=1/Math.max(.00001,dx*dx+dz*dz)
   const l=start(Math.min(x,u)-r,ecke.x),b=ende(Math.max(x,u)+r,ecke.x)
   const t=start(Math.min(z,v)-r,ecke.y),h=ende(Math.max(z,v)+r,ecke.y)
   for(let j=t;j<h;j++){
     const q=ecke.y+(j+.5)/dichte-z
     for(let i=l;i<b;i++){
       const p=ecke.x+(i+.5)/dichte-x
       const a=Math.max(0,Math.min(1,(p*dx+q*dz)*inv))
       const d=(p-dx*a)**2+(q-dz*a)**2
       if(d>=r*r)continue
       const index=j*n+i
       data[index]=Math.max(data[index],Math.round(ton*(1-Math.sqrt(d)/r)**2))
     }
   }
 }
 function fahrzeug({x,z,a,typ,nr,staub}){
   const l=start(x-3.4,ecke.x),b=ende(x+3.4,ecke.x)
   const t=start(z-3.4,ecke.y),h=ende(z+3.4,ecke.y)
   const c=Math.cos(a),s=Math.sin(a)
   for(let j=t;j<h;j++)for(let i=l;i<b;i++){
     const p=ecke.x+(i+.5)/dichte-x,q=ecke.y+(j+.5)/dichte-z
     const u=c*p-s*q,v=s*p+c*q
     // Weicher Rumpf, scharf abgesetzter Reifenkontakt auf beiden Achsen.
     const w=Math.max(0,Math.abs(u)-typ.l*.5+.42)
     const k=Math.max(0,Math.abs(v)-typ.w*.5+.26)
     const rumpf=Math.max(0,1-1.55*(w*w+k*k))**2
     const rad=(Math.abs(u)-typ.stand*.5)**2+(Math.abs(v)-typ.w*.5+.095)**2
     const reifen=Math.max(0,1-rad*5.6)**3
     // Leichte Standspuren an gebrauchten Fahrzeugen, ohne zusätzlichen
     // schwebenden Aufdruck über dem Gefälle oder der Parkplatzmarkierung.
     const spur=Math.max(0,1-((Math.abs(v)-typ.w*.5+.095)*5.2)**2)
     const abrieb=staub*spur*Math.max(0,1-Math.abs(u-((nr%3)-1)*.51)*.36)
     const id=j*n+i
     data[id]=Math.max(data[id],Math.round(92*rumpf+76*reifen+24*abrieb))
   }
 }
 let wald=[]
 function staemme(groups,size){wald=groups.map(({ox,oz,items})=>({ox,oz,items,size}))}
 function update(x,z){
   const l=16*Math.round(x/16)-seite/2,t=16*Math.round(z/16)-seite/2
   if(ecke.x===l&&ecke.y===t)return
   ecke.set(l,t)
   data.fill(0)
   for(const {r,l:x1,t:z1,u,v} of waende){
     if(x1>l+seite+1||z1>t+seite+1||u<l-1||v<t-1)continue
     for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)kante(r[j],r[j+1],r[i],r[i+1],.94,78)
   }
   for(const g of wald){
     if(g.ox>l+seite+2||g.oz>t+seite+2||g.ox+g.size<l-2||g.oz+g.size<t-2)continue
     for(const a of g.items){
       if(a.x<l-2||a.x>l+seite+2||a.z<t-2||a.z>t+seite+2)continue
       kante(a.x,a.z,a.x,a.z,Math.min(1.82,.49+a.h*.051),99)
     }
   }
   for(const c of fahrzeuge(ground)){
     if(c.x<l-4||c.x>l+seite+4||c.z<t-4||c.z>t+seite+4)continue
     fahrzeug(c)
   }
   karte.needsUpdate=true
 }
 return {uniforms,update,staemme}
}
