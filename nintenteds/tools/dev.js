// Das Hauptmodul importiert die Werkstatt ausschliesslich bei ?dev.
import {motions} from '../ted/model.js';
import {events} from '../ted/behavior.js';
import {roomNames} from '../rooms/world.js';
import {soundNames} from '../core/audio.js';

const T=THREE;
const needs={hunger:'Hunger',thirst:'Durst',energy:'Energie',play:'Spiellaune',curiosity:'Neugier',social:'Nähe',comfort:'Wohlbefinden',trust:'Vertrauen'};
const moods={sit:'Entspannt',blink:'Glücklich',tilt:'Neugierig',nap:'Müde',wake:'Verschlafen',wiggle:'Aufgeregt',crouch:'Konzentriert',catch:'Verspielt',peek:'Skeptisch',beg:'Erwartungsvoll',shake:'Verärgert',trill:'Zufrieden',chin:'Vertrauensvoll',chatter:'Überrascht'};
const zones={forehead:'Stirn',crown:'Scheitel',chin:'Kinn',cheekL:'Wange L',cheekR:'Wange R',ear:'Ohr',
  neck:'Hals',chest:'Brust',belly:'Bauch',shoulder:'Schulter',back:'Rücken',thigh:'Schenkel',
  frontPaw:'Vorderpfote',hindPaw:'Hinterpfote',tail:'Schwanz'};
const labels=Object.keys(zones);
const opts=entries=>Object.entries(entries).map(([key,value])=>'<option value="'+key+'">'+value+'</option>').join('');
const select=(id,entries)=>'<select id="'+id+'">'+opts(entries)+'</select>';
const button=(id,label)=>'<button id="'+id+'" type="button">'+label+'</button>';
const toggle=(id,label,on=false)=>'<label><input id="'+id+'" type="checkbox" '+(on?'checked':'')+'>'+label+'</label>';
const slider=(id,label,value,min=0,max=100,step=1)=>'<label for="'+id+'"><span>'+label+'</span><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"><output>'+value+'</output></label>';
const section=(title,body,open=false)=>'<details '+(open?'open':'')+'><summary>'+title+'</summary>'+body+'</details>';
const row=(...contents)=>'<div class="row">'+contents.join('')+'</div>';

export function installDev(g) {
  const {dev,canvas,actor,ted,view,world,play,state,audio}=g;
  const host=document.createElement('aside');
  host.id='ted-dev';
  const dom=host.attachShadow({mode:'open'});
  const control=id=>dom.getElementById(id);
  const sounds=Object.fromEntries([...new Set(soundNames)].map(k=>[k,k]));
  dom.innerHTML=`
  <style>
   :host{font:650 13px/1.4 Nunito,system-ui,sans-serif;color:#f3f6eb;position:fixed;z-index:300;inset:0;pointer-events:none}
   *{box-sizing:border-box}
   [hidden]{display:none!important}
   #tools{position:absolute;top:max(72px,calc(60px + env(safe-area-inset-top)));right:max(10px,env(safe-area-inset-right));pointer-events:auto;display:flex;flex-direction:column;align-items:flex-end;gap:6px;max-height:calc(100dvh - 83px - env(safe-area-inset-bottom) - env(safe-area-inset-top))}
   #toggle{color:#f5ebd6;background:#1a3e36e8;border:1px solid #b3cfb8;padding:6px 13px;border-radius:23px;box-shadow:0 3px 14px #102a2733;font-weight:800}
   #desk{width:min(324px,calc(100vw - 20px));background:#183731f7;border-radius:16px;padding:12px;overflow:auto;overscroll-behavior:contain;box-shadow:0 8px 28px #142c2040;scrollbar-width:thin}
   details{border-top:1px solid #abcdbb4d;margin-top:7px}
   summary{padding:9px 0;cursor:pointer;color:#ffe5af;font-size:14px}
   #diag{font:11px/1.5 ui-monospace,monospace;white-space:pre-wrap;background:#0d2622;padding:8px;border-radius:10px;margin:6px 0}
   .row,label{display:flex;gap:6px;align-items:center;margin-bottom:6px;flex-wrap:wrap}
   .row>*{flex:1 1 auto;margin:0}
   label:has(select){justify-content:space-between}
   label>span{min-width:95px}
   input,select,button{max-width:100%;min-width:0;min-height:34px;accent-color:#e99560;outline-offset:2px;color:inherit;font:inherit}
   select,button,::file-selector-button{border:0;border-radius:9px;background:#d8e8d8;color:#15372e;padding:5px 8px;cursor:pointer}
   .row select{flex:1 1 55%}
   input[type=range]{width:76px;flex:1}
   input[type=checkbox]{width:16px;min-height:20px}
   output{min-width:32px;text-align:right;font-variant-numeric:tabular-nums}
   #ref,#draw{position:absolute;left:0;top:0}
   #ref{width:50vw;height:100dvh;object-fit:contain;background:#131e20}
   p{margin:5px 0;opacity:.81;font-size:12px}
   #zones{font-size:11px;display:flex;flex-wrap:wrap;gap:4px 9px}
   #zones i{display:inline-block;width:8px;height:8px;border-radius:100%;margin-right:3px}
   button:hover{background:#ffdfaf}
  </style>
  <img id="ref" alt="Lokales Originalfoto von Ted" hidden>
  <canvas id="draw" hidden></canvas>
  <div id="tools">
    <button id="toggle" type="button" aria-expanded="false" aria-controls="desk">Werkstatt</button>
    <section id="desk" hidden>
     ${row(button('visit','Zu Ted'),button('pause','Anhalten'),button('follow','Folgen'))}
     <div id="diag"></div>
     <p>Versuchswerte bleiben in dieser Sitzung. D blendet das Werkzeug ein und aus.</p>
     ${section('Bewegung & Blick',
       row(select('motion',motions),button('preview','Abspielen'))+
       row(select('expression',moods),button('showMood','Ausdruck'))+
       '<label>Tempo '+select('speed',{'.1':'10 %','.25':'25 %','.5':'50 %','1':'100 %','2':'200 %'})+'</label>'+
       row(toggle('ai','Eigene Entscheidungen',!dev.noAI),toggle('turn','Rundfahrt'))+
       row(button('face','Gesicht'),button('front','Frontal'),button('side','Seite'),button('rear','Hinten'))+
       row(toggle('look','Blickziel'),toggle('track','Wandern'))+
       slider('x','Horizontal',0,-100,100)+slider('y','Vertikal',0,-100,100),true)}
     ${section('Modell & Referenz',
       row(toggle('bones','Skelett'),toggle('contacts','Bodenkontakt'))+
       row(toggle('hits','Trefferzonen'),toggle('wire','Drahtgitter'))+
       '<div id="zones"></div>'+
       '<label>Fell und Details '+select('quality',{auto:'Auto',low:'Niedrig',medium:'Mittel',high:'Hoch'})+'</label>'+
       '<p>Links ein lokales CATGPT-Foto, rechts das lebende Modell. Das Foto wird weder hochgeladen noch gespeichert.</p>'+
       '<input id="file" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Lokales Vergleichsfoto">'+
       button('remove','Vergleich beenden'))}
     ${section('Wohnung & Ereignisse',
       row(select('room',roomNames),button('see','Ansehen'),button('go','Hinlaufen'))+
       row(select('event',events.map(e=>e[0])),button('trigger','Auslösen'))+
       '<label>Wetter '+select('weather',Object.fromEntries(['Sonne','Wolken','Regen','Wind','Gewitter','Schnee'].map(w=>[w,w])))+'</label>'+
       toggle('time','Uhrzeit festlegen',dev.hour!=null)+slider('hour','Stunde',dev.hour??12,0,23.75,.25))}
     ${section('Stimme & Geräusche',
       row(select('sound',sounds),button('listen','Anhören'))+slider('purr','Schnurren',0))}
     ${section('Bedürfnisse',Object.entries(needs).map(([id,name])=>slider('need-'+id,name,Math.round(id==='trust'?state.trust:state.needs[id]))).join(''))}
    </section>
  </div>`;
  document.body.append(host);
  const checked=id=>control(id).checked, value=id=>control(id).value;
  const on=(id,fn,event='click')=>control(id).addEventListener(event,fn);
  const setRange=(id,n)=>{
    const el=control(id);
    el.value=String(n);
    el.nextElementSibling.value=el.value;
  };
  const btn=control('toggle'),desk=control('desk');
  const updateNeeds=()=>{
    for(const k of Object.keys(needs))setRange('need-'+k,Math.round(k==='trust'?state.trust:state.needs[k]));
  };
  function open(){
    desk.hidden=!desk.hidden;
    btn.setAttribute('aria-expanded',String(!desk.hidden));
    if(!desk.hidden){
      updateNeeds();control('quality').value=state.settings.quality;
      control('weather').value=state.settings.weather;
      control('speed').value=String(dev.speed).replace(/^0\./,'.');
      control('pause').textContent=g.paused?'Weiter':'Anhalten';
    }
  }
  on('toggle',open);
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.repeat||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return;
    if(e.key.toLowerCase()==='d' && !['INPUT','SELECT','TEXTAREA'].includes(e.composedPath()[0]?.tagName))open();
  });
  // Keine Eingaben aus dem Werkzeug an die Spielsteuerung weiterreichen.
  for(const type of ['click','pointerdown','pointermove','pointerup','wheel'])host.addEventListener(type,e=>e.stopPropagation());
  const visit=()=>{
    if(g.mode!=='game')g.visit();
    g.paused=false;control('pause').textContent='Anhalten';
  };
  function prepare(){
    visit();
    if(play.active){actor.stop();play.stop();}
    if(view.mode==='room'||view.mode==='eyes')view.set('follow');
  }
  function pose(action){
    prepare();
    actor.act(action,dev.noAI?3600:4);
    ted.time=0;
  }
  on('visit',visit);on('follow',()=>{visit();view.set('follow');});
  on('pause',()=>{g.paused=!g.paused;control('pause').textContent=g.paused?'Weiter':'Anhalten';});
  on('preview',()=>pose(value('motion')));
  on('showMood',()=>pose(value('expression')));
  on('speed',()=>{dev.speed=Number(value('speed'));},'change');
  on('ai',()=>{dev.noAI=!checked('ai');if(!dev.noAI&&!actor.moving)actor.left=Math.min(1,actor.left);},'change');
  on('face',()=>{visit();view.set('close');});
  for(const [id,a] of [['front',0],['side',Math.PI/2],['rear',Math.PI]]){
    on(id,()=>{visit();view.set('follow');view.angle=actor.yaw()+a;view.pitch=.086;control('turn').checked=false;});
  }
  on('see',()=>{visit();view.set('room',Number(value('room')));});
  on('go',()=>{prepare();view.set('follow');actor.go(world.centers[Number(value('room'))],'sit',6);});
  on('trigger',()=>{prepare();actor.event(Number(value('event')));});
  on('weather',()=>{state.settings.weather=value('weather');},'change');
  on('time',()=>{dev.hour=checked('time')?Number(value('hour')):null;},'change');
  on('listen',async()=>{await audio.unlock();audio.play(value('sound'));});
  on('quality',()=>{state.settings.quality=value('quality');view.resize();},'change');
  const coats=new Set();
  for(const hit of ted.hits)if(hit.material?.map)coats.add(hit.material);
  on('wire',()=>{
    for(const coat of coats){coat.wireframe=checked('wire');coat.needsUpdate=true;}
  },'change');
  for(const el of dom.querySelectorAll('input[type=range]')){
    el.addEventListener('input',()=>{
      const n=Number(el.value);
      el.nextElementSibling.value=n;
      if(el.id==='hour'){control('time').checked=true;dev.hour=n;}
      else if(el.id==='purr'){audio.unlock();dev.purr=n/100;}
      else if(el.id==='x'||el.id==='y')control('look').checked=true;
      else if(el.id==='need-trust')state.trust=n;
      else if(el.id.startsWith('need-'))state.needs[el.id.slice(5)]=n;
    });
  }
  on('track',()=>{if(checked('track'))control('look').checked=true;},'change');

  const photo=control('ref'),file=control('file');
  let url='',oldWidth='',oldLeft='',oldVisibility='';
  function clearPhoto(){
    if(!url)return;
    URL.revokeObjectURL(url);url='';
    photo.removeAttribute('src');photo.hidden=true;file.value='';
    canvas.style.width=oldWidth;canvas.style.left=oldLeft;
    const ui=document.getElementById('ui');
    if(ui)ui.style.visibility=oldVisibility;
    view.resize();
  }
  on('file',()=>{
    const chosen=file.files[0];if(!chosen)return;
    if(!/^image\/(jpeg|png|webp)$/.test(chosen.type)){g.notify('Bitte JPG, PNG oder WebP wählen.');return;}
    clearPhoto();visit();
    const ui=document.getElementById('ui');
    if(ui){oldVisibility=ui.style.visibility;ui.style.visibility='hidden';}
    oldWidth=canvas.style.width;oldLeft=canvas.style.left;
    canvas.style.left='50vw';canvas.style.width='50vw';
    url=URL.createObjectURL(chosen);photo.src=url;photo.hidden=false;
    view.resize();open();
  },'change');
  photo.onerror=()=>{clearPhoto();g.notify('Das Foto konnte nicht gelesen werden.');};
  on('remove',clearPhoto);
  window.addEventListener('pagehide',e=>{if(!e.persisted)clearPhoto();});

  const aim=new T.Vector3();
  const overlay=createOverlay(control('draw'),g,checked,control('zones'));
  let t=0,prev=-1;
  dev.tick=dt=>{
    t+=dt;
    if(checked('turn'))view.angle+=dt*.39;
    if(checked('look')) {
      const x=checked('track')?Math.sin(t*1.56):Number(value('x'))*.01;
      const y=checked('track')?Math.cos(t*1.09)*.52:Number(value('y'))*.01;
      g.focusFor=.5;
      actor.focus=ted.root.localToWorld(aim.set(x,(ted.headHeight||.5)+y*.62,1.14));
    } else if(actor.focus===aim)actor.focus=null;
    overlay();
    const now=performance.now();
    if(now-prev>275&&!desk.hidden){
      prev=now;
      const info=view.renderer.info, heap=performance.memory?.usedJSHeapSize;
      const stats=audio.probe();
      control('diag').textContent=[
        (motions[actor.action]||actor.action)+' · '+ted.time.toFixed(2)+' s · '+roomNames[world.roomAt(actor.cat)],
        Math.round(view.fps)+' FPS · '+canvas.width+' × '+canvas.height+' · '+info.render.calls+' Aufrufe',
        info.memory.geometries+' Geometrien · '+info.memory.textures+' Texturen'+(heap?' · '+Math.round(heap/1048576)+' MiB JS':''),
        'Audio '+stats.state+' · '+stats.active+' Stimmen · Spitze '+stats.peak.toFixed(2),
      ].join('\n');
      if(!dom.activeElement?.id?.startsWith('need-'))updateNeeds();
    }
  };
}


function createOverlay(layer,g,checked,legend){
  const {canvas,ted,actor,view}=g,ctx=layer.getContext('2d');
  const vec=new T.Vector3(),mouse=new T.Vector2(),ray=new T.Raycaster();
  const color=k=>'hsl('+((labels.indexOf(k)*137+19)%360)+' 88% 62%)';
  let pointer=null,lastZones=-1,extent=null;
  const dots=[];
  canvas.addEventListener('pointermove',e=>{pointer={x:e.clientX,y:e.clientY};});
  canvas.addEventListener('pointerleave',()=>{pointer=null;});
  const project=p=>{
    vec.copy(p).project(view.camera);
    return [(vec.x+1)*.5*extent.width,(1-vec.y)*.5*extent.height,vec.z];
  };
  const dot=([x,y],r,c)=>{
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#112223c9';ctx.lineWidth=1;ctx.stroke();
  };
  const label=(x,y,text)=>{
    ctx.font='bold 12px system-ui';
    const w=ctx.measureText(text).width+14;
    x=Math.min(Math.max(0,x),extent.width-w);
    ctx.fillStyle='#142b29ed';ctx.fillRect(x,y-15,w,20);
    ctx.fillStyle='white';ctx.fillText(text,x+7,y);
  };
  function bones(chain){
    const a=chain.map(project);
    ctx.beginPath();
    for(const [x,y] of a)ctx.lineTo(x,y);
    ctx.lineWidth=4;ctx.strokeStyle='#173132ce';ctx.stroke();
    ctx.strokeStyle='#95eaff';ctx.lineWidth=2;ctx.stroke();
    a.forEach(p=>dot(p,3.6,'#fff4c7'));
  }
  const worldPos=obj=>obj.getWorldPosition(new T.Vector3());
  function showSkeleton(){
    const main=ted.body.bones.map(worldPos);
    bones([...main,worldPos(ted.head)]);
    for(const leg of ted.legs){
      const joints=leg.joints.map(p=>leg.paw.parent.localToWorld(p.clone()));
      bones([main[leg.front?5:2],...joints]);
    }
  }
  function showContacts(){
    for(const leg of ted.legs){
      const p=worldPos(leg.paw);
      p.y-=.039;
      const gap=Math.round((p.y-actor.cat.y)*1000);
      const [x,y]=project(p);
      const c=actor.air>.01||gap>8?'#ffc974':gap< -5?'#ff626b':'#3cfcaf';
      ctx.strokeStyle=c;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,10,5,0,0,Math.PI*2);ctx.stroke();
      label(x-18,y+(leg.front?27:-15),actor.air>.01?'Luft':gap+' mm');
    }
  }
  function showZones(){
    if(!legend.childElementCount) {
      for(const k of labels){
        const tag=document.createElement('span'),marker=document.createElement('i');
        marker.style.background=color(k);tag.append(marker,zones[k]);legend.append(tag);
      }
    }
    // Stützpunkte aus den verformten Treffermeshes. Je Rasterzelle bleibt der
    // vorderste Punkt sichtbar. Den exakten Zeigertreffer liefert ein eigener Strahl.
    const now=performance.now();
    if(now-lastZones>85 || !dots.length) {
      const samples=new Map(),point=new T.Vector3();
      lastZones=now;
      ted.body.body.skeleton.update();
      for(const obj of ted.hits){
        const count=obj.geometry.attributes.position.count;
        for(let i=0;i<count;i+=Math.max(1,Math.ceil(count/300))){
          obj.getVertexPosition(i,point);
          obj.localToWorld(point);
          const [x,y,z]=project(point);
          if(z< -1 || z>1 || x<0 || y<0 || x>extent.width || y>extent.height)continue;
          const key=Math.floor(y/9)*65536+Math.floor(x/9);
          if((samples.get(key)?.z??Infinity)<z)continue;
          samples.set(key,{x,y,z,zone:ted.zone({point,object:obj})});
        }
      }
      dots.length=0;dots.push(...samples.values());
    }
    for(const {x,y,zone} of dots)dot([x,y],2.8,color(zone));
    if(pointer){
      const x=pointer.x-extent.left,y=pointer.y-extent.top;
      mouse.set(2*x/extent.width-1,1-2*y/extent.height);
      ray.setFromCamera(mouse,view.camera);
      const hit=ray.intersectObjects(ted.hits,false)[0];
      if(hit){
        const key=ted.zone(hit);
        dot([x,y],6,color(key));label(x+14,y-8,zones[key]||key);
      }
    }
  }
  return ()=>{
    const bones=checked('bones'),feet=checked('contacts'),hits=checked('hits');
    layer.hidden=!bones&&!feet&&!hits;
    legend.hidden=!hits;
    if(layer.hidden)return;
    extent=canvas.getBoundingClientRect();
    const w=Math.round(extent.width),h=Math.round(extent.height);
    if(!w||!h)return;
    if(layer.width!==w || layer.height!==h) {
      layer.width=w;layer.height=h;dots.length=0;
    }
    layer.style.left=extent.left+'px';layer.style.top=extent.top+'px';
    ctx.clearRect(0,0,w,h);
    ted.root.updateMatrixWorld(true);
    if(hits)showZones();
    if(bones)showSkeleton();
    if(feet)showContacts();
  };
}
