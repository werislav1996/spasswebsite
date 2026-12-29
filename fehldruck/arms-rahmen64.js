// Die Aussenschalen gehören zum festen Rumpf. Zwei getrennte Wangen
// lassen den Weg für Pumpen, Kassetten und die abnehmbaren Magazine frei.
import {coal,iron,steel,wood,leather,box,bevel,rod,screw,facette} from './arms-mesh.js'

const seiten=[-1,1],graphit=0x384655,oliv=0x536244,sand=0xab936b

// Geschwungener Handschutz aus trapezförmigen Abschnitten. Der Bund
// greift an den Enden weiter nach innen als die Mitte der Griffmulde.
function mulde(p,v,h,x,y,t,c=graphit){
 const l=h-v,b=Math.min(x*.31,9),r=Math.min(Math.abs(t)*.31,9)
 for(const s of seiten){
  const a=x*s
  let alt
  for(const [u,tiefe,breite] of [[0,.19,1.4],[.11,.63,1],[.33,1,.93],[.66,.9,.93],[.85,.66,1],[1,.26,1.4]]){
   const z=v+u*l,rand=y+t*tiefe,innen=b*breite,steg=y+t*tiefe*.4
   const neu=[[a-innen,y+r,z],[a-innen,steg,z],[a-b*.62,rand,z],[a+b*.62,rand,z],[a+innen,steg,z],[a+innen,y+r,z]]
   if(!alt){
    for(let i=2;i<neu.length;i++)facette(p,iron,neu[0],neu[i],neu[i-1])
   }else for(let i=0;i<neu.length;i++){
    const j=(i+1)%neu.length
    facette(p,i===2?coal:c,alt[i],alt[j],neu[j],neu[i])
   }
   alt=neu
  }
  for(let i=2;i<alt.length;i++)facette(p,iron,alt[0],alt[i-1],alt[i])
  for(const u of [.12,.85])screw(p,a+b*s,y,v+l*u,Math.min(4,b*.58))
  if(c===wood){
   for(let j=0;j<3;j++)box(p,leather,a+s*b*.83,y+t*(.23+j*.15),v+l*.48,2,1.2,l*(.45-.07*j),-.04)
  }else{
   for(let j=0;j<4;j++)box(p,coal,a+s*b*.81,y+t*.39,v+l*(.32+.095*j),b*.48,Math.abs(t)*.53,l*.045,.25)
  }
 }
}

// Diagonale Streben wechseln sich mit offenen Feldern ab. Die
// Befestigungspunkte sitzen am oberen sowie am unteren Holm.
function fachwerk(p,v,h,x,y,t,n=4){
 const d=(h-v)/n,b=Math.min(8,Math.abs(t)*.22,x*.36)
 for(const s of seiten){
  const a=x*s
  bevel(p,iron,a,y,(v+h)/2,b*2.6,b*2.1,h-v,Math.min(b*.5,4))
  const u=v+d*.44,e=h-d*.44
  bevel(p,graphit,a,y+t,(u+e)/2,b*2,b*1.7,e-u+b,Math.min(b*.45,3))
  for(let i=0;i<n;i++){
   const z=v+d*i
   rod(p,i%2?iron:graphit,[a,y,z],[a,y+t,z+d*.5],b*.76)
   rod(p,i%2?graphit:iron,[a,y+t,z+d*.5],[a,y,z+d],b*.76)
  }
  for(const z of [u,e])screw(p,a+s*b,y+t,z,b*.49)
 }
}

// Gestaffelte Lamellen über einem durchgehenden, beidseitig
// verschraubten Sockel. Vorzeichen von t bestimmt Ober- oder Unterseite.
function lamellen(p,v,h,x,y,t,n=5){
 const d=(h-v)/n,b=Math.min(13,x*.62),k=Math.min(7,Math.abs(t)*.34)
 for(const s of seiten){
  const a=x*s
  bevel(p,iron,a,y,(v+h)/2,b+3,k*2.7,h-v,3)
  for(let i=0;i<n;i++){
   const z=v+(i+.5)*d,hub=t*(.64+.36*Math.sin(Math.PI*(i+.5)/n))
   box(p,i===0?steel:graphit,a,y+.42*hub,z,b,Math.abs(hub)+k,d*.64,.25)
  }
  for(const z of [v+d*.33,h-d*.33])screw(p,a+s*(b+3)/2,y,z,k*.46)
 }
}

// U-förmige Fassung mit offenem Sichtfenster. Der kurze Rücksprung
// am hinteren Steg lässt die Kontur zum Schacht hin auslaufen.
function bogen(p,v,h,x,y,t,c=graphit){
 const d=h-v,b=Math.min(10,x*.35,Math.abs(t)*.31)
 for(const s of seiten){
  const a=x*s
  bevel(p,iron,a,y,(v+h)/2,b*2.6,b*2.4,d,Math.min(b*.55,4))
  const start=[a,y+t,v+d*.16],ende=[a,y+t*.84,h-d*.3]
  rod(p,c,[a,y,v],start,b)
  rod(p,c,start,ende,b)
  rod(p,c,ende,[a,y,h],b)
  for(const [,yy,z] of [start,ende])screw(p,a+s*b*.91,yy,z,b*.55)
 }
}

// Voller, abgesetzter Ansatz vor dem Griff, schmaler Steg hinten.
function keil(p,v,h,x,y,t,c=oliv){
 const d=h-v,b=Math.min(16,x*.68),r=Math.abs(t)
 for(const s of seiten){
  const a=x*s
  bevel(p,iron,a,y,v+.5*d,b+3,r*.56,d,Math.min(4,r*.16))
  bevel(p,c,a,y+t*.36,v+.4*d,b,r*1.08,d*.71,Math.min(b*.35,5))
  bevel(p,coal,a,y+t*.82,v+.33*d,b*.84,r*.42,d*.46,Math.min(3,r*.15))
  for(const z of [v+d*.15,v+d*.59])screw(p,a+s*b*.5,y+t*.48,z,Math.min(4,r*.13))
 }
}

// Lokale Masse je Gehäuse: Bauform, vordere und hintere Z-Kante,
// Abstand der Wange zur Mitte, Sitzhöhe und Ausladung in Millimetern.
// Hintere Rahmen sitzen am Bullpup-Gehäuse und bleiben auch ohne Schaft.
export const formen64={
 kurzrahmen:{
  eagle:[keil,-154,-83,18,-20,-19],
  quad:[fachwerk,-205,179,73,-8,-65,5],
  rhino:[mulde,-212,-115,16,-26,-26,coal]
 },
 langrahmen:{
  bizon:[lamellen,-368,-171,19,31,24,8],
  rhino:[lamellen,-219,-119,16,24,24,5]
 },
 modern29:{
  b93:[mulde,-142,-66,15,-21,-24],
  mp:[keil,-211,-112,24,-28,-37],
  p90:[bogen,31,206,29,-64,-58,oliv],
  vector:[lamellen,-198,-95,26,-90,-46,5],
  mp7:[keil,-213,-83,25,-55,-38,graphit],
  fmg9:[lamellen,-199,-92,22,-17,-28,5],
  mp9:[bogen,-185,-80,22,-21,-34],
  saa:[mulde,-165,-102,12,7,-18,wood],
  ppsh:[bogen,-339,-164,17,-6,-37,wood],
  mac10:[bogen,-157,-63,17,-17,-39,leather]
 },
 frei29:{
  pistol:[fachwerk,-141,-59,24,-22,-31,2],
  g18:[bogen,-128,-51,22,-23,-29],
  mp9:[lamellen,-166,-44,21,29,29,5],
  ppsh:[lamellen,-408,-228,18,29,35,8]
 },
 modern29b:{
  carbine:[keil,-355,-211,19,-17,-37],
  gatling:[bogen,-363,-124,77,-45,-79],
  lewis:[fachwerk,-347,-187,23,-20,-43,4],
  chauchat:[mulde,-472,-228,18,-26,-41,wood],
  bren:[lamellen,-534,-279,17,-25,-31,8],
  dp27:[keil,-389,-196,20,-4,-36,graphit],
  m1918:[mulde,-519,-267,19,-25,-36,wood]
 },
 frei29b:{
  gatling:[fachwerk,-313,-41,44,-125,-65,5],
  pkm:[fachwerk,-531,-259,26,-29,-52,6]
 },
 modern29c:{
  flare:[keil,-66,-19,19,-27,-22,sand],
  sechser:[lamellen,-467,-319,22,-15,-39,6],
  spas:[lamellen,-431,-249,20,21,34,6],
  flamer:[bogen,-365,-182,22,-13,-52],
  six12:[fachwerk,16,187,35,-28,-46,4]
 },
 frei29c:{
  sechser:[bogen,-454,-337,21,29,34]
 },
 frei32:{hs10:[fachwerk,31,193,29,-26,-44,4]},
 klassik112:{
  martini:[mulde,-557,-259,20,-19,-34,wood],
  tkb059:[mulde,-367,-139,37,-26,-42,wood],
  lemat:[keil,-213,-125,15,-13,-29,wood],
  gyrojet:[bogen,-191,-96,15,6,-28,iron],
  fg42:[mulde,-490,-251,18,-25,-39,wood],
  ash12:[keil,-374,-142,30,-22,-45,iron],
  piat:[bogen,-262,-44,37,-25,-52,iron],
  f2000:[mulde,-391,-158,31,-37,-58,oliv],
  gotthard:[bogen,-197,29,32,-28,-55]
 },
 modern112:{
  tkb059:[fachwerk,15,214,39,-31,-48,3],
  gyrojet:[lamellen,-156,-57,15,28,26,6],
  fg42:[lamellen,-411,-199,20,18,33,7],
  ash12:[fachwerk,25,217,34,-30,-55,4],
  piat:[lamellen,-198,118,32,-22,-44,8],
  calico:[keil,-146,-47,21,-25,-34],
  f2000:[lamellen,95,222,31,-53,-49,5],
  compound:[keil,-62,2,15,-13,-33]
 },
 frei112:{
  martini:[fachwerk,-632,-318,18,-19,-48,6],
  tkb059:[lamellen,-372,-139,28,28,38,8],
  gm94:[bogen,-327,-144,22,30,36],
  piat:[fachwerk,-423,-185,37,-32,-78,4],
  f2000:[bogen,-333,-172,34,-39,-72],
  compound:[bogen,-88,7,14,43,24],
  sticky:[lamellen,-175,-67,28,-44,-35,5]
 },
 kitmodern:{
  compact:[keil,-95,-47,15,-21,-21,graphit],
  taser:[mulde,-101,-11,23,-22,-32,sand],
  mp:[lamellen,-225,-78,24,22,30,6],
  gatling:[lamellen,-224,94,68,-43,-67,7],
  double:[mulde,-83,27,27,-29,-41,wood],
  flare:[bogen,-61,-8,15,-28,-22],
  quad:[keil,-483,-217,74,-15,-77,graphit],
  xm25:[keil,-294,-119,31,-31,-59],
  ksg:[fachwerk,16,184,29,-39,-54,4],
  nail:[keil,-237,-111,23,-4,-41,graphit],
  harpoon:[bogen,-397,-206,17,-9,-33],
  w1897:[lamellen,-453,-233,18,30,29,9],
  rhino:[keil,-221,-159,18,-28,-36,graphit],
  gm94:[keil,-145,-51,29,-23,-43,graphit],
  piat:[keil,-71,158,34,-19,-55,oliv],
  neostead:[fachwerk,26,195,29,-42,-48,3],
  corner:[keil,-172,-71,28,-38,-50,graphit],
  sticky:[bogen,-141,-30,29,-41,-54],
  saw:[lamellen,-183,-43,38,-52,-44,5],
  rsh12:[keil,-203,-118,21,-14,-39,graphit],
  judge:[bogen,-174,-95,18,-19,-30],
  af2011:[mulde,-142,-59,23,-22,-26],
  snake:[fachwerk,-347,-184,32,-23,-41,4],
  gaemse:[bogen,-166,-38,24,-14,-48],
  javelin:[mulde,-226,17,36,-19,-49,oliv],
  m2:[lamellen,-649,-341,39,-34,-64,9],
  murmeltier:[bogen,-271,-118,35,-29,-42],
  gotthard:[lamellen,-333,-182,32,-33,-50,6]
 },
 kittaktik:{
  rhino:[bogen,-217,-106,17,-22,-48],
  cop357:[keil,-89,-45,20,-25,-32,graphit]
 }
}
export function rahmen64(p,id,key){
 const rezept=formen64[key]?.[id]
 if(!rezept)return
 const [bau,...masse]=rezept
 bau(p,...masse)
}
