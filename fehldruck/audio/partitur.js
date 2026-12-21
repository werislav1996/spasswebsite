// «Nachtsatz» · 96 Viertel pro Minute · 1,25 s pro Walzenzyklus.
export const measure=60/96/4
const bassLines=[
  [[0,0],[6,7],[10,10],[14,1]],
  [[0,0],[5,12],[8,7],[11,6],[14,5]],
  [[0,3],[6,10],[10,8],[15,7]],
  [[0,5],[3,3],[8,2],[11,1],[14,-1]],
  [[0,0],[7,12],[10,7],[13,3]],
  [[0,0],[4,6],[7,5],[12,3]],
  [[0,-2],[6,5],[9,8],[14,10]],
  [[0,-1],[3,6],[7,3],[10,1],[15,-1]]
]
const horns=[
  [[3,7],[7,3],[10,2]], [[8,0]], [[3,10],[6,7]], [[2,6],[10,5],[15,1]],
  [[2,12],[6,7],[11,3]], [[10,0]], [[3,8],[6,10],[11,5]], [[7,3],[9,1],[12,-1]]
]
const kicks=[[0,6,8,11],[0,3,7,10,14],[0,6,9,13],[0,5,8,10,15]]
export function orchestrate(n,s,level,play,at){
  const bar=(n>>4)%8,k=n%16,r=k%8,f=s.flags
  const {p}=s
  const yard=p.z>=32&&p.z<66&&p.x<34,street=p.z>=66
  const lab=p.x>=64&&p.z<46,inside=!street&&!yard
  const finale=f.started&&street
  if(!f.stopped&&!finale&&!s.practice){
    const gain=street?.024:yard?(f.entry?.25:.057):lab?.086:.47
    if(r===0)at('drumA',[28,2,19],gain,1,27)
    if(r===3)at('drumB',[44,3,26],gain*.96,1,26)
    if(r===4)at('chain',[39,2,25],gain*.58,1,24)
    if(r===2||r===5)at('paper'+(bar+k)%4,[48,2,33],gain*.49,1.13,21)
    if(p.x>=57&&p.z>=38&&inside){
      if(k%2===0)at('roller',[73,1,53],.31,k%4===0?.94:1.07,16)
      if(k===9&&bar%2===0)at('hiss',[82,2,57],.29,1.54,17)
    }
  }
  if(!f.started) {
    if((street||yard)&&n%96===12)at('tram',[62,1,80],.34,.94,41)
    if((street||yard)&&n%64===29)at('tyres',[24,0,81],.37,1,17)
    if((street||yard)&&[4,9,15].includes(k)&&bar%3===1)at('drip',[14,2,73],.28,1+k*.03)
    if(lab&&!f.power){
      if(n%64===9)at('copy',[72.9,6.2,15.3],.4,1.05,17)
      if([0,1,3,4,6,11].includes(k)&&bar%2)at('key',[81,6,14],.24,.91+k*.023,12)
    }
    if(s.stage===4&&!f.stopped&&n%16===7)at('paper2',[60,1.15,49],.54,.74,11)
  }
  // Stille nach dem Maschinenstopp. Nur das Bossmotiv darf die Pause durchbrechen.
  if(!level||s.practice||finale||f.stopped||s.stage===5&&!f.started)return
  const intensity=f.started?2:s.alert||0
  const drive=intensity===2
  if(s.reporting){
    if(k%4===0)play('stab',.184*level,k%8?10:7,-.31)
    if(k%4===2)play('rim',.136*level,2,.26)
  }else if(p.hp>0&&p.hp<=25&&(r===0||r===2)){
    play('drumA',(r===0?.202:.128)*level,-5,-.07)
  }
  if(bar===7&&k>=12&&!drive)return
  if(!intensity&&p.crouch){
    if(k===0)play('bass',.159*level,bassLines[bar][0][1],0)
    if(k===10)play('mute',.116*level,bar%2?7:3,-.2)
    return
  }
  for(const [slot,note] of bassLines[bar])if(slot===k)
    play(slot>0&&slot!==8?'mute':'bass',.258*level,note,-.06)
  if(k===4||k===12||k===15&&bar%2)play('brush',.152*level,k===12?-3:0,.29)
  if(intensity>0){
    if(k===0||k===8)play('drumB',.153*level,-2,-.31)
    for(const [slot,note] of horns[bar])if(slot===k)
      play(slot>=8&&bar%2?'brass':'stab',.131*level,note,.21)
    if(k===6||k===14)play('rim',.082*level,bar%2?2:-1,-.42)
  }
  if(!drive)return
  if(kicks[bar%4].includes(k))play('kick',.271*level,0,0)
  if(k===4||k===12||k===15&&bar%2)play('snare',.188*level,k===15?3:0,-.18)
  if(k%2===0||k===7||k===13)play('hat',(k%4===0?.108:.073)*level,k%2?4:0,.41)
  if(k===6||k===10)play('mute',.112*level,bar%2?12:7,.07)
}
