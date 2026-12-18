(() => {
  'use strict';
  const F = globalThis.FR;
  const types = {can:'Nassfutterdose', ball:'Katzenball', box:'Karton', pillow:'Sofakissen', carrot:'Karotte', spring:'Sprungfeder', food:'Futterbeutel', flag:'Ziel', tree:'Kratzbaum'};
  const blank = () => ({name:'Mein Hügel', start:{x:0,y:0,dir:1,speed:85}, lines:[], objects:[]});
  const length = l => Math.hypot(l.x2-l.x1,l.y2-l.y1);
  function stroke(points, type, group) {
    const lines=[];
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      if(a.x!==b.x||a.y!==b.y) lines.push({x1:a.x,y1:a.y,x2:b.x,y2:b.y,type,group});
    }
    return lines;
  }

  // Das erste Blatt besteht aus normalen, einzeln editierbaren Strichen.
  function welcome(portrait=false) {
    const radius=portrait?110:136, speed=portrait?90:125;
    const track=blank(), {lines,objects}=track;
    track.name='Ab die Post!';
    track.start={x:0,y:-14,dir:1,speed};
    let group=0,x=-76,y=0,a=0;
    function path(points,type='blue'){
      lines.push(...stroke(points.map(([x,y])=>({x,y})),type,++group));
    }
    function run(d,type){
      const start=[x,y]; x+=d*Math.cos(a);y+=d*Math.sin(a);
      path([start,[x,y]],type);
    }
    function arc(r,degrees,type='blue'){
      const n=Math.ceil(Math.abs(degrees)*Math.PI/180*r/8), sign=Math.sign(degrees);
      const X=x-sign*r*Math.sin(a),Y=y+sign*r*Math.cos(a);
      const points=[[x,y]];
      for(let i=0;i<n;i++){
        a+=degrees/n*Math.PI/180;
        x=X+sign*r*Math.sin(a);y=Y-sign*r*Math.cos(a);points.push([x,y]);
      }
      path(points,type);
    }
    run(120);
    if(portrait){
      // Ein steilerer, längerer Anlauf nutzt den Platz auf schmalen Blättern.
      arc(68,37);arc(155,18);arc(405,10);run(340);arc(136,-65,'red');run(26,'red');
    }else{
      arc(215,42);run(146);arc(194,-42,'red');run(96,'red');
    }
    x+=96;y+=9;
    run(radius-54,'red');
    arc(radius,-270);run(radius+36);arc(radius,-90);
    if(portrait){
      run(35);arc(185,-19);run(35);
      objects.push({type:'can',x:181,y:94},{type:'can',x:381,y:458},{type:'can',x:598,y:316});
    }else{
      run(72);arc(265,-23);run(120);
      objects.push({type:'can',x:209,y:39},{type:'can',x:466,y:170},{type:'can',x:700,y:-29});
    }
    objects.push({type:'flag',x:x-47,y:y-1});
    const sketch=(x,y,coords)=>path(coords.map(([u,v])=>[x+u,y+v]),'green');
    const cloud=(x,y,k)=>{
      const points=[[-42,0]];
      for(const [u,v,cx,cy,dx,dy] of [[-64,-1,-56,-24,-39,-18],[-39,-33,-26,-38,-15,-31],[-7,-60,28,-50,26,-24],[38,-32,50,-21,46,-12],[64,-16,71,2,54,0],[21,-2,-13,3,-42,0]]){
        const [a,b]=points.at(-1);
        for(let i=1;i<=8;i++){
          const t=i/8,m=1-t;
          points.push([m*m*m*a+3*m*m*t*u+3*m*t*t*cx+t*t*t*dx,m*m*m*b+3*m*m*t*v+3*m*t*t*cy+t*t*t*dy]);
        }
      }
      sketch(x,y,points.map(([a,b])=>[k*a,k*b]));
      sketch(x,y,[[5*k,7*k],[29*k,7*k]]);
      sketch(x,y,[[36*k,7*k],[43*k,7*k]]);
    };
    if(portrait){
      cloud(493,40,1.06);cloud(373,205,.59);
    }else{
      cloud(358,-6,.74);cloud(936,98,.57);
    }
    sketch(126,275,[[-56,0],[-30,-1],[-39,-8],[-34,-9],[-24,-3],[-29,-24],[-24,-19],[-15,-4],[-12,-13],[-6,-15],[-9,-3],[5,-2],[18,0]]);
    sketch(126,275,[[26,0],[39,1]]);
    sketch(126,275,[[0,-6],[8,-35],[15,-28],[8,-35],[5,-26],[8,-35],[17,-35]]);
    sketch(126,275,[[6,-34],[-2,-41],[-1,-47],[6,-45],[8,-51],[13,-52],[14,-44],[21,-47],[24,-42],[18,-37],[22,-30],[14,-29],[11,-35]]);
    const tuft=portrait?[255,591]:[418,332];
    sketch(...tuft,[[-22,0],[-4,0],[-11,-12],[-7,-12],[1,-5],[6,-20],[9,-20],[8,-6],[18,-11],[15,-2],[33,-1]]);
    sketch(...tuft,[[40,0],[50,0]]);
    return track;
  }
  function fixed(track) { return track.challenge ? F.challenges[track.challenge-1].lines.length : 0; }
  function cost(track){
    let total=0;
    for(let i=fixed(track);i<track.lines.length;i++){
      const l=track.lines[i];
      if(l.type!=='green')total+=length(l);
    }
    return total;
  }

  function decode(data){
    const check=ok=>{if(!ok)throw Error('Ungültige oder zu grosse Strecke. Die Zeichnung bleibt erhalten.')};
    check(data?.format==='feline-rider'&&data.version===1&&data.track);
    const {name,start,lines,objects,challenge,demo}=data.track;
    check(typeof name==='string'&&name.trim()&&name.length<=80);
    const valid=n=>Number.isFinite(n)&&Math.abs(n)<=1e8;
    const point=p=>p&&valid(p.x)&&valid(p.y);
    check(point(start)&&[1,-1].includes(start.dir)&&Number.isFinite(start.speed)&&start.speed>=0&&start.speed<=4000);
    check(Array.isArray(lines)&&lines.length<=100000&&Array.isArray(objects)&&objects.length<=1000);
    let cells=0,balls=0;
    const track={
      name:name.trim(),start:{x:start.x,y:start.y,dir:start.dir,speed:start.speed},
      lines:lines.map(l=>{
        check(l&&[l.x1,l.x2,l.y1,l.y2].every(valid)&&['green','blue','red'].includes(l.type));
        check(Number.isSafeInteger(l.group)&&l.group>=0&&l.group<=1e9);
        if(l.type!=='green') cells+=Math.min(2048,length(l)/96);
        check(cells<=600000);
        const {x1,y1,x2,y2,type,group}=l;
        return {x1,y1,x2,y2,type,group};
      }),
      objects:objects.map(o=>{
        check(point(o)&&Object.hasOwn(types,o.type)&&typeof o.type==='string');
        if(o.type==='ball')check(++balls<=80);
        return {x:o.x,y:o.y,type:o.type};
      })
    };
    if(challenge!=null||demo!=null){
      check(!(challenge!=null&&demo!=null));
      const id=challenge??demo, base=(challenge?F.challenges:F.demos)[id-1];
      check(Number.isInteger(id)&&base);
      const same=(a,b)=>a&&b&&Object.keys(b).every(k=>a[k]===b[k]||
        (['x','y','x1','y1','x2','y2'].includes(k)&&Math.abs(a[k]-b[k])<1e-7));
      const expected=challenge===13 && objects.length===base.objects.length+1 ? F.withSpring(base,true) : base;
      check(same(track.start,base.start)&&expected.objects.length===objects.length&&expected.objects.every((o,i)=>same(track.objects[i],o)));
      check(base.lines.every((l,i)=>same(track.lines[i],l)));
      // Letzte Nachkommastellen von Kreisbögen können je nach Browser abweichen.
      track.start={...base.start};track.objects=structuredClone(expected.objects);
      track.lines=structuredClone(base.lines).concat(track.lines.slice(base.lines.length));
      if(challenge){
        Object.assign(track,{challenge,task:base.task,budget:base.budget});
        if(base.budget)check(cost(track)<=base.budget+1e-6);
      }else{check(track.lines.length===base.lines.length);track.demo=demo}
    }
    return track;
  }
  const encode=track=>({format:'feline-rider',version:1,track});

  // Zwischen zwei vollständigen Abbildern wird mit demselben Zeitschritt nachgerechnet.
  // Lange Fahrten verdoppeln das Intervall, behalten aber den Anfang.
  class Ride {
    constructor(track){
      this.track=track;
      this.world=F.compile(track);
      this.state=F.spawn(track);
      this.frames=[structuredClone(this.state)];
      this.interval=30;
      this.end=0;
    }
    step(){
      const s=F.step(this.state,this.world);
      if(!s.wonAt&&F.judge(this.track,s))s.wonAt=s.tick;
      if(s.tick>this.end){
        this.end=s.tick;
        if(s.tick%this.interval===0)this.frames.push(structuredClone(s));
        if(this.frames.length>1200){
          this.frames=this.frames.filter((_,i)=>!(i%2));
          this.interval*=2;
        }
      }
      return s;
    }
    seek(tick){
      tick=Math.max(0,Math.min(this.end,Math.round(tick)));
      const i=Math.floor(tick/this.interval);
      if(tick<this.state.tick||this.state.tick<i*this.interval)this.state=structuredClone(this.frames[i]);
      while(this.state.tick<tick)this.step();
      return this.state;
    }
  }
  Object.assign(F,{types,blank,stroke,welcome,fixed,cost,decode,encode,Ride});
})();
