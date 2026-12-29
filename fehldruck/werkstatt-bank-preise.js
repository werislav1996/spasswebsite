// Beide Montagewege verwenden dieselben Preise. Bereits montierte Teile,
// Serienzustand und Bediengriffe wie Zoom oder Feuerwahl sind gratis.
const preise={
 optic:95,laser:65,fireMode:0,zoom:0,akimbo:250,magazine:80,grip:45,support:140,
 extra:60,schaft:80,geklappt:0,muzzle:100,barrel:135,slide:85,detail:60,
 zubehoer:70,beschlag:55,gehaeuse:160,vorderschaft:60,carrier:95
}
export function umbauPosten(alt,neu,serie){
 return Object.entries(neu).filter(([key,value])=>alt[key]!==value).map(([key,value])=>({
  key,value,preis:serie[key]===value?0:preise[key]??0
 }))
}
export const umbauPreis=(alt,neu,serie)=>umbauPosten(alt,neu,serie).reduce((n,p)=>n+p.preis,0)
