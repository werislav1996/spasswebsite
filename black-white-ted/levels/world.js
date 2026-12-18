import {levels,ground} from './data.js';
import {press} from './press.js';
import {populate} from './props.js';
import {sets} from './sets.js';
import {fixture} from './fixtures.js';
import {gallery} from './gallery.js';
import {showdown} from './showdown.js';
import {telegraphs} from './telegraphs.js';
import {warning} from './warning.js';
export {buildSkyline} from './skyline.js';
const P=Math.PI;

function deck(stage,index,level) {
  const b=stage.batch(),{box}=b;
  const [x,X,z,Z]=level.bounds;
  // Rillen an allen Höhengrenzen. Zwischen zwei Rillen ist die Rampe eben.
  const cuts=(axis,lo,hi)=>{
    const values=new Set([lo,hi]);
    for(let n=lo+3;n<hi;n+=3)values.add(n);
    for(const [key,...range] of level.terrain)if(key===axis)
      for(const edge of range.slice(0,4))if(edge>lo&&edge<hi)values.add(edge);
    return Array.from(values).sort((a,b)=>a-b);
  };
  const ax=cuts('x',x,X),az=cuts('z',z,Z);
  for(const cut of [level.annex.start-3,level.annex.start])if(!az.includes(cut))az.push(cut);
  az.sort((a,b)=>a-b);
  for(let i=1;i<ax.length;i++)for(let j=1;j<az.length;j++){
    const u=ax[i-1],v=ax[i],a=az[j-1],c=az[j],mx=(u+v)/2,mz=(a+c)/2;
    const dy=ground(index,v,mz)-ground(index,u,mz), dz=ground(index,mx,c)-ground(index,mx,a);
    const y=ground(index,mx,mz),w=Math.hypot(v-u,dy),d=Math.hypot(c-a,dz);
    const rx=-Math.atan2(dz,c-a),rz=Math.atan2(dy,v-u);
    box(63,mx,y-.047,mz,w+.018,.066,d+.018,rx,0,rz);
    const joint=200+((i+2*j)%4)*12;
    const floor=[joint,159+(j%2)*24,90,(i+j)%2?176:244,179+((i+j)%3)*26,
      153+(i%2)*16,joint,(i+j)%2?202:242][index];
    box(floor,mx,y-.027,mz,w-.024,.054,d-.024,rx,0,rz);
    if((i*7+j*11)%8===2)for(let k=0;k<3;k++){
      const gx=mx-.23*w+k*.11,gz=mz-.31*d+k*.067;
      box(130,gx,ground(index,gx,gz)+.008,gz,.19,.008,.015,rx,.33,rz);
    }
  }
  // Gedruckte Schlagschatten, nur dort, wo das Relief keine Kante hat.
  for(const [wx,wz,w,d] of level.walls){
    if(w>5)continue;
    const y=ground(index,wx,wz);
    if(Math.abs(ground(index,wx+1,wz-.45)-y)>.08)continue;
    box(15,wx+.18,y+.016,wz-.11,w+.3,.014,d+.23);
    for(let j=0;j<6;j++)box(55,wx+w*.5+.3+j*.082,y+.015,wz-.26-j*.043,.036,.013,d*.72,0,.41);
  }
  b.done();
}

function obstacle(stage,index,wall,span){
  const [x,z,w,d,h]=wall, y=ground(index,x,z);
  const b=stage.batch(stage.root,[x,y,z]),{box,label}=b;
  if(wall[5]){
    fixture(stage,b,wall[5],w,d,h);
  }else if(span) {
    box(0,0,h/2-.7,0,w,h+1.4,d);
    box([184,78,65,228,20,127,248,67][index],0,h/2-.56,0,w-.1,h+.9,d+.04);
    for(let k=-w/2+.6;k<w/2;k+=1.25)box(0,k,h/2,0,.045,h,d+.1);
    box(0,0,h-.45,0,w,.74,d+.16);
    label(levels[index].areas[3].toUpperCase(),0,h-.45,d/2+.11,Math.min(w-.3,5.5),.65);
    box(index===3||index===6?'red':0,0,1.19,0,w,.32,d+.13);
    if(index===1||index===6){
      for(let k=-w/2+.41;k<w/2-.3;k+=.84)box(index===1?244:0,k,2.18,0,.31,.84,d+.14,0,0,.56);
    }else if(index===2||index===4){
      for(let k=-w/2+.5;k<w/2-.21;k+=.94)box(index===2?'red':245,k,2.29,0,.43,1.84,d+.16,0,0,index===2?.42:0);
    }else if(index===3||index===7){
      for(let k=-w/2+.86;k<w/2-.68;k+=2.3){
        box(index===3?0:255,k,2.42,0,1.78,1.67,d+.15);
        label(index===3?'SALE':'ZH 13',k,2.38,d/2+.095,1.55,.73,0,index===3?'red':false);
      }
    }
  }else if(w<1.7&&d<1.7){
    box(0,0,h/2,0,w,h,d);box(245,-.045,h/2,0,w-.145,h-.7,d+.025);
    box(201,0,h/2,-.04,w+.025,h-.8,d-.16);
    for(const h1 of [.3,1.23,1.45,h-.4])box(0,0,h1,0,w+.05,.1,d+.05);
    box('red',0,1.35,0,w+.03,.13,d+.03);
    label('0'+(index+1),0,2.47,d/2+.02,w-.17,.61);
    for(let i=0;i<6;i++)box(0,-.21,1.77+i*.044,d/2+.02,.35,.017,.025,0,0,.36);
  }else if(index===0&&h>2){
    box(0,0,h/2,0,w,h,d);box(247,0,.57,0,w+.08,1.06,d+.08);
    label('KIOSK',0,2.72,d/2+.025,w-.24,.62,0,true);
    label('PRESSE',w/2+.025,2.72,0,d-.34,.62,P/2,true);
    for(let i=0;i<8;i++)box(i%2?255:124,w/2+.04,1.45,-1.92+i*.56,.13,.62,.42);
  }else{
    box(0,0,h/2,0,w,h,d);box(215,0,h*.53,0,w+.014,h*.77,d+.014);
    for(let k=-w/2+.36;k<w/2;k+=.8)box(0,k,h/2,0,.094,h,d+.05);
  }
  stage.scene.userData.occluders.push(b.done());
}

function shutters(stage,index,level){
  const [x,z,w,d,h]=level.areaGate,y=ground(index,x,z);
  const b=stage.batch(stage.root,[x,y,z]);
  if(index===2){
    for(const y of [.54,1.54,2.7]){
      b.box(255,0,y,0,w,.45,d*.55);
      for(let i=-w/2+.31;i<w/2;i+=.72)b.box('red',i,y,0,.25,.51,d*.62,0,0,.48);
    }
  }else if(index===4||index===7){
    for(let i=-w/2+.2;i<w/2;i+=.46)b.box(index===4?'red':33,i,h/2,0,.39,h,d*.58);
    for(const s of [-1,1])b.box(255,s*w*.23,h/2,0,.26,h*1.08,d*.68,0,0,s*.49);
  }else if(index===1||index===3||index===6){
    b.box(12,0,h/2,0,w,h,d*.55);
    for(let j=.19;j<h;j+=.42)b.box(index===1?85:193,0,j,0,w,.33,d*.62);
    for(let i=-w/2+.23;i<w/2;i+=1.2)b.box(0,i,h/2,0,.11,h,d*.68);
  }else{
    for(let i=-w/2;i<=w/2;i+=.34)b.box(0,i,h/2,0,.12,h,d*.6);
    for(let i=0;i<=h;i+=.5)b.box(0,0,i,0,w,.083,d*.69);
  }
  b.box(0,0,1.33,0,w,.49,d);
  b.label('AB '+level.thresholds[2]+' P.',0,1.33,d/2+.02,3.3,.43,0,'red');
  const gate=b.done();
  stage.scene.userData.occluders.push(gate);
  const [gx,gz]=level.gate;
  const ring=stage.batch(stage.root,[gx,ground(index,gx,gz),gz]);
  ring.ring(0,0,.05,0,4.2,4.2,.5,P/2);ring.ring('red',0,.077,0,4,4,.5,P/2);
  ring.label('BOSS',0,.055,0,2.7,.88,0,'red',-P/2);
  ring.done();
  const marker=stage.batch(stage.root,[gx,3.4,gz]);
  marker.label(level.boss.toUpperCase(),0,0,0,4.7,.77,0,'red');
  marker.box('red',0,-.58,0,.51,.51,.12,0,0,P/4);marker.done();
  stage.jobs.push((game,t)=>{
    gate.position.y=game?.boss?y+h+6:gate.position.y+((game?.unlocked>=3?y+h+.8:y)-gate.position.y)*.14;
    ring.group.visible=marker.group.visible=!!game?.bossReady&&!game?.boss;
    marker.group.position.y=ground(index,gx,gz)+3.4+Math.sin(t*2)*.12;
  });
}

export function buildWorld(scene,index,ink){
  const stage=press(scene,ink),level=levels[index];
  deck(stage,index,level);
  for(const wall of level.walls)obstacle(stage,index,wall,wall[1]===level.areaGate[1]);
  shutters(stage,index,level);
  sets[index](stage,level);
  gallery(stage,index,level);
  showdown(stage,index,level);
  warning(stage);telegraphs(stage);
  populate(stage);
  return stage;
}
