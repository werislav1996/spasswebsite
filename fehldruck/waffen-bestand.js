// Das Schema der Waffen ist unabhängig von armory (Dienstplan und Fahrzeuge).
// Es wird ausschliesslich an der frisch geparsten Kopie umgestellt.
import {GUNS,makeGun,variantFor} from './weapons.js'
import {canPair,upgradeGun,validConfig,config,fitsSlot,setConfig} from './ausruestung.js'
import {ausgaben} from './beute.js'
import {editions} from './extras.js'
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
const zahl=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
const zeit=(t,max)=>Number.isFinite(t)&&t>=0&&t<=max
const bool=v=>typeof v==='boolean'
const frueher=id=>['revolver','compact'].includes(id)
function basis(g){
 return obj(g)&&typeof g.id==='string'&&Object.hasOwn(GUNS,g.id)&&zahl(g.mag,GUNS[g.id].cap)&&
  zahl(g.reserve,2048)&&zahl(g.count,1e8)&&zahl(g.spent,6)&&bool(g.alt)&&bool(g.silencer)&&
  ['L','R'].includes(g.turn)&&Number.isFinite(g.fireAt)
}
export function altbestand(s){
 if(s.waffenstand!==undefined)return s.waffenstand===2
 const w=s.w
 if(!obj(w)||!obj(s.items)||!Array.isArray(w.slots)||w.slots.length!==3||!bool(w.dual)||
    !['pistol','dual'].includes(w.slots[0]?.id)||w.dual&&s.op||!w.dual&&(w.slots[0].left||w.slots[0].id==='dual')||
    !Array.isArray(s.enemies)||s.startSide!=null||s.altbestand!=null)return false
 if(!s.op&&w.dual!==(s.items.dual===null))return false
 const portiere=(g,quelle=false,links=false)=>{
  if(!basis(g)||!zahl(g.left,12)||g.akimbo!==undefined||g.optic!==undefined||
    g.altPlatz!==undefined||g.left&&!['pistol','dual'].includes(g.id))return false
  upgradeGun(g,quelle,links)
  if(g.id==='pistol'&&variantFor(w,g)==='match'&&g.silencer)setConfig(g,{...config(g),silencer:false})
  return true
 }
 for(const [j,g] of w.slots.entries())if(g){
  if(j&&['dual','pistol'].includes(g.id)||!portiere(g,false,!j&&w.dual))return false
  if(j&&frueher(g.id))g.altPlatz=j
 }
 if(w.outgoing&&!portiere(w.outgoing.gun,false,w.dual&&w.outgoing.gun?.id==='pistol'))return false
 if(w.reload?.id==='dual'){
  w.reload.id='pistol'
  w.reload.hands=['R','L']
 }
 if(w.inspect?.id==='dual')delete w.inspect
 for(const [key,g] of Object.entries(s.items))if(g&&(!portiere(g,true)||g.id==='dual'&&key!=='dual'))return false
 for(const e of s.enemies){
  if(!obj(e)||e.drop&&!portiere(e.drop.gun)||e.rearm&&!portiere(e.rearm.gun))return false
 }
 if(s.op){
  s.startGuns??=[...editions[s.op].guns]
  for(const id of Object.keys(ausgaben[s.op]||{})){
   if(Object.hasOwn(s.items,id))return false
   s.items[id]=makeGun(id)
  }
 }
 if(w.dual)s.logeLeer=true
 delete w.dual
 s.altbestand=true;s.waffenstand=2
 return true
}
export function pruefeWaffe(g,s,platz=-1){
 if(!basis(g)||!zahl(g.left,GUNS[g.id].cap)||!bool(g.leftLoaded)||
    !zahl(g.leftSpent,g.id==='revolver'?6:0)||!g.leftLoaded&&(g.left||g.leftSpent)||
    !zeit(g.leftFireAt,s.t+4)||!zeit(g.nextAt,s.t+4)||!zeit(g.fireAt,s.t+4)||
    !zahl(g.mag+g.left+g.reserve,2100)||g.heat!=null&&!zeit(g.heat,1)||g.heatedAt!=null&&!zeit(g.heatedAt,s.t+.01))return false
 if(g.id==='dual')return platz===-1&&!s.op&&g.mag===0&&g.reserve===0&&g.leftLoaded&&
  !g.akimbo&&Object.entries(config({id:'dual'})).every(([k,v])=>g[k]===v)
 const c=config(g),v=variantFor(s.w,g)
 if(!validConfig(g,v,c)||!Object.keys(c).every(k=>g[k]===c[k])||!canPair(g.id)&&
    (g.left||g.leftLoaded||g.leftFireAt||g.leftSpent)||g.id==='revolver'&&g.leftSpent+g.left>6)return false
 if(g.altPlatz!==undefined&&(!s.altbestand||!frueher(g.id)||![1,2].includes(g.altPlatz)||platz!==-2&&g.altPlatz!==platz))return false
 return platz<0||fitsSlot(g.id,platz)||g.altPlatz===platz
}
export function pruefeMontage(s){
 const w=s.w,g=w.slots[w.slot],a=w.install,r=w.reload
 if(w.dual!==undefined||s.altbestand!==undefined&&s.altbestand!==true||s.logeLeer!==undefined&&
   (s.logeLeer!==true||s.op||s.items.dual!==null))return false
 if(r?.hands!==undefined&&(!g.akimbo||!Array.isArray(r.hands)||!r.hands.length||
    new Set(r.hands).size!==r.hands.length||!r.hands.every(h=>h==='R'||h==='L')))return false
 if(a==null)return true
 const v=variantFor(w,g)
 if(!obj(a)||a.id!==g.id||w.reload||w.outgoing||w.mode||!zeit(a.start,s.t)||
    !bool(a.loadLeft)||!bool(a.locked)||!validConfig(g,v,a.before)||!validConfig(g,v,a.after)||
    !Object.entries(a.after).every(([k,val])=>g[k]===val))return false
 const d=a.loadLeft?(g.id==='revolver'?1.18:.84):a.before.akimbo!==a.after.akimbo?.49:.425
 return a.duration===d&&s.t<=a.start+d+.01&&(!a.loadLeft||g.akimbo&&g.leftLoaded===a.locked)
}
