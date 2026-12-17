'use strict';
(()=>{
 const $=id=>document.getElementById(id),coarse=matchMedia('(pointer:coarse)').matches;
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function read(name,fallback){
   try{return JSON.parse(localStorage.getItem('house.ted.'+name))??fallback;}catch{return fallback;}
 }
 function save(name,data){try{localStorage.setItem('house.ted.'+name,JSON.stringify(data));return true;}catch{return false;}}
 const options={sound:true,voice:true,retro:false,weapon:false,campaign:false,edge:false,calm,...read('options',{})};
 const board=read('scores',[]),scores=()=>board.filter(r=>r.mode===Number(options.campaign));
 const audio=House.sound(options);
 let world;
 try{world=House.factory($('world'),options);}
 catch(err){
   console.error(err);$('overlay').hidden=false;
   $('sheet').innerHTML='<h2>Keine 3D-Grafik</h2><p>Das Spiel benötigt WebGL 2. Bitte Hardwarebeschleunigung im Browser aktivieren.</p><a href="../index.html">Zurück</a>';return;
 }
 const g=House.director(world,House.creatures(world),audio,options);
 const display=House.display(g,$('hud'),coarse,scores);
 const storm=$('storm'),rain=storm.getContext('2d'),cursor=$('cursor'),sheet=$('sheet');
 const drops=Array.from({length:226},()=>[Math.random(),Math.random(),.32+Math.random()]);
 let panel='',lastMode='',lastTime=0,mouseX=.5,mouseY=.5,previous=[],rainTime=0;
 function resize(){
   world.resize();display.resize();storm.width=innerWidth;storm.height=innerHeight;
   document.body.classList.toggle('retro',options.retro);
 }
 function logo(){
   const c=$('logo'),b=c.getContext('2d');let seed=136;
   const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   b.clearRect(0,0,c.width,c.height);
   function word(s,x,y,w,h,tint,base){
     b.save();b.font='400px Block, Impact, sans-serif';b.textBaseline='alphabetic';
     const metrics=b.measureText(s);b.translate(x,y);
     b.scale(w/(metrics.actualBoundingBoxRight+metrics.actualBoundingBoxLeft),h/metrics.actualBoundingBoxAscent);
     const dx=metrics.actualBoundingBoxLeft;
     b.fillStyle=base;b.fillText(s,dx+5,8);
     const grad=b.createLinearGradient(0,-metrics.actualBoundingBoxAscent,0,0);
     grad.addColorStop(0,tint);grad.addColorStop(.72,s==='TED'?'#e52319':'#eee4cd');grad.addColorStop(1,s==='TED'?'#a40e0b':'#c1b6a6');
     b.fillStyle=grad;b.fillText(s,dx,0);b.restore();
   }
   word('HOUSE',32,337,1110,315,'#fff9e9','#574946');
   word('OF',46,524,218,126,'#fff2d7','#6e5d4c');word('THE',36,668,241,122,'#fff2d7','#6e5d4c');
   word('TED',305,717,831,357,'#ff4933','#610a09');
   b.fillStyle='#d6291f';b.fillRect(38,370,235,10);b.fillRect(38,685,235,10);
   b.globalCompositeOperation='destination-out';
   for(let j=0;j<14200;j++){
     const x=rand()*1180,y=rand()*760,r=rand()**6*7+.41;
     b.fillStyle='rgba(0,0,0,'+(.17+rand()*.8)+')';b.fillRect(x,y,r*.73,r*(.5+rand()));
     if(j%41===0){
       b.beginPath();b.moveTo(x,y);for(let i=1;i<8;i++)b.lineTo(x-i*r*.9+rand()*4,y+i*r*.72+rand()*6);
       b.lineWidth=.65+rand()*2;b.stroke();
     }
   }
   b.globalCompositeOperation='source-over';
 }
 document.fonts.load('400px Block').then(logo);logo();
 function weather(dt){
   if(calm)return;
   rainTime+=dt;const w=storm.width,h=storm.height;rain.clearRect(0,0,w,h);
   rain.lineWidth=1;rain.beginPath();
   for(const d of drops){
     d[1]=(d[1]+dt*d[2]*1.19)%1.05;d[0]=(d[0]-dt*d[2]*.09+1)%1;
     const x=d[0]*w,y=d[1]*h;rain.moveTo(x,y);rain.lineTo(x+4*d[2],y-31*d[2]);
   }
   rain.strokeStyle='#b8e4f635';rain.stroke();
   const b=rainTime%12.6;
   if(b>7.05&&b<7.13||b>7.27&&b<7.39){
     rain.fillStyle='#c4deff44';rain.fillRect(0,0,w,h);
     let x=w*.35,y=0;rain.beginPath();rain.moveTo(x,y);
     for(let j=0;j<14;j++){x+=Math.sin(j*71.49)*22-3;y+=h*.023;rain.lineTo(x,y);}
     rain.strokeStyle='#dcfcffac';rain.stroke();
   }
 }
 function esc(s){return String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');}
 const btn=(action,name,cls='')=>'<button data-do="'+action+'" class="'+cls+'">'+name+'</button>';
 const row=(name,value)=>'<div class="row"><span>'+name+'</span><b>'+value+'</b></div>';
 function box(id,title,html,back=true){
   panel=id;g.idles=0;
   $('overlay').hidden=!id;
   sheet.innerHTML=id?'<div class="label">House of the Ted</div><h2>'+title+'</h2>'+html+
     (back?btn('back','‹ Zurück','back'):''):'';
   sheet.scrollTop=0;syncCursor();
 }
 const close=()=>box('','','');
 function showOptions(){
   const settings=[['campaign','Kampagne · unbegrenzte Wiederholungen'],['sound','Ton'],['voice','Funkstimmen'],
     ['retro','Retro-Bild · CRT'],['weapon','Waffenansicht'],['edge','Am Bildschirmrand nachladen'],['calm','Ruhige Kamera']];
   box('options','Optionen',settings.map(([id,title])=>'<label>'+title+'<input type="checkbox" data-key="'+id+'" '+
     (options[id]?'checked ':'')+(id==='campaign'&&g.paused?'disabled':'')+'></label>').join('')+
     '<p>Maus oder Touch zum Schiessen. Rechtsklick oder R lädt nach. Die Leertaste löst einmal pro Kapitel einen Zeitimpuls aus. Esc pausiert.</p>'+
     '<p>Gamepad für Lara mit Start oder A verbinden. Linker Stick zielt, RT schiesst, X lädt, Y löst den Impuls aus. Mit zwei Pads steuert das erste Martin.</p>'+
     '<p>Grüne Markierungen schützen. Gelbe Ziele für Waffen, Schlösser und Abzweige treffen. Rote Schwachstellen unterbrechen Bossangriffe.</p>');
 }
 function best(){
   const s=scores();$('high').textContent=(options.campaign?'Kampagne':'Hi-Score')+'　'+String(s[0]?.score||0).padStart(7,'0');
 }
 function highScores(note=''){
   box('scores','High Scores','<small>'+(options.campaign?'Kampagne':'Arcade')+'</small>'+
     (scores().slice(0,10).map((r,i)=>row((i+1)+'.　'+esc(r.name)+'　·　'+esc(r.grade),Number(r.score))).join('')||
     '<p>Noch keine Einträge. Der erste Einsatz gehört dir.</p>')+note);
 }
 function selection(){
   box('select','Kapitelauswahl',House.chapters.map((c,i)=>btn('ch'+i,'0'+(i+1)+'　'+c.title+' <small>'+c.time+'</small>')).join('')+
     '<label>Lara mit Gamepad<input type="checkbox" id="two"></label><p>Der Einsatz läuft ab dem gewählten Kapitel bis zum Ende.</p>');
 }
 function paused(){
   g.pause(true);
   box('pause','Pause',btn('resume','Weiter','primary')+btn('options','Optionen')+
     (g.players.length===1&&['rail','live','clear','exit','card','dossier','boss'].includes(g.mode)?btn('join','Lara beitreten lassen'):'')+btn('home','Hauptmenü')+
     '<p>'+esc(g.room.name)+' · '+(g.campaign?'Kampagne':'Arcade')+' · '+g.rescues+' gerettet</p>'+
     g.files.map(c=>'<p>0'+(c+1)+'　'+House.chapters[c].file+'</p>').join(''),false);
 }
 function countdown(){
   box('continue','Weiterspielen?', '<b id="counter" class="count">10</b>'+
     '<p>'+(g.campaign?'Kampagne · unbegrenzte Wiederholungen':g.credits+' virtuelle Continues übrig')+'</p>'+
     btn('continue','Fortsetzen','primary')+btn('repeat','Abschnitt wiederholen')+btn('home','Hauptmenü'),false);
 }
 function report(){
   const r=g.report();box('report',g.ended?'Einsatz beendet':'Game Over',
     '<small>Einsatzbericht　/　Rang '+r.grade+'</small>'+
     g.players.map(p=>row(p.name,p.score+' P')).join('')+
     row('Trefferquote',r.accuracy+' %')+row('Gerettete Personen',g.rescues+' / 6')+
     row('Akten',g.files.length+' / 6')+row('Maximalcombo',r.combo)+row('Continues',g.used)+
     '<label>Highscore-Name<input type="text" id="initials" maxlength="10" autocomplete="off" value="'+
     (g.players.length===2?'DUO':'MARTIN')+'"></label>'+btn('save','Eintragen','primary')+btn('home','Hauptmenü'),false);
 }
 function start(c,duo){
   close();audio.unlock();g.start(c,duo);sync();
   if(duo&&!pads().length)g.waiting=true;else g.waiting=false;
 }
 function action(key){
   g.idles=0;
   if(key==='solo'||key==='duo'){start(0,key==='duo');return;}
   if(key.startsWith('ch')){start(Number(key.slice(2)),$('two').checked);return;}
   if(key==='options')showOptions();
   if(key==='select')selection();
   if(key==='scores')highScores();
   if(key==='pause')paused();
   if(key==='resume'){g.pause(false);close();}
   if(key==='join'){g.pause(false);g.join();close();}
   if(key==='back')g.paused?paused():close();
   if(key==='home'){g.home();close();}
   if(key==='continue'||key==='repeat'){g.revive(key==='repeat');close();}
   if(key==='reload')g.reload(g.players[0]);
   if(key==='special')g.special(g.players[0]);
   if(key==='skip')g.skip();
   if(key==='save'){
     const name=$('initials').value.toUpperCase().trim().slice(0,10)||'TED';
     board.push({name,...g.report(),mode:Number(g.campaign)});
     board.sort((a,b)=>b.score-a.score);
     const ok=save('scores',board);best();g.home();highScores(ok?'':'<p>Speicher gesperrt. Dieser Eintrag gilt für diese Sitzung.</p>');
   }
   sync();
 }
 function syncCursor(){
   const show=!panel&&g.mode==='title'&&!coarse;
   document.body.classList.toggle('aim',!panel&&!coarse&&(show||g.active()||g.mode==='clear'));
   cursor.hidden=!show;
   cursor.style.left=mouseX*innerWidth+'px';cursor.style.top=mouseY*innerHeight+'px';
 }
 function sync(){
   if(lastMode!==g.mode){
     const m=lastMode=g.mode;
     if(m==='continue')countdown();
     if(m==='report')report();
     if(m==='over')close();
     if(m==='title'){best();$('hud').getContext('2d').clearRect(0,0,innerWidth,innerHeight);}
     $('world').hidden=m==='title';$('title').hidden=m!=='title';
     $('play').hidden=['title','attract','report','over','continue'].includes(m);
     $('skip').hidden=!['intro','card','dossier','ending'].includes(m);
     $('touch').hidden=!coarse||!['rail','live','clear','boss'].includes(m);
     syncCursor();
   }
   if(g.mode==='continue'&&$('counter'))$('counter').textContent=Math.max(0,10-Math.floor(g.t));
 }
 document.addEventListener('change',e=>{
   const key=e.target.dataset.key;if(!key)return;
   options[key]=e.target.checked;save('options',options);audio.mix();if(!options.voice)audio.hush();
   resize();best();
 });
 document.addEventListener('click',e=>{
   const button=e.target.closest('[data-do]');
   if(button)action(button.dataset.do);
 });
 function pointer(e){
   g.idles=0;mouseX=e.clientX/innerWidth;mouseY=e.clientY/innerHeight;
   const p=g.players[0];if(p&&!panel&&!e.target.closest('#play button')){p.x=mouseX;p.y=mouseY;}
   if(!cursor.hidden){cursor.style.left=e.clientX+'px';cursor.style.top=e.clientY+'px';cursor.classList.toggle('hot',!!e.target.closest('button,a'));}
 }
 document.addEventListener('pointermove',pointer);
 document.addEventListener('pointerdown',e=>{
   pointer(e);
   if(panel||e.target.closest('button,a,input,select'))return;
   if(g.mode==='attract'){g.home();sync();return;}
   if(g.mode==='title'){if(e.button===0)start(0,false);return;}
   const p=g.players[0];if(!p)return;
   if(e.button===2||options.edge&&Math.min(p.x,p.y,1-p.x,1-p.y)<.035){g.reload(p);return;}
   if(e.button===0&&['live','clear','boss'].includes(g.mode)){p.held=true;g.fire(p);}
 });
 function release(){if(g.players[0])g.players[0].held=false;}
 for(const name of ['pointerup','pointercancel','blur'])window.addEventListener(name,release);
 document.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('keydown',e=>{
   g.idles=0;if(e.repeat)return;
   if(e.code==='Escape'){
     if(panel==='options'||panel==='scores'||panel==='select')action('back');
     else if(panel==='pause')action('resume');
     else if(g.mode==='attract')g.home();
     else if(!panel&&g.mode!=='title'&&g.mode!=='over')paused();
     return;
   }
   if(panel==='report'&&e.code==='Enter'&&e.target.id==='initials'){action('save');return;}
   if(panel||e.target.closest('button,a,input'))return;
   if(g.mode==='title'&&e.code==='Enter'){start(0,false);return;}
   if(e.code==='KeyR')g.reload(g.players[0]);
   if(e.code==='Space'){e.preventDefault();g.special(g.players[0]);}
   if(e.code==='Enter'&&g.mode!=='title')g.skip();
 });
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&!panel&&!['title','attract','over'].includes(g.mode))paused();
   lastTime=performance.now();
 });
 function pads(){return Array.from(navigator.getGamepads?.()||[]).filter(Boolean);}
 function gamepads(dt){
   const connected=pads();g.waiting=g.players.length===2&&!connected.length;
   connected.slice(0,2).forEach((pad,i)=>{
     const old=previous[i],down=pad.buttons.map(b=>b.pressed||b.value>.55),edge=n=>down[n]&&!old?.[n];
     previous[i]=down;
     if(panel==='pause'&&edge(9)){action('resume');return;}
     if(panel==='continue'&&edge(0)){action('continue');return;}
     if(panel)return;
     if(g.mode==='title'&&(edge(9)||edge(0))){start(0,true);return;}
     if(g.players.length===1&&(edge(9)||edge(0))){g.join();return;}
     const p=g.players[connected.length===1?1:i];if(!p)return;
     if(edge(9)){paused();return;}
     const axis=n=>Math.abs(n||0)<.14?0:Math.sign(n)*Math.pow((Math.abs(n)-.14)/.86,1.48);
     p.x=THREE.MathUtils.clamp(p.x+axis(pad.axes[0])*dt*.84,.01,.99);
     p.y=THREE.MathUtils.clamp(p.y+axis(pad.axes[1])*dt*1.11,.01,.99);
     if(edge(2))g.reload(p);if(edge(3))g.special(p);
     if(edge(7)||edge(0))g.fire(p);
     if(p.i||connected.length>1)p.held=down[7]||down[0];
   });
   if(!connected.length){previous=[];if(g.players[1])g.players[1].held=false;}
 }
 function frame(dt,render=true){
   gamepads(dt);
   if(!panel||g.mode==='continue')g.tick(dt);
   sync();
   if(!render)return;
   if(g.mode==='title'){weather(dt);return;}
   if(!g.paused&&g.mode!=='report'){world.draw();display.draw();}
 }
 function draw(now){
   const dt=Math.min(.1,Math.max(0,(now-lastTime)/1000));lastTime=now;
   frame(dt);requestAnimationFrame(draw);
 }
 $('prompt').textContent=coarse?'Zum Starten tippen':'Zum Starten schiessen';
 window.addEventListener('resize',resize);resize();best();sync();
 if(new URLSearchParams(location.search).has('test'))window.cabinet={g,frame,display,world,audio,action};
 requestAnimationFrame(draw);
})();
