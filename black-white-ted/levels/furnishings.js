// Einrichtung für RAUMKAMPF. Lokale Vorderseite +Z, Boden y=0,
// Geometrie in Anteilen der Breite, Höhe und Tiefe des Kollisionskörpers.
// Nur die Simulation bewegt die Objekte im Raum oder löst Treffer aus.
import {landmark} from './furnishings-landmarks.js';
import {workshop} from './furnishings-workshop.js';
import {interior} from './furnishings-interior.js';

const T=window.THREE, PI=Math.PI;
const sides=[-1,1], sin=Math.sin;
const clamp=x=>Math.max(0,Math.min(1,x));
const shadowless=/^(clock|light|sign|canopy|cable|hook|net)$/;
// Quer zu Rampen brauchen stationäre Gehäuse einen Sockel. Räder,
// Bodenplatten und niedrige Geländer folgen hingegen der Fahrbahn.
function placement(p,floor){
  if(!floor?.height)return {x:0,z:0,drop:0};
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw),w=p.width*.47,d=p.depth*.47;
  const at=(x,z)=>{
    const dy=floor.height({x:p.x+c*x+s*z,z:p.z-s*x+c*z,deck:p.deck||p.room===4})-p.baseY;
    return Math.abs(dy)>.76?0:dy;
  };
  const a=at(-w,-d),b=at(w,-d),r=at(-w,d),q=at(w,d);
  const drop=-Math.min(a,b,r,q,0);
  if(p.mobile||p.height<.72||['vehicle','belt','bench','rail','cart','drum','seat'].includes(p.model)){
    return {x:-Math.atan((r+q-a-b)/(4*d)),z:Math.atan((q+b-r-a)/(4*w)),drop:0};
  }
  return {x:0,z:0,drop};
}
function make(stage,index,p,floor){
  const b=stage.batch(),root=b.group,parts=[];
  const {width:w,height:h,depth:d,liftY=0,model,name,slot,room}=p;
  root.name='Raum · '+name;
  root.position.set(p.x,p.baseY+liftY,p.z);root.rotation.y=p.yaw;
  root.scale.set(w,h,d);
  const n=(index*7+room*5+slot*3)%13;
  function part(x,y,z,animate){
    const c=stage.batch(root,[x,y,z]);
    parts.push({c,animate});
    return c;
  }
  // Bauteile, die sich in echten Einheiten drehen, werden in der Drehebene
  // auf dieselbe Länge normiert. So bleiben z.B. runde Sägeblätter rund.
  function wheel(x,y,z,r,speed,impact=3){
    const c=part(0,0,0,(a,t,q,k,m)=>{
      a.rotation.z=t*speed+impact*m;
    });
    // Die Grössenanpassung liegt vor der Rotation. Sonst würde sich ein
    // runder Lüfter in einem schmalen Gehäuse bei jeder Umdrehung verformen.
    const hub=new T.Group();root.add(hub);
    hub.position.set(x,y,z);hub.scale.set(r,r*w/h,1);
    hub.add(c.group);
    return c;
  }
  function pedestal(x=0,y=.5,z=0,width=.095){
    b.box(0,x,y*.5,z,width,y,.19);
    b.box(204,x-width*.15,y*.52,z+.1,width*.32,y*.9,.022);
    b.box(0,x,.034,z,width*2.7,.067,.41);
  }
  function stripe(body,x,y,z,width,height,count=6){
    body.box(0,x,y,z,width,height,.016);
    for(let j=0;j<count;j++)body.box(j%3?'red':247,x+width*((j+.5)/count-.5),y,z+.012,
      width*.53/count,height*.94,.015,0,0,-.41);
  }
  function frame(y=.55,height=.84,z=-.31,depth=.16){
    for(const s of sides){
      b.box(0,.46*s,y,z,.08,height,depth);
      b.box(227,.45*s,y,z+depth*.51,.031,height*.94,.016);
    }
    b.box(0,0,y+height*.5,z,1,.065,depth+.03);
  }
  function badge(body,x,y,z,size=.1){
    body.box('red',x,y,z,size,size*w/h,.024);
    body.box(255,x,y,z+.018,size*.7,size*w/h*.18,.018);
    body.box(255,x,y,z+.018,size*.18,size*w/h*.7,.018);
  }
  const ctx={ink:stage.ink,index,p,b,root,part,wheel,frame,badge,stripe,pedestal,w,h,d,n,name,model,sides};
  if(!landmark(ctx)&&!workshop(ctx))interior(ctx);
  let incline=placement(p,floor),gx=p.x,gz=p.z;
  if(incline.drop>.055){
    const dh=(incline.drop+.055)/h,alt=liftY/h;
    b.box(13,0,-dh*.5-alt,0,.925,dh+.028,.882);
    b.box(133,0,-dh*.518-alt,0,.932,dh*.58,.895);
  }else if(!liftY&&!shadowless.test(model)){
    // Unregelmässiger, kurzer Schlagschatten ohne eigene transparente Ebene.
    const offset=.014/h;
    b.box(32,.027,offset,-.046,.94,.006/h,.81);
    for(let j=0;j<3;j++)b.box(58,.51+.037*j,offset,-.08,.018,.005/h,.64-.14*j,0,-.09);
  }
  if(model==='glass'||model==='postcard'||name==='Abfahrtstafel'||name==='Stromkasten'){
    // Im Rahmen bleiben nach dem ersten Treffer echte Reste der Scheibe,
    // gefaltete Druckblätter oder abgesprungene Schalter liegen.
    const debris=part(0,.021,0,(a,t,q,k,m,s)=>{
      const spread=Math.max(.0001,s,q*(model==='postcard'?.66:1));
      a.scale.set(spread,Math.max(.0001,q+s*.48),spread);
      a.position.y=.024+.399*q*(1-s);a.rotation.x=.45*k;a.rotation.y=.51*q;
    });
    for(let j=0;j<8;j++){
      const a=j*2.4,n=(j%3+1)*.161;
      debris.box(j%3===0?'red':j%2?12:240,.54*Math.cos(a),n*.226,.836*sin(a),
        model==='postcard'?.341:.137,.042,model==='glass'?.41:.223,0,a,n*.74);
    }
  }
  for(const {c} of parts)c.done();
  b.done();
  const phase=slot*2.17+room*.7;
  let motor=0,lastT=-1;
  function update(o,t){
    const elapsed=lastT<0?0:Math.min(.1,t-lastT);lastT=t;
    const m=clamp(o.motion||0),q=sin(PI*(1-m)**.47);
    const shock=stage.settings?.reduced?0:clamp((o.flash||0)/.48);
    const spent=o.spent?1-clamp((m-.39)*2.8):0;
    const stopped=o.spent||o.cooldown>0;
    if(!stopped)motor+=elapsed;
    const kick=shock*sin(39*(1-m));
    const flatten=spent*.84;
    if(o.mobile&&Math.abs(gx-o.x)+Math.abs(gz-o.z)>.07){
      incline=placement(o,floor);gx=o.x;gz=o.z;
    }
    root.position.set(o.x,o.baseY+(o.liftY||0)*(1-flatten),o.z);
    root.rotation.set(incline.x-.048*q,o.yaw||0,incline.z+.049*kick,'YXZ');
    root.scale.set(w*(1+.029*shock),h*(1-flatten),d*(1+.047*q));
    for(const {c,animate} of parts)animate(c.group,motor+phase,q,kick,m,spent,stopped,t);
  }
  return {root,room,name,model,update};
}

// Eine Palette starrer Gelenke pro Raum. Das Gehäuse und alle bewegten
// Teile werden mit genau einem Zeichenaufruf je Raum dargestellt.
// Die gebündelten Möbel teilen sich Material und Skelett. Pro Stück genügen
// zwei Bytes: Deckung im Blickstrahl und Betriebszustand. So blendet ein
// nahes Regal nur seine eigenen Flächen aus, nicht den ganzen Laden.
function furnitureInk(stage){
  const src=stage.ink('vertex');
  if(!src.isShaderMaterial)return src;
  const skin=src.clone();
  skin.uniforms=src.uniforms;
  skin.vertexShader='attribute vec2 furnishing; varying vec2 displayState;\n'+
    src.vertexShader.replace('void main(){','void main(){ displayState=furnishing;');
  skin.fragmentShader='varying vec2 displayState;\n'+src.fragmentShader
    .replace('void main(){',`void main(){
      if(displayState.x<.995 && fract(dot(floor(gl_FragCoord.xy),vec2(.754877,.56984)))>=displayState.x)discard;`)
    .replace(/}\s*$/,`
      if(displayState.y<.45){
        float k=dot(gl_FragColor.rgb,vec3(.35,.5,.15));
        gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(k*.72),1.-displayState.y*1.45);
      }else if(displayState.y>.51){
        gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.07,.07),1.23*(displayState.y-.5));
      }
    }`);
  stage.owned.add(skin);
  return skin;
}

// Schnitt der gedrehten Grundfläche mit dem Sichtkorridor von der Kamera
// zu Hüfte und Kopf. Über Bodenblechen und unter hohen Markisen bleibt er frei.
function covers(eye,a,p){
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw),dx=a.x-eye.x,dz=a.z-eye.z;
  const len2=dx*dx+dz*dz;
  if(len2<.0001)return false;
  const cx=eye.x-p.x,cz=eye.z-p.z;
  const along=(-cx*dx-cz*dz)/len2;
  if(along>1.04||along<-.2)return false;
  const pad=.088+.28*clamp(along);
  const x=c*cx-s*cz,z=s*cx+c*cz,u=c*dx-s*dz||1e-8,v=s*dx+c*dz||1e-8;
  const rx=p.width*.5+pad,rz=p.depth*.5+pad;
  const x0=(-rx-x)/u,x1=(rx-x)/u,z0=(-rz-z)/v,z1=(rz-z)/v;
  const near=Math.max(0,Math.min(x0,x1),Math.min(z0,z1));
  const far=Math.min(.992,Math.max(x0,x1),Math.max(z0,z1));
  if(near>far)return false;
  const bottom=p.baseY+(p.liftY||0),top=bottom+p.height;
  const head=a.y+(a.hero===3?2.26:1.91)-eye.y,low=a.y+.29-eye.y;
  return bottom<eye.y+Math.max(head*near,head*far)&&top>eye.y+Math.min(low*near,low*far);
}

function display(v,visibility=v.visibility??255){
  const layer=v.layer;
  if(!layer)return;
  const p=v.source;
  const state=p.flash>0&&!v.reduceFlash?129+Math.round(126*clamp(p.flash/.48)):p.spent?0:p.cooldown>0?51:128;
  if(state===v.state&&visibility===v.visibility)return;
  v.visibility=visibility;v.state=state;
  const data=layer.array;
  for(let i=v.first;i<v.end;i+=2){data[i]=visibility;data[i+1]=state;}
  if(layer.addUpdateRange){
    if(layer.updateRanges.length<40)layer.addUpdateRange(v.first,v.end-v.first);
    else{layer.clearUpdateRanges();layer.addUpdateRange(0,data.length);}
  }
  layer.needsUpdate=true;
  v.root.visible=visibility>162;
}
function bindRoom(stage,views,material){
  const chunks=[],bones=[];
  let count=0,indices=0;
  for(const v of views){
    const {root}=v;
    v.first=count*2;
    root.updateWorldMatrix(true,true);
    root.traverse(child=>{
      if(!child.isMesh||!child.geometry.attributes.color)return;
      const geometry=child.geometry;
      chunks.push(child);bones.push(child.parent);
      count+=geometry.attributes.position.count;indices+=geometry.index.count;
    });
    v.end=count*2;
  }
  if(!count)return;
  const geometry=new T.BufferGeometry(),vi=new Uint16Array(count*4),wt=new Float32Array(count*4);
  const pos=new Float32Array(count*3),normals=new Float32Array(count*3),rgb=new Float32Array(count*3);
  const idx=count>65535?new Uint32Array(indices):new Uint16Array(indices);
  let base=0,j=0;
  chunks.forEach((mesh,i)=>{
    const src=mesh.geometry;
    src.applyMatrix4(mesh.matrixWorld);
    const {position,normal,color}=src.attributes;
    pos.set(position.array,base*3);normals.set(normal.array,base*3);rgb.set(color.array,base*3);
    for(let k=0;k<position.count;k++){vi[(base+k)*4]=i;wt[(base+k)*4]=1;}
    for(const k of src.index.array)idx[j++]=k+base;
    base+=position.count;
    mesh.removeFromParent();stage.owned.delete(src);src.dispose();
  });
  for(const [key,data,sz] of [['position',pos,3],['normal',normals,3],['color',rgb,3],['skinIndex',vi,4],['skinWeight',wt,4]]){
    geometry.setAttribute(key,new T.BufferAttribute(data,sz));
  }
  geometry.setIndex(new T.BufferAttribute(idx,1));
  const layer=new T.BufferAttribute(new Uint8Array(count*2),2,true);
  layer.setUsage(T.DynamicDrawUsage);geometry.setAttribute('furnishing',layer);
  for(const v of views)v.layer=layer;
  const skeleton=new T.Skeleton(bones);
  const mesh=new T.SkinnedMesh(geometry,material);
  mesh.name='Inventar · '+views[0].room;
  mesh.bind(skeleton);
  mesh.boundingSphere=new T.Sphere();
  stage.owned.add(geometry);stage.owned.add(skeleton);stage.root.add(mesh);
  const box=new T.Box3();
  return {mesh,views,geometry,skeleton,fit(){
    box.makeEmpty();
    for(const v of views)box.expandByPoint(v.root.position);
    box.getBoundingSphere(mesh.boundingSphere);
    mesh.boundingSphere.radius+=6;
  }};
}

export function furnishings(stage,index){
  let objects=[],rooms=[],source,legacy,list=[];
  const material=furnitureInk(stage);
  let elapsed=0,active=false,lastFloor=null;
  const targeted=new Set();
  stage.scene.userData.showFurnishings=(g,camera)=>{
    if(!active||!g?.player||!camera)return;
    targeted.clear();
    for(const e of g.enemies||[])if(e.trapTarget)targeted.add(e.trapTarget);
    if(g.throwAim)targeted.add(g.throwAim);
    if(g.throwLock)targeted.add(g.throwLock);
    if(g.chainChoice?.target)targeted.add(g.chainChoice.target);
    for(const v of objects){
      if(!v?.source)continue;
      const p=v.source;
      const target=targeted.has(p)||targeted.has(p.source)||p===g.roomLink?.setup?.target;
      if(target){
        v.blockedUntil=0;display(v,255);continue;
      }
      const blocked=!p.spent&&covers(camera.position,g.player,p);
      if(blocked)v.blockedUntil=elapsed+.058;
      const remaining=v.blockedUntil-elapsed;
      display(v,remaining>0?19:remaining>-.13?Math.round(19-remaining*1780):255);
    }
  };
  stage.owned.add({dispose(){
    delete stage.scene.userData.showFurnishings;
    targeted.clear();objects=[];rooms=[];list=[];source=legacy=lastFloor=null;
  }});
  function build(list,floor){
    for(const room of rooms){
      room.mesh.removeFromParent();
      for(const res of [room.geometry,room.skeleton]){stage.owned.delete(res);res.dispose();}
    }
    for(const item of objects){
      if(!item)continue;
      item.root.traverse(child=>{
        if(child.geometry&&stage.owned.delete(child.geometry))child.geometry.dispose();
      });
      item.root.removeFromParent();
    }
    lastFloor=floor;
    objects=list.map(p=>p.model==='railcar'?null:make(stage,index,p,floor));
    rooms=[];
    for(let i=0;i<6;i++){
      const batch=bindRoom(stage,objects.filter(v=>v?.room===i),material);
      if(batch)rooms.push(batch);
    }
  }
  stage.jobs.push((game,t)=>{
    elapsed=t;
    const items=game?.roomProps,mounts=game?.roomMounts;
    active=!!items&&!game.challenge&&game.mode!=='challenge'&&game.roomInventory===game.props;
    if(!active){
      for(const {mesh} of rooms)mesh.visible=false;
      for(const v of objects)if(v)v.root.visible=false;
      return;
    }
    if(source!==items||legacy!==mounts||items.length+(mounts?.length||0)!==objects.length){
      list=mounts?[...items,...mounts]:items;
      if(lastFloor!==game.floor||list.length!==objects.length||list.some((p,i)=>p.model!==(objects[i]?.model||'railcar')||
        p.model!=='railcar'&&(p.name!==objects[i]?.name||p.room!==objects[i]?.room)))build(list,game.floor);
      source=items;legacy=mounts;
    }
    for(let i=0;i<objects.length;i++){
      const v=objects[i];if(!v)continue;
      v.source=list[i];v.root.visible=(v.visibility??255)>162;v.reduceFlash=stage.settings?.flashes;
      v.update(list[i],t);display(v);
    }
    for(const bucket of rooms){bucket.mesh.visible=true;bucket.fit();}
  });
}
