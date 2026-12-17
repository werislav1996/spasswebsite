/* Transient arcade animation and persistent, bounded changes to the scenery. */
(function(root){
'use strict';
root.installSpectacle=function(MC){
 const {distance,gear,clamp}=MC;
 const props=[
  ['pier-set','set',2667,2123],['market-stand','stall',717,987],['kiosk-window','glass',644,518],
  ['station-sign','sign',2513,481],['station-window','glass',2295,486],['yard-set','set',1714,1635],
  ['museum-sign','sign',3421,-780],['east-window','glass',4530,1680],['pass-sign','sign',1187,-3480],
  ['field-stall','stall',7575,-1490],['lake-sign','sign',8658,1747],['old-sign','sign',746,477,true]
 ].map(([key,kind,x,y,town=false])=>({key,kind,x,y,town}));
 function valid(s){
   if(s.marks!=null&&(!Array.isArray(s.marks)||s.marks.length>48||!s.marks.every(q=>q&&
     ['fire','soot','broken','fog'].includes(q.kind)&&typeof q.town==='boolean'&&(q.kind!=='broken'||typeof q.key==='string')&&[q.x,q.y,q.at,q.end].every(Number.isFinite))))return false;
   return s.comments==null||typeof s.comments==='object'&&!Array.isArray(s.comments)&&Object.values(s.comments).every(Number.isFinite)
 }
 function init(s){
   s.banter=[];s.visual=[];s.spinAngle=0;s.spin=0;s.kick=0;s.marks??=[];
   for(const q of s.marks)delete q.retry
 }
 function visible(s,q){return q.town===!!s.oldTown}
 function add(s,q){
   if(s.marks.length>=48){const i=s.marks.findIndex(p=>p.kind!=='fire');if(i<0)return;s.marks.splice(i,1)}
   s.marks.push(q);return q
 }
 function puff(s,p,cue,duration,a=0){
   if(s.visual.length>=48)s.visual.shift();
   s.visual.push({x:p.x,y:p.y,cue,at:s.time,duration,a})
 }
 function begin(g,item,a,origin){
   const s=g.s,p=origin||s.player,power=item.group===4;
   if(power||item.cue==='heavy')s.kick=power?.12:.06;
   if(item.toss||item.close)return;
   const cue=item.cue==='flame'?'jet':item.cue==='spin'?'spin':item.cue==='spark'?'spark':'pulse';
   puff(s,p,cue,.23,a);if(s.player.inCar)s.visual.at(-1).window=true;
   if(!item.secret&&item.group!==6&&cue!=='jet')puff(s,p,'brass',.52,a)
 }
 function ignite(g,p){
   const s=g.s;
   const old=s.marks.find(q=>visible(s,q)&&q.kind==='fire'&&distance(q,p)<108);
   if(old)return old;
   if(s.marks.filter(q=>q.kind==='fire').length>=6)return;
   const at=s.time,site=g.safePlace(p,8);
   const fire=add(s,{...site,town:!!s.oldTown,kind:'fire',at,end:at+([1,4].includes(s.weather)?7:12)});
   for(const v of s.pedestrians)if(!v.down&&!v.inside&&distance(v,site)<138){
     v.startle={x:site.x,y:site.y,at:s.time+distance(v,site)/400}
   }
   for(const c of s.cars)if(c.traffic&&c.active&&distance(c,site)<113)c.brakeAt=Math.max(c.brakeAt||0,.84);
   if(!s.oldTown&&site.y>1880&&site.x>2250&&site.x<3150)
     MC.Kit.aside(g,'diana',['Am Pier drehen sie wieder einen Film. Hoffentlich ist das nur die Kulisse!','Ich wollte am Pier eigentlich nur Glacé holen.']);
   return fire
 }
 function broken(s,p){return s.marks.some(q=>q.kind==='broken'&&q.key===p.key&&q.end>s.time)}
 function touch(g,q,contact){
   const s=g.s,item=gear[q.type]||gear[1];
   const obj=contact?(contact.kind==='prop'?contact.v:null):props.find(p=>visible(s,p)&&!broken(s,p)&&distance(p,q)<(p.kind==='sign'?15:26));
   if(obj){
     add(s,{...obj,town:!!s.oldTown,kind:'broken',at:s.time,end:s.time+42});
     puff(s,obj,obj.kind==='glass'?'glass':'chips',.72);
     g.emit('prop',{kind:obj.kind});if(obj.kind==='set'&&item.cue!=='tool')ignite(g,obj);
     if(item.cue==='tool')g.msg('Requisite geöffnet');
     return true
   }
   if(item.secret||item.cue==='tool')return false;
   const c=contact?contact.v:MC.Transit.nearby(s,q).find(v=>v.active&&v.type!==8&&v.id!==s.player.inCar&&
      Math.abs(v.x-q.x)<150&&Math.abs(v.y-q.y)<150&&MC.Layout.overlaps(v,{...q,angle:q.a,len:2,w:2},-6));
   if(!c)return false;
   if(c.ally)return true;
   if(c.directed||c.id===s.player.inCar||c.damageCooldown<=0){
     c.damageCooldown=.38;c.dents??={};const angle=Math.atan2(q.y-c.y,q.x-c.x)-c.angle;
     const side=contact?.side||['front','right','rear','left'][(4+Math.round(angle*2/Math.PI))%4];
     const parked=s.freePlay&&MC.Work.ready(s)&&c.id.startsWith('park-')&&!c.traffic&&!c.purchased&&!c.occupied;
     c.glass=side;c.spark=s.time+.16;
     if(c.id===s.player.inCar){
       if(!s.player.safe&&c.health<=9&&!c.disabledUntil){
         c.disabledUntil=s.time+1.6;c.health=1;c.speed=0;g.msg('Motor aus · E zum Aussteigen')
       }else if(!c.disabledUntil)g.damage(9,side)
     }
     else if(parked||c.directed)MC.Driving.damage(g,c,15,side);
     else{
       c.dents[side]=Math.min(1,(c.dents[side]||0)+.22);
       c.health=Math.max(1,c.health-15)
     }
     c.stun=Math.max(.4,c.stun||0);
     puff(s,q,'chips',.7,q.a);
     if(c.health<=25&&!c.directed&&c.id!==s.player.inCar){
       ignite(g,c);
       MC.Kit.aside(g,'lara',['Den Lack krieg ich hin. Aber das riecht nach einem langen Abend.','Sag mal, sammeln wir heute Beulen?'])
     }
   }
   return true
 }
 function land(g,q,wall=false){
   const s=g.s,a=gear[q.type]||gear[1],cue=a.cue;
   if(cue==='fog')add(s,{x:q.x,y:q.y,kind:'fog',town:!!s.oldTown,at:s.time,end:s.time+5.5});
   if(cue==='flame'||cue==='ember')ignite(g,q);
   if(cue==='ember')g.emit('prop',{kind:'glass'});
   if(cue==='paper')g.emit('party');
   if(cue==='flash'||cue==='fog')g.emit('fizz',{id:q.type});
   if(cue==='burst'||cue==='pop'){s.kick=.17;g.emit('rumble')}
   if(a.toss||a.secret||['burst','spark','dust'].includes(cue))puff(s,q,cue,a.secret?1.3:.78,q.a);
   else if(wall)puff(s,q,'dust',.44,q.a);
   if(wall&&!a.secret&&!s.oldTown){
     const b=s.buildings.find(b=>['glass','awning','market','patio'].includes(b.style)&&MC.Layout.solid(b,q.x,q.y,6));
     if(b&&!broken(s,{key:b.uid})){
       add(s,{key:b.uid,x:q.x,y:q.y,kind:'broken',town:false,at:s.time,end:s.time+30});
       puff(s,q,'glass',.7);g.emit('prop',{kind:'glass'})
     }
   }
 }
 function tick(g,dt,input){
   const s=g.s;
   MC.Kit.banter(g);
   const active=!s.player.inCar&&gear[s.selected].cue==='spin';
   s.spin=active?clamp(s.spin+dt*(input.attack&&s.ammo[s.selected]>0?3:-1.8),0,1):0;
   if(s.spin>.05&&!input.attack&&!s.visual.some(v=>v.cue==='steam'))puff(s,s.player,'steam',.55,s.player.angle);
   s.spinAngle=(s.spinAngle+dt*s.spin*26)%(Math.PI*2);s.kick=Math.max(0,s.kick-dt);
   if(s.visual.length)s.visual=s.visual.filter(p=>p.at+p.duration>s.time);
   for(const q of s.marks){
     if(q.kind!=='fire')continue;
     if(q.end<=s.time){q.kind='soot';q.end+=26;continue}
     if(!visible(s,q)||q.retry>s.time||s.responses.some(r=>r.subject===q))continue;
     MC.Streets.dispatch(g,'fire',q);q.retry=s.time+1
   }
   if(s.marks.length)s.marks=s.marks.filter(q=>q.end>s.time)
 }
 return {valid,init,begin,land,ignite,touch,tick,visible,props,broken}
}
})(typeof window==='undefined'?module.exports:window);
