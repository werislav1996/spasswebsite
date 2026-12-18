import {track} from '../combat/railway.js';
import {levels,ground} from './data.js';

const P=Math.PI,X=track.x,L=track.length/2,B=track.width/2,H=track.wire;
const slope=(b,c,x,y,z,Y,Z,w)=>b.box(c,x,(y+Y)/2,(z+Z)/2,w,Math.hypot(Y-y,Z-z),w,Math.atan2(Z-z,Y-y));
const brace=(b,c,z,x,y,X,Y,w)=>b.box(c,(x+X)/2,(y+Y)/2,z,w,Math.hypot(Y-y,X-x),w,0,0,-Math.atan2(X-x,Y-y));

// Ein Druckmotiv ohne zusätzliche Beschriftungsplatte auf beiden Führerständen.
function thirteen(b,z,s){
  b.box(0,0,2.44,z,1.03,.49,.033);
  b.box(255,-s*.19,2.44,z+.02*s,.065,.32,.017);
  for(const y of [2.29,2.44,2.59])b.box(255,s*.115,y,z+.02*s,.25,.043,.017);
  b.box(255,s*.23,2.44,z+.02*s,.047,.33,.018);
}
function vehicle(stage){
  const b=stage.batch(),{box,cyl}=b;
  // Zwei Führerstände, durchgehendes Niederflurabteil mit echten Türausschnitten.
  box(4,0,-.06,0,2.66,.25,9.38);box(238,0,.076,0,2.57,.035,9.22);
  box(0,0,2.69,0,2.76,.22,9.47);box(248,0,2.78,0,2.53,.12,9.2);
  box(38,0,2.9,2.13,1.52,.23,2.37);
  for(let i=-5;i<=5;i++)box(191,0,3.022,2.14+i*.19,1.34,.023,.087);
  for(const s of [-1,1]){
    const end=s*(L-.09);
    box(0,0,1.29,end,2.63,2.68,.17);
    box(252,0,.61,end+s*.087,2.53,1.14,.047);
    box('red',0,.62,end+s*.118,2.48,.39,.035);
    box(25,0,1.73,end+s*.09,2.41,1.08,.053);
    for(const j of [-1,1]){
      box(93,.59*j,1.74,end+s*.124,1.08,.94,.034);
      box(244,.72*j,1.97,end+s*.145,.63,.045,.017,0,0,.48);
      cyl(0,.92*j,.84,end+s*.135,.45,.11,.45,P/2);
      box(0,1.245*j,.65,end-s*.04,.13,1.2,.18);
    }
    thirteen(b,end+s*.14,s);
    box(0,0,.12,end+s*.14,2.27,.21,.18);
    box(80,0,-.1,end+s*.18,.42,.18,.38);
    // Flache schwarze Bügel, Faltbälge und zweifarbige Zierleiste durchziehen die Seiten.
    for(const j of [-1,1]){
      const z=j*2.84;
      box(0,s*1.31,1.32,z,.12,2.65,3.71);
      box(254,s*1.371,.65,z,.036,1.28,3.62);
      box('red',s*1.39,.62,z,.026,.39,3.62);
      box(248,s*1.37,2.49,z,.046,.19,3.62);
      for(let k=0;k<3;k++){
        const at=j*(1.62+1.18*k);
        box(11,s*1.32,1.8,at,.16,1.19,1.19);
        box(116,s*1.4,1.84,at,.026,.96,1.04);
        box(30,s*1.422,2.08,at,.012,.046,1.04);
        box(245,s*1.427,1.91,at+.15,.011,.063,.52,-.42);
        // Gedruckte Fahrgastprofile und die Rückenlehne hinter der Scheibe.
        if(k!==2){
          b.ball(18,s*1.418,1.83,at-.17,.021,.35,.29);
          box(21,s*1.421,1.52,at-.18,.018,.31,.42);
        }
      }
      box(0,s*1.31,.07,z,.16,.14,3.7);
      for(const t of [-.34,.34]){
        cyl(0,s*1.1,-.22,z+t,.65,.36,.65,0,0,P/2);
        cyl(104,s*1.29,-.22,z+t,.34,.046,.34,0,0,P/2);
      }
    }
  }
  // Die Gegenseite bleibt geschlossen. Die Stufen sind an der Westseite offen.
  box(19,1.31,1.3,0,.13,2.63,2.08);
  box(232,1.39,.73,0,.055,1.41,1.94);
  box('red',1.42,.62,0,.02,.39,1.92);
  box(0,-1.31,2.44,0,.18,.37,2.18);
  for(const s of [-1,1]){
    box(255,-1.16,1.16,s*.92,.047,2.14,.047);
    cyl(30,.36,1.35,s*.64,.049,2.52,.049);
    box(4,-1.41,-.03,s*.47,.2,.07,.91);
    for(let j=0;j<4;j++)box('red',-1.46,.012,s*(.15+j*.23),.08,.015,.086);
  }
  // Scherenstromabnehmer. Das oberste Kontaktstück berührt exakt den Fahrdraht.
  box(0,0,2.91,-1.57,1.16,.1,1.48);
  for(const side of [-.39,.39]){
    slope(b,6,side,2.95,-1.76,3.39,-2.8,.074);
    slope(b,'red',side,3.39,-2.8,H-.086,-1.65,.078);
    cyl(0,side,3.39,-2.8,.15,.13,.15,0,0,P/2);
  }
  box(6,0,H-.055,-1.65,1.47,.11,.2);
  box(239,0,H-.01,-1.65,1.6,.02,.12);
  b.done();
  const doors=[],lamps=[];
  for(const s of [-1,1]){
    const leaf=stage.batch(b.group);
    leaf.box(4,-1.389,1.18,0,.112,2.34,.988);
    leaf.box(253,-1.46,1.18,0,.041,2.23,.912);
    leaf.box(0,-1.49,1.6,0,.027,1.11,.7);
    leaf.box(62,-1.51,1.6,0,.022,.93,.56);
    leaf.box(255,-1.528,1.82,.05,.015,.042,.47,-.47);
    leaf.box('red',-1.496,.62,0,.035,.39,.911);
    leaf.box(4,-1.52,.95,-s*.33,.044,.31,.05);
    leaf.done();doors.push([s,leaf.group]);
    const front=stage.batch(b.group);
    for(const j of [-1,1]){
      front.cyl(255,.92*j,.84,s*(L+.109),.32,.052,.32,P/2);
      front.cyl('hot',.92*j,.84,s*(L+.142),.129,.025,.129,P/2);
    }
    front.done();lamps.push([s,front.group]);
  }
  // Die Unterführung hat eine harte Bildkante. Der noch im Tunnel fahrende
  // Teil darf weder durch die Rückwand noch in die obere Verkaufspassage ragen.
  const source=stage.ink('vertex'),mat=source.clone();
  mat.uniforms=source.uniforms;
  mat.vertexShader='varying float railZ;\n'+mat.vertexShader.replace('sheet=position;',
    'sheet=position;railZ=(modelMatrix*vec4(position,1.)).z;');
  mat.fragmentShader='varying float railZ;\n'+mat.fragmentShader.replace('void main(){',
    'void main(){if(railZ>'+String(track.south+.14)+'||railZ<'+String(levels[0].bounds[2]-track.tunnel-.14)+')discard;');
  stage.owned.add(mat);
  b.group.traverse(m=>{if(m.isMesh)m.material=mat;});
  return {root:b.group,doors,lamps};
}

function portal(stage,b,z,s,arch=false){
  const {box}=b;
  for(const u of [-1,1]){
    box(0,X+2.13*u,2.19,z,.32,5.6,.43);
    box(228,X+2.13*u,2.25,z+s*.21,.24,5.3,.032);
    for(let i=0;i<8;i++)box(i%2?'red':0,X+2.13*u,.13+.24*i,z+s*.24,.23,.15,.046,0,0,u*.52);
  }
  box(7,X,4.94,z,4.6,.72,.6);
  box(212,X,4.95,z+.33*s,4.37,.57,.073);
  if(!arch){
    box(2,X,2.04,z-s*.41,4.16,5.22,.13);
    for(let j=0;j<3;j++){
      const x=1.91-j*.12;
      box(40,X,4.29-j*.15,z-s*.08*j,2*x,.056,.066);
      for(const side of [-1,1])box(40,X+side*x,1.86,z-s*.08*j,.05,4.54,.06);
    }
  }
  for(const side of [-1,1]){
    box(0,X+side*1.63,4.65,z+.39*s,.53,.53,.09);
    b.cyl(34,X+side*1.63,4.65,z+.46*s,.38,.09,.38,P/2);
  }
  const lights=stage.batch();
  for(const u of [-1,1])lights.cyl('hot',X+u*1.63,4.65,z+.53*s,.35,.082,.35,P/2);
  lights.done();
  return lights.group;
}

export function railway(stage,index){
  if(index!==0)return;
  const level=levels[index],north=level.bounds[2],south=track.south;
  const end=north-track.tunnel,span=south-end,mid=(south+end)*.5;
  const b=stage.batch(),{box,cyl,label}=b;
  // Zwei bündige Übergänge. Auf der abgesenkten Trasse bleibt die Bahn frei.
  box(35,X,track.base+.017,mid,2.96,.028,span);
  for(let z=end+.32;z<south;z+=.74){
    const cross=Math.abs(z-6)<1.28||Math.abs(z+8.7)<1.28;
    box(cross?208:81,X,track.base+.045,z,2.89,.045,cross?.721:.235);
    for(const s of [-1,1]){
      box(7,X+s*.726,track.base+.076,z,.36,.049,.13);
      if(!cross)box(145,X+s*1.18,track.base+.078,z,.09,.048,.09);
    }
  }
  for(const s of [-1,1]){
    box(0,X+s*.726,track.base+.09,mid,.171,.068,span);
    box(247,X+s*.726,track.base+.129,mid,.078,.016,span);
  }
  for(const z of [6,-8.7]){
    for(let i=-4;i<=4;i++)box(250,X+i*.296,track.base+.101,z,.21,.03,1.99);
  }
  // Gerillte Perronkante auf der tatsächlichen Rampe, auf beiden Seiten des Gleises.
  for(const side of [-1,1]){
    const u=X+side*1.91,angle=Math.atan((ground(0,u+.05,0)-ground(0,u-.05,0))/.1);
    const y=ground(0,u,0);
    box(5,u,y+.028,(north+south)/2,.51,.047,south-north,0,0,angle);
    for(let i=0;i<4;i++){
      const x=u+(i-1.5)*.101;
      box(236,x,ground(0,x,0)+.058,(north+south)/2,.06,.026,south-north,0,0,angle);
    }
    for(let z=north+.6;z<south;z+=.84){
      if(Math.abs(z-track.gate)<.65)continue;
      const x=u+side*.42;
      box(18,x,ground(0,x,z)+.041,z,.13,.025,.48,0,0,angle);
    }
  }
  // Abspannpunkte, gerippte Porzellanisolatoren, Tragseil und Fahrdraht.
  for(let z=south-1;z>=north;z-=5.9){
    box(12,X,5.16,z,5.04,.18,.18);
    for(const side of [-1,1]){
      brace(b,38,z,X+side*2.24,5.16,X+side*1.43,5.74,.09);
      cyl(0,X+side*.34,4.85,z,.042,.54,.042);
      for(let j=0;j<4;j++)cyl(j%2?206:19,X+side*.34,4.74+j*.077,z,.206,.061,.206);
      brace(b,18,z,X+side*.34,4.59,X,H+.025,.039);
    }
  }
  box(3,X,4.48,mid,.043,.046,span);
  box(0,X,H,mid,.066,.07,span);
  box(241,X-.029,H-.019,mid,.028,.019,span);
  for(let z=end+.72;z<south;z+=1.64)box(30,X,H+.26,z,.024,.52,.025);
  for(const z of [track.gate,north+.73,south-.6]){
    for(let k=-4;k<=4;k++)cyl(k%2?201:0,X,H,z+k*.074,.128,.061,.128,P/2);
  }
  const lamps=portal(stage,b,south,-1);
  const hall=portal(stage,b,track.gate,1,true);
  const exit=portal(stage,b,end,1);
  for(const side of [-1,1])box(23,X+side*2.15,2.05,north-2.53,.22,5.2,5.3);
  box(7,X,4.7,north-2.53,4.36,.3,5.3);
  label('13   TRAM',X,4.97,south-.414,2.2,.44,P,true);
  label('13   TRAM',X,4.97,track.gate+.414,2.2,.44,0,true);
  for(const z of [track.first,track.second]){
    const x=9.96;
    label('13   TRAM',x,ground(0,x,z)+.052,z,2.47,.57,P/2,true,-P/2,.18);
  }
  b.done();
  const gate=stage.batch(stage.root,[X,0,track.gate]);
  gate.box(12,0,1.97,0,4.14,5.02,.17);
  for(let j=0;j<22;j++)gate.box(121,0,-.33+.22*j,.109,4.1,.193,.076);
  gate.box('red',0,1.45,.16,4.14,.42,.05);
  for(let j=-6;j<=6;j++)gate.box(249,j*.286,1.45,.192,.13,.473,.021,0,0,.55);
  gate.done();
  const carriage=vehicle(stage);
  const signals=[];
  for(const side of [-1,1]){
    const marks=stage.batch();
    for(let z=north+2;z<south-.15;z+=2.8){
      for(const j of [-1,1]){
        marks.box('red',X+j*.28,track.base+.172,z,.129,.037,.92,0,j*side*.71);
        marks.box(0,X+j*.28,track.base+.152,z,.226,.019,1.05,0,j*side*.71);
      }
    }
    marks.done();signals.push([side,marks.group]);
  }
  const spark=stage.batch();
  for(let j=0;j<9;j++){
    const flip=j%2?1:-1;
    slope(spark,j%3?'hot':247,-.12,H-.17*(j+1),j*.29,H-.17*(j+2),(j+1)*.29+flip*.11,.087);
    brace(spark,0,j*.28,-.12,H-.17*(j+1),flip*(.27+j*.028),H-.17*(j+2),.061);
  }
  spark.done();
  const debris=stage.batch();
  debris.cyl(0,0,0,0,.45,.16,.45);
  debris.cyl(221,0,.08,0,.443,.044,.443);
  debris.box(0,0,-.054,.22,.49,.045,.24);debris.done();
  const dust=stage.batch(carriage.root);
  for(let i=0;i<14;i++){
    const t=i*2.4,l=.11+.025*i;
    dust.ball(i%2?20:239,-B-.069,1.28+Math.sin(t)*l,Math.cos(t)*l,.038,.28,.13);
  }
  dust.done();
  stage.jobs.push(g=>{
    const r=g?.railway,run=r&&!g.challenge;
    const show=!!run&&r.visible;
    carriage.root.visible=show;
    gate.group.visible=!g?.floor?.open;
    lamps.visible=!!run&&(r.phase==='warnung'||r.phase==='einfahrt'||r.phase==='ausfahrt'&&r.dir>0);
    hall.visible=!!run&&(r.crossing||r.phase==='schliessen'&&r.dir<0);
    exit.visible=!!run&&r.dir<0&&(r.phase==='ausfahrt'||r.phase==='schliessen'&&r.z===track.second);
    for(const [s,group] of signals){
      group.visible=!!run&&s===r.dir&&['warnung','einfahrt','schliessen','fahrt','ausfahrt'].includes(r.phase);
    }
    spark.group.visible=!!run&&r.flash>0;
    if(spark.group.visible){
      const sign=r.sparkZ>south-3?-1:1;
      spark.group.position.set(X,0,r.sparkZ);spark.group.scale.set(.88,1,sign*Math.max(.22,r.flash*2.65));
    }
    debris.group.visible=!!run&&r.hat?.left>0;
    if(debris.group.visible){
      const {x,y,z,left}=r.hat,t=2.5-left;
      const a=x+(x<X?-1:1)*Math.min(2,t*2.8);
      debris.group.position.set(a,Math.max(ground(0,a,z)+.11,y+2.9*t-7*t*t),z);
      debris.group.rotation.y=Math.min(4.5,t*5);
    }
    if(!show)return;
    carriage.root.position.set(X,0,r.z);
    for(const [s,door] of carriage.doors)door.position.z=s*(.49+r.door*.99);
    for(const [s,headlights] of carriage.lamps)headlights.visible=s===r.dir;
    dust.group.visible=r.splash>0;dust.group.position.z=r.stain||0;
  });
}
