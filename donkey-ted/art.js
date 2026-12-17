"use strict";
(() => {
  const {worlds,clamp,height,ammo}=DT, ink="#09051b", cream="#fff8df", gold="#ffce30";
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
  function txt(str,x,y,size,col=cream,stroke=ink){
    c.font=Math.round(size*1.3)+"px Arcade, monospace";c.textAlign="center";c.textBaseline="middle";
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
    rect(x-14,y,28,len,"#020716df");
    for(let j=4;j<len;j+=12){
      rect(x-14,y+j,28,5,"#036cb1");rect(x-14,y+j,28,3,"#16e8f2");
    }
    for(const k of [-16,11]){
      rect(x+k,y-4,5,len+6,"#00cadf");rect(x+k,y-4,2,len+6,"#86ffff");
    }
  }
  function platform(f){
    if(f.gone>.45)return;
    const x=f.a,y=Y(height(f,f.a)),size=f.b-f.a,tremble=f.fall>0?Math.sin(t*61)*2:0;
    if(f.range){
      if(f.kind==="lift"){
        for(const dx of [-28,28])line([x+39+dx,Y(f.row*110)-f.range-26,x+39+dx,Y(f.row*110)+10],ink,3);
        rect(x+3,y-37,size-6,37,"#13406332",ink,2);
        striped(x+2,y-41,size-4,8);
      }
      if(f.kind==="gondola"||f.kind==="swing"){
        line([x+6,y,f.origin,Y(f.row*110)-167,f.b-6,y],ink,3);
        dot(f.origin,Y(f.row*110)-167,7,gold,ink);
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
    local(x,y+tremble);c.transform(1,-f.rise/size,0,1,0,0);
    if(f.gone>0)c.globalAlpha=.35;
    const belt=["left","right"].includes(f.kind),ice=f.kind==="ice",thin=f.kind==="fragile";
    const paint=thin?"#c7adfa":ice?(game.w===1?"#ff900e":"#82eaff"):theme.paint;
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
      if(f.range)striped(0,4,size,11);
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
    if(kind==="rope"){
      line([x,y,d.bx,Y(d.by)],ink,7);line([x,y,d.bx,Y(d.by)],"#efb253",3.5);
      dot(x,y,6,gold,ink);dot(d.bx,Y(d.by),10,null,ink,5);dot(d.bx,Y(d.by),10,null,gold,2.5);
    }else if(kind==="spring"){
      const a=d.pulse>0?20:12;
      line([x-15,y,x+12,y-4,x-12,y-8,x+11,y-a],ink,4);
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
        const down=d.active?55:7;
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
  function person(id,x,y,state,dir=1,phase=t*6){
    const player=id==="martin",climb=state==="climb",run=state==="run",jump=state==="jump",
      high=["cheer","hang","panic"].includes(state),sit=["duck","sad","tired"].includes(state),
      tilt=state==="trip"?-.54*dir:run?.1*dir:state==="sad"?.23:0,
      wave=Math.sin(phase),bounce=Math.abs(wave)*(run?3:1);
    local(x,y);c.scale(player?1.09:1,player?1.09:1);c.rotate(tilt);
    const waist=-15+(sit?8:0)-bounce, shoulders=waist-14;
    const top=player?"#ff7327":id==="lara"?"#e03269":"#8861e5";
    for(const side of [-1,1]){
      const a=side*(run?wave*11:jump?10:5),b=climb?-7+wave*side*6:jump&&side===dir?-10:run?Math.min(0,side*wave*6):0;
      limb([side*4,waist,a+dir*3,waist*.47+b*.52,a,b-3],"#375276",6);
      rect(a-5+dir,b-5,11,6,"#653a29",ink,2,2);
    }
    rect(-10,shoulders-3,20,20,top,ink,2,5);
    if(player){rect(-3,shoulders-2,6,15,"#00888c");rect(-10,waist-5,20,3,cream)}
    rect(-10,waist,20,4,ink);rect(-2,waist,5,4,gold);
    for(const side of [-1,1]){
      let handX=side*(run?10:14),handY=waist-1;
      if(run){handX=side*(12-wave*dir*6);handY=waist-9+side*wave*6}
      if(high||jump){handX=side*(jump?19:12);handY=shoulders-(jump?6:20)-wave*3}
      if(climb){handX=side*14;handY=shoulders-6+side*wave*10}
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
      if(buffs.boots)for(const s of [-1,1])rect(s*6-5,-5,11,6,"#ef4d26",ink,1,2);
      if(state==="trip")for(let i=0;i<3;i++)txt("*",20*Math.sin(t*15+i*2),hy-17+i,17,gold);
    }
    c.restore();
  }
  function cat(g){
    const b=g.ted, pose=b.pose, dir=b.dir||Math.sign(g.p.x-b.x)||1;
    const bob=Math.sin(t*5), nervous=Math.sin(t*30), wait=b.next;
    const lift=pose==="lift",raise=pose==="windup",toss=pose==="throw",reach=pose==="reach";
    const x=b.x,y=Y(b.y),carrier=g.w;
    local(x,y);
    if([0,3,5].includes(carrier)){
      for(const s of [-1,1])line([s*61,0,s*42,-162],ink,3);
    }else if(carrier===2){
      for(const s of [-1,1])dot(s*45,14,12,ink,"#90a2b7",3);
      rect(-78,-4,156,20,"#e43643",ink,3,7);
    }else{
      for(const s of [-1,1])rect(s*49-8,-110,16,114,"#556880",ink);
    }
    striped(-75,0,150,14,theme.accent);
    const leap=pose==="scared"?14:pose==="cheer"?Math.abs(bob)*11:pose==="stomp"?Math.abs(nervous)*5:0;
    c.translate(pose==="flee"?Math.sin(t*9)*23:pose==="nervous"?nervous*3:0,-leap);
    if(g.state==="won" && g.L.id===29)c.translate(-Math.min(240,(g.outro||0)*144),0);
    c.scale(1.13,1.13);
    c.scale(dir,1);
    c.beginPath();c.moveTo(-18,-12);c.bezierCurveTo(-61,-5,-72,-30,-55,-40+bob*7);
    c.lineWidth=16;c.strokeStyle=ink;c.stroke();c.lineWidth=10;c.strokeStyle="#838694";c.stroke();
    const sit=pose==="sit"?10:0;
    dot(0,-22+sit*.55,31,"#757985",ink,3,26-sit*.45);dot(4,-14,17,"#ceced0",null,0,12);
    for(const side of [-1,1])dot(side*22,-5+(pose==="flee"?side*nervous*4:0),11,"#a3a4aa",ink,2,6);
    const hy=-49+sit+bob*2+(pose==="laugh"?nervous*4:0)+(reach?10:0);
    head("ted",reach?9:raise?-10:3,hy,34,raise?-.25:pose==="lick"?.28:pose==="scared"?-.15:bob*.055);
    if(pose==="laugh"||pose==="cheer")dot(6,hy+13,7,"#cc4751",ink,2,4+Math.abs(nervous)*2);
    if(pose==="scared")txt("!?",43,-73,28,gold);
    if(pose==="nervous")dot(34,-49+bob*3,3,"#afffff",ink,1,5);
    if(pose==="sit")txt("Z",33,-61+bob*5,17,cream);
    const bx=raise?-34:lift?33:49, by=raise?-79:lift?-49:-17;
    if(reach||raise||lift)thing(b.ammo,bx,by,ammo[b.ammo][0],bob*.24);
    for(const side of [-1,1]){
      let px=side*24,py=-15+bob*2;
      if(reach||raise||lift){px=bx+side*13;py=by+6}
      if(toss){px=48+side*9;py=-34+side*8}
      if(pose==="cheer"){px=side*39;py=-60+bob*4}
      if(pose==="point"&&side===1){px=47;py=-11+bob*6}
      if(pose==="lick"&&side===1){px=10;py=-29;dot(5,hy+16,4,"#ff7f93")}
      limb([side*20,-26,px,py],"#878793",12);dot(px,py,9,"#b7b6bc",ink,2,8);
      for(let j=-1;j<=1;j++)dot(px+4*j,py+3,1.45,"#797b89");
    }
    if(wait<1.28){
      txt("!",66,-58+3*nervous,29,"#ffdd39");
      line([47,-35,68,-29,61,-38],cream,3);
    }
    c.restore();
  }
  function actors(g){
    const p=g.p,dir=g.goal.x>380?-1:1,won=g.state==="won";
    const mood=won?"cheer":g.near?"panic":g.slow?"switch":g.ted.next<1?"point":t%7>5.8?"roll":"wave";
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
      const x=dir===-1?66:694,y=Y(g.top+38);
      rect(x-31,y,62,10,"#874695",ink,2,4);
      person("diana",x,y,g.dianaAt-t<1.2?"switch":p.stun>0?"cheer":"shrug",-dir);
      if(g.dianaAt-t<1.2)txt("!",x+dir*23,y-53,24,gold);
    }
    cat(g);
    if(!p.immune||p.stun>0||Math.floor(t*13)%2===0||g.time<1){
      const state=won?"cheer":g.state==="lost"?"sad":p.stun>0?"trip":p.ladder?"climb":p.edge||p.rope?"hang":
        !p.floor?"jump":p.duck?"duck":Math.abs(p.vx)>12?"run":g.left<18?"tired":p.idle>3?"look":"idle";
      if(p.floor)dot(p.x,Y(p.y),15,"#162b496e",null,0,4);
      person("martin",p.x,Y(p.y),state,p.dir,["run","climb"].includes(state)?p.walk:t*5);
    }
    if(g.w===3){
      const d=g.wind/73;line([375,Y(g.top)-8,375,Y(g.top)-59],ink,3);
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
    for(const l of g.ladders)ladder(l);
    for(const f of g.floors)platform(f);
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
      if(f.label)txt(f.label,clamp(f.x,80,680),Y(f.y)-25-age*61,22,f.color);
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
  Object.assign(DT,{render,images});
})();
