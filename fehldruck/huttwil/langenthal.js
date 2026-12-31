import {westGleis} from './puwest.js'
import {puGleis} from './puost.js'
// Langenthalstrasse. MOPUBE © Kanton Bern, Unterführung 130701 und
// Flügelmauern 129849/129724. Das Portal liegt 3,6 m unter dem Gleis.
// Querprofile aus swissALTI3D und swissSURFACE3D ©swisstopo.
// Die Achse s verläuft entlang des Gleises, d nach Nordosten.
const x0=-817.98,z0=-360.13
const dx=4.26/Math.hypot(4.26,2.09),dz=2.09/Math.hypot(4.26,2.09)
const along=(x,z)=>(x-x0)*dx+(z-z0)*dz
const across=(x,z)=>(x-x0)*dz-(z-z0)*dx
const at=(s,d)=>[x0+s*dx+d*dz,z0+s*dz-d*dx]
const ring=(l,r,a,b)=>[...at(l,a),...at(l,b),...at(r,b),...at(r,a)]
const clip=t=>Math.min(1,Math.max(0,t))
const road=s=>-12.887+s*.033
const rail=s=>-11.034+s*.0215
const ramp=s=>-14.687+Math.max(0,-s-1.52)*.046
const passage=d=>-14.687+.033*d

// Für den Durchgang ein schmales Bett unter die begehbaren Platten legen.
// Die äussere Fahrbahnkante wird neben der Rampe separat weitergeführt.
export function atUnderpass(x,z){
  if(x< -846||x> -807||z< -376||z> -351)return false
  const s=along(x,z),d=across(x,z)
  return s>=-26.5&&s<=4.1&&d>=-3.66&&d<=.58
}

export function cutUnderpass(edits){
  for(let x=-846;x<=-807;x++)for(let z=-376;z<=-351;z++){
    const s=along(x,z),d=across(x,z)
    let target,weight
    if(s>=-28&&s<2.68&&d>=-3.28&&d<.78){
      target=s< -24?road(s)-.036:ramp(s)-.21
      weight=clip((s+28)/1.8)
    }else if(Math.abs(s)<2.66&&d>=.78&&d<=8.65){
      target=passage(d)-.22
      weight=clip((8.65-d)/1.25)
    }else if(d>=-9&&d< -3.23){
      target=road(s)
      weight=clip((s+28)/4)*clip((7-s)/4)*clip((d+9)/3.8)
    }else if(d>0&&d<4.97){
      target=rail(s)
      weight=clip((s+28)/3.8)*clip((9-s)/3.8)*clip((4.97-d)/1.22)
    }
    if(weight>0)edits.set(x*8192+z,{a:x,b:z,weight,target})
  }
}

// Über dem Durchgang haben Schotterbett, Schwellen und Schienen ihre
// eigene Kote. Die Gehhöhe im Tunnel bleibt davon unabhängig.
export function trackLevel(height,x,z){
  if(x> -204)return puGleis(height,x,z)
  if(x> -336&&x< -316)return westGleis(height,x,z)
  if(x< -845||x> -809||z< -376||z> -351)return height(x,z)
  const s=along(x,z),d=across(x,z)
  if(s< -25||s>5||d<.15||d>4.4)return height(x,z)
  const w=clip((s+25)/3)*clip((5-s)/2)
  return rail(s)*w+height(x,z)*(1-w)
}

export function underpassFloor(add){
  // Die drei Laufplatten treffen sich ohne Höhenversatz am Knick.
  add(ring(-26.45,-23.90,-2.54,-.34),'concrete',(x,z)=>-13.776+.049*(along(x,z)+26.45))
  add(ring(-23.90,-1.52,-2.44,-.34),'concrete',(x,z)=>ramp(along(x,z)))
  add(ring(-1.52,1.52,-2.44,0),'concrete',()=>passage(0))
  add(ring(-1.52,1.52,0,7.28),'concrete',(x,z)=>passage(across(x,z)))
  add([...at(-1.52,7.28),...at(-2.34,8.56),...at(2.34,8.56),...at(1.52,7.28)],
      'concrete',(x,z)=>passage(across(x,z)))
  add(ring(-26.5,2.8,-5.18,-2.68),'asphalt',(x,z)=>road(along(x,z)))
}

// Beton, Wandkronen und Geländerform sind Annäherungen an die Ansicht
// aus dem Orthofoto. Die begehbare Fläche liegt zwischen den Mauern.
export function underpass({kit:k,ground}){
  const point=(s,d,h)=>{const [x,z]=at(s,d);return [x,h,z]}
  const angle=-Math.atan2(dz,dx)
  const concrete=0xa59d8f,steel=0x536563
  function block(l,r,a,b,y,h,c,mode=37,pitch=0){
    k.box(...point((l+r)/2,(a+b)/2,y),r-l,h,b-a,c,mode,0,angle,pitch)
  }
  function wall(l,r,a,b,top,hand=false){
    const low=-15.39
    ground.block(ring(l,r,a,b))
    const t=top((l+r)/2),slope=Math.atan2(top(r)-top(l),r-l)
    block(l,r,a,b,(low+t)/2,t-low,concrete,37,slope)
    block(l-.02,r+.02,a-.033,b+.033,t,.104,0xc8bda5,5,slope)
    if(!hand)return
    const d=(a+b)/2
    for(const y of [.3,.62,1.04])k.wire(...point(l,d,top(l)+y),...point(r,d,top(r)+y),.045,steel)
    const n=Math.ceil((r-l)/1.52)
    for(let i=0;i<=n;i++){
      const s=l+(r-l)*i/n
      k.wire(...point(s,d,top(s)),...point(s,d,top(s)+1.06),.065,steel,'box')
    }
  }
  // Das Bahntrassee überdeckt nur die eigentliche Öffnung.
  block(-4.82,4.85,-.03,4.77,rail(0)-.353,.65,concrete,37,Math.atan(.0215))
  block(-24.36,4.85,.28,3.84,rail(-9.755)-.062,.116,0x776955,41,Math.atan(.0215))
  wall(-24.56,-1.5,-.375,.02,rail,true)
  wall(-20.55,1.83,-2.69,-2.39,s=>road(s)+.145,true)
  wall(1.49,1.85,-2.47,7.11,()=>rail(1.6))
  wall(-1.85,-1.49,-.37,7.11,()=>rail(-1.6))
  for(const d of [-.17,4.94]){
    // Brüstungen über den Portalen lassen den Raum darunter offen.
    block(-1.68,1.68,d-.2,d+.2,rail(0)-.11,.615,0xb7afa1)
    for(const h of [.57,1.18])k.wire(...point(-1.74,d,rail(-1.74)+h),...point(1.74,d,rail(1.74)+h),.055,steel)
    for(const t of [-1.66,0,1.66])k.wire(...point(t,d,rail(t)+.12),...point(t,d,rail(t)+1.20),.055,steel)
  }
  for(const s of [-1,1]){
    k.wire(...point(s*1.38,.25,-13.69),...point(s*1.38,6.91,-13.5),.056,steel)
    for(const d of [.25,3.41,6.91])
      k.wire(...point(s*1.38,d,-13.72+.03*d),...point(s*1.52,d,-13.72+.03*d),.042,steel)
  }
}
