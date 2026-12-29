// Mechanische Einlagen für die zweite Kitstufe. Alle Lager gehören fest
// zur Schale. Nur das bewegte Teil erhält eine eigene Matrix. Zeit und
// Füllung kommen aus der laufenden Waffe, auch im Einzelbild der Werkstatt.
import {PI,K,coal,iron,steel,nickel,brass,box,group,cyl,barrel,rod,bevel,screw} from './arms-mesh.js'
import {ids35,anker35,formen35,details35} from './werkstatt-35.js'

const beide=[-1,1],quer=PI/2
const fest=x=>Math.max(0,Math.min(x,1))
const weich=x=>{const t=fest(x);return t*t*(3-2*t)}
const kurve=(t,a,b,c,d)=>weich((t-a)/(b-a))*(1-weich((t-c)/(d-c)))
const teil=(el,name,...ort)=>{const p=group(el,...ort);p.name=name;return p}

// Die Schwalbenschwänze reichen durch die erhabenen Seitenrippen bis
// zur tragenden Wange. Die Griff- und Schaftkontur bleibt davon frei.
function fuss(p,laenge,hoehe){
 bevel(p,iron,6,0,0,17,hoehe,laenge,3)
 bevel(p,coal,-2,0,0,5,hoehe+2,laenge-3,2)
 for(const s of beide)screw(p,-5,0,s*(laenge/2-5),2)
}
function achse(p,r,z=0){
 cyl(p,iron,-4,0,z,r+2,15,0,0,quer)
 cyl(p,nickel,-13,0,z,r*.64,4,0,0,quer)
 screw(p,-16,0,z,r*.42)
}
function schacht(a,v){
 if(!v.reload)return 0
 if(a.mag&&a.magHome){
  const [x,y,z]=a.magHome
  const abstand=p=>p?.visible?Math.hypot(p.position.x-x,p.position.y-y,p.position.z-z):Infinity
  return weich(Math.min(abstand(a.mag),abstand(a.spare))/24)
 }
 return kurve(v.rp,.05,.17,.5,.75)
}
function stoss(v){
 if(v.mostRecent?.under)return 0
 return kurve(v.age,0,.018,.026,.105)
}
function ruecklauf(a,v){
 const weg=a.slide?.position.z??0
 return Math.max(stoss(v),fest(weg/84),v.reload?.37*kurve(v.rp,.65,.77,.81,.93):0)
}

function wippe(p,a,l,n,weg){
 fuss(p,l,18)
 const z=-Math.sign(weg)*(l/2-9)
 achse(p,6,z)
 const w=teil(p,'Kippwippe',-9,0,z)
 const d=-z*.94
 bevel(w,steel,0,-3,d,7,11,l-11,3)
 bevel(w,K,-3,-8,1.4*d,7,17,l*.49,3)
 for(let j=0;j<n;j++)box(w,j%2?iron:steel,-7,-8,1.4*d+(j-(n-1)/2)*l*.44/n,3,14,2,.21)
 return (g,v,d,b,test)=>{
  w.rotation.x=weg*Math.max(schacht(a,v),test*.81)
 }
}
function klinke(p,a,l,n,weg){
 const z=l*.34
 fuss(p,l,15)
 achse(p,5,z)
 const arm=teil(p,'Halteklinke',-9,0,z)
 const s=['garand','bren'].includes(a.id)?1:-1
 rod(arm,steel,[0,0,1],[0,s*7,-l*.61],4.2)
 bevel(arm,iron,0,s*10,-l*.61,8,16,13,3)
 bevel(arm,nickel,0,s*18,-l*.56,9,5,12,2)
 for(let i=0;i<n;i++)box(arm,iron,-4,s*(2+i),-l*(.21+.29*i/n),3,11,2,-s*.32)
 return (g,v,d,b,test)=>{
  const offen=schacht(a,v)
  arm.rotation.x=weg*Math.max(offen,test*.7,a.id==='garand'&&!g.mag?.32:0)
 }
}
function taste(p,a,l,n,weg){
 const r=Math.min(l*.31,10)
 fuss(p,l+3,r*2+.4)
 cyl(p,iron,-4,0,0,r+2,9,0,0,quer)
 cyl(p,K,-8,0,0,r+.8,3,0,0,quer)
 const knopf=teil(p,'Druckstück',-9,0,0)
 cyl(knopf,steel,0,0,0,r,14,0,0,quer)
 for(let i=0;i<n;i++){
  const y=(i-(n-1)/2)*r*1.5/n
  box(knopf,coal,-7,y,0,2,1.6,Math.sqrt(r*r-y*y)*1.86)
 }
 for(const s of beide)box(knopf,coal,-7,0,s*r*.38,2,r*1.7,1.7)
 return (g,v,d,b,test)=>knopf.position.x=-9+weg*Math.max(schacht(a,v),test,d)
}
function hebel(p,a,l,n,weg){
 fuss(p,l,18)
 achse(p,6,-l*.32)
 const arm=teil(p,'Hebelkoppel',-10,0,-l*.32)
 const h=l*.69
 for(const s of beide)rod(arm,steel,[0,s*4,0],[0,-7+s*6,h],3)
 for(let i=1;i<=n;i++){
  const f=i/n
  box(arm,iron,0,-7*f,h*f,7,10+3*f,3,.21)
 }
 cyl(arm,iron,0,-7,h,8,9,0,0,quer)
 screw(arm,-5,-7,h,3)
 return (g,v,d,b,test)=>{
  const zug=a.neu.hebel.rotation.x
  arm.rotation.x=weg*Math.max(zug,test*.45,v.reload?.26*kurve(v.rp,.12,.24,.72,.8):0)
 }
}
function lager(p,a,l,n,weg){
 const r=l*.29
 fuss(p,l,r*1.54)
 achse(p,r*.77)
 const h=teil(p,'Kippnocken',-10,0,0)
 cyl(h,steel,0,0,0,r,7,0,0,quer)
 for(let i=0;i<n;i++){
  const t=(i-(n-1)/2)*.65,y=Math.sin(t)*r,z=Math.cos(t)*r
  rod(h,iron,[0,0,0],[0,y*1.44,z*1.44],3)
  cyl(h,nickel,-4,y*1.33,z*1.33,2.6,3,0,0,quer)
 }
 const gelenk=a.hinge??a.break
 return (g,v,d,b,test)=>h.rotation.x=gelenk.rotation.x-weg*.16*test
}

// Die Hülse und die beiden Füsse tragen den Rückstoss. Die Zwischenringe
// lassen die Stange sichtbar, auch bei ganz zusammengedrückter Feder.
function bett(p,l){
 fuss(p,l,19)
 barrel(p,steel,0,0,3,l,-10)
 for(const s of beide){
  bevel(p,iron,-7,0,s*(l/2-4),16,21,8,4)
  screw(p,-16,0,s*(l/2-4),3)
 }
 const anschlag=teil(p,'Gleitstück',-10,0,0)
 barrel(anschlag,steel,0,0,9,6)
 barrel(anschlag,coal,0,-3,7,2)
 return anschlag
}
function puffer(p,a,l,n,weg){
 const anschlag=bett(p,l)
 const ringe=Array.from({length:n},(_,i)=>{
  const r=teil(p,'Pufferscheibe',-10,0,0)
  barrel(r,i%2?coal:iron,0,0,7+(i%2),2.8)
  return r
 })
 return (g,v,d,b,test)=>{
  const kraft=Math.max(ruecklauf(a,v),test*.6)
  const frei=l-23-weg*kraft
  anschlag.position.z=-l/2+12+weg*kraft
  for(let i=0;i<n;i++){
   const u=(i+.5)/n
   ringe[i].position.z=l/2-10-frei*u
  }
 }
}
function feder(p,a,l,n,weg){
 const anschlag=bett(p,l)
 const draht=teil(p,'Schraubenfeder',-10,0,l/2-8)
 const laenge=l-23
 // Eine durchgehende Helix, am hinteren Ende fest. Nur die Steigung
 // ändert sich, der Durchmesser bleibt auch beim Repetieren gleich.
 const punkt=i=>[6.6*Math.cos(i*PI/4),6.6*Math.sin(i*PI/4),-laenge*i/(n*8)]
 for(let i=0;i<n*8;i++)rod(draht,steel,punkt(i),punkt(i+1),1.48)
 return (g,v,d,b,test)=>{
  const delta=weg*Math.max(ruecklauf(a,v),test*.5)
  anschlag.position.z=-l/2+12+delta
  draht.scale.z=1-delta/laenge
 }
}
function schiene(p,a,l,n,weg){
 fuss(p,l,22)
 for(const s of beide){
  barrel(p,steel,s*8,0,2.5,l,-9)
  for(const r of beide)bevel(p,iron,-6,s*7,r*(l/2-3),12,9,6,3)
 }
 const schlitten=teil(p,'Zugstange',-10,0,-weg/2)
 const laenge=l-weg-11
 bevel(schlitten,iron,0,0,0,9,21,laenge,3)
 for(let j=0;j<n;j++)box(schlitten,steel,-5,0,(j-(n-1)/2)*(laenge-2)/n,3,16,3,.22)
 return (g,v,d,b,test)=>{
  const hub=fest(a.pump?a.pump.position.z/134:a.slide.position.z/99)
  schlitten.position.z=weg*(Math.max(hub,.49*test)-.5)
 }
}
function mantel(p,a,l,n,weg){
 fuss(p,l,21)
 const rohr=teil(p,'Schubhülse',-8,0,-weg/2)
 barrel(rohr,steel,0,0,7.5,l-weg)
 for(const s of beide)bevel(p,iron,-9,s*9,0,15,6,l,2)
 for(let j=0;j<=n;j++){
  const z=(j-n/2)*(l-6)/n
  bevel(p,coal,-12,0,z,11,21,6,2)
  if(j<n)barrel(rohr,coal,0,z+(l-6)*.5/n,8,3)
 }
 return (g,v,d,b,test)=>{
  const hoch=a.pump?fest(a.pump.position.z/134):0
  rohr.position.z=weg*(Math.max(ruecklauf(a,v),test*.81,hoch)-.5)
 }
}
function rollen(p,a,l,n,weg){
 fuss(p,l,25)
 const r=Math.min((l-7)/(2*n),10)
 const raeder=Array.from({length:n},(_,j)=>{
  const z=(j-(n-1)/2)*(l-6)/n
  const rad=teil(p,'Laufrolle',-9,0,z)
  cyl(rad,iron,0,0,0,r,11,0,0,quer)
  cyl(rad,nickel,-6,0,0,r*.81,2,0,0,quer)
  box(rad,K,-7,0,0,2,2.5,r*1.5)
  screw(p,-17,0,z,2)
  return rad
 })
 const zapfen=teil(p,'Mitnehmer',-9,-10,0)
 bevel(zapfen,steel,0,0,0,9,5,l-weg,2)
 return (g,v,d,b,test)=>{
  const zug=weg*Math.max(ruecklauf(a,v),test*.73)
  zapfen.position.z=zug-weg/2
  for(let i=0;i<n;i++)raeder[i].rotation.x=(i%2?-1:1)*zug/r
 }
}
function rad(p,a,l,n,weg){
 const r=l*.36
 fuss(p,l,r*1.78)
 achse(p,5)
 const stern=teil(p,'Schaltrad',-9,0,0)
 cyl(stern,iron,0,0,0,r*.79,10,0,0,quer)
 cyl(stern,steel,-5,0,0,r*.53,3,0,0,quer)
 for(let j=0;j<n;j++){
  const t=2*PI*j/n
  box(stern,j===0?nickel:steel,0,r*.8*Math.cos(t),r*.8*Math.sin(t),9,r*.65,Math.min(9,r*4/n),t)
  if(n<=8)cyl(stern,K,-6,r*.46*Math.cos(t),r*.46*Math.sin(t),1.8,3,0,0,quer)
 }
 const klammer=teil(p,'Sperrklinke',-10,-r*.49,l/2-4)
 bevel(klammer,iron,0,0,-3,8,6,13,2)
 cyl(klammer,nickel,-4,0,0,2,4,0,0,quer)
 return (g,v,d,b,test)=>{
  // Der Stand folgt der Zahl der entnommenen Patronen. Das letzte
  // Teilstück läuft mit dem Schuss aus, auch wenn die Uhr zurückspringt.
  const schritt=2*PI/n
  const neu=v.mostRecent&&!v.mostRecent.under?1-weich(v.age/.082):0
  stern.rotation.x=schritt*(v.cap-g.mag-neu)-test*weg*.37
  klammer.rotation.x=-.47*Math.max(stoss(v),test,v.reload?kurve(v.rp,.07,.24,.69,.84):0)
 }
}
function greifer(p,a,l,n,weg){
 fuss(p,l,24)
 for(const y of [-11,0,11])bevel(p,iron,-8,y,0,11,4,l,2)
 const laenge=l-weg-6
 const bahnen=beide.map(s=>{
  const steg=teil(p,'Transportklinke',-9,s*5,0)
  bevel(steg,coal,0,0,0,9,8,laenge,2)
  for(let i=0;i<n;i++){
   const z=(i-(n-1)/2)*(laenge-3)/n
   box(steg,steel,-5,0,z,4,9,4,.23*s)
  }
  return steg
 })
 return (g,v,d,b,test)=>{
  const zug=weg*(Math.max(stoss(v),test,v.reload?kurve(v.rp,.31,.51,.57,.72):0)-.5)
  bahnen[0].position.z=zug
  bahnen[1].position.z=-zug
 }
}
function fenster(p,a,l,n,kapazitaet){
 const doppelt=a.id==='ksg'
 fuss(p,l,24)
 const reihen=[]
 for(let j=0;j<(doppelt?2:1);j++){
  const y=doppelt?6-j*12:0,h=doppelt?4:8
  const rand=l-10
  bevel(p,K,-5,y,0,5,h*2+4,rand,2)
  const huelsen=Array.from({length:n},(_,i)=>{
   const z=rand*((i+.5)/n-.5),d=rand/n
   const u=doppelt?0:i/(n-1)-.5
   const huelse=teil(p,'Sichtpatrone '+(j+1)+' · '+(i+1),-8,y+15*u*u,z)
   huelse.rotation.x=-u*.6
   cyl(huelse,brass,0,0,0,d*.36,h*1.65)
   cyl(huelse,nickel,0,-h*.78,0,d*.43,1.8)
   return huelse
  })
  for(const s of beide)box(p,iron,-9,y+h*s,0,8,3,rand)
  const zubringer=teil(p,'Zubringer '+(j+1),-10,y,0)
  bevel(zubringer,steel,0,0,0,6,h*1.64,3,2)
  reihen.push({huelsen,zubringer,rand})
 }
 return (g,v,d,b,test)=>{
  for(let j=0;j<reihen.length;j++){
   const {huelsen,zubringer,rand}=reihen[j]
   const anteil=doppelt?g.ksg.rohre[j].length/v.cap:g.mag/(v.cap||kapazitaet)
   const stand=fest(anteil)
   for(let i=0;i<n;i++)huelsen[i].visible=stand>i/n
   zubringer.position.z=(stand-.5)*(rand-2)
   zubringer.position.x=-10-test*1.5
  }
 }
}

const formen={wippe,klinke,taste,hebel,lager,puffer,feder,schiene,mantel,rollen,rad,greifer,fenster}
function bauen({a,q},neu){
 const id=a.id,[art,l,n,weg]=formen35[id]
 const p=neu(q,details35[id].options[1].label,...anker35[id])
 return formen[art](p,a,l,n,weg)
}
export const modelle35=Object.fromEntries(ids35.map(id=>[id,bauen]))
