'use strict';
// Tower Control is a 3D observation deck. Flight tags are the only targets.
window.createTower=function createTower({done,sound,calm,exit,T,renderer,onPause,speak,raceSide,checkpoint}){
  const root=document.createElement('section');
  root.id='towerControl';
  root.setAttribute('aria-label','Tower Control');
  root.innerHTML=`
    <div id="cab" hidden><div><button data-dir="KeyA">←</button><button data-dir="KeyW">↑</button><button data-dir="KeyS">↓</button><button data-dir="KeyD">→</button></div><button id="console">Zum Pult gehen ↑</button></div>
    <div class="tw-play"></div>
    <section id="twBackup" hidden>
      <small>09 &nbsp; / &nbsp; TOWER &nbsp; · &nbsp; NOTSTROM</small>
      <h2>Netz ausgefallen</h2>
      <p>Schalte zuerst die Batterie ein, dann das Radar und zuletzt den Funk.</p>
      <div><button data-switch="1">2 · Radar</button><button data-switch="2">3 · Funk</button><button data-switch="0">1 · Batterie</button></div>
      <output aria-live="polite">0 / 3 &nbsp; · &nbsp; Kein Strom</output>
    </section>
    <div class="tw-bar">
      <div class="tw-flight"><small>04 / TOWER CONTROL</small><span id="twSector"></span></div>
      <div class="tw-count"><span id="twScore"></span><span id="twClock"></span></div>
      <button id="twPause" aria-label="Pause">Ⅱ Pause</button>
    </div>
    <div class="tw-goal"><span id="twOrder"></span><strong id="twGoal" aria-live="polite"></strong></div>
    <div class="tw-tip" role="status"></div>
    <div class="tw-tools">
      <button class="tw-equip" aria-label="Gerät wechseln">⇄ <span id="twGear"></span></button>
      <button id="twZoom">Zoom</button>
      <button id="twMark" class="tw-action">Markieren</button>
    </div>
    <div class="tw-card">
      <small id="twVoice"></small>
      <h2 id="twTitle"></h2>
      <div class="tw-speech"><img alt=""><p id="twMessage"></p></div>
      <button id="twContinue"></button>
    </div>
    <div class="tw-break" hidden>
      <div><small>04 / TOWER CONTROL</small><h2>Pause</h2>
        <p>Nummer finden, zum Vergrössern antippen und mit einem zweiten Tipp markieren. Mit den Pfeiltasten wechseln, mit Leertaste auswählen. Q wechselt das Gerät.</p>
        <button class="tw-action" id="twResume">Fortsetzen</button>
        <button id="twExit">Zum Hauptmenü</button>
      </div>
    </div>`;
  const find=selector=>root.querySelector(selector);
  const room=boardingRoom({T,renderer,calm},true),cab=find('#cab'),keySet=new Set();
  let padX=0,padY=0;
  let walk=false,auto=false,x=0,z=4.6,yaw=0;
  const floor=find('.tw-play'),tip=find('.tw-tip'),order=find('#twOrder');
  const controls=[find('.tw-goal'),tip,find('.tw-tools'),floor];
  const card=find('.tw-card'),next=find('#twContinue'),pauseScreen=find('.tw-break');
  const amber='#ffce55';
  const scenes=[
    {key:'lift',name:'Terminal B · Lift 3',title:'Auf den Turm',speaker:'General Ted',
      text:'Geh zum Pult am Fenster. Such dort die angezeigte Nummer. Ein Tipp holt sie näher, ein zweiter markiert sie.',button:'Lift verlassen →'},
    {key:'bags',name:'01 · Gepäckdrohnen',order:'Markiere die Drohne',codes:['B07','A14','A41','B17','B04','A21']},
    {key:'relay',name:'02 · Funkfeuer',order:'Aktiviere das Signal',codes:['S1','S2','S3','S4','S5','S6'],
      title:'Falsche Signale',speaker:'Kapitänin Diana',text:'Na, habt ihr eure Koffer verloren? Meine sechs Funkfeuer zeigen jetzt alle nach Mallorca. Mal sehen, ob ihr die richtige Reihenfolge hinbekommt.',button:'Funkfeuer ordnen'},
    {key:'case',name:'03 · Flug TED 141',order:'Verfolge den Koffer',codes:['141','147','114','411','144','741'],
      title:'Die goldene Fracht',speaker:'General Ted',text:'Der Strom ist zurück. Verfolge jetzt den Koffer 141! Diana wechselt ständig die Drohne. Markiere ihn bei jeder Übergabe.',button:'Koffer verfolgen'},
    {key:'done',name:'Übertragung abgeschlossen',title:'Koffer geortet',speaker:'General Ted',button:'Zur Gepäckhalle →'}
  ];
  let w,h,top,bottom,size,elapsed,time,previous,stage,round,errors,score,paused,running;
  let tool,selection,zoom,lockedAt,until,flash,frame,bonus,cursor,controller;
  let nodes=[],routes=[],goal='',alert='',pulse=null;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  function resize(){
    w=root.clientWidth;h=root.clientHeight;
    if(!w||!h)return;
    top=find('.tw-goal').hidden?92:find('.tw-goal').getBoundingClientRect().bottom+4;
    bottom=h-(find('.tw-tip').hidden?80:h-tip.getBoundingClientRect().top)-3;
    const cols=h>w?2:3,rows=6/cols;
    size=clamp(Math.min(w/cols*.58,(bottom-top)/rows*.95),45,136);

  }

  function point(i){
    const cols=h>w?2:3,rows=6/cols,dx=w/cols,dy=(bottom-top)/rows;
    const t=calm?0:time*(stage===3?1.38:.84);
    return {
      x:(i%cols+.5)*dx+Math.sin(t+i*2.8)*Math.max(0,(dx-size)*.31),
      y:top+(Math.floor(i/cols)+.5)*dy+Math.sin(t*1.47+i*1.93)*Math.max(0,(dy-size*.74)*.39)
    };
  }
  function display(){
    room({t:time,stage,walk,x,z,yaw,nodes,zoom,selection,tool,top,bottom,point});
  }
  function roam(dt){
    if(!walk)return;
    const dir=k=>Number(keySet.has('Key'+k));
    x=clamp(x+(dir('D')-dir('A')+padX)*dt*3.4,z>2.45?-1.43:-4.1,z>2.45?1.43:4.1);
    z=clamp(z+((auto?-1:dir('S')-dir('W')+padY)*dt*3.5),-.87,4.7);
    if(auto)x*=Math.exp(-dt*5);
    yaw=calm?0:x*.11;
    if(z<-.55&&Math.abs(x)<3.6){
      walk=auto=false;cab.hidden=true;keySet.clear();begin();
    }
  }
  const total=9,backup=find('#twBackup');
  let power=0;
  function restorePower(i){
    if(paused||backup.hidden||!running||i<power)return;
    const line=backup.querySelector('output');
    if(i!==power){
      errors++;line.textContent='Zuerst '+['die Batterie','das Radar','den Funk'][power]+' einschalten.';sound(240,92,.17);return;
    }
    backup.querySelector('[data-switch="'+i+'"]').disabled=true;
    sound(420+i*180,720+i*230,.21);power++;score++;
    line.textContent=power+' / 3   ·   '+['Batterie online','Radar online','Funk online'][i];
    if(power===3){
      backup.hidden=true;root.classList.remove('blackout');stage=3;
      checkpoint({towerPart:3,twSeconds:elapsed,twErrors:errors,twTool:tool});
      briefing();
    }
  }
  for(const b of backup.querySelectorAll('button'))b.onclick=()=>restorePower(+b.dataset.switch);
  function feedback(msg,seconds=1.2){
    alert=msg;until=time+seconds;
  }
  function updateHud(){
    const code=stage===2?'02 · Notstrom':scenes[stage].name;
    const message=time<until?alert:selection>=0?'Erneut antippen oder markieren · Übersicht zum Verlassen':
      errors>4||elapsed>=120?'Passende Nummer antippen und markieren':
      stage===1?'Nummer antippen, dann markieren · Bonus unter 2 Minuten':stage===3?'Koffer 141 bei jeder Übergabe direkt antippen':
      'Expressbonus · Noch '+Math.ceil(120-elapsed)+' s · '+errors+' von 4 Fehlern';
    const label=(id,value)=>{const el=find(id);if(el.textContent!==value)el.textContent=value;};
    label('#twSector',code);
    label('#twScore',score+' / '+total);
    label('#twClock',Math.floor(elapsed/60)+':'+String(Math.floor(elapsed%60)).padStart(2,'0'));
    label('.tw-tip',message);
    label('#twGear',tool===2?'TED-VENTION':'BARRETTED');
    label('#twZoom',selection>=0?'Übersicht':'Zoom');
    label('#twMark',stage===2?'Aktivieren':'Markieren');
    find('#twMark').disabled=selection<0;
    find('#twZoom').setAttribute('aria-pressed',String(selection>=0));
  }
  function clearTags(){
    floor.replaceChildren();nodes=[];selection=-1;zoom=0;
  }
  function briefing(){
    clearTags();
    if(stage===2){
      controls.forEach(el=>el.hidden=true);card.hidden=true;power=0;backup.hidden=false;
      backup.querySelectorAll('button').forEach(b=>b.disabled=false);
      backup.querySelector('output').textContent='0 / 3   ·   Kein Strom';
      root.classList.add('blackout');find('#twSector').textContent='02 · Notstrom';
      sound(450,50,.55);speak('Der Tower ist dunkel! Martin, wir brauchen Notstrom.');
      checkpoint({towerPart:2,twSeconds:elapsed,twErrors:errors,twTool:tool});return;
    }
    const scene=scenes[stage];
    card.hidden=false;
    controls.forEach(el=>el.hidden=true);
    root.dataset.phase=scene.key;
    const diana=stage===2;
    find('#twVoice').textContent=scene.speaker+'   /   FUNK';
    find('.tw-speech img').src='../assets/cast/'+(diana?'diana':'ted')+'.webp';
    find('#twTitle').textContent=scene.title;
    find('#twMessage').textContent=stage===4?
      (bonus?'Expresslieferung! Bonus gesichert. ':'')+'Koffer 141 rollt zum Gepäckband. Jetzt aber runter, bevor sie meine letzte Dose öffnen!':scene.text;
    next.textContent=scene.button;updateHud();resize();
  }
  function wave(){
    clearTags();
    const scene=scenes[stage];
    root.dataset.phase=scene.key;
    goal=scene.codes[routes[round]];
    order.textContent=scene.order;
    find('#twGoal').textContent=goal;
    const deck=scene.codes.slice();
    if(stage!==2)for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];
    }
    // A hand-off must move the gold parcel to a new drone.
    if(stage===3&&round>0&&deck.indexOf(goal)===pulse?.index){
      const destination=(pulse.index+1+Math.floor(Math.random()*5))%6;
      [deck[destination],deck[pulse.index]]=[goal,deck[destination]];
    }
    nodes=deck.map((code,index)=>{
      const el=document.createElement('button');
      el.innerHTML='<b>'+code+'</b>';el.className='tw-node';el.dataset.code=code;
      el.setAttribute('aria-label',(stage===2?'Signal ':'Drohne ')+code);
      el.onclick=()=>select(index);
      floor.append(el);
      return {el,code,index};
    });
    cursor=0;updateHud();resize();display();
  }
  function begin(){
    if(paused||!running)return;
    if(stage===4){
      const result={bonus,seconds:elapsed,gear:tool};
      stop();done(result);return;
    }
    if(!backup.hidden)return;
    if(stage===0){
      stage=1;walk=true;card.hidden=true;cab.hidden=false;
      find('#twSector').textContent='09 · Zum Pult am Fenster';
      return;
    }
    card.hidden=true;controls.forEach(el=>el.hidden=false);round=0;until=0;
    routes=stage===1?[1,4,0]:[0,0,0];
    sound(380,760,.22,.052);wave();
  }
  function select(index){
    if(paused||!running||!card.hidden||!nodes[index])return;
    if(stage===3||index===selection){selection=index;mark();return;}
    cursor=index;selection=index;lockedAt=time;until=0;
    sound(640,900,.085,.046);updateHud();
  }
  function unzoom(){
    selection=-1;zoom=0;until=0;updateHud();
  }
  function mark(){
    if(paused||selection<0||!running||!card.hidden)return;
    const item=nodes[selection];

    if(item.code!==goal){
      pulse=null;errors++;flash='#ff765b';sound(272,96,.22,.09);
      unzoom();feedback('Falsche Nummer. Gesucht wird '+goal+'.',1.6);return;
    }
    pulse={...point(item.index),index:item.index};
    score++;round++;flash=round===routes.length?amber:'#ffffff';
    sound(tool===2?2180:1680,820,.058,.17);sound(660,337,.09,.12);
    sound(flash===amber?1568:1109,flash===amber?2093:1245,flash===amber?.35:.155,.069);
    if(round===routes.length){
      stage++;bonus=elapsed<120&&errors<=4;
      briefing();return;
    }
    feedback(stage===3?'Übergabe erkannt! Finde den Koffer erneut.':stage===2?'Signal bestätigt.':'Drohne markiert.',.86);
    wave();
  }
  function swap(){
    if(!running||paused||!card.hidden||walk||!backup.hidden)return;
    tool=tool===2?3:2;feedback(tool===2?'TED-VENTION · Detailansicht':'BARRETTED · Weitwinkel',1.4);
    sound(260,520,.14,.038);updateHud();
  }

  function key(e){
    if(!running)return;
    if(e.code==='Tab'){
      const scope=paused?pauseScreen:root;
      const items=[...scope.querySelectorAll('button:not(:disabled)')].filter(b=>b.getClientRects().length);
      const i=items.indexOf(document.activeElement);
      e.preventDefault();e.stopPropagation();
      items[(i+(e.shiftKey?-1:1)+items.length)%items.length]?.focus({preventScroll:true});
      return;
    }
    e.stopPropagation();
    if(e.repeat)return;
    if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();paused?resume():pause();return;}
    if(paused)return;
    if((e.code==='Enter'||e.code==='Space')&&e.target.closest?.('button:focus-visible')&&root.contains(e.target)){
      e.preventDefault();
      e.target.click();return;
    }
    if(!backup.hidden){
      if(/^Digit[1-3]$/.test(e.code))restorePower(Number(e.key)-1);
      return;
    }
    if(walk){
      if(e.code==='Space'||e.code==='Enter')auto=true;
      else if(['KeyW','KeyA','KeyS','KeyD'].includes(e.code)){auto=false;keySet.add(e.code);}
      return;
    }
    if(!card.hidden){
      if(e.code==='Enter'||e.code==='Space'){e.preventDefault();begin();}
      return;
    }
    if(e.code==='Space'||e.code==='Enter'){
      e.preventDefault();selection<0?select(cursor):mark();return;
    }
    if(e.code==='KeyQ'){swap();return;}
    if(e.code==='KeyZ'){selection<0?select(cursor):unzoom();return;}
    const cols=h>w?2:3;
    const delta={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:-cols,KeyW:-cols,ArrowDown:cols,KeyS:cols}[e.code];
    if(delta){e.preventDefault();document.activeElement?.blur();select((cursor+delta+nodes.length)%nodes.length);}
  }
  function pause(){
    if(!running||paused)return;
    padX=padY=0;keySet.clear();onPause(true);paused=true;cancelAnimationFrame(frame);
    pauseScreen.hidden=false;find('#twResume').focus({preventScroll:true});
  }
  function resume(){
    if(!running||!paused)return;
    onPause(false);paused=false;pauseScreen.hidden=true;previous=performance.now();
    frame=requestAnimationFrame(draw);
  }
  function draw(stamp){
    if(!running||paused)return;
    if(stamp-previous<15){frame=requestAnimationFrame(draw);return;}
    const dt=clamp((stamp-previous)/1000,0,.15);previous=stamp;time+=dt;
    if(walk)roam(dt);
    if(card.hidden)elapsed+=dt;
    raceSide(elapsed);
    zoom=selection<0?0:calm?1:Math.min(1,(time-lockedAt)*4);
    display();if(!walk)updateHud();
    frame=requestAnimationFrame(draw);
  }
  function start(progress={}){
    if(running)stop();
    document.body.append(root);
    controller=new AbortController();
    const options={signal:controller.signal};
    running=true;paused=false;elapsed=time=stage=score=errors=round=cursor=until=0;
    flash=pulse=null;bonus=false;tool=2;pauseScreen.hidden=true;
    window.addEventListener('keydown',key,{...options,capture:true});
    window.addEventListener('resize',resize,options);
    window.addEventListener('blur',pause,options);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},options);
    root.addEventListener('contextmenu',e=>{e.preventDefault();unzoom();},options);
    find('#twPause').onclick=pause;find('#twResume').onclick=resume;
    find('#twExit').onclick=()=>{stop();exit();};
    find('#twZoom').onclick=()=>selection<0?select(cursor):unzoom();
    find('#twMark').onclick=mark;find('.tw-equip').onclick=swap;
    next.onclick=begin;
    x=yaw=0;z=4.6;walk=auto=false;cab.hidden=true;keySet.clear();
    find('#console').onclick=()=>{auto=true;};
    window.addEventListener('keyup',e=>keySet.delete(e.code),options);
    for(const btn of cab.querySelectorAll('[data-dir]')){
      btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);auto=false;keySet.add(btn.dataset.dir);};
      btn.onlostpointercapture=()=>keySet.delete(btn.dataset.dir);
    }
    backup.hidden=true;root.classList.remove('blackout');
    if(progress.towerPart===2||progress.towerPart===3){
      stage=progress.towerPart;score=(stage-1)*3;
      elapsed=progress.twSeconds||0;errors=progress.twErrors||0;tool=progress.twTool===3?3:2;
    }
    briefing();if(!card.hidden)next.focus({preventScroll:true});sound(155,360,.75,.03);
    previous=performance.now();frame=requestAnimationFrame(draw);
  }
  function stop(){
    running=false;paused=false;controller?.abort();controller=null;
    cancelAnimationFrame(frame);clearTags();root.remove();
    keySet.clear();
  }
  function pad(hit,axes){
    if(hit(9)){paused?resume():pause();return true;}
    if(paused||!backup.hidden)return false;
    if(!card.hidden){if(hit(0))begin();return true;}
    if(walk){
      [padX,padY]=axes;
      if(hit(0))auto=true;
      return true;
    }
    padX=padY=0;
    if(!nodes.length)return true;
    const row=h>w?2:3;
    const shift=hit(14)?-1:hit(15)?1:hit(12)?-row:hit(13)?row:0;
    if(shift){
      cursor=(cursor+shift+nodes.length)%nodes.length;
      nodes[cursor].el.focus({preventScroll:true});unzoom();
    }else if(hit(0))selection<0?select(cursor):mark();
    else if(hit(1))unzoom();
    else if(hit(3))swap();
    return true;
  }
  return {start,stop,pause,resume,pad};
};
