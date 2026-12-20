import {rand,pick,clamp,dist,fx,sound} from './common.js';
import {enemies,bosses,waves,rosters,difficulty} from './threats.js';
import {maps,obstacle,terrainBlocked} from './maps.js';

const modifiers=['Sturmlauf','Schildkolonne','Luftbrücke','Zangenangriff','Doppelkommando'];
const counters=[1,21,7,19,23];
// In der Reihenfolge der fünf garantierten Einheiten aus threats.js.
// Nur Zugang und Zeit landen im Spielstand. Die Hinweise folgen dem Aufmarsch.
const bridge=[
  {lane:2,at:3.3},                                     // Krabbler
  {lane:2,at:3.9,warning:'Sprinter aus dem Osten!'},   // zweiter Krabbler
  {lane:2,at:0,warning:'Schildträger an der Westbrücke'},
  {lane:3,at:4.5},                                     // Sprengroboter
  {lane:0,at:6}                                        // Sprinter
];
const factory=[
  {lane:0,at:3.2},                                     // Flugdrohne
  {lane:4,at:1.8},                                     // Belagerer
  {lane:3,at:2.6},                                     // Panzerläufer
  {lane:1,at:0,warning:'Schild im Osten · Schütze im Süden'},
  {lane:2,at:1}                                        // Schrottschütze
];
const opening=s=>s.map===0&&s.wave===13?bridge:s.map===3&&s.wave===17?factory:null;

export function startWave(s){
  const w=s.wave,m=maps[s.map],d=difficulty[s.diff],end=Math.max(0,w-50);
  const base=waves[end?40+((end*7)%9):w-1],duration=base.duration;
  const trait=end?(end-1)%modifiers.length:-1;
  const boss=w===50?9:w%10===0?(end?pick(s,[0,1,2,3,4,5,6,7,8,9]):rosters[s.map][w/10-1]):null;
  const budget=Math.round((base.budget+Math.min(180,end*2.8))*d.budget*(1+.025*s.map));
  const types=[...base.types];
  if(s.diff>=2 && w>=4)types.push(w<11?1:w<21?4:w<30?11:21);
  if(s.diff>=3 && w>=9)types.push(w<20?6:w<31?15:22);
  if(s.diff>=4 && w>=15)types.push(w<25?9:23);
  if(end)types.push(counters[trait],counters[trait],pick(s,[16,17,18,19,20,21,22,23]));
  const queue=[];
  let left=budget;
  const start=w===1?0:Math.floor(rand(s)*m.spawns.length);
  for(let i=0;left>=.69 && i<320;i++){
    const forced=w%5===0&&w%10!==0&&i===0;
    const type=forced?Math.max(...types):i<types.length?types[i]:pick(s,types);
    const elite=forced||w>5&&rand(s)<Math.min(.44,d.elite+(w-5)*.0008+(s.map===5?.055:0));
    const price=enemies[type].cost*(elite?1.65:1);
    if(price>left)break;
    left-=price;
    const count=m.spawns.length;
    let lane=base.pattern==='front'?Math.floor(i/6):base.pattern==='pair'?(i%2)*Math.floor(count/2):
      base.pattern==='rush'?Math.floor(i/4):base.pattern==='cross'?Math.floor(rand(s)*count):i;
    if(trait===3)lane=(i%2)*Math.floor(count/2)+Math.floor(i/8);
    queue.push({type,elite,lane:(lane+start)%count,boss:null,price});
  }
  let spent=0;
  for(const [i,q] of queue.entries()){
    q.at=base.pattern==='rush'?Math.floor(i/4)*duration/Math.ceil(queue.length/4)+i%4*.115:
      Math.max(0,spent/(budget-left)*duration-.05);
    spent+=q.price;
  }
  if(boss!==null)queue.push({type:0,elite:false,boss,lane:start,at:w===50?6:7});
  if(trait===4)queue.push({type:0,elite:false,boss:(boss??w)%9===8?0:((boss??w)%9)+1,lane:(start+2)%m.spawns.length,at:boss===null?10:14});
  const group=opening(s);
  if(group)for(const [i,q] of queue.entries()){
    if(i<group.length){
      q.at=group[i].at;q.lane=group[i].lane;
    }else if(group===bridge){
      // Die Südwestbrücke bleibt für den Seitenwechsel frei. Keine zweite
      // Gruppe darf dem angekündigten Sprinter oder der Kolonne zuvorkommen.
      if(q.lane===5&&q.at<9)q.lane=4;
      if((q.lane===0&&q.at<6.5)||(q.lane===2&&q.at<6))q.lane=1;
    }else if(q.at<6&&(q.lane===1||q.lane===2)){
      // Die beiden Flanken während der ersten Dampfwarnung auseinanderhalten.
      q.lane=q.lane===1?5:4;
    }
  }
  queue.sort((a,b)=>a.at-b.at);
  s.director={time:0,budget,spent,duration,total:queue.length,remaining:queue.length,queue,boss,trait,
    modifier:trait<0?'':modifiers[trait],nextWeather:3.5,weatherCount:0,swapAt:0};
  s.mapWarning='';s.blizzard=false;
}

// Scalar curves are separate from composition, armour, spacing and elite costs.
export const tuning={vitality:[1,2.25,4.65,7.6,10.6,15.5],chief:[1250,2980,5650,9800,16200]};
function healthCurve(w){
  const i=Math.min(4,Math.floor(w/10)),v=tuning.vitality;
  return v[i]+(v[i+1]-v[i])*clamp((w-10*i)/(i?10:9)-(i?0:1/9),0,1)+Math.max(0,w-50)*.29;
}
export function spawn(s,type,x,y,elite=false,boss=null){
  const unit=boss===null?enemies[type]:bosses[boss];
  if(!unit||s.enemies.length>=1200)return null;
  const d=difficulty[s.diff],w=s.wave,chief=boss!==null;
  const hp=Math.round(d.hp*(chief?unit.factor*tuning.chief[clamp(Math.floor(w/10)-1,0,4)]*
    (1+Math.max(0,w-50)*.024)*(s.diff>=3?1.18:1):unit.hp*healthCurve(w)*(elite?(s.map===5?2.23:1.86):1)));
  const e={id:s.uid++,type,x,y,boss,name:unit.name,elite,hp,max:hp,r:unit.r*(elite?1.14:1),
    damage:unit.damage*d.damage*(1+Math.min(1.8,(w-1)*.021))*(elite?1.38:1),
    speed:unit.speed*(elite?1.12:1)*(s.director?.trait===0?1.18:1),range:unit.range||286,
    xp:chief?60:unit.xp*(elite?2:1),scrap:chief?50:unit.scrap*(elite?(s.map===5?4:2):1),
    angle:Math.atan2(-y,-x),age:0,phase:1,flash:0,slow:0,freeze:0,burn:0,poison:0,marked:0,stun:0,
    dot:.5,shield:0,armor:0,front:0,rear:0,hidden:false,underground:false,
    cd:chief?.5:.42+rand(s)*.46,windup:0,cycle:0,support:1.05+rand(s),buff:0,flying:false,
    check:1.2,bestRadius:1e9,stuck:0,detour:0};
  s.enemies.push(e);
  if(!chief){
    if(type===3)e.armor=.36;
    if(type===4)e.front=.72;
    if(type===7)e.flying=true;
    if(type===9)e.underground=true;
    if(type===20){e.armor=.22;e.front=.36;e.rear=.7}
    if(s.director?.trait===1)e.shield=hp*.17;
    return e;
  }
  e.flying=boss===3;
  e.front=boss===9?.65:boss===5?.52:0;
  e.rear=boss===5?1:0;
  sound(s,'boss',e,boss);
  fx(s,'ring',x,y,{color:'#ff9b4d',r:148,life:1.1});
  if(boss===3||boss===8){
    const n=boss===3?2:4;
    for(let i=0;i<n;i++){
      const a=(i+.5)*Math.PI*2/n;
      const part=spawn(s,boss===3?7:17,x+Math.cos(a)*62,y+Math.sin(a)*62);
      if(part)Object.assign(part,{parent:e.id,part:boss===3?'wing':'leg',offset:a,
        hp:Math.floor(hp*.105),max:Math.floor(hp*.105),xp:0,scrap:0,flying:true,r:17});
    }
  }
  return e;
}
export function available(s,x,y,r,safety=145){
  return Math.abs(x)<985&&Math.abs(y)<985&&Math.hypot(x,y)>s.core.r+r+6&&
    Math.hypot(x-s.hero.x,y-s.hero.y)>safety&&!terrainBlocked(s.map,x,y,r)&&!obstacle(s,x,y,r)&&
    !s.buildings.some(b=>b.hp>0&&(x-b.x)**2+(y-b.y)**2<(r+b.r+8)**2);
}
export function freePoint(s,x,y,r,safety=145){
  if(available(s,x,y,r,safety))return {x,y};
  for(let k=1;k<=100;k++){
    const t=k*2.4,d=34*Math.sqrt(k),nx=x+Math.cos(t)*d,ny=y+Math.sin(t)*d;
    if(available(s,nx,ny,r,safety))return {x:nx,y:ny};
  }
  // Opposite perimeter remains outside the 576 px construction radius.
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24,nx=870*Math.cos(a),ny=870*Math.sin(a);
    if(available(s,nx,ny,r,safety))return{x:nx,y:ny};
  }
  return {x:s.hero.x>0?-896:896,y:0};
}
export function spawnDue(s){
  const d=s.director;
  while(d.remaining && d.queue[d.total-d.remaining].at<=d.time){
    const q=d.queue[d.total-d.remaining],m=maps[s.map];
    const [x,y]=m.spawns[s.map===5&&q.lane>=4?s.portal:q.lane];
    // Mündungen werden weder im Einstieg verkürzt noch seitlich versetzt.
    // Die beiden Zufallswerte bleiben Teil der reproduzierbaren Wellenfolge.
    const cue=opening(s)?.find((v,i)=>v.at===q.at&&v.lane===q.lane&&waves[s.wave-1].types[i]===q.type);
    const fixed=cue||m.fixedSpawns?.includes(q.lane),factor=s.wave===1?.55:s.wave<=4?.72:1;
    const dx=rand(s)*38-19,dy=rand(s)*38-19;
    const pos=freePoint(s,fixed?x:x*factor+dx,fixed?y:y*factor+dy,q.boss===null?27:48,210);
    if(!spawn(s,q.type,pos.x,pos.y,q.elite,q.boss))break;
    if(cue?.warning){s.mapWarning=cue.warning;s.warningLeft=2.5;}
    d.remaining--;
  }
}
export function summon(s,e,type,n) {
  for(let i=0;i<n&&s.enemies.length<280;i++){
    const a=rand(s)*Math.PI*2,p=freePoint(s,e.x+Math.cos(a)*84,e.y+Math.sin(a)*84,18,133);
    const add=spawn(s,type,p.x,p.y);
    if(add){add.summoned=true;add.xp=0;add.scrap=0;add.cd=1.15}
  }
}
