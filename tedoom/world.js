// Cosmetic traces are bounded per renderer and discarded on map changes or rewind.
// Destruction itself belongs to the simulation and survives a checkpoint.
globalThis.TedoomWorld=(()=>{
  'use strict';
  const palette={
    metal:['#fff6af','#ff9b32','#d6e9ff'],glass:['#efffff','#81e0fc','#49a0af'],
    stone:['#c4af98','#74675a','#453c36'],wood:['#f4bd77','#b77742','#7b3923']
  };
  function debris(g,e,f){
    const colors=palette[e.surface]||palette.metal,hot=e.surface==='metal';
    const n=e.type==='shatter'?23:hot?7:5;
    g.globalAlpha=1-f/9;
    for(let i=0;i<n;i++){
      const a=2.4*i+e.x*2,r=(3+f*3)*(1-.12*(i%4));
      const x=32+Math.cos(a)*r,y=31+Math.sin(a)*r+.34*f*f;
      g.save();g.translate(x|0,y|0);g.rotate(a+(hot?0:f*.52));
      g.fillStyle=colors[i%3];g.fillRect(0,0,hot?8:3+i%5,hot?2:2+i%3);g.restore();
    }
  }
  function light(d,t,still){
    const phase=t*12+d.x*3+d.y;
    return !still&&Math.sin(phase*.32)>.72&&Math.sin(phase*2.7)<-.22?.11:1;
  }
  function trace(r,s,e){
    const marks=r.marks;
    if(e.type==='spark'&&e.wall){
      marks.holes.push(e);
      if(marks.holes.length>128)marks.holes.shift();
      marks.dirty=true;
    }
    if(/^(explosion|barrelExplosion|bfgExplosion)$/.test(e.type))marks.floor.push({...e,kind:'scorch'});
    if(e.type==='shatter')marks.floor.push({...e,kind:'chips'});
    if(e.type==='shot'&&[2,3,5,9].includes(e.weapon)){
      for(let j=0;j<(e.weapon===9?2:1);j++){
        const a=s.player.angle+(j?-1:1)*(1.1+.6*Math.sin(s.time*31)),dist=.55+.24*Math.cos(s.time*17);
        const x=e.x+dist*Math.cos(a),y=e.y+dist*Math.sin(a);
        if(!s.map.tiles[y|0]?.[x|0])marks.floor.push({x,y,kind:e.weapon===3||e.weapon===9?'shell':'brass',
          start:s.time+({2:.27,3:.56,5:.19,9:.64}[e.weapon])+j*.08});
      }
    }
    if(marks.floor.length>64)marks.floor.splice(0,marks.floor.length-64);
  }
  // Bin impacts by the open cell in front of the wall. Match the perpendicular
  // coordinate as well, so a shot never bleeds through a corner or a door.
  function indexHoles(r,s){
    const marks=r.marks;
    if(!marks.dirty)return;
    marks.cells.clear();marks.dirty=false;
    for(const e of marks.holes){
      const cell=(e.y|0)*s.map.width+(e.x|0);
      if(!marks.cells.has(cell))marks.cells.set(cell,[]);
      marks.cells.get(cell).push(e);
    }
  }
  function wallMarks(r,marks,column,distance,side,first,last){
    const x=r.lastPlayer.x+r.rayX*distance,y=r.lastPlayer.y+r.rayY*distance;
    const px=r.focal/distance,data=r.floorImage.data;
    for(const h of marks){
      if(h.axis!==side||Math.abs(side?h.y-y:h.x-x)>.03)continue;
      const across=(side?h.x-x:h.y-y)/.059;
      if(Math.abs(across)>1)continue;
      const center=r.half+(r.eyeZ-h.z)*px,radius=Math.max(.7,.059*px)*Math.sqrt(1-across*across);
      for(let j=Math.max(first,Math.round(center-radius));j<=Math.min(last,Math.round(center+radius));j++){
        const n=j*r.width+column;if(Math.abs(r.depthPixels[n]-distance)>.002)continue;
        const k=n*4,gain=j>center+radius*.60?1.57:Math.abs(across)<.76?.12:.56;
        data[k]*=gain;data[k+1]*=gain;data[k+2]*=gain;
      }
    }
  }
  function stamp(r,kind,phase){
    const key='world:'+kind+':'+phase;
    if(r.decorCache.has(key))return r.decorCache.get(key);
    const c=document.createElement('canvas');
    c.width=80;c.height=kind==='steam'?96:kind==='mist'?30:28;
    const g=c.getContext('2d');
    if(kind==='steam'||kind==='mist'){
      const mist=kind==='mist';
      for(let i=0;i<8;i++){
        const u=(i/8+phase/24)%1,x=mist?9+62*u:40+16*Math.sin(8*u),y=mist?15+4*Math.sin(8*u):92-u*87;
        const radius=mist?17:7+u*23;
        const grad=g.createRadialGradient(x,y,0,x,y,radius);
        grad.addColorStop(0,mist?'#c2cecc':'#ece0d2');grad.addColorStop(1,'#aab8bf00');
        g.globalAlpha=(mist?.16:.44)*Math.sin(u*Math.PI);g.fillStyle=grad;
        g.fillRect(0,0,c.width,c.height);
      }
    }else if(kind==='scorch'||kind==='shade'){
      g.translate(40,14);g.scale(1,.33);
      const grad=g.createRadialGradient(0,0,3,0,0,39);
      grad.addColorStop(0,kind==='scorch'?'#090303eb':'#070509b8');grad.addColorStop(.58,'#0b040580');grad.addColorStop(1,'#09030100');
      g.fillStyle=grad;g.fillRect(-40,-42,80,84);
      if(kind==='scorch')for(let i=0;i<47;i++){
        const a=i*2.399,d=10+i%23;g.fillStyle='#10050077';g.fillRect(Math.cos(a)*d,Math.sin(a)*d,3,3);
      }
    }else if(kind==='chips'){
      for(let i=0;i<17;i++){g.fillStyle=palette[phase][i%3];g.fillRect(36+31*Math.sin(i*5),12+9*Math.cos(i*2),6,3);}
    }else{
      g.translate(40,14);g.rotate(phase?.17:-.19);g.fillStyle='#21170c';g.fillRect(-34,-9,68,22);
      g.fillStyle=kind==='shell'?'#bd3415':'#c3832d';g.fillRect(-32,-9,64,16);
      g.fillStyle='#ffcd73';g.fillRect(19,-10,13,19);g.fillStyle='#fff4c3';g.fillRect(-27,-7,55,3);
    }
    if(r.decorCache.size>160)r.decorCache.delete(r.decorCache.keys().next().value);
    r.decorCache.set(key,c);return c;
  }
  function atmosphere(r,s,objects){
    const p=s.player,t=r.reduced?0:s.time;
    const add=(d,kind,height,x=d.x,y=d.y,phase=0)=>{
      if((x-p.x)**2+(y-p.y)**2>18**2)return;
      objects.push({kind:'trace',obj:{sprite:stamp(r,kind,phase),height,type:kind},x,y});
    };
    for(const d of r.marks.floor)if(!d.start||d.start<=s.time){
      add(d,d.kind,d.kind==='scorch'?.65:d.kind==='chips'?.24:d.kind==='shell'?.075:.05,d.x,d.y,d.surface||Number(Math.sin(d.x*43)>0));
    }
    for(const e of s.enemies){
      if(e.hp<=0||e.flying||(p.x-e.x)**2+(p.y-e.y)**2>13**2)continue;
      let dx=0,dy=0,best=0;
      for(const l of r.fireLights){
        const u=e.x-l.x,v=e.y-l.y,k=l.power/(1+u*u+v*v);
        if(k>best){best=k;dx=u*k*.64;dy=v*k*.64;}
      }
      add(e,'shade',.16+e.radius*.36+best*.22,e.x+dx,e.y+dy);
    }
    for(const d of s.decor){
      if(d.broken)continue;
      if(d.type==='vent'||d.type==='pump'||d.sound==='steam')
        add(d,'steam',1.8,d.x+.1*Math.sin(t*2),d.y,(Math.floor(t*14)+Math.floor(d.y))%24);
    }
    for(const h of s.map.hazards){
      const angle=t*.53+h.x;
      add(h,'mist',.78,h.x+h.w*(.5+.26*Math.sin(angle)),h.y+h.h*(.5+.19*Math.cos(angle)),Math.floor(t*6)%24);
    }
  }
  return {trace,wallMarks,indexHoles,atmosphere,light,debris};
})();
