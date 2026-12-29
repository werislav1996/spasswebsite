// Aufnahmen der fünf Modellgehäuse. Die Kamerakoordinaten beziehen
// sich auf den Rumpf, bei der XM25 auf den tatsächlichen Magazinschacht.
export const rahmen100={
 striker:['kranz100','Speichenkranz','Zwei äussere Laufringe fassen die Trommel. Die geneigten Speichen laufen mit den Kammern.'],
 fern:['leiter100','Leiterchassis','Zwei offene Seitenleitern zwischen dem kurzen Vorderschaft und einer geteilten Frontbuchse.'],
 xm25:['sattel100','Sattelrahmen','Unten offene Führungswangen am hinteren Schacht und eine tiefe, durchbrochene Frontwiege.'],
 quad:['holm100','Vierholmrahmen','Vier kräftige Eckholme mit kurzen Überwürfen. Die Kassette kann seitlich herausfahren.'],
 m2:['bund100','Ringmantel','Ein gerippter Laufansatz, geteilte Manschetten und ein mit dem Gurtdeckel schwenkendes Joch.']
}
export const ids100=Object.keys(rahmen100)
function film(id,name,art,ort,ziel,hoehe,yaw,pitch,schwenk,anker){
 return {name,art,ort,hoehe,yaw,pitch,kamera:'detail',fahrt86:{ziel,schwenk,anker},
  wechsel:art==='shot'?'zeitlupe':art==='reload'?'leer':undefined,tempo:art==='shot'?.25:.7,teil100:rahmen100[id][0]}
}
const proben={
 striker:film('striker','Striker · Speichen vor der Ladeklappe drehen','shot',[-43,-2,-89],[-25,11,-166],170,-.94,.31,-1.22),
 fern:film('fern','AWM · Zwischen den Leiterholmen hindurchblicken','inspect',[0,4,-293],[0,11,-514],145,1.23,-.24,.89),
 xm25:film('xm25','XM25 · Kassette zwischen den Sattelwangen führen','reload',[0,-94,-20],[0,4,5],202,-1.36,-.34,-.71,'schacht'),
 quad:film('quad','M202 · Vom Vierholmrahmen zum Kassettenanschlag','reload',[0,83,-315],[-91,67,126],292,-2.04,.38,.8),
 m2:film('m2','M2 · Deckeljoch über der Gurtbahn anheben','reload',[0,24,-537],[0,61,-217],245,-1.74,.52,.51)
}
export const titel100=id=>proben[id]?.name
export const probe100=g=>!g.akimbo&&proben[g.id]?.teil100===g.gehaeuse?proben[g.id]:undefined
