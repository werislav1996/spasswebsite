'use strict';
// Local German cues. Offsets account for the MP3 encoder delay.
window.boardingTerminalClips={
  "Oben an der Rolltreppe!": [0.167, 1.20469],
  "Runter! Hinter den Schalter!": [1.52794, 2.18019],
  "Zugang B. Position halten. Auf mein Zeichen.": [3.86438, 3.53644],
  "Danke, Martin! Ich schaffe das.": [7.55706, 2.87188],
  "Danke! Ich sehe den Ausgang!": [10.58519, 2.381],
  "Ganz ruhig, Kleine. Du fliegst bei mir mit.": [13.12244, 3.559],
  "Einer ist unten! Deckung!": [16.83769, 2.07119],
  "Ich lade nach! Gib mir Deckung!": [19.06513, 2.22112],
  "Ich gehe aussen rum!": [21.4425, 1.2425],
  "Flug TED 141 nach Mallorca. Bitte halten Sie Ihre Bordkarten bereit.": [22.84125, 5.28113],
  "Immer noch hinter mir her, Martin? Dann bis am Gate.": [28.27863, 4.30456],
  "Mia und Leo sind draussen. Gut gemacht, Martin.": [32.73944, 4.15631],
  "Martin, rechts!": [37.052, 1.27119],
  "Martin, links!": [38.47944, 1.23225],
  "Bleib bei mir, Martin! Wir bringen die Leute zum Ausgang.": [39.86794, 4.28163],
  "Alle draussen. Nimm die Rolltreppe nach oben!": [44.30581, 3.22156],
  "Der Weg ist frei. Wir schaffen das!": [47.68362, 2.65813],
  "Vorsicht! Da drüben bewegt sich was.": [50.498, 3.0315],
  "Die Brücke gehört mir. Du bist zu spät.": [53.68575, 3.09],
  "Wir sind durch, Martin. Danke!": [56.932, 3.33562]
};

// Both live input and a stored preference can reveal the full instrument panel.
// This controller never changes input targets or an objective's trigger range.
window.boardingInstruments=function($){
  const hud=$('hud');
  let showUntil=0,previous=-1,owner=null;
  function reset(){
    owner=null;previous=-1;showUntil=0;
    hud.classList.remove('immersive','check-rounds','escort-only');
  }
  function update(enabled,recalled,p,clock,spec,escort){
    if(!enabled){if(owner)reset();return;}
    if(owner!==p){owner=p;previous=-1;showUntil=0;}
    if(previous!==p.weapon||p.reload||p.swap||p.inspect)showUntil=clock+1.85;
    previous=p.weapon;
    hud.classList.add('immersive');
    hud.classList.toggle('check-rounds',recalled||clock<showUntil||p.ammo<=Math.max(1,Math.ceil(spec.capacity*.18)));
    hud.classList.toggle('escort-only',escort);
  }
  return {reset,update};
};

// A real pipe above the check-in, with three heads. Damage persists on the
// mission clock. Droplets, dust and windblown paper are reconstructed locally.
window.boardingTerminalWeather=function({T,scene,round,box,steel,paper},fixtures,calm){
  const height=6.56,z0=7.86;
  const heads=[-6,0,6];
  for(const x of heads){
    fixtures.begin('pipe',x,height,z0,'pipe');
    round(x,height,z0,.102,6,.102,0x922b24,0,0,Math.PI/2);
    round(x,height-.105,z0,.122,.26,.122,steel);
    round(x,height-.235,z0,.245,.035,.245,0xe7af43);
    fixtures.end();
    for(const d of [-2.84,2.84]){
      box(x+d,7.55,z0,.027,1.98,.026,steel);
      round(x+d,height,z0,.145,.071,.145,steel,0,0,Math.PI/2);
    }
  }
  const positions=new Float32Array(6*144),geo=new T.BufferGeometry();
  const attr=new T.BufferAttribute(positions,3);attr.setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',attr);geo.setDrawRange(0,0);
  const shower=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xbbe5fe,transparent:true,opacity:.46,depthWrite:false}));
  shower.frustumCulled=false;scene.add(shower);
  const tex=paper(192,192),glow=tex.createRadialGradient(96,96,4,96,96,95);
  glow.addColorStop(0,'#96d1d8a8');glow.addColorStop(.62,'#82b6c47a');glow.addColorStop(1,'#bddae000');
  tex.fillStyle=glow;tex.fillRect(0,0,192,192);
  tex.strokeStyle='#dcf9ffb0';tex.lineWidth=1.3;
  for(let i=1;i<24;i++){
    tex.beginPath();tex.ellipse(96+Math.sin(i*4)*61,96+Math.cos(i*2.4)*49,3+i%7,3+i%7,0,0,Math.PI*1.56);tex.stroke();
  }
  const wet=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(tex.canvas),transparent:true,depthWrite:false,opacity:.64}));
  wet.rotation.x=-Math.PI/2;scene.add(wet);
  const chip=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xf3e9ce,transparent:true,opacity:.71,depthWrite:false}),72);
  chip.instanceMatrix.setUsage(T.DynamicDrawUsage);chip.frustumCulled=false;scene.add(chip);
  const m=new T.Object3D(),bursts=Array.from({length:4},()=>({start:-99,x:0,y:0,z:0}));
  let cursor=0;
  function reset(){
    for(const b of bursts)b.start=-99;
    chip.visible=shower.visible=wet.visible=false;chip.count=0;
  }
  reset();
  function impact(point,t){
    if(calm||point.y<5.8||point.z< -19||point.z>20)return;
    const b=bursts[cursor++%bursts.length];
    b.start=t;b.x=point.x;b.y=point.y-.03;b.z=point.z;
  }
  function burst(s,x,t){
    if(!Number.isFinite(x)||!Number.isFinite(t))return;
    s.leakAt=t;s.leakX=x< -3?-6:x<3?0:6;
  }
  function tick(s,stage,p,t,quality,audio){
    const terminal=stage===2&&!s.sector;
    const age=t-s.alarm;
    // The first break is scripted at the arrivals screen. A shot at the pipe
    // can redirect the jet to any head. Never mutate a save while rendering.
    const manual=Number.isFinite(s.leakAt)&&heads.includes(s.leakX);
    const elapsed=manual?t-s.leakAt:age-1.64,x=manual?s.leakX:6;
    const active=terminal&&elapsed>=0&&elapsed<(manual?12:6.8);
    const near=Math.hypot(x-p.x,z0-p.z)<17;
    audio?.spray(active&&near,x,z0);
    shower.visible=active&&near&&!calm;
    wet.visible=terminal&&near&&elapsed>.37;
    if(wet.visible){
      const size=calm?3:Math.min(3.4,.52+(elapsed-.37)*1.56);
      wet.position.set(x,.029,z0);wet.scale.set(size,size*.83,1);
    }
    if(shower.visible){
      const count=quality===0?34:quality===1?80:144;
      for(let i=0;i<count;i++){
        const u=(elapsed*.88+i*.618034)%1,angle=i*2.39996;
        const span=(.71+.77*Math.sin(i*.7)**2)*u,ax=Math.cos(angle)*span,az=Math.sin(angle)*span;
        const j=i*6,y=.05+6.24*(1-u*u);
        positions[j]=x+ax;positions[j+1]=y;positions[j+2]=z0+az;
        positions[j+3]=x+ax*1.018;positions[j+4]=Math.max(.04,y-.052-.174*u);positions[j+5]=z0+az*1.018;
      }
      geo.setDrawRange(0,count*2);attr.needsUpdate=true;
    }
    let n=0;
    if(!calm&&s.sector==='apron'){
      // Light luggage labels lift and travel downwind as the jet spools up.
      const gust=s.beat>=2?1.7:.62;
      for(let i=0;i<(quality===0?4:13);i++){
        const u=(t*.21+i*.681)%1;
        m.position.set(-12+u*26,.075+Math.sin(u*Math.PI)**2*gust*(.28+Math.abs(Math.sin(i*4))),-892-i*1.96+Math.sin(t*3+i)*.42);
        m.rotation.set(i+t*gust*2.4,7*u,t+i);m.scale.set(.146,.005,.082);m.updateMatrix();chip.setMatrixAt(n++,m.matrix);
      }
    }else if(!calm&&!s.sector&&stage<5){
      for(const b of bursts){
        const u=t-b.start;
        if(u<0||u>1.36)continue;
        for(let i=0;i<(quality===0?5:16);i++){
          const size=(.035+.024*Math.sin(i))*(1-u/1.4);
          m.position.set(b.x+u*Math.sin(i*4.2)*.91,b.y-u*(.55+i%4*.19)-u*u*1.64,b.z+u*Math.cos(i*3.3));
          m.rotation.set(u*5+i,u*2,i);m.scale.set(size,size*.51,size*.89);m.updateMatrix();chip.setMatrixAt(n++,m.matrix);
        }
      }
    }
    chip.count=n;chip.visible=n>0;if(n)chip.instanceMatrix.needsUpdate=true;
  }
  return {reset,impact,tick,burst};
};
