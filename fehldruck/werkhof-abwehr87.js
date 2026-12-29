import {posten88} from './werkhof-posten88.js'
import {dienst88} from './werkhof-dienst88.js'
// Mobile Verteidigung hält ihren gebuchten Platz im Baufeld. Nur die
// Einsatzposition bewegt sich. In der Baupause kehren alle zum Stellplatz
// zurück. Ein zerstörtes Fahrwerk wartet bis dahin auf die Werkstatt.
import {posten87,klang87} from './werkhof-posten87.js'
import {grad86,geschuetz86,vorrat86} from './werkhof-posten86.js'
import {feuer} from './werkhof-abwehr86.js'
import {aktiv85} from './werkhof-posten85.js'
import {clear,dist,len,stand,vec,sound} from './space.js'
import {floorAt} from './layout.js'
import {active} from './combat.js'

const fahrt=new WeakMap(),dienst=new WeakMap(),befehl=new WeakMap()
export const ort87=b=>fahrt.get(b)||b
export const einsatz87=b=>dienst.get(b)
export const beschleunigung87=(h,b)=>Math.max(befehl.get(b)>h.zeit?.25:0,fahrt.get(b)?.crew?.4:fahrt.get(b)?.fahrer?.3:0)
export const hoehe87={m2paar:1.54,m134paar:1.55,mk30:1.73,bofors:1.83,gepard:1.72,stinger:1.62,abfangrampe:1.69,
 jeep:1.58,schuetzenpanzer:1.7,flakmobil:1.74,funkbus:1.83,luftradar:2.26,kaserne:2.36}
const punkt=(b,y=1.05)=>({x:b.x,y:b.y+y,z:b.z})
const mobil=b=>(posten88[b.art]||posten87[b.art])?.mobil
export function kolonne87(s,dt,emit){
 const h=s.hof,aktiv=h.phase==='welle'
 for(const b of h.versorgung.bauten||[]){
  const tempo=mobil(b)
  if(!tempo)continue
  if(!aktiv||!aktiv85(h,b)){fahrt.delete(b);continue}
  let q=fahrt.get(b)
  if(!q){
   const hp=posten88[b.art]?.panzer||(b.art==='schuetzenpanzer'?1100:b.art==='jeep'?380:680)
   q={x:b.x,y:b.y,z:b.z,weg:0,richtung:1,hp,max:hp,vektor:vec(b.grundwinkel||0),pruefen:0}
   fahrt.set(b,q)
   sound(emit,'hofMotor87',b)
  }
  if(!(q.trupp>h.zeit)){
   q.trupp=h.zeit+.25
   q.crew=(h.soldaten87||[]).some(t=>t.hp>0&&t.fahrzeug88===b)
   if(q.crew&&q.hp>0)q.hp=Math.min(q.max,q.hp+4)
  }
  if(!q.hp||b.ausBis83>h.zeit||!b.rest)continue
  // Nur die nächste Teilstrecke freigeben, vor Türen, Truppen und anderen
  // Stellungen wenden. Günstige Sicht- und Abstandsprüfungen vor stand().
  if(q.pruefen<=h.zeit){
   q.pruefen=h.zeit+.2
   q.fahrer=(h.soldaten87||[]).some(t=>t.hp>0&&t.rolle==='fahrer'&&len(q,t)<8)
   const ziel=q.weg+q.richtung*(1+tempo*.2),x=b.x+ziel*q.vektor.x,z=b.z+ziel*q.vektor.z
   const nahe=t=>t.fahrzeug88!==b&&Math.abs(t.y)<1.8&&Math.abs(x-t.x)<1.6&&Math.abs(z-t.z)<1.6
   if(Math.abs(ziel)>8||nahe(s.p)||(h.soldaten87||[]).some(nahe)||
    h.versorgung.bauten.some(t=>t!==b&&nahe(ort87(t)))||Math.abs(floorAt(x,z,0,s))>.04||!stand(s,x,0,z,.91,1.78)){
    q.richtung*=-1;q.halt=q.pruefen
   }
   for(const e of s.enemies)if(active(s,e)&&len(q,e)<2.6&&clear(s,punkt(q),punkt(e))){
    q.hp=Math.max(0,q.hp-(e.typ==='pionier'?52:15))
    emit({type:'impact',pos:punkt(q),mat:'metal',force:4})
    if(!q.hp){sound(emit,'hofAusfall86',q);break}
   }
  }
  if(q.halt>h.zeit||!q.hp)continue
  q.weg+=q.richtung*tempo*dt
  q.x=b.x+q.weg*q.vektor.x;q.z=b.z+q.weg*q.vektor.z
 }
}
function melden(h,b,p,z,emit){
 const m=posten87[b.art]
 dienst.set(b,{ab:h.zeit,ziel:z})
 b.zeit=m.takt
 if(!m.höhe)b.rest=Math.max(0,b.rest-1)
 sound(emit,klang87(b.art),p)
}
function lage(s,b,p,emit){
 const h=s.hof,m=posten87[b.art],radar=b.art==='luftradar'
 let fund=false
 for(const e of [...s.enemies,...h.wagen]){
  const fahrzeug=!!e.front
  if(fahrzeug?!e.hp:!active(s,e))continue
  if(radar&&!(e.front==='Luft'||e.typ==='drohne'||e.aktion85?.drohnen?.length||e.hang83&&!e.hang83.einstieg84&&!e.hang83.schwimmen85))continue
  if(len(p,e)>m.radius||!radar&&!clear(s,p,punkt(e),.03,false,fahrzeug?e.id:null))continue
  e.markiert83=Math.max(e.markiert83||0,h.zeit+4);fund=true
 }
 if(!fund)return
 for(const q of h.versorgung.bauten){
  if(!geschuetz86.has(q.art)||!aktiv85(h,q)||len(p,ort87(q))>(radar?42:m.radius))continue
  if(!radar||posten88[q.art]?.luft||posten87[q.art]?.luft||['flak','ciws','abfang'].includes(q.art))befehl.set(q,h.zeit+3)
 }
 melden(h,b,p,null,emit)
}
function hilfe(s,b,p,emit){
 const h=s.hof,m=posten87[b.art],art=b.art,ammo=art==='depot'||art==='schuetzengraben'
 let ziel,anteil=1
 if(art!=='garage')for(const t of h.soldaten87||[]){
  const wert=ammo?t.mag/t.magMax:t.hp/t.maxHp
  if(!(wert<anteil)||art!=='lazarett'&&t.hp<=0||len(b,t)>(art==='schuetzengraben'?4:m.radius)||!clear(s,p,punkt(t)))continue
  if(art==='schuetzengraben'){
   const f=vec(b.grundwinkel||0)
   if((t.x-b.x)*f.x+(t.z-b.z)*f.z>0)continue
  }
  ziel=t;anteil=wert
 }
 if(ziel){
  if(ammo){ziel.mag=ziel.magMax;ziel.reserve88=4}
  else{
   if(ziel.hp<=0){ziel.totBis=0;ziel.dead=-1}
   ziel.hp=Math.min(ziel.maxHp,Math.max(0,ziel.hp)+(art==='kaserne'?10:45)+grad86(b)*8)
  }
  melden(h,b,p,punkt(ziel),emit)
  return
 }
 if(art!=='depot'&&art!=='garage')return
 for(const q of h.versorgung.bauten){
  const a=ort87(q)
  if(!aktiv85(h,q)||len(p,a)>m.radius)continue
  if(ammo?!geschuetz86.has(q.art):!mobil(q))continue
  const wert=ammo?q.rest/vorrat86(q):q.ausBis83>h.zeit?-1:a.hp/a.max
  if(!(wert<anteil)||!clear(s,p,punkt(a)))continue
  ziel=q;anteil=wert
 }
 if(!ziel)return
 const a=ort87(ziel)
 if(ammo)ziel.rest=Math.min(vorrat86(ziel),ziel.rest+Math.ceil(vorrat86(ziel)*(.22+grad86(b)*.04)))
 else{
  delete ziel.ausBis83
  if(a!==ziel)a.hp=Math.min(a.max,a.hp+240+grad86(b)*60)
 }
 melden(h,b,p,punkt(a),emit)
}
export function abwehr87(s,b,emit){
 const m=posten88[b.art]||posten87[b.art],a=ort87(b)
 if(m.mobil&&a.hp===0)return
 const p=punkt(a,m.achse||hoehe87[b.art]||1.2)
 if(m.schaden)return feuer(s,b,p,emit)
 if(posten88[b.art])return dienst88(s,b,emit)
 if(b.art==='luftradar'||b.art==='funkbus')return lage(s,b,p,emit)
 hilfe(s,b,p,emit)
}
