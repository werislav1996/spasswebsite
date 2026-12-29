// Weinrote Sonnrain-Bahn im Oberalpdorf. Alle Grundrisse in x/z, Höhe ab Perron.
// Die Bestandsfassaden bleiben in swiss-ortsbau.js und swiss-ortskanten.js.
import {baum} from './swiss-kulisse-orte.js'
import {charcoal,slate,steel,white,ox,paper} from './world-ink.js'

const P=Math.PI,R=P/2,holz=0x70432c,harz=0xb58355,messing=0xeebd64,
 schnee=0xe3edf2,blau=0x204860,fichte=0x21534d,licht=0xffdda0,putz=0xdbc8a8
const haeuser=[
 // x, z an der Ladenseite, Breite, Geschosse und Richtung der Schaufenster
 [-182,42,12.3,2,1],[-172.6,41,6.2,3,1],[-154.9,39.3,9.2,2,1],[-181,24,11.6,2,1],
 [-178,79,10.6,3,-1],[-165,79,13.1,2,-1],[-151.5,80,11.1,3,-1]
]
// Der Talboden reicht bis an die Stützmauern, mit schmalerer Buszufahrt und
// einem Vorsprung für den Perron. Diese Rechtecke überlappen sich nicht.
const talboden=[
 ['Buskehre',-245,-201,99,122,1],['Hinterhof',-201,-130,-11,44,1],
 ['Dorfplatz',-201,-130,44,96,1],['Buskehre',-201,-130,96,122,1],
 ['Skiverleih',-130,-81,-43,41,1],['Gasthaus',-130,-81,41,122,1],
 ['Pistenwerk',-81,-15,-43,0,2],['Talstation',-81,-15,0,41,2],
 ['Gasthaus',-81,-15,41,122,1],['Talperron',-15,10,-10,10,2]
]
const rand=[[-245,99],[-201,99],[-201,-11],[-130,-11],[-130,-43],[-15,-43],[-15,-10],
 [10,-10],[10,10],[-15,10],[-15,122],[-245,122],[-245,99]]

// m.podeste liefert sowohl den Standindex als auch die vom Strahltest und
// der Darstellung benutzten Platten. Innenböden und Perrons ausschneiden.
function platzbelag(m){
 m.podeste??=[]
 for(const [name,l,r,t,b,phase] of talboden){
  let frei=[[l,r,t,b]]
  for(const q of m.rooms.filter(q=>!q.y)){
   const a=q.x-q.w/2,c=q.x+q.w/2,u=q.z-q.d/2,v=q.z+q.d/2
   frei=frei.flatMap(([x,X,z,Z])=>{
    if(a>=X||c<=x||u>=Z||v<=z)return [[x,X,z,Z]]
    const west=Math.max(x,a),ost=Math.min(X,c)
    return [[x,west,z,Z],[ost,X,z,Z],[west,ost,z,u],[west,ost,v,Z]].filter(([i,j,k,h])=>j>i&&h>k)
   })
  }
  for(const [x,X,z,Z] of frei)m.podeste.push({name,x:(x+X)/2,z:(z+Z)/2,y:0,
   w:X-x,d:Z-z,phase,mat:'wet',dorfboden:true})
 }
}

export function dorfPlan(m,{P,N,L,solid}){
 // Vor dem Unterstand gabelt sich der Skischuhweg. Seine alte Gerade
 // lief direkt durch die westliche Pfette (−155.18 / 53.22).
 P('Skischuhweg',-154,50.5,0,1)
 L('Dorfplatz|Skischuhweg|Skiverleih',6,'walk')
 // Erreicht die Nordtür des Gasthauses westlich der Theke. Die Querung
 // läuft östlich an der Käserei vorbei und kommt nie an die Fahrspur.
 L('Hinterhof|Gasthaus',3.8,'walk')
 platzbelag(m)
 // Die Fusswege enden in der Stube. Ihre eigenen Platten tragen bis zur
 // Schwelle, der Strassenzeichner darf keine Fahrspuren bis zur Theke legen.
 for(const e of m.ways)if(e.b===N.Gasthaus&&[N.Posthalt,N.Buskehre].includes(e.a))e.kind='indoor'
 for(const q of [N.Dorfplatz,N.Hinterhof,N.Posthalt,N.Buskehre])q.mat='wet'
 N.Skiverleih.window='S'
 N.Talstation.window='E'
 N.Pistenwerk.portal=6.8
 // Die zusätzliche südliche Fensterfront öffnet den Blick auf die Busspur.
 // Die alte Westverglasung und die beiden Zugänge dort bleiben erhalten.
 N.Gasthaus.sides={S:[[-107,-97]]}
 solid('swall',-102,.45,92.5,10,.9,.15)
 solid('sglass',-102,1.69,92.5,10,1.58,.15,'glass')
 solid('swall',-102,3.34,92.5,10,1.72,.15)
 const bau=(id,x,y,z,w,h,d,farbe,stil=6,mat='metal')=>
  solid('sbau',x,y,z,w,h,d,mat,{bau:true,id,modell:farbe==null,farbe,stil})
 for(const [x,z,w,n,s] of haeuser)bau('Platzfassade',x,1.55*n+1.85,z-s*4.4,w,3.1*n+3.7,9.7,null,17,'concrete')
 bau('Käserei',-131.6,6.5,58,9.7,13,10.8,null,17,'concrete')
 bau('Holzzaun',-164.045,.6,-10.87,16.39,1.2,.1,null,19,'wood')
 bau('Hofhütte',-151,2.7,-14,9.04,5.4,8.24,null,19,'wood')
 for(const x of [-132.7,-123.29])bau('Posthaltstütze',x,1.552,81.86,.154,3.11,.176,null,19,'wood')
 for(const z of [-4.96,4.96])bau('Perronstütze',-3.7,2.7,z,.44,5.4,.43)
 for(const x of [-3.16,3.16])for(const z of [-3.46,3.46])bau('Seilportal',x,3.328,z,.31,6.656,.293)
 // Der Fahrraum bleibt auch über die Ostkante des Perrons hinaus frei.
 for(let i=1;i<rand.length;i++){
  const [x,z]=rand[i-1],[X,Z]=rand[i]
  const mauer=(x,z,X,Z)=>bau('Stützmauer',(x+X)/2,.47,(z+Z)/2,Math.abs(X-x)+.28,1.38,Math.abs(Z-z)+.28,0x818685,17,'concrete')
  if(x===10&&X===10){mauer(x,z,X,-3);mauer(x,3,X,Z)}
  else mauer(x,z,X,Z)
 }
 for(const z of [7.05,11.95])bau('Leser',-33.5,.62,z,.44,1.24,.58,blau)
 bau('Ausgabe Bindungen',-96.9,.47,4.27,2.4,.94,.86,harz,19,'wood')
 bau('Kettenlager',-56.6,.63,-23,1.51,1.26,4.8,slate,7)
 bau('Hoflieferung',-158.05,1.17,15.3,4.1,2.34,9.8,holz,19,'wood')
 bau('Holzunterstand',-113.15,1.06,72.7,4.46,2.12,1.6,holz,19,'wood')
 for(const z of [76.6,88.1])bau('Laubenpfosten',-114.4,1.68,z,.26,3.36,.26,holz,19,'wood')
 bau('Laubendach',-112.85,3.44,84,5.2,.24,18.9,holz,19,'wood')
 bau('Wetterschutz',-163,3.16,108,12,.23,3.46,blau)
 for(const x of [-168.4,-157.6])bau('Haltekante',x,1.55,106.72,.19,3.1,.19,slate)
 m.schutz??=[]
 for(const [x,z,w,d,h] of [[-112.85,84,5.2,18.9,3.32],[-163,108,12,3.46,3.045],[-3.7,0,7.87,10.85,5.31]])
  m.schutz.push({x,y:h/2,z,w,h,d,klang:'street'})
}

export function oberalpDorf(k,m,c,bewegt,stadt){
 wintergrund(k,m)
 haltestelle(k)
 werkstatt(k,bewegt)
 gasthaus(k,m)
 talbahn(k)
 winterdienst(k,m,bewegt)
}

// Fräse durch den Hinterhof, Skischuhe zur kurzen Gasse am Unterstand.
// Alle Spuren liegen im Schnee. Aufgeschobene Reste folgen den vorhandenen
// Kanten, die Leuchtstangen sitzen über den Enden der festen Deckung.
export function winterdienst(k,m,bewegt){
 const {box:B,ell:E,cyl:C,flat:F,sign:S,wire:W}=k
 const eis=0x96abb5,orange=0xe55f24
 function spur(x,z,X,Z,sohlen=false){
  const dx=X-x,dz=Z-z,l=Math.hypot(dx,dz),a=Math.atan2(dx,dz)
  const pos=(u,t)=>[x+(dz*u+dx*t)/l,z+(dz*t-dx*u)/l]
  if(!sohlen)for(const s of [-1,1]){
   const [A,D]=pos(s*.93,l/2)
   F(A,.024,D,.54,l,0xa8bbc2,21,a)
   const [U,V]=pos(s*1.74,l/2)
   F(U,.025,V,.144,l,0xf5ffff,21,a)
   for(let i=0;i<l;i+=1.84){
    const [X,Z]=pos(s*1.91,i)
    E(X,-.063,Z,.54,.32+.06*Math.sin(i),2.45,schnee,21,0,a)
   }
  }
  for(let i=.29,j=0;i<l;i+=sohlen?.59:.48,j++){
   const s=j%2?1:-1
   if(sohlen){
    const [u,v]=pos(.16*s+.05*Math.sin(j),i)
    F(u,.036,v,.151,.327,eis,21,a+s*.16)
   }else for(const r of [-1,1]){
    const [u,v]=pos(.93*r,i)
    F(u,.03,v,.493,.117,eis,21,a+.193*s)
   }
  }
 }
 spur(-164,64,-164,-4)
 spur(-164,-4,-120,8.65)
 spur(-164,60,-154,50.5,true)
 spur(-154,50.5,-119.5,23.1,true)
 const rand=m.solids.find(q=>q.taktik==='Räumkante vor dem Brunnen')
 for(const i of [-1,1]){
  const x=rand.x+i*(rand.w/2-.22),z=rand.z
  for(let j=0;j<6;j++)C(x,1.11+j*.202,z,.098,.212,.098,j%2?orange:white,12)
  C(x,2.298,z,.146,.221,.146,licht,12)
  E(x,2.425,z,.2,.123,.21,schnee,21)
  F(x,.029,z+1.6,3.2,4.1,licht,13)
 }
 // Auf dem Dach eingesetzte Lichtleiste und Vereisung an der Wetterseite.
 B(-152.4,3.389,55.2,6.31,.11,4.58,schnee,21)
 B(-152.4,3.097,57.36,6.23,.45,.185,blau,6)
 S('SKIVERLEIH   /   TALSTATION   →',-152.4,3.103,57.462,5.85,.381,0,paper,blau)
 for(let i=0;i<19;i++){
  const h=.11+.171*(1+Math.sin(7.14*i))
  k.shaft(-155.35+i*.319,2.883-h/2,57.37,.082,h,.081,0xb6d8de,9,P)
 }
 for(const x of [-154.47,-150.21]){
  B(x,2.969,56.51,1.77,.106,.29,licht,12)
  F(x,.039,56.53,5.74,6.45,licht,13)
 }
 // Die Wimpelkette gibt vom Hof aus die Windrichtung preis.
 for(const x of [-155.18,-149.62])W(x,3.411,53.22,x,4.65,53.22,.069,holz)
 W(-155.18,4.59,53.22,-149.62,4.59,53.22,.022,holz)
 const fahnen=k.begin(-152.4,4.59,53.22)
 for(let i=0;i<8;i++)for(let j=0;j<4;j++)
  B(-154.831+.695*i,4.53-j*.12,53.22,.456-j*.11,.128,.019,i%3?ox:paper,14)
 k.end()
 // Der gedeckte Rettungsweg beginnt hinter der Bergstation. Verwehungen
 // liegen ausserhalb des Laufstegs, Schuhabdrücke führen zur Materialtür.
 S('BERGRETTUNG   ↑',431.89,138.121,-8.892,2.59,.473,0,white,ox)
 for(let i=0;i<16;i++){
  const z=-9.41-i*.658,x=435.31+(i%2?.15:-.15)+(i-8)*.061
  F(x,136.036,z,.15,.323,0x8d9fa7,21,.068*(i%3))
  if(i%3||i===0||i===15)continue
  E(433.07,135.87,z,.976,.68,2.6,schnee,21)
  E(436.54,135.89,z,.643,.58,2.57,schnee,21)
 }
 S('TROCKENRAUM    /    MATERIAL   →',431.06,138.57,-20.101,4.29,.461,P,white,ox)
 bewegt.push((s,o)=>{fahnen.rotation.x=o.motion?0:.35+.22*Math.sin(s.t*2.42)+.12*Math.sin(s.t*4.86)})
}

function wintergrund(k,m){
 const {box:B,ell:E}=k
 // Über dem Sockel der Häuser läuft die Schneedecke bündig bis an die
 // Gebäudekanten. Die zugehörigen Innenräume behalten ihren eigenen Belag.
 for(const b of m.podeste)if(b.dorfboden)B(b.x,.003,b.z,b.w,.006,b.d,schnee,21)
 for(const [,l,r,t,b] of talboden)B((l+r)/2,-.417,(t+b)/2,r-l,.41,b-t,0x928b7e,17)
 for(const a of m.solids.filter(b=>b.id==='Stützmauer'&&b.x<=10)){
  B(a.x,1.19,a.z,a.w+.11,.104,a.d+.11,schnee,21)
  const entlang=a.w>a.d,n=Math.ceil(Math.max(a.w,a.d)/11)
  for(let j=0;j<n;j++){
   const t=(j+.46)/n-.5
   const X=a.x+(entlang?t*a.w:0),Z=a.z+(entlang?0:t*a.d)
   if(X===10||a.x===-245||Z===-11)continue
   // Steilere Böschung ausserhalb der Mauer, lockere Pflugreste innen.
   const s=entlang?(a.z===122||a.z===10?1:-1):(a.x===-15?1:-1)
   E(X+(entlang?0:s*4.7),-.45,Z+(entlang?s*4.7:0),entlang?17:9.9,
    3.4+Math.cos(j*2.2)*1.14,entlang?9.9:17,0xcbdbe0,21)
  }
 }
 for(const [x,z,n] of [[-221,82,7],[-218,25,5],[-184,-41,7],[-103,-58,5],[-58,-68,7],
   [-219,147,4],[-123,139,8],[-95,151,4],[-48,141,6],[1,68,5]]){
  for(let j=0;j<n;j++)baum(k,x+2.7*j,-.56,z+Math.sin(j*1.77)*6,.86+Math.abs(Math.cos(x+j*8.7))*.98,true)
 }
 // Die alte Randbebauung wurde für unzugängliche Grundstücke entworfen.
 // Sockel im ehemaligen Niemandsland schliessen den sichtbaren Spalt.
 for(const [x,z,w,,s] of haeuser)B(x,-.102,z-s*4.4,w+.12,.29,9.72,0x908477,17)
 B(-131.6,-.102,58,9.7,.29,10.83,0x908477,17)
 for(const [x,z] of [[-151,-14],[-176,-18],[-153,-33],[-172,128],[-157,127]])
  B(x,-.45,z,9.16,.36,8.15,0x827b70,17)
 for(const [x,z,w,n,s] of haeuser){
  const f=z-9.32*s
  for(const u of [-.28,.16,.31]){
   if(u>.18&&w<10)continue
   const X=x+w*u
   for(let j=0;j<n;j++){
    B(X,5.14+3.1*j,f,1.53,1.68,.166,holz,19)
    B(X,5.14+3.1*j,f-s*.109,1.28,1.48,.06,j||u>0?0x294350:licht,12)
    B(X,5.14+3.1*j,f-s*.177,.061,1.5,.061,paper)
   }
  }
  B(x,3.79,f,w+.23,.18,.54,holz,19)
  // Rückseitige Schneefänger mit einer verdichteten Leeschicht.
  const trauf=3.78+3.1*n
  B(x,trauf,f-.25*s,w+.35,.27,.57,schnee,21)
  B(x,trauf+.234,f-.43*s,w+.19,.068,.063,steel,7)
  for(let j=1;j<=Math.floor(w/1.6);j++)B(x-w/2+j*1.52,trauf+.11,f-.42*s,.074,.38,.084,slate)
  for(let j=0;j<3;j++){
   const X=x+w*(j-1)*.27
   B(X,.81,f-.05*s,w*.26,1.49,.17,j%2?0x776e65:0x8d857b,17)
  }
 }
 for(const [x,z,X,Z,breite] of [[-196,100,-179,90,3.2],[-179,90,-143,90,3.2],
   [-143,90,-130,79,3],[-153,107,-141,92,2.5],[-127,77,-114,79.8,3.1],[-148,106.8,-113.8,92.62,3.2],[-143,90,-141,70,2.5],
   [-164,45,-164,0,3.8],[-164,-4,-119.5,9,4],[-118,24,-151,50,4.2],
   [-87,75,-51.6,24,4.6],[-31,9,-9,2.7,4.7],
   [-92.5,13,-80,13,4],[-68,13,-57,13,4]]){
  const a=Math.atan2(X-x,Z-z),l=Math.hypot(X-x,Z-z)
  B((x+X)/2,.011,(z+Z)/2,breite,.008,l+.17,0xc3cfd3,21,0,a)
 }
 // Die Stirnseite der vorhandenen Deckung zeigt zum Einstieg.
 const lager=m.solids.find(b=>b.taktik==='Brennholzlager')
 const west=lager.x-lager.w/2
 B(lager.x,lager.h+.04,lager.z,lager.w+.14,.08,lager.d+.14,holz,19)
 B(lager.x,lager.h+.13,lager.z,lager.w+.16,.12,lager.d+.16,schnee,21)
 for(let j=0;j<6;j++)for(let i=0;i<6;i++){
  const z=lager.z+(i-2.5)*.255,y=.206+j*.271,f=(i*3+j*7)%5
  k.cyl(west-.043,y,z,.254,.14,.252,0x4b3324,19,0,0,R)
  k.cyl(west-.117,y,z,.221,.023,.221,[harz,0xd4b078,0xab7447,0xc19962,0xc69157][f],0,0,0,R)
 }
 for(const b of m.props.filter(b=>b.type==='skistand'&&b.room==='Dorfplatz')){
  B(b.x,.82,b.z+.25,b.w,.12,.09,holz,19)
  for(const j of [-1,1])B(b.x+j*b.w*.46,.53,b.z+.22,.081,1.06,.11,harz,19)
 }
 // Der kurze Hohlweg liegt im Schutz des Holzlagers.
 for(const [x,z] of [[-158.05,15.3],[-113.15,72.7]]){
  const hof=x<-120,w=hof?4.1:4.46,d=hof?9.8:1.6,y=hof?2.34:2.12
  B(x,y+.09,z,w+.42,.18,d+.5,holz,19)
  B(x,y+.22,z,w+.53,.11,d+.51,schnee,21)
  for(const j of [-1,1])B(x+j*(w/2-.15),y/2,z,.18,y,d+.12,harz,19)
  for(let j=0;j<12;j++)for(let i=0;i<6;i++){
   const u=(j-5.5)*.277,h=.226+i*.31
   if(hof)k.cyl(x-w/2-.042,h,z+u,.264,.14,.27,(j+i)%3?harz:0x996544,19,0,0,R)
   else k.cyl(x+u,h,z+d/2+.042,.264,.14,.27,(j+i)%3?0x996544:harz,19,R)
  }
 }
 // Die beiden Spuren enden an der Auslage und am Werkstattzugang.
 for(const [x,z,X,Z,n] of [[-146.6,61,-150.9,56.3,9],[-125,29.8,-117.7,22.7,13]]){
  for(let j=0;j<n;j++){
   const t=j/n,s=j%2?1:-1
   B(x+(X-x)*t+.11*s,.033,z+(Z-z)*t+s*.087,.123,.013,.317,0x92a5a9,21,0,Math.atan2(X-x,Z-z)+s*.084)
  }
 }
}

function haltestelle(k){
 const {box:B,ell:E,sign:S}=k
 B(-195,.011,112.7,99,.009,9.73,0x637277,4)
 k.cyl(-154,.012,110.35,24,.011,20.94,0x637277,4)
 B(-163,.034,109.19,15.8,.073,4.36,0x9d9d92,17)
 B(-163,.05,111.36,15.8,.1,.21,0xe6c773,7)
 B(-163,.017,111.61,17,.02,.23,charcoal,7)
 for(let j=0;j<35;j++)B(-171.35+j*.49,.033,111.61,.096,.018,.23,steel,6)
 B(-163,3.35,108,12.12,.16,3.6,schnee,21)
 B(-163,2.98,109.69,10.85,.22,.14,messing,6)
 B(-163,2.73,109.72,5.29,.56,.13,0xf5c849,6)
 B(-163,3.106,106.21,11.92,.253,.15,0xf5c849,6)
 B(-168.406,1.74,106.942,.89,1.37,.166,blau,6)
 B(-168.408,1.74,107.032,.79,1.24,.016,paper)
 for(let i=0;i<7;i++)B(-168.408,2.21-i*.144,107.047,.665,.05,.016,i?slate:ox)
 S('SONNRAIN    /    POST',-163,2.75,109.81,5.2,.52,0,blau,0xf5c849)
 for(const x of [-231,-208,-185,-148]){
  E(x,.026,112.57+Math.sin(x),4.6,.012,1.08,0x80969b,9)
 }
 for(let j=0;j<10;j++){
  const x=-150+j*2.8,h=1.2+.56*Math.cos(j*3.3)**2
  E(x,.2,121.3,5.6,h,2.1,0xbfcdd1,21)
  E(x,.19,120.77,4.4,h*.58,1.36,0x8d9697,21)
 }
 // Schmale Übergänge vor und hinter der Haltestelle, ausserhalb der Tür.
 for(const x of [-174,-153])for(let j=0;j<7;j++)
  B(x,.053,109.81+1.05*j,2.55,.013,.49,0xd0ccad,4)
 for(const z of [106.3,109.7,116.3,119.7])B(-244.78,1.23,z,.17,2.46,.18,ox,6)
 for(const y of [1.38,1.9])B(-244.78,y,113,.14,.21,13.4,white,6)
}

function giebel(k,x,z,y,w,d,neigung,ton){
 const R=d/2+1.06,l=R/Math.cos(neigung),h=R*Math.tan(neigung)
 for(const s of [-1,1]){
  k.box(x,y+h*.5,z+s*R/2,w+.96,.23,l+.07,ton,19,s*neigung)
  k.box(x,y+h*.5+.195,z+s*R/2,w+1.07,.166,l+.21,schnee,21,s*neigung)
 }
 for(let j=0;j<10;j++)k.box(x,y+h*(j+.5)/10,z,w,h*.105,Math.min(d,2*R*(1-j/10)),ton,19)
 k.box(x,y+h+.214,z,w+1.04,.19,.26,schnee,21)
}

function werkstatt(k,bewegt){
 const {box:B,cyl:C,sign:S}=k
 // Umgebautes Wohnhaus mit Austrittsbalkon, grünem Ladengesims und
 // geöffnetem Sonnensegel. Der untere Fensterstreifen bleibt durchsichtig.
 B(-106,5.78,13,27,2.94,19,0x936a47,19)
 for(const z of [5.4,7.4,12.4,14.4,19.38]){
  B(-119.58,5.84,z,.165,2.08,1.66,holz,19)
  B(-119.684,5.84,z,.055,1.73,1.46,z<8?licht:0x304955,12)
  B(-119.728,5.84,z,.05,1.81,.067,paper)
  B(-119.728,6.16,z,.06,.083,1.48,paper)
  B(-119.75,4.86,z,.34,.17,1.74,schnee,21)
 }
 for(const z of [7.17,10.92])B(-119.56,1.57,z,.19,3.14,.17,fichte,19)
 B(-119.59,3.51,9.04,.29,1.03,4.01,fichte,19)
 S('WERKSTATT',-119.75,3.51,9.04,3.27,.474,-R,paper,fichte)
 for(const z of [13.5,17.5,20.34]){
  B(-119.59,2,z,.19,3.96,.22,holz,19)
  k.wire(-119.7,2.65,z,-120.53,3.28,z,.114,holz,'beam',19)
 }
 B(-120.1,3.47,13,1.39,.18,19.5,holz,19,0,0,.144)
 B(-120.1,3.62,13,1.4,.123,19.61,schnee,21,0,0,.144)
 giebel(k,-106,13,7.25,27,19,.34,holz)
 for(const x of [-115,-110.6,-101.7,-97.9,-94.3]){
  B(x,5.81,22.57,2.08,1.94,.17,holz,19)
  B(x,5.8,22.67,1.78,1.61,.066,x===-110.6?licht:0x273e47,12)
  B(x,5.8,22.73,.093,1.67,.06,paper)
  B(x,6.02,22.74,1.79,.086,.06,paper)
 }
 B(-108.1,4.42,23.05,18.67,.19,1.29,holz,19)
 B(-108.1,5.29,23.62,18.67,.14,.123,fichte,19)
 for(let j=0;j<32;j++)B(-117+j*.57,4.86,23.61,.12,.76,.11,fichte,19)
 B(-106,3.53,22.73,27.32,.64,.45,fichte,19)
 S('SKI   /   SERVICE',-106,3.53,22.97,7.13,.54,0,white,fichte)
 for(let j=0;j<11;j++)B(-114+j*1.94,3.04,23.3,1.943,.114,1.48,j%3?0x28736a:paper,6,.21)
 B(-104.3,2.84,24.03,21.41,.14,.08,fichte,6)
 for(let j=0;j<7;j++)k.ell(-112+j*.15,1.04+.07*Math.sin(j),22.576,.32,.11,.024,0xb5cdda,9)
 for(const x of [-97.57,-96.52]){
  B(x,.994,4.27,.27,.14,.48,slate,6)
  B(x,1.092,4.28,.34,.091,.28,ox,6)
 }
 for(const [x,z] of [[-113.01,24.02],[-95.65,24.02]])k.wire(x,2.9,z,x,3.33,22.76,.078,slate)
 // Kleines Auslegerschild pendelt nur nach einer Böe nach.
 B(-115.28,3.67,23.52,.17,.13,1.94,holz,19)
 const schild=k.begin(-115.28,3.61,23.74)
 B(-115.28,3.2,23.74,.12,.58,1.06,ox,6)
 for(const s of [-1,1]){
  S('SKI',-115.28+s*.064,3.2,23.74,.85,.37,s*R,white,ox)
  B(-115.28,3.51,23.74+s*.33,.068,.22,.067,slate,6)
 }
 k.end()
 bewegt.push(s=>{
  const t=s.t%17
  schild.rotation.z=t<4?.185*Math.exp(-1.37*t)*Math.sin(t*6.45):0
 })

 // Werkzufahrt. Das aufgewickelte Tor ist oben sichtbar, die Kette am
 // Werkstattplatz ruht auf Böcken und lässt die gesamte Torbreite frei.
 B(-44,4.42,-27,29,.21,17.4,slate,6)
 B(-44,4.62,-27,29.17,.23,17.59,schnee,21)
 B(-44,3.965,-19,7.41,.47,.59,slate,7)
 B(-44,3.63,-19,6.78,.22,.14,messing,11)
 for(const x of [-47.55,-40.45])B(x,1.88,-18.96,.19,3.76,.32,0x495963,6)
 S('PISTENDIENST',-52.63,3.31,-18.89,6.45,.74,0,white,blau)
 S('ERSATZTEILE    /    KETTEN',-51.02,3.14,-34.86,6.44,.64,0,messing,charcoal)
 B(-44,4.28,-18.29,29.1,.197,.21,steel,6)
 C(-30,2.16,-18.37,.171,4.32,.171,steel,6)
 for(let j=0;j<17;j++)B(-56.6,1.299,-25.19+j*.273,1.49,.109,.19,charcoal,7)
 for(const z of [-24.48,-23,-21.52]){
  C(-55.82,.68,z,.92,.18,.92,steel,7,0,0,R)
  C(-55.71,.68,z,.32,.14,.32,messing,6,0,0,R)
 }
 B(-44,.019,-10.53,19,.017,16.84,0x8b9393,4)
 for(const x of [-47.32,-40.68])B(x,.039,-11,.16,.017,15.7,messing,11)
 for(const x of [-45.18,-42.82])B(x,.045,-12,.41,.019,11.9,0x676c6e,7)
 B(-74,3.56,13,12.61,.27,13.62,schnee,21)
}

function gasthaus(k,m){
 const {box:B,sign:S}=k
 const r=m.nodes.Gasthaus
 B(r.x,5.86,r.z,r.w,3.11,r.d,0x805536,19)
 giebel(k,r.x,r.z,7.41,r.w+1.67,r.d,.296,0x633e2d)
 for(const s of [-1,1]){
  const z=r.z+s*r.d/2
  B(r.x,4.16,z+s*.17,r.w+.29,.32,.56,holz,19)
  for(const x of [-107,-103.8,-98.1,-92.2,-87.3,-81.4,-78.2]){
   B(x,5.78,z+s*.073,1.84,1.71,.14,0x422f2b,19)
   B(x,5.78,z+s*.15,1.5,1.53,.044,x===-98.1||x===-81.4?licht:0x253944,12)
   B(x,5.78,z+s*.205,.087,1.52,.087,putz)
   B(x,5.98,z+s*.205,1.54,.097,.083,putz)
   B(x,4.91,z+s*.195,2.01,.155,.42,schnee,21)
  }
 }
 B(-112.85,3.61,84,5.31,.13,19,schnee,21)
 for(const z of [76.6,88.1]){
  k.wire(-114.4,2.29,z,-113.35,3.35,z,.15,harz,'beam',19)
  B(-114.39,3.043,z,.43,.14,.46,licht,12)
 }
 B(-112.64,.019,84,4.12,.032,17.15,0x94877d,17)
 S('GASTHAUS    /    SONNRAIN',-115.46,3.43,84,9.43,.55,-R,paper,ox)
 for(const z of [77.23,80.1,87.9,90.77]){
  B(-110.6,5.84,z,.2,1.97,1.81,holz,19)
  B(-110.73,5.84,z,.09,1.68,1.57,z<81?licht:0x253944,12)
  B(-110.81,5.84,z,.072,1.74,.082,paper)
  B(-110.81,6.14,z,.078,.079,1.62,paper)
  B(-110.8,4.87,z,.59,.12,2.01,schnee,21)
 }
 for(const z of [78.62,82.39,89.38])B(-110.61,1.48,z,.25,2.96,.17,holz,19)
 B(-110.6,3.09,80.5,.25,.27,3.95,holz,19)
 B(-110.6,3.09,90.89,.25,.27,3.28,holz,19)
 B(-110.61,5.98,84,.22,2.92,1.63,ox,6)
 for(const [y,d,h] of [[5.98,1.12,.326],[5.98,.326,1.12]])B(-110.74,y,84,.064,h,d,paper)
 // Die Zargen markieren die tatsächlichen Durchgänge. Im Gastraum steht
 // die Theke zwischen der Hof- und der Stationsseite.
 for(const x of [-99.858,-87.134]){
  B(x,3.08,75.5,3.84,.25,.34,holz,19)
  for(const side of [-1,1])B(x+1.83*side,1.49,75.5,.14,2.98,.33,holz,19)
 }
 S('BERGBAHN   →',-87.13,3.51,75.607,3.53,.49,0,paper,blau)
 B(-93,3.57,75.34,35.2,.16,.411,holz,19)
 for(const x of [-107.2,-103.4,-95.4,-91.3,-82.59,-77.21])B(x,2.96,75.31,.56,.14,.36,licht,12)
 // Auf der trockenen Seite des Gasthauses laufen die Bretter unter dem Vordach aus.
 for(let j=0;j<7;j++)B(-108.24,1.34+j*.22,92.59,.36,.19,.19,harz,19)
}

function talbahn(k){
 const {box:B,cyl:C,sign:S}=k
 B(-44,6.22,13,27.3,.26,23.31,blau,6)
 B(-44,6.45,13,27.45,.22,23.42,schnee,21)
 for(const x of [-57.12,-30.88])B(x,4.97,13,.22,1.19,22.41,ox,6)
 S('BERGBAHN    /    SONNRAIN',-57.25,4.97,13,10.33,.819,-R,white,ox)
 S('SONNRAIN',-44,4.8,24.11,10.17,.94,0,white,blau)
 S('BILLETTE',-48.8,2.95,2.102,3.56,.58,0,white,ox)
 for(const z of [7.05,11.95]){
  B(-33.5,1.32,z,.48,.17,.58,steel,6)
  B(-33.749,1.307,z,.036,.109,.32,0x89d5b1,12)
 }
 // Der Antrieb liegt hinter den Stirnrollen. Die bergseitige Ausfahrt
 // reicht vor dem Dach ins Freie. Die Portale stellt das Kabinenmodell.
 C(-5.61,4.536,0,3.28,.39,3.28,charcoal,6)
 C(-5.61,4.335,0,2.77,.13,2.77,ox,6)
 C(-5.61,4.844,0,.54,1.08,.54,steel,6)
 for(const s of [-1,1]){
  k.wire(-5.61,4.65,s*1.533,-.64,5.81,s*.693,.062,charcoal)
  k.wire(-6.71,5.5,s*4.87,-3.7,3.5,s*4.87,.171,steel,'beam',6)
  B(-4.34,5.42,s*5.42,6.61,.48,.16,ox,6)
  B(-1.92,.037,s*2.06,8.08,.024,.213,messing,11)
  B(-1.92,.031,s*2.49,8.08,.018,.21,charcoal,7)
 }
 B(-16,.02,4.66,7.11,.024,3.18,0x7d8781,7,0,.288)
 S('BERGFAHRT',-7.72,5.47,0,5.55,.53,-R,white,blau)
}
