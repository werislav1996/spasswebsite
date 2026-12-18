// Requisitenwerkstatt. Coordinates follow the Rex hand rig, muzzle along -Z.
// The airport's bevel, static baking and separate moving groups are adapted
// here to Rex's materials, grip origin and five-beat clock.
(function(R,T){
'use strict';
// nose, width, finish, shoulder, feed, sight, handguard end, balance, kick, reload arc
const patterns={
  'M1911':[.235,.057,'blued','none','grip','notch',.204,.74,.86,.7],
  'USP .45':[.248,.064,'black','none','grip','block',.215,.79,.72,.32],
  'Desert Eagle':[.33,.078,'nickel','none','grip','blade',.295,.98,1.21,.81],
  'M9':[.256,.058,'nickel','none','grip','notch',.213,.7,.66,-.34],
  'Glock 18':[.222,.062,'graphite','none','stick','block',.201,.67,.39,.43],
  'MP5K':[.327,.074,'blued','cap','curve','hood',.285,.86,.41,.43],
  'UMP45':[.413,.079,'black','skeleton','stick','ring',.341,.93,.46,.55],
  'P90':[.379,.092,'olive','thumb','top','bridge',.315,.96,.39,-.44],
  'Vector':[.368,.082,'sand','wire','slope','dot',.307,.83,.36,-.27],
  'Mini-Uzi':[.284,.075,'graphite','wire','stick','ears',.224,.76,.42,.24],
  'M4A1':[.576,.079,'graphite','slider','stanag','dot',.427,1.1,.66,.82],
  'SCAR-H':[.631,.088,'sand','fold','box','holo',.47,1.18,.88,.48],
  'ACR':[.602,.08,'clay','fold','stanag','ring',.508,1.01,.53,-.42],
  'FAMAS':[.468,.079,'black','bull','rear','bridge',.365,1.08,.62,.71],
  'M16A4':[.693,.08,'blued','solid','stanag','carry',.546,1.11,.57,.75],
  'AK-47':[.647,.082,'blued','wood','banana','blade',.43,1.19,.94,-.28],
  'FAL':[.717,.08,'graphite','wood','box','scope',.505,1.11,.82,.93],
  'TAR-21':[.453,.086,'olive','thumb','rear','holo',.382,1,.56,-.36],
  'SPAS-12':[.718,.099,'graphite','over','tube','ears',.569,1.18,1.51,-.27],
  'AA-12':[.647,.103,'black','solid','drum','tower',.57,1.32,1.08,.41],
  'M1014':[.75,.084,'blued','slider','tube','ring',.487,1.27,1.39,.36],
  'Winchester 1887':[.633,.072,'blued','wood','lever','bead',.436,1.17,1.57,-.66],
  'RPD':[.741,.091,'graphite','wood','drum','blade',.465,1.35,1.13,.67],
  'AUG HBAR':[.597,.083,'olive','bull','rear','aug',.341,1.24,.72,-.38],
  'M240':[.857,.105,'blued','solid','belt','ring',.616,1.44,1.07,.54],
  'MG4':[.767,.097,'clay','fold','belt','dot',.563,1.39,.89,.78],
  'Intervention':[.953,.088,'sand','chassis','short','long',.632,1.39,1.59,.82],
  'Barrett M82':[1.026,.105,'graphite','chassis','box','long',.727,1.57,1.72,.94],
  'WA2000':[.579,.093,'blued','walnut','rear','scope',.512,1.23,1.09,-.31],
  'M21':[.773,.073,'blued','wood','box','scope',.523,1.16,.94,.61]
};
const pi=Math.PI;
function build(g,parts,kit){
  const {shell,unit,cell,root,accent}=parts;
  const {box,body,drum,group,mesh,ball,paint,edge,rubber,blue,tin,leather,graphite}=kit;
  const {model:name,family}=g;
  const [d,w,finish,stock,feed,sight,front,mass,recoil,twist]=patterns[name];
  const coat=paint[finish],wood=paint.wood,pistol=family===0,heavy=family===4,marksman=family===7;
  const half=w/2,back=group(root),fore=group(root),sides=[-1,1];
  const tube=(parent,y,z,r,len,m,x=0)=>{const q=drum(parent,x,y,z,r,len,m);q.rotation.x=pi/2;return q};
  const pin=(p,x,y,z,r,m)=>{const q=drum(p,x,y,z,r,.006,m);q.rotation.z=pi/2;return q};
  // Extrude a side profile, with a bevel narrow enough to catch the studio key.
  function side(p,pts,width,m){
    const shape=new T.Shape(pts.map(([z,y])=>new T.Vector2(-z,y)));
    const geo=new T.ExtrudeGeometry(shape,{depth:width,bevelSegments:1,bevelSize:.003,bevelThickness:.002});
    geo.translate(0,0,-width/2);geo.rotateY(pi/2);
    const pos=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<pos.count;i++)uv.setXY(i,.5+pos.getZ(i)*.87,.5+pos.getY(i)*1.62);
    mesh(p,geo,m,0,0,0,1,1,1);
  }
  const handle=name==='M1911'||name==='Winchester 1887'?wood:rubber;
  const gripAngle=name==='Glock 18'?-.32:name==='Mini-Uzi'?-.04:-.21;
  body(shell,0,-.11,.043,.066,.153,.083,handle,.58).rotation.x=gripAngle;
  for(const k of sides){
    for(let j=0;j<8;j++)box(shell,k*.033,-.074-j*.013,.036-j*.013*gripAngle,.004,.004,.06,j%2?handle:blue).rotation.x=gripAngle;
    pin(shell,k*.035,-.155,.051,.005,edge);
    // Small raised paw inspection punch, as on the airport castings.
    ball(shell,k*(half+.002),-.017,.022,.003,.007,.009,tin);
    for(let j=-1;j<=1;j++)ball(shell,k*(half+.003),-.007+j*j*-.003,.022+.01*j,.003,.004,.003,tin);
  }
  box(shell,0,-.097,-.045,.026,.009,.105,blue);
  body(shell,0,-.072,-.094,.026,.053,.011,blue).rotation.x=.19;
  box(shell,0,-.068,-.035,.011,.035,.013,edge).rotation.x=-.31;
  const y=pistol?.021:.009;
  if(pistol){
    side(shell,[[-front,-.005],[.089,-.005],[.095,-.044],[.014,-.062],[-.1,-.047],[-front,-.037]],w*.94,name==='USP .45'?rubber:blue);
    if(name==='Desert Eagle'){
      side(shell,[[-d,.041],[-.078,.057],[-.063,-.002],[-d,-.003]],w*.93,coat);
      body(unit,0,.023,.012,w,.066,.17,coat,.63);
      for(let j=0;j<5;j++)box(shell,0,.056,-.113-.031*j,.037,.007,.022,blue);
    }else if(name==='M9'){
      for(const k of sides)body(unit,k*.022,.019,-.063,.016,.049,.319,coat,.35);
      body(unit,0,.024,.038,w,.055,.121,coat,.48);
    }else{
      body(unit,0,.022,(.099-front)/2,w,.055,front+.099,coat,name==='M1911'?.9:.22);
      if(name==='USP .45')body(shell,0,-.042,-.173,.059,.028,.089,rubber);
      if(name==='Glock 18')for(let j=0;j<4;j++)box(unit,0,.051,-.109-j*.021,.04,.003,.01,rubber);
    }
    tube(shell,y,-d/2,.019,d+.022,name==='M9'?graphite:blue);
    if(name==='M1911'||name==='M9'){
      pin(shell,0,.029,.105,.015,graphite).scale.y=.028;
      body(shell,0,.006,.094,.026,.041,.027,blue);
    }
    if(name==='M9')tube(shell,.021,-.24,.015,.064,edge);
    for(const k of sides){
      for(let j=0;j<5+g.id%4;j++)box(unit,k*(half+.001),.02,.078-j*.011,.003,.034,.005,rubber).rotation.x=.23;
      pin(shell,k*half,-.022,-.043,.007,edge);
      box(shell,k*half,-.016,-.037,.007,.009,.053,graphite);
    }
  }else{
    const aft=['bull','thumb','walnut'].includes(stock)?.254:.101;
    const nose=Math.min(front,.252),h=name==='AA-12'||name==='Barrett M82'?.129:.099;
    body(shell,0,-.008,(aft-nose)/2,w,h,aft+nose,coat,.42);
    const woodFront=['AK-47','RPD','Winchester 1887','M21','WA2000'].includes(name);
    const pump=feed==='tube',channel=front-nose+.04;
    if(name==='SCAR-H'){
      body(shell,0,.035,-.179,w*1.07,.052,.522,coat,.4);
      for(const k of sides){
        box(shell,k*.047,.026,-.057,.006,.012,.204,blue);
        for(let j=0;j<6;j++)box(shell,k*.048,.038,-.268-j*.026,.006,.016,.014,rubber);
      }
      body(back,0,-.023,.141,.089,.132,.046,graphite,.52);
    }
    if(name==='ACR'){
      for(const k of sides){
        body(fore,k*.041,-.026,-.374,.014,.045,.253,blue);
        for(let j=0;j<7;j++)box(fore,k*.051,-.026,-.295-j*.028,.012,.043,.013,graphite).rotation.x=.28;
      }
    }
    if(name==='MP5K'||name==='M4A1'||name==='M16A4')tube(shell,.014,-nose*.33,w*.52,nose+.113,blue);
    if(pump||feed==='lever'){
      tube(shell,-.046,-d*.54,.023,d*.79,graphite);
      tube(shell,-.046,-d*.92,.025,.039,edge);
    }
    if(feed==='lever'){
      const loop=mesh(fore,new T.TorusGeometry(.046,.007,6,28),graphite,0,-.118,.013,1,1,1);
      loop.rotation.y=pi/2;loop.scale.set(1.86,.58,1);
    }
    tube(shell,.009,-(d+.12)/2,family===3?.025:heavy?.022:.017,d-.12,graphite);
    const gripY=pump?-.047:name==='M21'?-.025:-.008;
    const foreMat=woodFront?wood:pump||name==='M16A4'?rubber:coat;
    body(fore,0,gripY,-front+channel/2,w*1.04,pump?.075:.084,channel,foreMat,.68);
    if(name==='MP5K'||name==='AUG HBAR'||name==='M4A1'){
      const z=name==='MP5K'?-.249:-front+.077;
      body(fore,0,-.098,z,.052,.142,.062,rubber,.8).rotation.x=name==='AUG HBAR'?.36:-.14;
      for(let j=0;j<5;j++)box(fore,0,-.09-j*.013,z,.055,.006,.061,graphite);
    }
    if(name==='Vector')side(shell,[[-.22,.023],[-.067,-.025],[-.082,-.168],[-.187,-.168],[-.224,-.082]],.081,coat);
    if(name==='P90'||name==='TAR-21'){
      body(shell,0,-.158,-.067,w*.68,.034,.244,coat,.72);
      body(shell,0,-.096,-.189,w*.73,.15,.059,coat,.7).rotation.x=-.25;
    }
    if(name==='AK-47'||name==='RPD'||name==='FAL'||name==='M21'){
      tube(shell,.035,-front*.84,.014,front*.78,graphite);
      body(shell,0,.026,-front-.065,.047,.069,.039,blue).rotation.x=.35;
    }
    if(name==='WA2000'){
      body(shell,0,.053,-.212,.05,.023,.683,graphite);
      body(shell,0,-.066,-.205,.053,.021,.624,graphite);
    }
    const ribs=3+Math.round(channel*23);
    for(const k of sides){
      for(let i=0;i<ribs;i++){
        const z=-front+.021+i*(channel-.036)/ribs;
        if(pump||name==='M16A4'){if(k===1)body(fore,0,gripY,z,w*1.08,.087,.009,graphite,.7);}
        else box(fore,k*(half+.003),gripY+.009,z,.005,heavy||marksman?.037:.016,channel/ribs*.6,woodFront?leather:rubber).rotation.x=heavy?.46:g.id%2?.21:0;
      }
      box(shell,k*(half+.001),.014,-.064,.005,.021,.15,rubber);
      box(unit,k*(half+.004),.014,-.079,.004,.013,.101,edge);
      for(let j=0;j<4;j++)pin(shell,k*(half+.003),-.031,.069-.086*j,.0055,edge);
      for(let i=0;i<7;i++)box(shell,k*(half+.003),-.012,-.183+i*.009,.004,.013,i%3?.004:.006,((g.id+1)>>i)&1?tin:graphite);
    }
    pin(unit,-half-.016,.01,-.057,.012,blue).scale.y=.035;
    if(marksman||heavy){
      for(const k of sides){
        const leg=body(shell,k*.045,-.079,-front+.048,.02,.023,.237,blue);
        leg.rotation.x=.31;leg.rotation.y=k*.17;
        pin(shell,k*.047,-.04,-front-.035,.024,edge);
      }
    }
    if(heavy&&feed!=='rear'){
      body(shell,0,.05,-.047,w*1.12,.043,.27,graphite);
      for(let i=0;i<7;i++){
        const t=i/6;
        tube(cell,.143-.088*t*t,.012,.009,.09,tin,-.041-.081*t);
        tube(cell,.143-.088*t*t,-.029,.006,.024,edge,-.041-.081*t);
      }
    }
    if(name==='M4A1'||name==='M16A4'){
      for(const k of sides)body(shell,k*.011,.054,-front-.022,.011,.081,.016,blue).rotation.x=.39*k;
      body(shell,0,.094,-front-.022,.009,.023,.016,graphite);
      for(let j=0;j<3;j++)tube(shell,.009,-d+.035+j*.012,.024,.007,graphite);
    }
    if(name==='M240'||name==='MG4'){
      for(const z of [-.156,-.344])body(shell,.033,.084,z,.023,.098,.023,blue).rotation.x=-.17;
      body(shell,.033,.13,-.245,.038,.039,.214,heavy?rubber:coat,.69);
    }
    if(!['bridge','carry','aug','bead'].includes(sight)&&feed!=='top'){
      const rail=name==='AK-47'||name==='RPD'?.16:front*.85;
      for(let i=0;i<rail/.022;i++)box(shell,0,heavy?.076:.049,.065-i*.022,.047,.012,.014,blue);
    }
  }
  // Stocks stay on the table and in the player's inspection pose. In ADS
  // the shoulder sits behind the camera and must not obscure the sight.
  const rear=pistol?.116:stock==='cap'?.133:stock==='wire'?.326:stock==='wood'?.432:stock==='walnut'?.35:.396;
  if(stock==='cap')body(back,0,-.016,.113,w,.118,.036,rubber);
  else if(!pistol){
    const pad=stock==='wood'||stock==='walnut'?wood:coat;
    if(['skeleton','wire','chassis'].includes(stock)){
      for(const b of [-1,1])body(back,0,-.028+b*.041,(rear+.084)/2,w*.51,stock==='wire'?.012:.028,rear-.066,coat).rotation.x=b*.095;
      if(stock==='chassis')body(back,0,.017,.276,w,.042,.185,rubber);
    }else if(stock==='slider'){
      tube(back,.004,.212,.028,.26,blue);
      side(back,[[.184,.028],[rear,.032],[rear,-.123],[.335,-.109],[.252,-.041],[.184,-.029]],.067,rubber);
      for(let j=0;j<5;j++)box(back,0,-.025,.205+j*.025,.075,.017,.011,graphite);
    }else if(stock==='over'){
      for(const k of sides)body(shell,k*.049,.065,-.123,.014,.024,.414,blue);
      body(shell,0,.072,-.323,.115,.046,.045,graphite);
      body(back,0,-.025,.124,w,.147,.061,rubber);
    }else{
      const drop=stock==='wood'?.061:stock==='fold'?-.012:0;
      side(back,[[.062,.021],[.189,.04-drop],[rear,.045-drop],[rear,-.127-drop],[.293,-.098-drop],[.154,-.052],[.066,-.045]],w*.93,pad);
      if(stock==='thumb'||stock==='bull')body(back,0,-.113,.254,w,.065,.237,coat);
      if(stock==='walnut'||stock==='fold')body(back,0,.051,.255,w*.93,.027,.166,pad);
    }
    if(stock!=='over')body(back,0,stock==='wood'?-.095:-.042,rear,w,.181,.028,rubber,.41);
  }
  // Feed origin is also the left palm's destination during a change.
  let mag=[0,-.131,-.151],reach=pistol?.023:-Math.min(front-.03,.34);
  if(feed==='top'){
    mag=[0,.059,-.062];reach=-.16;
    body(cell,0,0,0,.069,.035,.471,paint.amber,.65);
    for(let i=0;i<22;i++)box(cell,0,.013,-.212+i*.02,.07,.009,.009,tin);
  }else if(feed==='tube'||feed==='lever'){
    mag=[0,-.059,-.14];
    tube(cell,0,0,.016,.071,paint.red);tube(cell,0,.034,.017,.008,tin);
  }else if(feed==='drum'||feed==='belt'){
    mag=[0,-.144,-.162];
    if(feed==='drum'){
      tube(cell,0,0,.105,.109,blue);
      for(const sign of sides){
        tube(cell,0,sign*.054,.097,.013,graphite);
        tube(cell,0,sign*.059,.044,.012,coat);
        for(let j=0;j<10;j++)tube(cell,.071*Math.cos(j*pi/5),sign*.061,.009,.004,rubber,.071*Math.sin(j*pi/5));
      }
    }else{
      body(cell,0,0,0,.165,.168,.141,paint.olive);
      for(const j of [-1,1])box(cell,0,j*.059,0,.173,.015,.149,blue);
    }
  }else{
    if(feed==='rear')mag=[0,-.135,.147];
    if(pistol||name==='Mini-Uzi')mag=[0,-.156,.052];
    if(feed==='slope')mag=[0,-.188,-.129];
    const bend=feed==='banana'?.108:feed==='curve'?.049:feed==='stanag'?.024:0;
    const length=feed==='grip'?.093:feed==='short'?.105:feed==='stick'?.248:feed==='rear'?.169:.195;
    const width=feed==='grip'?.053:family===1||pistol?.052:.083;
    const count=bend?6:1;
    for(let i=0;i<count;i++){
      const u=(i+.5)/count,angle=bend?Math.atan(2*u*bend/length):pistol?gripAngle:feed==='slope'?-.29:feed==='stick'?.07:.1;
      const z=bend?-u*u*bend:(.5-u)*length*Math.sin(angle),y=(.5-u)*length;
      body(cell,0,y,z,.052,length/count+.006,width,feed==='rear'?paint.amber:graphite,.3).rotation.x=angle;
      for(const k of sides)for(let j=-1;j<=1;j++)
        box(cell,k*.027,y,z+j*width*.23,.004,length/count,.006,blue).rotation.x=angle;
    }
    body(cell,0,-length*.5,-bend||-length*.5*Math.sin(pistol?gripAngle:feed==='slope'?-.29:.1),.061,.016,width+.01,rubber);
  }
  cell.position.set(...mag);
  const barrel=pistol?.021:family===3?.029:marksman?.026:.022;
  tube(shell,y,-d+.015,barrel,.041,blue);tube(shell,y,-d-.006,barrel*.69,.003,rubber);
  if(name==='Barrett M82'||name==='Intervention'){
    const wide=name==='Barrett M82'?.116:.071;
    body(shell,0,y,-d+.044,wide,.062,.099,graphite,.3);
    for(const k of sides)for(const z of [.024,.061])box(shell,k*wide*.5,y,-d+z,.006,.038,.024,rubber).rotation.x=-.18;
  }
  const optic=['scope','long','aug'].includes(sight),glass=['dot','holo','ring'].includes(sight);
  const line=optic?.127:glass?(heavy?.131:.109):sight==='tower'?.144:sight==='bridge'||sight==='carry'?.145:pistol?.067:.093;
  if(optic||glass||sight==='hood'){
    const radius=optic?(sight==='long'?.052:.041):sight==='hood'?.02:.032;
    const length=optic?(sight==='long'?.353:.236):sight==='holo'?.053:.033;
    const z=optic?.079:.028;
    for(const dz of [0,-length+.019]){
      const ring=mesh(shell,new T.TorusGeometry(radius,.008,7,32),blue,0,line,z+dz,1,1,1);
      if(sight==='holo')ring.scale.x=1.32;
      body(shell,0,(line-radius+.035)/2,z+dz,.052,line-radius-.023,.029,graphite);
    }
    if(optic){
      // Hollow optical train keeps the actual projected target visible.
      const geo=new T.CylinderGeometry(radius,radius,length,32,1,true);
      mesh(shell,geo,paint.optic,0,line,z-length*.5,1,1,1).rotation.x=pi/2;
      for(let j=0;j<6;j++)mesh(shell,new T.TorusGeometry(radius+.004,.005,5,28),j===4?tin:rubber,0,line,z-.026-j*.011,1,1,1);
      drum(shell,0,line+radius+.018,-.074,.023,.039,graphite);
      for(let j=0;j<4;j++)drum(shell,0,line+radius+.022+j*.004,-.074,.024,.002,rubber);
      pin(shell,-radius-.018,line,-.074,.019,edge).scale.y=.035;
      for(const k of sides){
        box(shell,k*radius*.55,line,z,.79*radius,.0016,.0015,rubber);
        box(shell,0,line+k*radius*.55,z,.0016,.79*radius,.0015,rubber);
      }
    }
    if(sight!=='hood')mesh(shell,new T.CircleGeometry(radius-.004,32),paint.glass,0,line,z-.009,1,1,1);
    ball(shell,0,line,z+.001,.0017,.0017,.0017,accent);
  }else if(sight==='bridge'||sight==='carry'){
    const len=name==='FAMAS'?.423:name==='P90'?.254:.236;
    for(const z of [.04,.04-len])body(shell,0,.088,z,.047,.083,.033,coat,.42).rotation.x=z>0?.29:-.29;
    body(shell,0,.12,.04-len/2,.056,.021,len+.053,coat);
  }else{
    const p=pistol?unit:shell;
    for(const k of sides){
      body(p,k*.019,line-.013,.066,.014,.034,.026,blue);
      ball(p,k*.019,line-.004,.081,.0035,.0035,.002,accent);
    }
  }
  if(!optic&&!glass){
    const z=-d+(pistol?.052:.099);
    body(shell,0,line*.52,z,.009,line*.95,.019,graphite);
    box(shell,0,line-.003,z+.01,.005,.008,.003,accent);
    if(sight==='ears'||sight==='tower')for(const k of sides)body(shell,k*.022,line-.021,z,.009,.061,.027,blue).rotation.z=-k*.19;
  }
  return {d,w,rear:stock==='over'?.16:rear,mag,reach,back,fore,feed,line,optic,mass,recoil,twist};
}
R.buildClassic=build;
})(Rex,THREE);
