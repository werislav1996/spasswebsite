// Fassaden zwischen Bahnhof und Brunnenplatz. Grundrisse und lichte Türbreiten
// liefert shops.js. Die Einteilung und Farbwahl folgen örtlichen Ansichten,
// nicht einer Vermessung. Alle Texte sitzen auf einem Körper oder auf Glas.
const creme=0xece5d7,anthrazit=0x3b3a39,bronze=0x8d785d,weinrot=0x723441

function sturz(s,m,w,y,c){
 s.box(m,y+.247,.186,w,.508,.385,c,37)
 s.box(m,y+.482,.201,w+.031,.061,.459,c)
}

function kreuz(s,{u,w},lo,hi,farbe,hoch=.7){
 const y=lo+(hi-lo)*hoch
 s.box(u,y,.414,w,.071,.062,farbe)
 s.box(u,(lo+y)/2,.414,.047,y-lo,.057,farbe)
}

// Mit seitlichen Ausstellarmen, Stirnsaum und einer Kassette an der Wand.
// Die beiden Nachbarhäuser Nr. 30 und 32 haben unterschiedlich tiefe Tücher.
function tuch(s,m,w,y,d,differenz,farbe,streifen=true){
 const {k,p,box}=s
 box(m,y,.485,w+.11,.126,.204,bronze)
 const tiefe=Math.hypot(d,differenz),n=streifen?Math.ceil(w/.214):1
 for(let i=0;i<n;i++){
   const u=m+w*((i+.5)/n-.5),c=i%2?creme:farbe
   box(u,y-differenz/2,.484+d/2,w/n,.035,tiefe,c,0,Math.atan2(differenz,d))
   box(u,y-differenz-.062,.484+d,w/n,.136,.036,c)
 }
 for(const side of [-1,1]){
   const u=m+side*(w*.5-.128)
   k.wire(...p(u,y-.47,.403),...p(u,y-differenz-.034,.475+d),.041,anthrazit)
 }
}

function holztuer(s,door,y,c){
 const {u,w}=door
 const lo=s.at(u,.57)+.082,hi=Math.min(lo+2.15,y-.053)
 const b=w-.086,h=hi-lo
 s.box(u,lo+h/2,.321,b,h,.04,c,19)
 for(const d of [-1,1]){
   const x=u+d*b*.234
   s.box(x,lo+h*.88,.351,b*.403,h*.163,.031,0x39413f,34)
   for(const j of [.25,.61]){
     s.box(x,lo+h*j,.346,b*.401,h*.319,.039,0x634637,19)
     s.box(x,lo+h*j,.366,b*.349,h*.284,.026,c,19)
   }
 }
 s.box(u+w/2-.146,lo+.954,.401,.063,.232,.086,bronze)
}

function blueten(s,x,y,width,topf,farbe){
 const {k,p,box}=s
 box(x,y,.519,width,.193,.274,topf)
 box(x,y+.088,.523,width+.041,.045,.304,topf)
 for(let i=0;i<5;i++){
   const u=x+width*(i-2)*.18,h=y+.162+.041*Math.sin(i*2.58+x)
   k.ell(...p(u,h,.544),width*.287,.196,.272,i%2?0x47643a:0x5e773e,32)
   if(i!==3)k.ell(...p(u,h+.066,.615),.124,.094,.098,farbe)
 }
 s.block(x,width+.044,.667)
}

// Die vier Ladenlagen liegen in der Passage. Die Verteilung auf die
// äusseren Achsen bleibt eine Annäherung. Das gemeinsame Glasdach, die
// runden Deckenleuchten und die Stele stehen bereits in bahnhofost.js.
function post(s,shop,fenster,m,w,cap,level){
 const {box,k,p,a}=s
 sturz(s,m,w,cap,0xbeab91)
 const links=m-w/2,rechts=m+w/2
 for(const u of [links+.083,rechts-.083]){
   s.slab(u,.196,cap+.411,.482,0xc0ae9a,37)
   box(u,cap+.411,.263,.232,.094,.504,0xb29c88)
 }
 for(const {u,w} of fenster){
   box(u,cap-.329,.417,w,.085,.074,weinrot)
   box(u,cap-.151,.406,w-.062,.291,.032,0x553236)
   box(u,cap-.147,.427,w-.097,.221,.018,0x594948,34)
   box(u,level+shop.sill+.062,.412,w,.111,.082,weinrot)
 }
 const bank=shop.kind==='bank',post=shop.kind==='office'
 const sw=Math.min(w*.72,post?2.46:bank?2.62:3.03)
 // Lichtbänder liegen hinter dem äusseren Vordachriegel.
 const h=cap-(post?.279:shop.kind==='bakery'?.299:.232)
 if(bank){
   box(m,h,.483,w-.233,.337,.103,weinrot)
   for(const {u,w} of fenster){
     box(u,h,.542,w-.105,.277,.045,creme,12)
     k.sign('BEKB   BCBE',...p(u,h,.575),w*.742,.118,a,anthrazit,null)
     for(let j=-1;j<=1;j++)box(u+j*w*.244,level+1.329,.402,.371,.041,.021,creme)
   }
   const x=m+.282
   box(x,h,.543,.339,.274,.036,creme)
   box(x,h,.568,.237,.222,.021,weinrot)
   k.sign('B',...p(x,h,.588),.206,.157,a,creme,null)
 }else{
   // Das Lichtband der Bäckerei sitzt über der linken Auslage.
   // Die Tür zur Passage hat einen eigenen Sturz und Sensor.
   const mitte=shop.kind==='bakery'?m-2.72:m
   box(mitte,h,.483,sw,.318,.103,shop.sign)
   k.sign(shop.name,...p(mitte,h+.007,.552),sw*.88,.214,a,shop.ink,null)
 }
 if(post){
   const x=links+.175
   box(x,level+1.533,.484,.248,.266,.125,anthrazit)
   k.sign('5',...p(x,level+1.533,.561),.186,.214,a,creme,null)
 }else if(shop.kind==='food'){
   // Am Pfeiler hängen zwei Aushänge der Metzgerei (Juni 2023).
   const u=rechts-.19,y=level+1.49
   box(u,y,.509,.376,1.127,.087,anthrazit)
   for(const side of [-1,1]){
     const h=y+side*.273
     box(u,h,.562,.333,.511,.026,creme)
     k.sign('METZGEREI',...p(u,h+.183,.583),.305,.081,a,weinrot,null)
     for(let i=0;i<4;i++)box(u,h+.051-i*.063,.583,.231-i%2*.038,.018,.011,anthrazit)
   }
 }
}

function reisebuero(s,fenster,tuer,level,cap){
 const {k,box,p,a}=s
 const blau=0x275a96
 // Linkes Doppelfenster und rechte Dreiergruppe mit steinernen Pfosten.
 for(const [i,{u,w}] of fenster.entries()){
   const n=i+2,b=w/n
   for(let j=1;j<n;j++)box(u+b*(j-n/2),cap*.5+(level+.43)*.5,.427,.117,cap-level-.43,.137,0xbfb8a9)
   for(let j=0;j<n;j++){
     if(j===0&&i===0||j===n-1&&i===1)continue
     const x=u+b*(j+.5-n/2),y=level+1.342+(i-j)*.13
     const poster=k.stamp('Reiseprospekt '+i+'/'+j,.73,(g,W,H)=>{
       g.fillStyle=['#3e798c','#d8b068','#4b735d'][i+j];g.fillRect(0,0,W,H)
       g.fillStyle='#f8e6a6';g.beginPath();g.arc(W*.64,H*.26,W*.19,0,Math.PI*2);g.fill()
       for(let z=0;z<3;z++){
         g.fillStyle=['#697550','#465c45','#263e3f'][z]
         g.beginPath();g.moveTo(0,H);g.lineTo(0,H*(.42+z*.123))
         g.lineTo(W*(.22+z*.32),H*(.26+z*.147));g.lineTo(W,H*.64);g.lineTo(W,H);g.fill()
       }
       g.fillStyle='#fff7e7';g.fillRect(W*.167,H*.818,W*.667,H*.044)
       g.fillRect(W*.257,H*.911,W*.486,H*.017)
     },106)
     box(x,y,.347,.66,.903,.022,0xc8c1b2)
     s.poster(poster,x,y,.363,.643,.882)
   }
 }
 box(tuer.u,level+1.23,.328,.582,.151,.049,0x46443d)
 k.sign('PRO REGIO',...p(tuer.u,level+1.23,.359),.549,.099,a,creme,null)
 const u=.165,y=cap+.132
 box(u,y,.473,.067,.092,.894,anthrazit)
 box(u,y,.804,.147,.55,.551,blau)
 for(const d of [-1,1])k.sign('i',...p(u+d*.084,y,.804),.316,.424,a+d*Math.PI/2,creme,blau)
 const x=s.len-.677
 box(x,y-.835,.443,.657,1.313,.102,0xc6bbab)
 box(x,y-.835,.496,.614,1.265,.052,creme)
 box(x,y-.534,.525,.415,.371,.021,blau)
 k.sign('i',...p(x,y-.534,.542),.191,.305,a,creme,null)
 k.sign('PRO REGIO',...p(x,y-1.029,.531),.56,.135,a,blau,null)
}

// Die Nr. 6 am Brunnenplatz trägt ihre Schrift auf den Scheiben. Die
// schmale linke Achse ist ein separater Hauseingang mit matter Scheibe.
function pura(s,fenster,tuer,level,cap){
 const {k,p,a,box}=s
 const {u,w}=fenster[0],y=level+1.28
 box(u,y,.411,w-.076,1.977,.046,0x736861,34)
 box(u,y,.444,.063,1.977,.035,0x584f47)
 box(u,cap-.339,.439,w,.069,.082,0x594a40)
 for(const teil of fenster.slice(1)){
   const x=teil.u,h=level+1.797
   k.sign('P U R A',...p(x,h,.402),.923,.121,a,creme,null)
   // Skizzierte, verzweigte Kontur über der Schrift.
   for(const side of [-1,1]){
     const lines=[[.024,.16,.101,.216],[.101,.216,.16,.329],[.16,.329,.272,.381],
       [.272,.381,.328,.492],[.16,.329,.179,.463],[.272,.381,.384,.404]]
     for(const [l,b,r,t] of lines)k.wire(...p(x+side*l,h+b,.407),...p(x+side*r,h+t,.407),.015,creme)
   }
   blueten(s,x,level+.803,teil.w-.201,0x464a43,0xe8e0d9)
 }
 const x=tuer.u
 box(x,cap-.394,.316,tuer.w-.061,.072,.065,0x5c5146)
 box(x,s.at(x,.722)-.004,.769,1.109,.042,.417,0x46633b)
}

// true ersetzt das einheitliche Geschäftsband an dieser Wand. Andernfalls
// verwendet der Aufrufer die bisherige Beschriftung und allfällige Ausleger.
export function ladendetails(s,shop,parts,level,cap){
 const {id,frame,stone,sign,ink,kind,from=0,to=1}=shop
 const {k,p,box,a}=s,m=s.len*(from+to)/2,w=s.len*(to-from)-.222
 const fenster=parts.filter(t=>t.type>0)
 const tuer=parts.find(t=>typeof t.type==='string')
 const sill=u=>Math.max(level+(shop.sill??.31),s.at(u,.44)+.12)
 const streifen=(fenster,h,c)=>{for(const {u,w} of fenster)box(u,h,.416,w,.064,.062,c)}
 if(id===1441450&&kind==='fashion'){
   sturz(s,m,w,cap,0x505452)
   streifen(fenster,cap-.483,frame)
   box(tuer.u,cap-.483,.324,tuer.w,.064,.097,frame)
   const x=fenster[0].u-.453
   k.sign('minder',...p(x,cap-.738,.404),.864,.219,a,ink,null)
   k.sign('MODE',...p(x+.13,cap-.921,.404),.565,.128,a,ink,null)
   return true
 }
 if(id===1441448){
   // Durchgehender Betonsims. Der Schriftzug sitzt auf kurzen Abhängern.
   sturz(s,m,w,cap,sign)
   box(m,cap+.45,.731,w+.074,.147,1.487,0xd4c8b3,37)
   const x=tuer.u
   for(const side of [-1,1]){
     box(x+side*.839,cap+.298,.653,.046,.184,.057,anthrazit)
     box(x+side*.665,(cap+level)/2,.351,.142,cap-level,.249,0xb9ae9b)
   }
   box(x,cap+.134,.653,2.98,.34,.081,0x574c41)
   const uv=k.stamp('Schreibschrift Muralt',8.4,(g,W,H)=>{
     g.fillStyle='#fcf6ea';g.font='italic 700 '+Math.floor(H*.934)+'px Georgia,serif'
     g.translate(W/2,H*.53);g.textAlign='center';g.textBaseline='middle'
     g.scale(.946*W/g.measureText('Muralt').width,1);g.fillText('Muralt',0,0)
   },70)
   s.poster(uv,x,cap+.122,.706,2.926,.371)
   for(const {u} of [fenster[0],fenster[2]]){
     box(u,level+.171,.397,.619,.172,.051,anthrazit)
     for(let j=-2;j<=2;j++)box(u+j*.103,level+.166,.431,.018,.142,.021,0x867e72)
   }
   return true
 }
 if(id===1441532&&kind==='toys'){
   // Die Sicht durch das Gerüst reicht nicht für eine exakte Einteilung.
   // Hier bleiben Auslagen und ein gemeinsames Kopfschild angenommen.
   streifen(fenster,cap-.307,frame)
 }
 if(id===1441568||id===1441569){
   const gross=id===1441568
   tuch(s,m,w-.12,cap+.018,gross?1.419:1.227,gross?.153:.367,gross?0xe3c99b:0xdacaac)
   if(gross){
     for(const {u,w} of [parts[0],parts.at(-1)]){
       box(u,level+1.459,.422,w-.047,1.793,.043,0x663321)
       for(let j=-1;j<=1;j++){
         const h=level+1.457+j*.561
         k.cyl(...p(u,h,.459),w*.722,.034,w*.722,creme,0,Math.PI/2,a)
         k.cyl(...p(u,h,.48),w*.536,.026,w*.536,[0xcf7737,0x9e472e,0xba9341][j+1],0,Math.PI/2,a)
       }
     }
   }else{
     const {u,w}=fenster[0]
     for(const side of [-1,1])box(u+side*w*.186,(cap+sill(u))/2,.418,.081,cap-sill(u),.091,frame,19)
   }
 }
 if(id===9052591){
   sturz(s,m,w,cap,sign)
   for(const [i,f] of fenster.entries()){
     const {u,w}=f,y=sill(u)
     kreuz(s,f,y,cap,frame)
     box(u,y-.056,.421,w+.227,.116,.226,0xb3a58e)
     box(u,cap+.114,.409,w+.261,.162,.184,0xc6b598)
     box(u,cap+.143,.514,.149,.22,.072,0xd1bf9f)
     for(const d of [-1,1]){
       if(i===1&&d===1||i===2&&d===-1)continue
       const x=u+d*(w/2+.322),h=cap-y
       box(x,y+h/2,.453,.586,h,.104,0x4d593b,35)
       for(const side of [-1,1])box(x+side*.269,y+h/2,.516,.047,h,.036,0x5b6747)
       for(const r of [.174,.857])box(x,y+r*h,.507,.51,.211*h,.047,0x5a6542,19)
     }
   }
   return true
 }
 if(id===1441531){
   // Nr. 29a hat im Strassenbild einen gemeinsamen Windfang und auf
   // beiden Seiten rot abgesetzte Fenster. Wimpel und Windfang in bahnhofwest.
   sturz(s,m,w,cap,sign)
   const x=m+(from?1.045:-1.045)
   k.sign('die Mobiliar',...p(x,cap+.236,.392),2.57,.341,a,ink,null)
   for(const {u,w} of fenster){
     box(u,cap-.168,.413,w-.039,.294,.036,0xa53b33)
     if(w>2)box(u+w*.301,(cap+sill(u))/2,.414,.089,cap-sill(u),.069,frame)
   }
   return true
 }
 if(id===1441571){
   sturz(s,m,w,cap,stone)
   holztuer(s,tuer,cap,0x95643d)
   const x=parts[2].u,y=level+1.637
   box(x,y,.428,1.282,.307,.062,0xc6bfaf)
   k.sign('COMPU LIFE',...p(x,y,.468),1.144,.246,a,ink,null)
   for(const f of fenster){
     const {u,w}=f,h=sill(u)
     kreuz(s,f,h,cap,frame,.71)
     for(const z of [h-.046,cap+.026])box(u,z,.439,w+.136,.093,.162,0xcbb799)
     box(u,level+.147,.402,w*.629,.134,.061,anthrazit)
   }
   const u=parts[0].u
   for(let i=0;i<2;i++){
     box(u,level+1.192+i*.318,.468,.608,.304,.157,0xa6a195,6)
     box(u,level+1.233+i*.318,.555,.463,.033,.021,0x595957)
   }
   return true
 }
 if(id===1441523){
   box(m,cap+.506,.822,w+.077,.183,1.682,0x393941)
   for(const x of [m-2.92,m,m+2.92])box(x,cap+.402,.935,1.773,.034,.102,creme,12)
 }
 if(id===1441576&&shop.name==='Spa Suite'){
   sturz(s,m,w,cap,sign)
   const {u:x,w:b}=parts.at(-1)
   s.slab(x,b,cap+.486,.463,0xb9afa0,37)
   for(let i=1;i<=4;i++)box(x,level+i*.606,.465,b,.019,.017,0x8f8474)
   tuch(s,fenster[1].u+1.172,4.443,cap,.637,.136,0x32614d,false)
   const u=tuer.u
   box(u,cap-.138,.347,1.131,.248,.085,0x365644)
   k.sign('Spa Suite',...p(u,cap-.139,.396),1.013,.158,a,creme,null)
   return true
 }
 if(id===1441577){
   // Verschlossene Front mit verbleibender Gardinenschiene und
   // halbhohem Sichtschutz. Vorzone und Lampen schon in bahnhofost.
   for(const {u,w} of fenster){
     const y=sill(u)+.743
     box(u,y,.326,w-.053,.029,.031,bronze)
     for(let j=0;j<9;j++){
       const x=u+(j-4)*(w-.093)/9
       box(x,y-.303,j%2?.292:.307,(w-.093)/9,.599,.025,j%2?0xa8a196:0xded8c5)
     }
     box(u,y-.536,.333,w-.093,.036,.016,0x986a59)
   }
   const x=tuer.u,y=s.at(x,.57)+1.462
   for(const side of [-1,1])for(let i=-1;i<=1;i++){
     const u=x+i*.263
     k.wire(...p(u-side*.119,y-.592,.323),...p(u+side*.119,y+.592,.323),.016,bronze)
   }
 }
 if(id===1441578){
   sturz(s,m,w,cap,stone)
   for(const {u,w} of fenster){
     const h=sill(u)
     kreuz(s,{u,w},h,cap,0xe4dfcf)
     box(u,h-.066,.424,w+.042,.123,.181,frame)
     for(let i=0;i<7;i++)box(u,h+.053+i*.083,.319,w-.125,.077,.068,0xbec1b2,0,.19)
   }
   const x=tuer.u+1.166
   box(x,level+1.57,.416,.878,.421,.072,0xf0e7d6)
   k.sign('Sozialdienst',...p(x,level+1.63,.463),.763,.147,a,ink,null)
   k.sign('REGION TRACHSELWALD',...p(x,level+1.478,.463),.774,.077,a,ink,null)
   return true
 }
 if(id===1441542&&shop.address==='Bahnhofstrasse 5'&&kind!=='shoes'){
   post(s,shop,fenster,m,w,cap,level)
   return true
 }
 if(id===1441556){
   sturz(s,m,w,cap,sign)
   reisebuero(s,fenster,tuer,level,cap)
   return true
 }
 if(id===1441602){
   // Kleine Freifläche zwischen Leuchttafel und Putz erhalten.
   sturz(s,m,w,cap,stone)
   box(m-.49,cap+.238,.439,3.482,.444,.103,sign)
   k.sign('STÖCKLI',...p(m-.49,cap+.244,.501),1.763,.309,a,ink,null)
   for(const side of [-1,1])for(let i=0;i<3;i++){
     const u=m-.49+side*(1.046+i*.243)
     k.cyl(...p(u,cap+.25,.498),.083,.034,.083,ink,0,Math.PI/2,a)
   }
   holztuer(s,tuer,cap,0x965839)
   return true
 }
 if(id===9017436||id===502116807){
   // Konsole und zweifach abgestuftes Gewände am gemeinsamen Portal.
   const d=id===9017436?1:-1,x=m+d*(w*.5-1.348)
   for(let j=0;j<4;j++)box(x,cap+.091+j*.106,.497+j*.078,.277,.119,.223+j*.151,0xcebfac,37)
   for(const {type,u,w} of parts)if(type<-.65){
     box(u,level+.467,.445,w+.063,.91,.123,0xb3a694,37)
     box(u,level+.913,.457,w+.125,.063,.171,0xc9bcab,37)
   }
 }
 if(id===1441548){
   for(const [i,{u,w}] of fenster.entries()){
     box(u,cap-.317,.418,w,.064,.087,frame)
     box(u,cap-.149,.418,.041,.293,.079,frame)
     // Kleine Beschriftungskarte, ohne erfundene Angaben zu den Werken.
     const x=u+w*(i%2?.312:-.312),h=sill(u)+.312
     box(x,h,.335,.231,.148,.022,creme)
     for(let j=0;j<3;j++)box(x,h+.042-j*.033,.346,j===0?.181:.12,.013,.013,anthrazit)
   }
 }
 if(id===1441554||id===1441552){
   // Kleine Holz- und Messingeinlage am Pfeiler der Doppelhaustüre.
   if(id===1441554){
     const u=parts[8].u,y=level+1.67
     k.cyl(...p(u,y,.43),.575,.085,.575,0x674933,0,Math.PI/2,a)
     k.cyl(...p(u,y,.478),.249,.053,.249,bronze,0,Math.PI/2,a)
     for(let j=0;j<12;j++){
       const dx=Math.sin(j*Math.PI/6),dy=Math.cos(j*Math.PI/6)
       k.wire(...p(u+dx*.152,y+dy*.152,.484),...p(u+dx*.238,y+dy*.238,.484),.03,bronze)
     }
   }
   for(const f of fenster){
     kreuz(s,f,sill(f.u),cap,0xdcd4bb,.658)
     box(f.u,sill(f.u)-.051,.418,f.w+.133,.118,.203,0xa89a84,37)
   }
 }
 if(id===1441604&&kind==='cafe'){
   for(const f of fenster){
     const {u,w}=f,h=sill(u)
     kreuz(s,f,h,cap,creme,.574)
     for(const side of [-1,1]){
       const x=u+side*(w*.5+.167)
       box(x,(h+cap)/2,.436,.292,cap-h,.071,0x57604b,35)
       for(const d of [-.41,.41])box(x,h+(cap-h)*(.5+d),.478,.288,.083,.034,0x414735)
     }
     blueten(s,u,h+.057,w*.721,0x615946,0xc13037)
   }
   const x=m+w*.5-.253,h=cap+.583
   k.wire(...p(x,h,.111),...p(x,h,1.375),.055,anthrazit)
   k.wire(...p(x,h+.34,.113),...p(x,h,1.137),.046,anthrazit)
   k.cyl(...p(x,h-.421,.969),.852,.131,.852,0x654532,0,Math.PI/2,a+Math.PI/2)
   for(const d of [-1,1]){
     const winkel=a+d*Math.PI/2
     k.cyl(...p(x+d*.069,h-.421,.969),.76,.035,.76,creme,0,Math.PI/2,winkel)
     k.sign('Rössli',...p(x+d*.093,h-.421,.969),.672,.216,winkel,0x624939,null)
   }
 }
 if(id===1441604&&kind==='food')streifen(fenster,cap-.297,frame)
 if(id===1441546){
   sturz(s,m,w,cap,sign)
   pura(s,fenster,tuer,level,cap)
   return true
 }
 if(id===1441549){
   streifen(fenster,cap-.321,creme)
   const {u,w}=fenster[0]
   box(u,sill(u)-.074,.419,w+.184,.142,.197,0x978c7a)
 }
 if(id===3071677){
   streifen(fenster,cap-.298,frame)
   const {u,w}=fenster[2],y=level+1.645
   for(const d of [-1,1]){
     const x=u+w*.178*d
     box(x,y,.341,.594,.863,.034,creme)
     box(x,y+.302,.363,.562,.2,.021,sign)
     k.sign(d===1?'KEBAP':'PIZZA',...p(x,y+.302,.382),.47,.136,a,ink,null)
     for(let j=0;j<6;j++)box(x-.041,y+.132-j*.089,.371,j%2?.374:.452,.024,.018,anthrazit)
   }
 }
 return false
}
