// Eingangshallen, Verkauf, Bahnsteig, Büros und Besucherräume.
const P=Math.PI,H=P/2,sin=Math.sin,cos=Math.cos;

function counter({b,part,name,index,sides,n}){
  const pulpit=/Redner|Wahlpult/.test(name),office=index===7,food=/Kaffee|Fisch|Bestell|Raclette|Essen/.test(name);
  const drawer=/Kasse|lade/.test(name);
  if(pulpit){
    b.box(0,0,.083,0,.874,.17,.84);
    b.box(213,0,.485,0,.576,.792,.578,-.114);
    b.box(0,0,.512,.321,.431,.439,.112);
    b.box('red',0,.51,.379,.222,.34,.033,0,0,.67);
    b.box(0,0,.929,0,.954,.098,.996,-.135);
  }else{
    for(const s of sides){
      b.box(9,s*.374,.423,0,.124,.839,.801);
      b.box(202,s*.374,.39,.422,.061,.711,.074);
    }
    b.box(0,0,.521,-.269,.981,.659,.134);
    if(!office)b.box(174,0,.413,0,.841,.73,.786);
    b.box(0,0,.823,0,.993,.127,.986);
    b.box(238,0,.894,0,1,.062,.996);
    b.box('red',0,.814,.494,.948,.051,.024);
  }
  const top=part(0,.935,0,(a,t,q,k,m,s)=>{a.rotation.x=-.247*q-.61*s;a.position.z=drawer?.389*q:0;});
  if(drawer){
    top.box(0,0,-.27,.294,.629,.196,.453);top.box(243,0,-.29,.491,.587,.163,.075);
    top.box(0,0,-.297,.536,.154,.071,.025);
    top.box(8,-.19,.067,-.082,.346,.151,.379);
    for(let i=0;i<5;i++)top.box(i===4?'red':230,-.285+i*.048,.157,-.037,.037,.019,.06);
  }else if(food){
    for(let j=-1;j<=1;j++){
      const x=j*.254;
      top.cyl(15,x,.017,0,.209,.044,.519);
      top.cyl(223,x,.045,0,.174,.026,.439);
      if(/Fisch/.test(name)){
        top.ball(88,x,.076,.013,.178,.064,.227,0,.297);
        top.box(0,x+.074,.084,-.039,.068,.034,.122,0,-.516);
      }else top.cyl(j===0?'red':233,x,.118,0,.106,.127,.223);
    }
  }else if(/Funk|Misch|Pförtner|Abfertigung/.test(name)){
    top.box(18,0,.076,0,.773,.159,.649,-.089);
    for(let i=0;i<7;i++){
      top.box(122,(i-3)*.091,.161,0,.021,.047,.439,-.089);
      top.box(i%3===0?'red':251,(i-3)*.091,.193,sin(i*14)*.16,.052,.039,.076);
    }
  }else{
    top.box(13,-.121,.028,.043,.329,.029,.66,0,.123);
    top.box(248,-.113,.043,.043,.321,.023,.673,0,.123);
    for(let j=0;j<4;j++)top.box(j?15:'red',-.114,.059,.182-j*.099,j===0?.113:.22,.015,.032,0,.123);
    top.cyl(0,.226,.171,-.131,.023,.313,.043,.386);
    top.ball(0,.226,.322,-.056,.066,.086,.124);
  }
}

function rack({b,part,name,n,index,model,sides,badge}){
  const locker=model==='locker', frozen=/Kühl|kühl|Frost/.test(name);
  const electrical=/Strom|Schloss|schloss/.test(name);
  b.box(0,0,.467,-.33,.982,.93,.279);
  b.box(0,0,.052,0,1,.105,.949);b.box(0,0,.967,0,1,.065,.977);
  for(const s of sides)b.box(20,s*.464,.522,0,.071,.85,.905);
  if(locker){
    const cols=electrical?1:frozen?2:3,rows=electrical||frozen?1:2+(n%2);
    for(let j=0;j<cols;j++)for(let k=0;k<rows;k++){
      const x=(j-(cols-1)*.5)*.867/cols,y=.089+(k+.5)*.837/rows;
      const door=j===cols-1&&k===rows-1?part(x-.41/cols,y,.351,(a,t,q,k,m,s)=>{a.rotation.y=-q*1.061-s*.833;}):b;
      const centre=door===b?x:.41/cols,cy=door===b?y:0,z=door===b?.388:.042;
      door.box(0,centre,cy,z-.11,.86/cols,.831/rows,.22);
      door.box(electrical?183:231,centre,cy,z,.8/cols,.784/rows,.046);
      door.box(0,centre+.259/cols,cy,z+.043,.089/cols,.138/rows,.041);
      if(electrical){
        door.box('red',centre,cy,z+.033,.335,.31,.051,0,0,P/4);
        door.box(245,centre,cy,z+.078,.065,.279,.026,0,0,-.321);
        for(const s of sides)door.box(18,centre+s*.048,cy+.039*s,z+.106,.151,.066,.067,0,0,.25);
      }else if(frozen){
        door.box(69,centre,cy,z+.053,.639/cols,.688,.044);
        for(let u=0;u<5;u++)door.box(u===2?'red':181,centre,cy-.286+u*.133,z+.096,.589/cols,.044,.03);
      }else{
        door.box((j+k)%3===0?'darkred':30,centre,cy+.198/rows,z+.036,.361/cols,.083/rows,.031);
        for(let l=0;l<3;l++)door.box(19,centre,cy-(.16+.05*l)/rows,z+.041,.418/cols,.026/rows,.026);
      }
    }
  }else{
    const books=/Zeitung|Broschüren|Blumen/.test(name);
    for(let i=0;i<3;i++){
      const y=.119+.276*i;
      b.box(221,0,y,0,.906,.038,.943);
      const row=i===1?part(0,y,0,(a,t,q,k,m,s)=>{a.position.z=.331*q+.126*s;a.rotation.x=.227*q+.37*s;}):b;
      const count=books?5:4;
      for(let j=0;j<count;j++){
        const x=.804*(j-(count-1)/2)/count,v=(row===b?y:0)+.117;
        const c=(i+j+n)%4;
        if(/Blumen/.test(name)){
          row.cone(194,x,v-.042,.136,.129,.114,.245,P);
          row.ball(c?'red':241,x,v+.056,.119,.157,.128,.341);
        }else if(/Küchenrollen/.test(name)){
          row.cyl(241,x,v,.11,.176,.205,.498);
          row.cyl(0,x,v+.102,.11,.069,.018,.156);
        }else{
          row.box(c===0?'red':c===1?96:234,x,v,.091,.717/count,.198,.539,-.046);
          row.box(15,x,v+.046,.382,.566/count,.027,.041);
          row.box(c===0?237:141,x,v-.021,.382,.453/count,.051,.041);
        }
      }
    }
  }
}

function sign({b,part,pedestal,name,p,h,w,model,sides,frame,index,n}){
  const screen=model==='screen',board=/Abfahrt|Fahrplan|Pendel|Rundenzähler/.test(name);
  const portrait=/porträt|Porträt|Fotowand/.test(name);
  const grid=/Monitor|Fernseh/.test(name);
  const lift=(p.liftY||0)/h;
  for(const s of sides){
    b.box(0,.399*s,.231-lift*.5,-.252,.044,.506+lift,.149);
    b.box(213,.391*s,.223-lift*.5,-.164,.018,.447+lift,.022);
    b.box(0,.399*s,.036-lift,0,.131,.066,.864);
  }
  const a=part(0,.512,.023,(a,t,q,k,m,s)=>{a.rotation.z=(board?.021*sin(t*1.27):0)+.13*k-.106*s;a.rotation.x=-.38*q-.298*s;});
  a.box(2,0,0,0,1,.957,.535);
  a.box(screen?201:242,0,0,.276,.949,.862,.058);
  if(board){
    a.box(6,0,-.057,.319,.923,.657,.049);
    for(let j=0;j<4;j++)for(let l=0;l<4;l++){
      const x=[-.388,-.182,.137,.356][l];
      a.box(j===1&&l===3?'red':219,x,.174-j*.144,.36,[.076,.183+.033*(j%3),.112,.072][l],.046,.04);
    }
    a.box('red',-.25,.349,.337,.399,.089,.039);
  }else if(portrait){
    for(let j=-1;j<2;j++){
      a.box(j===0?'red':10,j*.301,0,.319,.287,.749,.068);
      a.ball(245,j*.301,.117,.377,.179,.348,.104);
      a.ball(44,j*.301,-.193,.351,.237,.302,.145);
      a.box(0,j*.301,.148,.441,.151,.046,.047,0,0,.16*j);
    }
  }else if(/Umleitung|Reklame|Spur|Warn/.test(name)){
    a.box(0,0,0,.322,.929,.778,.033);
    for(let i=-1;i<=1;i++)for(const s of sides)a.box(i===0?'red':247,i*.268,s*.119,.365,.069,.38,.03,0,0,s*.589);
  }else if(/Schlüssel|Pinnwand|Zähltafel/.test(name)){
    for(let j=0;j<10;j++){
      const x=(j%5-2)*.165,y=j>=5?.16:-.16;
      a.box(j%3?30:'red',x,y,.329,.099,.195,.092,0,0,sin(j)*.19);
      a.box(224,x,y+.048,.383,.044,.05,.048);
    }
  }else{
    const rows=grid?2:1,cols=grid?3:1;
    for(let j=0;j<cols;j++)for(let k=0;k<rows;k++){
      const x=(j-(cols-1)*.5)*.937/cols,y=(k-(rows-1)*.5)*.827/rows;
      a.box(6,x,y,.324,.913/cols,.797/rows,.084);
      a.box(61,x,y,.372,.831/cols,.713/rows,.029);
      for(let l=0;l<4;l++)a.box((l+n)%3?'red':241,x+(-.286+.188*l)/cols,y+sin(l+j*3)*.101/rows,.393,.201/cols,.043/rows,.024,0,0,.46*cos(j+l*3));
      a.box(244,x-.172/cols,y-.264/rows,.394,.398/cols,.039/rows,.035);
    }
  }
}

function glass({b,part,name,sides,frame,stripe,index,n}){
  const shop=/Parfüm|Kiosk|Saft|kühlung|Shop|shop/.test(name);
  frame(.486,.924,-.061,.616);
  b.box(0,0,.048,0,1,.096,.939);
  if(shop){
    b.box(46,0,.503,-.398,.856,.875,.12);
    for(let j=0;j<3;j++){
      const y=.154+.241*j;
      b.box(237,0,y,.017,.866,.034,.758);
      for(let i=-1;i<=1;i++){
        const x=i*.23;
        b.box((i+j+n)%3?'red':201,x,y+.079,.123,.133,.116,.352);
        b.box(2,x,y+.16,.132,.059,.046,.19);
        b.box(238,x,y+.074,.317,.091,.049,.034);
      }
    }
  }
  const pane=part(-.407,.491,.366,(a,t,q,k,m,s)=>{a.rotation.y=-.42*q;a.scale.y=1-.966*s;a.position.y=.491-.376*s;});
  if(!shop){
    pane.box(105,.407,0,0,.797,.831,.047);
    pane.box(164,.407,0,.033,.764,.803,.038);
    pane.box(50,.407,0,.061,.016,.797,.028);
    pane.box(22,.397,.086,.062,.782,.016,.031);
  }
  for(let i=0;i<3;i++){
    pane.box(251,.122+i*.239,-.071+i*.067,.084,.028,.459,.043,0,0,-.251);
    pane.box(246,.17+i*.239,-.131+i*.067,.084,.014,.187,.044,0,0,-.251);
  }
  pane.box(11,.407,-.27,.108,.799,.049,.037);
  pane.box('red',.219,-.27,.136,.32,.031,.029);
}

function booth({b,part,name,index,n,sides,badge}){
  const slot=/Jackpot|Fahrchip/.test(name);
  b.box(0,0,.487,0,.929,.969,.816);
  b.box(221,0,.436,.068,.874,.823,.753);
  b.box(0,0,.64,.451,.779,.342,.058);
  b.box(slot?'darkred':57,0,.643,.483,.715,.3,.029);
  if(slot){
    for(let j=0;j<3;j++){
      const x=(j-1)*.207;
      b.box(241,x,.633,.514,.19,.228,.049);
      b.ball(j===0?0:'red',x,.641,.549,.117,.087,.108);
    }
    b.cyl(0,.461,.477,.118,.059,.306,.051,-.573);
    b.ball('red',.476,.609,.02,.159,.098,.212);
  }else{
    for(let i=0;i<4;i++)b.box(i?'red':235,-.123+.053*(i%3),.729-.055*i,.503,.371+.077*(i%3),.026,.023);
    for(let j=0;j<6;j++)b.box(j===3?'red':20,.235+.078*(j%2),.383-.061*(j>>1),.452,.061,.037,.039);
  }
  b.box(index===0?'red':19,0,.914,.034,.986,.122,.878);
  if(/Billett/.test(name)){b.label('BILLETT',0,.913,.482,.829,.095,0,'red');badge(b,-.296,.214,.466,.121);}
  else for(let j=-2;j<=2;j++)b.box(j===0?'red':225,.162*j,.914,.475,.109,.047,.024);
  b.box(0,-.099,.187,.452,.319,.099,.038);
  const ticket=part(-.102,.183,.469,(a,t,q,k,m,s)=>{a.rotation.x=-.413-.127*sin(t*2.32)-q*.56;a.position.z=.469+.092*q;});
  ticket.box(240,0,-.051,0,.223,.126,.033);ticket.box('red',0,-.083,.018,.147,.016,.02);
}

function door({b,part,index,name,frame,sides,n}){
  const bars=/Gitter|gitter|Falltor|Hoftor/.test(name)||index===5;
  const rolling=/Roll|roll|Stauklappe|Werkstatt|Wachhund/.test(name);
  frame(.492,.934,0,.803);
  b.box(0,0,.922,0,.982,.127,.963);
  for(const s of sides)b.box(247,s*.473,.424,.405,.037,.778,.09);
  const flap=part(0,0,0,(a,t,q,k,m,s)=>{a.position.y=(bars?.092:.017)+q*.258+.034*k+s*.208;});
  if(bars||rolling){
    for(let i=-4;i<=4;i++){
      if(bars)flap.box(i%2?11:40,i*.094,.397,0,.039,.791,.349);
      else flap.box(i%2===0?183:96,0,.427+i*.087,0,.858,.073,.419);
    }
    for(const y of [.027,.486,.789])flap.box(0,0,y,0,.884,.051,.571);
    flap.box('red',0,.037,.291,.838,.022,.069);
  }else{
    b.box(11,0,.457,-.304,.864,.887,.144);
    for(const s of sides){
      const pane=part(s*.225,.441,0,(a,t,q,k,m,sunk)=>{a.position.x=s*(.225+.159*q+.144*sunk);});
      pane.box(185,0,0,0,.406,.819,.371);
      pane.box(9,0,.107,.192,.348,.426,.047);
      pane.box(76,0,.107,.221,.302,.381,.038);
      pane.box(230,0,.107,.249,.027,.293,.059,0,0,-.243);
      pane.box('red',0,-.17,.235,.4,.054,.034);
      pane.box(0,-s*.143,-.049,.283,.046,.137,.12);
    }
  }
  b.box('red',0,.921,.489,.264,.033,.04);
}

function rail({b,part,wheel,name,model,index,n,sides,w,h}){
  const net=model==='net',queue=/Warteschlange/.test(name);
  const fence=/Gitter|Brüstung|Geländer|brüstung|leiter|Leiter|Velo/.test(name);
  const gate=/Dreh|dreh|Sperre|sperre|Hofkreuz|schleuse/.test(name);
  if(gate){
    b.box(0,0,.456,0,.224,.914,.838);
    b.box(222,0,.815,0,.24,.213,.949);
    const arms=wheel(0,.515,0,Math.min(.92,h/w*1.08),0,-2.1);
    for(let j=0;j<3;j++){
      const phi=j*P*2/3-.28;
      arms.box(j===0?'red':32,.219*sin(phi),.219*cos(phi),.39,.038,.436,.179,0,0,-phi);
      arms.box(226,.396*sin(phi),.396*cos(phi),.399,.055,.077,.224,0,0,-phi);
    }
    arms.cyl(9,0,0,.406,.134,.347,.134,H);
    return;
  }
  for(const s of sides){
    b.box(0,.44*s,.475,0,.057,.948,.681);
    b.box(227,.431*s,.481,.347,.023,.819,.081);
    b.box(0,.44*s,.059,0,.116,.118,.997);
    b.box(queue?'red':52,.44*s,.937,0,.078,.097,.794);
  }
  const bar=part(0,.462,0,(a,t,q,k,m,s)=>{a.rotation.z=(queue?.028:.117)*q-.158*s;a.position.z=q*.39;});
  if(net){
    for(const s of sides){
      bar.box(0,0,.382*s,0,.881,.047,.333);
      for(let j=-3;j<=3;j++){
        const k=j*.11;
        bar.box(j%3?65:4,k,0,.019*s,.012,.633,.058,0,0,s*.281);
      }
    }
    bar.box('red',0,.353,.084,.847,.022,.137);
  }else if(queue){
    for(let j=-3;j<=3;j++)bar.box('red',j*.121,.264+.008*j*j,0,.129,.092,.316,0,0,j*.079);
  }else if(fence){
    for(let i=0;i<2;i++)bar.box(i?246:73,0,.381-i*.612,0,.938,.066,.399);
    for(let j=-3;j<=3;j++)bar.box(j%2?24:108,j*.113,.066,0,.024,.59,.172);
  }else if(/Prellbock|Federbande|Leitplanke/.test(name)){
    bar.box(0,0,0,0,.981,.576,.782);
    for(let j=-3;j<=3;j++)bar.box(j%2?'red':245,j*.131,.029,.401,.094,.408,.139,0,0,.154);
  }else{
    for(const y of [.02,.282]){
      bar.box(4,0,y,0,.965,.166,.733);
      bar.box(208,0,y+.021,.377,.92,.089,.074);
      bar.box('red',-.283,y+.021,.426,.209,.09,.063);
    }
  }
}

function cart({b,part,name,index,n,sides,model}){
  const crate=model==='crate',bin=model==='bin',rolling=model==='cart';
  if(rolling){
    for(const s of sides)for(const j of sides){
      b.cyl(0,s*.339,.108,.366*j,.163,.12,.192,H);
      b.cyl(176,s*.339,.108,.439*j,.078,.024,.094,H);
    }
    b.box(0,0,.232,0,.961,.075,.894);
    for(const s of sides)b.box(33,-.424,.642,.36*s,.046,.74,.059);
    b.box('red',-.424,.972,0,.098,.069,.89);
  }
  const box=part(0,rolling?.287:.028,0,(a,t,q,k,m,s)=>{
    a.position.y=(rolling?.287:.028)+q*.099;a.rotation.z=-q*(bin?.347:.151)+.11*k-.3*s;
  });
  if(rolling&&/Gepäck|Zugbegleiter|Rollpalette|Bücher/.test(name)){
    for(let j=0;j<3;j++){
      const x=.103-.036*j,y=.112+j*.204;
      box.box(5,x,y,0,.643-j*.04,.224,.745,0,.048*j);
      box.box(j===1?'red':201,x,y,0,.604-j*.043,.184,.764,0,.048*j);
      for(const s of sides)box.box(0,x+.188*s,y,0,.044,.226,.78,0,.048*j);
    }
    return;
  }
  if(crate){
    box.box(5,0,.44,0,.934,.866,.903);
    box.box(n%2?187:236,0,.439,0,.951,.803,.934);
    for(const s of sides)box.box(4,.281*s,.448,0,.062,.897,.967);
    box.box(0,0,.815,0,1,.091,.967);
    box.box('red',0,.457,.478,.347,.251,.029);
    box.box(243,0,.477,.496,.263,.037,.018);
    box.box(243,-.046,.398,.499,.174,.026,.023);
    if(/Ski|Objektiv|Zauber/.test(name))box.box(0,0,.931,0,.313,.073,.126);
    return;
  }
  const bottom=.081,top=rolling?.56:/Schirm/.test(name)?.741:.858;
  box.box(8,0,bottom,0,.937,.161,.872);
  for(const s of sides){
    box.box(6,.41*s,top*.55,0,.067,top,.79,0,0,-.125*s);
    box.box(231,.412*s,top*.55,.305,.047,top*.92,.194,0,0,-.125*s);
    for(let j=-4;j<=4;j++)box.box(rolling?55:177,j*.097,top*.521,s*.395,rolling?.025:.098,top*.874,.059);
    box.box(0,0,top,s*.416,.966,.089,.133);
  }
  box.box('red',0,top,.437,.658,.07,.14);
  if(/Frucht|Kühl|Fisch|Futter|Sack|Baken|Sand|Kipp/.test(name)){
    for(let j=-1;j<2;j++)box.ball(j?'red':203,.241*j,.822,.053*j,.259,.185,.325);
  }
  if(/Schirm/.test(name))for(let j=-1;j<2;j++){
    box.box(j?'red':32,j*.201,.674,0,.054,.595,.084,0,0,j*.264);
    box.ring(0,j*.118,.953,0,.142,.148,.579);
  }
}
function lamp({b,part,model,name,w,h,p,sides,n}){
  const light=model==='light',mast=model==='pole'||light;
  const lift=(p.liftY||0)/h;
  if(mast){
    b.box(0,0,.395-lift*.5,-.198,light?.112:.248,lift+.793,.316);
    b.box(224,0,.402-lift*.5,-.031,light?.041:.075,lift+.666,.061);
    b.box(0,0,.036-lift,0,.858,.073,.783);
    const head=part(0,light?.789:.844,-.034,(a,t,q,k,m,s)=>{
      a.rotation.y=(light?.73:.127)*sin(t*1.32)+q*1.624;a.rotation.x=.109+.222*q+.664*s;
    });
    if(light||/Fernrohr|Mikrofon|mikrofon|stativ/.test(name)){
      const tube=light?.568:.769;
      head.cyl(0,0,0,0,tube,.768,tube*w/h,H);
      head.cyl(light?250:75,0,0,.398,tube*.813,.057,tube*.813*w/h,H);
      head.cyl(light?'hot':18,0,0,.449,tube*.423,.039,tube*.423*w/h,H);
      head.box(7,0,tube*.43*w/h,.175,tube*1.075,.047,.683);
    }else{
      head.box(15,0,.016,0,.695,.297,.749);
      head.box(203,0,.047,0,.74,.081,.773);head.box('red',0,-.038,.408,.692,.051,.068);
    }
    return;
  }
  for(const s of sides){
    b.cyl(12,s*.452,.48,0,.049,.956,.319);
    b.box(243,s*.452,.834,0,.069,.057,.396);
  }
  const line=part(0,.823,0,(a,t,q,k,m,s)=>{a.rotation.x=.077*sin(t*1.94)-q*.461;a.position.y=.823-.166*s;});
  for(let j=-5;j<=5;j++){
    line.box(j%3===0?'red':22,j*.083,.011*j*j-.263,0,.096,.036,.121,0,0,.183*j);
    if(/Wimpel|Ausweis|Presse/.test(name)&&j%2){
      line.box(j%3?'red':244,j*.083,.011*j*j-.336,0,.133,.123,.041,0,0,.167*j);
    }
  }
  if(/Ladestation|Luft|luft|Telefon/.test(name)){
    line.box(0,0,-.371,0,.119,.205,.317);line.box(222,0,-.404,.173,.081,.079,.071);
  }
}

function awning({b,part,p,sides,name,h,index}){
  const post=(p.liftY||0)/h,parasol=/schirm|Schirm/.test(name);
  if(parasol){
    b.cyl(0,0,.439-post*.5,0,.039,.906+post,.066);
    b.cyl(6,0,.061-post,0,.241,.091,.488);
    const shade=part(0,.656,0,(a,t,q,k,m,s)=>{a.rotation.z=k*.082;a.scale.x=1-.715*q-.39*s;});
    shade.cone(index===4?'red':9,0,0,0,.973,.591,.968);
    shade.cyl(243,0,-.273,0,1,.107,.989);
  }else{
    for(const s of sides){
      b.box(0,.457*s,.438-post*.5,-.387,.047,.898+post,.157);
      b.box(16,.452*s,.279,.011,.027,.087,.909,.277);
    }
    const sheet=part(0,.79,-.419,(a,t,q,k,m,s)=>{a.rotation.x=.251+q*.312;a.scale.z=1-.36*q-.82*s;});
    for(let j=-4;j<=4;j++){
      const c=j%2?244:index===4||index===3?'red':24;
      sheet.box(c,j*.109,.008,.435,.11,.119,.871);
      sheet.box(c,j*.109,-.144,.856,.11,.308,.065);
    }
  }
}
function seat({b,name,part,sides,n}){
  if(name==='Trapez'){
    for(const s of sides)b.cyl(0,s*.418,.616,0,.038,.795,.038);
    b.box(19,0,.228,0,.977,.074,.134);
    return;
  }
  b.cyl(0,0,.201,0,.153,.346,.149);
  for(let j=0;j<5;j++){
    const a=j*2*P/5;
    b.box(32,.185*sin(a),.077,.185*cos(a),.049,.067,.471,0,a);
    b.ball(0,.376*sin(a),.044,.376*cos(a),.121,.084,.114);
  }
  const chair=part(0,.352,0,(a,t,q,k,m,s)=>{a.rotation.y=sin(t*.821)*.038+4.91*m;a.rotation.x=-.167*q-.435*s;});
  chair.box(0,0,.05,0,.861,.133,.756);
  chair.box(n%2?'red':149,0,.107,.023,.786,.087,.723);
  chair.box(0,0,.351,-.311,.791,.542,.182,-.162);
  for(let j=0;j<3;j++)chair.box(j===2?68:174,0,.236+j*.134,-.192-.019*j,.717,.123,.093,-.162);
  for(const s of sides){
    chair.box(0,.428*s,.164,0,.071,.192,.106);chair.box(30,.433*s,.245,0,.102,.071,.558);
  }
}

function gong({b,name,part,frame,w,h,sides}){
  frame(.486,.911,-.282,.33);
  if(name==='Skelettkapelle'){
    for(const j of [-1,0,1]){
      const x=j*.264;
      b.cyl(238,x,.311,-.061,.044,.361,.071);
      b.ball(248,x,.612,-.08,.226,.204,.491);
      for(const s of sides)b.ball(0,x+.044*s,.62,.119,.056,.064,.084);
      b.box(0,x,.562,.094,.087,.027,.092);
      for(let i=0;i<4;i++)b.box(231,x,.271+.059*i,0,.204-i*.017,.025,.14);
    }
  }
  const plate=part(0,.851,.031,(a,t,q,k,m,s)=>{a.rotation.x=.039*sin(t*1.64)+q*.616+k*.223;a.rotation.z=.084*k-.317*s;});
  if(name==='Skelettkapelle'){
    plate.cyl('red',0,-.655,.253,.569,.239,.366,H);plate.cyl(229,0,-.655,.386,.512,.064,.325,H);
  }else if(/Glocke|glocke/.test(name)){
    plate.cone(196,0,-.314,0,.693,.478,.733);plate.cyl(12,0,-.542,0,.808,.059,.918);plate.ball('red',0,-.63,0,.236,.159,.341);
  }else{
    plate.cyl(0,0,-.361,0,.805,.181,.805*w/h,H);
    plate.cyl(234,0,-.361,.117,.731,.1,.731*w/h,H);
    plate.cyl(name==='Lautsprecherprobe'?16:'red',0,-.361,.185,.451,.113,.451*w/h,H);
    plate.ball(21,0,-.361,.263,.194,.194*w/h,.297);
  }
}

export function interior(c){
  switch(c.model){
    case 'locker':case 'shelf':return rack(c);
    case 'desk':return counter(c);
    case 'sign':case 'screen':return sign(c);
    case 'glass':return glass(c);
    case 'kiosk':return booth(c);
    case 'door':return door(c);
    case 'rail':case 'net':return rail(c);
    case 'cart':case 'crate':case 'bin':return cart(c);
    case 'pole':case 'light':case 'cable':return lamp(c);
    case 'canopy':return awning(c);
    case 'seat':return seat(c);
    case 'gong':case 'sculpture':return gong(c);
    default:throw Error('Unbekanntes Einrichtungsmodell '+c.model+' für '+c.name);
  }
}
