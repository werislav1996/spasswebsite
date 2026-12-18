'use strict';
// Set dressing is folded into the airport batches. Only articulated parts remain separate.
window.airportDetails=function({T,scene,contacts,box,round,orb,paper,picture,sign,shadow,rise,jetZ,navy,teal,cream,steel,gold},calm){
  const pi=Math.PI;
  const asphalt=0x2c3941,alu=0x99aaac;
  // Check-in desks, self-service labels and a queue with tape between the posts.
  for(let i=0;i<4;i++){
    const x=-11+i*2.43;
    box(x-.35,1.46,9.228,.67,.19,.014,0x37707a);
    box(x-.35,1.27,9.17,.06,.25,.06,steel);
    box(x+.35,1.24,9.41,.47,.13,.28,asphalt);
    box(x+.36,1.31,9.49,.35,.03,.2,cream,.14);
    box(x+.48,1.31,9.56,.058,.024,.09,teal);
    // An inset luggage slot and brushed kick plate follow the existing front.
    box(x,.112,9.821,2.307,.146,.031,asphalt);
    box(x,1.025,9.818,2.313,.032,.027,alu);
    box(x-.06,1.094,9.85,2.245,.026,.017,0x799390);
    if(i===2){
      box(x,.738,9.807,1.608,.514,.021,navy);
      box(x,1.225,9.748,.47,.048,.053,navy);
      for(let k=-2;k<=2;k++)box(x+k*.072,1.231,9.777,.049,.018,.011,k===2?gold:0x7ce4cb,0,0,0,false);
    }
    round(x+.88,1.27,9.32,.11,.23,.11,cream);
    round(x+.88,1.39,9.32,.124,.032,.124,asphalt);
    shadow(x,0,9.72,3,.96);
  }
  for(let x=4.4;x<13;x+=2.32){
    round(x,.49,17.56,.055,.99,.055,steel);round(x,.041,17.56,.39,.08,.39,asphalt);
    round(x,.96,17.56,.123,.17,.123,navy);
    if(x<11)box(x+1.16,.89,17.56,2.32,.078,.028,teal);
  }
  for(const [x,y,z] of [[3,0,12.5],[-4.4,0,7.45],[8,rise,-7],[-12,rise,-11],[-23,rise,-9.3]]){
    box(x,y+.034,z,.43,.009,.31,cream,0,.21);
    for(let i=0;i<5;i++)box(x-.014*i,y+.04,z+.08-.043*i,.247,.005,.013,i?steel:teal,0,.21);
  }
  for(const x of [-17.35,-20.46,-23.7,-26.76]){
    for(const z of [-6.27,-17.73]){
      box(x,5.04,z,.116,4.07,.16,steel);
      box(x,3.2,z,.18,.79,.23,asphalt);
      box(x,3.49,z,.19,.08,.24,gold);
    }
    box(x,6.61,-11.8,.14,.22,10,asphalt);
    for(let i=0;i<3;i++){
      box(x-.45*i,6.72,-10.4,.1,.095,8.7,i===1?0x924031:alu);
    }
  }
  for(let z=-17.26;z< -6.4;z+=1.1){
    box(-28.83,3.27,z,.11,1.1,1.074,steel);
    box(-28.74,3.65,z,.075,.1,.76,cream);
    box(-28.74,3.08,z,.075,.57,.85,asphalt);
    for(let j=0;j<4;j++)box(-28.68,2.93+j*.096,z,.03,.021,.68,steel);
  }
  sign('LIFT  03     /     09 ↑',-28.7,5.08,-10.4,3.26,.44,'#1d312f','#f1d68c',pi/2);
  // A glazed crew passage runs behind both service stops.
  const panels=[];
  for(const x of [-10.7,20.4]){
    const pane=new T.Mesh(new T.PlaneGeometry(5.56,2.47),new T.MeshBasicMaterial({color:0x73b8c9,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide}));
    pane.position.set(x,rise+1.27,-17.69);scene.add(pane);contacts.track(pane);
    for(const side of [-1,1])box(x+side*2.79,rise+1.27,-17.68,.095,2.56,.1,steel);
    box(x,rise+.82,-17.68,5.6,.07,.086,alu);
    box(x,rise+2.53,-17.68,5.6,.14,.13,navy);
    panels.push(pane);
  }
  // The bridge's whole moving span is collected by bake(). Keep the strips
  // inside that span so the retract animation carries the rails and lights.
  for(const side of [-1,1]){
    box(-6+side*1.431,3.68,-23.57,.101,.088,8.824,alu);
    box(-6+side*1.404,2.784,-23.57,.078,.142,8.868,teal);
    box(-6+side*1.263,2.714,-23.57,.065,.012,8.806,0xe4b84c,0,0,0,false);
    box(-6+side*1.413,5.484,-23.57,.097,.159,8.834,asphalt);
    for(let i=0;i<6;i++){
      const z=-19.93-i*1.45;
      box(-6+side*1.464,3.132,z,.089,.79,.157,steel);
      box(-6+side*1.388,5.384,z,.059,.038,.974,0xd1edf4,0,0,0,false);
    }
  }
  for(let i=0;i<5;i++){
    const z=-19.93-i*1.824;
    box(-6,5.613,z,2.951,.078,.087,steel);
    box(-6,2.711,z,2.411,.013,.054,0x263a48,0,0,0,false);
  }
  // A single baked latch texture is attached to the animated overhead doors.
  const locker=paper(512,208),enamel=locker.createLinearGradient(0,0,0,208);
  for(const [f,c] of [[0,'#928f80'],[.05,'#dcdaca'],[.17,'#f6f1dd'],[.83,'#dedbc9'],[.93,'#c1bfaf'],[1,'#747c7e']])enamel.addColorStop(f,c);
  locker.fillStyle=enamel;locker.fillRect(0,0,512,208);
  locker.fillStyle='#6f7e7e';locker.fillRect(0,0,5,208);locker.fillRect(507,0,5,208);
  locker.fillStyle='#16495b';locker.fillRect(0,24,512,12);
  locker.fillStyle='#b9924d';locker.fillRect(0,38,512,3);
  locker.fillStyle='#354950';locker.beginPath();locker.roundRect(203,123,106,51,15);locker.fill();
  locker.fillStyle='#93a2a0';locker.fillRect(209,126,94,23);
  locker.fillStyle='#fff6d9';locker.fillRect(215,127,82,3);
  for(const x of [25,487])for(const y of [67,151]){
    locker.fillStyle='#818d8a';locker.beginPath();locker.arc(x,y,5,0,pi*2);locker.fill();
    locker.fillStyle='#b9c4c1';locker.fillRect(x-3,y-2,6,2);
  }
  const map=new T.CanvasTexture(locker.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
  const bins=[],geo=new T.BoxGeometry(),paint=new T.MeshPhongMaterial({map,shininess:19});
  // A shallow V with the original sign points to row 03 from both directions.
  sign('03   /   RUF',-4.18,4.44,jetZ-.95,1.054,.36,'#ffc037','#14253a',-.68);
  box(-3.3,4,jetZ-1.021,.432,.411,.08,0x1b353e);
  for(const s of [-1,1])box(-3.3+s*.182,4,jetZ-.969,.025,.344,.051,gold);
  box(-3.3,4.175,jetZ-.968,.39,.026,.049,cream);
  for(const side of [-1,1]){
    // The strip below the lockers ends at both edges of the open cabin door.
    const spans=side<0?[[-1.12,19.54]]:[[-9.39,3.14],[2.23,12.91]];
    for(const [cx,length] of spans){
      box(cx,4.746,jetZ+side*2.287,length,.084,.131,0x5e767b);
      box(cx,4.697,jetZ+side*2.268,length,.018,.083,0xffe8be,0,0,0,false);
      box(cx,3.648,jetZ+side*2.349,length,.102,.137,teal);
      const n=Math.floor(length);
      for(let i=1;i<n;i++)box(cx+length*(i/n-.5),4.188,jetZ+side*2.334,.024,1.018,.044,alu);
    }
    // Row pitch and the gap at the entry door match the seats in mission.js.
    for(let i=0;i<15;i++){
      const x=-11+i*1.28;
      if(x> -8.5&&x< -4.1)continue;
      const z=jetZ+side*1.31;
      box(x-.46,3.65,z,.06,.39,.67,asphalt,0,0,.11);
      box(x-.5,3.65,z,.021,.32,.58,i%3?0x306072:0x2e6763,0,0,.11);
      box(x-.54,3.68,z,.02,.02,.33,cream,0,0,.11);
      box(x-.5,3.29,z,.05,.18,.58,steel);
      box(x-.54,3.34,z+.05,.02,.1,.27,i%3?cream:gold);
      box(x,3.36,jetZ+side*.81,.8,.097,.093,steel);
      box(x,3.428,jetZ+side*.81,.69,.041,.098,0x172b36);
      box(x-.424,4.059,z,.168,.037,.841,0xbe9243);
      for(const edge of [-1,1])box(x-.441,3.761,z+edge*.458,.181,.797,.053,0x0c4957,0,0,.11);
      box(x,5.067,jetZ+side*.938,.716,.049,.143,0xffeba6,0,0,0,false);
      const flap=new T.Group(),panel=new T.Mesh(geo,paint);
      panel.scale.set(1.249,.5,.07);panel.position.y=-.25;
      flap.position.set(x,5.74,jetZ+side*1.005);
      flap.add(panel);scene.add(flap);contacts.track(panel);bins.push({flap,side,i});
      box(x,5.16,jetZ+side*.986,.25,.056,.126,steel);
    }
  }
  const doors=[-1,1].map(s=>{
    const m=new T.Mesh(geo,new T.MeshPhongMaterial({color:0x65918f,opacity:.46,transparent:true,depthWrite:false}));
    m.scale.set(1.46,2.68,.06);m.position.set(-6+s*.74,4.04,-19);scene.add(m);contacts.track(m);return m;
  });
  return function(time,stage,story,player,low){
    const d=stage>4?1:story.gate?Math.min(1,story.hold/2):0;
    for(let i=0;i<2;i++){
      doors[i].position.x=-6+(i?1:-1)*(.74+d*1.55);
      doors[i].visible=stage<5;
      panels[i].visible=stage<5;
    }
    const open=stage===6&&story.turbulence?time-story.turbulence:0;
    for(const {flap,side,i} of bins){
      flap.visible=stage>=5&&(!low||Math.abs(player.x-flap.position.x)<6);
      if(!flap.visible)continue;
      const k=calm||i%3===1?0:Math.max(0,Math.min(1,(open-i*.055)*3,(4-open)*1.3));
      flap.rotation.x=side*k*(1.19+.11*Math.sin(time*7+i));
    }
  };
};
