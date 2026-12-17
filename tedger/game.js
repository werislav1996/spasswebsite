(() => {
  'use strict';
  const $=id=>document.getElementById(id),L=TedLevels,E=TedEngine;
  const icon=(id,cls='')=>'<svg aria-hidden="true" class="'+cls+'"><use href="#i-'+id+'"/></svg>';
  const button=(id,label,cls='action')=>'<button class="'+cls+'" data-do="'+id+'">'+label+'</button>';
  const back=(id='home',label='Zurück')=>button(id,label,'flat');
  const line=(label,value)=>'<div class="line"><span>'+label+'</span><b>'+value+'</b></div>';
  const paws=n=>'<span class="paws" aria-label="'+n+' von 3 Pfoten">'+[1,2,3].map(i=>icon('paw',i<=n?'won':'')).join('')+'</span>';
  const modes={campaign:'Kampagne',classic:'Klassisch',endless:'Endlos',daily:'Tagesherausforderung'};
  const names=['Ohne Accessoire','Rote Schleife','Schirmmütze','Futterkrone'];
  const unlocks=[0,1,8,40],storeKey='tedger.v1';
  const coarse=matchMedia('(pointer:coarse)').matches, audio=TedSound();
  let saved={},storage=true;
  try {saved=JSON.parse(localStorage.getItem(storeKey))||{};} catch {storage=false;}
  const number=n=>Number.isFinite(n)&&n>=0?Math.floor(n):0;
  const data={best:number(saved.best),distance:number(saved.distance),hat:number(saved.hat),
    marks:L.courses.map((_,i)=>Math.min(3,number(saved.marks?.[i]))),
    points:L.courses.map((_,i)=>number(saved.points?.[i])),
    days:{},sound:saved.sound!==false,pad:saved.pad??coarse,hold:saved.hold===true,
    comments:saved.comments!==false,eco:saved.eco===true};
  for(const [key,val] of Object.entries(saved.days||{})) if(/^\d{8}$/.test(key)) data.days[key]=number(val);
  const completed=()=>data.marks.filter(Boolean).length;
  if(!(unlocks[data.hat]<=completed())) data.hat=0;
  function save() {
    try {localStorage.setItem(storeKey,JSON.stringify(data));storage=true;} catch {storage=false;}
  }
  const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).replaceAll('-','');
  const formatDay=d=>d.slice(6)+'.'+d.slice(4,6)+'.'+d.slice(0,4);
  const lines = {
    start:['Wo ist mein Mittagessen?','Die Dose ruft!','Nur kurz über die Strasse.','Ich rieche Lachs.','Wer hat diese Strasse genehmigt?','Hunger kennt keine Ampel.'],
    idle:['Kommt der Napf auch hierher?','Ich verlange eine Fussgängerbrücke.','Das Futter wird kalt.','Warten zählt als Sport.','Ist heute Sonntag?','Eine Pfote nach der anderen.','Ich prüfe die Verkehrslage.','Mein Magen hat Vortritt.'],
    traffic:['Das war eindeutig grün.','Meine neun Leben sind kein Freipass!','Blinken wäre nett gewesen.','Ich wollte sowieso in diesen Karton.','Paket für Ted!','Rechts vor links vor Katze.','Die Bremsen sind Dekoration.','Das gibt eine schlechte Bewertung.'],
    water:['Meine Pfoten sind nass!','Ich wollte Fisch, kein Bad.','Wo ist mein Handtuch?','Dieser Bach ist zu flüssig.','Ich bin kein Seehund.','Jetzt rieche ich nach Ente.'],
    near:['Das war ein Schnurrhaar!','Alles unter Kontrolle. Fast.','Keiner hat es gesehen.','Ich hatte das genau so geplant.','Puh. Noch alles dran.'],
    fish:['Ein Fischli für unterwegs.','Vorspeise!','Häppchen zählen nicht.','Feinster Fang.','Nehme ich mit.'],
    win:['Schnurrrrr!','Mahlzeit!','Service tadellos.','Fünf Sterne für den Koch.','Endlich Nassfutter!','So schmeckt der Sieg.'],
    ice:['Wer hat den Boden poliert?','Meine Krallen haben frei.','Eiskalt serviert.'],
    horn:['Diana?!','Nicht so laut!','Meine Ohren!'],burger:['Martin, brems doch!','Mit Käse, bitte!'],
    snow:['Ich bin jetzt ein Schneekater.','Einmal auftauen, bitte.'],
    vacuum:['Der schon wieder!','Lass meine Haare in Ruhe!'],time:['Schon Ladenschluss?','Die Uhr geht vor!'],
    rocks:['Steine haben keinen Vortritt!'],edge:['Hier endet die Schweiz.']
  };
  const quote=group=>{const pool=lines[group]||lines.traffic;return pool[Math.floor(Math.random()*pool.length)];};
  let view;
  try { view=TedScene($('world'));view.economy(data.eco); }
  catch(error) {
    $('notice').hidden=false;$('notice').textContent='Die 3D-Ansicht braucht WebGL 2. Aktiviere die Hardwarebeschleunigung und lade TEDGER erneut.';
    console.error(error);return;
  }
  let run=null,s=null,stage='home',page=Math.max(0,Math.floor(data.marks.findIndex(n=>!n)/5));
  let queue=[],held='',swipe=null,clock=0,age=0,talk=0,fear=0,relief=0,acc=0,previous=performance.now(),lastText='';
  let oldWarning='',lastComment=0;
  const tile=(id,symbol,label,arrow=true)=>button(id,icon(symbol,'art')+'<span>'+label+'</span>'+(arrow?icon('go','go'):''),'tile'+(id==='campaign'?' primary':''));
  $('modes').innerHTML=Object.keys(modes).map((id,i)=>tile(id,['map','game','infinite','day'][i],modes[id])).join('');
  $('extras').innerHTML=tile('records','cup','Rekorde',false)+tile('hats','hat','Accessoires',false);
  $('pad').innerHTML=['up','left','down','right'].map((dir,i)=>'<button style="grid-area:'+dir+'" data-dir="'+dir+'" aria-label="'+['Hoch','Links','Runter','Rechts'][i]+'">'+icon('up').replace('<svg','<svg style="transform:rotate('+[0,-90,180,90][i]+'deg)"')+'</button>').join('');
  function volume() {
    $('volume').setAttribute('href',data.sound?'#i-sound':'#i-mute');
    $('volume').parentNode.parentNode.setAttribute('aria-label',data.sound?'Ton ausschalten':'Ton einschalten');
  }
  volume();
  function clearInput(){queue=[];held='';swipe=null;acc=0;}
  function modal(id,kicker,heading,content,focus='button') {
    clearInput();stage=id;
    $('card').innerHTML='<small>'+kicker+'</small><h2 id="heading">'+heading+'</h2>'+content;
    $('veil').hidden=false;$('card').scrollTop=0;
    $('home').inert=true;$('field').inert=true;
    $('card').querySelector(focus)?.focus({preventScroll:true});
  }
  function close() {
    $('veil').hidden=true;$('home').inert=false;$('field').inert=false;
    $('card').replaceChildren();document.activeElement?.blur();
  }
  function home() {
    if(run) checkpoint();
    s=null;run=null;stage='home';clearInput();close();
    $('home').hidden=false;$('field').hidden=true;$('bubble').hidden=true;
  }
  function campaign() {
    const cards=L.courses.slice(page*5,page*5+5).map(([name],j)=>{
      const n=page*5+j;
      return button('level'+n,'<span>'+String(n+1).padStart(2,'0')+' · '+name+'</span>'+paws(data.marks[n]),'level'+(!data.marks[n] && data.marks.slice(page*5,n).every(Boolean)?' primary':''));
    }).join('');
    const pager='<div class="pager">'+button('prev',icon('go','turn'),'control')+'<span>Welt '+(page+1)+' / 8</span>'+button('next',icon('go'),'control')+'</div>';
    modal('campaign','Kampagne · '+completed()+' / 40',L.worlds[page],pager+cards+back(),'.level.primary, .level');
    $('card').querySelectorAll('.pager button').forEach((el,i)=>el.setAttribute('aria-label',i?'Nächste Welt':'Vorherige Welt'));
  }
  function records() {
    const recent=Object.keys(data.days).sort().reverse().slice(0,4);
    modal('records','Deine Bestleistungen','Rekorde',
      line('Kampagne',completed()+' / 40')+line('Pfoten',data.marks.reduce((a,b)=>a+b,0)+' / 120')+
      line('Kampagnenpunkte',data.points.reduce((a,b)=>a+b,0))+line('Klassisch',data.best+' Punkte')+
      line('Endlos',data.distance+' Felder')+(recent.length?recent.map(d=>line(formatDay(d),data.days[d]+' Punkte')).join(''):line('Tagesroute','Noch offen'))+
      (storage?'':'<p>Speicher gesperrt. Rekorde gelten nur in dieser Sitzung.</p>')+back());
  }
  function hats() {
    modal('hats',completed()+' Level geschafft','Accessoires',names.map((name,i)=>{
      const ok=completed()>=unlocks[i];
      const item=button('hat'+i,name+'<strong>'+(ok?(data.hat===i?'Aktiv':'Anziehen'):'Ab '+unlocks[i]+' Leveln')+'</strong>','action rowbtn'+(data.hat===i?' primary':''));
      return ok?item:item.replace('<button','<button disabled');
    }).join('')+back());
  }
  function settings() {
    const prefs={sound:'Ton',pad:'Richtungstasten',hold:'Gedrückt halten',comments:'Teds Sprüche',eco:'Sparmodus'};
    modal('settings','TEDGER','Einstellungen',Object.entries(prefs).map(([id,label])=>
      button('set-'+id,label+'<strong>'+(data[id]?'Ein':'Aus')+'</strong>','action rowbtn')).join('')+back(run?'pause':'home'));
  }
  function help() {
    modal('help','Spielanleitung','Ab zum Napf!',
      '<div class="helptext"><p><b>Ein Feld pro Sprung.</b> Wische in die gewünschte Richtung oder nutze WASD und die Pfeiltasten. Unter Einstellungen findest du Richtungstasten fürs Display.</p>'+
      '<p>Warte am Rand auf eine Lücke. Auf dem Wasser tragen dich Stämme und Boote mit. Blasen warnen vor dem Abtauchen. Vom Eis rutschst du ins nächste Feld.</p>'+
      '<p><b>Eine Pfote</b> für den Napf, zwei mit mindestens einem Fischli, drei mit allen drei. Im klassischen Spiel füllst du pro Runde drei Näpfe.</p>'+
      '<p>Die Dosen mit Kreuz helfen dir. Violett bremst die Welt, Rot zieht Fischlis an, Braun schützt vor einem Treffer. Blau löst bei einer verpassten Plattform einen Doppelsprung aus, Türkis lässt dich schwimmen und Gold verdreifacht Punkte für Felder und Fischlis.</p>'+
      '<p>Pause mit P oder Esc. R startet einen neuen Versuch. Tageswechsel um Mitternacht in Zürich.</p></div>'+button(run?'pause':'home','Verstanden','action primary'));
  }
  function pause() {
    if(!run || stage==='result' || stage==='summary') return;
    modal('pause',modes[run.mode],'Pause',button('resume','Weiterspielen','action primary')+
      button('retry','Neu starten')+button('settings','Einstellungen')+button('help','Spielanleitung')+back('home','Hauptmenü'));
  }
  function start(mode,index=0) {
    const date=day();
    run={mode,index,seed:mode==='daily'?Number(date):Math.floor(Math.random()*1e8),date,section:0,
      done:[],lives:mode==='classic'?9:1,score:0,distance:0};
    load();
  }
  function load(startX=0) {
    const {mode,index,section,seed}=run;
    let level;
    if(mode==='campaign') level=L.campaign(index);
    else if(mode==='classic') {
      level=L.classic(section);
      level.goals=level.goals.filter(x=>!run.done.includes(x));
    } else level=E.generate(seed,section,startX,mode==='daily');
    s=E.create(level,startX);
    clearInput();close();stage='run';age=talk=fear=relief=0;lastComment=0;oldWarning='';lastText='';
    $('field').querySelector('[data-do=pause]').disabled=false;
    $('home').hidden=true;$('field').hidden=false;$('bubble').hidden=true;$('pad').hidden=!data.pad;
    $('mode').textContent=mode==='campaign'?'Level '+(index+1)+' / 40':mode==='daily'?formatDay(run.date):modes[mode]+' · '+(section+1);
    $('name').textContent=mode==='classic'?run.done.length+' / 3 Näpfe':mode==='campaign'?level.name:L.worlds[level.world];
    hud();
  }
  function checkpoint() {
    if(!s) return;
    if(run.mode==='classic') data.best=Math.max(data.best,run.score+s.score);
    if(run.mode==='endless') data.distance=Math.max(data.distance,run.distance+s.furthest);
    if(run.mode==='daily') data.days[run.date]=Math.max(data.days[run.date]||0,s.score);
    save();
  }
  function say(text) {
    if(!data.comments)return;
    $('bubble').lastElementChild.textContent=text;$('bubble').hidden=false;talk=1.96;
  }
  function finish() {
    stage='result';age=0;clearInput();checkpoint();
    $('field').querySelector('[data-do=pause]').disabled=true;
    audio.play(s.win?'win':s.reason==='water'?'water':'loss');
    if(!s.win) run.lives--;
    if(s.win && run.mode==='campaign') {
      const n=run.index,mark=s.fish===3?3:s.fish?2:1;
      data.marks[n]=Math.max(data.marks[n],mark);data.points[n]=Math.max(data.points[n],s.score);save();
    }
    run.comment=run.lives===8 && !s.win?'Ich habe noch acht Leben.':quote(s.win?'win':s.reason);
    say(run.comment);hud();
  }
  function result() {
    const {mode,index}=run;
    if(mode==='classic' && (s.win||run.lives>0)) {
      run.score+=s.score;
      if(s.win) {
        run.done.push(Math.round(s.x));
        if(run.done.length===3) {run.section++;run.done=[];}
      }
      load();return;
    }
    if(mode==='endless' && s.win) {
      run.distance+=s.level.end;run.score+=s.score;run.section++;load(s.x);return;
    }
    const grade=s.win && mode==='campaign'?'<div class="big">'+paws(s.fish===3?3:s.fish?2:1)+'</div>':'';
    const next=s.win && mode==='campaign' && index<39;
    const label=mode==='endless'?run.distance+s.furthest+' Felder':run.score+s.score+' Punkte';
    const h=s.win?(mode==='campaign' && index===39?'Festmahl!':'Napf erreicht!'):s.reason==='time'?'Zeit abgelaufen':mode==='classic'?'Neun Leben später …':'Knapp daneben!';
    modal('summary',modes[mode],h,grade+(data.comments?'<p>«'+run.comment+'»</p>':'')+
      line(label,s.fish+' / 3 Fischlis')+(next?button('level'+(index+1),'Nächstes Level','action primary'):'')+
      button('retry','Noch einmal','action'+(next?'':' primary'))+(mode==='campaign'?button('campaign','Level wählen'):'')+back('home','Hauptmenü'));
  }

  function command(id) {
    audio.unlock(data.sound);audio.play('tap');
    if(id==='home') home();
    else if(id==='campaign') {if(run){page=Math.floor(run.index/5);home();} campaign();}
    else if(id==='prev'||id==='next') {page=(page+(id==='next'?1:7))%8;campaign();}
    else if(id.startsWith('level')) {page=Math.floor(Number(id.slice(5))/5);start('campaign',Number(id.slice(5)));}
    else if(modes[id]) start(id);
    else if(id==='retry') {checkpoint();start(run.mode,run.index);}
    else if(id==='records') records();
    else if(id==='hats') hats();
    else if(id.startsWith('hat')) {const n=Number(id.slice(3));if(unlocks[n]<=completed()){data.hat=n;save();home();}}
    else if(id==='settings') settings();
    else if(id==='help') help();
    else if(id==='pause') pause();
    else if(id==='resume') {close();stage='run';clearInput();}
    else if(id==='sound'||id.startsWith('set-')) {
      const key=id==='sound'?id:id.slice(4);
      data[key]=!data[key];save();audio.unlock(data.sound);volume();view.economy(data.eco);
      $('pad').hidden=!data.pad;
      if(id!=='sound') {settings();$('card').querySelector('[data-do="'+id+'"]').focus();}
    }
  }
  document.addEventListener('click',ev=>{
    const b=ev.target.closest('[data-do]');
    if(b && !b.disabled)command(b.dataset.do);
    if(ev.detail===0 && ev.target.closest('[data-dir]')) input(ev.target.closest('[data-dir]').dataset.dir);
  });
  function input(dir) {
    if(stage!=='run' || queue.length>=3) return;
    queue.push(dir);
  }
  const keys={w:'up',s:'down',a:'left',d:'right',arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right'};
  addEventListener('keydown',ev=>{
    if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
    const key=ev.key.toLowerCase(),dir=keys[key];
    if(dir && stage==='run') {
      ev.preventDefault();
      if(!ev.repeat){held=dir;input(dir);}
    }
    if(ev.repeat)return;
    if(key==='escape'||key==='p') {
      if(stage==='run')pause();
      else if(stage==='pause')command('resume');
      else if(stage==='settings'||stage==='help')command(run?'pause':'home');
      else if(!['home','result'].includes(stage))home();
    } else if(key==='r' && run) command('retry');
    else if((key===' '||key==='enter') && stage==='result') {
      ev.preventDefault();result();
    } else if(key===' ' && stage==='summary') {ev.preventDefault();command('retry');}
  });
  addEventListener('keyup',ev=>{if(keys[ev.key.toLowerCase()]===held) held='';});
  $('field').addEventListener('pointerdown',ev=>{
    if(stage!=='run'||!ev.isPrimary||ev.target.closest('[data-do]'))return;
    const d=ev.target.closest('[data-dir]')?.dataset.dir;
    ev.preventDefault();$('field').setPointerCapture(ev.pointerId);
    if(d){held=d;input(d);}
    else swipe={x:ev.clientX,y:ev.clientY,id:ev.pointerId};
  });
  $('field').addEventListener('pointerup',ev=>{
    if(!ev.isPrimary)return;
    held='';
    if(!swipe||ev.pointerId!==swipe.id)return;
    const x=ev.clientX-swipe.x,y=ev.clientY-swipe.y;swipe=null;
    if(Math.max(Math.abs(x),Math.abs(y))<16)return;
    input(Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up'));
  });
  $('field').addEventListener('pointercancel',()=>{held='';swipe=null;});
  function interrupt(){held='';swipe=null;if(stage==='run')pause();}
  addEventListener('blur',interrupt);
  addEventListener('pagehide',checkpoint);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt();previous=performance.now();});
  function hud() {
    const {mode}=run,seconds=Math.max(0,Math.ceil(s.level.limit-s.ticks/E.HZ));
    const value=[run.lives,s.fish,seconds,run.score+s.score,s.furthest,s.row].join('/');
    if(value!==lastText) {
      $('life').innerHTML=mode==='endless'?run.distance+s.furthest+' m':icon('heart')+run.lives;
      $('count').innerHTML=icon('fish')+s.fish+'/3';
      $('timer').innerHTML=icon('time')+seconds;
      $('timer').style.color=seconds<10?'#ff9684':'';
      $('score').textContent=run.score+s.score;
      $('progress').firstElementChild.style.width=100*s.furthest/s.level.end+'%';
      lastText=value;
    }
    const warnings=[];
    for(const r of s.level.rows.slice(s.row,s.row+3)) {
      if(r.act==='vacuum') warnings.push('Saugroboter verfolgt dich!');
      else {
        const text=E.warning(r,s.t,s.x);
        if(text)warnings.push(text);
      }
    }
    const alert=warnings[0]||'';
    if(alert!==oldWarning && alert.startsWith('Martin')) say(quote('burger'));
    oldWarning=alert;
    const help=mode==='classic'?'Erreiche alle drei Näpfe':mode==='endless'?'Überquere die Ziellinie':data.pad?'Wische oder tippe · Spring zum Napf!':'WASD oder ↑ ↓ ← → · Spring zum Napf!';
    const goals=s.level.goals||[s.level.goal];
    const nearest=goals.reduce((prev,x)=>Math.abs(x-s.x)<Math.abs(prev-s.x)?x:prev);
    const dx=nearest-Math.round(s.x);
    const guide=nearest!==null && s.row>=s.level.end-1 && !s.jump ?
      (dx===0?'↑ Zum Napf':(dx<0?'← ':'→ ')+Math.abs(dx)+(Math.abs(dx)===1?' Feld':' Felder')+' zum Napf'):'';
    const msg=stage==='result'?'':alert||guide||(s.ticks<265 && !s.furthest && !s.jump?help:'');
    if($('message').textContent!==msg) {
      $('message').textContent=msg;$('message').className=msg && msg===alert?'warn':'';
    }
    const active=L.powerNames.flatMap((name,i)=>E.active(s,i)?[name+' '+Math.ceil((s.until[i]-s.ticks)/60)+' s']:[]);
    const txt=active.join(' · ');
    if($('effect').textContent!==txt)$('effect').textContent=txt;
  }
  function simulate() {
    if(!s.jump) {
      const dir=queue.shift()||(data.hold?held:'');
      if(dir)E.launch(s,dir);
    }
    E.tick(s);
    for(const key of s.signals) {
      audio.play(key);
      if(key==='horn'){fear=1;say(quote(key));}
      if(key==='near'){relief=1;say(quote(key));}
      if(key==='fish'||key==='burger')say(quote(key));
      if(key==='hop' && s.level.rows[s.row].ice)say(quote('ice'));
    }
    s.signals.length=0;
    if(s.ticks>lastComment+380 && s.idle>230) {say(quote(s.furthest?'idle':'start'));audio.play('mew');lastComment=s.ticks;}
    if(s.win||s.reason)finish();
  }
  let lastDraw=0;
  function frame(now) {
    const dt=Math.min(.25,(now-previous)*.001);
    previous=now;
    if(document.hidden){requestAnimationFrame(frame);return;}
    if(stage==='run'||stage==='result'||!s) clock+=dt;
    fear=Math.max(0,fear-dt*2.45);relief=Math.max(0,relief-dt);
    if(talk>0 && (talk-=dt)<=0) $('bubble').hidden=true;
    if(stage==='run'){
      acc+=dt*E.HZ;
      while(acc>=1 && stage==='run'){acc-=1;simulate();}
      audio.environment(s);hud();
    } else if(stage==='result' && (age+=dt)>(s.win?.94:1.2)) result();
    if(now-lastDraw>=(data.eco?32:s && stage==='run'?0:1000/45)) {
      view.draw(s,clock,{age,fear,relief,hat:data.hat,done:run?.done,
        night:run?.mode==='endless'&&run.section%4>=2,
        weather:run?.mode==='endless'?[0,1,0,2,0][run.section%5]:0});
      lastDraw=now;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
