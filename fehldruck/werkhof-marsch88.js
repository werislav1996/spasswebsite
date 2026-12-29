// Der Kartenweg und die Truppe benutzen dieselben Etagenwechsel. Am
// Übergang erst ankommen, dann während der Fahrzeit den Auftrag pausieren.
import {path,dist,len,stand} from './space.js'
import {floorAt} from './layout.js'
import {express87,etagen87,dach87} from './werkhof-hqbau84.js'
import {schacht88,leitern88} from './werkhof-stadt88.js'
import {schaechte85} from './werkhof-trassen85.js'
import {leitern86,bahnhof86} from './werkhof-stadt86.js'
import {aufzug87,leitern87,schaechte87} from './werkhof-stadt87.js'

const gleich=(a,b)=>Math.abs(a-b)<.5
const imHQ=p=>Math.abs(p.x)<14&&Math.abs(p.z-7)<12
const schacht=[...schaechte85,...schaechte87,bahnhof86,schacht88]
const leitern=[...aufzug87,...leitern86,...leitern87,...leitern88]
const punkt=(x,z,y=0)=>({x,y,z})
function anschluss(h,p){
 if(gleich(p.y,0))return
 if(imHQ(p)&&h.maxHp>=40000&&etagen87.some(t=>t.y<=dach87(h)&&gleich(t.y,p.y)))
  return [{...express87,y:p.y},{...express87,y:0}]
 if(gleich(p.y,-3.2)){
  const q=schacht.reduce((a,b)=>dist(a,p)<dist(b,p)?a:b)
  return [punkt(q.x,q.z,-3.2),punkt(q.x,q.z)]
 }
 if(imHQ(p))return
 const q=leitern.filter(t=>gleich(t.y,p.y)&&!t.unten&&dist(p,t)<30).sort((a,b)=>dist(a,p)-dist(b,p))[0]
 if(q)return [punkt(q.oben,q.z,q.y),punkt(q.x,q.z)]
}
export function marschweg88(s,p,ziel,karte=false){
 const a=anschluss(s.hof,p),b=anschluss(s.hof,ziel)
 const weg=[]
 let von=p
 function bis(q){
  if(len(von,q)<.58)return true
  const strecke=path(s,von,q,karte?4200:Math.min(1650,490+dist(von,q)*9),.33)
  weg.push(...strecke)
  von=strecke.at(-1)||von
  return len(von,q)<1.03
 }
 function lift(start,ende){
  if(!stand(s,ende.x,ende.y,ende.z)||!gleich(floorAt(ende.x,ende.z,ende.y,s),ende.y)||!bis(start))return false
  weg.push(start,{...ende,fahrt88:.65+Math.abs(ende.y-start.y)/4.85})
  von=ende
  return true
 }
 if(!gleich(p.y,ziel.y)||a&&b&&dist(a[1],b[1])>25){
  if(a&&b&&dist(a[1],b[1])<.3){
   if(!lift(a[0],b[0]))return weg
  }else{
   if(a&&!lift(...a))return weg
   if(b&&!lift(b[1],b[0]))return weg
  }
 }
 bis(ziel)
 return weg
}
