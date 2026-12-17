/* Regional contracts use physical stops, with the recommended destination on the radar.
 * A stop is consumed just once, including after a mid-contract save. */
(function(root){
'use strict';
root.installWork=function(MC){
 const {models,distance,clamp,Layout:L}=MC;
 const point=(x,y,label)=>({x,y,label});
 const jobs=[
  ['Laras falscher Abschlepper','lara',22,940,'Drei rote Autos. Meins hat ein weisses Dach und nur EINEN Streifen.','Das ist meiner! Die anderen zwei können selber fahren.',
    [[7850,360,'Pannenplatz'],[2000,1285,'Laras Garage']]],
  ['Dianas letzte Extrafahrt','diana',21,1160,'Die Tribüne ist leer. Hol die grössten Gruppen zuerst. Stell beide Türen an die gelbe Linie.','Alle im letzten Zug. Du kannst die Türen schliessen.',
    [[3070,-591,'Ostkurve',11],[2530,-660,'Westkurve',7],[3190,-1410,'Messehalle',9],[2390,360,'Hauptbahnhof']]],
  ['Ted sucht Ruhe','ted',27,780,'Mrrr. Fahr über die Uferstrasse. Bei Presslufthämmern ist Schluss mit Mittagsschlaf.','Miau … zzz. Endlich Ferien.',
    [[4820,1799,'Ted an der Badi abholen'],[8500,1880,'Camping Seedorf']]],
  ['Martin auf dem Wochenmarkt','martin',28,1320,'Äpfel nach unten, Birnen in die Mitte, Kirschen obendrauf. Wer bremst, macht Konfi.','Alles verkauft. Sogar die angedrückten Birnen.',
    [[7850,-1410,'Äpfel'],[9070,-2120,'Birnen'],[6800,-1410,'Kirschen'],[817,1148,'Nachtmarkt']]],
  ['Flug verspätet','diana',25,1230,'Schau beim Terminal auf den Flugplan. Die Familie braucht sechs Sitze, das Duo hat vier Koffer.','Die letzte Tasche ist da. Meinen Koffer such ich morgen.',
    [[4930,-2890,'Ankunftstafel'],[5430,-2890,'Familie · 6 Plätze'],[7850,-1410,'Ferienhof'],[4260,-2890,'Duo · 4 Koffer'],[2000,360,'Hotel am Bahnhof']]],
  ['Der Pass macht zu','lara',32,1280,'Hol die Gäste am Rosenhang ab. Oben geht Schnee nieder. Wähle die Galerie oder die längere Talroute.','Die letzte Seilschaft sitzt am Ofen. Feierabend!',
    [[1200,-1410,'Berggäste'],[2000,-2120,'Abzweig'],[2000,-2890,'Galerie'],[1180,-3600,'Berghaus']]]
 ].map(([title,who,type,pay,line,end,steps],id)=>({id,title,who,type,pay,line,end,steps:steps.map(([x,y,label,n])=>({...point(x,y,label),n}))}));
 const wrecks=[point(8145,259,'Zwei Streifen'),point(8470,471,'Weisses Dach'),point(8700,245,'Rotes Dach')];
 const valley=point(400,-2890,'Talroute');
 const tasks=[
  [23,7850,360,8080,360,'Kies abladen'],[24,817,1120,400,538,'Expresslieferung'],
  [26,1200,-1410,1180,-3600,'Bergsprint'],[27,4820,1880,8500,1880,'Camping am See'],
  [29,7850,360,6800,360,'Beton liefern'],[30,3070,-591,2460,-660,'Stadion kehren'],
  [31,8500,1880,4820,1880,'Glace an der Badi']
 ];
 function valid(s){
   const w=s.work,j=(w.side?tasks:jobs)[w.id];
   return !!j&&s.freePlay&&!s.oldTown&&!s.outing&&!s.job&&!s.contract&&
     Number.isInteger(w.part)&&w.part>=0&&w.part<(w.side?2:j.steps.length)&&
     Number.isFinite(w.quality)&&w.quality>=0&&w.quality<=100&&Array.isArray(w.done)&&Array.isArray(w.order)&&
     s.cars.some(c=>c.id===w.car&&c.type===w.type)
 }
 function ready(s){return !MC.Outings.busy(s)&&!s.outing}
 function start(g,id,side=false){
   const s=g.s;if(!ready(s))return false;
   const j=side?tasks[id]:jobs[id];if(!j)return false;
   const type=side?j[0]:j.type,c=g.currentCar(),v=c?.type===type?c:s.cars.find(q=>q.id==='fleet-'+type);
   if(!v||v.town){g.msg('Hol den Wagen zuerst aus der Altstadt.');return false}
   if(!v.active&&!g.provide(v,v.id,true)){g.msg('Der Stellplatz ist belegt.');return false}
   s.pin=null;s.work={id,side,type,car:v.id,part:0,done:[],order:[],quality:100,wait:0,at:s.time};
   g.say(side?'lara':j.who,side?j[5]+' · Halte an den goldenen Markierungen an.':j.line);
   g.save();return true
 }
 function title(w){return w.side?tasks[w.id][5]:jobs[w.id].title}
 function options(s){
   const w=s.work;
   if(w.side){const [type,x,y,u,v,label]=tasks[w.id];return [w.part?point(u,v,label):point(x,y,'Start · '+label)]}
   const {id,part}=w,j=jobs[id];
   if(id===0&&!part)return wrecks;
   if((id===1||id===3)&&part<3)return j.steps.slice(0,3).filter((_,i)=>!w.done.includes(i)).map(q=>
     id===1?{...q,n:q.n+Math.floor((s.time-w.at)/18)%3}:q).sort((a,b)=>(b.n||0)-(a.n||0));
   if(id===5&&part===2)return w.snow?[valley]:[j.steps[2],valley];
   if(id===4&&part&&w.late)return [j.steps[[0,3,4,1,2][part]]];
   return [j.steps[part]]
 }
 function target(s){
   const w=s.work;
   if(s.player.inCar!==w.car){
     const c=s.cars.find(v=>v.id===w.car);return point(c.x,c.y,models[w.type].name)
   }
   return !w.side&&w.id===0&&!w.part?point(8430,360,'Pannenplatz'):options(s)[0]
 }
 function task(s){
   const w=s.work,q=target(s);if(s.player.inCar!==w.car)return 'Steig ein · '+q.label;
   if(s.wanted)return 'Warte, bis die Fahndung endet.';
   if(w.wait>.1)return 'Anhalten · '+(w.wait>1?'Laden …':'Noch einen Moment');
   const n=w.side?-1:w.id;
   if(n===4&&w.part%2===1)return q.label+(q.label.startsWith('Duo')?' · Van oder Wohnmobil':' · Van oder Bus');
   if(n===0&&!w.part)return 'Ein Streifen auf weissem Dach · drei Pannenwagen';
   if(n===1)return q.label+(q.n?' · '+q.n+' Gäste':'')+' · längs an die Linie';
   if(n===5&&w.part===2)return w.snow?'Schnee · über die Talroute':'Galerie oder Talroute · '+Math.ceil(Math.max(0,35-s.time+w.fork))+' s';
   return q.label+' · anhalten'+([2,3].includes(n)?' · '+Math.round(w.quality)+' %':'')
 }
 function stop(g,reason='Auftrag abgebrochen'){
   g.s.work=null;g.msg(reason);g.save()
 }
 function complete(g,w){
   const s=g.s,j=jobs[w.id],pay=Math.round((w.side?440:j.pay)*w.quality/100);
   s.cash+=pay;
   if(w.side){
     const key='service'+w.id;
     s.assets.best[key]=Math.min(s.assets.best[key]??Infinity,Math.max(1,Math.ceil(s.time-(w.at??s.time))))
   }
   if(!w.side&&!s.assets.regional.includes(w.id))s.assets.regional.push(w.id);
   g.say(w.side?'lara':j.who,w.side?'Sauber erledigt. Das Geld ist unterwegs.':j.end);
   g.emit('mission');stop(g,title(w)+' · +'+pay+' CHF')
 }
 function aligned(v,q){
   const tail=L.trailer(v);
   if(!tail||Math.abs(Math.sin(v.angle))>.35||Math.abs(Math.sin(tail.angle))>.5)return false;
   return [v,tail].every((p,i)=>{
     const x=p.x+(i?-12:22)*Math.cos(p.angle),y=p.y+(i?-12:22)*Math.sin(p.angle);
     return Math.abs(x-q.x)<130&&Math.abs(y-q.y)<58
   })
 }
 function tick(g,dt){
   const s=g.s,w=s.work;if(!w)return;
   const v=s.cars.find(c=>c.id===w.car);
   if(!v?.active||v.health<=0){if(v)g.provide(v,v.id,true);stop(g,'Wagen in der Werkstatt · Auftrag erneut verfügbar');return}
   if(w.id===4&&!w.side&&w.part%2===1&&!s.wanted&&s.player.inCar!==w.car){
     const alt=g.currentCar(),duo=options(s)[0].label.startsWith('Duo');
     if(alt&&(duo?[25,27]:[7,20,21,25]).includes(alt.type)&&alt.id!==w.firstCar){
       w.car=alt.id;w.type=alt.type;w.wait=0;g.msg(models[alt.type].name+' · Gruppe übernommen');return
     }
   }
   if(s.player.inCar!==w.car||s.wanted){w.wait=0;return}
   const n=w.side?-1:w.id,j=jobs[n],t=s.time;
   if(w.type===30&&w.part){
     const swept=w.swept??=[];
     if(!swept.length||distance(swept.at(-1),v)>24)swept.push({x:v.x,y:v.y});
     if(swept.length>120)swept.shift()
   }
   if(n===5&&w.part===2&&t-w.fork>=35&&!w.snow){w.snow=true;g.say('lara','Die Galerie ist zu. Nimm die Talroute im Westen.')}
   if(w.part){
     const r=L.nearest(s,v),rough=r.d>100,damage=Math.max(0,(w.hp??v.health)-v.health);
     const loud=MC.Transit.schedule.some(e=>[3,6,8].includes(e.id)&&distance(v,e)<375&&MC.Transit.event(s,e.area));
     const cost=damage*1.5+(n===2?(loud?6:rough?3:v.speed>223?1.3:0):n===3?(v.handbrake&&v.speed>55?6:rough?2:0):0)*dt;
     if(cost&&n>=0){w.quality=clamp(w.quality-cost,30,100);
       if(n===2&&w.quality<85&&!w.mew){w.mew=true;g.say('ted','MRAAU! Das war mein guter Traum.')}}
     w.hp=v.health
   }
   if(w.side&&w.part&&((w.type===26&&t-w.begin>65)||(w.type===29&&t-w.begin>40))){stop(g,'Zeit vorbei · starte am selben Wagen erneut');return}
   const choices=options(s),q=choices.find(p=>distance(p,v)<(n===1?113:94));
   if(!q||v.speed>14){w.wait=0;return}
   if(n===0&&!w.part&&q!==wrecks[1]){
     if(w.wrong!==q.label){w.wrong=q.label;g.say('lara','Der bleibt hier. Such das weisse Dach mit einem Streifen.')}
     return
   }
   if(n===1&&!aligned(v,q)){w.wait=0;return}
   w.wait+=dt;if(w.wait<(n===0||n===1?2.2:1.25))return;
   if(n===1||n===3){
     const i=j.steps.findIndex(p=>p.label===q.label);w.done.push(i);
     if(w.part<3&&choices[0].label!==q.label)w.quality=Math.max(30,w.quality-12);
     w.people=(w.people||0)+(q.n||0)
   }
   if(n===4&&!w.part){w.late=MC.Transit.clock(s)%120<60;
     if(w.late){
       const camper=s.cars.find(v=>v.id==='fleet-27');
       if(camper&&!camper.town&&camper.active){w.car=camper.id;w.type=27}
     }g.say('diana',w.late?'Flug 8 verspätet. Erst die vier Koffer zum Hotel!':'Familie zuerst. Sechs Plätze im Van, vier Koffer mit dem nächsten Wagen.')}
   if(n===4&&w.part===2){
     w.firstCar=v.id;
     const next=w.late?(v.type===25?21:25):27,car=s.cars.find(v=>v.id==='fleet-'+next);
     if(!car||car.town||!car.active&&!g.provide(car,car.id,true)){stop(g,'Zweiter Wagen nicht bereit · versuche es nochmals');return}
     w.type=next;w.car=car.id;g.say('diana','Die nächste Gruppe wartet. Wechsel zum '+models[next].name+'.')
   }
   if(n===5&&w.part===1)w.fork=t;
   if(n===5&&w.part===2)g.say('lara',q===valley?'Gut, im Tal ist es noch trocken. Jetzt zum Berghaus!':'Wir sind durch die Galerie. Noch die letzte Kehre!');
   if(!w.part){w.begin=t;w.hp=v.health}
   if(w.side&&w.part){
     v.finishAction=t;g.emit('payout')
   }
   w.order.push(q.label);w.part++;w.wait=0;g.emit('door');
   if(w.part>=(w.side?2:j.steps.length)){complete(g,w);return}
   g.msg(q.label+' · erledigt');g.save()
 }
 return {valid,jobs,tasks,start,ready,target,options,title,task,tick,stop,wrecks}
}
})(typeof window==='undefined'?module.exports:window);
