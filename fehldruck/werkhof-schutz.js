import {gueltigeBasis,stufen83} from './werkhof-basis82.js'
import {türbreite} from './werkhof-plan.js'
// Positionen in Weltkoordinaten, (dx,dz) zeigt aus dem HQ.
export const posten={
 Nord:{x:0,z:1,b:türbreite.Nord/2,dx:0,dz:-1},
 West:{x:-8,z:7,b:türbreite.West/2,dx:-1,dz:0},
 Ost:{x:8,z:7,b:türbreite.Ost/2,dx:1,dz:0}
}
export const ladungen={Nord:{x:-4,z:-28},Süd:{x:-45,z:33}}
export function versorgungStart(s){
 const h=s.hof
 h.maxHp=1000
 h.versorgung={bauten:[],modellstufen:{},weste:false,helm:0,panzer:false,funk:false,kühler:false,posten:{},ladungen:{Nord:false,Süd:false}}
 for(const [key,{dx,dz}] of Object.entries(posten))
  h.versorgung.posten[key]={halt:0,geschütz:false,schuss:0,zeit:0,pitch:-.1,yaw:Math.atan2(dx,-dz),mine:false}
}
export function sabotageSchaden(h){return h.versorgung?.panzer?55:85}
export function helmschutz(s,amount,src){
 const v=s.hof?.versorgung
 if(!v?.helm||src?.kind!=='round'||amount<=0)return amount
 const schutz=Math.min(v.helm,Math.ceil(amount/3))
 v.helm-=schutz
 return amount-schutz
}
function inBereich(n,max){return Number.isInteger(n)&&n>=0&&n<=max}
export function gültigeVersorgung(v,maxHp){
 if(!v||!gueltigeBasis(v,maxHp)||!(maxHp===1150||stufen83.some(stufe=>stufe.hp===maxHp))||!inBereich(v.helm,25))return false
 if(!['weste','panzer','funk','kühler'].every(k=>typeof v[k]==='boolean'))return false
 if(!Object.keys(ladungen).every(k=>typeof v.ladungen?.[k]==='boolean'))return false
 return Object.keys(posten).every(k=>{
  const p=v.posten?.[k]
  return p&&typeof p.geschütz==='boolean'&&typeof p.mine==='boolean'&&Number.isFinite(p.halt)&&p.halt>=0&&p.halt<=120&&
   inBereich(p.schuss,p.geschütz?60:0)&&Number.isFinite(p.yaw)&&Math.abs(p.yaw)<=Math.PI&&
   Number.isFinite(p.pitch)&&Math.abs(p.pitch)<=Math.PI/2&&Number.isFinite(p.zeit)&&p.zeit>=0&&p.zeit<=1
 })
}
