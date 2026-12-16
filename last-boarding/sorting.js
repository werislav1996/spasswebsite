'use strict';
// The hall is a standalone chapter. Its clock only runs while the player sorts.
window.createSorting=function createSorting({done,sound,calm,exit,T,renderer,onPause,speak,raceSide}){
  const room=boardingRoom({T,renderer,calm},false);
  const flights=['141','114','411','147','741','417'];
  const colors=[
    ['Rot','#ef5548','#8b2728'],['Blau','#46aaff','#184d9d'],
    ['Gelb','#ffd852','#ce7a10'],['Grün','#63d898','#12674d']
  ];
  const symbols=['Pfote','Stern','Herz','Fisch'];
  const total=9;
  const random=n=>Math.floor(Math.random()*n);
  const other=(value,count)=>(value+1+random(count-1))%count;
  const clamp=n=>Math.max(0,Math.min(1,n));
  function challenge(i,previous){
    const step=Math.floor(i/3);
    const bag={flight:random(flights.length),symbol:random(symbols.length),color:random(colors.length)};
    if(i===total-1)Object.assign(bag,{flight:0,symbol:0,color:2});
    const answer=previous===undefined?random(3):random(4)?other(previous,3):previous;
    const distractors=[
      {...bag,flight:other(bag.flight,flights.length)},
      {...bag,symbol:other(bag.symbol,symbols.length)}
    ];
    if(!step){
      let f;
      do{f=other(bag.flight,flights.length);}while(f===distractors[0].flight);
      distractors[1].flight=f;
      distractors[0].color=other(bag.color,colors.length);
      distractors[1].color=other(distractors[0].color,colors.length);
    }else if(step===1){
      for(const item of distractors)item.color=other(bag.color,colors.length);
    }else{
      distractors[i%2]={...bag,color:other(bag.color,colors.length)};
    }
    if(random(2))distractors.reverse();
    distractors.splice(answer,0,bag);
    const clue=['TED '+flights[bag.flight]];
    if(step>0)clue.push(symbols[bag.symbol]);
    if(step>1)clue.push(colors[bag.color][0]);
    return {answer,step,bags:distractors,clue:clue.join(' · ')};
  }

  let root,lanes,cards,round,errors,elapsed,started,paused,finished;
  let frame,events,lastDraw,transition,marked,focusIndex,chosen,wrongUntil,active=false,w,h,floorTop;
  const $=key=>root.querySelector(key);
  const label=bag=>'TED '+flights[bag.flight]+', '+symbols[bag.symbol]+', '+colors[bag.color][0];
  const now=()=>elapsed+(paused||finished?0:(performance.now()-started)/1000);
  function radio(line,diana=false){
    const from=diana?'Kapitänin Diana':'General Ted';
    $('.sort-radio').classList.toggle('diana',diana);
    $('.sort-radio b').textContent=from;
    $('.sort-radio img').src='../assets/cast/'+(diana?'diana':'ted')+'.webp';
    $('.sort-message').textContent=line;
  }
  let lounge=false;
  function present(){
    const {step,bags,clue}=cards[round];
    $('.sort-clue').textContent=clue;
    $('.sort-ticket b').textContent=['Flugnummer suchen','Flug und Aufkleber suchen','Flug, Aufkleber und Farbe suchen'][step];
    $('.sort-title').textContent=['01 · Ankunft','02 · Umleitung','03 · Endkontrolle'][step];
    $('.sort-count').textContent=round+' / '+total;
    $('.sort-bonus').textContent=errors>2?'★ Verpasst':'★ '+(2-errors)+' Fehler frei';
    [...$('.sort-bars').children].forEach((bar,i)=>bar.className=i<round?'checked':i===round?'current':'');
    lanes.forEach((btn,i)=>{
      const b=bags[i];
      btn.querySelector('strong').innerHTML='TED '+flights[b.flight]+'<small>'+symbols[b.symbol]+' · '+colors[b.color][0]+'</small>';
      btn.classList.remove('is-wrong','is-right');
      const scan=lounge&&round%3===2&&i===cards[round].answer;
      btn.classList.toggle('scanned',scan);
      if(scan)btn.querySelector('strong small').textContent='◆ Lounge · Band '+(i+1);
      btn.setAttribute('aria-label','Band '+(i+1)+', '+label(bags[i]));
    });
    const messages=[
      'Such die Flugnummer. Tippe den Koffer an oder drücke 1, 2 oder 3.',
      'Höchstens zwei Fehler für den Crewbonus!',
      'Das Band ruckelt schon wieder …',
      'Läuft! Jetzt zählen Flug und Aufkleber.',
      'Die falschen Etiketten sind von mir, Martin!',
      'Noch einer vor der Endkontrolle.',
      'Jetzt auch die Farbe prüfen. Sie steht unter dem Aufkleber.',
      'Fast geschafft. Wo ist meine Dose?',
      'Mein Koffer! Gelb, Pfote, Flug 141. Ab nach B7!'
    ];
    radio(messages[round],round===4);
    if([3,4,8].includes(round))speak(messages[round]);
  }
  function choose(i){
    if(!active||paused||finished||marked!==null||now()<wrongUntil)return;
    const card=cards[round],bag=card.bags[i],ref=card.bags[card.answer];
    if(i!==card.answer){
      errors++;chosen=i;wrongUntil=now()+.42;
      lanes[i].classList.add('is-wrong');
      $('.sort-bonus').textContent=errors>2?'★ Verpasst':'★ '+(2-errors)+' Fehler frei';
      const hint=bag.flight!==ref.flight?'die Flugnummer':bag.symbol!==ref.symbol?'den Aufkleber':'die Kofferfarbe';
      radio('Falsches Band. Prüf '+hint+' noch einmal.');
      sound(220,78,.18,.06);
    }else{
      sound(540,860,.16,.065);
      chosen=-1;marked=i;transition=now();
      lanes[i].classList.add('is-right');
      $('.sort-count').textContent=(round+1)+' / '+total;
      $('.sort-bars').children[round].className='checked';
      if(round%3===2)sound(1060,1350,.35,.045);
    }
    draw();
  }
  function next(){
    marked=null;round++;
    if(round===3){
      const result={jam:true,errors,seconds:now()};
      finished=true;stop();done(result);return;
    }
    if(round===total){
      elapsed=now();finished=true;
      sound(410,950,.51,.068);
      panel(true);
    }else present();
  }
  function panel(complete){
    $('.sort-modal').hidden=false;
    $('.sort-pause').disabled=true;
    $('.sort-lanes').inert=true;
    $('.sort-dialog b').textContent='TED 141   /   '+(complete?'GATE B7':'PAUSE');
    $('.sort-dialog h2').textContent=complete?'Koffer umgeleitet':'Gepäcksortierung';
    $('.sort-dialog p').textContent=complete?
      'Alle neun Koffer sind sortiert. Teds Futter ist unterwegs nach B7.\n'+(errors<=2?'★ Crewbonus verdient!':'Fehlgriffe: '+errors+' · Crewbonus verpasst.'):
      'Wähle den Koffer, der zum gelben Suchauftrag passt. Tippe direkt auf das Gepäck oder drücke 1, 2 oder 3.\nFür den Crewbonus sind zwei Fehler erlaubt.';
    $('#sortingNext').textContent=complete?'Weiter zum Gate →':'Fortsetzen →';
    $('.sort-quit').hidden=complete;
    $('#sortingNext').focus({preventScroll:true});
  }
  function pause(){
    if(!active||finished||paused)return;
    elapsed=now();onPause(true);paused=true;cancelAnimationFrame(frame);panel(false);
  }
  function resume(){
    if(!active||finished||!paused)return;
    $('.sort-modal').hidden=true;$('.sort-pause').disabled=false;$('.sort-lanes').inert=false;
    onPause(false);started=performance.now();paused=false;lastDraw=-1;frame=requestAnimationFrame(loop);
  }
  function proceed(){
    if(!finished){resume();return;}
    const result={bonus:errors<=2,seconds:elapsed};
    stop();done(result);
  }
  function key(e){
    if(!active)return;
    if(e.code==='Escape'||e.code==='KeyP'){
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat){if(paused)resume();else pause();}
      return;
    }
    if(paused||finished)return;
    if(!['Digit1','Digit2','Digit3','Numpad1','Numpad2','Numpad3','ArrowRight','ArrowLeft'].includes(e.code))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat)return;
    if(e.code.startsWith('Arrow')){
      focusIndex=(focusIndex+(e.code==='ArrowLeft'?2:1))%3;
      lanes[focusIndex].focus({preventScroll:true});
    }else choose(Number(e.code.slice(-1))-1);
  }
  function start(progress={}){
    lounge=progress.route==='lounge';
    stop();
    root=document.createElement('section');root.id='sorting';
    root.setAttribute('aria-label','Gepäcksortierung');
    root.innerHTML='<div class="sort-top"><div><div class="sort-id">05 &nbsp; / &nbsp; TED AIRWAYS</div><div class="sort-headline">Gepäckhalle</div></div>'+
      '<div class="sort-progress"><div class="sort-stats"><span class="sort-title"></span><span class="sort-bonus"></span><output class="sort-count"></output></div><div class="sort-bars">'+
      '<i></i>'.repeat(total)+'</div></div><button class="sort-pause">Ⅱ Pause</button></div>'+
      '<div class="sort-floor"><div class="sort-lanes">'+
      [0,1,2].map(i=>'<button data-lane="'+i+'"><strong></strong><span>Band '+(i+1)+'</span></button>').join('')+'</div></div>'+
      '<div class="sort-console"><div class="sort-radio"><img alt=""><div><b></b><div class="sort-message"></div></div></div>'+
      '<div class="sort-ticket"><div><b></b><div class="sort-clue" role="status"></div></div><i class="sort-code"></i></div></div>'+
      '<div class="sort-modal" hidden><div class="sort-dialog" role="dialog" aria-modal="true" aria-label="Gepäckhalle"><b></b><h2></h2><p></p>'+
      '<div class="sort-actions"><button id="sortingNext"></button><button class="sort-quit">Zum Hauptmenü</button></div></div></div>';
    document.body.append(root);

    lanes=Array.from(root.querySelectorAll('[data-lane]'));events=new AbortController();
    const listen=(el,event,cb,capture=false)=>el.addEventListener(event,cb,{signal:events.signal,capture});
    lanes.forEach((btn,i)=>{
      listen(btn,'click',()=>choose(i));
      listen(btn,'focus',()=>focusIndex=i);
    });
    listen($('.sort-pause'),'click',pause);listen($('#sortingNext'),'click',proceed);
    listen($('.sort-quit'),'click',()=>{stop();exit();});
    listen(window,'resize',resize);listen(window,'keydown',key,true);
    listen(window,'blur',pause);listen(document,'visibilitychange',()=>{if(document.hidden)pause();});
    cards=[];
    for(let i=0;i<total;i++)cards.push(challenge(i,cards[i-1]?.answer));
    paused=finished=false;active=true;started=performance.now();
    round=progress.beltReady?3:0;errors=progress.beltErrors||0;elapsed=transition=wrongUntil=0;marked=null;lastDraw=chosen=-1;focusIndex=1;
    present();resize();frame=requestAnimationFrame(loop);
  }
  function stop(){
    active=false;cancelAnimationFrame(frame);events?.abort();root?.remove();
    root=lanes=events=null;
  }
  function loop(time){
    if(!active||paused||finished)return;
    if((!calm||chosen!==-1||marked!==null)&&time-lastDraw>=(calm?45:1000/40)){
      lastDraw=time;
      if(chosen!==-1&&now()>=wrongUntil){lanes[chosen].classList.remove('is-wrong');chosen=-1;}
      if(marked!==null&&now()-transition>=(calm?.17:.47))next();
      if(active&&!finished)draw();
    }
    if(active&&!finished)frame=requestAnimationFrame(loop);
  }
  function resize(){
    if(!active)return;
    const floor=$('.sort-floor');
    h=Math.max(1,floor.clientHeight);floorTop=floor.getBoundingClientRect().top;
    draw();
  }
  function draw(){
    if(!active||!h||round>=total)return;
    raceSide(now());
    const time=now(),k=marked===null||calm?0:clamp((time-transition)/.47);
    room({t:calm?0:time,u:k*k*(3-2*k),cards,round,marked,chosen,colors,lanes,top:floorTop,height:h});
  }
  function pad(hit){
    if(hit(9)&&!finished){paused?resume():pause();return true;}
    if(paused||finished)return false;
    if(hit(14)||hit(15)){
      focusIndex=(focusIndex+(hit(14)?2:1))%3;
      lanes[focusIndex].focus({preventScroll:true});
    }
    if(hit(0))choose(focusIndex);
    return true;
  }
  return {start,stop,pause,resume,pad};
};
