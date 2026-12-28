// Der Werfer gehört zu einem bestehenden Posten. Nach dem Start besitzt
// das Flugobjekt eine eigene Bahn zur Maschine und keinen Verweis auf den Schützen.
import {angle,clamp,clear,dist,face,len} from './space.js'
import {eigeneFahrt,fahrzeugSchaden} from './swiss-fuhrpark.js'
import {schwenk} from './swiss-heligeschuetz.js'
import {bugWinkel,imWechsel} from './swiss-pave-waffen.js'

// Postenindex, frühester/spätester Erfassungsbeginn, optional ab Abfahrt der Crew.
const plan={
 6:[[58,44,58],[60,63,69],[63,147,161],[65,190,199]],
 9:[[38,55,70],[39,89,93],[40,115,117]],
 10:[[90,16,29],[96,48,59],[99,76,85],[87,29,34,true],[89,58,63,true]]
}
const verstaerkt=[...plan[10],[100,32,40],[101,62,69],[102,81,94,true]]
const seenord=[...plan[6],[62,97,109],[64,163,175]]
const fenster=sw=>sw.verstaerkung?verstaerkt:sw.n===6&&sw.erweiterung?seenord:plan[sw.n]
const vorrat=sw=>sw.n===10||sw.n===6&&sw.erweiterung?fenster(sw).length:4
const erfassen=3.4,flugzeit=3.1,laden=5.5
const punkt=({x,y,z})=>({x,y,z})
const rohr=e=>({x:e.x,y:e.y+1.37-(e.duck||0),z:e.z})
const imSitz=(s,v)=>v&&v.state==='fahrt'&&v.hp>0&&v.id===s.sw.seat&&s.sw.schutzflug===1&&!!v.flugschutz
export function flugschutzStart(sw,v){
 if(sw.schutzflug===1&&['ac','heli'].includes(v.kind))v.flugschutz={
  zeit:0,ziel:[],flug:[],abgefeuert:[],vorrat:vorrat(sw),kuehlung:0
 }
}
export function flugschutzEnde(v){
 const a=v.flugschutz
 if(a){a.ziel=[];a.flug=[];delete a.taeuschung}
}
export function werfer(s){
 return s.sw?.schutzflug===1?fenster(s.sw).map(([id])=>s.enemies[id]):[]
}
export function flugwarnung(s){
 if(!s?.sw)return null
 const v=eigeneFahrt(s)
 if(!imSitz(s,v)||imWechsel(v))return null
 const a=v.flugschutz,ziele=[]
 for(const q of a.ziel){
  const e=s.enemies[q.id]
  if(schuetze(s,e))ziele.push({...rohr(e),id:q.id,art:'lock'})
 }
 const lock=ziele.length
 for(const q of a.flug)ziele.push({...punkt(q),id:q.id,art:'rakete'})
 return {lock,anflug:a.flug.length,rest:Math.min(flugzeit,...a.flug.map(q=>q.rest)),
  bereit:a.vorrat>0&&!a.kuehlung,kuehlung:a.kuehlung,vorrat:a.vorrat,ziele}
}
function schuetze(s,e){
 return !!e&&e.hp>0&&!e.ko&&!e.escaped&&!e.resigned&&!e.disarmed&&!e.board&&!e.burn&&!(e.stun>s.t)&&
  (e.impact?.posture??'stand')==='stand'&&!(e.impact?.damage?.armR>=100||e.impact?.damage?.armL>=100)
}
function erreichbar(s,v,b,e){
 const ort=rohr(e),bug=v.pave?.station==='bug'
 if(len(b,ort)>595)return false
 const rel=angle(face(b,ort)-v.yaw-(bug?0:Math.PI/2)),h=Math.atan2(ort.y-b.y,dist(b,ort))
 if(v.kind==='heli'){
  const [l,r,u,o]=bug?bugWinkel:schwenk
  if(rel<l+.065||rel>r-.065||h<u+.051||h>o-.042)return false
 }else if(h< -1.465||h>-.14)return false
 return clear(s,b,ort,.12)
}
export function flugschutzSchritt(s,v,b,i,dt,emit){
 if(!v.flugschutz||!dt)return
 const a=v.flugschutz
 if(!imSitz(s,v))return flugschutzEnde(v)
 a.zeit+=dt
 // Der kurze Leuchteffekt altert auch bei einer gesperrten Kamera.
 if(a.taeuschung&&a.zeit-a.taeuschung.t>1.23)delete a.taeuschung
 const wechsel=imWechsel(v),gesperrt=wechsel||i.inputLocked
 // Die Fahrkurve läuft auch bei einem Eingabewechsel weiter. Der Schütze
 // erhält dann kein neues Fenster. Bereits fliegende Raketen behalten ihr Ziel.
 if(gesperrt){a.ziel=[];return}
 a.kuehlung=Math.max(0,a.kuehlung-dt)
 const ort=v.kind==='ac'?v.optik:{...v,y:v.y+1.4}
 const gang=s.sw.flugplatz?.trupp?.abfahrt
 for(const [id,von,bis,zweit] of fenster(s.sw)){
  const t=zweit?(gang==null?-1:a.zeit-gang):a.zeit
  if(t<von||a.abgefeuert.includes(id))continue
  const e=s.enemies[id],j=a.ziel.findIndex(q=>q.id===id)
  if(j<0&&t>bis)continue
  if(!schuetze(s,e)||!erreichbar(s,v,b,e)){
   if(j>=0)a.ziel.splice(j,1)
   continue
  }
  if(j<0){a.ziel.push({id,rest:erfassen});continue}
  if((a.ziel[j].rest-=dt)>0)continue
  a.ziel.splice(j,1);a.abgefeuert.push(id)
  const p=rohr(e)
  a.flug.push({...p,id,rest:flugzeit})
  emit({type:'sound',name:'raketenstart'})
  emit({type:'impact',pos:p,force:4,mat:'metal',normal:{x:0,y:1,z:0}})
 }
 if(i.flare&&a.vorrat&&!a.kuehlung){
  a.vorrat--;a.kuehlung=laden
  a.taeuschung={...punkt(ort),t:a.zeit,ab:a.flug.map(punkt)}
  a.flug=[]
  emit({type:'sound',name:'flares'})
 }
 for(let j=a.flug.length-1;j>=0;j--){
  const q=a.flug[j],u=clamp(dt/q.rest)
  for(const k of ['x','y','z'])q[k]+=(ort[k]-q[k])*u
  if((q.rest-=dt)>1e-8)continue
  a.flug.splice(j,1)
  emit({type:'sound',name:'flugtreffer'})
  fahrzeugSchaden(s,v,v.kind==='ac'?96:70,emit)
  if(!v.hp){flugschutzEnde(v);return}
 }
}
export function flugschutzGueltig(s,v){
 const a=v.flugschutz
 if(!s.sw.schutzflug||!['ac','heli'].includes(v.kind))return a===undefined
 const zahlen=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max
 const ort=q=>q&&['x','y','z'].every(k=>zahlen(Math.abs(q[k]),5000))
 const ids=fenster(s.sw).map(([i])=>i)
 if(!a||!zahlen(a.zeit,s.t+.03)||!zahlen(a.kuehlung,laden)||
  !Number.isInteger(a.vorrat)||!zahlen(a.vorrat,vorrat(s.sw))||
  ![a.ziel,a.flug,a.abgefeuert].every(q=>Array.isArray(q)&&q.length<=ids.length))return false
 if(a.abgefeuert.some(id=>!ids.includes(id))||new Set(a.abgefeuert).size!==a.abgefeuert.length)return false
 if(a.ziel.some(q=>!ids.includes(q.id)||a.abgefeuert.includes(q.id)||!zahlen(q.rest,erfassen)||!q.rest)||
  a.flug.some(q=>!ort(q)||!a.abgefeuert.includes(q.id)||!zahlen(q.rest,flugzeit)||!q.rest)||
  [a.ziel,a.flug].some(q=>new Set(q.map(x=>x.id)).size!==q.length))return false
 const d=a.taeuschung
 if(d&&(!ort(d)||!zahlen(d.t,a.zeit)||a.zeit-d.t>1.24||!Array.isArray(d.ab)||d.ab.length>ids.length||!d.ab.every(ort)))return false
 return imSitz(s,v)||!a.ziel.length&&!a.flug.length&&!d
}
