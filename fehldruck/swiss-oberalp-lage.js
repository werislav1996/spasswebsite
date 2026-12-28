// Bereitstellung hinter der Bergstation. Das Personal arbeitet unabhängig
// vom Kamerawinkel und nimmt auf dem vorhandenen Flugplan Platz.
import {clear,eyes,len} from './space.js'
import {wrackKontur,vorOrt} from './swiss-fuhrpark.js'

import {tafel} from './swiss-oberalp-berg.js'
export const abflugtext='Sonnrain · 01 Produktion, gelbes Heckband · 02 Kamera'
const einsatz=sw=>sw.konvoi.find(v=>v.id==='swiss09/leitung')
// Die Ziele folgen der tatsächlichen Besatzung. Beim Abbruch eines
// Auftrags darf auch ein intaktes Fahrzeug ohne Schützen verschwinden.
export function flugziel(s,N,ziel){
 const {sw,p}=s,o=sw.oberalp
 const aktiv=(id,sitz=1)=>sw.konvoi.find(v=>v.id==='swiss09/'+id&&v.hp>0&&!v.defekt&&vorOrt(v)&&
  v.sitze.some((i,k)=>k===sitz&&s.enemies[i]?.hp>0&&s.enemies[i].board===v.id&&!s.enemies[i].disarmed))
 const leitung=aktiv('leitung',0),reserve=aktiv('R3')
 if(p.x<1450&&leitung){
  if(o?.verdeckt&&!o.erkannt)return ziel('grat','Am Grat nach dem gelben Heckband suchen',N.Gebirgskamm)
  return ziel(o?.erkannt?'talflug':'transport','Transport verfolgen',leitung,2)
 }
 if(p.x<1450&&reserve)return ziel('alarmstart','Alarmstart · Suchheli am Grat abfangen',reserve,2)
 if(p.x<1450)return ziel('gratflug','Durch die Schneise ins Tal fliegen',N.Waldkante)
 if(p.x<2320){
  const raupe=p.x<1725&&p.z<500&&aktiv('raupe2')||aktiv('raupe1')
  if(raupe)return ziel(raupe.id.split('/')[1],'Pistenraupe im Tal ausschalten',raupe,1.6)
  if(leitung)return ziel('tal','Produktion bis zur Landepiste verfolgen',leitung,2)
 }
 const wache=aktiv('piste')
 if(wache)return ziel('piste','Pistenwache im Landeanflug stoppen',wache,1.6)
 if(reserve&&p.x<2750)return ziel('begleitung','Begleitheli über dem Tal abwehren',reserve,2)
 if(p.x<2590)return ziel('anflug','Anflug auf Schattenried decken',N.Flugplatzrand)
 return ziel('landung','Landezone am Flugplatz sichern',N.Flugplatzrand)
}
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
