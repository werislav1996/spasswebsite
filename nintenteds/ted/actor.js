import {advance,choose,events,consume,rank,reward,remember,foods,touchPreference} from './behavior.js';
import {isSleeping} from './model.js';
import {furniture} from '../rooms/furniture.js';
import {clamp,V,mix,PI} from './fur.js';

const grooming=new Set(['wash','groom','hindGroom','bellyGroom','shoulderGroom','tailGroom','earScratch']);
const lying=new Set(['lie','side','cuddle','roll','curlPaws','bellyUp','openEyes','kick']);
const wrap=rad=>Math.atan2(Math.sin(rad),Math.cos(rad));
export function createActor({world,ted,state:s,audio,notify}){
  const cat=ted.root.position,rot=ted.root.rotation, recent=[],n=s.needs;
  const start=world.spots.blanket?'blanket':world.spots.rug?'rug':'';
  cat.copy(world.spots[start]||world.centers[0]);
  const a={cat,spot:start,action:'sleep',focus:null,pet:null,purr:0,time:0,left:1e7,
    go,act,feed,stroke,call,inspect,event,update,reward:earn,stop:clear,sleep,route:[],yaw:()=>rot.y};
  let goal,arrival,then,leap,queued,interest,unfold=0,land=0,speed=0,heading=0,air=0,food=-1,rested=false;
  let turning=0,aligning=false,strokeDir=0,strokeAlong=0,tailTouch=0;
  let contact=0,strokeTime=0,repeats=0,lastZone,praise=0,noise=0,invalid=0,stepTimer=0;
  function earn(c,t,r){
    const old=rank(s.trust);reward(s,c,t,r);
    if(rank(s.trust)>old){audio.play('unlock');notify('Neue Nähe · '+['Neugier','Bekanntschaft','Vertrauen','Freundschaft','Lieblingsmensch','Geschäftsleitung'][rank(s.trust)]);}
  }
  function clear(){
    if(leap){queued=clear;return;}
    goal=arrival=then=queued=interest=null;a.route=[];unfold=0;aligning=false;food=-1;a.surprise=null;a.carrying=false;a.greeting=false;
    heading=rot.y;turning=0;
    a.left=1.5;a.action='stand';a.time=0;
  }
  function pose(action,duration,after){
    interest=null;a.time=0;a.action=action;a.left=duration;then=after;
    if(isSleeping(action)){rested=false;remember(s,'sleep','Ein Nickerchen in deiner Nähe');}
  }
  function act(action,duration=4,after){
    if(leap){queued=()=>act(action,duration,after);return;}
    clear();pose(action,duration,after);
  }
  function go(target,action='sit',duration=5,onArrival){
    if(!target)return false;
    if(leap){queued=()=>go(target,action,duration,onArrival);return true;}
    const path=target.straight?[target]:world.route(cat,target);
    if(!path.length)return false;
    const onSide=['side','sideSleep','backSleep','bellyUp','turnSleep','kick','roll'].includes(a.action);
    const resting=lying.has(a.action)||isSleeping(a.action);
    const remaining=unfold||(a.action==='rise'?Math.max(0,1.16-a.time):0),elapsed=a.time;
    clear();a.route=path;goal=target;
    // Turn the torso onto the breast before the first loaded step.
    unfold=remaining||(onSide?1.16:resting?.96:0);
    if(unfold)heading=rot.y;
    if(target.jump)path[path.length-1].jump=true;
    arrival=()=>{
      const key=Object.keys(world.spots).find(k=>cat.distanceToSquared(world.spots[k])<.001);
      a.spot=key||'';
      if(key)s.preferences.spots[key]=(s.preferences.spots[key]||0)+1;
      heading=target.yaw??(target.y>.02||key==='water'||key==='food'?0:heading);
      pose(action,duration);onArrival?.();
    };
    pose(unfold?'rise':'stand',1e6);a.spot='';
    if(remaining)a.time=elapsed;
    return true;
  }
  function sleep(key='blanket'){
    return go(world.spots[key],'cuddle',2,()=>{then=()=>{audio.play('sleep');pose('sleep',48+Math.random()*48)}});
  }
  function call(p){
    audio.play('reply');noise=1;
    const dest=p&&world.free(p)?p:world.centers[world.roomAt(cat)];
    if(!go({...dest,gait:'run',yaw:.22},'greet',1.9,()=>{
      audio.play(rank(s.trust)>2?'hello':'trill');n.social=clamp(n.social+12,0,100);
      a.greeting=true;
      then=()=>{
        audio.play('sniff');
        pose('handSniff',2.05,()=>{
          a.greeting=false;
          pose(rank(s.trust)>=2?'nuzzle':'tilt',2.5);
        });
      };
    }))act('tilt',3);
  }
  // Wait for the player to leave the editor. If the item has since been
  // stored or replaced, the old destination must never be used.
  function inspect(item){
    const key=item.type==='bowls'?'food':item.id;
    const target=world.spots[key];
    if(!target)return;
    act('listen',1.7,()=>{
      if(world.spots[key]!==target||!world.layout.some(p=>p.id===item.id))return;
      const reaction=({nest:'knead',pillow:'curlPaws',post:'scratch',box:'peek',igloo:'cuddle',
        rug:'roll',fountain:'paw',lamp:'tilt',bench:'lie',shelf:'look',art:'look',bowls:'beg',sill:'chatter'})[item.type]||'tilt';
      go(target,item.type==='art'?'glance':'sniff',1.55,()=>{
        audio.play(item.type==='art'?'query':'sniff');
        then=()=>{
          if(world.spots[key]!==target||!world.layout.some(p=>p.id===item.id))return;
          remember(s,'interior','Die erste Wohnungsinspektion');
          n.curiosity=clamp(n.curiosity+9,0,100);
          const sound=({post:'tree',box:'box',sill:'chatter',fountain:'drop'})[item.type];
          if(sound)audio.play(sound);
          pose(reaction,4.6);
          if(item.type==='art')interest=V(item.mount.x,item.h+.32,item.mount.z);
          if(item.type==='sill')interest=V(item.mount.x+.17,item.h+.68,item.mount.z-.8);
        };
      });
    });
  }
  const destinations={window:'sill',pillow:'pillow',bed:'nest',box:'box',cave:'igloo',rug:'rug',scratch:'post',bench:'bench'};
  function familiarSpot(key){
    const type=destinations[key];
    if(!type)return;
    const places=furniture.filter(f=>f.type===type&&world.spots[f.id]&&f.id!==a.spot);
    // Pick a familiar equivalent in the flat, keeping the original stop as a fallback.
    places.sort((a,b)=>(s.preferences.spots[b.id]||0)-(s.preferences.spots[a.id]||0));
    return world.spots[places[0]?.id];
  }
  function event(id){
    const [,key,action,duration,sound,gait]=events[id];
    recent.unshift(id);recent.length=Math.min(6,recent.length);
    if(id===12){call();return;}
    const arrive=()=>{
      if(sound)audio.play(sound);
      if(id>=36&&id<=38){
        heading=0;
        const prize={kind:id===36?4:id===37?9:13,phase:'inspect',t:0,from:cat.clone().add(V(.035,.063,.44))};
        a.surprise=prize;
        if(id!==38)then=()=>{
          const ok=go({...world.spots.table,x:-.71,z:.714,yaw:0},'drop',1.5,()=>{
            a.surprise=prize;prize.phase='drop';prize.t=0;a.carrying=false;
            remember(s,'gift','Ein Geschenk vor deinen Füssen');audio.play('trill');
            then=()=>{pose('rub',3,()=>{a.surprise=null;pose('sit',3);});};
          });
          if(ok){a.surprise=prize;prize.phase='carry';prize.t=0;a.carrying=true;}
          else {a.surprise=null;pose('sit',3);}
        };
        else {
          heading=PI;
          prize.from.copy(cat).add(V(-.042,.036,-.317));
          then=()=>{
            prize.phase='lost';prize.t=0;
            pose('crouch',1.35,()=>{
              prize.phase='reach';prize.t=0;
              audio.play('bell');
              pose('bat',1.52,()=>{
                audio.play('query');
                pose('tilt',2.5,()=>{a.surprise=null;pose('sit',2);});
              });
            });
          };
        }
      }
      if(id===5)then=()=>go({...(world.spots.rug||world.centers[0]),gait:'run'},'stretch',4);
      if(id===30)then=()=>{audio.play('query');pose('tilt',3)};
      if(id===18||id===0)heading=PI-.17;
      if(id===25||id===4)n.play=clamp(n.play+9,0,100);
      if(action==='wash'||action==='groom')n.comfort=clamp(n.comfort+9,0,100);
    };
    if(id===38&&go({x:-2.48,z:-.38,y:0,room:0,yaw:PI},action,duration,arrive))return;
    const own=id<36||id>38?familiarSpot(key):null;
    if(own&&go({...own,gait},action,duration,arrive))return;
    if(key&&!world.spots[key]){act('look',3);return;}
    if(key&&go({...world.spots[key],gait},action,duration,arrive))return;
    act(action,duration);arrive();
  }
  function feed(index,fill=true){
    const water=index===6,key=water?'water':'food';
    if(fill){
      if(!water)s.foodType=index;
      audio.play(water?'pour':index===4?'dry':'can');noise=1;
      a.fill={key,index,time:0,start:s[key]};
    }
    const target={...world.spots[key],yaw:0,gait:'run'};
    go(target,'sniff',1.32,()=>{
      audio.play('sniff');then=()=>{
        if(!water&&n.hunger<(index===3?5:9)&&index!==5){audio.play('sad');pose('lick',2.2);return;}
        food=index;
        const type=water?'drink':index===4?'dry':index===5?'treat':'eat';
        pose(type,index===5?1.6:5,()=>{
          food=-1;audio.play('swallow');pose('lick',1.7);earn(2,.7,foods[index]);
          s.preferences.food[index]=(s.preferences.food[index]||0)+1;
        });
      };
    });
  }
  function stroke(zone,velocity,along,dir,brush=false){
    if(invalid>0)return;
    if(zone!==lastZone||contact<=0){repeats=lastZone===zone?repeats+1:0;strokeTime=0;lastZone=zone;}
    const fit=touchPreference(zone,s,velocity,along,strokeTime,repeats,brush);
    if(zone==='tail'||velocity>2.8||repeats>18){
      if(zone==='tail')tailTouch=.20;
      a.pet=null;contact=0;invalid=3;repeats=0;audio.play('query');
      if(!a.route.length){act('shake',.95,()=>go(world.centers[world.roomAt(cat)],'look',5));}
      return;
    }
    // A stroke can cross several zones in a single animation frame.
    // Keep the contact envelope and Ted's current resting posture intact.
    if(!contact&&!a.route.length&&!isSleeping(a.action)&&food<0&&!lying.has(a.action)
        &&!grooming.has(a.action)&&!['sniff','knead','lick','hand'].includes(a.action)){
      if(zone==='belly'&&fit<.5)act('catch',1.3);
      else if(zone==='frontPaw'&&s.trust>30)act('hand',1.8);
      else if(a.action!==(brush?'brush':'pet'))act(brush?'brush':'pet',4);
    }
    strokeDir=clamp(dir,-1,1);strokeAlong=clamp(along,-1,1);
    contact=.42;
    a.pet??={power:0,dir:strokeDir,along:strokeAlong};
    Object.assign(a.pet,{zone,fit,brush});
  }
  function move(dt){
    const p=a.route[0];
    land=Math.max(0,land-dt*3.8);
    if(!p){speed=0;air=0;return;}
    if(unfold>0){unfold=Math.max(0,unfold-dt);speed=0;air=0;return;}
    if(aligning){
      if(Math.abs(wrap(heading-rot.y))<.14&&land<.62)finishLeg();
      return;
    }
    const dx=p.x-cat.x,dz=p.z-cat.z,d=Math.hypot(dx,dz);
    if(!leap&&d>.013)heading=Math.atan2(dx,dz);
    const diff=wrap(heading-rot.y);
    // The route is a line through the free space between obstacles. Rotate
    // into that line before advancing so the chest leads the hips, even
    // when a new toy target suddenly appears beside Ted.
    if(!leap&&d>.013&&Math.abs(diff)>.18){speed=0;a.action='stand';return;}
    if(p.jump&&!leap){
      leap={from:cat.clone(),time:-.21,duration:.38+.13*d,peak:.17+Math.abs(p.y-cat.y)*.42};
      a.action='crouch';speed=0;
    }
    if(leap){
      const prev=leap.time;leap.time+=dt;
      if(leap.time<0)return;
      if(prev<0)audio.play('jump');
      const k=clamp(leap.time/leap.duration);air=4*k*(1-k);
      cat.lerpVectors(leap.from,p,k);cat.y+=air*leap.peak;
      a.action='stand';
      if(k<1)return;
      leap=null;land=1;audio.play('land',{surface:p.y>.15?'pillow':world.surface(cat)});
      if(queued){const next=queued;queued=null;next();return;}
    }else{
      const gait=goal.gait||'walk',pace=gait==='run'?2.27:gait==='creep'?.39:gait==='stroll'?.46:.95;
      // Brake before stopping or turning a corner. Intermediate points on
      // a straight path carry the current pace through to the next segment.
      const next=a.route[1],bend=next?wrap(Math.atan2(next.x-p.x,next.z-p.z)-heading):0;
      const exit=next&&!next.jump?pace*clamp(1-Math.abs(bend)/.18):0;
      const limit=Math.sqrt(exit*exit+2*(pace>1?5.6:2.95)*d);
      speed=Math.min(limit,mix(speed,pace*(1-.41*Math.abs(diff)),1-Math.exp(-dt*8)));
      const step=Math.min(d,speed*dt);
      if(d>.0001){cat.x+=dx/d*step;cat.z+=dz/d*step;}
      a.action=gait;
      if(d-step>.001)return;
    }
    cat.copy(p);
    if(a.route.length===1){
      heading=goal.yaw??(p.y>.02?0:heading);
      speed=0;
      if(Math.abs(wrap(heading-rot.y))>=.14||land>=.62){
        aligning=true;a.action='stand';return;
      }
    }
    finishLeg();
  }
  function finishLeg(){
    aligning=false;a.route.shift();
    if(!a.route.length){
      speed=0;const done=arrival;arrival=goal=null;done?.();
    }
  }
  function update(dt,{hour,weather,active=false,noAI=false,light=1,focus=null,quality='high',menu=false}={}){
    if(a.fill){
      a.fill.time+=dt;
      s[a.fill.key]=mix(a.fill.start,1,clamp((a.fill.time-.26)/.92));
      if(a.fill.time>1.4)a.fill=null;
    }
    const asleep=isSleeping(a.action);
    if(!menu){advance(s,dt,asleep,!!a.route.length,active);s.litter=Math.max(0,s.litter-dt*.00024);}
    a.time+=dt;a.left-=dt;invalid-=dt;noise=Math.max(0,noise-dt);stepTimer-=dt;
    move(dt);
    if(a.surprise)a.surprise.t+=dt;
    // The old exponential turn could rotate the model by 69° in one
    // 15 Hz frame. Limit both acceleration and turn speed, and report
    // actual angular velocity to the rig for the pivoting paws.
    const error=wrap(heading-rot.y),desired=clamp(error*10,-3.85,3.85);
    turning+=clamp(desired-turning,-38*dt,38*dt);
    let angle=turning*dt;
    if(angle*error>=0&&Math.abs(angle)>=Math.abs(error)){angle=error;turning=0;}
    rot.y+=angle;
    if(food>=0)consume(s,food,dt);
    if(a.pet){
      contact=Math.max(0,contact-dt);strokeTime+=dt;
      const follow=1-Math.exp(-dt*12);
      a.pet.dir=mix(a.pet.dir,strokeDir,follow);
      a.pet.along=mix(a.pet.along,contact?strokeAlong:0,follow);
      a.pet.power=mix(a.pet.power,contact?a.pet.fit:0,1-Math.exp(-dt*5.9));
      if(!contact&&a.pet.power<.025)a.pet=null;
      if(a.pet?.power>.44){
        n.comfort=clamp(n.comfort+dt*2.8,0,100);n.social=clamp(n.social+dt*3,0,100);
        praise+=dt;
        remember(s,'touch','Die erste Streicheleinheit');
        if(praise>1.4){earn(1,.68,a.pet.brush?'Fellpflege':'Streicheln');praise=0;}
      }
    }
    a.purr=mix(a.purr,clamp((a.pet?.power||0)*(a.pet?.zone==='chin'?1.26:1)+(asleep?.16:0)+(a.action==='knead'?.38:0)),1-Math.exp(-dt*1.6));
    if(a.purr>.36)remember(s,'purr','Das erste laute Schnurren');
    if(asleep&&a.time>12&&!menu&&!rested){rested=true;earn(1,.7,'Ruhepause');}
    if(asleep&&a.time>22&&!menu&&!noAI&&a.left>12){
      const space=['bed','duvet','sofa','blanket','rug','grass'].includes(a.spot);
      const next=a.action==='sideSleep'&&space?'backSleep':a.action==='sideSleep'||a.action==='backSleep'?'dream':'sideSleep';
      pose(next,a.left);
    }
    if(a.left<=0&&!a.route.length&&!a.pet){
      if(then){const fn=then;then=null;fn();}
      else if(asleep&&!noAI){audio.play('sleepy');pose('wake',2.2);}
      else if(!active&&!noAI){
        if(n.thirst>61&&s.water>.06)feed(6,false);
        else if(n.hunger>62&&s.food>.06)feed(s.foodType,false);
        else event(choose(s,{hour,weather,room:world.roomAt(cat),recent,spots:world.spots}));
      }else if(!noAI)pose('stand',2);
    }
    let sequence,phase;
    if(leap){
      sequence=leap.time<0?'pounce':a.route[0].y>leap.from.y?'ascend':'descend';
      phase=leap.time<0?.55+leap.time*2:.2+.44*leap.time/leap.duration;
    }else if(a.action==='sniff'&&(a.spot==='food'||a.spot==='water'))sequence='foodSniff';
    else if(a.action==='run'&&world.spots.tunnel&&world.roomAt(cat)===4&&Math.abs(cat.x+2.32)<.41&&Math.abs(cat.z-6)<1){
      sequence='tunnelRun';phase=clamp(1-Math.abs(cat.z-6))*.57+.26;
    }else if(a.action==='catch'&&active&&focus?.y>cat.y+.21)sequence='feather';
    const bell=a.surprise?.kind===13?a.surprise:null;
    const occupied=grooming.has(a.action)||isSleeping(a.action)||a.pet||food>=0;
    const look=focus||interest||(occupied||active?null:a.focus);
    ted.update(dt,{action:a.action,sequence,phase,bell,speed,turn:dt>0?angle/dt:0,tipTouch:tailTouch>1e-8?1:0,air,land,light,pet:active?null:a.pet,alert:noise,carrying:a.carrying,focus:look,mouth:audio.mouth,quality,
      onStep(){if(stepTimer<=0){const surface=world.surface(cat);audio.play('step',{surface:surface==='carpet'?'rug':surface});stepTimer=.09;}},
      onLick(){audio.play(({eat:'wet',dry:'dry',drink:'drink',treat:'dry',lick:'lick'})[a.action]||'groom');}});
    tailTouch=Math.max(0,tailTouch-dt);
    a.air=air;a.moving=!!a.route.length;a.alert=noise;
  }
  return a;
}
