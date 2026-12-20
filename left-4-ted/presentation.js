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
 const controls=Object.fromEntries([...$('touch').querySelectorAll('button')].map(b=>[b.dataset.key,b]));
 const icon={
   pause:'M8 5v14M16 5v14',light:'M8 9h8l-2 4v8h-4v-8zM12 2v3M4 4l2 2m14-2-2 2',
   zoom:'M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0M2 12h6m8 0h6M12 2v6m0 8v6',
   crouch:'M15 5a2 2 0 1 1 4 0 2 2 0 0 1-4 0M14 8l-7 6 8 1-1 6M8 15l-4 5h5m3-10 4 2 5-3',
   jump:'M13 5a2 2 0 1 1 4 0 2 2 0 0 1-4 0M14 8l-4 6-6 4m6-4 7-2-2 6M5 12l5-4h5l5-6',
   reload:'M19 9a8 8 0 1 0 0 7M19 4v6h-6M11 9v6h2V9l-1-2z',
   use:'M8 12V4a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v5-3a1.5 1.5 0 0 1 3 0v4-2a1.5 1.5 0 0 1 3 0v5l-3 6H9l-6-8c-1-2 1-3 2-2l3 3z',
   shove:'M4 9h7v8H4m8-12 7 7-7 7m4-15 7 8-7 8',
   heal:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
   toss:'M5 16h6v6H5zM8 13C8 6 14 2 21 6m-5 2 5-2-2-4',
   warning:'M12 3 1.5 21h21ZM12 9v5m0 3v.2'
 };
 const symbol=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icon[k]+'"/></svg>';
 const crosshair=controls.fire.innerHTML;
 function label(k,text,symbolKey=k){
   const b=controls[k];
   setHTML(b,symbol(symbolKey)+(text?'<span>'+text+'</span>':''));
 }
 for(const [k,t] of Object.entries({pause:'',light:'Licht',zoom:'Zoom',crouch:'Ducken',jump:'Sprung',reload:'Laden',use:'Aktion'}))label(k,t);
 function visible(el,on){if(el.hidden===!!on)el.hidden=!on;}
 function pressed(el,on){
   const value=String(!!on);
   if(el.getAttribute('aria-pressed')!==value)el.setAttribute('aria-pressed',value);
 }
 const action=$('use'),caption=action.firstElementChild,meter=action.querySelector('progress');
 const key=document.createElement('kbd'),description=document.createElement('span');
 caption.replaceChildren(key,description);
 const notice=$('notice'),callout=$('callout');
 const speaker=document.createElement('b'),words=document.createElement('span'),triangle=document.createElement('i');
 triangle.innerHTML=symbol('warning');
 notice.replaceChildren(triangle,speaker,words);
 // Das Ziel bleibt unabhängig von der persönlichen Aktion. Beim Heli
 // kann die Gruppe die Zone halten, während jemand sein Magazin wechselt.
 const objective=$('objective'),chapter=document.createElement('small'),goal=document.createElement('span');
 const zone=document.createElement('progress');
 zone.max=1;
 objective.replaceChildren(chapter,goal,zone);
 function progress(el,value,text){
   visible(el,value>0);
   const current=pct(value||0);
   if(el.value!==current)el.value=current;
   if(value>0){
     if(el.getAttribute('aria-label')!==text)el.setAttribute('aria-label',text);
   }
 }
 const threats={springer:'Springer',faenger:'Fänger',blaeh:'Aufgeblähter',koloss:'Koloss',trauernde:'Trauernde',
   shield:'Schildträger',rammer:'Rammbock',acid:'Ätzer'};
 const sceneHint=$('siteEvent'),attackSide=$('attackSide');
 const [arrow,eventName,direction,timer]=sceneHint.children;
 const bearings=['vorne','vorne rechts','rechts','hinten rechts','hinten','hinten links','links','vorne links'];
 const locations={
   glass:['Scheibe reisst','Hupe klemmt'],bell:['Glockenturm','Glockenschlag'],
   train:['Zug naht','Zug fährt vorbei'],wagon:['Kupplung','Wagen rollt'],
   bus:['Bus löst Bremse','Bus rollt'],grille:['Gitter rattert','Gitter senkt sich'],
   bed:['Quarantänetür','Bett rollt'],vent:['Windböe','Gitter schlägt auf'],
   snow:['Schnee am Dach','Schnee rutscht'],logs:['Kette spannt sich','Stämme rollen'],
   smoke:['Fahrzeugbrand','Rauch im Tunnel'],cabin:['Betriebsgondel','Nebenbahnsteig']
 };
 const flanks={wagon:'Flanke am Gleis',vent:'Flanke am Gitter'};
 // Die Meldung zum Raum hat eine eigene Zeile. Ein laufender Hilferuf oder
 // der Fortschrittsbalken am Schalter dürfen die Frist nie verdrängen.
 function encounter(s,p,view){
   const incident=s.incident,warning=s.warning;
   const local=incident&&['warning','active'].includes(incident.phase)&&s.time<incident.until;
   const a=s.scene,eye=view?.viewer||p;
   // Eine optionale Bedienung weist auf den Schalter. Für die laufende
   // Rettung, Spieler in Not und die echte Flanke bleibt das Feld frei.
   const site=a&&locations[a.kind]&&(a.phase==='warning'||a.phase==='active')&&a.until>s.time&&
     (!s.rescue||s.rescue.phase==='idle'||s.rescue.phase==='defend')&&!p.dead&&!p.down&&p.pinned==null&&!p.marked&&!p.progress&&
     !s.heroes.some(q=>!q.dead&&(q.down||q.pinned!=null))&&Math.hypot(a.x-eye.x,a.z-eye.z)<32;
   const source=local?incident:warning&&s.time<warning.until?warning:site?a:null;
   visible(attackSide,!!view?.danger);
   if(view?.danger)setText(attackSide,view.danger.text);
   visible(sceneHint,!!source);
   if(!source)return;
   const control=source===a&&view?.scene?.control;
   const target=control||source;
   const dx=target.x-eye.x,dz=target.z-eye.z;
   const angle=Math.atan2(dx,-dz)-(view?.yaw??eye.yaw);
   const sector=(Math.round(angle*4/Math.PI)%8+8)%8;
   const close=Math.hypot(dx,dz)<.52;
   const active=source.phase==='active';
   const sensor=p.prompt?.includes('Alarm abschalten')?'Sensor aktiv':'Alarm abschalten';
   const offer=control&&!p.prompt?.includes(control.label);
   const label=source===a?(offer?control.label:a.side&&flanks[a.kind]||locations[a.kind][active?1:0]):
     source.kind==='blackout'?active?'Notlicht':'Stromausfall':
     source.kind==='alarm'?active?'Sirene':sensor:source.kind==='flank'?'Zweite Gruppe':'Hinterhalt';
   const phase=source.kind+(active?'-active':'');
   if(sceneHint.dataset.phase!==phase)sceneHint.dataset.phase=phase;
   sceneHint.classList.toggle('optional',!!control);
   const remaining=Math.max(.1,Math.ceil((source.until-s.time)*10-1e-7)/10);
   const action=source.kind==='blackout'&&active&&!eye.light;
   setText(eventName,label);
   setText(direction,action?'Lampe an':close?'hier':bearings[sector]);
   setText(timer,remaining.toFixed(1)+' s');
   arrow.style.transform='rotate('+(view?.motion===false?sector*Math.PI/4:angle)+'rad)';
   arrow.classList.toggle('at',close);
   const duration=Math.max(.1,source.until-(source.at??(source.until-(source.kind==='flank'?1.2:1.5))));
   sceneHint.style.setProperty('--left',pct((source.until-s.time)/duration));
 }
 function warnings(s,p,subtitle,say,kind){
   const reason=say?.reason;
   const warning=reason==='warning'||reason==='alarm'||reason==='grab'||reason==='help'||reason==='marked'||
     (!reason&&Object.values(threats).some(t=>subtitle?.includes(t+'!')));
   const trapped=s.heroes.find(q=>!q.dead&&q.pinned!=null);
   const fallen=s.heroes.find(q=>!q.dead&&q.down);
   let urgent='';
   if(p.dead)urgent='Ausgeschieden · Warte auf Rettung';
   else if(p.pinned!=null){
     const enemy=s.enemies?.find(e=>e.id===p.pinned);
     urgent=(threats[enemy?.kind]||'Angreifer')+' hält dich fest';
   }else if(p.down)urgent='Am Boden · Mit der Pistole decken';
   else if(trapped&&!(reason==='grab'&&say.who===trapped.id))urgent=trapped.name+' befreien!';
   else if(fallen&&kind!=='revive'&&!(reason==='help'&&say.who===fallen.id))urgent=fallen.name+' braucht Hilfe!';
   else if(p.marked>0&&reason!=='marked')urgent='Markiert · Horde im Anmarsch';
   else if(p.critical&&!warning)urgent='Kritisch · Erste Hilfe nötig';
   setText(callout,urgent);
   const name=names[say?.speaker],prefix=name&&subtitle?.startsWith(name+': ')?name+': ':'';
   visible(notice,!!subtitle);
   visible(triangle,warning);
   notice.classList.toggle('urgent',warning);
   setText(speaker,prefix);
   setText(words,subtitle?.slice(prefix.length)||'');
   // Während des Rufs verschwindet Beute kurz. Eine dauerhafte Warnung
   // darf den Hinweis auf ein benötigtes Erste-Hilfe-Set nie sperren.
   return warning;
 }
 // Ältere Koop-Stände enthalten nur den formatierten Hinweis.
 function useKind(p){
   if(p.useKind)return p.useKind;
   const text=p.prompt||'';
   if(/aufhelfen/.test(text))return 'revive';
   if(/^E halten/.test(text))return 'task';
   if(/^E\b/.test(text))return /Molotow|Rohrbombe|Munition|Pistole|Uzi|Gewehr|flinte|Tabletten|Hilfe-Set/i.test(text)?'loot':'use';
   if(p.weapon==='kit')return 'heal';
   return '';
 }
 function handling(p,w,kind,danger,touch,helper){
   const awake=!p.dead&&p.pinned==null,free=awake&&!p.down,mobile=free&&p.mounted==null;
   const canUse=free&&['loot','use','task','revive'].includes(kind);
   const helping=p.weapon==='kit'&&p.healTarget!=null;
   const self=p.weapon==='kit'&&p.hp<100,pills=p.weapon==='pills'&&p.hp+p.temp<100;
   const loading=p.reload>0&&awake;
   const throwItem=p.weapon==='molotov'||p.weapon==='pipe';
   const holding=p.progress>0&&(kind==='task'||kind==='revive');
   const fire=awake&&!holding&&(w&&(p.mag>0||p.reserve!==0)||self||pills||throwItem)&&!p.overheat&&
     (!loading||w?.pellets>1&&p.mag>0);
   visible(controls.light,awake);
   visible(controls.zoom,mobile&&p.weapon==='mini'&&!loading&&p.aidTarget==null);
   visible(controls.crouch,mobile);visible(controls.jump,mobile&&!p.progress);
   visible(controls.shove,mobile&&!holding);visible(controls.fire,fire);
   visible(controls.reload,awake&&p.mounted==null&&w&&p.mag<w.mag&&p.reserve!==0&&!loading&&!p.progress);
   visible(controls.use,canUse);
   const useLabel=kind==='revive'?'Retten':'Aktion';
   label('use',useLabel);
   visible($('pad'),mobile);
   pressed(controls.light,p.light);pressed(controls.zoom,p.zoom);pressed(controls.crouch,p.crouch);
   label('shove',helping?'Helfen':'Stoss',helping?'heal':'shove');
   if(throwItem)label('fire','Werfen','toss');
   else if(self||pills)label('fire',self?'Verband':'Nehmen','heal');
   else setHTML(controls.fire,crosshair);
   const trigger=throwItem?'Werfen':self?'Verband anlegen':pills?'Tabletten nehmen':'Feuern';
   if(controls.fire.ariaLabel!==trigger)controls.fire.ariaLabel=trigger;

   let text='',hint='',amount=0,mode=kind;
   const prompt=(p.prompt||'').replace(/^E(?: halten)?\s*·\s*/,'');
   if(free&&p.progress>0){
     text=prompt;
     amount=p.progress;
     if(kind==='heal'){
       const own=prompt==='Verband anlegen';
       hint=touch?(own?'Verband':'Helfen'):(own?'Feuer':'Stoss');
     }else hint=touch?useLabel:'E halten';
   }else if(free&&(kind==='revive'||kind==='task')){
     hint=touch?useLabel+' halten':'E halten';text=prompt;
   }else if(loading){
     mode='reload';text='Nachladen';amount=p.reload;
   }else if(helper){
     mode=helper.useKind;
     text=names[helper.id]+(mode==='revive'?' hilft dir auf':' verbindet dich');
     amount=helper.progress;
   }else if(canUse&&!(kind==='loot'&&danger)){
     hint=kind==='task'?(touch?'Aktion halten':'E halten'):(touch?'Aktion':'E');text=prompt;
   }else if(free&&(kind==='wait'||kind==='zone'))text=prompt;
   else if(free&&kind==='heal'){
     if(helping){hint=touch?'Helfen halten':'Stoss halten';text=names[p.healTarget]+' versorgen';}
     else if(self){hint=touch?'Verband halten':'Feuer halten';text='Mich heilen';}
   }else if(free&&!danger){
     if(throwItem||pills){hint=touch?'':'Feuer';text=trigger;}
     else if(!kind&&prompt&&w)text=prompt;
   }
   if(action.dataset.kind!==mode)action.dataset.kind=mode;
   visible(action,!!text);setText(key,hint);setText(description,text);
   progress(meter,amount,text);
   return free;
 }
 L.hud=function(s,hero,subtitle,hit,say=null,view=null){
   const p=s.heroes[hero],w=L.weapons[p.weapon],touch=$('hud').classList.contains('touch');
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
   const kind=useKind(p);
   const danger=warnings(s,p,subtitle,say,kind);
   encounter(s,p,view);
   // Derselbe Griff wie im Modell. Die beiden Zeiten werden nie addiert.
   let helper=null;
   for(const q of s.heroes)if(q!==p&&q.aidTarget===p.id&&q.progress>(helper?.progress||0))helper=q;
   const free=handling(p,w,kind,danger,touch,helper);
   setText(chapter,s.mode==='survival'?'Überleben · Welle '+s.wave:titles[s.level>>2]+' / 0'+(s.level%4+1));
   setText(goal,s.objective);
   const landing=s.rescue?.kind==='heli'&&s.rescue.phase==='action';
   progress(zone,landing?s.rescue.progress:0,s.objective);
   objective.classList.toggle('contested',!!(landing&&s.rescue.contested));
   const teamKey=s.heroes.map(h=>[h.hp|0,h.temp|0,h.bleed|0,h.dead,h.critical,h.down,h.pinned].join('/')).join('|')+'@'+hero;
   if($('team')._key!==teamKey){
    $('team')._key=teamKey;
    setHTML($('team'),s.heroes.filter(m=>m.id!==hero).map(m=>'<div class="mate" style="--life:'+shade(m)+'"><img src="'+L.portraits[m.id]+'" alt=""><div>'+names[m.id]+'<b>'+(m.dead?'†':m.pinned!=null?'!':m.down?'+':m.critical?'!!':'')+'</b>'+bar(m)+'</div></div>').join(''));
   }
   setHTML($('health'),'<b style="color:'+shade(p)+'">+ '+(p.down?Math.ceil(p.bleed):health(p))+'</b>'+bar(p));
   $('health').style.setProperty('--life',shade(p));
   const slots=[p.primary,p.dual?'dual':'pistol',p.throwable,p.kit?'kit':null,p.pills?'pills':null];
   setHTML($('slots'),slots.map((key,i)=>'<button data-slot="'+(i+1)+'" aria-label="'+(L.weapons[key]?.name||itemNames[key]||'Leer')+'" aria-pressed="'+(p.mounted==null&&p.slot===i+1)+'" '+(key&&free?'':'disabled')+'><small>'+(i+1)+'</small><svg viewBox="0 0 56 32"><path fill-rule="evenodd" d="'+(paths[key]||'')+'"/></svg></button>').join(''));
   const count=p.weapon==='turret'?p.mag+'%':p.mag;
   setHTML($('ammo'),'<label>'+(p.light?'☼ ':'')+(p.overheat?'Überhitzt':w?.name||itemNames[p.weapon]||'')+'</label>'+(w?'<strong style="color:'+(p.mag<=3?'#ff9c77':'inherit')+'">'+count+'</strong><small>/ '+(p.reserve<0?'∞':p.reserve)+'</small>':''));
 };
})(L4);
