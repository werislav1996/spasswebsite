/* Die Kulissen bestehen aus mehreren langsamen Ebenen. Die begehbaren Kanten
   und die Warnflächen kommen direkt aus den Objekten der Simulation. */
(function(root){
  'use strict';
  const SM=root.SM,T=SM.Tour;
  const ink='#172342',cream='#fff1c4',gold='#ffbf3d',red='#ec4857',mint='#79ffd5';
  const pi=Math.PI;
  const palettes=T.palettes={
    flat:['#ff9569','#ffe7af','#ab5265','#ffcc63','#602946'],
    alps:['#2778ba','#ecfeff','#5979a4','#ecffff','#29477d'],
    mill:['#343264','#fd966a','#674366','#ffbf48','#272040'],
    bay:['#239ed7','#fffba6','#b36743','#ffe076','#183b5b'],
    wood:['#25717b','#bcff9b','#65405c','#87e65a','#183649'],
    city:['#67539f','#ffc19e','#5b4c87','#ffaf69','#24203f'],
    sky:['#5368d4','#f6dbff','#8560ac','#fff5dc','#3b3776'],
    keep:['#291837','#e5584b','#5a364c','#ffab55','#221c38'],
    late:['#100f37','#4d5283','#423368','#64ffd7','#1d183b'],
    vault:['#142139','#386e70','#546792','#ffdc77','#0b2039']
  };
  const box=(c,x,y,w,h,col,edge=0)=>{
    if(w<=0||h<=0)return;
    if(edge){c.fillStyle=ink;c.fillRect(Math.round(x-edge),Math.round(y-edge),Math.round(w+edge*2),Math.round(h+edge*2));}
    c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  };
  const dot=(c,x,y,w,h,col,edge=0)=>{
    c.beginPath();c.ellipse(x,y,w,h,0,0,pi*2);c.fillStyle=col;c.fill();if(edge){c.strokeStyle=ink;c.lineWidth=edge;c.stroke();}
  };
  const poly=(c,points,col,edge=0)=>{
    c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fillStyle=col;c.fill();
    if(edge){c.strokeStyle=ink;c.lineWidth=edge;c.stroke();}
  };
  const line=(c,x,y,u,v,col,w=3)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke();};
  const label=(c,s,x,y,size=22,col=cream,outline=true)=>{
    c.textAlign='center';c.textBaseline='middle';c.font=size+'px Cartridge,monospace';
    if(outline){c.lineWidth=4;c.strokeStyle=ink;c.strokeText(s,x,y);}
    c.fillStyle=col;c.fillText(s,x,y);
  };
  const glint=(c,x,y,col=cream,k=1)=>{box(c,x-2*k,y-8*k,4*k,16*k,col);box(c,x-7*k,y-2*k,14*k,4*k,col);};
  const cloud=(c,x,y,k,col)=>{
    box(c,x-54*k,y,108*k,12*k,col);box(c,x-39*k,y-10*k,80*k,14*k,col);
    box(c,x-23*k,y-21*k,46*k,15*k,col);box(c,x-14*k,y-27*k,21*k,9*k,col);
  };
  function shrub(c,x,y,k,col){
    for(let i=0;i<3;i++)dot(c,x+(i-1)*25*k,y-(i===1?18:0)*k,34*k,32*k,col);
    box(c,x-53*k,y,106*k,18*k,col);
  }
  function house(c,x,y,k,wall,roof){
    c.save();c.translate(x,y);c.scale(k,k);
    box(c,-47,-64,94,64,wall,3);box(c,-36,-53,22,24,'#ffde75',3);box(c,12,-44,22,44,ink,3);
    box(c,-28,-54,4,25,wall);box(c,-38,-44,26,4,wall);poly(c,[-61,-63,0,-110,61,-63],roof,4);
    box(c,-56,-67,112,8,roof);box(c,17,-93,12,17,roof);c.restore();
  }
  function dirigible(c,x,y,k,col){
    c.save();c.translate(x,y);c.scale(k,k);
    box(c,-41,36,82,24,'#925867',3);for(const d of [-1,1])line(c,d*28,38,d*42,15,ink);
    poly(c,[-60,0,-99,-40,-99,39],col,3);dot(c,0,0,89,38,col,4);dot(c,0,-4,84,23,cream);
    for(const j of [-1,0,1])box(c,j*43-4,j?-28:-35,8,j?57:71,col);
    for(const j of [-1,0,1])box(c,j*22-6,42,12,10,gold);c.restore();
  }
  function ship(c,x,y,k){
    c.save();c.translate(x,y);c.scale(k,k);
    box(c,-5,-140,9,150,'#543a50');poly(c,[-11,-124,-92,-28,-11,-28],cream,3);
    poly(c,[7,-108,78,-25,7,-25],'#f66c51',3);poly(c,[-107,-16,103,-16,65,26,-64,26],'#985751',4);
    box(c,-85,-8,167,7,gold);for(let i=-2;i<=2;i++)dot(c,i*25,12,6,6,ink);
    poly(c,[1,-144,52,-130,1,-118],red);c.restore();
  }
  function tower(c,x,y,k,col){
    c.save();c.translate(x,y);c.scale(k,k);
    box(c,-55,-125,110,126,col,3);
    for(let j=-2;j<=2;j++)box(c,j*23-9,-141,18,21,col,2);
    for(let j=-1;j<=1;j++){box(c,j*34-6,-96,12,35,gold,3);box(c,j*34-5,-95,10,8,red);}
    dot(c,0,-26,21,22,ink);box(c,-21,-25,42,25,ink);box(c,-3,-203,6,62,ink);poly(c,[0,-201,56,-189,0,-174],red,3);c.restore();
  }
  T.icons={box,dot,poly,line,label,glint,cloud,house,ship,dirigible,shrub,tower};
  T.landscape=(c,theme,cam,t,sky=0)=>{
    const [top,bottom,mid,accent,deep]=palettes[theme];
    const gradient=c.createLinearGradient(0,-sky,0,425);gradient.addColorStop(0,top);gradient.addColorStop(1,bottom);
    box(c,0,-sky,960,1850+sky,gradient);
    const dusk=['keep','late','mill','vault'].includes(theme);
    if(dusk)for(let i=0;i<72;i++)box(c,(i*181+960-cam*.033%960)%960,(i*101%390)-sky*.26,3,3,'#fff6bc99');
    dot(c,748-cam*.018%210,151-sky*.2,52,52,dusk?'#f9b08a':'#fff5b5');
    for(let i=0;i<7;i++)cloud(c,i*204-(cam*.12+t*9)%204,106+i*63%117-sky*.21,.89+i%3*.22,dusk?'#feb2a32e':'#ffffff7d');
    for(let i=0;i<8;i++){
      const x=i*201-cam*.18%201,y=230+i*81%86;
      if(theme==='alps'){
        poly(c,[x-210,475,x,y-143,x+210,475],'#708ec0');
        poly(c,[x-69,y-12,x,y-143,x+74,y-9,x+28,y-32,x+15,y-5,x-17,y-48],'#f0fdff');
      }else if(theme==='bay'||theme==='sky'){
        if(theme==='bay')shrub(c,x,340+(i%2)*20,1.7,'#5fb6a0');
        else cloud(c,x,y,2.6,'#fff9fb8f');
      }else if(theme==='wood'){
        box(c,x-20,20,48,430,'#336860');shrub(c,x,131,2.3,'#337f5d');shrub(c,x+45,367,2,'#51a565');
        for(let j=0;j<5;j++)dot(c,x+j*34,200+Math.sin(j+t)*55,3,3,'#fffa95');
      }else if(theme==='keep')tower(c,x,466,i%2?1.8:1.27,'#613856');
      else if(theme==='flat'||theme==='vault'){
        box(c,x,0,198,444,theme==='flat'?'#ffde96':'#31536a');box(c,x+3,0,14,443,'#0000000b');
        box(c,x+24,97,149,201,'#7ddbe7',7);cloud(c,x+95,194,1,cream);
        box(c,x+91,97,11,201,cream);box(c,x+22,212,152,12,cream);box(c,x+13,298,169,17,'#b05650',3);
      }else{
        box(c,x,y-108,181,504,mid);box(c,x+9,y-125,123,19,deep);
        if(theme==='mill'){box(c,x+50,y-175,29,77,deep);box(c,x+47,y-170,35,8,red);}
        for(let j=0;j<5;j++)for(let l=0;l<7;l++)box(c,x+11+j*33,y-82+l*34,20,21,(j*l+i)%3?'#ffd78096':'#251f4c94');
      }
    }
    if(theme==='bay'){
      box(c,0,347,960,920,'#568eaa');ship(c,576-cam*.23%756,336+5*Math.sin(t*2),.9);
      for(let i=0;i<35;i++)box(c,(i*169+960-(cam*.3+t*24)%960)%960,358+i*19%80,33,4,'#8bbbc7');
    }
    if(theme==='sky')dirigible(c,936-(cam*.24+t*12)%1150,242+Math.sin(t)*17,.96,'#ff956e');
    for(let i=0;i<5;i++){
      const x=i*341-cam*.31%341;
      if(theme==='alps'||theme==='wood'){house(c,x+72,422,.88,'#a9664d',theme==='wood'?'#add354':'#ffffff');shrub(c,x+208,406,1.6,deep);}
      if(theme==='sky')cloud(c,x,421,3.5,'#fffcf2ba');
      if(theme==='flat'){
        box(c,x,365,302,79,'#b04e54',4);box(c,x+10,324,280,79,'#e17a69',4);
        for(let d=0;d<3;d++)box(c,x+19+d*89,350,82,39,'#f5b668',3);
        box(c,x+291,303,60,126,'#76465c',4);dot(c,x+320,295,36,32,'#69a260');
      }
      if(['late','city','mill'].includes(theme)){
        box(c,x+41,278,280,223,deep);for(let j=0;j<7;j++)box(c,x+55+j*37,296,21,38,j%3?'#ed9a6c':'#6cc4c2');
        if(theme==='mill')for(let j=0;j<3;j++){dot(c,x+103+j*68,385,25,25,mid);dot(c,x+103+j*68,385,10,10,accent);}
        else {box(c,x+81,209,201,62,ink,3);label(c,theme==='late'?'NACHTDIENST':'MARTIN CITY',x+180,242,31,accent);}
      }
    }
    if(theme==='keep'){
      box(c,0,473,960,1060,'#ec4535');for(let j=0;j<32;j++)box(c,j*31,469+Math.sin(t*3+j)*7,32,17,'#ffb73e');
    }else if(theme!=='bay')box(c,0,480,960,970,deep);
  };
  T.tile=(r,a)=>{
    const c=r.ctx,x=a.x,y=a.y,w=a.w,k=a.type;
    if(k==='reef'||k==='ground'&&r.s.id==='4-4'){
      if(k==='ground'){
        box(c,x,y,w,1300,'#af725e');box(c,x,y,w,66,'#dba66e');box(c,x,y,w,21,'#ffe5a1');
        box(c,x,y,w,5,'#fff3cd');
        for(let j=Math.floor(r.camera/39);j*39<r.camera+980;j++){
          const u=j*39,h=4+j*27%25;
          box(c,u,y+20,40,h,'#ffe5a1');box(c,u+12,y+8+h*.45,8+j%4,4,'#dba66e');
          box(c,u,y+66,40,h,'#dba66e');box(c,u+14,y+57+h*.6,13,4,'#bd815d');
          if(j%5===0){dot(c,u,y+55,9,6,'#b77560');dot(c,u-3,y+53,5,3,'#ffc992');}
        }
      }else{
        const h=a.h;
        box(c,x,y,w,h,'#285573',3);
        c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
        for(let j=0;j<w;j+=47){
          const u=x+j,n=(j*27+x)%25;
          poly(c,[u,y+6,u+54,y+7,u+31,y+h-5-n*.56,u+7,y+h-12],'#39798b');
          poly(c,[u+2,y+12,u+26,y+10,u+12,y+22+n*.45],'#50989c');
          box(c,u,y,48,8+n*.5,'#519978');
          if(n>11){dot(c,u+11,y+h-13,5,4,'#1b475d');dot(c,u+20,y+h-17,3,3,'#1b475d');}
        }
        c.restore();box(c,x,y,w,6,'#c7ea82');
        for(let j=5;j<w-8;j+=19)box(c,x+j,y+5,10,4+j%6,'#98ca72');
        if(y<192){
          for(let j=0;j<5;j++)dot(c,x+20+j*22,y-6,18,9+j%2*5,'#489467',2);
          line(c,x+44,y,x+58,y-49,'#955342',9);
          for(let d of [-1,1])poly(c,[x+57,y-43,x+56+d*19,y-66,x+56+d*53,y-39,x+57+d*24,y-46],'#58b15e',3);
        }
      }
      return true;
    }
    if(k==='pier'){
      for(let u=x+40;u<x+w;u+=116){
        box(c,u,y+9,22,436-y,'#673d45',3);box(c,u+3,y+12,5,431-y,'#a46148');
        for(let j=0;j<3;j++)box(c,u-3,y+32+j*5,28,3,'#ffe193');
      }
      box(c,x,y,w,18,'#aa5f43',3);box(c,x,y,w,5,'#ffe0a6');
      for(let u=x+15;u<x+w;u+=38)box(c,u,y+8,5,5,ink);
      return true;
    }
    if(k==='train'){
      box(c,x+4,y+6,w-8,84,'#3b6393',4);
      box(c,x,y,w,14,'#ef6447',3);box(c,x+2,y,w-4,4,cream);
      for(let u=x+17;u<x+w-47;u+=54){
        box(c,u,y+27,40,30,'#82c5d0',3);box(c,u+1,y+28,37,6,'#cce698');
        box(c,u+16,y+28,4,28,'#3e6490');
      }
      box(c,x+7,y+66,w-14,9,'#f4cc79');
      for(const d of [31,w-31])dot(c,x+d,y+91,12,10,ink);
      return true;
    }
    if(k==='paper'){
      for(let v=2;v>=0;v--){
        box(c,x+v*2,y+v*6,w-5,9,'#d0d8ef',2);
        box(c,x+18,y+4+v*6,w-47,2,'#738fb9');
      }
      box(c,x,y,w,4,cream);return true;
    }
    if(k==='file'){
      box(c,x,y,w,a.h,'#406590',3);box(c,x,y,w,4,cream);
      for(let j=0;j<5;j++){
        const u=x+4+j*(w-6)/5;
        box(c,u,y+6,(w-7)/5-3,16,['#e46562','#f4b947','#78c9a9'][j%3]);
        box(c,u+4,y+11,15,5,cream);
      }
      return true;
    }
    if(k==='cargo'){
      box(c,x,y,w,a.h,'#864a3b',3);
      if(a.h>40)for(let i=0;i<2;i++){
        const u=x+3+i*w/2,d=w/2-6;
        box(c,u,y+6,d,a.h-11,'#c47c4f',2);
        line(c,u+6,y+13,u+d-7,y+a.h-10,'#935039',8);
        line(c,u+d-7,y+13,u+6,y+a.h-10,'#f0b466',8);
      }
      box(c,x,y,w,6,'#ffd17c');box(c,x+4,y+a.h-8,w-8,5,'#734839');return true;
    }
    if(k==='spring'){
      box(c,x+3,y+53,w-6,7,'#753959',2);
      for(let i=0;i<3;i++){
        const u=x+21+i*w/3;
        for(let j=0;j<3;j++){
          line(c,u,y+22+10*j,u+17,y+27+10*j,ink,5);
          line(c,u+17,y+27+10*j,u,y+32+10*j,ink,5);
        }
      }
      const bounce=a.bounce==null?0:Math.max(0,1-(r.s.time-a.bounce)*5);
      box(c,x,y,w,21,'#eb655b',3);box(c,x+4,y,w-8,4,'#fff2bc');
      for(let u=x+24;u<x+w-10;u+=35)label(c,'↑',u,y+11-bounce*8,18,cream);
      return true;
    }
    if(k==='iceShelf'){
      for(let u=x+15;u<x+w-8;u+=26)poly(c,[u-8,y+16,u,y+31+(u%12),u+10,y+16],'#75bee4',2);
      box(c,x,y,w,a.h,'#64caea',3);box(c,x,y,w,6,cream);
      for(let i=14;i<w-15;i+=32)line(c,x+i,y+16,x+i+8,y+8,'#cffaff',4);
      return true;
    }
    if(k==='rim'||k==='tile'||k==='ground'&&['1-5','1-S'].includes(r.s.id)){
      box(c,x,y,w,a.h,'#37719b',3);
      const step=k==='rim'?42:56,start=Math.max(0,Math.floor((r.camera-x)/step));
      for(let j=start;j*step<w&&x+j*step<r.camera+970;j++){
        const u=x+j*step,d=Math.min(step-2,x+w-u-2);
        for(let v=y+6;v<y+a.h;v+=36){
          const h=Math.min(34,y+a.h-v);
          box(c,u+1,v,d,h,k==='rim'?'#8edadd':'#75b6cd');
          box(c,u+1,v,d,Math.min(4,h),'#bae9e7');box(c,u+2,v,Math.min(5,d),h,'#d1f5f0');
        }
      }
      box(c,x,y,w,6,'#fff6da');box(c,x,y+6,w,4,'#4d82a7');
      if(k==='rim')box(c,x+4,y+13,w-8,9,cream,2);
      return true;
    }
    if(k==='wreck'){
      box(c,x,y,w,a.h,'#623b46',4);
      for(let j=0;j<a.h;j+=24){
        box(c,x+2,y+j+2,w-4,Math.min(19,a.h-j-3),j%48?'#995445':'#b36245');
        for(let i=24+j%48;i<w-21;i+=89)box(c,x+i,y+j+8,18,4,'#773d41');
      }
      for(const u of [x+8,x+w-21]){
        box(c,u,y,13,a.h,'#435879',2);
        for(let v=y+9;v<y+a.h;v+=27)dot(c,u+6,v,3,3,gold);
      }
      if(a.h>84)for(let v=y+49;v<y+a.h-25;v+=72){
        dot(c,x+w/2,v,24,24,gold,3);dot(c,x+w/2,v,16,16,'#366c8a',3);
        line(c,x+w/2-9,v+3,x+w/2+2,v-8,'#affaf2',4);
      }
      box(c,x,y,w,5,'#ffd587');return true;
    }
    if(k==='tunnel'){
      box(c,x,y,w,a.h,'#863849',3);
      for(let i=0;i<5;i++){box(c,x+i*31+1,y+1,28,21,'#d56945');box(c,x+i*31+3,y+2,24,4,'#ffb057');}
      const pipe=r.s.cellar;
      box(c,pipe-33,444,66,30,'#167979',3);box(c,pipe-40,439,80,14,'#2ed889',3);
      box(c,pipe-24,443,9,26,'#85ffbc');
      if(!r.s.cellarUsed)label(c,'↓',pipe,y+12,24,cream);return true;
    }
    if(k==='ramp'){poly(c,[x,y,x+w,y+a.h,x,y+a.h],r.scene[2],3);line(c,x,y,x+w,y+a.h,gold,7);return true;}
    if(k==='scratch'||k==='veil'){
      const ghost=k==='veil';c.save();c.globalAlpha=ghost&&r.s.player.phase?.38:1;
      box(c,x,y,w,a.h,ghost?'#8152b8':'#935536',4);
      for(let i=12;i<a.h-8;i+=22)line(c,x+9,y+i+7,x+w-9,y+i-7,ghost?'#ecadff':'#ffd288',5);
      label(c,ghost?'X':'↑',x+w*.5,y+35,36);c.restore();return true;
    }
    if(k==='shelf'||k==='ground'||k==='moving')return false;
    const shade=({soap:'#ffe8ee',branch:'#60cb62',cushion:'#fe8469',cap:'#ff69bb',hook:gold,metal:'#c0f1ff',bud:'#a4f957',paw:mint,bubble:'#a4efff',deck:'#e6985f',wall:'#a39cc4',wing:'#37bcd5'})[k]||gold;
    if(a.rail&&!['drum','van','metal'].includes(k)){
      c.save();c.setLineDash([6,8]);line(c,a.baseX+w/2-a.dx,a.baseY-a.dy,a.baseX+w/2+a.dx,a.baseY+a.dy,cream);c.restore();
    }
    if(k==='hook'||k==='lift'){
      for(const d of [19,w-19])line(c,x+d,y,x+d,y-440,ink,5);
      if(k==='lift'){box(c,x+10,y-122,w-20,118,'#3b66887a',3);box(c,x+13,y-123,w-26,6,'#74a6c8');}
    }
    if(k==='deck'){
      box(c,x+10,y+17,w-20,12,'#894940',3);
      for(let j=14;j<w-10;j+=33)box(c,x+j,y+22,18,4,'#f3b169');
    }
    if(k==='branch'||k==='paw'){
      poly(c,[x+11,y+14,x+w*.65,y+16,x+w-9,y+31,x+w*.51,y+26,x+29,y+37],'#835036',3);
      for(let j=0;j<3;j++)dot(c,x+24+j*19,y+34+j%2*6,9,5,'#78b64a',2);
    }
    if(k==='wall'){
      box(c,x+4,y+16,w-8,31,'#745b79',3);
      for(let i=8;i<w-24;i+=31)box(c,x+i,y+27,21,17,'#362c4d');
      for(const d of [16,w-16])for(let i=1;i<11;i++)dot(c,x+d,y+46+i*15,6,9,'#e09c5b',3);
    }
    if(k==='wing'){
      for(const d of [-1,1])for(let j=0;j<3;j++){
        const u=x+(d>0?w:0),v=y+9+j*8;
        poly(c,[u,v,u+d*(46-10*j),v-4+4*Math.sin(r.t*8),u+d*10,v+6,u,v+9],cream,2);
      }
    }
    if(k==='van'){
      box(c,x,y+12,w,62,'#df493c',4);box(c,x+w-63,y+19,53,28,'#85e1ff',4);label(c,'EXPRESS',x+72,y+45,27);
      for(const a of [x+42,x+w-42]){dot(c,a,y+75,21,21,ink);dot(c,a,y+75,10,10,cream);}
    }
    if(k==='drum'){
      dot(c,x+w/2,y+w/2,w/2,w/2,'#db4951',5);dot(c,x+w/2,y+w/2,w*.41,w*.41,'#f7b754',5);
      c.save();c.translate(x+w/2,y+w/2);c.rotate((x-a.baseX)*2/w);label(c,'WG',0,0,62);c.restore();
    }
    if(k==='bud'||k==='cap'){box(c,x+w/2-11,y+18,22,194,'#588459',4);dot(c,x+w/2,y+17,w/2,18,shade,3);}
    box(c,x,y,w,a.h,shade,3);box(c,x+2,y,w-4,4,'#fffbea');box(c,x+2,y+a.h-6,w-4,6,'#1924457d');
    if(k==='wing')for(const u of [x+5,x+w-15])box(c,u,y+4,10,11,'#ba384d');
    if(k==='van'||k==='drum'){
      const ready=!a.depart||a.depart>r.s.time;
      for(const u of [x+8,x+w-10])dot(c,u,y+10,5,5,ready?gold:mint,2);
    }
    if(k==='soap'){
      box(c,x+10,y+6,w-20,9,'#ff91ae');
      for(let j=0;j<4;j++)dot(c,x+14+j*27,y+21+(j%2)*4,7,6,'#dffaff',2);
    }
    if(k==='bubble'){
      for(let j=0;j<4;j++){
        const u=x+8+j*(w-12)/4;
        box(c,u,y+3,(w-12)/4-4,11,j%2?'#5f99ce':'#f17083');
        box(c,u+7,y+14,16,12,j%2?'#5f99ce':'#f17083',2);
      }
    }
    if(k==='cushion'){
      for(let i=10;i<w-8;i+=18)dot(c,x+i,y+11,4,4,'#ca4d49');
    }
    if(k==='pot'){
      poly(c,[x+15,y+17,x+w-15,y+17,x+w-32,444,x+32,444],'#ae583f',3);
      for(let u=x+34;u<x+w-30;u+=36){
        line(c,u,y+18,u+3,y+38,'#346c5a',5);
        dot(c,u+9,y+30,10,5,'#6dbb63',2);dot(c,u,y+39,9,9,'#ff6d74',2);dot(c,u,y+39,4,4,gold);
      }
    }
    if(k==='paw')label(c,a.paid?'★':'JOSHI',x+w/2,y+11,20);
    if(k==='metal')for(let i=14;i<w-10;i+=35)box(c,x+i,y+8,17,7,'#db344e');
    return true;
  };
  T.behind=r=>{
    const s=r.s,c=r.ctx,t=r.t,b=s.boss;
    if(b?.kind==='captain'&&r.visible(b.arenaLeft,820)){
      const x=b.arenaLeft+410;
      c.save();c.translate(x,380);c.rotate(.09*Math.sin(t*1.6));
      poly(c,[-407,0,407,0,335,114,-340,114],'#85403e',5);
      box(c,-373,19,749,9,gold);
      for(let i=-5;i<=5;i++)dot(c,i*62,53,12,12,ink,3);
      box(c,-13,-285,22,291,'#ac6042',4);
      for(const d of [-1,1]){
        line(c,d*339,-5,0,-255,ink,4);
        poly(c,[d*16,-248,d*203,-74,d*16,-74],d<0?'#fff6c4ac':'#f6665fa1',3);
      }
      poly(c,[4,-291,113,-265,4,-238],ink,3);glint(c,39,-266,gold,1.3);c.restore();
    }
    if(s.tour&&!s.room&&!s.boss?.active&&!s.checkpoints[0]?.floor&&![1,4,6].includes(s.world)){
      // Das Paket steht auf Boden, nie über einer begehbaren Lücke.
      const base=s.platforms.find(a=>a.type==='ground'&&a.x+a.w>1120&&a.w>205);
      if(!base)return;
      const x=Math.max(base.x+95,Math.min(1180,base.x+base.w-90));
      if(r.visible(x,80)){
        SM.drawCharacter(c,'ted',x,413+Math.sin(t*2)*4,.4,{time:t,facing:-1});
        box(c,x-64,381,128,63,'#9b6044',3);label(c,'FRAGIL',x,409,23);
      }
    }
  };
  T.scenery=r=>{
    const c=r.ctx,s=r.s,t=r.t;
    for(const z of s.zones){
      const w=z.end-z.x;if(!r.visible(z.x,w))continue;
      if(z.kind==='ice'||z.on){box(c,z.x,440,w,12,'#7fdfff',2);for(let i=0;i<w-24;i+=43)line(c,z.x+i,450,z.x+i+23,442,cream);}
      if(z.kind==='beam'){box(c,z.x,z.value-31,w,31,red,3);label(c,'↓ DUCKEN ↓',z.x+w/2,z.value-15,23);}
    }
    for(const a of s.ropes){
      line(c,a.x,a.top,a.x,a.bottom,ink,10);line(c,a.x,a.top,a.x,a.bottom,gold,6);
      for(let i=a.top;i<a.bottom;i+=31)box(c,a.x-9,i,18,6,'#f6e759',2);
      label(c,'↑',a.x,a.bottom-35,36);
    }
    for(const a of s.traps){
      if(a.live||a.warn)box(c,a.x,a.kind==='bolt'?0:315,a.w,a.kind==='bolt'?444:129,'#f2424b55');
      box(c,a.x,438,a.w,8,a.live?red:a.warn?gold:ink,2);
      if(a.warn)label(c,'!',a.x+a.w/2,373,47,gold);
      if(a.live)for(let i=8;i<a.w;i+=21){
        const x=a.x+i;poly(c,[x-10,444,x,444-a.height,x+12,444],a.kind==='bolt'?cream:a.kind==='root'?'#a9f655':gold,2);
      }
    }
    for(const a of s.crates)if(!a.gone){
      box(c,a.x,a.y,44,44,'#cb8045',3);box(c,a.x+16,a.y,11,44,cream);label(c,'↓',a.x+22,a.y+22,29);
    }
    if(s.chase?.x!=null&&!s.chase.done){
      const a=s.chase,x=a.x;
      if(x<r.camera+25)label(c,'» '+Math.ceil((s.player.x-x)/10)+' m',r.camera+70,204,27,gold);
      if(a.kind==='snow')for(let j=0;j<8;j++)dot(c,x-52,430-j*47,57+Math.sin(j+t*5)*12,62,'#def8ff');
      else if(a.kind==='vacuum'){c.save();c.translate(x-52,444);r.vacuum(c,{phase:'sweep'});c.restore();}
      else if(a.kind==='copier')T.copier(c,x,t);
      else if(a.kind==='pilot'){dirigible(c,x-59,190,.62,red);for(let j=0;j<8;j++)line(c,x-j*16,312+j*17,x+27-j*16,312+j*17,cream,6);}
      else for(let j=0;j<10;j++)box(c,x-j*19,461+Math.sin(t*5+j)*17,33,70,red,3);
    }
    if(s.hatch?.open)door(c,s.hatch.x,'↓ ?');
    if(s.room){
      door(c,98,'↓ ZURÜCK');
      if(s.room==='cellar')door(c,853,'↓ ZURÜCK');
      else door(c,853,s.solved?'↓ GEHEIMZIEL':'ZU',s.solved);
      if(s.room==='chili')box(c,564,325,50,119,s.lit?mint:red,4);
      if(s.room==='glide'){dot(c,536,258,40,50,gold,3);dot(c,536,258,29,39,'#274064');}
      if(s.room==='off')box(c,716,424,44,20,s.solved?mint:red,2);
      label(c,s.task,480,147,26);
    }
  };
  function door(c,x,text,open=true){
    box(c,x-39,304,78,140,open?'#ffcd58':'#a39aa7',4);box(c,x-30,315,60,129,ink);label(c,text,x,280,23);
    if(open)for(const d of [-1,1])glint(c,x+46*d,346,gold);
  }
  T.medal=(c,a,t)=>{
    const x=a.x+18,y=a.y+20+3*Math.sin(t*4+a.x);
    for(let j=0;j<4;j++)glint(c,x+28*Math.sin(t*2+j*pi/2),y+25*Math.cos(t*2+j*pi/2),cream,.62);
    box(c,x-15,y-17,30,34,gold,3);box(c,x-18,y-19,36,6,cream,2);box(c,x-18,y+13,36,6,'#ed8935',2);
    label(c,'★',x,y,18,cream);
  };


  function burger(c,x,y){
    dot(c,x,y-5,18,11,'#ffae42',3);box(c,x-19,y-3,38,5,'#92dc51',2);
    box(c,x-17,y+3,34,6,'#8e443f',2);box(c,x-17,y+10,34,6,'#ffc464',2);
    for(let i=-1;i<=1;i++)box(c,x+i*8-1,y-12+Math.abs(i)*2,4,2,cream);
  }
  T.icon=(c,k,x,y,t)=>{
    c.save();c.translate(x,y);
    const color=T.powers[k][1];dot(c,0,0,23,23,cream,3);dot(c,0,0,20,20,color);
    if(k==='burger')burger(c,0,0);
    if(k==='chili'){poly(c,[-14,-6,3,-13,13,-9,9,7,-9,16,-2,5],red,3);line(c,4,-12,14,-18,'#256139',5);}
    if(k==='cat'){poly(c,[-15,9,-15,-16,0,-5,15,-16,15,9,0,16],ink);for(const i of [-1,1])box(c,i*7-2,-2,5,8,gold);}
    if(k==='glide'){poly(c,[-20,-11,0,-4,20,-11,11,9,0,14,-11,9],ink);line(c,-13,-5,0,7,cream);line(c,13,-5,0,7,cream);}
    if(k==='magnet'){for(const i of [-1,1])box(c,i*10-4,-12,8,21,cream,2);box(c,-14,6,28,7,red,2);}
    if(k==='ghost'){dot(c,0,-4,13,12,cream,2);box(c,-13,-3,26,14,cream);for(const i of [-1,1])box(c,i*6-2,-6,4,7,ink);}
    if(k==='ice')for(let i=0;i<3;i++){c.rotate(pi/3);line(c,-16,0,16,0,ink,4);glint(c,11,0,cream,.6);}
    if(k==='off'){dot(c,0,0,15,15,cream,3);line(c,0,1,0,-10,ink);line(c,0,0,10,5,ink);}
    c.restore();
  };
  T.costume=(c,o)=>{
    const p=o.pose;if(!p)return;
    const k=p.form,t=o.time,phase=Math.sin(t*10);
    if(k==='cat')for(const d of [-1,1]){
      poly(c,[d*4,-99,d*25,-117,d*23,-90],'#693552',2);poly(c,[d*11,-99,d*22,-110,d*21,-94],'#ffadcf');
      for(let i=0;i<3;i++)line(c,d*(23+i*4),-26,d*(26+i*4),-17,cream,2);
    }
    if(k==='ice')for(let i=-1;i<=1;i++)poly(c,[i*13-8,-94,i*13,-116+Math.abs(i)*7,i*13+9,-95],'#b9fdff',2);
    if(k==='glide'){
      const span=p.gliding?68:28;
      for(const d of [-1,1])poly(c,[d*12,-47,d*span,-66+4*phase,d*(span-7),-27,d*15,-19],gold,3);
    }
    if(k==='burger'){c.save();c.translate(0,-101);c.scale(.84,.64);burger(c,0,0);c.restore();}
    if(k==='magnet'){box(c,-24,-47,11,31,red,2);box(c,13,-47,11,31,red,2);box(c,-24,-20,48,9,cream,2);}
    if(k==='ghost')for(let i=0;i<5;i++)dot(c,-20+i*10,-16,7,8+Math.sin(t*6+i)*3,'#eaccff');
    if(p.off){line(c,-18,-72,19,-72,ink,6);for(const d of [-1,1])box(c,d*9-7,-74,14,9,ink);}
    if(p.surprise)label(c,'!',27,-107,33);
    if(p.idle>4.2&&p.idle%7>4){burger(c,28,-50+phase*4);dot(c,31,-36+phase*4,8,7,cream,2);}
    if(p.wipe){dot(c,-10+Math.sin(p.wipe*11)*21,-86,10,8,cream,2);dot(c,29,-69,4,8,'#8ef2ff');}
    if(p.carry||t-p.throwAt<.26){
      for(const d of [-1,1]){line(c,d*16,-41,d*24+19,p.carry?-98:-68,red,11);dot(c,d*24+19,p.carry?-98:-68,8,8,cream,2);}
    }
  };
  T.spinCoin=(c,x,y,t,k=1)=>{
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(k,k);
    const w=2+Math.round(4*Math.abs(Math.cos(t*4)))*2;
    box(c,-w,-10,w*2,20,'#f4931b',3);box(c,1-w,-13,w*2-2,26,'#ffca23',2);
    if(w>4){
      box(c,2-w,-10,w*2-4,19,'#ffdf3d');box(c,1-w,-8,3,13,'#fffaac');
      box(c,-2,-7,5,14,'#d57819');box(c,0,-6,3,11,cream);
    }
    if(w===10)glint(c,w-1,-10,cream,.62);c.restore();
  };
  // Die Schrittlänge folgt dem zurückgelegten Weg. In der Kartendemo fehlt die Simulation.
  function stride(e,t,motion){
    if(!motion||e.frozen>0)return 0;
    if(e.anim==null)return Math.sin(t*11);
    return e.grounded&&e.vx?Math.sin((e.stride||0)*.18):0;
  }
  function flap(e,t,motion){
    if(!motion||e.frozen>0)return 0;
    return .7*Math.sin((e.anim??t)*14)+.3*Math.max(-1,Math.min(1,(e.vy||0)/220));
  }
  T.foeStatus=(c,e)=>{
    if(!(e.frozen>0||e.thaw>0||e.guarded>0))return;
    const w=e.w,h=e.h;
    c.save();c.translate(Math.round(e.x),Math.round(e.y));
    if(e.guarded>0){
      dot(c,w/2,h/2,w/2+9,h/2+10,'#87ffec38',5);
      c.strokeStyle=mint;c.lineWidth=2;c.stroke();
      poly(c,[w-9,-4,w,-8,w+9,-4,w+7,6,w,12,w-7,6],mint,3);
      line(c,w,-4,w,6,ink,3);
    }
    if(e.frozen>0){
      box(c,-2,0,w+4,h+2,'#8aefff91');
      for(const d of [0,w])line(c,d,0,d,h+2,'#55b6eb',4);
      box(c,-3,0,w+6,5,cream);box(c,-3,h-2,w+6,5,'#acfaff');
      glint(c,8,10,'white',.7);
      if(e.frozen<1){
        line(c,w*.65,1,w*.43,h*.42,ink,2);line(c,w*.43,h*.42,w*.61,h*.55,ink,2);
        line(c,w*.61,h*.55,w*.36,h,ink,2);
      }
    }else if(e.thaw>0){
      // Die Eisdecke ist weg. Die letzten Splitter zeigen die verbliebene Schonfrist.
      const left=e.thaw/.55;
      for(const d of [-1,1]){
        const x=w/2+d*(w/2+4);
        poly(c,[x,h-3,x+6*d,h-18*left-4,x+9*d,h-1],'#b4fcff',2);
      }
      box(c,(1-left)*w/2,h-3,w*left,3,'#b4fcff',1);
    }
    c.restore();
  };
  function visitor(c,e,t,motion){
    const k=e.kind,step=stride(e,t,motion),hop=flap(e,t,motion);
    c.save();c.translate(Math.round(e.x+e.w/2),Math.round(e.y+e.h));
    if(e.warning&&!(e.frozen>0))label(c,'!',0,-e.h-23,31,gold);
    if(e.shellState==='idle'&&!(e.kickGrace>0||e.frozen>0||e.thaw>0))label(c,'KICK!',0,-41,19);
    if((e.warning&&e.aim||e.vx)<0)c.scale(-1,1);
    const feet=()=>{
      for(const d of [-1,1]){
        const up=k==='wing'||e.grounded===false?3:Math.max(0,d*step)*5;
        box(c,d*(11+4*step)-7,-7-up,15,7,'#eb9446',3);
      }
    };
    const eyes=(y,wink=false)=>{
      for(const d of [-1,1]){box(c,d*7-4,y,9,wink?3:11,cream,2);if(!wink)box(c,d*7,y+3,4,7,ink);}
    };
    if(k==='snap'){
      const level=444-e.y-e.h;
      if(!e.hidden){
        c.save();c.beginPath();c.rect(-32,-60,64,level+39);c.clip();
        box(c,-5,-7,10,Math.max(9,level),'#53cf71',3);
        for(const d of [-1,1])poly(c,[0,13,d*24,3,d*15,21,0,21],'#93ed43',3);
        box(c,-21,-37,42,30,'#df4162',3);box(c,-14,-43,28,7,'#ff966b');
        box(c,-17,-19,34,10+hop*4,ink);eyes(-34);
        for(const d of [-1,0,1])poly(c,[d*10-4,-19,d*10+4,-19,d*10,-12],cream);
        c.restore();
      }
      box(c,-26,level-14,52,14,'#128e83',3);box(c,-31,level-21,62,11,'#31ca96',3);box(c,-22,level-19,11,7,'#b2f699');
    }else if(k==='stamp'){
      if(e.warning&&!(e.frozen>0)){
        const floor=444-e.y-e.h;
        for(const d of [-1,1]){
          for(let y=8;y<floor-18;y+=22)box(c,d*31-2,y,4,10,'#ffcf699e');
          line(c,0,floor-5,d*14,floor-17,ink,9);line(c,0,floor-5,d*14,floor-17,gold,4);
        }
      }
      box(c,-33,-64,66,62,'#634770',4);box(c,-29,-60,58,47,'#a27bb2');
      for(let i=-2;i<=2;i++)box(c,i*12-3,-10,6,9,gold);
      box(c,-22,-47,44,24,ink);eyes(-42);box(c,-15,-20,30,6,e.warning?red:cream);
      for(const d of [-1,1])line(c,d*18,-54,d*4,-46,ink,6);
    }else if(k==='shy'){
      c.globalAlpha*=e.watched?.62:.96;
      for(let i=-1;i<2;i++)box(c,i*14-7,-21,14,19+(e.watched?0:4*hop*(i?1:-1)),'#af90ff',2);
      box(c,-21,-39,42,28,'#ceb3ff',3);box(c,-13,-46,26,8,'#efe4ff');
      for(const d of [-1,1])poly(c,[d*20,-36,d*17,-53,d*5,-38],'#ad86f5',2);
      box(c,-16,-33,32,15,ink);eyes(-31,e.watched);
      if(e.watched)for(const d of [-1,1])box(c,d*11-6,-23,12,13,'#f4daff',2);
    }else if(k==='cloud'){
      cloud(c,0,-7,.52,'#c1f6ff');box(c,-15,-37,31,24,'#ff953f',3);
      poly(c,[-16,-36,-11,-48,-2,-37,10,-48,16,-36],gold,2);eyes(-32);
      for(let i=-1;i<2;i++)dot(c,i*14,-9+Math.abs(i)*3,14,10,cream,2);
      if(e.warning){dot(c,12,4,10,10,ink,2);glint(c,12,4,gold,.7);}
    }else if(k==='lobber'){
      feet();box(c,-18,-33,36,24,'#bb4c51',3);box(c,-21,-42,42,11,gold,3);
      box(c,-13,-46,21,6,'#ffe957');eyes(-30);box(c,-27,-22,11,11,cream,2);
      if(e.warning){
        const lift=motion?e.windup:1;
        c.save();c.translate(-22,-21);c.rotate(-.85+.69*lift);
        line(c,0,0,0,-24,'#a9c5df',6);box(c,-10,-29,21,10,'#ccd3ee',3);c.restore();
      }
    }else if(k==='cannon'){
      box(c,-20,-12,40,12,'#7b5d77',3);box(c,-16,-37,40,25,'#253966',3);
      box(c,17,-42,10,35,'#7788a4',3);box(c,-12,-34,28,4,'#98bede');box(c,-8,-24,8,6,e.warning?red:gold);
    }else if(k==='thorn'){
      feet();
      for(let j=-1;j<2;j++)poly(c,[j*14-9,-24,j*14,-46+(j?6:0),j*14+9,-24],cream,3);
      box(c,-21,-27,42,21,'#cf3d6c',3);eyes(-23);
    }else if(k==='walker'){
      feet();box(c,-14,-24,28,17,'#ffa976',3);box(c,-22,-33,44,15,'#9445a7',3);
      box(c,-15,-40,30,10,'#e16bbf',3);box(c,-14,-35,23,6,'#e16bbf');
      box(c,-12,-35,7,4,cream);box(c,10,-31,7,5,cream);eyes(-22);box(c,-3,-10,8,3,ink);
    }else{
      const walking=k==='wing'||!e.shellState||e.shellState==='walking';
      if(e.stagger>0&&walking){
        const f=e.stagger/.32;
        glint(c,-20,-47,gold,.9);glint(c,12,-51,cream,.65);
        c.translate(0,-18);c.rotate(motion?-.35*f*Math.cos((1-f)*10):-.16);c.translate(0,18);
      }
      if(walking){feet();box(c,4,-31,23,22,'#80dcab',3);box(c,10,-36,12,13,cream,3);box(c,16,-34,5,8,ink);}
      const y=walking?-34:-23;
      box(c,-20,y+7,34,17,'#13818f',3);box(c,-14,y,23,17,'#36d7b9',3);
      box(c,-14,y+8,23,7,'#36d7b9');box(c,-9,y+3,9,4,'#b0f78b');
      box(c,-22,y+18,40,6,'#f3be5c',2);
      if(k==='wing')for(let j=0;j<3;j++)box(c,-31+j*4,-37-8*hop+j*6,23-j*3,6,cream,2);
      if(e.shellState==='sliding'){
        for(let i=0;i<3;i++)box(c,-45-i%2*9,-18+i*7,18,3,cream);
        for(const d of [-1,1]){line(c,4,-13,-5,-13+d*6,ink,8);line(c,4,-13,-5,-13+d*6,cream,4);}
      }
    }
    c.restore();T.foeStatus(c,e);
  }
  const visitors=new Set(['walker','shell','wing','snap','thorn','stamp','lobber','shy','cannon','cloud']);
  T.visitor=(c,e,t,motion=true)=>{if(!visitors.has(e.kind))return false;visitor(c,e,t,motion);return true;};
  function sleeper(c,e,step,motion){
    const asleep=!e.awake,brace=e.warning&&e.awake<=2.23,run=!!e.awake&&!e.warning;
    const fur='#a3a7bf',paw='#dadff2';
    const breath=motion&&asleep?Math.sin(e.anim*3)*1.5:0;
    const head=asleep?-13+breath:brace?-19:run?-21:-17;
    // Der Schwanz entrollt sich, dann stemmen sich die Vorderpfoten gegen den Boden.
    const tip=run?-10:brace?-36:-24;
    for(const [col,width] of [[ink,12],[fur,6]]){
      line(c,-9,-9,-24,-17,col,width);line(c,-24,-17,run?-34:-19,tip,col,width);
    }
    dot(c,-4,brace?-18:-13,19,brace?16:12,fur,3);
    for(const d of [-1,1]){
      const u=d*(brace?17:run?13+step*6:10),v=-5-(run?Math.max(0,step*d)*7:0);
      line(c,d*9,-15,u,v,ink,9);dot(c,u,v,8,4,paw,3);
    }
    c.translate(run?9:3,head);
    for(const d of [-1,1])poly(c,[d*5,-8,d*17,asleep?-13:-21,d*16,0],fur,3);
    dot(c,0,0,17,asleep?10:14,fur,3);
    for(const d of [-1,1]){
      const x=d*7;
      if(asleep)line(c,x-4,0,x+4,0,ink,3);
      else{
        const open=run||brace?1:Math.max(.23,Math.min(1,(2.5-e.awake)*4));
        dot(c,x,-2,5,6*open,cream,2);dot(c,x+1,-2,2,4*open,ink);
        if(run)line(c,x-d*5,-5,x+d*5,-10,ink,4);
      }
    }
    if(run){box(c,-6,5,14,6,ink);poly(c,[-4,5,1,5,-1,10],cream);}
    else poly(c,[-3,4,3,4,0,7],ink);
  }
  T.foe=(c,e,t,motion=true)=>{
    if(T.visitor(c,e,t,motion))return;
    const k=e.kind,w=e.w,step=stride(e,t,motion),hop=flap(e,t,motion);
    c.save();c.translate(e.x+w/2,e.y+e.h);
    if(e.warning&&!(e.frozen>0))label(c,'!',0,-e.h-26,31,gold);
    if(k==='sleep'&&!e.awake&&!(e.frozen>0))label(c,'z Z',15,-51,23);
    // Die Schutzplatte deckt immer Schüsse von links ab, auch beim Rückwärtsgehen.
    if(k==='shield'||(e.warning&&e.aim||e.vx)<0)c.scale(-1,1);
    if(k==='sleep'){
      sleeper(c,e,step,motion&&!(e.frozen>0));c.restore();T.foeStatus(c,e);return;
    }
    if(!['fish','pilotfish','eel','puff','moth','wasp','gull','drone','parachute','handvac','medic','clip'].includes(k))
      for(const d of [-1,1])dot(c,d*(13+step*4),-5-Math.max(0,d*step)*5,8,5,ink);
    c.translate(0,k==='puff'?-e.h/2:-21);
    if(k==='burger')burger(c,0,0);
    else if(['fish','pilotfish','eel','puff'].includes(k)){
      poly(c,[-10,0,-31,-13-hop*5,-31,12+hop*5],gold,2);dot(c,0,0,w*.5,k==='eel'?10:w*.43,k==='fish'?red:k==='puff'?'#ffaf48':'#6adadb',3);
      if(k==='puff')for(let j=0;j<7;j++){c.save();c.rotate(j*.9);poly(c,[-5,-w*.36,0,-w*.57,5,-w*.36],gold,2);c.restore();}
      if(k==='pilotfish')box(c,-8,-23,25,9,cream,2);
    }else if(['box','parachute','traffic','chair','shield'].includes(k)){
      if(k==='parachute'){
        for(let d of [-1,1])line(c,0,-7,d*30,-30,ink,2);dot(c,0,-40,35,14,red,2);
      }
      if(k==='chair'){box(c,-20,-25,10,32,'#a6435a',3);box(c,-20,9,43,9,red,2);c.rotate(.16*hop);}
      box(c,-19,-14,39,29,k==='traffic'?gold:k==='shield'?'#7092af':'#ce8348',3);
      if(k==='traffic'){box(c,-14,-23,25,10,'#a7f6ff',3);box(c,15,3,7,6,cream);}
      if(k==='box'||k==='parachute'){box(c,-5,-15,10,28,'#ffdf83');line(c,-19,-14,-27,-21-hop*7,ink,4);}
      if(k==='shield'){box(c,10,-22,14,40,'#bedbea',3);box(c,11,-16,11,12,gold);}
    }else if(['handvac','scrubbot','mixer','tin','drone','medic','clip'].includes(k)){
      if(k==='clip'){
        c.rotate(hop*.44);for(let j=0;j<2;j++)dot(c,0,-6,14-j*7,24-j*7,'#a7e2ef',4);
      }else{
        box(c,-19,-16,38,33,k==='medic'?cream:k==='drone'?'#8d67ce':k==='tin'?red:'#57bfc3',3);
        if(k==='mixer'){box(c,-23,-19,46,7,cream);line(c,-10,14,10+hop*12,17,ink,5);}
        if(k==='tin'){box(c,-21,-16,42,6,cream,2);box(c,-21,10,42,6,gold,2);}
        if(k==='handvac')poly(c,[12,0,35,4+hop*4,35,19,12,8],gold,3);
        if(k==='scrubbot')box(c,-26,7,52,11,cream,3);
        if(k==='medic')glint(c,0,-21,red,1.5);
        if(k==='drone'||k==='handvac'){line(c,0,-16,0,-24,ink);box(c,-18-9*hop,-27,36+18*hop,4,gold,2);}
      }
    }else if(k==='snowball'){
      const roll=motion?(e.stride||0)/22:0;
      dot(c,0,0,22,22,cream,3);for(let i=0;i<4;i++)dot(c,16*Math.cos(roll+i*1.57),16*Math.sin(roll+i*1.57),4,4,'#91cce7');
    }else{
      const color=({goat:'#f8e4c1',seed:'#99df4a',pirate:'#ff7858',crab:'#ff734b',wasp:gold,moth:'#eba4fb',gull:cream})[k];
      if(k==='gull'&&e.dive)c.rotate(Math.max(-.52,Math.min(.52,e.vy/470)));
      for(const d of [-1,1]){
        if(k==='goat')poly(c,[d*6,-12,d*22,-30-step*4,d*19,0],gold,3);
        if(k==='crab'){line(c,0,3,d*28,-8+hop*6,ink,5);dot(c,d*28,-12+hop*6,9,10,color,3);}
        if(k==='gull'){
          const tip=e.warning?-31:e.dive?-9:-16-hop*12;
          poly(c,[d*6,-10,d*20,tip,d*43,tip+3,d*25,tip+12,d*10,5],cream,3);
        }else if(k==='wasp'||k==='moth')dot(c,d*22,-11-hop*9,12,k==='moth'?19:8,color,3);
      }
      dot(c,0,0,20,16,color,3);
      if(k==='pirate'){box(c,-25,-20,50,9,ink);box(c,-14,-29,26,15,ink);glint(c,0,-21,cream,.7);}
      if(k==='seed'){line(c,0,9,0,21,'#3f8e3f',7);dot(c,11,-18+hop*3,13,6,'#5bc65c',3);}
      if(k==='wasp')box(c,-13,-10,6,20,ink);
      if(k==='gull')poly(c,[9,-1,32,6,12,10],gold,2);
    }
    for(const i of [-1,1]){box(c,i*7-3,-7,9,11,cream,2);box(c,i*7+1,-5,4,8,ink);}
    c.restore();T.foeStatus(c,e);
  };
  T.guardianArt=(r,b)=>{
    const c=r.ctx,t=r.t,k=b.kind,x=b.x+b.w/2,y=b.y+b.h;
    if(b.danger&&(b.phase==='windup'||b.age<.52)){
      const a=b.danger;
      box(c,a.x,a.y,a.w,a.h,b.phase==='windup'?'#ff605878':'#ff4835ab',2);
      label(c,'!',a.x+a.w/2,a.y-22,39,gold);
      if(k==='presser')box(c,a.x,144,a.w,47,gold,4);
      if(k==='plant'&&b.phase==='attack')for(let j=0;j<4;j++)poly(c,[a.x+j*30,444,a.x+j*30+16,330,a.x+j*30+31,444],mint,3);
    }
    c.save();c.translate(x,y);c.scale(b.facing||1,1);
    if(b.phase==='defeated')c.scale(1,.45);
    if(b.phase==='windup'&&k!=='sweeper')label(c,'!',0,-159,41,gold);
    if(k==='blizzard')r.avalanche(c,b);
    else if(k==='sweeper'){c.scale(1,b.h/78);r.vacuum(c,b);}
    else if(k==='final'&&b.hp>1)SM.drawCharacter(c,'ted',0,0,.68,{time:t,phase:b.phase,assets:r.assets});
    else {
      const bot=k==='final',color=({pilot:gold,captain:'#f67455',chief:'#7966ac',plant:'#82d04b',presser:'#e34e4d',final:'#da864d'})[k];
      const wave=Math.sin(t*6)*9;
      for(const d of [-1,1]){
        if(k==='plant'){line(c,0,-31,d*80,-56+wave*d,'#40ab67',14);dot(c,d*73,-60+wave*d,23,12,mint,3);}
        else {line(c,d*39,-60,d*70,-31+wave*d,ink,15);box(c,d*70-15,-48+wave*d,30,25,color,4);}
        box(c,d*32-19,-21,38,19,ink,3);
      }
      if(k==='plant')for(let j=0;j<8;j++)dot(c,47*Math.sin(j*.79+t),-77+42*Math.cos(j*.79+t),22,22,'#ff8083',3);
      if(k==='captain')poly(c,[-49,-49,-104,-87,-104,-23],red,4);
      box(c,-52,-107,104,91,color,5);
      if(bot||k==='chief'){
        box(c,-51,-53,102,35,bot?'#c07547':'#303f66',2);poly(c,[-9,-49,10,-49,2,-19],red,2);
        if(bot){
          box(c,-8,-102,16,83,'#ffde83');
          for(const d of [-1,1]){
            line(c,d*44,-84,d*76,-118,'#ad7547',12);
            box(c,d*65-11,-60+wave*d,23,11,'#909dab',3);
            for(let j=0;j<3;j++)box(c,d*70-14+j*10,-27+wave*d,7,12,cream,2);
          }
          label(c,'K-8',28,-31,17);
        }
        const face=r.assets.ted;if(face)c.drawImage(face,-35,-115,71,71);
        if(k==='chief'){box(c,-32,-88,64,11,ink);label(c,'CEO',30,-29,17);}
      }else{
        box(c,-40,-84,80,34,ink,3);
        for(const d of [-1,1])line(c,d*28,-72,d*11,-64,b.vulnerable?mint:cream,7);
        if(k==='captain'){box(c,-61,-109,122,10,ink);box(c,-32,-137,64,30,ink);label(c,'★',0,-120,22);}
        if(k==='pilot'){box(c,-66,-126,132,8,cream,2);box(c,-14,-42,28,19,'#ad673e',3);}
        if(k==='presser')for(let j=0;j<5;j++)box(c,-47+j*20,-42,12,19,gold);
      }
    }
    c.restore();
    if(b.vulnerable)for(let j=-1;j<=1;j++)glint(c,x+j*35,b.y-45+Math.sin(t*6+j)*6,gold,1.4);
  };
  T.projectile=(c,q)=>{
    if(q.kind==='wrench'||q.kind==='burr'||q.kind==='pellet'){
      c.save();c.translate(q.x,q.y);
      if(q.kind==='wrench'){c.rotate(q.age*11);box(c,-3,-10,6,23,'#9ebee1',2);box(c,-11,-13,22,10,'#c2d6f1',3);}
      else {
        if(q.kind==='burr')for(let j=0;j<6;j++){c.rotate(pi/3);poly(c,[-6,0,0,-17,6,0],gold,2);}
        else for(let j=0;j<3;j++)box(c,-Math.sign(q.vx)*(20+5*(j%2))-9,-7+j*6,18,3,cream);
        dot(c,0,0,q.r-2,q.r-2,ink,3);box(c,-5,-6,9,4,cream);
      }
      c.restore();return true;
    }
    if(q.kind==='fire'){c.save();c.translate(q.x,q.y);c.rotate(q.age*9);poly(c,[-10,-4,5,-8,9,3,-10,8,-4,2],red,2);line(c,7,-5,12,-10,'#67e36b',3);c.restore();return true;}
    if(q.kind==='ice'){dot(c,q.x,q.y,10,10,'#8aefff',2);glint(c,q.x,q.y);return true;}
    if(!['seat','parcel','ball','spore','spark'].includes(q.kind))return false;
    if(q.kind==='seat'||q.kind==='parcel'){
      box(c,q.x-q.r,q.y-q.r,q.r*2,q.r*2,q.kind==='seat'?'#a85669':'#c57738',3);
      if(q.kind==='seat'){box(c,q.x-21,q.y-q.r,9,38,red,3);box(c,q.x-q.r,q.y-q.r,q.r*2,5,mint);for(const d of [-1,1])dot(c,q.x+d*15,q.y+26,8,8,ink);}
      else box(c,q.x-6,q.y-q.r,12,q.r*2,cream);
    }else {dot(c,q.x,q.y,q.r,q.r,q.kind==='ball'?ink:q.kind==='spore'?mint:gold,3);glint(c,q.x,q.y,cream,.65);}
    return true;
  };
})(typeof window==='undefined'?globalThis:window);
