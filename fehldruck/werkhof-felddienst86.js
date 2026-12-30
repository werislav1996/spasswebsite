// Feste Betriebsanlagen der vier Bezirke. Nur die Ausbaustufe und der
// Besitz sind dauerhaft. Fahrten und Animationen laufen in der Spieluhr.
import {bezirke84,ausbau86,imBesitz,haeuser86} from './werkhof-felder85.js'
import {randX,randZ} from './werkhof-plan.js'
import {vorrat86} from './werkhof-posten86.js'
import {module82,deckungNeu} from './werkhof-basis82.js'
import {active,injure} from './combat.js'
import {wagenTreffer} from './werkhof-fahrzeuge.js'
import {dist,clear,smokeFree,sound,eyes,face} from './space.js'

export function besatzung86(h){
 const liste=h.fremd86=[]
 for(const r of bezirke84)if(h.besetzt86&1<<r.id){
  for(const j of [-1,1]){
   const x=r.x+j*2.12,z=r.z+(r.z<0?1.89:-1.89)
   liste.push({x,y:.48,z,left:x-.92,right:x+.92,low:0,high:.96,back:z-.22,front:z+.22,
    mat:'concrete',kind:'hof',bezirk86:r.id})
  }
 }
}
export function lieferung86(h,id){
 const st=ausbau86(h.versorgung,id)
 if(st<2||!(h.reviere84&1<<id))return 0
 const posten=h.versorgung.bauten.filter(b=>b.revier85===id&&b.rest<vorrat86(b)&&!!module82[b.art].höhe===(id===1))
 posten.sort((a,b)=>a.rest/vorrat86(a)-b.rest/vorrat86(b))
 for(const b of posten.slice(0,st-1))b.rest=Math.min(vorrat86(b),b.rest+Math.ceil(vorrat86(b)*.1*st))
 if(posten.length){
  if(id===1)deckungNeu(h)
  ;(h.lieferung86??=[])[id]={ab:h.zeit,ziel:posten[0]}
 }
 return Math.min(posten.length,st-1)
}
function patrouille(s,r,st,emit,panzer=false){
 const h=s.hof,zug=r.id===0
 const w=(h.wache86??=[])[panzer?4:r.id]??={yaw:zug?Math.PI:0}
 const p=panzer?(h.mobil84[2]?{x:h.mobil84[2].x,y:4.92,z:-94.5}:{x:-38,y:4.92,z:-112}):zug?{x:h.mobil84[0].x+4.45,y:4.24,z:h.mobil84[0].z}:{x:-23+12*Math.sin(h.zeit*.24),y:2.65,z:randZ+3.35}
 w.pos=p
 if(h.phase!=='welle'||h.mg83?.patrouille===w||w.bis>h.zeit)return
 w.bis=h.zeit+.37
 let ziel,ende,d=panzer?80:st>=4?62:48
 function pruefen(e,at){
  const a=dist(e,p)
  if(a>=d||!clear(s,p,at,.2,true,e.box?e.id:null)||!smokeFree(s,p,at))return
  ziel=e;ende=at;d=a
 }
 for(const e of s.enemies)if(active(s,e)&&!e.escaped&&!e.abgerechnet&&Math.abs(e.x)<=randX&&Math.abs(e.z)<=randZ)
  pruefen(e,eyes(e))
 for(const v of h.wagen)if(v.hp>0&&v.box&&Math.abs(v.x)<randX)pruefen(v,{x:v.x,y:v.box.y,z:v.z})
 if(!ziel)return
 w.yaw=face(p,ende);w.ziel=ende;w.schuss=h.zeit
 w.bis=h.zeit+(panzer?st>=8?.88:1.3:st>=8?.24:st>=4?.38:.6)
 const id=panzer?'panzerzug87':zug?'zug86':'boot86'
 ziel.ort87=r.id
 if(ziel.box)wagenTreffer(s,ziel.id,panzer?340:72,'m2',ende,emit,null,false,id)
 else injure(s,ziel,panzer?175:48,ende,'steinwaechter',emit,{owner:'player',direct:true,hofWaffe:id,source:p})
 sound(emit,panzer?'hofZug87':zug?'hofZugwehr86':'hofHafen86',p)
}
export function felddienst86(s,emit){
 const h=s.hof
 if(!h.reviere84||!h.versorgung.fest86)return
 for(const r of bezirke84){
  if(!imBesitz(h,r))continue
  const st=ausbau86(h.versorgung,r.id)
  if(st<3)continue
  if(r.id===0||r.id===3)patrouille(s,r,st,emit)
  if(!r.id&&st>=5)patrouille(s,r,st,emit,true)
  if(r.id===1&&h.phase==='welle'&&!(h.bergung86>h.zeit)){
   h.bergung86=h.zeit+.5
   const q=h.wracks?.find(q=>!q.geborgen&&!q.wasser&&q.art!=='lager'&&q.art!=='trafo'&&h.zeit-q.ab>=6&&h.zeit<q.bis&&dist(q,haeuser86[1])<(st>=5?90:st===4?64:38))
   if(!q)continue
   h.bergung86=h.zeit+6
   q.geborgen=true;q.bis=h.zeit
   h.bergungFahrt86={ab:h.zeit,ziel:{x:q.x,z:q.z}}
   sound(emit,'hofBerge86',q)
   lieferung86(h,1)
  }
 }
}
