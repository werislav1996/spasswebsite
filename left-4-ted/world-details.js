'use strict';
// Gebrauchsspuren und Hinweise aus der letzten Schicht in Ried. Die Teile
// hängen an der vorhandenen Einrichtung oder ausserhalb der Bewegungsfläche.
// Die Bedienfelder selbst sind als feste Körper in world.js erfasst.
L4.details=function details({map,rand,box:B,oval:O,cyl:C,tube:T,ring,group:G,sign:S,shadow,pool,glow,root,own}){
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
  for(const q of zones){
    const {x,y,z,w,d,kind:k,front,back,left,right}=q;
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
        const u=x+s*1.88;
        B(u,y+2.17,z,.86,.1,d-.3,iron);
        for(let j=1;j<d-2;j+=2.7){
          B(u,y+2.45,front-j,.78,.42,.93,j%3>1.5?red:wood);
          for(const a of sides)B(u,y+2.46,front-j+a*.32,.8,.45,.059,black);
          C(u-s*.42,y+2.36,front-j-1.25,.035,.87,trim);
        }
      }
      B(x,y+2.41,back+1.65,2.7,.49,.3,black);
      S(x,y+2.41,back+1.82,2.51,.36,'NÄCHSTER HALT    – – –',black,'#ffa341');
    }
    if(k==='ward'||k==='theatre'||k==='reception'){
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
            S(0,1.85,0,2.33,.55,k==='utility'?'LUFT   /   WEST':(s===1?'←   SOS   ':'SOS   →   ')+(113-j)+' m','#226949');
            B(0,2.27,0,1.52,.11,.11,cyan);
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
      if(k==='works'||k==='winch'){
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
    if(k==='table'){
      if(map.zoneAt(x,z).inside)pendant(x,y,z,3.62);
      G(x,y,z,a,()=>{
        for(const j of sides){
          B(j*.48,.864,.28,.22,.023,.13,paper,j*.14);
          for(let f=0;f<2;f++)B(j*.48+(f?.29:-.29),.868,0,.018,.01,.31,trim,j*.07);
          O(j*.49,.915,0,.21,.095,.15,'#bb7738');
        }
      });
    }
    if(k==='machine')G(x,y,z,a,()=>{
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
};
