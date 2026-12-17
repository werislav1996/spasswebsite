/* Karte, Pfade und Fortschritt teilen dieselben Freischaltregeln. */
(function(root){
  'use strict';
  const SM=root.SM,T=SM.Tour;
  const $=id=>document.getElementById(id);
  T.migrate=(raw,old)=>{
    const all={};
    for(const {id} of SM.courses){
      const v=raw?.[id]??(id==='1-1'?old:null);
      if(!v||!Number.isFinite(v.time)||v.time<0||!Number.isFinite(v.score)||v.score<0)continue;
      const mask=(v.mask|0)&7;
      all[id]={...v,mask:mask|(v.tin===true?1:0),normal:v.normal!==false,secret:v.secret===true};
    }
    return all;
  };
  T.count=mask=>(mask&1)+((mask>>1)&1)+((mask>>2)&1);
  T.stats=records=>{
    const all=SM.courses.map(c=>records[c.id]);
    const medals=all.reduce((v,r)=>v+T.count(r?.mask),0);
    const exits=all.filter(a=>a?.normal).length;
    const secret=Object.keys(T.gates).filter(id=>records[id]?.secret).length;
    const total=all.length*4+Object.keys(T.gates).length;
    const bonus=!!records['8-6']?.normal&&medals>=72;
    return {medals,exits,secret,bonus,percent:Math.floor((medals+exits+secret)*100/total)};
  };
  T.open=(c,records)=>{
    if(c.id==='1-1'||records[c.id])return true;
    if(c.world===9&&!T.stats(records).bonus)return false;
    if(c.id==='9-1')return true;
    if(Object.entries(T.gates).some(([id,[,dest]])=>dest===c.id&&records[id]?.secret))return true;
    if(c.hidden)return false;
    // Die drei früheren Welten behielten ihre geöffneten Startfelder.
    if((c.id==='2-1'||c.id==='3-1')&&records[(c.world-1)+'-3']?.legacyExit)return true;
    return SM.courses.some(prev=>prev.next===c.id&&records[prev.id]?.normal);
  };
  T.record=(records,s)=>{
    const v=records[s.id];
    const mask=s.medals.reduce((n,a,i)=>n|(a.collected?1<<i:0),v?.mask||0);
    const timing=s.alt&&v?.normal?{time:v.time,score:v.score}:
      {time:Math.min(v?.normal?v.time:Infinity,s.time),score:Math.max(v?.normal?v.score:0,Math.floor(s.score))};
    if(s.alt)timing.secretTime=Math.min(v?.secretTime??Infinity,s.time);
    records[s.id]={...v,mask,tin:!!(s.tin?.collected||v?.tin),normal:!s.alt||!!v?.normal,secret:!!(v?.secret||s.alt),
      ...timing};
  };
  const layouts=[
    [[105,274],[234,179],[393,262],[506,147],[699,214],[838,119],[666,74]],
    [[106,272],[246,230],[352,137],[525,232],[704,154],[835,87]],
    [[95,155],[235,272],[394,206],[538,109],[686,249],[845,167]],
    [[118,247],[238,117],[385,260],[533,198],[704,265],[830,142],[430,80]],
    [[113,266],[259,139],[414,205],[511,288],[685,196],[851,107]],
    [[109,278],[247,194],[397,112],[546,243],[685,134],[838,209]],
    [[102,195],[262,266],[377,146],[554,233],[712,152],[848,86],[244,85]],
    [[104,255],[276,178],[414,282],[544,157],[723,253],[843,135]],
    [[138,261],[362,144],[562,252],[816,115]]
  ];
  const ink='#152345',cream='#fff4cb',gold='#ffcb46';
  T.collapse=(canvas,u,world)=>{
    const c=canvas.getContext('2d'),{box,tower,glint}=T.icons;
    c.clearRect(0,0,310,112);
    box(c,16,101,278,7,'#82d778',3);
    c.save();c.translate(155+Math.sin(u*67)*5*(1-u),99);c.scale(1,Math.max(.05,1-u*1.6));
    tower(c,0,0,.47,T.palettes[T.worlds[world-1][1]][2]);c.restore();
    for(let i=0;i<28;i++){
      const x=155+(i%2?-1:1)*(21+(i*31%109)*u);
      const y=96-60*(1-u)-Math.sin(Math.PI*u)*(i*23%63);
      box(c,x,y,9,8,i%2?'#bf7956':'#dba87b',2);
      if(u>.48)glint(c,x,12+i*17%66,gold,.59);
    }
    SM.drawCharacter(c,'martin',57,101-32*Math.sin(u*Math.PI),.55,{power:0,inAir:u>0&&u<1,time:u});
    if(u>.5){box(c,153,56,4,42,cream);box(c,157,56,34,19,'#40e682',2);}
  };
  T.atlas=(renderer,launch,bonus,sound)=>{
    const {box,dot,poly,line,label,glint,house,shrub,tower,ship,dirigible}=T.icons;
    const canvas=$('atlas-art'),c=canvas.getContext('2d');
    let world=1,current=0,entries=[],records={},pos,celebrate=0,road=[],last=0;
    const portrait=matchMedia('(max-width:680px) and (orientation:portrait)');
    const vertical=[[85,485],[268,432],[420,324],[220,279],[85,149],[372,125],[417,496]];
    const points=()=>portrait.matches?vertical:layouts[world-1];
    let reward=null,started=0;
    portrait.addEventListener('change',()=>{if(entries.length){road=[];pos=[...points()[current]];}});

    function refresh(){
      const entry=entries[current],r=records[entry.id],free=T.open(entry,records);
      $('map-launch').disabled=!free;
      $('map-launch').textContent=free?'Spielen  ▶':'Gesperrt';
      $('map-name').textContent=entry.id+'  '+(entry.hidden&&!free?'Geheime Strecke':entry.name);
      const prev=SM.courses.find(a=>a.next===entry.id&&!a.hidden);
      $('map-info').textContent=!free ?
        (world===9&&!T.stats(records).bonus?'King Ted besiegen und 72 Golddosen sammeln':
          entry.hidden?'Geheimziel in '+Object.keys(T.gates).find(a=>T.gates[a][1]===entry.id):'Zuerst '+prev?.id+' schaffen') :
        (r?('★ '+T.count(r.mask)+'/3   ·   '+Math.floor(r.time/60)+':'+String(Math.floor(r.time%60)).padStart(2,'0')+'   ·   '+r.score+' P.'+(r.secret?'   ·   Geheimausgang ✓':'')):entry.intro);
      $('map-title').textContent=world+'  '+T.worlds[world-1][0];
      for(const b of $('map-tabs').children)b.setAttribute('aria-pressed',+b.value===world);
    }
    function select(index){
      const to=entries[index];if(!to)return;
      reward=null;
      if(T.open(to,records)){
        const from=entries.findIndex((a,i)=>points()[i]===road.at(-1));
        const start=from>=0?from:current;
        const pair=[to.id,entries[start].id];
        if(!T.open(entries[start],records)||to.hidden||entries[start].hidden||
           pair.some(id=>records[id]?.secret&&pair.includes(T.gates[id]?.[1])))road.push(points()[index]);
        else for(let i=start;i!==index;){i+=Math.sign(index-start);road.push(points()[i]);}
        if(road.length>12)road=[points()[index]];
      }
      current=index;refresh();sound(world);
    }
    function switchWorld(id,entry){
      world=Math.max(1,Math.min(9,id));entries=SM.courses.filter(a=>a.world===world);
      current=entries.findIndex(a=>a.id===entry);
      if(current<0)current=Math.max(0,entries.findIndex(a=>T.open(a,records)&&!records[a.id]));
      road=[];pos=[...points()[current]];refresh();sound(world);
    }
    function go(){
      const a=entries[current];if(T.open(a,records))launch(a.id);
    }
    function keys(ev){
      if(ev.code==='ArrowRight'||ev.code==='ArrowDown')select((current+1)%entries.length);
      else if(ev.code==='ArrowLeft'||ev.code==='ArrowUp')select((current+entries.length-1)%entries.length);
      else if(ev.code==='PageUp')switchWorld(world-1);
      else if(ev.code==='PageDown')switchWorld(world+1);
      else if(['Enter','Space'].includes(ev.code)&&ev.target===canvas)go();
      else return;
      ev.preventDefault();canvas.focus({preventScroll:true});
    }
    $('map-launch').onclick=go;
    $('map-screen').addEventListener('keydown',keys);
    for(let j=0;j<9;j++){
      const b=document.createElement('button');b.value=j+1;b.textContent=j===8?'★':j+1;
      b.setAttribute('aria-label',T.worlds[j][0]);b.onclick=()=>switchWorld(j+1);$('map-tabs').append(b);
    }
    canvas.onclick=ev=>{
      const rect=canvas.getBoundingClientRect(),x=(ev.clientX-rect.left)*canvas.width/rect.width,y=(ev.clientY-rect.top)*canvas.height/rect.height;
      const i=points().slice(0,entries.length).findIndex(([u,v])=>Math.hypot(u-x,v-y)<63);
      if(i>=0){if(current===i)go();else select(i);}
      else if(Math.abs(x-(portrait.matches?254:843))<67&&y>canvas.height-99)bonus();
    };
    function path(a,b,on,hidden=false,progress=1){
      c.save();const [x,y]=a,[u,v]=b;
      if(on&&progress<1){
        path(a,b,false);
        const tip=[x+(u-x)*progress,y+(v-y)*progress];
        path(a,tip,true,hidden);glint(c,...tip,gold,1.4);c.restore();return;
      }
      c.lineCap='round';
      if(!on||hidden)c.setLineDash([8,13]);
      line(c,x,y,u,v,ink,on?23:11);line(c,x,y,u,v,on?(hidden?'#66ffe8':'#ffd77e'):'#b5ab96',on?15:6);
      if(on&&!hidden){c.setLineDash([3,15]);line(c,x,y,u,v,'#bc704e',5);}
      c.restore();
    }
    function draw(now){
      const reduced=renderer.reduce.matches,t=reduced?0:now/1000;
      const dt=Math.min(.08,(now-last)/1000);last=now;
      const [,theme,accent]=T.worlds[world-1],nodes=points().slice(0,entries.length);
      const W=portrait.matches?540:960,H=portrait.matches?625:370;
      if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
      const reveal=id=>!reduced&&reward?.id===id?Math.min(1,(now-started)/875):1;
      const [,light,mid,,deep]=T.palettes[theme];
      box(c,0,0,W,H,['#298cbb','#366798','#414575','#1dadca','#248f8b','#433b79','#86a4ef','#9f3940','#24224f'][world-1]);
      for(let i=0;i<106;i++){
        const x=(i*193+t*16)%W,y=i*97%H+Math.floor(Math.sin(t*3+i)*3);
        box(c,x,y,15+i%4*7,4,'#ffffff48');box(c,x-8,y+4,14,3,'#ffffff28');
        if(i%10===0)glint(c,x,y,'#ffffffb0',.35+.27*Math.sin(t*3+i));
      }
      const land=['#83c552','#bfe6ee','#9981a9','#edbc71','#61b766','#aa80aa','#ffeccc','#b26053','#6a65ac'][world-1];
      for(const [x,y] of nodes){
        for(let j=0;j<3;j++){
          const col=[deep,mid,land][j],py=y+26-13*j;
          for(let k=-5;k<=5;k++){
            const w=125-3*k*k;box(c,x-w,py+15*k,2*w,16,col);
            if(j===2&&k===-5)box(c,x-w,py+15*k,2*w,5,'#ffffbd88');
            if(j===2&&k===5)for(let v=-w+3;v<w;v+=12)box(c,x+v,py+15*k+13,5,5,land);
          }
        }
      }
      // Wasser fällt über den Felsrand und schäumt am Fuss der Insel auf.
      const [fx,fy]=nodes[portrait.matches?0:1];
      const lava=world===8;
      for(let i=0;i<6;i++){
        const x=fx-17+i*6,y=fy+84;
        box(c,x,y,6,43,lava?'#fb623d':i%2?'#49d3ed':'#87f0ff');
        box(c,x,y+Math.floor((t*69+i*23)%31),5,11,lava?'#ffcc60':cream);
        dot(c,x,y+42,8,5+2*Math.sin(i+t*6),lava?'#ffa231':'#cffaff');
      }
      for(let i=0;i<13;i++){
        const x=(i*79+7)%W,y=59+Math.sin(i*17+world)*31+(i%2)*(H-160);
        if(nodes.some(([u,v])=>Math.hypot(x-u,y-v)<90))continue;
        if(world===2)poly(c,[x-44,y+22,x,y-51,x+44,y+22],light,3);
        else if(world===4&&i%2)ship(c,x,y,.37);
        else if(world===7)dirigible(c,x,y,.39,'#f39a6a');
        else if([3,6,8,9].includes(world))tower(c,x,y+28,.46,mid);
        else T.icons.cloud(c,x+Math.sin(t*.45+i)*14,y,.56,'#d4f8ffc4');
      }
      // Kleine Merkmale stehen ausserhalb der Punkte und folgen der Inselkontur.
      for(const [i,[x,y]] of nodes.entries()){
        for(let j=0;j<8;j++){
          const u=x-76+j*21,v=y+43+9*Math.sin(i*4+j*7);
          box(c,u,v,6,4,'#192a4344');box(c,u+7,v-3,4,4,'#ffffce88');
          if(j%3===0){box(c,u,v-9,3,9,'#247357');glint(c,u,v-10+(Math.sin(t*3+j)>0?1:0),j?cream:'#ff8484',.53);}
        }
        if(i===0||i===3){
          const u=x-74,v=y+9;
          house(c,u,v,.45,world===2?'#b76345':'#f3ce7e',world===2?cream:'#ec6652');
          for(let j=0;j<3;j++)dot(c,u+10+j*3,v-51-j*9-3*Math.sin(t*2+j),3+j,3+j,'#ffffffab');
        }else if(i!==nodes.length-1&&[1,2,5].includes(world)){
          for(let j=0;j<2;j++){
            const u=x+66+j*19,v=y+21-13*j;
            box(c,u-3,v-12,6,16,deep);
            poly(c,[u-14,v-8,u,v-51,u+14,v-8],world===2?light:'#35835a',2);
          }
        }
      }
      const main=entries.filter(a=>!a.hidden);
      for(let i=1;i<main.length;i++){
        const from=main[i-1].id;
        path(nodes[i-1],nodes[i],!!records[from]?.normal,false,reward?.secret?1:reveal(from));
        if(i===2){
          const [x,y]=nodes[i],[u,v]=nodes[i-1];c.save();c.translate((x+u)/2,(y+v)/2);c.rotate(Math.atan2(y-v,x-u));
          for(let j=-2;j<=2;j++)box(c,j*12-5,-14,10,28,'#ce8150',2);c.restore();
        }
      }
      for(const [id,[,dest]] of Object.entries(T.gates)){
        if(+id[0]!==world||!records[id]?.secret)continue;
        const from=entries.findIndex(a=>a.id===id),to=entries.findIndex(a=>a.id===dest);
        path(nodes[from],nodes[to],true,true,reward?.secret?reveal(id):1);
      }
      const [tx,ty]=nodes[2];dot(c,tx,ty-12,36,36,deep,3);dot(c,tx,ty-8,24,29,ink);
      const [u,v]=nodes[main.length-1];
      if(records[main.at(-1).id]?.normal){
        for(let j=0;j<7;j++)box(c,u-46+13*j,v-27-6*(j%2),12,15,mid,2);
        box(c,u-9,v-82,5,54,ink);box(c,u-4,v-80,33,20,'#6df389',3);
      }else tower(c,u,v-16,.55,mid);
      const bx=portrait.matches?254:843;
      house(c,bx,H-27,.59,'#fa9a55','#ee4857');label(c,'BONUS',bx,H-21,21);
      nodes.forEach(([x,y],i)=>{
        const a=entries[i],open=T.open(a,records),r=records[a.id];
        if(a.hidden&&!open){label(c,'?',x,y,36,cream);return;}
        if(open&&!r&&Math.cos(t*5+i)>.05)glint(c,x-28,y-23,'#fff8b4',.9);
        if(i===current)dot(c,x,y,35+3*Math.sin(t*5),31+3*Math.sin(t*5),gold,4);
        dot(c,x,y,24,21,r?'#53e9b1':open?cream:'#696981',4);
        label(c,a.hidden?'★':String(i+1),x,y+1,31,open?ink:cream,false);
        if(r?.normal){
          box(c,x+23,y-37,4,39,ink);
          poly(c,[x+27,y-35,x+49,y-29+Math.sin(t*6+i)*3,x+27,y-20],'#ff6851',2);
        }
        if(r)for(let j=0;j<3;j++)dot(c,x-12+j*12,y+30,5,5,r.mask&(1<<j)?gold:deep,2);
      });
      const [mx,my]=nodes[1];burgerEnemy(c,mx+58+Math.sin(t*2.7)*35,my-46+Math.cos(t*9)*3,t);
      if(road.length&&(!reward||now-started>740)){
        const [a,b]=road[0],dx=a-pos[0],dy=b-pos[1],d=Math.hypot(dx,dy);
        if(reduced||d<.01||d<=dt*567){pos=[...road.shift()];}
        else{pos[0]+=dx*dt*567/d;pos[1]+=dy*dt*567/d;}
      }
      if(entries.some(a=>T.open(a,records)))SM.drawCharacter(c,'martin',pos[0],pos[1]-16,.59,{time:t,moving:road.length>0,facing:road[0]?.[0]<pos[0]?-1:1});
      if(celebrate>now&&!reduced)for(let j=0;j<36;j++)glint(c,(j*111)%W,(now*.15+j*43)%H,j%2?accent:gold);
    }
    function burgerEnemy(c,x,y,t){T.foe(c,{kind:'burger',x:x-20,y:y-35,w:40,h:38,vx:Math.cos(t*2.7),originX:12},t);}
    return {
      draw,
      show(id,data,win){
        records=data;reward=win;started=performance.now();
        celebrate=win?.id.endsWith('-6')?started+2450:0;switchWorld(+id[0],id);
        const from=entries.findIndex(e=>e.id===reward?.id);
        if(from>=0&&reward.to===id&&from!==current&&!renderer.reduce.matches){
          pos=[...points()[from]];road=[points()[current]];
        }
        const m=T.stats(records);
        $('map-count').textContent=m.percent+' %   ·   '+m.exits+' / '+SM.courses.length+' Ziele   ·   '+m.medals+' / '+SM.courses.length*3+' Dosen   ·   '+m.secret+' / 9 Geheimwege';
        draw(performance.now());canvas.focus({preventScroll:true});
      }
    };
  };
})(typeof window==='undefined'?globalThis:window);
