// Westen tragen die Farben der jeweiligen Abteilung. Silhouette und Werkzeug
// bleiben aus beiden Richtungen erkennbar, auch ohne das Rot der Armbinde.
const black=0x141619,grey=0x92918b,cream=0xfff5d3,red=0xcd2826,brass=0xe0ad54,cyan=0x38c0b1,wood=0x95512d
const R=Math.PI/2
export const uniforms={
 pistol:0x3e4448,mp:0x36393a,compact:0x62554c,revolver:0x63503c,pump:0x504443,double:0x764239,
 lmg:0x354644,lever:0x405451,carbine:0x415264,rifle:0x535966
}
export function wear(shape,body,head,limbs,id){
 const stripe=id==='pump'||id==='double'?red:id==='pistol'?brass:id==='lever'||id==='lmg'?cyan:cream
 for(const {side,arm} of limbs){
  shape(arm,stripe,0,-.135,-.002,.219,.021,.242,2)
  if(['pump','double','lmg'].includes(id))shape(arm,black,side*.028,-.008,0,.259,.156,.263,3)
 }
 if(id==='pistol'){
  shape(head,brass,0,.245,.133,.182,.145,.071)
  shape(head,black,0,.256,.178,.142,.132,.16,2,R)
  shape(head,cream,0,.256,.261,.104,.018,.104,2,R)
  for(const side of [-1,1])shape(body,brass,.193*side,.384,.184,.043,.508,.045,0,0,0,-side*.18)
  shape(body,cream,0,.221,.201,.487,.039,.044)
 }else if(id==='compact'){
  for(const side of [-1,1])shape(head,black,side*.211,.012,-.004,.146,.081,.146,2,0,0,R)
  shape(head,grey,-.114,-.069,.151,.036,.035,.275,0,0,.54)
  shape(head,black,-.047,-.073,.272,.11,.043,.044)
 }else if(id==='mp'||id==='carbine'){
  shape(body,black,0,.341,.212,.425,.366,.076)
  for(let i=-1;i<=1;i++){
   shape(body,grey,i*.121,.312,.268,.092,.264,.065,0,-.085)
   shape(body,black,i*.121,.348,.284,.103,.141,.036)
  }
  if(id==='carbine'){
   shape(head,black,0,.204,0,.513,.227,.455,1)
   shape(head,cyan,0,.154,.214,.283,.036,.068)
   shape(body,cream,0,.445,-.182,.4,.107,.094)
  }
 }else if(id==='revolver'){
  shape(head,black,0,.266,-.036,.392,.279,.373,2)
  shape(head,brass,0,.22,-.032,.408,.064,.386,2)
  for(let i=-1;i<=1;i++)shape(body,brass,.163,.466+i*.046,.215,.106,.018,.026,0,0,0,.2)
 }else if(id==='pump'||id==='double'){
  const double=id==='double'
  shape(head,black,0,.188,-.042,.456,double?.324:.257,.421,1)
  if(double){
   shape(head,grey,0,-.121,.216,.308,.124,.071)
   for(const side of [-1,1])shape(head,black,.129*side,-.114,.267,.103,.09,.104,2,R)
   shape(body,black,0,.523,0,.626,.228,.519,2)
  }
  for(let i=0;i<(double?5:8);i++){
   const x=(double?i-2:i-3.5)*.055
   shape(body,red,x,.319+x*.862,.251,.049,.145,.052,2,0,0,.479)
   shape(body,brass,x-.034,.384+x*.862,.251,.05,.041,.053,2,0,0,.479)
  }
 }else if(id==='lmg'){
  shape(body,black,0,.345,-.242,.53,.65,.246)
  shape(body,grey,0,.507,-.368,.456,.048,.021)
  shape(body,black,0,.34,.196,.561,.494,.132)
  for(let i=0;i<11;i++){
   const a=i*.104
   shape(body,brass,.214-.467*a,.532-.546*a+.131*a*a,.276,.042,.119,.042,2,0,0,.63)
  }
  shape(head,black,0,.155,-.029,.51,.34,.453,1)
  shape(head,cyan,0,.18,.074,.51,.045,.331,2)
 }else if(id==='lever'){
  shape(head,black,0,.154,-.017,.664,.042,.572,2,0,0,-.111)
  shape(head,brass,0,.193,-.017,.424,.048,.405,2,0,0,-.111)
  shape(body,cyan,0,.542,.046,.536,.166,.427,2)
  shape(body,cyan,-.11,.367,.261,.126,.309,.068,0,0,0,-.214)
 }else if(id==='rifle'){
  shape(body,grey,0,.536,-.041,.671,.243,.49,3)
  shape(body,cream,.207,.43,.169,.067,.288,.109)
  for(let i=-2;i<=2;i++)shape(body,i%2?black:grey,i*.108,.277,-.255,.119,.58-.031*i,.074,0,.077)
 }else if(!id){
  shape(body,red,0,.303,.206,.342,.327,.086)
  shape(body,cream,0,.34,.258,.236,.046,.019)
  shape(body,cream,0,.269,.258,.163,.046,.019)
 }
}

// Gemeinsame Geometrie für Dienstwaffe und Bodenmodell. Im Handraum zeigt
// die Mündung nach −Y. Das bewegliche Teil hängt am eigenen Drehpunkt.
export function hardware(shape,o,mag,id){
 const compact=id==='compact',revolver=id==='revolver',pistol=id==='pistol'||compact
 const long=!pistol&&!revolver
 const front=({pistol:.208,compact:.164,revolver:.296,mp:.385,pump:.616,double:.538,
  rifle:.768,carbine:.542,lever:.617,lmg:.692,nail:.324,paint:.47})[id]||.433
 const walnut=['rifle','revolver','pump','double','lever'].includes(id)
 const tint=walnut?wood:compact?black:grey,receiver=id==='lmg'?.135:.095
 shape(o,black,0,-.048,.075,receiver,long?.318:.182,.102)
 shape(o,tint,0,-.053,.117,receiver*.894,long?.292:.153,.053)
 shape(o,black,0,0,-.029,.055,.068,.174,0,-.203)
 shape(o,tint,0,.025,-.043,.059,.039,.143,0,-.203)
 shape(o,brass,0,-.06,.042,.018,.027,.055,0,-.32)
 shape(o,black,0,-.064,.018,.036,.101,.019)
 if(pistol){
  shape(o,compact?black:grey,0,-.054,.103,.078,compact?.206:.262,.066)
  shape(o,black,0,-front+.059,.143,.021,.019,.027)
  shape(o,compact?cyan:cream,-.041,-.061,.11,.008,.069,.009)
  shape(mag,black,0,.134,-.026,.049,.064,.162,0,-.12)
  shape(mag,grey,0,.144,-.088,.054,.066,.026)
 }else if(revolver){
  shape(o,black,0,-.134,.053,.057,.245,.042)
  shape(mag,grey,0,.044,.123,.119,.118,.119,2)
  for(let i=0;i<6;i++)shape(mag,brass,.041*Math.cos(i*1.047),.105,.123+.041*Math.sin(i*1.047),.023,.015,.023,2)
  shape(o,black,0,.076,.139,.036,.057,.022,0,.36)
 }else{
  shape(o,tint,0,.177,.058,.072,.297,.083,0,-.118)
  shape(o,black,0,.335,.023,.081,.031,.143)
  if(id==='mp'){
   shape(mag,black,0,.036,-.032,.068,.094,.226,0,-.078)
   shape(mag,grey,0,.039,-.147,.08,.101,.027,0,-.078)
   for(const side of [-1,1])shape(mag,grey,side*.034,.041,-.042,.007,.015,.118,0,-.078)
   shape(o,black,0,-.237,.068,.088,.149,.091)
   shape(o,grey,0,-.334,.093,.096,.081,.111,2)
  }else if(id==='lever'){
   for(let j=0;j<9;j++)shape(mag,brass,0,.138+.084*Math.cos(j*.698),.035+.092*Math.sin(j*.698),.022,.068,.017,0,-j*.698)
   shape(o,wood,0,-.296,.066,.083,.232,.081)
   shape(o,black,0,-.392,.035,.046,.469,.046,2)
  }else if(id==='pump'){
   shape(o,grey,0,-.351,.045,.054,.475,.054,2)
   shape(mag,wood,0,-.203,.081,.096,.239,.098,2)
   for(let j=0;j<6;j++)shape(mag,black,0,-.119-.034*j,.081,.101,.009,.101,2)
  }else if(id==='double'){
   shape(o,brass,0,-.131,.082,.134,.065,.101)
   shape(mag,wood,0,-.18,.108,.116,.183,.063)
   for(const side of [-1,1]){
    shape(mag,black,side*.035,-.207,.145,.069,.418,.069,2)
    shape(mag,grey,side*.035,-.409,.145,.071,.021,.071,2)
    shape(mag,black,side*.035,-.421,.145,.052,.009,.052,2)
   }
  }else if(id==='lmg'){
   shape(o,black,0,-.327,.089,.113,.297,.11)
   shape(o,grey,0,-.499,.092,.079,.107,.079,2)
   shape(mag,0x47645a,0,.008,-.025,.191,.22,.187)
   for(let i=0;i<6;i++)shape(mag,brass,-.045-i*.016,.047,.182-i*.017,.024,.149,.024,2)
   for(const side of [-1,1])shape(o,grey,.056*side,-.497,.029,.025,.232,.023,0,.046,0,-side*.109)
  }else if(id==='paint'){
   shape(o,cyan,0,-.242,.094,.147,.243,.147,2)
   shape(o,black,0,-.314,.099,.157,.031,.157,2)
   shape(o,grey,0,-.068,.218,.056,.062,.194)
   shape(o,cyan,0,-.051,.309,.14,.283,.126,1)
   shape(o,black,0,.054,.316,.141,.052,.131,2)
  }else if(id==='nail'){
   shape(o,brass,0,-.114,.102,.128,.296,.161)
   shape(o,black,0,-.238,.037,.088,.055,.14)
   shape(o,grey,0,-.095,-.058,.067,.264,.089,0,-.497)
   shape(o,black,0,.207,.038,.095,.248,.091,2)
  }else{
   shape(o,walnut?wood:black,0,-.282,.066,.077,.236,.077)
   shape(mag,black,0,0,.011,.069,.093,id==='rifle'?.115:.217,0,-.114)
   shape(mag,grey,0,.009,id==='rifle'?-.042:-.089,.074,.094,.023)
   if(id==='rifle'){
    shape(o,black,0,-.042,.205,.072,.309,.072,2)
    for(const j of [-1,1])shape(o,black,0,-.042+j*.114,.205,.101,.091,.101,2)
    shape(o,red,0,-.204,.205,.076,.012,.076,2)
    shape(o,grey,.086,.026,.138,.116,.021,.022)
   }else{
    shape(o,black,0,-.022,.172,.076,.117,.089)
    for(let i=0;i<5;i++)shape(o,grey,0,-.22-i*.027,.097,.079,.015,.092)
   }
  }
 }
 if(id!=='double'){
  shape(o,black,0,-(front+.1)/2,.096,.052,front-.1,.052,2)
  shape(o,grey,0,-front+.018,.096,.063,.052,.063,2)
  shape(o,black,0,-front-.01,.096,.041,.012,.041,2)
 }
 return front
}
