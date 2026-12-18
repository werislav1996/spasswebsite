/* Additional objectives live inside the existing 6–14 checkpoints. Keep goal.id stable for older saves. */
(function(root){
'use strict';
root.installCampaign=function(MC){
 const {distance,loc,models,clamp}=MC;
 const parts=[{x:508,y:646,label:'Sicherung'},{x:510,y:760,label:'Keilriemen'}];
 const invoice=['Lara prüft die Bücher · stabile Verpackung','Diana bezahlt den Kai · spätere Fähre'];
 const near=(g,v,r)=>distance(g.s.player,v)<r;
 // The checkpoint already records both pickups. Derive the manifest from its
 // part so older saves and vehicle changes cannot lose or duplicate a rider.
 const shiftCrew=['Reto','Mia','Urs'];
 function passengers(e){return e?.index===4?shiftCrew.slice(0,[0,1,3][e.part]):[]}
 function valid(s){
   if(s.mission.phase!=='episode')return !s.cars.some(v=>v.directed==='episode');
   const e=s.episode;
   return ['deadline','quality','at','strain','found','repair','switchAt'].every(k=>e[k]==null||Number.isFinite(e[k]))&&
     (e.connection==null||e.index===4&&e.part>0&&['missed','bus'].includes(e.connection)&&s.time>e.deadline)&&
     (e.found==null||Number.isInteger(e.found)&&e.found>=0&&e.found<=2)&&
     (e.quality==null||e.quality>=0&&e.quality<=100)&&
     (!e.original||s.cars.some(v=>v.id===e.original))&&
     s.cars.filter(v=>v.directed==='episode').every(v=>e.index===8&&v.id==='ns-krokett')
 }
 function prepare(g,previous){
   const s=g.s,e=s.episode;if(!e)return;
   const {index:i,part:n}=e;
   if(n&&previous?.index===i)Object.assign(e,previous,{part:n});
   e.at=s.time;e.strain=0;
   if(i===0)e.found??=n?2:0;
   if(i===2&&n){e.quality??=100;e.station??=s.radio===2?3:2}
   if(i===4&&n&&!e.deadline){
     const earliest=s.time+(s.assets.cityLife.invoice==='diana'?55:39);
     // Departure is the closing edge of an actual boarding window.
     e.deadline=Math.ceil((earliest-3.625)/16)*16+3.625
   }
   if((i===5||i===7)&&n)e.quality??=100;
   if(i===7&&n===1)e.nextJam=s.time+2;
   if(i===8&&n===1){
     e.original??=s.player.inCar;
     const tail=MC.Night.spawn(g,'krokett',11,{x:1960,y:1875},Math.PI,'#ca5437',
       {directed:'episode',locked:true,occupied:true,rival:true,last:{x:s.player.x,y:s.player.y},seen:s.time});
     if(tail)g.emit('dispatch')
   }
 }
 function board(g,v){
   const e=g.s.episode;
   if(e?.index===8&&e.part===2&&v.id!==e.original){
     e.switched=true;g.say('diana','Die suchen noch unseren ersten Wagen. Die Kasse schnurrt übrigens.')
   }
 }
 function train(s){
   // The mail coach shuttles along the station loading platform, always within walking reach.
   return {x:2400+178*Math.sin((s.time-s.episode.at)*.58),y:785,label:'Postwagen · Gleis 3'}
 }
 function target(g){
   const s=g.s,e=s.episode,c=g.currentCar();
   if(e.index===0&&!e.part)return parts[e.found]||s.goal;
   if(e.index===1&&!e.part)return train(s);
   if(e.index===2&&e.part&&!e.second&&[3,17].includes(c?.type))return loc('station');
   if(e.index===6&&e.part===1&&e.witness)return {x:1710,y:785,label:'Serviette'};
   if(e.index===8&&e.part===2&&(!e.switched||!c||c.id===e.original)){
     const v=s.cars.filter(v=>v.active&&!v.locked&&!v.traffic&&v.type!==8&&v.id!==e.original&&models[v.type].seats!==1)
       .sort((a,b)=>distance(a,s.player)-distance(b,s.player))[0];
     if(v)return {x:v.x,y:v.y,label:'Fluchtwagen'}
   }
   return null
 }
 function task(g){
   const s=g.s,e=s.episode,{index:i,part:n}=e;
   if(i===0)return n?e.repair?'Montage · stillhalten':'Bei Lara halten und Teile einbauen':'Zu Fuss Teile bergen · '+e.found+'/2';
   if(i===1&&!n)return 'Zu Fuss neben den Postwagen · F für die Platte';
   if(i===2&&n)return (e.second?'Taxi zum Pier · ':'Zweiter Gast am Bahnhof · ')+(s.radio===e.station?'♪':'R → '+(e.station===2?'Nachtwelle':'Alpenfunk'))+' · Komfort '+Math.ceil(e.quality)+' %';
   if(i===3&&n&&!s.assets.cityLife.invoice)return 'F · Rechnung prüfen und Partei wählen';
   if(i===4&&e.connection==='missed')return 'F · Anschluss wählen · '+passengers(e).length+'/3 an Bord';
   if(i===4&&e.connection==='bus')return (n===1?'Bahnhof · zwei abholen':MC.Extra.needs.bus.includes(g.currentCar()?.type)?'Hafenwerk · anhalten':'Nachtbus oder Postauto holen')+' · '+passengers(e).length+'/3 · 700 CHF';
   if(i===4&&n)return (n===1?'Schicht am Bahnhof holen':near(g,s.goal,94)&&!MC.Altstadt.ferryOpen(s)?'An der Rampe warten':'Zum Pier · bei offener Rampe halten')+' · '+Math.ceil(e.deadline-s.time)+' s';
   if(i===5&&n)return 'Sanft zum Spital · Pulsreserve '+Math.ceil(e.quality)+' %';
   if(i===6)return ['Zu Fuss das Halsband suchen',e.witness?'Serviette unter der Bank prüfen':'An der Nudelbar Zeugin fragen','Ted am Revier herauslocken'][n];
   if(i===7&&n===1)return 'Glas zu Lager 7 · heil '+Math.ceil(e.quality)+' %';
   if(i===8&&n===2)return !e.switched||g.currentCar()?.id===e.original?'Anderes Auto nehmen · dann ans Telefon':'Mit dem Ersatzwagen zum Telefon';
   return s.mission.objective
 }
 function label(g){
   const s=g.s,e=s.episode,c=g.currentCar();if(!e||s.oldTown||s.scene)return '';
   const {index:i,part:n}=e;
   if(i===4&&e.connection==='missed')return 'Anschluss wählen';
   if(i===3&&n&&!s.assets.cityLife.invoice)return 'Rechnung prüfen';
   if(i===0&&!n&&!c&&parts[e.found]&&near(g,parts[e.found],49))return e.found?'Riemen ausbauen':'Sicherung nehmen';
   if(i===0&&n&&c&&near(g,s.goal,94)&&c.speed<15&&!e.repair)return 'Ersatzteile montieren';
   if(i===1&&!n&&!c&&near(g,train(s),70))return 'Plattenkiste fangen';
   if(i===6&&!c&&near(g,target(g)||s.goal,60))return ['Halsband untersuchen',e.witness?'Serviette lesen':'Zeugin befragen','Mit der Dose rascheln'][n];
   return ''
 }
 function act(g,choice){
   if(!label(g))return false;
   const s=g.s,e=s.episode,i=e.index;
   if(i===4){
     if(choice==='retry'){retry(g,'Noch eine Schicht. Diesmal schaffen wir die Fähre.');return true}
     if(choice!=='bus')return false;
     e.connection='bus';
     const [id,objective]=MC.Extra.currentStep(s);
     s.goal=loc(id);s.mission.objective=objective;s.travelGoal=null;
     g.say('diana','Der Nachtbus fährt direkt zum Hafenwerk. Ted übernimmt die Billettkontrolle.');
     g.save();return true
   }
   if(i===0&&!e.part){
     if(++e.found<parts.length){g.emit('item');g.say('lara','Die Sicherung passt. Der Riemen hängt südlich am Kiosk.');g.save();return true}
   }else if(i===0){e.repair=s.time+1.7;g.emit('repair');return true}
   if(i===3){
     if(!['lara','diana'].includes(choice))return false;
     s.assets.cityLife.invoice=choice;MC.Life.favour(s,choice==='lara'?2:1);MC.Life.favour(s,choice==='lara'?1:2,-1);
     g.say(choice,choice==='lara'?'Ich liefere dir später die gepolsterten Kisten.':'Der Kapitän schuldet mir 16 Sekunden. Frag nicht.');g.save();return true
   }
   if(i===6&&e.part===1&&!e.witness){
     e.witness=true;g.say('lara','Die Köchin hat ihn gesehen. Unter der Bank liegt seine Bestellung.');g.save();return true
   }
   e.done=true;MC.Extra.episodeStep(g);return true
 }
 function impact(g,amount){
   const e=g.s.episode;if(!e||!e.part||e.quality==null)return;
   if(e.index===7&&e.part===2)return;
   const padding=e.index===7&&g.s.assets.cityLife.invoice==='lara';
   e.quality=Math.max(0,e.quality-amount*(padding?1.25:2.6));
   if(e.index===2)g.say('martin','Der Gast hält jetzt den Türgriff. Mit beiden Pfoten.');
   else g.msg(e.index===5?'Puls steigt · ruhiger fahren!':'Glas klirrt!')
 }
 function retry(g,why){
   const s=g.s,i=s.episode.index;
   s.episode=null;s.passenger=null;MC.Extra.chapter(g,i);s.scene.line=why;g.say('lara',why);g.save()
 }
 function tick(g){
   const s=g.s,e=s.episode,c=g.currentCar(),{index:i,part:n}=e;
   if(i===0&&e.repair){
     if(!c||c.speed>18||!near(g,s.goal,94)){delete e.repair;g.msg('Montage unterbrochen')}
     else if(s.time>=e.repair){MC.Driving.repair(c);e.done=true;g.emit('repair')}
   }
   if(i===4&&n&&s.time>e.deadline&&e.connection!=='bus'){
     if(!e.connection){
       e.connection='missed';g.say('diana','Fähre weg. Der Nachtbus fährt noch. Was machen wir?');g.save()
     }
     return false
   }
   const dt=clamp(s.time-(e.last??s.time),0,.15);e.last=s.time;
   if(n&&[2,5,7].includes(i)&&!(i===7&&n===2)){
     if(c){
       const rough=(c.slip>.46?12:0)+(c.speed>(i===5?240:305)?4:0);
       e.quality=Math.max(0,e.quality-dt*rough);
       if(i===2){
         if(!e.second&&[3,17].includes(c.type)&&near(g,loc('station'),92)&&c.speed<45){
           e.second=true;g.say('diana','Mein Onkel schläft im Taxi ein. Über 80 km/h singt er. Du bist gewarnt.');g.save()
         }
         if(e.second&&c.speed>223){
           e.quality=Math.max(0,e.quality-dt*6);
           if(!e.sang){e.sang=true;g.say('martin','Er singt tatsächlich. Und jetzt verlangt er Gage.')}
         }
         if(s.radio===e.station){
           e.music=(e.music||0)+dt;
           if(e.music>1&&!e.thanked){e.thanked=true;g.say('diana','Der Herr am Fenster nickt zum Takt. Oder du hast wieder einen Randstein erwischt.')}
         }
         if(!e.warned&&e.quality<74){e.warned=true;g.say('martin','Er verlangt jetzt einen Fensterplatz. Ausserhalb des Taxis.')}
       }
       if(i===7&&s.time>=e.nextJam){
         e.nextJam=s.time+3.3;
         for(const v of MC.Transit.nearby(s,c))if(v.active&&v.traffic&&distance(c,v)<295&&v.speed>36){
           v.brakeAt=1.4;v.beep=s.time+.65;g.emit('trafficHorn');break
         }
       }
     }
     if(!e.quality&&i!==2){retry(g,i===5?'Patient stabilisiert. Erneut am Hafen aufnehmen.':'Bruchglas. Lara packt eine neue Lieferung.');return false}
   }
   if(i===8&&n){
     const v=s.cars.find(v=>v.directed==='episode');
     if(v)MC.Night.chase(g,v,g.focus(),dt,false,n===1?185:238)
   }
   return true
 }
 function ready(g){
   const s=g.s,e=s.episode,c=g.currentCar(),{index:i,part:n}=e;
   if(i===0||i===1&&!n||i===6)return e.done;
   if(i===2&&n&&!e.second||i===3&&n&&!s.assets.cityLife.invoice||i===4&&n===2&&e.connection!=='bus'&&!MC.Altstadt.ferryOpen(s))return false;
   if(i===8&&n===2&&(!e.switched||c?.id===e.original))return false;
   const kind=MC.Extra.currentStep(s)[2];
   return near(g,s.goal,kind==='foot'?52:94)&&(!c||c.speed<(i===4||i===5||i===7?42:88))
 }
 function finish(g){
   const s=g.s,e=s.episode;
   MC.Life.favour(s,[2,1,3,0,1,2,3,0,3][e.index]);
   if(e.index===4&&e.connection==='bus')return 700-MC.Extra.episodes[4][3];
   if(e.index===2)return Math.round(e.quality*(e.music>1?2:1));
   if(e.index===5||e.index===7)return Math.round(e.quality*2);
   if(e.index===8)s.cars=s.cars.filter(v=>v.directed!=='episode');
   return 0
 }
 function draw(ctx,view,g){
   const s=g.s,e=s.episode;if(!e||s.oldTown)return;
   if(e.index===1&&!e.part&&view.visible(2400,785,470)){
     const p=train(s);
     ctx.save();ctx.fillStyle='#43464b';ctx.fillRect(2170,742,462,26);
     for(let j=2170;j<2630;j+=10){ctx.fillStyle='#897867';ctx.fillRect(j,743,4,23)}
     for(const y of [747,763]){ctx.fillStyle='#aab5b3';ctx.fillRect(2170,y,462,2)}
     for(let j=-1;j<=1;j++){
       const x=p.x+j*80;ctx.fillStyle='#182832';ctx.fillRect(x-39,738,78,32);
       ctx.fillStyle=j?'#b34334':'#dea24a';ctx.fillRect(x-37,740,74,25);
       ctx.fillStyle='#e7d8c0';ctx.fillRect(x-36,743,72,5);
       for(let k=-30;k<=28;k+=14){ctx.fillStyle='#32495b';ctx.fillRect(x+k,750,10,8)}
     }
     MC.Night.box(ctx,{x:p.x,y:765});ctx.restore()
   }
   if(e.index===0&&!e.part&&parts[e.found])MC.Night.box(ctx,parts[e.found]);
   if(e.index===6&&e.part===2){
     const q=s.goal;view.person({x:q.x+24,y:q.y-15,chief:true,angle:2.2,step:0,color:'#36597c'});
     MC.Night.badge(ctx,{x:q.x+24,y:q.y-50},'Miau?')
   }
   if(e.index===6&&e.part===1&&!e.witness)view.person({...s.goal,angle:1.4,step:0,color:'#dcad66'});
   if(e.index===4&&e.part&&!e.connection&&view.visible(2800,2240,400))MC.Night.badge(ctx,{x:2800,y:2260},'ABFAHRT · '+Math.ceil(e.deadline-s.time)+' s')
 }
 return {invoice,passengers,valid,prepare,board,target,task,label,act,impact,tick,ready,finish,draw}
}
})(typeof window==='undefined'?module.exports:window);
