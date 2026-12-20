"""Deterministische A/B-Signale und zeitabhängige Web-Audio-Prüfungen in Chrome."""
import base64
import json
import os
from pathlib import Path
from random import SystemRandom
import wave

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

# Der gleiche Zufallsstrom verhindert, dass zwei identische Geräusche allein
# wegen der zufälligen Position im Rauschpuffer verschieden gemessen werden.
# Die bisherigen acht Paarungen und die JSON-Schlüssel bleiben vergleichbar.
MEASURE = """async saveSamples => {
  const RATE=48000;
  const buffers={}, observations={};
  const render = async (name, frames, setup={}) => {
    const AC = window.AudioContext, random = Math.random;
    const ctx = new OfflineAudioContext(2, RATE * 2, RATE);
    const freeze=ctx.suspend.bind(ctx), resume=ctx.resume.bind(ctx);
    Object.defineProperty(ctx, 'state', {get: () => 'running'});
    // Echtzeit-suspend() pausiert den Audiotakt. Im Offline-Renderer läuft er
    // weiter, um liegengebliebene Stimmen nach stop()/init() hörbar zu machen.
    ctx.suspend=async()=>{};
    window.AudioContext = function () { return ctx; };
    let seed = 27183;
    Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    let serial=0, sightCalls=0;
    const sources=[],utterances=[],steps=[];
    const infected=L4.infected;
    let active=null,maxGroups=0,maxCount=0;
    // Nur im Test die Grenzen des echten Mischers mitführen, auch bei
    // zeitversetzten Spritzern oder einem bereits geplanten Nachatmen.
    const monitored=eval('('+L4.sound.toString().replace('groups.add(g);',
      'groups.add(g);maxGroups=Math.max(maxGroups,groups.size);')
      .replaceAll('count++;','count++;maxCount=Math.max(maxCount,count);')+')');
    L4.infected=(context,bus)=>infected(context,{...bus,
      step:(e,...args)=>{steps.push([ctx.currentTime,e.id]);return bus.step(e,...args);},
      emit:(e,clip,spec)=>{
        const data=clip.getChannelData(0);
        const power=(a,b)=>{
          let sum=0;
          for(let j=Math.round(a*clip.sampleRate);j<Math.round(b*clip.sampleRate);j++)sum+=data[j]**2;
          return Math.sqrt(sum/((b-a)*clip.sampleRate));
        };
        active={...spec,at:ctx.currentTime,x:e.x,z:e.z,seconds:clip.duration,
          start:data.findIndex(x=>Math.abs(x)>.007)/clip.sampleRate,amp:power(0,clip.duration)};
        if(spec.tag==='wind'&&Math.abs(clip.duration/spec.rate-.46)<.001){
          active.syllables=[power(.01,.17),power(.175,.187),power(.2,.45)];
        }
        const started=bus.emit(e,clip,spec);
        if(started)utterances.push(active);
        active=null;return started;
      }
    });
    for(const key of ['createBufferSource','createOscillator']){
      const make=ctx[key].bind(ctx);
      ctx[key]=()=>{
        const source=make(),start=source.start.bind(source),stop=source.stop.bind(source);
        const times={a:Infinity,b:Infinity,phrase:active};
        if(key==='createOscillator'){
          const set=source.frequency.setValueAtTime.bind(source.frequency);
          source.frequency.setValueAtTime=(value,t)=>{times.hz=value;return set(value,t);};
        }
        source.start=(when,...args)=>{
          times.a=when??ctx.currentTime;
          sources.push(times);
          start(when,...args);
        };
        source.stop=when=>{times.b=Math.min(times.b,when??ctx.currentTime);stop(when);};
        return source;
      };
    }
    try {
      const options={effects:setup.effects??67,music:0};
      const audio=monitored(options);audio.init();
      const listener={id:0,x:0,y:0,z:0,yaw:0,hp:100,temp:0,slot:1,weapon:'uzi',reload:0};
      const state={level:10,alarm:0,boss:false,intensity:0,time:0,enemies:[]};
      const map={indoor:()=>state.inside??true,surface:()=>setup.mat||'tile'};
      let open=!setup.wall;
      const run=step=>{
        const {at=0,list=[],hero={},change={},action=null}=step;
        if(action==='reset')audio.reset();
        if(action==='pause'){audio.stop();audio.init();}
        if(action==='stop'){audio.stop();return;}
        if(action==='open')open=true;
        if(action==='mute'){options.effects=0;audio.mix();}
        if(action==='preview'){audio.preview(...step.args);return;}
        Object.assign(listener,hero);
        Object.assign(state,change,{time:at});
        if(setup.hero)state.heroes=[listener];
        const events=list.map(e=>({id:++serial,time:at,x:0,y:0,z:0,who:0,...e}));
        audio.tick(state,listener,map,events,(a,b)=>{sightCalls++;return open;});
      };
      run(frames[0]);
      const pending=frames.slice(1).map(step=>freeze(step.at).then(()=>{
        run(step);return resume();
      }));
      const result=await ctx.startRendering();
      await Promise.all(pending);
      buffers[name]=result;
      const count=Math.max(0,...sources.map(t=>sources.filter(q=>q.a<=t.a&&q.b>t.a).length));
      const calls=sources.filter(t=>t.phrase?.tag==='wind');
      observations[name]={sightCalls,overlap:count,started:sources.length,
        steps,utterances,maxGroups,maxCount,warningDurations:calls.map(t=>t.b-t.a)};
    } finally {
      window.AudioContext = AC;
      L4.infected=infected;
      Math.random = random;
    }
  };
  const warn = {kind:'warn',enemy:'springer',who:8};
  const cases = {
    leer: null, vorne: {...warn, z: -5}, hinten: {...warn, z: 5},
    links: {...warn, x: -5}, rechts: {...warn, x: 5},
    getroffen: {kind: 'hit', source: 8}, treffer: {kind: 'blood', target: 8, zone: 'body'},
    griff: {kind: 'grab', target: 0, who: 8, enemy: 'springer'}, boden: {kind: 'down'},
    uzi: {kind: 'reload', weapon: 'uzi'}, flinte: {kind: 'reload', weapon: 'pump'},
    mini: {kind: 'reload', weapon: 'mini'}, ruf: {kind: 'say', text: 'Ted: Springer!', who: 3, speaker:3, reason:'warning', enemy:'springer'}
  };
  for (const [key,event] of Object.entries(cases))await render(key,[{list:event?[event]:[]}]);
  function rms(a,b='leer',from=0,to=2,channel=null,derivative=false) {
    let sum=0,n=0;
    for (const c of channel===null?[0,1]:[channel]) {
      const x=buffers[a].getChannelData(c),y=b?buffers[b].getChannelData(c):null;
      let prev=0;
      for(let i=Math.round(from*RATE);i<Math.round(to*RATE);i++){
        const value=x[i]-(y?y[i]:0);
        sum+=(derivative?value-prev:value)**2;prev=value;n++;
      }
    }
    const result=Math.sqrt(sum/n);
    if(!Number.isFinite(result))throw Error('Ungültiges Audiosignal '+a);
    return result;
  }
  const pairs = [['links','rechts'], ['vorne','hinten'], ['getroffen','treffer'],
    ['getroffen','griff'], ['getroffen','boden'], ['uzi','flinte'], ['uzi','mini'], ['ruf','leer']]
    .map(([a,b])=>({a,b,delta:rms(a,b),signalA:rms(a),signalB:rms(b)}));
  const special=['springer','faenger','blaeh','koloss','trauernde'];
  for(const enemy of special)await render(enemy,[{list:[{...warn,enemy,z:-5}]}]);
  for(const kind of ['release','revive'])await render(kind,[{list:[{kind,who:0,helper:2}]}]);
  await render('wand',[{list:[cases.vorne]}],{wall:true});
  await render('weit',[{list:[{...warn,z:-25}]}]);
  const call={...warn,enemy:'faenger',x:4};
  const turns=[{list:[call]},{at:.123,hero:{yaw:Math.PI}},{at:.27}];
  await render('drehung',turns);
  await render('offen',[{list:[call]},{at:.123,action:'open'},{at:.27}],{wall:true});
  await render('geschlossen',[{list:[call]},{at:.123},{at:.27}],{wall:true});
  await render('alarmLinks',[{list:[{kind:'alarm',x:-4}],change:{alarm:11}},{at:.54}]);
  await render('alarmRechts',[{list:[{kind:'alarm',x:4}],change:{alarm:11}},{at:.54}]);
  await render('allein',[{list:[call]},{at:.12}]);
  await render('doppelt',[{list:[call]},{at:.12,list:[{...call,id:1,time:0}]}]);
  await render('veraltet',[{at:2,list:[{...call,id:9,time:.1}]}]);
  await render('pause',[{list:[{kind:'shot',weapon:'pump'}]},{at:.09,action:'pause'}]);
  await render('reset',[{list:[{kind:'shot',weapon:'pump'}]},{at:.09,action:'reset'}]);
  await render('pauseLeer',[{},{at:.09,action:'pause'}]);
  await render('resetLeer',[{},{at:.09,action:'reset'}]);
  await render('stopp',[{list:[call]},{at:.09,action:'stop'}]);
  await render('stumm',[{list:[call]},{at:.09,action:'mute'}]);
  const reload={kind:'reload',weapon:'m16',mag:3};
  const begin={list:[reload],hero:{weapon:'m16',reload:.001}};
  const ramp=[begin,{at:.32,hero:{reload:.17}},{at:.91,hero:{reload:.44}},
    {at:1.44,hero:{reload:.71}},{at:1.65,hero:{reload:.81}}];
  await render('magazin',ramp,{hero:true});
  for(const [key,event,hero] of [
    ['abbruch',{kind:'reloadCancel',weapon:'m16'},{reload:0}],
    ['wechsel',{kind:'switch',weapon:'pistol'},{weapon:'pistol',reload:0}],
    ['tot',{kind:'dead'},{dead:true,reload:0}],
    ['gepackt',cases.griff,{pinned:8,reload:0}]
  ]){
    await render(key,[begin,{at:.11,list:[event],hero},{at:.35},{at:.95},{at:1.46},{at:1.67}],{hero:true});
  }
  // Zwei vollständige Patronen, dann ein abgebrochener dritter Einschub.
  const shell={kind:'reload',weapon:'pump'};
  const reloadFrames=[
    {list:[shell],hero:{weapon:'pump',reload:.001,mag:1}},
    {at:.29,hero:{reload:.56}},
    {at:.52,list:[{...shell,kind:'reloadSeat',mag:2},shell],hero:{reload:.001,mag:2}},
    {at:.81,hero:{reload:.56}},
    {at:1.04,list:[{...shell,kind:'reloadSeat',mag:3},shell],hero:{reload:.001,mag:3}},
    {at:1.15,list:[{...shell,kind:'reloadCancel'}],hero:{reload:0}},
    {at:1.57}
  ];
  await render('patronen',reloadFrames,{hero:true});
  await render('ohneSitz',reloadFrames.map(f=>({...f,list:f.list?.filter(e=>e.kind!=='reloadSeat')})),{hero:true});
  // In einem Schritt darf die nächste Patrone abgebrochen werden, während
  // der bestätigte Sitz der vorigen noch zu hören ist.
  const seat={...shell,kind:'reloadSeat',mag:2},cancel={...shell,kind:'reloadCancel'};
  await render('schnell',[{list:[seat,shell,cancel]}]);
  await render('bestaetigt',[{list:[seat]}]);
  // Überlappende Feuersalven, Einschläge und Schritte. Der Spezialruf liegt
  // in der Mitte einer Salve, weitere Schüsse folgen noch in demselben Bild.
  const combat=alert=>Array.from({length:9},(_,i)=>{
    const list=[];
    for(let j=0;j<10;j++){
      list.push({kind:'shot',weapon:'uzi',who:j%4,x:j%2?3:-3,z:-4});
      list.push({kind:'impact',mat:'metal',x:j%2?4:-4,z:-9});
      if(alert&&i===3&&j===4)list.push({...warn,x:-3});
    }
    return {at:i*.09,list};
  });
  await render('feuer',combat(false));
  await render('warnung',combat(true));
  // Echter Simulationslauf mit genau zwei vorgehaltenen Patronen. Der
  // Spielkern selbst liefert die Zeitpunkte ohne synthetische Ereignisse.
  const trace=[];
  for(const hz of [30,60]){
    const game=L4.game({level:0,difficulty:0,humans:[0,1,2,3],seed:914});
    const p=game.state.heroes[0];
    Object.assign(p,{primary:'pump',weapon:'pump',slot:1,loaded:2,mag:2,stock:6,reserve:6});
    let id=0,seq=[];
    for(let n=0;n<hz*1.5;n++){
      game.step(1/hz,{0:{yaw:0,pitch:0,reload:n===0,fire:n===Math.round(hz*1.2)}});
      for(const e of game.state.events)if(e.id>id){
        id=e.id;
        if(e.who===0&&['reload','reloadSeat','reloadCancel','shot'].includes(e.kind))
          seq.push({kind:e.kind,mag:e.mag,time:e.time});
      }
    }
    trace.push({hz,seq});
  }
  const footsteps=speed=>Array.from({length:21},(_,i)=>{
    const at=i*.08;
    return {at,change:{enemies:[{id:8,kind:'common',speed,x:3,y:0,z:-4+speed*at}]}};
  });
  for(const [label,speed,mat] of [['lauf',4,'wood'],['gang',1.5,'wood'],['stahl',4,'steel'],['still',0,'steel']])
    await render(label,footsteps(speed),{mat});
  const contact={kind:'land',impact:6,mat:'steel'};
  for(const [key,patch] of [['aufprall',{}],['weich',{impact:2.3}],['schnee',{mat:'snow'}]]){
    await render(key,[{list:[{...contact,...patch}]}]);
  }
  await render('kontaktStumm',[{list:[contact]}],{effects:0});
  await render('kontaktLeise',[{list:[contact]}],{effects:25});
  await render('leiseLeer',[{}],{effects:25});
  await render('kontaktDoppelt',[{list:[contact,{...contact,id:1}]}]);
  const fall={kind:'down',airborne:true};
  await render('flugTreffer',[{list:[fall]}]);
  await render('kontaktTreffer',[{list:[contact,{kind:'down'}],hero:{landedAt:0}}],{hero:true});
  await render('flugKontakt',[{list:[contact,fall]}]);
  const aid=(at,progress,useKind='revive')=>({at,hero:{aidTarget:progress?1:null,progress,useKind}});
  for(const [name,frames] of [
    ['griffBeginn',[aid(0,.02),aid(.39,.15),aid(.56,.2)]],
    ['griffAbbruch',[aid(0,.02),aid(.39,0),aid(.56,0)]],
    ['verband',[aid(0,.02,'heal'),aid(.39,.15,'heal'),aid(.56,.2,'heal')]],
    ['griffRueckkehr',[aid(0,.9),aid(.12,.94)]],
    ['hochziehen',[aid(0,.62),aid(.32,.72)]]
  ]){
    await render(name,frames,{hero:true});
    // Der Wind reagiert auf jeden Takt. Die Referenz bekommt dieselben Zeitpunkte.
    await render(name+'Leer',frames.map(({at})=>({at})),{hero:true});
  }
  const between=(items,fn)=>Math.min(...items.flatMap((a,i)=>items.slice(i+1).map(b=>fn(a,b))));
  const halo=(a,from,to)=>[0,1].map(c=>rms(a,'leer',from,to,c));
  const brightness=a=>rms(a,'leer',0,.36,null,true)/rms(a,'leer',0,.36);
  const checks={
    frontRms:rms('vorne'),occludedRms:rms('wand'),distanceRms:rms('weit'),
    frontBrightness:brightness('vorne'),occludedBrightness:brightness('wand'),
    openDelta:rms('offen','geschlossen',.15,.38),sightChecks:observations.offen.sightCalls,
    beforeTurn:halo('drehung',.02,.11),afterTurn:halo('drehung',.19,.36),
    alarmLeft:halo('alarmLinks',.02,.27),alarmRight:halo('alarmRechts',.55,.77),
    warningMinDelta:between(special,(a,b)=>rms(a,b,0,.20)),
    dangerMinDelta:between(['getroffen','treffer','griff','boden','release','revive'],(a,b)=>rms(a,b)),
    loadedWarning:rms('warnung','feuer',.29,.55),overlap:observations.warnung.overlap,
    warningDurations:observations.warnung.warningDurations,
    warningSyllables:observations.warnung.utterances.find(x=>x.tag==='wind').syllables,
    duplicate:rms('doppelt','allein'),stale:rms('veraltet'),
    afterStop:rms('stopp',null,.2,2),afterPause:rms('pause','pauseLeer',.13,2),afterReset:rms('reset','resetLeer',.13,2),
    afterMute:rms('stumm',null,.78,2),
    magazine:rms('magazin','leer',1.44,1.87),
    cancelled:['abbruch','wechsel','tot','gepackt'].map(k=>rms(k,'leer',1.44,1.87)),
    seated:[.52,1.04,1.56].map(at=>rms('patronen','ohneSitz',at,at+.096)),
    shellSources:observations.patronen.started-observations.ohneSitz.started,trace,
    simultaneousDelta:rms('schnell','bestaetigt'),simultaneousSignal:rms('schnell'),
    peak:[0,1].reduce((peak,channel)=>buffers.warnung.getChannelData(channel).reduce((a,b)=>Math.max(a,Math.abs(b)),peak),0),
    stepSources:['still','gang','lauf'].map(k=>observations[k].started),
    materialDelta:rms('lauf','stahl'),stepStereo:halo('lauf',.02,1.62),
    landing:{hard:rms('aufprall'),soft:rms('weich'),mat:rms('aufprall','schnee'),
      quiet:rms('kontaktLeise','leiseLeer'),mute:rms('kontaktStumm',null),dup:rms('kontaktDoppelt','aufprall'),
      airborne:rms('flugTreffer','boden'),sameFrame:rms('kontaktTreffer','flugKontakt')},
    aid:{grab:rms('griffBeginn','griffBeginnLeer'),cancel:rms('griffAbbruch','griffAbbruchLeer'),bandage:rms('griffBeginn','verband'),
      rejoin:rms('griffRueckkehr','griffRueckkehrLeer'),pull:rms('hochziehen','hochziehenLeer')}
  };
  // Echte Ausgabepuffer und die Übergänge der lokalen Klangsteuerung
  // gemeinsam prüfen. Ein Ereignis ohne hörbares Signal reicht nicht.
  const mob=(kind,id=40,fields={})=>({id,kind,x:0,y:0,z:-4,speed:0,action:'idle',
      attackKind:null,wind:0,victim:null,dead:false,variant:0,rage:0,...fields});
  const frame=(at,e,list=[],change={})=>({at,list,change:{enemies:Array.isArray(e)?e:[e],...change}});
  const shout=(e,cue)=>({kind:'warn',who:e.id,enemy:e.kind,cue,x:e.x,y:e.y,z:e.z,
      attackKind:e.attackKind,duration:e.windDuration});
  const tags=label=>observations[label].utterances.map(u=>u.tag);
  const first=label=>observations[label].utterances[0];
  const onset=label=>{
    const buf=buffers[label],quiet=buffers.leer;
    const signal=buf.getChannelData(0),base=quiet.getChannelData(0);
    return signal.findIndex((x,i)=>Math.abs(x-base[i])>.0007)/RATE;
  };
  const types=['common',...special], details={};
  for(const kind of types){
    for(const id of [40,41]){
      const e=mob(kind,id);
      await render(kind+id,[frame(0,e,[shout(e,'call')])]);
    }
    details[kind]={a:rms(kind+40),b:rms(kind+41),delta:rms(kind+40,kind+41)};
  }
  const timings=[],timed=[
    ['common','melee'],['springer','leap'],['faenger','pull'],['blaeh','spray'],
    ['koloss','rock'],['koloss','melee'],['trauernde','lunge']
  ];
  const wind=(name,kind,id=40,extra={})=>{
    const duration=L4.attackTimes[name==='koloss'&&kind==='melee'?'smash':kind];
    return mob(name,id,{wind:duration,windAt:0,windDuration:duration,attackKind:kind,action:'wind',...extra});
  };
  for(const [name,attack] of timed){
    const e=wind(name,attack),d=e.wind,call=shout(e,'wind'),label=name+'-'+attack;
    const result={...e,attack:.42,wind:0,action:'attack'};
    let effect={kind:'strike',who:e.id,enemy:name,attackKind:attack,landed:true};
    if(attack==='rock')effect={kind:'throw',who:e.id,weapon:'rock'};
    if(attack==='pull'){effect={kind:'grab',enemy:name,who:e.id,target:0};result.victim=0;}
    if(attack==='spray')effect={kind:'burst',who:e.id,mode:'spray',radius:5.5};
    if(attack==='leap'){result.leap=.001;effect=null;}
    const frames=[frame(0,e,[call]),frame(d/2,{...e,wind:d/2}),frame(d,result,effect?[effect]:[])];
    if(attack==='pull')frames.push(frame(1.34,result),frame(1.47,{...result,victim:null,action:'stun'}));
    if(attack==='leap')frames.push(frame(d+.53,{...result,leap:0}));
    await render(label,frames);
    const stun={...e,wind:0,attackKind:null,action:'stun'};
    await render(label+'-stop',[frames[0],frame(d*.36,stun),frame(d,stun),frame(d+.32,stun)]);
    timings.push({name,attack,at:onset(label),signal:rms(label,'leer',.012,d*.68),
      duration:d,played:tags(label),cancelled:tags(label+'-stop'),
      cut:observations[label+'-stop'].warningDurations[0]});
  }
  for(let profile=0;profile<4;profile++){
    for(const [n,id] of [40,41].entries()){
      const e=mob('common',id,{variant:profile}),key='p'+profile+n;
      await render('alarm'+key,[frame(0,e,[shout(e,'alert')])]);
      await render('atem'+key,[frame(0,e,[shout(e,'call')])]);
      const attack=wind('common','melee',id,{variant:profile});
      await render('angriff'+key,[frame(0,attack,[shout(attack,'wind')])]);
    }
  }
  const profiles=['atem','alarm','angriff'].map(k=>{
    const all=Array.from({length:4},(_,i)=>k+'p'+i);
    return {k,difference:between(all,(a,b)=>rms(a+0,b+0)),variants:Math.min(...all.map(a=>rms(a+0,a+1)))};
  });
  const c=mob('common');
  const rush=wind('common','melee',c.id,{windAt:.15});
  await render('abstandRufe',[frame(0,c,[shout(c,'alert')]),frame(.08,c,[shout(c,'alert')]),
    frame(.15,rush,[shout(rush,'wind')])]);
  const pant=mob('common',17,{speed:5.8,action:'hunt'});
  await render('ausserAtem',Array.from({length:30},(_,i)=>frame(i*.065,pant)));
  const pace=observations.ausserAtem;
  for(const landed of [false,true]){
    await render(landed?'schlag':'daneben',[frame(0,c,[{kind:'strike',who:c.id,attackKind:'melee',landed}])]);
  }
  const dead={...c,dead:true,death:0};
  await render('sturz',[frame(0,c),frame(.02,dead),frame(.3,{...dead,death:.28})]);
  await render('altTot',[frame(0,{...dead,death:1})]);
  const b=wind('blaeh','spray');
  const killed={...b,dead:true,death:.01,wind:0,attackKind:null};
  const pressure={kind:'burst',who:b.id,mode:'death',radius:4.3,z:b.z};
  await render('platz',[frame(0,b,[shout(b,'wind')]),frame(.21,killed,[pressure]),frame(.63,killed)]);
  await render('platzWand',[frame(0,b,[shout(b,'wind')]),frame(.21,killed,[pressure]),frame(.63,killed)],{wall:true});
  await render('abgestellt',[frame(0,b,[shout(b,'wind')]),{at:.16,action:'reset',change:{enemies:[]}}]);
  await render('abgestelltLeer',[{},{at:.16,action:'reset'}]);
  const leap=wind('springer','leap',45,{x:4,z:0,wind:.211});
  await render('rueckkehr',[frame(0,leap),frame(.04,{...leap,wind:.171})]);
  const flying=mob('springer',45,{leap:.001,action:'leap',x:4,z:0});
  await render('flug',[frame(0,flying),frame(.17,{...flying,x:-4,leap:.31}),frame(.31,{...flying,x:-4,leap:.64})]);
  const fa=mob('faenger'),faCall=shout(fa,'call');
  await render('ebene',[frame(0,fa,[faCall])]);
  await render('treppe',[frame(0,{...fa,y:9},[faCall])]);
  await render('strasse',[frame(0,fa,[faCall],{inside:false}),{at:.23},{at:.74}]);
  await render('tunnel',[frame(0,fa,[faCall],{inside:false}),{at:.23,change:{inside:true}},{at:.74}]);
  for(const rage of [0,.89,1]){
    const e=mob('trauernde',43,{rage,rageAt:rage===1?0:null});
    await render('wut'+rage,[frame(0,e,[shout(e,rage===1?'rage':'call')]),frame(.19,e),frame(.4,e)]);
  }
  const mobList=[[0,-1.6],[1.3,-2.9],[.05,4.9],[-10,-6],[-11,-6],[-12,-7],[-13,-8],
    [10,-6],[11,-6],[12,-7],[13,-8]].map(([x,z],i)=>mob('common',80+i,{x,z,speed:10,action:'hunt',variant:i%4}));
  const swarm=(list)=>Array.from({length:11},(_,i)=>frame(i*.16,list,
    i?[]:[{kind:'horde'},...list.map(a=>shout(a,'alert'))]));
  await render('gruppe',swarm(mobList));
  await render('umgekehrt',swarm([...mobList].reverse()));
  await render('gruppentod',[swarm(mobList)[0],
    frame(.31,mobList.map(e=>({...e,dead:true,death:.01})))]);
  await render('keiner',swarm([]));
  await render('leereStrasse',swarm([]).map(f=>({...f,list:[]})));
  await render('grenze',combat(true).map((f,i)=>({...f,change:{enemies:mobList},
    list:[...f.list,...(!i?mobList.map(a=>shout(a,'alert')):[])]})));
  const seq=observations.gruppe,init=seq.utterances.filter(x=>x.at===0);
  const preview=(at,enemy='koloss')=>({at,action:'preview',args:[enemy,'call']});
  await render('hilfe',[preview(0)]);
  await render('wechselProbe',[preview(0),preview(.13,'springer')]);
  await render('stilleProbe',[preview(0),{at:.13,action:'stop'}]);
  const example={action:'preview',args:['blaeh','wind','spray',.48]};
  await render('hilfsangriff',[example]);
  await render('abbruchProbe',[example,preview(.09,'springer')]);
  const examples={};
  for(const [kind,attack] of timed){
    const key=kind+'-'+attack;
    const delay=L4.attackTimes[kind==='koloss'&&attack==='melee'?'smash':attack];
    await render('feld'+key,[{action:'preview',args:[kind,kind==='trauernde'?'rage':'wind',attack,delay]}]);
    examples[key]=observations['feld'+key].utterances.map(x=>[x.tag,x.delay]);
  }
  const c3={details,timings,profiles,
    contacts:between(['schlag','daneben','sturz'],(a,b)=>rms(a,b)),
    examples,repeat:tags('abstandRufe'),pant:pace.utterances.filter(x=>x.tag==='breath').map(u=>
      Math.min(...pace.steps.map(([t])=>Math.abs(u.at+u.delay-t)))),
    burstWall:rms('platzWand','leer',.21,.94)/rms('platz','leer',.21,.94),
    death:tags('sturz'),oldDead:rms('altTot'),burst:tags('platz'),sprayDelta:rms('platz','blaeh-spray'),
    chapter:rms('abgestellt','abgestelltLeer',.19),rejoin:observations.rueckkehr.utterances,
    flightStart:halo('flug',.03,.13),flightEnd:halo('flug',.24,.38),
    stairs:rms('treppe')/rms('ebene'),tunnel:rms('tunnel','strasse',1.18,1.73),
    calm:first('wut0'),uneasy:first('wut0.89'),rage:tags('wut1'),
    solo:init.filter(x=>x.tag==='alert').map(x=>x.id),crowd:init.filter(x=>x.tag==='group').map(x=>x.x),
    massDeaths:observations.gruppentod.utterances.filter(x=>x.tag==='death').map(x=>x.id),
    orderDelta:rms('gruppe','umgekehrt'),steps:seq.steps.filter(([t])=>t<.2).map(([,id])=>id),
    maxSteps:Math.max(...seq.steps.map(([t])=>seq.steps.filter(([v])=>v===t).length)),
    empty:tags('keiner'),emptySteps:observations.keiner.steps,emptyRms:rms('keiner','leereStrasse'),
    maxGroups:Math.max(...Object.values(observations).map(o=>o.maxGroups)),
    maxCount:Math.max(...Object.values(observations).map(o=>o.maxCount)),
    preview:rms('hilfe',null),previewEnd:rms('wechselProbe',null,1.23),afterPreview:rms('stilleProbe',null,.22),
    previewAttack:tags('hilfsangriff'),previewTail:rms('hilfsangriff',null,1.35),
    previewCut:rms('abbruchProbe',null,1.35)};
  checks.infected=c3;
  const samples={};
  if(saveSamples){
    // Keine Normalisierung pro Clip. Die Entfernungs- und Pegelunterschiede
    // sind Teil des Tests. Einen gemeinsamen Faktor für die Hörprobe verwenden.
    for(const label of ['links','rechts','vorne','hinten','wand','drehung','getroffen','treffer','griff','boden',
        'release','revive',...special,'alarmLinks','stahl','lauf','warnung','patronen']){
      const buf=buffers[label],raw=new Uint8Array(buf.length*4),view=new DataView(raw.buffer);
      for(let c=0;c<2;c++){
        const pcm=buf.getChannelData(c);
        for(let i=0;i<pcm.length;i++)view.setInt16(i*4+2*c,Math.max(-32768,Math.min(32767,pcm[i]*32767)),true);
      }
      let binary='';
      for(let i=0;i<raw.length;i+=8192)binary+=String.fromCharCode(...raw.subarray(i,i+8192));
      samples[label]=btoa(binary);
    }
  }
  return {pairs,checks,samples};
}"""


# Zusätzlich zum Offline-Mix einen echten laufenden Kontext anhalten und
# weiterlaufen lassen. Dabei den Ausgang des Kompressors prüfen, damit ein
# stummer, gar nicht erst gestarteter Test nicht erfolgreich sein kann.
REALTIME = """async () => {
  const AC=window.AudioContext;
  let ctx,meter;
  window.AudioContext=function(){
    ctx=new AC();
    const make=ctx.createDynamicsCompressor.bind(ctx);
    ctx.createDynamicsCompressor=()=>{
      const out=make();meter=ctx.createAnalyser();meter.fftSize=1024;
      out.connect(meter);return out;
    };
    return ctx;
  };
  const sound=L4.sound({effects:70,music:0});
  const wait=t=>new Promise(r=>setTimeout(r,t));
  const peak=()=>{
    const data=new Float32Array(meter.fftSize);
    meter.getFloatTimeDomainData(data);
    return data.reduce((n,x)=>Math.max(n,Math.abs(x)),0);
  };
  async function audible(){
    for(let i=0;i<36;i++){
      await wait(16);
      const value=peak();
      if(value>.002)return value;
    }
    return peak();
  }
  try{
    sound.reset();sound.init();await ctx.resume();
    const listener={id:0,x:0,z:0,y:0,yaw:0,hp:100,temp:0};
    const state={time:0,level:0,alarm:0,intensity:0};
    const map={indoor:()=>false};
    sound.tick(state,listener,map,[{id:1,time:0,kind:'shot',weapon:'pump',who:0,x:0,z:0}]);
    const live=await audible();
    sound.stop();await wait(95);
    const paused=ctx.state;
    sound.init();await wait(115);
    const resumed=ctx.state,quiet=peak();
    sound.reset();sound.init();sound.tick({...state,time:1},listener,map,
      [{id:1,time:1,kind:'warn',enemy:'springer',who:8,x:0,z:-2}]);
    const fresh=await audible();
    sound.stop();sound.init();await wait(140);
    return {live,paused,resumed,quiet,fresh,quickResume:ctx.state};
  }finally{
    sound.stop();
    if(ctx)await ctx.close();
    window.AudioContext=AC;
  }
}"""


def verify(pairs, c, live):
    for row in pairs:
        for key, field in (("a", "signalA"), ("b", "signalB")):
            if row[key] != "leer":
                assert row[field] > 1e-6, f"Signal fehlt für {row[key]}"
        assert row["delta"] > 1e-4, row
        print(f"{row['a']:12} / {row['b']:12}  RMS der Differenz {row['delta']:.3g}")
    assert 0 < c["occludedRms"] < .68*c["frontRms"]
    assert 0 < c["distanceRms"] < .75*c["frontRms"]
    assert c["occludedBrightness"] < .8*c["frontBrightness"]
    assert c["sightChecks"] >= 2 and c["openDelta"] > 1e-4
    for key, louder in [("beforeTurn", 1), ("afterTurn", 0), ("alarmLeft", 0),
                         ("alarmRight", 1), ("stepStereo", 1)]:
        levels = c[key]
        assert levels[louder] > 2*levels[1-louder], (key, levels)
    assert c["warningMinDelta"] > .0001 and c["dangerMinDelta"] > .0001
    assert c["loadedWarning"] > .0001 and 25 <= c["overlap"] <= 86
    # Der neue Doppelschrei ist eine einzige räumliche Quelle. Beide Silben
    # und die Pause in der Mitte prüfen, dazu ihre Laufzeit unter Last.
    duration, = c["warningDurations"]
    a, gap, b = c["warningSyllables"]
    assert .46 <= duration < .48 and min(a, b) > .015 and gap < min(a, b)*.1, (duration, a, gap, b)
    assert c["duplicate"] < 1e-6 and c["stale"] < 1e-6
    for key in ["afterStop", "afterPause", "afterReset", "afterMute"]:
        assert c[key] < 1e-5, (key, c[key])
    assert max(c["cancelled"]) < .18*c["magazine"]
    one, two, aborted = c["seated"]
    assert 0 < c["peak"] < .999
    assert c["simultaneousDelta"] < 1e-6 and c["simultaneousSignal"] > .001
    assert c["shellSources"] == 4  # je eine Feder und ein Reibgeräusch
    assert min(one, two) > .002 and aborted < .10*min(one, two)
    for entry in c["trace"]:
        events = entry["seq"]
        assert [e["kind"] for e in events] == [
            "reload", "reloadSeat", "reload", "reloadSeat", "reload", "reloadCancel", "shot"
        ], entry
        assert [e["mag"] for e in events if e["kind"] == "reloadSeat"] == [3, 4]
    still, walk, run = c["stepSources"]
    assert run > walk > still and c["materialDelta"] > 1e-4
    land, aid = c["landing"], c["aid"]
    assert land["hard"] > land["soft"] > 1e-4 and .3 < land["quiet"] / land["hard"] < .45, land
    assert min(land["mat"], land["airborne"]) > 1e-4, land
    assert max(land["mute"], land["dup"], land["sameFrame"]) < 1e-6, land
    assert min(aid["grab"], aid["bandage"], aid["pull"]) > 1e-4, aid
    assert max(aid["cancel"], aid["rejoin"]) < 1e-6, aid
    print("Landung und Hilfe", land, aid)
    assert live["paused"] == "suspended" and live["resumed"] == "running", live
    assert live["quickResume"] == "running", live
    assert min(live["live"], live["fresh"]) > .001 and live["quiet"] < 1e-5, live
    print(f"Drehung, Verdeckung, Entfernung, Alarm, Schritte, Gefahr und Nachladen bestanden. "
          f"Spitze unter Last {c['overlap']} Quellen einschliesslich Wetter.")
    print("Echtzeitkontext angehalten, ohne Restgeräusch fortgesetzt und neu gestartet.")
    infected = c["infected"]
    for name, item in infected["details"].items():
        assert min(item.values()) > .003, (name, item)
    expected = {
        "melee": ["hit"], "lunge": ["hit"], "leap": ["flight", "miss"],
        "pull": ["bind", "pull", "snap"], "rock": ["throw"], "spray": ["spray", "after"]
    }
    for item in infected["timings"]:
        assert .001 < item["at"] < .05 and item["signal"] > .009, item
        assert item["played"] == ["wind"] + expected[item["attack"]], item
        assert item["cancelled"] == ["wind", "cancel"], item
        assert item["cut"] < item["duration"] * .55, item
    for item in infected["profiles"]:
        assert min(item["difference"], item["variants"]) > .004, item
    assert infected["contacts"] > .005 and infected["death"] == ["death"]
    assert infected["repeat"] == ["alert", "wind"] and 0 < infected["burstWall"] < .6
    assert infected["pant"] and all(abs(dt - .043) < .001 for dt in infected["pant"])
    assert infected["oldDead"] < 1e-6 and infected["burst"] == ["wind", "burst", "splash", "splash"]
    assert infected["sprayDelta"] > .005 and infected["chapter"] < 1e-6
    source, = infected["rejoin"]
    assert source["tag"] == "wind" and .24 < source["offset"] < .26
    left, right = infected["flightStart"]
    assert right > left * 3
    left, right = infected["flightEnd"]
    assert left > right * 3
    assert 0 < infected["stairs"] < .85 and infected["tunnel"] > .001
    calm, uneasy = infected["calm"], infected["uneasy"]
    assert calm["seconds"] > uneasy["seconds"] + .2 and calm["gain"] < uneasy["gain"]
    assert infected["rage"] == ["rage"]
    assert sorted(infected["solo"]) == [80, 81, 82] and sorted(infected["crowd"]) == [-10, 10]
    assert sorted(infected["massDeaths"]) == sorted(infected["solo"])
    assert infected["orderDelta"] < 1e-6 and 82 in infected["steps"] and infected["maxSteps"] == 4
    assert not infected["empty"] and not infected["emptySteps"] and infected["emptyRms"] < 1e-6
    assert 18 <= infected["maxGroups"] <= 22 and 50 <= infected["maxCount"] <= 84
    assert infected["preview"] > .005 and max(infected["previewEnd"], infected["afterPreview"]) < 1e-6
    assert infected["previewAttack"] == ["wind", "spray", "after"]
    assert infected["previewTail"] > .003 and infected["previewCut"] < 1e-6
    for attack in infected["timings"]:
        sequence = infected["examples"][attack["name"] + "-" + attack["attack"]]
        if attack["name"] == "trauernde":
            assert sequence[0] == ["rage", 0] and sequence[1] == ["wind", .54]
            sequence = sequence[1:]
        assert sequence[0][0] == "wind" and abs(sequence[1][1] - sequence[0][1] - attack["duration"]) < .0001
    assert infected["examples"]["springer-leap"][-1] == ["bind", 1.01]
    print("Sechs Arten, vier Stimmprofile, sieben Angriffsfenster, Abbrüche und Feldhandbuch bestanden.")
    print(f"Horde mit Flanke, zwei Zugängen und umgekehrter Liste. Bis zu {infected['maxGroups']} Gruppen "
          f"und {infected['maxCount']} gezählte Quellen.")


def blind_listening(folder, samples):
    labels = {
        "links": "Springer von links", "rechts": "Springer von rechts",
        "vorne": "Springer von vorne", "hinten": "Springer von hinten",
        "wand": "Springer vor dir, hinter einer Wand", "drehung": "Fänger rechts, nach Drehung links",
        "getroffen": "Eigener Schaden", "treffer": "Treffer am Gegner", "griff": "Festgehalten",
        "boden": "Kampfunfähig", "release": "Befreit", "revive": "Wiederbelebt",
        "springer": "Springer", "faenger": "Fänger", "blaeh": "Aufgeblähter",
        "koloss": "Koloss", "trauernde": "Trauernde", "alarmLinks": "Fahrzeugalarm links",
        "stahl": "Infizierter auf Stahl rechts", "lauf": "Infizierter auf Holz rechts",
        "warnung": "Springer links unter Dauerfeuer", "patronen": "Zwei Patronen, dann Abbruch"
    }
    out = folder / "Hoerprobe"
    out.mkdir(parents=True, exist_ok=True)
    entries = list(samples.items())
    SystemRandom().shuffle(entries)
    rows = []
    for i, (key, pcm) in enumerate(entries, 1):
        path = out / f"Probe-{i:02}.wav"
        with wave.open(str(path), "wb") as wav:
            wav.setparams((2, 2, 48000, 0, "NONE", "not compressed"))
            wav.writeframes(base64.b64decode(pcm))
        rows.append(
            f'<li><audio controls preload="none" src="{path.name}"></audio>'
            f'<input aria-label="Antwort {i}" placeholder="Was hörst du?">'
            f'<details><summary>Auflösen</summary>{labels[key]}</details></li>'
        )
    html = """<!doctype html><html lang="de-CH"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>LEFT 4 TED · Verdeckte Hörprobe</title>
<style>body{max-width:51rem;margin:2rem auto;padding:0 1rem;background:#142025;color:#f6efdf;
font:17px/1.5 system-ui}h1{letter-spacing:-.03em}li{padding:1rem 0;border-top:1px solid #587379}
audio,input,details{display:inline-block;vertical-align:middle;max-width:100%}
input{padding:.7rem;margin:.4rem;font:inherit}summary{color:#ffb369;cursor:pointer}</style>
<h1>LEFT 4 TED · Verdeckte Hörprobe</h1>
<p>Trage Kopfhörer und beginne mit geringer Lautstärke. Einige Gefechte sind laut.
Notiere Richtung, Ereignis und gegebenenfalls die Art des Infizierten, bevor du die Lösung öffnest.
Einige Signale wiederholen sich. Deine Antworten bleiben in diesem Fenster und werden beim Neuladen verworfen.</p>
<ol>"""
    (out / "index.html").write_text(html + "".join(rows) + "</ol></html>", encoding="utf8")


# Den gleichen räumlichen Impuls in mehreren Kartenbereichen abspielen.
# Bei den Maschinen entspricht der Mitschnitt der echten Verteidigungsdauer.
# Auch ohne das Startereignis muss ein Wiedereinstieg den Antrieb wiedergeben.
ACOUSTICS = """async spec => {
  const {scene,level,zone,alternative=false,rejoin=false,save=false}=spec;
  const map=L4.map(level),task=map.tasks[0],mode=task.relay?.mode;
  const area=map.zones.find(q=>q.kind===zone)||(zone===map.wing.theme?map.wing:null);
  const mechanical=scene==='motor',road=scene==='road',hall=scene==='room';
  const center=area||(alternative&&mode==='manual'?task.relay:task);
  const x=center.x,z=center.z+(area?0:1.32),y=map.floor(x,z);
  const p={id:0,x,y,z,yaw:0,pitch:0,hp:100,temp:0,weapon:'uzi',reload:0};
  const state={time:0,level,stage:0,heroes:[p],alarm:0,boss:false,intensity:.04,
    open:{},enemies:[],phase:'Erkundung',relay:{stage:0,done:alternative}};
  const duration=alternative&&mode==='fuse'?4:alternative&&mode==='manual'?5:task.seconds;
  const seconds=road?6.9:hall?2:rejoin?3:duration+2,rate=48000;
  const AC=window.AudioContext,random=Math.random,ctx=new OfflineAudioContext(2,Math.round(rate*seconds),rate);
  const resume=ctx.resume.bind(ctx),freeze=ctx.suspend.bind(ctx);
  window.AudioContext=function(){return ctx;};
  Object.defineProperty(ctx,'state',{get:()=> 'running'});
  ctx.suspend=async()=>{};
  let seed=2017;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  try{
    const played=[];
    let maximum=0,maxGroups=0;
    const mixer=eval('('+L4.sound.toString().replace('groups.add(g);',
      'groups.add(g);maxGroups=Math.max(maxGroups,groups.size);played.push([tag,now]);')
      .replaceAll('count++;','count++;maximum=Math.max(maximum,count);')+')');
    const controls={music:0,effects:hall?0:67,voices:70,infected:70};
    const sound=mixer(controls);sound.init();
    const sight=road?L4.nav(map,state).sight:()=>true;
    let serial=0;
    const frame=i=>{
      const at=i*.1,time=at+(road?5.35:0);
      const events=[];
      function event(kind,props,loc=task){
        events.push({id:++serial,time,x:loc.x,z:loc.z,y:map.floor(loc.x,loc.z),kind,...props});
      }
      state.time=time;
      if(hall&&i===2)event('warn',{cue:'wind',attackKind:'melee',duration:.265,
        who:44,enemy:'common'},{x:x+1.05,z:z-2.8});
      if(mechanical){
        const elapsed=rejoin?duration*.5+at:at;
        state.defend=Math.max(0,duration-elapsed);
        state.stage=Number(!state.defend);
        if(mode==='winch'&&!spec.held)state.relay.done=elapsed>=2;
        if(spec.held)state.defend=8;
        if(!i&&!rejoin){
          if(alternative)event('relay',{stage:0,taskKind:task.kind,active:true},task.relay);
          event('task',{taskKind:task.kind,stage:0,duration},center);
        }
        if(!rejoin&&i===20&&mode==='winch')event('relay',{stage:0,taskKind:task.kind,active:true},task.relay);
        if(i===duration*10&&!rejoin)event('door',{taskKind:task.kind,stage:0});
        if(spec.express&&i===6){
          state.relay.done=true;event('relay',{stage:0,taskKind:task.kind,active:true},task.relay);
        }
        if(spec.express&&i>=6)state.defend=3.6-at;
      }
      if(spec.attack&&i===11)event('warn',{cue:'wind',attackKind:'leap',duration:.46,
        who:43,enemy:'springer'},{x:x-2.5,z:z+2.1});
      // Gemeinsames Referenzsignal aus genau derselben Position und
      // demselben Wetter. Im zweiten Durchgang fehlen nur Maschinen und
      // Sirene. Keine Lautstärken im Spielmischer werden überschrieben.
      if(spec.reference){
        if(road)state.intensity=.45;
        sound.tick(state,p,{...map,tasks:[]},events.filter(e=>e.kind==='warn'),sight);
      }else sound.tick(state,p,map,events,sight);
    };
    frame(0);
    const pending=[];
    for(let i=1;i<Math.round(seconds*10);i++)pending.push(freeze(i*.1).then(()=>{frame(i);return resume();}));
    const buffer=await ctx.startRendering();await Promise.all(pending);
    const channels=[0,1].map(n=>buffer.getChannelData(n));
    function rms(from,to,which=channels){
      let sum=0,count=0;
      for(const data of which)for(let n=Math.round(from*rate);n<Math.round(to*rate);n++){
        sum+=data[n]**2;count++;
      }
      return Math.sqrt(sum/count);
    }
    const out={seconds,level,kind:zone||task.kind,maximum,maxGroups,
      tags:[...new Set(played.map(a=>a[0]))],starts:played.filter(([tag])=>tag.startsWith('drive:')).length,
      peak:channels.reduce((v,a)=>a.reduce((m,n)=>Math.max(m,Math.abs(n)),v),0),
      background:rms(seconds-.24,seconds-.01)};
    if(hall){
      out.direct=rms(.22,.43);
      out.early=rms(.488,.675);
      out.late=rms(.74,1.24);
      out.decay=out.late/out.direct;
    }else{
      if(spec.reference){
        const prior=window.machinePass;
        delete window.machinePass;
        const delta=channels.map((c,n)=>c.map((x,j)=>x-prior[n][j]));
        const result={mid:rms(1.5,2.7,delta)};
        if(!road&&!rejoin){
          result.start=rms(.035,.62,delta);
          result.finish=rms(duration+.01,duration+.74,delta);
          result.tail=rms(seconds-.24,seconds-.01,delta);
        }
        sound.stop();return result;
      }
      window.machinePass=channels;
      out.start=rms(.035,.62);out.mid=rms(1.5,2.7);
      out.back=channels.map(c=>rms(1.16,1.47,[c]));
      if(road)out.sirens=played.filter(([name])=>name==='siren').length;
      if(!road&&!rejoin){
        out.finish=rms(duration+.01,duration+.74);
        out.parts=[0,Math.floor(duration*.57),duration].map(at=>
          Array.from({length:10},(_,j)=>rms(at+j*.055,at+(j+1)*.055)));
      }
    }
    if(save){
      const raw=new Uint8Array(buffer.length*4),view=new DataView(raw.buffer);
      for(let c=0;c<2;c++)for(let j=0;j<buffer.length;j++)
        view.setInt16(j*4+c*2,Math.min(32767,Math.max(-32768,channels[c][j]*32767)),true);
      let value='';
      for(let j=0;j<raw.length;j+=8192)value+=String.fromCharCode(...raw.subarray(j,j+8192));
      out.raw=btoa(value);
    }
    sound.stop();
    return out;
  }finally{window.AudioContext=AC;Math.random=random;}
}"""


def acoustics(page, folder):
    results = {}

    def capture(label, level, scene="motor", save=True, **opts):
        spec = dict(level=level, scene=scene, save=bool(folder and save), **opts)
        result = page.evaluate(ACOUSTICS, spec)
        if scene != "room":
            result["difference"] = page.evaluate(ACOUSTICS, {**spec, "reference": True, "save": False})
        if "raw" in result:
            dest = folder / "Akustik"
            dest.mkdir(parents=True, exist_ok=True)
            with wave.open(str(dest / (label + ".wav")), "wb") as target:
                target.setparams((2, 2, 48000, 0, "NONE", ""))
                target.writeframes(base64.b64decode(result.pop("raw")))
        results[label] = result
        assert 0 < result["peak"] < .999 and result["maximum"] <= 84 and result["maxGroups"] <= 22, result
        return result

    for name, level, zone in [("Zugabteil", 2, "carriage"), ("Bahnhofshalle", 2, "station"),
                              ("Krankenzimmer", 6, "ward"), ("Tunnel", 10, "tunnel"),
                              ("Fluchtstollen", 10, "escape")]:
        room = capture(name, level, "room", zone=zone)
        print(f"{name:16} Direkt {room['direct']:.5f} Frühe Reflexionen {room['early']:.6f} "
              f"Später Hall {room['late']:.7f}", flush=True)
        assert room["direct"] > .01 and room["early"] > 0
    assert results["Tunnel"]["decay"] > results["Fluchtstollen"]["decay"] * 2
    assert results["Tunnel"]["decay"] > results["Bahnhofshalle"]["decay"] * 1.5
    assert results["Bahnhofshalle"]["decay"] > results["Krankenzimmer"]["decay"] * 2
    assert results["Krankenzimmer"]["early"] > results["Zugabteil"]["early"] * 1.1
    motor = []
    for label, level in [("Rolltor", 0), ("Notstrom", 3), ("Lift", 2), ("Bruecke", 9), ("Lueftung", 10)]:
        data = capture(label, level)
        motor.append(data)
        print(f"{label:16} Start {data['start']:.4f} Betrieb {data['mid']:.4f} Anschlag {data['finish']:.4f}",
              flush=True)
        change = data["difference"]
        assert data["starts"] == 1 and change["mid"] > .003, data
        assert max(change["tail"], .0001) < change["mid"] * .15, data
        for tag in ["task", "drive", "door"]:
            assert tag + ":" + data["kind"] in data["tags"], data
        assert min(change["start"], change["finish"]) > .006, data
        active = capture(label + "-Wiedereinstieg", level, save=False, rejoin=True, attack=True)
        assert active["starts"] == 1 and not any(t.startswith("task:") for t in active["tags"])
        assert active["back"][0] > active["back"][1] * 1.6, active
    for i, a in enumerate(motor):
        for b in motor[i+1:]:
            for x, y in zip(a["parts"], b["parts"]):
                assert sum((p-q)**2 for p, q in zip(x, y)) > 1e-6
    quiet = capture("Sicherung", 1, alternative=True)
    assert not quiet["starts"] and "door:fuse" in quiet["tags"] and quiet["difference"]["mid"] < 1e-5
    manual = capture("Notzug", 10, alternative=True)
    assert "drive:vent" not in manual["tags"] and "gear:manual" in manual["tags"]
    held = capture("Blockierte-Winde", 9, save=False, held=True, rejoin=True)
    assert held["difference"]["mid"] < results["Bruecke"]["difference"]["mid"] * .4
    express = capture("Express", 5, save=False, express=True, rejoin=True)
    assert "relay:lift" in express["tags"] and express["starts"] == 1
    road = capture("Ferne-Sirene", 0, "road", zone="avenue")
    inside = capture("Wohnung", 0, "road", zone="flat", save=False)
    assert road["sirens"] == 1 and not inside["sirens"], (road, inside)
    assert road["difference"]["mid"] > .0005 and inside["difference"]["mid"] < 1e-6
    flank = capture("Sirene-und-Flanke", 0, "road", zone="avenue", attack=True)
    assert flank["back"][0] > flank["back"][1] * 1.5, flank
    print("Raumwechsel, fünf Motoren, vier Nebenpulte und rückwärtige Gefahr bestanden.")
    return results


def measure(folder=None):
    errors = []
    with sync_playwright() as api:
        browser = api.chromium.launch(channel="chrome", args=["--autoplay-policy=no-user-gesture-required"])
        try:
            page = browser.new_page()
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto((ROOT / "left-4-ted/index.html").as_uri())
            result = page.evaluate(MEASURE, folder is not None)
            live = page.evaluate(REALTIME)
            spaces = acoustics(page, folder)
            assert not errors, errors
            verify(result["pairs"], result["checks"], live)
            if folder:
                blind_listening(folder, result["samples"])
            return {"chrome": browser.version, "rate": 48000, "seconds": 2, "pairs": result["pairs"],
                    "checks": result["checks"], "realtime": live, "acoustics": spaces}
        finally:
            browser.close()


if __name__ == "__main__":
    folder = Path(os.environ["L4_SHOTS"]) if os.environ.get("L4_SHOTS") else None
    report = measure(folder)
    if folder:
        folder.mkdir(parents=True, exist_ok=True)
        (folder / "audio.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf8")
