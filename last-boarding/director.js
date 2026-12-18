'use strict';
// A reel has its own clock. Only finish() commits its outcome, including on skip.
// Each cut interpolates within a shot, never across rooms or through a partition.
window.boardingDirector=function({T,scene,camera,character,general,diana,caseMesh,production,convoy,airside,voice,fx,finish}){
  const pi=Math.PI,clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>clamp(v)**2*(3-2*clamp(v));
  const between=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  const porter=character('ground',0,true);porter.visible=false;
  const parcel=caseMesh.clone();scene.add(parcel);parcel.visible=false;
  const label=document.createElement('canvas');label.width=512;label.height=144;
  const g=label.getContext('2d');g.fillStyle='#162b30';g.fillRect(0,0,512,144);
  g.fillStyle='#ffe98b';g.font='bold 63px monospace';g.textAlign='center';g.fillText('TED • PREMIUM',256,78,475);
  g.font='bold 38px monospace';g.fillText('6 DOSEN / LACHS',256,127);
  const map=new T.CanvasTexture(label);map.colorSpace=T.SRGBColorSpace;
  const tag=new T.Mesh(new T.PlaneGeometry(.75,.21),new T.MeshBasicMaterial({map}));
  tag.position.set(0,.39,.274);parcel.add(tag);
  const trolley=new T.Group();scene.add(trolley);trolley.visible=false;
  const base=new T.Mesh(new T.BoxGeometry(1.62,.11,.84),new T.MeshLambertMaterial({color:0x283e4b}));
  base.position.y=.36;trolley.add(base);
  const wheel=new T.Mesh(new T.CylinderGeometry(.155,.155,.09,12),new T.MeshLambertMaterial({color:0x18252e}));
  for(const x of [-.57,.57])for(const z of [-.35,.35]){
    const m=wheel.clone();m.position.set(x,.155,z);m.rotation.x=pi/2;trolley.add(m);
  }
  const cuts={
    intro:{length:15.8,shots:[
      [0,[-32,27,-54],[-21,20,-48],[-6,5,-20],54],
      [2.3,'convoy'],
      [3.8,[-1.66,1.8,18.37],[-2.36,1.68,17.9],[-2.66,1.05,14.48],55],
      [5.4,[-2.27,1.24,16.03],[-2.47,1.15,15.84],[-2.52,.99,14.37],41],
      [6.6,[-.62,1.62,18.36],[-1.21,1.62,17.9],[-2.35,1.07,14.27],59],
      [8.6,[-2.94,1.29,15.16],[-2.64,1.35,14.89],[-1.24,1.3,13.43],45],
      [10.1,[-.42,1.46,15.49],[-.56,1.46,15.26],[-1.24,1.35,13.43],36],
      [12.1,[.12,1.56,16.55],[0,1.57,17],[-1.24,1.23,13.43],48],
      [14.1,[0,1.57,17],[0,1.57,17],[-1.24,1.23,13.43],67,[-.405,1.72,13.32]]
    ],events:[[0,'Durchsage','Flug nach Mallorca. Bitte halten Sie Ihre Bordkarten bereit.'],[2.3,'motor'],
      [4.6,'Diana','Sechs Dosen. Und der Fensterplatz gehört mir.'],[5.55,'lock'],[8.65,'General Ted','Martin.'],
      [10,'General Ted','Sie haben mein Futter.'],[11.92,'Martin','Wir könnten auch einfach neues kaufen.'],
      [14.12,'General Ted','Negativ.'],[14.58,'go']]},
    alarm:{length:2.72,shots:[[0,[6.68,2.22,8.89],[6.93,2.18,8.5],[7,2.55,4.75],56],
      [1.18,[4.16,2.22,10.57],[2.88,2.04,10.34],[1.12,1.44,5.7],61,[-.1,1.3,5.33]]],
      events:[[.12,'siren'],[1.62,'glass']]},
    pursuit:{length:2.88,shots:[[0,'pursuit']],events:[[0,'Diana','Dachtest du wirklich, ich fliege ohne Proviant?']]},
    lift:{length:2.5,shots:[[0,[0,4.34,-294.74],[0,4.27,-295.38],[0,4.43,-297],64]],events:[[0,'motor'],[1.74,'go']]},
    decoy:{length:5.47,shots:[[0,[.41,5.04,-594.2],[.28,4.94,-594.45],[0,4.34,-596.16],49],
      [2.28,'reaction']],
      events:[[0,'lock'],[.75,'joke'],[1.08,'General Ted','Eine Socke. Grösse 43. Ohne Sauce.']]},
    boarding:{length:1.46,shots:[[0,[-5.09,4.24,-30.53],[-5.26,4.26,-30.48],[-6,4.1,-27.83],68],
      [.91,[-6.1,4.27,-30.1],[-6,4.27,-30.1],[1,4.27,-30.1],67]],events:[[.06,'motor'],[.97,'lock']]},
    challenge:{length:5.28,shots:[[0,[3.41,4.35,-30.46],[4.76,4.32,-30.4],[8,4.13,-30.1],42],
      [2.7,[3.47,4.21,-29.69],[3.04,4.16,-29.71],'ted',48]],
      events:[[0,'Diana','Dein Kater hat nicht einmal eine Bordkarte.'],[2.73,'General Ted','Ich habe sechs. In der Dose.']]},
    surrender:{length:2.16,shots:[[0,[8.09,4.3,-30.33],[8.34,4.24,-30.25],[9.96,4.12,-30.1],51],
      [1.27,[10.24,4.04,-29.79],[10.39,3.87,-29.82],[11.51,3.25,-30.1],51]],events:[[.14,'lock']]},
    ending:{length:17.65,shots:[[0,'handover'],[2.74,'takeoff'],
      [5.33,[-6.73,1.44,-35.48],[-6.98,1.27,-36.34],[-7.38,.91,-39.68],49],
      [7.65,[-7.46,1.89,-38.41],[-7.64,1.76,-38.63],[-7.85,.39,-39.56],46],
      [9.39,[-6.38,1.35,-37.51],[-6.51,1.33,-37.76],[-6.89,1.29,-39.7],41],
      [12.25,[-7.14,1.36,-36.7],[-7.03,1.25,-36.22],[-7.35,.91,-39.7],52]],
      events:[[.25,'Martin','Dafür haben wir den halben Flughafen zerlegt?'],[2.74,'motor'],[6.92,'rise'],
        [7.88,'lock'],[9.42,'General Ted','Das ist Premium.'],[11.21,'General Ted','Mit Sauce.'],[11.76,'joke'],[12.52,'variant']]}
  };
  let clip=null,t=0,index=0,name='',before=null;
  function reset(){
    if(clip){camera.fov=before.fov;camera.updateProjectionMatrix();}
    clip=null;t=index=0;name='';trolley.visible=porter.visible=parcel.visible=diana.visible=false;
    convoy(camera,-1);production.finale(-1);
  }
  function close(){
    if(!clip)return;
    const id=name;
    reset();finish(id);
  }
  function start(id,skip=false){
    if(clip||!Object.hasOwn(cuts,id))return;
    name=id;clip=cuts[id];index=t=0;before={fov:camera.fov};
    if(skip)close();
  }
  function tick(dt){
    if(!clip)return;
    t=Math.min(t+dt,clip.length);
    while(index<clip.events.length&&clip.events[index][0]<=t){
      const [,cue,text]=clip.events[index++];
      if(text)voice(cue,text,Math.min((clip.events.slice(index).find(e=>e[2])?.[0]??clip.length)-t,(window.boardingFieldClips?.[text]?.[1]||2.5)*1.06+.17));
      else fx(cue);
    }
    if(t>=clip.length)close();
  }
  function pose(x,y,z,yaw,walk,phase,extras={}){
    general.update({x,y,z,yaw,walk,phase,film:true,state:'CINEMATIC',...extras},t,{},extras.talking);
  }
  // The live opening shares the film props. Only the player controls the camera.
  function liveTheft(time,atDesk,calm){
    if(clip)return;
    trolley.visible=porter.visible=atDesk;
    if(atDesk){
      const roll=smooth((time-1.42)/2.44);
      const cart=.98+.31*(1-smooth(time/.63))+2.47*roll;
      trolley.position.set(cart,0,14.16);
      porter.position.set(cart+1.05,1.02,14.24);porter.rotation.y=-1.54;
      porter.pose({time,calm,move:time<.63||roll>0&&roll<1?.87:0,reach:.81});
      const cross=smooth((time-1.09)/1.7),run=smooth((time-1.94)/3.62);
      // Turn inside the yellow rail, then take the aisle past the waiting group.
      const around=smooth((time-2.75)/.94),clear=smooth((time-3.86)/.86);
      diana.visible=true;
      diana.position.set(.94+.73*cross+.59*around+.39*clear,1.02,13.56-.49*cross-6.99*run);
      diana.rotation.y=.04+1.47*cross+1.62*smooth((time-2.06)/.91)+3.15*smooth((time-5.24)/.88);
      diana.pose({time,calm,move:time>1.09&&time<5.56?.93:0,reach:smooth((time-.31)/.68)});
    }
    tag.visible=true;parcel.visible=diana.visible;
    if(!parcel.visible)return;
    const lift=atDesk?smooth((time-.44)/.65):1,yaw=diana.rotation.y;
    const {x,z}=diana.position;
    parcel.position.set((1-lift)*trolley.position.x+lift*(x+.52*Math.sin(yaw)),.42+.15*lift,
      (1-lift)*14.16+lift*(z+.52*Math.cos(yaw)));
    parcel.rotation.y=yaw;
  }
  function actors(a,s){
    if(name==='intro'){
      tag.visible=true;const arrive=smooth((t-3.75)/1.86),take=smooth((t-5.54)/.86),leave=smooth((t-6.42)/2.39);
      const retreat=smooth((t-9.1)/4.7),x=-4.54+2.03*arrive-8.1*retreat;
      trolley.visible=porter.visible=parcel.visible=diana.visible=t>=3.7;
      trolley.position.set(x,0,14.37);
      porter.position.set(x-1.05,1.02,14.49);porter.rotation.y=1.48-3.04*smooth((t-8.6)/1.02);
      porter.pose({time:t,move:Math.sin(arrive*pi)+Math.sin(retreat*pi),reach:1-arrive*.44});
      parcel.position.set(x+8.1*retreat+.22*take+leave*4.57,.42+.29*take,14.37-.51*leave);parcel.rotation.y=-.12+.48*leave;
      diana.position.set(-2.37+leave*4.57,1.02,13.74-.45*leave);diana.rotation.y=.08+1.41*leave;
      diana.pose({time:t,move:Math.sin(leave*pi),reach:take,talking:t>4.6&&t<6.6});
      const k=smooth((t-6.13)/2.46),face=smooth((t-8.86)/1.11);
      const depart=clamp((t-15.01)/.79);
      pose(1.67-2.91*k-.72*depart**2,0,15.98-2.55*k+.32*depart**2,
        -2.29+1.26*k+1.36*face-1.48*smooth(depart*1.58),Math.sin(k*pi)+depart*.77,k*18+depart**2*3.67,
        {head:-.36*(1-face),look:.42*Math.sin(k*pi/2)*(1-face),talking:t>8.65&&t<11.91||t>14.1,wave:smooth((t-14.21)/.41)*(1-depart)});
    }else if(name==='ending'){
      const hand=smooth(t/2.42),reveal=smooth((t-5.33)/2.06);
      tag.visible=false;parcel.visible=t<2.74;
      parcel.position.set(-6.61+hand*.98,3.24-.54*hand,-30.31);parcel.rotation.y=-1.4;
      if(t<2.74)pose(a.x,2.7,a.z,-pi/2,0,0,{look:.58*hand,scan:hand>.68});
      if(t>=5.33){
        pose(-6.38-.51*reveal,0,-40.89+1.19*reveal,-.58,Math.sin(pi*reveal),reveal*6,
          {look:.53*(1-smooth((t-8.8)/.8)),head:-.41+.59*smooth((t-8.67)/.73),talking:t>=9.42,wave:t>11.68?.74:0});
        production.finale(t-3.1);
      }
    }else if(name==='decoy'){
      const yaw=1.89;
      general.update({...a,film:true,walk:0,yaw,task:'SHOCK',head:-.18*smooth((t-2)/.86),
        look:.43*(1-smooth((t-2.46)/.71))},t,s,t>1.08,{flinch:Math.sin(pi*clamp((t-.76)/.54))});
    }else if(name==='challenge'){
      diana.visible=true;diana.position.set(8,3.72,-30.1);diana.rotation.y=-pi/2;
      diana.pose({time:t,talking:t<2.7,reach:Math.sin(t*pi/5.28)});
      general.update({...a,film:true,yaw:pi/2,walk:0,gesture:t>2.69?.9:0},t,s,t>2.69);
    }
  }
  function frame(a,s,q){
    if(!clip)return;
    actors(a,s);
    const i=clip.shots.findLastIndex(c=>t>=c[0]),[at,from,to,target,lens,end]=clip.shots[i];
    const u=(t-at)/((clip.shots[i+1]?.[0]??clip.length)-at),k=smooth(u);
    let fov=lens||61;
    if(from==='convoy')convoy(camera,u);else convoy(camera,-1);
    if(from==='takeoff'){
      const f=u*3.68;
      airside(s,t,q,f);
      const x=-18+10*f+1.32*f*f,y=5.94+Math.max(0,f-1.04)**2*2.06;
      camera.position.set(x*.57+7,9+f*.59,-912);camera.lookAt(x,y,-938);
    }else if(from==='reaction'){
      camera.position.set(a.x+1.74-.18*k,4.09,a.z-.31);
      camera.lookAt(a.x,3.99,a.z);fov=48;
    }else if(from==='pursuit'){
      const v=diana.position;
      // Stay inside the café shutter and on the counter side of the lounge guards.
      camera.position.set(v.x-.33-.18*k,4.34,v.z+(s.route==='lounge'?1.86:1.71));
      camera.lookAt(v.x+.08,v.y+.46,v.z);fov=64-5*k;
    }else if(from==='handover'){
      camera.position.set(-8.06+.19*k,4.29,-29.68);camera.lookAt(-5.28,3.74-.26*k,-30.1);fov=58;
    }else if(Array.isArray(from)){
      camera.position.set(...between(from,to,k));
      if(target==='ted'){
        camera.position.set(a.x+1.88-.31*k,4.14,-29.76);camera.lookAt(a.x,3.98,a.z);
      }else camera.lookAt(...between(target,end||target,k));
    }
    camera.fov=Math.min(92,fov+(camera.aspect<.86?21:0));
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  return {start,tick,frame,liveTheft,skip:close,reset,get name(){return name;},get time(){return t;}};
};
