// HQ-Bauplan. Die Karte zeigt denselben Auftrag an, der beim Bestätigen
// erneut geprüft wird. Ein Rasterpunkt gehört immer zu genau einer Etage.
import {hqEtagen,hqHoehe,hofBoden,stationen} from './werkhof-plan.js'
import {buche,credits} from './werkhof-kasse.js'
import {stand,dist} from './space.js'

export const bauLimit=8
export const module82={
 draht:{name:'Stacheldraht',zeichen:'S',preis:165,radius:1.7,vorrat:24,einheit:'s',
  info:'Bremst Fusstrupps um 60 % für insgesamt 24 Sekunden Kontakt.'},
 sensor:{name:'Blitzsensor',zeichen:'B',preis:310,radius:5,vorrat:6,einheit:'Blitze',
  info:'Blendet sichtbare Eindringlinge auf der Etage. Meldet die Position.'},
 wache:{name:'Dreibein-MG',zeichen:'M',preis:640,radius:17,vorrat:36,einheit:'Schuss',
  info:'Automatische Rundumverteidigung mit freier Schusslinie. Maximal drei MG.'}
}
const grundriss={hof:{wagen:[]},damage:{}}
const eben=(x,y,z)=>Math.abs(hofBoden(x,z,y)-y)<.01
function grund(p,bauten){
 const {x,y,z,art}=p
 if(!hqEtagen.includes(y)||!Number.isInteger(x)||!Number.isInteger(z)||
    Math.abs(x)>30||Math.abs(z-7)>25||
    y>0&&(y===hqHoehe?Math.abs(x)>10||z<0||z>14:Math.abs(x)>8||z<1||z>13))return 'Ausserhalb des Baufelds'
 if(y===hqHoehe&&Object.values(stationen).some(q=>dist(q,p)<2.35))return 'Station freihalten'
 if(y===0&&[[0,1],[-8,7],[8,7],[0,-1.6],[-10.6,7],[10.6,7]].some(([u,v])=>Math.hypot(x-u,z-v)<1.3))return 'Türschutz freihalten'
 const r=art==='draht'?1.02:.46
 if(!stand(grundriss,x,y,z,r,1.5))return 'Kein freier Platz'
 for(const dx of [-r,r])for(const dz of [-r,r])if(!eben(x+dx,y,z+dz))return 'Treppen und Kanten freihalten'
 if(bauten.some(q=>q!==p&&q.y===y&&dist(q,p)<2.3))return 'Zu nahe am Nachbarposten'
 return ''
}
const winkel=(a,max)=>Number.isFinite(a)&&Math.abs(a)<=max
export function gueltigeBasis(v){
 const {bauten=[],wartung}=v
 if(wartung!==undefined&&(!Number.isSafeInteger(wartung)||wartung<0))return false
 if(!Array.isArray(bauten)||bauten.length>bauLimit||bauten.some(p=>!p||typeof p.art!=='string')||bauten.filter(p=>p.art==='wache').length>3)return false
 return bauten.every(p=>{
  if(!Object.hasOwn(module82,p.art))return false
  const max=module82[p.art].vorrat
  return Number.isFinite(p.rest)&&p.rest>=0&&p.rest<=max&&(p.art==='draht'||Number.isInteger(p.rest))&&
   Number.isFinite(p.zeit)&&p.zeit>=0&&p.zeit<=5&&winkel(p.yaw,Math.PI)&&winkel(p.pitch,Math.PI/2)&&!grund(p,bauten)
 })
}

export const bauPause=s=>s.mode==='paused'&&s.p.hp>0&&s.hof?.hp>0&&!s.hof.shop&&!s.hof.luft&&
 ['vorbereitung','pause'].includes(s.hof.phase)
export function bauplan(s,art,p){
 const h=s.hof,bauten=h.versorgung.bauten||[]
 if(!bauPause(s))return {sperre:'Nur in der Baupause am Boden'}
 if(!p)return {sperre:'Punkt auf der Karte wählen'}
 let preis,text,teil
 if(art==='service'||art==='abbau'){
  teil=bauten.find(q=>q.y===p.y&&dist(q,p)<1.15)
  if(!teil)return {sperre:'Vorhandenen Posten wählen'}
  const {name,vorrat,preis:wert}=module82[teil.art]
  if(art==='service'&&teil.rest===vorrat)return {sperre:'Posten vollständig versorgt',teil}
  preis=art==='service'?Math.ceil(wert*.45*(1-teil.rest/vorrat)):0
  text=name+(art==='service'?' auffüllen':' abbauen')
 }else{
  if(!Object.hasOwn(module82,art))return {sperre:'Unbekannter Posten'}
  const angebot=module82[art]
  teil={x:p.x,y:p.y,z:p.z,art,rest:angebot.vorrat,zeit:0,yaw:0,pitch:0}
  const sperre=bauten.length>=bauLimit?'Alle Bauplätze belegt':
   art==='wache'&&bauten.filter(q=>q.art===art).length>=3?'Bereits drei MG im Einsatz':grund(teil,bauten)
  if(sperre)return {sperre,teil}
  preis=angebot.preis;text=angebot.name
 }
 return {teil,text,preis,sperre:preis>h.geld?'Es fehlen '+credits(preis-h.geld):''}
}
export function bauen(s,art,p){
 const {teil,text,preis,sperre}=bauplan(s,art,p)
 if(sperre)return false
 const h=s.hof,v=h.versorgung
 if(preis&&!buche(h,-preis,text,'abwehr'))return false
 if(art==='abbau')v.bauten.splice(v.bauten.indexOf(teil),1)
 else if(art==='service')teil.rest=module82[teil.art].vorrat
 else (v.bauten??=[]).push(teil)
 return true
}
