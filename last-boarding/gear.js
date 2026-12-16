// The menu, the HUD and the foreground scene use the same type indices.
(() => {
  'use strict';
  const catalog=[
    ['TED-AR',30,.145,1.35,'M1 9h20V6h29V3h10v3h11l5 3 21-4v12H77l-5-4H60l-2 9h-7l1-10h-8l3 10h-9l-4-10H1z',
      'Sandstein','Terminal B',0x917e62,0x524839,0xc5af85],
    ['MIAU-7',12,.105,1.04,'M15 9h11V5h18V2h12v3h15v4h15v4H68l-5 3-2 6H52l1-9H42v8h-6l-4-8H15z',
      'Nachtflug','Terminal B',0x435164,0x212933,0x93b4b4],
    ['TED-VENTION',6,.83,1.85,'M1 9h32l5-3h8V4h-4V1h24v3h-7v2h12l7 3 21-3v10l-22-3H62l-3 7h-6v-7h-7v5h-9v-6H1z',
      'Gletscher','Tower Control',0x869496,0x38454d,0x92b8c1],
    ['BARRETTED',8,.58,2.04,'M0 6h8v2h14V5h31V3h-5V1h24v3h-7v2h9l7 3h17v9H77l-4-4h-9l-2 7h-6v-7h-5v7H39l-2-8H8v2H0z',
      'Vulkan','Tower Control',0x555c60,0x22252c,0xc78162],
    ['CAT-47',24,.167,1.55,'M1 9h18V4h6v3h16l4-2h25l7 4 20 1v9l-21-5h-9l-3 8h-6v-8h-9l-1 4-7 5-6-3 5-7H1z',
      'Kupferrot','Fundstück',0x76523e,0x382f2a,0xc6a87b],
    ['PAW-90',40,.092,1.73,'M9 9h9l6-5h28l4-3h9l3 4h16l6 5v9H53l-3-3H35l-7 4H19v-7H9z M62 10h15v4H62z',
      'Lagune','Fundstück',0x446361,0x222b2b,0xacc6a7],
    ['TED-45',10,.23,.88,'M25 5h7V3h5v2h29l4-3h6v10H62l6 10H54l-5-8H28z',
      'Bordservice','Fundstück',0x85858a,0x393342,0xbaa4bc],
    ['GOLDEN TED',30,.13,1.26,'M1 8h27V6h12l-1-5 6 3 5-4 6 4 6-3-1 5h10l5 3 21-4v12H77l-5-4H60l-2 9h-7l1-10h-8l3 10h-9l-4-10H1z',
      'Sonderedition','Belohnung',0xf5bd32,0x513210,0xfff0a3],
    ['SAMT-9',16,.186,1.08,'M15 7H24V4H71V2H77V5H86V11H77L83 22H68L62 13H15Z',
      'Schiefer','Terminal B',0x687074,0x20252c,0xb8aca1],
    ['DONNERPFOTE',6,.72,1.82,'M1 7H19V5H53V3H63V7H78L96 10V20L77 14H60L54 20H49V14H18V12H1Z',
      'Nussbaum','Terminal B',0x755142,0x232526,0xbd9360],
    ['KATER 12',8,.55,1.96,'M2 5H42L50 2H63V6H76V8H96V18L77 13H68L64 22H58V14H52L47 20H33V12H6Z',
      'Asche','Terminal B',0x676658,0x242729,0xb99459],
    ['ATLAS B7',56,.128,2.58,'M1 7H22V5H43L49 2H66V6H84L98 4V16L72 13H67L63 20H57V13H53V23H30V13H20V10H1Z',
      'Basalt','Terminal B',0x555d58,0x222823,0xb3ac8e],
    ['FELIX MAX',72,.156,2.87,'M1 6H13V4H42V2H57V4H73V7H98V18L80 13H68L66 20H60V13H53A11 10 0 1 1 32 11H1Z',
      'Eisenoxid','Terminal B',0x594e46,0x252627,0xbb865e],
    ['LYNX 3',28,.115,1.29,'M8 8H23V4H31V2H55V4H67V9H89V6H93V18H88V13H65L57 21H49L50 13H42L38 23H28L30 13H8Z',
      'Graphit','Terminal B',0x505c68,0x1f242a,0x9cbbba],
    ['DESERT EAGLE · GOLD',7,.405,1.42,'M14 4H24L26 2H29V4H72L76 1H82V12H72L79 22H61L55 15H42V12H18L14 9Z',
      'Königsgold','Terminal B',0xd7a338,0x302621,0xffdf89]
  ];
  const kinds=['ar','smg','sniper','sniper','ar','smg','pistol','ar','pistol','shotgun','shotgun','lmg','lmg','smg','pistol'];
  const weights=[1,.69,1.32,1.48,1.14,.8,.57,.91,.64,1.24,1.08,1.53,1.64,.75,.97];
  const power=[1,1,3,3,1,1,2,1,2,3,3,1,2,1,3];
  const types=window.boardingGear=catalog.map(([name,capacity,delay,duration,shape,finish,source,shell,shade,trim],id)=>
    Object.freeze({name,capacity,delay,duration,shape,finish,source,shell,shade,trim,kind:kinds[id],weight:weights[id],power:power[id]}));
  function defaults(id){
    return {optic:types[id]?.kind==='sniper'?'acog':'dot',silenced:false,extended:false,laser:false};
  }
  function normalize(id,record){
    const clean=defaults(id);
    if(record&&typeof record==='object'){
      if(['dot','iron','acog'].includes(record.optic))clean.optic=record.optic;
      if(['night','sand','aurora'].includes(record.skin))clean.skin=record.skin;
      for(const key of ['laser','extended','silenced'])clean[key]=record[key]===true;
    }
    return clean;
  }
  function spec(id,record){
    const base=types[id],mods=normalize(id,record);
    return {...base,mods,capacity:mods.extended?Math.ceil(base.capacity*1.5):base.capacity,
      zoom:mods.optic==='iron'?.13:mods.optic==='acog'?.49:.24};
  }
  // A replay of the same checkpoint must reproduce the same wardrobe.
  function find(seed,index,role){
    let state=(seed^Math.imul(index+1,0x9e3779b1))>>>0;
    function roll(){
      state=(state+0x6d2b79f5)>>>0;
      let x=Math.imul(state^(state>>>15),1|state);
      x^=x+Math.imul(x^(x>>>7),61|x);
      return ((x^(x>>>14))>>>0)/4294967296;
    }
    const lens=roll(),rare=['elite','commander','captain','vip'].includes(role);
    const mods={optic:lens<.35?'iron':lens<.75?'dot':'acog',
      silenced:roll()<(role==='undercover'?.85:rare?.47:.23),
      laser:roll()<(rare?.74:.33),extended:roll()<(role==='heavy'?.92:rare?.55:.26)};
    const dye=roll();
    if(dye<.52)mods.skin=dye<.21?'night':dye<.42?'sand':'aurora';
    return mods;
  }
  const same=(a,b)=>a.optic===b.optic&&a.extended===b.extended&&a.silenced===b.silenced&&a.laser===b.laser&&a.skin===b.skin;
  function describe(id,m){
    return [{iron:'Offen',dot:'Rotpunkt',acog:'ACOG'}[m.optic],m.laser&&'Laser',m.silenced&&'Gedämpft',m.extended&&'XL',
      ({night:'Nacht',sand:'Sand',aurora:'Aurora'})[m.skin]||types[id].finish].filter(Boolean).join(' · ');
  }
  window.boardingKit={defaults,normalize,spec,find,same,describe,available:types.map((_,i)=>i).filter(i=>i!==7)};
})();

(() => {
  'use strict';
  const types=window.boardingGear;
  const classes={ar:'Sturmgewehre',smg:'MPs',pistol:'Pistolen',shotgun:'Schrotflinten',lmg:'LMGs',sniper:'Sniper'};
  const silhouette=id=>'<svg viewBox="0 0 100 24" aria-hidden="true"><path fill-rule="evenodd" d="'+types[id].shape+'"/></svg>';
  const symbol=path=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  const icons={
    inspect:'M3 12s3-6 9-6 9 6 9 6-3 6-9 6-9-6-9-6Zm12 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    shot:'M4 9h3l5-4v14l-5-4H4z M15 9q3 3 0 6 M18 6q6 6 0 12',
    reload:'M20 5v6h-6 M20 11a8 8 0 1 0-2.3 6.7',
    empty:'M5 5h14v14H5z M9 12h6',
    silenced:'M3 9h5l2-2h10v10H10l-2-2H3Z M13 8v8 M16 8v8',
    laser:'M12 2v5 M12 17v5 M2 12h5 M17 12h5 M12 12h.1 M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
    extended:'M5 3h10v18H5Z M8 7h4 M8 11h4 M17 16h6 M20 13v6',
    rotate:'M20 8c-1-5-17-5-17 2s18 6 18 0 M17 5l3 3 2-4 M12 10v10 M9 17l3 3 3-3',
    lock:'M6 10h12v10H6z M8 10V7a4 4 0 1 1 8 0v3',
    apply:'M4 12l5 5L20 6',reset:'M4 5v6h6 M4 11a8 8 0 1 1 2.3 6.7'
  };
  // The inventory uses the mission prop. Render on demand, and limit animation to 30 Hz.
  function preview(frame){
    const canvas=frame.querySelector('canvas'),T=window.THREE,modal=frame.closest('dialog');
    const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const spin=frame.querySelector('#gearSpin'),percent=frame.querySelector('#gearZoom');
    const fingers=new Map(),center=new T.Vector3(),extent=new T.Vector3();
    let renderer,scene,camera,prop,angle=1.28,pitch=.12,zoom=1,auto=false;
    let current=-1,key='',raf=0,last=0,demo=null,failed=false,pinch=0;
    function init(){
      try{
        renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
      }catch{
        failed=true;frame.classList.add('no-gpu');return;
      }
      scene=new T.Scene();camera=new T.OrthographicCamera(-1,1,1,-1,.01,20);
      camera.position.set(0,.06,4);camera.lookAt(0,0,0);
      const key=new T.DirectionalLight(0xffead0,2.25);key.position.set(1,3,2);
      const rim=new T.DirectionalLight(0xd3e6f2,3.6);rim.position.set(-2,2,-3);
      scene.add(new T.HemisphereLight(0xf6f3ea,0x757a78,1.64),key,rim);
    }
    function draw(ms=performance.now()){
      if(!prop||!modal.open||!canvas.clientWidth||!canvas.clientHeight)return;
      const w=canvas.clientWidth,h=canvas.clientHeight,aspect=w/h;
      const ratio=Math.min(1.75,window.devicePixelRatio||1);
      if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){
        renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
      }
      const progress=demo?Math.min(1,Math.max(0,(ms-demo.at)/demo.length)):0;
      const action=demo?.action;
      const reload=action==='reload'||action==='empty'?progress:0;
      const inspect=action==='inspect'?progress:0,kick=action==='shot'?1-progress:0;
      const turn=calm?0:Math.sin(inspect*Math.PI),tilt=calm?0:Math.sin(reload*Math.PI);
      prop.userData.animate?.({reload,empty:action==='empty',inspect,kick:calm?0:kick,time:ms*.001});
      const depth=extent.z*Math.abs(Math.sin(pitch))*.57;
      const clearance=aspect<2.4&&h<210?.69:.56;
      const radius=Math.max(.17,extent.z*.56/aspect,(extent.y+depth)*(clearance+turn*.14+tilt*.19))/zoom;
      camera.left=-radius*aspect;camera.right=radius*aspect;
      camera.top=radius;camera.bottom=-radius;camera.updateProjectionMatrix();
      prop.rotation.set(pitch+.28*turn+.14*tilt,angle+turn*2.88,.031+.13*tilt+.1*turn+(calm?0:kick*kick*.047),'XYZ');
      prop.position.copy(center).applyQuaternion(prop.quaternion).multiplyScalar(-1);
      prop.position.y+=tilt*extent.y*.1;
      renderer.render(scene,camera);
      if(progress===1)endDemo();
    }
    function endDemo(){
      demo?.button.classList.remove('playing');demo=null;
    }
    function schedule(){
      if(!raf&&!failed&&modal.open&&!document.hidden&&(demo||auto))raf=requestAnimationFrame(animate);
    }
    function animate(ms){
      raf=0;
      if(!modal.open||document.hidden||(!auto&&!demo))return;
      if(ms-last>=31){
        if(auto&&!demo)angle+=Math.min(.065,(ms-last)/1000)*.46;
        last=ms;draw(ms);
      }
      schedule();
    }
    function spinMode(on){
      auto=on;spin.setAttribute('aria-pressed',String(auto));
      spin.setAttribute('aria-label',auto?'Drehung anhalten':'Automatisch drehen');
      spin.title=spin.getAttribute('aria-label');schedule();
    }
    function magnify(value){
      zoom=Math.min(2.1,Math.max(.72,value));
      percent.textContent=Math.round(zoom*100)+' %';draw();
    }
    function reset(){
      angle=1.28;pitch=.12;spinMode(false);magnify(1);
    }
    spin.onclick=()=>spinMode(!auto);
    frame.querySelector('#gearZoomIn').onclick=()=>magnify(zoom+.15);
    frame.querySelector('#gearZoomOut').onclick=()=>magnify(zoom-.15);
    percent.onclick=reset;
    canvas.onwheel=e=>{e.preventDefault();magnify(zoom*Math.exp(-.001*e.deltaY));};
    const gap=()=>{
      const [a,b]=fingers.values();
      return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
    };
    canvas.onpointerdown=e=>{
      if(fingers.size>=2)return;
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      canvas.setPointerCapture(e.pointerId);spinMode(false);
      if(fingers.size===2)pinch=gap();
    };
    canvas.onpointermove=e=>{
      const f=fingers.get(e.pointerId);
      if(!f)return;
      const dx=e.clientX-f.x,dy=e.clientY-f.y;
      f.x=e.clientX;f.y=e.clientY;
      if(fingers.size===2){
        const next=gap();magnify(zoom*next/pinch);pinch=next;return;
      }
      angle+=dx*.014;pitch=Math.min(.83,Math.max(-.83,pitch+dy*.012));draw();
    };
    canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>fingers.delete(e.pointerId);
    canvas.onkeydown=e=>{
      if(!e.key.startsWith('Arrow'))return;
      e.preventDefault();spinMode(false);
      if(e.key==='ArrowLeft'||e.key==='ArrowRight')angle+=e.key==='ArrowRight'?.25:-.25;
      else pitch=Math.min(.83,Math.max(-.83,pitch+(e.key==='ArrowDown'?.12:-.12)));
      draw();
    };
    const resize=new ResizeObserver(()=>draw());resize.observe(canvas);
    document.addEventListener('visibilitychange',schedule);
    return {
      show(id,mods){
        if(!renderer&&!failed)init();
        if(failed){frame.querySelector('.gear-fallback').innerHTML=silhouette(id);return;}
        const next=id+JSON.stringify(mods);
        if(key!==next){
          endDemo();
          if(prop)scene.remove(prop);
          prop=window.createGearProp(T,id,mods);scene.add(prop);
          prop.updateMatrixWorld(true);
          const bounds=new T.Box3().setFromObject(prop);
          bounds.getCenter(center);bounds.getSize(extent);
          if(current!==id)reset();
          key=next;current=id;
        }
        draw();schedule();
      },
      play(button,action,duration){
        if(!prop)return;
        endDemo();spinMode(false);
        demo={button,action,at:performance.now(),length:duration*1000};
        button.classList.add('playing');schedule();
      },
      stop(){cancelAnimationFrame(raf);raf=0;fingers.clear();spinMode(false);endDemo();current=-1;key='';}
    };
  }
  window.createGearSelector=function({slots,unlocked,onSelect,preferred=0,getMods,saveMods,listen,book,onTrain}){
    const kit=window.boardingKit;
    const equipment=document.getElementById('equipment');
    const cards=[document.getElementById('first'),document.getElementById('second')];
    const launch=document.createElement('button');launch.type='button';launch.id='editGear';
    launch.title='Ausrüstung ändern';launch.setAttribute('aria-label',launch.title);
    launch.setAttribute('aria-haspopup','dialog');launch.setAttribute('aria-controls','gearDialog');
    launch.innerHTML=symbol('M2 5h5m4 0h11M2 12h12m4 0h4M2 19h3m4 0h13 M7 3h4v4H7z M14 10h4v4h-4z M5 17h4v4H5z');
    equipment.append(launch);
    const modal=document.createElement('dialog');modal.id='gearDialog';
    modal.setAttribute('aria-labelledby','gearTitle');
    modal.innerHTML=`
      <header class="gear-top">
        <div><small>Terminal B &nbsp; / &nbsp; 07</small><h2 id="gearTitle">Werkstatt</h2></div>
        <div class="gear-slots" role="group" aria-label="Startplatz wählen">
          <button type="button"></button><button type="button"></button>
        </div>
        <button type="button" aria-label="Schliessen" id="gearClose">×</button>
      </header>
      <div class="gear-classes" role="group" aria-label="Klasse"></div>
      <div class="gear-grid">
        <div class="gear-view">
          <div class="gear-showcase">
            <div class="gear-caption"><strong></strong><span></span></div>
            <div class="gear-capacity">Magazin <b></b></div>
            <div class="gear-bay">
              <canvas tabindex="0" aria-label="Modell drehen mit Ziehen oder Pfeiltasten, zoomen mit zwei Fingern oder Mausrad"></canvas>
              <div class="gear-fallback"></div>
            </div>
            <div class="gear-tools">
              <button id="gearSpin" type="button" aria-label="Automatisch drehen"></button>
              <div><button type="button" id="gearZoomOut" aria-label="Verkleinern">−</button>
                <button type="button" id="gearZoom" title="Ansicht zurücksetzen">100 %</button>
                <button type="button" id="gearZoomIn" aria-label="Vergrössern">+</button></div>
            </div>
          </div>
          <div class="gear-demo" role="group" aria-label="Vorschau"></div>
          <div class="gear-list" role="group" aria-label="Modelle"></div>
        </div>
        <div class="gear-options">
          <div class="gear-pages" role="group" aria-label="Werkstattbereich"></div>
          <section class="gear-parts" data-panel="mods" aria-label="Anpassungen">
            <small>Visier</small>
            <div class="gear-optics" role="group" aria-label="Visier"></div>
            <small>Aufsätze</small>
            <div class="gear-mods" role="group" aria-label="Aufsätze"></div>
          </section>
          <section class="gear-skins" data-panel="skins" aria-label="Design wählen" hidden></section>
          <section class="gear-compare" data-panel="stats" aria-label="Spielwerte im Vergleich" hidden>
            <div class="gear-legend"><strong></strong><span></span></div>
            <div class="gear-metrics"></div>
          </section>
          <section class="gear-profiles" data-panel="presets" aria-label="Ausrüstungsprofile" hidden>
            <div class="gear-presets" role="group" aria-label="Profilplatz"></div>
            <div class="gear-pair"></div>
            <input id="gearProfileName" aria-label="Profilname" placeholder="Profilname" maxlength="22" autocomplete="off" spellcheck="false">
            <div class="gear-profile-actions">
              <button type="button" id="gearProfileLoad">Laden</button>
              <button type="button" id="gearProfileSave">Speichern</button>
            </div>
            <output id="gearProfileStatus" role="status"></output>
          </section>
        </div>
      </div>
      <footer>
        <button type="button" id="gearReset" title="Dieses Modell zurücksetzen"></button>
        <button type="button" id="gearTrain" title="Auswahl übernehmen und Training starten">Training</button>
        <span role="status"></span>
        <button type="button" id="gearCancel">Abbrechen</button>
        <button type="button" id="gearApply"></button>
      </footer>`;
    document.body.append(modal);
    const find=s=>modal.querySelector(s),set=(b,value)=>b.setAttribute('aria-pressed',String(value));
    const buttons=[...modal.querySelectorAll('.gear-slots button')],apply=find('#gearApply');
    find('#gearSpin').innerHTML=symbol(icons.rotate);
    find('#gearReset').innerHTML=symbol(icons.reset)+'Standard';
    const previewer=preview(find('.gear-showcase'));
    let active=preferred===1?1:0,slot,selected,draft,mods,last;
    const edited=new Set();
    const available=id=>unlocked().includes(id);
    const compact=id=>id===14?'Gold Eagle':types[id].name;
    function choices(parent,key,labels,choose){
      return Object.entries(labels).map(([value,label])=>{
        const b=document.createElement('button');b.type='button';b.dataset[key]=value;
        b.innerHTML=(icons[value]?symbol(icons[value]):'')+'<span>'+label+'</span>';
        b.onclick=()=>choose(value,b);find(parent).append(b);return b;
      });
    }
    const designs={stock:'Original',night:'Nacht',sand:'Sand',aurora:'Aurora'};
    const pages=choices('.gear-pages','page',{mods:'Aufsätze',skins:'Design',stats:'Werte',presets:'Profile'},showPage);
    const panels=[...modal.querySelectorAll('[data-panel]')],train=find('#gearTrain');
    const nameField=find('#gearProfileName'),save=find('#gearProfileSave'),load=find('#gearProfileLoad');
    const status=find('#gearProfileStatus'),pair=find('.gear-pair');
    let profileIndex=0,replace=false;
    function showPage(page){
      pages.forEach(b=>set(b,b.dataset.page===page));
      panels.forEach(p=>p.hidden=p.dataset.panel!==page);
      replace=false;
      if(page==='presets')showPreset(profileIndex);
      if(page==='stats')drawStats();
    }
    train.hidden=!onTrain;
    pages[3].hidden=!book;
    const skinButtons=choices('.gear-skins','skin',designs,value=>{
      if(value==='stock')delete mods[selected].skin;
      else mods[selected].skin=value;
      edited.add(selected);render();
    });
    for(const b of skinButtons){
      const sample=document.createElement('i'),hint=document.createElement('small');
      b.prepend(sample);b.append(hint);
    }
    const metrics=[
      ['Stärke',s=>s.power,3],
      ['Tempo',s=>Math.round(10/s.delay)/10,11],
      ['Mobilität',s=>Math.round(100/Math.sqrt(s.weight)),133],
      ['Ladezeit',s=>s.duration,3,' s'],
      ['Magazin',s=>s.capacity,108]
    ];
    const rows=metrics.map(([label])=>{
      const row=document.createElement('div');
      row.innerHTML='<span>'+label+'</span><b></b><div><i></i><i></i></div><em></em>';
      find('.gear-metrics').append(row);return row;
    });
    function drawStats(){
      const other=draft[1-slot],specs=[kit.spec(selected,mods[selected]),kit.spec(other,mods[other])];
      find('.gear-legend strong').textContent=compact(selected);
      find('.gear-legend span').textContent=compact(other);
      rows.forEach((row,i)=>{
        const [,value,max,suffix='']=metrics[i];
        specs.forEach((spec,j)=>{
          const n=value(spec);
          row.querySelector(j?'em':'b').textContent=String(n).replace('.',',')+suffix;
          row.querySelectorAll('i')[j].style.width=100*n/max+'%';
        });
      });
    }
    const profileButtons=choices('.gear-presets','preset',{0:'01',1:'02',2:'03'},index=>showPreset(Number(index)));
    function showPreset(index){
      profileIndex=index;replace=false;
      const profiles=book.presets,current=profiles[index];
      profileButtons.forEach((b,i)=>{
        set(b,i===index);
        b.querySelector('span').textContent=profiles[i]?.name||'Frei';
        b.title='Profil 0'+(i+1)+' · '+b.textContent;
      });
      pair.textContent=current?current.kit.map((id,i)=>(i===current.preferred?'★ ':'')+compact(id)).join('  /  '):'Freier Profilplatz 0'+(index+1);
      nameField.value=current?.name||'';
      save.textContent=current?'Ersetzen':'Speichern';
      save.disabled=!available(selected);load.disabled=!current;
      status.textContent='Speichert beide Plätze mit Design und Aufsätzen.';
    }
    nameField.oninput=()=>{
      replace=false;save.textContent=book.presets[profileIndex]?'Ersetzen':'Speichern';
      status.textContent='';
    };
    save.onclick=()=>{
      if(!available(selected))return;
      if(book.presets[profileIndex]&&!replace){
        replace=true;save.textContent='Bestätigen';
        status.textContent='Gespeichertes Profil überschreiben?';return;
      }
      const name=nameField.value.trim()||'Profil 0'+(profileIndex+1);
      const ok=book.savePreset(profileIndex,{name,kit:draft,preferred:slot,mods:draft.map(id=>mods[id])});
      showPreset(profileIndex);
      status.textContent=ok?'Profil gespeichert.':'Nur für diese Sitzung gespeichert.';
    };
    load.onclick=()=>{
      const saved=book.presets[profileIndex];
      if(!saved)return;
      draft=saved.kit.slice();slot=saved.preferred;selected=draft[slot];
      last=draft.map(id=>({[types[id].kind]:id}));
      draft.forEach((id,i)=>{mods[id]=kit.normalize(id,saved.mods[i]);edited.add(id);});
      render();
      status.textContent='Profil geladen. Mit „Übernehmen“ aktivieren.';
    };
    const tabs=choices('.gear-classes','kind',classes,kind=>{
      if(kind===types[selected].kind)return;
      const other=draft[1-slot];
      chooseModel(last[slot][kind]??types.findIndex((t,id)=>t.kind===kind&&available(id)&&id!==other));
    });
    const models=types.map((item,id)=>{
      const b=document.createElement('button');b.type='button';b.dataset.type=id;
      b.innerHTML=silhouette(id)+'<span>'+item.name+'</span><small></small>';
      b.onclick=()=>chooseModel(id);find('.gear-list').append(b);return b;
    });
    const optics=choices('.gear-optics','optic',{iron:'Kimme & Korn',dot:'Rotpunkt',acog:'ACOG'},value=>{
      mods[selected].optic=value;edited.add(selected);render();
    });
    const toggles=choices('.gear-mods','mod',{silenced:'Schalldämpfer',laser:'Laser',extended:'Grosses Magazin'},key=>{
      mods[selected][key]=!mods[selected][key];edited.add(selected);render();
    });
    const demos=choices('.gear-demo','demo',{inspect:'Ansehen',reload:'Nachladen',empty:'Leer',shot:'Ton'},(action,b)=>{
      const duration=types[selected].duration;
      previewer.play(b,action,{shot:.23,inspect:1.9,reload:duration,empty:duration*1.22}[action]);
      listen?.(selected,{...mods[selected]},action);
    });
    demos[2].title='Leeres Magazin nachladen';demos[2].setAttribute('aria-label',demos[2].title);
    demos[3].title='Ton testen';
    // Hold both slots and all per-model edits privately until the entire kit is accepted.
    function chooseModel(id){
      selected=id;
      if(available(id)){
        if(draft[1-slot]===id)draft[1-slot]=draft[slot];
        draft[slot]=id;last[slot][types[id].kind]=id;
      }
      render();
    }
    function render(){
      const current=mods[selected],info=kit.spec(selected,current),open=available(selected);
      buttons.forEach((b,i)=>{
        b.title=types[draft[i]].name;
        b.innerHTML='<small>Platz 0'+(i+1)+'</small><span>'+compact(draft[i])+'</span>';
        set(b,i===slot);
      });
      tabs.forEach(b=>set(b,b.dataset.kind===info.kind));
      models.forEach((b,id)=>{
        b.hidden=types[id].kind!==info.kind;
        if(b.hidden)return;
        const position=draft.indexOf(id);
        b.querySelector('small').innerHTML=!available(id)?symbol(icons.lock):position>=0?'0'+(position+1):'';
        b.classList.toggle('locked',!available(id));set(b,id===selected);
        b.title=!available(id)?'Kampagne abschliessen':position===1-slot?'Plätze tauschen':types[id].name;
      });
      optics.forEach(b=>set(b,b.dataset.optic===current.optic));
      toggles.forEach(b=>set(b,current[b.dataset.mod]));
      const skins=book?.skins||['stock','night'];
      for(const b of skinButtons){
        const key=b.dataset.skin,locked=!skins.includes(key);
        b.disabled=locked;set(b,(current.skin||'stock')===key);
        b.querySelector('small').textContent=locked?(key==='sand'?'1 Akte finden':'Kampagne beenden'):'';
        if(key==='stock')b.querySelector('i').style.backgroundColor='#'+info.shell.toString(16).padStart(6,'0');
      }
      if(!find('.gear-compare').hidden)drawStats();
      if(!find('.gear-profiles').hidden){
        save.disabled=!open;
        if(replace){replace=false;save.textContent='Ersetzen';}
        status.textContent=open?'Speichert beide Plätze mit Design und Aufsätzen.':'Modell noch gesperrt.';
      }
      find('.gear-caption strong').textContent=info.name;
      find('.gear-caption span').textContent=current.skin?designs[current.skin]:info.finish;
      find('.gear-capacity b').textContent=info.capacity;
      find('footer span').textContent=open?'Start mit Platz 0'+(slot+1):'Kampagne abschliessen';
      apply.disabled=train.disabled=!open;
      apply.innerHTML=open?symbol(icons.apply)+'Übernehmen':symbol(icons.lock)+'Gesperrt';
      previewer.show(selected,current);
    }
    function refresh(){
      cards.forEach((card,i)=>{
        card.title=types[slots[i]].name;
        card.innerHTML=silhouette(slots[i])+'<span>'+compact(slots[i])+'</span>';
        set(card,i===active);
      });
      if(modal.open)render();
    }
    cards.forEach((card,i)=>card.onclick=()=>{active=i;refresh();onSelect(active);});
    buttons.forEach((b,i)=>b.onclick=()=>{slot=i;selected=draft[slot];render();});
    find('#gearReset').onclick=()=>{mods[selected]=kit.defaults(selected);edited.add(selected);render();};
    function accept(training){
      if(!available(selected))return;
      for(const id of edited)if(available(id))saveMods?.(id,{...mods[id]});
      slots[0]=draft[0];slots[1]=draft[1];active=slot;
      modal.close();refresh();onSelect(active);
      if(training)onTrain?.();
    }
    apply.onclick=()=>accept(false);
    train.onclick=()=>accept(true);
    launch.onclick=()=>{
      draft=slots.slice();slot=active;selected=draft[slot];
      last=draft.map(id=>({[types[id].kind]:id}));
      mods=types.map((_,id)=>kit.normalize(id,getMods?.(id)));edited.clear();
      showPage('mods');modal.showModal();modal.scrollTop=0;render();
    };
    find('#gearCancel').onclick=find('#gearClose').onclick=()=>modal.close();
    modal.addEventListener('close',()=>previewer.stop());
    modal.addEventListener('keydown',e=>e.stopPropagation());
    refresh();return {refresh};
  };
})();
