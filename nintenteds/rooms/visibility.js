// Eine Vordergrundblende gehört genau einem Möbel. Die vielen gemeinsam
// verwendeten Farben und Stoffkarten werden nie für die ganze Szene verändert.
export function nextExposure(previous,target,dt){
  if(previous===undefined||dt<=0)return target
  const duration=target<previous?.155:.235
  const step=Math.min(dt,.08)/duration
  return previous<target?Math.min(target,previous+step):Math.max(target,previous-step)
}

export function fadeProp(prop,target,dt){
  const {g}=prop
  const value=nextExposure(prop.exposure,target,dt)
  if(value===prop.exposure)return
  prop.exposure=value
  g.visible=value>0
  if(!g.visible)return
  if(value===1&&!prop.layers)return
  if(!prop.layers){
    prop.layers=[]
    g.traverse(m=>{
      if(!m.isMesh)return
      const source=m.material, fade=source.clone()
      fade.transparent=true
      fade.depthWrite=false
      fade.forceSinglePass=true
      m.userData.fadeMaterial=fade
      prop.layers.push({m,source,fade})
    })
  }
  const eased=value*value*(3-2*value)
  for(const {m,source,fade} of prop.layers){
    fade.opacity=source.opacity*eased
    m.material=value===1?source:fade
  }
}
