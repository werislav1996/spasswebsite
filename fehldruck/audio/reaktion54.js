// Kurze, örtliche Zusatzschichten. Nur beim Kontakt oder Atemwechsel starten.
export const farben54=['faser','naht','visier','schale','gurt','glimmen','flackern','ausatmen','zittern','last']
export function bank54(ctx,clips){
 const hz=32000,tau=2*Math.PI
 let seed=910120
 for(const art of farben54)for(let take=0;take<3;take++){
  const atem=art==='ausatmen'||art==='zittern',feuer=art==='glimmen'||art==='flackern'
  const dauer=atem?.77:feuer?.615:art==='last'?.41:.26
  const b=ctx.createBuffer(1,Math.round(hz*dauer),hz),x=b.getChannelData(0)
  let tief=0,m=0,oben=0,peak=.001,asche=0
  for(let i=0;i<x.length;i++){
   const t=i/hz,u=t/dauer,v=(.934+.068*take)*t
   const r=(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1
   oben+=.45*(r-oben);m+=.156*(oben-m);tief+=.03*(m-tief)
   const luft=oben-m,h=r-oben,w=m-tief
   const z=Math.abs(Math.sin(v*139+Math.sin(96*v)))
   const ring=f=>Math.sin(tau*v*f)
   const ab=Math.exp(-v*19),nach=Math.exp(-Math.abs(v-.047-take*.013)*86)
   let a
   if(atem){
    const p=art==='zittern'?Math.pow(.54+.46*ring(5.5),1.4):1-u
    a=(.56*luft+1.3*w+tief+.28*ring(106-13*u))*p*Math.sin(Math.PI*u)
   }else if(feuer){
    asche=r>.994?1:asche*.993
    a=(asche**4*(.55*h+w)+tief*1.2+.41*w)*(art==='glimmen'?1-u:.7+.26*ring(6))
   }else if(art==='visier'||art==='schale'){
    const f=art==='visier'?2380:590
    a=(.42*ring(f)+.19*ring(f*1.86)+.55*luft)*ab+(h+.17*ring(f*1.33))*nach
   }else if(art==='last')a=(2.2*tief+.7*ring(83-40*u))*(ab+.52*nach)+.46*w*Math.exp(-v*7)
   else{
    const k=art==='faser'?1:art==='naht'?.7:.3
    a=(luft*k+.4*w+.22*h*k)*(z**4+.31)*Math.exp(-v*9)+nach*(w+.21*ring(330)*(1-k))
   }
   x[i]=Math.tanh(a)*Math.min(1,i/44,(x.length-1-i)/490)
   peak=Math.max(peak,Math.abs(x[i]))
  }
  for(let i=0;i<x.length;i++)x[i]*=.62/peak
  clips.set('r54'+art+take,b)
 }
}
