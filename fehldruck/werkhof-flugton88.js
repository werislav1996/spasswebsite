// Werkhof-Mischungen aus den vorhandenen mechanischen Einzelgeräuschen.
export const flugton88={
 hofKufen88:[['metal1',0,.8,.45],['dockBrake',.08,1.14,.23,.54],['roller',.14,.77,.18,.58]],
 hofFlugwartung88:[['chainLoad',0,1.37,.28,.38],['latch',.19,.78,.45],['bell',.38,1.55,.28]],
 hofFlak88:[['shortCircuit',0,.82,.35,.67],['metal1',.03,.81,.47],['gateWarn',.2,1.28,.38,.54]],
 hofPeiler88:[['erfassung',0,1.19,.23,.16],['erfassung',.13,1.74,.33,.2]],
 hofAbwurf88:[['hook',0,.79,.37],['airValve',.07,1.26,.32,.49],['steamBurst',.19,1.51,.21,.4]],
 hofTuere88:[['gatlingMotor',0,1.34,.38,.45],['chainLoad',.05,1.46,.27,.39],['afterShock',.1,1.16,.23,.42]],
 hofSchub88:[['airValve',0,.78,.26,.62],['afterShock',.08,.89,.19,.47],['steamBurst',.23,.71,.29,.84]]
}
const motor={
 ac:['rotor',.58,.24,360],predator:['gatlingMotor',1.27,.098,80],
 apache:['rotor',.98,.27,83],blackhawk:['rotor',.81,.27,85],littlebird:['rotor',1.37,.23,74],
 reaper:['gatlingMotor',.89,.13,90],a10:['furnace',1.36,.39,116]
}
export function triebwerk88(s,loop){
 const h=s.hof,p=s.p
 for(const [id,[clip,rate,vol,r]] of Object.entries(motor)){
  const a=h.systeme[id],b=a?.optik
  let pegel=0,pan=0,ton=rate,filter=15000
  if(b){
   const dx=b.x-p.x,dy=b.y-p.y,dz=b.z-p.z,d=Math.max(1,Math.hypot(dx,dy,dz))
   const alt=a.ton88,dt=h.zeit-(alt?.t||0)
   if(!alt||dt>0){
    const radial=dt>0&&dt<1?(d-(alt?.d??d))/dt:0
    a.ton88={t:h.zeit,d,radial:Math.max(-95,Math.min(95,radial))}
   }
   const sitz=h.luft===a
   const umlauf=h.zeit-(a.landung88??h.zeit),boden=a.landung88!=null&&h.landeanflug88===id
   const rpm=boden?Math.max(.25,1-umlauf*.21):1
   ton*=rpm*(sitz?1:343/(343+a.ton88.radial))*(.96+.04*(a.zelle88??100)/100)
   pan=sitz?0:(dx*Math.cos(p.yaw)+dz*Math.sin(p.yaw))/d
   pegel=vol*rpm*(sitz?.53:h.luft?0:1/(1+(d/r)**2))
   filter=sitz?4200:Math.max(920,15500/(1+d*.043))
  }
  loop(clip,pegel,pan,.16,filter,ton,'werkhof88/'+id)
 }
}
