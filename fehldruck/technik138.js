// Zusätzliche Handgriffe benutzen die gleiche T-Taste und den gleichen
// kurzen Touch wie ein Unterlauf. B bleibt für den normalen Bediengriff.
import {bestandAnlagen142} from './installation142.js'
import {add,angle,clamp,clear,dist,eyes,len,move,smokeFree,stand,vec,wall} from './space.js'
import {floorAt} from './layout.js'
import {anker} from './mechanik136.js'
import {zug136} from './arsenal136.js'
import {ladeDauer138,kuehlDauer138} from './arsenal138.js'
import {aktiv} from './schwer.js'
import {oeffnen} from './swiss-wege.js'

const ort=p=>({x:p.x,y:p.y,z:p.z})
const hinweis=(emit,text)=>emit({type:'hint',text,duration:1.45})
const klack=(s,id,action,emit)=>emit({type:'mechanic',id,action,time:s.t,hand:'R'})
const waffe=s=>s.w.slots[s.w.slot]
const waerme=(g,t)=>Math.max(0,(g.heat||0)-Math.max(0,t-(g.heatedAt??t))*.125)
const mg=id=>['mg42','pkm','m2'].includes(id)
const punkt=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z+(b.z-a.z)*u})
const nah=(a,b,r=1.6)=>len(a,b)<r
const ende=(s,seil=s.bahn138)=>seil&&(nah(s.p,seil.a)?seil.a:nah(s.p,seil.b)?seil.b:null)
import {koepfe as bolzen,wechseln53,bolzenort53,auswertung53} from './umwelt53.js'
import {ablauf53} from './steg53.js'
export const leistung138=(g,w,t)=>w.ladung138==null?0:clamp((t-w.ladung138)/ladeDauer138(g))
export const elektromagnet=(schaden,u)=>Math.max(1,Math.round(schaden*(.31+.99*u*u)))
export function aufladen138(s,g,i,run,emit){
 const {w,t}=s
 if(!g.mag||w.reload||run||i.reload||i.cancel||i.inputLocked||w.inspect||w.outgoing||i.alt||w.triggerLock||t+1e-7<Math.max(g.fireAt,w.ready)){
  delete w.ladung138;return i
 }
 if(i.fire&&(s.flags||s.practice)){
  if(w.ladung138==null){w.ladung138=t;klack(s,g.id,'string',emit)}
  w.buffer=-1;w.held=false
  return null
 }
 if(w.ladung138!=null){
  w.abgabe138=leistung138(g,w,t)
  delete w.ladung138
  return {...i,pressed:true}
 }
 return i
}
export function impuls138(s,g,shot,emit){
 const {w,t}=s,u=w.abgabe138??0
 delete w.abgabe138
 shot.energie138=u
 shot.damage=elektromagnet(shot.damage,u)
 g.heat=u;g.heatedAt=t
 if(u>=1){
  g.pause138=t+kuehlDauer138(g)
  hinweis(emit,'Gotthard · Spulen kühlen')
  klack(s,g.id,'ventil',emit)
 }else delete g.pause138
}

// Eine Fahrt beginnt erst nach einer freien Hand- und Körperprobe über
// die ganze Strecke. Bewegliche Türen werden während der Fahrt neu geprüft.
function frei(s,a,b){
 const d=len(a,b)
 if(d<2||d>43||Math.abs(a.y-b.y)>6.5)return false
 const n=Math.ceil(d/.23)
 for(let j=0;j<=n;j++){
  const p=punkt(a,b,j/n)
  if(!stand(s,p.x,p.y,p.z,.33,1.77))return false
 }
 return clear(s,add(a,{x:0,y:1.66,z:0}),add(b,{x:0,y:1.66,z:0}))
}
function spannen(s,a,b,emit){
 if(!a||!b||!frei(s,a,b)){hinweis(emit,'Seil · kein freier Weg');return}
 s.bahn138={a:ort(a),b:ort(b)}
 hinweis(emit,'Seil gespannt · T an einem Ende zum Fahren')
 klack(s,waffe(s).id,'haken',emit)
}
function einsteigen(s,e,emit){
 const {a,b}=s.bahn138,ziel=e===a?b:a
 if(!s.p.ground||s.p.motion||!frei(s,s.p,ziel)){hinweis(emit,'Fahrweg blockiert');return}
 s.fahrt138={von:ort(s.p),nach:ort(ziel),weg:0}
 klack(s,waffe(s).id,'haken',emit)
}
export function bewegung138(s,i,dt,emit){
 const r=s.fahrt138,p=s.p
 if(!r)return i
 const abbruch=i.cancel||i.alt||i.jump||s.transit||s.sw?.seat||!p.hp||p.motion
 const d=len(r.von,r.nach)
 r.weg=Math.min(d,r.weg+dt*12)
 const q=punkt(r.von,r.nach,r.weg/d)
 if(abbruch||len(q,p)>.6||!stand(s,q.x,q.y,q.z,.33,1.77)){
  delete s.fahrt138
  hinweis(emit,abbruch?'Seil gelöst':'Fahrweg blockiert')
 }else{
  Object.assign(p,q,{vy:0,ground:r.weg>=d,speed:0})
  if(p.ground){delete s.fahrt138;klack(s,waffe(s).id,'loesen',emit)}
 }
 return {...i,x:0,z:0,jump:false,alt:false,sprint:false,under:false,crouch:false,diveTap:false,use:false}
}

export function zusatzText138(s,g){
 const {w,t}=s,id=g.id
 if(s.fahrt138||w.seil136||s.boden138?.dienst==='hand'||s.drohne136||s.monitor138||s.kamera136!=null)return
 if(id==='steinwaechter')return g.stand142?'Einpacken':'Aufstellen'
 if(mg(id)&&waerme(g,t)>.44)return 'Laufwechsel'
 if(id==='shield')return g.abgestellt138?'Einpacken':'Abstellen'
 if(id==='gaemse')return ende(s)&&w.aim<.45?'Mitfahren':'Seil spannen'
 if(id==='luchs')return ende(s)&&w.bolzen138===2&&w.aim<.45?'Mitfahren':bolzen[((w.bolzen138||0)+1)%4]
 if(id==='harpoon')return w.koppel138?'Einzeln':'Verbinden'
 if(id==='sticky')return 'Zünder wählen'
}
export function zuender138(s){
 const w=s.w,idx=w.wahl138||0
 if(idx===-2)return 'Lichtschranke'
 if(idx===-1)return 'Näherung'
 if(idx>0&&idx<=(s.haft120?.length||0))return 'Ladung '+idx
 return ['Alle','Gruppe A','Gruppe B','Gruppe C'][w.slots[w.slot]?.gruppe53||0]
}
function schild(s,g,emit){
 const {w,p,t}=s
 if(g.abgestellt138){
  if(!s.schild138||!nah(p,s.schild138,2.2)){hinweis(emit,'Zum Schild gehen');return}
  delete g.abgestellt138;delete s.schild138
 }else{
  const a=add(p,vec(p.yaw),1.03)
  a.y=floorAt(a.x,a.z,p.y,s)
  if(s.schild138||!p.ground||p.motion||Math.abs(a.y-p.y)>.2||
   !stand(s,a.x,a.y,a.z,.68,1.4)||!clear(s,eyes(p),{...a,y:a.y+.55})||
   s.enemies.some(e=>e.hp&&dist(a,e)<.9&&Math.abs(e.y-a.y)<1.6)){
   hinweis(emit,'Schild · freie Standfläche suchen');return
  }
  g.abgestellt138=true;g.alt=false
  s.schild138={...a,yaw:p.yaw,glas142:g.glas142||0}
 }
 w.stellen138=t;w.ready=t+.45
 klack(s,g.id,'lock',emit)
 hinweis(emit,g.abgestellt138?'Schild steht · T zum Einpacken':'Schild aufgenommen')
}

export function handgriff138(s,g,i,emit){
 const {w,t}=s,id=g.id,r=w.lauf138
 if(g.abgestellt138&&!s.schild138)delete g.abgestellt138
 if(w.stellen138!=null&&t-w.stellen138>.45)delete w.stellen138
 if(w.ziehen138!=null&&t-w.ziehen138>.42)delete w.ziehen138
 if(r){
  if(id!==r.id||w.outgoing||w.install||i.cancel||i.inputLocked||!s.p.hp)delete w.lauf138
  else if(t<r.start+r.dauer){
   if(!r.frei&&t-r.start>r.dauer*.44){r.frei=true;klack(s,id,'out',emit)}
   return true
  }else{
   g.heat=0;g.heatedAt=t;delete w.lauf138
   klack(s,id,'lock',emit);hinweis(emit,'Kalter Lauf eingerastet')
  }
 }
 if(!s.flags||w.outgoing||w.install||w.reload||w.inspect||i.cancel||i.inputLocked||s.transit||s.sw?.seat)return false
 if(id==='luchs'&&i.alt&&s.linse138&&w.bolzen138===1){
  s.monitor138=true;w.buffer=-1;return true
 }
 if(id==='shield'&&g.abgestellt138&&i.alt){
  const a=s.schild138
  if(!nah(s.p,a,2.22)){hinweis(emit,'Zum Schild gehen');return true}
  if(!a.breit142)for(const i of [-1,1]){
   const b=add(a,vec(a.yaw+Math.PI/2),i*.83)
   if(!stand(s,b.x,b.y,b.z,.19,1.32)||[s.p,...s.enemies].some(e=>e.hp&&dist(e,b)<.57&&Math.abs(e.y-b.y)<1.4)){
    hinweis(emit,'Seitenteil blockiert');return true
   }
  }
  a.breit142=!a.breit142;klack(s,id,'lock',emit);hinweis(emit,a.breit142?'Flanken geschützt':'Flanken eingeklappt')
  return true
 }
 if(!i.under||g.under||!zusatzText138(s,g))return false
 if(t<w.ready&&!mg(id))return true
 w.buffer=-1
 if(mg(id)){
  const dauer=id==='m2'?1.9:id==='pkm'?1.68:1.28
  w.lauf138={id,start:t,dauer};w.ready=t+dauer
  klack(s,id,'unlatch',emit)
 }else if(id==='shield')schild(s,g,emit)
 else if(id==='gaemse'||id==='luchs'){
  const e=ende(s)
  if(e&&w.aim<.45&&(id==='gaemse'||w.bolzen138===2))einsteigen(s,e,emit)
  else if(id==='gaemse'){
   const a=s.p.ground&&!s.p.motion&&anker(s,eyes(s.p),vec(s.p.yaw,s.p.pitch),zug136(g).weite,0)
   spannen(s,s.p,a?.nach,emit)
  }else{
   w.bolzen138=((w.bolzen138||0)+1)%4
   hinweis(emit,'Luchs · '+bolzen[w.bolzen138]+(w.bolzen138?' · Normalbolzen':''))
  }
 }else if(id==='harpoon'){
  w.koppel138=!w.koppel138
  delete s.haken138
  hinweis(emit,w.koppel138?'Harpune · zwei Ziele verbinden':'Harpune · einzeln')
 }else if(id==='sticky'){
  const n=s.haft120?.length||0,alt=w.wahl138||0
  w.wahl138=alt>=n?-1:alt===-1&&n>=2?-2:alt===-2?0:alt+1
  if(w.wahl138===-2){
   const [a,b]=s.haft120.slice(-2)
   if(len(a,b)>.42&&len(a,b)<=24&&clear(s,a,b,.09)){
    s.laserpaar142={a:a.serial,b:b.serial,ab:s.t+.8}
   }else{w.wahl138=0;hinweis(emit,'Sichtlinie zwischen zwei Ladungen fehlt');return true}
  }
  hinweis(emit,'Gecko · '+zuender138(s))
 }
 return true
}

export function linsenbild(s){
 if(!s.monitor138||!s.linse138||!s.p.hp||s.sw?.seat||waffe(s)?.id!=='luchs')return
 return {...s.linse138,art:'bolzen',fov:82}
}
export function linsensteuerung(s,i){
 if(!s.monitor138)return i
 if(!linsenbild(s)||i.cancel||i.alt||i.reload||i.slot!=null||i.wheel){
  delete s.monitor138;return {slot:i.slot,wheel:i.wheel,inputLocked:true}
 }
 if(i.under||i.pressed)wechseln53(s)
 const q=s.linse138
 q.yaw=angle(q.yaw+(i.dx||0));q.pitch=clamp(q.pitch+(i.dy||0),-1.46,1.46)
 return {inputLocked:true}
}
export function zubehoerFlug(s,a,start){
 if(a.id==='luchs'&&a.load==='normal'&&s.w.bolzen138){
  start.bolzen138=s.w.bolzen138
  if(s.w.bolzen138===2&&s.p.ground)start.start138=ort(s.p)
 }
 if(a.id==='harpoon'&&s.w.koppel138)start.koppel138=true
 if(a.id==='taser')start.fach53=s.w.slots[s.w.slot]?.mag===1?1:2
 if(a.id==='sticky'&&!s.w.wahl138&&s.w.slots[s.w.slot]?.gruppe53)start.gruppe53=s.w.slots[s.w.slot].gruppe53
 if(a.id==='sticky'&&s.w.wahl138===-1)start.nah138=true
}
export function bolzentreffer(s,q,hit,v,emit){
 if(!q?.bolzen138||!hit.body||hit.body.gate||hit.body.fahrzeug||hit.body.dynamic||hit.body.door!=null)return false
 if(q.bolzen138===1||q.bolzen138===3){
  const pos=add(hit.at,v,-Math.min(.11,hit.d*.96))
  bolzenort53(s,{...pos,yaw:Math.atan2(-v.x,v.z),pitch:clamp(-Math.asin(v.y),-1.4,1.4)},q.bolzen138===3,emit)
 }else{
  const b=add(hit.at,v,-.7)
  b.y=floorAt(b.x,b.z,b.y+.36,s)
  spannen(s,q.start138,b,emit)
 }
 return true
}
export function verbinde138(s,q,hit,emit){
 if(!q?.koppel138||!hit.body&&!hit.victim)return false
 const e=hit.victim
 const a={...ort(hit.side??hit.at),...(e?{id:e.id,generation:e.generation??0}:{}),
   ...(hit.body?.fahrzeug?{wagen:hit.body.fahrzeug}:{})}
 // Lose Gegenstände bleiben identifizierbar, auch wenn zuvor eine
 // andere Waffe aus dem Bodeninventar genommen wurde.
 if(!e&&!a.wagen){
  const obj=s.abgelegt142?.find(q=>dist(q,a)<.51&&Math.abs(a.y-q.y)<.38)
  if(obj)a.fund142=obj.gun.id
  else if(!hit.body?.floor&&!hit.body?.dynamic&&hit.body?.door==null)a.wand142=true
 }
 if(!s.haken138){
  s.haken138=a;hinweis(emit,'Erster Anker · zweites Ziel treffen')
 }else{
  const b=s.haken138;delete s.haken138
  if(len(a,b)>55||len(a,b)<.65||e&&e.id===b.id||!clear(s,a,b,.12,false,a.wagen??b.wagen)){
   hinweis(emit,'Seilweg blockiert');return true
  }
  s.band138={a,b,bis:s.t+12}
  klack(s,'harpoon','lock',emit)
 }
 return true
}
function punktAmZiel(s,a){
 if(a.fund142){
  const q=s.abgelegt142?.find(q=>q.gun.id===a.fund142&&dist(q,a)<.62)
  if(!q)return false
  Object.assign(a,ort(q));a.y+=.12
 }else if(a.id!=null){
  const e=s.enemies[a.id]
  if(!e||(e.generation??0)!==a.generation)return false
  Object.assign(a,{x:e.x,y:e.y+(e.hp?1.04:.22),z:e.z})
 }else if(a.wagen!=null){
  const v=s.sw?.konvoi?.find(v=>v.id===a.wagen)??s.hof?.wagen?.find(v=>v.id===a.wagen)
  if(!v||!v.hp)return false
  Object.assign(a,{x:v.x,y:(v.y||0)+.8,z:v.z})
 }
 return true
}
export function schritt138(s,dt,emit=()=>{}){
 ablauf53(s)
 auswertung53(s,emit)
 const q=s.band138
 if(s.haken138&&!punktAmZiel(s,s.haken138))delete s.haken138
 if(q){
  const {a,b}=q
  if(q.bis<=s.t||!punktAmZiel(s,a)||!punktAmZiel(s,b)||len(a,b)>56||
   !clear(s,a,b,.12,false,a.wagen??b.wagen)){delete s.band138;return}
  const kraft=[0,.42,1,1.75][s.kraft53??2]
  if(!kraft)return
  for(const [von,nach] of [[a,b],[b,a]]){
   const e=s.enemies[von.id],d=dist(von,nach)
   if(von.fund142){
    const fund=s.abgelegt142?.find(q=>q.gun.id===von.fund142&&dist(q,von)<.62)
    if(fund&&d>.22&&Math.abs(von.y-nach.y)<2.6){
     const k=Math.min(dt*7*kraft,d-.22)/d
     move(s,fund,(nach.x-von.x)*k,(nach.z-von.z)*k,.13)
    }
    continue
   }
   if(!e||!aktiv(s,e)||e.kind==='boss'||Math.abs(von.y-nach.y)>3)continue
   const ab=nach.wand142?.37:1.36
   if(nach.wand142&&d<.82){
    e.route=[];e.wind=e.burstLeft=0;e.aim=null
    e.stun=Math.max(e.stun||0,s.t+.24)
   }
   if(d<=ab+.01)continue
   const k=Math.min(dt*4.3*kraft,d-ab)/d
   move(s,e,(nach.x-von.x)*k,(nach.z-von.z)*k,.33)
   e.route=[];e.stun=Math.max(e.stun||0,s.t+.23);e.wind=e.burstLeft=0;e.aim=null
  }
 }
}
import {fuehren53} from './schnitt53.js'
export function trennen138(s,hit,a,emit,impact){
 const b=hit.body
 if(!b||b.gate||b.requires||b.sicherung||b.fahrzeug||b.auslage||b.floor)return false
 const tuer=b.door!=null&&s.sw
 const holz=b.mat==='wood'&&b.damageId
 if(!tuer&&(!holz||b.protectedBy||b.brand))return false
 if(tuer&&b.mat!=='wood'&&!b.storm&&s.sw.n!==4)return false
 const key=tuer?'t'+b.door:'d'+b.damageId
 let r=s.schnitt138
 if(!r||r.key!==key||s.t-r.zeit>.28)r=s.schnitt138={key,zeit:s.t,n:0}
 r.zeit=s.t;r.n++;r.ort=ort(hit.side||hit.at)
 emit({type:'impact',id:'saw',mat:'wood',pos:hit.at,force:3})
 if(fuehren53(s,r,hit,emit)||r.n<6)return true
 delete s.schnitt138
 if(tuer){
  if(!oeffnen(s,b.door,emit,'normal'))return true
  if(b.damageId&&!b.protectedBy)impact(s,hit,{...a,staerke:2},emit,true)
 }else impact(s,hit,{...a,staerke:2},emit,true)
 const teile=s.spaene142??=[]
 if(teile.length>=4)teile.shift()
 teile.push({...r.ort,start:s.t,boden:s.p.y})
 hinweis(emit,'Durchtrennt')
 return true
}

// Nur Koordinaten und Referenzen speichern, niemals eine zweite Gegner-
// oder Inventarkopie. Kein altes Save muss eines der Zusatzfelder haben.
import {bestand142} from './feld142.js'
export function bestand138(s,xyz){
 if(!bestand142(s,xyz))return false
 if(!bestandAnlagen142(s))return false
 const {w,t}=s,g=waffe(s),r=w.lauf138,b=s.bahn138,f=s.fahrt138
 const ok=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi
 const zeit=n=>ok(n,0,t+.01)
 const pos=p=>!!p&&!!xyz(p)
 const ankerOK=q=>pos(q)&&(q.id===undefined||Number.isInteger(q.id)&&s.enemies[q.id]&&
  Number.isInteger(q.generation)&&ok(q.generation,0,s.enemies[q.id].generation??0))&&
  (q.wagen==null||[...(s.sw?.konvoi||[]),...(s.hof?.wagen||[])].some(v=>v.id===q.wagen))
 if(w.ladung138!==undefined&&(g.id!=='gotthard'||!zeit(w.ladung138))||
  w.abgabe138!==undefined&&!ok(w.abgabe138,0,1)||
  w.bolzen138!==undefined&&![0,1,2,3].includes(w.bolzen138)||
  w.wahl138!==undefined&&(!Number.isInteger(w.wahl138)||!ok(w.wahl138,-2,6))||
  w.koppel138!==undefined&&typeof w.koppel138!=='boolean'||
  [w.stellen138,w.ziehen138].some(n=>n!==undefined&&!zeit(n)))return false
 if(r!==undefined&&(!r||r.id!==g.id||!mg(r.id)||!zeit(r.start)||
  r.dauer!==({mg42:1.28,pkm:1.68,m2:1.9})[g.id]||r.frei!==undefined&&r.frei!==true))return false
 if(s.schild138!==undefined&&(!pos(s.schild138)||!Number.isFinite(s.schild138.yaw)))return false
 if(b!==undefined&&(!b||!pos(b.a)||!pos(b.b)||!ok(len(b.a,b.b),2,43)))return false
 if(f!==undefined&&(!b||!f||!pos(f.von)||!pos(f.nach)||!ok(len(f.von,f.nach),2,43)||
  !ok(f.weg,0,len(f.von,f.nach))||!nah(f.nach,b.a,.01)&&!nah(f.nach,b.b,.01)||
  !nah(s.p,punkt(f.von,f.nach,f.weg/len(f.von,f.nach)),.15)))return false
 if(s.linse138!==undefined&&(!pos(s.linse138)||!Number.isFinite(s.linse138.yaw)||!ok(s.linse138.pitch,-1.5,1.5))||
    s.monitor138!==undefined&&(s.monitor138!==true||!s.linse138||g.id!=='luchs'))return false
 if(s.band138!==undefined&&(!s.band138||!ankerOK(s.band138.a)||!ankerOK(s.band138.b)||!ok(s.band138.bis,0,t+12.01))||
  s.haken138!==undefined&&!ankerOK(s.haken138))return false
 if(s.schnitt138!==undefined&&(!s.schnitt138||typeof s.schnitt138.key!=='string'||!zeit(s.schnitt138.zeit)||
  !Number.isInteger(s.schnitt138.n)||!ok(s.schnitt138.n,1,5)))return false
 const holz=s.beil136?.holz138
 return holz===undefined||!!(holz&&s.beil136.ruht&&ok(Math.hypot(holz.x,holz.y,holz.z),.999,1.001))
}
