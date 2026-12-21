/* Rehearsal in the real cinema. Runs the same clock, fire, damage and reload
   as a regular match. Nothing in the booth owns a browser storage key. */
(function(root){
'use strict';
const degrees=180/Math.PI;
const leads=[33,23,38,43,18,19,44,1,14,15,16,17];
const lanes=[[0,-2],[-1.18,.35],[1.2,1.1],[0,-6.2]];
const series=(id,level)=>({id,level,shots:0,hits:0,heads:0,peak:0,trace:[],points:[]});
function append(list,value,limit){
  if(list.length>=limit)list.shift();
  list.push(value);
}
root.installRange=function(R,inventory,breakRun){
  R.RangeMatch=class RangeMatch extends R.Match{
    constructor(random){
      super(random);
      this.rack=[...leads,...R.gear.map(g=>g.id).filter(id=>!leads.includes(id))].map(inventory);
      this.round=4;this.countdown=0;this.remaining=1;this.nextSpawn=Infinity;
      this.power=true;this.rexAnnounced=true;this.open=new Set(R.rooms.keys());
      this.measures=new Map();this.pending=new Map();this.marks=[];
      this.distance=0;this.moving=false;this.slowMotion=false;this.instruments=false;
      this.setGroup(0);this.resetPosition();this.rebuild();this.setupTargets();
    }
    resetPosition(){
      Object.assign(this.player,{x:0,z:7.1,upper:false,yaw:0,pitch:0,stamina:1});
      this.recoil.clear();this.motion=0;this.stride=0;
    }
    setGroup(group,slot=0){
      const interrupted=this.reload>0,initial=this.group===undefined;
      breakRun(this.item);
      this.group=group%(this.rack.length/4);
      this.slots=this.rack.slice(this.group*4,this.group*4+4);
      this.slot=slot;this.reload=this.burstLeft=0;this.blockTrigger=this.heldFire;
      this.inspection=null;
      const duration=initial ? .18 : (this.perks.has(4) ? .1 : .24)*(R.gear[this.item.id].family===4?1.55:1);
      this.beginDraw(duration);
      if(!initial)this.event('switch',{id:this.item.id,interrupted,duration});
    }
    change(i=(this.slot+1)%4){super.change(i)}
    skip(){this.setGroup(this.group+1)}
    select(id){
      const index=this.rack.findIndex(a=>a.id===id);
      if(index<0)return;
      const group=Math.floor(index/4);
      if(group===this.group)this.change(index%4);
      else this.setGroup(group,index%4);
    }
    closest(){return null}
    use(level=(this.item.level+1)%4){
      if(this.reload||!Number.isInteger(level)||level<0||level>3||this.item.level===level)return;
      const a=this.item;
      breakRun(a);a.level=level;this.restock(a);
      a.bloom=a.heat=a.turn=a.confirmed=a.steady=0;
      this.recoil.clear();this.burstLeft=0;this.blockTrigger=this.heldFire;
      this.event('packReady',{id:a.id,level:a.level,slot:this.slot});
    }
    // Walking a lane never engages the attack AI or occupies an entrance.
    setupTargets(distance=this.distance,moving=this.moving){
      this.distance=distance;this.moving=moving;this.enemies.length=0;
      this.lanes=distance?[[0,7.1-distance]]:lanes;
      this.targets();
    }
    targets(){
      for(const [lane,[x,z]] of this.lanes.entries()){
        if(this.enemies.some(e=>e.lane===lane)||!this.spawn())continue;
        Object.assign(this.enemies.at(-1),{lane,x,z,type:0,inside:true,crawl:false,upper:false,
          angle:0,stage:'walk',hp:340,max:340,walk:0});
      }
      this.remaining=1;this.respawn=1.35;
    }
    stepEnemy(e,dt){
      e.hit=Math.max(0,e.hit-dt);e.slow=Math.max(0,e.slow-dt);
      if(e.cat)e.cat=Math.max(0,e.cat-dt);
      if(e.stage==='rest'&&(e.timer-=dt)<=0)e.stage='walk';
      if(this.moving&&e.stage==='walk'){
        const span=this.distance ? .85 : (e.lane===1||e.lane===2) ? .32 : .8;
        e.phase=(e.phase||0)+dt*(e.slow>0?.48:1.65);
        const x=this.lanes[e.lane][0]+span*Math.sin(e.phase);
        e.walk+=Math.abs(x-e.x)*3.7;e.x=x;
      }
      e.angle=Math.atan2(this.player.x-e.x,this.player.z-e.z);
    }
    get measurement(){
      const {id,level}=this.item,key=id*4+level;
      if(!this.measures.has(key))this.measures.set(key,series(id,level));
      return this.measures.get(key);
    }
    pin(){
      const s=this.measurement;
      this.reference={...s,trace:s.trace.slice(),points:s.points.slice()};
    }
    resetMeasurement(){
      const {id,level}=this.item;
      this.measures.delete(id*4+level);
      this.marks.length=0;
    }
    // A delayed impact belongs to the series that actually fired it. Resetting
    // or switching must never charge an old projectile to the new measurement.
    event(type,data={}){
      if(type==='arrive'||type==='score')return;
      if(type==='shot'){
        const s=this.measurement,p=this.player;
        s.shots++;
        if(this.pending.size>=256)this.pending.delete(this.pending.keys().next().value);
        this.pending.set(data.serial,s);
        const origin=data.origin;
        for(const q of data.contacts){
          const x=q.x-origin.x,z=q.z-origin.z,angle=Math.atan2(x,-z)-p.yaw;
          append(s.points,{x:Math.atan2(Math.sin(angle),Math.cos(angle))*degrees,
            y:(Math.atan2(q.y-origin.y,Math.hypot(x,z))-p.pitch)*degrees,head:q.crit},80);
        }
        if(![1,15,16,17].includes(data.id)){
          const marks=data.contacts.length?data.contacts:data.castAt?[data.castAt]:data.ends.filter(q=>q.surface);
          for(const q of marks)append(this.marks,{x:q.x,y:q.y,z:q.z,until:this.time+.9},20);
        }
      }
      if(type==='impact'){
        const s=this.pending.get(data.serial);
        if(s){s.hits++;if(data.crit)s.heads++;this.pending.delete(data.serial)}
      }
      if(type==='pulse'&&(data.id===1||data.id===16))
        append(this.marks,{x:data.x,y:data.y??R.altitude(data),z:data.z,until:this.time+.9},20);
      super.event(type,data);
    }
    tick(dt,input){
      if(this.enemies.length<this.lanes.length&&(this.respawn-=dt)<=0)this.targets();
      this.item.reserve=this.item.stock;
      super.tick(dt,input);
      this.pickups.length=0;this.item.reserve=this.item.stock;
      while(this.marks.length&&this.marks[0].until<this.time)this.marks.shift();
      const s=this.measurement;
      if(s.shots){
        const x=this.recoil.yaw*degrees,y=this.recoil.pitch*degrees;
        s.peak=Math.max(s.peak,Math.hypot(x,y));
        if(Math.abs(x)+Math.abs(y)>.0001||s.trace.length&&s.trace.at(-1)!==null){
          if(x||y)append(s.trace,{x,y},180);
          else append(s.trace,null,180);
        }
      }
    }
  };
};
})(typeof window==='undefined'?module.exports:window);
