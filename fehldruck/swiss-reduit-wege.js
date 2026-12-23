// Die Treppen benutzen die normalen Wegkanten. Treppenstufen, Bodenprobe,
// Anmarsch und Hinweis folgen damit denselben Endhöhen. Masse in x / z / y.
export function festungswege(m,{P,W,N}){
 const gaenge=m.reduitGaenge=[],ecken=m.reduitEcken=[]
 const punkt=(name,x,z,y,ph)=>P(name,x,z,y,ph)
 const innen=(a,b)=>W(a,b,3.6,'indoor')
 const gang=(...reihe)=>{
  for(let i=1;i<reihe.length;i++){
   const a=reihe[i-1],b=reihe[i]
   // Eine normale Gangachse hat runde Ausläufe. Deren oberer Halbkreis
   // stünde bis zu 0,73 m über den ersten Stufen. Gerade Zwischenstücke
   // erhalten darum einen rechteckigen, exakt an der Setzstufe endenden Boden.
   const eben=a.y===b.y
   const e=W(a,b,4,eben?'indoor':'stairs')
   if(eben)(m.podeste??=[]).push({name:a.name||b.name,phase:a.phase,x:(a.x+b.x)/2,y:a.y,z:(a.z+b.z)/2,
    w:Math.abs(a.x-b.x)||(a.name==='Leitstand'?5.2:4),d:Math.abs(a.z-b.z)||(a.name==='Nottreppe'?5.2:4),mat:'metal'})
   gaenge.push(e)
  }
 }
 // Ein Eckpodest ist eine ganze Platte. Seine Kanten schliessen an die
 // Seitenwände beider Läufe an, ohne zusätzlichen Pfosten im Türlicht.
 const ecke=(name,x,z,y,ph,offen)=>{
  const p=punkt(name,x,z,y,ph)
  ;(m.podeste??=[]).push({...p,w:4,d:4,mat:'metal'})
  ecken.push({p,offen})
  return p
 }
 // Gerade Antritte bleiben vor der Abgangstür. Der bisherige schräge
 // Auslauf legte eine Stufenkante quer in den Weg von c nach f.
 for(const [i] of m.links[N.Wartungsbrücke.i])m.points[i].z=4.95
 const treppe=punkt('Mannschaftstreppe',2.5,-18,10,3)
 innen(N.Liftvorraum,treppe)
 gang(treppe,punkt('',2.5,-9,7,3),ecke('Verteiler Nord',2.5,-7,7,3,'NW'),
  punkt('',-1,-7,7,3),punkt('',-11.5,-7,3.5,3),
  ecke('Verteiler Süd',-26,-7,3.5,3,'ES'),punkt('',-26,-3,3.5,3),
  punkt('Treppe West',-26,7.5,0,4),N.Schachtende)

 const aus=punkt('Kühlwasser',-156,-15.5,10,3),ein=punkt('',-126,16,6,4)
 // Die Stiege beginnt erst hinter dem Maschinenfundament.
 innen(N.Rückkühler,aus)
 gang(aus,punkt('',-156,-12,10,3),punkt('',-156,-5.5,8,3),
  punkt('Ventilpodest',-156,-2.5,8,3),punkt('',-156,4,6,4),
  ecke('Rohrbogen',-156,7,6,4,'NE'),ecke('Einlauf',-126,7,6,4,'WS'),ein)
 innen(ein,N.Rohrschacht)
 const service=punkt('',-116,27,6,4)
 innen(N.Rohrschacht,service)
 gang(service,punkt('',-111,27,6,4),punkt('',-104,27,4,4),N.Servicetreppe,
  punkt('',-75,27,4,4),punkt('',-68.5,27,2,4),punkt('Rücklauf',-64.5,27,2,4),
  punkt('',-58,27,0,4),N.Schachtende,N.Kabelschacht)
 ecken.push({p:N.Schachtende,offen:'WNE'})
 // Die alte Diagonale zur Nottreppe streifte die geschlossene Ostwand
 // der Schaltnische. Beide Wege teilen jetzt die reale Schaltwarte.
 const verteiler=punkt('Leitstand',65,27,0,5)
 gang(N.Schaltwarte,verteiler,N.Nottreppe)
 const ost=punkt('',68,27,0,5),nord=punkt('',68,-16,0,5)
 gang(verteiler,ost)
 gang(N.Nottreppe,nord)
 W(ost,N.Regie,4)
 W(nord,N.Schnittplatz,5.2)
 ecken.push({p:verteiler,offen:'WNE'},{p:N.Nottreppe,offen:'NES'})

 W(N.Filmarchiv,N.Archivschwelle,4)
 gang(N.Archivschwelle,punkt('',174,-16,3,5),punkt('Revisionsklappe',177.8,-16,3,5),
  punkt('',185.4,-16,6,6),N.Abluft)
 // Auf der letzten Achse patrouillieren auch in laufenden Partien Wachen.
 // Der Erzeuger kürzt die Treppe bündig bis zur Kante des Vorplatzes.
 W(N.Abluft,N.Bergportal,4,'stairs')
}

// Unter elf Metern entstehen im gemeinsamen Röhrenbau keine Treppenwände.
// Den kurzen Läufen geben wir einen geschlossenen, abgestuften Deckenschnitt.
// Die Stirnflächen einer Biegung enden jeweils bündig auf der nächsten Wand.
export function festungsbau(m,B){
 // Am Fuss des Schaltgangs wird nach Süden abgebogen. Die untersten
 // vier Tritte haben hier einen seitlichen Auslauf in die ebene Halle.
 const abgang=m.ways.find(e=>e.kind==='stairs'&&e.b===m.nodes.Abgang)
 abgang.holmende=Math.hypot(abgang.a.x-abgang.b.x,abgang.a.z-abgang.b.z)-.98
 // Der südliche Hallengang trifft den unteren Antritt im rechten Winkel.
 m.ways.find(e=>e.kind==='stairs'&&e.a===m.nodes.Wasserwerk).holmanfang=.82
 // Die Fussachse reicht bis in die Mitte des Hofs. Die Raumakustik
 // wechselt dagegen schon an der Stahlzarge des Stollens.
 const tor=m.nodes.Bergportal
 const halle=m.daechergang.find(q=>q.a===m.nodes['Lift oben']&&q.b===tor)
 const xTor=tor.x-tor.w/2
 halle.b={...tor,x:xTor}
 halle.dx=xTor-halle.a.x
 halle.d2=halle.dx**2+halle.dz**2
 for(const z of [15.73,38.27])B('Schlussstein',249.59,12.575,z,.78,1.15,.47,0x656b6b,17)
 // Die Zarge schliesst seitlich an die bestehende Kaverne an. Ein Sturz
 // über den Ausgängen verdeckt die unterschiedlich hohen Deckenschnitte.
 for(const x of [.14,4.86])B('Treppenzarge',x,11.71,-18.09,.76,3.42,.36,0x53615e,6)
 for(const r of m.rooms)if(r.inside&&!r.entry&&!r.code){
  for(const [seite,schnitte] of Object.entries(r.sides)){
   const quer='NS'.includes(seite),j='NW'.includes(seite)?-1:1
   for(const [l,u] of schnitte){
    const x=quer?(l+u)/2:r.x+j*r.w/2,z=quer?r.z+j*r.d/2:(l+u)/2
    const durch=r.name==='Fahrzeughalle'?4.35:3.07
    if(r.h>durch)B('Türsturz',x,r.y+(r.h+durch)/2,z,quer?u-l+.08:.23,r.h-durch,quer?.23:u-l+.08,0x5d6c68,17)
   }
  }
 }
 // Diese beiden Verbindungen sind kürzer als die Mindestlänge der Röhre.
 for(const [x,y,z,l,b] of [[164,0,-16,4,4],[-22.25,10,-32,5.5,3.2]]){
  for(const j of [-1,1])B('Wange',x,y+2.2,z+b*j/2,l,.02+4.4,.18,0x647369,17)
  B('Sturz',x,y+4.4,z,l,.23,b+.16,0x454949,17)
 }
 for(const x of [10,38]){
  m.rails.push([x,3,x,3.32,3.1],[x,6.58,x,9.5,3.1])
 }
 const wand=(x,y,z,w,h,d)=>B('Stollenwand',x,y,z,w,h,d,0x737e7b,17)
 const dach=(x,y,z,w,d)=>B('Stollendecke',x,y,z,w,.21,d,0x41494f,17)
 const richtung={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]}
 for(const {p,offen} of m.reduitEcken){
  for(const [k,[x,z]] of Object.entries(richtung))if(!offen.includes(k))
   wand(p.x+2.07*x,p.y+2.42,p.z+2.07*z,x?.18:4.32,5.06,z?.18:4.32)
  dach(p.x,p.y+4.8,p.z,4.32,4.32)
 }
 for(const e of m.reduitGaenge){
  e.wangen=[]
  const {a,b}=e,x=b.x-a.x,z=b.z-a.z,dy=b.y-a.y,L=Math.hypot(x,z)
  const seite=(u,v,l)=>{
   if(a.name==='Leitstand'&&b.name==='Nottreppe')v=Math.sign(v)*2.65
   if(a.name==='Nottreppe'&&v<0)v=-2.65
   e.wangen.push({u,v,l})
   const h0=a.y+dy*u,hoch=5+Math.abs(dy)*l/L
   wand(a.x+x*u+(z?v:0),h0+2.4,a.z+z*u+(x?v:0),x?l+.02:.18,hoch,x?.18:l+.02)
  }
  for(const v of [-2.07,2.07]){
   const kuerzen=(p,k)=>{
    const ecke=m.reduitEcken.find(q=>q.p===p)
    return ecke?.offen.includes(k)?Math.min(2,L):0
   }
   const k=x?v<0?'N':'S':v<0?'W':'E'
   const links=kuerzen(a,k),rechts=b===m.nodes.Abluft&&v>0?1.02:kuerzen(b,k)
   const l=L-links-rechts
   if(l>.01)seite((links+l/2)/L,v,l)
  }
  const n=1+Math.ceil(Math.abs(dy)/.75)
  for(let i=0;i<n;i++){
   const u=(i+.5)/n
   const breite=a.name==='Leitstand'||a.name==='Nottreppe'?5.46:4.22
   dach(a.x+x*u,a.y+dy*u+4.45,a.z+z*u,x?L/n+.03:breite,x?breite:L/n+.03)
   const t=(i+1)/n,delta=Math.abs(dy/n)
   if(delta)wand(a.x+x*t,a.y+dy*t+4.45,a.z+z*t,x?.13:4.22,delta+.23,x?4.22:.13)
  }
  // Auch der kurze Treppenlauf liegt im Berg. Ab elf Metern übernimmt der Röhrenbau.
  if(!dy||L<=11)m.daechergang.push({a,b,dx:x,dz:z,d2:L*L,rad:2,klang:'tube'})
 }
 // Bereits von empore() auf 3,10 m gehoben. Das Geländer steht direkt
 // über der geschlossenen Trogrampe. Keine zweite Brücke oder Bodenplatte.
 const glas=m.solids.find(b=>b.kind==='swall'&&b.z===9.5&&b.x<2&&b.w>4)
 if(!glas)throw Error('Wand am Wasserwerk fehlt')
 const {x,z,w,h,d}=glas
 const teile=[[x-w/2,-2.34],[.96,x+w/2]]
 m.solids.splice(m.solids.indexOf(glas),1)
 for(const [l,r] of teile)if(l<r)m.solids.push({...glas,x:(l+r)/2,w:r-l})
 for(const [unten,oben,mat] of [[0,1.14,'concrete'],[1.14,2.22,'glass'],[2.22,h,'concrete']])
  m.solids.push({...glas,kind:mat==='glass'?'sglass':'swall',x:-.69,y:(unten+oben)/2,z,w:3.3,h:oben-unten,d,mat})
 for(const b of m.solids)if(b.kind==='sdoor')b.mat='metal'
 // Der Schacht besitzt bereits bewegte Gitter und eine ausgesparte obere
 // Decke. Die massive Stirnwand ist unten im Osten und oben im Westen.
 for(const j of [-1,1]){
  const x=160+11.26*j
  for(const s of [-1,1])B('Schachtwange',x,8.81,27+s*6.61,.44,17.67,5.66,0x647371,17).modell=true
  B('Schachtwand',x,j>0?5.95:11.43,27,.44,j>0?12.1:12.84,7.76,0x767f75,17).modell=true
 }
 for(const z of [17.21,36.79])B('Förderraum',160,8.69,z,23,18.07,.46,0x6f7777,17).modell=true
}
