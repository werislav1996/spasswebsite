import {glasbruch} from './swiss-glas.js'
import {werkhof,aggregat} from './werkhof-plan.js'
import {podium86,aktivDeck86,schutz86} from './werkhof-hqbau84.js'
import {strom86} from './werkhof-posten86.js'
import {abwehr86} from './werkhof-abwehr86.js'
import {dist,face,eyes,clear,angle,sound,smokeFree} from './space.js'

const scheiben=werkhof.bruch.filter(b=>b.art==='glas')
const fenster=werkhof.solids.filter(b=>b.laden86!==undefined)
export function gueltigeTechnik86(h,q){
 if(q.park86===undefined&&q.licht86===undefined&&q.laden86===undefined)return true
 if(h.maxHp<20000)return false
 if(q.park86!==undefined&&(!Number.isInteger(q.park86)||q.park86<0||q.park86>15))return false
 if(q.licht86!==undefined&&![0,1,2].includes(q.licht86))return false
 if(q.laden86===undefined)return true
 return q.laden86&&typeof q.laden86==='object'&&!Array.isArray(q.laden86)&&
  Object.entries(q.laden86).every(([i,v])=>fenster.some(b=>String(b.laden86)===i)&&typeof v==='boolean')
}
export const standort86=(f,r)=>({
 x:f.x+(f.zielX-f.x)*r,z:f.z+(f.zielZ-f.z)*r,
 y:f.von*(1-r)-2.4*r*(1-r)
})
export function schalte86(s,aktion,emit,frei){
 if(!/^(licht|platte[0-3]|fenster[0-9]|koppeln)$/.test(aktion))return
 return steuerung(s,aktion,emit,frei)
}
export function technik86(s,dt,emit){
 const h=s.hof,n=schaden86(h)
 if(h.maxHp>=20000&&h.phase==='welle'&&n>=2&&n<6&&n>(h.schaden86??n)){
  // Beim Überschreiten jeder Schadensstufe fällt ein weiteres ungeschütztes
  // Fenster aus. Manuell geschlossene Läden halten die Scheibe dahinter intakt.
  for(let j=Math.max(2,h.schaden86+1);j<=n;j++){
   const b=scheiben.find((q,i)=>!s.damage[q.damageId]?.level&&!schutz86(h,fenster[i]))
   if(b)glasbruch(s,{body:b,at:{x:b.x,y:b.y,z:b.z}},emit)
  }
 }
 if(n>=4&&n!==6&&n>(h.schaden86||0))sound(emit,'hofGefahr86',aggregat)
 if(h.letzteHp86<h.hp&&h.letzteMax86===h.maxHp)h.geflickt86=h.zeit
 h.schaden86=n;h.letzteHp86=h.hp;h.letzteMax86=h.maxHp
 if(h.flickflug86&&h.flickflug86.bis<=h.zeit)delete h.flickflug86
 if(h.maxHp>=20000)betrieb(s,dt,emit)
}

function steuerung(s,aktion,emit,frei){
 const h=s.hof,nein=text=>({ok:false,text})
 if(h.maxHp<20000)return nein('Hausschutz ab HQ 4')
 if(!strom86(h,{}))return nein('Hausschutz ohne Strom')
 const q=h.quartier84??={tore:{}}
 function fertig(text,ton,pos){
  sound(emit,ton,pos)
  ;(h.antrieb84??={})[aktion]=h.zeit
  return {ok:true,text}
 }
 if(aktion==='licht'){
  q.licht86=((q.licht86||0)+1)%3
  return fertig('Suchscheinwerfer · '+['Suche','Fixiert','Aus'][q.licht86],'hofSucher86')
 }
 if(aktion==='koppeln'){
  const a=fenster.filter(b=>q.laden86?.[b.laden86]!==undefined&&schutz86(h,b)!==(q.tore[b.tor84]>0))
  if(a.some(b=>!schutz86(h,b)&&!frei(s,b)))return nein('Fensterbereich besetzt')
  for(const b of a)(h.antrieb84??={})['fenster'+b.laden86]=h.zeit
  delete q.laden86
  return fertig('Läden folgen wieder den Toren','hofLaden86')
 }
 const id=Number(aktion.at(-1))
 if(aktion.startsWith('fenster')){
  const b=fenster[id]
  if(!b)return nein('Fenster nicht verfügbar')
  const zu=!schutz86(h,b)
  if(zu&&!frei(s,b))return nein('Fensterbereich besetzt')
  ;(q.laden86??={})[id]=zu
  return fertig('Panzerladen '+(id+1)+(zu?' geschlossen':' geöffnet'),'hofLaden86',b)
 }
 const t=podium86[id],belegt=e=>e.hp>0&&e.y>=t.y-2&&e.y<t.y+2.65&&dist(e,t)<2.84
 if(h.fahrt84||belegt(s.p)||s.enemies.some(belegt))return nein('Plattform belegt')
 q.park86=(q.park86||0)^1<<id
 return fertig('Plattform '+t.name+(aktivDeck86(h,id)?' ausgefahren':' eingefahren'),'hofPlatte86',t)
}

export function schaden86(h){
 const v=h.hp/h.maxHp
 return v<=0?6:v<.1?5:v<.25?4:v<.5?3:v<.75?2:v<1?1:0
}
export const grundwinkel86=t=>Math.atan2(t.a,-t.b)
export const lichtwinkel86=(h,t)=>grundwinkel86(t)+(h.quartier84?.licht86?0:.73*Math.sin(h.zeit*.6+t.id*1.5))
export const lichtAn86=(h,t)=>aktivDeck86(h,t.id)&&h.quartier84?.licht86!==2&&strom86(h,{})&&
 (schaden86(h)<4||h.notbetrieb85||Math.floor(h.zeit/2+t.id)%3!==0)

function suche(s,h,t){
 const yaw=lichtwinkel86(h,t),p={x:t.x,y:t.y+2.35,z:t.z}
 for(const e of s.enemies){
  if(!(e.hp>0)||e.abgerechnet||e.escaped||e.resigned||e.hang83)continue
  const d=dist(p,e)
  if(d<10||d>57||Math.abs(angle(face(p,e)-yaw))>.127||!clear(s,p,eyes(e),.1)||!smokeFree(s,p,eyes(e)))continue
  e.markiert83=Math.max(e.markiert83||0,h.zeit+3)
 }
}
function betrieb(s,dt,emit){
 const h=s.hof
 if(h.phase!=='welle'||h.hp<=0||!strom86(h,{}))return
 if(!(h.suche86>h.zeit)){
  h.suche86=h.zeit+.23
  for(const t of podium86)if(lichtAn86(h,t))suche(s,h,t)
 }
 if(h.maxHp<30000)return
 if(h.welle86!==h.welle||!h.kanonen86){
  h.welle86=h.welle
  h.kanonen86=podium86.map(t=>({...t.mg,art:'kanone',rest:125,zeit:0,grundwinkel:grundwinkel86(t),yaw:grundwinkel86(t),pitch:0}))
  h.flickbasis86={x:0,y:16,z:9.7,art:'flickdrohne',rest:12,zeit:0}
 }
 function dienst(b){
  if(b.rest<=0||!strom86(h,b))return
  b.zeit=Math.max(0,b.zeit-dt)
  if(b===h.mg83||b.zeit>0)return
  abwehr86(s,b,emit)
  if(b.zeit<=0)b.zeit=b===h.flickbasis86 ? .65 : .17
 }
 for(const t of podium86)if(aktivDeck86(h,t.id))dienst(h.kanonen86[t.id])
 const b=h.flickbasis86,rest=b.rest
 dienst(b)
 if(b.rest!==rest)sound(emit,'hofPionier86',b)
 h.flickflug86=h.dienst86?.find(a=>a.b===b)
}
