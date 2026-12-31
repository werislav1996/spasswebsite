// Kleine private Stellplätze nur auf bereits befestigtem Grund. Die
// Vermessung gibt die Fläche vor, die Belegung ist Teil der Spielwelt.
import {parkieren,fahrzeuge} from './fuhrpark.js'
import {freiraum} from './grundstuecke.js'
import {keepClear} from './gardens.js'
import {byGarage} from './eichenweg.js'

export function vorplatzautos(model,homes){
 const {ground,height,ways,footEdge,numbers}=model
 const frei=freiraum(model),autos=fahrzeuge(ground)
 const sicht=[...homes.values()].flat()
 const belag=(x,z)=>['yard','paved'].includes(ways.cover(x,z))
 const plaetze=[]
 function versuch(x,z,dx,dz,seed,klasse){
   if(!belag(x,z)||!ground.valid(x,z)||footEdge(x,z,1.23))return
   if(keepClear(x,z,2.8)||byGarage(x,z,2.8))return
   if(autos.some(p=>(p.x-x)**2+(p.z-z)**2<16**2))return
   const lang=klasse===3?1.92:2.36,breit=1.03
   const at=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
   // Nur wenn eine Ausfahrt in einer der beiden Richtungen möglich ist.
   function ausfahrt(d){
     for(let a=lang+.2;a<15;a+=.48){
       const [X,Z]=at(a*d,0)
       if(ground.occupied(X,Z,.99))return false
       if(ways.cover(X,Z)==='road')return true
       for(const b of [-.78,0,.78])if(!['yard','paved','walk','road','parking'].includes(ways.cover(...at(a*d,b))))return false
     }
     return false
   }
   if(!ausfahrt(1)&&!ausfahrt(-1))return
   // Tür, Treppe, Hausansicht und der Korridor dazwischen bleiben frei.
   for(const {site,axis} of sicht){
     if(Math.abs(axis.x-x)>25||Math.abs(axis.z-z)>25)continue
     const a=axis.x-site.x,b=axis.z-site.z
     const t=Math.max(0,Math.min(1,((x-site.x)*a+(z-site.z)*b)/(a*a+b*b||1)))
     if(Math.hypot(site.x+t*a-x,site.z+t*b-z)<lang+1.42)return
   }
   const y=height(x,z)
   const laengs=(height(...at(lang,0))-height(...at(-lang,0)))/(2*lang)
   const quer=(height(...at(0,breit))-height(...at(0,-breit)))/(2*breit)
   if(Math.abs(laengs)>.134||Math.abs(quer)>.077)return
   for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++){
     const u=i*lang/4,v=j*breit/2,[X,Z]=at(u,v)
     if(!belag(X,Z)||ground.occupied(X,Z,.51)||!frei(X,Z,.42)||footEdge(X,Z,.28))return
     if(Math.abs(height(X,Z)-y-laengs*u-quer*v)>.061)return
   }
   const winkel=Math.atan2(-dz,dx)+(seed%2?Math.PI:0)
   if(parkieren(model,x,z,winkel,seed,klasse)){
     plaetze.push(autos.at(-1))
     return true
   }
 }
 for(const {x,z,dx,dz,id} of numbers.values()){
   // Die grossen Parkierungen und das Städtli sind separat belegt.
   if(x>-517&&x<543&&z>-308&&z< -83)continue
   const seed=Math.imul(id,26237363)>>>0
   const seite=seed&16?-1:1
   const art=[0,1,3,0,1,3,2,3][seed>>>8&7]
   suche:for(const d of [seite,-seite])for(const u of [4.24,5.91,7.49,9.32,10.96])for(const v of [3.62,5.39,7.2]){
     const X=x+dx*d*u-dz*v,Z=z+dz*d*u+dx*v
     if(!belag(X,Z))continue
     for(const [a,b] of [[-dz,dx],[dx,dz]])if(versuch(X,Z,a,b,seed,art))break suche
   }
 }
 return plaetze
}
