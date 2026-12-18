import {roomNames,centers,plan,roomAt} from './plan.js'
import {navigation} from './navigation.js'
import {furniture} from './furniture.js'
import {workshop} from './workshop.js'
import {furnishings} from './interior.js'
import {shell} from './architecture.js'
import {serving} from './serving.js'
import {mountModel} from './mounted.js'
import {fadeProp} from './visibility.js'
import {gardenObject,outside} from './garden.js'
export {roomNames,furniture}

function particles(T,root) {
  const geom=new T.BufferGeometry(),p=new Float32Array(3*230)
  geom.setAttribute('position',new T.BufferAttribute(p,3))
  const mat=new T.PointsMaterial({color:0xffedcf,size:.012,transparent:true,opacity:.54,depthWrite:false})
  const motes=new T.Points(geom,mat)
  root.add(motes)
  motes.frustumCulled=false
  function draw(t,mid,weather,quality,day) {
    const rain=['Regen','Gewitter','Schnee'].includes(weather),snow=weather==='Schnee',garden=mid.room===5
    motes.visible=rain||(day>.25&&quality!=='low')
    if(!motes.visible)return
    const count=quality==='low'?24:quality==='medium'?52:rain?230:87
    geom.setDrawRange(0,count)
    motes.position.set(mid.x,0,mid.z)
    mat.size=snow?.036:rain?.013:.006
    mat.color.set(snow?0xffffff:rain?0xadc9de:0xffffd3)
    const side=[3,4].includes(mid.room)
    for(let j=0;j<count;j++){
      const z=rain&&!garden?-2.784+(j%7)*.027:Math.cos(j*8.111)*2.52
      const x=(rain&&!garden?(mid.room===0?1.56:.71):3)*Math.sin(j*2.399)
      p[j*3]=x+(rain?(mid.room===1?-.77:mid.room===2?1.83:0):.156*Math.cos(t*.465+j))
      p[j*3+1]=rain?2.75-((t*(snow?.57:2.16)+j*.858)%2.22):1.42+Math.sin(t*.372+j*13)*1.372
      p[j*3+2]=side&&rain?-z:z
    }
    geom.attributes.position.needsUpdate=true
  }
  return {draw,dispose(){geom.dispose();mat.dispose()}}
}

export function createWorld(scene) {
  const T=globalThis.THREE, a=workshop(), f=furnishings(a), root=a.group(scene)
  let lastPortion=0
  const rooms=new Map(),custom=new Map(), live={}, weatherFx=particles(T,root), portions=serving(a,root)
  const world=navigation((id,entry)=>{
    const old=custom.get(id)
    if(old){
      const r=rooms.get(old.spot.room)
      if(r&&r.props.has(id)){a.release(r.props.get(id).g);r.props.delete(id)}
      if(old.item.type==='bowls'&&r)for(const k of ['food','water'])live[k].userData.skin.visible=true
      custom.delete(id)
    }
    if(!entry)return
    custom.set(id,entry)
    const r=rooms.get(entry.spot.room)
    if(r)addCustom(r,entry)
  })
  function addCustom(r,e){
    const {item,x,z}=e
    const cx=x-centers[r.i].x,cz=z-centers[r.i].z
    const g=a.group(r.root,cx,0,cz)
    if(item.mount){
      mountModel(a,g,item)
      a.merge(g)
      let low=0, high=item.h
      if(item.type==='bowls')for(const key of ['food','water'])live[key].userData.skin.visible=false
      if(item.type==='art'){low=1.356;high=2.516}
      if(item.type==='sill'){low=.54;high=item.variant===3?1.99:1.34}
      register(r,item.id,g,cx,cz,item.w,item.d,high,low,item.type)
      return
    }
    if(e.flip)g.rotation.y=Math.PI
    f.custom(g,item)
    if(item.type!=='rug')a.shadow(g,0,0,item.w,item.d)
    a.merge(g)
    register(r,item.id,g,cx,cz,item.w,item.d,item.type==='lamp'?1.89:item.h+.14)
  }
  function register(r,key,g,x,z,w,d,h,low=0,type=''){
    const X=x+centers[r.i].x,Z=z+centers[r.i].z
    const bounds=new T.Box3(new T.Vector3(X-w/2,low,Z-d/2),new T.Vector3(X+w/2,h,Z+d/2))
    g.name='Wohnung · '+key
    r.props.set(key,{g,bounds,x:X,z:Z,w,d,h,type})
  }
  function getRoom(i) {
    if(rooms.has(i))return rooms.get(i)
    const center=centers[i]
    const r={root:a.group(root,center.x,0,center.z),i,walls:[],props:new Map(),panes:[],curtains:[]}
    rooms.set(i,r)
    shell(a,f,r)
    for(const [key,x,z,w,d,h] of plan[i]){
      const g=a.group(r.root,x,0,z)
      if(i===5&&key!=='terrace')gardenObject(a,f,g,key,w,d,h)
      else f.build(g,key,w,d,h,live)
      a.shadow(g,0,0,w,d,.019)
      a.merge(g)
      register(r,key,g,x,z,w,d,h)
    }
    if(i===5)r.wildlife=outside(a,r)
    if(i===1)live.food.userData.menu(lastPortion)
    for(const e of custom.values())if(e.spot.room===i)addCustom(r,e)
    return r
  }
  const projection=new T.Matrix4(), frustum=new T.Frustum()
  const p=new T.Vector3(), goal=new T.Vector3(), ray=new T.Ray(),hit=new T.Vector3()
  const clearance=new T.Box3(),margin=new T.Vector3(.2,.185,.2)
  const aliases={lamp:'curtain',shelf:'box',fridge:'kitchen',toyShelf:'carton',apple:'grass',flowers:'butterfly',shed:'bird',dining:'chair',dresser:'laundry',nightstand:'bed',tub:'mat',bathbasket:'towel'}
  function pick(raycaster) {
    let name=null,nearest=Infinity,height=0
    for(const r of rooms.values())if(r.root.visible)for(const [key,o] of r.props){
      if(!o.g.visible||o.exposure<.28||o.type==='bowls'||!world.spots[aliases[key]||key])continue
      if(!raycaster.ray.intersectBox(o.bounds,hit))continue
      const dist=hit.distanceTo(raycaster.ray.origin)
      if(dist<nearest){name=aliases[key]||key;nearest=dist;height=hit.y}
    }
    if(name==='tree'&&height<.32)return 'scratch'
    if(name==='sofa'&&height>.52)return 'pillow'
    if(name==='bed'&&height<.64)return 'underBed'
    if(name==='bed'&&height>.94)return 'duvet'
    if(!name&&rooms.get(0)?.root.visible&&raycaster.ray.direction.z<-.001){
      const depth=(-2.83-raycaster.ray.origin.z)/raycaster.ray.direction.z
      if(depth>0){
        raycaster.ray.at(depth,hit)
        if(Math.abs(hit.x)<1.83&&hit.y>.54&&hit.y<2.78)return Math.abs(hit.x)>1.49?'curtain':'window'
      }
    }
    return name
  }
  function update({t=0,dt=1/60,hour=12,weather='Sonne',room,camera,cat,food=0,water=0,fill=null,foodType=lastPortion,litter=1,quality='high',target}) {
    const i=room??roomAt(cat), mid=centers[i], r=getRoom(i)
    const day=Math.max(0,Math.sin((hour-6)*Math.PI/12)), clear=weather==='Sonne'
    const inView=new Set([i])
    p.copy(camera.position)
    goal.copy(target||cat)
    if(!target)goal.y+=.32
    ray.origin.copy(p)
    ray.direction.subVectors(goal,p).normalize()
    const distance=p.distanceTo(goal)
    camera.updateMatrixWorld()
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(projection)
    for(const {next,dx,dz,portal} of r.walls){
      if(next===null)continue
      const visible=frustum.intersectsBox(portal)
      const near=dx*(goal.x-mid.x)+dz*(goal.z-mid.z)>(dx?2.46:1.96)
      if((near||visible)&&dx*(p.x-mid.x)+dz*(p.z-mid.z)<(dx?3.44:2.94)){
        inView.add(next)
        getRoom(next)
      }
    }
    for(const [j,bay] of rooms){
      bay.root.visible=inView.has(j)
      if(!bay.root.visible){
        // Nach kurzen Kameraschwenks noch wiederverwenden. Danach die
        // zusammengefassten Puffer abgeben, gemeinsame Materialkarten behalten.
        if(t-bay.lastSeen>16&&rooms.size>3){
          if(j===1){delete live.food;delete live.water}
          if(j===0)delete live.blanket
          if(j===3){delete live.drop;delete live.sand;delete live.grains}
          a.release(bay.root)
          rooms.delete(j)
        }
        continue
      }
      bay.lastSeen=t
      const center=centers[j]
      for(const {g,dx,dz} of bay.walls){
        g.visible=dx*(p.x-center.x)+dz*(p.z-center.z)<(dx?3.27:2.77)
      }
      for(const [key,prop] of bay.props){
        const {bounds,x,z,w,d,h,type}=prop
        if(type==='art'){
          fadeProp(prop,bay.walls[0].g.visible?1:0,dt)
          continue
        }
        let visible=true
        const holds=Math.abs(goal.x-x)<w*.5+.08&&Math.abs(goal.z-z)<d*.5+.08
        const under=holds&&goal.y<h-.241&&['bed','table','terrace','dining','tunnel','cave'].includes(key)
        if(under){
          const lip={bed:.64,table:.67,terrace:.74,dining:.71,tunnel:.86,cave:.61}[key]
          const k=(lip-goal.y)/(p.y-goal.y)
          const above=k>0&&k<1&&Math.abs(goal.x+(p.x-goal.x)*k-x)<w*.54&&Math.abs(goal.z+(p.z-goal.z)*k-z)<d*.54
          const sideways=key==='tunnel'&&Math.abs(p.x-x)>.35||key==='cave'&&(p.z>z||Math.abs(p.x-x)>.49)
          visible=!(above||sideways)
        }else{
          const box=distance<5?clearance.copy(bounds).expandByVector(margin):bounds
          const inside=box.containsPoint(p)
          visible=holds||h<.2||(!inside&&(!ray.intersectBox(box,hit)||p.distanceTo(hit)>distance-.13))
        }
        // Gerade während des Parcours müssen Start und Ende der Röhre
        // erkennbar bleiben, auch wenn Ted unter dem Stoff verschwindet.
        fadeProp(prop,visible?1:key==='tunnel'?.34:0,dt)
      }
      for(const curtain of bay.curtains)curtain.rotation.z=(weather==='Wind'?.046:.007)*Math.sin(t*1.53)
      bay.sun.visible=j!==5&&clear&&day>.02
      bay.sun.position.x=1.24*Math.sin((hour-11)*.261)
      bay.sun.position.z=j===0?-.452:.326
      bay.sun.material.opacity=.52*day
      bay.flyby?.(t,day)
      bay.wildlife?.(t)
    }
    a.tex.shade('halo').opacity=.15+.8*(1-day)
    const sky=a.tex.lake()
    const flash=weather==='Gewitter'?Math.exp(-350*(t%17-4.15)**2)*.45:0
    sky.color.setRGB((clear?.93:.69)*day+.085+flash,(clear?.86:.69)*day+.097+flash,(clear?.77:.83)*day+.155+flash)
    if(live.blanket){
      const weight=Math.hypot(cat.x,cat.z+1.96)<1.15&&Math.abs(cat.y-.52)<.12
      live.blanket.scale.y=weight?.948:1
    }
    for(const key of ['food','water'])if(live[key]){
      const obj=live[key],amount=key==='food'?food:water
      obj.visible=amount>.005
      const level=Math.max(.001,Math.min(1,amount)),width=.81+.19*level
      obj.scale.set(width,Math.sqrt(level),width)
      obj.position.y=.029+.061*level
      if(key==='water'){
        obj.rotation.y=t*.473
        obj.rotation.x=.009*Math.sin(4*t)
      }else if((fill?.key==='food'?fill.index:foodType)!==lastPortion){
        lastPortion=fill?.key==='food'?fill.index:foodType
        obj.userData.menu(lastPortion)
      }
    }
    if(live.sand){
      live.sand.position.y=.055+litter*.054
      live.grains.forEach((clump,n)=>{
        clump.visible=n<Math.floor(12*(1-litter))
        clump.position.y=live.sand.position.y+.032
      })
    }
    portions.update(fill,world.spots)
    if(live.drop)live.drop.position.y=1.302-.214*((t*1.523)%1)**2
    weatherFx.draw(t,mid,weather,quality,day)
  }
  function dispose(){
    portions.dispose()
    weatherFx.dispose()
    a.release(root)
    rooms.clear()
    a.dispose()
  }
  return Object.assign(world,{update,pick,dispose})
}
