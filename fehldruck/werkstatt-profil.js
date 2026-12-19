// Ein Rahmen pro Waffenfamilie. Die geladene Munition und die Nummern der
// Trageplätze gehören weiter dem Spielstand, die Vorgabe gilt nur für neue Spiele.
import {GUNS,VARIANTS,loads,takesLoad} from './weapons.js'
const key='nassfutter.fehldruck.werkstatt.v1'
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
const fraction=x=>x==null||Number.isFinite(x)&&x>=0&&x<=1
export function validWorkshop(w){
 if(!fraction(w.brace)||!fraction(w.dust)||!fraction(w.rain)||!fraction(w.inkStain))return false
 if(w.contact!=null){
  const a=w.contact
  if(!object(a)||w.slots?.[w.slot]?.id!=='baton'||!Number.isFinite(a.start)||a.start<0||
    ![.43,.62].includes(a.duration)||typeof a.hit!=='boolean'||typeof a.alt!=='boolean')return false
 }
 if(w.slots?.some(g=>g&&(!fraction(g.heat)||g.heatedAt!=null&&(!Number.isFinite(g.heatedAt)||g.heatedAt<0))))return false
 if(w.mods===undefined)return true
 return object(w.mods)&&Object.entries(w.mods).every(([id,q])=>Object.hasOwn(GUNS,id)&&object(q)&&
  Object.entries(q).every(([field,v])=>typeof v==='string'&&(
   field==='variant'?v===''||Object.hasOwn(VARIANTS,v)&&VARIANTS[v].id===id:
   field==='load'?takesLoad(id)&&Object.hasOwn(loads,v):
   field==='grip'&&['factory','rush','weight'].includes(v))))
}
let memory
export function profiles(){
 if(memory)return structuredClone(memory)
 try{
  const mods=JSON.parse(globalThis.localStorage.getItem(key))
  if(validWorkshop({mods}))return mods
 }catch{}
 return {}
}
export function saveProfiles(mods){
 if(!validWorkshop({mods}))return false
 memory=structuredClone(mods)
 try{
  const raw=JSON.stringify(mods)
  globalThis.localStorage.setItem(key,raw)
  if(globalThis.localStorage.getItem(key)===raw){memory=undefined;return true}
 }catch{}
 return false
}
export function applyWorkshop(w){
 const mods=profiles()
 if(Object.keys(mods).length)w.mods=mods
 else delete w.mods
 return w
}
