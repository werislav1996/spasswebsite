import {zug136} from './arsenal136.js'
import {hakenweg} from './bewegung44.js'
import {aufnahmen41,stiele41} from './teile41.js'
import {add,angle,clear,clamp,dist,eyes,face,len,move,smokeFree,stand,vec,wall} from './space.js'
import {floorAt} from './layout.js'
import {koerper,schnitt,zonen} from './impact-pose.js'
import {gasClear} from './wirkung.js'
import {aktiv} from './schwer.js'
import {focusLeft,fokus136,markierung136} from './fokus.js'
import {select} from './weapons.js'

const aktuell=w=>w.slots[w.slot]
const ort=({x,y,z})=>({x,y,z})
const schritt=(s,id,action,emit,hand='R')=>emit({type:'mechanic',id,action,hand,time:s.t})
const hinweis=(emit,text)=>emit({type:'hint',text,duration:1.4})
const frei=(s,a,b)=>clear(s,a,b,.02)&&smokeFree(s,a,b)&&gasClear(s,a,b)
const form=e=>({id:e.id,generation:e.generation??0})
const passt=(e,m)=>e&&(e.generation??0)===m.generation
const sicht=(s,e)=>aktiv(s,e)&&!e.ko&&!e.resigned
const vor=(s,q,breite=.98)=>Math.abs(angle(face(s.p,q)-s.p.yaw))<breite

export function abbruch136(w){
 delete w.marken136;delete w.folge136;delete w.markeAb136
 delete w.parade136;delete w.hieb136;delete w.hiebTreffer136;delete w.konter136
}

// Die Markierung trifft dieselben animierten Kapseln wie die normale
// Kugel. Die Kamera muss nicht ruckartig zu den einzelnen Zielen springen.
function ziel136(s){
 const von=eyes(s.p),achse=vec(s.p.yaw,s.p.pitch)
 let d=wall(s,von,achse,74).d,marke
 for(const e of s.enemies){
  if(!sicht(s,e))continue
  const treffer=schnitt(e,s.t,von,achse,d)
  if(!treffer||!frei(s,von,add(von,achse,treffer.d)))continue
  d=treffer.d;marke={...form(e),zone:treffer.zone}
 }
 return marke
}
export function chronos136(s,g,i,emit,schuss){
 const {w,t}=s
 if(!s.flags||!g.mag||i.reload||i.alt||i.cancel||i.inputLocked||w.reload||w.install||w.inspect||w.outgoing){
  if(w.marken136)abbruch136(w)
  return false
 }
 if(!w.folge136&&focusLeft(s)>0&&(i.fire||i.pressed)){
  const liste=w.marken136??=[]
  if(liste.length<Math.min(5,g.mag)&&t>=(w.markeAb136||0)){
   const m=ziel136(s)
   if(m&&!liste.some(z=>z.id===m.id&&z.zone===m.zone)){
    liste.push(m);w.markeAb136=t+.036
    schritt(s,g.id,'markieren',emit)
   }
  }
  w.buffer=-1
  return true
 }
 if(!w.marken136)return false
 if(i.fire&&!w.folge136)return true
 if(!w.marken136.length){abbruch136(w);return true}
 w.folge136=true
 if(t<Math.max(w.ready,g.fireAt)||i.sprint)return true
 while(w.marken136.length){
  const m=w.marken136.shift(),e=s.enemies[m.id]
  if(!passt(e,m)||!sicht(s,e)||e.impact?.missing[m.zone])continue
  const punkt=koerper(e,t)[m.zone],a=eyes(s.p)
  if(len(a,punkt)>74||!frei(s,a,punkt))continue
  if(schuss(punkt,m))markierung136(s,g.zubehoer==='fokus')
  // Eine Freigabe, ein Simulationsschritt. Jede Markierung beansprucht
  // ihre eigene Patrone und eine erneut geprüfte, freie Schussbahn.
  if(!g.mag||focusLeft(s)<=0)break
 }
 if(!w.marken136.length||!g.mag)abbruch136(w)
 return true
}
// Die Leine hängt an einer konkreten Waffe. Während des Flugs der
// Spielfigur darf ein Seitenwaffenschuss die Leine nicht stillschweigend
// auffüllen. Eine manuelle Platzwahl hat Vorrang vor dem automatischen Rückzug.
function loesen(s,emit,zurueck=true){
 const {w}=s,r=w.seil136
 if(!r)return
 delete w.seil136
 const g=w.slots[r.slot]
 if(r.art==='zug'&&Math.abs(floorAt(s.p.x,s.p.z,s.p.y,s)-s.p.y)<.05)s.p.ground=true
 if(g?.id==='gaemse'){
  g.mag=1
  // Die Leine läuft nach dem Lösen optisch aus. Beim Fehlschuss hat
  // der Haken den Weg bereits auf der Flugbahn zurückgelegt.
  if(r.art!=='leer'||s.t-r.start<.39){
   const kreis=2*Math.PI
   const phase=(s.t-r.start)*(r.art==='leer'?kreis/.42:r.tempo)%kreis
   const auszug=hakenweg(s.t-r.start,false,r.art==='leer')
   w.einholen136={start:s.t,ziel:ort(r.ziel),slot:r.slot,phase,auszug}
  }
  if(zurueck&&r.art==='zug'&&w.slot===0&&!w.reload&&!w.install&&!s.sw?.seat)select(w,r.slot,s.t)
 }
 schritt(s,'gaemse','loesen',emit)
}
export function anker(s,von,richtung,reichweite){
 const wand=wall(s,von,richtung,reichweite)
 let d=wand.d,ziel
 for(const e of s.enemies){
  if(sicht(s,e)&&e.kind!=='boss'){
   const hit=schnitt(e,s.t,von,richtung,d)
   if(hit){
    d=hit.d
    ziel={...form(e),art:e.shield?'schild':'gegner',ziel:add(von,richtung,d)}
   }
  }
  for(const platz of ['drop','sideDrop']){
   const fund=e[platz]
   if(!fund?.gun)continue
   const q=add(fund,{x:0,y:.12,z:0}),a=len(von,q)
   if(a>=d||len(add(von,richtung,a),q)>.37||!clear(s,von,q))continue
   d=a;ziel={...form(e),art:'fund',platz,ziel:ort(fund)}
  }
 }
 if(ziel)return ziel
 const b=wand.body
 const fahrzeug=(s.sw?.konvoi||s.hof?.wagen||s.schwer142?.wagen||[]).find(q=>q.id===b?.fahrzeug)
 if(fahrzeug?.hp>0&&fahrzeug.kind!=='heli'&&wand.d>2.35){
  return {art:'wagen',wagen:fahrzeug.id,ziel:ort(wand.at),versatz:add(wand.at,fahrzeug,-1)}
 }
 if(!b||b.gate||b.dynamic||b.sicherung||b.fahrzeug||b.mat==='glass'||wand.d<2.35)return
 // Nur Standorte mit Boden, Kopffreiheit und einem freien Weg dorthin
 // werden als Ziel akzeptiert. Ein Fenster oder Tor ist nie ein Anker.
 const vorwaerts=vec(s.p.yaw),kanten=b.floor?[-.05,-.6]:[.57,-.68,-1.05]
 for(const ab of kanten){
  const q=add(wand.at,vorwaerts,ab)
  const y=floorAt(q.x,q.z,wand.at.y+.45,s)
  if(y<0||Math.abs(y-s.p.y)>6.5||Math.abs(y-wand.at.y)>3.5||
    !stand(s,q.x,y,q.z,.33,1.77)||dist(q,s.p)<1.4)continue
  q.y=y
  // Erst über eine erreichbare Kante steigen, dann zur Landung senken.
  // Der gleiche Test läuft beim Einholen erneut gegen bewegliche Hindernisse.
  const n=Math.ceil(len(s.p,q)/.22),a=ort(s.p)
  let ok=true
  for(let j=1;j<=n;j++){
   const p=seilpunkt(a,q,j/n)
   if(!stand(s,p.x,p.y,p.z,.33,1.77)){ok=false;break}
  }
  if(ok)return {art:'zug',ziel:ort(wand.at),von:a,nach:q}
 }
}
function seilpunkt(a,b,u){
 const h=b.y-a.y
 return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,
  y:a.y+h*(h>0?1-(1-u)**2:u*u)+Math.min(1.15,Math.abs(h)*.35)*Math.sin(Math.PI*u)}
}
export function haken136(s,g,emit){
 const {w,p,t}=s
 if(!s.flags||s.papier)return
 delete w.einholen136
 const {weite,tempo}=zug136(g)
 const von=eyes(p),richtung=vec(p.yaw,p.pitch)
 const ziel=p.ground&&!p.motion&&!s.transit&&!s.sw?.seat&&anker(s,von,richtung,weite)
 if(!ziel){
  w.seil136={art:'leer',start:t,slot:w.slot,tempo,ziel:wall(s,von,richtung,12).at}
  hinweis(emit,p.ground?'Kein freier Ankerpunkt':'Greifhaken · festen Stand suchen')
  return
 }
 w.seil136={...ziel,start:t,slot:w.slot,tempo}
 schritt(s,g.id,'haken',emit)
}
function seilzug(s,dt,emit,api){
 const {p,w,t}=s,r=w.seil136
 if(!r)return
 if(!p.hp||w.slots[r.slot]?.id!=='gaemse'||s.sw?.seat||s.transit||p.motion||t-r.start>(r.art==='wagen'?16:5)){
  loesen(s,emit,false);return
 }
 if(t-r.start<.09)return
 if(!r.rollt){
  r.rollt=true;schritt(s,'gaemse','winde',emit)
  if(r.art==='zug'&&w.slots[0]&&w.slot!==0)select(w,0,t)
 }
 if(r.art==='wagen'){
  const a=(s.sw?.konvoi||s.hof?.wagen||s.schwer142?.wagen||[]).find(v=>v.id===r.wagen)
  if(!a?.hp||!p.ground){loesen(s,emit);return}
  r.ziel=add(a,r.versatz)
  const d=dist(p,r.ziel),f=dist(p,a)
  if(d>46||Math.abs(p.y-r.ziel.y)>4.5||!clear(s,eyes(p),r.ziel,.24,false,r.wagen)){loesen(s,emit);return}
  if(d>1.5&&f>2.6){
   const k=Math.min(dt*r.tempo,d-1.48)/d,vorher=ort(p)
   move(s,p,k*(r.ziel.x-p.x),k*(r.ziel.z-p.z),.33)
   if(d>2&&dist(vorher,p)<dt*.15)loesen(s,emit)
  }
  return
 }
 if(r.art==='leer'){
  if(t-r.start>.42)loesen(s,emit)
  return
 }
 if(r.art==='zug'){
  const u=clamp((t-r.start-.09)*r.tempo/len(r.von,r.nach))
  const q=seilpunkt(r.von,r.nach,u)
  if(!stand(s,q.x,q.y,q.z,.33,1.77)||len(p,q)>.55){loesen(s,emit);return}
  Object.assign(p,q,{ground:u===1,vy:0})
  if(u===1)loesen(s,emit)
  return
 }
 const e=s.enemies[r.id]
 if(!passt(e,r)){loesen(s,emit);return}
 const fund=r.art==='fund',obj=fund?e[r.platz]:e
 if(!obj||!fund&&!api.active(s,e)||dist(obj,p)>44){loesen(s,emit);return}
 r.ziel=fund?ort(obj):koerper(e,t).chest
 if(!clear(s,eyes(p),r.ziel)){loesen(s,emit);return}
 if(!fund&&!r.treffer){
  r.treffer=true
  emit({type:'signalHit',id:'gaemse',target:e.id})
 }
 if(r.art==='schild'){
  if(e.shield&&e.kind!=='boss')api.breakShield(s,e,emit)
  loesen(s,emit);return
 }
 if(!fund){
  e.stun=Math.max(e.stun||0,t+.34);e.wind=0;e.aim=null;e.route=[]
 }
 const d=dist(obj,p),ende=fund?1:1.65
 if(d<=ende+.02){loesen(s,emit);return}
 const k=Math.min(d-ende,dt*r.tempo*(fund?1:.65))/d
 move(s,obj,(p.x-obj.x)*k,(p.z-obj.z)*k,fund?.12:.33)
 if(dt>0&&dist(obj,p)>=d-.00001)loesen(s,emit)
}

// Linke Hand: am Druckpunkt abfangen oder beim kurzen Loslassen werfen.
// Die rechte Hand behält ihren eigenen Pistolenstand und ihre Schussfolge.
function beilwurf(s,g,emit){
 const {w,p,t}=s
 if(!g.beil136||s.beil136)return
 const v=vec(p.yaw,p.pitch),a=eyes(p)
 s.beil136={...a,vx:24*v.x,vy:24*v.y+.66,vz:24*v.z,start:t,bis:t+21,ruht:false,
  extra:g.extra,support:g.support}
 delete w.bergen136
 delete w.konter136
 g.beil136=false;w.wurf136=t;w.ready=t+.25
 schritt(s,g.id,'wurf',emit,'L')
}
export function beilEingabe136(s,g,i,emit){
 const {w,t}=s
 if(i.cancel||i.inputLocked||i.reload||i.inspect||w.reload||w.outgoing||w.install||!g.beil136){
  delete w.parade136;return false
 }
 if(i.alt&&w.parade136==null&&t>=w.ready)w.parade136=t
 if(w.parade136==null)return false
 if(!i.altHeld){
  if(t-w.parade136<.23)beilwurf(s,g,emit)
  delete w.parade136
 }else if(t-w.parade136>=.9){
  delete w.parade136;w.ready=t+.2
 }
 w.buffer=-1
 return true
}
export function pariere136(s,e,emit){
 const {w,t}=s,g=aktuell(w)
 if(g.id!=='tomahawk'||!g.beil136||w.parade136==null||t-w.parade136>.9||
     !vor(s,e,1.18)||s.pose||w.reload||w.outgoing)return false
 delete w.parade136
 e.wind=0;e.stun=Math.max(e.stun||0,t+.72);e.aim=null
 w.ready=t+.17
 w.konter136={...form(e),bis:t+.78}
 schritt(s,g.id,'parade',emit,'L')
 return true
}
function beilSchritt(s,dt,emit,{injure,aimHit}){
 const {p,w,t}=s,g=aktuell(w)
 if(w.hieb136!=null){
  if(t-w.hieb136>.44||g.id!=='tomahawk'||!p.hp){delete w.hieb136;delete w.hiebTreffer136}
  else if(!w.hiebTreffer136&&t-w.hieb136>=.13){
   w.hiebTreffer136=true
   const konter=w.konter136,a=eyes(p)
   delete w.konter136
   for(const delta of [0,-.24,.24,-.45,.45]){
    const v=vec(p.yaw+delta,p.pitch-.13),hit=aimHit(s,a,v,2.15)
    if(!hit.victim)continue
    // Der Bonus gilt genau für den parierten Gegner. Die Wurf- und
    // Nahkampfbahn trifft auch beim Konter das erste echte Hindernis.
    const stark=konter&&w.hieb136<=konter.bis&&hit.victim.id===konter.id&&passt(hit.victim,konter)
    injure(s,hit.victim,stark?178:108,hit.at,g.id,emit,{owner:'player',contact:hit.contact,velocity:v,...(stark?{impuls:1.35}:{})})
    if(stark)emit({type:'sound',name:'punch',pos:hit.at})
    break
   }
  }
 }
 const q=s.beil136
 if(!q)return
 const traeger=w.slots.find(a=>a?.id==='tomahawk'&&!a.beil136)??w.rack?.tomahawk
 if(!traeger){
  // Wird das Set abgelegt, bleibt das Beil beim abgelegten Exemplar.
  // Ein später wieder aufgehobenes Set darf nicht dauerhaft unvollständig sein.
  const abgelegt=Object.values(s.items??{}).find(a=>a?.id==='tomahawk'&&!a.beil136)??
   s.enemies.flatMap(e=>[e.drop?.gun,e.sideDrop?.gun]).find(a=>a?.id==='tomahawk'&&!a.beil136)
  if(abgelegt)abgelegt.beil136=true
  delete s.beil136;return
 }
 if(!q.ruht&&dt>0){
  q.vy-=12*dt
  const tempo=Math.hypot(q.vx,q.vy,q.vz),v={x:q.vx/tempo,y:q.vy/tempo,z:q.vz/tempo}
  const hit=aimHit(s,q,v,tempo*dt)
  Object.assign(q,hit.at)
  if(hit.victim||hit.body||t-q.start>=2.55){
   if(hit.victim)injure(s,hit.victim,156,hit.at,'tomahawk',emit,{owner:'player',velocity:v,contact:hit.contact})
   else emit({type:'impact',pos:ort(q),mat:hit.body?.mat||'metal',force:5})
   Object.assign(q,add(q,v,-.04),{ruht:true,vx:0,vy:0,vz:0})
   if(hit.victim)q.y=hit.victim.y+.08
   else if(hit.body?.mat==='wood'){q.holz138=ort(v);schritt(s,'tomahawk','lock',emit,'L')}
  }
 }
 if(t>=q.bis||q.ruht&&dist(p,q)<(traeger.zubehoer==='schlaufe'?3:1.65)&&Math.abs(p.y-q.y)<2.4&&clear(s,eyes(p),q,.09)){
  if(q.holz138&&t<q.bis){w.ziehen138=t;w.ready=Math.max(w.ready,t+.42);schritt(s,'tomahawk','unlatch',emit,'L')}
  traeger.beil136=true;delete s.beil136
  if(g===traeger)w.bergen136=t
  schritt(s,'tomahawk','bergen',emit,'L');hinweis(emit,'Beil wieder bereit')
 }
}
export function einklappen136(w,t){
 // Den Stand sofort lösen, die Drehung der Stützen jedoch auch nach
 // einem abgebrochenen Aufbau von der aktuellen Stellung zurückführen.
 w.m2Abbau136={start:t,anteil:clamp((t-w.m2Stand136.start)/.37)}
 delete w.m2Stand136
}
function abbauen(s,emit){
 einklappen136(s.w,s.t)
 schritt(s,'m2','abbauen',emit)
}
export function schutz136(s,src,amount){
 const g=aktuell(s.w)
 if(g.id==='m2'&&g.beschlag==='schild'&&s.w.m2Stand136&&src?.kind==='round'&&vor(s,src,.84))
  return Math.ceil(amount*.56)
 return amount
}
export function handgriff136(s,g,emit,i){
 const {w,t,p}=s
 if(w.seil136){loesen(s,emit);return true}
 if(g.id==='gaemse'){hinweis(emit,'Feuern · Greifhaken setzen');return true}
 if(g.id==='chronos'){
  if(i.focusEnabled===false||i.inputLocked||i.blockedDive||i.use)return true
  abbruch136(w);fokus136(s,g.zubehoer==='fokus',emit)
  schritt(s,g.id,'mode',emit);return true
 }
 if(g.id==='tomahawk'){
  if(!g.beil136)hinweis(emit,'Zum Beil gehen und es bergen')
  return true
 }
 if(g.id!=='m2')return false
 if(w.m2Stand136)abbauen(s,emit)
 else{
  const vor=add(p,vec(p.yaw),.85)
  if(s.flags&&(!p.ground||p.motion||p.speed>.6||s.transit||s.sw?.seat||
     !stand(s,vor.x,vor.y,vor.z,.29,1.32)||Math.abs(floorAt(vor.x,vor.z,p.y,s)-p.y)>.28||
     wall(s,eyes(p),vec(p.yaw,p.pitch),1.37).body)){
   hinweis(emit,'M2 · auf freier, ebener Fläche anhalten');return true
  }
  delete w.m2Abbau136
  w.m2Stand136={...ort(p),yaw:p.yaw,start:t}
  schritt(s,g.id,'aufstellen',emit)
 }
 w.ready=t+.48;w.buffer=-1
 return true
}
export function bewegung136(s,i,dt,emit){
 const {p,w,t}=s,g=aktuell(w)
 if(w.seil136){
  const wechsel=i.slot!=null||i.wheel||i.use||s.transit||p.motion
  if(i.alt||i.cancel||wechsel){
   loesen(s,emit,!wechsel);i={...i,alt:false}
  }else if(['zug','wagen'].includes(w.seil136.art))i={...i,x:0,z:0,sprint:false,jump:false,crouch:false,diveTap:false}
 }
 if(w.m2Stand136){
  const a=w.m2Stand136
  if(g.id!=='m2'||!p.ground||p.motion||dist(p,a)>.25||i.slot!=null||i.wheel||i.use||i.jump||i.sprint||i.diveTap||s.transit)abbauen(s,emit)
  else{
   p.yaw=angle(a.yaw+clamp(angle(p.yaw-a.yaw),-1.24,1.24))
   p.pitch=clamp(p.pitch,-.58,.75)
   i={...i,x:0,z:0,lean:0}
  }
 }
 if(g.id==='tomahawk'&&g.beil136&&i.melee&&!s.held&&!s.pose&&!i.use&&!i.inputLocked&&!w.install&&!w.outgoing&&!w.reload){
  if(t>=w.ready||w.konter136?.bis>t&&w.hieb136==null){
   w.hieb136=t;w.ready=t+.44;delete w.hiebTreffer136;delete w.parade136
   schritt(s,g.id,'swing',emit,'L')
  }
  i={...i,melee:false}
 }
 return i
}
// Die KI reagiert erst beim Vorbeiflug am Gegner. Hinter einer Wand,
// im Fahrzeug und auf einem geskripteten Weg wird niemand umgeleitet.
export function deckungsfeuer136(s,r,v,hit,position){
 const dauer=s.w.chain>=3
 for(const e of s.enemies){
  if(e===hit.victim||e.state!=='combat'||e.kind==='boss'||e.kind==='melee'||e.shield||e.board||e.tactic||e.wind||
    e.einsatz||e.escaped||e.wing||e.edge||e.support||e.assisting!=null||e.rescuedBy!=null||
    e.impact&&e.impact.posture!=='stand'||!aktiv(s,e))continue
  const kopf=eyes(e)
  const ab=(kopf.x-r.x)*v.x+(kopf.y-r.y)*v.y+(kopf.z-r.z)*v.z
  if(ab<0||ab>hit.d)continue
  const punkt=add(r,v,ab),distanz=len(kopf,punkt)
  if(distanz>(dauer?2.35:1.3)||!clear(s,punkt,kopf))continue
  if(!(e.withdrawUntil>s.t))e.cover=position(s,e,true,true)??e.cover
  e.duck=.22;e.eye=1.56-e.duck
  e.shot=Math.max(e.shot||0,s.t+.22)
  if(e.cover){
   e.withdrawUntil=s.t+(dauer?1.24:.78)
   e.seekAt=e.withdrawUntil+.22
  }
 }
}
export function kampf136(s,dt,emit,api){
 const {w}=s
 if(w.m2Abbau136&&s.t-w.m2Abbau136.start>=.37)delete w.m2Abbau136
 if(w.einholen136&&s.t-w.einholen136.start>=.2)delete w.einholen136
 if(w.bergen136!=null&&s.t-w.bergen136>=.48)delete w.bergen136
 if(w.seil136)seilzug(s,dt,emit,api)
 if(w.konter136&&w.hieb136==null&&s.t>w.konter136.bis)delete w.konter136
 if(w.hieb136!=null||s.beil136)beilSchritt(s,dt,emit,api)
 if(w.m2Stand136&&(s.sw?.seat||aktuell(w).id!=='m2'||!s.p.hp))abbauen(s,emit)
}
export function gueltig136(s){
 const {w,t}=s,g=aktuell(w),r=w.seil136,q=s.beil136,a=w.m2Stand136
 const ort=p=>p&&['x','y','z'].every(k=>Number.isFinite(p[k])&&Math.abs(p[k])<9000)
 const zeit=n=>Number.isFinite(n)&&n>=0&&n<=t+.01
 const referenz=z=>z&&Number.isInteger(z.id)&&z.id>=0&&s.enemies[z.id]&&Number.isSafeInteger(z.generation)&&z.generation>=0&&z.generation<=(s.enemies[z.id].generation??0)
 if(w.marken136!==undefined&&(g.id!=='chronos'||!Array.isArray(w.marken136)||w.marken136.length>Math.min(g.mag,5)||
    w.marken136.some(m=>!referenz(m)||!zonen.includes(m.zone))||new Set(w.marken136.map(m=>m.id+'-'+m.zone)).size!==w.marken136.length))return false
 if(w.folge136!==undefined&&(w.folge136!==true||!w.marken136?.length))return false
 if(w.markeAb136!==undefined&&(!w.marken136||!Number.isFinite(w.markeAb136)||w.markeAb136<0||w.markeAb136>t+.04))return false
 if(a!==undefined&&(g.id!=='m2'||!ort(a)||!zeit(a.start)||!Number.isFinite(a.yaw)||len(a,s.p)>.4))return false
 const ab=w.m2Abbau136,ein=w.einholen136
 if(ab!==undefined&&(a||!zeit(ab?.start)||!Number.isFinite(ab.anteil)||ab.anteil<0||ab.anteil>1))return false
 if(ein!==undefined&&(r||!zeit(ein?.start)||!ort(ein.ziel)||!Number.isInteger(ein.slot)||ein.slot<0||ein.slot>=w.slots.length||
    !Number.isFinite(ein.phase)||ein.phase<0||ein.phase>=Math.PI*2||
    ein.auszug!==undefined&&(!Number.isFinite(ein.auszug)||ein.auszug<0||ein.auszug>1)))return false
 if(w.bergen136!==undefined&&!zeit(w.bergen136))return false
 if(r!==undefined){
  if(!r||!ort(r.ziel)||!zeit(r.start)||r.rollt!==undefined&&r.rollt!==true||r.treffer!==undefined&&r.treffer!==true||!Number.isInteger(r.slot)||w.slots[r.slot]?.id!=='gaemse'||w.slots[r.slot].mag||
     ![11,15].includes(r.tempo)||!['zug','wagen','schild','gegner','fund','leer'].includes(r.art))return false
  if(r.art==='wagen'){
   if(!ort(r.versatz)||Math.hypot(r.versatz.x,r.versatz.y,r.versatz.z)>15||
     !(s.sw?.konvoi||s.hof?.wagen||s.schwer142?.wagen||[]).some(v=>v.id===r.wagen))return false
  }else if(r.art==='zug'){
   if(!ort(r.von)||!ort(r.nach)||len(r.von,r.nach)>45||len(r.von,r.nach)<1)return false
  }else if(r.art!=='leer'&&!referenz(r)||r.art==='fund'&&!['drop','sideDrop'].includes(r.platz))return false
 }
 if(q!==undefined&&(!ort(q)||!zeit(q.start)||q.bis!==q.start+21||typeof q.ruht!=='boolean'||
    q.extra!==undefined&&(typeof q.extra!=='string'||!Object.hasOwn(aufnahmen41.tomahawk[1],q.extra))||
    q.support!==undefined&&(typeof q.support!=='string'||!Object.hasOwn(stiele41,q.support))||
    !['vx','vy','vz'].every(k=>Number.isFinite(q[k])&&Math.abs(q[k])<=60)||
    !w.slots.some(v=>v?.id==='tomahawk'&&!v.beil136)))return false
 if(w.konter136!==undefined&&(g.id!=='tomahawk'||!g.beil136||!referenz(w.konter136)||
   !Number.isFinite(w.konter136.bis)||w.konter136.bis>t+.781||w.konter136.bis<t-.45))return false
 if(w.hiebTreffer136!==undefined&&(w.hiebTreffer136!==true||w.hieb136==null))return false
 if((w.parade136!==undefined||w.hieb136!==undefined)&&(g.id!=='tomahawk'||!g.beil136))return false
 if([w.parade136,w.hieb136,w.wurf136].some(v=>v!==undefined&&!zeit(v)))return false
 return true
}
