(()=>{
'use strict';
const $=id=>document.getElementById(id);
const game=new MC.Game(),sound=new MC.Sound(),view=new MC.View($('game'),game.s);
const {distance,loc,models,gear,jobs}=MC;
const key='mc.harbour.v1';
function read(k){try{return JSON.parse(localStorage.getItem(key+k))}catch{return null}}
function write(k,v){try{if(v===null)localStorage.removeItem(key+k);else localStorage.setItem(key+k,JSON.stringify(v));return true}catch{return false}}
const radios=['Radio aus','Hafen FM','Nachtwelle'], weather=['Dämmerung','Regen','Tageslicht'];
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
 clearInput();modal=kind;sound.pause();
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
function menu(){
 clearInput();sound.pause();modal='';game.s.mode='menu';document.body.dataset.mode='menu';
 $('menu').inert=false;$('veil').hidden=$('hud').hidden=true;
 $('continue').hidden=!read('');put('record',read('.best')?'REKORD '+read('.best')+' CHF':'NACHTSCHICHT');
 select($('cover'));items[0].focus({preventScroll:true})
}
function events(){
 for(const e of game.drainEvents()){
   if(e.type==='save'){
     if(!write('',game.checkpoint))game.msg('Speichern hier nicht möglich');
   }else sound.event(e)
 }
}
function resume(){
 clearInput();modal='';$('veil').hidden=true;
 $('hud').inert=false;document.body.dataset.mode='playing';$('hud').hidden=false;
 last=performance.now();bank=mapTime=0;sound.unlock();events();$('game').focus({preventScroll:true});hud();
 if(game.s.mode!=='playing')storyDialog()
}
function start(free){
 game.start(free);game.s.weather=read('.weather')||0;resume()
}
$('new').onclick=()=>read('')?dialog('new','Neue Story','Neu anfangen?','Dein bisheriger Kontrollpunkt wird ersetzt.',[['Zurück',menu],['Von vorne',()=>start(false)]]):start(false);
$('free').onclick=()=>start(true);
$('continue').onclick=()=>{
 try{if(game.restore(read(''))){game.s.weather=read('.weather')??game.s.weather;resume();return}}catch{}
 dialog('load','Kontrollpunkt','Laden fehlgeschlagen','Der Spielstand ist beschädigt.',[['Zurück',menu],['Neue Story',()=>start(false)]])
};
function guide(){
 dialog('guide','Martin City  /  Steuerung','Spielanleitung',
 'WASD, Pfeiltasten oder Stick geben die Richtung vor. Shift zum Sprinten, Leertaste zum Bremsen. Auf dem Handy übernimmt ⇧ beides.\n\nE zum Einsteigen, Aussteigen und für Nebenjobs. Bewegte Autos mit E anhalten, dann erneut E drücken. Am gelben Ziel abbremsen.\n\nZu Fuss Ausrüstung aufsammeln. Tab oder 0–4 zur Auswahl, Mausrad oder ⇄ zum Wechseln. X für automatische Zielwahl oder Hupe. Mit der Maus oder durch Ziehen auf X bestimmst du die Richtung.\n\nM öffnet den Stadtplan, R wechselt den Sender. Die Polizei hält an und steigt aus. Erst wenn ein Polizist dich zu Fuss erreicht oder an deiner Autotür steht, beginnt die Festnahme. An der Garage repariert E deinen Wagen.',
 [['Zurück',game.s.mode==='menu'?menu:pause]])
}
$('guide').onclick=guide;
function cityMap(){
 if(modal==='map'){resume();return}
 dialog('map','Martin City   /   CH','Stadtplan','Gold = Ziel   ·   Blau = Polizei   ·   + Gesundheit   ·   V Schutz   ·   III Munition'+(game.s.freePlay?'\nNebenjobs bei Garage, Telefonzelle und Nudelbar.':''),[['Schliessen',resume]]);
 view.map($('plan'),game,true)
}
function inventory(){
 if(modal==='gear'){resume();return}
 const s=game.s;
 dialog('gear','Inventar  /  0–4','Ausrüstung','P · M · D · S markieren Fundorte auf der Karte.',
 gear.map(g=>[g.id+'   '+g.name+(g.id?'   /   '+(s.ammo[g.id]<0?'nicht gefunden':s.ammo[g.id]):''),()=>{
   if(s.ammo[g.id]>=0){s.selected=g.id;resume()}
 }]).concat([['Zurück',resume]]));
 items.forEach((b,i)=>{if(s.ammo[i]<0)b.disabled=true});items[s.selected].focus()
}
function pause(){
 const s=game.s;
 dialog('pause',s.freePlay?'Freie Fahrt':'Auftrag '+s.mission.number+'  /  06','Pause',
 s.freePlay?'Nebenjobs und Erkundung verändern deinen Story-Spielstand nicht.':'Die Story speichert automatisch an Kontrollpunkten.',
 [['Weiter',resume],['Stadtplan',cityMap],['Spielanleitung',guide],
 [sound.muted?'Ton einschalten':'Ton ausschalten',()=>{toggleSound();pause()}],
 ['Licht · '+weather[s.weather],()=>{s.weather=(s.weather+1)%3;write('.weather',s.weather);pause()}],
 ...(s.job?[['Nebenjob abbrechen',()=>{s.job=null;resume()}]]:[]),
 ...(!s.freePlay?[['Zum Kontrollpunkt',()=>{game.restore();resume()}]]:[]),['Hauptmenü',menu]])
}
function storyDialog(){
 const s=game.s,choose=k=>()=>{game.choose(k);resume()};
 if(s.mode==='choice')dialog('choice','02  /  Nachtmarkt','Wohin mit der Kasse?',
 'Diana will direkt an den Hafen. Lara bietet dir einen Stellplatz und hat schon den nächsten Job für dich.',
 [['Lara · Garage + 800 CHF',choose('garage')],['Diana · Pier + 1350 CHF',choose('pier')]]);
 if(s.mode==='ending')dialog('ending','06  /  Pier 9','Die letzte Übergabe',
 'Vor dem Schiff sitzt Ted auf einer Kiste. Hinter ihm zählt Diana schon die Scheine.',
 [['Ted die Kasse geben',choose('ted')],['Mit Diana teilen',choose('diana')]]);
 if(s.mode==='won'){
   write('.best',Math.max(s.cash,read('.best')||0));write('',null);
   dialog('won','06  /  06    ·    Abspann',s.finish==='ted'?'Ehrliche Finder':'Letzte Fähre',
   (s.finish==='ted'?'Ted spendiert dem ganzen Revier Thunfisch. Für Martin gibt es Finderlohn und ein Jahr Gratisparkieren.':'Diana löst zwei Tickets. Ted findet am Pier nur einen Koffer voller Katzenstreu.')+
   '\n\n'+s.cash+' CHF   ·   '+s.stats.cars+' Einstiege   ·   '+Math.round(s.stats.distance/5)+' m\nMartin, Diana, Lara und Polizeichef Ted',
   [['Freie Fahrt',()=>{game.roam();resume()}],['Hauptmenü',menu]])
 }
 if(s.mode==='failed')dialog('failed','Martin City  /  '+s.cash+' CHF',s.failure,
 'Du kannst für 100 CHF zurück in die Stadt. Dein Guthaben fällt dabei höchstens auf null.',
 [...(!s.freePlay?[['Kontrollpunkt laden',()=>{game.restore();resume()}]]:[]),
 ['Zurück in die Stadt',()=>{game.recover();resume()}],['Hauptmenü',menu]])
}
function hud(){
 const s=game.s,p=s.player,c=game.currentCar(),m=s.mission,t=game.target(),v=!c&&game.nearestCar();
 const near=id=>distance(p,loc(id))<88;
 const side=s.freePlay&&!s.job&&Object.values(jobs).find(a=>near(a[1]));
 const job=s.job&&jobs[s.job.id];
 put('chapter',s.freePlay?'Freie Fahrt':('0'+m.number+' / 06   '+m.title));
 put('objective',job?job[0]+' · '+(t.label==='Kurier 9'?'Steig ein in den ':s.job.id==='delivery'?'Mit Kurier 9 zu ':'Zu ')+t.label:m.objective);
 put('meters',t?t.label+'  ·  '+Math.round(distance(p,t)/5)+' m':'Stadtplan  ·  M');
 put('area',MC.district(p));put('cash',s.cash+' CHF');put('stars','★'.repeat(s.wanted)+'☆'.repeat(5-s.wanted));
 put('bars','♥ '+Math.round(s.health)+'   ◈ '+Math.round(s.armor)+(c?'   AUTO '+Math.round(c.health):''));
 put('gear',c?models[c.type].name+'  ·  '+Math.round(c.speed*.36)+' km/h':gear[s.selected].name+(s.selected?'  /  '+s.ammo[s.selected]:''));
 put('brake',c?'STOP':'⇧');put('fire',c?'Hupe':'X');put('swap',c?'FM':'⇄');
 $('radio').hidden=!c;put('radio','R  ·  '+radios[s.radio]);put('toast',s.alert?.text||'');
 put('alarm',s.pressure>0?'Festnahme  '+Math.floor(s.pressure*100/3)+' %':s.wanted&&s.searching?'Suche · '+Math.ceil(s.heat)+' s':'');
 $('talk').hidden=!s.talk;
 if(s.talk){
   const {who,text}=s.talk;put('speaker',who);put('speech',text);
   if($('face').dataset.who!==who){$('face').dataset.who=who;$('face').src='assets/cast/'+who+'.webp'}
 }
 let hint='';
 if(s.scene)hint='E · Überspringen';
 else if(c&&near('garage')&&c.health<100)hint='E · Reparieren';
 else if(c&&['case','rescue'].includes(m.phase))hint='Bremsen + E · Aussteigen';
 else if(c&&t&&distance(p,t)<118&&c.speed>=100)hint='Abbremsen';
 else if(c&&c.speed<72)hint='E · Aussteigen';
 else if(v)hint='E · '+(v.speed>49?'Anhalten':models[v.type].name);
 else if(side)hint='E · '+side[0];
 else if(!c&&near('garage')&&s.garageSlot)hint='E · Auto holen';
 else if(!c&&m.phase==='car')hint='Zum Auto gehen · E zum Einsteigen';
 else if(!c&&['pickup','market','deliver','home','contact','train','finale'].includes(m.phase))hint='E · Wagen suchen';
 put('hint',hint);$('scene').hidden=!s.scene;
 $('hud').classList.toggle('cut',!!s.scene);
}
function command(k){
 if(k==='KeyE')edge.interactPressed=true;
 if(k==='KeyR')edge.station=true;
 if(k==='KeyQ')edge.swap=1;
 if(k==='KeyM')cityMap();
 if(k==='Tab')inventory();
 if(k==='Escape'||k==='KeyP')pause();
 if(/^Digit[0-4]$/.test(k)&&game.s.ammo[+k[5]]>=0)game.s.selected=+k[5]
}
$('scene').onclick=()=>{if(game.s.scene)edge.interactPressed=true};
$('pauseKey').onclick=pause;$('mapKey').onclick=$('radar').onclick=cityMap;
$('gear').onclick=inventory;$('radio').onclick=()=>command('KeyR');
addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey)return;
 const k=e.code;
 if(modal||game.s.mode==='menu'){
   if(k==='Tab'){
     if(modal==='gear'){e.preventDefault();resume()}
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
     if(game.s.mode==='menu')menu();else if(game.s.mode==='playing')resume()
   }
   return
 }
 e.preventDefault();keys.add(k);if(!e.repeat)command(k)
});
addEventListener('keyup',e=>keys.delete(e.code));
const live=()=>!modal&&game.s.mode==='playing';
addEventListener('blur',()=>{clearInput();if(live())pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&live())pause()});
addEventListener('resize',()=>{view.resize();if(game.s.mode!=='menu')view.draw(game,0)});
$('game').onwheel=e=>{if(live())edge.swap=Math.sign(e.deltaY)};
$('game').oncontextmenu=e=>e.preventDefault();
$('game').onpointerdown=e=>{
 if(!live()||e.button!==0||e.pointerType==='touch')return;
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
 game.update(MC.CONFIG.step,{
   moveX:pad.x||down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),
   moveY:pad.y||down('KeyS','ArrowDown')-down('KeyW','ArrowUp'),
   sprint:down('ShiftLeft','ShiftRight')||'brake' in buttons,brake:keys.has('Space')||'brake' in buttons,
   attack:keys.has('KeyX')||!!pointer||'fire' in buttons,aim,...edge
 });edge={};events()
}
function frame(now){
 requestAnimationFrame(frame);
 const dt=MC.clamp((now-last)/1000,0,.12);last=now;
 if(!live())return;
 bank+=dt;
 while(bank>=MC.CONFIG.step&&live()){update();bank-=MC.CONFIG.step}
 sound.tick(game);view.draw(game,dt);
 if((mapTime-=dt)<=0){view.map($('mini'),game);mapTime=.09}
 hud();if(!live())storyDialog()
}
window.martinCity={game,view};
menu();requestAnimationFrame(frame)
})();
