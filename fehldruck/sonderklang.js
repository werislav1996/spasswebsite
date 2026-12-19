// Vier verschiedene Impulse pro Stellung. Der erste mechanische Anschlag
// liegt direkt auf dem Schuss, die Druckfahnen und Resonanzen folgen im Raum.
const bank={
  flare:[.81,79,1480,252,.56],rivet:[.56,106,2880,708,.36],
  shield:[.38,120,2020,383,.38],air:[.64,62,730,93,.52],baton:[.47,175,4640,813,.41]
}
const tau=Math.PI*2
export function specialSamples(id,alt,take,rate=32000){
 const [length,bottom,upper,frame,weight]=bank[id]
 const out=new Float32Array(Math.ceil((length+(alt?.061:0)+take*.004)*rate))
 let seed=(id.charCodeAt(0)+take*3923+(alt?19217:88))*7753,lp=0,treble=0,old=0
 const pitch=[1,.937,1.059,.976][take]*(alt?.886:1)
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1)
 const wave=(f,t)=>Math.sin(tau*f*pitch*t)
 const tail=(t,delay,k)=>t<delay?0:Math.exp(-(t-delay)*k)
 const pop=(t,delay,f)=>t<delay?0:tail(t,delay,124)*(wave(f,t-delay)+.56*wave(f*2.19,t-delay))
 for(let i=0;i<out.length;i++){
  const t=i/rate,n=random()
  lp+=.15*(n-lp);treble+=.62*(n-treble)
  const hp=n-treble,air=treble-old;old=treble
  const thump=wave(bottom,t+.016*(1-Math.exp(-92*t)))*Math.exp(-t*21)
  let v=(.12+weight*.8)*hp*Math.exp(-t*124)+weight*thump
  if(id==='flare'){
   // Startknall, Nachbrennen und die Tonhöhe des Pfeifkopfs.
   const plume=(1-Math.exp(-48*t))*tail(t,0,5.6)
   v+=.74*lp*Math.exp(-19*t)+.27*wave(frame,t)*Math.exp(-32*t)
   v+=plume*(.38*hp+.34*lp+.155*wave(upper,t*(alt?.46+.35*t:.9-.39*t)))
   v+=.24*pop(t,.127+.004*take,412)+.13*pop(t,.186,769)
   if(alt)v+=.055*wave(720,t+.002*wave(9,t))*plume
  }else if(id==='rivet'){
   // Stösselkörper, zweite Rastung und das Ausklingen der Führung.
   v+=.48*(lp+treble)*Math.exp(-43*t)+.19*wave(upper,t)*Math.exp(-26*t)
   v+=.25*wave(frame,t)*Math.exp(-18*t)+.11*wave(1.419*frame,t)*Math.exp(-10*t)
   v+=.42*pop(t,.087+.005*take,348)+.23*pop(t,.191,1061)
   if(alt)v+=.39*pop(t,.033,184)+.18*tail(t,.033,22)*wave(423,t)
  }else if(id==='shield'){
   const plate=alt?.23:.11
   v+=.94*treble*Math.exp(-58*t)+.43*lp*Math.exp(-22*t)+.23*wave(upper,t)*Math.exp(-73*t)
   v+=plate*wave(frame,t)*Math.exp(-14*t)+plate*.53*wave(619,t)*Math.exp(-9*t)
   v+=.28*pop(t,.014+.002*take,995)+.23*pop(t,.043,580)
   if(alt)v+=.35*tail(t,.021,36)*hp
  }else if(id==='air'){
   // Der breite Strahl öffnet zwei nacheinander angesteuerte Ventile.
   const width=alt?8:14
   const jet=(1-Math.exp(-165*t))*Math.exp(-t*width)
   v+=jet*(1.27*lp+.26*treble+.18*hp+.156*wave(upper,t-.4*t*t))
   v+=.22*wave(frame,t)*Math.exp(-24*t)+.35*pop(t,.181+.005*take,384)
   if(alt)v+=.67*tail(t,.068,12)*(lp+.4*air)
  }else{
   const phase=t*(alt?95:68)+.13*wave(11,t)
   const gate=Math.pow(Math.abs(Math.sin(phase*Math.PI)),10)
   const spark=(1.24*air+.32*wave(upper,t+.0002*wave(63,t)))*gate
   v+=spark*Math.exp(-t*(alt?9:15))+.21*pop(t,.004,frame)
   v+=.38*Math.exp(-18*t)*(lp+.43*wave(94,t))
   if(alt)v+=.32*pop(t,.113+.002*take,430)
  }
  out[i]=.88*Math.tanh(v*1.37)*Math.min(1,(out.length-i)/460)
 }
 return out
}
// Die Bediengeräusche verwenden nur die Resonanzen des Gehäuses.
// Scharnier, Spannfeder, Stahlplatte, Ventil und Relais klingen getrennt.
export function gripSamples(id,rate=32000){
 const knocks={
  flare:[[0,415,.56],[.034,633,.38],[.102,367,.49]],
  rivet:[[0,764,.53],[.031,1077,.39],[.06,1120,.28],[.129,284,.52]],
  shield:[[0,182,.48],[.014,423,.33],[.057,201,.4]],
  air:[[0,368,.58],[.069,641,.41]],
  baton:[[0,1114,.37],[.021,1571,.28],[.08,1295,.34]]
 }[id]
 const out=new Float32Array(Math.ceil((knocks.at(-1)[0]+.21)*rate))
 let seed=id.charCodeAt(1)*57394,low=0
 for(let i=0;i<out.length;i++){
  const t=i/rate,noise=(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2147483648-1
  low+=.2*(noise-low)
  let v=0
  for(const [start,f,gain] of knocks){
   const d=t-start
   if(d>=0)v+=gain*((.48*noise+.38*low)*Math.exp(-d*174)+
    (.65*Math.sin(tau*f*d)+.21*Math.sin(tau*f*2.68*d))*Math.exp(-d*(id==='shield'?22:42)))
  }
  if(id==='air'&&t>.04)v+=.51*low*Math.exp(-9*(t-.04))
  if(id==='baton'&&t>.08)v+=.091*Math.sin(6560*t+7121*t*t)*Math.exp(-19*(t-.08))
  out[i]=.87*Math.tanh(v*1.9)*Math.min(1,(out.length-i)/310)
 }
 return out
}
export function installSpecial(ctx,clips){
 const add=(name,data)=>{
  const buffer=ctx?.createBuffer?ctx.createBuffer(1,data.length,32000):new AudioBuffer({numberOfChannels:1,length:data.length,sampleRate:32000})
  buffer.getChannelData(0).set(data)
  clips.set(name,buffer)
 }
 for(const id of Object.keys(bank)){
  add('frame_'+id,gripSamples(id))
  for(const alt of [false,true])for(let n=0;n<4;n++)add(id+(alt?'Alt':'')+n,specialSamples(id,alt,n))
 }
}
