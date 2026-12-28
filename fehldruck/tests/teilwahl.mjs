// Die Werkstatt hat Millionen möglicher Kombinationen. In derselben
// Reihenfolge wie bei flatMap nur den angeforderten Ausschnitt bilden.
export function* teilwahl(basis,gruppen,teil,von){
 const teile=gruppen.map(({key,options})=>[key,options.filter(q=>!q.disabled).map(q=>q.value)]).reverse()
 const anzahl=teile.reduce((produkt,[,werte])=>produkt*werte.length,1)
 for(let index=teil-1;index<anzahl;index+=von){
  const c={...basis}
  let stelle=index
  for(const [key,werte] of teile){
   c[key]=werte[stelle%werte.length]
   stelle=Math.floor(stelle/werte.length)
  }
  yield c
 }
}
