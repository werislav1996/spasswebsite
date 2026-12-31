// Die Luzernstrasse verlässt am östlichen Ende der Huttwiler Achse das
// Berner AV-Gebiet. Der Strassendamm im 4-m-Raster von swissALTI3D liegt
// zwischen Bach und Hang. Einige Meter vor dem Ende der Achse fehlen
// bereits die Fahrbahnflächen. Die AV selbst bleibt unverändert.
//
// An der Nordkante liegen die Enden zweier vermessener Querstrassen.
// Die übrigen Stützpunkte folgen den angrenzenden Feld- und Uferlinien
// aus den lokalen Daten. Die gegenüberliegende Kante ist aus der
// letzten Breite und dem flachen Teil der Geländequerprofile angenähert.
const nord=[
  [2000.51,-1321.05],[2003.7,-1322.95],[2013.19,-1327.17],
  [2031.7,-1335.4],[2057.3,-1348.3],[2137,-1386.6],[2159.01,-1395.35],
  [2160.56,-1395.97],[2163.8,-1397.3],[2245.39,-1434.59],[2250.6,-1435.88],
  [2359.3,-1486.55],[2360.24,-1487.04],[2366.42,-1489.95],[2367.12,-1490.27],
  [2573.4,-1586.4],
  // Ab dem seitlichen Zufluss weicht die Feldkante zur Bahn aus.
  // In der Folge den ebenen Streifen des Querschnitts verwenden.
  [2614,-1605.28],[2645,-1619.91],[2700,-1646.73],[2750,-1671.33],[2800,-1695.6]
]
const sued=[
  [2004.88,-1312.67],[2036,-1327.05],[2059,-1338.03],[2139,-1376.31],
  [2163,-1386.48],[2249,-1425.84],[2366,-1480.26],[2577,-1578.56],
  [2614,-1595.84],[2645,-1610.54],[2700,-1637.43],[2750,-1662.03],[2800,-1686.3]
]

export function kantonsgrenze(areas){
 // Bei einem Neuimport nur an die identischen offenen Kanten ansetzen.
 // Bereits beidseitig belegte Strassen brauchen keinen Anschluss mehr.
 const anschluesse=[[nord[0],sued[0]],[nord[1],nord[2]],[nord[12],nord[13]],[nord[13],nord[14]]]
 const treffer=new Map(anschluesse.map(([a,b])=>[a+'/'+b,0]))
 for(const {type,rings} of areas)if(type==='road')for(const r of rings){
   for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
     if(r[i]<2000||r[i]>2368||r[i+1]>-1312||r[i+1]<-1491)continue
     const a=r[j]<r[i]?j:i,b=a===i?j:i
     const id=r[a]+','+r[a+1]+'/'+r[b]+','+r[b+1]
     if(treffer.has(id))treffer.set(id,treffer.get(id)+1)
   }
 }
 if([...treffer.values()].some(zahl=>zahl!==1))return []
 return [{type:'road',kulisse:true,rings:[[...nord,...sued.slice().reverse()].flat()]}]
}
