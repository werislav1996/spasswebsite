import {K,coal,iron,steel,wood,orange,box,barrel,bevel,rod,ring,screw,bake} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {huelse,rippen,bruecke,schiene,rumpf,keil} from './arms-rahmen.js'
import {griff61,heck61} from './werkstatt-61.js'
const seiten=[-1,1],blau=0x384655,sand=0xb49b71

function heck(p,a){
 const gross=a.id==='m82',z=heck61[a.id],w=gross?78:57,c=gross?sand:wood
 const y=gross?41:26,v=gross?-556:-397,tiefe=gross?125:78
 // Hinter dem Griff liegen Magazinhals, Führung und Hülsenauswurf.
 rumpf(p,coal,-133,213,w,y,-26,false)
 huelse(p,iron,z-tiefe*.5,z+tiefe*.5,-32,w+1,29)
 huelse(p,c,49,208,y-3,w+1,15)
 huelse(p,steel,-139,28,y+1,38,11)
 if(gross)schiene(p,-250,38,46,36)
 for(const s of seiten){
  rod(p,c,[s*20,-16,22],[s*22,-57,63],7)
  rod(p,c,[s*22,-57,63],[s*24,-22,z-tiefe*.39],7)
  screw(p,s*w*.5,-31,z-tiefe*.3,4)
  screw(p,s*w*.5,-31,z+tiefe*.3,4)
 }
 if(gross){
  // Die bewegliche Rücklaufgruppe beginnt am vorderen Lagerring.
  barrel(p,iron,6,-345,21,443)
  for(const d of [-153,-332,-528]){
   huelse(p,coal,d-18,d+18,6,75,70)
   barrel(p,steel,6,d,29,42)
  }
  bruecke(p,sand,v+19,-144,-22,32,73,5)
  huelse(p,iron,v,-113,-26,55,13)
  huelse(p,iron,v,-110,30,52,12)
  huelse(p,iron,-587,-548,6,49,49)
 }else{
  keil(p,c,v,-123,49,-4,-12,35,47)
  huelse(p,iron,v-9,v+11,1,60,52)
  for(const s of seiten){
   rod(p,iron,[s*21,-16,v],[s*21,-33,-127],6)
   for(let j=0;j<5;j++)box(p,0x643c2b,s*25,-3,-150-j*15,4,24,7,-.42)
  }
 }
}
function karabiner(p,a){
 const {id,height:y}=a,[h,z]=griff61[id]
 const nagler=id==='nail',niet=id==='rivet',gross=nagler||niet
 const mp7=id==='mp7',w=gross?70:53,c=nagler?0xfacb32:niet?orange:mp7?iron:blau
 const v=z-25,ende=niet?-411:nagler?-251:mp7?-220:-190
 rumpf(p,coal,gross?-166:-85,gross?46:53,w,gross?36:31,gross?-32:-24,true)
 huelse(p,iron,v,z+25,h+15,w-4,28)
 huelse(p,c,v,v+21,y-3,w+3,gross?66:54)
 // Der Vordergriff sitzt in der Wiege. Ein montierter Wechselgriff
 // löst ihn ab und behält seine eigene Einbau- und Greifbewegung.
 const griff=a.karabinergriff=teil(p,'Rahmengriff',0,h,z)
 griff.userData.wechsel61=true
 bevel(griff,iron,0,0,0,41,17,45,5)
 bevel(griff,coal,0,-28,0,34,gross?69:55,34,7)
 for(let j=0;j<4;j++)box(griff,iron,0,-13-j*11,0,37,5,36)
 if(niet){
  barrel(p,iron,y,-340,14,230)
  barrel(p,K,y,-457,10,8)
  for(const i of seiten){
   rod(p,steel,[i*24,y+6,-146],[i*24,y+6,ende],8)
   rod(p,iron,[i*24,y-17,-159],[i*24,y-17,ende],7)
   bevel(p,orange,i*25,y,-424,22,36,61,6)
   for(let j=0;j<3;j++)barrel(p,coal,y+6,-355-j*18,12,7,i*24)
  }
  huelse(p,iron,-395,-366,y,66,47)
 }else{
  barrel(p,iron,y,(ende-61)/2,nagler?21:12,-ende-61)
  if(nagler){
   barrel(p,c,y,-167,30,76)
   huelse(p,coal,-211,-121,-27,44,19)
  }else{
   schiene(p,v+12,21,34,31)
   huelse(p,iron,ende,ende+24,y,48,39)
  }
 }
 for(const s of seiten){
  const x=s*(w*.5-5)
  rod(p,c,[x,18,-48],[x,y+16,v+7],6)
  rod(p,iron,[x,-19,-66],[x,h+13,z],7)
  rod(p,c,[x,h+13,z],[x,y-9,v+6],7)
  if(mp7)rod(p,c,[x,h+5,z+12],[x,-19,-92],5)
  screw(p,s*w*.5,y,v+9,4)
 }
}
function baikal(p,a){
 rumpf(p,iron,-77,47,61,24,-29,true)
 for(const s of seiten){
  rod(p,steel,[s*28,-22,-43],[s*29,-24,-147],9)
  screw(p,s*35,-24,-147,8)
  bevel(p,wood,s*30,-9,-20,9,24,77,5)
 }
 // Die beiden Holme hängen unter den Rohren. So folgen sie der
 // Lauflänge und beim Laden der Kippachse, nicht der festen Basküle.
 const q=p.gelenkTeil=teil(a.lauf,'Kippgabel')
 for(const z of [-64,-272])huelse(q,iron,z-12,z+12,2,74,31)
 for(const s of seiten){
  const x=31*s
  rod(q,wood,[x,-9,-53],[x,-18,-248],8)
  rod(q,iron,[x,-18,-248],[x,8,-279],7)
  rod(q,steel,[x,-14,-149],[x,11,-93],4)
  for(const z of [-64,-272])screw(q,s*37,-2,z,4)
 }
 bake(q)
}
function striker(p){
 // Trommel, Schlüsselsitz und Ladeklappe sitzen an den Seriengelenken.
 for(const z of [-232,-349]){
  barrel(p,iron,34,z,29,18)
  ring(p,steel,0,34,z,29,3)
 }
 huelse(p,coal,-293,-247,-11,49,25)
 for(const s of seiten){
  for(const y of [18,50])rod(p,blau,[s*22,y,-230],[s*22,y,-351],5)
  rod(p,iron,[s*21,-10,-274],[s*22,32,-344],7)
  rod(p,steel,[s*21,-10,-274],[s*22,23,-232],6)
  screw(p,s*28,-9,-272,5)
 }
}
function xm25(p){
 rumpf(p,coal,-125,188,82,42,-34,false)
 huelse(p,sand,72,185,-24,91,45)
 huelse(p,iron,-146,109,42,72,13)
 for(const z of [-282,-152]){
  barrel(p,iron,14,z,44,30)
  ring(p,steel,0,14,z,44,3)
 }
 huelse(p,iron,-302,-99,-52,58,17)
 for(const s of seiten){
  const x=31*s
  rod(p,sand,[x,-51,-284],[x,28,-218],9)
  rod(p,sand,[x,28,-218],[x,-51,-150],9)
  rod(p,iron,[x,29,-283],[x,29,-96],8)
  rod(p,steel,[x,28,-217],[x,-12,-285],5)
  screw(p,x+s*8,29,-218,5)
 }
 rippen(p,-89,52,82,-9,19,6,blau)
}
function metalstorm(p){
 rumpf(p,blau,-208,45,91,49,-34,false)
 huelse(p,coal,-203,-86,-31,92,31)
 huelse(p,iron,-178,20,53,52,19)
 schiene(p,-184,18,62,36)
 huelse(p,iron,-359,-335,15,97,90)
 for(const s of seiten){
  const x=s*39
  for(const y of [-24,44])rod(p,iron,[x,y,-345],[x,y,-172],8)
  rod(p,steel,[x,44,-223],[x,-24,-309],6)
  for(const z of [-226,-308])screw(p,x+s*6,z===-226?44:-24,z,5)
 }
}
export function bau61(p,a,key){
 if(key==='heck61')return heck(p,a)
 if(key==='karabinerrahmen')return karabiner(p,a)
 ;({double:baikal,striker,xm25,metalstorm})[a.id](p,a)
}
