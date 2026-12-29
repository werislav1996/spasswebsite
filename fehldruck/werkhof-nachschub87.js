import {einlagern88} from './werkhof-lager88.js'
import {trassen88} from './werkhof-stadt88.js'
import {trasseFrei88} from './werkhof-ereignisse88.js'
import {bezirke84,imBesitz,ausbau86} from './werkhof-felder85.js'
import {module82,deckungNeu} from './werkhof-basis82.js'
import {aktiv85} from './werkhof-posten85.js'
import {vorrat86} from './werkhof-posten86.js'
import {dist,face,sound} from './space.js'

// Die zum Verkehr gehörenden Fahrstreifen bleiben auch bei vollem Raster frei.
const linien=[[-4,-23,-4,-70],[-15,-16,-86,-16],[15,-16,82,-16],[-45,21,-45,68]]
const fracht=['Munition','Werkstatt','Netzservice','Verpflegung']
export function versorgen87(h,ziel,radius,n=4){
 const bei=q=>dist(q,ziel)<=radius&&Math.abs(q.y-ziel.y)<5
 let anzahl=0,umbau=false
 for(const b of h.soldaten87)if(b.hp>0&&bei(b)&&(b.mag<b.magMax||h.feldmodus88&&b.reserve88<4||b.hp<b.maxHp)){
  b.mag=b.magMax;b.reserve88=4;b.hp=Math.min(b.maxHp,b.hp+45);b.reload=0;anzahl++
 }
 const nahe=(h.versorgung.bauten||[]).filter(b=>aktiv85(h,b)&&bei(b)&&b.rest<vorrat86(b))
 nahe.sort((a,b)=>a.rest/vorrat86(a)-b.rest/vorrat86(b))
 for(const b of nahe.slice(0,n)){
  b.rest=Math.min(vorrat86(b),b.rest+Math.ceil(.4*vorrat86(b)))
  umbau||=!!module82[b.art].höhe;anzahl++
 }
 if(umbau)deckungNeu(h)
 return anzahl
}
function lieferung(h,w,emit){
 const lokal=w.rueck?{x:0,y:0,z:7}:bezirke84[w.bezirk]
 const id=w.bezirk
 einlagern88(h,w)
 w.versorgt=versorgen87(h,lokal,w.rueck?22:19,w.stufe-2)
 if(id===1||id===2){
  for(const b of h.versorgung.bauten||[]){
   if(!aktiv85(h,b)||(b.revier85??4)!==(w.rueck?4:id))continue
   if(id===1&&module82[b.art].mobil)b.rest=vorrat86(b)
   if(id===2&&b.ausBis83>h.zeit)b.ausBis83=h.zeit
  }
 }
 if(id===3)for(const b of h.soldaten87)if(b.hp>0&&dist(b,lokal)<20)b.hp=b.maxHp
 w.ab=h.zeit;w.ankunft=h.zeit+2
 sound(emit,'hofLieferung87',w)
}
export const konvoiText87=(h,id)=>{
 const w=h.konvoi87?.find(w=>w.bezirk===id)
 if(!w||w.fertig)return ''
 return w.hp<=0?' · LKW ausgefallen':(w.umweg88?' · Umleitung · ':' · ')+fracht[id]+' → '+(w.rueck?'HQ':bezirke84[id].k)+' '+Math.ceil(w.hp/w.maxHp*100)+' %'
}
export function konvoiSchritt87(h,dt,emit,s){
 if(h.phase!=='welle'||h.plan?.blockade88){if(h.konvoi87?.length)h.konvoi87.length=0;return}
 if(!h.reviere84&&!h.konvoi87?.length)return
 for(const r of bezirke84){
  const i=r.id,stufe=ausbau86(h.versorgung,i)
  if(stufe<5)continue
  let w=h.konvoi87.find(q=>q.bezirk===i)
  if(!imBesitz(h,r)){
   if(w)h.konvoi87.splice(h.konvoi87.indexOf(w),1)
   continue
  }
  const [x,z,ex,ez]=linien[i],a={x,z},b={x:ex,z:ez}
  if(!w){
   const hp=240+80*(stufe-5)
   w={x,y:0,z,bezirk:i,ab:h.zeit,stufe,lkw:true,hp,maxHp:hp,yaw:face(a,b)}
   h.konvoi87.push(w);sound(emit,'hofLkw87',w)
  }
  if(!w.hp||w.fertig||w.ankunft>h.zeit)continue
  const ende=w.rueck?a:b,br=trassen88[i]
  const gesperrt=s&&!trasseFrei88(s,i),achse=br.dx?'z':'x',seite=br.dx?'x':'z'
  const vorzeichen=Math.sign(ende[achse]-br[achse]),fort=(w[achse]-br[achse])*vorzeichen
  if(gesperrt&&fort<5&&!w.umweg88){
   w.umweg88=true;sound(emit,'hofUmleitung88',w)
  }
  let ziel=ende
  if(w.umweg88&&fort<10){
   const vor=fort< -10?-10:fort< -5?-5:5
   ziel={[achse]:br[achse]+vorzeichen*(fort>=5?10:vor),[seite]:br[seite]+(fort< -10||fort>=5?0:br.dx||br.dz)}
   // Beim Erreichen der Zwischenpunkte die Spur wechseln, ohne
   // eine Lieferung an der Umleitung auszulösen.
   if(dist(w,ziel)<.1){w[achse]=ziel[achse]+vorzeichen*.01;w[seite]=ziel[seite];continue}
  }else if(fort>=10)w.umweg88=false
  w.yaw=face(w,ziel)
  const d=dist(w,ziel)
  if(d<.1){
   lieferung(h,w,emit)
   if(!w.rueck){
    w.rueck=true;w.yaw=face(b,a)
   }else w.fertig=true
  }else{
   const t=Math.min(1,dt*(5+Math.min(4,stufe*.5))/d)
   w.x+=(ziel.x-w.x)*t;w.z+=(ziel.z-w.z)*t
  }
 }
}
