import {bahnhof86,kanal86} from './werkhof-stadt86.js'
import {trassen85,schaechte85,bauwerke85} from './werkhof-trassen85.js'
import {slate,steel,paper,white,red,black,petrol,charcoal} from './world-ink.js'

const pi=Math.PI,gelb=0xffbd41,blau=0x59c9fd
export function versorgungsbild85(k){
 const {box,cyl,flat,sign,begin,end}=k
 for(const [l,r,a,b] of [...trassen85,...kanal86]){
  const quer=r-l>b-a,x=(l+r)/2,z=(a+b)/2,breite=quer?b-a:r-l
  for(const j of [-1,1]){
   const e=j*(breite/2-.24)
   flat(x+(quer?0:e),-3.17,z+(quer?e:0),quer?r-l:.092,quer?.092:b-a,blau,12)
   box(x+(quer?0:e),-.53,z+(quer?e:0),quer?r-l:.16,.18,quer?.16:b-a,j<0?red:steel,6)
  }
  const n=Math.ceil(Math.max(r-l,b-a)/7)
  for(let i=0;i<n;i++){
   const u=quer?l+(i+.5)*(r-l)/n:x,v=quer?z:a+(i+.5)*(b-a)/n
   box(u,-.45,v,quer?.22:1.6,.13,quer?1.6:.22,paper,12)
   box(u,-.36,v,quer?.32:1.7,.2,quer?1.7:.32,black,6)
   // Breite Betonrahmen unterteilen die langen Geraden. Abzweige bleiben frei.
   if(!quer&&[2,-19,-65].some(t=>Math.abs(t-v)<2.35))continue
   for(const j of [-1,1]){
    const e=j*(breite/2-.035),sx=u+(quer?0:e),sz=v+(quer?e:0)
    box(sx,-1.74,sz,.16,2.92,.16,slate,6)
    box(sx,-1.94,sz,.18,.47,.18,blau,12)
    box(sx,-2.36,sz,.18,.11,.18,paper,12)
   }
  }
 }
 for(const [x,z,t,a] of [[-12,2,'←  POSTEN     /     HQ  →',0],[-35,2,'NORD  ↑    SÜD  ↓',0],
   [-40,-16,'←  DEPOT     /     NORD  ↑',0],[-40,-22,'DEPOT  →     /     HQ  ↑',pi],
   [-40,-62,'BAHNHOF  →',0],[-40,8,'HQ  →    /    DEPOT  ↑',0],[-40,46,'↑    HAFEN',pi],
   [-51,-19,'HQ    →',0],[67,-19,'OST    →',0]])
   sign(t,x,-3.16,z,3.38,.72,a,white,petrol,0,-pi/2)
 for(const [x,z,a,t] of [[-41.97,-65,pi/2,'SÜD   /   HQ   →'],[-38.04,-19,-pi/2,'←   HQ    /    NORD   →'],
   [-41.97,2,pi/2,'←   NORD     /     SÜD   →'],[-40,65.96,pi,'HAFEN    /    ↑'],
   [-40,-66.96,0,'BAHNHOF    →'],[-83.96,-19,pi/2,'BUSDEPOT    /    ↑'],[79.96,-19,-pi/2,'UMSPANNWERK    /    ↑']])
   sign(t,x,-1.62,z,2.94,.52,a,white,petrol)
 const deckel=[]
 for(const {x,z,name} of [...schaechte85,bahnhof86]){
  box(x,-.006,z,2.1,.046,2.1,slate)
  for(const a of [-1,1]){
   box(x+a*.94,.027,z,.12,.045,2.1,gelb,12)
   box(x,.027,z+a*.94,1.85,.045,.12,gelb,12)
   box(x+a*.38,-1.73,z-.68,.076,2.86,.076,gelb,6)
  }
  for(let j=0;j<9;j++)box(x,-.55-.31*j,z-.68,.76,.059,.072,steel,6)
  sign('UG    /    '+name.toUpperCase(),x,.044,z+1.32,2.25,.45,0,white,petrol,0,-pi/2)
  sign('↑   AUSSTIEG',x,-3.15,z+.92,2.4,.55,0,white,petrol,0,-pi/2)
  const g=begin()
  box(0,0,0,1.77,.08,1.77,steel,6)
  for(let j=-4;j<5;j++)box(0,.042,.168*j,1.47,.033,.079,charcoal,6)
  box(0,.074,.68,.37,.068,.092,gelb,12)
  end();g.position.set(x,.036,z);deckel.push({x,z,g})
 }
 for(const [i,{x,z,a,c,name}] of bauwerke85.entries()){
  for(const j of [-1,1]){
   sign(name,x,3.32,z+j*2.804,4.42,.64,j>0?0:pi,paper,black,0,0,49)
   box(x,3.6,z+j*1.66,3.37,.11,.23,white,12)
   flat(x,4.026,z+j*1.58,7.76,.084,gelb,12)
   box(x+j*2.33,1.44,z+(z<0?2.82:-2.82),.145,2.88,.07,gelb,12)
  }
  box(x-a*3.67,5.67,z+.5,.088,3.28,.088,steel)
  box(x-a*3.67,7.34,z+.5,.14,.16,.14,red,12)
  if(i===0){
   for(let j=0;j<3;j++)cyl(x-a*3.67,6.82-.38*j,z+.55,.28,.19,.28,[red,gelb,petrol][j],12,pi/2)
  }else if(i===1){
   for(const j of [-1,1])box(x+j*2,5.32,z+2.59,.12,2.32,.12,steel)
   box(x,6.52,z+1.87,8.34,.28,2.25,c,6)
  }else if(i===2){
   for(const j of [-1,1]){
    cyl(x-3.9,2,z+j*1.28,2.13,.24,2.13,charcoal,6,0,0,pi/2)
    for(let l=0;l<5;l++)box(x-4.06,2,z+j*1.28,.08,.14,1.94,steel,6,l*pi/5)
   }
  }else{
   cyl(x-a*3.67,6.74,z+.5,1.12,.37,1.12,paper,6)
   box(x-a*3.67,7.11,z+.5,1.87,.08,.1,steel)
  }
 }
 return h=>{
  const f=h.fahrt84
  for(const [i,{g,x,z}] of deckel.entries()){
   const feind=h.schacht86?.[i]
   const u=feind&&h.zeit-feind.ab<=feind.dauer?(h.zeit-feind.ab)/feind.dauer:
    f?.zielX===x&&f.zielZ===z?Math.max(0,Math.min(1,(h.zeit-f.ab)/f.dauer)):0
   g.position.x=x+1.73*Math.min(1,u*5,(1-u)*5)
  }
 }
}
