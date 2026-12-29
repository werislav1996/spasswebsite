import {karte} from './swiss-karte.js'
import {fundplan} from './swiss-fundplan.js'
import {profil} from './swiss-profil.js'
import {greifbar} from './beute.js'
import {dist,sound,stand} from './space.js'
import {capacity,freieReserve,nachtrag,GUNS,makeGun} from './weapons.js'
import {zusatzwaffen} from './swiss-zuerich-fundorte.js'
import {unbewaffnet} from './swiss-auftakt.js'
import {fitsSlot} from './ausruestung.js'
import {validLoad,initialAmmo,limit,addReserve,reserveOf} from './munition.js'

const name={verband:'Verband',set:'Erste-Hilfe-Set',koffer:'Sanitätskoffer',station:'Sanitätsstation',
 platte:'Schutzplatte',ersatz:'Ersatzplatten',weste:'Schutzweste',klein:'Munition',mittel:'Munitionspaket',gross:'Grosse Kiste'}
const einheit={hp:'Gesundheit',armor:'Rüstung',ammo:'Schuss'}
const regel=(s,k)=>s.rules?.includes(k)
const plan=s=>fundplan(karte(s.op),s.difficulty)
// Gekennzeichnete Fächer werden nur beim Antritt oder genau einmal
// für einen älteren Stand bestückt. Eine leere Ablage ist ein gültiger
// Tauschzustand, eine fehlende bei aktuellem Kennzeichen ein Lesefehler.
export function auslagenFuellen(s,m,faecher=m.auslagen){
 s.sw.auslagen=11
 for(const f of faecher){
  const g=makeGun(f.waffe)
  g.reserve=f.selten?({bow:3,flare:1,rocket:1,gl:1,taser:2}[g.id]??0):0
  initialAmmo(g,'normal',true)
  s.items[f.id]=g
 }
}
export function ladeAuslagen(s,m){
 if(!objekt(s.items))return false
 const version=s.sw.auslagen
 if(version===11)return true
 if(version!==undefined&&![1,2,3,4,5,6,7,8,9,10].includes(version))return false
 // Pro Generation nur die neu dazugekommenen Ablagen ergänzen.
 // Bereits geleerte Fächer bleiben leer, auch bei einem Sprung von 1 auf 7.
 const neu=m.auslagen.filter(f=>f.ausgabe>(version??0))
 // 5.3 schrieb beim ersten Wechsel auf den leeren Geräteplatz undefined.
 // Nur die eindeutig belegte Lücke rekonstruieren. Die Inventarprüfung
 // kontrolliert weiterhin alle Modellnummern und die Gesamtzahl.
 if(version===10&&!s.startGeraet53&&s.w?.slots?.[3]){
  const fehlt=m.auslagen.filter(f=>f.ausgabe<=10&&!Object.hasOwn(s.items,f.id))
  if(fehlt.length===1&&fehlt[0].waffe===s.w.slots[3].id)s.items[fehlt[0].id]=null
 }
 if(neu.some(f=>Object.hasOwn(s.items,f.id)))return false
 // Im alten Raum konnte ein Kontrollpunkt exakt auf einer heutigen
 // Stellfläche liegen. Nur überlappende Figuren verschieben, auf
 // derselben Etage zur vorab geprüften offenen Seite.
 for(const f of m.auslagen.filter(f=>f.versetzt54||neu.includes(f))){
  const c=Math.round(Math.cos(f.winkel)),d=Math.round(Math.sin(f.winkel))
  for(const p of [s.p,...s.enemies]){
   if(p.board||p.escaped||p.hp<=0||p===s.p&&s.sw.seat||Math.abs(p.y-f.boden)>.22||
      Math.abs(p.x-f.x)>(d?.87:1.26)||Math.abs(p.z-f.z)>(d?1.26:.87)||
      stand(s,p.x,p.y,p.z,.33))continue
   const platz=[0,.84,-.84].map(u=>({x:f.x+d*1.36+c*u,y:f.boden,z:f.z+c*1.36-d*u}))
    .find(q=>stand(s,q.x,q.y,q.z,.34)&&![s.p,...s.enemies].some(b=>b!==p&&b.hp>0&&!b.board&&Math.abs(b.y-q.y)<.8&&dist(b,q)<.72))
   if(!platz)return false
   Object.assign(p,platz)
   if(p!==s.p){p.route=[];delete p.gang}
  }
 }
 auslagenFuellen(s,m,neu)
 return true
}
export function zuercherWaffen(){
 return Object.fromEntries(Object.entries(zusatzwaffen).map(([key,id])=>{
  const g=makeGun(id)
  g.mag=g.reserve=0
  initialAmmo(g,'normal',true)
  return [key,g]
 }))
}
export function uebernehmeFunde(s,alt){
 if(!objekt(s.items))return false
 if(!alt)return true
 if(Object.keys(s.items).length)return false
 s.items=zuercherWaffen()
 if(s.sw.vorrat===undefined)return true
 const bisher=s.sw.vorrat?.funde,orte=plan(s).funde
 if(!objekt(bisher)||Object.keys(bisher).length!==orte.length||orte.some(f=>!Object.hasOwn(bisher,f.altId)))return false
 // Erst nach dem vollständigen Abgleich umschlüsseln. Einige neue Namen
 // waren vorher andere Fundorte. Die gebundenen Restmengen bleiben intakt.
 s.sw.vorrat.funde=Object.fromEntries(orte.map(f=>[f.id,bisher[f.altId]]))
 return true
}
function anlegen(s){
 const v={profil:s.difficulty??'normal',funde:{},kontrollpunkte:{},notreserve:0}
 for(const f of plan(s).funde)v.funde[f.id]={genommen:0,erreicht:null}
 // Ein alter Stand hat den letzten Kontrollpunkt bereits besucht.
 if(s.checkpoint>1)v.kontrollpunkte[s.checkpoint]={hp:0,armor:0,ammo:0}
 s.sw.nachschub=1
 return s.sw.vorrat=v
}
export function vorrat(s){return s.sw.vorrat??anlegen(s)}
export function fundorte(s){vorrat(s);return plan(s).funde}
export function inDerNaehe(s){vorrat(s);return plan(s).nah(s.p.x,s.p.z)}
const griffhoehe={verband:.06,set:.105,koffer:.16,station:.62,platte:.04,ersatz:.08,weste:.11,klein:.08,mittel:.13,gross:.18}
export function fundziel(f){
 const h=f.traeger?griffhoehe[f.modell??f.art]:f.art==='station'?.62:.14
 return {...f,y:f.y+h}
}
export function erreichbar(s,f){
 return !unbewaffnet(s)&&Math.abs(s.p.y-(f.boden??f.y))<.54&&dist(s.p,f)<=2.46&&greifbar(s,fundziel(f))
}

// Für einen kleinen oder mittleren Fund wird bei der ersten wirklichen
// Entnahme genau eine Packung für die geführte Waffe angebrochen. Eine
// grosse Kiste hat je einen getrennten Bestand für die beiden Hauptplätze.
// Nach einem Tausch, Umbau oder Laden bleibt die angebrochene Packung gleich.
const selten={gm94:2,piat:1,gl:1,rocket:1,quad:1,sechser:2,flare:1,bow:3,m82:3,flamer:30,gatling:40,rivet:2,nail:7,taser:2}
function patronenzahl(s,f,g){
 if(f.m82)return g.id==='m82'?f.m82:0
 const p=profil(s),faktor=(regel(s,'spar')?.33:1)*(regel(s,'ueberleben')?.5:1)
 const menge=selten[g.id]
 if(menge!==undefined&&f.art!=='gross')return 0
 return Math.round((menge??p[f.art]*capacity(g))*faktor)
}
function packungen(s,f){
 if(f.m82)return [{id:'m82',magazine:'standard',sorte:'normal',rest:f.m82}]
 const {w}=s,a=f.art==='gross'?[1,2]:[...new Set([w.slot,1,2,0])],list=[]
 for(const j of a){
  const g=w.slots[j]
  if(!g||g.id==='bar')continue
  const n=patronenzahl(s,f,g)
  if(!n)continue
  list.push({id:g.id,magazine:g.magazine??'standard',sorte:g.baseLoad??'normal',rest:n})
  if(f.art!=='gross')break
 }
 return list
}
function punkte(s,f){
 if(f.typ==='hp'&&regel(s,'ohne'))return 0
 const n=profil(s)[f.art]
 return regel(s,'ueberleben')?Math.min(n,f.typ==='hp'?28:6):n
}
export function menge(s,f){
 const q=vorrat(s).funde[f.id]
 if(!q)return 0
 if(f.typ!=='ammo')return punkte(s,f)-q.genommen
 return (q.packungen??packungen(s,f)).reduce((n,p)=>n+p.rest,0)
}
export function vorhanden(s,f){
 const q=vorrat(s).funde[f.id]
 return !!q&&(f.typ==='ammo'?!q.packungen||q.packungen.some(p=>p.rest):q.genommen<punkte(s,f))
}
function buchen(w,g,n){
 g.reserve+=n
 nachtrag(w,g,n)
}
function zahl(s,f,nehmen=false){
 const q=vorrat(s).funde[f.id]
 if(f.typ!=='ammo')return Math.max(0,Math.min(menge(s,f),(f.typ==='hp'?100:30)-s.p[f.typ]))
 const list=q.packungen??packungen(s,f)
 let sum=0
 for(const p of list){
  const g=s.w.slots.find(g=>g?.id===p.id&&(f.m82||(g.baseLoad??'normal')===p.sorte))
  if(!g)continue
  if(f.m82&&g.baseLoad){
   const n=Math.min(p.rest,Math.max(0,limit(g.id,'normal')-reserveOf(g,'normal')-(g.rounds||[]).filter(k=>k==='normal').length))
   if(nehmen&&n){addReserve(g,'normal',n);p.rest-=n}
   sum+=n
   continue
  }
  const n=Math.min(p.rest,freieReserve(s.w,g))
  if(nehmen&&n){buchen(s.w,g,n);p.rest-=n}
  sum+=n
 }
 if(nehmen&&sum)q.packungen=list
 return sum
}
export function fundtext(s,f){
 const n=zahl(s,f),rest=menge(s,f)
 const hinweis=n?'+'+n+' '+einheit[f.typ]:f.typ==='ammo'?
  (rest?'Reserve voll oder Modell fehlt':'Reguläre Waffe wählen'):einheit[f.typ]+' voll'
 const titel=f.fach|| (f.modell==='set'?'Kleines Medkit':name[f.modell??f.art])
 return titel+' · '+hinweis
}
function erreicht(s,f){
 const q=vorrat(s).funde[f.id]
 q.erreicht??=menge(s,f)
 return q
}
export function entnehmen(s,f,emit=()=>{},automatisch=false){
 f=plan(s).funde.find(ort=>ort.id===f.id)
 if(!f||s.mode!=='play'||s.w.install||!vorhanden(s,f)||!erreichbar(s,f))return 0
 const q=erreicht(s,f),n=zahl(s,f,true)
 if(!n){
  if(!automatisch)emit({type:'hint',text:fundtext(s,f)})
  return 0
 }
 if(f.typ!=='ammo')s.p[f.typ]+=n
 q.genommen+=n
 s.reachAt=s.t
 sound(emit,f.typ==='ammo'?'ammoBox':'pickup',f)
 emit({type:'versorgung',id:f.id,typ:f.typ,amount:n})
 return n
}
export function sammeln(s,i,emit){
 if(s.sw.seat||s.transit||s.p.motion||s.mode!=='play')return
 for(const f of inDerNaehe(s)){
  const q=s.sw.vorrat.funde[f.id]
  const auto=!i.use&&!i.cycleFocus&&!i.inputLocked&&!s.pose&&!s.sw.griff&&!s.w.install&&
   (f.art==='klein'?i.autoAmmo!==false:(f.art==='verband'||f.art==='platte')&&i.autoCare!==false)
  if(q.erreicht!==null&&(!auto||dist(s.p,f)>1.48||!zahl(s,f)))continue
  if(!vorhanden(s,f)||!erreichbar(s,f))continue
  erreicht(s,f)
  if(auto&&dist(s.p,f)<=1.48)entnehmen(s,f,emit,true)
 }
}
export function absichern(s,phase,emit){
 const v=vorrat(s)
 if(Object.hasOwn(v.kontrollpunkte,phase))return
 const plus=v.kontrollpunkte[phase]={hp:0,armor:0,ammo:0}
 if(regel(s,'ueberleben'))return
 const p=profil(s)
 plus.hp=regel(s,'ohne')?0:Math.max(0,p.hp-s.p.hp)
 plus.armor=Math.max(0,p.armor-s.p.armor)
 s.p.hp+=plus.hp;s.p.armor+=plus.armor
 const g=s.w.slots.slice(1).find(g=>g&&g.id!=='bar'&&!Object.hasOwn(selten,g.id))
 if(g&&!regel(s,'spar')){
  plus.ammo=Math.max(0,Math.min(freieReserve(s.w,g),Math.round(p.reserve*capacity(g))-g.reserve))
  buchen(s.w,g,plus.ammo)
 }
 for(const typ of Object.keys(plus))if(plus[typ])emit({type:'auffuellung',typ,amount:plus[typ]})
}
const ganz=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
const objekt=q=>q&&typeof q==='object'&&!Array.isArray(q)
export function pruefeVorrat(s){
 const {sw}=s,v=sw.vorrat
 if(v===undefined&&sw.nachschub===undefined){anlegen(s);return true}
 if(sw.nachschub!==1||!objekt(v)||v.profil!==s.difficulty||!objekt(v.funde)||!objekt(v.kontrollpunkte)||
    !ganz(v.notreserve,1e8)||Object.keys(v.funde).length!==plan(s).funde.length)return false
 const stufe=profil(s)
 for(const [phase,k] of Object.entries(v.kontrollpunkte)){
  if(!/^[2-5]$/.test(phase)||+phase>s.checkpoint||!objekt(k)||!ganz(k.hp,stufe.hp)||!ganz(k.armor,stufe.armor)||!ganz(k.ammo,90*stufe.reserve))return false
 }
 if(s.checkpoint>1&&!Object.hasOwn(v.kontrollpunkte,s.checkpoint))return false
 for(const f of plan(s).funde){
  const q=v.funde[f.id],max=f.typ==='ammo'?2*90*stufe[f.art]:punkte(s,f)
  if(!objekt(q)||!ganz(q.genommen,max)||!(q.erreicht===null?!q.genommen:ganz(q.erreicht,max)))return false
  if(f.typ!=='ammo'){
   if(q.packungen!==undefined||q.erreicht!==null&&q.erreicht!==max)return false
   continue
  }
  if(!q.genommen){if(q.packungen!==undefined)return false;continue}
  const lots=q.packungen
  if(!Array.isArray(lots)||!lots.length||lots.length>(f.art==='gross'?2:1)||new Set(lots.map(p=>p.id)).size!==lots.length)return false
  let benutzt=0
  for(const p of lots){
   if(!objekt(p)||!Object.hasOwn(GUNS,p.id)||p.id==='bar'||!fitsSlot(p.id,1)&&!(f.art!=='gross'&&fitsSlot(p.id,0))||
      !['normal','hard','soft'].includes(p.sorte)||!validLoad(p.id,null,p.sorte)||typeof p.magazine!=='string'||!capacity(p))return false
   if(f.m82&&(p.sorte!=='normal'||p.magazine!=='standard'))return false
   const n=patronenzahl(s,f,p)
   if(!n||!ganz(p.rest,n))return false
   benutzt+=n-p.rest
  }
  if(benutzt!==q.genommen)return false
 }
 return true
}
