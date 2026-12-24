import {notOrt} from './swiss-adlerauge-funde.js'
import {fitsSlot} from './ausruestung.js'
import {patronen,greifbar} from './beute.js'
import {addReserve} from './munition.js'
import {sound,len} from './space.js'
import {talStart,pruefeTal,talGefahr} from './swiss-adlerauge-tal.js'
import {neueDrohnen,pruefeDrohnen} from './swiss-adlerauge-drohnen.js'
import {oeffnen} from './swiss-wege.js'
import {absichern} from './swiss-versorgung.js'
import {karte} from './swiss-karte.js'
import {bilanz} from './swiss-adlerauge-zug.js'

export function beginn(s){
 s.sw.adlerauge={version:2,bunker:1,drohnen:neueDrohnen(),warnung:null,warnschuss:false,ruhe:0,notfach:{}}
 talStart(s)
}
export function sicher(s,laden=false){
 if(s.sw.n!==13)return true
 const a=s.sw.adlerauge
 // Beim Fortsetzen wird der Abzug gelöst. Den nächsten Kontrollpunkt
 // deshalb erst nach der Salve anlegen. Alte Spielstände bleiben lesbar.
 if(!laden&&(s.w.held||s.w.burst||s.w.queuedReload||s.w.swing||s.w.ignite))return false
 if(s.mode!=='play'||!a?.zug?.personen?.some(p=>p.status!=='tot')||a.zug.alarm||a.zug.angriff||
    a.zug.verloren||a.warnung||!pruefeDrohnen(s))return false
 // Während der Evakuierung einen brauchbaren Stand behalten, bis Martin
 // die abgelegte Barrett zurückholt oder wieder Munition zur Verfügung hat.
 if(s.sw.phase>=3&&!a.zug.gesichert&&!a.drohnen.ladungen.some(Boolean)&&
    !s.w.slots.some(g=>g?.id==='m82'&&patronen(g)>0))return false
 return !s.sw.konvoi.some(v=>v.ausstieg)&&
  !s.projectiles.some(q=>q.owner==='guard')&&
  !s.enemies.some(e=>e.hp>0&&e.wind>s.t)&&!s.p.motion&&!s.transit&&
  !(s.p.hurt>0&&s.t-s.p.hurt<1.6)
}
export function pruefeAdlerauge(s){
 const q=s.sw,a=q.adlerauge
 if(q.n!==13)return a===undefined
 if(a?.version!==2||a.bunker!==1||!sicher(s,true)||!pruefeTal(s)||typeof a.warnschuss!=='boolean'||
    a.warnung!==null||!Number.isFinite(a.ruhe)||a.ruhe<0||a.ruhe>s.t+1.16||
    !a.notfach||typeof a.notfach!=='object'||Array.isArray(a.notfach)||
    Object.entries(a.notfach).some(([id,n])=>!['apcWest','apcOst','heliAngriff','R2'].includes(id)||
      !Number.isInteger(n)||n<3||n>(id.startsWith('apc')?5:4)))return false
 const z=a.zug,schleuse=q.doors[karte(s.op).wartung]
 if(!schleuse||!z.gesichert&&(schleuse.open||schleuse.ziel)||s.p.z< -4)return false
 // Frühere Direktstarts besitzen keinen Ausgabeplan. Bei einer Auswahl
 // gelten die normalen Hauptplätze. Der Bestandsprüfer zählt auch den Koffer.
 if(s.startGuns!==undefined&&(!Array.isArray(s.startGuns)||s.startGuns.length!==2||
    !s.startGuns.every((id,i)=>fitsSlot(id,i+1))||new Set([s.startSide??'pistol',...s.startGuns]).size!==3))return false
 const phase=z.gesichert?6:z.x>=4?5:z.x>=-35?4:q.phase>=3?3:q.phase
 return q.phase===phase&&q.reached===phase&&q.bau===2&&q.besetzung===2&&
  q.rows.every((r,i)=>(r.from!==null)===(i<phase))&&
  !s.enemies.some(e=>e.id>=10&&e.wind)&&
  (phase>=3||!z.zeit)&&q.seat===null
}

export function angekommen(s,m){
 return s.sw.adlerauge?.zug.gesichert&&bilanz(s.sw.adlerauge.zug).gerettet>0&&s.sw.phase===6&&len(s.p,m.exit)<1.45&&s.sw.doors[m.wartung].open===1
}

// Der erste Besuch beider Aussichtspunkte löst denselben Einstieg aus.
// Danach meldet nur die Bahn den Fortschritt. Ein Schwenk zählt nie als Weg.
export function bahnhof(s,m,emit,abschnitt){
 const {p,sw}=s,a=sw.adlerauge
 if(sw.phase===1&&p.z<=96.5)sw.reached=2
 if(sw.phase===2&&Math.abs(p.x)<=17&&p.z<=2.5&&p.y>=35.9){
  sw.reached=3
 }
 if(sw.reached>sw.phase)abschnitt(s,sw.reached,emit,m.sections[sw.reached-1])
 if(sw.phase>1&&sw.phase<6&&s.checkpoint<sw.phase&&sicher(s)){
  s.checkpoint=sw.phase
  absichern(s,sw.phase,emit)
  emit({type:'swissSave'})
  emit({type:'hint',text:'Kontrollpunkt · '+sw.rows[sw.phase-1].name,duration:1.8})
 }
 if(!a.zug.gesichert)return
 oeffnen(s,m.wartung,emit)
 if(angekommen(s,m)){
  sw.done=true;sw.rows[5].end=m.exit.name;s.mode='report'
 }
}

export function richtung(s,m){
 const {sw,p}=s,N=m.nodes
 if(sw.phase===1)return [N.Verteilervorplatz,'Zur Beobachtungsplattform']
 if(sw.phase===2)return [p.x<-30?N.Westfenster:N.Oststeg,'Zur Beobachtungsplattform']
 if(sw.phase===6)return [m.exit,'Zug in Sicherheit · zur Fahrzeughalle']
 const alarm=sw.adlerauge.zug.alarm
 const ansage=alarm?.rest===0?alarm.ort+' übernommen · Angriff abwehren':alarm?alarm.ort+' gesperrt · noch '+Math.ceil(alarm.rest)+' s':
  ['Beschütze die 8 Techniker','Sichere den Viadukt','Halte das Ostportal frei'][sw.phase-3]
 const ort=[N.Westfenster,N.Beobachtung,N.Oststeg][sw.phase-3]
 const signal=[N.Abfahrtssignal,N.Brückensignal,N.Torantrieb][sw.phase-3]
 return [len(p,ort)<4?signal:ort,ansage]
}

// Das rote Fach öffnet für einen konkreten aktiven Angriff genau einmal.
// Auch Sonderpatronen und eine im Magazin verbliebene Patrone zählen.
function notstand(s){
 if(s.sw.n!==13||s.stage<3||s.stage>=6||s.w.reload||s.w.install)return null
 const g=s.w.slots.find(g=>g?.id==='m82')
 if(!g||patronen(g)||!greifbar(s,notOrt,1.58))return null
 const v=talGefahr(s).filter(v=>!s.sw.adlerauge.notfach[v.id.slice(8)])
  .sort((a,b)=>Number(b.angriff)-Number(a.angriff))[0]
 if(!v)return null
 return {g,id:v.id.slice(8),n:v.bedarf+2}
}
export function notziel(s){
 const q=notstand(s)
 if(q)return {key:'notfach',pos:notOrt,text:'M82 · Notreserve +'+q.n}
}
export function nachschub(s,emit){
 const q=notstand(s)
 if(!q)return false
 s.sw.adlerauge.notfach[q.id]=q.n
 addReserve(q.g,'normal',q.n)
 q.g.selected='normal'
 s.reachAt=s.t
 sound(emit,'ammoBox',notOrt)
 emit({type:'hint',text:'M82 · '+q.n+' Schuss · nachladen'})
 return true
}
