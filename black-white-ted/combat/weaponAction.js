import {weapons,state,angle,dist,cone,impulse,clamp} from './rules.js'
import {techniques} from './techniques.js'

const {abs,cos,sin,max,min,PI}=Math
const bands={
  stab:[.0,.58],punch:[.0,.59],hook:[.0,.62],cart:[.0,.94]
}
const pulses={
  stab:[[1,1.9],[1]],rhythm:[[1,2.23],[1,1.99,2.98,3.97]],
  slap:[[1],[1,2.44]],sonic:[[1],[1,2.48]]
}

function setup(g,p,m,special){
  const id=p.weapon,w=weapons[id],profile=techniques[id],t=profile[special?'action':'combo']
  const pace=max(.39,g.c.tempo*w.tempo/(1+.12*g.mods.tempo))
  p.active=t.active*pace;p.end=t.end*pace;p.duration=t.duration*pace;p.pulse=0
  const beats=(pulses[w.effect]?.[+special]||[1]).map(n=>n*p.active)
  const title=profile[special?'special':'chain']
  Object.assign(m,{w,weapon:id,technique:true,special,title,beats,beat:-1,reach:t.reach,arc:t.arc,
    damage:t.damage*g.c.power,kick:t.kick*(1+.25*g.mods.kick),stun:t.stun,stop:special?.071:.045,
    hit:new Set(),used:false,aim:p.yaw})
  g.emit('technique',{weapon:id,hero:p.hero,name:title,special})
}

export function startTechnique(g,p=g.player){
  if(!weapons[p.weapon]||g.held||g.challenge||p.hp<=0)return false
  state(p,'technique')
  if(g.target?.hp>0&&g.floor.clear(p,g.target)&&dist(p,g.target)<techniques[p.weapon].action.reach+1.1)
    p.yaw=angle(p,g.target)
  p.move={name:'technique'}
  setup(g,p,p.move,true)
  g.emit('swing',{kind:'technique',hero:p.hero,weapon:p.weapon})
  return true
}

export function chainTechnique(g,p,m){setup(g,p,m,false)}

function wear(g,p,m){
  if(m.used||p.weapon!==m.weapon)return
  m.used=true
  p.durability=max(0,p.durability-1)
  if(!p.durability){
    g.emit('break',{weapon:m.weapon})
    p.weapon=-1
  }
}

// Treffer, Projektilabwehr und Griff zählen zusammen als eine Nutzung.
function intercept(g,p,m){
  const fx=m.w.effect
  if(!m.special||!['bat','shield','foam','sweep'].includes(fx))return
  for(const o of g.shots){
    if(o.friendly||o.life<=0||abs(o.y-p.y-1)>1.06||dist(p,o)>(fx==='foam'?3.3:2.4)||
       fx!=='foam'&&cone(p,o)<.04||!g.floor.clear(p,o))continue
    if(fx==='foam')o.life=0
    else{
      o.friendly=true
      o.yaw=fx==='sweep'?m.aim+(sin(angle(p,o)-m.aim)>0?1:-1)*PI/2:
        o.shooter?.hp>0?angle(o,o.shooter):o.yaw+PI
      o.vy=0;o.life=max(o.life,.81)
      if(fx==='bat'){o.speed=max(18,o.speed);o.damage+=13}
      if(fx==='shield')o.damage+=6
      o.deflected=true
      g.stats.counters++
      g.emit('counter',{weapon:m.weapon})
    }
    wear(g,p,m)
  }
}

function choose(g,p,m,e){
  if(e.hp<=0||e===g.held||e.caught||e.state==='thrown'||m.hit.has(e)||abs(e.y-p.y)>2.12)return false
  const d=dist(p,e)
  if(d>m.reach+e.radius||!g.floor.clear(p,e,.045))return false
  const fx=m.w.effect
  const dx=e.x-p.x,dz=e.z-p.z
  const side=dx*cos(m.aim)-dz*sin(m.aim)
  const front=dx*sin(m.aim)+dz*cos(m.aim)
  if(front<d*m.arc-.0001)return false
  if(fx==='quake'){
    if(e.y>g.floor.height(e)+.48)return false
    if(m.special){
      const ring=.4+(m.reach-.4)*clamp((p.t-p.active)/(p.end-p.active),0,1)
      if(d>ring+e.radius||d<ring-.88-e.radius)return false
    }
  }
  if(fx==='slap'&&m.special&&(m.beat===0?side>.3:side<-.3))return false
  if(fx==='shield'&&m.special&&p.t>p.active+.14)return false
  if(fx==='foam'&&m.special&&p.t>p.active+.2)return false
  if(fx==='sweep'&&m.special&&abs(side)>1.95)return false
  if(bands[fx]&&abs(side)>bands[fx][1]+e.radius*.5)return false
  return true
}

function capture(g,p,e,eligible){
  if(!eligible||!e.hp||e.boss||e.caught||g.held||dist(p,e)>2.41||!g.floor.clear(p,e,.15))return
  g.held=e;g.throwLock=g.target=g.lock=null;g.trapCycle=false
  e.rag=null;e.trapHistory=null;e.trapTarget=null;e.pushed=false
  e.vx=e.vy=e.vz=0
  state(e,'held')
  state(p,'grab',.16)
  p.yaw=angle(p,e)
  g.emit('grab',{enemy:e.type})
}

function contact(g,p,m,e){
  const fx=m.w.effect,boost=m.special
  const side=sin(angle(p,e)-m.aim)>=0?1:-1
  const final=m.beat+1===m.beats.length,eligible=e.mass<=1.5||e.hp<=e.maxHp*.64||e.state==='stun'
  const attacking=e.state==='windup'||e.state==='attack'
  let yaw=angle(p,e),kick=final?m.kick:1.2,stun=m.stun,hit=m.damage,lift=0,extra=0
  switch(fx){
    case 'bat':
      yaw=m.aim
      if(boost&&attacking){stun=.93;extra=280}
      if(!boost)lift=2.35
      break
    case 'quake':
      if(!boost){yaw=m.aim;lift=4.5}
      break
    case 'jam':
      if(boost&&attacking)extra=340
      if(!boost)yaw+=side*.86
      break
    case 'sweep':
      yaw=boost?m.aim:m.aim+PI*.45
      break
    case 'fold':
      if(!boost){stun=.71;lift=5.18}
      break
    case 'pierce':
      if(boost){yaw=m.aim+.7*side;lift=5.9}
      else if([3,6,12].includes(e.type)){hit+=9;extra=175}
      break
    case 'stab':
      yaw=m.aim
      if(boost){hit*=max(.61,1-m.hit.size*.16);kick+=m.hit.size*2}
      break
    case 'chord':
      if(boost&&attacking){hit+=19;stun=1.17;extra=300}
      break
    case 'cart':
      yaw=m.aim+(boost?.5*side:0)
      if(!boost)lift=3.95
      break
    case 'foam':
      if(!boost)yaw=m.aim+side*.33
      break
    case 'cash':
      if(!boost&&e.hp<=hit)extra=230
      if(boost&&!m.hit.size)p.energy=min(100,p.energy+19)
      break
    case 'golf':
      yaw=m.aim
      lift=boost?5.32:8.23
      break
    case 'rhythm':
      if(final){hit+=boost?8:4;stun=.62}
      break
    case 'punch':
      yaw=m.aim
      if(!boost)lift=5.14
      break
    case 'spring':
      if(!boost){lift=8.96;kick=2.15}
      break
    case 'slap':
      // Der Fisch dreht die Treffer in Game.strike bereits um 0,42 π.
      yaw=m.aim-(boost&&m.beat?PI*.84:0)
      break
    case 'shield':
      yaw=m.aim
      if(!boost&&attacking){stun=.95;extra=220}
      break
    case 'magnet':
      kick=-min(abs(kick),max(0,dist(p,e)-(boost?1.44:1.12))*7.3*e.mass)
      if(!boost&&e.type>=5)yaw+=.37*side
      break
    case 'sonic':
      yaw=m.aim+side*(boost?.14:.55)
      if(boost&&!final)kick=-4.5
      break
    case 'hook':
      kick=-min(abs(kick),max(0,dist(p,e)-1.19)*6.95*e.mass)
      if(!boost)yaw-=side*.41
      break
    case 'gold':
      if(boost){extra=240*m.hit.size;lift=4.2}
      else if(e.hp<=hit)extra=500
  }
  m.hit.add(e)
  g.strike(e,m.name,hit,yaw,kick,stun,m.stop,extra+(m.hit.size===2?360:0),m.w)
  wear(g,p,m)
  if(e.hp<=0||e.boss||e.reaction?.blocked)return
  if(lift)e.vy=lift
  if(fx==='jam'){
    e.cooldown=max(e.cooldown,boost?1.45:.85)
    if(boost&&!m.jumped){
      const next=g.enemies.filter(t=>t!==e&&t.hp>0&&!t.boss&&t.type>=5&&!t.caught&&t!==g.held&&t.state!=='thrown'&&
        abs(t.y-e.y)<1.63&&dist(t,e)<2.76&&g.floor.clear(e,t,.08)&&!m.hit.has(t)).sort((a,b)=>dist(a,e)-dist(b,e))[0]
      if(next){
        m.jumped=true;m.hit.add(next)
        next.cooldown=max(next.cooldown,1.22)
        g.strike(next,m.name,hit*.58,angle(e,next),2,.74,.025,230,m.w)
      }
    }
  }
  if(boost&&fx==='fold')capture(g,p,e,eligible)
  if(boost&&fx==='pierce'){
    e.slow=max(e.slow,1.64)
    e.yaw=m.aim
  }
  if(boost&&fx==='spring'&&!m.launched){
    m.launched=true
    p.juggle=e;p.aerial=0
    e.vy=8.55;p.vy=7.96
    state(p,'jump')
    g.emit('jump',{weapon:m.weapon})
  }
}

// Frontale Stösse enden am ersten Ziel. Die übrigen Formen können einen Pulk
// räumen. Ein neues Schlagfenster vergisst nur die Treffer, nie den Verbrauch.
const single=new Set(['jam','fold','pierce','golf','hook','spring','punch','cash'])
export function techniqueStep(g,p,launch){
  const m=p.move
  if(!m?.technique||p.t+1e-8<p.active||p.t>p.end+.000001)return
  const fx=m.w.effect
  if(m.beat+1<m.beats.length&&p.t+1e-8>=m.beats[m.beat+1]){
    m.beat++;p.pulse=m.beat
    m.hit.clear()
    if(m.beat>0)g.emit('swing',{kind:m.name,weapon:m.weapon,hero:p.hero})
  }
  if(m.beat<0)return
  if(!m.released){
    m.released=true
    if(['splinter','roll','airgun'].includes(fx)){
      if(launch(g,p,m))wear(g,p,m)
      if(fx==='airgun'&&m.special)impulse(p,m.aim,-10)
      return
    }
    if(m.special&&fx==='cart')impulse(p,m.aim,23)
  }
  if(['splinter','roll','airgun'].includes(fx))return
  intercept(g,p,m)
  if(m.beats.length>1&&p.t-m.beats[m.beat]>.091)return
  if(single.has(fx)&&m.hit.size)return
  const targets=g.enemies.filter(e=>choose(g,p,m,e)).sort((a,b)=>dist(p,a)-dist(p,b)||a.id-b.id)
  for(const e of targets){
    contact(g,p,m,e)
    if(p.move!==m||single.has(fx))break
  }
}
