import {daempferStufe} from '../werkstatt-33.js'
// Nahaufnahme des Schusses und Handgriffe. Der Raum kommt erst im Mischer
// hinzu. Pro Modell entstehen die Puffer beim ersten Zugriff, auch offline.
import {arsenal100} from '../arsenal100-profile.js'

// Körper, Mündung, Gehäuseresonanz (Hz), Ausklang, Rücklauf und
// Anschlag am Schaft bzw. der Griffschale (ms).
// Handrepetierer erhalten den Rücklauf ausschliesslich über ihre Zeitmarken.
const stimmen={
 steinwaechter:[98,1834,497,308,28,46],gletscher:[145,2409,749,276,0,25],
 metalstorm:[129,3491,884,205,33,22],alpenblick:[476,1643,475,361,0,19],
 gotthard:[54,3934,537,744,0,41],murmeltier:[172,2567,816,542,0,25],
 chronos:[141,3375,1103,233,41,22],gaemse:[131,1759,709,409,0,33],
 javelin:[51,1261,235,1055,0,57],intervention:[47,1944,301,1041,0,43],
 tomahawk:[107,2227,662,282,63,31],billard:[81,1329,393,391,0,26],
 hornisse:[255,2974,1199,361,0,32],m2:[58,1514,328,409,86,53],
 luchs:[211,2491,867,363,0,22],nitro:[44,1275,204,1020,0,51],
 rsh12:[62,1689,401,651,0,35],judge:[111,2063,514,398,0,31],
 alien:[172,3705,1057,166,33,14],axe:[84,1543,359,478,0,43],
 af2011:[94,2650,524,373,64,29],snake:[117,2884,670,267,49,21],
 corner:[132,2843,1142,244,48,28],compound:[164,1912,812,395,0,34],
 tvrocket:[48,1413,291,922,0,58],sticky:[72,952,487,328,0,41],
 throwing:[288,2782,1091,228,0,12],blade:[178,3077,1853,272,0,20],
 saw:[87,1091,307,176,0,14],mortar:[54,872,211,764,0,65],
 cop357:[148,3686,1252,287,0,13],martini:[56,1529,328,821,0,59],
 tkb059:[89,2097,533,462,64,31],lemat:[84,1824,469,531,0,36],
 gyrojet:[181,4152,1171,544,0,14],gm94:[59,947,243,531,0,54],
 fg42:[86,2301,547,342,59,29],ash12:[54,1385,294,459,78,49],
 piat:[62,841,376,781,0,54],calico:[163,3527,959,176,42,18],
 f2000:[129,2892,644,209,54,27],neostead:[91,1816,396,420,0,29],
 w1887:[63,1452,306,505,0,47],hs10:[108,2140,521,317,66,21],benelli:[78,1917,416,406,78,40],
 w1897:[71,1590,331,463,0,33],striker:[68,1376,278,383,0,19],shockwave:[98,2421,481,329,0,27],
 six12:[82,1728,387,369,0,50],
 p08:[139,3372,987,214,0,26],saa:[101,1977,634,408,0,24],m1911:[112,2358,596,283,67,25],
 vp9:[183,1190,708,153,0,20],m92:[151,3154,856,199,51,51],rhino:[93,2153,685,373,0,36],
 p210:[157,2879,794,239,56,28],
 ppsh:[147,3458,835,149,39,30],thompson:[104,1825,394,236,58,18],mp40:[122,2485,560,245,79,28],
 mac10:[160,3597,946,145,30,24],vz61:[188,4044,1168,158,46,51],
 garand:[75,1807,434,472,85,19],fal:[83,1895,406,418,74,48],an94:[121,2663,657,234,31,47],
 stg44:[92,1717,398,353,67,22],wa2000:[76,1494,379,541,114,42],mosin:[65,1626,348,631,0,50],
 g3:[80,2012,494,384,82,40],sg553:[118,2769,691,279,52,42],
 mg34:[96,2416,587,211,45,16],m1919:[69,1533,316,392,81,18],lewis:[87,1962,369,354,74,32],
 chauchat:[72,1296,302,487,159,43],m95:[48,1228,209,982,0,28],bren:[85,1880,381,337,62,44],
 dp27:[77,1655,334,335,77,36],m1918:[79,1845,359,369,84,22],mag58:[74,1731,368,311,59,31],
 rpd:[94,2253,462,285,63,47]
}
const hz=32000
// Abklingende Schwingungen per Differenzengleichung. Kein Sinus im Sample-Loop.
export function schwingung(x,ab,f,pegel,dauer){
 const r=Math.exp(-1/(hz*dauer)),a=2*r*Math.cos(2*Math.PI*f/hz),b=-r*r
 let y=0,z=-pegel*Math.sin(2*Math.PI*f/hz)/r
 const ende=Math.min(x.length,Math.ceil((ab+6*dauer)*hz))
 for(let j=Math.round(ab*hz);j<ende;j++){
  const v=a*y+b*z
  x[j]+=v;z=y;y=v
 }
}
export function stoss(x,ab,seed,pegel,dauer,tiefpass,anstieg=0){
 const r=Math.exp(-1/(hz*dauer)),ende=Math.min(x.length,Math.ceil((ab+6*dauer)*hz))
 const start=Math.round(ab*hz),attack=anstieg?1/(hz*anstieg):0
 let tief=0
 for(let j=start;j<ende;j++){
  seed=Math.imul(seed,1664525)+1013904223>>>0
  tief+=tiefpass*(seed/2147483648-1-tief)
  x[j]+=tief*pegel*(attack?Math.min(1,(j-start)*attack):1)
  pegel*=r
 }
}
export function puffer(ctx,clips,key,dauer,render){
 const b=ctx.createBuffer(1,Math.round(hz*dauer),hz),x=b.getChannelData(0)
 render(x)
 for(let j=0;j<x.length;j++)x[j]=.88*Math.tanh(x[j])*Math.min(1,j/5,(x.length-1-j)/160)
 clips.set(key,b)
}
function schuss(x,id,nummer,leise,schrotlauf=false,paar=false){
 const [bass,hell,f,ms,ruecklauf,anschlag]=stimmen[id]
 // Der tiefe Gehäuseanteil bleibt konstant. Abbrand und Austritt
 // variieren bei jedem Anschlag, auch bei kurzen Feuerstössen.
 const kern=hell*1789+(leise?77:0),seed=kern+nummer*113,v=[1,.982,1.019,.993][nummer]
 // Federgerät und Raketenpistole haben keinen konventionellen Mündungsknall.
 // Eigene Geräusche für Sehne, Klingen, Zweitaktmotor und Raketenstrahl.
 if(id==='alpenblick'){
  for(const t of [0,.088]){
   schwingung(x,t,1180*v,.48,.046);schwingung(x,t+.01,1770*v,.28,.03)
   stoss(x,t,seed,.3,.017,.63)
  }
  return
 }
 if(id==='gletscher'){
  stoss(x,0,seed,2.6,.083,.55,.008)
  stoss(x,.023,seed+3,2.3,.052,.072)
  schwingung(x,.01,bass*v,.73,.039)
  return
 }
 if(id==='metalstorm'){
  stoss(x,0,seed,3.1,.026,.92)
  schwingung(x,0,bass*v,1.54,.045)
  schwingung(x,.003,hell*v,.43,.024)
  stoss(x,.016,seed+1,1.56,.056,.15)
  return
 }
 if(id==='gotthard'){
  stoss(x,0,seed,3.64,.036,.84)
  stoss(x,.023,seed+11,3.75,.157,.079,.011)
  schwingung(x,.001,bass*v,1.38,.124)
  for(let j=0;j<7;j++)schwingung(x,.009*j,(1732-j*196)*v,.45-j*.044,.064)
  return
 }
 if(id==='murmeltier'){
  stoss(x,.012,seed,2.1,.046,.18)
  schwingung(x,.025,88*v,.94,.093)
  for(let i=0;i<9;i++){
   stoss(x,.13+i*.034,seed+i*3,.84,.015,.38)
   schwingung(x,.125+i*.034,(150+i*10)*v,.36,.046)
  }
  return
 }
 if(id==='hornisse'){
  stoss(x,0,seed,.68,.015,.67)
  for(let i=0;i<8;i++){
   const t=i*.033
   schwingung(x,t,(125+i*22)*v,.4,.022)
   stoss(x,t,seed+i,.7,.032,.19,.009)
  }
  return
 }
 if(id==='gaemse'){
  stoss(x,0,seed,1.7,.044,.39)
  schwingung(x,.003,bass*v,.71,.049)
  for(let i=0;i<12;i++)schwingung(x,.023+i*.014,(1462-i*51)*v,.22,.013)
  return
 }
 if(id==='javelin'){
  stoss(x,0,seed,2.63,.039,.29)
  schwingung(x,.003,68*v,1.1,.078)
  stoss(x,.069,seed+490,4.96,.212,.18,.033)
  stoss(x,.132,seed+671,2.3,.132,.71,.067)
  schwingung(x,.082,48*v,1.4,.13)
  return
 }
 if(id==='billard'){
  stoss(x,0,seed,1.65,.025,.45)
  schwingung(x,.003,93*v,1.4,.053)
  schwingung(x,.017,211*v,.47,.034)
  stoss(x,.041,seed+118,1.4,.038,.13)
  return
 }
 if(id==='luchs'){
  // Rastklinke, Sehne und der kurze Luftzug am Bolzenschacht.
  stoss(x,0,seed,.98,.006,.87)
  for(const h of [1,2,4])schwingung(x,.002,h*bass*v,.83/h,.049)
  stoss(x,.005,seed+71,1.54,.04,.19,.008)
  schwingung(x,.025,f*v,.17,.031)
  return
 }
 if(id==='compound'){
  stoss(x,0,seed,.64,.021,.62)
  for(const h of [1,2,3,5])schwingung(x,.003,h*bass*v,.81/h,.084)
  stoss(x,.018,seed+8,.83,.045,.34,.018)
  return
 }
 if(id==='throwing'||id==='blade'){
  stoss(x,0,seed,1.28,.045,.17,.022)
  schwingung(x,.021,f*v,.24,.027)
  if(id==='blade'){
   stoss(x,.001,seed+5,.87,.017,.85)
   for(let j=0;j<5;j++)schwingung(x,.011+j*.008,(623-51*j)*v,.21,.047)
  }
  return
 }
 if(id==='saw'){
  for(let j=0;j<9;j++){
   const t=j*.0105
   stoss(x,t,seed+j,.73,.007,.32)
   schwingung(x,t,bass*v,.5,.009)
   schwingung(x,t,4*bass*v,.26,.008)
  }
  stoss(x,.005,seed,.27,.062,.93)
  return
 }
 if(id==='tvrocket'||id==='mortar'){
  schwingung(x,0,bass*v,1.4,.17)
  stoss(x,.001,seed,2.75,.085,.21)
  if(id==='tvrocket')stoss(x,.01,seed+3,2.63,.25,.58,.059)
  else schwingung(x,.034,f*v,.49,.133)
  return
 }
 if(id==='piat'){
  stoss(x,0,seed,1.8,.022,.62)
  schwingung(x,.003,132*v,1.23,.083)
  stoss(x,.024,seed+19,4.3,.085,.076,.009)
  for(let i=0;i<8;i++)schwingung(x,.006+i*.008,(363-19*i)*v,.29-i*.024,.091)
  stoss(x,.094,kern,1.04,.032,.39)
  return
 }
 if(id==='gyrojet'){
  stoss(x,0,seed,.95,.006,.87)
  schwingung(x,.001,932*v,.47,.017)
  stoss(x,.004,seed+43,1.81,.088,.58,.032)
  for(let i=0;i<10;i++)schwingung(x,.009+i*.02,(412+i*101)*v,.19-i*.016,.024)
  return
 }
 const flinte=schrotlauf||arsenal100[id].gun.pellets>1&&id!=='tkb059'
 const kraft=leise?.37:1,t=ms*.000159*(leise?.76:1)
 // Sehr kurze Druckspitze, tiefer werdender Impuls und turbulenter Ausklang.
 stoss(x,0,seed,leise?.48:1.36,.006,leise?.42:.97)
 stoss(x,.001,seed+410,2.4*kraft,t*.74,.36)
 stoss(x,.002,kern+307,3.3*kraft,t*1.22,.068)
 schwingung(x,0,hell*v,.44*kraft,.008)
 schwingung(x,.001,2.65*bass*v,.65*kraft,.008)
 schwingung(x,.004,bass,.91*kraft,t*.94)
 schwingung(x,.007,bass*1.59*v,.29*kraft,t*.72)
 if(flinte){
  // Nur der zweite Knall wird mitgedämpft. Die Feder der 10B bleibt hörbar.
  stoss(x,.008,kern+803,1.25*kraft,.024,.68)
  schwingung(x,.028,bass*1.26,.56*kraft,.027)
 }
 if(schrotlauf||id==='gm94'){
  schwingung(x,.008,schrotlauf?62:74,.87,.067)
  stoss(x,.015,seed+71,3.9,.061,.082)
 }
 if(paar||id==='af2011'){
  const ab=id==='nitro'?.016:id==='snake'?.006:.009
  stoss(x,ab,seed+922,2.13*kraft,.017,.67)
  schwingung(x,ab,bass*1.12*v,.89*kraft,t)
  schwingung(x,ab+.002,hell*.81*v,.47*kraft,.012)
 }
 if(['nitro','rsh12','m2','intervention'].includes(id)){
  stoss(x,.018,seed+3007,3.95*kraft,t,.043,.008)
  schwingung(x,.023,bass*.78*v,.62*kraft,t*.8)
 }
 // Der Anschlag des kurzen Verschlusses, der schwere Trommelrahmen
 // und der zweite Lauf bekommen jeweils einen eigenen Resonanzverlauf.
 if(id==='tomahawk'){
  schwingung(x,.019,862*v,.61,.027)
  stoss(x,.028,kern+85,.7,.008,.66)
 }else if(id==='rsh12'){
  schwingung(x,.014,307*v,1.04,.051)
  schwingung(x,.038,611*v,.56,.027)
 }else if(id==='nitro'){
  schwingung(x,.022,112*v,1.14*kraft,.078)
  schwingung(x,.039,198*v,.79*kraft,.057)
 }
 if(id==='tkb059'){
  for(const t of [.003,.007]){
   stoss(x,t,seed+Math.round(1e4*t),1.56,.017,.77)
   schwingung(x,t,194*v,.42,.046)
  }
 }
 if(id==='hs10'){
  // Kurzes, hohles Gehäuse mit deutlich hörbarer Verschlussfeder.
  schwingung(x,.036,702,.46,.022)
  stoss(x,.071,kern+12,.85,.013,.67)
 }
 if(id==='fal')schwingung(x,.059,262,.47,.021)
 if(id==='m95'){
  stoss(x,.049,seed+82,3.9*kraft,.121,.045,.011)
  schwingung(x,.052,92*v,.51*kraft,.071)
 }
 // Bei beweglichem System folgt ein kurzer zweiter Impuls. Eigene Marken
 // (z. B. das Kniegelenk der P08) dürfen hier nicht noch einmal erklingen.
 schwingung(x,.012,f,.33,.018)
 schwingung(x,.019,f*.41,.29,.036)
 stoss(x,anschlag*.001,kern+291,.97*kraft,.017,.3)
 if(ruecklauf){
  const ab=.001*ruecklauf*v
  stoss(x,ab,kern+63,.85,.007,.6)
  schwingung(x,ab,f*.86,.32,.017)
  schwingung(x,ab+.007,f*2.19,.18,.011)
 }
}

// Kontakte mit zwei Auflagepunkten. Tonhöhen relativ zum Gehäuse,
// Abstand der Anschläge in ms und Pegel im Mischer.
const kontakt={
 ventil:[.57,1.6,147,.52],string:[1.7,1.3,60,.41],markieren:[1.4,1.9,28,.34],erfasst:[1.1,1.5,53,.49],prall:[1.7,2.1,16,.51],
 winde:[.84,.63,93,.61],loesen:[.85,1.15,31,.52],haken:[1.41,1.25,42,.52],
 wurf:[1.2,.44,74,.67],parade:[1.57,2.48,21,.78],bergen:[.78,.97,38,.47],
 aufstellen:[.57,.81,85,.76],abbauen:[.87,.69,82,.64],swing:[.71,.37,45,.62],
 grip:[.66,.42,26,.35],tick:[2.5,1.9,13,.37],unlatch:[1.64,.87,22,.53],
 lock:[.79,1.4,19,.66],out:[1.06,.57,53,.49],insert:[.74,1.22,45,.54],
 boltBack:[.92,1.36,38,.63],boltForward:[1.16,.78,26,.69],
 boltLift:[1.63,1.21,18,.48],boltClose:[1.27,.81,24,.56],
 shell:[2.35,1.09,38,.59],eject:[2.07,3.13,22,.51],index:[1.51,.82,41,.45],
 cock:[1.38,2.09,77,.53],lever:[.79,1.32,103,.74],pumpBack:[1.18,.61,91,.67],
 pumpForward:[.92,1.49,71,.73],lid:[.84,1.14,57,.57],belt:[1.32,.96,52,.56],
 link:[1.63,1.16,12,.31],mode:[1.84,2.33,19,.38],dry:[1.41,.62,16,.46],
 suppressor:[1.55,.9,74,.47],ping:[0,0,0,.79]
}
const alias={senken:'grip',anlegen:'grip',switch:'grip',open:'unlatch',latch:'lock',
 click:'tick',spring:'boltBack',slide:'boltForward',pump:'pumpBack'}
function handgriff(x,id,art){
 const [,hell,f]=stimmen[id],typ=arsenal100[id].art
 if(art==='ventil'){
  stoss(x,.001,8993,1,.17,.62,.014)
  schwingung(x,.014,384,.11,.05)
  return
 }
 if(art==='markieren'||art==='erfasst'){
  const h=art==='markieren'?1284:869
  schwingung(x,.001,h,.44,.024)
  schwingung(x,.041,h*1.36,.31,.031)
  return
 }
 if(art==='wurf'||art==='swing'){
  stoss(x,0,hell+28,3.84,.043,.115,.035)
  stoss(x,.029,hell+81,1.04,.022,.49,.016)
  return
 }
 if(art==='ping'){
  // Der ausgeworfene Federstahlclip der M1 klingt länger als der Verschluss.
  stoss(x,0,4721,.82,.004,.92)
  schwingung(x,0,1120,.32,.039)
  schwingung(x,.002,2381,.63,.146)
  schwingung(x,.003,2402,.32,.101)
  schwingung(x,.005,4107,.39,.085)
  schwingung(x,.001,6260,.18,.038)
  return
 }
 const [oben,unten,ms]=kontakt[art],ab=ms*.001
 const weich=art==='grip',rund=art==='insert'&&['pan','cassette','cylinder'].includes(typ)
 function rastung(start,faktor,kraft){
  const ton=f*faktor
  stoss(x,start,hell*ms+Math.round(start*hz),kraft,.006,weich?.18:.79)
  schwingung(x,start,ton,.53*kraft,weich?.012:.019)
  schwingung(x,start+.001,ton*2.29,(weich?.12:.33)*kraft,.01)
 }
 rastung(0,oben,1)
 rastung(ab,unten,.76)
 if(art==='winde'){
  for(let j=0;j<8;j++)rastung(.01+j*.021,.47+j*.12,.53)
  stoss(x,.011,hell*41,1.2,.068,.18,.02)
 }else if(art==='parade'||art==='prall'){
  schwingung(x,.003,art==='parade'?1764:977,.59,.046)
  schwingung(x,.004,art==='parade'?2328:1146,.32,.036)
 }else if(art==='aufstellen'||art==='abbauen'){
  stoss(x,.005,hell*32,3.7,.033,.13)
  schwingung(x,.086,117,.84,.032)
  rastung(.12,.75,.81)
 }else if(id==='luchs'&&(art==='pumpBack'||art==='boltBack'||art==='lever')){
  for(let j=0;j<5;j++)rastung(.011+j*.014,1.12+j*.12,.42)
  stoss(x,.004,hell*113,1.2,.036,.31,.021)
 }else if(id==='nitro'&&(art==='unlatch'||art==='lock')){
  schwingung(x,.009,172,.86,.047)
  rastung(.037,1.21,.69)
 }else if(id==='af2011'&&(art==='insert'||art==='out')){
  rastung(ab+.013,1.29,.7)
 }else if(id==='calico'&&(art==='out'||art==='insert')){
  for(let j=0;j<5;j++)rastung(.011+j*.011,1+j*.19,.28)
 }else if(id==='piat'&&art==='unlatch'){
  for(let j=0;j<5;j++)rastung(.015+j*.024,.78+j*.09,.55)
 }else if(id==='martini'&&art==='lock'){
  schwingung(x,.018,218,.83,.023)
  rastung(.041,1.57,.41)
 }else if(art==='lever'||art==='pumpBack'||art==='pumpForward'){
  // Luftzug des Bügels bzw. Reiben des Vorderschafts auf dem Magazinrohr.
  stoss(x,.006,hell*899,1.9,ab*.69,art==='lever'?.13:.41,ab*.45)
  rastung(ab*.57,1.85,.54)
 }else if(art==='cock'||art==='index'||art==='belt'){
  rastung(ab*.43,2.5,.49)
  if(art==='belt')for(let i=1;i<4;i++)rastung(ab+i*.026,1.77-i*.12,.71-i*.1)
 }else if(rund||art==='lid'){
  schwingung(x,ab,f*.54,.67,.039)
  rastung(ab+.023,.88,.51)
 }else if(id==='p08'&&(art==='boltBack'||art==='boltForward')){
  rastung(.011,1.9,.77)
 }else if(id==='g3'&&art==='boltForward'){
  stoss(x,0,9241,1.59,.014,.58)
  schwingung(x,.015,184,.68,.022)
 }else if(['insert','out','boltBack','boltForward','suppressor'].includes(art)){
  stoss(x,.003,f*629,1.38,.033,.31,.016)
 }
}

export function ladeKlang100(ctx,clips,id){
 if(!Object.hasOwn(stimmen,id)||clips.has('frame_'+id))return
 puffer(ctx,clips,'frame_'+id,.145,x=>handgriff(x,id,'grip'))
 if(id==='gotthard'||id==='murmeltier')puffer(ctx,clips,'motor_'+id,.5,x=>{
  for(let j=0;j<x.length;j++){
   const t=2*Math.PI*j/hz
   x[j]=id==='gotthard'?.25*Math.sin(186*t+.62*Math.sin(t*8))+.11*Math.sin(t*556)+.07*Math.sin(t*924):
    .28*Math.sin(76*t)+.14*Math.sin(232*t+Math.sin(t*16))
  }
  if(id==='murmeltier')for(let j=0;j<10;j++)stoss(x,j*.05,991+j,.58,.024,.17,.007)
 })
 if(id==='hornisse')puffer(ctx,clips,'flug136',.5,x=>{
  for(let j=0;j<x.length;j++){
   const t=2*Math.PI*j/hz
   x[j]=.17*Math.sin(232*t+1.2*Math.sin(t*8))+.09*Math.sin(466*t)+.081*Math.sin(710*t+Math.sin(t*14))
  }
  for(let j=0;j<10;j++)stoss(x,j*.05,2191+j,.58,.039,.14,.012)
 })
 if(id==='saw')puffer(ctx,clips,'sawIdle',.265,x=>{
  for(let j=0;j<13;j++){
   const t=j*.019
   schwingung(x,t,53+2*Math.sin(j),.57,.016)
   schwingung(x,t,159,.18,.009)
   stoss(x,t,1789+j,.29,.011,.26)
  }
 })
 const leise=arsenal100[id].mund.includes('suppressor')||Object.hasOwn(daempferStufe,id)
 for(let k=0;k<4;k++){
  const dauer=.001*stimmen[id][3]
  puffer(ctx,clips,id+k,dauer,x=>schuss(x,id,k,false))
  if(id==='judge')puffer(ctx,clips,id+'Buck'+k,dauer,x=>schuss(x,id,k,false,true))
  if(id==='nitro'||id==='snake'){
   puffer(ctx,clips,id+'Both'+k,dauer,x=>schuss(x,id,k,false,false,true))
   if(leise)puffer(ctx,clips,id+'BothQuiet'+k,dauer*.81,x=>schuss(x,id,k,true,false,true))
  }
  if(id==='lemat')puffer(ctx,clips,'lematSchrot'+k,dauer,x=>schuss(x,id,k,false,true))
  if(leise)puffer(ctx,clips,id+'Quiet'+k,dauer*.81,x=>schuss(x,id,k,true))
 }
}
export function griff100(ctx,clips,e){
 const {id,action,inspection,empty}=e
 if(!Object.hasOwn(stimmen,id))return null
 const art=action==='belt'&&!inspection&&empty===undefined?'link':alias[action]??action
 if(!Object.hasOwn(kontakt,art)||art==='ping'&&id!=='garand')return null
 ladeKlang100(ctx,clips,id)
 const clip=art==='grip'?'frame_'+id:id+'_'+art
 if(!clips.has(clip))puffer(ctx,clips,clip,art==='ping'?.746:.151+kontakt[art][2]*.001,x=>handgriff(x,id,art))
 const pegel=action==='senken'?.17:action==='anlegen'?.24:kontakt[art][3]
 return {clip,pegel:pegel*(inspection?.78:1)}
}
