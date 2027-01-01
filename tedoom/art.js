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
  function gun(r,state,opts,pose){
    const {elapsed:t,drop,recoil,pump,slot}=pose,dbl=slot===9,still=opts.reducedMotion;
    const ease=n=>clamp(n)**2*(3-2*clamp(n));
    const lift=dbl?ease((t-reload.break+.12)/.22)*ease((reload.close+.13-t)/.22):0;
    const open=Math.round(lift*12)/12,slide=Math.round(pump*.68);
    const g=r.g,{box,oval}=ink(g),scale=Math.min(r.width/244,r.height/194);
    const kick=still?0:Math.sin(Math.PI*clamp(t/.21))*(dbl?12:9);
    const sway=still?0:Math.sin(r.walkClock)*r.motionAmount*2;
    g.save();g.imageSmoothingEnabled=false;
    g.translate(Math.round(r.width/2+sway),r.height);
    g.scale(scale,scale);g.translate(0,Math.round(drop*.65+recoil*.48-kick+slide*.26));
    if(!still)g.rotate(dbl?-.095*open:.004*slide);
    const part=(id,paint,dy=0,f=0)=>g.drawImage(gunPart(r,id,f,paint),-120,-180+dy);
    function paw(x,y,flip=false){
      g.save();g.translate(x,y);if(flip)g.scale(-1,1);
      if(r.weaponFrames[0])g.drawImage(r.weaponFrames[0][0],0,144,118,112,-43,-4,50,53);
      else r.pawHand(g,0,15,.46);
      g.restore();
    }
    function shell(x,y,angle,spent){
      g.save();g.translate(x,y);g.rotate(angle);
      box(-6,-18,12,23,'#211017');box(-5,-17,10,17,spent?'#962814':'#d12d15');
      box(-4,-16,2,15,'#ff8243');box(2,-17,2,16,'#6c100e');
      box(-6,-2,12,6,'#bf7728');box(-4,-2,3,6,'#ffe89a');
      oval(0,4,7,3,'#5d3616');oval(0,3,7,2,gold);oval(0,3,2,1,iron);g.restore();
    }
    const tip=dbl?-69+Math.round(36*open):-77;
    const breech=-25-Math.round(20*open);
    if(dbl){
      paw(-26,-35+open*7);
      part('walnut',({path,rod,finish,walnut})=>{
        path('#190e10',-20,-51,20,-51,40,6,-40,6);
        path(finish(-40,80,walnut),-19,-50,19,-50,38,7,-38,7);
        for(const side of [-1,1])for(let j=0;j<7;j++)
          rod(side*(15+j),-44,side*(27+j*1.7),2,1,j%2?'#390d0766':'#ff934033');
      },Math.round(open*13));
      // The hinge remains attached to the stock as the chambers tip upwards.
      if(open>0)part('hinge',({box,path,finish,steel,pin,rod})=>{
        path('#171315',-20,-37,20,-37,25,-6,-25,-6);
        path(finish(-23,46,steel),-19,-35,19,-35,23,-8,-23,-8);
        for(const side of [-1,1]){
          const x=side*14;
          pin(x,-26);rod(x,-19,x+side*2,-10,3,iron);
          rod(x-1,-18,x-1+side*2,-10,1,'#bbb19e');
        }
        box(-6,-35,12,26,iron);box(-4,-34,8,20,'#09090e');
        box(-3,-24,6,8,finish(-3,6,steel));
      },Math.round(20*(1-open)));
      part('twins',({tube,path,box,oval,rod})=>{
        for(const sign of [-1,1]){
          const x=sign*14;
          tube(sign*9,tip,9,x,Math.max(tip+1,breech+6),14);
          if(open>.08){
            const radius=3+10*open;
            for(const [inset,color] of [[0,'#100e11'],[1,'#d0b99b'],[2,'#5e5753'],[4,'#19161a'],[5,'#060508']])
              oval(x,breech,14-inset,radius*(1-inset/14),color);
          }
        }
        if(open<.75){
          for(const sign of [-1,1]){
            const x=sign*10;
            oval(x,tip,9,2,'#17151a');
            rod(x-6,tip-1,x+3,tip-1,1,'#c1b6a0');
            for(let j=0;j<3;j++){
              const y=tip+6+3*j;
              if(y<breech-8)rod(x+sign*4,y,x+sign*8,y,1,'#0b0a0c');
            }
          }
          path('#141217',-2,tip,2,tip,4,breech,-4,breech);
          rod(-1,tip,-2,breech,1,'#ae9d7c');
          for(let j=tip+4;j<breech;j+=3)box(-1,j,3,1,'#514d4b');
          box(-2,tip-3,4,5,'#18131a');box(-1,tip-3,2,3,'#ff5813');
        }
      },0,Math.round(open*12));
      let seated=0,loadingPaw=null;
      for(let i=0;i<2;i++){
        const sign=i*2-1,x=sign*14,age=t-reload.eject[i];
        const insert=ease((t-reload.seat[i]+.15)/.15);
        if(age<0||insert===1){
          seated++;
          if(open>.1){
            oval(x,breech,10,9*open,'#713914');oval(x,breech-1,9,8*open,'#ecac47');
            oval(x,breech-1,7,6*open,'#a46021');oval(x,breech-1,6,5*open,'#ffdc84');
            oval(x,breech-1,3,3*open,age<0?'#453126':'#bb8b4e');
          }
        }else if(age<.25&&!still){
          const u=age/.25;
          shell(x+sign*84*u,breech-156*u+250*u*u,sign*u*7,true);
        }else if(insert>0){
          const reach=1-insert;
          shell(x+reach*36,breech+reach*58,reach*.8,false);
          loadingPaw=[x+13+reach*36,breech+7+reach*52];
        }
      }
      Object.assign(pose,{open,seated,frame:t<.13?'fire':t<.35?'break':t<.68?'eject':t<1.1?'load':t<1.32?'close':'idle',
        eject:clamp((t-reload.eject[0])/.25),load:clamp((t-reload.seat[0])/.31)});
      part('lock',({path,box,rod,finish,steel,pin,g})=>{
        path('#110f14',-29,-27,29,-27,37,2,28,16,-28,16,-37,2);
        path(finish(-34,68,steel),-28,-25,28,-25,35,3,-35,3);
        box(-26,-25,52,2,'#d6bd8a');
        for(const s of [-1,1]){
          pin(s*24,-17);
          for(let i=0;i<3;i++){
            const x=s*(10+i*5);
            rod(x,-18+i*3,x+s*5,-13+i*3,1,'#231b18');
            rod(x,-17+i*3,x+s*5,-12+i*3,1,'#d3b379');
          }
          rod(s*27,-23,s*32,-2,1,gold);
        }
        path('#211c1e',-9,-21,9,-21,11,4,-11,4);
        r.pawIcon(g,0,-10,7,gold);
      },Math.round(18*open));
      if(loadingPaw)paw(...loadingPaw,true);
      else paw(31-open*4,-22+open*4,true);
    }else{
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
    }
    if(!still){
      for(const x of dbl?[-9,9]:[0]){
        if(t<.26){
          g.save();g.translate(x,tip-3);g.scale(.58,.58);
          r.drawIgnition(slot,t,0,0);g.restore();
        }
        const u=(t-.065)/.34;
        if(u>0&&u<1){
          for(let i=0;i<4;i++){
            g.globalAlpha=.23*(1-u);
            oval(x+Math.sin(i+u*4)*u*10,(dbl?-69:tip)-5-(20+6*i)*u,3+6*u,4+8*u,'#d4c6b4');
          }
          g.globalAlpha=1;
        }
      }
    }
    g.restore();
  }
  // Original portraits and pose anchors stay in the source frame. Extra armour
  // sits behind the portrait, with separate layers for the three finales.
  function armouredBoss(r,e,t,reduced){
    const base=r.enemySprite({...e,type:e.appearance,renderBoss:true},t,reduced);
    if(e.hp<=0||e.finisherReady||!e.bossForm)return base;
    if(!r.spriteIds.has(base))r.spriteIds.set(base,++r.spriteSerial);
    const phase=e.phase||1,form=e.bossForm,hot=e.state==='windup'||e.state==='burst';
    const key='armour/'+r.spriteIds.get(base)+'/'+phase+'/'+hot;
    if(r.spriteCache.has(key))return r.spriteCache.get(key);
    const c=sheet(352,320),g=c.getContext('2d'),{box,oval,rod,path}=ink(g);
    const d=320/base.height,w=base.width*d,left=(352-w)/2;
    const rim=phase===3?'#ff4222':hot?ivory:form==='heart'?'#9ce84f':'#ed8a31';
    const tube=(x,y,u,v,h)=>{
      for(const [offset,k,col] of [[0,1.18,'#0b090e'],[0,1,'#504440'],[-.15,.62,'#8c8279'],[-.23,.2,'#dbbc88']])
        rod(x,y+offset*h,u,v+offset*h,h*k,col);
    };
    const joint=(x,y,size)=>{
      for(const [n,col] of [[1,iron],[.84,'#806457'],[.66,'#381e22'],[.48,rim],[.25,'#fff1aa']])oval(x,y,n*size,n*size,col);
    };
    for(const sign of [-1,1]){
      const x=176+sign*103;
      if(form==='heart'){
        for(let i=0;i<4;i++){
          const tx=176+sign*(163-i*22),ty=234+i*21+(reduced?0:Math.sin(e.anim+i*2)*7);
          tube(176,195,tx,110+i*28,19);tube(tx,110+i*28,tx-sign*9,ty,12);
          joint(tx,110+i*28,12);path('#cba977',tx-sign*16,ty-9,tx-sign*5,ty-7,tx-sign*20,ty+14);
        }
      }else if(form==='reactor'){
        tube(176,136,x,98,32);tube(176,165,x,171,24);
        box(x-26,54,52,135,'#161217');box(x-22,59,44,121,'#735749');
        for(let i=0;i<3;i++){
          tube(x-24,64+i*36,x+24,64+i*36,8);joint(x,84+i*36,17);
        }
        for(let i=0;i<5;i++)box(x-20+i*8,171,5,11,i<4-phase?gold:'#2b1714');
      }else{
        path('#461922',176,95,x,90,x+sign*54,285,x,253,176,269);
        for(let i=0;i<5;i++){
          const a=176+sign*(70+i*14),b=96+i*22;
          path('#351917',176,b,a,b-24,a+sign*31,b+44,176,b+46);
          path('#863222',176,b,a,b-20,a+sign*22,b+36,176,b+41);
          rod(a,b-19,a+sign*20,b+33,3,'#c67c50');
        }
        path('#624027',x-sign*52,112,x+sign*1,36,x+sign*58,8,x+sign*19,53,x,121);
        rod(x+sign*4,41,x+sign*54,10,6,'#d2a765');
      }
    }
    g.drawImage(base,left,0,w,320);
    if(form==='cannon'){
      for(const sign of [-1,1]){
        const x=176+sign*78;
        tube(x,136,x+sign*19,192,49);joint(x+sign*19,192,28);
        for(let i=0;i<4;i++)box(x-15+i*9,117,6,18,i<phase?rim:iron);
      }
    }
    if(form==='heart'){
      path('#3c1e1a',150,104,176,116,202,104,193,149,176,170,159,149);
      joint(176,135,18);
    }
    if(phase>=2)for(let i=0;i<phase*3;i++){
      const x=176+(i%2?1:-1)*(88+i*4),y=85+i*13;
      rod(x,y,x-10,y+11,4,'#230c0a');rod(x,y,x-8,y+10,2,rim);
    }
    wear(g,c,0,320,.075);
    const f=r.portraitRects.get(base);
    if(f)r.portraitRects.set(c,{x:left+f.x*d,y:f.y*d,width:f.width*d,height:f.height*d,face:f.face});
    if(r.spriteCache.size>=96)r.spriteCache.delete(r.spriteCache.keys().next().value);
    r.spriteCache.set(key,c);return c;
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

  const variants={zombie:0,gunner:0,gatling:2,shadow:0,mother:0,knight:3,skeleton:1,
    spider:2,reviver:1,general:0,worker:1,vacuum:0,soul:0,cat:0};
  function creature(r,e,t,reduced){
    if(e.type==='boss'&&e.maxHp>800)return armouredBoss(r,e,t,reduced);
    const k=e.type;if(!Object.hasOwn(variants,k))return null;
    const winding=e.state==='windup',fire=['burst','attack'].includes(e.state)||e.state==='recover'&&e.timer>.28;
    const stride=!reduced&&e.state==='move'?Math.floor(e.anim*1.6)%2:0;
    const pose=fire?3:winding?2:stride,dead=e.hp<=0?Math.min(7,Math.floor(e.deadTime*11)+1):0;
    const hurt=e.hit>0||e.state==='stagger',turn=Math.cos(e.angle)<0;
    const key=['v5',k,pose,dead,hurt,turn,e.leader,winding&&Math.floor(e.attackProgress*4)].join('/');
    if(r.spriteCache.has(key))return r.spriteCache.get(key);
    const wide=['spider','cat','vacuum','mother','shadow','soul'].includes(k);
    const c=sheet(wide?210:152,180),g=c.getContext('2d'),{box,path,oval,rod,label}=ink(g);
    const cx=c.width/2,step=stride?5:-3;
    g.translate(cx,0);if(turn)g.scale(-1,1);
    if(!e.flying)oval(0,172,59,5,'#0008');
    if(dead){
      const v=dead/7,fall=k==='skeleton'||k==='worker'?-.48:k==='cat'||k==='spider'?.07:k==='reviver'?-.12:.34;
      const h=e.flying?1-v*.9:k==='vacuum'?1-v*.46:1-v*.76;
      g.translate(0,171*(1-h));g.scale(1-v*(e.flying?.45:0),h);g.rotate(fall*v);
    }
    else if(hurt){g.translate(-4,4);g.rotate(-.04);}
    const metal=(x,y,w,h)=>{
      box(x-2,y-2,w+4,h+4,'#100f13');box(x,y,w,h,'#45454a');box(x,y,w,3,'#b4b0a2');
      box(x+2,y+4,3,h-5,'#797774');box(x+w-5,y+2,4,h-3,'#26252c');
      for(let i=6;i<h-3;i+=8)box(x+6,y+i,w-12,2,iron);
    };
    const leg=(x,y,u,v,w,col)=>{
      rod(x,y,u,v,w+5,'#15121a');rod(x,y,u,v,w,col);rod(x-2,y,u-2,v,w*.27,'#d3c5a780');oval(u,v,w*.6,w*.45,'#3b3433');
    };
    let head=[-23,8,46,48];
    const body=(atlas,row,x,y,w,h)=>g.drawImage(atlas[row][pose],x,y,w,h);
    if(k==='shadow'){
      body(r.moreEnemyFrames,2,-99,24,198,154);head=[-28,31+pose*6,56,56];
      for(let i=0;i<7;i++)rod(-64+i*19,80,-79+i*24,51-i%2*15,3,'#8d9aa4');
    }else if(k==='spider'){
      for(const side of [-1,1])for(let i=0;i<4;i++){
        const x=side*(94-i*14),y=83+i*9+step*(i%2?1:-1);
        leg(0,114,x*.8,y,10,'#87776a');leg(x*.8,y,x,162+i*3,6,'#736056');
        oval(x*.8,y,7,7,iron);oval(x*.8,y,4,4,'#67d5ff');
      }
      body(r.enemyFrames,2,-64,51,128,91);metal(-20,91,40,42);oval(0,110,13,12,'#19417d');oval(0,110,7,7,'#7fe4ff');
      head=[-26,7,52,66];
    }else if(k==='mother'){
      for(let i=-2;i<=2;i++){leg(i*16,89,i*23,152+(i%2)*step,7,'#a54a35');oval(i*23,149,8,13,'#f58d28');}
      body(r.moreEnemyFrames,0,-89,0,178,147);head=[-28,18,56,74];
      for(const x of [-76,42])g.drawImage(r.moreEnemyFrames[1][pose],x,89,42,45);
    }else if(k==='skeleton'){
      for(const d of [-1,1]){
        leg(d*13,109,d*24,140+step*d,8,'#c9b99c');leg(d*24,140+step*d,d*28,168,7,'#e1c594');
        leg(d*25,58,d*39,95+step*d,7,'#dfcfb4');metal(d*37-10,33,20,39);
        oval(d*37,42,7,7,winding?'#fb6035':'#581509');
      }
      rod(0,42,0,121,10,'#b5aa92');
      for(let i=0;i<6;i++)for(const side of [-1,1])rod(0,56+i*9,side*(29-i*2),65+i*8,5,'#e1d1ae');
      head=[-21,3,42,43];
    }else if(k==='vacuum'||k==='soul'){
      if(k==='vacuum'){
        for(const x of [-65,65]){oval(x,114,23,35,iron);oval(x,114,17,25,'#6e6260');}
        metal(-58,59,116,84);for(let j=0;j<9;j++)oval(24*Math.sin(j*.36),104+j*7,18,9,j%2?iron:'#82766c');
        metal(-72,147,144,24);for(let i=0;i<10;i++)path(ivory,-63+i*13,153,-58+i*13,166,-53+i*13,153);
        head=[-29,15,58,58];
      }else{
        for(let i=-1;i<=1;i++)rod(24*i,130,40*i,168+(i%2)*step,10,'#55d9b490');
        metal(-49,33,98,102);oval(0,32,50,13,'#cdc0a3');oval(0,31,30,6,iron);
        for(const x of [-85,64]){box(x,53,19,48,'#5ac3bd');box(x-13,67,44,18,'#96fff6');}
        head=[-39,44,78,78];
      }
    }else if(k==='cat'){
      for(let i=0;i<8;i++)leg(-46-i*5,109-i*10,-51-i*5,99-i*10,11,'#55515a');
      oval(0,110,64,43,'#514c53');
      for(const d of [-1,1]){leg(39*d,109,52*d,159+d*step,23,'#77727b');oval(53*d,161+d*step,18,9,'#9d999c');}
      box(-44,104,88,13,'#ad3114');oval(0,121,11,11,gold);head=[-51,fire?26:9,102,102];
    }else if(k==='knight'){
      body(r.moreEnemyFrames,3,-68,11,136,164);
      for(const side of [-1,1]){metal(side*38-12,49,24,25);path(gold,side*29,51,side*57,22,side*45,58);}
      head=[-21,12,42,42];
    }else if(k==='reviver'){
      path('#3c152d',-21,39,24,39,58,169,-57,169);
      for(let i=-3;i<4;i++)rod(i*6,60,i*14,166,6,i%2?'#702432':'#ae6226');
      for(const d of [-1,1]){leg(19*d,65,49*d,97,12,'#ae6049');leg(49*d,97,61*d,winding?35:72,10,'#dbb798');}
      for(const d of [-1,1]){
        path('#bd893f',0,43,48*d,14,31*d,63,48*d,125,19*d,104);
        path('#661b31',0,45,44*d,22,26*d,63,43*d,117,20*d,101);
        for(let i=0;i<4;i++)box(19*d-2,62+i*11,5,5,'#d3a447');
      }
      oval(0,43,36,42,'#32102b');oval(0,44,26,36,'#1b0a19');
      r.pawIcon(g,0,86,8,gold);head=[-21,12,42,58];
      if(winding)for(const d of [-1,1])oval(60*d,33,12,23,'#ffe444');
    }else{
      const row=variants[k],worker=k==='worker',gunner=k==='gunner';
      // Keep the legs and shoulders of the old soldier. The other hand and
      // receiver belong to this class, so mask the original rifle first.
      if(gunner||k==='zombie'||k==='gatling'){
        g.save();g.beginPath();g.rect(-75,30,150,48);g.rect(-75,136,150,44);g.rect(5,77,70,60);g.clip();
        body(r.enemyFrames,row,-70,37,140,141);g.restore();
        leg(-17,112,-16,146+step,18,k==='gatling'?'#77594a':'#423f23');
        metal(-27,58,53,62);leg(-26,64,-41,94+step,19,'#70513a');
      }else body(r.enemyFrames,row,-70,worker?26:37,140,worker?153:141);
      head=row===2?[-23,4,46,60]:[-23+pose*2,14+pose*2,46,46];
      if(k==='gatling'||gunner){
        metal(-43,78,73,26);
        for(const y of gunner?[91]:[80,90,100]){
          rod(3,y,49,y+(fire?0:9),8,iron);rod(3,y-2,49,y+(fire?-2:7),2,'#aaa79a');
          oval(48,y+(fire?0:9),5,5,fire?'#ffae3a':'#191111');
        }
        if(gunner){
          box(-27,96,32,9,'#813716');
          for(let j=0;j<5;j++)box(5+j*4,97,3,9,'#ca8041');
          for(let j=0;j<3;j++){box(-23+j*7,64,5,12,'#a72912');box(-23+j*7,73,5,3,gold);}
        }else for(let i=0;i<8;i++){box(-41+i*4,65+i*7,6,10,'#6a4119');box(-40+i*4,66+i*7,4,8,gold);}
        oval(-32,102,11,10,'#854731');oval(15,105,10,8,'#9d5839');
      }else if(k==='general'){
        path('#841917',-33,50,-69,132,-28,113,40,57);
        head=[-30,11,60,60];metal(-28,7,56,13);r.star(g,0,15,8,gold);
        for(let i=0;i<3;i++)r.star(g,-30+i*10,75,5,gold);
      }else if(worker){
        path('#c76522',-24,55,19,54,24,100,-8,124,-27,98);
        for(let j=0;j<3;j++)rod(-19,72+j*13,19,65+j*13,4,'#ebbf54');
        oval(-36,90,17,29,'#723c36');for(let i=0;i<3;i++)rod(-47+i*9,106,-53+i*10,132,4,ivory);
      }else{
        box(-33,65,54,33,'#544c38');box(-30,69,21,11,'#b9b29a');label('13',-20,79,11,iron);
        for(let i=0;i<5;i++)box(-19+i*8,91+i*4,4,9,'#812d20');
        leg(-39,96,-19,105,14,'#825d46');metal(-29,97,18,18);
        box(-27,89,31,10,'#161415');box(-26,90,28,3,'#a29578');
      }
    }
    if(k==='skeleton')for(const sign of [-1,1]){
      for(let i=0;i<5;i++)rod(2*sign,63+9*i,sign*(27-i*2),72+8*i,2,'#754631');
      for(const [x,y] of [[24,140+step*sign],[26,168],[38,94]]){oval(sign*x,y,7,6,'#88633f');oval(sign*x,y-2,5,4,ivory);}
      metal(sign*31-7,161,14,10);
    }
    if(k==='vacuum')for(const d of [-1,1]){
      for(let i=0;i<5;i++)box(61*d-6,91+i*11,11,4,'#1b1614');
      box(38*d-5,73,10,13,'#260706');box(38*d-4,74,8,5,winding?ivory:'#f65323');
    }
    if(k==='cat')for(const d of [-1,1]){
      for(let i=0;i<3;i++)path('#35323b',d*37,116+i*10,d*56,112+i*10,d*37,122+i*10);
      for(let i=0;i<3;i++)path(ivory,42*d+9*d*i,163+d*step,45*d+9*d*i,172+d*step,48*d+9*d*i,163+d*step);
    }
    wear(g,c,0,180,.145);
    const [x,y,w,h]=head;
    if(e.face==='ted')ted(g,r,x,y,w,fire?2:0);else{g.imageSmoothingEnabled=true;g.drawImage(r.photos[e.face],x,y,w,h);g.imageSmoothingEnabled=false;}
    if(e.leader)for(const d of [-1,1])path(gold,d*23,44,d*42,4,d*35,49);
    if(winding){const glow=5+Math.floor(e.attackProgress*4)*3;r.star(g,28,84,glow,'#ff6513');r.star(g,28,84,glow*.6,ivory);}
    if(hurt)for(let i=0;i<7;i++)box(-52+i*16,63+(i*31)%72,3,5,'#ffac55');
    r.portraitRects.set(c,{x:cx+(turn?-x-w:x),y,width:w,height:h,face:e.face});
    if(r.spriteCache.size>=96)r.spriteCache.delete(r.spriteCache.keys().next().value);
    r.spriteCache.set(key,c);return c;
  }
  const rewards={blue:['B','#4198ff'],yellow:['Y','#ffce34'],backpack:['×2','#b98f49'],
    heavy:['200','#499ceb'],blueArmor:['200','#499ceb'],bonus:['+','#8ad3ff'],mega:['200','#fccc5d'],
    invuln:['∞','#b0ff40'],invisible:['?','#8f84b9'],suit:['S','#c7df4a'],visor:['V','#f34d26'],
    berserk:['!','#e83127'],scanner:['M','#52cba4'],super:['9','#ee7543']};
  const heights={coffee:3.45,burger:3.1,rocket:5.6,reactor:3.3,torch:2.1,statue:3.9,sofa:3.1,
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
    if(reward){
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
