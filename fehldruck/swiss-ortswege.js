// Die Kernräume und ihre Indizes sind bereits angelegt. Erst nach den
// ergänzten Abzweigungen werden Fassaden und Türblätter geschnitten.
export function ortswege(m,{P,W,L,N}){
 const punkt=(name,x,z,y,phase)=>P(name,x,z,y,phase)
 function trenne(von,bis){
  const a=N[von],b=N[bis]
  const i=m.ways.findIndex(e=>e.a===a&&e.b===b||e.a===b&&e.b===a)
  if(i<0)throw Error('Ortsplan '+m.id+' · '+von+' / '+bis)
  m.ways.splice(i,1)
  for(const [p,q] of [[a,b],[b,a]])m.links[p.i]=m.links[p.i].filter(([j])=>j!==q.i)
 }
 // Der alte Wegweiser löst weiterhin das gleiche Missionsziel aus.
 // Die Zwischenpunkte dienen der Navigation in beiden Richtungen.
 function via(von,bis,mitte,w,art='walk'){
  trenne(von,bis)
  const k=L([von,...mitte,bis],w,art)
  for(const g of [...m.guides,...m.abstecher])for(let i=g.length-1;i>0;i--){
   if(g[i-1]===N[von]&&g[i]===N[bis])g.splice(i,0,...k.slice(1,-1))
   if(g[i-1]===N[bis]&&g[i]===N[von])g.splice(i,0,...k.slice(1,-1).reverse())
  }
 }
 switch(m.n){
 case 2:{
  // Die Schleuse tritt gerade durch die Südfassade, neben der Galerie.
  const ab=punkt('Personalflur',-156,-40,6,2),ecke=punkt('Crewschleuse',-135,-40,6,2)
  trenne('Personal-WC','Personalkontrolle')
  trenne('Personalkontrolle','Pausenraum Crew')
  trenne('Pausenraum Crew','Abflughalle')
  const k=L(['Personalkontrolle',punkt('Ausweiskontrolle',-164,-30,6,2),punkt('Dienstgang',-164,-40,6,2),ab,ecke,
   punkt('Hallentür Süd',-136,-48,6,2),punkt('Südlicher Vorraum',-136,-57,6,2),punkt('Zollzugang',-120,-59,6,2),'Abflughalle'],3.4,'walk')
  N.Zollzugang.innenweg=true
  const seiten=N.Abflughalle.sides??={}
  ;(seiten.S??=[]).push([-137.85,-132.15])
  W(ab,'Personal-WC',2.4);W(ecke,'Pausenraum Crew',3)
  m.abstecher[0]=[N.Schalter,...k]
  via('Frachtannahme','Frachtwaage',[punkt('Waagkurve',242,160,0,5),punkt('Einfahrt Waage',246,170,0,5)],9)
  break
 }
 case 3:
  N.Reifenmontage.portal=6.5
  via('Ersatzteillager','Reifenmontage',[punkt('Materialübergabe',2928,16.5,0,5)],5.6)
  via('Anlieferung','Tor',[punkt('Laderand',2960,88,0,5),punkt('Schleppkurve',2979,79,0,5)],10)
  break
 case 4:{
  // Der Rosenstock liegt in der Mitte. Der Pflegepfad folgt dem Ostrand.
  trenne('Gartenhaus','Rosenbeet');trenne('Rosenbeet','Rosengarten')
  const g=L(['Gartenhaus',punkt('Rosentor',-42.25,-15,4,1),punkt('Pflegeweg',-42.25,-10.1,4,1),punkt('Rosenbogen',-47.5,-10.1,4,1),'Rosengarten'],2.2,'walk')
  W(g[1],'Rosenbeet',1.6)
  m.abstecher[0]=[N.Garagenrampe,...g]
  const a=punkt('Umkleide',-26,47,4,6),b=punkt('Gartenabsatz',-26,51.5,2,6)
  const c=punkt('Hangkehre',-29,54,2,6),d=punkt('Uferabsatz',-29,58.5,0,6)
  trenne('Badehaus','Liegewiese')
  W('Badehaus',a,2.8);W(a,b,2.8,'stairs');W(b,c,2.8);W(c,d,2.8,'stairs');W(d,'Liegewiese',2.8)
  m.abstecher[2]=[N.Badehaus,a,b,c,d,N.Liegewiese]
  break
 }
 case 5:{
  // Die bestehende Kaigasse bildet die Westseite des Blocks.
  trenne('Flussufer','Bäckergasse')
  via('Flussufer','Mühlenquai',[punkt('Mühlentor',-188,-93,4,1),punkt('Hofmauer',-188,-53,4,1)],5)
  via('Bäckergasse','Kornmarkt',[punkt('Backhaustor',-121,-46,4,2),
   punkt('Schmale Gasse',-121,-69,4,2),punkt('Marktbogen',-109,-69,4,2)],4.4)
  via('Mehllager','Kopfsteinplatz',[punkt('Mehlhof',-33,-73,4,3),punkt('Speichertor',-33,-48,4,3)],4.4)
  break
 }
 case 6:{
  // Vom Nordtor entlang der Flughalle hinauf. Beide oberen Türen öffnen
  // auf ebene Stege. Die Aufstellfläche vor dem Osttor bleibt unverändert.
  const a=punkt('Nordtor Flughalle',-104,-19,0,1),b=punkt('Westpodest Flugstand',-104,-42,6,1)
  const c=punkt('Ostpodest Flugstand',-29,-42,6,1),d=punkt('Startvorplatz',-29,-20,0,1)
  trenne('Flughalle','Flugstand');trenne('Flugstand','Startfeld')
  const west=punkt('Weststeg',-102,-44,6,1),ost=punkt('Oststeg',-31,-44,6,1)
  W('Flughalle',a,4);W(a,b,4,'stairs');W(b,west,4);W(west,'Flugstand',4,'bridge')
  W('Flugstand',ost,4,'bridge');W(ost,c,4);W(c,d,4,'stairs');W(d,'Startfeld',4)
  break
 }
 case 7:{
  const steg=m.ways.find(e=>e.a===N.Bergungssteg&&e.b===N.Gischt)
  // Die schräge Mündung schneidet den Strassenrand an zwei verschiedenen
  // Stellen. Beide Endpfosten stehen unmittelbar auf dem Bankett.
  steg.kind='bridge';steg.holmanfang=1.1;steg.holmenden={[-1]:17,1:13.45}
  break
 }
 case 8:{
  const ab=punkt('Materialschleuse',-181,-69,10,2),quer=punkt('Ausgabeflur',-181,-95,10,2)
  trenne('Schichtausgabe','Materialgang')
  via('Materialgang','Kantine',[ab,quer,punkt('Kantineneingang',-163,-95,10,2)],6)
  W(quer,'Schichtausgabe',4)
  // Die beiden Zimmertüren liegen nebeneinander am Flur. Die innere
  // Verbindung und der kurze Personalweg bleiben unabhängig nutzbar.
  trenne('Schlaftrakt','Stationszimmer');trenne('Behandlung','Sanität')
  const k=L(['Schlaftrakt',punkt('Stationsflur',-32,-45,10,3),punkt('Sprechstunde',-12,-45,10,3),
   punkt('Sanitätsgang',6,-45,10,3),'Sanität'],3.8,'walk')
  W(k[1],'Stationszimmer',2.5);W(k[2],'Behandlung',2.5)
  m.abstecher[0]=k
  break
 }
 case 9:
  via('Hinterhof','Skiverleih',[punkt('Wirtschaftshof',-133,-4,0,1),punkt('Skiausgabe',-133,13,0,1)],5)
  via('Hinterhof','Gasthaus',[punkt('Hofweg',-164,39,0,1),'Skischuhweg',punkt('Käsereigasse',-118,47,0,1),
   punkt('Gästeeingang',-104,66,0,1)],3.8)
  via('Gasthaus','Talstation',[punkt('Stationsgasse',-67,62,0,2),punkt('Stationsplatz',-44,43,0,2)],6)
  break
 case 12:{
  // In den Kulissen schnitt die schräge unterste Stufe den ganzen Querweg
  // zur Bühne. Der Lauf bleibt in der Achse der oberen Glastür.
  // Ortsplan 3 enthält auch den neuen Stellplatz des Rollenregals.
  m.ortsplan=3
  const raum=N.Kulissen,stiege=m.ways.find(e=>e.b===raum&&m.doors[e.a.door]?.from==='Glasbrücke')
  const p=punkt('Kulissenpodest',stiege.a.x,13.28,raum.y,4)
  m.links[raum.i]=m.links[raum.i].filter(([j])=>j!==stiege.a.i)
  m.links[stiege.a.i]=m.links[stiege.a.i].filter(([j])=>j!==raum.i)
  m.ways.splice(m.ways.indexOf(stiege),1)
  W(stiege.a,p,3.25,'indoor')
  W(p,raum,2,'indoor')
  via('Schaltraum','Seitenausgang',[punkt('Kabeltrasse',116,50,12,5),
   punkt('Bühnentor',138,50,12,5),punkt('Ladehof Medienhaus',138,79,12,6),punkt('Antritt Technik',167,83,12,6)],5)
  break
 }
 }
}
