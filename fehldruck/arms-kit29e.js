// Eigene Konturen und Gelenke für die zweite Kit-Reihe. Modellkoordinaten
// wie in arms-punkte.js. Jedes Teil am Schlitten bleibt an dessen Achse.
import {K,PI,coal,iron,steel,brass,leather,group,box,bevel,rod,screw,barrel} from './arms-mesh.js'
import {mitLaser,mitLicht} from './werkstatt-teile.js'
import {aufnahmen} from './vorderschaft.js'
const blau=0x32495c,grau=0x41494e,gruen=0x475e4e,sand=0xb99a6c,nuss=0x834f37
const rot=0xe46242,gelb=0xf2bc47,minze=0x67dcc8,eis=0x82b8ee
const seiten=[-1,1]
// Grundfarbe, taktische Farbe, Kennfarbe, Frontprofil, Zahl der Stege.
const formen={
 rifle:[nuss,gruen,gelb,'holz',6],fern:[gruen,blau,eis,'steg',6],
 m82:[grau,sand,gelb,'loch',8],m95:[sand,grau,rot,'bogen',7],
 vss:[nuss,gruen,eis,'holz',5],wa2000:[nuss,blau,minze,'steg',6],
 sg550sn:[gruen,grau,rot,'rippe',9],s18:[grau,gruen,gelb,'loch',7],
 aug:[gruen,sand,minze,'bogen',5],famas:[grau,blau,rot,'steg',5],
 g11:[gruen,grau,minze,'steg',7],an94:[grau,gruen,rot,'bogen',6],
 benelli:[blau,sand,rot,'rippe',8],spas:[grau,gruen,gelb],
 striker:[grau,sand,gelb],shockwave:[nuss,blau,minze],
 sw500:[grau,blau,rot],vp9:[gruen,grau,eis]
}
export function schale29e(f,{riegel,schiene,bruestung,stoss,beweglich}){
 const {a,q,t}=f,{id}=a
 const [m,k,akzent,form,n]=formen[id],c=t?k:m
 Object.assign(f,{c,akzent})
 const zustand=q.anzeige={}
 const kurz=id==='sw500'||id==='vp9',breit=id==='s18'||id==='m82'
 const gross=id==='striker'
 const x=kurz?id==='vp9'?20:26:breit?45:id==='g11'?51:38
 riegel(f,x,kurz?-11:-13,kurz?-9:gross?-30:-68)
 if(form){
  const [anfang,ende,b,u,o]=aufnahmen[id]
  const front=-ende+(t?0:21),hinten=-anfang-5
  bruestung(f,front,hinten,b+3,Math.min(o+3,31),u-3,n,form)
  schiene(f)
  // Verlängerte Heckteile reichen bis zur modellabhängigen Schulterkappe.
  const endeHeck={aug:280,famas:347,g11:224,wa2000:230,m95:258}[id]
  if(endeHeck){
   if(id==='aug'||id==='famas')q.schaftaufnahme=endeHeck
   const start=id==='famas'?194:162,z=(start+endeHeck)/2
   bevel(q,c,0,-12,z,64,71,endeHeck-start+6,12)
   bevel(q,coal,0,-23,endeHeck-5,69,91,15,6)
   for(const s of seiten){
    bevel(q,t?iron:coal,32*s,7,z,6,22,endeHeck-start-15,3)
    for(let k=0;k<4;k++)box(q,k===0?akzent:steel,36*s,7,z-15+k*10,3,12,4,.2)
   }
  }
  const lang=id==='wa2000'||id==='m95'||id==='aug'||id==='famas'
  stoss(f,q,x-4,-10,lang?89:-73,lang?146:127,t?46:39)
  if(id==='g11')for(const z of [-116,-32])bevel(q,iron,40,-9,z,23,27,12,3)
  // Die Bolzen liegen auf der beweglichen Ladegruppe. Ein freies
  // Mittelfeld am oberen Gehäuse lässt die Visierlinie unverändert.
  if(a.slide&&id!=='g11'){
   const p=beweglich(f,a.slide,'Schlossleiste')
   const z=lang?42:-46
   for(const s of seiten){
    bevel(p,c,s*(x-3),12,z,9,15,68,3)
    for(let j=0;j<4;j++)box(p,j===0?akzent:coal,s*(x+2),12,z-21+j*13,3,11,5,.19)
   }
  }
  if(id==='rifle'||id==='fern'||id==='s18'){
   const pad=zustand.backe=group(q,0,12,id==='s18'?104:129)
   for(const s of seiten){
    rod(pad,iron,[s*16,-26,-35],[s*24,13,-20],6)
    rod(pad,iron,[s*16,-29,35],[s*24,13,20],6)
    bevel(pad,c,s*25,6,0,9,21,111,4)
    screw(pad,s*30,7,-27,4)
   }
   bevel(pad,t?coal:leather,0,18,0,58,16,id==='fern'?148:127,7)
  }
  if(id==='vss'){
   for(let i=0;i<3;i++)barrel(q,i===1?akzent:c,a.height,-366-i*23,29,9)
  }
  if(id==='sg550sn'){
   const steg=zustand.bruecke=group(q,-26,16,-137)
   bevel(steg,c,0,1,0,21,29,34,6)
   bevel(steg,coal,-12,16,0,13,34,22,5)
   for(let i=0;i<3;i++)box(steg,i===0?akzent:steel,-19,12+i*6,0,3,3,15)
  }
  if(id==='g11'||id==='an94'||id==='wa2000'||id==='vss'||id==='m82'||id==='fern'){
   const d=id==='an94'||id==='fern'?2:id==='g11'?5:3
   const block=group(q,-x-3,-7,id==='g11'?33:id==='m82'?-162:-131)
   bevel(block,iron,5,0,0,21,27,d*14+17,4)
   bevel(block,K,-7,0,0,5,19,d*14+8,2)
   zustand.felder=[]
   for(let j=0;j<d;j++){
    const led=group(block,-10,0,(j-(d-1)*.5)*14)
    box(led,id==='vss'&&j===2?eis:j===0?akzent:j===1?minze:gelb,0,0,0,3,12,8)
    zustand.felder.push(led)
   }
  }
  if(id==='aug'||id==='famas'){
   for(const s of seiten){
    const l=id==='aug'?69:52
    bevel(q,c,s*30,-19,-113,18,33,l,6)
    for(let j=0;j<4;j++)box(q,j===0?akzent:coal,s*40,-21,-95-10*j,3,19,4,.28)
   }
  }
  return
 }
 if(id==='shockwave'||id==='spas'){
  const klein=id==='shockwave',z=klein?-289:-354,y=klein?-21:-37
  const p=beweglich(f,klein?a.neu.pumpe:a.pump,'Pumpgriff',0,klein?0:y,klein?0:z)
  const l=klein?146:186,b=klein?32:39,h=klein?53:61
  bevel(p,c,0,0,0,b*2,h,l,10)
  for(let j=0;j<(klein?6:8);j++)bevel(p,j===1?akzent:t?iron:coal,0,-1,l/2-15-22*j,b*2+6,h+5,t?11:6,10)
  schiene(f,p,y,z)
  stoss(f,q,31,-11,-112,t?167:141,t?44:37)
  if(klein){
   // Adapter für die Drahtstütze, bei der kurzen Form bleibt der Pistolengriff frei.
   const p=zustand.adapter=group(q,0,-11,87)
   bevel(p,c,0,0,0,45,49,143,8)
   for(const s of seiten)for(let j=-2;j<=2;j++)box(p,s===1?steel:iron,s*23,2,j*17,4,32,9,.26)
  }
  for(const s of seiten){
   bevel(q,c,s*21,16,z,14,26,l+38,5)
   for(let j=0;j<6;j++)box(q,coal,s*29,17,z-66+j*26,3,14,12,.18)
  }
  if(!klein){
   const wahl=zustand.modus=group(q,-37,-8,-153)
   bevel(wahl,akzent,0,0,0,8,15,23,3)
  }
  return
 }
 if(gross||id==='sw500'){
  const d=gross?12:5,r=gross?75:39
  const rotor=beweglich(f,gross?a.neu.walze:a.neu.trommel,'Kammerkranz')
  zustand.kammern=[]
  for(let j=0;j<d;j++){
   const u=j*2*PI/d
   const feld=group(rotor,r*Math.sin(u),r*Math.cos(u),0)
   feld.rotation.z=-u
   bevel(feld,c,0,0,0,gross?23:16,6,t?75:57,3)
   if(gross)bevel(feld,iron,0,-6,0,16,13,37,3)
   const marke=group(feld)
   box(marke,j===0?akzent:brass,0,4,13,10,3,18)
   zustand.kammern.push(marke)
  }
  if(gross){
   bruestung(f,t?-343:-322,-215,36,44,-31,4,'bogen')
   schiene(f)
   stoss(f,q,35,10,-20,78,37)
  }else{
   bruestung(f,t?-245:-220,-126,25,31,-15,4,'rippe')
   stoss(f,q,21,-12,-9,57,23)
  }
  return
 }
 // Die kurze VP9 behält ihre geschlossene Dämpferhülse und den
 // von Hand bedienten Verschluss hinten am Rahmen.
 stoss(f,q,18,-6,-38,t?99:86,27)
 for(let j=0;j<(t?6:4);j++)barrel(q,j===1?akzent:c,14,-117-j*21,t?22:20,t?12:7)
 bevel(q,c,0,-12,-126,31,21,100,5)
 const knopf=beweglich(f,a.slide,'Verschlusskappe')
 bevel(knopf,c,0,13,18,38,25,37,6)
 for(const s of seiten)for(let i=0;i<3;i++)box(knopf,steel,19*s,13,8+i*9,3,17,3)
}

// Auch beim Rückwärtsspringen im Werkstattfilm dieselbe Pose anzeigen.
export function anzeige29e(a,g,v,druck,blick,impulse){
 const an=a.rahmenAktiv?.anzeige
 if(!an)return
 const laser=mitLaser(g.laser),licht=mitLicht(g.laser),{id}=a
 if(a.kitBand){
  const t=v.mostRecent?v.age:0
  a.kitBand.rotation.x=t>0&&t<1.2?.31*Math.sin((t-.16)*15)*Math.exp(-3*Math.abs(t-.41)):0
 }
 if(an.backe){
  an.backe.visible=!['none','stumpf'].includes(g.schaft)&&!g.geklappt
  an.backe.position.y=10+(g.schaft==='precision'?6:0)+druck*5
 }
 if(an.bruecke)an.bruecke.rotation.z=g.optic==='side'?.44*blick:0
 if(an.adapter)an.adapter.visible=g.schaft!=='none'
 if(an.modus)an.modus.position.z=g.fireMode==='pump'?-153:-123
 if(an.kammern)an.kammern.forEach((m,j)=>m.visible=g.chambers?g.chambers[j]==='live':j<g.mag)
 if(an.felder){
  // Nur tatsächliche Impulse der laufenden Salve anzeigen, auch wenn
  // das Magazin beim zweiten Schuss leer ist oder der Film zurückspringt.
  const letzter=v.mostRecent
  let menge=0
  if(letzter&&!letzter.under&&!v.reload&&v.age<.39){
   menge=1
   if(letzter.folge)for(let j=impulse.indexOf(letzter)-1;j>=0&&menge<3;j--){
    const vor=impulse[j]
    if(vor.folge!==letzter.folge+menge||letzter.time-vor.time>.055*menge)break
    menge++
   }
  }
  const signale=id==='fern'?[licht,laser]:
   id==='m82'||id==='vss'?[g.selected==='normal',g.selected==='match',g.selected==='subsonic']:
   id==='wa2000'?[true,g.optic==='thermal'&&blick>.3,g.optic==='thermal'&&blick>.74]:
   id==='g11'?[licht,laser,menge>0,menge>1,menge>2]:[menge>0,menge>1]
  an.felder.forEach((p,j)=>p.visible=signale[j])
 }
}
