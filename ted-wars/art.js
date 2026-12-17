/* Illustrationen für den Koffer, Kulissen und Kostüme. Die Kollisionsmaske bleibt in WarTerrain. */
(function(root){
  'use strict';
  const ink='#282339',cream='#fff2ba',gold='#ffc542',red='#ec5938',aqua='#65d9cc',steel='#92b1bb',wood='#b96f3e';
  function pen(c){
    const stroke=()=>{c.strokeStyle=ink;c.lineWidth=2.5;c.lineJoin='round';c.lineCap='round';c.stroke();};
    const fill=col=>{c.fillStyle=col;c.fill();stroke();};
    const box=(x,y,w,h,col,r=3)=>{c.beginPath();c.roundRect(x,y,w,h,r);fill(col);};
    const oval=(x,y,w,h,col)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);fill(col);};
    const path=p=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));};
    const poly=(p,col)=>{path(p);c.closePath();fill(col);};
    const line=(p,col=ink,w=3)=>{path(p);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke();};
    const star=(x,y,r,col=gold)=>poly(Array.from({length:10},(_,i)=>[x+Math.sin(i*Math.PI/5)*r*(i%2?.46:1),y-Math.cos(i*Math.PI/5)*r*(i%2?.46:1)]),col);
    return {box,oval,poly,line,star};
  }
  function icon(c,id,t=0){
    c.save();const {box,oval,poly,line,star}=pen(c),pulse=Math.sin(t*9);
    switch(id){
      case 'seeker':
        poly([[-15,-5],[-29,-17],[-26,0],[-29,15],[-12,6]],red);oval(0,0,20,11,aqua);oval(11,-2,4,4,cream);
        line([[18,-18],[27,-18],[27,-10]],red);line([[27,9],[27,18],[18,18]],red);break;
      case 'pistol':case 'smg':
        c.rotate(-.22);poly([[-19,-4],[-5,-4],[-10,24],[-23,24]],wood);
        box(-24,-13,id==='smg'?46:40,17,steel);box(15,-11,id==='smg'?18:8,11,ink);line([[-14,-7],[-4,-7]],cream);
        if(id==='smg'){poly([[0,3],[12,3],[16,24],[5,24]],steel);box(-7,-20,14,8,red);}
        break;
      case 'drill':
        box(-15,-25,30,24,gold);box(-23,-17,46,8,wood);poly([[-12,0],[12,0],[0,31]],steel);
        for(let y=2;y<=19;y+=7)line([[-12+y*.33,y+5],[12-y*.33,y]],ink,3);break;
      case 'torch':
        box(-24,-4,22,34,red);box(-21,-11,16,8,steel);line([[-12,-12],[-4,-22],[8,-22]],ink,7);
        poly([[5,-23],[29,-30],[21,-21],[33,-16],[9,-15]],gold);line([[9,-21],[18,-21]],aqua);break;
      case 'bat':
        c.rotate(.68);box(-5,-9,10,39,wood);box(-10,-33,20,38,'#edbb79',9);line([[-4,-26],[-4,-10]],cream);box(-8,23,16,6,red);oval(20,8,8,8,cream);break;
      case 'firefist':
        poly([[-21,22],[-28,-6],[-15,-1],[-14,-28],[-2,-13],[7,-34],[12,-12],[27,-20],[20,19]],red);
        box(-17,-3,34,28,gold);for(let i=-2;i<2;i++)box(i*9,-10,10,17,cream);box(-20,6,20,12,gold);break;
      case 'chute':
        for(const x of [-30,-10,10,30])line([[x,-5],[0,22]],ink,2);
        oval(0,-10,30,18,red);oval(0,-10,13,18,cream);box(-7,17,14,12,wood);break;
      case 'bridge':
        c.rotate(-.26);for(const y of [-12,12])line([[-31,y],[31,y]],ink,5);
        for(let x=-30;x<30;x+=12){box(x,-17,10,34,wood);line([[x+3,-10],[x+3,5]],gold,2);}break;
      case 'costume':case 'board':
        box(-26,-19,52,44,'#db9557');poly([[-26,-19],[-16,-28],[16,-28],[26,-19]],cream);box(-5,-24,10,22,'#fff0a2');
        if(id==='costume'){for(const x of [-13,12])oval(x,4,6,5,ink);line([[-5,12],[0,15],[5,12]]);}
        else{star(0,10,11);line([[-20,-10],[-12,-10]]);line([[13,-10],[20,-10]]);}break;
      case 'wall':
        for(let j=0;j<3;j++)for(let i=0;i<2;i++)box(-26+i*25+(j%2)*5,-24+j*16,25,16,j%2?steel:'#667890');
        break;
      case 'holy':case 'can':
        box(-18,-13,36,36,red);oval(0,22,18,5,wood);oval(0,-13,18,5,steel);star(0,5,12,cream);
        if(id==='holy'){oval(0,-26+pulse,20,5,gold);for(const s of [-1,1])poly([[s*18,2],[s*34,-9],[s*28,6],[s*18,11]],cream);}break;
      case 'bot':
        for(const s of [-1,1]){line([[s*16,11],[s*29,19+4*pulse]],ink,4);oval(s*15,16,6,4,steel);}
        box(-28,-9,56,25,aqua,9);oval(0,-8,28,11,steel);oval(0,-16,9,6,red);line([[-15,0],[-7,5],[0,0],[8,5],[15,0]]);break;
      case 'burger':
        oval(0,-5,27,19,'#ef9f3b');box(-26,7,52,15,gold,7);box(-29,-3,58,15,'#6d382a',7);
        poly([[-29,-4],[-14,6],[-6,-1],[13,5],[29,-4]],'#98c443');for(const x of [-13,-2,12])line([[x,-15],[x+2,-17]],cream,2);break;
      case 'litter':
        for(let i=0;i<11;i++)oval((i*19)%53-26,((i*31+t*45)%49)-24,4+i%3,4,i%2?gold:'#d3bc98');
        break;
      case 'officechair':
        box(-23,-28,32,30,red,9);box(-19,-2,41,12,'#bb4a4b');line([[-16,-22],[0,-22]],cream);
        line([[0,10],[0,21],[-21,27],[0,21],[21,27]],ink,5);for(const x of [-21,21])oval(x,27,5,5,steel);break;
      case 'afterwork':
        for(const s of [-1,1])oval(s*18,-17,11,9,red);oval(0,3,24,24,gold);oval(0,3,19,19,cream);
        line([[0,-11],[0,3],[Math.cos(t*12)*13,3+Math.sin(t*12)*13]]);break;
      case 'pointer':
        c.rotate(-.47);box(-30,-8,36,16,steel);box(-21,-12,9,6,red);line([[6,0],[31,0]],red,3);oval(30,0,5+pulse,5+pulse,red);break;
      case 'artifact':
        poly([[0,-29],[23,-5],[0,29],[-23,-5]],'#ba8af7');poly([[-23,-5],[0,-12],[23,-5],[0,29]],'#8560d0');
        line([[0,-26],[0,-12],[-8,-5],[0,21]],cream);star(20,-17,7+pulse*2);break;
      case 'post':
        box(-9,-25,18,52,'#d8a461');for(let j=-20;j<23;j+=7)line([[-9,j],[9,j+4]],wood);
        box(-25,-28,50,10,red);line([[19,-18],[19,7]],ink,2);oval(19,12,6,6,gold);break;
      case 'peak':
        poly([[-36,25],[0,-32],[36,25]],steel);poly([[-17,-5],[0,-32],[17,-5],[7,-9],[0,0],[-6,-9]],cream);break;
      case 'sail':
        poly([[-30,11],[31,11],[16,25],[-18,25]],red);line([[0,11],[0,-31]]);poly([[4,-28],[24,5],[4,5]],cream);poly([[-4,-17],[-23,5],[-4,5]],gold);break;
      case 'folder':
        box(-25,-19,50,42,wood);box(-17,-26,34,37,cream);line([[-10,-18],[10,-18]]);box(-27,-9,54,34,gold);break;
      case 'palm':
        line([[-7,27],[2,1],[0,-18]],wood,8);
        for(const s of [-1,1])for(const j of [0,11])poly([[0,-16],[s*19,-29+j],[s*35,-9+j*1.7],[s*17,-16+j],[0,-12]],'#469873');oval(4,-10,6,6,wood);break;
      case 'stone':
        box(-18,-28,36,51,'#9b98a6',15);box(-26,17,52,9,steel);line([[0,-19],[0,6]]);line([[-9,-11],[9,-11]]);break;
      case 'satellite':
        c.rotate(-.45);for(const x of [-34,12]){box(x,-12,22,24,'#6483da');line([[x+11,-12],[x+11,12]],aqua);}
        box(-12,-19,24,38,steel);oval(0,0,7,7,aqua);line([[0,-18],[0,-29]],gold);break;
      case 'idol':
        poly([[-24,15],[-20,-28],[-6,-15],[6,-15],[20,-28],[24,15],[0,27]],gold);
        for(const s of [-1,1])line([[s*6,-1],[s*15,-5]],ink,5);poly([[-5,6],[5,6],[0,11]],red);break;
      case 'bar':
        box(-23,-29,46,58,'#632a30');for(let j=0;j<3;j++)for(let i=0;i<2;i++)box(i*20-19,j*17-25,18,15,'#a35644');break;
      case 'plane':
        poly([[-33,3],[-30,-9],[-25,-9],[-19,-1],[-5,-4],[-17,-25],[-5,-25],[11,-5],[29,-4],[35,2],[10,6],[-8,24],[-19,24],[-6,6]],cream);line([[13,0],[23,0]],red);break;
      case 'crane':
        box(-14,-23,8,50,gold);box(-26,-24,58,8,gold);poly([[-23,-24],[-11,-35],[17,-24]],gold);line([[22,-16],[22,7]]);box(15,8,14,13,red);break;
      case 'drum':
        box(-25,-29,50,58,cream);oval(0,4,19,19,steel);oval(0,4,14,14,'#599aca');oval(10,-21,3,3,red);line([[-15,-21],[-5,-21]]);break;
      case 'sofa':
        box(-26,-20,52,39,'#d96258',9);box(-23,-2,46,22,'#f4a675',9);for(const x of [-32,19])box(x,-4,13,28,red,5);break;
    }
    c.restore();
  }
  function backdrop(c,theme,extent,time){
    const {sky,haze,motif}=theme,g=c.createLinearGradient(0,0,0,780);
    g.addColorStop(0,sky);g.addColorStop(1,haze);c.fillStyle=g;c.fillRect(extent.x,extent.y,extent.w,extent.h);
    c.save();
    const {oval,box,line,poly}=pen(c);
    if(['grave','space','temple','alps','pirate','lake','airport','site'].includes(theme.id)){
      c.globalAlpha=.65;oval(1270,180,85,85,cream);
      if(theme.id==='space'||theme.id==='grave'){
        for(let j=0;j<90;j++){c.globalAlpha=.45+.35*Math.sin(j+time*1.7);c.fillStyle=cream;c.fillRect(j*241%1760-80,j*113%530,4,4);}
      }
      if(theme.id!=='space')for(let i=0;i<11;i++){
        const x=i*193-130,y=320+Math.sin(i*31)*110;
        c.globalAlpha=.22;poly([[x-244,780],[x,y],[x+350,780]],ink);
        if(theme.id==='alps'){c.globalAlpha=.65;poly([[x-55,y+104],[x,y],[x+80,y+104],[x+15,y+68],[x-12,y+95]],cream);}
      }
    }else{
      c.globalAlpha=.13;
      for(let x=-100;x<1780;x+=118)box(x,-60,113,900,cream,0);
      c.globalAlpha=.32;
      for(let i=0;i<3;i++){
        const x=140+i*580;
        box(x,92,238,240,cream,12);box(x+15,107,208,210,'#9ed8ec');
        line([[x+119,109],[x+119,317]],cream,12);line([[x+16,208],[x+222,208]],cream,12);
      }
      box(-120,456,1850,26,wood);
    }
    const place=(id,x,y,s,a=0)=>{
      c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);icon(c,id,time);c.restore();
    };
    // Distant props use a lighter ink. Nothing in this layer is a collider.
    c.globalAlpha=.38;
    switch(theme.id){
      case 'kitchen':
        for(let i=0;i<24;i++)box(i*75-75,34,75,62,i%2?'#dc553e':cream,18);
        for(const x of [15,630,1200]){
          box(x,408,310,18,wood);oval(x+133,398,104,12,cream);place(motif,x+134,334,2.75);
          for(let i=0;i<2;i++){box(x+230+40*i,327,33,79,i?gold:red,10);box(x+238+40*i,302,16,27,cream);}
        }break;
      case 'tree':
        for(const [x,y] of [[115,395],[487,202],[1050,332],[1470,215]]){
          box(x-34,y,68,588,wood);
          for(let j=0;j<27;j++)line([[x-31,y+19*j],[x+32,y+19*j+12]],cream,6);
          box(x-131,y-21,262,35,red,13);
          const px=x+100+Math.sin(time*1.7+x)*30;line([[x+94,y+15],[px,y+132]],ink,3);oval(px,y+148,24,24,gold);
        }break;
      case 'alps':
        for(let i=0;i<2;i++){
          const y=122+i*15;line([[-200,y],[1920,y+257]],ink,3);
          const x=((time*43+1060*i)%2120)-200,h=y+(x+200)*257/2120;
          line([[x,h],[x,h+37]],ink,5);box(x-48,h+31,96,70,red,17);
          for(let j=0;j<3;j++)box(x-40+j*28,h+37,24,32,cream);
          line([[x-9,h+84],[x+9,h+84]],cream,5);line([[x,h+75],[x,h+93]],cream,5);
        }break;
      case 'lake':
        box(-200,408,2200,500,'#4ba7cb');
        for(let i=0;i<22;i++){
          const x=80*i-65,h=35+i*53%90;box(x,410-h,80,h,wood,1);
          poly([[x-3,410-h],[x+40,375-h],[x+83,410-h]],red);
        }
        for(const x of [610,687]){box(x,194,58,211,steel);poly([[x,194],[x+29,96],[x+58,194]],'#26847b');}
        for(let i=0;i<3;i++)place(motif,((time*16+600*i)%1810)-70,452+Math.sin(time+i)*8,1.9);
        break;
      case 'factory':case 'chocolate':
        for(const x of [58,706,1364]){
          box(x,136,144,289,theme.soil,42);oval(x+72,140,73,22,steel);
          for(const y of [173,342])box(x-7,y,158,18,steel);
          place(motif,x+72,255,1.9);
          line([[x+70,120],[x+70,64],[x+228,64],[x+228,212]],ink,28);
          line([[x+70,120],[x+70,64],[x+228,64],[x+228,212]],steel,19);
          for(let i=0;i<3;i++)oval(x+228,221+((time*105+i*63)%180),8,11,theme.id==='chocolate'?theme.soil:gold);
        }
        box(-100,417,1800,31,ink);for(let i=0;i<12;i++)place(motif,(i*157+time*31)%1870-110,382,1.25);
        break;
      case 'office':
        for(const x of [65,568,1072]){
          box(x,394,412,18,wood);box(x+196,301,22,88,ink);box(x+115,211,188,140,steel);
          box(x+127,222,164,111,'#224c58');for(let i=0;i<5;i++)line([[x+146,242+16*i],[x+186+(i*17)%67,242+16*i]],aqua,4);
          place(motif,x+54,356,1.35);place('officechair',x+333,397,2.85);
        }
        place('afterwork',817,97,2.1);break;
      case 'pirate':
        for(const [x,s] of [[60,5],[366,3],[1160,4],[1560,6]])place(motif,x,415,s,Math.sin(time+x)*.055);
        line([[817,439],[817,138]],ink,12);poly([[817,145],[958,168],[941,240],[817,223]],ink);
        place('idol',876,192,1.1);poly([[546,392],[1095,392],[986,488],[673,488]],wood);break;
      case 'grave':
        for(let i=0;i<14;i++)place(motif,i*136-60,473+(i%4)*16,1.6+i%3*.72,Math.sin(i)*.15);
        for(const x of [70,646,1330]){
          line([[x,533],[x-38,320],[x+15,156]],ink,24);
          line([[x-30,339],[x-130,265],[x-118,145]],ink,13);
          line([[x-32,306],[x+76,249],[x+98,201]],ink,11);
        }break;
      case 'space':
        oval(408,245,132,132,'#e78484');
        c.save();c.translate(408,245);c.rotate(-.32);oval(0,0,248,25,'#edbb82');c.restore();
        for(let i=0;i<2;i++)place(motif,(time*34+840*i)%2010-180,195+115*i,2.1,time*.11+i);
        break;
      case 'temple':
        for(let i=0;i<11;i++)box(180+i*47,590-i*41,1240-i*94,43,wood,1);
        place(motif,800,172,4.3);
        for(const x of [90,282,1318,1510]){box(x-48,255,96,398,wood);box(x-66,222,132,35,gold);place(motif,x,306,1.4);}
        break;
      case 'airport':
        box(-100,400,1800,225,steel);
        for(let i=0;i<24;i++)box(i*80-100,421,68,55,'#467791');
        box(1085,205,68,199,cream);poly([[1012,142],[1226,142],[1190,229],[1052,229]],steel);
        for(let i=0;i<5;i++)box(1048+30*i,161,25,39,'#315767');
        line([[1119,140],[1119,65]],ink,5);oval(1119,65,8,8,red);
        place(motif,(time*85+287)%2020-190,211+Math.sin(time*.3)*72,3.2,-.15);break;
      case 'site':
        for(let i=0;i<8;i++){
          const x=i*243-70,h=253+(i*129)%240;
          box(x,h,205,385,steel);
          for(let j=0;j<4;j++)for(let k=0;k<3;k++)box(x+14+j*48,h+24+k*67,34,52,ink);
        }
        for(const x of [313,1233])place(motif,x,322,7);break;
      case 'washer':
        for(let i=0;i<3;i++)place(motif,i*558+220,303,6.7);
        for(let i=0;i<29;i++){
          const x=(i*259+23*Math.sin(i+time))%1800,y=610-(i*53+time*25)%660,r=10+i%5*8;
          oval(x,y,r,r,'#b4fafa');oval(x-r*.25,y-r*.4,r*.29,r*.17,cream);
        }break;
      case 'lounge':
        place(motif,750,387,6);
        for(const x of [220,1313]){
          line([[x,430],[x,202]],ink,12);oval(x,441,71,13,wood);poly([[x-91,248],[x-54,132],[x+54,132],[x+91,248]],gold);
          line([[x+38,251],[x+38,312]],ink,2);oval(x+38,313,6,9,red);
        }
        box(628,66,244,154,wood);box(639,76,222,134,cream);place('idol',750,140,1.8);break;
    }
    c.restore();
  }
  function costume(c,u,team,lean,squat,pose,t){
    const {box,oval,poly,line,star}=pen(c),cat=u.character==='ted';
    const hat=u.role==='general'?'Helm':u.role==='king'?'Krone':team.hat;
    const x=lean+(cat?1:-3)-(cat?17:11)*Math.max(0,-pose.dir.y),y=(cat?-77:u.character==='martin'?-94:-101)+squat;
    c.save();c.translate(x,y);
    if(hat==='Helm'){oval(0,0,24,12,'#688557');box(-25,-1,52,5,'#425b49');star(4,-5,6);}
    if(hat==='Krone')poly([[-17,2],[-22,-18],[-8,-10],[0,-24],[10,-10],[19,-18],[15,3]],gold);
    if(hat==='Zylinder'){box(-15,-25,30,26,ink);box(-21,-5,42,6,team.color);}
    if(hat==='Piratenhut'){poly([[-26,2],[-13,-16],[0,-20],[15,-14],[26,2]],ink);star(0,-9,7,cream);}
    if(u.role==='cyber')box(-19,20,40,7,aqua);
    if(u.role==='commander')box(-22,0,43,6,red);
    c.restore();
    if(u.disguised){c.save();c.translate(0,-26);c.scale(1.33,1.15);icon(c,'costume',t);c.restore();}
    if(u.floating){c.save();c.translate(0,y-48);c.scale(1.9,1.9);icon(c,'chute',t);c.restore();}
    if(u.pose==='wait'&&cat){oval(17,-40+Math.sin(t*12)*7,7,10,cream);line([[10,-39],[16,-29]],steel,4);}
    if(u.pose==='cheer'||u.pose==='laugh'){star(31,y+Math.sin(t*15)*5,8);star(-29,y+13,5);}
    if(u.pose==='panic'||u.pose==='fear'||u.pose==='oops'){
      for(const i of [-1,1])line([[i*26,y+11],[i*34,y+Math.sin(t*18)*5]],red,4);
    }
    if(u.pose==='wait'&&!cat){line([[8,-25],[22,-48]],team.color,6);oval(22,-48,7,7,cream);line([[22,-52],[22,-48],[26,-48]],ink,1.6);}
    if(u.role==='general'&&u.pose==='cheer')line([[14,-35],[30,-49],[19,-71]],steel,8);
  }
  function marks(c,g,t){
    const {oval,box,line,poly,star}=pen(c);
    for(const u of g.units)if(!u.alive&&u.deathReason!=='water'){
      const y=g.terrain.surfaceAt(u.x,u.y-1);if(y>=g.waterY)continue;
      c.save();c.translate(u.x,y-20);box(-15,-18,30,38,'#a1afaf',8);
      const type=g.teams[u.team].grave;
      if(type==='Kreuz'){line([[-8,-4],[8,-4]]);line([[0,-11],[0,11]]);}
      if(type==='Stern')star(0,0,11,u.color);
      if(type==='Pfote'){oval(0,5,7,5,u.color);for(const x of [-8,0,8])oval(x,-5,3,4,u.color);}
      c.restore();
    }
    if(!g.mission)return;
    const m=g.mission,o=g.objective;
    o.marks.forEach(({x,y,done},i)=>{
      if(done)return;
      c.save();c.translate(x,y);
      if(m.goal==='precision'){for(let j=0;j<4;j++)oval(0,0,21-j*5,21-j*5,j%2?cream:red);}
      else if(m.course){
        if(i!==o.progress)c.globalAlpha=.42;
        for(const [color,w] of [[ink,11],[gold,6]]){c.beginPath();c.arc(0,0,44,0,Math.PI*2);c.lineWidth=w;c.strokeStyle=color;c.stroke();}
        c.fillStyle=ink;c.font='27px Ink';c.textAlign='center';c.fillText(i+1,0,9);
      }else if(m.goal==='defend'){
        c.globalAlpha=.27;box(-112,-65,224,89,gold);c.globalAlpha=1;for(const x of [-112,112])line([[x,24],[x,-75]],gold,5);
      }else if(m.goal==='collect'){c.translate(0,-6+Math.sin(t*4)*5);icon(c,'holy',t);}
      else if(m.goal==='rescue'){
        box(-31,-50,62,74,gold);const pic=this.photos[WarWorld.face(m.ally||'lara')==='ted'?'tedHead':WarWorld.face(m.ally||'lara')];
        if(pic){const f=Math.min(55/pic.width,67/pic.height);c.drawImage(pic,-pic.width*f/2,-44,pic.width*f,pic.height*f);}
        for(const x of [-24,24])line([[x,-49],[x,23]]);
      }else{line([[0,24],[0,-85]],ink,5);poly([[0,-85],[55,-70+Math.sin(t*4)*5],[0,-53]],gold);}
      c.restore();
    });
  }
  root.WarArt={icon,backdrop,costume,marks};
})(globalThis);
