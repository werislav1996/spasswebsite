(()=>{
'use strict';
const $=id=>document.getElementById(id);
const game=new MC.Game(),sound=new MC.Sound(),view=new MC.View($('game'),game.s);
const {distance,loc,models,gear,jobs,District,Streets}=MC;
const key='mc.harbour.v1';
function read(k){try{return JSON.parse(localStorage.getItem(key+k))}catch{return k===''||k==='.free'?{corrupt:true}:null}}
// Keep the exact pre-migration slot once per mode and migration.
function write(k,v){
 try{
   const slot=key+k;
   if(v===null){localStorage.removeItem(slot);return true}
   if((k===''||k==='.free')&&v.kitVersion===44){
     const original=localStorage.getItem(slot);
     if(original&&v.assets?.career&&!original.includes('"career":')&&localStorage.getItem(slot+'.beforeCity20')===null)
       localStorage.setItem(slot+'.beforeCity20',original);
     const backup=slot+'.before44';
     if(localStorage.getItem(backup)===null){
       const old=localStorage.getItem(slot);
       if(old&&!old.includes('"kitVersion":44'))localStorage.setItem(backup,old)
     }
   }
   localStorage.setItem(slot,JSON.stringify(v));return true
 }catch{return false}
}
const prefs=MC.Kit.prefs;
// Nur die Darstellung speichern. Ein Profilwechsel berührt weder Mission noch Ausrüstung.
prefs.ultra=false;
prefs.manualParticles=prefs.particles;
for(const [name,val] of Object.entries(read('.presentation')||{})){
 if(Object.hasOwn(prefs,name)&&typeof prefs[name]===typeof val&&
   (typeof val==='boolean'||Number.isFinite(val)&&val>=0&&val<=({volume:1,map:3,particles:2,manualParticles:2})[name]))prefs[name]=val
}
if(prefs.particles!==2)prefs.ultra=false;
const radios=MC.Voices.stations, weather=['Tageslauf','Regen','Tag','Nebel','Gewitter','Nacht','Winter'];
const keys=new Set(),pad={x:0,y:0,aim:null},buttons={};
let mouse=null,modal='',edge={},pointer=null,last=0,bank=0,mapTime=0,active=0,items=[];
const touch=()=>document.body.classList.add('touch');
if(matchMedia('(pointer: coarse)').matches)touch();
addEventListener('pointerdown',e=>{$('loading').hidden=true;if(e.pointerType==='touch')touch()},{capture:true});
function clearInput(){
 for(const [id,p] of Object.entries(buttons))if($(id).hasPointerCapture(p))$(id).releasePointerCapture(p);
 if(pointer&&$('game').hasPointerCapture(pointer.pointerId))$('game').releasePointerCapture(pointer.pointerId);
 keys.clear();edge={};pointer=mouse=null;pad.aim=null;pad.x=pad.y=0;
 for(const id in buttons)delete buttons[id];$('stick').firstElementChild.style.transform='';
}
function put(id,text){const el=$(id);if(el.textContent!==text)el.textContent=text}
function toggleSound(){
 sound.mute(!sound.muted);write('.mute',sound.muted);put('sound',sound.muted?'Ton aus':'Ton an')
}
sound.mute(!!read('.mute'));put('sound',sound.muted?'Ton aus':'Ton an');
$('sound').onclick=toggleSound;
function highlight(i){
 if(!items.length){active=0;return}
 active=(i+items.length)%items.length;
 items.forEach((el,n)=>el.classList.toggle('active',n===active))
}
function select(root){
 items=[...root.querySelectorAll('button')].filter(b=>!b.hidden);
 items.forEach((b,i)=>{b.onpointerenter=()=>{if(!b.disabled)highlight(i)};b.onfocus=()=>highlight(i)});
 highlight(0)
}
function dialog(kind,tag,title,desc,choices){
 clearInput();$('loading').hidden=true;modal=kind;sound.pause();$('panel').dataset.dialog=kind;
 $('menu').inert=true;$('hud').inert=true;$('veil').hidden=false;$('plan').hidden=kind!=='map';$('panel').classList.toggle('wide',kind==='map');
 put('title',title);put('tag',tag);put('bodyText',desc);
 if(kind==='guide'||kind==='won'||kind==='credits'){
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
const X=MC.Extra,N=MC.Night;
const roomLabels={...Object.fromEntries(Object.entries(MC.Rooms.rooms).map(([id,r])=>[id,r.desk])),market:'Burgerküche',noodle:'Speisekarte',shop:'Kleider',garage:'Werkstatt',loft:'Wohnung',club:'Club'};
const number=n=>String(n).padStart(2,'0');
const roomsByID=Object.fromEntries(MC.Region.places.map(p=>[p.id,p]));
for(const p of MC.Region.places)roomLabels[p.id]=p.desk;
function leaveRoom(){
 if(roomId==='tedRoom'){enterRoom('villa');if(modal)resume();return}
 room=null;roomId='';clearInput();$('hud').classList.remove('inside');$('quitRoom').hidden=true;
 if(modal)resume();else{sound.unlock();hud()}
}
function enterRoom(id){
 if(!MC.Life.open(game.s,id)){game.msg('Geschlossen · '+MC.Life.hours[id].join('–')+' Uhr');return}
 game.s.pose=null;game.s.spin=0;game.s.kick=0;roomId=id;room=MC.Rooms.enter(id,game);clearInput();sound.pause();
 $('hud').classList.add('inside');$('quitRoom').hidden=false;hud()
}
function roomMenu(note=''){
 const place=roomsByID[roomId],host=MC.Rooms.hosts[roomId]?.join(' · ')||'';
 if(place){
   const times=['Letzte Talfahrt 21:00','Nächster Shuttle in '+(15-Math.floor(MC.Transit.clock(game.s)%15))+' Min.','Frische Ernte ab 06:00','Vorsicht am Bahnübergang','Schiff alle 30 Minuten'];
   const i=MC.Region.places.indexOf(place);
   const opts=[['Hier speichern',()=>{game.save();game.msg('Gespeichert');resume()}]];
   if(MC.Work.ready(game.s))opts.push(['Auftrag vor Ort',()=>{leaveRoom();MC.Work.start(game,[5,4,3,0,2][i])}]);
   dialog('store',place.label+' / '+MC.Transit.time(game.s),place.name,host+'\n'+times[i],[...opts,['Zurück',resume]]);return
 }
 const s=game.s,venue=roomId==='tedRoom'?'villa':roomId,property=MC.Career.at(venue),offers=X.stock(game,venue),choices=[];
 if(roomId==='tedRoom')offers.splice(0,offers.length,...offers.filter(o=>o.label.startsWith('Ted')));
 const current=roomId==='garage'&&X.carAt(game);
 const own=property&&s.assets.homes.includes(property.id);
 const intro=current?models[current.type].name+' · Zustand '+Math.round(current.health)+' %':
   roomId==='market'?(s.assets.homes.includes('burger')?'Am Tresen kannst du den Gewinn abholen.':'Mit eigener Filiale bringen Burgeraufträge 150 CHF extra.') :
   roomId==='noodle'?'Suppe für den Kreislauf. Tee gegen fliegende Aussenspiegel.':
   roomId==='garage'?'Parkiere deinen Wagen vor der Garage für Lackierung und Sportpaket.':
   own&&roomId==='club'?'Dein Clubanteil gibt dir einen Bonus bei jeder Taxifahrt.':
   own&&roomId==='loft'?'Deine Wohnung mit Speicherpunkt und Garagenzugang.':'';
 for(const offer of offers){
   choices.push([offer.label+'  ·  '+(offer.cost?offer.cost+' CHF':offer.label.includes('+')?'Gutschrift':'Gratis'),()=>{
     const left=s.cash-offer.cost;
     dialog('confirm',MC.Rooms.rooms[roomId].name,offer.label,
       offer.label.includes('+')&&!offer.cost?'Gutschrift auf dein Konto bestätigen?':left<0?'Dir fehlen '+(-left)+' CHF.':s.cash+' CHF  −  '+offer.cost+' CHF  =  '+left+' CHF',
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
 if(current&&s.assets.cars.includes(current.id))choices.push(['Kennzeichen ändern · 90 CHF',()=>plateDialog(current)]);
 if(roomId==='villa'&&own)choices.unshift(['Teds Zimmer betreten',()=>{enterRoom('tedRoom');resume()}]);
 if(property&&roomId!=='tedRoom'&&MC.Calls.available(s)&&s.assets.homes.includes(property.id)){
   choices.push(['Betriebsaufträge',()=>directory(property.name,property.jobs,roomMenu)])
 }
 const team=MC.Life.crews.find(t=>t.hq===roomId);
 if(team)choices.unshift([team.contact+' · Kontakt',()=>contact(team,roomMenu)]);
 if(roomId==='loft'&&own)choices.push(['Zu Laras Garage',()=>{
   if(game.s.call||game.s.night.active||game.s.wanted||game.s.passenger||game.s.bag){roomMenu('Erst den laufenden Auftrag oder die Fahndung abschliessen.');return}
   Object.assign(game.s.player,{x:1990,y:1285});Object.assign(game.s.camera,{x:1990,y:1285});roomId='garage';room=MC.Rooms.enter(roomId,game);resume()
 }]);
 if(roomId==='noodle'&&MC.Work.ready(s))choices.push(['Heisse Lieferung starten',()=>{game.visit();leaveRoom()}]);
 if(roomId==='garage'&&!s.call&&!s.night.active&&s.freePlay&&!s.work&&!s.outing&&!s.job&&!s.contract&&!game.currentCar())choices.push(['Kurierdienst starten',()=>{
   s.job={id:'delivery',dest:'dock'};leaveRoom()
 }]);
 choices.push(['Im Raum bleiben',resume],[roomId==='tedRoom'?'Zum Salon':'Nach draussen',leaveRoom]);
 dialog('store',MC.Rooms.rooms[roomId].name+'  /  '+s.cash+' CHF',roomLabels[roomId],[note,host,intro,property&&roomId!=='tedRoom'?MC.Career.detail(s,property):'',roomId==='loft'||roomId==='tedRoom'?'Mahlzeiten '+s.assets.career.fed+' · alle 120 s · jede dritte bringt 180 CHF':''].filter(Boolean).join('\n'),choices)
}
function contextAction(){
 if(!live()||game.s.scene||game.s.vault||game.s.serviceStop)return;
 if(room){
   if(MC.Rooms.interact(room,game)){events();return}
   if(MC.Rooms.near(room)==='exit')leaveRoom();else roomMenu();
   return
 }
 const s=game.s;
 if(s.boat){edge.interactPressed=true;return}
 if(MC.Outings.dock(game)){MC.Outings.launch(game);events();return}
 if(MC.Campaign.label(game)){
   if(s.episode.index===3){
     const choose=key=>()=>{MC.Campaign.act(game,key);resume()};
     dialog('invoice','Zwei Rechnungen','Wer bekommt den Beleg?','Eine Zusage gilt für die nächsten Aufträge.',[
       [MC.Campaign.invoice[0],choose('lara')],[MC.Campaign.invoice[1],choose('diana')],['Zurück',resume]])
   }else if(s.episode.index===4){
     const choose=key=>()=>{MC.Campaign.act(game,key);events();resume()};
     dialog('connection','Die verlorene Schicht','Fähre verpasst','An Bord bleiben '+MC.Campaign.passengers(s.episode).join(', ')+'. Beim Neustart wartet die ganze Schicht wieder am Depot.',[
       ['Nachtbus nehmen · 700 CHF',choose('bus')],['Ab Depot neu starten · Fähre 1050 CHF',choose('retry')],['Zurück',resume]])
   }else{MC.Campaign.act(game);events()}
   return
 }
 if(MC.Calls.act(game)){events();return}
 if(s.call){
   if(X.roomAt(game)==='garage')enterRoom('garage');else game.msg(MC.Calls.task(game));
   return
 }
 if(eligibleKeys()&&N.label(game)){
   dialog('phone','Nachtmarkt','Am Apparat','Diana hat zwei Aufträge für dich.',[
     [N.label(game),()=>{N.act(game);resume()}],['Schlüssel suchen',()=>{game.visit();resume()}],['Zurück',resume]]);return
 }
 if(eligibleKeys()){game.visit();return}
 if(N.label(game)){
   const door=!s.night.active&&X.roomAt(game);
   if(door&&MC.Life.open(s,door)){
     dialog('night','Martin City',X.rooms[door],'Hier wartet auch ein Anruf aus der Nachtschicht.',[
       [N.label(game),()=>{N.act(game);resume()}],['Gebäude betreten',()=>{resume();enterRoom(door)}],['Zurück',resume]]);
     return
   }
   const select=key=>()=>{if(!N.choose(game,key))game.msg('Stellplatz belegt · kurz warten');resume()};
   const phase=s.night.active?.phase;
   if(phase==='role')dialog('night','Diana  /  Testpressung','Alle hören mit','Eine Fahrt zum Messepark. Wer zieht den Beschatter auf sich?',[
     ['Clubwagen · ablenken',select('decoy')],['Eigener Wagen · Platte mitnehmen',select('record')],['Zurück',resume]]);
   else if(phase==='choice')dialog('night','Sendeschluss  /  Letzte Fahrt','Wer geht auf Sendung?','Die gewählte Crew hilft dir auch nach der Übertragung.',[
     ['⚙ Rostwerk · Relais und tägliche Reparatur',select(2)],['≋ Kai · Rampen und Transporter am Pier',select(1)],
     ['◆ Füchse · Kurier, Funk und Hofzufahrt',select(0)],['Zurück',resume]]);
   else{N.act(game);events()}
   return
 }
 if(MC.Encounters.act(game))return;
 if(District.gate(s)){District.cross(game);events();return}
 if(District.label(s)){excursions();return}
 if(Streets.obstacle(s)){Streets.jump(game);return}
 if(Streets.station(game)){
   const q=Streets.station(game);
   dialog('stop','Martin City  /  '+s.cash+' CHF',q.label,q===Streets.stops[0]?'Entfernt Schmutz. Schäden repariert Lara.':'Drei Minuten mehr Antritt. Du kannst jederzeit ohne Tankstopp weiterfahren.',
   [[q.cost+' CHF bezahlen',()=>{Streets.service(game,d=>write(d.freePlay?'.free':'',d));resume()}],['Weiterfahren',resume]]);return
 }
 const id=MC.Region.room(game)?.id||X.roomAt(game);
 if(id){enterRoom(id);return}
 if(!s.night.active&&!s.outing&&X.takeJob(game))return;
 if(game.s.freePlay&&(game.s.job||game.s.contract))pause()
}
function eligibleKeys(){
 const s=game.s;
 return !s.player.inCar&&MC.Work.ready(s)&&distance(s.player,loc('phone'))<88
}
function contextHUD(){
 const s=game.s,id=roomId||MC.Region.room(game)?.id||X.roomAt(game),job=s.outing?null:X.service(game);
 const label=room?MC.Rooms.action(room)||(MC.Rooms.near(room)==='exit'?'Ausgang':roomLabels[roomId]):
   (s.boat?'Anlegen':MC.Outings.dock(game)?'Boot fahren':'')||MC.Campaign.label(game)||MC.Calls.label(game)||(s.call?(id==='garage'?X.rooms.garage:''):eligibleKeys()?'Telefon · Aufträge':N.label(game)||MC.Encounters.label(game)||District.label(s)||Streets.label(game)||(id?(!MC.Life.open(s,id)?'Zu · '+MC.Life.hours[id].join('–')+' Uhr':roomsByID[id]?.name||X.rooms[id]):job?X.services[job].name:''));
 $('context').hidden=!label||!!s.scene||!!s.vault||!!s.serviceStop;
 put('context','F · '+label);
 if(room){
   const near=MC.Rooms.near(room);
   put('hint',near||MC.Rooms.action(room)?'E · Ausgang':'F · Angebot   /   E · Ausgang');
   put('chapter','Martin City  /  '+s.cash+' CHF');put('objective',roomsByID[roomId]?.name||MC.Rooms.rooms[roomId].name);put('meters','');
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
  'Eigene Wagen '+new Set([...a.cars,s.garageSlot?.id].filter(Boolean)).size+'   ·   Immobilien '+a.homes.length+' / 9\n\n'+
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
 $('continue').hidden=!read('')&&!read('.free');put('record',read('.best')?'REKORD '+read('.best')+' CHF':'NACHTSCHICHT');
 select($('cover'));items[0].focus({preventScroll:true})
}
function events(quiet=false){
 for(const e of game.drainEvents()){
   if(e.type==='freeSave'){if(!write('.free',game.snapshot()))game.msg('Speichern hier nicht möglich')}
   else if(e.type==='save'){
     if(!write('',game.checkpoint))game.msg('Speichern hier nicht möglich');
   }else if(!quiet){
     if(e.type==='ring'){
       const phone=$('phoneKey');phone.classList.remove('ring');void phone.offsetWidth;phone.classList.add('ring')
     }
     sound.event(e)
   }
 }
}
function resume(){
 wheel=null;clearInput();modal='';$('hud').classList.remove('ending');$('veil').hidden=true;
 $('hud').inert=false;document.body.dataset.mode='playing';$('hud').hidden=false;
 last=performance.now();bank=mapTime=0;if(!room)sound.unlock();events();$('game').focus({preventScroll:true});hud();
 if(game.s.mode!=='playing')storyDialog()
}
function loadArt(){
 const el=$('loading');el.hidden=false;
 put('loadText',game.s.freePlay?'Freie Fahrt':game.s.mission.title);
 el.classList.toggle('harbour',!!game.s.freePlay);
 // Never block controls or advance a mission while waiting for an image.
 clearTimeout(loadArt.timer);loadArt.timer=setTimeout(()=>{el.hidden=true},860)
}
function start(free){
 game.start(free);game.s.weather=read('.weather')||0;resume();loadArt()
}
$('new').onclick=()=>read('')?dialog('new','Neue Story','Neu anfangen?','Dein bisheriger Kontrollpunkt wird ersetzt.',[['Zurück',menu],['Von vorne',()=>start(false)]]):start(false);
$('free').onclick=()=>{
 const data=read('.free');
 if(!data){start(true);return}
 dialog('free','Freie Fahrt','Deine Stadt','Die Story bleibt separat gespeichert.',[
   ['Freie Fahrt fortsetzen',()=>{
     try{if(data.freePlay&&game.restore(data)){game.s.weather=read('.weather')??game.s.weather;resume();loadArt();return}}catch{}
     dialog('load','Freie Fahrt','Laden fehlgeschlagen','Dieser Spielstand konnte nicht gelesen werden.',[['Zurück',menu],['Neu beginnen',()=>start(true)]])
   }],
   ['Neue freie Fahrt',()=>dialog('reset','Freie Fahrt','Neu anfangen?','Deine bisherige freie Fahrt wird ersetzt.',[['Zurück',menu],['Neu beginnen',()=>start(true)]])],['Hauptmenü',menu]])
};
$('continue').onclick=()=>{
 try{const data=read('')||read('.free');if(data&&game.restore(data)){game.s.weather=read('.weather')??game.s.weather;resume();loadArt();return}}catch{}
 dialog('load','Kontrollpunkt','Laden fehlgeschlagen','Der Spielstand ist beschädigt.',[['Zurück',menu],['Neue Story',()=>start(false)]])
};
function guide(){
 dialog('guide','Martin City  /  Steuerung','Spielanleitung',
 'T öffnet 30 Aufträge, Kontakte und Karriere. Im Stadtplan findest du Gebäude und Öffnungszeiten. Mit F am Tresen kaufen, ausbauen oder Gewinn abholen. Ted besucht zu Fuss Markt, Pier und Pfotenbund. In den Lofts kannst du ihn füttern.\n\nWASD, Pfeiltasten oder Stick geben die Richtung vor. Shift zum Sprinten, Leertaste zum Bremsen. Auf dem Handy übernimmt ⇧ beides.\n\nE steigt ein und aus. Laras roter GT am Start ist geliehen. F führt die angezeigte Aktion aus. T oder ☎ öffnet die Aufträge. Bewegte Autos mit E anhalten, dann erneut E drücken. Am gelben Ziel abbremsen.\n\nZu Fuss Ausrüstung aufsammeln. Tab oder die Ausrüstungsanzeige öffnet das Rad. 1–8 wählt eine Gruppe, wiederholtes Drücken wechselt das Modell. 0 legt alles ab. Im Rad mit den Pfeilen blättern, mit F einen Favoriten merken, mit Enter bestätigen oder mit Escape abbrechen. Auf Touch tippen oder über das Rad ziehen. Q, Mausrad und ⇄ schalten verfügbare Modelle durch. In der freien Fahrt setzt „Fund markieren“ eine Route zu regulären Funden. Für Geheimfunde gibt es Hinweise. Im Stadtplan wechselt „Funde“ den Filter. $ ist Geld, + ist Hilfe, V ist Schutz und III ist Vorrat. Kisten mit Kürzeln bevorzugen ihre Gruppe. Unter „Bild & Effekte“ lassen sich Zeitlupe, Untertitel, Kamera, Licht, Partikel und Ton einstellen. Im Auto funktionieren Pistolen und MP. Maus zielt, linke Taste feuert. X oder kurzes Tippen auf X nutzt Zielhilfe. Auf X ziehen und halten zum Zielen und Feuern. Zum Bremsen den linken Stick in die Mitte ziehen. H hupt, bei freien Händen auch X.\n\nNachtschicht starten. In der freien Fahrt mit M «Falsche Frequenz» markieren. An der Telefonzelle mit F abnehmen. Wenn du eine Pistole brauchst, nochmals F drücken. Am Bahnhof verrät das flackernde Rücklicht den richtigen Lieferwagen.\n\nF überquert Brücken und markierte Hindernisse, öffnet Tankstelle und Waschstrasse. F betritt ein Gebäude, öffnet im Raum das Angebot oder startet im passenden Fahrzeug einen Nebenjob. Im Raum nutzt F den Tresen oder Gegenstände. E führt nach draussen. M öffnet den Stadtplan, R wechselt den Sender. In der freien Fahrt findest du im Stadtplan sechs Umlandaufträge, sieben Fahrzeugdienste und vier Stadttouren. Unter „Tageszeit & Ereignisse“ stellst du die Uhr. „Ziel wählen“ führt zur Rundfahrt oder direkt zu einem der fünf neuen Eingänge. Tippe direkt auf die Karte für eine eigene Route. Die Polizei hält an und steigt aus. Erst wenn ein Polizist dich zu Fuss erreicht oder an deiner Autotür steht, beginnt die Festnahme. Der gestrichelte Kreis zeigt den letzten gemeldeten Ort. Bei Sichtverlust läuft die Suchzeit für alle Sterne zusammen. Ein unbeobachteter Fahrzeugwechsel oder eine Unterführung hilft. Bei Lara öffnet F die Werkstatt. Eine neue Farbe verkürzt eine laufende Suche. P im Westturm und die Hinterhöfe bieten Deckung.',
 [['Zurück',game.s.mode==='menu'?menu:pause]])
}
$('guide').onclick=guide;
function overview(stats,slot=''){
 const inMenu=game.s.mode==='menu';
 const data=inMenu?(read(slot)||(!slot&&read('.finished'))):game.s;
 const s=data?.stats&&data?.assets&&Array.isArray(data.completed)?data:null,a=s?.assets||{},life=a.cityLife;
 const rows=[],close=inMenu?menu:pause;
 if(inMenu)rows.push([slot?'Story anzeigen':'Freie Fahrt anzeigen',()=>overview(stats,slot?'':'.free')]);
 if(!inMenu&&MC.Calls.available(game.s))rows.push(['Auftrag anrufen',calls]);
 rows.push(['Zurück',close]);
 const chapterTitles=[...MC.titles.slice(0,5),...X.episodes.map(ep=>ep[0]),MC.titles[5]];
 const tick=done=>done?'✓  ':'·  ';
 const jobs=MC.Calls.jobs.map(j=>tick(life?.runs[j.id])+j.title+(a.best?.['call'+j.id]?'   '+a.best['call'+j.id]+' s':'')).join('\n');
 const story=chapterTitles.map((title,i)=>tick(s?.completed.includes(i+1))+number(i+1)+'   '+title).join('\n');
 const shifts=N.names.map((title,i)=>tick(s?.night?.done?.includes(N.ids[i]))+title).join('\n');
 const rep=MC.Life.groups.map((name,i)=>name+'   '+(life?.rep[i]||0)).join('\n');
 const details=(s?.cash||0)+' CHF   ·   '+Math.round((s?.stats.distance||0)/5)+' m\n'+
  (s?.stats.cars||0)+' Einstiege   ·   '+(s?.stats.jobs||0)+' Nebenjobs\n'+
  (a.cars?.length||0)+' eigene Wagen   ·   '+(a.homes?.length||0)+' Immobilien\n'+
  (a.secrets?.length||0)+'/8 Goldpfoten   ·   '+(a.jumps?.length||0)+'/4 Sprünge   ·   '+(a.best?.jump||0)+' m\n\nVERTRAUEN\n'+rep+'\n\nBESTZEITEN\n'+jobs;
 dialog(stats?'stats':'missions',(inMenu?slot:game.s.freePlay)?'Freie Fahrt':'Story  /  '+(s?.completed.length||0)+' von 15',stats?'Statistiken':'Missionen',
   stats?((s?MC.Career.progress({...s,freePlay:inMenu?!!slot:s.freePlay}).percent:0)+' % Stadtfortschritt\n'+details):story+'\n\nNACHTSCHICHT\n'+shifts+'\n\nTELEFONAUFTRÄGE\n'+jobs,rows)
}
function plateDialog(v){
 const apply=()=>{
   const offer=MC.Career.plate(game,v,input.value);
   const error=X.transaction(game,offer,d=>write(d.freePlay?'.free':'',d));
   if(error){notice.textContent=error;input.focus();return}
   roomMenu(offer.label+' · gespeichert')
 };
 dialog('plate','Laras Garage  /  '+models[v.type].name,'Nummernschild','2–8 Zeichen · A–Z, 0–9 und Bindestrich',[
   ['Für 90 CHF prägen',apply],['Zurück',()=>roomMenu()]]);
 const input=document.createElement('input'),notice=document.createElement('div');
 input.id='plate';input.maxLength=8;input.autocomplete='off';input.placeholder=v.plate||'MC-09';input.setAttribute('aria-label','Wunschkennzeichen');
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();apply()}else if(e.key==='Escape')roomMenu();e.stopPropagation()};
 $('bodyText').append(input,notice);input.focus()
}
function mark(point){
 game.s.pin={...point,city:true};resume()
}
function canMark(){
 const s=game.s;return !room&&!s.street?.end&&(MC.Work.ready(s)||MC.Calls.available(s))&&!s.boat&&!s.night.active
}
function offer(j,back){
 const s=game.s,C=MC.Calls,team=MC.Life.crews[j.group],best=s.assets.best['call'+j.id];
 dialog('offer',team.contact+'  /  '+(j.pay+C.bonus(s,j))+' CHF',j.title,j.line+
   '\n\n'+MC.Life.groups[j.group]+' · Ruf '+s.assets.cityLife.rep[j.group]+(best?' · Bestzeit '+best+' s':'')+
   (j.steps?'\n'+j.steps.length+' Etappen · '+j.steps[0].action:''),
   [['Annehmen',()=>{
     if(!C.start(game,j.id)){if(room)roomMenu(game.s.alert?.text);else resume();return}
     if(room){roomId='';leaveRoom()}else resume()
   }],['Zurück',back]])
}
function directory(title,ids,back){
 const s=game.s,C=MC.Calls,a=s.assets.cityLife;
 const rows=ids.map(i=>[(a.runs[i]?'✓ ':'')+C.jobs[i].title,()=>offer(C.jobs[i],()=>directory(title,ids,back))]);
 dialog('phone','Auftragsbuch  /  '+ids.filter(i=>a.runs[i]).length+' von '+ids.length,title,
   'Passende Betriebsaufträge erhöhen den Umsatz deiner Betriebe um je 22 CHF, bis zu sechsmal.',
   [...rows,['Zurück',()=>back()]])
}
function contact(team,back){
 const s=game.s,id=team.id,rep=s.assets.cityLife.rep[id],home=MC.loc(team.hq);
 const list=MC.Calls.jobs.filter(j=>j.group===id).map(j=>j.id);
 const rows=[];
 if(MC.Calls.available(s))rows.push(['Aufträge ansehen',()=>directory(team.contact,list,()=>contact(team,back))]);
 if(canMark())rows.push(['Hauptquartier markieren',()=>mark(home)]);
 rows.push(['Zurück',()=>back()]);
 dialog('contact',MC.Life.groups[id]+'  /  '+team.area,team.contact,'«'+MC.Life.reaction(s,id)+'»\n\n'+
   'HQ · '+X.rooms[team.hq]+'\nRivale · '+MC.Life.groups[team.rival]+'\n'+
   (rep>=3?'Freigeschaltet':'Ab Ruf 3')+' · '+team.perk+'\nRuf '+rep+' · '+list.filter(i=>s.assets.cityLife.runs[i]).length+'/'+list.length+' erledigt',rows);
 const face=document.createElement('span'),who=[null,'diana','lara','ted'][id];
 face.className='contactFace';face.style.setProperty('--crew',team.color);
 if(who){
   const img=document.createElement('img');img.src='assets/cast/'+who+'.webp';img.alt='';face.append(img)
 }else face.textContent=team.mark;
 $('bodyText').prepend(face);
 const bar=document.createElement('div');bar.className='reputation';bar.style.setProperty('--crew',team.color);
 for(let n=-5;n<20;n++){const pip=document.createElement('i');if(n<rep&&n>=0||n>=rep&&n<0)pip.className=n<0?'loss':'gain';bar.append(pip)}
 $('bodyText').append(bar)
}
function contacts(){
 const s=game.s;
 dialog('book','Telefonbuch  /  Ruf −5 bis 20','Kontakte & Ruf','Bei Ruf 3 wird der Vorteil aktiv. Rivalen reagieren auf deinen Erfolg. Die Story bleibt offen.',
   [...MC.Life.crews.map(t=>[t.mark+'   '+MC.Life.groups[t.id]+'   /   '+s.assets.cityLife.rep[t.id],()=>contact(t,contacts)]),['Zurück',career]]);
 MC.Life.crews.forEach((t,i)=>items[i].style.borderLeft='6px solid '+t.color)
}
function estates(){
 const s=game.s,k=s.assets.career;
 const rows=MC.Career.properties.map(p=>{
   const b=MC.Career.account(s,p);
   return [p.name+'   /   '+(b?'Stufe '+b.level+' · '+b.balance:p.price)+' CHF',()=>{
     const opts=[];
     if(canMark())opts.push(['Eingang markieren',()=>mark(loc(p.room))]);
     if(b&&MC.Calls.available(s))opts.push(['Betriebsaufträge',()=>directory(p.name,p.jobs,estates)]);
     const cost=MC.Life.hours[p.room];
     dialog('book',X.rooms[p.room]+' / '+(cost&&!b?cost.join('–')+' Uhr':'24 h'),p.name,MC.Career.detail(s,p)+
       '\n\nKauf, Ausbau und Auszahlung am Tresen. Bis zu sechs Raten pro Abrechnung.'+
       (p.id==='garage'?' Die Verwaltung befindet sich an der Börse.':''),
       [...opts,['Zurück',estates]])
   }]
 });
 const totals=MC.Career.properties.map(p=>MC.Career.account(s,p)).filter(Boolean);
 const sum=name=>totals.reduce((n,b)=>n+b[name],0);
 dialog('book',Object.keys(k.books).length+' / 9 im Besitz','Immobilien',
   'Umsatz '+sum('gross')+' − Kosten '+sum('cost')+' = '+(sum('paid')+sum('balance'))+' CHF\nAbholbereit '+sum('balance')+' CHF · bezogen '+sum('paid')+' CHF',[...rows,['Zurück',career]])
}
function fleet(){
 const s=game.s,rows=[];
 for(const id of new Set([...s.assets.cars,s.garageSlot?.id].filter(Boolean))){
   const c=s.cars.find(v=>v.id===id);if(!c)continue;
   rows.push([models[c.type].name+' · '+(c.plate||id)+' · '+Math.round(c.health)+' %',()=>{
     dialog('book',c.plate||id,models[c.type].name,(c.tuned?'Sportpaket':'Serie')+' · '+(c.town?'Altstadt':'Martin City')+' · Zustand '+Math.round(c.health)+' %',
       [...(canMark()&&c.active?[['Wagen markieren',()=>mark({x:c.x,y:c.y,label:models[c.type].name})]]:[]),['Zurück',fleet]])
   }])
 }
 if(canMark())rows.push(['Laras Garage markieren',()=>mark(loc('garage'))]);
 dialog('book','Fuhrpark  /  '+s.assets.cars.length+' eigene Wagen','Garage','Bei Lara kannst du kaufen, verkaufen, abholen und tunen. Für ein eigenes Kennzeichen den übernommenen Wagen vorfahren.',[...rows,['Zurück',career]])
}
function career(){
 const s=game.s,k=s.assets.career,p=MC.Career.progress(s),n=s.assets.homes.length;
 dialog('book',MC.Transit.days[MC.Transit.weekday(s)]+'  /  '+MC.Transit.time(s)+'  /  '+p.percent+' %',
   n===9?'Wirtschaftsmagnat':n>=4?'Unternehmer':n?'Hausbesitzer':'Feierabend gesucht',
   s.cash+' CHF · '+n+'/9 Immobilien · '+k.maxSpeed+' km/h Spitze\n'+k.collisions+' Unfälle · '+k.escapes+' Fahndungen entkommen · '+k.rescues+' Hilfeleistungen\n'+k.helped.length+' / '+MC.Encounters.sites.filter(q=>q.kind).length+' verschiedene Strassenhilfen',
   [['Immobilien & Bilanz',estates],['Garage & Kennzeichen',fleet],['Kontakte & Gruppenruf',contacts],
    ['Herausforderungen · '+p.percent+' %',()=>{
      dialog('stats',p.done+' / '+p.total+'  ·  '+(s.freePlay?'Freie Fahrt':'Story'),'Stadtfortschritt',
       p.rows.map(([label,n,max])=>(n>=max?'✓ ':'· ')+label+'   '+n+' / '+max).join('\n')+
       '\n\nTed besucht Markt, Pier und Pfotenbund zu Fuss. Den Bootsslalom findest du in Seedorf.',[
         ...(canMark()&&s.freePlay?[['Bootssteg markieren',()=>mark(loc('marina'))]]:[]),['Zurück',career]])
    }],['Zurück',pause]])
}
function calls(){
 const s=game.s,C=MC.Calls,a=s.assets.cityLife;
 if(room||s.scene||s.mode!=='playing')return;
 if(s.call){
   const j=C.jobs[s.call.id];
   dialog('phone',MC.Life.groups[j.group],j.title,j.line+'\n\n'+C.task(game),[
     ['Weiter',resume],['Auftrag abbrechen',()=>{C.abort(game);resume()}]]);return
 }
 const ready=C.available(s);
 const opts=ready?C.jobs.slice(0,10).map(j=>[(a.runs[j.id]?'✓ ':'')+j.title,()=>offer(j,calls)]):[];
 if(ready)opts.splice(1,0,['Neue Aufträge · 20',()=>directory('Stadtgeschichten',C.jobs.slice(10).map(j=>j.id),calls)]);
 opts.push(['Kontakte & Ruf',contacts],['Karriere & Besitz',career]);
 if(!s.oldTown&&!s.night.active)opts.push([a.ted?'Ted zu Hause lassen':'Ted mitnehmen',()=>{
   a.ted=!a.ted;game.save();events();calls()
 }]);
 opts.push(['Zurück',resume]);
 dialog('phone','Martin City  /  '+a.runs.filter(Boolean).length+' von '+C.jobs.length,'Telefon',
   ready?'Wähle eine Stadtgeschichte oder einen Klassiker. Vertrauen erhöht deinen Lohn.':
   'Neue Angebote in der freien Fahrt oder vor Dianas Abholung, Taxidienst und Laras Treffen. Laufende Aufträge und Fahndung zuerst beenden.',opts)
}
$('missions').onclick=()=>overview(false);
$('stats').onclick=()=>overview(true);
$('settings').onclick=presentation;
$('phoneKey').onclick=calls;
$('credits').onclick=()=>dialog('credits','Grand Ted Auto  /  Martin City','Credits',
 'Ein Spiel von Nassfutter Studios\n\nMartin  ·  Fahrer und Burgerchef\nDiana  ·  Club und Nachtfunk\nLara  ·  Werkstatt und Ermittlungen\nTed  ·  Polizeichef und Pfotenbund\n\nStadt, Illustrationen und Musik für Martin City. Danke an alle, die für Ted den Beifahrersitz freihalten.',[['Zurück',menu]]);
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
function trips(){
 const s=game.s,O=MC.Outings;
 const list=O.jobs.map((j,i)=>[(s.assets.outings.includes(i)?'✓ ':'')+j.title+'  ·  '+j.pay+' CHF',()=>{
   dialog('trip','Freie Fahrt  /  '+j.who,j.title,j.line+'\n'+j.steps.map(q=>q[2]).join(' → '),[
     ['Auftrag starten',()=>{if(O.start(game,i)){resume();events()}else resume()}],['Zurück',trips]])
 }]);
 dialog('trips','Martin City  /  '+s.assets.outings.length+' von 4','Stadttouren','Die Goldlinie zeigt den nächsten Halt. Während einer Fahndung warten deine Gäste.',
   s.outing?[[O.jobs[s.outing.id].title+' abbrechen',()=>{s.outing=null;game.save();resume()}],['Weiter',resume]]:[...list,['Zurück',cityMap]])
}
function destinations(){
 const s=game.s;
 dialog('destinations','Freie Fahrt','Ziel wählen','Die goldene Linie auf dem Radar führt dich ans Ziel.',
   [...MC.Life.places.map(q=>[q.label,()=>{s.pin={...q};resume()}]),...MC.Region.places.map(p=>[p.name,()=>{s.pin={...p.door,label:p.name};resume()}]),...MC.Metro.stops.map(q=>[q.label,()=>{s.pin={...q};resume()}]),['Panorama · 24 Etappen',()=>{s.pin={...MC.Outings.grand[0]};resume()}],['Rundfahrt · 10 Etappen',()=>{s.pin={...MC.Outings.lap[0]};resume()}],['Markierung löschen',()=>{s.pin=null;resume()}],['Zurück',cityMap]])
}
function regionJobs(side=false){
 const s=game.s,W=MC.Work;
 if(s.work){dialog('tasks','Unterwegs',W.title(s.work),W.task(s),[['Weiter',resume],['Auftrag abbrechen',()=>{W.stop(game);resume()}]]);return}
 const list=(side?W.tasks:W.jobs).map((j,i)=>{
   const name=side?j[5]:j.title,type=side?j[0]:j.type;
   return [((side?s.assets.best['service'+i]:s.assets.regional.includes(i))?'✓ ':'')+name,()=>{
     dialog('task',models[type].name+' / '+(side?440:j.pay)+' CHF',name,side?'Hol den Wagen und halte an beiden markierten Orten an.'+(type===26?' Für den Sprint hast du 65 Sekunden.':type===29?' Frischer Beton hält 40 Sekunden.':''):j.line,
       [['Auftrag starten',()=>{W.start(game,i,side);resume()}],['Zurück',()=>regionJobs(side)]])
   }]
 });
 dialog('tasks','Freie Fahrt   /   '+(side?W.tasks.filter((_,i)=>s.assets.best['service'+i]).length+' von 7':s.assets.regional.length+' von 6'),side?'Fahrzeugdienste':'Aufträge im Umland','Die Route führt dich zuerst zum passenden Fahrzeug. Du darfst den Auftragswagen übernehmen.',
 [...list,[side?'Umland':'Sieben Fahrzeugdienste',()=>regionJobs(!side)],['Zurück',cityMap]])
}
function doors(){
 const s=game.s;
 const rows=Object.entries(X.rooms).map(([id,name])=>{
   const hours=MC.Life.hours[id];
   if(id==='cats'&&!s.assets.career.hideout)return ['Geheimer Eingang · Ted fragen',()=>contact(MC.Life.crews[3],doors)];
   return [name+(hours?' · '+(MC.Life.open(s,id)?'offen':'zu')+' '+hours.join('–'):''),
     ()=>mark(MC.loc(id))]
 });
 rows.push(...MC.Region.places.map(p=>[p.name,()=>mark({...p.door,label:p.name})]));
 if(s.freePlay)rows.push(['Bootssteg Seedorf',()=>mark(MC.loc('marina'))]);
 dialog('destinations','Stadtplan  /  '+MC.Transit.time(s),'Eingänge','F an der Tür · Rot bedeutet geschlossen. Eigentümer haben jederzeit Zutritt.',
   [...rows,['Zurück',cityMap]])
}
function almanac(){
 const s=game.s,T=MC.Transit,active=T.schedule.filter(e=>T.event(s,e.area)===e);
 const choose=MC.Work.ready(s);
 const rows=active.map(e=>[e.name+' · '+e.area,()=>{if(choose)s.pin={...e,label:e.name};resume()}]);
 if(choose)rows.push(['Nächster Wochentag',()=>{s.clockOffset+=1440;game.save();almanac()}]);
 dialog('agenda',T.days[T.weekday(s)]+' '+T.time(s)+' Uhr   /   24 Minuten pro Tag','Heute in der Stadt',
   (active.length?'Jetzt unterwegs · '+active.map(e=>e.name).join(' und '):'Gerade ist es ruhig.')+(choose?'\nWähle ein Ereignis als Ziel oder springe zu einer Tageszeit.':'\nDie Uhr läuft während des Auftrags weiter.'),
   [...(choose?rows:[]),...(choose?[6,8,13,17,20,2].map((h,i)=>[number(h)+':00   '+['Marktaufbau','Pendler','Nachmittag','Feierabend','Matchende','Nachtbus'][i],()=>{T.setHour(game,h);almanac()}]):[]),['Zurück',cityMap]])
}
let detailMap=false,animatePlan=null;
function cityMap(){
 if(modal==='map'){resume();return}
 const s=game.s,plan=$('plan'),can=MC.Work.ready(s);
 plan.width=960;plan.height=s.oldTown?720:640;
 const paint=()=>{view.map(plan,game,true,detailMap&&!s.oldTown);if(!s.oldTown)X.map(plan,s)};
 const buttons=[['Schliessen',resume]];
 if(s.call||MC.Calls.available(s))buttons.push(['☎ Telefonaufträge',calls]);
 buttons.push(['Funde · '+['Alle','Ausrüstung','Versorgung','Favoriten'][prefs.map],()=>{
   prefs.map=(prefs.map+1)%4;write('.presentation',prefs);modal='';cityMap()
 }]);
 if(!s.oldTown){
   if(canMark())buttons.push(['Gebäude & Zeiten',doors]);
   buttons.push(['Karriere & Besitz',career]);
   const follow=MC.Encounters.sites.find(v=>v.id===s.streetClock.follow);
   if(follow&&canMark())buttons.push(['Spur · '+follow.area,()=>mark({x:follow.x,y:follow.y,label:follow.line})]);
   for(const i of N.offers(s))buttons.push(['☎ '+N.names[i]+' · '+N.stops[i].label,()=>{s.pin={...N.stops[i],night:true,index:i};resume()}]);
   buttons.push([detailMap?'Gesamtkarte':'Vergrössern',()=>{detailMap=!detailMap;modal='';cityMap()}]);
   if(can)buttons.push(['Ziel wählen',destinations]);
   if(can||s.work)buttons.push([s.work?'Aktiver Auftrag':'Aufträge im Umland',()=>regionJobs()]);
   if(!MC.Outings.busy(s))buttons.push([s.outing?'Aktive Stadttour':'Stadttouren',trips]);
   buttons.push(['Tageszeit & Ereignisse',almanac])
 }
 const nightLine=s.call?MC.Calls.task(game):s.night.active?N.task(game):s.night.choice>=0?X.factions[s.night.choice][0]+' · '+['Hof offen','Transporter am Pier','Werkhof-Service'][s.night.choice]:'';
 dialog('map','Martin City   /   '+MC.Transit.time(s),'Stadtplan',nightLine|| (s.oldTown?'Mint · Übergänge    Gold · Route    F · Überfahrt':s.work?MC.Work.task(s):s.outing?MC.Outings.task(s):can?'Tippen setzt ein Ziel. Gold · Route    Orange · Ereignis    $ Geld    + Hilfe    V Schutz    III Vorrat':'Gold · Route     Mint · Service     F · Gebäude'),buttons);
 plan.onclick=can?e=>{
   const r=plan.getBoundingClientRect(),{ox,oy,z}=plan.mapFrame;
   const q={x:((e.clientX-r.left)*plan.width/r.width-ox)/z,y:((e.clientY-r.top)*plan.height/r.height-oy)/z};
   const p=MC.Layout.nearest(s,q);s.pin={x:p.x,y:p.y,label:'Markierung'};resume()
 }:null;
 paint();
 const base=document.createElement('canvas');base.width=plan.width;base.height=plan.height;
 base.getContext('2d').drawImage(plan,0,0);
 let next=0;
 animatePlan=now=>{
   if(view.still||now<next)return;
   next=now+80;
   const ctx=plan.getContext('2d'),{ox,oy,z}=plan.mapFrame,step=now%1800/1800;
   ctx.drawImage(base,0,0);
   for(const p of [s.player,game.target(),s.street].filter(Boolean)){
     ctx.beginPath();ctx.arc(ox+p.x*z,oy+p.y*z,7+17*step,0,Math.PI*2);ctx.lineWidth=3;ctx.globalAlpha=1-step;
     ctx.strokeStyle=p===s.player?'#92ffdc':p===s.street?'#ff7644':'#ffd16f';ctx.stroke()
   }
   ctx.globalAlpha=1
 }
}
let wheel;
function inventory(){
 if(modal==='gear'){resume();return}
 if(room||game.s.scene||game.s.vault||game.s.serviceStop||!live())return;
 dialog('gear','Martin City   /   Ausrüstung   /   0–8','Auswahlrad','Pfeile für Gruppe und Modell, F für Favorit, Enter wählt oder markiert den Fundort, Escape verwirft.',[]);
 wheel=MC.KitWheel.open($('choices'),game,resume)
}
function presentation(){
 const apply=()=>{write('.presentation',prefs);presentation()};
 const flip=(k,list)=>()=>{
   prefs[k]=list[(list.indexOf(prefs[k])+1)%list.length];
   if(k==='particles')prefs.ultra=false;
   apply()
 };
 const switchProfile=()=>{
   if(!prefs.ultra)prefs.manualParticles=prefs.particles;
   prefs.ultra=!prefs.ultra;
   prefs.particles=prefs.ultra?2:prefs.manualParticles;
   apply()
 };
 const toggle=(k,text)=>[text+' · '+(prefs[k]?'Ein':'Aus'),flip(k,[false,true])];
 dialog('presentation','Martin City   /   Optionen','Bild & Effekte','Ultra zeigt alle Kampfpartikel. Lichtimpulse und Kamerawackeln bleiben separat einstellbar.',
 [['Auswahlrad · '+(prefs.slow?'Zeitlupe':'Pause'),flip('slow',[false,true])],toggle('shake','Kamerawackeln'),
 toggle('glare','Lichtimpulse'),
 ['Grafik · '+(prefs.ultra?'Ultra':'Individuell'),switchProfile],['Partikel · '+['Minimal','Weniger','Voll'][prefs.particles],flip('particles',[0,1,2])],
 ['Ausrüstungston · '+Math.round(prefs.volume*100)+' %',flip('volume',[0,.25,.5,.75,1])],
 toggle('subtitles','Kommentare einblenden'),[sound.muted?'Ton einschalten':'Ton ausschalten',()=>{toggleSound();presentation()}],['Zurück',game.s.mode==='menu'?menu:pause]])
}
function pause(){
 const s=game.s;
 dialog('pause',s.freePlay?'Freie Fahrt':'Auftrag '+number(s.mission.number)+'  /  15','Pause',
 s.freePlay?'Nebenjobs und Erkundung verändern deinen Story-Spielstand nicht.':'Die Story speichert automatisch an Kontrollpunkten.',
 [['Weiter',resume],...(!room&&(s.call||MC.Calls.available(s))?[[s.call?'Telefonauftrag verwalten':'Telefonaufträge',calls]]:[]),
 ['Karriere & Besitz',career],['Missionsübersicht',()=>overview(false)],['Statistiken',()=>overview(true)],...(!room&&(s.work||MC.Work.ready(s))?[[s.work?'Aktiver Auftrag':'Umland · '+s.assets.regional.length+' / 6',()=>regionJobs()]]:[]),...(!room&&!MC.Outings.busy(s)?[['Stadttouren · '+s.assets.outings.length+' / 4',trips]]:[]),...(!room?[['Altstadt · '+s.assets.tours.length+' / 3',excursions]]:[]),['Stadtplan',cityMap],['Stadtführer',atlas],['Bild & Effekte',presentation],['Spielanleitung',guide],
 [sound.muted?'Ton einschalten':'Ton ausschalten',()=>{toggleSound();pause()}],
 ['Bild & Effekte',presentation],['Licht · '+weather[s.weather],()=>{s.weather=(s.weather+1)%weather.length;write('.weather',s.weather);pause()}],
 ...(s.night.active?[['Nachtschicht wiederholen',()=>{N.retry(game);if(room)leaveRoom();else resume()}],['Nachtschicht abbrechen',()=>{N.abort(game);resume()}]]:[]),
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
   write('.finished',{completed:s.completed,stats:s.stats,cash:s.cash,assets:s.assets,night:{done:s.night.done}});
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
 if(s.mode==='failed'&&s.night.active){
   dialog('failed','Nachtschicht',s.failure,'Ab dem letzten Kontrollpunkt fortfahren?',[
     ['Wiederholen',()=>{N.retry(game);resume()}],[s.freePlay?'Freie Fahrt':'Zur Story',()=>{N.retry(game);N.abort(game);resume()}]]);return
 }
 if(s.mode==='failed')$('panel').dataset.outcome=s.failure==='Festgenommen'?'custody':'hospital';
 if(s.mode==='failed')dialog('failed','Martin City  /  '+s.cash+' CHF',s.failure,
 ((s.freePlay?s:game.checkpoint).oldTown?'Rückkehr zum Marktplatz':s.failure==='Festgenommen'?'Entlassung an Teds Wache':'Behandlung im Spital')+' · '+Math.min(100,(s.freePlay?s:game.checkpoint).cash)+' CHF. Danach bleiben '+Math.max(0,(s.freePlay?s:game.checkpoint).cash-100)+' CHF.',
 [...(!s.freePlay?[['Kontrollpunkt laden',()=>{game.restore();resume()}]]:[]),
 ['Zurück in die Stadt',()=>{game.recover();resume()}],
 ...(s.failure==='Festgenommen'?[['Strenge Entlassung · alle Waffen abgeben',()=>{game.recover(true);resume()}]]:[]),
 ['Hauptmenü',menu]])
}
function hud(){
 if(contextHUD())return;
 const s=game.s,p=s.player,c=game.currentCar(),m=s.mission,t=game.target(),v=!c&&game.nearestCar();
 const near=id=>!s.oldTown&&distance(p,loc(id))<88;
 const side=!s.night.active&&s.freePlay&&!s.work&&!s.outing&&!s.job&&!s.contract&&Object.values(jobs).find(a=>near(a[1]));
 const job=s.job&&jobs[s.job.id];
 const ns=s.night.active;
 put('chapter',s.boat?'Seedorf · Hafenrunde':s.street?.end?'Strassenhilfe':s.call?'☎ '+MC.Calls.jobs[s.call.id].title:ns?'Nachtschicht · '+N.names[N.ids.indexOf(ns.id)]:s.work?MC.Work.title(s.work):s.outing?MC.Outings.jobs[s.outing.id].title:s.oldTown?'Altstadt  /  '+(District.definition(s)?.title||s.assets.tours.length+' von 3'):s.freePlay?'Freie Fahrt':(number(m.number)+' / 15   '+m.title));
 const work=s.contract&&X.services[s.contract.id];
 put('objective',s.boat?'Durch die Bojen · E anlegen':s.street?.end?s.street.end.label+' · '+Math.ceil(s.street.deadline-s.time)+' s':s.call?MC.Calls.task(game):s.episode&&!s.oldTown?MC.Campaign.task(game):ns?N.task(game):s.work?MC.Work.task(s):s.outing?MC.Outings.task(s):s.pin&&!s.job&&!s.contract?'Zur Markierung · '+s.pin.label:s.oldTown||s.travelGoal?District.objective(s):work?work.name+' · '+(work.types.includes(c?.type)?X.jobText(game):'Hol den passenden Wagen.'):job?job[0]+' · '+(t.label==='Kurier 9'?'Steig ein in den ':s.job.id==='delivery'?'Mit Kurier 9 zu ':'Zu ')+t.label:m.objective);
 put('meters',t?t.label+'  ·  '+Math.round(distance(p,t)/5)+' m':'Stadtplan  ·  M');
 const area=MC.Life.area(s),tag=$('district');
 if(tag.dataset.name!==area){
   tag.dataset.name=area;put('district',area);tag.hidden=false;
   tag.getAnimations().forEach(a=>a.cancel());tag.animate([{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.68},{opacity:0}],{duration:2600,fill:'forwards'})
 }
 put('area',MC.Transit.days[MC.Transit.weekday(s)].slice(0,2)+' '+MC.Transit.time(s)+'  '+area);put('cash',s.cash+' CHF');put('stars','★'.repeat(s.wanted)+'☆'.repeat(5-s.wanted));
 put('bars','♥ '+Math.round(s.health)+'   ◈ '+Math.round(s.armor)+(c?'   AUTO '+Math.round(c.health):''));
 put('gear',(c?Math.round(c.speed*.36)+' km/h · ':'')+gear[s.selected].name+(!gear[s.selected].free?' / '+(s.pose?.kind==='charge'?'Lädt…':MC.Kit.stockLabel(s,s.selected)):' · Tab'));
 put('brake',c?'STOP':'⇧');put('fire',c&&!s.selected?'Hupe':'X');put('swap','⇄');$('horn').hidden=!c;
 $('radio').hidden=!c;put('radio','R  ·  '+radios[s.radio]);put('toast',s.alert?.text||'');
 put('alarm',s.pressure>0?'Festnahme  '+Math.floor(s.pressure*100/3)+' %':s.wanted?(s.trace?.seen?'Verfolgung':s.searching?(s.time-s.trace.at<1?'Letzte Spur':'Suche · '+Math.ceil(s.heat)+' s'):'Gesehen'):s.escaped>s.time?'Entkommen':'');
 $('news').hidden=!s.broadcast||!!s.talk||!!s.alert||!!s.pressure;
 if(s.radioLine)$('news').hidden=!!s.talk;
 put('news',s.radioLine?.text||s.broadcast?.text||'');
 $('talk').hidden=!s.talk||(!prefs.subtitles&&s.talk.aside);
 if(s.talk){
   $('talk').classList.toggle('dispatch',s.talk.who==='ted'&&s.wanted>0);
   const {who,text}=s.talk;put('speaker',(s.call||s.episode||s.night.active?'☎  ':'')+who);put('speech',text);
   if($('face').dataset.who!==who){$('face').dataset.who=who;$('face').src='assets/cast/'+who+'.webp'}
 }
 let hint='';
 if(s.boat)hint='Links / rechts fahren · hoch / runter lenken';
 else if(c?.disabledUntil)hint='Motor aus · E zum Aussteigen';
 else if(s.outing&&s.wanted)hint='Erst die Polizei abschütteln';
 else if(s.scene)hint='E · Überspringen';
 else if(s.serviceStop)hint=s.serviceStop.wash?'Waschstrasse läuft':'Tank wird gefüllt';
 else if(s.wanted&&MC.Life.shelter(s,p))hint=s.searching?'In Deckung · '+MC.Life.shelter(s,p)[4]:'Streife noch in Sicht';
 else if(c&&!s.oldTown&&(m.phase==='episode'&&X.currentStep(s)[2]==='foot'||['case','rescue'].includes(m.phase)))hint='Bremsen + E · Aussteigen';
 else if(c&&t&&distance(p,t)<118&&c.speed>=100)hint='Abbremsen';
 else if(c&&[15,16,34].includes(c.type)&&!s.call&&!s.night.active)hint='H · Einsatzsignal   /   E · Aussteigen';
 else if(c&&c.speed<72)hint='E · Aussteigen';
 else if(v)hint='E · '+(v.speed>49?'Anhalten':models[v.type].name+(MC.Life.permitted(s,v)?' · erlaubt':' · fremd'));
 else if(side&&!s.call)hint='F · '+(near('noodle')?'Nudelbar':near('garage')?'Werkstatt':'Telefon');
 else if(!c&&near('garage')&&s.garageSlot)hint='F · Werkstatt';
 else if(!c&&m.phase==='car')hint='Zum Auto gehen · E zum Einsteigen';
 else if(!c&&['pickup','market','deliver','home','contact','train','finale'].includes(m.phase))hint='E · Wagen suchen';
 put('hint',hint);cutscene(s);
}
function safeBoatKey(k){
 return game.s.boat&&!['KeyF','KeyM','KeyE','Escape','KeyP'].includes(k)
}
function command(k){
 $('loading').hidden=true;
 if(k==='KeyF'){contextAction();return}
 if(safeBoatKey(k))return;
 if(room&&k==='Escape'){leaveRoom();return}
 if(room&&k!=='KeyE'&&k!=='KeyP')return;
 if(k==='KeyT'){calls();return}
 if(k==='KeyE')edge.interactPressed=true;
 if(k==='KeyR')edge.station=true;
 if(k==='KeyH')edge.horn=true;
 if(k==='KeyQ')edge.swap=1;
 if(k==='KeyM')cityMap();
 if(k==='Tab')inventory();
 if(k==='Escape'||k==='KeyP')pause();
 if(/^Digit[0-8]$/.test(k))MC.Kit.shortcut(game,+k[5]);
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
   if(['missions','stats'].includes(modal)&&['PageDown','PageUp'].includes(k)){
     e.preventDefault();const body=$('bodyText');body.scrollBy(0,(k==='PageUp'?-1:1)*body.clientHeight*.8);return
   }
   if(modal==='gear'){e.preventDefault();if(!e.repeat)wheel?.key(e);return}
   if(k==='Tab'){
     if(modal){e.preventDefault();highlight(active+(e.shiftKey?-1:1));items[active].focus()}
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
 e.preventDefault();if(e.repeat&&!keys.has(k))return;keys.add(k);if(!e.repeat)command(k)
});
addEventListener('keyup',e=>keys.delete(e.code));
const live=()=>!modal&&game.s.mode==='playing';
addEventListener('blur',()=>{clearInput();if(live())pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&live())pause()});
addEventListener('resize',()=>{view.resize();if(room)MC.Rooms.draw($('game'),room,game);else if(game.s.mode!=='menu')view.draw(game,0)});
$('game').onwheel=e=>{if(live()&&!room)edge.swap=Math.sign(e.deltaY)};
$('game').oncontextmenu=e=>e.preventDefault();
$('game').onpointerdown=e=>{
 if(room||game.s.scene||!live()||e.button!==0||e.pointerType==='touch')return;
 $('game').setPointerCapture(e.pointerId);pointer=mouse=e;edge.attack=true
};
$('game').onpointermove=e=>{if(e.pointerType!=='touch'&&live()&&!room)mouse=e};
$('game').onpointerup=e=>{if(pointer?.pointerId===e.pointerId)pointer=null};
$('game').onpointercancel=e=>{if(pointer?.pointerId===e.pointerId){pointer=mouse=null;delete edge.attack}};
$('game').onlostpointercapture=e=>{if(pointer?.pointerId===e.pointerId)pointer=null};
for(const id of ['stick','fire','action','swap','brake','horn']){
 const el=$(id);
 el.onpointerdown=e=>{
   if(!live()||id in buttons)return;
   $('loading').hidden=true;
   e.preventDefault();el.setPointerCapture(e.pointerId);buttons[id]=e.pointerId;
   if(id==='fire'){pad.start=performance.now();pad.fired=false;pad.dragged=false;pad.fx=e.clientX;pad.fy=e.clientY;pad.aim=null}
   if(id==='action')edge.interactPressed=true;
   if(id==='swap')edge.swap=1;
   if(id==='horn')edge.horn=true;
   el.onpointermove(e)
 };
 el.onpointermove=e=>{
   if(buttons[id]!==e.pointerId)return;
   if(id==='fire'){
     const x=e.clientX-pad.fx,y=e.clientY-pad.fy;
     if(Math.hypot(x,y)>11){pad.aim=Math.atan2(y,x);pad.dragged=true}
   }
   if(id!=='stick')return;
   const r=el.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2;
   const d=Math.max(r.width*.31,Math.hypot(x,y));
   pad.x=x/d;pad.y=y/d;el.firstElementChild.style.transform='translate('+pad.x*r.width*.3+'px,'+pad.y*r.height*.3+'px)'
 };
 el.onpointerup=e=>{
   if(buttons[id]===e.pointerId&&id==='fire'&&!pad.fired){
     edge.attack=true;edge.aim=pad.aim;edge.mark=null;edge.shortHorn=!pad.dragged
   }
   el.onlostpointercapture(e)
 };
 el.onpointercancel=el.onlostpointercapture=e=>{
   if(buttons[id]!==e.pointerId)return;delete buttons[id];
   if(id==='fire')pad.aim=null;
   if(id==='stick'){pad.x=pad.y=0;el.firstElementChild.style.transform=''}
 }
}
function update(){
 const p=game.s.player,down=(a,b)=>Number(keys.has(a)||keys.has(b));
 // MC_VEHICLE_FIRE_INPUT · client pixels → CSS canvas → world, independent pointer captures.
 const fire='fire' in buttons,assist=keys.has('KeyX'),held=fire&&(pad.dragged||performance.now()-pad.start>=155);
 if(held)pad.fired=true;
 let aim=fire?pad.aim:null,mark=null;
 if(mouse&&!fire&&!assist){
   const r=$('game').getBoundingClientRect();
   mark={x:((mouse.clientX-r.left)*view.w/r.width-view.sx)/view.zoom,y:((mouse.clientY-r.top)*view.h/r.height-view.sy)/view.zoom};
   aim=Math.atan2(mark.y-p.y,mark.x-p.x)
 }
 const input={
   moveX:pad.x||down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),
   moveY:pad.y||down('KeyS','ArrowDown')-down('KeyW','ArrowUp'),
   sprint:down('ShiftLeft','ShiftRight')||'brake' in buttons,brake:keys.has('Space')||'brake' in buttons||!!p.inCar&&'stick' in buttons&&Math.hypot(pad.x,pad.y)<.19,
   attack:assist||!!pointer||held,shortHorn:assist||held&&!pad.dragged,aim,mark,...edge
 };edge={};
 if(room){
   MC.Rooms.move(room,MC.CONFIG.step,input);
   if(input.interactPressed)leaveRoom();
   return
 }
 const car=game.s.player.inCar;
 game.update(MC.CONFIG.step,input);events();
 if(game.s.player.inCar!==car||game.s.mode!=='playing')clearInput()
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
 if(modal==='map'){animatePlan?.(now);return}
 if(modal==='gear'&&prefs.slow&&!document.hidden&&document.hasFocus()){
   bank+=dt*.15;
   while(bank>=MC.CONFIG.step&&modal==='gear'){
     game.update(MC.CONFIG.step,{});events(true);bank-=MC.CONFIG.step;
     if(game.s.mode!=='playing'||game.s.scene){resume();return}
   }
   view.draw(game,dt*.15);return
 }
 if(!live())return;
 view.slowFrames=MC.clamp((view.slowFrames||0)+(dt>.032?2:-1),0,45);
 if(view.slowFrames>23)view.lowDetail=true;
 if(!view.slowFrames)view.lowDetail=false;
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
