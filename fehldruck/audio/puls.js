// Eigene Atemuhr in Spielsekunden. Der Puls verändert weder Laufgeschwindigkeit
// noch Zielgenauigkeit. Ein Kontrollpunkt startet mit einer neuen Live-Mischung.
import {rank} from '../dienst.js'
import {scores} from './fahrplan.js'
const limit=v=>Math.max(0,Math.min(1,v))
const roots=[0,0,3,5,0,0,-2,-1]

export function createPulse(){
 return {t:null,breath:0,beat:0,exhale:false,fatigue:0,stress:0,stage:0,hold:0,pass:-8,lastPass:-8}
}

export function vitals(q,s,send){
 const t=s.t,p=s.p,dt=q.t==null?0:Math.min(.24,Math.max(0,t-q.t))
 q.t=t
 // Die Spieluhr bleibt im Dialog, beim App-Wechsel und beim Lesen stehen.
 if(s.mode!=='play'||!(p.hp>0)||s.flags.started){
  q.stage=q.hold=q.stress=q.fatigue=0
  q.exhale=false
  return
 }
 const sprint=!s.transit&&p.speed>4.3
 const hurt=limit((t-(p.hurt??-10))/.33)*limit(1-(t-(p.hurt??-10))/4)
 const injury=limit((49-p.hp)/36)
 const shock=limit(1-(t-q.pass)/2.6)
 q.fatigue=limit(q.fatigue+dt*(sprint?.26:p.crouch?-.28:-.16))
 const urgency=limit((s.alert===2?.19:0)+hurt*.65+injury*.9+shock*.46+q.fatigue*.63)
 q.stress+=(urgency-q.stress)*(1-Math.exp(-dt*(urgency>q.stress?5.8:1.26)))
 if(q.stress>.195&&t>=q.beat){
  const intensity=limit((q.stress-.195)/.805)
  q.beat=t+60/(72+83*intensity)
  send('heartbeat',.069+.265*intensity,.918+.23*intensity,0)
 }
 const weight=Math.max(injury*.79,q.fatigue,hurt*.41,shock*.36)
 if(weight>.16&&t>=q.breath){
  const hold=!!s.w&&s.w.aim>.75&&s.w.slots[s.w.slot]?.id==='rifle'&&s.w.slots[s.w.slot].alt
  if(hold&&!q.exhale&&injury<.8){q.breath=t+.093;return}
  const ex=q.exhale
  q.exhale=!ex
  const period=1.384-.617*weight
  q.breath=t+period*(ex?1.27:.89)
  send(ex?'exhale':'inhale',.058+.249*weight,.855+.426*weight,ex?.054:-.046)
 }else if(weight<=.16)q.exhale=false
}

export function intensity(q,s){
 // Die Besetzung schwillt bei einem zweiten Angreifer, einem Elitetrupp
 // oder akuter Gefahr an. Erst nach dem Nachklang nimmt der Satz Stimmen weg.
 let target=s.alert||0
 if(s.mode!=='play'||s.practice||s.flags.stopped||s.flags.started||!s.op&&s.stage===5){
  q.hold=q.stage=0
  return
 }
 if(target===2){
  let close=0,leader=false
  for(const e of s.enemies||[]){
   if(e.hp<=0||e.state!=='combat'||Math.abs(e.y-s.p.y)>6||
      (e.x-s.p.x)**2+(e.z-s.p.z)**2>24**2)continue
   close++
   if(rank(e,s))leader=true
  }
  if(close>=2||leader||s.p.hp<=34||q.stress>.69)target=3
 }else if(s.reporting)target=1
 if(target>=q.stage||s.t>=q.hold){
  q.stage=target
  q.hold=s.t+([0,.49,.91,1.47][target])
 }
}

export function pressureNotes(n,s,stage,level,play){
 if(!stage||!level||s.mode!=='play'||s.practice||s.flags.stopped||s.flags.started||!s.op&&s.stage===5)return
 const score=scores[s.op],barLength=score?.meter||16,k=n%barLength,bar=Math.floor(n/barLength)%8
 const root=(score?.roots||roots)[bar],last=barLength-1
 const pickup=!!s.reporting
 // Abwechselnde Frage und Antwort. Die Akzente bleiben auch im 7/8 der
 // Rohrpost und im 5/4 des Tresorraums auf den örtlichen Takt bezogen.
 if(k===last-2||k===last&&bar%2===1)play('countWheel',level*(pickup?.049:.086),k===last?5:-2,k===last?-.38:.39)
 if(stage>=2&&(k===0||k===Math.floor(barLength/2)+1)){
  play('wireBass',level*.167,root+(k===0?0:7),-.11)
 }
 if(stage<3)return
 if(k===1||k===last-4)play('brakeBow',level*.126,root+(k===1?12:bar%2?7:10),k===1?-.34:.26)
 if(k===2||k===last-1||k===last&&bar%2===0)play('railDrum',level*(k===last?.132:.198),k===last?3:0,.16)
}
