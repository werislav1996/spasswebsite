import {folge54,vorlauf54,folgeGueltig54} from './swiss-folgen54.js'
import {stand53,laden53} from './spritzer-bestand53.js'
// Eigener Speicherbereich. Alte Kontrollpunkte, Archiv und Bestenlisten sind
// weder Freischaltbedingung noch Schreibziel. Sortierte, geprüfte Generationen
// erlauben Wiederherstellung auch nach einem unterbrochenen Speichervorgang.
import {alteStandorte,platzSchaffen} from './schicht-bestand.js'
import {ortsstand} from './swiss-ortsstand.js'
import {werkstand,werkMauer,werkNische} from './swiss-werkstand.js'
import {frueherDienst} from './swiss-altdienst.js'
import {alteStationen,neueStrasse,fahrpause} from './swiss-mittelland-stand.js'
import {vorUmbau,vorKai,vorEinrichtung,alterFussradius} from './swiss-altbau.js'
import {folge,rangVon,internAn,nachfolger,istFinale} from './swiss-reihenfolge.js'
import {alteBahn,bilanz} from './swiss-adlerauge-zug.js'
import {migriereSonnrain} from './swiss-sonnrain-alt.js'
import {bereitstellung} from './swiss-konvoi.js'
import {oberalpLaden} from './swiss-oberalp-lage.js'
import {pruefeAdlerauge,sicher,angekommen} from './swiss-adlerauge.js'
import {atlas} from './swiss-atlas.js'
import {karte,swissID,untergrund} from './swiss-karte.js'
import {schadenGueltig} from './einrichtung.js'
import {uhrGueltig} from './swiss-villa-wache.js'
import {verkehrGueltig} from './swiss-requisiten.js'
import {glasAlt} from './swiss-glas-alt.js'
import {pruefeSwissBestand} from './save.js'
import {fresh,preferred} from './progress.js'
import {validSwissDienst,validGeleit,uebergabe} from './swiss-dienst.js'
import {ladeBord} from './swiss-bord.js'
import {pruefeFahrt} from './swiss-fahrt.js'
import {ladePave} from './swiss-pave-waffen.js'
import {uebergang,planGueltig} from './startauswahl.js'
import {ladeEtappe} from './swiss-auftrag.js'
import {altAlltag,zielAlltag} from './swiss-alltag.js'
import {dienstStand,altSchichtdienst,zielSchichtdienst,alteOstschleuse} from './swiss-schichtdienst.js'
import {belegstand} from './swiss-bildbeweis.js'
import {bergungGueltig} from './swiss-abschleppdienst.js'
import {auftaktLaden} from './swiss-auftakt.js'
import {zuerichAlt,nachtplan} from './swiss-zuerich-alt.js'
import {pruefeVorrat,vorrat,uebernehmeFunde} from './swiss-versorgung.js'
import {resetTrigger} from './weapons.js'
import {spurGueltig} from './swiss-nachtspur.js'
const prefix='nassfutter.fehldruck.swissman.v1.'
const level=['easy','normal','hard']
const number=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max
const index=(n,max)=>Number.isInteger(n)&&n>=1&&n<=max
function gruppe(ids){
 return Array.isArray(ids)&&ids.length<=3&&new Set(ids).size===ids.length&&ids.every(k=>['R1','R2','R3'].includes(k))
}
function messung(q,m){
 return number(q.bildzeit,0,1e7)&&number(q.nochmals,0,1e7)&&Array.isArray(q.rows)&&q.rows.length===6&&
  q.rows.every((r,i)=>r.name===m.sections[i]&&number(r.m,0,1e8)&&number(r.t,0,1e7)&&number(r.bildzeit,0,1e7)&&
   number(r.wait,0,r.t+.01)&&Number.isSafeInteger(r.acts)&&r.acts>=0&&typeof r.end==='string'&&
   (r.from===null||number(r.from,0,q.active+.01))&&(r.first===null||number(r.first,0,q.active+.01))&&
   gruppe(r.arrived)&&gruppe(r.ready))&&
  Math.abs(q.rows.reduce((acc,r)=>acc+r.t,0)-q.active)<.01&&
  Math.abs(q.rows.reduce((acc,r)=>acc+r.m,0)-q.meters)<.01
}
export function lesen(raw){
 try{
  if(typeof raw!=='string'||raw.length>1350000)return null
  const s=JSON.parse(raw),q=s.sw,alteKarte=s.kartenstand===undefined
  if(alteKarte)s.kartenstand=1
  if(s.kartenstand!==1)return null
  if(!swissID(s.op)||!q||s.probe53!==undefined||s.mode!=='play'||s.practice!==false||s.version!==2||s.armory!==5||![5,6,7,8,9].includes(s.waffenstand)||
    q.bau!==undefined&&q.bau!==2||q.v!==1||q.probe!==undefined&&typeof q.probe!=='boolean'||q.done!==false||!rangVon(q.n)||atlas[q.n-1].id!==s.op||!index(q.phase,6)||!index(q.reached,6)||
    s.stage!==q.phase||!index(s.checkpoint,5)||s.checkpoint>s.stage||!level.includes(s.difficulty)||
    !number(s.t,0,1e7)||!number(s.energy,0,200)||!Number.isInteger(s.energy)||!number(s.p.hp,.0001,100)||
    !number(s.p.armor,0,100)||!number(q.tram,0,1)||!number(q.signal,0,1)||!number(q.active,0,1e7)||!number(q.meters,0,1e8)||
    q.landung!==undefined&&!Object.hasOwn(q.passed,q.landung)||!number(q.repeat,0,1e7)||!number(q.breach,0,1.5)||q.breach>0&&q.n!==4||
    typeof q.evidence!=='boolean'||typeof q.connected!=='boolean'||!q.connected&&q.signal!==0||
    ![2,5,12].includes(q.n)&&q.connected||!Array.isArray(q.carry)||![7,11].includes(q.n)&&q.carry.length||!validGeleit(q.carry,q.n))return null
  if(!folgeGueltig54(q)||!verkehrGueltig(q)||!spurGueltig(s)||!belegstand(q)||!bergungGueltig(s)||q.belegort!==undefined&&(q.n!==4||!q.evidence||!['Schnitt','Regie','Aufnahmeraum'].includes(q.belegort)))return null
  if(q.bau===2&&(!number(q.rollweg,0,1)||q.rollweg>0&&(![2,8].includes(q.n)||!number(q.freigabe,0,s.t)||
     q.rollweg>(s.t-q.freigabe+.02)/(q.n===2?5.7:4.6))))return null
  if((q.abfahrt!==undefined||q.fluchtweg!==undefined)&&(q.n!==2||q.bau!==2||
    !number(q.abfahrt,0,s.t)||!number(q.fluchtweg,0,1)||q.fluchtweg>(s.t-q.abfahrt+.02)/10.8))return null
  if(q.r17Sicht!==undefined&&(q.n!==1||!q.evidence||!number(q.r17Sicht,0,1.5)))return null
  if(q.kulisseAb!==undefined&&(q.n!==2||!q.evidence||!number(q.kulisseAb,0,s.t)))return null
  if(q.verladefunk!==undefined&&(q.kulisseAb===undefined||typeof q.verladefunk!=='boolean'))return null
  if(q.sendestart!==undefined&&(q.signal!==1||!number(q.sendestart,0,s.t))||
    q.abzug!==undefined&&(q.n!==12||!number(q.sendestart,0,s.t)||!number(q.abzug,q.sendestart,s.t)))return null
  // Ein alter Flug und eine neue Besatzung (oder umgekehrt) können
  // keine gemeinsame Zeitachse bilden. Lade hier keine Gegner nach.
  if(q.n===6&&(q.dienstVersion===3)!==(q.ride?.paveVersion===3)||
    q.n===10&&(q.dienstVersion===3)!==(q.ride?.flotte?.find(v=>v.id==='ac')?.platzVersion===3))return null
  const m=karte(s.op),alt=q.bau===undefined
  if(!uhrGueltig(s,m))return null
  // Vor der Umbenennung speicherten auch Bus und Werkdienst hier den
  // Frachthangar. Die Messwerte und der erreichte Ort bleiben erhalten.
  if(q.n===2&&q.rows?.[4]?.name==='Frachthangar')q.rows[4].name=m.sections[4]
  // Die Bestandsprüfer tragen ihre Versionsmarker beim Lesen nach.
  const altZuerich=q.quartier===undefined&&q.auftakt===undefined
  // Vor dem Koffer gibt es auch im aktuellen Zürcher Viertel noch keine
  // Vorratsdaten. Der laufende Türdurchgang ist deshalb kein Altbestand.
  const alteKante=(q.n!==1||altZuerich)&&q.ausbau===1&&q.beutestand===undefined&&q.nachschub===undefined&&q.vorrat===undefined
  if(!zuerichAlt(s)||!auftaktLaden(s,altZuerich))return null
  if(alt&&!vorUmbau(s,m)||!vorKai(s))return null
  if(q.n===1&&!uebernehmeFunde(s,altZuerich))return null
  // Nur vollständige alte AC-Spielstände dürfen den Flugauftrag nachtragen.
  if(q.n===10&&q.ride?.bordVersion===1&&!q.flugplatz||q.n!==10&&q.flugplatz!==undefined)return null
  const xyz=p=>p&&['x','y','z'].every((k,j)=>number(p[k],m.bounds[j][0]-6,m.bounds[j][1]+(j===1?310:6)))
  if(q.brueckenalarm!==undefined&&(q.n!==7||q.brueckenalarm!==true))return null
  if([q.stromhinweis,q.umleitung].some(v=>v!==undefined&&(q.n!==8||v!==true)))return null
  if(q.gerettet!==undefined&&(q.n!==8||!index(q.gerettet,8)))return null
  if(q.n===13){
   alteBahn(q.adlerauge)
   if(!migriereSonnrain(s,m))return null
  }
  frueherDienst(s,m)
  if(!alteStationen(q)||!xyz(s.p)||!messung(q,m)||!Array.isArray(s.stats.seconds)||s.stats.seconds.length!==6||
     !Array.isArray(q.doors)||q.doors.length!==m.doors.length||q.doors.some((d,i)=>
      !number(d.open,0,1)||![0,1].includes(d.ziel)||typeof d.used!=='boolean'||d.used&&!m.doors[i].storm||
      !['dienst','normal','sturm','leise'].includes(d.art))||
     !glasAlt(s,m)||!schadenGueltig(s,new Map(m.breakables.map(b=>[b.damageId,b])))||!validSwissDienst(s,m)||!ladeBord(q)||!pruefeFahrt(s,m)||!pruefeSwissBestand(s,xyz))return null
  if(q.n===3&&q.strasse===undefined&&(!neueStrasse(s,m)||!pruefeFahrt(s,m)||!validSwissDienst(s,m)))return null
  for(const v of q.konvoi)bereitstellung(s,v)
  if(!oberalpLaden(s)||!vorEinrichtung(s,m)||!pruefeVorrat(s)||!pruefeAdlerauge(s))return null
  if(alteKante)alterFussradius(s,m)
  if(alteKarte&&q.n===11)werkMauer(s,m)
  if(q.ortsplan===undefined&&(q.n===10||q.n===11))werkstand(s,m)
  if(!ortsstand(s,m))return null
  if(!nachtplan(s,m)||!ladeEtappe(s,m)||!planGueltig(s))return null
  if(!dienstStand(s)||alteKarte&&!alteStandorte(s))return null
  if(q.wegestand===undefined){
   if(q.n===11)werkNische(s,m)
   if(q.n===13)alteOstschleuse(s)
   if([3,5,10,11,13].includes(q.n)){
    const [neu,ziel]=q.n<=5?[altAlltag,zielAlltag]:[altSchichtdienst,zielSchichtdienst]
    // Gleicher Fussradius wie in der Bewegung. Freie Standorte bleiben erhalten.
    if(!platzSchaffen(s,b=>neu(b,q.n),(p,x,z)=>ziel(p,x,z,q.n),.32))return null
   }
   q.wegestand=1
  }
  if(q.wegestand!==1)return null
  if(!q.seat&&untergrund(m,s.p.x,s.p.z,s.p.y,false,s)<0&&!s.transit&&!s.p.motion)return null
  if(alt)for(const e of s.enemies)e.route=[]
  delete q.griff;q.breach=0
  resetTrigger(s.w)
  if(q.ride?.paveVersion===3)ladePave(s)
  return laden53(s)?s:null
 }catch{return null}
}
export function lauf(storage){
 let sitzung,hinweis='',erreicht=1,tabEnde
 const get=id=>{try{return storage.getItem(prefix+id)}catch{return null}}
 const set=(id,value)=>{try{storage.setItem(prefix+id,value);return get(id)===value}catch{return false}}
 // Der Altwert 8 steht für Réduit. Einmal konvertieren, die alten Schlüssel
 // unangetastet lassen und nur einen vollständig gelesenen v2-Satz verwenden.
 function freigabe(raw){
  try{
   const v=JSON.parse(raw)
   if(v?.version===2&&internAn(v.rang)&&typeof v.ende==='boolean'&&(!v.ende||v.rang===folge.length))return v
  }catch{}
 }
 function bewahren(rang,ende){
  const raw=JSON.stringify({version:2,rang,ende})
  if(!freigabe(raw)||!set('freigabe.v2',raw)){
   hinweis='Freigabe nur in diesem Tab. Der bisherige Stand bleibt erhalten.'
   return false
  }
  return true
 }
 function stand(){
  const aktuell=freigabe(get('freigabe.v2'))
  if(aktuell)return aktuell
  const alt=get('kapitel')
  if(!/^(?:[1-9]|1[0-2])$/.test(alt))return {rang:1,ende:false}
  const rang=rangVon(Number(alt)),ende=alt==='12'&&get('ende')==='1'
  bewahren(rang,ende)
  return {rang,ende}
 }
 function fortsetzen(){
  for(const key of ['aktuell','zuvor']){
   const raw=get(key)
   if(!raw)continue
   const s=lesen(raw)
   if(s){erreicht=Math.max(erreicht,rangVon(s.sw.n));return s}
   hinweis='Kontrollpunkt passt nicht zur Karte. Letzten sicheren Abschnitt fortsetzen oder freigeschaltetes Kapitel neu beginnen.'
  }
  return null
 }
 function schreibe(s){
  if(s?.sw?.n===13&&s.mode==='dead')return false
  if(!s?.sw||s.sw.probe||s.mode!=='play')return true
  let raw
  try{
   if(!sicher(s)||!fahrpause(s))return false
   vorrat(s)
   raw=stand53(s)
  }catch{hinweis='Kontrollpunkt unvollständig. Der vorherige bleibt erhalten.';return false}
  if(!lesen(raw)){hinweis='Kontrollpunkt unvollständig. Der vorherige bleibt erhalten.';return false}
  const alt=get('aktuell')
  if(alt&&alt!==raw){
   let original=false
   try{original=JSON.parse(alt)?.sw?.bau===undefined}catch{}
   if(original&&!get('vorUmbau')&&!set('vorUmbau',alt)){
    sitzung=raw;hinweis='Speicher voll. Der alte Stand bleibt erhalten. Fortsetzung in diesem Tab.'
    return false
   }
   if(lesen(alt))set('zuvor',alt)
  }
  sitzung=raw
  const ok=set('aktuell',raw)
  if(s.sw.n===1&&s.sw.phase===1&&fertig()){
   tabEnde=false
   if(ok&&bewahren(frei(),false))set('ende','0')
  }
  if(!ok)hinweis='Speicher belegt. Dieser Stand gilt im geöffneten Tab.'
  return ok
 }
 const fertig=()=>tabEnde??stand().ende
 const weiter=()=>sitzung&&lesen(sitzung)||fortsetzen()
 const frei=()=>Math.max(erreicht,stand().rang)
 function start(n=1,probe=false,d=preferred().difficulty,carry=[]){
  if(!rangVon(n)||!level.includes(d)||rangVon(n)>frei())return null
  const s=fresh(atlas[n-1].id,false,[],structuredClone(carry))
  s.difficulty=d;s.sw.probe=!!probe
  vorrat(s)
  return s
 }
 function ziel(s){
  if(!s.sw.done||s.mode!=='report'||!rangVon(s.sw.n)||s.op!==atlas[s.sw.n-1].id)return null
  const n=s.sw.n,probe=s.sw.probe
  if(n===13&&!angekommen(s,karte(s.op)))return null
  const folge=folge54(s)
  const carry=n===6||n===10?uebergabe(s):[]
  const gerettet=n===13?bilanz(s.sw.adlerauge.zug).gerettet:undefined
  if(!probe){
   const next=nachfolger(n)
   erreicht=Math.max(frei(),rangVon(next??n))
   tabEnde=istFinale(n)
   bewahren(erreicht,tabEnde)
   set('bericht.'+n,JSON.stringify({gerettet,meters:s.sw.meters,active:s.sw.active,repeat:s.sw.repeat,bildzeit:s.sw.bildzeit,nochmals:s.sw.nochmals,rows:s.sw.rows}))
   if(tabEnde)set('ende','1')
   else{
    const neu=vorlauf54(uebergang(start(next,false,s.difficulty,carry),s),folge)
    if(n===13)neu.sw.gerettet=gerettet
    schreibe(neu)
   }
  }
  return {n,probe,carry,folge,d:s.difficulty,...(n===13?{gerettet}:{})}
 }
 function bericht(n){
  try{
   const q=JSON.parse(get('bericht.'+n))
   return messung(q,atlas[n-1])&&(q.gerettet===undefined||n===13&&index(q.gerettet,8))?q:null
  }catch{return null}
 }
 return {start,weiter,frei,fertig,schreibe,ziel,bericht,hinweis:()=>hinweis,
  naechste:q=>{
   if(!q||q.probe||!nachfolger(q.n))return null
   const anfang=weiter()
   if(anfang?.sw.auswahlOffen&&anfang.sw.n===nachfolger(q.n))return anfang
   const neu=vorlauf54(start(nachfolger(q.n),false,q.d,q.carry),q.folge)
   if(q.n===13&&index(q.gerettet,8))neu.sw.gerettet=q.gerettet
   return neu
  }}
}
