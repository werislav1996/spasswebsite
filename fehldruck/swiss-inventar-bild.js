import {paper,black,slate,steel,white,ox,charcoal,light,red} from './world-ink.js'
const gruen=0x315b51,blau=0x315675,sand=0xe1c392,nuss=0x764c32,eiche=0xb88353,gelb=0xe7a341,grau=0xb5baba,R=Math.PI*.5
export function sonderbild(t,w,h,d,{B,C,E,O,W,becher},m){
 const f=d*.5
 const karosserie=(a,b,c,u,v,l,col)=>B(a,b,c,u,v,l,col,6)
 const rahmen=(col,boeden)=>{
  for(const i of [-1,1])for(const j of [-1,1])B(i*(w/2-.04),h/2,j*(f-.044),.072,h,.07,col,6)
  for(const y of boeden)B(0,y,0,w,.067,d,col,6)
 }
 const rollen=()=>{
  for(const i of [-1,1])for(const j of [-1,1])C(i*(w*.5-.06),.08,j*(f-.109),.16,.079,.16,charcoal,0,0,0,R)
 }
 const schubladen=(u,farbe,hoehe=h)=>{
  B(0,u+(hoehe-u)/2,0,w,hoehe-u,d,farbe,6)
  for(let j=0;j<4;j++){
   const y=u+(.5+j)*(hoehe-u)/4
   B(0,y,f+.004,w-.058,(hoehe-u)/4-.019,.019,farbe)
   B(0,y+.031,f+.018,w*.52,.025,.03,steel)
  }
 }
 switch(t){
 case 'kuehlzeile':
  B(0,h/2,0,w,h,d-.08,gruen,19)
  for(const j of [-1,1]){
   const x=.438+j*.327
   B(x,h/2,f-.018,.632,h-.084,.047,0x446464)
   B(x-j*.194,1.034,f+.016,.033,.313,.037,gelb,6)
  }
  B(-.668,.341,f-.018,.836,.596,.046,0xd0d6c9,6)
  B(-.668,1.256,f-.018,.836,1.167,.046,0xe3e5d9,6)
  B(-.965,1.068,f+.017,.043,.487,.046,slate,6)
  B(-.965,.433,f+.017,.043,.196,.046,slate,6)
  B(-.584,1.563,f+.011,.247,.289,.02,paper,14,0,0,-.126)
  B(-.602,1.688,f+.026,.113,.044,.019,ox)
  return
 case 'kuehl':
  B(0,.943,-.031,w,1.886,d-.062,grau,6)
  for(const [u,v] of [[.355,.64],[1.274,1.143]]){
   B(0,u,f-.034,w-.04,v,.068,0xe0e3d6,6)
   B(-.294,u,f+.018,.042,v*.44,.042,slate,6)
  }
  B(.154,1.587,f+.011,.224,.26,.015,paper,14,0,0,.084)
  B(.156,1.708,f+.019,.084,.037,.022,ox)
  B(.091,1.29,f+.02,.097,.082,.041,gruen)
  return
 case 'waeschebrett':
  rahmen(eiche,[.082,.43,.779,1.112])
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)
   B((i-1)*.03,.161+i*.349+j*.092,0,.597,.091,.39,[white,sand,grau][(i+j)%3],14)
  return
 case 'stockbett':
  for(const i of [-1,1])for(const j of [-1,1])B(i*.52,.99,j*.965,.068,1.98,.076,gruen,6)
  for(const y of [.39,1.52]){
   B(0,y-.057,0,1.11,.11,2,gruen,6);B(0,y+.082,0,1.04,.16,1.94,paper,14)
   B(0,y+.178,.254,1.05,.074,1.45,y<1?0x65735c:0x536273,14)
   B(0,y+.215,.638,1.06,.031,.11,light,14)
   E(0,y+.233,-.712,.79,.174,.347,white)
  }
  for(const x of [-.53,.53])B(x,1.883,-.253,.045,.056,1.52,gruen)
  for(const x of [-.26,.26])B(x,.83,.963,.044,1.64,.049,steel)
  for(let j=0;j<5;j++)B(0,.25+.298*j,.963,.51,.041,.051,steel)
  return
 case 'nacht':
  schubladen(0,nuss,.49);B(0,.488,0,w,.041,d,eiche,19)
  C(-.14,.539,0,.154,.069,.154,slate);C(-.14,.624,0,.169,.13,.169,0xffdfa5,12)
  B(.107,.532,.037,.19,.036,.213,ox,14,0,.14)
  return
 case 'hocker':
  for(const s of [-1,1])B(s*.19,.196,0,.074,.392,.41,nuss,19)
  B(0,.419,0,w,.166,d,m.n===4?0x8d4034:0x486271,14)
  return
 case 'bistro':
  C(0,.05,0,.61,.1,.61,charcoal);C(0,.41,0,.106,.72,.106,slate)
  C(0,.755,0,.89,.081,.89,eiche,19);becher(-.161,.8,.052,gruen)
  B(.127,.809,-.115,.184,.014,.228,paper,14,0,.4)
  for(const i of [-1,1]){
   B(i*.7,.422,0,.43,.086,.48,ox,14);B(i*.89,.683,0,.067,.513,.48,nuss,19)
   for(const j of [-1,1])B(i*.7,.204,j*.173,.369,.408,.044,nuss,19)
  }
  return
 case 'platten':
  B(0,.414,0,w,.81,d,eiche,19);B(0,.437,f-.064,w-.094,.649,.142,nuss)
  for(let i=0;i<12;i++)B((i-5.5)*.093,.398,f,.071,.59,.048,[ox,sand,charcoal,blau][i%4],14)
  B(-.255,.878,0,.735,.094,.466,slate);C(-.342,.936,0,.397,.024,.397,black);C(-.342,.953,0,.103,.011,.103,red)
  W(.017,.948,-.168,-.241,.983,.023,.019,steel)
  for(const i of [.231,.477]){B(i,.902,0,.223,.201,.323,black);C(i,.907,.163,.124,.016,.124,steel,0,R)}
  return
 case 'wc':
  B(0,.48,-.258,.534,.64,.211,white,3);B(0,.811,-.265,.557,.032,.221,paper)
  C(0,.19,.077,.38,.373,.467,white);E(0,.354,.068,.548,.209,.66,paper)
  C(0,.454,.072,.551,.062,.627,white);B(0,.823,-.26,.129,.021,.087,steel)
  return
 case 'kabine':
  for(const i of [-1,1])B(i*.531,h/2,0,.068,h,d,slate,6)
  B(0,1.108,f-.056,1.005,1.947,.065,gruen,6);B(0,1.02,-f+.042,w,2.04,.076,slate)
  B(.339,1.021,f-.011,.131,.126,.04,white);B(.339,1.026,f+.012,.065,.066,.012,red)
  B(.32,.905,f+.024,.173,.031,.047,steel)
  return
 case 'schuhe':
  rahmen(nuss,[.048,.269,.493])
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
   const x=(i-1.5)*.179,y=.135+j*.224
   E(x,y,.026,.159,.112,.301,j?i<2?blau:sand:i<2?charcoal:ox);B(x,y+.017,-.034,.134,.093,.077,paper)
  }
  return
 case 'tasche':
  B(0,.193,0,.575,.378,.354,0x5b4d3a,14)
  for(const i of [-1,1])B(i*.15,.193,0,.04,.387,.364,sand)
  B(0,.443,0,.26,.134,.066,charcoal)
  B(.07,.236,.184,.236,.084,.022,paper)
  return
 case 'werkzeug':case 'medizin':
  rollen();schubladen(.133,t==='werkzeug'?0x9d3230:0x728d8e,h-.13)
  B(0,h-.119,0,w,.049,d,light)
  if(t==='medizin'){
   B(-.17,h-.057,.052,.32,.107,.274,white)
   B(-.17,h-.057,.195,.156,.039,.017,red);B(-.17,h-.057,.195,.044,.105,.021,red)
   for(let i=0;i<3;i++)C(.113+.089*i,h-.059,0,.078,.107,.078,blau)
  }else for(let i=0;i<4;i++)B(-.28+.14*i,h-.071,0,.053,.044,.34,steel,0,0,-.17)
  return
 case 'obst':
  B(0,.379,0,w,.758,d,nuss,19)
  for(let i=-1;i<=1;i++){
   B(i*.536,.797,0,.519,.132,.801,eiche,19,.13)
   for(let j=-1;j<=1;j++)for(const l of [-1,1])E(i*.536+l*.122,.967-.042*j,.237*j,.236,.197,.246,[0xbc4430,gelb,0x72963a][i+1])
  }
  return
 case 'kasse':
  B(0,.436,0,w,.872,d,gruen,6);B(0,.905,0,w,.112,d,slate)
  B(-.288,.961,0,.887,.044,.587,black,18)
  B(.474,1.059,0,.471,.217,.382,charcoal);B(.474,1.214,-.14,.453,.164,.074,black)
  B(.474,1.227,-.097,.335,.096,.021,0x8dd6bb,12)
  return
 case 'kaffee':
  B(0,.449,0,w,.898,d,nuss,19);B(0,.904,0,w,.07,d,light)
  B(-.225,1.248,-.087,.814,.606,.408,black,6)
  B(-.224,1.416,.143,.845,.216,.126,ox);B(-.224,.974,.192,.79,.063,.26,steel)
  for(const x of [-.407,-.049]){C(x,1.227,.202,.106,.163,.106,steel);becher(x,1.019,.204,white)}
  for(let i=0;i<3;i++)C(.315+.114*i,1.135,-.035,.107,.393,.117,paper,3)
  return
 case 'zeitung':
  rahmen(0x374f5c,[.133,.574,1.031,1.581]);B(0,.852,-.174,w,1.52,.12,slate)
  for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
   const z=.144,y=.364+j*.447,x=i*.33
   B(x,y,z,.298,.413,.053,paper,14,-.17)
   B(x,y+.13,z+.02,.264,.066,.029,j===1?ox:blau)
   B(x-.043,y+.018,z+.037,.162,.115,.034,i===0?charcoal:gruen)
   B(x,y-.118,z+.048,.261,.065,.036,grau,6)
  }
  return
 case 'ofen':
  B(0,h/2,0,w,h,d,steel,6)
  for(let i=0;i<3;i++){
   const y=.416+.519*i
   B(0,y,f,.982,.384,.042,charcoal);B(0,y-.016,f+.026,.851,.229,.021,i===1?0xe89036:0x4d4436,i===1?12:0)
   B(0,y+.138,f+.056,.777,.048,.054,light)
  }
  return
 case 'mehl':
  B(0,.091,0,w,.178,d,eiche,19)
  for(let i=0;i<4;i++)for(const j of [-1,1]){
   E(j*.248,.279+i*.21,0,.588,.249,.811,sand,14)
   B(j*.251,.299+i*.21,.381,.241,.083,.03,i%2?blau:ox)
  }
  return
 case 'rollkorb':
  rollen();B(0,.167,0,w,.099,d,slate)
  for(const s of [-1,1]){
   B(s*.551,.814,0,.054,1.317,d,steel,10)
   B(0,.804,s*.365,w,1.328,.047,steel,10)
   for(const j of [-1,1])B(s*.549,.814,j*.367,.055,1.31,.051,steel)
  }
  for(let i=0;i<3;i++)B(0,.393+i*.315,0,.962,.319,.612,i?0x998470:blau,14)
  B(0,1.425,0,w,.063,d,steel)
  return
 case 'hub':
  for(const i of [-1,1]){
   B(i*.306,.11,0,.201,.136,d,gelb)
   for(const j of [-1,1])C(i*.306,.082,j*.8,.158,.091,.158,black,0,0,0,R)
  }
  B(0,.373,-.671,.889,.541,.442,gelb,6)
  W(0,.58,-.673,0,1.19,-.791,.064,slate);B(0,1.197,-.791,.49,.085,.082,black)
  B(0,.487,.183,.838,.592,1.144,sand,14);B(0,.481,.76,.143,.511,.026,paper)
  return
 case 'kopie':
  schubladen(0,light,.76);B(0,.811,0,w,.131,d,charcoal);B(0,.977,-.066,.826,.258,.613,white)
  B(0,.928,.298,.614,.146,.117,slate);B(0,1.052,.337,.391,.063,.073,0x82cfc4,12)
  return
 case 'scanner':
  B(0,.328,0,w-.07,.656,d-.085,slate,6);B(0,.701,0,w,.129,d,black,18)
  B(0,1.304,0,1.43,1.132,d,steel,6)
  for(const s of [-1,1]){
   B(s*.717,1.215,0,.029,.78,.838,black)
   for(let i=0;i<6;i++)B(s*.738,1.23,.128*(i-2.5),.019,.706,.101,charcoal)
   B(s*1.071,.916,0,.521,.303,.585,s===1?ox:blau,14)
  }
  B(0,1.409,f+.02,.84,.443,.064,black);B(0,1.409,f+.058,.71,.339,.026,0x386579,12)
  return
 case 'gurt':
  B(0,.448,0,w,.78,.086,0x305979,6);B(0,.835,0,w,.131,.127,gelb,12)
  for(const s of [-1,1]){C(s*(w/2-.146),.456,0,.085,.91,.085,steel);C(s*(w/2-.146),.043,0,.28,.085,.28,charcoal)}
  return
 case 'rad':
  rahmen(blau,[.065,.944,1.794])
  for(let i=-2;i<=2;i++)for(const y of [.51,1.37]){
   O(i*.427,y,0,.782,.782,2.896,black,7,0,R)
   C(i*.428,y,0,.584,.372,.584,charcoal,0,0,0,R)
  }
  return
 case 'schiene':
  for(const i of [-1,1])B(0,.053,i*.205,w,.096,.075,steel)
  B(0,.253,0,1.064,.335,d,charcoal,6)
  C(0,.631,0,.277,.482,.277,steel)
  B(0,.988,0,.563,.351,.435,black);C(0,.971,.236,.238,.169,.238,slate,0,R)
  return
 case 'heber':
  for(const s of [-1,1]){
   B(s*1.224,1.441,0,.231,2.882,.396,blau,6)
   B(s*1.224,.221,0,.245,.415,.415,gelb,11)
   B(s*.819,1.049,0,.514,.153,d-.143,gelb,6)
   for(const j of [-1,1])B(s*.819,.516,j*1.692,.236,1.026,.591,slate,6)
  }
  karosserie(0,1.534,0,1.93,.791,d-.247,0x814239)
  B(0,2.114,-.23,1.733,.521,2.669,0x30434c);B(0,2.408,-.23,1.76,.127,2.68,0x814239)
  for(const s of [-1,1]){
   B(s*.883,2.112,-.23,.083,.515,.149,ox)
   for(const j of [-1,1]){
    C(s*.944,1.289,j*1.457,.728,.18,.728,black,0,0,0,R)
    C(s*1.041,1.289,j*1.457,.32,.04,.32,steel,0,0,0,R)
   }
   B(s*.64,1.675,2.205,.416,.165,.063,paper)
  }
  B(0,1.533,2.211,.884,.253,.082,charcoal,6)
  B(0,2.299,1.494,1.833,1.163,.089,ox,6,-.44)
  B(0,1.975,1.817,1.32,.159,.62,slate,6)
  return
 case 'trieb':
  rahmen(slate,[.09,.398]);C(0,1.178,0,1.588,2.896,1.588,steel,6,0,0,R)
  for(const s of [-1,1]){
   C(s*1.45,1.178,0,1.361,.054,1.361,black,0,0,0,R)
   for(let j=0;j<8;j++)B(s*1.478,1.178,0,.021,.111,1.299,grau,6,j*Math.PI/8)
   C(s*1.49,1.178,0,.382,.039,.382,charcoal,0,0,0,R)
   C(s*.91,1.178,0,1.67,.124,1.67,ox,0,0,0,R)
  }
  return
 case 'naeh':
  rahmen(nuss,[.118,.78]);B(.384,.852,0,1.407,.074,.993,sand,14)
  B(-.462,1.046,-.188,.174,.506,.326,slate);B(-.118,1.274,-.188,.842,.161,.317,gruen,6)
  C(.223,1.043,-.162,.035,.326,.035,steel)
  for(let i=0;i<4;i++)C(-1.01+.128*i,.947,.275,.105,.238,.105,[ox,gelb,paper,blau][i])
  return
 case 'technik':
  B(0,h*.5,0,w,h,d,charcoal,6)
  for(let i=0;i<8;i++){
   const y=.194+i*.237
   B(0,y,f,.988,.211,.018,slate,6)
   B(-.249,y,f+.013,.384,.057,.013,i%3?0x85e1ca:gelb,12)
   for(let j=0;j<3;j++)B(.111+j*.135,y,f+.013,.075,.061,.021,black)
  }
  return
 case 'arzt':
  B(0,h*.5,0,w,h,d,0xb4d3c7)
  for(const s of [-1,1]){
   B(s*.316,1.246,f,.571,1.021,.022,0x487075)
   B(s*.316,1.246,f+.013,.53,.971,.016,0x94c3c4,8)
   for(let i=0;i<4;i++)B(s*.316,.862+i*.24,f+.016,.424,.044,.046,paper)
  }
  B(0,.391,f+.016,.432,.131,.047,red);B(0,.391,f+.019,.131,.432,.054,red)
  return
 case 'film':case 'archiv':case 'ordner':case 'rag':{
  const n=t==='ordner'?2:t==='rag'?3:4,step=(h-.19)/n
  rahmen(t==='ordner'?nuss:blau,Array.from({length:n+1},(_,j)=>.09+step*j))
  B(0,h/2,-f+.053,w,h,.09,t==='ordner'?nuss:slate)
  for(let j=0;j<n;j++){
   if(t==='film')for(let i=-1;i<=1;i++){
    C(i*.416,.3005+j*step,.016,.354,.296,.354,steel,0,R)
    C(i*.416,.3005+j*step,.175,.092,.038,.092,black,0,R)
   }else if(t==='rag')for(let i=-1;i<=1;i++){
    B(i*.721,.3095+j*step,.023,.642,.372,.773,j%2?gruen:slate)
    B(i*.721,.334+j*step,.413,.263,.085,.022,i===j?gelb:paper)
   }else{
    const anzahl=t==='ordner'?3:10
    for(let i=0;i<anzahl;i++){
     const x=(i-(anzahl-1)/2)*w*.899/anzahl
     B(x,.09+(j+.5)*step,.041,w*.828/anzahl,step-.072,d-.17,[gruen,nuss,ox,blau,slate][(i+j*3)%5],6)
     B(x,.15+(j+.5)*step,f-.036,.091,.125,.02,paper)
    }
   }
  }
  return
 }
 case 'flaschen':
  for(let j=0;j<3;j++)for(const i of [-1,1]){
   B(i*.288,.188+j*.376,0,.561,.376,.863,i>0?gruen:ox,6)
   B(i*.288,.265+j*.376,.435,.29,.067,.015,charcoal)
   if(j===2)for(let k=-2;k<=2;k++)C(i*.288,1.161,.148*k,.117,.25,.117,0x244642)
  }
  return
 case 'reihe':
  B(0,.261,0,w,.522,d-.21,charcoal)
  for(let i=-1;i<=1;i++){
   B(i*.919,.516,0,.811,.149,.627,ox,14)
   B(i*.919,.787,-.243,.825,.589,.146,0x76222b,14,-.12)
   for(const s of [-1,1])B(i*.919+s*.413,.628,.047,.074,.207,.439,nuss)
  }
  return
 default:throw Error('Fehlendes Modell '+t)
 }
}
