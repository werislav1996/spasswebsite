// Alle Teile sind in den lokalen Koordinaten ihres beweglichen Trägers
// aufgebaut. Hand und Flugmodell verwenden dieselben Formen.
import {PI,coal,iron,steel,nickel,brass,wood,leather,box,cyl,barrel,rod,ring,bevel,screw,facette,bake} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {aufnahmen41,stiele41} from './teile41.js'
const seiten=[-1,1],blau=0x384655,oliv=0x526048,signal=0xf39b37

// Gespiegelte Facetten brauchen auch die gespiegelte Wicklungsrichtung,
// damit beide Aussenseiten im Material und in der Tusche sichtbar sind.
function flaeche(q,c,spiegel,...punkte){
 facette(q,c,...(spiegel?punkte.reverse():punkte))
}
function klinge(b,hinten){
 const fach=hinten?-1:1
 const punkte=[[224,-43],[229,-68],[241,-97],[246,-115],[224,-121],
  [198,-124],[167,-121],[141,-113],[163,-100],[176,-86],[182,-69],[182,-44]]
 const ort=z=>hinten?-58-z:z
 for(const s of seiten){
  const x=12*s
  const v=punkte.map(([y,z])=>[x,y,ort(z)])
  const mitte=[x,203,ort(-77)]
  for(let j=0;j<v.length;j++)flaeche(b,iron,s===fach,mitte,v[j],v[(j+1)%v.length])
  for(const j of [3,4,5,6]){
   const [y,z]=v[j].slice(1),[h,d]=v[j+1].slice(1)
   flaeche(b,nickel,s!==fach,v[j],v[j+1],[0,h,d-8*fach],[0,y,z-8*fach])
  }
 }
 for(const j of [0,1,2,7,8,9,10,11]){
  const [y,z]=punkte[j],[h,d]=punkte[(j+1)%punkte.length]
  flaeche(b,steel,hinten,[-12,y,ort(z)],[12,y,ort(z)],[12,h,ort(d)],[-12,h,ort(d)])
 }
}
function ruecken(b,k){
 if(k==='doppelbeil')klinge(b,true)
 else if(k==='gabelkopf'){
  bevel(b,iron,0,202,14,31,37,30,6)
  for(const s of seiten){
   rod(b,steel,[0,202+10*s,22],[0,202+32*s,49],8)
   rod(b,nickel,[0,202+32*s,49],[0,202+25*s,79],5)
   screw(b,15*s,202,15,6)
  }
 }else if(k==='keilkopf'){
  bevel(b,iron,0,202,24,37,46,49,6)
  for(let j=0;j<4;j++)bevel(b,j===3?nickel:steel,0,203,37+11*j,34-j*8,49+5*j,13,2)
 }else if(k==='hammerbeil'){
  bevel(b,iron,0,202,18,31,35,41,6)
  bevel(b,blau,0,202,50,44,48,34,5)
  bevel(b,nickel,0,202,68,43,43,6,3)
  for(let i=-2;i<=2;i++)box(b,iron,0,202+7*i,71,35,2,3)
 }else{
  rod(b,coal,[0,205,3],[0,219,58],9)
  rod(b,steel,[0,219,55],[0,227,73],5)
 }
}
function stiel(b,k){
 if(k==='kurzholm'){
  bevel(b,iron,0,138,-20,23,103,32,5)
  for(const s of seiten)rod(b,blau,[0,12,s*10-8],[0,102,s*10-17],7)
  rod(b,coal,[0,-79,4],[0,27,-8],17)
  for(let i=0;i<6;i++)cyl(b,steel,0,-72+i*17,4-i*2,18,6,-.11)
  bevel(b,iron,0,-84,9,33,19,47,5)
  ring(b,steel,0,-94,25,11,3,0,PI/2)
  return
 }else if(k==='langholz'){
  rod(b,wood,[0,-199,15],[0,193,-27],16)
  for(const y of [-196,-172,-105,30,150,177])cyl(b,iron,0,y,-6-y*.11,18,9,-.11)
  for(let i=0;i<8;i++)cyl(b,leather,0,-97+i*16,5-i*1.8,18,13,-.11)
  bevel(b,leather,0,-201,16,36,37,38,8)
  ring(b,steel,0,-222,18,13,4,0,PI/2)
  return
 }else if(k==='holm'){
  for(const s of seiten){
   rod(b,steel,[0,19,s*12-8],[0,180,s*16-26],6)
   rod(b,iron,[0,62,s*13-13],[0,106,-19],4)
  }
  rod(b,coal,[0,-123,8],[0,34,-9],16)
  for(let i=0;i<7;i++)cyl(b,blau,0,-112+i*20,7-i*2.2,18,9,-.11)
  bevel(b,blau,0,30,-9,32,22,45,4)
  bevel(b,blau,0,168,-25,32,21,51,4)
 }else if(k==='esche'){
  rod(b,wood,[0,-152,10],[0,197,-28],17)
  for(let i=0;i<8;i++)cyl(b,leather,0,-93+i*16,5-i*1.8,18.5,11,-.11)
  for(const y of [-146,142,164])cyl(b,brass,0,y,-6-y*.11,19,8,-.11)
  for(const s of seiten)rod(b,leather,[s*11,-143,11],[s*11,-103,30],4)
  rod(b,leather,[-11,-103,30],[11,-103,30],4)
 }else{
  rod(b,blau,[0,-125,8],[0,195,-27],13)
  rod(b,coal,[0,-121,8],[0,54,-11],17)
  for(let i=0;i<13;i++)cyl(b,0x4b4a46,0,-112+13*i,7-i*1.35,18,6,-.11)
 }
 ring(b,steel,0,-123,10,14,4,0,PI/2)
}
export function beil41(b,g={}){
 for(const [y,r] of [[155,15],[164,18],[174,21]])cyl(b,coal,0,y,-23,r,11,-.11)
 bevel(b,blau,0,202,-29,41,56,72,8)
 for(const s of seiten)screw(b,s*21,203,-21,7)
 klinge(b,false)
 const kopf=teil(b,'Axtrücken'),griff=teil(b,'Stiel')
 ruecken(kopf,g.extra)
 stiel(griff,g.support)
 return {kopf,griff}
}
export function klaue41(q,s,k){
 if(k==='felszahn'){
  rod(q,iron,[s*35,0,14],[s*68,0,24],8)
  rod(q,steel,[s*68,0,24],[s*55,0,63],7)
  rod(q,nickel,[s*55,0,63],[s*47,0,60],4)
  cyl(q,blau,50*s,0,19,11,19)
 }else if(k==='eisgriff'){
  rod(q,blau,[s*46,0,15],[s*29,0,78],9)
  for(let i=0;i<4;i++){
   const x=s*(44-4*i)
   rod(q,steel,[x,0,30+i*14],[x-14*s,0,37+i*14],4)
  }
  rod(q,nickel,[s*29,0,78],[s*20,0,84],5)
 }
}
export function ausleger41(q,s,t,k){
 if(k==='fachwerk'){
  rod(q,steel,[0,-9,0],[s*50,-6,t*25],4)
  for(let i=0;i<3;i++){
   const x=i*15*s,z=i*7.5*t
   rod(q,iron,[x,-9,z],[x+10*s,3,z+5*t],3)
  }
  rod(q,blau,[0,0,-21*t],[s*50,3,t*25],5)
  cyl(q,signal,s*50,10,t*25,16,5)
 }else if(k==='sprint'){
  // Das Delta liegt unter dem Propeller und dreht mit dem Ausleger.
  const v=[[0,0,13*t],[50*s,0,25*t],[0,0,-30*t]]
  const oben=v.map(([x,y,z])=>[x,y+7,z])
  flaeche(q,blau,s!==t,...oben)
  flaeche(q,iron,s===t,...v)
  for(let j=0;j<3;j++){
   const i=(j+1)%3
   flaeche(q,j?steel:coal,s!==t,v[j],v[i],oben[i],oben[j])
  }
  rod(q,signal,oben[0],oben[1],2)
 }
}
function stativ(q,k){
 if(k==='platte46'){
  for(const s of seiten){
   rod(q,iron,[0,0,0],[s*13,0,-29],10)
   barrel(q,oliv,0,-128,10,211,13*s)
   rod(q,steel,[s*13,0,-229],[0,0,-326],8)
  }
  for(const z of [-31,-114,-218])bevel(q,coal,0,0,z,53,26,18,4)
  barrel(q,iron,0,-330,18,27)
  barrel(q,coal,0,-352,39,17)
  ring(q,steel,0,0,-354,37,4)
 }else if(k==='gitterbein'){
  for(const s of seiten){
   rod(q,oliv,[0,0,0],[s*22,-3,-63],8)
   rod(q,oliv,[s*22,-3,-63],[s*19,-3,-285],8)
   rod(q,iron,[s*19,-3,-285],[0,0,-348],8)
   rod(q,steel,[s*21,-3,-67],[s*-20,-3,-170],4)
   rod(q,steel,[s*20,-3,-170],[s*-19,-3,-274],4)
  }
  bevel(q,coal,0,0,-346,83,21,56,5)
  bevel(q,iron,0,-15,-367,78,39,10,5)
 }else{
  barrel(q,blau,0,-98,13,204)
  barrel(q,nickel,0,-252,9,165)
  for(const z of [-22,-178,-208])barrel(q,coal,0,z,16,15)
  bevel(q,iron,0,0,-338,31,28,39,6)
  bevel(q,coal,0,-17,-342,37,12,102,4)
  for(const s of seiten)rod(q,steel,[0,-17,-342+s*47],[0,0,-342+s*65],6)
 }
}
function sucher(q,k){
 for(const y of [22,80]){
  if(k==='tubus'){
   barrel(q,coal,y,-262,32,24,-77)
   for(let i=0;i<12;i++){
    const u=PI*i/6,h=Math.cos(u),l=22+h*17
    box(q,blau,-77+31*Math.sin(u),y+31*h,-272-l/2,17,4,l,0,0,-u)
   }
  }else{
   bevel(q,blau,-77,y,-243,72,65,49,10)
   for(const s of seiten)for(let i=0;i<4;i++)
    box(q,steel,-77+s*36,y,-224-i*12,9,51,5)
   ring(q,iron,-77,y,-268,29,5)
  }
 }
}
function fokusring(q,k){
 if(k==='fassung'){
  ring(q,steel,0,0,0,31,2)
  for(const s of seiten)for(const t of seiten)rod(q,blau,[s*11,t*11,0],[s*22,t*22,0],4)
 }else{
  for(const s of seiten){
   bevel(q,iron,s*22,-11,0,17,23,23,4)
   for(const z of [-5,5])screw(q,s*31,-11,z,4)
  }
  bevel(q,steel,0,-22,0,51,10,19,4)
 }
}
function buegel(q,k){
 if(k==='mulde'){
  bevel(q,coal,0,-69,-349,36,29,122,9)
  for(let i=0;i<5;i++)cyl(q,iron,0,-76,-301-24*i,12,34,0,0,PI/2)
 }else{
  for(const s of seiten){
   rod(q,steel,[s*6,-56,-295],[s*6,-15,-405],6)
   rod(q,blau,[s*6,-56,-405],[s*6,-15,-405],7)
  }
 }
}
function laufbett(q,k){
 for(const s of seiten){
  if(k==='speichen'){
   for(let i=0;i<4;i++)rod(q,steel,[s*33,-30,-187-29*i],[s*33,-1,-216-29*i],5)
   bevel(q,blau,s*33,-33,-246,13,10,149,3)
  }else{
   bevel(q,blau,s*33,-12,-246,17,46,142,6)
   for(let i=0;i<6;i++)bevel(q,coal,s*41,-17,-194-21*i,7,26,13,3)
  }
 }
}

// Beim ersten Einbau erzeugen, anschliessend nur die beteiligten Gruppen
// schalten. Keine kopierten Meshes an abgebauten oder ruhenden Waffen.
function wechsel(f,feld,k,serie,bau){
 const fach=f[feld]??={teile:new Map()}
 if(fach.wahl===k)return
 for(const q of fach.aktiv??[])q.visible=false
 if(serie)for(const q of serie)q.visible=k==='none'
 if(!fach.teile.has(k)){
  const teile=[]
  if(k!=='none')bau((eltern,name,zeichne,...args)=>{
   const p=teil(eltern,name)
   zeichne(p,...args,k)
   teile.push(bake(p))
  })
  fach.teile.set(k,teile)
 }
 fach.aktiv=fach.teile.get(k)
 for(const q of fach.aktiv)q.visible=true
 fach.wahl=k
}
export function ausstatten41(a,k,griff){
 const {id,neu:f}=a
 if(id==='tomahawk'&&f.stiel41?.wahl!==griff){
  wechsel(f,'stiel41',griff,[f.axt41.griff],bauen=>bauen(f.beil,stiele41[griff][0],stiel))
 }
 if(f.extra41?.wahl===k)return
 const serie=id==='tomahawk'?[f.axt41.kopf]:id==='m2'?f.beine.map(q=>q.getObjectByName('Serienbein')):null
 wechsel(f,'extra41',k,serie,bauen=>{
  const name=aufnahmen41[id][1][k][0]
  switch(id){
  case 'chronos':bauen(f.energie,name,fokusring);break
  case 'gaemse':f.krallen.forEach((q,i)=>bauen(q,name,klaue41,i?1:-1));break
  case 'javelin':bauen(a.body,name,sucher);break
  case 'intervention':bauen(a.body,name,buegel);break
  case 'tomahawk':bauen(f.beil,name,ruecken);break
  case 'billard':bauen(f.kippblock,name,laufbett);break
  case 'hornisse':for(const {arm,s,t} of f.rotoren)bauen(arm,name,ausleger41,s,t);break
  case 'm2':for(const q of f.beine)bauen(q,name,stativ);break
  }
 })
}

// Die Werkstattmarken sitzen auf den bewegten Teilen statt am Hauptgriff.
export function anker41(a){
 const {body:b,neu:f,points:p}=a
 const ort=(q,parent,x,y,z)=>{
  parent.add(q)
  q.position.set(x,y,z)
 }
 switch(a.id){
 case 'chronos':ort(p.extra,f.energie,-23,-7,0);break
 case 'gaemse':ort(p.extra,f.krallen[0],-42,0,25);break
 case 'javelin':ort(p.extra,b,-107,64,-251);break
 case 'intervention':ort(p.extra,b,-13,-65,-346);break
 case 'tomahawk':
  ort(p.extra,f.beil,-16,203,2)
  ort(p.support,f.beil,-13,87,-15)
  break
 case 'billard':
  ort(p.extra,f.kippblock,-32,-11,-241)
  f.kippblock.add(p.barrel,p.support,p.laser)
  break
 case 'hornisse':ort(p.extra,f.rotoren[0].arm,-26,2,-13);break
 case 'm2':ort(p.extra,f.beine[0],0,0,-212);break
 }
}
