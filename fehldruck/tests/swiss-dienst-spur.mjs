// Optionale Messausgabe für swiss-grundriss.mjs. Kein Zustand am Spielobjekt.
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
const ziel=process.env.SWISS_ATLAS
const ort=q=>[q.x,q.z,q.y].map(x=>+x.toFixed(3))
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
// Geraden aus den Messpunkten entfernen. Ecken und Höhenwechsel dürfen dabei
// höchstens 7 Zentimeter von einem gezeichneten Abschnitt abweichen.
function kuerzen(liste){
 if(liste.length<=2)return liste
 const a=liste[0],b=liste.at(-1),d=b.map((x,i)=>x-a[i])
 const dd=d[0]**2+d[1]**2+d[2]**2||1
 let wahl,maximum=.07
 for(let i=1;i<liste.length-1;i++){
  const q=liste[i],u=Math.max(0,Math.min(1,((q[0]-a[0])*d[0]+(q[1]-a[1])*d[1]+(q[2]-a[2])*d[2])/dd))
  const fehler=dist(q,[a[0]+u*d[0],a[1]+u*d[1],a[2]+u*d[2]])
  if(fehler>maximum){maximum=fehler;wahl=i}
 }
 if(!wahl)return [a,b]
 return [...kuerzen(liste.slice(0,wahl+1)).slice(0,-1),...kuerzen(liste.slice(wahl))]
}
export function schreiber(s,art){
 if(!ziel)return
 const messung=new Map()
 const notiere=(wer,e,ende)=>{
  const a=messung.get(wer)||[],p=ort(e)
  if(!a.length||dist(p,a.at(-1))>(ende?.002:.165))a.push(p)
  if(!messung.has(wer))messung.set(wer,a)
 }
 const takte=(s,ende=false)=>{
  if(art==='reserve'){
   for(const r of s.sw.reserve)for(const j of r.ids)notiere(j,s.enemies[j],ende)
   for(const v of s.sw.konvoi)notiere(v.id,v,ende)
  }else for(const e of s.enemies)if(e.sw.dienst&&e.sw.runde&&!e.sw.dienst.umlauf)notiere(e.id,e,ende)
 }
 takte(s)
 return {
  takte,
  schreibe(s){
   takte(s,true)
   const spuren=Array.from(messung,([id,fahrt])=>[id,kuerzen(fahrt)])
   const log=art!=='reserve'?{}:{
    rufe:s.sw.reserve.map(r=>({id:r.id,von:r.ort,anlass:r.quelle,
     leute:r.ids.map(id=>s.enemies[id].posten),auftrag:r.ziel,wagen:r.wagen,ab:r.ruf,ankunft:r.ankunft})),
    ereignisse:s.sw.protokoll.filter(p=>p.id.startsWith('R')||p.id.startsWith(s.op+'/R')).map(q=>[q.id,+q.t.toFixed(3),q.aktion,q.figur])
   }
   writeFileSync(join(ziel,s.op+'-'+art+'.json'),JSON.stringify({spuren,...log}))
  }
 }
}
