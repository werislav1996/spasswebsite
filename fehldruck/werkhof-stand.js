import {flugstand88,ladeFlug88} from './werkhof-flug88.js'
import {stadtstand88} from './werkhof-ereignisse88.js'
import {gueltigeLogistik85,wellenpause86} from './werkhof-logistik85.js'
import {besatzung86} from './werkhof-felddienst86.js'
import {vorteile84} from './werkhof-bezirke84.js'
import {gueltigHQ84,synchronisiereHQ84} from './werkhof-zitadelle84.js'
import {blechNeu} from './werkhof-brand82.js'
import {kranStellen} from './werkhof-kran83.js'
import {übernehmeStufen} from './werkhof-sammel87.js'
import {deckungNeu,verschiebeAlt,torplaetze85} from './werkhof-basis82.js'
import {ladeTrupp87,truppStand87} from './werkhof-trupp87.js'
import {flugstand87,ladeFlug87} from './werkhof-flug87.js'
import {werkhof,randX,randZ} from './werkhof-plan.js'
// Nur gesicherte Pausen werden geladen. Die neue Szene beginnt im HQ,
// ohne alte Projektile, Kameras, Tastendrücke oder bereits bezahlte Gegner.
import {newGame} from './mission.js'
import {werkhofStart} from './werkhof.js'
import {plan} from './werkhof-wellen.js'
import {stufen,wellenziel,waffenname} from './werkhof-erfolg.js'
import {system} from './werkhof-luft.js'
import {ausrichten} from './werkhof-luftbahn.js'
import {bordGueltig,optiken} from './swiss-bord.js'
import {technikGueltig} from './werkhof-upgrades.js'
import {arten,gutschriften} from './werkhof-kasse.js'
import {grundpreis} from './werkhof-handel.js'
import {gültigeVersorgung} from './werkhof-schutz.js'
import {pruefeMontage,pruefeWaffe} from './waffen-bestand.js'
import {fitsSlot,validConfig} from './ausruestung.js'
import {makeGun,resetTrigger} from './weapons.js'

const schlüssel='nassfutter.fehldruck.werkhof.'
const sitzung=new Map()
function lesen(key){
 if(sitzung.has(key))return sitzung.get(key)
 try{return localStorage.getItem(schlüssel+key)}catch{return null}
}
function schreiben(key,text){
 try{localStorage.setItem(schlüssel+key,text);sitzung.delete(key);return true}
 catch{sitzung.set(key,text);return false}
}
const int=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max
const zahl=(n,max=1e10)=>Number.isFinite(n)&&n>=0&&n<=max
const auswahl=(obj,keys)=>Object.fromEntries(keys.map(k=>[k,obj[k]]))
const zahlen=['shots','hits','kills','ko','heads','alarms','detections']
function luftstand({ac,predator,...rest}){
 return {flotte88:flugstand88({ac,predator,...rest}),flotte87:flugstand87(rest),ac:ac&&{...auswahl(ac,['waerme','stufe','waffe','bord']),...auswahl(ac.flugschutz,['vorrat','kuehlung'])},
  predator:predator&&auswahl(predator,['waerme','wahl','schuss'])}
}
function laden(h,{ac,predator,flotte87,flotte88}){
 if(ac){
  const a=system('ac',h.zeit)
  Object.assign(a,auswahl(ac,['waerme','stufe','waffe','bord']))
  a.bildwinkel=optiken[a.stufe];a.zoom=a.stufe!==0
  if(typeof a.waerme!=='boolean'||!bordGueltig(a,{bordVersion:1})||!int(ac.vorrat,8)||!zahl(ac.kuehlung,5.5))return false
  Object.assign(a.flugschutz,auswahl(ac,['vorrat','kuehlung']))
  h.systeme.ac=a
 }
 if(predator){
  if(typeof predator.waerme!=='boolean'||!int(predator.wahl,1)||!zahl(predator.schuss,h.zeit+2.001))return false
  const a=h.systeme.predator=Object.assign(system('predator',h.zeit),auswahl(predator,['waerme','wahl','schuss']))
  ausrichten(a,h.zeit)
 }
 return ladeFlug87(h,flotte87,flotte88===undefined)&&ladeFlug88(h,flotte88)
}
function kasse(h){
 const k=h.konto
 if(!int(k.nr)||!int(k.ausgaben)||!int(h.verdient)||!int(h.geld)||1000+h.verdient-k.ausgaben!==h.geld)return false
 let ein=0,aus=0
 for(const [art,n] of Object.entries(k.summen)){
  if(!arten.includes(art)||!int(n))return false
  if(gutschriften.includes(art))ein+=n
  else aus+=n
 }
 return ein===h.verdient&&aus===k.ausgaben
}
const felder=['autoLaden91','zielhilfe90','technik','seed','zeit','fertig','stufe','modus','hp','maxHp','geld','verdient','statistik','versorgung',
 'landeanflug88','krater88','lager88','feldmodus88','baureserve88','ersatz88','bilanz87','feldAus86','besetzt86','lokal86','budget85','bauzeit85','nacht85','quartier84','reviere84','dachblick84','profil83','marke83','abschluss','beginn','kranOst83','schrott83','monitor83','wieder83','aussen83','auftraege83','signal83','gesichert83','schwarz','radiusAus','quittungen80','letzterKauf','sparziel','fund','fundMoeglich']
// Nur bekannte, ortsfeste Bauteile. Ein alter 8.0-Stand beginnt unbeschädigt.
function bauschaden(s){
 const stand={}
 for(const {damageId:id} of werkhof.bruch){
  const q=s.damage[id]
  if(q)stand[id]=q.level?0:q.verschleiss
 }
 return stand
}
function bauteile(s,stand={}){
 if(!stand||typeof stand!=='object'||Array.isArray(stand))return false
 for(const [id,n] of Object.entries(stand)){
  const b=werkhof.bruch.find(q=>q.damageId===id)
  if(!b||b.abAusbau>s.hof.maxHp||!int(n,b.feste?b.feste-1:0))return false
  s.damage[id]=n?{at:s.t,level:0,from:1,verschleiss:n}:{at:s.t,level:1,from:1,...(b.hofBruch?{geborgen:true}:{})}
 }
 return true
}
function packen(s){
 const {hof:h,w}=s
 const slots=w.slots.map(g=>{
  if(!g)return null
  const kopie={...g}
  delete kopie.stand142;delete kopie.abgestellt138;delete kopie.funk142
  if(g.id==='tomahawk')kopie.beil136=true
  return kopie
 })
 return JSON.stringify({version:1,t:s.t,stats:auswahl(s.stats,zahlen),p:auswahl(s.p,['hp','armor']),
  w:{...auswahl(w,['slot','grenades','serial','underStock']),slots},
  hof:{...auswahl(h,felder),baujahr83:true,baujahr85:true,baujahr86:true,baujahr87:true,gruppe87:truppStand87(h),bauschaden:bauschaden(s),systeme:luftstand(h.systeme),konto:auswahl(h.konto,['nr','ausgaben','summen'])}})
}
export function auspacken(text){
 try{
  if(!text||text.length>1e6)return null
  const {version,t,stats,p,w,hof:q}=JSON.parse(text)
  if(!q?.baujahr83&&q?.versorgung)verschiebeAlt(q.versorgung)
  if(!q?.baujahr87||!q?.baujahr86)torplaetze85(q?.versorgung,!q?.baujahr85)
  if(q?.abschluss!==undefined){
   const a=q.abschluss
   if(a?.welle!==q.fertig||!zahl(a.t,q.zeit)||a.reparatur!==undefined&&!int(a.reparatur,a.ausgaben)||
    !['verdient','ausgaben','abschuss','extras','verkauf','schaden','bonus','aufgabe'].every(key=>int(a[key])))return null
  }
  if(q?.auftraege83!=null&&!int(q.auftraege83,q.fertig+1)||
    q?.gesichert83!=null&&!int(q.gesichert83,q.fertig+1)||
    q?.signal83!=null&&!zahl(q.signal83,q.zeit+120))return null
  if(version!==1||!zahl(t)||!zahl(q.zeit)||!int(q.fertig,1e6)||q.fertig<1||!int(q.seed,4294967295)||
    !Object.hasOwn(stufen,q.stufe)||typeof q.modus.tempo!=='boolean'||typeof q.modus.ohneHeilung!=='boolean'||
    !kasse(q)||q.zielhilfe90!==undefined&&typeof q.zielhilfe90!=='boolean'||!technikGueltig(q.technik)||!gültigeVersorgung(q.versorgung,q.maxHp)||!int(q.hp,q.maxHp)||!q.hp||
    !zahl(p.hp,100)||!p.hp||!zahl(p.armor,q.versorgung.weste?60:30))return null
  const b=q.statistik
  if(![b.fahrzeuge,b.aufgaben,b.bosse].every(n=>int(n))||b.aufgaben>q.fertig||
    Object.entries(b.waffen).some(([id,n])=>!int(n)||waffenname(id)==='Sonstige'&&id!=='sonstige'))return null
  const s=werkhofStart(newGame(),q.seed,{stufe:q.stufe,...q.modus}),h=s.hof
  s.t=t
  for(const [k,n] of Object.entries(stats)){
   if(!zahlen.includes(k)||!int(n))return null
   s.stats[k]=n
  }
  Object.assign(s.p,auswahl(p,['hp','armor']))
  if(!Array.isArray(w.slots)||![3,4].includes(w.slots.length)||!int(w.slot,3)||!w.slots[0]||!w.slots[w.slot]||
    !int(w.grenades,4)||!int(w.serial))return null
  Object.assign(s.w,auswahl(w,['slot','slots','grenades','serial','underStock']))
  const ids=new Set()
  for(const [i,g] of w.slots.entries())if(g!==null){
   if(ids.has(g.id)||!pruefeWaffe(g,s,i)||g.stand142||g.funk142!=null||g.abgestellt138)return null
   ids.add(g.id)
  }
  if(!pruefeMontage(s))return null
  const l=q.letzterKauf,z=q.sparziel
  if(l&&(!grundpreis(l.id)||!fitsSlot(l.id,l.platz)||!validConfig(makeGun(l.id),null,l.teile)))return null
  if(z&&(!grundpreis(z.id)||!int(z.preis)||typeof z.name!=='string'||z.name.length>160))return null
  if([q.autoLaden91,q.ersatz88,q.feldmodus88,q.feldAus86,q.fund,q.fundMoeglich,q.nacht85,q.schwarz,q.radiusAus,q.kranOst83,q.monitor83,q.wieder83,q.aussen83].some(v=>v!==undefined&&typeof v!=='boolean'))return null
  for(const [id,n] of Object.entries(q.quittungen80||{}))if(!grundpreis(id)||grundpreis(id)!==n)return null
  Object.assign(h,auswahl(q,felder))
  übernehmeStufen(h.versorgung)
  const m=h.marke83
  if(m!==undefined&&(!Number.isFinite(m?.x)||Math.abs(m.x)>randX||!Number.isFinite(m.z)||Math.abs(m.z)>randZ||m.y!==0))return null
  if(h.dachblick84!==undefined&&!int(h.dachblick84,8)||h.profil83!==undefined&&!int(h.profil83,2))return null
  if(!gueltigeLogistik85(q)||!vorteile84(h)||!blechNeu(h)||!gueltigHQ84(h))return null
  deckungNeu(h);kranStellen(h);besatzung86(h)
  h.konto={...auswahl(q.konto,['nr','ausgaben','summen']),posten:[]}
  h.welle=h.fertig+1;h.plan=plan(h.seed,h.welle);h.phase='pause'
  h.bis=h.zeit+wellenpause86(h);wellenziel(h)
  // Ausgaben in der Vorbereitung gehören auch nach einem Neustart zur
  // nächsten Welle. Alte Stände haben keinen Vergleichswert.
  if(q.beginn!==undefined){
   for(const [art,wert] of Object.entries(h.beginn)){
    if(art==='reparatur'&&q.beginn?.reparatur===undefined)continue
    if(!int(q.beginn?.[art],wert))return null
    h.beginn[art]=q.beginn[art]
   }
  }
  if(!laden(h,q.systeme)||!bauteile(s,q.bauschaden)||!stadtstand88(h,s))return null
  synchronisiereHQ84(s)
  if(!ladeTrupp87(s,q.gruppe87))return null
  s.w.optic=w.slots[w.slot].zoom;resetTrigger(s.w)
  return s
 }catch{return null}
}

// Platz 1 behält den 8.2-Schlüssel. Ein Wechsel wirkt sich erst auf den
// nächsten Einsatz aus, nie auf die Sicherung einer laufenden Partie.
const best='best.v1'
const platzKey=n=>n===1?'stand.v1':'stand.v1.'+n
const gueltig=n=>n===1||n===2||n===3
export function spielplatz(){
 const n=Number(lesen('platz83'))
 return gueltig(n)?n:1
}
export function platzWaehlen(n){
 if(!gueltig(n))return false
 if(spielplatz()!==n)schreiben('platz83',String(n))
 return true
}
export function fortsetzen(n=spielplatz()){
 if(!gueltig(n))return null
 const s=auspacken(lesen(platzKey(n)))
 if(s)s.hof.platz83=n
 return s
}
export function sichern(s){
 const h=s.hof
 if(h?.phase!=='pause'||!h.fertig)return false
 const text=packen(s)
 // Einen intakten Spielstand nie mit einem unladbaren Zwischenzustand überschreiben.
 if(!auspacken(text))return false
 const n=h.platz83??1
 if(!gueltig(n))return false
 return schreiben(platzKey(n),text)?'gespeichert':'nur Sitzung'
}
export function rekorde(){
 const r={}
 try{
  const daten=JSON.parse(lesen(best))
  for(const id of Object.keys(stufen)){
   const q=daten?.[id]
   if(q&&[q.fertig,q.verdient,q.kills,q.aufgaben].every(n=>int(n)))r[id]=q
  }
 }catch{}
 return r
}
export function werten(s){
 const h=s.hof,r=rekorde(),alt=r[h.stufe]||{}
 // Bestleistungen statt aufsummierter Zähler, damit erneutes Laden
 // dieselben Abschüsse und Einnahmen niemals zweimal gutschreibt.
 const werte={fertig:h.fertig,verdient:h.verdient-(h.konto.summen.bonus||0),kills:s.stats.kills,aufgaben:h.statistik.aufgaben}
 for(const k of Object.keys(werte))werte[k]=Math.max(werte[k],alt[k]||0)
 r[h.stufe]=werte
 return schreiben(best,JSON.stringify(r))
}
