// Forschung für den aktuellen Einsatz. Jede Modellreihe teilt ihren
// Ausbau auch mit später nachgekauften oder umgesetzten Exemplaren.
import {flotte87} from './werkhof-flotte87.js'
import {dachtypen} from './werkhof-dach.js'
import {buche} from './werkhof-kasse.js'

export const reihen={
 ac:{name:'AC-130',preis:1200},predator:{name:'Predator',preis:850},
 ...Object.fromEntries(Object.entries(flotte87).map(([id,f])=>[id,{name:f.name,preis:f.ausbau}])),
 ...Object.fromEntries(Object.entries(dachtypen).map(([id,m])=>[id,{name:m.name,preis:Math.ceil(m.preis/75)*25}]))
}
export const schritte=[20,25,15,20]
export const maxGrad=5
export const eigenschaften=id=>Object.hasOwn(dachtypen,id)?4:3
export const stufe=(h,id,n)=>h.technik?.[id]?.[n]??0
const faktor=(h,id,n)=>1+stufe(h,id,n)*schritte[n]/100
export const feuerrate=(h,id)=>faktor(h,id,0)
export const wirkung=(h,id)=>faktor(h,id,1)
export const reichweite=(h,id)=>faktor(h,id,2)
export const kuehlung=(h,id)=>faktor(h,id,3)
export function technikGueltig(t){
 if(t===undefined)return true
 return !!t&&typeof t==='object'&&!Array.isArray(t)&&Object.entries(t).every(([id,werte])=>
  Object.hasOwn(reihen,id)&&Array.isArray(werte)&&(werte.length===3||werte.length===eigenschaften(id))&&
  werte.every(n=>Number.isInteger(n)&&n>=0&&n<=maxGrad))
}
export function ausbaupreis(h,id,n){
 if(!Object.hasOwn(reihen,id)||!Number.isInteger(n)||n<0||n>=eigenschaften(id))return 0
 const grad=stufe(h,id,n)
 return grad>=maxGrad?0:reihen[id].preis*(grad+1)
}
export function verbessern(s,id,n){
 const h=s.hof
 if(!h||s.mode!=='paused'&&!(h.tablet10&&s.mode==='play')||!['pause','vorbereitung'].includes(h.phase)||h.hp<=0||s.p.hp<=0)return false
 const preis=ausbaupreis(h,id,n)
 if(!preis||!buche(h,-preis,reihen[id].name+' · '+['Feuerrate','Schaden','Radius','Kühlung'][n],'technik'))return false
 const stufen=(h.technik??={})[id]??=[0,0,0]
 stufen[n]=(stufen[n]||0)+1
 return true
}
