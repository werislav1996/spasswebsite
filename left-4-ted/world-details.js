'use strict';
// Gebrauchsspuren und Hinweise aus der letzten Schicht in Ried. Die Teile
// hängen an der vorhandenen Einrichtung oder ausserhalb der Bewegungsfläche.
// Die Bedienfelder selbst sind als feste Körper in world.js erfasst.
L4.details=function details(kit){
  const {map,rand,box:B,oval:O,cyl:C,tube:T,ring,group:G,sign:S,shadow,pool,glow,root,own}=kit;
  const {level,zones,props}=map;
  const sides=[-1,1],pi=Math.PI, iron='#313e46',trim='#9ca6a0',paper='#d3c7ac',red='#a73225',
    wood='#70432c',gold='#cea043',black='#141c20',lamp='!#ffd098',cyan='!#8bffe7';
  const campaigns=['RIED · ERSATZVERKEHR','REGIONALSPITAL RIED','BERGBAHN EICHENALP'];
  const notes=[
    ['Anna, die Kinder sind','beim Brunnen. Warte','nicht auf mich.  – P.'],
    ['Zwei Plätze sind frei.','Nehmt den Durchgang','hinter der Apotheke.'],
    ['Keine Durchsage mehr.','Im letzten Wagen','ist noch Licht!'],
    ['Wir hören euch.','Haltet den Kanal frei.','Funkgruppe 7'],
    ['Schlüssel steckt.','Bitte holt die Leute','aus dem Supermarkt.'],
    ['Alle Kassen offen.','Wasser im Kühlraum.','Passt auf euch auf.'],
    ['Lifttür blockiert.','Batterien reichen','noch bis vier Uhr.'],
    ['Wenn ihr uns hört,','gebt Lichtzeichen.','Flugwache 03'],
    ['Zimmer 12 ist leer.','Wir sind schon unten','am alten Sägewerk.'],
    ['Nicht über das Eis!','Der Steg hält noch.','Sepp'],
    ['Bei der roten Nische','nach links. Ruft leise,','wir warten dort.'],
    ['Letzte Bergfahrt leer.','Ihr könnt den Motor','von oben starten.']
  ];
  function placard(){
    const c=document.createElement('canvas');c.width=512;c.height=648;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#dfd3b0';ctx.fillRect(0,0,512,648);
    ctx.fillStyle='#813a32';ctx.fillRect(0,0,512,85);
    ctx.fillStyle='#eee8cc';ctx.font='bold 31px Arial';ctx.fillText(campaigns[level>>2],24,53,460);
    ctx.fillStyle='#302e27';ctx.font='bold 46px Arial';ctx.fillText('Sammelstelle '+(level+11),22,143,460);
    ctx.save();ctx.beginPath();ctx.rect(23,170,465,220);ctx.clip();
    ctx.fillStyle='#c2c4ae';ctx.fillRect(23,170,465,220);
    for(let i=0;i<90;i++){
      ctx.fillStyle=rand()<.75?'#62695c66':'#f6eed4';
      ctx.fillRect(rand()*490,rand()*220+170,15+rand()*36,8+rand()*17);
    }
    ctx.beginPath();ctx.moveTo(-2,281);ctx.bezierCurveTo(111,219,161,384,271,340);ctx.bezierCurveTo(391,308,303,223,520,249);
    ctx.strokeStyle='#467881';ctx.lineWidth=22;ctx.stroke();
    ctx.beginPath();ctx.moveTo(44,391);ctx.lineTo(151,263);ctx.lineTo(318,286);ctx.lineTo(373,197);ctx.lineWidth=10;ctx.strokeStyle='#aa2b21';ctx.stroke();
    ctx.beginPath();ctx.arc(371,201,28,0,pi*2);ctx.stroke();ctx.restore();
    ctx.translate(21,477);ctx.rotate(-.058);ctx.font='italic bold 37px Georgia';ctx.fillStyle='#283334';
    notes[level].forEach((s,i)=>ctx.fillText(s,3,i*53,466));
    ctx.setTransform(1,0,0,1,0,0);
    for(let j=0;j<3800;j++){ctx.fillStyle=j%2?'#412a1b18':'#fff1c81c';ctx.fillRect(rand()*512,rand()*648,rand()*7,rand()*3);}
    ctx.fillStyle='#583d2830';ctx.fillRect(0,322,512,4);ctx.fillRect(256,0,3,648);
    const texture=own(new THREE.CanvasTexture(c));texture.colorSpace=THREE.SRGBColorSpace;
    const sheet=own(new THREE.PlaneGeometry(1.09,1.38));
    const ink=own(new THREE.MeshLambertMaterial({map:texture,emissive:0x17140f}));
    const plane=new THREE.Mesh(sheet,ink);
    const room=zones.find(q=>q.kind==='safe');
    if(room)plane.position.set(room.x,room.y+1.35,room.back+.28);
    else{
      const q=zones[0];plane.position.set(q.left+.25,q.y+1.52,q.front-3.3);plane.rotation.y=pi*.5;
    }
    plane.rotateZ(-.045);root.add(plane);
  }
  placard();
  function pendant(x,y,z,high){
    T([x,y+high,z],[x,y+2.41,z],.016,black);
    C(x,y+2.44,z,.265,.27,'#a65b34','y','taper');
    C(x,y+2.315,z,.26,.035,lamp);
    O(x,y+2.25,z,.13,.15,.13,lamp);
    glow(x,y+2.21,z,1.78,'#ffb760',0,.6);pool(x,z,2.84,'#fca15b',.81);
  }
  function control(x,y,z,bg,txt){
    B(x,y,z,1.72,.94,.145,bg);B(x,y,z+.085,1.57,.79,.09,black);
    for(let j=0;j<7;j++){
      const a=j*.18-.58;
      B(x+a,y-.14,z+.15,.124,.094,.027,j%4===0?red:trim);
      C(x+a,y-.28,z+.15,.03,.042,j===5?lamp:cyan,'z');
    }
    S(x,y+.16,z+.16,1.36,.25,txt,black,'#75fbb6');
  }
  function drift(x,y,z,s,phase){
    // Der hohe Teil der Wehe liegt an der Begrenzung, die Zunge im Weg ist
    // so flach wie eine Stufe. Die begehbare Fläche wird nicht verkleinert.
    const r=.5+.5*Math.sin(phase*4.12);
    O(x,y-.09,z,1.5+r,.58+r*.51,3.7+r,'#adcadc',.19*s,-.09,.12*s);
    O(x-s*.56,y-.088,z+.64,1.65+r*.95,.38,2.71,'#ccdce3',-.31*s);
    O(x-s*.27,y+.13,z-.32,1.19+r*.6,.23+r*.32,2.33,'#d7e5eb',-.09*s,.14);
  }
  for(const q of zones){
    const {x,y,z,w,d,kind:k,front,back,left,right}=q;
    if(level>=8&&!q.inside&&!q.rise&&k!=='bridge'){
      for(const side of sides){
        const edge=x+side*(w*.5+(q.wing?.dir===side?q.wing.w:0));
        for(let j=1.88;j<d-1;j+=3.25){
          drift(edge-side*.22,y,front-j,side,j+q.num);
          if((j+q.num)%9<3.12){
            B(edge-side*.17,y+1.03,front-j,.077,2.06,.077,red);
            for(let i=0;i<3;i++)B(edge-side*.17,y+1.2+i*.29,front-j,.082,.12,.082,i===2?lamp:paper);
          }
        }
      }
      if(k==='forest'||k==='woods'||k==='blizzard'||k==='portal'){
        // Zweite Waldkante als schmale Silhouetten hinter den nahen Fichten.
        for(const side of sides)for(let j=0;j<15;j++){
          const u=x+side*(w*.5+4.5+j%4*1.36),v=front-d*(j+.5)/15;
          const height=6.7+Math.sin(j*1.47+side)*2.6+(j%3);
          C(u,y+height*.4,v,1.34+(j%4)*.27,height*1.39,j%2?'#11232f':'#182e38','y','cone');
        }
      }
    }
    if(k==='ticket'){
      // Die Bergstation hat einen Fahrplan aus Emaille und eine Holzbinderdecke.
      for(let j=2;j<d;j+=4.1){
        const a=front-j;
        B(x,y+4.75,a,w,.39,.32,wood);
        for(const s of sides){
          T([x+s*w*.48,y+3,a],[x+s*w*.32,y+4.67,a],.16,wood);
          B(x+s*w*.44,y+4.71,a,.29,.51,.38,iron);
        }
      }
      G(x,y,front-9,0,()=>{
        B(0,3.51,0,6.3,1.62,.26,'#4c3122');
        for(const a of sides)C(a*2.27,4.59,0,.034,1.89,black);
        S(0,3.77,.145,5.96,.79,'EICHENALP   2146 m','#174943');
        S(0,3.11,.154,5.66,.46,'TALFAHRT   /   BETRIEB EINGESTELLT','#752921');
        for(let j=-2;j<=2;j++)B(j*1.07,2.88,.15,.078,.1,.053,trim);
      });
      for(const s of sides)for(let i=0;i<4;i++){
        const u=x+s*(w*.5-1.3-i*.26);
        B(u,y+1,back+.64,.14,2.1,.11,i%2?red:gold,0,.23,s*.09);
        B(u,y+.94,back+.7,.16,.26,.15,black);
      }
    }
    if(k==='carriage'){
      for(const s of sides){
        // Am Alarmfeld lässt die Gepäckablage das Drehlicht frei.
        const u=x+s*1.88,gap=map.sensor&&s<0?2.54:0;
        B(u,y+2.17,z-gap/2,.86,.1,d-.3-gap,iron);
        for(let j=1;j<d-2;j+=2.7){
          if(j<gap)continue;
          B(u,y+2.45,front-j,.78,.42,.93,j%3>1.5?red:wood);
          for(const a of sides)B(u,y+2.46,front-j+a*.32,.8,.45,.059,black);
          C(u-s*.42,y+2.36,front-j-1.25,.035,.87,trim);
        }
      }
      B(x,y+2.41,back+1.65,2.7,.49,.3,black);
      S(x,y+2.41,back+1.82,2.51,.36,'NÄCHSTER HALT    – – –',black,'#ffa341');
    }
    if(k==='ward'||k==='theatre'||k==='reception'){
      for(const side of sides){
        // Leuchtende Notversorgung am Wandkanal, auch bei ausgeschalteter
        // Deckenreihe. Die Lichtstreifen wechseln auf die jeweils freie Seite.
        const u=x+side*(w*.5+(q.wing?.dir===side?q.wing.w:0)-.13);
        for(let j=0;j<d-1;j+=5.5){
          const v=front-j-2.44,dark=(Math.floor(j/5.5)+(side>0?1:0))%3===0;
          B(u,y+2.96,v,.16,.24,4.82,iron);
          B(u-side*.098,y+2.97,v,.059,.075,4.69,dark?'!#f8392e':'!#8adae2');
          if(dark){
            glow(u-side*.21,y+2.97,v,2.2,'#ff4a2d',3,.52);
            pool(u-side*.83,v,4.2,'#fa351e',.68);
          }
        }
      }
      for(const s of sides){
        const n=k==='ward'?3:1;
        for(let i=0;i<n;i++){
          const u=x+(k==='ward'?4.68:6.74)*s,b=front-(k==='ward'?3.55+i*7:d-.32);
          B(u,y+1.59,b,.93,.57,.11,iron);B(u,y+1.62,b+.07,.81,.43,.03,black);
          for(let j=0;j<13;j++)T([u-.38+j*.059,y+1.62+Math.sin(j*2.6)*(j===4?.17:.028),b+.09],
             [u-.38+(j+1)*.059,y+1.62+Math.sin((j+1)*2.6)*(j===3?.17:.028),b+.09],.012,cyan);
          if(k==='ward'){
            S(u,y+2.67,b,.95,.38,'B  0'+(2*i+(s===1?1:2)),'#236458');
            const end=x+s*8.8;
            T([end,y+3.21,b],[end-s*5.25,y+3.21,b],.037,trim);
            for(let j=0;j<9;j++)B(end-s*j*.16,y+1.85,b+.17,.195,2.52,.07,j%2?'#77aba8':'#9cc8bb',j%2?.46:-.46);
          }
        }
      }
      if(k==='reception'){
        S(x-4.31,y+2.77,front-8.91,5.3,.69,'NOTFALL   /   TRIAGE','#8c322c');
        for(const a of sides)B(x-4.31+a*2.52,y+3.23,front-8.92,.048,.94,.045,iron);
        for(let j=0;j<17;j++)B(x-4+rand()*3,y+1.07+j*.001,front-8.8,.21,.006,.295,j%6?paper:red,rand()*2);
      }
    }
    if(k==='tunnel'||k==='wrecks'||k==='utility'){
      for(let j=1;j<d-2;j+=4){
        for(const s of sides){
          const u=x+s*(w*.5-.23);
          C(u,y+.86,front-j,.078,3.96,'#8d2623','z');
          for(let i=0;i<4;i++)B(u-s*.04,y+.84,front-j-i,.12,.22,.079,trim);
          if(j%8===1)G(u-s*.11,y,front-j-1.2,-s*pi/2,()=>{
            S(0,2.33,0,2.33,.51,k==='utility'?'LUFT   /   WEST':(s===1?'←   SOS   ':'SOS   →   ')+(113-j)+' m','#144933','#bce7ce');
            B(0,2.68,0,1.52,.081,.11,'!#71c9ae');
            for(const a of sides)B(a*1.14,1.18,.02,.079,1.6,.094,'#c4b084');
            pool(0,.48,3.7,'#5f9bc3',.53);
          });
        }
      }
    }
    if(k==='mill'){
      // Auslauf des Sägegatters. Der Zahnkranz liegt zwischen den Rollen.
      G(x+3,y+1.31,front-12,.51,()=>{
        C(0,0,0,.97,.103,trim,'x');C(.08,0,0,.26,.22,iron,'x');
        for(let j=0;j<28;j++)B(0,Math.sin(j*pi/14)*.996,Math.cos(j*pi/14)*.996,.09,.115,.16,trim,0,-j*pi/14+.6);
      });
      for(let i=0;i<5;i++)B(x+2.36+i*.35,y+1.49,front-16,.32,.18,5.65,i%2?'#c1975c':'#bd8f54');
      B(x,y+5.88,z,w,.45,1.8,gold);B(x,y+5.61,z,w,.23,.94,iron);
      for(let j=0;j<12;j++)B(x-8+j*1.3,y+5.9,z+.93,.51,.45,.06,iron,0,0,.51);
      C(x+1,y+4.78,z,.062,1.6,black);ring(x+1,y+3.78,z,.32,gold,'z');
      S(x-2,y+5.91,z+.997,4.5,.54,'SÄGEREI   RIEDBACH',iron);
      for(let i=0;i<240;i++)B(x+1.52+rand()*2.47,y+.024,front-10-rand()*9,.023,.033,.03+rand()*.12,'#c49a63',rand()*pi);
      pool(x+2,z,7,'#dc8835',.91);
    }
    if(['works','generator','pipes','winch','service','storage'].includes(k)){
      const h=['works','winch'].includes(k)?5.81:3.06;
      for(const side of sides){
        const u=x+side*(w*.5-1);
        for(let j=0;j<3;j++){
          const a=u-side*j*.34;
          C(a,y+h-.25,z,.13,d,j===0?gold:j===1?'#237070':iron,'z');
          for(let i=1;i<d;i+=3.6)C(a,y+h-.25,front-i,.176,.13,trim,'z');
        }
        for(let j=2;j<d;j+=5.1)B(u-side*.31,y+h-.42,front-j,1.68,.096,.1,black);
      }
      if(k==='works'){
        B(x,y+4.37,z,w,.21,2.1,iron);
        for(let i=0;i<w;i+=1.45)B(left+i,y+4.95,z+1,.065,1.13,.06,gold);
        for(let j=0;j<2;j++)B(x,y+5.51-j*.59,z+1,w,.066,.063,gold);
        S(x,y+4.38,z+1.1,4,.63,k==='works'?'STELLWERK  WEST':'GEGENGEWICHT',black);
      }
    }
    if(k==='inn'||k==='lounge'){
      for(let j=1.2;j<d;j+=2.95)B(x,y+3.47,front-j,w,.31,.25,'#583722');
      for(const s of sides)for(let j=1.51;j<d;j+=2.94){
        const u=x+s*(w*.5-.32);
        B(u,y+.52,front-j,.39,1.06,2.93,wood);
        for(let i=0;i<10;i++)B(u-s*.23,y+.51,front-j-i*.29,.08,1.05,.035,'#9b643c');
      }
      if(k==='inn'){
        B(x-4,y+2.61,front-8,5.74,.47,.24,wood);
        S(x-4,y+2.62,front-7.85,5.39,.41,'HOTEL  EDELWEISS',wood,'#fff3ba');
        for(const a of sides)C(x-4+a*2.48,y+3.17,front-8,.03,.94,iron);
        for(let j=0;j<9;j++)C(x-6.2+j*.5,y+1.15,front-7.9,.064,.11,gold);
      }
    }
    if(k==='garage'||k==='deck'){
      for(let j=0;j<3;j++){
        B(x,y+2.65,front-5-j*8,3.6,.54,.21,'#26384b');
        S(x,y+2.65,front-4.88-j*8,3.44,.45,['P   /   02','AUSFAHRT  →','TREPPENHAUS'][j],'#1d466c');
      }
    }
    if(k==='fashion'||k==='mall'||k==='grocery'){
      for(const s of sides){
        const u=x+s*w*.32;
        const tall=k==='mall',high=tall?7.6:k==='fashion'?3.67:5.37;
        const col=s===1?'#9f311d':'#234a51';
        if(k==='fashion'){
          B(u,y+2.96,front-7.85,3.4,1.12,.11,col);
          S(u,y+2.96,front-7.78,3.22,.96,s===1?'– 50 %':'RÄUMUNG',col);
          continue;
        }
        B(u,y+high-1.41,front-7.25,2.54,2.98,.085,col);
        for(let i=0;i<6;i++)B(u-.96+i*.39,y+high-2.61,front-7.2,.11,.32,.027,paper,0,0,-.35);
        S(u,y+high-1.03,front-7.18,2.34,.56,k==='mall'?'ATRIUM':k==='fashion'?'MODE':'FRISCH',col);
        S(u,y+high-1.86,front-7.17,2.35,.84,tall?'20 JAHRE':k==='grocery'?'AB  1.95':'– 50 %',col);
      }
    }
  }
  for(const p of props){
    const {x,y,z,kind:k,angle:a,w,d,h}=p;
    if(level>=8&&!map.indoor(x,z)){
      if(k==='tree'||k==='stone')drift(x,y,z,x>map.zoneAt(x,z).x?1:-1,p.index);
      if(k==='car')G(x,y,z,a,()=>{
        const long=h>2.8,van=h>2&&!long;
        B(0,h+(long||van?.097:.086),-.23,long?2.45:van?2.1:1.56,.089,long?7.9:van?5.21:2.31,'#c5d9e3');
        for(let i=0;i<9;i++)B((i-4)*(long?.282:.17),h+.027,long?3.73:van?2.5:.91,
          long?.27:.161,.19,.21,'#95b7c9',0,.09,i*.019);
      });
    }
    if(k==='table'){
      if(['flat','diner','lounge'].includes(map.zoneAt(x,z).kind))continue;
      if(map.zoneAt(x,z).inside)pendant(x,y,z,3.62);
      G(x,y,z,a,()=>{
        for(const j of sides){
          B(j*.48,.864,.28,.22,.023,.13,paper,j*.14);
          for(let f=0;f<2;f++)B(j*.48+(f?.29:-.29),.868,0,.018,.01,.31,trim,j*.07);
          O(j*.49,.915,0,.21,.095,.15,'#bb7738');
        }
      });
    }
    if(k==='machine'&&!['works','generator','pipes','winch'].includes(map.zoneAt(x,z).kind))G(x,y,z,a,()=>{
      control(0,1.53,-d/2-.07,iron,'ANLAGE '+(p.index%10+1));
      for(const side of sides)for(let j=-1;j<=1;j++){
        B(side*w*.48,h*.46,d*j*.29,.19,h*.83,d*.24,side===1?iron:'#5f716b');
        B(side*w*.52,1.31,d*j*.29,.088,.26,.052,paper);
      }
    });
    if(k==='case'){
      for(const j of sides)C(x+j*.18,y+1.12,z,.022,.52,trim);
      B(x,y+1.41,z,.44,.06,.08,black);
      B(x+.1,y+.69,z+.24,.13,.24,.014,paper,0,0,-.37);
    }
    if(k==='bench'&&p.index%3===0)G(x,y,z,a,()=>{
      B(.46,.71,.04,.63,.36,.36,'#826151',.17);
      for(const j of sides)B(.46+j*.2,.71,.04,.055,.39,.39,iron,.17);
      B(-.34,.609,.21,.38,.017,.42,paper,-.41);
    });
    if(k==='pillar'&&map.zoneAt(x,z).kind==='garage'){
      B(x,y+1.87,z,w+.04,.87,d+.04,'#174977');
      S(x,y+1.88,z+d/2+.038,w*.94,.51,'B'+p.index%10,'#174977');
    }
  }
  L4.placeDetails(kit);
  if(map.cache)L4.equipment(kit);
};

// Feineinrichtung auf den im Grundriss erfassten Standflächen. Die Objektmitte
// liegt jeweils auf dem Ursprung, die offene Front zeigt zum lokalen +Z.
L4.placeDetails=function({map,box:B,oval:O,cyl:C,tube:T,ring,group:G,sign:S,shadow,pool,glow,
                         moving,options,panel,practical}){
  const pi=Math.PI,Q=pi/2,sides=[-1,1];
  const ink='#131c22',iron='#33434a',green='#225a54',mint='#8baea1',rust='#9a472e',
    enamel='#ced3bd',brass='#b88744',silver='#98a4a0',yellow='#dd992d',red='#ad3128',
    wine='#792e2c',wood='#835438',oak='#bf8c58',walnut='#4d3026',paper='#e2d5ad',
    aqua='!#60ffda',amber='!#ffb739',warm='!#ffe7a0',ice='!#98eaff',alarm='!#ff542e';
  const grit=i=>(.5+.5*Math.sin(i*129.816+Math.sin(i*8.29)*17));
  const hang=(x,y,z,h)=>C(x,(h+y)/2,z,.017,h-y,iron);
  function stripe(x,y,z,w,h,d,paint=yellow){
    B(x,y,z,w,h,d,paint);
    for(let i=-w*.5+.15;i<w*.5-.08;i+=.29)B(x+i,y,z+d/2+.008,.114,h*1.08,.021,ink,0,0,-.43);
  }
  function frame(x,y,z,w,h,t,c){
    for(const s of sides){
      B(x+s*(w-t)/2,y,z,t,h,.064,c);
      B(x,y+s*(h-t)/2,z,w-t*2,t,.064,c);
    }
  }
  function stains(cx,cz,w,d,n,base=.013){
    for(let i=1;i<=n;i++){
      const u=cx+w*(grit(i*4)-.5),v=cz+d*(grit(i*4+1)-.5);
      B(u,base+i*.00006,v,.014+.044*grit(i*4+2),.004,.09+.24*grit(i*4+3),i%3?iron:walnut,grit(i)*.61);
    }
  }
  function sheet(g,bg){
    g.fillStyle=bg;g.fillRect(0,0,1024,512);
    for(let i=0;i<3200;i++){
      g.fillStyle=i%3?'#fffaf010':'#19101422';
      g.fillRect(grit(i+3)*1024,grit(i+2)*512,1+grit(i)*8,1+grit(i+1)*3);
    }
  }
  function text(g,t,x,y,size,c,family='Arial'){
    g.fillStyle=c;g.font='bold '+size+'px '+family;g.fillText(t,x,y);
  }
  function track(g){
    sheet(g,'#0c2026');
    g.strokeStyle='#35555b';g.lineWidth=1;
    for(let x=0;x<1024;x+=32)g.strokeRect(x,0,32,512);
    for(let y=0;y<512;y+=32)g.strokeRect(0,y,1024,32);
    text(g,'RIED   /   WEST',32,55,32,'#f4eabf');
    text(g,'GLEISFELD   06–09',386,53,23,'#90afad');
    text(g,'23.47',841,56,43,'#ffca68','monospace');
    g.lineJoin='round';g.lineCap='round';
    const line=(c,pts)=>{
      g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);
      g.strokeStyle=c;g.lineWidth=7;g.shadowBlur=14;g.shadowColor=c;g.stroke();g.shadowBlur=0;
    };
    for(let i=0;i<4;i++){
      const y=128+i*77;
      line('#70959c',[[145,y],[883,y]]);
      text(g,'0'+(6+i),42,y+8,28,i===1?'#ffbb41':'#c4d8cc','monospace');
      for(let j=0;j<5;j++){
        const x=213+j*137;
        g.fillStyle='#253939';g.fillRect(x-15,y-8,30,16);
        g.fillStyle=j===i?'#ff533d':'#d3dcbe';g.fillRect(x-8,y-3,16,6);
      }
    }
    line('#f28c54',[[21,283],[99,283],[171,205],[760,205],[838,283],[1006,283]]);
    line('#7fffdc',[[17,359],[104,359],[175,282],[435,282],[516,359],[870,359]]);
    line('#a2d8eb',[[251,205],[328,128],[584,128],[661,205]]);
    line('#ecbd65',[[593,282],[674,205],[802,205],[888,128],[990,128]]);
    for(const [x,y,c] of [[171,205,alarm],[435,282,aqua],[516,359,aqua],[674,205,amber],[802,205,alarm],[888,128,amber]]){
      g.beginPath();g.arc(x,y,11,0,2*pi);g.fillStyle=c.slice(1);g.strokeStyle=ink;g.lineWidth=3;g.fill();g.stroke();
    }
    text(g,'W 12',174,182,17,'#f7d8a0');text(g,'W 17',696,178,17,'#f7d8a0');
    g.fillStyle='#294349';g.fillRect(24,410,976,74);
    text(g,'712',45,459,33,'#fcd274','monospace');text(g,'AUSFAHRT GESPERRT',169,456,26,'#ffb5a4');
    text(g,'STRECKE SÜD',712,455,24,'#bbdfcb');
  }
  function dispatch(w,d,h,id){
    B(0,h*.49,0,w-.072,h*.96,d-.092,green);
    B(0,.132,0,w,.26,d,ink);
    B(0,h-.056,0,w,.112,d,iron);
    for(let i=0;i<4;i++)G(0,0,0,i*Q,()=>{
      const b=i%2?d:w,r=(i%2?w:d)*.5;
      frame(0,h*.687,r-.012,b-.091,h*.55,.055,ink);
      if(i%2===0&&id===2)panel(0,h*.687,r+.027,b-.212,h*.55-.117,track,0,true);
      else if(i===1&&id===1||i===3&&id===2)panel(0,h*.687,r+.027,b-.212,h*.55-.117,dispatchTime,0,true);
      else{
        B(0,h*.687,r-.007,b-.19,h*.55-.112,.03,'#526d6c');
        for(let n=-1;n<=1;n++){
          const u=n*(b-.391)*.309;
          B(u,h*.69,r+.019,(b-.546)*.304,h*.43,.028,iron);
          C(u,h*.78,r+.046,.216,.052,ink,'z');C(u,h*.78,r+.077,.18,.026,enamel,'z');
          B(u,h*.8,r+.095,.019,.185,.009,wine,0,0,n*.72+.17);
          for(let k=0;k<3;k++)B(u,h*.538+k*.119,r+.058,.377,.044,.027,k===n+1?amber:ink);
        }
      }
      B(0,h*.409,r+.014,b-.03,.097,.099,silver);
      B(0,h*.336,r+.011,b-.131,.236,.079,ink);
      for(let j=0;j<11;j++){
        const x=(j-5)*(b-.38)/10;
        C(x,h*.342,r+.067,.044,.037,j%4?j%3?enamel:aqua:alarm,'z');
        B(x,h*.287,r+.056,.096,.016,.02,silver);
      }
      for(const s of sides){
        B(s*(b*.5-.12),h*.184,r,.022,.36,.013,iron);
        B(s*.095,h*.2,r+.018,.044,.142,.037,silver);
      }
    });
    shadow(0,0,w+.04,d+.04,0,.82);
    pool(0,d/2+.35,3.34,'#4cdcae',.68);
    glow(0,h*.62,d/2+.071,2.05,'#73facc',0,.24);
  }
  function switchroom(q){
    const works=q.kind==='works',w=works?7.51:6.72;
    const x=works?q.x+3:q.left+.21,z=works?q.back+.34:q.z-1;
    G(x,q.y,z,works?0:Q,()=>{
      const h=works?4.56:1.87,b=works?1.93:2.33;
      B(0,h,0,w+.28,b+.24,.19,ink);
      panel(0,h,.112,w,b,track,0,true);
      frame(0,h,.119,w+.13,b+.13,.058,silver);
      for(let j=-1;j<=1;j++){
        B(j*w*.322,h+b*.5+.14,.121,w*.286,.069,.18,ice);
        glow(j*w*.322,h+.02,.182,2.14,'#55e6d0',0,.23);
      }
      pool(0,.93,4.8,'#40b595',.65,1.39);
      practical(0,h-.33,.84,'#56ffdb',10.8,7.8);
    });
    practical(q.x+q.w*.32,q.y+2.68,q.back+7.91,'#ffa563',12,6.6);
    G(q.x,q.y,q.front,0,()=>{
      for(const s of sides)for(let j=2.6;j<q.d-1;j+=2.7){
        B(s*1.12,.019,-j,.077,.009,2.17,'#977852');
        B(s*1.19,.019,-j,.041,.009,2.17,ink);
      }
      if(works){
        for(let j=0;j<4;j++){
          B(-q.w/2+.09,2.42,-8.6-j*.93,.18,3.42,.812,iron);
          B(-q.w/2+.19,2.54,-8.6-j*.93,.046,2.87,.752,'#274747');
          for(let n=0;n<8;n++)B(-q.w/2+.23,1.41+n*.33,-8.6-j*.93,.049,.053,.54,n===j?amber:mint);
        }
      }
    });
  }
  // Diesel im gekapselten Fundament mit Schutzgitter, Schwingungsdämpfern,
  // Leitungen für Vor- und Rücklauf und eigener Einspeiseanzeige.
  function genset(w,d,h,id){
    const box='#2c6f73';
    B(0,.194,0,w,.388,d,iron);
    B(0,h*.53,0,w-.343,h-.43,d-.413,'#1f3033');
    B(0,h-.09,0,w,.176,d,box);
    for(const side of sides)for(const t of sides){
      B(side*(w/2-.062),h*.5,t*(d/2-.063),.117,h,.116,box);
      B(side*(w/2-.064),.553,t*(d/2-.064),.131,.105,.128,yellow);
    }
    for(const s of sides)G(0,0,0,s===1?0:pi,()=>{
      const z=d*.5;
      stripe(0,.281,z-.026,w-.21,.128,.033);
      B(0,h-.302,z-.072,w-.21,.303,.105,box);
      S(0,h-.286,z-.008,w-.41,.248,'NEA   0'+id+'   /   630 kVA',ink,'#f1e9d2');
      for(let j=0;j<6;j++){
        const x=(j-2.5)*(w-.53)/6;
        C(x,1.163,z-.128,.127,1.1,j%2?'#99734c':'#806046');
        C(x,1.683,z-.122,.158,.139,silver);
        T([x,1.74,z-.122],[x+.13,1.927,z-.071],.037,j%2?red:yellow);
      }
      for(let j=1;j<=15;j++)B(-w/2+.115+(w-.23)*j/16,1.225,z-.007,.026,1.68,.031,'#617074');
      for(let j=0;j<6;j++)B(0,.514+j*.282,z+.009,w-.216,.02,.025,iron);
      const u=w*.233;
      B(u,1.279,z+.025,.71,.762,.075,'#e1d9bb');
      B(u,1.353,z+.067,.608,.43,.041,ink);
      for(let j=0;j<7;j++)B(u+(j-3)*.074,1.3,z+.097,.046,.13+grit(j)*.14,.018,j===6?amber:aqua);
      C(u-.18,1.02,z+.096,.068,.068,red,'z');
      B(u+.092,1.02,z+.084,.196,.058,.042,amber);
      G(w*.5,0,0,Q,()=>{
        B(0,1.31,-.04,d-.234,1.819,.143,box);
        for(let j=0;j<11;j++)B(-d*.194,.653+j*.123,.045,d*.39,.087,.062,ink,0,.21);
        B(d*.208,1.27,.047,d*.308,1.34,.04,'#c1bda2');
        frame(d*.208,1.27,.073,d*.308,1.34,.054,iron);
        C(d*.208,1.45,.13,.215,.081,ink,'z');C(d*.208,1.45,.18,.186,.032,enamel,'z');
        B(d*.208,1.49,.207,.014,.183,.012,red,0,0,-.66);
        S(d*.208,.967,.099,.76,.204,'400 V',yellow,ink);
      });
    });
    C(0,h+.14,0,.139,d-.29,iron,'z');
    for(const t of sides)C(0,h+.14,t*d*.29,.168,.097,silver,'z');
    pool(0,d*.57,3.66,'#ffa454',.48);
    shadow(0,0,w,d,0,.83);
  }
  function plant(q){
    G(q.x,q.y,q.front,0,()=>{
      for(const s of sides){
        const x=s*(q.w/2-.23);
        for(let j=0;j<5;j++){
          G(x,0,-8.12-j*2.18,-s*Q,()=>{
            B(0,1.466,0,2.087,2.93,.2,'#225654');
            B(0,1.62,.122,1.88,2.27,.064,'#829e94');
            for(let i=0;i<8;i++){
              B(-.395,1.027+i*.151,.174,.797,.117,.068,iron);
              B(-.63,1.027+i*.151,.222,.067,.052,.035,(i+j)%4?aqua:alarm);
            }
            B(.618,1.439,.181,.051,.671,.109,ink);
            B(.388,1.807,.195,.377,.404,.035,yellow);
            B(.388,1.807,.222,.044,.217,.026,ink,0,0,-.49);
            S(-.256,2.39,.189,1.07,.221,'USV  '+(1+j),'#225654');
          });
        }
        for(let i=0;i<3;i++){
          const x0=s*(1.16+i*.336);
          C(x0,3.367,-q.d*.5,.098,q.d-1,i?i===1?red:iron:yellow,'z');
          for(let j=2;j<q.d;j+=2.69)C(x0,3.367,-j,.125,.093,'#7b9697','z');
        }
      }
      // Der Einspeisepunkt ist eingezäunt. Die Gitter stehen innerhalb der
      // vorhandenen Motoren, der Durchgang unter der Kabelbrücke bleibt frei.
      B(-3.43,2.959,-10.94,3.876,.519,.17,ink);
      S(-3.43,2.959,-10.841,3.76,.467,'NOTSTROM    /    OP  03','#953832');
      for(const x of [-5.12,-1.76])hang(x,3.19,-10.95,3.77);
      for(const s of sides){
        const x=-3.4+s*1.728;
        for(let i=0;i<7;i++)B(x,.017,-10.36-i*.86,.143,.011,.61,yellow);
      }
      for(let i=0;i<16;i++)B(-5.14+i*.225,.018,-10.489,.111,.01,.246,yellow,.47);
      for(let j=0;j<4;j++){
        const x=-4.769+j*.905;
        B(x,2.62,-11.135,.852,.067,.15,j===2?alarm:amber);
      }
      practical(-3.44,2.61,-10.14,'#ff8b39',14,6.7);
      practical(4.9,2.69,-15.9,'#36fff4',23,10);
      glow(-3.34,2.62,-10.941,2.68,'#ff3520',2,.52);
      pool(-3.39,-10.14,5,'#fe662c',.81);
      pool(6.5,-16.5,7.3,'#3bcdbc',.76);
      stains(-3.16,-10,3.61,1.4,21);
    });
  }
  function cableRoom(q){
    const p=map.props.find(p=>p.kind==='winch'&&map.zoneAt(p.x,p.z)===q);
    if(!p)return;
    const {x,y,z,w,d}=p,a=.913,c=4.33;
    G(x,y,z,0,()=>{
      B(0,.38,0,w,.76,d,iron);B(0,1.12,0,w-.09,.81,d-.1,'#934422');
      B(0,2.36,0,w-.22,1.73,d-.25,'#394e5a');
      for(let i=0;i<4;i++)G(0,0,0,i*Q,()=>{
        stripe(0,.669,d*.5-.014,w-.08,.21,.07);
        for(let j=-3;j<=3;j++){
          B(j*.799,1.983,d*.5-.077,.724,2.339,.085,'#364651');
          B(j*.799,1.952,d*.5-.024,.563,1.977,.05,'#1b2c38');
          for(let k=0;k<8;k++)B(j*.799,1.167+k*.222,d*.5+.015,.56,.113,.082,'#4e6167',0,.38);
          B(j*.799,2.75,d*.5+.042,.35,.03,.037,j%2?amber:enamel);
        }
      });
      shadow(0,0,w,d,0,.93);
      practical(3.63,4.87,1.24,'#ff9051',34,11.5);
      practical(-.4,3.61,-4.21,'#66d7ff',23,9);
      pool(2.61,1.12,6.7,'#ff742a',.92);
      pool(-1.2,-3.48,5.28,'#49aaf0',.77);
    });
    G(x,y,z,a,()=>{
      C(0,c,.58,.34,4.95,iron,'z');
      for(const s of sides){
        T([s*1.26,3.12,-.79],[0,c,-.79],.17,rust);
        T([s*1.26,3.12,-.79],[s*1.26,3.26,1.77],.135,silver);
        for(let n=0;n<2;n++){
          const height=c+s*(2.76+n*.13);
          C(-1.26,height,1.37+n*.089,.058,8.4,ink,'x');
        }
      }
      for(let i=-2;i<=2;i++)B(i*.88,3.25,-1.39,.52,.26,1.6,yellow);
      for(const i of sides)glow(i*2.27,3.16,1.959,1.5,'#ff8a2f',0,.52);
    });
    // Separater Knoten mit der Achse im Mittelpunkt. Ausschliesslich die
    // Stellung des Antriebs und die replizierte Spielzeit treiben das Rad an.
    const wheel=moving(()=>{
      for(let i=0;i<48;i++){
        const turn=2*pi*i/48,X=Math.cos(turn),Y=Math.sin(turn);
        for(const t of sides){
          B(2.84*X,2.84*Y,t*.186,.243,.391,.123,i%8===0?enamel:'#ca4b29',0,0,turn);
          B(2.68*X,2.68*Y,t*.18,.052,.392,.148,brass,0,0,turn);
        }
        B(2.843*X,2.843*Y,0,.204,.396,.312,ink,0,0,turn);
        if(i%4===0){
          B(1.59*X,1.59*Y,0,2.43,.235,.39,'#b84424',0,0,turn);
          B(1.64*X,1.64*Y,.205,2.22,.084,.031,'#ed9a44',0,0,turn);
          B(2.485*X,2.485*Y,0,.419,.474,.45,'#94311d',0,0,turn);
          C(2.472*X,2.472*Y,.237,.078,.08,silver,'z');
          C(.56*X,.56*Y,.374,.067,.092,iron,'z');
        }
      }
      C(0,0,0,.825,.542,'#c34921','z');C(0,0,.298,.713,.132,brass,'z');
      C(0,0,.394,.402,.23,iron,'z');C(0,0,.51,.233,.09,silver,'z');
      B(.0,.132,.561,.083,.271,.027,red);
    },(node,s,t)=>{
      const running=s.stage>0||s.defend>0;
      node.rotation.set(0,a,running&&options.motion!==false?-t*.373:0,'YXZ');
    });
    wheel.name='Seilrad';wheel.position.set(x+Math.sin(a)*1.39,y+c,z+Math.cos(a)*1.39);
    for(let j=3;j<q.d;j+=4.6){
      const v=q.front-j;
      B(q.x,y+7.22,v,q.w,.204,.261,iron);
      for(let i=0;i<9;i++)B(q.left+1.18+i*2.47,y+7.15,v,.17,.695,.21,'#99542f',0,0,.57);
      for(const i of sides)B(q.x+i*6.6,y+7.11,v,4.66,.062,.177,amber);
    }
  }
  function drive(w,d,h){
    B(0,.31,0,w,.62,d,iron);
    B(0,1.43,0,w-.091,1.839,d-.046,'#7e402d');
    B(0,2.371,0,w,.21,d,yellow);
    for(let i=0;i<4;i++)G(0,0,0,i*Q,()=>{
      const b=i%2?d:w,r=(i%2?w:d)/2;
      stripe(0,.454,r-.03,b-.13,.153,.044);
      frame(0,1.468,r-.056,b-.2,1.481,.047,ink);
      for(let j=-2;j<=2;j++)B(j*b*.163,1.41,r-.013,b*.117,1.27,.077,'#a35b35');
      C(0,1.422,r+.024,.566,.142,iron,'z');ring(0,1.422,r+.139,.471,silver);
      B(0,1.424,r+.167,.061,.667,.04,yellow,0,0,.76);
    });
    shadow(0,0,w,d,0,.78);
  }

  // Die wenigen grossen Papiermotive und Wandbilder entstehen im selben
  // Verfahren wie die Aushänge im Schutzraum. Keine externen Texturen.
  function peaks(g){
    const wash=g.createLinearGradient(0,0,0,512);
    wash.addColorStop(0,'#23505e');wash.addColorStop(.76,'#e6a968');wash.addColorStop(1,'#c46345');
    g.fillStyle=wash;g.fillRect(0,0,1024,512);
    g.fillStyle='#ffe2a8';g.beginPath();g.arc(722,163,101,0,pi*2);g.fill();
    for(let layer=0;layer<3;layer++){
      let x=-260;
      while(x<1080){
        const a=140+grit(x+layer)*213;
        const y=35+layer*129+grit(12+x)*123;
        g.beginPath();g.moveTo(x-a,489);g.lineTo(x,y);g.lineTo(x+a,486);g.closePath();
        g.fillStyle=['#62949a','#346274','#203844'][layer];g.fill();
        g.fillStyle=layer?'#8ba7a4':'#e2d4b0';
        g.beginPath();g.moveTo(x,y);g.lineTo(x+a*.57,y+(486-y)*.57);
        g.lineTo(x+a*.21,y+65);g.lineTo(x+18,y+81);g.lineTo(x-18,y+51);g.lineTo(x-a*.27,y+(486-y)*.27);g.fill();
        x+=182;
      }
    }
    g.fillStyle='#172d34';g.fillRect(0,445,1024,67);
    text(g,'E I C H E N A L P',42,491,41,'#f2dcba');text(g,'2 146 m',828,491,34,'#e5ae67');
    g.fillStyle='#ad4029';g.fillRect(576,187,101,76);
    g.fillStyle='#152435';for(let i=0;i<3;i++)g.fillRect(581+i*32,193,26,33);
    g.strokeStyle='#19262b';g.lineWidth=6;g.beginPath();g.moveTo(0,338);g.lineTo(993,8);g.stroke();
    g.fillRect(619,128,10,60);
  }
  function dispatchTime(g){
    sheet(g,'#101b21');
    text(g,'FAHRDIENST',34,69,43,'#ffdd92');
    text(g,'KANAL  07',717,66,35,'#e3eee7');
    g.fillStyle='#324148';g.fillRect(27,93,968,3);
    for(const [i,t] of ['23.35  Bern','23.42  Brig','23.51  Zürich','00.08  Letzte Lok'].entries()){
      const y=157+92*i;
      text(g,t,36,y,38,'#d4e4d9','monospace');
      text(g,'0'+(5+i),574,y,37,'#b8c7b2','monospace');
      text(g,i<3?'AUSFALL':'BEREIT',729,y,37,i<3?'#ff8062':'#61f3c6','monospace');
      g.fillStyle='#2e434d';g.fillRect(28,y+21,965,3);
    }
  }
  function family(g){
    sheet(g,'#dcb985');
    g.lineCap='round';g.lineJoin='round';
    function line(c,...v){
      g.strokeStyle=c;g.lineWidth=12;g.beginPath();
      for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.stroke();
    }
    function circle(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill();}
    for(let i=0;i<8;i++){
      const t=i*pi/4;
      line('#bd741d',788+95*Math.cos(t),109+94*Math.sin(t),788+135*Math.cos(t),109+132*Math.sin(t));
    }
    circle(788,109,73,'#d98719');
    line('#587340',28,403,378,384,692,410,997,378);
    line('#a44131',115,234,298,63,483,231,115,234);
    line('#683e2b',149,235,152,391,451,388,449,241);
    line('#406873',209,267,209,330,275,329,274,269,212,267);
    line('#6c4739',345,388,348,276,401,278,401,387);
    for(let i=0;i<3;i++){
      const x=591+i*116,h=177+i*26;
      circle(x,h,37,'#ad704e');line(i===0?wine:green,x,h+43,x,337,x-25,391);
      line(iron,x,337,x+35,398);line('#51442d',x-47,h+91,x,h+59,x+42,h+96);
    }
    text(g,'bis bald!',567,480,53,'#74423a','Georgia');
  }
  function menu(g){
    sheet(g,'#172d2b');g.strokeStyle='#b4905a';g.lineWidth=5;g.strokeRect(17,17,990,478);
    text(g,'Zum Bären',166,134,107,'#efd9a5','Georgia');
    text(g,'A B E N D K A R T E',88,209,39,'#90c1ac');
    for(const [i,t] of ['Rösti mit Spiegelei','Bratwurst & Zwiebeln','Apfelküchlein'].entries()){
      text(g,t,83,295+70*i,46,'#e7dfc0','Georgia');
      text(g,['19.50','24.00','8.50'][i],786,295+70*i,42,'#e2a660','Georgia');
    }
  }
  function lampAt(x,z,kind,high=3.74){
    const home=kind==='flat',inn=kind==='lounge'||kind==='inn';
    hang(x,2.454,z,high);
    if(home){
      C(x,2.478,z,.368,.29,'#427066','y','taper');
      C(x,2.335,z,.369,.044,brass);
      C(x,2.305,z,.347,.017,warm);
    }else if(inn){
      B(x,2.53,z,.42,.39,.42,'!#ffbd79');
      for(const a of sides)for(const b of sides)B(x+a*.216,2.528,z+b*.216,.046,.462,.046,walnut);
      for(const s of sides)B(x,2.529+s*.221,z,.516,.066,.516,walnut);
    }else{
      C(x,2.513,z,.296,.359,'#79362a','y','taper');
      for(let i=0;i<3;i++)C(x,2.334+i*.062,z,.298-.024*i,.026,brass);
      C(x,2.318,z,.283,.018,warm);
    }
    O(x,2.264,z,.166,.179,.166,warm);
    glow(x,2.229,z,1.65,'#ffb65b',0,.53);
    pool(x,z,3.21,home?'#f5af76':inn?'#cf793d':'#ed8a45',.72);
  }
  function bottle(x,y,z,c,label=paper){
    C(x,y+.105,z,.054,.21,c);
    C(x,y+.229,z,.054,.061,c,'y','taper');
    C(x,y+.289,z,.025,.092,c);
    C(x,y+.325,z,.028,.026,brass);
    C(x,y+.119,z,.055,.086,label);
  }
  function bag(x,y,z,a,c,scale=1){
    G(x,y,z,a,()=>{
      const w=.746*scale,h=.444*scale,d=.377*scale;
      B(0,h*.51,0,w,h*.816,d,c);
      O(0,h*.844,0,w*1.02,h*.382,d,c);
      for(const s of sides){
        B(s*w*.334,h*.538,0,.054,h*.946,d+.017,ink);
        B(s*w*.334,h*.624,d/2+.019,.071,.059,.034,brass);
        B(0,h*.656,s*d*.514,w*.557,.018,.017,oak);
        T([s*.134,h*.901,.009],[s*.087,h+.083,0],.018,walnut);
      }
      C(0,h+.084,0,.021,.187,walnut,'x');
      B(w*.217,h*.423,d/2+.032,.119,.158,.009,paper,0,0,-.21);
      B(w*.226,h*.421,d/2+.04,.083,.023,.009,wine,0,0,-.21);
    });
  }
  function chair(x,y,z,angle,c){
    G(x,y,z,angle,()=>{
      B(0,.489,0,.486,.071,.483,c);
      B(0,.516,0,.433,.046,.442,'#804032');
      for(const s of sides){
        B(s*.199,.244,.197,.058,.494,.058,walnut);
        B(s*.199,.506,-.191,.053,.99,.056,walnut,0,-.095);
      }
      for(let i=0;i<3;i++)B(0,.729+i*.107,-.211-i*.009,.403,.074,.041,c,0,-.096);
      shadow(0,0,.387,.41,angle,.67);
    });
  }
  function table(kind,left,first){
    const hotel=kind==='lounge',home=kind==='flat';
    const top=hotel?walnut:home?oak:wood;
    B(0,.784,0,1.777,.123,1.176,top);
    B(0,.793,0,1.794,.029,1.186,home?wood:brass);
    for(const s of sides)for(const t of sides){
      B(s*.735,.361,t*.471,.095,.722,.083,walnut);
      B(s*.735,.053,t*.471,.112,.102,.101,brass);
      shadow(s*.735,t*.471,.145,.148,0,.73);
    }
    shadow(0,0,1.46,.96,0,.66);
    for(let i=0;i<11;i++)B(-.82+1.64*grit(i),.797,.596,.011+.082*grit(i+11),.014,.007,i%3?walnut:oak,0,0,.089);
    if(home){
      if(map.scene?.kind==='glass'){
        // Umgestürzter Küchenstuhl, die Lehne liegt am Tischfuss.
        G(-1.01,0,.04,.17,()=>{
          shadow(0,0,.58,1.12,0,.55);
          B(0,.272,0,.49,.53,.064,wood);B(0,.274,.039,.43,.45,.041,'#804032');
          for(const d of sides){
            B(d*.208,.453,-.25,.062,.059,.501,walnut);
            B(d*.208,.047,0,.061,.058,1.02,walnut);
          }
          for(let j=0;j<3;j++)B(0,.036,.22+.105*j,.413,.047,.068,wood);
        });
        O(-.418,.054,-.789,.119,.107,.183,paper);
        for(let j=0;j<4;j++)B(-.267+j*.21,.013,-.9-.21*j,.198,.01,.27,paper,.41*j);
      }else chair(-.957,0,.018,Q,wood);
      chair(.94,0,-.096,-1.62,wood);
      // Offener Karton mit aufgestellten Klappen, Büchern und Konserven.
      G(.286,.853,-.015,.091,()=>{
        const kraft='#b18150',fold='#9e6a3e';
        B(0,.033,0,.851,.066,.671,kraft);
        for(const s of sides){
          B(s*.412,.226,0,.025,.444,.678,kraft);
          B(0,.226,s*.325,.838,.445,.021,s===1?kraft:fold);
          B(s*.558,.51,0,.33,.018,.656,fold,0,0,s*.39);
          B(0,.538,s*.457,.819,.021,.318,kraft,0,-s*.6);
          B(.147*s,.196,.341,.205,.061,.008,fold);
        }
        S(0,.266,.344,.586,.142,'KÜCHE  ·  2',paper,walnut);
        for(let j=0;j<3;j++){
          const x=-.31+j*.101;
          B(x,.291,0,.081,.554,.467,[green,wine,iron][j],0,0,.082);
          B(x,.465,.008,.088,.019,.473,oak,0,0,.082);
        }
        for(let j=0;j<2;j++){
          const x=.078+j*.173;
          C(x,.282,-.099,.078,.48,iron);C(x,.418,-.099,.081,.162,j?red:green);C(x,.526,-.099,.083,.02,enamel);
        }
        O(.194,.408,.112,.356,.254,.223,paper);
      });
      B(-.543,.853,.235,.273,.012,.381,paper,-.218);
      for(let i=0;i<6;i++)B(-.57+i*.013,.861,.124+i*.039,.184,.003,.008,iron,-.218);
      C(-.623,.937,-.203,.089,.179,'#436365');C(-.623,1.029,-.203,.077,.004,walnut);
      ring(-.726,.952,-.203,.06,green);
      B(-.33,.869,.259,.03,.025,.252,wine,.66);
    }else if(hotel){
      B(0,.861,0,.782,.026,1.211,'#9f392e');
      for(const side of sides)B(side*.326,.879,0,.031,.013,1.206,paper);
      if(left){
        bag(.287,.878,-.031,-.24,'#306366',1.196);
        for(let i=0;i<3;i++){
          B(-.456,.907+i*.132,.006,.579,.126,.661,[paper,wine,'#91a59b'][i],.055*i);
          B(-.561,.909+i*.132,.335,.087,.125,.03,oak,.055*i);
        }
        C(.016,.952,.355,.079,.187,enamel);C(.016,1.05,.355,.081,.023,wood);
      }else{
        for(let j=0;j<2;j++)bag(-.4+.813*j,.864,0,j?-.04:.09,j?red:iron,.855);
        S(0,.608,.62,1.34,.258,'FUNDSACHEN',paper,ink);
      }
    }else{
      chair(-.966,0,.01,Q-.12,wood);
      if(!first||left)chair(.953,0,.034,-Q+.059,wood);
      B(0,.854,0,1.794,.019,1.188,'#c2a780');
      B(0,.779,.597,1.788,.141,.02,'#9f3d32');
      for(let i=-8;i<=8;i++)B(i*.102,.867,0,.016,.006,1.182,'#943b2e');
      for(let i=-5;i<=5;i++)B(0,.871,i*.103,1.781,.005,.016,'#9a4032');
      for(const s of sides){
        if(s>0&&!left&&first)continue;
        const u=.465*s;
        C(u,.881,0,.219,.023,'#e5e0c9');C(u,.898,0,.179,.017,'#b5bba8');
        C(u,.909,0,.161,.01,'#f1e9d0');
        if(!first)O(u,.951,0,.265,.098,.217,'#a25929');
        for(let i=0;i<2;i++)B(u+.259*(i?1:-1),.889,.056,.018,.012,.286,silver,.042);
        C(u,.906,-.339,.043,.015,enamel);C(u,.957,-.339,.009,.107,silver);
        C(u,1.042,-.339,.063,.099,wine,'y','taper');
        B(u,.886,.323,.221,.018,.111,paper,.11*s);
      }
      bottle(.018,.873,-.15,'#263f34');
      if(left&&first){
        B(-.1,.879,.213,.166,.013,.271,paper,-.233);
        for(let i=0;i<4;i++)B(-.106+i*.011,.887,.134+i*.043,.116,.005,.006,ink,-.233);
      }
    }
  }
  function apartment(q){
    const {x,y,front:f}=q;
    lampAt(x-2.45,f-5.01,'flat');
    practical(x-2.46,y+2.18,f-5.04,'#ffbc79',3.3,5.8);
    practical(x-5.15,y+1.81,f-12.3,'#68bddc',5.98,6.5);
    G(x,y,f,0,()=>{
      G(2.075,0,-5.97,-Q,()=>{
        B(0,1.99,0,2.78,1.546,.105,walnut);
        panel(0,1.99,.061,2.53,1.313,family);
        frame(0,1.99,.078,2.63,1.415,.048,brass);
        for(let j=-3;j<=3;j++)B(j*1.06,.417,.045,1.037,.811,.064,'#835a42');
        B(0,.861,.079,7.23,.069,.079,oak);
        for(let j=0;j<6;j++){
          const u=1.61+j*.203;
          B(u,1.68,.069,.148,.211,.017,j%2?paper:'#ecce84',0,0,(grit(j)-.5)*.42);
          C(u,1.748,.089,.021,.019,red,'z');
        }
        for(let j=-9;j<=9;j++)B(j*.367,.122,.08,.23*grit(j),.031,.017,walnut,0,0,.24*grit(j));
      });
      G(-5.515,0,-6.68,Q,()=>{
        for(let j=-2;j<=2;j++){
          B(j*.173,1.654+grit(j)*.42,.025,.162,.211,.019,paper,0,0,.078*j);
          C(j*.173,1.727+grit(j)*.42,.046,.031,.022,j<0?red:green,'z');
        }
      });
      for(let n=0;n<4;n++){
        const s=-1.8-n;
        B(-5.798,2.079,s,.073,.942,.914,'#9a815f');
        B(-5.739,2.031,s,.061,.73,.758,'#ba996b');
        C(-5.698,1.873,s+.247,.025,.197,walnut);
        B(-5.804,1.572,s,.26,.056,.967,iron);
        B(-5.73,1.531,s,.089,.035,.88,'!#ffe294');
      }
      for(let i=0;i<4;i++)bottle(-6.04,1.035,-5.41+i*.137,i%2?green:wine);
      G(-1.637,0,-10.891,0,()=>{
        O(.59,.84,-.017,.753,.553,.266,oak,0,.032,-.262);
        B(-.81,.811,.196,.966,.115,.723,'#bd8b61',-.043);
        for(let j=0;j<4;j++)B(-.81,.872,.293-j*.11,.972,.026,.041,green,-.043);
        B(-.81,.598,.54,.974,.524,.083,'#b07b53');
        for(let j=0;j<5;j++)B(-1.19+j*.17,.339,.56,.034,.113,.042,paper);
      });
      for(let i=0;i<11;i++){
        const u=-1.3+grit(i+8)*2.6,v=-6.66-grit(i)*2.1;
        B(u,.024+i*.001,v,.206,.006,.298,i%3?paper:'#cca562',grit(i*4)*2);
        B(u,.028+i*.001,v,.111,.004,.036,i%2?wine:iron,grit(i*4)*2);
      }
      for(let i=0;i<3;i++)B(-5.14+i*.776,3.093,-8.263,.757,.157,.079,wood);
      G(-6.287,0,-13,Q,()=>{
        panel(0,1.265,.012,1.969,1.12,peaks,0,true);
        glow(0,1.37,.131,2.1,'#59abeb',2,.2);
      });
      bag(4.55,1.026,-4.35,-.19,'#5a726d',1.24);
      shadow(-2.48,-5,1.76,1.012,0,.88);
    });
  }
  function service(w,d){
    B(0,.451,0,w,.904,d,'#552c20');
    B(0,.934,0,w+.055,.096,d+.041,oak);
    for(const s of sides){
      B(0,.174,s*d*.485,w,.146,.065,ink);
      for(let i=-4;i<=4;i++)B(i*.375,.498,s*d*.502,.348,.642,.038,wood);
      B(0,.827,s*d*.507,w,.051,.06,brass);
    }
    S(-.37,.517,d*.531,2.46,.371,'SERVICE  GESPERRT','#76291e',paper);
    // Zwei umgestürzte Stühle und eine Transportkiste versperren den
    // bestehenden Tresen. Der Weg zu beiden Seiten ist frei.
    for(const s of sides)G(s*.947,.989,0,s*.135,()=>{
      B(0,.103,0,.491,.232,.543,wood);
      for(const a of sides){
        B(a*.211,.441,.22,.057,.648,.053,walnut,0,a*.13);
        B(a*.211,.456,-.189,.051,.666,.059,walnut,0,-.09);
        B(.452*a,.141,0,.05,.054,.567,walnut);
      }
      for(let j=0;j<3;j++)B(0,.289+j*.138,-.215,.484,.079,.054,wood,0,.097);
    });
    B(0,1.166,0,.82,.36,.621,green,.144);
    for(let i=0;i<5;i++)bottle(-.239+.104*i,1.203,-.112,i%2?green:wine,oak);
    for(let i=0;i<3;i++)B(0,1.037+.127*i,.324,.782,.041,.039,ink,.14);
    B(0,1.413,.18,2.854,.129,.107,walnut,0,0,-.119);
    for(let i=-5;i<=5;i++)B(i*.239,1.413-i*.028,.245,.084,.113,.019,oak,0,0,-.67);
    shadow(0,0,w,d,0,.89);
  }
  function restaurant(q){
    const {x,y,front:f}=q;
    for(const u of [-5.2,4.8])for(const s of [4.6,9.9])lampAt(x+u,f-s,'diner');
    practical(x-4.93,y+2.21,f-4.61,'#ffa55d',3.45,5.4);
    practical(x+1.18,y+2.53,f-6.75,'#ffa650',8,6.2);
    G(x+1,y,f-7,0,()=>{
      for(const s of sides)hang(s*1.189,2.29,0,3.77);
      B(0,2.762,0,2.961,1.19,.13,walnut);
      panel(0,2.76,.071,2.818,1.065,menu);
      frame(0,2.762,.083,2.959,1.19,.049,brass);
      S(0,2.757,-.079,2.54,.568,'ZUM BÄREN',wine,paper,pi);
      for(let j=-1;j<=1;j++){
        C(j*.84,3.44,.237,.126,.153,'#915739','y','taper');
        C(j*.84,3.359,.251,.112,.026,warm);
        glow(j*.84,3.346,.278,.86,'#ffbd57',0,.37);
      }
      pool(0,0,4.78,'#e98b47',.86);
      stains(.767,1.346,2.4,.835,28);
      for(let j=0;j<11;j++){
        const u=grit(j)*1.511,v=1.193+grit(j*3)*.738;
        B(u,.029+j*.0004,v,.063+grit(j)*.09,.015,.058,paper,grit(j)*3);
      }
      for(const s of sides)G(-1+s*7.29,0,-.47,-s*Q,()=>{
        B(0,1.073,.094,12.72,.12,.214,walnut);
        B(0,.617,.113,12.78,.721,.084,'#6c362d');
        for(let i=-11;i<=11;i++)B(i*.565,.617,.162,.06,.754,.088,brass);
        for(let j=-1;j<=1;j++){
          for(const t of sides)B(j*3.8+t*1.278,2.056,.091,.219,1.675,.169,wine,0,0,t*.041);
          B(j*3.8,2.828,.093,2.919,.273,.269,wine);
          B(j*3.8,2.766,.234,2.919,.034,.033,brass);
        }
      });
    });
    G(x+5.69,y,q.back+.23,0,()=>{
      for(let j=0;j<3;j++){
        B(0,1.26+.54*j,0,2.951,.079,.28,wood);
        for(let i=-5;i<=5;i++)if((i+j)%4)bottle(i*.235,1.305+.54*j,0,(i+j)%2?green:wine);
      }
      S(0,2.93,.172,2.71,.349,'WEINKELLER',walnut,paper);
    });
  }
  function racks(w,d){
    B(0,.85,-d*.351,w,1.7,d*.27,walnut);
    B(0,.139,0,w,.278,d,wood);B(0,1.956,0,w,.154,d,walnut);
    for(const s of sides)B(s*(w*.5-.051),1.076,0,.101,1.812,d,wood);
    for(let j=-2;j<=2;j++){
      const u=j*1.14;
      B(u,.961,0,.083,1.733,d-.166,wood);
      B(u-.196,.618,0,.387,.06,d-.112,oak);
      bag(u-.19,.667,.062,0,j%2?red:green,.508);
      for(let n=0;n<2;n++){
        const x=u+.287+n*.211,k=j===0?iron:j%2?red:yellow;
        B(x,1.102,.199,.153,1.844,.058,k,0,0,.076);
        B(x-.076,2.076,.233,.148,.153,.067,k,0,.44,.076);
        for(const y of [.79,1.073])B(x-.022,y,.241,.134,.151,.101,ink);
        B(x-.046,1.611,.236,.137,.131,.026,paper,0,0,.113);
        B(x-.044,1.524,.24,.14,.041,.024,ink,0,0,.111);
      }
      T([u+.514,.312,.19],[u+.303,1.686,.363],.013,silver);
      T([u+.323,1.581,.348],[u+.301,1.74,.378],.029,ink);
      C(u+.47,.546,.219,.061,.032,iron);
    }
    S(0,1.973,d*.51,2.304,.283,'SKIDEPOT   /   01 – 05',walnut,paper);
  }
  function hotel(q){
    const {x,y,front:f}=q,lounge=q.kind==='lounge';
    if(lounge){
      lampAt(x-4,f-5,'lounge');
      lampAt(x+4,f-10,'lounge');
      practical(x-4,y+2.195,f-5,'#ffbd74',4.1,5.3);
      practical(x+4.889,y+2.637,f-4.96,'#58b7f1',11.7,7.7);
      G(x+3.287,y,f-5.88,0,()=>{
        for(const s of sides)hang(s*1.61,2.32,0,3.768);
        B(0,2.808,0,3.594,.934,.134,'#233b39');
        S(.311,2.847,.079,2.649,.414,'SAMMELSTELLE',green,'#f8edc7');
        S(.311,2.508,.091,2.37,.205,'ZIMMER    01 – 18',green,paper);
        B(-1.299,2.803,.084,.61,.608,.046,paper);
        B(-1.299,2.803,.113,.444,.138,.048,red);
        B(-1.299,2.803,.115,.139,.446,.048,red);
        for(let j=0;j<10;j++)B(-1.556+j*.347,3.293,0,.213,.039,.182,j%3?amber:ice);
        pool(1.49,1.44,4.8,'#72c9ed',.5);
      });
      G(x+4.609,y,q.back+.419,0,()=>{
        panel(0,2.204,.065,3.229,1.74,peaks);
        frame(0,2.204,.083,3.418,1.922,.091,walnut);
      });
      // Schmelzwasser und Kies der Ankommenden vor der Garderobe.
      G(x,y,f,0,()=>{
        for(let i=0;i<25;i++){
          const u=4.87-i*.22+Math.sin(i*1.4)*.31,v=-5.388-i*.211;
          B(u,.056,v,.087,.004,.169,'#464142',.829+.15*Math.sin(i));
          B(u+.079,.056,v+.075,.093,.004,.068,'#594c41',.81);
        }
      });
    }else{
      practical(x-4.83,y+2.044,f-7.494,'#ffbd76',6.95,7);
      practical(x+6.81,y+1.29,f-12.644,'#ff8239',14.7,6.1);
      G(x-4,y,f-8,0,()=>{
        bag(-1.88,1.079,-.016,-.029,'#9d442f',1.173);
        for(let j=0;j<3;j++){
          B(-.812,1.137+j*.132,.017,.841,.116,.626,j%2?rust:paper,.019*j);
          B(-1.002,1.137+j*.132,.343,.059,.116,.045,walnut);
        }
        for(let j=0;j<7;j++)B(1.433+grit(j)*.77,1.058+j*.001,.027+grit(j*2)*.17,.31,.006,.313,paper,grit(j)*.53);
        S(1.669,.68,.487,1.429,.343,'SKIRAUM    ↑',green,paper);
      });
      G(x+4.91,y,f-8.991,0,()=>{
        for(let j=0;j<3;j++)bag(-1.049+j*1.019,.668,.057,(j-1)*.085,[green,wine,iron][j],.917);
      });
    }
    // Dunkle Einfassung und abgetretene Querstreifen auf dem vorhandenen Teppich.
    G(x,y,q.z-2,0,()=>{
      for(const s of sides){
        B(s*2.899,.035,0,.055,.006,4.473,oak);
        B(0,.035,s*2.208,5.852,.006,.062,oak);
        for(let j=-6;j<=6;j++)B(j*.405,.035,s*1.988,.171,.009,.171,'#ae6d49',.78);
      }
    });
  }
  for(const q of map.zones){
    if(q.kind==='works'||q.kind==='generator')switchroom(q);
    if(q.kind==='pipes')plant(q);
    if(q.kind==='winch')cableRoom(q);
    if(q.kind==='flat')apartment(q);
    if(q.kind==='diner')restaurant(q);
    if(q.kind==='inn'||q.kind==='lounge')hotel(q);
  }
  for(const p of map.props){
    const {kind,x,y,z,w,d,h,angle}=p,q=map.zoneAt(x,z);
    if(kind==='machine')G(x,y,z,angle,()=>{
      if(q.kind==='works'||q.kind==='generator')dispatch(w,d,h,p.variant);
      if(q.kind==='pipes')genset(w,d,h,p.variant);
      if(q.kind==='winch')drive(w,d,h);
    });
    if(kind==='table'&&['flat','diner','lounge'].includes(q.kind))G(x,y,z,angle,()=>table(q.kind,p.x<q.x,p.z>q.z));
    if(kind==='counter'&&q.kind==='diner')G(x,y,z,0,()=>service(w,d));
    if(kind==='locker'&&q.kind==='lounge')G(x,y,z,-Q,()=>racks(d,w));
  }
};

// Die offene Nische liegt am äusseren Rand des Seitenwegs. Ihr Licht und
// die Wegweiser hängen am gemeinsamen Bestand, auch nach einem Wiedereinstieg.
L4.equipment=function({map,box:B,cyl:C,tube:T,oval:O,group:G,sign:S,shadow,pool,glow,moving}){
  const {x,y,z,w,d,h}=map.blocks[map.cache.index],f=map.wing,dir=f.dir;
  const [name,paint,stock]=[
    ['SANITÄT  144','#b73f2d','med'],['STADTWACHE','#32587b','city'],
    ['BAHNPOLIZEI','#28566d','city'],['BAHNDIENST  7','#a54d20','work'],
    ['PANNENHILFE','#bf6f28','work'],['WERKSCHUTZ','#345e59','city'],
    ['NOTFALL  SÜD','#a22c29','med'],['FLUGRETTUNG','#af3525','med'],
    ['PISTENDIENST','#b53824','alpine'],['FORSTDIENST','#52704b','work'],
    ['TUNNELWEHR','#ae4925','work'],['BERGRETTUNG','#ab3727','alpine']
  ][map.level];
  const dark='#16242a',steel='#62747b',edge='#9aa9a7',ink='#102f30',white='#e1ddbb',
    green='#61ddbb',light='!#91ffe0',amber='#d6923b',cloth='#4c6151',side=[-1,1];
  const lit=(node,s)=>node.visible=(s.items||map.items).some(a=>a.bonus);
  const medical=stock==='med'||stock==='alpine';
  shadow(x,z,w,d,0,.7);
  pool(map.cache.x,z,3.73,'#7acfb9',.62);
  G(x,y,z,-dir*Math.PI/2,()=>{
    // Gefaltete Türen, Nieten, eingerissene Garantiesiegel und Rollkanten.
    B(0,h/2,-w/2+.06,d,h,.12,dark);
    B(0,.096,0,d,.192,w,dark);B(0,2.075,0,d,.43,w,paint);
    S(0,2.076,.528,2.169,.353,name,ink,'#dcf6dd');
    B(0,1.859,.237,2.872,.062,.556,steel);
    B(0,1.818,.384,2.431,.045,.146,'!#ddfff4');
    for(const a of side){
      const u=a*(d/2-.069);
      B(u,1.064,0,.138,1.77,w,paint);
      B(u,1.121,.505,.119,1.845,.033,white);
      B(u,2.072,.52,.086,.363,.03,edge);
      for(let j=0;j<3;j++){
        B(u,.335+j*.645,.529,.11,.178,.045,steel);
        C(u,.343+j*.645,.563,.024,.025,dark,'z');
      }
      if(medical){
        B(a*1.229,2.063,.529,.233,.073,.024,white);
        B(a*1.229,2.063,.533,.072,.237,.024,white);
      }else for(let j=0;j<2;j++)B(a*(1.139+.137*j),2.071,.528,.076,.231,.019,white,0,0,-.37);
      G(a*1.344,1.012,.08,-a*.19,()=>{
        B(0,0,0,.075,1.635,.784,steel);
        for(let i=-2;i<=2;i++)B(-a*.054,.497+i*.048,0,.044,.024,.471,dark);
        B(-a*.059,-.075,.083,.021,.23,.303,white);
      });
      for(let j=0;j<3;j++)B(a*(.912+j*.073),.127,.532,.049,.083,.021,amber,0,0,-.51);
    }
    for(const u of [-.477,.491])B(u,1.021,-.021,.061,1.665,.766,steel);
    for(const v of [.744,1.234])B(0,v,-.042,2.686,.061,.718,edge);
    // Ein geöffneter Transportkoffer mit Schaumstoffeinlage und Spannverschlüssen.
    for(const [i,u] of [-.902,.009,.902].entries()){
      const width=i===1?.881:.755,c=i===1?paint:cloth;
      B(u,.355,.012,width,.296,.713,c);
      B(u,.508,.012,width,.047,.72,edge);
      B(u,.534,.021,width-.064,.02,.609,dark);
      B(u,.615,-.311,width,.168,.062,c,0,-.14);
      B(u,.621,-.273,width-.077,.114,.026,dark,0,-.14);
      for(const a of side){
        B(u+a*width*.346,.439,.377,.078,.161,.052,edge);
        B(u+a*width*.377,.357,.379,.034,.278,.029,steel);
      }
      B(u,.337,.396,.225,.062,.071,dark);
      for(let j=0;j<4;j++)B(u-.279+j*.135,.565,-.087,.033,.065,.28,steel);
    }
    // Je nach Dienst gepackte Verbandtaschen, Löschflaschen, Warnlampen
    // oder alpine Rettungsseile. Nichts davon ragt in die Bewegungsfläche.
    for(const a of side){
      const u=a*.898;
      for(let i=0;i<4;i++){
        const px=u+(i-1.5)*.168;
        C(px,.949,-.084,.067,.357,medical?'#dae2c8':i%2?amber:steel);
        C(px,1.149,-.084,.039,.055,dark);
        C(px,.941,-.084,.069,.104,paint);
      }
      if(stock==='alpine'){
        for(let j=0;j<6;j++){
          const v=1.302+j*.074;
          C(u,v,-.033,.236,.062,j%3?amber:white);
          B(u,v,.208,.063,.075,.04,dark);
        }
        T([u-.212,1.42,.098],[u-.209,1.286,.245],.025,amber);
      }else if(stock==='work'){
        O(u,1.469,0,.533,.36,.474,amber);
        B(u,1.395,.074,.573,.061,.541,amber);
        B(u,1.47,.24,.163,.13,.064,dark);
        C(u,1.479,.288,.053,.052,white,'z');
      }else{
        B(u,1.457,-.067,.624,.362,.374,medical?'#c0d3c9':'#506379');
        for(const e of side)B(u+e*.218,1.458,-.054,.056,.382,.393,dark);
        B(u,1.47,.128,.244,.069,.021,medical?paint:white);
        if(medical)B(u,1.47,.131,.076,.238,.022,paint);
      }
    }
    for(let j=0;j<4;j++){
      const u=(j-1.5)*.208;
      B(u,1.007,-.028,.139,.401,.293,j%2?steel:paint);
      B(u,1.078,.13,.121,.083,.026,white);
    }
    B(0,1.491,-.266,.73,.366,.054,ink);
    S(0,1.498,-.22,.688,.217,'DEPOT  '+(map.level+11),'#31584c',white);
    // Drei freie Stellplätze bleiben beim Aufheben als leere Umrisse sichtbar.
    for(let i=-1;i<=1;i++){
      const a=i*1.06;
      for(const j of side){
        B(a+j*.457,.021,1.09,.037,.016,.901,green);
        B(a,.021,1.09+j*.446,.94,.016,.037,green);
      }
    }
    // Abgerissene Packbänder und das verbliebene Siegel der Transportkiste.
    for(let i=0;i<2;i++){
      const u=-1.258+i*.313;
      B(u,.02,1.937,.314,.009,.035,amber,i?.431:-.37);
      B(u-.096,.024,1.912,.062,.011,.056,dark,.22);
    }
    moving(()=>{
      B(0,2.249,.534,2.119,.041,.04,light);
      glow(0,1.803,.583,2.19,green,0,.55);
      for(const a of side)B(a*1.446,.997,.551,.069,1.014,.022,light);
    },lit).name='Einsatzschrank';
  });
  // Zwei seitlich lesbare Fahnen am Ende der vorhandenen Trennwand.
  // Bei einer geleerten Reserve verschwindet die Zuweisung zum Fundort.
  for(const a of side){
    const v=a===1?f.front-6.54:f.back+6.54,u=f.sideX;
    const level=['waiting','cold','tools'].includes(f.theme)?3.18:f.theme==='service'?2.37:2.53;
    G(u,y,v,a===1?0:Math.PI,()=>{
      B(0,level-.621,-.037,.108,1.55,.147,steel);
      B(0,level,0,2.394,.577,.126,dark);
      B(0,level+.296,0,2.42,.057,.159,edge);
      S(0,level,.071,2.171,.422,'EINSATZ',ink,white);
      S(0,level,-.071,2.171,.422,'EINSATZ',ink,white,Math.PI);
      moving(()=>{
        S(0,level,.079,2.227,.489,a*dir>0?'VORRAT   →':'←   VORRAT','#165446','#b4ffdb');
        B(0,level-.281,0,2.401,.047,.139,light);
        glow(0,level-.234,.13,1.693,green,0,.36);
      },lit).name='Vorrat '+a;
    });
    // Wo Vorhänge, Kühlregale oder Generatoren das seitliche Schild
    // verdecken, hängt am Durchgang ein zweites Schild zur Hauptachse.
    if(['nurse','cold','service','tools'].includes(f.theme)&&(map.level!==7||a===1)){
      G(u+dir*1.518,y,v+a*3.759,-dir*Math.PI/2,()=>{
        B(0,2.605,0,2.119,.531,.111,dark);
        if(map.level===7){
          B(0,3.199,-.057,1.792,.075,.092,steel);
          B(0,3.206,-2.247,.092,.075,4.457,steel);
          B(0,2.706,-4.409,.106,1.063,.113,steel);
          for(const k of side)C(k*.746,3.011,0,.021,.388,steel);
        }else for(const k of side)C(k*.746,3.829,0,.021,1.978,steel);
        S(0,2.604,.063,2.046,.453,f.sign.toUpperCase(),ink,white);
        moving(()=>{
          S(0,2.604,.077,2.053,.461,'+   VORRAT   +','#165446','#b4ffdb');
          B(0,2.354,0,2.097,.034,.135,light);
        },lit);
      });
    }
  }
};
