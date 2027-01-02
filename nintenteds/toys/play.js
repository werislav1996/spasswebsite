import { toyNames,gameNames,trickNames,missionNames,dist } from './mechanics.js';
import { mouthPoint } from '../ted/play-motion.js';
import { pawSweep } from './contact.js';
import { release } from './objects.js';
import { freePlay } from './free.js';
import { hiding, hunt, course, bubbles, training, photography, showcase } from './activities.js';

export { toyNames,gameNames,trickNames,missionNames };

const {Vector3,Group,Plane}=THREE;
const floor=new Plane(new Vector3(0,1,0),0);
const hooks=[null,null,hiding,hunt,course,bubbles,training,photography];

// Die Lebensdauer jeder Runde umfasst Modell, Nebenanimationen und Ankunftsrückrufe.
// Es gibt weder zusätzliche RAF-Schleifen noch Zeitgeber, die nach dem Abbruch weiterlaufen.
export function createPlay(env){
  const {scene,world,cat,state,go,reward,notify,audio}=env;
  let round=null, drag=null;
  function stop(){
    if(!round) return;
    round.cancel?.();
    round.cue(null);
    // Der Lernsteg und die Kissen verschwinden nach der Runde. Den letzten
    // Sprung dabei fertig ausführen und über einen freien Bodenpunkt absteigen.
    if(round.landing) go(round.landing,'stand',1.2);
    release(round.root);
    round=null;
    drag=null;
  }

  function begin(mode,playing,option=0,variant=''){
    if(!Number.isInteger(mode) || mode<-1 || mode>=gameNames.length ||
       (mode===-1 && (!Number.isInteger(playing) || !toyNames[playing]))) return;
    stop();
    const room=world.roomAt(cat);
    const origin=world.centers[room];
    const root=new Group();
    root.name='NINTENTEDS · '+(mode<0?toyNames[playing]:gameNames[mode]);
    scene.add(root);
    const events=[];
    const s=round={
      ...env,mode,playing,option,variant,root,room,origin,events,time:0,focus:null,framing:null,status:'',locked:false,
      pos:(x,z,y=0)=>({x:origin.x+x,y,z:origin.z+z,room}),
      add(obj,pos) {
        root.add(obj);
        if(pos) obj.position.copy(pos);
        return obj;
      },
      after(seconds,fn){events.push({at:s.time+seconds,fn});},
      say(msg){s.status=msg;},
      play(name,options){audio.play(name,options);},
      aim(p) {s.focus=p?new Vector3(p.x,p.y??0,p.z):null;},
      // Die Bewegung und ein allfälliger Mundanker gehören nur dieser Runde.
      cue(kind,point,r,follow){
        s.pose=kind?{kind,point,r,follow,age:0}:null;
        if(s.ted)s.ted.playCue=s.pose;
      },
      reach(model,spec,catching,complete){
        s.swing={sample:pawSweep(s,model,spec,catching),start:s.time,complete,catching};
      },
      muzzle(out,r=.062){
        return mouthPoint(s.ted,r,out);
      },
      // Unabhängig von der Kamera funktioniert die Suche auch auf einem offenen Bodenstück im Nachbarraum.
      clear(p,r=.23) {
        if(world.free(p,r)) return p;
        for(let i=0;i<9;i++) for(let j=0;j<12;j++){
          const a=j*Math.PI/6;
          const q={x:p.x+Math.cos(a)*(.17+i*.143),y:0,z:p.z+Math.sin(a)*(.17+i*.143)};
          if(world.roomAt(q)===world.roomAt(p) && world.free(q,r)) return q;
        }
        return {...world.centers[world.roomAt(p)]};
      },
      move(target,action,duration,arrived=()=>{},blocked){
        if(target?.straight && target.y>.03) {
          const floorPoint=s.clear({x:target.x,z:target.z+.56,y:0});
          s.landing={...floorPoint,y:0,room:world.roomAt(floorPoint),jump:true,straight:true};
        }
        const ok=!!target && go(target,action,duration,()=>{
          if(target.y<=.03)s.landing=null;
          if(round===s && !s.done) arrived();
        });
        if(ok===false && round===s) {
          if(blocked){blocked();return false;}
          stop();
          notify('Hier fehlt der Platz. Versuch es auf einer freien Fläche.');
        }
        return ok;
      },
      approach(target,r=.42){
        const a=Math.atan2(target.x-cat.x,target.z-cat.z);
        for(const da of [0,.5,-.5,1,-1,1.57,-1.57,2.36,-2.36,Math.PI]){
          const yaw=a+da, x=target.x-r*Math.sin(yaw), z=target.z-r*Math.cos(yaw);
          if(world.free({x,z},.222) && world.route(cat,{x,y:0,z}).length) return {x,y:0,z,yaw,room:world.roomAt({x,z})};
        }
        // Ein Ball kann hinter ein für Ted zu schmales Tischbein rollen.
        return null;
      },
      credit(coins=2,trust=.5,reason='Spielzeit'){
        state.needs.play=Math.min(100,state.needs.play+4);
        state.needs.energy=Math.max(0,state.needs.energy-.6);
        reward(coins,trust,reason);
      },
      finish(points,text,coins=6){
        if(s.done || s!==round) return;
        s.done=true;
        if(!s.coast)s.cue(null);
        s.swing=null;
        events.length=0;
        s.focus=null;
        if(mode>=0 && variant!=='cup') {
          const key='game'+mode;
          state.scores[key]=Math.max(points,state.scores[key]||0);
        }
        const reason=(mode<0?toyNames[playing]:gameNames[mode]);
        s.credit(coins,1,reason);
        s.play('success');
        s.status=text+' · +'+coins+' Münzen';
        notify(s.status);
        s.after(3.6,stop);
      },
      stage(place,ready,action='sit',radius=1.68){
        s.locked=true;
        s.say('Ted macht sich auf den Weg …');
        s.move(place,action,1.8,()=>{
          s.locked=false;
          s.framing={...place,y:.23,room:world.roomAt(place),radius};
          ready();
        });
      }
    };
    if(playing>=0) {
      const counts=state.preferences.toys;
      counts[playing]=(counts[playing]||0)+1;
    }
    if(variant==='cup')showcase(s);
    else if(mode<=1) freePlay(s);
    else hooks[mode](s);
  }

  function pointer(type,raycaster,x,y,timeStamp,rect) {
    const s=round;
    if(type==='cancel'){
      if(drag && s) s.cancel?.();
      drag=null;
      return false;
    }
    if(!s || s.done || !s.input) return false;
    if(s.locked) return false;
    if(type==='down'){
      // CSS-Masse beim Aufsetzen festhalten. Die Zeichenpufferauflösung ist vom Gerät abhängig.
      const width=rect?.width??390,height=rect?.height??390;
      if(!(width>0 && height>0))return false;
      drag={x,y,t:s.time,timeStamp,points:[{x,y}],width,height};
    }
    if(!drag) return false;
    const d=drag;
    if(rect && (rect.width!==d.width || rect.height!==d.height))return pointer('cancel');
    if(type!=='down') d.points.push({x,y});
    // Feder und Schnur liegen über dem Boden. Die Projektion auf Fanghöhe
    // hält die Feder auch bei einer flachen Kamera direkt unter dem Finger.
    floor.constant=s.playing===3?-.41:s.playing===16?-.49:0;
    const floorPoint=raycaster.ray.intersectPlane(floor,new Vector3());
    const point=floorPoint && dist(floorPoint,cat)<8 ? floorPoint : null;
    const pick=()=>{
      s.root.updateMatrixWorld(true);
      return raycaster.intersectObject(s.root,true).map(hit=>hit.object);
    };
    const hit=(key)=>{
      for(let obj of pick()) {
        while(obj && obj!==s.root){
          if(obj.visible && obj.userData[key]!==undefined) return obj.userData[key];
          obj=obj.parent;
        }
      }
      return -1;
    };
    const seconds=Number.isFinite(timeStamp-d.timeStamp)?(timeStamp-d.timeStamp)/1000:s.time-d.t;
    const consumed=s.input({type,x,y,dx:x-d.x,dy:y-d.y,seconds,throwScale:390/Math.min(d.width,d.height),points:d.points,point,hit});
    if(type==='up' || consumed===false) drag=null;
    return consumed!==false;
  }

  return {
    stop,pointer,
    toy(index){begin(-1,index);},
    cup(){begin(6,-1,0,'cup');},
    spoken(id){if(trickNames[id]&&state.tricks[id]>=3)begin(6,-1,id,'spoken');},
    game(index,option=0){
      if(index===6 && !trickNames[option] || index===7 && !missionNames[option]) option=0;
      begin(index,index===0?3:index===1 || (index===7&&option===3)?1:-1,option);
    },
    update(dt){
      const s=round;
      if(!s || !Number.isFinite(dt) || dt<=0) return;
      dt=Math.min(dt,.1);
      s.time+=dt;
      if(s.pose)s.pose.age+=dt;
      // Vor dem Fortschreiben des Balls gehört seine Position zur zuletzt
      // abgeschlossenen Modellpose. Pro Pose genau ein relatives Segment prüfen.
      const swing=s.swing;
      if(swing){
        const age=s.time-swing.start,hit=swing.sample();
        if(age>=(swing.catching?.085:.06) && hit){
          if(swing.complete(hit,age)!==false)s.swing=null;
        }
        if(s.swing===swing && age>=(swing.catching?.59:.49)){
          s.swing=null;
          swing.complete(null,age);
        }
      }
      for(let i=s.events.length-1; i>=0 && s===round; --i){
        const event=s.events[i];
        if(event && event.at<=s.time){
          s.events.splice(i,1);
          event.fn();
        }
      }
      if(s===round && (!s.done || s.coast))s.tick?.(dt);
    },
    photo(meta){return !!(round && !round.done && round.photo?.(meta));},
    get status(){return round?.status??'';},
    get focus(){return round?.focus??null;},
    get framing(){return round?.framing??null;},
    get active(){return !!round;},
    get playing(){return round?.playing??-1;},
    get mode(){return round?.mode??-1;},
  };
}
