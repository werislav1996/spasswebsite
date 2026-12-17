'use strict';
((L)=>{
 const $=s=>document.getElementById(s);
 const names=L.names=['Martin','Diana','Lara','Ted'];
 const titles=L.titles=['Letzte Verbindung','Nachtschicht','Letzte Talfahrt'];
 const itemNames=L.itemNames={pipe:'Rohrbombe',molotov:'Molotow',kit:'Erste Hilfe',pills:'Tabletten'};
 const paths={
  pistol:'M3 7h45v8H27l-3 7H14l-2 7H2l6-14H3zm14 9-2 4h7l1-4z',
  dual:'M2 3h35v6H20l-2 4H9l-2 7H1L5 9H2zm17 12h35v6H37l-4 9H23l4-9h-8z',
  uzi:'M2 6h8V4h3v2h22v3h6v-2h12v4H40v4H28l1 14h-7l-1-14h-4v6h-5v-6H2z',
  pump:'M1 11h31v2h22v5l-10-2-11 4-6 6-4-3 5-6H7v-2H1z',
  auto:'M1 9h33l5 2h15v8H40l-7-3-4 9h-6l3-10H2zm4 7h15v3H5z',
  m16:'M0 10h14V6h2v4h12V5h11v4h-9v1h12l6-3h7v13l-13-5h-5l-1 9h-6l2-9h-5l-4 11-7-3 5-8H0z',
  mini:'M0 12h15v-2h10V8h-5V4h20v4h-6v2h8v2h13v8l-14-5h-7l-4 6h-6l2-6H0z',
  kit:'M3 6h14V2h20v4h15v23H3zm19 0h10V5H22zm2 4v5h-6v5h6v6h6v-6h6v-5h-6v-5z',
  pills:'M20 2h15v6H20zm0 8h15l2 4v15H18V14zm5 4v3h-4v4h4v4h5v-4h4v-4h-4v-3z',
  molotov:'M27 7h6v7l4 5v11H19V19l5-5V7h2l-3-4-9 2 4-5h8z',
  pipe:'M16 10h22v17H16zm4-4h14v3H20zm6-4h4v4h-4z'
 };
 L.mark=function(canvas){
   const c=canvas.getContext('2d');c.clearRect(0,0,1390,350);
   c.save();c.transform(1,0,-.06,1,25,0);c.fillStyle='#f7efd9';
   const letters={
     L:'M0 0H62V169H139V222H0Z',
     E:'M0 0H148V50H62V85H133V133H62V172H150V222H0Z',
     F:'M0 0H147V52H63V91H134V141H63V222H0Z',
     T:'M0 0H161V55H112V222H49V55H0Z',
     D:'M0 0H82Q166 0 166 81V144Q166 222 84 222H0ZM63 51V171H79Q103 171 103 143V80Q103 51 78 51Z'
   };
   for(const [x,k] of [[5,'L'],[157,'E'],[321,'F'],[480,'T'],[865,'T'],[1038,'E'],[1203,'D']]){
     c.save();c.translate(x,62);c.fill(new Path2D(letters[k]),'evenodd');c.restore();
   }
   c.fillStyle='#ef412e';
   c.fill(new Path2D('M763 23L831 9L718 181L769 173L782 101L846 79L833 165L873 157L860 214L821 220L805 320L740 339L759 230L620 248L637 198Z'));
   let v=42344;
   function rand(){v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296;}
   c.globalCompositeOperation='destination-out';
   for(let i=0;i<14500;i++){
     const x=rand()*1390,y=rand()*350;
     c.globalAlpha=.2+rand()*.76;
     c.fillRect(x,y,rand()**5*5+1,rand()*2.1+.4);
     if(i%39===0){c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*65,y-4);c.lineTo(x+7,y+rand()*2);c.fill();}
   }
   c.restore();
 };
 L.mark($('logo'));
 // Regen im Vordergrund und schwach glimmende Funken, getrennt von der Spielschleife.
 const rain=$('rain'),c=rain.getContext('2d');
 const streaks=Array.from({length:170},()=>[Math.random(),Math.random(),Math.random()]);
 let last=0;
 function drizzle(t){
   if(document.body.classList.contains('still')||document.body.dataset.screen!=='home'||t-last<33)return;
   last=t;
   const w=innerWidth,h=innerHeight;
   if(rain.width!==w||rain.height!==h){rain.width=w;rain.height=h;}
   c.clearRect(0,0,w,h);
   for(const [u,v,q] of streaks){
     const y=(v+t*.00049*(.65+q))%1*(h+46)-23;
     const x=((u-y*.18/w+1)%1)*w;
     c.strokeStyle='rgba(190,217,224,'+(.03+q*.103)+')';
     c.beginPath();c.moveTo(x,y);c.lineTo(x-5*q,y+28*q);c.stroke();
     if(q<.18){
       const s=(v+t*.00005)%1;
       c.fillStyle='rgba(255,132,61,'+Math.sin(s*Math.PI)*.82+')';
       c.fillRect(w*(.27+.73*u)+25*Math.sin(s*11),h*(1-s*.66),q*13,1.8);
     }
   }
 }
 L.rain=drizzle;
 const health=p=>Math.ceil(Math.max(0,p.hp+p.temp));
 function bar(p){
   const regular=p.dead?0:p.down?Math.min(100,p.bleed/1.2):Math.max(0,p.hp);
   return '<div class="bar"><span style="width:'+regular+'%"></span><i style="left:'+regular+'%;width:'+Math.min(100-regular,p.down||p.dead?0:p.temp)+'%"></i></div>';
 }
 function shade(p){return p.dead?'#808180':p.pinned!=null||p.down||health(p)<24?'#ff6956':health(p)<50?'#ffce62':'#a0db7f';}
 const setHTML=(el,s)=>{if(el._last!==s){el._last=s;el.innerHTML=s;}};
 const setText=(el,s)=>{if(el.textContent!==s)el.textContent=s;};
 const pct=n=>Math.max(0,Math.min(1,n));
 L.hud=function(s,hero,subtitle,hit,photo){
   const p=s.heroes[hero],w=L.weapons[p.weapon];
   const cam=$('screen');
   cam.style.filter=p.critical||p.dead?'grayscale(1)':'';
   $('damage').style.opacity=p.dead?0:Math.max(pct(p.hit*4),p.down?.55:health(p)<25?.23:0);
   $('bile').style.opacity=pct(p.marked*.7);
   $('bearing').style.opacity=pct(p.hit*5);
   $('bearing').style.transform='rotate('+((p.hurtYaw||0)-p.yaw)+'rad)';
   $('scope').hidden=!p.zoom;
   $('aim').hidden=p.zoom||p.dead||p.pinned!=null;
   $('aim').style.setProperty('--gap',Math.round(4+(w?.spread||0)*115+p.speed*1.2+140*p.flash)+'px');
   $('confirm').style.opacity=pct(hit*9);
   $('use').querySelector('progress').value=p.progress||p.reload||0;
   setText($('use').firstElementChild,(p.prompt&&$('hud').classList.contains('touch')?p.prompt.replace(/^E\b/,'Aktion'):p.prompt)||(p.reload?'Nachladen':p.overheat?'Überhitzt':''));
   setText($('notice'),subtitle);
   setText($('callout'),p.dead?'Ausgeschieden · Warte auf Rettung':p.pinned!=null?'Festgehalten · Hilfe nötig!':p.down?'Am Boden · Deckung geben':p.critical?'Kritisch · Erste Hilfe nötig':p.marked>0?'Markiert · Horde im Anmarsch':'');
   const label=(s.mode==='survival'?'Überleben · Welle '+s.wave:titles[s.level>>2]+' / 0'+(s.level%4+1));
   const objective=$('objective');
   if(objective.dataset.label!==label){objective.dataset.label=label;objective.replaceChildren(document.createElement('small'),document.createElement('span'));objective.firstChild.textContent=label;}
   setText(objective.lastChild,s.objective);
   const teamKey=s.heroes.map(h=>[h.hp|0,h.temp|0,h.bleed|0,h.dead,h.critical,h.down,h.pinned].join('/')).join('|')+'@'+hero;
   if($('team')._key!==teamKey){
    $('team')._key=teamKey;
    setHTML($('team'),s.heroes.filter(m=>m.id!==hero).map(m=>'<div class="mate" style="--life:'+shade(m)+'"><img src="'+L.portraits[m.id]+'" alt=""><div>'+names[m.id]+'<b>'+(m.dead?'†':m.pinned!=null?'!':m.down?'+':m.critical?'!!':'')+'</b>'+bar(m)+'</div></div>').join(''));
   }
   setHTML($('health'),'<b style="color:'+shade(p)+'">+ '+(p.down?Math.ceil(p.bleed):health(p))+'</b>'+bar(p));
   $('health').style.setProperty('--life',shade(p));
   const slots=[p.primary,p.dual?'dual':'pistol',p.throwable,p.kit?'kit':null,p.pills?'pills':null];
   setHTML($('slots'),slots.map((key,i)=>'<button data-slot="'+(i+1)+'" aria-label="'+(L.weapons[key]?.name||itemNames[key]||'Leer')+'" aria-pressed="'+(p.slot===i+1)+'" '+(key?'':'disabled')+'><small>'+(i+1)+'</small><svg viewBox="0 0 56 32"><path fill-rule="evenodd" d="'+(paths[key]||'')+'"/></svg></button>').join(''));
   const count=p.weapon==='turret'?p.mag+'%':p.mag;
   setHTML($('ammo'),'<label>'+(p.light?'☼ ':'')+(w?.name||itemNames[p.weapon]||'')+'</label>'+(w?'<strong style="color:'+(p.mag<=3?'#ff9c77':'inherit')+'">'+count+'</strong><small>/ '+(p.reserve<0?'∞':p.reserve)+'</small>':''));
 };
})(L4);
