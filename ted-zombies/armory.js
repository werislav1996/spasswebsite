// Rex workshop. Every model has its own profile and a set of contact points.
// Forward extent, heel extent, width, magazine (u,y), support (u,y),
// sight axis, rear sight station, feed, sight, inertia, kick and reload arc.
(function(R,T){
'use strict';
const drawings={
  'M1911':[188,82,41,-55,-134,2,-89,37,-47,'grip','notch',.74,.86,.7],
  'USP .45':[185,85,47,-56,-138,8,-88,39,-54,'grip','block',.79,.72,.32],
  'Desert Eagle':[244,99,56,-62,-157,15,-101,48,-63,'grip','blade',.98,1.21,.81],
  'M9':[198,93,45,-57,-137,8,-92,39,-58,'grip','notch',.7,.66,-.34],
  'Glock 18':[171,83,43,-54,-134,3,-89,34,-52,'stick','block',.67,.39,.43],
  'MP5K':[305,118,52,97,-45,202,-77,68,-72,'curve','hood',.86,.41,.43],
  'UMP45':[408,324,65,106,-58,264,-67,76,-68,'stick','ring',.93,.46,.55],
  'P90':[273,309,72,-23,32,133,-83,97,89,'top','bridge',.96,.39,-.44],
  'Vector':[363,315,69,118,-123,201,-82,94,4,'slope','dot',.83,.36,-.27],
  'Mini-Uzi':[267,283,60,-46,-119,132,-67,66,-83,'stick','ears',.76,.42,.24],
  'M4A1':[571,380,61,107,-54,279,-58,91,32,'stanag','dot',1.1,.66,.82],
  'SCAR-H':[618,369,72,107,-56,315,-65,98,43,'box','holo',1.18,.88,.48],
  'ACR':[598,371,68,110,-56,287,-67,87,-34,'stanag','ring',1.01,.53,-.42],
  'FAMAS':[485,334,65,-188,-39,254,-59,113,-41,'rear','bridge',1.08,.62,.71],
  'M16A4':[686,405,60,109,-56,328,-65,108,-46,'stanag','carry',1.11,.57,.75],
  'AK-47':[616,384,60,109,-42,308,-64,69,123,'banana','blade',1.19,.94,-.28],
  'FAL':[704,406,62,121,-48,324,-64,109,3,'box','scope',1.11,.82,.93],
  'TAR-21':[436,337,75,-183,-56,235,-69,103,82,'rear','holo',1,.56,-.36],
  'SPAS-12':[709,144,70,103,-45,312,-81,89,-69,'tube','ears',1.18,1.51,-.27],
  'AA-12':[613,368,84,120,-63,293,-72,106,-67,'drum','tower',1.32,1.08,.41],
  'M1014':[767,376,63,106,-47,323,-78,79,-68,'tube','ring',1.27,1.39,.36],
  'Winchester 1887':[659,397,60,87,-41,314,-71,52,-44,'lever','bead',1.17,1.57,-.66],
  'RPD':[763,391,65,119,-65,335,-67,77,80,'drum','blade',1.35,1.13,.67],
  'AUG HBAR':[692,354,69,-189,-52,243,-86,130,56,'rear','aug',1.24,.72,-.38],
  'M240':[850,425,81,108,-59,345,-81,104,-66,'belt','ring',1.44,1.07,.54],
  'MG4':[727,360,79,93,-59,330,-70,117,0,'belt','dot',1.39,.89,.78],
  'Intervention':[950,428,76,109,-52,334,-71,132,-3,'short','long',1.39,1.59,.82],
  'Barrett M82':[1012,408,90,111,-59,358,-74,142,25,'box','long',1.57,1.72,.94],
  'WA2000':[605,354,79,-193,-50,316,-80,123,8,'rear','scope',1.23,1.09,-.31],
  'M21':[798,435,64,109,-48,344,-65,111,14,'box','scope',1.16,.94,.61]
};
// Support palm in magazine coordinates, then ejection port in receiver coordinates.
const contacts={
  'P90':  [-.048,.018,.063,  0,-.072,.088],
  'M4A1': [-.055,-.083,-.012, .036,.014,-.067],
  'AK-47':[-.056,-.092,-.031, .038,.018,-.059],
  'MG4':  [-.109,-.067,.008, .047,.022,-.09]
};
function build(g,{shell,unit,cell,root,accent},{group,mesh,paint}){
  const name=g.model;
  const [end,tail,width,feedU,feedY,holdU,holdY,axis,eye,feed,sight,mass,recoil,twist]=drawings[name];
  const back=group(root),fore=group(root),sides=[-1,1];
  const s=R.casting(shell),b=R.casting(back),a=R.casting(unit),f=R.casting(fore),m=R.casting(cell);
  const {plate,casing,tube,rod,stud,box,ring}=s;
  const pistol=g.family===0,optic=['scope','long','aug'].includes(sight);
  const mag=[0,feedY*.001,-feedU*.001];
  const anchor=new T.Object3D();
  anchor.name='sight axis';anchor.position.set(0,axis*.001,-eye*.001);shell.add(anchor);
  let aperture;
  cell.position.set(...mag);
  const half=width/2;
  function rail(from,to,y,w=38,part=s){
    part.casing(from,to,y,w-6,7,'dark',2);
    for(let u=from+6;u<to;u+=14)part.box(u,y+6,8,6,w,'ash');
  }
  function ribs(from,to,step,y,h,x,angle=0,c='black',part=s){
    for(const k of sides)for(let u=from;u<to;u+=step)
      part.box(u,y,step*.45,h,3,c,k*x,angle);
  }
  function pad(y,h,w=57){
    b.casing(-tail,-tail+17,y,w,h,'grip',6);
    for(let j=-3;j<=3;j++)b.box(-tail,y+j*h*.115,3,3,w-8,'iron');
  }
  function grip(u=-21,v=-60,base=-153,c='grip',w=48){
    plate([u-35,-20,u+31,-21,u+31,-52,v+26,base+12,v+33,base,v-30,base,v-30,base+12,u-26,-58],w,c,4);
    for(const k of sides){
      const x=k*w*.5;
      plate([u-23,-54,u+21,-55,v+19,base+12,v-22,base+12],4,c==='grip'?'dark':c,1,x);
      for(let j=0;j<8;j++){
        const t=(j+1)/10;
        box(u+(v-u)*t,-57+(base+70)*t,36,2,3,'black',x+k*2,.12);
      }
      stud(v+3,base+8,x+k*2,4,'steel');
    }
  }
  function guard(u=0,y=-25,w=65,h=51){
    plate([u-6,y,u+w,y,u+w+1,y-h+15,u+w-10,y-h,u-5,y-h],19,'iron',1,0,
      [[u+2,y-6,u+3,y-h+7,u+w-14,y-h+7,u+w-6,y-h+17,u+w-6,y-7]]);
    plate([u+16,y,u+28,y,u+19,y-23,u+27,y-34,u+19,y-32,u+12,y-23],9,'steel',1);
  }
  function pins(points,x=half){
    for(const k of sides)for(const [u,y,r=5] of points){
      stud(u,y,k*x,r,'steel');stud(u,y,k*(x+1.8),r*.58,'black',2,6);
    }
  }
  function port(u,y,l,x=half){
    casing(u-l/2,u+l/2,y,4,18,'black',3,x);
    a.casing(u-l*.4,u+l*.38,y,4,12,'steel',2,x+1);
    a.stud(u-l*.35,y,x+7,5,'iron',14);
  }
  function barrel(start,r=12,brake=54){
    tube(start,end-4,0,r,'iron');
    if(brake){
      tube(end-brake,end-1,0,r+5,'dark');
      for(const j of [1,2,5])tube(end-j*brake/6-2,end-j*brake/6,0,r+6,'steel');
      if(brake>=40)ribs(end-brake*.63,end-7,9,0,r, r+4,.22);
    }
    tube(end-3,end,0,r+1,'steel');tube(end,end+1,0,r*.69,'black');
  }
  function triangle(u,h){
    plate([u-58,1,u-8,h-13,u+9,h-13,u+14,1],19,'iron',2,0,
      [[u-41,12,u+2,12,u-4,h-30]]);
    tube(u-13,u+16,0,20,'iron');
    for(const k of sides)box(u,h-9,14,21,4,'iron',k*11,.08);
    post(u,h);
  }
  function post(u,h,target=s){
    target.box(u,h-9,8,18,5,'dark');target.box(u-4,h-3,2,5,3,'ivory');
  }
  function foreRing(u,h){
    tube(u-11,u+9,0,17,'dark');
    casing(u-9,u+8,(h-14)/2,17,h-12,'iron',3);
    ring(u,h,16,3,'dark');post(u,h);
  }
  function openStock(offset=0){
    b.plate([-tail+7,23,-115,27,-96,4,-125,-18,-tail+9,-111],43,'grip',4,0,
      [[-tail+32,2,-tail+31,-68,-177,1]]);
    pad(-41,146);b.casing(-148,-107,offset,59,80,'iron',4);
  }
  function woodStock(c='walnut'){
    b.plate([-tail+6,-11,-263,5,-190,-4,-112,18,-86,15,-87,-28,-165,-39,-tail+9,-117],54,c,6);
    pad(-63,115);
  }
  function handle(u,v,y,h){
    plate([u,y,u+22,h,v-24,h,v,y],34,'iron',3,0,
      [[u+27,y+9,v-27,y+9,v-39,h-17,u+38,h-17]]);
  }
  function bipod(u,h=116){
    for(const k of sides){
      const x=k*40;
      rod(u,-14,u-176,-h,14,14,'dark',x);rod(u-100,-14-(h-14)*100/176,u-176,-h,18,17,'iron',x);
      box(u-176,-h,34,14,25,'grip',x);stud(u,-14,x,16,'steel',9);
      stud(u,-14,x+4*k,8,'dark',5,6);
    }
    casing(u-14,u+14,-10,80,44,'iron');
  }
  // Receiver, furniture and controls. The origin is near the firing hand.
  switch(name){
    case 'P90': {
      const openings=[
        [-99,-50,-95,-33,-82,-25,-14,-24,0,-31,6,-46,1,-61,-11,-73,-65,-97,-85,-94,-96,-83],
        [57,-51,61,-37,77,-26,99,-25,116,-32,126,-46,125,-66,112,-80,91,-84,70,-76,60,-65]
      ];
      plate([-296,18,-204,18,-184,12,174,12,214,3,224,-11,224,-51,211,-51,207,-36,193,-29,
        181,-32,172,-46,170,-71,156,-96,125,-114,84,-121,71,-115,77,-101,64,-89,43,-85,
        27,-91,7,-112,-27,-124,-72,-126,-124,-116,-152,-111,-288,-111],72,'olive',6,0,openings);
      pad(-46,141,73);
      casing(-289,-165,-8,74,44,'olive',8);
      for(const k of sides){
        casing(-281,-123,-3,4,7,'earth',1,k*37);
        casing(-283,-117,-85,4,5,'olive',1,k*36);
        casing(-147,167,-8,3,6,'earth',1,k*36);
        stud(22,-43,k*36,10,'iron');stud(22,-43,k*38,6,'black');
      }
      casing(-199,218,6,73,14,'earth',4);
      plate([66,-22,80,-21,79,-43,91,-55,77,-56,67,-46],16,'dark');
      // Bridge legs straddle the removable horizontal magazine.
      for(const k of sides){
        plate([42,4,55,52,78,92,90,92,73,48,67,4],9,'iron',3,39*k);
        plate([163,3,170,82,188,81,210,51,215,4],10,'iron',3,39*k,[[182,22,204,22,200,43,182,43]]);
        box(128,57,110,8,9,'dark',k*39);
        box(129,4,169,12,9,'iron',k*39);
        // The narrow highlights sit on the bridge legs and leave the top
        // magazine's channel and the sight picture clear.
        rod(58,14,77,77,2.4,2,'edge',k*44);
        rod(171,52,173,78,2.4,2,'edge',k*44);
        for(let j=0;j<5;j++)box(37,-37-j*8,19,3,3,'dark',k*36,.12);
        stud(173,25,45*k,8,'black');stud(173,25,47*k,4,'steel');
      }
      pins([[-198,-54],[-130,-18],[-60,-112],[19,-72],[141,-66]]);
      a.casing(37,75,20,95,13,'dark',3);
      casing(54,171,75,55,13,'dark',4);
      for(const k of sides){
        plate([61,73,66,99,86,116,151,116,179,101,192,71],7,'iron',2,k*28);
        stud(84,89,k*33,6,'steel');
        stud(84,89,k*35,3,'dark');
        casing(96,146,107,2,3,'edge',1,k*32);
      }
      barrel(191,12,43);
      break;
    }
    case 'M4A1':
    case 'M16A4': {
      const carbine=name==='M4A1',front=carbine?394:545;
      plate([-91,17,162,17,163,-20,151,-23,148,-75,69,-61,58,-37,-29,-37,-86,-24],60,'iron',3);
      casing(-94,169,14,56,33,'ash',7);
      plate([64,-20,153,-20,151,-68,68,-56],64,'iron',2);
      for(const k of sides){
        rod(69,-58,151,-70,6,6,'ash',k*33);
        casing(-83,62,0,3,4,'steel',1,k*30);stud(-68,0,k*30,6,'dark');
        casing(-59,124,22,5,6,'iron',1,k*28);
        box(120,2,17,28,7,'ash',k*31,-.18);
        for(let j=0;j<6;j++)box(78+j*6,-32,3,4+j%3,2,'ash',k*33);
      }
      tube(-129,-77,7,23,'iron');tube(-119,-103,7,26,'steel');
      casing(-112,-77,30,77,8,'iron',2);rail(-87,145,34);
      port(78,8,92,29);pins([[-64,-14],[131,-18],[28,-20,4],[-10,-14,6]]);
      for(const k of sides){
        rod(-11,-14,-37,-7,9,5,'dark',k*34);
        box(104,-42,53,14,4,'dark',k*31,-.09);
        box(124,-37,5,27,5,'iron',k*33);
        box(44,-3,71,4,4,'edge',k*31);
      }
      grip(-16,-65,-169);guard(0,-28);
      if(carbine){
        b.tube(-347,-90,7,20,'iron');
        b.plate([-372,26,-211,28,-205,-9,-233,-16,-294,-41,-359,-121,-374,-121],52,'grip',4,0,
          [[-350,-20,-350,-82,-297,-20]]);
        b.casing(-375,-207,12,58,35,'dark',8);
        b.box(-285,-34,77,13,39,'iron',0,.36);pad(-47,158);
      }else{
        b.plate([-398,27,-119,21,-86,-12,-215,-39,-392,-105],58,'grip',6);pad(-40,142);
        handle(-85,140,38,94);
      }
      tube(147,front,0,37,'grip',0,carbine?33:29);
      for(let u=180;u<front-8;u+=carbine?24:21)
        tube(u,u+7,0,39-(u-147)/(front-147)*(carbine?4:8),'iron');
      for(const u of [155,166,front-8])tube(u-4,u+4,0,u<180?42:35,'dark');
      for(let u=190;u<front-20;u+=24)box(u,37-5*(u-180)/(front-180),11,3,14,'black');
      barrel(front-10,12,55);triangle(front+29,axis);tube(front+45,end-63,0,14,'ash');break;
    }
    case 'AK-47':
      plate([-112,20,197,20,192,-34,140,-45,72,-42,55,-34,-98,-32],59,'iron',2);
      tube(-106,159,19,29,'iron');tube(-110,-77,18,28,'iron',0,30);
      casing(-114,-98,20,19,13,'steel',3);
      for(const u of [-78,80,142])tube(u,u+4,18,30,'dark');
      casing(88,190,37,45,23,'iron',4);
      for(const k of sides){
        casing(64,163,-13,4,16,'dark',3,k*30);
        stud(-72,-7,k*31,10,'steel');rod(-70,-7,67,13,10,4,'dark',k*33);
        box(67,14,16,6,6,'steel',k*33);box(140,52,80,7,21,'steel',0,.08);
      }
      a.casing(64,116,17,24,10,'steel',3,31);
      pins([[-93,-18],[24,-23],[170,8],[180,-12]]);
      woodStock('honey');grip(-28,-68,-164,'walnut');guard(0,-30,67,48);
      plate([193,5,376,5,368,-31,285,-48,213,-46,192,-35],66,'honey',6);
      tube(189,469,32,14,'iron');casing(219,346,29,62,30,'honey',10);
      for(const u of [194,359])casing(u-7,u+7,4,71,71,'dark',5);
      for(const k of sides)for(const u of [251,304])casing(u-14,u+14,10,4,7,'black',2,k*31);
      rod(441,32,479,0,22,32,'iron');tube(368,560,-19,4,'steel');
      for(const k of sides){
        casing(-88,155,-25,3,3,'ash',1,k*30);
        casing(209,351,-4,3,6,'walnut',1,k*34);
        stud(-94,-13,k*31,4,'steel');stud(-94,1,k*31,4,'steel');
      }
      barrel(366,12,29);foreRing(548,axis);break;
    case 'M1911':
    case 'USP .45':
    case 'Desert Eagle':
    case 'M9':
    case 'Glock 18': {
      const colt=name==='M1911',usp=name==='USP .45',eagle=name==='Desert Eagle',
        beretta=name==='M9',glock=name==='Glock 18';
      const c=eagle?'silver':beretta?'iron':colt?'blue':'dark';
      const rear=eye-17,heel=feedU,frame=glock?'grip':usp?'iron':c;
      const top=eagle?-4:glock?-7:-10;
      if(colt){
        plate([-76,-5,142,-5,130,-22,74,-27,40,-32,-41,-32,-80,-21],38,frame,2);
        a.casing(-67,181,1,40,29,c,5);a.tube(-63,180,10,18,'blue');
        a.tube(168,187,0,15,'steel');a.box(68,8,52,13,3,'steel',20);
        rod(-52,-23,-78,-12,9,24,'blue');
      }else if(usp){
        plate([-75,-8,164,-9,163,-36,87,-35,71,-39,-53,-35,-75,-27],46,frame);
        a.casing(-76,179,4,46,46,c,8);
        a.casing(14,87,21,32,7,'steel',3);ribs(102,157,13,-30,11,23,0,'black');
        casing(93,161,-35,49,7,'grip',2);
      }else if(eagle){
        plate([-91,-11,225,-9,211,-30,94,-34,72,-47,-63,-45,-91,-31],54,'silver',3);
        a.plate([-83,31,49,31,85,9,82,-10,-84,-10],54,'steel',3);
        casing(69,236,11,54,44,'silver',12);
        plate([48,32,234,32,220,21,70,19],35,'steel');
        for(let u=91;u<207;u+=22)box(u,33,8,5,35,'iron');
        ribs(178,231,16,9,19,27,-.38,'iron');
      }else if(beretta){
        plate([-77,-6,159,-8,150,-24,93,-30,47,-38,-63,-35,-82,-19],44,'iron',3);
        // Open slide, exposed barrel and two narrow rails moving as one.
        tube(-19,196,7,14,'steel');a.casing(-80,10,6,46,42,'iron',7);
        for(const k of sides)a.casing(-5,170,-3,9,21,'iron',3,k*18);
        a.casing(155,184,4,46,39,'iron',7);a.tube(161,188,6,17,'dark');
        for(const k of sides)a.box(-55,11,35,7,6,'dark',25*k,.29);
      }else{
        plate([-69,-7,157,-8,152,-28,83,-35,70,-41,-28,-36,-67,-24],42,'grip',2);
        a.casing(-69,166,4,43,36,'dark',3);a.box(52,22,57,3,32,'steel');
        a.stud(-48,7,-23,8,'iron',4);a.box(-55,5,22,7,4,'steel',-25,.24);
        box(128,-26,45,6,41,'dark');ribs(102,148,15,-28,6,21);
      }
      tube(end-11,end,beretta?7:3,eagle?15:11,'steel');tube(end,end+1,beretta?7:3,eagle?10:7,'black');
      const lean=beretta?24:glock?31:eagle?23:colt?29:22;
      const h=feedY+2;
      plate([heel+lean-29,-16,heel+lean+28,-20,heel+lean+26,-51,heel+23,h+18,
        heel+29,h,heel-24,h,heel-27,h+17,heel-25,h+46,heel+lean-34,-38],width-5,frame,4);
      guard(heel+lean+16,eagle?-35:-26,eagle?97:usp?84:75,eagle?52:usp?45:39);
      if(!glock){
        a.stud(rear-3,13,0,9,'steel',16);a.box(rear-5,17,10,21,14,'dark',0,-.49);
      }
      for(const k of sides){
        const x=k*half;
        const panel=colt?'walnut':beretta?'grip':'black';
        plate([heel+lean-21,-42,heel+lean+18,-41,heel+19,h+6,heel-20,h+6,heel-21,h+25],
          6,panel,2,x-k*2);
        for(let j=0;j<11;j++){
          const t=(j+1)/12;
          box(heel+lean*(1-t),-45+(h+55)*t,31,1.6,2,colt?'brown':'iron',x+k*1.7,colt?.33:-.12);
        }
        if(!usp&&!glock)for(const j of [.18,.84])stud(heel+lean*(1-j),-40+(h+44)*j,x+3*k,3.6,'steel');
        if(colt){
          for(let j=0;j<10;j++)box(heel+lean*.55+j*2-9,-86,28,1,2,'brown',x+2*k,-.61);
          stud(-43,-24,x+2*k,6,'steel');box(-39,-22,27,5,5,'blue',x+4*k,.18);
        }
        if(beretta||eagle){stud(heel+lean/2,-83,x+4*k,12,'iron');stud(heel+lean/2,-83,x+6*k,7,'brass')}
        box(-10,-20,37,6,4,'dark',x,.09);stud(10,-20,x+2*k,4,'steel');
        stud(heel+lean+27,-43,x,4,'steel');
      }
      for(const k of sides){
        const side=(half+.8)*k;
        a.box(-24,1,29,3,3,'iron',side);
        a.box(-11,12,13,2,2,'steel',side);
        if(!beretta){
          const tip=eagle?48:end-18;
          a.casing(rear+10,tip,-6,3,3,'iron',1,side);
          a.casing(rear+3,rear+16,7,4,27,'dark',1,side-k);
          for(let j=0;j<7;j++)a.box(2+j*4,3,2,4+(j%3),2,'ash',side);
        }
      }
      ribs(rear+8,rear+(usp?53:42),glock?6:5,6,eagle?32:24,half,glock?0:.23,'black',a);
      post(end-(beretta?29:21),axis,eagle?s:a);break;
    }
    case 'MP5K':
      tube(-99,229,4,25,'blue');tube(7,225,29,13,'iron');
      plate([-96,4,168,2,142,-65,81,-56,60,-27,-73,-34],48,'blue',3);
      casing(-117,-85,-7,55,91,'grip',7);
      casing(156,244,-18,60,54,'grip',8);
      casing(186,227,-78,44,102,'dark',9);casing(176,238,-119,52,14,'grip',5);
      for(let y=-50;y>-116;y-=10)box(207,y,42,4,46,'iron');
      grip(-22,-54,-154);guard();pins([[-74,-10],[132,-28],[-92,14]]);
      port(49,2,65);a.stud(148,30,-31,8,'steel',43);barrel(223,13,38);foreRing(239,axis);break;
    case 'UMP45':
      plate([-111,34,316,33,323,-20,160,-27,142,-74,77,-64,57,-33,-110,-35],63,'grip',4);
      casing(161,310,-21,69,53,'dark',7);rail(-75,174,38);
      ribs(176,311,25,12,16,32,-.08);ribs(178,299,22,-24,25,35,0,'iron');
      openStock();grip(-22,-60,-165);guard();pins([[-78,5],[10,-22],[143,-15]]);port(56,8,84);
      barrel(310,15,32);foreRing(300,axis);break;
    case 'Vector':
      plate([-108,34,294,34,287,-16,234,-39,184,-157,85,-158,40,-53,-106,-26],67,'sand',5);
      plate([44,-18,246,-18,172,-145,113,-141],74,'earth',4);
      casing(-96,275,21,72,30,'iron');casing(216,302,-37,68,36,'grip');
      rail(-106,287,41);ribs(146,222,16,-61,54,36,.35,'dark');
      openStock();grip(-24,-64,-164);guard(0,-26,59,51);
      port(42,13,96,36);pins([[14,-16],[152,-99],[216,-27],[258,7]],37);
      barrel(269,14,58);break;
    case 'Mini-Uzi':
      plate([-132,26,191,26,197,-19,151,-37,64,-36,-111,-32,-129,-20],59,'iron',3);
      casing(-119,170,28,54,14,'ash');casing(85,184,-33,64,36,'grip',7);
      for(const k of sides)for(const y of [11,-16])casing(-109,34,y,5,9,'dark',2,k*31);
      ribs(101,176,11,-35,24,33);grip(-32,-47,-134);guard(-3,-23,68,42);
      b.rod(-123,10,-273,-38,11,18,'iron');b.rod(-120,-14,-273,-60,10,15,'iron');
      b.casing(-282,-265,-74,29,91,'grip');
      a.casing(-38,2,40,39,14,'dark');pins([[-113,-9],[51,-17]]);
      barrel(176,15,39);foreRing(172,axis);break;
    case 'SCAR-H':
      plate([-130,37,434,37,425,-18,178,-23,162,-75,67,-67,44,-32,-128,-34],71,'sand',4);
      casing(-123,425,20,74,34,'earth',6);rail(-114,428,45,46);
      casing(201,419,-17,77,33,'sand');ribs(239,418,33,14,12,38);
      for(const k of sides){
        casing(235,419,-15,11,20,'iron',2,k*39);ribs(244,412,15,-15,19,45,0,'dark');
        box(23,21,233,6,3,'black',k*38);
      }
      b.plate([-363,24,-149,22,-119,5,-138,-30,-225,-37,-306,-67,-346,-114,-361,-116],65,'earth',6);
      b.casing(-341,-188,24,73,42,'sand',9);b.casing(-147,-113,1,81,91,'iron');
      pad(-41,151,68);grip(-21,-64,-167);guard();pins([[-85,-15],[53,-21],[148,-44],[185,7],[212,7]],37);
      port(57,3,125,37);a.stud(-31,22,-51,7,'iron',32);
      barrel(398,14,64);foreRing(451,axis);break;
    case 'ACR':
      plate([-116,35,245,35,388,22,467,8,454,-31,179,-33,151,-72,71,-63,45,-37,-97,-35],66,'earth',5);
      plate([176,15,431,15,462,5,434,-33,251,-42,183,-29],71,'sand',6);
      rail(-95,386,42);ribs(229,422,29,0,14,36,.18);ribs(204,411,27,-23,13,37);
      b.plate([-368,17,-163,20,-109,9,-114,-31,-198,-40,-262,-59,-297,-57,-350,-115,-365,-111],59,'sand',6);
      b.plate([-348,14,-339,40,-209,43,-175,17,-189,-3,-330,-6],69,'earth',4);
      b.casing(-139,-111,-1,74,82,'dark');pad(-45,144);grip(-16,-58,-160);guard();
      pins([[-124,1,10],[-87,-14],[153,-17],[240,-32],[414,-20]]);port(64,8,110);
      barrel(442,13,66);foreRing(411,axis);break;
    case 'FAMAS':
      plate([-321,33,350,31,364,-13,297,-34,102,-45,62,-137,-13,-140,-76,-35,-320,-62],64,'grip',6,0,
        [[-9,-45,10,-113,45,-109,73,-42]]);
      pad(-18,118);casing(-293,-102,32,72,29,'dark',5);
      handle(-135,287,30,100);
      casing(126,332,-11,70,52,'iron',7);ribs(147,328,18,-10,37,36,.08);
      rod(12,-29,26,-68,9,11,'steel');pins([[-246,9],[-146,-22],[108,-22]]);
      port(-159,3,99);a.casing(63,101,53,18,19,'iron');barrel(337,12,42);
      post(247,axis);break;
    case 'FAL':
      plate([-126,24,221,24,195,-37,162,-57,73,-54,52,-34,-101,-32],61,'iron',3);
      tube(-101,175,14,22,'blue');tube(168,526,24,11,'iron');
      plate([204,27,464,16,502,-4,467,-28,223,-40,197,-26],65,'walnut',5);
      ribs(252,437,52,4,13,34,-.18);woodStock('brown');grip(-25,-73,-175);guard();
      pins([[-82,-18],[33,-17],[171,-21]]);port(53,0,128);
      barrel(464,13,83);foreRing(529,74);break;
    case 'TAR-21':
      plate([-318,26,186,39,328,13,346,-13,287,-57,140,-79,75,-158,-7,-159,-65,-61,-315,-84],73,'olive',6,0,
        [[-4,-49,29,-129,65,-131,132,-59,65,-53]]);
      pad(-27,127,69);
      plate([-302,32,31,37,-17,-10,-257,-14,-311,4],79,'grip',5);
      casing(163,320,-26,81,55,'olive',10);ribs(181,310,25,-22,35,42,.39);
      rail(-33,243,43);rod(12,-39,26,-73,9,12,'dark');
      pins([[-277,-33],[-72,-22],[118,-13],[266,3]]);port(-159,9,104,40);
      barrel(305,12,49);break;
    case 'SPAS-12':
      plate([-119,32,208,32,190,-34,36,-44,-113,-27],68,'iron',4);
      // Side cheeks of the over-folded stock leave the centre line open.
      for(const k of sides){
        plate([-128,2,-103,57,223,63,279,39,263,27,-73,28,-87,-16],9,'ash',2,k*40,
          [[-74,38,189,44,204,53,-71,49]]);
        stud(-103,5,46*k,16,'dark');stud(-103,5,50*k,8,'steel');
      }
      casing(230,276,45,96,27,'grip',5);casing(-143,-105,-1,72,82,'grip');
      tube(156,515,2,32,'dark');ribs(188,495,28,8,31,32,.28,'black');
      for(let u=192;u<497;u+=28)box(u,33,14,4,22,'black');
      f.casing(214,422,-44,77,69,'grip',12);
      for(let u=225;u<416;u+=18)f.casing(u,u+8,-44,81,72,'iron',10);
      grip(-32,-75,-164);guard();port(43,1,123);pins([[-67,-17],[142,-12]]);
      tube(159,669,-39,19,'iron');casing(480,507,-24,51,72,'dark');
      barrel(483,20,24);foreRing(635,axis);break;
    case 'AA-12':
      plate([-356,37,387,36,448,13,419,-28,184,-48,166,-79,66,-78,48,-32,-106,-36,-345,-110],82,'grip',7);
      plate([-338,4,-164,-16,-323,-75],89,'iron',3);
      pad(-41,159,78);handle(-108,174,31,87);
      casing(198,429,-12,89,59,'iron',9);ribs(232,410,21,0,38,45,.3);
      grip(-21,-62,-176);guard();pins([[-91,-16],[174,14],[328,-25]],43);
      port(64,13,111);barrel(398,24,30);foreRing(405,axis);break;
    case 'M1014':
      plate([-111,18,-72,32,193,31,206,-39,56,-45,-76,-30,-113,-12],61,'blue',4);
      b.tube(-334,-82,-6,17,'iron');
      b.plate([-363,7,-221,14,-191,-17,-287,-41,-342,-106,-366,-112],52,'grip',6);
      b.casing(-342,-202,13,58,27,'dark',6);pad(-53,132);
      rail(-66,142,37);tube(157,708,-37,16,'dark');
      for(const k of sides)plate([175,-4,483,-3,445,-52,217,-62,174,-39],32,'grip',5,17*k);
      ribs(205,444,14,-31,34,34,.12,'iron');casing(448,479,-24,53,63,'dark');
      grip(-25,-59,-164);guard();port(73,4,127);pins([[-69,-10],[140,-18]]);
      barrel(157,20,12);foreRing(711,axis);break;
    case 'Winchester 1887':
      plate([-114,0,-73,24,134,25,166,-22,125,-58,0,-59,-51,-31,-105,-36],58,'blue',5);
      b.plate([-389,-18,-274,-5,-149,-38,-82,-14,-59,-39,-157,-77,-201,-67,-380,-147],52,'honey',7);
      pad(-81,136);tube(133,617,-35,15,'blue');
      casing(188,409,-32,55,43,'honey',10);casing(401,419,-21,54,66,'iron');
      f.plate([-192,-63,-126,-64,-55,-41,54,-49,58,-75,0,-98,-124,-122,-176,-111],18,'iron',2,0,
        [[-171,-77,-160,-99,-121,-109,-9,-89,33,-69,25,-58,-61,-55,-122,-78]]);
      f.rod(-12,-43,0,-78,8,14,'steel');
      a.box(-81,18,14,32,15,'iron',0,-.65);pins([[41,-17,16],[42,-17,7],[114,6],[-49,3]]);
      barrel(128,21,12);tube(609,620,0,24,'dark');casing(593,611,-21,37,61,'blue');
      casing(612,629,32,9,24,'iron');post(621,axis);break;
    case 'RPD':
      plate([-132,18,244,23,220,-41,39,-59,-117,-30],63,'iron',3);
      tube(-107,235,17,25,'blue');woodStock('honey');
      plate([212,24,434,19,463,-32,266,-45,213,-26],71,'honey',5);
      ribs(262,416,34,2,21,37,-.23);tube(449,653,-27,12,'steel');
      grip(-26,-61,-169,'walnut');guard();pins([[-86,3],[156,-15],[192,-16]]);
      a.casing(-99,203,38,64,21,'dark');a.casing(63,97,55,30,20,'iron');
      barrel(424,15,47);bipod(638,68);foreRing(691,axis);break;
    case 'AUG HBAR':
      plate([-343,12,-234,29,207,32,291,1,235,-29,135,-37,76,-136,-10,-144,-67,-52,-329,-78],67,'olive',7,0,
        [[7,-40,17,-115,57,-111,111,-35]]);
      pad(-33,113);rod(19,-25,31,-65,8,16,'dark');
      plate([-44,17,-13,107,134,107,208,18],36,'olive',4,0,[[3,38,149,38,121,88,17,88]]);
      tube(181,344,1,26,'ash');rod(260,-12,228,-129,39,42,'grip');
      casing(210,245,-121,46,23,'dark');port(-156,1,86);pins([[-289,-6],[121,9],[187,-3]]);
      barrel(290,14,57);bipod(579,154);break;
    case 'M240':
      plate([-157,32,329,32,296,-41,155,-67,28,-60,-145,-35],79,'iron',3);
      b.plate([-421,18,-197,26,-125,8,-127,-35,-241,-47,-403,-129],67,'grip',5);
      pad(-51,158,65);tube(224,556,-22,28,'iron');
      casing(245,521,-26,84,63,'grip',8);ribs(285,493,21,-27,47,43,.06,'iron');
      a.casing(-122,241,41,84,24,'ash');a.casing(-67,159,58,46,13,'dark');
      casing(-92,-42,68,34,31,'iron');handle(266,442,5,86);
      pins([[-86,-12],[-54,-12],[110,-36],[208,13],[247,13]]);
      grip(-26,-57,-176);guard();barrel(266,18,63);bipod(558,65);foreRing(676,axis);break;
    case 'MG4':
      plate([-141,35,328,36,289,-40,161,-58,18,-53,-133,-29],77,'iron',4);
      openStock();casing(-86,132,42,76,22,'sand',5);
      a.casing(-134,237,55,82,22,'earth');rail(-96,121,70,44,a);
      plate([207,0,531,18,507,-48,269,-57,206,-39],84,'sand',6);
      ribs(276,495,33,-12,31,43,-.47);handle(196,355,12,93);
      pins([[-101,-15],[174,-11],[230,-11],[477,-33]],42);grip(-24,-57,-169);guard();
      barrel(482,16,63);bipod(546,78);break;
    case 'Intervention':
      plate([-111,-2,198,6,240,-29,198,-57,136,-70,63,-68,-94,-30],69,'earth',4);
      tube(-151,257,13,34,'iron');tube(142,558,0,41,'sand');
      for(let u=220;u<555;u+=47)tube(u,u+6,0,42,'earth');
      for(const k of sides){
        casing(180,522,-5,9,25,'earth',4,k*40);
        for(let u=207;u<519;u+=41)stud(u,-5,k*45,5,'dark');
      }
      b.tube(-394,-119,11,19,'steel');b.casing(-386,-158,-49,32,21,'earth');
      b.casing(-415,-352,-12,59,125,'sand',7);b.casing(-326,-171,37,62,41,'sand',8);
      b.casing(-277,-253,-84,29,64,'iron');b.box(-265,-120,77,15,38,'grip');
      b.casing(-167,-121,-10,58,101,'earth');pad(-17,164);
      rail(-112,201,53);grip(-26,-69,-168);guard();pins([[-85,-10],[147,-24]]);
      a.rod(-24,13,-68,-38,17,19,'steel',43);a.stud(-68,-37,47,15,'grip',30);
      a.tube(-163,21,16,24,'steel');barrel(523,17,92);bipod(525,140);
      plate([284,-32,306,-104,465,-104,486,-32],25,'earth',3,0,
        [[312,-43,323,-84,449,-84,461,-43]]);break;
    case 'Barrett M82':
      plate([-395,33,536,34,633,8,611,-32,204,-44,186,-73,59,-73,-108,-36,-382,-93],88,'blue',4);
      pad(-29,134,80);casing(-354,-136,34,79,35,'grip',8);
      casing(-185,564,22,88,30,'iron',5);rail(-122,326,46);
      ribs(215,577,48,2,36,45,-.23,'black');bipod(566,147);
      grip(-22,-60,-176);guard();port(53,-5,133,45);pins([[-92,-15],[173,-12],[602,-7]],44);
      tube(576,941,0,23,'iron');
      for(const k of sides)for(const y of [-9,0,9])box(755,y,253,4,3,'steel',k*22);
      plate([895,42,935,42,1009,19,1009,-30,905,-43],107,'ash',4,0,
        [[912,27,936,18,941,-24,919,-26],[956,19,985,10,987,-19,962,-22]]);
      tube(1008,1013,0,17,'black');break;
    case 'WA2000':
      plate([-347,26,426,26,448,3,412,-25,161,-31,107,-54,-173,-47,-334,-84],68,'blue',4);
      casing(-343,439,38,78,16,'steel');casing(-321,-132,57,81,45,'walnut',10);
      plate([-332,-25,-183,-27,-126,-41,-48,-24,35,-35,-2,-134,-81,-138,-157,-78,-330,-117],64,'walnut',6,0,
        [[-138,-51,-88,-106,-45,-104,-31,-57,-79,-64]]);
      guard(21,-26,73,52);pad(-38,183,75);
      casing(181,435,-49,72,14,'iron');casing(187,220,-23,66,61,'dark');
      casing(401,437,-21,66,67,'dark');casing(246,384,-61,82,41,'walnut',8);
      pins([[202,-16],[420,-16],[-239,-38]],36);port(-151,0,96);barrel(432,17,64);bipod(428,71);break;
    case 'M21':
      plate([-124,16,225,18,192,-26,32,-44,-121,-39],61,'iron',3);
      plate([-425,-8,-259,-2,-145,-38,-89,-12,159,-29,469,-5,540,-19,478,-47,183,-52,
        63,-48,-61,-49,-127,-79,-192,-53,-269,-62,-421,-137],61,'walnut',6);
      pad(-71,143);b.casing(-367,-202,3,67,48,'brown',9);
      tube(-111,228,13,23,'blue');casing(194,500,7,61,32,'grip',6);
      guard(-33,-37,90,42);port(20,11,98);pins([[-74,-23],[178,-26]]);
      tube(488,724,-23,11,'iron');barrel(478,13,81);foreRing(717,65);break;
    default:throw Error('Missing casting for '+name);
  }
  // Mechanical relief on each receiver, kept below the sight picture.
  if(!pistol&&name!=='P90'){
    const x=half+.5;
    for(const k of sides){
      const u=name==='WA2000'?18:-39;
      stud(u,-8,k*x,7,'dark',4);stud(u,-8,k*(x+2),4,'steel',2,6);
      box(u+10,-12,26,5,4,'iron',k*(x+3),-.28);
      for(let j=0;j<3;j++)box(u+12*j,-21,5,2,2,j===2?'steel':'dark',k*x);
      if(g.family===4||g.family===7){
        for(const v of [-74,129,159])stud(v,-12,k*x,5,'black',4,6);
        casing(81,155,-23,3,6,'dark',1,k*x);
        for(let i=0;i<8;i++)box(86+8*i,-23,4,3,2,'ash',k*(x+2));
      }
    }
  }
  // Feed groups are drawn around the moving magazine seat, not the world origin.
  if(feed==='top'){
    m.casing(-170,170,0,58,28,'amber',6);
    m.casing(-157,141,12,51,4,'amber',2);
    for(let u=-148;u<139;u+=12)m.box(u,14,7,1,40,'earth',0,.09);
    for(const k of sides)m.box(-9,15,298,2,3,'iron',k*23);
    for(const k of sides){
      for(let i=-149;i<142;i+=12)m.box(i,0,7,19,2,'brass',k*29,.15);
      m.box(-4,0,314,4,2,'amber',k*30);
      m.box(-9,11,306,2,3,'brass',k*31);
    }
    m.casing(-183,-157,0,64,31,'iron',4);m.casing(143,180,0,62,33,'dark',4);
    // The rear cap comes out with the horizontal feed, including the latch.
    m.casing(-185,-183,0,52,21,'black',1);
    m.casing(-187,-185,0,43,16,'ash',1);
    for(const y of [-4,0,4])m.box(-187,y,1.6,1.6,31,'dark');
    for(const k of sides){
      m.box(-169,15,19,1.8,6,'edge',k*21);
      m.casing(-149,137,9,2,2,'dark',1,k*30);
    }
  }else if(feed==='tube'||feed==='lever'){
    m.tube(-37,37,0,11,'red');m.tube(-41,-29,0,12,'brass');
  }else if(feed==='drum'){
    m.casing(-40,39,8,64,92,'dark');
    m.stud(0,-97,0,89,'iron',124,36);
    for(const k of sides){
      for(const [x,r,c] of [[62,87,'dark'],[65,76,'ash'],[67,66,'dark'],[69,24,'steel'],[71,15,'black']])
        m.stud(0,-97,x*k,r,c,4,32);
      for(let j=0;j<12;j++){
        const t=j*Math.PI/6;
        m.box(48*Math.cos(t),-97+48*Math.sin(t),42,6,4,'iron',k*70,t);
      }
    }
  }else if(feed==='belt'){
    const short=name==='MG4',height=short?130:157;
    m.casing(-77,82,-height*.5,124,height,short?'olive':'iron',short?17:5);
    m.casing(-84,88,-4,137,24,'dark',5);
    for(const k of sides){
      for(const u of [-56,0,56])m.box(u,-height*.5,12,height-21,5,'grip',k*63);
      m.box(0,19,74,32,6,'iron',65*k);
    }
    for(let i=0;i<7;i++)m.tube(-43,40,24+Math.sin(i*.7)*11,8,'brass',-37-i*13);
  }else if(pistol){
    const depth=width*.51,lip=name==='Glock 18'?23:name==='Desert Eagle'?17:14;
    const length=-feedY-50;
    m.casing(-depth,depth,length/2-1,width*.68,length,'iron',3);
    m.casing(-depth-6,depth+7,5-lip/2,width*.92,lip,name==='M9'?'steel':'grip',3);
    for(let i=0;i<5;i++)for(const k of sides)m.stud(0,16+i*12,k*14,3,'black');
  }else{
    const [length,h,bend,width]=({
      curve:[48,158,49,33],stick:[49,172,-6,35],slope:[44,106,18,36],
      banana:[85,191,112,42],stanag:[78,151,34,39],short:[93,87,5,48],
      box:[94,name==='Barrett M82'?149:126,12,47],rear:[73,147,26,41]
    })[feed];
    const center=t=>bend*t*(.09+.91*t);
    function strip(l,r,from,to){
      const path=[];
      for(const edge of [0,1])for(let j=0;j<=10;j++){
        const t=from+(to-from)*(edge?10-j:j)/10;
        const slope=Math.atan2(bend*(.09+1.82*t),h),off=edge?r:l;
        path.push(center(t)+off*Math.cos(slope),-h*t+off*Math.sin(slope));
      }
      return path;
    }
    m.plate(strip(-length/2,length/2,-.04,1),width,feed==='stanag'?'steel':'dark',3);
    m.casing(-length*.45,length*.45,22,width-5,54,'iron',3);
    for(const k of sides)for(const j of [-1,0,1]){
      const x=j*length*.24;
      m.plate(strip(x-3,x+3,.11,.91),3,feed==='stanag'?'ash':'iron',.45,k*width/2);
    }
    m.box(bend,-h,length+9,10,width+5,'iron',0,Math.atan2(1.91*bend,h));
  }
  const redDot=sight==='dot'||sight==='holo'||name==='P90';
  const long=sight==='long';
  const line=axis*.001;
  if(optic||redDot){
    const mount=name==='MG4'?unit:shell;
    const frame=name==='MG4'?a:s;
    const radius=long?44:optic?32:sight==='holo'?26:name==='P90'?18:22;
    const len=long?334:optic?238:name==='P90'?95:sight==='holo'?46:81;
    const start=eye-(optic?len*.52:len*.4),stop=start+len;
    const sleeve=(from,to,r)=>{
      const g=new T.CylinderGeometry(r*.001,r*.001,(to-from)*.001,36,1,true);
      mesh(mount,g,paint.optic,0,line,-(from+to)*.0005,1,1,1).rotation.x=Math.PI/2;
    };
    if(optic){
      // Depth-only aperture in the hand pass. World pixels remain visible through
      // the eyepiece. The cross wires are closer than this mask.
      aperture=mesh(shell,new T.CircleGeometry((radius-3)*.001,48),
        new T.MeshBasicMaterial({colorWrite:false}),0,line,-start*.001+.0005,1,1,1);
      aperture.name='eyepiece';aperture.renderOrder=-2;aperture.visible=false;
      sleeve(start,start+73,radius);sleeve(start+70,stop-85,radius*.74);sleeve(stop-87,stop,radius*1.1);
      for(const u of [start,start+8,start+16,start+66])ring(u,axis,radius,4,'grip');
      for(const u of [stop-83,stop-16,stop-4])ring(u,axis,radius*1.1,4,'iron');
      for(const u of [start+78,stop-91]){
        ring(u,axis,radius*.89,radius*.19,'iron');
        casing(u-11,u+11,(axis-radius+28)/2,43,axis-radius-24,'dark',4);
      }
      casing(start+55,stop-60,32,43,18,'iron',3);
      casing(eye-20,eye+22,axis+radius*.91,34,23,'iron',4);
      for(let i=0;i<3;i++)box(eye,axis+radius+3+i*4,34,2,37,'steel');
      stud(eye,axis,radius+2,19,'steel',23,16);stud(eye,axis,radius+14,16,'grip',7);
      for(const k of sides){
        box(start-2,axis+k*radius*.52,1,radius*.92,1.1,'black');
        box(start-2,axis,1,1.1,radius*.92,'black',k*radius*.52);
      }
    }else if(sight==='holo'){
      casing(start-6,stop,axis-41,58,36,'iron',3);
      for(const k of sides)box(eye,axis,41,55,6,'dark',29*k);
      casing(eye-22,eye+20,axis+27,60,6,'dark',3);
    }else{
      sleeve(start,stop,radius);
      for(const u of [start,start+6,stop-7,stop])frame.ring(u,axis,radius,3,'dark');
      const foot=name==='MG4'?67:name==='P90'?54:37;
      frame.casing(eye-15,eye+26,(foot+axis-radius)/2,37,axis-radius-foot+4,'dark',4);
      frame.casing(eye-24,eye+32,foot+5,46,10,'iron',2);
      frame.stud(eye,axis,radius,10,'iron',16);
      if(name==='P90')casing(73,182,axis-24,62,10,'iron',3);
      else frame.casing(eye-6,eye+10,axis+radius,16,14,'iron',3);
    }
    mesh(mount,new T.CircleGeometry((radius-2)*.001,36),paint.glass,0,line,-start*.001-.002,1,1,1);
    const dot=mesh(mount,new T.CircleGeometry(optic?.00095:.0019,16),accent,0,line,-start*.001+.003,1,1,1);
    dot.name='reticle';
  }else if(['ring','hood','carry'].includes(sight)){
    ring(eye,axis,13,3,'dark');
    const floor=sight==='carry'?84:name==='M240'?62:sight==='hood'?22:31;
    casing(eye-11,eye+12,(floor+axis-11)/2,32,axis-11-floor,'iron',3);
    casing(eye-16,eye+18,floor+3,41,9,'dark',2);
    for(const k of sides)box(eye,axis-4,17,32,4,'dark',k*18);
  }else if(sight!=='bead'){
    const target=pistol?a:s;
    if(!pistol&&name!=='FAMAS'){
      const floor=name==='SPAS-12'?22:name==='AA-12'?69:name==='RPD'?41:30;
      casing(eye-12,eye+12,(axis+floor-13)/2,28,axis-13-floor,'iron',3);
    }
    target.casing(eye-12,eye+13,axis-15,pistol?33:43,13,'iron',3);
    for(const k of sides){
      target.casing(eye-9,eye+9,axis-6,9,13,'dark',2,k*11);
      target.box(eye-10,axis-5,2,3,3,'ivory',k*11);
    }
  }
  s.seal('receiver');b.seal('stock');f.seal('fore-end');a.seal('action');m.seal('magazine');
  const stance=({
    'P90':[.169,-.179,-.395,.212,.066],'M4A1':[.167,-.185,-.403,.197,.072],
    'AK-47':[.174,-.164,-.394,.205,.066],'MP5K':[.149,-.16,-.359,.225,.081],
    'Vector':[.166,-.181,-.369,.224,.076],'Winchester 1887':[.161,-.158,-.413,.165,.076]
  })[name]??(pistol?[.126,-.137,-.343,.25,.082]:optic?[.181,-.207,-.473,.18,.064]:
    [.168+(width-60)*.0004,-.16-axis*.00026,-.389-end*.000047,.19,.072]);
  return {d:end*.001,w:width*.001,rear:tail*.001,mag,reach:-holdU*.001,holdY:holdY*.001,
    back,fore,feed,line,optic,mass,recoil,twist,stance,aperture,contacts:contacts[name],
    hand:name==='P90'?[.032,-.084,-.025]:pistol?[.018+(width-41)*.00052,feedY*.00068,-feedU*.001-.003]:
      name==='M21'||feed==='lever'?[.023,-.072,.111]:[.022,-.11,.052]};
}
R.buildClassic=build;

// Travel, lift, lateral load, roll, recovery time, action peak and core duration.
// The first four values scale the individual drawing, times are in seconds.
const tuning={
  'P90':    [.83,.48, .002, .004,.118,.024,.032],
  'M4A1':   [1,  .66,-.004, .009,.164,.042,.026],
  'AK-47':  [1, 1.06, .023,-.043,.238,.064,.031],
  'M1911':  [.74,1.4,-.013, .057,.185,.033,.029],
  'SPAS-12':[1.1,.93, .009,-.029,.384,.058,.035]
};
const propMass=[.79,1.28,.96,1.1,1.05,1.42,.95,1.27,.73,.98,.89,.91,1.15,1.44,1.01,1.16,1.32,1.2];
const propKick=[.93,1.33,.43,.54,.72,1.46,.81,1.16,.55,1.05,.37,.5,.91,1.54,.65,1.31,1.38,.82];
const motion=R.gear.map(g=>{
  const drawing=drawings[g.model],mass=drawing?.[11]??propMass[g.id];
  const power=drawing?.[12]??propKick[g.id],twist=drawing?.[13]??0;
  const [travel,lift,side,roll,settle,action,core]=tuning[g.model]??
    [1,g.family===0?1.22:.87,.025*twist,.047*twist,
      .085+.078*mass+.07*power,.022+.024*mass,.019+.011*power];
  return {mass,power,travel,lift,side,roll,settle,action,core:Math.min(.035,core)};
});
function ramp(x){x=R.clamp(x,0,1);return x*x*(3-2*x)}
function rest(h){
  h.press=h.lift=h.side=h.roll=h.bolt=h.brace=h.follow=h.core=h.glow=0;
  h.age=Infinity;
}

// Evaluate the short history against simulation time. Rendering the same time
// twice cannot integrate extra recoil. Only an unseen flash gets a one-frame floor.
class ShotMotion{
  static actionAt(id){return motion[id].action}
  constructor(){
    this.history=[];this.right={};this.left={};
  }
  reset(){
    this.history.length=0;this.item=null;this.latest=null;
  }
  sample(m,t,pending,still){
    const a=m.item;
    // During a rescue or the final shot the match clock is frozen.
    if(m.recovery||m.outro){this.reset();pending=[]}
    if(this.item!==a||this.level!==a.level||this.drawId!==m.drawId){
      this.reset();this.item=a;this.level=a.level;this.drawId=m.drawId;
    }
    const q=this.profile=motion[a.id];
    this.fresh=false;
    for(const {match,shot} of pending){
      if(match!==m||shot.id!==a.id||shot.level!==a.level||shot.drawId!==m.drawId)continue;
      const {serial,at,left,interval,special,beat,stroke}=shot;
      this.latest={serial,at,left,interval,special,beat,stroke,unseen:true};
      this.history.push(this.latest);this.fresh=true;
    }
    rest(this.right);rest(this.left);
    // These are local receiver angles only. The world camera reads Match's
    // firing axis, so no second pitch or yaw can enter the next ray.
    this.pitch=this.yaw=this.light=0;
    const ads=m.aim,weight=q.power/Math.sqrt(q.mass);
    let n=0;
    for(const e of this.history){
      const age=Math.max(0,t-e.at),h=e.left?this.left:this.right;
      if(age>.56&&!e.unseen)continue;
      this.history[n++]=e;h.age=age;
      const duration=Math.min(q.core,e.interval*.4);
      const strength=weight*(e.special?1.1:1)*e.stroke.drive;
      if(!still){
        h.core=e.unseen?1:1-ramp((age/duration-.42)/.58);
        const reflection=1-ramp(age/Math.min(.099,e.interval*.84));
        h.glow=e.unseen?Math.max(.47,reflection):reflection;
        this.light=Math.max(this.light,h.glow*(.41+.45*strength));
      }
      e.unseen=false;
      const u=age/q.settle;
      if(u>=1)continue;
      const sign=e.stroke.side||1;
      const push=(.68+.32*ramp(age/.014))*(1-ramp((u-.07)/.57));
      const catchUp=Math.sin(Math.PI*R.clamp((u-.55)/.45,0,1))**2;
      const rise=(.12+.88*ramp(u/.18))*(1-ramp((u-.18)/.56))-.105*catchUp;
      const amp=strength*(still?.19:1);
      h.press+=q.travel*amp*(push-.07*catchUp)*(1-.56*ads);
      h.lift+=(e.stroke.up<0?-1:1)*q.lift*amp*rise*(1-.82*ads);
      h.side-=sign*Math.abs(q.side)*amp*rise*(1-.85*ads);
      h.roll+=sign*q.roll*amp*rise*(1-.73*ads);
      h.brace+=amp*ramp(u/.31)*(1-ramp((u-.31)/.65))*(1-.55*ads);
      h.follow+=amp*Math.sin(u*6.7)*(1-u)**2;
      const end=a.id===18?.077:q.action*1.9;
      h.bolt=Math.max(h.bolt,ramp(age/q.action)*(1-ramp((age-q.action)/(end-q.action))));
      if(!still){
        this.pitch+=strength*(.006+.0035*q.lift)*(.42*push+.58*rise)*(1-.64*ads);
        this.yaw+=sign*q.side*.095*strength*rise*(1-.72*ads);
      }
    }
    this.history.length=n;
    this.pitch=R.clamp(this.pitch,-.002,.016);this.yaw=R.clamp(this.yaw,-.004,.004);
    for(const h of [this.right,this.left]){
      h.press=R.clamp(h.press,-.17,1.64);h.lift=R.clamp(h.lift,-.21,1.7);
      h.brace=Math.min(1.55,h.brace);
    }
  }
}
R.ShotMotion=ShotMotion;
})(Rex,THREE);
