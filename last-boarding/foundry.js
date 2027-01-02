// Original side castings in drawing units. +u points towards the muzzle,
// +v down from the bore. Only the finished batches reach the renderer.
window.boardingFoundry=function(T,batch){
  'use strict';
  const iron=0x30383e,black=0x151a1f,edge=0x707b80,grip=0x242929,steel=0x485159;
  // muzzle, nose, support, magazine station, butt, receiver half-width, feed, action travel
  const plans=[
    [915,630,456,151,482,55,'curve',54], [522,401,302,144,216,49,'hook',39],
    [1390,789,514,161,542,57,'short',138], [1380,936,553,164,530,67,'box',97],
    [1004,638,442,140,485,51,'banana',81], [553,461,286,43,358,63,'top',35],
    [310,259,62,-102,169,48,'heel',71], [925,681,460,167,504,61,'box',67],
    [338,276,69,-122,190,45,'heel',62], [1050,695,514,145,504,59,'tube',113],
    [828,597,425,157,435,66,'drum',79], [1260,788,539,154,524,65,'belt',82],
    [1132,697,518,176,514,52,'pan',73], [527,391,296,176,418,56,'vector',47],
    [416,351,87,-119,202,56,'heel',82], [917,728,487,156,475,57,'curve',60],
    [796,529,387,-287,434,54,'straight',58], [1175,866,531,141,527,54,'curve',69],
    [1160,725,478,147,550,53,'box',88], [726,522,384,-260,433,63,'curve',62],
    [650,482,349,157,468,54,'stick',49], [383,291,212,-93,264,48,'stick',46],
    [967,757,488,-268,441,61,'short',54], [1225,773,511,165,540,49,'box',79],
    [1157,561,385,-271,430,57,'curve',65], [1122,805,510,155,448,61,'pouch',73],
    [1066,690,487,145,468,50,'tube',84], [978,626,464,135,516,49,'tube',96],
    [285,242,52,-105,156,43,'heel',62]
  ];
  const cache=[];
  function tools(b){
    const mm=.001;
    const path=points=>{
      const a=[];
      for(let i=0;i<points.length;i+=2)a.push(new T.Vector2(points[i]*mm,-points[i+1]*mm));
      return a;
    };
    function plate(points,width,colour,bevel=4,x=0,hole){
      const outline=new T.Shape(path(points));
      if(hole)for(const cut of Array.isArray(hole[0])?hole:[hole])outline.holes.push(new T.Path(path(cut)));
      const r=Math.min(width*.28,bevel)*mm;
      const part=new T.ExtrudeGeometry(outline,{depth:width*mm-2*r,bevelEnabled:r>0,
        bevelSegments:1,bevelSize:r,bevelThickness:r,curveSegments:5});
      b.add(part,(x-width*.5)*mm+r,-.15,0,colour,0,Math.PI/2);
    }
    function bar(u,v,length,height,width,c,bevel=2,x=0,angle=0){
      b.box(x*mm,-.15-v*mm,-u*mm,width*mm,height*mm,length*mm,c,bevel*mm,angle);
    }
    function tube(a,z,v,r,c,x=0){
      b.tube(x*mm,-.15-v*mm,-(a+z)*mm*.5,r*mm,(z-a)*mm,c,16);
    }
    function stud(u,v,x,r,c,n=10){
      b.add(new T.CylinderGeometry(r*mm,r*mm,.006,n),x*mm,-.15-v*mm,-u*mm,c,0,0,Math.PI/2);
    }
    return {plate,bar,tube,stud};
  }
  function design(id){
    if(cache[id])return cache[id];
    const [end,nose,reach,feed,tail,w,mag,travel]=plans[id];
    const {kind,shell:s,shade:d,trim:t}=window.boardingGear[id];
    const pistol=kind==='pistol',smg=kind==='smg',tower=kind==='sniper',cargo=kind==='lmg',double=kind==='shotgun';
    const bull=feed<0&&!pistol&&id!==21,heavy=id===3||cargo,short=pistol||smg;
    const b=batch(),{plate,bar,tube,stud}=tools(b),sides=[-1,1];
    const wood=[4,12,18,22,23,27].includes(id);
    // The casting, moving breech and spent brass share one station. Bullpup
    // chambers sit by the rear magazine. The PAW-90 vents through its base.
    const portU=bull?feed+58:pistol?id===14?12:28:id===21?-34:18;
    // Bullpup ports are behind the cheek in first person. An exposed
    // forward link on the left operates the same carrier, on a fixed runner.
    const runner=bull?({16:165,19:187,22:131,24:157})[id]:null;
    const port=id===5?new T.Vector3(0,-.348,.223):
      new T.Vector3((w+12)*.001,pistol?-.122:-.137,-portU*.001);
    const rail=(a,z,v=-63)=>{
      bar((a+z)/2,v,z-a,12,65,black);
      for(let u=a+9;u<z;u+=24)bar(u,v-9,14,8,74,steel,0);
    };
    function ribs(a,z,v,h,x,step,angle,c=black){
      for(const side of sides)for(let u=a;u<z;u+=step)bar(u,v,step*.47,h,5,c,1,side*x,angle);
    }
    // Draw each link between its two joints so the feet and hinges stay attached.
    function link(a,y,z,v,width,height,x,c){
      bar((a+z)/2,(y+v)/2,Math.hypot(z-a,v-y)+6,height,width,c,3,x,Math.atan2(y-v,z-a));
    }
    function pad(h=105,v=27){
      bar(-tail,v,34,h*2,99,grip,8,0,.052);
      for(let i=-3;i<=3;i++)bar(-tail-17+i*1.2,v+i*h/4,6,8,86,iron,1);
    }
    function sport(){
      plate([-tail,-39,-294,-45,-175,4,-114,30,-116,89,-220,65,-tail,137],89,s,9);
      plate([-tail+22,-43,-326,-48,-282,-25,-tail+23,-11],99,d,4);
      pad(96,47);
    }
    function strut(y=0){
      plate([-tail,-36+y,-167,-37,-143,22,-tail,122+y],62,d,5,0,
        [-tail+32,-11+y,-tail+32,75+y,-220,-5]);
      pad(86,40+y);
    }
    function scopeMount(){
      for(const u of [-88,92])bar(u,-78,47,39,70,iron);
    }
    function bipod(u,folded=false){
      tube(u-39,u+26,0,39,iron);
      for(const side of sides){
        const x=side*42;
        const foot=u-(folded?211:180),fy=folded?85:186;
        link(foot,fy,u-15,39,23,23,x,iron);
        link(foot+7,fy-2,foot+50,fy-(folded?10:45),27,27,x,steel);
        bar(foot,fy,54,18,40,grip,3,x);
        bar(u-15,24,38,56,86,iron);
        stud(u-15,39,x,22,steel);stud(u-15,39,x+side*5,10,black,6);
      }
    }
    function handle(a,z,height){
      plate([a,-25,a+24,-height,z-48,-height,z,-25],53,d,4,0,
        [a+38,-69,z-49,-69,z-64,-height+22,a+53,-height+22]);
    }
    function collar(u,v=0){
      tube(u-12,u+13,v,40,d);
      tube(u-8,u-3,v,42,t);
    }
    function frontSight(u){
      plate([u-56,-10,u-3,-90,u+14,-90,u+25,-6],30,iron,2,0,[u-29,-21,u+6,-23,u,-62]);
      collar(u);
    }
    // Lower frame and inset grip panels. The trigger pivots independently in the rig.
    if(pistol){
      const back=id===8?182:id===14?194:156;
      plate([-back,-9,nose,-9,nose,36,129,43,99,60,-57,69,-back,43],w*1.82,d,5);
      if(id===8){
        tube(-104,end,0,27,steel);
        for(const side of sides)bar(-177,-21,43,31,13,iron,4,side*33,.56);
      }
      if(id===14){
        plate([64,-45,368,-45,411,-23,411,32,73,37],109,s,7);
        ribs(224,348,-15,36,55,39,-.48);rail(82,318,-52);
        for(const side of sides)bar(198,-30,289,5,6,t,1,side*55);
      }
      if(id===6){
        plate([50,19,242,19,217,62,96,64],85,grip,3);
        ribs(111,217,46,16,43,23,-.36,steel);
      }
      if(id===28)ribs(136,205,34,12,40,19,0,black);
      if(id===6||id===28){
        // Expose the barrel and recoil guide as the slide moves aft.
        tube(-46,end,0,24,steel);tube(38,end-27,25,10,iron);
        tube(end-46,end-31,25,12,edge);
      }
      bar(portU,-27,72,25,6,black,3,w+1);
      bar(portU,-36,64,4,7,edge,0,w+1);
      bar(-back+20,3,37,51,w*1.93,iron,3);
    }else{
      const start=-tail+12;
      // Individually cut upper receivers. The hollow castings are real openings.
      switch(id){
        case 0:
          plate([-181,-55,259,-55,272,23,221,43,211,105,81,86,46,39,-163,38],105,s,6);
          tube(-471,-163,-8,41,iron);
          plate([-482,-55,-252,-55,-252,6,-336,39,-464,128],88,d,6,0,[-440,24,-436,77,-360,23]);
          pad(101,34);bar(-348,-38,214,41,107,s,7);
          // Cheek pad, latch and recessed fixing on the player's side of
          // the stock. These sit below the sight line even with irons.
          bar(-371,-59,170,7,87,d,3);
          bar(-366,-63,153,6,78,grip,2);
          bar(-273,-60,22,6,73,iron,2);
          for(const side of sides){
            bar(-356,-63,141,2,3,t,0,side*42);
            bar(-273,-63,13,2,11,steel,1,side*22);
            bar(-273,-64,8,1.5,2,black,0,side*22);
          }
          tube(231,630,0,58,d);ribs(268,609,0,88,51,31,0,s);
          rail(-175,570);frontSight(635);break;
        case 1:
          tube(-173,412,-11,52,s);
          plate([-186,-22,236,-22,210,56,172,99,88,80,41,48,-151,45],92,d);
          bar(-197,1,38,131,106,black,8);bar(307,27,180,83,102,grip,10);
          bar(314,107,71,145,72,d,12);bar(325,175,117,26,82,iron);
          ribs(256,376,23,57,51,26,0);collar(412);rail(-114,97);break;
        case 2:
          plate([-193,-48,343,-48,428,-31,790,-31,760,44,257,67,187,86,-172,39],99,d);
          tube(-194,371,-24,50,s);tube(-479,-173,0,32,steel);
          bar(-380,-57,193,43,83,s,9);bar(-383,68,236,26,42,d);
          bar(-494,16,66,190,80,s,7);pad(119,21);
          bar(-385,115,34,90,28,iron);bar(-383,160,82,17,42,black);
          plate([265,-21,783,-20,752,49,308,72],119,s,5);
          ribs(327,744,10,33,60,53,-.38);bipod(807);scopeMount();break;
        case 3:
          plate([-518,-58,850,-58,956,-21,934,38,223,46,210,90,61,66,-216,36,-524,115],132,s,5);
          pad(93);bar(-339,-58,268,36,111,d,7);
          ribs(309,907,-6,54,68,78,.24);rail(-178,381);bipod(861);
          plate([1235,-51,1324,-51,1374,-29,1374,47,1235,47],161,steel,5);
          ribs(1256,1354,0,71,81,43,.31);break;
        case 4:
          plate([-166,-38,257,-38,235,57,65,66,-160,46],100,iron);
          tube(-146,226,-33,41,d);sport();
          plate([242,-9,622,-9,581,60,312,68,246,47],111,s,9);
          tube(256,721,-47,21,iron);bar(407,-44,255,47,97,s,9);
          collar(612);frontSight(903);bar(689,-25,47,89,54,steel,3,0,.39);break;
        case 5:
          plate([-348,-33,441,-33,482,20,442,99,289,177,198,192,148,144,38,144,-34,203,-346,191],122,s,11,0,
            [[-150,44,-166,113,-130,153,-58,151,23,79,-5,44],[172,30,204,118,276,126,371,32]]);
          plate([98,2,425,2,418,75,293,151,214,147,162,98],131,d,8,0,
            [183,38,212,110,270,118,355,40]);
          pad(117,78);bar(-211,27,167,39,131,d,6);
          bar(-223,193,94,8,61,iron);bar(-223,198,79,3,44,black);
          // A cantilever on the right leaves a continuous slot for either
          // cassette to slide out to the left, below the sight rail.
          bar(20,-117,317,16,110,iron,3,16);
          for(const u of [-129,169])bar(u,-74,34,91,18,black,3,62);
          bar(43,-39,513,10,87,d,2);
          break;
        case 7:
          plate([-200,-60,686,-60,675,27,279,36,238,95,74,90,29,47,-193,50],118,s,5);
          plate([-500,-51,-211,-48,-213,32,-331,47,-478,134],104,d,8);
          bar(-365,-38,253,63,119,s,9);pad(105,43);
          bar(-214,-1,51,136,128,iron,6);ribs(331,665,-19,23,61,45,0);rail(-188,683);
          for(const side of sides)bar(486,28,309,21,19,iron,3,side*58);break;
        case 9:
          plate([-169,-46,283,-46,277,58,41,60,-167,44],108,steel);
          strut();bar(-326,-69,347,25,80,d,4);
          plate([216,-47,720,-47,704,25,211,31],113,d,4);
          ribs(241,709,-12,36,58,43,.21);break;
        case 10:
          plate([-427,-56,497,-56,595,-23,582,50,268,57,239,118,71,118,42,60,-190,57,-421,137],130,s,8);
          plate([-413,-19,-199,43,-391,102],141,d,5);
          ribs(301,578,1,48,66,48,.39);pad(105,46);handle(-163,209,116);break;
        case 11:
          plate([-198,-53,441,-53,439,55,263,92,53,89,-194,44],127,d);
          bar(119,-49,523,44,138,s,6);sport();
          tube(374,795,30,42,iron);bar(560,39,395,87,128,s,7);
          ribs(392,746,39,57,65,30,.12);handle(238,472,118);bipod(839,true);frontSight(1041);break;
        case 12:
          plate([-185,-36,339,-36,296,71,67,76,-178,39],103,d);
          sport();tube(-164,364,-28,38,iron);
          plate([305,-29,678,-29,699,52,355,64,311,39],108,s,8);
          ribs(369,657,4,44,55,49,-.19);tube(647,922,37,19,steel);
          bipod(926,true);frontSight(1046);break;
        case 13:
          plate([-172,-58,374,-58,394,22,291,39,233,194,116,197,35,56,-155,42],108,s,6);
          plate([107,1,345,1,226,193,128,190,67,85],117,d,5);
          ribs(157,260,87,74,60,28,.36,s);rail(-133,387);strut(-5);
          bar(330,34,108,45,97,iron);break;
        case 15:
          plate([-194,-54,526,-54,732,-22,696,44,296,62,225,105,86,87,42,53,-182,51],111,s,6);
          // High cheek rest and a jointed solid heel distinguish this folding stock
          // from the telescoping, open frame on TED-AR.
          plate([-475,-52,-212,-43,-178,-28,-182,35,-249,38,-327,66,-392,70,-448,133,-474,128],94,s,7);
          plate([-459,-53,-428,-83,-275,-83,-246,-48,-293,-27,-454,-26],109,d,5);
          bar(-212,-3,35,108,122,iron,5);pad(102,39);
          for(const side of sides){
            stud(-211,2,side*63,15,steel);stud(-211,2,side*68,7,black,6);
            plate([-443,-6,-270,-6,-345,34,-435,49],7,d,3,side*49);
            bar(-396,14,54,11,7,black,2,side*54);
          }
          plate([239,-35,695,-33,731,-13,695,54,268,67],122,d,4);
          ribs(314,686,2,23,62,56,-.07,s);rail(-171,614);break;
        case 16:
          plate([start,-42,517,-42,534,36,159,57,112,183,-10,190,-63,42,-416,80],103,s,6,0,
            [1,52,23,157,85,152,119,57]);
          pad(80,27);handle(-182,408,115);bar(-300,-48,216,39,115,d,4);
          ribs(208,497,0,49,53,28,.2);bipod(490,true);break;
        case 17:
          plate([-163,-54,237,-54,265,19,212,41,199,91,68,89,54,44,-161,39],104,iron);
          plate([-522,-51,-179,-44,-156,21,-261,49,-508,121],98,s,8);pad(92,33);
          b.add(new T.CylinderGeometry(.046,.076,.597,12),0,-.151,-.55,d,Math.PI/2);
          ribs(288,825,1,91,48,31,0,iron);handle(-158,207,124);frontSight(861);break;
        case 18:
          plate([-193,-42,298,-42,271,31,223,64,40,56,-184,43],104,steel);
          sport();tube(-157,336,-27,38,iron);tube(242,808,-44,17,steel);
          plate([244,-39,725,-21,710,41,253,63],109,s,6);
          ribs(326,681,-1,24,55,71,-.08);frontSight(796);break;
        case 19:
          plate([start,-49,413,-49,533,14,469,75,237,103,142,226,22,219,-54,61,-412,121],122,s,10,0,
            [9,61,58,179,115,174,185,77]);
          pad(96,42);plate([-382,-37,69,-44,-42,16,-313,44],132,d,5);
          ribs(274,471,15,46,62,34,.42);rail(-96,349);break;
        case 20:
          plate([-169,-52,472,-52,486,29,245,43,208,97,95,97,44,47,-162,45],104,s,5);
          strut();rail(-135,297);bar(364,37,231,47,109,d,6);
          ribs(271,464,-8,25,53,39,0);bar(-181,7,26,113,123,steel);break;
        case 21:
          plate([-234,-51,299,-51,302,26,119,67,-155,56,-235,33],94,s,5);
          for(const y of [-9,25])link(-351,y+45,-209,y,31,19,0,iron);
          bar(-351,89,24,130,38,grip,4);bar(216,35,162,66,106,d,8);
          ribs(158,295,29,56,54,28,0);rail(-134,57);break;
        case 22:
          plate([start,-46,769,-46,757,81,325,97,174,54,-415,112],110,d);
          bar(137,-54,1208,26,129,steel);bar(490,38,528,113,122,s,7);
          bar(-302,-57,238,52,131,s,6);pad(108,37);
          plate([-424,23,-187,19,-38,55,-85,190,-187,195,-228,111,-402,148],106,s,7,0,
            [-199,56,-167,145,-118,139,-89,53]);
          ribs(327,684,19,27,63,74,-.08);scopeMount();bipod(713,true);break;
        case 23:
          plate([-211,-39,361,-39,368,48,38,47,-206,60],93,iron);
          plate([-529,-28,-243,-17,-110,44,275,22,774,-10,748,40,305,75,33,41,-179,100,-239,55,-520,160],98,s,8);
          pad(101,66);bar(-389,-37,228,77,117,d,10);bar(503,-13,491,57,99,grip,9);
          tube(705,1100,35,17,iron);frontSight(1114);scopeMount();break;
        case 24:
          plate([start,-39,344,-39,468,10,307,51,165,46,108,181,-20,182,-70,77,-420,128],109,s,8,0,
            [5,50,20,145,87,145,133,45]);
          pad(95,45);handle(-103,218,111);tube(229,550,0,44,steel);
          bar(368,97,62,147,67,d,8,0,.27);bipod(1043);break;
        case 25:
          plate([-174,-49,479,-49,461,54,244,77,56,81,-171,42],119,iron);
          strut();bar(114,-52,534,47,129,s,7);
          plate([294,-22,804,-22,771,58,332,79],118,s,8);
          ribs(353,764,11,31,61,46,-.45);handle(268,509,120);bipod(844);rail(-156,167,-77);break;
        case 26:
          plate([-189,-45,284,-45,297,37,186,69,-137,49],98,s,7);
          tube(-448,-166,12,28,steel);pad(103,56);
          plate([-458,-25,-255,-25,-309,22,-400,122,-455,126],98,d,6);
          bar(487,36,417,83,107,d,12);ribs(321,666,35,48,53,24,.16,steel);
          rail(-149,206);frontSight(978);break;
        case 27:
          plate([-173,-34,259,-34,282,24,194,85,-57,70,-167,21],96,steel,9);
          sport();bar(453,44,355,72,101,s,11);
          for(const side of sides)stud(96,19,side*49,27,t);break;
      }
      const radius=double?30:heavy?28:tower?23:smg?23:19;
      tube(double?199:nose-110,end,0,radius,iron);
      if(double&&id!==10)tube(221,end-(id===9?53:103),51,22,d);
      if(tower||cargo)for(let i=0;i<5;i++)tube(nose+i*18,nose+i*18+10,0,radius+4,i===1?t:steel);
      if(id!==3){
        tube(end-(tower?127:73),end,0,radius+9,steel);
        for(let i=0;i<3;i++)tube(end-19-i*16,end-11-i*16,0,radius+10,black);
      }
    }
    tube(end-26,end+1,0,pistol?25:23,iron);tube(end+1,end+3,0,pistol?17:16,black);
    // A sloping grip with a beavertail, heel, stippled panels and an open guard.
    const heel=pistol?-feed:id===21?93:bull?102:135,lean=id===8?63:id===28?48:id===21?5:id===14?50:bull?26:36;
    const bottom=pistol?211:id===21?184:bull?195:222,top=heel-lean;
    if(![5,23,27].includes(id)){
      if(id===8){
        plate([-top-51,31,-top+48,48,-heel+42,167,-heel+61,203,-heel-40,208,-heel-57,181,-heel-50,128],88,d,10);
      }else if(id===28){
        plate([-top-36,34,-top+61,34,-top+46,82,-heel+48,184,-heel+62,214,-heel-40,213,-heel-49,179],86,grip,4);
      }else plate([-top-49,27,-top+53,30,-heel+43,bottom-28,-heel+54,bottom,-heel-57,bottom,-heel-48,bottom-31],pistol?82:85,grip,7);
      for(const side of sides){
        plate([-top-36,68,-top+36,68,-heel+30,bottom-23,-heel-38,bottom-23],9,id===22?s:d,2,side*43);
        if(id===14||id===8){
          for(let j=0;j<8;j++)bar(-top-lean*(.39+j*.059),91+j*11,54,4,6,black,0,side*48,.35);
          stud(-heel+18,131,side*51,22,t,16);stud(-heel+18,131,side*54,15,black,12);
          stud(-heel+18,131,side*57,8,t,5);
        }else for(let j=0;j<6;j++)bar(-top-lean*(.32+j*.095),89+j*16,56,5,4,j===1?t:iron,0,side*48,-.12);
        stud(-heel+7,bottom-37,side*48,8,steel,6);
      }
    }
    if(![5,16,19,24,27].includes(id)){
      plate([-76,37,79,37,83,97,54,119,-70,116],39,iron,3,0,[-55,53,-54,103,49,104,66,90,61,51]);
    }
    // Dorsal seat, ejection port, serial punch and enamel paw with three toes.
    if(!pistol&&id!==5)bar(0,-54,144,36,69,iron,3);
    if(mag==='belt'||mag==='pouch'||mag==='pan'){
      bar(feed,-37,214,15,75,iron,3,-87);
      stud(feed+106,-52,-120,11,steel,12);
    }
    if(runner){
      bar(runner-31,-43,199,32,18,black,4,-w-4);
      bar(runner-31,-57,191,4,19,edge,1,-w-5);
      bar(runner-31,-30,192,4,19,steel,1,-w-5);
    }
    if(id===9)bar(-176,-49,36,65,91,steel,3);
    if(id===17)ribs(315,786,-36,25,47,46,-.1,black);
    if(id===27)bar(-125,-42,29,51,39,iron,3,0,.37);
    if(id===3||id===2){
      for(const side of sides)for(let k=0;k<4;k++)bar(nose+145,side*11,178,3,4,edge,0,(k-1.5)*11);
    }
    for(const side of sides){
      const x=side*(w+2);
      if(!pistol){
        bar(portU,-13,177,29,7,black,3,x);
        bar(portU+1,-22,150,4,8,edge,0,x);
      }
      if(!pistol){
        // Side selector, knurled hub and witness line remain readable in inspection.
        stud(-57,15,x,14,black,12);stud(-57,15,x+side*4,9,steel);
        bar(-38,21,46,11,7,iron,2,x+side*8,-.28);
        bar(-30,23,19,4,4,t,0,x+side*13,-.28);
        for(let j=0;j<3;j++)bar(-63+j*11,33,6,3,4,j?edge:t,0,x);
        if(!smg&&id!==27){
          bar(152,29,89,11,5,iron,1,x);
          for(let j=0;j<6;j++)bar(120+j*12,29,5,5,6,j===id%6?t:edge,0,x+side*2);
        }
      }
      const u=pistol?66:-111,v=pistol?18:8;
      for(const a of [u+39,u-34,pistol?147:178]){
        stud(a,v,x,8,edge);stud(a,v,x+side*3,4,black,6);
      }
      stud(u,v,x,12,t,12);
      for(let j=-1;j<=1;j++)stud(u+j*12,v-20+Math.abs(j)*5,x,5,t);
      if(!pistol)for(let j=0;j<5;j++)bar(113+j*10,11,6,13,5,(id+1)&(1<<j)?t:steel,0,x);
    }
    const geo=b.seal();geo.computeBoundingBox();
    const packY=mag==='heel'?-.36:mag==='top'?-.079:mag==='tube'?-.203:mag==='vector'?-.309:-.205;
    return cache[id]={id,kind,geo,runner,pistol,short,heavy,tower,cargo,double,smg,wood,mag,packY,bull,port,portU,
      anchor:-feed*.001,reach:reach*.001,sweep:travel*.001,end:-end*.001,front:-nose*.001,
      width:pistol?.103:smg?.119:heavy?.139:.128,panel:w*.001,shell:s,shade:d,trim:t,heel:heel*.001};
  }
  function magazine(b,d,xl){
    const {id,mag,shade,shell,trim}=d;
    // This batch is local to its animated pivot (v = -150 at the origin).
    const {plate,bar,stud,tube}=tools(b);
    if(mag==='pan'||mag==='drum'){
      const r=(mag==='pan'?114:99)+(xl?27:0);
      for(const side of [-1,1]){
        for(const [x,radius,c] of [[0,r,shade],[88,r-5,iron],[92,r-14,shell],[96,r-27,black],[100,r*.31,steel],[105,r*.18,trim]]){
          if(!x){
            if(side<0)b.add(new T.CylinderGeometry(r*.001,r*.001,.179,28),0,-.086,0,shade,0,0,Math.PI/2);
          }else stud(0,-64,side*x,radius,c,28);
        }
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6;
          bar(r*.55*Math.sin(a),-64+r*.55*Math.cos(a),9,32,6,j%3?steel:trim,0,side*98,-a);
        }
      }
    }else if(mag==='top'){
      const len=xl?516:411;
      bar(0,-150,len,42,85,shade,7);
      for(const side of [-1,1]){
        bar(0,-150,len-32,29,6,0x745834,2,side*42);
        for(let u=20-len/2;u<len/2-18;u+=18)bar(u,-150,11,22,5,trim,1,side*46,.22);
      }
      bar(len/2,-150,37,51,91,steel,4);bar(-len/2,-150,45,53,91,black,6);
    }else if(mag==='tube'){
      const len=xl?281:175;
      tube(-len*.51,len*.49,-150,26,iron);
      for(const side of [-1,1])tube(side*len*.47-7,side*len*.47+7,-150,29,trim);
      tube(-len*.36,len*.36,-150,27,id===27?0xb37041:0x904939);
    }else if(mag==='belt'||mag==='pouch'){
      const h=(mag==='pouch'?196:169)+(xl?53:0);
      bar(0,h/2-150,213,h,175,mag==='pouch'?shell:shade,mag==='pouch'?29:9);
      bar(0,-134,225,32,188,grip,5);
      for(const side of [-1,1]){
        for(let j=-1;j<=1;j++)bar(61*j,h/2-143,19,h-20,9,iron,2,side*88);
        bar(0,h-173,204,28,9,trim,3,side*89);
        bar(0,-97,91,36,14,black,2,side*91);
      }
      for(let j=0;j<6;j++)tube(-62,56,-166+3*j,11,j%2?trim:0xb08347,-16*j);
    }else{
      const compact=mag==='heel',long=['hook','stick','vector'].includes(mag);
      const width=compact?72:long?65:89;
      const depth=compact?83:long?76:mag==='box'?141:mag==='short'?144:117;
      const h=(compact?17:mag==='short'?119:mag==='vector'?169:long?247:mag==='banana'?250:185)+(xl?(compact?61:67):0);
      const bend=({curve:41,banana:126,hook:57,vector:-35,stick:-21,heel:0,box:14,short:5,straight:0})[mag];
      const p=[],n=[],segments=6;
      for(let i=0;i<=segments;i++){
        const f=i/segments,shift=bend*f*(long||compact?1:.16+.84*f);
        const slope=Math.atan2(bend*(long||compact?1:.16+1.68*f),h);
        for(const side of [-1,1]){
          const x=shift+side*depth*.5*Math.cos(slope),y=h*f-150-side*depth*.5*Math.sin(slope);
          if(side>0)p.push(x,y);else n.unshift(x,y);
        }
        if(i===segments)bar(shift,h-152,depth+10,17,width+9,xl?trim:black,3,0,slope);
      }
      plate(p.concat(n),width,shade,4);
      if(compact){
        const lean=id===8?.33:id===28?.25:.2;
        bar(57*lean,-207,69,133,62,iron,5,0,-lean);
        bar(116*lean,-267,70,12,65,trim,2,0,-lean);
        for(const side of [-1,1])for(let i=0;i<5;i++)stud(lean*(25+i*18),-175-i*18,31*side,4,black);
      }else{
        bar(0,-151,depth*.82,78,width*.83,iron,3);bar(0,-179,depth*.81,10,width*.89,trim);
      }
      if(!compact)for(const side of [-1,1]){
        for(let j=-1;j<=1;j++){
          const rib=[];
          for(const sign of [-1,1])for(let k=0;k<=5;k++){
            const f=.19+.13*(sign===1?k:5-k);
            rib.push(bend*f*(long?1:.16+.84*f)+j*depth*.23+sign*4,h*f-150);
          }
          plate(rib,4,id===24?trim:steel,1,side*width/2);
        }
        if(xl)bar(bend*.71,h*.82-150,depth*.8,13,5,trim,1,side*width*.53,Math.atan2(bend,h));
      }
    }
  }
  function action(b,d,handle=false){
    const {bar,tube,plate,stud}=tools(b);
    const {id,pistol,end,shade,shell,trim,panel,portU}=d;
    if(handle){
      // Only the handle rotates. The breech face always moves on its rails.
      if(id===2){
        bar(-24,12,21,79,21,edge,4,93,.46);
        bar(-11,-13,28,21,49,steel,3,74);
        b.ell(.098,-.199,.046,.024,.023,.025,black);
        for(const x of [90,99,108])stud(-46,49,x,23,iron,14);
      }else{
        plate([-226,60,57,61,72,104,31,143,-151,143,-198,110],26,iron,4,0,
          [-182,76,-153,122,21,122,48,85]);
        for(const side of [-1,1])stud(55,65,side*15,11,trim);
      }
      return;
    }
    if(pistol){
      const length=-end*1000,w=panel*2000;
      if(id===8){
        bar(-67,-25,211,66,w,shell,8);bar(267,-22,74,68,w,shell,6);
        for(const side of [-1,1])bar(147,-3,244,35,15,shell,3,side*37);
      }else if(id===14){
        plate([-195,-48,64,-48,117,-16,114,17,-193,17],w,shell,6);
      }else bar((length-167)/2,-24,length+125,id===6?76:61,w,shell,7);
      for(const side of [-1,1]){
        for(let j=0;j<(id===6?9:6);j++)bar(-132+j*12,-24,6,44,5,shade,0,side*w/2,id===28?0:.28);
        bar(-73,-48,125,6,6,trim,1,side*w/2);
        if(id===28)for(let i=0;i<4;i++)bar(99+i*34,-42,19,21,7,black,1,side*w/2);
      }
      const rear=id===14?196:id===8?174:148;
      bar(-rear,-19,12,47,w*.64,iron,3);
      bar(-rear-7,-25,5,14,w*.39,black,1);
      for(const side of [-1,1]){
        bar(-76,-6,63,13,9,steel,2,side*(w/2+1),.09);
        stud(-98,-6,side*(w/2+6),8,trim,6);
      }
      bar(portU-8,-27,76,25,4,steel,2,w/2+5);
      bar(portU-35,-26,15,13,6,trim,1,w/2+7);
    }else{
      for(const side of [-1,1]){
        const x=side*(panel*1000+7);
        bar(portU+6,-11,91,17,8,steel,2,x);
        bar(portU+21,-17,58,3,9,edge,0,x);
        stud(portU-28,-11,x+side*7,11,trim,8);
        // Broad serrated carrier on the heavy receivers, short tab otherwise.
        if(!d.runner&&id!==2&&id!==9&&id!==27&&side<0){
          const r=d.cargo?33:19;
          bar(portU-29,-12,17,15,r,iron,2,x-r*.5);
          bar(portU-35,-12,d.cargo?41:25,22,11,steel,3,x-r);
          for(let j=-1;j<=1;j++)bar(portU-35+j*7,-12,3,15,4,black,0,x-r-6);
        }
      }
      if(d.runner){
        const u=d.runner,x=-panel*1000;
        bar(u+2,-44,99,20,9,edge,2,x-15);
        bar(u,-44,25,20,38,steel,3,x-31);
        bar(u,-46,58,32,19,shade,5,x-46);
        for(let j=-2;j<=2;j++)bar(u+j*10,-47,5,34,21,j===-2?trim:edge,1,x-46);
      }
      if(id===9){
        for(const x of [-49,49])bar(194,38,418,16,12,edge,2,x);
        bar(515,53,288,85,123,grip,11);
        for(let j=0;j<10;j++)bar(393+j*27,56,13,87,131,steel,3);
      }
      // Belt covers pivot independently of the reciprocating handle in view.js.
    }
  }
  return {design,magazine,action};
};
