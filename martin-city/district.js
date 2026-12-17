/* Two independent street grids. The player, ownership ledger and story continue across both. */
(function(root){
'use strict';
root.installDistrict=function(MC){
 const A=MC.Altstadt,{distance,Driving}=MC;
 const tours=[
  {id:'tram',title:'Die letzte Tram',who:'diana',pay:560,route:['tramWest','tramEast'],
   lines:['Der Chauffeur hat mich gesehen. Er hat sogar gewinkt. Hol mich am Markt ab!','Durch die Arkaden zur Osthaltestelle. Dort erwischen wir ihn nochmals.'],
   tasks:['Triff Diana zu Fuss bei Tram · Markt.','Begleite Diana zu den Arkaden. Warte zu Fuss auf die offenen Tramtüren.']},
  {id:'lack',title:'Lack am See',who:'lara',pay:780,route:['classic','exhibition'],
   lines:['Mein Rigi 61 soll heute an die Seepromenade. Schlüssel steckt, Lack ist frisch.','Der Markt sperrt die Gasse. Nimm die breite Strasse im Osten und park am See.'],
   tasks:['Steig in Laras roten Rigi 61.','Über die östliche Umfahrung zur Oldtimerschau. Halt am Ziel an.']},
  {id:'wimpel',title:'Teds Sonntag',who:'ted',pay:640,route:['fountain','promenade','ferry'],
   lines:['Ohne Vereinswimpel kein Gruppenfoto. Am Brunnen hing er noch!','Ein roter Faden. Und nasse Pfotenabdrücke Richtung Promenade.','Ein Matrose hat ihn aufgehängt. Schau am Anleger nach!'],
   tasks:['Untersuche den Brunnen zu Fuss.','Folge den Pfoten zur Seepromenade.','Hol den Wimpel zu Fuss an der Fähre.']}
 ];
 const definition=s=>tours.find(v=>v.id===s.tour?.id);
 const classic=s=>s.cars.find(v=>v.id==='town-classic');
 const open=s=>s.freePlay||s.completed.includes(2);
 const townKeys=['roads','buildings','pedestrians','pickups'];
 function valid(s){
   if(!s||s.oldTown!=null&&typeof s.oldTown!=='boolean'||!Array.isArray(s.ammo)||![5,9,MC.gear.length].includes(s.ammo.length)||!s.ammo.every(n=>Number.isInteger(n)&&n>=-1)||
      !Number.isInteger(s.selected)||!(s.ammo[s.selected]>=0))return false;
   if(s.assets?.tours!==undefined&&(!Array.isArray(s.assets.tours)||s.assets.tours.some((id,i)=>tours[i]?.id!==id)))return false;
   if(s.travelGoal&&!A.gates.some(g=>g.id===s.travelGoal))return false;
   if(s.oldTown||s.offmap){
     const other=s.offmap;
     if(!other||!classic(s))return false;
     for(const map of [s,other]){
       if(!['vertical','horizontal'].every(k=>Array.isArray(map.roads?.[k])&&map.roads[k].length&&map.roads[k].every(Number.isFinite))||
          !Array.isArray(map.roads.passages))return false;
       if(!['buildings','pedestrians','pickups'].every(k=>Array.isArray(map[k])&&map[k].every(v=>Number.isFinite(v?.x)&&Number.isFinite(v.y))))return false
     }
     if(s.cars.some(v=>v.active&&v.type!==8&&!!v.town!==!!s.oldTown))return false
   }
   return !s.tour||!!(s.oldTown&&definition(s)?.route[s.tour.part]&&Number.isInteger(s.tour.part)&&s.tour.id===tours[s.assets?.tours?.length]?.id)
 }
 function init(game){
   const s=game.s;s.oldTown=!!s.oldTown;s.assets.tours??=[];
   if(s.oldTown)A.initTransit(s);
   MC.Kit.init(s);
   const pickups=s.oldTown?s.offmap.pickups:s.pickups;
   for(const [x,y,kind] of [[482,555,5],[2307,523,6],[1774,1600,7],[1450,1980,8]]){
     if(!pickups.some(v=>v.kind===kind))pickups.push({x,y,kind,wait:0})
   }
 }
 function fleet(s){
   for(const [id,type] of [['classic',19],['post',20],['rally',11],['bike',10]]){
     const model=MC.models[type],{x,y,angle}=MC.Layout.byID.get('town-'+id);
     s.cars.push({id:'town-'+id,type,kind:'civil',x,y,color:model.color,town:true,active:false,away:true,angle,bay:'town-'+id,
       radius:model.bike?13:model.len>=90?31:26,speed:0,health:100,stun:0,damageCooldown:0,traffic:false,occupied:false,
       owned:true,path:[],pathTimer:0,route:[],routeIndex:0,brakeAt:0})
   }
 }
 const gate=s=>A.gates.find(g=>distance(s.player,s.oldTown?g.old:g.main)<88);
 function locked(s){
   if(!open(s))return 'Nach der Übergabe am Nachtmarkt verfügbar.';
   if(s.wanted&&gate(s)?.id==='ferry')return 'Die Fähre wartet bis nach der Fahndung.';
   if(s.serviceStop||s.vault)return 'Einen Moment bitte.';
   if(['classic','returnCar'].includes(s.mission.phase))return 'Bring zuerst den Oldtimer zurück.';
   if(s.tour)return 'Schliess den Ausflug ab oder beende ihn im Pausenmenü.';
   if(s.call||s.night?.active||s.work||s.outing||s.job||s.contract||s.passenger||s.bag||s.criminals.length||s.stunt)return 'Schliesse zuerst den laufenden Auftrag ab.';
   return ''
 }
 function label(s){
   const g=gate(s);
   if(g){
     if(g.id==='ferry'&&!A.ferryOpen(s)){
       const t=A.ferry(s.time,s.oldTown).phase;
       return 'Fähre · in '+Math.ceil(((32.75-t)%32)/2)+' s'
     }
     return g.label+' → '+(s.oldTown?'City':'Altstadt')
   }
   if(s.oldTown&&!s.tour&&tours[s.assets.tours.length]&&distance(s.player,A.places.market)<85)return tours[s.assets.tours.length].title;
   return ''
 }
 function cross(game){
   const s=game.s,g=gate(s),car=game.currentCar(),reason=locked(s);
   if(car&&MC.models[car.type].tail){game.msg("Gespann zu lang · steige aus und nimm die Fähre zu Fuss.");return false}
   if(!g||reason||car?.speed>45||g.id==='ferry'&&!A.ferryOpen(s)){
     game.msg(reason|| (car?.speed>45?'Bitte anhalten':'Warte, bis die Rampe offen ist.'));return false
   }
   MC.Encounters.clear(game);
   if(!s.offmap){s.offmap=A.world();fleet(s)}
   const dest=s.oldTown?g.main:g.old,angle=g.id==='ferry'?-Math.PI/2:s.oldTown?0:Math.PI;
   const point=MC.Layout.arrival(s,car,dest,angle);
   if(!point){game.msg('Ausfahrt belegt · versuche einen anderen Übergang.');return false}
   for(const k of townKeys)[s[k],s.offmap[k]]=[s.offmap[k],s[k]];
   s.oldTown=!s.oldTown;
   if(s.oldTown)A.initTransit(s);
   for(const v of s.cars){
     if(v===car){v.town=s.oldTown;continue}
     if(v.type===8)continue;
     if(!!v.town===s.oldTown){v.active=!!v.away;delete v.away}
     else{v.away=v.active;v.active=false}
   }
   if(car){Object.assign(car,point,{angle});Driving.reset(car)}
   Object.assign(s.player,point,{angle,safe:2});s.camera={...point};
   s.shots=[];s.skids=[];s.fx=[];s.wrecks=[];s.entry=null;s.talk=null;s.pin=null;s.travelGoal=null;
   MC.Streets.reset(game);MC.Spectacle.init(s);MC.Pursuit.transfer(game);
   if(s.oldTown&&!s.assets.visited){
     s.assets.visited=true;s.scene={town:true,who:'martin',title:'Altstadt',left:3.5,line:'Zum Markt geht’s unter den Arkaden durch. Diana wartet dort schon.'}
   }
   game.msg(g.label+' · '+(s.oldTown?'Altstadt':'Martin City'));game.emit('mission');game.save();return true
 }
 function begin(game){
   const s=game.s,t=tours[s.assets.tours.length];
   if(!s.oldTown||!t)return false;
   const reason=locked(s);if(reason){game.msg(reason);return false}
   if(t.id==='lack'){
     const v=classic(s);
     if(v===game.currentCar())game.exitCar(true);
     if(s.player.inCar===v.id)return false;
     const slot=MC.Layout.spare(s,v,'town-classic');
     if(!slot){game.msg('Bitte den Oldtimerplatz freimachen.');return false}
     Driving.repair(v);MC.Layout.park(v,slot);Object.assign(v,{active:true,owned:true})
   }
   s.tour={id:t.id,part:0};s.scene={town:true,title:t.title,who:t.who,line:t.lines[0],left:4};
   s.talk=null;game.emit('mission');game.save();return true
 }
 function stop(game){
   const s=game.s;if(!s.tour)return;
   s.tour=null;s.passenger=null;s.scene=null;s.talk=null;game.save()
 }
 function target(s){
   if(!s.oldTown){
     const gate=A.gates.find(g=>g.id===s.travelGoal);
     return gate?{...gate.main,label:gate.label}:null
   }
   const t=definition(s);
   if(!t)return s.assets.tours.length<tours.length?A.places.market:{...A.gates[1].old,label:'Zurück zur City'};
   if(t.id==='lack'&&s.player.inCar!=='town-classic'){
     const v=classic(s);return v.active?{x:v.x,y:v.y,label:'Rigi 61'}:A.places.classic
   }
   return A.places[t.route[s.tour.part]]
 }
 function objective(s){
   if(!s.oldTown)return 'Am Übergang anhalten und F drücken.';
   const t=definition(s);
   if(t?.id==='tram'&&s.tour.part&&distance(s.player,A.places.tramEast)<65){
     if(s.player.inCar)return 'Steig mit Diana an der Haltestelle aus.';
     if(s.oldTransit?.tram.blocked>.5)return 'Gleis blockiert. Schaffe Platz für die Tram.';
     return 'Warte bei Diana. Die nächste Tram zählt auch.'
   }
   if(t?.id==='lack'&&!classic(s).active)return 'Lara bringt einen Ersatz zur Abholung.';
   if(t?.id==='lack'&&s.player.inCar!=='town-classic')return t.tasks[0];
   return t?t.tasks[s.tour.part]:s.assets.tours.length<3?'F am Markt startet den nächsten Ausflug.':'Über beide Brücken oder die Fähre zurück in die City.'
 }
 function tick(game){
   const s=game.s,t=definition(s),c=game.currentCar();
   if(!t||s.wanted)return;
   const {part}=s.tour;
   if(t.id==='lack'){
     if(c!==classic(s)||part&&(distance(c,A.places.exhibition)>66||c.speed>28))return
   }else if(c||distance(s.player,target(s))>51)return;
   if(t.id==='tram'){
     if(!part)s.passenger='diana';else if(!A.tramOpen(s,'tramEast'))return
   }
   if(part+1<t.route.length){
     s.tour.part++;game.say(t.who,t.lines[part+1]);game.emit('mission')
   }else{
     s.passenger=null;s.tour=null;
     if(s.assets.tours.includes(t.id))return;
     s.assets.tours.push(t.id);s.cash+=t.pay;game.emit('payout');game.msg(t.title+' · +'+t.pay+' CHF');
     game.say(t.who,({tram:'Diesmal winke ich. Bis später, Martin!',lack:'Erster Preis für den Lack. Zweiter für dein Parkieren.',wimpel:'Gruppenfoto gerettet. Jetzt fehlt nur noch die Gruppe.'})[t.id])
   }
   game.save()
 }
 return {init,valid,tours,definition,gate,open,locked,label,cross,begin,stop,target,objective,tick}
};
})(typeof window==='undefined'?module.exports:window);
