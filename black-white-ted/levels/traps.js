// Die roten Dreierpfeile kennzeichnen Einwurfstellen. Die aktive Zeit
// kommt aus der Simulation. Es gibt hier weder Treffer noch eigene Timer.
import {pressTravel,springTravel} from './mechanics.js';
const P=Math.PI;
export function trap(stage,p){
  const b=stage.batch(),{box,cyl,ring}=b;
  const kind=p.trapStyle;
  const moving=stage.batch(b.group),lights=stage.batch(b.group);
  const base=kind==='spring'?2.3:2.05;
  // Rutschfestes Blech, weisses Sperrband und roter Zielkranz.
  cyl(0,0,.055,0,base,.113,base);cyl(248,0,.116,0,base-.11,.025,base-.11);
  cyl(0,0,.14,0,base-.31,.036,base-.31);
  lights.ring('hot',0,.174,0,base-.14,base-.14,.62,P/2);
  for(const s of [-1,1]){
    for(const j of [-1,0,1]){
      lights.box('red',.16*s,.04,1.18+.29*j,.41,.048,.117,0,-s*.63);
      box(0,.16*s,.026,1.18+.29*j,.47,.03,.186,0,-s*.63);
    }
    box(241,.68*s,.18,0,.22,.045,.11);
  }
  if(kind==='screen'){
    box(0,0,1.24,-.19,2.48,1.87,.48);
    box(235,0,1.26,.041,2.33,1.61,.11);
    for(const x of [-.77,0,.77])for(const y of [.87,1.65]){
      moving.box(0,x,y,0,.737,.72,.09);
      moving.box(82,x,y,.053,.665,.648,.041);
      moving.ring('red',x,y,.086,.47,.47,1.54);
      moving.box(250,x,y,.091,.52,.047,.034,0,0,-.48);
    }
    moving.group.position.z=.092;
    box(0,0,.38,-.31,1.81,.54,.37);
    lights.box('hot',0,2.24,-.1,1.36,.12,.17);
  }else if(kind==='press'){
    for(const s of [-1,1]){
      box(0,.92*s,1.05,-.21,.23,2,.53);box(245,.92*s,1.1,-.21,.11,1.69,.56);
      cyl(97,.91*s,1.42,.12,.13,1.07,.13);
      lights.box('hot',.92*s,1.82,.17,.16,.37,.084);
    }
    box(0,0,2.12,-.21,2.13,.32,.67);
    for(let k=-3;k<=3;k++)box(240,k*.28,2.12,-.21,.145,.29,.69,0,0,.47);
    moving.box(0,0,0,-.15,1.63,.31,.86);
    moving.box('red',0,-.038,-.15,1.59,.13,.88);
    for(const x of [-.48,0,.48]){
      moving.cyl(92,x,.31,-.15,.18,.49,.18);
      if(p.type===36)moving.cone(232,x,-.34,-.11,.31,.5,.32,P);
    }
    if(p.type===5){
      for(const s of [-1,1])moving.box(245,s*.69,-.5,-.27,.15,.84,.18);
      box(0,0,2.47,-.21,1.27,.36,.54);
      for(const s of [-1,1])lights.box(246,.36*s,2.47,.08,.47,.18,.043);
    }else if(p.type===21){
      moving.cyl(222,0,-.33,-.15,.57,.59,.57);
      moving.cyl(0,0,-.63,-.15,.83,.13,.83);
    }else if(p.type===48){
      box(0,.24,2.46,-.18,1.45,.18,.74,0,0,.2);
      for(let k=0;k<3;k++)box(239,-.69-k*.12,2.29+.06*k,.05,.69,.035,.52,0,.13*k,.062*k);
    }
  }else if(kind==='fan'){
    b.ring(0,0,1.1,-.4,2.12,2.12,3.21);
    b.ring(249,0,1.1,-.4,1.91,1.91,2.22);
    lights.ring('red',0,1.1,-.39,1.75,1.75,1.15);
    for(let k=0;k<6;k++){
      const a=k*P/3;
      moving.box(k%2?26:172,Math.sin(a)*.44,Math.cos(a)*.44,0,.21,.68,.094,0,0,-a+.35);
    }
    moving.cyl(0,0,0,0,.49,.19,.49,P/2);
    moving.cyl('hot',0,0,0,.25,.22,.25,P/2);
    moving.group.position.set(0,1.1,-.39);
    if(p.type===12){
      for(const s of [-1,1])box(0,s*.86,1.33,-.48,.19,2.56,.36);
      box(0,0,2.54,-.48,2.35,.31,.42);
      for(let j=-3;j<=3;j++)box(242,j*.31,2.54,-.48,.15,.32,.43,0,0,.57);
    }else if(p.type===33){
      for(let k=0;k<12;k++){
        const a=k*P/6;
        moving.box(k%2===0?'red':252,.86*Math.sin(a),.86*Math.cos(a),.16,.15,.27,.11,0,0,-a);
      }
      b.cone('red',0,2.09,-.07,.28,.56,.27,P);
    }else if(p.type===41){
      for(let k=0;k<3;k++){
        const a=k*P*2/3;
        moving.cyl(237,Math.sin(a)*.48,Math.cos(a)*.48,.13,.13,.96,.13,0,0,-a);
      }
    }
  }else if(kind==='arc'){
    for(const s of [-1,1]){
      cyl(0,.81*s,.95,-.1,.26,1.67,.26);
      for(let j=0;j<4;j++)cyl(211,.81*s,1+j*.21,-.1,.43,.086,.43);
      lights.ball('hot',.81*s,1.87,-.1,.43,.39,.43);
      moving.box(255,.48*s,.12*s,0,.64,.099,.068,0,0,.39);
      moving.box('hot',.49*s,.17*s,0,.64,.14,.088,0,0,.39);
    }
    moving.box('red',0,0,0,.48,.17,.11,0,0,-.16);
    moving.box(252,0,0,.07,.36,.067,.052,0,0,-.16);
    if(p.type===27||p.type===46)for(let j=-2;j<=2;j++)b.cone(215,j*.25,.48,-.54,.23,.91,.21);
    if(p.type===1||p.type===25||p.type===37){
      box(0,-.88,.83,.17,.55,.97,.46);box(228,-.88,.84,.415,.45,.83,.064);
      box(0,-.88,1.04,.45,.34,.26,.034);lights.box('hot',-.88,.68,.46,.32,.096,.038);
      if(p.type===25)lights.ball('red',-1.18,1.14,.25,.21,.21,.21);
    }
    if(p.type===38)for(const s of [-1,1]){
      cyl(0,s*.81,1.96,-.14,.73,.48,.73,P/2);
      lights.cyl(249,s*.81,1.96,.129,.56,.12,.56,P/2);
    }
  }else if(kind==='spring'){
    for(let k=0;k<3;k++)ring(242,0,.22+.097*k,0,1.2,1.2,1.06,P/2,.09*k);
    moving.cyl(0,0,0,0,1.86,.19,1.86);
    moving.cyl('red',0,.08,0,1.73,.085,1.73);
    moving.ring(255,0,.14,0,1.31,1.31,.43,P/2);
    for(const s of [-1,1])moving.box(255,s*.17,.15,0,.21,.034,.54,0,-s*.8);
    if(p.type===34){
      box(0,0,1,-.93,.26,1.9,.2);cyl('red',0,2,-.94,.72,.24,.72,P/2);
    }
  }else{
    for(const s of [-1,1]){
      box(0,.83*s,.45,0,.39,.76,1.02);
      cyl(180,.83*s,.75,0,.48,1.1,.48,P/2);
      lights.cyl('red',.83*s,.75,0,.29,1.15,.29,P/2);
      moving.box(0,.81*s,.57,0,.19,.91,.93);
      moving.box('red',.82*s,.95,0,.21,.25,.97);
      for(let k=-1;k<=1;k++)moving.cone(245,.56*s,.99,k*.32,.22,.46,.24,0,0,s*P/2);
    }
    if(p.type===51){
      box(0,0,.76,-.72,1.9,.91,.27);box(229,0,.87,-.56,1.73,.41,.064);
      for(let j=-4;j<=4;j++)box(239,j*.169,1.46+.025*(j%3),-.65,.078,.55,.039,0,0,.035*j);
    }
    moving.group.position.y=.5;
  }
  // Die Schiebetür fährt von beiden Seiten zu. Die Aufnahme bleibt im
  // Normalbetrieb offen, damit der Wurfkanal schon aus der Ferne erkennbar ist.
  const leaves=[];
  let claw,ice,sheets;
  if(p.type===32){
    const grip=stage.batch(b.group);
    for(const s of [-1,1]){
      box(0,s*.89,1.44,-.32,.119,2.84,.23);
      box(234,s*.89,1.39,-.32,.082,2.68,.26);
      grip.box(0,s*.46,-.28,0,.145,.81,.19,0,0,s*.45);
      grip.box('red',s*.48,-.69,0,.43,.18,.27,0,0,-s*.45);
    }
    box(0,0,2.87,-.12,1.99,.31,.61);
    grip.cyl(205,0,.64,0,.142,1.31,.142);
    grip.cyl(0,0,.06,0,.67,.26,.67);claw=grip.done();
  }else if(p.type===46){
    const frost=stage.batch(b.group);
    for(let j=0;j<10;j++){
      const a=j*P/5;
      frost.cone(j%2?192:255,.55*Math.sin(a),.9,.55*Math.cos(a),.48,1.75+.41*Math.cos(j*9),.42,0,0,.08*Math.cos(a));
    }
    ice=frost.done();
  }else if(p.type===51){
    const paper=stage.batch(b.group);
    for(let j=0;j<11;j++)paper.box(j%3?244:0,(j-5)*.125,0,.31+.068*(j%2),.09,.83+.19*Math.cos(j),.048,.44,.13,.22*Math.cos(j*6));
    sheets=paper.done();
  }
  if(p.type===5)for(const s of [-1,1]){
    const leaf=stage.batch(b.group);
    leaf.box(0,0,1,-.01,.82,1.78,.097);
    leaf.box(232,0,1,.002,.73,1.66,.112);
    leaf.box(21,0,1.37,.01,.55,.62,.127);
    leaf.box('red',0,.59,.011,.73,.18,.135);
    leaf.box(232,-s*.21,1.34,.021,.062,.43,.141,0,0,-.31);
    leaves.push([s,leaf.done()]);
  }
  const device=moving.done(),light=lights.done();
  b.group.userData.motion=(t,item)=>{
    const u=Math.max(0,Math.min(1,(item.trip||0)/.95)),time=t+p.x*.63;
    const strike=Math.sin(Math.min(1,(1-u)*2.8)*P),recoil=Math.sin(P*u);
    const ready=!item.cooldown||u>0,beat=Math.sin(time*3.7);
    const wreck=item.wreck?Math.max(0,Math.min(1,(item.rebuild-item.cooldown-.26)*5,item.cooldown*2.4)):0;
    const broken=item.wreck&&item.cooldown>.34;
    light.visible=ready&&(!broken||u>.71);light.scale.y=1+.028*beat;
    for(const [s,leaf] of leaves){
      const k=broken?Math.min(1,(1-u)*4.2):strike;
      leaf.position.x=s*(.835-.428*k);leaf.scale.x=.13+.87*k;
      leaf.rotation.z=s*.72*wreck;
      leaf.position.y=-.36*wreck;
    }
    if(kind==='press')device.position.y=1.75+.05*beat-.97*pressTravel(.95*(1-u));
    if(kind==='screen'){
      device.position.x=stage.settings?.reduced?0:.055*recoil*Math.sin(t*82);
      device.rotation.z=.1*strike+.37*wreck;device.rotation.x=-1.22*wreck;
      device.position.y=-.16*wreck;
      device.visible=!!stage.settings?.flashes||!u||u>.42||Math.sin(52*t)>0;
    }
    if(kind==='fan')device.rotation.z=time*(p.type===41?1.4:2.06)-(stage.settings?.reduced?2:p.type===33?21:15)*u;
    if(p.type===23)device.rotation.x=-.54*strike;
    if(claw){
      claw.position.y=2.48-.92*strike+.31*recoil;
      claw.scale.x=1-.56*recoil;
    }
    if(ice){
      ice.visible=u>0;ice.scale.y=Math.max(.01,Math.min(1,4*(1-u),u*3));
      ice.rotation.y=1.74*u;
    }
    if(sheets){
      sheets.visible=u>.11;
      sheets.position.y=.83+.54*recoil;sheets.position.z=.39+.4*(1-u);
      sheets.rotation.x=.4+.88*recoil;
    }
    if(kind==='arc'){
      device.visible=ready;device.position.set(0,1.69+.087*beat-.94*strike,-.1);
      device.rotation.z=.12*Math.sin(time*8.5);device.scale.y=1+recoil*5;
    }
    if(kind==='spring')device.position.y=.48+.032*beat+.63*springTravel(.95*(1-u));
    if(kind==='jaws')device.scale.x=.96+.04*beat-.74*strike;
    // Jedes Gestänge bricht in seiner eigenen Bewegungsrichtung. Am Ende
    // der Ladezeit fährt dasselbe Teil in seine Ausgangslage zurück.
    if(p.type===14){
      device.position.y-=wreck*1.26;device.rotation.z=.37*wreck;
    }
    if(p.type===23){
      device.rotation.x-=1.15*wreck;device.position.z=.62*wreck;
    }
    if(claw){
      claw.rotation.z=.81*wreck;claw.position.y-=wreck*1.76;
      claw.scale.x+=.51*wreck;
    }
    if(p.type===33){
      device.rotation.x=1.18*wreck;device.position.y=1.1-.53*wreck;
      device.position.x=-.58*wreck;
    }
    if(p.type===41){
      device.rotation.y=1.62*wreck;device.scale.y=1-.6*wreck;
      device.position.z=-.39+1.23*wreck;
    }
    if(ice&&wreck>0){
      ice.visible=true;ice.scale.y=.21+.6*u;ice.scale.x=1+.55*wreck;
      ice.rotation.z=.38*wreck;
    }else if(ice){ice.scale.x=1;ice.rotation.z=0;}
    if(sheets&&wreck>0){
      sheets.visible=true;sheets.position.y-=wreck*.48;sheets.rotation.x+=.91*wreck;
    }
    if(p.type===51)device.scale.x+=.47*wreck;
  };
  return b.done();
}
