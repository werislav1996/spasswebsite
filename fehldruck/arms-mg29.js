// Die Befestigung ist Teil des jeweiligen Deckels, Kastens oder Tellers.
// Nur die starre Schale wird mit dem Gehäuse zusammen gebacken.
import {PI,K,coal,iron,steel,brass,nickel,wood,leather,box,cyl,bevel,rod,barrel,screw,legend,bake} from './arms-mesh.js'
import {teil,klarsicht} from './arms-serie.js'
import {capacity} from './ausruestung.js'
import {heatAt} from './weapons.js'
import {farbe} from './arms-ladung.js'
import {suppressorLength} from './arms-punkte.js'

const mint=0x73e1ce,gold=0xf7b849,grau=0x405363,oliv=0x5c6146,rot=0xe95335
const seiten=[-1,1]
function mit(f,el,name,...ort){
 const p=teil(el,name,...ort)
 p.visible=false
 f.teile.push(p)
 return p
}
function skala(p,n,name,zeichne){
 // Die Segmente teilen zwei Meshes. Wie bei den Sichtpatronen bleibt
 // die Zeichenspanne an der abgelegten Waffe auf dem letzten Wert.
 const band=teil(p,name)
 for(let j=0;j<n;j++){
  zeichne(band,j)
  if(!j)band.userData.indices=band.userData.build.i.length
 }
 return anteil=>{
  const k=Math.max(0,Math.min(n,Math.ceil(anteil*n)))
  band.visible=k>0
  band.children[0].geometry.setDrawRange(0,k*band.userData.indices)
 }
}
function sicht(p,x,y,z,n,laenge){
 const h=laenge/n
 bevel(p,K,x,y,z,6,laenge+9,27,3)
 klarsicht(p,x+Math.sign(x)*3,y,z,3,laenge+6,22)
 return skala(p,n,'Gurtfenster',(b,j)=>{
  const yy=y-laenge/2+(j+.5)*h
  box(b,j<2?rot:brass,x+Math.sign(x)*3,yy,z,3,h*.66,20)
  box(b,iron,x+Math.sign(x)*3.4,yy,z-3,3,h*.75,4)
 })
}
function uhr(p,x,y,z,r,name){
 const s=Math.sign(x)
 for(const [i,c] of [iron,coal].entries())cyl(p,c,x+s*i*3,y,z,r-i*3,6,0,0,PI/2)
 for(let j=0;j<=10;j++){
  const t=PI*(-.72+j*.144)
  box(p,j<2?rot:j===10?mint:nickel,x+s*7,y+Math.cos(t)*(r-6),z+Math.sin(t)*(r-6),2,5,2,t)
 }
 const zeiger=teil(p,name,x+s*9,y,z)
 box(zeiger,gold,0,(r-5)/2,0,3,r-5,3)
 screw(zeiger,s*2,0,0,4)
 return rest=>{zeiger.rotation.x=PI*(1.44*rest-.72)}
}
function gewebe(p,w,h,d,c){
 bevel(p,c,0,0,0,w+7,h+1,d+7,11)
 for(const s of seiten){
  const x=s*(w*.5+4)
  for(const j of [-1,1]){
   const z=j*d*.31
   bevel(p,coal,x,0,z,5,h+4,19,2)
   for(let i=-5;i<=5;i++)box(p,0xa69772,x+s*3,h*i/12,z+5,1.2,4,1.8)
   bevel(p,steel,x+s*3,14,z,5,18,23,3)
   box(p,leather,x+s*6,14,z,3,10,16)
  }
  for(let j=0;j<6;j++)box(p,0x887c58,x,-h*.38+7*j,j-6,2,2,25-j,-.16)
 }
 bevel(p,oliv,0,h*.37,0,w+12,h*.22,d+13,9)
}
function heizung(q,a,f){
 const rotor=a.id==='gatling',x=rotor?83:49,y=rotor?64:9,z=rotor?-132:-170
 for(const s of seiten){
  bevel(q,coal,s*x,y,z,10,26,137,4)
  for(let j=0;j<3;j++)box(q,steel,s*(x+5),y-9,z+54-54*j,1.5,2,9)
  const p=teil(q,'Temperaturleiste '+s)
  const fuellen=skala(p,12,'Wärmefelder',(b,j)=>box(b,j<7?mint:j<10?gold:rot,s*(x+6),y,z+55-j*10,3,12,7))
  f.bewegt.push((g,v)=>fuellen(rotor?g.temp||0:heatAt(g,v.t)))
 }
}
function minigun(q,a,f){
 for(const s of seiten){
  for(const z of [-182,-47]){
   rod(q,f.frei?stahlblau:gold,[s*52,104,z],[s*43,142,z],12)
   screw(q,s*56,113,z,6)
  }
  for(let j=0;j<6;j++)box(q,j===0?gold:steel,s*69,26,-86-j*23,17,35,6,.31)
 }
 if(!f.frei){heizung(q,a,f);return}
 for(const s of seiten){
  klarsicht(q,s*86,43,-319,7,85,83)
  for(const y of [0,86])bevel(q,stahlblau,s*84,y,-319,14,11,103,4)
 }
 const rad=mit(f,a.bundle,'M134 · Drehzahlring',0,0,-393)
 const zeige=skala(rad,18,'Drehzahlsegmente',(b,j)=>{
  const t=2*PI*j/18
  box(b,j%3?mint:gold,67*Math.sin(t),67*Math.cos(t),0,19,7,10,0,0,-t)
 })
 barrel(rad,coal,0,0,64,18)
 f.bewegt.push(g=>zeige(g.spin||0))
}
const stahlblau=0x374a58
function deckel(q,a,f){
 const id=a.id,el=a.lid||a.gurtDeckel||a.neu.deckel
 const c=f.frei?grau:({pkm:oliv,m60:0x484c35,rpd:wood,mg42:0x423c37}[id]??iron)
 const z=a.lid?101:a.gurtDeckel?133:116
 const p=mit(f,el,'Deckelschiene · '+id,0,a.lid?22:23,z)
 for(const s of seiten){
  bevel(p,c,23*s,0,0,13,10,z*1.5,3)
  for(let i=-3;i<=3;i++)box(p,i===3?gold:steel,s*23,5,i*19,12,3,6)
  for(const l of [-1,1])screw(p,s*31,0,l*z*.63,3.4)
 }
 if(id==='mg42'){
  for(const s of seiten){
   bevel(q,iron,s*31,8,-409,10,59,237,4)
   for(let j=0;j<9;j++)bevel(q,K,s*36,11,-310-24*j,5,23,14,2)
  }
  if(f.frei)heizung(q,a,f)
 }else if(id==='pkm'&&f.frei){
  for(const s of seiten)for(let j=0;j<8;j++)rod(q,steel,[36*s,-22,-289-21*j],[36*s,30,-311-21*j],5)
 }else if(id==='mag58'&&!f.frei){
  const blende=mit(f,a.leuchte,'FN MAG · Gitterleuchte')
  bevel(blende,oliv,0,0,34,39,32,74,6)
  for(const s of seiten)for(let j=0;j<6;j++)box(blende,coal,s*20,0,11+9*j,3,23,5,-.2)
 }
 const glieder=a.belt||a.patronen||a.neu?.glieder
 for(const [j,k] of glieder.entries()){
  const clip=mit(f,k,'Gurtlasche '+j)
  barrel(clip,j%4===0?brass:iron,0,11,7.7,6)
 }
}
function minimi(a,f){
 const p=mit(f,a.kasten,f.frei?'Minimi · Zählwerk':'Minimi · Stofftasche')
 if(!f.frei){gewebe(p,93,121,105,0x6c6845);return}
 bevel(p,iron,-47,0,0,16,52,44,5)
 const zeiger=uhr(p,-54,0,0,31,'Gurtzeiger')
 const fenster=sicht(p,49,0,0,9,92)
 f.bewegt.push((g,v)=>{
  const rest=(v.reload&&v.rp<.72?v.reload.initial:g.mag)/v.cap
  zeiger(rest);fenster(rest)
 })
}
function kasten(a,f,mag,k,n){
 const id=a.id
 if(k==='drum')return
 // Die Gurttrommel ist seitlich versetzt. Das Sichtfenster folgt
 // ihrem Deckel und dem Ladestand des jeweiligen Wechselmagazins.
 if(k==='beltDrum'){
  if(!f.frei)return
  const rolle=mag.getObjectByName('Gurttrommel · '+id)
  const p=mit(f,mag,'Trommelfenster · '+id,0,rolle.position.y,0)
  const x=mag.userData.plakette[0]
  bevel(p,iron,x+4,0,25,13,78,25,4)
  const zeigen=sicht(p,x-2,0,25,10,64)
  f.bewegt.push(()=>{if(mag.visible)zeigen((mag.userData.rest||0)/n)})
  return
 }
 const w=id==='m1919'?122:id==='m60'?108:id==='pkm'?106:107
 const h=id==='m60'?(n===100?152:113):id==='pkm'?86+n*.55:95+Math.min(80,n*.49)
 const d=id==='m60'?94:id==='pkm'?175:147
 const p=mit(f,mag,'Gurtbezug · '+id,0,-h/2,0)
 if(!f.frei){
  if(id==='m1919'){
   for(const s of seiten)for(let j=-2;j<=2;j++)bevel(p,steel,s*w*.5,0,21*j,9,h-16,9,3)
   gewebe(teil(p,'Textilkappe',0,h*.28,0),w,46,d,0x615747)
  }else gewebe(p,w,h-3,d,id==='m60'?0x60663d:id==='mag58'?0x304d4a:0x785a39)
  return
 }
 const fahne=mit(f,a.body,'Gurtzähler · '+k,-49,-1,id==='m1919'?-88:-56)
 bevel(fahne,iron,7,0,0,20,31,33,4)
 const fenster=sicht(p,w/2+5,0,0,10,h-29)
 const stellen=uhr(fahne,-3,0,0,25,'Gurtzeiger')
 const ladeart=[]
 if(id==='mag58')for(const [j,load] of ['normal','hard','tracer','fire'].entries()){
  const punkt=teil(fahne,'Gurtsorte · '+load,0,0,43)
  for(let i=0;i<=j;i++)box(punkt,farbe[load],-6,i*6-3*j,0,7,4,12)
  ladeart.push([punkt,load])
 }
 f.bewegt.push((g,v)=>{
  const r=v.reload,aktiv=g.magazine===k&&mag.parent===a.mag
  fahne.visible=aktiv
  if(aktiv){
   const rest=r&&(v.rp<.2||Math.abs((a.neu?.deckel||a.gurtDeckel).rotation.x)>.001)?r.initial:g.mag
   stellen(rest/n)
   for(const [punkt,load] of ladeart)punkt.visible=load===(g.rounds?.[0]??'normal')
  }
  if(mag.visible)fenster((mag.userData.rest||0)/n)
 })
}
function mantel(a,f){
 if(!a.can||!f.frei)return
 const p=mit(f,a.can,'Dämpferhaube · '+a.id),l=suppressorLength(a.id)
 if(a.id==='rpd'){
  bevel(p,grau,0,0,-l/2,58,55,l-28,9)
  for(const s of seiten)for(let j=0;j<6;j++)box(p,coal,29*s,0,-36-j*25,4,23,11,-.2)
 }else{
  const n=a.id==='pkm'?9:13
  for(let j=0;j<n;j++)barrel(p,j===0?brass:iron,0,-24-j*(l-48)/(n-1),a.id==='pkm'?31:27,8)
  if(a.id==='pkm')for(let j=0;j<8;j++){
   const t=PI*j/4
   box(p,steel,30*Math.sin(t),30*Math.cos(t),-l/2,7,5,l*.8,0,0,-t)
  }
 }
}
function teller(a,f,mag,n){
 const lewis=a.id==='lewis',r=lewis?119:143,h=n>50?51:31
 const p=mit(f,mag.getObjectByName('Magazinkörper'),'Tellereinfassung',0,h,0)
 cyl(p,f.frei?coal:grau,0,0,0,r+4,6)
 for(let j=0;j<24;j++){
  const t=j*PI/12
  box(p,j%6?steel:brass,(r+4)*Math.sin(t),-4,(r+4)*Math.cos(t),7,16,5,0,t)
  if(!lewis&&!f.frei&&j%4===0)legend(p,String(1+j/4),(r+7)*Math.sin(t),-12,(r+7)*Math.cos(t),14,13,t)
 }
 // Die bestehende Tellerachse dreht den Rand mit jedem Schuss und
 // trägt die Skalenteile auch während der Übergabe an die linke Hand.
 if(!f.frei)return
 const zeigen=skala(p,24,'Tellervorrat',(b,j)=>{
  const t=(j+.5)*PI/12
  box(b,j<4?rot:lewis?gold:mint,r*Math.sin(t),5,r*Math.cos(t),r*.21,4,12,0,t)
  box(b,j<4?rot:lewis?gold:mint,(r+3)*Math.sin(t),-8,(r+3)*Math.cos(t),r*.19,9,6,0,t)
 })
 f.bewegt.push(()=>{if(mag.visible)zeigen((mag.userData.rest||0)/n)})
}
function bogen(a,f,mag,n){
 const bren=a.id==='bren',h=51+4.5*n
 const p=mit(f,mag.getObjectByName('Magazinkörper'),'Sichtbogen')
 for(const s of seiten){
  const zeige=skala(p,12,'Restmarken',(b,j)=>{
   const u=(11.5-j)/12,t=bren?.44*u:2.2*u
   const y=bren?-h*u:-108*Math.sin(t),z=bren?-.22*h*u*u:-108*(1-Math.cos(t))
   const feld=teil(p,'Scheibe',s*24,y,z)
   feld.rotation.x=t
   klarsicht(feld,0,0,0,4,bren?h/12:19,48)
   for(const i of seiten)box(feld,grau,0,0,24*i,7,bren?h/10:23,6)
   if(mag.userData.magazine==='bogen75')box(feld,iron,0,0,17,6,22,7)
   box(b,j<2?rot:j<4?gold:mint,24*s,y,z,3,7,33,t)
  })
  f.bewegt.push(()=>{if(mag.visible)zeige((mag.userData.rest||0)/n)})
 }
}
function trommel(f,mag,k,n){
 const p=mit(f,mag.getObjectByName('Magazinkörper'),'Trommelbezug')
 const r=k==='light'?66:82
 if(!f.frei){
  for(let j=0;j<32;j++){
   const t=j*PI/16
   box(p,j%4?oliv:leather,(r+3)*Math.sin(t),(r+3)*Math.cos(t),0,18,7,75,0,0,-t)
   for(const s of seiten)box(p,oliv,(r-4)*Math.sin(t),(r-4)*Math.cos(t),38*s,17,20,7,0,0,-t)
  }
  return
 }
 for(const s of seiten){
  bevel(p,iron,(r-2)*s,0,0,9,78,29,4)
  const fenster=sicht(p,(r+4)*s,0,0,9,67)
  f.bewegt.push(()=>{if(mag.visible)fenster((mag.userData.rest||0)/n)})
 }
}
function auflage(q,id,f){
 const bar=id==='m1918',x=bar?29:32,z=bar?-285:id==='chauchat'?-91:-72
 for(const s of seiten){
  if(id==='dp27'&&f.frei){
   for(const h of [-68,-28])rod(q,steel,[s*24,h+13,57],[s*19,h,241],9)
   for(let j=0;j<4;j++)rod(q,grau,[s*22,-18,69+42*j],[s*22,-59,96+42*j],5)
  }
  const holz=bar||id==='chauchat'||id==='bren'
  bevel(q,f.frei?grau:holz?wood:iron,s*x,-6,z,10,41,bar?178:107,5)
  for(let j=-4;j<=4;j++)box(q,f.frei?K:holz?leather:steel,s*(x+5),-6,z+j*(bar?16:9),4,32,4,.22)
  for(const k of seiten)screw(q,s*(x+6),-6,z+k*(bar?80:45),4)
 }
}
export function rahmenMG29(q,a,key){
 a.mg29??={}
 const f=a.mg29[key]={frei:key==='frei29b',teile:[],bewegt:[]},id=a.id
 if(id==='gatling')minigun(q,a,f)
 else if(a.lid||a.gurtDeckel||a.neu?.deckel)deckel(q,a,f)
 else auflage(q,id,f)
 if(id==='lmg')minimi(a,f)
 if(['pkm','rpd','m1918'].includes(id))mantel(a,f)
 for(const satz of [a.feeder,a.spareFeeder]){
  if(!satz)continue
  for(const [k,{mag}] of Object.entries(satz)){
   // Der flache Speichenkranz und der offene Sichelrücken haben
   // eine eigene Einfassung. Die alten Deckplatten würden sie verdecken.
   if(k==='spiral85'||k==='sichel85')continue
   if(k==='light'&&(id==='lewis'||id==='dp27')||k==='curve'&&id==='bren')continue
   const n=capacity({id,magazine:k})
   if(['m60','pkm','m1919','mag58'].includes(id))kasten(a,f,mag,k,n)
   if(id==='lewis'||id==='dp27')teller(a,f,mag,n)
   if(f.frei&&(id==='bren'||id==='chauchat'))bogen(a,f,mag,n)
   if(id==='rpd')trommel(f,mag,k,n)
  }
 }
 for(const p of f.teile)bake(p)
}
export function poseMG29(a,g,v){
 const alt=a.mg29.aktiv,f=a.mg29[g.gehaeuse]
 if(alt!==f){
  if(alt)for(const p of alt.teile)p.visible=false
  if(f)for(const p of f.teile)p.visible=true
  a.mg29.aktiv=f
 }
 if(f)for(const cb of f.bewegt)cb(g,v)
}
