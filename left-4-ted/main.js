'use strict';
(()=>{
 const L=L4,$=id=>document.getElementById(id),ui=$('panel'),home=$('home'),canvas=$('screen'),hud=$('hud');
 const categories=['Einfach','Normal','Schwer','Experte'],titles=L.titles,names=L.names;
 const chapters=L.chapterNames;
 const posters=['lok.webp','dach.webp','gondel.webp'];
 const briefs=['Die letzten Züge sind ausgefallen. Hinter der Altstadt gibt es eine Lok mit eigenem Strom. Schafft es zu viert ins Rangierfeld.',
   'Der Notruf kam vom Spital. Zwischen der Tankstelle und dem Dach liegt ein Einkaufszentrum voller Infizierter.',
   'Die Passstrasse ist verschüttet. Folgt dem Fluss durch die alte Sägerei und bringt die Bergbahn wieder zum Laufen.'];
 const endLines=['Die Weiche springt um. Hinter euch erlöschen die Lichter der Stadt.','Der Heli dreht nach Süden ab. Unten flackert noch das Landefeuer.','Die Gondel löst sich vom Perron. Tief im Tal wird es hell.'];
 const key='left-4-ted.v1',defaults={music:36,effects:67,sense:82,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,quality:'auto'};
 const clamp=(n,max,def=0)=>Number.isInteger(n)&&n<=max&&n>=0?n:def;
 let data={},persist=true;
 try{data=JSON.parse(localStorage.getItem(key))||{};}catch{data={};}
 const options={...defaults};
 for(const k of ['effects','music','sense'])options[k]=clamp(data.options?.[k],k==='sense'?180:100,defaults[k]);
 if(['auto','low','high'].includes(data.options?.quality))options.quality=data.options.quality;
 if(typeof data.options?.motion==='boolean')options.motion=data.options.motion;
 let choice={level:clamp(data.level,11),difficulty:clamp(data.difficulty,3,1),hero:clamp(data.hero,3),mode:'campaign'};
 let save=data.save&&clamp(data.save.level,11,-1)>=0&&Array.isArray(data.save.carry)&&data.save.carry.length===4?
  {level:data.save.level,hero:clamp(data.save.hero,3),difficulty:clamp(data.save.difficulty,3,1),mode:'campaign',
   carry:data.save.carry.map(h=>h&&typeof h==='object'?h:null)}:null;
 const stats={};
 for(const k of ['kills','headshots','revives','shots','chapters','losses','time','wave','completed'])stats[k]=clamp(data.stats?.[k],1e9);
 let address='http://127.0.0.1:8787',timer;
 function toast(t,duration=3600){
   clearTimeout(timer);$('alert').textContent=t;$('alert').hidden=!t;
   timer=setTimeout(()=>$('alert').hidden=true,duration);
 }
 function store(){
   try{localStorage.setItem(key,JSON.stringify({...choice,options,save,stats}));}
   catch{if(persist)toast('Speicher gesperrt. Fortschritt gilt nur für diese Sitzung.');persist=false;}
 }
 const audio=L.sound(options),input=L.input(pause,options);
 let view,game,run,net,frame,serial=0,screen='home',last=0,elapsed=0,tab=0,attempt=0,shown=false;
 const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 function switchTo(next){
   screen=document.body.dataset.screen=next;
   const play=next==='play';
   home.hidden=next!=='home';ui.hidden=play||!home.hidden;
   canvas.hidden=!(play||run&&['pause','end','options','help'].includes(next));hud.hidden=!play;
   $('backdrop').hidden=!canvas.hidden;
   if(!play){input.stop();audio.stop();}
   ui.scrollTop=0;
 }
 function page(id,title,content,back=menu,small=false,top='LEFT 4 TED'){
   switchTo(id);
   ui.innerHTML='<div class="sheet '+(small?'narrow':'')+'"><div class="heading"><div><span class="sub">'+top+'</span><h1>'+title+'</h1></div>'+
    (back?'<button class="ghost" id="back"><svg viewBox="0 0 24 24"><path d="M21 12H3m8-8-8 8 8 8"/></svg>Zurück</button>':'')+'</div>'+content+'</div>';
   if(back)$('back').onclick=back;
 }
 function menu(){
   attempt++;net?.close();net=null;frame=null;serial=0;run=null;game=null;shown=false;
   view?.dispose();switchTo('home');ui.replaceChildren();$('resume').hidden=!save;
   for(const b of home.querySelectorAll('nav button'))b.classList.remove('active');
   $(save?'resume':'campaign').classList.add('active');
   if(save)$('resume').title=titles[save.level>>2]+' · '+chapters[save.level];
 }
 function select(id,title,list,value){
   return '<label>'+title+'<select id="'+id+'">'+list.map((v,i)=>'<option value="'+i+'" '+(i===value?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';
 }
 function cast(occupied=[]){
   return '<div><div class="kicker">Deine Figur</div><div class="cast">'+names.map((n,i)=>
     '<button class="character" aria-pressed="'+(i===choice.hero)+'" data-hero="'+i+'" '+(occupied.includes(i)?'disabled':'')+'><img src="'+L.portraits[i]+'" alt=""><span>'+n+'</span></button>').join('')+'</div></div>';
 }
 function bindCast(lobby=false){
   for(const b of ui.querySelectorAll('[data-hero]'))b.onclick=async()=>{
     const id=+b.dataset.hero;
     if(lobby&&net&&id!==choice.hero){
       try{await net.call('hero',{hero:id});net.hero=id;}catch(err){toast(err.message);return;}
     }
     choice.hero=id;
     for(const c of ui.querySelectorAll('[data-hero]'))c.ariaPressed=String(id===+c.dataset.hero);
     if(lobby&&frame)showLobby();
   };
 }
 function setup(mode,online=false){
   choice.mode=mode;
   const chapter=choice.level%4,c=choice.level>>2;
   page('setup',online?'Privater Koop':mode==='survival'?'Überleben':'Kampagne',
    '<div class="choose"><div><div class="posters">'+titles.map((title,i)=>
      '<button class="poster" data-campaign="'+i+'" aria-pressed="'+(i===c)+'"><img src="'+posters[i]+'" alt=""><strong><i>0'+(i+1)+'</i>'+title+'</strong></button>').join('')+
    '</div><p class="desc" id="brief">'+(mode==='survival'?'Verteidigt die Stellung. Jede Welle bringt mehr Infizierte. Nutzt die Ruhepausen zum Nachladen und Heilen.':briefs[c])+'</p></div>'+
    '<div class="fields">'+select('chapter',mode==='survival'?'Stellung':'Einstieg',chapters.slice(c*4,c*4+4).map((s,i)=>'0'+(i+1)+'  /  '+s),chapter)+
     select('difficulty','Schwierigkeit',categories,choice.difficulty)+cast()+
     '<button class="cta" id="start">'+(online?'Raum erstellen':mode==='survival'?'Stellung beziehen':'Einsatz starten')+'</button></div></div>',
     online?coop:menu);
   bindCast();
   for(const b of ui.querySelectorAll('[data-campaign]'))b.onclick=()=>{choice.level=4*Number(b.dataset.campaign);setup(mode,online);};
   $('chapter').onchange=e=>choice.level=c*4+Number(e.target.value);
   $('difficulty').onchange=e=>choice.difficulty=Number(e.target.value);
   $('start').onclick=()=>{store();if(online)join('');else start({...choice});};
 }
 function coop(){
   page('coop','Koop','<div class="fields"><label>Adresse des Koop-Servers<input type="url" id="url" spellcheck="false" autocomplete="off"></label>'+
    '<div class="row"><label>Raumcode<input type="text" id="code" placeholder="6 Zeichen" maxlength="6" autocomplete="off"></label><button id="join" class="cta">Beitreten</button></div>'+
    '<div class="row">'+select('mode','Eigener Raum',['Kampagne','Überleben'],0)+'<button id="host" class="cta">Einrichten</button></div></div>'+
    '<p class="desc">Bis zu vier Personen. Freie Plätze übernehmen Bots. Für Koop muss der separate Server laufen. Lokal im Website-Ordner mit <code>node left-4-ted/server.cjs</code> starten.</p>',menu,true);
   $('url').value=address;
   $('url').oninput=e=>address=e.target.value.trim();
   $('host').onclick=()=>setup($('mode').value==='1'?'survival':'campaign',true);
   $('join').onclick=()=>{const code=$('code').value.trim().toUpperCase();if(!/^[A-Z0-9]{6}$/.test(code)){toast('Bitte den sechsstelligen Raumcode eingeben.');return;}join(code);};
 }
 async function join(code){
   const who=++attempt;
   const button=$('join')||$('start');button.disabled=true;button.textContent='Verbinde …';
   try{
     const connection=await L.connect(address,{...choice,code},(f,recovered)=>{
       if(who!==attempt)return;
       frame=f;choice.level=f.level;choice.mode=f.mode;choice.difficulty=f.difficulty;
       if(recovered)toast('');
       if(!f.state){if(screen!=='lobby'||ui.dataset.roster!==JSON.stringify([f.players,f.host]))showLobby();return;}
       if(serial!==f.serial){
         serial=f.serial;
         start({...choice,hero:net.hero},f.state);
       }else if(recovered){
         input.aim(f.state.heroes[run.hero]);
         if(screen!=='play')net.call('away',{away:true}).catch(()=>{});
       }
       if(f.state.status!=='playing'&&!shown)end(f.state);
       if(screen==='end'&&$('next'))$('next').disabled=frame.host!==net.hero;
     },(msg,expired)=>{if(who!==attempt)return;if(expired)menu();toast(msg,5500);});
     if(who!==attempt){connection.close();return;}
     net=connection;choice.hero=net.hero;
   }catch(e){
     if(who!==attempt)return;
     toast(e instanceof TypeError||e.name==='TimeoutError'?'Server nicht erreichbar. Adresse und Serverstart prüfen.':e.message);
     button.disabled=false;button.textContent=code?'Beitreten':'Raum erstellen';
   }
 }
 function showLobby(){
   const host=net.hero===frame.host;
   ui.dataset.roster=JSON.stringify([frame.players,frame.host]);
   page('lobby','Privater Raum','<div class="fields"><div class="ticket"><small>Raumcode zum Weitergeben</small>'+net.code+'</div>'+
    '<h2>'+titles[choice.level>>2]+' · '+chapters[choice.level]+'</h2><div class="sub">'+(choice.mode==='survival'?'Überleben':'Kampagne')+' · '+categories[choice.difficulty]+'</div>'+
    cast(frame.players.filter(p=>p.hero!==net.hero).map(p=>p.hero))+'</div><div class="list">'+names.map((n,i)=>{
      const p=frame.players.find(v=>v.hero===i);
      return '<div>'+n+'<b>'+(!p?'Bot':!p.connected?'Getrennt · Bot':(i===net.hero?'Du':'Verbunden')+(i===frame.host?' · Raumleitung':''))+'</b></div>';
    }).join('')+'</div><div class="actions"><button id="leave" class="ghost">Raum verlassen</button>'+
    (host?'<button class="cta" id="go">Starten</button>':'<span>Warte auf die Raumleitung …</span>')+'</div>',null,true);
   bindCast(true);$('leave').onclick=menu;
   if(host)$('go').onclick=()=>net.call('start').catch(e=>toast(e.message));
 }
 function prefs(){
   page('options','Einstellungen','<div class="fields">'+[['effects','Effekte'],['music','Musik'],['sense','Empfindlichkeit']].map(([k,n])=>
    '<label>'+n+'<input type="range" id="'+k+'" min="'+(k==='sense'?15:0)+'" max="'+(k==='sense'?180:100)+'" value="'+options[k]+'"></label>').join('')+
    '<div class="row">'+select('quality','Auflösung',['Automatisch','Sparsam','Hoch'],['auto','low','high'].indexOf(options.quality))+
    select('motion','Kamerabewegung',['Reduziert','Normal'],Number(options.motion))+'</div></div><div class="actions"><button id="fullscreen" class="ghost">Vollbild umschalten</button><button class="cta" id="ok">Fertig</button></div>',run?pausePanel:menu,true);
   for(const k of ['effects','music','sense','quality','motion'])$(k).oninput=e=>{
     options[k]=k==='quality'?['auto','low','high'][+e.target.value]:k==='motion'?!!+e.target.value:+e.target.value;
     document.body.classList.toggle('still',!options.motion);$('rain').hidden=!options.motion;audio.mix();store();
   };
   $('ok').onclick=$('back').onclick;$('fullscreen').onclick=fullscreen;
 }
 function help(){
   page('help','Steuerung','<div class="list">'+[
     ['Bewegen · Umsehen','W A S D · Maus'],['Feuern · Stossen','Linke · Rechte Maustaste'],['Aufnehmen · Türen · Schalter','E'],['Wiederbeleben','E halten'],['Nachladen · Lampe · Zielfernrohr','R · F · Z'],['Springen · Ducken','Leertaste · C'],['Hauptwaffe · Pistolen · Wurfobjekt','1 · 2 · 3'],['Verband · Tabletten','4 · 5'],['Selbst heilen · Andere heilen','Feuer · Stoss halten'],['Pause · Menü','Esc oder P']
   ].map(([a,b])=>'<div>'+a+'<b>'+b+'</b></div>').join('')+'</div><p class="desc">Am Handy links ziehen zum Gehen, rechts zum Zielen. Zum Schiessen kannst du direkt auf der Feuertaste zielen. Oben die Ausrüstung antippen. Aktion entspricht E. Zum Kapitelende alle Lebenden im Schutzraum sammeln und die Tür schliessen.</p>',run?pausePanel:menu,true);
 }
 function metrics(values){
   return '<div class="metrics">'+values.map(([n,v])=>'<div class="metric"><b>'+v+'</b><small>'+n+'</small></div>').join('')+'</div>';
 }
 function statistics(){
   page('stats','Statistiken',metrics([['Kapitel geschafft',stats.chapters],['Finale geschafft',stats.completed],['Beste Welle',stats.wave],['Infizierte gestoppt',stats.kills],['Kopftreffer',stats.headshots],['Rettungen',stats.revives],['Spielzeit',fmt(stats.time)],['Schüsse',stats.shots],['Niederlagen',stats.losses]])+'<p class="desc">Ergebnisse aus abgeschlossenen Einsätzen auf diesem Gerät.</p>',menu,true);
 }
 function start(config,state=null){
   try{
     audio.init();run=config;shown=false;tab=elapsed=0;
     if(!view)view=L.display(options);
     game=state?{map:L.map(config.level)}:L.game({...config,humans:[config.hero]});
     const s=state||game.state;
     switchTo('play');view.load(game.map,s);
     input.start(s.heroes[config.hero]);last=performance.now();
     if(!net&&config.mode==='campaign'){
       save={...config,carry:config.carry||game.carry()};store();
     }
   }catch(err){
     console.error(err);menu();
     toast('Start fehlgeschlagen. WebGL 2 und lokale Spieldateien prüfen. '+err.message,12000);
   }
 }
 function pause(){
   if(screen!=='play')return;
   if(net)net.call('away',{away:true}).catch(()=>{});
   pausePanel();
 }
 function pausePanel(){
   page('pause',net?'Bot übernimmt':'Pause','<h2>'+game.map.name+'</h2><p class="desc">'+(net?'Raum '+net.code+' · Andere spielen weiter.':titles[run.level>>2]+' · '+categories[run.difficulty])+'</p>'+
    '<div class="actions"><button id="continue" class="cta">Weiterspielen</button>'+(!net?'<button class="ghost" id="restart">Neu starten</button>':'')+'</div>'+
    '<div class="actions"><button class="ghost" id="pref">Einstellungen</button><button class="ghost" id="keys">Steuerung</button><button class="ghost" id="quit">'+(net?'Raum verlassen':'Hauptmenü')+'</button></div>',null,true);
   $('continue').onclick=()=>{
     if(net)net.call('away',{away:false}).catch(()=>{});
     switchTo('play');input.start((net?frame.state:game.state).heroes[run.hero]);audio.init();last=performance.now();
   };
   if(!net)$('restart').onclick=()=>start(run);
   $('quit').onclick=menu;$('pref').onclick=prefs;$('keys').onclick=help;
 }
 function end(s){
   shown=true;
   const p=s.heroes[run.hero],won=s.status==='won',final=won&&run.level%4===3,surv=run.mode==='survival';
   const next=won&&!final?{...run,level:run.level+1,carry:net?null:game.carry()}:run;
   for(const k of ['kills','headshots','revives','shots'])stats[k]+=p[k]||0;
   stats.time+=Math.round(s.time);if(surv)stats.wave=Math.max(s.wave,stats.wave);
   if(won)stats.chapters++;else stats.losses++;
   if(final)stats.completed++;
   if(!net&&won)save=final?null:next;
   store();
   page('end',surv?'Stellung gefallen':final?'Entkommen':won?'In Sicherheit':'Team verloren',
    '<h2>'+chapters[run.level]+' · '+fmt(s.time)+'</h2><p class="desc">'+(final?endLines[run.level>>2]:won?'Nächster Abschnitt · '+chapters[next.level]:surv?'Erreichte Welle · '+s.wave:'Keiner konnte den anderen mehr aufhelfen.')+'</p>'+
    metrics([['Infizierte gestoppt',p.kills],['Kopftreffer',p.headshots],['Rettungen',p.revives]])+
    '<div class="actions"><button id="quit" class="ghost">Hauptmenü</button><button id="next" class="cta">'+(won&&!final?'Weiter':final?'Finale wiederholen':'Erneut versuchen')+'</button></div>'+
    (net?'<p class="desc">Die Raumleitung startet den nächsten Einsatz.</p>':''),null,true,titles[run.level>>2]);
   const artwork=new Image();
   artwork.className='epilogue';artwork.alt='';artwork.src=posters[run.level>>2];
   ui.prepend(artwork);
   $('quit').onclick=menu;$('next').disabled=!!net&&frame.host!==net.hero;
   $('next').onclick=()=>net?net.call('next').catch(e=>toast(e.message)):start(next);
 }
 function loop(t){
   const dt=Math.min(.12,Math.max(0,(t-last)/1000));last=t;
   if(screen==='home'&&options.motion)L.rain(t);
   if(screen==='play'&&dt>0){
     const id=run.hero;
     let s;
     if(net){
       s=net.sample();
       if(t-tab>=33&&net.online){net.input(input.sample(Math.min(.1,(t-tab)/1000)||dt,s.heroes[id]));tab=t;}
     }else{
       elapsed+=dt;
       s=game.state;
       while(elapsed>=1/60&&s.status==='playing'){
         game.step(1/60,{[id]:input.sample(1/60,s.heroes[id])});elapsed-=1/60;
       }
     }
     const p=s.heroes[id];
     if(p.mounted!=null&&(!net||game.mounted!==p.mounted))input.aim(p);
     game.mounted=p.mounted;
     const events=view.draw(s,id,dt,input);
     const listener=p.dead?s.heroes.find(h=>!h.dead)||p:p;
     audio.tick(s,listener,game.map,events);
     if(s.status!=='playing'&&!shown)end(s);
   }
   requestAnimationFrame(loop);
 }
 async function fullscreen(){
   try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
   catch{toast('Vollbild wird hier nicht unterstützt.');}
 }
 $('campaign').onclick=()=>setup('campaign');$('survival').onclick=()=>setup('survival');$('coop').onclick=coop;
 $('options').onclick=prefs;$('help').onclick=help;$('stats').onclick=statistics;$('full').onclick=fullscreen;
 $('resume').onclick=()=>{choice={level:save.level,hero:save.hero,difficulty:save.difficulty,mode:'campaign'};start({...save});};
 addEventListener('keydown',e=>{
   if(e.defaultPrevented||e.repeat)return;
   if(e.key==='Escape'){
     if(screen==='pause')$('continue')?.click();
     else if(screen!=='play'&&screen!=='home')$('back')?.click();
   }
   if(screen==='home'&&['ArrowUp','ArrowDown'].includes(e.key)){
     const list=[...home.querySelectorAll('nav button:not([hidden])')];
     const index=list.indexOf(document.activeElement);
     for(const b of list)b.classList.remove('active');
     list[(index+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus();
   }
 });
 document.body.classList.toggle('still',!options.motion);$('rain').hidden=!options.motion;menu();requestAnimationFrame(loop);
})();
