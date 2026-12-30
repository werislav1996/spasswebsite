import {black,charcoal,slate,steel,petrol,red,light} from './world-ink.js'
import {clamp,vec} from './space.js'
import {ausserBetrieb} from './werkhof-module83.js'
import {dachstand} from './werkhof-dachfeuer.js'

const R=Math.PI/2,gold=0xe8ad51,oliv=0x757954,sand=0xc4a87a,grau=0x607376
const daten={
 tacker:[1.18,sand,.065],aktenwolf:[1.68,oliv,.092],durchschlag:[2.12,sand,.126],
 kleister:[.86,oliv,.15],rotation:[1.38,grau,.056],kurzschluss:[1.16,oliv,.43],feierabend:[2.02,oliv,.11]
}
function optik(t,x,y,z,breite){
 const d=breite
 t.box(x,y,z,d,d*.93,d*1.36,charcoal,6)
 t.box(x,y+d*.46,z,d*1.09,.034,d*1.54,grau,6)
 for(const j of [-1,1]){
  t.cyl(x+j*d*.21,y,z-d*.71,d*.41,.091,d*.41,black,6,R)
  t.cyl(x+j*d*.21,y,z-d*.76,d*.32,.018,d*.32,j<0?petrol:0x588eb1,12,R)
 }
}
function kiste(t,x,y,z,d,ton){
 t.box(x,y,z,d*.75,d,d*1.3,ton,6)
 t.box(x,y+d*.46,z,d*.83,d*.1,d*1.37,slate,6)
 for(const j of [-1,1])t.box(x,y,z+j*d*.4,d*.8,d*1.02,.034,charcoal,6)
 t.box(x,y,z-d*.66,d*.4,d*.13,.012,gold,7)
}
export function dachbild(k,t,art,farbe,gruppe){
 const {box,cyl}=t,[l,ton,d]=daten[art]
 const paar=art==='feierabend',tow=art==='kurzschluss',rotor=art==='rotation'
 const busch=art==='durchschlag',mk=art==='kleister',m2=art==='aktenwolf'
 const fuss=gruppe(()=>{
  cyl(0,.075,0,1.36,.15,1.36,charcoal,6)
  cyl(0,.18,0,1.05,.12,1.05,ton,6)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   cyl(.588*Math.sin(a),.17,.588*Math.cos(a),.078,.06,.078,steel,6)
  }
  cyl(0,.59,0,.52,.78,.52,slate,6)
  for(const j of [-1,1]){
   box(j*.29,.58,0,.095,.83,.28,ton,6,0,0,j*.21)
   box(0,.58,j*.29,.28,.83,.095,ton,6,-j*.21)
  }
  for(const y of [.25,.89,1])cyl(0,y,0,.82,.083,.82,charcoal,6)
  cyl(0,1.08,0,1.04,.15,1.04,ton,6)
  for(const j of [-1,1]){
   const x=j*(paar?.45:.34)
   box(x,1.29,.04,.115,.51,.42,ton,6,-.14)
   cyl(x,1.56,0,.28,.15,.28,slate,6,0,0,R)
   cyl(x+j*.085,1.56,0,.16,.045,.16,black,6,0,0,R)
   if(paar)kiste(t,j*.69,1.38,.11,.49,oliv)
  }
  if(!paar&&!tow)kiste(t,-.51,1.34,.09,rotor?.55:.4,ton)
  if(busch||paar){
   for(const j of [-1,1])box(j*.49,1.42,.32,.39,.69,.12,ton,6,-.22,j*.25)
  }
 })
 const kopf=gruppe(()=>{
  if(tow){
   cyl(0,.06,-.04,d,2.12,d,oliv,6,R)
   for(const z of [-1.04,-.75,-.27,.28,.78,1])cyl(0,.06,z,.49,.081,.49,z===-.75?gold:charcoal,6,R)
   cyl(0,.06,-1.12,.41,.084,.41,black,6,R)
   cyl(0,.06,-1.17,.31,.024,.31,slate,6,R)
   cyl(0,.06,1.06,.32,.054,.32,black,6,R)
   box(.28,.08,-.26,.23,.15,.33,steel,6)
   optik(t,.47,.13,-.32,.38)
   return
  }
  if(busch){
   box(0,0,.08,.65,.51,1.14,ton,6)
   box(0,.17,-.43,.64,.23,.36,ton,6,.36)
   box(0,.23,.21,.43,.14,.5,slate,6)
   optik(t,.3,.34,.01,.27)
  }else if(mk){
   box(0,.03,.04,.43,.35,.92,slate,6)
   box(0,.23,.03,.45,.07,.75,black,6)
   for(const j of [-1,1])cyl(j*.173,.04,.58,.052,.34,.052,black,6)
   optik(t,.25,.24,-.09,.23)
  }else if(rotor){
   cyl(0,0,.08,.43,.81,.43,slate,6,R)
   cyl(0,0,.54,.29,.15,.29,black,6,R)
   cyl(.215,.06,.24,.17,.58,.17,steel,6,R)
   optik(t,0,.33,0,.24)
  }else if(paar){
   box(0,-.11,.08,.82,.18,.82,slate,6)
   box(0,.16,.26,.07,.46,.053,steel,6)
   optik(t,0,.4,.24,.19)
  }else{
   box(0,0,.05,.245,.245,m2?1.08:.87,charcoal,6)
   box(0,.13,.09,.273,.049,.58,steel,6)
   if(m2)for(const j of [-1,1])box(j*.13,0,.63,.052,.29,.07,black,6)
   else{
    box(0,.01,.62,.14,.18,.39,slate,6,.12)
    box(0,0,.82,.17,.27,.05,charcoal,6)
   }
   optik(t,.245,.245,-.045,m2?.26:.32)
  }
  if(!paar&&!busch)for(let j=0;j<7;j++){
   const x=-.16-j*.056,y=.06-.17*(j/6)**2
   cyl(x,y,.09,mk?.065:.043,mk?.146:.2,mk?.065:.043,j%2?gold:0xb79051,6,R)
  }
  if(rotor)return
  for(const x of paar?[-.222,.222]:[0]){
   if(paar)box(x,.023,.13,.26,.27,1.18,ton,6)
   cyl(x,0,-(l+.25)/2,d,l-.25,d,black,6,R)
   cyl(x,0,-.51,d*1.51,.43,d*1.51,slate,6,R)
   for(let i=0;i<(m2?9:4);i++)cyl(x,0,-.36-i*.052,d*1.61,.018,d*1.61,charcoal,6,R)
   for(const z of [-l+.16,-l+.035])cyl(x,0,z,d*1.46,.068,d*1.46,steel,6,R)
   if(busch||paar){
    cyl(x,0,-l+.09,d*1.39,.217,d*1.39,slate,6,R)
    for(let j=0;j<3;j++)box(x,0,-l+.036+j*.06,d*1.43,d*.67,.032,black,6)
   }
   cyl(x,0,-l-.02,d*.78,.035,d*.78,black,6,R)
   if(art==='tacker')box(x,.06,-.89,.04,.14,.06,steel,6)
  }
 })
 const laeufe=rotor&&gruppe(()=>{
  for(let j=0;j<6;j++){
   const a=j*Math.PI/3
   cyl(.118*Math.sin(a),.118*Math.cos(a),-.84,d,1.1,d,black,6,R)
  }
  for(const z of [-.37,-.77,-1.21,-1.27])cyl(0,0,z,.339,.052,.339,steel,6,R)
 })
 const licht=!farbe&&gruppe(()=>{
  k.ell(0,0,-l-.16,d+.12,d+.12,.43,gold,12)
  k.ell(0,0,-l-.07,.12,.12,.32,light,12)
 })
 const status=!farbe&&gruppe(()=>k.box(0,.79,.28,.15,.14,.07,red,12))
 return (s,b)=>{
  const h=s.hof,{x,y,z,yaw,pitch}=b,a=dachstand(h,b),hand=h.mg83===b
  const aktiv=!!farbe||b.rest&&!ausserBetrieb(h,b)
  const zeit=h.zeit-a.schuss,rueck=clamp(1-zeit*9)
  fuss.visible=!hand;fuss.position.set(x,y,z);fuss.rotation.y=-yaw
  kopf.visible=!hand;kopf.rotation.set(aktiv?pitch:-.38,-yaw,0,'YXZ')
  kopf.position.set(x,y+1.56,z).addScaledVector(vec(yaw,pitch),-(busch?.19:.095)*rueck)
  if(laeufe){
   laeufe.visible=!hand;laeufe.position.copy(kopf.position);laeufe.rotation.copy(kopf.rotation)
   if(aktiv&&zeit<.45)laeufe.rotation.z=h.zeit*39
  }
  if(status){
   status.visible=!aktiv&&!hand&&Math.sin(h.zeit*8)>0
   status.position.copy(fuss.position);status.rotation.y=-yaw
   licht.visible=!hand&&zeit<.058
   licht.position.copy(kopf.position);licht.rotation.copy(kopf.rotation)
   if(paar)licht.position.addScaledVector(vec(yaw+R),b.rest%2?.222:-.222)
  }
 }
}

export function lenkbild(k,pool,liste=[]){
 let neu=false
 for(let i=0;i<liste.length;i++){
  if(!pool[i]){
   pool.push(k.begin())
   k.cyl(0,0,0,.136,.72,.136,oliv,6,R)
   k.ell(0,0,-.36,.136,.136,.22,black,6)
   k.ell(0,0,.53,.154,.154,.46,gold,12)
   for(const a of [0,R])k.box(0,0,.19,.42,.027,.2,steel,6,0,0,a)
   k.end();neu=true
  }
  const {v,pos}=liste[i],g=pool[i]
  g.visible=true;g.position.copy(pos)
  g.rotation.set(Math.asin(clamp(v.y,-1,1)),-Math.atan2(v.x,-v.z),0,'YXZ')
 }
 for(let i=liste.length;i<pool.length;i++)pool[i].visible=false
 return neu
}
