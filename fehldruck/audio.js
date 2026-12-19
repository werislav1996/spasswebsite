// FEHLDRUCK · Ein Kontext für Motoren, Handlung und Partitur. Keine laufenden Timer.
import {werk} from './audio/werk.js'
import {stimmen} from './audio/stimmen.js'
import {clear, eyes, ground, truck} from './space.js'
import {orchestrate, measure} from './audio/partitur.js'

const clamp = (x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x))
const position = p=>Array.isArray(p)?{x:p[0],y:p[1],z:p[2]}:p
const surfaces = new Set(['paper','glass','wood','metal','flesh','concrete','tile','shell'])
const warnings = new Set(['radio','alarm','windup','stamp','explode','hurt','death','bounce','shield','bell'])
const aliases = {magOut:'out',magIn:'insert',bolt:'boltBack',rack:'slide',mode:'click',ready:'click',
  stone:'concrete',brick:'tile',wet:'concrete',plaster:'concrete',shotgun:'pump',switchGun:'switch'}
const roles = ['Martin','Diana','Lara','Wache','Korrektor','Ted']
const presets = {
  street:[.096,.135,3700],yard:[.061,.225,4300],rotary:[.042,.268,5500],office:[.016,.097,2520],
  stairs:[.028,.22,4020],shipping:[.033,.218,4180],fold:[.045,.24,5300]
}

function room(p) {
  if(p.z>=66)return 'street'
  if(p.x<34&&p.z>=32)return 'yard'
  if(p.x<64&&p.z<32)return 'rotary'
  if(p.x>=64&&p.z<46)return 'office'
  if(p.x>=91&&p.z<=58)return 'stairs'
  return p.x>=64?'shipping':'fold'
}

// Die zwei PCM-Dateien stammen aus den beigefügten Renderern. Exakte Samplegrenzen
// bleiben auch bei 44,1-/48-kHz-Ausgabe erhalten, kein MP3-Vorlauf auf Transienten.
async function loadBank(file,table,rate,clips) {
  const response=await fetch(new URL('./audio/'+file+'.wav',import.meta.url))
  if(!response.ok)throw Error(file+' '+response.status)
  const raw=await response.arrayBuffer(), header=new DataView(raw)
  if(header.getUint32(0)!==0x52494646||header.getUint32(24,true)!==rate||
     header.getUint32(36)!==0x64617461||header.getUint16(34,true)!==16)throw Error(file+' PCM')
  const mono=new Int16Array(raw,44)
  for(const [name,[start,n]] of Object.entries(table)) {
    if(start+n>mono.length)throw Error(file+' '+name)
    const buffer=new AudioBuffer({numberOfChannels:1,length:n,sampleRate:rate})
    const samples=buffer.getChannelData(0)
    for(let i=0;i<n;i++)samples[i]=mono[start+i]/32768
    clips.set(name,buffer)
  }
}
function choose(counters,name) {
  // Vier tatsächlich verschiedene Takes. Die nächste Vierergruppe beginnt versetzt.
  const count=counters.get(name)||0
  counters.set(name,count+1)
  return name+([0,2,1,3][count%4]+Math.floor(count/4))%4
}

export function createAudio() {
  const clips=new Map(),live=new Set(),beds=new Map(),counters=new Map()
  const mix={master:.82,music:.62,effects:.91,dialog:1},bus={},pending=[]
  let ctx,ready=false,paused=false,setup,failed=false,state,place='street',listener
  let beat=0,next=0,lastTime=-1,release=0,spokenUntil=0,announced=false,oldCombat=false
  let nextTick=0,nextCollar=0,lastStamp=0,scoreTime=0,onlyRain=false,engine=false
  let ownShots=0,dropped=0,stolen=0,voiceCount=0,stepCount=0,lastShot,highWater=0
  let speech=null,oldZone='',lastBed=0,serial=0
  const Ctx=globalThis.AudioContext||globalThis.webkitAudioContext
  const warm=Ctx?Promise.all([loadBank('werk',werk,32000,clips),loadBank('satz',stimmen,16000,clips)])
    .catch(err=>{failed=true;console.warn('FEHLDRUCK · Tonbank nicht lesbar',err.message)}):Promise.resolve()
  const gain=(to,v=1)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g}
  function target(param,val,fade=.045) {
    param.setTargetAtTime(val,ctx.currentTime,fade)
  }
  function set(values={}) {
    for(const key of Object.keys(mix))if(Number.isFinite(values[key])){
      mix[key]=clamp(values[key])
      if(ctx)target(bus[key].gain,mix[key])
    }
  }
  async function unlock(){
    if(!Ctx)return false
    if(!ctx) {
      try{ctx=new Ctx({latencyHint:'interactive'})}catch{return false}
      const limit=ctx.createDynamicsCompressor()
      limit.threshold.value=-9
      limit.knee.value=6;limit.ratio.value=13;limit.attack.value=.002;limit.release.value=.113
      bus.master=gain(ctx.destination,mix.master)
      // Spitzen mehrerer simultaner Einschläge auch vor der Regelzeit abfangen.
      const headroom=ctx.createWaveShaper()
      headroom.curve=Float32Array.from({length:4097},(_,i)=>{
        const x=i/2048-1,u=Math.abs(x)
        return u<=.67?x:Math.sign(x)*(.67+.28*Math.tanh((u-.67)/.28))
      })
      limit.connect(headroom).connect(bus.master)
      for(const key of ['music','effects','dialog'])bus[key]=gain(limit,mix[key])
      bus.score=gain(bus.music);bus.space=gain(bus.effects);bus.foley=gain(bus.effects)
      const cats=['mew','mrr','purr'].map(async name=>{
        const b64=globalThis.TED_SOUNDS?.[name]
        if(!b64)return
        try {
          const buf=await ctx.decodeAudioData(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer)
          clips.set(name,buf)
        }catch{failed=true}
      })
      setup=Promise.all([warm,...cats]).then(()=>{
        ready=true
        for(const event of pending.splice(0))if(!paused)event()
      })
    }
    paused=false
    try{await ctx.resume();await setup;return ctx.state==='running'&&!failed}catch{return false}
  }
  function pause(value=true) {
    paused=!!value
    if(!ctx||ctx.state==='closed')return
    if(paused){pending.length=0;ctx.suspend().catch(()=>{})}
    else ctx.resume().catch(()=>{})
  }
  function free(v,force=false){
    if(force){try{v.src.stop()}catch{}}
    v.src.onended=null
    for(const node of v.nodes)node.disconnect()
    live.delete(v)
  }
  function reset() {
    for(const v of live)free(v,true)
    for(const v of beds.values()){v.src.stop();v.src.disconnect();v.g.disconnect();v.pan?.disconnect()}
    beds.clear();pending.length=0;counters.clear()
    state=listener=speech=null
    next=beat=nextTick=nextCollar=release=spokenUntil=lastStamp=scoreTime=lastBed=0
    oldZone='';place='street';lastTime=-1;onlyRain=engine=announced=oldCombat=false
    ownShots=dropped=stolen=voiceCount=stepCount=highWater=0;lastShot=null
    if(ctx)for(const g of [bus.score,bus.space,bus.foley]){
      g.gain.cancelScheduledValues(ctx.currentTime);g.gain.value=1
    }
  }
  function admit(priority) {
    // Acht Stimmen bleiben für eigene Schüsse, Dialog und Warnungen frei.
    const ceiling=priority>=6?42:priority>=4?34:priority>=2?29:22
    if(live.size<ceiling)return true
    let victim=null
    for(const v of live){
      if(v.priority>=priority)continue
      if(!victim||v.priority<victim.priority||(v.priority===victim.priority&&v.level<victim.level))victim=v
    }
    if(victim){free(victim,true);stolen++;return true}
    dropped++;return false
  }
  function spatial(pos,range=8,occlusion=true) {
    const p=position(pos)
    if(!p||!listener)return {pan:0,volume:1,lp:18000,d:0}
    const dx=p.x-listener.x,dz=p.z-listener.z,dy=(p.y||0)-listener.y
    const d=Math.hypot(dx,dy,dz)
    const right=(Math.cos(listener.yaw)*dx+Math.sin(listener.yaw)*dz)/Math.max(2,d)
    const behind=(-Math.sin(listener.yaw)*dx+Math.cos(listener.yaw)*dz)/Math.max(1,d)
    const hidden=occlusion&&d>1.6&&state&&!clear(state,eyes(listener),p,.26)
    const volume=1/(1+(d/range)**1.6)*(hidden?.59:1)
    const lp=(hidden?2120:17300)/(1+d*.057)*(1-.34*Math.max(0,behind))
    return {pan:clamp(right*.89,-.91,.91),volume,lp:clamp(lp,750,18400),d}
  }
  function sound(name,channel,level,priority,when=0,rate=1,pan=0,low=18000,cut=1) {
    const buffer=clips.get(name)
    if(!buffer||level<.001||!admit(priority))return null
    const src=ctx.createBufferSource(),g=ctx.createGain(),nodes=[src,g]
    src.buffer=buffer;src.playbackRate.value=rate
    let tail=src
    if(low<15200){
      const filter=ctx.createBiquadFilter()
      filter.type='lowpass';filter.frequency.value=low;filter.Q.value=-2
      tail=tail.connect(filter);nodes.push(filter)
    }
    if(Math.abs(pan)>.025&&ctx.createStereoPanner){
      const p=ctx.createStereoPanner();p.pan.value=clamp(pan,-1,1);tail=tail.connect(p);nodes.push(p)
    }
    const start=Math.max(ctx.currentTime,when)
    const duration=buffer.duration*cut/rate
    g.gain.value=level
    if(cut<1){
      g.gain.setValueAtTime(level,start+duration*.7)
      g.gain.exponentialRampToValueAtTime(.0001,start+duration)
    }
    tail.connect(g);g.connect(bus[channel])
    const entry={src,nodes,priority,level,name,start,duration,channel}
    live.add(entry);src.onended=()=>free(entry)
    src.start(start,0,buffer.duration*cut)
    highWater=Math.max(highWater,live.size)
    return entry
  }
  function queue(fn){
    if(paused||!ctx)return false
    if(!ready){if(pending.length<64)pending.push(fn);return false}
    return true
  }
  function shot(id,silent=false,pos=null) {
    if(!queue(()=>shot(id,silent,pos)))return false
    const own=!pos,base=id==='dual'?'pistol':id==='shotgun'?'pump':id
    const key=base==='pistol'&&silent?'quiet':base
    const take=choose(counters,key)
    const a=spatial(pos,15),level=own?.91:.76*a.volume
    const now=ctx.currentTime
    const v=sound(take,own?'effects':'foley',level,own?10:4,now,1,a.pan,own?18000:Math.min(a.lp,7900),own?1:.64)
    if(!v)return false
    if(own){ownShots++;lastShot={name:take,at:v.start}}
    const [delay,gain,lp]=presets[place]
    // Die Raumantwort bekommt jeweils einen eigenen Platz niedriger Priorität.
    const send=level*gain*(key==='bow'||key==='quiet'?.18:1)
    sound(take,'space',send,0,now+delay,.95,-.48*a.pan+.145,lp,.82)
    if(own&&live.size<15)sound(take,'space',send*.42,0,now+delay*1.84,.9,-.26,lp*.64,.78)
    return true
  }
  function play(name,pos=null,detail=null){
    if(!queue(()=>play(name,pos,detail)))return false
    name=aliases[name]||name
    if(name==='purr'&&beds.has('purr'))return true
    if(pos===listener)pos=null
    const step=name==='step',warning=warnings.has(name)
    let level=warning?.77:name==='camera'?.35:name==='paper'?.43:name==='shell'?.38:.59
    if(step){
      const kind=typeof detail==='string'?detail:detail?.surface||ground(position(pos)||listener||{x:0,y:0,z:80})
      name=(werk[kind+'Step0']?kind:'concrete')+'Step'
      level=detail?.quiet?.127:pos?.42:.34;stepCount++
    }
    const key=step||surfaces.has(name)?choose(counters,name):name
    const a=spatial(pos,warning?14:step?5.5:9)
    const rate=1+[(.016),-.017,.025,-.028,.004][serial++%5]
    const pan=pos?a.pan:step?(stepCount%2?.14:-.14):0
    return !!sound(key,warning?'effects':'foley',level*a.volume,warning?8:step?2:4,0,rate,pan,a.lp)
  }
  function mechanic(event){
    if(!event||event.action==='ready')return false
    return play(event.action==='shell'?'shellIn':event.action)
  }
  function voice(role,pos,text=''){
    const key=role+'/'+text
    const duration=stimmen[key]?stimmen[key][1]/16000+.115:.24
    if(!queue(()=>voice(role,pos,text)))return duration
    const now=ctx.currentTime
    if(role==='Wache'&&spokenUntil>now)return 0
    if(speech&&live.has(speech))free(speech,true)
    const a=spatial(pos,15),pan=a.pan*.53
    const prefix=roles.includes(role)?role:'Wache'
    sound(prefix,'dialog',.49,8,now,1,pan)
    if(stimmen[key]){
      speech=sound(key,'dialog',.81*(.74+.26*a.volume),9,now+.095,1,pan,Math.max(5800,a.lp))
      if(speech)voiceCount++
    }
    spokenUntil=now+duration
    if(mix.dialog>0){
      for(const [g,vol] of [[bus.score,.37],[bus.space,.55],[bus.foley,.74]]){
        g.gain.cancelScheduledValues(now)
        target(g.gain,vol,.022)
        g.gain.setTargetAtTime(1,spokenUntil,.18)
      }
    }
    return duration
  }


  function loop(key,level,pan=0,slew=.27){
    let b=beds.get(key)
    if(!b){
      if(level<.001||!clips.has(key))return
      const src=ctx.createBufferSource(),g=gain(bus.space,0)
      src.buffer=clips.get(key);src.loop=true
      if(key==='purr'){src.loopStart=.108;src.loopEnd=Math.max(.18,src.buffer.duration-.115)}
      const stereo=ctx.createStereoPanner?.()
      if(stereo)src.connect(stereo).connect(g);else src.connect(g)
      src.start()
      b={src,g,pan:stereo};beds.set(key,b)
    }
    if(level<.001&&b.g.gain.value<.0002){
      b.src.stop();b.src.disconnect();b.pan?.disconnect();b.g.disconnect();beds.delete(key);return
    }
    target(b.g.gain,level,slew)
    if(b.pan)target(b.pan.pan,pan,.1)
  }
  function atmosphere(s,now){
    const f=s.flags,street=place==='street',yard=place==='yard',office=place==='office'
    const end=street&&f.started
    const van=spatial(truck(s),12,false),motor=spatial([38,2,21],25,false)
    const belt=spatial([71,1,52],21,false),cat=spatial([16,1,74],4,false)
    loop('rain',street?.242:yard?.12:.012,.06)
    loop('diesel',end||s.practice?0:van.volume*(yard||street?.294:.109),van.pan)
    loop('rotor',f.stopped||end||s.practice?0:motor.volume*(
      office?.124:street?.055:yard&&!f.entry?.084:.376),motor.pan,f.stopped?.062:.255)
    loop('lamp',office?(f.power?.021:.115):place==='stairs'?.058:0,-.31)
    loop('belt',f.stopped||end||s.practice?0:belt.volume*(place==='shipping'||place==='fold'?.271:.045),belt.pan)
    loop('purr',end&&cat.d<16?.56*cat.volume:0,cat.pan,.162)
    if(s.stage===5&&!f.bossDead&&!announced){
      announced=true
      for(const [offset,note] of [[0,3],[.31,0],[.7,-5]])sound('brass','score',.3,6,now+offset,2**(note/12),-.17)
    }
    if(f.started&& !engine){
      engine=true
      sound('van','space',.62,5,now,1,van.pan)
      for(let i=0;i<5;i++)sound('bell','space',.24,3,now+.69*i,.77,.39,3800)
    }
    onlyRain=end
  }
  function update(s,dt){
    state=s;listener=s.p;place=room(s.p)
    if(!ctx||!ready||paused||ctx.state!=='running')return
    const now=ctx.currentTime
    if(s.alert===2)oldCombat=true
    if(oldCombat&&s.alert===0){release=now+2.47;oldCombat=false}
    if(s.flags.stopped){
      if(now>=nextTick){
        nextTick=now+.999
        const a=spatial([47,10,47],31,false)
        sound('tick','space',.378*a.volume,3,now,Math.floor(s.t)%2?.92:1.04,a.pan)
      }
      if(now>=nextCollar){nextCollar=now+3.71;sound('collar','space',.49,3,now+.29,1,-.47)}
    }
    if(now>=lastBed||place!==oldZone||s.flags.stopped!==lastStamp||s.flags.started&&!engine){
      atmosphere(s,now)
      oldZone=place;lastBed=now+.09;lastStamp=s.flags.stopped
    }
    // Nur einen kurzen Vorlauf planen. Nach einem Fokuswechsel bleibt keine Taktschlange.
    if(next<now-.13||lastTime<0||Math.abs(scoreTime-s.t)>.35){
      beat=Math.ceil(s.t/measure)
      next=now+Math.max(0,beat*measure-s.t)
    }
    scoreTime=s.t+Math.max(0,next-now);lastTime=now
    const level=onlyRain||now<release?0:s.mode==='table'?.21:place==='office'?.62:1
    while(next<now+.13){
      const when=next+(beat%2?.013:0)
      orchestrate(beat,s,level,(name,vol,note,pan)=>{
        if(mix.music>0)sound(name,'score',vol,2,when,2**(note/12),pan)
      },(name,pos,vol,rate,range=12)=>{
        const a=spatial(pos,range)
        if(a.volume*vol>.009)sound(name,'space',vol*a.volume,1,when,rate,a.pan,a.lp)
      })
      next+=measure;beat++
    }
  }
  function stats(){
    return {ready,failed,paused,active:live.size,loops:beds.size,ownShots,voiceCount,stepCount,
      dropped,stolen,highWater,files:clips.size,lastShot,room:place,state:ctx?.state||'idle',mix:{...mix}}
  }
  return {unlock,set,play,shot,voice,mechanic,pause,reset,update,stats}
}
