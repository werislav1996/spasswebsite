import {ground} from './data.js';
import {station} from './station.js';
const P=Math.PI;

// Eigene Kulisse je Schauplatz. Sämtliche Randbauten stehen hinter der
// begehbaren Fläche. Aufhängungen im Innenraum liegen über Sprunghöhe.
function perimeter(b,l,h,base,band){
  const [x,X,z,Z]=l.bounds;
  for(const u of [x-.25,X+.25]){
    b.box(base,u,h/2-1,(z+Z)/2,.5,h+2,Z-z+1);
    b.box(band,u,1.15,(z+Z)/2,.55,.41,Z-z);
    b.box(0,u,h-.17,(z+Z)/2,.63,.34,Z-z+.5);
  }
  for(const v of [z-.25,Z+.25]){
    b.box(base,(x+X)/2,h/2-1,v,X-x,h+2,.5);
    b.box(band,(x+X)/2,1.15,v,X-x,.41,.55);
    b.box(0,(x+X)/2,h-.17,v,X-x,.34,.63);
  }
}

function factory(stage,l){
  const b=stage.batch(),{box,cyl,label,cone}=b;
  perimeter(b,l,8,50,0);
  for(const side of [-20.9,17.9]){
    for(let z=-22;z<16;z+=3.5){
      box(211,side,5.06,z,.07,4.17,3.26);
      for(const dx of [-1,0,1])box(0,side,5.06,z+dx,.19,4.33,.12);
      box(0,side,4.53,z,.18,.14,3.24);
    }
  }
  for(const [x,z,h] of [[-13,-25,15],[-10,-25,11],[8,-26,14],[12,-25,11]]){
    cyl(0,x,h/2,z,2,h,2);for(let i=0;i<3;i++)cyl('red',x,h-.83-i*1.47,z,2.08,.66,2.08);
  }
  for(const z of [-23,-10,6,15]){
    box(0,-1.5,7.75,z,39,1.36,.43);
    box(241,-1.5,7.75,z,39,1.06,.45);
    for(let x=-19;x<18;x+=1.06)box(0,x,7.76,z,.17,1.45,.49,0,0,.73);
  }
  for(const x of [-17,-16.35,11,12,13.1]){
    cyl(x===12?'red':83,x,6.36,-4,.57,39,.57,P/2);
    for(let z=-22;z<17;z+=3)cyl(0,x,6.36,z,.63,.24,.63,P/2);
  }
  for(const x of [-12,14]){
    box(0,x,3.62,-23.7,6.2,6.3,.28);
    for(let n=0;n<9;n++)box(163,x,1.49+n*.56,-23.4,5.75,.48,.1);
  }
  label('ACHTUNG • KRAN',5,7.6,-10.58,6,1.11,0,'red');label('FEIERABEND VERBOTEN',0,6.55,l.bounds[3]-.09,12,1.57,P,true);
  label('SCHROTT  13',1,5.31,-23.69,10,1.95,0,true);
  b.done();
  const crane=stage.batch();
  crane.box('red',0,7.1,0,3.61,.96,1.16);
  for(const dx of [-.72,.72])crane.cyl(0,dx,5.84,0,.071,2.31,.071);
  crane.box(0,0,4.95,0,1.69,.35,.58);crane.ring(0,0,4.5,0,.86,.86,.71);crane.done();
  stage.jobs.push((game,t)=>{crane.group.position.set(-1+9*Math.sin(t*.49),.49+.38*Math.sin(t*1.4),-4);});
}

function alps(b,z){
  const {box,cone}=b;
  for(const [x,h,w] of [[-51,16,22],[-32,23,34],[-12,14,21],[2,18,31],[25,22,29],[43,20,38]]){
    box(87,x,h*.28-10,z,w*.78,w*.78,3,0,0,P/4);
    box(235,x+1,h*.28-8,z+2,w*.65,w*.65,2,0,0,P/4);
    box(20,x-1,h*.28-11,z+4,w*.54,w*.54,1,0,0,P/4);
  }
}

function motorway(stage,l){
  const b=stage.batch(),{box,label,cyl}=b;
  perimeter(b,l,1.28,201,0);alps(b,-51);alps(b,l.bounds[3]+15);
  cyl('red',9,8,-45,11,.44,11,P/2);
  for(const x of [-12.91,12.91]){
    for(let z=-32;z<l.bounds[3];z+=2){
      const y=ground(2,x,z);
      box(0,x,y+.61,z,.19,1.26,.14);
      box(102,x,y+.81,z,.23,.21,2.06,-Math.atan2(ground(2,x,z+1)-ground(2,x,z-1),2));
      if(z%8===0){
        box(0,x,y+3.22,z,.11,6.44,.11);
        box(0,x-Math.sign(x)*1.14,y+6.62,z,2.42,.13,.15,0,0,-.17*Math.sign(x));
        box(0,x-Math.sign(x)*2.21,y+6.78,z,1.16,.21,.51);
      }
    }
  }
  for(let z=-32.5;z<l.bounds[3];z++){
    const y=ground(2,0,z),slope=-Math.atan(ground(2,0,z+.5)-ground(2,0,z-.5));
    box(76,0,y+.013,z,24.47,.015,1.11,slope);
    for(const x of [-11.3,-3.2,3.2,11.3])if(Math.abs(x)>8||Math.floor(z/2)%2===0)
      box(255,x,y+.036,z,.22,.021,1.1,slope);
  }
  for(const [z,msg] of [[-.5,'BERN   ↑'],[-19,'A1   DEPOT'],[l.bounds[3]+.53,'ZÜRICH   →']]){
    const y=ground(2,0,z)+4.96;
    box(0,0,y,z,26,.43,.48);
    for(const s of [-1,1]){
      box(0,4.48*s,y,z,8.4,2.16,.6);
      label(s<0?msg:'STAU  99 km',4.48*s,y,z+.33,8.1,1.86,0,s<0?true:'red');
    }
  }
  for(let j=0;j<7;j++)box(0,-9+j*3,3.42,-33.8,2.89,6.84,1.53);
  label('AUSFAHRT   13',0,4.65,-32.91,12.9,1.96,0,true);b.done();
  const traffic=stage.batch();
  for(const s of [-1,1]){
    traffic.box(0,15*s,.87,0,2.4,1.68,5.3);traffic.box(s>0?255:'red',15*s,1.93,0,2.39,1.44,3.9);
    traffic.box(33,15*s,2.1,0,2.53,.54,3.64);
  }
  traffic.done();stage.jobs.push((g,t)=>{traffic.group.position.z=(t*14)%68-38;});
}

function mall(stage,l){
  const b=stage.batch(),{box,label,cyl}=b;
  perimeter(b,l,10,18,0);
  const shops=['KATZ & TEUER','FISCH TECH','MIEZ 2000','GLASHAUS','PFOTENFREI','KASSE 13'];
  for(const x of [-21.95,21.95]){
    const facing=x<0?P/2:-P/2;
    for(let j=0;j<6;j++){
      const z=-18.8+6.04*j;
      box(232,x,4.71,z,.084,8.33,5.72);box(0,x,5.83,z,.15,.81,5.95);
      label(shops[j],x-Math.sign(x)*.14,4.58,z,5.39,.89,facing,j%3?'red':false);
      for(const dz of [-1.3,0,1.3])box(1,x,2.36,z+dz,.16,3.53,.085);
    }
    box(0,x,5.45,-3.5,1.67,.39,37);
    for(let z=-21;z<=14;z+=2)box(0,x-Math.sign(x)*.67,6,z,.12,1.17,.086);
    box(0,x-Math.sign(x)*.67,6.55,-3.5,.09,.12,37);
  }
  for(let y=2;y<=8;y+=3){
    box(185,0,y,-22,42,2.5,.42);box(246,0,y,l.bounds[3],42,2.5,.19);
    for(let x=-21;x<=21;x+=2)box(0,x,y,-21.8,.075,2.47,.16);
  }
  box(0,0,9.3,-3,44,.26,37);
  for(let x=-19;x<=19;x+=3.6)box(235,x,9.14,-3,3.24,.14,36);
  for(let z=-20;z<15;z+=4.5)box(0,0,8.9,z,44,.33,.32);
  for(const [x,z,t] of [[1,-5,'SALE'],[-10,-1,'−99 %'],[12,2,'3 FÜR 2']]){
    for(const s of [-1,1])box(0,x+2.33*s,7.75,z,.053,2.64,.075);
    label(t,x,5.32,z,5.64,2.6,0,'red',0,-.12);
  }
  label('PARKDECK',-10,5.89,-21.69,9,1.8);
  label('UMTAUSCH NUR GESTERN',0,7.65,l.bounds[3]-.22,13,1.84,P);
  for(let j=0;j<9;j++)box(30,1,.031,2.14+j*.62,4.92,.033,.034);
  b.done();
  const ad=stage.batch();ad.label('JETZT!',0,0,0,3.5,1.2,0,'red');ad.done();
  stage.jobs.push((g,t)=>{ad.group.position.set(-5,3.2,2);ad.group.rotation.y=t*.69;});
}

function fairground(stage,l){
  const b=stage.batch(),{box,cyl,ball,label,cone}=b;
  perimeter(b,l,2.36,0,255);
  for(const x of [-20,20])for(let z=-25;z<=18;z++)box(z%2?255:'red',x,1.14,z,.059,2.28,.44);
  for(const z of [-26,l.bounds[3]])for(let x=-19;x<=19;x++)box(x%2?247:100,x,1.14,z,.045,2.22,.17);
  for(const x of [-21,21]){
    for(let z=-23;z<18;z+=7){
      cone(z%2?0:'red',x,3.56,z,5,3.57,5);
      ball(0,x,5.31,z,.43,.43,.43);
    }
  }
  const entrance=stage.batch();
  for(const z of [-10,2,14]){
    const lights=z===-10?entrance:b;
    for(let j=0;j<20;j++){
      const a=(j-10)/10,y=4.9+2*a*a;
      lights.box(0,j*2-19,y,z,2.13,.052,.047,0,0,.18*a);
      lights.ball(j%3===0?'red':17,j*2-19,y-.21,z,.34,.41,.34);
    }
  }
  for(const x of [-11,11]){
    box(0,x,4.8,-26.8,.46,9.6,.47,0,0,-.36);
    box(0,x+3.2,4.8,-26.8,.46,9.6,.47,0,0,.36);
  }
  // Nachthimmel und Leuchtreklame statt weisser Studiowand.
  for(const z of [-40,l.bounds[3]+12]){
    box(0,0,19,z,109,49,.3);
    for(let k=0;k<66;k++)box(255,(k*17)%85-42,(k*11)%27+1,z-Math.sign(z)*.3,.14,.14,.14);
  }
  for(const x of [-33,33])box(0,x,18,-3,.25,49,80);
  cyl('red',3,9,-38,17,.23,17,P/2);
  label('ZIRKUS  IRRSINN',2,4.88,-25.81,12,2,0,'red');b.done();
  // Beim Auftritt zieht die Bühne das Portal ein. Sonst verdeckt das
  // Schild bei der hohen Kamera den Sprung und die zweite Landestelle.
  for(const s of [-1,1]){
    entrance.cyl(0,2+s*2.28,3.54,-13,.59,7.06,.59);
    entrance.ball(255,2+s*2.28,6.8,-13,2.01,1.92,1.84);
    entrance.ball(0,2+s*2.28,6.8,-12.1,.53,.87,.34);
  }
  entrance.label('MANEGE FREI!',2,4.62,-12.93,7.53,1.21,0,'red');
  const portal=entrance.done();
  stage.jobs.push(g=>{portal.visible=!g?.boss});
  const wheel=stage.batch(stage.root,[.4,9.6,-27.9]);
  wheel.ring(0,0,0,0,18.4,18.4,5);
  wheel.ring(0,0,0,0,16.3,16.3,1.9);
  for(let j=0;j<12;j++){
    const a=P*j/6;
    wheel.box(0,0,0,0,.1,17.31,.1,0,0,-a);
    wheel.box(j%2?'red':0,8.61*Math.sin(a),8.61*Math.cos(a),0,1.39,1.27,1.41);
  }
  wheel.done();stage.jobs.push((g,t)=>{wheel.group.rotation.z=t*.14;});
}

function prison(stage,l){
  const b=stage.batch(),{box,cyl,label}=b;
  perimeter(b,l,8,106,0);
  for(const x of [-15.91,17.91]){
    for(let z=-28;z<18;z+=3.7){
      for(const y of [1.88,5.7]){
        box(0,x,y,z,.11,3.44,3.1);
        for(let k=-3;k<=3;k++)box(217,x,y,z+k*.41,.21,3.33,.074);
        box(255,x,y,z,.28,.13,3.19);
      }
    }
    box(0,x,3.86,-6,1.25,.3,48);box(0,x-Math.sign(x)*.47,4.9,-6,.14,.13,48);
  }
  for(const z of [-30,l.bounds[3]]){
    for(let x=-15;x<=17;x+=2){
      box(0,x,3.4,z,.1,8,.29);box(232,x,4.69,z,1.54,.97,.06);
    }
    box(0,1,6.93,z,33,.26,.31);
  }
  for(const x of [-15,17]){
    for(const z of [-27,8]){
      cyl(0,x,7.34,z,.51,8,.51);box(0,x,9.65,z,3.4,2.6,3.41);
      box(248,x,9.97,z,3.55,.83,3.55);
    }
  }
  label('BLOCK   9',7,4.17,-29.7,12.8,2.5,0,true);label('KEIN  AUSGANG',1,5.95,l.bounds[3]-.23,11,1.5,P,'red');
  for(let j=0;j<9;j++)box(0,1,.021,8-j*.9,4.05,.039,.057);
  b.done();
  for(const x of [-12,10]){
    const camera=stage.batch(stage.root,[x,5.3,1]);
    camera.box(0,0,0,0,1.06,.91,1.8);camera.cyl(249,0,0,1,.81,.28,.81,P/2);
    camera.cyl('red',0,0,1.2,.51,.19,.51,P/2);camera.done();camera.group.rotation.x=.44;
    stage.jobs.push((g,t)=>{camera.group.rotation.y=Math.sin(.57*t+x)*1.08;});
  }
}

function cannery(stage,l){
  const b=stage.batch(),{box,cyl,ball,cone,label}=b;
  perimeter(b,l,8,26,240);
  for(const s of [-1,1]){
    const x=s<0?-23:21;
    for(let z=-21;z<14;z+=4){
      cyl(220,x+1.42*s,4.62,z,3.36,10.04,3.36);
      cyl('red',x+1.42*s,5.1,z,3.44,1.82,3.44);
      cyl(0,x+1.42*s,7.4,z,3.47,.24,3.47);
    }
  }
  for(const x of [-18,-16,9,10,11]){
    cyl(236,x,7.46,-4,.69,36,.69,P/2);
    for(let z=-22;z<14;z+=3)cyl(0,x,7.46,z,.78,.21,.78,P/2);
  }
  for(const x of [-15,4,15]){
    cyl(238,x,5.28,-24.93,5.43,10.56,5.43);cyl('red',x,5.26,-24.93,5.48,2.61,5.48);
    label('TED',x,5.3,-22.11,3.15,1.69,0,'red');
  }
  // Meccanico Felino, die herrische Abfüllmaschine.
  const head=stage.batch(stage.root,[-6,6.61,-10.4]);
  head.ball(0,0,0,0,10.3,6.7,3.8);head.ball(239,0,-.37,.59,9.58,5.63,3.03);
  for(const s of [-1,1]){
    head.cone(0,3.45*s,2.29,0,3.32,4.36,2.81,0,0,-.22*s);
    head.ball(0,s*1.85,.36,2.03,2.13,1.29,.36);head.ball('red',s*1.85,.36,2.23,.37,1.12,.22);
    for(let n=0;n<3;n++)head.box(0,s*4.05,-1.26+n*.35,1.98,3.47,.083,.11,0,0,s*(n-1)*.2);
  }
  head.cone(0,0,-.74,2.17,1.28,.89,1.15,P);head.done();
  stage.jobs.push((g,t)=>{head.group.rotation.y=.22*Math.sin(.93*t);head.group.position.y=g?.boss?11.2:6.61;});
  for(const [x,z] of [[-1.9,7.5],[-5,3.11],[-1,0],[-2,-3.2]]){
    const y=ground(6,x,z);
    const angle=-Math.atan(ground(6,x,z+.5)-ground(6,x,z-.5));
    cyl(40,x,y+.024,z,1.05,.019,.81,angle);
    for(let j=-1;j<=1;j++){
      const v=z-.59+.14*Math.abs(j);
      cyl(40,x+.39*j,ground(6,x,v)+.026,v,.31,.02,.38,angle);
    }
  }
  label('DOSENMACHER',-6,3.96,-22.85,10,1.68,0,true);
  label('TRUST  IN  TED',-1,6.82,l.bounds[3]-.08,16,2.29,P,'red');
  b.done();
}

function studio(stage,l){
  const b=stage.batch(),{box,label,cyl}=b;
  perimeter(b,l,1.12,0,255);alps(b,-58);
  cyl('red',5,8,-39,14,.29,14,P/2);
  for(const x of [-20.5,20.5]){
    for(const [z,h,w] of [[-24,10,5],[-17,15,7],[-6,8,9],[4,6,7],[13,13,6]]){
      box(0,x,h/2-2,z,4,h,w);
      for(let i=0;i<h-2;i++)box(i%3?240:85,x,i+.38,z,4.06,.46,w-.41);
      for(let k=-1;k<=1;k++)box(0,x,h/2-2,z+k*w*.24,4.1,h,.12);
    }
  }
  for(const z of [-31,l.bounds[3]+5]){
    for(const [x,h] of [[-16,9],[-11,6],[-7,11],[-2,6],[3,5],[8,9],[14,13]]){
      box(0,x,h/2-2,z,5,h,4);
      for(let k=0;k<h-2;k++)box(230,x,k+.2,z,4.71,.49,4.11);
    }
  }
  for(const x of [-17.9,17.9])for(let z=-26;z<=16;z+=4){
    box(0,x,3.5,z,.11,7,.14);box(0,x,7,z,.17,.21,4.09);
  }
  for(const [x,z,msg] of [[-9,3,'KURS +13 %'],[8,3,'QUOTEN HOCH!'],[-12,-9,'ZH 13'],[10,-9,'LIVE']]){
    box(0,x,5.4,z,5.2,1.71,.42);label(msg,x,5.4,z+.23,5.03,1.54,0,true);
  }
  const arch=stage.batch(stage.root,[0,6.34,-12.64]);
  arch.label('VERWALTUNGSRAT',0,0,0,11.7,2,0,'red');
  for(const x of [-4,4])arch.box(0,x,-1.34,-.24,.29,3.74,.27);
  arch.done();
  stage.jobs.push(g=>{arch.group.visible=!g?.boss;});
  for(const z of [-19.5,-21,-22.5])for(let i=-4;i<=4;i++)box(i%2?0:127,i*1.5,2.22,z,1.37,.032,1.39);
  b.done();
  for(const s of [-1,1]){
    const wall=stage.batch(stage.root,[s*12,6,-26.7]);
    for(const i of [-1,0,1])for(const j of [-1,0,1]){
      wall.box(0,i*3.03,j*1.79,0,3,1.74,.47);
      wall.label(i===j?'LIVE':'13',i*3.03,j*1.79,.26,2.76,1.54,0,i===j?'red':true);
    }
    wall.done();
    stage.jobs.push((game,t)=>{
      const phase=game?.boss?.phase||1;
      wall.group.position.y=(phase===2?8.6:5.96)+Math.sin(t*1.6)*.14;
      wall.group.position.x=s*(phase===3?5.4:11.9);
      wall.group.rotation.y=-s*(phase===3?.13:.4);
    });
  }
  for(const [i,msg] of ['AUF SENDUNG','SENDEFEHLER','LETZTE RUNDE'].entries()){
    const tag=stage.batch(stage.root,[0,6.2,-26]);
    tag.label(msg,0,0,0,9.7,2.2,0,i===1?true:'red');tag.done();
    stage.jobs.push(game=>{tag.group.visible=(game?.boss?.phase||1)===i+1;});
  }
}
export const sets=[station,factory,motorway,mall,fairground,prison,cannery,studio];
