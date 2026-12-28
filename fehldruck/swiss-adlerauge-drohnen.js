// Zwei Kameras im selben Tal. Martins Körper bleibt für Dienst und Treffer am Pult.
import {angle,clamp,clear,dist,eyes,face,len,sound,vec,add,flightObstacles} from './space.js'
import {aktiv} from './schwer.js'
import {aimHit,personenTreffer,rememberGuards} from './combat.js'
import {sprengprofil} from './ladungsprofile.js'
import {techniker,signale} from './swiss-adlerauge-zug.js'
import {discardInput} from './fokus.js'
import {resetTrigger} from './weapons.js'
import {adlerBediener,adlerPult} from './swiss-adlerauge-karte.js'
import {talAbfangen,talKoerper} from './swiss-adlerauge-fahrzeuge.js'
import {lokal} from './swiss-fahrzeugrahmen.js'
import {eingabeart} from './eingabeart.js'

const namen=new Map([
 ['swiss13/apcWest','Panzerfahrzeug West'],['swiss13/apcOst','Panzerfahrzeug Ost'],
 ['swiss13/R2','Transportheli'],['swiss13/heliAngriff','Angriffsheli']
])
const bahnen=[
 {id:'droneWest',name:'Passstrasse',x:-24,y:66,z:-44,r:10,ziel:{x:-17,y:11.4,z:-89}},
 {id:'droneOst',name:'Ostportal',x:66,y:74,z:-56,r:12,ziel:{x:42,y:11.4,z:-87}}
]
export function drohnenOrt(wahl,t){
 const b=bahnen[wahl],a=t*(wahl?-.024:.021)+wahl
 return {x:b.x+b.r*Math.cos(a),y:b.y,z:b.z+b.r*Math.sin(a),yaw:a+(wahl?0:Math.PI),id:b.id,name:b.name}
}
export const neueDrohnen=()=>({bereitAb:0,wahl:0,aktiv:null,angriff:null})
export const ladezeit=10
export function predatorRest(s){
 const rest=(s.sw.adlerauge.drohnen.bereitAb??0)-s.t
 return Math.max(0,Math.round(rest*1e8)/1e8)
}
export const amPult=s=>!!s.sw?.adlerauge?.drohnen?.aktiv
export const pultGriff=(s,opt)=>{
 const a=s.sw?.adlerauge?.drohnen?.aktiv
 return a?.hand&&!opt.motion&&s.t-a.ab<.14
}
export function drohnenBlick(s){
 if(!amPult(s))return null
 const {wahl,aktiv:a,angriff:q}=s.sw.adlerauge.drohnen
 const optik={fov:a.zoom?16:48,far:480}
 if(q)return {...q.ort,yaw:q.yaw,pitch:q.pitch,id:'sinkflug',...optik}
 return {...drohnenOrt(wahl,s.t),yaw:a.yaw,pitch:a.pitch,...optik}
}
export function pultAktion(s){
 const p=s.p
 if(amPult(s))return {key:'drohne',pos:adlerPult,text:'Zurück zum Gewehr'}
 if(s.sw?.n!==13||s.stage<3||s.stage>=6||!p.ground||s.transit||p.motion||s.held||
    len(p,adlerBediener)>1.1||p.z<1.67||Math.abs(angle(face(p,adlerPult)-p.yaw))>1.06||
    Math.abs(Math.atan2(adlerPult.y-eyes(p).y,dist(p,adlerPult))-p.pitch)>.92||
    !clear(s,eyes(p),adlerPult,.36))return null
 return {key:'drohne',pos:adlerPult,text:'Drohne übernehmen'}
}

// Der Eingabepuffer und die im Fokus vorgemerkten Impulse gehören zur alten Ansicht.
function wechseln(s,emit){
 resetTrigger(s.w);discardInput(s)
 emit({type:'sitzwechsel'})
 sound(emit,'camera',adlerPult)
}
function einschalten(s,emit){
 const d=s.sw.adlerauge.drohnen,b=drohnenOrt(d.wahl,s.t),ziel=bahnen[d.wahl].ziel
 d.aktiv={yaw:face(b,ziel),pitch:Math.atan2(ziel.y-b.y,dist(b,ziel)),zoom:false,
  ab:s.t,geraet:eingabeart,ziel:null,grund:'Freier Schuss',gehalten:true}
 wechseln(s,emit)
}
export function uebernehmen(s,emit=()=>{}){
 if(amPult(s))return drohneZurueck(s,emit)
 if(!pultAktion(s))return false
 if(s.enemies.some(e=>aktiv(s,e)&&len(e,adlerBediener)<2.3&&clear(s,eyes(e),eyes(s.p)))){
  emit({type:'hint',text:'Angreifer am Pult · Nische sichern'});return true
 }
 const w=s.w
 if(s.pose||w.reload||w.install||w.switchUnder||w.outgoing||w.swing||w.contact||w.mode){
  emit({type:'hint',text:'Waffe zuerst bereit machen'});return true
 }
 if(s.sw.adlerauge.drohnen.angriff){emit({type:'hint',text:'Angriff läuft'});return true}
 s.p.speed=0;s.p.sprinting=false
 einschalten(s,emit)
 s.sw.adlerauge.drohnen.aktiv.hand=true
 return true
}
export function drohneZurueck(s,emit=()=>{}){
 if(!amPult(s))return false
 // Auch Eingabetreiber ohne Browserpuffer müssen den Abzug erst loslassen.
 if(s.sw.adlerauge.drohnen.aktiv.feuer)s.w.triggerLock=true
 s.sw.adlerauge.drohnen.aktiv=null
 s.sw.adlerauge.drohnen.angriff=null
 wechseln(s,emit)
 return true
}
export function schwenken(s,i){
 const {aktiv:a,angriff:q}=s.sw.adlerauge.drohnen
 a.feuer=!!i.fire
 if(q&&q.ende!==null)return
 if(q&&!i.fire)q.losgelassen=true
 a.zoom=!!i.aim
 // Zwischen Welttakten dürfen sich Eingaben aufsummieren. Die Ansicht folgt
 // im Flug ausschliesslich der tatsächlich geflogenen Richtung.
 const faktor=i.aim?.29:.79
 a.yaw=angle(a.yaw+(i.dx||0)*faktor)
 a.pitch=clamp(a.pitch+(i.dy||0)*faktor,-1.56,q?-.07:.17)
 if(q)a.yaw=angle(q.kurs+clamp(angle(a.yaw-q.kurs),-1.12,1.12))
}
export function kamerarauch(s,o,t){
 const v={x:t.x-o.x,y:t.y-o.y,z:t.z-o.z}
 const ll=v.x*v.x+v.y*v.y+v.z*v.z||1
 return s.clouds.some(q=>{
  if(q.until<=s.t)return false
  const n=clamp(((q.x-o.x)*v.x+(q.y+.6-o.y)*v.y+(q.z-o.z)*v.z)/ll)
  return len(add(o,v,n),{...q,y:q.y+.6})<2.7
 })
}
const schutzabstand=sprengprofil({id:'rocket'}).radius
function zuNahAmFahrzeug(q,p){
 const r=lokal(q,p)
 return Math.hypot(Math.max(0,Math.abs(r.x)-q.w/2),Math.max(0,Math.abs(r.z)-q.d/2),
  Math.max(0,Math.abs(r.y)-q.h/2))<schutzabstand
}
const bahn=q=>q.id==='wagen1'||q.id==='wagen2'
function zugGefahr(liste,p){
 return liste.some(q=>bahn(q)&&zuNahAmFahrzeug(q,p))
}
// Die Dienstkennung verknüpft jede bekannte Rolle mit ihrer tatsächlichen
// Spielfigur. Ein numerischer Index allein ist keine Schussfreigabe.
const rollen=new Set(['guard','sniper','radio','shield','heavy','melee'])
export function fussgegner(s,e){
 return !!e&&s.enemies[e.id]===e&&e.sw?.key===e.posten&&e.posten?.startsWith(s.op+'/')&&
  rollen.has(e.kind)&&!e.board&&!e.ko&&!e.resigned&&!e.protected&&!e.friendly&&!e.civilian&&
  (!e.faction||e.faction==='enemy')&&aktiv(s,e)
}
export function zivilpunkt(zug,i){
 const status=zug.personen?.[i]?.status
 if(zug.gesichert||status==='tot'||status==='gerettet')return null
 const p=techniker(zug,i)
 return {x:p.x,y:p.y+1.04-(p.sitz||0)*.24,z:p.z}
}
// Techniker sind keine Gewehrziele. Auch auf dem Weg zu den Wagen
// schneidet der Sensor ihre Position mit dem gesamten Flugsegment.
function personenschutz(s,von,bis,abstand){
 const u={x:bis.x-von.x,y:bis.y-von.y,z:bis.z-von.z},ll=u.x*u.x+u.y*u.y+u.z*u.z||1
 const zuNah=p=>{
  if(!p)return false
  const k=clamp(((p.x-von.x)*u.x+(p.y-von.y)*u.y+(p.z-von.z)*u.z)/ll)
  return len(p,bis)<abstand||len(p,add(von,u,k))<.86
 }
 const zug=s.sw.adlerauge.zug
 for(let i=0;i<zug.passagiere.length;i++)if(zuNah(zivilpunkt(zug,i)))return 'Techniker in Gefahr'
 if(zuNah(eyes(s.p)))return 'Eigene Position'
 for(const e of s.enemies){
  if(e.hp>0&&!e.escaped&&!e.onCall&&!e.board&&!fussgegner(s,e)&&zuNah(eyes(e)))return 'Person geschützt'
 }
 return null
}
// Vorschau und Einschlag prüfen dieselben Schutzzonen. Auf dem Weg zum Kontakt
// können sich der Zug, ein Techniker oder eine Rauchwolke bewegt haben.
function sperre(s,von,hit,liste,flug=false){
 if(kamerarauch(s,von,hit.at))return flug?'Sicht verloren':'Rauch im Sichtfeld'
 if(hit.body?.kind==='werksbahn'||zugGefahr(liste,hit.at))return flug?'Zug · gesperrt':'Zug im Gefahrenbereich'
 if((hit.victim||hit.body&&!hit.body.fahrzeug)&&liste.some(q=>!bahn(q)&&!namen.has(q.id)&&zuNahAmFahrzeug(q,hit.at)))
  return 'Transporter im Gefahrenbereich'
 if(hit.victim&&!fussgegner(s,hit.victim))return hit.victim.board?'Kabine geschützt':'Person geschützt'
 if(hit.body?.kind==='schutztor'||hit.body?.kind==='sonnrain'&&signale.some(p=>
   Math.abs(hit.body.x-p.x)<.7&&Math.abs(hit.body.z-p.z)<.4))return 'Anlage geschützt'
 return personenschutz(s,von,hit.at,flug&&!hit.body&&!hit.victim?0:schutzabstand)
}
export function drohnenZiel(s){
 const b=drohnenBlick(s),u=vec(b.yaw,b.pitch),treffer=aimHit(s,b,u,240)
 const k=treffer.body,id=k?.fahrzeug,e=treffer.victim,liste=talKoerper(s)
 const grund=sperre(s,b,treffer,liste)
 if(grund)return {grund,entfernung:treffer.d}
 if(e)return {art:'person',id:e.id,grund:e.shield?'Schildträger':e.kind==='sniper'?'Distanzschütze':'Fussgegner',entfernung:treffer.d}
 if(!namen.has(id))return {grund:id?'Transporter · geschützt':k?'Einschlagpunkt':'Freier Schuss',entfernung:treffer.d}
 const v=liste.find(q=>q.id===id)
 if(!v?.aktiv)return {grund:'Fahrzeug ausser Gefecht',entfernung:treffer.d}
 return {art:'fahrzeug',id,grund:namen.get(id),entfernung:treffer.d}
}
// Flüchtige Schnitte der beweglichen Welt, getrennt von Gewehrgeschossen.
// Keine Szene und keine Körperreferenz gelangen in einen Spielstand.
const spuren=new WeakMap()
function vormerken(s,q){
 let p=spuren.get(q)
 if(!p){p={foes:[]};spuren.set(q,p)}
 rememberGuards(s,p);flightObstacles(s,p)
}
export const flugtempo=q=>q.tempo*(q.boost?1.8:1)
function anflug(s,d,i,dt,emit){
 const q=d.angriff,a=d.aktiv
 if(q.ende!==null){
  if(s.t-q.ende>=.62)drohneZurueck(s,emit)
  return
 }
 const beginn=s.t-dt
 let kontakt=s.t
 function ende(ergebnis){
  q.ende=kontakt
  q.ergebnis=ergebnis
 }
 const liste=talKoerper(s)
 if(!q.boost&&q.losgelassen&&i.pressed){
  q.boost=true
  q.bis=beginn+q.rest/flugtempo(q)
 }
 if(!i.fire)q.losgelassen=true
 // Ein Boost verbraucht denselben Weg schneller. Auch beim letzten
 // langen Schritt darf die Spitze das ursprüngliche Ende nie überfliegen.
 const tempo=flugtempo(q)
 dt=Math.min(dt,q.rest/tempo)
 const folge=1-Math.exp(-18*dt),schritt=dt*1.32
 const drehen=winkel=>clamp(winkel*folge,-schritt,schritt)
 q.yaw=angle(q.yaw+drehen(angle(a.yaw-q.yaw)))
 q.pitch+=drehen(a.pitch-q.pitch)
 const von=q.ort,u=vec(q.yaw,q.pitch)
 const hit=aimHit(s,von,u,dt*tempo,spuren.get(q))
 kontakt=beginn+hit.d/tempo
 q.ort=hit.at
 q.rest=Math.max(0,q.rest-hit.d)
 const grund=sperre(s,von,hit,liste,true)
 if(grund)return ende(grund)
 if(hit.victim||hit.body){
  // Der erste tatsächliche Kontakt entscheidet, auch nach einer Kursänderung.
  const id=hit.body?.fahrzeug
  if(!id){
   const vorher=s.stats.hits
   ende('Einschlag')
   personenTreffer(s,hit,u,q.start,fussgegner,emit)
   if(s.stats.hits>vorher)q.ergebnis='Treffer'
   return
  }
  if(!namen.has(id))return ende('Transporter · geschützt')
  // Vor der Wirkung abschliessen. Auch nachlaufende Eingaben können den
  // ersten Kontakt nicht wiederholen oder auf eine andere Hülle umlenken.
  ende('Treffer')
  if(!talAbfangen(s,id,emit))q.ergebnis='Ziel ausgefallen'
 }else if(q.rest<=1e-8)ende('Verfehlt')
 else vormerken(s,q)
}
export function drohnenSchritt(s,i,dt,emit){
 const d=s.sw.adlerauge.drohnen,a=d.aktiv
 if(!a)return
 if(i.use||i.cancel||eingabeart!==a.geraet||s.mode!=='play'||s.stage<3||s.stage>=6||s.p.hurt>=a.ab){
  drohneZurueck(s,emit);return
 }
 if(d.angriff)return anflug(s,d,i,dt,emit)
 if(i.alt){d.wahl=1-d.wahl;einschalten(s,emit);return}
 const {art,id,grund,entfernung}=drohnenZiel(s)
 a.grund=grund;a.entfernung=entfernung;a.ziel=id??null
 const impuls=i.pressed&&!a.gehalten
 a.gehalten=!!i.fire
 if(!impuls||predatorRest(s))return
 const {x,y,z,yaw,pitch}=drohnenBlick(s)
 d.bereitAb=s.t+ladezeit
 // Auch beim Start direkt über einem Dach bleibt die Rakete lenkbar.
 const tempo=Math.max(35,entfernung)/3.5
 d.angriff={art:art??'frei',ziel:id??null,ab:s.t,bis:s.t+5.4,ende:null,start:{x,y,z},ort:{x,y,z},kurs:yaw,yaw,pitch,
  tempo,rest:tempo*5.4,losgelassen:!i.fire,boost:false}
 vormerken(s,d.angriff)
 sound(emit,'latch',adlerPult)
}
// Erst nach der Rückkehr speichern. Keine Kamera oder offene Wirkung wiederbeleben.
export function pruefeDrohnen(s){
 const d=s.sw?.adlerauge?.drohnen
 if(!d||typeof d!=='object')return false
 // Alte Kontrollpunkte enthalten zwei Magazine und starten nachgeladen.
 const alt=Array.isArray(d.ladungen)&&d.ladungen.length===2&&[0,1].every(i=>[0,1,2].includes(d.ladungen[i]))
 if('ladungen' in d&&!alt)return false
 return (d.bereitAb===undefined?alt:Number.isFinite(d.bereitAb)&&d.bereitAb>=0&&d.bereitAb<=s.t+ladezeit+1e-8)&&
  [0,1].includes(d.wahl)&&d.aktiv===null&&d.angriff===null
}
