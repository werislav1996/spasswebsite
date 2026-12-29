import {bevel,box,screw,coal,steel,group} from './arms-mesh.js'
import {details120} from './werkstatt-120.js'
import {spannung} from './spezial120.js'

// Erstes Mass ist die linke Kante der jeweiligen Schale. Die Instrumente
// bleiben ausserhalb von Sehne, Starter und Magazinführung.
const lager={
 corner:[32,10,-58,3],compound:[19,10,-34,8],tvrocket:[44,16,-85,1],
 sticky:[36,15,-83,6],throwing:[16,9,-17,5],blade:[18,10,-17,1],
 saw:[51,31,-119,10],mortar:[40,12,-79,2]
}
export const anker120=Object.fromEntries(Object.entries(lager).map(([id,[x,y,z]])=>[id,[-x-10,y,z]]))
export function kit120(f,{riegel}){
 const {a,q,t}=f,{id}=a,[x,y,z,n]=lager[id],l=Math.max(40,n*9+7)
 const c=f.c=t?0x253844:0x856848,ak=f.akzent=t?0x6cf5c8:0xffb948
 const klein=['throwing','blade'].includes(id),tiefe=id==='corner'?70:klein?57:Math.max(76,l+10)
 for(const s of [-1,1]){
  bevel(q,c,s*x,y-6,z,12,klein?24:38,tiefe,5)
  for(const d of [-1,1])screw(q,s*(x+6),y-5,z+d*(tiefe/2-5),2.4)
  for(let i=0;i<(t?5:2);i++)box(q,t?steel:coal,s*(x+6),y-14,z+(i-(t?2:.5))*8,4,6,3,.3)
 }
 riegel(f,x+7,y-15,z)
 if(!t)return
 f.detailBau=(_,neu)=>{
  const p=neu(q,details120[id].options[1].label,-x-9,y+3,z)
  bevel(p,coal,0,0,0,9,15,l,3)
  const felder=Array.from({length:n},(_,i)=>{
   const k=group(p,-5,id==='mortar'?i*7-3.5:0,id==='mortar'?0:(i-(n-1)/2)*9)
   box(k,ak,0,0,0,3,id==='mortar'?4:8,n===1?26:id==='mortar'?22:6)
   return k
  })
  return (g,v)=>{
   const w=v.waffe
   for(let i=0;i<n;i++)felder[i].visible=
    id==='corner'?i===[1,0,2][w.winkel120||0]:
    id==='mortar'?i===Number(!!w.hoch120):
    id==='saw'?g.mag>0&&i<Math.max(1,Math.floor(n*g.mag/v.cap)):
    id==='compound'?i<Math.floor(n*spannung(w,v.t)):
    i<g.mag
  }
 }
}
