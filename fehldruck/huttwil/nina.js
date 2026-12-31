// Zwei stehende Regionalzüge in Huttwil. Längen und Wagenfolge nach
// BLS-Typenskizze RABe 525. Form, Ausrüstung, Ziel und Standorte sind
// eigene Spielmodelle. Alle lokalen Höhen beziehen sich auf die Schiene.
import {black,charcoal,slate,steel,white,paper} from '../druckbogen.js'
import {oberkante} from './gleisplan.js'

const gruen=0xc4da39,blau=0x165288,silber=0xc8cfd0,grau=0x676f73
const fenster=0x273941,rahmen=0x1d262c,blech=0xaab3b6,stahl=0x565f61
const half=Math.PI/2,seiten=[-1,1]
export const kontakt=oberkante+5.64
const station=new WeakMap()

// Eine geschlossene, nach vorne und zum Dach hin schmaler werdende
// Führerkanzel. Auch die seitlichen Dreiecksscheiben folgen der Flanke.
function kanzel({k,material,THREE:T,p,box,wire,gruppe,yaw,x,z,L,richtung,ziel,nr},f){
 const pos=[],farb=[]
 function dreieck(a,b,c,ton,art=54){
   for(const q of [a,b,c]){
     pos.push(q[0]-x,q[1],q[2]-z)
     farb.push(ton>>16&255,ton>>8&255,ton&255,art)
   }
 }
 function mantel(a,b,c,d,...opt){
   dreieck(a,b,d,...opt);dreieck(b,c,d,...opt)
 }
 const vorne=f===richtung,winkel=yaw+f*half
 const v=(a,h,b)=>p(f*(L-a),h,b)
 const stirn=h=>.595+.435*(h-1.48)
 function ring(h,a,w){
   const t=(s,d)=>v(s,h,d)
   return [t(3.45,-w),t(a+.38,-w),t(a+.092,-w+.169),t(a,-w+.393),
     t(a,w-.393),t(a+.092,w-.169),t(a+.38,w),t(3.45,w)]
 }
 let alt
 for(const [h,a,b,ton] of [[.26,.94,1.067,stahl],[.49,.648,1.329,stahl],[.614,.576,1.411,slate],
  [.79,.518,1.465,blau],[1.39,.559,1.485,gruen],[1.48,.595,1.485,gruen],
  [3.392,stirn(3.392),1.485,gruen],[3.59,1.564,1.383,gruen],
  [3.77,1.78,1.215,grau],[3.82,1.905,.989,grau]]){
   const neu=ring(h,a,b)
   if(alt)for(let i=0;i<neu.length;i++){
     const j=(i+1)%neu.length
     mantel(alt[i],alt[j],neu[j],neu[i],ton)
   }
   if(!alt||h===3.82)for(let i=1;i<neu.length-1;i++)dreieck(neu[0],neu[i],neu[i+1],ton)
   alt=neu
 }
 const g=(h,b,d=.018)=>v(stirn(h)-d,h,b)
 function front(t,u,w,h,ton,d,art){
   mantel(g(t,-w,d),g(t,w,d),g(u,h,d),g(u,-h,d),ton,art)
 }
 front(1.543,3.316,1.17,1.027,rahmen,.021,0)
 front(1.645,2.84,1.098,.972,0x233641,.035,34)
 front(2.893,3.232,.86,.86,black,.033,0)
 const anzeige=k.stamp('Zugziel '+ziel,5.92,(c,w,h)=>{
   c.fillStyle='#14191b';c.fillRect(0,0,w,h)
   c.fillStyle='#f5b350';c.textAlign='center';c.textBaseline='middle'
   c.font='bold '+Math.floor(h*.808)+'px Arial, sans-serif'
   c.fillText(ziel,w/2,h*.538,w*.972)
   c.fillStyle='#0a10102b'
   for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1)
 },68)
 k.poster(anzeige,...g(3.062,0,.048),1.682,.317,winkel,0,-Math.atan(.435))
 for(const d of seiten){
   const lo=(a,h,o=.007)=>v(a,h,(1.486+o)*d)
   mantel(lo(1.08,1.565),lo(2.80,1.565),lo(2.80,2.858),lo(1.69,2.858),rahmen,0)
   mantel(lo(1.192,1.638,.02),lo(2.719,1.638,.02),lo(2.719,2.773,.02),lo(1.747,2.773,.02),fenster,34)
   box(f*(L-3.179),1.922,d*1.486,.527,2.335,.037,slate)
   box(f*(L-3.179),1.922,d*1.507,.472,2.271,.033,silber,54)
   box(f*(L-3.178),2.197,d*1.53,.379,1.176,.021,fenster,34)
   box(f*(L-3.331),1.353,d*1.537,.067,.151,.045,black)
   // Doppeltes Scheibenwischergestänge vor der geneigten Scheibe.
   k.wire(...g(1.652,d*.696,.075),...g(2.01,d*.212,.075),.032,black)
   k.wire(...g(1.978,d*.12,.079),...g(2.126,d*.901,.079),.029,black)
   box(f*(L-.526),1.138,d*.889,.081,.298,.512,charcoal)
   for(const [j,r] of [[0,.219],[1,.116]]){
     const b=d*(.771+j*.239)
     k.cyl(...v(.473,1.132,b),r+.031,.05,r+.031,steel,0,half,winkel)
     k.cyl(...v(.44,1.132,b),r,.037,r,vorne?(j?0x909a9c:0xfff3be):(j?0xf1432c:slate),12,half,winkel)
   }
   // Schläuche, Bügel und Rangiertritte.
   wire([f*(L-.93),.576,d*.34],[f*(L-.45),.274,d*.22],.048,black)
   box(f*(L-1.62),.466,d*1.377,.556,.073,.235,slate)
   box(f*(L-3.165),.504,d*1.41,.689,.098,.201,stahl)
   box(f*(L-3.165),.337,d*1.402,.682,.052,.225,stahl)
 }
 box(f*(L-.549),.949,0,.102,.576,.611,black)
 box(f*(L-.267),.91,0,.494,.23,.261,stahl)
 box(f*(L-.048),.917,0,.094,.328,.436,slate)
 box(f*(L-.044),.917,0,.093,.182,.226,black)
 box(f*(L-1.541),3.436,0,.293,.142,.276,slate)
 box(f*(L-1.388),3.448,0,.034,.096,.183,vorne?white:charcoal,12)
 k.sign('bls',...v(.517,1.408,0),.476,.188,winkel,0x263638,gruen,0,0,48)
 k.sign(nr,...v(.511,1.379,f*.745),.462,.11,winkel,0x1b292f,gruen,0,0,34)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('lack',new T.BufferAttribute(new Uint8Array(farb),4,true))
 geo.computeVertexNormals();geo.computeBoundingSphere()
 const teil=new T.Mesh(geo,material(white,54))
 teil.name='NINA · Führerstand'
 gruppe.add(teil)
}

function drehgestell({box,p,k,yaw,raeder},u,motor){
 const r=motor?.39:.355
 box(u,.489,0,2.579,.205,1.947,charcoal)
 for(const i of seiten){
   const a=u+i*(motor?1.085:.962)
   k.cyl(...p(a,r,0),.158,1.994,.158,black,0,half,yaw)
   for(const d of seiten){
     raeder.push(p(a,0,d*.755))
     const rad=(t,b,m,col)=>k.cyl(...p(a,r,d*t),b,m,b,col,0,half,yaw)
     rad(.755,r*2,.151,steel)
     rad(.683,r*2+.055,.029,stahl)
     rad(.846,r*1.714,.064,0x393e42)
     rad(.892,.335,.088,slate)
     rad(1.036,.192,.239,0x292f32)
     box(a,.39,d*1.187,.373,.274,.162,grau)
     box(u,.496,d*1.204,2.012,.123,.142,stahl)
     for(let j=0;j<3;j++)k.cyl(...p(a-i*.446,.345+j*.085,d*1.134),.256,.065,.256,slate)
   }
 }
}

function fluegel({box,p,k,yaw},tuer,d,s){
 const t=tuer+s*.452
 box(t,1.723,d*1.502,.886,2.19,.055,gruen,54)
 box(t,1.954,d*1.53,.608,1.383,.038,rahmen)
 box(t,1.961,d*1.552,.539,1.268,.019,fenster,34)
 box(t,1.081,d*1.53,.207,.187,.028,steel)
 k.cyl(...p(t,1.08,d*1.553),.129,.041,.129,0x44783c,0,half,yaw)
}

function wagen(b,a,e,typ,i){
 const {box,k,p,yaw,richtung,ziel}=b
 const m=(a+e)/2,l=e-a,erste=i===1
 // Die Einsatztüren brauchen die tiefe Einstiegsstufe. Am übrigen
 // Wagenkasten bleibt der höhere Boden unter den Sitzen erhalten.
 const tuer=typ<0?a+4.36:typ>0?e-4.36:m-.074
 function boden(h,breite,hoehe){
   if(!b.fahrt)box(m,h,0,l,hoehe,breite,silber,54)
   else for(const [von,bis] of [[a,tuer-.9],[tuer+.9,e]])
     box((von+bis)/2,h,0,bis-von,hoehe,breite,silber,54)
 }
 boden(.802,2.916,.545)
 box(m,.573,0,l,.162,2.899,blau,54)
 boden(1.257,2.946,.376)
 box(m,2.982,0,l,.379,2.944,silber,54)
 box(m,3.264,0,l,.196,2.942,gruen,54)
 box(m,3.471,0,l,.241,2.872,grau)
 box(m,3.669,0,l,.195,2.582,grau)
 box(m,3.78,0,l,.084,1.97,grau)
 box(m,1.377,0,l,.135,2.78,charcoal)
 box(m,2.789,0,l,.109,2.781,0x787f7e)
 for(const d of seiten){
   box(m,3.521,d*1.34,l,.132,.232,grau,0,d*.746)
   box(m,3.718,d*1.155,l,.098,.373,grau,0,d*.39)
   box(m,3.344,d*1.457,l,.037,.057,steel)
   box(m,.475,d*1.351,l,.073,.157,slate)
 }
 // Über den Gelenken sind die Wagenkästen geschlossen.
 for(const u of [a+.044,e-.044])box(u,2.128,0,.092,1.511,2.91,grau)
 // Die Niederflureinstiege liegen in den Endwagen nach dem Führerstand,
 // im mittleren Wagen schliessen sie an das Abteil erster Klasse an.
 const fahrgast=(l,r,anzahl)=>{
   const w=(r-l)/anzahl
   for(let j=0;j<anzahl;j++){
     const u=l+(j+.5)*w
     for(const d of seiten){
       const spiegel=typ===1&&u<tuer&&j===anzahl-1&&d===1
       const breite=w-(spiegel?.4:.235)
       for(const s of [-1,1])box(u+s*(w-.113)/2,2.09,d*1.417,.125,1.439,.118,silber,54)
       // Die Fenster haben ein umlaufendes Profil, eine getönte Scheibe
       // und dahinter den leeren Fahrgastraum mit zwei Sitzreihen.
       for(const f of seiten){
         box(u+f*(breite-.053)/2,2.109,d*1.439,.077,1.3,.097,rahmen)
         box(u,2.109+f*.624,d*1.44,breite-.036,.084,.101,rahmen)
         box(u,2.109+f*.685,d*1.42,w,.053,.118,silber)
       }
       box(u,2.108,d*1.426,breite-.086,1.172,.067,spiegel?grau:0x254254,spiegel?34:8)
       if(j%3===1)box(u,2.471,d*1.476,breite-.06,.033,.046,black)
       const c=erste?0x5e6562:0x294862
       for(const s of [-1,1]){
         const v=d*(s<0?.619:1.085)
         if(b.fahrt)b.sitze[i].push({x:u+.15,z:v})
         box(u+.376,1.686,v,.118,.568,.414,c,0,0,.127)
         box(u+.421,1.989,v,.174,.154,.372,erste?0x907257:0x556574)
         box(u+.421,2.091,v,.049,.054,.271,steel)
       }
       box(u-.515,2.563,d*1.023,1.039,.05,.489,0xa6aaa4)
       box(u,2.695,d*.94,w-.157,.048,.112,0xece2b9,12)
     }
   }
 }
 fahrgast(a,tuer-1.015,typ===-1?2:typ===1?4:3)
 fahrgast(tuer+1.015,e,typ===1?2:typ===-1?4:3)
 if(!b.fahrt)box(tuer,2.09,0,2.08,1.492,2.944,silber)
 else for(const s of seiten)box(tuer+s*.967,2.09,0,.132,1.492,2.944,silber)
 for(const d of seiten){
   const az=d>0?yaw:yaw+Math.PI
   const schrift=(str,u,h,w,b,c,g)=>k.sign(str,...p(u,h,d*1.508),w,b,az,c,g,0,0,45)
   if(!b.fahrt||d<0){
     box(tuer,1.712,d*1.478,1.923,2.268,.073,rahmen)
     for(const s of seiten)fluegel(b,tuer,d,s)
   }else for(const s of seiten)box(tuer+s*.958,1.712,1.478,.098,2.268,.073,rahmen)
   box(tuer,.595,d*1.483,1.96,.093,.213,stahl)
   box(tuer,.648,d*1.562,1.846,.033,.073,0xf6c343)
   box(tuer,3.011,d*1.476,1.761,.258,.037,black)
   schrift(ziel,tuer,3.014,1.682,.209,0xffc964,black)
   for(const s of seiten){
     const t=tuer+s*1.237
     const eins=erste&&s<0
     if(eins)box((a+tuer-1)/2,3.122,d*1.477,tuer-1-a,.104,.027,0xe9b83a)
     schrift(eins?'1':'2',t,2.978,.194,.245,black,silber)
   }
   if(typ){
     schrift('bls',tuer+typ*2.21,1.076,.841,.409,0x123b59,silber)
     schrift('RABe 525  '+b.nr,tuer-typ*3.77,.817,1.189,.124,slate,silber)
   }
 }
 // Kabelkanäle, Rippen der Kühler und Dachaggregate.
 box(m,3.857,.837,l-.112,.125,.197,stahl)
 const klima=typ?m+typ*2.98:m-2.116
 box(klima,3.945,0,3.45,.337,1.481,grau,6)
 box(klima,4.131,0,3.362,.075,1.428,blech)
 for(const s of seiten){
   k.cyl(...p(klima+s*.776,4.191,0),.97,.068,.97,stahl)
   for(let i=-4;i<=4;i++)box(klima+s*.776,4.238,.096*i,Math.sqrt(.93-.0368*i*i),.023,.036,steel)
 }
 if(typ===richtung){
   const t=m-typ*1.61
   box(t,3.982,0,2.76,.332,1.486,stahl)
   for(let j=0;j<9;j++)box(t+.248*(j-4),4.169,0,.129,.072,1.385,blech)
 }
 return tuer
}

function stromabnehmer(b,t){
 const {p,box,wire,k}=b
 const h=kontakt-oberkante
 for(const d of seiten){
   const z=d*.361
   for(const a of [-.55,.55]){
     k.cyl(...p(t+a,3.954,z),.149,.304,.149,0x52443a)
     for(let j=0;j<4;j++)k.cyl(...p(t+a,3.86+.06*j,z),.215,.031,.215,0x372d26)
   }
   box(t,4.116,z,1.417,.093,.094,stahl)
   wire([t-.43,4.166,z],[t+.923,4.876,z],.085,0x934733)
   wire([t+.923,4.876,z],[t-.187,h-.181,d*.556],.061,stahl)
   wire([t+.693,4.793,z],[t-.341,h-.181,d*.556],.047,stahl)
   wire([t-.185,h-.168,d*.532],[t-.185,h-.05,d*.715],.053,stahl)
   box(t-.21,h-.083,d*.626,.413,.128,.078,slate)
   for(const a of [-.374,-.05])wire([t+a,h-.033,d*.68],[t+a,h-.243,d*.919],.043,stahl)
 }
 box(t+.923,4.876,0,.137,.139,.826,charcoal)
 for(const a of [-.374,-.05])box(t+a,h-.02,0,.065,.04,1.414,black)
 return p(t-.21,h,0)
}

function gelenk(b,u){
 const {box}=b
 drehgestell(b,u,false)
 box(u,2.104,0,.774,2.882,2.442,black)
 for(let j=-3;j<=3;j++){
   const w=j%2?2.525:2.655
   box(u+j*.092,2.103,0,.054,2.988,w,j%2?charcoal:slate)
 }
 box(u,3.715,0,.788,.138,1.603,stahl)
}

function zug(model,g,x,n,richtung,ziel,nr){
 const {ground,kit:k}=model
 const {z,dx,dz,yaw}=g.bei(x)
 const L=n===3?23.87:30.95
 const p=(s,y,d)=>[x+dx*s-dz*d,oberkante+y,z+dz*s+dx*d]
 const box=(s,h,d,w,y,t,col,mode=0,rx=0,rz=0)=>k.box(...p(s,h,d),w,y,t,col,mode,rx,yaw,rz)
 const wire=(a,b,r,col)=>k.wire(...p(...a),...p(...b),r,col)
 const gruppe=k.begin(x,0,z)
 gruppe.name='NINA · '+ziel
 const b={...model,x,z,yaw,p,box,wire,k,gruppe,L,richtung,ziel,nr,raeder:[]}
 // Zwischen zwei Wagen liegt je ein Jakobs-Drehgestell.
 const gelenke=n===3?[-7.08,7.08]:[-14.16,0,14.16]
 for(const f of seiten){
   kanzel(b,f)
   drehgestell(b,(L-4.11)*f,true)
 }
 for(const u of gelenke)gelenk(b,u)
 for(let i=0;i<n;i++){
   const a=i?gelenke[i-1]+.31:-L+3.435,e=i===n-1?L-3.435:gelenke[i]-.31
   wagen(b,a,e,i===0?-1:i===n-1?1:0,i)
 }
 const buegel=stromabnehmer(b,-richtung*(L-11.34))
 const ring=[[-L,-1.52],[L,-1.52],[L,1.52],[-L,1.52]].flatMap(([u,v])=>{
   const [x,,z]=p(u,0,v)
   return [x,z]
 })
 ground.block(ring)
 if(n===3)station.set(model,{x,z,L,yaw,ziel,nr,gruppe,ring,umriss:ring.slice()})
 k.end()
 return {x,z,L,n,yaw,richtung,ziel,raeder:b.raeder,buegel}
}

export function regionalzuege(model,gleise){
 return [zug(model,gleise[0],-319.2,3,-1,'Langenthal','032'),
   zug(model,gleise[2],-335,4,1,'Luzern','020')]
}

// Nur im Einsatz wird der dreiteilige Zug ein zweites Mal in beweglichen
// Baugruppen gestempelt. Modell, Türpositionen und Texturatlas bleiben gleich.
export function fahrnina(model){
 const park=station.get(model)
 if(park.zug)return park.zug
 const {L,ziel,nr}=park,{kit:k,THREE:T}=model
 const root=new T.Group(),teile=[],tuerpaare=[]
 root.name='Adlerauge · Regionalzug '+ziel
 const b={...model,k,L,richtung:-1,nr,ziel,fahrt:true,raeder:[],sitze:[[],[],[]],x:0,z:0,yaw:0,
   p:(u,y,d)=>[u,y,d],box:(u,h,d,w,y,t,col,mode,rx,rz)=>k.box(u,h,d,w,y,t,col,mode,rx,0,rz),
   wire:(a,e,r,c)=>k.wire(...a,...e,r,c)}
 function teil(a,e,typ){
   const g=k.begin()
   g.name='NINA · '+typ
   root.add(g)
   teile.push({a,e,g})
   b.gruppe=g
   return g
 }
 // Achsabstände zwischen den Jakobsdrehgestellen einsetzen. Wagen und
 // einzelne Drehgestelle folgen der gekrümmten Schiene unabhängig.
 const motor=L-4.11
 const achsen=[-motor,-7.08,7.08,motor]
 for(let i=0;i<3;i++){
   const typ=i-1,a=achsen[i],e=achsen[i+1]
   const g=teil(a,e,'Wagen '+(i+1))
   if(typ)kanzel(b,typ)
   const u=wagen(b,typ<0?-L+3.435:a+.31,typ>0?L-3.435:e-.31,typ,i)
   if(i===2)stromabnehmer(b,L-11.34)
   k.end()
   const paar=[]
   for(const s of seiten){
     const o=k.begin()
     fluegel(b,u,1,s)
     k.end()
     g.add(o)
     paar.push({o,s})
   }
   const sitze=b.sitze[i].sort((a,b)=>Math.abs(a.x-u)-Math.abs(b.x-u))
   tuerpaare.push({u,paar,g,sitze})
 }
 for(const u of achsen){
   teil(u-1,u+1,'Drehgestell')
   if(Math.abs(u)>10)drehgestell(b,u,true)
   else gelenk(b,u)
   k.end()
 }
 k.finish()
 park.zug={root,teile,tuerpaare,park}
 return park.zug
}
