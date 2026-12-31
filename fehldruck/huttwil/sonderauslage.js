// Die Einrichtung ist eine Interpretation in der Tiefe der Schaufenster,
// keine Rekonstruktion der Räume. Quellen und Datierung an den Ladendaten.
// Von der Rückwand bei 6 cm bis zur Innenseite der Scheibe bei 37,3 cm.
const hell=0xeee9d9,stahl=0xb8b9b0,schwarz=0x27262b,messing=0xb98b43,
  holz=0x995c38,gruen=0x295349,ziegel=0xa34335,seiten=[-1,1]

function lichtschiene({k,p,box,a},u,w,top,farbe){
 box(u,top-.055,.183,w,.068,.148,farbe)
 for(const d of seiten){
   const x=u+d*w*.28
   k.cyl(...p(x,top-.138,.215),.115,.113,.115,farbe,0,0,a)
   k.cyl(...p(x,top-.201,.215),.093,.022,.093,0xffe5a7,12,0,a)
 }
}

function baer({k,p,a},x,y,ton){
 function fell(dx,h,v,w,t,d,c=ton){
   k.ell(...p(x+dx,y+h,v),w,t,d,c,0,0,a)
 }
 fell(0,.165,.211,.301,.309,.183)
 fell(0,.354,.209,.292,.253,.206)
 for(const r of seiten){
   fell(r*.112,.456,.187,.103,.106,.074)
   fell(r*.143,.202,.223,.107,.192,.107)
   fell(r*.105,.069,.283,.139,.124,.121)
   fell(r*.052,.379,.305,.024,.032,.017,schwarz)
 }
 fell(0,.319,.297,.127,.087,.067,hell)
 fell(0,.338,.328,.049,.037,.032,schwarz)
 fell(0,.23,.284,.19,.047,.057,ton===hell?ziegel:gruen)
}

// Die Filialaufnahme zeigt weisse Gondeln unter dunkler Decke, Regale
// mit Spielkartons und Plüschtieren. Die Verteilung auf die Fenster ist frei.
function buebu(s,u,w,y,h,i){
 const {box}=s
 box(u,y+h*.5,.082,w,h,.045,0x3b3940)
 lichtschiene(s,u,w,y+h,schwarz)
 const bunt=[0xa54336,0xc29638,0x2d7386,0x829e49,0x8b4b67,0xe28445]
 box(u,y+.071,.196,w-.08,.142,.23,0xb5b3ab)
 const n=Math.max(3,Math.floor(w/.364)),b=(w-.176)/n
 for(const d of seiten)box(u+d*(w/2-.052),y+.883,.189,.054,1.766,.244,hell)
 for(let j=0;j<3;j++){
   const t=y+.152+j*.576,spielzeug=(i+j)%3===1
   box(u,t,.21,w-.087,.057,.292,hell)
   for(let r=0;r<n;r++){
     const x=u+b*(r-(n-1)/2)
     if(spielzeug&&r%2===0)baer(s,x,t+.029,[0xb0774e,hell,0xcd935e][(i+r)%3])
     else{
       const a=(i+5*j+7*r)%6,q=.254+.059*(a%4)
       box(x,t+.029+q*.5,.207,b*.89,q,.173,bunt[a])
       box(x,t+.012+q*.816,.299,b*.764,.044,.021,hell)
       box(x,t+.029+q*.391,.302,b*.462,q*.421,.03,bunt[(a+3)%6])
     }
   }
 }
}

// Bahnhofstrasse 29a. Im Strassenbild nur der gemeinsame Bürobau.
// Keine angenommene zweite Reklame oder Schaufenster für die Kinderbörse.
function windfang({box},u,w,y,h,i){
 box(u,y+h*.5,.092,w,h,.048,0x354652)
 const n=Math.ceil(w/1.34),b=w/n
 for(let j=0;j<n;j++){
   const x=u+(j-(n-1)/2)*b
   box(x,y+h*.27,.214,b-.036,h*.53,.057,0xaebbb3)
   for(let r=0;r<5+((i+j)%3);r++)
     box(x,y+h-.361-r*.083,.224,b-.037,.068,.084,0xcac8bb,0,.52)
   if(j)box(x-b/2,y+h*.5,.214,.048,h,.11,0x554c46)
 }
 for(const t of [.204,.253])box(u,y+t,.335,w,.019,.014,0x8f3e37)
 if(i!==1)return
 box(u,y+.889,.281,.668,.83,.083,stahl)
 box(u,y+.889,.328,.597,.757,.023,0x534b48)
 for(const d of seiten){
   box(u+d*.136,y+.899,.346,.232,.368,.013,hell)
   for(let j=0;j<4;j++)box(u+d*.136,y+1.033-j*.051,.358,.18,.018,.01,j?schwarz:ziegel)
 }
}

function handwerk(s,u,w,y,h,i){
 const {k,p,box,a}=s
 box(u,y+h/2,.083,w,h,.05,0x5a4439,19)
 lichtschiene(s,u,w,y+h,gruen)
 const farben=[0xd7b26f,0xa95839,0x467378,0xe3d8bd,0x627a42]
 for(let j=0;j<2;j++){
   const t=y+.134+.657*j
   box(u,t,.214,w,.069,.288,holz,19)
   for(let r=-1;r<=1;r++){
     const x=u+r*w*.286,n=(r+1+i+j)%5,c=farben[n],q=.179+n*.041
     // Die drei Bogenfenster tragen verschiedene alte Beschriftungen
     // (staedtli.js). Filzhüte, Keramik und Vorratsgläser frei verteilt.
     if(i===1){
       k.cyl(...p(x,t+.109,.224),.129,.15,.124,holz,0,0,a)
       k.cyl(...p(x,t+.201,.224),.397,.038,.198,c,0,0,a)
       k.ell(...p(x,t+.231,.224),.259,.259,.18,c,0,0,a)
       k.cyl(...p(x,t+.244,.224),.264,.044,.187,j?gruen:ziegel,0,0,a)
       continue
     }
     if(i===5){
       const ton=[0x903a37,0xaf7837,0x536640][(r+1+j)%3]
       k.cyl(...p(x,t+.182,.221),.201,.296,.175,ton,0,0,a)
       k.cyl(...p(x,t+.341,.221),.216,.049,.193,messing,0,0,a)
       box(x,t+.177,.307,.143,.114,.017,hell)
       box(x,t+.173,.316,.084,.035,.014,ton)
       continue
     }
     k.cyl(...p(x,t+.067,.217),.173,.071,.177,c,0,0,a)
     k.ell(...p(x,t+.061+q/2,.217),.286,q,.218,c,0,0,a)
     k.cyl(...p(x,t+.087+q,.217),.124,.135,.118,c,0,0,a)
     k.cyl(...p(x,t+.149+q,.217),.17,.038,.157,messing,0,0,a)
     k.cyl(...p(x,t+.169+q,.217),.122,.012,.111,schwarz,0,0,a)
   }
 }
}

function mode(s,u,w,y,h,west){
 const {box}=s
 lichtschiene(s,u,w,y+h,hell)
 // Helle Gitterblende und kleiner gelber Aufsteller hinter dem Glas.
 box(u,y+.151,.319,w,.273,.089,0xa99376)
 for(let j=0;j<4;j++)box(u,y+.064+j*.047,.365,w-.12,.022,.011,0x544c44)
 const x=u+(west?1:-1)*(w/2-.298)
 box(x,y+.716,.314,.439,.802,.075,0xc18f27)
 box(x,y+.716,.355,.365,.735,.014,0xf2ce58)
 for(let j=0;j<4;j++)box(x,y+.917-j*.074,.366,j===2?.182:.296,.026,.011,0x453934)
 for(const r of seiten)box(x+r*.157,y+.301,.337,.039,.092,.036,schwarz)
}

// Vier eigenständige kleine Landschaftsdrucke in tiefen Wechselrahmen.
function galerie(s,u,w,y,h,i){
 const {k,box,poster}=s
 const hoch=i%2===0,breite=hoch?.694:1.164,hoehe=hoch?.81:.643
 const t=y+h*.484
 box(u,y+h/2,.083,w,h,.05,0xc8bda7)
 lichtschiene(s,u,w,y+h,schwarz)
 for(const d of seiten)box(u+d*breite*.328,y+h*.709,.14,.017,h*.501,.023,stahl)
 box(u,t,.169,breite+.172,hoehe+.172,.133,i<2?holz:schwarz)
 box(u,t,.239,breite+.102,hoehe+.102,.024,hell)
 const bild=k.stamp('Artdirekt '+i,breite/hoehe,(g,W,H)=>{
   const palette=[
     ['#a9baba','#ebc168','#726d76','#2c5146','#91a344'],
     ['#cba578','#ffe69e','#ac674b','#596458','#2e4542'],
     ['#b6b9ab','#fff4da','#597582','#354955','#d9b67b'],
     ['#333d5b','#ebd793','#6a6a8d','#282731','#8f4939']
   ][i%4]
   g.fillStyle=palette[0];g.fillRect(0,0,W,H)
   g.fillStyle=palette[1];g.beginPath()
   g.arc(W*(i<2?.727:.333),H*.232,H*.124,0,Math.PI*2);g.fill()
   for(let j=0;j<3;j++){
     g.fillStyle=palette[j+2];g.beginPath();g.moveTo(0,H)
     for(let r=0;r<=9;r++){
       const q=.389+j*.214+Math.sin(r*.863+i+2*j)*.107
       g.lineTo(W*r/9,H*q)
     }
     g.lineTo(W,H);g.fill()
   }
 },120)
 poster(bild,u,t,.254,breite,hoehe)
 box(u,y+.064,.228,w,.113,.275,holz,19)
}

function gaststube(s,u,w,y,h,i,id){
 const {box,k,p,a}=s
 const baeren=id===1441552,roessli=id===1441604
 const ton=baeren?0x653f2e:roessli?gruen:0x8c3f33
 const quer=y+h*(roessli?.574:.658)
 // Die Vorhänge sitzen hinter dem Fensterkreuz. Das Messingrohr
 // liegt in den seitlichen Haltern unter dem horizontalen Spross.
 box(u,quer-.075,.271,w,.026,.038,messing)
 for(const d of seiten){
   const x=u+d*(w*.5-.123)
   box(x,(quer+y)/2,.223,.198,quer-y,.074,ton)
   box(x-d*.071,(quer+y)/2,.269,.047,quer-y,.036,roessli?0x77856f:0x9f654c)
   box(x,y+.39,.281,.204,.059,.046,messing)
 }
 if(baeren){
   const b=w/6
   for(let r=0;r<6;r++){
     const x=u+(r-2.5)*b,t=y+h-.113
     box(x,t,.297,b-.031,.199,.033,(i+r)%3?0xc4883e:0x8f4c2b)
     box(x,t-.126,.292,b,.047,.064,holz)
   }
 }else{
   const x=u+(i%4===1?-1:1)*w*.201
   box(x,y+h-.177,.278,.025,.351,.024,messing)
   k.cyl(...p(x,y+h-.333,.279),.103,.064,.103,messing,0,0,a)
   k.ell(...p(x,y+h-.428,.279),.231,.195,.164,0xffe0a1,12,0,a)
 }
}

function markt({box,k,p,a},u,w,y,h){
 box(u,y+h/2,.087,w,h,.054,0x403c32,19)
 const b=(w-.122)/4
 for(let j=0;j<3;j++){
   const t=y+.073+j*.407
   box(u,t,.209,w,.054,.293,gruen)
   for(let r=0;r<4;r++){
     const x=u+b*(r-1.5)
     const c=[0xc64833,0xe6ac49,0x779246,0x86373a,0xce7e31,0x697842][(r+j*2)%6]
     for(const d of seiten)box(x+d*(b/2-.047),t+.143,.201,.044,.232,.234,holz)
     box(x,t+.092,.2,b-.077,.074,.197,0xad7946)
     for(let n=0;n<4;n++){
       const q=x+b*(n-1.5)*.21
       k.ell(...p(q,t+.176+.022*(n%2),.235),.138,.166,.152,c,0,0,a)
       if(n%2)k.ell(...p(q-b*.094,t+.278,.179),.148,.132,.124,c,0,0,a)
     }
     box(x,t+.094,.321,b-.075,.129,.036,0xc08b4c,19)
     box(x,t+.085,.347,.154,.085,.023,hell)
   }
 }
}

function imbiss(s,u,w,y,h,i){
 const {box,k,p,a}=s
 box(u,y+h/2,.081,w,h,.042,0x66584d)
 box(u,y+.169,.214,w,.338,.29,0x595858,6)
 box(u,y+.142,.361,w,.085,.016,ziegel)
 if(i===1){
   // Abzug, abgewinkelte Haube, Fettfilter und Kochfeld.
   box(u,y+h-.252,.163,w*.481,.494,.172,stahl,6)
   box(u,y+h-.57,.188,w-.092,.215,.169,0x9f9f94,6,0.466)
   box(u,y+h-.685,.25,w-.084,.101,.204,stahl,6)
   for(let j=-3;j<=3;j++)box(u+j*.143,y+h-.761,.219,.105,.064,.138,schwarz)
   box(u,y+.47,.205,w-.195,.268,.257,schwarz,6)
   for(let j=-2;j<=2;j++)k.cyl(...p(u+j*.197,y+.428,.351),.064,.043,.064,stahl,0,Math.PI/2,a)
 }else{
   for(const d of seiten)box(u+d*(w/2-.055),y+.517,.301,.047,.406,.07,stahl)
   const b=(w-.137)/6
   for(let j=0;j<6;j++){
     const x=u+(j-2.5)*b
     box(x,y+.38,.21,b-.018,.106,.226,stahl,6)
     k.ell(...p(x,y+.446,.217),b*.824,.099,.161,
       [0x68873e,0xbd4332,0xa57349,0xe8d5aa,0xc48b33,0x85a54b][j],0,0,a)
   }
   box(u,y+.71,.218,w,.041,.271,stahl)
   box(u,y+.539,.342,w-.125,.327,.013,0x8bc5d6,8,0,.106)
 }
}

// Nur die passenden Geschäfte ersetzen. Insbesondere teilt sich Bübü
// das Haus mit dem Café, Regenbogen mit der Versicherung.
export function sonderauslage(s,shop,u,w,y,top,i){
 const {id,kind}=shop,h=top-y
 if(id===1441532&&kind==='toys')buebu(s,u,w,y,h,i)
 else if(id===1441531&&shop.from)windfang(s,u,w,y,h,i)
 else if(id===1441602)handwerk(s,u,w,y,h,i)
 else if(id===1441548)galerie(s,u,w,y,h,shop.bays.slice(0,i).filter(b=>b>0).length)
 else if(id===1441549)markt(s,u,w,y,h)
 else if(id===1441604&&kind==='food')metzg(s,u,w,y,h,i,true)
 else if(id===3071677)imbiss(s,u,w,y,h,i)
 else return false
 return true
}

export function innendetails(s,shop,u,w,y,top,i){
 const {id,kind}=shop,h=top-y
 if(id===9017436||id===502116807)mode(s,u,w,y,h,id===9017436)
 else if(kind==='cafe'&&(id===1441554||id===1441552||id===1441604))gaststube(s,u,w,y,h,i,id)
}

// Die zwei Metzgereien unterscheiden sich in Material und Alter.
// Rössli mit alter Waage, Flückiger mit hellem Rautenfeld und Holzrahmen.
export function metzg({k,p,box,a,poster},u,w,y,h,index,historisch){
 const rahmen=historisch?gruen:0x995331,alu=0x999a90
 const oben=y+h-(historisch?.405:.525)
 box(u,y+h/2,.085,w,h,.052,0xe8dcc1)
 const muster=k.stamp('Metzg Wand '+historisch,1.8,(g,W,H)=>{
   g.fillStyle=historisch?'#93a797':'#bca484'
   g.fillRect(0,0,W,H)
   g.translate(W*.5,H*.5)
   if(!historisch)g.rotate(Math.PI/4)
   const b=H/6
   for(let j=-9;j<9;j++)for(let r=-9;r<9;r++){
     g.fillStyle=(j+r)%2?'#e6d4b5':'#f2e5ca'
     g.fillRect(j*b,r*b,b-.97,b-.97)
   }
 },100)
 poster(muster,u,y+h*.5,.116,w-.047,h-.057)
 for(const d of seiten)box(u+d*(w*.5-.067),y+h/2,.18,.122,h,.158,rahmen,19)
 box(u,oben+.061,.225,w,.166,.148,rahmen)
 if(!historisch)k.sign(index?'KÄSE  ·  FRÜCHTE':'METZGEREI',...p(u,oben+.06,.308),w*.584,.109,a,hell,null)
 // Hängebalken mit Haken und paarweisen Würsten.
 box(u,oben-.086,.18,w-.134,.038,.082,alu)
 const n=historisch?3:6
 for(let j=0;j<n;j++){
   const x=u+(j-(n-1)*.5)*(w-.414)/n,t=oben-.188
   box(x,t+.041,.183,.016,.14,.023,schwarz)
   const v=.202+.052*((j+index)%3)
   for(const d of seiten){
     k.wire(...p(x,t,.183),...p(x+d*.059,t-.055,.192),.015,schwarz)
     k.ell(...p(x+d*.059,t-.046-v/2,.194),.093,v,.094,j%2?0x9e4330:0x682e29,0,0,a)
   }
 }
 box(u,y+.17,.218,w,.339,.289,rahmen,19)
 box(u,y+.31,.359,w,.049,.021,stahl)
 const b=(w-.185)/n
 for(let j=0;j<n;j++){
   const x=u+b*(j-(n-1)/2)
   box(x,y+.371,.217,b-.032,.062,.215,alu)
   if(index&&j%2===0){
     box(x,y+.459,.221,b*.693,.14,.154,0xe5b644)
   }else{
     for(let r=0;r<3;r++)
       k.ell(...p(x,y+.438+r*.047,.254-.034*r),b*.81,.073,.097,
         [0x983736,0xd38367,0x9f4e39][(j+index)%3],0,0,a)
   }
   box(x,y+.363,.348,.127,.071,.012,hell)
 }
 for(const d of seiten)box(u+d*(w*.5-.057),y+.506,.302,.057,.368,.081,alu)
 box(u,y+.704,.233,w,.054,.24,stahl)
 box(u,y+.507,.338,w-.136,.334,.012,0x8bc5d6,8,0,-.131)
 if(historisch){
   const x=u+.398
   box(x,y+.761,.245,.326,.074,.211,gruen)
   k.cyl(...p(x,y+.903,.243),.279,.148,.279,gruen,0,Math.PI/2,a)
   k.cyl(...p(x,y+.903,.315),.23,.027,.23,hell,0,Math.PI/2,a)
   k.wire(...p(x,y+.903,.331),...p(x-.053,y+.964,.331),.018,ziegel)
   box(x,y+1.055,.233,.396,.038,.231,stahl)
 }
}
