// Ein Kabelzugriff hat einen Ort. Der Auftrag kann sich über den Hof
// erstrecken, die eigentliche Handbewegung nur bis zur Steckbuchse.
import {len,dist,face,angle,clamp,clear,stand,eyes,path,sound} from './space.js'
import {floorAt} from './layout.js'
import {einsatzbereit} from './impact-pose.js'
import {karte} from './swiss-karte.js'
import {weg} from './swiss-wege.js'
import {protokoll} from './swiss-konvoi.js'
import {buchse} from './swiss-abschleppdienst.js'
const wirksam=(e,t)=>e.hp>0&&einsatzbereit(e)&&!e.resigned&&!e.escaped&&!e.burn&&!e.schlaf&&!e.wecken&&
 !e.disarmed&&!e.impact?.pistol&&e.stun<=t&&!e.ko&&e.rescuedBy==null&&e.assisting==null
const bedienbar=b=>b.kind==='sdoor'
const pos=p=>({x:p.x,y:p.y,z:p.z})
function schritt(s,a,b,tuer=false){
 const l=Math.ceil(dist(a,b)/.27)
 let y=a.y
 for(let i=1;i<=l;i++){
  const x=a.x+(b.x-a.x)*i/l,z=a.z+(b.z-a.z)*i/l
  const h=floorAt(x,z,y,s)
  if(Math.abs(h-y)>.25||!stand(s,x,h,z,.303,1.74,tuer?bedienbar:null))return false
  y=h
 }
 return Math.abs(y-b.y)<.39
}
// In der Nähe der Technik zusätzlich zum Ortsgraphen den begehbaren
// Querschnitt prüfen. Eine getrennte Nachbarhalle hält die Sendung nie an.
const arbeit=new WeakMap()
function zugang(s,e,p){
 const alt=arbeit.get(e)
 if(alt&&alt.zeit>s.t&&len(alt.von,e)<.86&&alt.ziel===p)return alt.frei
 const testen=()=>{
  if(!stand(s,e.x,e.y,e.z,.29)||Math.abs(floorAt(e.x,e.z,e.y,s)-e.y)>.32)return false
  if(schritt(s,e,p))return true
  // Der dynamische Fussweg findet auch Umwege aus dem Nachbarraum.
  // Ein dort beschäftigter Posten ohne Sicht, Auftrag oder Alarm
  // bedroht den Anschluss erst, wenn er wirklich darauf reagiert.
  if(e.state==='patrol'&&!e.einsatz&&!e.amKabel&&!clear(s,eyes(e),eyes(p)))return false
  let a=e,rest=48
  const folge=weg(s,e,p)
  if(!folge.length)return false
  for(const q of folge){
   rest-=len(a,q)
   if(rest<0)return false
   if(!schritt(s,a,q,true)){
    const ort=path(s,a,q,160,.31)
    if(!ort.length||len(ort.at(-1),q)>.82||!schritt(s,a,ort[0],true)||!schritt(s,ort.at(-1),q,true))return false
   }
   a=q
  }
  return true
 }
 const frei=testen()
 arbeit.set(e,{ziel:p,zeit:s.t+.41+e.id%7*.057,von:pos(e),frei})
 return frei
}
function zugFaehig(s,e){
 const v=s.sw.konvoi.find(v=>v.id===e.board)
 if(!v?.hp||v.escaped||v.stau||v.blockiert||v.ausgewichen||v.bleiben||!v.sitze.includes(e.id))return false
 if(v.zustand==='öffnen'){
  // Der vollständige Türhub und das Setzen des ersten Tritts finden
  // in zwei Takten statt. Danach zählt nur eine freie Ausstiegsstelle.
  const p=v.ausstieg?.nach
  if(!p)return s.t-v.stand<.71
  return len(s.p,p)>=.87&&!s.enemies.some(q=>q.hp>0&&!q.board&&len(q,p)<.78)
 }
 if(!['anfahren','unterwegs'].includes(v.zustand))return false
 const fahrer=s.enemies[v.sitze[0]]
 return fahrer?.hp>0&&fahrer.board===v.id&&v.fahrt<v.kurs.length
}
// Der Brückenkopf, die Seitengassen und die Treppe vom Kai haben
// getrennte Zugänge. Der Vorlauf reicht für den Weg vom Ufer nach oben.
export function zugriff(e){
 switch(e.sw.herkunft){
  case 'Zollhalle':case 'Kehrplatz':return {ab:.23,weg:['Kehrplatz','Bildwagen']}
  case 'Schiffskai':return {ab:.46,weg:['Kaiweg','Brückenkopf','Bildwagen']}
  case 'Perrondach':return {ab:.56,weg:['Zollhalle','Kehrplatz','Bildwagen']}
  case 'Brückenkopf':case 'Geländer':return {ab:0,weg:['Bildwagen']}
 }
}
export function gefahr(s,p){
 for(const e of s.enemies){
  if(!wirksam(e,s.t))continue
  const dienst=e.sw.reserve&&s.sw.reserve[e.group-7]
  if(dienst&&(dienst.status==='bereit'||dienst.status==='ausgefallen'))continue
  if(e.board){
   if((dienst?.id==='R3'||e.board==='swiss05/bildwagen')&&zugFaehig(s,e))return true
   continue
  }
  if(e.stall>.91||e.queueAt!=null&&s.t-e.queueAt>1.6)continue
  if(s.sw.n===5&&s.sw.connected&&s.sw.signal<1){
   const gruppe=zugriff(e)
   // Bereits ausgeschaltete Gruppen erzwingen keine Wartezeit.
   if(gruppe&&(s.sw.signal<gruppe.ab||e.einsatz&&s.sw.signal<gruppe.ab+.27))return true
  }
  if(len(p,e)<=27&&Math.abs(e.y-p.y)<1.7&&zugang(s,e,p))return true
  // R3 kann auch über den Vorplatz oder den Projektorgang unterwegs sein.
  // Nur ein weiterhin vorankommender Trupp mit echtem Auftrag zählt.
  if(dienst?.id==='R3'&&e.einsatz&&e.befehl<e.einsatz.length&&
    (e.aufbruch>s.t||e.ausstieg>s.t-.52||e.klinke&&s.t-e.klinke.beginn<1.4||
     e.schrittAm!=null&&s.t-e.schrittAm<2.6&&(e.dispatch||e.befehl>0)))return true
 }
 return false
}
function handfrei(s,e,p){
 return !e.board&&wirksam(e,s.t)&&!e.klinke&&!e.wind&&!e.aim&&!e.vy&&e.reload<=s.t&&
  Math.abs(e.y-p.y)<.38&&dist(e,p)<1.24&&schritt(s,e,p)&&
  clear(s,{x:e.x,y:e.y+1.13,z:e.z},{x:p.x,y:p.y+.76,z:p.z},.01)
}
export function stoert(s,p){
 return s.enemies.some(e=>handfrei(s,e,p))
}
export function senderSchritt(s,p,emit){
 const sw=s.sw
 const amKabel=s.enemies.find(e=>e.amKabel&&handfrei(s,e,p))||s.enemies.find(e=>handfrei(s,e,p))
 for(const e of s.enemies){
  if(e===amKabel){
   if(!e.amKabel){
    e.amKabel=s.t||.000001
    e.walk=0;e.wind=0;e.burstLeft=0;e.aim=null
    protokoll(s,e.posten,'Eingriff am Anschluss',e,e.id)
   }
  }else if(e.amKabel)delete e.amKabel
 }
 if(!sw.unterbruch!==!amKabel){
  const winde=sw.n===5&&!sw.bergung&&amKabel?.sw.reserve==='R3'
  const grund=winde?'Abschleppdienst an der Winde · Einweiser stoppen':
   amKabel?'Kontakt am Sender · Kabel lösen':'Bildleitung wieder frei'
  sound(emit,amKabel?'shortCircuit':'camera',p)
  emit({type:'hint',text:grund,duration:1.55})
  if(!amKabel)protokoll(s,'Sender','Fortsetzung',p)
 }
 sw.unterbruch=!!amKabel
}
export function kabelarbeit(s,e,dt){
 if(!e.amKabel)return false
 const sw=s.sw,n=sw.n,N=karte(s.op).nodes,p=n===5?buchse(sw,N.Bildwagen):N.Bildtechnik
 if(!sw.connected||sw.signal>=1||!p||!handfrei(s,e,p)){
  delete e.amKabel
  return false
 }
 e.walk=0;e.yaw+=clamp(angle(face(e,p)-e.yaw),-dt*4,dt*4)
 return true
}
export function beobachteWeg(s,e){
 if(!e.einsatz||e.board||e.sw.reserve!=='R3')return
 if(!e.schrittVon||len(e,e.schrittVon)>.75){e.schrittVon=pos(e);e.schrittAm=s.t}
}
