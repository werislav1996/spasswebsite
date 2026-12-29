import {black,charcoal,slate,steel,petrol,red,light} from './world-ink.js'
import {clamp,vec} from './space.js'
import {ausserBetrieb} from './werkhof-module83.js'
import {dachstand} from './werkhof-dachfeuer.js'

const R=Math.PI/2,gold=0xffbd4a,eis=0xa2efff,leim=0xabe85f
const farben={tacker:gold,aktenwolf:0xff7149,durchschlag:eis,kleister:leim,rotation:0xff9537,kurzschluss:0x5edcff,feierabend:red}
const laengen={tacker:1.16,aktenwolf:.91,durchschlag:1.72,kleister:.87,rotation:1.34,kurzschluss:1.08,feierabend:1.44}

export function dachbild(k,t,art,farbe,gruppe){
 const {box,cyl,ell}=t,ton=farben[art],l=laengen[art]
 const paar=art==='feierabend',spule=art==='kurzschluss',rotor=art==='rotation'
 const fuss=gruppe(()=>{
  cyl(0,.07,0,1.28,.14,1.28,charcoal,6)
  cyl(0,.18,0,.92,.12,.92,steel,6)
  cyl(0,.67,0,.39,.98,.39,slate,6)
  for(const y of [.32,.97,1.14])cyl(0,y,0,.49,.08,.49,y===.97?ton:black,6)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   cyl(.54*Math.sin(a),.155,.54*Math.cos(a),.077,.058,.077,steel,6)
   box(.43*Math.sin(a),.247,.43*Math.cos(a),.16,.028,.09,ton,7,0,a)
  }
  cyl(0,1.16,0,.87,.13,.87,charcoal,6)
  for(const j of [-1,1]){
   box(j*.39,1.35,0,.105,.46,.33,steel,6)
   cyl(j*.44,1.56,0,.223,.061,.223,black,6,0,0,R)
  }
 })
 const kopf=gruppe(()=>{
  box(0,0,.04,.55,.32,.79,slate,6)
  box(0,-.12,0,.63,.17,.62,charcoal,6)
  box(0,.165,.04,.41,.055,.56,steel,6)
  for(const j of [-1,1]){
   box(j*.283,.02,.053,.038,.095,.42,ton,7)
   for(let i=-2;i<=2;i++)box(.075*i,.198,.19,.035,.02,.22,black,6)
  }
  if(spule){
   for(let i=0;i<6;i++)cyl(0,0,-.37-i*.108,.35-i*.022,.053,.35-i*.022,i%2?ton:steel,12,R)
   ell(0,0,-.99,.18,.18,.18,eis,12)
  }else if(art==='kleister'){
   for(const j of [-1,1]){
    cyl(.34*j,0,.11,.23,.63,.23,leim,7,R)
    for(const z of [-.18,.09,.4])cyl(.34*j,0,z,.254,.052,.254,steel,6,R)
   }
  }else if(art==='tacker'||rotor){
   box(-.335,-.048,.23,.24,.38,.42,steel,6)
   for(let i=0;i<6;i++)cyl(-.265-i*.035,.158,.22,.03,.16,.03,gold,6,R)
  }else if(art==='durchschlag'){
   cyl(.27,.14,0,.142,.55,.142,black,6,R)
   cyl(.27,.14,-.28,.115,.025,.115,eis,12,R)
  }
  if(rotor||spule)return
  const rohre=paar?[-.163,.163]:art==='aktenwolf'?[-.123,0,.123]:[0]
  const d=paar?.172:art==='kleister'?.283:art==='tacker'?.075:.104
  for(const x of rohre){
   cyl(x,0,-(l+.26)/2,d,l-.26,d,black,6,R)
   for(const z of [-.4,-l+.13])cyl(x,0,z,d*1.21,.108,d*1.21,steel,6,R)
   cyl(x,0,-l+.06,d*1.27,.049,d*1.27,ton,7,R)
   cyl(x,0,-l,d*.7,.02,d*.7,black,6,R)
  }
 })
 const laeufe=rotor&&gruppe(()=>{
  for(let j=0;j<6;j++){
   const a=j*Math.PI/3
   cyl(.11*Math.sin(a),.11*Math.cos(a),-.81,.065,1.06,.065,black,6,R)
  }
  for(const z of [-.37,-.72,-1.18])cyl(0,0,z,.322,.09,.322,z===-.72?ton:steel,6,R)
 })
 const licht=!farbe&&gruppe(()=>k.ell(0,0,-l-.115,.154,.154,.33,spule?eis:art==='kleister'?leim:gold,12))
 const status=!farbe&&gruppe(()=>k.box(0,.79,.21,.15,.14,.07,red,12))
 return (s,b)=>{
  const h=s.hof,{x,y,z,yaw,pitch}=b,a=dachstand(h,b),hand=h.mg83===b
  const aktiv=!!farbe||b.rest&&!ausserBetrieb(h,b)
  const zeit=h.zeit-a.schuss,rueck=clamp(1-zeit*9)
  fuss.visible=!hand;fuss.position.set(x,y,z);fuss.rotation.y=-yaw
  kopf.visible=true;kopf.rotation.set(aktiv?pitch:-.38,-yaw,0,'YXZ')
  kopf.position.set(x,y+1.56,z).addScaledVector(vec(yaw,pitch),-.11*rueck)
  // Das Richtvisier sitzt oberhalb des Verschlusses. Beim Senken bleibt
  // der Bildmittelpunkt frei, auch senkrecht über dem Gitter.
  if(hand)kopf.position.addScaledVector(vec(yaw,pitch-R),.38)
  if(laeufe){
   laeufe.visible=true;laeufe.position.copy(kopf.position);laeufe.rotation.copy(kopf.rotation)
   if(aktiv&&(zeit<.45||a.anlauf||hand))laeufe.rotation.z=h.zeit*39
  }
  if(status){
   status.visible=!aktiv&&Math.sin(h.zeit*8)>0
   status.position.copy(fuss.position);status.rotation.y=-yaw
   licht.visible=zeit<.066
   licht.position.copy(kopf.position);licht.rotation.copy(kopf.rotation)
   if(paar)licht.position.addScaledVector(vec(yaw+R),b.rest%2?.163:-.163)
  }
 }
}

export function kleisterbild(k,pool,liste=[]){
 let neu=false
 for(let i=0;i<liste.length;i++){
  if(!pool[i]){
   pool.push(k.begin())
   k.cyl(0,0,0,12,.014,12,leim,9)
   for(let j=0;j<24;j++){
    const a=j*Math.PI/12
    k.box(Math.sin(a)*5.94,.013,Math.cos(a)*5.94,.76,.015,.095,leim,12,0,a)
   }
   k.end();neu=true
  }
  pool[i].visible=true;pool[i].position.copy(liste[i].p)
  pool[i].scale.set(liste[i].r/6,1,liste[i].r/6)
 }
 for(let i=liste.length;i<pool.length;i++)pool[i].visible=false
 return neu
}
