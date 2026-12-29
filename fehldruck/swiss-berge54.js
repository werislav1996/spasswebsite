// Zusätzliche Betriebswege vom Réduit bis zur Berner Regie. Die Öffnungen
// gehören zum Fassadenplan. Die Wege werden erst nach dem letzten alten
// Tür-, Fund- und Deckungspunkt in beide Richtungen in den Graphen gehängt.
import {frachtFrei54} from './swiss-schattenried-feld.js'

const werkzeug=new WeakMap()
const anthrazit=0x24333b,stahl=0x576671,silber=0xb9c4bf,putz=0xabaea5,holz=0xa1784d
const weiss=0xffeed0,blau=0x275369,gelb=0xe5ad39,rot=0x963634,gruen=0x286e68
const R=Math.PI/2
export function wegeBerge54(m,{P,W,N}){
 if(m.n<8||m.n>12)return
 werkzeug.set(m,{P,W,N})
 function zugang(r,sektor,mitte,w){
  const seiten=r.sides??={}
  ;(seiten[sektor]??=[]).push([mitte-w/2,mitte+w/2])
 }
 // Geschlossene Wandfelder abseits der bestehenden Türen und Glasfelder.
 if(m.n===9){
  zugang(N.Bergrettung,'S',441.85,2.44)
  zugang(N.Dachtreppe,'N',494.4,2.36)
 }else if(m.n===11){
  zugang(N.Pausenraum,'E',-30.1,2.7)
  zugang(N.Kulissenbau,'N',1279.6,3.44)
  zugang(N.Kulissenbau,'W',0,4.2)
 }else if(m.n===12)zugang(N.Publikumsfoyer,'S',95.2,3.08)
}

export function bauBerge54(m){
 const daten=werkzeug.get(m)
 if(!daten)return
 werkzeug.delete(m)
 const {P,W,N}=daten
 const etage=[12,136,0,6,12][m.n-8],phase=m.n===8?6:m.n===9?4:m.n===12?5:6
 const plan=m.berg54={teile:[],wege:[],knicke:[]}
 const B=(...a)=>plan.teile.push(['box',a])
 const C=(...a)=>plan.teile.push(['cyl',a])
 const S=(...a)=>plan.teile.push(['sign',a])
 const ort=(name,x,z)=>P(name,x,z,etage,phase)
 function raum(name,l,r,t,b,h,mat='concrete'){
  const k=P(name,(l+r)/2,(t+b)/2,etage,phase,r-l,b-t,true,null,h)
  k.mat=mat;k.klang=mat==='wood'?'office':'tube';k.offen=true
  k.sides={N:[],E:[],S:[],W:[]}
  return k
 }
 function spur(punkte,breite){
  for(let j=1;j<punkte.length;j++){
   const e=W(punkte[j-1],punkte[j],breite,'indoor')
   e.nurWeg=e.aufPlatte=true
  }
 }
 function weg(...folge){
  const punkte=folge.map(q=>typeof q==='string'?N[q]:q)
  spur(punkte,2.35)
  plan.wege.push(punkte)
 }
 function teil(id,x,z,w,h,d,farbe=stahl,ab=0,mat='metal',stil=6){
  const q={id,x,z,y:etage+ab+h/2,w,h,d,kind:mat==='glass'?'sglass':'sbau',bau:true,mat,farbe,stil,berg54:true}
  m.solids.push(q)
  return q
 }
 // Die lange Achse der Wand liegt entweder auf x oder auf z. Öffnungen
 // bekommen Sturz, Laibung und bei Brüstung ein eigenes, zerschiessbares Glas.
 function wand(quer,bei,l,r,h,felder=[],farbe=putz){
  const feld=(id,a,b,ab,H,farb,mat='concrete')=>{
   if(b-a<.001||H<=.001)return
   const u=(a+b)/2
   teil(id,quer?u:bei,quer?bei:u,quer?b-a:.18,H,quer?.18:b-a,farb,ab,mat,mat==='concrete'?17:6)
  }
  let start=l
  for(const [a,b,unten=0,oben=2.68] of felder){
   feld('Wand',start,a,0,h,farbe)
   feld('Sturz',a,b,oben,h-oben,farbe)
   if(unten>0){
    feld('Brüstung',a,b,0,unten,farbe)
    feld('Fenster',a,b,unten,oben-unten,0x9dbec0,'glass')
   }
   start=b
  }
  feld('Wand',start,r,0,h,farbe)
 }
 const nord=(...a)=>wand(true,...a),ost=(...a)=>wand(false,...a)
 function dach(name,l,r,t,b,h,farbe=stahl){
  teil(name,(l+r)/2,(b+t)/2,r-l,.18,b-t,farbe,h)
  m.schutz.push({x:(l+r)/2,z:(t+b)/2,y:etage+h/2,w:r-l,h,d:b-t,klang:'tube'})
 }
 function schild(txt,x,z,w,yaw=0,farbe=blau,h=3.05){
  S(txt,x,etage+h,z,w,.46,yaw,weiss,farbe)
 }
 function licht(x,z,h=3.4,l=2.38){
  B(x,etage+h-.064,z,l+.15,.12,.32,anthrazit,6)
  B(x,etage+h-.13,z,l,.029,.215,weiss,12)
 }
 function rampe(x,z,w,d,h,farbe){
  teil('Transportkiste',x,z,w,h,d,farbe,0,'wood',19)
  for(const s of [-1,1]){
   B(x+s*w*.32,etage+h*.5,z,.105,h+.032,d+.031,stahl,6)
   B(x,etage+h*(.5+s*.412),z,w+.017,.065,d+.022,holz,19)
  }
 }
 function koffer(x,z,w,h,farbe=anthrazit){
  teil('Transportkoffer',x,z,w,h,.88,farbe)
  for(const j of [-1,1]){
   B(x,etage+h*(.5+j*.44),z,w+.036,.051,.92,silber,6)
   for(const s of [-1,1])B(x+j*(w/2-.034),etage+h*.5,z+s*.436,.078,h,.054,silber,6)
   B(x,etage+h*.49,z+j*.449,.34,.093,.038,stahl,6)
  }
 }
 if(m.n===8){
  // Die Röhrenwange bei z=22 wird über den tatsächlichen Raumumriss
  // ausgespart. Der Fahrstreifen zwischen Lift und Portal bleibt intakt.
  const verladen=raum('Verladebucht',176,209.5,11,22,4.9)
  const west=ort('Annahme West',180,27),ostTor=ort('Ausfahrt Ost',205.1,27)
  const ab=ort('Ladepult',180,16.5),ab2=ort('Liftkontrolle',205.1,16.5)
  const schott=m.umläufe.find(u=>u.ort==='Lift oben'&&u.ende===N.Bergportal)
  weg(schott.arme[0].at(-1),west,ab,verladen,ab2,ostTor,'Bergportal')
  dach('Kaverne',175.9,209.6,10.9,22,4.9)
  nord(11,176,209.5,4.9)
  nord(22,176,209.5,4.9,[[178,182,0,3.65],[190.2,195.3,1.08,2.39],[203.1,207.1,0,3.65]])
  for(const x of [176,209.5])ost(x,11,22,4.9)
  for(const x of [180,189,196,205]){
   licht(x,16,4.9,3.75)
   B(x,16.66,13.3,.21,.4,4.21,anthrazit,6)
   B(x,12.019,20.4,3.5,.028,.092,gelb,6)
  }
  for(let j=0;j<3;j++){
   const x=184.2+j*3.18
   rampe(x,12.8,2.55,1.81,1.58,j===1?holz:gruen)
   if(j!==1)rampe(x,19.83,2.03,1.67,1.13,holz)
  }
  // Durchreiche, Scheibe und Kontrollpult sind vom Stollen aus sichtbar.
  ost(200,11,22,4.9,[[15.1,18.1],[18.75,21.16,1.02,2.27]])
  teil('Kontrollpult',202.2,20,3.6,1,.97,gruen)
  for(const x of [201.43,202.93]){
   teil('Kameraschirm',x,20,1.2,.83,.29,anthrazit,1)
   B(x,13.436,19.84,1.09,.65,.038,0x497170,6)
  }
  schild('04   /   VERLAD',180,22.12,3.31,0,gruen,4.14)
  schild('PFÖRTNER',205.1,22.12,3.42,0,blau,4.14)
  schild('BERGPORTAL   →',205.1,21.88,3.64,Math.PI,gruen,4.14)
  // Auf der Fahrerseite bleibt eine 6 m breite Durchfahrt. Die
  // gestaffelten Buchten decken das Übersetzen von der Liftseite.
  for(const x of [186,198,214]){
   rampe(x,30.58,2.81,1.74,x===198?1.64:1.06,x===198?blau:holz)
   for(let j=0;j<4;j++)B(x-1.3+j*.84,12.021,29.32,.42,.024,.13,gelb,11,0,.49)
  }
  for(let j=0;j<7;j++)B(174+j*7.05,12.025,27,3.37,.022,.103,weiss,6)
 }

 if(m.n===9){
  // Die alte Abflugtafel bleibt am Empfang. Im Norden gelangen Personen
  // aus der Bergrettung über eine zweite, verglaste Gepäckbrücke ins Hotel.
  const seit=ort('Rettungspforte',441.85,-21.35),zug=ort('Bettenannahme',441.85,-14.55)
  const rauml=raum('Wäscherei',438.3,450.5,-20,-9.35,3.6)
  const steg=raum('Wäschesteg',450.5,465,-16.45,-12.65,3.11,'metal')
  const gepaeck=raum('Gepäckannahme',465,491.55,-21.15,-8,3.85,'wood')
  const aus=raum('Personalaufgang',491.55,495.8,-16.4,-3.75,3.47,'wood')
  const knick=ort('Kofferwaage',494.4,-14.55),tor=ort('Personaleingang',493.72,-.54)
  weg('Bergrettung',ort('Rettungsdienst',436,-21.35),seit,zug,rauml,steg,gepaeck,knick,aus,tor,'Dachtreppe')
  dach('Wäschereidach',438.31,450.5,-20,-9.35,3.6)
  teil('Sturz Rettung',441.85,-20,2.44,1.28,.17,holz,2.62,'wood',19)
  nord(-9.35,438.3,450.5,3.6)
  nord(-20,444,450.5,3.6)
  ost(438.3,-20,-9.35,3.6)
  ost(450.5,-20,-9.35,3.6,[[-16.1,-13,0,2.76]])
  for(const [x,j] of [[445.3,1],[446.61,0],[447.92,2]]){
   teil('Waschtrommel',x,-18.74,1.29,1.59,1.81,silber)
   C(x,136.75,-17.819,.93,.104,.93,stahl,6,R)
   C(x,136.75,-17.752,.716,.064,.716,0x183845,6,R)
   B(x,137.39,-17.82,.68,.179,.068,j===2?gelb:blau,6)
   for(let v=0;v<j;v++)B(x,137.65+.12*v,-18.65,.92,.12,.63,weiss,0)
  }
  teil('Faltstation',445.7,-10.4,5.18,.95,1.05,stahl)
  for(let j=0;j<5;j++)for(let i=0;i<1+(j*2)%5;i++)B(443.73+j*.89,137.017+i*.134,-10.4,.735,.134,.79,i%2?weiss:0xd6e1dd)
  licht(445,-14.37,3.6)
  for(const z of [-16.45,-12.65])nord(z,450.5,465,3.11,[[450.8,464.7,.93,2.84]],blau)
  dach('Dienststeg',450.5,465,-16.55,-12.55,3.11)
  for(const x of [451.7,455.73,459.76,463.79]){
   licht(x,-14.55,3.11,1.88)
   for(const s of [-1,1])B(x,137.6,-14.55+s*1.75,.13,3.18,.14,stahl,6)
  }
  for(const x of [451.44,464])B(x,132.44,-14.55,1.18,6.73,3.63,stahl,17)
  for(const x of [445,458,478,490])B(x,136.013,-14.55,5.3,.022,.13,gelb,6)
  dach('Gepäckhalle',465,491.55,-21.15,-8,3.85)
  ost(465,-21.15,-8,3.85,[[-16.1,-13,0,2.76]])
  nord(-21.15,465,491.55,3.85,[[468,474,1.12,3.28],[480,489,1.12,3.28]],holz)
  nord(-8,465,491.55,3.85,[[467,473,1.17,2.77],[482,486,1.17,2.77]],holz)
  ost(491.55,-21.15,-3.75,3.85,[[-15.86,-13.2,0,2.64]],holz)
  dach('Personalzugang',491.55,495.8,-16.4,-3.75,3.47)
  nord(-16.4,491.55,495.8,3.47);ost(495.8,-16.4,-3.75,3.47)
  teil('Sturz Hotel',494.4,-3.75,2.36,3.32,.17,holz,2.68,'wood',19)
  for(const x of [470,478,487])licht(x,-14.58,3.85)
  licht(493.9,-9.1,3.47)
  teil('Gepäckband',474.9,-18,13,.93,1.89,anthrazit)
  for(const j of [-1,1])B(474.9,136.96,-18+j*.91,13,.14,.09,silber,6)
  for(let i=0;i<33;i++)B(468.5+i*.395,136.95,-18,.061,.046,1.68,stahl,6)
  for(const [x,farbe] of [[469.8,blau],[472,rot],[476.2,gelb],[480,holz]]){
   teil('Reisekoffer',x,-18,1.22,.66,.9,farbe,.98)
   B(x,137.684,-18,.42,.092,.135,anthrazit,6)
  }
  for(const [x,h] of [[469.3,1.14],[474.2,1.57],[483.6,1.17],[485.4,.83]])koffer(x,-10.96,1.7,h,gruen)
  schild('PERSONAL   /   DACH   →',441.85,-20.12,2.36,Math.PI,gruen,3.04)
  schild('HOTEL   /   SERVICE',450.38,-14.55,3.21,-R,rot,3.15)
  schild('SONNRAIN   /   GEPÄCK',465.13,-14.55,3.45,R,blau,3.14)
  schild('02    /    KAMERA   →',494.4,-3.87,2.4,Math.PI,rot,3.11)
 }
 if(m.n===10){
  // Der Korridor verläuft westlich der beiden Panzerspuren. Nur die
  // Querung des Rollwegs liegt im Freien. Die Konvoiachse bleibt frei.
  const pruef=raum('Frachtprüfung',129,148,17,49,5.4)
  const sortier=raum('Sortierhof',129,148,71,111,5.4)
  const ab=ort('Paketgasse',138.5,-3),seite=ort('Frachtportal',138.5,113.25)
  const tor=ort('Frachtost innen',138.5,81)
  // Rücksprung am Hallenende. Hier schliesst der Belag an die Ausfahrt.
  m.decks.push([129,145,111,120,0])
  ;(m.podeste??=[]).push({name:'Frachtportal',x:137,y:0,z:115.5,w:16,d:9,mat:'concrete',phase})
  weg('Hofgasse',ab,ort('Frachttor Nord',138.5,19.5),pruef,ort('Rollfeld Nord',138.5,46),
   ort('Schutzinsel',138.5,62),tor,sortier,seite,ort('Ausfahrtsgasse',152,113.25),'Hallengasse')
  for(const [l,r] of [[17,49],[71,111]]){
   dach('Frachtüberdachung',128.94,148.06,l,r,5.4)
   for(const z of [l,r])nord(z,129,148,5.4,[[135,142,0,4.1]],stahl)
   ost(129,l,r,5.4,[],0x727c7e)
   for(let z=l+3;z<r;z+=7.4){
    B(138.5,5.21,z,18.93,.37,.23,anthrazit,6)
    for(const u of [-1,1]){
     licht(138.5+4*u,z,4.993,3.48)
     B(138.5+2.54*u,.018,z,.125,.023,5.1,gelb,6)
    }
   }
   // Stützen nur auf geschlossenen Wandfeldern. Der frühere Träger
   // vor der Hallengasse stand frei mitten in der Toröffnung.
   for(const z of [l+2,l+11,l+20,r-2])B(129.12,2.68,z,.074,5.36,.35,gelb,6)
   for(const z of l===17?[19,29,37,47]:[75,86,98,109])B(147.88,2.68,z,.074,5.36,.35,gelb,6)
   for(const x of [132.86,144.23])for(let j=0;j<3;j++){
    const z=l===71&&x>140&&j===2?97.8:l+(r-l)*(.24+.28*j)
    if(x>140&&z<84&&l===71)continue
    rampe(x,z,2.87,3.24,1.16+(j%2)*.68,j===2?blau:holz)
    for(const d of [-1,1])B(x,.067,z+d*1.31,3.02,.134,.235,anthrazit,6)
   }
  }
  ost(148,17,49,5.4,[[21,27,1.07,2.94],[31,35,0,3.52],[39,45,1.07,2.94]],blau)
  ost(148,71,111,5.4,[[78.2,83.8,0,3.86],[88.5,96,1.04,2.74],[101,106,0,3.65]],blau)
  for(const [z,wort] of [[17,'FRACHT   /   THUN'],[71,'AUSFAHRT   ↑']]){
   schild(wort,138.5,z-.11,6.4,Math.PI,gruen,4.69)
   for(const x of [134.65,142.35])for(let i=0;i<6;i++)
    B(x,.15+i*.3,z-.11,.38,.28,.046,i%2?gelb:anthrazit,6)
  }
  // Seitliche Wände markieren die Wartezone, ohne die Sicht auf den
  // rollenden Verkehr oder die 22 m breite Ausweichspur zu blockieren.
  for(const z of [46.5,73.5])for(const x of [132.66,144.3])
   teil('Radabweiser',x,z,2.65,.91,.59,0xadb3a3,0,'concrete',17)
  for(let i=0;i<12;i++)B(138.5,.042,50+i*1.83,3.79,.02,.52,0xe9dfb8,4)
  schild('P2   /   HALLENGASSE',147.89,81,4.83,-R,blau,4.46)
  schild('FREIER AUSGANG   →',147.89,103.5,4.32,-R,gruen,4.31)
  for(const [z,name] of [[81,'NORD'],[103.5,'SÜD']]){
   for(const d of [-1,1])B(144.6,.027,z+d*2.14,6.66,.019,.12,weiss,4)
   S(name+'   ↑',144.2,.042,z,3.26,.81,-R,weiss,z===81?blau:gruen,0,-R)
   for(const d of [-1,1])for(let i=0;i<6;i++)
    B(147.887,.15+i*.3,z+d*(z===81?3:2.7),.041,.29,.32,i%2?gelb:anthrazit,6)
  }
  // Empfang der Gepäckstücke. Das Gepäckband steht auf der Rückseite
  // des gedeckten Bereichs und hat einen festen Abschluss am Scanner.
  teil('Förderband',130.18,93,.98,.91,15.4,anthrazit)
  for(let j=0;j<39;j++)B(130.18,.921,85.6+j*.39,.95,.044,.09,silber,6)
  for(const z of [86,89.2,95.8])teil('Eilfracht',130.18,z,.66,.58,1,holz,.95,'wood',19)
  teil('Scanner',130.18,98,1.49,2.02,1.6,blau)
  // Die Ausfahrt hat noch eine zweite Deckungslinie an den Laternen.
  for(const [x,z] of [[174,114],[197,129.92],[211,114.6],[225,130.03]]){
   rampe(x,z,4.1,1.95,1.28,blau)
   B(x,.78,z-1,3.67,.184,.052,gelb,6)
  }
 }
 if(m.n===11){
  teil('Probentorsturz',1251.5,0,.21,3.24,4.2,rot,2.76)
  schild('BÜHNE   /   PROBE',1251.37,0,3.96,-R,rot,3.3)
  for(const z of [-2.2,2.2])for(let i=0;i<9;i++)
   B(1251.4,6.15+i*.3,z,.08,.29,.2,i%2?anthrazit:gelb,6)
  for(let i=0;i<15;i++){
   const x=1226.85+1.7*i
   B(x,6.019,0,1.65,.034,3.68,i%3?0x85847b:0x918d84,17)
   for(const j of [-1,1])B(x,6.038,j*1.66,1.38,.015,.055,weiss,4)
  }
  // Ausgemusterte Kulissenteile auf Böcken geben seitliche Deckung.
  for(const [x,z,farbe] of [[1234,-8.8,blau],[1244.6,-14,rot]]){
   teil('Stapel Bühnenböden',x,z,4.48,1.11,1.52,holz,0,'wood',19)
   for(let i=0;i<5;i++)B(x,6.17+i*.203,z,4.51,.047,1.57,farbe,6)
   for(const j of [-1,1])B(x+j*1.44,6.56,z,.125,1.16,1.62,anthrazit,6)
   S('BERN   /   BODEN',x,6.63,z+.815,2.06,.34,0,weiss,farbe)
  }
  // Zwei echte Arbeitsräume hinter der Attrappe. Die Nordtür rahmt
  // die seitliche Kulisse ein. Der direkte Weg aus der Pause bleibt frei.
  const saal=raum('Schreinerei',1247.5,1270,-35.6,-24.6,4.45,'wood')
  const farbe=raum('Farbmischraum',1270,1284.5,-35.6,-12.5,4.45)
  const pruefen=ort('Farbmuster',1279.6,-8.47),blick=ort('Kulissenblick',1279.6,-.5)
  weg('Pausenraum',saal,ort('Lackschleuse',1274,-30.1),farbe,
   ort('Musterwagen',1279.6,-20.1),pruefen,blick,'Kulissenbau')
  // Nach dem Absteigen kann man direkt zur Probe durch den Garten.
  // Den Wegknoten am Fuss der rollenden Wand auf der Südseite passieren.
  weg('Inselende',ort('Kulissenwagen',1213,5.8),ort('Rasenkante',1226,3.2),
   ort('Probeplatz',1237,0),ort('Probentor',1251.5,0),'Kulissenbau')
  dach('Schreinerei',1247.5,1270,-35.6,-24.6,4.45)
  dach('Absaugung',1270,1284.5,-35.6,-12.5,4.45)
  nord(-35.6,1247.5,1284.5,4.45,[[1250,1258,1.48,3.37],[1274,1281,1.29,3.29]],0x8b5b44)
  nord(-24.6,1247.5,1270,4.45,[[1252,1261,1.48,3.37]],holz)
  ost(1270,-35.6,-12.5,4.45,[[-31.91,-28.3,0,3.31],[-22,-15,1.47,3.48]])
  ost(1284.5,-35.6,-12.5,4.45,[],0x9c7355)
  teil('Schreinereisturz',1247.5,-30.1,.21,1.65,2.7,holz,2.55)
  teil('Nordsturz',1279.6,-12.5,3.44,2.66,.23,blau,3.34)
  for(const x of [1250,1258,1265,1276])licht(x,-30,4.45)
  for(const z of [-22,-16])licht(1276,z,4.45)
  for(const x of [1251,1256.9,1264.1]){
   teil('Hobelbank',x,-33.5,4.64,.95,1.48,holz,0,'wood',19)
   for(let j=0;j<3;j++)B(x-.12*j,7+j*.104,-33.6,3.03+j*.15,.098,.35,0xc3975f,19)
   for(const u of [-1,1])B(x+u*1.68,6.77,-32.7,.24,.54,.26,0x4b6366,6)
  }
  for(const x of [1252,1264]){
   teil('Plattengestell',x,-25.6,4.22,1.45,1.11,holz,0,'wood',19)
   for(let j=0;j<6;j++)B(x,6.13+.22*j,-25.6,4.26,.042,1.15,0xcdaa79,19)
  }
  // Muster der drei in der Berner Kulisse eingesetzten Anstriche.
  for(const [i,c] of [0xb39773,0x93745d,0xc9b190].entries()){
   const z=-23+i*3.44
   teil('Farbmischer',1271.93,z,2.33,1.15,2.02,stahl)
   teil('Mischbehälter',1271.93,z,1.7,.72,1.7,silber,1.15).modell=true
   C(1271.93,7.49,z,1.76,.75,1.76,silber,6)
   C(1271.93,7.868,z,1.64,.02,1.64,c,0)
   B(1270.14,8.11,z,.124,1.49,1.42,c,17)
   B(1284.35,7.51,z,.134,2.49,2.02,c,17)
   S('BE   /   0'+(i+1),1284.269,8.13,z,1.53,.37,-R,weiss,gruen)
  }
  for(const x of [1277,1281])koffer(x,-33.9,3.1,1.3,blau)
  schild('WERKSTATT  →  BÜHNE',1247.38,-30.1,2.61,-R)
  schild('LACK   /   MUSTER',1269.88,-30.1,3.54,-R,rot,3.79)
  schild('KULISSE    •    BERN',1279.6,-12.64,3.38,Math.PI,gruen,3.84)
  // Jede Achse nutzt den Rand ihres eigenen, schräg verlaufenden
  // Korridors. Keine Pfeiler im mittleren Lichtraum des Panzers.
  const linie=(a,b,x)=>N[a].z+(N[b].z-N[a].z)*(x-N[a].x)/(N[b].x-N[a].x)
  for(const x of [466,531,609,694]){
   const z=linie('Waschplatz','Innenhof',x)
   for(const s of [-1,1]){
    teil('Waschgalerie',x,z+s*9.6,.58,8.56,.71,gruen)
    for(let j=0;j<4;j++)B(x,6.49+.51*j,z+s*9.6,.59,.246,.73,gelb,11)
    B(x,13.45,z+s*6.14,.46,.14,3.65,weiss,12)
   }
   teil('Wasserleitung',x,z,.86,.56,20,gruen,7.87)
   for(const a of [-1,1])for(let j=-3;j<4;j++)B(x+.49*a,14.11,z+j*2.85,.18,.19,.81,silber,6)
  }
  for(const [x,j] of [[644,-1],[679,1],[735,-1],[755,-1],[796,1]]){
   const z=linie('Ostring','Brückenkurve',x)+10.64*j,c=j===1?blau:rot
   teil('Frachtcontainer',x,z,12.36,3.1,2.6,c)
   for(let i=0;i<20;i++)B(x-5.79+i*.605,7.53,z-j*1.31,.11,2.77,.069,anthrazit,6)
   for(const s of [-1,1]){
    B(x,7.55+s*1.44,z,12.42,.13,2.72,stahl,6)
    B(x+s*6.23,7.51,z,.125,3.09,2.71,stahl,6)
   }
   S('TH   '+x,x,7.68,z-1.37*j,3,.67,j===1?Math.PI:0,weiss,c)
  }
  for(const x of [562,603,644]){
   const z=linie('Bahnquerung','Unterführung',x)
   for(const s of [-1,1]){
    // Die schrägen Tunnelwände sind 11 m von der Achse entfernt.
    // Schmale Leuchtkästen liegen direkt an der Wand hinter der Rinne.
    const seitlich=z+s*11.38
    teil('Tunnelnische',x,seitlich,1.26,1.21,.52,0x808780,0,'concrete',17)
    B(x,7.36,seitlich,.73,.31,.38,gelb,12)
    B(x,7.02,seitlich,1.28,.17,.56,anthrazit,6)
    for(const u of [-1,1])B(x+u*.64,6.78,seitlich,.043,.64,.42,gelb,11)
   }
  }
 }
 if(m.n===12){
  // Die Schranknische der bisherigen Kabeltrasse ist bereits bis zur
  // Rückwand begehbar. Aus der Rückwand wird ein Durchgang mit Sturz.
  const schrank=m.solids.find(b=>b.id==='Wartungsschrank'&&b.x===113.75&&b.z<50)
  schrank.h=1.68;schrank.y=15.72
  m.ortsdetails=m.ortsdetails.filter(([typ,[x,y,z]])=>
   !(typ==='box'&&Math.abs(x-113.75)<1&&Math.abs(z-44.51)<.01&&y===13.26))
  const passage=raum('Pressepassage',91.2,116.8,27.5,44.35,4.7,'wood')
  const eingang=ort('Akkreditierung',95.2,35.925),tisch=ort('Presseplatz',113.75,35.925)
  weg('Publikumsfoyer',eingang,passage,tisch,ort('Servicenische',113.75,47.7),'Kabeltrasse')
  nord(27.5,112,116.8,4.7)
  nord(44.35,91.2,116.8,4.7,[[112,115.5,0,2.88]])
  ost(91.2,27.5,44.35,4.7,[[29,33,1.06,3.71],[35,41,1.06,3.71]],gruen)
  ost(116.8,27.5,44.35,4.7,[[30,40,1.03,3.89]],gruen)
  dach('Presseraum',91.2,116.8,27.5,44.35,4.7)
  teil('Pressesturz',95.2,27.5,3.08,3.98,.22,holz,3.02,'wood',19)
  for(const x of [95.3,102.4,109,114.6]){
   licht(x,32.26,4.7);licht(x,40.67,4.7)
  }
  // Materialkoffer entlang des Lastenwegs. Zwischen den beiden Reihen
  // bleibt die Sicht zur Servicenische und zum Nachrichtenbild erhalten.
  for(const [x,z,h] of [[96.26,41.4,.96],[98.5,41.4,1.31],[109,41,.89],[111.08,41,1.43],[113.42,30,1.07]])
   koffer(x,z,1.96,h,blau)
  for(const x of [100.5,105,109.5]){
   teil('Schreibpult',x,32.37,3.49,.91,1.36,holz,0,'wood',19)
   for(const j of [-1,1]){
    const u=x+j*.83
    teil('Redaktionsmonitor',u,32.21,.96,.65,.135,anthrazit,1.03)
    B(u,13.357,32.286,.873,.526,.026,0x4f8591,12)
    B(u,12.98,32.21,.12,.155,.08,stahl,6)
    B(u,12.941,32.72,.78,.045,.268,anthrazit,6)
    B(u+.54,12.939,32.67,.26,.021,.292,weiss,0,0,.28)
   }
  }
  teil('Sendebild',104,44.12,4.7,2.7,.174,anthrazit,.84).modell=true
  schild('PRESSE   /   TECHNIK',95.2,27.36,3.03,Math.PI,rot,3.56)
  schild('FOYER   /   DACH',95.2,27.64,3.03,0,gruen,3.56)
  schild('SEITENAUSGANG   ↑',113.75,44.184,3.29,Math.PI,gruen,3.37)
  schild('PRESSE   /   FOYER',113.75,44.51,3.26,0,rot,3.37)
  for(const z of [28.54,31.82,35.29,38.83,42.2])B(95.2,12.021,z,.139,.023,2.43,gelb,6)
  for(const j of [0,1,2])B(110,12.021+j*.001,43.43+j*.12,3.36,.026,.076,j===0?rot:stahl,6)
 }
 // Die alte Achse ist eine Bodenfläche. Eine Wache folgt der geknickten
 // Linie um das Hindernis. Aufzüge und Fahrzeuge behalten ihre Haltepunkte.
 function knick(von,nach,...punkte){
  const a=typeof von==='string'?N[von]:von,b=typeof nach==='string'?N[nach]:nach
  const e=m.ways.find(w=>w.a===a&&w.b===b||w.a===b&&w.b===a)
  if(!e)throw Error(m.id+' · Anschluss fehlt für '+(a?.name||b?.name))
  if(e.kind==='indoor')m.ways.splice(m.ways.indexOf(e),1)
  else e.umgangen54=true
  m.links[a.i]=m.links[a.i].filter(([i])=>i!==b.i)
  m.links[b.i]=m.links[b.i].filter(([i])=>i!==a.i)
  const pfad=[a,...punkte.map(([x,z])=>P('',x,z,a.y,a.phase)),b]
  spur(pfad,1.4)
  plan.knicke.push(pfad)
 }
 const anschluss=(x,z)=>m.points.find(p=>!p.name&&p.x===x&&p.z===z)
 if(m.n===9){
  knick('Dachabsatz','Helideck',[499,-35])
  knick('Terrassenstieg','Dachgarten',[485.5,49.8])
 }else if(m.n===10){
  knick(anschluss(9.25,-10),'Verbindungsgang',[8.8,-8.8])
  knick('Verbindungsgang',anschluss(-9.5,-6),[-8,-8.8])
  knick('Verbindungsgang',anschluss(9,-6),[8.2,-8])
  knick('Waldrand','Zaunweg',[-207,-115])
 }else if(m.n===11){
  knick('Pausenraum','Kulissenbau',[1261,-5.5],[1262,-1],[1262.5,-.5])
 }else if(m.n===12){
  knick(anschluss(29.75,14),'Seitensteg',[34.3,14.9])
  knick('Seitensteg','Foyertür',[37.4,14.9])
  knick('Ufertreppe','Setzerei',[-248,78.8])
  knick('Hofgasse','Innenhof',[-2,81.9])
  knick('Maske','Terrassentreppe',[124.87,10.4])
 }
}
export function bildBerge54(k,m,bewegt){
 if(!m.berg54)return
 for(const [art,p] of m.berg54.teile)k[art](...p)
 if(m.n===10){
  // Die Leuchten folgen derselben Freigabe wie das physische Rolltor.
  for(const frei of [false,true]){
   const bild=k.begin()
   for(const z of [77.81,84.19])k.box(148,2.27,z,.28,.51,.19,frei?0x6fe597:0xe73625,12)
   k.end()
   bewegt.push(s=>{bild.visible=frachtFrei54(s)===frei})
  }
 }
}
