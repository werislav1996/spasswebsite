'use strict';
// The three shops open straight onto the upper lounge. Static parts are baked
// with the rest of the airport. Only the order board and coffee steam move.
window.buildConcourse=function buildConcourse({T,scene,box,round,orb,block,sign,picture,paper,shadow,lamp,plant,windowWall,steel,cream,navy,teal,gold,rise}){

  const y=rise,side=-Math.PI/2,wood=0xb3794e,coffee=0x075e50,red=0xb63725,plum=0x3e2047;
  const put=(x,h,z,w,t,d,c)=>box(x,y+h,z,w,t,d,c);
  const wall=(x,z,w,d,h,c)=>block(x,z,w,d,h,c,y);
  const glow=(x,h,z,w,t,d,c)=>box(x,y+h,z,w,t,d,c,0,0,0,false);
  const face=(g,x,h,z,w,t)=>picture(g,x,y+h,z,w,t,side);
  function text(g,s,x,h,size,color,max,align='center'){
    g.font='900 '+size+'px Arial';g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;
    g.fillText(s,x,h,max);
  }
  function disk(g,x,h,r,c){
    g.fillStyle=c;g.beginPath();g.arc(x,h,r,0,Math.PI*2);g.fill();
  }
  function paw(g,x,h,r,color){
    disk(g,x,h+r*.25,r*.51,color);
    for(const [u,v] of [[-.7,-.25],[-.28,-.65],[.28,-.65],[.7,-.25]])disk(g,x+u*r,h+v*r,r*.22,color);
  }
  function burger(g,x,h,r){
    g.save();g.translate(x,h);g.scale(r/100,r/100);
    g.fillStyle='#feb546';g.beginPath();g.arc(0,-8,88,Math.PI,2*Math.PI);g.fill();
    for(let i=0;i<9;i++)disk(g,(i%5)*26-51+(i>4?13:0),i>4?-55:-30,3.6,'#ffeabd');
    for(const [top,width,height,c] of [[-5,190,14,'#76a850'],[11,182,12,'#e44727'],[25,189,10,'#ffc34b'],[35,177,23,'#67291e'],[61,164,20,'#fba439']]){
      g.fillStyle=c;g.beginPath();g.roundRect(-width/2,top,width,height,10);g.fill();
    }
    g.restore();
  }
  // Fixed walkable footprint, clerestory and daylight stripes.
  put(22,-.16,-12,12,.32,14,0xc1ceca);
  box(22,8.9,-12,12,.3,14,0x87959c);
  for(const z of [-19,-5]){
    windowWall(22,5.7,z,12,6);
    for(let x=16;x<=28;x+=2)box(x,5.7,z,.14,6,.14,steel);
    for(let h of [2.76,4,7.65])box(22,h,z,12,.15,.13,steel);
    put(22,.22,z,12,.43,.14,teal);
  }
  windowWall(28,5.7,-12,14,6,-side);
  for(let z=-19;z<=-5;z+=2)box(28,5.7,z,.14,6,.14,steel);
  for(let z=-18;z<-4;z+=3){
    box(22,8.53,z,12,.43,.18,cream);lamp(18,8.25,z,2.8,.27);
  }
  for(let z=-19;z<-4;z+=2)put(18,.004,z,4,.009,.018,0x738289);
  for(let x=16;x<=20;x+=2)put(x,.004,-12,.018,.009,14,0x738289);
  for(let i=0;i<20;i++)put(20.2+i*.4,.008,-12,.396,.014,13.98,[0xac7b53,0xba8960,0xc89160,0xb68259][i%4]);
  put(19.96,.015,-12,.074,.02,14,gold);
  for(const z of [-14.5,-9.5]){
    wall(24.1,z,7.8,.15,4.24,0x594039);
    for(let i=0;i<12;i++)put(20.35+i*.255,1.6,z,.095,3.2,.2,wood);
    put(20.18,1.95,z,.18,3.88,.29,navy);glow(20.08,1.8,z,.025,3.45,.078,0xffde89);
  }
  for(let x=19.25;x<28;x+=.43)put(x,4.31,-12,.15,.22,14,wood);
  put(23.67,4.47,-12,8.66,.15,14,navy);
  put(19.95,3.62,-12,.64,1.09,14,navy);
  glow(19.59,3.07,-12,.12,.06,14,0xffe49d);
  for(let z of [-16.75,-12,-7.25]){
    lamp(23.66,y+4.15,z,5.7,.2);
    for(let x of [20.6,24.4,26.5]){
      round(x,y+3.63,z,.03,1.1,.03,navy);
      round(x,y+3.16,z,.45,.27,.45,steel);
      lamp(x,y+3,z,.34,.34);
    }
  }
  // Continuous fascia so each shop keeps its identity even from the gates.
  const fascia=paper(2016,144);
  for(const [x,w,bg,fg,title,small] of [
    [0,648,'#004c42','#fff8d7','PAWBUCKS','COFFEE   •   ROASTED DAILY'],
    [648,720,'#bd3020','#ffdc87','MARTIN BURGER','HOT GRILL    /    SINCE 1996'],
    [1368,648,'#391e44','#ffe9c6','DIANA DUTY FREE','BEAUTY    •    TRAVEL    •    GIFTS']
  ]){
    fascia.fillStyle=bg;fascia.fillRect(x,0,w,144);
    fascia.fillStyle=fg;fascia.fillRect(x+8,6,w-16,3);fascia.fillRect(x+8,135,w-16,3);
    disk(fascia,x+76,72,51,fg);disk(fascia,x+76,72,45,bg);
    if(x===648)burger(fascia,x+76,73,38);
    else if(!x)paw(fascia,x+76,72,39,fg);
    else text(fascia,'D',x+76,75,63,fg,70);
    text(fascia,title,x+w/2+56,58,66,fg,w-166);
    text(fascia,small,x+w/2+56,109,22,'#ffffff',w-165);
  }
  face(fascia,19.615,3.63,-12,14,1);
  // From both sides, suspended wayfinding and an open central walkway.
  box(14.75,6.68,-12,.14,.89,5.3,navy);
  for(let z of [-14.2,-9.8])box(14.75,7.81,z,.06,1.42,.06,steel);
  sign('↑   FOOD   /   SHOPS',14.66,6.68,-12,5.23,.81,'#112b42','#ffcc58',side);
  sign('↑   GATES B   /   B7',14.84,6.68,-12,5.23,.81,'#112b42','#ffcc58',-side);
  // Recessed counter, service display and backlit menu.
  wall(27.6,-12,.7,4.8,4.18,0x872f22);
  wall(25.39,-12,.88,4.47,1.03,red);
  put(25.39,1.06,-12,1.07,.11,4.55,cream);
  put(24.93,.32,-12,.06,.12,4.45,gold);
  for(let z of [-13.58,-10.52]){
    put(25.42,1.24,z,.12,.31,.1,navy);
    put(25.42,1.47,z,.12,.36,.58,navy);
    glow(25.35,1.47,z,.022,.29,.51,0x9fe3cf);
    put(25.33,1.51,z,.02,.035,.46,teal);
  }
  const menu=paper(1000,342);
  menu.fillStyle='#251d21';menu.fillRect(0,0,1000,342);
  for(let i=0;i<3;i++){
    const x=i*334;
    menu.fillStyle=i===1?'#ffcb62':'#c83924';menu.fillRect(x+6,6,320,330);
    const color=i===1?'#512919':'#fff1ca';
    text(menu,['CLASSIC','TED SPECIAL','DOUBLE'][i],x+166,53,38,color,280);
    disk(menu,x+166,165,93,i===1?'#b83926':'#fff1c6');
    burger(menu,x+166,167,79);
    text(menu,['CHF 8.90','CHF 11.90','CHF 14.90'][i],x+166,297,35,color,281);
  }
  face(menu,27.22,2.34,-12,4.54,1.55);
  const order=paper(384,96);
  put(24.23,2.59,-13.44,.08,.33,1.32,navy);
  const display=face(order,24.18,2.59,-13.44,1.28,.32);
  for(const z of [-13.96,-12.92])put(24.23,3.45,z,.025,1.52,.025,steel);
  function orderNumber(n){
    order.fillStyle='#101e28';order.fillRect(0,0,384,96);
    text(order,'ABHOLUNG   '+n,192,51,40,'#b3fcaf',355);display.material.map.needsUpdate=true;
  }
  orderNumber(141);
  function tray(x,h,z){
    put(x,h+.025,z,.44,.045,.7,0x802f25);put(x,h+.053,z,.39,.014,.64,cream);
    for(const [v,c] of [[.09,0xe5993e],[.134,0x583422],[.157,0x6c963e],[.182,0xffb645]])
      round(x,y+h+v,z-.11,.218,.041,.218,c);
    orb(x,y+h+.206,z-.11,.218,.081,.218,0xe5a54e);
    round(x,y+h+.16,z+.176,.135,.213,.135,red);round(x,y+h+.267,z+.176,.15,.028,.15,cream);
    round(x,y+h+.32,z+.176,.014,.11,.014,cream);
  }
  tray(25.18,1.12,-11.88);
  function table(x,z,cafe){
    shadow(x,y,z,2.6,2.3);
    wall(x,z,.19,.19,.77,steel);put(x,.8,z,1.04,.095,.85,wood);
    for(const dir of [-1,1]){
      wall(x+dir*.88,z,.51,.48,.48,cafe?coffee:red);
      put(x+dir*1.11,.7,z,.068,.48,.48,cafe?coffee:red);
    }
    if(cafe)cup(x,.85,z);
    else tray(x,.85,z);
  }
  table(22.4,-13.53,false);table(22.4,-10.52,false);
  table(17.84,-15.94,true);table(17.84,-8.14,false);
  // Coffee bar with painted mountain mural and a real stack of takeaway cups.
  wall(27.56,-16.73,.78,4.34,4.2,coffee);
  wall(25.4,-16.74,.86,3.92,1.07,wood);
  put(25.37,1.11,-16.74,1.03,.09,4.07,cream);
  for(let i=0;i<19;i++)put(24.95,.55,-18.52+.195*i,.055,.98,.065,0x72452f);
  function cup(x,h,z){
    round(x,y+h+.117,z,.17,.232,.17,cream);
    round(x,y+h+.11,z,.177,.094,.177,coffee);
    round(x,y+h+.237,z,.185,.026,.185,0x422c20);
  }
  for(let i=0;i<4;i++)cup(25.16,1.155,-17.05+i*.32);
  put(25.48,1.44,-18.01,.5,.55,.8,steel);put(25.2,1.47,-18.01,.08,.18,.73,navy);
  // Recessed espresso machine and a glass pastry case. Details rest on the
  // existing counter so the narrow zone in front of the pass remains playable.
  put(25.211,1.294,-18.017,.128,.124,.69,0x334149);
  for(const v of [-18.19,-17.89]){
    round(25.095,y+1.394,v,.114,.077,.114,steel);
    put(25.028,1.38,v,.168,.032,.035,navy);
    round(25.08,y+1.26,v,.132,.146,.132,0xebdbc2);
    round(25.08,y+1.337,v,.114,.013,.114,0x5a3627);
    glow(25.15,1.502,v,.033,.029,.068,0xb2ffd7);
  }
  const pastry=paper(512,188);
  pastry.fillStyle='#132f2c';pastry.fillRect(0,0,512,188);
  for(const [i,item] of ['ESPRESSO','LATTE','GIPFELI'].entries()){
    const row=40+i*55;
    text(pastry,item,24,row,30,'#ffedbe',298,'left');
    text(pastry,['3.60','5.20','2.80'][i],485,row,30,'#d0e7cf',144,'right');
    pastry.fillStyle='#bc9451';pastry.fillRect(22,row+24,466,2);
  }
  face(pastry,24.906,.68,-16.921,1.606,.589);
  for(const h of [1.183,1.405,1.637])put(25.341,h,-15.559,.705,.03,1.165,0x4a4a44);
  for(const s of [-1,1]){
    put(25.024,1.41,-15.559+s*.55,.046,.46,.038,0xbe9b62);
    for(let i=0;i<3;i++){
      const z=-15.906+i*.34;
      round(25.19,y+(s<0?1.213:1.436),z,.294,.017,.294,cream);
      if(s<0){
        for(const k of [-1,0,1])orb(25.203+.036*Math.abs(k),y+1.271,z+k*.062,.151,.103,.081,k?0xc96a23:0xe99939);
      }else{
        round(25.19,y+1.493,z,.19,.085,.19,0x80462b);
        round(25.19,y+1.548,z,.188,.035,.188,i===1?0xa85535:0xd5a45b);
      }
    }
  }
  const mural=paper(768,420);
  mural.fillStyle='#ddbd80';mural.fillRect(0,0,768,420);disk(mural,523,150,102,'#ffe9ae');
  for(let j=0;j<3;j++){
    mural.fillStyle=['#81905e','#307361','#10473c'][j];
    mural.beginPath();mural.moveTo(0,420);
    for(let i=0;i<=14;i++)mural.lineTo(i*56,200+61*j+Math.sin(i*1.54+j*2.3)*74);
    mural.lineTo(768,420);mural.fill();
  }
  paw(mural,90,80,52,'#10473c');
  text(mural,'KAFFEE  /  CHF 4.20',384,370,39,'#fff6d2',640);
  face(mural,27.14,2.44,-16.73,4.1,2.24);
  table(22.23,-17.66,true);
  // A recessed door in the glass bay. The pressure warning remains legible with motion disabled.
  const service=window.boardingField.service,sx=service.x;
  put(sx,1.56,-18.84,2.12,3.12,.15,0x14222a);
  for(const side of [-1,1]){
    put(sx+side*.98,1.46,-18.61,.15,2.92,.45,steel);
    glow(sx+side*.98,1.46,-18.37,.065,2.92,.035,gold);
  }
  put(sx,2.91,-18.56,2.15,.48,.47,navy);
  sign('SERVICE   /   TOWER',sx,y+2.91,-18.3,2.04,.38,'#102b36','#ffe6ab');
  const shutter=new T.Mesh(new T.BoxGeometry(1.85,2.67,.15),new T.MeshLambertMaterial({color:0x486375}));
  scene.add(shutter);shutter.position.set(sx,y+1.33,-18.5);
  const locked=sign('CAFÉ-PASS',sx,y+1.5,-18.4,1.55,.35,'#702823','#ffdfb5');
  const hot=sign('DAMPF!',sx,y+1.77,-18.69,1.53,.36,'#a3341b','#fff4cd');
  const safe=sign('FREI   ↑',sx,y+1.77,-18.69,1.53,.36,'#07533d','#c6ffdf');
  const lampMat=new T.MeshBasicMaterial({color:0xf78057});
  const light=new T.Mesh(new T.BoxGeometry(1.75,.085,.13),lampMat);
  scene.add(light);light.position.set(sx,y+2.6,-18.39);
  for(let i=0;i<8;i++)put(sx-.77+i*.22,.025,-18.16,.1,.033,.58,i%2?gold:navy);
  const jets=new T.Group();scene.add(jets);
  const fog=new T.MeshBasicMaterial({color:0xffe4c6,transparent:true,opacity:.34,depthWrite:false});
  const puff=new T.SphereGeometry(1,7,4);
  for(let i=0;i<7;i++)jets.add(new T.Mesh(puff,fog));
  // Duty-free display islands with clear circulation around all sides.
  wall(27.6,-7.28,.72,4.28,4.22,plum);
  const advert=paper(672,320);
  advert.fillStyle='#432048';advert.fillRect(0,0,672,320);
  for(let i=0;i<32;i++)disk(advert,i*157%672,i*67%320,(i%5)+2,'#f3ce8f');
  disk(advert,146,166,115,'#d1907a');disk(advert,146,166,105,'#713c65');
  paw(advert,146,160,83,'#f5d39f');
  text(advert,'EAU DE TED',460,130,59,'#fff0ce',366);
  text(advert,'TRAVEL EDITION',460,195,27,'#f1cc9e',350);
  face(advert,27.21,2.66,-7.26,4.04,1.93);
  const colours=[0xc86956,teal,0x8e779e,0x929eb0,0x854631];
  function shelf(x,z,width,kind){
    wall(x,z,.8,width,.47,plum);
    const names=['PARFUM   /   50 ML','CHOCOLAT','VOYAGE'];
    const banner=paper(512,72);
    banner.fillStyle='#271632';banner.fillRect(0,0,512,72);
    text(banner,names[kind],256,36,42,'#ebce95',480);
    face(banner,x-.405,.264,z,width-.055,.161);
    for(const h of [.49,1.02,1.55]){
      put(x,h,z,.9,.064,width,cream);glow(x-.457,h,z,.024,.037,width,0xffdeaf);
      for(let i=0;i<Math.floor(width/.27);i++){
        const v=z-width/2+.16+i*.27,c=colours[(i+Math.round(h*4))%5];
        if(kind===0){
          // Faceted bottles, brass collars and a row of low perfume flasks.
          const tall=(i+Math.round(h*2))%3!==0;
          const neck=h+(tall?.318:.232);
          if(tall)put(x-.18,h+.177,v,.19,.282,.185,c);
          else round(x-.18,y+h+.134,v,.224,.199,.224,c);
          round(x-.18,y+neck+.023,v,.087,.057,.087,gold);
          put(x-.18,neck+.076,v,.095,.066,.113,plum);
          put(x-(tall?.28:.292),h+.162,v,.012,.078,.139,cream);
        }else if(kind===1){
          for(let k=0;k<2+i%3;k++){
            put(x-.088,h+.077+k*.082,v,.392,.069,.229,k%2?c:plum);
            put(x-.292,h+.077+k*.082,v,.019,.055,.053,gold);
          }
        }else{
          const bagHeight=i%2?.299:.238;
          put(x-.149,h+.04+bagHeight/2,v,.241,bagHeight,.212,c);
          put(x-.149,h+.055+bagHeight,v,.082,.052,.125,navy);
          for(const side of [-1,1])put(x-.278,h+.04+bagHeight/2,v+side*.077,.017,bagHeight,.016,gold);
        }
      }
    }
    for(const side of [-1,1])put(x+.34,.99,z+side*(width/2-.05),.058,1.6,.085,plum);
  }
  shelf(26.33,-7.31,3.23,0);shelf(22.25,-6.33,1.49,1);shelf(22.25,-8.69,1.03,2);
  plant(17.51,y,-18.29);plant(17.51,y,-5.71);
  const mist=new T.Group();scene.add(mist);
  const steamMat=new T.MeshBasicMaterial({color:0xfff6d6,transparent:true,opacity:.29,depthWrite:false});
  const steamShape=new T.SphereGeometry(1,7,4);
  for(let j=0;j<3;j++)mist.add(new T.Mesh(steamShape,steamMat));
  let number=141;
  return function updateConcourse(seconds,player,calm,low,stage,story){
    const here=player.x>8&&player.z<-3;
    const open=service.open(stage,story),danger=open&&service.phase(story,seconds).hot;
    shutter.visible=locked.visible=!open;hot.visible=danger;safe.visible=open&&!danger;
    lampMat.color.setHex(!open?0xe44630:danger?0xff8a35:0x76ffd0);
    jets.visible=here&&danger&&!calm;
    if(jets.visible)jets.children.forEach((m,i)=>{
      const k=(seconds*.92+i*.29)%1;
      m.position.set(sx+Math.sin(i*8)*.68,y+.15+1.96*k,-18.23+.22*k);
      m.scale.setScalar(.06+.18*Math.sin(Math.PI*k));
    });
    mist.visible=here&&!calm&&!low;
    if(!here||calm)return;
    const next=141+Math.floor(seconds/5)%8;
    if(number!==next){orderNumber(next);number=next;}
    if(!mist.visible)return;
    mist.children.forEach((m,j)=>{
      const t=(seconds*.67+j/3)%1;
      m.position.set(17.84+Math.sin(t*7)*.055,y+1.10+t*.52,-15.94+Math.sin(t*3)*.085);
      const r=.025+.048*Math.sin(t*Math.PI);m.scale.set(r,r*1.42,r);
    });
  };
};
