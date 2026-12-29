import {seitlichKlappbar} from './werkstatt-teile.js'
// 2.9f und 2.9g · Beschläge für 32 Kurz- und Langwaffen.
// Statische Teile teilen die Schale. Bewegte Teile hängen am Gelenk des
// Grundmodells und werden beim Gehäusewechsel mit der Schale abgenommen.
import {K,PI,coal,iron,steel,nickel,leather,group,box,bevel,rod,screw,barrel,ring,cyl,streak,bake} from './arms-mesh.js'
import {aufnahmen} from './vorderschaft.js'
import {kitSitz} from './arms-punkte.js'
import {loadTypes} from './munition.js'
import {zeichen} from './arms-ladung.js'
import {wechselMarken} from './arms-zeit.js'
import {klarsicht} from './arms-serie.js'

const seiten=[-1,1],R=PI/2
const blau=0x354657,grau=0x475058,olive=0x4c5842,sand=0xc0a076,nuss=0x764128
const rot=0xdd5939,gold=0xf2b746,minze=0x76d4bf,eis=0x95bcf0
const rampe=(t,a,b)=>{const q=Math.max(0,Math.min(1,(t-a)/(b-a)));return q*q*(3-2*q)}
const hub=(u,a,b,c,d)=>rampe(u,a,b)*(1-rampe(u,c,d))
const gelenk=(q,name,...ort)=>{const p=group(q,...ort);p.name=name;return p}

// Beide Farben, Kennmarke, Abstand der Riegelführung und Konturen der
// Vorderschäfte. Das letzte Mass bestimmt, wie weit die Schale I zurücktritt.
const fronten={
 svd:[nuss,olive,gold,32,'holz','bogen',8,68],
 m14ebr:[blau,sand,eis,36,'rippe','steg',9,35],
 akm:[nuss,grau,rot,31,'holz','bogen',6,23],
 sg550:[olive,blau,minze,33,'rippe','loch',9,37],
 mag58:[olive,sand,gold,42,'loch','steg',7,42],
 m60:[olive,blau,rot,45,'rippe','bogen',8,66],
 lmg:[sand,olive,gold,41,'loch','steg',6,56],
 mp5:[blau,coal,minze,30,'steg','rippe',7,26],
 uzi:[olive,blau,rot,30,'rippe','bogen',4,11],
 bizon:[grau,olive,gold,32,'rippe','steg',7,15],
 six12:[sand,blau,gold,34,'rippe','bogen',5,21],
 rotation:[blau,olive,rot,39,'loch','steg',7,29],
 aa12:[olive,sand,minze,37,'rippe','bogen',8,42],
 mp:[grau,blau,minze,30,'rippe','steg',5,15],
 p90:[olive,sand,eis,35,'steg','loch',4,14],
 vector:[sand,blau,rot,34,'rippe','bogen',4,9],
 mp7:[blau,olive,minze,30,'rippe','steg',4,12],
 mp9:[grau,sand,gold,31,'steg','rippe',4,16],
 carbine:[blau,sand,gold,34,'loch','bogen',7,73],
 scar:[sand,olive,eis,36,'rippe','steg',9,55],
 g36c:[grau,olive,minze,32,'loch','bogen',6,28],
 sg553:[olive,sand,rot,33,'rippe','steg',6,30],
 g28:[olive,sand,minze,38,'steg','loch',10,51]
}

export function schale29fg(f,helfer){
 const {a,q,t}=f,{id}=a
 const pose=q.bewegungFG=[]
 const m=fronten[id]
 const mit=(parent,name,...ort)=>helfer.beweglich(f,parent,name,...ort)
 Object.assign(f,{mit,pose})
 if(!m){
  if(id==='ksg')ksg(f,helfer)
  else if(id==='fmg9')faltgehaeuse(f,helfer)
  else kurzwaffe(f,helfer)
  return
 }
 const [modern,taktik,akzent,x,form1,form2,n,kurz]=m
 const c=f.c=t?taktik:modern
 f.akzent=t&&a.side<0?eis:akzent
 helfer.riegel(f,x,-13,id==='vector'?-44:-69)
 const [anfang,ende,b,u,o]=aufnahmen[id]
 // Den Auszug des Obermagazins und die Schnecke unten frei lassen.
 const oben=id==='p90'?12:Math.min(o+2,30),unten=id==='bizon'?-13:u-1
 // Beim G36C verlängert der lange Lauf die vorderen Bogenstreben bis
 // vor die Lichtaustritte. Auch ihre Schraubenköpfe liegen innen.
 const breite=id==='g36c'&&t?b-4:b+1
 if(id==='carbine'&&t){
  f.lang=gelenk(q,'M4A1 · Langer Mantel')
  f.kuerzung=kurz
  f.vorne=ende-anfang
  helfer.bruestung({...f,q:f.lang},-ende,-anfang-4,b+1,oben,unten,n,form2)
  f.kurz=p=>helfer.bruestung({...f,q:p},-ende+kurz,-anfang-4,b+1,oben,unten,n-3,'rippe',blau)
 }else helfer.bruestung(f,-ende+(t?0:kurz),-anfang-4,breite,oben,unten,t?n:Math.max(n-2,3),t?form2:form1)
 if(kitSitz[id]&&id!=='bizon')helfer.schiene(f)
 // Das seitliche Fenster folgt dem Verschluss, der Handhebel bleibt frei.
 const v=mit(a.slide,'Verschlussfenster')
 const länge=id==='p90'||id==='six12'?55:t?88:67
 const z=id==='six12'?9:id==='mp9'?-52:-74
 for(const s of seiten){
  bevel(v,t?coal:iron,s*(x-3),10,z,11,16,länge,3)
  for(let j=0;j<5;j++)box(v,j===0?f.akzent:steel,s*(x+3),10,z+länge*(.3-j*.15),2,9,4,.23)
 }
 if(id==='mag58'||id==='m60'||id==='lmg')gurt(f,helfer)
 else if(id==='six12')kassette(f)
 else if(id==='rotation'||id==='aa12')flinte(f)
 else if(['mp5','uzi','bizon','mp','p90','vector','mp7','mp9'].includes(id))maschinenpistole(f)
 else gewehr(f,x)
}
export function anzeige29fg(a,g,v,druck,blick,impulse){
 const liste=a.rahmenAktiv?.bewegungFG
 if(liste)for(const fn of liste)fn(g,v,druck,blick,impulse)
}

// Zwei getrennte Anzeigefelder. Die linke Marke bleibt bis zum tatsächlichen
// Laden auf der nächsten Patrone, auch bei einer anderen Vorwahl.
function sorten(f,x,y,z){
 const {a,q,pose}=f
 const links=a.side<0
 const p=gelenk(q,'Sortentafel',-a.side*x,y,z)
 if(links)p.rotation.y=PI
 bevel(p,iron,6,0,0,21,28,64,4)
 for(const s of seiten){
  bevel(p,K,-5,0,14*s,4,22,26,2)
  const symbole=loadTypes(a.id).map(k=>{
   const r=gelenk(p,(s===-1?'Geladen · ':'Vorwahl · ')+k,-8,0,14*s)
   r.rotation.y=-R
   zeichen(r,k)
   return [k,r]
  })
  pose.push(g=>{
   const n=links?g.left:g.mag,folge=links?g.leftRounds:g.rounds
   const typ=s===-1?n?folge?.[0]??'normal':null:g.selected
   for(const [k,r] of symbole)r.visible=k===typ
  })
 }
 const deckel=gelenk(p,'Schieber der Sortentafel',-9,0,0)
 bevel(deckel,f.c,0,0,0,5,25,8,2)
 box(deckel,f.akzent,-3,0,0,2,15,4)
 pose.push((g,v,d,blick)=>deckel.position.z=31*blick)
}
function wange(f){
 const {a,c,pose,t}=f
 f.polster={}
 if(a.id==='scar'){
  const p=f.polster.fold=f.mit(a.schulter.fold.getObjectByName('Scharnier'),'Flache Schaftauflage',0,13,163)
  bevel(p,c,0,0,0,52,14,134,5)
  for(const s of seiten){
   bevel(p,iron,s*24,-7,0,7,17,123,4)
   for(const z of [-47,47])screw(p,s*28,-6,z,3)
  }
 }
 for(const k of ['precision','brace']){
  if(!a.schulter[k])continue
  const z=a.id==='scar'?182:139
  const p=f.polster[k]=f.mit(a.schulter[k],'Wangenpolster',0,39,z)
  bevel(p,t?c:leather,0,4,0,70,15,135,6)
  for(const s of seiten){
   for(const dz of [-43,43])bevel(p,iron,s*29,-14,dz,8,39,12,3)
   for(let i=-3;i<=3;i++)box(p,i?coal:f.akzent,s*35,4,i*14,3,10,5,.24)
  }
  pose.push((g,v,d,blick)=>{
   const hoch=g.optic==='side'||g.optic==='hybrid'||g.optic==='variable'
   p.position.y=39+8*blick+(hoch&&g.zoom?4:0)
  })
 }
}
function gewehr(f,x){
 const {a,q,pose,c,t,akzent,mit}=f,{id}=a
 const b=gelenk(q,'Seitenleiste',0,-16,-137)
 for(const s of seiten){
  bevel(b,c,s*(x-2),0,0,13,28,t?116:97,5)
  for(const j of [-1,1])screw(b,s*(x+4),0,41*j,3)
  box(b,iron,s*(x+5),0,0,3,13,67)
 }
 if(id==='svd'||id==='scar'){
  sorten(f,x+11,-15,-129)
  if(id==='scar')wange(f)
  pose.push((g,v,d,blick)=>{
   if(!v.reload&&!v.view.install&&g.magazine!=='drum'&&g.magazine!=='twin')a.mag.rotation.y+=.27*blick
  })
 }
 if(id==='m14ebr'||id==='g28'||id==='akm'){
  if(id==='g28')wange(f)
  const lupe=a.sights.hybrid?.lupe
  if(lupe){
   const band=mit(lupe,'Lupenring')
   for(const dz of [-14,14])ring(band,c,26,10,dz,25,4)
   for(let i=0;i<8;i++){
    const r=i*PI/4
    box(band,i===0?akzent:iron,26+26*Math.sin(r),10+26*Math.cos(r),0,7,4,27,0,0,-r)
   }
   // Der Visierschalter setzt den Grundwinkel in jedem Frame neu.
   pose.push((g,v,d,blick)=>{
    if(g.optic==='hybrid'&&!g.under?.active)lupe.rotation.z+=(g.zoom?1:-1)*1.58*blick
   })
  }
  if(id==='akm'){
   for(const s of seiten)for(let i=0;i<6;i++)streak(q,t?iron:leather,35*s,-22+5*i,-288,94,1.1,.04*i)
  }
 }
 if(id==='sg550'||id==='carbine'){
  // Ein Schieber zeigt den tatsächlich aktiven Lauf, unabhängig vom Anbau.
  const tafel=gelenk(q,'Laufanzeige',-x-4,-14,-129)
  bevel(tafel,coal,0,0,0,9,23,58,3)
  for(let i=0;i<4;i++)box(tafel,i<2?steel:akzent,-5,0,-18+i*12,3,13,6)
  const schalter=gelenk(tafel,'Laufschieber')
  bevel(schalter,c,0,0,0,8,23,14,3)
  pose.push((g,v,d,blick)=>schalter.position.set(-9,0,g.under?.active?11:-11+4*blick))
  for(const fuss of a.bipod||[]){
   const p=mit(fuss,'Stützenmanschette')
   for(let j=0;j<3;j++)barrel(p,j?iron:akzent,0,-185+j*9,9-j,6,7*Math.sign(fuss.position.x))
  }
 }
 if(id==='g36c'){
  for(const s of seiten){
   bevel(q,c,s*20,43,-64,13,11,179,4)
   for(const dz of [-135,7])rod(q,c,[s*16,15,dz],[s*19,43,dz-7],7)
  }
  const schutz=mit(a.sights.thermal.g,'Objektivklappe',0,28,-58)
  bevel(schutz,coal,0,0,0,49,9,12,4)
  for(const s of seiten)rod(schutz,c,[s*19,0,0],[s*20,0,16],5)
  const deckel=gelenk(schutz,'Schutzdeckel')
  cyl(deckel,c,0,26,0,28,6,R)
  ring(deckel,iron,0,26,4,22,3)
  box(deckel,akzent,0,43,4,15,4,2)
  pose.push((g,v,d,blick)=>deckel.rotation.x=-1.48-(PI-1.48)*blick)
 }
 if(id==='sg553'){
  const p=gelenk(q,'Verriegelung der Schulterstütze',-28,2,36)
  bevel(p,c,4,0,0,15,32,31,4)
  box(p,akzent,-4,0,0,4,14,20)
  const hebel=mit(a.sights.side.g,'Winkelhebel',28,-22,0)
  rod(hebel,steel,[0,-13,0],[20,-24,0],4)
  pose.push((g,v,d,blick)=>{
   p.position.z=36-10*d
   hebel.rotation.z=.41*blick
   if(g.optic==='side')a.body.rotation.z+=.24*blick
  })
 }
}

function gurt(f,{stoss}){
 const {a,q,c,t,akzent,mit,pose}=f,{id}=a
 const deckel=a.lid||a.gurtDeckel||a.neu.deckel
 const l=id==='lmg'?201:id==='m60'?262:221
 const p=mit(deckel,'Deckelrippen',0,11,l/2)
 for(const s of seiten){
  bevel(p,c,s*32,0,0,15,18,l-17,5)
  for(let j=0;j<(t?7:4);j++)box(p,j?iron:akzent,s*40,0,-l*.36+j*(t?.12:.22)*l,4,14,13,.26)
  for(const z of [24-l/2,l/2-24])screw(p,s*40,1,z,4)
 }
 stoss(f,q,id==='lmg'?39:44,-18,-142,t?131:89,31)
 // Der Halter federt beim Schliessen zurück. Der Gurt bewegt sich
 // unabhängig davon mit dem vom Spiel animierten Zuführungsdeckel.
 const sperre=gelenk(p,'Deckelsperre',-31,0,l/2-35)
 bevel(sperre,iron,-5,0,-12,13,14,42,3)
 box(sperre,akzent,-12,0,-23,3,12,14)
 pose.push((g,v,d,blick)=>sperre.rotation.x=.46*blick+.67*Math.min(1,Math.abs(deckel.rotation.x)))
 if(id==='m60'){
  // Die andere Seite des Gurts ist offen. Nur die Stoffseite einfassen.
  for(const fach of [a.feeder,a.spareFeeder])for(const [k,{mag}] of Object.entries(fach)){
   if(k==='drum')continue
   const h=k==='long'?152:113
   const g=mit(mag,'Taschennaht')
   for(const s of seiten){
    for(const z of [-31,31])bevel(g,t?coal:leather,53*s,-h/2,z,10,h-7,14,3)
    for(let j=0;j<5;j++)box(g,j?steel:akzent,s*59,-h*.5+j*9,31,3,2,9)
   }
  }
 }
 if(id==='lmg'&&a.schubkappe){
  const knopf=mit(a.schubkappe,'Para-Schieber')
  bevel(knopf,c,0,-25,222,59,38,22,5)
  for(let j=0;j<4;j++)box(knopf,j?coal:akzent,0,-39+j*9,234,47,5,4)
  pose.push((g,v,d,blick)=>{
   if(g.schaft!=='telescopic'||g.geklappt||v.view.install)return
   a.schubkappe.position.z-=56*blick
   a.teleskop.scale.z-=56/223*blick
  })
 }
}

function ksg(f,{riegel}){
 const {a,q,mit,t,pose}=f
 const c=f.c=t?grau:nuss
 f.akzent=t?minze:gold
 riegel(f,41,-13,-118)
 const p=mit(a.neu.pumpe,'KSG-Pumpmantel')
 for(const s of seiten){
  bevel(p,c,s*46,-5,0,13,55,t?165:144,7)
  for(let j=0;j<8;j++)box(p,j===1?f.akzent:t?iron:leather,s*53,-7,-63+j*18,5,39,7,.28)
  bevel(q,c,s*39,13,-272,11,35,t?201:157,5)
  for(let j=0;j<6;j++)box(q,coal,s*45,11,-332+j*23,2,24,14,.26)
 }
 const tafel=gelenk(q,'Röhrenkontrolle',-42,1,56)
 bevel(tafel,coal,3,0,0,13,70,128,8)
 for(const i of [0,1]){
  const y=i?13:-13
  const skala=gelenk(tafel,'Vorrat '+(i?'B':'A'),-6,y,-42)
  for(let j=0;j<7;j++)box(tafel,iron,-4,y,-36+j*12,3,20,9)
  box(skala,i?gold:minze,-1,0,42,3,10,84)
  pose.push(g=>{
   const n=g.ksg.rohre[i].length
   skala.visible=!!n
   skala.scale.z=Math.max(.001,n/7)
  })
 }
 const aktiv=gelenk(tafel,'Aktive Röhre')
 bevel(aktiv,f.akzent,-7,0,49,8,18,12,3)
 const vor=gelenk(tafel,'Wahl vorgemerkt')
 box(vor,eis,-7,0,-52,4,15,8)
 pose.push((g,v,d,blick)=>{
  aktiv.position.y=g.ksg.aktiv?13:-13
  vor.visible=g.ksg.pumpBis!=null&&g.ksg.wechsel!=null&&g.ksg.wechsel!==g.ksg.aktiv
  vor.position.y=g.ksg.aktiv?-13:13
  tafel.rotation.z=.1*blick
 })
}

function kassette(f){
 const {a,q,mit,c,akzent,pose}=f
 // Sechs Fenster pro Kassette teilen sich die Geometrien der Sortenzeichen.
 const symbole=loadTypes(a.id).map(k=>{
  const schild=group()
  schild.name='Kassette · '+k
  schild.rotation.x=-R
  schild.position.set(0,5,19)
  zeichen(schild,k)
  return [k,bake(schild)]
 })
 const knopf=gelenk(q,'Kassettenverschluss',-37,-14,53)
 bevel(knopf,iron,0,0,0,16,49,14,4)
 box(knopf,akzent,-8,0,0,5,32,9)
 pose.push((g,v,d,blick)=>knopf.rotation.x=.54*Math.max(blick,v.test,v.reload?hub(v.rp,0,.18,.62,.71):0))
 for(const fach of [a.feeder,a.spareFeeder])for(const {mag} of Object.values(fach)){
  const ersatz=fach===a.spareFeeder
  const p=mit(mag,'Kassettenhülle')
  const zu=gelenk(p,'Geschlossene Rippen')
  const glas=gelenk(p,'Sichtkassette')
  for(const s of seiten)ring(p,c,0,0,s*35,52,5)
  const felder=[]
  for(let j=0;j<6;j++){
   const u=j*PI/3,x=54*Math.sin(u),y=54*Math.cos(u)
   const steg=gelenk(glas,'Kammer '+(j+1),x,y,0)
   steg.rotation.z=-u
   for(const s of seiten)bevel(steg,iron,s*16,0,0,5,7,71,2)
   const rippe=gelenk(zu,'Kassettenrippe',x,y,0)
   rippe.rotation.z=-u
   bevel(rippe,c,0,0,0,36,8,68,3)
   const marke=gelenk(steg,'Belegt')
   box(marke,iron,0,3,19,32,5,18)
   for(let i=0;i<=j;i++)box(marke,akzent,0,3,-13+(i-j*.5)*6,19,5,4)
   const sorten=symbole.map(([k,schild])=>{
    const zeichen=schild.clone()
    marke.add(zeichen)
    return [k,zeichen]
   })
   klarsicht(steg,0,6,0,29,3,68)
   felder.push({marke,sorten})
  }
  pose.push((g,v)=>{
   glas.visible=g.extra==='clear'
   zu.visible=!glas.visible&&mag.userData.magazine==='standard'
   if(!glas.visible)return
   const vorSitz=v.reload&&v.rp<wechselMarken(a.id).lock
   const folge=vorSitz?v.reload.ammo?.rounds:g.rounds
   // Der Magazinkörper dreht mit jeder leeren Kammer um eine Position.
   const verbraucht=ersatz?0:g.spent
   for(const [i,{marke,sorten}] of felder.entries()){
    const j=(i+felder.length-verbraucht)%felder.length
    marke.visible=j<mag.userData.rest
    const typ=ersatz?g.selected:folge?.[j]??'normal'
    for(const [k,schild] of sorten)schild.visible=k===typ
   }
  })
 }
}
function flinte(f){
 const {a,q,pose,mit,c,t,akzent}=f
 if(a.id==='aa12'){
  const scharnier=a.schulter.fold.getObjectByName('Scharnier')
  const p=mit(scharnier,'Klappwange')
  bevel(p,coal,0,13,134,54,16,111,6)
  for(const s of seiten)for(let j=-3;j<=3;j++)box(p,j?c:akzent,26*s,14,134+j*13,5,12,8,.22)
  pose.push((g,v,d,blick)=>p.position.y=5*blick)
 }else{
  for(const s of seiten){
   bevel(q,c,s*40,-26,-141,13,31,114,4)
   for(const z of [-98,-184])screw(q,s*47,-23,z,4)
  }
  const p=gelenk(q,'USAS-Kastenriegel',-41,-37,-121)
  bevel(p,coal,0,0,0,17,25,48,3)
  box(p,akzent,-9,0,0,3,11,32)
  pose.push((g,v,d,blick)=>{
   const klein=g.magazine==='box'||g.magazine==='clear'
   p.rotation.x=(klein?.41:.82)*(v.reload?hub(v.rp,.07,.19,.53,.68):blick)
   if(v.reload&&klein)a.body.rotation.z-=.13*v.view.amount*hub(v.rp,.08,.29,.57,.83)
  })
 }
}

function maschinenpistole(f){
 const {a,q,c,t,akzent,mit,pose}=f,{id}=a
 if(id==='mp5'){
  const spann=mit(a.charger,'A3-Spannknopf')
  for(let i=-2;i<=2;i++)barrel(spann,i?coal:akzent,27,-226+i*6,11,4,-42)
  if(t){
   // Die lange Hülse gehört an den Dämpfer. Auch nach einem Laufwechsel
   // sitzt der Abschluss an der tatsächlichen Vorderkante des Aufsatzes.
   const mantel=mit(a.can,'SD-Rippenhülse')
   barrel(mantel,iron,0,-76,23,144)
   for(let j=0;j<13;j++)barrel(mantel,j===2?akzent:coal,0,-12-j*11,25,7)
   barrel(q,coal,a.height,-300,24,35)
  }else{
   for(const s of seiten)bevel(q,c,s*22,-27,-158,15,28,32,4)
  }
 }else if(id==='uzi'){
  const knopf=mit(a.slide,'Deckelzug')
  bevel(knopf,iron,0,43,-52,41,10,21,4)
  for(let i=-2;i<=2;i++)box(knopf,i?coal:akzent,i*7,48,-52,3,3,18)
  const anzeige=gelenk(q,'Magazinprüfer',-30*a.side,-4,11)
  bevel(anzeige,coal,0,0,0,11,39,27,3)
  const stand=gelenk(anzeige,'Füllstand',0,-14,0)
  box(stand,a.side>0?akzent:eis,-a.side*6,14,0,3,28,14)
  pose.push((g,v,d,blick)=>{
   const n=a.side>0?g.mag:g.left
   stand.visible=n>0
   stand.scale.y=Math.max(.001,(n||0)/v.cap)
   anzeige.rotation.z=-a.side*.53*blick
  })
 }else if(id==='bizon'){
  for(const s of seiten){
   bevel(q,c,s*34,-12,-211,11,35,61,4)
   rod(q,iron,[s*33,-27,-206],[s*35,-12,-264],5)
  }
  const p=mit(a.charger,'Bizon-Spannring')
  ring(p,akzent,-51,13,-70,10,3,0,R)
  const rahmen=gelenk(q,'Rasthebel der Schnecke',-21,-23,-116)
  bevel(rahmen,c,-5,-9,12,17,27,29,4)
  screw(rahmen,-13,-16,15,4)
  pose.push((g,v,d)=>rahmen.rotation.x=v.reload?-.72*hub(v.rp,.05,.22,.59,.78):-.26*d)
 }else if(id==='mp'){
  sorten(f,38,-12,-122)
  const raste=gelenk(q,'Magazinabstützung',0,-29,-88)
  for(const s of seiten)bevel(raste,c,26*s,-6,0,13,29,42,3)
  pose.push((g,v,d)=>raste.position.y=-29+8*d)
 }else if(id==='p90'){
  for(const s of seiten){
   bevel(q,c,25*s,49,-222,13,49,63,6)
   rod(q,c,[s*29,23,-157],[s*26,65,-207],6)
   for(let j=-2;j<=2;j++)box(q,iron,s*33,51,-221+11*j,5,33,6,.16)
  }
  bevel(q,coal,0,69,-225,57,11,t?134:79,4)
  const blende=gelenk(q,'P90-Schutzblende',0,64,-189)
  bevel(blende,c,0,0,18,59,13,55,4)
  for(const s of seiten)screw(blende,s*29,0,0,6)
  pose.push((g,v,d,blick)=>blende.rotation.x=-1.29*(v.reload?hub(v.rp,.01,.15,.81,.98):blick))
 }else if(id==='vector'){
  const masse=mit(a.schlittengewicht,'Rücklaufleiste')
  for(const s of seiten){
   for(const z of [-184,-119])bevel(q,c,s*35,-53,z,12,85,10,4)
   bevel(q,coal,s*36,-91,-152,9,15,76,4)
   bevel(masse,t?akzent:steel,s*37,0,0,13,14,51,4)
   if(!t)for(let i=0;i<5;i++)box(q,c,s*44,-55,-175+12*i,4,66,6,.16)
  }
  // Nur der zweite Impuls einer echten Zweierfolge schaltet Feld zwei ein.
  const felder=[-1,1].map(s=>{
   const p=gelenk(q,'Doppelschuss '+(s<0?1:2),-42,-15,-154+13*s)
   box(q,coal,-34,-15,-154+13*s,18,24,20)
   box(p,akzent,-2,0,0,4,16,10)
   return p
  })
  pose.push((g,v,d,blick,impulse)=>{
   const j=impulse.indexOf(v.mostRecent)
   const an=j>=0&&!v.reload&&v.age<.31
   felder[0].visible=an
   felder[1].visible=an&&j>0&&impulse[j].fireMode==='burst'&&impulse[j-1].fireMode==='burst'&&impulse[j].time-impulse[j-1].time<.056
  })
 }else if(id==='mp7'||id==='mp9'){
  const lang=id==='mp7'
  const lager=gelenk(q,'Griffsockel',0,-23,lang?-165:-151)
  for(const s of seiten){
   bevel(lager,c,s*27,0,0,17,25,lang?57:46,5)
   for(let j=0;j<4;j++)box(lager,j===1?akzent:iron,s*36,0,j*9-14,3,14,6)
  }
  const riegel=gelenk(lager,'Frontverriegelung')
  bevel(riegel,steel,0,0,0,61,8,17,3)
  pose.push((g,v,d,blick)=>riegel.position.x=-11*blick)
  if(lang){
   const taste=mit(a.schubkappe,'MP7-Kappe')
   for(const s of seiten)bevel(taste,c,26*s,-36,141,8,65,16,4)
  }else{
   for(const s of seiten)rod(q,c,[s*21,-19,-67],[s*23,-36,-105],5)
  }
 }
}

function faltgehaeuse(f,{riegel}){
 const {a,q,t,pose,mit}=f,c=f.c=t?olive:blau
 f.akzent=t?gold:eis
 riegel(f,35,-6,-33)
 for(const s of seiten){
  bevel(q,c,s*30,-4,-78,12,54,t?247:211,5)
  for(let j=0;j<7;j++)box(q,j===1?f.akzent:coal,s*37,-3,-91-j*14,3,t?33:21,7,t?.3:-.25)
  for(const z of [-78,14])screw(q,s*36,9,z,4)
 }
 const sicherung=mit(a.neu.buegel,'Klapprahmen')
 for(const s of seiten)bevel(sicherung,c,s*15,20,-54,6,19,121,4)
 // Das eigentliche Glas wird mit der Aufnahme abgesenkt. Der Bügel
 // bleibt ausserhalb der Visierlinie und fährt erst danach ein.
 pose.push((g,v)=>{
  if(v.reload||v.view.install||!v.weight)return
  const senken=v.weight*hub(v.u,.075,.19,.66,.85)
  v.faltvisier=senken
  const falten=v.weight*hub(v.u,.21,.32,.53,.65)
  a.optik.position.y=-28*senken
  a.neu.buegel.rotation.x-=.38*falten
  if(!g.geklappt&&seitlichKlappbar(g.schaft))a.schulter[g.schaft].rotation.y+=a.side*1.32*falten
 })
}

// Die beiden SIGs und der offene Beretta-Schlitten besitzen eigene
// Führungen. Bei der Eagle liegt der bewegliche Abschnitt weiter hinten.
const kurz={
 pistol:[blau,olive,gold,22,144],
 compact:[grau,blau,eis,20,107],
 eagle:[coal,nickel,gold,28,162],
 g18:[olive,grau,minze,22,143],
 b93:[iron,blau,rot,22,157],
 m92:[blau,sand,gold,21,145]
}
function kurzwaffe(f,{riegel}){
 const {a,q,mit,t,pose}=f,{id,side}=a
 if(id==='rhino'){
  const c=f.c=t?olive:grau
  f.akzent=t?minze:gold
  riegel(f,27,-1,-144)
  const l=t?121:79
  for(const s of seiten){
   bevel(q,c,s*20,3,-109-l/2,11,52,l,4)
   for(let i=0;i<(t?8:5);i++)box(q,coal,s*26,9,-119-i*13,3,26,6,.18)
   box(q,minze,9*s,32,-10,6,5,14)
  }
  const rot=mit(a.neu.walze,'Rhino-Kammerkranz')
  const anzeigen=[]
  for(let j=0;j<6;j++){
   const u=j*PI/3
   const p=gelenk(rot,'Kammerfeld',Math.sin(u)*28,Math.cos(u)*28,0)
   p.rotation.z=-u
   box(p,c,0,0,0,14,6,43)
   const an=gelenk(p,'Patronenmarke')
   box(an,f.akzent,0,4,0,9,2,31)
   anzeigen.push(an)
  }
  pose.push(g=>anzeigen.forEach((p,j)=>p.visible=j<g.mag))
  return
 }
 const [eins,zwei,signal,w,l]=kurz[id]
 const c=f.c=t?zwei:eins,akzent=f.akzent=side>0?signal:eis
 const h=mit(a.slide,'Schlittenwangen')
 const breit=id==='eagle',offen=id==='m92'
 riegel(f,w+3,-13,id==='g18'?-78:-53)
 for(const s of seiten){
  const länge=l-(t?9:29)
  bevel(q,c,s*(w-2),-13,-l/2,11,t?24:19,länge,4)
  box(q,akzent,s*(w+4),-9,-l*.71,3,3,l*.29)
  for(const z of [16-l,-23])screw(q,s*(w+4),-17,z,2.6)
  const d=breit?134:offen?71:t?105:79
  const z=breit?-35:offen?-8:-d*.5+29
  bevel(h,c,s*w,breit?16:12,z,8,breit?31:offen?15:19,d,3)
  for(let j=0;j<(t?8:5);j++)box(h,j===1?akzent:t?iron:steel,s*(w+5),12,z+d/2-11-j*6,2,breit?24:13,3,t?.24:-.18)
  if(breit)for(let j=-4;j<=4;j++)streak(h,t?steel:iron,s*(w+4.5),16+j*2,-71+j,48,1.1)
  if(offen)bevel(h,c,21*s,14,-132,9,19,t?53:39,4)
 }
 if(id==='pistol'||id==='compact'){
  const fest=id==='pistol'
  const steg=gelenk(fest?q:h,fest?'Sportbrücke':'Fensterführung',0,0,-18)
  for(const s of seiten){
   bevel(steg,c,s*(fest?30:23),fest?11:22,0,7,fest?52:25,31,3)
   bevel(steg,c,s*(fest?21:17),34,0,fest?20:17,8,28,3)
   screw(steg,s*(fest?34:27),fest?5:19,0,3)
  }
  const pin=gelenk(h,'Schlagbolzenmarke',0,11,39)
  barrel(pin,coal,0,0,5,5)
  barrel(pin,akzent,0,3,3,3)
  pose.push((g,v,d,blick)=>{
   steg.visible=!g.akimbo&&g.optic!=='iron'
   if(fest&&steg.visible){
    // Der Schlitten fährt unter der Brücke. Beim Rückbau stellt mount()
    // den Serienversatz vor der nächsten Pose wieder her.
    a.points.optic.position.z-=a.optik.position.z
    a.optik.position.z=0
   }
   pin.position.z=(fest?39:35)+5*d
   if(!fest&&steg.visible)steg.position.y=-8*blick
  })
 }else if(id==='g18'||id==='b93'){
  const raffica=id==='b93'
  const schalter=gelenk(q,'Feuerwahlschalter',-side*25,-10,8)
  cyl(schalter,iron,0,0,0,9,11,0,0,R)
  bevel(schalter,akzent,-7*side,0,-10,5,7,27,3)
  const schulter=a.schulter[raffica?'wire':'fold']
  const pad=mit(schulter.getObjectByName('Scharnier'),'Gepolsterter Anschlag',0,-33,raffica?173:135)
  bevel(pad,t?c:coal,0,0,5,raffica?38:56,raffica?71:103,18,4)
  for(let j=-2;j<=2;j++)box(pad,j?iron:akzent,0,j*12,15,34,4,3)
  pose.push((g,v,d,blick)=>{
   schalter.rotation.x=g.fireMode==='single'?-.35:.35
   if(g.akimbo||v.reload||v.view.install)return
   if(raffica&&g.support==='fold')a.hands.fold.rotation.x=1.36*hub(v.u,.15,.29,.36,.52)*v.weight
   if(schulter.visible&&!g.geklappt)schulter.rotation.y=side*(raffica?1.15:.84)*v.weight*hub(v.u,.4,.56,.59,.72)
  })
 }else if(offen){
  const p=mit(a.neu.hahn,'Schlagstück')
  for(let i=0;i<5;i++)box(p,i===1?akzent:steel,0,25,7+4*i,14,4,3)
  pose.push((g,v,d,blick)=>a.body.rotation.y-=side*.18*blick*v.view.amount)
 }else{
  const schutz=gelenk(q,'Eagle-Fensterdeckel',-30,27,-68)
  bevel(schutz,c,0,-12,0,8,28,62,3)
  for(let i=-2;i<=2;i++)box(schutz,iron,-5,-11,i*11,2,16,6)
  pose.push((g,v,d,blick)=>schutz.rotation.z=-1.56*blick)
 }
}
