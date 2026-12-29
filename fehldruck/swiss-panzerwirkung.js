// Panzerung gehört dem gegnerischen Konvoi. Adlerauge hat eigene Abfangregeln.
import {achse,lokal,fahrzeugMasse,panzerKontur,vorOrt} from './swiss-fuhrpark.js'
import {len,clear,clamp} from './space.js'

export const gepanzert=v=>v.kind==='tank'||v.kind==='apc'
export function panzerstand(v){
 if(typeof v.id!=='string')return false
 if(!gepanzert(v)||v.id.startsWith('swiss13/'))
  return v.antriebsausfall===undefined&&v.trefferTurm===undefined&&(!gepanzert(v)||v.waffenausfall===undefined)
 if(v.antriebsausfall!==undefined&&(v.antriebsausfall!==true||v.speed!==0))return false
 const n=v.trefferTurm
 return (n===undefined||Number.isFinite(n)&&n>0&&n<=104)&&
  v.waffenausfall===(n===104?true:undefined)&&!(v.waffenausfall&&(v.zielt||v.ziel||v.sichtung||v.folgeschuss))
}
function zone(v,at,station){
 if(station)return 'Turm'
 if(!at)return 'Seite'
 const q=lokal(v,at),{w,d}=fahrzeugMasse(v.kind)
 // Auf dem Dach und ohne Ortsangabe gilt die neutrale Seitenwirkung.
 if(Math.abs(q.z)<d*.5-.001||Math.abs(q.x)/w>Math.abs(q.z)/d)return 'Seite'
 return q.z<0?'Front':'Heck'
}
const werfer=new Set(['javelin','hornisse','billard','tvrocket','sticky','mortar','gm94','piat','xm25','rocket','quad','werfer','gl','sechser'])
export function panzerwirkung(v,schaden,waffe,station,kontext){
 const ort=zone(v,kontext?.at,station)
 // Anonyme Alttreffer bleiben auf der bisherigen Schadenskurve.
 let faktor=schaden<66?.2:1
 if(waffe){
  if(kontext?.load==='armor'&&!kontext.druck&&['javelin','tvrocket','piat','quad','rocket'].includes(waffe))faktor=2.25
  else if(kontext?.load==='explosive')faktor=.75
  else if(werfer.has(waffe))faktor=1
  else if(waffe==='grenade'||waffe==='wrack')faktor=.45
  else if(kontext?.bord)faktor=.2
  else if(waffe==='gotthard')faktor=kontext?.load==='hard'?.49:.36
  else if(waffe==='nitro')faktor=kontext?.load==='hard'?.28:.2
  else if(['intervention','m2','m82'].includes(waffe))faktor=kontext?.load==='hard'?.32:.25
  else faktor=kontext?.load==='hard'?.22:.12
 }
 const wert=schaden*faktor*(ort==='Front'?.9:ort==='Heck'?1.25:1)
 return {wert,antrieb:ort==='Heck'&&!kontext?.druck&&wert>=80,
  turm:station?(v.anlass==='luftdienst'?schaden:wert):0}
}
// Kürzeste freie Strecke zur gedrehten Hülle statt zum Wagenmittelpunkt.
// Andere Rümpfe, Glas und Wände bleiben vor blastDamage wirksame Deckung.
export function panzerDruck(s,src,radius,kraft,direkt,treffer){
 if(s.sw.n===13||!(radius>0))return
 for(const v of s.sw.konvoi){
  if(!gepanzert(v)||v.id===direkt||!vorOrt(v)||v.hp<=0||len(v,src)>radius+6)continue
  let abstand=radius,at
  for(const {p,w,h,d} of panzerKontur(v)){
   const q=lokal(p,src)
   const punkt=achse(p,clamp(q.x,-w/2,w/2),clamp(q.z,-d/2,d/2),clamp(q.y,0,h))
   const weg=len(src,punkt)
   if(weg<abstand&&clear(s,src,punkt,.001,false,v.id)){abstand=weg;at=punkt}
  }
  if(at)treffer(v.id,kraft*(1-abstand/radius),at)
 }
}
