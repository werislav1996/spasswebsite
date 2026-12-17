/* Stable save slots. The W numbers belong to the design document, not to the wheel. */
(function(root){
'use strict';
root.installKit=function(MC){
 const groups=['Freie Hände','Pistolen','Maschinenpistolen','Schrotflinten','Schwere Ausrüstung','Nahkampf','Wurf & Spezial','Spasswaffen','Gewehre'];
 const labels=['','Pistole','MP','Schrot','Schwer','Nah','Spezial','Spass','Gewehr'];
 // Old slots keep their arcade rules. Additional items share those presets.
 const presets=[
  [0,0,0,0,0],[36,.32,1,470,6],[72,.13,1,354,12],[18,.64,3,245,3],[8,.85,4,390,4],
  [25,.25,1,385,5],[48,.17,1,416,8],[15,.54,2,312,5],[12,.74,3,410,4],
  [0,.43,1,43,0],[12,.67,0,198,0],[30,.15,1,134,0]
 ];
 // design number, segment, name, icon, arcade preset, paint, cue, location
 const rows=[
  [1,1,'Helvetia 9','P',1,'#f4b759','pulse'],
  [4,2,'Street MP','M',2,'#6ec2c1','rapid'],
  [5,3,'Rusty 12','D',3,'#ec845d','dust'],
  [7,4,'Donnerrohr','R',4,'#e5b7ee','burst'],
  [20,7,'Teds Katzenkanone','T',5,'#f6c650','cat'],
  [19,6,'Stromer','S',6,'#8acce8','spark'],
  [22,7,'Dianas Konfettikanone','K',7,'#e59577','paper'],
  [26,8,'Adlerauge','A',8,'#d5f1ff','wide'],
  [2,1,'Iron Duke','II',3,'#c0c8d3','heavy',525,744],
  [3,2,'Micro 90','90',2,'#f2a270','rapid',311,1212],
  [6,3,'Bulldog','B',3,'#aea4d3','dust',1702,284],
  [8,4,'Big Bruno','BB',4,'#ef974d','burst',8381,522],
  [9,4,'Alpenfeuer','F',11,'#ff7642','flame',7777,128],
  [10,4,'Ted’s Inferno','∞',2,'#fcc44d','spin',2813,-743],
  [11,5,'Martin Spezial','M',9,'#e7b38a','fist',573,518],
  [12,5,'Martin Classic','C',9,'#ecbc80','swing',1128,1604],
  [13,5,'Laras Werkzeug','L',9,'#e56851','tool',7149,-1477],
  [14,5,'Holzmichel','H',9,'#ed963d','buzz',1315,-1483],
  [15,6,'Donner-Ei','E',4,'#a4be7a','pop',5009,1773],
  [16,6,'Nebelpetarde','N',10,'#b6c6d2','fog',4429,-2967],
  [17,6,'Blitzlicht','Z',10,'#f9edba','flash',8281,1798],
  [18,6,'Dianas Cocktail','D',7,'#71bf97','ember',764,-1398],
  [21,7,'Burger-Bazooka','B',5,'#f2af57','burger',9162,-1370],
  [23,7,'Martins Käsewerfer','CH',5,'#f7db60','cheese',1530,-3500],
  [24,8,'Alpensturm','AS',2,'#a5b891','rapid',2148,572],
  [25,8,'Titan 76','76',8,'#bbbdc6','heavy',1898,1701]
 ];
 const gear=[{id:0,code:'W00',name:groups[0],group:0,symbol:'–',stock:0,free:true}];
 const byCode={W00:gear[0]};
 for(const [n,group,name,symbol,preset,trim,cue,x,y] of rows){
   const [stock,period,power,reach,beat]=presets[preset],code='W'+String(n).padStart(2,'0');
   if(byCode[code]||!groups[group]||!cue)throw Error('Ungültige Ausrüstung '+code);
   const obj={id:gear.length,code,n,group,name,symbol,stock,period,power,reach,beat,trim,cue,x,y,
     vehicle:group===1||group===2,free:!stock,secret:group===7,toss:n>=15&&n<=18,close:group===5};
   gear.push(obj);byCode[code]=obj
 }
 const slots=groups.map((_,k)=>gear.filter(a=>a.group===k).sort((a,b)=>a.n-b.n));
 const defaults={slow:false,shake:true,glare:false,particles:2,volume:1,subtitles:true,map:0};
 const prefs={...defaults};
 const owns=(s,id)=>!!gear[id]&&s.ammo[id]>=0;
 const compatible=(s,id)=>!id||!s.player.inCar||gear[id]?.vehicle;
 const available=(s,id)=>compatible(s,id)&&owns(s,id)&&(gear[id].free||s.ammo[id]>0);
 const stockLabel=(s,id)=>!owns(s,id)?'Unentdeckt':gear[id].free?'Ohne Vorrat':s.ammo[id]===0?'Leer':String(s.ammo[id]);
 function valid(s){
   if(!Array.isArray(s.ammo)||![5,9,gear.length].includes(s.ammo.length)||
      !s.ammo.every(n=>Number.isSafeInteger(n)&&n>=-1)||s.ammo[0]!==0||!Number.isInteger(s.selected)||!owns(s,s.selected))return false;
   if(s.kitVersion!=null&&(s.kitVersion!==44||s.ammo.length!==gear.length))return false;
   for(const key of ['favorites','recent'])if(s[key]!=null&&(!Array.isArray(s[key])||s[key].length!==groups.length||
     !s[key].every((code,i)=>code===null||byCode[code]?.group===i&&owns(s,byCode[code].id))))return false;
   for(const map of [s,s.offmap])if(map?.pickups&&(!Array.isArray(map.pickups)||map.pickups.some(q=>!q||
     q.category!=null&&(!Number.isInteger(q.category)||q.category<1||q.category>=groups.length)||
     typeof q.kind==='number'&&(!Number.isInteger(q.kind)||!gear[q.kind]||!q.kind))))return false;
   return true
 }
 function init(s){
   s.kitVersion=44;s.favorites??=groups.map(()=>null);s.recent??=groups.map(()=>null);
   const main=s.oldTown?s.offmap:s;
   while(s.ammo.length<gear.length)s.ammo.push(-1);
   for(const item of gear){
     if(item.x==null||main.pickups.some(p=>p.kind===item.id))continue;
     main.pickups.push({x:item.x,y:item.y,kind:item.id,wait:0})
   }
   for(const [x,y,category] of [[4719,1723,6],[5340,-3030,8],[8681,1962,4]]){
     if(!main.pickups.some(q=>q.x===x&&q.y===y))main.pickups.push({x,y,kind:'ammo',category,wait:0})
   }
   const a=gear[s.selected];if(a.group)s.recent[a.group]??=a.code
 }
 function preferred(s,k){
   for(const code of [s.favorites[k],s.recent[k]]){
     const v=byCode[code];if(v&&available(s,v.id))return v
   }
   return slots[k].find(q=>available(s,q.id))||slots[k].find(q=>owns(s,q.id))||slots[k][0]
 }
 function shortcut(g,k){
   if(!k)return g.select(0);
   if(!compatible(g.s,slots[k][0].id)){g.msg('Nur zu Fuss');return false}
   const s=g.s,list=slots[k].filter(q=>available(s,q.id));
   if(!list.length){g.msg(slots[k].some(q=>owns(s,q.id))?'Vorrat leer':'Noch nicht entdeckt');return false}
   const at=list.findIndex(q=>q.id===s.selected);
   return g.select((at<0?preferred(s,k):list[(at+1)%list.length]).id)
 }
 function quiet(s){
   return !s.scene&&!s.wanted&&MC.Work.ready(s)&&!s.pin?.grand&&!s.tour
 }
 function aside(g,who,lines){
   const s=g.s;
   if(!quiet(s)||s.talk)return;
   const last=s.comments??={};
   if((last[who]??-60)+40>s.time)return;
   const count=last[who+'Count']||0;
   last[who]=s.time;last[who+'Count']=count+1;
   g.say(who,lines[count%lines.length]);s.talk.aside=true;s.talk.left=3.2
 }
 function banter(g){
   const s=g.s;
   if(!s.banter?.length)return;
   if(!quiet(s)||s.talk&&!s.talk.aside){s.banter=[];return}
   if(!s.talk){const [who,line]=s.banter.shift();aside(g,who,[line])}
 }
 function discover(g,item){
   const s=g.s;
   if(item.secret)MC.Spectacle.land(g,{...s.player,type:item.id,a:0});
   if(!quiet(s)||s.talk)return;
   if(item.cue==='spin'){
     s.banter=[['martin','Ted, steht da wirklich dein Name drauf?'],['lara','Und ich such seit Tagen den Motor vom Mixer.'],
       ['diana','Sag jetzt bitte, dass das Ding einen Leisemodus hat.'],['ted','Brrrrrr. Fast so laut wie mein Schnurren.']];
     banter(g);return
   }
   const line=({
     cat:['ted','Mrrp! Die bleiben alle bei mir.'],cheese:['martin','So viel Käse und kein Brot.'],
     burger:['martin','Den mit extra Gurken hab ich bestellt!'],paper:['diana','Die Konfettirechnung geht an den Verein.'],
     tool:['lara','Aha. Da ist mein Werkzeug wieder!'],ember:['diana','Für die Strandbar hatte ich was anderes im Kopf.']
   })[item.cue]||['martin',item.n%2?'Den Fund markier ich mir auf der Karte.':'Passt gerade noch in die Tasche.'];
   aside(g,line[0],[line[1]])
 }
 function pickup(g,q){
   const s=g.s,id=q.kind,item=gear[id],first=!owns(s,id),old=Math.max(0,s.ammo[id]);
   if(!first&&(item.free||old>=item.stock*2)){
     if(!q.full&&!s.talk){g.msg(item.free?'Schon dabei':item.name+' · Vorrat voll');q.full=true}
     return
   }
   s.ammo[id]=item.free?0:Math.min(item.stock*2,old+item.stock);
   q.gain=s.ammo[id]-old;q.collected=s.time;
   if(first){g.select(id);discover(g,item);g.emit('found',{id})}
   return (first?'Neu · ':'')+item.name+(item.free?'':'  +'+q.gain)
 }
 function refill(s,q){
   const list=[gear[s.selected],...gear].filter(v=>!v.free&&owns(s,v.id)&&s.ammo[v.id]<v.stock*2);
   const a=list.find(v=>v.group===q.category)||list[0];if(!a)return;
   const gain=Math.min(a.stock,2*a.stock-s.ammo[a.id]);s.ammo[a.id]+=gain;return a.name+'  +'+gain
 }
 function visible(s,q){
   const a=gear[q.kind];
   if(a?.secret&&!owns(s,a.id))return false;
   return !prefs.map||prefs.map===1&&!!a||prefs.map===2&&!a||prefs.map===3&&a&&s.favorites[a.group]===a.code
 }
 return {gear,byCode,slots,groups,labels,prefs,owns,compatible,available,stockLabel,valid,init,preferred,shortcut,pickup,refill,visible,aside,banter}
}
})(typeof window==='undefined'?module.exports:window);
