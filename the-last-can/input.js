// Jeder Kontakt behält seine Rolle bis zum Loslassen, auch über der Mittellinie.
export function controls({field,renderer,view,state,settings,dispatch,locate}){
  const held=new Set(),pointers=new Map(),stick=document.querySelector('#stick'),reticle=document.querySelector('#reticle')
  const axis={x:0,y:0}
  function read(){
    const l=held.has('KeyA')||held.has('ArrowLeft'),r=held.has('KeyD')||held.has('ArrowRight')
    const u=held.has('KeyW')||held.has('ArrowUp'),d=held.has('KeyS')||held.has('ArrowDown')
    return {x:axis.x||r-l,y:axis.y||d-u}
  }
  function reset(){
    pointers.clear();held.clear()
    axis.x=axis.y=0
    stick.hidden=reticle.hidden=true
    if(state())state().aim=null
  }
  function update(e){
    const p=pointers.get(e.pointerId),s=state()
    if(!p||!s)return
    let x=e.clientX-p.x,y=e.clientY-p.y,l=Math.hypot(x,y)
    if(p.role==='build'){
      if(l>7||p.dragged){
        p.dragged=true
        renderer.pan(e.clientX-p.lastX,e.clientY-p.lastY)
        p.lastX=e.clientX;p.lastY=e.clientY
      }
    }else if(p.role==='move'){
      const r=40*settings().size
      if(l>r*1.8){
        p.x+=x*(1-r*1.8/l);p.y+=y*(1-r*1.8/l)
        stick.style.left=p.x+'px';stick.style.top=p.y+'px'
      }
      axis.x=l<3?0:x/Math.max(l,r);axis.y=l<3?0:y/Math.max(l,r)
      stick.firstChild.style.transform='translate('+axis.x*r+'px,'+axis.y*r+'px)'
    }else if(p.role==='aim'){
      const target=renderer.world(e.clientX,e.clientY)
      const origin=p.mouse||l<5?s.hero:renderer.world(p.x,p.y)
      s.aim=Math.atan2(target.y-origin.y,target.x-origin.x)
      reticle.style.left=e.clientX+'px';reticle.style.top=e.clientY+'px'
      reticle.hidden=false
    }
  }
  field.addEventListener('pointerdown',e=>{
    const s=state()
    if(!s||e.button!==0)return
    if(view.page==='build'){
      if(pointers.size)return
      field.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId,{role:'build',x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,dragged:false})
      return
    }
    if(view.page!=='game')return
    const mouse=e.pointerType==='mouse'
    const role=!mouse&&((e.clientX<innerWidth/2)!==settings().left)?'move':'aim'
    if([...pointers.values()].some(p=>p.role===role))return
    field.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{role,x:e.clientX,y:e.clientY,mouse})
    if(role==='move'){
      stick.hidden=false
      stick.style.left=e.clientX+'px';stick.style.top=e.clientY+'px'
    }
    update(e)
  })
  field.addEventListener('pointermove',update)
  function release(e){
    const p=pointers.get(e.pointerId)
    if(!p)return
    if(p.role==='build'){
      if(!p.dragged&&view.page==='build'&&e.type==='pointerup')locate(renderer.world(e.clientX,e.clientY))
    }else if(p.role==='move'){axis.x=axis.y=0;stick.hidden=true}
    else{if(state())state().aim=null;reticle.hidden=true}
    pointers.delete(e.pointerId)
  }
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(ev,release)
  addEventListener('keydown',e=>{
    if(e.target.matches('input,select,textarea')||e.altKey||e.metaKey||e.ctrlKey)return
    if(e.code==='Escape'){if(!e.repeat)dispatch('back');return}
    if(!['game','build'].includes(view.page))return
    const cmd={Space:'dodge',KeyE:'skill',KeyB:'build',KeyP:'pause'}[e.code]
    if(cmd||e.code.startsWith('Arrow'))e.preventDefault()
    if(cmd&&!e.repeat)dispatch(cmd)
    if(view.page==='game')held.add(e.code)
  })
  addEventListener('keyup',e=>held.delete(e.code))
  addEventListener('resize',reset)
  return {read,reset}
}
