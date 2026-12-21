import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {anschrift,beleg,tischlicht} from './world-arbeitsplatz.js'

const P=Math.PI,R=P/2,gold=0xf5b639,see=0x174a52,blau=0x245d80
export function kaiteil(k,b){
 const {box,cyl,wire,flat,poster}=k,{kind,x,y,z,w,h,d}=b,t=y+h/2
 switch(kind){
 case 'laufblech':
  box(x,y,z,w,h,d,blau,6)
  for(const a of [-1,1])box(x,y+a*(h-.09)/2,z,w,.09,.177,charcoal)
  for(let j=0;j<6;j++)box(x-5.4+j*2.16,y,z,.105,h,.186,steel)
  box(x,y+.48,z,w,.099,.161,gold,11)
  anschrift(k,'KANZEL   →',38.42,y+.052,z-.091,1.85,.412,P,white,blau)
  break
 case 'stauplan':{
  box(x,y,z,w,h,d,blau,6)
  for(const a of [-1,1]){
   const vor=z+a*(d*.5+.044),richtung=a>0?0:P
   box(x,y,vor,w-.31,h-.35,.038,see,7)
   box(x,t-.13,vor,w,.158,.058,gold,11)
   anschrift(k,'KAI   04     /     STAUUNG',x,3.686,vor+a*.043,6.83,.78,richtung,white,see)
   for(const [i,text] of ['17','42','A 2','A 3'].entries()){
    const u=x+(i-1.5)*1.76*a
    box(u,1.97,vor+a*.038,1.618,1.785,.08,charcoal)
    anschrift(k,text,u,2.17,vor+a*.093,1.49,1.02,richtung,black,i<2?gold:light)
    anschrift(k,i<2?'KAI':'DECK',u,1.45,vor+a*.093,1.46,.312,richtung,white,charcoal)
   }
  }
  break
 }
 case 'windblech':
  box(x,y,z,w,h,d,blau,6)
  box(x,y-.59,z,w+.033,.13,d,gold,11)
  for(const a of [-1,1])box(x,y+a*(h-.09)/2,z,.174,.09,d,black)
  box(x,y,z-d/2,.17,h,.12,steel)
  if(b.stoss===2||b.stoss===6)anschrift(k,'K  04   ↑',x+.091,y+.27,z,1.84,.56,R,black,gold)
  break
 case 'kanzel':
  box(x,y,z,w,h,d,0x91c9d7,8)
  for(const a of [-1,1])box(x+a*(w-.08)/2,y,z,.08,h,.14,charcoal)
  box(x,5.254,z,w,.51,d+.02,blau,7)
  break
 case 'kanzelSockel':
  box(x,y,z,w,h,d,blau,7)
  box(x,t-.055,z,w,.121,d+.07,gold,11)
  break
 case 'waegung':{
  box(x,y,z,w,h,d,see,6)
  box(x,t-.059,z,w+.055,.127,d+.051,steel)
  for(const a of [-2,0,2]){
   box(x+a,.55,z-.614,1.84,.73,.047,slate)
   box(x+a,.738,z-.646,.34,.069,.052,black)
  }
  tischlicht(k,x+1.27,t,z)
  const zettel=beleg(k,'WAAGSCHEIN',['PARTIE      17 / 42','Leer       8 070 kg','Brutto    22 690 kg','Netto     14 620 kg'],'Kran 04',see)
  poster(zettel,x+.66,t+.009,z-.12,.412,.536,P,.13,-R)
  box(x-1.112,t+.108,z,.784,.203,.42,black)
  box(x-1.112,t+.226,z,.651,.062,.368,light)
  box(x-1.112,t+.13,z-.215,.54,.069,.014,petrol,12)
  for(let n=0;n<4;n++)cyl(x-1.09+n*.089,t+.076,z-.237,.032,.023,.032,light,0,R)
  break
 }
 case 'waegeAnzeige':
  box(x,y,z,w,h,d,slate,6)
  box(x,t-.27,z,2.17,.734,.47,black)
  anschrift(k,'14 620 kg',x,t-.267,z-.246,1.944,.503,P,petrol,black)
  wire(x,.099,z,x+.46,.099,z,.09,black)
  break
 case 'maschinenluke':
  box(x,y,z,w,h,d,blau,6)
  for(const seite of [-1,1]){
   const a=seite>0?0:P
   box(x,y,z+seite*d/2,w-.16,h-.15,.055,steel,6)
   for(let i=0;i<5;i++)box(x,t-.274-i*.131,z+seite*(d/2+.043),w-.32,.059,.062,black)
   anschrift(k,'MASCHINEN   ↓',x,y-.153,z+seite*(d/2+.065),w-.16,.29,a,black,gold)
   cyl(x,y-.552,z+seite*(d/2+.09),.17,.141,.17,red,0,R)
  }
  break
 default:return false
 }
 return true
}

// Die Waagscheine und die lesbaren Nummern an beiden Buchten führen
// von der offenen Halle bis zu den gleich beschrifteten Plattenpaketen.
export function suedquerung(k){
 const {box,cyl,wire,flat,halo}=k
 box(29.5,-1.17,94.5,59,2.34,9,steel,4)
 flat(22.4,.029,93.26,12.8,3.76,slate,7)
 for(let j=0;j<9;j++)flat(16.31+j*1.515,.039,93.27,.095,3.71,black)
 for(const a of [-1,1]){
  flat(22.4,.051,93.26+a*1.852,12.82,.102,gold)
  flat(22.4+a*6.364,.046,93.26,.13,3.8,gold)
  flat(22.71,.057,93.26+a*.98,11.77,.18,charcoal,16)
  for(let j=0;j<4;j++)flat(30.7+j*2.52,.036,93.26+a*1.84,1.26,.1,gold)
  for(let i=0;i<3;i++)flat(30.5+i*3,.049,93.26+a*.36,.974,.209,paper,0,a*.741)
 }
 for(const x of [4,10.4,16,23.2,29.8]){
  box(x,4.714,93.1,.173,.309,10.48,charcoal)
  if(x!==4&&x!==29.8){
   box(x,4.47,93.1,.32,.22,3.26,black)
   box(x,4.343,93.1,.232,.063,3.067,paper,12)
   flat(x,.019,93.1,7,8,0xf7cb8c,13)
  }
 }
 for(const z of [88.05,98.16])box(17,4.643,z,26.2,.462,.24,see,6)
 anschrift(k,'ZOLL   /   WAAGE   40 t',17,4.618,87.907,8.6,.63,P,black,gold)
 for(const x of [4.2,16,29.8])for(const z of [88.1,98]){
  wire(x,3.319,z,x,4.663,z+(z<90?1.45:-1.45),.138,see,'beam')
  for(let j=0;j<3;j++)box(x,.29+j*.34,z,.342,.164,.342,gold,11)
 }
 // Geöffnete Hallentür. Die beiden Schlupfmarken und die Wartungsspur
 // bleiben auch beim Zurücklaufen von der Kranbrücke gut zu erkennen.
 box(17,2.963,56,3.95,.143,.537,see)
 for(const a of [-1,1]){
  box(17+a*1.804,1.516,56,.13,3.033,.549,see)
  flat(17+a*1.094,.026,53.51,.082,6.43,paper)
 }
 anschrift(k,'ZOLL   /   WAAGE',17,3.396,55.755,3.76,.78,P,white,see)
 // Schuppen. Ersatzseil, Flaschenzüge und Schraubenschlüssel hängen in
 // Griffweite seitlich der Treppe, der mittlere Lichtraum bleibt frei.
 for(const z of [50.3,55.8,61.6,64]){
  const y=8.01
  box(32,y,z,4.67,.19,.143,see)
  box(32,y-.15,z,1.97,.163,.276,black)
  box(32,y-.254,z,1.873,.054,.231,paper,12)
 }
 for(let i=0;i<4;i++){
  const z=59.82+i*.88,y=2.89-i*.24
  box(29.939,y+.493,z,.158,.093,.101,slate)
  for(const n of [0,1,2])halo(30.01+n*.023,y,z,.742,.777,.061,i%2?gold:steel,0,0,R)
 }
 for(let i=0;i<7;i++){
  const z=55.3+i*.562,y=3.949-i*.165
  box(34.14,y+.097,z,.099,.09,.107,black)
  cyl(34.094,y-.184,z,.073,.572,.073,steel)
  halo(34.087,y-.536,z,.234,.234,.053,steel,0,0,R)
 }
 box(32,6.974,46.37,4.64,.84,.176,see)
 for(const x of [29.85,34.13])box(x,6.12,46.36,.117,2.28,.117,charcoal)
 for(const a of [-1,1])for(const x of [36,39,42,45]){
  flat(x,.03+5,48+a*1.6,2.89,.085,gold)
  flat(x,5.041,48+a*.296,.849,.172,white,0,a*.66)
 }
 // Die offene Mitte des Frontfensters lässt den Blick auf die Falllinie
 // frei. Das Vordach stützt sich auf die zwei durchgehenden Stahlpfosten.
 for(const z of [50.23,56.94])box(49,8.033,z,8.13,.34,.246,see)
 for(const x of [45.1,52.9])box(x,8.029,53.56,.223,.342,7.14,charcoal)
 box(48,8.013,53.917,2.447,.197,.361,black)
 box(48,7.899,53.917,2.346,.039,.296,white,12)
 for(const z of [50.17,56.94])for(const a of [-1,1])box(49+a*3.906,4.724,z,.251,.421,.29,black)
 for(const z of [50.17,56.94])box(49,4.724,z,8.04,.474,.317,blau,6)
 for(const x of [45.1,52.9])wire(x,3.35,56.88,x,4.692,55.12,.186,black,'beam')
 anschrift(k,'K   04   /   SÜDKAI',49,4.693,57.119,6.219,.476,0,black,gold)
 anschrift(k,'K 04   /   SÜD',48,8.028,56.792,4.846,.402,P,black,gold)
 for(const x of [45.5,51.8])flat(x,5.038,53.466,.091,6.718,paper)
 // Ausleger über dem Maschinenzugang. Die Treppe ist am Hallenträger
 // angeschlagen, der genietete Maschinenkasten darunter fährt mit dem Schiff.
 for(const x of [73,76]){
  box(x,6.423,45.734,.12,2.898,.16,charcoal)
  wire(x,4.9,46,x,12.939,46,.135,black,'beam')
 }
 box(74.5,7.26,45.786,3.337,.75,.276,see)
 anschrift(k,'KRAN   /   LAND',74.5,7.26,45.948,3.197,.681,0,black,gold)
 for(const z of [44,42,40,38]){
  flat(74.53,5.033,z,1.8,.09,gold)
 }
 // Nummern, Einfassung und Abrieb bleiben am Boden, auch nach dem Fall.
 for(const x of [42,48]){
  for(const a of [-1,1]){
   flat(x+a*2.192,.046,73.7,.134,7.371,gold,11)
   flat(x,.049,73.7+a*3.61,4.45,.122,gold,11)
  }
  for(const [n,z] of [['17',72.1],['42',75.3]])anschrift(k,n,x,.055,z,2.19,1.61,R,paper,see,-R)
  flat(x,.041,73.7,4.26,.091,paper)
 }
 for(let j=0;j<10;j++)flat(45.011,.039,70.52+j*.7,.491,.286,black,0,-.51)
 for(const z of [73.85,76.4])for(let j=0;j<5;j++)flat(52.18+j*1.37,.042,z,.884,.117,paper)
}
