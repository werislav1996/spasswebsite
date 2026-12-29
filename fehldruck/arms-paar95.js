// Bei der Paarladung richtet mount zuletzt die Waffe der aktiven Hand aus.
// Nur diese darf die Kuppen der freien Hand an die neue Ladung legen.
const glatt=t=>{const x=Math.max(0,Math.min(1,t));return x*x*(3-2*x)}
const puls=(u,a,b,c,d)=>glatt((u-a)/(b-a))*(1-glatt((u-c)/(d-c)))
const roehren=new Set(['w1887','shockwave','hs10','axe'])
const trommeln=new Set(['drum','twin','compactDrum','rad75','speiche80'])

function patronen(a,v,off,kraft){
 const seite=a.side>0?'R':'L'
 // Die Markenzeiten der C96 sind bereits auf die aktive Hand bezogen.
 // Bei den Röhren liegen beide Reihen auf derselben Zeitachse.
 const t=a.id==='c96'?v.elapsed:v.t-v.reload.start
 let vorher=0
 for(const [zeit,art,hand] of v.reload.marks){
  if((hand??'R')!==seite)continue
  const dt=Math.min(.38,zeit-vorher)
  vorher=zeit
  if(art!=='shell'||!dt||t<zeit-.78*dt||t>zeit+.22*dt)continue
  const u=(t-zeit)/dt
  const holen=kraft*puls(u,-.78,-.56,-.36,-.18)
  const schub=kraft*puls(u,-.34,-.05,.04,.22)
  const oben=a.id==='c96'
  off.daumen.rotation.x-=(oben?.23:.34)*schub
  off.daumen.rotation.y+=(oben?-1:1)*(.18*holen-.12*schub)
  off.druck.rotation.y+=.21*holen-.16*schub
  off.glieder[0].ende.rotation.y+=.16*schub
  off.glieder[1].mitte.rotation.z-=.1*holen
  off.glieder[2].ende.rotation.y-=(oben?.15:.27)*holen
  break
 }
}

export function griff95(a,g,v,main,off){
 const {view,pruefen,reload,rp:p}=v
 if(!view.amount||view.install||view.menu||view.strike||(!pruefen&&!reload))return
 const {id,magazine:k}=g,links=a.side<0,oben=id==='p90'||id==='calico'
 const rund=trommeln.has(k)||id==='bizon',lang=k==='long'||k==='extra'||k==='stick'
 if(pruefen){
  // Das freie Handgelenk trägt weiterhin das andere Modell. Nur beim
  // angehobenen Exemplar vom Handballen auf die Kuppen abrollen.
  const u=links?(v.u-.356)/.464:(v.u-.08)/.45
  const gewicht=pruefen*view.amount
  const anheben=gewicht*puls(u,.02,.27,.42,.71)
  const zurueck=gewicht*puls(u,.41,.61,.75,.97)
  main.daumen.rotation.x+=(oben?.23:.13)*anheben-.21*zurueck
  main.daumen.rotation.y+=(links?.14:.09)*anheben
  main.druck.rotation.y-=.24*anheben-.1*zurueck
  for(let i=0;i<3;i++){
   const lag=(links?i:2-i)*.044
   const drehen=gewicht*puls(u-lag,.09,.25,.36,.55)
   main.glieder[i].mitte.rotation.z+=(i-1)*.13*drehen
   main.glieder[i].ende.rotation.y+=(rund?.17:.09)*zurueck-(lang?.18:.12)*drehen
  }
  return
 }
 if(reload.fromCase||reload.kind==='under')return
 const kraft=view.amount
 if(roehren.has(id)||id==='c96'){
  patronen(a,v,off,kraft)
  return
 }
 if(!a.mag)return
 // Der Zeigefinger bleibt beim Entriegeln ausserhalb des Bügels.
 // Das Magazin selbst führt die Hand. Wir verdrehen sie nur um ihren
 // aktuellen Griffpunkt, ohne den Kontakt zum Magazin zu versetzen.
 const alt=links?reload.initialLeft:reload.initial
 const frei=reload.fast||(!alt&&!rund)
 const griff=kraft*puls(p,.04,.15,.24,.32)
 const weg=kraft*puls(p,.165,.27,.32,frei?.38:.45)
 const zufuhr=kraft*puls(p,.35,.48,.59,.68)
 const sitz=kraft*puls(p,.52,.627,.697,.797)
 const los=kraft*puls(p,.68,.77,.825,.96)
 const breite=k==='twin'?.41:k==='compactDrum'?.2:rund?.32:k==='curve'?.15:.07
 const kurve=k==='curve'?.18:lang?.12:.06
 const winkel=oben?-1:1
 main.daumen.rotation.y+=(links?.22:.15)*griff
 main.glieder[2].ende.rotation.y+=.1*griff+.19*sitz
 off.g.rotateX(winkel*((frei?.034:.073)*weg-kurve*zufuhr+.052*sitz))
 off.g.rotateZ(a.side*(breite*.36*zufuhr-.072*los))
 off.daumen.rotation.x-=winkel*(.21*sitz-.15*los)
 off.daumen.rotation.y+=breite*zufuhr-.15*weg
 off.druck.rotation.y+=.24*sitz-.17*los
 for(let j=0;j<3;j++){
  const folge=(rund!==links?j:2-j)*.016
  const tragen=kraft*puls(p-folge,.34,.45,.55,.64)
  const {mitte,ende}=off.glieder[j]
  mitte.rotation.z+=(j-1)*breite*.46*tragen
  mitte.rotation.y-=breite*.37*tragen
  ende.rotation.y+=(lang?.15:.09)*tragen+(.086+j*.046)*sitz-.18*los
 }
}
