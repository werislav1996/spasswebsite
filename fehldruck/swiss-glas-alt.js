// Die laufende Nummer in verglasen() bezeichnet eine Fenstergruppe, nicht
// eine feste Weltposition. Stand vor dem Ortsumbau ist a550161c706f.
import {schadenGueltig} from './einrichtung.js'

// Gleich gebliebene Flächen [erste neue Gruppe, letzte neue Gruppe, Summand
// zur alten Nummer]. Versetzte, geteilte und entfallene Altflächen separat
// als [alte Gruppe, Spalten, Zeilen]. Die Indizes im Steg beginnen bei null.
const plaene={
 2:{
  gleich:[[0,4],[7,22],[24,32],[267,271,124],[275,419,124],[422,430,124]],
  alt:[[5,6],[6,18],[23,8],[396,4,2],[397,13,2],[398,3,2],[544,2],[545,2]],
  steg:[[12,5],[13,5],[14,1],[15,1],[16,4],[17,2]]
 },
 3:{gleich:[[0,4],[7,9,-1]],alt:[[5,6]]},
 4:{gleich:[[0,236],[239,252]],alt:[[237,2],[238,3]]},
 5:{gleich:[[1,9,2]],alt:[[0,6],[1,5],[2,5]]},
 6:{gleich:[[0,2],[4,7]],alt:[[3,5]]},
 8:{gleich:[[0,0],[3,9,-1]],alt:[[1,6]]},
 13:{gleich:[[0,1]],alt:[]}
}

function schluessel(plan,id){
 const [art,nummer,x,y]=id.split('-'),n=Number(nummer)
 if(art==='steg')return plan.steg&&n>=12?null:id
 if(art!=='glas')return id
 const bereich=plan.gleich.find(([von,bis])=>n>=von&&n<=bis)
 return bereich?'glas-'+(n+(bereich[2]||0))+'-'+x+'-'+y:null
}

export function glasAlt(s,m){
 const q=s.sw
 if(q.glasplan!==undefined)return q.glasplan===1
 const plan=plaene[m.n]
 if(plan&&s.damage&&Object.keys(s.damage).some(id=>/^(glas|steg|sonnrain)-/.test(id))){
  const vorher=new Map(),wechsel=new Map()
  for(const b of m.breakables){
   const id=b.kind==='sglass'?schluessel(plan,b.damageId):b.damageId
   if(id===null)continue
   vorher.set(id,b)
   if(id!==b.damageId)wechsel.set(id,b.damageId)
  }
  function entfernt(id){
   vorher.set(id,{kind:'sglass',mat:'glass'})
   wechsel.set(id,null)
  }
  for(const [nr,n,h=1] of plan.alt)for(let i=1;i<=n;i++)for(let j=1;j<=h;j++)
   entfernt('glas-'+nr+'-'+i+'-'+j)
  for(const [nr,n] of plan.steg||[])for(let i=0;i<n;i++)for(let j=0;j<2;j++)
   entfernt('steg-'+nr+'-'+i+'-'+j)

  // Zuerst auch entfallene Felder mit den normalen Schadensregeln prüfen.
  // Dann in einem Zug übertragen, da eine neue Nummer selbst alt sein kann.
  if(!schadenGueltig(s,vorher))return false
  const neu=[]
  for(const [id,h] of Object.entries(s.damage)){
   const ziel=wechsel.has(id)?wechsel.get(id):id
   if(ziel!==null)neu.push([ziel,h])
  }
  s.damage=Object.fromEntries(neu)
 }
 q.glasplan=1
 return true
}
