// Einmalig erzeugte, kurze Geräusche für den vorhandenen Raumkanal.
export function installUmwelt(ctx,clips){
 const sr=24000,pi2=2*Math.PI
 let keim=4719
 const rauschen=()=>((keim=Math.imul(1664525,keim)+1013904223>>>0)/2147483648)-1
 function klang(name,dauer,wert){
  const b=ctx.createBuffer(1,Math.ceil(sr*dauer),sr),a=b.getChannelData(0)
  let tief=0,mitte=0,luft=0,fern=0
  for(let i=0;i<a.length;i++){
   const t=i/sr,n=rauschen()
   tief+=.037*(n-tief);fern+=.021*(tief-fern)
   mitte+=.18*(n-mitte);luft+=.67*(n-luft)
   const v=wert(t,fern,tief-fern,mitte-tief,luft-mitte)
   a[i]=Math.tanh(v)*Math.min(1,i/22,(a.length-1-i)/360)
  }
  clips.set(name,b)
 }
 const impuls=(t,abfall)=>t<0?0:Math.exp(-abfall*t)
 klang('ferndonner',3.85,(t,b,l,m)=>{
  const r=impuls(t,1.64)+.76*impuls(t-.36,1.39)+.44*impuls(t-1.38,1.84)
  return (5.1*b+2.4*l)*r*Math.min(1,t*14)+.79*m*impuls(t-.17,9)
 })
 klang('windtuch',.81,(t,b,l,m,h)=>{
  const knick=impuls(t-.04,24)+.5*impuls(t-.12,22)+.84*impuls(t-.46,16)
  return (3*l+1.7*m+.45*h)*knick+.34*m*Math.sin(Math.PI*t/.81)**2
 })
 klang('schneeboe',2.43,(t,b,l,m,h)=>Math.sin(Math.PI*t/2.43)**2*
  ((.43+.13*Math.sin(9*t))*m+.23*h+1.38*l+.066*Math.sin(1380*t+13*Math.sin(4.7*t))))
 let tropfen=0,hz=0
 klang('prasseln',1.8,(t,b,l,m,h)=>{
  if(rauschen()>.996){tropfen=t;hz=pi2*(1500+960*rauschen())}
  const dt=t-tropfen
  return (.51*h+.6*m)*impuls(dt,68)+.14*Math.sin(hz*dt)*impuls(dt,127)
 })
 klang('anzeiger',.29,(t,b,l,m,h)=>{
  const r=impuls(t,83)+.73*impuls(t-.069,48)+.32*impuls(t-.108,36)
  return (m+1.28*h+.28*Math.sin(pi2*1265*t))*r
 })
 klang('lagerrasseln',.94,(t,b,l,m,h)=>{
  const puls=Math.max(0,Math.cos(t*46+t*t*21))**4
  return (m+.65*h+.19*Math.sin(pi2*437*t))*puls*Math.sin(Math.PI*t/.94)
 })
 // Luftunterstützung. Der Strahlantrieb zieht einmal über den Hörer,
 // beim Propeller bleibt ein pulsierendes tiefes Motorgeräusch.
 klang('ueberflug53',2.76,(t,b,l,m,h)=>{
  const u=t/2.76,pegel=Math.sin(Math.PI*u)**1.7
  const lauf=t-.058*Math.log(Math.cosh(5*(t-1.32)))
  return pegel*(3.2*b+2.1*l+1.03*m+.33*h+.14*Math.sin(pi2*167*lauf)+.053*Math.sin(pi2*842*lauf))
 })
 klang('propeller53',3.5,(t,b,l,m)=>{
  const fase=pi2*37*t+.33*Math.sin(9*t),w=.8+.17*Math.sin(fase)
  return Math.sin(Math.PI*t/3.5)**.42*w*(3*b+1.7*l+.56*m+.32*Math.sin(fase*2)+.13*Math.sin(fase*3.07))
 })
}
