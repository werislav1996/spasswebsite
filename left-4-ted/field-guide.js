'use strict';
// Die Vorschau benutzt die Gelenke, Materialien und Lauterzeuger des laufenden Spiels.
// Sie verändert weder die aktive Partie noch deren Ereignisse oder Zufallsfolge.
L4.fieldGuide=function fieldGuide(root,options,sound){
  const profiles=[
    ['springer','Springer','leap','Sprung','Er duckt sich tief und zieht beide Arme an. Auf das Kratzen folgt ein kurzer Doppelschrei.','Weiche im letzten Moment zur Seite aus. Stosse ihn von einem Teammitglied herunter.'],
    ['faenger','Fänger','pull','Griff','Die eine Schulter steht hoch, der Greifarm hängt seitlich herunter. Der Pfiff steigt an, kurz bevor er zupackt.','Geh hinter eine feste Kante oder schiesse auf die gespannte Verbindung.'],
    ['blaeh','Aufgeblähter','spray','Sprühstoss','Der Bauch schwingt bei jedem Schritt nach. Wenn er würgt und den Kopf hebt, sprüht er gleich.','Geh hinter Deckung oder halte sechs Meter Abstand. Auch beim Platzen kann er dich markieren und eine Horde anlocken.'],
    ['trauernde','Trauernde','lunge','Ausbruch','Sie sitzt am Boden und schluchzt. Je kürzer die Atempausen, desto näher ist der Ausbruch.','Schalte die Lampe aus und geh mit Abstand vorbei. Beim Schrei seitlich ausweichen und gemeinsam schiessen.'],
    ['koloss','Koloss','rock','Wurf','Schwere Doppelschritte kündigen ihn an. Wenn er sich tief zur Seite neigt, hebt er etwas zum Werfen auf.','Lauf quer zur Wurfbahn. Leichte Hindernisse halten seinen Schlägen nicht stand.'],
    ['common','Gewöhnliche','melee','Schlag','Schleifende Schritte und abgerissener Atem verraten einen Einzelnen. Mehrere Stimmen aus verschiedenen Richtungen kündigen die Gruppe an.','Dreh dich zu den nächsten Schritten. Stosse die vorderste Reihe zurück und nutze die Lücke zum Nachladen.'],
    ['shield','Schildträger','melee','Schlag','Zweimal scheppert Blech, dann schleift die Kante über den Boden. Die orange-weisse Absperrtafel schützt nur, was sie tatsächlich verdeckt.','Ziele auf die Beine oder auf die offene Seite. Ein Stoss dreht die Tafel weg. Auch beim Ausholen gibt er die Brust frei. Die Tafel kann brechen.'],
    ['rammer','Rammbock','charge','Anlauf','Zwei schwere Schritte, dann schnaubt er und senkt die Schulter unter dem gerissenen Gurt. Er rennt geradeaus und kann mehrere Personen wegstossen.','Geh zur Seite und lass Abstand zum Team. Prallt er gegen eine Wand, ist er kurz benommen. Ziele dann auf seine ungeschützte Seite.'],
    ['acid','Ätzer','lob','Wurf','An seiner Flasche rasselt ein Ventil. Das Zischen wird lauter, bevor er einen Behälter auf die markierte Stelle wirft.','Triff ihn beim Druckaufbau oder verlasse den Kreis. Meide die Blasen, bis das Zischen verstummt. Die Säure lockt keine Horde an.']
  ];
  const $=id=>root.querySelector('#'+id);
  const speaker='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg>';
  root.innerHTML='<div class="species" role="group" aria-label="Gegner wählen">'+profiles.map((p,i)=>
    '<button aria-pressed="false"><small>0'+(i+1)+'</small>'+p[1]+'</button>').join('')+
    '</div><div class="entry"><div class="specimen"><canvas id="figure" tabindex="0" aria-label="Modell drehen mit Ziehen oder den Pfeiltasten"></canvas>'+
    '<div class="turn"><button id="turnLeft" aria-label="Nach links drehen">‹</button><span>Drehen</span><button id="turnRight" aria-label="Nach rechts drehen">›</button></div></div>'+
    '<div class="facts"><span class="sub" id="number"></span><h2 id="speciesName"></h2><p id="traits"></p>'+
    '<strong>So reagierst du</strong><p id="tactic"></p><div class="samples"><button id="listen">'+speaker+'Ruf</button><button id="attack">'+speaker+'<span></span></button></div>'+
    '<p id="quiet" hidden>Infizierte sind stumm. Die Bewegung bleibt sichtbar.</p></div></div>';
  const T=THREE,canvas=$('figure');
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.1,32);
  const key=new T.DirectionalLight(0xffe0ba,2.1),rim=new T.DirectionalLight(0x87e5ee,3.2);
  key.position.set(3,5,4);rim.position.set(-3,3,-3);
  scene.add(key,rim,new T.HemisphereLight(0xddefff,0xb59c8b,1.7));
  const buttons=[...root.querySelectorAll('.species button')];
  const models=L4.models(scene,camera,()=>true);
  const sampleState={heroes:[],items:[],projectiles:[],events:[],enemies:[]};
  let sprayed=false,sequence=0;
  let index,body,width=0,height=0,last=0,angle=0,drag=null,started=null,frame=0;
  const motion=options.motion!==false;
  function select(i){
    index=i;started=null;sound.stop();
    const [kind,name,,label,traits,tactic]=profiles[i];
    angle=kind==='shield'?-.81:-.33;
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
    $('number').textContent=String(i+1).padStart(2,'0')+' / '+String(profiles.length).padStart(2,'0');
    $('speciesName').textContent=name;
    $('traits').textContent=traits;
    $('tactic').textContent=tactic;
    $('attack').querySelector('span').textContent=label;
    $('listen').disabled=!(options.infected??options.effects);
    $('quiet').hidden=!!(options.infected??options.effects);
    models.skipEvents(sampleState);
    body={id:40+i,kind,variant:2,x:0,y:0,z:0,yaw:Math.PI,dead:false,hp:100,hit:0,victim:null};
    if(kind==='shield')Object.assign(body,{kind:'common',gear:'shield',shield:100,shieldOpen:0});
    sampleState.enemies=[body];
    draw(performance.now(),0);
  }
  function draw(t,dt){
    const [kind,,move]=profiles[index],duration=L4.attackTimes[move];
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    if(w!==width||h!==height){
      width=w;height=h;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
      renderer.setSize(w,h,false);
      camera.aspect=w/h;camera.updateProjectionMatrix();
    }
    const elapsed=started==null?-1:Math.max(0,(t-started)*.001);
    const witch=kind==='trauernde',warmup=witch?.54:0,phase=elapsed-warmup;
    const ram=move==='charge',acid=move==='lob';
    const active=elapsed>=0&&phase<duration+(witch?1.12:ram?2.6:acid?4.83:.78);
    const at=active?phase:-1,release=at-duration,wind=at>=0&&release<0;
    const time=motion||active?t*.001:0;
    const air=move==='leap'&&release>=0&&release<.55?release/.55:0;
    Object.assign(body,{
      yaw:Math.PI-angle,action:wind?'wind':ram&&release>=0?(release<1?'charge':'stun'):
        release>=0&&release<.42?(move==='rock'||acid?'throw':'attack'):'idle',
      rage:witch&&active?1:.12,rageAt:witch&&active?started*.001:undefined,
      wind:wind?-release:0,windDuration:active?duration:0,windAt:active?time-phase:0,
      attackKind:active?move:null,attack:release>=0?Math.max(0,(witch?.68:.42)-release):0,
      leap:air,y:Math.sin(Math.PI*air)*.4,speed:witch&&active&&phase<0&&elapsed>.25?5:0
    });
    if(kind==='shield')body.shieldOpen=active?Math.max(0,.8-at):0;
    if(ram){
      body.charge=release>=0?Math.max(0,1-release):0;
      body.stun=release>=1?Math.max(0,2.6-release):0;
      body.speed=body.charge?10:0;
      body.attack=0;
      if(body.stun)body.attackKind=null;
    }
    sampleState.projectiles.length=0;
    if(acid&&active){
      // Im Modellfenster bleibt der Landepunkt neben der Figur sichtbar.
      // Druckaufbau, Flug und Boden verwenden die gleichen Phasen wie im Spiel.
      const point={id:83,kind:'acidTarget',x:.85,y:0,z:.18,radius:1.5};
      const age=release-.63;
      if(release>=0&&age<0){
        const f=release/.63;
        sampleState.projectiles.push({id:84,kind:'canister',x:point.x*f,z:point.z*f,
          y:1.51*(1-f)+.1*f+7*.63*.63*f*(1-f),
          vx:.85/.63,vy:-1.41/.63+7*.63*(1-2*f),vz:.18/.63,life:-age,yaw:release*8});
      }else if(age>=0){
        Object.assign(point,{kind:'acid',life:4.2-age,warn:Math.max(0,.7-age)});
      }
      sampleState.projectiles.push(point);
    }
    const span=kind==='koloss'?4.05:kind==='springer'?2.44:kind==='faenger'?2.72:ram?3.14:acid?3.42:2.58;
    const focus=kind==='koloss'?1.6:kind==='springer'?.92:witch?.82:ram?1.05:acid?.81:1.02;
    camera.position.set(0,focus+(acid?1.08:.25),span*1.49*Math.max(1,(acid?1.1:.75)/camera.aspect));
    camera.lookAt(acid?.62:0,focus,0);
    sampleState.time=time;
    sampleState.events=[];
    if(kind==='blaeh'&&release>=0&&!sprayed){
      sprayed=true;
      sampleState.events.push({kind:'burst',who:body.id,id:++sequence,time,x:0,y:0,z:0,mode:'spray',radius:5.5});
    }
    models.update(sampleState,-1,dt,motion);
    renderer.render(scene,camera);
    if(!active)started=null;
  }
  function loop(t){
    if(!document.hidden&&(motion||started!=null)&&t-last>=1000/40){
      draw(t,Math.min(.05,(t-last)/1000));last=t;
    }
    frame=requestAnimationFrame(loop);
  }
  function turn(delta){angle+=delta;draw(performance.now(),0);}
  canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{
    if(drag==null||!canvas.hasPointerCapture(e.pointerId))return;
    turn((e.clientX-drag)*.014);drag=e.clientX;
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  canvas.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-.4:.4);}
  };
  $('turnLeft').onclick=()=>turn(-Math.PI/4);
  $('turnRight').onclick=()=>turn(Math.PI/4);
  buttons.forEach((b,i)=>b.onclick=()=>select(i));
  function sample(attack){
    const [kind,,move]=profiles[index],duration=L4.attackTimes[move];
    models.skipEvents(sampleState);
    sprayed=false;
    started=attack?performance.now():null;
    draw(performance.now(),0);
    if(options.infected??options.effects)sound.preview(kind,attack?(kind==='trauernde'?'rage':'wind'):'call',move,duration);
  }
  $('listen').onclick=()=>sample(false);
  $('attack').onclick=()=>sample(true);
  const onVisibility=()=>{if(document.hidden){sound.stop();started=null;}else draw(performance.now(),0);};
  document.addEventListener('visibilitychange',onVisibility);
  const resize=new ResizeObserver(()=>draw(performance.now(),0));
  select(0);resize.observe(canvas);frame=requestAnimationFrame(loop);
  return {dispose(){
    document.removeEventListener('visibilitychange',onVisibility);
    cancelAnimationFrame(frame);resize.disconnect();sound.stop();
    models.dispose();renderer.dispose();renderer.forceContextLoss();
  }};
};
