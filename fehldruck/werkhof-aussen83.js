// Ein Auftrag pro Welle. Der Ort ist aus Welle und Einsatz ableitbar.
// Keine zufällige Neuwahl durch Pausieren oder Laden.
import {clear,dist,eyes,sound} from './space.js'
import {buche} from './werkhof-kasse.js'

const orte=[
 ['depot','Nachschub bergen','Stellwerk',48,-80,325,'Zwei Handgranaten'],
 ['rettung','Mechaniker retten','Busdepot',-99,-37,450,'80 HQ-Punkte'],
 ['strom','Netz zuschalten','Generatorhalle',99,-56,400,'Notstrom für die Welle'],
 ['geld','Geldtransport sichern','Frachter',18,78,725,'Transportprämie'],
 ['waffe','Werfer bergen','Güterwagen',-97,-72,375,'Gratisfund am Schrank'],
 ['posten','Funkposten zurückerobern','Schaltwarte',94,36,425,'60 Sekunden Ortung'],
 ['reserve','Reserveabwehr aktivieren','Kabelkanal',67,-16,475,'Die Torminen werden scharf',-3.2]
]
export function aussenOrt(h){
 // Die erste Runde behält die Zuordnung alter Spielstände. Jede weitere
 // Siebenergruppe ist eine vollständige neue Permutation ohne direkte Wiederholung.
 const block=Math.floor((h.welle-1)/7),k=(h.welle-1)%7
 // Bei Schrittweiten 1 bis 5 kann die letzte Position nie der um
 // eins weitergerückte Startpunkt der nächsten Gruppe sein.
 const takt=block?1+((h.seed%5+block*3)%5):1
 const i=(h.seed+block+k*takt)%7
 const [typ,name,ort,x,z,bonus,nutzen,y=0]=orte[i]
 return {typ,name,ort,x,y,z,bonus,nutzen}
}
export function aussenZiel(h){
 return h.aussen83&&h.gesichert83!==h.welle?aussenOrt(h):null
}
export function inReichweite(s,q){
 return !!q&&Math.abs(s.p.y-q.y)<.85&&dist(s.p,q)<2.65&&clear(s,eyes(s.p),{...q,y:q.y+.9},.16,true)
}
export function aussenFokus83(s){
 const q=aussenZiel(s.hof)
 return inReichweite(s,q)?{key:'bergung83',text:q.name,pos:q,count:1,index:1}:null
}
export function aufnehmen(s,i,emit){
 const h=s.hof
 if(!h.aussen83||!i.use||i.inputLocked||h.ego83||h.mg83||s.pose)return false
 const q=aussenZiel(h)
 if(!inReichweite(s,q))return false
 if(!h.bergung83){
  h.bergung83={start:h.zeit,welle:h.welle,ort:q}
  sound(emit,'hofRadar')
 }
 return true
}
export function aussenSchritt(s,emit){
 const h=s.hof,b=h.bergung83
 if(!b)return
 const q=b.ort
 if(!h.aussen83||b.welle!==h.welle||s.p.hp<=0||h.hp<=0||!inReichweite(s,q)){
  delete h.bergung83
  return
 }
 if(h.zeit-b.start<1.6)return
 delete h.bergung83
 if(h.gesichert83===h.welle||!buche(h,q.bonus,q.name,'aufgabe',q.typ))return
 h.gesichert83=h.welle
 h.auftraege83=(h.auftraege83||0)+1
 if(q.typ==='depot')s.w.grenades=Math.min(4,s.w.grenades+2)
 if(q.typ==='rettung')h.hp=Math.min(h.maxHp,h.hp+80)
 if(q.typ==='waffe')h.fund=true
 if(q.typ==='posten')h.signal83=h.zeit+60
 if(q.typ==='reserve')for(const tor of Object.values(h.versorgung.posten))tor.mine=true
 h.meldung=q.ort+' · '+q.nutzen;h.warnBis=h.zeit+3.5
 h.bergungBild83={...q,ab:h.zeit}
 sound(emit,q.typ==='rettung'?'hofSanitaet':q.typ==='strom'?'hofGenerator':'hofAufbau',q)
}
export function netz83(h){
 return !!h.strom83||h.gesichert83===h.welle&&aussenOrt(h).typ==='strom'
}
