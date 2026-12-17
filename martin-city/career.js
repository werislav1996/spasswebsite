/* Buchhaltung auf der bestehenden Ladenkopie. Spielzeit bleibt unabhängig vom Kalender. */
(function(root){
'use strict';
root.installCareer=function(MC){
 const properties=[
   // Schlüssel, Eingang, Name, Kauf, Umsatz, Kosten, Ausbau, Personal, Betriebsaufträge
   ['loft','loft','Kleine Wohnung',1400,45,25,'Gästezimmer',null,[10,23]],
   ['garage','office','Parkhaus West',2150,165,65,'Dauerparkplätze','Nachtwache',[10,26]],
   ['burger','market','Martins Burger',3200,250,70,'Zweiter Grill','Küchenteam',[11,20,18,19]],
   ['taxi','taxi','Taxizentrale',4100,310,120,'Funkzentrale','Fahrerteam',[13,14,21]],
   ['shop','garage','Laras Werkstatt',5200,385,150,'Zweite Hebebühne','Mechanikerin',[15,22,26]],
   ['club','club','Dianas Club',2400,225,100,'Dachterrasse','DJ und Türdienst',[14,24,25]],
   ['warehouse','ally','Lager 7',6200,460,155,'Kühlraum','Lagerist',[15,17,27]],
   ['factory','factory','Nassfutterproduktion',8900,680,260,'Abfüllstrasse','Schichtleitung',[16,18,20,28]],
   ['villa','villa','Villa Seerose',17800,620,280,'Gartenpavillon','Hausdienst',[12,19,29]]
 ].map(([id,room,name,price,gross,cost,upgrade,staff,jobs])=>({id,room,name,price,gross,cost,upgrade,staff,jobs}));
 const at=room=>properties.find(p=>p.room===room);
 const byId=id=>properties.find(p=>p.id===id);
 const counts=['level','staff','fleet','orders','gross','cost','balance','paid'];
 const ledger=at=>({at,level:1,staff:0,fleet:0,orders:0,gross:0,cost:0,balance:0,paid:0});
 const safe=n=>Number.isSafeInteger(n)&&n>=0;
 const plateOK=str=>typeof str==='string'&&/^[A-Z0-9-]{2,8}$/.test(str);
 function valid(s){
   const a=s.assets,k=a?.career;
   if(k!==undefined&&(!k||typeof k!=='object'))return false;
   if(k&&(k.version!==1||k.hideout!=null&&typeof k.hideout!=='boolean'||!k.books||typeof k.books!=='object'||Array.isArray(k.books)||!Array.isArray(k.friends)||!k.friends.every(i=>Number.isInteger(i)&&i>=0&&i<3)||
     !['fed','rescues','drifts','boatRuns','collisions','escapes','maxSpeed','regulars'].every(n=>safe(k[n]))||
     !Number.isFinite(k.meal)||!Array.isArray(k.helped)||!k.helped.every(id=>MC.Encounters.sites.some(q=>id===q.id))||
     !Array.isArray(k.decisions)||!k.decisions.every(v=>v===null||[0,1].includes(v))||
     !a.homes.every(id=>!byId(id)||Object.hasOwn(k.books,id))||new Set(a.homes).size!==a.homes.length))return false;
   const plates=new Set();
   for(const c of s.cars)if(c.plate!=null){
     if(!a?.cars?.includes(c.id)||!plateOK(c.plate)||plates.has(c.plate))return false;
     plates.add(c.plate)
   }
   return !k||Object.entries(k.books).every(([id,b])=>byId(id)&&a.homes.includes(id)&&b&&Number.isFinite(b.at)&&b.at>=0&&b.at<=s.time&&
     counts.every(n=>safe(b[n]))&&b.level>=1&&b.level<=3&&b.staff<=2&&b.fleet<=(id==='taxi'?3:0)&&b.gross-b.cost===b.balance+b.paid)
 }
 function init(s){
   const a=s.assets;
   a.career??={version:1,books:{},hideout:false,decisions:[],friends:[],helped:[],fed:0,meal:-200,rescues:0,drifts:0,boatRuns:0,collisions:0,escapes:0,maxSpeed:0,regulars:0};
   for(const id of a.homes)if(byId(id))a.career.books[id]??=ledger(id==='burger'?MC.clamp(a.cityLife.dividend,0,s.time):s.time)
 }
 function rate(p,b){
   const gross=p.gross+(b.level-1)*Math.ceil(p.gross*.44)+b.staff*115+b.fleet*(b.staff?155:45)+Math.min(6,b.orders)*22;
   const cost=p.cost+(b.level-1)*Math.min(23,Math.ceil(p.cost*.4))+b.staff*56+b.fleet*36;
   return {gross,cost,net:gross-cost}
 }
 function account(s,p){
   const b=s.assets.career?.books[p.id];if(!b)return null;
   const r=rate(p,b),n=Math.min(6,Math.max(0,Math.floor((s.time-b.at)/180)));
   return {...b,at:b.at+n*180,gross:b.gross+r.gross*n,cost:b.cost+r.cost*n,balance:b.balance+n*r.net}
 }
 function settle(s,p){
   const b=account(s,p);
   if(s.time-b.at>=180)b.at=s.time-(s.time-b.at)%180;
   if(p.id==='burger')s.assets.cityLife.dividend=b.at;
   return s.assets.career.books[p.id]=b
 }
 const taxis=['traffic-2','trip-1-1','trip-2-1'];
 function dispatch(s,v){
   const b=s.assets.career?.books.taxi;
   if(!b?.staff||!b.fleet||!v.traffic)return 0;
   const i=taxis.indexOf(v.id);
   return i>=0&&i<b.fleet?i+1:0
 }
 function taxiRide(s){
   const k=s.assets.career;
   k.regulars++;
   if(k.books.taxi)settle(s,byId('taxi')).orders++
 }
 function complete(s,j,choice){
   const k=s.assets.career;
   if(choice!=null)k.decisions[j.id]=choice;
   if([13,14,21].includes(j.id))k.regulars++;
   for(const p of properties)if(k.books[p.id]&&p.jobs.includes(j.id))settle(s,p).orders++
 }
 function detail(s,p){
   const b=account(s,p);
   if(!b)return p.name+' · '+p.price+' CHF · '+MC.Extra.rooms[p.room];
   const r=rate(p,b);
   return p.name+'  '+b.level+'/3 · Kasse '+b.balance+' CHF\nUmsatz '+r.gross+' − Kosten '+r.cost+' = '+r.net+' CHF / 180 s\n'+
     'Bisher '+b.gross+' CHF Umsatz · '+b.cost+' CHF Kosten · '+b.paid+' CHF bezogen\n'+b.orders+' Aufträge'+(p.staff?' · Personal '+b.staff+'/2':'')+
     (p.id==='taxi'?' · Taxis '+b.fleet+'/3 · '+s.assets.career.regulars+' Stammfahrten':'')
 }
 function offers(game,room,add){
   const s=game.s,a=s.assets,k=a.career,p=at(room),b=p&&account(s,p);
   if(p&&!b){
     const name=({loft:'Wohnung',burger:'Burgerfiliale',club:'Clubanteil'})[p.id]||p.name;
     add(name+' kaufen',p.price,d=>{
       d.assets.homes.push(p.id);d.assets.career.books[p.id]=ledger(d.time);
       if(p.id==='burger')d.assets.cityLife.dividend=d.time
     })
   }
   if(b){
     if(b.balance)add('Kasse leeren · +'+b.balance+' CHF',0,d=>{
       const book=settle(d,p);d.cash+=book.balance;book.paid+=book.balance;book.balance=0
     });
     if(b.level<3)add(p.upgrade+' · Stufe '+(b.level+1),Math.round(p.price*b.level*.32),d=>{settle(d,p).level++});
     if(p.staff&&b.staff<2)add(p.staff+' einstellen · +59 CHF netto',720+b.staff*260,d=>{settle(d,p).staff++});
     if(p.id==='taxi'&&b.fleet<3)add('Flottentaxi kaufen · '+(b.staff?'+119':'+9')+' CHF netto',1350,d=>{settle(d,p).fleet++});
     if(p.id==='loft'||p.id==='villa')add('Hier speichern',0,()=>{})
   }
   const restore=(title,cost,n)=>add(title,cost,d=>{if(d.health>=100)return 'Schon bei voller Gesundheit.';d.health=Math.min(100,d.health+n)});
   if(room==='shelter')restore('Sprechstunde · ganz gesund',60,100);
   if(room==='hotel')restore('Frühstück aufs Zimmer · +60 Leben',38,60);
   if(room==='fuel')add('Reiseapotheke · +25 Schutz',39,d=>{if(d.armor>=100)return 'Schutz bereits voll.';d.armor=Math.min(100,d.armor+25)});
   if(room==='police'){
     if(s.wanted&&s.searching&&!s.call&&!s.night.active&&s.freePlay)add('Busse · Suche verkürzen',140,d=>{d.heat=Math.max(.4,d.heat-5)});
     else add('Fundbüro · Warnweste anziehen',0,d=>{d.outfit='#f4a92c';if(!d.assets.wardrobe.includes(d.outfit))d.assets.wardrobe.push(d.outfit)})
   }
   if(room==='depot')add('Krokett-Schutzweste',a.cityLife.rep[4]>=3?45:105,d=>{if(d.armor>=100)return 'Schutz bereits voll.';d.armor=100});
   if(room==='cats')add('Mitgliedsausweis · Pfotenjacke',0,d=>{d.outfit='#7696bc';if(!d.assets.wardrobe.includes(d.outfit))d.assets.wardrobe.push(d.outfit)});
   if((room==='loft'||room==='villa'&&b||room==='cats')&&k.meal+120<=s.time){
     const pay=k.fed%3===2;
     add('Ted füttern'+(pay?' · +180 CHF Prämie':''),a.cityLife.rep[3]>=3?0:12,d=>{
       const t=d.assets.career;t.fed++;t.meal=d.time;d.assets.cityLife.ted=true;
       if(pay){d.cash+=180;MC.Life.favour(d,3)}
     })
   }
 }
 function plate(game,v,name){
   const id=v.id,code=name.trim().toUpperCase();
   return {owner:game.s.assets,label:'Kennzeichen '+code,cost:90,apply(d){
     const c=d.cars.find(q=>q.id===id);
     if(!plateOK(code))return '2–8 Zeichen aus A–Z, 0–9 und Bindestrich.';
     if(!c||!d.assets.cars.includes(id)||d.cars.some(q=>q.plate===code))return 'Kennzeichen vergeben oder Wagen nicht im Besitz.';
     c.plate=code
   }}
 }
 function progress(s){
   const a=s?.assets||{},k=a.career||{},b=a.best||{},l=a.cityLife;
   const count=(arr,limit)=>Math.min(limit,new Set(arr).size);
   const rows=[
     ...(s?.freePlay?[['Stadttouren',count(a.outings,4),4],['Altstadt',count(a.tours,3),3],['Umland',count(a.regional,6),6],
       ['Panorama & Rundfahrt',+!!b.umland + +!!b.panorama,2]]:[['Story',count(s?.completed,15),15]]),
     ['Nachtschicht',count(s?.night?.done,6),6],['Telefon',l?.runs.filter(Boolean).length||0,MC.Calls.jobs.length],
     ['Immobilien & Ausbau',properties.reduce((n,p)=>n+(k.books?.[p.id]?.level??+!!a.homes?.includes(p.id)),0),properties.length*3],
     ['Goldpfoten',count(a.secrets,8),8],['Stuntsprünge',count(a.jumps,4),4],
     ...(s?.freePlay?[['Fahrdienste',Object.keys(MC.Extra.services).filter(id=>b[id]!=null).length,5],
       ['Fahrzeugdienste im Umland',MC.Work.tasks.filter((_,i)=>b['service'+i]!=null).length,MC.Work.tasks.length],
       ['Schlüssel, Kurier & Essen',Object.keys(MC.jobs).filter(id=>a.runs?.[id]>0).length,3]]:[]),
     ['Drei Mahlzeiten für Ted',Math.min(3,k.fed||0),3],['Teds Lieblingsorte',count(k.friends,3),3],
     ['Fünfmal helfen',Math.min(5,k.rescues||0),5],['Drei Drifts',Math.min(3,k.drifts||0),3],
     ['Eigener Wagen',+!!a.cars?.length,1],...(s?.freePlay?[['Slalom im Boot',+!!k.boatRuns,1]]:[])
   ];
   const total=rows.reduce((n,r)=>n+r[2],0),done=rows.reduce((n,r)=>n+r[1],0);
   return {rows,percent:Math.floor(100*done/total),done,total}
 }
 return {properties,at,byId,valid,init,rate,account,dispatch,taxiRide,complete,detail,offers,plate,progress}
}
})(typeof window==='undefined'?module.exports:window);
