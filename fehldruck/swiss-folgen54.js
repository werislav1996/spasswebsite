// Nur die unmittelbare Vorgeschichte mitnehmen. Ein Kapitelstart über die
// Auswahl benutzt immer den originalen Dienstplan. Alle Fahrzeuge und Wachen
// gehören schon bei der Materialausgabe zum Nachfolgekapitel.
const faehrt=(s,v)=>v.hp>0&&!v.defekt&&v.zustand!=='bereit'&&
 (v.escaped||v.strecke>15)&&s.enemies[v.sitze[0]]?.hp>0
export function folge54(s){
 const q=s.sw
 switch(q.n){
  case 3:return q.konvoi.some(v=>['swiss03/vorhut','swiss03/verfolger','swiss03/kolonne'].includes(v.id)&&faehrt(s,v))?'vorwarnung':''
  case 4:return !s.stats.alarms&&!s.stats.detections?'unerkannt':''
  case 11:return q.konvoi.filter(v=>['tank','apc','van'].includes(v.kind)&&(!v.hp||v.defekt)).length>=2?'nachschub':''
  default:return ''
 }
}
export const bericht54={
 vorwarnung:'Ein Verfolger hat Meggen gewarnt. Die Torwache geht im Garten auf Streife.',
 unerkannt:'Keine Alarmmeldung aus der Villa. Der Transporter am Busrondell bleibt in Bereitschaft.',
 nachschub:'Zwei Fahrzeuge aus dem Thuner Verband fehlen. Der erste Transport aus Bern bleibt zurück.'
}
export function vorlauf54(s,art){
 if(art)s.sw.vorlauf54=art
 return s
}
export function folgeGueltig54(q){
 return q.vorlauf54===undefined||({4:'vorwarnung',5:'unerkannt',12:'nachschub'})[q.n]===q.vorlauf54
}
export function zurueckhalten54(s,r){
 return r.nr===1&&['unerkannt','nachschub'].includes(s.sw.vorlauf54)
}
