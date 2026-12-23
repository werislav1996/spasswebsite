import assert from 'node:assert/strict'
import {installArsenal,dampedKey} from '../arsenalklang.js'
const clips=new Map()
installArsenal({createBuffer(channels,length,rate){
 assert.equal(channels,1)
 assert.equal(rate,32000)
 const data=new Float32Array(length)
 return {getChannelData:()=>data}
}},clips)
const ids=['g18','b93','p90','vector','mp7','bizon','scar','aug','famas','g36c','vss','spas','aa12','m60','mg42','harpoon','flamme','werfer','repetier','automatik','quad','gatling','rotation','eagle','sechser','mp5','uzi','sg550','akm','m82','gl','rocket','taser','fern','flamer']
const quiet=['both','lever','shield','double','m60','mg42','g18','b93','p90','vector','mp7','bizon','scar','aug','famas','g36c','vss','spas','aa12','lmg','eagle','mp5','uzi','sg550','akm','mp','compact','carbine','revolver','pump','rotation','rifle','fern','m82']
assert.equal(clips.size,ids.length*5+quiet.length*4+6)
assert(clips.has('korn'))
assert(clips.has('drumIndex'))
const signatures=new Set()
for(const [name,buffer] of clips){
 const x=buffer.getChannelData(0)
 assert(x.every(n=>Number.isFinite(n)&&Math.abs(n)<1),name)
 assert(x.findIndex(v=>Math.abs(v)>.01)<(name==='quadLock'?450:32)&&x.some(v=>Math.abs(v)>.25),name)
 assert(Math.abs(x.at(-1))<(name==='gatlingMotor'?.08:.01),name)
 signatures.add(x.slice(0,96).join())
}
assert.equal(signatures.size,clips.size)
const energy=key=>clips.get(key).getChannelData(0).reduce((sum,x)=>sum+x*x,0)
for(const id of quiet)for(let i=0;i<4;i++){
 assert(clips.has(dampedKey(id)+i))
 if(ids.includes(id))assert(energy(dampedKey(id)+i)<energy(id+i)*.46)
}
for(const id of ids)assert(clips.has('frame_'+id))
assert.equal(dampedKey('pistol'),'quiet')
assert.equal(dampedKey('m82'),'m82Quiet')
assert(!dampedKey('flamer'))
console.log(clips.size,'eigene Impulse mit getrenntem Anschlag, Gehäuse, Dämpfer und Nachlauf geprüft.')
