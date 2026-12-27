// Stoff im Druckschatten, helle Kanten für Beschläge und wenig Signalrot.
// Die unteren Stofflagen bleiben auch unter abgeworfenen Platten vollständig.
const black=0x141619,grey=0x92918b,cream=0xfff5d3,red=0xcd2826,brass=0xe0ad54,cyan=0x38c0b1,wood=0x95512d
const R=Math.PI/2
const cloth=0x595e4a,web=0x77765a,trim=0x414538,pack=0x343932,rubber=0x25272a,steel=0xa2a296
export const uniforms={
 uzi:0x40585a,akm:0x6b6041,sg550:0x657252,
 pistol:0x626a55,mp:0x46534b,compact:0x58604e,revolver:0x6b604b,pump:0x494e46,double:0x5b5140,
 lmg:0x4b5444,lever:0x6c6e51,carbine:0x525f5c,rifle:0x5b6452,shield:0x4c5452,melee:0x645d50,boss:0x454942
}
// Einfache Schnittteile zuerst. Ziernähte, Riemen und einzelne Finger
// schliessen später am selben Gelenk an, so genügt fern ein kürzerer DrawRange.
export function fatigues(shape,body,limbs,suit,l){
 shape(body,suit,0,.284,-.008,.61*l,.55,.38,6)
 shape(body,trim,0,-.04,-.026,.546*l,.266,.379,6)
 shape(body,rubber,0,.052,-.01,.544*l,.087,.398,5)
 shape(body,0x6c6e60,0,.052,.201,.109,.068,.022)
 shape(body,pack,0,.332,-.166,.445*l,.462,.13)
 shape(body,pack,0,.327,.155,.483*l,.427,.114)
 shape(body,0x484d40,0,.333,.207,.419*l,.4,.046)
 shape(body,0x363b32,0,.503,-.023,.391,.119,.337,5)
 for(const {side:s,leg,knee,fuss,arm,elbow,wrist} of limbs){
  // Stehkragen, Schulterbrücke und aufgesetzte Gürteltaschen.
  shape(body,suit,s*.119,.551,.018,.088,.115,.211,0,.246,-s*.36,-s*.41)
  shape(body,trim,s*.196*l,.5,-.007,.087,.156,.362,0,.081,0,-s*.164)
  shape(body,web,s*.168*l,.455,.193,.068,.281,.074,0,-.203,0,-s*.23)
  shape(body,cloth,s*.213*l,.073,.138,.106,.168,.137,0,0,s*.46)
  shape(body,pack,s*.222*l,.122,.16,.114,.068,.128,0,0,s*.46)
  shape(leg,suit,0,-.18,0,.25,.473,.299,5)
  shape(leg,trim,s*.102,-.169,-.027,.085,.17,.175,0,-.095)
  shape(knee,suit,0,-.137,-.009,.206,.366,.236,5)
  shape(knee,pack,0,-.013,.086,.18,.196,.084,6)
  shape(knee,rubber,0,-.006,.119,.135,.138,.062,6)
  shape(knee,0x302d28,0,-.277,-.003,.209,.219,.24,5)
  shape(fuss,0x39352d,0,-.004,.049,.209,.149,.315,6,-.059)
  shape(fuss,black,0,-.072,.054,.206,.042,.315,5)
  // Feine Schulterkante statt Gelenkkugel. Ärmel überlappen die
  // Drehpunkte, sodass bei gebeugtem Arm kein Loch im Stoff aufreisst.
  shape(arm,suit,0,-.084,0,.224,.348,.259,6,0,0,-s*.095)
  shape(arm,suit,0,-.243,0,.183,.217,.216,5)
  shape(arm,trim,s*.002,-.134,0,.222,.112,.254,5,0,0,-s*.088)
  shape(arm,0xa9322b,s*.003,-.115,0,.225,.034,.259,2,0,0,-s*.088)
  shape(elbow,suit,0,-.126,-.003,.19,.354,.211,5)
  shape(elbow,pack,0,-.029,-.081,.15,.153,.086,6)
  shape(elbow,trim,0,-.235,0,.175,.072,.192,5)
  shape(wrist,rubber,0,.048,0,.154,.099,.16,5)
  shape(wrist,pack,0,-.017,-.003,.157,.151,.143,6)
  shape(wrist,trim,-s*.066,-.018,.046,.055,.099,.063,0,-.59,0,s*.36)
  shape(wrist,rubber,0,-.076,.014,.134,.066,.088,6)
 }
}
export function seams(shape,body,limbs,l){
 for(const {side:s,leg,knee,fuss,arm,elbow,wrist} of limbs){
  shape(body,rubber,s*.18*l,.47,.234,.081,.069,.035,0,0,0,-s*.23)
  shape(body,steel,s*.18*l,.47,.253,.071,.012,.011,0,0,0,-s*.23)
  for(let i=0;i<3;i++){
   shape(body,trim,s*.104*l,.373-i*.061,.231,.19*l,.029,.013)
   shape(body,cloth,s*.143*l,.345-i*.068,-.237,.151*l,.037,.019)
  }
  shape(leg,cloth,s*.128,-.121,-.025,.059,.059,.182,0,-.101,0,.06*s)
  shape(leg,web,s*.146,-.155,-.018,.027,.036,.041)
  shape(leg,trim,0,-.307,.014,.217,.038,.251,5,.157,0,-s*.135)
  shape(knee,trim,0,-.086,-.008,.213,.042,.226,5,-.067)
  for(const y of [-.017,.028])shape(knee,0x53544f,0,y,.151,.101,.009,.01)
  // Abgesetzte Ferse und Kappe teilen die Drehung des Knöchels.
  shape(fuss,rubber,0,-.054,-.061,.198,.046,.079,5)
  shape(fuss,trim,0,.013,.135,.186,.055,.113,6,-.25)
  for(let i=0;i<3;i++)shape(knee,0x605847,0,-.237-i*.033,.105,.112,.014,.022,0,.047,0,i%2?.14:-.14)
  shape(arm,0x69705f,s*.005,-.055,.002,.219,.03,.263,5,-.136,0,-s*.27)
  shape(arm,trim,0,-.218,.001,.199,.035,.206,5,.119,0,s*.28)
  shape(elbow,trim,0,-.087,.011,.191,.028,.203,5,-.143,0,-s*.136)
  shape(elbow,0x646b58,0,-.218,0,.176,.025,.19,5,.11)
  shape(wrist,trim,0,.045,.071,.128,.034,.036)
  for(let i=0;i<4;i++){
   const x=s*.035*(i-1.5),bend=.004*Math.abs(i-1)
   shape(wrist,0x484a3b,x,-.057+bend,.047,.032,.074,.062,0,-.22)
   shape(wrist,rubber,x,-.092+bend,.021,.032,.044,.069,0,-.42)
   shape(wrist,0x5d604f,x,-.038+bend,.074,.028,.028,.016,0,-.28)
  }
 }
}
function radio(shape,body,head,headset,funker){
 shape(body,black,.191,.497,.223,.116,.147,.085,0,-.13,0,-.19)
 shape(body,0x8d927c,.197,.527,.268,.086,.023,.014,0,-.13,0,-.19)
 for(let i=0;i<3;i++)shape(body,trim,.192-.004*i,.492-.015*i,.27,.063,.007,.012,0,-.13,0,-.19)
 shape(body,pack,.133,.389,-.258,.213,.297,.128)
 shape(body,rubber,.133,.509,-.265,.22,.075,.143)
 shape(body,rubber,.207,.703,-.249,.019,.397,.021,0,-.103)
 shape(body,grey,.207,.904,-.269,.026,.031,.026)
 // Die lange Stabantenne bleibt im Fernmodell am Funkgerät.
 if(funker){
  shape(body,rubber,.221,.965,-.269,.026,.151,.026,0,0,0,-.218)
  shape(body,rubber,.275,1.109,-.269,.023,.166,.023,0,0,0,-.475)
  shape(body,brass,.317,1.187,-.269,.031,.059,.031,0,0,0,-.475)
  shape(body,black,.333,1.218,-.269,.034,.022,.034,0,0,0,-.475)
 }
 if(!headset)return
 for(const s of [-1,1]){
  shape(head,rubber,s*.168,.031,.012,.024,.15,.038,0,.09,0,-s*.09)
  shape(head,black,s*.166,-.008,.001,.102,.049,.118,2,0,0,R)
  shape(head,cloth,s*.19,-.008,.001,.091,.026,.103,2,0,0,R)
 }
 shape(head,black,-.172,-.042,.104,.014,.012,.189,0,.306,.154)
 shape(head,black,-.119,-.069,.205,.091,.013,.015,0,0,-.307)
 shape(head,0x30302e,-.078,-.069,.22,.047,.026,.029,6,0,0,R)
}
export function wear(shape,body,head,limbs,id,grade){
 if(id==='compact'||grade||id==='carbine'||id==='boss')radio(shape,body,head,id!=='carbine'||!!grade,id==='compact')
 if(id==='uzi'){
  // Enger Kopfschutz und vier schmale Taschen über dem Gurt.
  for(const s of [-1,1])shape(head,0x254348,s*.169,.008,.009,.149,.055,.157,2,0,0,R)
  for(const u of [-.129,-.043,.043,.129]){
   shape(body,black,u,.238,.263,.071,.224,.057)
   shape(body,0x3b5351,u,.204,.276,.075,.16,.064)
   shape(body,steel,u,.29,.309,.032,.016,.008)
  }
 }else if(id==='akm'){
  shape(body,0x66563a,0,.319,-.294,.506,.48,.166,6)
  shape(body,pack,0,.532,-.301,.609,.177,.177,2,0,0,R)
  for(const {arm,side:s} of limbs){
   shape(arm,0x625438,s*.027,-.059,.014,.254,.203,.291,6,0,0,-s*.19)
   shape(body,0x806942,.114*s,.281,.249,.196,.239,.1,0,0,0,-s*.14)
   shape(body,0x53462e,.124*s,.359,.3,.199,.068,.036,0,0,0,-s*.14)
   shape(body,brass,.126*s,.35,.321,.029,.026,.01)
  }
 }else if(id==='sg550'){
  // Tarnkragen, Visierblende und ein Fernglas an der Brust.
  shape(head,0x565f42,0,.107,.168,.37,.033,.196,0,.142)
  shape(body,0x67754e,0,.565,-.037,.671,.144,.415,6)
  shape(body,black,0,.302,.264,.186,.062,.059)
  for(const s of [-1,1]){
   shape(body,trim,s*.136,.441,.229,.032,.306,.038,0,.079,0,-s*.528)
   shape(body,black,s*.071,.308,.291,.094,.19,.097,2)
   shape(body,web,s*.071,.257,.291,.11,.095,.111,2)
   for(let i=0;i<3;i++)shape(body,i%2?cloth:trim,s*(.26-i*.086),.446+.029*i,-.231,.111,.291,.06,0,.134,0,s*.219)
  }
 }else if(id==='pistol'){
  shape(head,black,0,.185,.147,.122,.103,.079,0,-.29)
  shape(head,0x575849,0,.204,.177,.094,.099,.099,2,R)
  shape(head,rubber,0,.204,.229,.099,.023,.099,2,R)
  shape(head,cream,0,.204,.242,.069,.009,.069,2,R)
  shape(body,0x8b8e70,.068,.452,.236,.107,.043,.022)
 }else if(id==='mp'||id==='carbine'){
  const mp=id==='mp'
  for(let i=-1;i<=1;i++){
   const x=i*(mp?.09:.125),w=mp?.077:.114,h=(mp?.14:.176)+i*.015
   shape(body,rubber,x,.226,.259,w,h+.037,.063,0,-.08)
   shape(body,cloth,x,.209,.27,w+.005,h,.073,0,-.08)
   shape(body,trim,x,.209+h*.35,.302,w+.008,.059,.034,0,-.16)
   shape(body,web,x,.219,.321,.027,.055,.012)
  }
  if(!mp)shape(body,0x77755b,-.045,.391,.263,.087,.51,.028,0,-.237,0,.868)
 }else if(id==='revolver'){
  shape(body,0x654732,-.022,.358,.249,.104,.582,.036,0,-.056,0,-.654)
  for(let i=-2;i<=2;i++){
   shape(body,0xc9a262,-.02+i*.033,.346+i*.043,.276,.021,.079,.023,2,0,0,.96)
   shape(body,0x453629,-.02+i*.033,.346+i*.043,.289,.036,.03,.015,0,0,0,-.66)
  }
 }else if(id==='pump'||id==='double'){
  for(let i=0;i<(id==='double'?4:7);i++){
   const x=(i-3)*.052
   shape(body,0x94352c,x,.32+x*.771,.268,.044,.111,.044,2,0,0,.59)
   shape(body,brass,x-.029,.364+x*.771,.268,.045,.024,.045,2,0,0,.59)
   shape(body,trim,x,.32+x*.771,.288,.052,.049,.022,0,0,0,.59)
  }
  if(id==='double')for(const {arm,side:s} of limbs){
   // Zwei überlappende Schalen mit schräger Kante am Oberarm.
   shape(arm,rubber,s*.048,-.013,0,.302,.229,.342,6,0,0,-s*.24)
   shape(arm,0x63655a,s*.057,.018,0,.303,.197,.345,6,0,0,-s*.24)
   shape(arm,pack,s*.119,-.102,0,.166,.127,.29,6,0,0,-s*.31)
   for(const d of [-1,1])for(const y of [-.019,.027])
    shape(arm,cream,s*.08,y,.168*d,.17,.021,.014,0,0,0,-s*.24)
   shape(arm,steel,s*.211,.001,0,.046,.024,.046,2,0,0,R)
  }
 }else if(id==='lmg'){
  shape(body,pack,0,.301,-.287,.475,.529,.207,6)
  shape(body,cloth,0,.322,-.38,.37,.349,.086)
  shape(body,trim,0,.365,.266,.157,.623,.072,0,-.096,0,-.746)
  for(let i=0;i<9;i++){
   const x=.192-.047*i
   shape(body,0xc7a25f,x,.356+x,.313,.033,.128,.034,2,0,0,.683)
   shape(body,pack,x,.356+x,.329,.049,.037,.014,0,0,0,.683)
  }
 }else if(id==='lever'){
  shape(body,0x6d5940,.028,.34,.247,.065,.677,.043,0,0,0,.808)
  shape(body,0x766949,.182,.18,.241,.192,.165,.098,6)
  shape(body,trim,.182,.223,.281,.187,.069,.039,0,-.13)
 }else if(id==='rifle'){
  for(const s of [-1,1]){
   shape(head,trim,s*.143,.133,.073,.063,.071,.136,0,-.29,s*.41,s*.21)
   shape(head,cloth,s*.169,.064,.008,.036,.148,.071,0,-.16,s*.278,-s*.118)
   shape(body,cloth,s*.206,.536,.112,.148,.127,.17,6,.14,0,-s*.34)
  }
  for(let i=-3;i<=3;i++){
   const a=i*.424
   shape(head,i%2?trim:cloth,.178*Math.sin(a),.056+.016*(i%3),-.19*Math.cos(a),.086,.19,.044,0,.108,-a,.054*i)
   shape(body,i%2?trim:cloth,i*.086,.434-.024*(i%3),-.228,.094,.404,.076,0,.117,0,.116*i)
  }
 }else if(id==='shield'||id==='melee'||id==='boss'){
  for(const {elbow,side:s} of limbs){
   shape(elbow,pack,0,-.155,.062,.17,.204,.112,6)
   shape(elbow,0x64665a,s*.014,-.151,.109,.126,.159,.029)
  }
  if(id==='melee'){
   shape(body,0x634c36,.048,.344,.254,.079,.617,.036,0,-.077,0,-.811)
   shape(body,0x544432,-.118,.146,.271,.184,.132,.076)
   shape(body,0x876c4c,-.118,.187,.308,.194,.06,.023,0,-.273)
   shape(body,steel,-.118,.178,.326,.024,.023,.01)
  }
  if(id==='boss')for(const s of [-1,1]){
   shape(body,0x6d2924,s*.231,.497,.167,.114,.263,.174,0,.37,0,-s*.285)
   for(let i=0;i<3;i++)shape(body,brass,s*.235,.484+i*.036,.262-i*.013,.085,.014,.018,0,0,0,s*.281)
  }
 }
}

// Gemeinsame Geometrie für Dienstwaffe und Bodenmodell. Im Handraum zeigt
// die Mündung nach −Y. Das bewegliche Teil hängt am eigenen Drehpunkt.
export function hardware(shape,o,mag,id){
 const compact=id==='compact',revolver=id==='revolver',pistol=id==='pistol'||compact
 const long=!pistol&&!revolver
 const front=({pistol:.208,compact:.164,revolver:.296,mp:.385,uzi:.304,akm:.58,sg550:.716,pump:.616,double:.538,
  rifle:.768,carbine:.542,lever:.617,lmg:.692,nail:.324})[id]||.433
 const walnut=['akm','rifle','revolver','pump','double','lever'].includes(id)
 const tint=id==='sg550'?0x465538:walnut?wood:compact||id==='uzi'?black:grey,receiver=id==='lmg'?.135:.095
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
  if(id!=='uzi'){
   shape(o,tint,0,.177,.058,.072,.297,.083,0,-.118)
   shape(o,black,0,.335,.023,.081,.031,.143)
  }
  if(id==='uzi'){
   for(const side of [-1,1])shape(o,grey,side*.038,.147,.064,.014,.205,.016)
   shape(o,black,0,.252,.029,.085,.025,.103)
   shape(o,0x363e3f,0,-.149,.053,.107,.153,.107)
   for(let j=0;j<5;j++)shape(o,black,0,-.094-j*.027,.043,.11,.011,.091)
   for(const v of [.079,-.177])shape(o,black,0,v,.146,.065,.027,.057)
   shape(mag,black,0,.12,-.1,.057,.066,.251,0,-.118)
   shape(mag,grey,0,.105,-.219,.063,.073,.02)
  }else if(id==='akm'){
   shape(o,black,0,-.018,.122,.097,.268,.072,2)
   shape(o,wood,0,-.291,.075,.092,.207,.108)
   shape(o,black,0,-.358,.151,.037,.248,.039,2)
   shape(o,black,0,-.489,.152,.033,.03,.111,0,.19)
   for(let i=0;i<4;i++){
    const y=-.011*i*i
    shape(mag,black,0,.039+y,.012-.058*i,.072,.099,.09,0,-i*.288)
    for(const s of [-1,1])shape(mag,0x494943,s*.037,.039+y,.012-.058*i,.009,.018,.078,0,-i*.288)
   }
  }else if(id==='sg550'){
   shape(o,tint,0,-.334,.087,.089,.329,.103)
   for(let i=0;i<7;i++)shape(o,black,0,-.238-.034*i,.108,.092,.017,.022)
   for(const v of [.038,-.098])shape(o,black,0,v,.16,.047,.033,.077)
   shape(o,black,0,-.03,.196,.067,.276,.067,2)
   shape(o,0x344034,0,-.146,.196,.091,.087,.091,2)
   shape(o,cyan,0,-.192,.196,.067,.009,.067,2)
   shape(mag,0x564d3a,0,0,-.025,.068,.089,.188,0,-.134)
   shape(mag,black,0,-.012,-.119,.072,.099,.017,0,-.134)
  }else if(id==='mp'){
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
 // Griffrillen, Beschläge und Visierung gehören zum starren Körper.
 // Die beweglichen Teile bleiben am separaten Magazingelenk.
 const blau=0x354047,kante=0x899495
 for(const s of [-1,1]){
  for(let j=0;j<3;j++)shape(o,blau,.029*s,.01,-.047-j*.022,.006,.055,.009,0,-.19)
  shape(o,kante,.049*s,-.013,.083,.009,.018,.018,2,0,0,R)
 }
 if(pistol){
  for(let j=0;j<5;j++)shape(o,black,0,.018+j*.012,.106,.082,.006,.049)
  for(const x of [-.026,.026])shape(o,black,x,.052,.147,.019,.039,.029)
  shape(o,cream,0,-front+.059,.154,.013,.017,.01)
  shape(mag,black,0,.144,-.105,.063,.073,.018)
 }else if(revolver){
  shape(o,grey,0,-.214,.136,.035,.151,.016)
  shape(o,black,0,-.257,.159,.017,.041,.036)
  for(let j=0;j<6;j++){
   const a=j*Math.PI/3
   shape(mag,blau,.059*Math.sin(a),.021,.123+.059*Math.cos(a),.024,.069,.012,0,0,a)
  }
 }else if(id!=='nail'){
  if(id!=='uzi'){
   shape(o,walnut?0xb47947:blau,0,.258,.108,.087,.144,.044,0,-.104)
   for(let i=0;i<4;i++)shape(o,blau,0,.353,-.031+.034*i,.085,.012,.012)
  }
  if(id==='double'){
   shape(mag,kante,0,-.197,.181,.016,.435,.013)
   shape(mag,brass,0,-.397,.193,.018,.019,.018,2)
  }else{
   const sockel=id==='lmg'?.505:front-.074
   shape(o,black,0,-sockel,.121,.027,.034,.068)
   shape(o,grey,0,-sockel,.154,.051,.027,.051,2)
   shape(o,black,0,-sockel-.016,.154,.032,.012,.032,2)
   for(let i=0;i<3;i++)shape(o,blau,0,-front+.019+i*.014,.096,.066,.007,.066,2)
  }
  if(id==='lmg'){
   for(let j=0;j<4;j++)shape(mag,blau,0,-.083+j*.045,-.02,.197,.012,.167)
   shape(mag,brass,0,-.109,-.009,.07,.014,.048)
  }else if(id==='pump'||id==='lever'){
   shape(o,black,0,-.103,.027,.077,.107,.021)
   shape(o,grey,0,-.107,.014,.051,.073,.008)
  }else if(id==='rifle'||id==='sg550'){
   shape(o,black,0,.019,.241,.041,.037,.073,2,R)
   shape(o,grey,0,.019,.277,.054,.018,.054,2,R)
   shape(o,black,0,.101,.19,.087,.07,.087,2)
  }else if(id==='carbine'||id==='mp'||id==='uzi'||id==='akm'){
   const kurz=id==='uzi'
   for(let i=0;i<4;i++)shape(o,blau,0,-(kurz?.098:.194)-.022*i,.121,.111,.011,.025)
   if(id==='carbine'||id==='mp')for(let i=0;i<3;i++)
    shape(mag,kante,0,(id==='mp'?.031:0)+i*.017,-.052,.074,.006,.101)
  }
 }
 return front
}
