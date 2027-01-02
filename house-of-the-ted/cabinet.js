'use strict';
(()=>{
 const $=id=>document.getElementById(id),coarse=matchMedia('(pointer:coarse)').matches;
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function read(name,fallback){
   try{return JSON.parse(localStorage.getItem('house.ted.'+name))??fallback;}catch{return fallback;}
 }
 function save(name,data){try{localStorage.setItem('house.ted.'+name,JSON.stringify(data));return true;}catch{return false;}}
 const options={level:1,sound:true,voice:true,announcer:true,retro:false,weapon:true,campaign:false,edge:false,calm,...read('options',{})};
 if(!House.difficulties[options.level])options.level=1;
 options.quality=options.quality==='ultra'?'ultra':'auto';
 const board=read('scores',[]),unlocked=new Set(read('archive',[])),portraits=new Map();
 let rushScores=false;
 const scores=()=>board.filter(r=>r.mode===Number(options.campaign)&&(r.level??1)===options.level&&!!r.rush===rushScores);
 const audio=House.sound(options);
 let world;
 try{world=House.factory($('world'),options);}
 catch(err){
   console.error(err);$('overlay').hidden=false;
   $('sheet').innerHTML='<h2>Keine 3D-Grafik</h2><p>Das Spiel benötigt WebGL 2. Bitte Hardwarebeschleunigung im Browser aktivieren.</p><a href="../index.html">Zurück</a>';return;
 }
 const cast=House.creatures(world),g=House.director(world,cast,audio,options);
 g.unlock=id=>{if(!unlocked.has(id)){unlocked.add(id);save('archive',[...unlocked]);}};
 function photo(id,boss){
   const key=boss?.number||id;
   if(!portraits.has(key)){
     const a=cast.make(id,'enemy',boss);a.phase=0;a.age=.61;a.distance=.17;a.portrait=true;
     cast.pose(a,.34,.24);portraits.set(key,world.portrait(a.root));cast.remove(a);
   }
   return portraits.get(key);
 }
 // Old discoveries now own the gold finish. Mechanical variants are always
 // available, including on a new profile with no discoveries.
 const locker=read('arsenal',{}),slot=id=>Number.isInteger(id)&&!!House.guns[id];
 const ids=values=>Array.isArray(values)?values.filter(slot):[];
 const permanent=new Set(ids(locker.found)),equipped=new Set(ids(locker.equipped));
 const gold=new Set(ids(locker.gold).filter(id=>permanent.has(id)));
 g.startGun=slot(locker.startGun)?locker.startGun:0;
 function storeLocker(){
   return save('arsenal',{found:[...permanent],equipped:[...equipped],gold:[...gold],startGun:g.startGun});
 }
 g.discover=id=>{
   if(permanent.has(id))return false;
   permanent.add(id);g.lockerSaved=storeLocker();return true;
 };
 g.equipped=id=>equipped.has(id);
 g.gilded=id=>gold.has(id);
 const display=House.display(g,$('hud'),coarse,scores);
 const storm=$('storm'),rain=storm.getContext('2d'),cursor=$('cursor'),sheet=$('sheet');
 const drops=Array.from({length:226},()=>[Math.random(),Math.random(),.32+Math.random()]);
 let panel='',lastMode='',lastTime=0,mouseX=.5,mouseY=.5,rainTime=0;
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
     b.lineJoin='bevel';b.lineWidth=29;b.strokeStyle='#09090a';b.strokeText(s,dx+10,9);
     b.fillStyle=base;
     for(let off=14;off>0;off-=2)b.fillText(s,dx+off,off);
     b.lineWidth=5;b.strokeStyle=s==='TED'?'#ffb388':'#fffceb';b.strokeText(s,dx,-2);
     const grad=b.createLinearGradient(0,-metrics.actualBoundingBoxAscent,0,0);
     grad.addColorStop(0,s==='TED'?'#ff9e65':'#fffbce');
     grad.addColorStop(.16,tint);grad.addColorStop(.47,s==='TED'?'#ce160f':'#b7b6af');
     grad.addColorStop(.51,s==='TED'?'#fc3525':'#fff7e4');grad.addColorStop(.81,s==='TED'?'#b10000':'#d0c4b2');
     grad.addColorStop(1,s==='TED'?'#72080a':'#887d79');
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
   if(options.calm)return;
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
   panel=id;g.idles=0;sheet.dataset.panel=id;
   $('overlay').hidden=!id;
   sheet.innerHTML=id?'<div class="label">House of the Ted　//　'+({select:'STAGE SELECT',options:'SETTING',pause:'PAUSE',scores:'RANKING',report:'RESULT',continue:'CONTINUE',archive:'ARCHIVE',arsenal:'ARMORY',entry:'SPECIMEN',rush:'BOSS RUSH'}[id]||'ARCADE')+'</div><h2>'+title+'</h2>'+html+
     (back?btn('back','‹ Zurück','back'):''):'';
   sheet.scrollTop=0;syncCursor();
 }
 const close=()=>{box('','','');if(g.mode==='title'){rushScores=false;best();}};
 const levels=()=>'<label>Schwierigkeit<select data-key="level" '+(g.paused?'disabled':'')+'>'+
   House.difficulties.map((d,i)=>'<option value="'+i+'" '+(i===options.level?'selected':'')+'>'+d.name+'</option>').join('')+'</select></label>';
 function showOptions(){
   const settings=[['campaign','Kampagne · unbegrenzte Wiederholungen'],['sound','Ton'],['voice','Funkstimmen'],['announcer','Arcade-Sprecher'],
     ['retro','Retro-Bild · CRT'],['weapon','Waffenansicht'],['edge','Am Bildschirmrand nachladen'],['calm','Ruhige Kamera']];
   const quality='<label>Bildqualität<select data-key="quality"><option value="auto">Automatisch</option>'+
     '<option value="ultra" '+(options.quality==='ultra'?'selected':'')+'>Ultra</option></select></label>';
   box('options','Optionen',levels()+quality+settings.map(([id,title])=>'<label>'+title+'<input type="checkbox" data-key="'+id+'" '+
     (options[id]?'checked ':'')+(id==='campaign'&&g.paused?'disabled':'')+'></label>').join('')+
     '<p>Maus oder Touch zum Schiessen. Rechtsklick oder R lädt nach. Die Leertaste löst einmal pro Kapitel einen Zeitimpuls aus. Esc pausiert.</p>'+
     '<p>Gamepad für Lara mit Start oder A verbinden. Linker Stick zielt, RT schiesst, X lädt, Y löst den Impuls aus. Mit zwei Pads steuert das erste Martin.</p>'+
     '<p>Alle Waffen sind sofort spielbar. Im Arsenal wählst du deine Startwaffe. Im Einsatz wechselst du mit 1–7, Q, dem Mausrad, den Schultertasten oder der Taste „Waffe“ auf dem Touchscreen.</p>'+
     '<p>Grüne Markierungen schützen. Gelbe Ziele für Waffen, Schlösser und Abzweige treffen. Bei Bossen zuerst orange Steuerungen und Heizelemente treffen. Rote Ziele sind Schwachstellen. Holzkisten verbergen Goldkonserven.</p>'+
     '<p>Kopftreffer bringen 150 Zusatzpunkte vor dem Multiplikator. Jeder fünfte Treffer erhöht ihn bis ×5. Fehlschüsse, Verletzungen und Treffer auf die Belegschaft beenden die Serie. Werksmarken in funkelnden Geräten schalten goldene Waffen frei.</p>');
 }
 let selected=g.startGun,lockerNote='';
 function arsenal(){
   const mod=House.mods[selected],gun=House.guns[selected],on=equipped.has(selected),shiny=gold.has(selected);
   const list=House.guns.map((v,i)=>btn('mod'+i,'<small>0'+(i+1)+'</small><span>'+v.name+'</span>'+
     (gold.has(i)?'<b aria-label="Gold">★</b>':'')+(g.startGun===i?'<small>START</small>':''),i===selected?'chosen':'')).join('');
   const metal=permanent.has(selected)?
     btn('gold',shiny?'★ Gold ablegen':'★ Gold anlegen',shiny?'gilded':''):
     '<div class="goal">★ Gold · '+mod.goal+'</div>';
   const choice=(key,text,active)=>'<button data-do="'+key+'" aria-pressed="'+active+'">'+text+'</button>';
   box('arsenal','Arsenal','<div class="locker"><div class="loadout">'+
     '<div id="sample"><small>0'+(selected+1)+'　/　'+gun.name+(shiny?'　★ GOLD':'')+'</small></div>'+
     '<div class="models">'+choice('standard','Standard',!on)+choice('equip',mod.name,on)+'</div>'+
     '<p>'+(on?mod.detail:gun.cap+' Schuss · '+(gun.auto?'Dauerfeuer':'Einzelfeuer'))+'</p>'+
     (g.startGun===selected?'<div class="current">✓ Deine Startwaffe</div>':btn('startGun','Als Startwaffe wählen','primary'))+
     metal+'</div><div class="weapons">'+list+'</div></div><p class="lockerHint">'+lockerNote+
     'Alle Waffen und Varianten sind frei. Gold ändert nur das Aussehen. '+(coarse?'Wechsel im Spiel mit „Waffe ›“.':'Wechsel im Spiel mit 1–7, Mausrad oder LB/RB.')+'</p>');
   $('sample').append(display.weapons.preview(selected,on,shiny));
 }
 function best(){
   const s=scores();$('high').textContent='HI-SCORE　'+String(s[0]?.score||0).padStart(7,'0');
   $('coin').textContent=options.campaign?'FREE PLAY':'CREDIT　09';
 }
 function highScores(note=''){
   box('scores','High Scores','<small>'+(options.campaign?'Kampagne':'Arcade')+' · Stufe '+House.difficulties[options.level].name+'</small>'+btn('board',rushScores?'Boss-Rush　/　Zur Story wechseln':'Story　/　Zum Boss-Rush wechseln')+
     (scores().slice(0,10).map((r,i)=>row((i+1)+'.　'+esc(r.name)+'　·　'+esc(r.grade)+(r.oneCredit?' ★':''),Number(r.score))).join('')||
     '<p>Noch keine Einträge. Der erste Einsatz gehört dir.</p>')+note);
 }
 function selection(){
   box('select','Einsatzakten','<div class="stamp">Vertraulich</div>'+House.chapters.map((c,i)=>btn('ch'+i,
     '<span><small>0'+(i+1)+'　'+c.time+' UHR</small><br>'+c.title+'</span><small>'+c.site+'</small>')).join('')+
     levels()+'<label>Lara mit Gamepad<input type="checkbox" id="two"></label>');
 }
 function archive(){
   const entries=[...House.species,...House.chapters.map(c=>c.boss)];
   box('archive','Kreaturenarchiv','<small>'+unlocked.size+' / '+entries.length+'　·　Durch Abschüsse freischalten</small>'+
     '<div class="specimens">'+entries.map((e,i)=>{
       const open=unlocked.has(e.number||e.id);
       return '<button '+(open?'data-do="entry'+i+'"':'disabled')+'><small>'+(e.number||'M–'+String(i+1).padStart(2,'0'))+'</small>'+
         (open?e.name:'Gesperrt')+'</button>';
     }).join('')+'</div>');
 }
 function entry(i){
   const boss=House.chapters[i-House.species.length]?.boss,s=House.species[i];
   if(!unlocked.has(boss?.number||s?.id))return;
   const zones={head:'Kopf',jaw:'Maul',core:'Kern',back:'Rücken'};
   const attacks={claw:'Klauenhieb',knife:'Messerwurf',dash:'Zickzacksprint',crawl:'Kriechangriff',shield:'Schildstoss',
     chop:'Beilhieb',jump:'Sprungbiss',wall:'Deckensturz',swim:'Tauchangriff',dive:'Sturzflug',maul:'Kieferstoss',
     acid:'Säurestrahl',spin:'Rotormesser',pulse:'Impulsschuss',jerk:'Reissgriff',scuttle:'Scherengriff',
     roll:'Trennscheibe',swing:'Kettenhieb',shards:'Knochensalve',stiff:'Frostgriff',coil:'Schlangenbiss',
     spit:'Doppelschuss',orbit:'Sägeblatt',spray:'Säurenebel',spring:'Sprungfalle',flutter:'Flügelstoss'};
   box('entry',boss?.name||s.name,'<div id="photo"></div>'+(boss?boss.phases.map(p=>row(p.label,p.hint)).join(''):
     row('Angriff',attacks[s.attack])+row('Schwachstelle',zones[s.weak])+row('Widerstand',s.hp))+
     btn('archive','‹ Zum Archiv','back'),false);
   $('photo').append(photo(boss?.model||s.id,boss));
 }
 function rush(){
   box('rush','Boss-Rush','<small>Sechs Akten · Eine Schicht</small><p>Alle sechs Bosse direkt hintereinander. Pro Kampf gibt es einen Zeitimpuls. Eigene Bestenliste.</p>'+
     levels()+'<label>Lara mit Gamepad<input type="checkbox" id="two"></label>'+btn('fight','Boss-Rush starten','primary'));
 }
 function paused(){
   g.pause(true);clearInactive();
   box('pause','Pause',btn('resume','Weiter','primary')+btn('options','Optionen')+
     (g.players.length===1&&['rail','live','clear','exit','card','dossier','boss'].includes(g.mode)?btn('join','Lara beitreten lassen'):'')+btn('home','Hauptmenü')+
     '<p>'+esc(g.room.name)+' · '+(g.campaign?'Kampagne':'Arcade')+' · '+g.rescues+' gerettet</p>'+
     g.files.map(c=>'<p>0'+(c+1)+'　'+House.chapters[c].file+'</p>').join(''),false);
 }
 function countdown(){
   box('continue','Continue?', '<div class="signal">Weiterspielen?</div><b id="counter" class="count">10</b>'+
     '<p>'+(g.campaign?'Kampagne · unbegrenzte Wiederholungen':g.credits+' virtuelle Continues übrig')+'</p>'+
     btn('continue','Fortsetzen','primary')+btn('repeat','Abschnitt wiederholen')+btn('home','Hauptmenü'),false);
 }
 function report(){
   const r=g.report();box('report',g.ended?'Mission Clear':'Game Over',
     '<small>Einsatzbericht　/　Gesamtrang '+r.grade+'</small>'+
     g.players.map(p=>row(p.name,p.score+' P')).join('')+
     row('Trefferquote',r.accuracy+' %')+row('Kopftreffer',r.headshots)+row('Abschüsse',r.kills)+row('Werksmarken',r.marks+' / 6')+(g.rush?row('Besiegte Bosse',g.grades.length+' / 6'):
     row('Gerettete Personen',g.rescues+' / 6')+row('Akten',g.files.length+' / 6'))+
     g.grades.map(s=>row('0'+(s.chapter+1)+'　'+House.chapters[s.chapter].title,
       s.score+' P · '+s.headshots+' Kopf · '+s.accuracy+' % '+(s.saved?'✚ ':'')+'　Rang '+s.grade)).join('')+row('Maximalcombo',r.combo)+row('Continues',g.used)+
     (r.oneCredit?'<p class="goal">★ Durchgespielt ohne Continue</p>':'')+
     '<label>Highscore-Name<input type="text" id="initials" maxlength="10" autocomplete="off" value="'+
     (g.players.length===2?'DUO':'MARTIN')+'"></label>'+btn('save','Eintragen','primary')+btn('home','Hauptmenü'),false);
 }
 function start(c,duo,bosses=false){
   close();audio.unlock();g.start(c,duo,bosses);sync();
   if(duo&&!pads().length)g.waiting=true;else g.waiting=false;
 }
 function action(key){
   g.idles=0;
   if(key==='solo'||key==='duo'){start(0,key==='duo');return;}
   if(key.startsWith('ch')){start(Number(key.slice(2)),$('two').checked);return;}
   if(key==='arsenal'){selected=g.startGun;lockerNote='';arsenal();}
   if(/^mod[0-6]$/.test(key)){selected=Number(key.slice(3));arsenal();}
   if(key==='standard'||key==='equip'||key==='startGun'||key==='gold'&&permanent.has(selected)){
     if(key==='standard')equipped.delete(selected);
     if(key==='equip')equipped.add(selected);
     if(key==='startGun')g.startGun=selected;
     if(key==='gold'){if(gold.has(selected))gold.delete(selected);else gold.add(selected);}
     lockerNote=storeLocker()?'':'Nur für diese Sitzung gespeichert. ';arsenal();
   }
   if(key==='options')showOptions();
   if(key==='rush')rush();
   if(key==='fight'){start(0,$('two').checked,true);return;}
   if(key==='archive')archive();
   if(key.startsWith('entry'))entry(Number(key.slice(5)));
   if(key==='board'){rushScores=!rushScores;highScores();}
   if(key==='select')selection();
   if(key==='scores')highScores();
   if(key==='pause')paused();
   if(key==='resume'){g.pause(false);close();}
   if(key==='join'){g.pause(false);g.join();close();}
   if(key==='back')g.paused?paused():close();
   if(key==='home'){g.home();close();}
   if(key==='continue'||key==='repeat'){g.revive(key==='repeat');close();}
   if(['resume','join','continue','repeat'].includes(key))sampleButtons();
   if(key==='reload')reload(g.players[0]);
   if(key==='swap')cycle(g.players[0]);
   if(key==='special')g.special(g.players[0]);
   if(key==='skip')g.skip();
   if(key==='save'){
     const name=$('initials').value.toUpperCase().trim().slice(0,10)||'TED';
     rushScores=g.rush;board.push({name,...g.report(),mode:Number(g.campaign),level:options.level,rush:g.rush});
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
     clearInactive();
     const m=lastMode=g.mode;
     if(m==='continue')countdown();
     if(m==='dossier')g.portrait=photo(g.boss.id,g.boss.boss);
     if(m==='report')report();
     if(m==='over')close();
     if(m==='title'){best();$('hud').getContext('2d').clearRect(0,0,innerWidth,innerHeight);}
     $('world').hidden=m==='title';$('title').hidden=m!=='title';
     $('play').hidden=['title','attract','report','over','continue'].includes(m);
     $('skip').hidden=!['intro','card','dossier','ending','tally'].includes(m);
     $('touch').hidden=!coarse||!['rail','live','clear','boss'].includes(m);
     syncCursor();
   }
   if(g.mode==='after')$('skip').hidden=g.t<2.15;
   if(g.mode==='continue'&&$('counter')){
     const digit=Math.max(0,10-Math.floor(g.t));
     if($('counter').textContent!==String(digit)){
       $('counter').textContent=digit;audio.tone(digit<=3?430:209,.27,.16,'square',.43);
     }
   }
   if(!panel&&g.mode==='rail')syncCursor();
 }
 document.addEventListener('change',e=>{
   const key=e.target.dataset.key;if(!key)return;
   options[key]=key==='level'?Number(e.target.value):key==='quality'?e.target.value:e.target.checked;
   save('options',options);
   if(key!=='quality'){audio.mix();if(!options.voice)audio.hush();}
   resize();best();
 });
 document.addEventListener('pointerover',e=>{
   const link=e.target.closest('nav button,nav a,#sheet button');
   if(link&&!link.disabled&&link!==e.relatedTarget?.closest?.('nav button,nav a,#sheet button'))audio.tone(784,.083,.035,'square',1.26);
 });
 document.addEventListener('click',e=>{
   const button=e.target.closest('[data-do]');
   if(button){action(button.dataset.do);audio.tone(526,.123,.041,'triangle',1.99);}
 });
 const surface=$('world'),sources=new Map(),previous=new Map();
 let pointerId=null,focused=true;
 const ready=p=>p?.lives&&!p.load&&g.players[p.i]===p&&!panel&&!g.paused&&focused&&(g.active()||g.mode==='clear');
 const continuous=p=>p.held&&g.weapon(p).auto;
 function press(keys,p,elapsed=0){
   if(!ready(p))return;
   for(const key of keys)sources.set(key,p);
   if(continuous(p))return;
   p.held=true;g.fire(p,elapsed);
   if(!p.held)clearInactive();
 }
 function release(key){
   const p=sources.get(key);if(!p)return;
   sources.delete(key);
   if(key===surface){
     const id=pointerId;pointerId=null;
     if(surface.hasPointerCapture(id))surface.releasePointerCapture(id);
   }
   if(![...sources.values()].includes(p))g.release(p);
 }
 function clearInactive(){
   // The director also ends a pull on reload, pickup, death and room changes.
   for(const [key,p] of sources)if(!p.held||!ready(p))release(key);
 }
 function reload(p){
   g.reload(p);clearInactive();
 }
 function cycle(p,dir=1){
   if(!p)return;
   g.switchGun(p,(p.gun+dir+House.guns.length)%House.guns.length);clearInactive();
 }
 let lastWheel=-Infinity;
 surface.addEventListener('wheel',e=>{
   if(panel||!focused||e.ctrlKey||!e.deltaY||e.timeStamp-lastWheel<100)return;
   lastWheel=e.timeStamp;cycle(g.players[0],Math.sign(e.deltaY));
 },{passive:true});
 function pointer(e){
   if(pointerId!==null&&e.pointerId!==pointerId)return;
   g.idles=0;mouseX=e.clientX/innerWidth;mouseY=e.clientY/innerHeight;
   const p=g.players[0];if(p&&!panel&&!e.target.closest('#play button')){p.x=mouseX;p.y=mouseY;}
   if(!cursor.hidden){cursor.style.left=e.clientX+'px';cursor.style.top=e.clientY+'px';cursor.classList.toggle('hot',!!e.target.closest('button,a'));}
 }
 function endPointer(e){if(e.pointerId===pointerId)release(surface);}
 document.addEventListener('pointermove',e=>{
   if(e.pointerType==='touch'&&e.pointerId!==pointerId)return;
   if(e.clientX<0||e.clientY<0||e.clientX>=innerWidth||e.clientY>=innerHeight){endPointer(e);return;}
   pointer(e);
 });
 document.addEventListener('pointerdown',e=>{
   // A second touch does not generate a normal click while the trigger is held.
   const control=e.target.closest('#touch button,#pause');
   if(control&&e.pointerType==='touch'&&!e.isPrimary){
     e.preventDefault();control.click();return;
   }
   if(pointerId!==null&&e.pointerId!==pointerId)return;
   pointer(e);
   if(panel||e.target.closest('button,a,input,select'))return;
   if(g.mode==='attract'){g.home();sync();return;}
   if(g.mode==='title'){if(e.button===0)start(0,false);return;}
   const p=g.players[0];if(!p)return;
   if(e.button===2||options.edge&&Math.min(p.x,p.y,1-p.x,1-p.y)<.035){reload(p);return;}
   if(e.button!==0||!ready(p)||pointerId!==null)return;
   pointerId=e.pointerId;
   try{surface.setPointerCapture(pointerId);}catch(error){if(error.name!=='NotFoundError')throw error;}
   const elapsed=lastTime?Math.min(House.maxStep,Math.max(0,(performance.now()-lastTime)/1000)):0;
   press([surface],p,elapsed);
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,endPointer);
 surface.addEventListener('pointerleave',endPointer);
 window.addEventListener('blur',()=>{focused=false;clearInactive();});
 window.addEventListener('focus',()=>{focused=true;sampleButtons();});
 document.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('keydown',e=>{
   g.idles=0;if(e.repeat)return;
   if(e.code==='Escape'){
     if(panel==='entry')action('archive');
     else if(['options','scores','select','rush','archive','arsenal'].includes(panel))action('back');
     else if(panel==='pause')action('resume');
     else if(g.mode==='attract')g.home();
     else if(!panel&&g.mode!=='title'&&g.mode!=='over')paused();
     return;
   }
   if(panel==='report'&&e.code==='Enter'&&e.target.id==='initials'){action('save');return;}
   // A tap on the HUD can leave a button focused on hybrid devices.
   if(!panel&&g.players.length&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
     if(/^Digit[1-7]$/.test(e.code)){g.switchGun(g.players[0],Number(e.code.slice(-1))-1);clearInactive();return;}
     if(e.code==='KeyQ'){cycle(g.players[0]);return;}
   }
   if(panel||e.target.closest('button,a,input,select'))return;
   if(g.mode==='title'&&e.code==='Digit2'){start(0,true);return;}
   if(g.mode==='title'&&['Enter','Digit1'].includes(e.code)){start(0,false);return;}
   if(e.code==='KeyR')reload(g.players[0]);
   if(e.code==='Space'){e.preventDefault();g.special(g.players[0]);}
   if(e.code==='Enter'&&g.mode!=='title')g.skip();
 });
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&!panel&&!['title','attract','over'].includes(g.mode))paused();
   lastTime=performance.now();
 });
 function pads(){
   const connected=Array.from(navigator.getGamepads?.()||[],(pad,slot)=>
     pad&&pad.connected!==false?{pad,index:pad.index??slot}:null).filter(Boolean).slice(0,2);
   return connected.map(({pad,index},i)=>({pad,index,id:pad.id,player:g.players[connected.length===1?1:i],
     down:pad.buttons.map(b=>b.pressed||b.value>.55)}));
 }
 function sampleButtons(){
   // RAF may have stopped while the menu was open. Held buttons are not fresh edges.
   previous.clear();
   for(const state of pads())previous.set(state.index,state);
 }
 const triggers=[0,7];
 function disconnect(index){
   previous.delete(index);
   for(const n of triggers)release(index+':'+n);
 }
 window.addEventListener('gamepaddisconnected',e=>disconnect(e.gamepad.index));
 function gamepads(dt){
   const connected=pads(),pending=[],menu=panel;
   g.waiting=g.players.length===2&&!connected.length;
   for(const index of previous.keys())if(!connected.some(c=>c.index===index))disconnect(index);
   connected.forEach(state=>{
     const {pad,index,player:p,down}=state,old=previous.get(index);
     const same=old&&old.id===pad.id&&old.player===p,edge=n=>down[n]&&!old?.down[n];
     previous.set(index,state);
     for(const n of triggers)if(!same||!down[n])release(index+':'+n);
     if(!focused||panel!==menu)return;
     if(panel==='pause'&&edge(9)){action('resume');return;}
     if(panel==='continue'&&edge(0)){action('continue');return;}
     if(panel)return;
     if(g.mode==='title'&&(edge(9)||edge(0))){start(0,true);return;}
     if(g.players.length===1&&(edge(9)||edge(0))){g.join();sampleButtons();return;}
     if(!p)return;
     if(edge(9)){paused();return;}
     const axis=n=>Math.abs(n||0)<.14?0:Math.sign(n)*Math.pow((Math.abs(n)-.14)/.86,1.48);
     if(p.i||pointerId===null){
       p.x=THREE.MathUtils.clamp(p.x+axis(pad.axes[0])*dt*.84,.01,.99);
       p.y=THREE.MathUtils.clamp(p.y+axis(pad.axes[1])*dt*1.11,.01,.99);
     }
     if(edge(2))reload(p);if(edge(3))g.special(p);
     if(same&&(edge(4)||edge(5)))cycle(p,edge(4)?-1:1);
     if(!same||!ready(p))return;
     const keys=triggers.filter(edge).map(n=>index+':'+n);
     if(!keys.length)return;
     // A second source keeps an existing pull alive and shares any interruption.
     if(continuous(p))press(keys,p);
     else pending.push([keys,p]);
   });
   return pending;
 }
 let rendered=0;
 function frame(dt,render=true){
   dt=Math.min(House.maxStep,Math.max(0,dt));
   clearInactive();
   // Release before advancing. A newly sampled trigger only starts at this frame's end.
   const pending=gamepads(dt);
   if(!panel||g.mode==='continue')g.tick(dt);
   clearInactive();
   for(const [keys,p] of pending)press(keys,p);
   sync();
   display.weapons.tick(dt);
   if(!render)return;
   if(g.mode==='title'){weather(dt);return;}
   if(!g.paused&&g.mode!=='report'){world.draw(display.weapons);display.draw();rendered++;}
 }
 function draw(now){
   const dt=(now-lastTime)/1000;lastTime=now;
   frame(dt);requestAnimationFrame(draw);
 }
 $('prompt').textContent=coarse?'Zum Starten tippen':'Zum Starten schiessen';
 window.addEventListener('resize',resize);resize();best();sync();
 if(new URLSearchParams(location.search).has('test'))window.cabinet={g,cast,photo,frame,display,world,audio,action,get rendered(){return rendered;}};
 requestAnimationFrame(draw);
})();
