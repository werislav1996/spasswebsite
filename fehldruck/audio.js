import {rank} from './dienst.js'
import {profil53} from './reaktionsprofil53.js'
import {bank53,kontakt53,fall53,ruf53} from './audio/reaktion53.js'
import {bank56,kontakt56,bewegung56,fall56,atem56} from './audio/reaktion56.js'
import {rufe56} from './audio/rufe56.js'
import {bank55,kontakt55,hilfe55,fall55,atem55} from './audio/reaktion55.js'
import {rufe55} from './audio/rufe55.js'
import {bank54} from './audio/reaktion54.js'
import {rufe54} from './audio/rufe54.js'
import {rufe53} from './audio/rufe53.js'
import {gewicht52} from './sturz52.js'
import {rufe52} from './audio/rufe52.js'
import {kontaktbank52,kontakt52} from './audio/reaktion52.js'
import {leistung138} from './technik138.js'
import {reaktionsbank,schmerzArt,geraeusch} from './audio/reaktion51.js'
import {trefferBank,trefferArt} from './audio/treffer50.js'
import {brandMischer} from './audio/brand50.js'
import {sdProfile} from './werkstatt-sd.js'
import {ersatzklang} from './arsenal63-profile.js'
import {arsenal42} from './audio/arsenal42.js'
import {mischeEigenklang,raumAnteil,nahgriff,tonlage} from './audio/nahklang.js'
import {griff42} from './audio/waffen42.js'
import {ladeKlang100,griff100} from './audio/arsenal100.js'
import {kitStufe} from './werkstatt-kits.js'
import {griff29d,schuss29d,bewegung29d} from './audio/werkstatt29d.js'
import {griff32,schuss32,bewegung32} from './audio/werkstatt32.js'
import {ausbau29a,griff29a,ladeC96,schuss29a} from './audio/werkstatt29a.js'
import {ausbau29bc,griff29bc,ladeLeise29bc,schuss29bc,bewegung29bc,abkuehlen29bc} from './audio/werkstatt29bc.js'
import {auftaktTon,swissRoom,swissSound} from './swiss-kulisse-ton.js'
import {aufnahme} from './audio/swiss-aufnahme.js'
import {flamePressure,heatAt} from './weapons.js'
import {focusLeft} from './fokus.js'
// FEHLDRUCK · Ein Kontext für Motoren, Handlung und Partitur. Keine laufenden Timer.
import {reverberator,speakerEQ} from './audio/raum.js'
import {createPulse,intensity,vitals,pressureNotes} from './audio/puls.js'
import {installSpecial} from './sonderklang.js'
import {dampedKey,installArsenal} from './arsenalklang.js'
import {handgriffe,wechselgruppe,fallklang} from './audio/handgriffe.js'
import {wetterlage} from './werkhof-wetter82.js'
import {triebwerk88} from './werkhof-flugton88.js'
import {hofFlugwarnung} from './werkhof-abwehr.js'
import {flugwarnung} from './swiss-flugabwehr.js'
import {installUmwelt} from './audio/umwelt.js'
import {installNight,phrase,leaderPulse} from './audio/nachtsatz.js'
import {werk} from './audio/werk.js'
import {hofruf88} from './audio/hofruf88.js'
import {hofruf87} from './audio/hofruf87.js'
import {hofruf86} from './audio/hofruf86.js'
import {hofruf85} from './audio/hofruf85.js'
import {hofruf84} from './audio/hofruf84.js'
import {werkhofKlang} from './audio/werkhof83.js'
import {stimmen} from './audio/stimmen.js'
import {floorGain,noiseAt} from './soundscape.js'
import {wagenKlang} from './gueterzug.js'
import {wall, eyes, ground, truck, truckBox} from './space.js'
import {workshop, machineProgress, machineClock, tedPosition, DEPART_AT, COPIES, printedCopy, lamps} from './layout.js'
import {orchestrate, measure} from './audio/partitur.js'
import {scoreStep,playScore} from './audio/fahrplan.js'
import {rooms,soundRoom,operate,soundscape} from './audio/einsatzklang.js'

const clamp = (x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x))
const position = p=>Array.isArray(p)?{x:p[0],y:p[1],z:p[2]}:p
const surfaces = new Set(['paper','glass','wood','metal','flesh','concrete','tile','shell'])
// Pegelfaktor und Tiefpass des ersten Hindernisses auf dem Schallweg.
const damping={glass:[.73,2670],wood:[.58,2160],paper:[.52,1880],metal:[.44,1540],tile:[.37,1450],concrete:[.33,1240]}
const longRooms=new Set(['bank','atrium','safe','tube','depot','rotary','fold'])
const warnings = new Set(['radio','alarm','windup','stamp','explode','hurt','death','bounce','shield','bell',
  'gateWarn','gateClose','gateStop','gateOpen','stampTable','scopeWarn','heavyWarn'])
const pipes=workshop.filter(b=>b.kind==='steamLine'||b.kind==='waterLine')
const eventLevels={doorKick:.88,furnitureBreak:.78,waterBurst:.73,steamBurst:.76,shortCircuit:.79,
  secretOpen:.83,rearmGun:.77,throughWood:.69,throughPaper:.54}
const impacts=new Set(['gunDrop','nailHit','barHit'])
const pickups=new Set(['lootGun','lootAmmo','lootSwap','lootFull','ammoBox','callSwitch'])
const softShots={g11Burst:.33,g11:.7,xm25:.58,s18:1.18,mp9:.72,fmg9:.69,pkm:.78,werfer:.79,repetier:.94,automatik:.83,quad:.74,gatling:.58,sechser:.83,eagle:1.12,rotation:.97,gl:.77,rocket:.91,m82:1.18,taser:.13,flare:.56,rivet:.72,shield:.31,kurier:.21,prisma:1.14,quiet:.18,bow:.18,bar:.24,heave:.39,nail:.28,pressure:.82,fern:1.05,flamer:.45}
const alternate={lemat:'lematSchrot',flare:'flareAlt',rivet:'rivetAlt',shield:'shieldAlt',double:'both',nail:'pressure',bar:'heave'}
const frameRates={boltLift:1.19,boltBack:.86,boltForward:.92,boltClose:1.28,valve:.87,index:.92,eject:1.31,switch:1.06,insert:1,lock:1.18,open:.88,string:1.04,lever:.78,shell:1.24,out:.94}
const unterlaufTon={
 underSwitch:['switch',1.23,.4],underOpen:['open',.82,.56],underInsert:['shellIn',.93,.54],
 underClose:['lock',.92,.61],underPump:['pumpBack',1.26,.6],underMag:['insert',.88,.57]
}
const frameBass={g18:1.24,b93:1.19,mp7:1.18,p90:1.06,vector:1.26,bizon:.98,aug:.99,famas:1.02,scar:.81,g36c:1.03,vss:.89,spas:.85,aa12:.87,m60:.68,mg42:.84,harpoon:.71,flamme:.78,werfer:.89,repetier:.98,automatik:1.05,quad:.76,gatling:.83,fern:.87,flamer:.72,sechser:.79,eagle:.87,rotation:.78,gl:.83,rocket:.64,m82:.74,mp5:1.12,uzi:1.25,sg550:.96,akm:.84,taser:1.31,lmg:.81,double:.85,pump:.9,rifle:.93,compact:1.27,pistol:1.14,mp:1.06,lever:.94,bar:.83}
const frameRate=id=>frameBass[id]??1
const damageSounds = new Set(['paneBreak','lampBreak','rollTear','rollBurst'])
const controls = new Set(['paper','click','camera','latch'])
const reading = s=>s?.mode==='table'||s?.mode==='lock'
const aliases = {magOut:'out',magIn:'insert',bolt:'boltBack',rack:'slide',mode:'click',ready:'click',
  stone:'concrete',brick:'tile',wet:'concrete',plaster:'concrete',shotgun:'pump',switchGun:'switch'}
const roles = ['Martin','Diana','Lara','Wache','Korrektor','Ted']
const presets = {
  werkstatt:[.017,.127,4280],street:[.096,.135,3700],yard:[.061,.225,4300],rotary:[.042,.268,5500],office:[.016,.097,2520],
  stairs:[.028,.22,4020],shipping:[.033,.218,4180],fold:[.045,.24,5300],...rooms
}

function room(p) {
  if(p.z>84&&p.x<18)return 'shipping'
  if(p.x>=100&&p.y<1&&p.z<46)return 'shipping'
  if(p.y>4.5&&p.x>=52&&p.x<64&&p.z>=16&&p.z<=20)return 'office'
  if(p.z>=66)return 'street'
  if(p.x>=100)return 'office'
  if(p.x<34&&p.z>=32)return 'yard'
  if(p.x<64&&p.z<32)return 'rotary'
  if(p.x>=64&&p.z<46)return 'office'
  if(p.x>=91&&p.z<=58)return 'stairs'
  return p.x>=64?'shipping':'fold'
}

// Die PCM-Dateien stammen aus den beigefügten Renderern. Exakte Samplegrenzen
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
  let damped=false,EQ,hall,phoneMix=false,pulse=createPulse(),passes=0
  let studioton=null,ruf=null
  let filmOhr=false
  let ctx,ready=false,paused=false,setup,failed=false,state,place='street',listener
  let beat=0,next=0,lastTime=-1,release=0,warningUntil=0,announced=false,oldCombat=false
  let nextTick=0,nextCollar=0,lastStamp=0,scoreTime=0,onlyRain=false,engine=false
  let warnton=null,piepsAb=0,sohle=0,zuendung
  let ownShots=0,dropped=0,stolen=0,voiceCount=0,stepCount=0,lastShot,highWater=0
  let speech=null,oldZone='',lastBed=0,serial=0
  const eigen=new Map(),clocks=new Map(),running=new Map(),volleys=new WeakMap()
  const stoff=brandMischer(loop,id=>{
    const b=beds.get(id)
    if(b){stopLoop(b);beds.delete(id)}
  },spatial,sound)
  const zuendungen=[]
  let hilferufe=1,sprecher52=null
  let schmerz=1,naechsterAtem=0,gang51=new WeakMap()
  let rufAb=0,letzterRuf=new WeakMap()
  // Der Film liest pro Bild neue Objekte. Atem, Schritte und Rufpausen
  // gehören bis zum nächsten Sprung trotzdem derselben Figur.
  const filmFiguren=new Map()
  function klangfigur(e){
    if(!filmOhr)return e
    const key=e.id+'/'+(e.generation??0)
    if(!filmFiguren.has(key))filmFiguren.set(key,{})
    return filmFiguren.get(key)
  }
  const bewegung=bewegung29bc(),kitBewegung=bewegung29d(),detailBewegung=bewegung32()
  function kontaktmarken(s,g){
    bewegung(s,g,mechanic)
    kitBewegung(s,g,mechanic)
    detailBewegung(s,g,mechanic)
  }
  let earlyPan=0,earlyGain=1,roomMix=presets.street,departed=false,loadedCopies=0,readAt=null,gateMotor=null
  let finale=false
  const Ctx=globalThis.AudioContext||globalThis.webkitAudioContext
  let ersatz=false
  const klang=id=>ersatz?ersatzklang(id):id
  const warm=Ctx?Promise.all([
    loadBank('werk',werk,32000,clips),loadBank('satz',stimmen,16000,clips),
    loadBank('rufe56',rufe56,16000,clips).catch(err=>console.warn('FEHLDRUCK · Einsatzrufe nur als Text',err.message)),
    loadBank('rufe55',rufe55,16000,clips).catch(err=>console.warn('FEHLDRUCK · Bergungsrufe nur als Text',err.message)),
    loadBank('hofruf84',hofruf84,16000,clips).catch(err=>console.warn('FEHLDRUCK · Kein Werkhoffunk',err.message)),
    loadBank('hofruf85',hofruf85,16000,clips).catch(err=>console.warn('FEHLDRUCK · Kein Werkhoffunk',err.message)),
    loadBank('hofruf88',hofruf88,16000,clips).catch(err=>console.warn('FEHLDRUCK · Kein Gruppenfunk',err.message)),
    loadBank('hofruf87',hofruf87,16000,clips).catch(err=>console.warn('FEHLDRUCK · Kein Werkhoffunk',err.message)),
    loadBank('hofruf86',hofruf86,16000,clips).catch(err=>console.warn('FEHLDRUCK · Kein Werkhoffunk',err.message)),
    loadBank('rufe54',rufe54,16000,clips).catch(err=>console.warn('FEHLDRUCK · Verletzungsrufe nur als Text',err.message)),
    loadBank('rufe53',rufe53,16000,clips).catch(err=>console.warn('FEHLDRUCK · Ersatzbesetzung fehlt',err.message)),
    loadBank('rufe52',rufe52,16000,clips).catch(err=>console.warn('FEHLDRUCK · Hilferufe nur als Text',err.message)),
    loadBank('arsenal42',arsenal42,32000,clips).catch(err=>{
      ersatz=true
      console.warn('FEHLDRUCK · Ersatzton für Arsenal 3.0',err.message)
    })])
    .catch(err=>{failed=true;console.warn('FEHLDRUCK · Tonbank nicht lesbar',err.message)}):Promise.resolve()
  const gain=(to,v=1)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g}
  function target(param,val,fade=.045) {
    param.setTargetAtTime(val,ctx.currentTime,fade)
  }
  function set(values={}) {
    if(Number.isFinite(values.rufe52))hilferufe=clamp(values.rufe52)
    if(Number.isFinite(values.schmerz))schmerz=clamp(values.schmerz)
    if(typeof values.phoneMix==='boolean'&&values.phoneMix!==phoneMix){
      phoneMix=values.phoneMix
      EQ?.set(phoneMix)
    }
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
      EQ=speakerEQ(ctx,limit,phoneMix)
      for(const key of ['music','effects','dialog'])bus[key]=gain(EQ.input,mix[key])
      // Die Leseblende und das Ducking für Stimmen haben eigene Regler.
      // So kann das Ende eines Dialogs die eingefrorene Szene nicht aufziehen.
      installSpecial(ctx,clips);installArsenal(ctx,clips);installNight(ctx,clips);installUmwelt(ctx,clips);handgriffe(ctx,clips);trefferBank(ctx,clips);reaktionsbank(ctx,clips);kontaktbank52(ctx,clips);bank53(ctx,clips);bank54(ctx,clips);bank55(ctx,clips);bank56(ctx,clips)
      bus.ear=ctx.createBiquadFilter();bus.ear.type='lowpass';bus.ear.frequency.value=21000;bus.ear.Q.value=-3
      bus.ear.connect(bus.effects)
      bus.game=gain(bus.ear);bus.instruments=gain(bus.music);bus.ui=gain(bus.effects)
      bus.ambience=ctx.createBiquadFilter();bus.ambience.type='lowpass';bus.ambience.frequency.value=21000
      bus.ambience.connect(bus.game)
      bus.focusMusic=gain(bus.instruments);bus.focusRoom=gain(bus.ambience)
      bus.score=gain(bus.focusMusic);bus.space=gain(bus.focusRoom);bus.foley=gain(bus.game)
      hall=reverberator(ctx,clips,bus.space)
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
    if(paused){
      endFlame(false);stopRotor();stopHitze();stopBug();warnungAus();stoff.aus()
      pending.length=0;clocks.clear()
      for(const v of live)if(v.trigger>ctx.currentTime)free(v,true)
      ctx.suspend().catch(()=>{})
    }
    else ctx.resume().catch(()=>{})
  }
  function free(v,force=false){
    if(force){try{v.src.stop()}catch{}}
    v.src.onended=null
    for(const node of v.nodes)node.disconnect()
    live.delete(v)
  }
  function reset(variantenBehalten=false) {
    gang51=new WeakMap();filmFiguren.clear();naechsterAtem=0
    stoff.aus();rufAb=0;zuendungen.length=0;letzterRuf=new WeakMap()
    kontaktmarken(null,null);zuendung=undefined
    for(const v of live)free(v,true)
    for(const v of beds.values())stopLoop(v)
    clocks.clear();running.clear();earlyPan=0;earlyGain=1;departed=false;loadedCopies=0;roomMix=presets.street;readAt=null
    gateMotor=null;finale=false;warningUntil=0;warnton=null;piepsAb=sohle=0
    beds.clear();bugstimmen.clear();pending.length=0;eigen.clear()
    if(!variantenBehalten)counters.clear()
    hall?.clear();pulse=createPulse();passes=0
    filmOhr=false;state=listener=speech=sprecher52=null
    next=beat=nextTick=nextCollar=release=lastStamp=scoreTime=lastBed=0
    oldZone='';place='street';lastTime=-1;onlyRain=engine=announced=oldCombat=false
    ownShots=dropped=stolen=voiceCount=stepCount=highWater=0;lastShot=null
    damped=false
    if(ctx){bus.ambience.frequency.cancelScheduledValues(ctx.currentTime);bus.ambience.frequency.value=21000}
    if(ctx){bus.ear.frequency.cancelScheduledValues(ctx.currentTime);bus.ear.frequency.value=21000}
    if(ctx)for(const g of [bus.score,bus.space,bus.foley,bus.game,bus.instruments,bus.focusMusic,bus.focusRoom]){
      g.gain.cancelScheduledValues(ctx.currentTime);g.gain.value=1
    }
  }
  function admit(priority) {
    // Zwei Plätze sind selbst bei Dauerfeuer für Warnsignale reserviert.
    const ceiling=priority>=11?42:priority>=6?40:priority>=4?34:priority>=2?29:22
    if(live.size<ceiling)return true
    let victim=null
    for(const v of live){
      if(v.priority>=priority)continue
      if(!victim||v.priority<victim.priority||(v.priority===victim.priority&&v.level<victim.level))victim=v
    }
    if(victim){free(victim,true);stolen++;return true}
    dropped++;return false
  }
  function spatial(pos,range=8) {
    const p=position(pos)
    if(!p||!listener)return {pan:0,volume:1,lp:18000,d:0}
    const ear=eyes(listener)
    const dx=p.x-ear.x,dz=p.z-ear.z,dy=(p.y||0)-ear.y
    const d=Math.hypot(dx,dy,dz)
    const right=(Math.cos(listener.yaw)*dx+Math.sin(listener.yaw)*dz)/Math.max(2,d)
    const behind=(-Math.sin(listener.yaw)*dx+Math.cos(listener.yaw)*dz)/Math.max(1,d)
    const block=state?.huttwil?state.huttwil.schallwand?.(ear,p):state&&d>.32&&wall(state,ear,{x:dx/d,y:dy/d,z:dz/d},d-.26).body
    const [transmit,cutoff]=block?.gate||block?.kind==='door'?[.26,920]:block?(damping[block.mat]||damping.concrete):[1,17300]
    const volume=transmit/(1+(d/range)**1.6)
    const lp=cutoff/(1+d*.057)*(1-.34*Math.max(0,behind))
    return {pan:clamp(right*.89,-.91,.91),volume,lp:clamp(lp,750,18400),d}
  }
  function sound(name,channel,level,priority,when=0,rate=1,pan=0,low=18000,cut=1,offset=0,raum=0) {
    const buffer=clips.get(name)
    if(!buffer||level<.001||offset>=buffer.duration*cut||!admit(priority))return null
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
    g.gain.value=level
    tail.connect(g);g.connect(channel==='effects'?bus.game:bus[channel])
    // Beim ersten Schuss im Raum müssen beide Faltungen verbunden sein,
    // bevor der Audiothread das kurze Einschwinggeräusch abspielt.
    if(raum)hall.send({g,nodes},place,(earlyGain-1)/.19,raum)
    const start=Math.max(ctx.currentTime,when)
    const duration=(buffer.duration*cut-offset)/rate
    if(offset>.012){
      g.gain.setValueAtTime(0,start)
      g.gain.linearRampToValueAtTime(level,start+Math.min(.008,duration*.3))
    }
    if(cut<1){
      g.gain.setValueAtTime(level,start+duration*.7)
      g.gain.exponentialRampToValueAtTime(.0001,start+duration)
    }
    const entry={src,nodes,priority,level,name,start,duration,channel,g}
    live.add(entry);src.onended=()=>free(entry)
    src.start(start,offset,buffer.duration*cut-offset)
    highWater=Math.max(highWater,live.size)
    return entry
  }
  function queue(fn){
    if(paused||!ctx)return false
    if(!ready){if(pending.length<64)pending.push(fn);return false}
    return true
  }
  // Erster Schuss sofort. Mehrere nachgeholte Simulationsschritte im selben
  // Bild dürfen ihre Abstände behalten, ohne beim nächsten Feuerstoss anzustehen.
  function onset(lane,time){
    const now=ctx.currentTime,prior=clocks.get(lane)
    if(!Number.isFinite(time)){clocks.delete(lane);return now}
    const dt=time-prior?.time
    const when=dt>=0&&dt<.26?clamp(prior.when+dt,now,now+.155):now
    clocks.set(lane,{time,when})
    return when
  }
  // Die nähere Seitenwand bestimmt die Seite des ersten Rückwurfs. Weiche
  // Materialien tragen weniger bei als Metall, Glas oder Stein.
  function sideWalls(s) {
    const p=listener||s.p,a=eyes(p),x=Math.cos(p.yaw),z=Math.sin(p.yaw)
    const side=dir=>{
      const h=wall(s,a,{x:x*dir,y:0,z:z*dir},7)
      return h.body?(1-h.d/7)*(h.body.mat==='paper'?.23:h.body.mat==='wood'?.54:1):0
    }
    const left=side(-1),right=side(1)
    earlyPan=(right-left)*.74
    earlyGain=1+.19*(left+right)
    hall.update(place,left+right)
  }
  function shot(id,silent=false,pos=null,time,variant='',alt=false,attacker,load,hand,silencer,tube,bugseite=0,folge=0,teile) {
    if(reading(state))return false
    if(!queue(()=>shot(id,silent,pos,time,variant,alt,attacker,load,hand,silencer,tube,bugseite,folge,teile)))return false
    const daempfer=id!=='luchs'&&(silencer??(silent&&load!=='soft'))
    if(daempfer){
      if(id==='c96')ladeC96(ctx,clips)
      else ladeLeise29bc(ctx,clips,id)
    }
    const eigenstaendig=daempfer&&clips.has(id+'Quiet0')
    const own=!pos,base=id==='shotgun'?'pump':eigenstaendig?id:klang(id)
    if(own&&base==='flamer'&&beds.has('furnace'))return true
    ladeKlang100(ctx,clips,base)
    const courier=base==='mp'&&variant==='kurier',prism=base==='rifle'&&variant==='prisma'
    // Eine gedämpfte Prisma behält ihren Verschluss und ihr Hartkerngeräusch.
    const modell=base==='judge'&&['buck','bird','dragon','explosive'].includes(load)?'judgeBuck':
      (base==='nitro'||base==='snake')&&teile?.salve128?base+'Both':base
    const quiet=!courier&&(base==='vss'||base==='vp9'||daempfer)&&
      (clips.has(modell+'Quiet0')?modell+'Quiet':dampedKey(base==='double'&&alt?'both':base))
    // Ein kurzer Einsatz je tatsächlichem Impuls. Erst der letzte Ton
    // der G11-Folge trägt den vollen Ausklang, auch bei einem Restschuss.
    const key=base==='g11'&&!daempfer&&folge>1?'g11Burst':courier?variant:quiet||(prism?variant:alt&&alternate[base]||modell)
    const quelle=choose(counters,key)
    const damped=!!quiet||courier,light=!damped&&load==='soft',unterschall=own&&load==='subsonic'
    const heavy=['gotthard','javelin','m2','intervention','nitro','rsh12','ash12','piat','martini','gm94','tkb059','s18','pkm','sw500','m82','rotation','eagle','lmg','mg42','m60','double','m95','mg34','m1919','mag58','rpd'].includes(base),
      long=['snake','axe','fg42','neostead','svd','g28','m14ebr','sg550sn','k31','stgw57','sks','ksg','fern','rifle','pump','lever','wa2000','fal','g3','sg553'].includes(base)
    // Beide Ausbauten teilen sich Direktweg und Zeitstempel mit der Serie.
    // Der kurze Eigenklang wird vor dem Abspielen ins PCM eingemischt.
    mischeEigenklang(clips.get(quelle),base,damped)
    const basis=!own?quelle:kitStufe(teile)?schuss29d(ctx,clips,quelle,teile,damped):
      ausbau29bc(teile)?schuss29bc(ctx,clips,quelle,teile,damped):schuss29a(ctx,clips,quelle,teile,damped)
    const take=own?schuss32(ctx,clips,basis,teile,damped):basis
    const roomSend=raumAnteil(base)*(damped?(courier?.21:heavy?.32:long?.245:.18):(softShots[key]??1)*(light?.38:1))
    const a=spatial(own&&filmOhr?teile?.origin||state?.p:pos,15),level=own?a.volume*((damped?(heavy?.715:long?.606:.54):light?.58:.91)):.76*a.volume
    // Jede Wache hat eine eigene Schussuhr. Gleichzeitiges Feuer darf die
    // folgenden Schüsse der anderen Wache zeitlich nicht verschieben.
    // Beide Läufe teilen die Zeitachse. Die 25 ms zwischen L und R
    // bleiben auch bei zwei abgearbeiteten Abschüssen im selben Bild.
    const lane=bugseite?'bug/'+base:own?'own':'enemy/'+(attacker??'group'),now=onset(lane,time)
    const pan=filmOhr?a.pan:bugseite?bugseite*(base==='rocket'?.72:.43):own&&base==='quad'&&tube!=null?(tube%2?.21:-.21):own&&teile?.akimbo?(hand==='L'?-.32:.32):own&&hand==='L'?-.22:own&&hand==='R'?.11:own&&base==='dual'?(counters.get(key)%2?.24:-.24):a.pan
    const sd=own&&daempfer?sdProfile[teile?.barrel]:null
    const akustik=own&&base==='rivet'&&teile?.zubehoer==='mantel'
    const pitch=(akustik?.88:own&&base==='bar'&&teile?.zubehoer==='kappe'?.92:1)*(sd?.pitch??1)*(unterschall?.93:load==='bird'?1.07:1)*(base==='quad'&&tube>=2?.94:light?.942:1)*tonlage(teile)
    const v=sound(take,own?'effects':'foley',level*(unterschall?.79:1)*(bugseite&&base==='lmg'?.58:base==='gatling'?.74:1),own?10:5,now,pitch,pan,bugseite?(base==='rocket'?6800:3250):own?(akustik?3200:damped?(sd?.filter??3670):light?4530:18000):Math.min(a.lp,9100),bugseite&&base==='lmg'?.43:own?1:.72,0,roomSend*(own?1:.69))
    if(!v)return false
    if(own){ownShots++;lastShot={name:take,at:v.start}}
    // Der Audio-Thread kann beim Erzeugen der Knoten schon den folgenden
    // Block erreicht haben. Alle Abstände am wirklichen Einsatz verankern.
    v.trigger=v.start
    if(bugseite)sound(base==='rocket'?'airValve':'latch','foley',base==='rocket'?.34:.14,5,
      v.start+.007,base==='rocket'?.79:1.42+bugseite*.065,pan,4600,.38)
    if(clocks.has(lane))clocks.get(lane).when=v.start
    const [delay,gain,lp]=roomMix
    // Die Raumantwort bekommt jeweils einen eigenen Platz niedriger Priorität.
    const send=level*gain*roomSend
    if(bugseite&&base==='lmg')return true // Gemeinsamer Hall, kein zweites Schusspaar
    const reflection=sound(take,'space',send*earlyGain,0,v.start+delay,.95*pitch,
      clamp(-.48*pan+earlyPan,-.91,.91),Math.min(a.lp,lp),.82)
    if(reflection)reflection.trigger=v.start
    if(own&&live.size<15){
      const back=sound(take,'space',send*.42,0,v.start+delay*1.84,.9*pitch,-.26-earlyPan*.61,lp*.64,.78)
      if(back)back.trigger=v.start
      if(longRooms.has(place)){
        const tail=sound(take,'space',send*.27,0,v.start+delay*3.37,.86*pitch,.32,lp*.41,.61)
        if(tail)tail.trigger=v.start
      }
    }
    if(own&&(base==='m82'||base==='m95')){
      // Hinter der ersten Reflexion folgt eine dunklere zweite Antwort.
      const echo=sound(take,'space',send*.61,1,v.start+.173+delay*1.62,.81,-.32,1680,.76)
      if(echo)echo.trigger=v.start
    }
    if(own&&(load==='hard'||load==='soft')){
      const hard=load==='hard'
      const part=sound(hard?'hardLoad':'softLoad','foley',hard?.3:.24,5,v.start+.002,
        frameRate(base),pan)
      if(part)part.trigger=v.start
    }
    if(own&&quiet&&base==='revolver'){
      // Die fiktive Kapsel dämpft den Lauf. Die Trommel bleibt hörbar.
      sound('frame_revolver','foley',.47,5,v.start+.008,1.17,pan)
    }
    if(own&&load==='dragon')sound('burnOff','foley',.49,5,v.start+.009,1.4,pan)
    if(own&&load==='slug')sound('hardLoad','foley',.27,5,v.start+.002,.73,pan)
    const brake=variant==='sturm'&&base==='carbine',pulley=variant==='sehne'&&base==='bow'
    if(brake||pulley){
      const accent=sound(brake?'muzzleBrake':'pulleyPair',own?'effects':'foley',
        level*(brake?.57:.41),own?7:3,v.start+(brake?.003:.019),brake?1:1.37,own?.12:a.pan,a.lp)
      if(accent)accent.trigger=v.start
    }
    return true
  }
  function variante54(name){
    const prefix='r54'+name,n=counters.get(prefix)||0
    counters.set(prefix,n+1)
    return prefix+n%3
  }
  function variante53(name,bank='r53'){
    const prefix=bank+name,n=counters.get(prefix)||0
    counters.set(prefix,n+1)
    return prefix+n%2
  }
  // Keine weiteren Schichten, wenn die Stimmen schon stark belegt sind.
  // Die Hauptquelle, Warnungen und der Dialog behalten Vorrang.
  function detail55(art,a,when,pegel,rate=1){
    if(!art||a.volume<.19||live.size>=23)return
    const v=sound(choose(counters,'r55'+art),'foley',pegel*a.volume,1,when+.043,rate,a.pan,a.lp)
    if(v)v.trigger=when
  }
  // Nur bei freier Kapazität in Hörweite. Die Nachgeräusche erhalten
  // dieselbe Abschattung und Richtung wie der zugehörige Hauptkontakt.
  function detail56(art,a,when,pegel,rate=1){
    if(!art||a.volume<.22||live.size>=19)return false
    const v=sound(choose(counters,'r56'+art),'foley',pegel*a.volume,1,when+.058,rate,a.pan,Math.min(a.lp,11200))
    if(v)v.trigger=when
    return !!v
  }
  function lageklang(name,pos,d){
    const a=spatial(pos,8)
    if(a.volume<.055)return false
    const when=ctx.currentTime+Math.min(.09,a.d/343)
    if(name==='hilfe51'&&['panic','shock','help'].includes(d.action))
      return reaktion(a,d,when,true,d.action==='shock'?'schreck':'ruf')
    if(name==='hilfe51'&&['duck','slip','taumeln','abfangen'].includes(d.action))
      return !!sound(variante53(d.action),'foley',.34*a.volume,3,when,1,a.pan,a.lp)
    if(name==='hilfe51')detail55(hilfe55(d.action),a,when,.27)
    const bewegung=bewegung56(name,d)
    if(bewegung){
      const pegel=name==='teilFall'?.23*clamp((d.teilSpeed??4)/6,.3,1):.22
      detail56(bewegung,a,when,pegel)
    }
    const kontakt=kontakt52(name,d)
    if(kontakt){
      const material={wood:'r51holz',glass:'r52glas',metal:'r52stahl',wet:'r52feucht'}[d.surface]
      const klein=['hand','foot'].includes(d.segment)
      const laut=clamp((d.speed??3)*.16,.29,1)*a.volume*(klein?.65:1)
      if(material)sound(material,'foley',laut*.16,2,when+.016,1,a.pan,a.lp)
      const ton=(klein?1.18:1)*(.953+.026*((d.target??0)%4))
      return !!sound('r52'+kontakt,'foley',laut*.54,2,when,ton,a.pan,a.lp)
    }
    const key=geraeusch(name,d)
    if(!key)return false
    const weich=['snow','earth','filz','paper','wet'].includes(d.surface)
    const kraft=clamp((d.teilSpeed??d.speed??4)/6,.32,1)*(weich?.61:1)
    const rate=(weich?.85:1)*[.94,1,.975,1.046][serial++%4]
    return !!sound('r51'+key,'foley',a.volume*kraft*(name==='teilFall'?.33:.52),
      name==='hilfe51'?3:2,when,rate,a.pan,a.lp)
  }
  // Bewegung wird aus dem Weg seit dem letzten Hörpunkt abgeleitet.
  // Standbilder, Wiederaufnahme und derselbe Schritt erzeugen kein Schleifen.
  function atem(s,now){
    if(s.mode!=='play'||s.t<naechsterAtem)return
    naechsterAtem=s.t+.135
    let nah=Infinity,aktion,figur
    for(const e of s.enemies||[]){
      if(e.kind!=='guard'||!e.hp||e.ko||e.board||e.escaped||e.drillAbsent||e.schlaf||e.resigned)continue
      const zug=e.rescuedBy!=null,gang=zug||e.impact?.posture==='crawl'
      if(!gang&&!e.burn&&!e.blut51&&e.wundSeit52==null)continue
      const d=(listener.x-e.x)**2+(listener.z-e.z)**2+(listener.y-e.y)**2
      if(d>121)continue
      const figurKey=klangfigur(e)
      let w=gang51.get(figurKey)
      if(!w||s.t-w.t>.5){
        w={x:e.x,z:e.z,t:s.t,schritt:s.t+.18,atmen:s.t+1.4}
        gang51.set(figurKey,w)
      }
      w.t=s.t
      const schritt=gang&&s.t>=w.schritt&&Math.hypot(e.x-w.x,e.z-w.z)>.105
      const atem=e.burn?'husten':e.hp<=12?'zittern':e.impact?.last?.zone==='chest'&&e.wundSeit52!=null?'ausatmen':e.hp<=16?'flach':e.wundSeit52!=null&&s.t-e.wundSeit52>=4?'keuchen':
        e.hp<=32?'atem':e.wundSeit52!=null&&e.impact?.last?.detail==='abdomen'?'stoss':null
      const key=schritt?(zug?'ziehen':'knie'):schmerz&&w.atmen<=s.t?atem:null
      if(!key||d>=nah)continue
      nah=d;aktion=key;figur=e
    }
    if(!figur)return
    const a=spatial(figur,5),w=gang51.get(klangfigur(figur))
    if(aktion!=='ziehen'&&aktion!=='knie'){
      w.atmen=s.t+(aktion==='flach'?1.56:2.1)+.24*(figur.id%5)
      reaktion(a,{target:figur.id},now,false,aktion)
    }else{
      w.schritt=s.t+(aktion==='knie'?.31:.41);w.x=figur.x;w.z=figur.z
      sound('r51'+aktion,'foley',a.volume*.31,2,now,.94+.037*(serial++%4),a.pan,a.lp)
    }
  }
  function reaktion(a,d,when,panik,art=d.ort&&schmerzArt(d.ort)){
    if(!schmerz)return false
    const e=state?.enemies?.[d.target]
    if(!e||e.kind!=='guard'||!e.hp||e.ko||e.board||e.drillAbsent||e.resigned||e.escaped||
       d.lethal||a.volume<.105||speaking()||when<warningUntil||when<rufAb||when<letzterRuf.get(klangfigur(e)))return
    const rate=[.921,1.031,1.116,.978][e.id%4]
    const neuerAtem=['stoss','flach','keuchen'].includes(art)
    const schwer=atem56(e,art),atmen=atem55(e,art)
    const key=schwer?choose(counters,'r56'+schwer):atmen?choose(counters,'r55'+atmen):art==='ausatmen'||art==='zittern'?variante54(art):art?variante53(art,neuerAtem?'r53':'r51'):panik?'abwehrRuf':'atemStoss'
    const v=sound(key,'foley',schmerz*a.volume*(panik?.41:neuerAtem||art==='atem'?.17:.29),
      3,when+.065,rate,a.pan,Math.min(a.lp,6700))
    if(v){
      v.trigger=v.start;v.figur=klangfigur(e)
      rufAb=when+(panik?.64:.33);letzterRuf.set(v.figur,when+1.45)
      return true
    }
  }
  // Ein Kontakt pro Schuss und Ziel. Spätere Körner erhöhen die laufende
  // Stimme. Nur Plattenbruch und ein erst jetzt bestätigter Kopftreffer
  // können noch einen eigenen Akzent auslösen.
  function contact(name,pos,d){
    const a=spatial(pos,9),when=ctx.currentTime+Math.min(.096,a.d/343)
    const rate=[1,.982,1.017,.994][serial++%4]
    function start(key,level,priority=4,delay=0){
      const v=sound(choose(counters,key),'foley',level*a.volume,priority,when+delay,rate,a.pan,a.lp)
      if(v)v.trigger=when
      return v
    }
    if(name==='igniteBody'){
      for(let j=zuendungen.length-1;j>=0;j--){
        const v=zuendungen[j]
        if(!live.has(v)||ctx.currentTime>=v.start+v.duration)zuendungen.splice(j,1)
      }
      if(zuendungen.length===3){
        const fern=zuendungen.reduce((u,v)=>u.level<v.level?u:v)
        if(.53*a.volume<=fern.level)return false
        free(fern,true)
        zuendungen.splice(zuendungen.indexOf(fern),1)
      }
      const v=start(name,.53,3)
      if(v){
        zuendungen.push(v)
        if(d)reaktion(a,d,when,d.stark!==false)
      }
      return !!v
    }
    if(d.broken)start('plateCrack',.47,3,.009)
    const weight=.69+.26*d.weight+.12*clamp((d.pellets-1)/6)
    const level=.74*weight,body=.46*clamp(d.through)
    const akzent=trefferArt(d)
    function betont(){
      const v=sound(akzent,'foley',level*a.volume,4,when,rate*(d.explosive?.91:1),a.pan,a.lp)
      if(v)v.trigger=when
      return v
    }
    if(name==='hitWeight'){
      const parts=volleys.get(d.token)
      if(!parts)return false
      if(!parts.akzent&&d.kopfStufe&&akzent){
        parts.akzent=akzent
        betont()
      }
      for(const [v,scale] of [[parts.hit,1],[parts.body,body]]){
        if(!live.has(v)||when>=v.start+v.duration)continue
        v.level=level*scale*parts.volume
        v.g.gain.setTargetAtTime(v.level,when,.003)
      }
      return true
    }
    const zone=d.zone==='head'?'headHit':d.zone==='leg'?'legHit':
      d.zone==='arm'||d.zone==='shoulder'?'armHit':'flesh'
    const hit=akzent&&!d.material?betont():start(d.material?d.material+'Hit':zone,level)
    const under=hit&&d.material&&body>0?start(zone,level*body,2,.004):null
    if(hit&&d.ort&&a.volume>.14){
      const material=d.id&&kontakt53(d)
      if(material){
        const art=profil53(d.id,d.ladung,d.explosive)
        if(art.pegel)sound(variante53(material),'foley',a.volume*art.pegel*(.118+.126*d.weight),
          2,when+.012,rate*art.ton,a.pan,a.lp)
      }else{
        const key=d.ort==='vest'||d.ort==='shoulder'||d.ort==='back'?'riemen':'stoff'
        if(d.ort!=='helmet'&&d.ort!=='face'&&d.ort!=='head'&&d.material!=='shield'&&d.material!=='visor')
          sound('r51'+key,'foley',a.volume*(key==='riemen'?.205:.147),2,when+.012,rate,a.pan,a.lp)
      }
    }
    if(hit&&name!=='hitWeight'&&a.volume>.2&&live.size<23&&d.id&&d.ort){
      const k=d.material==='visor'?'visier':d.helm?'schale':d.material==='plate'?'gurt':
       d.material||d.ladung==='soft'?null:d.explosive||d.weight>.67?'naht':d.weight>.35?'faser':null
      if(k)sound(variante54(k),'foley',a.volume*(d.broken?.26:.135),2,when+.026,rate,a.pan,a.lp)
    }
    if(hit&&d.ort&&d.id){
      const art=profil53(d.id,d.ladung,d.explosive)
      if(art.pegel){
        detail55(kontakt55(d),a,when,art.pegel*(.096+.099*d.weight),rate*art.ton)
        detail56(kontakt56(d),a,when,art.pegel*(.072+.114*d.weight),rate*art.ton)
      }
    }
    if(hit&&d.schmerz)reaktion(a,d,when,false)
    if(d.token)volleys.set(d.token,{hit,body:under,volume:a.volume,akzent})
    return !!hit
  }
  const funkBis84=new WeakMap(),meldungen87=new WeakMap()
  const funkpause87={hofZug87:45,hofHilfe87:24,hofVerwundet87:12,hofBefehl87:5,hofLieferung87:18,hofLkw87:18,
    hofNachladen88:16,hofMangel88:12,hofRang88:8,hofTragen88:8,hofAbwurf88:15,hofBesatzung88:6,hofUmleitung88:9}
  function play(name,pos=null,detail=null){
    if(!queue(()=>play(name,pos,detail)))return false
    const bank=state?.hof&&(Object.hasOwn(hofruf88,'funk88/'+name)?hofruf88:Object.hasOwn(hofruf87,'funk87/'+name)?hofruf87:Object.hasOwn(hofruf86,'funk86/'+name)?hofruf86:
      Object.hasOwn(hofruf85,'funk85/'+name)?hofruf85:Object.hasOwn(hofruf84,'funk84/'+name)?hofruf84:null)
    if(bank){
      const key=(bank===hofruf88?'funk88/':bank===hofruf87?'funk87/':bank===hofruf86?'funk86/':bank===hofruf85?'funk85/':'funk84/')+name,t=ctx.currentTime
      // Automatische Dienste und der Panzerzug erzeugen mehrere Ereignisse
      // hintereinander. Nur den Funkspruch begrenzen, die Geräusche bleiben.
      const abstand=funkpause87[name]||0
      const sperren=meldungen87.get(state.hof)
      if(t>=(funkBis84.get(state.hof)||0)&&(!abstand||t>=(sperren?.[name]||0))){
        if(abstand){
          const bis=sperren||{}
          bis[name]=t+abstand;meldungen87.set(state.hof,bis)
        }
        funkBis84.set(state.hof,t+bank[key][1]/16000+.55)
        sound(key,'dialog',.74,8,t+.12,1,0,3900)
      }
      if(!Object.hasOwn(werkhofKlang,name))return true
    }
    if(Object.hasOwn(werkhofKlang,name)){
      const a=pos?spatial(pos,32):{volume:1,pan:0,lp:14000}
      const now=ctx.currentTime
      for(const [id,ab,rate,vol,dauer=1] of werkhofKlang[name]){
        sound(id,pos?'effects':'ui',a.volume*vol,pos?5:8,now+ab,rate,a.pan,a.lp,dauer)
      }
      return true
    }
    if(name==='explode'&&detail?.kaliber&&state?.hof?.luft){
      // Gefilterter Ton am Leitstand, auch wenn das Ohr am HQ weit vom
      // Einschlag entfernt ist. Die Minigun teilt sich einen kurzen Hall.
      const id=detail.kaliber,klein=id==='minigun',gross=id==='schwer',rakete=id==='predator'
      const t=ctx.currentTime
      if(klein&&t<salveBis)return false
      if(klein)salveBis=t+.08
      const pan=spatial(pos,70).pan*.33
      const rate=klein?2.35:gross?.69:rakete?.83:1.28
      const v=sound('explode','effects',klein?.14:gross?.76:rakete?.64:.43,klein?3:8,t,rate,pan,klein?2500:5600)
      if(gross||rakete)sound('afterShock','effects',gross?.6:.44,7,t+.12,gross?.73:.96,-pan,1800)
      if(!klein)sound('metal1','foley',.18,4,t+.19,rate*.79,pan,3100)
      return !!v
    }
    if(name==='hofPlus'||name==='hofMinus'||name==='hofBonus'){
      const minus=name==='hofMinus',bonus=name==='hofBonus',t=ctx.currentTime
      sound(minus?'latch':'click','ui',bonus?.42:.24,7,t,minus?.8:1.25)
      if(bonus||minus)sound(bonus?'latch':'paper','ui',.32,7,t+.065,bonus?1.45:.91)
      if(bonus)sound('click','ui',.3,7,t+.148,1.62)
      return true
    }
    if(name==='stoff54'){
      const a=spatial(pos,7)
      if(a.volume>.09&&live.size<22)return !!sound(variante54(detail?.rauch?'glimmen':'flackern'),'foley',.21*a.volume,2,0,1,a.pan,a.lp)
      return false
    }
    if(['hilfe51','teilFall','nachstoss','anprall51','stuetze52'].includes(name))return lageklang(name,pos,detail||{})
    if(name==='magazinFall'){
      const a=spatial(pos,9),mat=detail.surface,rest=detail.remaining
      const weich=['snow','earth','filz','wet','paper'].includes(mat)
      const klang=choose(counters,'fall_'+fallklang(detail))
      const hit=sound(klang,'foley',(weich?.27:.48)*a.volume,3,0,rest?.9:1,a.pan,
        Math.min(a.lp,weich?1830:mat==='wood'?3560:8900),weich?.47:1)
      if(!hit)return false
      const boden=mat==='wet'?'wetStep':mat
      if(clips.has(boden+'0'))sound(choose(counters,boden),'foley',.115*a.volume,1,hit.start,1.26,a.pan,Math.min(a.lp,3700),.31)
      if(rest)sound('fall_rest','foley',Math.min(.24,.09+.014*rest)*a.volume,1,hit.start,1,a.pan,Math.min(a.lp,weich?2120:6900))
      return true
    }
    if(name==='glass'&&detail?.scheibe){
      const a=spatial(pos,19)
      const bruch=sound(choose(counters,'glass'),'foley',.64*a.volume,6,0,1.08,a.pan,a.lp)
      if(bruch)sound('nachklirren','foley',.39*a.volume,3,bruch.start+.035,1,a.pan,a.lp)
      return !!bruch
    }
    if(['raketenstart','flares','flugtreffer'].includes(name)){
      warningUntil=ctx.currentTime+.65
      return !!sound(name,'ui',name==='raketenstart'?.72:.59,12)
    }
    if(name.startsWith('bord_'))return !!sound(name,'ui',name==='bord_abpraller'?.21:name==='bord_zerstoert'?.57:.39,7)
    if(name==='korn'){
      const rate=detail?.mat==='metal'?1.37:detail?.mat==='wood'?.88:1.04
      return !!locationSound('korn',pos,.37,14,rate+.07*(detail?.folge||0),4,.017*(detail?.folge||0))
    }
    if(name==='brandfront')return !!locationSound('burnOff',pos,.82,19,.73,7)
    if(name==='quadLock')return !!sound('quadLock','ui',.46,7)
    if(name==='explode'&&detail?.klasse<=2){
      const klein=detail.klasse===1
      return !!locationSound('explode',pos,klein?.27:.54,klein?10:24,klein?2.3:1.47,klein?3:6)
    }
    if(name==='focusStart'){
      sound('latch','ui',.48,8,ctx.currentTime,.77)
      return !!sound('lock','ui',.31,7,ctx.currentTime+.041,.62)
    }
    name=aliases[name]||name
    if(!pos&&controls.has(name)){
      const key=name==='paper'?choose(counters,name):name
      return !!sound(key,'ui',name==='paper'?.43:name==='camera'?.35:.49,6)
    }
    if(name==='task'&&state?.op){
      lastBed=0
      return operate(state,detail,pos,locationSound)
    }
    if(reading(state))return false
    if(name==='punch'&&detail?.fallSpeed>0){
      const a=spatial(pos,9),mat=detail.surface,weich=['paper','filz','earth','snow'].includes(mat)
      const when=ctx.currentTime+Math.min(.096,a.d/343),last=clamp(detail.fallSpeed/9,.48,1.15)
      const figur=state?.enemies?.[detail.target]
      const gewicht=figur?gewicht52(state,figur):1
      const level=a.volume*(.34+.3*last)*Math.sqrt(gewicht)
      const v=sound('koerperFall','foley',level,4,when,(1.07-last*.16)/gewicht,a.pan,Math.min(a.lp,weich?1180:3900))
      if(v&&figur)sound(variante53(fall53(mat)),'foley',level*.47,2,when+.019,1/gewicht,a.pan,a.lp)
      if(v&&figur&&gewicht>1&&last>.6&&live.size<24)sound(variante54('last'),'foley',level*.35,2,when+.032,1/gewicht,a.pan,a.lp)
      if(v&&figur){
        detail55(fall55(mat),a,when,.21*last,1/gewicht)
        if(detail.fallSpeed>=4)detail56(fall56(mat),a,when,.24*last,1/gewicht)
      }
      const art=mat==='filz'?'paper':clips.has(mat+'Step0')?mat:'concrete'
      if(v)sound(choose(counters,art+'Step'),'foley',level*(weich?.38:.61),3,
        when+.017,.74,a.pan,Math.min(a.lp,weich?2150:7700),.83)
      return !!v
    }
    if(name==='gearHit'||name==='hitWeight'||name==='igniteBody'||name==='flesh'&&detail?.zone)
      return contact(name,pos,detail)
    // Der Schnitt steht neben der Last. Die beiden Impulse beginnen auf
    // dem Simulationsereignis ohne zusätzlichen Schallweg zur Kanzel.
    if(name==='kranKlinke'){
      const now=ctx.currentTime
      sound('coupler','effects',.73,9,now,1.08,-.12)
      sound('chainRun','effects',.31,7,now+.048,1.18,.21,11900,.63)
      return !!sound('chainLoad','effects',.7,9,now,.88,.18)
    }
    if(name==='kranSchlag'){
      const now=ctx.currentTime
      sound('crash','effects',.71,9,now,.76,.09)
      sound('metal0','effects',.55,8,now+.017,.67,-.34)
      sound('wood1','effects',.47,8,now+.042,1.16,.39)
      sound('chainLoad','effects',.28,7,now+.114,.68,-.16)
      return !!sound('stamp','effects',.9,9,now,.64)
    }
    if(name==='whiz')return passBy(detail)
    if(name==='railPoints'||name==='chainLoad')
      return !!locationSound(name,pos,name==='railPoints'?.49:.72,23,name==='railPoints'?.79:.72,7)
    if(name==='shipHorn'||name==='airValve'||name==='chainRun'){
      const horn=name==='shipHorn'
      return !!locationSound(name,pos,horn?.74:.62,horn?78:32,horn?.88:1,8)
    }
    if(name==='explode'&&listener){
      const a=spatial(pos,8),force=clamp((8-a.d)/7)*a.volume
      if(force>.12){
        const start=ctx.currentTime+.057,q=bus.ear.frequency
        q.cancelScheduledValues(ctx.currentTime);q.setTargetAtTime(1100+3400*(1-force),start,.021)
        q.setTargetAtTime(21000,start+.18+.55*force,.24)
        sound('afterShock','effects',.42*force,8,start,1,-.25*a.pan)
      }
    }
    if(name==='tedCall')return !!locationSound('mew',pos,.81,13,1.03,7)
    if(name==='pipeBurst'){lastBed=0;name=detail==='steam'?'steamBurst':'waterBurst'}
    if(Object.hasOwn(eventLevels,name)){
      const a=spatial(pos,15),priority=name==='secretOpen'?8:name==='doorKick'||name==='rearmGun'?6:4
      const level=eventLevels[name]*(name==='secretOpen'?Math.max(.57,a.volume):a.volume)
      const v=sound(name,'foley',level,priority,ctx.currentTime+Math.min(.099,a.d/343),
        [.973,1.022,1,.939][serial++%4],a.pan,a.lp)
      if(v)hall.send(v,place,(earlyGain-1)/.19,name==='doorKick'?1:.58)
      return !!v
    }
    if(name==='purr'&&beds.has('purr'))return true
    if(state&&['mrr','purr','mew'].includes(name))pos=catHead(state)
    if(pos===listener)pos=null
    if(name==='steam'||name==='cart'||name==='breakerOn'||name==='breakerOff'){
      lastBed=0
      if(name==='steam'){
        if(Number.isFinite(pos?.until))running.set('pulse/steam',pos.until)
        return !!locationSound(name,pos,.74,14,1,6,0,0)
      }
      const a=spatial(pos,12)
      return !!sound(name,'effects',a.volume*.76,7,0,1,a.pan,a.lp,name==='cart'?.33:1)
    }
    if(warnings.has(name))warningUntil=ctx.currentTime+.48
    if(impacts.has(name)){
      const a=spatial(pos,12),key=choose(counters,name),drop=name==='gunDrop'
      const [delay,gain,lp]=roomMix,at=ctx.currentTime+(drop?.39:0)+Math.min(.096,a.d/343)
      const level=(drop?.61:name==='barHit'?.85:.68)*a.volume
      const v=sound(key,'foley',level,drop?4:6,at,1,a.pan,a.lp)
      if(v&&live.size<21)sound(key,'space',level*gain*earlyGain,0,v.start+delay,
        .93,-a.pan*.47+earlyPan,Math.min(a.lp,lp),.78)
      return !!v
    }
    if(pickups.has(name)){
      const a=spatial(pos,8),hand=name==='lootGun'||name==='lootSwap'
      if(hand)ladeKlang100(ctx,clips,detail)
      const v=sound(name,'effects',name==='lootFull'?.46:.69,7,0,frameRate(detail),a.pan*.51,a.lp)
      if(v&&hand&&clips.has('frame_'+klang(detail))){
        const part=sound('frame_'+klang(detail),'foley',.45,5,v.start+(name==='lootSwap'?.196:.114),1,.24)
        if(part)part.trigger=part.start
      }
      return !!v
    }
    if(name==='enemyReload'||name==='scopeWarn'||name==='heavyWarn'){
      const warn=name!=='enemyReload'
      if(!warn)ladeKlang100(ctx,clips,detail)
      const a=spatial(pos,warn?21:12),level=warn?.84:.61
      const v=sound(name,warn?'effects':'foley',level*(warn?Math.max(.32,a.volume):a.volume),
        warn?11:5,0,frameRate(detail),a.pan,warn?Math.max(4120,a.lp):a.lp)
      if(v&&!warn&&clips.has('frame_'+klang(detail)))sound('frame_'+klang(detail),'foley',.48*a.volume,4,
        v.start+.263,.96,a.pan,a.lp)
      return !!v
    }
    if(name==='rollTear'&&(detail?.level??detail)===2)name='rollBurst'
    if(damageSounds.has(name)){
      lastBed=0
      const a=spatial(pos,13),hard=name==='paneBreak'||name==='lampBreak'
      const key=choose(counters,name)
      const main=sound(key,'foley',a.volume*(hard?.69:.78),5,0,1,a.pan,a.lp)
      if(main&&live.size<20){
        const [delay,gain,lp]=roomMix
        sound(key,'space',gain*.55*a.volume,0,main.start+delay,.92,-a.pan*.63,Math.min(lp,a.lp),.72)
      }
      return !!main
    }
    if(name==='stampTable'||name.startsWith('gate')){
      const a=spatial(pos,name==='stampTable'?16:31)
      const level=name==='gateWarn'?.78:name==='gateStop'||name==='stampTable'?.85:.63
      const drive=name==='gateClose'||name==='gateOpen'
      if(drive||name==='gateStop'){
        // Die Lichtschranke stoppt auch eine bereits laufende Aufnahme. Beim
        // Rücklauf darf das vorherige Getriebe nicht weiter darunter rattern.
        if(gateMotor&&live.has(gateMotor)){
          target(gateMotor.g.gain,0,.005)
          gateMotor.src.stop(ctx.currentTime+.03)
        }
        gateMotor=null;lastBed=0
      }
      const v=sound(name,'effects',level*a.volume,11,0,1,a.pan,a.lp)
      if(drive)gateMotor=v
      return !!v
    }
    if(name==='stampMiss'){
      // Auf Stein hört man die schlagende Platte und die zurückfedernde Führung.
      const a=spatial(pos,15),now=ctx.currentTime
      const impact=sound('stamp','effects',.77*a.volume,8,now,.83,a.pan,a.lp)
      sound(choose(counters,'concrete'),'foley',.46*a.volume,4,now+.012,.73,a.pan,a.lp,.69)
      sound('spring','foley',.32*a.volume,3,now+.146,1.16,a.pan,a.lp)
      return !!impact
    }
    if(name==='paw'){
      const cat=state?tedPosition(state):position(pos)
      if(cat?.jump>0&&cat.jump<1)return false
      const a=spatial(cat,8),now=ctx.currentTime,step=cat?.duct?'metalStep':cat?.y>4?'grateStep':'wetStep'
      const foot=sound(choose(counters,step),'foley',.27*a.volume,3,now,1.83,a.pan,a.lp,.49)
      sound(choose(counters,step),'foley',.19*a.volume,2,now+.071,1.65,a.pan,a.lp,.43)
      return !!foot
    }
    const step=name==='step',warning=warnings.has(name)
    let weich=false
    let level=warning?.77:name==='camera'?.35:name==='paper'?.43:name==='shell'?.38:.59
    if(step){
      const feet=position(pos)||listener||{x:0,y:0,z:80}
      const kind=state&&floorGain(state,feet)>1?'marble':typeof detail==='string'?detail:detail?.surface||ground(feet,state)
      weich=kind==='filz'
      name=(weich?'paper':clips.has(kind+'Step0')?kind:'concrete')+'Step'
      level=detail?.quiet?.127:detail?.own?.34:pos?.42:.34;stepCount++
      if(detail?.own)sohle++
    }
    const key=step&&detail?.own?choose(eigen,name):step||surfaces.has(name)?choose(counters,name):name
    const source=position(pos)
    // Tritte liegen an der Sohle. Der kleine Versatz vermeidet, dass die
    // eigene Bodenplatte den direkt aufliegenden Kontakt verschluckt.
    const foot=step&&source?{x:source.x,y:(source.y||0)+.09,z:source.z}:source
    const a=spatial(foot,warning?14:step?5.5:9)
    const rate=1+[(.016),-.017,.025,-.028,.004][serial++%5]
    const pan=detail?.own?(sohle%2?.115:-.115):pos?a.pan:step?(stepCount%2?.14:-.14):0
    if(step){
      const rise=source&&listener?clamp((source.y-listener.y)/4.7,-1,1):0
      const low=Math.min(a.lp,weich?1650:name==='snowStep'?3300:name==='earthStep'?5100:14800+Math.min(0,rise)*8300)
      const marble=name==='marbleStep',vol=level*a.volume*(marble?1.28:weich?.64:1)
      const farbe=name==='woodStep'?.88:name==='tileStep'?1.11:name==='metalStep'?.94:1
      const footstep=sound(key,'foley',vol,detail?.own?4:2,0,rate*farbe*(1+.072*rise),pan,low)
      if(footstep&&state?.op==='zug'&&source&&live.size<21){
        const ladung=wagenKlang(source.z)
        if(ladung)sound(ladung,'foley',vol*.39,1,footstep.start+.046,rate*.88,pan,Math.min(low,source.y>3?2200:4900))
      }
      if(footstep&&detail?.own&&!detail.quiet&&live.size<21){
        if(detail.sprint)sound('gear'+sohle%3,'foley',.157,2,footstep.start+.049,rate,-pan,7400,.71)
        if(detail.surface==='tile')sound('tile'+stepCount%4,'foley',.09,1,footstep.start+.008,1.29,pan,3800,.27)
      }
      if(footstep&&marble&&live.size<18){
        const delay=roomMix[0]
        sound(key,'space',vol*.32,0,footstep.start+delay,rate*.94,-pan*.85,Math.min(low,5850))
        sound(key,'space',vol*.17,0,footstep.start+delay*2.63,rate*.87,pan*.67,Math.min(low,3870))
      }
      return !!footstep
    }
    if(name==='shell'){
      const mat=typeof detail==='string'?detail:detail?.surface
      const soft=mat==='wet'||mat==='paper'||mat==='wood'
      if(mat){
        const floor=mat==='wet'?'wetStep':mat
        // Auf Stahl gehört nur ein kurzer, gedämpfter Anteil der Unterlage
        // zur Hülse. Der lange blanke Stahlanschlag bleibt dem Projektil.
        const steel=mat==='metal'
        if(werk[floor+'0'])sound(choose(counters,floor),'foley',(steel?.074:.11)*a.volume,1,0,
          1.39,pan,steel?Math.min(a.lp,1660):a.lp,steel?.14:.39)
      }
      return !!sound(key,'foley',level*a.volume*(soft?.66:.85),2,0,rate,pan,
        Math.min(a.lp,soft?2450:3550),soft?.4:.63)
    }
    const impact=pos&&surfaces.has(name)
    const when=impact?ctx.currentTime+Math.min(.096,a.d/343):name==='last'?clocks.get('own')?.when??0:0
    const v=sound(key,warning?'effects':'foley',level*(warning?Math.max(.24,a.volume):a.volume),
      warning?11:4,when,rate,pan,warning?Math.max(a.lp,2640):a.lp,
      impact?1-.41*clamp((a.d-4)/24):1)
    if(v&&name==='last')v.trigger=when
    return !!v
  }
  // Ein physisch freier Schuss über dem Ohr erhält einen kurzen Knall.
  // Das Ausschwingen überquert die Hörposition auf derselben Körperseite.
  function passBy(detail){
    if(!state||state.mode!=='play'||!(detail?.miss>=0&&detail.miss<2.2)||!detail.side||
        state.t-pulse.lastPass<.081)return false
    const proximity=1-detail.miss/2.2,dir=Math.sign(detail.side),now=ctx.currentTime
    const rapid=detail.id==='rifle'||detail.id==='carbine'
    const speed=rapid?1.14:detail.id==='pump'||detail.id==='double'?.83:1
    const v=sound(choose(counters,'whiz'),'effects',.185+.59*proximity,10,now,speed,
      dir*.31,6160+proximity*8950)
    if(!v)return false
    const pan=v.nodes.find(n=>n.pan)?.pan
    if(pan){
      pan.setValueAtTime(dir*.31,v.start)
      pan.linearRampToValueAtTime(dir*(.69+.29*proximity),v.start+.045/speed)
      pan.linearRampToValueAtTime(dir*.28,v.start+.21/speed)
    }
    pulse.pass=pulse.lastPass=state.t;passes++
    warningUntil=Math.max(warningUntil,now+.26)
    return true
  }
  function mechanic(event,probe){
    if(!event||event.action==='ready'||reading(state)||!queue(()=>mechanic(event,probe)))return false
    const {action,hand,variant,empty}=event,id=klang(event.id)
    const pan=hand==='L'?-.31:.31
    if(id==='saw'&&action==='idle'){
      ladeKlang100(ctx,clips,id)
      return sound('sawIdle','effects',.33,2,onset('griff/saw',event.time),1,.1)
    }
    // Die fünf Buchungen des Schnellladers teilen sich einen Anschlag.
    if(event.schnell&&!event.erster)return true
    // Die Werkstatt übergibt das unveränderte Muster, im Spiel kann der
    // Griff zur vorherigen Waffe gehören, etwa während des Wegsteckens.
    const w=state?.w,aktiv=w?.slots?.[w.slot]
    const gun=probe??(aktiv?.support===event.id?aktiv:
      w?.outgoing?.gun&&w.outgoing.gun.id===event.id&&action==='senken'?w.outgoing.gun:w?.slots?.find(g=>g?.id===event.id))
    const klappt=action==='lock'&&w?.install&&w.install.id===event.id&&w.install.before?.geklappt!==w.install.after?.geklappt
    const basis=event.phase32?null:griff29d(ctx,clips,event,gun,w?.install)||griff29a(ctx,clips,event,gun)||
      griff29bc(ctx,clips,klappt?{...event,action:'schaft'}:event,gun)
    const serie=basis||griff100(ctx,clips,event)||!ersatz&&griff42(event)
    const umbau=griff32(ctx,clips,event,gun,serie,w?.install)||basis
    const kontakt=umbau||serie
    // Der Clip der Garand folgt auch bei mehreren Impulsen im selben
    // Bild erst nach dem Knall der letzten Patrone.
    const folge=umbau?.folge||umbau&&!event.inspection&&empty===undefined&&
      (action==='slide'||event.id==='p08'&&(action==='boltBack'||action==='boltForward'))
    const zeit=action==='ping'||folge?onset('own',event.time):onset('griff/'+id,event.time)
    // Keine Zusatzstimme im dichten Dauerfeuer. Alle Oberflächen teilen
    // sich die beiden bereits vorhandenen Raumantworten mit den Schüssen.
    if(live.size<24&&umbau?.oberflaeche!==false){
      const art=nahgriff(ctx,clips,event,gun,counters.get('handgriff')||0)
      if(art){
        counters.set('handgriff',(counters.get('handgriff')||0)+1)
        const nah=sound(art.name,'foley',art.gain,3,zeit,art.rate,pan)
        if(nah){
          nah.trigger=nah.start
          hall.send(nah,place,(earlyGain-1)/.19,art.raum)
        }
      }
    }
    if(kontakt){
      const {clip,pegel}=kontakt
      const seite=kontakt.pan??(event.rohr!==undefined?(event.rohr?.29:-.29):umbau&&gun.akimbo?pan:hand==='L'?-.24:.12)
      const rate=(kontakt.rate??1)*(event.inspection?.96:action==='senken'?.83:action==='anlegen'?1.13:1)
      const anschlag=sound(clip,'foley',pegel,action==='ping'?8:5,zeit,rate,seite)
      if(anschlag){
        anschlag.trigger=anschlag.start
        if(action==='ping'||event.inspection)hall.send(anschlag,place,(earlyGain-1)/.19,action==='ping'?.88:.36)
      }
      if(anschlag&&action==='out'&&empty!==undefined&&kontakt.abwurf!==false)
        sound(empty?'emptyMag':'magPouch','foley',empty?.36:.22,4,anschlag.start+(empty?.38:.048),1,pan)
      return !!anschlag
    }
    const art={senken:'riemen',switch:'fassen',anlegen:'anlage'}[action]
    if(art){
      const gruppe=wechselgruppe(id),pegel=action==='senken'?.25:action==='switch'?.43:.26
      return !!sound(art+gruppe,'foley',pegel,5,0,1,action==='senken'?-.12:.14)
    }
    if(Object.hasOwn(unterlaufTon,action)){
      const [clip,rate,gain]=unterlaufTon[action]
      const schlag=sound(clip,'foley',gain,6,0,rate*frameRate(id),-.19)
      if(action==='underPump')sound('pumpForward','foley',.48,5,ctx.currentTime+.21,1.24,-.19)
      if(clips.has('frame_'+id))sound('frame_'+id,'foley',.31,4,ctx.currentTime+.009,rate,-.11)
      return !!schlag
    }
    const key=action==='index'?'drumIndex':action==='eject'?'shell':action==='shell'?'shellIn':action==='belt'?'feedBelt':action
    // Beim Feuern läuft genau ein Kettenglied bzw. ein kurzer Luftstoss.
    // Der ganze Aufnahmeweg gehört allein zum Laden und Inspizieren.
    if(!event.inspection&&empty===undefined&&(action==='belt'||action==='valve')){
      const belt=action==='belt'
      return !!sound(key,'foley',belt?.29:.32,4,0,belt?1.08:1.18,belt?-.16:.15,14600,belt?.115:.32)
    }
    if(action==='swing')return !!sound(key,'effects',event.alt?.82:.67,7,0,event.alt?.74:1.18,.19)
    // Ältere Serien verwenden dieselben Einzelgeräusche weiterhin,
    // folgen aber auch in der Paarhaltung ihrer eigenen Hand.
    const teil=aliases[key]??key
    const ok=id&&clips.has(teil)?!!sound(teil,'foley',event.inspection?.46:.56,5,zeit,frameRate(id),pan):play(key)
    // Der erste Anschlag ist die Hand. Danach schwingen Gehäuse, Rasten
    // und Feder der gerade bewegten Waffe aus, auch beim Prüfen im Rad.
    if(ok&&frameRates[action]&&clips.has('frame_'+id)){
      const level=action==='lock'?.23:.32
      sound('frame_'+id,'foley',level,4,zeit+.009,frameRates[action],pan*.72)
    }
    if(action==='out'&&typeof empty==='boolean'){
      const layer=sound(empty?'emptyMag':'magPouch','foley',empty?.41:.29,4,
        zeit+(empty?.38:.046),hand==='L'?1.045:.98,pan)
      if(layer)layer.trigger=layer.start
    }
    if(action==='string'&&variant==='sehne')sound('pulleyPair','foley',.43,5,ctx.currentTime+.009,.85,-pan)
    return ok
  }
  function motif(name){
    if(!queue(()=>motif(name)))return
    phrase(name,(tone,vol,n,pan,delay)=>sound(tone,'score',vol,4,ctx.currentTime+delay,2**(n/12),pan))
  }
  function speaking(){
    return live.has(speech)&&ctx.currentTime<speech.start+speech.duration
  }
  function endSpeech(){
    if(!ctx)return
    if(speech&&live.has(speech))free(speech,true)
    speech=sprecher52=null
    for(const g of [bus.score,bus.space,bus.foley]){
      g.gain.cancelScheduledValues(ctx.currentTime);target(g.gain,1,.09)
    }
  }
  function voice(role,pos,text='',figur=null){
    if(figur&&role==='Wache'){
      const rolle=state&&rank(figur,state)?.leader?'Wachleiter':figur.id%3===1?'Streife':'Wache'
      const suffix=((figur.slot??figur.id)%5>=2?'b/':'/')+rolle+'/'+text
      const ruf=rufe56['ruf56'+suffix]?'ruf56'+suffix:rufe55['ruf55'+suffix]?'ruf55'+suffix:rufe54['ruf54'+suffix]?'ruf54'+suffix:ruf53(rolle,figur,text,clips)
      const eintrag=rufe56[ruf]||rufe55[ruf]||rufe54[ruf]||rufe52[ruf]||rufe53[ruf]||rufe52['ruf52/'+rolle+'/'+text]
      if(eintrag){
        // Der Untertitel bleibt auch ohne Tonbank, hinter Wänden und bei
        // deaktivierten Hilferufen erhalten. Keine zweite Funkansage.
        const laenge=eintrag[1]/16000+.15
        if(!hilferufe||!mix.dialog||!figur.hp||figur.ko||!ctx||!clips.has(ruf))return laenge
        const a=spatial(pos,11),jetzt=ctx.currentTime
        if(a.volume<.07||speaking()||jetzt<warningUntil)return laenge
        const verletzt=figur.hp<=32||figur.burn
        const rate=(verletzt?.923:1)*(.977+.015*(figur.id%4))
        // Den allgemeinen Laut dieser Figur ablösen, sobald der konkrete
        // Satz angenommen ist. Andere Stimmen und Kontakte bleiben hörbar.
        for(const v of live)if(v.figur===klangfigur(figur))free(v,true)
        const ab=jetzt+.074+Math.min(.085,a.d/343)
        speech=sound(ruf,'dialog',hilferufe*a.volume*.77,6,ab,rate,a.pan,Math.min(a.lp,verletzt?4100:5800))
        if(speech){
          sprecher52=figur;speech.trigger=ab;voiceCount++
          speech.treffer56=figur.impact?.last?.at??-1
          speech.generation56=figur.generation
          rufAb=ab+speech.duration+.15
          return speech.duration+ab-jetzt
        }
        return laenge
      }
    }
    sprecher52=null
    const key=role+'/'+text
    const clip=role==='Flugplatz'?aufnahme[key]:stimmen[key]
    const duration=clip?clip[1]/16000+.115:.24
    if(!queue(()=>voice(role,pos,text)))return duration
    const now=ctx.currentTime
    if(speech&&live.has(speech))free(speech,true)
    if(!pos&&state){
      if(role==='Diana'&&state.armory===5&&!state.op&&state.stage===1&&!state.practice)pos=truck(state)
      else if(role==='Korrektor'&&!state.op)pos=state.enemies?.at(-1)
      else if(role==='Ted')pos=catHead(state)
      else if(role==='Lara'&&state.mode==='table'&&!state.reading)pos=[85,6.6,27.52]
    }
    const a=spatial(pos,15),pan=a.pan*.53
    const radio=state?.op&&(role==='Diana'||role==='Lara'||role==='Korrektor'||role==='Flugplatz')
    const prefix=radio?'squelch':roles.includes(role)?role:'Wache'
    sound(prefix,'dialog',radio?.37:.49,8,now,1,pan)
    if(clip){
      speech=sound(key,'dialog',.81*(.74+.26*a.volume),9,now+.095,1,pan,radio?4780:Math.max(5800,a.lp))
      if(speech)voiceCount++
    }
    const spokenUntil=now+duration
    if(mix.dialog>0){
      for(const [g,vol] of [[bus.score,.37],[bus.space,.55],[bus.foley,.74]]){
        g.gain.cancelScheduledValues(now)
        target(g.gain,vol,.022)
        g.gain.setTargetAtTime(1,spokenUntil,.18)
      }
    }
    return duration
  }


  function catHead(s){
    const cat=tedPosition(s)
    return {x:cat.x+.2*Math.sin(cat.yaw),y:cat.y+.31,z:cat.z+.2*Math.cos(cat.yaw)}
  }
  function stopLoop(b){
    b.src.stop();b.src.disconnect();b.filter.disconnect();b.pan?.disconnect();b.g.disconnect()
  }
  function loop(key,level,pan=0,slew=.27,low=17600,rate=1,id=key,channel='space'){
    let b=beds.get(id)
    if(!b){
      if(level<.001||!clips.has(key))return
      const src=ctx.createBufferSource(),g=gain(bus[channel],0)
      src.buffer=clips.get(key);src.loop=true
      if(key==='purr'){src.loopStart=.108;src.loopEnd=Math.max(.18,src.buffer.duration-.115)}
      const stereo=ctx.createStereoPanner?.(),filter=ctx.createBiquadFilter()
      filter.type='lowpass';filter.frequency.value=low;filter.Q.value=-3
      src.connect(filter)
      if(stereo){stereo.pan.value=pan;filter.connect(stereo).connect(g)}
      else filter.connect(g)
      src.playbackRate.value=rate
      src.start()
      b={src,g,filter,pan:stereo};beds.set(id,b)
    }
    if(level<.001&&b.g.gain.value<.0002){
      stopLoop(b);beds.delete(id);return
    }
    target(b.g.gain,level,slew)
    target(b.filter.frequency,low,.105)
    target(b.src.playbackRate,rate,.15)
    if(b.pan)target(b.pan.pan,pan,.1)
  }
  function locationSound(key,pos,level,range,rate=1,priority=3,delay=0,offset=null){
    const a=spatial(pos,range)
    const v=sound(key,Object.hasOwn(aufnahme,key)?'dialog':priority>=7?'effects':'foley',a.volume*level,priority,ctx.currentTime+delay,rate,a.pan,a.lp,1,offset??0)
    if(v&&offset!=null)v.pulse=true
    return v
  }
  function locationBed(key,pos,level,range,rate=1,slew=.19,id=key){
    const a=spatial(pos,range)
    loop(key,a.volume*level,a.pan,slew,a.lp,rate,id)
  }
  function machinery(s,now){
    for(const key of ['roll','conveyor','bundle']){
      const progress=machineProgress(s,key)
      if(progress<=0||progress>=1)continue
      const n=Math.floor(progress*(key==='bundle'?4:9))
      if(n===running.get(key))continue
      running.set(key,n)
      const pos=key==='bundle'?[51,8.78-2.44*progress,38.05]:
        key==='roll'?[14+9*progress,2.39,20.5]:[77-9*progress,2.63,50]
      const a=spatial(pos,13),speed=Math.sin(progress*Math.PI)
      if(key==='roll')sound(n%2?'drumB':'drumA','foley',.36*a.volume,3,now,.62+.33*speed,a.pan,a.lp)
      if(key==='conveyor')sound('roller','foley',.46*a.volume,3,now,.83+.38*speed,a.pan,a.lp)
      if(n%2===0||key==='bundle')sound(choose(counters,'paper'),'space',.28*a.volume,2,now,.79+.25*speed,a.pan,a.lp)
    }
  }
  // Am Tor steht der Laster im Leerlauf. Der Zeitstempel des Rufknopfs
  // bindet Gangwahl, Rückfahrwarner und Bremsluft an die 5,1-s-Fahrt.
  function arrival(s){
    if(s.armory!==5||s.practice||s.stage!==1)return
    if(!running.has('newsstand')){
      running.set('newsstand',true)
      if(s.t<.55)locationSound('newsstand',[15.9,1.05,74],.58,6,1,4)
    }
    if(!s.flags.call)return
    const age=s.t-s.vanAt
    if(age<0||age>5.36)return
    function contact(name,i,due,gain){
      const key='arrival/'+i
      if(age<due||age-due>.24||running.has(key))return
      running.set(key,true)
      const box=truckBox(s)
      const pos=[clamp(s.p.x,box.left,box.right),1.19,clamp(s.p.z,box.back,box.front)]
      locationSound(name,pos,gain,18,1,6)
    }
    contact('reverseGear',0,.08,.76)
    const pulse=Math.floor((age-.41)/.82)
    if(pulse>=0&&pulse<6)contact('reversePulse',1+pulse,.41+pulse*.82,.41)
    contact('dockBrake',7,4.9,.89)
  }
  let salveBis=0
  const wetterTon=new WeakMap()
  function atmosphere(s,now){
    if(s.hof){
      const h=s.hof,l=wetterlage(h),fern=!!h.luft
      triebwerk88(s,loop)
      const draussen=!fern&&!wall(s,eyes(s.p),{x:0,y:1,z:0},25).body
      loop('rain',l.regen*(draussen?.26:.06),.08,.41,draussen?14200:2700)
      loop('lamp',l.ausfall?0:fern?.075:.027,-.12,.34,3100,.77)
      const donner=wetterTon.get(h)??-1
      if(donner>=0&&donner<.85&&l.donner>=.85){
        sound('explode','space',.34,4,now,.49,-.42,1100)
        sound('afterShock','space',.4,4,now+.25,.51,.33,660)
      }
      wetterTon.set(h,l.donner)
      let nahe=0,pan=0
      if(!fern)for(const b of h.wracks||[])if(!b.wasser&&h.zeit-b.ab<9){
        const a=spatial(b,12)
        if(a.volume>nahe){nahe=a.volume;pan=a.pan}
      }
      loop('furnace',nahe*.21,pan,.19,2100,.63,'hofBrand')
      return
    }
    if(s.sw){
      swissSound(s,running,locationSound,locationBed,loop,clips.has('swissRegie'))
      return
    }
    if(s.op){
      soundscape(s,running,locationSound,locationBed)
      return
    }
    for(const pipe of pipes){
      const key=pipe.damageId,steam=pipe.kind==='steamLine',duration=steam?7:12
      const age=s.t-(s.damage?.[key]?.at??-100)
      const amount=!s.practice&&age>=0?clamp((duration-age)/1.45):0
      if(!amount&&!beds.has(key))continue
      const source={x:pipe.x,y:pipe.y+.18,z:pipe.z}
      locationBed(steam?'steamJet':'waterJet',source,amount*(steam?.357:.434),9,
        .85+.16*amount,.094,key)
    }
    if(s.flags.staffFire||beds.has('ember'))locationBed('ember',[112,1.1,47.2],s.flags.staffFire?.61:0,6)
    const f=s.flags,street=place==='street',yard=place==='yard',office=place==='office'
    const end=street&&f.started
    // Der dieselnde Motor sitzt in einem Kollisionskörper. Den hörbaren
    // Austritt an dessen Aussenhaut prüfen, damit nur fremde Wände dämpfen.
    const car=truck(s),box=truckBox(s),speed=clamp(Math.abs(car.speed)/10)
    const van=spatial([clamp(s.p.x,box.left,box.right),1.08,clamp(s.p.z,box.back,box.front)],12)
    const motor=spatial([38,2,21],25),belt=spatial([71,1,51.37],21)
    const pose=tedPosition(s),cat=spatial(catHead(s),4)
    // Nur intakte nahe Vorschaltgeräte summen. Das nächste übernimmt bei
    // Ausfall weich den bisherigen Platz im Raum, ohne eine zweite Schleife.
    let lamp=null
    for(const fixture of lamps){
      if(s.damage?.[fixture.damageId]?.level||fixture.damageId==='satz'&&f.power)continue
      const d=Math.hypot(fixture.x-s.p.x,fixture.y-s.p.y,fixture.z-s.p.z)
      if(d>17||d>=(lamp?.distance??Infinity))continue
      lamp={...spatial({...fixture,y:fixture.y-fixture.h*.5-.025},8),distance:d}
    }
    loop('rain',street?.242:yard?.12:.012,.06,.27,street?16700:yard?7900:1520)
    const backing=s.armory===5&&s.stage===1
    const idle=backing&&!f.call?.88:1
    const rpm=backing?idle+.43*speed:1+.23*speed
    loop('diesel',end||s.practice?0:van.volume*(yard||street?.294:.14)*(1+(backing?.58:.31)*speed),van.pan,.19,van.lp,rpm)
    loop('rotor',f.stopped||end||s.practice?0:motor.volume*(
      office?.171:street?.055:yard&&!f.entry?.09:.376),motor.pan,f.stopped?.052:.255,motor.lp)
    loop('lamp',lamp&&!end&&!s.practice?lamp.volume*(office?.174:.069):0,lamp?.pan,.13,lamp?.lp)
    loop('belt',f.stopped||end||s.practice?0:belt.volume*(place==='shipping'||place==='fold'?.271:.045),belt.pan,f.stopped?.052:.24,belt.lp)
    loop('purr',end&&cat.d<16&&pose.visible?.56*cat.volume:0,cat.pan,.162,cat.lp)
    if(f.calledTed&&pose.visible&&!pose.duct&&!pose.gait&&pose.y>4&&s.t-s.tedAt<4.47&&!running.has('gallery')){
      running.set('gallery',true)
      sound('purr','space',.41*cat.volume,3,now,1,cat.pan,cat.lp,Math.min(1,.81/(clips.get('purr')?.duration||1)))
    }
    if(s.stage===5&&!f.bossDead&&!announced){
      announced=true
      for(const [offset,note] of [[0,3],[.31,0],[.7,-5]])sound('brass','score',.3,6,now+offset,2**(note/12),-.17)
    }
    if(f.started){
      engine=true
      const age=s.t-s.printAt
      while(loadedCopies<COPIES&&age>=loadedCopies*.32){
        const i=loadedCopies++,a=spatial(printedCopy(age,i),15)
        if(age-i*.32<.22)sound('paper'+i%4,'space',.48*a.volume,3,now,1.19,a.pan,a.lp)
      }
      if(age>=DEPART_AT&&!departed){
        departed=true
        if(age-DEPART_AT<.25)sound('van','space',.75*van.volume,5,now,1,van.pan,van.lp)
      }
    }
    onlyRain=end
  }
  function endFlame(tail){
    zuendung=undefined
    const jet=beds.get('furnace')
    if(!jet)return
    stopLoop(jet);beds.delete('furnace')
    if(tail)sound('burnOff','foley',.58,6,0,.92,.13)
  }
  function stopRotor(){
    const b=beds.get('gatlingMotor')
    if(b){stopLoop(b);beds.delete('gatlingMotor')}
  }
  function paveton(aktion){
    if(aktion==='blockiert'||!queue(()=>paveton(aktion)))return
    const signal=(key,rate,delay=0,level=.38,cut=1)=>sound(key,'ui',level,9,ctx.currentTime+delay,rate,0,14500,cut)
    if(aktion==='laden'){signal('airValve',.81,0,.43,.67);signal('insert',.67,.083)}
    if(aktion==='bereit'){signal('lock',1.13);signal('latch',1.43,.09)}
    if(aktion==='modus')signal('switch',1.36)
    if(aktion==='suche')signal('reversePulse',1.46,0,.18,.49)
    if(aktion==='erfasst'){signal('reversePulse',1.95,0,.33,.54);signal('reversePulse',2.42,.095,.34,.49)}
    if(aktion==='verlust'||aktion==='keinLock'||aktion==='leer')signal('latch',.54,0,.29)
  }
  const bugstimmen=new Set()
  function stopBug(weiter){
    for(const id of bugstimmen)if(!weiter?.has(id)){
      const b=beds.get(id)
      if(b){stopLoop(b);beds.delete(id)}
      bugstimmen.delete(id)
    }
  }
  function bugAntrieb(s){
    const ride=s.sw?.ride
    if(ride?.paveVersion!==3||s.mode!=='play'||s.p.hp<=0){stopBug();return}
    const weiter=new Set(),v=ride.flotte.find(q=>q.pave)
    const motoren=v?.pave.station==='bug'&&s.sw.seat===v.id?v.pave.miniguns:[]
    for(const [j,m] of motoren.entries()){
      if(!m.spin)continue
      const id='bugmotor/'+j
      loop('gatlingMotor',.27*m.spin,j?.49:-.49,.016,1050+4700*m.spin,.26+.85*m.spin+.036*j,id,'foley')
      weiter.add(id)
    }
    // Die vier jüngsten Triebwerke haben je eine eigene, bewegte Quelle.
    // Beim Laden eines Flugstands gibt es keinen neuen Startimpuls.
    let n=0
    for(let j=ride.flug.length-1;j>=0&&n<4;j--){
      const q=ride.flug[j]
      if(q.version!==4||q.pave!=='rakete'||q.alter>2.3)continue
      const id='rakete/'+q.nr,a=spatial(q,98)
      loop('airValve',a.volume*.43*Math.exp(-q.alter*1.7),a.pan,.024,Math.min(5600,a.lp),
       1.35-.31*Math.min(1,q.alter),id,'foley')
      weiter.add(id);n++
    }
    stopBug(weiter)
    for(const id of weiter)if(beds.has(id))bugstimmen.add(id)
  }
  function antrieb(s){
    for(const id of ['murmeltier','gotthard']){
      const motor=id==='murmeltier',key='motor_'+id,g=s.w?.slots?.[s.w.slot]
      if(g?.id===id&&s.mode==='play'&&s.p.hp>0&&(motor?s.boden138:s.w.ladung138!=null)){
        ladeKlang100(ctx,clips,id)
        const u=motor?(s.boden138.tempo||0)/6:leistung138(g,s.w,s.t)
        loop(key,.14+.21*u,0,.033,1800+u*3710,motor?.76+.71*u:.65+1.94*u,key,'foley')
      }else if(beds.has(key)){stopLoop(beds.get(key));beds.delete(key)}
    }
    if(s.drohne136&&s.mode==='play'&&s.p.hp>0){
      ladeKlang100(ctx,clips,'hornisse')
      const v=s.drohne136.schub,tempo=v?Math.hypot(v.x,v.y,v.z):0
      loop('flug136',.32+.008*tempo,0,.055,5100,.89+.021*tempo,'flug136','foley')
    }else if(beds.has('flug136')){
      stopLoop(beds.get('flug136'));beds.delete('flug136')
    }
    bugAntrieb(s)
    if(s.hof?.luft?.art==='ac'||s.sw?.seat==='ac'||s.sw?.seat==='heli'){
      const v=s.hof?.luft??s.sw.ride.flotte.find(v=>v.id===s.sw.seat)
      const spin=v.kind==='ac'?v.bord.minigun.spin:v.lafette?.spin
      if(spin&&s.mode==='play'&&s.p.hp>0)loop('gatlingMotor',.49*spin,.08,.012,1700+5100*spin,.27+.9*spin,'gatlingMotor','foley')
      else stopRotor()
      return
    }
    const g=s.w?.slots?.[s.w.slot]
    if(g?.id!=='gatling'||s.mode!=='play'||s.montage||s.p.hp<=0||!g.spin||
      (!g.mag||s.w.reload)&&!ausbau29bc(g)&&!kitStufe(g)){stopRotor();return}
    // Rotor und Druckventil benutzen auch mit Kit nur die bestehende
    // Schleife. Klangfarbe und Auslauf folgen der wirklichen Bewegung.
    const stufe=kitStufe(g),filter=stufe===1?.81:stufe===2?1.27:1
    loop('gatlingMotor',.32*g.spin,.09,.022,(900+5400*g.spin)*filter,.22+.78*g.spin,'gatlingMotor','foley')
  }
  function brenner(s){
    const g=s.w?.slots?.[s.w.slot]
    if(g?.id!=='flamer'||s.mode!=='play'||s.montage||g.mag<(g.alt?2:1)||!Number.isFinite(s.w.ignite)){
      endFlame(s.mode==='play'&&!s.montage)
      return
    }
    // Ein langer Bildschritt kann das erste Schussereignis vor der
    // Druckkurve liefern. Die Zündung dieser Phase dann übernehmen.
    if(!beds.has('furnace')&&!(zuendung>=s.w.ignite&&zuendung<=s.t))eigenerSchuss(g,s.w.ignite)
    const pressure=flamePressure(s.w,s.t),wide=g.alt
    const pan=wide?.065+.21*Math.sin(11*s.t)+.12*Math.sin(19*s.t):.11
    // Der Druck regelt dieselbe Quelle bis zum letzten Weltimpuls.
    const stufe=kitStufe(g),filter=stufe===1?.77:stufe===2?1.19:1
    loop('furnace',(.12+.56*pressure)*(wide?.94:1),pan,.023,
      (1500+pressure*(wide?11900:2400))*filter,(.84+.16*pressure)*(wide?1.11:.94),'furnace','foley')
  }
  function stopHitze(){
    const b=beds.get('laufhitze')
    if(b){stopLoop(b);beds.delete('laufhitze')}
  }
  function werkstattMechanik(s){
    const g=s.mode==='play'&&!s.montage&&s.p.hp>0?s.w?.slots?.[s.w.slot]:null
    kontaktmarken(s,g)
    const hitze=g?.id==='m2'||g?.id==='mg42'&&(ausbau29bc(g)||kitStufe(g))?heatAt(g,s.t):0
    if(hitze>.61)loop(abkuehlen29bc(ctx,clips),.55*(hitze-.61),.17,.067,9800,.9+.13*hitze,'laufhitze','foley')
    else stopHitze()
  }
  // In der Werkstatt gibt es keine Welt, aber dieselbe Rotorphase und
  // Ventilstellung. Beim Anhalten oder Springen läuft keine Schleife nach.
  function probeton(s){
    if(!ctx||!ready||paused)return
    if(!s){endFlame(false);stopRotor();stopHitze();kontaktmarken(null,null);return}
    werkstattraum()
    const probe={...s,mode:'play'}
    brenner(probe);antrieb(probe);werkstattMechanik(probe)
  }
  function warnungAus(){
    if(warnton&&live.has(warnton))free(warnton,true)
    warnton=null;piepsAb=0
  }
  function update(s,dt,kamera=null){
    state=s
    filmOhr=!!kamera
    listener=kamera?{x:kamera.x,y:kamera.y-1,z:kamera.z,yaw:kamera.winkel,eye:1}:s.p
    if(sprecher52&&!live.has(speech))sprecher52=null
    if(sprecher52){
      // Ein schwerer neuer Treffer kann einen bereits begonnenen Ruf
      // unterbrechen. Besetzungswechsel und Stummschaltung bleiben lautlos.
      const e=s.enemies[sprecher52.id],h=e?.impact?.last
      if(!e||e.generation!==speech.generation56||!kamera&&e!==sprecher52||!hilferufe||!mix.dialog||e.escaped){
        endSpeech()
      }else if(!e.hp||e.ko||h?.at>speech.treffer56&&h.at<=s.t&&(h.damage>=25||h.sever)){
        if(!paused&&s.mode==='play'&&speaking()&&ctx.currentTime>speech.start)
          detail56('abbruch',spatial(e,11),ctx.currentTime,.15*hilferufe)
        endSpeech()
      }else sprecher52=e
    }
    if(s.sw&&Ctx&&!studioton)studioton=loadBank('swiss-aufnahme',aufnahme,16000,clips)
      .catch(err=>console.warn('SWISSMAN · Aufzeichnung nicht lesbar',err.message))
    if(s.op==='swiss01'&&Ctx&&!ruf)ruf=loadBank('swiss-nei',{swissNei:[0,28800]},32000,clips)
      .catch(err=>console.warn('Zürich · NEI nur mit Untertitel',err.message))
    place=s.huttwil?(s.hof?.luft?'rotary':'street'):s.sw?swissRoom(s):s.op?soundRoom(s):room(listener)
    if(!ctx||!ready||paused||ctx.state!=='running')return
    const now=ctx.currentTime
    const lock=s.mode==='play'&&(s.hof?hofFlugwarnung(s):flugwarnung(s))?.lock
    if(!lock)warnungAus()
    else if(now>=piepsAb){
      warnton=sound('erfassung','ui',.55,12)
      piepsAb=now+(lock>1?.23:.37);warningUntil=now+.45
    }
    // Die Umgebung von Huttwil hat eine eigene Geräuschkulisse. Über dem
    // Ort bleibt der Leitstand mit derselben Abmischung und Warnung aktiv.
    if(s.huttwil){
      brenner(s);antrieb(s);werkstattMechanik(s)
      if(dt>0)atem(s,now)
      if(now>=lastBed||place!==oldZone){
        hall.update(place,0)
        if(s.hof?.luft)atmosphere(s,now)
        else{
          loop('lamp',0)
          if(s.huttwil.flotte)triebwerk88({p:s.p,hof:s.huttwil.flotte},loop)
        }
        lastBed=now+.09;oldZone=place
      }
      roomMix=presets[place]
      return
    }
    if(s.sw?.auftakt){
      if(!s.sw.auftakt.nei&&!running.has('ohneAuftaktTon')){
        try{auftaktTon(s,running,locationSound,sound,now)}
        catch{running.set('ohneAuftaktTon',true)}
      }
      const alter=s.t-s.sw.ansageAb
      if(alter>=0&&alter<1.26&&!running.has('haltestelle')){
        // Nur die Haltestellenansage am Anfang des vorhandenen Takes.
        const key='Martin/Nächster Halt, Hardturm. Die Falschmeldung fährt nicht weiter.'
        const a=spatial({x:20.52,y:6.61,z:168.16},38)
        if(sound(key,'dialog',.37*a.volume,6,now,1,a.pan,3720,20160/stimmen[key][1],alter))running.set('haltestelle',true)
      }
    }
    brenner(s);antrieb(s);werkstattMechanik(s)
    if(dt>0)atem(s,now)
    stoff.update(s,now,now<warningUntil||speaking())
    if(damped!==!!focusLeft(s)){
      damped=!damped
      target(bus.ambience.frequency,damped?1150:21000,damped?.035:.092)
      // Eigene Lautstärken vor der Sprachabsenkung. Warnungen und Schritte
      // gehen weiterhin ohne Fokusfilter über die Geräuschspur.
      target(bus.focusMusic.gain,damped?.68:1,damped?.078:.17)
      target(bus.focusRoom.gain,damped?.75:1,damped?.065:.13)
    }
    if(reading(s)){
      if(readAt===null){
        readAt=now;clocks.clear();hall.clear()
        for(const key of running.keys())if(key.startsWith('pulse/'))running.delete(key)
        target(bus.game.gain,0,.044);target(bus.instruments.gain,0,.069)
        for(const v of live){
          if(v.channel==='dialog'||v.channel==='ui')continue
          if(v.start>now||v.pulse)free(v,true)
        }
      }
      return
    }
    if(readAt!==null){
      const span=now-readAt
      readAt=null
      nextTick+=span;nextCollar+=span;release+=span
      next=0;lastTime=-1;lastBed=0
      target(bus.game.gain,1,.075);target(bus.instruments.gain,1,.13)
    }
    const blend=lastTime<0?1:1-Math.exp(-Math.max(0,dt)/.19)
    roomMix=roomMix.map((v,i)=>v+(presets[place][i]-v)*blend)
    if(!s.hof&&!s.op){machinery(s,now);arrival(s)}
    vitals(pulse,s,(key,vol,rate,pan)=>{
      const heart=key==='heartbeat'
      const v=sound(choose(counters,key),'foley',vol*(heart&&phoneMix?1.41:1),heart?5:3,
        now,rate,pan)
      if(v)v.pulse=true
    })
    intensity(pulse,s)
    if(!finale&&s.mode==='finale'){
      // Noch geplante Einsätze der Kampfmusik nicht ins Finale ziehen.
      for(const v of live)if(v.pulse||v.channel==='score'&&v.start>now)free(v,true)
      finale=true;next=lastBed=release=0;lastTime=-1
    }
    if(s.alert===2)oldCombat=true
    if(oldCombat&&s.alert===0){release=now+2.47;oldCombat=false}
    if(s.flags.stopped){
      if(now>=nextTick){
        nextTick=now+.999
        const a=spatial(listener.z<48?[39.5,6.76,32.62]:[49,7.29,65.32],31)
        sound('tick','space',.44*a.volume,3,now,Math.floor(s.t)%2?.92:1.04,a.pan,a.lp)
      }
      if(now>=nextCollar){
        nextCollar=now+3.71
        const a=spatial(catHead({...s,t:s.t+.29}),16)
        sound('collar','space',.57*a.volume,3,now+.29,1,a.pan,a.lp)
      }
    }
    if(now>=lastBed||place!==oldZone||s.flags.stopped!==lastStamp||s.flags.started&&!engine){
      sideWalls(s);atmosphere(s,now)
      oldZone=place;lastBed=now+(s.op==='depot'||finale?.034:.09);lastStamp=s.flags.stopped
    }
    // Nur einen kurzen Vorlauf planen. Nach einem Fokuswechsel bleibt keine Taktschlange.
    const clock=finale?s.t-s.finalAt:s.flags.started?machineClock(s):s.t
    const tick=s.op?scoreStep(s):measure
    if(next<now-.13||lastTime<0||Math.abs(scoreTime-clock)>.35){
      beat=clock<.064?0:Math.ceil(clock/tick)
      next=now+Math.max(0,beat*tick-clock)
    }
    scoreTime=clock+Math.max(0,next-now);lastTime=now
    let level=finale?1:onlyRain||now<release?0:place==='office'?.62:1
    if(!finale&&level){
      if(s.op)level*=1-.37*noiseAt(s)
      if(now<warningUntil||s.reporting)level*=.57
    }
    while(next<now+.13){
      const when=next+(beat%2&&!s.op?.013:0)
      const instrument=(name,vol,note,pan)=>{
        if(mix.music>0)sound(name,'score',vol,2,when,2**(note/12),pan)
      }
      if(s.op)playScore(beat,s,level,instrument)
      else orchestrate(beat,s,level,instrument,(name,pos,vol,rate,range=12)=>{
        const a=spatial(pos,range)
        if(a.volume*vol>.009)sound(name,'space',vol*a.volume,1,when,rate,a.pan,a.lp)
      })
      leaderPulse(beat,s,level,instrument)
      pressureNotes(beat,s,pulse.stage,level,instrument)
      next+=tick;beat++
    }
  }
  function stats(){
    return {ready,failed,paused,reading:readAt!==null,active:live.size,loops:beds.size,
      koerperbrand:[...beds.keys()].filter(id=>String(id).startsWith('stoff/')).length,
      miniguns:[...bugstimmen].filter(id=>id.startsWith('bugmotor/')).length,
      raketen:[...bugstimmen].filter(id=>id.startsWith('rakete/')).length,flame:beds.has('furnace'),rotor:beds.has('gatlingMotor'),ownShots,voiceCount,stepCount,
      phoneMix,eq:EQ?.stats(),hall:hall?.stats(),pressure:pulse.stage,stress:pulse.stress,
      fatigue:pulse.fatigue,passes,dropped,stolen,highWater,ersatz,files:clips.size,lastShot,room:place,state:ctx?.state||'idle',mix:{...mix}}
  }
  // Die Handkamera der Werkstatt und das Spiel verarbeiten dieselben
  // Waffenereignisse. Beim Doppellauf gibt es nur einen gemeinsamen Knall.
  function eigenerSchuss(e,t){
    shot(e.id,e.silent,null,t,e.variant,e.alt||e.serialPair!=null,null,e.load,e.hand,e.silencer,e.tube,
      e.pave==='bugmg'||e.pave==='rakete'?e.seite:0,e.folge,e)
  }
  function werkstattraum(){
    // Im Hauptmenü gibt es keine laufende Spielwelt. Ein eigener kurzer
    // Raum ersetzt die sonst nach einem Reset aktive Strassenkulisse.
    if(place!=='werkstatt'){
      place='werkstatt';roomMix=presets.werkstatt;earlyPan=0;earlyGain=1
      hall?.update(place,0)
    }
  }
  function waffenton(e,t,probe){
    if(probe)werkstattraum()
    if(e.type==='shot'){
      if(e.air&&state?.hof&&ctx&&e.acWaffe!=='minigun'){
        const t=ctx.currentTime,schwer=e.acWaffe==='schwer'
        if(e.predator)sound('airValve','effects',.42,6,t,.81,.08)
        else{
          sound('chainLoad','foley',schwer?.51:.28,6,t+.07,schwer?.63:1.32,-.15)
          if(schwer)sound('stamp','effects',.34,6,t+.12,.65,.14)
        }
      }
      if(e.id==='flamer'){
        if(beds.has('furnace')||!probe&&zuendung>=state?.w?.ignite)return
        zuendung=e.time??t
      }
      if(e.salve128?!e.zweit128:e.lauf!==1||e.serialPair==null)eigenerSchuss(e,e.time??t)
      // Der Fang oder das Gelenk ertönt erst an der Simulationsmarke.
      // Die leere Trommel und der TASER haben keinen Schlittenfang.
      if(e.last&&e.id==='quad'&&e.beschlag==='warner')sound('erfassung','ui',.36,8)
      else if(e.last&&e.id!=='garand'&&!ausbau29bc(e)&&
         (!(ausbau29a(e)||kitStufe(e))||e.carrier||['taser','revolver','rhino','sw500','saa','double'].includes(e.id)))play('last')
    }else if(e.type==='mechanic')mechanic(e,probe)
    else if(e.type==='dry')mechanic({...e,action:'dry'},probe)
  }
  function fahrton(...args){
    if(ctx&&ready&&!paused&&ctx.state==='running')loop(...args)
  }
  return {unlock,set,play,shot,waffenton,fahrton,probeton,paveton,motif,voice,speaking,endSpeech,mechanic,pause,reset,update,stats}
}
