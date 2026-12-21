/* Rex am Grat · Shared geometry and simulation. All distances are game metres. */
(function (root) {
'use strict';
const rooms=['Dachkino','Vorführung','Bergstation','Werkstatt','Kinosaal','Maschinenraum','Buffet','Kasse','Perron','Innenhof','Saal II','Toiletten','Personal'];
const costs=[1000,1250,1000,1000,0,1000,750,0,750,0,0,0,0];
const floor=typeof window==='undefined'?require('./grundriss.js').RexFloor:root.RexFloor;
const {edges,center,height,roomAt,sites,windows,props,gates,dist,clamp,cell,gridPos,stride,layerSize,altitude}=floor;
const names=['Martin','Lara','Diana','Ted'];
const arsenal=typeof window==='undefined'?require('./arsenal.js').RexArsenal:root.RexArsenal;
const {gear,starter,displayName,profile,stages,families,upgradePrices,cycleTime,tierColors,boxPrice,counterPrice}=arsenal;
const {profiles,Recoil}=typeof window==='undefined'?require('./handling.js').RexHandling:root.RexHandling;
for(const g of gear){
  if(!profiles[g.id])throw Error('Missing handling for '+g.name);
  g.feel=profiles[g.id];
}
// Short continuous bonuses belong to a slot. A reload or switch interrupts them.
function breakRun(a){
  if(!a)return;
  a.run=0;a.streak=0;a.contact=null;a.firedAt=-Infinity;
}
function meter(a,time){
  const n=a.level,t=time-(a.firedAt??-Infinity);
  switch(a.id){
    case 0:return !n?'Funke '+((a.confirmed||0)%2)+'/2':'';
    case 2:return 'Ticket '+((a.turn||0)%[5,5,4,3][n]+1)+'/'+[5,5,4,3][n];
    case 10:return 'Schwarm '+((a.turn||0)%profile(a).swarm)+'/'+profile(a).swarm;
    case 18:return a.ammo===1?'Finale ×'+[3,4,4,5][n]:'';
    case 20:return n===3?'Impuls '+((a.confirmed||0)%4)+'/4':n<2?'Einzelschuss':'Auto';
    case 21:return t<.24&&a.run?'Tempo +'+4*a.run+' %':'';
    case 23:return t<.85&&a.streak?'Präzision +'+a.streak*10+' %':'';
    case 24:return t<.16?'Lauftempo +'+(12+4*n)+' %':'';
    case 25:return 'Welle '+((a.confirmed||0)%3)+'/3';
    case 26:return a.heat>.02?'Glut '+Math.round(a.heat*100)+' %':'';
    case 28:case 29:return t<.54&&a.returned?'+'+a.returned+' Magazin':'';
    default:{
      const g=gear[a.id];
      if(g.pierce)return g.pierce[n]+' in Reihe';
      if(g.semi)return 'Einzelschuss';
      return a.special&&t<.42?'✦ '+g.better:'';
    }
  }
}
const capacityText=s=>s.cap+' / '+s.stock;
function pressPreview(a){
  const current=profile(a),next=gear[a.id].levels[a.level+1];
  if(!next)return 'Maximalstufe · '+current.effect;
  return stages[a.level+1]+' · '+next.effect+'\n'+capacityText(current)+' → '+capacityText(next);
}
const perks=[
  ['Katzenleben',500,'Einmal nach 3 s wieder aufstehen'],
  ['Minz-Cola',1250,'Heilung startet nach 1,8 statt 4 s'],
  ['Sprint-Soda',1750,'Rund doppelt so lange sprinten'],
  ['Plüschweste',2500,'150 statt 100 Lebenspunkte'],
  ['Kino-Fizz',2250,'Schneller nachladen und wechseln']
];
const revivalTime=3;
const traps=[
  {name:'Popcornsturm',room:6,price:600,duration:7,delay:32},
  {name:'Filmstillstand',room:4,price:800,duration:9,delay:40}
];
const drops=['Doppelte Punkte','Voller Vorrat','Neue Bretter','Standbild','Goldrausch','Schutzschild'];
const tau=Math.PI*2;
const phones=sites.filter(s=>s.kind==='phone');
const all=[...sites,...windows,...gates];
const inventory=id=>({
  id,ammo:gear[id].cap,reserve:gear[id].stock,level:0,
  get plus(){return this.level>0},
  get cap(){return profile(this).cap},
  get stock(){return profile(this).stock},
  get full(){return this.ammo>=this.cap&&this.reserve>=this.stock}
});
// Shared contact phases for prop, wrist and sound. Shells divide the time
// between the two hand transfers evenly, even on the non-linear model clocks.
const loadMarks={grip:.06,release:.22,seat:.64,rack:.75,close:.91,first:.1,last:.71,press:.74};
function reloadPlan(a,start,duration){
  const g=gear[a.id],empty=!a.ammo,count=Math.min(a.cap-a.ammo,a.reserve);
  const {grip,release,seat,rack,close,first,last,press}=loadMarks;
  const clock=f=>f**(1/g.reloadPhase);
  const beats=[],mark=(step,action,f)=>beats.push({step,action,at:start+duration*clock(f)});
  const plan={beats,count};
  mark(0,'grip',grip);
  if(g.shells){
    plan.from=clock(first);plan.period=(clock(last)-plan.from)/count;
    for(let i=0;i<count;i++){
      const at=start+duration*(plan.from+(i+press)*plan.period);
      beats.push({step:2,action:'shell',index:i+1,count,at});
    }
  }else{
    mark(1,g.lid?'openLid':'release',release);
    mark(2,'seat',seat);
  }
  if(!g.shells||empty)mark(3,g.lid?'gripLid':empty?'rack':'check',rack);
  mark(4,g.lid?'closeLid':empty?'close':'ready',close);
  return plan;
}
function falloff(g,d){
  if(d>=g.range)return 0;
  return d<=g.near?1:(g.range-d)/(g.range-g.near);
}
const dashTime=.56,dashSpeed=7,contactRadius=1.35,sprintFirst=.93,sprintStep=1.35;
const warningTime=e=>(e.type>=2?.85:.45)+(e.boss?.27:0);
function ease(t){t=clamp(t,0,1);return t*t*(3-2*t)}
// Pose clocks belong to the simulation. A frozen guest keeps the same load,
// stride and airborne hit zones, even while the rest of the room moves.
function attackPose(e){
  const travel=e.attack?.travel||0;
  if(e.stage==='wind')return {wind:ease(1-(e.timer??warningTime(e))/warningTime(e)),run:0,travel,progress:0,land:0};
  if(e.stage==='dash'){
    const age=dashTime-e.timer,run=ease(age/.10);
    return {wind:1-run,run,travel,progress:clamp(age/dashTime,0,1),land:0};
  }
  const s=e.settle;
  if(!s)return {wind:0,run:0,travel:0,progress:0,land:0};
  const fade=1-ease(s.age/(e.type===3?.26:.19));
  return {wind:s.wind*fade,run:s.run*fade,travel:s.travel,progress:s.progress,
    land:s.landed&&s.age<.21?Math.sin(Math.PI*s.age/.21):0};
}
function houndLift(e){
  if(e.stage==='dash')return .47*Math.sin(Math.PI*clamp(e.timer/dashTime,0,1));
  return e.settle?.height?(1-ease(e.settle.age/.26))*e.settle.height:0;
}
function houndPosture(e,pose=attackPose(e)){
  // Unload the crouch through the rising half of the arc. A quick release
  // here would make the drawn head jump faster than the airborne body.
  const load=(pose.wind+pose.run)*(1-ease(pose.progress/.56));
  return houndLift(e)-.15*load-.075*pose.land;
}
function recover(e,duration,landed=false){
  if(e.type>=2&&(e.stage==='dash'||e.stage==='wind')){
    e.settle={...attackPose(e),height:e.type===3&&!landed?houndLift(e):0,landed,age:0};
  }
  e.attack=null;e.stage='rest';e.timer=duration;
}
function settle(e,dt){
  if(e.settle&&(e.settle.age+=dt)>=.26&&e.stage!=='rest')e.settle=null;
}

const point=(p,t)=>({x:p.x,z:p.z,upper:!!p.upper,t});
function between(a,b,u){
  const x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u;
  return {x,z,upper:a.upper===b.upper?a.upper:floor.nextLayer(a,x,z)};
}
function atTime(path,t){
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];
    if(t<=b.t)return between(a,b,clamp((t-a.t)/(b.t-a.t),0,1));
  }
  return path[path.length-1];
}
// Both trajectories use seconds since the same tick boundary. Split at
// every slide or stop before solving the relative segment / circle equation.
function firstContact(guest,player,clear){
  const from=guest[0].t,to=guest[guest.length-1].t;
  const times=guest.map(q=>q.t);
  for(const q of player)if(q.t>from&&q.t<to)times.push(q.t);
  times.sort((a,b)=>a-b);
  for(let i=1;i<times.length;i++){
    const t=times[i-1],end=times[i];
    if(end<=t)continue;
    const a=atTime(guest,t),b=atTime(guest,end),p=atTime(player,t),q=atTime(player,end);
    const x=a.x-p.x,z=a.z-p.z,vx=b.x-q.x-x,vz=b.z-q.z-z;
    const vv=vx*vx+vz*vz,dot=x*vx+z*vz,r2=contactRadius**2;
    const nearest=vv?clamp(-dot/vv,0,1):0;
    if((x+vx*nearest)**2+(z+vz*nearest)**2>r2+1e-10)continue;
    const c=x*x+z*z-r2,root=Math.sqrt(Math.max(0,dot*dot-vv*c));
    let enter=c<=0||!vv?0:clamp((-dot-root)/vv,0,1);
    const visible=u=>clear(between(a,b,u),between(p,q,u));
    if(!visible(enter)){
      // The radius can overlap before the sightline clears a corner.
      let exit=vv?clamp((-dot+root)/vv,0,1):1;
      if(nearest>enter&&visible(nearest))exit=nearest;
      else if(!visible(exit))continue;
      for(let j=0;j<12;j++){
        const mid=(enter+exit)/2;
        if(visible(mid))exit=mid;else enter=mid;
      }
      enter=exit;
    }
    return t+enter*(end-t);
  }
  return null;
}
function hitZone(e,side,y,assist,d){
  if(e.type===3)y-=houndPosture(e);
  const scale=e.boss?1.29:1,low=e.crawl||e.type===3;
  const high=(e.crawl?.94:e.type===3?1.2:2.07)*scale;
  const head=(e.crawl?.49:e.type===3?.63:1.61)*scale;
  const slack=assist?.17:0;
  if(side>(low?.44:.395)*scale+slack||y<-.04-slack||y>high+slack+(e.crawl&&d<2.45?.48:e.type===3?.4:0))return null;
  if(y>head&&y<=high&&side<(low?.33:.25)*scale)return 'head';
  return y<=head+.1*scale||assist||low?'body':null;
}
// Keep the navigation/drop anchor on the walkable side. The view and rays
// share the actor's actual position outside, on and over the sill.
function entryPose(e){
  const w=e.entry,low=e.crawl||e.type===3,style=e.entryStyle||0;
  const arrival=e.atFrame?1:clamp(1-e.timer/1.05,0,1),u=e.crossing||0;
  const rise=ease((arrival-.08)/(.51+.035*style));
  const start=e.type===2?.64:e.crawl?.41:.51,step=ease((u-start)/(1-start));
  const scale=e.boss?1.29:1,top=(e.crawl?.94:e.type===3?1.2:2.07)*scale;
  const pull=Math.sin(Math.PI*step),outside=.94-(low?.19:.48)*rise;
  const back=(outside+.54)*(1-step),side=(style===1?-1:1)*.24*(1-rise);
  const y=altitude(e)-(top+.24)*(1-rise)+(w.ledge+.045)*pull;
  const grip=low?0:ease((rise-.4)/.52)*(1-ease((step-.46)/.54));
  const spread=Math.asin(clamp(((w.half-.045)/scale-.34)/.8,.2,.96));
  return {x:e.x+w.dx*back-w.dz*side,z:e.z+w.dz*back+w.dx*side,y,top,step,pull,rise,
    scale,grip,spread,armAngle:-.95+step*2.03,visible:y+top>floor.floors[w.r]+w.ledge};
}
function inOpening(w,x,y,z){
  const side=(x-w.x)*w.dz-(z-w.z)*w.dx,h=y-floor.floors[w.r];
  return Math.abs(side)<=w.half-.04&&h>=w.ledge+.032&&h<=2.56;
}
// A sight ray and an offset muzzle can pass opposite sides of a jamb.
function frameStop(w,a,b){
  const depth=(w.x-a.x)*w.dx+(w.z-a.z)*w.dz;
  const span=(b.x-a.x)*w.dx+(b.z-a.z)*w.dz;
  if(depth<=0||span<depth)return null;
  const u=depth/span,x=a.x+u*(b.x-a.x),y=a.y+u*(b.y-a.y),z=a.z+u*(b.z-a.z);
  return inOpening(w,x,y,z)?null:{x,y,z,surface:'wood',normal:[-w.dx,0,-w.dz]};
}
// A ray that reaches a guest in the recess ends beyond the walkable wall.
// Clip it to the real opening, then test the full interior up to the frame.
function windowContact(e,origin,dx,dz,slope,range,assist){
  const q=entryPose(e),w=e.entry;
  if(!q.visible)return null;
  const x=q.x-origin.x,z=q.z-origin.z,center=x*dx+z*dz;
  const y=origin.y+slope*center-q.y;
  const forward=e.crawl?.64:e.type===3?.5:.16;
  const reach=forward*ease(y/q.top*1.45);
  const X=x-w.dx*reach,Z=z-w.dz*reach,d=X*dx+Z*dz,h=origin.y+slope*d-q.y;
  if(d<.01||d>=range||h<0||h>q.top)return null;
  let zone=hitZone(e,Math.abs(X*dz-Z*dx),h,assist,d);
  if(!zone&&q.grip>.5){
    // The braced forearms extend well beyond the ordinary torso.
    const side=Math.abs((dx*d-x)*w.dz-(dz*d-z)*w.dx)/q.scale;
    const span=.8*Math.sin(q.spread)*q.grip;
    const along=clamp((side-.34)/span,0,1);
    const armY=1.36-.8*along*Math.cos(q.spread)*Math.cos(q.armAngle+.14);
    if(side>.29&&side<=.4+span&&Math.abs(h/q.scale-armY)<.13)zone='body';
  }
  if(!zone)return null;
  const outward=dx*w.dx+dz*w.dz,front=(w.x-origin.x)*w.dx+(w.z-origin.z)*w.dz;
  if(front<=0)return null;
  const mouth=outward>0?front/outward:Infinity;
  if(mouth<d&&!inOpening(w,origin.x+dx*mouth,origin.y+slope*mouth,origin.z+dz*mouth))return null;
  return {e,d,crit:zone==='head',mouth:Math.min(mouth,d)};
}
// Simulation owns the complete flight. A renderer only samples these positions.
function cornPosition(q,d){
  return {x:q.start.x+q.dx*d,z:q.start.z+q.dz*d,y:q.start.y+q.slope*d-.007*d*d};
}
function burgerPosition(b,u){
  const a=b.start,c=b.landing;
  return {x:a.x+(c.x-a.x)*u,z:a.z+(c.z-a.z)*u,y:a.y+(c.y-a.y)*u+4*b.arc*u*(1-u)};
}
class Match{
  constructor(random=Math.random){
    this.random=random;this.events=[];this.time=0;this.round=0;this.status='play';
    this.player={x:0,z:24.5,yaw:0,pitch:0,hp:100,stamina:1};
    this.recovery=0;this.spent=0;this.bestChain=0;this.chain=0;this.lastKill=-10;
    this.criticals=0;this.trapKills=0;this.repairsTotal=0;this.traps=traps.map(()=>({left:0,cool:0,pulse:0}));
    this.points=500;this.earned=0;this.kills=0;this.repairs=0;this.hits=0;this.shots=0;
    this.open=new Set([7]);this.power=false;this.version=0;
    this.boards=windows.map(()=>3);this.reels=new Set();this.song=false;
    this.burgers=[];this.ghosts=[];this.echoes=[];this.pack=null;this.slots=[inventory(starter),null];this.slot=0;this.perks=new Set();this.lives=0;
    this.calls=new Set();this.encore='idle';this.encoreLeft=0;this.lineBusy=0;this.ringAt=4;
    this.departure=null;this.weatherAt=13;this.weather=null;this.roundAt=0;
    this.boxRoom=3;this.drawsLeft=5+Math.floor(random()*4);this.pity=0;this.offer=null;
    this.enemies=[];this.pickups=[];this.effects={double:0,freeze:0,snow:0,gold:0};this.snowWait=0;
    this.recoil=new Recoil();this.drawId=0;this.drawDuration=0;
    this.projectiles=[];this.motion=0;this.aim=0;this.burstLeft=0;this.stride=0;
    this.cool=0;this.reload=0;this.lastHurt=-10;this.safe=0;this.id=0;this.nextSpawn=0;
    this.countdown=3.5;this.remaining=0;this.exfil=0;this.lastCall=0;this.boarding=0;
    this.repair=0;this.regen=0;this.confirm=null;this.hintWait=0;this.navAt=0;
    this.map=new Int16Array(2*layerSize);this.grid=new Uint8Array(2*layerSize);
    this.rebuild();
  }
  get interlude(){return (this.hounds||this.silent)&&!this.countdown}
  get onAir(){return this.encore==='playing'&&!this.interlude}
  get item(){return this.slots[this.slot]}
  get sightYaw(){return this.player.yaw+this.recoil.yaw}
  get sightPitch(){return clamp(this.player.pitch+this.recoil.pitch,-1.18,1.11)}
  get maxHP(){return this.perks.has(3)?150:100}
  get room(){return roomAt(this.player.x,this.player.z)}
  get mission(){
    if(this.boarding>0)return 'Einsteigen · '+Math.ceil(this.boarding-1e-8)+' s';
    if(this.exfil>0)return 'Durchhalten · '+Math.ceil(this.exfil-1e-8)+' s';
    if(this.canCall())return 'Gondel an der Bergstation rufen';
    if(!this.power)return 'Strom  /  Kinosaal';
    if(this.reels.size<3)return 'Filmrollen  '+this.reels.size+' / 3';
    return !this.song?'Zur Vorführung':'Gondel ab Runde '+Math.max(15,5*(Math.floor(this.round/5)+1));
  }
  get count(){return this.remaining+this.enemies.length}
  event(type,data={}){
    // A full effects queue must not swallow an actual discharge.
    if(this.events.length<200||type==='shot')this.events.push({type,...data});
  }
  say(text){this.event('say',{text})}
  access(g){
    if(g.lock&&!this.power)return 'Strom im Kinosaal einschalten';
    if(g.lock==='return'&&(!this.open.has(g.to)||!this.open.has(g.r)))return 'Rückweg · Beide Räume öffnen';
    return '';
  }
  pass(g){return this.open.has(g.r)&&this.open.has(g.to)&&(!this.access(g))}
  walk(x,z,r=.32,solid=true,y,upper=false){
    if(upper)return this.open.has(4)&&floor.balcony(x,z,r);
    const n=roomAt(x,z);
    if(n<0||!this.open.has(n))return false;
    const g=floor.passage(x,z,r);
    if(g&&(!this.pass(g)||Math.abs((x-g.x)*g.dz-(z-g.z)*g.dx)>g.width/2-r))return false;
    if(!g&&!floor.contains(n,x,z,r))return false;
    if(n===4){
      if(floor.stair(x,z,r)&&(y===undefined||y<=height(z,x,true)))return false;
      if(y!==undefined&&floor.balcony(x,z,0)&&z>=floor.gallery.front&&
         y>=floor.gallery.rise-.23&&y<=floor.gallery.rise)return false;
      if(y!==undefined){
        const {front,back,outer,inner,rise}=floor.gallery,a=Math.abs(x);
        const guard=Math.abs(z-front)<.1&&a<inner||Math.abs(z-back)<.1&&a<outer||
          Math.abs(a-outer)<.09&&z>=front&&z<=back;
        if(guard&&y>rise&&y<=rise+.91)return false;
        if(z>=floor.gallery.foot&&z<front&&Math.min(Math.abs(a-inner),Math.abs(a-outer))<.073&&
           Math.abs(y-height(z,x,true)-.95)<.09)return false;
      }
    }
    if(y===undefined)return floor.free(n,x,z,r,solid,this.boxRoom);
    const h=height(z,x);
    if(n===11&&Math.abs(x-45)<1.56&&z<16.27&&y-h>1.48&&y-h<2.76)return false;
    if(y<=h||g&&y-h>=3.5||!floor.outdoor(n)&&y>=floor.floors[n]+(n===4?7:5))return false;
    return floor.free(n,x,z,r,solid,this.boxRoom,y-h);
  }
  move(p,x,z,path,start=0,end=1){
    // Track the corner as well as the endpoint. During a slide the blocked
    // component stops at the wall, the tangential component keeps its speed.
    const steps=path?Math.max(1,Math.ceil(Math.hypot(x,z)/.12)):1;
    if(path)path.push(point(p,start));
    for(let i=0;i<steps;i++){
      if(x||z)this.movePart(p,x/steps,z/steps,path,start+(end-start)*i/steps,(end-start)/steps);
      if(path)path.push(point(p,start+(end-start)*(i+1)/steps));
    }
  }
  movePart(p,x,z,path,start,duration){
    const advance=(dx,dz,probe=false)=>{
      const X=p.x+dx,Z=p.z+dz,upper=floor.nextLayer(p,X,Z);
      if(!this.walk(X,Z,.32,true,undefined,upper))return false;
      if(!probe){p.x=X;p.z=Z;p.upper=upper}
      return true;
    };
    if(advance(x,z))return;
    if(path){
      let lo=0,hi=1;
      for(let i=0;i<12;i++){
        const mid=(lo+hi)/2;
        if(advance(x*mid,z*mid,true))lo=mid;else hi=mid;
      }
      if(lo){
        advance(x*lo,z*lo);path.push(point(p,start+duration*lo));
        x*=1-lo;z*=1-lo;
      }
    }
    // Slide along the tangent of a sloped perimeter, even for axis-aligned input.
    const walls=floor.walls[roomAt(p.x,p.z)]||[];
    for(const w of walls){
      if(!w.tx||!w.tz)continue;
      const dx=p.x+x-w.x,dz=p.z+z-w.z,t=dx*w.tx+dz*w.tz;
      if(t<0||t>w.len||Math.abs(dx*w.tz-dz*w.tx)>.32)continue;
      const along=x*w.tx+z*w.tz;
      if(advance(along*w.tx,along*w.tz))return;
    }
    if(x&&advance(x,0)&&path)return;
    if(z)advance(0,z);
  }
  clear(a,b,solid=false){
    const steps=Math.max(1,Math.ceil(dist(a,b)/.25));
    const sample={z:a.z,upper:!!a.upper};
    for(let i=1;i<=steps;i++){
      const x=a.x+(b.x-a.x)*i/steps,z=a.z+(b.z-a.z)*i/steps;
      sample.upper=floor.nextLayer(sample,x,z);sample.z=z;
      if(i<steps&&!this.walk(x,z,solid?.27:.035,solid,undefined,sample.upper))return false;
    }
    return sample.upper===!!b.upper;
  }
  rebuild(){
    this.version++;this.navAt=0;
    for(let i=0;i<this.grid.length;i++){const p=gridPos(i);this.grid[i]=+this.walk(p.x,p.z,.36,true,undefined,p.upper)}
    this.navigate();
  }
  navigate(){
    const p=this.player,q=[];this.map.fill(-1);
    let start=cell(p.x,p.z,p.upper);
    if(!this.grid[start]){
      for(const d of [1,-1,stride,-stride,stride-1,1-stride,stride+1,-stride-1])if(this.grid[start+d]){start+=d;break}
    }
    this.map[start]=0;q.push(start);
    for(let k=0;k<q.length;k++){
      const i=q[k];
      const node=gridPos(i),adjacent=[i+1,i-1,i+stride,i-stride];
      if(node.z===Math.floor(floor.gallery.foot)&&!node.upper)adjacent.push(i+stride+layerSize);
      if(node.z===Math.ceil(floor.gallery.foot)&&node.upper)adjacent.push(i-stride-layerSize);
      for(const j of adjacent)if(this.grid[j]&&this.map[j]<0){
        this.map[j]=this.map[i]+1;q.push(j);
      }
    }
  }
  goal(e){
    const p=this.player;
    if(dist(e,p)<7&&this.clear(e,p,true))return p;
    const i=cell(e.x,e.z,e.upper);let best=1e6,goal=p;
    const neighbours=[i,i-1,i+1,i+stride,i-stride,i-stride-1,i+stride+1,i+stride-1,i-stride+1];
    if(Math.abs(e.z-floor.gallery.foot)<1.1)neighbours.push(e.upper?i-stride-layerSize:i+stride+layerSize);
    for(const j of neighbours){
      if(this.map[j]<0||!this.grid[j])continue;
      const g=gridPos(j),v=this.map[j]+dist(e,g)*.39;
      if(v<best&&this.clear(e,g,true)){best=v;goal=g}
    }
    return goal;
  }
  closest(){
    if(this.player.upper)return null;
    const p=this.player;let best=3.15,obj=null;
    for(const s of all){
      if(!this.open.has(s.r)||s.kind==='door'&&this.pass(s)||s.kind==='box'&&s.r!==this.boxRoom||
        s.kind==='reel'&&this.reels.has(s.id)||s.kind==='window'&&this.boards[s.id]===3)continue;
      const d=dist(p,s);
      if(d>3.05||s.r!==this.room&&!this.clear(p,s))continue;
      const reach=s.kind==='cable'?1.35:.86;
      if(d>1.3&&!this.clear(p,{x:s.x+Math.sin(s.face)*reach,z:s.z+Math.cos(s.face)*reach}))continue;
      const dot=((s.x-p.x)*Math.sin(p.yaw)-(s.z-p.z)*Math.cos(p.yaw))/Math.max(.01,d);
      if(dot<.35&&d>1.25)continue;
      const score=d-dot*.85;
      if(score<best){best=score;obj=s}
    }
    return obj;
  }
  describe(s){
    if(!s)return null;
    const {id,kind}=s,have=this.slots.find(g=>g?.id===id);
    let cost=0,title='',locked='',take=null,swap=false;
    const busy=this.pack?.item===this.item;
    switch(kind){
      case 'door':title=rooms[s.to]+' öffnen';cost=costs[s.to];locked=this.access(s);break;
      case 'power':title='Strom einschalten';if(this.power)locked='Strom ist an';break;
      case 'window':title='Bretter anbringen · halten';break;
      case 'perk':title=perks[id][0]+' · '+perks[id][2];cost=perks[id][1];
        if(this.perks.has(id))locked='Schon aktiv';
        else if(id===0&&this.lives>=3)locked='Katzenleben aufgebraucht';
        else if(id&&!this.power)locked='Kein Strom';
        else if(this.perks.size===4)locked='Vier Plätze belegt';break;
      case 'wall':
        if(have){
          title=gear[id].name+' · im Besitz · Munition '+have.ammo+' / '+have.reserve;cost=gear[id].refill;
          if(have.full)locked='Vorrat voll';
        }else{take=id;title=gear[id].name+' kaufen · '+gear[id].model;cost=gear[id].cost}
        break;
      case 'refill':cost=this.item.id===starter?0:counterPrice;title='Vorrat · '+gear[this.item.id].name;
        if(this.item.full)locked='Vorrat voll';break;
      case 'upgrade':{
        const n=this.item.level;
        title=pressPreview(this.item);
        cost=upgradePrices[n]||0;
        if(!this.power)locked='Strom im Kinosaal einschalten';
        else if(this.pack)locked='Pack-a-Punch läuft · '+Math.ceil(this.pack.left)+' s';
        else if(n>=upgradePrices.length)locked='Maximalstufe · '+displayName(this.item);
        break;
      }
      case 'box':
        if(this.offer){
          if(this.offer.wait>0)locked='Die Filmrolle läuft …';
          else{take=this.offer.id;title=gear[take].name+' nehmen · '+Math.ceil(this.offer.ttl)+' s'}
        }else{cost=boxPrice;title='Waffenbox öffnen'}break;
      case 'phone':
        title='Hörer abnehmen · Apparat 0'+(id+1);
        if(this.calls.has(id))locked=this.lineBusy>0?'Am Apparat …':'Leitung tot';
        else if(this.lineBusy>0)locked='Leitung besetzt';
        break;
      case 'reel':title='Filmrolle einsammeln';break;
      case 'music':title='Geheimvorstellung starten';
        if(this.song)locked='Vorstellung läuft bereits';
        else if(this.reels.size<3)locked='Filmrollen · '+this.reels.size+' / 3';break;
      case 'trap':{
        const a=this.traps[id],spec=traps[id];
        title=spec.name+' · '+spec.duration+' s';cost=spec.price;
        if(!this.power)locked='Strom im Kinosaal einschalten';
        else if(a.left>0)locked=spec.name+' aktiv · '+Math.ceil(a.left)+' s';
        else if(a.cool>0)locked=spec.name+' lädt · '+Math.ceil(a.cool)+' s';
        break;
      }
      case 'snow':title='Schneemaschine';cost=500;if(this.snowWait>0)locked='Lädt · '+Math.ceil(this.snowWait)+' s';break;
      case 'cable':title='Letzte Gondel rufen';
        if(this.boarding>0)title='Einsteigen und entkommen';
        else if(this.exfil>0)locked='Gondel kommt in '+Math.ceil(this.exfil-1e-8)+' s';
        else if(!this.canCall())locked='Abfahrt nach Runde '+Math.max(15,(Math.floor(this.round/5)+1)*5);
        break;
    }
    if(take!==null&&!this.slots.some(a=>a?.id===take)&&this.slots.every(Boolean)){
      swap=true;title=(this.confirm?.target===s&&this.confirm.until>this.time?'Bestätigen · ':'Tauschen · ')+gear[this.item.id].name+' → '+gear[take].name+(kind==='box'?' · '+Math.ceil(this.offer.ttl)+' s':'');
    }
    if((busy&&(swap||kind==='refill'))||(kind==='wall'&&have&&this.pack?.item===have))locked='Platz im Automaten · bitte warten';
    return {title,cost,locked,take,swap};
  }
  canCall(){return this.round>=15&&this.round%5===0&&this.countdown>0&&this.lastCall!==this.round}
  give(id){
    breakRun(this.item);
    const free=this.slots.indexOf(null);
    if(free>=0)this.slot=free;
    this.blockTrigger=this.heldFire;this.burstLeft=0;this.slots[this.slot]=inventory(id);this.reload=0;this.beginDraw(.18);
  }
  restock(a){
    a.ammo=a.cap;a.reserve=a.stock;
    if(a===this.item)this.reload=0;
  }
  boxPool(){return gear.filter(w=>w.source==='box'&&w.id!==this.lastOffer&&!this.slots.some(a=>a?.id===w.id))}
  draw(){
    const pool=this.boxPool();
    const rare=pool.filter(w=>w.rare);
    const roll=this.random();
    const options=roll<.16||this.pity>=5?rare:pool.filter(w=>!w.rare);
    const chosen=options[Math.floor(this.random()*options.length)],id=chosen.id;
    this.pity=chosen.rare?0:this.pity+1;this.drawsLeft--;
    this.lastOffer=id;
    // Run backwards through the eligible reel, without consuming match RNG.
    const reel=pool.map(g=>g.id),offset=reel.indexOf(id);
    this.offer={id,wait:3,ttl:10,pool:reel.map((_,i)=>reel[(offset+reel.length-1-i)%reel.length])};
  }
  closeBox(){
    this.offer=null;this.confirm=null;
    if(this.drawsLeft>0)return;
    const choices=[0,3,5].filter(n=>this.open.has(n)&&n!==this.boxRoom);
    if(choices.length){
      this.departure={room:this.boxRoom,start:this.time};
      this.event('tedBox',{room:this.boxRoom});
      this.boxRoom=choices[Math.floor(this.random()*choices.length)];
      this.rebuild();
    }
    this.drawsLeft=5+Math.floor(this.random()*4);
  }
  use(){
    if(this.recovery||this.status!=='play')return;
    const s=this.closest();if(!s){this.say('Näher herangehen und ansehen');return}
    const d=this.describe(s);
    if(d.locked){this.say(d.locked);return}
    if(this.points<d.cost){this.say('Es fehlen '+(d.cost-this.points)+' Punkte');return}
    if(s.kind==='window')return;
    if(d.swap&&(this.confirm?.target!==s||this.confirm.until<this.time)){
      this.confirm={target:s,until:this.time+3};this.say('Noch einmal drücken zum Tauschen');return;
    }
    this.confirm=null;this.points-=d.cost;this.spent+=d.cost;
    if(d.cost)this.event('score',{value:-d.cost,label:''});
    if(d.take!==null){
      const owned=this.slots.find(a=>a?.id===d.take);
      if(owned)this.restock(owned);else this.give(d.take);
    }
    const {id,kind}=s;
    switch(kind){
      case 'door':this.open.add(s.to);this.rebuild();this.say(rooms[s.to]+' geöffnet');break;
      case 'power':this.powerAt=this.time;this.power=true;this.rebuild();this.say('Strom an · Mittelportal geöffnet');break;
      case 'wall':this.restock(this.slots.find(w=>w?.id===id));break;
      case 'refill':this.restock(this.item);break;
      case 'box':if(this.offer)this.closeBox();else this.draw();break;
      case 'perk':this.lastDrink={at:this.time,id};this.perks.add(id);if(id===3)this.player.hp=this.maxHP;this.say(perks[id][0]+' aktiv');break;
      case 'upgrade':
        breakRun(this.item);this.burstLeft=this.reload=0;this.inspection=null;this.blockTrigger=true;
        this.pack={item:this.item,left:cycleTime,slot:this.slot,next:this.item.level+1};
        break;
      case 'phone':
        this.calls.add(id);this.lineBusy=7;
        this.say('Nebenstelle 0'+(id+1)+' · Verbunden');
        if(this.calls.size===3)this.encore='pending';
        break;
      case 'reel':this.reels.add(id);this.version++;this.say(this.reels.size===3?'Alle Rollen · Zur Vorführung!':'Filmrolle gefunden · '+this.reels.size+' / 3');break;
      case 'music':this.song=true;this.say('Die geheime Vorstellung beginnt');break;
      case 'trap':{
        const {duration,delay}=traps[id];
        this.traps[id]={left:duration,cool:duration+delay,pulse:0};
        break;
      }
      case 'snow':this.effects.snow=8;this.snowWait=45;break;
      case 'cable':
        if(this.boarding>0){this.finish('escaped');return}
        this.lastCall=this.round;this.exfil=45;this.countdown=0;this.nextSpawn=.5;this.say('Durchhalten! Noch 45 Sekunden');break;
    }
    this.event('buy',{kind,id,source:s,received:d.take!==null,weapon:d.take});
  }
  pointsFor(n,label=''){
    const score=n*(this.effects.double>0?2:1);
    this.points+=score;this.earned+=score;
    this.event('score',{value:score,label});return score;
  }
  beginDraw(duration){
    this.recoil.clear();
    this.cool=this.drawDuration=duration;this.drawAt=this.time;this.drawId++;
  }
  get drawLeft(){
    return this.drawDuration?clamp(1-(this.time-this.drawAt)/this.drawDuration,0,1):0;
  }
  change(i=1-this.slot){
    if(this.recovery||!this.slots[i]||i===this.slot)return;
    const interrupted=this.reload>0;
    breakRun(this.item);this.blockTrigger=this.heldFire;this.slot=i;this.reload=0;this.burstLeft=0;
    this.beginDraw((this.perks.has(4)?.1:.24)*(gear[this.item.id].family===4?1.55:1));
    this.confirm=null;this.event('switch',{id:this.item.id,interrupted,duration:this.drawDuration});
  }
  fill(){
    const a=this.item;
    if(this.recovery||this.pack?.item===a||this.reload||!a.reserve||a.ammo>=a.cap)return;
    breakRun(a);this.burstLeft=0;this.reload=this.reloadDuration=this.perks.has(4)?gear[a.id].load*.65/1.15:gear[a.id].load;
    this.reloadEmpty=!a.ammo;this.loadStep=0;
    this.loadPlan=reloadPlan(a,this.time,this.reloadDuration);
    this.event('reload',{duration:this.reload,id:a.id});
  }
  startRound(){
    this.roundAt=this.time;this.round++;this.repairs=0;this.countdown=0;this.remaining=Math.min(72,3*this.round+3);
    this.nextSpawn=.2;this.premiere=this.round%10===0;this.hounds=!this.premiere&&this.round%5===0;
    this.silent=!this.premiere&&!this.hounds&&this.round%6===0;
    if(this.hounds){
      this.remaining=Math.min(28,5+this.round);
      this.weather={start:this.time,storm:true};this.weatherAt=this.time+5;
      this.event('storm');
    }
    this.event('round',{n:this.round});
  }
  spawn(){
    const p=this.player;
    let choices=windows.filter(s=>this.open.has(s.r)&&dist(s,p)>5&&!this.enemies.some(e=>e.entry===s&&e.inside===false));
    if(!choices.length)return false;
    choices.sort((a,b)=>dist(p,a)-dist(p,b));
    // Prefer a blind flank among the same five nearby entrances. No reroll:
    // a watched room must still advance and loot keeps its random stream.
    choices=choices.slice(0,5);
    const unseen=choices.filter(w=>{
      const d=dist(p,w),ahead=(w.x-p.x)*Math.sin(p.yaw)-(w.z-p.z)*Math.cos(p.yaw);
      return ahead<d*.48||!this.clear(p,w);
    });
    const pool=unseen.length?unseen:choices;
    const gate=pool[Math.floor(this.random()*pool.length)];
    const boss=this.premiere&&this.remaining===Math.min(72,3*this.round+3)&&!this.exfil&&!this.boarding;
    const v=this.random(),type=this.hounds?3:boss?(this.round/10-1)%3:this.round>=5&&v<.2?2:this.round>=3&&v<.53?1:0;
    const hp=(45+this.round*7+Math.min(15,this.round)*2)*(boss?4:1)*(type===2?.83:1);
    const e={id:++this.id,type,boss,hp,max:hp,x:gate.x-gate.dx*.54,z:gate.z-gate.dz*.54,entry:gate,
      angle:gate.face,inside:false,stage:'entry',timer:1.05,crossing:0,hit:0,slow:0,charge:0,rest:2+this.random()*2,
      speed:([1.03,1.42,1.62,2.45][type]+Math.min(1.33,this.round*.066))*(boss?.88:1),walk:0,stuck:0};
    // Use the existing spawn sequence so the variant never changes draw odds.
    e.crawl=!boss&&type<2&&this.round>=3&&e.id%7===0;
    e.variant=(e.id+this.round)%3;e.gait=e.id%3;e.entryStyle=(gate.id+e.id)%3;
    e.speed*=.93+((e.id*37)%15)*.01;
    if(e.crawl)e.speed*=.72;
    this.enemies.push(e);
    if(this.remaining>0)this.remaining--;
    this.event('arrive',{typeId:type,boss,source:e});
    return true;
  }
  hurt(elapsed=0,dt=0){
    // safe still refers to the start of the tick until all contacts are tested.
    if(this.recovery||this.safe>elapsed+1e-10||this.status!=='play')return;
    this.lastHurt=this.time-dt+elapsed;this.safe=.8+elapsed;this.player.hp=Math.max(0,this.player.hp-25);this.event('hurt');
    if(!this.player.hp){
      if(this.perks.delete(0)){
        this.stopAttacks();
        this.lives++;breakRun(this.item);this.recoil.clear();this.recovery=revivalTime;this.burstLeft=this.reload=this.repair=0;
        this.confirm=this.inspection=null;this.running=this.focus=false;
        this.event('fallen');
      }else this.finish('lost');
    }
  }
  stopAttacks(){
    for(const e of this.enemies)if(e.stage==='wind'||e.stage==='dash')recover(e,1.25);
  }
  finish(status){if(this.status==='play'){this.stopAttacks();this.status=status;this.event('end',{status})}}
  // Only a tagged low seat can be crossed. Sample the entire landing lane
  // inside this room, so a door, railing or occupied fixture still blocks it.
  tryVault(e){
    const p=this.player,r=roomAt(e.x,e.z),d=dist(e,p);
    if(e.upper||p.upper||e.crawl||e.boss||e.type===3||d<1.7||d>5.5||
       this.room!==r||e.rest>0||e.stage!=='walk')return false;
    const dx=(p.x-e.x)/d,dz=(p.z-e.z)/d;
    let seat;
    for(let i=1;i<=Math.min(30,Math.floor(d*10));i++){
      const x=e.x+dx*i*.1,z=e.z+dz*i*.1;
      if(!floor.contains(r,x,z,.32)||r===4&&floor.stair(x,z,.32))return false;
      const hit=floor.blocker(r,x,z,.32,true,this.boxRoom);
      if(hit){
        if(hit.kind!=='seats'||(seat&&hit!==seat)||(!seat&&i>6))return false;
        seat=hit;
      }else if(seat){
        if(!this.walk(x,z,.38)||this.enemies.some(q=>q!==e&&dist(q,{x,z})<.67))continue;
        e.angle=Math.atan2(dx,dz);
        e.vault={x:e.x,z:e.z,toX:x,toZ:z,duration:.74,lift:1.22};
        e.stage='vault';e.timer=.74;
        return true;
      }
    }
    return false;
  }
  dash(e,start,span,playerPath,diverted){
    const action=e.attack??={travel:0};
    if(action.hit||!span)return null;
    const path=[],end=start+span;
    this.move(e,Math.sin(e.angle)*dashSpeed*span,Math.cos(e.angle)*dashSpeed*span,path,start,end);
    const hit=diverted?null:firstContact(path,playerPath,(a,b)=>this.clear(a,b,true));
    if(hit!==null){
      action.hit=true;
      const contact=atTime(path,hit);
      e.x=contact.x;e.z=contact.z;e.upper=contact.upper;
    }
    const stop=hit??end;
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i].t>stop?e:path[i];
      const step=dist(a,b),before=action.travel;
      action.travel+=step;
      if(e.type===2){
        e.walk+=step*Math.PI/sprintStep;
        const foot=Math.max(0,Math.floor((before-sprintFirst+1e-9)/sprintStep)+1);
        const mark=sprintFirst+foot*sprintStep;
        if(step&&mark<=action.travel+1e-9)this.event('sprintStep',{source:between(a,b,clamp((mark-before)/step,0,1)),foot});
      }
      if(path[i].t>=stop)break;
    }
    return hit;
  }
  stepEnemy(e,dt,playerPath,elapsed=0){
    if(this.effects.freeze>0||this.projected(e)||elapsed>=dt||e.hp<=0)return;
    const tick=dt;
    dt-=elapsed;
    e.hit=Math.max(0,e.hit-dt);e.slow=Math.max(0,e.slow-dt);
    settle(e,dt);
    e.rest-=dt;
    if(!e.inside||e.vault)e.timer-=dt;
    if(!e.inside){
      const boarded=this.boards[e.entry.id],before=e.crossing;
      // Finish withdrawing even when the new board breaks in the very next
      // step. Rejoin the new .86 s approach instead of snapping to the sill.
      const target=boarded?0:clamp(1-e.timer/(e.atFrame?.86:1.05),0,1);
      e.crossing=Math.max(target,before-3*dt);
      if(!e.atFrame&&before<.53&&e.crossing>=.53)this.event('knock',{source:e,frame:true});
      if(e.timer<=0){
        if(boarded){
          e.atFrame=true;
          // REX_BOARD_FEEDBACK — identify the lost board at impact, before
          // another simulation step can repair or restore the whole window.
          const board=--this.boards[e.entry.id];
          if(!board)this.event('breach',{source:e});
          this.event('knock',{source:e,board});e.timer=.86;
        }else{
          e.inside=true;e.stage='walk';e.timer=0;
          const w=e.entry,x=w.x-w.dx*1.48,z=w.z-w.dz*1.48;
          if(!e.crawl&&this.walk(x,z)&&this.clear(e,{x,z},true)){
            e.stage='vault';e.timer=e.type===3?.44:.59;
            e.vault={x:e.x,z:e.z,toX:x,toZ:z,duration:e.timer,lift:e.type===3?.44:.36};
          }
        }
      }
      return;
    }
    if(e.vault){
      const v=e.vault,u=e.stage==='vault'?1-clamp(e.timer/v.duration,0,1):v.progress||0,travel=u*u*(3-2*u);
      v.progress=u;
      e.x=v.x+(v.toX-v.x)*travel;e.z=v.z+(v.toZ-v.z)*travel;
      e.lift=Math.sin(Math.PI*u)*v.lift;
      if(e.timer<=0||e.stage!=='vault'){
        const land=e.stage==='vault'||travel>.5;
        e.x=land?v.toX:v.x;e.z=land?v.toZ:v.z;
        e.vault=null;e.lift=0;e.rest=1.1;
        if(e.stage==='vault'){e.stage='walk';e.timer=0}
      }
      return;
    }
    if((e.cat>0||e.push)&&(e.stage==='wind'||e.stage==='dash'))recover(e,.32);
    if(e.cat>0){
      e.cat=Math.max(0,e.cat-dt);e.timer=0;e.rest=1;
      const a=this.time*1.6+e.id*3.2;
      this.move(e,Math.sin(a)*dt*.82,Math.cos(a)*dt*.82);e.angle=a;e.walk+=dt*4;return;
    }
    if(e.push){
      const q=e.push,delta=Math.min(dt,q.ttl);q.ttl-=delta;
      if(e.stage==='rest')e.timer=Math.max(0,e.timer-delta);
      const speed=(e.boss?4:15)*q.ttl/.32*(q.strength||1);
      this.move(e,q.dx*speed*delta,q.dz*speed*delta);
      if(q.ttl<=0)e.push=null;
      return;
    }
    const snack=this.burgers.find(b=>b.landed&&dist(b,e)<(b.level===3?12:b.level===2?10:8)&&this.clear(e,b,true));
    // A phase consumes only its own share of this tick. The warning locks
    // the direction at its left boundary, including when the player moves.
    while(dt>1e-10){
      if(e.stage==='rest'){
        const used=Math.min(dt,Math.max(0,e.timer));
        dt-=used;elapsed+=used;e.timer-=used;
        if(e.timer>1e-10)return;
        e.stage='walk';e.settle=null;e.windAngle=null;
        if(dt<=1e-10)return;
      }
      if(e.stage!=='wind'&&e.stage!=='dash'){
        const target=playerPath?atTime(playerPath,elapsed):this.player,d=dist(target,e);
        const fast=e.type>=2;
        const inRange=d<1.38||(fast&&e.rest<0&&d<7);
        if(snack||!inRange||!this.clear(e,target,true))break;
        if(fast&&this.enemies.filter(x=>x.type>=2&&(x.stage==='dash'||x.stage==='wind')).length>=2)break;
        e.windAngle=e.angle;e.angle=Math.atan2(target.x-e.x,target.z-e.z);
        e.stage='wind';e.timer=warningTime(e);e.settle=null;
        if(fast){e.attack={travel:0};this.event('sprint',{source:e})}
      }
      if(e.stage==='wind'){
        const used=Math.min(dt,Math.max(0,e.timer));
        dt-=used;elapsed+=used;e.timer-=used;
        if(e.timer>1e-10)return;
        if(e.type<2){
          const target=playerPath?atTime(playerPath,elapsed):this.player;
          recover(e,.72);
          if(!snack&&dist(e,target)<2&&this.clear(e,target,true))this.hurt(elapsed,tick);
          if(this.recovery||this.status!=='play')return;
          continue;
        }
        e.stage='dash';e.timer=dashTime;
      }
      const span=Math.min(dt,Math.max(0,e.timer));
      const hit=this.dash(e,elapsed,span,playerPath||[this.player],snack);
      const used=hit!==null&&e.type===2?hit-elapsed:span;
      e.timer-=used;elapsed+=used;dt-=used;
      if(hit!==null){
        this.hurt(hit,tick);
        if(this.recovery||this.status!=='play')return;
      }
      if(e.timer>1e-10&&!(hit!==null&&e.type===2))return;
      recover(e,1.25,true);e.rest=4-dt;
      settle(e,dt);
      if(e.type===3)this.event('land',{source:{...point(e,elapsed),angle:e.angle}});
    }
    if(dt<=1e-10)return;
    const p=this.player,d=dist(p,e),visible=!snack&&d<7&&this.clear(e,p,true);
    if(!visible&&!snack&&this.tryVault(e))return;
    let target=this.goal(e);
    if(this.lure&&dist(this.lure,e)<6&&this.clear(e,this.lure,true))target=this.lure;
    if(snack){
      target=snack;
      if(dist(e,snack)<.7){e.angle=Math.atan2(snack.x-e.x,snack.z-e.z);return}
    }
    if(e.type===1&&visible&&d>2.6){
      const a=Math.atan2(p.z-e.z,p.x-e.x),sign=e.id%2?1:-1;
      const side={x:p.x+Math.sin(a)*sign*1.5,z:p.z-Math.cos(a)*sign*1.5,upper:p.upper};
      if(this.walk(side.x,side.z,.32,true,undefined,side.upper)&&this.clear(e,side,true))target=side;
    }
    const a=Math.atan2(target.x-e.x,target.z-e.z);
    let vx=Math.sin(a),vz=Math.cos(a);
    // Blend headings a little in open space. Use the navigation field at
    // doorways so a neighbour behind a wall never pulls a guest sideways.
    const flock=visible&&d>2.3&&!snack;
    let nx=0,nz=0,peers=0;
    for(const other of this.enemies){
      if(e===other)continue;
      const gap=dist(other,e);
      if(!!e.upper!==!!other.upper)continue;
      if(gap>.01&&gap<.93){
        const push=(.93-gap)*1.53/gap;vx+=(e.x-other.x)*push;vz+=(e.z-other.z)*push;
      }else if(flock&&gap<2.1&&other.inside&&other.stage==='walk'&&this.clear(e,other,true)){
        nx+=Math.sin(other.angle);nz+=Math.cos(other.angle);peers++;
      }
    }
    if(peers){vx+=nx*.12/peers;vz+=nz*.12/peers}
    const heading=Math.atan2(vx,vz)-e.angle;
    e.angle+=Math.atan2(Math.sin(heading),Math.cos(heading))*(1-Math.exp(-dt*10));
    const stride=e.crawl?1+.33*Math.sin(e.walk*1.7):e.type===3?1:1+[.045,.18,.105][e.gait]*Math.sin(e.walk+e.id);
    const step=dt*e.speed*stride*(e.slow>0||this.effects.snow>0?.32:1);
    const x=e.x,z=e.z;this.move(e,vx*step,vz*step);e.walk+=Math.hypot(e.x-x,e.z-z)*3.8;
    e.stuck=Math.hypot(e.x-x,e.z-z)<step*.12?e.stuck+dt:0;
    if(e.stuck>1){
      const nudge=Math.min(.25,.29/Math.max(.01,dist(e,target)));
      this.move(e,(target.x-e.x)*nudge,(target.z-e.z)*nudge);e.stuck=0;
    }
  }
  magicPoint(target,range){
    const p=this.player;
    if(target)return {x:target.x,z:target.z,upper:target.upper};
    const point={x:p.x,z:p.z,upper:p.upper};
    for(let i=1;i<=range*4;i++){
      const x=p.x+Math.sin(this.sightYaw)*i/4,z=p.z-Math.cos(this.sightYaw)*i/4;
      const upper=floor.nextLayer(point,x,z);
      if(!this.walk(x,z,.32,true,undefined,upper))break;
      point.x=x;point.z=z;point.upper=upper;
    }
    return point;
  }
  nearby(origin,radius){
    return this.enemies.filter(e=>e.inside&&dist(e,origin)<radius&&this.clear(origin,e))
      .sort((a,b)=>dist(a,origin)-dist(b,origin));
  }
  // Wonder effects live in the simulation. Pausing also stops their timers.
  cast(id,level,first,damage,shot){
    const origin=this.magicPoint(first,7),p=this.player;
    let affected=false;
    if(id===13||id===14)shot.castAt={...origin,y:altitude(origin)+1.03};
    if(id===14){
      for(const e of this.nearby(origin,2.9+level*.56).slice(0,4+level)){
        recover(e,0);e.cat=e.boss?1.2:level===3?8:3.5+level*.85;e.stage='walk';e.rest=2;
        this.damage(e,damage*.45);affected=true;
      }
    }else if(id===15||id===13){
      const at=id===15?p:origin,radius=id===15?gear[id].levels[level].reach:3.8+level*.55;
      this.event('pulse',{x:at.x,z:at.z,upper:at.upper,id,level,radius});
      for(const e of this.nearby(at,radius)){
        recover(e,e.boss?.34:id===13&&level===3?2.3:.94+level*.17);
        if(id===15){
          const d=Math.max(.01,dist(e,p));
          e.push={dx:(e.x-p.x)/d,dz:(e.z-p.z)/d,ttl:.32,strength:level===3?1.5:1};
        }
        // The bell's direct target already receives its own scored hit below.
        if(id!==13||e!==first){this.damage(e,damage*(id===15?1:.54));affected=true}
      }
    }else if(id===16){
      const b=this.throwBurger(shot,origin,damage,level);
      this.burgers.push(b);this.event('snack',{burger:b});
    }else if(id===17){
      const d=Math.sin(this.sightYaw),c=Math.cos(this.sightYaw);
      const x=p.x+c*1.25+d*1.5,z=p.z+d*1.25-c*1.5;
      const pos=this.walk(x,z,.32,true,undefined,p.upper)&&this.clear(p,{x,z,upper:p.upper},true)?{x,z,upper:p.upper}:this.magicPoint(null,1);
      if(this.ghosts.length>=(level>=2?2:1))this.ghosts.shift();
      this.ghosts.push({...pos,ttl:level===3?11:5+level,age:0,next:.18,angle:Math.PI-this.sightYaw,level,damage,shot});
    }
    return affected;
  }
  throwBurger(shot,target,damage,level){
    const start=shot.muzzle,landing={...target};
    const b={...start,start,landing,age:0,flight:.32,landed:false,ttl:3.35+level*.24,damage,level,shot};
    // Test the whole arc, including the descent over the gallery and stairs.
    // Shorten a blocked throw to the last safe floor and recheck its new arc.
    for(let attempt=0;attempt<6;attempt++){
      landing.y=altitude(landing)+.215;
      const distance=dist(start,landing);
      b.arc=Math.min(.78,distance*.19);
      const steps=Math.ceil((distance+Math.abs(start.y-landing.y)+2*b.arc)/.06);
      let safe=this.player,blocked=false;
      for(let i=1;i<=steps;i++){
        const at=burgerPosition(b,i/steps),{x,y,z}=at;
        const upper=floor.balcony(x,z,0)&&y>height(z,x,true);
        if(!this.walk(x,z,.16,false,y)||!this.walk(x,z,.16,false,y+.16)||!this.walk(x,z,.16,false,y-.16)){
          blocked=true;break;
        }
        if(this.walk(x,z,.29,true,undefined,upper))safe={x,z,upper};
      }
      if(!blocked)return b;
      const {x,z,upper}=attempt===4?this.player:safe;
      Object.assign(landing,{x,z,upper});
    }
    // A muzzle touching low cover may have no room for the burger itself.
    // In that case drop the snack on the firing side of the obstruction.
    Object.assign(landing,{x:this.player.x,z:this.player.z,y:altitude(this.player)+.215,upper:this.player.upper});
    b.arc=0;
    return b;
  }
  tickMagic(dt){
    for(const b of this.burgers){
      b.age+=dt;
      if(!b.landed){
        b.landed=b.age>=b.flight-1e-9;
        Object.assign(b,b.landed?b.landing:burgerPosition(b,b.age/b.flight));
      }
      if(b.age<b.ttl-1e-9)continue;
      this.event('pulse',{id:16,serial:b.shot.serial,level:b.level,x:b.x,y:b.y,z:b.z,upper:b.upper,radius:4.4});
      b.done=true;
      for(const e of this.nearby(b,4.4)){this.damage(e,b.damage*1.92);this.confirmHit(b.shot,false,e.hp<=0)}
    }
    this.burgers=this.burgers.filter(b=>!b.done);
    for(const g of this.ghosts){
      g.age+=dt;
      if(g.age>=g.ttl||g.age<g.next)continue;
      const enemy=this.nearby(g,gear[17].levels[g.level].reach)[0];g.next=g.age+(enemy?.71:.16);
      if(!enemy)continue;
      g.angle=Math.atan2(enemy.x-g.x,enemy.z-g.z);
      this.event('arc',{id:17,level:g.level,source:g,target:enemy});
      this.damage(enemy,g.damage*.76);this.confirmHit(g.shot,false,enemy.hp<=0);
    }
    this.ghosts=this.ghosts.filter(g=>g.age<g.ttl);
    for(const mark of this.echoes){
      if((mark.wait-=dt)<=0&&mark.enemy.hp>0&&this.enemies.includes(mark.enemy)){
        // The echo follows the original contact on a moving guest. Freeze it
        // before damage or a later substep moves the target again.
        const e=mark.enemy,offset=mark.offset;
        const echo={x:e.x+offset.x,y:altitude(e)+offset.y,z:e.z+offset.z};
        this.event('arc',{id:mark.id??9,level:mark.level,source:mark.origin,target:e,echo});
        this.damage(mark.enemy,mark.amount);
      }
    }
    this.echoes=this.echoes.filter(mark=>mark.wait>0);
  }
  get spread(){
    const a=this.item,g=gear[a.id],aim=1-this.aim*(1-g.focus);
    const extra=Math.min(g.max-g.base,g.move*this.motion+(a.bloom||0));
    if(g.reticle==='ring'){
      const follow=a.id===27&&a.level===3&&this.burstLeft;
      return (g.base+extra)*.8*aim*(follow?.65:1);
    }
    const steady=a.id===18&&a.level===3&&this.time-(a.firedAt??-1)>.52;
    const accuracy=a.id===23&&this.time-a.firedAt<.85?1-.1*(a.streak||0):1;
    return (g.base+1.4*extra)*aim*(steady?.57:1)*accuracy;
  }
  // A shot owns the feedback, even when it arrives after switching slots.
  confirmHit(shot,crit=false,lethal=false){
    if(shot.confirmed)return;
    shot.confirmed=true;this.hits++;
    this.event('impact',{id:shot.id,serial:shot.serial,at:this.time,crit,lethal});
  }
  surface(x,y,z){
    const r=roomAt(x,z),h=y-height(z,x);
    if(r<0)return null;
    if(floor.passage(x,z,.065))return 'metal';
    if(r===11&&Math.abs(x-45)<1.56&&z<16.31&&h>1.48&&h<2.76)return 'glass';
    const o=floor.blocker(r,x,z,.04,false,this.boxRoom,h);
    if(o){
      if(o.kind==='cabin'&&h>1.15&&h<2.57||o.kind==='kiosk'&&h>1.26&&h<2.1)return 'glass';
      return ['seats','bar','bench','cargo','shelf','box','kiosk'].includes(o.kind)?'wood':'metal';
    }
    if(r===4&&floor.balcony(x,z,.001)&&h>2.2)return y>floor.gallery.rise?'metal':'wood';
    if(windows.some(w=>w.r===r&&Math.hypot(x-w.x,z-w.z)<1.21&&h>.77&&h<2.58))return 'wood';
    if(floor.outdoor(r)){
      if(h>1.28)return null;
      if(h<.11)return this.effects.freeze>0?'ice':floor.surfaces[r]==='snow'?'snow':floor.surfaces[r];
    }
    if(h<.11&&floor.surfaces[r]==='concrete')return 'concrete';
    return h<=1.09&&!floor.outdoor(r)?'wood':'plaster';
  }
  // The sights choose the intended ray. The bore can still be behind a jamb
  // or a railing. Only the Popper also tests guests here, since it has no
  // hitscan. All Popper damage remains in tickCorn, including at point blank.
  cover(from,to,max=Infinity,corn=false){
    const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z;
    const length=Math.hypot(dx,dy,dz);
    if(length<1e-6)return null;
    const span=Math.min(1,max/length),steps=Math.ceil(span*length/.05);
    const free=u=>{
      const x=from.x+u*dx,z=from.z+u*dz,y=from.y+u*dy;
      return corn?!this.cornContact({x,y,z}):this.walk(x,z,.035,false,y);
    };
    for(let i=1;i<=steps;i++){
      let hi=span*i/steps;
      if(free(hi))continue;
      let lo=span*(i-1)/steps;
      for(let j=0;j<8;j++){
        const mid=(lo+hi)/2;
        if(free(mid))lo=mid;else hi=mid;
      }
      const x=from.x+lo*dx,y=from.y+lo*dy,z=from.z+lo*dz;
      if(corn)return {x,y,z};
      return {x,y,z,surface:this.surface(x,y,z),normal:this.faceNormal(x,y,z,dx,dy,dz)};
    }
    return null;
  }
  faceNormal(x,y,z,dx,dy,dz){
    const sx=Math.sign(dx),sy=Math.sign(dy),sz=Math.sign(dz);
    return sy&&!this.walk(x,z,.035,false,y+sy*.003)?[0,-sy,0]:
      sx&&!this.walk(x+sx*.003,z,.035,false,y)?[-sx,0,0]:[0,0,-sz||1];
  }
  trace(origin,yaw,pitch,range,limit,assist,muzzle,obstruction){
    const dx=Math.sin(yaw),dz=-Math.cos(yaw),slope=Math.tan(pitch);
    const contacts=[];
    for(const e of this.enemies){
      if(!e.inside){
        if(!this.boards[e.entry.id]){
          const hit=windowContact(e,origin,dx,dz,slope,range,assist);
          if(hit)contacts.push(hit);
        }
        continue;
      }
      const x=e.x-origin.x,z=e.z-origin.z,d=x*dx+z*dz;
      if(d<.01||x*x+z*z>=range*range)continue;
      const y=origin.y+slope*d-altitude(e),side=Math.abs(x*dz-z*dx);
      const zone=hitZone(e,side,y,assist,d);
      if(zone)contacts.push({e,d,crit:zone==='head'});
    }
    contacts.sort((a,b)=>a.d-b.d);
    const reach=contacts[limit-1]?.d??range;
    let travelled=0,surface=null;
    const step=.16/Math.max(1,Math.abs(slope));
    for(let i=1;i<=Math.ceil(reach/step);i++){
      const d=Math.min(reach,i*step),x=origin.x+dx*d,z=origin.z+dz*d,y=origin.y+slope*d;
      if(!this.walk(x,z,.035,false,y)){
        // Refine only the final step, so marks stay on the surface from either side.
        let hi=d;
        for(let j=0;j<6;j++){
          const mid=(travelled+hi)/2;
          if(this.walk(origin.x+dx*mid,origin.z+dz*mid,.035,false,origin.y+slope*mid))travelled=mid;
          else hi=mid;
        }
        surface=this.surface(origin.x+dx*travelled,origin.y+slope*travelled,origin.z+dz*travelled);
        break;
      }
      travelled=d;
    }
    const hits=contacts.slice(0,limit).filter(hit=>(hit.mouth??hit.d)<=travelled);
    // Save each contact on this exact ray. The endpoint may be a wall well
    // beyond the first guest, and the actors may move again before drawing.
    for(const hit of hits){
      const d=hit.d;
      hit.point={x:origin.x+dx*d,y:origin.y+slope*d,z:origin.z+dz*d};
    }
    const last=hits.at(-1);
    if(last&&last.d>travelled){travelled=last.d;surface=null}
    const end={x:origin.x+dx*travelled,z:origin.z+dz*travelled,y:origin.y+slope*travelled,surface};
    if(surface)end.normal=this.faceNormal(end.x,end.y,end.z,dx,slope,dz);
    if(muzzle&&muzzle!==origin){
      const goal=hits[0]?.point||end;
      // The guest can extend past the map boundary. Test both parts of the
      // bore path at the opening, then keep the room sweep inside the wall.
      const nearWindow=hits[0]?.mouth!==undefined;
      if(nearWindow&&hits[0].mouth<hits[0].d){
        const w=hits[0].e.entry;
        const frame=frameStop(w,origin,muzzle)||frameStop(w,muzzle,goal);
        if(frame)return {contacts:[],end:frame,blocked:true};
      }
      const span=nearWindow?Math.max(0,hits[0].mouth-dist(origin,muzzle)-.08):1.4;
      const stop=obstruction||this.cover(muzzle,goal,Math.min(1.4,span));
      if(stop&&(!nearWindow||dist(origin,stop)<hits[0].mouth-.08)&&dist(origin,stop)<dist(origin,goal)-.01)
        return {contacts:[],end:stop,blocked:true};
    }
    return {contacts:hits,end};
  }
  cornContact(at){
    return !this.walk(at.x,at.z,.06,false,at.y)||at.y<=height(at.z,at.x)+.09||
      this.enemies.some(e=>e.inside&&dist(e,at)<.46&&hitZone(e,0,at.y-altitude(e),false,4));
  }
  tickCorn(dt){
    for(const q of this.projectiles){
      let burst=q.blocked;
      const end=Math.min(q.range,q.d+dt*10);
      while(!burst&&q.d<end){
        let d=Math.min(end,q.d+.06/Math.max(1,Math.abs(q.slope-.014*q.d)));
        if(this.cornContact(cornPosition(q,d))){
          let lo=q.d,hi=d;
          for(let j=0;j<8;j++){
            const mid=(lo+hi)/2;
            if(this.cornContact(cornPosition(q,mid)))hi=mid;else lo=mid;
          }
          d=lo;burst=true;
        }
        Object.assign(q,cornPosition(q,d),{d});
        q.upper=floor.balcony(q.x,q.z,0)&&q.y>height(q.z,q.x,true);
        if(d>=q.range-1e-8)burst=true;
      }
      if(!burst)continue;
      q.done=true;
      const radius=q.level===3?4.8:3+q.level*.3;
      this.event('pulse',{id:1,serial:q.shot.serial,level:q.level,x:q.x,z:q.z,y:q.y,radius});
      for(const e of this.nearby(q,radius)){
        if(Math.hypot(dist(e,q),q.y-altitude(e)-(e.crawl?.48:1))>radius)continue;
        this.damage(e,q.damage*(1-.52*dist(q,e)/radius));
        this.confirmHit(q.shot,false,e.hp<=0);
      }
    }
    this.projectiles=this.projectiles.filter(q=>!q.done);
  }
  fire(assist=false,at=this.time){
    if(this.recovery||this.pack?.item===this.item||this.cool>1e-7||this.reload||this.status!=='play')return;
    const a=this.item,g=gear[a.id],p=this.player;
    if(!a.ammo){
      this.burstLeft=0;
      if(a.reserve)this.fill();
      else if(this.hintWait<=0){this.event('dry',{id:a.id});this.hintWait=2;this.say('Leer · Wechseln oder an der Kasse auffüllen')}
      return;
    }
    this.inspection=null;
    // All pellets, spells and hit tests see only the previous impulses.
    this.recoil.sample(at);
    const sightYaw=this.sightYaw,sightPitch=this.sightPitch;
    const id=g.id,n=a.level,spread=this.spread;
    const rule=profile(a),since=this.time-(a.firedAt??-Infinity);
    if(g.burst)this.burstLeft=(this.burstLeft||g.burst)-1;
    const beat=g.burst?g.burst-this.burstLeft:1;
    const pause=id===27?2.8:n===3?1.65:2.5;
    if(id===21)a.run=since<.24?Math.min(5,(a.run||0)+(n?2:1)):0;
    if(id===26)a.heat=Math.min(1,(a.heat||0)+.125);
    const tempo=id===21?1+.04*a.run:1;
    this.cool=rule.interval*(g.burst&&!this.burstLeft?pause:1)/tempo;
    a.ammo--;a.turn=(a.turn||0)+1;a.firedAt=this.time;a.returned=0;
    const kick=id===21&&a.steady>0?.35:id===26&&n===3?.48:1;
    if(a.steady>0)a.steady--;
    a.bloom=Math.min(g.max-g.base,(a.bloom||0)+g.bump*kick);
    const origin={x:p.x,y:altitude(p)+1.56,z:p.z};
    const shot={id,level:n,serial:++this.shots,at,interval:this.cool,last:!a.ammo,left:id===0&&a.plus&&a.turn%2===0,
      origin,sightYaw,sightPitch,drawId:this.drawId};
    const projected=this.projectMuzzle?.(shot,origin)||origin;
    // A kernel can otherwise spawn beyond a guest standing inside the barrel.
    const obstruction=this.cover(origin,projected,Infinity,id===1);
    shot.muzzle=obstruction?{x:obstruction.x,y:obstruction.y,z:obstruction.z}:projected;
    const finale=id===18&&a.ammo===0, ticket=id===2&&a.turn%[5,5,4,3][n]===0;
    const accent=id===20&&n>0&&a.confirmed%2===1;
    const bonus=finale?[3,4,4,5][n]:ticket?(n?2:1.5):accent?1.35:
      id===26?1+a.heat*(.15+.05*n):id===5&&n?1.25:1;
    const opening=id===31&&since>.5,finalBurst=id===34&&a.ammo<3+n;
    const moving=id===39&&this.motion>.32;
    const extra=opening?[1.2,1.4,1.6,2][n]:finalBurst?1.25+.1*n:
      id===37&&beat===3?1.2+.1*n:moving?1.1+.05*n:1;
    const damage=rule.damage*(this.effects.gold>0?8:1)*bonus*extra;
    const ends=[],hits=new Map();
    const limit=id===3?[2,2,3,4][n]:id===12?[4,5,5,6][n]:
      id===33&&a.turn%[10,8,6,5][n]===0?(n===3?4:2):
      n===3&&(opening||id===35&&(a.confirmed||0)%3===2||id===41&&!a.ammo)?2:g.pierce?.[n]||1;
    let first,nearest=Infinity;
    // Sample the visible cone, keeping pellet coverage even at low frame rates.
    const phase=this.random()*tau;
    for(let j=0;j<g.pellets;j++){
      const angle=phase+j*2.39996323,r=spread*Math.sqrt(g.pellets===1?this.random():j/g.pellets);
      const yaw=sightYaw+Math.atan(r*Math.cos(angle))/Math.max(.45,Math.cos(sightPitch)),pitch=sightPitch+Math.atan(r*Math.sin(angle));
      if(id===1){
        // Keep the original range plane and 10 m/s speed. Converge on the
        // spread ray at that plane without moving the projectile after launch.
        const start=shot.muzzle,x=origin.x+Math.sin(yaw)*g.range-start.x,z=origin.z-Math.cos(yaw)*g.range-start.z;
        const range=Math.hypot(x,z),slope=(origin.y+Math.tan(pitch)*g.range-start.y)/range;
        const upper=floor.balcony(start.x,start.z,0)&&start.y>height(start.z,start.x,true);
        this.projectiles.push({...start,start,d:0,dx:x/range,dz:z/range,slope,range,damage,level:n,shot,upper,blocked:!!obstruction});
        break;
      }
      const ray=this.trace(origin,yaw,pitch,g.range,limit,assist,shot.muzzle,obstruction);
      if(ray.blocked)shot.blocked=true;
      if(!ray.blocked&&(id===5||id===7)){
        for(const e of this.enemies){
          if(!e.inside||!this.clear(p,e))continue;
          const x=e.x-p.x,z=e.z-p.z,d=x*Math.sin(sightYaw)-z*Math.cos(sightYaw);
          const side=Math.abs(x*Math.cos(sightYaw)+z*Math.sin(sightYaw));
          if(d>0&&d<g.range&&side<.42+d*(id===5?[.28,.28,.34,.42][n]:.16)&&!ray.contacts.some(q=>q.e===e))
            ray.contacts.push({e,d,crit:false});
        }
        ray.contacts.sort((a,b)=>a.d-b.d);ray.contacts.length=Math.min(id===5&&n===3?8:5,ray.contacts.length);
      }
      if(id!==16)ends.push(ray.end);
      for(const {e,d,crit,point} of ray.contacts){
        if(d<nearest){first=e;nearest=d}
        const h=hits.get(e)||{amount:0,crit:false};
        h.amount+=damage*falloff(g,dist(p,e))*(crit?1.6:1)/g.pellets;
        // Keep one actual pellet per guest, preferring a head contact if mixed.
        // Wide area effects have no ray position and never invent one.
        if(point&&(!h.point||crit&&!h.crit))h.point=point;
        h.crit||=crit;hits.set(e,h);
      }
    }
    const contacts=[],killsBefore=this.kills;
    let affected=(g.wonder||id===13)&&!(shot.blocked&&(id===13||id===14))&&this.cast(id,n,first,damage,shot);
    if(id===14&&affected&&first?.cat&&hits.get(first)?.point)
      contacts.push({...hits.get(first).point,enemyId:first.id,crit:false,lethal:first.hp<=0});
    let critical=false;
    if(!g.wonder)for(const [e,h] of hits){
      if(e.hp<=0||!h.amount)continue;
      if([4,6,7].includes(id))e.slow=id===7&&n===3?7:2+n;
      const amount=(id===5||id===7)&&e!==first?h.amount*.61:id===13&&e===first?h.amount+damage*.54:
        id===35&&e.boss?h.amount*(1.1+.05*n):
        id===41&&dist(p,e)<4?h.amount*(1.15+.1*n):h.amount;
      this.damage(e,amount,h.crit?'critical':'direct',h.point);affected=true;critical||=h.crit;
      if(h.point)contacts.push({...h.point,enemyId:e.id,crit:h.crit,lethal:e.hp<=0});
      if(id===46)e.slow=Math.max(e.slow,1+.5*n);
      if(id===47&&h.crit&&e.hp>0){
        const offset={x:h.point.x-e.x,y:h.point.y-altitude(e),z:h.point.z-e.z};
        this.echoes.push({id,enemy:e,origin:{x:p.x,z:p.z,upper:p.upper},offset,level:n,amount:damage*.52,wait:.3-.05*n});
      }
      if(h.crit&&e.hp<=0){
        if(id===30){
          this.pointsFor(5*(n+1),'Präzision');
          if(n===3)a.reserve=Math.min(a.stock,a.reserve+2);
        }
        if(id===42){
          a.returned=Math.min(n+1,a.cap-a.ammo,a.reserve);
          a.ammo+=a.returned;a.reserve-=a.returned;
        }
      }
      if(id===19&&e.inside&&dist(p,e)<g.near&&e.hp>0&&!e.boss){
        recover(e,Math.max(e.stage==='rest'?e.timer:0,n?.42:.24));
      }
      if(id===28&&h.crit){
        a.ammo++;a.returned=1;
        a.reserve=Math.min(a.stock,a.reserve+Math.min(2,n));
      }
      if(id===29&&e.hp<=0){
        a.returned=Math.min(3+n,a.cap-a.ammo,a.reserve);
        a.ammo+=a.returned;a.reserve-=a.returned;
        if(n===3)a.reserve=Math.min(a.stock,a.reserve+5);
      }
      if(id===9&&e.hp>0){
        const offset={x:h.point.x-e.x,y:h.point.y-altitude(e),z:h.point.z-e.z};
        const mark={enemy:e,origin:{x:p.x,z:p.z,upper:p.upper},offset,level:n,amount:damage*.82,wait:[.29,.24,.19,.15][n]};
        this.echoes.push(mark);
        if(n===3)this.echoes.push({...mark,wait:.58,amount:damage*.5});
      }
    }
    if(affected)a.confirmed=(a.confirmed||0)+1;
    if(id===23)a.streak=affected?Math.min(3+Math.min(n,2),1+(since<.85?a.streak||0:0)):0;
    if(id===28&&n===3&&affected)a.bloom=0;
    let linked=false;
    if(id===22){
      if(beat===1)a.contact=affected?first:null;
      else linked=this.connectPair(a,affected?first:null,hits,damage);
    }
    const wave=affected&&(id===25&&a.confirmed%3===0||id===27&&beat===2);
    if(wave)this.wave(a,first,hits,damage);
    const swarm=!!rule.swarm&&a.turn%rule.swarm===0;
    if(first&&affected&&!g.wonder){
      // Extra effects never call fire() or confirm another hit. The whole fan
      // shares one contact and guests already struck are excluded from splash.
      const explosion=n===3&&(id===19||id===20&&a.confirmed%4===0);
      if(explosion||n===3&&id===4){
        const radius=explosion?2.45:3.2;
        this.event('pulse',{id,level:n,x:first.x,z:first.z,upper:first.upper,radius,explosion});
        for(const e of this.nearby(first,radius)){
          if(hits.has(e))continue;
          if(explosion)this.damage(e,damage*.45*(1-.6*dist(e,first)/radius));
          else e.slow=Math.max(e.slow,3);
        }
      }
      if(!g.classic)this.chainEffect(a,first,hits,damage,swarm);
    }
    const triggered=affected&&g.classic&&this.reelEffect(a,first,hits,damage,beat,moving);
    const special=triggered||extra>1||finale||ticket||!!(accent&&affected)||wave||linked||swarm||a.returned>0||
      id===0&&affected&&a.confirmed%2===0||id===21&&a.run===5||id===23&&a.streak>=3||id===26&&a.heat===1;
    a.beat=beat;a.special=special;
    // A direct beam ends on its actual contact. Without one, the bell and
    // transformation are centred at the spell location, not a distant wall.
    if(shot.castAt&&!contacts.length)ends[0]={...shot.castAt,surface:null};
    shot.stroke=this.recoil.add(g,a,at,this.aim,beat,kick);
    shot.series=this.recoil.series;
    this.event('shot',{...shot,color:g.color,plus:a.plus,turn:a.turn,beat,swarm,special,
      heat:a.heat||0,ends,contacts,target:affected?first:null,crit:critical});
    if(affected)this.confirmHit(shot,critical,this.kills>killsBefore);
    if(!a.ammo&&a.reserve)this.fill();
  }
  // Resolve the reel once per shot. No secondary target can pay a second hit marker.
  reelEffect(a,first,hits,damage,beat,moving){
    const {id,level:n,confirmed:c,turn}=a;
    if(id===36&&c%Math.max(2,4-n)===0)a.bloom=0;
    const chill=id===32&&c%(6-n)===0||id===43&&turn%(12-2*n)===0||
      n===3&&(id===37&&beat===3||id===39&&moving&&c%4===0||id===42&&a.returned||id===44||id===46);
    const blast=id===45||id===40&&c%(n>=2?3:4)===0||id===34&&n===3&&!a.ammo;
    const arc=id===38&&c%Math.max(3,5-n)===0||id===36&&n===3&&c%2===0;
    if(!chill&&!blast&&!arc)return false;
    if(chill){
      first.slow=Math.max(first.slow,1+n*.5);
      if(n<3||id===39)return true;
    }
    const radius=blast?2+.5*n:3;
    if(!arc)this.event('pulse',{id,level:n,x:first.x,z:first.z,upper:first.upper,radius,explosion:blast});
    let links=id===38&&n===3?3:1;
    for(const e of this.nearby(first,radius)){
      if(chill)e.slow=Math.max(e.slow,2);
      if(hits.has(e))continue;
      if(arc){
        this.event('arc',{id,level:n,source:first,target:e});
        this.damage(e,damage*.58);
        if(!--links)break;
      }
      if(blast)this.damage(e,damage*(n===3?.46:.3)*(1-.5*dist(e,first)/radius));
    }
    return true;
  }
  // The first Transit contact can connect only to the second shot of this pair.
  connectPair(a,first,hits,damage){
    const start=a.contact,n=a.level;
    a.contact=null;
    const radius=n?5:3.5;
    if(!start||!first||dist(start,first)>radius||!this.clear(start,first))return false;
    if(dist(start,first)>.05)this.event('arc',{id:a.id,level:n,source:start,target:first});
    const guests=this.nearby(first,radius).filter(e=>e!==start&&!hits.has(e));
    for(const guest of guests.slice(0,Math.max(1,n))){
      this.event('arc',{id:a.id,level:n,source:first,target:guest});
      this.damage(guest,damage*.58);
    }
    // A pair on the same isolated guest still leaves a visible charge.
    if(first===start&&first.hp>0)first.slow=Math.max(first.slow,.5+.2*n);
    return true;
  }
  wave(a,first,hits,damage){
    const {id,level}=a,parkett=id===27;
    const radius=(parkett?2.6:1.85)+level*.38;
    this.event('pulse',{id,level,x:first.x,z:first.z,upper:first.upper,radius});
    for(const e of this.nearby(first,radius)){
      if(parkett){
        const d=Math.max(.01,dist(this.player,e));
        if(e.stage==='wind'||e.stage==='dash')recover(e,.38);
        e.push={dx:(e.x-this.player.x)/d,dz:(e.z-this.player.z)/d,ttl:.26,strength:level>=2?.94:.58};
      }else e.slow=Math.max(e.slow,.48+level*.19);
      if(!hits.has(e))this.damage(e,damage*(parkett?.21:level>=2?.64:.42)*(1-.55*dist(first,e)/radius));
    }
  }
  chainEffect(a,first,hits,damage,swarm){
    const {id,level:n}=a;
    let links=0,radius=3.8;
    if(id===0)links=n?(n===3&&a.confirmed%3===0?6:1+n):Number(a.confirmed%2===0);
    if(id===8){links=1+n;if(n===3)radius=6}
    if(id===11)links=3+n+(n===3?2:0);
    if(swarm)links=n?5:4;
    if(id===6||id===7)links=2;
    if(n&&[3,4,5].includes(id))links=id===3?1:2;
    if(id===6){
      if(n)radius=6;
      this.lure={x:first.x,z:first.z,upper:first.upper,ttl:[2.5,4,5.5,7][n]};
    }
    if(!links)return;
    const others=this.nearby(first,radius).filter(e=>!hits.has(e));
    for(const e of others.slice(0,links)){
      if([4,6,7].includes(id))e.slow=id===7&&n===3?7:2+n;
      this.event('arc',{id,level:n,source:first,target:e});
      this.damage(e,damage*([3,5,7].includes(id)?.4:.65));
    }
  }
  projected(e){
    return this.traps[1].left>0&&e.inside&&roomAt(e.x,e.z)===traps[1].room;
  }
  runTraps(dt){
    for(const [id,a] of this.traps.entries()){
      if(a.cool<=0)continue;
      a.cool=Math.max(0,a.cool-dt);
      if(a.left<=0)continue;
      a.left=Math.max(0,a.left-dt);
      if(id===0&&(a.pulse-=dt)<=0){
        a.pulse+=.8;
        for(const e of [...this.enemies]){
          if(!e.inside||roomAt(e.x,e.z)!==traps[0].room)continue;
          e.slow=1;this.damage(e,32+this.round*2,'trap');
        }
        this.event('popcorn');
      }
    }
  }
  damage(e,n,cause='effect',point){
    if(e.hp<=0)return;
    // Signed offset in the performer's shoulder axis. Never move the hit box.
    e.hitSide=null;
    if(point){
      const pose=e.inside?e:entryPose(e);
      const lateral=(point.x-pose.x)*Math.cos(e.angle)-(point.z-pose.z)*Math.sin(e.angle);
      e.hitSide=clamp(lateral/(e.boss?.42:.32),-1,1);
    }
    e.hit=.19;e.headHit=cause==='critical';e.flinch=((e.flinch??e.id)+1)%3;e.hp-=n;
    if(e.hp>0){
      if((cause==='critical'||cause==='direct')&&(e.paidHits||0)<3){
        e.paidHits=(e.paidHits||0)+1;this.pointsFor(10,'Treffer');
      }
      return;
    }
    this.enemies.splice(this.enemies.indexOf(e),1);
    this.kills++;
    const trap=cause==='trap',crit=cause==='critical';
    if(crit)this.criticals++;
    if(trap)this.trapKills++;
    else{
      this.chain=this.time-this.lastKill<=2.25?this.chain+1:1;this.lastKill=this.time;
      this.bestChain=Math.max(this.bestChain,this.chain);
    }
    const bonus=Math.min(3,Math.max(0,this.chain-1))*10;
    const value=trap?50:(e.boss?450:e.type===3?100:85)+(crit?25:0)+bonus;
    const score=this.pointsFor(value,trap?'Popcorn':this.chain>1?this.chain+'er-Serie':crit?'Volltreffer':'');
    this.event('down',{enemy:{...e},score,point});
    if(e.stage==='wind'||e.stage==='dash')recover(e,0);
    const supply=(this.silent||this.hounds)&&this.count===0;
    if(supply||e.boss||this.kills%7===4){
      const kind=supply?1:Math.floor(this.random()*drops.length);
      this.pickups.push({id:++this.id,x:e.x,z:e.z,upper:e.upper,ttl:22,kind});
    }
  }
  collect(i){
    const {kind}=this.pickups.splice(i,1)[0];
    if(kind===0)this.effects.double=20;
    if(kind===1)for(const w of this.slots)if(w)this.restock(w);
    if(kind===2)this.boards.fill(3);
    if(kind===3)this.effects.freeze=10;
    if(kind===4)this.effects.gold=15;
    if(kind===5){this.player.hp=this.maxHP;this.safe=5}
    this.event('drop',{kind});this.say(drops[kind]);
  }
  skip(){
    if(!this.recovery&&this.countdown>0&&this.status==='play')this.startRound();
  }
  scenery(dt){
    if(this.departure&&this.time-this.departure.start>=2.5){
      this.departure=null;this.say('Ted hat die Box versteckt · '+rooms[this.boxRoom]);
    }
    this.lineBusy=Math.max(0,this.lineBusy-dt);
    if(this.lineBusy===0&&this.encore==='pending'&&!this.interlude){
      this.encore='playing';this.encoreLeft=19.2;
      this.say('Radio Rex · Walzer um Mitternacht');this.event('encore');
    }else if(this.encore==='playing'){
      if(this.onAir&&(this.encoreLeft-=dt)<=0){this.encore='done';this.encoreLeft=0}
    }else if(!this.lineBusy&&this.calls.size<3&&this.time>=this.ringAt){
      const phone=phones.find(s=>s.r===this.room&&!this.calls.has(s.id));
      this.ringAt=this.time+(phone?19:2);
      if(phone)this.event('ring',{source:phone});
    }
    if(this.time>=this.weatherAt){
      const storm=this.hounds&&!this.countdown;
      this.weatherAt=this.time+(storm?5.8:17)+Math.abs(Math.sin(this.id+this.time))*6;
      if(!this.countdown&&!this.silent){
        this.weather={start:this.time,storm};
        this.event(storm?'storm':'outage');
      }
    }
  }
  tick(dt,input={}){
    if(this.status!=='play')return;
    // Capture the edge before recovery, loading or cooldown can consume it.
    const held=!!input.fire,pressed=input.pressed??(held&&!this.heldFire);
    this.heldFire=held;
    if(!held||pressed)this.blockTrigger=false;
    // Keep the whole simulation clock still during the solo rescue, including
    // the cable car, pending offers and timed effects.
    if(this.recovery>0){
      this.recovery=Math.max(0,this.recovery-dt);
      if(!this.recovery){
        this.player.hp=this.maxHP;this.safe=2.65;this.lastHurt=-10;
        this.event('revive');this.say('Katzenleben · Wieder auf den Beinen');
      }
      return;
    }
    const freeze=this.effects.freeze,projector=this.traps[1].left;
    this.time+=dt;this.scenery(dt);this.runTraps(dt);
    if(this.pack&&(this.pack.left-=dt)<=0){
      const {item,next,slot}=this.pack;this.pack=null;
      if(this.item===item&&held)this.blockTrigger=true;
      item.level=next;this.restock(item);
      if(this.item===item)this.recoil.clear();
      item.bloom=item.heat=item.turn=item.confirmed=item.steady=0;
      this.say(displayName(item)+' · '+profile(item).effect);
      this.event('packReady',{id:item.id,level:next,slot});
    }
    if(this.projectiles.length)this.tickCorn(dt);
    if(this.burgers.length||this.ghosts.length||this.echoes.length)this.tickMagic(dt);
    // Count the first input at the start of a step. A beat exactly on its
    // right boundary belongs to the next step at all update frequencies.
    const residual=Math.max(0,dt-this.cool);
    for(const k of ['cool','hintWait','snowWait'])this[k]=Math.max(0,this[k]-dt);
    for(const k in this.effects)this.effects[k]=Math.max(0,this.effects[k]-dt);
    if(this.lure&&(this.lure.ttl-=dt)<=0)this.lure=null;
    if(this.offer){
      if(this.offer.wait>0){
        this.offer.wait-=dt;
        if(this.offer.wait<=0){this.say('Box · '+gear[this.offer.id].name);this.event('offerReady',{id:this.offer.id})}
      }else if((this.offer.ttl-=dt)<=0)this.closeBox();
    }
    if(this.reload>0){
      this.reload=Math.max(0,this.reload-dt);
      // Drive sounds from the same clock as the pose. Pauses and interruptions stop both.
      const {beats}=this.loadPlan;
      while(this.loadStep<beats.length&&beats[this.loadStep].at<=this.time+1e-9){
        this.event('loadBeat',{id:this.item.id,level:this.item.level,empty:this.reloadEmpty,...beats[this.loadStep++]});
      }
      if(!this.reload){
        const a=this.item,n=Math.min(a.reserve,a.cap-a.ammo);a.ammo+=n;a.reserve-=n;
        if(n&&a.id===21&&a.level===3)a.steady=3;
      }
    }
    this.regen-=dt;
    if(this.regen<=0){
      const w=this.slots.find(g=>g?.id===starter);
      if(w&&w.reserve<w.stock)w.reserve++;
      this.regen=.6;
    }
    const p=this.player;
    if(this.time-this.lastHurt>(this.perks.has(1)?1.8:4))p.hp=Math.min(this.maxHP,p.hp+dt*22);
    const f=input.forward||0,s=input.side||0,len=Math.hypot(f,s),run=this.running=input.run&&!this.focus&&p.stamina>.02&&len>.1;
    p.stamina=clamp(p.stamina+dt*(run?(this.perks.has(2)?-.1:-.21):.19),0,1);
    const fast=this.item.id===24&&this.time-this.item.firedAt<.16;
    const v=(run?6.55:this.focus?2.95:4.15)*gear[this.item.id].speed*(fast?1.12+.04*this.item.level:1)*dt/Math.max(1,len),sn=Math.sin(p.yaw),cs=Math.cos(p.yaw);
    const previousX=p.x,previousZ=p.z,playerPath=[];
    this.move(p,(sn*f+cs*s)*v,(-cs*f+sn*s)*v,playerPath,0,dt);
    this.stride=(this.stride||0)+Math.hypot(p.x-previousX,p.z-previousZ)*2.25;
    const speed=Math.hypot(p.x-previousX,p.z-previousZ)/Math.max(.001,dt);
    this.motion+=(clamp(speed/5.2,0,1.3)-this.motion)*(1-Math.exp(-dt*12));
    const aiming=this.focus&&!this.reload&&this.pack?.item!==this.item;
    const rate=gear[this.item.id].feel.aimRate*(aiming?1:1.32),target=aiming?1:0;
    const from=this.aim;
    this.aim=target+(from-target)*Math.exp(-dt*rate);
    for(const item of this.slots){
      if(item?.heat&&this.time-item.firedAt>.24)item.heat=Math.max(0,item.heat-dt*.85);
      if(!item?.bloom)continue;
      const speed=item.id===23&&item.level===3?2.3:1;
      item.bloom*=Math.exp(-speed*dt/gear[item.id].recover);
    }
    const trigger=profile(this.item).single?pressed:held||pressed;
    if(((trigger&&!this.blockTrigger)||this.burstLeft)&&residual>1e-7){
      // The shot can fall between simulation steps. Damping and spread must
      // use the aim at that instant, not the end of the enclosing picture.
      const previous=this.shots,endAim=this.aim;
      this.aim=target+(from-target)*Math.exp(-(dt-residual)*rate);
      this.fire(input.touch,this.time-residual);
      this.aim=endAim;
      if(previous!==this.shots)this.cool=Math.max(0,this.cool-residual);
    }
    this.recoil.sample(this.time);
    const obj=input.use&&this.closest();
    if(obj&&obj.kind==='window'){
      if(this.repairId!==obj.id){this.repair=0;this.repairId=obj.id}
      this.repair+=dt;
      if(this.repair>=1){
        this.boards[obj.id]++;this.repair=0;this.event('knock');
        this.repairsTotal++;if(++this.repairs<=6)this.pointsFor(10,'Reparatur')
      }
    }else this.repair=0;
    if(this.time>=this.navAt){this.navigate();this.navAt=this.time+.24}
    for(const e of this.enemies){
      const stopped=projector>0&&e.inside&&roomAt(e.x,e.z)===traps[1].room?Math.max(freeze,projector):freeze;
      this.stepEnemy(e,dt,playerPath,stopped);
      if(this.recovery||this.status!=='play')return;
    }
    this.safe=Math.max(0,this.safe-dt);
    for(let i=this.pickups.length-1;i>=0;i--){
      const d=this.pickups[i];if(dist(p,d)<1.55&&!!p.upper===!!d.upper)this.collect(i);
      else if((d.ttl-=dt)<=0)this.pickups.splice(i,1);
    }
    if(this.exfil>0){
      if((this.exfil-=dt)<=1e-8){this.exfil=0;this.boarding=15;this.event('boarding');this.say('Die Gondel ist da · Jetzt einsteigen!');this.event('ding')}
    }else if(this.boarding>0){
      if((this.boarding-=dt)<=1e-8){this.boarding=0;this.enemies.length=0;this.event('missed');this.say('Abfahrt verpasst · Nächste Chance in fünf Runden');this.startRound()}
      return;
    }
    if(this.countdown>0){
      if((this.countdown-=dt)<=0)this.startRound();
      return;
    }
    const limit=this.round<2?4:this.round<3?6:this.round<5?8:this.round<7?10:this.round<10?12:this.round<21?14:16;
    if((this.remaining>0||this.exfil>0)&&this.enemies.length<limit&&(this.nextSpawn-=dt)<=0){
      this.spawn();this.nextSpawn=Math.max(.6,1.55-this.round*.072);
    }
    if(!this.count&&!this.exfil&&!this.boarding){
      this.pointsFor(100+Math.min(200,(this.round-1)*10),'Rundenbonus');this.countdown=this.round>=15&&this.round%5===0?40:12;
      this.event('clear');this.say(this.canCall()?'Bergstation · Ruf die Gondel oder spiel weiter':'Runde geschafft');
    }
  }
}
// Scores belong to this browser only. Keep the earliest run on exact ties.
function rankRuns(list,run){
  const rows=(Array.isArray(list)?list:[]).filter(r=>r&&[r.round,r.earned,r.kills,r.hero,r.date].every(Number.isSafeInteger)&&
    r.hero>=0&&r.hero<3&&r.round>=0&&r.date>0&&r.date<8640000000000000);
  if(run)rows.push(run);
  return rows.sort((a,b)=>b.round-a.round||b.earned-a.earned||b.kills-a.kills||a.date-b.date).slice(0,10);
}
root.Rex={Recoil,loadMarks,boxPrice,counterPrice,entryPose,Match,profile,meter,pressPreview,capacityText,altitude,starter,falloff,houndLift,houndPosture,attackPose,sprintFirst,sprintStep,hitZone,revivalTime,traps,rankRuns,families,stages,upgradePrices,tierColors,cycleTime,displayName,rooms,costs,edges,gear,names,drops,perks,props,sites,windows,gates,floor,center,height,dist,clamp,roomAt,cell,tau};
(typeof window==='undefined'?require('./range.js'):root).installRange(root.Rex,inventory,breakRun);
})(typeof window==='undefined'?module.exports:window);
