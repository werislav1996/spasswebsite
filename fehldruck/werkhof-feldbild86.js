import {bezirke84,haeuser86,ausbau86,imBesitz} from './werkhof-felder85.js'
import {slate,steel,paper,white,red,black,petrol,charcoal} from './world-ink.js'

const gold=0xffbb34,mint=0x6ffec3,P=Math.PI
export function feldbild86(k){
 const {box,flat,cyl,sign,begin,end}=k
 function gruppe(bau){
  const g=begin()
  bau();end();g.visible=false
  return g
 }
 const felder=haeuser86.map(({x,z,ton,name},id)=>{
  const r=bezirke84[id]
  for(const j of [-1,1]){
   sign(r.k+'   /   '+name.toUpperCase(),x,3.42,z+j*2.018,4.6,.56,j<0?P:0,white,ton,0,0,50)
   flat(x+j*1.27,.037,z,.073,5.2,gold,12)
   box(x+j*1.42,2.19,z,.13,.092,3.58,gold,12)
   box(x,3.7,z+j,.99,.062,.19,paper,12)
   for(const u of [-1,1]){
    box(x+j*2.86,1.93,z+u*1.99,.27,3.85,.16,steel,6)
    for(let i=0;i<3;i++)box(x+j*2.86,.38+i*.26,z+u*2.08,.24,.1,.04,gold,12,0,0,j*.4)
   }
  }
  // Die Geräte bleiben innerhalb des massiven Werkbanksockels.
  box(x-2.36,1.16,z,.85,.08,1.8,steel,6)
  for(const j of [-1,1]){
   if(id===1)cyl(x-2.38,1.33,z+j*.42,.48,.24,.48,black,6)
   if(id===3){
    box(x-2.44,1.44,z+j*.4,.56,.55,.61,ton,6)
    box(x-2.44,1.44,z+j*.4,.57,.57,.07,gold,6)
   }
   if(id===0||id===2){
    box(x-2.62,1.54,z+j*.42,.14,.65,.79,charcoal,6)
    for(let i=0;i<4;i++)box(x-2.54,1.34+i*.12,z+j*.42,.03,.046,.31+i*.07,i===1?gold:mint,12)
    box(x-2.2,1.25,z+j*.42,.27,.087,.63,black,6)
   }
  }
  sign(['WAFFEN   /   02','BERGUNG','NOTSTROM','FRACHT'][id],x-2.765,2.17,z,2.18,.41,P/2,white,black,0,0,22)
  const stufen=[2,3,4,5,6,7,8,9,10].map(n=>gruppe(()=>{
   for(const j of [-1,1]){
    for(const u of [-1,1]){
     if(n===2)box(j*2.16,-3.46,u*2.06,1.24,.82,.13,slate,6)
     if(n===3)for(let i=0;i<3;i++)box(j*3.055,-2,u*1.65-u*i*.58,.14,3.8,.53,ton,6)
     if(n===4)box(j*2.78,.25,u*1.79,.19,.76,.19,gold,12)
    }
    box((n-3)*.45,-.14,j*2.03,.35,.095,.1,mint,12)
   }
   if(n===5)for(const j of [-1,1]){
    box(0,-.81,j*2.41,3.55,.12,.94,ton,6,-j*.1)
    box(j*1.55,-.95,-2.82,.21,.21,.14,gold,12)
   }
   if(n===6)for(const j of [-1,1]){
    box(j*1.14,.59,1.59,1.87,.12,.89,petrol,6,.25)
    for(let i=-2;i<=2;i++)box(j*1.14+i*.39,.66,1.59,.04,.03,.88,steel,6,.25)
   }
   if(n===8){
    // Freie Durchfahrt unter der eingefahrenen Rolltür.
    for(const j of [-1,1]){
     box(0,-.52,2.1*j,4.8,.73,.3,slate,6)
     for(let a=0;a<6;a++)box(0,-.4-a*.08,2.28*j,3.1,.054,.05,steel,6)
     box(j*1.48,-2.32,2.06,.09,3.18,.16,gold,12)
     for(let i=0;i<3;i++)box(j*1.48,-3.65+.31*i,2.16,.1,.14,.08,black,6)
    }
   }
   if(n===9){
    box(0,.12,0,3.64,.16,1.86,slate,6)
    for(const j of [-1,1]){
     box(j*.48,.22,0,.13,.035,1.45,paper,12)
     box(j*1.64,.23,0,.11,.09,.86,mint,12)
    }
    box(0,.22,0,.92,.04,.15,paper,12)
   }
   if(n===10){
    for(const j of [-1,1]){
     box(j*2.37,1.2,-1.41,.13,2.6,.13,steel,6)
     box(j*2.37,2.61,-1.41,.18,.21,.18,mint,12)
    }
    box(0,2.08,-1.41,4.73,.72,.13,ton,6)
    for(let i=-1;i<=1;i++)for(const j of [-1,1])box(i*.9+.16*j,2.08,-1.32,.47,.115,.08,paper,12,0,0,-j*.64)
   }
   if(n===7){
    box(.65,1.46,-1.43,.12,3.12,.12,steel,6)
    box(.65,3.08,-1.43,.17,.18,.17,gold,12)
    for(let i=0;i<3;i++)box(.65,1.85+i*.4,-1.43,1.54-i*.32,.086,.09,paper,6)
   }
   if(n===2){
    box(2.38,.61,0,.12,1.32,.12,steel,6)
    box(2.03,1.03,0,.71,.39,.07,ton,6)
   }
   if(n===3)box(-2.22,.31,0,.18,.68,.18,steel,6)
   if(n===4)for(const j of [-1,1])box(j*2.92,.21,0,.19,.47,3.97,slate,6)
  }))
  const luftwache=gruppe(()=>{
   box(0,0,0,.71,.31,1.07,ton,6)
   box(0,-.17,-.37,.36,.22,.38,black,6)
   for(const j of [-1,1])for(const v of [-1,1]){
    box(j*.49,.02,v*.43,1.15,.08,.08,slate,6,0,-j*v*.79)
    cyl(j*.87,.13,v*.83,.83,.057,.83,steel,6)
    box(j*.87,.22,v*.83,.1,.068,.1,mint,12)
   }
  })
  const scanner=gruppe(()=>{
   box(0,0,0,.17,.88,1.46,steel,6,0,0,-.21)
   for(let i=-2;i<=2;i++)box(.12,0,i*.29,.078,.63,.12,mint,12,0,0,-.21)
   box(-.21,0,0,.39,.22,.27,charcoal)
  })
  const besetzt=gruppe(()=>{
   for(const j of [-1,1]){
    box(j*2.12,.48,0,1.84,.96,.44,slate,6)
    for(let i=-2;i<=2;i++)box(j*2.12+i*.32,.64,0,.13,.44,.46,red,12,0,0,.38)
   }
  })
  const fracht=gruppe(()=>{
   box(0,0,0,1,.59,.81,ton,6)
   for(const j of [-1,1])box(j*.33,0,0,.098,.62,.84,gold,6)
   box(0,.31,0,.24,.088,.11,black)
  })
  return (h,ruhig)=>{
   const an=imBesitz(h,r),st=ausbau86(h.versorgung,id),bau=h.feldbau86
   const a=ruhig||bau?.id!==id?1:Math.min(1,(h.zeit-bau.ab)*1.4)
   stufen.forEach((g,i)=>{
    g.visible=st>=i+2
    if(g.visible)g.position.set(x,4-(i+2===st?.95*(1-a)**2:0),z)
   })
   luftwache.visible=an&&st>=9
   if(luftwache.visible){
    const q=h.luftwache88?.[id],t=q?(h.zeit-q.ab)/8:1
    const flug=t>=0&&t<1&&!ruhig,k=flug?Math.sin(t*P):0
    luftwache.position.set(x+k*5*Math.sin(t*P*2),4.58+k*14.42,z+k*5*Math.cos(t*P*2))
    luftwache.rotation.y=flug?-t*P*2:0
   }
   scanner.visible=st>=3
   if(scanner.visible){
    scanner.position.set(x-2.22,4.96,z)
    if(an&&!ruhig)scanner.rotation.y=h.zeit*(id===2?2.1:.8)
   }
   besetzt.visible=!!(h.besetzt86&1<<id)
   if(besetzt.visible)besetzt.position.set(r.x,0,r.z+(r.z<0?1.89:-1.89))
   const f=h.lieferung86?.[id],t=f?(h.zeit-f.ab)/3:1
   fracht.visible=an&&t<1
   if(fracht.visible){
    const u=ruhig?1:Math.min(1,t*1.4)
    fracht.position.set(x+(f.ziel.x-x)*u,4.38-2.51*u+3*Math.sin(P*u),z+(f.ziel.z-z)*u)
    fracht.scale.setScalar(Math.min(1,6-6*t))
   }
  }
 })
 const wagen=haeuser86.map(({ton})=>gruppe(()=>{
  box(0,.81,0,2.28,.54,5.28,charcoal,6)
  box(0,1.39,-1.75,2.21,1.48,1.74,ton,6)
  box(0,2.01,-1.77,2.25,.82,1.77,petrol,6)
  box(0,2.49,-1.73,2.38,.17,1.95,steel,6)
  box(0,1.98,.99,2.29,1.86,3.29,slate,6)
  box(0,2.93,.99,2.35,.13,3.4,ton,6)
  box(0,1.35,-2.644,1.15,.43,.086,black,6)
  box(0,2.66,-1.74,.62,.16,.42,mint,12)
  for(const j of [-1,1]){
   box(.85*j,1.18,-2.65,.42,.22,.085,white,12)
   box(.86*j,1.13,2.67,.46,.14,.06,red,12)
   box(j*1.15,1.93,1,.07,.29,3.24,mint,12)
   box(j*1.14,2,-2.52,.13,.83,.11,ton,6)
   for(const a of [-1.7,1,2]){
    cyl(j*1.09,.49,a,.96,.35,.96,black,6,0,0,P/2)
    cyl(j*1.28,.49,a,.47,.06,.47,steel,6,0,0,P/2)
   }
  }
 }))

 const berge=gruppe(()=>{
  box(0,.83,0,2.54,.72,1.78,gold,6)
  box(.72,1.52,0,1.06,.86,1.65,slate,6)
  box(.72,1.62,0,1.11,.45,1.69,petrol,6)
  box(.72,2.04,0,.4,.16,.92,gold,12)
  box(-.83,1.65,0,.27,1.83,.25,steel,6,0,0,.73)
  for(const j of [-1,1])for(const u of [-1,1])cyl(j*.82,.44,u*.89,.84,.26,.84,black,6,P/2)
 })
 const boot=gruppe(()=>{
  box(0,.47,0,5.17,.84,2.36,slate,6)
  box(0,.91,0,5.3,.17,2.44,gold,6)
  for(const j of [-1,1]){
   box(j*2.79,.68,0,.79,.6,2.06,slate,6,0,0,j*.36)
   box(0,.7,j*1.23,4.7,.29,.23,black)
   box(-1.49,1.75,j*.84,1.41,.46,.066,petrol,12)
  }
  box(-1.49,1.46,0,1.64,1,1.64,paper,6)
  box(-1.49,2.02,0,1.77,.16,1.83,charcoal,6)
  box(-2.12,2.51,0,.08,1.08,.08,steel,6)
  box(-2.12,3.07,0,.13,.17,.13,mint,12)
  cyl(0,1.72,0,.61,1.58,.61,steel,6)
 })
 const wachen=[0,3,4].map(id=>{
  const turm=gruppe(()=>{
   box(0,-.36,0,1.04,.93,1.17,slate,6)
   box(0,.12,0,1.13,.22,1.26,petrol,6)
   box(0,0,-1.21,.18,.18,1.54,charcoal,6)
   box(0,0,-1.92,.21,.21,.27,steel,6)
  })
  const blitz=gruppe(()=>box(0,0,-2.37,.32,.29,.67,gold,12))
  return (h,ruhig)=>{
   const w=h.wache86?.[id],p=w?.pos
   turm.visible=!!p&&imBesitz(h,bezirke84[id===4?0:id])
   if(id===3)boot.visible=turm.visible
   if(w&&h.mg83?.patrouille===w)turm.visible=false
   blitz.visible=false
   if(!turm.visible)return
   const welle=ruhig||id!==3?0:.046*Math.sin(4.1*h.zeit)
   if(id===3)boot.position.set(p.x,welle,p.z)
   turm.position.set(p.x,p.y+welle,p.z)
   turm.rotation.y=-w.yaw
   const dt=h.zeit-w.schuss
   if(dt<.21&&!ruhig)turm.translateZ(.21-dt)
   if(dt<.072&&!ruhig){
    blitz.visible=true;blitz.rotation.y=-w.yaw;blitz.position.copy(turm.position)
   }
  }
 })
 return (s,opt)=>{
  for(const g of wagen)g.visible=false
  for(const w of s.hof.konvoi87||[]){
   const g=wagen[w.bezirk]
   g.visible=!w.fertig
   g.position.set(w.x,w.hp?(opt.motion?0:.023*Math.sin(8*s.hof.zeit)):-.25,w.z)
   g.rotation.set(w.hp?0:.12,-w.yaw,w.hp?0:.16)
  }
  for(const f of felder)f(s.hof,opt.motion)
  for(const w of wachen)w(s.hof,opt.motion)
  const h=s.hof,q=h.bergungFahrt86,t=q?(h.zeit-q.ab)/4:1
  berge.visible=!!(h.reviere84&2)&&t<1&&!opt.motion
  if(berge.visible){
   berge.position.set(q.ziel.x+3*t,0,q.ziel.z)
   berge.scale.setScalar(Math.min(1,9*t,9-9*t))
  }
 }
}
