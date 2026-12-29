// 3.2d · Materialantwort der Gewehre, DMRs und Präzisionswaffen.
// Gehäuseresonanz und Kante in Hz, Ausschwingzeit in ms, Helligkeit der Reibung.
import {schwingung,stoss} from './arsenal100.js'

const material={
 akm:[347,2091,24,.54],lever:[254,1381,15,.18],aug:[605,1833,11,.38],
 famas:[428,2571,17,.53],g36c:[531,3181,9,.41],stgw57:[298,1874,32,.66],
 g11:[733,3187,7,.61],fal:[217,1563,24,.47],an94:[386,2125,14,.38],
 g3:[269,1736,19,.25],sg553:[467,3052,16,.64],sks:[371,2647,22,.58],
 svd:[328,1778,13,.2],m14ebr:[241,2429,24,.67],sg550sn:[437,2382,17,.4],
 rifle:[271,1989,26,.59],fern:[196,1436,19,.22],m82:[121,969,47,.39],
 vss:[347,1297,27,.28],s18:[156,1139,39,.64],k31:[399,2261,28,.48],
 wa2000:[292,1379,18,.19],mosin:[211,1709,35,.68],m95:[166,1687,31,.51]
}
export const hatKlang32d=id=>Object.hasOwn(material,id)

// Die Kontakte des Grundmodells behalten Zeit, Lautstärke und Raumanteil.
// Pro Griff kommt nur die eingefärbte Kopie des vorhandenen Puffers zum Einsatz.
export function antwort32d(x,id,k){
 const [f,h,ms,hell]=material[id],d=ms*.001,seed=h*89
 const kontakt=(t,hz,a=1,dauer=d,farbe=hell)=>{
  stoss(x,t,seed+Math.round(t*32000),a,.004,farbe)
  schwingung(x,t,hz,.48*a,dauer)
  schwingung(x,t+.001,hz*1.71,.19*a,dauer*.53)
 }
 const zug=(t,dauer,farbe=hell,kraft=2)=>stoss(x,t,seed+317,kraft,dauer,farbe,dauer*.4)
 // Die unterschiedlich langen Rasten laufen im selben Griff ab.
 const rasten=(n,abstand,hz)=>{
  for(let i=0;i<n;i++)kontakt(.006+i*abstand,hz*(1+.043*i),.66-.06*i,.006)
 }
 if(k==='schuss'){
  // Den unmittelbaren Einsatz der vier Originalaufnahmen freihalten.
  kontakt(.009,f,.88)
  schwingung(x,.012,h,.2,d*.52)
  if(id==='m82'||id==='s18'||id==='m95')schwingung(x,.022,f*.72,.39,d*1.18)
  if(id==='stgw57'||id==='vss')schwingung(x,.016,h*.47,.22,d)
  if(id==='g11')zug(.011,.005,.42,1.7)
  if(id==='an94'||id==='akm')zug(.018,.024,.35)
  return
 }
 if(k==='grip'||k==='ansetzen'||k==='loesen'){
  zug(0,k==='loesen'?.044:.027,hell*.56,2.4)
  kontakt(.009,f,.71,d,.18)
  if(k==='loesen')kontakt(.002,h,.76,.007)
  if(id==='wa2000'||id==='lever')schwingung(x,.017,f*1.46,.28,d)
  return
 }
 const zu=['sitz','riegel','rast','lock','latch','insert','slide','boltForward','boltClose','anschlag'].includes(k)
 kontakt(0,zu?f:h,.92)
 schwingung(x,.005,zu?h:f,.33,d*.71)
 if(k==='sitz'||k==='rast'){
  kontakt(.014,h*.84,.82,.008)
  return
 }
 switch(id){
  case 'akm':
   if(k==='anschlag'||k==='slide')kontakt(.004,f*.67,1.18,.019,.32)
   break
  case 'lever':
   if(k==='lever'||k==='latch')zug(.001,k==='lever'?.056:.018,.14,3.1)
   break
  case 'aug':
   if(k==='unlatch'||k==='insert')kontakt(.014,h*1.19,.86,.007)
   if(k==='out')zug(.005,.039,.24)
   break
  case 'famas':
   if(k==='click'||k==='spring')kontakt(.011,h*.82,.89,.011)
   break
  case 'g36c':
   if(k==='unlatch'||k==='lock')kontakt(.009,f*1.12,1.11,.013,.22)
   break
  case 'stgw57':
   if(k==='boltBack'||k==='boltForward'){
    zug(.001,.024,.45)
    schwingung(x,.013,h*.73,.42,.028)
   }
   break
  case 'g11':
   if(k==='anschlag')kontakt(.005,h,.75,.004)
   break
  case 'fal':
   if(k==='lock'||k==='slide')kontakt(.006,h*.77,1.08,.012)
   break
  case 'an94':
   if(k==='anschlag')kontakt(.008,f*.71,1.18,.016,.27)
   break
  case 'g3':
   if(k==='boltBack')zug(.003,.043,.33)
   if(k==='boltForward'){
    stoss(x,0,seed,2.7,.009,.16)
    kontakt(.005,f*.64,1.16,.026)
    schwingung(x,.031,h*.62,.33,.017)
   }
   break
  case 'sg553':
   if(k==='tick'||k==='lock')kontakt(.011,h*.91,.87,.007)
   break
  case 'sks':
   if(k==='insert')rasten(2,.013,h)
   if(k==='shell')zug(.003,.014,.47,1.46)
   break
  case 'svd':
   if(k==='tick'||k==='lock')zug(.001,.037,.18,2.93)
   break
  case 'm14ebr':
   if(k==='unlatch'||k==='lock')rasten(4,.016,h*.79)
   break
  case 'sg550sn':
   if(k==='unlatch'||k==='insert'){
    zug(.001,.031,.32)
    kontakt(.044,f*.6,1.09,.013,.12)
   }
   break
  case 'rifle':
   if(k==='boltBack'||k==='boltForward')zug(.001,.046,.49)
   if(k==='boltClose')kontakt(.012,h*.68,.93,.015)
   break
  case 'fern':
   if(k==='boltBack'||k==='boltForward'){
    zug(.002,.042,.17,2.76)
    rasten(3,.016,h*1.13)
   }
   break
  case 'm82':
   if(k==='boltBack'||k==='boltForward'){
    zug(.001,.031,.31,2.46)
    schwingung(x,.007,f*.72,.53,.052)
   }
   break
  case 'vss':
   if(k==='boltBack'||k==='boltForward')schwingung(x,.008,h*1.14,.29,.026)
   break
  case 's18':
   if(k==='unlatch'||k==='lock')kontakt(.019,h*.84,.95,.021)
   if(k==='insert')kontakt(.015,f*.72,1.25,.033,.26)
   break
  case 'k31':
   if(k==='boltBack'||k==='boltForward'){
    zug(.001,.056,.31,2.47)
    kontakt(.009,h*.69,.74,.012)
   }
   break
  case 'wa2000':
   if(k==='tick'||k==='lock')kontakt(.014,f*1.24,.84,.017,.19)
   break
  case 'mosin':
   if(k==='boltLift'||k==='boltClose')schwingung(x,.006,h*.74,.48,.028)
   if(k==='boltBack'||k==='boltForward')zug(.004,.046,.4)
   break
  case 'm95':
   if(k==='out'||k==='insert')zug(.002,.039,.42,2.32)
   if(k==='lock'||k==='slide')kontakt(.016,f*.86,1.17,.031,.31)
 }
}

// Nur diese drei Rückläufe haben keine eigene Zeitmarke im Spiel. Die G11
// indexiert pro Schuss. Bei der AN-94 läuft die ganze Gruppe bis zum letzten
// Impuls weiter, auch wenn der Rahmen mehrere Schüsse auf einmal enthält.
const anschlag={akm:.089,g11:.023,an94:.122}
export function kontakte32d(s,g,marke){
 const ab=anschlag[g.id],impulse=s.w.pulses
 if(!ab||!impulse)return
 for(let i=0;i<impulse.length;i++){
  const p=impulse[i]
  if(p.under)continue
  if(g.id==='an94'&&impulse[i+1]?.time<p.time+ab)continue
  marke('anschlag',p.time+ab,g,p.hand)
 }
}
