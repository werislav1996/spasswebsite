(() => {
  'use strict';
  const F=globalThis.FR;
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
  function bounds(track){
    const {x,y,dir}=track.start;
    let left=x-(dir===1?104:50),right=x+(dir===1?50:104),top=y-64,bottom=y+20;
    for(const l of track.lines){
      left=Math.min(left,l.x1,l.x2);right=Math.max(right,l.x1,l.x2);
      top=Math.min(top,l.y1,l.y2);bottom=Math.max(bottom,l.y1,l.y2);
    }
    for(const o of track.objects){
      left=Math.min(left,o.x-26);right=Math.max(right,o.x+26);
      top=Math.min(top,o.y-36);bottom=Math.max(bottom,o.y+36);
    }
    return {x:(left+right)/2,y:(top+bottom)/2,width:right-left,height:bottom-top};
  }
  function dot(c,x,y,r,fill,stroke){
    c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.stroke();
  }
  function poly(c,points,color){
    if(!points.length)return;
    c.beginPath();c.strokeStyle=color;c.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y);
    c.stroke();
  }
  function arrow(c,l,z,offset=0){
    const dx=l.x2-l.x1,dy=l.y2-l.y1,a=Math.atan2(dy,dx);
    c.save();c.translate((l.x1+l.x2)/2,(l.y1+l.y2)/2);c.rotate(a);c.scale(1/z,1/z);
    c.translate(0,offset);
    c.lineWidth=2;c.strokeStyle=F.colors[l.type];c.beginPath();
    c.moveTo(-4,-4);c.lineTo(1,0);c.lineTo(-4,4);c.stroke();c.restore();
  }
  function tracks(c,lines,z,w,h,camera,mono=false,mini=false){
    const rx=w/2/z+24,ry=h/2/z+24;
    c.lineCap=c.lineJoin='round';
    for(const type of ['green','blue','red']){
      c.beginPath();
      let x,y;
      for(const l of lines){
        if(l.type!==type||Math.max(l.x1,l.x2)<camera.x-rx||Math.min(l.x1,l.x2)>camera.x+rx||
           Math.max(l.y1,l.y2)<camera.y-ry||Math.min(l.y1,l.y2)>camera.y+ry)continue;
        if(l.x1!==x||l.y1!==y)c.moveTo(l.x1,l.y1);
        c.lineTo(l.x2,l.y2);x=l.x2;y=l.y2;
      }
      c.lineWidth=(mini?2.3:type==='green'?1.8:2.8)*clamp(Math.sqrt(z),.72,2.5)/z;
      if(mini)c.lineWidth=2.3/z;
      c.strokeStyle=mono?(type==='green'?'#405973':'#172337'):F.colors[type];
      c.stroke();
    }
    if(!mono&&!mini){
      let d=0;
      for(const l of lines){
        if(l.type!=='red')continue;
        d+=z*Math.hypot(l.x1-l.x2,l.y1-l.y2);
        if(d>55){arrow(c,l,z,-9);d=0}
      }
    }
  }
  function preview(track){
    const out=document.createElement('canvas');
    out.width=540;out.height=200;
    const c=out.getContext('2d'),b=bounds(track),z=Math.min(430/b.width,139/b.height);
    // Auch die vergrösserte Figur muss in der Vorschau Platz haben.
    const sx=(track.start.x-b.x)*z,sy=(track.start.y-b.y)*z;
    const ox=clamp(270+sx,track.start.dir===1?99:40,track.start.dir===1?500:441)-sx;
    const oy=clamp(100+sy,63,177)-sy;
    F.drawPaper(c,540,200);
    c.translate(ox,oy);c.scale(z,z);c.translate(-b.x,-b.y);
    tracks(c,track.lines,z,540,200,b,false,true);
    for(const o of track.objects){
      c.save();c.translate(o.x,o.y);
      const k=clamp(.48/z,1,25);c.scale(k,k);
      F.drawObject(c,{...o,x:0,y:0},0);c.restore();
    }
    const {x,y}=track.start;
    c.translate(x,y);const k=Math.max(.94/z,1);c.scale(k,k);c.translate(-x,-y);
    F.drawTed(c,F.spawn(track),0);
    return out.toDataURL('image/webp',.87);
  }
  F.preview=preview;
  F.lastContact=s=>s.springTick>=(s.landing?.tick??0)?s.launch:s.landing;
  // Ausschliesslich Simulationsschritte, damit auch das Zurückspulen dieselbe Pose zeigt.
  F.contactPose=(s,i)=>{
    const release=s.releases.find(h=>h.object===i);
    const h=release||s.supports.find(h=>h.object===i);
    if(!h)return;
    const age=release?s.tick-release.tick:0;
    if(release?.type==='spring'){
      return {compression:-1.5*Math.sin((age+1)*Math.PI/11)*(1-age/18)};
    }
    if(h.type==='spring')return {compression:clamp(.25+h.load/16,0,1)};
    const weight=clamp(.4+h.load/90,0,1);
    return {compression:weight*(1-age/24)**2,x:h.x};
  };
  function contactMarks(c,s,z,target){
    const gap=h=>target?.radius&&Math.abs(target.y-h.y)<1?4+2/z:0;
    function mark(x,y,angle,shape,color){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(1/z,1/z);
      c.lineWidth=4;c.strokeStyle='#182a43';c.stroke(shape);
      c.lineWidth=2;c.strokeStyle=color;c.stroke(shape);c.restore();
    }
    for(const h of s.supports){
      mark(h.x,h.y+gap(h),Math.atan2(h.nx,-h.ny),new Path2D('M-6 5L-4 7H4L6 5'),'#83ffe0');
    }
    const h=F.lastContact(s);
    if(!h)return;
    const jump=h===s.launch;
    // Am Boden zählt die Kartonmitte. Der Pfeil lässt die Fahrbahn und das Goldfeld frei.
    const dx=!jump&&Math.abs(h.ny)>.7?h.boxX-h.x:0;
    const y=h.y-(dx?dx*h.nx/h.ny:0)+(jump||h.type==='pillow'?15:gap(h))+16/z;
    mark(h.x+dx,y,jump?0:Math.PI,new Path2D('M-4 0L0 -4L4 0M0 -4V5'),'#fff5c8');
  }
  F.attachView=(g,exportSize)=>{
    const canvas=g.canvas,c=canvas.getContext('2d',{alpha:false});
    const cache=document.createElement('canvas'),paper=cache.getContext('2d',{alpha:false});
    let ratio,cacheKey='',lastLines,actor,start,lastLabel;
    const world=(x,y)=>({x:g.camera.x+(x-g.w/2)/g.camera.z,y:g.camera.y+(y-g.h/2)/g.camera.z});
    const scale=z=>clamp(z,.000001,12);
    const zoom=(factor,x=g.w/2,y=g.h/2)=>{
      const anchor=world(x,y);g.camera.z=scale(g.camera.z*factor);
      const p=world(x,y);g.camera.x+=anchor.x-p.x;g.camera.y+=anchor.y-p.y;
      if(g.mode!=='edit')g.rideZoom=g.camera.z;
    };
    function fit(){
      const b=bounds(g.track);
      const narrow=g.w<=520,low=g.h<=540;
      let top=(low?67:narrow?165:g.w<=870?135:100)+(g.track.challenge?(narrow?100:55):0);
      if(!exportSize && g.mode==='edit' && F.masteries[g.track.challenge]){
        top=Math.max(top,document.querySelector('#task').getBoundingClientRect().bottom+6);
      }
      const bottom=low?65:narrow?100:g.w<=870?140:99;
      const z=scale(Math.min((g.w-(narrow?38:100))/b.width,Math.max(95,g.h-top-bottom)/b.height,2.8));
      g.camera={x:b.x,y:b.y-(top-bottom)/2/z,z};
      if(g.mode!=='edit'){g.follow=false;g.rideZoom=z}
    }
    function home(){
      const p=g.mode==='edit'?g.track.start:subject();
      const z=g.mode==='edit'?Math.min(1.9,g.w/235):g.rideZoom;
      g.camera={x:p.x+(g.mode==='edit'?(g.track.start.dir*(g.w/2-Math.min(212,g.w*.44))/z):0),
        y:p.y+(g.mode==='edit'?Math.min(90,g.h*.09)/z:0),z};
      g.follow=true;
    }
    function subject(){
      const s=g.ride.state;
      return s.detached?s.cat:s.box;
    }
    function chase(dt,immediate=false){
      const p=subject(),k=g.camera;
      if(!g.follow)return;
      const z=g.rideZoom;
      const tx=p.x+Math.tanh(p.vx/520)*g.w*.16/z;
      const ty=p.y+Math.tanh(p.vy/520)*g.h*.105/z+12/z;
      const mix=immediate||matchMedia('(prefers-reduced-motion: reduce)').matches?1:1-Math.exp(-dt*6);
      k.z+=(z-k.z)*mix;
      k.x+=(tx-k.x)*mix;k.y+=(ty-k.y)*mix;
      const limX=g.w*.32/k.z,limY=Math.max(22,g.h*.35-76)/k.z;
      k.x=clamp(k.x,p.x-limX,p.x+limX);k.y=clamp(k.y,p.y-limY,p.y+limY);
    }
    function resize(){
      g.w=exportSize?.width||window.innerWidth;g.h=exportSize?.height||window.innerHeight;
      ratio=exportSize?Math.min(1,1280/Math.max(g.w,g.h)):clamp(window.devicePixelRatio,1,2.5);
      canvas.width=cache.width=Math.round(g.w*ratio);canvas.height=cache.height=Math.round(g.h*ratio);
      cacheKey='';
    }
    // Die Punkte bleiben an der Zeichnung verankert. Beim Zoomen liegt ihr
    // Abstand zwischen 22 und 44 Bildpunkten, auch bei riesigen Strecken.
    function grid(tx,ty,z){
      const step=ratio*z*2**Math.ceil(Math.log2(22/z));
      const r=ratio*.9;
      paper.beginPath();
      for(let x=tx%step;x<cache.width+r;x+=step){
        for(let y=ty%step;y<cache.height+r;y+=step){
          paper.moveTo(x+r,y);paper.arc(x,y,r,0,Math.PI*2);
        }
      }
      paper.fillStyle='#adcff344';paper.fill();
    }
    function editorOverlay(e,t,z){
      const d=e.drag;
      c.lineWidth=1.6/z;
      if(e.tool==='select'){
        c.strokeStyle='#ffda6b';
        for(const i of e.sel){
          const l=t.lines[i];
          if(!l)continue;
          c.lineWidth=8/z;poly(c,[{x:l.x1,y:l.y1},{x:l.x2,y:l.y2}],'#ffda6b80');
          c.lineWidth=1.6/z;
          dot(c,l.x1,l.y1,3.4/z,'#ffda6b','#182a43');dot(c,l.x2,l.y2,3.4/z,'#ffda6b','#182a43');
        }
        for(const j of e.obj){
          const o=t.objects[j];
          if(o){c.strokeStyle='#ffda6b';c.strokeRect(o.x-23,o.y-23,46,46)}
        }
        let prev,acc=80;
        for(const l of t.lines){
          if(l.type==='green'||g.prefs.hideRoad)continue;
          if(l.group!==prev)acc=80;
          acc+=Math.hypot(l.x2-l.x1,l.y2-l.y1)*z;
          if(acc>=80){arrow(c,l,z,-10);acc=0}
          prev=l.group;
        }
        if(d?.op==='marquee'){
          const r=[d.first.x,d.first.y,d.last.x-d.first.x,d.last.y-d.first.y];
          c.fillStyle='#ffda6b1a';c.fillRect(...r);c.setLineDash([5/z,4/z]);c.strokeStyle='#ffda6b';c.strokeRect(...r);c.setLineDash([]);
        }
      }
      if(e.tool==='start'||d?.op==='ted'){
        // Der Aufkleber sitzt ausserhalb des Kartons und verdeckt keine Kontaktpunkte.
        const b=t.start;
        c.save();c.translate(b.x,b.y);c.scale(b.dir/z,1/z);
        c.translate(35*z+8,-17*z);
        c.strokeStyle='#283048';c.lineWidth=1.6;c.fillStyle='#ffda6b';
        const sticker=new Path2D('M0 -12 L21 -12 33 0 21 12 0 12Z');
        c.fill(sticker);c.stroke(sticker);c.fillStyle='#283048';
        c.fill(new Path2D('M7 6 Q12 -6 18 6 Q17 9 13 7 Q8 9 7 6'));
        for(let i=0;i<4;i++){
          c.beginPath();c.ellipse(6+i*4,-3-Math.sin(i*Math.PI/3)*3,1.6,2.2,(i-1.5)*.3,0,Math.PI*2);c.fill();
        }
        c.restore();
      }
      if(e.tool==='erase'&&e.hover)dot(c,e.hover.x,e.hover.y,8/z,'#ff70661c','#e86353');
      if(e.tool==='objects'&&e.hover){
        c.save();c.globalAlpha=.55;F.drawObject(c,{...e.hover,type:e.object},0);c.restore();
      }
      const pts=e.draft();
      if(pts.length>1){
        c.lineWidth=2.7/z;poly(c,pts,F.colors[e.color]);
        if(e.color!=='green'){
          let acc=0;
          for(let i=1;i<pts.length;i++){
            const a=pts[i-1],b=pts[i];
            acc+=Math.hypot(a.x-b.x,a.y-b.y)*z;
            if(acc>66||i===pts.length-1&&acc>5){
              arrow(c,{x1:a.x,y1:a.y,x2:b.x,y2:b.y,type:e.color},z,-9);acc=0;
            }
          }
        }
      }
      const arc=d?.arc||e.bend;
      if(arc){
        const {a,b,mid}=arc,m=d?.mid||mid;
        c.lineWidth=1.7/z;
        for(const end of [a,b])dot(c,end.x,end.y,3.4/z,'#fff8e9','#182a43');
        dot(c,m.x,m.y,(d?.op==='bend'?8:6)/z,'#ffda6b','#182a43');
        dot(c,m.x,m.y,1.4/z,'#182a43','#182a43');
      }
      if(e.snap)dot(c,e.snap.x,e.snap.y,5/z,'white',F.colors[e.color]);
      if(g.checkpoint){
        const p=g.checkpoint.state.box;
        F.drawObject(c,{x:p.x,y:p.y-41,type:'flag',reached:true},0);
      }
    }
    function render(seconds,exporting=false){
      const editing=g.mode==='edit', t=editing?g.preview||g.track:g.ride.track;
      const {x,y,z}=g.camera, k=ratio*z,tx=canvas.width/2-x*k,ty=canvas.height/2-y*k;
      const mono=!editing&&g.prefs.dark;
      const {hideRoad,hideArt}=g.prefs;
      const key=[x,y,z,editing,mono,hideRoad,hideArt].join('/');
      if(cacheKey!==key||lastLines!==t.lines){
        paper.resetTransform();F.drawPaper(paper,cache.width,cache.height,mono);
        if(editing)grid(tx,ty,z);
        paper.setTransform(k,0,0,k,tx,ty);
        const visible=editing&&(hideRoad||hideArt)?
          t.lines.filter(l=>l.type==='green'?!hideArt:!hideRoad):t.lines;
        tracks(paper,visible,z,g.w,g.h,g.camera,mono);
        cacheKey=key;lastLines=t.lines;
      }
      c.resetTransform();c.drawImage(cache,0,0);c.setTransform(k,0,0,k,tx,ty);c.lineCap=c.lineJoin='round';
      if(start!==t.start){start=t.start;actor=F.spawn(t)}
      const s=editing?actor:g.ride.state,time=editing?seconds:s.tick/120;
      for(let i=0;i<t.objects.length;i++){
        let o=t.objects[i];
        if(!editing){
          if(s.collected.includes(i))continue;
          if(o.type==='ball')o={...o,...s.balls.find(b=>b.index===i)};
          if(o.type==='flag'&&s.flags.includes(i))o={...o,reached:true};
        }
        if(Math.abs(o.x-x)<g.w/2/z+60&&Math.abs(o.y-y)<g.h/2/z+60){
          const pose=!editing&&(o.type==='spring'||o.type==='pillow')?F.contactPose(s,i):undefined;
          F.drawObject(c,o,time,pose);
        }
      }
      const target=F.masteries[t.challenge];
      if(target?.radius){
        const {x,y,radius}=target;
        c.save();c.lineWidth=3/z;c.strokeStyle='#ffc44b';
        c.beginPath();c.moveTo(x-radius,y+4);c.lineTo(x+radius,y+4);c.stroke();
        for(const end of [x-radius,x+radius])dot(c,end,y+4,3/z,'#ffe8a1','#704d16');
        c.restore();
      }
      F.drawTed(c,s,time,g.ride?.world);
      if(g.mode==='pause'&&!exportSize&&!exporting)contactMarks(c,s,z,target);
      if(editing)editorOverlay(g.editor,t,z);
      const label=(z<.01?(100*z).toPrecision(1):Math.round(z*100))+' %';
      if(!exportSize&&label!==lastLabel){document.querySelector('#percent').textContent=lastLabel=label}
    }
    Object.assign(g,{world,zoom,fit,scale,home,chase,render,resize});resize();
  };
})();
