import {leitungen,anschluss} from './nachtleitung.js'
import {black,charcoal,slate,steel,paper,red,light} from './world-ink.js'
const gold=0xe9ae39,grau=0x416064,gruen=0x3fd894

// Isolator, Meldeleuchte und Schaltplan sitzen auf derselben Grundplatte.
// Der Einsatz hinterlässt je nach Bedienung ein leeres oder verkohltes Fach.
export function schaltkasten(k,id,moving){
 const q=leitungen[id]
 if(!q)return
 const {box,sign,begin,end,wire}=k,{x,z,a,ort}=q
 function schicht(zeichnen){
  const g=begin(x,0,z)
  g.rotation.y=a
  zeichnen()
  end()
  return g
 }
 function teil(u,y,v,w,h,d,farbe,stil=0){
  box(x+u,y,z+v,w,h,d,farbe,stil)
 }
 const schild=(text,u,y,v,w,h,fg,bg)=>sign(text,x+u,y,z+v,w,h,0,fg,bg)
 const platte=schicht(()=>{
  teil(0,1.4,.04,1.04,1.33,.08,grau,6)
  teil(0,1.4,.086,.95,1.23,.028,slate)
  teil(0,1.36,.114,.58,.55,.032,charcoal)
  for(const u of [-.415,.415]){
   wire(x+u,1.99,z+.05,x+u,2.33,z+.05,.036,steel)
   for(const y of [.87,1.93])teil(u,y,.118,.044,.044,.029,light)
   for(const y of [1.29,1.43])teil(u,y,.118,.049,.064,.024,gold)
  }
  schild(ort+'   /   07',0,2.21,.073,.76,.18,paper,black)
  schild('ALARMRUF',0,1.89,.111,.73,.15,black,gold)
  schild(id==='tunnel'?'PUMPENTOR':id==='vault'?'ZÄHLRAUM':'SICHERUNG',0,.98,.11,.8,.127,paper,black)
  for(const u of [-.19,.19])for(const y of [1.18,1.54])teil(u,y,.143,.074,.064,.034,gold)
 })
 const heil=schicht(()=>{
  teil(0,1.36,.158,.46,.47,.052,red)
  for(const u of [-.143,.143])teil(u,1.36,.19,.036,.189,.084,black)
  teil(0,1.36,.24,.354,.071,.044,light)
  schild('ZIEHEN',0,1.51,.19,.32,.079,paper,red)
  schild('●   EIN',0,1.72,.112,.45,.126,paper,red)
 })
 const aus=schicht(()=>{
  schild('○   AUS',0,1.72,.112,.45,.126,black,gruen)
  for(const i of [-1,1])wire(x+i*.19,1.54,z+.165,x+i*.12,1.31,z+.177,.019,i>0?red:light)
 })
 const schaden=schicht(()=>{
  for(let j=0;j<5;j++)teil(-.2+j*.092,1.19+.022*(j%3),.18,.069,.079,.027,j%2?red:black)
  for(let j=0;j<4;j++)wire(x-.19+j*.11,1.5,z+.2,x-.16+j*.08,1.22,z+.19,.027,black)
 })
 const teile=[platte,heil,aus,schaden]
 moving.push(s=>{
  if(id==='port')for(const g of teile)g.position.z=anschluss(s).z
  heil.visible=!s.flags.funkGetrennt
  aus.visible=!heil.visible
  schaden.visible=!!s.flags.funkBruch
 })
}
