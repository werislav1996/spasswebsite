/* Canvas scenery. Only the static set is cached. All moving surfaces and danger
   indicators use the engine's current coordinates, including on the rewind frame. */
(function(TD){
  'use strict';
  TD.scenery=({rect:R,round:B,ellipse:E,line:L,poly:Q,text:T,paw,fish,plant,chevron,hash,burger,P})=>{
    const ink='#1a1d34', butter='#ffe9ab', red='#fa7062', mint='#b8f297';
    const W=1440,H=810;
    function windowPane(c,x,y,w,h){
      B(c,x,y,w,h,12,'#644350',ink,7);
      R(c,x+11,y+11,w-22,h-22,'#495382');
      E(c,x+w*.7,y+48,23,23,'#ffdca6');
      for(let i=0;i<11;i++){
        const a=x+12+i*(w-21)/11,v=25+hash(i+9)*65;
        R(c,a,y+h-v-12,(w-20)/11,v,'#302d52');
        for(let j=0;j<v-20;j+=18)R(c,a+6,y+h-j-29,6,7,j%4?'#efb271':'#50527c');
      }
      R(c,x+w/2-5,y,10,h,'#72475a');R(c,x,y+h*.42,w,8,'#72475a');
      R(c,x-15,y+h,w+30,13,'#bb816e');
    }
    function gear(c,x,y,r,angle){
      c.save();c.translate(x,y);c.rotate(angle);
      for(let i=0;i<12;i++){c.rotate(Math.PI/6);R(c,-r*.12,-r,r*.24,r*.28,'#736072');}
      E(c,0,0,r*.82,r*.82,'#594f65','#8c7680',4);
      for(let i=0;i<6;i++){c.rotate(Math.PI/3);E(c,0,r*.52,r*.15,r*.15,'#27293e');}
      E(c,0,0,r*.28,r*.28,'#997568',ink,5);E(c,0,0,r*.11,r*.11,'#32293e');c.restore();
    }
    function set(c,world){
      const [,accent,wall,shadow]=TD.WORLDS[world];
      const bg=c.createLinearGradient(0,0,0,H);
      bg.addColorStop(0,wall);bg.addColorStop(1,shadow);R(c,0,0,W,H,bg);
      c.save();c.globalAlpha=.72;
      if(world===1 || world===6){
        for(let x=0;x<W;x+=45){R(c,x,0,5,H,'#24193433');for(let y=25;y<H;y+=130)paw(c,x+24,y+(x%2)*65,.74,'#ffcc9620');}
        windowPane(c,939,95,300,255);
        B(c,65,98,257,228,6,'#543544',ink,6);
        for(let j=0;j<3;j++){
          for(let i=0;i<12;i++){const h=27+hash(j*12+i)*28;R(c,82+i*19,164+j*70-h,16,h,['#ae6754','#9e8476','#547379','#7c5974'][i%4]);}
          R(c,69,164+j*70,248,9,'#ad735d');
        }
        B(c,474,107,291,178,15,'#251d36','#af765e',7);
        B(c,490,120,236,149,16,'#42435f');
        for(let j=0;j<2;j++)E(c,747,145+j*30,9,9,'#967266');
        R(c,444,285,351,33,'#976053');
        for(let j=0;j<4;j++)B(c,480+j*74,655,79,87,13,'#aa5360','#603249',5);
        B(c,447,705,366,72,18,'#b75965','#532d44',6);
        plant(c,1322,760,1.7,1);
      }
      if(world===2 || world===3){
        for(let x=0;x<W;x+=62)for(let y=0;y<H;y+=62){
          R(c,x+2,y+2,59,59,hash(x+y*3)>.55?'#d3fff411':'#16224414');
          R(c,x+3,y+3,56,2,'#d5ffed10');
        }
      }
      if(world===2){
        for(let i=0;i<5;i++){
          const x=53+205*i;
          B(c,x,30,193,173,9,'#734e45',ink,5);R(c,x+13,44,167,142,'#9e7060');
          R(c,x+155,121,10,35,'#edb578');
          B(c,x,612,196,215,7,'#554451',ink,4);
          for(let k=0;k<3;k++){R(c,x+7,621+66*k,183,58,'#916357');R(c,x+70,634+66*k,58,9,'#d79c72');}
        }
        B(c,1123,62,243,620,29,'#9bb9ae','#172c40',7);R(c,1124,251,242,10,'#445865');
        R(c,1141,271,18,128,'#4c6471');R(c,1141,146,18,88,'#4c6471');
        for(let i=0;i<3;i++)B(c,1208+i*43,141+22*Math.sin(i*8),26,26,4,['#eeb774','#d9737a','#6f99b6'][i]);
        fish(c,1260,348,2.1,'#497677');
        B(c,320,552,181,58,24,'#b3745e',ink,5);R(c,484,571,108,14,'#8a665c');
      }
      if(world===3){
        B(c,490,47,445,205,65,'#5b94ac','#bce0d9',12);
        for(let i=0;i<3;i++)L(c,544+36*i,200,656+36*i,77,'#b8f2f12e',15);
        B(c,563,663,319,120,50,'#99bfd1','#244861',7);
        B(c,529,646,384,41,18,'#bfdfdc','#446d8c',5);
        B(c,635,511,84,41,14,'#b0c9c7','#274e75',6);
        R(c,635,540,28,105,'#94b1c2');R(c,691,543,28,24,'#82abbf');
        for(let i=0;i<3;i++){B(c,1042+i*72,108,62,140-i*22,9,['#b27796','#769bb4','#d6a08c'][i]);R(c,1058+i*72,89,30,20,'#d4ddcb');}
        R(c,1015,248,275,16,'#aacdd6');
      }
      if(world===4){
        E(c,1090,121,65,65,'#ffdf93');
        for(let i=0;i<17;i++)E(c,i*110,510+Math.sin(i*4)*60,148,170,'#376450');
        for(const x of [156,1184]){
          R(c,x,180,78,544,'#654646');L(c,x+40,319,x-74,202,'#654646',41);
          for(let i=0;i<7;i++)E(c,x+35+Math.cos(i)*130,166+Math.sin(i)*77,105,88,i%2?'#54845e':'#699669');
        }
        for(let i=0;i<21;i++){
          const x=i*72;Q(c,[[x,770],[x,604],[x+31,571],[x+62,604],[x+62,770]],'#98785f',ink,3);
        }
        R(c,0,678,W,28,'#745043');R(c,0,759,W,60,'#325549');
        for(let i=0;i<8;i++)plant(c,55+i*196,791,1+hash(i)*.6,i%3);
      }
      if(world===5){
        for(let j=0;j<16;j++)for(let x=-(j%2)*80;x<W;x+=160)R(c,x,j*53,155,49,'#131c353d');
        for(let i=0;i<4;i++){
          const x=106+i*382;R(c,x,0,51,H,'#172337');R(c,x+7,0,35,H,'#586075');R(c,x+11,0,6,H,'#888493');
          for(let y=25;y<H;y+=177)B(c,x-6,y,64,22,4,'#796261',ink,4);
        }
        for(let i=1;i<=3;i++){const x=i*385-51;R(c,x,0,5,90,ink);B(c,x-47,78,98,18,5,'#c69561',ink,4);E(c,x,100,25,12,'#ffd48c');}
      }
      if(world===6){
        for(let i=0;i<23;i++){
          const x=i*65,y=24+Math.sin(i*.52)*22;
          L(c,x,y,x+65,24+Math.sin((i+1)*.52)*22,'#ffcc86',3);
          Q(c,[[x+5,y],[x+56,y+5],[x+32,y+53]],['#f17771','#f4b565','#65b497'][i%3]);
        }
        for(let i=0;i<10;i++){B(c,60+i*141,731,100,48,12,'#df9f72',ink,4);fish(c,110+i*141,753,1.2,ink);}
      }
      c.restore();
      R(c,0,0,W,H,'#12172d40');
      for(const x of [0,W-12])R(c,x,0,12,H,shadow);
      R(c,0,H-15,W,15,ink);R(c,0,H-16,W,2,accent);
    }

    function animate(c,e,t) {
      const w=e.level.world;
      if(w===1||w===6){
        const x=520+(t*35)%176;
        for(let i=0;i<4;i++)fish(c,522+(i*49+t*12)%180,143+i*30+Math.sin(t+i)*6,.65,i===2?'#ffc76b88':'#85c3d366');
        if(t%12>8)paw(c,x,191,2,'#ffd08580');
        if(t%27>23)burger(c,991+(t%27-23)*51,188+Math.sin(t*3)*12,.8);
      }
      if(w===2)R(c,1165,252,180,5,'rgba(255,235,112,'+(.43+.29*Math.cos(t*2))+')');
      if(w===3){
        E(c,705,569+(t%1)**2*75,5,8,'#a4edff');
        for(let i=0;i<11;i++)E(c,73+i*118,771-((t*23+hash(i)*610)%601),6+hash(i)*14,6+hash(i)*14,null,'#acf7ff44',2);
      }
      if(w===4)for(let i=0;i<5;i++){
        const x=335+i*188+Math.sin(t*.88+i)*67,y=143+Math.cos(t+i*3.4)*47;
        for(const sign of [-1,1])E(c,x+sign*6,y,3+Math.abs(Math.sin(t*7))*5,9,i%2?'#ffcb7c':'#f19099');
        L(c,x,y-6,x,y+9,ink,3);
      }
      if(e.level.rooms){
        for(const room of e.level.rooms){
          const {x,y,name}=room;
          B(c,x-103,y-21,206,34,5,'#202333','#857570',3);
          T(c,name,x,y+2,18,'#dfb385','center');
          for(const side of [-1,1])E(c,x+side*92,y-4,3,3,'#be9762');
        }
        for(const [left,right,y] of [[30,840,255],[1000,1410,255],[320,1410,490]]){
          R(c,left,y,right-left,14,'#14192e');R(c,left,y+2,right-left,4,'#976d5866');
          for(let x=left+20;x<right;x+=95)R(c,x,y-4,10,22,'#423442');
        }
        for(const [x,y] of [[918,274],[224,501]])for(let j=0;j<3;j++)
          chevron(c,x,y+j*32+Math.sin(t*3)*3,Math.PI/2,'#e8c69288',8);
      }
      if(w===5 && t%22>17){
        const x=205+(t%22-17)*127;
        E(c,x,787,15,8,'#9890aa');E(c,x+7,779,5,5,'#cb9fa7');
        E(c,x+9,785,2,2,ink);L(c,x-12,785,x-25,781,'#db9aa9',2);
      }
      if(w===5){gear(c,635,139,87,t*.35);gear(c,746,193,51,-t*.59);gear(c,1105,701,88,-t*.32);}
      if(w===6)for(let i=0;i<(e.level.finale?70:19);i++){
        const x=hash(i+1)*W+Math.sin(i+t)*24,y=(hash(i+30)*H+t*(19+i%13))%H;
        R(c,x,y,4+i%4,6,['#ffcc8688','#ff8a9988','#86f3cd88'][i%3]);
      }
    }

    function platform(c,r,w,engine){
      const {x,y,h,kind:k}=r, a=TD.WORLDS[w][1],n=r.w;
      if(k==='wall')return false;
      const top=({soft:'#ffc55d',sisal:'#ffdc98',pipe:'#bed6e5',grass:'#b2e980',tile:'#c6faff'})[k]||a;
      const body=({sofa:'#b95869',soft:'#a26249',sisal:'#ac7046',pipe:'#4b7085',grass:'#745244',tile:'#4799b5',counter:'#8a6350'})[k]||'#865753';
      B(c,x-2,y-1,n+4,h+5,6,body,ink,4);
      if(k==='sofa') {
        for(let i=x;i<x+n;i+=100)B(c,i,y,Math.min(x+n-i,99),h+16,12,body,'#6a3546',3);
        for(const xx of [x+20,x+n-40])R(c,xx,y+44,18,27,'#6f453c');
      }else if(k==='sisal'){
        for(let j=12;j<h-3;j+=13){R(c,x+2,y+j,n-4,5,'#754435');L(c,x+4,y+j,x+31,y+j-9,top,4);}
        for(let j=32;j<h;j+=44)chevron(c,x+16,y+j,-Math.PI/2,ink,8);
      }else if(k==='soft'){
        for(let i=x+9;i<x+n-8;i+=26){L(c,i,y+3,i+10,y+13,ink,3);L(c,i+10,y+13,i+3,y+24,ink,3);}
        const worker=r.workerId==null?null:engine.cats.find(cat=>cat.id===r.workerId);
        if(worker){
          // Spread the crack from the actual digging point. This slab remains
          // solid until the engine removes it on the final work tick.
          const p=worker.jobProgress,at=worker.x;
          for(const edge of [x,x+n]){
            let px=at,py=y+8;
            for(let i=1;i<=6;i++){
              const xx=at+(edge-at)*Math.min(i/6,p),yy=y+(i%2?21:12);
              L(c,px,py,xx,yy,ink,5);L(c,px,py,xx,yy,butter,2);
              if(i/6>=p)break;
              px=xx;py=yy;
            }
          }
          R(c,x+1,y+h-5,n-2,6,ink);R(c,x+2,y+h-4,(n-4)*p,4,top);
        }
        chevron(c,x+n/2,y+43,Math.PI/2,top,11);
      }else{
        for(let j=6;j<n-6;j+=48){
          R(c,x+j,y+11,Math.min(38,n-j-5),h-15,'#181c363d');
          if(k==='pipe')R(c,x+j,y+7,5,h-6,'#8ba7af');
          else R(c,x+j+3,y+14,4,4,'#ebbd8c99');
        }
        if(k==='counter')for(const xx of [x+21,x+n-33])R(c,xx,y+h,13,87,'#443746');
        if(k==='grass')for(let j=7;j<n-7;j+=9)L(c,x+j,y+6,x+j+3,y+1+hash(j)*13,'#76b352',5);
      }
      R(c,x,y,n,7,top);R(c,x,y,n,2,'#fff6d4');return true;
    }

    function devices(c,e,t,reduced) {
      for(const d of e.devices){
        const {x,y,w,kind:k}=d,m=x+w/2;
        if(k==='key'||k==='gate'){
          const key=k==='key',on=key?d.active:d.open,color=on?mint:'#ffb168';
          const base=key?y:y+d.h;
          if(key){B(c,x,y-8,w,10,4,color,ink,3);L(c,m,y-8,m+(on?14:-14),y-34,color,5);}
          else{
            if(!on){B(c,x,y,w,d.h,4,'#894654',ink,4);for(let j=6;j<d.h-6;j+=15)R(c,x+2,y+j,w-4,5,color);}
            R(c,x-4,y-1,w+8,9,color);R(c,x-5,base-6,w+10,6,color);
          }
          const yy=key?y-57:y-34;
          B(c,m-25,yy,50,28,7,ink,color,3);T(c,d.code,m,yy+20,20,color,'center');
        }else if(k==='ferry'){
          const color=({sponge:'#f8db62',drawer:'#ffae7b',branch:'#bce280',lift:'#ffc05f'})[d.skin];
          c.save();c.setLineDash([5,9]);L(c,x+w/2,y+10,d.end-w/2,d.toY+10,'#ffeeb9aa',3);c.restore();
          for(const [dx,dy] of [[x,y],[d.end,d.toY]]){R(c,dx-8,dy-3,16,8,butter);chevron(c,dx,dy+22,0,butter,6);}
          B(c,d.px,d.py,w,28,7,color,ink,4);R(c,d.px+3,d.py,w-6,5,butter);
          if(d.skin==='sponge')for(let j=0;j<9;j++)E(c,d.px+7+j*9,d.py+11+j%2*8,3,3,'#cc944b');
          if(d.skin==='lift')for(let j=0;j<5;j++)L(c,d.px+8+j*16,d.py+23,d.px+18+j*16,d.py+9,ink,6);
          if(d.skin==='branch'){R(c,d.px+2,d.py+9,w-4,18,'#915647');plant(c,d.px+17,d.py+20,.32,1);}
          if(d.skin==='drawer')B(c,d.px+24,d.py+10,42,9,4,'#a85a47',ink,2);
        }else if(k==='water'){
          const sy=d.surface;
          const grad=c.createLinearGradient(0,sy,0,H);grad.addColorStop(0,'#5bcde3ae');grad.addColorStop(1,'#18407399');
          R(c,x,sy,w,H-sy,grad);
          L(c,x,d.y-d.rise,x+w,d.y-d.rise,'#fa958b88',2);
          for(let j=0;j<w-2;j+=10)R(c,x+j,sy+Math.sin(t*3+j*.07)*2,Math.min(11,w-j),4,'#afffff');
          chevron(c,m,sy+20,Math.PI/2,'#ffe4c7',7);
        }else if(k==='hob'||k==='press'){
          const col=d.active?red:d.remaining<=2?'#ffd45b':mint;
          B(c,x,y-5,w,14,3,ink,col,3);
          for(let j=9;j<w-4;j+=13){
            R(c,x+j-3,y,8,4,col);
            if(d.active && k==='hob')Q(c,[[x+j-6,y],[x+j,y-13+Math.sin(j+t*10)*5],[x+j+6,y]],col);
          }
          if(k==='press'){
            const span=d.active?d.on:d.period-d.on,cycle=1-d.remaining/span;
            const turn=reduced?0:cycle*Math.PI*2*(d.active?3:1);
            for(let j=0;j<4;j++)gear(c,x+10+j*(w-20)/3,y+20,13,j%2?-turn:turn);
            // The toothed jaws meet only while the pressure plate is live.
            const gap=d.active?0:reduced?16:6+16*Math.min(1,d.remaining/2);
            for(const side of [-1,1]){
              const end=m+side*gap;
              R(c,side<0?x:end,y-5,w/2-gap,8,col);
              for(let i=6;i<w/2-gap;i+=10)L(c,end+side*i,y+1,end+side*(i-4),y-4,ink,3);
            }
            R(c,x,y+31,w,4,ink);R(c,x,y+31,w*(1-cycle),4,col);
          }
          const status=d.active?(k==='press'?'ZU':'HEISS'):d.remaining<=2?'BALD':'FREI';
          B(c,m-46,y+35,92,27,5,ink,col,2);T(c,status+' '+Math.ceil(d.remaining),m,y+55,17,col,'center');
        }else if(k==='dog'){
          const breath=Math.sin(t*2)*2;
          E(c,x+47,y+26,33,17+breath,'#b97951',ink,3);
          E(c,x+24,y+22,23,21,'#d5925d',ink,3);
          E(c,x+40,y+19,10,18,'#724033',ink,2);E(c,x+14,y+33,14,10,butter);
          E(c,x+5,y+28,6,4,ink);L(c,x+14,y+17,x+24,y+18,ink,3);
          E(c,x+51,y+40,14,5,'#efc094',ink,2);T(c,'z Z',x+56,y-5+breath,18,butter);
        }else if(k==='spring'){
          const travel=reduced?0:4*Math.sin(t*5),cap=y+travel;
          B(c,x+2,y+20,w-4,6,2,ink,mint,2);
          for(let j=0;j<3;j++)L(c,x+5+j*10,cap+5,x+13+j*10,y+20,mint,4);
          B(c,x,cap-6,w,12,3,mint,ink,3);R(c,x+4,cap-4,w-8,3,butter);
          for(let i=0;i<2;i++)chevron(c,m,cap-20-i*13,-Math.PI/2,mint,8);
        }else if(k==='snack'){
          B(c,x,y-12,w,12,4,'#e06d77',ink,2);fish(c,m,y-25+Math.sin(t*3)*3,1,'#ffa7ad');
        }else if(k==='wind'){
          for(let j=0;j<14;j++){
            const start=x+(t*85+hash(j)*w)%(w-54),yy=y+hash(j+5)*370;
            L(c,start,yy,start+40,yy,'#d6fbd89c',3);chevron(c,start+40,yy,0,'#e4ffd9b5',6);
          }
        }else if(['ice','belt','current'].includes(k)){
          const color=k==='belt'?butter:'#a6f5ff';
          R(c,x,y,w,21,k==='belt'?ink:'#28789f');
          R(c,x,y,w,4,color);
          for(let j=0;j<w-25;j+=29){
            const px=x+12+(j+(t*22*Math.sign(d.push)+w*1000))%(w-23);
            if(k==='ice')L(c,px-6,y+15,px+7,y+7,color,3);
            else chevron(c,px,y+12,d.push<0?Math.PI:0,color,5);
          }
        }
      }
      for(const treat of e.treats) {
        B(c,treat.x-21,treat.y-15,42,15,5,'#bb5265',ink,2);
        fish(c,treat.x,treat.y-26+Math.sin(t*6)*3,1.1,butter);
        R(c,treat.x-20,treat.y-48,40*(treat.until-e.time)/4,4,mint);
      }
    }
    function map(canvas,e,renderer){
      const c=canvas.getContext('2d');
      c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);R(c,0,0,W,H,'#17142ef0');
      for(const s of e._solids())R(c,s.x,s.y,s.w,Math.max(15,s.h),'#987585');
      for(const g of e.level.groups)R(c,g.x-24,g.y-68,48,68,'#ffb15d');
      for(const d of e.devices)if(d.kind==='ferry')R(c,d.px,d.py,d.w,23,butter);
      E(c,e.goal.x,e.goal.y-45,41,41,mint);
      for(const k of e.cats)if(!['lost','saved'].includes(k.state))E(c,k.x,k.y-27,20,20,k.state==='block'?red:'#fff6e0');
      const r=renderer;c.strokeStyle='#9ae7ff';c.lineWidth=14;
      c.strokeRect(-r.offsetX/r.scale,-r.offsetY/r.scale,r.width/r.scale,r.height/r.scale);
    }
    return {set,animate,platform,devices,map};
  };
})(globalThis.TD);
