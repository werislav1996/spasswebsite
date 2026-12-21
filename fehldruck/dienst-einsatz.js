import {validateFalls,fallBudget} from './dienst-sturz.js'
import {rank,deployed} from './dienst.js'
import {tacticSolid} from './dienst-raum.js'
import {allEditions} from './extras.js'
import {floorAt} from './layout.js'
import {vec,eyes,stand,point,dist,face,len,clamp,move,sound,overlaps,obstacle,clear} from './space.js'

// Die Koordinaten der Not-Aus-Säulen gehören zum Raum. Die Wache darf
// den Schaltpunkt auch dann verlassen, wenn bereits ein Befehl läuft.
export const commands={
 story:{panel:[78,1.15,52],zone:[84,0,53.5],call:'Band läuft, Presse ab!',stop:'Band und Presse stoppen',hint:'Raus aus dem gelben Feld',sound:'press'},
 tower:{panel:[17,16.15,15],zone:[15,15,17],call:'Studio an Zentrale, Verstärkung!',stop:'Funkruf unterbrechen',hint:'Funkruf in vier Sekunden',sound:'radio'},
 depot:{panel:[66.35,6.15,38.94],zone:[69,0,55],call:'Weiche frei, Wagen vor!',stop:'Rangierbremse ziehen',hint:'Gleis 69 freihalten',sound:'metal'},
 port:{panel:[52,1.15,16],zone:[54,0,20],call:'Kran nach Steuerbord!',stop:'Kranlast anheben',hint:'Last geht nieder',sound:'metal'},
 tunnel:{panel:[87,1.15,54],zone:[89,0,59],call:'Dampf auf die Strecke!',stop:'Dampf absperren',hint:'Leitung vor dem Sortierer',sound:'steam'},
 vault:{panel:[80,1.15,54],zone:[92.4,0,62],call:'Schalterhalle verriegeln!',stop:'Sperre und Alarm abschalten',hint:'Sicherheitsstrahlen am Schalter',sound:'alarm'}
}
const cars=allEditions.depot.solids.filter(b=>b.track===69)
export function callGuard(e,text,emit){
 emit({type:'say',speaker:'Wache',text,ambient:true,actor:e.id,pos:{x:e.x,y:e.y,z:e.z}})
}
export function counterTarget(s){
 const c=s.command,a=commands[c?.kind]
 if(!a||c.done||c.aborted||c.kind==='tower'&&c.live)return null
 return {key:'counter',pos:a.panel,prompt:a.stop,range:2.65}
}
export function stopCommand(s,emit){
 const a=counterTarget(s)
 if(!a)return false
 const c=s.command
 c.aborted=true
 if(!c.shift)c.done=true
 if(c.kind==='tunnel')s.clouds=s.clouds.filter(q=>!q.works)
 sound(emit,'metal',point(a.pos))
 emit({type:'hint',text:'Not-Aus · '+rank(s.enemies[c.owner],s).name+' gestoppt'})
 return true
}
export function hitPanel(s,start,v,range,emit){
 const a=counterTarget(s)
 if(!a)return false
 const p=point(a.pos),d=len(start,p)
 if(d>range+.05||Math.hypot(start.x+v.x*d-p.x,start.y+v.y*d-p.y,start.z+v.z*d-p.z)>.28)return false
 emit({type:'impact',mat:'metal',pos:p,force:7})
 return stopCommand(s,emit)
}
const validPoint=q=>q&&['x','y','z'].every(k=>Number.isFinite(q[k])&&Math.abs(q[k])<256)
const available=e=>e.hp>0&&!e.resigned&&!e.escaped&&!e.drillAbsent
export function validDuty(s){
 if(['nextAttack','nextSplit'].some(k=>s[k]!=null&&(!Number.isFinite(s[k])||s[k]>s.t+12)))return false
 if(s.enemies.filter(e=>e.bodyFall?.nodes).length>fallBudget)return false
 const wings=s.enemies.filter(e=>e.wing!=null)
 for(let j=0;j<wings.length;j++)for(const other of wings.slice(j+1)){
  const a=wings[j].wing.start||wings[j],b=other.wing.start||other
  if(Math.abs(a.y-b.y)<2.4&&dist(a,b)<16)return false
 }
 if(!Array.isArray(s.projectiles))return false
 for(const q of s.projectiles){
  if(!q||q.origin!=null&&!validPoint(q.origin))return false
  if(q.range!=null&&(!Number.isFinite(q.range)||q.range<=0||q.range>120))return false
  if(['bow','nail','rivet','guardGrenade'].includes(q.item)&&(
     !Number.isFinite(q.born)||q.born>s.t+.001||Math.hypot(q.vx,q.vy,q.vz)>120||
     ['alt','glass','through'].some(k=>q[k]!=null&&typeof q[k]!=='boolean')))return false
  if(q.item==='guardGrenade'){
   if(q.owner!=='guard'||!Number.isInteger(q.shooter)||!s.enemies[q.shooter]||
      !Number.isInteger(q.bounces)||q.bounces<0||q.bounces>2)return false
  }else if(q.owner!=null&&q.owner!=='player')return false
  if(['rivet','nail'].includes(q.item)&&(!validPoint(q.origin)||q.owner!=='player'||
     typeof q.alt!=='boolean'||q.range==null))return false
  if(['rivet','nail','bow'].includes(q.item)&&(!Number.isFinite(q.damage)||q.damage<=0||q.damage>1000))return false
  if(q.sheet&&(!validPoint(q.sheet.exit)||!validPoint(q.sheet.normal)||q.item!=='rivet'||
     !['wood','paper'].includes(q.sheet.mat)||typeof q.sheet.mark!=='boolean'||len(q,q.sheet.exit)>1.67||!Number.isFinite(q.sheet.left)||q.sheet.left<=0||
     q.sheet.left>1.66||!Number.isFinite(q.sheet.damage)||q.sheet.damage<=0||q.sheet.damage>q.damage))return false
 }
 if(s.reloadCall!=null&&!Number.isFinite(s.reloadCall)||s.w?.guardHit!=null&&!Number.isFinite(s.w.guardHit))return false
 if(s.beacon&&(!validPoint(s.beacon)||!Number.isFinite(s.beacon.until)||s.beacon.until>s.t+12))return false
 for(const e of s.enemies){
  if(!validateFalls(s,e))return false
  if(e.drillAbsent||e.onCall||e.resigned!=null&&typeof e.resigned!=='boolean'||e.escaped!=null&&typeof e.escaped!=='boolean')return false
  for(const k of ['rescuedBy','assisting','examining','escorting'])if(e[k]!=null&&(!Number.isInteger(e[k])||!s.enemies[e[k]]||e[k]===e))return false
  for(const k of ['aidUntil','examUntil','fleeUntil','resignedAt','helmetHit','vestHit','distractedAt','sweptAt','aidAt','screenUntil','screenAt','wasDragged','examKneel','doorAt','flashUntil'])if(e[k]!=null&&!Number.isFinite(e[k]))return false
  if(e.wing&&(!Number.isInteger(e.wing.partner)||s.enemies[e.wing.partner]?.edge?.mover!==e.id||
    e.wing.partner===e.id||!Number.isFinite(e.wing.until)||e.wing.until>s.t+7||
    e.wing.exit!=null&&!validPoint(e.wing.exit)||!validPoint(e.flank)))return false
  if(e.edge&&(!Number.isInteger(e.edge.mover)||s.enemies[e.edge.mover]?.wing?.partner!==e.id||
    !Number.isFinite(e.edge.callAt)||!Number.isFinite(e.edge.until)||e.edge.until>s.t+7))return false
  if(e.dispatch&&s.op==='villa'){
   const post=e.posten==='villa/Bibliotheksflügel West'?[43,33]:e.posten==='villa/Bibliotheksflügel Ost'?[46,36]:null
   if(!post||!s.flags?.villaReserve||e.dispatch.x!==post[0]||e.dispatch.y!==0||e.dispatch.z!==post[1])return false
  }else if(e.dispatch&&(s.op!=='tower'||!s.flags?.roofCall||e.posten!=='tower/Studioreserve'||
    e.dispatch.x!==54||e.dispatch.y!==10||e.dispatch.z!==26.5))return false
  if(e.tactic&&(!['breach','advance','grenade','relocate'].includes(e.tactic.kind)||!validPoint(e.tactic.target)||
    !Number.isFinite(e.tactic.start)||!Number.isFinite(e.tactic.until)||e.tactic.until>s.t+3||
    e.tactic.until<e.tactic.start||e.tactic.kind==='breach'&&typeof e.tactic.door!=='string'||!e.hp))return false
  for(const q of [e.lastEdge,e.claim,e.linger,e.splitPost,e.wing?.start])if(q!=null&&!validPoint(q))return false
  if(e.lastEdge&&!Number.isFinite(e.lastEdge.at)||e.linger&&!Number.isFinite(e.linger.since)||
     e.claim&&!Number.isFinite(e.claim.until))return false
  if(['smoked','suppressing','beltBroken','relocated','officeHeard'].some(k=>e[k]!=null&&typeof e[k]!=='boolean')||
    e.lobbyRoute!=null&&!['teppich','loge','technik'].includes(e.lobbyRoute))return false
  for(const k of ['splitAt','planAt','throwAt','advanceAt','bumpAt','queueAt','travelYaw','heldAt'])if(e[k]!=null&&!Number.isFinite(e[k]))return false
  if(e.duck!=null&&(!Number.isFinite(e.duck)||!Number.isFinite(e.eye)||e.duck<0||e.duck>.231||Math.abs(1.56-e.duck-e.eye)>.0001))return false
  if(e.stall!=null&&(!Number.isFinite(e.stall)||e.stall<0)||[e.fallOwner,e.pushOwner].some(id=>id!=null&&id!=='player'))return false
  if(e.sever!=null&&typeof e.sever!=='boolean'&&(!['leg','arm'].includes(e.sever.limb)||
    ![-1,1].includes(e.sever.side)||e.hp>0||e.ko))return false
  if(e.aidGoal&&!validPoint(e.aidGoal)||e.escapeGoal&&!validPoint(e.escapeGoal))return false
  if(e.assisting!=null&&(!e.aidGoal||e.aidUntil==null||e.rescuedBy!=null)||e.escapeGoal&&e.fleeUntil==null)return false
  if((e.resigned||e.escaped)&&(!e.disarmed||!e.id||e.kind!=='guard'||e.hp<=0||rank(e,s)||e.resigned&&e.escaped))return false
  if(e.resigned&&e.resignedAt==null||e.visor!=null)return false
  if(e.assisting!=null&&s.enemies[e.assisting].rescuedBy!==e.id||e.rescuedBy!=null&&s.enemies[e.rescuedBy].assisting!==e.id)return false
 }
 const c=s.command
 if(c==null)return true
 const a=commands[s.op||'story']
 return !!a&&c.kind===(s.op||'story')&&Number.isInteger(c.owner)&&!!s.enemies[c.owner]&&!!rank(s.enemies[c.owner],s)?.leader&&
  c.x===a.zone[0]&&c.z===a.zone[2]&&c.y===a.zone[1]&&Number.isFinite(c.at)&&c.at>=0&&c.at<=s.t+.001&&
  (!c.shift||!c.done&&c.live&&['depot','port','vault'].includes(c.kind))&&Number.isFinite(c.shift)&&c.shift>=0&&c.shift<=(c.kind==='depot'?4.5:1)&&
  ['done','live','aborted'].every(k=>typeof c[k]==='boolean')&&['pulse','warn'].every(k=>c[k]==null||Number.isFinite(c[k]))
}
const floorFree=(s,x,y,z)=>Math.abs(floorAt(x,z,y,s)-y)<.2&&stand(s,x,y,z,.43,1.8)
function drillPoint(s,e,bearing,near,far,others){
 for(let r=far;r>=near;r-=.75)for(let i=0;i<48;i++){
  const v=vec(bearing+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/24)
  const p={x:e.x+r*v.x,y:e.y,z:e.z+r*v.z,yaw:0}
  if(floorFree(s,p.x,p.y,p.z)&&others.every(q=>dist(q,p)>2.4)&&clear(s,eyes(p),eyes(e)))return p
 }
}
export function setDuel(s){
 const kind=s.op||'story',leader=s.enemies.find(e=>rank(e,s)?.leader)
 if(!leader||!commands[kind])return null
 s.duel=true;s.replay=true;s.stage=s.checkpoint=leader.group;s.flags.shot=true
 const team=s.enemies.filter(e=>e!==leader&&e.group===leader.group).sort((a,b)=>len(a,leader)-len(b,leader)).slice(0,2)
 for(const e of s.enemies)if(e!==leader&&!team.includes(e))e.drillAbsent=true
 const bearing={story:Math.PI/2,tower:Math.PI/2,depot:-Math.PI/2,port:Math.PI/2,tunnel:Math.PI/2,vault:-Math.PI/2}[kind]
 const p=drillPoint(s,leader,bearing,3,10,[])
 if(!p)throw Error('Kein freier Startpunkt im Duell '+kind)
 Object.assign(s.p,p,{yaw:face(p,leader),pitch:0})
 leader.yaw=face(leader,p);leader.hp=235;leader.visor=2
 for(const [i,e] of team.entries()){
  // Die Bereitschaft steht ab dem ersten Bild hinter den beiden Lüftern.
  // Der Funkruf setzt die vorhandenen Posten in Bewegung.
  const spot=kind==='tower'?{x:i?30:8,y:15,z:i?28:11}:
   drillPoint(s,leader,leader.yaw+(i?1.92:-1.92),2.5,6,[leader,p,...(i?[team[0]]:[])])
  if(spot)Object.assign(e,spot,{home:{x:spot.x,y:spot.y,z:spot.z}})
  e.yaw=face(e,p)
  if(kind==='tower')e.onCall=true
 }
 return leader.id
}
function mobileCover(s,c,dt,reverse){
 const old=c.shift,rail=c.kind==='depot',limit=rail?4.5:1
 c.shift=clamp(old+(reverse?-1:1)*dt*(rail?1.5:c.kind==='vault'?.96:.53),0,limit)
 if(c.shift===old)return
 const bodies=rail?cars.map(b=>obstacle(s,b)):[tacticSolid(s)]
 const unsafe=q=>bodies.some(b=>overlaps(b,q.x,q.y,q.z,.36,1.81))
 if(unsafe(s.p)||s.enemies.some(e=>available(e)&&deployed(s,e)&&unsafe(e))){
  c.shift=old
  return
 }
 if(c.shift===limit)c.warn=s.t
}
export function runCommand(s,dt,emit,hurt,handoff){
 const kind=s.op||'story',a=commands[kind]
 if(!a||s.armory!==5||s.practice||s.command?.done||(!s.op&&!s.duel&&s.stage<3))return
 const e=s.command?s.enemies[s.command.owner]:s.enemies.find(q=>rank(q,s)?.leader)
 if(!e||!deployed(s,e))return
 const t=s.t,p=s.p
 if(!s.command){
  if(!e.hp||!s.duel&&e.stun>t||!s.duel&&(!e.visible&&e.hit<t-1||e.state!=='combat'||dist(e,p)>24))return
  s.command={owner:e.id,kind,at:t,shift:0,done:false,live:false,aborted:false,...point(a.zone)}
  callGuard(e,a.call,emit);sound(emit,'radio',point(a.panel))
  emit({type:'hint',text:a.hint+' · Rote Taste drücken oder treffen'})
 }
 const c=s.command,age=t-c.at,delay=kind==='tower'?4:2.65
 if(!c.live&&!e.hp){stopCommand(s,emit);return}
 if(c.aborted||age>13){
  if(c.shift>0)mobileCover(s,c,dt,true)
  if(!c.shift)c.done=true
  return
 }
 if(age<delay)return
 if(!c.live){
  c.live=true;sound(emit,a.sound,c)
  if(kind==='tower'){
   const reserves=s.enemies.filter(q=>q!==e&&available(q)&&q.group===e.group&&q.state!=='flee'&&(!q.visible||q.onCall))
     .sort((a,b)=>dist(a,e)-dist(b,e)).slice(0,2)
   for(const q of reserves){
    delete q.onCall
    q.state='inspect';q.goal={x:e.goal?.x??e.x,y:e.goal?.y??e.y,z:e.goal?.z??e.z}
    q.think=0;q.route=[];q.until=t+16;q.suspicion=.88;q.heardUntil=t+11
   }
   handoff(s,e,true);s.stats.alarms++
   sound(emit,'alarm',point(a.panel));emit({type:'hint',text:'Ruf bestätigt · Wachen auf dem Weg'})
   c.done=true
   return
  }
 }
 if(kind==='depot'||kind==='port'||kind==='vault')mobileCover(s,c,dt,false)
 if(kind==='story'){
  if(Math.abs(p.z-c.z)<1.62&&p.x>c.x-8.8&&p.x<c.x+3.2&&p.ground&&p.y<.25)move(s,p,dt*1.7,0)
  const cycle=Math.floor((age-delay)/2.35)
  if(c.pulse!==cycle){
   c.pulse=cycle
   sound(emit,'stamp',c);emit({type:'impact',pos:{...point(a.zone),y:.24},mat:'metal',force:9})
   if(Math.abs(p.z-c.z)<1.62&&Math.abs(p.x-c.x)<1.95&&p.y<1.85)hurt(s,17,c,emit)
  }
 }else if(kind==='tunnel'&&!(c.pulse>t)){
  c.pulse=t+3.2
  s.clouds=s.clouds.filter(q=>!q.works)
  for(const dx of [-4,0,4])if(s.clouds.length<8)s.clouds.push({x:c.x+dx,y:.9,z:c.z,until:t+3.35,steam:true,works:true})
  sound(emit,'steam',c)
 }else if(kind==='vault'&&!(c.pulse>t)&&p.y<1.4&&p.x>75&&p.x<97&&Math.abs(p.z-58)<.32&&!p.crouch){
  c.pulse=t+2.5
  e.goal={x:p.x,y:p.y,z:p.z}
  if(e.hp)handoff(s,e,true)
  sound(emit,'alarm',p);s.stats.alarms++;emit({type:'hint',text:'Lichtschranke ausgelöst · geduckt passieren'})
 }
}
