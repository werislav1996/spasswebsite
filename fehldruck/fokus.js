// Die Reserve gehört zum Spielstand. Uhr, Eingabepuffer und Anzeige gehören
// ausschliesslich zum laufenden Versuch und werden nie mitgeladen.
import {gefecht,wachbetrieb} from './trainingsart.js'
export const FOKUS=Object.freeze({max:200,cost:100,kill:25,head:50,duration:3,rate:.4,enemy:.4,player:.85,flight:1,aim:1,creditTime:.78})
const runtime=new WeakMap()
function clock(s){
 let data=runtime.get(s)
 if(!data){data={left:0,fraction:0,input:null,gain:0,until:0};runtime.set(s,data)}
 return data
}
export const focusTick=s=>!!runtime.get(s)?.active
export const focusLeft=s=>runtime.get(s)?.left||0
// Weltobjekte behalten den bisherigen Teilschritt. Martins Position hat
// in jedem Eingabetakt einen eigenen neuen Wert, auch zwischen Welttakten.
export const playerBlend=(_s,frac)=>frac
export function zeitanteile(s,dt,world){
 const aktiv=focusTick(s)
 return {world:world?dt:0,move:dt*(aktiv?FOKUS.player:1),flight:dt*(aktiv?FOKUS.flight:1),aim:dt*(aktiv?FOKUS.aim:1)}
}
export function worldBlend(s,realFraction){
 const q=runtime.get(s)
 return q?.left?q.fraction+realFraction*FOKUS.rate:realFraction
}
export const focusGain=s=>{
 const q=runtime.get(s)
 return q&&(s.uiTime??s.t)<q.until?q.gain:0
}
export const focusAllowed=s=>wachbetrieb(s)&&!s.duel&&!s.drill&&!s.rules?.includes('tempo')
export function focusReady(s){
 return s.mode==='play'&&s.p.hp>0&&focusAllowed(s)&&!s.transit&&s.pose?.id!=='plate'&&
  (gefecht(s)||s.op||s.t>=1.88)&&!(s.op==='tower'&&s.flags.lift&&s.t<=s.openAt)
}
export function creditKill(s,head){
 if(!focusAllowed(s)||s.sw?.breach>0)return
 const value=Math.min(FOKUS.max-s.energy,head?FOKUS.head:FOKUS.kill)
 if(!(value>0))return
 s.energy+=value
 const q=clock(s),now=s.uiTime??s.t
 q.gain=(now<q.until-FOKUS.creditTime+.09?q.gain:0)+value
 q.until=now+FOKUS.creditTime
}
export function resetFocus(s){runtime.delete(s)}
export function discardInput(s){const q=runtime.get(s);if(q){q.input=null}}

// Maus und Stick drehen in jedem Echtzeittakt. Auch das kurze Antippen
// zwischen zwei Welttakten muss genau einen Abzugsimpuls ergeben.
const impulses=['linksDruck','rechtsDruck','optik','koppeln','pressed','grenade','melee','use','slot','wheel','zoomStep','zoomCycle','order','cancel','alt','flare','paveLaden','paveModus','under','touchZiel','cycleFocus','reload','inspect']
export function worldInput(s,i,dt,emit){
 const q=clock(s)
 if(i.inputLocked||i.blocked)q.input=null
 if(q.left&&(!focusReady(s)||i.focusEnabled===false))q.left=0
 const edge=i.slowPress||i.slow&&!q.held
 q.held=!!i.slow
 if(edge&&!i.blockedDive&&!i.inputLocked&&!i.use&&!i.blocked&&i.focusEnabled!==false&&focusReady(s)){
  if(q.left)q.left=0
  else if(s.energy>=FOKUS.cost){
   s.energy-=FOKUS.cost;s.focusUsed=true;q.left=FOKUS.duration
   emit({type:'focusStart'})
  }
 }
 if(s.sw&&q.left)s.sw.breach=0
 const sturm=s.op==='swiss04'&&s.sw?.breach>0
 q.active=q.left>0||sturm
 if(q.active){
  q.fraction+=sturm?.35:FOKUS.rate
  if(sturm)s.sw.breach=s.sw.breach<=dt+1e-8?0:s.sw.breach-dt
  else q.left-=dt
  if(q.left<1e-8)q.left=0
  if(q.fraction<1-1e-8){
   if(!i.inputLocked&&!i.blocked)for(const key of impulses)if(i[key]||key==='slot'&&i[key]!==undefined)(q.input??={})[key]=i[key]
   return null
  }
  q.fraction=Math.max(0,q.fraction-1)
 }
 if(!q.input)return i
 const out={...i}
 for(const [key,value] of Object.entries(q.input||{}))if(key==='slot'?out.slot===undefined:!out[key])out[key]=value
 q.input=null
 return out
}

// Chronos nutzt dieselbe Uhr, Freigabe und Reserve wie die Z-Taste.
// Die letzte Ladung bleibt nutzbar. Fehlt Reserve, kostet die Folge
// entsprechend mehr von der bereits aktivierten Zeit.
export function fokus136(s,hilfe,emit){
 const q=clock(s),preis=hilfe?80:FOKUS.cost
 if(q.left){q.left=0;return}
 if(!focusReady(s)||s.energy<preis){
  emit({type:'hint',text:'Fokus nicht bereit · '+preis+' Punkte benötigt'})
  return
 }
 s.energy-=preis;s.focusUsed=true;q.left=FOKUS.duration
 emit({type:'focusStart'})
}
export function markierung136(s,hilfe){
 const q=clock(s),kosten=hilfe?3:5,n=Math.min(s.energy,kosten)
 s.energy-=n
 q.left=Math.max(0,q.left-.08-(kosten-n)*.03)
}
