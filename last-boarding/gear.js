// The menu, the HUD and the foreground scene use the same type indices.
(() => {
  'use strict';
  // Save IDs are append-only. Keep handling, finish and model together.
  // id, name, inspiration, class, mode, capacity, interval, reload, weight, power, finish, source, palette
  const catalog=[
    [0,'TED-AR','M4A1','ar','auto',30,.145,1.35,1,1,'Sandstein','Terminal B',0x917e62,0x524839,0xc5af85],
    [1,'MIAU-7','MP5K','smg','auto',12,.105,1.04,.69,1,'Nachtflug','Terminal B',0x435164,0x212933,0x93b4b4],
    [2,'TED-VENTION','Intervention','sniper','bolt',6,.83,1.85,1.32,3,'Gletscher','Tower Control',0x869496,0x38454d,0x92b8c1],
    [3,'BARRETTED','Barrett M82','sniper','semi',8,.58,2.04,1.48,3,'Vulkan','Tower Control',0x555c60,0x22252c,0xc78162],
    [4,'CAT-47','AK-47','ar','auto',24,.167,1.55,1.14,1,'Kupferrot','Fundstück',0x76523e,0x382f2a,0xc6a87b],
    [5,'PAW-90','P90','smg','auto',40,.092,1.73,.8,1,'Lagune','Fundstück',0x446361,0x222b2b,0xacc6a7],
    [6,'TED-45','USP .45','pistol','semi',10,.23,.88,.57,2,'Bordservice','Fundstück',0x85858a,0x393342,0xbaa4bc],
    [7,'GOLDEN TED','SCAR-H','ar','auto',30,.13,1.26,.91,1,'Sonderedition','Belohnung',0xf5bd32,0x513210,0xfff0a3],
    [8,'SAMT-9','M9','pistol','semi',16,.186,1.08,.64,2,'Schiefer','Terminal B',0x687074,0x20252c,0xb8aca1],
    [9,'DONNERPFOTE','SPAS-12','shotgun','pump',6,.72,1.82,1.24,3,'Nussbaum','Terminal B',0x755142,0x232526,0xbd9360],
    [10,'KATER 12','AA-12','shotgun','auto',8,.55,1.96,1.08,3,'Asche','Terminal B',0x676658,0x242729,0xb99459],
    [11,'ATLAS B7','M240','lmg','auto',56,.128,2.58,1.53,1,'Basalt','Terminal B',0x555d58,0x222823,0xb3ac8e],
    [12,'FELIX MAX','RPD','lmg','auto',72,.156,2.87,1.64,2,'Eisenoxid','Terminal B',0x594e46,0x252627,0xbb865e],
    [13,'LYNX 3','Vector','smg','auto',28,.115,1.29,.75,1,'Graphit','Terminal B',0x505c68,0x1f242a,0x9cbbba],
    [14,'DESERT EAGLE · GOLD','Desert Eagle','pistol','semi',7,.405,1.42,.97,3,'Königsgold','Terminal B',0xd7a338,0x302621,0xffdf89],
    [15,'AERO-C','ACR','ar','auto',32,.139,1.44,.96,1,'Düne','Terminal B',0xb5986d,0x463e34,0xe6c48c],
    [16,'FÉLIN F1','FAMAS','ar','burst',27,.084,1.64,1.04,1,'Patrouille','Terminal B',0x51625e,0x202f32,0xb1c79b],
    [17,'GATE-16','M16A4','ar','burst',30,.098,1.48,1.08,1,'Marine','Terminal B',0x495163,0x202831,0x9eafbf],
    [18,'FALKE','FAL','ar','semi',20,.267,1.69,1.21,2,'Mahagoni','Terminal B',0x80533d,0x313333,0xdfa578],
    [19,'TATZE-21','TAR-21','ar','auto',28,.124,1.71,.93,1,'Olive','Terminal B',0x6c7254,0x303934,0xd0c679],
    [20,'UMPF-45','UMP45','smg','auto',25,.146,1.34,.83,1,'Zoll','Terminal B',0x3b4853,0x19212b,0x6ac0c8],
    [21,'MINI MIEZ','Mini-Uzi','smg','auto',20,.077,1.17,.61,1,'Smaragd','Terminal B',0x45736a,0x1f2d2d,0xd5c486],
    [22,'WACHT-2K','WA2000','sniper','semi',6,.51,2.16,1.37,3,'Rosenholz','Tower Control',0x8d4e32,0x292b32,0xd8ad76],
    [23,'MOND-21','M21','sniper','semi',15,.342,1.74,1.19,2,'Herbst','Tower Control',0x836042,0x30332c,0xc7bb8e],
    [24,'AUGE H','AUG HBAR','lmg','auto',42,.132,2.09,1.28,1,'Schilf','Terminal B',0x75835a,0x29342f,0xc9d996],
    [25,'MOGGI 4','MG4','lmg','auto',64,.116,2.76,1.56,1,'Frachtgut','Terminal B',0x546652,0x1e262a,0xdaa44d],
    [26,'MURR-14','M1014','shotgun','semi',7,.469,1.97,1.11,3,'Stahlblau','Terminal B',0x526679,0x1f2935,0xaec9d8],
    [27,'WESTERN 87','Winchester 1887','shotgun','lever',5,.79,1.78,1.02,3,'Kastanie','Terminal B',0x9d5933,0x362d2b,0xe4b674],
    [28,'GLÖCKLI','Glock 18','pistol','auto',18,.09,1.12,.63,1,'Polar','Terminal B',0x798c94,0x23363f,0x9be6d0]
  ];
  // Profile rows follow the stable save IDs. Spring speed is in radians/s,
  // damping is a ratio, ADS/draw/action times are seconds. Other values
  // scale the neutral pose, impulse, flash diameter, case velocity and smoke volume.
  const handling=[
    // kick rise side  speed damp inertia walk sprint ads  draw cycle flash eject smoke
    [1.00, .94, .82, 28, .71, 1.00, .94, .96, .164,.196,.103,1.00,1.00,1.00], // TED-AR
    [ .72, .66, .91, 34, .77,  .78,1.10, .82, .122,.152,.083, .84, .91,0.79], // MIAU-7
    [1.25,1.11, .65, 21, .77, 1.23, .80,1.16, .213,.284,.768,1.14, .86,1.16], // TED-VENTION
    [1.43,1.29, .79, 19, .68, 1.34, .77,1.21, .251,.312,.156,1.28,1.28,1.34], // BARRETTED
    [1.15,1.21,1.32, 24, .61, 1.07,1.04,1.06, .183,.232,.128,1.16,1.14,1.19], // CAT-47
    [ .61, .55, .62, 35, .82,  .81, .88, .77, .130,.165,.074, .79, .79,0.68], // PAW-90
    [1.06,1.22, .83, 30, .63,  .71,1.19, .75, .104,.132,.118,1.06, .98,0.81], // TED-45
    [ .93, .82, .63, 31, .74,  .94, .87, .90, .149,.179,.096,1.07,1.08,1.06], // GOLDEN TED
    [ .79, .92, .73, 33, .73,  .74,1.12, .72, .111,.145,.098, .89, .89,0.74], // SAMT-9
    [1.32,1.26,1.07, 22, .65, 1.18,1.02,1.13, .206,.251,.665,1.19, .85,1.51], // DONNERPFOTE
    [1.12,1.04, .95, 24, .75, 1.12, .95,1.09, .194,.237,.143,1.05,1.06,1.36], // KATER 12
    [1.09, .86,1.06, 21, .81, 1.29, .74,1.24, .248,.317,.118,1.09,1.21,1.22], // ATLAS B7
    [1.18,1.05,1.18, 20, .74, 1.37, .82,1.27, .259,.331,.138,1.17,1.16,1.29], // FELIX MAX
    [ .69, .51, .79, 32, .81,  .84, .98, .87, .136,.169,.087, .87,1.02,0.81], // LYNX 3
    [1.37,1.41,1.14, 23, .57,  .99,1.07, .92, .158,.196,.155,1.37,1.25,1.21], // DESERT EAGLE
    [ .86, .79, .75, 30, .76,  .93, .92, .93, .155,.188,.101, .93, .96,0.94], // AERO-C
    [ .77, .84,1.04, 32, .68,  .96, .87, .88, .153,.202,.071, .94,1.13,0.92], // FÉLIN F1
    [ .89, .97, .72, 29, .70, 1.05, .97,1.02, .177,.213,.084,1.02,1.05,1.01], // GATE-16
    [1.21,1.16,1.11, 23, .64, 1.14,1.02,1.12, .195,.245,.129,1.14,1.12,1.13], // FALKE
    [ .88, .75, .92, 30, .73,  .89, .86, .83, .146,.184,.094, .98, .94,0.88], // TATZE-21
    [ .98,1.03, .94, 28, .66,  .92,1.04, .91, .144,.181,.108,1.03, .97,0.91], // UMPF-45
    [ .64, .89,1.36, 36, .60,  .67,1.23, .68, .099,.124,.065, .97,1.09,1.26], // MINI MIEZ
    [1.08, .88, .68, 23, .83, 1.25, .75,1.05, .224,.273,.141, .97, .91,0.89], // WACHT-2K
    [1.02,1.07, .82, 25, .69, 1.11, .93,1.08, .192,.239,.124,1.03,1.03,1.03], // MOND-21
    [ .91, .78, .87, 26, .76, 1.12, .81,1.02, .202,.248,.109, .96,1.04,0.97], // AUGE H
    [1.03, .93,1.15, 23, .78, 1.26, .78,1.19, .237,.304,.105,1.06,1.26,1.25], // MOGGI 4
    [1.16,1.14, .92, 25, .70, 1.08, .98,1.04, .181,.225,.134,1.10, .99,1.46], // MURR-14
    [1.26,1.36,1.19, 21, .59, 1.03,1.11,1.01, .174,.218,.721,1.24, .77,1.54], // WESTERN 87
    [ .71, .93,1.19, 34, .65,  .70,1.15, .71, .108,.137,.076, .91,1.07,0.76]  // GLÖCKLI
  ].map(([kick,rise,side,returnSpeed,damping,inertia,walk,sprint,ads,draw,cycle,flash,eject,smoke],voice)=>
    Object.freeze({kick,rise,side,returnSpeed,damping,inertia,walk,sprint,ads,draw,cycle,flash,eject,smoke,voice}));
  const modes={auto:'Automatik',semi:'Einzelfeuer',burst:'3er-Serie',bolt:'Repetierer',pump:'Vorderschaft',lever:'Unterhebel'};
  const types=window.boardingGear=catalog.map(([id,name,model,kind,mode,capacity,delay,duration,weight,power,finish,source,shell,shade,trim],index)=>{
    if(id!==index)throw Error('Waffen-ID '+id);
    const grip=!['pistol','shotgun'].includes(kind)&&![1,5,21,22,23,24].includes(id);
    return Object.freeze({id,name,model,kind,mode,capacity,delay,duration,weight,power,finish,source,shell,shade,trim,grip,
      handling:handling[id],tube:kind==='shotgun'&&id!==10,shape:window.boardingOutlines?.[id],manual:['bolt','pump','lever'].includes(mode),label:modes[mode]});
  });
  // A full tube takes one feed per cartridge. Short top-ups retain the
  // catalog duration, and an empty chamber adds the closing stroke.
  function reloadSpan(gun,empty,rounds=0){
    return gun.duration*(empty?1.22:1)+.24*Math.max(0,rounds-3);
  }
  function defaults(id){
    const optic=types[id]?.kind==='sniper'?'acog':
      [1,6,8,12,14,17,18,21,26,27,28].includes(id)?'iron':
      [5,7,10,13,15,16,19,25].includes(id)?'holo':'dot';
    return {optic,silenced:false,extended:false,laser:false};
  }
  function normalize(id,record){
    const clean=defaults(id);
    if(record&&typeof record==='object'){
      if(['dot','iron','holo','acog'].includes(record.optic))clean.optic=record.optic;
      if(types[id]?.grip&&record.grip===true)clean.grip=true;
      if(['night','sand','aurora'].includes(record.skin))clean.skin=record.skin;
      for(const key of ['laser','extended','silenced'])clean[key]=record[key]===true;
    }
    return clean;
  }
  function spec(id,record){
    const base=types[id],mods=normalize(id,record);
    const mass=base.weight+(mods.extended?.055:0)+(mods.silenced?.037:0);
    const zoom=mods.optic==='iron'?.13:mods.optic==='acog'?(base.kind==='sniper'?.57+base.delay*.12:.49):mods.optic==='holo'?.28:.24;
    const kick=(.52+base.power*.24+base.delay*.65)*(mods.grip?.78:1);
    const spread={ar:.006,smg:.008,sniper:.016,pistol:.005,shotgun:.019,lmg:.012}[base.kind];
    return {...base,mods,zoom,kick,mass,spread:spread*(mods.laser?.76:1)*(mods.grip?.87:1),
      draw:base.handling.draw+.122*(mass-base.weight),ads:base.handling.ads+.104*(mass-base.weight)+(mods.optic==='acog'?.041:0),
      pause:base.mode==='burst'?(id===16?.218:.265):0,
      capacity:mods.extended?Math.ceil(base.capacity*1.5):base.capacity};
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
  const same=(a,b)=>a.optic===b.optic&&a.extended===b.extended&&a.silenced===b.silenced&&a.laser===b.laser&&a.skin===b.skin&&!!a.grip===!!b.grip;
  function describe(id,m){
    return [{iron:'Offen',dot:'Rotpunkt',holo:'Holo',acog:'ACOG'}[m.optic],m.laser&&'Laser',m.grip&&'Griff',m.silenced&&'Gedämpft',m.extended&&'XL',
      ({night:'Nacht',sand:'Sand',aurora:'Aurora'})[m.skin]||types[id].finish].filter(Boolean).join(' · ');
  }
  window.boardingKit={defaults,normalize,spec,reloadSpan,find,same,describe,available:types.map((_,i)=>i).filter(i=>i!==7)};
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
    grip:'M4 4h16v4H4z M8 8l2 12h6L14 8 M9 12h5 M10 16h5',
    laser:'M12 2v5 M12 17v5 M2 12h5 M17 12h5 M12 12h.1 M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
    extended:'M5 3h10v18H5Z M8 7h4 M8 11h4 M17 16h6 M20 13v6',
    rotate:'M20 8c-1-5-17-5-17 2s18 6 18 0 M17 5l3 3 2-4 M12 10v10 M9 17l3 3 3-3',
    lock:'M6 10h12v10H6z M8 10V7a4 4 0 1 1 8 0v3',
    apply:'M4 12l5 5L20 6',reset:'M4 5v6h6 M4 11a8 8 0 1 1 2.3 6.7'
  };
  // The inventory uses the mission prop. Render on demand. Idle rotation is capped at 30 Hz, demos follow the display clock.
  function preview(frame,prefs){
    const canvas=frame.querySelector('canvas'),T=window.THREE,modal=frame.closest('dialog');
    const motionPreference=matchMedia('(prefers-reduced-motion:reduce)');
    const spin=frame.querySelector('#gearSpin'),percent=frame.querySelector('#gearZoom');
    const fingers=new Map(),center=new T.Vector3(),extent=new T.Vector3();
    let renderer,scene,camera,prop,angle=1.36,pitch=.075,zoom=1,auto=false;
    let plume,emitter,muzzle,kit,spent,glow,serial=0;
    let current=-1,key='',raf=0,last=0,demo=null,failed=false,pinch=0;
    function init(){
      try{
        renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
      }catch{
        failed=true;frame.classList.add('no-gpu');return;
      }
      scene=new T.Scene();
      emitter=new T.Group();scene.add(emitter);
      plume=window.boardingPlume(T,emitter,true);
      camera=new T.OrthographicCamera(-1,1,1,-1,.01,20);
      camera.position.set(0,.06,4);camera.lookAt(0,0,0);
      spent=window.boardingSpent(T,scene,camera,{preview:true});
      glow=new T.PointLight(0xffad55,0,2.4,2);
      scene.add(glow);
      const key=new T.DirectionalLight(0xffead0,2.66);key.position.set(1,3,2);
      const rim=new T.DirectionalLight(0xd3e6f2,3.6);rim.position.set(-2,2,-3);
      const fill=new T.DirectionalLight(0xb6d3ed,.83);fill.position.set(-2,-1,3);
      scene.add(new T.HemisphereLight(0xf6f3ea,0x757a78,1.72),key,rim,fill);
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
      const inspect=action==='inspect'?progress:0;
      const calm=motionPreference.matches;
      const shotTime=action==='shot'?Math.max(0,(ms-demo.at)/1000):Infinity;
      const fx=demo?.fx;
      const response=types[muzzle.id].handling;
      const kick=fx?.weaponKick?Math.max(0,1-shotTime*response.returnSpeed/5.6)*Math.sqrt(fx.weaponMotion):0;
      const turn=calm?0:Math.sin(inspect*Math.PI),tilt=calm?0:Math.sin(reload*Math.PI);
      prop.userData.animate?.({reload,empty:action==='empty',rounds:demo?.rounds,inspect,shotTime,calm});
      const depth=extent.z*Math.abs(Math.sin(pitch))*.42;
      const clearance=aspect<2.4&&h<210?.69:.56;
      const radius=Math.max(.17,extent.z*.56/aspect,(extent.y+depth)*(clearance+turn*.14+tilt*.19))/zoom;
      camera.left=-radius*aspect;camera.right=radius*aspect;
      camera.top=radius;camera.bottom=-radius;camera.updateProjectionMatrix();
      prop.rotation.set(pitch+.28*turn+.14*tilt,angle+turn*2.88,.031+.13*tilt+.1*turn+(calm?0:kick*kick*.047*response.rise),'XYZ');
      prop.position.copy(center).applyQuaternion(prop.quaternion).multiplyScalar(-1);
      prop.position.y+=tilt*extent.y*.1;
      if(action==='shot'){
        // Keep the same local muzzle and moving mechanism at every turntable angle.
        prop.position.addScaledVector(muzzle.axis.set(0,0,1).applyQuaternion(prop.quaternion),.07*kick*kick*response.kick);
        emitter.position.copy(prop.position);emitter.quaternion.copy(prop.quaternion);
        if(!demo.fired){demo.fired=true;plume.shot(0,++serial);}
        const dt=Math.max(0,(ms-demo.last)/1000);
        const warmth=plume.update(dt,muzzle,kit,0,aspect,2,progress>=1,fx);
        glow.intensity=fx.light?warmth*1.35:0;
        if(glow.intensity)prop.localToWorld(glow.position.copy(muzzle.muzzle));
        const budget=fx.cases?(fx.level===1?1:2):0;
        spent.tick(dt,budget,calm);
        if(budget&&!demo.ejected&&shotTime>=response.cycle*(types[muzzle.id].manual?.44:.25)){
          demo.ejected=true;
          spent.eject(muzzle,prop,budget);
          spent.tick(0,budget,calm);
        }
        demo.last=ms;
      }
      renderer.render(scene,camera);
      if(progress===1)endDemo();
    }
    function endDemo(){
      plume?.clear();spent?.clear();if(glow)glow.intensity=0;
      demo?.button.classList.remove('playing');demo=null;
    }
    function schedule(){
      if(!raf&&!failed&&modal.open&&!document.hidden&&(demo||auto))raf=requestAnimationFrame(animate);
    }
    function animate(ms){
      raf=0;
      if(!modal.open||document.hidden||(!auto&&!demo))return;
      if(ms-last>=(demo?7.5:31)){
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
      angle=1.36;pitch=.075;spinMode(false);magnify(1);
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
    motionPreference.addEventListener('change',()=>{
      endDemo();if(motionPreference.matches)spinMode(false);draw();
    });
    document.addEventListener('visibilitychange',schedule);
    return {
      show(id,mods){
        if(!renderer&&!failed)init();
        if(failed){frame.querySelector('.gear-fallback').innerHTML=silhouette(id);return;}
        const next=id+JSON.stringify(mods);
        if(key!==next){
          endDemo();
          if(prop)scene.remove(prop);
          prop=window.createGearProp(T,id,mods);scene.add(prop);kit=mods;
          muzzle={id,kind:types[id].kind,pistol:types[id].kind==='pistol',
            muzzle:prop.userData.muzzle,port:prop.userData.port,axis:new T.Vector3()};
          prop.updateMatrixWorld(true);
          const bounds=new T.Box3().setFromObject(prop);
          bounds.getCenter(center);bounds.getSize(extent);
          if(current!==id)reset();
          key=next;current=id;
        }
        draw();schedule();
      },
      play(button,action,duration,rounds){
        if(!prop)return;
        endDemo();spinMode(false);
        const at=performance.now();
        demo={button,action,rounds,at,last:at,length:duration*1000,fx:window.boardingWeaponFX(prefs,motionPreference.matches)};
        button.classList.add('playing');draw(at);schedule();
      },
      stop(){if(prop){scene.remove(prop);prop=null;renderer.renderLists.dispose();}cancelAnimationFrame(raf);raf=0;fingers.clear();spinMode(false);endDemo();current=-1;key='';}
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
            <div class="gear-id"></div>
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
            <div class="gear-distance" role="group" aria-label="Entfernung für maximalen Körperschaden"><span>Distanz</span></div>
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
    const previewer=preview(find('.gear-showcase'),book.prefs);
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
    const flight=window.boardingBallistics;
    let distance=flight.ranges[0];
    const ranges=choices('.gear-distance','metres',Object.fromEntries(flight.ranges.map(d=>[d,d+' m'])),d=>{
      distance=Number(d);drawStats();
    });
    const metrics=[
      ['Rumpf-TP',s=>Number((flight.damage(s,distance)*flight.pellets(s)).toFixed(2)),3],
      ['Schuss/s',s=>Math.round(10/(s.delay+s.pause/3))/10,13],
      ['Zielen',s=>Math.round(s.ads*1000),350,' ms'],
      ['Rückstoss',s=>Math.round(s.kick*Math.sqrt(s.handling.rise)*50),105],
      ['Mobilität',s=>Math.round(100/Math.sqrt(s.mass)),133],
      ['Ladezeit',s=>s.duration,3,' s'],
      ['Magazin',s=>s.capacity,108]
    ];
    const rows=metrics.map(([label])=>{
      const row=document.createElement('div');
      row.innerHTML='<span>'+label+'</span><b></b><div><i></i><i></i></div><em></em>';
      find('.gear-metrics').append(row);return row;
    });
    function drawStats(){
      ranges.forEach(b=>set(b,Number(b.dataset.metres)===distance));
      rows[5].title='Taktischer Wechsel oder bis zu drei einzelne Patronen';
      rows[0].title='Trefferpunkte bei vollem Körpertreffer auf '+distance+' m';
      const other=draft[1-slot],specs=[kit.spec(selected,mods[selected]),kit.spec(other,mods[other])];
      const caption=s=>compact(s.id)+(s.kind==='shotgun'?' ×'+flight.pellets(s):'');
      find('.gear-legend strong').textContent=caption(specs[0]);
      find('.gear-legend span').textContent=caption(specs[1]);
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
    const strip=find('.gear-list');
    strip.onwheel=e=>{
      if(!e.deltaY||strip.scrollWidth===strip.clientWidth)return;
      const before=strip.scrollLeft;
      strip.scrollLeft+=e.deltaY;
      if(before!==strip.scrollLeft)e.preventDefault();
    };
    const models=types.map((item,id)=>{
      const b=document.createElement('button');b.type='button';b.dataset.type=id;
      b.innerHTML=silhouette(id)+'<span>'+item.name+'</span><small></small>';
      b.onclick=()=>chooseModel(id);find('.gear-list').append(b);return b;
    });
    const optics=choices('.gear-optics','optic',{iron:'Offen',dot:'Rotpunkt',holo:'Holo',acog:'ACOG'},value=>{
      mods[selected].optic=value;edited.add(selected);render();
    });
    const toggles=choices('.gear-mods','mod',{silenced:'Schalldämpfer',laser:'Laser',extended:'XL-Magazin',grip:'Vordergriff'},key=>{
      mods[selected][key]=!mods[selected][key];edited.add(selected);render();
    });
    const demos=choices('.gear-demo','demo',{inspect:'Ansehen',reload:'Nachladen',empty:'Leer',shot:'Schuss'},(action,b)=>{
      const spec=kit.spec(selected,mods[selected]),empty=action==='empty';
      const rounds=spec.tube?(empty?spec.capacity:3):0;
      const duration=action==='shot'?1.04:action==='inspect'?1.9:kit.reloadSpan(spec,empty,rounds);
      previewer.play(b,action,duration,rounds);
      listen?.(selected,spec.mods,action,duration,rounds);
    });
    demos[2].title='Leeres Magazin nachladen';demos[2].setAttribute('aria-label',demos[2].title);
    demos[3].title='Schuss und Ton testen';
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
      toggles.forEach(b=>{
        const blocked=b.dataset.mod==='grip'&&!info.grip;
        b.disabled=blocked;
        b.title=blocked?'Kein freier Griffplatz':b.querySelector('span').textContent;
        set(b,!!current[b.dataset.mod]);
      });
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
      find('.gear-caption span').textContent=info.label+'  /  '+(current.skin?designs[current.skin]:info.finish);
      find('.gear-id').innerHTML=silhouette(selected)+'<span>'+(open?'B7 · '+String(selected+1).padStart(2,'0'):'Kampagne abschliessen')+'</span>';
      const list=strip,item=models[selected];
      if(item.offsetLeft<list.scrollLeft||item.offsetLeft+item.offsetWidth>list.scrollLeft+list.clientWidth)
        list.scrollLeft=item.offsetLeft-(list.clientWidth-item.offsetWidth)/2;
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
