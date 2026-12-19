/* Telephone jobs may suspend a quiet chapter. No job replaces the story or its passenger. */
(function(root){
'use strict';
root.installCalls=function(MC){
 const {loc,distance,models,clamp}=MC;
 const pt=(x,y,label)=>({x,y,label});
 const jobs=[
   ['Doppelt gewendet','martin',620,'Drei Patties am Markt im grünen Bereich wenden. Dann heiss an die Nachtschicht liefern.'],
   ['Minus achtzehn','martin',870,'Nimm den Glacewagen. Der Kompressor spinnt. Schalte ihn um und halte die Sauce zwischen −30 und −5 °C.'],
   ['Tonprobe','diana',740,'Der Club hat den Bass verloren. Hupe im leuchtenden Takt vor dem Eingang. Vier Treffer reichen.'],
   ['Seering bei Rot','diana',1300,'Einmal um den Hafenblock. Schlag Dianas berechnete Referenzrunde im selben Modell.'],
   ['Abstand, bitte','lara',950,'Beschatte den blauen Kurier am Bahnhof. Bleib vier Sekunden in Sichtweite, ohne ihn zu bedrängen.'],
   ['Millimeterarbeit','lara',820,'Den langen Nachtbus ins Depot stellen. Richte ihn im gelben Feld aus und halte zwei Sekunden still.'],
   ['Drei leise Stimmen','ted',960,'Drei Ausreisser am Markt. Die Anzeige wird wärmer, wenn du näher kommst. Zu Fuss mit F locken.'],
   ['Flugkatze','ted',1150,'Erst die Hinterräder ausbrechen lassen. Dann über die markierte Rampe springen. Mindestens 16 Meter.'],
   ['Knusperstreik','lara',1060,'Schalte die drei Relais im Industriepark von Hand um. Der Lieferschein verrät die Reihenfolge.'],
   ['Das zweite Kennzeichen','diana',1450,'Nimm die Musterkiste am Güterbahnhof. Wechsle im Schutz eines Hofes oder ausser Sicht den Wagen und entkomme zum Club.']
 ].map(([title,who,pay,line],id)=>({id,title,who,pay,line,group:Math.floor(id/2)}));
 jobs.push(...MC.Errands.jobs);
 const circuit=[pt(2000,1880,'Start am Kai'),pt(2800,1880,'Hafen'),pt(2800,1120,'Hotel'),pt(2000,1120,'Werkstatt'),pt(2000,1880,'Ziel')];
 const cats=[pt(523,982,'Kiosk'),pt(1072,1001,'Lofts'),pt(856,1208,'Hof')];
 const relays=[pt(6800,360,'A'),pt(7290,360,'B'),pt(7850,360,'C')];
 const parking=pt(1525,1120,'Busfeld →');
 const landing=pt(838,360,'Rampe Ost / West');
 const byID=(s,id)=>s.cars.find(c=>c.id===id);
 const types={1:31,5:7};
 const maxPart=[3,1,4,4,1,0,2,1,2,1];
 function valid(s){
   const a=s.call;
   if(!a)return true;
   return !s.oldTown&&!s.outing&&!s.job&&!s.work&&!s.contract&&!s.tour&&!s.night?.active&&!s.passenger&&!s.bag&&
     ['free','pickup','cab','meet'].includes(s.mission.phase)&&Number.isInteger(a.id)&&!!jobs[a.id]&&
     Number.isInteger(a.part)&&a.part>=0&&(a.id<10?a.part<=maxPart[a.id]:MC.Errands.valid(s,a))&&
     ['start','at','last','progress','temp','quality','bestTime'].every(k=>Number.isFinite(a[k]))&&
     (a.id!==3||a.bestTime>0)&&
     (types[a.id]==null||byID(s,a.loan)?.type===types[a.id])&&
     (!a.part||![3,9].includes(a.id)||!!byID(s,a.car))&&
     (a.id!==8||['CAB','BCA','ACB'].includes(a.code))
 }
 function available(s){
   return s.mode==='playing'&&!s.boat&&!s.call&&!s.oldTown&&!s.travelGoal&&!s.night.active&&!s.work&&!s.job&&!s.contract&&
     !s.outing&&!s.tour&&!s.passenger&&!s.bag&&!s.scene&&!s.stunt&&!s.vault&&!s.serviceStop&&!s.wanted&&
     !s.criminals.some(v=>!v.encounter)&&['free','pickup','cab','meet'].includes(s.mission.phase)
 }
 function start(g,id){
   const s=g.s,j=jobs[id];if(!j||!available(s))return false;
   const a=s.assets.cityLife,rep=a.rep[j.group],v=id===1?byID(s,'fleet-31'):id===5?byID(s,'park-7'):null;
   const missing=MC.Errands.missing(s,j);
   if(missing!=null){g.msg(models[missing].name+' fehlt · aus der Altstadt holen oder Reparatur abwarten.');return false}
   if(v&&(!v.active||v.town)){g.msg('Auftragswagen muss zurück in die Stadt.');return false}
   MC.Encounters.clear(g);s.pin=null;
   s.call={id,part:0,loan:v?.id,start:s.time,at:s.time,last:s.time,progress:0,temp:-18,quality:100,
     code:['CAB','BCA','ACB'][a.runs[id]%3],bestTime:22+clamp(rep,0,4)};
   if(id>=10)MC.Errands.init(s,s.call);
   g.emit('ring');g.say(j.who,j.line);g.save();return true
 }
 function abort(g,persist=true,reason='Anruf beendet'){
   const s=g.s;if(!s.call)return;
   s.call=null;g.msg(reason);if(persist)g.save()
 }
 function bonus(s,j){
   const a=s.assets.cityLife;
   return Math.max(0,a.rep[j.group])*25+(s.assets.homes.includes('burger')&&j.group===0?150:0)+
     ([13,14,21].includes(j.id)?Math.min(s.assets.career.regulars,5)*40:0)
 }
 function finish(g){
   const s=g.s,a=s.call,j=jobs[a.id],life=s.assets.cityLife;
   const extra=bonus(s,j);
   const time=Math.max(.1,Math.round((s.time-(a.id===3?a.at:a.start))*10)/10);
   const key='call'+a.id;
   s.assets.best[key]=Math.min(time,s.assets.best[key]??Infinity);
   life.runs[a.id]++;
   const group=a.id===18&&a.choice===1?0:j.group;
   MC.Life.reward(s,group,a.id);
   MC.Career.complete(s,j,a.choice);
   MC.Life.news(s,'Martin beendet «'+j.title+'». '+MC.Life.groups[group]+' zahlt.');
   s.stats.jobs++;s.cash+=j.pay+extra;s.call=null;
   g.emit('payout');g.msg(j.title+' · +'+(j.pay+extra)+' CHF · '+time+' s'+(a.id===3?' · '+split(a,s.time):''));
   g.say(j.who,(j.end||['Der letzte Burger war zum Mitnehmen. Ted hat das wörtlich genommen.','Die Rechnung geht an den Club. Die Quittung an den See.','Du hast nichts gesehen. Ausser den Bonus.','Miau. Die Organisation dementiert ihre Existenz.','Der Pfotenbund wird das gar nicht knusprig finden.'][j.group])+(a.id===18?' Zuschlag für '+MC.Life.groups[group]+'.':a.id===29?(a.choice?' Samtkorb!':' Karton!'):''));
   g.save()
 }
 function courier(s){
   const t=(s.time-s.call.at)*.29,x=2380+350*Math.sin(t);
   return {...pt(x,797,'Blauer Kurier'),angle:Math.cos(t)>=0?0:Math.PI}
 }
 // @MC:SEERING — sample the survey once. Each split is the near edge of the
 // same circle that Martin enters, including the finish at the foot of the quay.
 const gate=128;
 function referenceLap(){
   const turns=[null,
     {entry:104,exit:96,brake:230,v:103}, // Hafen: slow down well before the turn
     {entry:61,exit:61,brake:128,v:79},   // Hotel: hold the tight inside line
     {entry:86,exit:123,brake:155,v:112}  // Werkstatt: open out onto the straight
   ];
   const points=[{...circuit[0],v:0,d:0,t:0}],times=[0],cruise=184;
   function add(p,v){
     const q=points.at(-1),ds=distance(p,q);
     points.push({...p,v,d:q.d+ds,t:q.t+2*ds/(q.v+v)})
   }
   for(let i=1;i<circuit.length;i++){
     const a=circuit[i-1],b=circuit[i],len=distance(a,b),dx=(b.x-a.x)/len,dy=(b.y-a.y)/len;
     const line={vertical:!dx,axis:dx?a.y:a.x},turn=turns[i],prev=turns[i-1];
     const start=prev?.exit||0,end=len-(turn?.entry??gate);
     const launch=((prev?.v||0)/cruise)**2,apex=((turn?.v??cruise)/cruise)**2;
     function straight(from,to){
       const count=Math.ceil((to-from)/4);
       for(let j=1;j<=count;j++){
         const d=from+(to-from)*j/count;
         const p=MC.Layout.point(line,dx?a.x+dx*d:a.y+dy*d);
         // Constant acceleration in distance space, then cruise and brake.
         const up=launch+(1-launch)*(d-start)/130,down=apex+(1-apex)*(end-d)/(turn?.brake||1);
         add(p,cruise*Math.sqrt(Math.min(1,up,down)))
       }
     }
     // The bends return to the street axis before each of these checkpoints.
     straight(start,len-gate);times.push(points.at(-1).t);
     if(!turn)break;
     straight(len-gate,end);
     for(let j=1;j<=45;j++){
       const angle=j*Math.PI/90,u=turn.entry*(1-Math.sin(angle)),v=turn.exit*(1-Math.cos(angle));
       add({x:b.x-dx*u+dy*v,y:b.y-dy*u-dx*v},turn.v)
     }
   }
   let heading=0;
   for(let i=0;i<points.length;i++){
     const p=points[i],a=points[i-1]||p,b=points[i+1]||p;
     const delta=Math.atan2(b.y-a.y,b.x-a.x)-heading;
     heading+=Math.atan2(Math.sin(delta),Math.cos(delta));p.angle=heading
   }
   // Let the front wheels turn in and unwind over several samples.
   for(let i=0;i<points.length;i++){
     const a=points[Math.max(0,i-4)],b=points[Math.min(points.length-1,i+4)];
     points[i].curvature=(b.angle-a.angle)/(b.d-a.d)
   }
   return {points,times,duration:times.at(-1)}
 }
 const lap=referenceLap();
 function split(a,time){
   const delta=Math.round((lap.times[a.part]/lap.duration*a.bestTime-(time-a.at))*10);
   return delta===0?'Gleichauf · 0.0 s':(Math.abs(delta)/10).toFixed(1)+' s '+(delta>0?'Vorsprung':'Rückstand')
 }
 function interval(key,value){
   const points=lap.points;
   let lo=0,hi=points.length-1;
   while(hi-lo>1){
     const mid=(lo+hi)>>1;
     if(points[mid][key]<=value)lo=mid;else hi=mid
   }
   return [points[lo],points[hi]]
 }
 function ghost(s){
   const call=s.call,scale=lap.duration/call.bestTime,t=clamp((s.time-call.at)*scale,0,lap.duration);
   const type=s.cars?.find(c=>c.id===call.car)?.type,spec=models[type]||models[4];
   const [a,b]=interval('t',t),u=(t-a.t)/(b.t-a.t),speed=a.v+(b.v-a.v)*u;
   // Integrate the same speed used by the brake lights to get distance and wheel phase.
   const f=u*(a.v+speed)/(a.v+b.v),d=a.d+(b.d-a.d)*f,angle=a.angle+(b.angle-a.angle)*f;
   const curvature=a.curvature+(b.curvature-a.curvature)*f;
   const steer=clamp(Math.atan(spec.len*.64*curvature),-.46,.46);
   const car={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,angle,type:spec.id,speed:speed*scale,
     motion:{roll:d%9,steer,brake:b.v<a.v?.24:0}};
   if(spec.tail){
     const lag=Math.max(0,d-spec.tail*.82),[p,q]=interval('d',lag);
     car.tailAngle=angle+clamp(p.angle+(q.angle-p.angle)*(lag-p.d)/(q.d-p.d)-angle,-1.19,1.19)
   }
   return car
 }
 function target(g){
   const s=g.s,a=s.call,n=a.part;
   if(a.id>=10)return MC.Errands.target(g);
   if(a.loan&&s.player.inCar!==a.loan){
     const v=byID(s,a.loan);return pt(v.x,v.y,models[v.type].name)
   }
   switch(a.id){
     case 0:return loc(n===3?'dock':'market');
     case 1:return n?loc('station'):pt(7850,1880,'Kühlhaus');
     case 2:return loc('club');
     case 3:return circuit[n];
     case 4:return n?courier(s):loc('station');
     case 5:return parking;
     case 6:return distance(s.player,cats[n])<94?cats[n]:pt(800,1100,'Suchgebiet Markt');
     case 7:return n?landing:pt(1200,360,'Nordring');
     case 8:return relays.find(v=>v.label===a.code[n]);
     case 9:return n?loc('club'):pt(7850,360,'Musterkiste')
   }
 }
 const pan=(s,a)=>Math.round(50+50*Math.sin((s.time-a.at)*2.65));
 const onBeat=(s,a)=>Math.abs((s.time-a.at)%1.4-.7)<.32;
 const near=(s,p,r=80)=>distance(s.player,p)<r;
 function task(g){
   const s=g.s,a=s.call,n=a.part;
   if(a.id>=10)return MC.Errands.task(g);
   if(a.loan&&s.player.inCar!==a.loan)return 'Leihwagen holen · '+models[types[a.id]].name;
   switch(a.id){
     case 0:return n===3?'Heiss ans Hafenwerk · '+Math.ceil(27-s.time+a.at)+' s':'Zu Fuss am Grill · '+n+'/3 · '+pan(s,a)+' % (60–90)';
     case 1:return n?'Zum Bahnhof · '+a.temp.toFixed(1)+' °C · '+Math.ceil(a.quality)+' % frisch':'Kühlbox am See einladen';
     case 2:return 'Am Club hupen · '+n+'/4 · '+(onBeat(s,a)?'JETZT!':'…');
     case 3:return n?'Rennen · '+n+'/4 · '+(a.bestTime-s.time+a.at).toFixed(1)+' s':'Am Kai mit einem Auto starten';
     case 4:return n?'Sichtkontakt · 23–59 m · '+a.progress.toFixed(1)+'/4 s':'Überwachung am Bahnhof starten';
     case 5:return 'Bus nach rechts ausrichten · '+a.progress.toFixed(1)+'/2 s';
     case 6:return 'Katze '+(n+1)+'/3 · '+(near(s,cats[n],115)?'heiss':near(s,cats[n],210)?'warm':'kalt')+' · '+Math.round(distance(cats[n],s.player)/5)+' m';
     case 7:return n?'Sprung über Nordring · 16 m':'Handbremsdrift · '+Math.floor(a.progress*100)+' %';
     case 8:return 'Relais zu Fuss · '+a.code.split('').join(' → ')+' · '+n+'/3';
     case 9:return !n?'Kiste im Wagen übernehmen':!a.switched?'Ausser Sicht das Auto wechseln':s.wanted?'Entkommen · dann zum Club':'Probe zum Club bringen'
   }
 }
 function label(g){
   const s=g.s,a=s.call,c=g.currentCar();if(!a||s.scene)return '';
   if(a.id>=10)return MC.Errands.label(g);
   const n=a.part,here=near(s,target(g));
   switch(a.id){
     case 0:return n<3?!c&&here?'Wenden · '+(pan(s,a)>=60&&pan(s,a)<=90?'JETZT':'warten'):'' : '';
     case 1:return c?.id===a.loan?n?'Kühlung '+(a.cool?'aus':'ein'):here&&c.speed<40?'Einladen':'':'';
     case 3:return !n&&c&&!models[c.type].bike&&here&&c.speed<20?'Rennen starten':'';
     case 4:return !n&&here?'Beschattung starten':'';
     case 6:return !c&&near(s,cats[n],54)?'Katze locken':'';
     case 8:{const v=relays.find(q=>near(s,q,66));return v&&!c?'Relais '+v.label:''}
     case 9:return !n&&c&&here&&c.speed<35?'Kiste übernehmen':'';
     default:return ''
   }
 }
 function act(g){
   const s=g.s,k=label(g);if(!k)return false;
   const a=s.call;
   if(a.id>=10)return MC.Errands.act(g,finish);
   switch(a.id){
     case 0:
       if(pan(s,a)<60||pan(s,a)>90){g.msg('Aussen schwarz, innen gefroren. Noch mal!');return true}
       a.part++;a.at=s.time;break;
     case 1:if(!a.part){a.part=1;a.at=s.time}else{a.cool=!a.cool;return true}break;
     case 3:case 4:a.part=1;a.at=s.time;a.car=s.player.inCar;break;
     case 6:if(a.part===2){finish(g);return true}a.part++;g.emit('meow');break;
     case 8:
       if(k.at(-1)!==a.code[a.part]){a.part=0;g.msg('Sicherung raus · von vorn');break}
       if(a.part===2){finish(g);return true}a.part++;break;
     case 9:a.car=s.player.inCar;a.part=1;g.setWanted(2);g.say('diana','Der Alarm ist gratis. Lass den Wagen ausser Sicht stehen.');break
   }
   g.emit('item');g.save();return true
 }
 function horn(g){
   const s=g.s,a=s.call;if(a?.id>=10)return MC.Errands.horn(g,finish,why=>abort(g,true,why));
   if(a?.id!==2||!near(s,loc('club'),115))return;
   const beat=Math.floor((s.time-a.at)/1.4);
   if(!onBeat(s,a)||a.beat===beat){g.msg('Neben dem Takt');return}
   a.beat=beat;if(++a.part>=4)finish(g);else g.emit('bass')
 }
 function impact(g,amount){
   const a=g.s.call;if(a?.id===1&&a.part||(a?.fragile||a?.quiet)&&a.car===g.s.player.inCar)a.quality=Math.max(0,a.quality-amount)
 }
 function step(g){
   const s=g.s,a=s.call,c=g.currentCar(),n=a.part;
   const dt=clamp(s.time-a.last,0,.15);a.last=s.time;
   const fail=why=>abort(g,true,why+' · neu anrufen');
   if(a.id>=10)return MC.Errands.step(g,dt,finish,fail);
   if(a.loan&&!byID(s,a.loan)?.active){fail('Leihwagen kaputt');return}
   switch(a.id){
     case 0:
       if(n===3){
         if(s.time-a.at>27)fail('Burger kalt');
         else if(near(s,loc('dock'))&&(!c||c.speed<55))finish(g)
       }break;
     case 1:
       if(!n)break;
       a.temp+=dt*(a.cool?-1.15:.83);
       if(a.temp< -30||a.temp> -5)a.quality=Math.max(0,a.quality-dt*7);
       if(!a.quality)fail('Sauce verdorben');
       else if(c?.id===a.loan&&near(s,loc('station'))&&c.speed<36)finish(g);
       break;
     case 2:
       if(c&&near(s,loc('club'),115)&&a.cue!==Math.floor((s.time-a.at)/1.4)&&onBeat(s,a)){
         a.cue=Math.floor((s.time-a.at)/1.4);g.emit('bass')
       }break;
     case 3:
       if(!n)break;
       if(s.player.inCar!==a.car||s.time-a.at>a.bestTime){fail('Rennen verloren');break}
       if(distance(s.player,circuit[n])<=gate){
         if(n===4)finish(g);
         else{
           g.msg(circuit[n].label+' · '+split(a,s.time));s.alert.left=1.8;
           a.part++;g.emit('item');g.save()
         }
       }
       break;
     case 4:
       if(n){
         const v=courier(s),d=distance(s.player,v);
         if(d<85){a.progress=0;if(!(a.warn>s.time)){a.warn=s.time+3;g.msg('Zu nah! Abstand halten.')}}
         else if(d>=115&&d<=295&&g.segmentClear(s.player,v,5))a.progress+=dt;
         if(a.progress>=4)finish(g)
       }break;
     case 5:
       a.progress=c?.id===a.loan&&near(s,parking,26)&&Math.cos(c.angle)>.97&&c.speed<8?a.progress+dt:0;
       if(a.progress>=2)finish(g);break;
     case 6:
       if(near(s,cats[n],166)&&!(a.meow>s.time)){a.meow=s.time+1.7;g.emit('meow')}break;
     case 7:
       if(!n&&c&&c.slide>.28&&c.slip>.21){a.progress+=dt*1.6;if(a.progress>=1){a.part=1;g.msg('Jetzt zur Rampe')}}
       if(n&&s.stunt?.i===0)a.jump={at:s.stunt.at,x:s.stunt.x,y:s.stunt.y,car:c?.id};
       if(n&&a.jump&&!s.stunt){
         if(c&&c.id===a.jump.car&&c.speed>80&&distance(c,a.jump)>=80)finish(g);
         else{a.jump=null;g.msg('Mehr Anlauf nehmen!')}
       }break;
     case 9:
       if(n&&c&&c.id!==a.car&&(!s.wanted||s.trace?.disguise===c.id))a.switched=true;
       if(n&&c&&c.id!==a.car&&a.switched&&!s.wanted&&near(s,loc('club'))&&c.speed<60)finish(g);
       break
   }
 }
 function draw(ctx,view,g){
   const s=g.s,a=s.call;if(!a)return;
   if(a.id>=10)return MC.Errands.draw(ctx,view,g);
   const badge=MC.Night.badge;
   if(a.id===0&&a.part<3){
     const p=loc('market');badge(ctx,{x:p.x,y:p.y-72},'60–90 %   /   '+pan(s,a)+' %',pan(s,a)>=60&&pan(s,a)<=90?'#7bffae':'#ffcf75')
   }
   if(a.id===2&&onBeat(s,a))badge(ctx,loc('club'),'♪   HUPEN   ♪','#6dffda');
   if(a.id===3&&a.part||a.id===4&&a.part){
     const race=a.id===3,v=race?ghost(s):{...courier(s),type:5,speed:110};
     if(!view.visible(v.x,v.y,130))return;
     ctx.save();if(race)ctx.globalAlpha=.63;
     view.car({...v,id:'echo',health:100,color:race?'#fc6182':'#269cdb',occupied:true},s);
     ctx.restore();badge(ctx,{x:v.x,y:v.y-45},race?'DIANA':'KURIER')
   }
   if(a.id===5){
     ctx.save();ctx.lineWidth=4;ctx.strokeStyle='#ffcd69';ctx.setLineDash([12,6]);ctx.strokeRect(parking.x-78,parking.y-34,156,68);ctx.restore()
   }
   if(a.id===8)for(const v of relays)badge(ctx,{x:v.x,y:v.y-26},'ϟ '+v.label);
   if(a.id===9&&!a.part)MC.Night.box(ctx,target(g))
 }
 return {jobs,bonus,available,valid,start,step,label,task,target,act,draw,abort,horn,impact,ghost,cats,relays}
}
})(typeof window==='undefined'?module.exports:window);
