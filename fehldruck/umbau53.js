// Die Feldteile reisen am jeweiligen Exemplar mit. Munition bleibt in
// Magazin und Reserve der Waffe, es gibt keinen zweiten Vorrat im Menü.
import {schrot,bank,loadTypes,loadName,roundsOf,setRounds,addReserve,reserveOf,limit} from './munition.js'
import {capacity} from './ausruestung.js'
import {arsenal63} from './arsenal63-profile.js'
import {kitStufe} from './werkstatt-29d.js'
import {clamp,eyes,vec,wall,angle} from './space.js'

const gurte=new Set(['m2','lmg','m60','mg34','mg42','pkm','m1919','mag58','rpd'])
export const mitGurt53=id=>gurte.has(id)
const lang=new Set(['m2','m82','rifle','fern','sg550','carbine','akm','scar','aug','g36c','famas','vss','bow','lever','lmg','m60','mg42'])
export const traeger53=id=>lang.has(id)||['Gewehre','Präzision'].includes(arsenal63[id]?.klasse)&&!['alpenblick','steinwaechter','gaemse','hornisse','murmeltier','corner'].includes(id)
const luft=g=>!g.akimbo&&!g.under?.active
const glas=g=>traeger53(g.id)&&['scope','prism','variable','hybrid','thermal','side'].includes(g.optic)
export const seitlich53=g=>luft(g)&&glas(g)&&(g.optic==='side'?!!g.zoom:!!g.bau53?.seite)
export const hybrid53=g=>luft(g)&&glas(g)&&g.optic!=='thermal'&&!seitlich53(g)&&!!g.bau53?.waerme
export const stufe53=g=>luft(g)&&glas(g)&&!seitlich53(g)&&['scope','variable','thermal'].includes(g.optic)
export function zoomGrenzen53(g){
 if(g.optic==='variable')return [1,6]
 if(g.optic==='thermal')return [2,5]
 return arsenal63[g.id]?.zoom??({m82:[4,8],fern:[5,10],rifle:[2.4,4.8],vss:[2,5],bow:[1.85,3.3]})[g.id]??[2,4]
}
export function zoom53(g){
 const [a,b]=zoomGrenzen53(g)
 return a+(b-a)*(g.bau53?.zoom??+!!g.zoom)
}
export function verstelle53(g,schritte){
 if(!stufe53(g)||!Number.isFinite(schritte))return
 const b=g.bau53??={}
 b.zoom=clamp((b.zoom??+!!g.zoom)+schritte)
}
const bezeichnung=k=>k==='normal'?'Standard':loadName('metalstorm',k)
const strahl=['Rund','Quer','Hoch']
const zustand=b=>b?'an':'aus'
export function befehle(s,g){
 if(!g)return []
 const b=g.bau53??{},r=[],id=g.id
 if(schrot(id)&&id!=='judge')r.push(['bauForm','Schrotbild · '+strahl[b.form??0]])
 if(mitGurt53(id))r.push(['bauGurt','Gurtrucksack · '+zustand(b.gurt)])
 if(id==='gotthard')r.push(['bauImpuls',b.impuls?'Magnetimpuls → Geschoss':'Geschoss → Magnetimpuls'])
 if(id==='metalstorm'){
  for(let j=0;j<4;j++)r.push(['bauRohr'+j,'Lauf '+(j+1)+' · '+bezeichnung(b.rohre?.[j]??g.selected)])
  if(b.rohre)r.push(['bauSerie','Kassette · Standardbelegung'])
 }
 if(!luft(g)||!traeger53(id))return r
 r.push(['bauMess','Messvisier · '+zustand(b.mess)])
 if(g.support==='none'||g.support==='bipod')r.push(['bauStativ','Kantenstütze · '+zustand(b.stativ)])
 if(glas(g)){
  r.push(['bauSeite','45°-Visier · '+zustand(seitlich53(g))])
  if(g.optic!=='thermal')r.push(['bauHybrid','Wärmehybrid · '+zustand(b.waerme)])
  if(stufe53(g)){
   const n=zoom53(g).toFixed(1).replace('.',',')+'×'
   r.push(['bauPlus','Zoom + · '+n],['bauMinus','Zoom − · '+n])
  }
 }
 return r
}

// Eine neue Wahl tauscht nur die Patronen eines Laufs. Auch nach
// Teilentleerung bleibt der nächste Schuss am richtigen der vier Rohre.
function tausche(g,wahl){
 const r=roundsOf(g),saldo={}
 for(let j=0;j<r.length;j++){
  const k=wahl[(g.count+j)%4],alt=r[j]
  if(k===alt)continue
  saldo[alt]=(saldo[alt]||0)+1
  saldo[k]=(saldo[k]||0)-1
  r[j]=k
 }
 for(const [k,n] of Object.entries(saldo)){
  const rest=reserveOf(g,k)+n
  if(rest<0||rest>(bank(g,k)==='reserve'?120:limit(g.id,k)))return false
 }
 for(const [k,n] of Object.entries(saldo))addReserve(g,k,n)
 setRounds(g,r)
 return true
}
// Ein frisches Übungsexemplar übernimmt die Belegung als einen Tausch.
// Zwischenstufen beim Durchschalten dürfen keinen Vorrat verbrauchen.
export function uebertrageFeld53(g,feld){
 if(!feld)return true
 if(!teilGueltig53({id:g.id,bau53:feld}))return false
 const b={...feld}
 if(b.rohre){
  b.rohre=b.rohre.slice()
  if(!tausche(g,b.rohre))return false
 }
 if(!glas(g)||!luft(g)){
  delete b.seite
  delete b.zoom
  delete b.waerme
 }else if(g.optic==='side'&&b.seite!=null){
  g.zoom=+b.seite
  delete b.seite
 }
 if(!luft(g))delete b.mess
 if(!luft(g)||!['none','bipod'].includes(g.support))delete b.stativ
 if(g.optic==='thermal')delete b.waerme
 if(!['scope','variable','thermal'].includes(g.optic))delete b.zoom
 if(Object.keys(b).length)g.bau53=b
 return true
}
export function ladeMix53(g){
 const liste=roundsOf(g),plan=g.bau53.rohre
 for(let j=liste.length;j<capacity(g);j++){
  const k=plan[(g.count+j)%4]
  if(!reserveOf(g,k))break
  addReserve(g,k,-1)
  liste.push(k)
 }
 setRounds(g,liste)
}
export function gurtFolge53(g){
 if(!g.bau53?.gurt||!mitGurt53(g.id)||g.mag>=capacity(g)||!reserveOf(g,g.selected))return
 const k=g.selected
 addReserve(g,k,-1)
 if(k==='normal'&&!g.rounds)g.mag++
 else setRounds(g,[...roundsOf(g),k])
}
export function befehl(s,g,key,emit){
 const {w,t}=s
 const meldung=text=>emit({type:'hint',text,duration:1.35})
 if(w.slots[w.slot]!==g||!befehle(s,g).some(q=>q[0]===key))return false
 if(w.reload||w.outgoing||w.install||w.inspect||w.burst||w.ladung138!=null){
  meldung('Waffe zuerst bereitmachen');return false
 }
 const b={...g.bau53}
 switch(key){
 case 'bauForm': b.form=((b.form||0)+1)%3;break
 case 'bauImpuls': b.impuls=!b.impuls;break
 case 'bauMess': b.mess=!b.mess;break
 case 'bauHybrid': b.waerme=!b.waerme;break
 case 'bauStativ': b.stativ=!b.stativ;delete w.stand53;break
 case 'bauGurt': b.gurt=!b.gurt;break
 case 'bauSeite':
  if(g.optic==='side')g.zoom=1-g.zoom
  else b.seite=!b.seite
  w.optikAb=t;break
 case 'bauPlus':case 'bauMinus':
  verstelle53(g,key==='bauPlus'?.1:-.1);b.zoom=g.bau53.zoom;break
 case 'bauSerie':
  if(!tausche(g,Array(4).fill(g.selected))){meldung('Für den Tausch fehlt Platz oder Munition');return false}
  delete b.rohre;break
 default:{
  const i=Number(key.at(-1)),sorten=loadTypes(g.id)
  const plan=b.rohre?.slice()??Array(4).fill(g.selected),start=sorten.indexOf(plan[i])
  let gewechselt=false
  for(let j=1;j<sorten.length;j++){
   plan[i]=sorten[(j+start)%sorten.length]
   if(!reserveOf(g,plan[i])||!tausche(g,plan))continue
   gewechselt=true;break
  }
  if(!gewechselt){meldung('Kassette · Reserve oder Lagerplatz fehlt');return false}
  b.rohre=plan
 }
 }
 g.bau53=b
 w.buffer=-1
 emit({type:'mechanic',action:'mode',time:t,id:g.id,hand:'R'})
 const text=befehle(s,g).find(q=>q[0]===key)?.[1]??'Kassette · Standardbelegung'
 meldung(text)
 return true
}
export const stuetze53=g=>!!(g.bau53?.stativ&&luft(g)&&['none','bipod'].includes(g.support))
export const zweibein58=g=>g.support==='bipod'||g.support==='none'&&(
 g.id==='famas'&&!kitStufe(g)||g.id==='stgw57'&&g.gehaeuse==='none')
export function auflage53(s,g){
 const p=s.p
 if(!stuetze53(g)||p.motion||!p.ground||p.speed>.32||Math.abs(p.pitch)>.61)return
 if(s.practice&&s.probenKante)return s.probenKante
 if(!s.flags)return
 const a=eyes(p),v=vec(p.yaw)
 const r=wall(s,{...a,y:a.y-(p.crouch?.61:1.02)},v,1.28)
 const b=r.body
 if(!b||b.gate||b.floor||b.mat==='glass'||b.kind==='uebungsziel'||r.d<.14)return
 const top=b.high??b.y+b.h*.5
 if(!(top<a.y-.086&&top>=a.y-1.03)||wall(s,a,vec(p.yaw,p.pitch),r.d+.29).body)return
 return {x:r.at.x,y:top,z:r.at.z,yaw:p.yaw}
}
export function stuetzSchritt53(s,g,aim){
 const w=s.w,a=aim&&w.aim>.55&&auflage53(s,g)
 if(!a){delete w.stand53;return false}
 const alt=w.stand53
 if(alt&&Math.abs(angle(a.yaw-alt.yaw))<.29&&Math.hypot(a.x-alt.x,a.z-alt.z)<.32&&Math.abs(a.y-alt.y)<.07)return true
 w.stand53=a
 w.brace=0
 return true
}
export function teilGueltig53(g){
 const b=g?.bau53
 if(b===undefined)return true
 if(!b||typeof b!=='object'||Array.isArray(b))return false
 for(const [key,v] of Object.entries(b)){
  if(key==='rohre'){
   if(g.id!=='metalstorm'||!Array.isArray(v)||v.length!==4||!v.every(k=>loadTypes(g.id).includes(k)))return false
  }else if(key==='zoom'){
   if(!traeger53(g.id)||!Number.isFinite(v)||v<0||v>1)return false
  }else if(key==='form'){
   if(!schrot(g.id)||g.id==='judge'||![0,1,2].includes(v))return false
  }else if(typeof v!=='boolean'||!(key==='gurt'?mitGurt53(g.id):key==='impuls'?g.id==='gotthard':
      ['seite','mess','waerme','stativ'].includes(key)&&traeger53(g.id)))return false
 }
 return true
}
export function gueltig(s){
 const q=s.puls53
 if(q!==undefined&&(!q||![q.x,q.y,q.z,q.ab,q.r].every(Number.isFinite)||q.ab<0||q.ab>s.t||q.r<1||q.r>3.51))return false
 const a=s.w?.stand53
 if(a!==undefined&&(!a||![a.x,a.y,a.z,a.yaw].every(Number.isFinite)))return false
 return s.w.slots.every(teilGueltig53)
}
