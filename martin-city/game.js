/* @MC:ENGINE — original, deterministic arcade city. No DOM or network. */
(function(root){
'use strict';
const MC=root.MC=root.MC||{};
if(typeof window==='undefined'){
 for(const file of ['combat','night','encounters','citylife','campaign','calls','career','errands'])Object.assign(root,require('./'+file+'.js'));
 root.installKit=require('./kit.js').installKit;
 root.installSpectacle=require('./spectacle.js').installSpectacle;
 root.installWork=require('./work.js').installWork;
 root.installTransit=require('./transit.js').installTransit;
 root.installRegion=require('./region.js').installRegion;
 root.installOutings=require('./outings.js').installOutings;
 root.installMetro=require('./metro.js').installMetro;
 root.installPursuit=require('./pursuit.js').installPursuit;
 root.installFlow=require('./flow.js').installFlow;
 root.installLayout=require('./layout.js').installLayout;
 MC.Driving=require('./driving.js').MC.Driving;
 MC.Voices=require('./voices.js').MC.Voices;
 MC.Altstadt=require('./altstadt.js');
 MC.City=require('./city.js');
 root.installDistrict=require('./district.js').installDistrict;
 root.installStreets=require('./streets.js').installStreets;
 root.installMartinExtras=require('./extra.js').installMartinExtras
}
const {Driving,City}=MC;
const C=MC.CONFIG=Object.freeze({worldWidth:9600,worldHeight:6400,walk:165,sprint:225,carSpeed:295,roadWidth:160,step:1/60});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const angleDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const mix=(a,b,t)=>a+(b-a)*t;
const models=[
 ['Bergfloh',306,6.3,4.3,53,31],['Zürisee 84',333,5.1,3.5,66,34],['Säntis Kombi',324,4.6,3.2,74,36],
 ['City-Taxi',340,5.5,3.8,68,34],['Lara GT',433,5.6,4.65,71,36],['Kurier 9',283,4.1,2.65,78,39],
 ['Alpina Pick-up',353,4.4,4,73,37],['Nachtbus',251,3.3,2.35,104,40],['Patrouille',310,4.8,3,69,35]
].map(([name,max,turn,acc,len,w],id)=>({id,name,max,turn,acc,len,w}));
const colors=['#ac8358','#5b797a','#8a5143','#cc9a44','#903f35','#b6b8a8','#4c6455','#7a4739','#cbd1c6'];
const Kit=MC.Kit=root.installKit(MC),gear=Kit.gear;
const places={
 loft:[1100,680,'Martin Lofts'],
 club:[1590,2000,'Dianas Club'],market:[794,1028,'Nachtmarkt'],shop:[508,646,'Kiosk 24'],garage:[2000,1285,'Laras Garage'],
 pier:[2800,2210,'Pier 9'],station:[2480,796,'Hauptbahnhof'],impound:[2550,355,'Polizeihof'],
 ally:[500,1700,'Lager 7'],taxi:[2032,654,'Taxistand'],phone:[1200,1090,'Telefonzelle'],
 case:[943,786,'Geldkoffer'],yard:[1730,1570,'Industriehof'],dock:[2350,1932,'Hafenwerk'],
 shelter:[400,1100,'Spital'],police:[2300,340,'Teds Wache'],office:[1580,279,'Börse 24'],fuel:[2864,1470,'Tankstelle'],hotel:[2902,753,'Bay Hotel'],
 factory:[7215,686,'Nassfutter AG'],cats:[210,1999,'Pfotenbund'],villa:[5690,1028,'Villa Seerose'],
 depot:[6980,171,'Lager 8'],marina:[8160,1980,'Bootssteg'],key:[295,827,'Schlüssel'],noodle:[1850,805,'Nudelbar']
};
const loc=k=>{const [x,y,label]=places[k];return{x,y,label,id:k}};
const jobs={delivery:['Kurierdienst','garage','dock',850],keys:['Dianas Schlüssel','phone','key',500],food:['Heisse Lieferung','noodle','club',650]};
const titles=['Fremde Schlüssel','Überfall im Nachtmarkt','Falsches Spiel','Nachtschicht','Radio stumm','Alle nach Pier 9'];
const book={
 car:[0,'Mit E in Laras Leihwagen einsteigen.',null,'martin','Lara hat mir den roten GT geliehen. Sogar mit beiden Spiegeln.'],
 pickup:[0,'Hol Diana vor dem Club ab.','club','diana','Martin, hol mich ab. Und bitte kein Firmenwagen.'],
 market:[1,'Fahr mit Diana zum Nachtmarkt.','market','diana','Ich hab einen einfachen Job. Also, einfach für mich.'],
 case:[1,'Hol den Geldkoffer im Hinterhof.','case','martin','Das Rollgitter ist zu. Wo kommt der Alarm her?'],
 escape:[1,'Bring Diana und den Koffer in einen Wagen.',null,'diana','Die Bande ist schon hier! Wir müssen weg!'],
 deliver:[1,'Bring den Koffer zum Treffpunkt.','garage','lara','Was ist in dem Koffer? Der miaut doch!'],
 call:[2,'Nimm den Anruf am Markt an.','phone','ted','Miau! Meine Vereinskasse! Alle verfügbaren Pfoten raus!'],
 classic:[2,'Übernimm den roten Oldtimer am Polizeihof.','impound','lara','Ein alter Zürisee. Fast so schön wie meiner.'],
 returnCar:[2,'Bring den Oldtimer zu Lara.','garage','lara','Ja, der ist es. Über 85 % Zustand gibt’s 180 Franken extra!'],
 contact:[2,'Hol Dianas Kontakt am Pier ab.','pier','diana','Er trägt einen grauen Mantel. Und Katzenhaare.'],
 train:[2,'Bring den Kontakt zum Bahnhof.','station','martin','Der letzte Zug fährt erst morgen früh …'],
 cab:[3,'Such ein City-Taxi am Taxistand.','taxi','martin','Jetzt fahre ich schon Nachtschicht.'],
 fare:[3,'Hol den letzten Fahrgast am Bahnhof ab.','station','diana','Rate mal, wer gerade ein Taxi bestellt hat.'],
 fareEnd:[3,'Fahr den Gast zu Lager 7.','ally','martin','Dich kenne ich doch vom Nachtmarkt!'],
 meet:[4,'Triff Lara im Industriehof.','yard','lara','Funk tot. Hinterm Depot steht jemand.'],
 rescue:[4,'Steig aus und lauf zu Lara.','yard','lara','Die Übergabe ist geplatzt. Martin, hier drüben!'],
 home:[4,'Lara zur Garage. Ohne Fahndung gibt es 200 CHF extra.','garage','lara','Die Karre klappert verdächtig. Fahr vorsichtig.'],
 episode:[5,'Folge dem Auftrag.',null,'martin','Weiter geht’s.'],
 last:[5,'Geh ans Telefon am Nachtmarkt.','phone','diana','Lara versucht seit einer Stunde, dich zu erreichen.'],
 finale:[5,'Erreiche mit der Vereinskasse Pier 9.','pier','ted','Hier spricht der Polizeichef. Die Kasse. Sofort.'],
 free:[6,'T für Aufträge · M für die Karte',null,'martin','Laras roter GT ist geliehen. Ted hat sich den Beifahrersitz schon reserviert.']
};
const district=p=>MC.Metro.district(p);
const copy=x=>JSON.parse(JSON.stringify(x));
function makeWorld(){
 const roads={vertical:[400,1200,2000,2800],horizontal:[360,1120,1880],width:160,
  passages:[
   {x:2000,y:797,length:800,width:104,label:'BAHNHOFPASSAGE',color:'#6a695d'},
   {x:1200,y:2325,length:1600,width:100,label:'HAFENPROMENADE',color:'#6a695d'}
  ]};
 const buildings=[];
 const building=(x,y,w,h,type,name,color)=>buildings.push({x,y,w,h,type,name,color});
 building(80,80,185,150,'shop','MINI MART','#6a695d');
 building(570,85,360,140,'apartments','WESTHOF','#6a695d');
 building(1390,80,380,145,'shop','VINYL & VIBES','#6a695d');
 building(2190,80,370,145,'police','TED POLICE','#6a695d');
 building(2950,95,180,145,'cafe','CAFFÈ','#6a695d');
 building(80,650,180,305,'apartments','SPITAL','#6a695d');
 building(550,540,245,210,'shop','KIOSK 24','#6a695d');
 building(820,540,230,215,'apartments','MARTIN LOFTS','#6a695d');
 building(600,820,450,150,'market','NACHTMARKT','#6a695d');
 building(1370,540,280,400,'apartments','ALPENHOF','#6a695d');
 building(1690,545,150,190,'cafe','NOODLE BAR','#6a695d');
 building(2180,540,450,195,'mall','HAUPTBAHNHOF','#6a695d');
 building(2190,862,200,103,'shop','HOT DOGS','#6a695d');
 building(2430,862,200,103,'apartments','PARK RESIDENCE','#6a695d');
 building(2950,570,180,365,'apartments','BAY HOTEL','#6a695d');
 building(80,1310,180,390,'market','LAGER 7','#6a695d');
 building(570,1315,220,165,'cafe','CAFÉ CHAOS','#6a695d');
 building(835,1305,220,400,'apartments','WESTTURM','#6a695d');
 building(565,1570,225,140,'shop','AUTO RADIO','#6a695d');
 building(1360,1300,470,180,'market','STADTDEPOT','#6a695d');
 building(1395,1560,260,150,'apartments','SOLAR HOUSE','#6a695d');
 building(2140,1190,460,220,'garage','LARAS GARAGE','#6a695d');
 building(2210,1505,410,215,'apartments','VISTA COURT','#6a695d');
 building(2950,1300,180,420,'market','HAFENLAGER','#6a695d');
 building(60,2050,210,255,'market','FISCH & SO','#6a695d');
 building(565,2085,455,210,'club','AFTER HOURS','#6a695d');
 building(1370,2090,470,173,'club','DIANAS CLUB','#6a695d');
 building(2180,2070,420,192,'market','HAFENWERK','#6a695d');
 building(2970,2070,170,255,'market','PIER 9','#6a695d');
 const garage={x:1920,y:1195,w:160,h:180,cx:2000,cy:1285,progress:0,active:false,repaired:false};
 const car=(id,x,y,angle,kind,color,traffic=false)=>({id,x,y,angle,kind,color,traffic,speed:0,health:100,stun:0,damageCooldown:0,active:true,route:[],routeIndex:0,path:[],pathTimer:0});
 const cars=[];
 function add(id,x,y,angle,type,traffic=false){
   const v=car(id,x,y,angle,type===8?'police':'civil',colors[type],traffic);
   Object.assign(v,{type,radius:type===7?32:26,occupied:traffic,brakeAt:0,owned:false});
   cars.push(v);return v;
 }
 const parking=[[400,500,4],[292,607,0],[510,815,2],[1110,920,1],[2140,795,6],[2000,1440,5],[2096,654,3],[2790,2000,7],[2460,1880,6],[1200,2090,3],[400,1530,5],[2800,670,2],[2000,260,0],[980,1860,1],[1550,1930,3],[3000,1110,0]];
 parking.forEach(([x,y,n],i)=>add('park-'+i,x,y,i%3?Math.PI/2:0,n));
 add('classic',2550,355,0,1).color='#9f4232';
 const police=Array.from({length:5},(_,i)=>{
   const v=add('unit-'+i,2400,360,0,8);v.chief=i===2;v.active=false;return v;
 });
 const loops=[];
 for(let x=400;x<2800;x+=800)for(let y=360;y<1880;y+=760)
   loops.push([[x+35,y+35],[x+765,y+35],[x+765,y+725],[x+35,y+725]]);
 loops.forEach((route,j)=>{
   for(let k=0;k<3;k++){
     const i=j*3+k,r=route.map(([x,y])=>({x,y})),a=r[k],b=r[k+1],v=add('traffic-'+i,mix(a.x,b.x,.25+j*.072),mix(a.y,b.y,.25+j*.072),Math.atan2(b.y-a.y,b.x-a.x),[1,2,3,0,6,5,7,2][i%8],true);
     v.route=r;v.routeIndex=k+1;v.speed=96;v.brakeAt=i%4;MC.Flow.start(v);
   }
 });
 const pedestrians=[];
 for(let i=0;i<60;i++){
   const x=roads.vertical[i%4]+(i%8<4?108:-108),y=130+(i*367)%2090;
   pedestrians.push({x,y,homeX:x,homeY:y,id:i,angle:0,step:i,scared:0,down:0,color:colors[i%8]});
 }
 const pickups=[[280,478,1],[317,719,'aid'],[541,1000,2],[918,762,'vest'],[1275,988,'ammo'],[2450,796,'cash'],[1990,1330,'aid'],[1900,570,1],[1170,1770,3],[2685,2000,'vest'],[2110,1930,2],[3020,1850,4],[391,1858,'aid'],[1890,1550,'ammo'],[2650,410,'aid'],[1260,2160,'cash'],[1490,760,'cash'],[480,2150,'ammo']].map(([x,y,kind])=>({x,y,kind,wait:0}));
 return {roads,buildings,garage,cars,police,pedestrians,pickups};
}
class Game{
 impact(c,amount,other){
   MC.Life.accident(this,c,other,amount)
 }
 cargoImpact(amount){
   MC.Campaign.impact(this,amount);
   MC.Calls.impact(this,amount)
 }
 nightImpact(c,amount,side){MC.Night.impact(this,c,amount,side)}
 get layout(){return MC.Layout}
 get barrier(){return MC.Pursuit.barrier}
 closed(c){return MC.Transit.closed(this.s,c)}
 constructor(){this.start();this.state.mode='menu'}
 start(free=false){
   const world=makeWorld();
   this.state={...world,mode:'playing',time:0,freePlay:free,mission:{phase:free?'free':'car'},passenger:null,
     player:{x:240,y:500,angle:0,inCar:null,anim:0,safe:0},camera:{x:240,y:500},health:100,armor:0,cash:0,
     events:[],ammo:gear.map(q=>q.id?-1:0),selected:0,cool:0,stats:{cars:0,jobs:0,distance:0},radio:1,
     weather:0,wanted:0,heat:0,pressure:0,rest:0,barriers:[],crew:[],action:null,entry:null,fx:[],skids:[],
     criminals:[],shots:[],job:null,branch:null,friend:null,garageSlot:null,route:null,goal:null,scene:null,
     alert:null,talk:null,finish:null,completed:[],escort:false,bag:false,callWait:0};
   for(const p of [...world.pedestrians,...world.pickups])if(!this.isClear(p.x,p.y,13))Object.assign(p,this.safePlace(p,13));
   this.phase(free?'free':'car');MC.Extra.init(this);City.init(this);MC.District.init(this);MC.Layout.init(this.s,true);MC.Metro.init(this);MC.Outings.init(this);MC.Transit.init(this);MC.Streets.reset(this);MC.Spectacle.init(this.s);MC.Night.init(this);MC.Life.init(this);this.save();return this.state;
 }
 get s(){return this.state}
 currentCar(){const s=this.s;return s.cars.find(v=>v.id===s.player.inCar)||null}
 focus(){return this.currentCar()||this.s.player}
 emit(type,data={}){if(this.s.events.length<100)this.s.events.push({type,...data})}
 drainEvents(){return this.s.events.splice(0)}
 say(who,text){this.s.talk={who,text,left:4.6};this.emit('voice',{who})}
 msg(text){this.s.alert={text,left:2.7}}
 // Save a plain snapshot. Police must share object identity with the corresponding cars after a restore.
 snapshot(retry=false){
   const {events,police,companion,cityNews,fx,skids,shots,wrecks,debris,broadcast,responses,rescue,pose,vault,serviceStop,banter,visual,spin,kick,spinAngle,aim,reticle,hornAt,priorityCar,priorityUntil,gunReport,gunQuiet,street,shower,radioLine,...data}=this.s;
   if(!retry&&this.nightCheckpoint&&data.night.active)data.nightRetry=this.nightCheckpoint;
   return copy(MC.Encounters.snapshot(data))
 }
 save(){
   if(this.s.freePlay){this.emit('freeSave');return}
   this.checkpoint=this.snapshot();this.emit('save')
 }
 restore(data=this.checkpoint){
   try{
     if(!data||!data.player||!MC.Outings.boatValid(data)||!MC.Extra.valid(data)||
        !MC.Life.valid(data)||!MC.Career.valid(data)||!MC.Campaign.valid(data)||
        !MC.Calls.valid(data)||!MC.Night.valid(data)||!Kit.valid(data)||!MC.Spectacle.valid(data)||
        !MC.District.valid(data)||!book[data.mission?.phase]||!Array.isArray(data.cars)||
        !Array.isArray(data.buildings)||!data.roads||!Array.isArray(data.pickups)||!data.stats||
        !Array.isArray(data.pedestrians)||!Array.isArray(data.ammo)||!Array.isArray(data.completed)||
        !Number.isFinite(data.cash)||!Number.isFinite(data.player.x)||!Number.isFinite(data.player.y)||
        !data.cars.every(c=>c&&models[c.type]&&Number.isFinite(c.x)&&Number.isFinite(c.y))||
        data.player.inCar&&!data.cars.some(v=>v.id===data.player.inCar)||
        data.mission.phase==='episode'&&!MC.Extra.episodes[data.episode?.index]?.[5][data.episode?.part]||
        data.work&&!MC.Work.valid(data)||data.contract&&!MC.Extra.services[data.contract.id])return false;
     // All migration hooks run on a private copy. Publish it only when every subsystem is ready.
     if(data.nightRetry&&(data.nightRetry.nightRetry||!data.night?.active||data.nightRetry.night?.active?.id!==data.night.active.id||
        !Object.create(Game.prototype).restore(data.nightRetry)))return false;
     const draft=Object.create(Game.prototype);
     const s=draft.state={...copy(data),mode:'playing',events:[],fx:[],skids:[],shots:[],debris:[]};
     delete s.nightRetry;s.police=s.cars.filter(v=>v.type===8);s.player.safe=3;s.health=Math.max(70,s.health);s.pressure=0;
     s.camera={x:s.player.x,y:s.player.y};s.entry=null;
     MC.Extra.init(draft,!data.edition);City.init(draft);MC.District.init(draft);MC.Layout.init(s);
     MC.Metro.init(draft);MC.Outings.init(draft);MC.Transit.init(draft);
     const air=s.chopper,feet=s.walkCops;MC.Streets.reset(draft);MC.Spectacle.init(s);
     if(Array.isArray(feet)&&feet.length===s.walkCops.length)s.walkCops=feet;
     if(air)s.chopper=air;
     if(!Kit.valid(s))return false;
     MC.Night.init(draft);MC.Life.init(draft);MC.Combat.equip(draft,true);
     this.checkpoint=copy(data);this.state=s;this.nightCheckpoint=s.night.active?copy(data.nightRetry||this.snapshot(true)):null
   }catch{return false}
   this.msg('Kontrollpunkt geladen');return true
 }
 fail(reason){
   const s=this.s;if(s.mode!=='playing')return;
   if(reason==='Festgenommen'&&s.player.inCar)this.exitCar(true);
   s.mode='failed';s.failure=reason;s.outro=0;this.emit('fail',{reason})
 }
 recover(confiscate=false){
   const s=this.s,reason=s.failure;
   if(!s.freePlay)this.restore();
   const parked=this.currentCar();if(parked)Driving.reset(parked);
   const r=this.s,spot=r.oldTown?{...MC.Altstadt.places.market,label:'Altstadt'}:loc(reason==='Festgenommen'?'police':'shelter');
   r.returnedFrom=reason;r.mode='playing';r.player.inCar=null;Object.assign(r.player,{x:spot.x,y:spot.y,safe:4});
   r.camera={x:spot.x,y:spot.y};r.health=100;r.armor=0;r.cash=Math.max(0,r.cash-100);
   if(confiscate&&reason==='Festgenommen'){
     r.ammo.fill(-1,1);r.selected=0;
     r.favorites.fill(null);r.recent.fill(null);
   }
   if(r.call)MC.Calls.abort(this,false);
   MC.Encounters.clear(this);r.cars=r.cars.filter(v=>v.directed!=='service');MC.Streets.reset(this);MC.Spectacle.init(r);r.wrecks=[];this.setWanted(0);r.criminals=[];if(r.contract)r.passenger=null;r.job=null;r.contract=null;r.outing=null;r.work=null;r.pin=null;r.shots=[];r.pressure=0;r.outro=0;r.failure=null;r.entry=null;r.player.stumble=0;
   this.msg(spot.label+' · Wieder auf den Beinen')
 }
 phase(phase,custom){
   const s=this.s,[num,objective,where,who,line]=book[phase];s.travelGoal=null;
   s.mission={phase,number:num+1,title:titles[num]||'Freie Fahrt',objective};
   s.goal=where?loc(where):null;
   if(phase==='last')s.mission.title='Kein Anschluss';
   if(phase==='finale')Object.assign(s.mission,{number:15});
   if(phase==='deliver'){s.goal=loc(s.branch);s.mission.objective='Bring die Kasse zu '+s.goal.label+'.'}
   if(phase==='classic')s.goal=loc('impound');
   this.say(who,custom||line);this.emit('mission');s.callWait=0;
 }
 pay(id,sum){
   const s=this.s;if(s.completed.includes(id))return;
   s.completed.push(id);s.cash+=sum;this.msg('Auftrag erledigt · +'+sum+' CHF');this.emit('payout')
 }
 finish(key){
   const s=this.s;s.finish=key;this.pay(15,key==='ted'?1800:2400);s.mode='won';s.passenger=null;
   this.setWanted(0);this.emit('win')
 }
 roam(){
   const s=this.s;s.freePlay=true;s.mode='playing';s.bag=false;s.criminals=[];s.shots=[];s.passenger=null;
   this.phase('free');this.save()
 }
 choose(key){
   const s=this.s;
   if(s.mode==='ending'&&['ted','diana'].includes(key)){this.finish(key);return}
   if(s.mode!=='choice'||!['garage','pier'].includes(key))return;
   s.mode='playing';s.branch=key;MC.Life.favour(s,key==='pier'?1:2);
   this.phase('deliver',key==='garage'?'Bei mir ist ein Stellplatz frei.':'Diana wartet auf ihren Anteil. Fahr zum Pier!');
   this.save()
 }
 gang(x,y){
   this.s.criminals=[[-144,18],[153,33],[-12,140],[50,-136]].map(([dx,dy],id)=>{
     const pos=this.safePlace({x:x+dx,y:y+dy},14);
     return {...pos,angle:0,step:0,id,enemy:true,color:'#854a42',hp:3,cool:1.6+id*.6}
   });
   this.emit('alarm')
 }
 // All objectives use a physical location, a vehicle condition or a deliberate choice.
 target(){
   const s=this.s,f=s.mission.phase;
   if(s.night.active)return MC.Night.target(this);
   if(s.call)return MC.Calls.target(this);
   if(s.street?.end)return s.street.end;
   if(s.pin?.city&&['pickup','cab','meet','free'].includes(f)&&!s.job&&!s.contract&&!s.work&&!s.outing&&!s.oldTown)return s.pin;
   if(s.pin?.night&&MC.Night.offers(s).includes(s.pin.index))return s.pin;
   if(s.boat)return MC.Outings.buoys[s.boat.leg];
   if(s.work)return MC.Work.target(s);
   if(s.oldTown||s.travelGoal)return MC.District.target(s);
   if(s.freePlay&&(s.outing||s.pin&&!s.job&&!s.contract))return MC.Outings.target(s);
   if(s.contract)return MC.Extra.jobTarget(this);
   if(f==='episode')return MC.Extra.episodeTarget(this);
   if(s.job?.id==='delivery'&&this.currentCar()?.type!==5){
     const van=s.cars.filter(c=>c.active&&!c.traffic&&c.type===5).sort((a,b)=>distance(a,s.player)-distance(b,s.player))[0];
     if(van)return {x:van.x,y:van.y,label:'Kurier 9'}
   }
   if(s.job)return loc(s.job.dest);
   if(f==='car'){
     const loan=s.cars.find(v=>v.id==='park-0'&&v.active);
     if(loan)return {x:loan.x,y:loan.y,label:'Lara GT · geliehen'}
   }
   if(f==='car'||f==='escape'||(f==='cab'&&![3,17].includes(this.currentCar()?.type))){
     const list=s.cars.filter(c=>c.type!==8&&c.active&&!c.traffic&&c.health>0&&(!s.passenger||models[c.type].seats!==1)&&(f!=='cab'||[3,17].includes(c.type)));
     const v=list.sort((a,b)=>distance(a,s.player)-distance(b,s.player))[0];
     if(v)return {x:v.x,y:v.y,label:f==='cab'?'Taxi':'Fahrzeug'}
   }
   if(f==='classic'||f==='returnCar'&&s.player.inCar!=='classic'){
     const v=s.cars.find(c=>c.id==='classic');return{x:v.x,y:v.y,label:'Oldtimer'}
   }
   if(['fare','fareEnd'].includes(f)&&![3,17].includes(this.currentCar()?.type)){
     const taxi=s.cars.find(v=>v.active&&!v.traffic&&[3,17].includes(v.type));
     return taxi?{x:taxi.x,y:taxi.y,label:'Taxi'}:loc('taxi')
   }
   return s.goal
 }
 updateStory(){
   const s=this.s,c=this.currentCar(),p=s.player,f=s.mission.phase;
   if(s.night.active){MC.Night.step(this);return}
   if(s.call){MC.Calls.step(this);return}
   if(s.oldTown){MC.District.tick(this);return}
   if(s.contract){MC.Extra.jobStep(this);return}
   if(f==='episode'){MC.Extra.episodeStep(this);return}
   if(s.job){
     const j=s.job,[name,,,pay]=jobs[j.id];
     if(distance(p,loc(j.dest))<86&&(!c||c.speed<88)){
       if(j.id==='keys'&&j.dest==='key'){j.dest='phone';this.msg('Schlüssel gefunden · zurück zum Markt');return}
       if(j.id==='delivery'&&c?.type!==5)return;
       (s.assets.runs??={})[j.id]=(s.assets.runs[j.id]||0)+1;
       s.cash+=pay;s.stats.jobs++;s.job=null;this.emit('payout');this.msg(name+' · +'+pay+' CHF');this.save();
     }
     return
   }
   if(s.freePlay)return;
   const at=(k,d=104)=>distance(p,loc(k))<d&&(!c||c.speed<100);
   if(c&&models[c.type].seats===1&&['pickup','contact','rescue'].includes(f)&&s.goal&&distance(p,s.goal)<100){
     this.msg('Du brauchst einen freien Sitz.');return
   }
   if(f==='pickup'&&c&&at('club')){
     s.passenger='diana';this.pay(1,200);MC.Life.favour(s,1);this.phase('market',c.type===7?'Hesch du grad die ganz Linie klaut? Zum Nachtmarkt!':null);this.save()
   }else if(f==='market'&&c&&at('market')){
     c.speed=0;s.scene={left:2.7,title:'Nachtmarkt',line:'Das Rollgitter fällt. Im Hof heult der Alarm.'};
     this.phase('case');this.setWanted(Math.max(s.wanted,1));this.emit('alarm');this.save()
   }else if(f==='case'&&!c&&at('case',48)){
     s.bag=true;this.phase('escape');this.gang(930,792);this.setWanted(Math.max(2,s.wanted));this.save()
   }else if(f==='escape'&&c){
     s.mode='choice'
   }else if(f==='deliver'&&c&&at(s.branch)){
     s.bag=false;s.passenger=null;s.criminals=[];s.shots=[];
     if(s.branch==='garage')s.garageSlot={id:c.id,type:c.type,color:c.color};
     this.pay(2,s.branch==='garage'?800:1350);this.phase('call');this.save()
   }else if((f==='call'||f==='last')&&at('phone',74)){
     if(f==='last'){MC.Extra.chapter(this);return}
     else if(s.branch==='garage'){
       const old=s.cars.find(v=>v.id==='classic');
       if(c!==old&&!this.provide(old,'classic',false)){this.msg('Polizeihof belegt · gleich nochmals versuchen');return}
       this.phase('classic')
     }else this.phase('contact');
     this.save()
   }else if(f==='classic'&&c?.id==='classic')this.phase('returnCar');
   else if(f==='contact'&&c&&at('pier')){s.passenger='gast';s.express=s.time;this.phase('train','26 Sekunden bis zum Express. Für den Nachtbus gibt es kein Trinkgeld.')}
   else if((f==='train'&&c&&at('station'))||(f==='returnCar'&&c?.id==='classic'&&at('garage'))){
     s.passenger=null;this.pay(3,900+(f==='returnCar'&&c.health>85?180:f==='train'&&s.time-s.express<26?160:0));this.phase('cab');this.save()
   }else if(f==='cab'&&[3,17].includes(c?.type))this.phase('fare');
   else if(f==='fare'&&[3,17].includes(c?.type)&&at('station')){s.passenger='gast';s.fareHealth=c.health;s.fareCar=c.id;this.phase('fareEnd','Lager 7. Ohne Kratzer gibt es Trinkgeld. Und ohne Fragen.')}
   else if(f==='fareEnd'&&[3,17].includes(c?.type)&&at('ally')){
     s.passenger=null;this.pay(4,650+(s.fareCar===c.id&&c.health>=s.fareHealth?120:0));this.phase('meet');this.save()
   }else if(f==='meet'&&at('yard')){
     this.phase('rescue');this.gang(1750,1590);this.setWanted(Math.max(2,s.wanted));this.save()
   }else if(f==='rescue'&&!c&&at('yard',56)){
     s.passenger='lara';this.phase('home');this.save()
   }
   else if(f==='home'&&c&&at('garage')){
     s.passenger=null;s.criminals=[];s.shots=[];MC.Life.favour(s,2);this.pay(5,1100+(s.wanted===0?200:0));this.phase('last');this.save()
   }else if(f==='finale'&&c&&at('pier'))s.mode='ending'
 }
 // @MC:COLLISION — circle vs solid buildings; separate axes preserve sliding.
 isClear(x,y,r=18){
  if(x-r<26||y-r<(this.s.oldTown?26:MC.Metro.minY+26)||x+r>(this.s.oldTown?1574:C.worldWidth-26)||y+r>(this.s.oldTown?1090:MC.Metro.maxY-26)||!this.s.oldTown&&MC.Metro.water(x,y,r))return false;
  return !MC.Layout.blocked(this.state.buildings,x,y,r);
 }
 moveBody(body,dx,dy,r=26){
  // Access to the steps is restricted to walkers, including during a dismount.
  if(body.kind&&body.type!=null&&!this.s.oldTown&&MC.Metro.steps.some(([x,y,w])=>body.x>x-80&&body.x<x+w+80&&Math.abs(body.y-y)<57))r=Math.max(20,r);
  let hit=false;
  if(this.isClear(body.x+dx,body.y,r))body.x+=dx;else hit=true;
  if(this.isClear(body.x,body.y+dy,r))body.y+=dy;else hit=true;
  return hit;
 }
 // @MC:NAVIGATION — police travel through the same street grid as the player.
 roadNodes(){const r=this.state.roads;return r.vertical.flatMap((x,ix)=>r.horizontal.map((y,iy)=>({x,y,ix,iy}))).concat(MC.Metro.nodes(this.s));}
 roadProjection(p){return MC.Layout.nearest(this.s,p,true)}
 roadPath(from,to){return MC.Layout.route(this,from,to)}
 segmentClear(a,b,r=28){const n=Math.ceil(distance(a,b)/35);for(let i=1;i<=n;i++){const t=i/n;if(!this.isClear(mix(a.x,b.x,t),mix(a.y,b.y,t),r))return false;}return true;}
 driveToward(c,point,dt,maxSpeed){
  const dx=point.x-c.x,dy=point.y-c.y,desired=Math.atan2(dy,dx),diff=angleDiff(desired,c.angle);
  c.angle+=clamp(diff,-3.8*dt,3.8*dt);const turn=Math.abs(diff);const desiredSpeed=maxSpeed*(turn>1.0?.26:turn>.45?.58:1);
  c.speed=mix(c.speed,desiredSpeed,Math.min(1,dt*5));const old={x:c.x,y:c.y};const hit=this.moveBody(c,Math.cos(c.angle)*c.speed*dt,Math.sin(c.angle)*c.speed*dt,c.radius||26);
  if(hit){c.speed*=.4;c.pathTimer=0;}
  return distance(old,c);
 }
 // Each patrol owns its officer, so checkpoints cannot duplicate a foot pursuit.
 doorPoint(v,side){
   const offset=side*(models[v.type].w/2+17);
   return {x:v.x-Math.sin(v.angle)*offset,y:v.y+Math.cos(v.angle)*offset}
 }
 footTarget(o){
   const car=this.currentCar();
   if(!car)return this.s.player;
   // A stopped vehicle is approached at an accessible side door.
   return [-1,1].map(side=>this.doorPoint(car,side))
     .filter(q=>this.isClear(q.x,q.y,10)&&this.segmentClear(q,car,6))
     .sort((a,b)=>distance(a,o)-distance(b,o))[0]||null
 }
 dismount(v){
   const sides=[-1,1].map(side=>({...this.doorPoint(v,side),side}))
     .filter(q=>this.isClear(q.x,q.y,11)&&this.segmentClear(v,q,10)&&
       !this.s.cars.some(c=>c!==v&&c.active&&distance(q,c)<c.radius+8))
     .sort((a,b)=>distance(a,this.s.player)-distance(b,this.s.player));
   if(!sides.length)return false;
   const q=sides[0];
   v.speed=0;v.path=[];v.pathTimer=0;
   v.officer={...q,phase:'exit',clock:0,angle:v.angle+q.side*Math.PI/2,step:0,
     color:'#335a82',uniform:true,chief:v.chief,trail:[]};
   this.emit('patrolDoor',{chief:v.chief});return true
 }
 updateOfficer(v,dt){
   const o=v.officer,p=this.s.player,car=this.currentCar();
   v.speed=0;o.clock+=dt;
   if(o.phase==='down')return;
   if(o.phase==='chase'&&!MC.Pursuit.sees(this,o,300)){o.phase='return';o.clock=0}
   const door=this.doorPoint(v,o.side);
   if(o.phase==='exit'||o.phase==='board'){
     const progress=clamp(o.clock/.62,0,1);
     const k=o.phase==='exit'?progress:1-progress;
     o.x=mix(v.x,door.x,k);o.y=mix(v.y,door.y,k);
     if(progress===1){
       if(o.phase==='board'){v.officer=null;v.pathTimer=0;return}
       o.phase='chase';o.clock=0
     }
     return
   }
   if(o.phase==='chase'){
     const last=o.trail.at(-1)||door;
     if(distance(o,last)>25&&o.trail.length<48)o.trail.push({x:o.x,y:o.y});
     if(o.trail.length>=48||distance(o,p)>320||distance(o,v)>440||car&&car.speed>115&&distance(o,p)>115||
        !this.segmentClear(o,p,9)&&distance(o,p)>70){
       o.phase='return';o.clock=0
     }
   }
   let dest;
   if(o.phase==='return'){
     while(o.trail.length&&distance(o,o.trail.at(-1))<9)o.trail.pop();
     dest=o.trail.at(-1)||door;
     if(!o.trail.length&&distance(o,door)<9){
       o.phase='board';o.clock=0;this.emit('patrolDoor');return
     }
   }else dest=this.footTarget(o);
   if(!dest){o.phase='return';o.clock=0;return}
   const d=distance(o,dest);
   o.angle=Math.atan2(dest.y-o.y,dest.x-o.x);
   const stride=Math.min(dt*(o.chief?177:153),d-(o.phase==='return'?0:car?3:19));
   // At the intended stopping distance a tiny rounding residue is not a blocked route.
   if(stride<.05){o.blocked=0;return}
   const start={x:o.x,y:o.y};
   this.moveBody(o,Math.cos(o.angle)*stride,Math.sin(o.angle)*stride,10);
   const moved=distance(start,o);
   o.step+=moved*.14;
   // A corner can catch the officer when a driver moves the parked patrol.
   o.blocked=moved<.05?(o.blocked||0)+dt:0;
   if(o.blocked>.45){
     if(o.phase==='return'){
       if(o.trail.length)o.trail.pop();
       else if(distance(o,v)<64&&this.segmentClear(o,v,8)){
         o.side=Math.sign((o.y-v.y)*Math.cos(v.angle)-(o.x-v.x)*Math.sin(v.angle))||1;
         o.phase='board';o.clock=0
       }
     }else{o.phase='return';o.clock=0}
     o.blocked=0
   }
 }
 patrol(v,focus,dt){
   if(v.out&&!v.officer){
     v.speed*=Math.exp(-4*dt);
     if(v.speed>1)this.moveBody(v,Math.cos(v.angle)*v.speed*dt,Math.sin(v.angle)*v.speed*dt,26);
     return
   }
   if(v.officer){this.updateOfficer(v,dt);return}
   const visible=MC.Pursuit.sees(this,v);
   if(!visible||v.unit===2&&distance(v,focus)>185)focus=MC.Pursuit.aim(this,v);
   if(!visible&&distance(v,focus)<64){v.speed=0;return}
   if(v.stun>0){v.speed*=Math.pow(.02,dt);return}
   const d=distance(v,focus);
   if(visible&&d<122&&(!this.currentCar()||focus.speed<58)&&this.segmentClear(v,focus,10)){
     v.speed=Math.max(0,v.speed-720*dt);
     const roll=Math.min(v.speed*dt,Math.max(0,d-69));
     this.moveBody(v,Math.cos(v.angle)*roll,Math.sin(v.angle)*roll,v.radius);
     if(!v.speed&&!this.dismount(v))v.angle+=dt*2;
     return
   }
   v.pathTimer-=dt;
   if(d<340&&this.segmentClear(v,focus,v.radius))this.driveToward(v,focus,dt,v.chief?270:250);
   else{
     if(v.pathTimer<=0||!v.path.length){v.path=this.roadPath(v,focus);v.pathTimer=1.15}
     while(v.path.length>1&&distance(v,v.path[0])<62)v.path.shift();
     if(v.path[0])this.driveToward(v,v.path[0],dt,v.chief?280:258)
   }
 }
 provide(c,preferred,owned){
   const b=MC.Layout.spare(this.s,c,preferred);if(!b)return false;
   Driving.repair(c);MC.Layout.park(c,b);
   Object.assign(c,{active:true,traffic:false,owned,occupied:false});
   return true
 }
 driveLane(c,dt){MC.Flow.drive(this,c,dt)}
 updateTraffic(dt){
  const s=this.state,focus=this.focus();MC.Transit.recover(this);MC.Transit.index(s);City.tick(this,dt);
  for(const c of s.cars){
   if(c.type!==8&&!!c.town!==!!s.oldTown)continue;
   c.damageCooldown=Math.max(0,c.damageCooldown-dt);c.stun=Math.max(0,c.stun-dt);
   if(c.disabledUntil&&s.time>=c.disabledUntil){
     delete c.disabledUntil;Driving.damage(this,c,1,'front')
   }
   if(!c.directed&&!c.active&&c.repair>0&&(c.repair-=dt)<=0){
     const assigned=s.oldTown||c.id==='classic'||models[c.type].tail?c.id:null;
     if(!this.provide(c,assigned,s.oldTown||!!c.purchased))c.repair=2
   }
   if(c.id===s.player.inCar||!c.active)continue;
   if(c.directed)continue;
   if(c.kind==='police'){
    this.patrol(c,focus,dt)
   }else if(c.traffic){if(c.detour&&MC.Transit.detour(this,c,dt))continue;
     if(c.trip!=null){
       if(distance(c,focus)>1620&&c.phase!=='wait'){
         c.elapsed=(c.elapsed||0)+dt;if(c.elapsed<.065)continue
       }
       MC.Transit.drive(this,c,c.elapsed||dt);c.elapsed=0
     }else if(c.line!=null)MC.Outings.drive(this,c,dt);else City.drive(this,c,dt)}
  }
 }


 safePlace(p,r=16){
   for(let d=0;d<420;d+=18)for(let j=0;j<16;j++){
     const x=p.x+Math.cos(j*Math.PI/8)*d,y=p.y+Math.sin(j*Math.PI/8)*d;
     if(this.isClear(x,y,r))return {x,y}
   }
   return {x:400,y:500}
 }
 nearestCar(){
   const p=this.s.player;
   return this.s.cars.filter(v=>!v.locked&&!v.disabledUntil&&v.type!==8&&v.active&&v.health>0&&distance(v,p)<87&&this.segmentClear(p,v,6))
    .sort((a,b)=>distance(a,p)-distance(b,p))[0]
 }
 enterCar(v){
   const s=this.s,p=s.player;
   if(!v||v.locked||v.disabledUntil||v.type===8||!v.active||p.inCar||v.health<=0||distance(v,p)>94||!this.segmentClear(p,v,5))return false;
   if(!MC.Night.fits(s,v)||s.passenger&&models[v.type].seats===1){this.msg('Kein Platz für eine zweite Person.');return false}
   if(v.speed>49){v.brakeAt=1.9;this.msg('Wagen hält an · nochmals einsteigen');return false}
   const side=Math.sign((p.y-v.y)*Math.cos(v.angle)-(p.x-v.x)*Math.sin(v.angle))||1;
   if(v.occupied){
     const pos=this.safePlace({x:v.x-Math.sin(v.angle)*42,y:v.y+Math.cos(v.angle)*42});
     s.pedestrians.push({...pos,id:100+s.stats.cars,homeX:pos.x,homeY:pos.y,color:'#9d7961',step:0,angle:0,scared:3,down:0,driver:true});
     this.emit('driver')
   }
   const unseen=s.wanted&&s.searching&&s.trace&&s.time-s.trace.at>.5;
   const legal=MC.Life.permitted(s,v);
   const witness=legal?null:MC.Life.report(this,'theft',v,v.occupied);
   if(unseen&&!witness)s.trace.disguise=v.id;
   if(s.passenger==='diana')this.say('diana',v.type===7?'Hesch du grad die ganz Linie klaut?':'Jetzt aber los, Martin!');
   Driving.reset(v);delete v.detour;delete v.bay;delete v.pull;delete v.trip;delete v.stop;delete v.phase;delete v.line;v.blink=0;s.pose=null;s.entry={id:v.id,side,at:s.time,fromX:p.x,fromY:p.y};Object.assign(v,{owned:true,traffic:false,occupied:false,speed:0,damageCooldown:1});
   Object.assign(p,{inCar:v.id,x:v.x,y:v.y,angle:v.angle,safe:1.15});
   MC.Combat.equip(this);s.stats.cars++;this.emit('enter');this.msg(models[v.type].name+(witness?' · '+witness:v.id==='park-0'?' · Laras Leihwagen':''));
   MC.Campaign.board(this,v);
   if(!s.oldTown&&!s.night.active&&s.mission.phase==='car'){this.phase('pickup');this.save()}
   return true
 }
 exitCar(force=false){
   const s=this.s,v=this.currentCar();if(!v)return false;
   if(!force&&v.speed>72){this.msg('Erst bremsen');return false}
   for(const d of [1,-1,0,2]){
     const a=v.angle+d*Math.PI/2,len=Math.abs(d)===1?44:models[v.type].len/2+23;
     const x=v.x+Math.cos(a)*len,y=v.y+Math.sin(a)*len;
     if(!this.isClear(x,y,14)||s.cars.some(q=>q.active&&q!==v&&Math.hypot(q.x-x,q.y-y)<29))continue;
     Object.assign(s.player,{x,y,inCar:null,safe:1});v.speed=0;Driving.reset(v);s.pose=null;s.entry={id:v.id,at:s.time,side:d||1,exit:true,fromX:v.x,fromY:v.y};MC.Combat.equip(this);this.emit('door');return true
   }
   if(force){Object.assign(s.player,this.safePlace(v),{inCar:null,safe:2});v.speed=0;MC.Combat.equip(this);return true}
   this.msg('Zu wenig Platz');return false
 }
 interact(){
   if(this.currentCar()){this.exitCar();return}
   const v=this.nearestCar();
   if(v){this.enterCar(v);return}
   this.msg('Zum Einsteigen näher an ein Fahrzeug gehen')
 }
 visit(){
   const s=this.s,p=s.player;
   if(p.inCar||s.night.active||s.call||s.outing||s.work)return;
   if(s.oldTown){this.msg('Näher an die Tür gehen');return}
   if(s.freePlay&&!s.job&&!s.contract){
     for(const [id,[name,start,dest]] of Object.entries(jobs))if(distance(p,loc(start))<100){
       s.travelGoal=null;s.job={id,dest};this.msg(id==='delivery'?'Kurier 9 steht südlich der Garage.':name);this.emit('mission');return
     }
   }
   if(s.garageSlot&&distance(p,loc('garage'))<100){
     const base=s.cars.find(c=>c.id===s.garageSlot.id);
     if(base?.id==='classic'&&['classic','returnCar'].includes(s.mission.phase)){
       this.msg('Der Oldtimer ist noch im Auftrag.');return
     }
     if(base){this.msg(this.provide(base,null,true)?'Lara hat deinen Wagen bereitgestellt.':'Alle Stellplätze sind besetzt.');return}
   }
   this.msg('Näher an die Tür gehen')
 }
 crime(n){
   const s=this.s;if(s.rest>0&&n<=s.wanted)return;
   this.setWanted(clamp(Math.max(n,s.wanted+1),1,5))
 }
 setWanted(n){MC.Pursuit.sync(this,clamp(n,0,5))}
 pressure(dt){
   const s=this.s,p=s.player,c=this.currentCar();s.rest=Math.max(0,s.rest-dt);
   if(!s.wanted){s.pressure=0;return}
   const nearby=s.walkCops.filter(o=>o.phase==='chase');
   const caught=!p.safe&&(!c||c.speed<22)&&(nearby.some(o=>{
     const q=this.footTarget(o);return q&&distance(o,q)<(c?15:32)&&this.segmentClear(o,q,8)
   })||s.police.some(v=>{
     const o=v.officer;
     if(!v.active||o?.phase!=='chase')return false;
     const target=this.footTarget(o);
     return target&&distance(o,target)<(c?15:32)&&this.segmentClear(o,target,8)
   }));
   s.pressure=caught?Math.min(3,s.pressure+dt):0;
   if(s.pressure>=3){this.fail('Festgenommen');return}
   MC.Pursuit.count(this,dt)
 }
 damage(amount,side='front',closing=0){
   const s=this.s,p=s.player,c=this.currentCar();
   if(p.safe||s.mode!=='playing')return;
   p.safe=.64;this.emit('collision',{closing});s.flash=.33;
   if(c){
     Driving.damage(this,c,amount,side)
   }else{
     p.stumble=.7;
     const shield=Math.min(s.armor,amount);s.armor-=shield;s.health-=amount-shield;
     if(s.health<=0)this.fail('Im Spital')
   }
 }
 updatePlayer(dt,i){
   const s=this.s,p=s.player,c=this.currentCar(),x=i.moveX||0,y=i.moveY||0,mag=Math.min(1,Math.hypot(x,y)),a=Math.atan2(y,x);
   const old={x:p.x,y:p.y};p.safe=Math.max(0,p.safe-dt);
   if(c){
     if(!c.disabledUntil)Driving.step(this,c,models[c.type],dt,i,models)
   }else{
     if(mag>.08){
       const speed=mag*(i.sprint?C.sprint:C.walk);
       this.moveBody(p,Math.cos(a)*dt*speed,Math.sin(a)*dt*speed,13);
       if(!s.oldTown&&MC.Streets.obstacles.some(o=>distance(o,p)<24&&distance(o,p)<distance(o,old)))Object.assign(p,old);
       p.anim+=dt*13;p.angle=a
     }

   }
   s.stats.distance+=distance(old,p)
 }
 collect(dt){
   const s=this.s,p=s.player;
   for(const q of s.pickups){
     if(q.wait>0){q.wait-=dt;continue}
     if(p.inCar||distance(q,p)>39){if(q.full)delete q.full;continue}
     const k=q.kind;let text;
     if(typeof k==='number'){
       text=Kit.pickup(this,q);if(!text)continue
     }else if(k==='cash'){s.cash+=150;text='+150 CHF'}
     else if(k==='vest'){if(s.armor===100)continue;s.armor=100;text='Schutzweste'}
     else if(k==='aid'){if(s.health>=100)continue;s.health=100;text='Erste Hilfe'}
     else{
       text=Kit.refill(s,q);if(!text)continue
     }
     q.wait=k==='cash'?105:42;this.emit('item',{kind:k});this.msg(text)
   }
 }
 select(id){
   const s=this.s;if(!Number.isInteger(id)||!Kit.compatible(s,id)||!(s.ammo[id]>=0))return false;
   if(s.player.inCar)s.driveGear=id;
   if(s.selected!==id){
     s.pose={kind:'switch',from:s.selected,id,started:s.time,duration:.34};
     s.selected=id;s.spin=0;if(id)s.recent[gear[id].group]=gear[id].code;
     this.emit('switch',{id})
   }
   return true
 }
 cycle(dir=1){
   const s=this.s;
   for(let n=1;n<=gear.length;n++){const id=(s.selected+gear.length+n*Math.sign(dir))%gear.length;if(Kit.available(s,id)&&this.select(id))return}
 }
 crowd(dt){
   const s=this.s,p=s.player,c=this.currentCar();
   for(const v of s.pedestrians){
     if(s.responses.length&&s.responses.some(q=>q.subject===v&&q.phase==='back'))continue;
     if(v.routine&&v.inside){MC.Life.walk(this,v,dt);continue}
     if(v.inside&&(v.shopUntil>s.time||v.local&&!v.scared&&s.time<(v.shopNext||0)))continue;
     if(v.down>0){
       v.down-=dt;if(v.down<=0)Object.assign(v,this.safePlace({x:v.homeX,y:v.homeY},13));continue
     }
     if(v.startle&&s.time>=v.startle.at){
       if(s.time-v.startle.at<2.5){
         v.scared=Math.max(v.scared||0,.15);v.recoil=Math.atan2(v.y-v.startle.y,v.x-v.startle.x)
       }else delete v.startle
     }
     const d=distance(p,v);
     if(v.watchUntil>s.time&&!v.scared&&d>55){v.angle=Math.atan2(p.y-v.y,p.x-v.x);continue}
     if(d<140&&(c?.speed>90||s.siren>0))v.scared=2;
     if(c&&d<25&&c.speed>120){this.fall(v);continue}
     if(v.routine&&!v.scared){
       if(d>1100){v.elapsed=(v.elapsed||0)+dt;if(v.elapsed<.23)continue}
       MC.Life.walk(this,v,v.elapsed||dt);v.elapsed=0;continue
     }
     if(v.local&&!v.scared){
       if(d>1350){v.elapsed=(v.elapsed||0)+dt;if(v.elapsed<.16)continue}
       MC.Transit.local(this,v,v.elapsed||dt);v.elapsed=0;continue
     }
     if(v.walkId!=null&&!v.scared&&MC.Outings.walk(this,v,dt)||City.walk(this,v,dt))continue;
     const phase=s.time*.5+v.id;
     v.scared=Math.max(0,v.scared-dt);
     const angle=v.scared?(v.startle&&s.time>=v.startle.at?v.recoil:Math.atan2(v.y-p.y,v.x-p.x)):Math.atan2(v.homeY+Math.sin(phase)*74-v.y,v.homeX+Math.cos(phase*.5)*21-v.x);
     const speed=v.scared?93:Math.sin(phase*1.46)>.53?0:26;
     v.angle=angle;v.step+=dt*speed*.13;
     this.moveBody(v,Math.cos(angle)*speed*dt,Math.sin(angle)*speed*dt,11)
   }
   s.pedestrians=s.pedestrians.filter(v=>!v.driver||v.scared>0||v.down>0)
 }
 fall(v){
   const s=this.s;if(v.down>0)return;v.down=16;MC.Streets.dispatch(this,'medic',v);s.siren=3;MC.Life.report(this,'crash',v);
   s.rescue={x:v.x,y:v.y,left:8};this.emit('alert')
 }
 arcade(dt,i){MC.Combat.tick(this,dt,i)}
 update(dt,i={}){
   const s=this.s;if(s.mode!=='playing')return;
   if(s.scene){s.banter=[];s.pose=null;s.spin=0;if((s.scene.left-=dt)<=0||i.interactPressed)s.scene=null;return}
   s.time+=dt;
   for(const k of ['alert','talk','rescue'])if(s[k]&&(s[k].left-=dt)<=0)s[k]=null;
   for(const k of ['siren','flash'])s[k]=Math.max(0,(s[k]||0)-dt);
   MC.Combat.track(s);const before=s.player.inCar;
   if(s.boat){
     MC.Outings.sail(this,dt,i);
     this.updateTraffic(dt);this.crowd(dt);MC.Transit.tick(this);MC.Streets.tick(this,dt);
     s.camera.x=mix(s.camera.x,s.player.x,dt*6);s.camera.y=mix(s.camera.y,s.player.y,dt*6);
     return
   }
   if(i.jump)MC.Streets.jump(this);
   if(s.serviceStop||s.vault)i={};
   if(i.interactPressed)this.interact();
   if(i.swap)this.cycle(i.swap);
   if(i.station){s.radio=(s.radio+1)%MC.Voices.stations.length;s.broadcast=null}
   if(!MC.Streets.advance(this)&&!s.serviceStop)this.updatePlayer(dt,i);
   this.updateTraffic(dt);this.crowd(dt);this.collect(dt);MC.Transit.tick(this);
   MC.Life.tick(this,dt);MC.Night.tick(this,dt);MC.Encounters.tick(this,dt);
   if(s.mode!=='playing')return;
   this.arcade(dt,before===s.player.inCar?i:{});if(s.mode!=='playing')return;
   MC.Streets.tick(this,dt);this.pressure(dt);if(s.mode!=='playing')return;
   MC.Extra.tick(this,dt);
   MC.Work.tick(this,dt);MC.Outings.tick(this,dt);this.updateStory();
   Driving.tick(this,dt,models);MC.Voices.tick(this,dt);
   for(const k of ['skids','fx'])s[k]=s[k].filter(v=>(v.life-=dt)>0);
   const c=this.currentCar(),a=this.focus(),look=s.aim&&c?24:0;
   // Look along actual tyre velocity. Compensate for follow lag, even during a slide.
   const lead=c?Math.min(172,c.speed*.46):0,course=c?.course??a.angle;
   s.camera.x=mix(s.camera.x,a.x+Math.cos(course)*lead+look*Math.cos(s.aim?.a||0),dt*5);
   s.camera.y=mix(s.camera.y,a.y+Math.sin(course)*lead+look*Math.sin(s.aim?.a||0),dt*5)
 }
}
Object.assign(MC,{Game,locations:Object.keys(places),models,gear,district,loc,jobs,titles,book,distance,clamp});
MC.Extra=root.installMartinExtras(MC);
MC.Region=root.installRegion(MC);MC.Metro=root.installMetro(MC);MC.Pursuit=root.installPursuit(MC);MC.Layout=root.installLayout(MC);MC.Outings=root.installOutings(MC);MC.Flow=root.installFlow(MC);MC.District=root.installDistrict(MC);MC.Streets=root.installStreets(MC);MC.Transit=root.installTransit(MC);MC.Work=root.installWork(MC);MC.Spectacle=root.installSpectacle(MC);
MC.Combat=root.installCombat(MC);MC.Night=root.installNight(MC);MC.Encounters=root.installEncounters(MC);
MC.Career=root.installCareer(MC);MC.Life=root.installCityLife(MC);MC.Errands=root.installErrands(MC);MC.Campaign=root.installCampaign(MC);MC.Calls=root.installCalls(MC);
})(typeof window==='undefined'?module.exports:window);
