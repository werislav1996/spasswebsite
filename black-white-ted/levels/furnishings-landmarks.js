// Unikate und räumliche Erkennungszeichen. Striche und Muster liegen
// direkt in der Geometrie und bleiben auch bei schräger Kamera sichtbar.
const P=Math.PI, H=P/2, tau=2*P, sin=Math.sin,cos=Math.cos;
const T=window.THREE;

// Ausgestanzter, geschränkter Zahnkranz mit einer hellen Schneide je Zahn.
function teeth(parent,count,material){
  const vertices=[],colours=[],indices=[];
  function triangle(a,b,c,tint){
    const i=vertices.length/3;
    vertices.push(...a,...b,...c);
    for(let j=0;j<3;j++)colours.push(tint,tint,tint);
    indices.push(i,i+1,i+2);
  }
  function v(a,r,z){return [r*cos(a),r*sin(a),z];}
  for(let j=0;j<count;j++){
    const d=tau/count,a=d*j;
    const l=v(a,.402,.04),tip=v(a+d*.87,.505,.04),r=v(a+d*.83,.402,.04);
    const l2=v(a,.402,-.055),tip2=v(a+d*.87,.505,-.055),r2=v(a+d*.83,.402,-.055);
    triangle(l,tip,r,.025);triangle(r2,tip2,l2,.025);
    triangle(l,l2,tip,.45);triangle(tip,l2,tip2,.45);
    triangle(tip,tip2,r,.02);triangle(r,tip2,r2,.02);
    triangle(v(a+.14*d,.418,.043),v(a+d*.8,.488,.043),v(a+.48*d,.424,.043),.97);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  g.setIndex(indices);g.computeVertexNormals();
  parent.group.add(new T.Mesh(g,material));
}

function clock({b,part,wheel,h,p,sides,ink}){
  const leg=(p.liftY||0)/h+.55;
  b.box(0,0,.55-leg*.5,-.31,.134,leg,.36);
  b.box(215,0,.55-leg*.5,-.11,.058,leg,.04);
  b.box(0,0,.57-leg,-.3,.39,.054,.73);
  for(const s of sides)b.box(21,s*.058,.12,-.33,.051,.33,.21,0,0,-s*.49);
  b.cyl(0,0,.5,-.13,.829,.64,.829,H);
  const saw=wheel(0,.5,0,1,-1.09,-2.6);
  teeth(saw,29,ink('vertex'));
  saw.cyl(226,0,0,0,.837,.091,.837,H);
  b.cyl(0,0,.5,.109,.8,.14,.8,H);
  b.cyl(250,0,.5,.192,.746,.05,.746,H);
  for(let j=0;j<60;j++){
    const a=j*tau/60,r=j%5?.327:.305;
    b.box(0,r*sin(a),.5+r*cos(a),.23,j%5?.007:.029,j%5?.027:.077,.016,0,0,-a);
  }
  // Zwei kräftige Zeiger, rote Sekundenkelle und die Betriebsnummer im Blatt.
  b.box(0,.085,.564,.254,.036,.251,.025,0,0,-.93);
  b.box(0,-.096,.604,.279,.022,.319,.022,0,0,.75);
  b.box(0,.121,.406,.238,.129,.086,.018);
  b.box(247,.092,.406,.256,.012,.059,.015);
  b.box(247,.084,.429,.256,.026,.012,.015,0,0,.53);
  b.box(247,.151,.406,.256,.012,.061,.015);
  for(let j=-1;j<=1;j++)b.box(247,.137,.406+j*.026,.256,.039,.009,.015);
  const sec=part(0,.5,.29,(a,t,q,k,m,spent)=>{a.rotation.z=-t*P/30+q*1.45+spent*1.7;});
  sec.box('red',0,.083,0,.015,.369,.038);
  sec.cyl('red',0,.242,.01,.053,.034,.053,H);
  sec.cyl(0,0,0,.061,.052,.036,.052,H);
  sec.cyl('hot',0,0,.086,.03,.014,.03,H);
}
function bench({b,part,name,sides}){
  if(/Doppelpritsche|Klappliege|Hantelbank/.test(name)){
    const dumbbell=name==='Hantelbank',dual=name==='Doppelpritsche';
    for(const s of sides){
      for(const k of sides)b.box(12,.44*s,.46,k*.372,.034,.914,.123);
      b.box(232,.44*s,.823,0,.031,.051,.811);
    }
    b.box(0,0,.227,0,.968,.11,.919);
    b.box(dumbbell?29:237,0,.318,0,.861,.121,.827);
    if(dumbbell){
      const bar=part(-.13,.772,0,(a,t,q,k)=>{a.position.y=.772-.27*q;a.rotation.z=-.081*k;});
      bar.cyl(46,0,0,0,.081,.763,.077,0,0,H);
      for(const s of sides){
        bar.cyl(0,s*.283,0,0,.366,.071,.581,0,0,H);
        bar.cyl('red',s*.332,0,0,.291,.028,.447,0,0,H);
        b.box(0,.281*s-.129,.563,-.09,.036,.441,.088);
      }
    }else{
      b.box(130,.212,.419,0,.368,.079,.833);
      b.ball(255,-.275,.432,-.021,.207,.132,.579);
      const top=part(0,.81,-.386,(a,t,q,k)=>{a.rotation.x=q*.466;});
      if(dual){
        top.box(0,0,0,.367,.971,.073,.93);
        top.box(237,0,.061,.349,.879,.089,.859);
        top.box('red',.176,.113,.348,.311,.043,.853);
      }else for(let j=0;j<5;j++)top.box(j%2?0:170,0,-.114*j,.025,.908,.073,.091);
    }
    return;
  }
  const press=name.includes('Reporter');
  for(const s of sides){
    b.box(7,s*.363,.22,0,.07,.44,.63,0,0,s*.07);
    b.box(240,s*.36,.205,.32,.025,.32,.012);
    b.box(0,s*.37,.037,0,.15,.074,.87);
    b.box(0,s*.37,.64,-.38,.031,.69,.078,-.1);
    b.box(0,s*.48,.529,0,.035,.25,.079);
    b.box(0,s*.48,.663,-.055,.044,.052,.71);
  }
  b.box(0,0,.405,0,1,.073,.84);
  for(let j=0;j<4;j++)b.box(j===0?240:180,0,.449,.32-.202*j,.98,.055,.18);
  const slat=part(0,.45,-.386,(a,t,q,k,m,s)=>{a.rotation.x=-.14-.71*q-.93*s;});
  for(let j=0;j<3;j++){
    slat.box(7,0,.153+j*.154,0,.989,.15,.09);
    slat.box(j===2?248:184,0,.165+j*.154,.039,.979,.119,.05);
  }
  for(const s of sides)slat.box('red',.415*s,.47,.076,.039,.083,.013);
  if(press){
    b.box(0,0,.638,.36,1,.084,.29);
    for(const s of sides)b.box(249,s*.198,.69,.36,.243,.022,.25,0,s*.13);
  }else{
    b.box(11,-.274,.516,.088,.182,.088,.366,0,.27);
    b.box(247,-.274,.563,.088,.181,.017,.361,0,.27);
    for(let j=0;j<4;j++)b.box(j?'darkred':0,-.26-.009*j,.576,.18-j*.057,.121,.008,.022,0,.27);
  }
}
function postcards({b,part,w,h,d,badge}){
  b.cyl(0,0,.026,0,.82,.052,.82);
  b.cyl(198,0,.064,0,.46,.049,.46);
  b.cyl(0,0,.509,0,.074,.94,.074);
  b.box(0,0,.933,0,.765,.137,.106);
  b.label('ZÜRICH',0,.935,.059,.72,.1,0,'red');
  const rack=part(0,.159,0,(a,t,q,k,m,s)=>{
    a.rotation.y=-t*.235+5*(1-m);a.rotation.z=k*.085+.29*s;
  });
  rack.group.scale.z=w/d;
  for(let j=0;j<4;j++){
    const phi=j*H,px=sin(phi),pz=cos(phi);
    const bar=(tone,x,y,z,ww,hh,dd,rx=0,rz=0)=>rack.box(tone,x*pz+z*px,y,z*pz-x*px,ww,hh,dd,rx,phi,rz);
    bar(28,0,.354,.27,.556,.703,.053);
    for(let row=0;row<4;row++){
      const y=.098+row*.174;
      for(const s of [-1,1]){
        const x=s*.139;
        bar(245,x,y,.319,.256,.153,.034,-.12);
        bar((row+j+s)%3===0?'red':61,x,y+.005,.342,.215,.093,.018,-.12);
        bar(254,x,y+.007,.356,.087,.056,.01,0,.64*s);
        bar(0,x+.052,y-.021,.362,.089,.034,.01,0,-.37*s);
      }
      bar(0,0,y-.049,.373,.595,.019,.04);
    }
  }
}

function fair({b,part,pedestal,wheel,frame,stripe,name,sides,w,h}){
  if(/Nagelwand|Stachelkulisse/.test(name)){
    frame(.48,.935,-.388);
    const board=part(0,.495,-.22,(a,t,q,k,m,s)=>{a.position.z=-.22-.15*q;a.rotation.x=-.18*q-.67*s;});
    board.box(0,0,0,0,.815,.91,.18);board.box(235,0,0,.092,.763,.866,.034);
    for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
      board.cone((k+j)%4?14:'red',j*.102,k*.119,.396,.057,.538,.038,H);
    }
    for(const s of sides){
      b.box(0,s*.449,.462,.126,.125,.91,.22);
      b.box('red',s*.445,.468,.15,.097,.9,.23,0,0,s*.038);
      b.box('darkred',s*.435,.495,.206,.029,.89,.16);
      b.box(252,s*.44,.37,.19,.124,.038,.25);
    }
    b.box('red',0,.938,.156,1,.13,.2);b.label('FINALE',0,.945,.265,.538,.083);
  }else if(/Kraftbude|Schlagplatte/.test(name)){
    b.box(0,0,.465,-.27,.34,.91,.27);
    b.box(247,0,.47,-.11,.21,.85,.07);
    for(let j=0;j<9;j++)b.box(0,.058,.146+.077*j,-.025,j%2?.052:.099,.014,.075);
    b.box('red',0,.069,.06,.74,.129,.76);
    b.cyl(0,0,.164,.232,.35,.114,.35);
    const slider=part(0,.16,-.01,(a,t,q)=>{a.position.y=.16+.61*q;});
    slider.box(0,0,0,0,.29,.059,.16);slider.box('red',0,0,.089,.234,.034,.045);
    b.cone(250,0,.899,-.156,.514,.173,.5);b.cyl(0,0,.822,-.156,.593,.022,.54);
  }else if(/Ballontraube/.test(name)){
    const strings=part(0,0,0,(a,t,q,k,m,s)=>{a.rotation.z=.082*sin(t*1.7)+k*.21;a.position.y=q*.65;a.scale.y=1-.95*s;});
    for(let j=-2;j<=2;j++){
      strings.box(0,j*.08,.365,0,.01,.72,.01,0,0,-j*.212);
      strings.ball(j%2?'red':j?232:0,j*.172,.764+.097*cos(j*2),j%2?.183:0,.32,.259,.319);
      strings.ball(255,j*.172-.055,.81+.097*cos(j*2),j%2?.319:.143,.062,.048,.057);
    }
    b.box(0,0,.068,0,.4,.136,.431);
  }else if(/Riesenspinne/.test(name)){
    const spider=part(0,.52,0,(a,t,q,k)=>{a.position.y=.53+sin(t*2)*.05-.23*q;a.rotation.z=.07*sin(t)+.48*k;});
    b.box(0,0,.75,0,.017,.5,.02);spider.ball(0,0,0,0,.462,.43,.448);
    for(const s of sides){
      spider.ball('hot',.083*s,.024,.174,.098,.124,.103);
      for(let j=0;j<4;j++){
        spider.box(0,.292*s,(j-1.5)*.131,-.02*j,.346,.035,.05,0,0,s*(j-1.5)*.329);
        spider.box(0,.426*s,(j-1.5)*.194-.078,-.02*j,.038,.202,.057,0,0,s*.29);
      }
    }
  }else if(/^Karussell$/.test(name)){
    b.cyl(0,0,.052,0,.96,.1,.96);b.cyl(223,0,.512,0,.142,.939,.142);
    const ride=part(0,.2,0,(a,t,q,k,m)=>{a.rotation.y=t*.59+3*(1-m);a.rotation.z=.066*k;});
    ride.cyl(250,0,0,0,.916,.11,.916);
    ride.cone('red',0,.684,0,1,.227,1);ride.cyl(0,0,.553,0,1,.051,1);
    for(let j=0;j<6;j++){
      const a=j*P/3,x=.328*sin(a),z=.328*cos(a);
      ride.cyl(0,x,.28,z,.022,.521,.022);
      ride.ball(j%2?'red':0,x,.19+.055*sin(j*2),z,.35,.142,.167,0,a);
      ride.box(240,x+.135*cos(a),.263+.055*sin(j*2),z-.135*sin(a),.11,.113,.123,0,a);
    }
  }else if(/Losbude|Losrad/.test(name)){
    pedestal(0,.62,-.24);
    const dial=wheel(0,.55,0,Math.min(.931,.84*h/w),.421,5);
    dial.cyl(0,0,0,0,1,.24,1,H);
    for(let j=0;j<16;j++){
      const a=j*P/8;
      dial.box(j%2?240:j%4?'red':72,.292*sin(a),.292*cos(a),.154,.121,.338,.067,0,0,-a);
      dial.cyl(0,.396*sin(a),.396*cos(a),.207,.046,.082,.046,H);
    }
    dial.cyl('red',0,0,.261,.186,.154,.186,H);
    b.box(0,0,.921,.276,.105,.097,.121,0,0,P/4);
  }else return false;
  return true;
}

function signature(c){
  const {b,part,pedestal,name,sides,w,h,badge,frame}=c;
  if(/Quartalsgewinn|Kursstatue|Stahlskulptur|Börsenkurs/.test(name)){
    b.box(0,0,.086,0,1,.172,.881);b.box(247,0,.149,0,.96,.076,.89);
    b.label('+13 %',0,.086,.45,.38,.09,0,'red');
    const stock=part(0,.184,0,(a,t,q,k,m,s)=>{a.rotation.z=k*.06;a.rotation.x=-q*.18-.64*s;});
    for(let j=0;j<5;j++){
      const ht=[.17,.344,.256,.466,.614][j];
      stock.box(j===4?'red':0,j*.173-.333,ht/2,0,.128,ht,.33);
      stock.box(226,j*.173-.346,ht/2,.169,.039,ht*.92,.021);
      stock.box(250,j*.173-.334,ht+.043,0,.129,.119,.318,0,0,-.727);
    }
    for(const [x,y,a,len] of [[-.301,.288,-.878,.333],[-.102,.336,.786,.201],[.167,.512,-.816,.61]]){
      stock.box('red',x,y,.282,.047,len,.15,0,0,a);
    }
    stock.box('red',.374,.733,.274,.156,.168,.156,0,0,-.39);
  }else if(/Basketballkorb/.test(name)){
    pedestal(0,.855,-.396);
    b.box(0,0,.798,-.277,.996,.399,.08);b.box(251,0,.808,-.225,.947,.354,.043);
    b.box(0,0,.753,-.193,.4,.157,.034);b.box(249,0,.754,-.166,.357,.129,.023);
    const hoop=part(0,.69,-.14,(a,t,q,k,m,s)=>{a.rotation.x=.611*q+.82*s;});
    hoop.ring('red',0,0,.277,.56,.562,.685,H);
    for(let j=0;j<8;j++){
      const t=j*P/4;
      hoop.box(225,sin(t)*.191,-.114,.274+cos(t)*.191,.017,.24,.017,.187*cos(t),0,-.16*sin(t));
    }
  }else if(/Schachfeld/.test(name)){
    b.box(0,0,.025,0,1,.05,1);
    for(let i=0;i<25;i++)if(i%2)b.box(243,(i%5-2)*.2,.054,((i/5|0)-2)*.2,.196,.026,.196);
    const rook=part(-.224,.065,-.12,(a,t,q,k,m,s)=>{a.position.x=-.224+q*.36;a.rotation.z=-1.25*s-.32*k;});
    rook.cyl(9,0,.09,0,.41,.18,.412);rook.cone(44,0,.442,0,.32,.62,.32);
    rook.cyl(0,0,.742,0,.336,.18,.336);
    for(let i=0;i<6;i++)rook.box(15,.118*sin(i*P/3),.865,.118*cos(i*P/3),.09,.103,.101);
    b.cyl('red',.238,.124,.23,.308,.128,.308);b.ball(238,.238,.321,.23,.247,.45,.247);
  }else if(/Springbrunnen|Trinkbrunnen/.test(name)||c.model==='fountain'){
    b.cyl(0,0,.148,0,.961,.295,.924);b.cyl(248,0,.27,0,1,.112,.999);
    b.cyl(64,0,.331,0,.836,.054,.838);b.cone(197,0,.549,0,.23,.426,.23);
    b.cyl(0,0,.716,0,.339,.079,.339);
    const water=part(0,.76,0,(a,t,q,k,m,s)=>{a.scale.y=.871+.12*sin(t*5.3)+q*.39-.493*s;a.rotation.y=.094*sin(t);});
    for(let j=0;j<6;j++){
      const phi=tau*j/6;
      water.ball(254,.129*sin(phi),.088,.129*cos(phi),.034,.342,.034,.91,phi);
      water.ball(j===0?'red':255,.242*sin(phi),.096,.242*cos(phi),.052,.056,.052);
      water.ball(208,.302*sin(phi),-.094,.302*cos(phi),.021,.484,.025,-.256,phi);
    }
  }else if(/Heringstonne|Riesenbüchse|Prob[e]?dose|Riesendose/.test(name)){
    b.cyl(11,0,.483,0,.856,.91,.855);b.cyl(247,0,.471,0,.878,.606,.878);
    for(const y of [.052,.923]){
      b.cyl(63,0,y,0,.929,.094,.929);
      b.cyl(224,0,y+.014,0,.953,.033,.953);
    }
    b.box('red',0,.475,.406,.492,.224,.106);
    b.label('TED',0,.475,.466,.446,.192,0,'red');
    const lid=part(0,.949,-.416,(a,t,q,k,m,s)=>{a.rotation.x=-1.38*q-1.7*s;});
    lid.cyl(214,0,0,.416,.893,.047,.893);
    lid.ring(0,0,.035,.536,.166,.248,.416,H);
  }else if(/Dosenpyramide|Dosenwerfen/.test(name)){
    b.box(20,0,.116,0,1,.227,.702);b.box(247,0,.203,0,1,.066,.746);
    const tin=part(0,.24,0,(a,t,q,k,m,s)=>{a.rotation.x=-.7*q;a.rotation.z=.22*k;a.scale.y=1-.89*s;});
    for(let j=0;j<4;j++)for(let k=0;k<4-j;k++){
      const x=.226*(k-(3-j)/2),y=.091+.188*j;
      tin.cyl(j%2?'red':221,x,y,0,.207,.18,.347);
      tin.cyl(0,x,y+.073,0,.219,.022,.362);
      tin.box(j%2?255:0,x,y,.168,.121,.031,.031);
    }
  }else if(/Sandsack/.test(name)){
    b.box(0,0,.913,0,.072,.164,.075);
    const bag=part(0,.845,0,(a,t,q,k,m)=>{a.rotation.z=.034*sin(t*1.84)+.68*q-.125*k;});
    bag.cyl(0,0,-.387,0,.69,.74,.69);bag.cyl('red',0,-.281,0,.702,.295,.698);
    bag.cyl(234,0,-.134,0,.721,.04,.711);bag.cyl(223,0,-.432,0,.719,.041,.714);
  }else if(/Fahrdraht/.test(name)){
    return true;
  }else return false;
  return true;
}

function local({b,part,wheel,pedestal,name,model,p,sides,h,w,d,badge,stripe,frame,index}){
  if(name==='Schrecksarg'){
    b.box(0,0,.459,-.151,.707,.883,.629);
    b.box(69,0,.447,-.172,.768,.715,.612);
    const lid=part(-.363,.495,.249,(a,t,q,k,m,s)=>{
      a.rotation.y=-.149-.07*sin(t*1.66)-1.19*q;
    });
    lid.box(0,.36,0,0,.72,.901,.181);lid.box(229,.36,0,.075,.634,.833,.074);
    for(const s of sides){
      lid.box(0,.361+s*.339,.311,.023,.08,.307,.197,0,0,s*.46);
      lid.box(7,.36+s*.328,-.226,.044,.068,.456,.174,0,0,-s*.19);
    }
    lid.box(0,.36,.002,.112,.527,.754,.05);
    lid.box('red',.36,.065,.154,.067,.428,.034);
    lid.box('red',.36,.146,.155,.317,.056,.036);
    for(let i=0;i<3;i++)lid.box(249,.458+i*.042,-.195,.149,.018,.162,.04,0,0,-.115);
  }else if(name==='Ladestation'||name==='Reifendrucksäule'||name==='Notrufsäule'){
    const emergency=name==='Notrufsäule';
    b.box(0,-.193,.058,0,.562,.118,.839);
    b.box(8,-.193,.513,0,.448,.955,.622);
    b.box(233,-.193,.532,.314,.372,.838,.084);
    b.box(22,-.193,.736,.381,.327,.233,.055);
    if(emergency)badge(b,-.193,.737,.426,.189);
    else for(let i=0;i<4;i++)b.box(i===3?'red':246,-.286+.061*i,.751,.42,.034,.073,.051);
    b.box('red',-.201,.467,.414,.193,.061,.046);
    b.box(0,.051,.679,0,.127,.076,.151);
    const hose=part(.074,.697,0,(a,t,q,k)=>{a.rotation.z=.029*sin(t*1.46)+.32*k;a.rotation.x=-.09-.417*q;});
    hose.box(0,.081,-.277,0,.032,.572,.09,0,0,.251);
    hose.box(0,.317,-.298,0,.036,.579,.084,0,0,-.088);
    hose.box(0,.241,-.576,0,.209,.038,.09);
    hose.box(0,.303,.046,0,.143,.219,.231,0,0,-.212);
    hose.box('red',.298,.087,.135,.085,.064,.038);
  }else if(/Seitenwindsack/.test(name)){
    const foot=p.liftY/h;
    b.box(0,-.42,.4-foot*.5,-.056,.044,.81+foot,.081);
    b.box(0,-.42,.03-foot,0,.155,.073,.312);
    const sock=part(-.426,.631,0,(a,t,q,k,m)=>{a.rotation.y=sin(t*1.33)*.23+q*.67;a.rotation.z=-.062+.032*sin(t*2.106)+.082*k;});
    for(let j=0;j<5;j++)sock.cyl(j%2?245:'red',.087+.16*j,0,0,.931-.122*j,.164,.416-.053*j,0,0,H);
    sock.cyl(0,-.006,0,0,.702,.017,.319,0,0,H);
  }else if(name==='Einrad'){
    const wheelBody=wheel(0,.331,0,.644,.541,5.72);
    wheelBody.ring(0,0,0,0,1,1,1.31);
    for(let j=0;j<6;j++)wheelBody.box(103,0,0,-.011,.024,.932,.048,0,0,j*P/6);
    wheelBody.cyl('red',0,0,0,.193,.342,.197,H);
    b.box(8,0,.611,.243,.058,.575,.109);
    b.box('red',0,.917,.185,.479,.11,.498,0,0,-.069);
    b.box(19,0,.26,.252,.34,.039,.263,0,0,.324);
  }else if(/Radschlüssel/.test(name)){
    b.box(0,0,.504,-.316,.957,.933,.236);
    b.box(212,0,.501,-.172,.89,.865,.071);
    const tool=wheel(0,.533,.031,.738,.112,-4.11);
    for(let j=0;j<4;j++){
      const a=j*H;
      tool.box(23,.25*sin(a),.25*cos(a),0,.068,.518,.197,0,0,-a);
      tool.box('red',.492*sin(a),.492*cos(a),0,.144,.135,.255,0,0,-a);
    }
    tool.cyl(5,0,0,0,.191,.277,.179,H);tool.cyl(226,0,0,.139,.129,.061,.131,H);
  }else if(/Hallenleiter|Dachleiter|Regalleiter|Leiter auf Rollen/.test(name)){
    const steps=part(0,0,0,(a,t,q,k)=>{a.rotation.x=-.12*q;a.rotation.z=.184*k;});
    for(const s of sides){
      steps.box(0,s*.293,.491,0,.041,.971,.727,0,0,s*.115);
      steps.box('red',s*.344,.036,0,.066,.062,.967);
    }
    for(let j=0;j<5;j++)steps.box(j===4?0:151,0,.167+.176*j,0,.654-j*.039,.057,.718);
  }else if(/Waschbecken/.test(name)){
    b.box(0,0,.515,-.329,.811,.976,.258);
    b.box(229,0,.441,.038,.991,.318,.759);
    b.box(6,0,.61,.057,.757,.038,.483);
    b.box(174,0,.622,.048,.704,.043,.425);
    b.cyl(11,0,.703,-.183,.067,.309,.063);
    const tap=part(0,.849,-.201,(a,t,q)=>{a.rotation.y=.699*q;});
    tap.box(229,0,0,.155,.081,.088,.352);tap.box('red',0,.077,.008,.221,.043,.047);
  }else if(/Druckluftschlauch|Schlauchhaspel|Kabeltrommel/.test(name)){
    for(const s of sides){
      b.box(0,.355*s,.414,-.061,.089,.764,.596);
      b.box(7,.35*s,.054,-.069,.247,.097,.797);
    }
    const reel=part(0,.526,0,(a,t,q,k,m)=>{a.rotation.x=.315*t+4*m;});
    reel.group.scale.z=h/d;
    for(let j=-4;j<=4;j++)reel.cyl(j%2?74:13,j*.071,0,0,.548,.061,.549,0,0,H);
    for(const s of sides)reel.cyl(s===1?'red':23,s*.311,0,0,.711,.059,.711,0,0,H);
    b.box(0,.16,.312,.319,.062,.513,.069,0,0,-.231);
    b.box(233,.119,.121,.312,.127,.164,.121);
  }else if(name==='Trapez'){
    for(const s of sides){
      b.box(0,s*.443,.483,0,.043,.961,.069);
      b.box(144,s*.442,.043,0,.114,.047,.674);
    }
    b.box(16,0,.939,0,.931,.062,.11);
    const bar=part(0,.96,0,(a,t,q,k)=>{a.rotation.x=.25*sin(t*1.72)+.726*q;});
    for(const s of sides)bar.box(33,s*.284,-.319,0,.027,.719,.053);
    bar.box('red',0,-.673,0,.776,.036,.109);
    for(const s of sides)bar.box(241,s*.139,-.673,0,.134,.044,.119);
  }else if(/Wagenrückgabe|Wagenbox/.test(name)){
    const trolley=part(0,0,0,(a,t,q,k)=>{a.position.z=.147*q;a.rotation.x=.163*k;});
    for(const s of sides){
      trolley.cyl(0,s*.253,.094,.301,.141,.181,.174,H);
      trolley.box(17,s*.288,.421,0,.034,.681,.071,0,0,s*.127);
      trolley.box(0,0,.27,s*.311,.543,.061,.128);
      for(let j=-3;j<4;j++)trolley.box(57,j*.081,.517,s*.306,.011,.447,.057);
    }
    trolley.box(23,0,.749,0,.783,.069,.844);
    trolley.box('red',0,.854,-.374,.664,.087,.128);
  }else return false;
  return true;
}

export function landmark(ctx){
  const {model,name}=ctx;
  if(model==='clock'||/Sägeuhr/.test(name))clock(ctx);
  else if(model==='bench'||/Wartebank|Reporterbank/.test(name))bench(ctx);
  else if(model==='postcard'||/Postkartenständer/.test(name))postcards(ctx);
  else if(!local(ctx)&&!fair(ctx)&&!signature(ctx))return false;
  return true;
}
