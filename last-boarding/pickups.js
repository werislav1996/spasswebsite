'use strict';
// Keep a bounded pool, including the item put down when the active slot changes.
window.makeBoardingDrops=function({T,scene,calm,gear,floorAt,canReach,choose}){
  const button=document.getElementById('pickup');
  const line=button.querySelector('strong'),shape=button.querySelector('path');
  const items=[],pool=[],kit=window.boardingKit;
  let nearest=null,grace=0;
  const ringShape=new T.RingGeometry(.49,.525,28);
  const ringPaint=new T.MeshBasicMaterial({color:0xffdc68,side:T.DoubleSide,transparent:true,opacity:.9});
  function model(id,mods){
    let item=pool.find(candidate=>!candidate.active);
    if(!item){
      const ring=new T.Mesh(ringShape,ringPaint);
      ring.rotation.x=-Math.PI/2;
      item={ring};pool.push(item);scene.add(ring);
    }
    if(item.id!==id||!kit.same(item.mods,mods)){
      if(item.prop)scene.remove(item.prop);
      item.prop=window.createGearProp(T,id,mods);
      item.prop.scale.setScalar(.72);
      item.rest=.012+item.prop.userData.size.x*.36;
      scene.add(item.prop);
    }
    Object.assign(item,{id,mods,active:true});return item;
  }
  function remove(i){
    const item=items.splice(i,1)[0];
    item.active=false;item.ring.visible=item.prop.visible=false;
    if(nearest===item){nearest=null;button.hidden=true;}
  }
  function put(id,x,z,clock,record,ammo){
    if(items.length>=5)remove(0);
    const item=model(id,kit.normalize(id,record)),y=floorAt(z);
    Object.assign(item,{x,y,z,time:clock,ammo});
    item.prop.position.set(x,y+.68,z);
    item.ring.position.set(x,y+.012,z);
    item.prop.visible=true;item.ring.visible=false;
    items.push(item);
  }
  function update(clock,p,allowed,ids,loadout){
    let best=1.95,next=null;
    for(let i=items.length-1;i>=0;i--){
      const m=items[i],age=clock-m.time;
      if(age>35){remove(i);continue;}
      const d=Math.hypot(m.x-p.x,m.z-p.z),f=calm?1:Math.min(1,age/.55);
      m.prop.visible=d<13;
      if(m.prop.visible){
        const bounce=f<.62?.68*(1-(f/.62)**2):.13*Math.sin((f-.62)*Math.PI/.38);
        m.prop.position.y=m.y+m.rest+bounce+(.14-m.rest)*(1-f);
        m.prop.rotation.set(0,.84+f*.53,Math.PI*.5*f);
      }
      m.ring.visible=allowed&&d<5.5&&f>.6;
      if(!allowed||clock<grace||d>best||(next&&d===best)||f<.6||ids.some((id,j)=>id===m.id&&kit.same(loadout[j].mods,m.mods)))continue;
      if(canReach(p.x,p.z,m.x,m.z)){best=d;next=m;}
    }
    if(next!==nearest){
      nearest=next;
      if(next){
        line.textContent=gear[next.id].name;
        const details=kit.describe(next.id,next.mods);
        button.querySelector('.variant').textContent=details;
        shape.setAttribute('d',gear[next.id].shape);
        button.setAttribute('aria-label',gear[next.id].name+', '+details+' aufnehmen');
      }
    }
    button.hidden=!next;
  }
  function take(){
    if(!nearest||button.hidden)return;
    const item=nearest,result=choose(item.id,item.mods,item.ammo);
    if(!result)return;
    remove(items.indexOf(item));
    put(result.old,item.x,item.z,result.clock,result.mods,result.ammo);
    grace=result.clock+.85;
  }
  button.onclick=take;
  function hide(){nearest=null;button.hidden=true;}
  function reset(){while(items.length)remove(0);hide();grace=0;}
  function snapshot(){return items.map(({id,x,z,time,mods,ammo})=>({id,x,z,time,mods:{...mods},ammo}));}
  function restore(list){
    if(!Array.isArray(list))return;
    for(const m of list.slice(-5))if(m&&gear[m.id]&&[m.x,m.z,m.time].every(Number.isFinite))put(m.id,m.x,m.z,m.time,m.mods,m.ammo);
  }
  return {take,put,update,reset,hide,snapshot,restore};
};

// Check-in keeps a small supply on two staffed counters. Both are reachable
// from the public side and recorded in the same chapter state as the ammo.
window.boardingSupply=function(T,scene,contacts){
  const boxes=[],unit=new T.BoxGeometry();
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=64;
  const ink=canvas.getContext('2d');
  ink.fillStyle='#f8c458';ink.fillRect(0,0,256,64);ink.fillStyle='#11262c';
  ink.font='900 37px Arial';ink.textAlign='center';ink.fillText('MUNITION',128,46);
  const label=new T.CanvasTexture(canvas);label.colorSpace=T.SRGBColorSpace;
  for(const x of [-10.16,-2.87]){
    const group=new T.Group();group.position.set(x,1.17,9.61);scene.add(group);group.visible=false;
    const add=(x,y,z,w,h,d,c)=>{
      const mesh=new T.Mesh(unit,new T.MeshLambertMaterial({color:c}));
      mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh);return mesh;
    };
    const base=add(0,.126,0,.56,.252,.35,0x254843);
    contacts.track(base);
    add(0,.225,0,.57,.037,.36,0x6a8471);
    for(const side of [-1,1])add(side*.237,.135,0,.038,.245,.358,0x172327);
    const plate=new T.Mesh(new T.PlaneGeometry(.4,.1),new T.MeshBasicMaterial({map:label}));
    plate.position.set(0,.129,.177);group.add(plate);
    boxes.push({group,plate});
  }
  function hide(){for(const b of boxes)b.group.visible=false;}
  function update(cache,p,loadout){
    if(!cache){hide();return;}
    const kit=window.boardingBallistics;
    for(let i=0;i<boxes.length;i++){
      const {group,plate}=boxes[i],v=group.position;
      group.visible=true;
      const available=!(cache.used&(1<<i))||kit.empty(cache,loadout,p);
      plate.material.color.setHex(available?0xffffff:0x677678);
      if(!available||p.z<9.7||Math.hypot(p.x-v.x,p.z-v.z)>1.5)continue;
      const changed=kit.collect(cache,loadout,p,i);
      if(changed)return changed;
    }
  }
  return {update,hide};
};
