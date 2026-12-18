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
    if(drag?.ball)cancel();
    life.act(action);
  });
  life=new TedLife(audio,ui,ball);
  let quality=1,frames=0,sample=0,last=0,id=0;
  function settings(){
    for(const key of ['voice','cat','room','fx'])audio.volume(key,ui.settings[key]);
  }
  function resize(){
    cancel();
    layout=room.layout(quality);
    ball.layout(layout.ball);
  }
  function cancel(){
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
  function position(e){
    const rect=canvas.getBoundingClientRect();
    return {x:(e.clientX-rect.left-rect.width/2)*1000/rect.height,y:(e.clientY-rect.top)*1000/rect.height};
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
  canvas.addEventListener('pointerdown',e=>{
    if(!ready||!life.view||paused||drag||e.button!==0)return;
    e.preventDefault();audio.unlock();canvas.setPointerCapture(e.pointerId);
    const {x,y}=position(e);
    life.point(x,y);
    const a=actionAt(x,y);
    drag={id:e.pointerId,x,y,distance:0,part:a.slice(1),start:life.time,at:life.time,
      ball:a==='throw',pet:a.startsWith('@')};
    if(drag.ball){
      if(life.scene!=='ball')life.enter('ball');
      ball.down(x,y);
    }else if(drag.pet){
      life.pet(drag.part,'tap',Math.sign(x-cat.s.x)||1);
    }else if(a==='dismiss')life.enter('idle');
    else if(a==='scratch'){audio.fx('scratch',x/layout.half);life.say('kratzen');}
    else if(a)life.act(a);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!ready||!life.view||paused||(drag&&e.pointerId!==drag.id))return;
    const {x,y}=position(e);
    life.point(x,y);
    if(!drag){canvas.style.cursor=actionAt(x,y)?'pointer':'default';return;}
    if(drag.ball)ball.move(x,y);
    if(drag.pet){
      const dist=Math.hypot(x-drag.x,y-drag.y);
      drag.distance+=dist;
      if(drag.distance>14&&life.time-drag.at>.067){
        const hit=cat.hit(x,y);
        if(hit){
          const direction=Math.sign(x-drag.x);
          const reversing=drag.dir&&direction!==drag.dir;
          drag.dir=direction;drag.part=hit;
          life.pet(hit,reversing||dist<17?'rub':'stroke',Math.sign(x-cat.s.x)||1);
          drag.at=life.time;drag.distance=0;
        }
      }
    }
    drag.x=x;drag.y=y;
  });
  canvas.addEventListener('pointerup',e=>{
    if(e.pointerId!==drag?.id)return;
    if(drag.ball){const {x,y}=position(e);life.releaseToy(x,y);}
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
    else{cancelAnimationFrame(id);audio.close();}
  });
  window.addEventListener('pageshow',e=>{if(e.persisted){blurred=false;pause();}});
  function frame(stamp){
    if(paused)return;
    const elapsed=last?(stamp-last)/1000:1/60;
    const dt=Math.min(.083,elapsed);
    last=stamp;
    if(drag?.pet&&life.time-drag.start>.47&&life.time-drag.at>.14){
      if(cat.hit(drag.x,drag.y))life.pet(drag.part,'hold',Math.sign(drag.x-cat.s.x)||1);
      drag.at=life.time;
    }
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
