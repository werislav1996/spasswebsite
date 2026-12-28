// Werkstattprofile enthalten ausschliesslich Vorgaben. Patronen und die
// eingebauten Teile eines laufenden Einsatzes gehören dem Exemplar.
import {unterTypen} from './unterlauf.js'
import {neu47,neu63} from './werkstatt-teile.js'
import {rahmenNachtragen,validConfig,config,migrateParts,migrateConfig,teileBisSechs,teileAusWaffe,trommelBisSechs} from './ausruestung.js'
import {retired,validLoad} from './munition.js'
import {GUNS,VARIANTS,takesLoad} from './weapons.js'
const key='nassfutter.fehldruck.werkstatt.v1'
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
const fraction=x=>x==null||Number.isFinite(x)&&x>=0&&x<=1
const alterGriff=v=>['factory','rush','weight'].includes(v)
// Nur Waffenstand 7 und Profil 6 enthielten zusätzlich zur Montage eine
// Formangabe. Erst deren damalige Gültigkeit prüfen, dann auf der Kopie
// entfernen. Ob ein Dämpfer montiert war, bestimmt allein silencer.
const formenSieben={
 pistol:['standard','kurz'],compact:['standard','kurz'],revolver:['standard','schwerlang'],eagle:['standard','kantig','schwerlang'],
 mp:['standard','kurz'],mp5:['standard','kurz','lang'],uzi:['standard','kurz','lang'],
 carbine:['standard','schwer'],sg550:['standard','lang','schwer'],akm:['standard','kurz','schwer'],
 lmg:['standard','schwerlang'],rifle:['standard','lang'],fern:['standard','kantig'],m82:['standard','schwerlang'],
 pump:['standard','kantig'],rotation:['standard','schwer'],
 g18:['standard','kurz'],b93:['standard','kurz'],p90:['standard','kurz'],vector:['standard','kantig'],
 mp7:['standard','lang'],bizon:['standard','lang'],scar:['standard','schwer'],aug:['standard','lang'],
 famas:['standard','kurz'],g36c:['standard','kurz'],spas:['standard','kurz'],aa12:['standard','kantig']
}
export function entferneForm(id,c){
 if(!object(c)||!Object.hasOwn(c,'daempfer'))return false
 if(c.magazine==='drum'&&!trommelBisSechs(id)&&id!=='vector'&&id!=='aa12')return false
 const erlaubt=Object.hasOwn(formenSieben,id)
 if(c.silencer&&!erlaubt||c.daempfer!=='standard'&&(!erlaubt||!formenSieben[id].includes(c.daempfer)))return false
 delete c.daempfer
 return true
}
export function profilOhneForm(mods){
 return object(mods)&&Object.entries(mods).every(([id,q])=>object(q)&&
  (q.config===undefined||entferneForm(id,q.config)))
}
function validMods(mods){
 return object(mods)&&Object.entries(mods).every(([id,q])=>Object.hasOwn(GUNS,id)&&object(q)&&
  Object.entries(q).every(([field,v])=>field==='config'?validConfig({id},q.variant||null,v):typeof v==='string'&&(
   field==='variant'?v===''||Object.hasOwn(VARIANTS,v)&&VARIANTS[v].id===id:
   field==='underLoad'?unterTypen(q.config).includes(v):
   field==='load'?takesLoad(id)&&validLoad(id,q.variant,v):
   field==='grip'&&id==='dual'&&alterGriff(v))))
}
export function validWorkshop(w){
 if(!fraction(w.brace)||!fraction(w.dust)||!fraction(w.rain)||!fraction(w.inkStain))return false
 if(w.contact!=null)return false
 if(w.slots?.some(g=>g&&(!fraction(g.heat)||g.heatedAt!=null&&(!Number.isFinite(g.heatedAt)||g.heatedAt<0))))return false
 return w.mods===undefined||validMods(w.mods)
}
// Alte Griffe genau einmal übernehmen. Die Doppel-Korrex behält ihr
// separates historisches Griffkonto bis zur nächsten ausdrücklichen Wahl.
export function migrateMods(input){
 if(!object(input))return null
 const mods=structuredClone(input)
 for(const [id,q] of Object.entries(mods)){
  if(retired.includes(id)){delete mods[id];continue}
  if(!Object.hasOwn(GUNS,id)||!object(q)||(neu47.includes(id)||neu63.includes(id))||['eagle','rotation','sechser','fern','flamer'].includes(id)||
     Object.hasOwn(q,'grip')&&!alterGriff(q.grip))return null
  if(q.variant==='prisma'&&['soft','normal'].includes(q.load))delete q.load
  if(id==='dual')continue
  if(Object.hasOwn(q,'config')){
   const c=migrateConfig(id,q.variant||null,q.config,q.grip)
   if(!c)return null
   q.config=c
  }else if(q.grip)q.config=config({id,grip:q.grip},q.variant||null)
  delete q.grip
 }
 return validMods(mods)?mods:null
}
let memory
export function profiles(allowed){
 const filter=mods=>{
  if(allowed)for(const q of Object.values(mods))if(q.variant&&!allowed(q.variant)){
   if(q.config&&['kurier','sturm','match'].includes(q.variant))q.config.muzzle='standard'
   delete q.variant
   if(q.config?.extra==='fine')q.config.extra='none'
  }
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
// Bis Ausgabe 5 gab es nur einen gemeinsamen Platz für Stützhand und
// Schaft. Neue Felder niemals auf einem bereits gespeicherten Objekt ergänzen.
export function alteProfile(mods,intern=false){
 if(!object(mods))return false
 for(const [id,q] of Object.entries(mods)){
  if(!object(q)||(neu47.includes(id)||neu63.includes(id))||!Object.hasOwn(GUNS,id))return false
  if(q.load!==undefined&&(['quad','rocket','nail','rivet','flare'].includes(id)||
     !['normal','hard','soft','fire','explosive','slug','dragon','flash','gas'].includes(q.load)))return false
  if(q.config===undefined)continue
  const c=q.config
  if(!object(c))return false
  const alt=teileBisSechs(id,c,q.variant||null)
  if(alt)q.config=alt
  else{
   if(!intern)return false
   // Beim Einlesen eines alten Inventars können einzelne Profile schon
   // umgestellt sein. Auch dann nur die damaligen Teile zulassen.
   const basis=teileBisSechs(id,teileAusWaffe({...c,silencer:c.muzzle==='suppressor'}),q.variant||null)
   if(!basis||!validConfig({id},q.variant||null,c)||!Object.keys(basis).every(k=>basis[k]===c[k]))return false
  }
 }
 return validMods(mods)
}
// Exakte alte Schlüsselliste, auch wenn das Profil in einem laufenden
// Spielstand steckt. Die Umstellung arbeitet nur an der eingelesenen Kopie.
export function bisherigeProfile(mods){
 if(!object(mods))return false
 for(const [id,q] of Object.entries(mods)){
  if(!object(q))return false
  if(q.config!==undefined){
   const c=migrateParts(id,q.variant||null,q.config)
   if(!c)return false
   q.config=c
  }
 }
 return validMods(mods)
}
export function decodeProfiles(data){
 if(!object(data))return null
 if(!Object.hasOwn(data,'version'))return migrateMods(data)
 if(Object.keys(data).length!==2||!object(data.mods))return null
 if(data.version===2)return migrateMods(data.mods)
 const mods=structuredClone(data.mods)
 if(data.version===3){
  for(const id of retired)delete mods[id]
  if(mods.rifle?.variant==='prisma'&&['normal','soft'].includes(mods.rifle.load))delete mods.rifle.load
 }
 if(data.version===6&&!profilOhneForm(mods))return null
 if(data.version===8||data.version===9)
  for(const [id,q] of Object.entries(mods))rahmenNachtragen(id,q?.config)
 if(data.version===9)return validMods(mods)?mods:null
 if(Object.keys(mods).some(id=>neu63.includes(id)))return null
 if(data.version===8)return validMods(mods)?mods:null
 if(![3,4,5,6,7].includes(data.version)||!(data.version>=6?bisherigeProfile(mods):alteProfile(mods)))return null
 if(data.version<5&&Object.entries(mods).some(([id,q])=>q.underLoad!==undefined||
  q.config?.magazine==='drum'||['werfer','repetier','automatik','kurz','schraeg'].includes(q.config?.support)||
  id==='eagle'&&q.config?.muzzle==='suppressor'))return null
 return mods
}
export function saveProfiles(mods){
 const neu=validMods(mods)?structuredClone(mods):migrateMods(mods)
 if(!neu)return false
 memory=neu
 try{
  const raw=JSON.stringify({version:Object.keys(neu).some(id=>neu63.includes(id))?9:8,mods:neu})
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
