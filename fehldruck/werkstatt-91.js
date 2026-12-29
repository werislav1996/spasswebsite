import {serie91} from './werkstatt-serie91.js'
import {magazin91} from './werkstatt-magazin91.js'

// Die Grundprobe gehört zum Seriengehäuse. Eine Magazinprobe bleibt
// auch nach dem Wechsel in ein kompatibles anderes Gehäuse auswählbar.
export const formen91={}
for(const [id,serie] of Object.entries(serie91))formen91[id]={serie}
for(const [id,magazine] of Object.entries(magazin91))Object.assign(formen91[id]??={},magazine)
export const ids91=Object.keys(formen91)
export function titel91(id){return Object.values(formen91[id]??{}).map(p=>p.name)}
export function zusatzproben91(g){
 const formen=formen91[g.id]
 if(!formen||g.akimbo)return []
 return [g.gehaeuse==='none'&&formen.serie,formen[g.magazine]].filter(Boolean)
}
