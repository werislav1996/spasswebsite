/* Kleine, auf dem Pixelraster gezeichnete Ergänzungen zu den TEDOOM-Atlanten.
   Die Laufbewegung der Waffen und Figuren kommt aus der Simulationszeit. */
globalThis.TedoomArt=(()=>{
  'use strict';
  const clamp=n=>Math.min(1,Math.max(0,n)),iron='#24242b',gold='#edb75b',ivory='#fff1bf';
  function sheet(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  function ink(g){
    g.imageSmoothingEnabled=false;
    const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h);};
    const oval=(x,y,w,h,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();};
    const path=(col,...p)=>{g.fillStyle=col;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill();};
    const rod=(x,y,u,v,r,col)=>{g.strokeStyle=col;g.lineWidth=r;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();};
    const label=(str,x,y,n,col=ivory)=>{g.fillStyle=col;g.font='bold '+n+'px monospace';g.textAlign='center';g.fillText(str,x,y);};
    return {box,oval,path,rod,label};
  }
  function ted(g,r,x,y,w,frame=0){
    const a=r.images.tedExpressions;g.drawImage(a,frame%3*a.width/3,Math.floor(frame/3)*a.height/2,a.width/3,a.height/2,x,y,w,w);
  }
  // The receiver, both cartridges and Web Audio use these same cues, in seconds.
  const reload={back:.32,forward:.52,break:.25,eject:[.43,.51],seat:[.83,.97],close:1.19};
  // Parts share a pixel grid with the origin at the bottom centre of the view.
  // Grain is fixed to each part so it cannot shimmer when the action cycles.
  function gunPart(r,id,frame,paint){
    return r.fireFrame('shotgun-'+id,frame,240,g=>{
      g.translate(120,180);
      const {box,path,rod,oval}=ink(g);
      function finish(x,w,stops){
        const gradient=g.createLinearGradient(x,0,x+w,0);
        stops.forEach((c,i)=>gradient.addColorStop(i/(stops.length-1),c));
        return gradient;
      }
      const steel=['#121117','#37343a','#777679','#d5c8b1','#777477','#53545b','#3b393d','#26252c','#101016','#373438'];
      const walnut=['#1b0d0b','#793419','#ba6433','#713218','#4e2318','#220f0b'];
      function tube(x,y,w,b,end,radius){
        // Curved specular bands widen towards the breech.
        const height=end-y;
        for(let j=0;j<=height;j++){
          const t=j/height,c=x+(b-x)*t,h=w+(radius-w)*t;
          const left=Math.round(c-h),width=Math.round(c+h)-left;
          box(left-1,y+j,width+2,1,'#100c0e');
          box(left,y+j,width,1,finish(left,width,steel));
          if(j===0||j===2||j===height-3)box(left+1,y+j,width-2,1,j===2?'#f3deac77':'#130e11cc');
        }
      }
      function pin(x,y){
        oval(x,y,2.5,2.5,'#17141a');oval(x,y,1.8,1.8,'#d6ac69');
        rod(x-1,y+1,x+1,y-1,1,'#392321');
      }
      paint({box,path,rod,oval,finish,steel,walnut,tube,pin,g});
      const img=g.getImageData(0,0,240,240),d=img.data;
      let seed=91;
      for(let i=0;i<d.length;i+=4)if(d[i+3]){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const tone=(seed>>>28)-8;
        for(let k=i;k<i+3;k++)d[k]=Math.round((d[k]+tone)/8)*8;
        d[i+3]=d[i+3]<100?0:255;
      }
      g.putImageData(img,0,0);
    });
  }
  // Camera-space mesh, +Z down the bores. Inverse depth resolves the inside
  // of each chamber, the moving extractor and the stock at the hinge.
  function doubleGun(r,opts,pose,paw){
    const {elapsed:t,drop,recoil}=pose,still=opts.reducedMotion;
    const ease=n=>clamp(n)**2*(3-2*clamp(n));
    const open=ease((t-reload.break+.12)/.22)*ease((reload.close+.13-t)/.22);
    const kick=still?0:Math.sin(Math.PI*clamp(t/.21));
    const walk=still?0:Math.sin(r.walkClock)*r.motionAmount;
    const W=320,H=220,g=r.g,scale=Math.min(r.width/400,r.height/330);
    if(!r.twinBuffer){
      const canvas=sheet(W,H),ctx=canvas.getContext('2d');
      r.twinBuffer={canvas,ctx,image:ctx.createImageData(W,H),z:new Float32Array(W*H)};
    }
    const {canvas,ctx,image,z}=r.twinBuffer,pixels=image.data;
    const yaw=-.065-open*.29+walk*.038,roll=.072+open*.24-walk*.045;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cr=Math.cos(roll),sr=Math.sin(roll);
    function transform(pitch){
      const c=Math.cos(pitch),s=Math.sin(pitch);
      return (x,y,d)=>{
        const v=(y+.52)*c+(d-.86)*s-.52,w=(d-.86)*c-(y+.52)*s;
        const u=x*cy+w*sy,depth=5.56+w*cy-x*sy-recoil*.022;
        return [u*cr-v*sr+.21+open*.33,v*cr+u*sr-2.1+kick*.1,depth];
      };
    }
    const barrels=transform(.12*kick-open*1.03),stock=transform(.12*kick+open*.32);
    const project=([x,y,d])=>[W/2+x*300/d,H-165-y*300/d,1/d];
    const muzzle=[-.49,.49].map(x=>project(barrels(x,.14,7.7)));
    const signature=[yaw,open,kick,recoil,open?t:0,still].join('/');
    let seated=0,hand;
    const shells=reload.eject.map((cue,i)=>{
      const age=t-cue,load=ease((t-reload.seat[i]+.15)/.15);
      if(age<0||load===1)seated++;
      return {age,load};
    });
    Object.assign(pose,{open,seated,muzzle,mesh:true,frame:t<.13?'fire':t<.35?'break':t<.68?'eject':t<1.1?'load':t<1.32?'close':'idle',
      eject:clamp((t-reload.eject[0])/.25),load:clamp((t-reload.seat[0])/.31)});
    if(r.twinBuffer.signature!==signature){
      z.fill(0);pixels.fill(0);
      function triangle(a,b,c,color){
        const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),x1=Math.min(W-1,Math.floor(Math.max(a[0],b[0],c[0])));
        const y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),y1=Math.min(H-1,Math.floor(Math.max(a[1],b[1],c[1])));
        const bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1],area=bx*cy-by*cx;
        if(Math.abs(area)<.001)return;
        for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
          const u=((x-a[0])*cy-(y-a[1])*cx)/area,v=((y-a[1])*bx-(x-a[0])*by)/area;
          if(u<-.00001||v<-.00001||u+v>1.00001)continue;
          const depth=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]),n=y*W+x;
          if(depth<z[n])continue;
          z[n]=depth;
          const grain=((x*31+y*67+x*y*7)&15)-7;
          pixels[n*4]=(color>>16)+grain;pixels[n*4+1]=((color>>8)&255)+grain;
          pixels[n*4+2]=(color&255)+grain;pixels[n*4+3]=255;
        }
      }
      function quad(a,b,c,d,color){
        triangle(a,b,c,color);triangle(c,d,a,color);
      }
      // Lathed profiles include annular end faces and recessed bore walls.
      function lathe(model,x,y,profile,count=32){
        let prev;
        for(const [d,radius,paint] of profile){
          const ring=[];
          for(let i=0;i<count;i++){
            const a=i*2*Math.PI/count;
            ring.push(project(model(x+radius*Math.cos(a),y+radius*Math.sin(a),d)));
          }
          if(prev)for(let i=0;i<count;i++){
            const j=(i+1)%count,a=(i+.5)*2*Math.PI/count;
            const color=typeof paint==='function'?paint(a):paint;
            quad(prev[i],prev[j],ring[j],ring[i],color);
          }
          prev=ring;
        }
      }
      function block(model,x,y,d,w,h,l,top,side,end){
        const p=(u,v,k)=>project(model(x+u*w,y+v*h,d+k*l));
        const a=p(0,0,0),b=p(1,0,0),c=p(1,1,0),e=p(0,1,0);
        const f=p(0,0,1),q=p(1,0,1),j=p(1,1,1),k=p(0,1,1);
        quad(a,b,c,e,end);quad(c,e,k,j,top);quad(a,b,q,f,side);
        quad(a,e,k,f,side);quad(b,c,j,q,side);quad(f,q,j,k,end);
      }
      const steel=a=>{
        const l=Math.max(0,Math.sin(a-.53+roll)),shine=Math.pow(l,38);
        const v=26+Math.round(68*l+113*shine+49*Math.max(0,Math.cos(a+.18))**12);
        return (v-4)*65536+v*256+v+9;
      };
      const brass=a=>Math.sin(a-.4)>.8?0xffdc84:Math.sin(a)>.1?0xc88539:0x693513;
      const dark=0x15141c,edge=0xbab9b1;
      // Walnut fore-end, checkering and rib with front bead.
      block(barrels,-.87,-.83,.85,1.74,.59,3.96,0x9b5025,0x54210e,0x381613);
      for(let j=0;j<13;j++)block(barrels,-.9,-.75,1+j*.27,1.8,.54,.06,0xd9833d,0x411810,dark);
      block(barrels,-.086,.23,0,.172,.21,7.72,0x635f5d,dark,edge);
      for(let j=0;j<23;j++)block(barrels,-.08,.44,.2+j*.315,.16,.014,.075,dark,dark,dark);
      block(barrels,-.054,.45,7.51,.108,.16,.13,0xffe1a7,0xb44811,0xff6319);
      for(const sign of [-1,1]){
        const x=sign*.49;
        lathe(barrels,x,0,[[7.7,.345],[7.56,.372,edge],[7.39,.372,steel],[7.38,.352,dark],
          [1.72,.443,steel],[1.68,.463,edge],[1.59,.463,steel],[1.56,.44,dark],
          [.31,.484,steel],[.26,.49,edge],[.04,.49,steel],[0,.464,edge],
          [0,.396,0x645d53],[-.015,.372,0xeadabe],[.05,.344,0x4c4849],[.18,.34,0x262532],
          [.7,.324,0x0b0b11],[7.7,.292,0x040408],[7.7,.345,edge]]);
        const {age,load}=shells[(sign+1)/2];
        if(age>=.26&&load===0||still&&age>=0&&load<1)continue;
        const u=age>=0&&age<.26?age/.26:0,reach=age>=.26?1-load:0;
        const spin=u*5*sign+reach*.64,cs=Math.cos(spin),sn=Math.sin(spin);
        const cartridge=(a,b,d)=>{
          const v=barrels(x+a*cs+d*sn,b,d*cs-a*sn-u*1.6-reach*1.1);
          v[0]+=sign*u*2.3+reach*1.5;v[1]+=u*(4-3*u)-reach*1.2;
          return v;
        };
        if(reach)hand=project(cartridge(.25,-.2,0));
        lathe(cartridge,0,0,[[.93,0],[.93,.295,0x6c1410],[.16,.295,a=>Math.sin(a)>.55?0xfc5030:0xa31c12],
          [.16,.32,brass],[-.05,.32,brass],[-.05,.364,0xffd365],[-.095,.364,brass],
          [-.098,.322,0xffe697],[-.098,.28,0x965820],[-.098,.135,0xeeb050],
          [-.1,.1,0x63351a],[-.1,.043,0xffe5ae],[-.1,0,age<0?dark:0xd19757]],24);
      }
      block(stock,-.92,-.87,-1.96,1.84,.69,2.85,0x543322,0x683118,dark);
      // Bevelled breech with a taper into the grip. The shifting highlights
      // follow the turned faces instead of a stripe on the screen.
      const rings=[[-2.25,.67],[-1.48,.79],[-.36,.99],[0,1]];
      for(let i=1;i<rings.length;i++){
        const cross=([d,w])=>[[-1,-.45],[-1,.18],[-.96,.31],[-.82,.46],[-.66,.5],
          [.66,.5],[.82,.46],[.96,.31],[1,.18],[1,-.45]].map(([x,y])=>project(stock(x*w,y,d)));
        const a=cross(rings[i-1]),b=cross(rings[i]);
        const finish=[0x372624,0x615857,0xb9b2a4,0x827975,0x39383e,0x68625d,0x302c2f,0x211c21,0x4b2618];
        for(let j=0;j<finish.length;j++)quad(a[j],a[j+1],b[j+1],b[j],finish[j]);
        if(i===rings.length-1)for(let j=1;j<b.length-1;j++)triangle(b[0],b[j],b[j+1],0x413a3b);
      }
      block(stock,-.72,.5,-.12,1.44,.02,.11,edge,dark,dark);
      for(const side of [-1,1]){
        for(let i=0;i<3;i++){
          const x=side*(.58-i*.082);
          block(stock,x-.013,.5,-1.93+i*.18,.026,.02,1.73-i*.18,0xc6985b,dark,dark);
        }
        block(stock,side*.29-.079,.5,-.34,.158,.108,.27,edge,0x71665b,dark);
        block(stock,side*.295-.051,.608,-.33,.102,.009,.20,0x2a2623,dark,dark);
        for(const d of [-.55,-1.36]){
          const bolt=(x,y,z)=>stock(side*.31+x,.5-z,d+y);
          lathe(bolt,0,0,[[0,.08],[-.03,.08,0x17141a],[-.03,.055,0xcaa365],[-.032,0,0x806244]],12);
        }
      }
      block(stock,-.147,.5,-1.45,.294,.075,1.32,0x19171e,0x28242e,dark);
      for(let j=0;j<6;j++)block(stock,-.11,.575,-1.02+j*.115,.22,.025,.038,0x827a70,dark,dark);
      ctx.putImageData(image,0,0);r.twinBuffer.signature=signature;r.twinBuffer.hand=hand;
    }
    g.save();g.imageSmoothingEnabled=false;
    g.translate(Math.round(r.width/2+walk*3),r.height+Math.round(drop*.95*scale));
    g.scale(scale,scale);
    paw(-45+open*50,-48+open*16);
    g.drawImage(canvas,-W/2,-H);
    hand=r.twinBuffer.hand;
    if(hand)paw(hand[0]-W/2+12,hand[1]-H+6,true);
    else paw(70+open*19,-25,true);
    if(!still)for(const [x,y] of muzzle){
      r.drawIgnition(9,t,x-W/2,y-H);
      const u=(t-.065)/.32;
      if(u>0&&u<1){
        g.globalAlpha=.24*(1-u);
        for(let j=0;j<4;j++)ink(g).oval(x-W/2+Math.sin(j+u*4)*u*16,y-H-(30+9*j)*u,4+10*u,6+11*u,'#dbd2bd');
        g.globalAlpha=1;
      }
    }
    g.restore();
  }
  function gun(r,state,opts,pose){
    const {elapsed:t,drop,recoil,pump,slot}=pose,still=opts.reducedMotion;
    const slide=Math.round(pump*.68);
    const g=r.g,{box,oval}=ink(g),scale=Math.min(r.width/244,r.height/194);
    const kick=still?0:Math.sin(Math.PI*clamp(t/.21))*9;
    const sway=still?0:Math.sin(r.walkClock)*r.motionAmount*2;
    function paw(x,y,flip=false){
      g.save();g.translate(x,y);if(flip)g.scale(-1,1);
      if(r.weaponFrames[0])g.drawImage(r.weaponFrames[0][0],0,144,118,112,-43,-4,50,53);
      else r.pawHand(g,0,15,.46);
      g.restore();
    }
    if(slot===9)return doubleGun(r,opts,pose,paw);
    g.save();g.imageSmoothingEnabled=false;
    g.translate(Math.round(r.width/2+sway),r.height);
    g.scale(scale,scale);g.translate(0,Math.round(drop*.65+recoil*.48-kick+slide*.26));
    if(!still)g.rotate(.004*slide);
    const part=(id,paint,dy=0,f=0)=>g.drawImage(gunPart(r,id,f,paint),-120,-180+dy);
    function shell(x,y,angle,spent){
      g.save();g.translate(x,y);g.rotate(angle);
      box(-6,-18,12,23,'#211017');box(-5,-17,10,17,spent?'#962814':'#d12d15');
      box(-4,-16,2,15,'#ff8243');box(2,-17,2,16,'#6c100e');
      box(-6,-2,12,6,'#bf7728');box(-4,-2,3,6,'#ffe89a');
      oval(0,4,7,3,'#5d3616');oval(0,3,7,2,gold);oval(0,3,2,1,iron);g.restore();
    }
    const tip=-77;
    part('slide',({path,rod,finish,walnut})=>{
      path('#150e10',-14,-58,14,-58,28,-16,-28,-16);
      path(finish(-22,44,walnut),-13,-57,13,-57,26,-17,-26,-17);
      for(let i=0;i<9;i++){
        const y=-53+i*4,w=14+i*1.3;
        rod(-w,y,w,y,2,'#3e190f');rod(-w,y+1,w,y+1,1,'#f39b52');
      }
    },slide);
    paw(-15,-46+slide);
    part('single',({tube,box,oval,finish,steel,path,pin})=>{
      tube(0,-77,7,0,-16,15);
      oval(0,-77,8,2,iron);box(-3,-82,6,7,'#17161c');box(-1,-82,2,4,'#ff591a');
      for(const [y,w] of [[-67,9],[-37,13]]){
        box(-w,y,2*w,4,'#151418');box(-w+1,y+1,2*w-2,1,'#b9ab92');
      }
      path('#121014',-17,-31,17,-31,24,4,-24,4);
      path(finish(-20,40,steel),-16,-29,16,-29,22,5,-22,5);
      box(-16,-29,32,2,'#c1b199');box(-13,-27,26,3,'#211f21');
      for(const side of [-1,1]){
        for(let j=0;j<5;j++)box(side*6-1,-63+j*5,3,2,'#17151b');
        box(side*9-1,-33,2,2,'#ffeab1');
      }
      box(-8,-22,16,18,'#121115');box(-7,-21,14,16,finish(-7,14,steel));
      for(let i=0;i<5;i++)box(-6,-20+i*3,12,1,'#211e20');
      pin(-14,-11);pin(14,-11);
      for(const x of [-13,8])box(x,-34,5,7,'#272428');
    });
    if(slide>0){
      box(10,-25,7,slide,'#110f11');box(11,-24,2,slide,'#6b6158');
    }
    const u=(t-reload.back)/.31;
    if(!still&&u>0&&u<1)shell(15+90*u,-18-169*u+230*u*u,u*7,true);
    if(!still){
      const x=0;
      if(t<.26){
        g.save();g.translate(x,tip-3);g.scale(.58,.58);
        r.drawIgnition(slot,t,0,0);g.restore();
      }
      const u=(t-.065)/.34;
      if(u>0&&u<1){
        for(let i=0;i<4;i++){
          g.globalAlpha=.23*(1-u);
          oval(x+Math.sin(i+u*4)*u*10,tip-5-(20+6*i)*u,3+6*u,4+8*u,'#d4c6b4');
        }
        g.globalAlpha=1;
      }
    }
    g.restore();
  }
  // Texture is stamped once per cached pose. No random changes between frames.
  function wear(g,c,top,h,amount){
    g.save();g.resetTransform();g.globalCompositeOperation='source-atop';
    if(!grain){
      grain=sheet(96);const ctx=grain.getContext('2d');
      let n=4267;
      for(let y=0;y<96;y+=2)for(let x=0;x<96;x+=2){
        n=(Math.imul(n,1664525)+1013904223)>>>0;
        ctx.fillStyle=n&0x80000?'#fbd5a2':'#0b040c';
        ctx.globalAlpha=(n>>>24)/255;ctx.fillRect(x,y,2,2);
      }
    }
    g.fillStyle=g.createPattern(grain,'repeat');g.globalAlpha=amount;g.fillRect(0,top,c.width,h);
    const shade=g.createLinearGradient(0,0,c.width,0);
    for(const [x,col] of [[0,'#0c0408b0'],[.31,'#fff3ca10'],[.52,'#ffffff00'],[1,'#130909be']])shade.addColorStop(x,col);
    g.globalAlpha=.86;g.fillStyle=shade;g.fillRect(0,top,c.width,h);g.restore();
  }
  let grain;

  // Enemy poses use the simulation's clock. The camera is omitted for portraits
  // and finishers, which always need the front of the creature.
  function creature(r,e,t,reduced,viewer){
    const k=e.type==='boss'?(e.bossForm||'reactor'):e.type;
    const boss=e.type==='boss',hurt=e.hit>0||e.state==='hurt'||e.state==='stagger';
    const dead=e.hp<=0?Math.min(7,1+Math.floor(e.deadTime*12)):0;
    const wind=e.hp>0&&e.state==='windup'?1+Math.floor(clamp(e.attackProgress||0)*3):0;
    const strike=e.hp>0&&(['burst','attack'].includes(e.state)||e.state==='recover'&&e.timer>.28);
    const walk=!dead&&!reduced&&e.state==='move'?Math.floor(e.anim*3)%6:0;
    const pulse=reduced||dead||!e.flying?0:Math.floor(t*5)%4;
    const facing=e.state==='move'&&Number.isFinite(e.walkAngle)?e.walkAngle:e.angle;
    const delta=viewer?Math.atan2(viewer.y-e.y,viewer.x-e.x)-facing:0;
    const dir=viewer?Math.round(Math.atan2(Math.sin(delta),Math.cos(delta))*4/Math.PI):0;
    const side=Math.abs(dir),back=side>=3,profile=side===2;
    const key=[k,dir,dead,dead?0:walk,hurt,wind,strike,e.leader,e.phase||0,e.flying?pulse:0].join('/');
    if(r.spriteCache.has(key))return r.spriteCache.get(key);
    const beast=['pinky','shadow','cat','vacuum'].includes(k);
    const flying=['soul','skull','mother','caco'].includes(k);
    const armed=['zombie','gunner','martin','gatling','general','lara','reactor','cannon'].includes(k);
    const spider=k==='spider',priest=k==='reviver',bones=k==='skeleton';
    const c=sheet(boss||beast||spider?232:184,180),g=c.getContext('2d');
    const {path,box,rod,oval}=ink(g),cx=c.width/2;
    g.lineCap='round';g.lineJoin='round';
    const stride=[0,1,.7,0,-1,-.7][walk],attack=strike?1:wind*.16;
    const bob=flying?[0,3,0,-3][pulse]:-Math.abs(stride)*4;
    const black='#130e14',bone='#dec392',steel='#696a72',blood='#a13629';
    const accent=({heart:'#80ff37',baron:'#b5ff32',knight:'#68e330',soul:'#40ffd9',spider:'#46ccff',
      shadow:'#8bb0ff',mother:'#ffaf18',reviver:'#ffd943',caco:'#aa76ff'})[k]||'#ff5019';
    const hide=({shadow:'#514771',pinky:'#cd6357',cat:'#5b2333',vacuum:'#893527',worker:'#a84933',
      diana:'#924030',heart:'#9c333c',knight:'#873425',baron:'#ad6044',reviver:'#753238'})[k]||'#9b5544';
    const armour=({martin:'#62623a',zombie:'#505639',general:'#3b4143',gunner:'#885037',lara:'#82543a',
      gatling:'#585867',reactor:'#835044',cannon:'#4e4e5c',knight:'#625451',spider:'#4c5260'})[k]||steel;
    function orb(x,y,w,h,col){
      const grad=g.createRadialGradient(x-w*.3,y-h*.5,0,x,y,Math.max(w,h)*1.12);
      grad.addColorStop(0,'#ffe1af');grad.addColorStop(.22,col);grad.addColorStop(.62,col);grad.addColorStop(1,black);
      oval(x,y,w+1,h+1,black);oval(x,y,w,h,grad);
      oval(x,y+h*.32,w*.87,h*.63,'#160b1344');
    }
    function bar(x,y,u,v,d,col){
      rod(x,y,u,v,d+3,black);rod(x,y,u,v,d,col);
      rod(x-1,y-2,u-1,v-2,d*.35,'#ffdfaa60');rod(x+1,y+2,u+1,v+2,d*.3,'#16091677');
    }
    function plate(x,y,w,h,col){
      const paint=g.createLinearGradient(x-w,y-h,x+w,y+h);
      for(const [at,c] of [[0,black],[.17,col],[.27,'#d9bc93'],[.34,col],[.65,col],[1,black]])paint.addColorStop(at,c);
      path(black,x-w-2,y-h+5,x-w+5,y-h-2,x+w-5,y-h-2,x+w+2,y-h+5,x+w,y+h-3,x,y+h+3,x-w,y+h-3);
      path(paint,x-w,y-h+6,x-w+6,y-h,x+w-6,y-h,x+w,y-h+6,x+w-2,y+h-5,x,y+h,x-w+2,y+h-5);
      for(const s of [-1,1])box(x+s*(w-5)-1,y-h+5,2,2,ivory);
    }
    function spike(x,y,u,v,w,col=bone){
      const a=Math.atan2(v-y,u-x),dx=w*Math.sin(a),dy=-w*Math.cos(a);
      path(black,x-dx*1.2,y-dy*1.2,x+dx*1.2,y+dy*1.2,u,v);
      path(col,x-dx,y-dy,x+dx,y+dy,u,v);path('#2a0d1488',x,y,x+dx,y+dy,u,v);
    }
    function flare(x,y,n,color=accent){
      oval(x,y,n*1.9,n*1.9,color+'32');oval(x,y,n,n,color);oval(x-1,y-1,n*.53,n*.58,ivory);
    }
    function jaws(x,y,w,h){
      oval(x,y,w+3,h+3,'#6b1919');oval(x,y,w,h,'#180810');
      for(let i=-4;i<=4;i++){
        const X=x+i*w*.21,d=h*Math.sqrt(1-i*i*.044);
        for(const sign of [-1,1])spike(X,y+d*sign,X-i*.4,y+sign*d*(Math.abs(i)===3?.09:.52),w*.095);
      }
    }
    function cannon(x,y,n,muzzle){
      plate(x,y,n+3,n+4,armour);orb(x,y,n,n,steel);oval(x,y,n*.72,n*.72,black);
      if(muzzle&&!back)flare(x,y,n*(strike?1.45:wind*.16));
      else oval(x,y,n*.35,n*.35,'#471b17');
    }
    function claws(x,y,s){
      orb(x,y,10,10,hide);
      for(let i=-1;i<=1;i++)spike(x+6*i,y+4,x+8*i+s*4,y+18-Math.abs(i)*4,3);
    }
    function horn(x,y,s,size){
      const a=x+s*size*.7;
      bar(x,y,a,y-size*.43,size*.44,'#85482f');
      spike(a,y-size*.43,a+s*size*.16,y-size*1.28,size*.29);
    }
    g.translate(cx,0);if(dir<0)g.scale(-1,1);
    if(!flying)oval(0,172,beast?74:47,5,'#07040796');
    if(dead){
      const v=dead/7;
      oval(0,171,56*v,6*v,'#611113');
      g.translate(0,170);g.scale(1-v*.14,1-v*(flying?.94:.75));
      g.rotate(v*(spider||beast?.2:bones?-.85:.63));g.translate(0,-170);
    }else if(hurt){g.translate(-6,6);g.rotate(-.055);}
    const turn=[0,.48,1,.55,0][side];
    let hx=turn*15,hy=36+ bob,hw=armed?18:17,hh=21;
    if(boss){hw=20;hh=22;hy=41+bob;}
    if(k==='general'||k==='knight'||k==='heart')hy+=4;
    if(flying){
      hy=68+bob;hw=25;hh=28;hx=turn*35;
      const y=84+bob;
      if(k==='soul'||k==='skull'){
        const ghost=k==='soul';
        for(let i=-6;i<=6;i++){
          const x=i*7,dy=12*Math.sin(i*2+pulse*1.57);
          spike(x,y,x-turn*32+dy,y+(ghost?1:-1)*(78-Math.abs(i)*5+dy*.55),13,ghost?'#259f93':'#dc3916');
          spike(x,y,x-turn*19-dy*.5,y+(ghost?1:-1)*(63-Math.abs(i)*4),8,accent);
        }
        orb(0,y,48,49,ghost?'#32586a':bone);
        for(const s of [-1,1])horn(s*36,y-13,s,31);
        if(!back){
          for(const s of [-1,1]){
            oval(hx+19*s,y-4,15,13,black);flare(hx+19*s,y-4,6+attack*4);
          }
          path(black,hx,y,hx-7,y+15,hx+7,y+15);
          jaws(hx,y+31,26,13+attack*7);
        }
      }else{
        const mother=k==='mother';
        for(let i=-4;i<=4;i++){
          spike(i*13,y-24,i*19,y-80+Math.abs(i)*11,11);
          if(mother){
            const x=i*12+6*Math.sin(i+pulse);
            bar(i*11,y+33,x,y+68,6,blood);orb(x,y+68,7,9,'#da6016');
          }
        }
        orb(0,y,65,59,mother?'#90334b':'#a42829');
        for(const s of [-1,1]){
          horn(s*43,y-32,s,33);
          for(let i=0;i<4;i++)orb(s*(54-i*2),y-25+17*i,13,15,mother?'#ae4855':blood);
          if(mother)for(let j=0;j<3;j++)flare(s*52,y-18+19*j,5+attack*2);
        }
        if(!back){
          jaws(hx*.76,y+31,34,12+attack*12);
          for(const s of [-1,1]){
            spike(s*31,y+36,s*24,y+9,6);
            if(mother)for(let j=0;j<2;j++){
              const x=s*(48+j*15),v=y+35+j*11;
              orb(x,v,11,12,bone);oval(x-4,v,3,4,black);oval(x+4,v,3,4,black);
            }
          }
        }
      }
    }else if(beast){
      const hound=k==='cat',ram=k==='vacuum';
      const y=94+bob+(hound&&wind?wind*4:-attack*10);
      hx=turn*39;hy=y-14;hw=24;hh=25;
      for(const s of [-1,1]){
        const foot=s*(profile?53:35)+stride*s*10;
        bar(s*35,y+19,foot,154,24,hide);orb(foot,157,18,13,hide);
        for(let j=-1;j<=1;j++)spike(foot+j*8,160,foot+j*9+3,173,4);
      }
      for(let j=-3;j<=3;j++)spike(j*14,y-29,j*20-13,y-78+Math.abs(j)*8,10,ram?steel:bone);
      orb(0,y,63,51,hide);
      for(const s of [-1,1]){
        const x=s*(hound?40:54);
        orb(x,y-5,25,27,hide);
        if(ram)plate(x,y-6,25,25,steel);
        if(hound)continue;
        bar(x,y+8,s*72,y+37-s*stride*10,25,hide);
        claws(s*72,y+45-s*stride*10,s);
      }
      if(hound){
        for(const s of [-1,1]){
          bar(s*42,y+14,s*54,154,17,hide);
          for(let j=-1;j<=1;j++)spike(s*54+j*6,152,s*57+j*9,168,5);
        }
      }
      if(hound||ram){
        if(hound){
          for(const s of [-1,1]){
            spike(hx+s*23,y-25,hx+s*34,y-69,14,hide);
            for(let j=0;j<4;j++)spike(s*(34+j*6),y-11,s*(51+j*6),y+18+j*7,10,'#3b2233');
          }
        }
        else for(const s of [-1,1])horn(hx+s*25,y-9,s,42);
        orb(hx,y,36,36,hide);
        if(!back){
          if(ram)plate(hx,y-14,31,26,armour);
          for(const s of [-1,1])flare(hx+s*16,y-7,5+attack*3);
          orb(hx,y+12,19,12,black);jaws(hx,y+30,26,11+attack*9);
          for(const s of [-1,1]){
            const x=hx+s*22;
            spike(x,y+36,x+s*(ram?15:-5),y+(ram?-12:14),ram?9:5);
          }
        }
      }else{
        for(const s of [-1,1])horn(hx+s*26,y-22,s,31);
        if(!back)jaws(hx,y+25,33,14+attack*8);
      }
    }else{
      const y=(spider?89:73)+bob;
      if(spider){
        hy=y-46;
        for(const s of [-1,1])for(let j=0;j<4;j++){
          const knee=s*(46+j*17),ky=109-j*17+stride*(j%2?6:-6);
          const foot=s*(43+j*21)+stride*(j%2?7:-7);
          bar(0,y+14,knee,ky,11,steel);bar(knee,ky,foot,151,9,armour);
          orb(knee,ky,9,9,steel);flare(knee,ky,3);spike(foot,147,foot+6*s,173,7,steel);
        }
        orb(0,y+17,43,28,armour);
        for(const s of [-1,1])for(let j=0;j<3;j++){
          bar(s*(21+6*j),y+28,s*(19+7*j),y+41,5,steel);
          flare(s*(19+7*j),y+41,2);
        }
      }else if(priest){
        for(let i=-5;i<=5;i++)path(i%2?'#5f1630':'#922335',i*3-7,y,i*3+7,y,i*10+8,170-Math.abs(i)*3,i*10-6,171);
        for(const s of [-1,1])rod(s*9,y,s*25,166,3,gold);
      }else{
        for(const s of [-1,1]){
          const step=s*stride,hip=s*(profile?6:boss?21:14),knee=hip+turn*11+step*10;
          const foot=hip*1.5+step*(profile?20:5),fy=159-Math.max(0,step)*13;
          const leg=bones?bone:k==='reactor'&&s===1?steel:armed?armour:hide;
          bar(hip,y+22,knee,125+step*5,bones?8:23,leg);
          bar(knee,125+step*5,foot,fy,bones?7:18,leg);
          orb(knee,125+step*5,bones?7:12,11,leg);
          if(armed||bones)plate(knee,125+step*5,10,9,armour);
          orb(foot+turn*6,fy+6,15,8,'#413437');
          if(boss||armed){
            const shin=leg===steel?steel:armour;
            for(let j=0;j<3;j++){
              const u=.34+.23*j,x=knee+(foot-knee)*u;
              plate(x,125+(fy-125)*u,10+Number(boss)*3,5,shin);
            }
            if(k==='reactor'&&s===1)bar(knee+10,122,foot+9,156,5,steel);
          }
          if(!armed)for(const d of [-1,1])spike(foot+d*6,fy+4,foot+d*10,fy+15,5);
        }
      }
      if(k==='cannon'){
        for(const s of [-1,1]){
          path('#54191d',s*29,42,s*76,157,s*49,147,0,121);
          for(let j=0;j<3;j++)spike(s*(35+j*11),45,s*(47+j*14),3+j*6,10,steel);
        }
      }
      if(k==='general'||priest)for(const s of [-1,1])path('#701422',s*28,y-24,s*58,145,s*22,132,0,y);
      if(k==='heart'){
        for(const s of [-1,1])for(let j=0;j<5;j++){
          const x=s*(94-11*j),v=14+j*8;
          path('#762334',s*22,77,x,v,x-s*5,113+j*6);
          bar(s*26,77,x,v,5,hide);spike(x,v,x-s*5,113+j*6,4,bone);
        }
      }
      if(bones){
        bar(0,44,0,105,10,bone);plate(0,104,21,8,armour);
        for(const s of [-1,1])for(let j=0;j<6;j++){
          const x=s*(24-j*1.7),h=56+j*7;
          bar(0,h,x,h-4,4,bone);bar(x,h-4,x*.83,h+4,4,bone);
        }
      }else{
        const size=boss?44:profile?21:31;
        orb(0,y,size,36,hide);
        for(const s of [-1,1]){
          orb(s*size*.47,y-8,size*.55,16,hide);
          for(let j=0;j<3;j++)orb(s*8,y+8+j*8,9,7,hide);
        }
        if(!armed&&!spider){
          for(const s of [-1,1]){
            bar(s*21,y+2,s*12,y+25,8,hide);
            for(let j=0;j<3;j++)rod(s*24,y+j*6,s*14,y+7+j*6,2,'#340d13');
          }
          if(k==='heart'||k==='baron')plate(0,y+24,23,9,'#925232');
        }
        if(armed||k==='knight'||spider){
          plate(0,y,size,24,armour);
          for(let i=0;i<4;i++)rod(-size*.6,y-12+i*6,size*.6,y-12+i*6,3,black);
          if(k==='zombie')for(let i=0;i<3;i++)spike(-21+i*8,y-21,-9+i*6,y+13,4,blood);
          if(k==='general')for(let i=0;i<3;i++)r.star(g,-12+i*12,y+1,6,gold);
          if(k==='gunner'||k==='zombie'||k==='gatling'){
            for(let j=0;j<7;j++){
              const x=-18+j*5,dy=y-15+j*3;
              box(x,dy,5,11,black);box(x+1,dy+1,3,8,k==='gatling'?gold:'#9e2b16');box(x+1,dy+7,3,2,ivory);
            }
          }
          if(back){
            plate(0,y,16,26,steel);
            for(let j=-1;j<=1;j++)bar(j*8,y-17,j*8,y+13,4,iron);
          }
        }
      }
      for(const s of [-1,1]){
        const shoulder=s*(profile?19:boss?42:31),x=shoulder+s*(armed?8:17)+turn*13;
        const handY=y+35-(priest?65:40)*attack+s*stride*6;
        if(bones||k==='reactor'||k==='cannon'){
          const n=k==='cannon'?16:12;
          for(let i=0;i<(k==='cannon'?2:1);i++)cannon(s*(boss?58:39),y-39+i*34,n,wind||strike);
        }
        bar(shoulder,y-9,x,y+14,bones?8:20,bones?bone:hide);
        orb(shoulder,y-11,16,16,hide);
        if(armed||boss||k==='knight'||bones)plate(shoulder,y-12,boss?20:15,13,armour);
        if(k==='knight'||k==='heart'||k==='general'||k==='worker')
          spike(shoulder,y-20,shoulder+s*17,y-45,7);
        if(k==='zombie')spike(shoulder,y-22,shoulder+s*5,y-34,5,bone);
        if(armed&&!back){
          bar(x,y+13,s*17,y+23,15,armour);
        }else{
          bar(x,y+14,x+turn*10,handY,bones?7:14,bones?bone:hide);
          claws(x+turn*10,handY,s);
          if(k==='worker')for(let j=-1;j<=1;j++)spike(x+j*6,handY,x+s*12+j*9,handY+34-Math.abs(j)*4,4,steel);
          if(k==='heart')horn(x,handY-12,s,16);
          if(!back&&(priest||k==='heart'||k==='baron'||k==='diana'||k==='knight'))
            flare(x+turn*10,handY,4+attack*11);
        }
      }
      if(boss&&k!=='heart'){
        for(const s of [-1,1]){
          plate(s*46,75,18,21,armour);
          for(let j=0;j<3;j++){
            spike(s*(38+j*9),58,s*(39+j*13),34+j*4,6,steel);
            box(s*46-11,70+j*6,22,3,black);
            box(s*46-9,70+j*6,18,1,accent);
          }
          if(k==='cannon'){
            bar(s*57,91,s*62,120,26,steel);
            cannon(s*62,118,14,wind||strike);
            for(let j=-1;j<=1;j++)oval(s*62+j*7,118,3,5,black);
          }else if(s===1){
            bar(52,81,76,54,14,steel);
            cannon(76,52,12,wind||strike);
          }
        }
      }
      if(armed&&!back){
        const heavy=['lara','reactor','cannon'].includes(k),multi=k==='gatling'||k==='martin';
        const muzzle=turn*32+(strike?13:k==='gunner'?49:multi?37:27),level=y+18-attack*12;
        bar(-29,y+19,muzzle,level,heavy?24:15,armour);
        plate(-12,y+16,17,10,steel);
        if(multi||k==='gunner'){
          for(let i=0;i<6;i++){
            const x=-28+i*5;
            box(x,y+7+i*2,4,11,k==='gunner'?blood:gold);box(x,y+16+i*2,4,3,ivory);
          }
        }
        if(k==='reactor')for(let i=0;i<3;i++){
          bar(36+i*4,51,54+i*4,89,4,steel);bar(54+i*4,89,31,104,4,blood);
        }
        if(multi){
          for(let i=-1;i<=1;i++){
            bar(2,level+i*7,muzzle,level+i*7,6,steel);oval(muzzle,level+i*7,4,4,black);
          }
          if(wind||strike)flare(muzzle,level,attack*11);
        }else cannon(muzzle,level,heavy?16:k==='gunner'?9:6,wind||strike);
        for(const s of [-1,1])orb(s*18,y+28,8,8,hide);
        if(k==='gunner'){
          bar(2,level+10,muzzle-10,level+10,8,'#9e4b24');
          for(let i=6;i<muzzle-9;i+=5)rod(i,level+7,i,level+13,2,black);
        }
        if(k==='gatling')for(let i=0;i<8;i++){
          const x=-36+i*4,dy=y+17+Math.sin(i*.38)*15;
          box(x,dy,5,14,black);box(x+1,dy+1,3,10,gold);box(x+1,dy+2,1,6,ivory);
        }
      }else if(spider)cannon(0,y+19,15,wind||strike);
      if(k==='heart'){
        for(const s of [-1,1]){
          for(let j=0;j<3;j++)spike(s*(22+j*8),51,s*(30+j*9),21+j*4,6,gold);
          bar(s*34,51,s*18,73,8,'#a36c34');
          rod(s*29,55,s*18,69,2,accent);
        }
      }
      if(k==='heart'||k==='cannon'||k==='reactor'){
        orb(0,y-4,13,14,black);flare(0,y-4,6+(e.phase||0)*2);
      }
      if(['knight','heart','baron','diana','worker'].includes(k))
        for(const s of [-1,1])horn(hx+s*17,hy-6,s,k==='heart'?28:20);
      if(priest){
        for(let i=-3;i<=3;i++)spike(i*7,hy,i*12,hy-33+Math.abs(i)*5,6,gold);
        oval(hx,hy,28,32,'#501429');
      }
    }
    // Keep the silhouette and hair of the supplied portraits. Recess the chin
    // into the collar and shade the far cheek for oblique views.
    const face=boss?({reactor:'lara',heart:'diana',cannon:'martin'})[k]:r.enemySpec(e).face;
    if(face){
      const w=hw*(profile?1.31:1.94),h=hh*2;
      orb(hx,hy,w*.54,hh+1,armed?armour:hide);
      if(!back){
        g.save();g.beginPath();g.ellipse(hx,hy,w*.5,hh,0,0,2*Math.PI);g.clip();
        g.imageSmoothingEnabled=true;
        g.drawImage(r.photos[face],hx-w*.5+turn*3,hy-hh,w,h);
        const edge=g.createLinearGradient(hx-w*.5,hy,hx+w*.5,hy);
        edge.addColorStop(0,'#1f0811b0');edge.addColorStop(.46,'#9d28110d');edge.addColorStop(1,'#250d1555');
        g.fillStyle=edge;g.fillRect(hx-w*.5,hy-hh,w,h);
        g.restore();
      }else for(let j=0;j<3;j++)bar(hx-10,hy+j*5,hx+10,hy+j*5,3,iron);
      if(k==='zombie'){
        for(let i=0;i<3;i++)spike(hx-11+i*5,hy-16,hx-14+i*5,hy+4,3,blood);
      }else if(armed||k==='knight'||bones||spider){
        const helm=k==='general'?12:6;
        plate(hx,hy-hh+3,hw+3,helm,armour);
        if(k==='cannon'||k==='lara'){
          for(const s of [-1,1])spike(hx+14*s,hy-16,hx+27*s,hy-34,6,steel);
        }
        if(k==='cannon'){
          bar(-20,hy-16,20,hy-16,5,gold);
          for(let j=-1;j<=1;j++)spike(j*15,hy-18,j*19,hy-36+Math.abs(j)*5,6,gold);
        }
        if(k==='general')r.star(g,hx,hy-hh+3,8,gold);
        for(const s of [-1,1])bar(hx+s*hw,hy-7,hx+s*(hw-1),hy+10,5,steel);
        if(k==='gatling'||k==='reactor'||k==='cannon'||spider)flare(hx-hw,hy,4);
      }
      if(back&&!flying&&!beast){
        for(const s of [-1,1])spike(s*10,hy+14,s*17,hy+33,6,armour);
      }
      if(!back&&!flying&&!beast){
        for(const s of [-1,1])bar(hx+s*hw,hy+13,hx+s*6,hy+hh+2,5,armed?armour:hide);
      }
    }
    if(back){
      // Cover the back plate with a spine, so a retreat reads even at low resolution.
      const y=beast?92:flying?76:68;
      for(let j=0;j<5;j++){
        const w=11-j,cy=y+8*j;
        bar(-w,cy-3,0,cy,4,bone);bar(w,cy-3,0,cy,4,bone);
      }
    }
    if(e.leader)for(const s of [-1,1])spike(hx+s*hw,hy-9,hx+s*34,2,6,gold);
    if(!dead&&wind)r.star(g,hx+25,hy+15,5+3*wind,accent);
    if(!dead&&hurt)for(let i=0;i<8;i++)box(-42+12*i,hy+13+(i*37)%60,3,4,'#ffb16c');
    if(dead&&dead<7)for(let j=0;j<12;j++)box(Math.sin(j*13)*dead*13,80+Math.cos(j)*dead*15,4,4,blood);
    wear(g,c,0,180,.115);
    r.portraitRects.set(c,{x:cx+(dir<0?-hx:hx)-hw,y:hy-hh,width:2*hw,height:2*hh,face});
    if(r.spriteCache.size>=192)r.spriteCache.delete(r.spriteCache.keys().next().value);
    r.spriteCache.set(key,c);return c;
  }
  const rewards={blue:['B','#4198ff'],yellow:['Y','#ffce34'],backpack:['×2','#b98f49'],
    heavy:['200','#499ceb'],blueArmor:['200','#499ceb'],bonus:['+','#8ad3ff'],mega:['200','#fccc5d'],
    invuln:['∞','#b0ff40'],invisible:['?','#8f84b9'],suit:['S','#c7df4a'],visor:['V','#f34d26'],
    berserk:['!','#e83127'],scanner:['M','#52cba4'],super:['9','#ee7543']};
  const heights={gantry:4.5,blast:4.7,relay:2.4,turbine:4.3,vent:2.1,wreck:2.1,ruin:5.5,
    specimen:3.3,heart:4.6,spire:4.3,idol:4,altar:2.5,ossuary:2.2,bell:4.6,throne:5.2,coffee:3.45,burger:3.1,rocket:5.6,reactor:3.3,torch:2.1,statue:3.9,sofa:3.1,
    pump:2.1,press:2.9,desk:1.1,printer:1.7,neon:2.5,ice:2.25,car:1.43,tank:2.9,plate:.18,portal:1.9};
  function prop(r,type,o,s){
    const k=type.replace('pickup-',''),reward=rewards[k];
    if(!reward&&!heights[k]&&!o.core)return null;
    const press=k==='press'&&o.offset!=null;
    const position=press?Math.round(1.5-1.5*Math.sin((s.time+o.offset)*1.25)):0;
    const frame=k==='press'&&s.levelId==='E2M2'&&s.objectives.plate?0:
      press?position:r.reduced?1:Math.floor(s.time*6)%4;
    const key=['new',r.activeTheme,k,o.label,frame,o.exploded].join('/');
    if(r.decorCache.has(key))return r.decorCache.get(key);
    const c=sheet(80,80),g=c.getContext('2d'),{box,path,oval,rod,label}=ink(g);
    const metal=(x,y,w,h,col='#585456')=>{
      box(x-2,y-2,w+4,h+4,'#170e12');box(x,y,w,h,col);box(x+2,y+2,w-4,2,'#bcb299');
      box(x+2,y+5,3,h-6,'#918f83');box(x+w-6,y+4,5,h-4,'#211f24');
      for(let j=7;j<h-2;j+=9)box(x+8,y+j,w-16,1,'#21161b70');
    };
    const pulse=['#ff6326','#ffb426','#ffffa5','#ffb426'][frame];
    oval(40,76,34,4,'#0c050750');
    if(k==='gantry'||k==='blast'){
      metal(12,8,56,9);metal(18,17,44,5);
      for(const x of [14,60]){
        metal(x,19,6,55);
        for(let y=20;y<68;y+=9)rod(x,y,x+6,y+8,2,gold);
        box(x-2,5,10,3,pulse);metal(x-3,69,12,7);
      }
      if(k==='blast'){
        for(const x of [22,42]){metal(x,24,16,50);box(x,49,16,6,'#441713');box(x,50,16,2,pulse);}
        label('08',40,43,13);
      }else{
        rod(40,19,40,36+frame,2,iron);oval(40,39+frame,5,5,gold);oval(42,37+frame,3,3,iron);
        for(let x=20;x<59;x+=8)rod(x,10,x-4,15,3,'#ed9c35');
      }
    }else if(k==='relay'||k==='turbine'){
      metal(25,58,30,16);metal(14,71,52,6);metal(15,12,50,48);
      for(const x of [10,65]){metal(x,16,5,48);box(x,19,3,34,'#42c7e0');}
      if(k==='relay'){
        box(19,16,42,28,'#09222d');
        for(let y=19;y<43;y+=3)box(20,y,40,1,'#195156');
        for(let i=0;i<39;i++)box(20+i,29+Math.sin(i*.45+frame)*Math.sin(i*.08)*9,2,2,'#75ffcb');
        for(let i=0;i<8;i++)box(20+i*5,49,3,4,i===frame?pulse:iron);
        rod(50,12,54,1,2,iron);box(53,0,3,3,pulse);
      }else{
        for(let i=0;i<6;i++)oval(40,36,23-i*3,23-i*3,[iron,'#cdc2aa','#20475b','#27cbea','#9ffbff','#ffffff'][i]);
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4+frame*Math.PI/16;
          rod(40+10*Math.cos(a),36+10*Math.sin(a),40+20*Math.cos(a+.3),36+20*Math.sin(a+.3),3,iron);
        }
      }
    }else if(k==='vent'||k==='wreck'||k==='ruin'){
      if(k==='ruin'){
        path(iron,9,76,9,8,27,2,33,23,45,14,46,47,65,35,70,76);
        for(let x=14;x<64;x+=9)for(let y=12+(x>40?36:x>22?17:0);y<68;y+=9)
          box(x,y,5,6,(x+y+frame)%5<2?pulse:'#09090f');
      }
      metal(9,56,62,18);metal(16,48,48,8);
      for(let x=15;x<66;x+=6)box(x,60,3,10,iron);
      if(k==='vent'){
        for(let i=0;i<14;i++){
          const n=(i*7+frame*3)%40;oval(40+Math.sin(i*9+frame)*n*.4,47-n,4+n*.22,5+n*.12,'#c3def2'+(95-n*2).toString(16).padStart(2,'0'));
        }
      }else{
        for(let i=0;i<10;i++){
          const x=13+i*6;path(i%2?'#941e10':'#ec4813',x-5,57,x+frame*2,20+(i*13+frame*7)%25,x+6,57);
          path(pulse,x-3,56,x+3,40+(i*7+frame*3)%12,x+4,56);
          box(x,5+(i*13-frame*4+40)%36,2,2,gold);
        }
      }
    }else if(k==='specimen'||k==='heart'){
      for(const x of [12,58]){metal(x,9,9,65);rod(x+5,14,40,25,5,'#792022');}
      if(k==='specimen'){
        box(23,10,34,60,'#113332');box(24,14,31,54,'#357d66');box(25,15,4,51,'#92f3cb');
        for(let i=0;i<8;i++)oval(31+i*3,62-(i*17+frame*3)%43,1,2,'#aaffdd');
        metal(18,6,44,7);metal(18,68,44,7);
      }
      const n=[0,3,1,0][frame];
      for(const x of [33,46]){
        rod(x,30,x-5,12,5,'#691720');oval(x,36,10+n,14+n,'#991828');oval(x-3,29,4,3,'#ff775a');
      }
      path('#791322',23-n,39,40,61+n,57+n,39);rod(40,29,36,49,2,pulse);rod(37,41,46,35,2,pulse);
      for(let i=0;i<4;i++)oval(40,75-i,29-i*4,4,'#68151d');
    }else if(['spire','idol','altar','ossuary','bell','throne'].includes(k)){
      const stone='#47303a',rim='#a27152';
      for(let i=0;i<3;i++){box(6+i*4,73-i*5,68-i*8,5,stone);box(6+i*4,73-i*5,68-i*8,1,rim);}
      const skull=(x,y,r)=>{
        oval(x,y,r,r,ivory);box(x-r*.6,y,r*1.2,r*1.3,'#bf9067');
        for(const d of [-1,1])oval(x+d*r*.47,y,r*.32,r*.37,iron);
        box(x-1,y+r*.4,2,3,iron);
      };
      if(k==='spire'||k==='idol'){
        path('#221821',19,63,28,22,40,1,52,22,61,63);
        path(stone,26,62,40,7,40,62);path(rim,27,62,40,8,31,62);
        path(pulse,39,18,47,36,39,54,34,36);path(iron,40,26,44,36,40,45,37,36);
        if(k==='idol'){for(const d of [-1,1])path(rim,40,30,40+d*32,6,40+d*23,35);skull(40,32,14);}
      }else if(k==='bell'){
        for(const x of [14,60])metal(x,11,6,54);metal(9,5,62,8);
        const x=40+[0,4,0,-4][frame];rod(40,14,x,49,4,gold);oval(x,52,5,6,rim);
        path('#ad6929',x-22,48,x-14,39,x-11,24,40,16,x+11,24,x+14,39,x+22,48);
        box(x-22,46,44,3,gold);box(x-9,28,4,15,gold);
      }else{
        if(k==='throne'){
          for(let x=16;x<=64;x+=8)path(rim,x-5,56,x,3+Math.abs(x-40)*.6,x+5,56);
          box(21,19,38,40,stone);box(25,22,30,33,'#761828');skull(40,26,8);
        }
        box(18,46,44,18,stone);box(11,43,58,5,rim);
        for(const x of [15,61]){box(x,33,4,11,ivory);oval(x+2,30,3,4+frame,pulse);}
        if(k==='ossuary')for(let i=0;i<3;i++)for(let j=i;j<4;j++)skull(22+j*12-i*6,37-11*i,6);
        if(k==='altar'){box(24,43,31,3,'#ad151e');for(const x of [27,32,44])box(x,46,3,x%7+7,'#98141c');skull(40,34,8);}
      }
    }else if(reward){
      const [symbol,col]=reward;g.translate(0,-[0,2,4,2][frame]);
      if(k==='super'){
        for(const y of [32,40]){metal(5,y,63,7);box(8,y,44,2,ivory);}
        path('#9e5329',42,45,70,45,79,59,62,57,56,49,42,49);box(17,45,24,7,'#ad582a');
      }else if(k==='blue'||k==='yellow'){metal(7,25,66,40,col);box(10,34,60,8,iron);box(45,47,14,9,gold);}
      else if(['suit','heavy','blueArmor'].includes(k)){path(col,9,19,28,9,40,25,52,9,71,19,60,68,20,68);box(19,49,42,6,iron);}
      else if(k==='visor'){for(const x of [22,56]){oval(x,46,20,19,iron);oval(x,46,13,13,col);oval(x-3,40,6,3,ivory);}}
      else if(k==='backpack'||k==='scanner'){metal(14,13,52,57,col);metal(20,35,40,27,iron);}
      else{oval(40,41,32,32,iron);oval(40,41,29,29,col);ted(g,r,17,18,46,k==='berserk'?2:5);}
      box(22,53,36,17,iron);label(symbol,40,67,17,col);
    }else if(o.core){
      if(!o.exploded){metal(10,5,60,68,'#562439');for(let j=0;j<4;j++)box(16,13+14*j,46,8,j===frame?ivory:'#89ed39');}
    }else if(k==='portal'){
      for(let i=0;i<7;i++){const n=(i+frame)%7;oval(40,40,33-i*4,39-i*4,['#1b122f','#573576','#9455cb','#e4a2ff','#9455cb','#573576','#20122d'][n]);}
      label(o.label||'?',40,50,26);
    }else if(k==='plate'){
      oval(40,46,39,30,'#877661');oval(40,45,30,22,iron);r.pawIcon(g,40,43,15,pulse);
    }else if(k==='torch'){
      metal(34,32,12,44);metal(27,68,26,9);metal(24,32,32,8);
      for(const y of [43,46,60,63]){box(31,y,18,3,'#372221');box(32,y,15,1,'#bd8856');}
      for(const x of [21,28,43,50])path('#97623a',x,26,x+6,35,x+3,40);
      for(let j=0;j<5;j++){
        const x=24+j*6,h=12+(j*17+frame*7)%14;
        path(j%2?'#ac2312':'#df4111',x-2,31,x+2,26,x+3+frame*2,31-h,x+7,24,x+9,32);
        path('#ff9d15',x,31,x+5-frame,36-h,x+7,31);
        box(x+(j+frame)%3,24-h,1,2,pulse);
      }
      path(ivory,34,31,39+frame,16,46,31);
    }else if(k==='statue'||k==='sofa'){
      metal(9,62,62,14,'#726157');metal(15,33,50,28,k==='sofa'?'#8a2720':'#817661');
      if(k==='sofa'){for(const x of [5,55])metal(x,40,20,20,'#a83123');}
      else{
        for(const d of [-1,1]){
          const x=40+d*16;
          oval(x,44,11,15,'#312329');oval(x-2,42,8,13,'#948371');
          metal(x-6,40,12,20,'#807065');metal(x-8,55,16,7,'#a89377');
          for(let i=-1;i<2;i++)box(x+i*4,58,2,4,'#56433a');
        }
        path('#4a2521',27,34,53,34,48,50,40,57,32,50);r.pawIcon(g,40,46,6,gold);
        box(11,65,58,2,'#2c1714');box(11,68,58,1,'#c69c6d');
        for(let i=0;i<7;i++)box(14+8*i,71,4,3,'#463832');
      }
      ted(g,r,18,1,44,k==='statue'?2:5);
    }else if(k==='rocket'){
      for(const x of [7,58]){metal(x,2,14,74);box(x+3,5,5,4,pulse);}
      path('#a79d87',29,62,30,18,40,0,50,18,51,62,59,75,21,75);
      box(31,22,18,9,'#86261a');box(35,32,4,30,ivory);label('9',44,55,12,iron);
    }else if(k==='car'){
      metal(3,43,74,25,'#772b26');metal(13,17,54,24,'#343d45');
      for(const x of [8,60]){box(x,49,12,8,pulse);box(x,67,12,12,iron);}
    }else if(k==='desk'||k==='printer'){
      metal(6,45,68,13,'#805134');for(const x of [10,61])box(x,56,7,22,'#402c21');
      metal(16,13,44,30);box(21,19,33,16,iron);label('A38',38,31,11,pulse);
      if(k==='printer')box(29,39,21,10+4*frame,'#d8ceae');
    }else if(k==='neon'){
      metal(3,30,74,40);ted(g,r,18,0,44);label('MARTIN',40,59,17,frame?'#ff5963':ivory);
    }else if(k==='tank'||k==='ice'){
      metal(12,3,56,10);metal(12,65,56,12);
      box(15,13,50,52,k==='tank'?'#3ae88485':'#86ceff77');
      for(let i=0;i<7;i++)box(20+i*6,55-(i*17+frame*4)%36,3,3,'#ebffffad');
      box(20,13,4,51,'#edffffba');
    }else if(k==='reactor'){
      for(const x of [9,61]){metal(x,14,10,58);box(x+3,20,4,31,'#291a1e');box(x+3,20+frame*7,4,9,pulse);}
      box(19,10,42,59,'#381718');
      for(let i=0;i<7;i++){
        const y=i*7+18;
        oval(40,y,22,6,['#982819','#f55916','#ffee94','#ff8721'][(i+frame)%4]);
        oval(40,y,20,4,'#571c12');box(33,y,12,6,pulse);
      }
      for(const x of [19,26,49,56]){box(x,11,5,58,iron);box(x+1,13,2,54,'#b89276');}
      for(const y of [10,65]){
        for(let i=7;i>=0;i--)oval(40,y+i,26,7,i>4?'#271e21':i?'#60534b':'#bcb095');
        oval(40,y-1,21,5,'#372722');oval(40,y-1,18,4,pulse);
        for(let x=19;x<=62;x+=7)box(x,y+8-(Math.abs(x-40)/10|0),2,2,ivory);
      }
      metal(29,31,22,14,'#2d231f');label('09',40,43,12,gold);
    }else if(k==='press'){
      for(const x of [6,64])metal(x,8,10,69);
      metal(16,51,48,20);metal(12,6,56,12+frame*9);
      for(const y of [11+9*frame,54]){
        box(17,y,46,6,iron);for(let x=22;x<=62;x+=8)rod(x,y,x-4,y+5,4,gold);
      }
    }else{
      metal(12,5,56,72,k==='burger'?'#9b371f':'#514844');
      box(19,15,40,41,iron);label(({coffee:'KAFFEE',burger:'BURGER',pump:'H2O',reactor:'KERN 9'})[k],39,28,10,pulse);
      if(k==='burger'){oval(39,39,15,8,gold);box(23,41,33,5,'#933c1b');box(23,46,33,3,'#9db23c');}
      else if(k==='coffee'){
        metal(23,30,34,5);box(37,33,6,5,'#867f78');box(39,38,2,5,'#9d6532');
        oval(50,47,5,5,ivory);oval(50,47,3,3,iron);box(31,42,17,12,'#c0b39f');box(33,43,4,10,ivory);
        box(33,42,13,2,'#6c3827');
      }else{
        for(let i=0;i<5;i++)box(23+i*7,34,4,7+(frame+i)%4*4,i===frame?ivory:'#419caf');
        for(const x of [4,61]){metal(x,39,15,27);metal(x-2,45,19,6);}
      }
      box(22,63,34,5,iron);
    }
    if(!reward&&k!=='portal'){
      // A thin layer of the surrounding material, confined to opaque parts.
      g.save();g.globalCompositeOperation='source-atop';
      const top=k==='statue'||k==='sofa'?39:k==='torch'?33:0;
      g.globalAlpha=.26;g.drawImage(r.textures[k==='statue'?4:2],0,top,80,80-top);
      g.globalAlpha=1;
      let seed=98137;
      for(let i=0;i<295;i++){
        seed=(Math.imul(1664525,seed)+1013904223)>>>0;
        const x=(seed>>>16)%80,y=top+(seed>>>8)%(79-top);
        box(x,y,1+(seed%3),1,seed&1?'#fff3b62b':'#18060655');
      }
      g.restore();
    }
    if(r.decorCache.size>=150)r.decorCache.delete(r.decorCache.keys().next().value);
    r.decorCache.set(key,c);return c;
  }
  function landscape(c,r,episode,mission=0,next=0,secret=false){
    const g=c.getContext('2d'),{box,path,oval,rod,label}=ink(g);
    const ep=episode-1,shade=['#b2793b','#d45d36','#ff5620'][ep],dark=['#192428','#301c22','#250d19'][ep];
    g.save();g.scale(c.width/320,c.height/108);
    for(let i=0;i<=54;i++){box(0,i*2,320,2,shade);g.globalAlpha=Math.abs(i-31)/33;box(0,i*2,320,2,dark);g.globalAlpha=1;}
    oval(218,36,25,25,'#ffce72');
    for(let x=0;x<325;x+=5){const h=30+Math.round(15*Math.sin(.079*x)+9*Math.sin(.23*x));box(x,89-h,5,h+22,'#502d2f');}
    for(let i=0;i<18;i++){
      const x=i*19,y=35+(i*13+episode*5)%36;
      box(x,y,20,100,dark);
      if(ep===2)path(dark,x,y,x+10,y-24,x+20,y);
      if(ep===0){box(x+8,y-18,7,18,dark);box(x+8,y-18,7,4,'#bf9767');}
      for(let j=0;j<4;j++)box(x+3+j*4,y+6,2,ep===2?11:3,j%3?'#b54826':gold);
    }
    for(let y=78;y<108;y+=5)rod(0,y,320,y-4,1,'#805044');
    if(!mission){
      const face=r.photos[['lara','diana','martin'][ep]];
      g.imageSmoothingEnabled=true;g.drawImage(face,195,3,ep===1?69:85,96);ted(g,r,35,15,91,ep===0?0:2);
      path('#110e16',0,108,0,84,104,99,184,92,320,78,320,108);r.pawIcon(g,157,81,12,gold);
    }else{
      const route=[
        [[23,81],[51,47],[96,69],[131,40],[171,67],[209,30],[243,59],[292,26],[92,18]],
        [[19,63],[57,83],[93,41],[137,76],[166,36],[209,70],[254,47],[295,74],[137,14]],
        [[18,80],[63,52],[96,83],[129,49],[175,76],[210,42],[248,66],[288,28],[173,19]]
      ][ep];
      for(let i=1;i<8;i++)rod(...route[i-1],...route[i],2,'#d6ad67');
      if(secret){const a=[2,4,4][ep];rod(...route[a],...route[8],1,gold);rod(...route[8],...route[a+1],1,gold);}
      route.forEach(([x,y],i)=>{
        if(i===8&&!secret)return;
        oval(x,y,10,10,iron);oval(x,y,8,8,mission===i+1?'#b02718':next===i+1?gold:'#685044');
        label(i+1,x,y+4,11,next===i+1?iron:ivory);
        if(mission===i+1)ted(g,r,x-10,y-27,20,5);
      });
    }
    g.restore();
  }
  return {gun,reload,creature,prop,heights,landscape};
})();
