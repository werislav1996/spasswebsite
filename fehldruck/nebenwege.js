// Die Haustechnik und die beiden Zustellwege des Morgenrots.
import {workshop} from './layout.js'
import {sound,dist} from './space.js'
import {impact} from './environment.js'

export function recentDamage(s,e){
 if(s.op||s.practice)return null
 let next=null,limit=14
 for(const b of workshop){
  const id=b.damageId,hit=s.damage?.[id]
  if(!hit||s.t-hit.at>12||s.flags['seen_'+id]||s.flags['quiet_'+id]||Math.abs(b.y-e.y)>3)continue
  const d=dist(e,b)
  if(d>=limit)continue
  limit=d;next={x:b.x,y:b.y,z:b.z,at:hit.at,id,kind:b.kind}
 }
 return next
}
export function emergency(s,p){
 if(s.op||s.practice||p.x<4||p.z<4||p.z>66)return false
 if(p.x>100)return !!(s.flags?.staffDark||s.flags?.staffLamp&&p.x>104&&p.z>55&&p.z<60)
 return !!(p.x<64&&p.z<32?s.damage?.stromNord:p.x>34&&p.z>32?s.damage?.stromSued:false)
}

export const bells=[
 {key:'catBell',when:'bellAt',door:'bogenWest',x:4.36,y:1.16,z:62.47},
 {key:'catVan',when:'catVanAt',door:'bogenOben',x:32.66,y:6.18,z:3.66}
]
export const finds=[
 {key:'kurier',x:1.39,y:1.093,z:51.54,title:'Kurier',text:'Tour 17 · 31 Dienstjahre. Unter dem letzten Lohnzettel stecken sieben ungeöffnete Rentenbriefe.'},
 {key:'prisma',x:7.79,y:1.093,z:1.29,title:'Prisma',text:'Retusche · Der Sicherheitschef wurde im ersten Abzug entfernt. Lara hat das zweite Negativ versteckt.'}
]
const door=id=>workshop.find(b=>b.damageId===id)
const panel=b=>({x:b.x,y:b.y,z:b.z})
export function ways(s){
 const prompts=[]
 if(s.op||s.practice)return prompts
 for(const b of workshop)if(b.kind==='serviceDoor'&&!s.damage[b.damageId]&&dist(s.p,b)<2.7&&
   !bells.some(q=>q.door===b.damageId&&s.flags[q.key]))
  prompts.push([b.damageId,panel(b),'Holztür eintreten · laut',2.38])
 for(const b of bells)if(!s.flags[b.key]&&
    (b.key!=='catBell'||s.p.x>4)&&(b.key!=='catVan'||s.p.z<4)&&!s.damage[b.door]&&s.t>3.82&&s.stage<=2&&
    !bells.some(q=>s.t-s[q.when]<4)&&dist(s.p,b)<2.55)
  prompts.push([b.key,b,'General Ted · Riegel leise öffnen',2.13])
 for(const b of finds)if(dist(s.p,b)<2.33)
  prompts.push([b.key,b,s.flags[b.key]?'Notiz nochmals lesen':'Versteck prüfen · '+b.title,2.11])
 return prompts
}
export function useWay(s,target,emit){
 if(!target||s.practice||s.op)return false
 const id=target.key
 const b=door(id)
 if(b?.kind==='serviceDoor'&&!s.damage[id]){
  const n=b.w>b.d?'z':'x',sign=Math.sign(s.p[n]-b[n])||1
  impact(s,{body:b,at:{x:b.x,y:b.y,z:b.z,[n]:b[n]+sign*(n==='x'?b.w:b.d)*.5}},{id:'kick'},emit)
  emit({type:'hint',text:'Tür aufgebrochen · Wachen hören den Schlag'})
  return true
 }
 const bell=bells.find(q=>q.key===id)
 if(bell&&!s.flags[id]){
  s.flags[id]=true;s[bell.when]=s.t
  sound(emit,'tedCall',bell)
  emit({type:'hint',text:'Ted schlüpft hinter den Riegel …'})
  return true
 }
 const note=finds.find(q=>q.key===id)
 if(!note)return false
 const first=!s.flags[id]
 s.flags[id]=true
 sound(emit,first?'secretOpen':'paper',note)
 emit({type:'hint',text:note.text,duration:6})
 if(first){
  emit({type:'discovery',id})
  emit({type:'say',key:id+'Note'})
 }
 return true
}
export function updateWays(s,emit){
 if(s.op||s.practice)return
 for(const q of bells){
  const age=s.t-s[q.when]
  if(!s.flags[q.key]||!(age>=1.39)||s.damage[q.door])continue
  s.flags['quiet_'+q.door]=true
  s.marks=s.marks.filter(m=>m.id!==q.door)
  s.damage[q.door]={level:1,from:1,at:s.t}
  sound(emit,'latch',q)
  emit({type:'hint',text:'Riegel offen · Danke, General.'})
 }
}
