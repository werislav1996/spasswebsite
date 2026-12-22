// Eigener Speicherbereich. Alte Kontrollpunkte, Archiv und Bestenlisten sind
// weder Freischaltbedingung noch Schreibziel. Sortierte, geprüfte Generationen
// erlauben Wiederherstellung auch nach einem unterbrochenen Speichervorgang.
import {vorUmbau,vorKai,vorEinrichtung,alterFussradius} from './swiss-altbau.js'
import {atlas} from './swiss-atlas.js'
import {karte,swissID,untergrund} from './swiss-karte.js'
import {schadenGueltig} from './einrichtung.js'
import {pruefeSwissBestand} from './save.js'
import {fresh,preferred} from './progress.js'
import {validSwissDienst,validGeleit,uebergabe} from './swiss-dienst.js'
import {ladeBord} from './swiss-bord.js'
import {pruefeFahrt} from './swiss-fahrt.js'
import {auftaktLaden} from './swiss-auftakt.js'
import {zuerichAlt} from './swiss-zuerich-alt.js'
import {pruefeVorrat,vorrat,uebernehmeFunde} from './swiss-versorgung.js'
import {resetTrigger} from './weapons.js'
const prefix='nassfutter.fehldruck.swissman.v1.'
const level=['easy','normal','hard']
const number=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max
const index=(n,max=12)=>Number.isInteger(n)&&n>=1&&n<=max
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
  const s=JSON.parse(raw),q=s.sw
  if(!swissID(s.op)||!q||s.mode!=='play'||s.practice!==false||s.version!==2||s.armory!==5||![5,6].includes(s.waffenstand)||
    q.bau!==undefined&&q.bau!==2||q.v!==1||q.probe!==undefined&&typeof q.probe!=='boolean'||q.done!==false||!index(q.n)||atlas[q.n-1].id!==s.op||!index(q.phase,6)||!index(q.reached,6)||
    s.stage!==q.phase||!index(s.checkpoint,5)||s.checkpoint>s.stage||!level.includes(s.difficulty)||
    !number(s.t,0,1e7)||!number(s.energy,0,200)||!Number.isInteger(s.energy)||!number(s.p.hp,.0001,100)||
    !number(s.p.armor,0,100)||!number(q.tram,0,1)||!number(q.signal,0,1)||!number(q.active,0,1e7)||!number(q.meters,0,1e8)||
    q.landung!==undefined&&!Object.hasOwn(q.passed,q.landung)||!number(q.repeat,0,1e7)||!number(q.breach,0,1.5)||q.breach>0&&q.n!==4||
    typeof q.evidence!=='boolean'||typeof q.connected!=='boolean'||!q.connected&&q.signal!==0||
    ![2,5,12].includes(q.n)&&q.connected||!Array.isArray(q.carry)||q.n!==11&&q.carry.length||!validGeleit(q.carry))return null
  if(q.bau===2&&(!number(q.rollweg,0,1)||q.rollweg>0&&(![2,8].includes(q.n)||!number(q.freigabe,0,s.t)||
     q.rollweg>(s.t-q.freigabe+.02)/(q.n===2?5.7:4.6))))return null
  if((q.abfahrt!==undefined||q.fluchtweg!==undefined)&&(q.n!==2||q.bau!==2||
    !number(q.abfahrt,0,s.t)||!number(q.fluchtweg,0,1)||q.fluchtweg>(s.t-q.abfahrt+.02)/10.8))return null
  if(q.sendestart!==undefined&&(q.signal!==1||!number(q.sendestart,0,s.t))||
    q.abzug!==undefined&&(q.n!==12||!number(q.sendestart,0,s.t)||!number(q.abzug,q.sendestart,s.t)))return null
  const m=karte(s.op),alt=q.bau===undefined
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
  if(!xyz(s.p)||!messung(q,m)||!Array.isArray(s.stats.seconds)||s.stats.seconds.length!==6||
     !Array.isArray(q.doors)||q.doors.length!==m.doors.length||q.doors.some((d,i)=>
      !number(d.open,0,1)||![0,1].includes(d.ziel)||typeof d.used!=='boolean'||d.used&&!m.doors[i].storm||
      !['dienst','normal','sturm','leise'].includes(d.art))||
     !schadenGueltig(s,new Map(m.breakables.map(b=>[b.damageId,b])))||!validSwissDienst(s,m)||!ladeBord(q)||!pruefeFahrt(s,m)||!pruefeSwissBestand(s,xyz))return null
  if(!vorEinrichtung(s,m)||!pruefeVorrat(s))return null
  if(alteKante)alterFussradius(s,m)
  if(!q.seat&&untergrund(m,s.p.x,s.p.z,s.p.y)<0&&!s.transit&&!s.p.motion)return null
  if(alt)for(const e of s.enemies)e.route=[]
  delete q.griff;q.breach=0
  resetTrigger(s.w)
  return s
 }catch{return null}
}
export function lauf(storage){
 let sitzung,hinweis='',erreicht=1
 const get=id=>{try{return storage.getItem(prefix+id)}catch{return null}}
 const set=(id,value)=>{try{storage.setItem(prefix+id,value);return true}catch{return false}}
 function fortsetzen(){
  for(const key of ['aktuell','zuvor']){
   const raw=get(key)
   if(!raw)continue
   const s=lesen(raw)
   if(s){erreicht=Math.max(erreicht,s.sw.n);return s}
   hinweis='Kontrollpunkt passt nicht zur Karte. Letzten sicheren Abschnitt fortsetzen oder freigeschaltetes Kapitel neu beginnen.'
  }
  return null
 }
 function schreibe(s){
  if(!s?.sw||s.sw.probe||s.mode!=='play')return true
  vorrat(s)
  const raw=JSON.stringify(s)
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
  if(s.sw.n===1&&s.sw.phase===1&&ok&&get('ende')==='1')set('ende','0')
  if(!ok)hinweis='Speicher belegt. Dieser Stand gilt im geöffneten Tab.'
  return ok
 }
 const fertig=()=>get('ende')==='1'&&get('kapitel')==='12'
 const weiter=()=>sitzung&&lesen(sitzung)||fortsetzen()
 const frei=()=>{
  const k=Number(get('kapitel'))
  return Math.max(erreicht,index(k)?k:1)
 }
 function start(n=1,probe=false,d=preferred().difficulty,carry=[]){
  if(!index(n)||!level.includes(d)||n>frei())return null
  const s=fresh(atlas[n-1].id,false,[],structuredClone(carry))
  s.difficulty=d;s.sw.probe=!!probe
  vorrat(s)
  return s
 }
 function ziel(s){
  if(!s.sw.done||s.mode!=='report')return null
  const n=s.sw.n,probe=s.sw.probe
  const carry=n===10?uebergabe(s):[]
  if(!probe){
   erreicht=Math.min(12,Math.max(n+1,frei()))
   set('kapitel',String(erreicht))
   set('bericht.'+n,JSON.stringify({meters:s.sw.meters,active:s.sw.active,repeat:s.sw.repeat,bildzeit:s.sw.bildzeit,nochmals:s.sw.nochmals,rows:s.sw.rows}))
   if(n===12)set('ende','1')
   else schreibe(start(n+1,false,s.difficulty,carry))
  }
  return {n,probe,carry,d:s.difficulty}
 }
 function bericht(n){
  try{
   const q=JSON.parse(get('bericht.'+n))
   return messung(q,atlas[n-1])?q:null
  }catch{return null}
 }
 return {start,weiter,frei,fertig,schreibe,ziel,bericht,hinweis:()=>hinweis,
  naechste:q=>q&&!q.probe&&q.n<12?start(q.n+1,false,q.d,q.carry):null}
}
