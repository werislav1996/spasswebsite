// Schutz und Auflagen bleiben am jeweiligen Bauteil. Die Werkbank liest
// dieselbe Pose wie die Handkamera, auch mitten im Schaftwechsel.
import {PI,K,coal,iron,steel,nickel,brass,wood,leather,box,barrel,ring,cyl,rod,bevel,screw} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {form} from './arms-form31.js'
import {mitLicht} from './werkstatt-teile.js'

const seiten=[-1,1],blau=0x384655,oliv=0x425441,sand=0xb69a6c,gelb=0xffbf38
export const istWange=k=>k==='wange'||k==='hoch'

// Länge, halbe Breite, Bezug und Befestigung an der Schulterstütze.
const backen={
 vector:[85,23,coal,'rippe'],ppsh:[114,26,wood,'holz'],vz61:[69,19,leather,'clip'],
 sg550:[97,26,oliv,'rippe'],akm:[108,27,0x884323,'holz'],stgw57:[110,26,leather,'polster'],
 sks:[99,26,0x754027,'clip'],garand:[124,27,wood,'holz'],fal:[103,25,coal,'rippe'],
 stg44:[92,26,0x6a3821,'clip'],sg553:[81,24,oliv,'rippe'],fg42:[88,25,wood,'klapp'],
 svd:[112,27,leather,'clip'],m14ebr:[96,26,blau,'spindel'],sg550sn:[106,27,oliv,'spindel'],
 fern:[120,29,coal,'spindel'],k31:[107,25,wood,'spindel'],wa2000:[91,19,0x764128,'holz'],
 benelli:[83,25,coal,'rippe'],dp27:[119,29,leather,'polster'],m1918:[118,26,0x6a3821,'holz'],
 pkm:[111,28,leather,'clip']
}
function wange(a,p,key){
 const {id}=a,[l,b,c,art]=backen[id],abstand=l*.31
 const kurz=id==='vz61',seitlich=id==='wa2000',fein=art==='spindel'
 const schiene=teil(p,'Wange · Sattel')
 bevel(schiene,art==='holz'?leather:iron,0,0,0,2*b,19,l-9,5)
 const stifte=teil(p,'Wange · Führungen')
 for(const s of seiten){
  const z=s*abstand
  cyl(stifte,fein?nickel:steel,0,.5,z,fein?5:7,1)
  bevel(schiene,coal,0,6,z,26,10,17,3)
  for(const i of seiten){
   bevel(schiene,art==='clip'?leather:coal,i*(b-3),-7,z,8,26,14,3)
   screw(schiene,b*i,-10,z,3)
  }
 }
 const schlitten=teil(p,'Wange · Schlitten')
 bevel(schlitten,iron,0,-6,0,2*b-8,6,l-18,2)
 const auflage=teil(schlitten,'Wange · Auflage',-b+3,-4,0)
 const x=b-3
 if(art==='holz'||art==='klapp'||c===wood){
  const holz=teil(auflage,'Wange · Holzrücken',x,0,0)
  form(holz,c,[[-l/2,3,b-6,4],[-l*.31,4,b-1,8],[l*.28,5,b,9],[l/2,3,b-2,6]])
  if(art==='klapp')barrel(schlitten,brass,-4,0,4,l-12,-x)
  for(const s of seiten)for(let i=-1;i<=1;i++)box(holz,leather,b*s,4+3*i,0,2,1,l*.53,.035*i)
 }else{
  bevel(auflage,c,x,4,0,2*b,17,l,7)
  if(art==='rippe')for(let i=-3;i<=3;i++)box(auflage,K,x,12,i*l*.114,2*b-9,3,4)
  if(art==='clip'||art==='polster')for(const s of seiten){
   for(let j=-5;j<=5;j++)box(auflage,brass,x+s*b,4,j*l*.077,1.6,1.8,l*.047)
   if(art==='polster')bevel(auflage,0x985535,x,9,s*l*.38,2*b-2,11,15,5)
  }
 }
 const riegel=teil(schiene,fein?'Wange · Stellrad':'Wange · Klemmhebel',-b-2,1,0)
 cyl(riegel,coal,1,0,0,fein?10:6,9,0,0,PI/2)
 if(fein){
  for(let i=0;i<12;i++)box(riegel,i===0?gelb:steel,0,10*Math.cos(i*PI/6),10*Math.sin(i*PI/6),8,3,3,i*PI/6)
 }else{
  bevel(riegel,art==='holz'?brass:steel,-2,0,8,5,7,22,2)
  screw(riegel,-5,0,0,3)
 }
 p.pose33=(g,v,blick)=>{
  const arm=a.schulter[g.schaft]
  if(arm&&a.schaftlager?.visible){
   // Der Anker folgt dem Gelenk schon während der Drehung. Am kurzen
   // Bullpup-Heck bleibt die Auflage auf dem verkürzten Holm.
   p.position.copy(a.points.schaft.position)
   p.quaternion.copy(arm.quaternion)
   p.translateY(26)
   p.translateZ(-(kurz?28:39)*arm.scale.z)
  }else{
   const ende=a.schaftEnde||0
   p.position.set(seitlich?-31:0,seitlich?46:-3,Math.max(12,ende-76))
  }
  const m=v.view.install,vor=m?.before[key],nach=m?.after[key]
  let hoch=+(g[key]==='hoch'),hub=0
  if(istWange(vor)&&istWange(nach)&&vor!==nach){
   const t=Math.min(1,Math.max(0,(m.phase-.19)/.58))
   hoch=vor==='hoch'?1-t:t
   hub=Math.sin(t*PI)
  }
  const fest=['precision','pad','heavy','brace','sporn79','wange79'].includes(g.schaft)
  const basis=seitlich?12:fest?38:id==='fern'||id==='fg42'?31:kurz?17:22
  const max=Math.max(22,(seitlich?96:a.sight)-p.position.y-16)
  stifte.scale.y=schlitten.position.y=Math.min(basis,max-10)*(1-hoch)+Math.min(max,basis+14)*hoch
  riegel.rotation.x=fein?hoch*PI*1.5+.84*blick:-1.1*Math.max(hub,blick)
  if(art==='klapp')auflage.rotation.z=.92*blick
 }
}

// Halbe Weite, Länge und Werkstoff. Ein Bügel trägt das Dach, aber
// die zentrale Öffnung bleibt für Rotpunkt und offene Visierung frei.
const hauben={
 gyrojet:[26,42,blau],sw500:[29,47,steel],mp7:[34,55,coal],vz61:[25,36,iron],
 scar:[37,65,sand],g3:[36,66,oliv],f2000:[38,75,oliv],g28:[40,73,sand],
 s18:[43,81,blau],striker:[32,49,coal],quad:[48,79,oliv],xm25:[43,69,blau],
 piat:[35,60,oliv],flare:[24,36,0xbc4f26],calico:[40,81,blau],p90:[40,63,coal],aug:[38,87,oliv]
}
function haube(a,p,k){
 const {id}=a,[b,l,c]=hauben[id]
 const klappt=id==='vz61',buegel=k==='buegel'
 const lang=['g3','s18','g28','f2000'].includes(id)
 const messung=id==='xm25'||id==='quad'
 const h=messung?48:lang?40:buegel?36:klappt?23:30
 const tiefe=id==='piat'||id==='calico'?80:37
 bevel(p,coal,0,-33,0,2*b+5,9,l*.74,4)
 if(tiefe>37)bevel(p,c,0,-56,0,27,58,27,4)
 const dach=teil(p,klappt?'Haube · Klapprahmen':buegel?'Haube · Tragebügel':'Haube · Blendschutz',0,-25,l*.28)
 for(const s of seiten){
  const x=s*b
  bevel(p,iron,x,-26,0,8,20,l*.73,3)
  screw(p,x+s*4,-25,l*.28,3)
  if(buegel||id==='mp7'){
   for(const i of seiten)rod(dach,c,[x,0,l*(.27*i-.28)],[x-s*6,h+25,l*(.41*i-.28)],4)
   rod(dach,iron,[x,8,-l*.55],[x-s*4,22,-l*.21],3)
  }else{
   bevel(dach,c,x,(h+25)/2,-l*.28,7,h+28,l*.72,3)
   const n=messung?5:lang?4:2
   for(let j=0;j<n;j++)box(dach,coal,x+s*3.5,h+9,-l*.28+(j-(n-1)/2)*9,3,15,4,.24)
  }
 }
 const halbe=buegel||id==='mp7'?b-5:b
 bevel(dach,c,0,h+25,-l*.28,2*halbe+7,buegel?10:7,l,3)
 if(buegel){
  for(let i=-3;i<=3;i++)box(dach,id==='calico'?steel:K,0,h+30,-l*.28+i*l*.12,2*halbe-5,4,5)
 }else if(messung){
  for(const s of seiten){
   box(dach,steel,s*(b-6),h+21,l*.21,5,9,6)
   for(let i=0;i<3;i++)box(dach,i===1?gelb:K,s*(b-7-i*8),h+26,l*.23,4,5,2)
  }
 }else if(klappt){
  cyl(p,steel,0,-25,l*.28,5,2*b+4,0,0,PI/2)
 }else if(id==='flare'){
  for(const s of seiten)box(dach,0x337578,s*(b-5),h+6,-l*.51,4,32,l*.32)
 }else if(id==='sw500'||id==='gyrojet'){
  for(const s of seiten)screw(dach,(b+4)*s,22,-l*.38,3)
 }
 let schirm
 if(lang||id==='scar'||id==='striker'){
  schirm=teil(dach,'Haube · Auszug',0,h+20,-l*.63)
  bevel(schirm,coal,0,0,0,2*b-4,5,l*.68,2)
  for(const s of seiten)bevel(schirm,iron,(b-5)*s,-9,0,4,18,l*.68,2)
  box(schirm,lang?steel:sand,0,1,-l*.32,2*b-6,6,4)
 }
 p.pose33=(g,v,blick)=>{
  p.position.set(0,a.sight,a.points.optic.position.z)
  const breit=g.optic==='panorama'||g.optic==='holo'
  p.scale.x=breit?Math.max(1,53/b):1
  p.scale.y=g.optic==='iron'?1:Math.max(1,37/h)
  if(klappt)dach.rotation.x=-1.29*blick
  if(schirm)schirm.position.z=-l*(.63+.23*blick)
 }
}

function deckel(a,p){
 const {id}=a,seitlich=id==='neostead'||id==='rpd'
 const r=id==='m95'?38:id==='sg550sn'?35:id==='neostead'?30:27
 const c=id==='rpd'?oliv:id==='neostead'?blau:coal
 // Beim Öffnen des Gurtdeckels bzw. des Rohrlagers fährt der ganze
 // Ring mit, einschliesslich der bereits aufgeklappten Kappe.
 if(seitlich&&a.optik)a.optik.parent.add(p)
 ring(p,iron,0,0,0,r,4)
 ring(p,c,0,0,-7,r,5)
 bevel(p,coal,0,-r-1,-3,39,12,36,5)
 for(const s of seiten)screw(p,s*19,-r,0,3)
 const anschlag=teil(p,'Haube · Gelenk',0,0,5)
 anschlag.rotation.z=seitlich?PI/2:0
 cyl(anschlag,steel,0,r,0,5,24,0,0,PI/2)
 const klappe=teil(anschlag,'Haube · Schutzdeckel',0,r,0)
 barrel(klappe,c,-r,0,r+2,6)
 ring(klappe,iron,0,-r,3,r-2,2)
 box(klappe,K,0,-r*2,0,17,9,10)
 if(id==='rpd')for(let i=-2;i<=2;i++)box(klappe,coal,i*8,-r,4,5,r,4)
 else{
  ring(klappe,id==='m95'?brass:steel,0,-r,4,r*.53,2)
  barrel(klappe,K,-r,4,r*.36,3)
 }
 p.pose33=(g,v,blick)=>{
  p.position.set(0,a.sight,a.points.optic.position.z+(g.optic==='scope'?49:12))
  klappe.rotation.x=-(id==='m95'?2.48:2.07)*(1-blick)
 }
}

function licht(a,p){
 const {id}=a,pumpe=id==='pump',reflektor=id==='hs10',sig=id==='sg553'
 const c=pumpe?leather:reflektor?iron:sig?oliv:coal
 const l=pumpe?93:sig?81:69,b=pumpe?31:24
 bevel(p,c,0,0,0,2*b,22,l,6)
 for(const s of seiten){
  if(pumpe){
   bevel(p,leather,31*s,4,0,9,43,l,4)
   for(let j=-3;j<=3;j++)box(p,K,35*s,5,j*11,4,34,4)
  }else{
   bevel(p,c,s*b,6,0,6,26,l-8,3)
   for(let j=-2;j<=2;j++)box(p,iron,(b+3)*s,7,j*11,4,21,5,sig?.28:0)
  }
 }
 const kopf=teil(p,'Leuchte · Reflektor')
 const r=reflektor?18.5:pumpe?15:13
 if(reflektor){
  // Hohler Reflektor um das vorhandene HS-10-Licht. Beim Kombimodul
  // bleibt die Diode über dem Reflektor frei.
  bevel(p,iron,-25,13,12,8,48,41,4)
  bevel(kopf,coal,19,0,15,36,10,18,3)
  for(let i=0;i<4;i++)ring(kopf,i===3?nickel:iron,0,0,5*i,r-.85*i,2.5)
 }else{
  barrel(kopf,c,0,32,r,57)
  for(let i=0;i<3;i++)barrel(kopf,i===1?steel:coal,0,3+i*5,r+2,4)
  barrel(kopf,blau,0,0,r-2,4)
  ring(kopf,nickel,0,0,-1,r,2)
  bevel(kopf,coal,-12,0,36,27,18,39,5)
  for(let i=0;i<3;i++)screw(kopf,r,0,23+i*12,2.3)
 }
 const licht=teil(kopf,'Leuchte · Lichtkranz')
 ring(licht,0xfff4d4,0,0,-3,r-3,2)
 if(!reflektor)barrel(licht,0xffedc2,0,-3,r-5,3)
 const s=reflektor?-1:1
 const deckel=teil(kopf,'Leuchte · Staubkappe',s*r,0,-5)
 cyl(kopf,steel,s*r,0,-4,4,17)
 barrel(deckel,coal,0,0,r+1,5,-s*r)
 ring(deckel,c,-s*r,0,-3,r-3,2)
 box(deckel,sig?brass:steel,-s*r*2,0,0,7,10,6)
 p.pose33=(g,v,blick)=>{
  const an=mitLicht(g.laser)&&!v.weight&&!v.reload&&!v.view.install&&!v.waffe.outgoing
  const d=pumpe?355-a.pump.position.z:a.front*.61
  p.position.set(0,a.height-(pumpe?42:29),-d)
  if(reflektor){
   const x=a.laser.visible?a.laser.position.x:-48*a.side
   kopf.position.set(x,a.laser.position.y-p.position.y+a.leuchte.position.y,a.laser.position.z+d-21)
  }else kopf.position.set(b+16,4,-l*.48)
  licht.visible=an
  deckel.rotation.y=-s*1.99*(an?1:blick)
 }
}

function spulenhaube(a,p){
 // Offener Korb um die Rolle. Das Leinenfenster bleibt auch mit der
 // grossen Rollenhaube der freien Ausführung von der Seite ablesbar.
 bevel(p,blau,-4,38,0,80,14,69,5)
 for(const s of seiten){
  rod(p,iron,[-36,36,25*s],[-43,0,46*s],5)
  screw(p,-43,38,24*s,4)
 }
 ring(p,blau,-43,0,0,46,5,0,PI/2)
 const rad=teil(p,'Spulenhaube · Rad',-47,0,0)
 ring(rad,iron,0,0,0,40,4,0,PI/2)
 for(let i=0;i<8;i++)cyl(rad,i===0?gelb:nickel,-4,40*Math.sin(i*PI/4),40*Math.cos(i*PI/4),3,3,0,0,PI/2)
 p.pose33=()=>{
  p.position.copy(a.seilrad.parent.position)
  rad.visible=a.seilrad.parent.visible
  rad.rotation.x=a.seilrad.rotation.x
 }
}
function kassettenhaube(a,p){
 // Am hinteren Kassettenrand bleibt der Auszug nach unten frei.
 // Sortenring und einzelne Kammern sitzen weiter vorne.
 bevel(p,sand,0,64,0,92,10,43,4)
 for(const s of seiten){
  rod(p,coal,[43*s,64,0],[59*s,35,0],6)
  bevel(p,sand,59*s,24,0,9,40,39,4)
  for(let i=-1;i<=1;i++)box(p,iron,64*s,32,i*10,3,11,5,.18)
 }
 const riegel=teil(p,'Kassettenhaube · Riegel',-64,14,-12)
 bevel(riegel,iron,0,0,12,9,13,36,3)
 screw(riegel,-5,0,0,3)
 p.pose33=(g,v,blick)=>{
  p.position.set(...a.magHome)
  p.position.z+=27
  riegel.rotation.x=Math.max(v.loading,blick)*1.12
 }
}
function mantel(a,p){
 if(a.id==='six12')return kassettenhaube(a,p)
 if(a.id==='harpoon')return spulenhaube(a,p)
 const mp=a.id==='mp5',c=mp?coal:0xad542c,l=mp?118:83
 bevel(p,c,0,-3,0,51,21,l,6)
 for(const s of seiten){
  if(mp){
   bevel(p,c,24*s,11,0,10,39,l,4)
   for(let j=-4;j<=4;j++)box(p,iron,29*s,9,j*11,4,32,5,.19)
  }else{
   bevel(p,c,23*s,9,0,7,29,l-6,3)
   for(let j=-2;j<=2;j++)box(p,coal,26*s,9,j*11,4,19,6)
   screw(p,27*s,-3,-l*.39,3)
  }
 }
 if(!mp){
  for(const s of seiten)ring(p,K,0,18,s*22,30,5)
  for(let i=-1;i<=1;i++)ring(p,iron,0,18,i*10,28,3)
 }
 p.pose33=()=>p.position.set(0,a.height-29,-a.front*.61)
}

export function beschlag35(a,p,key,k){
 if(istWange(k))wange(a,p,key)
 else if(k==='haube'||k==='buegel')haube(a,p,k)
 else if(k==='deckel')deckel(a,p)
 else if(k==='licht')licht(a,p)
 else if(k==='mantel')mantel(a,p)
 else return false
 return true
}
