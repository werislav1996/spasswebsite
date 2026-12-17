/* Persistent city changes, local witnesses and Ted. No extra crowds or dispatch slots. */
(function(root){
'use strict';
root.installCityLife=function(MC){
 const {distance,models}=MC;
 const groups=['Martins Burger AG','Dianas Netzwerk','Laras Ermittlungen','Teds Pfotenbund','Krokett & Co.'];
 const places=[
   ['Downtown',1200,920],['Bankenviertel',1600,490],['Rosenhang',1200,-1410],
   ['Hafen',2800,1880],['Flughafen',4930,-2890],['Zürichsee-Promenade',4370,2190],
   ['Clubmeile',1400,1880],['Nassfutter-Industriepark',7660,360],['Parkhaus West',938,1506],
   ['Laras Garage',2000,1285],['Martins Burger',794,1028],['Nudelbar',1850,805]
 ].map(([label,x,y])=>({label,x,y}));
 const hideouts=[
   [835,1458,220,96,'Parkhaus West'],[2140,1308,460,96,'Laras Garage'],
   [795,753,252,62,'Markthof'],[1360,1486,284,65,'Depothof'],[2200,1420,252,75,'Werkhof']
 ];
 const inside=(p,r)=>p.x>r[0]&&p.x<r[0]+r[2]&&p.y>r[1]&&p.y<r[1]+r[3];
 function shelter(s,p){return !s.oldTown&&hideouts.find(a=>inside(p,a))}
 function area(s){
   const p=s.player;
   if(s.oldTown)return p.y>890?'Altstadt · Seeufer':'Altstadt';
   if(p.y< -2400&&p.x>=3250&&p.x<6800)return 'Flughafen';
   if(p.x>=6400&&p.y>=-590&&p.y<1050)return p.x<8000?'Nassfutter-Industriepark':'Güterbahnhof';
   if(p.y>=1820&&p.x<1950)return 'Clubmeile';
   if(p.y>2000&&p.x>3150&&p.x<6400)return 'Zürichsee-Promenade';
   if(p.y>=0&&p.y<1040&&p.x>1300&&p.x<2020)return 'Bankenviertel';
   if(p.y>=0&&p.y<1220&&p.x<1300)return 'Downtown';
   return MC.district(p)
 }
 function valid(s){
   const a=s.assets?.cityLife;
   if(a==null)return true;
   return a.version===1&&Array.isArray(a.rep)&&a.rep.length===groups.length&&a.rep.every(Number.isInteger)&&
     Array.isArray(a.runs)&&a.runs.length===10&&a.runs.every(n=>Number.isInteger(n)&&n>=0)&&
     [null,'lara','diana'].includes(a.invoice)&&Number.isFinite(a.dividend)&&typeof a.ted==='boolean'
 }
 function favour(s,i,n=1){const a=s.assets.cityLife;a.rep[i]=MC.clamp(a.rep[i]+n,-5,20)}
 function init(g){
   const s=g.s,legacy=!s.assets.cityLife,m=s.oldTown?s.offmap:s;
   s.assets.cityLife??={version:1,rep:[0,0,0,0,0],runs:Array(10).fill(0),invoice:null,ted:true,dividend:s.time};
   for(const b of m.buildings){
     if(b.name==='WESTTURM')Object.assign(b,{name:'PARKHAUS WEST',style:'garage',pass:1506,height:49,color:'#406571'});
     if(b.name==='LARAS GARAGE')b.pass=1356;
     if(b.name==='ALPENHOF')Object.assign(b,{name:'PFOTENBANK',style:'tower',height:94,color:'#405a63'});
     if(b.name==='VINYL & VIBES')Object.assign(b,{name:'BÖRSE 24',style:'glass',height:69});
     if(b.name==='HAFENLAGER')Object.assign(b,{name:'SILO 09',style:'cargo'});
     if(b.name==='STADTDEPOT'&&!b.nightPass)b.secret=1342;
     if(b.name==='VISTA COURT')b.secret=1640;
     if(b.x>6430&&b.x<7950&&b.y> -510&&b.y<980&&b.region&&!b.name){
       b.style=b.x%2?'saw':'cargo';b.color=b.y%2?'#ad5538':'#4f7873';
       b.name=({7563:'DOSENWERK',7143:'NASSFUTTER AG',7526:'FILET 7',7034:'PORTION 24',7550:'KATZENKAI',6835:'SAUCEN AG',6968:'DAMPFKESSEL',6476:'RECYCLING',6918:'LAGER 8',6461:'FISCHÖL'})[b.x]||''
     }
   }
   for(const c of s.cars)if(c.traffic&&['traffic-8','traffic-15'].includes(c.id)){
     Object.assign(c,{beat:true,locked:true,livery:'patrol',color:'#ecede3'})
   }
   s.companion=null;
   if(s.episode&&s.episode.at==null)MC.Campaign.prepare(g);
   // Early 4.4 checkpoints recorded the loan as a theft on the exact boarding frame.
   if(legacy&&s.mission.phase==='pickup'&&s.stats.cars===1&&s.player.inCar==='park-0'&&s.wanted===1&&
      s.trace?.at===s.time&&!s.trace.confirmed&&!s.completed.length&&s.trace.vehicle===null&&!s.night.active)g.setWanted(0);
   if(!s.stats.cars&&!s.oldTown&&s.mission.phase==='car')s.mission.objective=MC.book.car[1]
 }
 function permitted(s,c){
   return c.owned||c.id==='park-0'||s.work?.car===c.id||s.call?.loan===c.id||
     !c.occupied&&(s.mission.phase==='cab'&&[3,17].includes(c.type)||s.mission.phase==='episode'&&MC.Extra.needs[MC.Extra.currentStep(s)[2]]?.includes(c.type))
 }
 function patrols(s){return s.cars.filter(c=>c.beat&&c.active)}
 function react(g,where,kind){
   const s=g.s;
   for(const v of s.pedestrians){
     if(v.inside||v.down||v.driver||distance(v,where)>222||!g.segmentClear(v,where,4))continue;
     if(v.id%3===0||distance(v,where)<58){v.scared=2.1;v.recoil=Math.atan2(v.y-where.y,v.x-where.x);continue}
     delete v.startle;v.watchUntil=s.time+3.6;v.comment=v.id%2?'● REC':({theft:'Das ist meiner!',crash:'144 ist unterwegs!',shot:'Runter!',bump:'Das wird teuer!'})[kind]
   }
 }
 function report(g,kind,where,driver=false){
   const s=g.s,range=kind==='shot'?310:185;
   const visible=(v,d)=>!v.inside&&!v.down&&!(v.out>s.time)&&distance(v,where)<d&&g.segmentClear(v,where,4);
   const police=s.walkCops.some(v=>visible(v,range+90))||s.cars.some(v=>v.active&&(v.beat||v.type===8)&&visible(v,range+96));
   const seen=driver||s.pedestrians.some(v=>visible(v,range));
   react(g,where,kind);
   if(!police&&!seen)return '';
   const why=police?'Streife vor Ort':driver?'Fahrer meldet Diebstahl':'Zeuge ruft die Polizei';
   if(!s.wanted||s.rest<=0){g.crime(kind==='crash'?2:1);g.msg(why)}
   return why
 }
 function accident(g,c,other){
   const s=g.s;
   if(other?.beat)report(g,'crash',c);
   else if(!(s.reactionUntil>s.time)){s.reactionUntil=s.time+2;react(g,c,'bump')}
   if(s.companion)startle(g,'Die Knautschzone sitzt auf meinem Platz!')
 }
 function startle(g,text){
   const s=g.s,t=s.companion;
   if(t.alert>s.time)return;
   t.alert=s.time+3;t.rest=0;g.emit('meow');
   if(!s.talk)g.say('ted',text)
 }
 function riding(s,c){
   return c&&s.assets.cityLife.ted&&!s.passenger&&!s.night.active&&!s.wanted&&!models[c.type].bike&&
     models[c.type].seats!==1&&(s.freePlay||s.episode?.index===7||s.episode?.index===8&&!s.episode.part)
 }
 function tick(g,dt){
   const s=g.s,c=g.currentCar();
   if(!riding(s,c)){s.companion=null;return}
   const t=s.companion??={rest:0,next:s.time+11,alert:0};
   t.rest=c.speed<154?t.rest+dt:0;
   if(c.speed>330&&!(t.fast>s.time)){startle(g,'MIAU! Ich habe neun Leben. Der GT hat eins.');t.fast=s.time+25}
   if(s.time>t.next&&c.speed>35&&c.speed<290){
     t.dash=s.time+2;t.next=s.time+18+Math.floor(s.time)%13
   }
   t.mode=t.alert>s.time?'alert':t.dash>s.time?'dash':t.rest>6?'sleep':'ride';
   if(!s.oldTown&&!(t.sniff>s.time)){
     t.sniff=s.time+.55;
     const i=MC.Extra.secrets.findIndex(([x,y],j)=>!s.assets.secrets.includes(j)&&Math.hypot(x-c.x,y-c.y)<157);
     if(i>=0&&i!==t.found){
       t.found=i;t.mark=s.time+8;g.emit('meow');
       if(!s.talk)g.say('ted','Da glitzert eine Pfote. Aussteigen. Ich bewache die Polster.')
     }
   }
 }
 function draw(ctx,view,g){
   const s=g.s,t=s.companion;
   if(t?.mark>s.time&&!s.oldTown){
     const [x,y]=MC.Extra.secrets[t.found];MC.Night.badge(ctx,{x,y:y-29},'TED ↓')
   }
   if(t?.mode==='sleep')MC.Night.badge(ctx,{x:s.player.x+29,y:s.player.y-27},'zZ');
   for(const v of s.pedestrians){
     if(v.inside||v.down||!view.visible(v.x,v.y,60))continue;
     if(v.watchUntil>s.time&&!v.scared){
       if(v.comment==='● REC'){ctx.fillStyle='#72edff';ctx.fillRect(v.x+9,v.y-8,6,10)}
       MC.Night.badge(ctx,{x:v.x,y:v.y-25},v.comment,'#f4ece1')
     }else if((v.role==='kiosk'||v.role==='crew')&&v.id%2===0&&(s.time+v.id)%29<3&&distance(s.player,v)<240){
       MC.Night.badge(ctx,{x:v.x,y:v.y-26},v.role==='kiosk'?'Noch einen Kaffee?':'Letzter Zug?')
     }
   }
 }
 return {area,groups,places,init,valid,favour,shelter,hideouts,permitted,patrols,report,accident,tick,draw}
}
})(typeof window==='undefined'?module.exports:window);
