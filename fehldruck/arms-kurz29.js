// 2.9a · Beschläge der fünfzehn Kurzwaffen. Die Schalen werden wie die
// anderen Wechselgehäuse erst bei ihrer ersten Auswahl gebacken. Bewegte
// Teile liegen dabei im Koordinatensystem ihres jeweiligen Originalgelenks.
import {PI,K,coal,iron,steel,nickel,white,red,brass,leather,wood,
 group,box,bevel,cyl,barrel,rod,ring,screw,streak,wear,bake} from './arms-mesh.js'

const seiten=[-1,1],mint=0x68e0ca,blau=0x354657,gelb=0xffbf32,braun=0x4c281e
const farbe=a=>a.side<0?mint:0xf77943
function teil(parent,name,...ort){
 const p=group(parent,...ort)
 p.name=name
 return p
}
function mit(f,parent,name,...ort){
 const p=teil(parent,name,...ort)
 f.gelenke.push(p)
 return p
}
function glas(q,x,y,z,b,h,d){
 const T=globalThis.THREE
 const huelle=new T.Mesh(new T.BoxGeometry(b,h,d),
  new T.MeshBasicMaterial({color:0x6cd8e1,transparent:true,opacity:.3,depthWrite:false}))
 huelle.position.set(x,y,z)
 huelle.name='Durchsichtige Abdeckung'
 q.add(huelle)
}
function optikschutz(a,f,breit=false){
 const fenster=a.sights?.[breit?'reflex':'dot']?.g
 if(!fenster)return
 const p=mit(f,fenster,breit?'Schutzhaube · Reflexrahmen':'Schutzhaube · Rotpunkt')
 const w=breit?30:28,d=breit?39:35,h=breit?27:19
 for(const s of seiten){
  rod(p,breit?iron:blau,[w*s,-h+2,10],[w*s,h-3,10],3)
  bevel(p,breit?iron:blau,w*s,0,-6,4,2*h,d,1.5)
  box(p,breit?mint:brass,s*w,0,d/2-5,3,16,3)
 }
 bevel(p,coal,0,h+1,-6,w*2+4,5,d,2)
}
function kontrast(a,f,c){
 const spitze=a.body.getObjectByName('Korn'),hinten=a.body.getObjectByName('Kimme')
 const k=mit(f,spitze,'Kontrastkorn'),r=mit(f,hinten,'Kontrastkimme')
 box(k,c,0,-5,9,5,7,2)
 for(const s of seiten)barrel(r,white,-4,9,2.7,1,12*s)
}
function rillen(q,x,y,z,n,d,h,c,neigung=.22){
 for(const s of seiten)for(let i=0;i<n;i++)box(q,c,s*x,y,z-i*d,2.5,h,d*.44,neigung)
}
function sig(q,a,f){
 const kurz=a.id==='compact',c=farbe(a)
 const schlitten=mit(f,a.slide,kurz?'P229 · Dachkante':'P226 · Sportflanken')
 const w=kurz?21:23
 const vorne=kurz?121:155
 for(const s of seiten){
  if(kurz){
   // Die in den Griff eingebetteten Pfeile sind für die zwei Hände gespiegelt.
   const p=teil(q,'P229 · Griffschale',s*19,-65,11)
   p.rotation.x=-.18
   bevel(p,f.frei?blau:iron,0,0,0,7,55,24,3)
   if(f.frei){
    for(const i of [-1,1])for(let j=0;j<2;j++)
     rod(p,c,[s*4,17-j*20-i*6,-7*a.side],[s*4,17-j*20,7*a.side],1.8)
    wear(p,4*s,-13,0,18,211+s+5*a.side)
   }else for(let j=0;j<5;j++)box(p,K,4*s,14-j*7,0,1,3,18)
   bevel(q,f.frei?coal:blau,s*18,-16,-79,9,21,70,4)
   screw(q,s*22,-18,-103)
  }else{
   bevel(q,f.frei?iron:blau,21*s,-17,-86,8,19,128,3)
   box(q,f.frei?mint:brass,25*s,-13,-91,2,2,94)
   for(const z of [-37,-138])screw(q,25*s,-19,z)
  }
  bevel(schlitten,f.frei?coal:kurz?blau:steel,s*w,17,-vorne+33,7,15,59,3)
  box(schlitten,kurz?c:brass,s*(w+4),18,-vorne+29,2,2,42)
 }
 rillen(schlitten,w+4,9,-vorne+39,kurz?5:9,4,12,K,.37)
 // Der Stift sitzt hinten im Schlitten. Seine Stirn folgt dem Verschlusshub.
 f.stift=teil(schlitten,'Spannstift',0,kurz?11:10,kurz?39:42)
 barrel(f.stift,coal,0,0,5,3)
 barrel(f.stift,kurz?c:brass,0,2,3,2)
}
function markiere(f,p,n,r,poliert=false){
 const t=mit(f,p,'Kammermarkierungen')
 for(let i=0;i<n;i++){
  const u=i*2*PI/n,s=Math.sin(u),c=Math.cos(u)
  box(t,i===0?mint:poliert?nickel:brass,r*s,r*c,0,4,2,poliert?34:23,0,0,-u)
  box(t,K,r*s,r*c,6,5,2.3,2,0,0,-u)
 }
 if(poliert)for(const z of [-24,23])ring(t,nickel,0,0,z,r-1,1.4)
}
function revolver(q,a,f){
 const gross=a.id==='sw500'
 const t=gross?a.neu.trommel:a.rotor
 markiere(f,t,gross?5:6,gross?38:36)
 kontrast(a,f,f.frei?mint:gelb)
 const m=mit(f,gross?a.neu.mantel:a.lauf,'Sportmantel')
 const z=gross?-205:-199,b=gross?24:22
 for(const s of seiten){
  for(const dy of [-12,25])bevel(m,blau,s*b,dy,z,8,13,gross?166:138,3)
  for(let i=0;i<(gross?7:5);i++)box(m,f.frei?steel:coal,b*s,5,z+52-19*i,7,32,7,-.28)
  if(!gross)box(m,brass,b*s,24,z,9,2,109)
  bevel(q,gross?blau:coal,19*s,-15,-7,16,26,51,5)
  screw(q,27*s,-16,4)
  if(gross){
   bevel(q,f.frei?iron:blau,s*20,-77,16,8,75,38,4)
   for(let j=0;j<4;j++)box(q,K,s*24,-56-j*14,14,3,6,32,-.22)
  }
 }
 if(gross&&f.frei){
  // Fünf einzelne Sichtstifte statt einer aus der Restzahl geschätzten Reihe.
  bevel(q,coal,0,37,-62,43,11,123,4)
  const p=teil(q,'Fünferanzeige',0,33,-63)
  for(const s of seiten)bevel(p,iron,22*s,0,0,7,14,96,3)
  f.fuenf=Array.from({length:5},(_,i)=>{
   const pin=teil(p,'Stift '+(i+1),0,0,35-17*i)
   for(const s of seiten){
    box(p,K,26*s,0,pin.position.z,3,10,11)
    box(pin,brass,28*s,0,0,2,6,7)
   }
   return pin
  })
 }
}
function eagle(q,a,f){
 const h=mit(f,a.slide,'Eagle · Verschlusswangen')
 for(const s of seiten){
  bevel(h,f.frei?coal:blau,28*s,15,-39,9,34,144,4)
  for(let i=0;i<8;i++)streak(h,f.frei?iron:nickel,s*32.7,21-i*2,-42+3*i,72,1.2)
  bevel(q,f.frei?iron:coal,s*25,-15,-94,10,26,134,4)
  for(const z of [-144,-96,-42])screw(q,s*30,-14,z)
 }
 rillen(h,33,15,24,7,5,25,f.frei?brass:steel,-.21)
 if(!f.frei){optikschutz(a,f);return}
 // Haupt- und Ersatzmagazin haben eigene Füllstände. Das Sichtfenster
 // liegt jeweils am Kasten, auch während sich die Rollen vertauschen.
 f.fenster=[]
 for(const typen of [a.feeder,a.spareFeeder]){
  for(const k of ['long','stick']){
   const teilmag=typen[k]
   if(!teilmag)continue
   const h=k==='long'?30:83,x=k==='long'?19:20
   const fenster=mit(f,teilmag.mag,'Magazinfenster · Eagle',0,-h*.5,0)
   const pegel=teil(fenster,'Füllstand',0,h*.5-1,0)
   for(const s of seiten){
    bevel(fenster,K,x*s,0,0,5,h,21,2)
    for(const z of [-10,10])box(fenster,steel,(x+2)*s,0,z,3,h,2)
    glas(fenster,(x+5)*s,0,0,2,h-3,19)
    for(let j=0;j<6;j++)box(pegel,brass,(x+3)*s,-(j+.5)*(h-2)/6,0,2,(h-4)/8,16)
   }
   f.fenster.push({pegel,teilmag})
  }
 }
}
function taser(q,a,f){
 // Das Dach verbindet das erhöhte Visier mit den Kanten beider Schalen.
 bevel(q,iron,0,31,-35,51,12,35,3)
 if(f.frei){
  // Reale Durchsicht zwischen den zwei Kanten der Trainingsschale.
  glas(q,0,1,-45,59,70,145)
  bevel(q,blau,0,3,-37,25,26,96,4)
  for(const s of seiten){
   barrel(q,mint,17,-47,6,122,15*s)
   barrel(q,brass,-9,-43,8,117,16*s)
   for(const y of [-29,31])bevel(q,iron,23*s,y,-46,11,9,143,3)
   for(const z of [-92,-11])screw(q,28*s,30,z)
  }
  bevel(q,coal,0,4,-102,52,54,13,6)
 }else{
  bevel(q,gelb,0,4,-109,63,66,32,7)
  rillen(q,32,3,-98,3,9,45,K,-.25)
  for(const s of seiten)box(q,gelb,s*29,7,-35,3,7,87)
 }
 bevel(q,K,0,5,32,54,44,15,6)
 const p=teil(q,'Kartuschenstatus',0,0,40)
 for(const i of [-1,1])box(p,iron,18*i,5,0,3,31,4)
 f.aktiv=teil(p,'Bereit')
 f.leer=teil(p,'Kartusche leer')
 f.zweite53=teil(f.aktiv,'Kartusche 2')
 for(let j=0;j<4;j++)box(j<2?f.aktiv:f.zweite53,mint,0,-6+j*7,1,27,5,3)
 for(const i of [-1,1])box(f.leer,red,0,5,1,33,5,3,0,0,i*.79)
 const kontakt=mit(f,a.payload,'Kartuschenbügel')
 for(const i of [-1,1])box(kontakt,f.frei?mint:gelb,i*32,0,-11,4,39,7)
}
function glock(q,a,f){
 const s=-a.side
 const b=teil(q,'Feuerwahlanzeige',s*(f.frei?36:22),-12,-7)
 bevel(b,coal,0,0,-19,9,24,51,4)
 cyl(b,steel,s*4,0,0,8,7,0,0,PI/2)
 f.wahl=teil(b,'Schalter')
 box(f.wahl,mint,8*s,0,-13,6,5,28)
 screw(b,s*12,0,0,3)
 for(let j=0;j<3;j++)box(b,gelb,s*5,7,-29-6*j,3,5,3)
 box(b,white,s*5,-7,-33,3,5,7)
 if(f.frei){
  // Obere Scharnierachse am Rahmen. Die Unterkante schwenkt nach
  // aussen, sodass die Anzeigefläche danach zur Kamera zeigt.
  const achse=f.klappe=teil(q,'Klappanzeige',34*s,18,-92)
  const p=teil(achse,'Modusfenster',3*s,-13,0)
  bevel(p,blau,0,0,0,8,37,53,3)
  box(p,K,s*4,0,0,2,28,44)
  for(let j=0;j<3;j++)box(p,steel,s*5,0,-13+13*j,3,21,7)
  f.auto=teil(p,'Automatik')
  for(const z of [-13,13])box(f.auto,mint,s*6,0,z,2,19,5)
  box(p,mint,s*6,0,0,2,19,5)
  cyl(q,steel,34*s,18,-92,6,62,PI/2)
 }else{
  bevel(q,blau,0,-16,-108,42,26,63,5)
  rillen(q,21,-15,-95,5,8,17,coal)
 }
 const steg=mit(f,a.slide,'Glock · Spannfläche')
 rillen(steg,23,9,23,7,5,21,steel,.09)
}
function raffica(q,a,f){
 const p=mit(f,a.marteau,'93R · Hahnrille')
 cyl(p,brass,0,14,8,4,17,0,0,PI/2)
 if(!f.frei){
  optikschutz(a,f)
  const griff=mit(f,a.hands.fold,'93R · Griffeinlage')
  rillen(griff,19,-32,13,5,6,33,brass,.13)
  for(const s of seiten)bevel(q,blau,s*21,-16,-85,8,18,106,3)
  return
 }
 const k=teil(q,'Salvenanzeige',0,-12,-47)
 for(const s of seiten)bevel(k,iron,s*23,0,-15,6,20,57,3)
 f.punkte=Array.from({length:3},(_,j)=>{
  const led=teil(k,'Salvenpunkt '+(j+1),0,0,-j*15)
  for(const s of seiten){
   cyl(k,K,26*s,0,-j*15,6,2,0,0,PI/2)
   cyl(led,mint,28*s,0,0,4,2,0,0,PI/2)
  }
  return led
 })
}
const bauart={pistol:sig,compact:sig,revolver,eagle,taser,g18:glock,b93:raffica,sw500:revolver,
 c96:mauser,p08:luger,saa:colt,vp9:vp,m92:beretta,rhino,p210:schweiz}

export function bauKurz29(a){
 if(!Object.hasOwn(bauart,a.id))return
 a.kurz29={}
 if(a.id==='rhino'&&a.quick)schnelllader(a)
}
export function rahmenKurz29(q,a,wahl){
 if(!a.kurz29||wahl!=='frei29'&&wahl!=='modern29')return
 const f=a.kurz29[wahl]={frei:wahl==='frei29',gelenke:[]}
 bauart[a.id](q,a,f)
 for(const teil of f.gelenke){bake(teil);teil.visible=false}
}
export function poseKurz29(a,g,v,w){
 const formen=a.kurz29
 if(!formen)return
 const f=formen[g.gehaeuse]
 if(formen.aktiv!==f){
  if(formen.aktiv)for(const teil of formen.aktiv.gelenke)teil.visible=false
  if(f)for(const teil of f.gelenke)teil.visible=true
  formen.aktiv=f
 }
 if(formen.lader)ladeRhino(a,g,v)
 if(f)zeigen(a,g,f,v,w)
}
function mauser(q,a,f){
 const holz=f.frei?wood:braun
 for(const s of seiten){
  bevel(q,holz,s*22,-52,-83,7,46,54,3)
  for(let j=0;j<5;j++)streak(q,leather,s*25.8,-38-j*6,-83,42,1.2,.14)
  // Keiner der Stege überquert die senkrechte Bahn des Ladestreifens.
  bevel(q,blau,s*20,16,-48,9,15,152,3)
  box(q,nickel,s*24,23,-50,3,3,134)
 }
 const h=mit(f,a.neu.hahn,'C96 · Hahnscheibe')
 ring(h,brass,0,27,0,8,1.7,0,PI/2)
 const schieber=mit(f,a.slide,'C96 · Verschlussring')
 ring(schieber,f.frei?brass:steel,0,17,26,13,2)
 // Der Schaft ist unabhängig vom Gehäuse wechselbar.
 const p=mit(f,a.schulter.wood,'C96 · Anschlagkasten')
 for(const s of seiten){
  bevel(p,holz,22*s,11,87,6,44,148,3)
  bevel(p,holz,28*s,0,201,6,78,80,3)
  for(let j=0;j<6;j++){
   const c=j%2?leather:0xb26c38
   streak(p,c,25.2*s,26-6*j,89-j,109,1.2,.046)
   streak(p,c,31.2*s,26-10*j,201+j,63,1.6,-.13)
  }
  screw(p,31*s,0,220,7)
  for(const z of [22,142])screw(p,25*s,9,z,3)
 }
 if(f.frei){
  bevel(p,braun,0,0,239,62,97,29,13)
  bevel(p,brass,0,0,233,63,98,4,12)
  bevel(p,braun,0,11,90,47,57,128,12)
  for(const s of seiten)box(p,brass,s*25,8,85,2,3,99)
  bevel(q,wood,0,-8,-151,46,38,63,10)
 }
}
function luger(q,a,f){
 const {knie,gelenk}=a.neu
 if(f.frei)bevel(q,K,0,-18,-83,51,11,69,4)
 const hinten=mit(f,knie,'P08 · Kniehebel'),vorn=mit(f,gelenk,'P08 · Gelenkscheiben')
 for(const s of seiten){
  // Die Beschläge folgen den beiden getrennten Winkeln, die obere
  // Öffnung bleibt auch bei vollständig angehobenem Knie frei.
  bevel(hinten,blau,13*s,2,-17,5,13,30,2)
  ring(vorn,f.frei?mint:brass,s*23,0,0,8,2,0,PI/2)
  bevel(q,blau,s*18,-10,-36,9,26,126,4)
  screw(q,s*23,-11,-71,3)
  if(f.frei){
   for(const z of [-97,13])bevel(q,coal,s*27,2,z,10,42,19,4)
   for(const y of [17,-13])rod(q,iron,[s*28,y,-106],[s*28,y,28],5)
   box(q,mint,s*28,19,-65,7,3,34)
  }else{
   box(q,brass,s*22,-4,-22,3,3,68)
   cyl(q,brass,s*19,-73,22,7,4,0,0,PI/2)
  }
 }
}
function colt(q,a,f){
 markiere(f,a.neu.walze,6,28,true)
 kontrast(a,f,f.frei?mint:gelb)
 const c=f.frei?farbe(a):brass
 const h=mit(f,a.neu.hahn,'SAA · Hahneinlage')
 for(const s of seiten){
  box(h,c,s*6,19,12,3,5,12,.25)
  // Der Griffwinkel ist derselbe wie bei den Griffschalen. Die Ornamente
  // sind um die jeweilige Hand gespiegelt, die Schraubenköpfe bleiben frei.
  const p=teil(q,'Griffmedaillon',s*19,-73,21)
  p.rotation.x=-.37
  cyl(p,coal,0,0,0,13,6,0,0,PI/2)
  ring(p,c,s*3,0,0,10,1.5,0,PI/2)
  if(f.frei){
   for(let j=0;j<5;j++){
    const u=j*2*PI/5
    box(p,c,s*4,4*Math.cos(u),4*Math.sin(u),2,9,2.8,u)
   }
  }else{
   ring(p,c,s*4,0,0,5,1.4,0,PI/2)
   cyl(p,nickel,s*4,0,0,2.4,2,0,0,PI/2)
  }
  if(f.frei){
   for(const y of [-1,1])for(let j=0;j<3;j++)
    rod(p,c,[3*s,y*14,(-9+j*7)*a.side],[3*s,y*26,(-5+j*7)*a.side],1)
   for(const y of [6,27])bevel(q,iron,s*14,y,-140,8,8,86,3)
   for(let j=0;j<4;j++)box(q,nickel,s*15,16,-109-j*20,5,22,5,.23)
  }else{
   box(q,brass,12*s,22,-136,3,3,62)
   screw(q,13*s,14,-106)
  }
 }
}
function vp(q,a,f){
 const p=mit(f,a.slide,'VP9 · Drehmarke')
 for(const s of seiten){
  for(let j=0;j<3;j++)box(p,j===0?gelb:nickel,22*s,14,28+j*7,5,8,4)
  bevel(q,coal,19*s,-64,10,7,57,30,3)
  for(let i=0;i<7;i++)box(q,K,23*s,-42-i*7,10,3,4,24,.17)
 }
 box(p,mint,0,31,56,6,10,3)
 if(f.frei){
  bevel(q,blau,0,6,-180,44,57,121,10)
  for(const s of seiten){
   for(let j=0;j<8;j++)box(q,coal,22*s,3,-133-j*13,5,32,5,.19)
   box(q,mint,22*s,23,-182,2,3,89)
   bevel(q,iron,14*s,30,-112,6,9,57,2)
   bevel(q,blau,19*s,33,-97,8,19,36,3)
   screw(q,23*s,34,-97,3)
  }
  bevel(q,coal,0,6,-239,46,57,9,10)
 }else{
  for(const z of [-130,-184,-226])barrel(q,blau,14,z,22,26)
  ring(q,mint,0,14,-159,20,1.7)
 }
}
function beretta(q,a,f){
 if(f.frei){
  const c=farbe(a)
  optikschutz(a,f,true)
  for(const mag of [a.mag,a.spare])for(const t of mag.children){
   const k=t.userData.magazine
   if(!k)continue
   const z=k==='stick'?129:k==='long'?46.4:34.15
   const m=mit(f,t,'92FS · Magazinboden',0,-z-3,0)
   bevel(m,c,0,0,0,37,8,44,3)
   for(let j=0;j<(a.side>0?1:2);j++)box(m,K,5-j*10,0,22,4,5,3)
  }
 }
 for(const s of seiten){
  bevel(q,f.frei?coal:blau,18*s,-12,-47,9,21,148,4)
  box(q,f.frei?farbe(a):nickel,23*s,-10,-59,2,3,93)
  screw(q,23*s,-14,6)
 }
 const h=mit(f,a.neu.hahn,'92FS · Schlagstück')
 for(let i=0;i<4;i++)box(h,steel,0,24,7+i*4,11,2,2)
}
function rhino(q,a,f){
 const walze=a.neu.walze
 rillen(q,23,-1,-120,5,11,23,steel,.29)
 markiere(f,walze,6,29)
 const zeiger=mit(f,walze,'Rhino · Kammerindikator')
 f.kammern=Array.from({length:6},(_,j)=>{
  const u=j*PI/3,x=Math.sin(u),y=Math.cos(u)
  const p=teil(zeiger,'Anzeige '+(j+1),x*28,y*28,-5)
  p.rotation.z=-u
  box(p,K,0,0,0,10,3,28)
  const geladen=teil(p,'Geladen')
  box(geladen,mint,0,2,0,6,2,23)
  const leer=teil(p,'Hülse')
  for(const z of [-7,7])box(leer,brass,0,2,z,6,2,5)
  return {geladen,leer}
 })
 for(const s of seiten){
  bevel(q,f.frei?blau:coal,s*19,4,-143,7,46,75,3)
  if(f.frei){
   rod(q,blau,[19*s,22,-142],[19*s,38,-105],6)
   bevel(q,blau,18*s,37,-87,8,12,77,3)
   box(q,mint,22*s,37,-83,2,2,57)
  }
 }
}
function schweiz(q,a,f){
 if(f.frei)bevel(q,K,0,-99,15,46,14,57,5)
 kontrast(a,f,f.frei?mint:gelb)
 for(const s of seiten){
  bevel(q,f.frei?blau:iron,s*17,-5,-41,8,23,148,3)
  box(q,steel,21*s,5,-51,2,4,128)
  if(f.frei){
   box(q,mint,23*s,-97,14,2,4,41)
   for(const z of [-34,10]){
    rod(q,blau,[s*21,-7,z],[s*23,24,-12+(z+12)*.58],4)
    screw(q,s*24,-9,z)
   }
  }else for(let j=0;j<5;j++)box(q,nickel,s*21,-11,-72-j*8,3,11,3,.25)
 }
 const h=mit(f,a.neu.hahn,'P210 · Hahngelenk')
 cyl(h,steel,0,16,9,5,16,0,0,PI/2)
}

// Die vorhandene Hand folgt der Ladepatrone. Beim Schnelllader wird
// derselbe Anker zum Zentrum der sechs Plätze, nicht zur siebten Patrone.
function schnelllader(a){
 const anker=a.neu.patrone
 const eins=teil(anker,'Einzelpatrone')
 eins.userData.build=anker.userData.build
 delete anker.userData.build
 for(const o of [...anker.children])if(o!==eins)eins.add(o)
 const ring=teil(anker,'Rhino · Schnelllader')
 ring.add(a.quick)
 barrel(ring,iron,0,14,27,8)
 barrel(ring,coal,0,18,24,5)
 const einsaetze=Array.from({length:6},(_,j)=>{
  const u=j*PI/3,x=18.63*Math.sin(u),y=18.63*Math.cos(u)
  barrel(ring,K,y,10,7,3,x)
  const p=teil(ring,'Schnellladerplatz '+(j+1),x,y,0)
  barrel(p,brass,0,-8,5.8,35)
  barrel(p,steel,0,9,6,3)
  barrel(p,leather,0,-26,4,6)
  return p
 })
 a.kurz29.lader={ring,eins,einsaetze}
}
function rampe(t,a,b){
 const x=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return x*x*(3-2*x)
}
function ladeRhino(a,g,v){
 const {ring,eins,einsaetze}=a.kurz29.lader
 const schnell=g.extra==='speedloader'
 ring.visible=schnell
 eins.visible=!schnell
 const {reload:r,elapsed:t}=v
 if(!schnell||!r)return
 const {walze,patrone}=a.neu
 let rest=0,ende=0,auswurf=0
 for(const [zeit,aktion] of r.marks){
  if(aktion==='eject')auswurf=zeit
  if(aktion!=='shell')continue
  ende=zeit
  if(zeit>t+1e-7)rest++
 }
 // Ab dem Auswurf hält die ausgeschwenkte Trommel ihre Stellung.
 // Bereits geladene Kammern bleiben sichtbar und werden nicht neu besetzt.
 const winkel=(6-r.initial)*PI/3
 // Erst wenn der Ring die Trommel verlassen hat, dreht diese zur
 // nächsten Kammer. Auch bei knappem Vorrat nimmt sie den kürzeren Weg.
 const schritte=(r.initial-g.mag+9)%6-3
 walze.rotation.z=winkel+schritte*PI/3*rampe(t,ende+.16,r.duration)
 const hin=rampe(t,auswurf,auswurf+.20),weg=rampe(t,ende,ende+.21)
 const ab=1-hin+weg
 patrone.visible=t>=auswurf&&t<ende+.21
 patrone.rotation.x=.36*ab
 patrone.position.set(walze.position.x-72*ab,-137*ab,-19+113*ab)
 ring.rotation.z=winkel
 // Die Zahl ausstehender Marken berücksichtigt auch knappen Nachschub.
 // Beim reinen Sortenwechsel wird der oberste Platz getauscht.
 const wechsel=r.initial===6&&rest>0
 if(wechsel&&t>=auswurf)a.neu.kammern[0].visible=false
 const abPlatz=wechsel?0:g.mag
 for(let j=0;j<6;j++)einsaetze[j].visible=j>=abPlatz&&j<abPlatz+rest
 v.einsatz=rampe(t,.093,.314)*(1-rampe(t,ende+.18,r.duration))
}
function zeigen(a,g,f,v,w){
 const rest=a.side<0?g.left:g.mag
 if(f.stift)f.stift.position.z=(a.id==='compact'?39:42)+(rest?3:0)
 if(f.aktiv){
  f.aktiv.visible=rest>0
  if(f.zweite53)f.zweite53.visible=rest>1
  f.leer.visible=rest===0
 }
 if(f.wahl){
  const auto=g.fireMode==='auto'
  f.wahl.rotation.x=auto?.22:-.22
  if(f.klappe){
   const offen=rampe(v.u,.23,.42)*(1-rampe(v.u,.54,.65))
   f.klappe.rotation.z=-a.side*1.29*offen*v.weight
   f.auto.visible=auto
  }
 }
 if(f.punkte){
  // Nur die Impulse der eigenen Hand aus derselben tatsächlichen Salve
  // zählen. Der Abstand zweier Salven ist länger als 100 ms.
  const hand=a.side<0?'L':'R'
  let punkte=g.fireMode==='burst'?3:1,zeit=null
  if(v.age<.145)for(let i=w.pulses.length-1;i>=0;i--){
   const e=w.pulses[i]
   if(e.hand!==hand)continue
   if(zeit!==null&&zeit-e.time>.1)break
   zeit=e.time
   punkte--
  }
  f.punkte.forEach((p,i)=>p.visible=i<Math.min(punkte,rest))
 }
 // Vor dem ersten Ziehen hat die linke Waffe noch keine Kammerfolge.
 // In der Vorschau sind diese Stifte unten. Danach zählt jede Kammer für sich.
 if(f.fuenf)f.fuenf.forEach((p,i)=>p.position.y=g.chambers?.[i]==='live'?0:-5)
 if(f.kammern)f.kammern.forEach(({geladen,leer},i)=>{
  geladen.visible=i<rest&&a.neu.kammern[i].visible
  leer.visible=i>=rest&&i<rest+g.spent
 })
 if(f.fenster)for(const {teilmag,pegel} of f.fenster){
  const {rounds}=teilmag
  const geo=rounds.children[0].geometry
  const n=Math.min(geo.drawRange.count,geo.index.count)
  pegel.visible=rounds.visible&&n>0
  pegel.scale.y=Math.max(.01,n/geo.index.count)
 }
}
