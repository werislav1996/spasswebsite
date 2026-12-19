// Nahfeld. Die Körner der Gürtelschnalle klingen gegen einen gedämpften
// Messingring. Diese kurzen Puffer werden nur einmal pro Audiokontext gebaut.
export function installNight(ctx,clips){
 const sr=32000,pi=2*Math.PI
 let seed=39077
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
 function clip(id,duration,sample){
  const b=ctx.createBuffer(1,Math.round(duration*sr),sr),v=b.getChannelData(0)
  for(let j=0;j<v.length;j++)v[j]=Math.tanh(sample(j/sr))*Math.min(1,j/32,(v.length-j)/180)
  clips.set(id,b)
 }
 clip('afterShock',1.87,t=>Math.exp(-1.83*t)*(.26*Math.sin(pi*(3060*t-32*t*t))+.12*Math.sin(pi*(3071*t-31*t*t))+.17*noise()*Math.exp(-9*t)))
 for(let n=0;n<3;n++)clip('gear'+n,.29,t=>{
  let signal=noise()*.147*Math.sin(31*t)**2*Math.exp(-10*t)
  for(const dt of [0,.033+.005*n,.102-.013*n]){
   const a=t-dt
   if(a>0)signal+=(noise()*.51*Math.exp(-360*a)+.31*Math.sin(pi*(1534+127*n)*a)+.29*Math.sin(pi*(2489-62*n)*a))*Math.exp(-67*a)
  }
  return signal
 })
 let prev=0,burst=0
 clip('ember',2.27,t=>{
  prev+=.15*(noise()-prev)
  burst=noise()>.995?.82:burst*.93
  return .69*prev+burst*noise()+.17*Math.sin(pi*83*t)*Math.max(0,prev)
 })
}
const phrases={
 Diana:['brass',[-5,0,2,7,3],.155,-.24],
 Lara:['mute',[12,7,10,3,5,7],.118,.25],
 Ted:['rim',[0,7,12,7],.103,.13]
}
export function phrase(who,play){
 const q=phrases[who]
 if(!q)return
 const [tone,steps,delay,pan]=q
 steps.forEach((n,i)=>play(tone,i===0?.21:.16,n,pan,delay*(i+(i>=2?.52:0))))
 if(who==='Ted')play('mute',.18,12,-pan,.28)
}
const keys={story:-3,tower:2,depot:-6,port:0,tunnel:3,vault:-5}
export function leaderPulse(beat,s,level,play){
 const c=s.command
 if(!level||!c||c.done||s.mode!=='play')return
 const n=keys[c.kind]??0,t=beat%16
 if(t===0||t===6||t===10)play(t?'drumB':'drumA',level*(t?.14:.22),n-(t===6?3:0),-.15)
 if(t===2||t===9||c.live&&t===14)play('brass',level*(c.live?.217:.134),n+(t===9?6:t===14?7:0),.21)
}
