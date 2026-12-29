import {GUNS,select} from './weapons.js'
import {fitsSlot} from './ausruestung.js'
import {eyes,len,clear,sound} from './space.js'
import {schild53} from './platte53.js'
import {zielpunkt} from './spezial136.js'
import {serie53} from './salve53.js'

const gruppen=['Alle','A','B','C'],ordnung=['Markierfolge','Rückwärts','Links nach rechts','Nächste zuerst']
const pistole=g=>g&&fitsSlot(g.id,0)&&!fitsSlot(g.id,1)&&!g.akimbo&&!['dual','blade','throwing','tomahawk','taser'].includes(g.id)
const draht=(s,q)=>{const e=s.enemies[q.id];return e&&e.hp>0&&!e.ko&&q.generation===(e.generation??0)&&q.bis>s.t&&len(s.p,e)<11.3&&clear(s,eyes(s.p),eyes(e),.06)?e:null}
const fahrzeug=(s,q)=>q?.bis>s.t&&q.wagen!=null&&zielpunkt(s,q)
const melden=(emit,text)=>emit({type:'hint',text,duration:1.5})
export function befehle(s,g){
 const w=s.w,sp=w.slots[0],liste=[]
 if(schild53(w))liste.push(['platteAus','Schild zurücknehmen'])
 if(g.id==='shield'&&!g.abgestellt138)liste.push(['platteAn',pistole(sp)?'Mit '+GUNS[sp.id].name+' führen':'Einzelne Pistole auf Platz 3 erforderlich'])
 if(g.id==='sticky'){
  liste.push(['gruppe','Gecko · '+gruppen[g.gruppe53||0]],['zeit','Verzögerung · '+(g.zeit53||0)+' s'])
  for(let j=1;j<=3;j++){
   const n=s.haft120?.filter(q=>q.gruppe53===j&&q.zuendzeit53==null).length
   if(n)liste.push(['gruppe'+j,gruppen[j]+' zünden · '+n])
  }
 }
 if(g.id==='chronos')liste.push(['folge','Reihenfolge · '+ordnung[g.ordnung53||0]],['intervall',g.intervall53?'Einzeln · '+g.intervall53+' s':'Gleichzeitig'])
 if(g.id==='mortar')liste.push(['paar',w.salvenziel53?'Folgeschuss abbrechen':g.paar53?'Doppelschlag ✓':'Doppelschlag aktivieren'])
 if(g.id==='taser'){
  for(const q of s.draht53||[])if(draht(s,q))liste.push(['puls'+q.fach,'Kartusche '+q.fach+' · Folgeimpuls'])
  if(s.draht53?.length)liste.push(['trennen','Kabel lösen'])
 }
 if(g.id==='javelin'){
  if(w.sucher136?.wagen!=null&&w.sucher136.fortschritt===1)liste.push(['anker','Fahrzeug speichern'])
  for(const q of s.wagen53||[]){
   const p=fahrzeug(s,q)
   if(p)liste.push(['wagen'+q.wagen,(s.peil142?.wagen===q.wagen&&s.peil142.system==='javelin'?'✓ ':'')+q.titel+' · '+Math.round(len(p,s.p))+' m'])
  }
  if(s.wagen53?.length)liste.push(['loeschen','Fahrzeugspeicher löschen'])
 }
 return liste
}
export function befehl(s,g,key,emit){
 const {w,t}=s
 if(key==='platteAn'){
  if(!pistole(w.slots[0]))return melden(emit,'Einzelne Pistole auf Platz 3 wählen')
  const j=w.slot
  if(select(w,0,t)){w.schild53=j;melden(emit,'Schild · '+GUNS[w.slots[0].id].name+' aus dem Holster')}
  return
 }
 if(key==='platteAus'){const j=w.schild53;delete w.schild53;select(w,j,t);return}
 if(key==='gruppe'){
  g.gruppe53=((g.gruppe53||0)+1)%4;w.wahl138=0
  melden(emit,'Gecko · '+gruppen[g.gruppe53])
 }else if(key==='zeit')g.zeit53=({0:.5,.5:1,1:2,2:4,4:0})[g.zeit53||0]
 else if(key.startsWith('gruppe'))zuenden53(s,Number(key.at(-1)),emit)
 else if(key==='folge')g.ordnung53=((g.ordnung53||0)+1)%4
 else if(key==='intervall')g.intervall53=({0:.18,.18:.32,.32:0})[g.intervall53||0]
 else if(key==='paar'){
  if(w.salvenziel53){delete w.salvenziel53;g.paar53=false}
  else g.paar53=!g.paar53
  melden(emit,g.paar53?'Doppelschlag · Boden anvisieren und stehen bleiben':'Einzelfeuer')
 }else if(key==='trennen')delete s.draht53
 else if(key.startsWith('puls')){
  const q=s.draht53?.find(k=>k.fach===Number(key.at(-1)))
  if(q&&draht(s,q))q.puls=true
 }else if(key==='anker')speichern53(s,w.sucher136,emit)
 else if(key==='loeschen'){
  if(s.wagen53?.some(q=>q.wagen===s.peil142?.wagen)&&s.peil142?.system==='javelin')delete s.peil142
  delete s.wagen53
 }else if(key.startsWith('wagen')){
  const q=s.wagen53?.find(k=>'wagen'+k.wagen===key)
  if(q&&fahrzeug(s,q)){s.peil142={wagen:q.wagen,bis:q.bis,p:fahrzeug(s,q),system:'javelin',lokal53:true,stabil:q.stabil};melden(emit,'Javelin · '+q.titel)}
 }
 emit({type:'mechanic',time:t,id:g.id,action:'mode',hand:'R'})
}
export function speichern53(s,z,emit){
 const a=(s.wagen53||[]).filter(q=>fahrzeug(s,q)&&q.wagen!==z.wagen)
 const obj=(s.schwer142?.wagen??s.sw?.konvoi??s.hof?.wagen)?.find(v=>v.id===z.wagen)
 if(!obj?.hp)return
 const titel=({heli:'Helikopter',apc:'Transporter',boat:'Boot',tank:'Panzer'})[obj.kind]||'Fahrzeug'
 s.wagen53=[...a,{wagen:z.wagen,bis:s.t+24,titel,stabil:z.stabil===1}].slice(-4)
 melden(emit,'Javelin · '+titel+' gespeichert · '+s.wagen53.length+'/4')
}
export function zuenden53(s,n,emit){
 let i=0
 const zeit=s.w.slots[s.w.slot]?.zeit53||0
 for(const q of s.haft120||[])if((!n||q.gruppe53===n)&&q.zuendzeit53==null){
  q.zuendzeit53=s.t+zeit*(++i)
 }
 melden(emit,i?'Gecko · '+gruppen[n]+' · '+i+(zeit?' in Folge':' gleichzeitig'):'Keine freien Ladungen in '+gruppen[n])
}
export function verbindung53(s,e,at,emit,fach){
 const q={id:e.id,generation:e.generation??0,bis:s.t+7,fach,hoehe:Math.min(1.8,Math.max(.32,at.y-e.y))}
 e.stun=Math.max(e.stun,s.t+2.5);e.wind=0;e.aim=null;e.burstLeft=0
 s.draht53=[...(s.draht53||[]).filter(k=>k.fach!==fach),q]
 melden(emit,'Kontakt '+fach+' · B Folgeimpuls')
}
export function kabelSchritt53(s,emit,injure){
 if(s.wagen53?.length)s.wagen53=s.wagen53.filter(q=>fahrzeug(s,q))
 if(!s.draht53?.length)return
 const w=s.w
 if(w.slots[w.slot]?.id!=='taser'||w.reload){delete s.draht53;return}
 s.draht53=s.draht53.filter(q=>{
  const e=draht(s,q)
  if(!e||!q.puls)return !!e
  const at={x:e.x,y:e.y+q.hoehe,z:e.z},origin=eyes(s.p)
  sound(emit,'shortCircuit',at);emit({type:'contacts',origin,pos:at})
  injure(s,e,0,at,'taser',emit,{owner:'player',ko:true,source:origin})
  if(e.ko){e.electricAt=s.t;e.walk=e.push=0;e.fallStyle='grip'}
  return false
 })
}
export function gueltig(s){
 const {w,t}=s
 if(w.schild53!==undefined&&(![1,2].includes(w.schild53)||!schild53(w)||!pistole(w.slots[0])))return false
 if(s.enemies.some(e=>e.druck53&&(!Number.isFinite(e.druck53.wert)||e.druck53.wert<0||e.druck53.wert>3||
  !(e.druck53.am>=0&&e.druck53.am<=t+.001&&e.druck53.bis<=t+.8&&e.druck53.naechste<=t+1.461)||
  e.druck53.richtung&&!['x','y','z'].every(k=>Number.isFinite(e.druck53.richtung[k])))))return false
 if(w.salvenziel53&&!serie53(s))return false
 for(const g of w.slots)if(g){
  if(g.gruppe53!=null&&(g.id!=='sticky'||![0,1,2,3].includes(g.gruppe53)))return false
  if(g.zeit53!=null&&(g.id!=='sticky'||![0,.5,1,2,4].includes(g.zeit53)))return false
  if(g.intervall53!=null&&(g.id!=='chronos'||![0,.18,.32].includes(g.intervall53)))return false
  if(g.ordnung53!=null&&(g.id!=='chronos'||![0,1,2,3].includes(g.ordnung53)))return false
  if(g.paar53!==undefined&&(g.id!=='mortar'||typeof g.paar53!=='boolean'))return false
 }
 if(s.haft120?.some(q=>q.gruppe53!=null&&![1,2,3].includes(q.gruppe53)||q.zuendzeit53!=null&&!(q.zuendzeit53>=0&&q.zuendzeit53<=t+24.01)))return false
 if(s.draht53!==undefined&&(!Array.isArray(s.draht53)||s.draht53.length>2||new Set(s.draht53.map(k=>k.fach)).size!==s.draht53.length||
   s.draht53.some(q=>![1,2].includes(q.fach)||!Number.isInteger(q.id)||!s.enemies[q.id]||!(q.bis>=0&&q.bis<=t+7.01&&q.hoehe>=.32&&q.hoehe<=1.8))))return false
 if(s.wagen53!==undefined&&(!Array.isArray(s.wagen53)||s.wagen53.length>4||
   s.wagen53.some(q=>typeof q.stabil!=='boolean'||typeof q.titel!=='string'||!(q.bis>=0&&q.bis<=t+24.01)||!(s.schwer142?.wagen??s.sw?.konvoi??s.hof?.wagen)?.some(v=>v.id===q.wagen))))return false
 return true
}
