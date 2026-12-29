// Sollwerte aus dem Werkstattplan, unabhängig von den Tabellen im Spiel.
import {teile33,faecher33} from '../werkstatt-zubehoer.js'
import {config} from '../ausruestung.js'
export const magazine={
 drum:{p08:32,m1911:24,m92:40,p210:24,mac10:60,vz61:48,fg42:45,bren:60},
 compactDrum:{mp40:56,carbine:50,g36c:50,fal:45,an94:60,stg44:55,g3:45,sg553:60,m1918:45},
 twin:{b93:56,mp9:64,ash12:48,f2000:80},
 light:{p90:35,bizon:32,g11:30,rpd:60},
 long:{wa2000:10,w1897:7,shockwave:7,dp27:63},
 beltDrum:{pkm:75,m1919:75,mag58:75}
}
export const zufuhr=Object.fromEntries(Object.entries(magazine).flatMap(([key,ids])=>
 Object.entries(ids).map(([id,n])=>[id,{key,n}])))
export function zusammen(id){
 const teile=Object.fromEntries(faecher33.map(k=>[k,teile33[id][k].value]))
 return {...config({id}),...teile,magazine:zufuhr[id]?.key??'standard'}
}
