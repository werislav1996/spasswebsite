import {ablagen,funddetails} from './swiss-meggen-funde.js'

const holz=0x684331,eiche=0xb68b58,hell=0xe6dac0,messing=0xc39554,moos=0x467263,
 lack=0x212833,stahl=0x788d99,dunkel=0x202931,glas=0xa7d2ce,licht=0xffda91,wein=0x893d37,R=Math.PI/2

// Erst nach dem Stellplan stehen auch die an Türen verschobenen Möbel fest.
// Positionen bleiben in Requisiten, Kollisionsplan und Stellprotokoll gleich.
export function wohnen(m,{solid}){
 m.wohnabschluss=()=>{
  delete m.wohnabschluss
  const suche=(raum,typ)=>m.props.filter(b=>b.room===raum&&b.type===typ)
  function stelle(b,x,z,angle=b.angle){
   const a=m.moebelbericht.find(q=>q.raum===b.room&&q.modell===b.type&&q.ort?.[0]===b.x&&q.ort[1]===b.z)
   if(a){a.ort=[x,z];a.ergebnis='versetzt'}
   if(Math.abs(Math.cos(angle)-Math.cos(b.angle))>.5&&Math.abs(Math.sin(angle)-Math.sin(b.angle))>.5)
    [b.w,b.d]=[b.d,b.w]
   Object.assign(b,{x,z,angle})
  }
  const block=(id,x,y,z,w,h,d,farbe,stil=19,mat='wood')=>
   solid('sbau',x,y,z,w,h,d,mat,{id,bau:true,farbe,stil,modell:farbe==null})
  // Der Wagen fährt mit der Front nach Osten ein. Die bisherige volle
  // Fahrzeugbox würde den Griff zum Koffer auf der Ladekante abschneiden.
  const [auto]=suche('Doppelgarage','auto')
  stelle(auto,8.8,13.2,R)
  auto.y=.47;auto.h=.94
  block('Fahrgastzelle',8.64,1.248,13.2,2.84,.616,1.74,null,6,'metal')
  block('Heckklappe',6.64,1.908,13.2,1.24,.098,1.771,null,6,'metal')
  block('Velobrett',11.731,1.264,10.59,.374,1.078,1.915,null,6,'metal')
  block('Ausguss',18.462,.458,5.567,.837,.916,.748,hell,3,'tile')
  block('Garderobenleiste',13.143,1.176,5.248,1.368,1.177,.307,null)
  const [korb]=suche('Waschraum','waesche')
  Object.assign(korb,{y:.392,h:.784,w:.56,d:.56})
  block('Harassen',13.528,.383,14.411,1.213,.766,.781,null)
  // Die Stühle stehen auf der offenen Seite zum Wintergarten. Der dritte
  // wird vom Durchgang an der Küchentür zur Stirnseite des Tisches gezogen.
  const stuehle=suche('Esszimmer','stuhl')
  stelle(stuehle[2],8.56,8.861,0)
  stelle(stuehle[1],8.754,11.558,-2*R)
  block('Leselampe',1.417,4.788,7.067,.334,1.576,.334,null)
  block('Reisekoffer',4.166,8.296,15.411,1.282,.592,.669,holz)
  block('Kofferdeckel',4.166,8.91,15.709,1.282,.649,.087,wein,14)
  // Hinter der Attrappe bleibt ein eigener Gang. Die Kamera rückt mit
  // dem Bühnenrand nach Westen. Am Nordzugang ändert sich nichts.
  const [buehne]=suche('Aufnahmeraum','buehne')
  const kamera=suche('Aufnahmeraum','kamera').find(b=>b.z<7)
  stelle(buehne,22.25,buehne.z)
  stelle(kamera,21.107,kamera.z)
  ablagen(m)
 }
}
export function wohnbild(k,m){
 funddetails(k,m)
 keller(k,m)
 wohnenAmSee(k,m)
 privat(k,m)
 studio(k,m)
}

function keller(k,m){
 const {box:B,cyl:C,wire:W,flat:F}=k
 // Schwenkdeckel, Teleskopstangen und der schmale Ausschnitt im Blech.
 B(6.64,1.908,13.2,1.24,.098,1.771,lack,6)
 B(6.646,1.855,13.2,.973,.031,1.476,dunkel,7)
 B(6.073,1.85,13.2,.095,.089,.466,stahl,6)
 B(6.71,.948,13.2,.489,.016,1.606,dunkel)
 B(7.242,1.572,13.2,.073,.675,1.71,lack,6)
 for(const j of [-1,1]){
  const z=13.2+j*.781
  W(6.639,.96,z,6.27,1.86,z,.041,stahl)
  W(6.639,.96,z,6.462,1.389,z,.067,dunkel)
  B(6.486,.781,z,.041,.066,.334,wein,12)
  B(7.205,1.717,z,.154,.085,.076,stahl)
  B(6.59,1.844,13.2+j*.627,.257,.024,.056,licht,12)
 }
 k.sign('LU  84 219',6.482,.527,13.201,.539,.134,-R,dunkel,hell)
 // Die Wandkonsole trägt ein Velo quer über den beiden Haken.
 const velo=(u,v,w,h,c)=>W(11.649,v,10.59+u,11.649,h,10.59+w,.043,c)
 for(const j of [-1,1]){
  const z=10.59+j*.563
  B(11.89,1.234,z,.062,.43,.076,stahl,6)
  B(11.739,1.109,z,.354,.06,.107,dunkel,6)
  k.halo(11.646,1.105,z,.66,.66,.485,dunkel,0,0,R)
  k.halo(11.646,1.105,z,.567,.567,.182,stahl,6,0,R)
  for(let i=0;i<4;i++){
   const u=Math.cos(i*.785)*.264,v=Math.sin(i*.785)*.264
   velo(j*.563-u,1.105-v,j*.563+u,1.105+v,stahl)
  }
 }
 for(const t of [[-.563,1.105,-.187,1.552],[-.563,1.105,-.064,1.056],[-.064,1.056,-.213,1.718],
  [-.187,1.552,.386,1.501],[.386,1.501,-.064,1.056],[.563,1.105,.303,1.722]])velo(...t,wein)
 B(11.647,1.737,10.341,.152,.063,.245,dunkel)
 B(11.67,1.734,10.927,.477,.041,.05,dunkel)
 C(11.638,1.063,10.506,.193,.088,.193,stahl,6,0,0,R)
 // Jacken über der Tropfschale und zwei unterschiedlich nasse Säume.
 B(13.143,1.765,5.159,1.41,.116,.16,eiche,19)
 for(const [x,f,l] of [[12.822,0x4b596b,.93],[13.465,0x996048,1.06]]){
  B(x,1.722,5.259,.041,.152,.167,messing)
  B(x,1.677-l/2,5.27,.39,l,.175,f,14)
  B(x,1.695-l,5.277,.392,.122,.178,dunkel,14)
  for(const j of [-1,1])B(x+j*.228,1.354,5.282,.128,.679,.15,f,14,0,0,j*.124)
  k.ell(x,1.614,5.265,.368,.214,.213,f,14)
  B(x,1.228,5.362,.016,.716,.011,stahl)
 }
 B(13.14,.031,5.339,1.444,.06,.519,dunkel)
 F(13.12,.065,5.323,1.09,.359,glas,8)
 B(18.461,.917,5.57,.722,.061,.617,stahl,6)
 B(18.461,.948,5.57,.626,.014,.516,dunkel)
 W(18.416,.958,5.21,18.416,1.186,5.21,.045,stahl)
 W(18.416,1.185,5.21,18.416,1.185,5.52,.045,stahl)
 // Durch die Lücken im hohen Weidenkorb sieht man die Wäsche bis
 // knapp über die Mitte. Der ursprüngliche Einsatz bleibt im Korb.
 const korb=m.props.find(b=>b.room==='Waschraum'&&b.type==='waesche')
 for(let i=0;i<18;i++){
  const a=i*Math.PI/9
  B(korb.x+.248*Math.sin(a),.391,korb.z+.248*Math.cos(a),.058,.774,.026,eiche,19,0,a)
 }
 for(const h of [.069,.386,.587,.758])k.halo(korb.x,h,korb.z,.551,.551,.283,holz,19,R)
 // Isolierte Steigleitungen der Poolheizung an der Nordwand.
 for(const j of [-1,1]){
  const x=13.447+j*.823,c=j<0?wein:0x375965
  W(x,1.036,.469,x,3.836,.469,.129,c)
  for(const y of [1.455,2.214,3.444,3.754]){
   C(x,y,.469,.169,.065,.169,stahl,6)
   B(x,y,.249,.061,.054,.333,stahl,6)
  }
  k.halo(x,1.847,.577,.256,.256,.247,messing,6)
  W(x,1.847,.455,x,1.847,.598,.052,messing)
 }
 for(const j of [-1,1]){
  const x=13.528+.306*j,c=j===1?moos:wein
  for(const y of [.171,.519]){
   B(x,y,14.41,.589,.342,.769,c)
   B(x,y+.145,14.41,.603,.051,.781,hell)
   B(x,y+.073,14.02,.195,.064,.022,dunkel)
  }
  for(const a of [-1,0,1])for(const t of [-1,1]){
   C(x+t*.141,.732,14.41+a*.207,.114,.106,.114,0x284132)
   C(x+t*.141,.789,14.41+a*.207,.119,.031,.119,messing)
  }
 }
 // Die Sockelleiste endet an den realen Öffnungen. Durchgehende ältere
 // Wandstücke besitzen bereits eine Leiste im gemeinsamen Wandmodell.
 for(const b of m.solids){
  if(!b.bau||b.kind!=='swall'||Math.abs(b.y-b.h/2)>.01||b.x<0||b.x>24||b.z<0||b.z>16)continue
  B(b.x,.074,b.z,b.w+.034,.148,b.d+.034,holz,19)
 }
}
function wohnenAmSee(k,m){
 const {box:B,cyl:C,flat:F,wire:W}=k
 // Licht zum Sessel, die Scheibe des Fernsehers bleibt frei.
 C(1.416,4.043,7.066,.353,.085,.353,dunkel)
 W(1.417,4.074,7.066,1.417,5.581,7.066,.038,messing)
 W(1.417,5.571,7.066,1.082,5.638,7.412,.042,messing)
 k.shaft(1.082,5.527,7.412,.484,.317,.484,moos)
 C(1.082,5.378,7.412,.371,.033,.371,licht,12)
 F(1.079,4.021,7.531,1.68,1.95,licht,13)
 // Ein Gedeck wurde bereits weggeräumt. Die Gläser haben verschiedene Füllstände.
 for(const [x,z,h] of [[8.383,9.729,.051],[8.796,10.734,.029]]){
  C(x,4.811,z,.132,.027,.132,hell,3)
  C(x,4.905,z,.127,.197,.127,glas,8)
  C(x,4.825+h/2,z,.116,h,.116,wein,6)
  C(x,5.001,z,.132,.012,.132,hell,8)
 }
 B(8.807,4.809,9.72,.251,.025,.292,0x5f766e,14,0,.087)
 for(let i=0;i<2;i++)C(8.56,4.824+i*.037,10.665,.313,.037,.313,hell,3)
 // Topfmäntel bleiben innerhalb der schon belegten Grundflächen.
 for(const p of m.props.filter(b=>b.room==='Wintergarten'&&['palme','pflanze'].includes(b.type))){
  const d=p.w-.012
  C(p.x,4.155,p.z,d,.31,d,0x977153,3)
  C(p.x,4.312,p.z,d+.038,.056,d+.038,eiche,3)
  C(p.x,4.343,p.z,d-.051,.023,d-.051,holz)
 }
}
function privat(k,m){
 const {box:B,cyl:C,flat:F,wire:W}=k
 // Zwei unterschiedlich belegte Fächer in den vorhandenen Bücherwänden.
 for(const [x,reihe] of [[11.545,1],[15.64,2]]){
  const y=8.079+reihe*.43
  B(x,y+.171,15.373,1.149,.348,.052,holz,19)
  B(x,y-.007,15.333,1.19,.039,.141,eiche,19)
  for(let i=0;i<reihe+1;i++)B(x+.238,y+.043+i*.062,15.328,.443,.061,.146,i%2?moos:wein,14,0,.05*i)
  B(x-.35,y+.158,15.322,.268,.304,.101,reihe===1?stahl:hell,14)
  B(x-.35,y+.182,15.268,.179,.068,.012,holz)
 }
 B(9.082,8.929,12.216,.366,.033,.277,wein,14,0,.144)
 for(const j of [-1,1])B(9.084+j*.085,8.959,12.21,.173,.029,.246,hell,0,0,.144,-j*.087)
 F(9.161,8.978,12.192,.026,.241,moos,14,.144)
 B(8.622,9.721,13.225,.091,.306,.118,holz,19)
 W(8.622,9.717,13.268,9.174,9.84,13.229,.063,messing)
 W(9.174,9.84,13.229,9.174,9.991,13.229,.051,messing)
 k.shaft(9.172,9.786,13.23,.337,.274,.337,moos)
 C(9.172,9.66,13.23,.254,.033,.254,licht,12)
 F(9.116,8.997,12.25,.667,.516,licht,13)
 F(9.223,8.038,12.931,1.892,2.317,licht,13)
 // Aufgeschlagener Reisekoffer mit Leinen, Trageriemen und einem Schuh.
 B(4.166,8.604,15.413,1.28,.073,.648,wein,14)
 B(4.166,8.931,15.652,1.169,.507,.041,0xad7854,14)
 for(const j of [-1,1]){
  B(4.166+j*.317,8.899,15.62,.042,.539,.024,holz)
  B(4.166+j*.493,8.587,15.075,.095,.107,.023,messing)
 }
 for(let i=0;i<3;i++)B(3.953,8.682+i*.077,15.368,.637,.083,.429,[moos,hell,stahl][i],14,0,.079*i)
 k.ell(4.54,8.72,15.382,.24,.147,.419,dunkel,14,0,.27)
 B(4.162,8.502,15.021,.277,.039,.071,dunkel)
 for(let i=0;i<5;i++){
  const z=14.207+i*.176
  k.ell(2.166+.051*i,8.651,z,.942,.131+.038*(i%2),.315,0xae7959,14,0,-.053*i)
 }
 B(6.186,8.65,14.205,1.104,.059,.362,moos,14)
 const nacht=m.props.find(b=>b.type==='nacht'&&b.room==='Elternzimmer')
 B(nacht.x,nacht.y+nacht.h/2+.031,nacht.z,.305,.063,.219,wein,14,0,-.116)
 k.halo(nacht.x,nacht.y+nacht.h/2+.08,nacht.z,.135,.127,.167,messing,6,R)
}
function studio(k,m){
 const {box:B,cyl:C,wire:W}=k
 // Private Kisten tragen einfache eingelassene Griffmuscheln. Die
 // roten Transportetiketten bleiben bei den Geräten im Studio.
 for(const q of m.props.filter(b=>['kiste','koffer'].includes(b.type)&&(b.y<12||b.room==='Kofferboden'))){
  const a=q.angle,s=Math.sin(a),c=Math.cos(a),d=(Math.abs(c)>.5?q.d:q.w)*.5
  const griff=(t,w,h,f)=>B(q.x+(d+t)*s,q.y+.016*q.h,q.z+(d+t)*c,w,h,.029,f,6,0,a)
  griff(.024,.802,.289,q.type==='kiste'?eiche:stahl)
  griff(.044,.438,.118,dunkel)
  griff(.066,.362,.032,messing)
 }
 // Stützlatten und der Fuss der Kulisse liegen auf der unbespielten Seite.
 const b=m.props.find(b=>b.room==='Aufnahmeraum'&&b.type==='buehne'),x=b.x+b.w/2
 for(const j of [-1,0,1]){
  const z=b.z+j*1.749
  B(x+.042,13.238,z,.095,2.463,.084,eiche,19)
  B(x+.048,12.053,z,.146,.105,.356,holz,19)
 }
 for(const j of [-1,1])W(x+.085,12.23,b.z+j*.061,x+.085,14.307,b.z+j*1.756,.082,eiche,'box',19)
 for(const y of [12.224,14.292])B(x+.063,y,b.z,.116,.074,b.d,eiche,19)
 // Dieselben beiden Sichtkörper wie zuvor, mit Filz, Zargen und Rollen.
 for(const [x,z,w,d] of [[8.99,10.18,.19,3.25],[8.24,8.62,1.64,.19]]){
  const quer=w>d,n=quer?2:4
  for(let j=0;j<n;j++){
   const u=(j-(n-1)*.5)*.786
   B(x+(quer?u:0),12.979,z+(quer?0:u),quer?.759:.21,1.536,quer?.21:.759,j%2?0x344a54:0x465964,14)
   C(x+(quer?u:0),12.103,z+(quer?0:u),.167,.214,.167,dunkel,6)
  }
 }
 for(const [X,Z,l] of [[8.91,.119,5.17],[20.801,5.128,3.831],[12.534,5.126,2.903]]){
  B(X,12.12,Z,l,.156,.103,stahl,6)
  B(X,12.124,Z+.053,l-.034,.072,.017,dunkel,6)
 }
 for(const q of m.props.filter(b=>['fern','mischpult','kamera'].includes(b.type)&&b.y>12)){
  const z=q.z>10?11.86:q.z>5?5.141:.135
  W(q.x,12.816,q.z,q.x,12.045,q.z,.031,dunkel)
  W(q.x,12.045,q.z,q.x,12.045,z,.032,dunkel)
  W(q.x,12.045,z,q.x,12.122,z,.033,dunkel)
  B(q.x,12.12,z,.157,.164,.127,stahl,6)
 }
 for(const [i,q] of m.props.filter(p=>p.room==='Kofferboden'&&p.type==='koffer').entries()){
  const y=q.y+q.h/2,a=q.angle,c=Math.cos(a),s=Math.sin(a)
  const K=(u,v,t,w,h,d,f)=>B(q.x+c*u+s*t,y+v,q.z+c*t-s*u,w,h,d,f,14,0,a)
  K(0,.139,0,1.132,.277,.543,i?wein:holz)
  for(const j of [-1,1])K(.411*j,.143,0,.065,.29,.551,0xbc8956)
  K(0,.175,.318,.251,.043,.089,messing)
  K(.221,.147,.277,.158,.091,.021,hell)
 }
}
