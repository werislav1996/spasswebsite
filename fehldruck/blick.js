import {zoom,breath,weaponKick} from './weapons.js'
import {eyes} from './space.js'

// Vertikaler Bildwinkel in Grad, vor dem Waffenzoom. Hochformat behält
// den bisherigen Zuschlag von 17 Grad. Auch der Testfahrer nutzt diese Optik.
export function blickfeld(w,ratio,base=67){
 return 360/Math.PI*Math.atan(Math.tan((base+(ratio<.86?17:0))*Math.PI/360)/zoom(w))
}
export function projektion(s,ratio=16/9,base=67){
 const {p}=s,a=eyes(p),drift=breath(s),yaw=p.yaw+drift.yaw,pitch=p.pitch+drift.pitch+weaponKick(s)
 const co=Math.cos(yaw),si=Math.sin(yaw),ct=Math.cos(pitch),st=Math.sin(pitch)
 const vertical=Math.tan(blickfeld(s.w,ratio,base)*Math.PI/360)
 return b=>{
  const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,d=x*si-z*co,depth=d*ct+y*st
  return depth>.048&&depth<196&&Math.abs(x*co+z*si)<=depth*vertical*ratio&&Math.abs(y*ct-d*st)<=depth*vertical
 }
}
