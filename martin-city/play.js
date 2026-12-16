(()=>{
'use strict';
const $=id=>document.getElementById(id);
const game=new MC.Game(),sound=new MC.Sound(),view=new MC.View($('game'),game.s);
const {distance,loc,models,gear,jobs,District,Streets}=MC;
const key='mc.harbour.v1';
function read(k){try{return JSON.parse(localStorage.getItem(key+k))}catch{return k===''||k==='.free'?{corrupt:true}:null}}
function write(k,v){try{if(v===null)localStorage.removeItem(key+k);else localStorage.setItem(key+k,JSON.stringify(v));return true}catch{return false}}
const radios=['Radio aus','Hafen FM','Nachtwelle','Alpenfunk','Gleis 7'], weather=['Tageslauf','Regen','Tag','Nebel','Gewitter','Nacht','Winter'];
const keys=new Set(),pad={x:0,y:0,aim:null},buttons={};
let modal='',edge={},pointer=null,last=0,bank=0,mapTime=0,active=0,items=[];
const touch=()=>document.body.classList.add('touch');
if(matchMedia('(pointer: coarse)').matches)touch();
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touch()});
function clearInput(){
 keys.clear();edge={};pointer=null;pad.aim=null;pad.x=pad.y=0;
 for(const id in buttons)delete buttons[id];$('stick').firstElementChild.style.transform='';
}
function put(id,text){const el=$(id);if(el.textContent!==text)el.textContent=text}
function toggleSound(){
 sound.mute(!sound.muted);write('.mute',sound.muted);put('sound',sound.muted?'Ton aus':'Ton an')
}
sound.mute(!!read('.mute'));put('sound',sound.muted?'Ton aus':'Ton an');
$('sound').onclick=toggleSound;
function highlight(i){
 active=(i+items.length)%items.length;
 items.forEach((el,n)=>el.classList.toggle('active',n===active))
}
function select(root){
 items=[...root.querySelectorAll('button')].filter(b=>!b.hidden);
 items.forEach((b,i)=>{b.onpointerenter=()=>{if(!b.disabled)highlight(i)};b.onfocus=()=>highlight(i)});
 highlight(0)
}
function dialog(kind,tag,title,desc,choices){
 clearInput();modal=kind;sound.pause();$('panel').dataset.dialog=kind;
 $('menu').inert=true;$('hud').inert=true;$('veil').hidden=false;$('plan').hidden=kind!=='map';$('panel').classList.toggle('wide',kind==='map');
 put('title',title);put('tag',tag);put('bodyText',desc);
 if(kind==='guide'||kind==='won'){
   const cast=document.createElement('div');cast.className='cast';
   for(const name of ['Martin','Diana','Lara','Ted']){
     const photo=document.createElement('img'),item=document.createElement('span');
     photo.src='assets/cast/'+name.toLowerCase()+'.webp';photo.alt='';item.append(photo,name);cast.append(item)
   }
   $('bodyText').prepend(cast)
 }
 $('choices').replaceChildren();
 for(const [name,fn] of choices){
   const b=document.createElement('button');b.textContent=name;b.onclick=fn;$('choices').append(b)
 }
 $('panel').scrollTop=0;select($('choices'));items[0]?.focus({preventScroll:true});$('panel').scrollTop=0
}
let room=null,roomId='',outroTime=0;
const X=MC.Extra;
const roomLabels={shop:'Kleider',garage:'Werkstatt',loft:'Wohnung',club:'Club'};
const number=n=>String(n).padStart(2,'0');
function leaveRoom(){
 room=null;roomId='';clearInput();$('hud').classList.remove('inside');$('quitRoom').hidden=true;
 if(modal)resume();else{sound.unlock();hud()}
}
function enterRoom(id){
 roomId=id;room=MC.Rooms.enter(id,game);clearInput();sound.pause();
 $('hud').classList.add('inside');$('quitRoom').hidden=false;hud()
}
function roomMenu(note=''){
 const s=game.s,offers=X.stock(game,roomId),choices=[];
 const current=roomId==='garage'&&X.carAt(game);
 const own=s.assets.homes.includes(roomId);
 const intro=current?models[current.type].name+' · Zustand '+Math.round(current.health)+' %':
   roomId==='garage'?'Parkiere deinen Wagen vor der Garage für Lackierung und Sportpaket.':
   own?(roomId==='club'?'Dein Clubanteil gibt dir einen Bonus bei jeder Taxifahrt.':'Deine Wohnung mit Speicherpunkt und Garagenzugang.'):'';
 for(const offer of offers){
   choices.push([offer.label+'  ·  '+(offer.cost?offer.cost+' CHF':'Gratis'),()=>{
     const left=s.cash-offer.cost;
     dialog('confirm',X.rooms[roomId],offer.label,
       left<0?'Dir fehlen '+(-left)+' CHF.':s.cash+' CHF  −  '+offer.cost+' CHF  =  '+left+' CHF',
       [...(left<0?[]:[['Bestätigen',()=>{
         const err=X.transaction(game,offer,data=>write(data.freePlay?'.free':'',data));
         if(!err&&roomId==='garage'){MC.Rooms.job(room,game,offer);resume()}
         else roomMenu(err||offer.label+' · Gespeichert')
       }]]),['Zurück',()=>roomMenu()]]);
     if(offer.swatch){
       const preview=document.createElement('div');preview.className='paint';preview.style.background=offer.swatch;
       $('bodyText').append(preview)
     }
   }])
 }
 if(roomId==='loft'&&own)choices.push(['Zu Laras Garage',()=>{
   if(game.s.wanted||game.s.passenger||game.s.bag){roomMenu('Erst den laufenden Auftrag oder die Fahndung abschliessen.');return}
   Object.assign(game.s.player,{x:1990,y:1285});Object.assign(game.s.camera,{x:1990,y:1285});roomId='garage';room=MC.Rooms.enter(roomId,game);resume()
 }]);
 if(roomId==='garage'&&s.freePlay&&!s.job&&!s.contract&&!game.currentCar())choices.push(['Kurierdienst starten',()=>{
   s.job={id:'delivery',dest:'dock'};leaveRoom()
 }]);
 choices.push(['Im Raum bleiben',resume],['Nach draussen',leaveRoom]);
 dialog('store',X.rooms[roomId]+'  /  '+s.cash+' CHF',roomLabels[roomId],note||intro,choices)
}
function contextAction(){
 if(!live()||game.s.scene||game.s.vault||game.s.serviceStop)return;
 if(room){roomMenu();return}
 const s=game.s;
 if(District.gate(s)){District.cross(game);events();return}
 if(District.label(s)){excursions();return}
 if(Streets.obstacle(s)){Streets.jump(game);return}
 if(Streets.station(game)){
   const q=Streets.station(game);
   dialog('stop','Martin City  /  '+s.cash+' CHF',q.label,q===Streets.stops[0]?'Entfernt Schmutz. Schäden repariert Lara.':'Drei Minuten mehr Antritt. Du kannst jederzeit ohne Tankstopp weiterfahren.',
   [[q.cost+' CHF bezahlen',()=>{Streets.service(game,d=>write(d.freePlay?'.free':'',d));resume()}],['Weiterfahren',resume]]);return
 }
 const id=X.roomAt(game);
 if(id){enterRoom(id);return}
 if(X.takeJob(game))return;
 if(game.s.freePlay&&(game.s.job||game.s.contract))pause()
}
function contextHUD(){
 const s=game.s,id=roomId||X.roomAt(game),job=X.service(game);
 const label=room?roomLabels[roomId]:District.label(s)||Streets.label(game)||(id?X.rooms[id]:job?X.services[job].name:'');
 $('context').hidden=!label||!!s.scene||!!s.vault||!!s.serviceStop;
 put('context','F · '+label);
 if(room){
   const near=MC.Rooms.near(room);
   put('hint',MC.Rooms.action(room)?'E · '+MC.Rooms.action(room):near==='exit'?'E · Ausgang':near==='counter'?'E · '+roomLabels[roomId]:'Zum Tresen gehen');
   put('chapter','Martin City  /  '+s.cash+' CHF');put('objective',X.rooms[roomId]);put('meters','');
   return true
 }
 return false
}
function atlas(){
 const s=game.s,a=s.assets;
 const results=Object.entries(X.services).map(([id,j])=>j.name+' · '+(a.best[id]?a.best[id]+' s':'offen')).join('\n');
 const groups=X.factions.map(([name,mark,,zone,line])=>mark+' '+name+' · '+zone+'\n'+line).join('\n');
 dialog('journal','Martin City  /  '+s.cash+' CHF','Stadtführer',
  'Goldpfoten '+a.secrets.length+' / 8   ·   Sprünge '+a.jumps.length+' / 4   ·   Weite '+(a.best.jump||0)+' m\n'+
  'Eigene Wagen '+new Set([...a.cars,s.garageSlot?.id].filter(Boolean)).size+'   ·   Immobilien '+a.homes.length+' / 2\n\n'+
  'Nebenjobs in freier Fahrt mit F im passenden Fahrzeug starten.\n'+results+'\n\n'+groups,[['Stadtplan',cityMap],['Zurück',pause]])
}
function cutscene(s){
 const el=$('scene');el.hidden=!s.scene;$('hud').classList.toggle('cut',!!s.scene);
 if(!s.scene)return;
 const a=s.scene,f=X.factions[a.faction];
 el.querySelector('strong').textContent=a.title;
 el.querySelector('p').textContent=a.line;
 el.classList.toggle('lakeside',!!a.town);
 el.querySelector('small').textContent=a.town?'Altstadt  /  '+(s.tour?number(s.assets.tours.length+1)+' von 03':'Seeufer'):number(s.mission.number)+' / '+(f?f[1]+' '+f[0]:'Überfall');
 el.dataset.who=a.who||'martin';el.style.setProperty('--gang',f?f[2]:'#d3a35d')
}
$('context').onclick=contextAction;$('quitRoom').onclick=leaveRoom;
function menu(){
 if(game.s.mode==='playing'&&game.s.freePlay&&!write('.free',game.snapshot())){
   dialog('warn','Lokaler Speicher','Speichern fehlgeschlagen','Beim Verlassen gehen die letzten Änderungen verloren.',[['Weiterspielen',resume],['Ohne Speichern verlassen',()=>{game.s.mode='menu';menu()}]]);return
 }
 room=null;roomId='';$('hud').classList.remove('inside');$('quitRoom').hidden=true;
 clearInput();sound.pause();modal='';game.s.mode='menu';document.body.dataset.mode='menu';
 $('menu').inert=false;$('veil').hidden=$('hud').hidden=true;
 $('continue').hidden=!read('');put('record',read('.best')?'REKORD '+read('.best')+' CHF':'NACHTSCHICHT');
 select($('cover'));items[0].focus({preventScroll:true})
}
function events(){
 for(const e of game.drainEvents()){
   if(e.type==='freeSave'){if(!write('.free',game.snapshot()))game.msg('Speichern hier nicht möglich')}
   else if(e.type==='save'){
     if(!write('',game.checkpoint))game.msg('Speichern hier nicht möglich');
   }else sound.event(e)
 }
}
function resume(){
 clearInput();modal='';$('hud').classList.remove('ending');$('veil').hidden=true;
 $('hud').inert=false;document.body.dataset.mode='playing';$('hud').hidden=false;
 last=performance.now();bank=mapTime=0;if(!room)sound.unlock();events();$('game').focus({preventScroll:true});hud();
 if(game.s.mode!=='playing')storyDialog()
}
function start(free){
 game.start(free);game.s.weather=read('.weather')||0;resume()
}
$('new').onclick=()=>read('')?dialog('new','Neue Story','Neu anfangen?','Dein bisheriger Kontrollpunkt wird ersetzt.',[['Zurück',menu],['Von vorne',()=>start(false)]]):start(false);
$('free').onclick=()=>{
 const data=read('.free');
 if(!data){start(true);return}
 dialog('free','Freie Fahrt','Deine Stadt','Die Story bleibt separat gespeichert.',[
   ['Freie Fahrt fortsetzen',()=>{
     try{if(data.freePlay&&game.restore(data)){game.s.weather=read('.weather')??game.s.weather;resume();return}}catch{}
     dialog('load','Freie Fahrt','Laden fehlgeschlagen','Dieser Spielstand konnte nicht gelesen werden.',[['Zurück',menu],['Neu beginnen',()=>start(true)]])
   }],
   ['Neue freie Fahrt',()=>dialog('reset','Freie Fahrt','Neu anfangen?','Deine bisherige freie Fahrt wird ersetzt.',[['Zurück',menu],['Neu beginnen',()=>start(true)]])],['Hauptmenü',menu]])
};
$('continue').onclick=()=>{
 try{const data=read('');if(data&&!data.freePlay&&game.restore(data)){game.s.weather=read('.weather')??game.s.weather;resume();return}}catch{}
 dialog('load','Kontrollpunkt','Laden fehlgeschlagen','Der Spielstand ist beschädigt.',[['Zurück',menu],['Neue Story',()=>start(false)]])
};
function guide(){
 dialog('guide','Martin City  /  Steuerung','Spielanleitung',
 'WASD, Pfeiltasten oder Stick geben die Richtung vor. Shift zum Sprinten, Leertaste zum Bremsen. Auf dem Handy übernimmt ⇧ beides.\n\nE zum Einsteigen, Aussteigen und für Nebenjobs. Bewegte Autos mit E anhalten, dann erneut E drücken. Am gelben Ziel abbremsen.\n\nZu Fuss Ausrüstung aufsammeln. Tab oder 0–8 zur Auswahl, Mausrad oder ⇄ zum Wechseln. X für automatische Zielwahl oder Hupe. Mit der Maus oder durch Ziehen auf X bestimmst du die Richtung.\n\nF überquert Brücken und markierte Hindernisse, öffnet Tankstelle und Waschstrasse. F betritt ein Gebäude, öffnet im Raum das Angebot oder startet im passenden Fahrzeug einen Nebenjob. Im Raum führt E am Tresen zum Angebot und an der Tür nach draussen. M öffnet den Stadtplan, R wechselt den Sender. Die Polizei hält an und steigt aus. Erst wenn ein Polizist dich zu Fuss erreicht oder an deiner Autotür steht, beginnt die Festnahme. An der Garage repariert E deinen Wagen.',
 [['Zurück',game.s.mode==='menu'?menu:pause]])
}
$('guide').onclick=guide;
function excursions(){
 const s=game.s,done=s.assets.tours.length,t=District.tours[done],options=[];
 let note=District.tours.map((q,i)=>(i<done?'✓ ':'0'+(i+1)+'   ')+q.title+'   ·   '+q.pay+' CHF').join('\n');
 if(s.tour){
   note+='\n\n'+District.objective(s);options.push(['Ausflug beenden',()=>{District.stop(game);resume()}])
 }else if(District.locked(s))note+='\n\n'+District.locked(s);
 else if(!s.oldTown){
   note+='\n\nWähle eine Route. Am Übergang anhalten und F drücken.';
   for(const g of MC.Altstadt.gates)options.push([g.label,()=>{s.travelGoal=g.id;resume()}])
 }else if(t)options.push([t.title+' starten',()=>{District.begin(game);resume()}]);
 else note+='\n\nAlle Ausflüge geschafft. Die Fähre bringt dich zum Hafen.';
 if(s.travelGoal)options.push(['Route löschen',()=>{s.travelGoal=null;resume()}]);
 options.push(['Zurück ins Spiel',resume]);
 dialog('district','Altstadt  /  '+done+' von 3','Ausflüge',note,options)
}
function cityMap(){
 if(modal==='map'){resume();return}
 dialog('map','Martin City   /   CH','Stadtplan',game.s.oldTown?'Mint · Übergänge und Haltestellen    Gold · Route    F · Überfahrt':'Gold · Ziel   Mint · Übergänge und Service   F · Gebäude   » Sprung   + Gesundheit   V Schutz   III Vorrat\nAusrüstung · P M D S B G K E   /   Tab öffnet das Rad'+(game.s.freePlay?'\nB Feuerwehr · S Sanität · T Taxi · L Lieferwagen. Weitere Jobs an Garage, Telefon und Nudelbar.':''),[['Schliessen',resume]]);
 view.map($('plan'),game,true);if(!game.s.oldTown)X.map($('plan'),game.s)
}
function inventory(){
 if(modal==='gear'){resume();return}
 const s=game.s;
 dialog('gear','Ausrüstung   /   0–8','Auswahlrad','Tab oder Esc zum Schliessen',
   gear.map(q=>[q.name,()=>{if(game.select(q.id))resume()}]).concat([['Zurück',resume]]));
 for(const q of gear){
   const i=q.id,b=items[i],a=(i-1)*Math.PI/4;
   b.disabled=s.ammo[i]<0;
   b.title=(i?q.symbol+' · ':'')+q.name+(b.disabled?' · auf dem Stadtplan suchen':'');
   b.style.left=(50+(i?Math.sin(a)*36:0))+'%';b.style.top=(50-(i?Math.cos(a)*36:0))+'%';
   b.setAttribute('aria-label',i+' '+q.name+(i?(b.disabled?' · unentdeckt':' · '+s.ammo[i]):''));
   b.classList.toggle('equipped',i===s.selected);
   const meta=document.createElement('small');meta.textContent=i?(i+'  /  '+(b.disabled?q.symbol:s.ammo[i])):'0';
   if(i){
     const icon=document.createElement('canvas');icon.width=120;icon.height=64;
     const ctx=icon.getContext('2d'),art=MC.tokens[i];ctx.translate(60,32);ctx.scale(2,2);
     ctx.beginPath();for(const [x,y] of art.shape)ctx.lineTo(x,y);ctx.closePath();
     ctx.lineJoin='round';ctx.strokeStyle='#0e191c';ctx.lineWidth=3;ctx.stroke();
     ctx.fillStyle=art.trim;ctx.fill();ctx.clip();ctx.fillStyle='#182f3b';ctx.fillRect(-25,-3,50,4);
     ctx.fillStyle='#fff4d5';for(let j=0;j<i;j++)ctx.fillRect(-10+j*3,-2,1.5,2);
     b.prepend(icon)
   }
   b.append(meta)
 }
 items[s.selected].focus({preventScroll:true})
}
function pause(){
 const s=game.s;
 dialog('pause',s.freePlay?'Freie Fahrt':'Auftrag '+number(s.mission.number)+'  /  15','Pause',
 s.freePlay?'Nebenjobs und Erkundung verändern deinen Story-Spielstand nicht.':'Die Story speichert automatisch an Kontrollpunkten.',
 [['Weiter',resume],...(!room?[['Altstadt · '+s.assets.tours.length+' / 3',excursions]]:[]),['Stadtplan',cityMap],['Stadtführer',atlas],['Spielanleitung',guide],
 [sound.muted?'Ton einschalten':'Ton ausschalten',()=>{toggleSound();pause()}],
 ['Licht · '+weather[s.weather],()=>{s.weather=(s.weather+1)%weather.length;write('.weather',s.weather);pause()}],
 ...(s.job||s.contract?[['Nebenjob abbrechen',()=>{X.stopJob(game);resume()}]]:[]),
 ...(!s.freePlay?[['Zum Kontrollpunkt',()=>{game.restore();if(room)leaveRoom();else resume()}]]:[]),['Hauptmenü',menu]])
}
function storyDialog(){
 const s=game.s,choose=k=>()=>{game.choose(k);resume()};
 if(s.mode==='choice')dialog('choice','02  /  Nachtmarkt','Wohin mit der Kasse?',
 'Diana will direkt an den Hafen. Lara bietet dir einen Stellplatz und hat schon den nächsten Job für dich.',
 [['Lara · Garage + 800 CHF',choose('garage')],['Diana · Pier + 1350 CHF',choose('pier')]]);
 if(s.mode==='ending')dialog('ending','15  /  Pier 9','Die letzte Übergabe',
 'Vor dem Schiff sitzt Ted auf einer Kiste. Hinter ihm zählt Diana schon die Scheine.',
 [['Ted die Kasse geben',choose('ted')],['Mit Diana teilen',choose('diana')]]);
 if(s.mode==='won'){
   write('.best',Math.max(s.cash,read('.best')||0));write('',null);
   dialog('won','15  /  15    ·    Abspann',s.finish==='ted'?'Ehrliche Finder':'Letzte Fähre',
   (s.finish==='ted'?'Ted spendiert dem ganzen Revier Thunfisch. Für Martin gibt es Finderlohn und ein Jahr Gratisparkieren.':'Diana löst zwei Tickets. Ted findet am Pier nur einen Koffer voller Katzenstreu.')+
   '\n\n'+s.cash+' CHF   ·   '+s.stats.cars+' Einstiege   ·   '+Math.round(s.stats.distance/5)+' m\nMartin, Diana, Lara und Polizeichef Ted',
   [['Freie Fahrt',()=>{
       const previous=read('.free'),transfer=()=>{game.roam();resume()};
       if(!previous){transfer();return}
       dialog('transfer','Freie Fahrt','Welche Stadt?','Mit dem Story-Fuhrpark ersetzt du deinen bisherigen freien Spielstand.',[
         ['Bisherige Fahrt laden',()=>{if(previous.freePlay&&game.restore(previous))resume();else dialog('warn','Spielstand','Fehler beim Laden','Die bisherige Stadt konnte nicht geladen werden.',[['Zurück',storyDialog]])}],
         ['Durch Story ersetzen',transfer],['Zurück',storyDialog]])
     }],['Hauptmenü',menu]])
 }
 if(s.mode==='failed')$('panel').dataset.outcome=s.failure==='Festgenommen'?'custody':'hospital';
 if(s.mode==='failed')dialog('failed','Martin City  /  '+s.cash+' CHF',s.failure,
 ((s.freePlay?s:game.checkpoint).oldTown?'Rückkehr zum Marktplatz':s.failure==='Festgenommen'?'Entlassung an Teds Wache':'Behandlung im Spital')+' · '+Math.min(100,(s.freePlay?s:game.checkpoint).cash)+' CHF. Danach bleiben '+Math.max(0,(s.freePlay?s:game.checkpoint).cash-100)+' CHF.',
 [...(!s.freePlay?[['Kontrollpunkt laden',()=>{game.restore();resume()}]]:[]),
 ['Zurück in die Stadt',()=>{game.recover();resume()}],['Hauptmenü',menu]])
}
function hud(){
 if(contextHUD())return;
 const s=game.s,p=s.player,c=game.currentCar(),m=s.mission,t=game.target(),v=!c&&game.nearestCar();
 const near=id=>!s.oldTown&&distance(p,loc(id))<88;
 const side=s.freePlay&&!s.job&&!s.contract&&Object.values(jobs).find(a=>near(a[1]));
 const job=s.job&&jobs[s.job.id];
 put('chapter',s.oldTown?'Altstadt  /  '+(District.definition(s)?.title||s.assets.tours.length+' von 3'):s.freePlay?'Freie Fahrt':(number(m.number)+' / 15   '+m.title));
 const work=s.contract&&X.services[s.contract.id];
 put('objective',s.oldTown||s.travelGoal?District.objective(s):work?work.name+' · '+(work.types.includes(c?.type)?work.task[s.contract.part]:'Hol den passenden Wagen.'):job?job[0]+' · '+(t.label==='Kurier 9'?'Steig ein in den ':s.job.id==='delivery'?'Mit Kurier 9 zu ':'Zu ')+t.label:m.objective);
 put('meters',t?t.label+'  ·  '+Math.round(distance(p,t)/5)+' m':'Stadtplan  ·  M');
 put('area',s.oldTown?(p.y>890?'Seeufer':'Altstadt'):MC.district(p));put('cash',s.cash+' CHF');put('stars','★'.repeat(s.wanted)+'☆'.repeat(5-s.wanted));
 put('bars','♥ '+Math.round(s.health)+'   ◈ '+Math.round(s.armor)+(c?'   AUTO '+Math.round(c.health):''));
 put('gear',c?models[c.type].name+'  ·  '+Math.round(c.speed*.36)+' km/h':gear[s.selected].name+(s.selected?'  /  '+s.ammo[s.selected]:''));
 put('brake',c?'STOP':'⇧');put('fire',c?'Hupe':'X');put('swap',c?'FM':'⇄');
 $('radio').hidden=!c;put('radio','R  ·  '+radios[s.radio]);put('toast',s.alert?.text||'');
 put('alarm',s.pressure>0?'Festnahme  '+Math.floor(s.pressure*100/3)+' %':s.wanted&&s.searching?'Suche · '+Math.ceil(s.heat)+' s':'');
 $('news').hidden=!s.broadcast||!!s.talk||!!s.alert||!!s.pressure;
 put('news',s.broadcast?.text||'');
 $('talk').hidden=!s.talk;
 if(s.talk){
   $('talk').classList.toggle('dispatch',s.talk.who==='ted'&&s.wanted>0);
   const {who,text}=s.talk;put('speaker',who);put('speech',text);
   if($('face').dataset.who!==who){$('face').dataset.who=who;$('face').src='assets/cast/'+who+'.webp'}
 }
 let hint='';
 if(s.scene)hint='E · Überspringen';
 else if(s.serviceStop)hint=s.serviceStop.wash?'Waschstrasse läuft':'Tank wird gefüllt';
 else if(c&&near('garage')&&c.health<100)hint='E · Reparieren';
 else if(c&&!s.oldTown&&(m.phase==='episode'&&X.currentStep(s)[2]==='foot'||['case','rescue'].includes(m.phase)))hint='Bremsen + E · Aussteigen';
 else if(c&&t&&distance(p,t)<118&&c.speed>=100)hint='Abbremsen';
 else if(c&&c.speed<72)hint='E · Aussteigen';
 else if(v)hint='E · '+(v.speed>49?'Anhalten':models[v.type].name);
 else if(side)hint='E · '+side[0];
 else if(!c&&near('garage')&&s.garageSlot)hint='E · Auto holen';
 else if(!c&&m.phase==='car')hint='Zum Auto gehen · E zum Einsteigen';
 else if(!c&&['pickup','market','deliver','home','contact','train','finale'].includes(m.phase))hint='E · Wagen suchen';
 put('hint',hint);cutscene(s);
}
function command(k){
 if(k==='KeyF'){contextAction();return}
 if(room&&k==='Escape'){leaveRoom();return}
 if(room&&k!=='KeyE'&&k!=='KeyP')return;
 if(k==='KeyE')edge.interactPressed=true;
 if(k==='KeyR')edge.station=true;
 if(k==='KeyQ')edge.swap=1;
 if(k==='KeyM')cityMap();
 if(k==='Tab')inventory();
 if(k==='Escape'||k==='KeyP')pause();
 if(/^Digit[0-8]$/.test(k))game.select(+k[5]);
 if(k==='Space'&&!game.currentCar())edge.jump=true
}
$('scene').onclick=()=>{if(game.s.scene)edge.interactPressed=true};
$('pauseKey').onclick=pause;$('mapKey').onclick=$('radar').onclick=cityMap;
$('gear').onclick=inventory;$('radio').onclick=()=>command('KeyR');
addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey)return;
 const k=e.code;
 if(!modal&&game.s.mode==='failed'&&outroTime>0){e.preventDefault();outroTime=.001;return}
 if(modal||game.s.mode==='menu'){
   if(modal==='gear'&&/^Digit[0-8]$/.test(k)){e.preventDefault();if(game.select(+k[5]))resume();return}
   if(k==='Tab'){
     if(modal==='gear'){e.preventDefault();if(!e.repeat)resume()}
     else if(modal){e.preventDefault();highlight(active+(e.shiftKey?-1:1));items[active].focus()}
     return
   }
   if((k==='Enter'||k==='Space')&&!e.repeat){
     e.preventDefault();if(['sound'].includes(document.activeElement.id)||document.activeElement.tagName==='A')document.activeElement.click();else items[active]?.click()
   }else if(['KeyW','KeyS','ArrowUp','ArrowDown'].includes(k)){
     e.preventDefault();const dir=k==='ArrowUp'||k==='KeyW'?-1:1;
     do{highlight(active+dir)}while(items[active].disabled);items[active].focus()
   }else if(!e.repeat&&(k==='Escape'||modal==='map'&&k==='KeyM'||modal==='pause'&&k==='KeyP')){
     e.preventDefault();
     if(game.s.mode==='menu')menu();else if(game.s.mode==='playing')resume();else if(modal==='transfer')storyDialog()
   }
   return
 }
 e.preventDefault();keys.add(k);if(!e.repeat)command(k)
});
addEventListener('keyup',e=>keys.delete(e.code));
const live=()=>!modal&&game.s.mode==='playing';
addEventListener('blur',()=>{clearInput();if(live())pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&live())pause()});
addEventListener('resize',()=>{view.resize();if(room)MC.Rooms.draw($('game'),room,game);else if(game.s.mode!=='menu')view.draw(game,0)});
$('game').onwheel=e=>{if(live())edge.swap=Math.sign(e.deltaY)};
$('game').oncontextmenu=e=>e.preventDefault();
$('game').onpointerdown=e=>{
 if(room||!live()||e.button!==0||e.pointerType==='touch')return;
 $('game').setPointerCapture(e.pointerId);pointer=e;edge.attack=true
};
$('game').onpointermove=e=>{if(pointer?.pointerId===e.pointerId)pointer=e};
$('game').onlostpointercapture=()=>pointer=null;
for(const id of ['stick','fire','action','swap','brake']){
 const el=$(id);
 el.onpointerdown=e=>{
   e.preventDefault();el.setPointerCapture(e.pointerId);buttons[id]=e.pointerId;
   if(id==='fire'){pad.fx=e.clientX;pad.fy=e.clientY;pad.aim=null}
   if(id==='action')edge.interactPressed=true;
   if(id==='swap'){if(game.currentCar())edge.station=true;else edge.swap=1}
   if(id==='fire')edge.attack=true;
   el.onpointermove(e)
 };
 el.onpointermove=e=>{
   if(buttons[id]!==e.pointerId)return;
   if(id==='fire'){
     const x=e.clientX-pad.fx,y=e.clientY-pad.fy;
     pad.aim=Math.hypot(x,y)>11?Math.atan2(y,x):null
   }
   if(id!=='stick')return;
   const r=el.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2;
   const d=Math.max(r.width*.31,Math.hypot(x,y));
   pad.x=x/d;pad.y=y/d;el.firstElementChild.style.transform='translate('+pad.x*r.width*.3+'px,'+pad.y*r.height*.3+'px)'
 };
 el.onlostpointercapture=e=>{
   if(buttons[id]!==e.pointerId)return;delete buttons[id];
   if(id==='fire')pad.aim=null;
   if(id==='stick'){pad.x=pad.y=0;el.firstElementChild.style.transform=''}
 }
}
function update(){
 const p=game.s.player,down=(a,b)=>Number(keys.has(a)||keys.has(b));
 const aim=pointer?Math.atan2(pointer.clientY-p.y*view.zoom-view.sy,pointer.clientX-p.x*view.zoom-view.sx):pad.aim;
 const input={
   moveX:pad.x||down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),
   moveY:pad.y||down('KeyS','ArrowDown')-down('KeyW','ArrowUp'),
   sprint:down('ShiftLeft','ShiftRight')||'brake' in buttons,brake:keys.has('Space')||'brake' in buttons,
   attack:keys.has('KeyX')||!!pointer||'fire' in buttons,aim,...edge
 };edge={};
 if(room){
   MC.Rooms.move(room,MC.CONFIG.step,input);
   if(input.interactPressed){
     if(MC.Rooms.interact(room,game)){events();return}
     const near=MC.Rooms.near(room);
     if(near==='counter')roomMenu();else if(near==='exit')leaveRoom()
   }
   return
 }
 game.update(MC.CONFIG.step,input);events()
}
function frame(now){
 requestAnimationFrame(frame);
 const dt=MC.clamp((now-last)/1000,0,.12);last=now;
 if(outroTime>0&&!modal&&game.s.mode==='failed'){
   outroTime=Math.max(0,outroTime-dt);game.s.outro=1-outroTime/1.5;
   game.s.time+=dt;game.s.flash=Math.max(0,game.s.flash-dt);
   if(game.s.failure==='Im Spital')game.s.player.stumble=.7*(1-game.s.outro);
   view.draw(game,dt);
   if(!outroTime)storyDialog();
   return
 }
 if(!live())return;
 bank+=dt;
 while(bank>=MC.CONFIG.step&&live()){update();bank-=MC.CONFIG.step}
 if(modal)return;
 if(room){MC.Rooms.draw($('game'),room,game);hud();return}
 sound.tick(game);view.draw(game,dt);
 if((mapTime-=dt)<=0){view.map($('mini'),game);mapTime=.09}
 hud();
 if(game.s.mode==='failed'){
   $('hud').classList.add('ending');outroTime=1.5;put('alarm',game.s.failure+' · Tippen zum Überspringen')
 }else if(!live())storyDialog()
}
addEventListener('pointerdown',()=>{if(!modal&&outroTime>0)outroTime=.001},true);
addEventListener('pagehide',()=>{if(game.s.mode==='playing'&&game.s.freePlay)write('.free',game.snapshot())});
window.martinCity={game,view};
menu();requestAnimationFrame(frame)
})();
