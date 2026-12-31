// Osthälfte der Bahnhofstrasse. Fassadenkanten aus bahnhofshops.js,
// Pflastergrenzen nach SWISSIMAGE 2024. Details nach den Strassenansichten
// Juni 2023 und Sept. 2013 (Zufahrt Posthof). Staffage und Masse angenähert.
import {site} from './platzmodell.js'
import {bahnhofshops} from './bahnhofshops.js'

const pi=Math.PI,rot=0x762e3a,rost=0x934636,hell=0xe8dfca,grau=0x8e8a80,
 eisen=0x373834,gruen=0x365344,laub=0x5c7d41,stein=0xc2b9a7
const wand=nummer=>bahnhofshops.find(s=>s.address==='Bahnhofstrasse '+nummer).wall
function front(model,n){
 const [x,z,X,Z]=wand(n)
 return site(model,x,z,Math.atan2(z-Z,X-x))
}

// Das Geländemodell bildet den Höhenversatz vor dem Laden als geneigte
// Fläche ab. Eine gemeinsame Folge von Auftritten für Mesh und Gehprobe.
// Nummer, Anfang und Ende des Podests, Tiefe, Höhe, Stufen, Auftritt, Steigung.
const eingang=[
 [1,3.97,7.42,1.16,5.777,2,.34,.138],
 [4,6.08,8.67,.84,5.153,1,.36,.128],
 [8,6.13,8.37,.99,5.186,2,.35,.158],
 [9,.1,8.24,1.271,6.228,8,.245,.174],
 [11,.14,13.91,1.63,6.461,10,.319,.172],
 [13,.12,9.54,1.87,5.197,4,.362,.13],
 [15,.12,16.8,1.68,5.308,5,.367,.149],
 [17,4.37,7.91,1.12,4.612,2,.31,.155],
 [19,1.63,4.58,1.02,4.708,3,.304,.152],
 [21,4.36,8.58,.93,4.234,2,.33,.158],
 [22,3.66,5.59,.87,3.36,2,.32,.119],
 [24,.1,7.27,.965,3.056,2,.33,.138]
]
export function ostStufen(add){
 for(const [nr,l,r,d,h,n,b,s] of eingang){
   const [x,z,X,Z]=wand(nr),len=Math.hypot(X-x,Z-z),c=(X-x)/len,q=(Z-z)/len
   const p=(u,v)=>[x+c*u-q*v,z+q*u+c*v]
   for(let i=0;i<=n;i++){
     const v=i?d+(i-1)*b:.01,t=d+i*b
     add([...p(l,v),...p(r,v),...p(r,t),...p(l,t)],'stone',()=>h-i*s)
   }
 }
}

export function ostVorplatz(){
 const a=[]
 const part=(surface,...r)=>a.push({surface,type:surface==='garden'?'garden':'yard',rings:[r]})
 // Der dreieckige Grünstreifen schliesst die Ecke an der Nummer 6.
 part('garden',36.61,-200.01,37.02,-201.52,40.96,-202.26,43.43,-202.7,44.82,-205.57,
   49.65,-203.64,50.02,-201.54,49.69,-200.52,37.27,-199.19)
 part('gravel',31.31,-198.96,30.71,-210.66,39.6,-209.91,44.9,-208.01,43.23,-202.86,36.79,-201.71,36.28,-199.42)
 // Verlag, Treppen und Gasthof.
 part('apron',-34,-176.31,10,-176,8.9,-184.18,-34,-181.02)
 part('slabs',-36.1,-196.84,-50.64,-197.71,-50.66,-195.12,-36.3,-194.45)
 part('slabs',10.67,-198.62,26.81,-199.47,26.97,-197.33,10.96,-196.36)
 part('garden',10.41,-198.5,8.18,-215.32,6.84,-215.2,8.54,-196.25,10.63,-196.37)
 part('drive',-33.4,-200.47,-25.78,-200.68,-25.76,-206.28,-20.89,-206.28,-20.89,-209.06,6.74,-209.15,8.48,-196.32,-33.79,-193.55)
 part('garden',-22.81,-197.16,-14.19,-197.9,-14.25,-196.15,-22.94,-195.59)
 part('garden',-9.31,-198.31,1.54,-199.11,1.72,-197.25,-9.17,-196.47)
 // Die kleine Fläche mit Sitzbank und Pflanzkisten besteht aus Kies,
 // Baumstreifen, einem Plattenband vor der Fassade und einer Zufahrt.
 part('gravel',-79.73,-204.04,-59.81,-204.55,-59.26,-191.87,-79.65,-190.52)
 part('slabs',-79.6,-204.13,-59.47,-204.58,-59.41,-202.54,-79.54,-202.19)
 part('drive',-59.89,-207.62,-55.95,-207.64,-55.35,-192.22,-59.17,-191.98)
 part('garden',-79.02,-193.71,-71.76,-194.19,-71.6,-191.02,-78.92,-190.57)
 part('garden',-69.98,-194.32,-65.27,-194.59,-65.07,-191.45,-69.86,-191.12)
 part('garden',-63.01,-194.81,-59.11,-195.08,-58.97,-191.94,-62.88,-191.67)
 // Einfriedungen an den Nummern 1 und 23. Vorplatz der Passage.
 part('garden',85.41,-187.91,94.11,-185.16,94.66,-183.84,90.4,-182.03,91.37,-177.81,87.27,-176.88)
 part('slabs',31.54,-178.8,32.91,-184.38,36.72,-188.38,62.09,-189.73,75.46,-189.29,75.39,-186.52,
   72.15,-185.5,57.23,-186.73,51.84,-182.09,41.85,-182.97,36.52,-178.42)
 part('garden',-128.26,-176.54,-122.19,-176.47,-122.23,-172.37,-124.9,-172.24,-125.18,-166.24,-128.13,-166.23)
 part('garden',-117.28,-174.69,-112.53,-174.81,-112.41,-172.77,-117.2,-172.52)
 part('drive',-128.2,-177.57,-110.24,-177.71,-109.97,-174.77,-117.57,-174.72,-117.51,-172.44,-121.87,-172.22,-121.97,-176.55,-128.2,-176.64)
 return a
}

function handlauf(s,u,v,t){
 const {rod,rise}=s
 const y=rise(u,v),h=rise(u,t)
 rod([u,y-.05,v],[u,y+.93,v],.044,grau)
 rod([u,h-.05,t],[u,h+.93,t],.044,grau)
 rod([u,y+.93,v],[u,h+.93,t],.052,grau)
 s.block(u,(v+t)/2,.054,t-v)
}

function blumen({box,k,pt},u,h,v,b,farbe=0xce3e42){
 box(u,h+.09,v,b,.194,.298,0x835b43,19)
 box(u,h+.165,v,b+.03,.052,.329,0x9e6c4b)
 for(let i=0;i<5;i++){
   const d=u+(i-2)*b*.187
   k.ell(...pt(d,h+.244,v),b*.271,.197,.31,i%2?laub:gruen,32)
   k.ell(...pt(d,h+.321+.058*Math.sin(i*7+u),v+.061),.17,.138,.151,i%3?farbe:0xfaabba)
 }
}
function kasten(model,x,z,a,w,d,c,kunst=false){
 const {pt,box,block,k,rise}=site(model,x,z,a)
 for(const u of [-w*.38,w*.38])for(const v of [-d*.37,d*.37])
   box(u,.03+rise(u,v)/2,v,.144,.17-rise(u,v),.134,eisen)
 box(0,.402,0,w,.599,d,c)
 box(0,.683,0,w+.036,.071,d+.036,c)
 box(0,.724,0,w-.097,.035,d-.097,0x614234)
 for(const v of [d/2,-d/2])for(const u of [-w*.337,w*.337])box(u,.388,v,.179,.074,.047,eisen)
 if(kunst){
   for(let j=-1;j<=1;j++){
     box(.22*j,.805,0,.044,.19,.041,eisen)
     k.ell(...pt(.22*j,.926,0),.212,.212,.175,0xb6ae97,37)
   }
 }else for(let i=0;i<10;i++){
   const u=(i%5-2)*w*.179,v=i<5?d*.19:-d*.19
   k.ell(...pt(u,.8,v),.32,.215,.352,i%2?laub:gruen,32)
   k.ell(...pt(u,.883+.093*Math.cos(u*9+v),v),.207,.169,.192,i%3?0xcd3442:0xeb7c71)
 }
 block(0,0,w,d)
}
function tafel(model,x,z,a,wort,holz){
 const {box,pt,k,block}=site(model,x,z,a)
 for(const d of [-1,1]){
   box(0,.577,d*.142,.644,.876,.057,holz,19,d*.24)
   for(const u of [-.344,.344])box(u,.523,d*.162,.051,1.135,.056,holz,19,d*.24)
   box(0,.587,d*.179,.576,.781,.042,eisen,0,d*.24)
   k.sign(wort,...pt(0,.787,d*.154),.545,.145,a+(d<0?pi:0),hell,eisen,0,.24)
   for(let i=0;i<5;i++)box(0,.602-i*.066,d*(.203+i*.016),i%2?.274:.435,.017,.009,hell)
 }
 block(0,0,.71,.576)
}

// Weinrotes Tragwerk der abgewinkelten Passage. Eine Scheibe je Feld
// hat Endprofil, Untergurt und Zugstange. Die Schräge endet über den Türen.
function passage(model,bistro){
 const {kit:k}=model
 const kanten=[[31.49,-178.9],[36.47,-178.49],[41.85,-183.02],[51.81,-182.19],[57.2,-186.81],[72.34,-185.57]]
 for(let j=1;j<kanten.length;j++){
   const [x,z]=kanten[j],[X,Z]=kanten[j-1],a=Math.atan2(z-Z,X-x)
   const {box,rod,pt}=site(model,x,z,a)
   const b=Math.hypot(X-x,Z-z),n=Math.round(b/1.18),p=b/n
   const h=8.43-model.height(x,z),d=1.35,m=Math.atan2(.64,d)
   box(b/2,h-.651,d+.27,b,.135,.092,rot)
   box(b/2,h-.838,d+.27,b,.058,.084,rot)
   box(b/2,h-.839,.35,b,.079,.115,rot)
   for(let i=0;i<=n;i++){
     const u=i*p
     box(u,h-.317,.27+d/2,.065,.069,Math.hypot(d,.64)+.06,rot,0,m)
     box(u,h-.741,d+.27,.057,.208,.068,rot)
     box(u,h-.84,.27+d/2,.064,.05,d+.057,rot)
     if(i===n)continue
     box(u+p/2,h-.324,.27+d/2,p-.032,.027,Math.hypot(d,.64),0x8da5a0,8,m)
     box(u+p/2,h-.743,d+.27,p-.034,.177,.024,0x9cb9bc,8)
     // Die beiden mittleren Felder bleiben über dem Türschild frei.
     const leuchte=j===3&&i<n/2?i%2===0:i%2===1
     if(leuchte)k.cyl(...pt(u+p/2,h-.913,.86),.344,.13,.344,0xffe4ad,12)
     if(i%3===0)rod([u,h-.873,.34],[u,h-.861,d+.26],.072,rot)
   }
 }
 // Der Streifen am Seiteneingang wird zum Hof hin von einem Bügel gefasst.
 const rand=site(model,33.31,-184.39,-2.283)
 for(const u of [0,1.63,3.26]){
   const h=rand.rise(u,0)
   rand.rod([u,h-.03,0],[u,h+.885,0],.044,grau)
 }
 for(const h of [.367,.88])rand.rod([0,h,0],[3.26,h+rand.rise(3.26,0),0],.052,grau)
 rand.block(1.63,0,3.26,.068)
 // Freistehende Stele mit durchgehendem Aluminiummantel und Schildern.
 const sign=site(model,49.7,-187.64,-2.64)
 sign.box(0,.045,0,1.43,.245,.478,0x68624f,37)
 sign.box(0,1.987,0,1.297,3.719,.278,grau)
 sign.box(0,2.063,0,1.243,3.501,.302,hell)
 sign.block(0,0,1.44,.47)
 for(const d of [-1,1]){
   const label=(name,y,ink,paper,h=.21)=>k.sign(name,...sign.pt(0,y,d*.165),1.142,h,sign.a+(d<0?pi:0),ink,paper)
   label('POST',3.417,rot,hell,.346)
   label('ZÄNTRUM',3.102,rot,hell,.238)
   label('DIE POST',2.665,eisen,0xf6c03a)
   label('DENNER',2.39,hell,0xbb3334)
   label('Tiefenbacher',2.113,0xf1efe6,rot)
   label('BEKB',1.838,hell,0x314766)
   label('Café',1.562,eisen,0xe6c087)
   for(const h of [.48,.79,1.11,1.403])sign.box(0,h,d*.155,1.147,.027,.014,grau)
 }
 // Glasvordach gegenüber, mit Mauerankern und schmalen Unterzügen.
 const s=front(model,4)
 s.box(4.75,3.332,.69,9.49,.044,1.417,0xc1cfc7,8,.117)
 s.box(4.75,3.264,1.38,9.51,.075,.067,gruen)
 for(let u=.07;u<9.61;u+=1.348){
   s.rod([u,3.408,.026],[u,3.281,1.39],.052,grau)
   s.rod([u,3.042,.081],[u,3.337,.837],.045,grau)
 }
 bistro(model,67.42,-187.78,3.054,false)
 bistro(model,70.16,-187.48,2.908,false)
 tafel(model,58.51,-188.68,-2.82,'Aktion',grau)
}

function gasthaus(model,bench){
 const s=front(model,8),{pt,k,box,xy}=s
 const door=s.rise(7.24,.58)
 // Fünf Doppelfenster mit grünen Klappläden. Die Wandblende liegt
 // vor dem Verputz und endet unter dem tiefsten Punkt des Dachüberstands.
 box(7.228,4.748,.021,14.228,3.363,.078,0xd5bd96)
 for(let i=0;i<5;i++){
   const u=1.684+2.772*i
   box(u,4.897,.089,1.548,1.976,.139,0xa59478)
   box(u,4.898,.163,1.269,1.751,.033,0x405663,i===3?34:36)
   box(u,4.934,.183,.061,1.733,.041,hell)
   box(u,5.214,.182,1.25,.057,.042,hell)
   box(u,3.956,.157,1.689,.142,.359,0xb19f88)
   for(const d of [-1,1]){
     box(u+d*1.036,4.902,.127,.524,1.912,.116,0x51704b,35)
     for(const j of [-1,1])box(u+d*.835,4.906+j*.684,.193,.082,.164,.058,eisen)
   }
 }
 for(const [i,u] of [1,3.07,5.27,9.21,11.45,13.51].entries()){
   blumen(s,u,door+.891,.628,i%2?1.16:1.09,i%3?0xbb5053:0xda64a1)
   box(u,door+1.736,.408,.045,1.614,.052,hell)
   box(u,door+1.986,.417,1.35,.054,.044,hell)
 }
 for(const u of [6.033,8.44]){
   box(u,door+1.66,.49,.437,.593,.139,eisen)
   box(u,door+1.657,.562,.344,.453,.019,hell)
   for(let i=0;i<5;i++)box(u,door+1.772-.054*i,.58,.231,.019,.009,grau)
   box(u,door+2.446,.59,.208,.259,.17,0xfbe5ac,12)
   box(u,door+2.605,.585,.282,.077,.243,eisen)
   box(u,door+2.546,.432,.045,.056,.179,eisen)
   k.cyl(...pt(u,s.rise(u,1.1)+.234,1.1),.394,.487,.394,eisen)
   k.ell(...pt(u,s.rise(u,1.1)+.851,1.1),.54,.91,.541,0x587234,32)
 }
 bench(model,...xy(3.35,.986),s.a,0x937461)
 tafel(model,...xy(5.16,1.64),-.206,'Menu',0xa27547)
 tafel(model,...xy(9.24,1.58),.53,'Café',0xa27547)
 const f=site(model,...xy(13.47,1.363),s.a)
 k.cyl(...f.pt(0,.381,0),.671,.875,.671,0x855b3d,19)
 for(const h of [.114,.558,.809])k.cyl(...f.pt(0,h,0),.709,.044,.709,eisen)
 k.ell(...f.pt(0,.887,0),.708,.31,.713,laub,32)
 f.block(0,0,.67,.67)
 // Vertikaler alter Ausleger am linken Eck. Keine waagrechte Markise
 // vor den Fenstern. Das Tuch hängt seitlich über der kleinen Terrasse.
 box(.102,3.514,.86,.154,2.104,.527,eisen)
 for(const d of [-1,1]){
   box(.105,3.514+d*.825,.354,.079,.091,.758,eisen)
   for(const [i,c] of [...'DANCING'].entries()){
     k.sign(c,...pt(.102+d*.089,4.352-i*.274,.86),.317,.251,s.a+d*pi/2,eisen,hell)
   }
 }
 const a=site(model,27.314,-202.41,pi/2+.061)
 for(let i=0;i<22;i++)a.box(i*.23-2.42,2.785,.51,.232,.05,2.87,i%2?0xab8258:0xe6d1ab,0,.225)
 for(const u of [-2.47,2.52]){
   a.rod([u,a.rise(u,1.89),1.89],[u,2.479,1.89],.063,grau)
   a.rod([u,2.479,1.89],[u,3.102,-.89],.059,grau)
   a.block(u,1.89,.078,.078)
 }
}
const anstrich=new Map([
 [1441543,0xe1cda5],[502117191,0xe2dfc7],[1441538,0xddcbb8],[1441541,0xd9bcb5],
 [1441577,0xd5bd96],[1441540,0xe0dad2],[1441576,0xdba385],[1441523,0xf2e3c9],
 [1441524,0xbbc3aa],[160016953,0xded8cd],[190277048,0xe6e1d8],[1441528,0xf0eae5],
 [1441573,0xd5c6a8],[1441572,0xe4c0a1]
])
export function bahnhofOstTon(id){return anstrich.get(id)}

// Vor der Krone liegt der Schaft vor der Schale. Zwei konische Ringe
// rahmen den Spiegel ein. Die Steigleitung reicht ganz bis zum Sockel.
function krone(model){
 const {k,pt,box,rod,block,a}=site(model,-42.92,-194.28,-.054)
 k.cyl(...pt(0,.105,0),.898,.328,.898,grau,37)
 k.ell(...pt(0,.376,0),1.83,.613,1.83,0x999080,37)
 k.cyl(...pt(0,.654,0),1.783,.061,1.783,0x496f6b)
 for(let i=0;i<14;i++){
   const b=i*2*pi/14,u=Math.sin(b),v=Math.cos(b)
   k.box(...pt(.865*u,.55,.865*v),.411,.428,.135,0xbbb2a2,37,.396,a+b)
   k.box(...pt(.942*u,.762,.942*v),.45,.092,.171,0xd4cbbb,37,0,a+b)
 }
 box(0,.74,.965,.414,1.791,.402,0xa19887,37)
 box(0,1.631,.968,.527,.138,.534,stein,37)
 box(0,.774,.965,.492,.143,.479,grau,37)
 rod([0,1.414,.824],[0,1.414,.295],.081,0x696655)
 rod([0,1.416,.307],[0,1.321,.307],.092,0x696655)
 k.wire(...pt(0,1.32,.31),...pt(0,.691,.31),.029,0x9cc9cf,'tube',12)
 k.halo(...pt(0,.692,.31),.441,.441,.234,0xa8c7bc,0,pi/2,a)
 block(0,.077,1.888,2.235)
 const s=front(model,14)
 // Fachwerk und Dachfenster in der Giebelwand. Die äusseren Läden
 // liegen bei u=3.31 bzw. 10.43, mit über 40 cm Luft zur Dachunterseite.
 s.box(6.859,6.725,.112,9.238,.121,.131,grau,19)
 for(const u of [4.324,6.846,9.368]){
   s.box(u,7.403,.104,1.278,1.476,.163,0x9c9281)
   s.box(u,7.421,.199,1.046,1.357,.044,0x506571,34)
   s.box(u,7.415,.228,.073,1.388,.052,hell)
   s.box(u,7.602,.224,1.076,.066,.041,hell)
   s.box(u,6.655,.127,1.359,.122,.321,stein)
   for(const d of [-1,1]){
     s.box(u+.885*d,7.425,.143,.424,1.377,.114,gruen,35)
     s.box(u+.885*d,7.424,.205,.071,.136,.023,hell,0,0,pi*.201)
   }
 }
 s.box(6.836,8.229,.1,7.315,.142,.163,grau,19)
 for(const u of [5.436,6.851,8.264])s.box(u,9.005,.102,.122,1.488,.16,grau,19)
 for(const [u,w] of [[1.322,1.34],[3.53,1.405],[7.27,1.327],[9.425,1.19],[10.55,1.073],[12.487,1.173]]){
   for(const j of [.95,1.699,2.289])s.box(u,j,.425,w*.923,.038,.041,hell)
   s.box(u,1.655,.424,.063,1.856,.038,hell)
 }
 for(const u of [.47,2.406,4.547,6.343,8.392,11.526,13.366]){
   s.box(u,1.614,.444,.484,1.861,.079,0x2b5542,35)
   for(const h of [.93,2.273])s.box(u,h,.489,.481,.052,.034,gruen)
 }
 for(const u of [4.908,6.074]){
   s.box(u,2.223,.462,.117,.236,.162,eisen)
   s.box(u,2.227,.543,.077,.139,.042,0xffe9b8,12)
 }
 s.box(5.519,1.169,.302,1.128,2.207,.094,0x8c5c37,19)
 for(const u of [5.247,5.795]){
   s.box(u,.67,.353,.47,.948,.062,0x633d27,19)
   s.box(u,.67,.381,.403,.881,.036,0x995c32,19)
 }
 s.box(6.004,1.187,.416,.041,.26,.057,0xc69b55)
 s.box(5.519,1.795,.373,.678,.681,.037,0x674b38)
 s.box(5.519,1.795,.394,.575,.574,.028,eisen)
 k.sign('Krone',...s.pt(5.519,1.81,.425),.49,.117,s.a,hell,eisen)
 // Offene Seitenlauben, seitlich versetzte Geländer und profilierte Stützen.
 for(const [u,w] of [[-1.061,2.011],[14.909,2.27]]){
   s.box(u,2.942,-.676,w,.18,1.649,stein,37)
   for(const d of [-1,1]){
     const t=u+d*w*.461,b=s.rise(t,.051)-.126
     s.box(t,(b+4.37)/2,.05,.132,4.37-b,.146,grau,19)
   }
   for(const y of [.07,3.05]){
     s.box(u,y+.809,.073,w,.119,.131,hell)
     s.box(u,y+.123,.073,w,.213,.114,hell)
     for(let i=0;i<11;i++){
        const v=u+w*((i+.5)/11-.5)
        s.box(v,y+.467,.073,.087,.632,.094,hell)
        s.box(v,y+.53,.073,.128,.182,.095,hell)
     }
   }
   s.block(u,.075,w,.15)
 }
}

// Der Metallrahmen trägt die Rankpflanzen. Sitzfläche und Betonsockel
// sind auf einer Höhe, die Füsse nehmen das Quergefälle auf.
function kiesplatz(model){
 const s=site(model,-69.63,-200.47,.017),{box,block,k,pt,rod,rise}=s
 for(const [u,w] of [[-3.547,6.071],[3.999,5.181]]){
   box(u,.419,0,w,.125,.585,0x654332,19)
   box(u,.635,-.231,w,.381,.143,stein,37)
   block(u,0,w,.601)
 }
 for(const u of [-6.36,-4.24,-2.12,-.761,1.65,4.24,6.36]){
   const h=rise(u,0)-.14
   box(u,(h+.393)/2,0,.428,.393-h,.467,grau,37)
   box(u,1.39,-.177,.055,2.31,.071,grau)
   box(u,2.566,0,.052,.063,1.276,grau)
   if(Math.abs(u)<6)rod([u,.77,-.177],[u+.47,2.612,-.177],.027,gruen)
 }
 for(const d of [-.576,0,.576])box(0,2.561,d,13.191,.067,.061,grau)
 for(let i=0;i<23;i++){
   const u=-6.31+i*.57,d=Math.sin(i*17)*.329
   k.ell(...pt(u,2.602,d),.854,.231+.14*Math.sin(i),.735,i%2?laub:0x788946,32)
   if(i%3!==0)k.ell(...pt(u+.067,2.584,d+.289),.36,.156,.33,i%2?0xdfcfcc:0xf0cfc5)
 }
 kasten(model,-75.15,-196.18,.037,1.419,.871,0x348446)
 kasten(model,-71.9,-196.79,.211,1.319,.863,0xe2ac25,true)
 kasten(model,-69.3,-196.38,-.056,1.206,.812,0xd26033,true)
 kasten(model,-73.66,-194.35,.092,1.595,.757,0xd9ae28)
 for(const [x,z] of [[-63.1,-195.58],[-60.59,-195.76]]){
   const p=site(model,x,z,.075)
   p.box(0,.159,0,1.702,.531,.497,stein,37)
   p.block(0,0,1.702,.5)
 }
 // Die Kronenpunkte im Geodatensatz fallen in die Randmaske des
 // Trottoirs. Die Stämme stehen in den beiden begrünten Streifen dahinter.
 for(const [x,z,h,w] of [[-75.72,-192.2,4.25,2.895],[-67.75,-192.47,5.75,3.364],[-61.7,-193.61,4.36,2.219]]){
   const y=model.height(x,z)
   model.ground.post(x,z,.169)
   k.cyl(x,y+1.203,z,.227,2.627,.227,0x644437,19)
   k.ell(x,y+h*.728,z,w*.887,h*.653,w*.872,0x51723b,32)
   for(let j=0;j<4;j++){
     const b=j*pi/2+x,dx=.277*w*Math.cos(b),dz=.273*w*Math.sin(b)
     k.wire(x,y+1.414,z,x+dx,y+h*.586,z+dz,.109,0x664438)
     k.ell(x+dx,y+h*(.613+.071*Math.sin(b)),z+dz,w*.677,h*.406,w*.68,j%2?0x708748:0x4e6734,32)
   }
 }
 // Zwei niedrige Poller, blauer Hydrant und Gräsersaum.
 for(const x of [-65.55,-65.01]){
   const p=site(model,x,-195.97,.143)
   p.box(0,.475,0,.164,1.014,.147,eisen)
   p.box(0,.957,0,.186,.075,.167,grau)
   p.block(0,0,.196,.177)
 }
 const q=site(model,-59.44,-192.57,0)
 k.cyl(...q.pt(0,.346,0),.16,.816,.16,0x304d97)
 k.ell(...q.pt(0,.72,0),.206,.214,.209,0x304d97)
 k.cyl(...q.pt(0,.706,.144),.166,.223,.166,0x304d97,0,pi/2)
 k.cyl(...q.pt(0,.706,.276),.142,.067,.142,grau,0,pi/2)
 q.block(0,.051,.22,.31)
 for(let i=0;i<46;i++){
   const u=-78.63+i*.415,z=-190.942-(u+78)*.075-.39*Math.cos(i*39)
   if(u> -71.57&&u< -69.99||u> -65.22&&u< -62.97)continue
   k.ell(u,model.height(u,z)+.069,z,.467,.228+.136*Math.sin(i*47),.53,laub,32)
 }
}

// Unter der Schaufensterfront von Chicorée trennt ein sehr langer heller
// Sitzblock die verglasten Achsen vom Gehweg. Vor den Türen bleiben Lücken.
function mode(model){
 const s=front(model,18)
 for(const [u,w] of [[1.123,2.14],[3.435,1.83],[5.745,2.01],[7.826,1.71],[9.62,1.75],
                     [11.322,1.631],[13.557,2.09],[16.291,2.08],[18.696,1.924]]){
   s.box(u,2.466,1.013,w,.064,1.303,0xd6d2c4,0,.119)
   s.box(u,2.339,1.659,w,.156,.051,0x716c64)
   for(const d of [-1,1])s.rod([u+d*w*.426,2.217,.394],[u+d*w*.426,2.367,1.611],.037,grau)
 }
 for(const u of [5.2,14.064]){
   s.k.ell(...s.pt(u,3.359,.144),1.345,.697,.322,0x20221e,0,0,s.a)
   s.k.sign('Chicorée',...s.pt(u,3.35,.317),1.128,.286,s.a,0x97c53a,null)
 }
 s.box(5.527,.352,1.575,6.926,.346,.558,stein,37)
 for(const u of [2.693,8.31])s.box(u,.072,1.575,.692,.302,.422,grau,37)
 s.block(5.527,1.575,6.926,.558)
 const m=front(model,21)
 m.box(6.58,2.646,.807,13.191,.163,1.666,0xe4dfd5)
 m.box(6.58,2.757,1.618,13.204,.283,.107,0xf0ebda)
 m.box(6.58,2.597,1.667,13.215,.111,.067,0xa42258)
 // Kleiderständer vor der östlichen Auslage.
 const {rod,box,block,k,pt}=m
 for(const u of [.884,3.189]){
   const b=m.rise(u,.82)
   rod([u,b+.036,.82],[u,1.614,.82],.038,grau)
   box(u,b+.082,.82,.045,.047,.545,grau)
   for(const v of [.609,1.03])k.ell(...pt(u,b+.048,v),.087,.103,.068,eisen)
 }
 rod([.81,1.611,.82],[3.25,1.611,.82],.042,grau)
 for(let j=0;j<14;j++){
   const u=1.023+j*.152,d=.743+.181*Math.sin(j*7)
   const c=[0xaf4044,0xb4beb6,0x39817d,0xe2ae45,0x5f373d][j%5]
   rod([u,1.608,.82],[u,1.443,.82],.029,eisen)
   box(u,1.455-d/2,.82,.109,d,.49,c,0,0,.039*Math.sin(j))
   box(u,1.317,.82,.125,.248,.552,c)
 }
 block(2.033,.82,2.406,.59)
 // Ornamentiertes Geländer vor der ehemaligen Papeterie.
 const b=front(model,22)
 b.box(4.524,3.155,.699,9.28,.194,1.519,0xd1c6ad,37)
 for(const u of [.195,4.187,8.794])b.rod([u,2.692,.388],[u,3.132,1.342],.102,grau)
 for(const h of [3.401,4.164])b.box(4.522,h,1.389,8.915,.048,.049,eisen)
 for(let i=0;i<=44;i++){
   const u=.118+.2*i
   b.box(u,3.695,1.39,.028,.91,.027,eisen)
   if(i%4===1)b.k.halo(...b.pt(u+.096,3.711,1.392),.191,.306,.171,eisen,0,0,b.a)
 }
 for(const u of [.122,8.922]){
   b.box(u,4.164,.753,.05,.046,1.302,eisen)
   b.box(u,3.401,.753,.049,.038,1.296,eisen)
   for(const v of [.16,.461,.765,1.083])b.box(u,3.699,v,.026,.91,.029,eisen)
 }
}

export function bahnhofOst(model,{bistro,bench}){
 passage(model,bistro)
 gasthaus(model,bench)
 krone(model)
 kiesplatz(model)
 mode(model)
 stirnseiten(model)
 treppen(model)
}

// Handläufe folgen den sichtbaren Auftritten. Der breite Treppenlauf
// der Nr. 11 und der kleine Vorbau von Nr. 9 liegen getrennt voneinander.
function treppen(model){
 for(const [nr,links,rechts] of [[9,.36,7.987],[11,2.12,11.92],[13,.45,8.94],
     [15,6.882],[17,4.934],[19,1.744,4.464],[21,8.412]]){
   const [,,,d,,n,b]=eingang.find(r=>r[0]===nr)
   const s=front(model,nr)
   handlauf(s,links,d-.113,d+n*b-.076)
   if(rechts)handlauf(s,rechts,d-.113,d+n*b-.076)
 }
 // Druckerei mit runder, seitlich vor der tiefen Fassade stehender Säule.
 const turm=site(model,10.88,-181.323,pi),{k,pt,box,block}=turm
 k.cyl(...pt(0,.263,0),.848,.736,.848,grau,37)
 k.cyl(...pt(0,1.819,0),.671,2.538,.671,hell)
 k.cyl(...pt(0,3.132,0),.719,.147,.719,grau)
 for(const d of [0,pi/2,-pi/2]){
   const u=.342*Math.sin(d),v=.342*Math.cos(d)
   k.sign('Unter-Emmentaler',...pt(u,1.835,v),2.304,.259,pi+d,0x33558e,hell,pi/2)
 }
 block(0,0,.824,.824)
 const druck=front(model,9)
 for(const u of [1.723,5.162,7.057])blumen(druck,u,druck.rise(u,.54)+1.022,.572,1.167)
 const elf=front(model,11)
 for(const u of [1.413,3.718,8.582,10.708])blumen(elf,u,elf.rise(u,.54)+.909,.57,1.501)
 kasten(model,-9.95,-181.51,.129,1.411,.746,0xe2ae2d)
 kasten(model,-9.08,-182.91,.062,1.444,.694,0xb6423b)
 // Schaukasten und frei stehende Werbetafel vor dem Studio.
 const studio=front(model,15)
 tafel(model,...studio.xy(8.088,4.309),-2.646,'Foto',eisen)
 for(let i=0;i<3;i++){
   const u=2.616+i*.602,h=studio.rise(u,.808)
   studio.box(u,h+.332,.743,.555,.693,.062,0x897153,0,-.261)
   studio.box(u,h+.333,.784,.499,.648,.041,hell,0,-.261)
   studio.box(u,h+.347,.82,.379,.47,.025,i===1?0x827568:0x607680,0,-.261)
 }
 // Balkon und Stockwerkleisten über dem Vorplatz. Die flache,
 // geschlossene Brüstung sitzt vor dem Obergeschoss, nicht im Erdgeschoss.
 // Das zweite Geländer der Strassenansicht läge im vermessenen Dach.
 // Nur der Balkon über dem Eingang bleibt unter der Traufe frei.
 {
   const u=7.323,w=3.089,h=3.188,tiefe=1.11
   elf.box(u,h,tiefe*.5,w,.181,tiefe+.15,stein,37)
   const n=Math.ceil(w/.149)
   for(let i=0;i<=n;i++)elf.box(u+(i/n-.5)*w,h+.563,tiefe,.022,.976,.032,eisen)
   elf.box(u,h+1.031,tiefe,w+.039,.052,.052,eisen)
   for(const side of [-1,1]){
     const x=u+w*.5*side
     elf.box(x,h+1.031,tiefe/2,.048,.048,tiefe,eisen)
     for(let i=1;i<=5;i++)elf.box(x,h+.563,tiefe*i/6,.023,.976,.031,eisen)
   }
 }
 // Das Vordach vor dem Coiffeur reicht rechts über die Durchfahrt.
 const s=front(model,12)
 s.box(4.972,2.993,1.23,11.241,.204,2.571,0xe0cbb7)
 s.box(4.972,3.362,2.475,11.252,.573,.154,0xce927a)
 s.box(4.972,3.662,2.475,11.281,.056,.193,hell)
 s.box(4.972,2.927,2.781,11.251,.122,.587,gruen,0,.168)
 s.box(4.972,2.827,3.063,11.251,.156,.072,gruen)
 for(const u of [-.394,2.507,6.687,10.279]){
   const h=s.rise(u,2.151)-.119
   s.box(u,(2.933+h)/2,2.151,.318,2.933-h,.324,0xb5a996,37)
   s.block(u,2.151,.316,.318)
 }
}

// Die Drahtzäune folgen den Mauerkronen, mit kurzen Feldern am Gefälle.
// Die Zwischenräume an den Hauseingängen sind begehbar.
function mauer(model,x,z,X,Z,hoch,voll){
 const w=Math.hypot(X-x,Z-z),s=site(model,x,z,Math.atan2(z-Z,X-x))
 const {rise,box,rod,block}=s,n=Math.ceil(w/1.87),b=w/n
 for(let i=0;i<n;i++){
   const u=(i+.5)*b,l=i*b,r=l+b
   const h=rise(l,0),H=rise(r,0),a=Math.atan2(H-h,b)
   box(u,(h+H+hoch-.19)/2,0,Math.hypot(H-h,b)+.026,hoch+.215,.267,0x918877,37,0,a)
   box(u,(h+H)/2+hoch,0,Math.hypot(H-h,b)+.023,.073,.303,stein,37,0,a)
   if(!voll)continue
   for(const y of [.148,.786])rod([l,h+hoch+y,0],[r,H+hoch+y,0],.035,eisen)
   for(let j=0;j<=10;j++){
     if(i&&j===0)continue
     const p=l+b*j/10,t=h+hoch+(H-h)*j/10
     box(p,t+.408,0,.024,.817,.024,eisen)
   }
 }
 block(w/2,0,w,.29)
}

function stirnseiten(model){
 mauer(model,-127.952,-176.626,-121.371,-176.762,.378,true)
 mauer(model,-117.751,-176.822,-110.28,-176.988,.31,true)
 mauer(model,-127.949,-176.457,-127.773,-167.314,.33,true)
 mauer(model,85.247,-187.413,93.936,-184.786,.34,true)
 mauer(model,-9.282,-196.631,1.43,-197.369,.107,true)
 mauer(model,36.79,-199.562,49.693,-200.51,.094,false)
 const {kit:k,height}=model
 for(const [x,z] of [[-121.087,-176.771],[-118.07,-176.816]]){
   const s=site(model,x,z,.028)
   s.box(0,.565,0,.549,1.482,.549,grau,37)
   s.box(0,1.311,0,.687,.137,.685,stein,37)
   k.ell(...s.pt(0,1.605,0),.473,.472,.472,grau,37)
   s.block(0,0,.582,.582)
 }
 for(const [x,z,n,d] of [[-127.319,-175.688,7,.741],[-117.35,-173.813,5,.962],
                        [85.864,-186.323,8,1.055],[38.87,-200.573,10,1.085]]){
   for(let i=0;i<n;i++){
     const X=x+i*d,Z=z+Math.sin(i*17)*.206+(x>80?.349:x>0?-.134:0)*i
     const h=height(X,Z)
     k.ell(X,h+.205,Z,.754+.394*Math.cos(i*17),.454+.192*Math.sin(i*9),.815,i%2?laub:gruen,32)
     if(i%3===1)k.ell(X,h+.381,Z,.306,.16,.321,i%4===1?0xe5b3b7:hell)
   }
 }
 // Verkaufstisch vor Haus 1 und kleiner Aushangkasten bei Créatif.
 const nr1=front(model,1),h=nr1.rise(1.934,.829)
 nr1.box(1.934,h+.587,.829,1.188,.064,.481,rost,19)
 for(const u of [1.48,2.388])nr1.box(u,h+.28,.83,.101,.597,.326,eisen)
 nr1.block(1.934,.828,1.172,.433)
 blumen(nr1,1.934,h+.624,.791,.65)
 const nr4=front(model,4),b=nr4.rise(3.326,.436)
 nr4.box(3.326,b+1.393,.484,.953,.683,.268,0x945332,19)
 nr4.box(3.326,b+1.393,.622,.881,.574,.029,0x714333)
 for(let i=0;i<4;i++)nr4.box(3.051+i*.19,b+1.264,.654,.132,.228,.046,i%2?gruen:hell,0,0,-.05*i)
 nr4.box(3.326,b+1.393,.707,.852,.555,.024,0x90caca,8)
}
