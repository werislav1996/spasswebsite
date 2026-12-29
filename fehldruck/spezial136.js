import {boegen,tempo,flugzeit} from './wurfbogen.js'
import {zoomFunk} from './fernoptik.js'
// Der Zustand gehört zum laufenden Einsatz. Die Werkstatt speichert nur Teile.
import {merken53} from './funk53.js'
import {andocken138,bodenBlick138,bodenGueltig138,heimweg138,route138,rueckruf138,spur138,steuerung138} from './bodendrohne138.js'
import {manuell142,warten142} from './drohnendienst142.js'
import {raupe138} from './arsenal138.js'
import {add,angle,clamp,dist,eyes,face,len,vec,wall,smokeFree} from './space.js'
import {fahrzeugMasse,vorOrt} from './swiss-fahrzeugrahmen.js'
import {speichern53} from './kampf53.js'
import {funk136} from './arsenal136.js'
import {aktiv} from './schwer.js'

const kopie=p=>({x:p.x,y:p.y,z:p.z})
const hinweis=(emit,text)=>emit({type:'hint',text,duration:1.32})
const griff=(s,emit,id,action)=>emit({type:'mechanic',id,action,hand:'R',time:s.t})
const waffe=s=>s.w?.slots?.[s.w.slot]
const punkt=e=>({x:e.x,y:e.y+1.15-(e.duck||0),z:e.z})
const norm=v=>Math.hypot(v.x,v.y,v.z)
const differenz=(a,b)=>({x:b.x-a.x,y:b.y-a.y,z:b.z-a.z})
const einheit=v=>{const n=norm(v)||1;return {x:v.x/n,y:v.y/n,z:v.z/n}}
const fahrzeuge=s=>s.sw?.konvoi??s.hof?.wagen??s.schwer142?.wagen??[]
function wagen(v){
 const h=fahrzeugMasse(v.kind).h
 return {x:v.x,y:(v.y??0)+h*.46,z:v.z}
}
const lebt=(s,v)=>!!v&&v.hp>0&&(s.hof||s.schwer142?!!v.box:vorOrt(v))
export function zielpunkt(s,z){
 if(z.wagen!=null){
  const v=fahrzeuge(s).find(v=>v.id===z.wagen)
  return lebt(s,v)?wagen(v):null
 }
 const e=s.enemies[z.id]
 return e&&aktiv(s,e)&&!e.board&&(e.generation??0)===z.generation?punkt(e):null
}
const gleich=(a,b)=>a&&b&&a.wagen===b.wagen&&a.id===b.id&&a.generation===b.generation
// Der Sucher wählt nur sichtbare Ziele im Messkreis, Fahrzeuge haben Vorrang.
export function suche136(s,von,yaw,pitch,reichweite=148,nurPersonen=false){
 const blick=vec(yaw,pitch)
 let wert=Infinity,best=null
 function kandidat(p,kennung,breit){
  const delta=differenz(von,p),d=norm(delta)
  if(d>reichweite||d<1)return
  const v=einheit(delta),cos=v.x*blick.x+v.y*blick.y+v.z*blick.z
  if(cos<Math.cos(.083+Math.min(.08,(breit?1.22:.18)/d)))return
  const score=1-cos+d*.000003+(breit?0:.011)
  if(score>=wert)return
  const treffer=wall(s,von,v,d)
  if(treffer.body&&(!breit||treffer.body.fahrzeug!==kennung.wagen)||!smokeFree(s,von,p))return
  wert=score;best={...kennung,p}
 }
 if(!nurPersonen)for(const v of fahrzeuge(s))if(lebt(s,v))kandidat(wagen(v),{wagen:v.id},true)
 for(const e of s.enemies)if(aktiv(s,e)&&!e.board)kandidat(punkt(e),{id:e.id,generation:e.generation??0},false)
 return best
}
// Die Aufklärung speichert die Identität. Nachbesetzte Positionen, Wracks
// oder ein abgelaufener Datenlink dürfen kein neues Ziel ergeben.
export function peilziel142(s){
 const z=s.peil142,p=z?.bis>s.t&&zielpunkt(s,z)
 return p?{...z,p}:null
}
export function moerser142(s,von){
 const z=peilziel142(s)
 if(z?.system!=='mortar')return null
 const r=dist(von,z.p),bogen=boegen(r,z.p.y-von.y)
 if(r<1||!bogen)return null
 const pitch=s.w.hoch120?bogen.hoch:bogen.flach
 if(r/(tempo*Math.cos(pitch))>flugzeit)return null
 return {yaw:face(von,z.p),pitch}
}
export function erfassen136(s,dt,emit){
 if(s.peil142&&!peilziel142(s))delete s.peil142
 const {w,t,p}=s,g=waffe(s)
 if(g?.id!=='javelin'||w.aim<.47||w.outgoing||w.reload||!g.mag||s.sw?.seat){
  if(w.sucher136)delete w.sucher136
  return
 }
 const z=suche136(s,eyes(p),p.yaw,p.pitch),alt=w.sucher136
 if(!z){
  if(alt&&t-alt.sicht>(g.beschlag==='schirm'?.66:.2))delete w.sucher136
  return
 }
 const vorher=gleich(z,alt)?alt.fortschritt:0
 const fortschritt=clamp(vorher+dt/(g.zubehoer==='sensor'?.35:.65))
 const stabil=fortschritt===1&&z.wagen!=null?
  clamp((vorher===1?alt.stabil??0:0)+dt/(g.zubehoer==='sensor'?.5:.8)):0
 w.sucher136={...z,sicht:t,fortschritt,stabil}
 if(stabil===1&&alt?.stabil!==1)griff(s,emit,g.id,'erfasst')
 if(fortschritt===1&&vorher<1)griff(s,emit,g.id,'erfasst')
 if(z.wagen!=null&&(fortschritt===1&&vorher<1||stabil===1&&alt?.stabil!==1))speichern53(s,w.sucher136,emit)
}
const inLuft=s=>s.projectiles?.find(q=>q.item==='javelin'&&q.serial===s.kamera136)
const letzteRakete=s=>s.projectiles?.findLast(q=>q.item==='javelin')
export function kamera136(s){
 if(!s.p?.hp||s.sw?.seat||s.w?.outgoing)return null
 if(manuell142(s))return bodenBlick138(s)
 const d=s.drohne136
 if(d&&waffe(s)?.id==='hornisse')return {...d,art:'fpv',fov:d.zoom?(d.stufe===2?19:32):78}
 if(s.kamera136==null||waffe(s)?.id!=='javelin')return null
 const q=inLuft(s)
 if(!q)return null
 return {...kopie(q),yaw:Math.atan2(q.vx,-q.vz),pitch:Math.atan2(q.vy,Math.hypot(q.vx,q.vz)),art:'lenk',fov:79}
}
export function schussbereit136(s,g,emit){
 if(g.id==='murmeltier'&&g.geraet142){
  const a=g.geraet142,u=raupe138(g)
  if(a.schaden>=u.panzer||a.verbraucht>=u.limit-1){
   hinweis(emit,'Murmeltier · T zur Wartung');return false
  }
 }
 return !(manuell142(s)||s.boden138&&g.id==='murmeltier'||s.drohne136||s.kamera136!=null&&inLuft(s))
}
export function zusatz136(s,g,emit){
 const {id}=g,{w,p,t}=s
 let text
 if(id==='intervention'){
  const hit=wall(s,eyes(p),vec(p.yaw,p.pitch),188)
  const e=suche136(s,eyes(p),p.yaw,p.pitch,188)
  const d=e?len(eyes(p),e.p):hit.body?hit.d:0
  if(d){w.null136=Math.round(clamp(d,1,188));text='Visier · '+w.null136+' m'}
  else{delete w.null136;text='Keine Messung · Grundstellung'}
 }else if(id==='billard'){
  w.direkt136=!w.direkt136;text=w.direkt136?'Aufschlag':'Ein Abpraller'
 }else if(id==='hornisse'){
  w.spion136=!w.spion136;text=w.spion136?'Aufklärung · Feuer markiert':'Angriff · Feuer löst aus'
 }else if(id==='javelin'){
  const rakete=letzteRakete(s)
  if(rakete){s.kamera136=rakete.serial;text='Flugkamera · B zurück'}
  else{w.flach136=!w.flach136;text=w.flach136?'Direkter Anflug':'Hoher Anflug'}
 }else return false
 w.ready=Math.max(w.ready,t+.16)
 griff(s,emit,id,'mode');hinweis(emit,text)
 return true
}
export function startDrohne(s,a,emit){
 const g=waffe(s),p=s.p
 s.drohne136={...kopie(a.origin),start:kopie(a.origin),yaw:p.yaw,pitch:p.pitch,zeit:0,serial:a.serial,
  ...funk136(g),
  spion:!!s.w.spion136,load:a.load,bereit:false,
  route:[kopie(a.origin)],heim:false,strecke:0}
 hinweis(emit,s.w.spion136?'Aufklärung · B markieren · R Rückruf':'Angriff · B markieren · Feuer zündet')
}
function trennen(s,emit,text){
 delete s.drohne136;delete s.kamera136
 s.w.ready=Math.max(s.w.ready,s.t+.24)
 if(text)hinweis(emit,text)
}
export function steuern136(s,i,dt,emit){
 const g=waffe(s)
 if(s.boden138&&(manuell142(s)||g?.id==='murmeltier'))return steuerung138(s,i,emit)
 if(i.under&&g&&!s.drohne136&&s.kamera136==null&&!s.w.reload&&!s.w.outgoing&&!s.w.install&&!s.held&&!s.transit&&!s.sw?.seat){
  if(g.id==='murmeltier'&&g.geraet142){
   if(s.t>=s.w.ready)warten142(s,g,emit)
   return {inputLocked:true}
  }
  if((g.id==='javelin'||g.id==='mortar')&&peilziel142(s)){
   const z=s.peil142
   z.system=z.system===g.id?'':g.id
   hinweis(emit,z.system?'Hornisse · Ziel übernommen':'Manuelles Zielen')
   griff(s,emit,g.id,z.system?'erfasst':'mode')
   return {inputLocked:true}
  }
 }
 if(!s.drohne136&&s.kamera136==null)return i
 const d=s.drohne136,wechsel=i.slot!=null||i.wheel
 if(!kamera136(s)||i.cancel||wechsel||!d&&i.alt||i.reload&&!d?.spion){
  trennen(s,emit)
  return {slot:i.slot,wheel:i.wheel,inputLocked:true}
 }
 if(!d)return {inputLocked:true}
 if(d.spion&&i.reload)rueckruf138(d,emit)
 if(d.heim)return {inputLocked:true}
 zoomFunk(d,i)
 const faktor=d.zoom?.37:.83
 d.yaw=angle(d.yaw+(i.dx||0)*faktor);d.pitch=clamp(d.pitch+(i.dy||0)*faktor,-1.48,1.48)
 if(!i.fire&&!i.pressed)d.bereit=true
 const ausloesen=d.bereit&&i.pressed&&d.zeit>.22
 if(i.alt||ausloesen&&d.spion||i.under&&!peilziel142(s)){
  const z=suche136(s,d,d.yaw,d.pitch,105)
  if(z){
   s.peil142={...z,bis:s.t+24,system:''}
   merken53(s,s.peil142)
   if(z.id!=null)s.enemies[z.id].markUntil=s.t+24
   griff(s,emit,'hornisse','erfasst')
  }
  hinweis(emit,z?'Ziel markiert · T umkreisen':'Kein freies Ziel')
 }
 if(ausloesen&&!d.spion)d.ausloesen=true
 if(i.under&&peilziel142(s)){
  delete d.stand53
  d.kreisen142=!d.kreisen142
  hinweis(emit,d.kreisen142?'Hornisse · umkreisen und verfolgen':'Hornisse · Freiflug')
 }
 if(d.kreisen142){
  const z=peilziel142(s)
  if(z){
   const r=dist(d,z.p)
   d.yaw=face(d,z.p);d.pitch=clamp(Math.atan2(z.p.y-d.y,r),-1.48,1.48)
   const radial=add({x:0,y:clamp(z.p.y+3-d.y,-2,2),z:0},vec(d.yaw),clamp(r-6,-3,6))
   d.schub=add(radial,vec(d.yaw+Math.PI/2),3.2)
   s.peil142.bis=s.t+24
   if(z.id!=null)s.enemies[z.id].markUntil=s.t+24
   return {inputLocked:true}
  }
  d.kreisen142=false;hinweis(emit,'Hornisse · Ziel verloren')
 }
 if(d.stand53){
  delete d.schub
  return {inputLocked:true}
 }
 const vor=vec(d.yaw,d.pitch),seite=vec(d.yaw+Math.PI/2)
 const delta=add({x:0,y:(i.jump?1:0)-(i.crouch?1:0),z:0},vor,i.z||0)
 const v=add(delta,seite,i.x||0)
 d.schub=add({x:0,y:0,z:0},v,(i.sprint?15:9)/Math.max(1,norm(v)))
 return {inputLocked:true}
}
export function flugDrohne(s,dt,emit,aimHit,contactHit,inMap){
 const d=s.drohne136
 if(!d)return
 if(!kamera136(s)){trennen(s,emit);return}
 d.zeit+=dt
 if(d.zeit>=d.limit){trennen(s,emit,'Hornisse · Akku leer');return}
 // Alte Kontrollpunkte haben nur den Startpunkt. Auf dem direkten Heimweg
 // schützen dieselben Hindernisse wie beim manuellen Flug vor Wandsprüngen.
 if(!d.route){
  d.strecke=len(d.start,d);d.heim??=false
  const delta=differenz(d.start,d),n=Math.ceil(d.strecke)+1
  d.route=Array.from({length:n},(_,j)=>add(d.start,delta,j/n))
 }
 // Die Reserve deckt auch enge Kurven und die Bremsung an Wegpunkten.
 if(!d.ausloesen&&!d.heim&&(d.zeit+(d.strecke||len(d,d.start))/14+d.route.length/120+1.35>d.limit||d.route.length>=500)){
  rueckruf138(d,emit)
  hinweis(emit,'Hornisse · Akkureserve erreicht · Rückflug')
 }
 if(d.heim){
  const ziel=heimweg138(d),abstand=len(d,ziel)
  if(d.route.length===1&&abstand<.064){
   andocken138(s,d,'hornisse',emit);trennen(s,emit);return
  }
  const dir=einheit(differenz(d,ziel)),weg=Math.min(15*dt,abstand)
  d.yaw=angle(d.yaw+clamp(angle(face(d,ziel)-d.yaw),-dt*6,dt*6))
  d.pitch+=clamp(Math.asin(dir.y)-d.pitch,-dt*4,dt*4)
  d.pitch=clamp(d.pitch,-1.48,1.48)
  if(wall(s,d,dir,weg).body){
   d.heim=false;delete d.schub
   hinweis(emit,'Rückweg blockiert · manuell fliegen')
  }else Object.assign(d,add(d,dir,weg))
  return
 }
 const v=d.schub??{x:0,y:0,z:0},weg=norm(v)*dt
 const dir=weg?einheit(v):vec(d.yaw,d.pitch)
 const hit=aimHit(s,d,dir,weg+.13)
 if(d.kreisen142&&!d.ausloesen&&(hit.body||hit.victim)){
  d.kreisen142=false;delete d.schub;hinweis(emit,'Kreisbahn blockiert · Freiflug');return
 }
 if(d.ausloesen||weg&&d.zeit>.18&&(hit.body||hit.victim)&&!d.spion){
  if(!hit.body&&!hit.victim)hit.at=kopie(d)
  hit.side=kopie(d)
  contactHit(s,hit,{id:'hornisse',serial:d.serial,hand:'R',damage:145,origin:d.start,load:d.load},emit,true,dir)
  trennen(s,emit);return
 }
 if(weg&&!hit.body&&!hit.victim){
  const p=add(d,v,dt)
  if(len(d.start,p)>d.radius||!inMap(s,p)){
   if(d.spion)rueckruf138(d,emit)
   else trennen(s,emit,'Hornisse · Funkkontakt verloren')
   return
  }
  Object.assign(d,p)
  spur138(d)
 }
}
export const seitenwind136=s=>s.sw?.n===9?1.1:s.sw?.n===13?-.79:0
export function abflug136(s,a,origin,target,start){
 const {w}=s
 if(a.id==='intervention'){
  const v=einheit(differenz(origin,target)),d=w.null136||0
  const korr=9*d/(2*111*111)
  start.wind136=seitenwind136(s)
  start.korrektur136=d
  return add(origin,einheit({x:v.x,y:v.y+korr,z:v.z}))
 }
 if(a.id==='billard'){
  start.prall136=!w.direkt136
  // Auf nahe Ziele konvergiert die Mündung ohne das Visier zu versetzen.
  return target
 }
 if(a.id==='javelin'){
  const m=peilziel142(s)
  const z=m?.system==='javelin'&&len(origin,m.p)<=148?{...m,fortschritt:1,stabil:m.lokal53&&!m.stabil?0:1}:w.sucher136
  const ziel=z?.fortschritt===1&&zielpunkt(s,z)
  if(ziel)start.ziel136=z.wagen!=null?{wagen:z.wagen}:{id:z.id,generation:z.generation}
  if(ziel&&z.wagen!=null&&z.stabil===1)start.stabil138=true
  const ende=ziel||target
  start.ende136=kopie(ende)
  const d=len(origin,ende)
  start.hoehe136=w.flach136||d<7?0:Math.min(18,d*.29)
  start.weite136=d
  delete w.sucher136
  return add(ende,{x:0,y:1,z:0},4*start.hoehe136)
 }
 return target
}
// Ein sichtbarer Täuschwurf pro Abwehrzyklus. Die zweite Erfassungsstufe,
// ein freier Schuss und ein gestörtes Bordgerät lassen ihn wirkungslos.
export function abwehrBereit138(s,id){
 if(id==null)return false
 const v=fahrzeuge(s).find(v=>v.id===id)
 return lebt(s,v)&&['heli','apc','tank'].includes(v.kind)&&!(v.empBis>s.t)&&!v.waffenausfall&&
  !s.abwehr138?.some(a=>a.id===id&&a.bis>s.t)
}
function taeuschen(s,q,emit){
 const id=q.ziel136?.wagen
 if(q.stabil138||q.load==='emp'||id==null||q.weite136<19||q.age<.10||!abwehrBereit138(s,id))return
 const distanz=len(q,q.ende136)
 if(distanz>36||distanz<10)return
 s.abwehr138=(s.abwehr138||[]).filter(a=>a.bis>s.t)
 s.abwehr138.push({id,bis:s.t+12})
 const von=kopie(q.ende136),seite=vec(face(q,von)+Math.PI/2),ziel=add(von,seite,q.serial%2?7:-7)
 ziel.y+=4.3
 delete q.ziel136
 q.ende136=ziel
 for(const i of [.18,.47,.78,1]){
  const pos=add(von,differenz(von,ziel),i)
  emit({type:'impact',mat:'metal',pos,force:8})
  emit({type:'trace',load:'tracer',id:'javelin',start:von,end:pos})
 }
 emit({type:'sound',name:'hiss',pos:von})
 hinweis(emit,'Täuschkörper · Abwehr lädt 12 s')
}
export function kurs136(s,q,dt,emit=()=>{}){
 if(q.item==='intervention')q.vx+=q.wind136*dt
 if(q.item!=='javelin')return
 const aktuell=q.ziel136&&zielpunkt(s,q.ziel136)
 if(aktuell){q.ende136=aktuell;taeuschen(s,q,emit)}
 const d=differenz(q,q.ende136),rest=Math.hypot(d.x,d.z)
 // Der Bogen fällt auf den letzten Metern zum Ziel zurück. Die Kollision
 // wird weiterhin auf jedem Teilstück gegen Decken und Wände geprüft.
 d.y+=4*q.hoehe136*Math.min(1,rest/Math.max(.001,q.weite136))**2
 const v=einheit(d)
 q.vx=v.x*54;q.vy=v.y*54;q.vz=v.z*54
}
export function abprall136(q,hit,v,n){
 if(!q.prall136||!hit.body||hit.victim||hit.body.fahrzeug||hit.body.gate||hit.body.requires||
   !['metal','concrete','stone','wood','tile','asphalt'].includes(hit.body.mat))return false
 const dot=v.x*n.x+v.y*n.y+v.z*n.z
 if(dot>=-.012)return false
 const tempo=Math.hypot(q.vx,q.vy,q.vz)*(hit.body.mat==='wood'?.49:hit.body.mat==='metal'?.85:.72)
 const r=add(v,n,-2*dot)
 q.vx=r.x*tempo;q.vy=r.y*tempo;q.vz=r.z*tempo
 q.prall136=false
 Object.assign(q,add(hit.at,n,.012))
 return true
}


export function flugstand136(s,xyz){
 const {w,t,drohne136:d}=s
 if(!bodenGueltig138(s,xyz))return false
 const liegt=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b
 const punkt=p=>p&&['x','y','z'].every(k=>Number.isFinite(p[k]))
 const marke=s.peil142
 if(marke!==undefined&&(!marke||!punkt(marke.p)||!liegt(marke.bis,0,t+24.01)||
   !['','mortar','javelin'].includes(marke.system)||
   !(marke.wagen!=null?fahrzeuge(s).some(v=>v.id===marke.wagen):Number.isInteger(marke.id)&&s.enemies[marke.id]&&Number.isInteger(marke.generation))))return false
 if(d?.kreisen142!==undefined&&typeof d.kreisen142!=='boolean')return false
 if(s.abwehr138!==undefined&&(!Array.isArray(s.abwehr138)||s.abwehr138.length>64||
  !s.abwehr138.every(a=>a&&liegt(a.bis,0,t+12.01)&&fahrzeuge(s).some(v=>v.id===a.id))))return false
 if(s.projectiles?.some(q=>q.item==='javelin'&&q.stabil138!=null&&q.stabil138!==true))return false
 if(w.sucher136?.stabil!=null&&!liegt(w.sucher136.stabil,0,1))return false
 if([w.flach136,w.direkt136,w.spion136].some(k=>k!==undefined&&typeof k!=='boolean'))return false
 if(w.null136!==undefined&&(!Number.isInteger(w.null136)||!liegt(w.null136,1,188)))return false
 if(w.einschlag136!==undefined&&(!punkt(w.einschlag136)||!liegt(w.einschlag136.bis,0,t+2.26)))return false
 if(s.kamera136!=null&&(!Number.isSafeInteger(s.kamera136)||s.kamera136<0||s.kamera136>w.serial||!inLuft(s)||d))return false
 const z=w.sucher136
 if(z!==undefined&&(!z||!punkt(z.p)||!liegt(z.fortschritt,0,1)||!liegt(z.sicht,0,t+.01)||
   !(z.wagen!=null?fahrzeuge(s).some(v=>v.id===z.wagen):Number.isInteger(z.id)&&s.enemies[z.id]&&Number.isInteger(z.generation))))return false
 if(d===undefined)return true
 const g=waffe(s)
 return !!(g?.id==='hornisse'&&d&&punkt(d)&&punkt(d.start)&&xyz(d.start)&&
  (d.route===undefined?d.heim===undefined:route138(d,xyz))&&
  d.radius===funk136(g).radius&&d.limit===funk136(g).limit&&
  liegt(d.zeit,0,d.limit)&&liegt(len(d,d.start),0,d.radius+.001)&&liegt(d.yaw,-Math.PI,Math.PI)&&liegt(d.pitch,-1.49,1.49)&&
  ['normal','emp'].includes(d.load)&&typeof d.spion==='boolean'&&typeof d.bereit==='boolean'&&
  Number.isSafeInteger(d.serial)&&liegt(d.serial,0,w.serial)&&
  (!d.schub||punkt(d.schub)&&norm(d.schub)<15.001)&&d.ausloesen===undefined)
}
