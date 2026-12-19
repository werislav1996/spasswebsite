FR.tedReady.then(() => {
  'use strict';
  const F=globalThis.FR,$=s=>document.querySelector(s),button=name=>$('[data-do="'+name+'"]');
  const canvas=$('#sheet'),seek=$('#seek'),panel=$('#panel'),extra=$('#extra');
  const g={canvas,track:F.welcome(innerWidth<innerHeight*.82),camera:{x:0,y:0,z:1},mode:'edit',rate:1,audio:F.audio(),follow:true};
  const past=[],future=[],rateOptions=[.1,.25,.5,1,2,4];
  let lastRide=null,replayEnd=null,editCamera,accumulator=0,clock=performance.now(),toastTimer,validation=0;
  const labelRate=n=>String(n).replace('.',',')+'×';
  $('#rates').innerHTML=rateOptions.map(n=>'<button data-do="rate" data-rate="'+n+'">'+labelRate(n)+'</button>').join('');
  function notice(message){
    const hint=$('#hint');clearTimeout(toastTimer);hint.textContent=message;hint.hidden=false;
    toastTimer=setTimeout(()=>hint.hidden=true,2800);
  }
  function discard(){
    g.checkpoint=null;validation++;
  }
  function load(track){
    if(g.mode!=='edit')stop();
    discard();g.track=track;past.length=future.length=0;lastRide=null;
    g.editor.choose('pen');g.editor.ink('blue');g.rideZoom=null;
    if(track.lines.length||track.objects.length)g.fit();else g.home();
    ui();
  }
  // Die Vergleichsfahrt prüft auch Strecken, die sich kreuzen oder zurücklaufen.
  // Pro Arbeitspaket bleibt Zeit für Zeigerereignisse und die nächste Anzeige.
  function validateCheckpoint(){
    const cp=g.checkpoint;
    if(!cp)return;
    const token=++validation,ride=new F.Ride(g.track);
    cp.pending=true;
    const check=()=>{
      if(validation!==token)return;
      const start=performance.now();
      while(ride.state.tick<cp.state.tick){
        ride.step();
        if(ride.state.tick%24===0&&performance.now()-start>7){setTimeout(check,0);return}
      }
      if(JSON.stringify(ride.state)!==JSON.stringify(cp.state)){
        discard();notice('Der Anlauf hat sich geändert. Kontrollpunkt entfernt.');
      }else{
        cp.ride=ride;cp.pending=false;
        if(cp.waiting){cp.waiting=false;resume()}
      }
      ui();
    };
    check();
  }
  function changed(track){
    g.track=track;validateCheckpoint();g.edited();ui();
  }
  function commit(track){
    if(track.budget&&F.cost(track)>track.budget+1e-6){notice('Zu lang für den verbleibenden Stift.');ui();return false}
    if(track.lines.length>100000||track.objects.length>1000||track.objects.filter(o=>o.type==='ball').length>80){
      notice('Dieses Blatt ist voll. Sichere es unter Strecken.');return false;
    }
    if(track.demo){track={...track};delete track.demo}
    past.push(g.track);
    if(past.length>100)past.shift();
    future.length=0;changed(track);return true;
  }
  function history(from,to){
    if(g.mode!=='edit')stop();
    g.editor.cancel();
    if(from.length){to.push(g.track);changed(from.pop())}
    ui();
  }
  function start(ride=new F.Ride(g.track),replay=false){
    finishVideo();$('#hint').hidden=true;
    if(g.mode==='edit')editCamera={...g.camera};
    g.editor.cancel({keepBend:true});g.ride=ride;g.mode='play';g.follow=true;
    replayEnd=replay?ride.end:null;
    if(!replay)lastRide=ride;
    g.rideZoom??=Math.min(g.w/350,g.h/228,Math.max(1.35,Math.min(editCamera.z,2.1)));
    accumulator=0;clock=performance.now();g.chase(0,true);
    g.audio.event('start');ui();
  }
  function toggle(){
    if(g.mode==='edit'){start();return}
    if(g.mode==='play'){g.mode='pause';g.audio.update(null,false);finishVideo()}
    else{
      if(replayEnd!==null&&g.ride.state.tick>=replayEnd)g.ride.seek(0);
      g.mode='play';g.follow=true;clock=performance.now();accumulator=0;
    }
    ui();
  }
  function stop(inPlace=false){
    if(g.mode==='edit'){g.editor.cancel();ui();return}
    finishVideo();g.mode='edit';g.audio.update(null,false);
    if(!inPlace)g.camera={...editCamera};
    g.ride=null;replayEnd=null;ui();
  }
  function flag(){
    if(!g.ride||g.ride.track!==g.track&&replayEnd!==null){notice('Starte zuerst eine Fahrt auf diesem Blatt.');return}
    discard();
    g.checkpoint={state:structuredClone(g.ride.state),ride:g.ride};
    g.audio.event('flag');notice('Kontrollpunkt bei '+seconds(g.ride.state.tick)+' · Enter zum Starten');ui();
  }
  function resume(){
    const cp=g.checkpoint;
    if(!cp){notice('Mit F während der Fahrt einen Kontrollpunkt setzen.');return}
    if(cp.pending){cp.waiting=true;notice('Anlauf wird geprüft …');return}
    cp.ride.state=structuredClone(cp.state);
    cp.ride.end=cp.state.tick;
    cp.ride.frames.length=Math.floor(cp.state.tick/cp.ride.interval)+1;
    start(cp.ride);
  }
  function seekTo(tick){
    if(!g.ride)return;
    if(g.mode==='play')toggle();
    if(tick>g.ride.end&&replayEnd===null)stepSimulation();
    else g.ride.seek(tick);
    g.follow=true;g.chase(0,true);ui();
  }
  function seconds(tick){return (tick/120).toFixed(2).replace('.',',')+' s'}
  function timeline(){
    const s=g.ride.state;
    button('editHere').hidden=g.mode!=='pause';
    seek.max=Math.max(1,g.ride.end);seek.value=s.tick;
    const pace=F.masteries[g.ride.track.challenge]?' · '+Math.round(Math.hypot(s.box.vx,s.box.vy))+' px/s':'';
    const time=$('#time'), label=seconds(s.tick)+pace;
    time.textContent=label;
    seek.title='Schritt '+s.tick;
    const last=F.lastContact(s);
    if(g.mode==='pause'&&last){
      const note=document.createElement('small');
      note.textContent=(last===s.launch?'Absprung ':'Landung ')+last.tick;
      time.append(document.createElement('br'),note);
      seek.title+=' · '+note.textContent;
    }
    seek.setAttribute('aria-valuetext',seek.title+' · '+label);
    button('back').disabled=s.tick===0;
    button('next').disabled=replayEnd!==null&&s.tick>=replayEnd;
  }
  function context(){
    const e=g.editor,t=g.track;
    extra.replaceChildren();
    if(e.tool==='start'){
      extra.innerHTML='<button data-do="dir" title="Startrichtung wechseln">'+F.icon('reverse')+(t.start.dir===1?'Rechts':'Links')+'</button>'+
        '<label>Starttempo <input id="launch" type="range" min="0" max="'+Math.max(1200,t.start.speed)+'" value="'+t.start.speed+'"><output>'+t.start.speed+'</output></label>';
      $('#launch').oninput=ev=>extra.querySelector('output').value=ev.target.value;
      $('#launch').onchange=ev=>commit({...t,start:{...t.start,speed:+ev.target.value}});
    }else if(e.tool==='objects'){
      for(const [type,name] of Object.entries(F.types)){
        const b=document.createElement('button'),icon=document.createElement('canvas');
        b.title=name;b.setAttribute('aria-label',name);b.dataset.do='item';b.dataset.type=type;
        b.setAttribute('aria-pressed',type===e.object);
        icon.width=icon.height=90;const c=icon.getContext('2d');
        c.translate(45,45);const z=type==='tree'?1.15:['box','spring','pillow','flag'].includes(type)?1.61:2.55;
        c.scale(z,z);F.drawObject(c,{x:0,y:0,type},0);b.append(icon);extra.append(b);
      }
    }else if(e.tool==='select'&&e.selected()){
      if(e.sel.size)extra.innerHTML='<button data-do="reverse">'+F.icon('reverse')+'Umkehren</button>';
      extra.insertAdjacentHTML('beforeend',F.button('trash','Auswahl löschen (Entf)'));
    }
    extra.hidden=!extra.children.length;
  }
  function ui(){
    const editing=g.mode==='edit',playing=g.mode==='play',e=g.editor;
    document.body.classList.toggle('riding',!editing);
    document.body.dataset.mode=g.mode;
    for(const b of document.querySelectorAll('#pens button')){
      b.setAttribute('aria-pressed',[e.color,e.tool].includes(b.dataset.do));
      b.disabled=!!g.track.challenge&&['start','objects'].includes(b.dataset.do);
    }
    const play=$('#play'),label=playing?'Pause':'Abspielen';
    play.innerHTML=F.icon(playing?'pause':'play')+'<span>'+label+'</span>';
    play.title=label+' (Leertaste)';
    play.setAttribute('aria-label',play.title);
    button('stop').disabled=editing;button('flag').disabled=editing;
    button('resume').hidden=!g.checkpoint;
    button('undo').disabled=!past.length;button('redo').disabled=!future.length;
    button('replay').disabled=!lastRide?.end;
    $('#speed').textContent=labelRate(g.rate);
    $('#speed').setAttribute('aria-label','Geschwindigkeit '+labelRate(g.rate));
    $('#timeline').hidden=editing;$('#rates').hidden=true;
    const t=g.track;
    $('#task').hidden=!t.challenge;
    if(t.challenge){
      $('#puzzle').textContent=t.challenge+' · '+t.name;
      $('#task span').textContent=t.task;
      const mastery=F.masteries[t.challenge];
      $('#mastery').hidden=!mastery;
      if(mastery)$('#mastery').textContent=(g.prefs.mastered.includes(t.challenge)?'★ Gemeistert':'☆ Freiwillig')+' · '+mastery.task;
      const spring=button('spring');
      spring.hidden=t.challenge!==13;
      if(!spring.hidden){
        const on=t.objects.some(o=>o.type==='spring');
        spring.setAttribute('aria-pressed',String(on));
        spring.textContent=on?'Feder entfernen':'Feder einsetzen';
      }
      $('#task b').textContent=t.budget?Math.floor(t.budget-F.cost(t))+' px':'';
    }
    if(editing)context();else timeline();
    const s=g.ride?.state,run=g.ride?.track;
    $('#arrival').hidden=!s?.wonAt;
    if(s?.wonAt){
      const count=s.collected.length;
      $('#arrival strong').textContent=(run.challenge?'Rätsel gelöst!':'Zugestellt!')+' · '+seconds(s.wonAt)+(count?' · '+count+'× Futter':'');
      $('#medal').hidden=!s.mastery;
      if(s.mastery)$('#medal').textContent=(s.mastery.earned?'★ Gemeistert':'☆ Zusatzaufgabe')+' · '+s.mastery.detail;
      button('advance').hidden=!run.challenge;
      button('advance').textContent=run.challenge===F.challenges.length?'Alle Rätsel':'Nächstes Rätsel';
    }
  }
  let recorder,encoding=false;
  function canRecord(){
    return !encoding&&lastRide?.end>1&&typeof MediaRecorder==='function'&&!!canvas.captureStream;
  }
  function finishVideo(){
    if(recorder?.state==='recording'){
      recorder.stop();
      recorder=null;
    }
  }
  function video(){
    if(!canRecord())return;
    panel.close();
    const frames=[],stream=canvas.captureStream(60);
    try{
      const writer=new MediaRecorder(stream,{videoBitsPerSecond:6000000});
      recorder=writer;
      writer.ondataavailable=ev=>{if(ev.data.size)frames.push(ev.data)};
      const run=lastRide;
      const options={track:run.track,rate:g.rate,zoom:g.rideZoom,prefs:{...g.prefs},width:g.w,height:g.h};
      writer.onstop=async()=>{
        stream.getTracks().forEach(t=>t.stop());
        if(!frames.length){
          encoding=true;
          try{
            const blob=await F.renderVideo(options,run.state.tick,n=>notice('Video wird berechnet · '+n+' %'));
            g.download(blob,'Feline-Rider.webm');notice('Video ist fertig.');
          }catch{notice('Der Browser konnte kein Video erstellen.')}
          finally{encoding=false}
          return;
        }
        const mime=writer.mimeType||frames[0].type;
        g.download(new Blob(frames,{type:mime}),'Feline-Rider.'+(mime.includes('mp4')?'mp4':'webm'));
      };
      lastRide.seek(0);start(lastRide,true);g.render(0);
      writer.start(1000);
      notice('Video läuft ohne Ton. Pause beendet die Aufnahme.');
    }catch{
      stream.getTracks().forEach(t=>t.stop());recorder=null;
      notice('Die Videoaufnahme ist in diesem Browser nicht verfügbar.');
    }
  }
  function full(){
    if(document.fullscreenElement)document.exitFullscreen();
    else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>notice('Vollbild ist hier gesperrt.'));
    else notice('Dieser Browser unterstützt kein Vollbild.');
  }
  function action(name,b){
    g.audio.unlock();
    if(name!=='speed')$('#rates').hidden=true;
    if(!['play','back','next'].includes(name))g.audio.click();
    if(['pen','line','curve','erase','select','pan','start','objects'].includes(name))return g.editor.choose(name);
    if(Object.hasOwn(F.colors,name))return g.editor.ink(name);
    switch(name){
      case 'fold':document.body.classList.toggle('fold');break;
      case 'item':g.editor.object=b.dataset.type;ui();break;
      case 'spring':
        if(g.mode==='edit'&&g.track.challenge===13){
          g.editor.cancel();
          commit(F.withSpring(g.track,!g.track.objects.some(o=>o.type==='spring')));
        }
        break;
      case 'dir':commit({...g.track,start:{...g.track.start,dir:-g.track.start.dir}});break;
      case 'trash':g.editor.deletion();break;
      case 'reverse':g.editor.reverse();break;
      case 'undo':history(past,future);break;
      case 'redo':history(future,past);break;
      case 'fit':g.fit();break;
      case 'home':g.home();break;
      case 'out':g.zoom(1/1.25);break;
      case 'in':g.zoom(1.25);break;
      case 'zoom':g.zoom(1/g.camera.z);break;
      case 'video':video();break;
      case 'full':full();break;
      case 'play':toggle();break;
      case 'restart':start();break;
      case 'stop':stop();break;
      case 'editHere':stop(true);g.editor.choose('pen');break;
      case 'flag':flag();break;
      case 'resume':resume();break;
      case 'next':seekTo((g.ride?.state.tick||0)+1);break;
      case 'back':seekTo((g.ride?.state.tick||0)-1);break;
      case 'speed':
        $('#rates').hidden=!$('#rates').hidden;
        for(const r of $('#rates').children)r.setAttribute('aria-pressed',+r.dataset.rate===g.rate);
        break;
      case 'rate':g.rate=+b.dataset.rate;ui();break;
      case 'replay':
        if(lastRide?.end){lastRide.seek(0);start(lastRide,true);notice('Wiederholung · '+lastRide.track.name)}
        break;
      case 'advance':{
        const n=g.ride.track.challenge;
        if(n===F.challenges.length){stop();g.libraryAction('challenges')}
        else g.switchTo(structuredClone(F.challenges[n]));
        break;
      }
      default:g.libraryAction(name,b);
    }
  }
  document.addEventListener('click',ev=>{
    const b=ev.target.closest('[data-do]');
    if(b&&!b.disabled){action(b.dataset.do,b);if(ev.detail>0)b.blur()}
    else $('#rates').hidden=true;
  });
  seek.oninput=()=>seekTo(+seek.value);
  document.addEventListener('keydown',ev=>{
    if(panel.open||ev.altKey||ev.target.matches('input:not(#seek),textarea,select'))return;
    const key=ev.key.toLowerCase();
    if(ev.target.matches('button')&&['enter',' '].includes(key)&&ev.target.matches(':focus-visible'))return;
    let command;
    if(ev.ctrlKey||ev.metaKey)command=key==='z'?(ev.shiftKey?'redo':'undo'):key==='y'?'redo':null;
    else command=({' ':'play',r:'restart',n:'blank',escape:'stop',1:'blue',2:'red',3:'green',e:'erase',l:'line',p:'pen',v:'select',h:'pan',s:'start',k:'curve',o:'objects',f:'flag',enter:'resume',delete:'trash',backspace:'trash',arrowleft:'back',arrowright:'next',home:'home',tab:'fit','?':'help','+':'in','-':'out'})[key];
    if(!command||command==='fit'&&ev.shiftKey)return;
    ev.preventDefault();
    if(!ev.repeat||['back','next','in','out','undo','redo'].includes(command))action(command);
  });
  function unfocus(){
    g.editor.cancel();
    if(g.mode==='play')toggle();else ui();
  }
  addEventListener('blur',unfocus);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)unfocus()});
  addEventListener('resize',()=>{
    g.resize();
    if(g.mode==='edit'){if(g.track.lines.length)g.fit();else g.home()}
    else{g.rideZoom=Math.min(g.rideZoom,g.w/270,g.h/157);g.chase(0,true)}
  });
  function stepSimulation(){
    const s=g.ride.step(),n=g.ride.track.challenge;
    if(s.wonAt===s.tick&&n){
      let changed=false;
      if(!g.prefs.solved.includes(n)){g.prefs.solved.push(n);changed=true}
      if(s.mastery?.earned&&!g.prefs.mastered.includes(n)){g.prefs.mastered.push(n);changed=true}
      if(changed)g.savePrefs();
    }
    return s;
  }
  function tick(){
    const ride=g.ride,detached=ride.state.detached,items=ride.state.collected.length;
    const previous=ride.state.supports;
    const s=stepSimulation();
    // Der zweite Eckstoss gehört noch zur Landung, auch in Zeitlupe.
    const hit=s.landing;
    if(hit?.tick===s.tick)g.audio.event(hit.type==='pillow'?'pillow':'landing',hit.force);
    else if(s.impact>40&&(!hit||s.tick-hit.tick>12||!s.supports.length))g.audio.event('impact',s.impact);
    if(s.detached&&!detached)g.audio.event('crash');
    if(s.collected.length>items)g.audio.event('can');
    if(s.springTick===s.tick)g.audio.event('spring');
    else if(s.supports.some(h=>h.type==='spring'&&h.load>4&&
      !previous.some(p=>p.object===h.object&&p.load>4)))g.audio.event('load');
    if(s.wonAt===s.tick){
      g.audio.event('win');
      ui();
    }
    if(!s.wonAt&&s.flags.length&&ride.track.challenge){
      if(s.tick===s.atFlag+24)notice(F.missing(ride.track,s));
    }
    if((replayEnd!==null&&s.tick>=replayEnd)||(replayEnd===null&&s.tick===s.wonAt+48))toggle();
  }
  function frame(now){
    const dt=Math.max(0,Math.min(.1,(now-clock)/1000));clock=now;
    if(g.mode==='play'){
      accumulator+=dt*120*g.rate;
      while(accumulator>=1&&g.mode==='play'){tick();accumulator--}
      g.chase(dt);timeline();
    }
    g.audio.update(g.ride?.state,g.mode==='play');
    g.render(now/1000);requestAnimationFrame(frame);
  }
  Object.assign(g,{load,canRecord,notice,commit,ui,toggle,stop});
  F.attachView(g);F.attachEditor(g);F.attachLibrary(g);
  g.fit();ui();g.init();requestAnimationFrame(frame);
  if(location.hash==='#test')F.test={g,action,tick};
});
