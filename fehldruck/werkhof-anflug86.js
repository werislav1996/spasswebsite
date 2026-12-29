import {dach87} from './werkhof-hqbau84.js'
// Ziele liegen in Weltkoordinaten. Das Wechseln der Kamera bewegt weder
// ein Geschoss im Flug noch setzt es die Nachladeuhr zurück.
import {bezirke84,zentrum85,imBesitz} from './werkhof-felder85.js'
import {sensor,sensorblick88} from './werkhof-luftbahn.js'
import {dist,face,sound,vec,wall} from './space.js'
import {randX,randZ,kanalZ,hqHoehe} from './werkhof-plan.js'
import {strom86} from './werkhof-posten86.js'

export const orte86=[...bezirke84,{...zentrum85,id:4,y:hqHoehe}]
const gueltig=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Number.isFinite(p.y)&&
 Math.abs(p.x)<=randX&&p.z>=-randZ&&p.z<=kanalZ+3&&p.y>=-4&&p.y<=48
export const gueltigeZiele86=l=>Array.isArray(l)&&l.length===3&&l.every(p=>p===null||
 gueltig(p)&&Object.keys(p).length===3)
const zugriff=h=>!h.radarDefekt84&&!(h.stoerung>h.zeit)
export function merken86(s,id){
 const h=s.hof,a=h.luft
 if(![0,1,2].includes(id)||!a||a.flug||!zugriff(h))return 'Ruhendes Luftbild benötigt'
 const b=sensorblick88(h)
 const {x,y,z}=a.art==='ac'?a:wall(s,b,vec(b.yaw,b.pitch),b.far).at
 if(!gueltig({x,y,z}))return 'Ziel ausserhalb des Einsatzgebiets'
 const q=h.quartier84??={tore:{}}
 ;(q.preset86??=[null,null,null])[id]={x,y,z}
 h.bauNr=(h.bauNr||0)+1
 return 'Luftziel '+(id+1)+' gespeichert'
}

export function schnell86(h,id,emit){
 const a=h.luft,p=id===4?{...orte86[4],y:dach87(h)+2.65}:orte86[id]||h.quartier84?.preset86?.[id-5]
 if(!p)return 'Kein Ziel gespeichert'
 if(!zugriff(h))return 'Funk gestört'
 if(a?.flug)return 'Sinkflug aktiv'
 if(!a&&id===4&&h.dachblick84===0&&h.monitor83&&h.hqBild86){
  h.hqBild86=false;h.monitor83=false
  return 'Dachkamera aus'
 }
 if(orte86[id]&&(id===4||imBesitz(h,p))&&strom86(h,{revier85:id})){
  h.hqBild86=id===4&&!a
  h.dachblick84=id===4?0:5+id;h.monitor83=true;h.kamera83=0
 }
 if(a){
  a.kontakte88=[];a.kreis88=null;a.suche88=h.zeit+1
  if(a.art==='ac'||a.fach)Object.assign(a,{x:p.x,y:p.y,z:p.z})
  else{
   const b=sensor(a.wahl,h.zeit)
   a.yaw=face(b,p);a.pitch=Math.atan2(p.y-b.y,dist(b,p))
  }
 }else if(id<4&&!imBesitz(h,p))return 'Relais nicht in Besitz'
 else if(id>=5||!strom86(h,{revier85:id}))return 'Kamera nicht verfügbar'
 sound(emit,'hofPeilung86')
 return (a?'Luftziel':'Kamera')+' · '+(p.name||String(id-4))
}

export const alarm86=(h,id)=>h.druck84?.[id]>0&&h.tempo86?.[id]>0
export function zielalarm86(h,i,emit){
 if(h.phase!=='welle'||!h.quartier84?.auto86){h.gemeldet86=0;return}
 if(!zugriff(h)||h.luft?.flug||i?.fire||i?.pressed||i?.dx||i?.dy||i?.aim||h.luft?.fach&&(i?.x||i?.z))return
 // Restzeit bis zum Verlust, ohne Rundung auf volle Sekunden. Nur
 // das angeflogene Relais quittieren. Nach Entwarnung rückt das
 // nächste sofort nach. Bei Gleichstand bleibt das aktuelle Ziel.
 let neu,rest=Infinity
 for(const p of bezirke84){
  if(!imBesitz(h,p)||!alarm86(h,p.id)||!strom86(h,{revier85:p.id}))continue
  const t=(45-h.druck84[p.id])/h.tempo86[p.id]
  if(t<rest-1e-6||t<=rest+1e-6&&h.gemeldet86===1<<p.id){neu=p;rest=t}
 }
 if(!neu){h.gemeldet86=0;return}
 if(h.gemeldet86===1<<neu.id)return
 h.gemeldet86=1<<neu.id
 schnell86(h,neu.id,emit)
 h.meldung='Relais unter Angriff · '+neu.name;h.warnBis=h.zeit+2.5
 sound(emit,'hofRelaisflug86')
}
