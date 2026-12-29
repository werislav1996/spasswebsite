import {fahrbahnflaechen} from './werkhof-haus82.js'
import {ladehalt,kanalZ} from './werkhof-plan.js'
import {black,charcoal,slate,steel,light,paper,white,red,petrol} from './world-ink.js'

const P=Math.PI,R=P/2,gelb=0xffbf44,rost=0xa65032,blau=0x356e88,gruen=0x376656,glas=0x233944
// Der weite Bildwinkel der Luftkameras zeigt auch die Nachbarquartiere.
// Zwei gemeinsame Zeichenaufrufe hinter den gesperrten Zufahrten.
export function umgebung({begin,end,box,flat}){
 const kulisse=begin()
 // Die beiden Treppenschächte bleiben beim Blick aus der Luft frei.
 for(const [l,r,a,b] of fahrbahnflaechen(-800,800,-800,800))flat((l+r)/2,-.52,(a+b)/2,r-l,b-a,0x585e58)
 for(let i=-10;i<=10;i++)for(let j=-9;j<=9;j++){
  const x=36*i,z=34*j
  if(Math.abs(x)<205&&Math.abs(z)<164||j===4&&i>0)continue
  const n=Math.abs(37*i+13*j+17*i*j)
  flat(x,-.43,z,30,28,n%4?0x77756a:0x515e4e)
  if(n%7===0)continue
  const h=6+n%13,w=15+n%10,d=11+(n*3)%11
  box(x,h/2-.43,z,w,h,d,n%3?0x737a7e:0x897e73,5)
  box(x,h-.22,z,w+.45,.51,d+.45,n%2?0x596268:0x93918b)
  if(n%4)box(x+w*.23,h+.63,z-2,w*.27,1.2,d*.46,slate,6)
 }
 flat(455,-.28,kanalZ,610,16,0x315466,4)
 end()
 return kulisse
}

// Die Markierungen funktionieren sowohl aus dem Hof als auch aus der Luft.
// Nur bodenbündige Markierungen und Details, alle Deckungen im Grundriss.
export function ringboden({flat,box,sign}){
 const schild=(t,x,y,z,w,h,a,c,f=paper)=>sign(t,x,y,z,w,h,a,f,c,0,0,54)
 for(const a of [-1,1]){
  for(const z of [-16,19]){
   for(let x=75;x<159;x+=4.2)flat(a*x,.016,z,2.2,.12,paper,12)
   for(const i of [-1,1])flat(a*117,.012,z+i*3.1,85,.085,gelb,12)
  }
  for(let z=-84;z<=84;z+=6)flat(a*115,.012,z,.15,3,paper,12)
  for(let x=-113;x<=113;x+=6)flat(x,.012,a*92,3,.15,paper,12)
  schild('HQ   ↑',75.66*a,2.5,1,4,.95,a*R,red)
  schild('07   RANGIERBAHNHOF',a*42,3.4,-65.65,11,.91,P,petrol)
  schild('07   RANGIERBAHNHOF',a*42,2.85,-130.14,11,.91,0,petrol)
  for(const x of [-4,-45]){
   const richtung=x===-4?-1:1
   flat(x+a*3.8,.017,richtung*77,.14,36,gelb,12)
   for(let j=0;j<4;j++)flat(x+a*2.4,.024,richtung*(62+j*1.2),1.85,.22,white,12)
  }
 }
 for(const [name,[x,z]] of Object.entries(ladehalt)){
  for(const a of [-1,1])for(const i of [-1,1]){
   flat(x+a*2.15,.022,z+i*2.9,.16,2.2,gelb,12)
   flat(x+a*1.55,.022,z+i*4,1.36,.16,gelb,12)
  }
  sign('HALTEZONE',x,.032,z,3.85,.82,name==='Nord'?0:P,black,gelb,0,-R)
 }
 // Eingelassene Schienen mit zwei freien Querungen.
 for(const z of [-89,-72]){
  for(let x=-111;x<=111;x+=2)if(Math.abs(x+4)>5)flat(x,.006,z,.36,3.15,0x644c3c,5)
  for(const a of [-1,1]){
   flat(0,.019,z+a*.76,226,.24,charcoal,7)
   flat(0,.025,z+a*.76,226,.12,light,6)
  }
 }
 // Stellplätze, Wartungsstreifen und Leuchten unter dem Depotdach.
 // Einfassung der offenen Grube. Kein alter Betondekor über den Stufen.
 for(const [l,r,a,b] of [[-111,-109,-51,-23],[-109,-100,-51,-38.5],[-109,-100,-35.5,-23],[-100,-85,-51,-23]])
  flat((l+r)/2,.002,(a+b)/2,r-l,b-a,light,5)
 for(const z of [-44,-30,-5,6,35,48]){
  for(const a of [-1,1])flat(-100,.014,z+a*2.4,24,.13,paper,12)
  for(const x of [-112,-100,-88])flat(x,.014,z,.13,4.8,paper,12)
 }
 for(const a of [-1,1]){
  box(-98,4.48,-37+13.3*a,23.75,.52,1.72,blau,6)
  // Die mittlere Stütze verdeckte den Depotnamen. Das Schild sitzt
  // vollständig vor dem Holm, die beiden Fahrspuren liegen seitlich.
  box(-98,3.785,-37+13.47*a,9.22,1.14,.19,blau,6)
  schild('08   BUSDEPOT',-98,3.785,-37+13.585*a,8.91,.92,a<0?P:0,blau)
  for(const z of [-44,-30]){
   box(-98+12*a,4.67,z,.42,.66,10,blau,6)
   schild('08   BUSDEPOT',-98+12.23*a,4.67,z,6.8,.56,a*R,blau)
   for(const x of [-105,-98,-91])box(x,4.83,z+a*2,.24,.18,3.3,white,12)
  }
 }
 for(const z of [-47,-31,-3,9,36,52])for(const a of [-1,1])
  flat(99.5,.009,z+a*3.9,z===52?20:30,.13,gelb,12)
 for(const a of [-1,1]){
  box(97,3.48,36+a*3,29,.98,.4,petrol,6)
  schild('09   UMSPANNWERK',101,3.48,36+a*3.23,8.2,.85,a<0?P:0,petrol)
 }
 for(const x of [-90,-13,85]){
  for(const a of [-1,1]){
   flat(x+a*5,.009,74,1.84,20,slate,7)
   flat(x+a*5,.016,74,.17,20,light,6)
   schild('10   VERLADEKAI',x,9.78,74+a*.87,8,.83,a>0?0:P,gelb,black)
  }
 }
 for(let x=-38;x<=159;x+=4){
  flat(x,.007,129,4,.58,charcoal,7)
  flat(x,.017,129,1.97,.58,gelb,12)
 }
 for(const a of [-1,1])flat(41.5+a*1.17,6.332,56.5,.09,24.8,gelb,12)
 for(const [x,z,t,yaw,c] of [[-72,-16,'08   BUSDEPOT',R,blau],[72,19,'09   UMSPANNWERK',-R,petrol],[-4,-61,'07   GLEIS',0,petrol],[-45,62,'10   KAI',P,rost]])
  sign(t,x,.035,z,5.4,1,yaw,white,c,0,-R)
}

// Lagerplatz, Depot und Verladekai tragen unterschiedliche Wegzeichen.
// Die Aufbauten sitzen an festen Wänden oder oberhalb der Zugänge.
export function aussenring(k){
 const {box:B,cyl:C,wire:W,sign:S,flat:F,ell:E}=k
 const kupfer=0xc47f4c,laub=0x5e7545
 // Bahnhof. Am Mittelübergang hängt das Fahrleitungsjoch hoch über
 // den Nachschubwagen. Der schmale Fussweg quert zwischen den Zügen.
 const masten=[-109,-52,20,78]
 for(const x of masten){
  W(x,5.843,-68,x,7.165,-71.32,.11,slate,'beam')
  B(x,7.163,-69.914,.134,.146,4.2,slate,6)
  for(let j=0;j<3;j++)C(x,7.05-j*.122,-71.821,.261,.092,.261,white,6)
 }
 for(let i=1;i<masten.length;i++){
  const x=masten[i-1],X=masten[i],l=X-x
  for(let j=0;j<8;j++){
   const y=u=>7.108-.423*Math.sin(P*u/8)
   W(x+j*l/8,y(j),-71.821,x+(j+1)*l/8,y(j+1),-71.821,.049,black)
   W(x+j*l/8,6.374,-71.821,x+(j+1)*l/8,6.374,-71.821,.052,kupfer)
   W(x+j*l/8,6.374,-71.821,x+j*l/8,y(j),-71.821,.037,steel)
  }
 }
 for(const [x,z,a] of [[-4,-81,P],[114.8,19,R],[-114.8,-16,-R],[-45,80,0]]){
  S('HQ   ↑',x,.045,z,3.27,.968,a,white,red,0,-R)
  for(const j of [-1,1])for(let i=1;i<=4;i++){
   const u=j*1.645,v=.892+i*1.421
   F(x+u*Math.cos(a)-v*Math.sin(a),.038,z-u*Math.sin(a)-v*Math.cos(a),.128,.862,white,12,a)
  }
 }
 // Depot mit zwei voneinander unterscheidbaren Streckenplänen.
 for(const s of [-1,1]){
  const a=s<0?P:0,z=-37+s*13.25
  for(const j of [-1,1]){
   const x=-98+j*5.88,c=j<0?petrol:rost
   B(x,1.647,z,7.6,2.261,.079,slate,6)
   S(j<0?'31    ALTSTETTEN':'33    TIEFENBRUNNEN',x,2.326,z+s*.055,7.16,.664,a,white,c)
   for(let i=0;i<8;i++){
    const X=x+s*(i-3.5)*.851,h=i<3?1.089:i===3?1.344:1.6
    if(i<7)W(X,h,z+s*.08,X+s*.851,i===2||i===3?h+.255:h,z+s*.08,.075,white)
    C(X,h,z+s*.133,.21,.076,.21,i===3?gelb:white,12,R)
    if(i%3===0)C(X,h,z+s*.187,.102,.041,.102,charcoal,6,R)
   }
   B(x,2.891,z+s*.073,6.94,.107,.214,0xffe7bf,12)
   F(x,.029,z+s*1.365,8.02,4.6,0xffda97,13)
  }
 }
 // Kraftwerk. Isolatoren und gekröpfte Kupferleitungen folgen den
 // vorhandenen Trafos. Die Querstrasse unter dem Wartungssteg bleibt frei.
 const luefter=k.begin(160.021,1.64,34)
 for(let i=0;i<6;i++){
  const a=i*P/3
  B(160.021,1.64+.581*Math.sin(a),34+.581*Math.cos(a),.061,.294,1.021,steel,6,-a)
 }
 k.end()
 for(const z of [34,42]){
  B(160.147,1.59,z,.08,3.01,3.591,slate,6)
  if(z===34){
   C(160.082,1.64,z,2.311,.049,2.311,black,6,0,0,R)
   C(159.956,1.64,z,.317,.139,.317,gelb,6,0,0,R)
   for(let i=-4;i<=4;i++){
    const d=i*.231
    B(159.958,1.64,z+d,.038,2*Math.sqrt(1.311-d*d),.033,charcoal,7)
   }
  }else{
   S('KÜHLUNG   2',160.081,2.516,z,2.972,.549,-R,black,gelb)
   for(let i=-1;i<=1;i++){
    C(160.033,1.558,z+i*.809,.665,.22,.665,white,6,0,0,R)
    W(159.905,1.558,z+i*.809,159.905,1.81,z+i*.809+.072*i,.051,red)
    B(160.042,.848,z+i*.809,.118,.097,.373,petrol,12)
   }
  }
 }
 for(const z of [-47,-31,-3,9,52]){
  for(const j of [-1,1]){
   W(89+1.32*j,3.54,z-1.5,89+1.32*j,3.54,z+1.5,.082,kupfer)
   for(let i=-1;i<=1;i++)C(89+j*1.32,3.56,z+i*1.5,.216,.104,.216,kupfer,6)
  }
 }
 // Am westlichen Ende erzählt der Pegel von den Hochwassern. Bögen
 // und Messlatten sind flach auf die geschlossene Kanalmauer gesetzt.
 B(-88.3,2.44,130.14,62.94,4.26,.052,blau)
 for(let i=0;i<62;i++){
  const x=-118.74+i,h=1.51+.254*Math.sin(i*.79)
  B(x,h/2+.33,130.077,1.004,h,.048,petrol)
  B(x,h+.32,130.043,1.003,.141,.041,paper)
 }
 for(const [x,jahr,h] of [[-112,'1910',3.19],[-94,'1999',3.97],[-76,'2005',3.37],[-61,'2021',3.71]]){
  B(x,2.56,130.011,.524,4.42,.052,white)
  for(let i=0;i<14;i++)B(x,1+.254*i,129.976,i%4?.23:.433,.057,.043,charcoal)
  B(x,h,129.923,1.73,.12,.061,gelb,12)
  S(jahr,x-1.89,h,129.958,1.944,.538,P,white,blau)
  B(x,4.988,130.04,2.957,.177,.377,0xffda97,12)
  F(x,.028,128.675,7.2,5.3,0xffda97,13)
 }
 S('KANALWACHE   /   PEGEL',-85,3.153,130.057,10.72,1.068,P,paper,blau)
 // Die Schilder und das Grün am anderen Uferabschnitt stehen über dem
 // Betonsockel. Der Uferweg und die dahinterliegende Fährspur bleiben frei.
 for(const x of [-34,21,66,111]){
  k.halo(x,.789,130.092,.951,.951,1.021,0xf45b34,12,0,P)
  for(let i=0;i<4;i++){
   const a=(i+.5)*R
   B(x+.409*Math.cos(a),.789+.409*Math.sin(a),130.067,.193,.156,.124,white,12,0,0,a)
  }
  for(let j=-1;j<=1;j++){
   B(x+j*3.6,.79,130.114,.13,1.115,.067,gelb,12)
   F(x+j*3.6,.031,129.443,.133,.952,gelb,12)
  }
 }
 const kaesten=[-22,8,39,79,100]
 for(const x of kaesten)B(x,1.224,130.433,5.803,.597,.402,slate,6)
 const pflanzen=k.begin(39,1.41,130.4)
 for(const x of kaesten){
  for(let i=0;i<24;i++){
   const X=x+(i-11.5)*.224,h=.231+.292*Math.abs(Math.sin(x+i))
   E(X,1.46,130.4,.392,.48,.336,i%3?laub:gruen,23)
   W(X,1.47,130.36,X+.11,1.47+h,130.36,.037,laub)
   if(i%3===0)E(X+.11,1.47+h,130.36,.168,.154,.167,i%2?gelb:white)
  }
 }
 k.end()
 return (s,o)=>{
  luefter.rotation.x=o.motion?0:-s.t*1.55
  pflanzen.rotation.x=o.motion?0:.084*Math.sin(s.t*2.35)+.041*Math.sin(s.t*3.94)
 }
}

export function ringteil({box,cyl,sign,flat,wire,halo},b){
 const {x,y,z,w,h,d,art}=b
 if(art==='gueterwagen'||art==='ladung'){
  const zug=art==='gueterwagen',sockel=zug?.83:.06,mitte=(h+sockel)*.5
  const c=[gruen,rost,blau,petrol][Math.abs(x+z)%4]
  box(x,mitte,z,w,h-sockel,d-.08,c,6)
  box(x,sockel-.075,z,w-.1,zug?.32:.15,d-.12,charcoal,7)
  for(const a of [-1,1]){
   for(let j=-4;j<=4;j++)box(x+j*w*.112,mitte,z+a*d/2,.13,h-sockel-.05,.08,steel,6)
   box(x,mitte+.27,z+a*(d/2+.05),4.6,.97,.11,c,6)
   sign(zug?'SBB   /   CARGO':'ZÜRICH   /   KAI',x,mitte+.27,z+a*(d/2+.12),4,.72,a<0?P:0,paper,zug?petrol:rost,0,0,54)
   if(zug){
    // Handrad und Einsteckzettel anstelle eines weiteren identischen Schilds.
    const U=x+a*5.782,Z=z+a*(d/2+.125)
    box(U,1.443,Z,.653,.413,.061,paper)
    for(let i=0;i<3;i++)box(U,1.56-i*.103,Z+a*.048,.507-.039*i,.044,.039,charcoal)
    for(let i=0;i<4;i++){
     const b=i*P/4
     wire(U+.391*Math.cos(b),2.446+.391*Math.sin(b),Z,U-.391*Math.cos(b),2.446-.391*Math.sin(b),Z,.05,gelb)
    }
    cyl(U,2.446,Z,.16,.122,.16,red,6,R)
    halo(U,2.446,Z,.818,.818,.557,gelb,6)
   }
   box(x+a*w*.5,mitte,z,.09,h-sockel,.09,slate,6)
   if(zug)for(const u of [-5.95,-4.7,4.7,5.95])
    cyl(x+u,.47,z+a*.89,.94,.35,.94,charcoal,7,R)
  }
 }else if(art==='prellbock'){
  for(const a of [-1,1])wire(x+a*.78,0,z-.63,x+a*.78,.95,z+.56,.28,slate,'beam')
  box(x,.92,z,w,.48,d,red,6)
  box(x,.92,z,1,.5,d+.02,paper)
 }else if(art==='linienbus'){
  const a=z<0?1:-1
  box(x,1,z,w,1.3,d,blau,6)
  box(x,2.24,z,w-.04,1.34,d-.04,glas,6)
  box(x,3,z,w,.34,d,paper,6)
  box(x,3.2,z,4.5,.12,2.38,steel,7)
  for(const i of [-1,1]){
   box(x,1.56,z+i*d/2,w,.23,.05,paper)
   for(let j=-4;j<=4;j++)box(x+j*1.27,2.24,z+i*d/2,.13,1.26,.06,blau,6)
   for(const u of [-3.25,3.25]){
    cyl(x+u,.58,z+i*1.56,1.16,.36,1.16,black,0,R)
    cyl(x+u,.58,z+i*1.75,.58,.04,.58,steel,6,R)
   }
   for(const l of [-1,1])box(x+i*w/2,1.11,z+l*1.14,.06,.26,.53,i===a?white:red,12)
  }
  sign('08   WERKHOF',x+a*(w/2+.03),2.6,z,2.8,.4,a*R,gelb,black,0,0,48)
 }else if(art==='trafo'){
  flat(x,.012,z,w+.45,d+.45,light,5)
  box(x,.38,z,w,.74,d,slate,5)
  box(x,1.86,z,w-.69,2.32,d-.08,gruen,6)
  box(x,3,z,w-.12,.18,d,steel,7)
  for(const a of [-1,1]){
   for(let i=-4;i<=4;i++)box(x+a*2,1.84,z+i*.64,.5,1.88,.25,slate,6)
   for(const i of [-1,0,1]){
    const u=x+a*1.32
    cyl(u,3.3,z+i*1.5,.26,.51,.26,paper,6)
    cyl(u,3.39,z+i*1.5,.47,.14,.47,charcoal,7)
   }
   sign('20 kV',x,1.98,z+a*d/2,1.52,.61,a>0?0:P,black,gelb,0,0,46)
  }
 }else if(art==='kasten'){
  box(x,y,z,w,h,d,steel,6)
  for(const a of [-1,1])for(const i of [-1,1]){
   box(x+i*.99,y,z+a*d/2,1.89,h-.19,.07,slate,6)
   box(x+i*.18,y,z+a*(d/2+.06),.08,.42,.08,gelb,6)
  }
 }else if(art==='poller'){
  cyl(x,.42,z,.8,.84,.8,charcoal,7)
  cyl(x,.84,z,1,.24,1,gelb,6)
 }else if(art==='kranbein'){
  box(x,y,z,w,h,d,gelb,6)
  box(x,.57,z,w+.14,1.14,d+.16,slate,7)
  for(let i=0;i<3;i++)box(x,1.46+i*.66,z,w+.05,.32,d+.05,black)
 }else if(art==='kran'){
  box(x,y,z,w,h,d,gelb,6)
  box(x,10.32,z,w,.14,d+.15,slate,7)
  box(x-4.43,10.83,z,4,1.05,d,rost,6)
  for(const a of [-1,1]){
   wire(x+a*5,7.4,z,x+a*3,9.25,z,.32,gelb,'beam')
   cyl(x+a*2.3,10.65,z,.64,d,.64,steel,6,R)
  }
 }else return false
 return true
}
