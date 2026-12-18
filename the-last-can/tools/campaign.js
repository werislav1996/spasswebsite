// Nachweis für erste Entscheidungen, Endlosmodus und Endspiel mit voller Forschung.
// Aufruf: node tools/campaign.js > kampagnen.json
import {simulate} from './simulate.js'
import {research,difficulties} from '../progress.js'
const series=[]
for(const [i,diff,limit,progress] of [[96,1,100,'Serie'],[0,1,50,'Neu'],[18,1,50,'Neu'],[96,0,100,'Voll'],[96,2,50,'Voll'],[96,3,50,'Voll'],[96,4,50,'Voll'],[18,4,50,'Voll']]){
  const data={i,difficulty:difficulties[diff],limit,progress}
  const nodes=progress==='Serie'?null:progress==='Neu'?[]:research.map(n=>n.id)
  let previous=0
  const r=simulate(i,20261218,limit,diff,s=>{
    if(s.enemies.length)data.enemy??=+s.time.toFixed(2)
    if(s.stats.built>(progress==='Voll'?1:0))data.build??=+s.time.toFixed(2)
    if(s.passives.some(p=>s.weapons.some(w=>w.type===p.type)))data.synergyWave??=s.wave
    if(s.time<=300&&s.level>previous){previous=s.level;data.levelAtFiveMinutes=s.level}
    if(s.phase==='win')data.victory=+s.time.toFixed(2)
  },nodes)
  if(r.seconds<300)data.levelAtFiveMinutes=null
  series.push({...data,seed:r.seed,completed:r.completed,bosses:r.bosses,cause:r.completed===limit?'Ziel erreicht':r.cause,seconds:+r.seconds.toFixed(2)})
}
console.log(JSON.stringify(series,null,2))
