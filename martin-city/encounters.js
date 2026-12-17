/* MC_STREET_EVENTS · Actors are temporary. Only the district cooldowns survive a save. */
(function(root){
'use strict';
root.installEncounters=function(MC){
 const {distance,clamp,Night:N}=MC,pi=Math.PI;
 const pt=(x,y)=>({x,y});
 const sites=[
   ['taxi','Bahnhof',2520,797,'Taxi schert aus · Fahrgast winkt'],
   ['ferry','Hafen',2800,2100,'Fähre legt an · drei Fahrzeuge fahren ab'],
   ['tow','Werkhof',1850,1870,'Panne · Abschleppdienst unterwegs'],
   ['shunt','Güterbahnhof',8070,360,'Rangierfahrt · Hupen zum Anhalten'],
   ['fans','Messepark',3150,-660,'Abpfiff · Bus und Taxi halten rechts'],
   ['rain','Seebad Ost',4820,1880,'Wolkenbruch · gleich wird es glatt'],
   ['market','Markt',820,1085,'Eine Kiste miaut'],
   ['tram','Altstadt',795,560,'Gleis zugeparkt · Hupe hilft'],
   ['depot','Güterbahnhof',8190,360,'Streit am Laderampenplatz · Abstand halten'],
   ['chase','Hafen',2490,1880,'Zwei Wagen rasen am Kai entlang']
 ].map(([id,area,x,y,line],i)=>({id,area,x,y,line,combat:i>7}));
 // The same street slot hosts interactive incidents. Follow-ups survive a district change.
 const scenes=[
   ['coffee','Downtown',309,662,'Die Frühschicht sucht Kaffee fürs Spital','Kaffeekanne tragen','Heisser Kaffee für alle im Dienst.','delivery',0],
   ['casefile','Downtown',370,518,'Brief mit falscher Hausnummer gefunden','Adresse prüfen','Der Brief ist bei der richtigen Nachbarin angekommen.','item',2],
   ['stray','Markt',505,835,'Eine Katze flitzt aus dem Kiosk','Locken','Sie hört auf Pommes. Am Markt sucht jemand nach ihr.','pet',3,'owner'],
   ['owner','Markt',784,1011,'Frau Frei sucht ihre Ausreisserin','Halsband zeigen','Da bist du ja! Ich lade euch beide auf ein Fischli ein.','meet',3],
   ['wallet','Bahnhof',2135,797,'Ein Portemonnaie unter der Bank','Aufheben','Ein Zugbillett und ein Name. Das Fundbüro kennt ihn.','item',2,'receipt'],
   ['receipt','Polizeihof',2310,280,'Die Besitzerin ist auf der Wache','Fund abgeben','Das war mein erster Lohn. Danke, Martin.','meet',2],
   ['sprint','Werkhof',1200,1880,'Ampeleile · fliegender Start nach Osten','Sprint starten','Der Blitzer hat nur deine gute Seite erwischt.','race',1],
   ['bread','Markt',970,1020,'Der Bäcker ist spät dran','Brot übernehmen','Gerade noch vor dem Frühstück!','delivery',0],
   ['queue','Bahnhof',2465,794,'Zwei Gäste streiten um das letzte Taxi','Schlichten','Geteilter Fahrpreis, doppeltes Gepäck.','pair',1],
   ['tipsy','Clubmeile',1520,2020,'Ein Gast sucht sein Bett am Trottoir','Taxi rufen','Der Taxifahrer kennt die Adresse auswendig.','night',1],
   ['crash','Hafen',2725,1860,'Auffahrunfall · Warnblinker an','Unfallstelle sichern','Das Pannendreieck steht. Die Rettung übernimmt.','crash',2],
   ['film','Hafen',2030,1880,'Regie sucht ein Auto für die Klappe','An der Klappe hupen','Perfekt! Die Hupe kommt in den Abspann.','horn',1],
   ['lost','Seebad Ost',4460,1760,'Ein Wanderer vermisst seinen Bruder','Beschreibung anhören','Grüne Jacke, roter Rucksack. Beim Bootshaus?','meet',2,'hiker'],
   ['hiker','Seebad Ost',4800,2130,'Ein roter Rucksack am Bootsverleih','Bruder anrufen','Drei Stunden im Kreis. Beide hatten dieselbe Karte.','meet',2],
   ['call','Markt',1180,1050,'Eine unbekannte Nummer klingelt','Abnehmen','Die Leitung knistert. «Schau beim Lager nach.»','phone',3,'parcel'],
   ['parcel','Werkhof',489,1695,'Ein Karton brummt neben dem Tor','Deckel öffnen','Ein elektrischer Dosenöffner! Ted hatte Geburtstag.','item',3],
   ['lights','Bahnhof',2000,1120,'Ampel ausgefallen · langsam kreuzen','Sicherung einsetzen','Wieder Grün. Feierabend für die Verkehrskadetten.','lights',2],
   ['blackout','Downtown',1110,650,'Stromausfall im Loftblock','Strom einschalten','Das Licht ist zurück. Und drei Staubsauger auch.','blackout',3],
   ['band','Clubmeile',1290,2010,'Strassenkonzert · Zugabe gesucht','Zum Takt hupen','Die Band bittet um deine Nummer.','beat',1],
   ['picket','Bankenviertel',1660,272,'Kleine Demo vor der Börse','Petition unterschreiben','Ein Sitzplatz mehr für die Pendler.','crowd',0],
   ['flat','Rosenhang',1210,-1410,'Ein Velo hat einen Platten','Schlauch flicken','Die nächste Abfahrt gehört mir!','repair',2],
   ['leak','Industriepark',7050,359,'Eine Palette blockiert die Zufahrt','Palette wegräumen','Die Linie läuft wieder.','cargo',4],
   ['reel','Flughafen',4820,-2940,'Ein Filmkoffer fährt zum falschen Gate','Koffer wenden','Die Premiere findet doch noch statt.','item',4],
   ['latebus','Bahnhof',2690,785,'Der Ersatzbus fehlt · Taxiruf','Gast aufnehmen','Der Anschluss ist gerettet.','taxiRide',1],
   ['fair','Seedorf',8420,1880,'Wochenendmarkt · Preisjassen','Karte ziehen','Vier Asse! Der Preis ist ein Karton.','weekend',3],
   ['siren','Werkhof',1860,1525,'Der Paketdienst sucht die Hausnummer','Mit der Hupe lotsen','Der Briefträger winkt. Paket zugestellt.','horn',4]
 ].map(([id,area,x,y,line,action,reply,kind,group,next])=>({id,area,x,y,line,action,reply,kind,group,next,combat:false}));
 sites.push(...scenes);
 const followups=new Set(scenes.map(v=>v.next).filter(Boolean));
 function context(s,v){
   const t=MC.Transit.clock(s);
   if(followups.has(v.id))return s.streetClock.follow===v.id;
   if(v.next&&s.streetClock.follow)return false;
   if(v.kind==='weekend')return MC.Transit.weekday(s)>=5;
   if(['night','blackout'].includes(v.kind))return t<290||t>=1190;
   if(['crowd','delivery','repair'].includes(v.kind))return t>300&&t<1130;
   if(v.kind==='race')return !s.wanted&&s.weather!==6;
   return true
 }
 function init(s){
   s.street=null;s.shower=false;
   s.streetClock??={next:s.time+17,until:{},last:null,turn:0};
   s.streetClock.seed??=Math.random()*Math.PI*2;
   s.streetClock.next=Math.max(s.time+12,s.streetClock.next);s.quietUntil=s.time+82
 }
 function snapshot(data){
   return {...data,cars:data.cars.filter(c=>c.directed!=='street'),criminals:data.criminals.filter(v=>!v.encounter)}
 }
 function clear(g){
   const s=g.s;if(!s.street)return;
   s.cars=s.cars.filter(v=>v.directed!=='street');s.criminals=s.criminals.filter(v=>!v.encounter);
   s.shots=s.shots.filter(q=>!['red','blue'].includes(q.team));
   s.street=null;s.shower=false
 }
 function available(s){
   return !s.boat&&!s.call&&s.pin?.grand==null&&s.pin?.lap==null&&!s.night.active&&!s.contract&&!s.outing&&!s.tour&&!s.job&&!s.work&&!s.travelGoal&&!s.passenger&&!s.bag&&!s.scene&&!s.vault&&!s.serviceStop&&(s.freePlay||['pickup','cab','meet'].includes(s.mission.phase)&&!s.wanted&&!s.criminals.length)
 }
 function suitable(g,v){
   const s=g.s;
   if(s.freePlay)return true;
   const goal=g.target();
   return !v.combat&&(!goal||distance(v,goal)>405)&&!s.pin?.night
 }
 function schedule(g){
   const s=g.s,k=s.streetClock;
   if(s.time<k.next)return;
   k.next=s.time+5;
   if(!available(s))return;
   const choices=sites.filter(v=>{
     if(!context(s,v)||!suitable(g,v)||!!s.oldTown!==(v.id==='tram')||v.id===k.last&&v.id!==k.follow||k.until[v.id]>s.time||distance(v,s.player)>1250)return false;
     if(v.combat&&(s.time<s.quietUntil||s.wanted||s.time<(k.peace||0)||k.turn%4!==3||s.criminals.length))return false;
     if(v.id==='rain'&&s.weather===6)return false;
     if(v.combat&&Object.keys(MC.jobs).some(id=>distance(v,MC.loc(MC.jobs[id][1]))<165))return false;
     return true
   });
   const score=v=>distance(v,s.player)*.65+(Math.sin(17*sites.indexOf(v)+k.turn*43+k.seed)*340)+((k.until[v.id]||0)>s.time-200?410:0)-(k.follow===v.id?1600:0)-(MC.Transit.event(s,v.area)?400:0)-(v.combat?640:0)-
     (v.id==='rain'&&[1,4].includes(s.weather)?250:0);
   const v=choices.sort((a,b)=>score(a)-score(b))[0];
   if(v)begin(g,v)
 }
 function begin(g,v){
   const s=g.s,k=s.streetClock;
   if(s.street||!available(s)||!suitable(g,v)||v.combat&&(s.time<s.quietUntil||s.wanted))return false;
   // Announce before introducing traffic. Never stage a vehicle in the driver's stopping distance.
   const moving=g.currentCar();
   if(moving?.speed>65&&distance(moving,v)<460&&Math.cos(moving.angle)*(v.x-moving.x)+Math.sin(moving.angle)*(v.y-moving.y)>0)return false;
   k.turn++;k.last=v.id;k.until[v.id]=s.time+96;k.next=s.time+36+(k.turn*13)%22;
   if(v.combat)k.peace=s.time+235;
   s.street={...v,at:s.time,actors:[],warn:2.4,age:0};
   if(v.kind==='phone')g.emit('ring');
   if(distance(v,s.player)<805)N.radio(g,v.line);
   return true
 }
 function stage(g,q){
   const s=g.s;
   const add=(type,x,y,angle,color,extras={})=>{
     const id='street-'+q.actors.length;
     const v=N.spawn(g,id,type,pt(x,y),angle,color,{directed:'street',locked:true,occupied:true,town:!!s.oldTown,...extras});
     if(!v||distance(v,pt(x,y))>96||distance(v,s.player)<(g.currentCar()?.speed>60?255:53))return false;
     q.actors.push(v);return true
   };
   if(q.kind){
     q.person=g.safePlace(q,11);q.origin={...q.person};
     if(q.kind==='crash'){
       add(1,q.x+38,q.y,0,'#863f36',{health:34,dents:{front:1}});
       add(2,q.x+120,q.y+.5,.18,'#50818b',{health:62,dents:{rear:1}});
       MC.Streets.dispatch(g,'medic',q.person);g.emit('collision')
     }
     if(q.kind==='phone')g.emit('ring');
     return true
   }
   switch(q.id){
     case 'taxi':return add(3,2440,805,0,'#e0ae41')&&add(1,2290,800,0,'#47878e');
     case 'ferry':return add(0,2754,2240,-pi/2,'#be6547')&&add(2,2840,2260,-pi/2,'#578897')&&add(23,2700,2270,-pi/2,'#d4aa50');
     case 'tow':return add(1,1770,1875,0,'#967458',{occupied:false})&&add(22,2130,1875,pi,'#d99b3f');
     case 'shunt':return add(23,8210,360,0,'#cd8f43');
     case 'fans':return add(7,3240,-610,0,'#c77337')&&add(3,3025,-610,0,'#e4af47');
     case 'rain':return add(12,4620,1880,0,'#56b1a6')&&add(24,4720,1900,0,'#bb6a3c');
     case 'market':return add(5,715,1120,0,'#d5b374');
     case 'tram':return add(5,795,560,-pi/2,'#cab483');
     // MC_COMBAT_ENCOUNTERS · No dispatch record for Martin. Each side has a finite roster.
     case 'depot':
       if(!add(5,8190,383,0,'#b08755',{occupied:false}))return false;
       for(let i=0;i<4;i++)s.criminals.push({...g.safePlace(pt(8050+(i%2)*273,310+Math.floor(i/2)*80),13),id:70+i,angle:i%2*pi,team:i%2?'red':'blue',
         step:0,hp:4,cool:1+i*.8,encounter:true,enemy:true,color:i%2?'#b74948':'#4c96bf'});
       return true;
     case 'chase':return add(4,2470,1850,pi,'#c35846',{team:'red'})&&add(1,2680,1860,pi,'#476499',{team:'blue'})
   }
 }
 function horn(g){
   const s=g.s,q=s.street;
   if(!q||distance(q,s.player)>360)return;
   if(q.staged&&['horn','beat'].includes(q.kind)&&g.currentCar()&&distance(s.player,q)<130){
     if(q.kind==='beat'&&q.age%1.6>.8){g.msg('Nächsten Takt abwarten');return}
     solve(g,q);return
   }
   if(q.id==='tram'){q.signal=true;g.msg('Der Fahrer hat dich gehört')}
   if(q.id==='shunt'){q.wait=s.time+3;g.msg('Einweiser gibt Halt')}
 }
 function label(g){
   const s=g.s,q=s.street,c=g.currentCar();
   if(q?.kind&&q.staged&&available(s)&&!q.resolved){
     if(q.end||distance(s.player,q.person)>88||c?.speed>41||['horn','beat'].includes(q.kind))return '';
     if(q.kind==='race'||q.kind==='taxiRide')return c&&!MC.models[c.type].bike&&MC.models[c.type].seats!==1?q.action:'';
     return !c||q.kind==='phone'?q.action:''
   }
   if(q?.kind)return '';
   if(!s.freePlay||!q?.staged||!c||!available(s)||distance(c,q)>200||c.speed>55)return '';
   if(q.id==='taxi'&&q.age<11&&MC.Extra.services.taxi.types.includes(c.type))return 'Winkenden Gast mitnehmen';
   if(q.id==='tow'&&q.age<8&&c.type===22)return 'Pannendienst übernehmen';
   return ''
 }
 function solve(g,q){
   if(q.resolved)return;
   const s=g.s,k=s.assets.career;
   q.resolved=true;q.finished=s.time;q.end=null;
   if(q.next)s.streetClock.follow=q.next;
   else if(s.streetClock.follow===q.id)delete s.streetClock.follow;
   const first=!k.helped.includes(q.id),pay=first?240:85;
   if(first){k.helped.push(q.id);MC.Life.favour(s,q.group)}
   s.cash+=pay;k.rescues++;g.msg(q.reply+'  +'+pay+' CHF');g.emit('payout');
   MC.Life.news(s,'Hilfe in '+q.area+' · '+q.reply);g.save()
 }
 function act(g){
   if(!label(g))return false;
   const s=g.s,q=s.street,taxi=q.id==='taxi';
   if(q.kind){
     const dest={race:'dock',delivery:q.id==='coffee'?'shelter':'noodle',taxiRide:'hotel'}[q.kind];
     if(dest){
       q.end=MC.loc(dest);q.car=s.player.inCar;q.deadline=s.time+(q.kind==='race'?13:29);
       g.msg('Weiter · '+q.end.label);g.emit('mission')
     }else solve(g,q);
     return true
   }
   clear(g);MC.Extra.takeJob(g);
   if(taxi){
     Object.assign(s.contract,{part:1,announced:'club',redirect:s.time+3.4,route:['station','dock']});
     s.passenger='gast';g.say('martin','Zum Club? Gut. Hinten links liegt noch Ted.')
   }
   else{s.contract.route=['yard','garage'];s.contract.pickup=pt(q.x,q.y);g.msg('Kollege abgelöst · Pannenwagen sichern')}
   return true
 }
 function combat(g,q,dt){
   const s=g.s,age=q.age,foot=q.id==='depot',units=foot?s.criminals.filter(v=>v.encounter):q.actors.slice(0,2);
   for(const [i,v] of units.entries()){
     const other=units.filter(o=>o.team!==v.team&&o.active!==false&&!(o.hp<=0)).sort((a,b)=>distance(a,v)-distance(b,v))[0];
     if(!v.active&&!foot||!other)continue;
     if(!foot)N.move(g,v,pt(1560,1845+i*35),dt,125+i*5);
     if(age>11||!g.segmentClear(v,other,4)||distance(v,other)>410){v.wind=null;continue}
     if(foot){
       v.angle=Math.atan2(other.y-v.y,other.x-v.x);v.step+=dt*4;
       g.moveBody(v,0,dt*15*Math.sin(age*.95+v.id),12)
     }
     if(!(v.fireAt>s.time)){v.wind=s.time+.56;v.fireAt=s.time+2.8+i*.37;g.emit('cock')}
     if(v.wind&&s.time>=v.wind){
       MC.Combat.launch(g,v,other,v.team,v.id,foot?null:v.id);v.wind=null
     }
   }
   const target=units.find(v=>v.active!==false&&v.hp!==0);
   if(age>5&&target&&!q.called){
     q.called=true;
     const patrol=N.spawn(g,'street-police',1,pt(q.x+455,q.y),pi,'#658fac',{locked:true,occupied:true,directed:'street',livery:'patrol'});
     if(patrol){q.patrol=patrol;g.emit('dispatch')}
   }
   if(q.patrol&&target){
     const cop=q.patrol;
     N.move(g,cop,target,dt,177,100);
     if(distance(cop,target)<140||age>11){
       for(const v of units){v.wind=null;v.surrender=true}
       q.resolved=true
     }
   }
 }
 function run(g,q,dt){
   const s=g.s,t=q.age,[a,b,c]=q.actors;
   if(q.kind){
     if(q.resolved)return;
     if(q.kind==='pet'){
       const a=t*1.4;g.moveBody(q.person,dt*22*Math.cos(a),dt*22*Math.sin(a),7);q.person.angle=a;q.person.step=t*8
     }
     if(q.end){
       const c=g.currentCar();
       if(s.time>q.deadline||q.car&&q.car!==c?.id){g.msg('Anschluss verpasst');clear(g);return}
       if(distance(s.player,q.end)<91&&(q.kind==='race'||!c||c.speed<45))solve(g,q)
     }
     if(['crash','lights','crowd','cargo','weekend'].includes(q.kind)){
       for(const v of MC.Transit.nearby(s,q))if(v.traffic&&distance(q,v)<160)v.speed=Math.min(v.speed,36)
     }
     return
   }
   if(q.combat){if(!q.resolved)combat(g,q,dt);return}
   switch(q.id){
     case 'taxi':
       a.blink=1;if(t>2)N.move(g,a,pt(2780,821),dt,99);
       if(t<4){b.speed=0;b.handbrake=true}else N.move(g,b,pt(2610,798),dt,73);break;
     case 'ferry':
       for(const [i,v] of [a,b,c].entries())if(t>i*3.1)N.move(g,v,pt(2770+i*34,1510),dt,119-i*7);
       break;
     case 'tow':
       if(t<8)N.move(g,b,pt(a.x+96,a.y),dt,84);
       else{N.move(g,b,pt(2400,1880),dt,132);N.tow(g,a,b,dt)}
       break;
     case 'shunt':{
       const hold=q.wait>s.time||s.pedestrians.some(v=>!v.inside&&!v.down&&Math.abs(v.y-a.y)<46&&v.x<a.x&&a.x-v.x<160);
       q.hold=hold;a.speed=hold||t<2||a.x<7930?0:36;
       g.moveBody(a,-a.speed*dt,0,29);break
     }
     case 'fans':
       if(t>9)N.move(g,b,pt(3480,-625),dt,110);
       if(t>13)N.move(g,a,pt(3570,-625),dt,92);break;
     case 'rain':
       s.shower=t>1&&t<18&&distance(s.player,q)<925;
       N.move(g,a,pt(4860,1810),dt,74);N.move(g,b,pt(4960,1808),dt,95);break;
     case 'market':
       if(t<4||t>14)N.move(g,a,pt(t<4?976:1210,1120),dt,90);
       a.occupied=t<4||t>14;
       if(t>9&&!q.meow){q.meow=true;g.emit('voice',{who:'ted'});if(!s.talk)g.say('martin','Die leere Kiste schnurrt. Das ist neu.')}
       break;
     case 'tram':{
       const tram=s.oldTransit.tram;
       if(tram.blocked>.1||q.signal||t>12)q.go??=t+(q.signal?.1:2);
       if(q.signal)q.go=Math.min(q.go,t+.1);
       if(t>q.go){a.occupied=true;N.move(g,a,pt(800,300),dt,108)}
       else a.occupied=false;
       break
     }
   }
   for(const v of s.cars)if(v.traffic&&v.active&&distance(v,q)<145&&t<7)v.brakeAt=Math.max(v.brakeAt||0,.15)
 }
 function tick(g,dt){
   const s=g.s,q=s.street;
   if(!q){schedule(g);return}
   if(!available(s)||!suitable(g,q)||q.combat&&s.wanted){clear(g);return}
   q.age=s.time-q.at-q.warn;
   if((!q.end&&q.age>21)||q.resolved&&(q.kind?s.time-q.finished>1.8:q.age>14)||q.combat&&distance(s.player,q)>1450){clear(g);return}
   if(q.age<0||!q.end&&distance(s.player,q)>1540)return;
   if(!q.staged){
     if(!stage(g,q)){clear(g);return}
     q.staged=true
   }
   run(g,q,dt)
 }
 function draw(ctx,view,g){
   const s=g.s,q=s.street;if(!q||!view.visible(q.x,q.y,740))return;
   const [a,b]=q.actors,t=q.age;ctx.save();
   const person=(x,y,color='#e7bb55',angle=pi/2)=>view.person({x,y,color,angle,step:view.still?0:t*6});
   const badge=(x,y,text)=>N.badge(ctx,pt(x,y),text);
   if(!q.staged||t<3)badge(q.x,q.y-80,q.line);
   if(q.staged&&q.kind&&!q.end&&!q.resolved){
     const {x,y}=q.person,kind=q.kind;
     if(kind==='blackout'){ctx.fillStyle='#03091b99';ctx.fillRect(x-245,y-166,490,332)}
     if(kind==='pet')MC.Life.cat(ctx,q.person,view.still,'#df9854');
     else if(['item','cargo','delivery'].includes(kind))N.box(ctx,q.person);
     else{
       person(x,y,MC.Life.crews[q.group].color);
       if(kind==='pair'||kind==='crowd'||kind==='weekend')for(let i=0;i<(kind==='pair'?1:5);i++)person(x-44-i*22,y+Math.sin(i+t)*8,'#6aa6ad',0);
       if(kind==='repair'){
         ctx.strokeStyle='#101d22';ctx.lineWidth=4;
         for(const dx of [22,55]){ctx.beginPath();ctx.arc(x+dx,y+6,10,0,2*pi);ctx.stroke()}
         ctx.strokeStyle='#e6b445';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+22,y+6);
         for(const [dx,dy] of [[34,-9],[43,6],[22,6],[43,6],[52,-9],[55,6]])ctx.lineTo(x+dx,y+dy);
         ctx.stroke()
       }
       if(kind==='crash')for(let i=0;i<3;i++){ctx.fillStyle='#fe8745';ctx.fillRect(x-82+i*27,y+26,9,12)}
     }
     const action=kind==='beat'?(t%1.6<.8?'H · JETZT':'…'):kind==='horn'?'H · '+q.action:
       ['taxiRide','race'].includes(kind)?'Im Auto · '+q.action:'Zu Fuss · '+q.action;
     badge(x,y-32,action)
   }
   if(q.staged){
     if(q.id==='taxi'&&t<11){
       person(2565,842);
       ctx.strokeStyle='#f8cd79';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(2571,838);ctx.lineTo(2584+6*Math.sin(t*6),826);ctx.stroke();badge(2565,808,'TAXI!');
       if(t<3&&t%1<.5){ctx.fillStyle='#ffba2b';ctx.fillRect(a.x+18,a.y+15,14,6)}
     }
     if(q.id==='shunt'){person(7910,418);badge(7910,380,q.hold?'HALT':'← LANGSAM')}
     if(q.id==='tow'&&t<9)badge(a.x,a.y-46,'⚠  PANNE');
     if(q.id==='fans')for(let j=0;j<12;j++){
       const f=clamp((t-j*.28)/5,0,1),v=j%2?a:b;if(f===1)continue;
       person(3100+(v.x-3100)*f+j*4,-558-f*33,j%2?'#c85c40':'#62aaa1')
     }
     if(q.id==='rain'&&t<16)badge(4830,1790,'⚠ NASS');
     if(q.id==='market'&&t>2&&t<14){
       const jump=clamp((t-3)/1.3,0,1);
       N.box(ctx,pt(838,1110));if(t<10)N.box(ctx,pt(897,1102));
       if(t>4)person(967-64*Math.sin((t-4)*pi/10),1080);
       const x=780+58*jump,y=1087+16*jump-31*Math.sin(pi*jump);
       ctx.fillStyle='#3e3935';ctx.beginPath();ctx.arc(x,y,9,0,pi*2);ctx.fill();
       for(const j of [-1,1]){ctx.beginPath();ctx.moveTo(x,y-3);ctx.lineTo(x+9*j,y-14);ctx.lineTo(x+8*j,y);ctx.fill();ctx.fillStyle='#ffe981';ctx.fillRect(x+j*4-1,y-2,2,3);ctx.fillStyle='#3e3935'}
     }
     if(q.id==='tram'&&!a.occupied)person(706+84*clamp(t/6,0,1),483+46*clamp(t/6,0,1));
     if(q.patrol)badge(q.patrol.x,q.patrol.y-42,'POLIZEI');
     if(q.combat&&q.resolved)badge(q.x,q.y-60,'Einsatz beendet')
   }
   ctx.restore()
 }
 return {sites,context,available,schedule,init,clear,snapshot,tick,begin,horn,label,act,draw}
}
})(typeof window==='undefined'?module.exports:window);
