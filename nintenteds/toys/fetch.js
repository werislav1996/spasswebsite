// Gemeinsamer Ablauf für Maus, gelernten Ball und die Übung «Ball bringen».
// Der Anker folgt erst dann dem Kopf, wenn der Fang das Spielzeug erreicht.
export function fetchToy(s,model,spec,start,finish){
  const {cat,world}=s,{r}=spec,p=model.position;
  const jaw=new THREE.Vector3();
  let returning=false,blocked=false,checked=false;
  const follow=()=>{
    s.muzzle(p,r);
    model.rotation.set(0,s.yaw()+(spec.id===4?Math.PI/2:0),0);
  };
  function landing(from,yaw=0){
    for(const turn of [0,.52,-.52,1,-1,1.57,-1.57,2.36,-2.36,Math.PI]){
      const a=yaw+turn;
      if(world.free({x:from.x+.395*Math.sin(a),z:from.z+.395*Math.cos(a)},r+.04))
        return {...from,yaw:a,gait:'walk'};
    }
    return null;
  }
  function end(result){
    s.cue(null);
    finish(result);
  }
  function lower(){
    s.cue('drop',null,r,follow);
  }
  function stay(){
    // Während des Aufhebens wurde der Rückweg verstellt. Vor Ort ablegen.
    blocked=true;
    const here=landing(cat,s.yaw());
    if(here && here.yaw!==s.yaw())s.move(here,'drop',1,lower,lower);
    else {s.act('drop',1);lower();}
  }
  function returnHome(){
    returning=true;
    const target=landing(start);
    if(!target || !world.route(cat,target).length){stay();return;}
    s.move(target,'drop',1,lower,stay);
  }
  s.cue('pickup',p,r);
  return {
    get attached(){return s.pose?.follow===follow;},
    update(){
      const {kind,age}=s.pose;
      if(kind==='pickup'){
        if(!checked){
          checked=true;
          if(!s.ted?.head || !world.route(cat,start).length || !landing(start)){end('blocked');return;}
        }
        if(age>=.31 && s.muzzle(jaw,r).distanceTo(p)<.008){
          s.focus=null;
          s.play(spec.sound);
          s.act('carry',2);
          s.cue('carry',null,r,follow);
          follow();
        }else if(age>.65)end('miss');
      }else if(kind==='carry'){
        // Die Kopfhebung ist auch bei einem sehr kurzen Rückweg sichtbar.
        if(!returning && age>=.4)returnHome();
      }else if(kind==='drop' && age>=.32 && p.y<=cat.y+r+.005){
        p.y=cat.y+r;
        s.play('impact',{surface:world.surface(p),volume:.22});
        s.act('stand',1.1);
        end(blocked?'blocked':'home');
      }
    }
  };
}
