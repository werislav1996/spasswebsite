// Bewegliche Teile bleiben getrennt von der austauschbaren Schale.
// Werkbank und Handkamera verwenden denselben Ursprung und dieselbe Mechanik.
import {PI,K,coal,iron,steel,nickel,brass,wood,box,cyl,barrel,ring,rod,bevel,screw,facette} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {modell100} from './arms-100-daten.js'
import {schnitt120} from './arsenal120.js'
import {spannung} from './spezial120.js'

const blau=0x36516b,gruen=0x566444,orange=0xd65c1a,bernstein=0xe7af38,glas=0x599d9e
const seiten=[-1,1]
function klinge(p,l){
 for(const s of seiten){
  const a=[0,0,-l],b=[4*s,0,-l*.65],c=[4*s,0,0]
  for(const v of seiten){
   const d=[0,15*v,-l*.65],e=[0,14*v,0]
   const farbe=s===v?steel:nickel
   // Vier sauber gefaltete Flächen, eine Schneide je Seite.
   if(s!==v){facette(p,farbe,a,b,d);facette(p,farbe,b,c,e,d)}
   else{facette(p,farbe,a,d,b);facette(p,farbe,b,d,e,c)}
  }
 }
 bevel(p,iron,0,0,0,18,47,12,4)
 for(let i=0;i<6;i++)box(p,coal,0,14,-17-i*9,7,3,5)
}
function koerper(p,id){
 if(id==='compound'){
  barrel(p,iron,0,0,3,458)
  barrel(p,nickel,0,-229,6,27)
  for(const x of seiten)box(p,orange,x*6,0,193,9,2,48)
 }else if(schnitt120(id))klinge(p,id==='blade'?190:148)
 else{
  const gross=id==='tvrocket'
  barrel(p,gruen,0,0,gross?32:24,gross?231:123)
  barrel(p,steel,0,gross?-124:-69,gross?24:19,26)
  barrel(p,bernstein,0,-35,gross?33:25,8)
  for(const s of seiten)box(p,iron,0,21*s,gross?94:64,6,27,48)
 }
}
export function magazin120(parent,a,n,witness){
 const p=teil(parent,'Magazinkörper'),top=teil(p,'Zubringerpatrone')
 const motor=a.id==='saw',klein=a.id==='corner'
 const h=motor?n>80?112:83:klein?n>17?164:123:n>4?172:128
 const w=motor?68:klein?29:53,d=motor?106:klein?47:77
 bevel(p,motor?0xafa488:coal,0,-h/2,0,w,h,d,7)
 for(let i=1;i<4;i++)bevel(p,iron,0,-i*h/4,0,w+3,4,d+3,2)
 bevel(p,motor?orange:iron,0,-h,0,w+4,11,d+5,4)
 if(motor)cyl(p,K,0,-16,55,18,19,PI/2)
 if(motor)box(top,bernstein,0,-2,0,32,4,21)
 else barrel(top,brass,0,0,w*.29,d*.86)
 const fenster=motor?10:n
 witness(p,fenster,-w/2-1,-6,0,h-14,17).userData.felder=fenster
 return [-w*.5,-h*.64,0]
}
export function schale120(p,a,key='none'){
 const {id}=a,{w,my,mz}=modell100[id]
 const alt=key==='klassik112',frei=key==='frei112'
 const c=alt?wood:frei?blau:key==='modern112'?0x242f32:id==='saw'?orange:gruen
 const h=schnitt120(id)?29:id==='saw'?96:id==='compound'?43:64
 const lang=schnitt120(id)?76:id==='compound'?118:id==='corner'?226:id==='saw'?196:213
 const z=23-lang/2
 bevel(p,iron,0,1,z,w-6,h-5,lang,6)
 if(my!=null){
  // Der untere Bund überdeckt die Magazinlippen bei allen Tankgrössen.
  const breite=id==='saw'?79:id==='corner'?39:64
  bevel(p,coal,0,(my-15)/2,mz,breite,Math.abs(my)-7,id==='saw'?116:id==='corner'?57:88,6)
  bevel(p,steel,0,my-4,mz,breite+2,8,id==='saw'?118:id==='corner'?59:90,4)
 }
 if(['corner','sticky','mortar','tvrocket'].includes(id))bevel(p,coal,0,0,31,45,48,44,5)
 for(const s of seiten){
  const x=s*(w/2-2)
  if(frei){
   for(const v of seiten)rod(p,c,[x,h*.33*v,19],[x,-h*.33*v,27-lang],5)
   for(const v of seiten)box(p,steel,x,h*.41*v,z,7,5,lang)
  }else{
   bevel(p,c,x,1,z,8,h,lang,3)
   const n=key==='modern112'?9:5
   for(let j=1;j<n;j++)box(p,alt?brass:coal,x+s*4,3,21-lang*j/n,3,h*.56,4,.19)
  }
  for(const e of [12,33-lang])screw(p,x+s*5,0,e,3)
 }
 if(!schnitt120(id)&&id!=='saw'){
  const y=modell100[id].vis-13
  for(const z of [-51,3])box(p,coal,0,(y+18)/2,z,24,y-13,18)
  bevel(p,iron,0,y,-38,36,9,132,3)
 }
}
export function bau120(a){
 const {id,neu:f,body:b,lauf:q}=a,{front,y,r}=modell100[id]
 f.spezial=true
 if(id==='corner'){
  f.gelenk=teil(b,'Kameragelenk',0,0,-227)
  cyl(b,iron,0,0,-224,33,80)
  cyl(b,brass,0,41,-224,24,5)
  const k=f.gelenk
  k.add(q);q.position.z=227
  bevel(k,coal,0,5,-112,49,69,193,8)
  bevel(k,blau,0,17,-158,55,44,157,5)
  barrel(q,iron,y,-413,13,204)
  barrel(q,K,y,-514,9,5)
  barrel(k,coal,-8,-240,19,70)
  barrel(k,glas,-8,-276,16,5)
  f.bild=teil(b,'Klappmonitor',-31,23,-129)
  bevel(f.bild,coal,-48,12,0,105,71,12,5)
  box(b,steel,-33,18,-131,19,24,27)
  box(f.bild,glas,-49,12,7,88,54,3)
  for(const s of seiten)box(f.bild,nickel,-49+s*14,12,9,13,2,1)
  box(f.bild,bernstein,-49,12,9,2,14,1)
 }else if(id==='compound'){
  f.sehnen=[];f.rollen=[]
  // Offene Pfeilauflage und seitliche Schienen am Mittelstück.
  for(const s of seiten){
   rod(b,iron,[s*12,8,-79],[s*12,7,-211],5)
   rod(b,iron,[s*12,7,-211],[s*12,-24,-157],4)
  }
  a.off=[-27,-22,-112]
  for(const s of seiten){
   rod(b,gruen,[0,s*12,-83],[0,s*138,-142],17)
   for(const x of seiten)rod(b,iron,[x*12,s*127,-143],[x*12,s*303,-62],8)
   const rolle=teil(b,'Exzenter',0,s*304,-61)
   cyl(rolle,coal,0,0,0,34,15,0,0,PI/2)
   cyl(rolle,bernstein,0,0,0,9,29,0,0,PI/2)
   for(const x of seiten)box(rolle,steel,x*8,0,0,3,54,5,.6)
   f.rollen.push(rolle)
   const seil=teil(b,'Sehne',6,y,-26)
   box(seil,brass,0,s*150,0,2,300,2)
   f.sehnen.push(seil)
  }
  rod(b,coal,[0,-22,-112],[0,-22,-253],7)
 }else if(schnitt120(id)){
  bevel(b,coal,0,y,-53,25,31,82,6)
  bevel(b,brass,0,y,-80,31,49,10,3)
  if(id==='blade'){
   box(b,iron,0,-7,-45,24,28,49)
   barrel(b,iron,y,-59,18,101)
   for(let j=0;j<7;j++)ring(b,steel,0,y,-13-j*12,19,2.1)
  }else{
   bevel(b,wood,-33,-39,-31,61,31,82,7)
   f.reserve=[]
   for(let j=0;j<4;j++){
    const k=teil(b,'Reserveklinge',-23-12*j,-41,-76+j*9)
    klinge(k,138);barrel(k,coal,0,42,9,84)
    f.reserve.push(k)
   }
  }
 }else if(id==='saw'){
  a.off=[-61,6,-182]
  for(const s of seiten){
   rod(b,K,[s*60,-31,-176],[s*60,62,-176],10)
   rod(b,iron,[s*60,-31,-176],[s*41,-32,-127],9)
  }
  rod(b,K,[-60,62,-176],[60,62,-176],11)
  bevel(b,orange,0,8,-164,103,87,97,14)
  bevel(q,steel,0,y,-385,13,78,419,5)
  cyl(q,iron,0,y,-591,39,13,0,0,PI/2)
  for(const s of seiten){
   box(q,coal,s*7,y,-390,2,14,291)
   for(let i=0;i<6;i++)box(b,K,52*s,16,-127-i*11,4,37,5,-.25)
   cyl(b,steel,s*54,7,-65,39,10,0,0,PI/2)
   for(let j=0;j<6;j++)box(b,K,s*60,7,-65,3,68,5,j*PI/6)
  }
  f.kette=teil(q,'Sägekette')
  for(const s of seiten)for(let j=0;j<29;j++)box(f.kette,coal,0,y+40*s,-204-j*14,16,12,10,.36*s)
  f.starter=teil(b,'Anreissgriff',-54,23,-83)
  bevel(f.starter,K,-16,0,0,37,13,18,4)
 }else{
  const lang=id==='tvrocket',kurz=id==='sticky'
  const hinten=kurz?60:lang?-138:-34
  barrel(q,kurz?iron:gruen,y,-(front+hinten)/2,r,front-hinten)
  for(const d of [front-9,front-46,front*.5,107]){
   barrel(q,coal,y,-d,r+4,13)
   barrel(q,steel,y,-d+4,r+5,3)
  }
  barrel(q,K,y,-front,r*.93,4)
  for(const s of seiten){
   box(q,iron,s*r,y,-front*.57,8,17,front*.42)
   for(let j=0;j<7;j++)box(q,steel,s*(r+5),y,-front*.39-j*19,4,19,6)
  }
  if(lang){
   for(let j=0;j<5;j++)barrel(q,iron,y,-539-j*12,44,7)
   bevel(b,coal,-43,46,-54,49,37,173,7)
   barrel(b,glas,46,33,14,4,-43)
  }
  // Stützgriff und Gerätebrücke liegen direkt am Rohr.
  bevel(q,iron,0,y-r-6,-315,34,19,112,5)
  if(id==='sticky')bevel(q,coal,0,-20,-317,41,14,82,5)
  if(id==='mortar')barrel(q,iron,y,-512,44,47)
  if(kurz)for(let j=0;j<4;j++)barrel(q,orange,y,-287-j*15,r+2,5)
  if(id==='mortar'){
   f.klappe=teil(b,'Ladeklappe',0,47,-161)
   bevel(f.klappe,iron,0,0,49,53,12,118,5)
   for(let i=0;i<7;i++)box(b,bernstein,38,y,-185-i*15,4,12+i,4)
  }
 }
 if(!a.magHome&&modell100[id].my==null){
  f.ladung=teil(b,'Einsatzstück')
  koerper(f.ladung,id)
  f.ladung.visible=false
 }
}
const einheit=x=>Math.min(1,Math.max(0,x))
export function pose120(a,g,v){
 const {id,neu:f,body:b}=a,{age,t,rp:p,reload:r,waffe:w}=v
 const d=spannung(w,t),puls=einheit(1-age/.21),weg=r?Math.sin(p*PI):0
 if(f.gelenk){
  const i=w.winkel120||0,lage=[0,1.13,-1.13]
  const u=einheit((t-(w.schwenk120??-1))/.18),blend=u*u*(3-2*u)
  f.gelenk.rotation.y=lage[(i+2)%3]*(1-blend)+lage[i]*blend
  f.bild.rotation.y=-.32-.36*v.test
 }
 if(f.starter){
  const start=w.anlauf120!=null?einheit((t-w.anlauf120)/.29):0
  f.starter.position.x=-54-88*Math.sin(start*PI)
  f.kette.position.z=start?14*((t*(puls?43:12))%1):0
  b.rotation.x+=Math.sin(t*96)*start*.009*v.view.amount
 }
 if(f.sehnen)for(let i=0;i<2;i++){
  const u=f.sehnen[i],h=(i?304:-304)-13,z=-35-192*d
  u.rotation.x=Math.atan(z/h);u.scale.y=Math.hypot(z,h)/300
  u.position.z=-26+192*d
  f.rollen[i].rotation.x=(i?1:-1)*d*1.53
 }
 if(f.reserve)f.reserve.forEach((m,j)=>m.visible=j<g.mag-1)
 if(f.klappe)f.klappe.rotation.x=-1.53*weg
 if(f.ladung){
  const q=f.ladung,kurz=schnitt120(id),pfeil=id==='compound'
  const z=pfeil?-110+192*d:kurz?id==='blade'?-89:-76:-132
  const offen=r&&p>.15&&p<.84
  const u=offen?einheit((p-.15)/.69):1
  q.visible=offen||g.mag>0&&(pfeil||kurz)
  if(kurz||pfeil){
   q.position.set(-95*(1-u),a.height-124*(1-u),z+81*(1-u))
   q.rotation.x=(1-u)*.54
  }else{
   // Der Einsatz kommt von aussen an die Öffnung. Kein Durchziehen durchs Rohr.
   const hinten=id==='tvrocket'
   q.position.set(-121*(1-u),a.height+Math.sin(u*PI)*83+(hinten?0:119*(1-u)),hinten?192+178*(1-u):z)
   q.rotation.x=hinten?-.23*(1-u):-.71*(1-u)
  }
  v.greif120=offen?Math.sin(u*PI):0
 }
 if(schnitt120(id)){
  const hieb=einheit((t-(w.hieb120??-2))/.44),schwung=Math.sin(PI*hieb)
  b.rotation.y+=schwung*1.08;b.rotation.x-=puls*.51
  b.position.z-=schwung*108
 }
}
export function hand120(a,v,folgen){
 const f=a.neu
 if(f.ladung&&v.greif120)folgen(f.ladung,-18,-18,28,v.greif120)
 if(f.sehnen&&!v.reload)folgen(f.sehnen[0],-12,-11,0,spannung(v.waffe,v.t)*.98)
 if(f.starter&&f.starter.position.x<-55)folgen(f.starter,-8,0,0,(-54-f.starter.position.x)/88)
}
