// Beide Trommeln behalten ihre Kammerfolge auch beim Holstern. Die rechte
// Seite benutzt weiterhin das Speicherformat der ursprünglichen Einzelwaffe.
import {trommelPlan,streifenPlan} from './arsenal63-mechanik.js'

export const trommelFelder={
 R:{mag:'mag',rad:'chambers',ladung:'chamberLoads',stellung:'chamber',huelsen:'spent'},
 L:{mag:'left',rad:'leftChambers',ladung:'leftChamberLoads',stellung:'leftChamber',huelsen:'leftSpent'}
}
export function linkeTrommel(g,n,k){
 g.left=n
 g.leftChamber=0
 g.leftChambers=g.chambers.map((_,j)=>j<n?'live':'empty')
 g.leftChamberLoads=g.leftChambers.map(v=>v==='live'?k:null)
}
export function weiterschalten(g,h,schritt){
 const {rad,stellung}=trommelFelder[h],n=g[rad].length
 const start=(g[stellung]+schritt)%n
 for(let j=0;j<n;j++){
  const i=(start+j)%n
  if(g[rad][i]==='live'){g[stellung]=i;return}
 }
 g[stellung]=start
}
export const seitenfolge=g=>g.left===0&&g.mag!==0?['L','R']:['R','L']
export const festeSalve=id=>id==='b93'||id==='vector'
export const sammeltHuelsen=id=>['revolver','saa','rsh12','judge','sw500','rhino','lemat','cop357','double'].includes(id)

// SW500. Die leere Seite hat Vorrang. Wechselpatronen werden erst an
// der jeweiligen Einsetzmarke abgebucht, auch bei abgebrochenem Nachladen.
export function trommelPaar(g,t,rest){
 const r={id:g.id,start:t,initial:g.mag,initialLeft:g.left,initialReserve:g.reserve,
  initialSpent:g.spent,initialLeftSpent:g.leftSpent,empty:!g.mag||!g.left,at:0,closing:false,
  chambers:[...g.chambers],chamber:g.chamber,leftChambers:[...g.leftChambers],leftChamber:g.leftChamber,
  hands:[],marks:[],dauern:[],duration:0}
 for(const h of seitenfolge(g)){
  const {rad,stellung,ladung,mag}=trommelFelder[h],n=g[rad].length,order=[]
  if(rest&&g[mag]===n&&g[ladung][g[stellung]]!==g.selected)order.push(g[stellung])
  for(let i=0;i<n&&order.length<rest;i++){
   const j=(g[stellung]+i)%n
   if(g[rad][j]!=='live')order.push(j)
  }
  if(!order.length)continue
  const {duration,marks}=trommelPlan(g,t,order)
  r[h==='L'?'leftOrder':'order']=order
  for(const [zeit,art,,j] of marks)if(art!=='ready'){
   r.marks.push([zeit+r.duration,art,h,...(j==null?[]:[j])])
  }
  r.hands.push(h);r.dauern.push(duration);r.duration+=duration
  rest-=order.length
 }
 if(!r.hands.length)return null
 r.marks.push([r.duration,'ready'])
 return r
}

// C96 und Baikal haben kein Wechselmagazin. Der Schütze bedient eine
// Seite nach der anderen, ohne die noch geladenen Patronen zu verlieren.
export function festeLadung(g,spec,dauer,rest,wechsel,marks,plaetze){
 const streifen=g.id==='c96',hands=[],mengen=[]
 for(const h of seitenfolge(g)){
  // Die Baikal tauscht die ganze Ladung einer Hand. Die C96 ersetzt
  // bei vollem Kasten nur die vorderste Patrone.
  const tausch=wechsel(g,h==='L')?(streifen?1:spec.cap):0
  const n=Math.min(rest,Math.max(tausch,spec.cap-(h==='L'?g.left:g.mag)))
  if(n){hands.push(h);mengen.push(n);rest-=n}
 }
 if(streifen&&mengen.some(n=>n>plaetze))dauer*=1.52
 const zeit=dauer*(hands.length===2?.82:1)
 hands.forEach((h,i)=>{
  const teil=[]
  if(streifen)streifenPlan(g.id,mengen[i],zeit,teil,plaetze)
  else for(const [p,k] of [[.09,'grip'],[.2,'open'],[.32,'eject'],[.58,'insert'],[.68,'lock'],[.84,'latch']])teil.push([p*zeit,k])
  for(const [t,k] of teil)marks.push([t+i*zeit,k,h])
 })
 return {hands,duration:zeit*hands.length}
}
