/* GOLD MEINER! · Ein Lauf pro Modus, eine Uhr und ein Satz Eingaben. */
((GM) => {
  'use strict';
  const $ = id => document.getElementById(id);
  const button = act => document.querySelector('[data-act="'+act+'"]');
  const sound=GM.Sound, art=GM.art;
  const ctx=$('field').getContext('2d',{alpha:false});
  const gauge=$('gauge').getContext('2d'), shop=$('shopart').getContext('2d');
  const day = () => Math.floor(Date.now()/86400000);
  const modes={
    classic:['Klassisch','60 Sekunden · 25 Level'],
    relaxed:['Entspannt','90 Sekunden · ruhigere Kralle'],
    hard:['Schwer','Mehr Steine · höhere Ziele'],
    practice:['Übung','Freies Graben und zwei Aufgaben'],
    endless:['Endlos','Unbegrenzt viele Schichten'],
    daily:['Tagesmine','Gleiche Mine und Preise für alle']
  };
  const titles=GM.titles={gold1:'Goldsplitter',gold2:'Goldstück',gold3:'Goldklumpen',gold4:'Riesennugget',
    rock1:'Kiesel',rock2:'Felsbrocken',ball:'Wollknäuel',fish:'Fischli',burger:'Burger',cheese:'Schweizer Käse',
    can:'Nassfutter',premium:'Miau Royal',golden:'Goldene Dose',dry:'Trockenfutter',diamond:'Diamant',ruby:'Rubin',
    cart:'Diamantlore',mole:'Maulwurf',mouse:'Maus',bird:'Grubenvogel',martin:'Martin',diana:'Diana',lara:'Lara',
    carrot:'Karotte',tnt:'TNT-Fass',bag:'Wundertüte',box:'Getränkekiste'};
  const chf=GM.chf=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,"'")+' CHF';
  const storageKey='nassfutter.gold-meiner.v1';
  const data={v:1,mode:'classic',sound:true,music:true,endless:false,runs:{},best:{}};
  let mode, g, startState, scene='loading', fx, previous=0, lineUntil=0, savedAt=0, selected=0;
  let shopTime=0, shopping=false, shopPose='shop', shopReaction=0, lastFocus;
  let noticeTimer, lastBuffs, drawnCash, lastTime, updateNeeded=false, blocked=false;
  const actName = id => modes[id][0];
  function notice(message){
    $('notice').className='warning';
    $('notice').textContent=message;
    $('notice').hidden=false;
    clearTimeout(noticeTimer);
    noticeTimer=setTimeout(()=>{$('notice').hidden=true},4800);
  }
  function load(){
    try{
      const src=JSON.parse(localStorage.getItem(storageKey)||'null');
      if(!src)return;
      if(src.v!==1 || !src.runs || !src.best) throw Error();
      let broken=false;
      for (const id of Object.keys(modes)){
        const slot=src.runs[id], score=src.best[id];
        if(id==='daily' && src.dailyDate!==day())continue;
        if(score && Number.isSafeInteger(score.money) && score.money>=0 && Number.isSafeInteger(score.level) && score.level>0)
          data.best[id]={money:score.money,level:score.level};
        if(!slot || id==='practice')continue;
        const round=GM.restore(slot.g), start=GM.restore(slot.start);
        if(round && start && round.mode===id && start.mode===id && start.level===round.level &&
            start.status==='playing' && start.elapsed===0 && ['playing','won'].includes(round.status)) {
          data.runs[id]={g:GM.save(round),start:GM.save(start)};
        } else broken=true;
      }
      if(Object.hasOwn(modes,src.mode))data.mode=src.mode;
      data.dailyDate=src.dailyDate;
      data.endless=src.endless===true;
      data.music=src.music!==false;
      data.sound=src.sound!==false;
      if(broken)notice('Ein beschädigter Lauf konnte nicht geladen werden.');
    }catch(e){
      blocked=e.name==='SecurityError';
      notice(blocked?'Speicher gesperrt. Fortschritt gilt nur in diesem Fenster.':'Spielstand unlesbar. Ted beginnt neu.');
    }
  }
  function store(){
    if(blocked)return;
    try{localStorage.setItem(storageKey,JSON.stringify(data))}
    catch{blocked=true;notice('Speichern nicht möglich. Der Lauf bleibt in diesem Fenster.')}
  }
  function persist(){
    if(!g || g.mode==='practice') return;
    if(g.status==='playing' || g.status==='won') data.runs[g.mode]={g:GM.save(g),start:startState};
    else delete data.runs[g.mode];
    savedAt=g.elapsed;store();
  }
  function record(){
    if(g.mode==='practice')return;
    const best=data.best[g.mode];
    if(!best || best.money<g.money || best.money===g.money && best.level<g.level)
      data.best[g.mode]={money:g.money,level:g.level};
    if(g.status==='complete')data.endless=true;
  }
  function screen(name){
    scene=name;
    $('stage').dataset.scene=name;
    const front=['menu','guide','scores','confirm','exercises'].includes(name);
    $('menu').hidden=!front;
    $('game').hidden=!['game','paused','lost','won','complete','result'].includes(name);
    $('shop').hidden=name!=='shop';
    $('overlay').hidden=['menu','game','shop'].includes(name);
    $('tools').hidden=!$('overlay').hidden;
    for(const id of ['menu','game','shop'])$(id).inert=!$('overlay').hidden;
    button('pause').hidden=name!=='game';
    button('shop-menu').hidden=name!=='shop';
    sound.scene(front?'menu':name);
    previous=performance.now();
  }
  function settings(){
    for (const key of ['sound','music']){
      const label=(key==='music'?'Musik':'Ton')+(data[key]?' ausschalten':' einschalten');
      button(key).title=label;
      button(key).setAttribute('aria-pressed',data[key]);
      button(key).setAttribute('aria-label',label);
    }
    sound.enable(data.sound);sound.music(data.music);
  }
  function refreshDay(){
    if(data.dailyDate===day())return;
    delete data.runs.daily;
    delete data.best.daily;
    data.dailyDate=day();
  }
  function menu(){
    refreshDay();
    const from=scene;
    screen('menu');
    g=null;shopping=false;
    const slot=data.runs[mode], locked=mode==='endless'&&!data.endless;
    $('mode').textContent=actName(mode);
    $('rules').textContent=locked?'Schliesse zuerst Level 25 ab':mode==='daily'?new Date().toISOString().slice(0,10)+' · Wechsel 00 Uhr UTC':modes[mode][1];
    $('start').classList.toggle('resume',!!slot||locked);
    $('start').innerHTML=locked?'Gesperrt':'<svg><use href="#play"/></svg>'+(slot?'Weiter · '+slot.g.level:'Spielen');
    $('start').disabled=locked;
    $('fresh').hidden=!slot;
    if(from==='exercises')$('start').focus({preventScroll:true});
    else if(['guide','scores','confirm'].includes(from)) lastFocus?.focus({preventScroll:true});
  }
  function modal(name,sub,title,content,actions){
    lastFocus=document.activeElement;
    screen(name);
    $('subhead').textContent=sub;
    $('heading').textContent=title;
    $('copy').innerHTML=content;
    $('actions').replaceChildren();
    for(const [key,label,detail] of actions){
      const b=document.createElement('button');b.dataset.act=key;
      b.className=$('actions').childElementCount?'brass':'go';b.textContent=label;
      if(detail){
        const small=document.createElement('small');small.textContent=detail;b.append(small);
      }
      $('actions').append(b);
    }
    $('actions').firstElementChild.focus({preventScroll:true});
  }
  function guide(){
    modal('guide','So geht’s','Im richtigen Winkel',
      '<p><b>Tippen, Klick, ↓ oder Leertaste</b> löst die pendelnde Kralle aus. Sie packt den ersten Fund auf ihrem Weg. Schweres Gold braucht Zeit, Diamanten sind blitzschnell oben.</p>'+
      '<p><b>↑, W, Rechtsklick oder Dynamit</b> befreit die Kralle. Karotten kosten 2 Sekunden. TNT-Fässer sprengen alles in der Nähe. Die WG entkommt am Fallschirm.</p>'+
      '<p>Erreiche das Geldziel bis zum Schichtende. Der letzte Schuss zählt noch. Einkäufe gehen vom Guthaben ab.</p>'+
      '<p><b>P oder Esc</b> pausiert. <b>F</b> schaltet das Vollbild um.</p>',[['menu','Verstanden'],['practice','Üben']]);
  }
  function scores(){
    const table=Object.keys(modes).filter(id=>id!=='practice').map(id=>{
      const best=data.best[id];
      return '<div class="row"><span>'+actName(id)+'</span><strong>'+(best?'Level '+best.level+' · '+chf(best.money):'–')+'</strong></div>';
    }).join('');
    modal('scores',blocked?'In diesem Fenster':'Auf diesem Gerät','Rekorde',table+
      '<p>'+(data.endless?'Endlosmodus freigeschaltet!':'Schliesse Level 25 ab, um endlos zu graben.')+'</p>',[['menu','Zurück']]);
  }
  function exercises(){
    modal('exercises','Übungsfeld','Was übst du heute?','',[
      ['free','Freies Graben','Ohne Zeitlimit. Vergleiche Wert und Zugdauer.'],
      ...Object.entries(GM.exercises).map(([key,o])=>[key,o.title,o.task]),
      ['menu','Zurück']
    ]);
  }
  function result(){
    let detail;
    if(g.exercise==='window'){
      detail=g.success?'Maulwurf gefangen! Sein Diamant ist an der Winde.':
        (g.lastCatch==='martin'?'Du hast Martin gegriffen.':'Die Kralle blieb leer.')+
        (g.passage?' Du hast '+(g.passage==='ahead'?'vor':'hinter')+' dem Maulwurf vorbeigegriffen.':'');
    }else{
      detail=chf(g.money)+' von '+chf(g.target)+'. '+
        (g.success?'Beide Diamanten sind oben!':g.lastCatch==='gold4'?'Das Gold hat zu viel Zeit gekostet.':
          g.money?'Ein Diamant fehlt noch.':'Ziele auf die beiden Diamanten am Rand.');
    }
    modal('result',GM.exercises[g.exercise].title,g.success?'Geschafft!':'Ziel verfehlt',
      '<p>'+detail+'</p>',[['restart','Noch einmal'],['practice','Übungen'],['menu','Hauptmenü']]);
  }
  function pause(){
    if(scene!=='game')return;
    persist();
    const active=Object.keys(g.upgrades).filter(id=>g.upgrades[id]).map(id=>GM.upgradeNames[id]);
    modal('paused',actName(g.mode)+' · '+GM.worldName(g.world),'Pause',
      '<p>'+roundName()+'</p>'+
      (active.length?'<p><b>Aktiv</b> · '+active.join(', ')+'</p>':'')+
      '<p>'+(g.exercise?GM.exercises[g.exercise].task:g.mode==='practice'?'Freies Graben ohne Zeitlimit.':blocked?'Lauf in diesem Fenster verfügbar.':'Fortschritt gespeichert.')+'</p>',
      [['resume','Weiter'],['restart',g.exercise?'Noch einmal':'Level neu'],
        ...(g.mode==='practice'?[['practice','Übungen']]:[]),['menu','Hauptmenü']]);
  }
  function finish(){
    set('money',chf(g.money));set('hint','');
    if(g.exercise)return result();
    record();persist();
    const win=g.status!=='lost', final=g.status==='complete';
    const last=fx.events.find(e=>e.type==='deliver');
    const box=fx.events.find(e=>e.type==='open');
    const action=win?(final?['endless',data.runs.endless?'Endlos fortsetzen':'Endlos spielen']:['shop','Zu Lara']):['restart','Noch mal'];
    modal(g.status,actName(g.mode)+' · Level '+g.level,
      final?'Alle 25 geschafft!':win?'Schicht geschafft!':'Ziel verfehlt',
      '<p>'+g.catches+(g.catches===1?' Fang':' Fänge')+' · '+chf(g.money-g.startMoney)+' verdient</p>'+
      (last?'<p>Letzter Fang · '+(box?.text || titles[last.kind])+(last.amount?' +'+chf(last.amount):'')+'</p>':'')+
      '<p class="total">'+chf(g.money)+'</p><p>Ziel '+chf(g.target)+'</p>'+
      '<p><b>'+(final?'Der Endlosmodus ist jetzt frei!':win?'Noch eine Schicht? Lara hat Nachschub.':'Es fehlen '+chf(g.target-g.money)+'.')+'</b></p>'+
      (!win?'<p id="overLine"></p>':''),[action,['menu','Hauptmenü']]);
    if($('overLine'))$('overLine').textContent=$('line').textContent;
    set('line','');
  }
  function roundName(){
    if(g.mode==='practice')return g.exercise?GM.exercises[g.exercise].title:'Probebohrung';
    if(g.mode!=='endless')return GM.levelName(g.level);
    return 'Schacht '+g.level+(g.belts.length?' · '+GM.shaftName(g.level,g.seed):'');
  }
  function enter(game,checkpoint){
    g=game;mode=g.mode;
    startState=checkpoint || GM.save(g);
    $('hint').classList.toggle('belt',!!g.belts?.length);
    fx={events:[],turn:GM.turn(g.claw.length),age:5,mood:'idle',shake:0};
    lastTime=-1;lastBuffs=null;drawnCash=g.money;lineUntil=0;
    $('line').textContent='';
    $('location').innerHTML='<small>'+actName(g.mode)+'</small>'+GM.worldName(g.world);
    set('terrainName',roundName());
    if(g.mode!=='practice'){data.mode=mode;persist()}
    if(g.status==='won'){openShop();return}
    screen('game');resize();hud();draw();
  }
  function begin(id){
    if(id==='endless'&&!data.endless)return;
    const seed=id==='daily'?day():crypto.getRandomValues(new Uint32Array(1))[0];
    enter(GM.create(id,1,0,2,seed));
  }
  function start(){
    if(scene!=='menu'||$('start').disabled)return;
    if(mode==='practice')return exercises();
    refreshDay();
    const run=data.runs[mode];
    if(run)enter(GM.restore(run.g),run.start);
    else begin(mode);
  }
  function say(text,duration=2.85){
    $('line').textContent=text;
    lineUntil=(g?.elapsed||0)+duration;
  }
  sound.onLine=text=>say(text);
  const lives={goal:1.45,deliver:1.24,open:1.48,bonus:1.85,carrot:.93,explosion:.79,escape:1.75};
  function events(){
    for(const e of GM.drain(g)){
      sound.event(e,g);
      if(e.type==='explosion')fx.shake=5.8;
      if(e.type==='deliver'||e.type==='carrot'){fx.age=0;fx.mood=g.reaction||e.kind}
      if(lives[e.type])fx.events.push({...e,at:g.elapsed,life:lives[e.type]});
    }
  }
  function set(id,value){
    if($(id).textContent!==String(value))$(id).textContent=value;
  }
  function hud(){
    $('martinWarning').hidden=!g.warning;
    const clock=Number.isFinite(g.time)?Math.ceil(g.time):'∞';
    if(lastTime!==clock){
      set('time',clock==='∞'?clock:clock+' s');lastTime=clock;
      $('clock').classList.toggle('urgent',clock<=10);
    }
    set('level',g.mode==='practice'?'Übung':g.level);
    set('money',chf(drawnCash));set('target',g.exercise==='window'?'Maulwurf':g.target?chf(g.target):'Frei');
    const pct=g.target?Math.min(1,g.money/g.target):0;
    $('fill').style.transform='scaleX('+pct+')';$('fill').classList.toggle('done',pct>=1);
    set('ammo','×'+g.dynamite);
    $('blast').disabled=!GM.canBlast(g);
    $('cash').classList.toggle('wide',Math.max(g.target,g.money)>=100000);
    $('cash').classList.toggle('long',Math.max(g.target,g.money)>=1000000);
    $('terrainName').hidden=Object.values(g.upgrades).some(Boolean);
    $('blast').title=g.dynamite?'Fang lösen (W oder ↑)':'Kein Dynamit mehr';
    const buffs=Object.keys(g.upgrades).filter(k=>g.upgrades[k]);
    if(lastBuffs!==buffs.join(',')){
      lastBuffs=buffs.join(',');
      $('buffs').replaceChildren(...buffs.map(k=>makeIcon(k,GM.upgradeNames[k])));
    }
    if(g.elapsed>=lineUntil)set('line','');
    let hint='';
    if(g.exercise && !g.shots)hint=g.exercise==='window'?'Ein Schuss für den Maulwurf. Achte auf den Filter!':'Zwei Züge vor Schluss · Der letzte Schuss zählt!';
    else if(!g.shots && g.level===1)hint=matchMedia('(pointer: coarse)').matches?
      'Tippe, wenn die Kralle auf deinen Fund zeigt.':'Im richtigen Winkel klicken oder Leertaste drücken';
    else if(!g.shots && g.elapsed<2.8)hint=GM.worldName(g.world)+' · '+roundName();
    else if(g.mode==='practice'&&g.claw.item){
      const o=g.claw.item;
      hint=titles[o.kind]+' · '+(o.value?chf(o.value):'Spezialfund')+' · '+o.pull.toLocaleString('de-CH')+' s für 70 % Tiefe';
    }else if(g.level===1&&g.shots<=4 && GM.canBlast(g) && ['rock1','rock2','martin'].includes(g.claw.item.kind))
      hint='Zu schwer? Mit Dynamit, ↑ oder W lösen';
    if(!g.time)hint=g.status==='playing'?'Letzter Schuss zählt!':'';
    if(g.level>1 && !g.shots && $('terrainName').offsetWidth)hint='';
    if(g.belts?.length && !g.shots && g.elapsed<3.5)
      hint='Vorhalten! TNT sprengt auch die Ladung.';
    set('hint',$('line').textContent?'':hint);
  }
  function draw(){
    if(!g)return;
    art.field(ctx,g,fx);
    if($('gauge').offsetWidth)art.gauge(gauge,g);
  }
  function resize(){
    const w=$('board').clientWidth;
    if(!w)return;
    const scale=Math.min(2,Math.max(1,w*devicePixelRatio/1200));
    if(ctx.canvas.width!==Math.round(1200*scale)){
      ctx.canvas.width=Math.round(1200*scale);ctx.canvas.height=Math.round(760*scale);
    }
    updateNeeded=true;
  }
  function makeIcon(k,label=''){
    const c=document.createElement('canvas');c.width=c.height=160;
    c.setAttribute('aria-label',label);c.title=label;
    return art.icon(c,k);
  }
  function setOffer(i){
    selected=i;
    const o=g.offers[i],after=g.money-o.price;
    Array.from($('offers').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    const result=o.bought?'Schon eingepackt.':after<0?'Es fehlen '+chf(-after)+' für diesen Einkauf.':
      'Nach Kauf '+chf(after)+' · Noch nötig '+chf(Math.max(0,g.nextTarget-after));
    $('info').innerHTML='<strong>'+o.name+'</strong><span class="separator"> · </span>'+o.description+'<em>'+result+'</em>';
    $('buy').disabled=shopping||o.bought||after<0;
    set('buy',o.bought?'Gekauft':'Kaufen · '+chf(o.price));
    set('balance',chf(g.money));set('goal',chf(g.nextTarget));set('need',chf(Math.max(0,g.nextTarget-g.money)));
  }
  function openShop(){
    screen('shop');shopping=false;shopTime=0;shopReaction=0;shopPose='shop';
    set('quote','Die Garantie endet beim ersten Martin.');
    $('offers').replaceChildren(...g.offers.map((o,i)=>{
      const b=document.createElement('button');b.className='offer';b.dataset.index=i;
      b.setAttribute('aria-label',o.name+' · '+chf(o.price));
      const tag=document.createElement('span');tag.textContent=o.bought?'Verkauft':chf(o.price);
      b.append(makeIcon(o.id),tag);
      if(o.bought)b.classList.add('sold');
      return b;
    }));
    $('continue').disabled=false;
    set('continue','Zu Level '+(g.level+1));
    setOffer(Math.max(0,g.offers.findIndex(o=>!o.bought)));art.shop(shop,0,'shop');
  }
  function purchase(){
    if(shopping)return;
    const o=g.offers[selected];
    if(!GM.buy(g,o.id))return;
    events();persist();
    const b=$('offers').children[selected];b.classList.add('sold');
    b.querySelector('span').textContent='Verkauft';
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)
      b.querySelector('canvas').animate([{transform:'translateY(-.5em) scale(1.2)'},{transform:'translateY(-2em) rotate(15deg)',opacity:0},{opacity:.42}],{duration:410});
    setOffer(selected);
    set('quote',o.id==='insurance'?'Für Karotten haften wir jetzt also doch.':'Kommt auf die Spesen der Geschäftsleitung!');
    shopPose='happy';shopReaction=.96;
  }
  function leaveShop(){
    if(shopping)return;
    shopping=true;$('continue').disabled=$('buy').disabled=true;
    const bought=g.offers.some(o=>o.bought);
    shopPose=bought?'happy':'sad';shopReaction=bought?.52:1.06;
    set('quote',bought?'Glück auf, Ted!':'Nur schauen kostet übrigens auch.');
  }
  function strike(blast){
    if(scene!=='game')return;
    sound.unlock();
    if(blast?GM.blast(g):GM.fire(g)){events();hud();draw()}
  }
  async function full(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{notice('Vollbild ist hier nicht verfügbar.')}
  }
  function action(key){
    sound.unlock();
    switch(key){
      case 'prev':case 'next':{
        const ids=Object.keys(modes);
        mode=ids[(ids.indexOf(mode)+(key==='next'?1:-1)+ids.length)%ids.length];
        data.mode=mode;store();menu();break;
      }
      case 'start':start();break;
      case 'fresh':modal('confirm',actName(mode),'Neu anfangen?','Der bisherige Lauf in diesem Modus wird ersetzt. Dein Rekord bleibt.',[['menu','Zurück'],['new','Neu anfangen']]);break;
      case 'new':begin(mode);break;
      case 'practice':exercises();break;
      case 'free':begin('practice');break;
      case 'window':case 'two':enter(GM.exercise(key));break;
      case 'endless':
        if(data.runs.endless){
          const slot=data.runs.endless;
          enter(GM.restore(slot.g),slot.start);
        }else begin(key);
        break;
      case 'shop-menu':if(!shopping)menu();break;
      case 'menu':menu();break;
      case 'guide':guide();break;
      case 'scores':scores();break;
      case 'sound':case 'music':data[key]=!data[key];settings();store();break;
      case 'pause':pause();break;
      case 'resume':screen('game');break;
      case 'restart':
        if(g.exercise)enter(GM.exercise(g.exercise));
        else enter(GM.restore(startState),startState);
        break;
      case 'shop':openShop();break;
      case 'buy':purchase();break;
      case 'continue':leaveShop();break;
      case 'full':full();break;
      case 'fire':case 'blast':strike(key==='blast');break;
    }
  }
  $('stage').addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.dataset.index!==undefined){if(!shopping)setOffer(+b.dataset.index);return}
    if(e.detail && ['fire','blast'].includes(b.dataset.act))return;
    action(b.dataset.act);
  });
  $('game').addEventListener('pointerdown',e=>{
    if(scene!=='game'||!e.isPrimary||![0,2].includes(e.button))return;
    const act=e.target.closest('button')?.dataset.act;
    e.preventDefault();strike(e.button===2||act==='blast');
  });
  $('game').addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||scene==='loading')return;
    const key=e.code;
    if(key==='Tab'&&!$('overlay').hidden){
      const list=[...$('actions').children],i=list.indexOf(document.activeElement);
      list[(i+list.length+(e.shiftKey?-1:1))%list.length].focus();
      e.preventDefault();return;
    }
    if(!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyW','KeyF','Space','KeyP','Escape'].includes(key))return;
    if(key==='Space' && scene!=='game' && document.activeElement.matches('button'))return;
    e.preventDefault();if(e.repeat)return;
    if(key==='KeyF')full();
    else if(key==='Escape'||key==='KeyP'){
      if(scene==='game')pause();
      else if(scene==='paused')action('resume');
      else if(['guide','scores','confirm','shop','exercises','result'].includes(scene)&&!shopping)menu();
    }else if(scene==='game'){
      if(key==='ArrowUp'||key==='KeyW')strike(true);
      if(key==='ArrowDown'||key==='Space')strike(false);
    }else if(scene==='menu'){
      if(key==='Space')action('start');
      if(key==='ArrowLeft'||key==='ArrowRight')action(key==='ArrowRight'?'next':'prev');
    }
  });
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();previous=performance.now()});
  window.addEventListener('pagehide',()=>{if(scene==='game'||scene==='shop')persist()});
  new ResizeObserver(resize).observe($('board'));
  function frame(now){
    const dt=Math.max(0,(now-previous)*.001);previous=now;
    if(scene==='game'){
      if(dt>.65){pause()}
      else {
        const length=g.claw.length, elapsed=g.elapsed;
        GM.step(g,dt);fx.age+=dt;fx.turn=GM.turn(g.claw.length);
        fx.shake=Math.max(0,fx.shake-dt*25);
        fx.events=fx.events.filter(e=>g.elapsed-e.at<e.life);
        events();sound.update(g,length-g.claw.length,g.elapsed-elapsed);
        drawnCash+=Math.sign(g.money-drawnCash)*Math.min(Math.abs(g.money-drawnCash),Math.ceil(dt*Math.max(80,Math.abs(g.money-drawnCash)*12)));
        hud();draw();
        if(g.status!=='playing')finish();
        else if(g.mode!=='practice'&&g.elapsed-savedAt>=1.5)persist();
      }
    }else if(scene==='shop'&&!document.hidden){
      shopTime+=dt;shopReaction-=dt;
      if(shopReaction<=0&&shopping){shopping=false;enter(GM.next(g))}
      else art.shop(shop,shopTime,shopReaction>0?shopPose:'shop');
    }else if(updateNeeded && !$('game').hidden)draw();
    updateNeeded=false;
    requestAnimationFrame(frame);
  }
  async function init(){
    if(!document.fullscreenEnabled)button('full').hidden=true;
    await Promise.all([art.load(),document.fonts.load('24px Lilita'),document.fonts.load('800 24px Nunito')]);
    $('notice').hidden=true;load();mode=data.mode;settings();
    art.icon($('stick'),'dynamite');menu();
    requestAnimationFrame(frame);
  }
  init().catch(e=>{console.error(e);$('notice').textContent='Laden fehlgeschlagen. Bitte Spielordner und lokale Bilder prüfen.'});
})(window.GM);
