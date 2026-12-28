// Bauformen für die Spielmodelle. Die oberste Reihe sitzt immer an der
// lokalen Aufnahme. Der Handkontakt folgt der Achse bis zum unteren Drittel.
import {K,coal,iron,steel,brass,nickel,group,box,bevel,barrel,facette,rod} from './arms-mesh.js'
import {klarsichtMagazin} from './arms-serie.js'
import {wechselMarken} from './arms-zeit.js'

const klar={
 mp:[162,48,17],mp5:[166,41,17],vector:[115,44,17],
 carbine:[131,56,18],akm:[168,65,18],scar:[128,63,20],g36c:[150,56,17],
 famas:[139,54,17],vss:[111,48,16],aa12:[130,79,21],
 rifle:[83,66,17],fern:[98,72,19],m82:[123,107,20],
 m14ebr:[138,75,21],g28:[103,75,21],svd:[106,75,21]
}
// Höhe, Tiefe, halbe Breite, Richtung der gebogenen Unterkante.
const kurve={
 mp:[210,47,17,.65],mp5:[213,41,16,.92],carbine:[197,57,18,.82],
 sg550:[184,59,18,.74],akm:[246,63,18,1.12],scar:[201,63,20,.76],
 g36c:[214,55,17,.87],vss:[165,48,16,.89],vector:[162,44,17,.67],aa12:[194,80,21,.78]
}
// Bei der P226, P229 und Eagle liegt der Modellursprung am Griffboden.
const lang={
 pistol:[202,38,14,94],compact:[179,36,14,94],eagle:[212,45,17,94],
 b93:[211,36,14,0],mp:[259,49,17,0],mp5:[260,42,16,0],uzi:[263,36,16,0],
 vector:[219,43,17,0],mp9:[165,42,15,0],fmg9:[152,42,15,0]
}
export function sonderMagazin(g,a,n,k,witness){
 const {id,side}=a
 if(k==='clear'&&klar[id]){
  const [h,d,b]=klar[id]
  g.userData.plakette=[-(b+3)*side,-h+16,0,-side*Math.PI/2]
  return klarsichtMagazin(g,a,n,h,d,b)
 }
 const rund=k==='curve'
 if(!rund&&k!=='stick')return
 const [h,d,b,wert]=rund?kurve[id]:lang[id]
 const winkel=rund?wert:0,oben=rund?0:wert
 const satz=group(g,0,oben,0)
 satz.name=rund?'Bogenmagazin':'Überlanges Magazin'
 const lippe=group(satz,0,3,0)
 lippe.name='Zubringerpatrone'
 barrel(lippe,brass,0,0,5,d-6)
 barrel(lippe,nickel,0,d/2-3,5.6,3)
 // Ein gerader Hals bleibt im Magazinschacht. Unterhalb folgt der
 // Querschnitt einem Kreisbogen. Rippen und Boden drehen entlang der Tangente.
 const hals=Math.min(48,h*.28),radius=rund?(h-hals)/winkel:0
 function punkt(t,x=0,z=0){
  const l=h*t
  if(l<=hals||!rund)return [x,-l,z]
  const r=(l-hals)/radius
  return [x,-hals-(radius+z)*Math.sin(r),(radius+z)*Math.cos(r)-radius]
 }
 const abschnitte=rund?16:1
 const rand=[[-.8,-1],[.8,-1],[1,-.81],[1,.81],[.8,1],[-.8,1],[-1,.81],[-1,-.81]]
 let vor
 for(let j=0;j<=abschnitte;j++){
  const e=rand.map(([x,z])=>punkt(j/abschnitte,x*b,z*d/2))
  if(vor)for(let i=0;i<8;i++){
   const k=(i+1)%8
   facette(satz,i%2?iron:coal,vor[i],vor[k],e[k],e[i])
  }
  vor=e
 }
 bevel(satz,iron,0,-4,0,2*b,9,d,4)
 for(const i of [-1,1]){
  for(const z of [-.3,.3]){
   for(let j=0;j<abschnitte;j++){
    const p=t=>punkt(.053+.89*t/abschnitte,i*b,z*d)
    rod(satz,iron,p(j),p(j+1),2)
   }
  }
  if(!rund)for(let j=0;j<4;j++)box(satz,steel,i*b,-h+16+j*7,0,3,3,d*.77)
 }
 const fuss=group(satz,...punkt(1))
 fuss.rotation.x=winkel
 bevel(fuss,K,0,0,0,2*b+8,14,d+6,4)
 box(fuss,steel,0,6,0,2*b+5,3,d+5)
 if(rund){
  const reihe=group(satz)
  reihe.name='Sichtpatronen'
  for(let j=0;j<n;j++){
   const t=.09+.8*(j+.5)/n
   for(const i of [-1,1]){
    const [,y,z]=punkt(t)
    box(reihe,brass,(b+1)*i,y,z,2.4,h*.52/n,d*.22,Math.max(0,(t*h-hals)/radius))
   }
   if(!j)reihe.userData.indices=reihe.userData.build.i.length
  }
 }else witness(satz,n,-side*(b+1.5),-9,0,h-52,d*.34)
 const [x,y,z]=punkt(.69,-side*(b+5))
 return [x,y+oben,z]
}

// Die bestehenden Buchungsmarken und der Abwurf bleiben massgeblich.
// Erst nach dem Lösen ausschwenken und vor der Verriegelung gerade führen.
const ramp=(x,l,r)=>{const t=Math.max(0,Math.min(1,(x-l)/(r-l)));return t*t*(3-2*t)}
export function ladebogen(a,g,r,t){
 if(!r||r.fromCase||r.kind==='koppeln')return
 const k=g.magazine,hinten=a.magHinten&&a.magHome===a.magHinten
 if(!hinten&&!['curve','stick','twin'].includes(k))return
 const {mag,spare,side}=a
 const lock=a.neu?wechselMarken(g.id).lock:.69
 const doppel=k==='twin',kurve=k==='curve',lang=k==='stick'
 const alt=side<0?r.initialLeft:r.initial
 const halten=!a.neu&&!doppel&&alt&&!r.fast
 function fuehren(p,weg,phase){
  const bogen=Math.sin(Math.PI*phase),vor=weg?1:-1
  const breite=doppel?76:kurve?42:lang?26:17
  p.position.x-=side*breite*bogen
  p.position.y-=(lang?108:doppel?45:28)*bogen
  p.position.z+=((hinten?-86:0)+(kurve?67:lang?-26:0)*vor)*bogen
  p.rotation.x+=(kurve?-.48:lang?.19:-.09)*bogen
  p.rotation.y+=side*vor*(doppel?.51:kurve?.28:.14)*bogen
  p.rotation.z+=side*(lang?.33:doppel?-.26:.09)*bogen
 }
 const vorher=t<lock
 const altTeil=vorher?mag:spare,neuTeil=vorher?spare:mag
 if(vorher||halten&&altTeil.visible)fuehren(altTeil,true,ramp(t,.2,halten?.848:doppel?.387:.39))
 if(neuTeil.visible&&vorher)fuehren(neuTeil,false,ramp(t,halten?.036:doppel?.409:.37,lock))
}
