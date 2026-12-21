// Ein Rahmen pro Waffenfamilie. Die geladene Munition und die Nummern der
// Trageplätze gehören weiter dem Spielstand, die Vorgabe gilt nur für neue Spiele.
import {validConfig} from './ausruestung.js'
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
  Object.entries(q).every(([field,v])=>field==='config'?validConfig({id},q.variant||null,v):typeof v==='string'&&(
   field==='variant'?v===''||Object.hasOwn(VARIANTS,v)&&VARIANTS[v].id===id:
   field==='load'?takesLoad(id)&&Object.hasOwn(loads,v):
   field==='grip'&&['factory','rush','weight'].includes(v))))
}
let memory
export function profiles(allowed){
 const filter=mods=>{
  if(allowed)for(const q of Object.values(mods))if(q.variant&&!allowed(q.variant))delete q.variant
  return mods
 }
 if(memory)return filter(structuredClone(memory))
 try{
  const raw=JSON.parse(globalThis.localStorage.getItem(key))
  const mods=decodeProfiles(raw)
  if(mods)return filter(mods)
 }catch{}
 return {}
}
export function decodeProfiles(data){
 if(!object(data))return null
 const mods=data.version===2&&Object.keys(data).length===2?data.mods:data
 return object(mods)&&validWorkshop({mods})?mods:null
}
export function saveProfiles(mods){
 if(!validWorkshop({mods}))return false
 memory=structuredClone(mods)
 try{
  const raw=JSON.stringify({version:2,mods})
  globalThis.localStorage.setItem(key,raw)
  if(globalThis.localStorage.getItem(key)===raw){memory=undefined;return true}
 }catch{}
 return false
}
export function applyWorkshop(w,allowed){
 const mods=profiles(allowed)
 if(Object.keys(mods).length)w.mods=mods
 else delete w.mods
 return w
}
