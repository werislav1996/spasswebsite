import {black,charcoal,steel,light,paper,white,ox,red} from './world-ink.js'
import {ausgabe} from './swiss-zuerich-ausgabe.js'

const P=Math.PI,R=P/2,holz=0x995d34,nuss=0x623a29,messing=0xd4a357,licht=0xffdc97,
 meer=0x296463,kalt=0xc1ecf4,blau=0x325471,fliese=0x81aaa5

// Das Türblatt und alle Beschläge hängen in derselben bewegten Gruppe.
// Positive Längsrichtung ist stets die Griffseite der bestehenden Türen.
export function wohnungstuer(k,t){
 const {box:B,cyl:C,wire:W}=k
 const quer=t.w>t.d,l=quer?t.w:t.d,tiefe=(quer?t.d:t.w)*.5,u=t.y-t.h/2
 const ort=(a,h,v)=>[t.x+(quer?a:v),u+h,t.z+(quer?v:a)]
 const teil=(a,h,v,L,H,D,c,stil=0)=>B(...ort(a,h,v),quer?L:D,H,quer?D:L,c,stil)
 if(t.from==='Schlafraum'){
  const bild=k.stamp('Letten am Abend',1.42,(g,w,h)=>{
   g.scale(w/100,h/70)
   const f=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)}
   f(0,0,100,70,'#fec890');f(0,42,100,28,'#40788b')
   g.fillStyle='#fff3c2';g.beginPath();g.arc(72,19,10,0,2*P);g.fill()
   for(let j=0;j<9;j++){
    const y=23+j*7%13
    f(j*12,y,12,42-y,j%2?'#483845':'#6a4140')
    f(j*12+3,y+3,3,4,'#ffcf88')
    f(j*12,48+j*7%17,7,1.3,'#98bac0')
   }
   for(const x of [23,34]){f(x,12,8,25,'#3d3845');f(x+2,8,4,4,'#483845');f(x+3,3,2,6,'#312d3a')}
   f(0,41,100,3,'#282c37');f(73,45,4,10,'#f3b477')
  },65)
  teil(0,1.64,tiefe+.026,.616,.452,.039,nuss,19)
  teil(0,1.64,tiefe+.05,.578,.419,.016,paper)
  k.poster(bild,...ort(0,1.64,tiefe+.062),.53,.369,0)
 }
 if(t.from==='Diele'&&t.to==='Stockflur'){
  for(const s of [-1,1]){
   C(...ort(0,1.548,s*(tiefe+.021)),.071,.053,.071,messing,0,R)
   C(...ort(0,1.548,s*(tiefe+.051)),.032,.01,.032,black,0,R)
  }
  // Die Kette ist ausgehängt und bleibt beim Öffnen auf der Innenseite.
  teil(l*.292,1.378,-tiefe-.031,.265,.063,.039,messing)
  teil(l*.292,1.378,-tiefe-.053,.209,.014,.007,nuss)
  for(let i=0;i<6;i++)k.halo(...ort(.397-i*.008,1.35-i*.033,-tiefe-.061),.03,.044,.023,messing)
 }
 if(t.to==='Hofstiege'||t.to==='Garderobe'){
  for(const s of [-1,1]){
   teil(0,1.713,s*(tiefe+.024),l*.565,.512,.04,meer,6)
   teil(0,1.713,s*(tiefe+.049),l*.483,.434,.011,kalt,12)
   for(const a of [-.115,.115])teil(a,1.713,s*(tiefe+.06),.015,.435,.015,light)
  }
 }
 if(t.phase===1)for(const s of [-1,1]){
  const v=s*(tiefe+.093)
  W(...ort(l*.39,1.088,s*tiefe),...ort(l*.39,1.088,v),.044,messing)
  W(...ort(l*.39,1.088,v),...ort(l*.265,1.088,v),.036,messing)
 }
}

function zuhause(k,m){
 const {box:B,cyl:C,flat:F,wire:W}=k
 // Offener Bogen auf dem Küchentisch, bereits umgeblätterte Ecke.
 const tisch=m.props.find(b=>b.room==='Küche'&&b.type==='tisch')
 const tischY=tisch.y-tisch.h/2+.795
 ausgabe(k,tisch.x,tischY,tisch.z-.142,.712,.506,tisch.angle)
 // Kühles Licht vom Programm, darunter der warme Lichtkegel der
 // Pendelleuchte auf Martins Zeitung und der angebrochenen Tasse.
 F(tisch.x-.16,tischY+.003,tisch.z+.28,.54,.93,licht,13)
 C(tisch.x-.21,tischY+.017,tisch.z+.41,.252,.025,.252,paper)
 C(tisch.x-.21,tischY+.086,tisch.z+.41,.139,.132,.139,meer)
 C(tisch.x-.21,tischY+.154,tisch.z+.41,.121,.006,.121,0x4a2c20)
 k.halo(tisch.x-.288,tischY+.093,tisch.z+.41,.094,.096,.018,meer,6)
 for(let i=0;i<5;i++)B(tisch.x+.023*Math.sin(i*4),tischY+.012,tisch.z+.35+i*.041,.019,.013,.023,holz)
 B(8.6,13.921,.157,1.64,.072,.128,nuss)
 B(8.6,13.873,.159,1.5,.024,.086,licht,12)
 F(8.6,12.954,.388,1.67,.532,licht,13)
 F(8.62,12.031,1.04,2.18,1.53,licht,13)
 B(tisch.x+.245,tischY+.018,tisch.z-.423,.047,.027,.126,0xede2c8,14,0,.17,.26)
 // Der rote Rotstiftstrich folgt der Drehung des Pults an der Westwand.
 const pult=m.props.find(b=>b.room==='Korrekturplatz'&&b.type==='pult')
 const x=pult.x+.117,y=pult.y-pult.h/2+.795,z=pult.z-.594
 ausgabe(k,x,y,z,.549,.389,pult.angle)
 B(x-.026,y+.008,z+.031,.006,.004,.274,red)
 B(x+.016,y+.01,z-.119,.073,.004,.007,red,0,.33)
 B(x+.069,y+.01,z-.142,.052,.004,.006,red,0,-.42)
 B(x+.118,y+.01,z-.161,.007,.004,.106,red)
 C(7.438,12.057,.681,.301,.108,.301,meer)
 C(7.438,12.117,.681,.322,.035,.322,paper)
 C(7.438,12.138,.681,.261,.014,.261,0x825336)
 for(let j=0;j<7;j++)k.ell(7.438+.091*Math.cos(j),12.15,.681+.091*Math.sin(j),.047,.033,.039,holz)
 // Schlafzimmer und Hof haben unterschiedlich temperierte Türlichter.
 for(const [X,Z,A,farbe] of [[12.05,5.02,0,licht],[12.578,6.505,-R,kalt],[16.116,6.505,-R,kalt]]){
  B(X,14.704,Z,.671,.159,.136,meer,6,0,A)
  B(X,14.686,Z,.577,.108,.147,farbe,12,0,A)
  F(X,12.018,Z,.976,1.35,farbe,13,A)
 }
 B(8.129,12.014,7.704,1.052,.019,.625,0x593627,14)
 for(let j=-4;j<=4;j++)B(8.129+j*.103,12.026,7.704,.033,.009,.558,0xb28755,14)
 // Nachtlektüre am Bett, ohne die freie Sicht zum Ausrüstungskoffer zu ändern.
 const nacht=m.props.find(b=>b.room==='Schlafraum'&&b.type==='nacht')
 if(nacht){
  // Das Nachtmöbel enthält den beleuchteten Fuss links vom Buch.
  const X=nacht.x-.14,Z=nacht.z,Y=nacht.y+nacht.h/2
  C(X,Y-.004,Z,.179,.025,.179,nuss)
  W(X,Y,Z,X,Y+.393,Z,.035,messing)
  C(X,Y+.406,Z,.282,.192,.282,licht,12)
  C(X,Y+.513,Z,.286,.018,.286,nuss)
 }
 // Kleiderhaken und Regenschirme am Hofausgang.
 C(15.786,12.242,7.609,.231,.472,.231,meer)
 for(const s of [-1,1]){
  W(15.786,12.226,7.609,15.786+s*.083,12.985,7.609,.04,nuss)
  k.halo(15.786+s*.086,12.987,7.609,.09,.117,.041,messing)
 }
 // Leselicht und Wäscheklammern an der überdeckten Loggia.
 B(3.141,14.207,-.187,.241,.141,.218,charcoal)
 B(3.141,14.092,-.187,.176,.119,.174,licht,12)
 W(.206,14.343,-1.977,5.545,14.343,-1.977,.014,steel)
 for(let j=0;j<5;j++)B(1.87+j*.394,14.33,-1.977,.043,.112,.028,j%2?ox:holz)
}

function nasszone(k,m){
 const {box:B,cyl:C,wire:W}=k
 const lavabo=m.props.find(o=>o.room==='Bad'&&o.type==='bad')
 const x=lavabo.x
 // Das über dem Lavabo reservierte Wandfeld enthält Spiegel, Leuchte und
 // Flaschenbord. Die grüne Fuge läuft unter dem ganzen Waschplatz durch.
 B(x,13.102,.094,1.371,.236,.028,fliese,3)
 B(x+.594,13.157,.128,.111,.119,.051,paper)
 C(x+.594,13.16,.16,.056,.015,.056,charcoal,0,R)
 B(x+.446,13.012,.571,.142,.131,.094,meer)
 C(x+.446,13.106,.571,.054,.061,.054,paper)
 B(18.468,12.016,4.195,1.786,.026,1.192,0xb9cdc0,3)
 B(18.473,12.035,4.452,.391,.016,.29,steel,6)
 for(let i=-2;i<=2;i++)B(18.473+i*.065,12.046,4.452,.034,.007,.219,charcoal)
 B(18.455,13.1,4.781,1.874,2.2,.04,fliese,3)
 W(18.778,12.944,4.657,18.778,14.131,4.657,.039,steel)
 W(18.778,14.115,4.658,18.778,14.115,4.284,.039,steel)
 C(18.778,14.087,4.273,.241,.055,.241,light)
 C(18.778,14.053,4.273,.219,.018,.219,charcoal)
 B(18.778,12.994,4.667,.287,.075,.129,steel)
 for(const X of [18.693,18.866])C(X,12.996,4.591,.063,.039,.063,X<18.7?ox:blau,0,R)
 // Aufputzleitungen vom Wandanschluss zur Maschine.
 for(const Z of [3.026,3.343]){
  W(19.347,12.47,Z,19.347,13.247,Z,.042,light)
  W(19.347,13.234,Z,19.17,13.234,Z,.043,steel)
  B(19.228,13.274,Z,.099,.033,.047,Z>3.2?ox:blau)
  W(19.162,13.229,Z,19.201,12.928,Z,.032,charcoal)
 }
}

function nachbarn(k){
 const {box:B,cyl:C,wire:W}=k
 // Die geschlossene Zimmertür liegt vor dem eigenen Hofanbau, nicht vor
 // dem Treppenhaus. Dessen rückwärtige Fassade behält das volle Mauerwerk.
 B(12.161,13.123,12.903,.971,2.246,.042,0x865136,19)
 for(const s of [-1,1])B(12.161+s*.52,13.133,12.863,.082,2.267,.097,nuss,19)
 B(12.161,14.289,12.863,1.121,.094,.097,nuss)
 for(let j=-2;j<=2;j++)B(12.161,12.426+j*.053,12.872,.58,.022,.024,charcoal)
 B(12.498,13.11,12.85,.14,.039,.076,messing)
 // Schlüssel und Jacke in der Eingangsnische, freie Türbewegung an T009.
 B(11.506,13.604,9.43,.108,.173,.861,nuss)
 for(let j=0;j<3;j++)W(11.53,13.594,9.136+j*.28,11.665,13.706,9.136+j*.28,.032,messing)
 B(11.606,13.151,9.438,.169,.873,.396,blau,14)
 B(11.653,13.276,9.243,.112,.544,.101,blau,14,.08)
 B(12.426,13.39,8.253,1.674,.883,.065,fliese,3)
 B(12.416,13.958,8.387,1.663,.651,.331,meer,6)
 B(12.416,13.616,8.411,1.54,.036,.271,licht,12)
 for(const X of [12.136,12.696])B(X,13.95,8.554,.023,.629,.023,nuss)
 C(12.959,13.028,8.565,.199,.119,.199,ox)
 W(11.954,12.973,8.36,11.954,13.177,8.36,.029,steel)
 W(11.954,13.172,8.36,11.954,13.172,8.55,.027,steel)
 k.flat(14.469,12.017,10.342,2.18,1.986,0xb77247,14,.035)
 for(let i=0;i<3;i++)k.flat(13.648+i*.111,12.019,10.368,.056,1.846,0xe7b671,14,.035)
}

function untergeschoss(k,m){
 const {box:B,wire:W,cyl:C,flat:F,sign:S}=k
 // Wegweiser stehen erst an den tatsächlichen Abzweigen im Erdgeschoss.
 // Von der Haustreppe kommt man von Norden, vom Hof aus von Süden.
 for(const s of [-1,1]){
  const z=18.95+s*1.346
  B(-4.463,2.177,z,.407,.528,.074,meer)
  W(-4.667,2.412,z,-4.282,2.412,z,.03,steel)
  k.quad(-4.465,2.208,z+s*.043,.138,.208,1,paper,0,0,s<0?P:0)
  k.halo(-4.465,2.144,z+s*.058,.107,.102,.025,blau)
  B(-4.465,2.264,z+s*.056,.083,.016,.014,meer)
 }
 // Die Vor- und Rücklaufleitungen kommen aus dem Hausanschluss und enden
 // am Verteiler. Die Beschriftung verspricht keine begehbaren Abteile.
 for(const [i,farbe] of [ox,blau].entries()){
  const h=2.643+i*.151,Z=17.313+i*.168,X=-9.54+i*.19
  W(-4.811,h,Z,X,h,Z,.082,farbe)
  W(X,h,Z,X,h,20.534,.082,farbe)
  W(X,h,20.534,-6.123+i*.27,h,20.534,.082,farbe)
  W(-6.123+i*.27,h,20.534,-6.123+i*.27,2.07,20.534,.071,farbe)
  W(X,h,Z,-15.476,h,Z,.055,steel)
 }
 for(let j=0;j<4;j++)B(-9.611+j*1.384,2.711,17.397,.062,.32,.386,steel)
 for(const q of m.props.filter(q=>q.type==='maschine'&&q.room==='Waschküche')){
  const Z=q.z-q.d*.5-.07
  W(q.x+.167,.255,Z,q.x+.167,1.302,Z,.071,steel)
  W(q.x+.167,1.302,Z,q.x+.167,1.302,q.z-.188,.052,charcoal)
  W(q.x+.167,1.302,q.z-.188,q.x+.167,.922,q.z-.188,.046,charcoal)
  W(q.x+.167,.272,Z,-17.916,.272,Z,.089,light)
 }
 // Ausziehbare Leine hoch am Rand, ausserhalb der Wendefläche.
 for(const X of [-12.923,-11.219]){
  B(X,2.416,15.869,.206,.296,.193,meer)
  W(X,2.422,15.908,X,2.422,17.198,.026,steel)
  W(X,2.422,17.198,X,3.107,17.198,.028,steel)
 }
 for(let i=0;i<4;i++){
  const z=16.121+i*.312
  W(-12.923,2.408,z,-11.219,2.408,z,.016,paper)
  if(i%2===0)B(-12.369+i*.355,2.133,z,.497,.555,.028,i?fliese:paper,14)
  for(const dx of [-.202,.202])B(-12.369+i*.355+dx,2.402,z,.045,.079,.036,holz)
 }
 // Lüftung über dem offenen Fahrquerschnitt, Entwässerung vor den Toren.
 for(const x of [-78.5,-62,-38]){
  B(x,4.668,128,.413,.391,29.47,steel,6)
  for(let j=0;j<4;j++){
   const z=116.2+j*7.423
   B(x,4.437,z,.447,.127,1.623,charcoal,6)
   for(let l=-3;l<=3;l++)B(x,4.361,z+l*.187,.408,.027,.044,light)
  }
 }
 for(const X of [-81.38,-32.7]){
  B(X,.009,128,.326,.017,9.79,charcoal)
  for(let j=0;j<24;j++)B(X,.021,123.427+j*.393,.306,.014,.161,steel,7)
 }
 // Ohne seitliche Lücke vom gemauerten Schacht bis zur Glasbrüstung.
 B(-77.02,.824,110.26,9.861,.187,1.344,0x6f7976,17)
 B(-77.02,.932,109.866,9.853,.028,.181,charcoal,7)
 for(let j=0;j<4;j++)B(-77.02,.957,109.804+j*.041,9.819,.029,.021,steel)
 for(let j=0;j<25;j++)B(-81.819+j*.396,2.717,110.265,.056,.071,1.38,steel)
 for(const Z of [109.739,110.813])B(-77.02,2.663,Z,9.892,.098,.097,meer)
 for(let j=0;j<3;j++){
  const X=-80.338+j*3.295
  B(X,2.216,109.698,.811,.147,.129,meer)
  B(X,2.184,109.773,.717,.08,.038,kalt,12)
 }
 // Zwei kleine Markierungen reichen bis zur echten Fluchtöffnung.
 S('AUSGANG',-49.2,3.273,144.755,1.809,.286,P,paper,meer,0,0,34)
 F(-49.2,.022,140.86,1.41,.73,meer)
}

function wohnhof(k,m){
 const {box:B,wire:W,cyl:C,flat:F,sign:S}=k
 const band=(x,z,X,Z,w,h,f,stil=5)=>{
  const a=Math.atan2(X-x,Z-z)
  F((X+x)*.5,h,(Z+z)*.5,w,Math.hypot(X-x,Z-z),f,stil,a)
 }
 // Beide Wege führen tatsächlich bis an die Parkfelder. Helles Pflaster
 // liegt auf der Quartierseite, der dunkle Streifen führt zur Garage.
 band(-16.82,59.1,-16.82,80.09,2.664,.023,0xcabb9a)
 // An den Tonnen westlich vorbei, dann östlich am parkierten Dienstwagen
 // entlang. Der letzte Knick fluchtet mit der Tür der Einkaufshalle.
 band(-16.82,79.57,-21.97,97.351,2.664,.024,0xcabb9a)
 band(-21.966,96.379,-17.68,108.989,2.664,.025,0xcabb9a)
 band(-17.68,108.446,-17.68,128.732,2.664,.026,0xcabb9a)
 band(-19.012,127.4,2.49,127.4,2.664,.027,0xcabb9a)
 band(-20.08,80.12,-25.518,96.768,3.011,.022,0x676765,4)
 band(-25.518,96.53,-25.518,127.98,3.011,.023,0x676765,4)
 for(let j=0;j<6;j++)band(-23.182,98.369+j*4.39,-23.182,100.369+j*4.39,.106,.035,0xe3cca1,0)
 const trog=m.solids.find(b=>b.haus==='pflanztrog')
 for(const v of [-1,1])B(trog.x+v*.644,1.106,trog.z,.066,1.314,.077,meer)
 B(trog.x,1.639,trog.z,1.828,.68,.096,meer)
 S('QUARTIER   ↑',trog.x,1.774,trog.z-.055,1.556,.206,P,paper,meer,0,0,33)
 S('P   GARAGE   ↗',trog.x,1.482,trog.z-.055,1.556,.207,P,paper,blau,0,0,33)
 // Baumränder und Sitzplätze, in der Mitte bleibt die Hofquerung frei.
 for(const q of m.solids.filter(b=>b.zuerich==='beet')){
  F(q.x,.026,q.z,q.w+.599,q.d+.59,0xb4a988,5)
  for(const s of [-1,1])B(q.x+s*(q.w*.5+.062),.061,q.z,.108,.122,q.d+.216,0xafaa9d,17)
 }
 for(const [X,Z] of [[-36.45,83.125],[-28.25,73.4],[31.558,58.698]]){
  F(X,.022,Z,3.876,5.081,0x817565,5)
 }
 for(let j=0;j<3;j++){
  const X=-37.034,Z=81.629+j*1.524
  B(X,.717,Z,.158,1.433,1.449,nuss,19)
  for(let i=-1;i<=1;i++)k.ell(X+.022,1.404,Z+i*.439,.612,.554,.663,0x46613b)
 }
 for(const x of [-22.481,-20.271])for(let j=0;j<4;j++){
  const z=57.61+j*1.293
  W(x,.028,z,x,.518,z,.045,steel)
  W(x,.518,z,x+.18,.518,z,.045,steel)
 }
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){
  const X=30.149+j*.979,Z=57.218+i*.976
  B(X,.041,Z,.963,.056,.96,(i+j)%3?0x38695d:0x956341,14)
 }
 C(30.66,.196,59.54,.381,.256,.381,0xd9b054)
 C(30.66,.333,59.54,.417,.036,.417,ox)
}

export function hausdetails(k,m){
 const {box:B,cyl:C,wire:W}=k
 zuhause(k,m)
 nasszone(k,m)
 nachbarn(k)
 untergeschoss(k,m)
 wohnhof(k,m)
 for(const b of m.solids)if(b.haus){
  const {x,y,z,w,h,d}=b
  switch(b.haus){
   case 'duschwand':
    B(x,y,z,w,h,d,0x82bcc2,8)
    for(const s of [-1,1])B(x,y,z+s*d/2,.065,h,.045,steel)
    for(const v of [-1,1])B(x,y+v*h/2,z,.064,.047,d,steel)
    break
   case 'privat':
    B(x,y,z,w,h,d,0xaf9983,17)
    B(x,y+h*.5,z,w+.18,.161,d+.23,charcoal)
    for(let j=0;j<4;j++){
     const Y=j*4+2.146,Z=z+d/2+.056
     B(x,Y,Z,.833,.844,.104,charcoal,6)
     B(x,Y,Z+.061,.692,.686,.034,j===3?0xffd896:0x6c8380,j===3?12:6)
     for(let i=-2;i<=2;i++)B(x,Y+i*.123,Z+.085,.692,.022,.02,light)
    }
    break
   case 'putzschrank':
    B(x,y,z,w,h,d,meer,6)
    for(const s of [-1,1]){
     B(x+w*.5,y,z+s*.291,.043,h-.089,.548,0x457f78,6)
     for(let j=0;j<5;j++)B(x+w*.5+.034,y+.566+j*.049,z+s*.291,.03,.018,.319,charcoal)
     B(x+w*.5+.047,y-.011,z+s*.087,.063,.215,.039,light)
    }
    break
   case 'kochnische':
    B(x,y,z,w,h,d,holz,19)
    B(x,y+h/2,z,w,.053,d+.023,paper)
    B(x-.451,y+h/2+.032,z,.545,.024,.337,steel)
    B(x+.427,y+h/2+.034,z,.578,.027,.398,charcoal)
    for(let j=-1;j<=1;j++)B(x+j*.547,y,z+d/2,.522,h-.108,.034,0xb98f64,19)
    break
   case 'klapptisch':
    B(x,y+h/2-.037,z,w,.074,d,0xd7b486,19)
    for(const X of [x-w*.4,x+w*.4]){
     B(X,y,z,.062,h,.062,steel)
     W(X,.517,z+.256,X,.852,z-.231,.04,steel)
    }
    for(let j=0;j<3;j++)B(x-.443,h+.046+j*.068,z,.553,.081,.378,j%2?blau:paper,14)
    break
   case 'waeschekorb':
    B(x,y,z,w,h,d,0xb58259,19)
    for(let j=0;j<5;j++)B(x,.12+j*.103,z,w+.025,.021,d+.02,nuss)
    k.ell(x,h,z,.588,.182,.491,paper)
    break
   case 'lichtschacht':case 'wange':B(x,y,z,w,h,d,0x7d7b72,17);break
   case 'pflanztrog':
    B(x,y,z,w,h,d,0xa17b58,17)
    for(let j=0;j<5;j++)k.ell(x+(j-2)*.319,h+.032,z,.521,.527,.729,j%2?meer:0x4a6738)
    break
   case 'container':
    B(x,y,z,w,h,d,0x40564e,6)
    B(x,h,z,w+.063,.095,d+.079,meer)
    B(x+w*.5,y+.133,z,.043,.219,.528,paper)
    for(const s of [-1,1])C(x+w*.41,.089,z+s*.465,.177,.233,.177,charcoal,0,0,0,R)
    break
   case 'spielgeraet':
    for(let i=0;i<4;i++)k.halo(x,.136+i*.087,z,.26,.063,.26,steel,0,R)
    B(x,.627,z,w,.422,d,ox)
    B(x,.843,z-.409,.425,.384,.384,0xf3b345)
    W(x-.37,.914,z-.235,x+.37,.914,z-.235,.053,meer)
    C(x,.829,z+.136,.429,.087,.429,meer)
    break
  }
 }
}
