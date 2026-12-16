'use strict';
// The hall is a standalone chapter. Its clock only runs while the player sorts.
window.createSorting=function createSorting({done,sound,calm,exit}){
  const flights=['141','114','411','147','741','417'];
  const colors=[
    ['Rot','#ef5548','#8b2728'],['Blau','#46aaff','#184d9d'],
    ['Gelb','#ffd852','#ce7a10'],['Grün','#63d898','#12674d']
  ];
  const symbols=['Pfote','Stern','Herz','Fisch'];
  const total=18;
  const random=n=>Math.floor(Math.random()*n);
  const other=(value,count)=>(value+1+random(count-1))%count;
  const clamp=n=>Math.max(0,Math.min(1,n));
  function challenge(i,previous){
    const step=Math.floor(i/6);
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

  let root,ctx,bg,lanes,cards,round,errors,elapsed,started,paused,finished;
  let frame,events,lastDraw,transition,marked,focusIndex,chosen,wrongUntil,active=false,w,h,ratio;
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
  function present(){
    const {step,bags,clue}=cards[round];
    $('.sort-clue').textContent=clue;
    $('.sort-ticket b').textContent=['Flugnummer suchen','Flug und Aufkleber suchen','Flug, Aufkleber und Farbe suchen'][step];
    $('.sort-title').textContent=['01 · Ankunft','02 · Umleitung','03 · Endkontrolle'][step];
    $('.sort-count').textContent=round+' / '+total;
    $('.sort-bonus').textContent=errors>2?'★ Verpasst':'★ '+(2-errors)+' Fehler frei';
    [...$('.sort-bars').children].forEach((bar,i)=>bar.className=i<round?'checked':i===round?'current':'');
    lanes.forEach((btn,i)=>{
      btn.classList.remove('is-wrong','is-right');
      btn.setAttribute('aria-label','Band '+(i+1)+', '+label(bags[i]));
    });
    switch(round){
      case 0:radio('Tippe auf den passenden Koffer oder drücke 1, 2 oder 3.');break;
      case 1:radio('Höchstens zwei Fehler, dann hol ich dir den Crewbonus.');break;
      case 3:radio('Gute Arbeit. Noch drei, dann ist die erste Maschine leer.');break;
      case 5:radio('Ob du meine doppelten Etiketten auch so schnell erkennst?',true);break;
      case 6:radio('Diana hat die Schilder vertauscht! Achte auch auf den Aufkleber.');break;
      case 8:radio('Ich hätte meinen Koffer doch mit Leberwurst markieren sollen.');break;
      case 10:radio('Noch zwei. Der Flug nach Mallorca wartet nicht ewig.');break;
      case 11:radio('Viel Glück bei der Endkontrolle, Martin!',true);break;
      case 12:radio('Jetzt zählt auch die Farbe. Sie steht unter dem Aufkleber.');break;
      case 14:radio('Da fehlt doch noch was. Wo ist mein Futter?');break;
      case 16:radio('Du bist mir auf den Fersen. Aber der letzte Koffer gehört mir!',true);break;
      case 17:radio('Da ist er! Goldgelb, Pfote, Flug 141. Leit ihn um nach B7!');break;
      default:radio(['Passt. Weiter zum nächsten Koffer!','Richtig sortiert. Das nächste Band läuft.','Sauber, Martin. Noch '+(total-round)+' Stück.'][round%3]);
    }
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
      if(round%6===5)sound(1060,1350,.35,.045);
    }
    draw();
  }
  function next(){
    marked=null;round++;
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
      'Alle 18 Koffer sind sortiert. Teds Futter ist unterwegs nach B7.\n'+(errors<=2?'★ Crewbonus verdient!':'Fehlgriffe: '+errors+' · Crewbonus verpasst.'):
      'Wähle den Koffer, der zum gelben Suchauftrag passt. Tippe direkt auf das Gepäck oder drücke 1, 2 oder 3.\nFür den Crewbonus sind zwei Fehler erlaubt.';
    $('#sortingNext').textContent=complete?'Weiter zum Gate →':'Fortsetzen →';
    $('.sort-quit').hidden=complete;
    $('#sortingNext').focus({preventScroll:true});
  }
  function pause(){
    if(!active||finished||paused)return;
    elapsed=now();paused=true;cancelAnimationFrame(frame);panel(false);
  }
  function resume(){
    if(!active||finished||!paused)return;
    $('.sort-modal').hidden=true;$('.sort-pause').disabled=false;$('.sort-lanes').inert=false;
    started=performance.now();paused=false;lastDraw=-1;frame=requestAnimationFrame(loop);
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
  function start(){
    stop();
    root=document.createElement('section');root.id='sorting';
    root.setAttribute('aria-label','Gepäcksortierung');
    root.innerHTML='<div class="sort-top"><div><div class="sort-id">05 &nbsp; / &nbsp; TED AIRWAYS</div><div class="sort-headline">Gepäckhalle</div></div>'+
      '<div class="sort-progress"><div class="sort-stats"><span class="sort-title"></span><span class="sort-bonus"></span><output class="sort-count"></output></div><div class="sort-bars">'+
      '<i></i>'.repeat(total)+'</div></div><button class="sort-pause">Ⅱ Pause</button></div>'+
      '<div class="sort-floor"><canvas aria-hidden="true"></canvas><div class="sort-lanes">'+
      [0,1,2].map(i=>'<button data-lane="'+i+'"><span>Band '+(i+1)+'</span></button>').join('')+'</div></div>'+
      '<div class="sort-console"><div class="sort-radio"><img alt=""><div><b></b><div class="sort-message"></div></div></div>'+
      '<div class="sort-ticket"><div><b></b><div class="sort-clue" role="status"></div></div><i class="sort-code"></i></div></div>'+
      '<div class="sort-modal" hidden><div class="sort-dialog" role="dialog" aria-modal="true" aria-label="Gepäckhalle"><b></b><h2></h2><p></p>'+
      '<div class="sort-actions"><button id="sortingNext"></button><button class="sort-quit">Zum Hauptmenü</button></div></div></div>';
    document.body.append(root);
    ctx=$('canvas').getContext('2d',{alpha:false});bg=document.createElement('canvas');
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
    round=errors=elapsed=transition=wrongUntil=0;marked=null;lastDraw=chosen=-1;focusIndex=1;
    present();resize();frame=requestAnimationFrame(loop);
  }
  function stop(){
    active=false;cancelAnimationFrame(frame);events?.abort();root?.remove();
    root=bg=ctx=lanes=events=null;
  }
  function loop(time){
    if(!active||paused||finished)return;
    if((!calm||chosen!==-1||marked!==null)&&time-lastDraw>=(calm?45:1000/40)){
      lastDraw=time;
      if(chosen!==-1&&now()>=wrongUntil){lanes[chosen].classList.remove('is-wrong');chosen=-1;}
      if(marked!==null&&now()-transition>=(calm?.17:.47))next();
      if(!finished)draw();
    }
    if(!finished)frame=requestAnimationFrame(loop);
  }
  // Static hangar architecture is cached on resize; only the belt and cases move.
  function resize(){
    if(!active)return;
    const floor=$('.sort-floor');
    w=Math.max(1,floor.clientWidth);h=Math.max(1,floor.clientHeight);
    ratio=Math.min(devicePixelRatio||1,Math.sqrt(1600000/(w*h)));
    for(const c of [ctx.canvas,bg]){
      c.width=Math.round(w*ratio);c.height=Math.round(h*ratio);
      c.getContext('2d').setTransform(c.width/w,0,0,c.height/h,0,0);
    }
    hall(bg.getContext('2d'));draw();
  }
  function grad(c,x1,y1,x2,y2,a,b){
    const g=c.createLinearGradient(x1,y1,x2,y2);g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  function rect(c,x,y,width,height,color,r=0){
    c.fillStyle=color;
    if(r){c.beginPath();c.roundRect(x,y,width,height,r);c.fill();}
    else c.fillRect(x,y,width,height);
  }
  function poly(c,fill,...points){
    c.fillStyle=fill;c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.fill();
  }
  function text(c,copy,x,y,size,color,max){
    c.fillStyle=color;c.font='900 '+size+'px Arial';c.textAlign='center';c.textBaseline='middle';
    c.fillText(copy,x,y,max);
  }
  function beltX(i,t,off=0){return w*(.5+((i-1)/3+off)*(.39+.61*t));}
  const beltY=t=>h*(.29+.52*t);
  function hall(c){
    const unit=Math.min(h,w*.7);
    rect(c,0,0,w,h,grad(c,0,0,0,h,'#718a95','#14242d'));
    // Overhead trusses and rows of skylights.
    rect(c,0,0,w,h*.18,'#182b38');
    for(let i=-4;i<=4;i++){
      const x=w*(.5+i*.14),u=w*(.5+i*.064);
      poly(c,'#394d58',x,0,x+w*.12,0,u+w*.048,.154*h,u,.154*h);
      if(i%2===0)poly(c,'#e7fcff',x+.036*w,0,x+.061*w,0,u+.027*w,.126*h,u+.016*w,.126*h);
      poly(c,'#0e202b',x,0,x+.012*w,0,u+.004*w,.155*h,u,.155*h);
    }
    for(const y of [.058,.113,.145])rect(c,0,h*y,w,unit*.012,'#0b1b24');
    for(let i=0;i<5;i++){
      const l=w*(.27+.116*i);
      rect(c,l-1,.16*h,unit*.012,.16*h,'#324752');
    }
    // Apron windows use a warm gradient contrasting with the loading floor.
    for(const side of [-1,1]){
      c.save();
      if(side===1){c.translate(w,0);c.scale(-1,1);}
      poly(c,grad(c,0,.08*h,0,.45*h,'#49778e','#ffcd93'),0,.072*h,.274*w,.154*h,.274*w,.312*h,0,.522*h);
      for(let i=0;i<12;i++){
        const x=i*.024*w;
        const top=h*(.248+.054*Math.sin(3.16*i+.6));
        rect(c,x,top,.023*w,.14*h,'#394758');
        for(let k=0;k<2;k++)rect(c,x+.004*w+k*.008*w,top+.017*h,.005*w,.009*h,'#ffcf72');
      }
      for(let i=0;i<7;i++){
        const x=.046*w*i;
        rect(c,x,.063*h,.007*w,.4*h,'#20333d');
        rect(c,x+.005*w,.085*h,.002*w,.4*h,'#94abb4');
      }
      poly(c,'#0e2531',0,.064*h,.279*w,.147*h,.279*w,.165*h,0,.096*h);
      poly(c,'#0e202c',0,.42*h,.279*w,.285*h,.279*w,.39*h,0,.54*h);
      poly(c,'#d6a246',0,.4*h,.279*w,.282*h,.279*w,.29*h,0,.413*h);
      rect(c,w*.073,h*.13,w*.044,h*.15,'#112832');
      rect(c,w*.077,h*.143,w*.036,h*.125,'#214251');
      c.restore();
      text(c,side<0?'B':'7',w*(side<0?.095:.905),.206*h,unit*.097,'#ffcd55',w*.034);
    }
    poly(c,grad(c,0,h*.27,0,h,'#536975','#101e26'),0,h*.448,w*.28,h*.276,w*.72,h*.276,w,h*.448,w,h,0,h);
    for(let i=-10;i<=10;i++)poly(c,'#94b3bb35',w*(.5+i*.04),.29*h,w*(.502+i*.04),.29*h,w*(.505+i*.16),h,w*(.5+i*.16),h);
    for(let i=0;i<3;i++){
      const x=beltX(i,0),b=w*.126;
      rect(c,x-b/2,h*.145,b,h*.148,'#82989f');
      rect(c,x-b*.453,h*.16,b*.906,h*.134,'#07151e');
      for(let k=0;k<10;k++)rect(c,x-b*.42+b*.085*k,.17*h,b*.06,.091*h,'#182a34');
      rect(c,x-b*.47,h*.152,b*.94,unit*.012,'#dba942');
      rect(c,x-b*.45,h*.13,b*.16,.015*h,'#a4ffdf');
    }
    const plateW=Math.min(w*.41,h*1.25);
    rect(c,(w-plateW)/2,h*.025,plateW,h*.095,'#061924');
    rect(c,(w-plateW)/2,h*.025,plateW,unit*.007,'#a3bac4');
    text(c,'↓   B7   /   MALLORCA',(w/2),.077*h,Math.max(12,unit*.057),'#ffdc70',plateW*.89);
    for(let i=0;i<3;i++){
      const track=(offset,t)=>beltX(i,t,offset);
      const edge=(l,r,color)=>poly(c,color,track(l,0),beltY(0),track(r,0),beltY(0),track(r,1.4),beltY(1.4),track(l,1.4),beltY(1.4));
      edge(-.163,.163,'#07151e');
      edge(-.157,.157,'#81939b');
      edge(-.145,.145,grad(c,0,h*.25,0,h,'#263c48','#0c1e28'));
      for(const dir of [-1,1]){
        edge(.153*dir,.157*dir,'#d9e3e6');
        edge(.134*dir,.14*dir,'#c89129');
        for(let k=0;k<21;k++){
          const t=k*.056;
          poly(c,'#07171c',track(.14*dir,t+.019),beltY(t+.019),track(.134*dir,t),beltY(t),track(.134*dir,t+.02),beltY(t+.02),track(.14*dir,t+.039),beltY(t+.039));
        }
      }
    }
  }
  function emblem(c,symbol,x,y,r){
    c.save();c.translate(x,y);c.scale(r,r);
    const ink='#0e2433';
    function circle(x,y,r,col=ink){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill();}
    circle(0,0,1,'#fff4d1');
    if(symbol===0){
      circle(0,.24,.43);circle(-.6,-.23,.175);circle(.6,-.23,.175);
      circle(-.23,-.57,.18);circle(.23,-.57,.18);
    }else if(symbol===1){
      const points=[];
      for(let i=0;i<10;i++){
        const a=Math.PI*i/5,r=i%2?.36:.84;points.push(Math.sin(a)*r,-Math.cos(a)*r);
      }
      poly(c,ink,...points);
    }else if(symbol===2){
      circle(-.31,-.21,.405);circle(.31,-.21,.405);
      poly(c,ink,-.675,-.03,.675,-.03,0,.75);
    }else{
      c.fillStyle=ink;c.beginPath();c.ellipse(.17,0,.59,.39,0,0,Math.PI*2);c.fill();
      poly(c,ink,-.71,-.46,-.17,0,-.71,.46);circle(.43,-.08,.09,'#fff4d1');
    }
    c.restore();
  }
  function suitcase(c,bag,i,t,alpha,front){
    const x=beltX(i,t),base=beltY(t),factor=.39+.61*t;
    const width=Math.min(w*.276,h*.655)*factor;
    const height=Math.min(h*.444,w*.31)*factor;
    const [name,paint,shade]=colors[bag.color];
    c.save();c.globalAlpha=alpha;c.translate(x,base);
    const r=width*.068;
    c.fillStyle='#02080e88';c.beginPath();c.ellipse(0,0,width*.54,height*.12,0,0,Math.PI*2);c.fill();
    for(const side of [-1,1]){
      rect(c,side*.34*width-r*.66,-height*.13,r*1.32,height*.135,'#030b12',r*.42);
      rect(c,side*.121*width-r*.29,-height*1.11,r*.58,height*.16,'#091520',r*.2);
    }
    rect(c,-width*.146,-height*1.127,width*.292,height*.056,'#10222d',r*.29);
    rect(c,-width*.48,-height*.993,width*.96,height*.92,shade,r);
    rect(c,-width*.46,-height*.984,width*.92,height*.9,paint,r);
    rect(c,-width*.48,-height*.914,width*.96,height*.864,'#08131f',r);
    rect(c,-width*.46,-height*.89,width*.92,height*.83,front?grad(c,0,-height*.88,0,0,paint,shade):paint,r);
    for(const side of [-1,1]){
      rect(c,(side*.35-.032)*width,-height*.96,width*.064,height*.885,'#17232bce',r*.25);
      rect(c,(side*.35-.038)*width,-height*.54,width*.076,height*.111,'#b3c8c6',r*.13);
      rect(c,(side*.35-.027)*width,-height*.524,width*.054,height*.071,'#263640');
      for(const u of [.22,.28])rect(c,side*u*width,-height*.78,width*.016,height*.46,'#ffffff31',r*.14);
    }
    if(front){
      const size=Math.min(height*.166,width*.182);
      emblem(c,bag.symbol,0,-height*.666,size);
      rect(c,-width*.41,-height*.456,width*.82,height*.245,'#fff7dc',r*.38);
      text(c,'TED '+flights[bag.flight],0,-height*.326,Math.min(width*.174,height*.208),'#071822',width*.736);
      rect(c,-width*.26,-height*.22,width*.52,height*.16,'#112433',r*.26);
      text(c,name.toUpperCase(),0,-height*.137,Math.min(width*.108,height*.132),'#fff',width*.45);
    }
    c.restore();
  }
  function draw(){
    if(!active||!w||!h||round>=total)return;
    const time=now(),drift=calm?0:time;
    const progress=marked===null||calm?0:clamp((time-transition)/.47);
    const u=progress*progress*(3-2*progress);
    const c=ctx;c.drawImage(bg,0,0,w,h);
    for(let i=0;i<3;i++){
      for(let k=0;k<25;k++){
        const t=((drift*.175+k/25)%1)**1.31*1.4;
        const l=beltX(i,t,-.132),r=beltX(i,t,.132);
        rect(c,l,beltY(t),r-l,1.1+t*1.7,'#6177856b');
        rect(c,l,beltY(t)+1+t*1.7,r-l,1.2+t,'#050f15');
      }
      const glow=marked===i?'#78ffbd':chosen===i?'#ff4e3c':'#ffbd41';
      const offset=beltX(i,.79),span=Math.min(w*.24,h*.42);
      rect(c,offset-span*.5,h*.825,span,3,glow);
    }
    if(round+1<total){
      for(let i=0;i<3;i++)suitcase(c,cards[round+1].bags[i],i,.09+u*.91,.73+u*.27,u>.38);
    }
    for(let i=0;i<3;i++){
      suitcase(c,cards[round].bags[i],i,1+(marked===i?.85:-.18)*u,1-u,true);
    }
  }
  return {start,stop,pause,resume};
};
