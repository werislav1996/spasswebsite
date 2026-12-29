import {zufuhr39} from './arms-zufuhr39.js'
import {spirale104} from './arms-spirale104.js'
import {fenster109} from './arms-magazin109.js'
import {rahmen38} from './arms-rahmen38.js'
// Acht eigene Mechaniken. Der gemeinsame Ursprung von Handkamera und
// Werkbank bleibt die Griffachse. Nur bewegliche Baugruppen bleiben getrennt.
import {PI,K,coal,iron,steel,nickel,red,brass,leather,wood,box,cyl,barrel,rod,ring,bevel,screw,streak} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {snakeMagazin,afMagazin} from './arms-magazine38.js'
import {modell100} from './arms-100-daten.js'
import {doppel128,afLaser} from './arms-128-daten.js'
import {mitLaser} from './werkstatt-teile.js'
import {details128} from './werkstatt-128.js'
import {mechanik39} from './arms-kit39.js'
import {halterVorrat} from './munition.js'
import {seiten128} from './mechanik128.js'
import {form} from './arms-form31.js'
import {unterhebel} from './arms-schafthals.js'
import {schaftfarbe} from './arms-serienschaefte.js'

const seiten=[-1,1],blau=0x384655,mint=0x64efe2,nuss=0x884323
const reihe=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
function rillen(q,x,y,z,n,h=14){
 for(const s of seiten)for(let i=0;i<n;i++)box(q,coal,x*s,y,z-i*7,3,h,3,.27)
}
function maserung(q,x,y,z,l){
 for(const s of seiten)for(let i=0;i<4;i++)
  streak(q,i%2?leather:0xde9a58,x*s,y+4*i-6,z+i*4,l-i*8,1.1,.017*(i-2))
}
function patrone(p,r,d,c=brass){
 barrel(p,c,0,0,r,d)
 barrel(p,brass,0,d/2-2,r+.6,5)
 barrel(p,nickel,0,d/2+1,r*.4,2)
 barrel(p,leather,0,-d/2,r*.7,7)
}
function bolzen(p,y,z){
 barrel(p,steel,y,z,3.6,146)
 barrel(p,iron,y,z-76,5,15)
 for(const s of seiten)box(p,mint,0,y+s*4,z+54,3,4,25,.07*s)
}
export function magazin128(parent,a,n,witness,k){
 if(a.id==='snake')return snakeMagazin(parent,n,witness,k)
 if(a.id==='af2011')return afMagazin(parent,n,witness,k)
 const p=teil(parent,'Magazinkörper'),top=teil(p,'Zubringerpatrone')
 if(a.id==='luchs'){
  const h=n*12+12
  for(const s of seiten){
   bevel(p,blau,0,-h/2,s*75,36,h,11,3)
   box(p,k==='clear'?0x487d88:iron,s*15,-h/2,17,5,h,k==='clear'?7:19)
  }
  bevel(p,coal,0,-h,0,39,10,168,3)
  // Der oberste Bolzen liegt im Spannschlitten, die übrigen im Magazin.
  for(let i=1;i<n;i++)bolzen(teil(parent,'Kontrollloch-'+i),5-12*i,0)
  witness(p,n,-18,-4,17,h-10,12,true).userData.felder=n
  return [-17,-h*.67,18]
 }
 const w=28,h=k==='stick'?111:k==='long'?59:k==='drum'?72:26
 bevel(p,iron,0,-h/2,6,w,h,39,3)
 barrel(top,brass,0,6,5,28)
 box(p,coal,0,-h*.5,26,10,h-12,3)
 bevel(p,coal,0,-h,6,w+7,11,47,4)
 box(p,mint,0,-h+5,6,w+4,3,45)
 if(k==='drum'){
  const r=teil(p,'Trommel · alien',0,-h,6)
  barrel(r,coal,0,0,54,60)
  ring(r,steel,0,0,-30,46,3)
  barrel(r,iron,0,-30,22,8)
  spirale104(r,n,54,23.5)
  parent.userData.plakette=[-54,-h,6,-PI/2]
 }else{
  fenster109(p,n,-w/2-1,-4,6,h-8,19)
  parent.userData.plakette=[0,-h+10,28,0]
 }
 return [-w/2,-h*.73,6]
}

// Serie und Kit teilen die Grundform. Die drei Wechselrahmen bringen
// eigene Profile und, wo nötig, Einsätze für die beweglichen Gruppen mit.
export function schale128(p,a,key='none'){
 if(rahmen38(p,a,key))return
 const {id}=a,{w}=modell100[id],klassik=key==='none'&&['nitro','axe'].includes(id)
 const modern=key.startsWith('kit')
 const c=klassik?nuss:modern?blau:coal,ak=klassik?brass:modern?steel:nickel
 if(id==='luchs'){
  bevel(p,c,0,1,-33,w,47,144,8)
  for(const s of seiten){
   bevel(p,iron,25*s,-2,-194,11,41,209,4)
   bevel(p,c,s*22,40,-54,9,66,104,4)
   for(const z of [-19,-88])screw(p,s*27,51,z,4)
  }
  bevel(p,c,0,-7,-367,54,38,192,8)
  rillen(p,27,-6,-284,16,25)
  bevel(p,blau,0,69,-42,47,13,148,5)
  for(const s of seiten){
   bevel(p,iron,s*25,46,-46,7,26,86,5)
   box(p,K,s*29,47,-46,3,14,66)
   for(let i=0;i<4;i++)box(p,ak,s*31,47,-26-13*i,2,11,6,-.37)
  }
 }else if(id==='nitro'){
  if(klassik){
   form(p,schaftfarbe(id),[[-8,2,29,27],[13,2,29,27],[25,-5,25,24],[45,-19,21,20],[55,-24,19,18]])
   form(p,steel,[[-104,-11,30,13],[-94,-11,37,17],[-70,-12,37,18],[-13,-12,37,18],
    [3,-13,33,17],[19,-14,26,13]])
   for(const s of seiten){
    cyl(p,iron,s*37,-12,-91,10,4,0,0,PI/2)
    screw(p,s*39,-12,-91,5)
   }
  }else{
   bevel(p,c,0,3,34,61,56,119,12)
   bevel(p,iron,0,-12,-44,75,34,116,9)
  }
  bevel(p,coal,0,10,2,71,45,29,8)
  bevel(p,iron,0,37,5,31,12,49,4)
  for(const s of seiten){
   for(const z of [klassik?-74:-82,-9])screw(p,s*38,-12,z,6)
   for(let j=0;j<5;j++){
    const z=-63+j*11
    streak(p,ak,s*38,-14,z,13,1.7,j%2?.63:-.63)
    ring(p,ak,s*38,-8+Math.cos(j*PI)*3,z,4,1,0,PI/2)
   }
  }
 }else if(id==='judge'||id==='rsh12'){
  const r=id==='rsh12'
  bevel(p,c,0,9,7,w,68,62,12)
  bevel(p,iron,0,r?51:38,-71,w*.68,13,163,4)
  bevel(p,c,0,r?-16:-20,-68,w*.76,16,134,5)
  bevel(p,c,0,11,r?-165:-142,w*.76,r?65:53,r?109:64,7)
  rillen(p,w*.38,r?21:-1,r?-131:-122,r?10:5)
  if(r){
   bevel(p,blau,0,36,-176,39,21,138,6)
   for(let i=0;i<9;i++)box(p,iron,0,48,-123-i*13,35,6,7)
   for(const s of seiten)for(let i=0;i<4;i++)box(p,K,s*20,37,-158-20*i,3,12,10,.38)
  }else{
   barrel(p,steel,-1,-157,7,53)
   bevel(p,steel,0,34,-143,24,13,98,4)
   for(let i=0;i<5;i++)box(p,K,0,41,-117-i*15,23,3,7)
  }
  for(const s of seiten){
   screw(p,s*w/2,7,14,6)
   box(p,ak,s*w/2,28,0,4,6,22)
  }
 }else if(id==='alien'||id==='af2011'){
  const sport=id==='alien'
  bevel(p,c,0,-8,-65,w,28,201,8)
  bevel(p,c,0,-14,4,w,43,55,6)
  if(sport){
   // Die flache Alu-Brücke sitzt fest auf beiden Pfeilern.
   bevel(p,blau,0,31,-67,33,11,188,4)
   for(const z of [-132,14])bevel(p,c,0,15,z,31,36,19,5)
   for(const s of seiten){
    box(p,key==='none'?mint:ak,s*16,30,-61,3,3,132)
    rod(p,steel,[s*14,31,-139],[s*13,-11,-164],4)
    for(let j=0;j<4;j++)box(p,blau,s*17,30,-16-10*j,2,7,4,.29)
   }
  }else{
   for(const s of seiten){
    rod(p,steel,[s*14,8,23],[s*14,21,37],5)
    ring(p,steel,s*14,23,39,6,2,0,PI/2)
    rod(p,iron,[s*17,-13,12],[s*17,-4,41],5)
   }
  }
  for(const s of seiten){
   screw(p,s*w*.5,-5,11,4)
   bevel(p,ak,s*w*.5,-5,-36,6,9,35,3)
  }
  rillen(p,w/2,-10,-99,8,11)
 }else if(id==='axe'){
  bevel(p,klassik?0xb08852:c,0,6,-34,w,55,155,9)
  if(klassik)form(p,nuss,[[20,-2,20,22],[42,-5,22,23],[55,-12,21,21],[71,-26,18,17]])
  else bevel(p,c,0,-4,48,43,47,62,9)
  rod(p,iron,[0,8,27],[0,29,42],7)
  bevel(p,steel,0,28,42,19,6,16,3)
  bevel(p,c,0,-11,-226,49,48,195,10)
  if(klassik)maserung(p,25,-12,-234,162)
  else rillen(p,25,-8,-157,19)
  for(const s of seiten){
   for(const z of [-88,14])screw(p,s*25,5,z,5)
   box(p,K,s*24,12,-46,4,17,55)
   box(p,steel,s*26,17,-46,2,3,49)
  }
 }else if(id==='snake'){
  bevel(p,c,0,4,-57,w,53,212,9)
  bevel(p,iron,0,-31,-119,92,32,86,7)
  for(const s of seiten){
   bevel(p,c,s*23,12,-281,40,61,237,8)
   for(let j=0;j<11;j++)box(p,K,s*43,17,-187-19*j,4,17,11,.36)
   box(p,ak,s*43,-5,-266,3,3,174)
  }
  bevel(p,blau,0,45,-73,47,43,203,8)
  bevel(p,iron,0,-13,-302,59,26,144,5)
  for(let j=0;j<13;j++)box(p,coal,0,68,10-j*14,36,6,8)
 }
}

function laeufe(a){
 const {id,lauf:q}=a,{front,y,r}=modell100[id],x=doppel128[id]
 const start=id==='nitro'?108:id==='judge'||id==='rsh12'?111:75
 for(const s of x?seiten:[0]){
  const versatz=s*(x||0)
  barrel(q,id==='nitro'?blau:iron,y,-(front+start)/2,r,front-start,versatz)
  barrel(q,coal,y,9-front,r+.9,19,versatz)
  barrel(q,K,y,-front,r*.8,3,versatz)
  ring(q,nickel,versatz,y,-front-1,r*.78,1)
 }
 if(x){
  bevel(q,coal,0,y+3,25-front,2*x,13,13,3)
  if(id==='nitro')bevel(q,iron,0,22,-(front+start)/2,9,12,front-start,3)
 }
}
function armbrust(a){
 const {neu:f,body:b,lauf:q}=a
 for(const s of seiten)bevel(q,iron,s*12,17,-329,11,18,493,4)
 bevel(q,blau,0,13,-546,111,27,52,6)
 bevel(q,coal,0,27,-555,25,14,24,4)
 for(let j=0;j<3;j++){
  const breite=[189,233,262][j],d=[7,10,13][j]
  const paar=teil(q,['Kurze Wurfarme','Wurfarme','Verstärkte Wurfarme'][j])
  ;(f.arme??=[]).push(paar)
  paar.visible=j===1
  paar.seiten=seiten.map(s=>{
   const arm=teil(paar,'Federarm',s*34,23,-540)
   const x=s*(breite-34)
   for(const y of [-10,11]){
    rod(arm,blau,[0,y,0],[x*.64,y,18],d)
    rod(arm,coal,[x*.64,y,18],[x,y,92],d*.85)
   }
   cyl(arm,iron,x,0,92,31,13)
   cyl(arm,brass,x,0,92,9,34)
   for(let i=0;i<4;i++)box(arm,steel,x*.34+s*i*7,10,8,3,2*d+1,d*2+1)
   return arm
  })
 }
 f.sehnen=seiten.map(()=>{
  const sehne=teil(b,'Zugsehne')
  barrel(sehne,steel,0,-.5,1.7,1)
  return sehne
 })
 f.schlitten=teil(b,'Spannschlitten')
 bevel(f.schlitten,steel,0,29,0,39,16,17,4)
 f.pfeil=teil(f.schlitten,'Aufgelegter Bolzen',0,3,-83)
 bolzen(f.pfeil,0,0)
 f.spanner=teil(b,'Spannhebel',-29,-3,-278)
 rod(f.spanner,steel,[0,0,0],[0,-9,157],5)
 bevel(f.spanner,coal,0,-9,152,27,27,74,7)
 rillen(f.spanner,13,-8,178,8)
}
function express(a){
 const {body:b,neu:f,lauf}=a
 f.gelenk=teil(b,'Kipplauf',0,-16,-98)
 f.rohre=teil(f.gelenk,'Laufpaar',0,16,98)
 f.rohre.add(lauf)
 bevel(f.rohre,iron,0,-1,-114,69,32,37,6)
 const q=f.serienVorderschaft=teil(f.rohre,'Serienvorderschaft')
 bevel(q,wood,0,-12,-275,59,34,253,12)
 maserung(q,30,-14,-295,177)
 for(const z of [-390,-166])bevel(q,coal,0,-8,z,63,38,13,5)
 f.kammern=seiten.map(s=>{
  barrel(f.rohre,blau,13,-62,17,99,s*17)
  barrel(f.rohre,K,13,-13,13,4,s*17)
  const p=teil(f.rohre,'Patronenboden',s*17,13,-10)
  barrel(p,brass,0,-2,11,6)
  barrel(p,nickel,0,2,4,3)
  return p
 })
 f.schieber=teil(b,'Verschlusshebel',0,37,12)
 bevel(f.schieber,steel,0,3,27,14,8,67,4)
 f.einlage=teil(f.rohre,'Expresspatrone')
 patrone(f.einlage,10,87)
}
function revolver(a){
 const {neu:f,body:b,id}=a,r=id==='rsh12'
 f.trommelY=r?20:7
 f.radius=r?-18:15
 f.tiefe=r?91:81
 f.ausschwenken=teil(b,'Trommelkran',0,-17,-102)
 rod(f.ausschwenken,iron,[0,0,0],[0,30,0],8)
 f.zylinder=teil(f.ausschwenken,'Fünfschusstrommel',0,17+f.trommelY,0)
 const q=f.zylinder,d=f.tiefe
 barrel(q,r?blau:steel,0,d/2,r?30:26,d)
 f.kammern=reihe(5,i=>{
  const u=i*2*PI/5,x=Math.sin(u)*f.radius,y=Math.cos(u)*f.radius
  barrel(q,K,y,d,10,3,x)
  barrel(q,coal,y*1.37,d/2,7,d-12,x*1.37)
  box(q,iron,Math.sin(u)*(r?30:26),Math.cos(u)*(r?30:26),d*.55,7,3,d*.55,0,0,-u)
  const k=teil(q,'Kammer '+(i+1),x,y,d+1)
  barrel(k,brass,0,0,r?9:8,4)
  barrel(k,nickel,0,2,5,2)
  return k
 })
 barrel(q,iron,0,d+2,5,7)
 f.einlage=teil(q,'Lader')
 f.speed=teil(f.einlage,'Schnelllader')
 barrel(f.speed,coal,0,35,28,16)
 barrel(f.speed,steel,0,49,12,18)
 f.patronen=f.kammern.map(()=>{const k=teil(f.einlage,'Patrone');patrone(k,r?8.5:7.5,48);return k})
 f.hammer=teil(b,'Hahn',0,20,24)
 rod(f.hammer,steel,[0,0,0],[0,16,13],6)
 bevel(f.hammer,iron,0,16,16,15,7,18,3)
}
function hebel(a){
 const {body:b,neu:f}=a
 barrel(b,iron,-14,-236,12,270)
 f.rohrPlus=teil(b,'Verlängertes Röhrenmagazin')
 barrel(f.rohrPlus,coal,-14,-393,12,58)
 f.unterhebel=teil(b,'Unterhebel',0,-19,-59)
 const lager=f.serienHebel=teil(f.unterhebel,'Serienbügel')
 unterhebel(a.holzHebel=teil(lager,'Flacher Unterhebel'),a.id)
 const q=a.wechselHebel=teil(lager,'Hoher Unterhebel')
 q.visible=false
 rod(q,iron,[0,0,0],[0,-42,8],5)
 rod(q,iron,[0,-42,8],[0,-51,53],5)
 rod(q,iron,[0,-51,53],[0,-70,88],5)
 rod(q,iron,[0,-70,88],[0,-67,121],5)
 rod(q,iron,[0,-67,121],[0,-52,132],5)
 rod(q,iron,[0,-52,132],[0,-8,102],5)
 f.einlage=teil(b,'Schrotpatrone')
 patrone(f.einlage,8,57,red)
}
export function bau128(a){
 const {id,neu:f,body:b}=a
 f.serie128=true
 if(id==='luchs')armbrust(a)
 else laeufe(a)
 if(id==='nitro')express(a)
 if(id==='rsh12'||id==='judge')revolver(a)
 if(id==='axe')hebel(a)
 if(['alien','af2011','snake','axe'].includes(id)){
  const snake=id==='snake',alien=id==='alien',axe=id==='axe'
  f.verschluesse=(snake?seiten:[0]).map(s=>{
   const q=s?teil(b,s<0?'Verschluss links':'Verschluss rechts'):a.slide
   if(axe){bevel(q,steel,0,14,-52,53,15,53,3);return q}
   const x=snake?44:alien?18:24
   if(!snake)bevel(q,alien?iron:blau,0,alien?13:17,-70,x*2,alien?19:29,alien?165:199,6)
   for(const t of s?[s]:seiten){
    const z=snake?-107:alien?-50:-56
    bevel(q,K,x*t,13,z,5,16,snake?68:44,4)
    bevel(q,steel,(x+3)*t,13,z-4,3,12,snake?48:31,3)
    if(snake)barrel(q,iron,14,z+8,7,55,25*t)
   }
   if(!snake)rillen(q,x,15,5,5)
   return q
  })
 }
 zufuhr39(a)
}

// Unterhalb der Kit-Skala hat jedes Magazin sein eigenes Sichtfenster.
// Die Füllung wächst ab der Nullmarke, auch bei einem teilgefüllten Paar.
function magazinfenster(a,p){
 const fenster=seiten.map((s,i)=>{
  const ort=i?'rechts':'links'
  bevel(p,iron,s*46,9,0,10,16,47,3)
  const rand=teil(p,'Magazinfenster '+ort,s*51,0,0)
  rand.rotation.y=s*PI/2
  bevel(rand,steel,0,0,0,56,25,10,4)
  bevel(rand,K,0,0,5,49,20,3,3)
  for(let j=0;j<=4;j++)box(rand,j===4?mint:nickel,10*j-20,6,7,2,3,1)
  const band=teil(rand,'Füllung '+ort,-20,-2,7)
  box(band,brass,20,0,0,40,7,2)
  const leer=teil(rand,'Leer '+ort,0,-2,7)
  for(const r of seiten)box(leer,red,0,0,0,14,3,2,0,0,r*PI/4)
  // Über der Skala sind die obersten Patronen direkt zu sehen.
  bevel(p,steel,s*46,27,0,10,30,52,3)
  box(p,K,s*51,27,0,3,22,44)
  const patronen=reihe(4,j=>{
   const q=teil(p,'Sichtpatrone',s*53,34-j*5,0)
   box(q,brass,0,0,0,2,3,38)
   return q
  })
  return {band,leer,patronen}
 })
 p.pose33=(g,v)=>{
  p.position.set(0,-56,a.magHome[2])
  const stand=seiten128(g),f=a.neu
  for(const [i,{band,leer,patronen}] of fenster.entries()){
   // Das entnommene Magazin behält bis zum Einrasten seine Ladung.
   // Nur das Fenster am freien Schacht muss schon leer sein.
   const draussen=v.reload?.seiten128&&i===f.aktiv&&
    (a.spare.visible||!f.ziel.visible||f.ziel.position.y<-15)
   const n=draussen||!a.mag.visible?0:stand[i].n
   band.visible=n>0
   band.scale.x=n?n*2/v.cap:1
   leer.visible=!n
   for(const [j,q] of patronen.entries())q.visible=j<n
  }
 }
}

// Die Zubehörteile werden erst beim ersten Einbau gebacken.
export function zubehoer128(a,p,k){
 const {id,neu:f}=a
 const an=(x,y,z)=>{p.pose33=()=>p.position.set(x,y,z)}
 // Etuis beider Hände teilen die Reserve. Erst die rechte, dann die
 // linke Seite füllen, damit dieselbe Patrone nicht doppelt zu sehen ist.
 const vorrat=patronen=>{
  p.vorrat33=g=>{
   const vorhanden=halterVorrat(g)-(a.side<0?patronen.length:0)
   for(const [i,q] of patronen.entries())q.visible=i<vorhanden
  }
 }
 switch(k){
 case 'sehne':
  for(const s of seiten)ring(p,brass,s*15,0,0,8,2)
  p.pose33=()=>p.position.copy(f.schlitten.position)
  break
 case 'dampfer':
  for(const s of seiten){
   rod(p,steel,[s*20,0,0],[s*89,0,41],5)
   barrel(p,coal,0,52,16,38,s*89)
   ring(p,mint,s*89,0,60,16,2)
  }
  an(0,9,-540);break
 case 'halter':
  bevel(p,leather,0,0,0,14,63,91,7)
  vorrat([-29,0,29].map(z=>{
   const q=teil(p,'Reservepatrone',10,0,z)
   cyl(q,id==='axe'?red:brass,0,0,0,10,63)
   cyl(q,id==='axe'?brass:nickel,0,32,0,11,5)
   for(const h of [-12,10])ring(p,leather,10,h,z,11,2,PI/2)
   return q
  }))
  an(id==='axe'?27:32,0,id==='axe'?-229:42);break
 case 'mantel':
  f.rohre.add(p)
  for(const s of seiten){
   barrel(p,coal,13,0,17,164,17*s)
   for(let i=0;i<9;i++)box(p,steel,s*34,13,i*15-60,2,17,5,.34)
  }
  an(0,0,-434);break
 case 'speedloader':
  // Die Halterung bleibt am Griff, den Lader selbst führt die Hand.
  bevel(p,iron,0,0,0,15,41,32,5)
  for(let i=0;i<5;i++)box(p,brass,7,13-6*i,0,3,3,18)
  an(21,-67,11);break
 case 'etui':
  bevel(p,leather,0,0,0,21,53,35,5)
  vorrat(reihe(3,i=>{
   const q=teil(p,'Reservepatrone',0,18,i*11-11)
   cyl(q,brass,0,0,0,5,28)
   return q
  }))
  an(-21,-68,12);break
 case 'trichter':
  bevel(p,iron,0,0,0,id==='alien'?49:61,15,60,6)
  bevel(p,coal,0,-6,0,id==='alien'?51:63,7,62,3)
  an(0,-99,15);break
 case 'bruecke':
  for(const s of seiten)bevel(p,steel,s*18,0,0,5,12,129,3)
  box(p,blau,0,4,0,39,5,121)
  an(0,30,-58);break
 case 'spin':
  f.unterhebel.add(p)
  rod(p,steel,[0,-36,8],[0,-70,9],5)
  rod(p,iron,[0,-70,9],[0,-94,100],6)
  rod(p,steel,[0,-94,100],[0,-86,129],5)
  rod(p,steel,[0,-86,129],[0,-52,132],5)
  an(0,0,0);break
 case 'doppelpunkt':{
  bevel(p,iron,0,0,0,20,22,48,5)
  barrel(p,coal,0,-24,9,15)
  barrel(p,K,0,-32,6,3)
  const licht=teil(p,'Zweite Laserdiode',0,0,-34)
  barrel(licht,red,0,0,5,2)
  p.pose33=g=>{
   p.position.set(a.side*afLaser.x,afLaser.y,afLaser.z+34)
   licht.visible=mitLaser(g.laser)
  }
  break
 }
 case 'fenster':magazinfenster(a,p);break
 case 'buegel':
  for(const s of seiten)rod(p,steel,[s*37,0,32],[s*48,-21,0],6)
  rod(p,coal,[-48,-21,0],[48,-21,0],6)
  an(0,-26,-183);break
 }
}
const lager={
 luchs:[30,-1,-179,6],nitro:[37,-11,-38,2],rsh12:[23,18,-154,5],
 judge:[21,0,-143,5],alien:[17,27,-81,1],axe:[24,-8,-49,1],
 af2011:[23,-7,-95,2],snake:[44,-29,-119,2]
}
export const anker128=Object.fromEntries(Object.entries(lager).map(([id,[x,y,z]])=>[id,[-x-9,y,z]]))
export function kit128(f,{riegel}){
 const {a,q,t}=f,{id}=a,[x,y,z,n]=lager[id],l=n>2?n*8+8:49
 const c=f.c=t?0x253844:0x856848
 f.akzent=t?mint:0xffb948
 for(const s of seiten){
  bevel(q,c,x*s,y-5,z,11,26,l+17,5)
  for(const d of [-1,1])screw(q,s*(x+6),y-7,z+d*(l/2+3),3)
  if(!t&&s<0)rillen(q,x+5,y-6,z+12,5,9)
 }
 riegel(f,x+7,y-13,z)
 if(!t)return
 f.detailBau=(_,neu)=>{
  const p=neu(q,details128[id].options[1].label,-x-9,y,z)
  bevel(p,coal,0,0,0,9,16,l,3)
  return mechanik39[id](p,a)
 }
}
