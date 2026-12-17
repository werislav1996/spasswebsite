/* Keyboard, mouse and touch share one draft selection. Escape discards it. */
(function(MC){
'use strict';
const K=MC.Kit,{gear}=MC;
function node(tag,cls,text){
 const el=document.createElement(tag);el.className=cls;if(text!=null)el.textContent=text;return el
}
function button(cls,title,fn){
 const el=node('button',cls,title);el.type='button';el.onclick=fn;return el
}
function open(root,game,close){
 const s=game.s,stars=s.favorites.slice(),dial=node('div','dial'),info=node('section','kitInfo');
 let id=s.selected,group=gear[id].group,drag=null;
 const center=button('hub','',()=>pick(0));
 const label=node('span','hubLabel'),index=node('span','hubIndex');
 center.setAttribute('aria-label','0 · Freie Hände');center.append(index,label);
 const wedges=K.groups.map((name,k)=>{
   if(!k)return center;
   const b=button('wedge','',()=>category(k));
   b.dataset.group=k;b.setAttribute('aria-label',k+' · '+name);
   const a=(k-1)*Math.PI/4;
   b.style.left=(50+Math.sin(a)*37)+'%';b.style.top=(50-Math.cos(a)*37)+'%';
   return b
 });
 dial.append(...wedges);
 const count=node('p','kitCount'),title=node('h3','kitHeading'),list=node('div','kitList'),foot=node('div','kitFoot');
 const ok=button('accept','Wählen',confirm),cancel=button('back','Zurück',close);
 const hint=node('p','kitHint');
 title.setAttribute('aria-live','polite');foot.append(cancel,ok);
 info.append(count,title,list,hint,foot);root.replaceChildren(dial,info);
 function pick(i,focus=false){
   id=i;group=gear[i].group;render();
   if(focus)list.querySelector('.chosen')?.focus({preventScroll:true})
 }
 function category(k){
   if(!k){pick(0);return}
   if(group===k){step(1);return}
   pick((K.byCode[stars[k]]||K.preferred(s,k)).id)
 }
 function step(d){
   const choices=K.slots[group],i=choices.findIndex(v=>v.id===id);
   pick(choices[(i+d+choices.length)%choices.length].id,true)
 }
 function star(v){
   if(!v.id||!K.owns(s,v.id))return;
   stars[group]=stars[group]===v.code?null:v.code;render();
   list.querySelector('[data-star="'+v.id+'"]')?.focus({preventScroll:true})
 }
 function marker(){
   if(!id||K.owns(s,id)||gear[id].secret||!MC.Work.ready(s)||s.pin?.lap!=null)return;
   return s.pickups.find(a=>a.kind===id&&!(a.wait>0))
 }
 function confirm(){
   const drop=marker();
   if(drop){
     s.pin={x:drop.x,y:drop.y,label:gear[id].name};s.favorites=stars;
     game.msg('Markiert · '+gear[id].name);game.save();close();return
   }
   if(!K.owns(s,id)||!game.select(id))return;
   s.favorites=stars;
   if(s.freePlay)game.save();
   close()
 }
 function render(){
   const q=gear[id],owned=K.owns(s,id);
   for(let k=1;k<wedges.length;k++){
     const v=group===k?q:K.byCode[stars[k]]||K.preferred(s,k),b=wedges[k];
     const available=K.slots[k].filter(a=>K.owns(s,a.id)).length;
     b.classList.toggle('current',k===group);b.classList.toggle('locked',!available||!K.compatible(s,v.id));
     b.setAttribute('aria-pressed',String(group===k));
     b.replaceChildren(MC.KitArt.thumbnail(v.id),node('span','',k+' '+K.labels[k]));
     b.setAttribute('aria-label',k+' · '+K.groups[k]+' · '+available+' entdeckt')
   }
   center.classList.toggle('current',id===0);
   index.textContent=id?q.code:'0';label.textContent=id?(owned?q.name:'Unentdeckt'):'Freie Hände';
   count.textContent='INVENTAR   /   '+String(gear.slice(1).filter(a=>K.owns(s,a.id)).length).padStart(2,'0')+' VON 26';
   title.textContent=K.groups[group];list.replaceChildren();
   for(const v of K.slots[group]){
     const has=K.owns(s,v.id),chosen=v.id===id;
     const row=node('div','kitRow'+(chosen?' chosenRow':''));
     const choose=button('kitPick'+(chosen?' chosen':''),'',()=>pick(v.id,true));
     choose.setAttribute('aria-pressed',String(chosen));
     const name=node('span','kitName',v.secret&&!has?'Geheimfund':v.name);
     const status=!K.compatible(s,v.id)?'Nur zu Fuss':v.id?K.stockLabel(s,v.id):'Neutral';
     name.append(node('small','',status+(v.id===s.selected?'  ·  Aktiv':'')));
     if(v.id)choose.append(MC.KitArt.thumbnail(v.id));
     choose.append(name);row.append(choose);
     if(has&&v.id){
       const fav=stars[group]===v.code,b=button('kitStar',fav?'★':'☆',()=>star(v));
       b.dataset.star=v.id;b.setAttribute('aria-label',v.name+' als Favorit');b.setAttribute('aria-pressed',String(fav));row.append(b)
     }
     list.append(row)
   }
   const canMark=!!marker();ok.disabled=!K.compatible(s,id)||!owned&&!canMark;ok.textContent=owned?'Wählen':canMark?'Fund markieren':'Gesperrt';
   const drop=s.pickups.find(a=>a.kind===id);
   hint.textContent=!K.compatible(s,id)?'Im Fahrzeug nur Pistolen und MP.':!owned?q.secret?({cat:'Ted wartet am Kiosk.',paper:'Diana hat im Werkhof gefeiert.',burger:'Ein Picknick östlich vom Auenhof.',cheese:'Käseferien auf der Passhöhe.'})[q.cue]:
     drop?'Fundort · '+(s.oldTown?'Altstadt':MC.district(drop)):'Fundort · Hauptkarte':
     !id?'0 legt die Ausrüstung ab.':q.cue==='wide'?'Erweiterte Draufsicht · 0 beendet sie.':q.cue==='tool'?'Öffnet markierte Filmkisten.':'★ als Favorit merken · 0 für freie Hände'
 }
 dial.onpointerdown=e=>{
   if(e.button!==0)return;
   drag={x:e.clientX,y:e.clientY,pointer:e.pointerId,last:-1}
 };
 dial.onpointermove=e=>{
   if(!drag||drag.pointer!==e.pointerId||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;
   const r=dial.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
   const k=Math.hypot(x,y)<r.width*.18?0:1+(Math.round(Math.atan2(x,-y)*4/Math.PI)+8)%8;
   if(!dial.hasPointerCapture(e.pointerId))dial.setPointerCapture(e.pointerId);
   if(k!==drag.last){drag.last=k;if(group!==k)category(k)}
 };
 dial.onpointerup=dial.onpointercancel=()=>{drag=null};
 dial.onwheel=e=>{e.preventDefault();step(Math.sign(e.deltaY))};
 function key(e){
   const k=e.code;
   if(k==='Escape'||k==='Tab'&&!e.shiftKey&&e.target===document.body){close();return}
   if(k==='Tab'){
     const all=[...root.querySelectorAll('button:not(:disabled)')],at=all.indexOf(document.activeElement);
     all[(at+(e.shiftKey?-1:1)+all.length)%all.length].focus();return
   }
   if(/^Digit[0-8]$/.test(k)){category(Number(k[5]));wedges[group].focus();return}
   if(k==='ArrowRight'||k==='ArrowLeft'){category(1+(group+(k==='ArrowRight'?0:6))%8);wedges[group].focus();return}
   if(['ArrowUp','ArrowDown','KeyW','KeyS','KeyQ'].includes(k)){step(k==='ArrowUp'||k==='KeyW'?-1:1);return}
   if(k==='KeyF'){star(gear[id]);return}
   if(k==='Enter'||k==='Space'){
     const el=document.activeElement;
     if(el===cancel||el.classList.contains('kitStar')||el.classList.contains('kitPick')&&!el.classList.contains('chosen')||
       el.dataset.group&&Number(el.dataset.group)!==group||el===center&&id)el.click();
     else confirm()
   }
 }
 render();wedges[group].focus({preventScroll:true});return {key}
}
MC.KitWheel={open}
})(window.MC);
