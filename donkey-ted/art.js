"use strict";
(() => {
  const {worlds,clamp,height,ammo,rungs,climbPhase,poseTime}=DT, ink="#09051b", cream="#fff8df", gold="#ffce30";
  const martinScale=1.09;
  const images={};
  for(const id of ["martin","lara","diana","ted","worlds"]){
    const im=images[id]=new Image();
    im.src=id==="worlds"?"worlds.webp":"../assets/cast/"+id+".webp";
  }
  const canvas=document.querySelector("#stage"), c=canvas.getContext("2d");
  let w,h,scale,floorY,theme,t,game;
  const Y=v=>floorY-v;
  function pen(fill,stroke,weight){
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=weight;c.strokeStyle=stroke;c.stroke()}
  }
  function rect(x,y,a,b,col,stroke=null,width=2,r=0){
    c.beginPath();c.roundRect(x,y,a,b,r);pen(col,stroke,width);
  }
  function dot(x,y,r,col,stroke=null,width=2,ry=r){
    c.beginPath();c.ellipse(x,y,r,ry,0,0,Math.PI*2);pen(col,stroke,width);
  }
  function line(coords,col,width=2,fill=null){
    c.beginPath();c.moveTo(coords[0],coords[1]);
    for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
    if(fill)c.closePath();
    pen(fill,col,width);
  }
  function txt(str,x,y,size,col=cream,stroke=ink,fit=false){
    c.font=Math.round(size*1.3)+"px Arcade, monospace";c.textAlign="center";c.textBaseline="middle";
    if(fit){
      const margin=c.measureText(str).width/2+size*.15;
      x=clamp(x,380-w/2+margin,380+w/2-margin);
    }
    if(stroke){c.strokeStyle=stroke;c.lineWidth=size*.22;c.strokeText(str,x,y)}
    c.fillStyle=col;c.fillText(str,x,y);
  }
  function local(x,y,a=0){c.save();c.translate(x,y);c.rotate(a)}

  function paw(x,y,r,color){
    dot(x,y+r*.35,r*.67,color,null,0,r*.51);
    for(let j=0;j<4;j++)dot(x+(j-1.5)*r*.48,y-r*(j===0||j===3?.23:.64),r*.21,color,null,0,r*.28);
  }
  function striped(x,y,width,size,base=gold){
    rect(x,y,width,size,base,ink,2);
    for(let i=0;i+size*2<=width;i+=size*2)line([x+i,y+size,x+i+size*.7,y,x+i+size*1.68,y,x+i+size,y+size],null,0,ink);
  }
  function head(key,x,y,r,angle){
    const im=images[key];if(!im.naturalWidth)return;
    local(x,y,angle);const ratio=key==="ted"?1.08:key==="diana"?.82:key==="lara"?.94:.92;
    c.drawImage(im,-r*ratio,-r,r*2*ratio,2*r);c.restore();
  }
  function background(g){
    const sky=images.worlds,index=g.w,ox=380-w/2;
    rect(ox,0,w,h,"#000");
    if(sky.naturalWidth){
      c.imageSmoothingEnabled=false;
      const rise=g.camera*.095;
      c.drawImage(sky,index%3*512+2,Math.floor(index/3)*512+2,508,508,ox,0,w,h+rise);
      c.imageSmoothingEnabled=true;
    }
    if([0,3,5].includes(index)){
      // Faint moving silhouettes leave the contrast for the foreground.
      for(let i=0;i<4;i++){
        const x=ox-170+(i*377+t*(4+i))%(w+340),y=74+i*109+g.camera*.11;
        rect(x,y,117,7,"#10132a88");rect(x+16,y-8,64,8,"#10132a77");rect(x+36,y-15,32,7,"#10132a66");
      }
      for(let i=0;i<41;i++){
        const x=ox+(i*331)%w,y=(i*101+g.camera*.17)%h;
        rect(x,y,2.5,2.5,(i+t)%7<1?"#fff3b8":"#383075");
      }
    }
    if(index===3 || index===5){
      for(let i=0;i<62;i++){
        const x=ox+(i*397+Math.sin(t+i)*32+1900)%w,y=(i*77+t*(index===5?430:31))%h;
        if(index===3)rect(x,y,3,3,"#d9ffffaa");
        else line([x,y,x-4,y+14],"#6775f577",1.5);
      }
    }
  }
  function ladder(l){
    const x=l.x,y=Y(l.hi),len=l.hi-l.lo;
    if(len<6){striped(x-16,y+18,32,7);return}
    rect(x-14,y+rungs.first,28,len-rungs.first,"#020716df");
    for(let j=rungs.first;j<len;j+=rungs.step){
      rect(x-14,y+j,28,5,"#036cb1");rect(x-14,y+j,28,rungs.face,"#16e8f2");
    }
    for(const k of [-16,11]){
      rect(x+k,y-4,5,len+6,"#00cadf");rect(x+k,y-4,2,len+6,"#86ffff");
    }
  }
  function gear(x,y,angle,r=9){
    local(x,y,angle);
    for(let i=0;i<8;i++){c.rotate(Math.PI/4);rect(-2,-r-3,4,7,"#b9d9e7",ink,1)}
    dot(0,0,r,"#6784a5",ink,2);dot(0,0,r*.38,gold,ink,1.5);c.restore();
  }
  function platform(f){
    if(f.kind==="bridge"){
      const y=Y(f.y);
      line([f.a,y+9,f.end,y+9],"#54769c",2);
      for(let x=f.b+8;x<f.end;x+=17)rect(x,y+5,5,7,"#80ffcb");
      gear(f.a,y+9,f.b/17);
      if(f.b-f.a<2)return;
    }
    if(f.gone>.45)return;
    const x=f.a,y=Y(height(f,f.a)),size=f.b-f.a,tremble=f.fall>0?Math.sin(t*61)*2:0;
    if(f.range){
      if(f.kind==="lift"||f.kind==="counter"){
        for(const dx of [-28,28])line([x+39+dx,Y(f.base)-f.range-26,x+39+dx,Y(f.base)+10],ink,3);
        gear(f.origin,Y(f.base+f.range)-25,f.y*.05);
        if(f.kind==="counter"){
          const bal=Y(f.base+f.range-(f.y-f.base));
          line([f.origin,y,f.origin,Y(f.base+f.range)-26,f.origin+32,Y(f.base+f.range)-26,f.origin+32,bal],cream,2);
          rect(f.origin+22,bal,20,24,"#8eaed1",ink,2);striped(f.origin+22,bal+8,20,7);
        }
        rect(x+3,y-37,size-6,37,"#13406332",ink,2);
        striped(x+2,y-41,size-4,8);
      }
      if(f.kind==="rotor"){
        line([f.origin,Y(f.base),x+f.half,y],ink,13);
        line([f.origin,Y(f.base),x+f.half,y],theme.accent,6);
        gear(f.origin,Y(f.base),t*6/f.period,14);
      }
      if(f.kind==="gondola"){
        line([x+6,y,f.origin,Y(f.base)-174,f.b-6,y],ink,3);
        dot(f.origin,Y(f.base)-174,7,gold,ink);
        if(f.kind==="gondola"){
          rect(x+3,y-46,size-6,51,"#d92838",ink,3,11);
          rect(x+10,y-39,size-20,24,"#92e7f5",ink,2,5);line([x+39,y-39,x+39,y-15],ink,3);
        }
      }
      if(f.kind==="car"){
        rect(x-4,y+13,size+8,25,"#f64c40",ink,3,8);
        line([x+10,y+16,x+25,y,x+72,y,x+90,y+16],ink,3,"#b3e8fa");
        for(const dx of [19,86]){dot(x+dx,y+37,11,ink);dot(x+dx,y+37,5,"#becbe2")}
      }
    }
    if(f.kind==="tilt")gear((f.a+f.b)*.5,Y(f.y)+21,f.rise*.03,13);
    local(x,y+tremble);c.transform(1,-f.rise/size,0,1,0,0);
    if(f.gone>0)c.globalAlpha=.35;
    const belt=["left","right"].includes(f.kind),ice=f.kind==="ice",thin=f.kind==="fragile"||f.kind==="drop";
    const paint=f.kind==="drop"?"#5dcaff":thin?"#c7adfa":ice?(game.w===1?"#ff900e":"#82eaff"):theme.paint;
    rect(0,0,size,19,belt?"#1a2351":"#030312","#020111",2);
    if(belt){
      rect(0,0,size,3,theme.paint);rect(0,16,size,3,theme.paint);
      for(let j=12;j<size-6;j+=22){
        rect(j-5,5,10,9,"#4e6894");rect(j-2,7,4,5,ink);
      }
      const dir=Math.sign(DT.beltSpeed(game,f));
      for(let j=10+(t*53)%39;j<size-12;j+=39){
        const d=dir===-1?size-j:j;
        line([d-dir*5,4,d,9,d-dir*5,14],dir?gold:"#ff705c",4);
      }
    }else{
      // Stepped struts and paired rails keep each slope visible at 1×.
      const cells=Math.max(1,Math.round(size/32)),unit=size/cells;
      for(let j=0;j<cells;j++){
        for(let k=0;k<5;k++){
          const dx=unit/10,dy=3+k*2.5;
          rect(j*unit+k*dx,dy,dx+2,3.4,paint);
          rect((j+1)*unit-(k+1)*dx-2,dy,dx+2,3.4,paint);
        }
      }
      rect(0,-1,size,5,paint);rect(0,0,size,1.5,ice?cream:theme.accent);
      rect(0,15,size,4,paint);rect(0,19,size,2,theme.shade);
      if(ice||thin)rect(0,3,size,12,thin?"#7666b5":paint);
      if(thin)for(let j=7;j<size-9;j+=23)line([j,0,j+7,6,j+2,11,j+9,17],ink,2.4);
      if(ice)for(let j=3;j<size-20;j+=38)line([j,0,j+8,-3,j+18,-2,j+20,0],game.w===1?"#ffb834":cream,3);
      if(f.range||f.kind==="bridge")striped(0,4,size,11,f.kind==="bridge"?"#7affd9":gold);
      if(f.fall>0)rect(0,1,size*f.fall/f.delay,4,"#ff5427");
      if(f.kind==="drop")for(let j=12;j<size;j+=21)line([j-5,5,j,13,j+5,5],ink,3);
    }
    for(const end of [0,size-6]){
      rect(end,-2,6,6,cream,ink,1);
      rect(end,9,6,6,theme.accent);
    }
    c.restore();
  }
  function canBody(r,col){
    rect(-r*.86,-r*.91,1.72*r,1.82*r,col,ink,2,r*.25);
    rect(-r*.71,-r*.65,r*.22,1.3*r,"#ffffff56");
    for(const k of [-.83,.71])rect(-r*.96,k*r,1.92*r,r*.25,"#ffeba3",ink,1.5,2);
    paw(0,0,r*.56,cream);
  }
  function thing(kind,x,y,r,spin=0){
    local(x,y,spin);c.scale(r/16,r/16);
    if(kind==="tyre"||kind==="snow"||kind==="yarn"){
      dot(0,0,16,kind==="tyre"?"#344358":kind==="yarn"?"#e267c8":"#ecffff",ink,2.6);
      if(kind==="tyre"){
        dot(0,0,9,"#a5b5cd",ink);dot(0,0,5,ink);
        for(let i=0;i<10;i++){c.rotate(.628);line([0,-15,3,-12],ink,2)}
      }else if(kind==="yarn"){
        for(let i=0;i<4;i++){c.rotate(.76);dot(0,0,7,null,"#95386f",1.8,15)}
      }else dot(-4,5,6,"#bcdefb");
    }else if(kind==="burger"||kind==="shield"){
      rect(-16,-14,32,25,"#ffa82a",ink,2.5,11);
      rect(-17,-3,34,10,"#6a3523",ink,2,4);
      line([-17,-1,-6,-3,0,1,7,-2,16,0],"#85d533",4);
      for(let i=-8;i<=8;i+=8)dot(i,-8+(i===0?-2:0),1.4,cream);
    }else if(kind==="tool"||kind==="box"){
      const box=kind==="box";
      if(!box)rect(-6,-15,12,8,null,ink,3,2);
      rect(-16,-11,32,25,box?"#d58840":"#dc3944",ink,2,3);rect(-16,-6,32,4,ink);
      rect(-4,-10,8,box?22:11,box?"#ffca7b":"#b6c7cf",ink,1);
    }else if(kind==="bucket"){
      line([-14,-9,14,-9,10,14,-9,14],ink,2,"#3d97dc");dot(0,-9,15,"#99f7ff",ink,2,4);dot(0,-5,11,null,ink,2,10);
    }else if(kind==="hammer"){
      c.rotate(.55);rect(-4,-9,8,28,"#fd8d34",ink,2,2);rect(-15,-14,30,13,"#9db3c8",ink,2,3);rect(-12,-12,21,3,cream);
    }else if(kind==="helmet"){
      dot(0,0,14,gold,ink,2.4,13);rect(-17,3,34,7,"#ffb51f",ink,2,3);rect(-3,-14,6,14,cream,ink,1.5,3);
    }else if(kind==="boots"){
      line([-13,-13,1,-13,3,1,14,3,16,10,-13,10],ink,2.3,"#f36a46");line([-10,12,11,12,-8,16,10,16],ink);
    }else{
      canBody(15,({gold:"#ffb800",mint:"#6fc839",speed:"#12c7cc",bounce:"#ba56ff",big:"#9d2036"})[kind]||"#e43934");
      if(kind==="speed")line([3,-10,-6,1,2,1,-2,10],gold,4);
    }
    c.restore();
  }
  function device(d){
    const {x,kind}=d,y=Y(d.y);
    if(d.pendulum){
      if(kind==="hook"){
        line([d.origin-86,y,d.origin+86,y],ink,11);line([d.origin-86,y,d.origin+86,y],gold,3);
        gear(x,y,t*3);
      }
      line([x,y,d.bx,Y(d.by)],ink,7);line([x,y,d.bx,Y(d.by)],"#efb253",3.5);
      for(let n=16;n<d.length;n+=20){
        const u=n/d.length;
        dot(x+(d.bx-x)*u,y+(Y(d.by)-y)*u,2.5,cream);
      }
      const near=Math.hypot(game.p.x-d.bx,game.p.y+DT.hand-d.by)<38;
      dot(x,y,6,gold,ink);dot(d.bx,Y(d.by),11,null,ink,7);dot(d.bx,Y(d.by),11,null,near?"#78fff2":gold,4);
      if(kind==="hook")line([d.bx,Y(d.by)+9,d.bx+8,Y(d.by)+16,d.bx+15,Y(d.by)+8],gold,4);
    }else if(kind==="flag"){
      line([x,y,x,y-54],ink,5);
      line([x,y-54,x+28,y-46,x,y-34],ink,2,d.on?"#54ffc9":"#aab2cd");
      if(d.on)line([x+4,y-44,x+8,y-41,x+14,y-48],ink,2);
    }else if(kind==="load"){
      const ay=Y(game.L.rows[d.row].y+d.force+20);
      line([d.origin,ay,x,y-20],ink,7);line([d.origin,ay,x,y-20],cream,2);
      gear(d.origin,ay,t);dot(x,y-20,20,"#657595",ink,3);striped(x-18,y-27,36,12,"#ff6841");
    }else if(kind==="crate"){
      rect(d.force-20,y-6,40,7,d.on?"#51ffad":gold,ink,2);
      rect(x-18,y-37,36,36,"#bc6637",ink,3);
      for(const dir of [-1,1])line([x+dir*15,y-34,x-dir*15,y-4],"#ffd37b",5);
      if(!d.on)txt("←",x,y-55,20,gold);
    }else if(kind==="spring"){
      const a=d.pulse>.26?5:d.pulse>0?12+Math.sin(d.pulse*29)*d.pulse*40:12;
      line([x-15,y,x+12,y-a*.33,x-12,y-a*.67,x+11,y-a],cream,4);
      rect(x-21,y-a-7,42,9,game.w===1?"#ffb037":"#ef4051",ink,2,5);
      line([x-6,y-22,x,y-27,x+6,y-22],gold,4);
    }else if(DT.switches.includes(kind)){
      const color=d.on?"#4de8a2":gold;
      if(kind==="rod"||kind==="radio"){
        line([x,y-26,x,y-63],ink,5);
        dot(x,y-62,5,color,ink);
        if(d.on){
          for(let j=0;j<3;j++)dot(x,y-62,6+(t*16+j*8)%24,null,"#8cfff2aa",1.7);
        }
      }
      if(kind==="brake"){
        dot(x,y-20,20,"#747b89",ink,2.5);
        local(x,y-20,d.on?0:t);for(let i=0;i<4;i++){c.rotate(Math.PI/2);rect(-3,-19,6,11,color,ink,1)}
        c.restore();
      }
      if(kind==="coil"){
        line([x-26,y-40,x-26,y-22,x+26,y-22,x+26,y-40],ink,13);
        line([x-26,y-40,x-26,y-22,x+26,y-22,x+26,y-40],"#db3b4c",8);
        if(d.on && !game.unlocked){
          for(let i=0;i<3;i++)dot(x,y-33,(t*86+i*32)%96,null,"#83faffbb",2);
        }
      }
      rect(x-14,y-30,28,30,"#285278",ink,3,4);striped(x-13,y-9,26,7);
      line([x,y-17,x+(d.on?12:-12),y-41],ink,6);
      dot(x+(d.on?12:-12),y-41,8,color,ink,2);
      if(kind==="valve"){
        local(x,y-25,d.value*6);dot(0,0,16,null,ink,6);dot(0,0,16,null,"#f54439",3);
        for(let j=0;j<3;j++){c.rotate(2.094);line([0,0,0,16],"#f54439",3)}
        c.restore();
      }
      if(!d.on)txt("E",x+(["radio","rod"].includes(kind)?20:0),y-63+3*Math.sin(t*5),23,gold);
      if(kind==="valve"&&d.value>0)rect(x-20,y-51,40*Math.min(1,d.value/1.2),6,"#33eeaa",ink);
    }else{
      const heat=d.active?"#ff4b37":d.warn?gold:"#99e5f2";
      if(d.warn||d.active){
        rect(x-22,y-76,44,76,d.warn?"#ffc22b44":"#ff42395a");
        if(d.warn)txt("!",x,y-52+Math.sin(t*18)*4,32,gold);
      }
      if(kind==="bolt"){
        if(d.active)line([x-5,y-93,x+11,y-50,x-8,y-43,x+4,y],cream,6);
        rect(x-16,y-6,32,7,heat,ink,2);
      }else if(kind==="gate"){
        rect(x-12,y-33,24,33,heat,ink,2,3);
        local(x,y-30,d.active?0:-1.52);striped(-3,-4,49,9,"#ff6b5c");c.restore();
      }else if(kind==="wash"||kind==="steam"){
        rect(x-17,y-8,34,10,heat,ink,2,4);
        if(d.active)for(let j=0;j<7;j++)dot(x+6*Math.sin(j+t*20),y-(j*8+t*87)%59,7+j,kind==="wash"?"#64dcffcf":"#fff9d7c2");
      }else{
        const down=d.active?55:d.warn?13+Math.sin(t*23)*5:7;
        rect(x-7,y-91,14,down+10,"#8793aa",ink);
        if(kind==="arm")line([x-32,y-92,x+12,y-72,x,y-84+down],ink,9);
        rect(x-23,y-89+down,46,17,heat,ink,2,4);striped(x-21,y-86+down,42,9);
        if(kind==="magnet")for(const side of [-14,14])rect(x+side-6,y-76+down,12,14,"#e94249",ink);
      }
    }
  }

  function limb(coords,col,width){
    line(coords,ink,width+3);line(coords,col,width);
  }
  const sides=[-1,1];
  // Local canvas coordinates, measured from the simulated soles. The held
  // hand and the opposite shoe stay on their rungs for one full step.
  function ladderPose(p){
    const l=p.ladder,q=climbPhase(l,p.y),n=Math.floor(q),u=q-n;
    const hold=n%2?-1:1,arc=Math.sin(Math.PI*u),reach=ease(u);
    const rung=i=>(q-i)*rungs.step/martinScale,deck=(p.y-l.hi)/martinScale;
    const hands=sides.map(side=>{
      const grip=side===hold;
      let x=11/martinScale+(grip?0:6*arc), y=rung(n+4+(grip?0:2*reach-1));
      // At the last grip the free arm swings onto the beam. Transfer the
      // weight to that hand before letting go of the last rung.
      if(n>=-4){
        const swing=ease(q+4),free=side<0;
        x=11/martinScale+(free?10*swing+4*Math.sin(Math.PI*swing):0);
        y=free?mix(rung(-1),deck,swing)-5*Math.sin(Math.PI*swing):rung(0);
        const release=free?ease(q+1):ease(q+2);
        x=mix(x,14,release);y=mix(y,-16,release);
      }
      return {x:side*x,y,grip:n<-4?grip:side>0&&q<=-2};
    });
    const feet=sides.map(side=>{
      const brace=side===-hold;
      let y=rung(n+1+(brace?0:2*reach-1)),x=7+(brace?0:3*arc);
      if(n>=-1){
        const up=side<0?ease(q+1):ease(q/climbPhase(l,l.hi));
        y=mix(rung(side<0?-1:0),deck,up);x=mix(7,5,up);
      }
      return {x:side*x,y:Math.min(y,(p.y-l.lo)/martinScale)};
    });
    return {hands,feet,waist:-16,hip:0,tilt:0,bend:5};
  }
  // All offsets are visual. Rendering the same simulation state twice
  // gives the same contacts, including a paused or descending climber.
  function martinPose(p){
    if(p.ladder)return ladderPose(p);
    if(p.rope){
      const hipPull=ease(p.ropeTime/.11),legPull=ease((p.ropeTime-.04)/.14);
      const dx=clamp(p.grabDX/martinScale,-10,10),dy=clamp(-p.grabDY/martinScale,-6,6);
      const swing=clamp(p.rope.vx/310,-1,1),hip=mix(dx,-swing*5,hipPull);
      const hands=sides.map(side=>({x:side*11/martinScale,y:-DT.hand/martinScale}));
      const feet=sides.map(side=>({x:side*6+mix(dx,-swing*12,legPull),
        y:mix(dy-3,(-4+side*2)*Math.abs(swing),legPull)}));
      return {hands,feet,waist:-14+dy*(1-hipPull),hip,tilt:-hip/34,bend:3};
    }
    if(p.floor){
      if(!p.landing)return null;
      const load=clamp(p.impact/620,0,1)*ease(p.landing/poseTime.landing);
      const hands=sides.map(side=>({x:side*(14+6*load),y:-16-6*load}));
      const feet=sides.map(side=>({x:side*6,y:0}));
      return {hands,feet,waist:-15+7*load,hip:0,tilt:p.dir*.19*load,bend:2+7*load};
    }
    if(p.edge)return null;
    const push=ease(p.takeoff/poseTime.takeoff),tuck=p.flight?1-ease(Math.abs(p.vy)/315):0;
    const fall=ease(-p.vy/310),release=ease(p.release/poseTime.release);
    const lead=release?clamp(p.releaseVX/280,-1,1)*release:0;
    const lift=release?clamp(p.releaseVY/460,-1,1)*release:0;
    const hands=sides.map(side=>p.grip?{x:side*16,y:-51}:
      {x:side*(19+2*fall)+lead*6,y:-32-6*fall-10*push*side*p.dir-8*lift});
    const feet=sides.map(side=>({x:side*(8+3*push+3*tuck-3*fall)-8*lead,
      y:-(side===p.dir?10*push+10*tuck:7*tuck)+2*fall}));
    return {hands,feet,waist:-16-2*push,hip:0,tilt:.32*lead+.09*push*p.dir,bend:2+6*tuck};
  }
  function person(id,x,y,state,dir=1,phase=t*6){
    const player=id==="martin",climb=state==="climb",run=state==="run",
      motion=player&&["climb","swing","jump","reach","land"].includes(state)?martinPose(game.p):null,
      high=["cheer","hang","panic"].includes(state),sit=["duck","sad","tired"].includes(state),
      tilt=state==="trip"?-.54*dir:run?.1*dir:state==="sad"?.23:0,
      wave=motion?0:Math.sin(phase),bounce=Math.abs(wave)*(run?3:1);
    local(x,y);if(player)c.scale(martinScale,martinScale);c.rotate(tilt);
    const waist=motion?motion.waist:-15+(sit?8:0)-bounce,shoulders=waist-14;
    const top=player?"#ff7327":id==="lara"?"#e03269":"#8861e5";
    for(const [i,side] of sides.entries()){
      const a=motion?motion.feet[i].x:side*(run?wave*11:5);
      const b=motion?motion.feet[i].y:run?Math.min(0,side*wave*6):0;
      const hip=motion?motion.hip:0,knee=motion?(hip+a)*.5+side*(4+motion.bend):a+dir*3;
      limb([hip+side*4,waist,knee,waist*.47+b*.52-(motion?2:0),a,b-(player?5:3)],"#375276",6);
      rect(a-5+(climb?0:dir),b-(player?7:5),11,6,player&&game.p.powers.boots?"#ef4d26":"#653a29",ink,2,2);
    }
    if(motion){local(motion.hip,waist,motion.tilt);c.translate(0,-waist)}
    rect(-10,shoulders-3,20,20,top,ink,2,5);
    if(player){rect(-3,shoulders-2,6,15,"#00888c");rect(-10,waist-5,20,3,cream)}
    rect(-10,waist,20,4,ink);rect(-2,waist,5,4,gold);
    if(!motion)for(const side of sides){
      let handX=side*(run?10:14),handY=waist-1;
      if(run){handX=side*(12-wave*dir*6);handY=waist-9+side*wave*6}
      if(high){handX=side*12;handY=shoulders-20-wave*3}
      if(state==="wave"&&side===dir){handY=shoulders-16;handX=side*(19+wave*5)}
      if(state==="point"&&side===dir){handX=side*25;handY=shoulders+wave*3}
      if(state==="switch"){handX=side*16;handY=waist-9+Math.sin(t*16)*7}
      if(state==="shrug"){handX=side*20;handY=shoulders-4+wave*3}
      limb([side*7,shoulders+2,side*14,(handY+shoulders)*.5+3,handX,handY],player?"#128d94":top,5);
      dot(handX,handY,4,player?"#ffbc3e":"#ffc8a1",ink,1.7);
    }
    const hy=shoulders-12+(sit?2:0);
    head(id,dir*1.2,hy,player?16:17,state==="look"?-.31*dir:state==="roll"?.25*wave:wave*.045);
    if(state==="roll"){
      for(const side of [-1,1]){dot(side*4.5,hy,2,cream);dot(side*4.5+wave,hy-1,1,ink)}
    }
    if(player){
      const buffs=game.p.powers;
      if(buffs.helmet)thing("helmet",0,hy-13,13);
      if(buffs.shield)dot(0,-27,31,"#89f8ff26","#87ffff",2.5,35);
      if(buffs.hammer)thing("hammer",dir*25,shoulders+8*Math.sin(t*15),18,dir*Math.sin(t*15));
      if(buffs.speed)for(let j=0;j<3;j++)line([-dir*19,waist-j*5,-dir*(37+j*3),waist-j*5],"#bbfcff",2);
      if(state==="trip")for(let i=0;i<3;i++)txt("*",20*Math.sin(t*15+i*2),hy-17+i,17,gold);
    }
    if(motion){
      c.restore();
      const sin=Math.sin(motion.tilt),cos=Math.cos(motion.tilt);
      for(const [i,side] of sides.entries()){
        const {x:handX,y:handY}=motion.hands[i];
        const sx=motion.hip+side*8*cos+12*sin,sy=waist+side*8*sin-12*cos;
        const elbow=(sx+handX)*.5+side*(state==="swing"?9:6);
        limb([sx,sy,elbow,(handY+sy)*.5+3,handX,handY],"#128d94",5);
        dot(handX,handY,4,"#ffbc3e",ink,1.7);
        // The head hides the middle of the rung. Show the end through the grip.
        if(motion.hands[i].grip){
          line([handX+side,handY,handX+side*7,handY],ink,5);
          line([handX+side,handY,handX+side*7,handY],"#86ffff",rungs.face/martinScale);
        }
      }
    }
    c.restore();
  }
  // The watch cat in TEDOOM (TedoomArt.creature, k === "cat") supplies the
  // proportions and coat colours. Keep the grain fixed to each body part.
  function coatPattern(){
    const tile=document.createElement("canvas");
    tile.width=tile.height=48;
    const ctx=tile.getContext("2d");
    let seed=4267;
    for(let y=0;y<48;y+=2)for(let x=0;x<48;x+=2){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      ctx.fillStyle=seed&0x80000?"#fff2cf":"#140e16";
      ctx.globalAlpha=(seed>>>24)/1400;ctx.fillRect(x,y,2,2);
    }
    return c.createPattern(tile,"repeat");
  }
  const fur=coatPattern();
  const ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
  const mix=(a,b,u)=>a+(b-a)*u;

  function tedTail(swish,alert){
    // Lay out the segments from the hip. The tip follows with a slight lag.
    const spine=[-27,-29];
    for(let i=0;i<9;i++){
      const bend=.84-i*.097+.23*Math.sin(t*3.2-i*.5)+swish*i/9-alert*.24;
      spine.push(spine.at(-2)-Math.sin(bend)*7,spine.at(-1)-Math.cos(bend)*7);
    }
    c.save();c.lineCap=c.lineJoin="round";
    line(spine,ink,13);line(spine,"#55515a",10);line(spine,fur,10);
    for(let i=2;i<spine.length;i+=2){
      const x=spine[i],y=spine[i+1];
      line([spine[i-2]-2,spine[i-1],x-2,y],"#a59b946e",3);
      if(i%4===0)line([x-3,y+2,x+3,y-1],"#38343e",3);
    }
    dot(spine.at(-2),spine.at(-1),5,"#393640");
    c.restore();
  }

  function tedForeleg(side,sx,sy,px,py,bend,turn){
    const elbowX=(sx+px)*.5+side*bend,elbowY=(sy+py)*.5+Math.max(0,bend-4);
    const bones=[sx,sy,elbowX,elbowY,px,py];
    c.save();c.lineJoin=c.lineCap="round";
    line(bones,ink,19);line(bones,"#514c53",16);line(bones,"#807a82",13);
    line(bones,fur,14);
    line([sx-3,sy,elbowX-3,elbowY,px-3,py],"#ece1ca66",3);
    for(let i=0;i<3;i++){
      const u=.29+i*.24,first=u<.5,v=first?u*2:u*2-1;
      const [x,y,a,b]=first?[sx,sy,elbowX,elbowY]:[elbowX,elbowY,px,py];
      local(mix(x,a,v),mix(y,b,v),Math.atan2(b-y,a-x)-Math.PI/2);
      line([-side*7,-2,side*5,1,-side*7,2],null,0,"#38333f");c.restore();
    }
    c.restore();
    local(px,py,turn);
    dot(0,0,11,"#716b76",ink,2,6);
    dot(-1,-1,10,"#a09ba0",null,0,5);
    for(let i=-1;i<=1;i++){
      const x=i*5.5;
      dot(x,1,3.3,"#bdb6b4",null,0,3);
      line([x-2,3,x+2,3,x,7],null,0,"#fff1bf");
    }
    c.restore();
  }

  function tedPose(b,pose){
    // The last keyframe is the actual release point in engine.js. A changing
    // throw rate (including Lara's slowdown) moves the entire gesture with it.
    const preparing=b.next<=1.28&&game.state==="play";
    const follow=pose==="throw"?1-ease((.38-b.timer)/.38):0;
    const reach=preparing?ease((1.28-b.next)/.27):0;
    const lift=preparing?ease((.99-b.next)/.56):0;
    const cast=preparing?ease((.26-b.next)/.26):0;
    const windup=lift*(1-cast),low=reach*(1-lift);
    const gait=pose==="flee"?Math.sin(t*18):pose==="stomp"?Math.sin(t*14):0;
    const happy=pose==="cheer"||pose==="laugh",startle=pose==="scared";
    const bob=Math.sin(t*3.8);
    const hop=startle?15*Math.sin(Math.PI*clamp(b.timer/.65,0,1)):
      pose==="cheer"?Math.abs(Math.sin(t*9))*9:0;
    const lean=low*5-windup*7+cast*6+follow*7+(pose==="nervous"?Math.sin(t*28)*2:0);
    const crouch=(pose==="sit"?8:0)+low*6-windup*4+3*cast+3*follow;
    const chest=-36+crouch+1.4*bob+(happy?Math.sin(t*19)*3:0)+Math.abs(gait)*2;
    // Keep the can outside the face during the backswing and cradle it from below.
    const bx=mix(53+3*lift,35,cast),by=mix(-16-59*lift,-35,cast);
    return {preparing,follow,reach,windup,cast,gait,happy,startle,hop,lean,chest,bx,by};
  }

  function tedBody(b,pose,dir){
    const {preparing,follow,reach,windup,cast,gait,happy,startle,hop,lean,chest,bx,by}=tedPose(b,pose);
    const grooming=pose==="lick"&&!preparing;
    const look=(b.look||0)*dir,down=b.lookDown||0;
    const hx=lean+3*look+3,hy=chest-32+cast*3+(pose==="lick"?5:0);
    const bell=Math.sin(t*4)*1.4+windup*5-5*(cast+follow)-gait*2;
    dot(0,0,43-hop*.45,"#080611bd",null,0,4);
    local(pose==="flee"&&!preparing?Math.sin(t*9)*13:0,-hop*(1-reach));
    tedTail(.19*Math.sin(t*4.4)+windup*.32-follow*.36,startle);
    // Back feet support the body even while both front paws leave the beam.
    for(const side of [-1,1]){
      const x=side*21,y=-6+Math.min(0,side*gait*5);
      dot(x,y-11,15,"#48434e",ink,2,16);
      dot(x,y,12,"#746d78",ink,2,5);
      for(let j=-1;j<=1;j++)dot(x+j*5,y+1,3,"#96919a",null,0,2);
    }
    local(lean*.56,chest);
    dot(0,0,41,"#36313c",ink,2.5,28);
    dot(-2,-2,39,"#514c53","#837b80",1.6,25);
    dot(-4,4,26,"#6c646b",null,0,19);
    dot(0,0,40,fur,null,0,27);
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const x=side*(36-i*2),y=3+i*6;
      line([x,y-3,x-side*13,y,x-side*2,y+2],null,0,"#35323b");
    }
    line([-30,-8,-10,-4,10,-4,30,-8],ink,12);
    line([-30,-8,-10,-4,10,-4,30,-8],"#b63519",9);
    line([-29,-11,-10,-7,10,-7,29,-11],"#ff7640",2);
    line([0,-5,bell,6],"#f4b94f",3);
    local(bell,7,-bell*.08);
    dot(0,0,8,"#af641a",ink,2);dot(-1,-1,7,"#edb75b");
    rect(-4,-5,4,3,"#fff1bf");line([-6,2,6,2],ink,1.5);dot(0,3,1.6,ink);
    c.restore();c.restore();

    for(const side of [-1,1]){
      let px=side*(33+gait*2),py=-7+Math.min(0,-side*gait*11),bend=2,turn=0;
      if(pose==="cheer"||startle){px=side*43;py=chest-(startle?7:19)+Math.sin(t*13+side)*4;bend=7;turn=-side*2.7}
      if(pose==="point"&&side>0){px=53;py=chest+4;turn=-1.1}
      if(grooming&&side>0)continue;
      if(pose==="sit"){px=side*25;bend=4}
      if(side>0&&(preparing||follow)){
        const extension=Math.sin(follow*Math.PI);
        px=mix(px,bx+3,reach)+follow*5+extension*13;
        py=mix(py,by+10,reach)-follow*18-extension*9;
        bend=3+windup*8;turn=-reach*(1.2+windup)-follow;
      }
      tedForeleg(side,lean+side*25,chest+2,px,py,bend,turn);
    }
    // Retain Donkey Ted's own portrait and track Martin within the eye sockets.
    // A brief wince can overlap the telegraph without moving the throwing paw.
    const wince=ease(b.miss/(poseTime.miss*.35));
    local(hx,hy,(pose==="lick"?.23:0)-windup*.18+follow*.12+down*.07+.035*Math.sin(t*4)-wince*.13);
    head("ted",0,0,32,0);
    const blink=t%4.6>4.46||happy||pose==="sit";
    for(const side of [-1,1]){
      const ex=side*10-1.5,ey=-2-side*.75;
      if(wince>.35&&side<0)line([ex-5,ey-3,ex+3,ey,ex-5,ey+2],ink,3);
      else if(blink&&!wince)line([ex-4,ey-1,ex,ey+1,ex+4,ey-1],"#312a33",2.8);
      else{
        dot(ex,ey,4.1,"#d9ac52",ink,1.3,startle?4:3);
        dot(ex+look*1.5,ey+down,1.9,ink,null,0,2.5);
        dot(ex+look*1.5-1,ey-.8,1,cream);
        if(windup||pose==="nervous"||wince)line([ex-side*4,ey-2-wince*5,ex+side*5,ey-5],ink,2.4);
      }
    }
    if(wince)line([-7,13,-2,12-wince*2,4,13+wince*3],ink,2.5);
    else if(happy)dot(-1,13,4.5,"#e37383",ink,1.6,2+Math.abs(Math.sin(t*15))*2);
    c.restore();
    if(grooming){
      const lick=Math.sin(t*13);
      dot(hx+3,hy+15+lick*2,3,"#f28894",ink,1,4);
      tedForeleg(1,lean+25,chest+3,hx+10,hy+23+lick*3,11,2.8);
    }
    if(preparing)thing(b.ammo,bx,by,ammo[b.ammo][0],-.45*windup+.3*cast);
    if(!preparing&&(pose==="miss"||startle))txt(startle?"!?":"?!",hx+38,hy-19,20,startle?gold:"#a9ffff");
    if(pose==="nervous")dot(hx+31,hy+2,3,"#afffff",ink,1,5);
    if(pose==="sit")txt("Z",hx+35,hy-23,17,cream);
    c.restore();
    if(preparing){
      const marker=Math.min(86,dir>0?763-b.x:b.x+3);
      txt("!",marker,-79+Math.sin(t*24)*2,24,gold);
      line([marker-5,-54,marker+6,-49,marker+3,-60],cream,3);
    }
  }

  function cat(g){
    const b=g.ted,dir=b.dir||Math.sign(g.p.x-b.x)||1;
    local(b.x,Y(b.y));
    if([0,3,5].includes(g.w)){
      for(const s of [-1,1])line([s*61,0,s*42,-162],ink,3);
    }else if(g.w===2){
      for(const s of [-1,1])dot(s*45,14,12,ink,"#90a2b7",3);
      rect(-78,-4,156,20,"#e43643",ink,3,7);
    }else{
      for(const s of [-1,1])rect(s*49-8,-110,16,114,"#556880",ink);
    }
    striped(-75,0,150,14,theme.accent);
    if(g.state==="won"&&g.L.id===29)c.translate(-Math.min(240,(g.outro||0)*144),0);
    c.scale(dir,1);
    tedBody(b,b.pose,dir);
    c.restore();
  }
  function actors(g){
    const p=g.p,dir=g.goal.x>380?-1:1,won=g.state==="won";
    const mood=won?"cheer":g.reaction>0?"point":g.near?"panic":g.slow?"switch":g.ted.next<1?"point":t%7>5.8?"roll":"wave";
    const gx=g.goal.x,gy=Y(g.goal.y);
    if(!g.unlocked){
      const bx=gx+dir*34;
      rect(bx-6,gy-57,12,57,"#fa543e",ink,2,3);
      for(let j=0;j<4;j++)line([bx-5,gy-8-j*13,bx+5,gy-13-j*13],cream,4);
      dot(bx,gy-60,6,gold,ink);
    }
    if(g.unlocked)txt("LARA",gx,gy-73+2*Math.sin(t*4),19,gold);
    person("lara",gx,gy,mood,dir);
    if(g.L.diana){
      const x=dir===-1?46:714,y=Y(g.top+20);
      rect(x-31,y,62,10,"#874695",ink,2,4);
      person("diana",x,y,g.reaction>0?"roll":g.dianaAt-t<1.2?"switch":p.stun>0?"cheer":"shrug",-dir);
      if(g.dianaAt-t<1.2)txt("!",x+dir*23,y-53,24,gold);
    }
    cat(g);
    if(!p.immune||p.stun>0||Math.floor(t*13)%2===0||g.time<1){
      const state=won?"cheer":g.state==="lost"?"sad":p.stun>0?"trip":p.ladder?"climb":p.rope?"swing":p.edge?"hang":p.floor&&p.landing?"land":g.reaction>0&&p.floor?"switch":p.grip&&!p.floor?"reach":
        !p.floor?"jump":p.duck?"duck":Math.abs(p.vx)>12?"run":g.left<18?"tired":p.idle>3?"look":"idle";
      let under=-Infinity;
      for(const f of g.floors)if(!f.gone&&p.x>=f.a&&p.x<=f.b&&height(f,p.x)<=p.y+1)under=Math.max(under,height(f,p.x));
      if(p.y-under<185)dot(p.x,Y(under),16-(p.y-under)*.04,"#09051bc9",null,0,4);
      person("martin",p.x,Y(p.y),state,p.dir,state==="run"?p.walk:t*5);
    }
    if(g.ted.drop){
      const tx=g.ted.targetX,ty=Y(g.ted.targetY);
      line([tx-17,ty-6,tx+17,ty-6],"#ff6044",4);txt("!",tx,ty-30,27,gold);
    }
    if(g.L.wind){
      const d=g.wind/g.L.wind;line([375,Y(g.top)-8,375,Y(g.top)-59],ink,3);
      line([375,Y(g.top)-59,375+d*55,Y(g.top)-43+Math.cos(t*8)*4,375,Y(g.top)-40],ink,2,"#ff5148");
    }
  }
  function render(g,delta){
    const box=canvas.getBoundingClientRect(), ratio=Math.min(window.devicePixelRatio||1,700/Math.max(1,box.height));
    if(!box.width||!box.height)return;
    const cw=Math.round(box.width*ratio),ch=Math.round(box.height*ratio);
    if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
    game=g;theme=worlds[g.w];t=g.time;
    // A full view at street level keeps Ted's wind-up visible. Zoom only
    // on a climb or landing so a short jump does not move the camera.
    if(g.p.floor||g.p.ladder)g.focusY=g.p.y;
    const aim=g.top>=660?clamp(((g.focusY||0)-35)*.43,0,175):0;
    g.zoom=Math.min(Math.max(0,g.p.y),(g.zoom||0)+(aim-(g.zoom||0))*(1-Math.exp(-delta*4)));
    scale=Math.min(cw/790,ch/(g.top+260-g.zoom));
    w=cw/scale;h=ch/scale;
    g.camera=Math.max(0,g.top+260-h);
    floorY=h-53+g.camera-Math.max(0,h-g.top-260)*.55;
    c.setTransform(scale,0,0,scale,cw/2-380*scale,0);
    c.lineCap="butt";c.lineJoin="bevel";
    background(g);
    if(g.shake)c.translate(Math.sin(t*139)*g.shake*13,Math.cos(t*118)*g.shake*9);
    // Keep the top two rungs visible in front of the beam up to the last grip.
    for(const f of g.floors)platform(f);
    for(const l of g.ladders){
      ladder(l);
      if(l.hi-l.lo>5)for(const dir of [-1,1])rect(l.x+dir*13-3,Y(l.lo)-5,6,6,gold,ink,1);
    }
    for(const d of g.devices)device(d);
    for(const i of g.items)if(!i.taken){
      const y=Y(i.y)+Math.sin(t*4+i.x)*3;
      const a=t*3+i.x;
      dot(i.x,y,21+Math.sin(a)*2,i.kind==="gold"?"#ffb60021":"#2dfaff27");
      local(i.x,y);
      if(i.kind==="gold")c.scale(.84+.16*Math.cos(a*2),1);
      if(i.kind==="shield")c.scale(1+.11*Math.sin(a),1-.08*Math.sin(a));
      if(i.kind==="speed")for(let j=0;j<3;j++)line([-13,-8+j*7,-25-Math.sin(a+j)*6,-8+j*7],cream,2);
      if(i.kind==="helmet")dot(0,0,24+Math.sin(a)*2,null,"#ffff99bb",2);
      if(i.kind==="boots")c.translate(0,-Math.abs(Math.sin(2*a))*9);
      thing(i.kind,0,0,i.kind==="gold"?14:16,Math.sin(a)*(i.kind==="hammer"?.85:.21));
      c.restore();
      const x=i.x+Math.sin(a)*19,sy=y+Math.cos(a)*19;
      line([x-4,sy,x+4,sy],cream,2);line([x,sy-4,x,sy+4],cream,2);
    }
    actors(g);
    for(const b of g.shots){
      const y=Y(b.y);
      if(b.target){
        line([b.x,y,b.target.x,Y(b.target.y+44)],"#66f5ffc2",4);
        dot(b.x,y,b.r+5,null,"#afffff",2.5);
      }
      if(b.type==="mint"&&b.age>2.55){
        dot(b.x,y,40,"#8afa0140","#e4ff8f",2);txt("!",b.x,y-27,20,gold);
      }
      thing(b.type,b.x,y,b.r,b.spin);
    }
    for(const f of g.fx){
      const age=.72-f.life;c.globalAlpha=clamp(f.life*3,0,1);
      for(let i=0;i<f.n;i++){
        const a=i*5.43;
        dot(f.x+Math.cos(a)*age*54,Y(f.y)-age*(47+23*Math.sin(a))+age*age*69,f.life*4,f.color);
      }
      if(f.label)txt(f.label,f.x,Y(f.y)-25-age*61,22,f.color,ink,true);
      c.globalAlpha=1;
    }
    if(g.state==="won"){
      const u=g.outro||0;
      for(let i=0;i<(g.L.id===29?175:54);i++){
        const x=g.goal.x+Math.cos(i*17)*u*(130+i*5),y=Y(g.top)-20-(150+i%13*31)*u+260*u*u;
        local(x,y,u*(i%7+3));rect(-3,-5,6,10,[gold,cream,"#ff4245","#22e0ac"][i%4]);c.restore();
      }
      if(g.L.id===29&&u>.32)txt("Lara ist frei!",380,h*.43,66,gold);
    }
    if(g.flash>0)rect(380-w/2,0,w,h,"#effdff42");
  }
  Object.assign(DT,{render,images,martinPose,martinScale});
})();
