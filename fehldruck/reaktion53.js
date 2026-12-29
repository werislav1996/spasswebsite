// Gemeinsame Weltzeit für Modell, Blick, Mündung und Trefferprüfung.
// Auch ein sofortiger Richtungswechsel in einer Salve beginnt an der
// aktuellen Gelenkposition. Gespeichert werden nur kurze lokale Abstände.
import {versorgt56} from './haltung56.js'
import {gueltigeFolgen55,ueberlagern55} from './nachwirkung55.js'
import {profil53} from './reaktionsprofil53.js'
import {brandPanik} from './brand.js'

const gelenke=['hip','chest','abdomen','head','eye','shoulderL','armL','handL','shoulderR','armR','handR',
 'thighL','legL','footL','thighR','legR','footR','muzzle']
const glatt=q=>q<=0?0:q>=1?1:q*q*(3-2*q)
const puls=(alter,spitze,dauer)=>glatt(Math.min(alter/spitze,(dauer-alter)/(dauer-spitze)))

export function folge53(e,t,p,vorgaenger){
 if(!p||!vorgaenger||!(t>vorgaenger.at&&t-vorgaenger.at<.46)||!e.hp||brandPanik(e,t))return
 const werte=[]
 for(const k of gelenke){
  const q=p[k]
  if(!q)return
  werte.push(q.x-e.x,q.y-e.y,q.z-e.z)
 }
 // Ein einzelner, bereits gemischter Anfangszustand, keine Historie.
 e.nachlauf53={at:t,werte}
}

export function uebergang53(e,p,t){
 const q=e.nachlauf53
 if(!q||t<q.at||t>=q.at+.169||brandPanik(e,t)||e.ko||e.resigned||e.versorgungSeit!=null||e.assisting!=null)return
 const alt=1-glatt((t-q.at)/.169)
 let n=0
 for(const k of gelenke){
  const ziel=p[k]
  ziel.x+=alt*(e.x+q.werte[n++]-ziel.x)
  ziel.y+=alt*(e.y+q.werte[n++]-ziel.y)
  ziel.z+=alt*(e.z+q.werte[n++]-ziel.z)
 }
}

// Nach dem Treffer entlastet die Wache das betroffene Bein. Die beiden
// kurzen Ausfallschritte sind gegenphasig. Der Weg des Schwerpunkts
// bleibt beim kollisionsgeprüften Schub der normalen Bewegung.
export function ausgleich53(e,t){
 const h=e.impact?.last
 if(!h?.zone||!Number.isFinite(h.at)||brandPanik(e,t)||e.resigned||e.assisting!=null||e.rescuedBy!=null||e.versorgungSeit!=null||
    h.load==='soft'||h.material==='shield')return
 const zeit=t-h.at
 if(zeit<0||zeit>=3||zeit>=2.65&&!(e.impact.folgen55?.length>1||h.detail==='abdomen'))return
 const links=h.zone.endsWith('L'),seite=links?-1:1
 const kraft=Math.min(1,(e.impactWeight||0)*1.94)
 const art=profil53(h.id,h.load,h.spreng53)
 // Eine Schrotpatrone besitzt auch bei zeitversetzt eintreffenden Körnern
 // nur eine Spitze. Ein schneller Folgeschuss setzt erst auf dem Vorimpuls an.
 const alter=t+.35-(e.impact.flinchUntil??h.at+.35)
 const hub=art.hub*kraft*puls(alter,art.spitze,art.dauer)
 const lauf=h.aktion==='run'&&h.zone.startsWith('leg')
 const fall=e.impact.posture==='fall'
 const schritt=lauf?zeit/(fall?.41:.67):0
 const welle=schritt<1?Math.sin(schritt*2*Math.PI)*seite*kraft:0
 const knie=h.detail==='knee'?puls(zeit,.22,.58)*kraft:0
 const deckung=h.aktion==='cover'?puls(zeit,.32,.72)*kraft:0
 const schulter=h.detail==='shoulder'?puls(zeit,.147,.59)*kraft:0
 const hand=h.detail==='hand'?puls(zeit,.082,.38)*kraft:0
 const bauch=h.detail==='abdomen'?puls(zeit,.295,.72)*kraft:0
 // Eine zweite, langsamere Phase nach dem kurzen Rückstoss. Bei der
 // Versorgung oder einem Sturz übernehmen die eigenen Bewegungen.
 const ruhe=e.hp&&e.impact.posture==='stand'&&!versorgt56(e,h,t)?kraft*puls(zeit-.18,.58,2.4):0
 const luft=ruhe*(h.detail==='vest'?.79:h.detail==='chest'||h.detail==='back'?1:0)
 const benommen=h.zone==='head'?ruhe:0
 const hang=h.zone.startsWith('arm')?ruhe:0
 const hinken=h.zone.startsWith('leg')?ruhe:0
 return {seite,welle,knie,deckung,schulter,hand,bauch,hub,luft,benommen,hang,hinken,folgen:ueberlagern55(e,t)}
}

export function reflex53(e,t){
 const q=e.vorbei53
 if(!q?.aktiv||t<q.at||t>=q.at+.55||brandPanik(e,t)||e.hit>=q.at||e.schreckBis>t||e.resigned)return 0
 return puls(t-q.at-.052,.125,.484)
}

export function gueltigeReaktion53(s,e){
 const q=e.nachlauf53,n=e.vorbei53,a=e.panik53,b=e.zeuge56
 const zeit=x=>Number.isFinite(x)&&x>=0&&x<=s.t+.01
 const h=e.impact?.last
 return (e.umgriff56==null||zeit(e.umgriff56)&&e.kind==='guard'&&
   (h?.zone==='armL'||h?.zone==='armR')&&e.umgriff56>=h.at&&e.umgriff56<=h.at+1.241)&&
  (b==null||zeit(b.at)&&Number.isFinite(b.richtung)&&Math.abs(b.richtung)<=Math.PI&&e.schreckBis!=null)&&
  gueltigeFolgen55(s,e.impact)&&(h?.lader53==null||h.lader53===true&&h.aktion==='reload')&&
  (h?.spreng53==null||h.spreng53===true)&&
  (q==null||zeit(q.at)&&Array.isArray(q.werte)&&q.werte.length===3*gelenke.length&&
  q.werte.every(x=>Number.isFinite(x)&&Math.abs(x)<3.65))&&
  (n==null||zeit(n.at)&&[-1,1].includes(n.seite)&&typeof n.aktiv==='boolean'&&(!n.aktiv||!!e.impact))&&
  (a==null||zeit(a.at)&&typeof a.schwer==='boolean')
}
