'use strict';
// Keep a bounded pool, including the item put down when the active slot changes.
window.makeBoardingDrops=function({T,scene,calm,gear,floorAt,canReach,choose}){
  const button=document.getElementById('pickup');
  const line=button.querySelector('strong'),shape=button.querySelector('path');
  const items=[],pool=new Map(),active=new Set();
  let nearest=null,grace=0;
  const ringShape=new T.RingGeometry(.49,.525,28);
  const ringPaint=new T.MeshBasicMaterial({color:0xffdc68,side:T.DoubleSide,transparent:true,opacity:.9});
  function model(id){
    const list=pool.get(id)||[];
    let item=list.find(candidate=>!active.has(candidate));
    if(!item){
      const prop=window.createGearProp(T,id),ring=new T.Mesh(ringShape,ringPaint);
      ring.rotation.x=-Math.PI/2;
      prop.scale.setScalar(.72);
      item={prop,ring,id};list.push(item);pool.set(id,list);
      scene.add(prop,ring);
    }
    active.add(item);return item;
  }
  function remove(i){
    const item=items.splice(i,1)[0];
    active.delete(item);item.ring.visible=item.prop.visible=false;
    if(nearest===item){nearest=null;button.hidden=true;}
  }
  function put(id,x,z,clock){
    if(items.length>=5)remove(0);
    const item=model(id),y=floorAt(z);
    Object.assign(item,{x,y,z,time:clock});
    item.prop.position.set(x,y+.68,z);
    item.ring.position.set(x,y+.064,z);
    item.prop.visible=true;item.ring.visible=false;
    items.push(item);
  }
  function update(clock,p,allowed,kit){
    let best=1.95,next=null;
    for(let i=items.length-1;i>=0;i--){
      const m=items[i],age=clock-m.time;
      if(age>35){remove(i);continue;}
      const d=Math.hypot(m.x-p.x,m.z-p.z),f=calm?1:Math.min(1,age/.55);
      m.prop.visible=d<13;
      if(m.prop.visible){
        const bounce=f<.62?.68*(1-(f/.62)**2):.13*Math.sin((f-.62)*Math.PI/.38);
        m.prop.position.y=m.y+.14+bounce;
        m.prop.rotation.set(0,.84+f*.53,Math.PI*.5*f);
      }
      m.ring.visible=allowed&&d<5.5&&f>.6;
      if(!allowed||clock<grace||d>best||f<.6||kit.includes(m.id))continue;
      if(canReach(p.x,p.z,m.x,m.z)){best=d;next=m;}
    }
    if(next!==nearest){
      nearest=next;
      if(next){
        line.textContent=gear[next.id].name;
        shape.setAttribute('d',gear[next.id].shape);
        button.setAttribute('aria-label',gear[next.id].name+' aufnehmen');
      }
    }
    button.hidden=!next;
  }
  function take(){
    if(!nearest||button.hidden)return;
    const item=nearest,result=choose(item.id);
    if(!result)return;
    remove(items.indexOf(item));
    put(result.old,item.x,item.z,result.clock);
    grace=result.clock+.85;
  }
  button.onclick=take;
  function hide(){nearest=null;button.hidden=true;}
  function reset(){while(items.length)remove(0);hide();grace=0;}
  return {take,put,update,reset,hide};
};
