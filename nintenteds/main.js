import {createWorld,roomNames,furniture} from './rooms/world.js';
import {gifts} from './ted/gifts.js';
import {createTed,isSleeping,motions} from './ted/model.js';
import {createActor} from './ted/actor.js';
import {rank,remember} from './ted/behavior.js';
import {createPlay} from './toys/play.js';
import {createView} from './core/view.js';
import {createAudio} from './core/audio.js';
import {save,load,defaultState,addPhoto} from './core/storage.js';
import {installInput} from './core/input.js';
import {icon,button as btn} from './ui/icons.js';
import {createPanels} from './ui/panels.js';
const $=id=>document.getElementById(id);
const T=THREE;
const debug=new URLSearchParams(location.search).has('dev');
function notify(message){
  $('toast').textContent=message;$('toast').hidden=false;
  clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('toast').hidden=true,3400);
}
async function init(){
  const canvas=$('scene');
  if(!canvas.getContext('webgl2',{antialias:true}))throw Error('Ted braucht WebGL 2. Aktiviere die Hardwarebeschleunigung oder öffne das Spiel in einem aktuellen Browser.');
  const state=debug?defaultState():load(),scene=new T.Scene(),audio=createAudio(),ted=createTed();
  scene.add(ted.root);audio.setVolumes(state.settings.volumes);
  const world=createWorld(scene);world.restore(state.layout);
  const view=createView(canvas,scene,ted,world,state);
  const actor=createActor({world,ted,state,audio,notify});
  const updateGifts=gifts(scene,actor,ted);
  const play=createPlay({scene,world,cat:actor.cat,yaw:actor.yaw,go:actor.go,act:actor.act,ted,state,
    reward(coins,trust,reason){actor.reward(coins,trust,reason);remember(state,'play','Unser erster Spielmoment');if(play.mode===6)remember(state,'trick','Das erste Kunststück');},audio,notify,camera:view.camera});
  const g={state,canvas,scene,world,view,audio,actor,ted,play,mode:'intro',hidden:false,brush:'',placement:'',paused:false,
    filter:'none',filters:{none:'none',warm:'sepia(.24) saturate(1.16)',cool:'hue-rotate(14deg) saturate(.83)',mono:'grayscale(1)'},
    photoHour:-1,saving:!debug,focusFor:0,dev:debug?{snap:false,speed:1,noAI:true,hour:null,purr:0}:null,
    notify,visit,call,place,visitSpot,save:persist,shot,command};
  const panels=g.panels=createPanels(g),input=installInput(g);
  g.cancelInput=input.cancel;
  let saveWarn=false,t=0,last=0,saveAt=12,frameDt=0;
  const home=$('home'),welcome=$('welcome'),dock=$('dock'),top=$('top'),hud=$('hud'),status=$('status');
  $('wake').innerHTML=icon('paw')+'Ted wecken';
  home.innerHTML=welcome.querySelector('.wordmark').outerHTML+'<div class="homeGrid">'+btn('visit','Ted besuchen','paw','primary')+
    [['play','Spielen','play'],['flat','Wohnung','home'],['album','Fotoalbum','album'],['training','Training','star'],['collection','Sammlung','heart'],['settings','Einstellungen','settings']].map(([k,l,i])=>btn('open',l,i,'',k)).join('')+
    '</div><a class="studio" href="../index.html">'+icon('left')+'Nassfutter Studios</a>';
  top.innerHTML=btn('open','Menü','menu','iconOnly','menu')+btn('open','Wohnzimmer','room','place','rooms')+
    btn('open','Teds Bedürfnisse','heart','iconOnly','status')+btn('photo','Foto aufnehmen','camera','iconOnly')+btn('hide','Ausblenden','hide','iconOnly');
  const roomLabel=top.querySelector('.place span');
  dock.innerHTML=btn('pet','Streicheln','paw','selected')+btn('open','Spielen','play','','play')+btn('open','Füttern','feed','','food')+
    btn('open','Bürsten','brush','','care')+btn('call','Rufen','call')+btn('open','Kamera','view','','camera')+btn('open','Räume','room','','rooms');
  $('return').innerHTML=icon('eye');$('brush').innerHTML=icon('brush');
  function bar(){
    $('photoBar').innerHTML=btn('leavePhoto','Zurück','left','iconOnly')+btn('mode','Auf Ted richten','view','iconOnly','focus')+
      btn('shot','Auslösen','camera','shutter')+btn('pause',g.paused?'Fortsetzen':'Anhalten',g.paused?'resume':'pause','iconOnly')+btn('open','Fotooptionen','settings','iconOnly','photo');
  }
  function ui(){
    const game=g.mode==='game',photo=view.mode==='photo';
    home.hidden=g.mode!=='menu';welcome.hidden=g.mode!=='intro';
    hud.hidden=!game||g.hidden;$('return').hidden=!game||!g.hidden;
    top.hidden=dock.hidden=photo;$('photoBar').hidden=!photo;
    dock.firstElementChild.classList.toggle('selected',!g.brush&&!play.active);
    dock.querySelector('[data-value=care]').classList.toggle('selected',!!g.brush);
    if(photo)bar();
  }
  function persist(){
    if(!g.saving||g.mode==='intro')return;
    state.layout=world.layout;
    if(!save(state)&&!saveWarn){saveWarn=true;notify('Speichern nicht möglich. Die Sitzung läuft weiter.');}
  }
  function stop(){
    if(play.active||g.placement){actor.stop();play.stop();}
    g.placement=g.brush='';input.cancel();
  }
  function wake(){
    if(g.mode!=='intro')return;
    g.mode='menu';actor.act('wake',3.8);ui();
    const away=Date.now()-state.lastVisit;
    if(away>3600000)actor.reward(1,.64,'Wiedersehen');
    audio.unlock().then(ok=>{if(ok)audio.play(rank(state.trust)>2?'hello':away>28800000?'expect':new Date().getHours()<7?'sleepy':'greet')});
  }
  function visit(){
    if(g.mode==='intro')wake();
    if(g.mode==='menu'){actor.act('sit',12);view.set('follow');}
    g.mode='game';g.hidden=false;panels.close();ui();
  }
  function mode(m,room=null){
    if(m!=='photo'){g.paused=false;g.photoHour=-1;g.filter='none';canvas.style.filter='none';}
    view.set(m,room);g.hidden=m==='quiet';ui();
  }
  function call(){
    if(g.mode!=='game')return;
    stop();
    const room=view.currentRoom;
    const p=view.camera.position.clone().sub(view.target).setY(0).normalize().multiplyScalar(.94).add(view.target).setY(0);
    actor.call(world.free(p)&&world.roomAt(p)===room?p:world.centers[room]);mode('follow');
  }
  function visitSpot(key){
    const p=world.spots[key];if(!p)return;
    if(key==='food'||key==='water'){if(state[key]>.08)actor.feed(key==='water'?6:state.foodType,false);else panels.show('food');return;}
    const item=furniture.find(f=>f.id===key);
    const pose=({blanket:'knead',sofa:'lie',tree:'look',window:'chatter',bed:'cuddle',box:'peek',carton:'peek',scratch:'scratch',board:'scratch',sink:'paw',mat:'groom',
      pillow:'sleep',hammock:'sleep',duvet:'sleep',cave:'sleep',basket:'sleep',laundry:'sniff',butterfly:'catch',grass:'roll',leaf:'bat',bird:'chatter',litter:'sniff',
      nest:'sleep',art:'look',sill:'sleep',post:'scratch',igloo:'sleep',rug:'side',fountain:'drink',bench:'lie'})[item?.type||key]||'sit';
    if(!actor.go(p,pose,isSleeping(pose)?50:7,()=>{if(pose==='chatter')audio.play('chatter');if(pose==='scratch')audio.play('tree');}))notify('Der Weg ist gerade versperrt.');
    else mode('follow');
  }
  function place(p){
    const f=furniture.find(it=>it.id===g.placement);if(!f)return;
    const has=state.unlocked.includes(f.id);
    if(!has&&state.coins<f.price)return;
    if((!f.mount&&world.roomAt(p)!==view.currentRoom)||!world.place(f.id,p,actor.cat)){
      if(f.mount)g.placement='';
      notify(f.mount?'Ted braucht etwas Abstand. Ruf ihn zuerst zu dir.':'Hier ist zu wenig Platz. Versuche es mit etwas Abstand zur Tür.');
      return;
    }
    if(!has){state.coins-=f.price;state.unlocked.push(f.id);audio.play('unlock');}
    g.placement='';
    if(f.mount)mode('room',f.mount.room);
    actor.inspect(f);
    notify(f.name+' · '+(f.mount?.label||'Eingerichtet'));persist();
  }
  async function shot(){
    const frame=document.createElement('canvas');
    const scale=Math.min(1,2000/Math.max(canvas.width,canvas.height));
    frame.width=Math.round(canvas.width*scale);frame.height=Math.round(canvas.height*scale);
    const ctx=frame.getContext('2d');ctx.filter=g.filters[g.filter];
    view.renderer.render(scene,view.camera);ctx.drawImage(canvas,0,0,frame.width,frame.height);
    const v=ted.head.getWorldPosition(new T.Vector3()).project(view.camera);
    const info={room:view.currentRoom,activity:motions[actor.action]||actor.action};
    const capture={action:ted.action==='yawn'&&ted.yawn<.32?'sit':ted.action,eyesClosed:ted.open<.16,spot:actor.spot,inFrame:ted.root.visible&&Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))<1};
    const blob=await new Promise(resolve=>frame.toBlob(resolve,'image/png'));
    if(debug){g.capture={...capture,blob};}else await addPhoto({...info,blob});
    audio.play('click');
    if(play.mode===7)play.photo(capture);else notify(debug?'Testfoto aufgenommen':'Im Fotoalbum gespeichert');
  }
  function clean(kind){
    if(kind==='tidy'){stop();audio.play('rustle');notify('Spielzeug verstaut.');return;}
    const key=kind==='make'?'blanket':kind==='bowl'?'food':'litter';
    const phrases={make:'Decke aufgeschüttelt',bowl:'Näpfchen gespült',litter:'Katzenklo gereinigt',sand:'Streu aufgefüllt'};
    if(kind==='bowl'){actor.fill=null;state.food=0;state.water=1;audio.play('pour');}
    else if(kind==='make'){audio.play('rustle');}
    else{state.litter=1;audio.play('scratch');}
    actor.go(world.spots[key],kind==='make'?'knead':'sniff',4);
    state.needs.comfort=Math.min(100,state.needs.comfort+5);
    if(!state.achievements.includes(phrases[kind]))actor.reward(1,.27,phrases[kind]);
    notify(phrases[kind]);
  }
  async function command(cmd,val=''){
    if(cmd==='wake'){wake();return;}
    if(await panels.action(cmd,val))return;
    if(cmd==='home'){stop();mode('follow');panels.close();g.mode='menu';ui();return;}
    visit();
    if(cmd==='visit'){if(state.visits===1)notify('Streiche langsam über Teds Wange.');return;}
    if(cmd==='call'){call();return;}
    if(g.placement&&['mode','photo','hide'].includes(cmd))stop();
    if(cmd==='mode'){
      if(val==='focus'){mode('photo');view.zoom=.62;view.angle=ted.root.rotation.y;return;}
      mode(val||'photo');return;
    }
    if(cmd==='photo'){mode('photo');return;}
    if(cmd==='pause'){input.cancel();g.paused=!g.paused;bar();return;}
    if(cmd==='shot'){await shot();return;}
    if(cmd==='leavePhoto'){mode('follow');return;}
    if(cmd==='hide'){g.hidden=true;ui();return;}
    if(cmd==='restore'){if(view.mode==='quiet')mode('follow');ui();return;}
    if(cmd==='open')return;
    if(cmd==='game'&&+val>=6){panels.show(+val===6?'training':'missions');return;}
    stop();mode('follow');
    if(['game','train','mission','toy'].includes(cmd)){
      clearTimeout(notify.timer);$('toast').hidden=true;
    }
    switch(cmd){
      case 'pet':notify('Kinn, Wange oder Rücken? Streiche über das Fell.');break;
      case 'toy':play.toy(+val);break;
      case 'game':play.game(+val);break;
      case 'train':play.game(6,+val);break;
      case 'mission':play.game(7,+val);mode('photo');break;
      case 'feed':actor.feed(+val);break;
      case 'brush':g.brush=val;break;
      case 'sleep':actor.sleep(val);break;
      case 'clean':clean(val);break;
      case 'room':actor.go(world.centers[+val],'sit',9);break;
      case 'see':mode('room',+val);break;
      case 'place':{
        if(actor.route.length||actor.air){notify('Warte, bis Ted angekommen ist.');break;}
        const item=furniture.find(f=>f.id===val);
        if(!item||(!state.unlocked.includes(val)&&state.coins<item.price))break;
        g.placement=val;actor.act('sit',1.5);
        if(item.mount)place(item.mount);else mode('room',view.currentRoom);
        break;
      }
      case 'remove':if(actor.route.length||actor.air){notify('Warte, bis Ted angekommen ist.');break;}if(world.remove(val,actor.cat)){persist();notify('Eingelagert.');}else notify('Ted sitzt zu nah am Möbelstück.');panels.show('shop');break;
    }
    ui();persist();
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-do]');if(!b)return;
    try{if(g.mode!=='intro')audio.play('click');await command(b.dataset.do,b.dataset.value);}
    catch(err){panels.close();notify(err.message||'Diese Aktion ist gerade nicht verfügbar.');}
  });
  welcome.addEventListener('click',e=>{if(!e.target.closest('button'))wake();});
  document.addEventListener('keydown',e=>{
    if(panels.current||e.target.closest('input,select,textarea'))return;
    if(e.key==='Escape'){
      if(g.hidden)command('restore');else if(view.mode==='photo')command('leavePhoto');else if(play.active||g.brush||g.placement)command('cancel');else if(g.mode==='game')panels.show('menu');
    }
    if(g.mode!=='game')return;
    if(e.key==='+'||e.key==='=')view.zoomBy(.86);
    if(e.key==='-')view.zoomBy(1.16);
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')view.orbit(e.key==='ArrowLeft'?20:-20,0);
  });
  window.addEventListener('pagehide',()=>{last=0;input.cancel();persist();audio.suspend();});
  window.addEventListener('pageshow',()=>{last=0;view.resize();if(!document.hidden&&g.mode!=='intro')audio.resume();});
  document.addEventListener('visibilitychange',()=>{
    last=0;input.cancel();
    if(document.hidden){persist();audio.suspend();}else if(g.mode!=='intro')audio.resume();
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();persist();notify('Grafik pausiert. Die Szene wird wiederhergestellt.');});
  canvas.addEventListener('webglcontextrestored',()=>view.resize());
  function frame(now){
    if(document.hidden){requestAnimationFrame(frame);return;}
    const raw=last?(now-last)*.001:1/60;last=now;frameDt=Math.min(.095,raw);
    const intro=g.mode==='intro',menu=g.mode==='menu',dt=g.paused||(play.active&&panels.current)||(panels.current==='shop'&&!actor.route.length)?0:frameDt*(g.dev?.speed??1);
    t+=dt;view.adapt(raw);
    const local=new Date(),real=local.getHours()+local.getMinutes()/60;
    const hour=g.dev?.hour??(g.photoHour>=0?g.photoHour:intro||menu?14.2:state.settings.time==='real'?real:(9+t/60)%24);
    const weather=state.settings.weather,light=Math.max(.19,Math.sin((hour-6)*Math.PI/12));
    input.update(dt);g.focusFor-=dt;if(g.focusFor<=0)actor.focus=null;
    if(dt>0){
      play.update(dt);
      actor.update(dt,{hour,weather,active:play.active,noAI:!!g.dev?.noAI||menu||intro||panels.current==='shop'||!!g.placement,light,
        focus:play.focus||(menu||actor.greeting?view.camera.position:null),quality:view.quality,menu:intro||menu});
    }
    updateGifts();g.dev?.tick?.(dt);
    view.draw({dt:frameDt,t,hour,weather,actor,play,intro,menu,dev:g.dev});
    if(!intro){
      const distance=view.camera.position.distanceTo(actor.cat),p=actor.cat.clone().project(view.camera);
      audio.update({dt,t,room:view.currentRoom,catRoom:world.roomAt(actor.cat),distance,pan:p.x,purr:g.dev?.purr||actor.purr,breath:ted.breath,hour,weather,
        music:panels.current==='album'?'album':menu?'menu':isSleeping(actor.action)?'sleep':play.active?'play':undefined});
    }
    const label=roomNames[view.currentRoom];
    if(roomLabel.textContent!==label)roomLabel.textContent=label;
    const msg=play.status||(g.brush?'Streiche langsam über Teds Fell.':g.placement?'Tippe zum Platzieren auf den Boden.':'');
    status.hidden=!msg;if(status.firstElementChild.textContent!==msg)status.firstElementChild.textContent=msg;
    if(t>saveAt){persist();saveAt=t+12;}
    requestAnimationFrame(frame);
  }
  if(debug){window.game=g;const {installDev}=await import('./tools/dev.js');installDev(g);}
  ui();frame(performance.now());$('loading').hidden=true;$('ui').hidden=false;
}
init().catch(err=>{console.error(err);$('loading').textContent=err.message||'Die Wohnung konnte nicht geladen werden.';});
