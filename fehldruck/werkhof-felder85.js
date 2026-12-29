import {schaechte85} from './werkhof-trassen85.js'
export const bezirke84=[
 {id:0,k:'N',name:'Rangierbahnhof',x:-10,z:-70,y:1.27,nutzen:'Ein Reservemagazin je Wellenpause'},
 {id:1,k:'W',name:'Busdepot',x:-86,z:-19,y:1.27,nutzen:'15 % Rabatt auf neue Posten'},
 {id:2,k:'O',name:'Umspannwerk',x:82,z:-19,y:1.27,nutzen:'30 s Notstrom und stärkeres Radar'},
 {id:3,k:'S',name:'Hafen',x:-40,z:68,y:1.27,nutzen:'350 Cr je Wellenabschluss'}
]
export const imBesitz=(h,r)=>!!((h.reviere84||0)&1<<r.id)

// Die vier lokalen Raster haben eigene Budgets. Bei Verlust ruhen die
// bezahlten Posten bis zur Rückeroberung, auch über eine Spielpause hinweg.
export const zentrum85={x:0,z:7,k:'HQ',name:'Hauptquartier'}
export const revier85=p=>p.y===0?bezirke84.find(r=>Math.abs(p.x-r.x)<=15&&Math.abs(p.z-r.z)<=12)?.id:undefined
export const kapazitaet85=(v,id)=>v.erweitert85&1<<id?8:4
export const anzahl85=(v,id)=>(v.bauten||[]).filter(b=>b.revier85===id).length
export function raster85(p,r){
 if(!Number.isInteger(p.x)||!Number.isInteger(p.z)||p.y!==0)return false
 const a=schaechte85[r.id]
 if(Math.hypot(p.x-a.x,p.z-a.z)<2.3)return false
 if(Math.hypot(p.x-r.x,p.z-r.z)<2.7)return false
 // Rangierzug, Laufkran, Aufzugspunkte und freie Zufahrten.
 if(r.id===0&&p.z<=-77||r.id===3&&p.x> -30&&p.z>73)return false
 if(r.id===0&&Math.abs(p.x+4)<2||r.id===3&&Math.abs(p.x+45)<2)return false
 if((r.id===1||r.id===2)&&Math.abs(p.z+16)<2)return false
 return true
}
