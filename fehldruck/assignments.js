import {prime} from './pruefpult.js'
import {editions} from './extras.js'
import {face,sound,angle,clamp,obstacle,overlaps} from './space.js'
import {supplies,resetTrigger} from './weapons.js'

export function pending(s){
 const groups=editions[s.op].steps[s.stage-1]
 for(const group of groups){
  const open=group.filter(k=>!s.flags[k])
  if(open.length)return open
 }
 return []
}

// Erst zum Fuss bzw. Kopf der nächsten passenden Treppe lotsen.
// Wechselt man die Gebäudeseite, wechselt auch der vorgeschlagene Aufgang.
export function assignment(s){
 const m=editions[s.op],p=s.p
 if(s.transit?.kind==='lift')return ['Nachladen · Wachen vor der Tür',null]
 if(s.op==='tower'&&s.openAt!=null&&s.t-s.openAt<4)return ['Hinterhalt · Seitlich in Deckung',null]
 const near=([x,y,z])=>Math.hypot(x-p.x,z-p.z)
 const keys=pending(s).sort((a,b)=>near(m.spots[a])-near(m.spots[b]))
 if(!keys.length)return [m.title,null]
 const k=keys[0],y=m.spots[k][1]-1.24
 if(Math.abs(p.y-y)>.72){
  const up=y>p.y
  const stairs=m.ramps.filter(r=>Math.abs(r[5]-y)<.1||Math.abs(r[6]-y)<.1)
  let route=null,best=Infinity
  for(const [a,b,c,d,,lo,hi] of stairs){
   if(s.op==='tunnel'&&(up?lo!==0:hi!==0))continue
   const x=(a+b)/2,dir=(hi>lo)===up?1:-1
   const at=[x,Math.min(lo,hi)+(up?1.2:6.2),dir>0?c-1:d+1]
   const end=[x,y+1.2,dir>0?d+.8:c-.8]
   const on=p.x>a&&p.x<b&&p.z>c-.1&&p.z<d+.1
   const score=on?-1:near(at)
   if(score<best){route=on||score<1.7?end:at;best=score}
  }
  if(route)return [up?'Treppe hinauf · '+m.tasks[k].tag:'Treppe hinunter · '+m.tasks[k].tag,route]
 }
 if(k==='print'&&s.t<s.printReady)return ['Handkurbel oder '+Math.ceil(s.printReady-s.t)+' s halten',m.spots[k]]
 if(k==='lift')return ['Treppe defekt · Lift nehmen',m.spots[k]]
 return [keys.length>1?keys.map(q=>m.tasks[q].tag).join(' + '):m.tasks[k].title,m.spots[k]]
}

const hint=(emit,text)=>emit({type:'hint',text})
function advance(s,emit){
 const m=editions[s.op]
 if(s.stage===m.steps.length){
  s.mode='finale';s.finalAt=s.t;s.elapsed=s.uiTime??s.t;resetTrigger(s.w)
  emit({type:'finale'});emit({type:'say',key:s.op+'Final'});return
 }
 s.checkpoint=++s.stage
 s.p.hp=Math.max(78,s.p.hp);s.p.armor=Math.max(20,s.p.armor)
 supplies(s.w)
 emit({type:'extraSave'});emit({type:'say',key:s.op+s.stage})
 hint(emit,'Kontrollpunkt · '+m.sections[s.stage-1])
}

export function perform(s,key,emit){
 const m=editions[s.op],{p,t}=s
 if(!pending(s).includes(key))return
 if(key==='crane'&&s.unlocked!==key){
  s.mode='crane';s.hoist??=0;resetTrigger(s.w);sound(emit,'click');return
 }
 if(key==='lift'){
  (s.actionAt??={})[key]=t
  s.flags.riding=true
  s.transit={kind:'lift',start:t,duration:3.6,from:{x:p.x,y:p.y,z:p.z},to:{x:29,y:10,z:2.25},turn:angle(Math.PI-p.yaw),turned:0}
  resetTrigger(s.w);sound(emit,'task',m.spots[key],key);hint(emit,'20 · Direktion. Hinter der Tür wartet die Wache.')
  return
 }
 if(s.unlocked!==key&&(['original','keyring','seal','pressure','compare'].includes(key)||key==='print'&&t<s.printReady)){
  s.mode='lock';s.dial=0;s.lockTarget=key;prime(s,key);resetTrigger(s.w);sound(emit,'click');return
 }
 s.flags[key]=true
 ;(s.actionAt??={})[key]=t
 if(key==='print'){s.flags.ready=true;s.printReady=t}
 s.pose={id:'use',start:t,duration:.4};resetTrigger(s.w)
 sound(emit,'task',m.spots[key],key)
 if(key==='signal'){
  s.printReady=t+16
  // Die Wachen auf beiden Stegen rücken ins Stellwerk ein.
  for(const e of s.enemies)if(e.hp&&(e.trigger===key||e.group===3&&e.y===5)){
   e.group=3
   e.goal={x:47,y:5,z:41};e.state='inspect';e.think=0;e.until=s.printReady;e.heardUntil=e.until
  }
 }
 if(key==='crane'){s.hoistAt=t;s.hoist=1}
 if(pending(s).length===0)advance(s,emit)
 else hint(emit,m.tasks[key].tag+' ✓  ·  '+assignment(s)[0])
}

// Beim Schliessen hat die Lichtschranke Vorrang. Der Fahrplan wartet
// bis der Durchgang frei ist. Kollisions- und Bildzeit bleiben identisch.
const vehicles=editions.depot.solids.filter(b=>b.track===10||b.track===84)
export function shunt(s,dt){
 const prev=s.shuntTime??s.t-dt
 s.shuntTime=prev+dt;s.shuntHeld=false
 for(const p of [s.p,...s.enemies]){
  if(p.hp<=0||p.y>3.6||p.z<23||p.z>55||Math.min(Math.abs(p.x-10),Math.abs(p.x-84))>2.5)continue
  for(const body of vehicles){
   const next=obstacle(s,body),r=p===s.p?.32:.33,h=p.crouch?1.1:1.77
   if(!overlaps(next,p.x,p.y,p.z,r,h))continue
   s.shuntTime=prev
   if(!overlaps(obstacle(s,body),p.x,p.y,p.z,r,h)){s.shuntHeld=true;return}
   s.shuntTime=prev+dt
  }
 }
}
export function liftTravel(s,u){
 const tr=s.transit,p=s.p
 const f=clamp((u-.1)/.81),ease=f*f*(3-2*f)
 const turn=tr.turn*ease
 p.yaw=angle(p.yaw+turn-tr.turned);tr.turned=turn
 p.pitch*=.988
 p.y=5+5*ease
}
export function extraEvents(s,emit){
 if(!s.flags.briefed){s.flags.briefed=true;emit({type:'say',key:s.op+s.stage})}
 if(s.op==='tower'&&s.flags.riding&&!s.transit&&!s.flags.lift){
  s.flags.lift=true;s.openAt=s.t+.32
  sound(emit,'bell')
  for(const e of s.enemies)if(e.group===3&&e.z<16){
   e.yaw=face(e,s.p);e.state='combat';e.lastSeen=s.t;e.goal={x:29,y:10,z:3}
   e.stun=s.openAt+.54;e.shot=s.openAt+.97;e.heardUntil=s.t+5
  }
  advance(s,emit)
 }
 if(s.op==='depot'&&s.t>=s.printReady&&!s.flags.ready){
  s.flags.ready=true;sound(emit,'task',editions.depot.spots.print,'printReady');hint(emit,'Fahrbefehl am Drucker abholen')
 }
}
