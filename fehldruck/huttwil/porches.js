import {westGarden} from './westgaerten.js'
import {atBaechPark} from './baechpark.js'
import {atWestbruecke} from './westbruecken.js'
import {atAhorn} from './ahorn.js'
import {atOststeg} from './oststeg.js'
import {atHolzplatz} from './waldwege.js'
const keepClear=(x,z,r)=>westGarden(x,z,r)||atAhorn(x,z,r)||atOststeg(x,z,r)||atHolzplatz(x,z,r)||atWestbruecke(x,z,r)||atBaechPark(x,z,r)
// Seitliche Abschlüsse dort, wo ein erkennbarer Zugang durch einen
// Vorgarten führt. Briefkasten, Pfosten und Leuchten sind freie Details.
// Keine Stütze darf auf einem Weg oder vor einem Eingang stehen.
const frames=[0x40615b,0x5d6065,0x71483a,0x465360,0x918270]
const earthen=[0x954d39,0x72523f,0x7b776b,0x9e6749]

function verge(model,door,side){
 const {x,z,dx,dz}=door,{ways,ground,height}=model
 const p=(u,v)=>[x+dx*u*side-dz*v,z+dz*u*side+dx*v]
 const type=(u,v)=>ways.cover(...p(u,v))
 let best
 for(let v=.87;v<10;v+=.35){
   if(ground.occupied(...p(0,v),.295))break
   const surface=type(0,v)
   if(!['yard','paved','garden',undefined].includes(surface))break
   if(surface!=='yard')continue
   let width=.53
   while(width<2.2&&type(width,v)==='yard')width+=.14
   if(width>=2.2)continue
   const u=width+.28
   // Eine Einzelmessung an der Ecke eines Beets ist kein durchgehender
   // Zugang. Auf beiden Seiten prüfen, ob der Verlauf stabil bleibt.
   if([-.34,0,.34].some(d=>type(u,v+d)!=='garden'||type(u-.12,v+d)!=='garden'||
      type(width-.25,v+d)!=='yard'||ground.occupied(...p(u,v+d),.384)))continue
   const [X,Z]=p(u,v)
   if(keepClear(X,Z,.55))continue
   const y=height(X,Z)
   if(Math.abs(y-height(...p(0,v)))>.24||Math.abs(y-height(...p(u,v-.41)))>.115)continue
   const score=v-Math.abs(width-1.05)*3.1
   if(!best||score>best.score)best={x:X,z:Z,y,score}
 }
 return best
}

function fit(model,door,entry,spot,side){
 const {kit:k,ground}=model,{x,z,y}=spot,{dx,dz,id}=door
 const a=-Math.atan2(dz,dx),frame=frames[id%frames.length]
 const box=(h,v,w,b,d,c,m=0)=>k.box(x-dz*v,y+h,z+dx*v,w,b,d,c,m,0,a)
 const mail=!door.wallBox&&(side===1||id%4===0)
 if(mail){
   const stone=id%3===1
   box(.415,0,stone?.346:.093,1.025,stone?.327:.084,stone?0xb9af98:frame,stone?37:0)
   box(.971,0,.49,.367,.311,frame)
   box(.997,.163,.452,.228,.028,0xadaea4)
   box(1.054,.186,.386,.042,.038,0x303234)
   box(.956,.183,.168,.059,.023,0xecead8)
   box(1.161,.036,.543,.064,.412,frame)
   box(1.25,0,.049,.155,.07,frame)
   const w=entry.nr.length===3?.297:.226
   box(1.342,0,w+.056,.176,.061,frame)
   k.sign(entry.nr,x-dz*.034,y+1.342,z+dx*.034,w,.139,a,0xf5eed4,frame,0,0,38)
 }else if((id+(side===1?1:0))%2){
   k.cyl(x,y+.276,z,.101,.698,.101,frame)
   k.cyl(x,y+.617,z,.168,.157,.168,0xf1d676,12)
   k.cyl(x,y+.714,z,.213,.073,.213,frame)
 }else{
   k.cyl(x,y+.175,z,.42,.411,.42,earthen[id%4])
   k.cyl(x,y+.366,z,.465,.058,.465,earthen[id%4])
   for(let i=0;i<4;i++){
     const X=x+Math.cos(i*1.57)*.124,Z=z+Math.sin(i*1.57)*.124
     k.ell(X,y+.446,Z,.215,.217,.232,0x5d813d,32)
     k.ell(X,y+.546,Z,.127,.114,.118,i%2?0xc74238:0xf5bf42)
   }
 }
 ground.post(x,z,mail?.232:.167)
 return {x,z,mail,entry}
}

export function porches(model){
 const sites=[]
 for(const [entry,door] of model.numbers??[]){
   const right=verge(model,door,1),left=verge(model,door,-1)
   if(right)sites.push(fit(model,door,entry,right,1))
   if(left&&(!right||(!door.wallBox&&door.id%4!==0)))sites.push(fit(model,door,entry,left,-1))
 }
 return sites
}

// Unter Vordächern und in tiefem Schatten fehlen im Luftbild oft die
// letzten Platten. Nur kurze Lücken zur nächstgelegenen befestigten
// Fläche schliessen. Berührung mit der Fahrbahn ist keine Abkürzung.
const accessible=new Set(['yard','paved','path','walk','parking'])
export function connections({ways,numbers,height,ground}){
 const paths=[]
 for(const [{nr,street},{id,x,z,dx,dz}] of numbers??[]){
   const at=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
   const sample=(u,v)=>ways.cover(...at(u,v))
   if(ground.occupied(...at(0,.65),.41))continue
   if(['road','walk','paved','path','parking','patio'].includes(sample(0,.54)))continue
   const start=at(0,.69),base=height(...start)
   const rect=(a,b,c,d)=>[...at(a,b),...at(c,b),...at(c,d),...at(a,d)]
   // Am Floraweg 5 liegt zwischen Hang und Fahrbahn kein Trottoir.
   // Die beiden Ränder einzeln bis zur Strassenkante führen.
   if(id===1441165){
     const end=u=>{
       let v=5
       while(v<6.9&&sample(u,v+.01)==='garden')v+=.01
       return at(u,v)
     }
     paths.push({id,street,nr,rings:[[...at(-.69,0),...at(.69,0),...end(.69),...end(-.69)]]})
     continue
   }
   const landing=rect(-.744,0,.744,1.28)
   let best=null
   for(let j=-6;j<=6;j++){
     const theta=j*Math.PI/12,du=Math.sin(theta),dv=Math.cos(theta)
     const pos=(u,t)=>at(du*t+dv*u,.69+dv*t-du*u)
     let last=base,grass=0
     for(let d=.39;d<6.6;d+=.29){
       const p=pos(0,d),y=height(...p)
       if(ground.occupied(...p,.447)||Math.abs(y-last)>.207||Math.abs(y-base)>.52*d+.08)break
       last=y
       const type=ways.cover(...p)
       if(type==='garden'||type===undefined){grass++;continue}
       if(!accessible.has(type))break
       const stop=accessible.has(ways.cover(...pos(0,d+.4)))&&
         [-.38,.38].some(u=>accessible.has(ways.cover(...pos(u,d))))
       if(!stop)continue
       const cost=d+Math.abs(j)*.265+Math.abs(y-base)*1.73+grass*.126
       if(!best||cost<best.cost)best={cost,grass,
         ring:[...pos(-.56,0),...pos(.56,0),...pos(.56,d+.237),...pos(-.56,d+.237)]}
       break
     }
   }
   if(!best||!best.grass&&[-.51,0,.51].every(u=>accessible.has(sample(u,.66))))continue
   // Zwei überlappende Flächen separat halten. In einem Ringpaar würde
   // die Füllregel der Karte das gemeinsame Stück aussparen.
   paths.push({id,street,nr,rings:[landing]})
   if(best.grass)paths.push({id,street,nr,rings:[best.ring]})
 }
 return paths.map(p=>({...p,surface:'apron',type:'yard'}))
}
