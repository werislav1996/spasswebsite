import { specs, still, tether, advance, throwSpeed, clamp, dist } from './mechanics.js';
import { batImpulse } from './contact.js';
import { fetchToy } from './fetch.js';
import { toyModel, coursePiece, cord, shadow } from './objects.js';

const {Vector3}=THREE;
const up=new Vector3(0,1,0);
const yawTo=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const rand=()=>Math.random()*2-1;

export function freePlay(s){
  const {playing:id,world,cat}=s;
  const spec=specs[id];
  if(id===7) return tunnel(s);
  const spot=s.clear(s.pos(0,-.25),.34);
  s.stage({...spot,yaw:0},()=>{
    const pos=s.clear({x:cat.x+.35,y:0,z:cat.z+.73},id===6?.66:still(id)?.47:.24);
    const model=s.add(toyModel(id),pos);
    model.name=spec.name;
    s.aim(pos);
    if(still(id)) stationary(s,spec,model,spot);
    else moving(s,spec,model,spot);
  },'stand',1.37);
}

function tunnel(s) {
  const {tunnelIn,tunnelOut,tunnel}=s.world.spots;
  let reverse=false;
  s.stage({...tunnelIn,yaw:0},()=>{
    s.framing={...tunnel,radius:1.7};
    s.say(specs[7].hint);
    s.input=({type})=>{
      if(type!=='up') return;
      s.locked=true;
      const target=reverse?tunnelIn:tunnelOut;
      s.aim(target);
      s.say('Spitze Ohren, tief ducken …');
      s.play('rustle');
      s.move({...target,gait:'run',straight:true},'look',1,()=>{
        s.play('chirrup');
        s.credit(1,.3,'Tunnel');
        s.say('Tippe für die Rückfahrt.');
        reverse=!reverse;
        s.locked=false;
      });
    };
  });
}

function stationary(s,spec,model,start){
  const p=model.position, id=spec.id;
  let secret=Math.floor(Math.random()*3),found=new Set(),inside=false,scuffed=0;
  let opened=0;
  s.say(spec.hint);
  const tidy=fn=>{s.locked=false;s.say(spec.hint);fn?.();};
  s.input=({type,point,dx,dy,hit})=>{
    if(type!=='up') return;
    let choice=hit('choice');
    if(id===6) {
      s.locked=true;
      const target=inside?{...start,yaw:yawTo(start,p)}:{x:p.x,y:.019,z:p.z,room:s.room,yaw:yawTo(start,p)};
      s.move({...target,jump:true},inside?'sit':'crouch',2,()=>{
        s.play('box'); inside=!inside;
        if(inside) s.credit(1,.3,'Karton');
        s.say(inside?'Tippe, um den Kartoninhaber zu rufen.':spec.hint);
        s.locked=false;
      });
      return;
    }
    if(id===15){
      if(Math.hypot(dx,dy)<32){s.say('Wische über das Brett, damit Ted es hört.');return;}
      s.play('scratch');
      model.rotation.y=.025*(++scuffed%2?1:-1);
      if(scuffed<3){s.say('Noch '+(3-scuffed)+' Mal über das Sisal streichen.');return;}
      scuffed=0;
      s.locked=true;
      s.move(s.approach(p,.32),'scratch',2.1,()=>{
        s.play('tree');s.credit(2,.6,'Krallenpflege');
        s.after(1.9,tidy);
      });
      return;
    }
    if(id===11){
      const lids=model.userData.lids;
      if(choice<0 || lids[choice].position.y>.12){s.say('Tippe direkt auf einen geschlossenen Deckel.');return;}
      const lid=lids[choice];
      lid.position.y=.18;
      lid.rotation.x=1.05;
      s.play('click');
      opened++;
      if(choice!==secret){s.say('Leer. Welcher Deckel wackelt?');return;}
      const treat=s.add(coursePiece('treat'),{x:p.x+lid.position.x,y:p.y+.073,z:p.z+lid.position.z});
      s.locked=true;
      s.move(s.approach(treat.position,.38),'paw',1,()=>{
        s.after(.75,()=>{
          treat.visible=false;
          s.act('eat',1);
          s.play('dry');
          s.state.needs.hunger=Math.max(0,s.state.needs.hunger-3);
          s.finish(4-opened,'Leckerli gefunden',5-opened);
        });
      });
      return;
    }
    if(id===19){
      if(Math.hypot(dx,dy)<24){s.say('Wische die kleinen Stoffbüschel zur Seite.');return;}
      if(choice<0 && point && dist(p,point)<.48) choice=clamp(Math.floor((point.x-p.x+.33)/.22),0,2);
      if(choice<0 || found.has(choice)){
        s.say('Durch die hohen Büschel wischen · '+found.size+'/3');return;
      }
      found.add(choice);
      s.play('rustle');
      for(const strip of model.children){
        if(strip.userData.choice===choice) strip.scale.y*=.28;
      }
      const treat=s.add(coursePiece('treat'),{x:p.x+(choice-1)*.21,y:.058,z:p.z});
      s.locked=true;
      s.move(s.approach(treat.position,.37),'sniff',.8,()=>{
        s.play('sniff');
        s.after(.62,()=>{
          s.act('eat',.75); s.play('dry'); treat.visible=false;
          s.state.needs.hunger=Math.max(0,s.state.needs.hunger-1);
          if(found.size===3) s.finish(3,'Alle Happen erschnuppert',4);
          else {s.locked=false;s.say('Weiterstöbern · '+found.size+'/3');}
        });
      });
    }
  };
  if(id===11) s.tick=()=>{
    const lid=model.userData.lids[secret];
    if(lid.position.y<.12) lid.rotation.z=.053*Math.sin(21*s.time)*Math.pow(Math.max(0,Math.cos(1.8*s.time)),8);
  };
}

function moving(s,spec,model,start){
  const {id,r}=spec, {cat,world,state,mode}=s;
  const p=model.position, v=new Vector3();
  const anchor=p.clone(), aim=p.clone(), axis=new Vector3(), spin=new Vector3();
  let lastPull=null;
  // Auch nach dem letzten Punkt klingt der Impuls bis zur Ergebnisblende aus.
  s.coast=true;
  let sign=0, n=0, attempts=0, variation=0, delay=0, chase=false;
  let held=false, fetch=null, surge=0, distance=0, motor=false;
  let attempt=0,lastPin=-Infinity,lastDuck=-Infinity,passedAt=-Infinity;
  const feather=id===3 || id===16,soft=id===10 || id===12;
  const retrieve=id===4 || id===1 && (state.tricks[8]||0)>=3;
  let fresh=false, prepared=false, attention=0, seen=0, cooldown=0;
  p.y=id===17?.002:id===3?.43:id===16?.52:r;
  aim.copy(p);
  const shade=s.add(shadow(id===12?.24:r*1.07));
  const line=id===0?s.add(cord(0xe16953,40)):id===3 || id===16?s.add(cord(0xd59355)):null;
  const trail=Array.from({length:40},()=>p.clone());

  const instruction=()=>{
    if(mode===0) s.say('Feder in Bögen ziehen · '+n+'/4 gefangen');
    else if(mode===1) s.say('Wische zum Werfen · '+n+'/3 Bälle');
    else s.say(spec.hint);
  };
  instruction();
  function noise(){
    if(s.time>=cooldown){s.play(spec.sound);cooldown=s.time+.21;}
  }
  function launch(){
    // Ein neuer Wurf entwertet auch eine noch ausstehende Ankunft.
    if(chase)s.act('stand',.22);
    s.swing=null;
    s.cue(null);
    fetch=null;
    chase=false;
    prepared=false;
    fresh=true;
    attempt++;
    attempts++;
    if(id!==2)noise();
    delay=feather?.33:.18+(1-spec.appeal)*.44;
  }
  function pointAt(point){
    if(!point) return;
    const max=id===16?.41:2.12;
    const center=id===16?anchor:start;
    const scale=Math.min(1,max/Math.max(.001,dist(center,point)));
    let x=center.x+(point.x-center.x)*scale,z=center.z+(point.z-center.z)*scale;
    const radius=tether(id)?.235:Math.max(.085,r);
    // Bei einem Zug über ein Möbel gleitet die Feder noch bis zur Kante.
    // Den Weg über freie Achsen erhalten, damit sie dort nicht kleben bleibt.
    if(tether(id)&&!world.free({x,z},radius)){
      if(world.free({x,z:aim.z},radius))z=aim.z;
      else if(world.free({x:aim.x,z},radius))x=aim.x;
      else for(let i=0;i<8&&!world.free({x,z},radius);i++){
        x+=(center.x-x)*.23;z+=(center.z-z)*.23;
      }
    }
    if(world.free({x,z},radius)) {
      const dx=x-aim.x,dz=z-aim.z;
      distance+=Math.hypot(dx,dz);
      if(Math.abs(dx)>.028 && Math.sign(dx)!==sign) {
        if(sign)variation++;
        sign=Math.sign(dx);
      }
      if(feather && Math.hypot(dx,dz)>.012){
        const direction=new Vector3(dx,0,dz).normalize();
        if(!s.swing && lastPull && lastPull.dot(direction)<-.35 && s.time-lastDuck>.85){
          // Beim Richtungswechsel ducken. Die Feder bleibt unter dem Finger.
          lastDuck=s.time;
          chase=false;
          attempt++;
          s.act('crouch',.38);
          delay=.23;
        }
        lastPull=direction;
      }
      aim.x=x; aim.z=z;
      aim.y=id===17?.002:id===16?.49:id===3?.4+.1*Math.sin(s.time*3.8):r;
    }
  }
  s.cancel=()=>{
    held=false;
    if(id===16) aim.copy(anchor).setY(.49);
  };
  s.input=({type,point,dx,dy,seconds,throwScale})=>{
    if(fetch?.attached) return false;
    if(type==='down'){
      held=true;
      if(!fresh) distance=0;
      return;
    }
    if(type==='move' && held && (tether(id) || id===10 || id===12)){
      if(Math.hypot(dx,dy)<7)return;
      pointAt(point);
      if(tether(id) && distance>.18 && !fresh) launch();
      return;
    }
    if(type!=='up') return;
    held=false;
    const length=Math.hypot(dx,dy);
    if(tether(id)) {
      if(length>7||id===17)pointAt(point);
      if(id===16) aim.copy(anchor).setY(.49);
      if(distance>.12 && length>12 && !fresh) launch();
      if(!fresh && mode===0) s.say('Zieh die Feder ein Stück weiter.');
      return;
    }
    if(id===8){
      motor=!motor;
      if(!motor) {v.set(0,0,0);s.say('Tippe, um den Käfer wieder zu starten.');return;}
      s.say('Der Käfer läuft. Tippen hält ihn an.');
    }
    if(id===10 || id===12) {pointAt(point); launch(); return;}
    const swipe=length*throwScale;
    if(mode===1 && swipe<26){s.say('Ziehe den Finger ein Stück und lass los.');return;}
    // Bildschirmrichtung in die waagrechte Kameraebene projizieren. Ein Wurf bleibt
    // dadurch bei um 180 Grad gedrehter Kamera vorhersagbar.
    s.camera.updateMatrixWorld();
    axis.setFromMatrixColumn(s.camera.matrixWorld,0).setY(0).normalize();
    const forward=spin.crossVectors(up,axis).normalize();
    const power=throwSpeed(spec,swipe/Math.max(seconds,.07));
    if(swipe>14) {
      v.copy(axis).multiplyScalar(dx).addScaledVector(forward,-dy).normalize().multiplyScalar(power);
    } else if(point && dist(p,point)>.12) v.copy(point).sub(p).setY(0).normalize().multiplyScalar(1.15);
    else v.set(.72*rand(),0,-1.05);
    if(id===4) v.multiplyScalar(1.65);
    v.y=id===18?3.78:id===9?1.95:id===4 || id===8 || id===14?0:power*.4;
    surge=id===9?2.7:id===4?1.1:0;
    launch();
  };
  function score(){
    if(!fresh) return;
    n++;
    fresh=false;
    distance=0;
    if(mode===0 && n>=4) {
      const points=40+Math.min(20,variation*2)+Math.round(20*attention/Math.max(.1,seen))+Math.round(20*n/Math.max(n,attempts));
      return s.finish(points,'Vier Fänge · '+points+' Punkte',7+Math.floor(points/30));
    }
    if(mode===1 && n>=3) return s.finish(30+Math.round(30*n/Math.max(attempts,n)),'Drei Bälle im Spiel',8);
    if(mode<0) s.credit(1,.3,spec.name);
    instruction();
  }
  function miss(){
    chase=false;
    s.act('stand',.4);
    s.cue('miss',p,r);
    // Die Pfoten schwingen aus. Der Finger darf schon den nächsten Zug machen.
    delay=feather?.31:.22;
  }
  function unreachable(){
    chase=fresh=false;
    s.say('Ausser Reichweite · Wische das Spielzeug zurück.');
  }
  function collect(){
    fetch=fetchToy(s,model,spec,start,result=>{
      fetch=null;
      chase=false;
      if(result==='miss')miss();
      else if(result==='blocked'){
        fresh=false;
        s.say('Der Rückweg ist zu eng. Das Spielzeug bleibt hier.');
      }else {
        v.set(0,0,0);
        score();
      }
    });
  }
  function swat(kind){
    const catching=kind==='catch';
    let pinned=false;
    s.cue(kind,p,r);
    s.reach(model,spec,catching,(hit,age)=>{
      if(!hit){miss();return;}
      if(tether(id)){
        // Ein Fang lenkt den Zug ab, ohne das Spielzeug zu versetzen.
        if(feather)v.addScaledVector(hit.velocity,.4).clampLength(0,1.5);
        else aim.addScaledVector(hit.velocity,.035);
      }else{
        if(kind==='pin' && age<.245){
          // Zum Festhalten muss die Zehenkuppe am Ball bleiben. Für
          // einen streifenden Schlag genügt der durchlaufene Kontakt.
          if(!pinned && hit.separation<=r+.046 && hit.relative.dot(hit.normal)>0){
            v.set(0,0,0);
            pinned=true;
          }
          return false;
        }
        if(!batImpulse(v,hit,spec))return false;
        motor=false;
        surge=0;
      }
      s.play(spec.sound);
      score();
      chase=false;
      delay=1.1;
      if(!tether(id) && ['kick','wave','paw'].includes(spec.reaction)){
        const current=attempt;
        s.after(.52,()=>{if(attempt===current)s.act(spec.reaction,1.05);});
      }
    });
  }
  function pursue(){
    if(chase || !fresh || delay>0 || fetch || soft && held)return;
    if(p.y>.92 || v.length()>3.25)return;
    const d=dist(cat,p),yaw=s.yaw();
    const cross=!retrieve && !soft && !tether(id) && p.y<.25 &&
      Math.abs(v.x*Math.cos(yaw)-v.z*Math.sin(yaw))>.48 && s.time-passedAt>.7;
    // Bei einem Querwurf kann Ted die Bahn bereits vor dem Körper kreuzen.
    // Bei längeren Wegen wird nur die Anlaufstelle vorgehalten, nie die Pfote.
    const lead=p.clone().addScaledVector(v,.18);
    const along=(lead.x-cat.x)*Math.sin(yaw)+(lead.z-cat.z)*Math.cos(yaw);
    const across=(lead.x-cat.x)*Math.cos(yaw)-(lead.z-cat.z)*Math.sin(yaw);
    if(cross && along>.28 && along<.56 && Math.abs(across)<.19){
      chase=true;
      passedAt=s.time;
      s.act('bat',1);
      swat('cross');
      return;
    }
    if(!prepared && Math.random()>.5+.3*spec.appeal+.002*state.needs.curiosity+.015*Math.min(8,state.preferences.toys[id]||0)){
      prepared=true;
      delay=.5; s.act('crouch',.52); return;
    }
    prepared=false;
    const point=cross && world.free(lead,r+.015)?lead:p;
    const target=s.approach(point,retrieve?.395:id===12?.16:id===10?.32:.43);
    if(!target){unreachable();return;}
    target.gait=d>1.18?'run':id===4 || id===8?'creep':'walk';
    const current=attempt;
    chase=true;
    const catching=feather || id===18 && p.y>.26;
    const action=retrieve?'sniff':soft?spec.reaction:catching?'catch':'bat';
    s.move(target,action,1.06,()=>{
      if(current!==attempt)return;
      if(dist(cat,p)>.7){miss();return;}
      if(retrieve){
        if(surge>0 || v.length()>.24 || Math.abs(dist(cat,p)-.395)>.06){miss();return;}
        collect();
      }else if(soft){
        // Der Bär liegt an der Wange, das breite Kissen unter beiden Pfoten.
        s.after(.22,()=>{
          if(current!==attempt)return;
          chase=false;
          if(!held && dist(cat,p)<.43){
            s.play(spec.sound);
            score();
          }
        });
      }else if(catching)swat('catch');
      else if(!tether(id) && id!==14 && v.length()<.4 && s.time-lastPin>1.5){
        lastPin=s.time;
        swat('pin');
      }else {
        const passing=cross && v.length()>.4;
        if(passing)passedAt=s.time;
        swat(passing?'cross':'bat');
      }
    },unreachable);
  }
  function string(){
    if(!line) return;
    const a=line.geometry.attributes.position;
    if(id===0){
      if(dist(p,trail[0])>.043){const last=trail.pop();trail.unshift(last.copy(p));}
      for(let i=0;i<a.count;i++) a.setXYZ(i,trail[i].x,.026,trail[i].z);
    } else {
      const tip=id===3?aim:anchor;
      for(let i=0;i<a.count;i++){
        const u=i/(a.count-1);
        a.setXYZ(i,p.x+(tip.x-p.x)*u,p.y+.05+(1.09-p.y)*u-.12*Math.sin(Math.PI*u),p.z+(tip.z-p.z)*u);
      }
    }
    a.needsUpdate=true;
  }
  s.tick=dt=>{
    delay-=dt;
    if(s.pose && !fetch && s.pose.age>.87)s.cue(null);
    fetch?.update();
    if(fetch?.attached){
      v.set(0,0,0);
    }else if(tether(id) || soft){
      const spring=id===16?40:id===17?260:68;
      const damping=id===16?2.4:id===17?23:11;
      const parts=Math.ceil(dt*90);
      for(let i=0;i<parts;i++){
        const h=dt/parts;
        v.addScaledVector(axis.copy(aim).sub(p),spring*h).multiplyScalar(Math.exp(-damping*h));
        p.addScaledVector(v,h);
      }
      if(id===16 || id===3) {
        model.rotation.z=clamp(v.x*.35,-.91,.91)+.11*Math.sin(5*s.time);
        model.rotation.x=-.19*v.z;
        if(!held) aim.y=(id===16?.49:.41)+Math.sin(3*s.time)*.026;
        if(id===16 && held) aim.y=.49+.46*dist(aim,anchor)**2;
      }
      if(id===12) model.scale.y=dist(p,cat)<.27?.68+.1*Math.sin(10*s.time):1;
    } else {
      if(id===8 && motor){
        const yaw=1.75*s.time+Math.sin(s.time*.8)*1.75;
        v.x=Math.sin(yaw)*.59;v.z=Math.cos(yaw)*.59;
        model.rotation.y=yaw;
      }
      if(surge>0){
        surge-=dt;
        if(id===9){
          model.rotation.x=.45*Math.sin(21*s.time);
          if(p.y<=r+.006 && v.y<.2){v.y=1.1+Math.random()*.44;v.x=rand()*.7;noise();}
        }
        if(id===4) {
          v.x+=Math.sin(14*s.time)*dt*3.2;
          model.rotation.y=Math.atan2(v.x,v.z);
        }
      }
      advance(p,v,spec,dt,world,(dx,dz)=>{
        const d=Math.hypot(dx,dz);
        if(!d || id===4 || id===8 || id===9) return;
        if(id===14) {
          model.rotation.y=Math.atan2(dx,dz);
          model.rotation.x+=d/r;
        } else model.rotateOnWorldAxis(axis.set(dz,0,-dx).normalize(),d/r);
      },(impact,surface)=>{
        if(impact>1.08)s.play('impact',{surface,volume:clamp(impact*.15,.16,.62)});
      });
    }
    if(fresh) {
      seen+=dt;
      if(dist(cat,p)<1.57) attention+=dt;
    }
    const surface=world.surface(p);
    const height=surface==='carpet'?.024:surface==='wood'&&world.roomAt(p)===5?.035:.005;
    if(id===17) p.y=aim.y=height;
    shade.position.set(p.x,height,p.z);
    shade.material.opacity=.22/(1+Math.max(0,p.y-r)*4);
    string();
    if(!fetch?.attached && !s.done) {
      s.focus=p;
      pursue();
      if(!held) {
        const d=dist(p,cat);
        s.framing={x:(p.x+cat.x)*.5,y:.24,z:(p.z+cat.z)*.5,room:world.roomAt(cat),radius:clamp(.78+d*.53,1.23,2.82)};
      }
    } else {s.focus=null;s.framing=null;}
  };
}
