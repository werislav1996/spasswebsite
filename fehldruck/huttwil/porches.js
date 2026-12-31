import {hausanschluss,bodendetails} from './hausanschluss.js'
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
 // Die drei Varianten jeder Ausstattung bleiben innerhalb desselben
 // geprüften Standorts. Die Nummer auf der Emailplatte bleibt lesbar.
 const key=(Math.imul(id,0x45d9f3b)^Math.round(x*311+z*853))>>>0
 const art=(key>>>6)%3
 const box=(h,v,w,b,d,c,m=0,u=0,tilt=0)=>k.box(x-dz*v+dx*u,y+h,z+dx*v+dz*u,w,b,d,c,m,tilt,a)
 const mail=!door.wallBox&&(side===1||id%4===0)
 const laterne=!mail&&(id+(side===1?1:0))%2===1
 if(mail){
   if(art===0){
     box(.393,0,.346,.996,.327,0xb9af98,37)
     box(.731,0,.426,.068,.351,frame)
   }else if(art===1){
     for(const u of [-.177,.177])box(.386,0,.049,.976,.084,frame,6,u)
     box(.499,0,.401,.152,.041,0x9b9c93)
   }else{
     box(.383,0,.129,.981,.141,0x785034,19)
     box(.696,0,.489,.186,.291,frame)
     box(.701,.15,.425,.077,.016,0x252828)
   }
   box(.971,0,.489,.367,.311,frame)
   box(.997,.163,.452,.228,.028,art===2?0xd6c7a6:0xadaea4)
   box(1.054,.186,.386,.042,.038,0x303234)
   box(1.087,.184,.398,.024,.056,frame,0,0,.16)
   box(.956,.183,.168,.059,.023,0xecead8)
   box(.968,.183,.024,.024,.02,0x343637,0,.164)
   box(.841,.159,.471,.034,.025,0x41413e)
   box(1.161,.036,.534,.064,.412,frame,0,0,.056)
   box(1.25,0,.049,.154,.07,frame)
   const w=entry.nr.length===3?.297:.226
   box(1.342,0,w+.056,.176,.061,frame)
   k.sign(entry.nr,x-dz*.034,y+1.342,z+dx*.034,w,.139,a,0xf5eed4,frame,0,0,38)
 }else if(laterne){
   if(!art){
     k.cyl(x,y+.276,z,.101,.698,.101,frame)
     k.cyl(x,y+.617,z,.168,.157,.168,0xf1d676,12)
     k.cyl(x,y+.714,z,.213,.073,.213,frame)
     for(const h of [.574,.644])k.cyl(x,y+h,z,.184,.017,.184,frame)
   }else if(art===1){
     box(.373,0,.129,.91,.116,frame)
     box(.708,.062,.091,.167,.025,0xffdf9e,12)
     box(.823,.022,.155,.049,.19,0x32393c)
   }else{
     box(.159,0,.175,.527,.175,0x7a5338,19)
     box(.474,0,.176,.114,.176,0xf4dda7,12)
     box(.547,0,.216,.059,.216,0x4b5151)
   }
   box(.028,0,.236,.176,.236,0x777774,5)
 }else{
   const ton=earthen[id%4],mint=[0x6a8144,0x3e7045,0x56783a][(key>>>4)%3]
   const hoehe=[.366,.263,.452][art]
   if(art===1){
     box(.084,0,.39,.361,.397,ton,19)
     box(.24,0,.411,.075,.415,0x5f4233,19)
     box(.283,0,.348,.025,.351,0x42382d)
   }else{
     const d=art===2?.342:.42
     k.cyl(x,y+(hoehe-.09)/2,z,d,hoehe+.09,d,ton)
     k.cyl(x,y+hoehe,z,d+.045,.058,d+.045,ton)
     k.cyl(x,y+hoehe+.028,z,d-.042,.031,d-.042,0x42382d)
   }
   const blatt=[0xbc3d34,0xf5bf42,0xe9d9b3,0x99507c][key&3]
   for(let i=0;i<4;i++){
     const t=i*1.57+(key%7)*.42,r=art===2?.084:.111
     const X=x+Math.cos(t)*r,Z=z+Math.sin(t)*r
     const h=art===2?.258:.12+.021*(i%3)
     k.ell(X,y+hoehe+h*.61,Z,.185,h*1.31,.184,mint,32)
     k.ell(X,y+hoehe+h*1.27,Z,.113,.101,.109,blatt)
   }
   k.ell(x,y+hoehe+.119,z,.207,.271,.204,mint,32)
 }
 ground.post(x,z,mail?.232:.167)
 return {x,z,mail,entry,art,typ:mail?'Briefkasten':laterne?'Weglicht':'Pflanztopf'}
}

export function porches(model){
 const sites=[]
 for(const [entry,door] of model.numbers??[]){
   bodendetails(model,door)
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
// Wenn das nahe Umfeld nur als Garten erfasst ist, einen schmalen
// Anschluss an eine befestigte Fläche suchen. Die Fahrbahn nur gerade
// vor der Tür und erst an ihrer Kante treffen, nie als Durchgang nutzen.
function gartenweg(at,model){
 const {ways,ground,height}=model
 let best
 for(let i=-5;i<=5;i++){
   const winkel=i*Math.PI/12,du=Math.sin(winkel),dv=Math.cos(winkel)
   const pos=(t,u)=>at(du*t+dv*u,.91+dv*t-du*u)
   const frei=(t,u)=>!ground.occupied(...pos(t,u),.157)
   let zuletzt=height(...pos(0,0))
   for(let t=.05;t<12.9;t+=.182){
     if(best&&t+Math.abs(i)*.35>best.kosten)break
     const p=pos(t,0),h=height(...p)
     if(Math.abs(h-zuletzt)>.115||!frei(t,0)||!frei(t,-.364)||!frei(t,.364))break
     zuletzt=h
     const v=ways.cover(...p),rand=[ways.cover(...pos(t,-.47)),ways.cover(...pos(t,.47))]
     if(rand.some(typ=>typ&&typ!=='garden'&&!accessible.has(typ)&&!(i===0&&typ==='road')))break
     if(v==='garden'||!v)continue
     const strasse=v==='road'&&i===0
     if(!strasse&&!accessible.has(v))break
     if(t<.3||ways.cover(...pos(t+.28,0))!==v)break
     const enden=[]
     // Bei schrägem Anschluss die beiden Seiten einzeln abschliessen.
     for(const u of [.522,-.522]){
       let ende=t
       while(ende>t-.9&&ways.cover(...pos(ende-.05,u))===v)ende-=.05
       while(ende<t+.65&&ways.cover(...pos(ende,u))!==v)ende+=.05
       if(ende>=t+.65)break
       enden.push(Math.max(.2,ende+.058))
     }
     if(enden.length!==2)break
     const kosten=t+Math.abs(i)*.35+(strasse?1.6:0)
     const k=Math.max(0,t+.064-(enden[0]+enden[1])*.5)
     if(!best||kosten<best.kosten)best={kosten,ring:[
       ...pos(0,-.522),...pos(0,.522),...pos(enden[0]+k,.522),...pos(enden[1]+k,-.522)]}
     break
   }
 }
 return best?.ring
}

export function connections(model){
 const {ways,numbers,height,ground}=model
 const paths=[]
 for(const [{nr,street},{id,x,z,dx,dz}] of numbers??[]){
   const at=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
   const sample=(u,v)=>ways.cover(...at(u,v))
   const ort=hausanschluss(id,at,sample)
   if(ort.length){
     for(const ring of ort)paths.push({id,street,nr,rings:[ring],einzeln:true})
     continue
   }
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
   if(!best&&sample(0,.55)==='garden'&&[-.53,0,.53].every(u=>
     accessible.has(sample(u,1.106))&&!ground.occupied(...at(u,.72),.154))){
     paths.push({id,street,nr,rings:[rect(-.59,-.03,.59,1.12)],tritt:true})
     continue
   }
   if(!best&&sample(0,.55)==='garden'&&[-.51,0,.51].every(u=>
      !ground.occupied(...at(u,.87),.157)&&!ground.occupied(...at(u,1.26),.157))){
     const ring=gartenweg(at,model)
     if(ring){
       paths.push({id,street,nr,rings:[rect(-.732,-.032,.732,1.415)],anschluss:true})
       paths.push({id,street,nr,rings:[ring],anschluss:true})
     }else{
       // Wenn auf dem Grundstück kein Anschluss erkennbar ist, nur
       // den trockenen Standplatz vor der Tür auslegen.
       const tritt=(b,t,h)=>[-b,0,b].every(u=>[.34,.69,t].every(v=>{
         const belag=sample(u,v)
         return (!belag||belag==='garden'||accessible.has(belag))&&Math.abs(height(...at(u,v))-base)<h
       }))
       const ok=tritt(.62,1.19,.225),kurz=tritt(.5,.85,.175)
       if(ok||kurz)paths.push({id,street,nr,rings:[ok?rect(-.684,-.032,.684,1.23):rect(-.53,-.032,.53,.897)],tritt:true})
     }
     continue
   }
   if(!best||!best.grass&&[-.51,0,.51].every(u=>accessible.has(sample(u,.66))))continue
   // Zwei überlappende Flächen separat halten. In einem Ringpaar würde
   // die Füllregel der Karte das gemeinsame Stück aussparen.
   paths.push({id,street,nr,rings:[landing]})
   if(best.grass)paths.push({id,street,nr,rings:[best.ring]})
 }
 // Der kurze Bereich unter der Torschwelle kann in der Vermessung
 // noch zum Garten gehören. Nur bis auf die geprüfte Zufahrt pflastern.
 for(const t of model.fassaden?.tore??[]){
   if(!t.auto)continue
   const at=(u,v)=>[t.x+t.dx*u-t.dz*v,t.z+t.dz*u+t.dx*v]
   const b=(t.b-.31)*.5
   paths.push({id:t.id,tor:true,rings:[[...at(-b,0),...at(b,0),...at(b,.753),...at(-b,.753)]]})
 }
 return paths.map(p=>({...p,surface:p.tor||p.id===502116493?'drive':p.einzeln||p.anschluss||p.tritt?'slabs':'apron',type:'yard'}))
}
