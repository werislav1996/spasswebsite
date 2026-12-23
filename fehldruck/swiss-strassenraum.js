// Der sichtbare Belag, der Bodenindex und die Trefferflächen teilen sich
// dieselben Abmessungen. Keine der Teilflächen ist ein zusätzlicher Missionsknoten.
export function strassenraum(m){
 m.trottoirs=[]
 m.strassenraum=[]
 function feld(name,l,r,h,v,y,phase,farbe=0x8b8983,stil=5){
  m.trottoirs.push({name,x:(l+r)/2,z:(h+v)/2,y,w:r-l,d:v-h,phase,farbe,stil,mat:'concrete'})
  m.decks.push([l,r,h,v,y])
 }
 function bau(type,x,y,z,w,h,d,farbe,mat='metal',angle=0){
  const b={id:'strasse-'+m.n+'-'+m.strassenraum.length,kind:'sbau',bau:true,modell:'strasse',
   x,y:y+h/2,z,w,h,d,type,farbe,mat,angle}
  m.strassenraum.push(b)
  m.solids.push(b)
 }
 const auto=(x,y,z,i)=>bau('auto',x,y,z,4.56,1.56,1.96,i,'metal',Math.PI/2)
 const mast=(x,y,z,h=4.6)=>bau('laterne',x,y,z,.22,h,.22,0x31433f)
 const blumen=(x,y,z,w,d)=>bau('trog',x,y,z,w,.74,d,0x8f7260,'concrete')
 const kaffee=(x,y,z,c)=>bau('terrasse',x,y,z,2.19,1.04,1.06,c,'wood')
 const poste=(x,y,z)=>bau('post',x,y,z,.65,1.43,.53,0xf6bd22)
 const verteiler=(x,y,z)=>bau('strom',x,y,z,1.57,1.32,.68,0x798179)
 const hydrant=(x,y,z)=>bau('hydrant',x,y,z,.31,.91,.31,0xa4312b)
 const signal=(x,y,z)=>bau('blinker',x,y,z,.38,1.22,.38,0xe4aa35)
 switch(m.n){
 case 1:{
  const weg=(name,l,r,h,v,y=4.113)=>feld(name,l,r,h,v,y,4)
  const asphalt=(name,l,r,h,v)=>feld(name,l,r,h,v,4.009,4,0x55595c,4)
  // Vom Haus bis zur Rampe liegen alle Beläge auf demselben Nullniveau.
  // Gleiche Kanten laufen auch dort weiter, wo keine Patrouille vorbeikommt.
  const hof=(name,l,r,h,v,farbe=0x777975)=>feld(name,l,r,h,v,0,2,farbe)
  hof('Hoftor',-6.2,3,22.95,34.5)
  hof('Servicetür',20.91,31.5,13,20.54)
  hof('Trockenplatz',15,31.5,20.54,34.5)
  hof('Hofgang',-17,34,34.5,47.5)
  hof('Velounterstand',-24,-1.5,47.5,62.5)
  hof('Spielweg',9.5,37.7,47.5,62.5)
  hof('Hofquerung',-39.5,37.7,62.5,63.5)
  hof('Spielhof',5.5,37.7,63.5,96.5)
  hof('Hofausfahrt',-39.5,37.7,96.5,97)
  feld('Hofeinfahrt',-39.5,-13.5,97,111,0,3,0x56585a,4)
  feld('Parkfelder',-32,2,111,143.5,0,3,0x595e5e,4)
  feld('Zugang Einkaufshalle',2,34,111,116,0,3)
  feld('Nebenstrasse',-147.5,-82,121,135,0,3,0x54575b,4)
  feld('Treppenantritt',-50.45,-47.95,145,146,0,3)
  feld('Parkausgang',-62.55,-47,171.4,172,4,3)
  weg('Marktgasse',58,73.4,119,137,4)
  weg('Liefergasse',73.4,83,92,127,4)
  weg('Caféhinterhof',83,101.5,92,102.5,4)
  weg('Caféterrasse',83,101.5,117.5,127,4)
  weg('Marktlauben',114.5,123.5,133.5,152,4)
  weg('Passagenplatz',128,154,152,182,4)
  weg('Bäckergang',138,148,216,222.5,4)
  const betrieb=(name,l,r,h,v,farbe=0x797a75,phase=5)=>feld(name,l,r,h,v,4,phase,farbe)
  betrieb('Versandzugang',153.5,169.5,196.56,216)
  betrieb('Lieferbucht',171,197,167,188)
  betrieb('Ladebüro',176,197,122,147)
  betrieb('Rollenbahn',198.5,237.5,188,210)
  betrieb('Hallenhof',200,237.5,210,232)
  betrieb('Sanitätsraum Nord',176,192,210,214)
  betrieb('Sanitätsraum Süd',176,192,230,234.5)
 // Nordabschluss an der Aussenseite der Schleusenwand. Die offene
 // Südseite hinter der zweiten Wand gehört zum begehbaren Ladenhof.
 betrieb('Materialschleuse',196.5,204.5,239.7,253.5)
  betrieb('Ladenhof',175,204.5,253.5,273.5)
  betrieb('Zustellung',197,204,273.5,284.5)
  betrieb('Bürozugang',204,221,264,274)
  // Die alten Gleisachsen liegen bündig zwischen den Betonfeldern.
  // Der Kopf der Rampe und die beiden Tore sind schwellenlos.
  betrieb('Hofdurchfahrt',23.5,53.5,185.5,205)
  betrieb('Hallentor',38.5,53.5,205,233)
  betrieb('Werkplatz',38.5,78,233,266)
  betrieb('Kiesstreifen',78,121.5,229.5,235.5,0x827b70)
  betrieb('Gewerbehof',78,121.5,235.5,260)
  betrieb('Kiesstreifen',78,171.5,260,261.5,0x827b70)
  betrieb('Torvorfeld',121.5,130.5,241.5,260)
  betrieb('Anlieferung',130.5,171.5,234.5,260)
  betrieb('Laderampe',245.5,263,236,264,0x92918a,6)
  betrieb('Hofausgang',263,306.5,224,273.5,0x636667,6)
  betrieb('Rangierfläche',265,305.5,273.5,283.5,0x656668,6)
  betrieb('Lieferhof West',265,278.5,283.5,316.5,0x7a7870,6)
  betrieb('Lieferhof Ost',305.5,325.5,278,283.5,0x7a7870,6)
  betrieb('Laderand',278.5,325.5,316.5,321.31,0x7a7870,6)
  feld('Garagenvorplatz',-147.5,-99,121,122.56,.112,3)
  feld('Westlicher Fussweg',-147.5,-99,133.46,135,.112,3)
  feld('Werkstatthof',-147.5,-143.7,122.56,133.46,.098,3,0x72736e,17)
  for(const [x,z] of [[-142.3,121.88],[-106.3,134.41]])mast(x,.112,z)
  verteiler(-129.47,.112,121.57)
  bau('tonne',-140.83,.112,134.33,1.54,1.32,.95,0x29584c)
  bau('tonne',-138.92,.112,134.33,1.54,1.32,.95,0x434950)
  auto(-119,0,124.14,5)
  // Nebenstrasse westlich der Garagenrampe und Wendeschleife zum Markt.
  asphalt('Westbogen',-92.5,-62.55,160.4,180.5)
  asphalt('Ostbogen',54.5,71.5,149,180.5)
  asphalt('Marktzufahrt',71.5,99,163,180.5)
  // Von der Haltestelle führen zwei abgesenkte Übergänge zum Südtrottoir.
  // Die obere Landung der Durchfahrt endet am Gehweg.
  for(const [l,r,tief] of [[-47,-27],[-27,-23,1],[-23,30],[30,34,1],[34,34.5],[34.5,54.5]]){
   const h=l<34.5?160.5:155.09
   weg('Ladenseite',l,r,h,tief?168.8:170.4)
   if(tief)weg('Absenkung Nord',l,r,168.8,170.4,4.038)
  }
  weg('Vorfeld am Kiosk',-47,-29.5,159,160.5)
  weg('Hauseingänge',-29.5,-8,158.5,160.5)
  weg('Café-Vorplatz',54.5,59.1,155.09,166.7)
  weg('Insel am Gleisbogen',-69.5,-63.1,160.4,169.6)
  weg('Westlicher Randweg',-92.5,-89.2,160.4,180.5)
  for(const [l,r,tief] of [[-92.5,-27],[-27,-23,1],[-23,30],[30,34,1],[34,80.2]]){
   weg(tief?'Absenkung Süd':'Parkstreifen',l,r,180.5,182.69,tief?4.038:4.074)
   weg('Südseite',l,r,182.69,r<=34?185.5:r<=71?184.5:183.5)
  }
  weg('Wohnzeile',-70.5,23.5,185.5,186)
  weg('Hauseingänge Süd',-14,23.5,186,187.5)
  weg('Vor der Hofdurchfahrt',34,53.5,183.5,185.5)
  weg('Zugang Ost',53.5,71,183.5,184.5)
  // Eigene Stellplätze für Papierlieferung und Nachtschicht.
  for(const [x,z,stapel] of [[58.8,236,3],[61.5,236,1],[81,236,2],[83.54,236,2],[86.1,236,4],[107,236,2],[112,254.1,1],[113.85,254.15,3],[149.9,236.08,2]]){
   bau('druckgut',x,4,z,1.61,.158+.424*stapel,1.15,stapel,'wood')
  }
  // Die beiden Lieferwagen stehen mit dem Heck an den Rampen im Werkplan.
  // Neben der Schichtgarage bleibt ein einziger privater Parkplatz besetzt.
  bau('nachtwagen',86.97,4,253.93,1.96,1.56,4.56,0,'metal')
  for(const [x,z] of [[66,236.32],[98.94,254.28],[153,236.23]])bau('rollbox',x,4,z,2.16,1.73,1.45,0x346458)
  for(const [x,i] of [[-76,2],[-57,0],[-19,1],[5,4],[13,5],[47,2],[62,3]])auto(x,4.074,181.59,i)
  for(const x of [-81,-38,-30.2,-1.2,18.7,52.1,68.6])bau('linde',x,4.074,181.64,.49,3.4,.49,0x5b713a,'wood')
  for(const x of [-46,-11.3,38.3])bau('linde',x,4.113,168.5,.49,3.4,.49,0x4c6439,'wood')
  for(const x of [-47.5,8.9,55.4])bau('parkuhr',x,4.074,181.44,.34,1.52,.28,0x26496d)
  for(const [x,z] of [[-22.2,169.83],[29.3,169.83],[-27.76,181.32],[34.83,181.32]])bau('ampel',x,z<180?4.113:4.074,z,.19,3.16,.19,0x374645)
  poste(-3.6,4.113,162.1);verteiler(-33,4.113,160.02);hydrant(35.44,4.113,167.98)
  bau('korb',24.72,4.113,164.67,.58,.96,.58,0x305145)
  kaffee(42.3,4.113,158,0x206258);kaffee(46.31,4.113,158.75,0x206258)
  blumen(39.5,4.113,159,1.57,.74)
  // Zwei nebeneinander liegende Höfe. Der Sandkasten gehört zur Bank am
  // Spielhof, der Kletterturm zur Grünfläche hinter dem Waschhaus.
  bau('sandkasten',29.5,0,60.6,4.1,.31,3.75,0xbb9056,'wood')
  bau('spielturm',-34,0,87.7,2.12,2.45,2.12,0x99432c,'wood')
  bau('tonne',-19.1,0,95.7,1.54,1.32,.95,0x285946)
  bau('tonne',-17.2,0,95.7,1.54,1.32,.95,0x3c4649)
  kaffee(79,4,159.3,0x943938);kaffee(82.8,4,159.3,0x943938)
  mast(75,4,155.8);mast(111,4,131)
  break
 }
 case 2:
  feld('Taxikante',-188.8,-171.2,-101,-98.75,6.105,2)
  for(const x of [226.21,251.9])bau('dachmast',x,0,43.18,.154,5.62,.153,0x38404a)
  bau('ruf',-185,6.105,-100,.48,2.14,.39,0x235781)
  bau('strom',112.7,0,103.2,1.57,1.32,.68,0x315474)
  bau('wagenzug',232.1,0,120,3.2,1.48,1.92,0xc99b3e)
  signal(244.6,0,115);signal(233.4,0,62.8)
  bau('schranke',245,0,45,1.01,1.04,.76,0xdfb33c)
  break
 case 3:
  feld('Pannenbucht West',49,99,10.45,15.2,.009,1,0x605b56,4)
  feld('Raststättenweg',2704,2720,10.8,13.9,.105,3)
  bau('ruf',91,.009,14.6,.48,2.14,.39,0xdc6227)
  bau('korb',2717,.105,12.8,.58,.96,.58,0x344845)
  verteiler(2706,.105,12.9)
  m.mittelland.bauen(m,{feld,mast,auto,verteiler})
  break
 case 4:
  for(const x of [-53.5,-42.5])bau('rosen',x,4,-5.5,.91,2.54,4.7,0x375037,'wood')
  for(const x of [-52,-44])bau('laterne',x,4,44.4,.22,1.07,.22,0x514733)
  for(const z of [61.1,64.5])bau('liege',-32,0,z,2.08,.58,.84,0xe6dac0,'wood',Math.PI/2)
  blumen(10.6,4,36.6,.9,3.4)
  break
 case 5:
  m.luzern.ufer(m,feld,bau,kaffee)
  for(const [x,z] of [[-116,-106.5],[-111.8,-106.5],[3,-50.7],[7.32,-50.7],[11.64,-50.7]])kaffee(x,4,z,0x8b3931)
  blumen(-114,4,-108.62,6.22,.94);blumen(7.4,4,-53.07,5.1,.87)
  mast(-82.3,4,-81.73);mast(-5,4,-49.63);mast(19,4,-32.44)
  for(const [x,z,w] of [[-3.6,-30.14,12.8],[17.73,-30.14,12.2]])bau('kaigitter',x,4,z,w,.976,.313,0x324340)
  poste(-56.4,4,-37.65);hydrant(-120,4,-30.1)
  break
 case 6:{
  // Offene Vorfelder sind bis zur eingefassten Wasserkante begehbar.
  // Die H-Flächen selbst bleiben die beiden Originaldecks im Ortsplan.
  const steg=(name,l,r,h,v,phase=4,c=0x6c787b)=>feld(name,l,r,h,v,0,phase,c,5)
  steg('Vorfeld',-82,-35,-16,16,1)
  steg('Antritt Halle',-95,-82,-20,-16,1)
  steg('Antritt Startfeld',-40,-35,-19,-13,1)
  bau('auto',-99.25,0,9.5,2.02,1.57,4.7,5)
  // Die Stirnseiten treffen die schrägen Läufe bündig. Die kurze Fächerung
  // setzt die schiefe Kante im rechteckigen Bodenindex in 24-cm-Streifen um.
  const stand=m.nodes.Flugstand,wand=stand.z+stand.d/2
  for(const {a,b,w,kind} of m.ways)if(kind==='stairs'&&a.x<0){
   const oben=a.y?a:b,unten=a.y?b:a,s=oben.x<stand.x?-1:1
   const dx=unten.x-oben.x,dz=unten.z-oben.z,u=w/2/Math.hypot(dx,dz)
   const A=oben.x+s*dz*u,Z=oben.z-s*dx*u,E=oben.x-s*dz*u,V=oben.z+s*dx*u
   const ende=s<0?stand.sides.S[0][1]:stand.sides.S[1][0]
   const belag=(x,y,h)=>feld('Flugstandpodest',Math.min(x,y),Math.max(x,y),wand,h,stand.y,1,0x75858d,7)
   const n=Math.ceil(Math.abs(E-A)/.24)
   for(let i=0;i<n;i++)belag(A+(E-A)*i/n,A+(E-A)*(i+1)/n,Z+(V-Z)*(i+1)/n)
   belag(E,ende,V)
   m.rails.push([A,wand,A,Z,stand.y],[E,V,ende,V,stand.y],[ende,V,ende,wand,stand.y])
  }
  steg('Kaiverbindung',2782.5,2797.5,14.5,23)
  steg('Slipkopf',2797.5,2817.5,14.5,41)
  steg('Werftzufahrt',2817.5,2834,-14.5,41)
  steg('Torvorplatz',2834,2850,-14.5,-7)
  steg('Kranplatz',2834,2850,7,41)
  steg('Torplatz',2850,2897,-7.5,7.5)
  steg('Werkportal',2897,2900,-7.5,7.5)
  steg('Hallenanschluss',2960,2973,22.5,32.5,5)
  steg('Zuschnittzugang',2993,3004.5,23,32,5)
  steg('Packzugang',3035.5,3043.5,23,32,5)
  steg('Ladeweg',3049.5,3058.5,38,69.5,6)
  for(const z of [76.25,90])steg('Randweg Unterführung',2885,2923,z,z+1.75,6,0x899196)
  for(const x of [2771.64,2792.32])bau('ring',x,0,40.27,.24,1.81,.24,0xd95227)
  for(const x of [2776,2789,2796])bau('poller',x,0,40.55,.52,.53,.48,0x313c40)
  bau('diesel',2771,0,34,1.23,2.01,.77,0x3a706b)
  verteiler(3031,0,77);mast(3076,0,72,7.8)
  break
 }
 case 7:
  for(const [x,y,z] of [[-141,12,-62],[-128,12,-68],[229,48,65.5],[348.62,65,-141.3]])signal(x,y,z)
  bau('ruf',-211,6,77,.48,2.14,.39,0xdf6728)
  verteiler(332,65,-128);hydrant(-195,6,76.35)
  break
 case 8:
  // Geschlossene Schleuse mit freier Nordzufahrt und Treppe im Süden.
  for(const [x,z,w,d] of [[-4.86,-22.11,.28,7.62],[16.86,-24,.28,12],[-.745,-29.85,7.246,.29],[12.98,-29.85,7.44,.29],[-2.49,-18.15,4.45,.29],[10.975,-18.15,11.46,.29]]){
   bau('kaverne',x,10,z,w,4.81,d,0x77827c,'concrete')
  }
  m.solids.push({id:'Liftvorraum-Sturz',kind:'swall',bau:true,x:2.49,y:14.101,z:-18.032,w:5.51,h:1.439,d:.565,mat:'concrete',farbe:0x65706b,stil:17})
  m.solids.push({id:'Liftvorraum-Decke',kind:'sroof',bau:true,x:6,y:14.97,z:-24,w:22,h:.32,d:12,mat:'concrete',farbe:0x555c5b,stil:17})
  for(const z of [18.1,35.9])bau('stuetze',246,12,z,.79,5.82,.81,0x64706c,'concrete')
  bau('passsperre',249.54,12,27,.49,1.14,22.12,0x923834)
  for(const z of [15.78,38.22])bau('leiteisen',239.5,12,z,19.6,.821,.241,0x7e8785)
  verteiler(244.1,12,18.5);signal(242.7,12,36.1)
  break
 case 9:
  poste(-124,0,81.01)
  bau('ruf',-124.4,0,72.92,.48,2.14,.39,0xffc238)
  bau('holzstoss',-181,0,47.3,5.41,1.69,1.24,0x85603e,'wood')
  mast(-184,0,70.2);mast(-146,0,48.7);mast(-158.9,0,119.6)
  break
 case 10:
  feld('Vorfeld Süd',-54,-14,88,121,.012,4,0x62676a,4)
  feld('Transportbucht',11,42,131,169,.012,5,0x5e6464,4)
  for(const z of [95,103,111])auto(-47,.012,z,4)
  for(const x of [-52,-16])for(const z of [90,119])signal(x,.012,z)
  for(const z of [136,162])mast(39,.012,z,8.8)
  for(const x of [-147,-110.6])bau('diesel',x,0,115,1.23,2.01,.77,0xa34632)
  for(const [x,z] of [[-93,73.66],[-42,46.1],[43.7,46.8]])mast(x,0,z,8.8)
  verteiler(-131,0,117.5);signal(84,0,192.5)
  break
 case 11:
  // Massiver Portalfuss am südlichen Rand der Zufahrt. Beide Fahrspuren
  // bleiben neben dem Pfeiler offen. Er schirmt den Blick zum Westtor ab.
  bau('stuetze',799.65,6,106.1,1.7,6.15,2.84,0xcb9637)
  for(const z of [86,140])bau('stuetze',844,6,z,.79,8.49,.81,0x51666b)
  for(const x of [366,375])bau('diesel',x,6,220,1.23,2.01,.77,0xd29139)
  verteiler(1111,6,-142.8);hydrant(1115,6,-143.1)
  mast(987,6,139.6,9.2);mast(1052,6,137.5,9.2)
  break
 case 12:
  feld('Laubengasse',-94.35,-85.65,93,129,12.022,2,0xad9f88,22)
  feld('Zeitungsplatz',-99.6,-94.35,98,114.85,12.104,2,0x9a8e7c,22)
  feld('Bogenhof',-85.65,-79.55,98,114.85,12.104,2,0x9a8e7c,22)
  poste(-96.36,12.104,101.5)
  bau('zeitungen',-98.62,12.104,108.16,1.51,1.67,1.1,0x2b4746,'wood')
  kaffee(-82.5,12.104,104.2,0x48654e);kaffee(-82.5,12.104,109.85,0x48654e)
  mast(-93.6,12.022,118.73);mast(-86.3,12.022,95.5)
  blumen(-86,12,151.45,3.4,.73);hydrant(-107.4,12,131.53)
  break
 }
}
