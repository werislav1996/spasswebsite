'use strict';
// Eigene Web-Audio-Effekte. Ein Spielereignis hat einen räumlichen Kanal,
// auch wenn mehrere Klangschichten zu diesem Geräusch gehören.
L4.sound=function sound(settings) {
  const limit=22, sourceLimit=84;
  // 35 Prozent Spitzenreserve für gleichzeitig eintreffende Salven. Normale
  // Pegel bleiben unverändert. Erst oberhalb von 0,65 beginnt die Sättigung.
  const ceiling=Float32Array.from({length:2049},(_,i)=>{
    const x=i/1024-1;
    return Math.abs(x)<.65 ? x : Math.sign(x)*(.65+.32*Math.tanh((Math.abs(x)-.65)/.32));
  });
  const groups=new Set(), loading=new Map(), aiding=new Map(), actors=new Map();
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  let ctx,noise,tail,master,lanes,music,wind,roof,listener,sight,space;
  let machine=null,distant=null,nextSiren=0,scenery;
  let electric=null,advance=null;
  let nextBreath=0,signal=0,alarm=null,lastEvent=0,paused=false;
  let scoreMix,conduct,getVoice,line=null,waiting=null,motor=null;
  const repeated=new Map();
  let now=0,count=0,duckUntil=0,infected,samples=0;
  function gainTo(bus,value=1){
    const node=ctx.createGain();
    node.gain.value=value;
    node.connect(bus);
    return node;
  }
  const level=name=>clamp(settings[name]??settings.effects??0,0,100)/100;
  // Rückwurfpegel, Abstand zur ersten Reflexion (s), Restpegel pro
  // Umlauf, Höhengrenze der Reflexionen und Dämpfung mit der Entfernung.
  const rooms={
    street:[.079,.098,.19,3400,.024], snow:[.055,.123,.14,2160,.042],
    small:[.25,.021,.25,4280,.043], carriage:[.21,.011,.21,2630,.069],
    ward:[.29,.032,.28,3420,.052], tile:[.42,.043,.38,6570,.021],
    hall:[.57,.074,.57,5670,.018], metal:[.45,.039,.46,4850,.026],
    tunnel:[.64,.118,.64,3660,.027], timber:[.19,.036,.23,2970,.045],
    shaft:[.53,.057,.51,4020,.032]
  };
  const roomTypes={
    station:'hall',mall:'hall',ticket:'hall',luggage:'hall',boutique:'hall',cable:'hall',
    carriage:'carriage',ward:'ward',isolation:'ward',nurse:'ward',waiting:'small',
    theatre:'tile',reception:'tile',pharmacy:'tile',cold:'tile',subway:'shaft',
    garage:'metal',service:'metal',generator:'metal',workshop:'metal',plant:'metal',
    pipes:'metal',winch:'metal',dynamos:'metal',control:'metal',parking:'metal',
    stairs:'shaft',utility:'shaft',bunker:'metal',niche:'shaft',fans:'shaft',
    tunnel:'tunnel',wrecks:'tunnel',escape:'shaft',mill:'timber',lounge:'timber',
    flat:'timber',inn:'timber',diner:'timber',ski:'timber',wood:'timber'
  };
  function surroundings(map,p){
    const q=map.zoneAt?.(p.x,p.z),w=q?.wing;
    const side=w&&Math.abs(w.x-p.x)<=w.w*.5&&p.z>=w.back&&p.z<=w.front;
    const kind=side?w.theme:q?.bend?.theme||q?.kind;
    const covered=side&&['triage','cafe','ski','escape'].includes(kind);
    const inside=covered||(q?.inside??map.indoor?.(p.x,p.z)??false);
    const name=inside?roomTypes[kind]||'small':q?.surface==='snow'?'snow':'street';
    return {kind,inside,space:rooms[name]};
  }
  // Jede Lautstärkegruppe besitzt ihren eigenen Rückweg, damit beim
  // Stummschalten auch ihr Nachklang verschwindet. Ein kurzer Stereoimpuls
  // streut die Einzelreflexionen. Die gefilterte Rückkopplung bestimmt,
  // wie lange das Signal im jeweiligen Raum ausklingt.
  function route(name){
    const output=gainTo(master,level(name)),soft=gainTo(output),send=ctx.createGain();
    const delay=ctx.createDelay(.18),filter=ctx.createBiquadFilter(),diffuse=ctx.createConvolver();
    const feedback=gainTo(filter,0),reflection=gainTo(output,0),firstWall=gainTo(reflection,.56);
    filter.type='lowpass';filter.Q.value=-5;
    diffuse.buffer=tail;
    send.connect(filter);filter.connect(delay);
    delay.connect(firstWall);delay.connect(diffuse);diffuse.connect(reflection);
    delay.connect(feedback);
    function shape([volume,gap,returnLevel,hz],first){
      // Beim Türdurchgang die Reflexion ausblenden, bevor sich die Laufzeit
      // ändert. Eine gleitende Verzögerung würde Sirenen und Stimmen verbiegen.
      if(!first){
        reflection.gain.cancelScheduledValues(now);
        reflection.gain.setTargetAtTime(0,now,.009);
        delay.delayTime.cancelScheduledValues(now);
        delay.delayTime.setValueAtTime(gap,now+.033);
      }else delay.delayTime.value=gap;
      for(const [param,to] of [[reflection.gain,volume],[feedback.gain,returnLevel],[filter.frequency,hz]]){
        if(first)param.value=to;else param.setTargetAtTime(to,now+.035,.074);
      }
    }
    function clear(){
      for(const node of [send,filter,delay,feedback,diffuse,reflection,firstWall,soft,output])node.disconnect();
      diffuse.buffer=null;
    }
    return {output,soft,send,shape,clear};
  }
  function weather(type,hz){
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=gainTo(lanes.effects.output,0);
    source.buffer=noise;source.loop=true;filter.type=type;filter.frequency.value=hz;
    source.connect(filter);filter.connect(gain);source.start();
    return {source,gain:gain.gain};
  }
  function connect(){
    if(master)return;
    master=ctx.createDynamicsCompressor();master.threshold.value=-15;master.ratio.value=7;
    const limiter=ctx.createWaveShaper();limiter.curve=ceiling;
    master.connect(limiter);limiter.connect(ctx.destination);
    lanes={effects:route('effects'),voices:route('voices'),infected:route('infected')};
    music=gainTo(master,(settings.music??0)/100);
    scoreMix=gainTo(music);
    conduct=L4.score(ctx,channel,voice);
    scenery=L4.sceneAudio?.(ctx,{playClip,slowDown,groups});
    infected=L4.infected(ctx,{emit,fade,step,habit:scenery?.habit});
    wind=weather('lowpass',280);roof=weather('bandpass',2050);
  }
  function init(){
    paused=false;
    if(!ctx){
      if(!globalThis.AudioContext)return;
      ctx=new AudioContext();
      getVoice=L4.teamVoices(ctx);
      noise=ctx.createBuffer(1,2*ctx.sampleRate,ctx.sampleRate);
      const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      tail=ctx.createBuffer(2,Math.round(ctx.sampleRate*.169),ctx.sampleRate);
      for(let i=0;i<2;i++){
        const data=tail.getChannelData(i);
        for(let j=0;j<data.length;j++) data[j]=(Math.random()*2-1)*(1-j/data.length)**1.75;
        // Versetzte erste Rückwürfe an linker und rechter Wand.
        for(const [dt,v] of [[.002,5],[.013,4.2],[.034,2.8],[.057,1.7]]){
          data[Math.round(ctx.sampleRate*(dt+i*.0024))]+=v;
        }
      }
    }
    connect();
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function mix(){
    if(!master)return;
    for(const [name,lane] of Object.entries(lanes)){
      lane.output.gain.setTargetAtTime(level(name),ctx.currentTime,.026);
    }
    music.gain.setTargetAtTime((settings.music??0)/100,ctx.currentTime,.035);
  }
  function drop(group){
    if(!groups.delete(group))return;
    if(line?.group===group)line=null;
    count-=group.parts.length;
    for(const source of group.parts){
      source.stop();
      source.disconnect();
    }
    group.input.disconnect();
    if(group.send)group.send.disconnect();
    if(group.pan)group.pan.disconnect();
  }
  function reset(){
    for(const group of groups)drop(group);
    infected?.clear();scenery=null;
    loading.clear();aiding.clear();infected=null;actors.clear();repeated.clear();
    electric=advance=machine=distant=motor=line=waiting=conduct=scoreMix=null;
    space=null;nextSiren=0;
    listener=sight=alarm=null;
    lastEvent=nextBreath=signal=duckUntil=now=0;
    if(!master)return;
    wind.source.stop();roof.source.stop();
    wind.source.disconnect();roof.source.disconnect();
    // Der Hall enthält sonst noch Impulse des vorigen Kapitels. Die Puffer
    // für Rauschen und Impulsantwort selbst bleiben im gleichen AudioContext.
    for(const lane of Object.values(lanes))lane.clear();
    master.disconnect();
    master=lanes=music=wind=roof=null;
  }
  function stop(){
    paused=true;
    const id=lastEvent;
    reset();lastEvent=id;
    if(ctx&&ctx.state==='running'){
      // Erneutes init() kann vor der Bestätigung der Pause eintreffen.
      ctx.suspend().then(()=>{
        if(!paused&&ctx.state==='suspended')return ctx.resume();
      }).catch(()=>{});
    }
  }
  function set(param,value,first){
    if(first)param.value=value;
    else param.setTargetAtTime(value,now,.015);
  }
  function locate(g,first=false){
    const pos=actors.get(g.follow)||g.pos;
    const dx=pos.x-listener.x,dz=pos.z-listener.z,dy=(pos.y||0)-(listener.y||0);
    const yaw=listener.yaw||0,pitch=listener.pitch||0;
    const d=Math.max(.01,Math.hypot(dx,dz,dy));
    const lateral=(dx*Math.cos(yaw)+dz*Math.sin(yaw))/d;
    const forward=((dx*Math.sin(yaw)-dz*Math.cos(yaw))*Math.cos(pitch)+dy*Math.sin(pitch))/d;
    // Kein HRTF-Download. Hinter dem Kopf nehmen Höhen und Direktschall
    // ab. Die erste Reflexion bleibt wahrnehmbar und verrät den Raum.
    const rear=Math.max(0,-forward);
    if(first||now>=g.nextSight){
      // Der Fahrzeugkörper liegt hinter der Kollisionskante der Karte.
      // Echte Deckung bis zum offenen Einstieg zählt, die Kartenbegrenzung
      // dahinter nicht. Entfernung und Richtung folgen dem fahrenden Motor.
      g.blocked=d>.65&&!!sight&&!sight(listener,g.portal||pos);
      g.nextSight=now+.075;
    }
    // Die Stimmen behalten Richtung und Entfernung. Hinter Deckung bleibt
    // der für Konsonanten wichtige Bereich hörbar.
    const talk=g.tag==='speech',level=1/(1+.16*d),wall=g.blocked;
    const dark=wall?610:Math.max(1300,16400/(1+rear*8.2+d*space[4]));
    set(g.pan.pan,clamp(lateral*(talk?.68:.93),-1,1),first);
    set(g.filter.frequency,talk?Math.max(wall?2650:4900,dark):dark,first);
    set(g.input.gain,talk?(.52+.48*level)*(wall?.78:1):level*(1-.3*rear)*(wall?.38:1),first);
    set(g.send.gain,talk?.13:.34+rear*.25+(wall?.37:0),first);
    g.nextPan=now+.022;
  }
  // Bei Überlast machen entfernte Schritte und Einschläge zuerst Platz.
  // Musik ist separat geregelt, aber ihre Quellen zählen zum selben Budget.
  function channel(pos,priority=1,tag='',follow=null,score=false,portal=null){
    const name=tag==='speech'?'voices':tag.startsWith('infected:')?'infected':'effects';
    if(!master||paused||!score&&!level(name))return null;
    const d=pos&&listener?Math.hypot(pos.x-listener.x,pos.z-listener.z):0;
    if((d>60&&tag!=='speech')||!Number.isFinite(d))return null;
    const rank=priority-d/100;
    if(groups.size>=limit||count>=sourceLimit-5){
      let victim;
      for(const other of groups)if(!victim||other.rank<victim.rank)victim=other;
      if(!victim||victim.rank>rank)return null;
      drop(victim);
    }
    const lane=lanes[name],bus=score?scoreMix:priority>=5?lane.output:lane.soft;
    const g={input:ctx.createGain(),rank,parts:[],pos,follow,score,tag,portal,end:now};
    if(pos&&listener&&(d>.08||tag.startsWith('drive:')||tag==='motor')){
      g.filter=ctx.createBiquadFilter();
      g.filter.type='lowpass';g.filter.Q.value=-3;
      g.pan=ctx.createStereoPanner();
      g.input.connect(g.filter);g.filter.connect(g.pan);g.pan.connect(bus);
      g.send=gainTo(lane.send);
      g.pan.connect(g.send);
      locate(g,true);
    }else{
      g.input.connect(bus);
      if(!score&&listener){g.send=gainTo(lane.send,.23);g.input.connect(g.send);}
    }
    if(listener&&priority>=6)duck(now+.41);
    groups.add(g);
    return g;
  }
  function duck(until){
    duckUntil=Math.max(duckUntil,until);
    for(const lane of [lanes.effects,lanes.infected]){
      lane.soft.gain.setTargetAtTime(line ? .26 : .38,now,.019);
    }
    scoreMix.gain.setTargetAtTime(.23,now,.028);
  }
  function voice(g,type,hz,to,duration,volume,delay=0,envelope){
    if(!g||count>=sourceLimit)return;
    const t=now+delay,gain=gainTo(g.input,0);
    const source=type==='noise'?ctx.createBufferSource():ctx.createOscillator();
    let freq;
    if(type==='noise'){
      source.buffer=noise;source.loop=true;
      const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=.8;
      freq=filter.frequency;source.connect(filter);filter.connect(gain);
    }else{
      if(typeof type==='string')source.type=type;else source.setPeriodicWave(type);
      freq=source.frequency;source.connect(gain);
    }
    freq.setValueAtTime(hz,t);freq.exponentialRampToValueAtTime(to,t+duration);
    const attack=envelope?Math.min(duration*.39,envelope[0]):Math.min(.012,duration*.08);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.linearRampToValueAtTime(Math.max(.0001,volume),t+attack);
    if(envelope){
      gain.gain.linearRampToValueAtTime(volume*.72,t+attack+(duration-attack)*envelope[1]);
      gain.gain.linearRampToValueAtTime(volume*.16,t+duration*.86);
    }
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    if(type==='noise')source.start(t,Math.random());else source.start(t);
    source.stop(t+duration+.008);
    g.end=Math.max(g.end,t+duration+.01);
    g.parts.push(source);count++;
  }
  const bang={
    pistol:[174,4600,.33],dual:[191,5100,.29],uzi:[121,3250,.21],m16:[166,2800,.42],
    pump:[102,1750,.68],auto:[114,2150,.53],mini:[205,3800,.74],turret:[91,2400,.32]
  };
  const material={
    steel:[2640,171,.14],snow:[2980,70,.27],grass:[1800,79,.21],wood:[465,135,.17],
    tile:[1460,121,.13],gravel:[3480,98,.22],asphalt:[1020,84,.16],pavers:[1630,105,.15],
    concrete:[765,88,.14]
  };
  // Auch mehrteilige Geräusche belegen eine Quelle. Das nachgeführte
  // Panorama und die Wandfilter bleiben live.
  function emit(pos,clip,options){
    return !!playClip(pos,clip,{...options,tag:'infected:'+options.tag});
  }
  function playClip(pos,clip,{id,priority,tag,gain,rate=1,delay=0,offset=0,portal}){
    const g=channel(pos,priority,tag,id,false,portal);
    if(!g)return false;
    if(count>=sourceLimit){drop(g);return false;}
    const node=ctx.createBufferSource(),start=now+delay;
    g.envelope=gainTo(g.input,gain);
    node.buffer=clip;node.playbackRate.value=rate;
    node.connect(g.envelope);
    g.end=start+(clip.duration-offset)/rate+.005;
    node.start(start,offset);
    node.stop(g.end);
    g.parts.push(node);count++;
    return g;
  }
  function fade(id,tags){
    for(const g of groups){
      if(!g.tag.startsWith('infected:')||id!=null&&id!==g.follow||
        tags&&!tags.includes(g.tag.slice(9))||g.fading)continue;
      g.fading=true;
      g.rank=-1;
      (g.envelope||g.input).gain.setTargetAtTime(0,now,.006);
      g.end=Math.min(g.end,now+.031);
      for(const part of g.parts)part.stop(g.end);
    }
  }
  function step(pos,mat,speed=3,enemy=0,stride=0){
    const g=channel(pos,enemy||1,enemy?'infected:step':'',enemy?pos.id:null);
    if(!g)return;
    const [hz,bass,t]=material[mat]||material.concrete;
    const heavy=pos.kind==='koloss',rammer=pos.kind==='rammer';
    const power=(enemy?1.23:1)*clamp(speed*.25+.32,.4,1.52)*(heavy?1.9:rammer?1.52:1);
    voice(g,'noise',hz,240,t,.17*power);
    voice(g,'sine',bass,45,t*.85,.12*power);
    if(pos.kind==='land'){
      // Ein Kontakt auf dem jeweiligen Belag, mit einem kurzen Rascheln der Kleidung.
      voice(g,'noise',880,280,.18,.13*power,.021);
    }else if(heavy){
      voice(g,'noise',557,188,.32,power*.29,.156);
      voice(g,'sine',98,38,.43,power*.22,.164);
      voice(g,'triangle',251,137,.19,power*.061,.177);
    }else if(rammer){
      voice(g,'sine',137,39,.253,power*.211);
      voice(g,'noise',398,143,.228,power*.29,.029);
      if(stride%2)voice(g,'noise',1360,608,.096,power*.25,.074);
    }else if(enemy&&pos.gear==='shield'&&pos.shield>0&&!(pos.shieldOpen>0)){
      // Das Schild schleift einseitig mit seinem unteren Rand.
      if(stride%2){
        voice(g,'noise',3680,1071,.31,power*.24,.033);
        voice(g,'triangle',1180,1414,.219,power*.045,.061);
      }else voice(g,'sine',567,491,.131,power*.084,.055);
    }else if(pos.kind==='acid'){
      voice(g,'noise',3180,640,.069,power*.139,.044);
      if(stride%2){
        voice(g,'sine',1897,1568,.044,power*.084,.032);
        voice(g,'sine',917,803,.065,power*.078,.087);
      }
    }else if(enemy){
      const drag=pos.kind==='common'&&((pos.variant??pos.id)&1);
      voice(g,'noise',hz*.5,hz*1.33,t*(drag?1.34:.66),power*(drag?.173:.105),drag?.092:.061);
    }
    if(mat==='steel')voice(g,'triangle',940,794,.19,power*.055,.012);
  }
  // Waffenspezifische Feder, Metallresonanz und Reibung. Der eigentliche
  // Sitz einer Patrone wird ausschliesslich von der Simulation bestätigt.
  const mechanics={
    pistol:[2740,691,.082],dual:[3090,819,.068],uzi:[3880,631,.092],
    pump:[1380,298,.155],auto:[2160,402,.106],m16:[2440,425,.12],mini:[1540,545,.17]
  };
  function clickPart(p,k,part){
    const spec=mechanics[k];if(!spec)return;
    const [metal,ring,len]=spec;
    // reloadSeat und der Abbruch des nächsten Einschubs können im selben
    // Schritt ankommen. Ein bestätigter Klick gehört zur vorigen Patrone.
    const tag=part==='seat'?'':'reload:'+p.who;
    const g=channel(p,p.who===listener.id?4:2,tag,p.who);
    const snap=(...a)=>voice(g,'triangle',...a),rub=(...a)=>voice(g,'noise',...a);
    switch(part){
      case 'start':rub(metal,metal*.36,len,.38);snap(ring,ring*.52,len*.8,.145);break;
      case 'eject':rub(metal*.54,metal*1.5,len*1.3,.27);snap(ring,198,len,.079);break;
      case 'lift':rub(metal*.32,metal,len,.17);break;
      case 'lock':snap(ring*1.46,ring*.46,.074,.22);rub(metal*1.35,690,.126,.37);break;
      case 'bolt':rub(800,metal,len,.32);snap(ring*.83,193,len*.63,.12);break;
      case 'seat':snap(ring*1.08,ring*.35,.114,.25);rub(metal*1.41,310,len,.48);break;
    }
  }
  function cancel(id,cycle=false){
    loading.delete(id);
    for(const g of groups)if(g.tag==='reload:'+id||cycle&&g.tag==='cycle:'+id)drop(g);
  }
  function phases(p,r){
    if(r.k==='pump'||r.k==='auto'){
      if(r.last<.54&&p.reload>=.54)clickPart(r.origin,r.k,'lift');
    }else{
      const hands=r.k==='dual'?2:1;
      for(let i=0;i<hands;i++)for(const [phase,name] of magazine){
        const threshold=(i+phase)/hands;
        if(r.last<threshold&&p.reload>=threshold)clickPart(r.origin,r.k,name);
      }
    }
    r.last=p.reload;
  }
  const magazine=[[.15,'eject'],[.42,'lift'],[.7,'lock'],[.78,'bolt']];
  function reloads(s){
    for(const p of s.heroes||[]){
      const r=loading.get(p.id);
      if(p.dead||p.pinned!=null||p.down&&p.slot!==2||r&&p.weapon!==r.k){cancel(p.id,true);continue;}
      if(!r){
        // Nach Rückkehr in eine laufende Animation nur künftige Phasen hören.
        if(p.reload)loading.set(p.id,{origin:{...p,who:p.id},k:p.weapon,last:p.reload});
        continue;
      }
      if(!p.reload){
        cancel(p.id);
        continue;
      }
      phases(p,r);
    }
  }
  function gunshot(e){
    const [h,f,t]=bang[e.weapon]||bang.pistol;
    const g=channel(e,e.who===listener.id?3:2);
    if(!g)return;
    voice(g,'sine',h*1.6,38,t*.77,.76);
    voice(g,'noise',f,270,t,.86);voice(g,'noise',9700,1100,.075,.4);
    voice(g,'triangle',h*3,h*.41,t*.44,.21);
    const c=channel(e,2,'cycle:'+e.who,e.who);
    if(e.weapon==='pump'){
      voice(c,'noise',790,3100,.18,.31,.11);
      voice(c,'triangle',535,187,.1,.17,.255);
      voice(c,'noise',2470,430,.17,.36,.32);
    }else if(e.weapon==='turret'){
      voice(c,'triangle',320,76,.39,.097,.012);
    }else{
      voice(c,'noise',f*.9,f*1.65,.08,.16,e.weapon==='auto'?.036:.024);
      voice(c,'triangle',h*3,h,.095,.13,.065);
    }
  }
  // Nur beim Greifen und Ziehen raschelt Stoff. Nach einer Rückkehr bleibt
  // die bereits verstrichene Phase stumm, auch bei einem anderen Helfer.
  function aidSounds(s){
    for(const p of s.heroes||[]){
      const r=aiding.get(p.id),heal=p.useKind==='heal';
      const active=p.progress>0&&p.aidTarget!=null&&(heal||p.useKind==='revive');
      if(!active||!r||r.kind!==p.useKind||r.target!==p.aidTarget||r.last>p.progress){
        if(r){slowDown(r.sound,.018);aiding.delete(p.id);}
        if(active)aiding.set(p.id,{kind:p.useKind,target:p.aidTarget,last:p.progress});
        continue;
      }
      const pull=p.progress>=.7,at=pull?.7:.14;
      if(r.last<at&&p.progress>=at&&p.progress-at<.1){
        r.sound=channel(p,2,'aid',p.id);
        voice(r.sound,'noise',heal?3440:1240,heal?1160:420,pull?.24:.18,heal?.22:.18,0,[.031,.34]);
      }
      r.last=p.progress;
    }
  }
  const urgency={depart:10,grab:9,help:9,alarm:8,warning:8,marked:7,fallen:7,
    boarding:6,action:6,defend:5,brake:5,approach:5,move:4,rescue:4,revived:4};
  function queueLine(e){
    if(!level('voices'))return;
    const id=e.speaker??e.who;
    if(!Number.isInteger(id)||id<0||id>3)return;
    const rank=urgency[e.reason]??3;
    const key=e.reason==='warning'?'warning:'+e.enemy:id+':'+e.reason;
    if(repeated.get(key)>now)return;
    if(!waiting||waiting.rank<rank||waiting.until<now){
      waiting={e,id,key,rank,until:now+(rank>=8?.55:.32)};
    }
  }
  function speak(chapter){
    if(!waiting)return;
    const {e,id,key,rank,until}=waiting;
    if(!level('voices')||now>until){waiting=null;return;}
    if(line && groups.has(line.group)){
      if(line.rank>=rank)return;
      // Ein Notruf verdrängt eine laufende Durchsage mit kurzer Ausblendung.
      line.level.gain.setTargetAtTime(0,now,.008);
      line.group.end=now+.035;
    }
    waiting=null;
    const clip=getVoice(e,chapter);
    if(!clip)return;
    const at=actors.get(id)||e;
    const group=channel(at,10,'speech',id);
    if(!group)return;
    const source=ctx.createBufferSource(),volume=gainTo(group.input,rank>=8?1.23:1.12);
    source.buffer=clip;source.connect(volume);
    group.parts.push(source);count++;
    group.end=now+clip.duration+.012;
    source.start(now);
    line={group,level:volume,rank};
    repeated.set(key,now+(e.reason==='warning'?4.2:rank>=8?1.25:2.3));
    duck(group.end+.08);
  }
  // Motor, Wind und mechanische Akzente folgen derselben absoluten Pose
  // wie die Fahrzeuge. Beim Wiedereinstieg startet nur der laufende Antrieb.
  function startMotor(pos,portal){
    const g=channel(pos,3.8,'motor',null,false,portal);
    if(!g)return null;
    if(count+4>sourceLimit){drop(g);return null;}
    g.end=Infinity;
    const train=pos.kind==='train',heli=pos.kind==='heli';
    const gain=gainTo(g.input,.74);
    const pulse=ctx.createOscillator(),depth=gainTo(gain.gain,heli?.58:train?.23:.12);
    pulse.type=heli?'triangle':'sine';pulse.connect(depth);pulse.start();
    g.parts.push(pulse);count++;
    function layer(type,amplitude){
      const src=type==='wind'?ctx.createBufferSource():ctx.createOscillator();
      const node=gainTo(gain,amplitude);
      let hz;
      if(type==='wind'){
        const filter=ctx.createBiquadFilter();
        filter.type='bandpass';filter.Q.value=heli?.78:1.6;hz=filter.frequency;
        src.buffer=noise;src.loop=true;src.connect(filter);filter.connect(node);
      }else{
        src.type=type;hz=src.frequency;src.connect(node);
      }
      src.start();g.parts.push(src);count++;
      return hz;
    }
    return {g,pulse:pulse.frequency,gain:gain.gain,first:true,
      rumble:layer(train?'sawtooth':'triangle',heli?.34:train?.21:.12),
      air:layer('wind',heli?.71:train?.51:.28),drive:layer('sine',heli?.085:train?.098:.064)};
  }
  function vehicle(s,map){
    const v=s.rescue && L4.rescuePose?.(map,s);
    if(!v?.visible || !settings.effects){
      if(motor)drop(motor.g);
      motor=null;return;
    }
    if(!motor||!groups.has(motor.g))motor=startMotor(v,map.exit);
    if(!motor)return;
    const m=motor,train=v.kind==='train',heli=v.kind==='heli',speed=clamp(v.speed,0,1);
    m.g.pos=v;
    set(m.pulse,heli?13.2+speed*3.2:train?3.5+speed*6:1.7+speed*4,m.first);
    set(m.rumble,heli?62+speed*9:train?42+speed*23:78+speed*64,m.first);
    set(m.drive,heli?547+speed*116:train?102+speed*143:238+speed*230,m.first);
    set(m.air,heli?423+speed*350:train?183+speed*720:725+speed*410,m.first);
    set(m.gain,heli?.83+speed*.16:train?.57+speed*.43:.25+speed*.75,m.first);
    if(m.previous?.left>1.55 && v.left<=1.55 && v.phase==='approach'){
      const g=channel(v,4,'brakes',null,false,map.exit);
      if(train){
        voice(g,'noise',3430,490,1.41,.92,0,[.13,.25]);
        voice(g,'triangle',1096,232,1.13,.16,.08,[.12,.19]);
      }else if(heli){
        voice(g,'noise',710,110,1.85,1.16,0,[.19,.36]);
        voice(g,'sine',87,38,.49,.61,.67);
      }else{
        voice(g,'triangle',395,213,.82,.21,0,[.07,.15]);
        voice(g,'noise',1400,77,1.1,.42,.1);
      }
    }
    m.first=false;m.previous=v;
  }
  function vehicleCue(e){
    if(e.phase!=='boarding'&&e.phase!=='depart')return;
    const g=channel(e,4.2),depart=e.phase==='depart';
    const train=e.vehicle==='train',heli=e.vehicle==='heli';
    if(heli){
      voice(g,'noise',740,210,.63,.32);
      voice(g,'sine',91,39,.29,.31,.19);
    }else if(train){
      voice(g,'triangle',depart?294:220,depart?284:215,.84,.16,.08,[.054,.35]);
      voice(g,'triangle',depart?370:277,depart?367:276,.78,.103,.12,[.039,.42]);
      voice(g,'noise',2700,304,.68,.33);
    }else{
      voice(g,'sine',depart?659:494,depart?659:494,.55,.15);
      voice(g,'sine',depart?494:659,depart?494:659,.74,.14,.19);
    }
    if(depart){
      voice(g,'noise',510,1370,.7,.25,.025,[.022,.39]);
      voice(g,'sine',192,61,.2,.4,.77);
    }
  }
  // Die kurzen, einmaligen Anläufe und Anschläge stammen aus dem
  // Ereignispuffer. Das laufende Getriebe folgt dem Zustand. So setzt ein
  // zurückgekehrter Client im Betrieb ein, ohne den Start zu wiederholen.
  function mechanism(e,map,s){
    const t=map.tasks?.[e.stage]||map.tasks?.find(a=>Math.hypot(a.x-e.x,a.z-e.z)<.35);
    if(!t&&e.kind==='door'&&s.rescue?.phase==='boarding')return;
    const start=e.kind==='task',relay=e.kind==='relay';
    const mode=t?.relay?.mode;
    const changed=s.relay?.done||start&&e.duration<t?.seconds;
    const kind=!relay&&changed&&['manual','fuse'].includes(mode)?mode:e.taskKind||t?.kind||'safe';
    const g=channel(e,relay?4.7:4.3,e.kind+':'+kind);
    if(!g)return;
    const hit=(f,length,gain,delay=0)=>voice(g,'triangle',f,f*.59,length,gain,delay);
    const air=(f,to,length,gain,delay=0)=>voice(g,'noise',f,to,length,gain,delay);
    const bell=(f,length,gain,delay=0)=>voice(g,'sine',f,f*.998,length,gain,delay);
    if(relay){
      const on=e.active!==false;
      air(3200,420,.15,.38);hit(on?510:353,.112,.15,.04);
      if(kind==='bridge'||kind==='vent'){
        air(618,132,.39,.37,.091);hit(kind==='bridge'?169:277,.29,.22,.15);
      }else{
        bell(on?784:524,.195,.09,.072);
        bell(on?1047:392,.186,.062,.184);
      }
      return;
    }
    switch(kind){
      case 'manual':
        // Der Notzug lässt die Lüftung aus. Nur Kette und Schloss reagieren.
        if(start){air(2730,533,.54,.39);hit(573,.18,.157,.21);hit(428,.25,.14,.38);}
        else{air(1380,256,.48,.44);hit(181,.41,.27,.02);hit(493,.19,.16,.17);}
        break;
      case 'fuse':
        air(1200,423,.105,.074);hit(start?216:451,.12,.068,.048);break;
      case 'shutter':
        if(start){
          hit(381,.18,.23);air(3780,317,.27,.57,.046);
          hit(218,.21,.24,.135);air(372,964,.57,.47,.17);
          voice(g,'sawtooth',47,97,.61,.106,.21,[.12,.37]);
        }else{
          hit(215,.27,.28);air(1620,127,.49,.58);
          hit(105,.47,.37,.085);hit(372,.19,.115,.19);air(1460,513,.18,.27,.214);
        }break;
      case 'lift':
        if(start){
          air(2740,476,.15,.23);hit(235,.14,.18,.06);
          voice(g,'sine',72,328,.91,.16,.12,[.15,.51]);
          voice(g,'noise',240,1160,.82,.39,.11,[.13,.36]);
        }else{
          bell(831,.87,.19);bell(1664,.38,.067);bell(622,1.02,.173,.259);
          air(1450,390,.72,.49,.35);hit(192,.16,.24,.82);
        }break;
      case 'bridge':
        if(start){
          hit(139,.49,.32);air(2200,122,.51,.51,.025);hit(274,.37,.17,.208);
          voice(g,'triangle',88,45,.93,.29,.29,[.26,.22]);
          voice(g,'noise',179,520,.74,.33,.34,[.14,.37]);
        }else{
          air(764,109,.93,.75);hit(86,.79,.48,.046);
          hit(132,.61,.31,.137);air(3800,840,.5,.31,.186);hit(245,.31,.114,.325);
        }break;
      case 'vent':
        if(start){
          hit(423,.14,.12);air(1303,384,.23,.27);
          voice(g,'noise',132,1240,1.24,.79,.069,[.41,.36]);
          voice(g,'sine',43,221,1.19,.113,.094,[.37,.53]);
        }else{
          voice(g,'noise',1650,149,1.33,.61,0,[.036,.29]);
          voice(g,'sine',212,38,1.16,.13);hit(342,.25,.14,.55);
          air(1720,540,.43,.35,.56);
        }break;
      case 'power':
        if(start){
          hit(316,.13,.22);air(3200,981,.16,.33,.018);hit(153,.22,.23,.116);
          voice(g,'sawtooth',39,100,.83,.13,.143,[.09,.39]);
          air(433,184,.77,.26,.159);
        }else{
          hit(258,.21,.28);air(3340,560,.24,.31,.017);bell(99,.66,.15,.064);
          hit(396,.25,.13,.17);bell(198,.35,.065,.214);
        }break;
      case 'radio':case 'signal':
        air(3250,909,.18,.29);
        bell(kind==='radio'?1050:1510,.15,.082,.059);
        bell(start?941:736,.32,.077,.186);
        if(start)air(1480,2230,.62,.18,.185);
        break;
      case 'gondola':
        hit(202,.28,.23);air(1390,311,.59,.31,.064);
        bell(start?440:587,.55,.089,.172);hit(137,.24,.14,.279);break;
      default:
        // Schwere, von Hand geschlossene Schutzraumtür.
        air(1720,179,.46,.45);hit(109,.34,.43,.031);
        hit(325,.178,.15,.136);air(2260,518,.24,.28,.2);
    }
  }
  // Grundton, Frequenz des Motorgeräuschs, Drehzahl der Modulation,
  // Modulationstiefe, Ton- und Luftpegel sowie periodische Akzente.
  const drives={
    shutter:[82,761,8.3,.58,.085,.28,.47],
    lift:[173,423,2.3,.17,.079,.147,1.82],
    bridge:[51,237,3.7,.49,.125,.29,.81],
    power:[99.6,165,7.1,.27,.056,.23,2.15],
    vent:[188,894,15.4,.23,.038,.56,1.63],
    gondola:[75,526,4.2,.34,.049,.123,1.36]
  };
  function spinning(pos,kind){
    const g=channel(pos,3.32,'drive:'+kind);
    if(!g)return null;
    if(count+3>sourceLimit){drop(g);return null;}
    const [base,hz,beat,depth,tone,hiss]=drives[kind];
    const gain=gainTo(g.input,0),pulse=gainTo(gain);
    const rotor=ctx.createOscillator(),lfo=ctx.createOscillator(),whirr=ctx.createBufferSource();
    const filter=ctx.createBiquadFilter();
    rotor.type=kind==='power'?'sawtooth':kind==='lift'||kind==='vent'?'sine':'triangle';
    rotor.frequency.value=base;rotor.connect(gainTo(pulse,tone));
    filter.type='bandpass';filter.Q.value=kind==='vent'?.54:1.46;
    filter.frequency.value=hz;whirr.buffer=noise;whirr.loop=true;
    whirr.connect(filter);filter.connect(gainTo(pulse,hiss));
    lfo.frequency.value=beat;lfo.connect(gainTo(pulse.gain,depth));
    for(const node of [rotor,whirr,lfo]){node.start();g.parts.push(node);count++;}
    g.end=Infinity;
    return {g,rotor:rotor.frequency,lfo:lfo.frequency,filter:filter.frequency,gain:gain.gain,beat:-1};
  }
  function slowDown(g,fadeTime){
    if(!g||!groups.has(g)||g.fading)return;
    g.fading=true;g.rank=-1;
    g.input.gain.setTargetAtTime(0,now,fadeTime/5);
    g.end=Math.min(g.end,now+fadeTime);
    for(const part of g.parts)part.stop(g.end);
  }
  function machinery(s,map){
    const task=s.defend>0&&map.tasks?.[s.stage],mode=task?.relay?.mode;
    const changed=s.relay?.done&&s.relay.stage===s.stage;
    const kind=changed&&(mode==='manual'||mode==='fuse')?mode:task?.kind;
    const running=settings.effects>0&&task&&s.rescue?.phase!=='depart'&&
      Math.hypot(task.x-listener.x,task.z-listener.z)<49;
    if(machine&&(!running||machine.stage!==s.stage||machine.kind!==kind)){
      slowDown(machine.g,.21);machine=null;
    }
    if(!running)return;
    const {x,z}=kind==='manual'?task.relay:task;
    const pos={x,z,y:map.floor?.(x,z)||0};
    const t=Math.max(0,(task.seconds||s.defend)-s.defend);
    if(kind==='manual'){
      if(!machine)machine={kind,stage:s.stage,next:s.time+.43};
      if(s.time>=machine.next){
        machine.next=s.time+.59;
        const g=channel(pos,2.12,'gear:manual');
        voice(g,'noise',1940,345,.26,.183);voice(g,'triangle',451,198,.109,.062,.071);
        voice(g,'triangle',412,181,.095,.049,.163);
      }
      return;
    }
    if(kind==='radio'||kind==='signal'){
      // Ein leises Rücksignal, während die Rettung noch nicht unterwegs ist.
      if(!machine)machine={kind,stage:s.stage,next:s.time+2.5};
      if(s.time>=machine.next&&s.rescue?.phase!=='approach'){
        machine.next=s.time+(kind==='radio'?5.82:4.64);
        const g=channel(pos,1.6,'beacon:'+kind);
        if(kind==='radio')voice(g,'noise',1860,760,.31,.14);
        voice(g,'sine',kind==='radio'?913:1215,923,.18,.043,.028);
      }
      return;
    }
    const spec=drives[kind];
    if(!spec)return;
    if(!machine||!groups.has(machine.g)){
      machine=spinning(pos,kind);
      if(!machine)return;
      machine.stage=s.stage;machine.kind=kind;
    }
    const [hz,frequency,speed,,,,interval]=spec;
    const ramp=clamp(t/(kind==='vent'?1.51:.78),0,1),brake=clamp(s.defend/.71,0,1);
    const held=mode==='winch'&&s.relay&&!changed&&s.defend<=8.01;
    const speedup=changed&&mode==='express'?1.38:1;
    const rate=held?.43:(.46+.54*ramp)*(.72+.28*brake)*(1+.018*Math.sin(t*5.16))*speedup;
    const power=held?.13:(.23+.77*ramp)*(.52+.48*brake);
    machine.gain.setTargetAtTime(power,now,.082);
    machine.rotor.setTargetAtTime(hz*rate,now,.058);
    machine.filter.setTargetAtTime(frequency*(.63+.37*rate),now,.069);
    machine.lfo.setTargetAtTime(speed*rate,now,.062);
    const beat=Math.floor(t/interval);
    if(!held&&machine.beat!==beat&&machine.beat>=0&&brake>.4){
      const g=channel(pos,2.15,'gear:'+kind);
      if(kind==='shutter'||kind==='bridge'){
        const heavy=kind==='bridge';
        voice(g,'noise',heavy?928:2140,315,.18,heavy?.34:.25);
        voice(g,'triangle',heavy?193:451,83,.218,.112,heavy?.079:.041);
      }else if(kind==='vent'){
        voice(g,'noise',618,1790,.67,.19,0,[.18,.23]);
      }else if(kind==='power'){
        voice(g,'noise',372,188,.26,.23);voice(g,'triangle',137,63,.14,.041,.046);
      }else{
        voice(g,'noise',1870,542,.34,.165);voice(g,'sine',684,343,.24,.037,.068);
      }
    }
    machine.beat=beat;
  }
  function street(s,p,kind,inside){
    const quiet=!inside&&s.intensity<.30&&!s.alarm&&!s.defend&&!s.boss&&
      ['avenue','lane','market','street','square','suburb','roundabout','petrol','hospital'].includes(kind);
    if(distant&&!groups.has(distant))distant=null;
    if(distant&&(!quiet||!settings.effects)){
      slowDown(distant,.48);distant=null;
    }
    if(!quiet||!settings.effects||distant||s.time<5.6||s.time<nextSiren||now<duckUntil)return;
    const side=(s.level+Math.floor(s.time/33))%2?-1:1;
    const pos={x:p.x+side*23,z:p.z-21,y:(p.y||0)+4};
    const g=channel(pos,.66,'siren');
    if(!g)return;
    distant=g;nextSiren=s.time+39+(s.level%4)*5.3;
    // Zwei lange, versetzt ausklingende Wellen unter dem lokalen Alarm.
    voice(g,'sine',427,693,1.74,.148,0,[.41,.57]);
    voice(g,'sine',692,391,2.04,.123,1.37,[.29,.41]);
    voice(g,'triangle',853,1324,1.64,.027,.09,[.49,.4]);
    voice(g,'sine',412,622,1.42,.086,3.21,[.43,.51]);
    voice(g,'sine',618,383,1.58,.072,4.29,[.32,.44]);
  }
  // Der Sensor und der auslaufende Ventilator verwenden kurze, rein lokal
  // erzeugte Puffer. Die Spielzeit bestimmt die Leseposition. Es gibt keine
  // eigene Alarmuhr, keine nachträglich zugestellte Folge von Pieptönen.
  const incidentClips=new Map();
  function incidentClip(key){
    if(incidentClips.has(key))return incidentClips.get(key);
    const rate=24000,pi=Math.PI,tau=2*pi;
    const seconds=key==='alarm:warning'?3:key==='blackout:warning'?2:1;
    const clip=ctx.createBuffer(1,rate*seconds,rate),data=clip.getChannelData(0);
    let phase=0,seed=1127,wind=0;
    for(let i=0;i<data.length;i++){
      const t=i/rate;
      if(key==='alarm:warning'){
        // Enger werdende Doppelimpulse, klar vom Fahrzeugalarm getrennt.
        const k=(t*1.08+t*t*.53)%1;
        const second=k>.32,beat=second?k-.32:k;
        const env=beat>=.21?0:Math.min(1,beat*54)*Math.pow(1-beat/.21,1.8);
        const f=second?1625:1240;
        data[i]=env*(.49*Math.sin(tau*t*f)+.11*Math.sin(tau*t*f*2));
      }else if(key==='alarm:active'){
        // Zwei versetzte Hörner. Die kurze Pause am Tonsprung und der
        // weiche Einsatz dämpfen die Spitzen der Sirene bei Nahkontakt.
        const t2=(t*2)%1,f=t<.5?482:639;
        const gate=Math.min(1,t2*17,(1-t2)*8);
        const a=tau*f*t+.38*Math.sin(tau*t*5);
        data[i]=gate*(.147*Math.sin(a)+.061*Math.sin(a*2)+.035*Math.sin(a*3)+.022*Math.sin(a*1.012));
      }else if(key==='blackout:warning'){
        const power=(1-t*.5)**1.48;
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        wind=wind*.84+(seed/2147483648-1)*.16;
        phase+=tau*(28+143*power)/rate;
        data[i]=Math.min(1,t*46)*Math.sqrt(power)*(.17*Math.sin(phase)+
          .064*Math.sin(2.03*phase)+wind*(.74+.3*Math.cos(phase/6)));
      }else{
        data[i]=(.024*Math.sin(tau*68*t)+.011*Math.sin(tau*272*t)+
          .0047*Math.sin(tau*925*t))*(.86+.14*Math.sin(tau*3*t));
      }
    }
    incidentClips.set(key,clip);return clip;
  }
  function circuitSound(s,map){
    const a=s.incident;
    const active=a&&a.until>s.time&&['warning','active'].includes(a.phase)&&
      s.rescue?.phase!=='depart'&&settings.effects>0;
    const key=active?a.kind+':'+a.phase:'';
    if(electric){
      const drift=now-electric.started-(s.time-electric.at);
      if(!active||key!==electric.key||a.at!==electric.phaseAt||Math.abs(drift)>.165||
        !groups.has(electric.g)||electric.g.end<=now){
        slowDown(electric.g,.041);electric=null;
      }
    }
    if(active&&!electric){
      const alarm=a.kind==='alarm',critical=alarm&&a.phase==='warning';
      const pos={x:a.x,y:map.floor?.(a.x,a.z)||0,z:a.z,eye:alarm?2.04:2.8};
      const g=channel(pos,critical?5.8:alarm?4.8:3.35,'incident:'+key);
      if(g){
        if(count>=sourceLimit){drop(g);return;}
        const clip=incidentClip(key),src=ctx.createBufferSource(),level=gainTo(g.input,0);
        const age=Math.max(0,s.time-a.at),offset=age%clip.duration;
        src.buffer=clip;src.loop=a.phase==='active';
        src.connect(level);
        level.gain.setTargetAtTime(1,now,.006);
        g.end=now+(a.until-s.time);
        src.start(now,offset);src.stop(g.end);
        g.parts.push(src);count++;
        electric={key,g,started:now,at:s.time,phaseAt:a.at};
      }
    }
    if(advance&&(!s.warning||s.time>=s.warning.until||s.warning.kind!==advance.kind||
       !level('infected')||!groups.has(advance.g))){
      slowDown(advance.g,.053);advance=null;
    }
  }
  function circuitClick(e,s){
    const a=s.incident;
    if(!a||e.phase==='skipped'||e.effect!==a.kind||e.phase!==a.phase||Math.abs(a.at-e.time)>.12)return;
    const alarm=e.effect==='alarm',off=e.phase==='cancelled';
    if(e.phase==='active'&&!alarm)return;
    const g=channel(e,4.95,'switch:'+e.effect+':'+e.phase);
    if(!g)return;
    voice(g,'noise',3260,416,.079,.53);
    voice(g,'triangle',440,188,.126,.146,.031);
    if(alarm){
      if(off){
        voice(g,'sine',786,786,.15,.17,.06);
        voice(g,'sine',523,523,.24,.168,.162);
      }else if(e.phase==='done')voice(g,'noise',810,212,.32,.31,.073);
      return;
    }
    const starts=e.phase==='warning';
    voice(g,'noise',starts?1420:524,starts?204:2140,.246,.46,.089);
    voice(g,'triangle',starts?116:67,starts?44:133,.39,.27,.084);
    if(!starts){
      voice(g,'noise',148,732,.84,.56,.16,[.21,.39]);
      voice(g,'sine',46,169,.88,.123,.126,[.29,.37]);
    }
  }
  function approach(e,s){
    if(e.effect!==s.warning?.kind||s.time>=e.until||Math.abs(e.until-s.warning.until)>.1)return;
    const ambush=e.effect==='ambush';
    const g=channel(e,7.1,'infected:'+e.effect);
    if(!g)return;
    if(advance)slowDown(advance.g,.03);
    advance={g,kind:e.effect};
    // Gehetzte, versetzte Schritte. Im Innenraum stürzt ein Metallteil
    // um, auf der Flanke gibt es einen zweiten, weiter laufenden Tritt.
    voice(g,'noise',ambush?2140:1060,186,.29,.64);
    voice(g,'sine',157,59,.17,.39,.036);
    voice(g,'noise',873,371,.39,.51,ambush?.283:.173);
    voice(g,'triangle',ambush?847:184,ambush?593:57,ambush?.51:.21,ambush?.146:.23,ambush?.31:.207);
    voice(g,'noise',ambush?3130:1570,ambush?328:187,.46,ambush?.69:.57,ambush?.42:.382);
    voice(g,'triangle',ambush?527:144,ambush?209:61,.267,.154,ambush?.543:.674);
  }
  function play(e,map,s){
    switch(e.kind){
      case 'scene':case 'habit':return; // Erst nach den dringenden Warnungen mischen.
      case 'incident':circuitClick(e,s);return;
      case 'approach':approach(e,s);return;
      case 'task':case 'door':case 'relay':mechanism(e,map,s);return;
      case 'shot':gunshot(e);return;
      case 'step':step(e,e.mat);return;
      case 'land':step(e,e.mat,e.impact);return;
      case 'warn':case 'burst':case 'strike':case 'horde':case 'shield':case 'charge':case 'acid':return;
      case 'throw':if(e.weapon==='rock')return;break;
      case 'alarm':alarm={...e,eye:1.8};signal=now;return;
      case 'reload':
        loading.set(e.who,{origin:e,k:e.weapon,last:0});
        clickPart(e,e.weapon,'start');return;
      case 'reloadCancel':cancel(e.who);return;
      case 'reloadSeat':
        loading.delete(e.who);
        clickPart(e,e.weapon,'seat');return;
      case 'switch':case 'down':case 'dead':cancel(e.who,true);break;
      case 'grab':
        cancel(e.target,true);
        if(e.enemy)return;
        break;
      case 'say':queueLine(e);return;
      case 'rescue':vehicleCue(e);return;
      case 'victory':case 'loss':return;
    }
    const priority=importance[e.kind]??1;
    const g=channel(e,priority);
    if(!g)return;
    const tone=(...a)=>voice(g,'sine',...a),hiss=(...a)=>voice(g,'noise',...a);
    switch(e.kind){
      case 'beep':tone(1390,1260,.09,.23);break;
      case 'explosion':tone(117,25,1.7,1.1);hiss(1700,110,2,1.05);hiss(6200,180,1,.52,.17);break;
      case 'blood':
        hiss(e.zone==='head'?4100:2050,610,.142,.35);tone(176,66,.086,.113);
        hiss(760,249,.14,.2,.045);break;
      case 'hit':{
        const self=e.who===listener.id;
        hiss(530,121,.38,self?.51:.26);tone(127,39,.35,self?.4:.22);
        if(self)tone(71,41,.21,.34,.109);break;
      }
      case 'grab':
        hiss(1660,284,.45,.61);voice(g,'sawtooth',262,102,.42,.12);
        tone(132,83,.34,.31,.094);tone(86,56,.43,.31,.28);break;
      case 'release':
        hiss(632,3150,.24,.42);tone(237,461,.31,.19);tone(545,363,.19,.13,.096);break;
      case 'down':case 'dead':
        // Beim Sturz im Flug kommt der dumpfe Schlag erst vom Bodenkontakt.
        if(e.airborne||actors.get(e.who)?.landedAt===e.time){
          hiss(973,280,.23,.39);break;
        }
        tone(165,42,.94,.4);hiss(973,129,.66,.62);
        tone(63,39,.49,.52,.27);hiss(411,195,.47,.42,.26);break;
      case 'pickup':case 'switch':
        hiss(3300,1180,.13,.32);tone(451,187,.08,.12);hiss(1150,4100,.19,.33,.083);break;
      case 'revive':
        hiss(620,1670,.49,.25);tone(247,330,.31,.16);tone(440,494,.54,.16,.17);break;
      case 'heal':hiss(1800,660,.77,.26);tone(261,329,.35,.12);tone(392,392,.57,.08,.16);break;
      case 'shove':case 'throw':hiss(1650,164,.32,.53);break;
      case 'fire':case 'foam':hiss(2150,560,1.55,.54);break;
      case 'glass':
        for(let i=0;i<4;i++)tone(2100+Math.random()*2420,1000,.42,.1,i*.036);
        hiss(9200,3800,.7,.52);break;
      case 'impact':hiss(3400,400,.12,.13);if(['steel','metal'].includes(e.mat))tone(1429,980,.33,.14);break;
      default:drop(g);
    }
  }
  const importance={grab:8,down:8,dead:7,release:7,revive:7,hit:6,beep:5,
    explosion:4,heal:4,blood:3,door:3,impact:0};
  function ambience(s,p,map,{kind,inside}){
    wind.gain.setTargetAtTime((inside?.08:.27)*(1+.23*Math.sin(now*1.7)),now,.34);
    roof.gain.setTargetAtTime(s.level>=8?.008:inside?.021:.046,now,.33);
    const leaving=s.rescue?.phase==='depart';
    if(!leaving&&s.alarm>0&&now>=signal){
      if(!alarm){
        const item=map.items?.find(a=>a.kind==='alarm');
        if(item)alarm={...item,y:map.floor?.(item.x,item.z)||0,eye:1.8};
      }
      if(alarm){
        const g=channel(alarm,5);
        voice(g,'square',820,940,.34,.093);voice(g,'sine',1190,1190,.31,.19);
        signal=now+.51;
      }
    }else if(!s.alarm)alarm=null;
    if(!leaving&&(p.down||p.hp+p.temp<30)&&now>=nextBreath){
      const g=channel(null,4);
      voice(g,'noise',610,1090,.77,.35);voice(g,'sine',85,41,.18,.57);
      voice(g,'sine',79,38,.16,.51,.19);
      nextBreath=now+(p.down?.65:1.05);
    }
    if(settings.music>0)conduct(s,now);
  }
  function tick(s,p,map,events,visible){
    if(!ctx||paused)return;
    connect();now=ctx.currentTime;
    listener=p;sight=visible;
    const env=surroundings(map,p);
    if(space!==env.space){
      for(const lane of Object.values(lanes))lane.shape(env.space,!space);
      space=env.space;
    }
    actors.clear();
    scenery?.move(s,p,map);
    for(const a of s.heroes||[])actors.set(a.id,a);
    for(const a of s.enemies||[])actors.set(a.id,a);
    for(const g of groups){
      if(g.end<=now)drop(g);
      else if(g.pan&&!g.fading&&now>=g.nextPan)locate(g);
    }
    if(duckUntil&&now>=duckUntil){
      for(const lane of [lanes.effects,lanes.infected])lane.soft.gain.setTargetAtTime(1,now,.105);
      scoreMix.gain.setTargetAtTime(1,now,.24);
      duckUntil=0;
    }
    const accepted=[];
    for(const e of events){
      if(e.id!=null){
        if(e.id<=lastEvent)continue;
        lastEvent=e.id;
      }
      if(s.time-e.time>.45)continue;
      accepted.push(e);
      play(e,map,s);
    }
    speak(s.level);
    if(s.rescue?.phase!=='depart'){
      reloads(s);aidSounds(s);
      if(level('infected'))infected.tick(s,p,map,accepted);
      else{fade();infected.clear();}
    }else{fade();infected.clear();}
    circuitSound(s,map);
    machinery(s,map);
    street(s,p,env.kind,env.inside);
    scenery?.tick(s,p,map,accepted,level('effects'),now<duckUntil||!!distant||!!machine||!!line);
    vehicle(s,map);
    ambience(s,p,map,env);
  }
  function click(){
    if(!master||paused)return;
    now=ctx.currentTime;
    voice(channel(null,1),'noise',1800,280,.12,.18);
  }
  function preview(enemy,cue='call',attackKind,duration){
    reset();init();
    if(!master||!level('infected'))return;
    now=ctx.currentTime;
    infected.preview(enemy,cue,attackKind,duration,samples++);
  }
  function previewVoice(id=0,reason='help',enemy='springer',chapter=0){
    reset();init();
    if(!master||!level('voices'))return;
    now=ctx.currentTime;
    queueLine({kind:'say',who:id,speaker:id,reason,enemy,x:0,y:0,z:0});
    speak(chapter);
  }
  return {init,mix,tick,stop,reset,click,preview,previewVoice};
};
