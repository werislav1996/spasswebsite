// Laufkatze am Südkai. Die Hülle in der Kollisionsprüfung ist immer dieselbe
// wie die sichtbare Fracht. Beim Laden steht sie am gewählten Anschlag.
import {dist,clear,eyes,sound,clamp} from './space.js'
const schalter={x:80,y:1.4,z:73.25}
const strecke=2.55
export function kranStellen(h){
 const ziel=h.kranOst83?87.65:82.35
 const u=h.hub83==null?1:clamp((h.zeit-h.hub83)/strecke)
 const hoch=Math.sin(Math.PI*u)*3.42
 const v=clamp((u-.18)/.64),x=ziel+(h.kranOst83?-5.3:5.3)*(1-v*v*(3-2*v))
 if(u===1)delete h.hub83
 const b=h.last83??={kind:'hof',mat:'metal',z:74,w:2.44,d:5.7,h:2.54,back:71.15,front:76.85}
 Object.assign(b,{x,y:hoch+1.27,left:x-1.22,right:x+1.22,low:hoch,high:hoch+2.54})
}
export function kranFokus(s){
 const h=s.hof
 if(!h.last83||h.hub83!=null||Math.abs(s.p.y)>.35||dist(s.p,schalter)>2.4||!clear(s,eyes(s.p),schalter,.2))return
 return {key:'kran83',text:'Container nach '+(h.kranOst83?'Westen':'Osten'),pos:schalter,count:1,index:1}
}
export function kranBewegen(s,i,emit){
 const h=s.hof
 if(!i.use||i.inputLocked||!kranFokus(s))return false
 h.kranOst83=!h.kranOst83;h.hub83=h.zeit
 sound(emit,'hofGenerator',schalter)
 return true
}
export function kranSchritt(s,emit){
 const h=s.hof
 if(h.hub83==null)return
 const frei=p=>Math.abs(p.z-74)>3.6||p.x<80.5||p.x>89.5
 if(!frei(s.p)||s.enemies.some(e=>e.hp>0&&!e.escaped&&!frei(e))){
  // Nur den mechanischen Ablauf anhalten. Der Spieler kommt unter
  // einer hochgezogenen Last weiterhin ohne Seitenschub ins Freie.
  h.hub83+=h.zeit-(h.kranTakt83??h.zeit)
  h.meldung='Kran · Schwenkbereich freihalten';h.warnBis=h.zeit+.4
 }else{
  kranStellen(h)
  if(h.hub83==null){sound(emit,'hofAufbau',h.last83);delete h.kranTakt83;return}
 }
 h.kranTakt83=h.zeit
}
export function kranBild(h,box){
 const b=h.last83
 if(!b)return
 const {x,z,y,high}=b
 box(x,y,z,2.4,2.53,5.64,0x9d381d)
 for(const a of [-1,1]){
  for(let j=-4;j<=4;j++)box(x+a*1.2,y,z+j*.6,.06,2.4,.11,0xcd512e)
  for(const d of [-1,1]){
   box(x+a*1.18,y,z+d*2.82,.1,2.55,.1,0x54292a)
   box(x+a*1.12,high+(9.2-high)*.5,z+d*2.54,.066,9.2-high,.066,0x232b31)
   box(x+a*.8,y,z+d*2.83,.13,2.4,.046,0xced0bc)
  }
  box(x,y+a*1.13,z,2.47,.17,5.7,0x622515)
 }
 box(x,9.07,74,2.61,.29,5.53,0xfeba42)
 box(80,1.4,73.26,.66,.84,.18,0x172a31)
 box(80,1.55,73.15,.46,.23,.07,h.hub83!=null?0xffad2b:0x79f7bf)
 box(80,1.22,73.13,.23,.23,.09,0xf2593b)
}
