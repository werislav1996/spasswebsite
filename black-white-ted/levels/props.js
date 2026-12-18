import {trap} from './traps.js';
import {propTypes} from './data.js';
import {createWeapon} from '../characters/weapons.js';
const P=Math.PI;
function wheels(b,y=.15,z=.34){
  for(const sx of [-1,1])for(const sz of [-1,1]){
    b.cyl(0,sx*.36,y,sz*z,.29,.12,.29,0,0,P/2);
    b.cyl(255,sx*.36,y,sz*z,.14,.13,.14,0,0,P/2);
  }
}

function machine(b,model,stage){
  const {box,cyl,ball,ring,label,cone}=b;
  const cage=(w,h,d,fill=255)=>{
    box(0,0,h/2,0,w,h,d);box(fill,0,h/2,.01,w-.09,h-.1,d+.022);
    box(fill,0,h/2,0,w+.015,h-.12,d-.13);
  };
  switch(model){
    case 'cart':
      wheels(b);box(0,0,.33,0,.98,.12,1.22);
      for(const sx of [-1,1]) {
        box(0,sx*.41,.81,.54,.07,1,.07);box(255,sx*.41,.51,0,.07,.12,1.17);
      }
      box('red',0,1.27,.54,.93,.1,.1);box(185,-.08,.66,-.07,.69,.65,.7);
      box(0,-.09,.68,-.07,.1,.69,.72);box(0,-.09,.65,-.08,.72,.1,.78);break;
    case 'ticket':
      cage(1.06,2.04,.6);
      box('red',0,1.84,.34,.98,.26,.05);box(0,-.12,1.34,.34,.58,.59,.05);
      box(195,-.12,1.36,.37,.47,.4,.03);box(0,.3,1.42,.34,.11,.43,.05);
      box(0,0,.57,.34,.62,.29,.05);box(255,0,.52,.38,.54,.06,.12);
      for(let i=0;i<3;i++)box(0,-.26,.83+i*.066,.34,.25,.03,.05);break;
    case 'fan':
      box(0,0,.16,0,1.2,.3,.66);box(0,0,.6,0,.19,.95,.19);
      cyl(0,0,1.02,0,1.42,.36,1.42,P/2);cyl(242,0,1.02,0,1.25,.4,1.25,P/2);
      {
        const rotor=stage.batch(b.group,[0,1.02,.23]);
        for(let i=0;i<3;i++)rotor.box(0,0,0,0,.17,1.14,.04,0,0,i*P/3);
        rotor.done();b.group.userData.motion=(t,p)=>{rotor.group.rotation.z=t*1.95-(p.cooldown||0)*4;};
      }
      cyl('red',0,1.02,.28,.28,.12,.28,P/2);break;
    case 'scrubber':
      wheels(b);cyl(0,0,.32,0,1.19,.27,1.19);
      cyl(255,0,.54,0,1.04,.24,1.04);cyl('red',0,.77,0,.87,.25,.87);
      box(0,.1,.89,-.35,.09,.81,.09,-.42);box(0,.1,1.22,-.5,.69,.09,.1);break;
    case 'departures':case 'poster':
      for(const dx of [-.64,.64])box(0,dx,.84,0,.09,1.6,.16);
      box(0,0,1.51,0,1.86,1.13,.14);box(222,0,1.53,0,1.77,1.01,.18);
      if(model==='departures'){
        label('00:13   DEPOT',0,1.77,.1,1.69,.41);label('00:42   HB',0,1.28,.1,1.69,.41);
      }else{
        label('ZÜRI BEISST',0,1.55,.11,1.7,.62,0,'red',0,.1);
        box(0,0,1.12,.1,1.43,.04,.04);
      }
      break;
    case 'door':
      cage(1.65,2.27,.29);
      for(const dx of [-.38,.38]){
        box(0,dx,1.6,.18,.62,1.02,.05);box(160,dx,1.6,.21,.49,.86,.05);
        box('red',dx,.74,.18,.65,.27,.06);
      }
      box(0,0,1.1,.2,.08,2.16,.09);break;
    case 'escalator':
      for(let i=0;i<7;i++){
        box(i%2?255:90,0,.06+i*.095,.77-i*.255,1.19,.11+i*.19,.26);
      }
      for(const dx of [-.66,.66])box(0,dx,.77,0,.1,.12,2.25,.57);break;
    case 'papers':
      for(let k=0;k<4;k++)box(k%2?248:18,0,k*.12+.08,0,1,.12,.77,0,.07*k);
      box(0,0,.25,0,.13,.5,.88);label('BLITZ',.22,.5,0,.4,.21,0,true,-P/2);break;
    case 'case':
      cage(.98,.89,.51,195);box(0,0,.99,0,.41,.18,.1);
      for(const dx of [-.35,.35])box(0,dx,.45,0,.1,.91,.57);break;
    case 'spring':
      cyl(0,0,.09,0,1.45,.17,1.45);
      for(let k=0;k<3;k++)cyl(k%2?0:213,0,.21+k*.13,0,.8,.13,.8,.12);
      cyl('red',0,.6,0,1.39,.1,1.39);box(255,0,.66,0,.75,.04,.23);box(255,0,.66,0,.23,.04,.75);break;
    case 'bottle':
      cyl(0,0,.78,0,.68,1.29,.68);ball(0,0,1.4,0,.68,.43,.68);cyl(0,0,.13,0,.71,.25,.71);
      cyl('red',0,.97,0,.69,.5,.69);box(255,0,1.62,0,.13,.28,.13);box(0,0,1.72,0,.45,.1,.16);break;
    case 'crane':case 'arm':case 'welder':
      cyl(0,0,.12,0,.89,.24,.89);cyl(185,-.12,.65,0,.39,1.2,.39);
      box(0,.03,1.56,0,.27,1.21,.3,0,0,-.42);
      cyl('red',-.12,1.11,0,.42,.36,.42,P/2);
      box(214,.47,2.05,0,1.14,.23,.3);box(0,.88,1.83,0,.07,.47,.13);
      if(model==='crane')ring(0,.88,1.38,0,.52,.52,.65);
      if(model==='arm')for(const s of [-1,1])box(0,.88+.15*s,1.41,0,.11,.55,.22,0,0,s*.36);
      if(model==='welder'){cone(0,.88,1.35,0,.34,.63,.34,P);cyl('red',.88,1,0,.062,.35,.062);}
      break;
    case 'belt':case 'checkout':
      box(0,0,.33,0,1.06,.53,1.95);
      for(let k=-4;k<=4;k++)cyl(k%2?238:125,0,.64,k*.21,.22,.91,.22,0,0,P/2);
      if(model==='checkout'){
        box('red',-.46,1.03,-.46,.42,.78,.65);box(0,-.46,1.46,-.45,.59,.36,.21);
        label('99.95',-.46,1.46,-.33,.5,.26,0,true);
      }else for(const s of [-1,1])box('red',s*.53,.64,0,.07,.15,1.99);
      break;
    case 'press':case 'grate':
      for(const s of [-1,1])box(0,.66*s,1.02,0,.14,2.04,.34);
      box(0,0,2.03,0,1.62,.26,.5);
      if(model==='press'){
        cyl(173,0,1.67,0,.31,.67,.31);box('red',0,1.26,0,1.13,.21,.65);
        box(0,0,.17,0,1.33,.34,.68);
      }else{
        for(let i=-2;i<=2;i++){
          box(87,i*.23,1.29,0,.09,1.52,.12);cone(0,i*.23,.39,0,.19,.4,.19,P);
        }
        box('red',0,.89,0,1.4,.16,.17);
      }break;
    case 'pallet':
      for(let i=-1;i<=1;i++)box(0,0,.16,i*.53,1.47,.21,.18);
      for(let i=-3;i<=3;i++)box(i%2?171:213,i*.206,.32,0,.167,.14,1.29);break;
    case 'drum':case 'tin':case 'tower':{
      const tin=(x,y,z,k)=>{
        cyl(219,x,y,z,.94*k,1.12*k,.94*k);
        for(const s of [-1,1])cyl(0,x,y+s*.53*k,z,k,.09*k,k);
        cyl(model==='drum'?60:'red',x,y+.04*k,z,.97*k,.5*k,.97*k);
        if(model!=='drum'){
          box(255,x,y,z+.49*k,.46*k,.13*k,.055*k);box(255,x,y,z+.49*k,.13*k,.42*k,.055*k);
        }
      };
      if(model==='tower'){tin(-.37,.43,0,.76);tin(.37,.43,0,.76);tin(0,1.3,0,.76);}
      else tin(0,.75,0,1.3);break;
    }
    case 'sign':
      box(0,0,.81,0,.09,1.62,.09);box(0,0,.05,0,.56,.1,.42);
      cyl('red',0,1.49,0,1.13,.1,1.13,P/2);box(255,0,1.49,.068,.79,.22,.04);break;
    case 'barrier':
      for(const s of [-1,1]){box(0,s*.67,.61,0,.1,1.22,.11);box(0,s*.67,.06,0,.26,.12,.8);}
      for(const y of [.46,.99]){
        box(255,0,y,0,1.88,.33,.14);
        for(let k=-2;k<=2;k++)box('red',k*.36,y,0,.19,.37,.15,0,0,-.5);
      }break;
    case 'roller':
      for(const s of [-1,1]){
        cyl(0,0,.43,s*.49,.84,1.24,.84,0,0,P/2);cyl(188,0,.43,s*.49,.58,1.28,.58,0,0,P/2);
      }
      box('red',0,.91,0,1.09,.48,1.31);box(0,0,1.35,-.43,.71,.56,.24);break;
    case 'jackhammer':
      cone(84,0,.33,0,.16,.66,.16,P);cyl(0,0,.99,0,.34,.88,.34);
      box('red',0,1.13,0,.38,.48,.42);box(0,0,1.54,0,1.08,.14,.12);break;
    case 'cone':
      box(0,0,.07,0,.82,.14,.82);
      for(let i=0;i<4;i++)cone(i%2?255:'red',0,.27+i*.24,0,.69-.13*i,.38,.69-.13*i);
      break;
    case 'ramp':
      box(0,0,.47,0,1.44,.21,2.35,.38);
      for(const s of [-1,1])box('red',.62*s,.57,0,.14,.05,2.3,.38);
      for(let i=0;i<4;i++)box(255,0,.38+i*.15,.51-i*.38,1.08,.074,.18,.38);break;
    case 'basket':case 'laundry':
      wheels(b);box(0,0,.35,0,.94,.11,1.25);
      if(model==='basket') {
        for(let k=-3;k<=3;k++)for(const s of [-1,1]){
          box(0,.44*s,.8,k*.19,.059,.87,.046);box(0,k*.14,.8,.57*s,.04,.87,.047);
        }
        for(let k=0;k<4;k++)box(158,0,.47+.21*k,0,.91,.052,1.2);
      }else{
        box(98,0,.74,0,.93,.84,1.25);
        for(let i=-1;i<=1;i++)ball(241,0,1.12,.39*i,.98,.56,.62);
      }
      box('red',0,1.25,.57,1.02,.09,.08);break;
    case 'arcade':case 'snack':case 'claw':
      cage(1.17,1.97,.9,44);box(255,0,1.24,.5,.98,.95,.06);
      label(model==='arcade'?'777':model==='snack'?'PAUSE':'PACK!',0,1.82,.51,1,.28,0,'red');
      if(model==='claw'){
        box(0,0,1.53,.55,.08,.31,.05);for(const s of [-1,1])box(0,s*.08,1.27,.55,.073,.26,.08,0,0,.5*s);
        ball('red',0,.94,.57,.36,.31,.3);
      }else if(model==='snack'){
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)box(i===j?'red':0,.28*i,1.24+.26*j,.56,.19,.22,.05);
      }else{
        box(0,0,1.28,.56,.89,.74,.06);label('K.O.',0,1.26,.61,.81,.4,0,true);
      }
      box(0,0,.71,.69,1.13,.18,.52);ball('red',-.27,.87,.8,.17,.21,.17);break;
    case 'glass':case 'safety':case 'screen':
      cage(2.2,1.72,.18,model==='screen'?35:217);
      if(model==='screen'){
        label('KANAL 13',0,1.02,.12,2,.66,0,'red');
        for(let i=0;i<4;i++)box(240,0,.2+i*.084,.12,1.98,.021,.021);
      }else{
        for(const s of [-1,1]){
          box(255,.41*s,.91,.13,.14,1.37,.02,0,0,-.58);box(0,.41*s+.13,.91,.13,.035,1.29,.02,0,0,-.58);
        }
        if(model==='safety')box('red',0,.6,.14,2.12,.13,.04);
      }break;
    case 'fridge':
      cage(1.94,1.15,.81,205);
      for(const s of [-1,1]){
        box(0,.46*s,1.2,0,.89,.09,.77);box(255,.46*s,1.25,0,.74,.05,.6);
      }
      label('EIS',0,.68,.43,1.4,.44);break;
    case 'trampoline':
      for(const s of [-1,1])for(const r of [-1,1])box(0,.57*s,.24,.57*r,.1,.48,.1);
      cyl('red',0,.47,0,2,.18,2);cyl(0,0,.56,0,1.73,.04,1.73);ring(245,0,.6,0,1.06,1.06,.44,P/2);break;
    case 'bumper':
      ball(0,0,.43,0,1.83,.7,2.14);ball('red',0,.71,0,1.69,.63,1.89);
      box(0,0,1,-.36,.98,.68,.19);ring(0,0,1.08,.29,.47,.48,.48,.52);
      box(0,.61,1.47,-.52,.04,2.44,.04);ball(255,.61,2.69,-.52,.17,.17,.17);break;
    case 'wheel':
      box(0,0,.55,0,.14,1.1,.14);box(0,0,.07,0,1.16,.14,.48);
      cyl(0,0,1.34,0,1.66,.21,1.66,P/2);cyl(238,0,1.34,.03,1.53,.22,1.53,P/2);
      {
        const rotor=stage.batch(b.group,[0,1.34,.17]);
        for(let i=0;i<6;i++)rotor.box(i%2?'red':0,0,0,0,.105,1.53,.033,0,0,i*P/6);
        rotor.done();b.group.userData.motion=(t,p)=>{rotor.group.rotation.z=-t*.71+(p.cooldown||0)*5;};
      }
      cyl(0,0,1.34,.24,.26,.18,.26,P/2);break;
    case 'bell':
      box(0,0,1.09,0,.43,2.18,.33);
      for(let i=0;i<8;i++)box(i%2?255:'red',0,.29+i*.21,.19,.32,.13,.05);
      cyl('red',0,2.16,0,.68,.37,.68,P/2);cyl(0,0,.22,.43,.65,.44,.65);break;
    case 'bear':
      ball(111,0,.61,0,.88,1.16,.73);ball(142,0,1.33,0,1.04,.91,.81);
      for(const s of [-1,1]){
        ball(0,.39*s,1.65,0,.41,.41,.32);ball(0,.2*s,1.42,.36,.12,.12,.12);
        ball(0,.3*s,.21,.18,.47,.42,.61);ball(100,.52*s,.79,0,.41,.68,.41);
      }
      ball(255,0,1.15,.33,.49,.32,.34);ball(0,0,1.24,.49,.16,.09,.1);box('red',0,.91,0,.76,.14,.67);break;
    case 'controls':case 'copier':case 'shredder':
      cage(1.29,1.25,.84,211);
      for(let k=0;k<3;k++)box(0,0,.24+.21*k,.45,.91,.04,.04);
      if(model==='controls'){
        box(0,0,1.64,-.32,1.22,.78,.16);label('ZELLE 9',0,1.67,-.22,1.07,.51,0,'red');
        for(let i=-2;i<=2;i++)box(i<0?0:'red',i*.21,1.29,.19,.16,.09,.18);
      }else if(model==='copier'){
        box(0,0,1.34,-.14,1.27,.16,1,-.32);box(210,.7,1.22,0,.47,.08,.61);
        box(255,.79,1.29,0,.44,.043,.51);box('red',-.46,.98,.44,.15,.15,.1);
      }else{
        box(0,0,1.31,0,1.31,.12,.84);
        for(let i=0;i<4;i++)box(255,0,1.52,.11*i,.81,.55,.05,.21*i);
      }break;
    case 'spot':
      for(const s of [-1,1])box(0,.22*s,.67,0,.08,1.52,.11,0,0,s*.31);
      cyl(0,0,1.57,0,.97,.66,.97,P/2);cyl(255,0,1.57,.34,.84,.08,.84,P/2);ring('red',0,1.57,.4,.94,.94,.75);break;
    case 'turnstile':
      cyl(0,0,.71,0,.32,1.42,.32);cyl('red',0,1.41,0,.48,.2,.48);
      for(let i=0;i<3;i++)box(87,0,1,0,2.16,.11,.11,0,i*P/3);break;
    case 'bowl':
      cone(0,0,.31,0,1.46,.62,1.46);cyl('red',0,.59,0,.82,.07,.82);
      for(let i=-1;i<=1;i++)ball(140,.23*i,.65,.09*i,.32,.27,.3);break;
    case 'ice':
      cage(.93,1.65,.83,255);label('−40°',0,1.06,.45,.83,.44);box('red',0,.49,0,.97,.16,.91);
      for(let i=0;i<4;i++)box(0,0,1.73+i*.11,0,.69,.06,.56);break;
    case 'sardine':
      ball(131,0,.43,0,1.66,.68,.48);cone(0,-.83,.42,0,.86,.41,.32,0,0,-P/2);
      ball(255,.49,.53,.14,.26,.26,.16);ball(0,.52,.55,.22,.09,.09,.06);
      for(let i=-1;i<=1;i++)box(0,-.13+.18*i,.45,.21,.044,.39,.053,0,0,.36);break;
    case 'chair':
      cyl(0,0,.49,0,.17,.9,.17);box(0,0,.91,0,.91,.19,.78);box(0,0,1.37,-.39,.85,.97,.15);
      for(let i=0;i<3;i++)box(80,0,.18,0,1.29,.09,.1,0,i*P/3);
      for(const s of [-1,1]){box(0,s*.46,1.13,0,.13,.15,.71);box(150,s*.46,.98,0,.09,.29,.1);}
      box('red',0,1.71,-.31,.78,.15,.04);break;
    case 'file':
      cage(.86,1.03,.29,0);box('red',-.34,.54,.16,.14,1,.09);label('AKTEN',.07,.68,.18,.56,.28,0,true);break;
    case 'table':
      for(const s of [-1,1])for(const k of [-1,1])box(0,s*.81,.4,k*.38,.13,.8,.13);
      box(0,0,.87,0,2.06,.18,1.05);box(238,0,.97,0,1.95,.041,.96);
      for(const s of [-1,1])cyl(0,.67*s,1.15,0,.22,.33,.22);break;
    default: throw new Error('Unbekanntes Bühnenobjekt '+model);
  }
}

function makeItem(stage,p){
  if(p.trap)return trap(stage,p);
  const b=stage.batch(),{box,cyl,label,ring}=b;
  const {type,kind}=p;
  if(kind==='weapon'){
    const weapon=createWeapon(type,stage.ink);
    weapon.traverse(m=>{if(m.geometry)stage.owned.add(m.geometry);});
    weapon.rotation.z=-.53;weapon.position.set(-.2,.32,0);b.group.add(weapon);
    cyl(0,0,.055,0,1.08,.1,1.08);cyl(255,0,.112,0,.96,.03,.96);
    ring('red',0,.14,0,1.15,1.15,.52,P/2);
  }else if(kind==='secret'){
    box(0,0,.8,0,.81,1.12,.08);box(255,0,.8,0,.72,1.04,.09);
    label('BLATT '+(type+1),0,1.15,.06,.7,.22);
    for(const s of [-1,1])box(0,s*.15,.89,.061,.25,.18,.02,0,0,s*.15);
    box('red',0,.6,.061,.56,.25,.02,0,0,-.13);box(0,0,.4,.061,.56,.04,.02);
  }else if(kind==='target'){
    for(let i=0;i<5;i++)cyl(i%2?255:'red',0,1,0,1.65-.32*i,.09+i*.025,1.65-.32*i,P/2);
    box(0,0,.27,0,.12,.54,.12);
  }else if(kind==='checkpoint'){
    ring('red',0,1.21,0,2.7,2.7,1.8);ring(255,0,1.21,0,2.45,2.45,.9);
    ring('red',0,.04,0,2.45,2.45,.8,P/2);
    const digits=String(type+1);
    for(let i=0;i<digits.length;i++)label(digits[i],(i-digits.length/2+.5)*.27,2.6,0,.28,.41,0,'red');
  }else machine(b,propTypes[type].model,stage);
  if(kind==='prop'){
    const y=['ticket','door','departures','poster','crane','arm','welder','grate','press','arcade','snack','claw','bell','wheel','spot','controls','ice','bumper','tower'].includes(propTypes[type].model)?2.62:1.94;
    // Rote Raute und doppelte Bodenmarkierung.
    box(0,0,y,0,.37,.37,.1,0,0,P/4);box('red',0,y,0,.28,.28,.15,0,0,P/4);
    box(255,0,y,0,.12,.12,.18,0,0,P/4);
    box(0,0,y,0,.37,.37,.1,0,P/2,P/4);box('red',0,y,0,.28,.28,.15,0,P/2,P/4);
    ring(0,0,.044,0,1.58,1.58,.38,P/2);
    ring(255,0,.052,0,1.48,1.48,.38,P/2);
  }
  return b.done();
}

export function populate(stage){
  const pool=new Map(),used=new Map();
  // Eine gemeinsame Zielscheibe für die gewählte Maschine. Der rote
  // Laufkranz liegt ausserhalb der Öffnung und verdeckt den Aufprall nicht.
  const aim=stage.batch();
  aim.ring(0,0,.105,0,2.83,2.83,1.1,P/2);
  aim.ring(255,0,.15,0,2.81,2.81,.67,P/2);
  for(let k=0;k<8;k++){
    const a=k*P/4,dx=Math.sin(a),dz=Math.cos(a);
    aim.box('hot',dx*1.39,.18,dz*1.39,.25,.094,.43,0,a);
    aim.box(0,dx*1.39,.16,dz*1.39,.32,.08,.53,0,a);
  }
  const focus=aim.done();
  stage.jobs.push((game,t)=>{
    const target=game?.held&&game?.throwAim;
    focus.visible=!!target;
    if(target){
      focus.position.set(target.x,target.y,target.z);
      focus.rotation.y=t*.82;
      const k=1+.054*Math.sin(t*7);
      focus.scale.set(k,1,k);
    }
    for(const row of pool.values())for(const group of row)group.visible=false;
    used.clear();
    for(const p of game?.props||[]){
      if(p.active===false || (p.locked&&!game.unlocked))continue;
      const key=(p.trap?'trap':p.kind)+'-'+p.type;
      if(!pool.has(key))pool.set(key,[]);
      const row=pool.get(key), i=used.get(key)||0;
      if(!row[i])row.push(makeItem(stage,p));
      used.set(key,i+1);
      const g=row[i], floating=p.kind==='weapon'||p.kind==='secret';
      g.visible=true;g.position.set(p.x,(p.y||0)+(floating?.11+Math.sin(t*2+p.x)*.055:0),p.z);
      const spin=p.kind==='prop'&&['turnstile','scrubber'].includes(propTypes[p.type].model);
      g.userData.motion?.(t,p);
      g.rotation.y=p.trap?p.mountYaw:(p.yaw||0)+(floating?t*.83:spin?t*1.1:0);
      if((p.kind==='target'||p.kind==='checkpoint')&&game.player){
        g.rotation.y=Math.atan2(game.player.x-p.x,game.player.z-p.z);
      }
      g.rotation.z=p.flash>0?Math.sin(t*39)*.1:0;
      const effect=p.kind==='prop'&&propTypes[p.type].effect;
      if(p.flight>0&&effect==='throw')g.rotation.z+=p.flight*8;
      g.rotation.x=p.flight>0&&['tin','drum'].includes(propTypes[p.type].model)?p.flight*10:0;
      g.scale.y=p.cooldown>0&&!p.trip?.78:1;
    }
  });
}
