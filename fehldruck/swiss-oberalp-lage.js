// Bereitstellung hinter der Bergstation. Das Personal arbeitet unabhängig
// vom Kamerawinkel und nimmt auf dem vorhandenen Flugplan Platz.
import {clear,eyes,len} from './space.js'
import {wrackKontur,vorOrt} from './swiss-fuhrpark.js'

import {tafel} from './swiss-oberalp-berg.js'
export const abflugtext='Sonnrain · 01 Produktion, gelbes Heckband · 02 Kamera'
const einsatz=sw=>sw.konvoi.find(v=>v.id==='swiss09/leitung')
export function helideck(s){
 const sw=s.sw
 if(sw.n!==9)return
 const gondel=sw.ride.flotte.find(v=>v.id==='gondel')
 const oben=sw.passed.gondel||sw.seat==='heli'||sw.belegt==='heli'||s.p.x>=394
 const kamera=sw.ride.flotte.find(v=>v.id==='heli')
 const leitung=einsatz(sw)
 for(const [v,meter] of [[leitung,145],[kamera,222]]){
  const da=!!oben||gondel.meter>=meter
  if(v.amDeck===da)continue
  v.amDeck=da;wrackKontur(s)
 }
}
export function oberalpLaden(s){
 const sw=s.sw
 if(sw.n!==9)return sw.oberalp===undefined
 const o=sw.oberalp??={empfang:false,ladung:null,verdeckt:false,erkannt:false}
 if(typeof o.empfang!=='boolean'||typeof o.verdeckt!=='boolean'||typeof o.erkannt!=='boolean'||
    o.erkannt&&!o.verdeckt||o.ladung!==null&&(!Number.isFinite(o.ladung)||o.ladung<0||o.ladung>s.t))return false
 helideck(s)
 return true
}
export function oberalpSchritt(s,emit){
 const {sw,p}=s,o=sw.oberalp
 helideck(s)
 const v=einsatz(sw)
 if(!vorOrt(v))return
 const meldung=text=>emit({type:'hint',text,duration:4})
 if(!o.empfang&&len(eyes(p),tafel)<5.4&&clear(s,eyes(p),tafel,.15,true)){
  o.empfang=true
  meldung(abflugtext)
 }
 if(o.ladung===null&&v.hp&&v.zustand==='bereit'&&p.y>=143.5&&p.x>506){
  o.ladung=s.t
  meldung('Auf dem Deck wird verladen · auf das Licht achten')
 }
 if(o.erkannt||sw.seat!=='heli'||p.x<820||p.x>1470||!v.hp)return
 // Der tatsächliche Sporn liegt zwischen den beiden Flugkorridoren.
 // Keine Zeitgrenze und keine Pflicht, das Ziel im Fadenkreuz zu halten.
 const frei=clear(s,eyes(p),{x:v.x,y:v.y+1.73,z:v.z},.05,true,v.id)
 if(!o.verdeckt&&!frei){
  o.verdeckt=true
  meldung('Felssporn · auf der Talseite nach dem gelben Heckband suchen')
 }else if(o.verdeckt&&frei){
  o.erkannt=true
  meldung('Gelbes Heckband wieder in Sicht · Produktion voraus')
 }
}
