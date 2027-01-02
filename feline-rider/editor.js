(() => {
  'use strict';
  const F=globalThis.FR;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const start=l=>({x:l.x1,y:l.y1}), end=l=>({x:l.x2,y:l.y2});
  function gap(p,l) {
    const dx=l.x2-l.x1,dy=l.y2-l.y1;
    const t=Math.max(0,Math.min(1,((p.x-l.x1)*dx+(p.y-l.y1)*dy)/(dx*dx+dy*dy||1)));
    return Math.hypot(p.x-l.x1-dx*t,p.y-l.y1-dy*t);
  }
  function simplify(points,tolerance) {
    if(points.length<3)return points;
    const keep=new Set([0,points.length-1]), todo=[[0,points.length-1]];
    while(todo.length){
      const [i,j]=todo.pop(),a=points[i],b=points[j];
      const segment={x1:a.x,y1:a.y,x2:b.x,y2:b.y};
      let best=tolerance,index=-1;
      for(let k=i+1;k<j;k++){
        const d=gap(points[k],segment);
        if(d>best){best=d;index=k}
      }
      if(index!==-1){
        keep.add(index);
        todo.push([i,index],[index,j]);
      }
    }
    return points.filter((_,i)=>keep.has(i));
  }
  function smooth(points,amount,z) {
    if(amount===0)return points;
    const filtered=points.map((p,i)=>{
      if(!i||i===points.length-1)return p;
      const a=points[i-1], b=points[i+1];
      const dx=(a.x+b.x)/2-p.x,dy=(a.y+b.y)/2-p.y;
      // Auch bei langsamen Geräten bleibt die Verschiebung in Bildpunkten begrenzt.
      const f=Math.min(.68*amount,2.5/(z*Math.hypot(dx,dy)||1));
      return {x:p.x+dx*f,y:p.y+dy*f};
    });
    return simplify(filtered,(.25+.84*amount)/z);
  }
  function curve(a,b,p,z){
    // Eine gerade Segmentzahl legt einen Stützpunkt genau unter den Mittelgriff.
    const count=Math.min(900,Math.max(8,2*Math.ceil((distance(a,p)+distance(b,p))*Math.max(z,1)/14)));
    const points=[];
    for(let i=0;i<=count;i++){
      const t=i/count,u=1-t;
      points.push({x:u*u*a.x+2*u*t*p.x+t*t*b.x,y:u*u*a.y+2*u*t*p.y+t*t*b.y});
    }
    return points;
  }

  // Die Handbewegung gibt die Höhe eines glatten Bogens vor. Die Abweichungen
  // von der Sehne nach 4t(1-t) gewichten, damit Zittern an den Enden wenig zählt.
  function arcMiddle(a,b,samples,z){
    const len=distance(a,b), mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
    if(!len)return mid;
    const nx=(b.y-a.y)/len,ny=(a.x-b.x)/len;
    let sum=0,weight=0;
    for(const q of samples){
      const x=q.x-a.x,y=q.y-a.y,t=(y*nx-x*ny)/len;
      if(t<=0||t>=1)continue;
      const w=4*t*(1-t);
      sum+=w*(x*nx+y*ny);weight+=w*w;
    }
    const height=sum/Math.max(.25,weight);
    // Auch ein gerader Zug ergibt einen Bogen. Die eigene Wölbung hat Vorrang.
    const rise=Math.min(.12*len,72/z);
    const t=Math.min(1,Math.max(0,(Math.abs(height)-3/z)/Math.max(4/z,.45*rise)));
    const drawn=t*t*(3-2*t);
    const h=drawn*height+(1-drawn)*rise;
    return {x:mid.x+nx*h,y:mid.y+ny*h};
  }
  function arcPoints({a,b,mid},z){
    // Der Griff liegt auf der Kurve, der Bézier-Kontrollpunkt doppelt so weit aussen.
    return curve(a,b,{x:2*mid.x-(a.x+b.x)/2,y:2*mid.y-(a.y+b.y)/2},z);
  }

  F.attachEditor=g=>{
    const canvas=g.canvas, pointers=new Map();
    const e=g.editor={tool:'pen',color:'blue',object:'can',sel:new Set(),obj:new Set(),drag:null,bend:null,hover:null};
    let pinch=null,waitForLift=false,curveHint=true;
    const world=p=>g.world(p.x,p.y);
    const screen=p=>({x:p.clientX,y:p.clientY});
    const zoom=()=>g.camera.z;
    const hidden=type=>type==='green'?g.prefs.hideArt:g.prefs.hideRoad;
    const locked=type=>hidden(type)||(type==='green'?g.prefs.lockArt:g.prefs.lockRoad);
    const selected=()=>e.sel.size+e.obj.size;
    const onGrip=(p,touch)=>e.bend&&distance(p,e.bend.mid)<
      Math.min((touch?19:11)/zoom(),distance(p,e.bend.a),distance(p,e.bend.b));
    function snap(p,skip=false) {
      let best=9/zoom(),hit=null;
      if(g.prefs.magnet&&!skip){
        for(const l of g.track.lines){
          if(hidden(l.type))continue;
          const a=Math.hypot(p.x-l.x1,p.y-l.y1),b=Math.hypot(p.x-l.x2,p.y-l.y2);
          if(a<best){best=a;hit=start(l)}
          if(b<best){best=b;hit=end(l)}
        }
      }
      e.snap=hit;
      return hit||p;
    }
    function clear(){e.sel.clear();e.obj.clear()}
    function reset(){clear();e.bend=e.drag=e.snap=e.hover=null;g.preview=null}
    function tool(name){
      if(g.mode!=='edit')g.stop(true);
      if(['start','objects'].includes(name)&&g.track.challenge){g.notice('Start und Gegenstände gehören zum Rätsel.');return}
      reset();e.tool=name;document.body.classList.remove('fold');
      canvas.dataset.tool=name;
      canvas.style.cursor='';
      if(name==='curve'&&curveHint){
        g.notice('Bogen ziehen und loslassen. Am gelben Punkt nachbiegen.');
        curveHint=false;
      }
      g.ui();
    }
    function color(name){
      e.color=name;
      if(!['line','curve','pen'].includes(e.tool))tool('pen');
      else g.ui();
    }
    function apply(track,keep=false){
      if(!keep)clear();
      e.drag=e.snap=null;g.preview=null;
      return g.commit(track);
    }
    function deletion(){
      if(!selected())return;
      const t=g.track;
      apply({...t,lines:t.lines.filter((_,i)=>!e.sel.has(i)),objects:t.objects.filter((_,i)=>!e.obj.has(i))});
    }
    function reverse(){
      if(!e.sel.size)return;
      const lines=g.track.lines.map((l,i)=>e.sel.has(i)?{...l,x1:l.x2,y1:l.y2,x2:l.x1,y2:l.y1}:l);
      apply({...g.track,lines},true);
    }
    function add(points){
      const t=g.track;
      const group=t.lines.reduce((n,l)=>Math.max(n,l.group),0)+1;
      const extra=F.stroke(points,e.color,group);
      if(extra.length&&apply({...t,lines:t.lines.concat(extra)}))return group;
    }
    function find(p,object,skipLocked=true){
      const t=g.track, min=skipLocked?F.fixed(t):0;
      let best=(object?18:8)/zoom(),index=-1;
      const list=object?t.objects:t.lines;
      if(object&&t.challenge)return -1;
      for(let i=list.length-1;i>=(object?0:min);i--){
        if(!object&&locked(list[i].type))continue;
        const d=object?distance(p,list[i]):gap(p,list[i]);
        if(d<best){best=d;index=i}
      }
      return index;
    }
    function select(p,shift){
      const t=g.track;
      let near=9/zoom(),node=null;
      for(const index of e.sel){
        const l=t.lines[index];
        for(const v of [start(l),end(l)]){
          const d=distance(p,v);
          if(d<near){node=v;near=d}
        }
      }
      if(node&&!shift)return {op:'node',node};
      const j=find(p,true),i=j<0?find(p,false):-1;
      if(i<0&&j<0){
        if(!shift)clear();
        return {op:'marquee'};
      }
      const active=e.sel.has(i)||e.obj.has(j);
      if(!shift&&!active)clear();
      if(j>=0){
        if(shift&&active)e.obj.delete(j);else e.obj.add(j);
      }else{
        const group=t.lines[i].group;
        for(let k=F.fixed(t);k<t.lines.length;k++){
          if(t.lines[k].group===group&&!locked(t.lines[k].type)){
            if(shift&&active)e.sel.delete(k);else e.sel.add(k);
          }
        }
      }
      return {op:'move'};
    }
    function moved(d,p){
      const t=g.track,dx=p.x-d.first.x,dy=p.y-d.first.y,v=d.node;
      const lines=t.lines.map((l,i)=>{
        if(i<F.fixed(t)||locked(l.type))return l;
        if(v){
          const a=l.x1===v.x&&l.y1===v.y,b=l.x2===v.x&&l.y2===v.y;
          if(!a&&!b)return l;
          return {...l,x1:a?p.x:l.x1,y1:a?p.y:l.y1,x2:b?p.x:l.x2,y2:b?p.y:l.y2};
        }
        return e.sel.has(i)?{...l,x1:l.x1+dx,y1:l.y1+dy,x2:l.x2+dx,y2:l.y2+dy}:l;
      });
      const objects=t.objects.map((o,i)=>!v&&e.obj.has(i)?{...o,x:o.x+dx,y:o.y+dy}:o);
      return {...t,lines,objects};
    }
    function erase(p,d){
      const q=d.erasedTo||p;
      const steps=Math.max(1,Math.ceil(distance(p,q)*zoom()/6));
      for(let k=1;k<=steps;k++){
        const v={x:q.x+(p.x-q.x)*k/steps,y:q.y+(p.y-q.y)*k/steps};
        const i=find(v,true);
        if(i>=0)d.objects.add(i);
        else{
          const j=find(v,false);
          if(j>=0)d.lines.add(j);
        }
      }
      d.erasedTo=p;
      g.preview={...g.track,lines:g.track.lines.filter((_,i)=>!d.lines.has(i)),objects:g.track.objects.filter((_,i)=>!d.objects.has(i))};
    }
    function down(ev){
      if(ev.button>2)return;
      ev.preventDefault();
      document.activeElement?.blur();
      g.audio.unlock();
      canvas.setPointerCapture(ev.pointerId);
      const pos=screen(ev);
      pointers.set(ev.pointerId,pos);
      if(pointers.size>1){
        canvas.style.cursor='';
        e.drag=e.snap=null;g.preview=null;waitForLift=true;
        const [a,b]=pointers.values(),m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
        pinch={origin:world(m),dist:distance(a,b)||1,z:zoom()};
        return;
      }
      if(waitForLift)return;
      const p=world(pos),t=g.track;
      let op=ev.button?'pan':e.tool;
      if(g.mode!=='edit'){
        if(g.mode==='play'&&ev.button===0){g.toggle();return}
        op='pan';g.follow=false;
      }
      if(op==='curve'&&onGrip(p,ev.pointerType==='touch'))op='bend';
      if(op==='curve')e.bend=null;
      if(!t.challenge&&['select','pen','line','curve'].includes(op)&&Math.abs(p.x-t.start.x)<24&&p.y-t.start.y>-60&&p.y-t.start.y<4)op='ted';
      if(['pen','line','curve','bend'].includes(op)&&locked(op==='bend'?e.bend.color:e.color)){
        g.notice('Ebene gesperrt. Unter Einstellungen → Ebenen freigeben.');
        return;
      }
      const d=e.drag={op,first:p,last:p,pos,camera:{...g.camera},id:ev.pointerId};
      e.hover=p;
      if(op==='pan'||op==='bend')canvas.style.cursor='grabbing';
      if(op==='select'){Object.assign(d,select(p,ev.shiftKey));g.ui()}
      if(op==='erase'){d.lines=new Set();d.objects=new Set();erase(p,d)}
      if(['pen','curve','line'].includes(op)){
        d.first=snap(p,ev.altKey);d.points=[d.first];
      }
      if(op==='start')g.preview={...t,start:{...t.start,...p}};
    }
    function move(ev){
      const pos=screen(ev);
      if(pointers.has(ev.pointerId))pointers.set(ev.pointerId,pos);
      if(pinch&&pointers.size>1){
        const [a,b]=pointers.values(),z=g.scale(pinch.z*distance(a,b)/pinch.dist);
        g.camera={z,x:pinch.origin.x-((a.x+b.x)/2-g.w/2)/z,y:pinch.origin.y-((a.y+b.y)/2-g.h/2)/z};
        if(g.mode!=='edit')g.follow=false;
        return;
      }
      if(waitForLift)return;
      const p=world(pos),d=e.drag;
      e.hover=p;
      if(!d){
        if(e.tool==='curve')canvas.style.cursor=onGrip(p,false)?'grab':'';
        return;
      }
      if(d.id!==ev.pointerId)return;
      d.last=p;
      switch(d.op){
        case 'pan':
          g.camera.x=d.camera.x-(pos.x-d.pos.x)/zoom();
          g.camera.y=d.camera.y-(pos.y-d.pos.y)/zoom();
          break;
        case 'start':case 'ted':{
          const b=g.track.start;
          g.preview={...g.track,start:{...b,x:d.op==='start'?p.x:b.x+p.x-d.first.x,y:d.op==='start'?p.y:b.y+p.y-d.first.y}};
          break;
        }
        case 'node':case 'move':
          if(distance(pos,d.pos)>1)g.preview=moved(d,p);
          break;
        case 'bend':{
          const {mid,index,group,color}=e.bend;
          if(distance(pos,d.pos)<2){d.mid=null;g.preview=null;break}
          d.mid={x:mid.x+p.x-d.first.x,y:mid.y+p.y-d.first.y};
          const extra=F.stroke(arcPoints({...e.bend,mid:d.mid},zoom()),color,group);
          g.preview={...g.track,lines:g.track.lines.slice(0,index).concat(extra)};
          break;
        }
        case 'line': d.last=snap(p,ev.altKey); break;
        case 'curve':case 'pen':
          for(const event of (ev.getCoalescedEvents?.()||[]).concat(ev)){
            const q=world(screen(event)),delta=distance(d.points.at(-1),q)*zoom();
            const speed=delta/Math.max(1,event.timeStamp-(d.stamp||0));
            if(delta>Math.min(5,1.7+speed*1.4)){d.points.push(q);d.stamp=event.timeStamp}
          }
          if(d.op==='curve'){
            d.last=snap(p,ev.altKey);
            d.arc={a:d.first,b:d.last,mid:arcMiddle(d.first,d.last,d.points,zoom())};
          }
          break;
        case 'erase':erase(p,d);break;
      }
    }
    function up(ev){
      if(!pointers.has(ev.pointerId))return;
      move(ev);
      pointers.delete(ev.pointerId);
      if(!pointers.size){pinch=null;waitForLift=false}
      const d=e.drag;
      if(!d||d.id!==ev.pointerId)return;
      const p=d.last,t=g.track;
      e.drag=e.snap=null;
      if(d.op==='pan')canvas.style.cursor='';
      else if(d.op==='bend'){
        canvas.style.cursor='';
        if(d.mid&&apply(g.preview))e.bend.mid=d.mid;
      }
      else if(d.op==='marquee'){
        const a=d.first, inside=v=>(v.x-a.x)*(v.x-p.x)<=0&&(v.y-a.y)*(v.y-p.y)<=0;
        t.lines.forEach((l,i)=>{if(i>=F.fixed(t)&&!locked(l.type)&&inside(start(l))&&inside(end(l)))e.sel.add(i)});
        if(!t.challenge)t.objects.forEach((o,i)=>{if(inside(o))e.obj.add(i)});
      }else if(d.op==='erase'){
        if(d.lines.size||d.objects.size)apply(g.preview);
      }else if(g.preview)apply(g.preview,d.op==='move'||d.op==='node');
      else if(d.op==='objects')apply({...t,objects:t.objects.concat({...p,type:e.object})});
      else if(distance(d.first,p)*zoom()>1||d.op==='pen'&&d.points.length>2){
        if(d.op==='pen'){
          const v=snap(p,ev.altKey);
          if(distance(v,d.points.at(-1))*zoom()<1&&d.points.length>1)d.points.pop();
          add(smooth([...d.points,v],g.prefs.smooth,zoom()));
        }
        if(d.op==='line')add([d.first,p]);
        if(d.op==='curve'&&distance(d.pos,screen(ev))>3){
          const group=add(arcPoints(d.arc,zoom()));
          if(group)e.bend={...d.arc,group,color:e.color,index:t.lines.length};
        }
      }
      e.snap=null;g.preview=null;if(ev.pointerType==='touch')e.hover=null;
      g.ui();
    }
    function cancel({keepBend=false}={}){
      const bend=e.bend;
      pointers.clear();waitForLift=false;pinch=null;reset();
      if(keepBend)e.bend=bend;
      canvas.style.cursor='';
    }
    canvas.addEventListener('pointerdown',down);
    canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerup',up);
    canvas.addEventListener('pointercancel',cancel);
    canvas.addEventListener('lostpointercapture',ev=>{if(pointers.has(ev.pointerId))cancel()});
    canvas.addEventListener('pointerleave',()=>{if(!e.drag)e.hover=null});
    canvas.addEventListener('contextmenu',ev=>ev.preventDefault());
    canvas.addEventListener('wheel',ev=>{
      ev.preventDefault();
      if(e.drag)return;
      g.zoom(Math.exp(-Math.sign(ev.deltaY)*Math.min(.4,Math.abs(ev.deltaY)*(ev.deltaMode ? .055 : .0018))),ev.clientX,ev.clientY);
    },{passive:false});
    Object.assign(e,{cancel,reset,choose:tool,ink:color,reverse,deletion,selected,
      draft(){
        const d=e.drag;
        if(d?.arc)return arcPoints(d.arc,zoom());
        if(d?.op==='pen')return [...d.points,d.last];
        if(d?.op==='line')return [d.first,d.last];
        return [];
      }});
  };
  Object.assign(F,{smooth,curve,arcMiddle,arcPoints,gap});
})();
