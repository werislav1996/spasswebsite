// The menu, the HUD and the foreground scene use the same type indices.
(() => {
  'use strict';
  const catalog=[
    ['TED-AR',30,.145,1.35,'M1 9h20V6h29V3h10v3h11l5 3 21-4v12H77l-5-4H60l-2 9h-7l1-10h-8l3 10h-9l-4-10H1z',
      'Sandstein','Terminal B',0xbc9662,0x765633,0xffd789],
    ['MIAU-7',12,.105,1.04,'M15 9h11V5h18V2h12v3h15v4h15v4H68l-5 3-2 6H52l1-9H42v8h-6l-4-8H15z',
      'Nachtflug','Terminal B',0x435977,0x222e43,0x88efe6],
    ['TED-VENTION',6,.83,1.85,'M1 9h32l5-3h8V4h-4V1h24v3h-7v2h12l7 3 21-3v10l-22-3H62l-3 7h-6v-7h-7v5h-9v-6H1z',
      'Gletscher','Tower Control',0xd4e8ee,0x245068,0x68e8ff],
    ['BARRETTED',8,.58,2.04,'M0 6h8v2h14V5h31V3h-5V1h24v3h-7v2h9l7 3h17v9H77l-4-4h-9l-2 7h-6v-7h-5v7H39l-2-8H8v2H0z',
      'Vulkan','Tower Control',0x485465,0x22252c,0xff8150],
    ['CAT-47',24,.167,1.55,'M1 9h18V4h6v3h16l4-2h25l7 4 20 1v9l-21-5h-9l-3 8h-6v-8h-9l-1 4-7 5-6-3 5-7H1z',
      'Kupferrot','Fundstück',0xa95130,0x4b2c27,0xf5c47d],
    ['PAW-90',40,.092,1.73,'M9 9h9l6-5h28l4-3h9l3 4h16l6 5v9H53l-3-3H35l-7 4H19v-7H9z M62 10h15v4H62z',
      'Lagune','Fundstück',0x11877f,0x112f3a,0x9ef4ca],
    ['TED-45',10,.23,.88,'M25 5h7V3h5v2h29l4-3h6v10H62l6 10H54l-5-8H28z',
      'Bordservice','Fundstück',0xb8b7c8,0x453554,0xd698fc],
    ['GOLDEN TED',30,.13,1.26,'M1 8h27V6h12l-1-5 6 3 5-4 6 4 6-3-1 5h10l5 3 21-4v12H77l-5-4H60l-2 9h-7l1-10h-8l3 10h-9l-4-10H1z',
      'Sonderedition','Belohnung',0xf5bd32,0x513210,0xfff0a3]
  ];
  window.boardingGear=catalog.map(([name,capacity,delay,duration,shape,finish,source,shell,shade,trim])=>
    Object.freeze({name,capacity,delay,duration,shape,finish,source,shell,shade,trim}));
})();

(() => {
  'use strict';
  const types=window.boardingGear;
  const icons=id=>'<svg viewBox="0 0 100 24" aria-hidden="true"><path fill-rule="evenodd" d="'+types[id].shape+'"/></svg>';
  const accent=id=>'#'+types[id].trim.toString(16).padStart(6,'0');

  // Render the same cached model as the mission. The preview creates no context
  // until opened, and no frames are drawn while the dialog is closed.
  function preview(frame){
    const canvas=frame.querySelector('canvas'),T=window.THREE;
    const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
    let renderer,scene,camera,prop,angle=1.27,pitch=.14,drag,auto=!calm;
    let current=-1,raf=0,stamp=0,failed=false;
    function init(){
      try{
        renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
      }catch{
        failed=true;frame.classList.add('no-gpu');return;
      }
      scene=new T.Scene();camera=new T.OrthographicCamera(-1,1,1,-1,.1,10);
      camera.position.set(0,.08,3);camera.lookAt(0,0,0);
      const key=new T.DirectionalLight(0xffead0,2.8);key.position.set(1,3,2);
      const rim=new T.DirectionalLight(0x88deff,3.2);rim.position.set(-2,2,-3);
      scene.add(new T.HemisphereLight(0xe8f6ff,0x8da6bc,1.95),key,rim);
    }
    function draw(){
      if(!prop||!canvas.clientWidth||!canvas.clientHeight)return;
      const w=canvas.clientWidth,h=canvas.clientHeight,aspect=w/h;
      const ratio=Math.min(1.7,window.devicePixelRatio||1);
      if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){
        renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
      }
      const size=prop.children[0].geometry.boundingBox.getSize(new T.Vector3());
      const radius=Math.max(.29,size.z*.577/aspect,(size.y+size.z*(.09+Math.abs(Math.sin(pitch))*.72))*.565);
      camera.left=-radius*aspect;camera.right=radius*aspect;
      camera.top=radius;camera.bottom=-radius;camera.updateProjectionMatrix();
      prop.rotation.set(pitch,angle,.03,'XYZ');
      renderer.render(scene,camera);
    }
    function animate(ms){
      raf=0;
      if(!frame.closest('dialog').open||document.hidden||!auto||failed)return;
      if(ms-stamp>38){
        angle+=Math.min(.065,(ms-stamp)/1000)*.42;stamp=ms;draw();
      }
      raf=requestAnimationFrame(animate);
    }
    const spin=frame.querySelector('button');
    function play(flag){
      auto=flag;spin.setAttribute('aria-pressed',String(auto));
      spin.textContent=auto?'Ⅱ  Anhalten':'↻  Drehen';
      if(auto&&!raf&&!failed)raf=requestAnimationFrame(animate);
    }
    spin.onclick=()=>play(!auto);
    canvas.onpointerdown=e=>{
      if(drag)return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,pitch};
      canvas.setPointerCapture(e.pointerId);play(false);
    };
    canvas.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      angle=drag.angle+(e.clientX-drag.x)*.015;
      pitch=Math.min(.83,Math.max(-.83,drag.pitch+(e.clientY-drag.y)*.012));draw();
    };
    canvas.onlostpointercapture=()=>{drag=null;};
    canvas.onkeydown=e=>{
      if(!e.key.startsWith('Arrow'))return;
      e.preventDefault();play(false);
      if(e.key==='ArrowLeft'||e.key==='ArrowRight')angle+=e.key==='ArrowRight'?.25:-.25;
      else pitch=Math.min(.83,Math.max(-.83,pitch+(e.key==='ArrowDown'?.12:-.12)));
      draw();
    };
    const resize=new ResizeObserver(()=>{if(frame.closest('dialog').open)draw();});
    resize.observe(canvas);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&frame.closest('dialog').open)play(auto);});
    return {
      show(id){
        if(!renderer&&!failed)init();
        if(failed){frame.querySelector('.gear-fallback').innerHTML=icons(id);return;}
        if(id!==current){
          if(prop)scene.remove(prop);
          prop=window.createGearProp(T,id);scene.add(prop);
          angle=1.27;pitch=.14;current=id;
        }
        draw();play(auto);
      },
      stop(){cancelAnimationFrame(raf);raf=0;drag=null;}
    };
  }
  window.createGearSelector=function({slots,unlocked,onSelect,preferred=0}){
    const equipment=document.getElementById('equipment');
    const cards=[document.getElementById('first'),document.getElementById('second')];
    const launch=document.createElement('button');launch.type='button';launch.id='editGear';
    launch.title='Ausrüstung ändern';launch.setAttribute('aria-label',launch.title);
    launch.setAttribute('aria-haspopup','dialog');launch.setAttribute('aria-controls','gearDialog');
    launch.innerHTML='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 5h5m4 0h11M2 12h12m4 0h4M2 19h3m4 0h13"/><circle cx="9" cy="5" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="7" cy="19" r="2"/></svg>';
    equipment.append(launch);
    const modal=document.createElement('dialog');modal.id='gearDialog';
    modal.setAttribute('aria-labelledby','gearTitle');
    modal.innerHTML=`
      <header><div><small>TED AIRWAYS &nbsp; / &nbsp; B7</small><h2 id="gearTitle">Ausrüstung</h2></div>
        <button id="gearClose" type="button" aria-label="Schliessen">✕</button></header>
      <div class="gear-slots" aria-label="Platz ändern"><button type="button"></button><button type="button"></button></div>
      <div class="gear-layout">
        <div class="gear-gallery">
          <div class="gear-showcase">
            <div class="gear-bay"><canvas tabindex="0" aria-label="3D-Vorschau, mit Ziehen oder Pfeiltasten drehen"></canvas><div class="gear-fallback"></div></div>
            <div class="gear-hud"><span></span><button type="button"></button></div>
          </div>
          <div class="gear-caption" aria-live="polite"><strong></strong><span></span></div>
          <p class="gear-note"></p>
        </div>
        <div class="gear-list" aria-label="Modelle"></div>
      </div>
      <footer><span></span><button type="button" id="gearApply"></button></footer>`;
    document.body.append(modal);
    const find=s=>modal.querySelector(s);
    const buttons=[...modal.querySelectorAll('.gear-slots button')],apply=find('#gearApply');
    const previewer=preview(find('.gear-showcase'));
    const list=find('.gear-list');
    let active=preferred===1?1:0,slot=active,selected=slots[slot];
    const available=id=>unlocked().includes(id);
    const models=types.map((item,id)=>{
      const b=document.createElement('button');b.type='button';b.dataset.type=id;
      b.innerHTML=icons(id)+'<span>'+item.name+'</span><small></small>';
      b.onclick=()=>{selected=id;render();};list.append(b);return b;
    });
    function render(){
      const info=types[selected],open=available(selected);
      modal.style.setProperty('--gear-accent',accent(selected));
      buttons.forEach((b,i)=>{
        b.innerHTML='<small>Platz 0'+(i+1)+'</small> '+types[slots[i]].name;
        b.setAttribute('aria-pressed',String(i===slot));
      });
      models.forEach((b,id)=>{
        const status=!available(id)?'Gesperrt':slots.includes(id)?'0'+(slots.indexOf(id)+1):'';
        b.querySelector('small').textContent=status;
        b.classList.toggle('locked',!available(id));b.setAttribute('aria-pressed',String(id===selected));
      });
      find('.gear-hud span').textContent='TED  /  0'+(selected+1);
      find('.gear-caption strong').textContent=info.name;
      find('.gear-caption span').textContent=info.finish;
      find('.gear-note').textContent=open?
        'Vorrat '+info.capacity+'   ·   '+info.source:
        selected===7?'Schliesse die Kampagne ab, um die Sonderedition zu erhalten.':
        selected===2||selected===3?'Schliesse Tower Control ab, um dieses Modell freizuschalten.':
        'Finde dieses Modell in der Mission und nimm es mit.';
      const swap=slots[1-slot]===selected;
      apply.disabled=!open;
      apply.textContent=!open?'Gesperrt':swap?'Plätze tauschen':slots[slot]===selected?'Startwaffe wählen':'Auf Platz 0'+(slot+1);
      find('footer span').textContent=types.filter((_,i)=>available(i)).length+' / '+types.length+' freigeschaltet';
      previewer.show(selected);
    }
    function refresh(){
      cards.forEach((card,i)=>{
        const item=types[slots[i]];
        card.innerHTML=icons(slots[i])+'<span>'+item.name+'</span>';
        card.setAttribute('aria-pressed',String(i===active));
      });
      if(modal.open)render();
    }
    cards.forEach((card,i)=>card.onclick=()=>{active=i;refresh();onSelect(active);});
    buttons.forEach((b,i)=>b.onclick=()=>{slot=i;selected=slots[i];render();});
    apply.onclick=()=>{
      if(!available(selected))return;
      if(slots[1-slot]===selected)slots[1-slot]=slots[slot];
      slots[slot]=selected;active=slot;modal.close();refresh();onSelect(active);
    };
    launch.onclick=()=>{slot=active;selected=slots[slot];modal.showModal();render();};
    find('#gearClose').onclick=()=>modal.close();
    modal.onclose=()=>previewer.stop();
    modal.addEventListener('keydown',e=>e.stopPropagation());
    refresh();return {refresh};
  };
})();
