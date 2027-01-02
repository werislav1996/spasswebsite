import {fetchToy} from './fetch.js';
import {specs,dist,clamp,trickNames,missionNames,gestureHelp,gestures,matchesGesture,aptitude,missionMatches} from './mechanics.js';
import {carton,toyModel,coursePiece,release} from './objects.js';


const cameraYaw=(s)=>Math.atan2(s.camera.position.x-s.cat.x,s.camera.position.z-s.cat.z);
function at(s,x,z,y=0){
  const c=s.world.centers[4];
  return {x:c.x+x,y,z:c.z+z,room:4};
}
function look(a,b){return Math.atan2(b.x-a.x,b.z-a.z);}
function marker(s,p,i){
  const m=s.add(coursePiece('mat'),p);
  m.userData.choice=i;
  return m;
}

export function hiding(s){
  const start=at(s,0,-1.08);
  s.stage({...start,yaw:0},()=>{
    const boxes=[-1,0,1].map((x,i)=>{
      const box=s.add(carton(true),at(s,x,.11));
      box.userData.choice=i;
      return box;
    });
    const curtain=s.add(coursePiece('curtain'),at(s,0,.09));
    s.framing={...at(s,0,.02,.28),radius:1.85};
    let secret=-1,round=0,errors=0,uncover=0,guessable=false,reveal=0;
    function hide(){
      guessable=false;
      s.say('Augen zu … Ted sucht sein Versteck.');
      s.locked=true;
      curtain.visible=true;
      curtain.scale.y=1;
      uncover=0;reveal=0;
      for(const box of boxes){
        box.scale.y=1;
        box.userData.flaps.forEach((h,i)=>h.rotation.z=(i?-1:1)*.21);
        box.userData.choice=boxes.indexOf(box);
      }
      const previous=secret;
      secret=previous<0?Math.floor(Math.random()*3):(previous+1+Math.floor(Math.random()*2))%3;
      const pos=boxes[secret].position;
      s.move({...at(s,secret-1,-.88),yaw:0},'crouch',.4,()=>{
        s.after(.4,()=>s.move({x:pos.x,y:.02,z:pos.z,room:4,jump:true,straight:true,yaw:0},'lie',60,()=>{
          s.play('box');
          uncover=s.time+.7;
        }));
      });
    }
    hide();
    s.tick=()=>{
      if(reveal){
        const u=clamp((s.time-reveal)*2.6,0,1);
        boxes[secret].userData.flaps.forEach((h,i)=>h.rotation.z=(i?-1:1)*(.21+1.36*u));
      }
      if(!uncover || s.time<uncover) return;
      if(curtain.visible){
        curtain.scale.y=clamp(1-(s.time-uncover)*2,.001,1);
        if(curtain.scale.y<.002){
          guessable=true; s.locked=false; curtain.visible=false;
          s.say('Welcher Karton raschelt? · '+(round+1)+'/2');
        }
      } else if(guessable){
        const phase=(s.time-uncover)%3.7;
        const box=boxes[secret];
        box.rotation.z=phase>.48&&phase<1.15?.023*Math.sin((phase-.48)*19):0;
        if(phase>.48 && phase<1.15 && !box.userData.sounded) {
          s.play('paper'); box.userData.sounded=true;
        } else if(phase>1.16) box.userData.sounded=false;
      }
    };
    s.input=({type,hit})=>{
      if(type!=='up' || !guessable) return;
      const choice=hit('choice');
      if(choice<0){s.say('Tippe auf einen der drei Kartons.');return;}
      if(choice!==secret){
        errors++; boxes[choice].scale.y=.54; boxes[choice].userData.choice=-1;
        s.play('box'); s.say('Der ist leer. Achte auf das Wackeln.');
        return;
      }
      guessable=false;s.locked=true;
      boxes[choice].rotation.z=0;
      reveal=s.time;
      s.act('wave',1.6);s.play('trill');
      if(++round===2) {
        s.say('Erwischt!');
        s.after(.48,()=>s.finish(10-errors*2,'Zweimal entdeckt',8-errors));
        return;
      }
      s.say('Gefunden! Noch eine Runde …');
      s.after(1.52,()=>{
        const exit=at(s,choice-1,-.88);
        s.move({...exit,jump:true,straight:true},'stand',.5,hide);
      });
    };
  });
}

export function hunt(s){
  s.stage({...at(s,0,-1.06),yaw:0},()=>{
    const cells=[[-1.01,-.49],[1.01,-.49],[0,.14],[-.84,.93],[.84,.93]].map(([x,z],i)=>marker(s,at(s,x,z),i));
    s.framing={...at(s,0,0,.18),radius:1.75};
    const snacks=new Map();
    let found=0;
    s.say('Verstecke drei Happen auf den Pfoten · 0/3');
    function search(){
      if(found===3){
        s.act('lick',1.4);s.finish(3,'Alle drei Happen gefunden',7);return;
      }
      const remaining=cells.filter(c=>!c.userData.visited);
      const closest=remaining.sort((a,b)=>dist(a.position,s.cat)-dist(b.position,s.cat))[0];
      const treat=snacks.get(closest.userData.choice);
      s.aim(closest.position);
      s.move({...s.approach(closest.position,.395),gait:'creep'},'sniff',1,()=>{
        s.play('sniff');closest.userData.visited=true;
        s.after(.88,()=>{
          closest.scale.setScalar(.64);
          if(treat){
            s.act('eat',.85);s.play('dry');treat.visible=false;
            s.state.needs.hunger=Math.max(0,s.state.needs.hunger-2);
            s.say('Erschnuppert · '+(++found)+'/3');
          } else {s.act('tilt',.57); s.play('query');}
          s.after(treat?.95:.57,search);
        });
      });
    }
    s.input=({type,hit})=>{
      if(type!=='up') return;
      const i=hit('choice');
      if(i<0 || snacks.has(i)){s.say('Tippe auf eine freie Pfote · '+snacks.size+'/3');return;}
      const p=cells[i].position;
      snacks.set(i,s.add(coursePiece('treat'),{x:p.x,y:.04,z:p.z}));
      snacks.get(i).scale.setScalar(1.75);
      s.play('click');
      s.say('Happen versteckt · '+snacks.size+'/3');
      if(snacks.size===3) {
        s.locked=true;s.say('Ted folgt seiner Nase …');
        s.after(.7,search);
      }
    };
  });
}

export function course(s){
  const {tunnelIn,tunnelOut}=s.world.spots;
  s.stage({...tunnelIn,yaw:0},()=>{
    const hurdle=at(s,-.89,.32),beam=at(s,.2,-.87),end=at(s,1.07,.68,.101);
    s.add(coursePiece('bar'),hurdle);
    s.add(coursePiece('beam'),beam);
    s.add(toyModel(12),end);
    const stops=[
      {...tunnelOut,gait:'run',straight:true},
      {...at(s,-.89,1.02),yaw:Math.PI},
      {...at(s,-.89,-.37),jump:true,straight:true},
      {...at(s,-.44,-.87,.26),yaw:Math.PI*.5,jump:true,straight:true},
      {...at(s,.84,-.87,.26),gait:'creep',straight:true,yaw:1.57},
      {...at(s,1.07,-.2),jump:true,straight:true},
      {...at(s,1.07,.68,.194),jump:true,straight:true,yaw:0},
    ];
    const labels=['Ab durch den Tunnel','Anlauf zur Hürde','Über die Hürde','Auf das Podest',
      'Über den Steg','Absteigen','Aufs Zielkissen'];
    const gestures=[0,3,5,5,3,0,5];
    let index=0,mistakes=0;
    const fleece=s.add(toyModel(3),tunnelOut);
    function hint(){
      const i=gestures[index];
      s.say(labels[index]+' · '+['Wische ↓','','','Wische →','','Wische ↑'][i]+' · '+(index+1)+'/7');
      fleece.position.copy(stops[index]); fleece.position.y+=.42;
      s.focus=fleece.position;
      const to=stops[index];
      s.framing={x:(s.cat.x+to.x)*.5,z:(s.cat.z+to.z)*.5,y:.31,room:4,radius:clamp(.81+dist(s.cat,to)*.45,1.3,2.04)};
    }
    hint();
    s.tick=()=>{fleece.rotation.z=.24*Math.sin(s.time*4);};
    s.input=({type,points})=>{
      if(type!=='up') return;
      if(!matchesGesture(gestures[index],points)){
        s.play('query');s.act('tilt',.62);mistakes++;return;
      }
      s.play('feather');s.locked=true;
      s.move(stops[index],index===6?'knead':'stand',index===6?3:.55,()=>{
        s.locked=false;
        if(++index===stops.length){
          fleece.visible=false;
          return s.finish(Math.max(1,14-mistakes),'Parcours geschafft',10);
        }
        hint();
      });
    };
  },'crouch',1.54);
}

export function bubbles(s){
  const start=s.clear(s.pos(0,-.15),.36);
  s.stage({...start,yaw:0},()=>{
    let n=0, attempts=0;
    const bubbles=[];
    let target=null,wait=0;
    function hint(){s.say('Tippe auf den Boden und puste Blasen · '+n+'/5');}
    hint();
    s.input=({type,point})=>{
      if(type!=='up' || bubbles.length>=7) return;
      attempts++;
      const p=point && dist(point,start)<1.76 && s.world.free(point,.16)?point:s.clear({
        x:start.x+(Math.random()-.5)*1.38,z:start.z+.5+Math.random()*.4,y:0},.20);
      const bubble=s.add(coursePiece('bubble'),p);
      bubble.position.y=.17;
      bubbles.push({model:bubble,birth:s.time,origin:bubble.position.clone(),phase:Math.random()*6.28});
      s.play('toy');
    };
    function pop(b,score){
      if(!bubbles.includes(b)) return;
      bubbles.splice(bubbles.indexOf(b),1);
      s.play('pop');
      release(b.model);
      if(score){
        ++n;hint();
        if(n===5) s.finish(50+Math.round(50*n/attempts),'Fünf Blasen erwischt',8);
      }
    }
    s.tick=dt=>{
      wait-=dt;
      for(const b of [...bubbles]) {
        const age=s.time-b.birth;
        const p=b.model.position;
        p.x=b.origin.x+.112*Math.sin(1.5*age+b.phase);
        p.z=b.origin.z+.103*Math.cos(1.7*age+b.phase);
        p.y=.19+age*.105+.028*Math.sin(age*4+b.phase);
        b.model.quaternion.copy(s.camera.quaternion);
        b.model.scale.setScalar(clamp(age*3,.15,1)*(1+.055*Math.sin(age*4)));
        if(age>5.7) pop(b,false);
      }
      if(!target && wait<=0 && bubbles.length) {
        const b=bubbles.slice().sort((a,b)=>dist(a.model.position,s.cat)-dist(b.model.position,s.cat))[0];
        target=b;
        const p=b.model.position;
        s.focus=p;
        s.move({...s.approach(p,.43),gait:'run'},'catch',.7,()=>{
          s.reach(b.model,{r:.106},true,hit=>{
            if(hit && bubbles.includes(b))pop(b,true);
            target=null; s.focus=null; wait=.42;
          });
        });
      }
    };
  },'stand',1.6);
}


export const ranks=['Teilnahme','Bronze','Silber','Gold'];
export function showcase(s){
  const poses=['sit','lie','paw','otherPaw',null,'rear'];
  const order=[0,1,2,3,5];
  for(let i=4;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [order[i],order[j]]=[order[j],order[i]];
  }
  s.stage({...at(s,0,-.25),yaw:0},()=>{
    let round=0,hits=0;
    const hint=()=>s.say((round+1)+'/5 · '+trickNames[order[round]]+' · '+gestureHelp[order[round]]+' '+gestures[order[round]]);
    hint();
    s.input=({type,points})=>{
      if(type!=='up')return;
      const id=order[round];
      const correct=matchesGesture(id,points)&&(id!==0||!matchesGesture(1,points));
      s.locked=true;
      if(correct)hits++;
      s.say((correct?'Bravo!':'Daneben')+' · '+hits+' Treffer');
      s.act(correct?poses[id]:'tilt',1.3);
      s.play(correct?'reply':'query');
      s.after(1.35,()=>{
        if(++round<order.length){s.locked=false;hint();return;}
        const rank=Math.max(0,hits-2);
        s.state.scores.cup=Math.max(s.state.scores.cup||0,rank);
        s.finish(hits,'Wohnzimmerpokal · '+ranks[rank]+' · '+hits+'/5',hits*2);
      });
    };
  });
}

export function training(s){
  const {option:id,cat,state}=s;
  const start=at(s,0,-.68);
  s.stage({...start,yaw:0},()=>{
    let misses=0,prop=null,fetch=null;
    const target=id===11?at(s,1.02,-.21):at(s,0,.65);
    if(id===6) prop=s.add(coursePiece('hoop'),at(s,0,-.025));
    if(id===7) prop=s.add(toyModel(12),{...target,y:.101});
    if(id===8) prop=s.add(toyModel(1),{...target,y:.062});
    if(id===11) prop=marker(s,target,0);
    s.framing={...at(s,0,.02,.26),radius:1.35};
    s.aim(prop?.position);
    const previous=state.tricks[id]||0;
    const instruction=gestureHelp[id]+' '+gestures[id];
    const hint=()=>s.say(instruction+' · '+Math.min(previous,3)+'/3');
    if(s.variant==='spoken'&&previous>=3){
      s.locked=true;
      s.say(trickNames[id]+' …');
      s.play('reply');
      perform();
    }else hint();
    s.tick=()=>fetch?.update();
    function passed(){
      const count=state.tricks[id]=previous+1;
      s.focus=null;
      // Die Belohnung folgt der ausgeführten Bewegung. Zum ersten Mal nach
      // drei geglückten Versuchen kann der Ball auch im freien Spiel apportiert werden.
      const message=trickNames[id]+(count===3?' gelernt!':count>3?' sitzt!':' · '+count+'/3');
      s.finish(1,message,count===3?10:4);
    }
    function perform(){
      const poses=['sit','lie','paw','otherPaw','spin','rear',null,null,null,'roll'];
      if(poses[id]) {
        s.act(poses[id],2.15);
        s.after(1.9,passed);
      } else if(id===6 || id===7){
        s.move({...target,jump:true,straight:true,y:id===6?0:.191},id===6?'look':'knead',1.66,()=>s.after(.65,passed));
      } else if(id===8){
        s.move(s.approach(prop.position,.395),'sniff',1,()=>{
          fetch=fetchToy(s,prop,specs[1],start,result=>{
            fetch=null;
            if(result==='home')passed();
            else {
              s.locked=false;
              s.focus=prop.position;
              s.say('Noch einmal · '+instruction);
            }
          });
        });
      } else if(id===10){
        const a=cameraYaw(s);
        const p=s.clear({x:cat.x+Math.sin(a)*.85,z:cat.z+Math.cos(a)*.85,y:0},.23);
        s.move({...p,yaw:a,gait:'run'},'sniff',1.33,()=>s.after(.64,passed));
      } else {
        s.move(target,'sit',1.44,()=>s.after(.5,passed));
      }
    }
    s.input=({type,points})=>{
      if(type!=='up') return;
      if(!matchesGesture(id,points)) {
        s.say('Noch einmal · '+instruction);
        s.act('tilt',.8); return;
      }
      if(Math.random()>=aptitude(state,id,misses)){
        misses++;
        s.play('query');s.act('look',.85);
        s.say('Ted überlegt … '+instruction);
        return;
      }
      s.locked=true;
      s.say(trickNames[id]+' …');
      s.play('reply');perform();
    };
  },'stand',1.38);
}

export function photography(s){
  const {option:id,cat,world}=s;
  const spot=id===2?'window':id===4?'box':'';
  const pose=['yawn','blink','sit','look','sleep'][id];
  let ball=null;
  const prompt=()=>s.say(missionNames[id]+' · '+(id<2?'Tippe für die Pose, dann fotografiere.':'Jetzt fotografieren.'));
  const ready=()=>{
    if(id===3){
      ball=s.add(toyModel(1),{x:cat.x+.29,y:.062,z:cat.z+.46});
      s.focus=ball.position;
    }
    prompt();
  };
  if(spot){
    s.say('Ted geht in Position …');
    s.move(world.spots[spot],pose,56,ready);
  } else if(id===3){
    s.stage({...s.clear(s.pos(0,-.34),.27),yaw:0},ready,'sit',1.09);
  } else {
    prompt();
    s.input=({type,dx,dy})=>{
      if(type==='up' && Math.hypot(dx,dy)<23) {
        s.act(pose,id===0?3:2.5);
        if(id===0) s.play('yawn');
      }
      // Beim Antippen die Pose zeigen. Die Zweifingergeste bleibt der Kamera vorbehalten.
    };
  }
  s.photo=meta=>{
    const near=spot && dist(cat,world.spots[spot])<.24 && Math.abs(cat.y-world.spots[spot].y)<.16;
    const withBall=ball && dist(cat,ball.position)<.91 &&
      Math.abs(ball.position.y-cat.y)<.27 && inFrame(ball.position,s.camera);
    if(!missionMatches(id,{...meta,spot:near?spot:''},withBall)){
      s.notify('Foto gespeichert. Probier die Aufgabe noch einmal.'); return false;
    }
    stateMission(s.state,id);
    s.finish(1,'Fotomission erfüllt',7);
    return true;
  };
}

function inFrame(position,camera){
  camera.updateMatrixWorld();
  const v=position.clone().project(camera);
  return Math.abs(v.x)<1 && Math.abs(v.y)<1 && Math.abs(v.z)<1;
}
function stateMission(state,id){
  const key='photo'+id;
  state.scores[key]=(state.scores[key]||0)+1;
}
