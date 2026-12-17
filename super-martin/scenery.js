/* Kulissen und spielnahe Hinweise. Alle Kanten liegen in Weltkoordinaten.
   Nur die fernen Räume bewegen sich langsamer als Martins Kamera. */
(function(root){
  'use strict';
  const T=root.SM.Tour;
  const {box,dot,line,poly,label,glint,cloud,shrub}=T.icons;
  const ink='#172342',ivory='#fff5d2',light='#f6ffff',brass='#ffbe49',mint='#70ffcc';
  const wet=z=>z.kind==='water'||z.kind==='tide';
  const surface=z=>z.kind==='tide'?z.value:z.y;
  const wrap=(n,m)=>(n%m+m)%m;

  function bathroom(r,laundry){
    const c=r.ctx,pan=r.camera*.34;
    box(c,0,-r.sky,960,1800+r.sky,'#5599ac');
    for(let i=0;i<16;i++){
      const x=i*68-pan%68;
      for(let j=-Math.ceil(r.sky/68);j<7;j++){
        const y=j*68;
        box(c,x,y,66,66,j<4?'#a5e1db':'#78c6ca');
        box(c,x,y,66,3,'#cdf4e3');box(c,x,y,3,66,'#c9f2e455');
        box(c,x+4,y+63,62,3,'#357e902b');
        if(j===3)poly(c,[x+33,y+14,x+53,y+33,x+33,y+53,x+13,y+33],'#65b8c1');
      }
    }
    box(c,0,265,960,12,'#43819b');box(c,0,266,960,5,ivory);
    box(c,0,415,960,29,'#41778c');box(c,0,415,960,6,'#ffedca');
    for(let i=0;i<3;i++){
      const x=i*788-pan%788;
      // Fenster mit gefrosteter Scheibe, aufgehängte Tücher und Seifenspender.
      box(c,x+24,57,227,185,'#56949e');box(c,x+18,51,227,185,'#fff5d9');
      box(c,x+30,63,203,161,'#65bde0');
      cloud(c,x+92,138,.84,'#bbebee');cloud(c,x+168,111,.66,'#fff8dc');
      box(c,x+30,182,203,42,'#a5e4df');box(c,x+125,59,11,169,'#fff9dd');
      box(c,x+26,145,212,10,'#fff9dd');box(c,x+11,229,241,11,'#edbe96');
      box(c,x+11,226,241,5,ivory);
      for(const d of [0,193])dot(c,x+307+d,111,12,12,'#478290');
      box(c,x+307,107,193,9,'#547d9a');box(c,x+307,107,193,3,light);
      for(const j of [0,1]){
        const u=x+325+82*j,h=j?95:132;
        box(c,u+6,110,68,h,'#438b955c');
        box(c,u,103,68,h,j?'#ffcd72':'#ed8179');
        box(c,u,103,68,6,j?'#ffe6af':'#ffad94');
        box(c,u+47,110,10,h-7,'#77406a28');
        for(const v of [13,22])box(c,u,103+h-v,68,4,ivory);
      }
      box(c,x+561,181,168,13,'#527e93');box(c,x+561,181,168,4,ivory);
      for(let j=0;j<3;j++){
        const u=x+579+j*46,h=[44,64,34][j];
        box(c,u,181-h,30,h,['#5181be','#db6d86','#ffaa51'][j]);
        box(c,u+6,171-h,18,10,'#446b8a');box(c,u+3,187-h,4,h-13,'#ffffff66');
        box(c,u+3,159,24,12,ivory);
      }
    }
    if(laundry){
      for(const center of [930,1965,2790]){
        const x=center-r.camera;
        if(x< -320||x>1300)continue;
        box(c,x-219,32,438,412,'#e4f4eb',5);
        box(c,x-204,47,408,54,'#608997',3);
        box(c,x-184,59,124,28,'#b1dccb',3);
        for(let j=0;j<3;j++)dot(c,x+23+24*j,74,6,6,j?ivory:mint);
        dot(c,x+144,74,21,21,ivory,4);line(c,x+144,74,x+156,62,ink,4);
        for(const [rad,col] of [[165,'#8db3bd'],[142,'#d2f6e8'],[130,'#35618c']])dot(c,x,277,rad,rad,col,3);
        c.save();c.translate(x,277);c.rotate(r.t*.72);
        for(let i=0;i<7;i++){
          c.rotate(2*Math.PI/7);
          box(c,57,-31,47,62,['#76b7cd','#e19d95','#d1dfc3'][i%3]);
          box(c,68,-31,7,62,'#ffffff50');
        }
        c.restore();
      }
    }
  }

  function balcony(r){
    const c=r.ctx,sky=c.createLinearGradient(0,-r.sky,0,423);
    sky.addColorStop(0,'#7389d3');sky.addColorStop(.62,'#fca193');sky.addColorStop(1,'#ffe2a2');
    box(c,0,-r.sky,960,1800+r.sky,sky);
    dot(c,704-r.camera*.045,176,47,47,'#ffedb4');
    for(let j=0;j<7;j++)cloud(c,j*212-wrap(r.camera*.1+r.t*5,212),84+j*83%142,1.05,'#fff6da73');
    for(let j=0;j<10;j++){
      const x=j*123-r.camera*.23%123,y=230+j*83%92;
      box(c,x,y,118,229,'#8777a5');box(c,x-4,y,125,10,'#6d6491');
      for(let i=0;i<4;i++)box(c,x+13+i*26,y+28,12,23,'#ffc99b99');
    }
    box(c,0,444,960,1190,'#423863');
    for(let j=0;j<23;j++)box(c,j*48-r.camera*.78%48,315,9,130,'#514e74');
    box(c,0,305,960,15,'#524568');box(c,0,305,960,4,'#ffe4aa');
    const door=287-r.camera;
    box(c,door-310,0,310,444,'#ffe1b1');box(c,door-256,55,225,389,'#6e859e',5);
    box(c,door-246,65,205,379,'#9adddf');box(c,door-158,59,14,385,ivory);
    box(c,door-61,233,10,49,ink);
  }

  function climb(r){
    const c=r.ctx,tree=r.s.id==='5-3',night=r.s.id==='9-3',height=-(r.s.cameraY||0);
    const grad=c.createLinearGradient(0,-r.sky-height*.24,0,470);
    grad.addColorStop(0,tree?'#65c7eb':night?'#171c48':'#6559a7');
    grad.addColorStop(1,tree?'#dff698':night?'#46568d':'#ffb29b');
    box(c,0,-r.sky,960,1900+r.sky,grad);
    for(let j=0;j<8;j++){
      const x=j*138-70,y=103+j*71%158+height*.24;
      if(tree){
        box(c,x,y,52,560,'#5a917b');shrub(c,x+28,y,1.85,'#58ad7e');
        cloud(c,x,wrap(76+j*178+height*.17,670)-110,1.3,'#ffffff69');
      }else{
        box(c,x,y,121,540,'#3f4576');
        for(let k=0;k<9;k++)for(let m=0;m<3;m++)box(c,x+16+m*34,y+14+42*k,20,22,(j+m+k)%4?'#939bbe6b':'#ffd59c99');
      }
    }
    for(let i=0;i<9;i++){
      const y=444+height*.74-i*163;
      if(y< -r.sky-220||y>600)continue;
      if(tree){
        box(c,391,y-164,160,166,'#886c64');box(c,401,y-164,46,166,'#b28b69');
        line(c,470,y,470+(i%2?-213:212),y-157,'#886c64',42);
        shrub(c,470+(i%2?-226:225),y-126,1.6,i>4?'#8cc963':'#62ae65');
      }else{
        box(c,0,y,960,12,'#262a5066');
        for(const x of [14,898]){
          box(c,x,y-162,48,162,'#29335c');box(c,x+3,y-162,6,162,'#5d6186');
          box(c,x+3,y-95,42,42,'#182541');label(c,String(i+1).padStart(2,'0'),x+24,y-73,22,night?mint:ivory,false);
        }
      }
    }
    box(c,0,444+height,960,1300,'#222344');
  }

  function cityInterior(r){
    const c=r.ctx,s=r.s,station=s.id==='6-2',cam=r.camera;
    box(c,0,-r.sky,960,1800+r.sky,station?'#202040':'#433557');
    if(station){
      const pan=cam*.78;
      for(let i=0;i<17;i++){
        const x=i*62-pan%62;
        for(let y=45;y<408;y+=32){
          box(c,x,y,60,30,y===205||y===237?'#42858a':'#4c5374');
          box(c,x,y,60,2,'#ffffff18');
        }
      }
      for(let i=0;i<5;i++){
        const x=i*306-pan%306;
        box(c,x+10,32,170,17,'#373858',3);box(c,x+20,45,150,6,'#fff4bf');
        poly(c,[x+20,51,x+170,51,x+229,274,x-39,274],'#fff3ce0e');
        box(c,x+222,45,41,374,'#32355a');box(c,x+222,45,9,373,'#6a7997');
        box(c,x+218,389,49,30,'#181f42');
      }
      for(const [u,name] of [[340,'WESTTOR'],[1490,'MITTE'],[2630,'NACHTPOST'],[3810,'DEPOT']]){
        const x=u-cam;
        if(x< -160||x>1120)continue;
        box(c,x-95,146,190,44,'#212347',3);box(c,x-88,152,32,32,'#338dd2');
        label(c,'U',x-72,169,25,light,false);label(c,name,x+18,169,20,ivory,false);
        box(c,x-88,208,176,4,'#b9d6c8');
        for(let i=0;i<5;i++)dot(c,x-80+i*40,210,5,5,i===2?brass:ivory);
      }
      box(c,0,416,960,27,'#1c2443');box(c,0,423,960,4,'#70768d');
    }else{
      const boss=s.id==='6-6',pan=cam*.42;
      box(c,0,15,960,330,boss?'#453667':'#67759a');
      for(let i=0;i<5;i++){
        const x=i*269-pan%269;
        box(c,x+9,57,241,229,'#465280',5);box(c,x+13,61,233,221,'#ac8baf');
        for(let j=0;j<6;j++){
          const y=142+(j*71+i*26)%90;
          box(c,x+j*39+13,y,39,282-y,'#51456f');
          for(let h=y+9;h<269;h+=20)box(c,x+j*39+19,h,12,6,'#ffdea98c');
        }
        box(c,x+129,62,8,220,'#3a3963');box(c,x+14,61,232,28,'#526180');
        for(let j=0;j<3;j++)box(c,x+14,65+j*9,232,3,'#97a4c2');
        if(!boss){
          box(c,x+23,344,213,89,'#373558');box(c,x+16,335,228,15,'#94605c');
          box(c,x+61,258,89,55,'#343451',3);box(c,x+66,264,79,43,'#628a94');
          box(c,x+97,314,13,21,'#36324e');
          for(let j=0;j<4;j++)box(c,x+166+j%2*5,325-j*9,38,8,j%2?'#d7c3ae':'#95a3ba');
        }else{
          box(c,x+94,334,63,110,'#3a315a');dot(c,x+125,311,32,55,'#754455');
        }
      }
      if(boss)box(c,0,369,960,16,'#966e67');
    }
  }

  function island(r){
    const c=r.ctx,pan=r.camera*.18,horizon=192;
    const sky=c.createLinearGradient(0,-r.sky,0,horizon);
    sky.addColorStop(0,'#34acd2');sky.addColorStop(1,'#ffdda2');
    box(c,0,-r.sky,960,1900+r.sky,sky);
    dot(c,733-pan*.22,87,41,41,'#fff1bc');
    for(let j=0;j<6;j++)cloud(c,j*245-wrap(pan*.56+r.t*8,245),43+j*53%84,.58+j%3*.17,'#fff5d7bb');
    // Die Leuchtturminsel begleitet den Schwimmer bis zur Landungsbrücke.
    const x=901-pan;
    for(const d of [-1,1])shrub(c,x+d*92,190,1.16,'#5f9191');
    poly(c,[x-30,183,x-15,62,x+15,62,x+30,183],'#fff3d7',3);
    for(const y of [86,136])box(c,x-20,y,40,17,'#d6615d');
    box(c,x-15,40,30,24,ivory,3);box(c,x-23,60,46,8,'#784762',2);
    poly(c,[x-25,40,x,21,x+25,40],'#b9504e',3);glint(c,x,51,'#fff6a1',1.3);
    shrub(c,x+34,182,.76,'#2c867e');shrub(c,x-65,186,1.21,'#1f7778');
    poly(c,[x-198,192,x-127,176,x-66,182,x+12,158,x+127,184,x+189,192],'#486281');
  }

  function reefLife(r){
    const c=r.ctx,cam=r.camera;
    // Gewölbe und Wurzeln liegen hinter dem Durchlass. Nur die helle Riffkante ist fest.
    for(const a of r.s.platforms){
      if(a.type!=='reef'||!r.visible(a.x-50,a.w+100))continue;
      const x=a.x,end=x+a.w,bottom=a.y+a.h;
      if(bottom<444){
        c.save();c.globalAlpha=.73;
        c.fillStyle='#155273';c.beginPath();c.moveTo(x-35,444);
        c.lineTo(x-10,bottom-29);c.lineTo(end+10,bottom-29);c.lineTo(end+30,444);
        c.lineTo(end-12,444);c.bezierCurveTo(end-12,bottom+1,x+10,bottom+1,x+10,444);
        c.closePath();c.fill();
        c.restore();
      }
      for(const u of [x,end]){
        dot(c,u,434,45,18,'#205977');dot(c,u-11,426,21,14,'#297694');
        for(let j=0;j<3;j++)dot(c,u+18+j*6,430-j*7,5,9,'#45a590');
      }
    }
    // Die entfernten Fische sind blasse Silhouetten ohne Konturen oder Augen.
    for(let i=0;i<3;i++){
      const u=cam+wrap(624*i+r.t*24-cam*.43,1450)-219,v=254+i*51;
      for(let j=0;j<5;j++){
        const x=u+j*33,y=v+Math.sin(j*34+i+r.t*.9)*15;
        dot(c,x,y,9,4,'#1554887a');
        poly(c,[x-6,y,x-14,y-5,x-14,y+5],'#1554887a');
      }
    }
    for(let i=Math.floor(cam/188);i<Math.ceil((cam+980)/188);i++){
      const u=i*188;
      for(let j=0;j<6;j++){
        const x=u+j*12,y=420-(i*53+j*36)%72;
        const lean=Math.sin(r.t*1.6+j)*8;
        poly(c,[x,447,x-7,y+21,x+lean,y,x+7,y+34,x+5,447],j%2?'#126888':'#20878a');
      }
      if(i%3===1){
        const x=u+108;
        for(let j=0;j<4;j++){
          const h=390+(j*17)%43;
          line(c,x,444,x+j*9-14,h,'#bb607a',8);
          line(c,x+j*9-14,h,x+j*14-24,h-13,'#ff9682',6);
        }
      }
    }
  }

  function shower(r,z){
    const c=r.ctx,x=z.x,end=z.end,u=x+270;
    // Brause mit geschwungenem Steigrohr, Vorhang und zwei Halteringen.
    c.save();c.translate(0,-48);
    box(c,end-25,122,17,317,'#5c779a',3);
    box(c,u,109,end-u-8,20,'#7ca0bc',3);box(c,u,110,end-u-10,5,light);
    box(c,u-12,109,26,42,'#83bbca',3);
    poly(c,[u-62,175,u-20,142,u+20,142,u+62,175],'#457897',4);
    box(c,u-67,171,134,13,'#aacdd5',3);
    for(let j=0;j<13;j++){
      const v=u-57+j*10;
      box(c,v,177,4,5,ink);
      for(let k=0;k<3;k++){
        const y=188+wrap(j*73+k*82+r.t*225,242);
        line(c,v+(y-184)*(j-6)*.05,y,v+(y-172)*(j-6)*.05,y+10,'#e6ffffaa',3);
      }
    }
    c.restore();box(c,x-36,66,end-x+68,8,'#5d7092',2);
    for(const d of [-1,1])for(let j=0;j<4;j++){
      const v=(d<0?x:end-25)+d*(j-1)*21;
      box(c,v,62,6,27,ivory,1);box(c,v-7,82,24,244-j*12,j%2?'#c76d85':'#f39b91');
      box(c,v-7,105,24,11,'#ffe3bd');box(c,v-7,298-j*12,24,5,'#ffe3bd');
    }
    for(let j=0;j<17;j++)dot(c,x+15+j*34,386+3*Math.sin(j+r.t*3),13+j%5,6+j%10,'#f5ffffcc');
  }

  function air(r,z){
    const c=r.ctx,w=z.end-z.x,x=z.x+w/2,y=z.y,fan=z.kind==='updraft';
    if(fan){
      box(c,z.x,424,w,20,'#384576',3);
      for(let i=0;i<7;i++)box(c,z.x+6+i*(w-4)/7,428,9,12,'#89cfee');
      for(let j=0;j<5;j++){
        const v=418-wrap(r.t*137+j*61,415-y);
        line(c,x-w*.36,v,x+w*.36,v,'#ecffff6b',3);
        label(c,'↑',x,v,22,light);
      }
      return;
    }
    const bath=r.s.id==='1-5',h=bath?153:444-y;
    box(c,x-45,431,90,13,bath?'#4988aa':'#30577c',3);
    for(let i=0;i<6;i++)box(c,x-37+i*14,435,6,6,light);
    for(let j=0;j<32;j++){
      const a=wrap(j*43+r.t*131,h),v=430-a,rad=3+j%6;
      const u=x+Math.cos(a*.044+j*2)*w*(.18+.18*a/h);
      dot(c,u,v,rad+2,rad+2,'#ceffff9c');dot(c,u,v,rad,rad,'#38bcde86');
      box(c,u-2,v-rad+1,3,3,'#feffff');
    }
  }

  function current(r,z){
    const c=r.ctx,d=Math.sign(z.value);
    for(let i=0;i<16;i++){
      const x=z.x+wrap(i*131+r.t*z.value,z.end-z.x),y=Math.max(222,z.y+17)+i*41%(411-Math.max(215,z.y));
      line(c,x,y,x+d*(8+i%4*5),y,'#a1ffff96',2+i%2);
      dot(c,x+d*22,y,3,3,'#dcffffa1');
    }
  }

  T.interior=r=>{
    const s=r.s;
    if(s.room)return false;
    if(['6-2','6-5','6-6'].includes(s.id))cityInterior(r);
    else if(s.id==='4-4')island(r);
    else if(s.id==='1-5'||s.id==='1-S')bathroom(r,s.id==='1-S');
    else if(s.id==='1-6')balcony(r);
    else if(s.checkpoints.some(cp=>cp.floor!=null))climb(r);
    else return false;
    return true;
  };

  function tub(r,z){
    const c=r.ctx,x=z.x,y=z.y,end=z.end;
    const faucet=x+25;
    if(!z.value){
      box(c,x-33,y-113,18,113,'#84b8d3',4);
      box(c,x-33,y-113,70,18,'#91c6d8',4);
      box(c,faucet-5,y-96,17,26,'#84b8d3',3);
      box(c,x-30,y-111,62,5,light);
      box(c,x-44,y-127,43,10,'#ea6063',3);
      box(c,faucet-2,y-68,10,70,'#65defa');
      for(let i=0;i<3;i++)box(c,faucet,y-68+wrap(r.t*137+i*22,58),4,10,light);
      // Gummiente am ruhigen Ende.
      const u=end-125,v=y-11+3*Math.sin(r.t*3);
      dot(c,u,v,27,15,'#ffbf38',3);dot(c,u-14,v-17,14,14,'#ffe164',3);
      box(c,u-37,v-17,14,7,'#fa6935',2);dot(c,u-18,v-21,3,3,ink);dot(c,u+7,v-1,12,6,'#ffe375');
    }else{
      const d=Math.sign(z.value),u=d>0?x+6:end-6;
      for(let j=0;j<2;j++){
        const v=y+35+j*47;
        box(c,u-9,v-16,18,32,'#52678d',3);box(c,u-4,v-11,8,22,'#bffaff');
        for(let k=0;k<9;k++){
          const n=wrap(24*k+r.t*142,178);
          dot(c,u+d*(n+13),v-11*Math.sin(n*.06+j),5-n*.02,3,'#c5ffff9e');
        }
      }
      for(let i=0;i<5;i++)box(c,end-72+i*11,435,5,8,ink);
    }
  }

  // Die Schleusen tragen die Wassersäulen. Die Wrackteile sitzen in einem
  // gefluteten Schiffsrumpf, mit Spanten und Bullaugen hinter der Schwimmbahn.
  function hull(r,z,y){
    const c=r.ctx,x=z.x;
    box(c,x,y,z.end-x,444-y,'#11517f');
    for(let u=x+32;u<z.end;u+=178){
      if(!r.visible(u,184))continue;
      box(c,u,y,18,444-y,'#213e65');
      box(c,u+3,y,4,444-y,'#4380a5');
      if(u+156>=z.end)continue;
      dot(c,u+94,y+82,43,43,'#245074',5);
      dot(c,u+94,y+82,32,32,'#4694aa',4);
      line(c,u+75,y+84,u+96,y+62,'#7ddddd',5);
      for(let j=0;j<4;j++){
        const v=440-j*14;
        box(c,u+39+j*4+Math.sin(r.t+j)*6,v,11,21,'#449483');
        box(c,u+70-j*3+Math.sin(r.t+j)*6,v,9,22,'#47ac9e');
      }
    }
  }

  function sluice(r,z,y){
    const c=r.ctx;
    for(const u of [z.x,z.end]){
      if(!r.visible(u-32,64))continue;
      box(c,u-12,y-13,24,457-y,'#3b536f',3);
      box(c,u-9,y-8,5,448-y,'#8799ad');
      for(let v=y+14;v<435;v+=32){
        box(c,u+2,v,6,6,'#b3d4cf');box(c,u-11,v+14,22,4,'#213456');
      }
      box(c,u-18,y-17,36,17,'#ae6849',3);box(c,u-15,y-17,30,4,'#ffd997');
      // Durchlass in der Schleuse, die Wassergrenze bleibt sichtbar.
      box(c,u-12,326,24,118,'#294d686b');
      for(let j=0;j<4;j++)box(c,u-13+j*7,317,4,10,brass);
    }
    const d=Math.sign(z.value),x=d>0?z.x+47:z.end-47,v=y+67;
    dot(c,x,v,29,29,'#406783',4);
    c.save();c.translate(x,v);c.rotate(r.t*d*2);
    for(let j=0;j<4;j++){
      c.rotate(Math.PI/2);poly(c,[0,0,6,-21,18,-13,7,2],'#8ce1dc',2);
    }
    dot(c,0,0,7,7,brass,2);c.restore();
  }

  function water(r,z){
    const c=r.ctx,y=surface(z),x=z.x,end=z.end,bath=r.s.id==='1-5';
    const bottom=bath?444:720+r.extra;
    const wreck=r.s.id==='4-2'||r.s.id==='4-S';
    if(wreck)hull(r,z,y);
    const grad=c.createLinearGradient(0,y,0,Math.max(y+64,480));
    grad.addColorStop(0,bath?'#24cdddde':'#0abbdcd9');grad.addColorStop(1,'#13529df2');
    if(bath){
      box(c,x,y-17,end-x,461-y,'#d7f7ea');
      box(c,x,y-17,end-x,7,light);
      box(c,x,y-10,end-x,4,'#70bbc3');
    }
    c.save();if(wreck)c.globalAlpha=.56;
    box(c,x,y,end-x,bottom-y,grad);c.restore();
    if(bath){if(z.shower)shower(r,z);else tub(r,z);}
    c.save();c.beginPath();c.rect(x,y,end-x,bottom-y);c.clip();
    // Lichtbahnen und Blasen zeigen Strömung und Tiefe auch ohne Text.
    for(let i=x;i<end+85;i+=159){
      const u=i+Math.sin(i+r.t)*16;
      poly(c,[u,y,u+46,y,u-42,495,u-115,495],'#bbfff52b');
    }
    if(!bath&&!z.cove&&z.kind!=='tide'){
      for(const u of [x,end-13]){
        box(c,u,y,13,444-y,'#193951a8');
        for(let j=y+12;j<443;j+=35)box(c,u+2,j,9,4,'#fff0aa85');
      }
    }
    const flow=z.kind==='tide'?0:z.value;
    for(let i=0;i<end-x;i+=39){
      const u=x+wrap(i+flow*r.t*.55,end-x),v=y+wrap(i*4.7+i%83*3-r.t*38,Math.max(60,455-y));
      if(!r.visible(u,35))continue;
      if(T.sheltered(z,u,v))continue;
      dot(c,u,v,2+i%4,2+i%4,'#e0ffff6b');box(c,u-2,v-2,2,2,light);
      if(flow&&i%117===0){
        const d=Math.sign(flow),h=y+26;
        for(const j of [0,9]){
          line(c,u+j,h-5,u+j+d*6,h,'#cffff8',3);line(c,u+j+d*6,h,u+j,h+5,'#cffff8',3);
        }
      }
    }
    c.restore();
    if(wreck)sluice(r,z,y);
    if(z.cove)reefLife(r);
  }

  function foam(r,z){
    const c=r.ctx,y=surface(z),x=z.x,end=z.end;
    const start=x+Math.max(0,Math.floor((r.camera-x-35)/24))*24;
    for(let u=start;u<Math.min(end,r.camera+985);u+=24){
      const v=y+Math.round(Math.sin(r.t*3+u*.043)*2),w=Math.min(24,end-u);
      const p=r.s.player;
      if(u<p.x+p.w&&u+w>p.x&&v>=p.y&&v<p.y+Math.min(45,p.h*.58))continue;
      box(c,u,v,w,6,'#6bf4ea');box(c,u,v,w,3,light);
      if(Math.floor((u-x)/24)%3===0)box(c,u,v+9,w*.62,2,'#c8ffffad');
    }
    const p=r.s.player;
    if(p.water&&p.x+p.w/2>=x&&p.x+p.w/2<end&&p.y<y+8){
      for(const d of [-1,1])dot(c,p.x+19+d*21,y+2,9,3,'#efffff');
    }
  }

  function hazards(r){
    const c=r.ctx,s=r.s;
    for(const [x,end] of s.gaps||[]){
      if(!r.visible(x,end-x))continue;
      if(s.id==='1-3'||s.id==='1-S'&&!s.zones.some(z=>wet(z)&&z.x<=x&&z.end>=end)){
        // Gefährliche Abflüsse tragen keine Schaumkante.
        const mid=(x+end)/2;
        box(c,x,444,end-x,1200,'#25203d');
        for(const d of [-1,1]){
          const u=d<0?x:end-14;
          box(c,u,443,14,86,'#75839b',3);box(c,u+3,445,4,80,'#c6e6ef');
        }
        for(let u=x+12;u<end-28;u+=20){
          poly(c,[u,517,u+9,492,u+19,517],'#ee735f',2);
        }
        box(c,mid-23,455,46,26,'#b63e44',3);label(c,'!',mid,469,22,ivory,false);
      }else if(s.world===4&&!s.zones.some(z=>wet(z)&&z.x<=x&&z.end>=end)){
        box(c,x,444,end-x,1240,'#15213f');
        for(let u=x;u<end;u+=47){
          const y=474+Math.sin(u)*11;
          poly(c,[u-6,540,u+18,y,u+50,540],'#4f4c71',3);
          poly(c,[u+8,y+24,u+18,y,u+35,y+24],'#ff8666');
        }
      }
    }
  }

  function field(r,z){
    const c=r.ctx,down=z.value>1,col=down?'#ff896d':'#79f8ff',d=down?1:-1;
    for(const x of [z.x,z.end]){
      line(c,x,0,x,444,'#2633639c',10);
      for(let j=0;j<5;j++)box(c,x-7,75+j*78,14,21,col,2);
      box(c,x-21,181,42,43,'#374674',3);label(c,down?'↓':'↑',x,203,31,col);
      box(c,x-18,428,36,16,'#434675',3);
    }
    for(let u=z.x+83;u<z.end-35;u+=121){
      const v=135+wrap(u*7+r.t*d*40,221);
      c.save();c.globalAlpha=.66;
      line(c,u,v-d*45,u,v-d*27,col,4);
      box(c,u-12,v-12,24,24,down?'#965a60':'#5786ba',2);
      box(c,u-3,v-12,6,24,col);
      c.restore();
    }
  }

  function rail(c,a,dim){
    const x=a.baseX+a.w/2,end=x+a.dx,y=a.baseY+33;
    line(c,x,y,end,y,ink,8);line(c,x,y,end,y,dim?'#64d9df':'#8ffff6',3);
    for(const u of [x,end]){box(c,u-6,y-7,12,14,brass,2);box(c,u-3,y-3,6,6,ivory);}
    if(!dim)box(c,a.x+a.w/2-9,a.y+19,18,18,'#7c95b1',3);
  }

  function wiring(r){
    const c=r.ctx,s=r.s,col=s.reversed?mint:'#ffac4d';
    const levers=s.switches.filter(a=>a.kind!=='door').map(a=>a.x);
    const motors=s.belts.filter(a=>a.switchable).map(a=>a.x+12);
    const connections=levers.concat(motors);
    if(!levers.length||!motors.length)return;
    for(const [width,tint] of [[8,ink],[3,col]]){
      line(c,Math.min(...connections),489,Math.max(...connections),489,tint,width);
      for(const u of levers)line(c,u,437,u,489,tint,width);
      for(const u of motors)line(c,u,489,u,470,tint,width);
    }
    for(const u of motors)dot(c,u,471,6,6,col,2);
  }

  T.tell=(r,b)=>{
    const c=r.ctx,k=b.kind,L=b.arenaLeft,wind=b.phase==='windup';
    if(!wind&&!b.turn&&b.phase!=='attack'&&b.phase!=='fire'&&b.phase!=='jump')return;
    const arrow=(x,y,d)=>{
      for(let i=0;i<2;i++){
        const u=x+d*i*16;
        poly(c,[u,y-12,u+12*d,y,u,y+12,u-7*d,y+12,u+4*d,y,u-7*d,y-12],brass,2);
      }
    };
    if(k==='fortress'&&b.attack==='fire'){
      const x=b.x+b.w/2+(wind?b.facing:b.aim)*75;
      if(wind){
        c.save();c.setLineDash([14,10]);line(c,x,350,b.facing<0?L:b.arenaRight,350,'#ffbe7b',4);c.restore();
      }
      const u=Math.max(L+70,Math.min(r.s.player.x+19,b.arenaRight-70));
      label(c,'↓ DUCKEN',u,283,23,ivory);
    }else if(k==='fortress'||k==='final'&&b.hp===3){
      const x=k==='fortress'?b.target+b.w/2:b.target;
      box(c,x-b.w/2,436,b.w,8,'#ff6753',2);label(c,'▼',x,405,25,brass);
    }else if((k==='sweeper'||k==='vacuum')&&(wind||b.turn)){
      for(let i=1;i<=3;i++)arrow(b.x+b.w/2+b.facing*(96+i*47),401,b.facing);
    }else if(k==='chief'&&wind){
      label(c,'▼',b.liftX,349,29,brass);arrow(b.liftX+54*b.facing,413,b.facing);
    }else if(k==='pilot'&&b.drop!=null){
      c.save();c.setLineDash([5,9]);line(c,b.drop,148,b.drop,434,'#ffbc64',4);c.restore();
      label(c,'▼',b.drop,165,28,brass);
    }else if(wind&&(k==='captain'||k==='final'&&b.hp===2)){
      for(const y of k==='captain'?[298,314]:[401])arrow(b.x+60+b.facing*112,y,b.facing);
    }
  };

  T.copier=(c,x,t)=>{
    box(c,x-152,274,145,154,'#abb2d4',5);box(c,x-139,296,121,58,'#505475',4);
    box(c,x-155,258,154,22,'#585873',4);box(c,x-124,235,102,21,ivory,3);
    box(c,x-69,283,45,22,'#21364c',3);box(c,x-62,289,31,10,'#fc7061');
    for(const u of [x-120,x-33])dot(c,u,430,14,14,ink);
    for(const y of [367,394]){
      box(c,x-139,y,120,22,'#dee1f0',2);box(c,x-95,y+4,28,6,'#585873');
    }
    for(let j=0;j<4;j++){
      const u=wrap(t*124+j*39,155);
      box(c,x-87-u,318-u*.85,52,10,ivory,2);
    }
  };

  T.setting=r=>{
    const c=r.ctx,s=r.s;if(s.room)return;
    hazards(r);
    for(const z of s.zones||[]){
      if(!r.visible(z.x,z.end-z.x))continue;
      if(wet(z))water(r,z);
      if(z.kind==='gravity')field(r,z);
      if(z.kind==='jet'||z.kind==='updraft')air(r,z);
      if(z.kind==='current')current(r,z);
      if(z.kind==='beam'){
        for(const u of [z.x+13,z.end-13]){
          box(c,u-4,0,8,z.value-30,'#34385c');box(c,u-2,0,3,z.value-30,'#91a3b8');
        }
        box(c,z.x-126,z.value-56,55,53,'#ffca45',4);label(c,'↓',z.x-98,z.value-29,38,ink,false);
      }
    }
    for(const a of s.rails||[])if(a.type==='metal')rail(c,a,false);
    if(s.id==='6-1')for(const a of s.rails){
      if(a.type!=='van')continue;
      const y=a.baseY+96,w=a.w+a.dx+12;
      box(c,a.baseX,y,w,26,'#474061',3);
      for(let u=a.baseX+11;u<a.baseX+w-33;u+=53)box(c,u,y+9,26,5,'#f3c785');
      for(let u=a.baseX+78;u<a.baseX+w;u+=297)box(c,u,y+27,39,800,'#35345c');
    }
  };

  T.details=r=>{
    const c=r.ctx,s=r.s;if(s.room)return;
    if(s.belts.some(a=>a.switchable))wiring(r);
    for(const z of s.zones||[])if(wet(z)&&r.visible(z.x,z.end-z.x))foam(r,z);
    if(s.dark){
      for(const a of s.platforms)if(r.visible(a.x,a.w)&&(!a.secret||s.reversed)){
        if(a.type==='metal')rail(c,a,true);
        if(a.type==='veil'||a.type==='scratch')continue;
        const y=a.y;
        line(c,a.x,y+1,a.x+a.w,y+1,'#80ffdc',3);
        for(const x of [a.x+5,a.x+a.w-5])glint(c,x,y,mint,.67);
        if(a.type==='cap')for(let i=0;i<4;i++)dot(c,a.x+15+i*(a.w-30)/3,y+11,4,4,'#ffdd9f');
      }
    }
  };
})(window);
