'use strict';
// Werkhof, Altstadt und Tal von Ried. Alle Masse entsprechen world.js.
// Positive lokale Z-Achse = Vorderseite, negative Z-Achse = Fahrtrichtung.
((L)=>{
  L.worldArt=function art({map,rand,options,box:B,oval:O,rock:R,cyl:C,ring,tube:T,group:G,sign:S,shadow,pool,glow,moving,bridgeAngle}){
    const {level,zones,blocks,props,items,tasks,exit}=map;
    const pi=Math.PI, Q=pi/2, dirs=[-1,1], snow=level>=8;
    const steel='#637482',dark='#293640',edge='#a4afb0',black='#172129',glass='#24404e',cream='#e5dbbd',wood='#966341',
      brown='#563b31',red='#be382c',gold='#eda834',mint='#5baf98',cold='!#bceaff',light='!#fff2c9',warm='!#ffb966',stop='!#ff3822';
    const pick=a=>a[Math.floor(rand()*a.length)];
    const products=['#b94235','#edbc45','#dbddd2','#5eb391','#33759f','#c87548'];
    function lamp(x,y,z,c='#ffe6a9',r=5){
      B(x,y,z,1.73,.11,.28,steel);B(x,y-.066,z,1.58,.05,.2,'!'+c);
      glow(x,y-.16,z,2.8,c,2,.52);pool(x,z,r,c,.65);
    }
    function backup(x,y,z){
      B(x,y,z,1.74,.11,.28,dark);
      for(const s of dirs)B(x,y-.068,z+s*.075,1.55,.048,.064,'#66747a');
      B(x-.58,y-.1,z+.15,.44,.21,.22,black);
      B(x-.58,y-.13,z+.27,.36,.123,.059,stop);
      glow(x-.58,y-.16,z+.38,3.68,'#ff3119',3,.89);
      pool(x-.46,z,5.57,'#ff3020',.89);
    }
    // Scherben sitzen auf dem Boden. Der Aufbau bleibt unabhängig vom
    // Zufallsstrom der Fassaden und von den Kollisionskörpern.
    function splinters(x,z,count=14){
      for(let i=0;i<count;i++){
        const a=i*2.4,r=.17+(i*17%23)*.047;
        B(x+Math.cos(a)*r,.027+(i%3)*.004,z+Math.sin(a)*r,
          .046+(i%5)*.031,.012,.032+(i%4)*.01,i%3?'#8bb2ba':'#dbebd2',a,.03,i*.018);
      }
    }
    function cross(x,y,z,r,c){
      B(x,y,z,r,r*.31,.1,c);B(x,y,z,r*.31,r,.105,c);
    }
    function clock(x,y,z,r){
      C(x,y,z,r,.22,black,'z');C(x,y,z+.12,r*.9,.04,light,'z');
      for(let j=0;j<12;j++){
        const a=j*pi/6;
        B(x+Math.sin(a)*.73*r,y+Math.cos(a)*.73*r,z+.16,.054*r,.18*r,.02,black,0,0,-a);
      }
      T([x,y,z+.19],[x-.52*r,y+.2*r,z+.19],.048*r,black);
      T([x,y,z+.19],[x+.3*r,y+.72*r,z+.19],.031*r,black);C(x,y,z+.22,.066*r,.05,red,'z');
    }
    function rail(x,y,z,w,h=1.15,c=steel){
      const n=Math.max(2,Math.ceil(w/2.1));
      for(let j=0;j<=n;j++)B(x-w/2+j*w/n,y+h/2,z,.069,h,.069,c);
      B(x,y+h,z,w+.08,.08,.1,c);B(x,y+h*.53,z,w,.046,.052,c);
    }
    function pine(x,y,z,h){
      C(x,y+h*.34,z,.19,h*.68,brown);
      for(let j=0;j<5;j++){
        const r=h*(.24-j*.036),a=y+h*(.34+j*.127);
        C(x,a,z,r,h*.41,j%2===0?'#152d31':'#203e3b','y','cone');
        if(snow)C(x,a+h*.076,z,r*.76,h*.293,'#97b0c1','y','cone');
        if(j<3&&h<12){
          for(let v=0;v<3;v++){
            const u=(v*.67+j*.17+h*.17)*pi;
            const cx=x+Math.sin(u)*r*.69,cz=z+Math.cos(u)*r*.69;
            R(cx,a-h*.144,cz,r*.51,r*.34,r*.93,'#203e3a',u,.31);
            if(snow)R(cx,a-h*.121,cz,r*.45,r*.22,r*.81,'#9ebbc3',u,.32);
          }
        }
      }
    }
    function stoneTree(x,y,z,h){
      T([x,y,z],[x-.23,y+h*.73,z],.24,brown);
      for(let j=0;j<6;j++){
        const a=j*2.4,u=x+Math.cos(a)*1.25,v=z+Math.sin(a)*1.1;
        T([x,y+h*.36,z],[u,y+h*.7,v],.1,brown);
        R(u,y+h*(.68+rand()*.23),v,2.6,2.3+rand(),2.6,pick(['#536344','#465943','#807038','#80614a']),a);
      }
    }
    function windowBay(x,y,z,w,h,shutter=false,lit=rand()<.24){
      const c=lit?pick(level<4?['!#efae70','!#ffc885','!#d58a52']:['!#efc18a','!#a0d4ea','!#eba869']):pick(['#112331','#1d3544','#244252']);
      B(x,y,z,w+.17,h+.2,.12,black);B(x,y,z+.065,w,h,.064,c);
      B(x,y,z+.11,.058,h,.07,edge);B(x,y+h*.21,z+.11,w,.055,.07,edge);
      B(x,y-h/2-.08,z+.12,w+.31,.1,.29,edge);
      if(lit){B(x-w*.35,y,z+.1,w*.17,h,.036,'#936451');B(x+w*.42,y,z+.1,w*.1,h,.036,'#675349');}
      if(lit&&level<4&&y<3.1){
        pool(x,z+.91,4.66,'#ff9346',.59,1.03);
        for(const a of dirs)B(x+a*w*.29,y+h*.13,z+.119,.041,h*.71,.037,brown);
      }
      if(shutter)for(const side of dirs){
        B(x+side*(w/2+.27),y,z+.07,.41,h+.11,.13,'#355b55',side*.18);
        for(const j of [-1,1])B(x+side*(w/2+.27),y+j*h*.29,z+.15,.44,.065,.05,dark);
      }
    }
    // Grundtyp, Geschosse, Fassaden, besondere Erdgeschosse und Dachaufbauten.
    const families={
      old:[4,'#be9d80','BÄCKEREI'],block:[6,'#b2b9b6','SONNENHOF'],row:[3,'#b38972','MUSIKHAUS'],
      town:[4,'#b96556','ALTSTADT'],house:[2,'#d5b998','VILLA'],office:[8,'#55727e','RIED BANK'],
      centre:[3,'#aab8b6','ATRIUM'],shop:[3,'#a17d67','KIOSK'],pharmacy:[4,'#bbcdc4','APOTHEKE'],
      diner:[3,'#b78966','ZUM BÄREN'],hotel:[5,'#a44236','HOTEL KRONE'],police:[4,'#707f94','POLIZEI'],
      clinic:[7,'#bfcbc8','NOTFALL'],station:[3,'#998d74','RIED HB'],works:[2,'#9e7157','WERK 7'],
      workshop:[2,'#6c7c7e','GARAGE'],parking:[5,'#6d7277','PARKHAUS'],warehouse:[2,'#64757f','SPEDITION'],
      school:[4,'#bc9960','SCHULHAUS'],church:[3,'#c1b49c','KIRCHE'],chalet:[3,'#855139','CHALET'],
      chaletInn:[4,'#754335','ALPENBLICK'],petrol:[2,'#8d9da6','TANKSHOP'],market:[2,'#b9aaa2','MARKT']
    };
    const streets={
      avenue:['old','block','school','police','row','office'],lane:['town','diner','shop','old','hotel','row'],
      market:['town','hotel','church','pharmacy','row','old'],street:['diner','shop','centre','office','pharmacy','town'],
      garden:['block','house','school','row','old','house'],arcade:['shop','town','pharmacy','diner','hotel','market'],
      square:['station','office','hotel','police','centre','block'],hospital:['clinic','parking','pharmacy','office','clinic','police'],
      petrol:['petrol','workshop','market','warehouse','house','office'],suburb:['house','row','old','market','school','block'],
      roundabout:['police','shop','market','centre','workshop','diner'],village:['chalet','chaletInn','house','hotel','chalet','church'],
      church:['church','chalet','chaletInn','chalet','house','town'],chalets:['chaletInn','chalet','house','church','chalet','chaletInn'],
      yard:['works','warehouse','workshop','parking','works','warehouse'],crossing:['warehouse','works','parking','workshop','station','works'],
      depot:['warehouse','works','workshop','station','warehouse','works'],platform:['station','office','warehouse','office','station','old']
    };
    function building(type,w,order){
      const [floors,c,name]=families[type], timber=type==='chalet'||type==='chaletInn';
      const hall=['works','workshop','warehouse','petrol','market'].includes(type);
      const gothic=type==='church', modern=['office','centre','clinic','police','block','parking'].includes(type);
      const n=floors+(order%3===1?1:0), h=n*3.04+.6, d=8+rand()*4;
      B(0,h/2-.25,-d/2,w,h+.5,d,c);
      B(0,.39,.07,w,.78,.17,'#645d57');
      B(0,h,.06,w+.4,.32,.42,modern?steel:cream);
      if(!modern&&!hall){
        const roof=timber||level===8?'#bac7cb':pick(['#5e4540','#693d31','#38424a']);
        for(const a of dirs){
          B(w*a*.244,h+.8,-d/2,w*.56+.75,.29,d+1.14,roof,0,0,-a*.34);
          T([a*w*.48,.05,.18],[a*w*.48,h,.18],.075,steel);
        }
        B(0,h+.56,-d/2,w*.61,1.18,d-.2,c);B(-w*.25,h+1.4,-d*.4,.75,2.6,.86,brown);
      }else{
        B(0,h+.1,-d/2,w+.5,.38,d+.5,dark);B(-w*.26,h+.83,-d*.45,w*.38,1.28,d*.42,steel);
        for(let i=0;i<3;i++)C(w*.18+i*.6,h+1,-2,.21,2.8,dark);
      }
      if(gothic){
        B(0,9,.2,4,18,4,c);C(0,21,.2,3.4,9,'#365354','y','cone');clock(0,15,2.26,1.33);
        cross(0,26,.2,1.42,gold);for(const j of dirs)windowBay(j*w*.33,5,.06,1.28,5,false,true);
      }else if(hall){
        for(let x=-w/2+.35;x<w/2;x+=1.22)B(x,h/2,.1,.12,h,.18,dark);
        B(0,2.1,.17,w*.63,4.2,.24,steel);
        for(let j=0;j<15;j++)B(0,.3+j*.27,.33,w*.63,.056,.08,dark);
        if(type==='works'){C(-w*.3,h+3.2,-3,1,8,red,'y','taper');C(-w*.3,h+6.4,-3,.57,.68,cream);}
      }else{
        for(let j=1;j<n;j++){
          const y=2+j*3.04, count=Math.max(2,Math.floor(w/(modern?2.16:3)));
          if(type==='parking'){
            B(0,y,.08,w-.45,2.33,.15,black);rail(0,y-1,.29,w-.53);
            for(let k=0;k<3;k++)B((k-1)*w*.33,y,.2,.46,2.9,.45,steel);continue;
          }
          if(timber)for(let k=0;k<7;k++)B(0,y-1.43+k*.42,.024,w,.075,.1,brown);
          for(let k=0;k<count;k++){
            const u=(k+.5-count/2)*w/count;
            if(modern){
              B(u,y,.09,w/count-.145,type==='office'?2.91:1.93,.17,rand()<.18?(level<4?'!#edb475':'!#a3bcc3'):glass);
              B(u,y-.86,.2,w/count,.11,.16,edge);
              if(map.scene?.kind==='glass'&&type==='block'&&order===1&&j===2&&k===count-1){
                // Die Wohnung liegt genau hinter dem Balkon über dem Polizeiauto.
                B(u,y,.192,w/count-.21,1.72,.022,'!#ffcc84');
                B(u,y+.93,.29,w/count+.08,.061,.079,dark);
                for(const d of dirs){
                  const curtain=moving(()=>{
                    for(let n=0;n<6;n++)B(u+d*(.54+.088*n),y+.04,.28+n%2*.048,.112,1.73,.052,
                      n%2?'#783e36':'#ad6755',0,0,.018*d);
                  },(node,s,t)=>{
                    const f=Math.max(0,Math.sin((t+1.03)*.94))**12;
                    node.position.z=options?.motion===false?0:-d*f*(.36+.086*Math.sin(t*19));
                  });
                  curtain.name='Szene/glass/Gardine'+d;
                }
              }
            }else windowBay(u,y,.07,1.15+rand()*.26,1.67,timber||type==='old'||type==='town');
          }
          if(timber||type==='block'||(type==='old'&&j%2)){
            B(0,y-1.09,.58,w*.84,.14,1.24,timber?brown:edge);rail(0,y-1.02,1.15,w*.84,1,timber?wood:dark);
            if(timber)for(let x=-w*.4;x<w*.4;x+=.31)B(x,y-.55,1.15,.23,.93,.13,wood);
          }
        }
        if(type==='hotel'||type==='chaletInn'){
          B(w*.34,6,1,.24,5,1.86,red);for(let j=0;j<5;j++)S(w*.34,7.7-j*.86,1.96,.84,.85,'HOTEL'[j],red,cream);
        }
        B(-w*.27,1.47,.09,1.7,2.94,.22,dark);B(-w*.27,1.68,.24,1.34,2.25,.09,glass);
        B(-w*.27+.43,1.22,.36,.065,.66,.09,edge);
        windowBay(w*.17,1.64,.09,w*.38,1.98,false,true);
        if(['diner','pharmacy','market','shop','town','old','centre'].includes(type)){
          for(let j=0;j<12;j++)B((j-5.5)*w*.073,2.95,.62,w*.074,.09,1.45,j%2?cream:type==='pharmacy'?mint:red,0,.26);
        }
      }
      // Aufbauten, vorspringende Erker und Ladenzonen sind an den Haustyp
      // gebunden. Sie liegen über dem Gehweg oder hinter der Kollisionskante.
      const bay=w*.28;
      if(type==='station'){
        B(0,4.18,.98,w+.38,.24,2.22,steel);
        for(let j=-2;j<=2;j++){
          T([j*w*.2,5.73,.24],[j*w*.2,4.25,2],.049,edge);
          B(j*w*.2,4.02,1.21,.86,.06,.16,light);
        }
        clock(0,6.21,.43,1.45);
      }else if(type==='police'||type==='clinic'){
        const color=type==='police'?'#2054a1':red;
        B(0,3.13,.98,w,.27,2.04,color);
        for(let j=0;j<7;j++)B((j-3)*w/7,3.12,2.02,w/8,.09,.06,j%2?cream:color);
        B(bay,h+1.4,-1.45,.1,3.1,.12,edge);
        for(let j=0;j<3;j++)B(bay,h+1.3+j*.68,-1.45,1.42-j*.29,.064,.086,edge);
        B(bay,h+3.04,-1.45,.18,.22,.18,stop);
      }else if(type==='school'){
        clock(0,h-.99,.46,.94);
        for(const a of dirs)for(let j=0;j<4;j++)B(a*(w*.49-.46*j),2.11,.39,.23,4.22,.53,j%2?'#be5436':gold);
      }else if(type==='office'||type==='centre'){
        for(let j=-2;j<=2;j++)B(j*w*.22,h*.52,.38,.14,h*.96,.48,steel);
        B(0,h+.97,-.23,w*.8,1.82,.59,dark);
        S(0,h+1,.086,w*.75,1.37,name,dark,cream);
        if(type==='centre')for(let j=0;j<3;j++)B(0,3.12-j*.13,1.75-j*.45,w,.068,.68,j%2?gold:red);
      }else if(type==='diner'||type==='shop'||type==='old'){
        // Verlassene Auslage hinter den Scheiben, unten blindes Holz.
        const pane=w*.36,u=w*.17;
        for(let j=0;j<2;j++){
          B(u,.82+j*.61,.34,pane,.08,.32,wood);
          for(let n=0;n<7;n++){
            if((n+2*j+order)%5===0)continue;
            const x=u+(n-3)*pane/7;
            if(type==='old')O(x,1.01+j*.61,.37,pane/7,.22,.24,'#c68b40',n*.1);
            else {
              C(x,1.05+j*.61,.36,.071,.36,products[(n+j)%6]);
              C(x,1.26+j*.61,.36,.032,.14,cream);
            }
          }
        }
        B(u,.37,.28,pane,.72,.34,wood);
      }else if(type==='town'||type==='row'||type==='house'){
        const u=type==='town'?0:w*.24;
        if(type==='town'||type==='row'){
          B(u,5.25,.43,2.26,2.5,1.02,cream);
          B(u,6.6,.65,2.59,.22,1.31,brown);
          B(u,3.92,.64,2.47,.19,1.24,wood);
          for(let j=-1;j<=1;j++){
            B(u+j*.66,5.24,1.01,.56,1.64,.12,j===order%3-1?warm:glass);
            B(u+j*.66,5.48,1.09,.61,.065,.09,edge);
          }
        }else for(const a of dirs)B(-w*.27+a*.61,3.21,.57,1.56,.16,1.53,brown,0,0,-a*.41);
      }else if(type==='workshop'){
        B(0,4.09,.64,w*.74,.25,1.3,red);
        for(let j=-2;j<=2;j++)B(j*w*.12,2.7,.42,w*.1,.43,.09,glass);
        for(let j=0;j<3;j++)ring(.405*w,1.04+.89*j,.41,.4,black);
      }else if(type==='warehouse'||type==='works'){
        for(const a of dirs){
          B(a*w*.355,2.1,.25,.31,4.2,.36,black);
          for(let j=0;j<6;j++)B(a*w*.355,.4+j*.63,.47,.33,.21,.11,gold,0,0,.36);
        }
        B(0,4.29,1.08,w*.87,.24,2.4,steel);
        if(type==='warehouse')S(0,4.34,2.31,2.1,.54,'TOR 0'+(order+1),gold,black);
      }else if(type==='petrol'||type==='market'){
        const col=type==='petrol'?red:'#15796f';
        B(0,3.28,.73,w,.55,1.7,col);
        for(let j=-2;j<=2;j++){
          B(j*w*.124,1.6,.45,w*.116,2.77,.12,glass);
          B(j*w*.124,.95,.54,w*.117,.21,.072,col);
        }
        B(0,2.945,1.24,w*.78,.066,.17,light);
      }else if(type==='chalet'||type==='chaletInn'){
        for(let a of dirs)for(let j=0;j<6;j++){
          const u=a*(w*.46-j*.3);
          B(u,h+.15+j*.093,.53,.135,.22,1.08,brown);
        }
      }
      if(!gothic){
        S(0,hall?4.83:3.46,hall?.41:.32,Math.min(5.2,w*.68),.71,name,type==='pharmacy'?'#167960':type==='police'?'#194687':dark,cream);
        if(type==='pharmacy'||type==='clinic'){cross(-w*.32,4.57,.45,1.65,type==='clinic'?stop:'!#54ff9d');glow(-w*.32,4.57,.7,3.6,type==='clinic'?'#ff4e29':'#44ffc3');}
      }
    }
    function sideStreet(q,side){
      const {x,y,z,w,d,kind,front}=q, list=streets[kind];
      const sx=x+w*.5*side;
      const count=Math.max(2,Math.round(d/10));
      let used=0;
      for(let j=0;j<count;j++){
        const dx=j===count-1?d-used:d/count*(.9+rand()*.2);
        const sz=front-used-dx/2;
        const id=j+(side>0?3:0),type=list[id%list.length];
        G(sx+side*(.54+rand()*.38),y,sz,-side*Q+(rand()-.5)*.074,()=>building(type,dx-.07,id));
        used+=dx;
      }
      B(sx-side*.69,y+.052,z,1.54,.105,d,'#848582');
      B(sx-side*1.42,y+.088,z,.14,.18,d,edge);
      for(let j=0;j<d;j+=1.5)B(sx-side*.68,y+.108,front-j,1.4,.01,.023,steel);
      shadow(sx,z,1.1,d,0,.44);
    }
    function ceilingHeight(q){
      if(['station','mall','mill','cable','winch','works'].includes(q.kind))return 7.8;
      if(['tunnel','wrecks','workshop','storage','ticket','grocery','escalator'].includes(q.kind))return 5.5;
      if(q.kind==='carriage')return 2.9;
      return q.kind==='garage'?3.17:3.79;
    }
    function shopWindow(n){
      const name=['KINO','REISEN','OPTIK','MODE','BÜCHER','CAFÉ'][n];
      const band=['#813845','#135f76','#2d6268','#673751','#995838','#284439'][n];
      const strip=['!#ff7b52','!#77e4ff','!#80ffdb','!#ffb3dc',warm,light][n];
      B(0,1.48,.062,3.64,2.96,.17,n===0?black:glass);
      B(0,.36,.24,3.53,.69,.27,band);
      B(0,2.91,.32,3.71,.19,.64,dark);
      B(0,2.78,.56,3.39,.064,.069,strip);
      S(0,3.24,.19,3.55,.57,name,band);
      for(const side of dirs)B(side*1.73,1.59,.19,.12,3.19,.32,steel);
      if(n===0){
        for(let i=0;i<10;i++)B(0,.75+i*.2,.21,3.34,.177,.12,dark,0,.17);
        S(0,1.65,.3,2.1,.48,'LETZTE VORSTELLUNG',black,'#ec8863');
        B(0,.98,.33,3.21,.14,.08,wood,0,0,-.27);
        splinters(.63,.86);
      }else if(n===1){
        S(0,1.84,.21,3.1,.86,'NIZZA   •   79.–','#114464','#eacd93');
        for(const s of dirs)B(s*1.17,.97,.3,.54,.55,.32,s===1?gold:red);
      }else if(n===2){
        for(const a of dirs)ring(a*.49,1.64,.27,.45,strip);
        B(0,1.68,.27,.23,.068,.069,strip);
        for(const a of dirs)B(a*1.22,1.61,.23,.53,.077,.07,strip);
      }else if(n===3){
        T([-1.56,2.31,.35],[1.56,2.31,.35],.03,edge);
        for(let i=-2;i<=2;i++){
          B(i*.57,2.18,.35,.025,.25,.038,edge);
          const c=products[i+2];
          B(i*.57,1.62,.35,.4,.89,.14,c);
          for(const s of dirs)B(i*.57+s*.21,1.88,.35,.14,.38,.11,c,0,0,s*.44);
        }
      }else{
        for(let j=0;j<3;j++){
          B(0,.72+j*.53,.29,3.42,.076,.39,wood);
          for(let i=0;i<10;i++){
            const u=(i-4.5)*.32;
            if(n===4)B(u,.94+j*.53,.33,.21,.34+.05*(i%3),.21,products[(i+j)%6],0,0,i%4?.017:-.24);
            else O(u,.84+j*.53,.34,.29,.18,.27,i%3?gold:brown);
          }
        }
      }
      pool(0,1.08,3.91,strip.slice(1),.62);
    }
    function interior(q){
      const {x,y,z,w,d,front,kind,rise}=q,h=ceilingHeight(q),high=y+Math.max(0,rise),low=y+Math.min(0,rise);
      const hotel=['flat','diner','inn','lounge','grill'].includes(kind);
      const clinic=['ward','reception','theatre','pharmacy'].includes(kind);
      const tunnel=['tunnel','wrecks','niche','utility','bunker','service','subway','garage'].includes(kind);
      const shop=['grocery','mall','fashion','station','ticket'].includes(kind);
      const paint=clinic?'#c0d2ca':hotel?'#be9d7b':shop?'#b0ac9d':tunnel?'#74787a':'#77838a';
      const trim=clinic?'#337675':hotel?'#674330':shop?'#32475a':tunnel?'#c68a36':'#2f4956';
      B(x,high+h+.12,z,w+.5,.28,d+.02,hotel?'#9b826b':tunnel?'#333d47':'#65737b');
      for(const side of dirs){
        const sx=x+side*w/2;
        B(sx+side*.14,(high+h+low)/2,z,.3,h+high-low,d,paint);
        B(sx-side*.016,low+.54,z,.075,1.08,d,trim);
        B(sx-side*.04,low+1.12,z,.12,.093,d,edge);
        if(!rise){
          for(let j=0;j<d;j+=3.8){
            const az=front-j;
            if(tunnel||h>4){
              B(sx-side*.12,y+h*.5,az,.34,h,.29,steel);
              if(side===1)B(x,y+h-.19,az,w,.36,.26,dark);
            }else B(sx-side*.02,y+h/2,az,.07,h,.064,trim);
            if(kind==='carriage'||hotel||clinic||shop){
              G(sx-side*.05,y,az-1.9,-side*Q,()=>{
                if((kind==='mall'||kind==='fashion')&&j+3.8<d+.3){
                  shopWindow((Math.round(j/3.8)+(side===1?1:4))%6);
                }else if(j+3.8<d+.1)windowBay(0,kind==='carriage'?1.63:2.04,.04,kind==='carriage'?3.24:2.31,kind==='carriage'?1.16:1.45,false,rand()<.31);
              });
            }
          }
          if(tunnel||kind==='pipes'||kind==='plant'||kind==='winch'||kind==='mill'){
            for(let k=0;k<3;k++)C(sx-side*(.62+k*.37),y+h-.49,z,.13,d,k===1?red:steel,'z');
            if(kind==='tunnel'||kind==='wrecks')B(sx-side*.91,y+h-.85,z,2.52,.36,d,dark,0,0,side*.79);
          }
        }
        shadow(sx,z,.3,d,0,.64);
      }
      for(let s=3;s<d;s+=6.1)for(const u of w>15?[-w*.24,w*.24]:[0]){
        const cy=high+h-.38;
        if(h>6){T([x+u,cy,front-s],[x+u,cy-1.54,front-s],.026,black);}
        const ly=cy-(h>6?1.53:0),row=Math.round((s-3)/6.1);
        const out=level>=4&&level<8&&kind!=='safe'&&!rise&&((row+(u>0?2:0)+q.num)%4===2);
        if(out)backup(x+u,ly,front-s);
        else lamp(x+u,ly,front-s,hotel?'#ffb36b':tunnel&&s>8?'#ff8751':clinic?'#89e9fa':shop?'#a3d7f7':'#d6ebff',shop||clinic?6:4.8);
      }
      if(kind==='station'){
        G(x,y,front-9,0,()=>{
          B(0,4.96,0,9,.15,.25,steel);B(0,4,0,8.4,2,.23,black);
          for(let i=0;i<3;i++)S(0,4.65-i*.62,.137,8,.55,['23.42   Bern     7','23.51   Brig     3','00.08   AUSFALL'][i],'#19253a',i===2?'#ff6555':'#e9c166');
          clock(-5.5,4,0,1.08);
        });
      }
      if(kind==='safe'){
        S(x,y+2.37,q.back+.22,5.2,.83,['KEIN BUS MEHR. ZUM MARKT!','GLEIS 7. NICHT TRENNEN!','STROM IM STELLWERK',null,
          'TREFFPUNKT IM ATRIUM','TRAKT B IST NOCH FREI','SIE LANDEN AUF DEM DACH',null,
          'DEN ROTEN MARKEN FOLGEN','IM TUNNEL LICHT AUS','DIE LETZTE GONDEL WARTET'][level],brown,cream);
        S(x-2.75,y+1.46,q.back+.22,2.57,1.16,['RIED  /  OST','SPITAL  /  SÜD','EICHENALP'][level>>2],cream,dark);
        for(let i=0;i<9;i++)B(x-3.71+i*.23,y+1.46+Math.sin(i)*.26,q.back+.24,.34,.036,.03,red,0,0,Math.cos(i));
        cross(x+3,y+2.21,q.back+.24,.86,red);pool(x,q.back+2.3,6,'#e38e43',.46);
      }
      if(kind==='mall'){
        for(const s of dirs){
          B(x+s*(w/2-2),y+4,z,4,.35,d,edge);G(x+s*(w/2-4),y+4.15,z,Q,()=>rail(0,0,0,d,1.25));
          B(x+s*(w/2-4.02),y+3.97,z,.073,.081,d-.5,'!#79dbe7');
        }
        // Eine Kette gleichfarbiger, versetzter Doppelpfeile führt über die
        // Rolltreppe zum Warenlift. Der Kiosk blockiert den Blick auf Bodentafeln.
        for(let i=0;i<2;i++){
          const a=x+(q.opening.x-x)*(.64+i*.32),v=front-12.62-i*12.2;
          B(a,y+4.78,v,3.22,1.38,.18,dark);
          for(const s of dirs){
            T([a+s*1.45,y+7.7,v],[a+s*1.45,y+5.47,v],.028,steel);
            B(a+s*1.51,y+4.78,v+.13,.097,1.34,.1,'!#56ffe1');
            B(a+s*.29,y+5.11,v+.12,.71,.14,.089,'!#56ffe1',0,0,-s*.53);
          }
          S(a,y+4.48,v+.12,2.73,.55,'WARENLIFT','#175e59','#b8ffe4');
        }
      }
      if(kind==='flat'||kind==='inn'||kind==='lounge')B(x,y+.018,z-2,6.2,.03,4.8,'#773d36');
      if(kind==='theatre'){
        C(x,y+3.16,z+.5,.09,1.34,steel);C(x,y+2.61,z+.5,.81,.2,edge);C(x,y+2.5,z+.5,.73,.05,cold);
        pool(x,z+.5,4.5,'#ecfff5',.9);
      }
    }

    function track(x,y,z,d){
      for(const a of dirs)B(x+a*.73,y+.057,z,.095,.117,d,edge);
      for(let i=-d/2;i<d/2;i+=.81)B(x,y+.035,z+i,2.44,.069,.2,brown);
    }
    function roofKit(q){
      const {x,y,z,w,d,front,back,kind}=q;
      for(let u=x-w/2+.13;u<x+w/2;u+=2.46){
        B(u,y+.013,z,.028,.027,d,'#26323a');
        B(u+.038,y+.014,z,.022,.028,d,'#81878a');
        for(let j=1;j<d;j+=4.25)B(u+1.21,y+.012,front-j,2.42,.024,.034,'#2e3943');
      }
      for(const a of dirs){
        const edgeX=x+a*(w/2-.47);
        B(edgeX,y+.04,z,.105,.06,d,'#bf8d46');
        for(let j=1;j<d;j+=3.25){
          B(edgeX-a*.21,y+.04,front-j,.31,.065,.42,black);
          B(edgeX-a*.21,y+.08,front-j,.22,.051,.29,cold);
        }
        if(kind==='walkway')continue;
        for(let j=0;j<3;j++){
          const u=edgeX-a*(.36+.25*j);
          C(u,y+.14,z,.105,d-.4,j===0?red:steel,'z');
          for(let s=2.5;s<d;s+=3.7)C(u,y+.14,front-s,.125,.095,black,'z');
        }
        const antennaX=edgeX+a*.43,az=front-6-a*2;
        C(antennaX,y+4.14,az,.094,8.28,steel);
        C(antennaX,y+7.7,az,.11,.32,red);
        for(let j=0;j<5;j++)C(antennaX,y+5+j*.56,az,.042,2.81-j*.34,edge,'x');
        for(const b of dirs){
          T([antennaX,y+6,az],[antennaX,y+.23,az+b*4.5],.025,dark);
          B(antennaX,y+3.7,az+b*.63,.27,2,.52,edge);
        }
        C(antennaX,y+8.3,az,.13,.26,stop);
        glow(antennaX,y+8.53,az,3.1,'#ff4935',3,.96);
        const lx=x+a*(kind==='heliport'?5.7:3.3);
        for(let j=0;j<d-4;j+=4.8){
          B(lx,y+.045,front-2-j,.17,.07,2.74,gold);
          B(lx+a*.22,y+.04,front-1.85-j,.078,.063,2.42,cream);
        }
        const ax=x+a*(w*.27),bz=back+(kind==='heliport'?17:5);
        B(ax,y+.043,bz,2.73,.064,1.94,dark);
        for(let j=0;j<15;j++)B(ax-1.18+j*.17,y+.082,bz,.061,.043,1.65,steel);
        for(const b of dirs)B(ax,y+.076,bz+b*.86,2.66,.058,.09,edge);
        B(ax,y+.091,bz+.88,.51,.056,.12,gold);
        if(kind==='heliport'){
          const dx=ax-a*2.4;
          for(let k=0;k<2;k++){
            let px=dx,pz=front-1.8;
            for(let j=1;j<=19;j++){
              const bx=dx+Math.sin(j*.45)*1.31+.14*k,bz=front-1.8-j*1.07;
              T([px,y+.063,pz],[bx,y+.063,bz],.038,k?black:'#8f4328');px=bx;pz=bz;
            }
          }
        }
        for(let i=0;i<3;i++){
          const px=edgeX-a*.49,py=front-4-i*(d-8)*.5;
          C(px,y+.29,py,.15,.58,steel);C(px,y+.63,py,.12,.19,stop);
          glow(px,y+.72,py,2.8,'#ff512b',3);pool(px,py,3.9,'#ff7043',.46);
        }
      }
      if(kind==='heliport'){
        for(const a of dirs){
          const u=x+a*8.1;
          for(let k=0;k<14;k++)B(u+a*(k%2)*.02,y+.073,front-3-k*1.12,.92,.068,.35,k%2?black:gold,.6*a);
          for(let k=0;k<4;k++){
            const az=front-1.2-k*4.8;
            B(x+a*3.94,y+.082,az,.32,.071,.9,'!#a6dfff');
            pool(x+a*3.94,az,5.1,'#4a90db',.43);
          }
        }
        for(let i=0;i<21;i++)B(x+(i-10)*.62,y+.067,front-1.2,.39,.06,.92,i%2?black:gold,.31);
      }
    }
    function zone(q){
      const {x,y,z,w,d,kind,rise,front,back,opening}=q;
      const roof=['roof','aircon','walkway','heliport'].includes(kind)||(kind==='ramp'&&level===7);
      const wide=q.wing?{...q,x:x+q.wing.dir*q.wing.w/2,w:w+q.wing.w}:q;
      if(q.wing){
        const f=q.wing, covered=['triage','cafe','ski','escape'].includes(f.theme);
        if(covered&&!q.inside)B(f.x,y+3.56,z,f.w,.24,d-.15,f.theme==='triage'?'#9a5743':steel);
        for(const a of dirs){
          const az=z+(d*.5-3.15)*a;
          if(covered){
            B(f.x,y+3.04,az,f.w,.38,.17,dark);
            for(const s of dirs)B(f.x+s*(f.w/2-.23),y+1.59,az,.14,3.2,.14,edge);
          }
          S(f.x,y+2.94,az+a*.22,Math.min(4.2,f.w*.71),.55,f.sign.toUpperCase(),f.theme==='triage'?red:dark,cream,a===1?0:pi);
          lamp(f.x,y+2.84,az-a*1.1,f.theme==='cafe'?'#ffad67':'#c1e2ed',5.6);
        }
        if(f.theme==='triage'||f.theme==='nurse'){
          for(const a of dirs)G(f.sideX+.19*a,y+1.91,z+1.8,a*Q,()=>cross(0,0,0,1.45,stop));
          pool(f.x,z,4.6,'#ff5743',.46);
        }
      }
      if(roof&&!rise)roofKit(wide);
      if(q.bend)L.crossing(q,{map,rand,B,O,R,C,ring,T,G,S,shadow,pool,glow,lamp,backup,splinters,clock,rail,windowBay,stoneTree,pine});
      else if(q.inside)interior(wide);
      else if(streets[kind])for(const a of dirs){
        const edge=kind==='depot'?{...wide,d:d-6.6,z:z+3.3}:wide;
        sideStreet(edge,a);
      }
      else for(const a of dirs){
        const sx=wide.x+a*wide.w/2;
        if(roof||kind==='bridge'){
          if(roof)G(sx,y,z,Q,()=>{if(!rise)rail(0,0,0,d,1.24,edge);});
          if(roof&&kind!=='walkway'){
            for(let j=0;j<6;j++){
              const h=rand()*16+10;
              const cz=front-j*d/6;
              B(sx+a*(13+j%2*9),h/2-19,cz,9,h,8,dark);
              for(let k=1;k<6;k++)B(sx+a*(13+j%2*9-4.51),h-19-k*2.9,cz,.07,1.1,6.8,rand()<.3?warm:glass);
            }
          }
        }else if(['blizzard','slope','forest','woods','timber'].includes(kind)){
          B(sx+a*8,y+rise/2-2,z,16,3.4+Math.abs(rise)*.2,d,snow?'#b9ced7':'#425541');
          for(let j=0;j<d;j+=1.7){
            const u=sx+a*(1.45+rand()*9),sz=front-Math.max(3,Math.min(d-3,j));
            pine(u,map.floor(u,sz)-1,sz,6+rand()*9);
            R(sx+a*1.2,map.floor(sx,sz),sz,3.2,2+rand()*3,3.4,'#50616a',rand());
          }
        }else{
          B(sx,y+rise/2+1,z,.25,3+Math.abs(rise),d,steel);
          if(kind==='ramp')B(sx,y+1,z,.29,.17,d,gold);
        }
      }
      if(kind==='bridge'){
        B(x,y-5,z,135,.2,d-1,'#335665');
        for(let j=0;j<56;j++)B(x+rand()*80-40,y-4.85,front-rand()*d,rand()*5,.03,.2,'#809fae');
        moving(()=>{
          B(x,y-.36,z,w,.61,d,dark);
          for(const a of dirs){
            const u=x+a*w/2;
            G(u,y,z,Q,()=>rail(0,0,0,d,1.24,edge));
            for(let j=0;j<d;j+=4){
              T([u,y,front-j],[u,y+3,front-j-4],.11,red);
              T([u,y+3,front-j],[u,y,front-j-4],.11,red);
              B(u,y+3,front-j-2,.22,.21,4,red);
              B(u,y-1,front-j-2,.29,1.53,4,red);
              B(x,y-.71,front-j,w,.43,.31,steel);
            }
          }
        },(node,s)=>{
          const a=bridgeAngle(s);
          node.rotation.x=-a;
          node.position.set(0,y-y*Math.cos(a)-back*Math.sin(a),back+y*Math.sin(a)-back*Math.cos(a));
        });
      }
      if(rise){
        const n=Math.ceil(Math.abs(rise)/.16);
        if(kind==='stairs'||kind==='escalator')for(let j=0;j<n;j++){
          const a=y+rise*(j+.5)/n;
          B(x,a,front-d*(j+.5)/n,w,.15,d/n+.008,kind==='stairs'?edge:steel);
          B(x,a+.081,front-d*j/n,w,.018,.057,gold);
        }
        for(const a of dirs){
          const sx=x+a*(w/2-.25);
          T([sx,y+1,front],[sx,y+1+rise,back],.079,kind==='escalator'?black:edge);
          for(let j=0;j<=8;j++)B(sx,y+.5+rise*j/8,front-d*j/8,.067,1,.067,steel);
        }
      }
      if(['avenue','portal','square','suburb','street','petrol','hospital','garage','deck','tunnel','wrecks'].includes(kind)){
        for(let s=2;s<d;s+=5.4)B(x,y+.014,front-s,.13,.016,2.47,cream);
        for(const a of dirs)B(x+a*Math.min(4.5,w*.33),y+.014,z,.084,.015,d,'#c0904e');
        if(!['roof','aircon','heliport'].includes(kind))for(let j=-3;j<=3;j++)B(x+j*.93,y+.02,front-d*.69,.53,.025,2.95,'#c6964d');
        if(kind==='garage'||kind==='deck')for(let j=1;j<d;j+=3.2)for(const a of dirs)B(x+a*8.1,y+.02,front-j,5.9,.018,.11,cream);
      }
      if(['yard','crossing','depot','platform'].includes(kind)){
        for(const a of dirs){
          const siding=a>0&&((kind==='platform'&&map.scene?.kind==='train')||(kind==='depot'&&map.scene?.kind==='wagon'));
          track(siding?map.scene.x:x+a*(w*.5-3.65),y,z,d);
        }
        for(let j=0;j<d;j+=12){
          for(const a of dirs)B(x+a*(w/2-.4),y+3.8,front-j,.2,7.6,.21,dark);
          B(x,y+7.3,front-j,w,.21,.19,dark);
        }
        for(const a of dirs)C(x+a*(w/2-3.7),y+6.2,z,.028,d,black,'z');
      }
      if(kind==='petrol'){
        B(x,y+5.1,front-13,18,.46,14.3,red);B(x,y+5.24,front-13,18.15,.135,14.44,warm);
        S(x,y+5.1,front-5.79,5.1,.84,'RIED • OIL',red,cream);
        for(const a of dirs)for(const j of [9,17]){B(x+5*a,y+3.51,front-j,.35,2.85,.37,edge);lamp(x+3*a,y+4.76,front-j,'#ffffd8',6);}
      }
      if(kind==='heliport'){
        for(const s of dirs)for(let j=0;j<6;j++){
          const u=x+s*8.21,v=back+2.35+j*1.94;
          C(u,y+.13,v,.17,.24,stop);glow(u,y+.37,v,1.85,'#ff502a',3);
        }
      }
      if(kind==='cable'){
        for(const a of dirs)B(x+a*4.4,y+.05,z,.35,.09,d,gold);
      }
      if(kind==='tunnel'||kind==='wrecks'){
        for(let s=3;s<d;s+=6)for(const a of dirs){B(x+a*(w/2-.13),y+.87,front-s,.15,.21,.26,warm);glow(x+a*(w/2-.24),y+.9,front-s,1.06,'#fdb867');}
      }
      if(kind==='portal'){
        // Eine vorspringende, schneebedeckte Betonlaibung schliesst den
        // Felshang ab. Die lichte Weite entspricht genau dem Durchgang.
        const u=opening.x;
        for(const s of dirs){
          const sx=u+s*(opening.w*.5+.82);
          B(sx,y+2.27,back+.09,1.19,4.54,.71,'#596572');
          B(sx,y+.64,back+.46,1.19,1.28,.13,dark);
          for(let i=0;i<4;i++)B(sx,y+.28+i*.44,back+.55,.47,.12,.07,gold,0,0,s*.39);
          for(let j=0;j<5;j++){
            const dx=x+s*(w*.5+1.3+j%2*1.55),v=front-2-j*4.9;
            pine(dx,y+.46,v,5.22+(j*2.76)%6);
          }
        }
        B(u,y+4.54,back+.23,opening.w+3.54,.6,1.52,steel);
        B(u,y+4.94,back+.22,opening.w+3.81,.27,1.73,'#bfdae3');
        S(u,y+4.57,back+1.02,4.11,.51,'GALERIE  /  NORD',dark,'#d2daf1');
        for(let j=-2;j<=2;j++)B(u+j*1.27,y+4.1,back+.68,.84,.082,.22,j%2?cold:warm);
      }
      if(!rise&&kind!=='bridge')for(let i=0;i<d*1.15;i++){
        const u=x+(rand()-.5)*(w-2),v=z+(rand()-.5)*d;
        if(i%4===0)B(u,y+.022,v,.24,.008,.31,pick([cream,edge,'#b1a891']),rand()*6);
        else if(i%4===1)O(u,y+.055,v,.085,.11,.18,pick([brown,steel,red]),rand()*pi);
        else if(i%3===2)B(u,y+.019,v,rand()*.5,.024,.02,brown,rand()*6);
      }
      if(opening){
        const a=opening.x,b=back,H=y+rise,W=opening.w,ix=opening.index;
        const gallery=level===10;
        const color=opening.safe?'#217e6d':ix>=0?'#92552c':gallery?'#164536':'#14484b';
        const next=zones[zones.indexOf(q)+1];
        const U=opening.frame?Math.max(4.4,q.inside?ceilingHeight(q):0,next.inside?ceilingHeight(next):0):3.7;
        for(const j of dirs){
          B(a+j*(W/2+.1),H+1.57,b,.23,3.19,.46,dark);
          B(a+j*(W/2+.1),H+1.66,b+.243,.084,2.4,.043,opening.safe?'!#91f2b5':warm);
        }
        if(opening.frame){
          const left=Math.min(q.left,next.left),right=Math.max(q.right,next.right);
          B((left+right)/2,H+(U+3.08)/2,b,right-left,U-3.08,.37,steel);
        }
        B(a,H+3.13,b,W+.44,.28,.5,dark);
        S(a,H+(gallery?3.53:3.36),b+.32,Math.min(5.2,W+1.3),gallery?.62:.68,'↑   '+opening.label.toUpperCase(),color);
        S(a,H+3.34,b-.32,3.52,.63,q.label.toUpperCase(),dark,cream,pi);
        B(a,H+2.98,b+.3,2,.075,.2,light);
        pool(a,b+.7,4.7,opening.safe?'#5dffaf':gallery?'#86b7e5':'#ffb674',.89);
        glow(a,H+2.85,b+.45,gallery?1.7:2.9,'#ffd19c',0,gallery?.29:.47);
        if(gallery){
          // Kühles Streiflicht hinter der Schwelle trennt die Silhouette
          // eines Gegners im Durchgang vom höher gesetzten grünen Wegweiser.
          pool(a,b-1.88,5.52,'#98d3ee',.83,.76);
          for(const side of dirs)for(let j=0;j<3;j++){
            B(a+side*(W*.5+.31),H+.71+j*.53,b+.31,.24,.12,.05,'!#94e2d4',0,0,-side*.55);
          }
        }
        if(ix>=0){
          const block=blocks[ix],gate=block.gate,wooden=block.mat==='wood';
          const task=tasks[gate];
          if(task?.kind==='bridge'){
            moving(()=>{
              B(a,H+1,b,W,.25,.18,cream);
              for(let j=0;j<8;j++)B(a+(j-3.5)*W/8,H+1,b+.1,.28,.26,.04,red,0,0,-.5);
              for(const i of dirs)B(a+i*W*.37,H+.66,b,.12,1.36,.12,black);
            },(node,s)=>{node.visible=s.stage<=gate;});
            return;
          }
          if(task?.kind==='lift'){
            // Durchlader. Hinter dem Schachtgitter fährt die Kabine ein.
            B(a,H+4.28,b+.31,W+1.15,.82,.43,dark);
            S(a,H+4.28,b+.55,W-.42,.74,level===5?'WARENLIFT':'PERRONLIFT','#155d57','#bcffe5');
            pool(a,b+1.2,5.14,'#5de9dd',.77);
            for(const dir of dirs){
              const u=a+dir*(W/2+.37);
              B(u,H+2.3,b+.32,.35,4.61,.55,dark);
              B(u,H+2.35,b+.62,.102,4.43,.089,'!#5dffda');
              B(a+dir*.56,H+4.95,b+.49,1.39,.18,.14,'!#5dffda',0,0,-dir*.43);
              B(a+dir*W*.47,H+1.53,b-.75,.15,3.14,1.47,black);
              C(a+dir*W*.38,H+1.52,b-.8,.043,3.1,edge);
            }
            moving(()=>{
              B(a,H+.033,b-.73,W,.12,1.5,steel);
              B(a,H+2.81,b-.77,W,.18,1.5,steel);
              for(const dir of dirs){
                B(a+dir*W*.43,H+1.4,b-.73,.19,2.78,1.43,edge);
                B(a+dir*W*.37,H+1.02,b-.73,.065,.12,1.5,gold);
                B(a+dir*W*.28,H+2.66,b-.77,1.12,.085,.49,light);
              }
              for(let k=0;k<14;k++)B(a+(k-6.5)*W/14,H+.12,b-.13,.22,.16,.22,k%2?gold:black);
            },(node,s)=>{
              const distance=s.stage>gate?0:s.stage===gate&&s.defend>0?s.defend/task.seconds:1;
              node.position.y=-3.4*distance;
            });
          }
          // Bei einem Wiedereinstieg sind offene Türen schon an ihrem
          // Endpunkt. Nur Zustandswechsel nach dem ersten Bild animieren.
          let firstFrame=true;
          moving(()=>{
            if(task?.kind==='lift'){
              for(let j=0;j<16;j++)B(a+(j-7.5)*W/16,H+1.51,b,.075,3.02,.073,edge);
              B(a,H+1,b,W,.19,.16,dark);B(a,H+2.48,b,W,.18,.16,dark);
              return;
            }
            B(a,H+1.46,b,W,2.94,.21,wooden?brown:opening.safe?'#186552':'#526373');
            for(let j=0;j<12;j++)B(a,H+.14+.24*j,b+.114,W,.045,.04,wooden?wood:dark);
            for(const j of dirs){
              B(a+j*W*.25,H+1.81,b+.16,W*.31,.57,.12,black);
              B(a+j*W*.25,H+1.81,b+.23,W*.28,.46,.04,glass);
              B(a+j*.21,H+1.14,b+.21,.055,.51,.09,edge);
            }
            B(a,H+.3,b+.14,W,.23,.12,gold);
          },(node,s,t,dt)=>{
            const open=s.open[ix]||(gate!==undefined&&s.stage>gate);
            const travel=firstFrame?Math.max(W,3.14):dt*6;
            firstFrame=false;
            if(gate!==undefined&&tasks[gate].kind==='lift'){
              node.position.x=Math.max(-W,Math.min(0,node.position.x+(open?-travel:travel)));
              node.visible=node.position.x>-W+.02;
            }else{
              node.position.y=Math.min(3.14,Math.max(0,node.position.y+(open?travel:-travel)));
              node.visible=node.position.y<3.02;
            }
          });
        }
      }
    }
    for(const q of zones)zone(q);
    // Bergrücken, Dächer und Hochkran schliessen die Gassen oberhalb der Traufe.
    for(let j=0;j<50;j++){
      const a=j*pi/25,{x1,x2,z1,z2}=map.bounds;
      const x=(x1+x2)/2+Math.cos(a)*((x2-x1)*.78+31),z=(z1+z2)/2+Math.sin(a)*((z2-z1)*.78+31);
      const h=16+rand()*31;
      if(level===11&&z<z1-12){rand();continue;}
      R(x,-4,z,33,h+12,45,'#4f6876',rand());
      if(snow){C(x,h*.43,z,13,h*.72,'#7d98a5','y','cone');C(x,h*.65,z,5,h*.29,'#c5d8de','y','cone');}
    }
    if(level<=7&&level!==5)for(const q of zones.filter(q=>!q.inside).slice(0,2)){
      const x=q.right+(q.wing?.w||0)+9,z=q.z;
      for(const a of dirs)B(x+a*.56,7,z,.13,17,.13,'#cd8250');
      for(let j=0;j<10;j++)T([x-.56,j*1.5,z],[x+.56,j*1.5+1.44,z],.061,'#cd8250');B(x+6,15,z,23,.77,.91,'#ba7134');
      for(let j=0;j<8;j++)T([x-4+j*2.8,15.38,z],[x-2.6+j*2.8,16.42,z],.063,gold);
      T([x-5,16.4,z],[x+17,16.4,z],.067,gold);T([x,18,z],[x+15,16.4,z],.044,dark);
      C(x,16.8,z,.14,3,dark);glow(x,18.3,z,2.6,'#ff4021',3);
    }
    // Der Durchgang bleibt frei. Der Warnzustand gehört zur Partie, so
    // dass ein späterer Einstieg auch ohne das ursprüngliche Signal stimmt.
    if(map.sensor){
      const b=blocks[map.sensor.index],{x,y,z,w,d}=b;
      shadow(x,z,w,d,0,.81);
      G(x,y,z,0,()=>{
        B(0,.08,0,w,.16,d,black);
        B(0,.89,-.042,w-.08,1.69,d-.1,dark);
        B(0,1.32,-.027,w,.93,d-.054,'#ae3221');
        B(0,1.754,0,w,.098,d,steel);
        for(const side of dirs){
          B(side*.351,.53,.146,.046,.73,.035,edge);
          B(side*.374,1.293,.168,.055,.807,.065,cream);
          G(0,0,0,side===1?0:pi,()=>{
            S(0,1.571,.165,.664,.227,'ALARM','#831f17','#ffffda');
            B(0,1.221,.164,.641,.422,.026,black);
            C(-.117,1.22,.182,.141,.041,gold,'z');
            C(-.117,1.22,.209,.108,.037,red,'z');
            for(let i=0;i<6;i++)B(.188,1.1+i*.048,.19,.154,.018,.021,steel);
            for(let i=0;i<4;i++)B(-.21+i*.143,.699,.153,.072,.152,.018,gold,0,0,-.47);
          });
        }
        for(let i=0;i<4;i++)B(0,.249+i*.056,.133,.545,.024,.031,black);
        C(0,1.871,0,.182,.128,black);C(0,2.03,0,.148,.226,'#754834');
        C(0,2.157,0,.179,.046,steel);
        for(const side of dirs)C(side*.171,2.024,0,.013,.256,black);
        for(const [phase,color] of [['warning','#ffc324'],['active','#ff3322']]){
          moving(()=>{
            C(0,2.04,0,.161,.213,'!'+color);
            glow(0,2.042,.152,phase==='warning'?2.85:3.37,color,3,.94);
            for(const side of dirs)B(side*.373,1.29,.205,.045,.8,.023,'!'+color);
            if(phase==='warning')S(0,.917,.174,.641,.163,'AUS','#ffcf38','#221c13');
          },(node,s)=>node.visible=s.incident?.kind==='alarm'&&s.incident.phase===phase&&
            (!s.incident.until||s.time<s.incident.until)).name='Alarmfeld '+phase;
        }
        moving(()=>B(.23,1.396,.19,.091,.041,.021,'!#f2b74f'),
          (node,s)=>node.visible=s.incident?.kind==='alarm'&&s.incident.phase==='armed').name='Alarmfeld armed';
      });
    }
    function relayBox(p,i){
      const r=p.relay,x=r.x,z=r.z-.7,y=map.floor(x,z);
      const dx=r.x-p.x,dz=r.z-p.z,distance=Math.hypot(dx,dz);
      const angle=Math.atan2(dx,dz),face=Math.atan2(p.x-x,p.z-z);
      const active=s=>s.stage===i&&s.relay?.stage===i&&s.relay.ready&&!s.relay.done;
      const complete=s=>s.relay?.stage===i&&s.relay.done;
      shadow(x,z,1.02,.48,0,.86);
      G(x,y,z,0,()=>{
        B(0,.09,0,.9,.18,.44,black);
        B(0,.59,0,.42,1.14,.31,dark);
        for(const a of dirs)B(a*.164,.65,0,.048,1.08,.33,steel);
        B(0,1.24,0,.9,.78,.44,dark);
        for(const a of dirs)G(0,0,0,a===1?0:pi,()=>{
          B(0,1.24,.221,.837,.68,.025,steel);
          B(-.123,1.24,.242,.51,.54,.027,black);
          B(-.123,1.24,.262,.17,.39,.054,red);
          C(-.124,1.36,.309,.056,.32,edge,'x');
          for(let n=0;n<3;n++)B(.276,1.41-.168*n,.252,.139,.069,.055,n===2?cream:dark);
          for(let n=-2;n<=2;n++)B(n*.057,.43,.17,.032,.099,.018,gold,0,0,-.34);
        });
        C(0,1.94,0,.044,.68,black);
        G(0,0,0,face,()=>{
          B(0,1.94,0,2.1,.47,.116,black);
          for(const a of dirs)S(0,1.94,a*.065,1.96,.403,r.sign,'#182832','#f4e4bf',a===1?0:pi);
          for(const a of dirs)B(a*1.01,1.94,0,.051,.4,.126,edge);
        });
        C(0,2.246,0,.152,.084,black);C(0,2.363,0,.129,.17,steel);
      });
      // Die Richtung ist vom Standpunkt am ersten Schalter aus lesbar.
      // Diese Laufspur verschwindet auch bei einem Netzbild nach Abschluss.
      moving(()=>{
        C(x,y+2.367,z,.137,.182,'!#ffb432');glow(x,y+2.44,z,3.68,'#ff9e21',3,.98);
        G(x,y,z,face,()=>{
          for(const side of dirs)B(side*1.013,1.94,0,.067,.46,.147,warm);
          B(0,1.711,0,2.08,.048,.15,warm);
        });
        const n=Math.ceil(distance/1.47);
        for(let j=1;j<n;j++){
          const u=p.x+dx*j/n,v=p.z+dz*j/n;
          G(u,map.floor(u,v)+.038,v,angle,()=>{
            for(const side of dirs)B(side*.133,0,0,.355,.014,.089,'!#edaa39',side*.68);
          });
        }
      },(node,s)=>node.visible=active(s)).name='Zusatzpult aktiv '+r.sign;
      moving(()=>{
        C(x,y+2.367,z,.137,.182,'!#72ffd2');glow(x,y+2.44,z,1.94,'#65e8b6',0,.55);
        G(x,y,z,face,()=>B(0,1.71,0,2.08,.048,.15,'!#76e3b4'));
      },(node,s)=>node.visible=complete(s)).name='Zusatzpult erledigt '+r.sign;
    }
    for(const [i,p] of tasks.entries()){
      if(p.relay)relayBox(p,i);
      const x=p.x,z=p.z-.7,y=map.floor(x,z);
      B(x,y+.64,z,.25,1.28,.27,dark);B(x,y+1.25,z,.96,.72,.36,steel);
      B(x,y+1.25,z+.19,.83,.59,.045,black);B(x-.1,y+1.31,z+.22,.5,.3,.042,'!#61d6a0');
      B(x+.28,y+1.21,z+.236,.14,.17,.08,red);B(x,y+.08,z,.78,.16,.56,black);
      T([x+.28,y+1.52,z],[x+.29,y+2.14,z],.022,black);
      S(x,y+1.78,z+.15,2.05,.41,({lift:'LIFT',power:'NOTSTROM',signal:'NOTRUF',radio:'FUNK  7',gondola:'SEILBAHN',bridge:'BRÜCKE',vent:'ABLUFT',shutter:'TOR'})[p.kind],gold,black);
      pool(x,z,2.45,'#ffa427',.79);
      moving(()=>{B(x,y+2.03,z,.46,.15,.25,warm);glow(x,y+2.04,z+.23,3.7,'#ffbd44',3);},(node,s)=>node.visible=s.stage===i&&!(s.defend>0));
    }
    for(const p of items)if(p.kind==='burn'){
      pool(p.x,p.z,8.2,'#ff570b',1);pool(p.x,p.z+1.34,4.81,'#ff6e12',.79,.57);
      glow(p.x,map.floor(p.x,p.z)+.96,p.z,6.7,'#ff6622',2,.98);
    }

    function wheel(x,y,z,r){
      C(x,y,z,r,.22,black,'x');C(x+Math.sign(x)*.114,y,z,r*.64,.06,edge,'x');
      C(x+Math.sign(x)*.16,y,z,r*.29,.07,dark,'x');
    }
    function car(type,index){
      const long=['bus','firetruck','lorry'].includes(type),van=type==='van'||type==='medic';
      const wide=long?2.58:van?2.29:1.89,len=long?8.62:van?5.8:type==='compact'?3.92:4.65;
      const f=len/2, side=wide/2, emergency=['police','medic','firetruck'].includes(type);
      const body=type==='firetruck'?red:emergency?cream:type==='bus'?'#be4232':pick(['#a99f92','#47747b','#993c34','#576980','#a98554','#4b545a']);
      const h=long?3.12:van?2.52:1.45;
      B(0,.46,0,wide*.91,.33,len,black);B(0,.77,0,wide,.65,len,body);
      if(long||van){
        B(0,1.78,0,wide,h-1.05,len-.1,body);B(0,h,0,wide+.04,.12,len-.16,edge);
        B(0,h*.7,f-.025,wide*.89,h*.35,.12,glass,0,-.08);
        B(0,h*.7,f+.025,.08,h*.37,.09,black);
        for(const a of dirs){
          if(type==='bus'){
            for(let i=0;i<7;i++)B(a*side,h*.68,-f+.68+i*1.19,.06,1.27,1.09,glass);
            B(a*side,1,0,.09,.35,len,cream);
          }else{
            B(a*side,h*.71,f-.99,.057,1.06,1.68,glass);
            if(type==='firetruck')for(let j=0;j<9;j++)B(a*side,1.21+j*.17,-1.12,.12,.13,5.2,edge);
            if(type==='medic'){B(a*side,1.7,-.93,.11,.32,1.28,red);B(a*side,1.7,-.93,.115,1.21,.33,red);}
          }
        }
        if(type==='bus')S(0,2.89,f+.09,2,.32,'DIENSTFAHRT',black,gold);
        if(type==='firetruck')for(const a of dirs)B(a*.66,h+.23,0,.14,.17,7.8,edge);
      }else{
        B(0,1.2,-.21,wide*.89,.53,len*.57,glass);B(0,1.5,-.27,wide*.89,.105,len*.52,body);
        B(0,1.21,f*.48,wide*.86,.68,.077,glass,0,-.58);
        B(0,1.22,-f*.66,wide*.87,.61,.11,glass,0,.49);
        for(const a of dirs){
          for(let j=-1;j<=1;j++)B(a*side*.89,1.25,j*f*.49-.22,.092,.58,.13,body,0,-j*.36);
          B(a*(side+.073),1.07,.61,.21,.13,.25,dark);B(a*side,.82,-.28,.055,.063,.26,edge);
        }
        if(type==='police'){
          B(0,1.118,f*.71,wide*.67,.052,1.14,'#275f9a');S(0,.75,f+.04,1.19,.26,'POLIZEI','#1a4478');
          for(const a of dirs)B(a*side,.76,0,.06,.25,len,'#285ea1');
        }
      }
      const broken=!emergency&&(long||index%3!==0||level===0);
      for(const a of dirs){
        for(const b of dirs)wheel(a*(side-.068),long?.52:.365,b*f*.65,long?.51:.36);
        const intact=!broken||a===1;
        B(a*side*.73,.84,f+.056,wide*.21,.19,.12,intact?light:black);
        B(a*side*.74,.79,-f-.037,wide*.19,.24,.12,stop);
        if(intact){
          glow(a*side*.73,.86,f+.18,2.15,'#ffd699',0,.42);
          pool(a*side*.73,f+1.35,4.88,'#ffcf80',.53,.32);
        }
      }
      B(0,.42,f+.068,wide,.15,.15,dark);B(0,.56,f+.138,.53,.14,.05,cream);
      if(type!=='police'){
        for(let i=0;i<4;i++)B(0,.71+i*.053,f+.074,wide*.44,.037,.07,black);
      }
      if(!long&&!van){
        B(0,1.035,f*.75,wide*.92,.112,len*.24,body,0,.096);
        for(const a of dirs){
          B(a*side*.83,1.26,f*.46,.074,.72,.09,body,0,-.58);
          B(a*side,.64,.28,.026,.57,.025,dark);
          B(a*side,.42,0,.06,.09,len*.61,steel);
          B(a*side*.41,1.11,f*.595,.57,.029,.058,black,-.27);
        }
        if(type==='estate'){
          G(-side,.04,.91,.76,()=>{
            B(0,.73,-.54,.11,.61,1.17,body);
            if(map.scene?.kind!=='glass'||!L.sceneProp?.(map,blocks[index]))B(0,1.24,-.54,.082,.46,1.17,glass);
            B(0,1.47,-.54,.09,.06,1.17,body);
          });
        }
      }
      if(broken){
        const cy=long||van?h*.7:1.21,cz=long||van?f+.057:f*.48+.066;
        const slope=long||van?-.081:-.654;
        B(-.32,cy,cz,.11,.091,.025,black,0,Math.atan(slope),.47);
        for(let j=0;j<8;j++){
          const a=j*.785+index*.58,r=(long||van?.33:.165)*(1+(j%4)*.11);
          const vx=Math.cos(a)*r,vy=Math.sin(a)*r;
          T([-.32,cy,cz],[-.32+vx,cy+vy,cz+vy*slope],.008,'#afcbd5');
          if(j%2===0)T([-.32+.54*vx,cy+.54*vy,cz+.54*vy*slope],[-.32+vx*.7+.04,cy+vy*.91,cz+vy*.91*slope],.007,edge);
        }
        B(-side*.77,.81,f+.119,.33,.073,.12,steel,0,0,-.28);
        B(-side*.59,.44,f+.184,wide*.44,.17,.17,black,-.21,0,.13);
        splinters(-side*.84,f+.62,21);
        for(let j=0;j<5;j++)B(side+.021,.55+j*.068,f*.31+j*.12,.035,.026,.47+j*.07,j%2?edge:black,0,.12);
        if(!long&&!van){
          B(-side*.43,1.18,f*.79,.83,.069,f*.46,body,-.03,.21,-.071);
          B(-side*.34,1.152,f*.95,.49,.067,.16,black);
        }else{
          for(const a of dirs){
            B(a*(side+.16),2.19,f-.12,.31,.52,.17,black);
            T([a*side,2.43,f-.25],[a*(side+.24),2.37,f-.13],.044,steel);
            B(a*(side+.042),1.38,f-.89,.063,.18,1.63,dark);
          }
          for(let j=0;j<6;j++)B(0,1.024+j*.082,f+.028,wide*.51,.047,.085,black);
          if(type==='bus'){
            for(const s of dirs){
              B(s*(side+.043),2.12,-.03,.084,1.3,2.4,black);
              for(let j=0;j<7;j++)B(s*(side+.079),1.44-j%3*.17,-1.04+j*.31,.06,.66+j%3*.29,.32,j%2?'#231e1f':'#3d2d2a');
              splinters(s*(side+.46),.66);
            }
          }
        }
      }
      if(emergency){
        B(0,h+.16,.21,1.41,.11,.36,black);
        for(const a of dirs){B(.48*a,h+.26,.21,.49,.16,.32,'!#6cbbff');glow(.48*a,h+.34,.44,5.35,'#388aff',1,1.25);glow(a*.31,h+.31,.54,1.5,'#93d9ff',1,1.4);}
      }
    }
    function supplies(u,y,z,n){
      for(let j=0;j<n;j++){
        if(rand()<.19)continue;
        const c=pick(products),x=u+j*.25,h=.15+.17*rand();
        if(j%3===0)C(x,y+h/2,z,.098,h,c);
        else B(x,y+h/2,z,.196,h,.2,c);
        B(x,y+h*.51,z,.203,h*.23,.208,cream);
      }
    }
    function stationProps(p){
      const {kind:k,variant:v,w,d,h}=p,ar=typeof v==='number'?v:0;
      switch(k){
        case 'wall':
          // Am Ende der drei Finale liegt statt der Mauer die sichtbare
          // Andockkante aus world-vehicles.js auf demselben Kollisionsrand.
          if(v==='end'&&map.rescue&&L.rescueVehicle)break;
          B(0,h/2,0,w,h,d,v==='fence'?dark:v==='safe'?'#536567':'#646d71');
          B(0,h*.92,0,w,.14,d+.07,edge);B(0,.42,0,w,.83,d+.06,dark);
          for(let i=.29;i<w;i+=2.3)B(i-w*.5,h*.5,0,.12,h+.12,d+.15,steel);
          if(w>4&&v!=='safe'){
            const q=map.zoneAt(p.x,p.z);
            const warnings=['ABSPERRUNG','UMLEITUNG','BETRETEN VERBOTEN','SPERRZONE'];
            const posters=['EVAKUATION   /   17.15','HILFE   144','ZIVILSCHUTZ','VERMISST   /   2 PERSONEN','IST HIER NOCH JEMAND?'];
            if(v==='fence'||v==='back')S(0,1.61,d/2+.097,Math.min(w*.73,3.45),.54,v==='fence'?pick(warnings):'KEIN ZUTRITT',v==='back'?red:dark);
            else if(p.x<q.x){
              S(-.37,1.57,d/2+.12,2.34,.48,pick(posters),cream,brown);
              for(let i=0;i<5;i++)B(-.95+rand()*1.74,.87+rand()*.41,d/2+.125,.29+rand()*.22,.38,.012,pick([cream,edge,'#aa8f74']),0,0,rand()*.7-.33);
            }else {
              const u=q.kind==='lounge'?1.81:q.kind==='diner'?-1.42:.3;
              B(u,1.16,d/2+.13,1.06,1.63,.23,dark);
              for(const a of dirs)C(u+.04+a*.24,1.21,d/2+.3,.168,1.16,a===-1?red:steel);
              S(u,2.07,d/2+.23,1.15,.27,'NOTRUF',red,cream);
            }
            if(h>3.8)for(let x=-w/2+1.46;x<w/2-.94;x+=3.2)windowBay(x,2.91,d/2,1.56,.98,false,rand()<.34);
          }break;
        case 'car':car(v,p.index);break;
        case 'lamp':
          C(0,2.34,0,.085,4.68,dark);C(0,.48,0,.16,.96,steel);T([0,4.38,0],[.85,4.74,0],.076,steel);
          B(.89,4.7,0,.89,.19,.4,dark);B(.89,4.59,0,.73,.13,.34,warm);
          glow(.89,4.5,0,4.8,'#ffc17f',0,.95);break;
        case 'bicycle':case 'motorbike':
          for(const a of dirs){ring(0,.39,.67*a,.41,black,'x');T([0,.39,.67*a],[0,.98,.41*a],.052,edge);}
          T([0,.4,0],[0,.91,.4],.068,red);T([0,.4,0],[0,.95,-.38],.058,red);T([0,.9,-.4],[0,.9,.38],.049,red);
          C(0,1.09,.41,.037,.67,black,'x');B(0,1,-.33,.27,.13,.51,black);if(k==='motorbike')O(0,.69,0,.72,.8,1.31,red);break;
        case 'tree':if(v)pine(0,0,0,8.6+rand()*4);else stoneTree(0,0,0,6.4);break;
        case 'bench':case 'seat':case 'sofa':{
          const b=k==='bench'?2.1:w,l=k==='bench'?.66:d,c=k==='bench'?wood:k==='seat'?'#426b84':v?'#844339':'#41635c';
          B(0,.49,0,b,.2,l,c);B(0,k==='seat'?.94:.8,-l*.42,b,k==='seat'?.89:.46,.19,c,0,-.11);
          for(const a of dirs){B(a*b*.39,.23,0,.1,.46,l*.8,dark);if(k!=='bench')B(a*(b/2-.1),.58,0,.2,.35,l,c);}
          if(k==='sofa')for(let i=-1;i<=1;i++)O(i*.85,.58,-.1,.91,.33,.87,c);break;
        }
        case 'barrier':
          B(0,.56,0,w,.73,.47,'#dbcbb2');B(0,.17,0,w,.32,.68,steel);
          for(let j=-2;j<=2;j++)B(j*.56,.65,.25,.27,.6,.037,red,0,0,-.31);
          for(const a of dirs)C(a*1.15,1,0,.105,.19,warm);break;
        case 'screen':
          B(0,h/2,0,w,h,d,v==='triage'||v==='nurse'?'#a3b6ae':'#455663');
          B(0,.46,0,w+.05,.54,d,v==='triage'?red:gold);
          B(0,h,0,w+.09,.1,d+.12,edge);
          for(let j=0;j<=d;j+=2.65)B(0,h/2,j-d/2,.45,h+.14,.1,dark);
          for(const a of dirs){
            G(a*(w/2+.08),0,0,a*Q,()=>{
              if(h>1.7){
                S(0,1.73,0,3.62,.49,map.wing.sign.toUpperCase(),dark,cream);
                for(const b of dirs)B(b*d*.36,1.69,0,1.42,.86,.095,glass);
              }
            });
          }
          break;
        case 'sill':
          B(0,h/2,0,w,h,d,steel);B(0,h,0,w+.12,.095,d+.18,cream);
          for(const a of dirs)B(a*(w/2-.065),1.67,0,.14,3.34,.21,wood);
          B(0,2.98,0,w,.75,.21,dark);
          T([-1.3,.93,0],[-.86,1.15,0],.064,'#a9d8de');
          T([1.3,2.63,0],[.83,2.33,0],.068,'#a9d8de');
          B(-.48,.91,0,.42,.08,.11,'#b6dae2',.43);splinters(.29,.63);break;
        case 'partition':case 'pillar':
          B(0,h/2,0,w,h,d,'#a6afa9');B(0,.67,0,w+.032,.45,d+.034,v===2?'#43796f':gold);
          if(k==='pillar')B(0,.14,0,w+.19,.27,d+.18,dark);break;
        case 'swing':
          for(const a of dirs){T([a*2,0,-.81],[a*2,2.64,0],.065,red);T([a*2,0,.81],[a*2,2.64,0],.065,red);
            for(const b of dirs)C(a*.92+b*.37,1.55,0,.017,2.1,steel);B(a*.92,.51,0,.82,.12,.43,gold);}
          C(0,2.61,0,.078,4.26,steel,'x');break;
        case 'slide':
          B(0,1.03,0,1.2,.16,3.8,gold,0,.54);for(const a of dirs){
            B(a*.57,1.19,0,.11,.32,3.8,red,0,.54);C(a*.53,1.16,-1.65,.079,2.32,steel);
          }for(let j=0;j<6;j++)C(0,.29+j*.3,-1.65,.04,1.1,edge,'x');break;
        case 'table':
          if(['flat','diner','lounge'].includes(map.zoneAt(p.x,p.z).kind))break;
          B(0,.78,0,1.78,.13,1.21,wood);
          for(const a of dirs)for(const b of dirs)B(a*.72,.36,b*.41,.093,.73,.08,brown);
          for(const a of dirs){C(a*.49,.87,0,.235,.042,cream);C(a*.53,.96,-.35,.073,.23,v?edge:red);
            B(a*1.04,.48,0,.49,.13,.58,brown);B(a*1.23,.52,0,.094,1.02,.63,wood);}
          C(0,.96,0,.085,.24,glass);C(0,1.14,0,.045,.19,glass);break;
        case 'bed':
          B(0,.55,0,1.48,.25,2.48,edge);B(0,.8,0,1.44,.29,2.43,cream);
          B(0,.94,.44,1.46,.19,1.52,v==='home'?'#947462':'#5c9b9e');O(0,1.02,-.76,1.25,.21,.67,'#deded1');
          for(const a of dirs){B(0,.81,a*1.25,1.56,.81,.093,steel);
            for(const b of dirs){C(a*.57,.28,b*1.1,.054,.55,steel);C(a*.57,.104,b*1.1,.103,.08,black,'x');}}
          break;
        case 'iv':C(0,1.04,0,.026,2.08,edge);C(0,2,0,.023,.44,edge,'x');B(.14,1.81,0,.17,.29,.09,cold);C(0,.06,0,.21,.06,steel);break;
        case 'wheelchair':for(const a of dirs)ring(a*.37,.41,0,.43,black,'x');B(0,.5,0,.73,.12,.7,glass);B(0,.83,-.3,.76,.61,.09,dark);break;
        case 'media':B(0,.36,0,.87,.71,2.77,wood);B(0,1.27,0,.17,1.29,2.14,black);B(.094,1.28,0,.02,1.17,2.01,glass);break;
        case 'sink':case 'kitchen':
          B(0,.48,0,1.19,.96,d,'#94775f');B(0,.98,0,1.24,.094,d,cream);
          for(let i=0;i<d-1;i++)B(.56,.48,-d/2+i+.52,.17,.89,.95,'#c8ab82');
          B(0,1,0,.96,.12,1.23,steel);C(0,1.26,-.52,.041,.51,edge);
          if(k==='kitchen'){B(0,1.1,-d/2+.59,1.39,2.2,1.34,edge);B(.72,1.25,-d/2+.34,.12,.64,.065,dark);
            for(let j=1;j<5;j++)B(0,2.26,-d/2+.74+j,.71,1.02,.94,'#c4a98a');}break;
        case 'case':B(0,.46,0,.61,.85,.44,red);B(0,.91,0,.34,.11,.12,black);for(const a of dirs)B(a*.22,.46,0,.042,.88,.46,black);break;
        case 'counter':
          if(map.zoneAt(p.x,p.z).kind==='diner')break;
          B(0,.5,0,w,.99,d,v===6?'#6caca3':v===7?wood:steel);B(0,1,0,w+.09,.097,d+.14,cream);
          B(.44,1.29,0,.47,.49,.18,black);B(.44,1.31,.1,.39,.33,.039,glass);
          if(v===3)cross(-1.5,.55,d/2+.05,.7,'!#84ffbf');
          if(v===8)C(-.64,1.2,.11,.16,.33,red);
          if(v===6||v===7)S(-.56,.55,d/2+.035,2.1,.49,v===6?'NOTFALL':'RÉCEPTION',dark);break;
        case 'rack':case 'cooler':case 'locker':
          if(k==='locker'&&map.zoneAt(p.x,p.z).kind==='lounge')break;
          B(0,h/2,0,.12,h,d,dark);
          for(const a of dirs){
            B(0,h/2,a*d*.49,w,h,.08,steel);
            if(k==='locker')for(let i=0;i<4;i++){
              const b=-d*.375+i*d*.25;
              B(a*w*.4,h*.5,b,.13,h,d*.24,steel);B(a*w*.49,1.2,b,.065,.1,.28,dark);
            }
          }
          for(let j=0;j<5;j++){
            const y=.17+j*.46;
            B(0,y,0,w,.087,d,edge);
            if(k!=='locker')for(const a of dirs)G(a*w*.36,y+.045,0,a*Q,()=>supplies(-d*.44,0,0,Math.ceil(d*3.4)));
          }
          if(k==='rack')S(0,1.83,d*.5+.057,1.1,.43,v===1?'2.95':v===2?'MED':'04',v===1?red:dark);break;
        case 'cart':
          B(0,.37,0,1.24,.09,.8,steel);for(const a of dirs){B(a*.59,.64,0,.06,.57,.8,edge);for(let j=0;j<7;j++)B(j*.18-.54,.65,a*.37,.038,.54,.04,edge);}
          C(.65,.92,0,.056,.87,red,'z');break;
        case 'clothes':
          C(0,1.71,0,.044,3,edge,'x');for(const a of dirs)C(a*1.42,.84,0,.053,1.71,steel);
          for(let j=0;j<13;j++)B(j*.199-1.18,1.04,0,.18,1.19,.77,pick(products));break;
        case 'ticket':
          B(0,1.1,0,1.28,2.2,.8,red);B(0,1.49,.42,.95,.68,.04,cold);B(0,.71,.43,.69,.13,.11,black);
          S(0,2,.44,1.13,.23,'BILLETTE',red);
          if(level===2&&map.cache&&p.x<map.zoneAt(p.x,p.z).x){
            // Die Wartungsklappen am Wartesaal liegen direkt unter
            // dem neuen, vom Hauptgang aus sichtbaren Vorratsschild.
            B(0,.098,0,1.29,.196,.833,black);
            B(0,1.112,-.411,1.103,1.677,.031,dark);
            for(const a of dirs){
              B(a*.493,1.117,-.438,.037,1.593,.023,steel);
              B(a*.624,1.748,0,.042,.388,.811,cream);
            }
            for(let j=0;j<8;j++)B(0,.387+.061*j,-.442,.82,.031,.041,edge);
            S(0,1.684,-.443,.859,.299,'RIED HB',red,cream,pi);
            B(0,1.122,-.445,.747,.442,.038,steel);
            for(const a of dirs)B(a*.263,1.119,-.474,.086,.034,.027,dark);
            B(0,2.15,0,1.31,.097,.863,black);
          }
          break;
        case 'kiosk':case 'stall':
          B(0,.52,0,w,.99,d,wood);for(const a of dirs)for(const b of dirs)B(a*w*.46,1.52,b*d*.44,.09,2.79,.09,dark);
          for(let j=0;j<10;j++)B((j-4.5)*w*.101,2.69,0,w*.106,.17,d+.43,j%2?cream:ar%2?red:'#346555');
          S(0,2.38,d/2+.12,w*.75,.47,k==='kiosk'?'KIOSK':'FRISCHMARKT',dark);
          for(let i=0;i<4;i++)supplies(-w*.41,1.04,-d*.37+i*d*.22,Math.floor(w*3.4));break;
        case 'fountain':case 'island':case 'monument':
          C(0,.28,0,w*.5,.56,edge);C(0,.58,0,w*.43,.09,k==='island'?'#557042':glass);
          C(0,1.1,0,.51,1.12,steel);if(k==='fountain'){C(0,1.55,0,1,.2,edge);O(0,1.8,0,.57,.57,.57,brown);}
          if(k==='island'){C(0,1.8,0,.12,3,dark);C(0,2.97,0,.68,.14,'#286aa9','z');S(0,2.98,.082,.92,.63,'↻','#286aa9');}
          if(k==='monument'){C(0,2.36,0,.81,2.54,'#68635f','y','taper');cross(0,3.87,0,1,edge);}break;
        case 'crate':
          B(0,.55,0,1.27,1.1,1.21,wood);for(const a of dirs){B(a*.52,.55,0,.092,1.13,1.27,brown);B(0,.55,a*.61,1.43,.097,.055,brown,0,0,.61*a);}break;
        case 'pump':B(0,.92,0,1.22,1.82,1.23,red);B(0,1.74,0,1.32,.81,1.29,cream);S(0,1.71,.66,1,.38,'95    98',black);ring(.7,1,0,.64,black,'x');break;
        case 'price':B(0,3,0,.39,6,.38,steel);for(let j=0;j<3;j++)S(0,6-j*.76,.31,2.56,.7,['RIED','95  1.87','D   1.93'][j],j?dark:red);break;
        case 'container':case 'wagon':
          B(0,h/2,0,w,h,d,k==='wagon'?dark:v===1?'#995142':'#3d6271');
          for(let j=.1;j<d;j+=.52)B(0,h/2,j-d/2,w+.08,h-.22,.092,k==='wagon'?steel:brown);
          for(const a of dirs){B(a*w*.34,h/2,d/2+.02,.082,h,.08,edge);B(0,h-.08,a*d*.5,w+.14,.14,.12,steel);}
          S(0,h*.6,d/2+.106,1.9,.46,'RIED CARGO',dark);break;
        case 'logs':
          for(let j=0;j<(map.scene?.kind==='logs'&&L.sceneProp?.(map,p)?3:4);j++)for(let l=0;l<4-j;l++){
            const x=(l-(3-j)*.5)*.62,y=.36+j*.54;
            C(x,y,0,.35,d,brown,'z');C(x,y,d/2,.31,.07,'#bc8c62','z');
            if(snow&&!map.indoor(p.x,p.z)&&(l===0||l===3-j)){
              B(x+(j===3?0:l?.14:-.14),y+.29,0,.36,.13,d*.99,'#c9dbe4',0,0,j===3?0:l?-.45:.45);
              ring(x,y,d/2+.042,.21,'#794e35');
            }
          }break;
        case 'machine':case 'ac':case 'belt':
          if(k==='machine'&&['works','generator','pipes','winch'].includes(map.zoneAt(p.x,p.z).kind))break;
          B(0,h/2,0,w,h,d,k==='belt'?dark:v===1?'#578482':steel);B(0,.18,0,w+.18,.3,d+.14,black);
          if(k==='belt'){for(let i=.21;i<d;i+=.41)C(0,h,-d/2+i,.11,w-.18,steel,'x');break;}
          for(let j=0;j<9;j++)B(-w*.2,.58+j*.16,d/2+.03,w*.42,.08,.08,dark);
          C(w*.22,1.47,d/2+.06,.41,.16,dark,'z');ring(w*.22,1.47,d/2+.17,.41,edge);
          for(let j=0;j<6;j++)B(w*.22,1.47,d/2+.18,.68,.032,.031,steel,0,0,j*pi/6);
          if(k==='ac')for(const a of dirs){
            C(0,h+.04,a*d*.24,1.15,.23,dark);ring(0,h+.18,a*d*.24,1.19,edge,'y');
            C(0,h+.36,a*d*.24,.89,.46,steel);C(0,h+.67,a*d*.24,1.12,.27,edge,'y','taper');
            G(0,0,a*d*.5,a===1?0:pi,()=>{
              B(0,h*.55,.13,w*.9,h*.72,.24,dark);
              const loose=a===1&&map.scene?.kind==='vent'&&L.sceneProp?.(map,p);
              for(let i=0;i<10;i++)B(loose?w*.217:0,.61+i*.15,.27,w*(loose?.435:.87),.067,.13,steel,0,.26);
              for(const j of dirs)B(j*w*.36,1.34,.27,.084,1.7,.16,edge);
              S(.81,1.42,.39,1.59,.46,'LÜFTUNG  '+(v+1),dark);
            });
            G(a*w*.5,0,0,a*Q,()=>{
              B(0,h*.57,.09,d*.92,h*.69,.18,dark);
              for(const j of dirs){
                const u=j*1.47;
                C(u,1.41,.22,.81,.12,black,'z');ring(u,1.41,.34,.81,edge);
                for(let l=0;l<8;l++)B(u,1.41,.3,1.45,.061,.068,steel,0,0,l*pi/8);
                C(u,1.41,.35,.16,.11,gold,'z');
                C(j*2.62,1.24,.27,.053,2.2,red);
              }
              for(let i=0;i<3;i++)B(0,1.13+i*.22,.21,.63,.098,.08,i===2?warm:steel);
            });
          }
          else C(-.35,h+.3,0,.19,w,red,'x');break;
        case 'drums':for(const a of dirs){C(0,1,a*.62,.59,2,red);for(const i of [.36,1.56])C(0,i,a*.62,.62,.084,edge);}break;
        case 'forklift':B(0,.77,0,2.1,1.35,2.51,gold);B(0,2.5,0,2.3,.16,2.16,black);
          for(const a of dirs){B(a*.83,1.47,1,.13,2.96,.2,black);B(a*.69,.12,1.88,.19,.15,1.87,dark);wheel(a,.44,.69,.41);wheel(a,.44,-.78,.41);}break;
        case 'hoist':for(const a of dirs){B(a*1.4,1.89,0,.29,3.8,.32,'#316296');B(a*.8,1.64,0,1.55,.25,2.8,dark);}G(0,1.78,0,0,()=>car('compact',p.index));break;
        case 'winch':
          if(map.zoneAt(p.x,p.z).kind==='winch')break;
          C(0,1.77,0,2.85,.67,red);C(0,1.78,0,2.99,.33,black);C(0,1.62,0,.68,3.25,dark);
          for(let j=0;j<7;j++)B(0,2.14,0,5.71,.17,.11,gold,j*pi/7);break;
        case 'aerial':case 'dish':
          C(0,h*.5,0,.14,h,steel);
          for(const a of dirs)T([a*1.17,0,0],[0,h*.85,0],.043,edge);
          if(k==='dish')O(0,3.27,0,3.2,2.71,.62,edge,.54,-.47);else for(let i=0;i<4;i++)C(0,4+i,0,.063,2.5-i*.43,steel,'x');glow(0,h,0,2,'#ff3614',3);break;
        case 'hearth':B(0,1.64,0,2.3,3.29,2.96,brown);B(-1.18,.77,0,.21,1.04,2.17,black);B(-1.31,.54,0,.09,.58,1.54,warm);glow(-1.52,.64,0,3.7,'#ff8023',2);break;
        case 'stone':R(0,.65,0,w,h,d,steel);break;
      }
    }
    for(const p of props){
      const {x,y,z,w,d,angle,index,kind:k}=p;
      const rolling=L.sceneProp?.(map,p)&&['bus','wagon','bed'].includes(map.scene.kind);
      if(!rolling)shadow(x,z,w*.94,d*.94,0,k==='tree'?.38:.52);
      if(k==='lamp'){pool(x+.9,z,7.9,'#ffae62',.87);pool(x+.9,z+2.2,4,'#ffb363',.32,.18);}
      if(k==='car'&&['police','medic'].includes(p.variant))pool(x,z,5.3,'#2d7ffa',.69);
      const draw=()=>G(x,y,z,angle,()=>stationProps(p));
      if(rolling){
        const node=moving(()=>{
          draw();
          G(x,y+.008,z,angle,()=>B(0,0,0,w*.79,.009,d*.83,'#142029'));
        },(node,s)=>{
          const f=L.sceneTravel(s);
          node.position.set((map.scene.dx||0)*f,0,(map.scene.dz||0)*f);
        });
        node.name='Szene/'+map.scene.kind+'/Fahrzeug';
      }else if(blocks[index]?.weak)moving(draw,(node,s)=>node.visible=!s.open[index]);else draw();
    }

    // Kontaktflächen nach den Lichtpfützen auf den Atlas schreiben.
    for(const p of props){
      if(L.sceneProp?.(map,p)&&map.scene.kind==='bus')continue;
      if(p.kind==='lamp'||p.kind==='bench'||p.kind==='barrier'||p.kind==='table'||p.kind==='swing'||p.kind==='rack')shadow(p.x,p.z,p.w*.89,p.d*.76+p.h*.15,0,.56);
      if(p.kind==='tree')shadow(p.x,p.z,2.4,1.95,0,.28);
      if(p.kind==='car'||p.kind==='machine'||p.kind==='stall'||p.kind==='kiosk'||p.kind==='ac'){
        shadow(p.x,p.z,p.w*.89,p.d*.86,0,.69);
      }
    }
    // Das Pult hat dieselbe Grundfläche wie sein fester Körper in world.js.
    // Rot = gesperrt, gelb = Auftrag aktiv, grün = Anfahrt freigegeben.
    if(map.rescue){
      const {point:p,panel,kind}=map.rescue, a=blocks[panel], y=a.y;
      const train=kind==='train',heli=kind==='heli',side=Math.sign(a.x-exit.x);
      const released=s=>['approach','boarding','depart'].includes(s.rescue?.phase);
      const active=s=>s.rescue?.phase==='action'&&!s.rescue.contested;
      const mark=heli?'ZONE SICHERN  →':train?'WEICHE  7':'BREMSE';
      shadow(a.x,a.z,a.w+.13,a.d+.14,0,.84);
      pool(p.x,p.z,4.1,'#ffc76c',.74);
      G(a.x,y,a.z,0,()=>{
        B(0,.08,0,a.w,.16,a.d,black);
        B(0,.71,0,.67,1.34,.55,train?gold:heli?cream:red);
        B(0,1.18,0,a.w,.69,a.d,steel);
        B(0,1.18,.32,.78,.61,.047,dark);
        for(const s of dirs)B(s*.32,1.91,0,.052,.9,.09,steel);
        B(0,2.18,0,2.58,.63,.13,black);
        S(0,2.18,.08,2.45,.54,mark,'#ebad37',black);
        S(0,2.18,-.08,2.45,.54,heli?'←  ZONE SICHERN':mark,'#ebad37',black,pi);
        for(let i=0;i<5;i++)B(0,.28+i*.1,.28,.53,.044,.07,dark);
        if(train){
          C(0,1.11,.4,.17,.15,black,'z');
          for(const s of dirs)B(s*.23,1.28,.4,.048,.46,.04,cream,0,0,s*.35);
        }else if(heli){
          S(0,1.21,.35,.65,.41,'H','#3d6666','#e9ffe8');
          for(const s of dirs)B(s*.37,1.46,0,.065,.1,.67,red);
        }else{
          ring(0,1.16,.45,.32,red);C(0,1.16,.4,.093,.23,gold,'z');
        }
      });
      if(!heli)moving(()=>G(a.x,y+1.16,a.z+.47,0,()=>{
        if(train){B(0,.18,0,.07,.47,.09,edge);B(0,.41,0,.26,.12,.15,red);}
        else for(let j=0;j<3;j++)B(0,0,0,.56,.047,.046,edge,0,0,j*pi/3);
      }),(node,s)=>{
        const f=released(s)?1:s.rescue?.progress||0;
        const r=train?.61-1.22*f:f*2.2,cs=Math.cos(r),sn=Math.sin(r),cy=y+1.16;
        node.rotation.z=r;node.position.set(a.x-a.x*cs+cy*sn,cy-a.x*sn-cy*cs,0);
      });
      const r=heli?3:1.05;
      for(let i=0;i<20;i++){
        const angle=i*pi/10;
        B(p.x+r*Math.sin(angle),y+(heli?.163:.044),p.z+r*Math.cos(angle),r*.235,.023,.118,gold,angle);
      }
      // Die Haltefläche liegt innerhalb des Kreises. Die ankommende Maschine
      // nutzt weiterhin ausschliesslich das rechteckige Einstiegsfeld.
      const target=train?'GLEIS  7':heli?'FLUGRETTUNG':'TALFAHRT';
      const endWall=zones.at(-1).back,marker=exit.x-10.82;
      for(const s of dirs)B(marker+1.64*s,y+1.47,endWall+.02,.086,2.93,.13,steel);
      B(marker,y+2.81,endWall+.09,4.52,.92,.105,dark);
      S(marker,y+2.81,endWall+.15,4.4,.84,target,'#17473e','#e5f6cd');
      for(const [mode,col,visible] of [
        [0,'#ec4229',s=>!active(s)&&!released(s)],
        [3,'#ffc043',active],
        [0,'#81ffb7',released]
      ]){
        moving(()=>{
          B(a.x,y+2.56,a.z,1.88,.13,.16,'!'+col);
          glow(a.x,y+2.62,a.z+.11,3.6,col,mode,.9);
          if(mode===3)for(const s of dirs){
            B(p.x+s*r,y+(heli?.19:.07),p.z,.2,.034,.9,'!'+col);
            B(p.x,y+(heli?.19:.07),p.z+s*r,.9,.034,.2,'!'+col);
            if(heli)for(let j=0;j<4;j++){
              const theta=(j+(s===1?0:4))*pi*.25;
              B(p.x+Math.sin(theta)*r,y+.203,p.z+Math.cos(theta)*r,.98,.011,.104,'!#fece57',theta);
            }
          }
        },(node,s)=>node.visible=visible(s));
      }
      moving(()=>{
        for(const s of dirs){
          B(exit.x+s*3.84,y+.152,exit.z,.122,.044,6.9,'!#86ffd6');
          B(exit.x+s*2.75,y+.152,exit.z+3.42,2.26,.045,.127,'!#86ffd6');
          glow(exit.x+s*3.84,y+.21,exit.z+3.42,2.8,'#62ffba',0,.69);
        }
      },(node,s)=>node.visible=s.rescue?.phase==='boarding');
    }
  };
})(globalThis.L4);
