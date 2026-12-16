'use strict';
// Tower Control is an independent canvas scene. Flight tags are the only targets.
window.createTower=function createTower({done,sound,calm,exit}){
  const root=document.createElement('section');
  root.id='towerControl';
  root.setAttribute('aria-label','Tower Control');
  root.innerHTML=`
    <canvas aria-hidden="true"></canvas>
    <div class="tw-play"></div>
    <div class="tw-bar">
      <div class="tw-flight"><small>04 / TOWER CONTROL</small><span id="twSector"></span></div>
      <div class="tw-count"><span id="twScore"></span><span id="twClock"></span></div>
      <button id="twPause" aria-label="Pause">Ⅱ Pause</button>
    </div>
    <div class="tw-goal"><span id="twOrder"></span><strong id="twGoal" aria-live="polite"></strong></div>
    <div class="tw-tip" role="status"></div>
    <div class="tw-tools">
      <button class="tw-equip" aria-label="Gerät wechseln">⇄ <span id="twGear"></span></button>
      <button id="twZoom">Zoom</button>
      <button id="twMark" class="tw-action">Markieren</button>
    </div>
    <div class="tw-card">
      <small id="twVoice"></small>
      <h2 id="twTitle"></h2>
      <div class="tw-speech"><img alt=""><p id="twMessage"></p></div>
      <button id="twContinue"></button>
    </div>
    <div class="tw-break" hidden>
      <div><small>04 / TOWER CONTROL</small><h2>Pause</h2>
        <p>Nummer finden, zum Vergrössern antippen und mit einem zweiten Tipp markieren. Mit den Pfeiltasten wechseln, mit Leertaste auswählen. Q wechselt das Gerät.</p>
        <button class="tw-action" id="twResume">Fortsetzen</button>
        <button id="twExit">Zum Hauptmenü</button>
      </div>
    </div>`;
  const find=selector=>root.querySelector(selector);
  const canvas=find('canvas'),g=canvas.getContext('2d',{alpha:false});
  const sky=document.createElement('canvas'),base=sky.getContext('2d',{alpha:false});
  const floor=find('.tw-play'),tip=find('.tw-tip'),order=find('#twOrder');
  const controls=[find('.tw-goal'),tip,find('.tw-tools'),floor];
  const card=find('.tw-card'),next=find('#twContinue'),pauseScreen=find('.tw-break');
  const amber='#ffce55',mint='#99f9d0',ink='#081e29',tau=Math.PI*2;
  const scenes=[
    {key:'lift',name:'Terminal B · Lift 3',title:'Auf den Turm',speaker:'General Ted',
      text:'Martin, die Gepäckdrohnen sind ausser Kontrolle! Such die angezeigte Nummer. Ein Tipp holt sie näher, ein zweiter markiert sie.',button:'Turm übernehmen'},
    {key:'bags',name:'01 · Gepäckdrohnen',order:'Markiere die Drohne',codes:['B07','A14','A41','B17','B04','A21']},
    {key:'relay',name:'02 · Funkfeuer',order:'Aktiviere das Signal',codes:['S1','S2','S3','S4','S5','S6'],
      title:'Falsche Signale',speaker:'Kapitänin Diana',text:'Na, habt ihr eure Koffer verloren? Meine sechs Funkfeuer zeigen jetzt alle nach Mallorca. Mal sehen, ob ihr die richtige Reihenfolge hinbekommt.',button:'Funkfeuer ordnen'},
    {key:'case',name:'03 · Flug TED 141',order:'Verfolge den Koffer',codes:['141','147','114','411','144','741'],
      title:'Die goldene Fracht',speaker:'General Ted',text:'Die Leuchtfeuer stimmen wieder. Verfolge jetzt den Koffer 141! Diana wechselt ständig die Drohne. Markiere ihn bei jeder Übergabe.',button:'Koffer verfolgen'},
    {key:'done',name:'Übertragung abgeschlossen',title:'Koffer geortet',speaker:'General Ted',button:'Zur Gepäckhalle →'}
  ];
  let w,h,dpr,scale,top,bottom,size,elapsed,time,previous,stage,round,errors,score,paused,running;
  let tool,selection,zoom,focusX,focusY,lockedAt,until,flash,flashAt,frame,bonus,cursor,controller;
  let nodes=[],routes=[],goal='',alert='',pulse=null,toolAt=0;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const rnd=(i)=>{const v=Math.sin(i*74.71+31.39)*536.3;return v-Math.floor(v);};
  const rect=(ctx,x,y,width,height,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,width,height);};
  function polygon(ctx,color,...xy){
    ctx.beginPath();ctx.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)ctx.lineTo(xy[i],xy[i+1]);
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  function text(ctx,value,x,y,px,color){
    ctx.font='bold '+px+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;
    ctx.fillText(value,x,y);
  }
  function line(ctx,x,y,X,Y,width,color){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function circle(ctx,x,y,r,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  function plane(ctx,x,y,k){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    polygon(ctx,'#256976',-99,-1,-116,-43,-98,-43,-71,-4);
    polygon(ctx,amber,-109,-23,-110,-27,-90,-29,-87,-24);
    polygon(ctx,'#7c9dad',-25,0,-60,-34,-47,-34,16,0);
    ctx.beginPath();ctx.moveTo(-110,-7);ctx.lineTo(73,-10);ctx.quadraticCurveTo(93,-9,100,2);
    ctx.quadraticCurveTo(99,11,63,11);ctx.lineTo(-62,9);ctx.closePath();ctx.fillStyle='#f4f1e6';ctx.fill();
    polygon(ctx,'#324a59',-86,2,96,5,85,10,-63,9);
    polygon(ctx,'#112b3d',74,-6,86,-6,93,-1,74,-1);
    for(let i=0;i<19;i++)rect(ctx,-67+5.4*i,-4,2.6,3.4,'#2f515d');
    text(ctx,'TED',54,-2,9,'#175563');
    polygon(ctx,'#b7d4dc',-9,0,21,1,-39,24,-56,23);
    rect(ctx,6,7,22,10,'#12636b');circle(ctx,29,12,5,ink);
    rect(ctx,0,4,4,4,'#ffbb42');
    ctx.restore();
  }
  // Static wet apron, mountain range and the terminals are drawn once per layout.
  function buildBackdrop(){
    const c=base,H=h*.39;
    const skyTone=c.createLinearGradient(0,0,0,h);
    for(const [p,col] of [[0,'#19384a'],[.15,'#58788b'],[.34,'#ffba73'],[.42,'#bdd3ce'],[.62,'#567482'],[1,'#1e3845']])skyTone.addColorStop(p,col);
    rect(c,0,0,w,h,skyTone);
    const sunX=w*.72,sunY=H-h*.084,halo=c.createRadialGradient(sunX,sunY,2,sunX,sunY,h*.34);
    halo.addColorStop(0,'#fff4ca');halo.addColorStop(.25,'#ffb957aa');halo.addColorStop(1,'#ff774000');
    rect(c,0,0,w,h,halo);circle(c,sunX,sunY,h*.034,'#fff6c6');
    for(let i=0;i<40;i++){
      const x=rnd(i)*w,y=rnd(120+i)*H*.73;
      c.fillStyle='#bbcbd918';c.beginPath();c.ellipse(x,y,(.068+rnd(i+1)*.17)*w,4+rnd(i+2)*H*.045,0,0,tau);c.fill();
    }
    for(let j=0;j<2;j++)for(let i=-1;i<18;i++){
      const x=i*w/15,y=H-(.02+rnd(i+42*j)*.1)*h+j*16;
      polygon(c,j?'#506477':'#736e78',x-w*.16,H+10,x,y,x+w*.18,H+10);
    }
    for(let i=0;i<76;i++){
      const x=i*w/75,y=H-rnd(300+i)*h*.046;
      rect(c,x,y,w/60,H+12-y,'#445561');
      if(i%5===0)rect(c,x,y+2,4,2,'#ffdc7b');
    }
    const vx=w*.6;
    for(let x=-2*w;x<3*w;x+=w*.18)line(c,vx,H,x,h,1,'#eaffee1a');
    for(let i=1;i<16;i++){
      const y=H+(h-H)*(i/16)**2;
      line(c,0,y,w,y,1,'#e4f4ff21');
    }
    polygon(c,'#344e5a',vx-8,H+1,vx+9,H+1,w*1.16,h,w*.64,h);
    for(let i=0;i<22;i++){
      const t=(i/22)**2;
      const x=vx+t*(w*.32),y=H+t*(h-H);
      rect(c,x,y,2+5*t,2+t*13,'#fff5c6');
      for(const dir of [-1,1]){
        const u=x+dir*(10+w*.25*t);
        rect(c,u,y+1,1+t*3,8+27*t,'#ffad523d');circle(c,u,y,1+2.8*t,'#ffe596');
      }
    }
    for(let i=0;i<270;i++){
      const t=rnd(i+510);
      rect(c,rnd(i+360)*w,H+t*(h-H),1+25*t,1,'#feeabd25');
    }
    const hangar=(x,y,k)=>{
      c.save();c.translate(x,y);c.scale(k,k);
      polygon(c,'#263f50',-138,-27,145,-27,145,28,-138,28);
      polygon(c,'#e8ded0',-162,-26,-104,-46,126,-46,158,-26);
      for(let j=0;j<25;j++){
        rect(c,-133+j*11,-19,9,22,(j%4===0?'#e5b575':'#648c9e'));
        rect(c,-133+j*11,29,8,4+16*rnd(j),'#fdc98937');
      }
      rect(c,-60,-40,120,18,ink);text(c,'MARTIN CITY',0,-31,12,amber);
      c.restore();
    };
    hangar(w*.13,H+h*.06,Math.max(.42,w/990));
    hangar(w*.97,H+h*.015,Math.max(.34,w/1500));
    const k=clamp(w/900,.45,1.65);
    plane(c,w*.35,h*.585,k);
    c.save();c.globalAlpha=.12;plane(c,w*.35,h*.635,k);c.restore();
    const dist=w*.29;
    rect(c,dist-4*k,H-h*.13,8*k,h*.14,'#263d4c');
    rect(c,dist-13*k,H-h*.13,26*k,13*k,'#102c3b');
    rect(c,dist-15*k,H-h*.13,30*k,3*k,amber);
    line(c,dist,H-h*.13,dist,H-h*.16,1,'#263d4c');circle(c,dist,H-h*.16,2,'#ff7155');
    for(let x=-10;x<w;x+=92){
      rect(c,x,h*.83,65,2,'#e8a846');rect(c,x,h*.85,30,1,'#adc1c1');
    }
  }
  function resize(){
    const oldWidth=canvas.width,oldHeight=canvas.height;
    w=root.clientWidth;h=root.clientHeight;
    if(!w||!h)return;
    dpr=Math.min(devicePixelRatio||1,Math.sqrt(1450000/(w*h)),2);
    const changed=oldWidth!==Math.round(w*dpr)||oldHeight!==Math.round(h*dpr);
    if(changed)for(const c of [sky,canvas]){
      c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);
      c.getContext('2d').setTransform(dpr,0,0,dpr,0,0);
    }
    top=find('.tw-goal').hidden?92:find('.tw-goal').getBoundingClientRect().bottom+4;
    bottom=h-(find('.tw-tip').hidden?80:h-tip.getBoundingClientRect().top)-3;
    const cols=h>w?2:3,rows=6/cols;
    size=clamp(Math.min(w/cols*.58,(bottom-top)/rows*.95),45,136);
    if(changed)buildBackdrop();
  }

  function point(i){
    const cols=h>w?2:3,rows=6/cols,dx=w/cols,dy=(bottom-top)/rows;
    const t=calm?0:time*(stage===3?1.38:.84);
    return {
      x:(i%cols+.5)*dx+Math.sin(t+i*2.8)*Math.max(0,(dx-size)*.31),
      y:top+(Math.floor(i/cols)+.5)*dy+Math.sin(t*1.47+i*1.93)*Math.max(0,(dy-size*.74)*.39)
    };
  }
  function drone(n,x,y,k,selected){
    const c=g,t=calm?0:time;
    c.save();c.translate(x,y);c.scale(k,k);
    const color=stage===2?'#6fd8df':stage===3?amber:['#f4a331','#ca7355','#c9eddb'][n.index%3];
    if(stage===2){
      // Floating signal buoys replace luggage during Diana's interruption.
      for(let sign of [-1,1])for(let j=0;j<2;j++){
        c.beginPath();c.arc(0,-6,31+j*8,(sign===1?0:Math.PI)-.65,(sign===1?0:Math.PI)+.65);
        c.strokeStyle=j?'#8bd9ec':'#1b515f';c.lineWidth=2.7;c.stroke();
      }
      rect(c,-6,-25,12,44,ink);
      circle(c,0,-24,8,ink);circle(c,0,-24,4,'#98fff6');
      polygon(c,ink,-23,23,23,23,12,30,-12,30);
    }else{
      // Four rotary discs, suspended case and swinging label.
      for(let dir of [-1,1]){
        line(c,0,-11,dir*31,-23,5,'#102937');
        rect(c,dir*31-4,-28,8,10,'#214c5c');
        c.beginPath();c.ellipse(dir*31,-28,15,3,0,0,tau);c.fillStyle='#10212c9e';c.fill();
        line(c,dir*31-14*Math.cos(t*39),-28,dir*31+14*Math.cos(t*39),-28,2,'#c3efee');
        line(c,dir*14,-8,dir*20,2,2,'#182d39');
      }
      polygon(c,ink,-26,-19,26,-19,19,-8,-19,-8);
      rect(c,-12,-17,24,3,selected?mint:amber);
      rect(c,-25,-4,50,31,color);
      if(stage===3&&selected&&n.code==='141'){
        line(c,0,25,0,31,2,'#f4dfb4');
        circle(c,0,32,7,'#ffe687');
        circle(c,0,33,3,ink);
        for(const dx of [-3,0,3])circle(c,dx,29,1.1,ink);
      }
      rect(c,-25,23,50,4,'#0e354d');
      for(const i of [-21,17])rect(c,i,-4,4,28,'#152f3f');
    }
    rect(c,-25,-2,50,22,ink);text(c,n.code,0,9,19,selected?mint:'#fff');
    if(selected){
      const ready=clamp((time-lockedAt)/.28,0,1);
      c.lineWidth=2;c.strokeStyle=mint;c.beginPath();c.arc(0,0,49,-Math.PI/2,tau*ready-Math.PI/2);c.stroke();
      for(const dx of [-1,1])for(const dy of [-1,1]){
        line(c,dx*48,dy*34,dx*48,dy*22,3,mint);line(c,dx*48,dy*34,dx*36,dy*34,3,mint);
      }
    }
    c.restore();
  }
  function display(){
    const fog=stage===0&&!calm?clamp(time/3,0,1):1;
    const sel=selection<0?null:point(selection);
    const cx=w/2,cy=(bottom+top)/2;
    focusX=sel?.x??cx;focusY=sel?.y??cy;
    const maxZoom=tool===2?2.12:1.65;
    scale=1+(maxZoom-1)*zoom;
    const offX=(cx-focusX)*zoom+focusX*(1-scale);
    const offY=(cy-focusY)*zoom+focusY*(1-scale);
    g.save();
    rect(g,0,0,w,h,'#152936');
    const lift=(1-fog)*h*.25;
    g.translate(offX,offY-lift);g.scale(scale,scale);
    g.drawImage(sky,0,0,w,h+lift);
    const t=calm?0:time;
    const p=((t*.034+.72)%1)*(w+230)-115;
    plane(g,p,h*(.338-.21*(p+115)/(w+230)),Math.max(.27,w/2100));
    const tug=((t*.054+.13)%1)*(w+160)-120;
    for(let i=0;i<4;i++){
      const x=tug-i*28,y=h*.75;
      rect(g,x,y,26,8,'#263e4b');rect(g,x+2,y-7,21,8,i===0?amber:'#9cddd5');
      for(const s of [4,21])circle(g,x+s,y+8,3,ink);
    }
    g.restore();
    if(!calm)for(let i=0;i<76;i++){
      const x=(rnd(800+i)*w+t*(6+i%5))%w,y=(rnd(900+i)*h+t*(55+i%11*3))%h;
      line(g,x,y,x+1,y+8,1,'#bdd8e044');
    }
    for(let i of [-1,1]){
      const x=cx+i*w*.423;
      line(g,x,0,x+i*30,h,10,'#142b36');line(g,x+3,0,x+i*30+3,h,2,'#708991');
    }
    if(zoom>.025){
      g.fillStyle='rgba(7,20,29,'+(.8*zoom)+')';g.beginPath();g.rect(0,0,w,h);
      const r=Math.min(w*.46,Math.max(72,(bottom-top)*.59));
      g.moveTo(cx+r,cy);g.arc(cx,cy,r,0,tau);g.fill('evenodd');
      const lens=g.createRadialGradient(cx,cy,r*.46,cx,cy,r);
      lens.addColorStop(0,'#06172800');lens.addColorStop(.87,'#07192422');lens.addColorStop(1,'#020c12b0');
      circle(g,cx,cy,r,lens);
      g.strokeStyle='#05121acc';g.lineWidth=10;g.beginPath();g.arc(cx,cy,r+5,0,tau);g.stroke();
      g.strokeStyle=tool===2?'#b5ebdf9e':'#ffce55b8';g.lineWidth=1.8;g.stroke();
      for(let i=0;i<48;i++){
        const a=i*tau/48,c=Math.cos(a),s=Math.sin(a),d=r-(i%4?5:12);
        line(g,cx+c*r,cy+s*r,cx+c*d,cy+s*d,1.5,'#cdfff6a6');
      }
    }
    if(!card.hidden&&stage===0&&fog<1){
      const slide=clamp((time-1.2)/1.8,0,1);
      for(let s of [-1,1]){
        const left=(w/2)*(1-slide),x=s===1?w-left:0;
        rect(g,x,0,left,h,'#1a3644');rect(g,x+left*.12,0,left*.75,h,'#213d4b');
        rect(g,x,h*.29,left,5,'#cd963f');
      }
      text(g,'↑ '+String(2+Math.floor(fog*16)).padStart(2,'0'),cx,h*.2,27,amber);
    }
    polygon(g,'#102935',0,h*.865,w,h*.865,w,h,0,h);
    rect(g,0,h*.865,w,4,'#07151d');
    for(let i=0;i<15;i++)rect(g,w*(.15+i*.05),h*.89,w*.027,6,i%3?'#34555f':i%2?amber:mint);
    for(const n of nodes){
      const selected=n.index===selection;
      const q=point(n.index),x=q.x*scale+offX,y=q.y*scale+offY;
      const k=size*.0107*(selected?Math.min(scale,(bottom-top)/size/1.16):1);
      n.el.hidden=!!sel&&!selected;
      if(n.el.hidden)continue;
      const width=Math.max(46,k*94);
      n.el.style.left=x+'px';n.el.style.top=y+'px';
      n.el.style.width=width+'px';n.el.style.height=Math.max(44,k*77)+'px';
      drone(n,x,y,k,selected);
    }
    if(!calm&&pulse&&time-flashAt<.54){
      const k=(time-flashAt)/.54,x=cx+(pulse.x-cx)*k,y=cy+(pulse.y-cy)*k;
      g.globalAlpha=(1-k)*.74;
      circle(g,x,y,8+22*k,mint);
      for(let j=0;j<12;j++){
        const a=tau*j/12;
        const x1=x+Math.cos(a)*(18+42*k),y1=y+Math.sin(a)*(18+42*k);
        line(g,x1,y1,x1+Math.cos(a)*9,y1+Math.sin(a)*9,2,mint);
      }
      g.globalAlpha=1;
    }
    if(!card.hidden&&stage===0&&fog<1){
      const n=Math.floor(fog*8);
      for(let i=0;i<8;i++)rect(g,cx-58+15*i,h*.2+21,10,3,i<=n?amber:'#0e2029');
    }
    if(selection>=0){
      // The tag reader displays the actual parcel colour through the glass.
      const box=tool===2?'#68f5cf':'#ffce55',r=Math.min(w*.46,Math.max(72,(bottom-top)*.59));
      const k=calm?1:clamp((time-toolAt)*4,0,1);
      g.globalAlpha=k;
      const labelX=Math.max(33,cx-r-51);
      if(cx-r>72){
        rect(g,labelX-31,cy-11,62,22,'#071723d9');
        text(g,tool===2?'2.1×':'1.6×',labelX,cy,14,box);
      }
      for(let i of [-1,1]){
        line(g,cx+i*r*.86,cy,cx+i*(r+12),cy,2.5,box);
        for(let j of [-1,1])line(g,cx+i*(r+10),cy+j*10,cx+i*(r+10),cy+j*18,3,box);
      }
      g.globalAlpha=1;
    }
    if(flash&&time-flashAt<.38){
      const k=(time-flashAt)/.38;
      g.globalAlpha=1-k;
      if(!calm){
        g.strokeStyle=flash;g.lineWidth=2;g.beginPath();g.arc(cx,cy,25+52*k,0,tau);g.stroke();
      }
      const d=calm?19:16+11*(1-k)**3;
      for(let a of [-1,1])for(let b of [-1,1]){
        line(g,cx+a*6,cy+b*6,cx+a*d,cy+b*d,7,ink);
        line(g,cx+a*6,cy+b*6,cx+a*d,cy+b*d,flash===amber?4.7:3.8,flash);
      }
      g.globalAlpha=1;
    }
  }
  const total=18;
  function feedback(msg,seconds=1.2){
    alert=msg;until=time+seconds;
  }
  function updateHud(){
    const code=scenes[stage].name;
    const message=time<until?alert:selection>=0?'Erneut antippen oder markieren · Übersicht zum Verlassen':
      errors>4||elapsed>=120?'Passende Nummer antippen und markieren':
      stage===1?'Nummer antippen, dann markieren · Bonus unter 2 Minuten':
      'Expressbonus · Noch '+Math.ceil(120-elapsed)+' s · '+errors+' von 4 Fehlern';
    const label=(id,value)=>{const el=find(id);if(el.textContent!==value)el.textContent=value;};
    label('#twSector',code);
    label('#twScore',score+' / '+total);
    label('#twClock',Math.floor(elapsed/60)+':'+String(Math.floor(elapsed%60)).padStart(2,'0'));
    label('.tw-tip',message);
    label('#twGear',tool===2?'TED-VENTION':'BARRETTED');
    label('#twZoom',selection>=0?'Übersicht':'Zoom');
    label('#twMark',stage===2?'Aktivieren':'Markieren');
    find('#twMark').disabled=selection<0;
    find('#twZoom').setAttribute('aria-pressed',String(selection>=0));
  }
  function clearTags(){
    floor.replaceChildren();nodes=[];selection=-1;zoom=0;
  }
  function briefing(){
    clearTags();
    const scene=scenes[stage];
    card.hidden=false;
    controls.forEach(el=>el.hidden=true);
    root.dataset.phase=scene.key;
    const diana=stage===2;
    find('#twVoice').textContent=scene.speaker+'   /   FUNK';
    find('.tw-speech img').src='../assets/cast/'+(diana?'diana':'ted')+'.webp';
    find('#twTitle').textContent=scene.title;
    find('#twMessage').textContent=stage===4?
      (bonus?'Expresslieferung! Bonus gesichert. ':'')+'Koffer 141 rollt zum Gepäckband. Jetzt aber runter, bevor sie meine letzte Dose öffnen!':scene.text;
    next.textContent=scene.button;updateHud();resize();
  }
  function wave(){
    clearTags();
    const scene=scenes[stage];
    root.dataset.phase=scene.key;
    goal=scene.codes[routes[round]];
    order.textContent=scene.order;
    find('#twGoal').textContent=goal;
    const deck=scene.codes.slice();
    if(stage!==2)for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];
    }
    // A hand-off must move the gold parcel to a new drone.
    if(stage===3&&round>0&&deck.indexOf(goal)===pulse?.index){
      const destination=(pulse.index+1+Math.floor(Math.random()*5))%6;
      [deck[destination],deck[pulse.index]]=[goal,deck[destination]];
    }
    nodes=deck.map((code,index)=>{
      const el=document.createElement('button');
      el.className='tw-node';el.dataset.code=code;
      el.setAttribute('aria-label',(stage===2?'Signal ':'Drohne ')+code);
      el.onclick=()=>select(index);
      floor.append(el);
      return {el,code,index};
    });
    cursor=0;updateHud();resize();display();
  }
  function begin(){
    if(paused||!running)return;
    if(stage===4){
      const result={bonus,seconds:Math.round(elapsed),gear:tool};
      stop();done(result);return;
    }
    if(stage===0)stage=1;
    card.hidden=true;controls.forEach(el=>el.hidden=false);round=0;until=0;
    routes=stage===1?[1,4,0,2,5,3]:stage===2?[2,0,4,5,3,1]:[0,0,0,0,0,0];
    sound(380,760,.22,.052);wave();
  }
  function select(index){
    if(paused||!running||!card.hidden||!nodes[index])return;
    if(index===selection){mark();return;}
    cursor=index;selection=index;lockedAt=time;until=0;
    sound(640,900,.085,.046);updateHud();
  }
  function unzoom(){
    selection=-1;zoom=0;until=0;updateHud();
  }
  function mark(){
    if(paused||selection<0||!running||!card.hidden)return;
    const item=nodes[selection];
    flashAt=time;
    if(item.code!==goal){
      pulse=null;errors++;flash='#ff765b';sound(272,96,.22,.09);
      unzoom();feedback('Falsche Nummer. Gesucht wird '+goal+'.',1.6);return;
    }
    pulse={...point(item.index),index:item.index};
    score++;round++;flash=round===routes.length?amber:'#ffffff';
    sound(tool===2?2180:1680,820,.058,.17);sound(660,337,.09,.12);
    sound(flash===amber?1568:1109,flash===amber?2093:1245,flash===amber?.35:.155,.069);
    if(round===routes.length){
      stage++;bonus=elapsed<120&&errors<=4;
      briefing();return;
    }
    feedback(stage===3?'Übergabe erkannt! Finde den Koffer erneut.':stage===2?'Signal bestätigt.':'Drohne markiert.',.86);
    wave();
  }
  function swap(){
    if(!running||paused||!card.hidden)return;
    toolAt=time;tool=tool===2?3:2;feedback(tool===2?'TED-VENTION · Detailansicht':'BARRETTED · Weitwinkel',1.4);
    sound(260,520,.14,.038);updateHud();
  }

  function key(e){
    if(!running)return;
    if(e.code==='Tab'){
      const scope=paused?pauseScreen:root;
      const items=[...scope.querySelectorAll('button:not(:disabled)')].filter(b=>b.getClientRects().length);
      const i=items.indexOf(document.activeElement);
      e.preventDefault();e.stopPropagation();
      items[(i+(e.shiftKey?-1:1)+items.length)%items.length]?.focus({preventScroll:true});
      return;
    }
    e.stopPropagation();
    if(e.repeat)return;
    if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();paused?resume():pause();return;}
    if(paused)return;
    if((e.code==='Enter'||e.code==='Space')&&e.target.closest?.('button:focus-visible')&&root.contains(e.target)){
      e.preventDefault();
      e.target.click();return;
    }
    if(!card.hidden){
      if(e.code==='Enter'||e.code==='Space'){e.preventDefault();begin();}
      return;
    }
    if(e.code==='Space'||e.code==='Enter'){
      e.preventDefault();selection<0?select(cursor):mark();return;
    }
    if(e.code==='KeyQ'){swap();return;}
    if(e.code==='KeyZ'){selection<0?select(cursor):unzoom();return;}
    const cols=h>w?2:3;
    const delta={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:-cols,KeyW:-cols,ArrowDown:cols,KeyS:cols}[e.code];
    if(delta){e.preventDefault();document.activeElement?.blur();select((cursor+delta+nodes.length)%nodes.length);}
  }
  function pause(){
    if(!running||paused)return;
    paused=true;cancelAnimationFrame(frame);
    pauseScreen.hidden=false;find('#twResume').focus({preventScroll:true});
  }
  function resume(){
    if(!running||!paused)return;
    paused=false;pauseScreen.hidden=true;previous=performance.now();
    frame=requestAnimationFrame(draw);
  }
  function draw(stamp){
    if(!running||paused)return;
    const dt=clamp((stamp-previous)/1000,0,.15);previous=stamp;time+=dt;
    if(card.hidden)elapsed+=dt;
    zoom=selection<0?0:calm?1:Math.min(1,(time-lockedAt)*4);
    display();updateHud();
    frame=requestAnimationFrame(draw);
  }
  function start(){
    if(running)stop();
    document.body.append(root);
    controller=new AbortController();
    const options={signal:controller.signal};
    running=true;paused=false;elapsed=time=stage=score=errors=round=cursor=until=0;
    flash=pulse=null;bonus=false;tool=2;toolAt=0;pauseScreen.hidden=true;
    window.addEventListener('keydown',key,{...options,capture:true});
    window.addEventListener('resize',resize,options);
    window.addEventListener('blur',pause,options);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},options);
    root.addEventListener('contextmenu',e=>{e.preventDefault();unzoom();},options);
    find('#twPause').onclick=pause;find('#twResume').onclick=resume;
    find('#twExit').onclick=()=>{stop();exit();};
    find('#twZoom').onclick=()=>selection<0?select(cursor):unzoom();
    find('#twMark').onclick=mark;find('.tw-equip').onclick=swap;
    next.onclick=begin;
    briefing();next.focus({preventScroll:true});sound(155,360,.75,.03);
    previous=performance.now();frame=requestAnimationFrame(draw);
  }
  function stop(){
    running=false;paused=false;controller?.abort();controller=null;
    cancelAnimationFrame(frame);clearTags();root.remove();
    canvas.width=sky.width=1;canvas.height=sky.height=1;
  }
  return {start,stop,pause,resume};
};
