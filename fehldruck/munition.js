// Reihenfolge in der Waffe ist Schussfolge. Der Sechser speichert die
// Sorte dagegen an der physischen Kammer, auch wenn mehrere Plätze frei sind.
import {mengeFür,pulver} from './ladungsprofile.js'
import {capacity,fitsSlot} from './ausruestung.js'
export const retired=['paint','air','baton']
export const loads={
 normal:['Standard','Bewährte Wirkung, ohne Zusatzwirkung.'],
 hard:['Hartkern','Durch dünne Bretter und Papier. Mehr Rückstoss, längere Schussabstände.'],
 soft:['Leuchtspur','Markiert das Ziel sechs Sekunden. Weniger Schaden und Reichweite.'],
 fire:['Brand','Kurzes Nachbrennen. Weniger Direktschaden und Präzision.'],
 explosive:['Explosiv','Kleine Druckwelle beim ersten Kontakt. Laut, selten und ohne Durchgriff.'],
 slug:['Slug','Ein präzises Geschoss mit hohem Impuls. Keine Garbe.'],
 dragon:['Dragon’s Breath','Heller Funkenfächer mit Nachbrand. Nur auf kurze Distanz.'],
 flash:['Blend','Unterbricht das Zielen bei Sichtkontakt. Blendet auch dich.'],
 gas:['Gas','Kurze Sichtstörung im Umkreis. Wirkt auf beide Seiten.']
}
const standard=['normal'],regular=['normal','hard','soft','fire','explosive']
const table=Object.fromEntries(['pistol','dual','compact','mp','mp5','uzi','carbine','sg550','lmg','lever','shield','gatling'].map(k=>[k,regular]))
for(const id of ['eagle','revolver','akm','rifle'])table[id]=regular
for(const id of ['gl','sechser'])table[id]=['normal','flash','gas']
export const schrot=id=>['pump','double','rotation','repetier','automatik'].includes(id)
export const modul=id=>['werfer','repetier','automatik'].includes(id)
table.werfer=['normal','flash','gas','fire']
for(const id of ['pump','double','rotation','repetier','automatik'])table[id]=['normal','slug','dragon','explosive']
table.bow=['normal','explosive','fire']
table.fern=['normal','hard','fire','explosive']
table.m82=['normal','hard','fire','explosive']
export const loadTypes=(id,variant)=>variant==='prisma'&&id==='rifle'?['hard','fire','explosive']:Object.hasOwn(table,id)?table[id]:standard
export const takesLoad=id=>Object.hasOwn(table,id)
export const validLoad=(id,variant,type)=>(modul(id)?variant==null:id==='dual'||fitsSlot(id,1)||fitsSlot(id,0))&&loadTypes(id,variant).includes(type)
export function loadName(id,type){
 if(type==='normal'){
  if(id==='bow')return 'Standardbolzen'
  if(schrot(id))return 'Schrot'
  if(['gl','sechser','werfer'].includes(id))return 'Spreng'
 }
 if(type==='explosive'&&schrot(id))return 'Explosivschrot'
 if(id==='bow')return type==='fire'?'Brandbolzen':'Explosivbolzen'
 return loads[type][0]
}
export const effectOf=(id,k)=>k==='explosive'&&schrot(id)?'Breite Garbe. Jedes Korn detoniert klein am ersten Kontakt.':
 id==='werfer'&&k==='fire'?'Legt am ersten Kontakt für drei Sekunden einen Feuerbereich. Abstand halten.':
 id==='bow'&&k==='normal'?'Leise und aus Holz rückholbar. Deutliche Flugzeit.':
 id==='bow'&&k==='explosive'?'Lauter Einschlag. Schwerer, nicht rückholbar.':
 id==='bow'&&k==='fire'?'Entzündet das Ziel kurz. Nicht rückholbar.':
 k==='normal'&&loadName(id,k)==='Schrot'?'Mehrere Körner pro Patrone. Auf Distanz streut die Garbe.':
 k==='normal'&&loadName(id,k)==='Spreng'?'Sprengwirkung im Bogen. Sicherheitsabstand halten.':loads[k][1]
export function loadSpec(b,k,id){
 switch(k){
  case 'hard':return {...b,rate:b.rate*1.14,kick:b.kick*1.27,spread:b.spread*1.08}
  case 'soft':return {...b,damage:Math.ceil(b.damage*.71),kick:b.kick*.81,range:b.range*.78}
  case 'fire':return id==='werfer'?{...b,damage:0}:{...b,damage:Math.round(b.damage*.66),spread:b.spread*1.35}
  case 'explosive':{
   // Das bisherige Kontaktbudget gilt für die gesamte Patrone.
   // Reichweite und Winkel bleiben diejenigen der jeweiligen Schrotwaffe.
   if(b.pellets>1)return {...b,damage:Math.round(Math.round(b.damage*b.pellets*.78)*.60)/b.pellets}
   const ratio=(!pulver(id)||['rifle','fern','m82'].includes(id)) ? .32 : .60
   return {...b,damage:Math.round(b.damage*ratio),spread:b.spread*1.24}
  }
  case 'slug':return {...b,pellets:1,damage:Math.round(b.damage*b.pellets*.78),range:72,kick:b.kick*1.17,spread:b.spread*.136}
  case 'dragon':return {...b,damage:Math.round(b.damage*.43),range:11,spread:b.spread*1.48}
  case 'flash':case 'gas':return {...b,damage:0}
  default:return b
 }
}
export const limit=(id,k)=>mengeFür(id,k,'vorrat')??({fire:id==='bow'?4:id==='akm'?24:8,explosive:3,flash:5,gas:4,slug:16,dragon:10})[k]??capacity({id})*5
export const bank=(g,k)=>k===(g.baseLoad??'normal')?'reserve':k
export function stockFor(id,full=false,base='normal'){
 return Object.fromEntries(loadTypes(id).filter(k=>k!==base).map(k=>[k,id==='dual'?0:full?limit(id,k):Math.min(mengeFür(id,k,'nachschub')??9,Math.ceil(limit(id,k)*.42))]))
}
export const reserveOf=(g,k)=>bank(g,k)==='reserve'?g.reserve:g.stock?.[k]??0
export function addReserve(g,k,n){
 if(bank(g,k)==='reserve')g.reserve+=n
 else (g.stock??={})[k]=(g.stock[k]||0)+n
}
export function roundsOf(g,left=false){
 const n=left?g.left:g.mag
 return (left?g.leftRounds:g.rounds)?.slice(0,n)??Array(n).fill('normal')
}
export function setRounds(g,list,left=false){
 g[left?'left':'mag']=list.length
 const key=left?'leftRounds':'rounds'
 if(list.some(k=>k!=='normal'))g[key]=list
 else delete g[key]
}
export function storeAmmo(g){
 const {selected,stock,rounds,leftRounds,chamberLoads}=g
 return {selected,stock:{...stock},...(rounds?{rounds:[...rounds]}:{}),...(leftRounds?{leftRounds:[...leftRounds]}:{}),...(chamberLoads?{chamberLoads:[...chamberLoads]}:{})}
}
export function initialAmmo(g,k,legacy=false){
 if(!takesLoad(g.id))return
 if(['hard','soft'].includes(k))g.baseLoad=k
 else delete g.baseLoad
 g.stock=stockFor(g.id,false,g.baseLoad)
 if(legacy)for(const q in g.stock)g.stock[q]=0
 g.selected=k
 if(!legacy&&bank(g,k)!=='reserve'){
  // Auch eine Werkstattvorgabe bekommt nur den vorhandenen Spezialvorrat.
  const n=Math.min(g.mag,g.stock[k])
  g.reserve+=g.mag;g.mag=n;g.stock[k]-=n
  if(g.chambers)g.chambers=g.chambers.map((_,i)=>i<n?'live':'empty')
 }
 if(g.id==='sechser')g.chamberLoads=g.chambers.map(c=>c==='live'?k:null)
 else {
  setRounds(g,Array(g.mag).fill(k))
  if(g.left)setRounds(g,Array(g.left).fill(k),true)
 }
}
export function validAmmo(g,v){
 if(!takesLoad(g.id))return ['selected','baseLoad','stock','rounds','leftRounds','chamberLoads'].every(k=>g[k]===undefined)
 if(!validLoad(g.id,v,g.selected)||!g.stock||typeof g.stock!=='object'||Array.isArray(g.stock))return false
 if(g.baseLoad!==undefined&&(!['hard','soft'].includes(g.baseLoad)||!validLoad(g.id,null,g.baseLoad)))return false
 const keys=Object.keys(stockFor(g.id,false,g.baseLoad))
 if(keys.length!==Object.keys(g.stock).length||!keys.every(k=>Number.isInteger(g.stock[k])&&g.stock[k]>=0&&g.stock[k]<=limit(g.id,k)))return false
 const ok=(r,n)=>r===undefined?v!=='prisma'||n===0:Array.isArray(r)&&r.length===n&&r.every(k=>validLoad(g.id,v,k))
 if(g.id==='sechser')return !g.rounds&&!g.leftRounds&&Array.isArray(g.chamberLoads)&&g.chamberLoads.length===6&&
  g.chamberLoads.every((q,j)=>g.chambers?.[j]==='live'?validLoad(g.id,v,q):q===null)
 return g.chamberLoads===undefined&&ok(g.rounds,g.mag)&&ok(g.leftRounds,g.left)
}
