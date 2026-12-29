import {gueltigesDetail,teilstueck52,kopfstellen52} from './impact-zonen.js'
import {gueltigeFolgen55} from './nachwirkung55.js'
import {gueltigeWunden} from './impact-wunden.js'
import {brandPanik} from './brand.js'
import {profile} from './impact-profile.js'
import {duty} from './dienst.js'
import {glieder,zonen,intakt,gehfaehig,haende,langwaffe} from './impact-pose.js'

const record=q=>!!q&&typeof q==='object'&&!Array.isArray(q)
const zahl=(n,max,min=0)=>Number.isFinite(n)&&n>=min&&n<=max
const punkt=(q,max)=>record(q)&&['x','y','z'].every(k=>zahl(q[k],max,-max))
const anzahl=(n,max)=>Number.isInteger(n)&&zahl(n,max)
const tag=(k,v)=>typeof k==='string'&&v.includes(k)

// Früher bedeutete true nur „Effekt abgespielt“. Ohne nachgewiesene Seite
// bleibt das Modell vollständig. Ein alter Schnitt wird nie neu ausgestossen.
export function alteVerletzung(s,e){
 // Ältere Kapitel 6 führten den Zeitpunkt des besiegten Vorarbeiters
 // ausschliesslich am Sieg. Der einzige belegte Zeitpunkt ist victoryAt.
 if(e.kind==='boss'&&s.flags?.bossDead&&e.hp===0&&e.state==='dead'&&e.dead===-1)e.dead=s.victoryAt
 if(e.impact!=null)return
 const cut=e.sever
 if(cut==null||typeof cut==='boolean'){if(cut!=null)e.sever=null;return}
 if(!e.hp&&!e.ko&&['leg','arm'].includes(cut.limb)&&[-1,1].includes(cut.side)){
  const k=cut.limb+(cut.side<0?'L':'R')
  e.impact={damage:{armL:0,armR:0,legL:0,legR:0,[k]:100},missing:{[k]:true},
   hand:1,posture:'stand',clock:s.t,sidearm:false,pistol:false}
 }
}
export function validImpact(s,e){
 const w=e.impact
 if(!w)return w==null&&!e.sideDrop
 if(!record(w)||e.kind==='boss'||!record(w.damage)||!record(w.missing)||![-1,1].includes(w.hand)||
  !tag(w.posture,['stand','fall','ground','roll','crawl'])||typeof w.pistol!=='boolean'||typeof w.sidearm!=='boolean'||
  !zahl(w.clock,s.t+.01)||Object.keys(w.damage).length!==4||!glieder.every(k=>zahl(w.damage[k],180)))return false
 if(!gueltigeWunden(s,e)||!gueltigeFolgen55(s,w))return false
 if(w.bruch53!==undefined&&(!w.missing.head||!tag(w.bruch53,['druck','garbe','gross','punkt'])))return false
 if(w.kopf52!==undefined&&!kopfstellen52.includes(w.kopf52))return false
 if(w.schnitt52!==undefined&&(!record(w.schnitt52)||!Object.entries(w.schnitt52).every(([k,detail])=>
   glieder.includes(k)&&teilstueck52(k,detail)&&w.missing[k]===true&&e.parts?.[k])))return false
 for(const [k,v] of Object.entries(w.missing)){
  if(v!==true||!(k==='head'?!e.hp&&!e.ko&&e.helmetOff:glieder.includes(k)&&!intakt(e,k)))return false
 }
 if(e.sever&&(!['arm','leg'].includes(e.sever.limb)||![-1,1].includes(e.sever.side)||
    !w.missing[e.sever.limb+(e.sever.side<0?'L':'R')]))return false
 if((e.hp===0)!==['dead','ko'].includes(e.state)||!e.hp&&(!zahl(e.dead,s.t+.01)||!!e.ko!==(e.state==='ko'))||
   e.hp>0&&(e.ko||e.dead>=0)||e.board||e.escaped)return false
 const job=duty(e,s),lang=langwaffe(job?.id)
 if(w.sidearm&&(!lang||w.pistol||w.spent)||w.spent!=null&&(w.spent!==true||w.pistol||!e.disarmed))return false
 if(w.own!=null&&typeof w.own!=='boolean'||e.sideDrop&&(!w.spent||w.own))return false
 if(!job?.id&&(w.pistol||w.sidearm))return false
 if(w.pistol){
  if(!e.hp||e.resigned||e.escaped||e.rearm||!intakt(e,w.hand<0?'armL':'armR')||
   typeof w.own!=='boolean'||w.own===lang||w.own===!!e.disarmed||!job?.id||
   !anzahl(w.mag,w.own?job.ammo:6)||w.mag!==e.ammo||!anzahl(w.reserve,w.own?job.reserve:6)||
   w.reloadUntil!=null&&(haende(e)<2||w.mag||!w.reserve||w.reloadUntil!==e.reload))return false
 }else if(w.mag||w.reserve||w.reloadUntil!=null||w.drawUntil!=null)return false
 if(w.space!=null&&!zahl(w.space,1,.15)||w.pitch!=null&&!zahl(w.pitch,1.58,-1.58)||
  w.pressure!=null&&!zahl(w.pressure,6.61))return false
 for(const k of ['clock','fallAt','pressureAt','flinchUntil','drawUntil','rollUntil','crawlUntil','searchAt','reloadUntil'])
  if(w[k]!=null&&!zahl(w[k],s.t+4.01))return false
 for(const k of ['crawlYaw','rollYaw'])if(w[k]!=null&&!Number.isFinite(w[k]))return false
 if(e.hp>0){
  if(w.posture==='stand'&&!gehfaehig(e)||['ground','crawl','fall'].includes(w.posture)&&gehfaehig(e)||
    w.posture==='fall'&&!zahl(w.fallAt,s.t+.001)||
    (w.posture==='roll')!==(w.rollUntil!=null&&w.rollYaw!=null)||
    (w.posture==='crawl')!==(w.crawlUntil!=null&&w.crawlYaw!=null))return false
  if((!haende(e)||w.posture!=='stand')&&(e.assisting!=null||e.rearm||e.fetch||e.tactic))return false
  if(e.wind&&(!haende(e)||brandPanik(e,s.t)||w.reloadUntil>s.t||w.drawUntil>s.t||!['stand','ground'].includes(w.posture)))return false
 }
 const h=w.last
 if(h!=null&&(!record(h)||!gueltigesDetail(h)||!zahl(h.at,s.t+.001)||h.target!==e.id||h.generation!==(e.generation||0)||
    !tag(h.zone,zonen)||!punkt(h.point,s.sw?8010:256)||!punkt(h.dir,1.01)||
    !zahl(h.impulse,20)||!zahl(h.damage,1e6)||!zahl(h.stress,Math.max(180,profile[h.id]?.stress??0))||
    h.headBreak&&!w.missing.head||h.kopfStufe!=null&&(!h.headBreak||!anzahl(h.kopfStufe,3)||!h.kopfStufe)))return false
 const l=w.lache
 if(l!=null&&(!h?.lethal||!e.bodyFall||e.hp||e.ko||!punkt(l,s.sw?8010:256)||
  !zahl(l.at,s.t+.001,e.dead)||!zahl(l.d,1.34,.26)))return false
 if(w.shot&&(!record(w.shot.zones)||!zahl(w.shot.force,6.701)||typeof w.shot.id!=='string'||
   !Object.entries(w.shot.zones).every(([k,n])=>zonen.includes(k)&&zahl(n,130))))return false
 return true
}
