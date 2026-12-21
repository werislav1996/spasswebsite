import {clear,dist,eyes,vec,wall,stand,sound} from './space.js'
import {floorAt} from './layout.js'
import {finds} from './nebenwege.js'
import {editions} from './extras.js'

import {voices} from './funk-texte.js'
export const commands=[
 ['vanCover','Vorfahren','Diana schiebt den Wagen in die Schusslinie und fährt nach dreizehn Sekunden zurück.','Diana'],
 ['sideExit','Nebenausgang','Diana öffnet das Personaltor zur Strasse nach Druckbeginn.','Diana'],
 ['signal','Bildschleife','Schalte Kameras und Suchlicht für 20 Sekunden aus.','Lara'],
 ['trace','Aufklären','Wachen im Umkreis von 24 Metern für acht Sekunden markieren.','Lara'],
 ['horn','Durchsage','Lara lockt die Wachen zum nächsten Lautsprecher in Blickrichtung.','Lara'],
 ['getCard','Tor öffnen','Ted löst den Riegel der Rollenannahme. Du kannst den Taster auch selber bedienen.','Ted'],
 ['coax','Ablenken','Ted pirscht sich an die anvisierte Stelle und ruft die Wachen.','Ted'],
 ['scent','Spur suchen','Ted weist dir den Weg zu einem übersehenen Fund.','Ted'],
 ['pet','Streicheln','Ted kommt zu dir und schnurrt. Bei Gefahr sucht er Deckung.','Ted']
]
const ready=(s,id)=>s.t>=(s.crew?.[id]??-60)
export function blocked(s,id){
 const c=s.crew||{},f=s.flags
 if(s.practice||s.duel)return 'Am Stand nicht verfügbar'
 if(!s.op&&!f.call)return 'Zuerst Diana am Tor rufen'
 if(['vanCover','sideExit'].includes(id)&&s.op)return 'Nur im Druckhaus'
 if(id==='vanCover'&&(s.stage!==1||s.legacyVan||s.armory!==5||s.t-s.vanAt<5.1))return 'Im Hof nach der Anfahrt'
 if(id==='sideExit'&&(!f.started||f.staff))return f.staff?'Tor bereits offen':'Nach dem Druckstart'
 if(id==='getCard'&&(s.op||f.remoteEntry||s.stage!==1))return 'Nur bei geschlossenem Rolltor'
 if(id==='signal'&&s.op)return 'Nur bei Werkskameras'
 if(['getCard','coax','pet','scent'].includes(id)&&s.op&&id!=='scent')return 'Ted wartet im Druckhaus'
 if(['getCard','pet','coax','scent'].includes(id)&&c.cat&&c.cat.until>s.t)return 'Ted ist unterwegs'
 if(id==='scent'&&!findSecret(s))return 'Alle Spuren gefunden'
 if(!ready(s,id))return 'Bereit in '+Math.ceil(c[id]-s.t)+' s'
 return ''
}
function findSecret(s){
 if(s.op){const p=editions[s.op]?.secret;return p&&!s.flags.secret?{x:p[0],y:p[1],z:p[2]}:null}
 return finds.filter(q=>!s.flags[q.key]).sort((a,b)=>dist(s.p,a)-dist(s.p,b))[0]
}
function say(emit,key,pos){const [speaker,text]=voices[key];emit({type:'say',key,text,speaker,pos,interrupt:true})}
function aimPoint(s,r){
 const p=s.p,a=eyes(p),v=vec(p.yaw),d=Math.min(r,wall(s,a,v,r).d-.55)
 for(let n=d;n>.48;n-=.32){
  const x=a.x+n*v.x,z=a.z+n*v.z,y=floorAt(x,z,p.y,s)
  if(Math.abs(y-p.y)<.56&&stand(s,x,y,z,.17,.46)&&clear(s,{x:p.x,y:p.y+.3,z:p.z},{x,y:y+.3,z},.12))return {x,y,z}
 }
 return {x:p.x,y:p.y,z:p.z}
}
export function command(s,id,emit){
 if(!commands.some(q=>q[0]===id)||blocked(s,id))return false
 const c=s.crew??={},t=s.t,p=s.p
 c[id]=t+({vanCover:22,sideExit:1,signal:42,trace:24,horn:17,coax:12,pet:5,getCard:7,scent:9}[id])
 if(id==='vanCover'){c.driveAt=t;sound(emit,'reverseGear',[25,1,46])}
 if(id==='sideExit'){s.flags.staff=true;c.gateAt=t;sound(emit,'gateOpen',[102,1,66])}
 if(id==='signal'){c.blindUntil=t+20;sound(emit,'switch')}
 if(id==='trace')c.scoutUntil=t+8
 if(id==='horn'){c.source=aimPoint(s,15);c.divertUntil=t+6;c.soundAt=t}
 if(id==='scent'){const q=findSecret(s);c.clue={x:q.x,y:q.y,z:q.z};c.clueUntil=t+16;sound(emit,'tedCall',p)}
 if(['getCard','pet','coax','scent'].includes(id)&&!s.op){
  const origin=aimPoint(s,.78),goal=aimPoint(s,id==='coax'?6:id==='pet'?1.1:3.8)
  c.cat={kind:id,start:t,until:t+(id==='getCard'?5.4:4.8),origin,goal}
  if(id==='getCard'){c.cat.origin={x:18.73,y:0,z:34.74};c.cat.goal={x:19.75,y:0,z:32.94}}
  sound(emit,id==='pet'?'purr':'tedCall',origin)
 }
 say(emit,id,id==='horn'?c.source:undefined)
 emit({type:'motif',name:commands.find(q=>q[0]===id)[3]})
 return true
}
export function tickRadio(s,emit,notice){
 const c=s.crew,t=s.t
 if(!c)return
 const a=c.cat
 if(a){
  const age=t-a.start
  if(t>=a.until)delete c.cat
  else if(!a.abort&&s.p.hurt>=a.start&&age>.3&&a.kind!=='getCard'){
   a.abort=t;a.until=t+.55;c.divertUntil=t;say(emit,'retreat')
  }else if(!a.abort&&!a.done&&age>1.68){
   a.done=true
   if(a.kind==='coax'){c.source=a.goal;c.divertUntil=t+4;sound(emit,'tedCall',c.source);notice(s,c.source,16,true)}
   if(a.kind==='pet')sound(emit,'purr',a.goal)
  }
  if(a.kind==='getCard'&&age>=3.9&&!s.flags.remoteEntry&&!s.flags.entry&&!a.abort){
   s.flags.remoteEntry=true;s.remoteEntryAt=t;sound(emit,'door',[20,1,32]);say(emit,'courier')
   emit({type:'hint',text:'General Ted · Rollenannahme offen'})
  }
 }
 if(c.soundAt!=null&&t>=c.soundAt){notice(s,c.source,19,true);delete c.soundAt}
}
export function validCrew(s){
 const c=s.crew
 if(c==null)return true
 if(typeof c!=='object'||Array.isArray(c))return false
 const point=v=>v&&[v.x,v.y,v.z].every(x=>Number.isFinite(x)&&Math.abs(x)<=150)
 for(const [key,v] of Object.entries(c)){
  if(key==='cat'){
   if(!v||!point(v.origin)||!point(v.goal)||!Number.isFinite(v.start)||!Number.isFinite(v.until)||!['pet','coax','getCard','scent'].includes(v.kind))return false
  }else if(['clue','source'].includes(key)){if(!point(v))return false}
  else if(!Number.isFinite(v))return false
 }
 return !(c.divertUntil>s.t&&!point(c.source)||c.clueUntil>s.t&&!point(c.clue))
}
