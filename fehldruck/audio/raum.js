// Die Direktquelle erreicht unverändert den Kompressor. Ein zweiter Weg
// führt vom Gehäuse über das kurze und das lange diffuse Stereofeld.
const outside=new Set(['street','yard','dock','roof'])
const quiet=new Set(['office','cabin','customs','archive','signal'])
const bright=new Set(['atrium','bank','tube','safe','rotary','fold','depot'])

export function hallMix(name,reflect){
 if(name==='werkstatt')return [.147,.026]
 const openness=outside.has(name),hard=bright.has(name)
 const g=.74+.32*reflect
 return openness?[.035*g,.014*g]:quiet.has(name)?[.124*g,.008*g]:hard?[.058*g,.18*g]:[.103*g,.076*g]
}

function impulse(ctx,clips,name){
 // Die Faltung braucht die tatsächliche Rate des Ausgabegeräts. Lineare
 // Zwischenwerte und feste Energie pro Ohr halten die Lautheit vergleichbar.
 const left=clips.get(name+'L'),length=Math.round(left.duration*ctx.sampleRate)
 const buffer=ctx.createBuffer(2,length,ctx.sampleRate)
 for(const i of [0,1]){
  const source=clips.get(name+(i?'R':'L')).getChannelData(0)
  const target=buffer.getChannelData(i)
  let sum=0
  for(let j=0;j<target.length;j++){
   const pos=j*source.length/length,k=Math.floor(pos)
   target[j]=source[k]+((source[k+1]||0)-source[k])*(pos-k)
   sum+=target[j]*target[j]
  }
  const gain=.72/Math.sqrt(Math.max(.001,sum))
  for(let j=0;j<target.length;j++)target[j]*=gain
 }
 return buffer
}

export function reverberator(ctx,clips,destination){
 const responses=new Map(),fields=[]
 let levels=[0,0],place=''
 function prepare(){
  if(fields.length||!ctx.createConvolver||!clips.has('hallR'))return
  for(const name of ['booth','hall']){
   if(!responses.has(name))responses.set(name,impulse(ctx,clips,name))
   const gain=ctx.createGain(),field=ctx.createConvolver()
   field.normalize=false
   field.buffer=responses.get(name)
   gain.gain.value=0
   gain.connect(field).connect(destination)
   fields.push({gain,field})
  }
 }
 function update(name,reflect){
  levels=hallMix(name,reflect)
  for(const [i,lane] of fields.entries()){
   if(!place)lane.gain.gain.value=levels[i]
   else lane.gain.gain.setTargetAtTime(levels[i],ctx.currentTime,.107)
  }
  place=name
 }
 function send(source,name,reflect,amount){
  if(!fields.length){
   prepare()
   place='';update(name,reflect)
  }
  if(!fields.length)return
  const split=ctx.createGain()
  split.gain.value=amount
  source.g.connect(split)
  for(const {gain} of fields)split.connect(gain)
  source.nodes.push(split)
 }
 function clear(){
  for(const {field,gain} of fields){
   gain.disconnect();field.disconnect()
  }
  fields.length=0;place=''
 }
 return {send,clear,update,stats:()=>({levels,fields:fields.length})}
}

// Die Telefonabstimmung hält Sprache und mechanische Warnungen bei kleinen
// Lautsprechern vorne. Kopfhörerbetrieb bleibt jederzeit umschaltbar.
export function speakerEQ(ctx,limit,initial){
 const bass=ctx.createBiquadFilter(),mid=ctx.createBiquadFilter(),edge=ctx.createBiquadFilter()
 bass.type='lowshelf';bass.frequency.value=164
 mid.type='peaking';mid.frequency.value=2110;mid.Q.value=.82
 edge.type='highshelf';edge.frequency.value=6830
 bass.connect(mid).connect(edge).connect(limit)
 const bands=[bass,mid,edge],levels=[-7.6,2.65,-2.8]
 function set(value,instant=false){
  bands.forEach((b,i)=>{
   const dB=value?levels[i]:0
   if(instant)b.gain.value=dB
   else b.gain.setTargetAtTime(dB,ctx.currentTime,.035)
  })
 }
 set(initial,true)
 return {input:bass,set,stats:()=>bands.map(b=>b.gain.value)}
}
