// Alle Treppen werden von unten nach oben angegeben. Dieselben Kanten
// führen den Dienst, die Bodenabfrage und den Schnitt im Abnahmebericht.
export function bernWege(m,{P,W,N,solid}){
 const bau=(id,x,y,z,w,h,d,farbe,stil=17,mat='concrete',modell=false)=>
  solid('sbau',x,y,z,w,h,d,mat,{id,bau:true,farbe,stil,modell})
 const podest=(name,x,z,y,w,d,phase)=>(m.podeste??=[]).push({name,x,z,y,w,d,phase})
 const lauf=m.bernWege=[]
 function kette(name,von,bis,punkte,phase,breite=5){
  const p=[N[von],...punkte.map(([x,z,y])=>P('',x,z,y,phase)),N[bis]]
  for(let i=1;i<p.length;i++){
   const a=p[i-1],b=p[i]
   const eben=a.y===b.y||b===N.Brückenfenster
   const e=W(a,b,breite,eben?'indoor':'stairs')
   // Der Anschluss im Osten wird in empore() um drei Meter angehoben.
   // Nicht bis zur Raummitte zeichnen. Die Raumplatte beginnt am Portal.
   e.nurWeg=true
   if(a.w||b.w)continue
   const quer=a.z===b.z,L=Math.hypot(a.x-b.x,a.z-b.z),dy=b.y-a.y
   const x=(a.x+b.x)/2,z=(a.z+b.z)/2
   // Runde Wegenden würden beim Abstieg das nächste Gefälle bis
   // 2.5 m weit überdecken. Ein Podest hat vier gerade Kanten.
   if(eben&&!(name==='Matte'&&quer))podest(name,x,z,a.y,quer?L:breite,quer?breite:L,phase)
   lauf.push({name,e,quer,L,eben})
   if(name!=='Matte'&&name!=='Hof'&&name!=='Brücke'){
    ;(m.schutz??=[]).push({x,y:(a.y+b.y)/2+1.7,z,w:quer?L:breite,d:quer?breite:L,h:Math.abs(dy)+3.8,klang:'stairs'})
   }
   // Im rechten Winkel treffen zwei 5 m breite Läufe auf ein gemeinsames
   // Querpodest. Dort sitzen die Holme auf der Aussenkante des Podests.
   if(name==='Matte'&&quer){
    podest('Uferabsatz',x,z,a.y,L+5,5,1)
    for(const side of [-1,1]){
     const cx=side===1?b.x:a.x
     m.rails.push([cx-2.5,z+side*2.47,cx+2.5,z+side*2.47,a.y])
    }
    for(const px of [x-L/2-2.46,x+L/2+2.46])m.rails.push([px,z-2.47,px,z+2.47,a.y])
    continue
   }
   if(name==='Hof'&&b.y>=24){
    const anzahl=Math.ceil(L/2.45)
    for(const x of [-92.48,-87.52])for(let j=0;j<=anzahl;j++)
     bau('Pfosten Hof',x,a.y+dy*j/anzahl+.48,a.z+(b.z-a.z)*j/anzahl,.086,1.13,.086,0x405253,6,'metal',true)
   }
   // Enden auf einem Querpodest nur bis zur äusseren Kante sichern.
   const kurzA=name==='Matte'&&i>1&&a.z===p[i-2].z||name==='Drucksaal'&&i===1||name==='Brücke'&&i===1?2.5:0
   // Auch der letzte ebene Absatz mündet rechtwinklig in die Setzerei.
   // Der Handlauf endet wie an den anderen Querpodesten vor der Kurve.
   const kurzB=name==='Matte'&&(p[i+1]?.z===b.z||b===N.Ufertreppe)||['Laube','Drucksaal'].includes(name)&&i===p.length-1?2.5:0
   const tiefe=L-kurzA-kurzB
   Object.assign(lauf.at(-1),{kurzA,kurzB})
   if(tiefe<.01)continue
   // Vor dem Atelier auch zwischen den offenen Holmen hindurchsehen.
   const fenster=name==='Hof'&&b.y>=24
   const n=Math.max(1,Math.ceil(Math.abs(dy)/(fenster?.12:.42)))
   for(const s of [-1,1])for(let j=0;j<n;j++){
    const u=(kurzA+tiefe*(j+.5)/n)/L,h=a.y+dy*u
    const X=a.x+(b.x-a.x)*u+(quer?0:s*(breite/2-.02))
    const Z=a.z+(b.z-a.z)*u+(quer?s*(breite/2-.02):0)
    // Am steilen öffentlichen Lauf reicht die Fassung des Sicherheitsglases
    // bis zum Dach. Ein Abwärtssprung kann den Holm nicht überfliegen.
    if(name==='Foyer'||name==='Drucksaal'||name==='Technik'&&s<0||name==='Hof'&&a.y>=21&&!fenster){
     solid('sglass',X,h+2.46,Z,quer?tiefe/n+.01:.11,3.34,quer?.11:tiefe/n+.01,'glass',
      {id:'Treppenfenster '+name,bau:true,modell:true})
    }
    if(fenster){
     for(const H of [.07,.47,1.02])bau('Holm '+name,X,h+H,Z,.083,.092,tiefe/n+.01,0x43534d,6,'metal',true)
    }else bau('Handlauf '+name,X,h+.46,Z,quer?tiefe/n+.01:.11,1.17,quer?.11:tiefe/n+.01,0x43534d,6,'metal',true)
   }
  }
 }
 // Die Breite der Tür darf nicht zum Steigungsfaktor werden. Die kurzen
 // ebenen Vorplätze verbinden die Raumknoten mit den ersten Stufen.
 kette('Matte','Aareufer','Ufertreppe',[
  [-251,132,0],[-251,122,3],[-251,118,3],[-251,108.5,6],
  [-251,106,6],[-246,106,6],[-246,103.5,6],[-246,95,9],
  [-246,92.5,9],[-251,92.5,9],[-251,90,9],[-251,83.5,12]
 ],1)
 podest('Ufertreppe',-246.25,80,12,14.5,7,1)
 kette('Hof','Hoftreppe','Dachatelier',[
  [-90,-21,15],[-90,-24,15],[-90,-32,18],[-90,-35,18],
  [-90,-44,21],[-90,-47,21],[-90,-57.5,24],[-90,-58,24]
 ],3)
 kette('Laube','Dachatelier','Laubengang',[[-76.5,-71,24],[-63,-71,24],[-44,-71,24],[-35,-71,24]],3)
 // Die Stützen werden aus diesem Profil gebaut, auch beim letzten
 // Querjoch. Das letzte Stück im Drucksaal auf 12 m bleibt eben.
 kette('Drucksaal','Drucksaal','Laubengang',[
  [-31,-3,12],[-31,-14,15],[-31,-20,15],[-31,-31,18],
  [-31,-37,18],[-31,-48,21],[-31,-54,21],[-31,-65,24],[-31,-68.5,24]
 ],3)
 kette('Brücke','Drucksaal','Brückenfenster',[
  [-22,4.375,12],[-16.3,4.375,13.5],[-13.7,4.375,13.5],[-7,4.375,15]
 ],4)
 // Die obere Platte beginnt schon bei x=147.5. Die alte, auf 41 m
 // verteilte Rampe lief hier noch 19.5 m unter dem Terrassenboden.
 kette('Foyer','Terrassentreppe','Dachterrasse',[
  [131.4,14,16],[134,14,16],[139.4,14,20],[142,14,20],[147.5,14,24]
 ],6)
 kette('Technik','Seitenausgang','Dachterrasse',[
  [167,69,15],[167,65,15],[167,55,18],[167,51,18],
  [167,42,21],[167,38,21],[167,29,24],[167,28,24]
 ],6)
 // Eckfelder zum Abbiegen frei lassen. Die seitlich versetzten
 // Zugänge münden in ebene Verteiler, nicht in den ersten Tritt.
 for(const [x,z,y,w,d] of [[-31,-71,24,5,5],[-31,4.375,12,5,5],[126,14,12,5,5],[167,79,12,5,5]])
  podest('Antritt',x,z,y,w,d,y===24||x<0?3:6)
 // Geschlossene Gebäudeflügel schirmen auch die Sicht- und Schussproben ab.
 // Die Hofeinfahrt lässt die Blickachse vom Atelierfenster zur Hofmitte frei.
 const fluegel=m.bernFluegel=[
  [-100.16,19.25,-31.4,13.66,15,41.2,0xaba087],
  [-59.95,19.62,-79.51,33.1,15.6,11.87,0xaa9170],
  [-34.95,19.68,-79.8,15.1,15.72,12.58,0xb3a486],
  ...[-58,-41,-24,-7].map((z,i)=>{
   const h=15.84-i*3
   return [-41.41,11.79+h/2,z,15.21,h,16.98,i%2?0xb3a98e:0x94836a]
  })
 ]
 for(const {x,w} of [{x:-2.92,w:8.46},{x:13.98,w:9.58}])
  fluegel.push([x,14.8,44.75,w,5.64,33.46,0xb49e7f])
 m.bernParzellen=[[-51,69,60,14,9.2],[-51,91,60,14,10.1],[-63,-26,19,24,8.9],[-12,-20,17,29,7.7]]
 for(const [x,z,w,d,h] of m.bernParzellen)fluegel.push([x,11.7+h/2,z,w,h,d,0xa99c80])
 for(const teil of fluegel)bau('Hofflügel',...teil,2,'concrete',true)
 const r=N.Dachatelier
 r.window='S';r.h=5.6;r.portal=5
 // Ein Handwerksatelier hat keine Kamerainsel des Nachrichtenstudios.
 r.roomName='Modellwerkstatt'
 // Der Dienstplan prüft seinen bisherigen Stellplatz zuerst. Nur die
 // Fensterbucht eignet sich für den Blick über die tiefe Werkstatt hinweg.
 N.Atelierfenster={name:r.name,x:-98,y:24,z:-64.6,w:3,d:3,phase:r.phase}
 r.inventar='regalN27 regalN71 pultE72 kofferW72'
 r.sides={S:[[-92.5,-87.5]]}
 // Die niedrige Fensterschürze lässt auch den sitzenden Blick in den Hof zu.
 for(const [l,u] of [[-103.5,-92.5],[-87.5,-76.5]]){
  r.sides.S.push([l,u])
  bau('Atelierbrüstung',(l+u)/2,24.22,-58,u-l,.44,.17,0x867a64,19)
  solid('sglass',(l+u)/2,26.01,-58,u-l,3.14,.11,'glass')
  bau('Sturz',(l+u)/2,28.59,-58,u-l,2.02,.2,0xb19b77,17)
 }
 bau('Modelltisch',-80.7,24.46,-62.25,3.5,.92,1.65,0x91633c,19,'wood')
 bau('Planschrank',-101,24.57,-82.65,4.35,1.14,1.65,0x815738,19,'wood')
 for(let i=0;i<3;i++)bau('Behälter',-9.65+i*1.46,12.585,94.3,1.33,1.17,.97,0x305950,6,'metal',true)
 bau('Abfallnische',-8.18,13.26,95.06,5.13,2.52,.4,0xa99c80,2,'concrete',true)
 bau('Hofahorn',-6.4,14.42,87.2,.49,4.84,.49,0x5f4738,19,'wood')
 bau('Transportgestell',16.7,13.03,66.9,2.82,2.06,1.14,0x425865,6,'metal',true)
 for(const s of [-1,1]){
  bau('Hofgasse',-45.85,16.72,80+s*3.86,70.2,9.44,.67,0xa59c85,2)
  bau('Hofmauer',5.25+s*3.91,14.91,45.7,.8,5.82,35.4,0xa59c85,2)
  solid('sglass',-3.5,17.1,4.375+s*2.49,7,2.95,.09,'glass')
 }
 // West- und Ostkante sind die einzigen Zugänge zum Bankett des Lifts.
 // Schacht, Kabinendecke und Schieber kommen aus swiss-fuhrpark.js.
 for(const z of [133.58,150.42])m.rails.push([-232.43,z,-211.56,z,12])
 m.rails.push([-232.43,133.58,-232.43,150.42,12])
 for(const z of [132.12,151.88])m.rails.push([-262.88,z,-254,z,0])
 m.rails.push([-262.88,132.12,-262.88,151.88,0])
}
