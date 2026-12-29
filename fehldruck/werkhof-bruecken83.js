import {hqEtagen} from './werkhof-haus82.js'
import {sound} from './space.js'

// Der Poller liegt auf der Hausseite der Decksfuge. Er lässt Verteidiger
// durch. Der Brückentrupp muss ihn vor dem Übertritt niederdrücken.
// Zum Wechsel der Welle fährt der Kolben selbständig wieder aus.
export const uebergaenge83=[
 {ort:'Nord',x:6.7,z:.7,y:hqEtagen[1],dx:0,dz:-1,b:1.3},
 {ort:'Süd',x:-6.5,z:13.3,y:hqEtagen[1],dx:0,dz:1,b:1.5},
 {ort:'West',x:-8.3,z:7,y:hqEtagen[1],dx:-1,dz:0,b:1.5},
 {ort:'Ost',x:8.3,z:7,y:hqEtagen[1],dx:1,dz:0,b:1.5}
]
export function pollerHalt(h,ort){
 if(h.maxHp<2200)return 0
 return (h.poller83?.welle===h.welle?h.poller83[ort]:undefined)??(h.maxHp>=3000?96:60)
}
export function brueckenAbwehr(s,e,dt,emit){
 const h=s.hof
 if(h.maxHp<2200||h.phase!=='welle'||Math.abs(e.y-hqEtagen[1])>.4)return false
 for(const tor of uebergaenge83){
  const {ort,x,z,dx,dz,b}=tor
  const vor=(e.x-x)*dx+(e.z-z)*dz
  if(vor<-.12||vor>1.03||Math.abs((e.x-x)*dz-(e.z-z)*dx)>b+.05)continue
  const halt=pollerHalt(h,ort)
  if(!halt)continue
  if(h.poller83?.welle!==h.welle)h.poller83={welle:h.welle}
  e.yaw=Math.atan2(-dx,dz);e.walk=e.sabotage=e.wind=e.erfasst=0
  e.visible=false;e.raise=s.t;e.probe=s.t+3
  const rest=Math.max(0,halt-dt*(e.typ==='pionier'?72:24))
  h.poller83[ort]=rest<1e-7?0:rest
  if(!h.poller83[ort]||Math.ceil(halt/24)!==Math.ceil(rest/24)){
   const pos={x:e.x-vor*dx,y:tor.y+.64,z:e.z-vor*dz}
   emit({type:'impact',pos,mat:'metal',force:7});sound(emit,'metal',pos)
   h.warnBis=h.zeit+1.8
   h.meldung='Brücke '+ort+(h.poller83[ort]?' unter Angriff':' durchbrochen')
  }
  return true
 }
 return false
}
