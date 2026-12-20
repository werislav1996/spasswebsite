// Physische Rollenbahnen, Hubwerke, Greifer und Antriebe.
import {pressTravel,springTravel} from './mechanics.js';
const P=Math.PI,H=P/2,sin=Math.sin,cos=Math.cos;
const elapsed=(p,m)=>p.legacy?.95-m:.9*(1-m);
function platform({b,w,h,d,name,model,part,stripe,sides,n,p}){
  const grid=model==='grate'||model==='vent', lift=model==='lift',spring=model==='spring';
  const opening=/Wanne|wanne|Grube|grube|Rinne|rinne|Schotter|Auslauf/.test(name);
  b.box(0,0,.153,0,.988,.303,.989);
  if(spring){
    b.cyl(0,0,.229,0,.993,.192,.989);
    for(const y of [.315,.46,.61])b.ring(y===.46?'red':239,0,y,0,.736,.69,1.71,H);
    const pad=part(0,.744,0,(a,t,q,k,m)=>{a.position.y=.744+springTravel(elapsed(p,m))*.74;a.rotation.z=.04*k;});
    pad.cyl('red',0,0,0,.953,.368,.916);
    pad.cyl(19,0,.203,0,.825,.075,.77);
    for(let j=0;j<7;j++)pad.box(j===3?'red':233,.1*(j-3),.25,0,.028,.025,.561-.036*(j-3)**2);
    return;
  }
  if(lift)for(const s of sides){
    b.box(0,.364*s,.46,0,.052,.35,.736,.33);
    b.box('red',.363*s,.504,0,.075,.183,.728,-.34);
    b.box(222,.389*s,.435,0,.018,.489,.089);
  }
  const a=part(0,lift?.776:.697,0,(a,t,q,k,m,s)=>{
    a.position.y=(lift?.776:.697)+(lift?springTravel(elapsed(p,m))*.96+.055*sin(t*2):-.28*q)-.235*s;
    a.rotation.x=lift?-.056*k:-(grid?.062:.201)*q;
  });
  if(grid){
    const louver=model==='vent'||/Lüft|lüft/.test(name);
    for(const s of sides){
      b.box(155,.455*s,.56,0,.09,.72,1);
      b.box(245,0,.79,.473*s,.986,.332,.04);
    }
    if(louver){
      const fan=part(0,.365,0,(a,t,q,k,m)=>{a.rotation.y=-t*3.26+3*m;});
      fan.group.scale.x=d/w;
      for(let j=0;j<6;j++){
        const x=j*P/3;
        fan.box(j%2?'red':191,.205*sin(x),0,.205*cos(x),.157,.071,.347,0,x+.269);
      }
    }
    const n=louver?11:8;
    for(let j=0;j<n;j++)a.box(j%3===0?232:138,(j-(n-1)*.5)*.849/n,0,0,.415/n,.377,.873,0,0,louver?.161:0);
    if(!louver)for(const s of sides)a.box(83,0,-.267,s*.241,.834,.245,.075);
  }else{
    const scale=/waage|Gewichtskontrolle/.test(name);
    a.box(0,0,.011,0,.993,.382,.986);
    a.box(opening?68:209,0,.218,0,.934,.062,.897);
    if(scale){
      a.cyl(0,0,.236,0,.533,.074,.729);
      a.cyl(230,0,.299,0,.497,.057,.682);
      a.box(0,0,.283,-.369,.263,.047,.136);
      for(let i=0;i<3;i++)a.box('red',.064*(i-1),.311,-.369,.043,.039,.083);
    }else if(/Gabel|gabel|heb|Heb|säulenlift|Prüfplatte/.test(name)){
      for(const s of sides){
        a.box(0,.28*s,.304,0,.184,.134,.784);
        a.box('red',.28*s,.402,.188,.143,.066,.369);
      }
    }else if(opening){
      for(let j=-3;j<4;j++)a.box(j%2?31:149,j*.122,.302,0,.041,.069,.773);
    }else{
      for(let j=-3;j<=3;j++)a.box(57,0,.28,j*.122,.84,.047,.024);
      for(const s of sides)a.box('red',s*.419,.319,0,.038,.055,.816);
    }
    for(const s of sides)a.box(s>0?'red':243,0,-.021,s*.49,.874,.182,.033);
  }
}

function belt({b,part,name,sides,index,n}){
  const paper=/Plotter|Etikett|Akten|Protokoll/.test(name),scan=/scanner|Waschstrasse|Rolltreppe/.test(name);
  for(const s of sides)for(const j of sides){
    b.box(3,.395*s,.343,.379*j,.069,.685,.115);
    b.box(165,.393*s,.32,.412*j,.033,.468,.059);
  }
  b.box(9,0,.663,0,.981,.235,.897);
  for(let j=-5;j<=5;j++){
    b.cyl(Math.abs(j)%3===0?215:128,j*.085,.786,0,.079,.794,.079*2.1,H);
    b.box(0,j*.085,.794,.459,.041,.09,.059);
  }
  for(const s of sides)b.box(0,0,.717,s*.436,1,.158,.091);
  for(let k=-1;k<2;k++)b.box(k?'red':243,.315+k*.042,.715,.491,.033,.103,.033,0,0,.29);
  const load=part(0,.898,0,(a,t,q,k,m,s)=>{
    a.position.x=.278*sin(t*1.45)+q*.21;a.rotation.y=k*.43;a.position.y=.898+q*.29;
  });
  if(paper){
    for(let j=0;j<3;j++)load.box(j===2?247:67,0,j*.044,0,.306,.032,.569,0,.13*j);
    for(let j=-1;j<2;j++)load.box(j===0?'red':21,0,.113,j*.087,.207,.015,.029);
  }else if(/Kasse|Leergut|Tablett|Geschirr/.test(name)){
    for(let i=-1;i<=1;i++){
      load.cyl(i===0?'red':246,.085*i,.072,0,.068,.239,.159);
      load.cyl(3,.085*i,.193,0,.041,.021,.103);
    }
  }else{
    load.box(21,0,.035,0,.297,.208,.49);
    load.box(index===0?'red':209,0,.068,0,.281,.16,.509);
    for(const s of sides)load.box(0,s*.088,.041,0,.022,.207,.524);
  }
  if(scan)b.box(0,-.39,.902,0,.14,.282,.919);
}

function motor({b,w,h,d,name,n,part,wheel,model,pedestal,sides,stripe}){
  const brush=/bürste|Bürsten|Reinigungswagen/.test(name),fan=model==='fan';
  const front=/trommel|haspel|Winde|winde|Tresor|Waschmaschine|Drehra|Revisionsrad|Kabeltrommel|Sicherungsrolle/.test(name);
  if(/Bodenpolierer|Saugroboter/.test(name)){
    if(name==='Saugroboter'){
      b.cyl(0,0,.235,0,.969,.47,.966);
      b.cyl(249,0,.546,0,.946,.217,.941);
      b.cyl(38,0,.739,-.081,.334,.239,.335);
      const eye=part(0,.772,-.081,(a,t,q,k,m)=>{a.rotation.y=t*2.42+4*m;});
      eye.box('red',0,0,.161,.139,.123,.061);
      b.box(0,0,.466,.447,.325,.111,.094);
      return;
    }
    b.cyl(0,0,.141,0,.946,.259,.954);
    b.cyl(244,0,.287,0,.883,.11,.889);
    const head=part(0,.355,.012,(a,t,q,k,m)=>{a.rotation.y=t*2.4+5*m;a.position.y=.356+q*.232;});
    head.cyl(0,0,0,0,.379,.14,.379);head.box('red',.124,.083,0,.112,.042,.071);
    if(name==='Bodenpolierer'){
      b.box(0,0,.632,-.267,.088,.686,.129,-.235);
      b.box(0,0,.941,-.328,.562,.072,.106);b.box('red',0,.628,-.221,.28,.266,.197,-.235);
    }
    return;
  }
  if(brush){
    for(const s of sides)b.box(0,.439*s,.478,0,.111,.951,.515);
    const spindle=part(0,.522,0,(a,t,q,k,m)=>{a.rotation.x=4*t+5*m;});
    spindle.group.scale.y=d/h;
    for(let j=0;j<9;j++)spindle.cyl(j%3===0?'red':j%2?226:36,(j-4)*.088,0,0,.961,.081,.964,0,0,H);
    for(let j=0;j<9;j++){
      const a=j*P*2/9;
      spindle.box(16,0,.451*sin(a),.451*cos(a),.761,.102,.123,-a);
    }
    return;
  }
  if(fan||front){
    b.box(0,0,.084,0,.8,.16,.753);
    if(fan){
      pedestal(0,.542,-.207,.136);
      b.cyl(0,0,.557,-.16,.966,.564,.966*w/h,H);
      b.cyl(74,0,.557,.143,.896,.055,.896*w/h,H);
    }else{
      b.box(0,0,.469,-.095,.957,.861,.766);
      b.box(203,0,.474,.293,.891,.799,.06);
      b.box('red',.331,.79,.341,.126,.044,.043);
      b.cyl(0,0,.457,.312,.696,.06,.696*w/h,H);
    }
    const turn=wheel(0,fan?.557:.457,fan?.202:.392,fan?.846:.642,fan?-3.8:.94,-3.7);
    const count=fan?6:5;
    turn.cyl(10,0,0,0,.258,.164,.258,H);
    for(let j=0;j<count;j++){
      const a=j*2*P/count;
      turn.box(j%3?238:'red',.26*sin(a),.26*cos(a),0,fan?.196:.083,.399,.057,0,0,-a+(fan?.27:0));
    }
    turn.cyl('red',0,0,.079,.164,.087,.164,H);
    turn.ring(225,0,0,.113,1,1,.57);
    if(fan)for(let j=-2;j<=2;j++)b.box(0,.141*j,.557,.385,.018,(.882-.064*j*j)*w/h,.057);
    return;
  }
  b.cyl(0,0,.093,0,.94,.186,.93);
  b.cyl(209,0,.277,0,.736,.243,.714);
  const spin=part(0,.481,0,(a,t,q,k,m)=>{a.rotation.y=t*.994+5*m;a.position.y=.481+.088*q;a.rotation.x=k*.074;});
  spin.cyl(0,0,0,0,.996,.195,.972);spin.cyl(229,0,.11,0,.957,.058,.931);
  if(/Kaffeemühle|Salatschleuder|Zuckerwatte/.test(name)){
    spin.cone(245,0,.223,0,.769,.296,.753,P);
    spin.cyl('red',0,.361,0,.821,.062,.814);
    spin.ball(name==='Zuckerwatte'?251:38,0,.381,0,.598,.147,.596);
  }else if(/Pizzastand/.test(name)){
    spin.cyl(241,0,.231,0,.777,.115,.767);
    for(let j=0;j<6;j++)spin.cyl('red',.219*sin(j*P/3),.296,.219*cos(j*P/3),.107,.034,.107);
    b.box(0,0,.843,-.368,.924,.316,.177);
    b.box(229,0,.964,-.217,.953,.056,.569);
  }else for(let j=0;j<6;j++){
    const a=j*P/3;
    spin.box(j%2?'red':33,.32*sin(a),.166,.32*cos(a),.139,.091,.195,0,a);
  }
  if(/prüfstand|Asphalt|Schuhputzer|drehteller|Beladerollen/i.test(name)){
    for(const j of [-1,1]){
      spin.cyl(j===1?21:76,.191*j,.303,0,.289,.618,.278,H);
      spin.cyl(j===1?236:'red',.191*j,.303,.326,.219,.056,.21,H);
    }
  }
  if(/Kleinteile|Dosenstern|Falzkopf|drehtisch|Folien|Bandwender/.test(name)){
    spin.cyl(17,0,.27,0,.351,.273,.351);spin.cyl(232,0,.39,0,.394,.071,.394);
  }
}

function press({b,part,name,frame,stripe,sides,index,n,p}){
  const paper=/Papier|Kopier|Heft|Binde|Protokoll|Drucker|Siegel|Archiv/.test(name);
  if(paper){
    b.box(0,0,.363,0,.934,.706,.845);b.box(237,0,.293,.359,.877,.517,.218);
    for(let j=0;j<3;j++){
      b.box(0,0,.181+j*.153,.475,.789,.02,.025);
      b.box(16,.065,.246+j*.153,.475,.272,.031,.044);
    }
    b.box(0,0,.712,-.127,.979,.139,.713);
    b.box(223,0,.81,-.106,.866,.09,.735);
    b.box(0,-.115,.898,-.133,.577,.087,.46);
    b.box(237,-.111,.955,-.117,.472,.042,.411,0,.173);
    b.box(63,.226,.728,.359,.398,.152,.221,-.29);
    b.box('red',.321,.734,.474,.085,.042,.029);
    const paper=part(-.154,.624,.319,(a,t,q,k,m,s)=>{a.position.z=.314+.045*sin(t*3)+.259*q;a.rotation.x=k*.21+.814*s;});
    for(let j=0;j<3;j++)paper.box(j===1?35:243,0,.016*j,.031*j,.47,.017,.359,0,j*.124);
    paper.box('red',-.1,.047,.171,.129,.016,.073);
    return;
  }
  b.box(0,0,.136,0,1,.269,.927);
  b.box(172,0,.204,0,.961,.109,.972);
  for(const s of sides){
    b.box(0,s*.408,.562,-.129,.155,.723,.59);
    b.box(236,s*.406,.559,.18,.078,.664,.035);
    b.cyl(112,s*.231,.757,0,.121,.353,.149);
  }
  b.box(0,0,.929,-.015,.982,.129,.83);
  stripe(b,0,.934,.409,.855,.086);
  const ram=part(0,.795,.009,(a,t,q,k,m,s,off)=>{
    a.position.y=.795-(off?0:.018*sin(t*2.3))-.196*pressTravel(elapsed(p,m))-.224*s;
  });
  ram.box(5,0,0,0,.647,.149,.746);
  ram.box('red',0,-.047,.014,.623,.061,.764);
  if(/Stempel|Fal[tz]|Vorpresse/.test(name))ram.cyl(243,0,-.11,0,.342,.103,.422);
  else for(let j=-2;j<=2;j++)ram.box(212,j*.095,-.093,0,.044,.046,.624);
}

function winch({b,model,part,sides,name,stripe,frame,n}){
  const twin=model==='claw',mag=/magnet|Magnet|Gegengewicht|Vakuum/.test(name);
  if(twin){
    frame(.493,.882,-.338,.27);b.box(0,0,.073,0,1,.146,.834);
    b.box(231,0,.142,0,.974,.074,.86);
  }else{
    b.box(0,-.339,.496,-.29,.174,.989,.18);
    b.box(175,-.343,.465,-.182,.067,.782,.048);
    b.box(0,-.16,.834,-.192,.552,.063,.13,0,0,.388);
  }
  b.box(19,0,.946,0,.97,.111,.783);
  stripe(b,0,.947,.404,.87,.084);
  const pulley=part(0,.875,.029,(a,t,q,k,m,s)=>{a.position.y=.875-.021*sin(t*2.4)+.083*q;a.rotation.z=.035*sin(t*1.77)+.284*k;});
  pulley.cyl(0,0,-.185,0,.043,.372,.055);pulley.cyl(144,0,-.251,0,.087,.197,.121);
  pulley.box('red',0,-.377,0,.267,.094,.314);
  if(mag){
    pulley.cyl(0,0,-.476,0,.614,.113,.71);pulley.cyl(230,0,-.525,0,.639,.044,.741);
  }else if(/Kamerakran/.test(name)){
    pulley.box(0,0,-.52,0,.676,.201,.779);
    pulley.cyl(223,0,-.514,.393,.338,.23,.138,H);
    pulley.cyl(32,0,-.514,.498,.274,.16,.113,H);
  }else if(!twin){
    pulley.ring(0,0,-.529,0,.58,.257,2.28);pulley.box('red',-.119,-.534,.039,.108,.174,.157);
  }else{
    for(const s of sides){
      const jaw=part(s*.096,.46,.041,(a,t,q,k,m,sunk)=>{a.rotation.z=s*(.43+.064*sin(t*1.7)-.514*q);a.position.y=.46+.054*q-.096*sunk;});
      jaw.box(0,0,-.083,0,.114,.192,.41);
      jaw.box(209,0,-.081,.206,.074,.161,.024);
      jaw.box('red',-.05*s,-.176,0,.199,.058,.39,0,0,s*.37);
    }
    if(/Stofftier|Preisgreifer|Spielgreifer/.test(name))for(let j=-1;j<=1;j++){
      const x=.245*j;
      b.ball(j?'red':20,x,.236,.147,.187,.127,.233);
      for(const s of sides)b.ball(37,x+s*.063,.282,.135,.081,.053,.115);
      b.ball(246,x,.222,.244,.118,.049,.081);
    }
  }
}
function vehicle({b,name,sides,part,n,stripe}){
  const bus=/bus|car$|Geisterzug/.test(name),scooter=/Zweisitzer|scooter|Fahrbahn/.test(name);
  const trailer=/Tieflader|Kipper|Umleitung|Orgel/.test(name);
  b.box(0,0,.264,0,.988,.298,.822);
  b.box(scooter?'red':228,0,.337,0,.949,.178,.872);
  for(const s of sides)for(const k of sides){
    b.cyl(0,.301*s,.172,.427*k,.209,.134,.345,H);
    b.cyl(199,.301*s,.172,.496*k,.119,.031,.201,H);
    b.cyl(0,.301*s,.172,.516*k,.056,.02,.091,H);
  }
  b.box(0,.482,.212,0,.049,.123,.892);
  for(const s of sides)b.box('red',s*.46,.349,.445,.055,.07,.035);
  const top=part(0,.435,0,(a,t,q,k,m,s)=>{a.rotation.z=-.134*q+.111*k;a.position.y=.432+.041*q;a.scale.y=1-.72*s;});
  if(scooter){
    b.cyl(0,0,.239,0,1,.123,.993);
    top.box(0,-.163,.141,0,.165,.296,.536,0,0,.177);
    top.ring(0,.18,.187,0,.168,.263,.447,0,0,.142);
    top.cyl(216,-.352,.277,0,.029,.584,.046);
  }else if(trailer){
    top.box(0,0,.213,0,.857,.371,.754);top.box(134,0,.211,0,.875,.302,.759);
    for(let j=-3;j<=3;j++)top.box(0,j*.123,.2,.38,.019,.34,.037);
    stripe(top,0,.374,.4,.83,.067);
  }else{
    const length=bus?.898:.536;
    top.box(0,-.047,.182,0,length,.387,.716);
    top.box(167,-.047,.181,0,length+.011,.288,.727);
    const windows=bus?6:3;
    for(let j=0;j<windows;j++)top.box(19,-.046+(j-(windows-1)*.5)*length/windows,.185,.374,.021,.322,.034);
    top.box(243,-.048,.395,0,length+.041,.059,.787);
    top.box('red',-.119,.456,0,.103,.064,.279);
    if(name==='Geisterzug'){
      for(const s of sides){
        top.ball('red',s*.146,.223,.403,.182,.267,.089);
        top.box(5,s*.144,.274,.452,.196,.061,.059,0,0,s*.27);
      }
      top.box(0,0,-.051,.454,.481,.221,.078);
      for(let j=-2;j<=2;j++)top.cone(244,j*.081,-.043,.483,.058,.126,.058,P);
    }
  }
}
function tube({b,name,sides,part,index,n}){
  const stack=/Rohrbündel|Rohrstapel|Rohrbock|Rohrschelle/.test(name);
  const canon=/Kanone|kanone/.test(name);
  const drink=/Saftbar|Getränkestation|Softice/.test(name);
  b.box(0,0,.079,0,.94,.151,.81);
  if(stack){
    const pipes=part(0,.12,0,(a,t,q,k,m,s)=>{a.rotation.z=.091*k;a.scale.y=1-.54*s;});
    for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
      const x=(j-(2-i)/2)*.304,y=.148+.213*i;
      pipes.cyl(i===1?71:220,x,y,0,.306,.949,.251,H);
      pipes.cyl(0,x,y,.483,.23,.037,.187,H);
    }
    return;
  }
  if(canon){
    const gun=part(0,.353,.038,(a,t,q,k)=>{a.rotation.z=-.685-.54*q;a.position.x=-.128*q;});
    gun.cone(213,0,.162,0,.536,.786,.793,P);gun.cyl('red',0,.55,0,.565,.103,.739);
    gun.cyl(0,0,.61,0,.436,.027,.652);
    for(const k of sides)b.cyl(0,0,.227,k*.438,.486,.099,.387,H);
    return;
  }
  if(drink){
    b.box(0,0,.508,-.179,.845,.917,.522);b.box(232,0,.765,.116,.832,.338,.198);
    for(let i=-1;i<=1;i++){
      b.cyl(i?'red':25,i*.255,.759,.25,.094,.111,.074,H);
      b.cyl(0,i*.238,.536,.182,.083,.199,.116);
      b.cone(248,i*.238,.241,.195,.131,.19,.189,P);
    }
    return;
  }
  b.cyl(63,0,.48,-.16,.463,.914,.539);
  for(let j=0;j<4;j++)b.cyl(j===1?'red':20,0,.183+j*.237,-.16,.548,.066,.647);
  b.cyl(0,0,.712,.121,.479,.691,.379,H);b.cyl(243,0,.712,.454,.538,.079,.433,H);
  b.cyl(0,0,.712,.494,.411,.03,.322,H);
  const valve=part(.312,.316,.035,(a,t,q,k,m)=>{a.rotation.z=-2*m;});
  valve.ring('red',0,0,.192,.341,.269,1.64);
  for(const a of [0,P/3,-P/3])valve.box(18,0,0,.187,.035,.227,.054,0,0,a);
}

function barrel({b,part,name,n,sides}){
  const beverage=name==='Wasserspender',globe=name==='Globusbar';
  if(beverage||globe){
    b.cyl(13,0,.235,0,.743,.471,.748);
    b.cyl(227,0,.341,0,.771,.187,.765);
    const head=part(0,.692,0,(a,t,q,k)=>{a.rotation.z=-.22+q*.51;a.rotation.y=t*.242+q*1.3;});
    head.ball(globe?86:188,0,0,0,.754,.586,.754);head.ring('red',0,0,0,.914,.734,.639);
    for(let j=0;j<3;j++)head.box(232,(j-1)*.146,j*.031,.32,.126,.119,.048,0,0,.63);
    return;
  }
  const tank=part(0,0,0,(a,t,q,k)=>{a.rotation.z=-.213*q;a.rotation.x=.13*k;});
  tank.cyl(0,0,.47,0,.871,.931,.871);
  tank.cyl(n%2?'red':167,0,.448,0,.895,.737,.895);
  for(const y of [.112,.474,.818]){
    tank.cyl(0,0,y,0,.971,.087,.971);tank.cyl(225,0,y+.019,0,.979,.02,.979);
  }
  tank.cyl(216,.22,.96,0,.186,.076,.186);
  tank.box(246,0,.624,.447,.241,.177,.027,0,0,P/4);
  tank.box(0,0,.63,.47,.044,.104,.038);
}

export function workshop(c){
  const {model,name,b,part,stripe,sides,w,h,d,wheel}=c;
  switch(model){
    case 'grate':case 'plate':case 'vent':case 'lift':case 'spring':platform(c);break;
    case 'belt':belt(c);break;
    case 'drum':case 'fan':motor(c);break;
    case 'press':press(c);break;
    case 'hook':case 'claw':winch(c);break;
    case 'vehicle':vehicle(c);break;
    case 'tube':tube(c);break;
    case 'barrel':barrel(c);break;
    case 'saw':{
      b.box(0,0,.272,0,.731,.534,.688);b.box(214,0,.259,.361,.647,.334,.061);
      b.box(0,0,.49,0,1,.073,.978);stripe(b,0,.495,.49,.931,.05);
      const blade=wheel(0,.635,.074,.871,-3.8,-4);
      for(let j=0;j<16;j++){
        const a=j*P/8;
        blade.box(0,.448*sin(a),.448*cos(a),0,.112,.101,.114,0,0,-a+.529);
      }
      blade.cyl(239,0,0,0,.881,.161,.882,H);blade.cyl(0,0,0,.11,.29,.12,.29,H);
      blade.cyl('red',0,0,.179,.14,.091,.14,H);
      for(let j=0;j<6;j++)blade.cyl(0,.3*sin(j*P/3),.3*cos(j*P/3),.091,.062,.019,.062,H);
      break;
    }
    case 'tire':{
      const count=/Reihe|reihe|Lager|lager/.test(name)?3:1;
      for(let j=0;j<count;j++){
        const a=wheel(0,.49,.244*(j-(count-1)/2),.916,.351,3);
        a.cyl(10,0,0,0,.989,.38,.984,H);a.cyl(136,0,0,.191,.648,.046,.648,H);
        a.cyl(17,0,0,.226,.468,.05,.469,H);a.cyl('red',0,0,.263,.178,.03,.178,H);
        for(let i=0;i<7;i++)a.box(208,.243*sin(i*2*P/7),.243*cos(i*2*P/7),.263,.056,.198,.066,0,0,-i*2*P/7);
      }
      break;
    }
    default:return false;
  }
  return true;
}
