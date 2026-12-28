// KSG: Der Kopf einer der beiden Listen ist die zugeführte Patrone.
// Er bleibt beim Umschalten in dieser Liste und zählt dort genau einmal.
// mag und selected sind Anzeigen der gewählten Röhre für den alten Vertrag.
export function doppelrohr(){
 return {aktiv:0,zu:0,wechsel:null,pumpBis:null,wahl:['normal','normal'],rohre:[Array(7).fill('normal'),Array(7).fill('normal')]}
}
export function kopie(k){
 return {...k,wahl:[...k.wahl],rohre:k.rohre.map(r=>[...r])}
}
export function rohrStand(g){
 const k=g.ksg
 g.mag=k.rohre[k.aktiv].length
 g.selected=k.wahl[k.aktiv]
}
export function rohrLaden(g,list){
 const k=g.ksg
 k.rohre[k.aktiv]=[...list]
 if(k.zu===k.aktiv&&!list.length)k.zu=null
 if(k.zu==null&&list.length&&k.pumpBis==null)k.zu=k.aktiv
 g.mag=list.length
}
export function naechste(g){
 const k=g.ksg
 return k.rohre[k.zu??k.aktiv][0]
}
export function umstellen(g){
 const k=g.ksg
 if(k.pumpBis!=null){
  k.wechsel=k.wechsel==null?1-k.aktiv:null
  return
 }
 k.aktiv=1-k.aktiv
 if(k.zu==null&&k.rohre[k.aktiv].length)k.zu=k.aktiv
 rohrStand(g)
}
export function rohrSchuss(g,time){
 const k=g.ksg
 k.rohre[k.zu??k.aktiv].shift()
 k.zu=null;k.pumpBis=time+.62
 rohrStand(g)
}
export function pumpEnde(g,t){
 const k=g.ksg
 if(k.pumpBis==null||t+1e-7<k.pumpBis)return
 if(k.wechsel!=null)k.aktiv=k.wechsel
 k.wechsel=k.pumpBis=null
 k.zu=k.rohre[k.aktiv].length?k.aktiv:null
 rohrStand(g)
}
export function gueltigKSG(g,erlaubt){
 const k=g.ksg,paar=x=>Array.isArray(x)&&x.length===2,seite=i=>i===0||i===1
 return !!k&&seite(k.aktiv)&&paar(k.rohre)&&k.rohre.every(r=>Array.isArray(r)&&r.length<=7&&r.every(erlaubt))&&
  paar(k.wahl)&&k.wahl.every(erlaubt)&&g.selected===k.wahl[k.aktiv]&&g.mag===k.rohre[k.aktiv].length&&
  (k.pumpBis===null?k.wechsel===null&&(k.zu===null?!g.mag:seite(k.zu)&&k.rohre[k.zu].length>0):
   Number.isFinite(k.pumpBis)&&k.pumpBis>=0&&k.zu===null&&(k.wechsel===null||k.wechsel===1-k.aktiv))&&
  !g.left&&g.rounds===undefined&&g.leftRounds===undefined&&g.chamberLoads===undefined
}
// Die Streifen werden aus der vorhandenen Reserve bestückt. Jeder Platz
// bekommt eine eigene Buchungsmarke, auch wenn ein Bild mehrere überläuft.
export function streifenPlan(id,n,dauer,marks,plaetze){
 const start=id==='k31'?.32:.28,ende=.74
 marks.push([.08*dauer,'grip'],[.19*dauer,'boltBack'])
 function laden(von,bis,zahl){
  marks.push([von*dauer,'insert'])
  for(let i=1;i<=zahl;i++)marks.push([(von+(bis-von)*i/zahl)*dauer,'shell'])
 }
 // Die zweite Handbewegung füllt nur die noch freien Plätze.
 if(n>plaetze){
  laden(start,.46,plaetze)
  laden(.61,.79,n-plaetze)
 }else laden(start,ende,n)
 marks.push([.88*dauer,'boltForward'])
}
export function trommelPlan(g,t,order){
 const schnell=g.extra==='speedloader'
 const marks=[[.1,'grip'],[.25,'open'],[.43,'eject']]
 order.forEach((j,n)=>marks.push([schnell?1.19:.88+n*.48,'shell','R',j]))
 const duration=marks.at(-1)[0]+(schnell?.63:.61)
 marks.push([duration-.17,'latch'],[duration,'ready'])
 return {id:g.id,start:t,duration,marks,at:0,empty:!g.mag,initial:g.mag,initialLeft:0,closing:false,
  chambers:[...g.chambers],chamber:g.chamber,order,initialReserve:g.reserve,initialSpent:g.spent}
}
