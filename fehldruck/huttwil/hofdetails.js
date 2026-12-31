import {facade} from './homes.js'
import {homepoints} from './homepoints.js'
import {hasBalcony} from './courts.js'
import {roofLimit} from './eaves.js'
import {paneMode,wohnglas} from './windowstyles.js'
import {black,charcoal,slate,steel,light,paper} from '../druckbogen.js'

// Die Wandachsen liegen erst nach windowTable.record() fest. Die Auswahl
// bleibt bis zur Fertigstellung der Vorplätze und Zugänge am Modell.
// Die Handskizzen haben pitch=0, die plastisch ausgebauten Wohnseiten
// werden in finishHomes() markiert. Beide haben immer Vorrang.
const pending=new WeakMap()
export function hofseiten(model,id,faces){
 const sides=faces.filter(f=>f.pitch>2.19&&f.windowRows?.some(n=>n>0)&&f.len>=4)
 if(!sides.length)return
 if(!pending.has(model))pending.set(model,[])
 pending.get(model).push({id,sides})
}

// Nur die zusätzliche Tiefe eines Vorbaus prüfen. Der Baumstamm und
// die aus SWISSIMAGE abgeleiteten Kronen behalten ihren Standort.
function vegetation({trees,ways}){
 const cells=new Map(),key=(x,z)=>Math.floor(x/8)*1024+Math.floor(z/8)
 for(const table of [trees??[],ways.land.crowns])for(const [e,n,h] of table){
   if(h<=12)continue
   const x=e/4,z=n/4,id=key(x,z)
   if(!cells.has(id))cells.set(id,[])
   cells.get(id).push([x,z,Math.min(4.7,.066*h)])
 }
 return (x,z,r)=>{
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const cell=cells.get(key(x,z)+i*1024+j)
     if(cell?.some(([u,v,w])=>(x-u)**2+(z-v)**2<(r+w)**2))return true
   }
   return false
 }
}

const trim=[0x3d5c54,0x763a31,0x3b4d5c,0x595c56,0x7b5434,0x59623f,0x4c3f39]
const glass=[0x466371,0x2d4a5c,0x514c48,0x4e676a,0x37505c]
const loam=[0xa35839,0x815240,0x886858,0xc89a61]
const yard=t=>t==='yard'||t==='paved'
const garden=t=>t==='garden'||t==='patio'

// Die Front bleibt hinter dem bestehenden Kollisionsabstand von 28 cm.
// Alles, was weiter vorsteht, muss vollständig über Kopfhöhe liegen.
// Auch einen schrägen Boden seitlich und einen überhängenden Dachteil
// zwischen den vier Ecken des Vorbaus berücksichtigen.
function overhang(s,roofs,u,w,d,base,top,crown){
 const {free,p,at}=s
 const [midX,,midZ]=p(u,0,d)
 if(crown(midX,midZ,w*.5))return false
 for(let i=0;i<=6;i++){
   const a=u+w*(i/6-.5)
   for(let j=0;j<=3;j++){
     const v=.22+(d-.22)*j/3,[x,,z]=p(a,0,v)
     if(base-at(a,v)<2.34||!free(a,v,.168)||roofLimit(roofs,x,z)<top+.03)return false
     const cover=s.model.ways.cover(x,z)
     if(j>0&&(!garden(cover)&&!yard(cover)||s.model.footEdge?.(x,z,.22)))return false
   }
 }
 return true
}

// Echte Fensterachsen, Geschosszahl und Trauflinie, gestalterisch
// ergänzte Nutzung. Die Eingangsachse darf auch bei einem um die Ecke
// versetzten Adresspunkt nicht als Hofzugang interpretiert werden.
function choose(model,building,sides,crown){
 const {walls,roofs,id}=building,{ways}=model
 const points=homepoints[id],addresses=ways.land.addresses.get(id)??[]
 const seed=Math.abs(Math.imul(id,1597334677))
 const measured=hasBalcony(id)||sides.some(f=>f.galerie)
 let best
 for(const f of sides){
   if(f.belegt)continue
   const s=facade(model,f,walls),{free,p,at}=s
   const profile=f.treatment>>10,shop=profile===4
   const n=(seed+Math.round(f.x*297+f.z*173))>>>0
   const step=f.pitch,start=step*.5-(f.shift??0)
   const width=shop?.832*step:Math.min(step*.952,2.317)
   if(width<1.97||width>5.73)continue
   // Lieber eine vollständige, leicht seitlich versetzte Achse als
   // jede Reihe gleichmässig über die gesamte Rückwand wiederholen.
   const mid=Math.round(((.37+.064*(n%5))*f.len-start)/step)
   for(const delta of [0,-1,1,-2,2]){
     const index=mid+delta,rows=f.windowRows[index]
     if(!rows)continue
     const u=start+index*step,half=width*.5
     if(Math.min(u,f.len-u)<half+.18)continue
     const [x,,z]=p(u,0,.67),cover=ways.cover(x,z)
     if(!yard(cover)&&!garden(cover))continue
     const near=(a,b)=>(a-x)**2+(b-z)**2<(half+1.57)**2
     if(addresses.some(e=>near(e.x,e.z))||points?.some((a,i)=>i%2===0&&near(a,points[i+1])))continue
     const score=(garden(cover)?3:1)+(shop?3:1)*Number(yard(cover))+
       Math.min(f.len,15)*.24+f.dx+Math.min(rows,2)-Math.abs(delta)*.3
     if(best&&best.score>=score)continue
     const ends=[u-half,u-half/2,u,u+half/2,u+half]
     if(ends.some(a=>!free(a,.253,.16)||!free(a,.751,.41)))continue
     const feet=ends.map(a=>at(a,.184)),low=Math.min(...feet),high=Math.max(...feet)
     const level=f.h,h=f.floor
     const top=level+(shop?h*.796:h*.5+Math.min(h*.285,.886))+.157
     if(top>f.clear(u,half+.033)||top-high<2.02||level-low>.813)continue
     const part={s,id,index,u,x,z,cover,n,profile,score,low,high,level,top,width}
     if(shop){
       const drive=yard(cover)&&high-low<.268&&top-high>2.18&&ends.every(a=>
         [.72,1.32,2.46,3.38].every(v=>{
           const [x,,z]=p(a,0,v),type=ways.cover(x,z)
           return model.ground.valid(x,z)&&free(a,v,.38)&&Math.abs(at(a,v)-high)<.19*v+.1&&
             (yard(type)||type==='parking'||type==='road')
         }))
       part.kind=drive?'Tor':'Werkstatt'
     }else{
       const access=points&&cover==='patio'&&high-low<.164&&level-low<.19&&level-high>-.069&&
         [.49,.83,1.26].every(v=>{
           const [x,,z]=p(u,0,v)
           return model.ground.valid(x,z)&&ways.cover(x,z)==='patio'
         })
       part.kind=access?'Gartentür':points?'Wohnfenster':'Nebenraum'
       const door=level+h+.028,head=top+h
       const w=Math.min(f.len*.52,step*1.38,3.89),d=1.217+.117*(n%4)
       if(points&&!measured&&!access&&rows>=2&&n%5!==0&&f.dx>-.71&&w>2.55&&
         u>w*.5+.33&&f.len-u>w*.5+.33&&head<f.clear(u,half+.033)&&
         door+1.117<f.clear(u,w*.5)&&overhang(s,roofs,u,w,d+.233,door-.204,door+1.114,crown)){
         Object.assign(part,{kind:'Balkon',level:door,top:head,w,d})
       }else if(!access&&points&&rows>=2&&n%4===1&&head<f.clear(u,half+.033)&&
         overhang(s,roofs,u,width,.397,door-.121,door+1.08,crown)){
         Object.assign(part,{kind:'Fenstergitter',level:door,top:head,w:width,d:.354})
       }
     }
     best=part
     break
   }
 }
 return best
}

function railing({s:{box},u,level:y,n,d,w}){
 const c=trim[(n>>7)%7],lip=d<.5,post=w/2-.06,wood=n%3===0
 box(u,y-(lip?.05:.1),d*.5,w,lip?.108:.199,d+.015,n%2?0xc7bca3:0x918d84)
 box(u,y-.069,d,w,.097,.059,slate)
 const count=lip?2:3
 for(let i=0;i<=count;i++)box(u-post+i*post*2/count,y+.491,d-.03,.052,1.018,.063,c)
 for(const sign of [-1,1]){
   const x=u+sign*post
   box(x,y+.521,d*.5,.048,.845,d-.055,wood?0x825d42:0x849da1,wood?19:0)
   box(x,y+1,d*.5,.08,.063,d+.03,c)
 }
 box(u,y+1,d-.03,w,.068,.079,c)
 box(u,y+.096,d-.03,w,.06,.06,c)
 if(wood){
   for(let i=0;i<4;i++)box(u,y+.238+.197*i,d+.012,w,.165,.05,0x895a39,19)
 }else{
   for(let j=0;j<count;j++)
     box(u+post*((2*j+1)/count-1),y+.537,d-.03,2*post/count-.049,.813,.034,
       lip?0x879c96:n%2?0x6e888d:0xc5c7b6)
 }
 if(!lip&&n%4){
   const x=u+(n%2?1:-1)*w*.277
   box(x,y+.793,d+.076,.914,.232,.202,loam[(n>>4)%4])
   for(let i=-1;i<=1;i++){
     box(x+i*.277,y+.959,d+.104,.297,.108+((n+i)%3)*.065,.178,i===0?0x396047:0x71853e)
     box(x+i*.277,y+.967,d+.19,.131,.081,.07,n%2?0xce4d41:paper)
   }
 }
}

function dwelling(record){
 const {s:{box},kind,u,profile,width:w,n,top,level,high}=record
 const door=kind==='Gartentür'||record.d
 const bottom=door?Math.max(level,high):level+Math.max(.37,record.s.f.floor*.5-.886-.193)
 const h=top-bottom,y=bottom+h/2,c=trim[(n>>3)%7],slide=kind==='Nebenraum'&&n%3===1
 const span=door?Math.min(1.794,w-.181):profile===3?1.664:slide?1.194:1.376
 box(u,y,.041,w,h,.102,n%2?0xc8b99f:0xb8b6a8)
 box(u,y,.101,span+.094,h-.091,.064,c)
 box(u,y,.142,span-.063,h-.223,.03,glass[(n>>9)%5],kind==='Nebenraum'?paneMode(n,profile):wohnglas(n,profile,!!door))
 if(door){
   box(u+.145,y,.167,.052,h-.118,.042,paper)
   box(u+.221,bottom+1.117,.204,.037,.181,.062,charcoal)
   if(kind==='Gartentür'){
     const foot=record.low-.049
     box(u,(bottom+foot)/2,.108,w,bottom-foot+.008,.248,slate)
   }
 }else{
   box(u,bottom+.026,.096,w,.098,.249,0xc2bba9)
   if(slide){
     const side=n%2?-1:1
     box(u,top-.054,.158,w-.032,.072,.073,charcoal)
     box(u+.291*side,y,.188,.658,h-.147,.076,c,19)
     box(u+.078*side,y-.126,.221,.04,.186,.036,light)
   }else if(n%3===0){
     const closed=.195+(n%4)*.133
     box(u,top-h*closed/2-.025,.173,span+.013,h*closed,.054,c,35)
     box(u,top-h*closed-.031,.19,span+.031,.051,.056,steel)
   }else if(w>span+.362){
     for(const sign of [-1,1]){
       const sw=(w-span)*.5-.048,x=u+sign*(w-sw)*.5
       box(x,y,.111,sw,h-.113,.081,c,35)
       for(const t of [-1,1])box(x,y+t*h*.311,.157,sw,.057,.026,slate)
     }
   }
   if(kind==='Wohnfenster'&&n%5===2){
     const x=u+(n%2?.138:-.138)
     box(x,bottom+.148,.161,.946,.153,.139,loam[(n>>6)%4])
     for(const j of [-1,0,1]){
       box(x+.285*j,bottom+.251,.167,.29,.107,.128,j===0?0x476441:0x778641)
       box(x+.267*j,bottom+.312,.19,.092,.068,.089,n%2?0xc5412a:paper)
     }
   }
 }
 if(record.d)railing(record)
}

function workshop({s:{box},kind,u,top,high,low,width:w,n}){
 const c=trim[(n>>8)%7],h=top-high,y=high+h*.5
 box(u,(top+low)/2-.077,.035,w,top-low+.154,.102,charcoal)
 box(u,top-.066,.105,w,.124,.144,light)
 for(const sign of [-1,1])box(u+sign*(w/2-.047),y,.102,.096,h,.125,steel)
 if(kind==='Tor'){
   const wood=n%3===0
   box(u,y,.098,w-.191,h-.133,.054,c,wood?19:0)
   if(wood){
     box(u,y,.142,.067,h-.122,.059,slate)
     for(const sign of [-1,1]){
       const x=u+sign*w*.23
       box(x,y+.423,.14,w*.37,.475,.033,black)
       box(x,y+.423,.164,w*.37-.081,.38,.028,glass[n%5])
       box(u+sign*.126,high+1.106,.186,.04,.212,.047,light)
     }
   }else{
     const rows=Math.round(h/.376)
     for(let j=1;j<rows;j++)box(u,high+h*j/rows,.133,w-.204,.024,.032,slate)
     for(let i=-1;i<=1;i++){
       box(u+i*w*.287,high+h*.677,.159,w*.252,.269,.03,charcoal)
       box(u+i*w*.287,high+h*.677,.179,w*.229,.209,.023,glass[n%5])
     }
     box(u-w*.281,high+.69,.16,.284,.073,.069,black)
   }
   box(u,high+.077,.142,w-.155,.123,.089,slate)
 }else{
   box(u,(low+high)/2-.035,.096,w-.15,high-low+.257,.089,0x807c74)
   box(u,y,.091,w-.202,h-.15,.062,n%2?0xb5b2a4:0x8a8a7f,6)
   const wide=w-.365,band=h*.321
   box(u,y+h*.135,.144,wide,band,.052,0x304858)
   const count=Math.max(2,Math.round(w/1.09))
   for(let i=1;i<count;i++)box(u+wide*(i/count-.5),y+h*.135,.18,.057,band,.039,light)
   if(n%3===0){
     // Seitlicher Anschlusskasten mit aufgesetzter Klappe und Leitungen.
     const x=u+(n%2?.231:-.231)*w
     for(const side of [-1,1])box(x+.184*side,high+.284,.142,.042,.524,.046,slate)
     box(x,y-.454,.156,.73,.634,.134,c)
     box(x,y-.442,.207,.651,.538,.041,light)
     box(x+.19,y-.476,.224,.039,.119,.024,slate)
   }else{
     const x=n%2?u:u-wide*.163
     box(x,y-.424,.155,wide*.45,.471,.104,c)
     for(let i=-2;i<=2;i++)box(x,y-.424+i*.074,.201,wide*.417,.044,.071,steel)
   }
 }
}

export function hofdetails(model){
 const list=pending.get(model)??[]
 pending.delete(model)
 const buildings=new Map(model.buildings.map(b=>[b.id,b]))
 const crown=vegetation(model),groups=new Map(),records=[]
 for(const {id,sides} of list){
   const part=choose(model,buildings.get(id),sides,crown)
   if(!part)continue
   const {x,z}=part,X=Math.floor(x/144)*144+72,Z=Math.floor(z/144)*144+72
   const key=X*8192+Z
   if(!groups.has(key))groups.set(key,{X,Z,items:[]})
   groups.get(key).items.push(part)
   records.push(part)
 }
 // Pro räumlicher Gruppe nur ein neuer Satz massiver Körper. Die
 // Paneele verwenden denselben Fenstercode wie die Strassenfassaden.
 for(const {X,Z,items} of groups.values()){
   const group=model.kit.begin(X,0,Z)
   group.name='Huttwil · Hofseiten'
   for(const part of items){
     if(part.profile===4)workshop(part)
     else dwelling(part)
   }
   model.kit.end()
 }
 // Nur die noch freien Achsen der gewählten Wand weitergeben.
 if(records.length)model.hofseiten=records
 return records
}
