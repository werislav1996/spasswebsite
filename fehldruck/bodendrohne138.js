// Die Kamera gehört dem Fahrzeug, Martin verbleibt während der Fernsteuerung
// in der Spielwelt. Zurück geht es über die wirklich befahrenen Wegstücke.
import {fracht53,entladen53} from './funk53.js'
import {add,angle,clamp,clear,dist,eyes,face,len,smokeFree,sound,stand,vec,wall} from './space.js'
import {akku142,bergen142,folgen142,fussweg142,geraet142,manuell142,modus142,pruefeDienst142,start142,umschalten142,wachen142} from './drohnendienst142.js'
import {floorAt} from './layout.js'
import {aktiv} from './schwer.js'
import {heldDuty,emptyHanded} from './dienst.js'
import {wachbetrieb} from './trainingsart.js'
import {fahrzeugMasse,lokal} from './swiss-fahrzeugrahmen.js'
import {setRounds} from './munition.js'
import {raupe138,sorten138} from './arsenal138.js'

const ort=p=>({x:p.x,y:p.y,z:p.z})
const hinweis=(emit,text)=>emit({type:'hint',text,duration:1.5})
const hand=s=>s.w.slots[s.w.slot]
const sicht=['Normal','Nacht','Wärme']
const punkt=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z)
const zwischen=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b
const bool=v=>typeof v==='boolean'
const r=.21,h=.37
export const absetzen138=.2

// Gemeinsamer Rückweg für Aufklärungsflug und Kettenfahrzeug. Nur gerade,
// gleichmässige Abschnitte zusammenfassen, nie durch Wände abkürzen.
export function spur138(d){
 const route=d.route,a=route.at(-1),b=route.at(-2),weg=len(a,d)
 if(weg<.11)return
 d.strecke+=weg
 if(b&&len(b,d)<1.6&&len(b,a)+weg-len(b,d)<.00001)route[route.length-1]=ort(d)
 else route.push(ort(d))
}
export function route138(d,xyz){
 if(!Array.isArray(d.route)||!d.route.length||d.route.length>512||
    !zwischen(d.strecke,0,d.limit*16)||!bool(d.heim)||!punkt(d.start)||!xyz(d.start)||!punkt(d))return false
 let vorher=d.start,summe=0
 for(const p of d.route){
  if(!punkt(p)||!xyz(p)||len(p,d.start)>d.radius+.01||len(vorher,p)>1.81)return false
  summe+=len(vorher,p);vorher=p
 }
 return len(d.start,d.route[0])<.001&&len(d,vorher)<1.81&&summe<=d.strecke+.01
}
export function rueckruf138(d,emit){
 if(d.heim)return
 d.heim=true;d.tempo=0
 hinweis(emit,'Rückruf · folge Hinweg')
}
export function heimweg138(d){
 while(d.route.length>1&&len(d,d.route.at(-1))<.054)d.route.pop()
 return d.route.at(-1)
}
// Nur die tatsächlich zurückgekehrte Einheit geht wieder an den Halter.
// Ein Nachladevorgang oder Waffenwechsel kann keine zweite Einheit erzeugen.
export function andocken138(s,d,id,emit){
 const boden=id==='murmeltier',g=boden?geraet142(s,d):hand(s)
 if(!g||g.id!==id||g.mag||!boden&&(s.w.outgoing||s.w.reload)||dist(s.p,d)>2.15||Math.abs(s.p.y-d.y)>2.25)return false
 if(boden){entladen53(s,d,emit);bergen142(g,d)}
 setRounds(g,[d.load])
 if(hand(s)===g){
  s.w.queuedReload=false;s.w.buffer=-1
  s.w.ready=Math.max(s.w.ready,s.t+(boden?1.2:.58))
 }
 sound(emit,'latch',ort(d))
 hinweis(emit,(id==='murmeltier'?'Murmeltier':'Hornisse')+' · geborgen')
 return true
}

// Die grobe Fahrzeughülle reicht bis zur Strasse. Im niedrigen Zwischenraum
// von Transportern und Lkw bleiben die Radreihen echte Hindernisse.
function durchfahrt(s,b,p){
 if(!b.fahrzeug||b.station||b.panzerwrack)return false
 const v=s.sw?.konvoi?.find(w=>w.id===b.fahrzeug)
 if(!v||v.hp<=0||!['truck','van','bus','tow','apc','tractor','lift'].includes(v.kind))return false
 const a=lokal(v,p),{w,d}=fahrzeugMasse(v.kind)
 if(Math.abs(a.y)>.18)return false
 return Math.abs(a.x)<w*.5-.33-r||Math.abs(a.z)<d*.17
}
function schritt(s,d,x,z){
 const y=floorAt(x,z,d.y,s)
 if(y<0||Math.abs(y-d.y)>.38)return false
 const p={x,y,z}
 if(!stand(s,x,y,z,r,h,b=>durchfahrt(s,b,p)))return false
 Object.assign(d,p)
 return true
}
export function startBoden138(s,a,emit){
 const p=s.p,g=hand(s),u=vec(p.yaw)
 const d={x:p.x,y:p.y,z:p.z}
 s.w.queuedReload=false
 // Vom Spieler aus in kleinen Schritten absetzen. Niemals auf die andere
 // Seite eines geschlossenen Türblatts oder über eine Brüstung springen.
 let abstand=0
 if(p.ground&&!s.transit&&!p.motion&&!s.sw?.seat){
  for(let i=1;i<=7;i++){
   const q=add(p,u,i*.13)
   if(!schritt(s,d,q.x,q.z))break
   abstand+=.13
  }
 }
 if(abstand<.38){
  if(!g.mag)setRounds(g,[a.load])
  hinweis(emit,'Zum Absetzen freien Boden suchen')
  return
 }
 const werte=raupe138(g,a.load)
 s.boden138={...d,...werte,start:ort(d),route:[ort(d)],strecke:0,heim:false,
  yaw:p.yaw,pitch:clamp(p.pitch,-.63,1.06),richtung:p.yaw,modus:0,tempo:0,zeit:0,
  serial:a.serial,load:a.load,hp:werte.panzer,kamera:100,antrieb:100,
  xAchse:0,zAchse:0,schnell:false,bereit:false,feuer:false,schuss:-1,
  abwehr:1.1,treffer:-1,trefferzahl:0}
 start142(g,s.boden138,p)
 hinweis(emit,'Murmeltier · B Sicht · T Wache · R Rückruf')
}
function aus(s,emit,text){
 const g=geraet142(s)
 if(g&&g.funk142===s.boden138?.serial){
  delete g.funk142
  if(s.boden138.hp<=0||akku142(s.boden138)<=0)delete g.geraet142
 }
 if(g===hand(s))s.w.ready=Math.max(s.w.ready,s.t+.28)
 delete s.boden138
 if(text)hinweis(emit,text)
}
export function steuerung138(s,i,emit){
 const d=s.boden138,g=geraet142(s,d)
 if(!lebendig(s)){aus(s,emit,'Fernverbindung getrennt');return i}
 if(!d.dienst){
  const heim=d.heim
  start142(g,d,s.p);if(heim)modus142(d,'heim',emit)
 }
 if(i.slot!=null||i.wheel||i.cancel){
  if(manuell142(s))modus142(d,'wache',emit)
  return i
 }
 if(hand(s)!==g)return i
 if(i.under&&!s.w.outgoing&&!s.w.reload){
  umschalten142(s,emit)
  return {inputLocked:true}
 }
 if(i.reload){
  modus142(d,d.heim?'hand':'heim',emit)
  return {inputLocked:true}
 }
 if(!manuell142(s))return {...i,pressed:false,fire:false,reload:false,alt:false}
 if(i.alt){
  if(d.kamera>=34)d.modus=(d.modus+1)%sicht.length
  else d.modus=0
  hinweis(emit,d.kamera<34?'Optik beschädigt · Notsicht':'Sicht · '+sicht[d.modus])
  sound(emit,'latch',ort(d))
 }
 if(!i.fire&&!i.pressed)d.bereit=true
 if(d.zeit<absetzen138)return {inputLocked:true}
 d.yaw=angle(d.yaw+(i.dx||0)*.83)
 d.pitch=clamp(d.pitch+(i.dy||0)*.83,-.95,1.27)
 d.xAchse=clamp(i.x||0,-1,1);d.zAchse=clamp(i.z||0,-1,1)
 d.schnell=!!i.sprint
 d.feuer=!!(d.bereit&&!d.heim&&(i.pressed||d.load==='normal'&&i.fire))
 if(d.feuer&&!d.vorrat&&i.pressed)hinweis(emit,'Modul leer · R Rückruf')
 return {inputLocked:true}
}
function lebendig(s){
 return s.p.hp>0&&!!geraet142(s)&&!s.sw?.seat
}
export function bodenBlick138(s){
 const d=s.boden138
 if(!d||!manuell142(s)||!lebendig(s))return null
 return {x:d.x,y:d.y+.324,z:d.z,yaw:d.yaw,pitch:d.pitch,art:'kette',fov:d.kamera<34?61:82}
}
function feuern(s,d,emit,{aimHit,contactHit,notice}){
 const mg=d.load==='normal',spreng=d.load==='explosive'
 if(!d.feuer||!d.vorrat||d.heim||d.zeit-d.schuss<(mg?.098:spreng?.84:.59))return
 const von={...ort(d),y:d.y+.324},v=vec(d.yaw,d.pitch)
 const hit=aimHit(s,von,v,mg?73:56)
 // Waffe und Kamera haben dieselbe hindernisgeprüfte Blickachse. Kein
 // Treffer hinter dem Fahrgestell und keine Sprengwirkung im Nahbereich.
 if(hit.d<.32||spreng&&(hit.d<3.1||len(hit.at,s.p)<3.1)){
  if(spreng)hinweis(emit,'Nahbereich · Sprengmodul gesichert')
  return
 }
 d.schuss=d.zeit;d.vorrat--
 const a={id:'murmeltier',origin:von,load:d.load,damage:mg?35:spreng?92:0,
  serial:d.serial,hand:'R',owner:'player',yaw:d.yaw,pitch:d.pitch}
 if(!mg) d.feuer=false
 const start=add(von,v,.24)
 emit({type:'trace',id:a.id,start,end:hit.at,load:mg?'tracer':d.load})
 if(mg||spreng)emit({type:'raupenschuss',id:mg?'mp':'gl',pos:von})
 else sound(emit,'shortCircuit',von)
 notice?.(s,von,mg?22:spreng?33:6,false)
 if(hit.victim||hit.body||!mg){
  hit.side=add(hit.at,v,-.032)
  contactHit(s,hit,a,emit,true,v)
 }
}
function gegenwehr(s,d,emit){
 if(d.zeit<d.abwehr||!wachbetrieb(s))return
 d.abwehr=d.zeit+.19
 const mitte={...ort(d),y:d.y+.324}
 let schuetze,job,beste=27
 for(const e of s.enemies){
  if(!aktiv(s,e)||e.ko||e.wind||e.board||e.schlaf||e.assisting!=null||e.stun>s.t||e.burn||
    e.shot>s.t+.19||e.reload>s.t||e.ammo===0||e.rearm||e.impact?.pistol||e.burstLeft||e.flashUntil>s.t||
    emptyHanded(e)||e.impact?.posture==='ground')continue
  const abstand=len(e,mitte)
  if(abstand>=beste||Math.abs(angle(face(e,d)-e.yaw))>1.18)continue
  const dienst=heldDuty(e,s)
  if(!dienst?.id||abstand>dienst.range)continue
  const auge=eyes(e)
  if(!clear(s,auge,mitte)||!smokeFree(s,auge,mitte))continue
  beste=abstand;schuetze=e;job=dienst
 }
 if(!schuetze)return
 const e=schuetze
 e.shot=s.t+job.delay;e.shotAt=s.t
 e.ammo=Math.max(0,(e.ammo??job.ammo)-1)
 d.abwehr=d.zeit+Math.max(.75,job.delay)
 const trifftKamera=d.trefferzahl++%3===1
 const ziel=trifftKamera?mitte:{...mitte,y:d.y+.14}
 emit({type:'hostile',pos:eyes(e),id:job.id,end:ziel,attacker:e.id,time:s.t})
 emit({type:'impact',mat:'metal',pos:ziel,force:7})
 sound(emit,'metal',ziel)
 d.treffer=d.zeit
 d.hp-=clamp(job.damage*2,9,19)
 if(trifftKamera){
  d.kamera=Math.max(0,d.kamera-36)
  if(d.kamera<34)d.modus=0
  hinweis(emit,'Kamera getroffen')
 }else{
  d.antrieb=Math.max(0,d.antrieb-21)
  hinweis(emit,'Antrieb getroffen')
 }
}
export function fahrt138(s,dt,emit,api){
 const d=s.boden138
 if(!d||!dt)return
 if(!lebendig(s)){aus(s,emit);return}
 if(!d.dienst){
  const heim=d.heim
  start142(hand(s),d,s.p);if(heim)modus142(d,'heim',emit)
 }
 if(manuell142(s)&&hand(s)!==geraet142(s))modus142(d,'wache',emit)
 fussweg142(s,d)
 d.zeit+=dt
 if(d.zeit<absetzen138)return
 if(akku142(d)<=0){aus(s,emit,'Murmeltier · Akku leer');return}
 const antrieb=.34+.66*d.antrieb/100
 const fern=manuell142(s),folge=d.dienst==='folge'
 const reserve=(d.strecke+dist(s.p,d.start))/(6*antrieb)+.8
 if(!d.heim&&(d.route.length>=500||akku142(d)<reserve||dist(d,s.p)>d.radius))modus142(d,'heim',emit)
 const vorher=ort(d),tempo=(d.schnell||d.heim||folge?6:3.8)*antrieb
 let v=vec(0),weg=0
 if(d.heim||folge){
  // Zuerst den eigenen Hinweg, dann Martins Weg seit dem Absetzen.
  // Sobald die Drohne im Nahbereich ist, muss sie keine Schleife mehr drehen.
  const abholen=d.heim&&len(d,s.p)<1.2&&clear(s,{...d,y:d.y+.31},eyes(s.p),.05)
  if(abholen&&andocken138(s,d,'murmeltier',emit)){aus(s,emit);return}
  let ziel=heimweg138(d)
  if(d.route.length===1&&len(d,ziel)<.09){
   ziel=folgen142(s,d)
   if(!ziel&&d.heim&&andocken138(s,d,'murmeltier',emit)){aus(s,emit);return}
   d.muster=true
  }
  if(ziel){
   const abstand=dist(d,ziel)
   v=vec(face(d,ziel));weg=Math.min(tempo*dt,abstand)
  }
 }else if(d.plan53){
  const plan=d.plan53,ziel=plan.orte[plan.index],abstand=dist(ziel,d)
  if(abstand<.03){
   if(plan.orte.length>1){
    // Abgelaufene Pendelstrecken entfernen. Nur der direkte Rückweg
    // bis zum letzten real erreichten Endpunkt zählt für die Reserve.
    if(plan.index===0){
     plan.basis??=d.route.length
     if(plan.basis>1){
      // spur138 darf den letzten Punkt einer Geraden verschieben.
      // Beim Kürzen deshalb auch das letzte Teilstück neu vermessen.
      d.route.length=plan.basis-1
      d.route.push(ort(d))
      d.strecke=d.route.reduce((n,p,i)=>i?n+len(d.route[i-1],p):0,0)
     }
    }
    plan.index=1-plan.index
   }else{delete d.plan53;hinweis(emit,'Position erreicht · Wache')}
  }else{
   v=vec(face(d,ziel));weg=Math.min(tempo*dt,abstand)
  }
 }else if(fern){
  const faktor=1/Math.max(1,Math.hypot(d.xAchse,d.zAchse))
  v=add(add({x:0,y:0,z:0},vec(d.yaw),d.zAchse*faktor),vec(d.yaw+Math.PI/2),d.xAchse*faktor)
  weg=tempo*dt
 }
 const x=d.x+v.x*weg,z=d.z+v.z*weg
 if(fern&&!d.heim&&Math.hypot(x-d.start.x,z-d.start.z)>d.radius)modus142(d,'heim',emit)
 else if(weg&&!schritt(s,d,x,z)){
  schritt(s,d,x,d.z)
  schritt(s,d,d.x,z)
  if(d.plan53&&dist(vorher,d)<weg*.1){
   delete d.plan53;hinweis(emit,'Weg blockiert · Position halten')
  }
  if((d.heim||folge)&&dist(vorher,d)<.00001){
   modus142(d,'wache',emit)
   hinweis(emit,'Rückweg blockiert · T zur Fernsteuerung')
  }
 }
 d.tempo=dist(vorher,d)/dt
 if(d.tempo>.01){
  d.richtung=angle(d.richtung+clamp(angle(face(vorher,d)-d.richtung),-dt*6,dt*6))
  if(d.muster){
   d.start=ort(d);d.route=[ort(d)];d.strecke=0
  }else if(!d.heim&&!folge)spur138(d)
  if(d.heim||folge&&!d.ziel142)d.yaw=angle(d.yaw+clamp(angle(d.richtung-d.yaw),-dt*5,dt*5))
 }
 fracht53(s,d,emit)
 if(d.dienst==='wache'||d.dienst==='folge')wachen142(s,d,dt,api,{...ort(d),y:d.y+.324})
 feuern(s,d,emit,api)
 gegenwehr(s,d,emit)
 if(d.hp<=0){
  emit({type:'boom',pos:ort(d),klasse:1,ball:.46});sound(emit,'shortCircuit',ort(d))
  aus(s,emit,'Murmeltier zerstört')
 }
}

export function bodenGueltig138(s,xyz){
 const d=s.boden138
 if(d===undefined)return true
 if(!d||!lebendig(s)||manuell142(s)&&(s.drohne136||s.kamera136!=null)||!punkt(d)||!xyz(d)||!route138(d,xyz)||
    !sorten138.murmeltier.includes(d.load))return false
 const g=geraet142(s),werte=raupe138(g,d.load)
 return !g.mag&&d.limit===werte.limit&&d.panzer===werte.panzer&&d.radius===werte.radius&&
  Number.isInteger(d.serial)&&zwischen(d.serial,0,s.w.serial)&&
  Number.isInteger(d.vorrat)&&zwischen(d.vorrat,0,werte.vorrat)&&
  zwischen(d.hp,1,d.panzer)&&zwischen(d.antrieb,0,100)&&zwischen(d.kamera,0,100)&&
  zwischen(d.zeit,0,d.limit)&&zwischen(d.schuss,-1,d.zeit)&&zwischen(d.treffer,-1,d.zeit)&&
  Number.isInteger(d.trefferzahl)&&zwischen(d.trefferzahl,0,18)&&zwischen(d.abwehr,0,d.zeit+2.5)&&
  zwischen(d.yaw,-Math.PI,Math.PI)&&zwischen(d.richtung,-Math.PI,Math.PI)&&zwischen(d.pitch,-.95,1.27)&&
  zwischen(d.tempo,0,6.01)&&zwischen(d.xAchse,-1,1)&&zwischen(d.zAchse,-1,1)&&
  Number.isInteger(d.modus)&&zwischen(d.modus,0,2)&&bool(d.feuer)&&bool(d.schnell)&&bool(d.bereit)&&
  pruefeDienst142(s,d,xyz)&&Math.abs(d.y-floorAt(d.x,d.z,d.y,s))<.39
}
