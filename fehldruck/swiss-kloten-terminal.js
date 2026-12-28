import {passagenBau,passagenBild} from './swiss-kloten-passagen.js'
import {sperrgut} from './swiss-kloten-einbauorte.js'

// P3 liegt zwölf Meter über der Ankunft. Die ebenen Zwischenstücke sind
// richtige Flächen. Die Kartenfunktion schneidet jeden Lauf an deren Rand ab.
const grau=0x4b5965,alu=0x93a1ae,blau=0x123557,glas=0x8cbfda,weiss=0xe7f1ed,
 gold=0xffc445,dunkel=0x15222c,rot=0xc7332e,R=Math.PI/2

export function terminal(m,{P,W,L,N}){
 P('Podest P2',-268,-69.3,9,1,4.5,3.6)
 P('Passerelle Ankunft',-268,-28.75,6,1,4.5,60.7)
 P('Podest P1',-268,11.8,3,1,4.5,3.6)
 L('Parkdeck|Podest P2|Passerelle Ankunft|Podest P1|Parktreppe',4.5,'stairs')

 // Der Lift ist am Ende des gedeckten Stegs sichtbar. Vor der Tür biegt
 // der Weg rechts in den separaten Treppenschacht zum Check-in ab.
 P('Liftpassage',-211,-100.5,12,1,7,14)
 P('Podest Check-in',-211,-79.5,9,1,6,4.4)
 P('Check-in West',-211,-62,6,2,7,7)
 W('Aufzugskern','Liftpassage',6,'indoor')
 L('Liftpassage|Podest Check-in|Check-in West',6,'stairs')
 W('Check-in West','Schalter',6)
 // Vor dem seitlichen Abbiegen am untersten Tritt ist ein freier Anlauf
 // nötig. Wie bei den Aussenläufen bleibt der Wegknoten am ebenen Boden.
 for(const e of m.ways)if(e.kind==='stairs'){
  if(e.a.name.startsWith('Antritt '))e.a={...e.a,x:e.a.x+.65}
  if(e.b.name.startsWith('Osttreppe '))e.b={...e.b,x:e.b.x-.65}
 }
 N.Schalter.portal=5.6
 N.Ankunftshalle.portal=5
 for(const r of m.podeste){
  // Obere Platten reichen bis unter das erste Glasprofil und bündig
  // bis zur Aussenseite des Handlaufs am letzten Tritt.
  r.z=-62+Math.sign(r.z+62)*9.81
  r.d=3.62
  r.w=3.04
 }
}

// Die Aussenstege sind schmaler als die Hallentore. Vor jeder Zarge
// reicht die Platte bis zum Wandprofil, zum Reisebüro bis an die Tür.
export function terminalSchwellen(m){
 // Bord zwischen der gedeckten Taxibucht und dem Eingang. Die Gehfläche
 // schliesst die beiden schrägen Streifen bis zum gemeinsamen Vordach.
 m.trottoirs.push({name:'Vorfahrt',x:-178.49,y:6,z:-79.26,w:10.94,d:10.54,phase:2,farbe:alu,stil:7,mat:'metal'})
 m.decks.push([-183.96,-173.02,-84.53,-73.99,6])
 // Die runde Strassenkappe bleibt im Gefahrenbereich des Wagens eben.
 m.trottoirs.push({name:'Zubringer',x:-180,y:6,z:-147.18,w:9.84,d:4.41,phase:2,farbe:grau,stil:17,mat:'concrete'})
 m.decks.push([-184.92,-175.08,-149.385,-144.975,6])
 for(const [name,seite,tiefe] of [['Abflughalle','N',8.5],['Abflughalle','S',3],['Schalter','S',3]]){
  const r=m.nodes[name],j=seite==='N'?-1:1,[[l,u]]=r.sides[seite]
  const z=r.z+j*(r.d+tiefe)/2
  m.trottoirs.push({name,x:(l+u)/2,z,y:r.y,w:u-l,d:tiefe,phase:r.phase,farbe:alu,stil:7,mat:'metal'})
  m.decks.push([l,u,z-tiefe/2,z+tiefe/2,r.y])
  // Das Nordportal erhält die volle Verglasung aus passagenBau.
  if(seite==='N')continue
  for(const x of [l,u]){
   // Der neue Personalflur kreuzt direkt vor der Schleuse.
   const d=name==='Abflughalle'?1:tiefe
   m.solids.push({id:'Anschlussglas',kind:'sglass',mat:'glass',
    x,y:r.y+.61,z:z+(d-tiefe)/2,w:.074,h:1.22,d})
  }
 }
}

// Höhere Rückenlehnen und seitliche Führungen der Kofferbänder.
// Die Oberkante entspricht auch beim Streifen im Sprung dem sichtbaren Modell.
export function terminalMoebel(m){
 // Steht auf dem bestehenden Schalter unter der Südgalerie. Der Rahmen
 // hat dieselbe Sperrfläche für Sicht, Schüsse und Bewegung.
 m.solids.push({...sperrgut,id:'Sperrgut R17',kind:'sbau',bau:true,modell:true,mat:'wood'})
 for(const q of m.props){
  if(q.type!=='bank'&&q.type!=='band')continue
  // Die allgemeine Einrichtung lässt zwischen zwei Objekten Platz. Am
  // Rücklauf sind Anschlussrolle und Schurre dagegen ein durchgehendes Band.
  if(q.room==='Rücklauf'&&q.type==='band'&&q.z>30&&q.x>8){
   const b=m.solids.find(b=>b.id==='Ladeschurre')
   const auftrag=m.moebelbericht.find(a=>a.raum===q.room&&a.modell===q.type&&a.ort?.[0]===q.x&&a.ort[1]===q.z)
   // Eine Rundung nach innen würde beim Subtrahieren der Mittelpunkte
   // eine Überlappung erzeugen. Die Stosskante zur Schurre bleibt frei.
   q.x=b.x-(q.w+b.w)/2-Number.EPSILON*b.x
   q.z=b.z
   auftrag.ort=[q.x,q.z]
   auftrag.ergebnis='versetzt'
  }
  const h=q.type==='bank'?1.04:.98
  q.y+=(h-q.h)/2
  q.h=h
 }
}

export function terminalBau(m){
 const B=(id,x,y,z,w,h,d,farbe=grau,stil=6,mat='metal')=>{
  const b={id,x,y,z,w,h,d,farbe,stil,mat,kind:mat==='glass'?'sglass':'sbau',bau:true}
  m.solids.push(b)
  return b
 }
 const scheibe=(id,x,y,z,w,h,d)=>B(id,x,y,z,w,h,d,glas,8,'glass')
 passagenBau(m,B)
 const dach=(x,y,z,w,d,klang='stairs')=>{
  B('Vordach',x,y,z,w,.19,d,alu)
  m.schutz.push({x,y:y-2,z,w,h:4,d,klang})
 }
 // Bei den Ausgängen fehlen oberhalb der Durchgangshöhe die Stürze.
 // Teilung wie beim eingebauten Fenster, mit hohen Scheiben über der Galerie.
 for(const b of m.solids){
  if(b.kind!=='swall')continue
  const sued=b.z===-43&&b.y>10&&b.x>-142&&b.x<-84
  const ost=b.x===-84.5&&b.z>-81&&b.z<-43
  if(!sued&&!ost)continue
  const unten=b.y-b.h/2,oben=b.y+b.h/2
  b.h=.55;b.y=oben-b.h/2
  const y0=Math.max(unten,8.48)
  if(ost)B('Brüstung Ost',b.x,unten+1.24,b.z,b.w,2.48,b.d,alu,17,'concrete')
  scheibe('Lichthof',b.x,(y0+oben-.55)/2,b.z,b.w,oben-.55-y0,b.d)
 }
 // Das Oberlicht schliesst genau die Öffnung über der Crewschleuse.
 // Die übrige Südfassade ist bereits mit Lichthof-Feldern belegt.
 const [[links,rechts]]=m.nodes.Abflughalle.sides.S
 for(const [x,z,w,d,y] of [[(links+rechts)/2,-43,rechts-links,.15,9.3],[-113,-81,7.21,.15,9.3],[-84.5,-62,.15,7.21,11],[-141.5,-62,.15,7.21,11]]){
  scheibe('Oberlicht',x,(y+16)/2,z,w,16-y,d)
  B('Türsturz',x,y,z,w+.05,.2,d+.05)
 }
 // Die zwei kurzen Seiten der Podeste bleiben nach innen geschlossen.
 // Im Norden und Süden enden die Glasleisten exakt an der Öffnung.
 for(const q of m.solids){
  if(q.id==='Treppenpodest'){
   const r=m.podeste.find(r=>r.x===q.x&&Math.abs(r.z-q.z)<.1)
   Object.assign(q,{w:r.w,d:r.d,z:r.z})
  }
  if(q.id==='Galerieglas'||q.id==='Handleiste')q.w=q.x===-113?11:18
 }
 for(const j of [-1,1]){
  const z=v=>-62+j*v
  for(const x of [-139.47,-86.53]){
   scheibe('Stirnseite',x,10.13,z(15.25),.079,1.04,7.45)
   B('Randprofil',x,10.68,z(15.25),.122,.091,7.45)
  }
  // Der Spalt zur Fassade wird mit einem durchgehenden Sockel geschlossen.
  B('Fenstersockel',-113,9.75,z(18.63),53,.84,.67,alu)
  for(const x of [-120,-106]){
   const s=x===-120?1:-1
   for(const [X,Z,w,d] of [[x,z(8),3.02,.081],[x+s*1.5,z(9.79),.081,3.6],[x-s*1.5,z(11.28),.081,.54]]){
    scheibe('Podestglas',X,10.13,Z,w,1.04,d)
    B('Randprofil',X,10.68,Z,w+.031,.079,d+.031)
   }
   B('Podestträger',x,9.24,z(9.79),.22,.25,3.8)
  }
 }
 // Die Handläufe der vier vorhandenen Läufe erhalten ein Glasfeld, genau
 // auf ihrer Achse. Kurze Felder folgen der Höhe auch bei Diagonalsprüngen.
 for(const {a,b,kind} of m.ways){
  if(kind!=='stairs'||!a.name.match(/^(Antritt|Ostaustritt) /))continue
  for(const j of [-1,1])for(let i=0;i<10;i++){
   const u=(i+.5)/10
   scheibe('Treppenwange',a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u+.68,a.z+1.44*j,Math.abs(b.x-a.x)/10,1.67,.05)
  }
 }

 // P3 mit offener Ostfassade und separaten, vom Kontrollfenster und dem
 // Fahrweg der Schranke abgesetzten Pfeilern.
 dach(-271,16.33,-96,40,33,'stairs')
 for(const [x,z] of [[-262.7,-92.2],[-272.5,-91.9],[-286.2,-92.2],[-286.2,-100],[-271.7,-100]]){
  B('P3',x,14.15,z,.78,4.31,.78,0x989688,17,'concrete')
 }
 for(const [x,z] of [[-261.56,-86.43],[-282.26,-105.9]])B('Dachbox',x,13.82,z,1.18,.46,2.08,dunkel)
 for(const x of [-260.6,-252.3])B('Kontrollstütze',x,13.91,-104.1,.31,3.97,.31).modell=true
 // Die lichte Breite bleibt mittig 4,5 m, auch am offenen Schiebetürpaar.
 for(const [z,y] of [[-79.5,12],[1.6,6]]){
  B('Sturz Parktreppe',-268,y+3.22,z,5.3,.42,.33,blau)
  for(const s of [-1,1])B('Zarge Parktreppe',-268+s*2.32,y+1.55,z,.16,3.1,.3)
 }
 for(const [x,z0,z1,y,w] of [
  [-268,-79.5,-67.5,12,4.5],[-268,-67.5,-59.1,9,4.5],[-268,-59.1,1.6,6,4.5],
  [-268,1.6,13.6,6,4.5],[-268,13.6,22,3,4.5],
  [-211,-93.5,-77.3,12,6],[-211,-77.3,-65.5,9,6]
 ]){
  const z=(z0+z1)/2,d=z1-z0
  dach(x,y+3.47,z,w+.47,d)
  // Am unteren Ende jedes Deckensprungs schliesst eine Schürze bündig ab.
  if(!(x===-268&&z0===-59.1))B('Schürze',x,y+1.97,z1,w+.32,3,.16,alu)
  for(const j of [-1,1]){
   const X=x+j*(w/2+.044),h=x===-268&&z0===-59.1?3.47:6.47
   scheibe('Passerelle',X,y+3.47-h*.5,z,.091,h,d)
  }
 }
 dach(-211,15.47,-100.5,7.4,14)
 B('Liftwand',-207.56,13.72,-100.5,.13,3.43,14,blau)
 B('Nordwand',-211,13.72,-107.47,7,3.43,.13,alu)
 dach(-211,9.47,-62,7,7)
 dach(-198.75,9.47,-62,17.5,6.4)
 for(const s of [-1,1])scheibe('Check-in West',-198.75,7.73,-62+3.05*s,17.5,3.46,.1)
 B('Westwand',-214.44,7.74,-62,.12,3.48,7,blau)
 B('Südwand',-211,7.74,-58.56,7,3.48,.12,alu)
 // Für die schräg verlaufende, gedeckte Verbindung nutzt der Regen dieselbe Achse.
 const e=m.ways.find(e=>e.a===m.nodes.Parkdeck&&e.b===m.nodes.Aufzugskern)
 const dx=e.b.x-e.a.x,dz=e.b.z-e.a.z
 m.daechergang.push({a:e.a,b:e.b,dx,dz,d2:dx*dx+dz*dz,rad:4.5,klang:'stairs'})
 for(let i=0;i<10;i++)for(const s of [-1,1]){
  const x=-245+(i+.5)*3.05,z=-96+(x+268)*dz/dx
  scheibe('Randverglasung',x,13.63,z+s*4.35,3.05,3.26,.087)
 }
 for(const j of [-1,1]){
  const x=-239,z=-96+(x+268)*dz/dx
  scheibe('Schiebetür',x,13.44,z+j*3.33,.11,2.87,2.19)
  B('Schiebetürrahmen',x,13.44,z+j*2.25,.14,2.88,.086)
 }
 B('Schiebetürsturz',-239,15.18,-100.07,.34,.61,9,blau)
 // Zwei Aufgabebänder mit niedriger Waage an der Front. Die Querwege
 // zwischen den Schaltern und vor der Nordwand bleiben offen.
 for(const [x,z] of [[-182.47,-68.21],[-178.63,-68.21],[-167.77,-68.99],[-163.93,-68.99]]){
  const lang=x<-175?2.8:2.04
  B('Waage',x,6.36,z,.91,.72,lang,blau).modell=true
 }
 // Kleine Fundstellen im Betrieb liegen ausserhalb der freien Querachsen.
 B('Reinigungswagen',-137.8,6.51,-56,.72,1.02,1.21,alu).modell=true
 B('Trolleyreihe',-166,.53,62.2,3.39,1.06,.65,alu).modell=true
 B('Ladenschluss',-109,11.13,-44.36,6.8,3.02,1.26,grau).modell=true
}

// Schilder teilen sich den vorhandenen Stempelatlas. Kleine Schriften belegen
// höchstens 32 Pixel Höhe, auch wenn ein langes Schild mehrmals entlang des Wegs steht.
function leitsystem(k){
 return (text,x,y,z,w,h,a=0,fg=weiss,bg=blau)=>{
  const uv=k.stamp('P3/'+[text,fg,bg].join('/'),w/h,(c,W,H,css)=>{
   c.fillStyle=css(bg);c.fillRect(0,0,W,H)
   c.fillStyle=css(fg);c.font='bold '+H*.83+'px Arial'
   c.textAlign='center';c.textBaseline='middle'
   c.fillText(text,W/2,H*.52,W*.94)
  },h<.5?28:32)
  k.poster(uv,x,y,z,w,h,a)
 }
}

function parkhaus(k,m,S){
 const {box:B,wire:W}=k
 // Lichtbänder, Deckenfugen und P3 mit dem Orientierungsgelb der Fusswege.
 for(const q of m.solids.filter(q=>q.id==='P3')){
  const {x,z}=q
  B(x,14.07,z,.806,1.68,.806,blau)
  for(const j of [-1,1]){
   S('P3',x+j*.411,14.15,z,.79,.79,R*j,gold)
   S('P3',x,14.15,z+j*.411,.79,.79,j<0?Math.PI:0,gold)
  }
  B(x,13.36,z,.81,.126,.81,gold,12)
 }
 for(let j=0;j<6;j++){
  const x=-289.3+j*7.3
  B(x,16,-96,.3,.58,33,grau,17)
  for(const z of [-104.5,-86.1]){
   B(x,15.69,z,.23,.092,4.82,weiss,12)
   k.flat(x,12.022,z,5,7,0xb2bec5,13)
  }
 }
 for(const [z,grenzen] of [
  [-105.57,[-288,-284.2,-280.4,-276.4,-271.9,-268.5,-265,-260.8,-257.3,-254]],
  [-86.76,[-287,-283.1,-279,-275.15,-271.9,-263.6,-259,-254.4,-250.3,-246.2]]
 ])for(const x of grenzen)B(x,12.016,z,.088,.017,5.64,0xe0dcc8)
 // Die letzte Bucht liegt quer vor der Ausfahrt. Keine Stellplatzlinie
 // läuft durch das dort abgestellte Fahrzeug oder den Kontrollkasten.
 for(const z of [-107.13,-104.24])B(-251.28,12.021,z,5.47,.019,.088,weiss)
 for(const [x,z,w] of [[-270.98,-108.72,37.58],[-280.16,-83.62,14.3],[-256.35,-83.62,16.85]]){
  B(x,12.067,z,w,.134,.245,alu,17)
  for(let u=x-w/2+.85;u<x+w/2;u+=2.5)B(u,12.108,z,.36,.083,.255,gold,12)
 }
 for(const [x,z,n] of [[-286.2,-100,'01 – 05'],[-271.7,-100,'06 – 10'],[-286.2,-92.2,'11 – 14'],[-262.7,-92.2,'15 – 18']]){
  const j=z<-95?1:-1
  S(n,x,13.651,z+j*.414,.779,.216,j>0?0:Math.PI)
 }
 for(const [y,z,name] of [[9,-69.3,'P 2'],[3,11.8,'P 1']]){
  for(const j of [-1,1])S(name,-268+j*2.19,y+1.74,z,1.32,.69,-j*R,gold)
 }
 // Der Rückweg trifft auf dieselben beiden Podeste. Der Handlauf folgt
 // auch über die kurzen horizontalen Stücke dem unteren Glasprofil.
 for(const [x,r,weg] of [
  [-268,2.144,[[-79.5,12],[-71.1,9],[-67.5,9],[-59.1,6],[1.6,6],[10,3],[13.6,3],[22,0]]],
  [-211,2.875,[[-93.5,12],[-81.7,9],[-77.3,9],[-65.5,6]]]
 ])for(let i=1;i<weg.length;i++){
  const [z,y]=weg[i-1],[Z,Y]=weg[i]
  for(const j of [-1,1])W(x+r*j,y+1.027,z,x+r*j,Y+1.027,Z,.089,alu)
 }
 for(const s of [-1,1]){
  B(-256.5,12.032,-96.22+s*1.03,23,.013,.103,gold)
  B(-268+s*1.04,12.032,-87.27,.1,.013,15.42,gold)
 }
 for(let j=0;j<10;j++)B(-266.8+j*1.95,12.027,-96.23,.47,.018,1.91,weiss)
 for(const q of m.solids.filter(q=>q.id==='Dachbox')){
  for(const j of [-1,1])B(q.x,13.591,q.z+j*.69,1.59,.088,.12,alu)
  B(q.x,13.81,q.z,1.205,.061,2.093,alu)
 }
 // Lesbar bereits vor der Gabel, ohne die Sicht vom Parkdeck zum
 // Kontrollfenster am Wagen oder zum Ende des Übergangs zu versperren.
 for(const z of [-97.33,-93.03])W(-262.43,16.2,z,-262.43,15.26,z,.046,grau)
 B(-262.43,15.26,-95.18,.12,1.07,5.17,dunkel)
 S('↑   Check-in   /   Abflug',-262.5,15.51,-95.18,5.04,.49,-R)
 S('→   Ankunft   /   Arrivals',-262.5,15.01,-95.18,5.04,.49,-R,gold)
 for(const z of [-79.5,1.6]){
  const y=z<0?12:6
  S('↓   Ankunft   /   Arrivals',-268,y+3.2,z-.19,4.74,.43,Math.PI,gold)
 }
 const neigung=Math.atan2(8,57),mitte=-229.75,z=-96+(mitte+268)*-8/57
 B(mitte,15.43,z,30.9,.18,9.39,alu,6,0,neigung)
 for(const j of [-1,1]){
  B(mitte,15.27,z+j*2.16,30.8,.097,.24,weiss,12,0,neigung)
  for(let i=0;i<10;i++){
   const x=-245+(i+.5)*3.05,Z=-96+(x+268)*-8/57+j*4.35
   B(x,13.02,Z,3.06,.079,.121,weiss,12)
   B(x-1.517,13.61,Z+.202,.084,3.29,.536,grau)
  }
 }
 S('Check-in   /   1   2   ↑',-239.18,15.17,-100.07,6.95,.58,-R)
 for(const j of [-1,1]){
  B(-239,13.08,-100.07+j*3.33,.131,.079,2.23,weiss,12)
  B(-207.66,13.25,-104+j*.63,.11,2.48,1.23,alu,6)
 }
 S('LIFT    ↑    3',-207.73,14.88,-104,2.51,.52,-R,gold,dunkel)
 S('Check-in    →',-207.68,13.89,-100.36,3.86,.63,-R)
 S('↑    Check-in',-190.13,8.97,-62,5.65,.66,-R)
 for(const q of m.solids.filter(q=>q.id==='Vordach'&&(q.x===-268||q.x===-211))){
  for(let z=q.z-q.d/2+1.9;z<q.z+q.d/2;z+=5.5){
   B(q.x,q.y-.26,z,q.w-.21,.23,.16,grau)
   B(q.x,q.y-.397,z,1.83,.076,.17,weiss,12)
  }
  const treppe=m.ways.find(e=>e.kind==='stairs'&&e.a.x===q.x&&Math.abs(e.a.y+3.47-q.y)<.02)
  for(const j of [-1,1])for(let z=q.z-q.d/2;z<=q.z+q.d/2;z+=3.1){
   // Die Ostseite von Check-in West öffnet vollständig in den Glasgang.
   if(q.z===-62&&j===1&&Math.abs(z+62)<3)continue
   const boden=treppe?treppe.a.y+(treppe.b.y-treppe.a.y)*Math.min(1,Math.max(0,(z-treppe.a.z)/(treppe.b.z-treppe.a.z))):q.y-3.47
   B(q.x+j*(q.w*.5-.194),(q.y+boden)/2,z,.128,q.y-boden,.128,grau)
  }
 }
 // Hinter der Verglasung fällt der Blick von der Passerelle auf die
 // tiefer liegende Verkehrsebene. Es gibt dort keinen Missionszugang.
 B(-258.5,1.81,-30,14.35,.43,51,grau,17)
 B(-256.2,4.3,-30,.37,5.26,51,blau)
 B(-260,6.76,-30,8.1,.35,51,alu)
 for(let i=0;i<9;i++){
  const z=-52+i*5.5
  B(-259,6.49,z,4.88,.126,.34,weiss,12)
  B(-262.85,4.27,z,.24,4.64,.24,alu)
  B(-256.43,4.27,z, .11,2.19,4.62,i%3===1?blau:0x8ba2a8,8)
 }
 S('↓    Bahn   /   Train     ·     Tram',-262.99,5.29,-33,10.88,1.08,-R)
 // Beleuchtete Terminalfront vom Parkdeck und vom Übergang aus.
 B(-196,8.7,-123,9.2,18.9,47.4,grau,6)
 for(const y of [6.6,11.1,15.6]){
  B(-200.68,y,-123,.18,3.41,47.48,glas,8)
  for(let i=0;i<12;i++){
   const z=-144.92+i*3.98
   B(-200.89,y,z,.14,3.71,.1,alu)
   if(Math.floor(i+y)%4)B(-200.87,y+1.37,z+1.8,.13,.144,3.42,weiss,12)
  }
 }
 S('ZÜRICH   /   TERMINAL  NORD',-201,14.9,-122.5,27.3,2.23,-R)
}

function checkIn(k,m,S,bewegung){
 const {box:B,wire:W}=k
 // Verpackte Seitenblende. Der eigentliche Bildbeweis bleibt im Hangar.
 const r=sperrgut
 B(r.x,r.y,r.z,r.w-.09,r.h-.09,r.d-.05,0x59645c,14)
 for(let i=-8;i<=8;i++)k.cyl(r.x+.183*i,7.074,r.z,.11,.77,.11,alu,6,R)
 for(const j of [-1,1]){
  B(r.x,7.094,r.z+j*.399,3.29,.125,.049,blau,6)
  S('B 14     /     SONDERGEPÄCK',r.x,6.642,r.z+j*.462,2.72,.336,j>0?0:Math.PI,weiss,blau)
 }
 for(const j of [-1,1]){
  B(r.x+j*1.477,r.y,r.z,.126,r.h,r.d,0xb88953,19)
  B(r.x,r.y+j*.738,r.z,2.84,.124,r.d,0xb88953,19)
  B(r.x+.99*j,r.y,r.z,.071,r.h+.022,r.d+.021,gold,11)
  const z=r.z+j*.202,a=j>0?0:Math.PI
  S('R17',r.x,r.y+.093,z,1.29,.65,a,weiss,rot)
  S('SPERRGUT   /   OVERSIZE',r.x,r.y-.429,z,1.83,.233,a,dunkel,weiss)
  for(const i of [-1,1])B(r.x+1.207*i,r.y,r.z+j*.169,.218,1.24,.028,0x46564f,14)
 }
 for(const q of m.props){
  if(q.type!=='band')continue
  const quer=q.w>q.d
  for(const j of [-1,1]){
   B(q.x+(quer?0:j*(q.w/2-.037)),q.y+q.h/2-.115,q.z+(quer?j*(q.d/2-.037):0),
    quer?q.w:.074,.23,quer?.074:q.d,alu,6)
  }
 }
 for(const [i,q] of m.solids.filter(q=>q.id==='Waage').entries()){
  const {x,z,d}=q
  B(x,6.32,z,.91,.64,d,blau,6)
  B(x,6.67,z,.82,.096,d,dunkel,18)
  for(const j of [-1,1])B(x+j*.418,6.74,z,.088,.21,d,alu,6)
  // Rückseite der Waage mit Schürze, Lichtschranke und Personalnummer.
  const ende=z-d*.5+.28
  B(x,6.991,ende-.2,.89,.86,.107,dunkel,7)
  for(const j of [-1,1])B(x+j*.419,7.075,ende,.079,.775,.51,grau)
  B(x,7.48,ende,.918,.127,.59,blau)
  B(x,7.491,ende+.301,.338,.07,.053,i===3?rot:0x76e7aa,12)
  S('B 14    /    0'+(i+1),x,7.103,ende-.261,.838,.203,Math.PI)
  // swiss-requisiten-bild.js setzt die Platte 5 mm unter die Hüllkante.
  // Links stehen Lesegerät und Becher. Rechts ist die Auflage frei.
  const t=m.props.find(t=>t.room==='Schalter'&&t.type==='tresen'&&Math.abs(t.x-x)<t.w/2&&t.z>z&&t.z-z<3.5)
  if(!t)continue
  const {x:X,z:Z}=t,mitte=X+t.w/2-.61,platte=t.y+t.h/2-.005
  B(mitte,platte+.095,Z,1.04,.19,.61,alu,7)
  if(i===1){
   const boden=platte+.19
   B(mitte,boden+.23,Z,.81,.46,.48,0xd46127,6)
   B(mitte,boden+.5,Z,.34,.08,.161,dunkel)
   B(mitte+.14,boden+.231,Z,.082,.462,.49,weiss)
   S('B14  /  03',mitte-.121,boden+.234,Z+.247,.401,.126,0)
   const anzeige=k.begin(X,8.9,Z+.11)
   B(X,8.9,Z+.11,2.9,.097,.042,0x60e2b0,12)
   k.end()
   bewegung.push((s,o)=>{anzeige.visible=!o.motion&&s.t%12<6})
  }
  for(const j of [-1,1])W(X+j*1.29,11.94,Z,X+j*1.29,9.49,Z,.039,grau)
  B(X,9.26,Z,3.26,1.03,.16,dunkel)
  S(['01   GENÈVE','02   SPERRGUT','03   BASEL','04   GESCHLOSSEN'][i],X,9.34,Z+.091,3.16,.51,0,i===3?alu:weiss,dunkel)
  S('BAND   0'+(i+1)+'    /    PERSONAL',X,9.26,Z-.091,3.16,.51,Math.PI,weiss,dunkel)
  B(X,8.897,Z+.091,2.9,.067,.04,i===3?rot:gold,12)
 }
 // Offener Serviceweg hinter den vier Schaltern. Nur zwei der Ziele
 // nehmen nachts noch Gepäck an. Die mittlere Gasse bleibt der Bahnhofseite zugewandt.
 for(const [x,w] of [[-183.48,8.49],[-166.72,11.77]]){
  for(const z of [-70.33,-72.46])k.flat(x,6.024,z,w,.067,gold)
  B(x,9.96,-73.859,w*.78,.75,.11,blau)
  S('23.05     /     LETZTE AUFGABE     B14',x,9.96,-73.795,w*.77,.66)
 }
 // Die Galerie Nord liegt über der Nachtabfertigung, im Süden endet die
 // Verkaufszeile am geschlossenen Laden. Wiederkehrende Seitentafeln stehen
 // ausserhalb der Stufen und zeigen die zwei freien Gassen am jeweiligen Block.
 for(const [x,nord,sued] of [[-125,-68.14,-57.42],[-97.6,-65.82,-55.44]]){
  for(const z of [nord,sued]){
   B(x,8.625,z,.111,.468,1.63,blau)
   for(const j of [-1,1]){
    W(x,8.853,z+j*.677,x,9.376,z+j*.677,.036,grau)
    S(j<0?'B 14  ↑':'↑  CHECK-IN',x+j*.067,8.625,z,1.603,.403,j*R,gold)
   }
   for(const j of [-1,1])k.flat(x+j*.481,6.045,z,.829,.072,gold)
  }
 }
 B(-113,12.289,-80.483,7.9,2.81,.11,dunkel)
 S('23.05    /    ABFLUG NORD',-113,13.186,-80.412,7.51,.705,0,gold,dunkel)
 S('GENÈVE      B14      GESCHLOSSEN',-113,12.266,-80.412,7.51,.639,0,weiss,dunkel)
 S('BASEL        B20      06.15',-113,11.447,-80.412,7.51,.639,0,weiss,dunkel)
 for(const [z,t] of [[-73.529,'NORD    /    ABFLUG'],[-50.471,'SÜD    /    DUTY FREE']]){
  const j=z<-62?1:-1
  B(-113,9.154,z,9.69,.68,.14,blau)
  S(t,-113,9.154,z+j*.079,9.47,.611,j>0?0:Math.PI,gold)
 }
 // Träger von Wand zu Wand, kein Pfosten vor einem Galeriezugang.
 for(const q of m.solids.filter(q=>q.id==='Lichthof')){
  const quer=q.w>q.d,l=Math.max(q.w,q.d),n=Math.ceil(l/4.1)
  for(let i=0;i<=n;i++){
   const a=(i/n-.5)*l
   B(q.x+(quer?a:0),q.y,q.z+(quer?0:a),quer?.124:.25,q.h,quer?.25:.124,grau)
  }
  for(const y of [10.43,13.7])B(q.x,y,q.z,q.w+.075,.083,q.d+.075,alu)
 }
 for(const q of m.solids.filter(q=>q.id==='Galerieglas')){
  const n=Math.ceil(q.w/3.1)
  for(let i=0;i<=n;i++)B(q.x+(i/n-.5)*q.w,q.y,q.z,.062,.97,.102,alu)
  B(q.x,9.876,q.z,q.w,.045,.093,weiss,12)
 }
 for(const j of [-1,1]){
  B(-113,9.17,-62+j*11.67,53,.33,.35,grau,6)
  for(const x of [-120,-106])B(x,9.25,-62+j*11.67,3.48,.23,.58,alu)
 }
 B(-109,11.13,-44.36,6.8,3.02,1.26,grau)
 for(let i=0;i<14;i++)B(-109,9.78+i*.154,-45,6.45,.079,.053,alu,6)
 S('DUTY FREE    /    MORGEN WIEDER',-109,12.28,-45.028,6.45,.55,Math.PI,gold,dunkel)
 // Crew, letzter Reinigungsdurchgang, halb eingezogene Trolleys.
 B(-140.94,8.16,-23.45,2.45,.14,.77,alu,6)
 B(-140.94,8.066,-23.59,2.27,.067,.47,0xffd491,12)
 B(-137.8,6.54,-56,.72,.74,1.21,blau)
 B(-137.8,6.98,-56.22,.65,.15,.67,gold)
 B(-137.8,7.06,-55.48,.61,.104,.119,alu)
 for(const x of [-138.06,-137.54])for(const z of [-56.44,-55.56])B(x,6.11,z,.139,.215,.212,dunkel)
 for(let i=0;i<4;i++)k.flat(-137.57+i*.28,6.035,-54.4+.19*i,.71,2.35+.32*i,0x6eabb9,13)
 for(let i=0;i<5;i++){
  const x=-167.56+i*.53
  B(x+.49,.25,62.2,1.01,.085,.65,alu,6)
  for(const j of [-1,1]){
   B(x+.03,.63,62.2+j*.28,.069,.89,.061,alu,6)
   B(x+.21,.127,62.2+j*.28,.11,.217,.109,dunkel)
  }
  B(x+.05,1.056,62.2,.087,.093,.689,blau)
 }
 S('Gepäck   /   Baggage   04',-157.9,3.28,42.1,10.16,.86,0)
}

export function terminalBild(k,m,bewegung){
 const S=leitsystem(k)
 parkhaus(k,m,S)
 checkIn(k,m,S,bewegung)
 passagenBild(k,S)
}
