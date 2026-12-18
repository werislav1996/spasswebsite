// Ein regulärer Lauf mit vollständiger Forschung. Kein Schutz und keine Testobjekte.
import {simulate} from './simulate.js'
import {research} from '../progress.js'
const rows=[]
for(const i of [18,12,42,30,66,72,90,114,138,162,186,210]){
  const r=simulate(i,20261218,100,0,null,research.map(n=>n.id))
  const {seed,char,map,completed,seconds,bosses,strategy,cause,lost}=r
  rows.push({i,seed,char,map,completed,seconds,bosses,strategy,cause:completed===100?'Welle 100 geschafft':cause,lost})
  if(completed===100)break
}
console.log(JSON.stringify(rows,null,2))
