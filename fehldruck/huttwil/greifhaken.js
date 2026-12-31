import {zug136} from '../arsenal136.js'
import {dachnetz} from './dachnetz.js'

// Die Gämse ist im freien Rundgang fertig ausgerüstet, unabhängig vom Spielstand.
export const gaemse=zug136({beschlag:'haken',zubehoer:'winde',extra:'felszahn'})
const {weite,tempo}=gaemse
const auge=1.68
const abstand=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const punkt=(p,h)=>({x:p.x,y:h,z:p.z})
const weich=t=>t*t*(3-2*t)

// Waagrecht sanft anfahren und bremsen, an der Traufe fast senkrecht
// anheben. Die kleinste freie Bogenhöhe vor dem Abschuss ermitteln.
// Die Weglängentabelle hält die Winde auch an steilen Fassaden gleich schnell.
function flugbahn(a,b,netz,height){
 const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y,d=Math.hypot(dx,dz)
 const n=Math.max(160,Math.ceil(Math.hypot(d,dy)/.083)),grenze=3.2+Math.abs(dy)*.53
 let bogen=.55+d*.029+Math.abs(dy)*.28
 const richtungX=dx/d,richtungZ=dz/d
 const oben=(x,z)=>netz.flaeche(x,z)?.y??-Infinity
 for(let i=1;i<n;i++){
   const t=i/n,f=weich(t),x=a.x+dx*f,z=a.z+dz*f
   const r=Math.min(.24,d*f,d*(1-f))
   const h=Math.max(height(x,z),oben(x,z),
     oben(x+richtungX*r,z+richtungZ*r),oben(x-richtungX*r,z-richtungZ*r),
     oben(x-richtungZ*r,z+richtungX*r),oben(x+richtungZ*r,z-richtungX*r))
   bogen=Math.max(bogen,(h+Math.min(.15,r*.7)-a.y-dy*f)/(4*t*(1-t)))
   if(bogen>grenze)return
 }
 function ort(t){
   const f=weich(t)
   return {x:a.x+dx*f,y:a.y+dy*f+4*t*(1-t)*bogen,z:a.z+dz*f}
 }
 const weg=new Float64Array(n+1)
 let alt=a
 for(let i=1;i<=n;i++){
   const neu=ort(i/n)
   weg[i]=weg[i-1]+abstand(alt,neu)
   alt=neu
 }
 const laenge=weg[n]
 function bei(m){
   if(m<=0)return a
   if(m>=laenge)return b
   let l=0,r=n
   while(r-l>1){
     const k=(l+r)>>1
     if(weg[k]<m)l=k
     else r=k
   }
   return ort((l+(m-weg[l])/(weg[r]-weg[l]))/n)
 }
 return {laenge,bei}
}

export function greifhaken(model,p){
 const {ground:boden,height}=model,netz=dachnetz(model)
 let fahrt,cache
 const anLand=()=>p.dachY===undefined
 const bereit=()=>!p.air&&!p.unten&&!fahrt&&(!anLand()||
   (p.ebene===undefined&&boden.frei(p.x,p.z)&&!netz.flaeche(p.x,p.z)))
 const start=()=>punkt(p,boden.stand(p))
 const dachId=()=>fahrt?.ziel.id??(anLand()?undefined:netz.flaeche(p.x,p.z)?.id)
 function suche(){
   const a=start(),y=a.y+auge,oben=netz.flaeche(a.x,a.z)
   const treffer=[]
   // Fünf schmale Strahlen. Nur Punkte über der bisherigen Silhouette
   // sind vom Auge aus erreichbar. Eine nähere Traufe verdeckt das Hinterhaus.
   for(const winkel of [0,-.052,.052,-.11,.11]){
     const sx=Math.sin(p.yaw+winkel),sz=-Math.cos(p.yaw+winkel)
     const probe=d=>netz.flaeche(a.x+d*sx,a.z+d*sz)
     let horizont=-Infinity,vorher=oben,bester
     for(let d=.24;d<=weite;d+=.24){
       const f=probe(d),x=a.x+d*sx,z=a.z+d*sz
       const bodenY=height(x,z)
       const first=f?.fest&&!f.steil&&vorher?.steil&&vorher.id===f.id
       const kante=f&&(!vorher||f.y-vorher.y>.55||first)
       if(kante||vorher?.id!==f?.id)bester=undefined
       if(f?.fest&&f.y>bodenY+.55&&d>1.8){
         let m=d,h=f.y
         if(kante){
           // Kante auf wenige Millimeter eingrenzen, damit sich die
           // Zielmarke beim Gehen nicht im Suchraster bewegt.
           let l=d-.24
           for(let i=0;i<8;i++){
             const mitte=(l+m)*.5,r=probe(mitte)
             if(r?.id===f.id&&r.y>f.y-.45&&(!first||!r.steil)){m=mitte;h=r.y}
             else l=mitte
           }
         }
         const steigung=(h+.035-y)/m,reichweite=Math.hypot(m,h-y)
         const fehler=Math.atan(steigung)-p.pitch
         const gleich=oben?.id===f.id&&!kante
         if(steigung>=horizont-.00001&&reichweite<=weite&&
            Math.abs(fehler)<(gleich?.125:first?.32:.25)&&(!gleich||d>5)){
           // Auf einem schmalen Vordach endet der Blick direkt vor dem
           // Fenster. Bei ähnlicher Zielrichtung den freien First bevorzugen.
           const eng=kante&&probe(m+1.95)?.y>h+2.9
           const wert=Math.abs(fehler)+Math.abs(winkel)*1.25+(gleich?.13:0)+
             (eng?.28:0)+(f.steil?.22:0)
           if(!bester||wert<bester.wert){
             const haken={x:a.x+m*sx,y:h+.035,z:a.z+m*sz}
             if(!bester){bester={};treffer.push(bester)}
             Object.assign(bester,{wert,haken,sx,sz,id:f.id,reichweite,kante})
           }
         }
       }
       horizont=Math.max(horizont,((f?Math.max(bodenY,f.y):bodenY)-y)/d)
       vorher=f
     }
   }
   treffer.sort((a,b)=>a.wert-b.wert)
   for(const t of treffer){
     const {haken,sx,sz,id,reichweite}=t
     if(!netz.sichtbar(punkt(p,y),haken))continue
     // Der Haken sitzt an der sichtbaren Traufe, die Füsse landen dahinter.
     for(const tiefe of t.kante?[1.05,.57,1.65,2.45]:[0,.65,1.25,-.6]){
       const x=haken.x+sx*tiefe,z=haken.z+sz*tiefe
       const f=netz.stand(x,z)
       if(!f||f.id!==id||Math.abs(f.y-haken.y)>Math.abs(tiefe)*1.36+.12||
          f.y<=height(x,z)+.5||!boden.inside(x,z))continue
       if(netz.flaeche(x+sx*.92,z+sz*.92)?.y>f.y+1.7)continue
       const ziel={x,y:f.y,z,id}
       if(abstand(a,ziel)>weite+1.2)continue
       const bahn=flugbahn(a,ziel,netz,height)
       if(bahn)return {haken,ziel,reichweite,bahn}
     }
   }
 }
 function ziel(){
   if(!bereit())return
   const {x,z,yaw,pitch,dachY}=p
   if(!cache||x!==cache.x||z!==cache.z||yaw!==cache.yaw||pitch!==cache.pitch||dachY!==cache.dachY)
     cache={x,z,yaw,pitch,dachY,zug:suche()}
   return cache.zug
 }
 function starten(zug,ab=false){
   if(!zug)return false
   fahrt={...zug,ab,zeit:0,dauer:zug.bahn.laenge/tempo,auswurf:ab?0:.09}
   p.dachY=boden.stand(p)
   cache=undefined
   return true
 }
 function strasse(x,z){
   if(netz.flaeche(x,z)||!boden.frei(x,z))return
   return {x,y:height(x,z),z}
 }
 function abstieg(){
   // Erst vor dem Spieler, dann zu beiden Seiten einen freien Platz suchen.
   const a=start()
   for(let i=0;i<24;i++){
     const yaw=p.yaw+Math.ceil(i/2)*(i%2?1:-1)*Math.PI/12
     const dx=Math.sin(yaw),dz=-Math.cos(yaw)
     for(let d=1;d<=18;d+=.45){
       const b=strasse(a.x+dx*d,a.z+dz*d)
       if(!b||b.y>a.y||abstand(a,b)>weite)continue
       const bahn=flugbahn(a,b,netz,height)
       if(bahn)return {bahn,ziel:b,haken:{x:a.x,y:a.y+.1,z:a.z}}
     }
   }
 }
 function loesen(){
   if(fahrt){
     fahrt.los=true
     return true
   }
   return !anLand()&&bereit()&&starten(abstieg(),true)
 }
 function landen(b){
   p.x=b.x;p.z=b.z
   p.dachY=b.id===undefined?undefined:b.y
   fahrt=undefined
 }
 function freiFallen(dt){
   // Über einem Sims ohne Standfläche erst mit der bisherigen Bewegung
   // bis zur nächsten tragfähigen Stelle gleiten. Kein Sprung durch Fassaden.
   const {x,z}=p
   if(!fahrt.unter){
     const f=netz.stand(x,z)
     const b=f?{x,y:f.y,z,id:f.id}:strasse(x,z)
     if(!b||b.y>p.dachY+.01)return false
     fahrt.unter=b
     fahrt.v=0
   }
   fahrt.v=Math.min(tempo,fahrt.v+dt*25)
   p.dachY-=dt*fahrt.v
   if(p.dachY<=fahrt.unter.y)landen(fahrt.unter)
   return true
 }
 function schritt(dt){
   if(!fahrt)return
   if(fahrt.los&&freiFallen(dt))return
   fahrt.zeit+=dt
   const t=fahrt.zeit-fahrt.auswurf
   if(t>=fahrt.dauer){landen(fahrt.ziel);return}
   const {x,y,z}=fahrt.bahn.bei(t*tempo)
   p.x=x;p.z=z;p.dachY=y
 }
 function reset(){fahrt=cache=undefined;p.dachY=undefined}
 return {netz,ziel,bereit,dachId,schritt,loesen,reset,gehen:netz.gehen,feuern:()=>starten(ziel()),get fahrt(){return fahrt}}
}
