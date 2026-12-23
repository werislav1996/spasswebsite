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
  block('Velobrett',11.731,1.264,10.25,.374,1.078,1.915,null,6,'metal')
  block('Ausguss',18.462,.458,5.567,.837,.916,.748,hell,3,'tile')
  block('Garderobenleiste',13.143,1.176,5.248,1.368,1.177,.307,null)
  const [korb]=suche('Waschraum','waesche')
  Object.assign(korb,{y:.392,h:.784,w:.56,d:.56})
  block('Harassen',13.528,.383,14.411,1.213,.766,.781,null)
  // Die Stühle stehen auf der offenen Seite zum Wintergarten. Der dritte
  // wird vom Durchgang an der Küchentür zur Stirnseite des Tisches gezogen.
  const stuehle=suche('Esszimmer','stuhl')
  stelle(stuehle[2],8.72,9.035,0)
  stelle(stuehle[1],8.754,11.558,-2*R)
  // Südlich des Gesprächsplatzes bricht der Pflanzkasten die Sicht von
  // der Speisekammer zur Gartentür. Der Durchgang rechts bleibt offen.
  block('Kräuterbank',17.145,4.48,9.36,2.37,.96,.43,moos,0)
  block('Kräuterbord',17.145,5.193,9.36,2.37,.466,.26,eiche)
  block('Inselkopf',20.18,4.67,9.115,1.37,1.34,.41,moos,0)
  block('Hochbord',20.302,4.74,5.351,.61,1.48,.662,moos,0)
  block('Leselampe',1.417,4.788,7.067,.334,1.576,.334,null)
  // Der Einstieg liegt links der satinierten Duschwand. Sichtschutz
  // und Träger der Armatur haben im Kollisionsplan ihre echten Masse.
  const becken=suche('Familienbad','bad')[0]
  Object.assign(m.nodes.Familienbad.ausbau.anker,{x:becken.x,z:.075,a:0,w:becken.w,seite:'N'})
  block('Duschwand',10.304,9.067,1.49,.99,2.134,.075,0x82a6a3,3,'tile')
  block('WC-Blende',9.926,8.829,3.81,.086,1.658,1.064,eiche,19)
  block('Reisekoffer',4.166,8.296,15.411,1.282,.592,.669,holz)
  block('Kofferdeckel',4.166,8.91,15.709,1.282,.649,.087,wein,14)
  // Hinter der Attrappe bleibt ein eigener Gang. Die Kamera rückt mit
  // dem Bühnenrand nach Westen. Am Nordzugang ändert sich nichts.
  const [buehne]=suche('Aufnahmeraum','buehne')
  const kamera=suche('Aufnahmeraum','kamera').find(b=>b.z<7)
  stelle(buehne,22.25,buehne.z)
  stelle(kamera,21.107,kamera.z)
  for(const o of suche('Aufnahmeraum','kamera')){
   // Nur der Schwenkkopf folgt dem Rednerpult, das Stativ bleibt stehen.
   o.schwenk=Math.atan2(buehne.x-.39-o.x,buehne.z-o.z)-o.angle
  }
  // Weltpunkte der drei Schnittmonitore, der Regievorschauen und der
  // Klappe. Lokale Zentren wie in mobiliar() und studio() unten.
  m.motive=[]
  function motiv(b,u,h,v){
   const nx=Math.sin(b.angle),nz=Math.cos(b.angle)
   m.motive.push({typ:b.type,raum:b.room,traeger:b,nx,nz,
    x:b.x+u*nz+v*nx,y:b.y-b.h/2+h,z:b.z-u*nx+v*nz})
  }
  for(const p of suche('Schnitt','fern'))for(const i of [0,-1,1])motiv(p,i*.794,1.201,-.211)
  for(const p of suche('Regie','mischpult'))motiv(p,0,1.132,-.1)
  motiv(buehne,0,1.46,.674)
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
 // Die offenen Sektionen laufen vom Einfahrtssturz unter die Decke.
 for(const z of [8.35,12.65]){
  B(2.216,3.367,z,4.192,.073,.089,stahl,6)
  for(const x of [.41,3.91])B(x,3.579,z,.05,.432,.05,dunkel,6)
  W(.129,2.97,z,.424,3.368,z,.076,stahl)
 }
 for(let i=0;i<7;i++)B(.683+i*.472,3.326,10.5,.454,.064,4.214,0x686d70,6)
 B(2.579,3.217,10.5,3.617,.054,.066,dunkel,6)
 B(4.196,3.224,10.5,.571,.238,.441,stahl,6)
 B(4.201,3.097,10.5,.425,.022,.281,licht,12)
 B(4.2,3.592,10.5,.072,.554,.072,dunkel,6)
 W(3.082,3.2,10.5,3.082,2.687,10.5,.012,holz)
 B(3.082,2.687,10.5,.112,.051,.032,wein)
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
 const mitte=m.solids.find(b=>b.id==='Velobrett').z
 const velo=(u,v,w,h,c)=>W(11.649,v,mitte+u,11.649,h,mitte+w,.043,c)
 for(const j of [-1,1]){
  const z=mitte+j*.563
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
 B(11.647,1.737,mitte-.249,.152,.063,.245,dunkel)
 B(11.67,1.734,mitte+.337,.477,.041,.05,dunkel)
 C(11.638,1.063,mitte-.084,.193,.088,.193,stahl,6,0,0,R)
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
 // Das Wasser läuft von der Schale über die Rinne in den Bodenablauf.
 F(13.34,.009,5.72,.274,.391,glas,8)
 F(13.34,.014,5.93,.49,.18,dunkel)
 for(let i=-4;i<=4;i++)B(13.34+i*.052,.019,5.93,.027,.013,.168,stahl,6)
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
  const z=4.98
  W(x,3.53,.469,x,3.53,z,.112,c)
  for(const t of [1.22,3.79]){
   B(x,3.68,t,.038,.347,.038,stahl,6)
   C(x,3.53,t,.146,.073,.146,stahl,6,R)
  }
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
 // Flaschen liegen im Weinregal, Harassen stehen im Vorrat.
 for(const y of [1.144,1.532]){
  B(10.61,y,.245,1.463,.063,.329,eiche,19)
  for(const j of [-1,1])B(10.61+j*.603,y-.118,.167,.051,.215,.174,holz,19)
  for(let i=0;i<(y<1.2?8:5);i++){
   const x=10.052+i*.157
   C(x,y+.103,.224,.141,.249,.141,0x253e34,6,R)
   C(x,y+.103,.363,.064,.091,.064,i%3?wein:messing,6,R)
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
 // Die Gartenseite des Pflanzkastens ist auch in der Hocke erkennbar.
 const bank=m.solids.find(b=>b.id==='Kräuterbord')
 B(bank.x,4.956,bank.z,bank.w+.027,.059,.456,hell,3)
 B(bank.x,5.428,bank.z,bank.w+.035,.051,.303,holz,19)
 B(bank.x,5.457,bank.z,bank.w-.061,.014,.234,0x372f26)
 for(const j of [-1,0,1]){
  const x=bank.x+j*.785
  B(x,4.5,bank.z+.219,.757,.776,.019,0x3b6356)
  B(x,4.818,bank.z+.246,.26,.031,.042,messing,6)
  for(const a of [-1,1]){
   const u=x+.173*a
   W(u,5.447,bank.z,u+a*.054,5.649,bank.z,.016,moos)
   for(let i=0;i<3;i++)k.ell(u+(i-1)*.082,5.524+i*.048,bank.z+.043*(i%2),.207,.073,.137,
    [0x577937,0x84a454,0x456b49][(i+j+1)%3],0,0,i*.72,(i-1)*.44)
  }
 }
 for(const id of ['Inselkopf','Hochbord']){
  const b=m.solids.find(q=>q.id===id),y=b.y+b.h/2,j=id==='Hochbord'?-1:1,z=b.z+j*b.d/2
  B(b.x,y,b.z,b.w+.028,.051,b.d+.035,hell,3)
  for(let i=0;i<3;i++){
   B(b.x,4.275+i*.39,z,b.w-.042,.361,.018,0x36574f)
   B(b.x,4.394+i*.39,z+j*.023,b.w*.42,.024,.039,messing,6)
  }
 }
 // Topfmäntel bleiben innerhalb der schon belegten Grundflächen.
 for(const p of m.props.filter(b=>b.room==='Wintergarten'&&['palme','pflanze'].includes(b.type))){
  const d=p.w-.012
  C(p.x,4.155,p.z,d,.31,d,0x977153,3)
  C(p.x,4.312,p.z,d+.038,.056,d+.038,eiche,3)
  C(p.x,4.343,p.z,d-.051,.023,d-.051,holz)
  // Stiele zwischen Pflanzerde und den hoch ansetzenden Palmwedeln.
  for(const j of [-1,0,1])W(p.x,4.35,p.z,p.x+j*d*.244,4+p.h*.67,p.z-j*d*.189,.041,moos)
 }
}
function privat(k,m){
 const {box:B,cyl:C,flat:F,wire:W}=k
 // Dusche mit offenem Einstieg, Ablauf und Handbrause. Der Handtuchbügel
 // sitzt auf der trockenen Seite des Sichtschutzes zum WC.
 F(10.029,8.012,.787,1.55,1.301,0xb5c7be,3)
 F(10.769,8.018,.65,.148,.148,stahl,6)
 B(10.303,10.136,1.49,1.031,.043,.091,stahl,6)
 for(const x of [9.811,10.794])B(x,9.062,1.49,.041,2.124,.093,stahl,6)
 W(9.787,8.918,.167,9.787,10.115,.167,.038,stahl)
 W(9.787,10.115,.167,9.787,10.115,.492,.038,stahl)
 C(9.787,10.078,.492,.237,.052,.237,stahl,6)
 B(9.787,9.054,.185,.354,.064,.104,stahl,6)
 W(9.81,9.368,3.441,9.81,9.368,4.182,.036,messing)
 for(const z of [3.441,4.182])B(9.844,9.368,z,.141,.053,.049,messing,6)
 B(9.788,9.038,3.819,.061,.697,.518,moos,14)
 B(9.753,8.756,3.819,.01,.044,.518,hell,14)
 // Der Vorhang endet über den Kissen, der Boden vor den Betten bleibt frei.
 for(const [x,z,w,farbe] of [[4.25,15.864,6.12,0x996351],[15.5,.136,5.16,0x5c777c]]){
  B(x,10.947,z,w,.048,.049,messing,6)
  for(const j of [-1,1])for(let i=0;i<6;i++){
   B(x+j*(w*.5-.085-i*.169),9.982,z+.032*(i%2),.184,1.898,.095,i%2?farbe:hell,14,0,.13*j)
  }
 }
 const tisch=m.props.find(b=>b.room==='Gästezimmer'&&b.type==='nacht')
 B(tisch.x,8.716,tisch.z,.154,.039,.241,dunkel,6,0,.22)
 B(tisch.x,8.738,tisch.z,.128,.008,.184,0x526776,6,0,.22)
 // An der Galeriewand fällt die Leuchte auf das Bankpolster.
 B(.553,8.509,7.28,.484,.095,1.705,moos,14)
 B(.379,8.761,6.762,.176,.459,.517,wein,14,0,0,.19)
 B(.107,9.686,7.58,.078,.277,.091,messing)
 W(.116,9.732,7.58,.537,9.732,7.58,.032,messing)
 k.shaft(.537,9.634,7.58,.361,.211,.361,eiche)
 C(.537,9.525,7.58,.302,.033,.302,licht,12)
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
 // Die Klappe im fertigen Bild und die Frachtmarke hinter dem
 // Holzdekor bezeichnen dieselbe Einstellung wie die Monitore.
 const v=m.motive.find(t=>t.typ==='buehne')
 B(v.x+.037,v.y,v.z,.068,.305,.507,dunkel)
 B(v.x+.045,v.y+.161,v.z,.081,.067,.521,lack)
 for(let i=-2;i<=2;i++)B(v.x-.003,v.y+.161,v.z+i*.098,.012,.069,.049,hell,0,.39)
 k.sign('17  /  B',v.x-.006,v.y-.006,v.z,.434,.148,-R,hell,lack)
 B(x+.029,13.89,b.z+.645,.058,.39,.819,wein)
 k.sign('ZRH  /  17 B',x+.061,13.89,b.z+.645,.777,.233,R,hell,wein)
 W(x+.105,12.123,b.z-1.71,x+.105,12.123,b.z+1.87,.037,dunkel)
 for(const j of [-1,1])B(x+.108,12.123,b.z+j*1.54,.043,.075,.039,stahl,6)
 // Abgelegter Bügelhörer am rechten Mischpult.
 k.halo(13.389,12.914,5.751,.283,.262,.297,dunkel,0,R)
 for(const j of [-1,1])B(13.389+j*.119,12.923,5.823,.061,.119,.134,lack)
 W(13.512,12.92,5.832,13.622,12.746,5.892,.018,dunkel)
 W(13.622,12.746,5.892,13.622,12.44,5.717,.018,dunkel)
 W(13.622,12.44,5.717,13.58,12.723,5.56,.018,dunkel)
 const spiegel=m.nodes.Kostüm.ausbau.anker
 for(const j of [-1,1])for(let i=-1;i<=1;i++)
  k.ell(spiegel.x-.123,spiegel.y+i*.298,spiegel.z+j*spiegel.w*.49,.096,.102,.102,licht,12)
 // Gefaltete Stützen am Transportkoffer der Requisite.
 for(const z of [13.09,13.711]){
  for(const j of [-1,1])B(.456,13.812,z+.092*j,.082,1.777,.079,eiche,19,.067*j)
  for(const y of [13.25,14.467])B(.456,y,z,.102,.071,.318,stahl,6)
 }
 k.sign('ZRH  /  17 B',.847,12.764,13.47,.543,.131,R,hell,wein)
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
