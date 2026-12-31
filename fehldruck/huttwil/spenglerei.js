// Gesims und Fallrohr an den plastisch ausgebauten Quartierfassaden.
// Der Dachrand ist gemessen, Lage der Abläufe und Blecharten sind
// abgeleitet. Keine neue Traufe an Flachdächern oder über den Giebeln.
import {roofLimit,traufkanten} from './eaves.js'
const kante=new WeakMap()
const blech=[0x83847b,0x765347,0x704634,0x666e70,0x487368,0x535657]
const saum=[0xb4b4a3,0xaa7354,0xbb7b54,0xa4aba6,0x79a498,0x888b88]

export function regenrinne(s,id,dach,entry,decks){
 const {p,box,k,at,free,f}=s
 if(f.len<4.26||!dach||!s.fenster?.length)return
 let rand=kante.get(dach)
 if(!rand){rand=traufkanten(dach);kante.set(dach,rand)}
 const lokal=([x,y,z])=>[(x-f.x)*f.dx+(z-f.z)*f.dz,y,(z-f.z)*f.dx-(x-f.x)*f.dz]
 const deckt=(u,r)=>decks.some(([,links,rechts])=>u>links-r-.16&&u<rechts+r+.16)
 const frei=u=>!deckt(u,.2)&&(entry===undefined||Math.abs(entry-u)>1.28)&&
   s.fenster.every(([x,r])=>Math.abs(x-u)>r+.114)&&free(u,.271,.123)
 const nr=Math.abs(id)%blech.length,farbe=blech[nr],hell=saum[nr]
 for(const e of rand){
   const [a,b]=e.map(lokal).sort((l,r)=>l[0]-r[0])
   const l=Math.max(.06,a[0]),r=Math.min(f.len-.06,b[0]),w=r-l
   const v=(a[2]+b[2])/2,y=Math.min(a[1],b[1])-.018
   if(w<3.49||w<f.len*.66||v<.376||v>1.62||Math.abs(a[2]-b[2])>.055)continue
   // Das Dach fällt zur Aussenseite, die Unterseite darüber ist
   // durchgehend frei. Bei einem zweiten Dach unter der Kante auslassen.
   let passt=true
   for(let j=0,n=Math.ceil(w/.7);j<=n;j++){
     const u=l+w*j/n,[x,,z]=p(u,0,v-.252),[X,,Z]=p(u,0,v+.116)
     const innen=roofLimit(dach,x,z)
     if(!Number.isFinite(innen)||innen<y+.071||innen>y+.604||roofLimit(dach,X,Z)<y||
        y-at(u,v)<2.71||!free(u,v,.119)){passt=false;break}
   }
   if(!passt)continue
   // Die Fallleitung bleibt einschliesslich Gussfuss im Kollisionsrand.
   const pos=[l+.121,r-.121,l+.334,r-.334]
   const u=(id%2?pos.reverse():pos).find(frei)
   if(u===undefined)continue
   const tief=at(u,.156)-.142,knie=y-.32-(v-.156)*.52
   if(knie-tief<2.14||knie-tief>16||s.clear(u,.1)<knie+.088)continue
   const m=(r+l)/2,aus=v+.065
   // Offene Rinne mit Boden, beidseitigem Falz und umgebördeltem Rand.
   box(m,y-.105,aus,w,.032,.168,farbe)
   box(m,y-.041,aus-.074,w,.127,.033,farbe)
   box(m,y-.064,aus+.074,w,.094,.024,farbe)
   box(m,y-.022,aus+.075,w,.029,.038,hell)
   for(const end of [l,r])box(end,y-.055,aus,.033,.114,.166,farbe)
   for(let j=0,n=Math.ceil(w/1.59);j<n;j++)
     box(l+w*(j+.5)/n,y-.119,aus-.06,.044,.04,.312,farbe)
   box(u,y-.136,aus,.214,.092,.168,farbe)
   const aussen=y-.172-knie,quer=aus-.156
   box(u,knie+aussen*.5,.156+quer*.5,.108,Math.hypot(aussen,quer)+.044,.108,farbe,0,Math.atan2(quer,aussen))
   k.cyl(...p(u,(tief+knie+.039)/2,.156),.108,knie-tief+.039,.108,farbe)
   for(let h=tief+.835;h<knie-.06;h+=2.1)box(u,h,.111,.151,.044,.228,0x3d423e)
   k.cyl(...p(u,tief+.397,.156),.141,.794,.141,0x424344)
   k.cyl(...p(u,tief+.792,.156),.166,.073,.166,0x38393a)
   k.cyl(...p(u,knie-.104,.156),.133,.078,.133,hell)
   const [x,,z]=p(u,0,.156)
   ;(s.model.regenrinnen??=[]).push({id,x,z,y,knie,tief,w,v,farbe})
   break
 }
}
