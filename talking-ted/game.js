(() => {
  'use strict';
  const canvas=document.getElementById('stage');
  const room=new TedRoom(canvas);
  let cat,life,layout,drag,modal=false,blurred=false,paused=false,ready=false;
  const errors={
    denied:'Mikrofon abgelehnt. Prüfe die Freigabe im Browser und in den Geräteeinstellungen.',
    insecure:'Öffne das Spiel über HTTPS oder localhost, um das Mikrofon zu nutzen.',
    unavailable:'Kein Mikrofon verfügbar. Prüfe das Eingabegerät.',
    occupied:'Das Mikrofon ist belegt. Schliesse andere Aufnahmeprogramme und versuche es erneut.',
    silent:'Kein Mikrofonsignal. Prüfe Stummschaltung und Eingabegerät.',
    quiet:'Keine Sprache erkannt. Probiere den Mikrofontest in den Einstellungen.',
    error:'Die Aufnahme konnte nicht starten. Bitte versuche es erneut.'
  };
  let testAudio;
  function stopTest(){
    testAudio?.close();
    testAudio=null;
  }
  const audio=new TedAudio({
    caption:(...args)=>ui.caption(...args),
    mic:state=>{
      life.micChanged(state);
      if(errors[state])ui.caption(errors[state],5,true);
    },
    level:value=>ui.level(value),
    heard:()=>life.heard()
  });
  const ball=new TedBall(audio);
  const ui=new TedUI(action=>{
    if(action==='settings'){settings();return;}
    if(action==='testMic'&&modal){
      if(testAudio?.micMode||testAudio?.busy){stopTest();return;}
      testAudio??=new TedAudio({
        mic:state=>ui.test(state,errors[state]),
        level:value=>ui.level(value,true)
      });
      testAudio.listen('test');
      return;
    }
    if(action==='pause'||action==='resume'){
      modal=action==='pause';
      if(!modal)stopTest();
      pause();
      return;
    }
    if(paused)return;
    audio.unlock();
    if(drag)cancel();
    life.act(action);
  });
  life=new TedLife(audio,ui,ball);
  let quality=1,frames=0,sample=0,last=0,id=0;
  function settings(){
    audio.tedEcho = ui.settings.tedEcho;
    for(const key of ['voice','cat','room','fx'])audio.volume(key,ui.settings[key]);
  }
  function resize(){
    cancel();
    layout=room.layout(quality);
    ball.layout(layout.ball);
  }
  function cancel(){
    if(drag?.pet)life.stopPet();
    drag=null;ball.cancel();
  }
  function pause(){
    const background=document.hidden||blurred;
    const next=background||modal;
    if(testAudio){
      if(background)testAudio.pause(true);
      else testAudio.resume();
    }
    if(next===paused){
      if(modal&&audio.asking)audio.listen(null);
      return;
    }
    paused=next;cancel();cancelAnimationFrame(id);last=0;
    if(paused){life.stopPet();audio.pause(!modal);life.echoAt=0;}
    else{audio.resume();if(ready)id=requestAnimationFrame(frame);}
  }
  function position(e,rect=canvas.getBoundingClientRect()){
    const stamp=Number.isFinite(e.timeStamp)?e.timeStamp:performance.now();
    return {x:(e.clientX-rect.left-rect.width/2)*1000/rect.height,y:(e.clientY-rect.top)*1000/rect.height,
      t:stamp>1e12?stamp-performance.timeOrigin:stamp};
  }
  // Auch auf Geräten ohne getCoalescedEvents bleiben Aufsetzen, Weg und Loslassen auf derselben Uhr.
  function samples(e){
    const rect=canvas.getBoundingClientRect(),end=position(e,rect);
    const points=(e.getCoalescedEvents?.()||[]).map(v=>position(v,rect)).sort((a,b)=>a.t-b.t);
    const last=points.at(-1);
    if(!last||last.x!==end.x||last.y!==end.y)points.push(end);
    else if(last.t===end.t)points[points.length-1]=end;
    return {points,end};
  }
  function actionAt(x,y){
    if(life.stuck)return 'help';
    if(life.away)return 'call';
    if(life.view.photo)return 'dismiss';
    if(!life.view.night&&!life.view.outside&&!['sofa','distance','fly'].includes(life.scene)&&ball.hit(x,y))return 'throw';
    const body=cat.hit(x,y);
    const item=room.hit(x,y,life.view);
    // Die Sachen auf dem Teppich liegen vor der Schwanzspitze.
    if(body==='tail'&&['carrot','dry','wet','water'].includes(item))return item;
    return body?'@'+body:item;
  }
  function beginPet(d,p,part,style){
    d.path={from:p,tip:p,part,distance:0,turn:-Infinity,rub:false,at:p.t,counted:p.t};
    life.pet(part,style,Math.sign(p.x-cat.s.x)||1);
  }
  function trace(path,p){
    const {from,tip}=path,dx=p.x-tip.x,dy=p.y-tip.y;
    const step=Math.hypot(dx,dy);
    if(step<3)return;
    // Erst acht Einheiten zurück entlang der letzten Strecke bestätigen die Wende.
    // Das Skalarprodukt funktioniert auch bei einer senkrechten Bewegung.
    const ux=tip.x-from.x,uy=tip.y-from.y,length=Math.hypot(ux,uy);
    const back=-(dx*ux+dy*uy)/Math.max(1,length);
    if(length>=8&&back>.6*step){
      if(back<8)return;
      path.from=tip;
      path.rub=length<=60&&p.t-path.turn<=320;
      path.turn=length<=60?p.t:-Infinity;
    }else if(length>60||p.t-path.turn>320){
      path.rub=false;
    }
    path.distance+=step;
    path.tip=p;
  }
  function petAt(d,p,moving){
    if(d.path&&!life.touch){d.pet=false;return;} // Ted hat sich zurückgezogen.
    if(!d.path&&!moving)return;
    const path=d.path;
    if(path&&p.t>path.counted){
      life.petFor((p.t-path.counted)/1000,path.rub,path.part);
      path.counted=p.t;
      if(!life.touch){d.pet=false;return;}
    }
    const hit=cat.hit(p.x,p.y);
    if(!hit){life.stopPet();d.path=null;return;}
    if(!path){beginPet(d,p,hit,'stroke');return;}
    path.part=hit;
    if(moving)trace(path,p);
    const still=p.t-path.tip.t>=470;
    if(p.t-path.at<(still?140:67)||(!still&&path.distance<14))return;
    const style=still?'hold':path.rub?'rub':'stroke';
    if(still){path.from=path.tip;path.turn=-Infinity;path.rub=false;}
    const offset=(p.x-cat.s.x)/cat.s.scale;
    const side=hit==='head'?Math.max(-1,Math.min(1,(offset-cat.headX)/125)):Math.sign(offset)||1;
    life.pet(hit,style,side);
    path.at=p.t;path.distance=0;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!ready||!life.view||paused||drag||e.button!==0||e.isPrimary===false)return;
    e.preventDefault();audio.unlock();canvas.setPointerCapture(e.pointerId);
    const p=position(e),{x,y,t}=p;
    life.point(x,y);
    const a=actionAt(x,y);
    drag={id:e.pointerId,p,ball:a==='throw',pet:a.startsWith('@')};
    if(drag.ball){
      if(life.scene!=='ball')life.enter('ball');
      ball.down(x,y,t);
    }else if(drag.pet){
      beginPet(drag,p,a.slice(1),'tap');
    }else if(a==='dismiss')life.enter('idle');
    else if(a==='scratch'){audio.fx('scratch',x/layout.half);life.say('kratzen');}
    else if(a)life.act(a);
  });
  function follow(e,up){
    const {points,end}=samples(e);
    for(const p of points){
      const {x,y,t}=drag.p;
      if(p.t<t||p.t===t&&p.x===x&&p.y===y)continue;
      life.point(p.x,p.y);
      if(drag.ball&&(!up||p!==end))ball.move(p.x,p.y,p.t);
      if(drag.pet)petAt(drag,p,true);
      drag.p=p;
    }
    if(up&&drag.ball)life.releaseToy(end.x,end.y,Math.max(end.t,drag.p.t));
    if(up&&drag.pet&&end.t>drag.p.t)petAt(drag,end,false);
  }
  canvas.addEventListener('pointermove',e=>{
    if(!ready||!life.view||paused||(drag&&e.pointerId!==drag.id))return;
    if(drag){follow(e,false);return;}
    const {x,y}=position(e);
    life.point(x,y);
    canvas.style.cursor=actionAt(x,y)?'pointer':'default';
  });
  canvas.addEventListener('pointerup',e=>{
    if(e.pointerId!==drag?.id)return;
    follow(e,true);
    drag=null;
  });
  for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
    if(e.pointerId===drag?.id)cancel();
  });
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',pause);
  window.addEventListener('blur',()=>{blurred=true;pause();});
  window.addEventListener('focus',()=>{blurred=false;pause();});
  window.addEventListener('pagehide',e=>{
    stopTest();
    if(e.persisted){audio.listen(null);blurred=true;pause();}
    else{cancel();life.stopPet();cancelAnimationFrame(id);audio.close();}
  });
  window.addEventListener('pageshow',e=>{if(e.persisted){blurred=false;pause();}});
  function frame(stamp){
    if(paused)return;
    const elapsed=last?(stamp-last)/1000:1/60;
    const dt=Math.min(.083,elapsed);
    last=stamp;
    if(drag?.pet)petAt(drag,{...drag.p,t:stamp},false);
    const v=life.step(dt,layout);
    cat.step(dt,v);
    room.draw(v,dt,cat,ball);
    frames++;sample+=elapsed;
    if(sample>3){
      const fps=frames/sample;
      const target=fps<35?Math.max(.58,quality-.18):fps>55?Math.min(1,quality+.08):quality;
      if(!drag&&target!==quality){quality=target;room.layout(quality);}
      frames=sample=0;
    }
    id=requestAnimationFrame(frame);
  }
  settings();resize();
  room.ready().then(()=>{
    cat=new TedCat(room.art);ready=true;
    if(!paused)id=requestAnimationFrame(frame);
    // Der Browser-Test kann sich vor dem Start einmalig in die laufende Szene einklinken.
    if(typeof window.onTalkingTedReady==='function')window.onTalkingTedReady({life,cat,room,ball,audio,ui});
  }).catch(e=>{
    console.error(e);
    ui.caption('Teds Bilder fehlen. Bitte die Seite neu laden oder das ganze ZIP entpacken.',60,true);
  });
})();
