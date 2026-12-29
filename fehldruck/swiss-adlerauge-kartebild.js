import {predatorRest,ladezeit} from './swiss-adlerauge-drohnen.js'
import {pruefspur} from './swiss-sonnrain-halle.js'
import {transporter} from './swiss-fahrbild.js'
import {lieferung,leitstandId} from './swiss-adlerauge-karte.js'
import {felsen} from './swiss-kulisse-fels.js'
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'

const P=Math.PI,R=P/2,gelb=0xe1aa3e,gruen=0x256456,warm=0xffe1a5,blau=0x23495b
// Die Kennstreifen und das Prüfblech kehren am Ende in der Halle wieder.
function lastwagen(k,x,y,z,farbe,transport=false){
 const {box:B,cyl:C}=k
 B(x,y+.84,z,2.41,.62,7.25,0x303b3b,6)
 B(x,y+1.84,z-2.55,2.56,2.14,2.22,transport?ox:farbe,6)
 B(x,y+2.16,z-2.56,2.62,.89,2.24,0x23343f,8)
 B(x,y+2.95,z-2.55,2.62,.18,2.26,transport?0xc33025:0x465951,6)
 B(x,y+2.06,z+1.13,2.64,2.12,5.06,transport?0x726849:0x4a5b50,6)
 for(const s of [-1,1]){
  if(transport){
   B(x+s*1.33,y+2.02,z+1.13,.045,.87,5.06,ox)
   k.sign('R 17',x+s*1.366,y+2.03,z+1.13,2.19,.79,s*R,paper,ox)
  }else B(x+s*1.33,y+1.56,z+1.13,.045,.24,5.1,gelb,11)
  B(x+s*.66,y+2.1,z+3.68,1.24,1.95,.04,farbe,6)
  B(x+s*.64,y+1.56,z+3.72,1.3,.24,.046,gelb,11)
  B(x+s*.94,y+.93,z+3.69,.41,.22,.13,red,12)
  B(x+s*.85,y+1.02,z-3.67,.53,.29,.06,warm,12)
  B(x+s*.21,y+2.03,z+3.734,.065,1.87,.061,steel,6)
  for(const h of [-2.45,1.56,2.83]){
   C(x+s*1.15,y+.535,z+h,1.07,.394,1.07,black,7,0,0,R)
   C(x+s*1.36,y+.535,z+h,.554,.055,.554,steel,6,0,0,R)
  }
 }
 B(x,y+.59,z+3.72,2.65,.22,.12,slate,6)
 if(transport)k.sign('R 17',x-.72,y+2.35,z+3.748,.96,.36,0,paper,ox)
 k.sign('SZ · 418',x,y+.88,z+3.764,.68,.16,0,black,paper)
}
function hof(k,bewegt){
 const {box:B,cyl:C,wire:W,sign:S}=k
 // Durchgehende Rampenführungen bis in den Berg.
 for(const s of [-1,1]){
  B(-46+s*2.91,12.5,96.9,.2,5.1,.27,slate,6)
  for(const [von,bis] of [[69,90.25],[93.75,126.4]]){
   B(-46+s*1.9,10.009,(von+bis)/2,.123,.014,bis-von,gelb)
   for(const j of [-1,1])B(-46+s*1.1+j*.107,10.01,(von+bis)/2,.169,.013,bis-von,0x373b39,4)
  }
 }
 // Lichte Querung unter dem Galeriedach. Die Warnleuchten wechseln
 // erst nach dem Heck des zweiten Lasters zur freien Fussgängerphase.
 for(let i=0;i<10;i++)B(-48.65+i*.59,10.011,92,.28,.018,2.16,paper,11)
 for(const s of [-1,1]){
  const x=-46+s*3.17
  for(const z of [90.32,93.68]){
   B(x,11.4,z,.13,2.8,.18,charcoal,6)
   for(let i=0;i<6;i++)B(x,10.29+i*.41,z,.154,.17,.2,gelb,11)
  }
  const lampe=k.begin()
  B(x,12.83,90.32,.16,.31,.22,red,12)
  k.end()
  B(x,12.83,90.32,.14,.29,.21,0x7ff7cf,12)
  bewegt.push(s=>lampe.visible=s.t<(117+3.7-90.45)/4.55)
 }
 for(let i=0;i<4;i++)B(-46,14.64,70+i*5.8,2.17,.14,.33,warm,12)
 B(-52.5,13.8,107,7.16,1.09,.26,charcoal)
 for(const x of [-55.38,-49.62])W(x,14.29,107,x,15.31,107,.095,steel)
 S('SONNRAIN  ·  PERSONAL',-52.5,13.82,107.15,6.84,.72,0,paper,gruen)
 S('MATERIAL  /  01',-46,15.13,97.14,4.86,.65,0,paper,gruen)
 B(-52.5,12.99,107,7.16,.58,.26,charcoal)
 S('↑  PERSONAL',-54.26,13,107.15,3.44,.44,0,paper,gruen)
 S('LEITSTAND  ↑',-50.74,13,107.15,3.44,.44,0,paper,blau)
 S('AUSFAHRT  /  R 17',-52.5,13.8,106.85,6.5,.59,P,paper,blau)
 for(const x of [-63,-55.1,-49,-43,-40.2]){
  B(x,15.13,116.5,.32,.51,21,0x3c4644,6)
  for(const z of [107.6,115,124]){
   B(x,14.79,z,.32,.14,2.7,charcoal)
   B(x,14.69,z,.235,.05,2.4,warm,12)
  }
 }
 for(let i=0;i<12;i++)B(-49,11.55,97.5+2.45*i,.46,.092,1.52,i%2?gelb:charcoal)
 for(const z of [108,114]){
  B(-52,10.014,z,5.6,.021,.33,charcoal,7)
  for(let i=-22;i<=22;i++)B(-52+i*.12,10.033,z,.046,.017,.29,steel,6)
 }
 for(let i=0;i<9;i++)k.flat(-54.8+Math.sin(i*2)*2,10.008,109+i*1.4,1.13+i*.07,.47,0x718891,13,i*.48)
 // Verschobener Stuhl, Eingangslogbuch und ein noch halbvoller Becher.
 B(-59.65,10.872,100.85,.69,.022,.51,paper,0,0,-.24)
 for(let i=0;i<7;i++)B(-59.76+i*.012,10.89,100.68+i*.047,.35,.006,.009,slate,0,0,-.24)
 C(-58.87,10.96,100.97,.142,.19,.142,paper);C(-58.87,11.055,100.97,.121,.01,.121,0x402d22)
 B(-60.18,10.65,102.53,.55,.79,.085,0x243e3f,6)
 S('P  /  LIEFERUNGEN',-58.93,12.85,106.13,3.74,.46,0,paper,blau)
 const tor=k.begin(-46,14.5,96)
 for(let i=0;i<18;i++)B(-46,14.375-i*.25,96,5.56,.245,.24,i===15?gelb:i%2?0x62736f:0x596c65,i===15?11:6)
 k.end()
 const autos=[0,1].map((i)=>{
  const q=k.begin(-46,10,0)
  lastwagen(k,-46,10,0,0x726849,true)
  k.end();return q
 })
 const bund=k.begin(-49.08,11.7,97.25)
 W(-49.08,11.7,97.25,-49.08,11.42,97.25,.024,paper)
 B(-49.08,11.39,97.25,.098,.076,.052,gelb)
 k.end()
 bewegt.push((s,o)=>{
  const [blatt,...fahrzeuge]=lieferung(s.t)
  tor.scale.y=blatt.h/4.5
  bund.rotation.z=o.motion?0:.14*Math.sin(s.t*3.17)
  autos.forEach((q,i)=>{const f=fahrzeuge[i];q.visible=!!f;if(f)q.position.z=f.z})
 })
 // Die nasse Zufahrt endet an einer zurückgesetzten, hellen Leibung.
 // Schaltafeln, Randprofile und Abflüsse laufen über die ganze Front.
 for(let i=-6;i<=8;i++){
  const x=-52+i*3.6
  B(x,15.1,97.344,.033,2.18,.019,0x485951,17)
  if(i<0||i>2)B(x,11.82,97.345,.032,4.92,.021,0x4f5b55,17)
  if(i%3===1||i===-3){
   W(x,16.49,97.47,x,10.22,97.47,.182,steel)
   for(let h=10.5;h<16;h+=1.6)C(x,h,97.47,.23,.096,.23,slate,6)
   k.flat(x,10.009,97.83,1.31,1.04,0x465657,13)
  }
 }
 B(-52,13.69,97.46,5.24,.98,.26,0x3c504a,6)
 S('PERSONAL  /  LEITSTAND',-52,13.7,97.607,4.96,.64,0,paper,gruen)
 B(-52,12.854,99.76,3.9,.078,.31,warm,12)
 for(const h of [10.19,11.29,12.29])for(const x of [-54.12,-49.88])
  B(x,h,99.91,.165,.235,.26,h===11.29?gelb:steel,6)
 k.shade(-52,10.009,99.15,7.2,5.08)
 for(const x of [-53.9,-50.1])B(x,10.026,98.58,.076,.04,3.7,light,6)
 B(-52,10.011,100.39,4.23,.016,.22,slate,7)
 S('←  WERKZEUG  ·  WESTTREPPE',-56.16,11.62,87.222,5.98,.54,0,paper,gruen)
 S('OST  ·  KABEL  →',-51.1,11.62,87.222,3.79,.54,0,paper,blau)
 // Die zwei Streifen enden vor den weissen Querungsbalken.
 for(const s of [-1,1]){
  const x=-52+s*.43,f=s<0?gelb:0x78cbd4
  B(x,10.011,99.59,.145,.018,13.92,f)
  const ende=s<0?-67:-49.32
  B((x+ende)/2,10.011,92.56,Math.abs(x-ende)+.145,.018,.14,f)
  for(const z of [96.6,101.4,105.2])for(const j of [-1,1])
   B(x+j*.204,10.011,z,.114,.018,.38,f,0,0,j*.74)
 }
 B(-30.31,10.011,92.56,24.66,.018,.14,0x78cbd4)
 B(-62.49,13.02,92,.15,.66,3.64,slate,6)
 B(-21.51,12.98,92,.15,.66,3.14,slate,6)
 S('WERKZEUG   /   A',-62.39,13.02,92,3.42,.49,R,paper,gruen)
 S('C   /   KABEL',-21.61,12.98,92,2.86,.46,-R,paper,blau)
}
function kabelweg(k){
 const {box:B,wire:W,sign:S}=k
 // Verteilerschränke auf der Bergseite. Die Kabelpritsche läuft vom
 // Tor bis in den Schacht, unter dem Pumpensteg sichtbar über dem Wasser.
 for(const x of [-38.8,-29.2,-24.4]){
  B(x,11.46,90.77,2.53,2.92,.095,slate,6)
  for(const s of [-1,1]){
   B(x+s*.584,11.41,90.844,1.13,2.65,.06,0x47616a,6)
   B(x+s*.112,11.36,90.913,.041,.32,.084,paper,6)
   for(let i=0;i<4;i++)B(x+s*.584,10.35+i*.063,90.882,.77,.036,.021,black)
  }
  S('WARTUNG   /   K '+Math.round(-x),x,12.33,90.9,1.75,.213,0,paper,blau)
  B(x,12.81,90.842,1.97,.066,.105,warm,12)
 }
 for(let x=-42.3;x<-17;x+=2.45)B(x,13.11,91.04,.09,.076,.71,steel,6)
 for(let j=0;j<3;j++){
  const z=90.87+j*.17,x=-17.94+.17*j,f=[blau,ox,gelb][j]
  W(-42.5,13.23,z,x,13.23,z,.12,f)
  W(x,13.23,z,x,13.23,88.54,.12,f)
  W(-10,17.47,56.86+.17*j,7,17.47,56.86+.17*j,.12,f)
  W(9,29.16,34.4+.17*j,23,29.16,34.4+.17*j,.12,f)
 }
 for(const x of [-8,-4,0,4]){
  B(x,17.31,57.06,.105,.102,.84,steel,6)
  W(x,17.3,56.66,x,17.87,56.66,.071,steel)
 }
 // Fluchtweg nach dem gesicherten Portal. Jeder Treppenwechsel trägt
 // seine Zielhöhe und die Richtung des nächsten Laufs.
 for(const [x,y,z,winkel,text] of [[42,36,8.36,P,'↓  WERKSTATT   /   26'],[44.37,26,30,-R,'WERKSTATT   →'],
  [60,26,32.36,P,'↓  PRÜFGALERIE   /   18'],[62.86,18,51,-R,'HALLE   →'],[75,18,52.86,P,'↓  FAHRZEUGHALLE   /   10']]){
  B(x,y+2.98,z,2.89,.57,.096,slate,6,0,winkel)
  S(text,x+Math.sin(winkel)*.063,y+2.98,z+Math.cos(winkel)*.063,2.76,.35,winkel,paper,gruen)
 }
}
function amHang(k,m,bewegt){
 const {box:B,cyl:C,wire:W,sign:S}=k
 for(const b of m.props)k.shade(b.x,b.y-b.h/2+.006,b.z,b.w+.31,b.d+.32)
 // Die Werkbank folgt der tatsächlichen Kante der Durchreiche.
 B(-70.88,11.04,90.5,3.35,.108,.94,0xb68b61,19)
 B(-70.28,11.11,90.68,.48,.029,.28,paper,0,0,.2)
 B(-71.25,11.28,90.56,.41,.38,.37,0x4a5962,7)
 for(let i=0;i<4;i++)B(-71.4+.096*i,11.52,90.56,.068,.23,.22,i%2?ox:gelb)
 B(-70.97,11.91,88.15,3.91,1.69,.11,0x485a58,7)
 for(let i=0;i<13;i++)if(i!==3&&i!==8){
  const x=-72.6+i*.27
  C(x,12.29,88.24,.119,.079,.119,steel,6,R)
  W(x,12.28,88.24,x,11.86-i%4*.085,88.24,.061,light)
  B(x,11.85-i%4*.085,88.24,.08,.24,.085,i%2?gelb:ox)
 }
 B(-68,13.02,88,3.32,1.22,.17,0x8b9188,17)
 B(-68,12.895,88.11,3.64,.52,.1,charcoal)
 S('↑  BEOBACHTUNG',-68,12.9,88.19,3.49,.41,0,paper,gruen)
 S('WEST  /  18',-53,20.91,56.13,2.31,.35,0,white,gruen)
 S('↑  BEOBACHTUNG',-33,28.92,34.13,3.13,.41,0,paper,gruen)
 S('↑  WESTFENSTER',-14,38.95,10.14,3.26,.412,0,paper,gruen)
 S('↑  STOLLEN',-17,12.96,88.64,2.61,.42,0,paper,blau)
 S('PUMPEN  /  STEG   →',-17,20.63,53.12,4.29,.453,0,paper,blau)
 B(9,20.61,55.98,2.83,.65,.124,charcoal)
 for(const x of [7.74,10.26])B(x,19.38,55.98,.077,2.84,.087,slate)
 S('↑  OSTSTEG',9,20.46,56.066,2.57,.36,0,paper,blau)
 S('↑  OSTSTEG',24,28.97,32.63,2.78,.41,0,paper,blau)
 for(const x of [-20.95,-13.05]){
  C(x,19.51,55.04,1.86,.36,1.86,steel,6)
  C(x,19.99,55.04,1.29,.81,1.29,0x37635f,7)
  for(const s of [-1,1]){
   const X=x+s*.68
   W(X,19.4,55.08,X,21.27,55.08,.236,s===1?ox:blau)
   W(X,21.27,55.08,X,21.27,53.19,.236,s===1?ox:blau)
   C(X,19.63,55.08,.338,.142,.338,steel,6)
  }
  C(x,19.99,55.77,.51,.21,.51,black,6,R)
  C(x,19.99,55.89,.428,.025,.428,paper,0,R)
  const zeiger=k.begin(x,19.99,55.912)
  W(x,19.99,55.912,x+.12,20.09,55.912,.024,red)
  k.end();bewegt.push((s,o)=>zeiger.rotation.z=o.motion?0:.076*Math.sin(s.t*8.16+x))
 }
 for(const x of [-21,-13]){
  B(x,18.017,60.38,4,.028,.58,slate,7)
  for(let j=0;j<18;j++)B(x-1.89+j*.22,18.037,60.38,.041,.016,.54,light,6)
 }
 B(-1.45,15.33,58,17.2,.188,12,0x37686b,20)
 for(const z of [52.6,63.4]){
  for(const h of [16.21,17.38])W(-9.85,h,z,6.8,h,z,.42,h>17?0x427887:steel)
  for(let x=-8.5;x<6.7;x+=3.5){
   W(x,15.4,z,x,20.62,z,.27,0x37615d)
   C(x,17.43,z,.52,.17,.52,light,6)
   W(x,20.62,z,x,20.62,58,.23,blau)
  }
 }
 for(const x of [-7.4,-2.7,2.1,5.9]){
  B(x,21.97,58,.23,.23,11.8,slate,6)
  B(x,21.8,58,.16,.07,2.61,0xc8eeee,12)
 }
 for(const z of [56.56,59.44])for(let x=-9;x<7;x+=2){
  B(x,18.023,z+.42*(58-z),.071,.012,1.2,black,16,0,.42)
  W(x,17.61,z,x+1.8,16.45,z,.12,slate,'beam')
 }
 B(-7.58,37.4,10.26,1.61,.93,.076,0x98b5b4,8)
 B(-5.19,37.38,14.3,.24,.47,.36,paper)
 B(-5.33,37.11,14.3,.046,.22,.29,white)
 for(const j of [0,1])C(-9.5+j*.28,37.77,10.29,.12,3.43,.12,j?ox:blau,6)
 B(-12,36.036,14.71,1.2,.077,.65,0x353e41,7)
 for(let i=0;i<4;i++)B(-12.39+.24*i,36.164,14.7,.18,.22,.46,0x523e2b,19)
 for(const {a,b,breite} of m.sonnrainTreppen){
  const dz=b.z-a.z,dy=b.y-a.y,L=Math.hypot(dz,dy),x=a.x,y=(a.y+b.y)/2,z=(a.z+b.z)/2
  for(const s of [-1,1]){
   const X=x+s*(breite*.5-.04)
   W(X,a.y+1.08,a.z,X,b.y+1.08,b.z,.081,gelb)
   W(X+s*.034,a.y+.91,a.z,X+s*.034,b.y+.91,b.z,.114,0x425451,'beam')
   for(const p of [a,b])B(X,p.y+2.69,p.z,.21,.56,.162,steel,6)
   for(let i=0;i<3;i++){
    const Y=2.51+i*.17
    W(X,a.y+Y,a.z,X,b.y+Y,b.z,.106,i===1?ox:slate)
   }
  }
  for(let j=1;j<=Math.ceil(L/5);j++){
   const t=(j-.5)/Math.ceil(L/5)
   for(const u of [-1,1])W(x+u*.72,a.y+t*dy+3.31,a.z+t*dz,x+u*breite/2,a.y+t*dy+2.65,a.z+t*dz,.076,slate)
   B(x,a.y+t*dy+3.29,a.z+t*dz,1.69,.17,.26,charcoal)
   B(x,a.y+t*dy+3.19,a.z+t*dz,1.48,.067,.21,0xd5efe8,12)
  }
  W(x,y-.37-dy/2,a.z,x,y-.37+dy/2,b.z,.394,slate,'beam')
  const n=m.ways.find(e=>e.a===a&&e.b===b).treppe.n
  for(let i=0;i<n;i+=2){
   const t=(i+.5)/n
   B(x+.063*Math.sin(i),a.y+t*dy+.005,a.z+t*dz,.54+.2*Math.sin(2*i),.008,.066,0x87938b,7)
  }
 }
}

function beobachtung(k,m,bewegt){
 const {box:B,cyl:C,wire:W,sign:S}=k
 for(const [x,txt,f] of [[-14,'A   /   WEST',gruen],[-2.55,'B   /   LEITSTAND',blau],[14,'C   /   OST',gruen]]){
  const z=x===-2.55?3.65:2.676
  S(txt,x,38.95,z,2.48,.369,0,paper,f)
  B(x,39.26,z,2.56,.052,.085,warm,12)
 }
 for(let i=-15;i<=15;i+=5){
  B(i,39.43,6,.27,.23,2.98,0x425055,6)
  B(i,39.27,6,.21,.076,1.74,0xd5efe8,12)
 }
 for(const x of [-13.2,-8.7,-4.4,4.4,8.7,13.2]){
  B(x,36.026,5.02,3.71,.028,.078,gelb)
  B(x,36.026,6.98,3.71,.028,.071,paper)
 }
 S('←   ABFAHRT WEST',6.61,37.6,7.36,3.83,.454,P,paper,gruen)
 S('FAHRZEUGHALLE   →',10.07,37.56,7.36,2.98,.411,P,paper,gruen)
 B(18.53,38.96,6,.22,.72,2.94,slate)
 S('↑  FAHRZEUGHALLE',18.41,38.96,6,2.78,.36,-R,paper,gruen)
 S('←   KABELSTOLLEN',18.48,37.61,7.35,4.45,.47,P,paper,blau)
 // Der Winkel am Sichtschutz ist vom Fenster aus ablesbar.
 S('PREDATOR  →',1.96,37.42,-.114,2.55,.36,P,paper,blau)
 S('←   PULT',-.44,38.08,3.38,1.58,.31,P,paper,blau)
 // Markierung und Unterlage gehören auch nach einem Tausch zum Koffer.
 const f=m.waffenorte[leitstandId],ablage=k.begin()
 ablage.name='Leitstand · Koffermarkierung'
 B(f.x,f.y-.016,f.z,1.68,.032,.91,charcoal,7)
 for(const j of [-1,1])B(f.x+j*.795,f.y+.003,f.z,.044,.008,.86,gelb,11)
 B(f.x,37.25,-3.344,1.85,.068,.12,warm,12)
 S('↓  WAFFENKOFFER',f.x,36.997,-3.374,1.78,.268,0,black,gelb)
 k.end()
 bewegt.push(s=>ablage.visible=!!s.items[leitstandId])
 B(-.18,36.012,.94,.092,.017,2.4,gelb)
 B(1.12,36.012,2.18,2.692,.017,.08,gelb)
 for(const x of [-29.04,-25.16])B(x,37.96,14.495,.083,2.23,.11,slate,6)
 B(-27.1,36.87,14.5,3.99,.066,.28,steel,6)
 S('A   /   TRAFOHOF',-27.1,39.33,14.46,3.1,.35,P,paper,gruen)
 // Der Kontrollstreifen sitzt neben dem offenen Flügel des Schiebefensters.
 for(const x of [-16.71,-12.89])B(x,37.55,-2.39,.063,2.14,.086,steel,6)
 B(-14.79,36.54,-2.44,4.07,.046,.26,0x656560,6)
 B(-12.03,37.56,-2.38,1.42,1.89,.067,0x7695a1,8)
 for(let i=0;i<6;i++)W(-12.88,37.18,-2.29,-12.17+.12*Math.sin(i),36.68+i*.15,-2.29,.014,light)
 B(-16.79,36.53,-1.16,.285,.85,1.18,0x384541,6)
 for(const z of [-1.42,-1.19])C(-16.48,37.19,z,.164,.43,.164,black,6,0,0,R)
 B(-16.79,36.65,1,.19,.76,1.62,0x775744,19)
 S('08.15  /  LETZTER ZUG',-12.02,38.21,-2.31,1.37,.18,0,black,paper)
 // Streckentafel, zwei getrennte Sensoren, Kopfhörer und Sicherungen.
 B(2.5,38.25,.35,2.96,.82,.23,0x304044,6)
 S('SONNRAIN   ·   STRECKENBLOCK',2.5,38.48,.481,2.64,.199,0,paper,0x263d43)
 B(2.5,38.108,.47,2.34,.032,.062,light)
 for(const i of [0,1,2]){
  const x=1.56+.94*i
  if(!i)B(x,38.22,.51,.45,.048,.044,gelb)
  else if(i===1)for(let j=0;j<3;j++)B(x+(j-1)*.136,38.022,.51,.044,.14,.046,light)
  else B(x,38.22,.51,.45,.069,.044,gelb,11)
  const lampe=k.begin(x,38.105,.531)
  C(x,38.105,.531,.131,.043,.131,red,12,R);k.end()
  C(x,38.105,.496,.141,.042,.141,0x71f694,12,R)
  bewegt.push(s=>{const z=s.sw.adlerauge.zug;lampe.visible=!z.gesichert&&z.alarm?.ort===['Abfahrtssignal','Brückensignal','Torantrieb'][i]})
 }
 for(const [i,x] of [1.98,3.02].entries()){
  B(x,37.4,.851,.982,.59,.026,0x13292c,6)
  const farbe=i?0xb2deed:0x91e5b4
  for(let j=0;j<3;j++){
   const t=(j-1)*.112
   B(x+t,37.39,.877,.091,.077,.012,farbe,12)
   B(x+t,37.39,.889,.069,.049,.013,0x24424a)
  }
  B(x,37.4,.882,.864,.013,.01,farbe,12,0,0,i?.28:-.15)
  S(i?'P2   OSTPORTAL':'P1   PASSSTRASSE',x,37.598,.889,.817,.105,0,farbe,black)
  for(const j of [1,2]){
   const q=k.begin()
   B(x+(j-1.5)*.158,37.18,.889,.131,.048,.024,farbe,12);k.end()
   bewegt.push(s=>q.visible=predatorRest(s)<=ladezeit*(1-j/2))
  }
 }
 S('PREDATOR',2.5,36.733,1.289,1.57,.162,0,black,gelb)
 for(let i=0;i<13;i++)for(let j=0;j<3;j++)B(1.94+i*.09,37.031,.93+.095*j,.076,.055,.066,j===1?0x72817f:slate,6)
 for(const x of [1.58,3.42])C(x,37.09,1.09,.131,.187,.131,black,6)
 B(1.21,37.29,.29,.34,.62,.28,slate,6)
 for(let i=0;i<6;i++)B(1.21,37.15+.079*i,.44,.19,.027,.03,light)
 for(let i=0;i<8;i++)B(3.82,37.5+i*.073,.18,.226,.049,.111,i===2?ox:light)
 k.halo(3.84,37.19,.43,.365,.37,.38,black)
 for(const s of [-1,1])B(3.84+s*.151,37.12,.43,.092,.189,.13,black,7)
 // Der Wartungssteg bleibt nach oben frei.
 B(15.68,36.019,.5,1.23,.027,.84,slate,7)
 for(const x of [15.22,16.14])B(x,36.053,.51,.066,.041,.29,gelb,11)
 C(16.85,37.61,-2.31,.09,3.24,.09,steel,6)
 const wind=k.begin(16.85,39.16,-2.31)
 for(let j=0;j<6;j++)C(17+j*.234,39.16-j*.033,-2.31,.473-j*.045,.263,.473-j*.045,j%2?paper:ox,0,0,0,R-.14)
 k.end();bewegt.push((s,o)=>wind.rotation.y=o.motion?0:.295*Math.sin(s.t*2.74)+.066*Math.sin(s.t*4.4))
 const q=m.doors[m.wartung]
 S('FAHRZEUGHALLE',q.x-.14,38.95,6,2.47,.325,-R,paper,gruen)
 const rot=k.begin()
 B(q.x-.154,38.68,6,.073,.117,2.47,red,12)
 S('EVAKUIERUNG',q.x-.191,37.47,6,2.21,.29,-R,paper,ox)
 k.end();bewegt.push(s=>rot.visible=!s.sw.adlerauge.zug.gesichert)
 B(q.x-.11,38.68,6,.056,.107,2.41,0x83f689,12)
 for(let x=18;x<38;x+=4.5){
  B(x,39.48,6,.24,.09,1.53,warm,12)
  for(const z of [4.74,4.94,5.14])C(x+1,39.52,z,.15,4.54,.15,z<4.8?ox:slate,6,0,0,R)
 }
}
function maschinenbucht(k){
 const {box:B,wire:W}=k,start=63.65,y=25,z=30
 B(start+10,y-.16,z,20,.32,17,0x6d756e,5)
 B(start+10,y+5.7,z,20,.4,17,0x505e59,6)
 B(start+20,y+2.75,z,.28,5.6,17,0x777f77,17)
 for(const s of [-1,1])B(start+10,y+2.75,z+s*8.4,20,5.6,.32,0x919e90,17)
 for(let i=0;i<5;i++){
  const x=start+1.18+i*4.1
  for(const s of [-1,1]){
   const Z=z+s*5.21
   B(x,y+2.57,Z,.44,5.19,.456,0x354542,6)
   B(x,y+1.01,Z,.49,.71,.51,0xcea13f,11)
   W(x,y+4.15,Z,x,y+5.16,Z-s*.86,.31,steel,'beam')
  }
  B(x,y+5.18,z,.49,.33,10.42,0x465454,6)
  B(x,y+4.991,z,.21,.072,2.1,0xd0e0bc,12)
 }
 B(start+7,y+.035,z,6.28,.042,.96,charcoal,7)
 for(let u=0;u<20;u++)B(start+4.02+u*.3,y+.069,z,.123,.024,.91,steel,6)
 for(const s of [-1,1])B(start+7,y+.03,z+s*1.37,11,.033,.082,gelb)
 const g=k.begin(start+9,y,z-2.3)
 lastwagen(k,start+9,y,z-2.3,0x726849,true)
 k.end();g.rotation.y=-R
 lastwagen(k,start+14,y,z+2.5,0x43534c)
}
function personal(k,m){
 const {box:B,wire:W,sign:S,cyl:C}=k
 // Der gemeinsame Sockel geht auch um die blechbeschlagenen Laibungen.
 for(const b of m.solids)if(b.kind==='swall'&&b.h>=3.59&&b.z>3&&Math.min(b.w,b.d)<.33){
  const y=b.y-b.h/2
  if(y>36||b.h>5)continue
  B(b.x,y+.568,b.z,b.w+(b.w<b.d?.027:0),1.11,b.d+(b.w>b.d?.027:0),0x4e6861,17)
 }
 // Die Überzüge folgen den neuen Gegenläufen, die Hauptleitungen den
 // geraden Verteilergängen, ohne die Türöffnung zu schneiden.
 for(const [name,x,z,h,Z,farbe] of [['Treppenfuss',-68,75.5,18,58,0x377596],['Verteiler West',-53,56,26,37,0xd89a3b]]){
  const X=x-5.76,wand=X-1.19
  for(let u=z+.6;u>Z;u-=4.1){
   B(X,h+3.41,u,1.86,.15,.265,slate,6)
   B(X,h+3.31,u,1.61,.082,.19,0xd9ece1,12)
   B(wand+.149,h+2.76,u,.29,.612,.087,steel,6)
   if(h===26){
    B(X+1.068,h+1.53,u,.132,2.34,1.71,0x34444a,6)
    B(X+.982,h+1.52,u,.052,2.17,1.53,0x595e57,6)
    S('K '+Math.round(u),X+.948,h+2.2,u,.94,.24,-R,paper,blau)
    B(X+.929,h+1.3,u-.56,.04,.41,.069,light,6)
   }
  }
  for(let j=0;j<3;j++)W(wand+.122,h+2.59+j*.179,z+2.38,wand+.122,h+2.59+j*.179,Z-1.08,.122,j===0?farbe:steel)
  for(const z0 of [z+1.31,Z]){
   B(X,h+.019,z0,.191,.024,1.93,farbe)
   B((X+x-2.88)/2,h+.019,z0,2.86,.025,.182,farbe)
  }
  const t=m.nodes[name+' · Podest 1']
  for(const u of [x-2.34,x-.54])W(u,h-.52,t.z,u,h+3.7,t.z,.047,slate)
  B(x-1.44,h-.56,t.z,2.31,.18,.33,slate)
  B(x-1.44,h-.69,t.z,2.04,.096,.24,0xffeeb8,12)
  S('←   '+h+' m',x,h-2.42,t.z-.79,1.78,.57,0,paper,gruen)
  S(h===18?'VERSORGUNG    →':'WARTUNG    →',X,h+1.66,Z-1.078,2.03,.38,0,paper,gruen)
  S('↑   '+h+'  /  BEOBACHTUNG',x-2.88,h+1.62,z+2.47,2.13,.38,P,paper,gruen)
 }
 for(const [x,z,y,txt] of [[-70.85,58,18,'18    /    VERSORGUNG'],[-56.2,37,26,'26    /    WARTUNG']]){
  B(x-.135,y+2.95,z,.049,.43,2.28,0x25483e)
  S(txt,x-.174,y+2.95,z,2.12,.27,-R,paper,gruen)
  for(const j of [-1,1])B(x-.023,y+1.29,z+j*1.143,.179,2.58,.091,0xba7331,6)
 }
 for(let z=79;z<=87;z+=3.7){
  B(-68,13.53,z,1.71,.098,.26,0xe4f9ed,12)
  B(-68,10.018,z,.104,.019,3.71,gelb)
 }
 for(const [x,z] of [[-28.4,18.2],[-25.6,18.2]]){
  B(x,34.6,z,1.8,2.05,2.1,0x4c6662,6)
  for(let j=0;j<7;j++)B(x-.71+j*.23,34.79,z-1.1,.12,1.58,.19,steel,6)
  for(const j of [-1,1]){
   C(x+j*.37,36.17,z,.29,1.24,.29,0xbab19a,6)
   W(x+j*.37,36.79,z,x+j*.37,39.7,z,.105,ox)
  }
 }
 // Kranbrücke mit Laufkatze und schlaffem Haken über der Arbeitsbucht.
 for(const z of [26.1,33.9])B(73.62,29.56,z,19.93,.34,.28,0xb98332,6)
 B(71.18,29.29,30,.65,.41,8.41,gelb,6)
 B(71.18,28.92,30,.87,.38,1.18,slate,6)
 W(71.18,28.76,30,71.18,27.32,30,.071,steel)
 k.halo(71.18,27.18,30,.33,.36,.08,gelb,6,0,R)
 B(60,15.84,57,6.7,.76,2.4,0x5f6862,6)
 for(let i=0;i<3;i++){
  const x=57.85+i*2.15
  C(x,16.92,57,1.44,1.54,1.44,0x3e635b,6,0,0,R)
  for(const j of [-1,1])C(x+j*.68,16.92,57,1.61,.17,1.61,steel,6,0,0,R)
 }
 B(60,21.14,57,4.96,.138,.286,warm,12)
 S('INSTANDHALTUNG   /   18',60,18.2,60.85,5.54,.72,P,paper,gruen)
 for(const z of [47.62,52.38]){
  B(94,21.03,z,32,.37,.34,slate,6)
  for(let i=0;i<5;i++)B(81.3+i*6,20.81,z,2.4,.089,.231,warm,12)
 }
 for(const j of [-1,1]){
  B(108.9,12.83,50+j*1.66,.28,5.66,3.31,0x496c64,6)
  B(108.71,11.36,50+j*1.66,.064,.41,3.32,gelb,11)
  B(108.71,13.91,50+j*1.66,.057,1.11,2.58,0x374747,8)
  B(93.3,10.021,50+j*.89,30.66,.021,.243,0x504d43,4)
 }
 // Zwei kurze Holmstücke schliessen an den neuen Prüfsteg an.
 for(const z of [49.2,52.2])W(78,19.03,z,78,19.03,z+.6,.107,gelb)
 S('B  /  EINFAHRT',108.72,16.42,50,6.12,.77,-R,paper,gruen)
}
export function sonnrainBild(k,m,c,bewegt){
 const {box:B,wire:W}=k
 // Der Beton der Festung trägt die gesamte Hangdecke. Die vordersten
 // Konsolen stützen den offenen Oststeg vor der zusammenhängenden Front.
 for(const X of [11.22,14,16.78]){
  B(X,35.54,0,.31,.45,5.2,slate,6)
  B(X,33.67,2.47,.46,3.83,.21,steel,6)
  W(X,32.14,2.31,X,35.38,-2.16,.35,slate,'beam')
 }
 B(14,35.53,-2.45,6.1,.47,.31,steel,6)
 B(-3,22.72,.2,28,26.04,5.6,0x5b6463,17)
 for(const [x,w] of [[-54,70],[67,97]])for(let j=0;j<5;j++)
  felsen(k,x+(j/4-.5)*w,-6,-2.1,19+j%2*6,35+j%3*3,6.8)
 // Fernformen wachsen aus der Erdschicht über der Betonabdeckung. Ihre
 // Unterseite liegt über der höchsten Innenraumdecke.
 for(let j=0;j<11;j++){
  const x=-81+18.8*j
  felsen(k,x,44.16,31+j%3*21,31,9+j%4,42)
  felsen(k,x,44.26,87,26,8+j%4,21)
  for(let l=0;l<3;l++){
   const X=x+Math.sin(j*2.31+l)*4.21,Z=93.7+Math.cos(j+l*4)*2.76,h=4.58+2.59*Math.cos(j+l)
   k.cyl(X,41+h*.4,Z,.26,h*.85,.27,0x514338,19)
   for(let i=0;i<4;i++){
    const d=h*(.52-i*.083)
    k.ell(X+.07*i,41+h*(.39+i*.15),Z,d,h*.36,d*.86,i%2?0x345a49:0x456349,0,0,j+l)
   }
  }
 }
 // Grössere Absätze an der Hofseite verbinden den rohen Fels mit den
 // Schalungsfeldern über dem Personalportal.
 for(let j=0;j<12;j++)felsen(k,-86+j*18,20.6,94.89,27,19+3*Math.cos(j*2.77),9.47)
 // Auch der weiteste Grat bleibt vor der Aussenwand bei z=96.
 // Die Felsgeneratoren versetzen die Ringmitte mit zunehmender Höhe.
 for(const j of [-1,1])for(let i=0;i<4;i++)felsen(k,-52+j*(21+i*6),-1,110,11+3*i,18+i*5,21)
 for(const s of [-1,1])for(let j=0;j<7;j++){
  felsen(k,s*(147+j*14),-14,14+j*29,89,79+j*6,101,j>4)
 }
 for(let j=0;j<10;j++)felsen(k,-150+j*33,-17,208,111,137-j*4,116,true)
 for(const x of [-83,-42,5,46,82])felsen(k,x,-14,156,42,54,44)
 // Das Ufer überlappt den Bach am Talgrund. Flache Schuttkegel
 // verkleiden die Stützwände, ohne die Fensterlinien zu verdecken.
 B(0,-4.8,67,389,.23,208,0x495550,23)
 for(let i=0;i<34;i++){
  const x=-99+i*6.1
  felsen(k,x,-6,-12+Math.sin(i*2.5)*4,12+i%4*4,8+i%7,15)
 }
 hof(k,bewegt);kabelweg(k);amHang(k,m,bewegt);personal(k,m);beobachtung(k,m,bewegt);maschinenbucht(k)
 pruefspur(k,m)
 transporter(k,91,10,67,false,bewegt)
}
