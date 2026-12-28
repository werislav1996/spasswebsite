// Eine einzige Folge von Sehnen für Karte, Fahrbahn, KI und Messfahrt.
// Die benannten Orte sind Stützpunkte der Kurve. Zwischenpunkte fügen
// weder Ziele noch Kontrollpunkte hinzu. Alle Hauptäste verlaufen ostwärts.
function bogen(stuetzen,P,W,ast,breite){
 const punkte=[stuetzen[0]]
 for(let i=1;i<stuetzen.length;i++){
  const a=stuetzen[i-1],b=stuetzen[i],vor=stuetzen[i-2]||a,nach=stuetzen[i+1]||b
  const dx=b.x-a.x,d=Math.hypot(dx,b.z-a.z)
  const gerade=['Ausfahrt P6','Halten','Waldrand','Hofausfahrt','Ausfahrt Süd'].includes(b.name)
  const n=gerade?1:Math.ceil(d/(['dorf','hof','land','wald','obst'].includes(ast)?16:24))
  const steigung=(k,p,q)=>dx*(q[k]-p[k])/(q.x-p.x)
  const kurve=(k,t)=>{
   // Kleine Öffnungswinkel an den Weichen, ohne den schnelleren
   // Nebenast mit einer quer über den Asphalt gezogenen Planke zu sperren.
   const anfang={viadukt:-.21,ufer:.18,galerie:-.35,land:-.2,obst:.2,wald:0,hof:-.29,dorf:.78}
   const ende={rampe:0,ufer:-.41,land:.15,obst:-.15,tunnel:-.36}
   const l=k==='z'&&i===1&&ast in anfang?dx*anfang[ast]:steigung(k,vor,b)
   const r=k==='z'&&i===stuetzen.length-1&&ast in ende?dx*ende[ast]:steigung(k,a,nach)
   const wert=a[k]+(b[k]-a[k])*t*t*(3-2*t)+t*(1-t)*((1-t)*l-t*r)
   return k==='y'?Math.max(Math.min(a.y,b.y),Math.min(Math.max(a.y,b.y),wert)):wert
  }
  for(let j=1;j<=n;j++){
   const t=j/n,p=j===n?b:P('',a.x+t*dx,kurve('z',t),kurve('y',t),a.phase)
   if(j!==n)p.anzeige=b.name
   const e=W(punkte.at(-1),p,typeof breite==='function'?breite(a):breite,'road')
   e.ast=ast;e.von=a.name;e.nach=b.name
   punkte.push(p)
  }
 }
 return punkte
}
const teil=(weg,a,b)=>weg.slice(weg.findIndex(p=>p.name===a),weg.findIndex(p=>p.name===b)+1)
const folge=(...wege)=>wege.flatMap((weg,j)=>j?weg.slice(1):weg)
function spur(weg,r){
 return weg.map((p,j)=>{
  const a=weg[j-1]||p,b=weg[j+1]||p,dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)
  return {name:p.name,x:p.x-r*dz/d,y:p.y,z:p.z+r*dx/d,phase:p.phase}
 })
}
// Die schmale Umfahrung hat rechtwinklige Einmündungen. Die abgerundete
// Fahrspur bleibt mit beiden Achsen auf der Vereinigung der Strassenplatten.
function hofkurven(weg){
 return weg.flatMap((p,j)=>{
  if(!['Aussenring','Nordtor','Ringausfahrt'].includes(p.name))return [p]
  const hin=weg[j-1],ab=weg[j+1],r=12
  const ein=r/Math.hypot(hin.x-p.x,hin.z-p.z),aus=r/Math.hypot(ab.x-p.x,ab.z-p.z)
  return [0,.25,.5,.75,1].map(t=>{
   const wert=k=>p[k]+(hin[k]-p[k])*ein*(1-t)**2+(ab[k]-p[k])*aus*t*t
   return {x:wert('x'),z:wert('z'),y:p.y,phase:p.phase,name:t===.5?p.name:''}
  })
 })
}
export function mittellandKurse(m,{P,W,N,L}){
 const kette=(ast,breite,phase,...orte)=>{
  const punkte=orte.map(p=>typeof p==='string'?N[p]:P(...p,phase))
  return bogen(punkte,P,W,ast,breite)
 }
 // Das Parkdeck reicht bis hinter die beiden Wagen. Die Pannenbucht
 // an der rechten Kante bleibt bis zur ersten Leitkurve waagrecht.
 const start=P('Parkdeck West',-22,0,0,1)
 W(start,N.Parkrampe,21,'road').ast='deck'
 const rampe=kette('rampe',21,1,'Parkrampe',['Ausfahrt P6',105,0,0],['Rampenkrone',168,3,3.6],
  'Vorsortierung',['Frachtkurve',346,-46,1.8],['Betriebsstrasse',428,-34,3],'Zubringer')
 // Die separate Vorfahrt mündet vor dem Portal. Den Auslauf der
 // Baustelle rechts erreicht man schon auf der Viaduktdecke.
 const oben=kette('viadukt',21,1,'Zubringer',['Tunnelspur',559,-72,4],['Lärmschutz',589,-93,6.3],'Westkurve',
  ['Brückenkopf',778,-149,11],'Viadukt',['Hochbogen',1002,-19,15],['Spurende',1092,5,12],'Tunnelportal')
 const tunnel=kette('tunnel',21,2,'Tunnelportal',['Notnische West',1344,81,11],
  'Röhre',['Lüfterbank',1726,219,8],'Galerie')
 for(const e of m.ways)if(e.ast==='tunnel')e.kind='tunnel'
 const hang=kette('galerie',21,2,'Galerie',['Seefenster',2012,105,5],'Ausfahrt',
  ['Bremszone',2227,38,1],'Uferstrasse')
 const ufer=kette('ufer',18,2,'Zubringer',['Talblick',631,-1,4],['Steilhang',731,82,7],
  'Uferkehre',['Felssporn',963,163,1],['Kanzel',1073,237,2],['Badeplatz',1201,256,1],
  ['Hafenbrücke',1307,318,2.8],'Uferkurve',['Bootshaus',1516,379,1],['Seebucht',1661,316,1],
  ['Ufermauer',1803,299,3],['Weinberg',1917,247,5],'Seemauer',['Haltebucht',2109,169,5],
  ['Seezufahrt',2234,112,1],'Uferstrasse')
 const abfahrt=kette('rasthof',21,2,'Uferstrasse',['Ausrollspur',2455,-22,0],'Leuchttafel','Halten')
 // Eine eigene Platte ausserhalb der weissen Randlinie. Der Mittelteil
 // einer Haltebucht bleibt zum Anhalten auch mit breitem Wagen nutzbar.
 const i=ufer.indexOf(N.Haltebucht)
 const bucht=spur(ufer.slice(i-1,i+2),10).map((p,j)=>P(['Einlauf Bucht','Seeparkplatz','Auslauf Bucht'][j],p.x,p.z,p.y,2))
 const park=[ufer[i-2],...bucht,ufer[i+2]]
 for(let j=1;j<park.length;j++)W(park[j-1],park[j],9,'road').ast='bucht'
 m.routes.car1=folge(rampe,oben,tunnel,hang,abfahrt)
 m.routes.ufer=folge(rampe,ufer,abfahrt)
 // Die Vorfahrt bleibt ein durchgängiger Weg bis zur Mündung.
 const ein=L('Querstrasse|Vorfahrt|Einfädelspur|Tunnelportal',12,'road')
 for(const e of m.ways)if(ein.includes(e.a)&&ein.includes(e.b))e.ast='zufahrt'
 const anlauf=kette('werkhof',22,6,'Werkhof',['Hofausfahrt',3110,0,0],'Ausfahrt Süd')
 const land=kette('land',18,6,'Ausfahrt Süd',['Landspur',3226,-13,0],['Kuppe',3289,-42,4.8],['Kreuzacker',3375,-103,7.5],
  'Landstrasse',['Milchannahme',3541,-165,6],['Hofkurve',3628,-149,7],'Milchhof',
  ['Dorfeingang',3874,-180,7],['Bäckerei',3940,-130,6],['Postplatz',4010,-111,6],
  ['Dorfbrunnen',4062,-122,6],'Dorfplatz',['Dorfende',4161,-55,6],
  ['Linde',4250,-12,5],['Seeblick',4357,6,4],'Feldkurve')
 const obst=kette('obst',a=>['Mosterei','Obstgarten','Obstreihe','Hofeinfahrt'].includes(a.name)?13:16,6,
  'Ausfahrt Süd',['Mostspur',3226,15,0],['Feldrain',3274,48,2.5],['Apfelhang',3409,64,6],['Kirschbaumweg',3512,116,9],
  ['Obstweide',3618,121,6],['Hofeinfahrt',3705,74,6],'Mosterei','Obstgarten','Obstreihe',
  ['Hofausfahrt Ost',3936,95,6],['Durchlass',4034,151,4],['Wassergraben',4134,141,2],
  ['Birnenweg',4246,171,4],['Wirtschaftsweg',4331,134,4],['Mündung Mostweg',4416,72,4],'Feldkurve')
 const spange=kette('dorf',10,6,'Bäckerei',['Dorfstrasse',3984,-84,6],['Hintergasse',4079,-57,6],'Dorfende')
 const hof=kette('hof',10,6,'Obstweide',['Mostweg',3714,45,6],['Lagerplatz',3815,43,6],
  ['Hofbogen',3894,61,6],'Hofausfahrt Ost')
 const schluss=kette('wald',18,6,'Feldkurve',['Forstweg',4550,82,4],['Waldlichtung',4640,60,4],'Waldrand')
 W(N.Forstweg,P('Forstzufahrt',4574,123,4,6),12,'road').ast='forst'
 m.routes.car2=folge(anlauf,land,schluss)
 m.routes.obst=folge(anlauf,obst,schluss)
 m.mittellandWege={rampe,oben,tunnel,hang,ufer,abfahrt,anlauf,land,obst,spange,hof,schluss}
 // Die Fahrzeuge benutzen getrennte Spuren auf denselben Strassen.
 // R1 kommt von der Querstrasse, der Produktionsleiter fährt aussen herum.
 const letzter={x:N.Halten.x-40,y:N.Halten.y,z:N.Halten.z-4.5}
 m.konvoi.verfolger=spur([{x:-15,z:0,y:0,phase:1,name:'Parkdeck West'},...teil(m.routes.ufer,'Parkrampe','Leuchttafel')],-3.8)
 m.konvoi.verfolger.push(letzter)
 m.konvoi.R1=[...ein.slice(0,-1),...spur(teil(m.routes.car1,'Tunnelportal','Leuchttafel'),-3.8),letzter]
 m.konvoi.kolonne=hofkurven([...spur(teil(m.routes.car1,'Viadukt','Leuchttafel'),2.5),{x:2676,y:0,z:1.4},
  {x:2711.9,y:0,z:-3.52},{x:2716,y:0,z:-5.82},{x:2719,y:0,z:-15},N.Aussenring,N.Nordtor,
  {x:3001,y:0,z:-27},{name:'Ringausfahrt',x:3005,y:0,z:4},...spur(teil(m.routes.car2,'Hofausfahrt','Kuppe'),2.5)])
 // Die Seitenpatrouillen biegen über die vorhandenen Nebenstrassen ein.
 // Die Sperre endet rechts der Mitte, links bleibt Platz für das ganze Auto.
 m.konvoi.dorf=spur(folge(teil(spange,'Dorfstrasse','Dorfende'),teil(land,'Dorfende','Feldkurve')),-1.8)
 m.konvoi.hof=spur(folge(teil(hof,'Mostweg','Hofausfahrt Ost'),teil(obst,'Hofausfahrt Ost','Feldkurve')),-1.8)
 m.konvoi.forst=[N.Forstzufahrt,{x:4556,y:4,z:92},{x:4552,y:4,z:85.8}]
 m.konvoi.vorhut=spur(teil(m.routes.car2,'Hofausfahrt','Forstweg'),0)
 m.konvoi.obst=spur(folge(teil(m.routes.obst,'Hofausfahrt','Obstweide'),hof,teil(m.routes.obst,'Hofausfahrt Ost','Forstweg')),0)
}
