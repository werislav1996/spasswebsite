// Meggen · Zwei verglaste Kerne, die Gartenstiege und der Abstieg zum Ufer.
// Eine Wegachse liefert die stetige Fuss- und Trefferhöhe. Die ebenen Teile
// haben eigene Platten, damit kein automatisch gezeichneter Strassenunterbau
// durch den jeweils tieferen Treppenlauf reicht.
const eisen=0x303b3d,eiche=0xb48a61,stein=0x918879,glas=0x84a6ae,licht=0xffcc85
const kerne=[
 {x:3,breite:5.14,dach:11.94,ersteWende:1,etagen:2},
 {x:21.5,breite:4.83,dach:15.91,ersteWende:3,etagen:3}
]
const an=-2,ende=-8.72,rueck=-10.72

export function stiegen(m,{P,W,N,solid}){
 const laeufe=m.meggenStiegen=[]
 const bau=(id,x,y,z,w,h,d,farbe=stein,stil=17,mat='concrete')=>
  solid(mat==='glass'?'sglass':'sbau',x,y,z,w,h,d,mat,{id,bau:true,modell:true,meggenStiege:true,farbe,stil})
 const scheibe=(x,y,z,w,h,d)=>bau('Treppenglas',x,y,z,w,h,d,glas,8,'glass')
 // m.podeste liefert Bodenindex, sichtbare Platte und Trefferfläche.
 // Die dünne Untersicht begrenzt zusätzlich die Kopffreiheit von unten.
 function deck(name,phase,l,r,t,v,y){
  const x=(l+r)/2,z=(v+t)/2,w=r-l,d=v-t
  ;(m.podeste??=[]).push({name,phase,x,y,z,w,d,mat:'concrete',meggenStiege:true})
  if(y)bau('Untersicht',x,y-.218,z,w,.04,d,stein,5)
 }
 function pfosten(x,z,h){
  bau('Natursteinpfeiler',x,(h-.66)/2,z,.42,h+.2,.42)
  bau('Kapitell',x,h-.33,z,.64,.20,.64,eisen,6,'metal')
 }
 // Das Glas ist ein Windschutz. Der gut greifbare Holm liegt darunter.
 // Kurze senkrechte Scheiben folgen auch auf den Läufen der Stufenteilung.
 function bruestung(l,t,r,v,y,h=1.36){
  const x=(l+r)/2,z=(t+v)/2,w=Math.abs(r-l),d=Math.abs(v-t)
  scheibe(x,y+h/2,z,w||.092,h,d||.092)
  bau('Handlauf',x,y+1.02,z,w||.092,.073,d||.092,eiche,19,'wood')
  bau('Kantenprofil',x,y+h,z,w||.073,.029,d||.073,eisen,6,'metal')
  const n=Math.ceil((w+d)/1.9)
  for(let i=0;i<=n;i++)bau('Geländerpfosten',l+(r-l)*i/n,y+h/2,t+(v-t)*i/n,.061,h,.061,eisen,6,'metal')
 }
 function lauf(e,l,r,innen=false){
  // Die Wegmarken führen durch die Türmitte, die Stufen reichen bis zum
  // Treppenauge. Breite und Achse genau aus den vorhandenen Wangen bilden.
  if(innen){
   e.a={...e.a,x:(l+r)/2};e.b={...e.b,x:(l+r)/2};e.w=r-l
  }
  const {a,b}=e,zweite=a.z>b.z,anfang=zweite?b:a,schluss=zweite?a:b
  const t=anfang.z,v=schluss.z,y=anfang.y,dy=schluss.y-y,n=12
  e.nurWeg=true
  laeufe.push({a,b,l,r,t,v,y,dy,n,innen})
  // Der Spieler gleitet auf der Achse. Die untere Tragplatte pro Tritt
  // bleibt für Körper und Kugeln von unten erreichbar. Die 14 cm auf der
  // Oberseite gehören zum Tritt, damit die Körperprobe (32 cm Radius)
  // am steileren Gartenlauf nicht die übernächste Tragplatte erwischt.
  for(let j=0;j<n;j++){
   const u=(j+.5)/n,z=t+u*(v-t),h=y+dy*u,d=(v-t)/n
   bau('Stufenträger',(l+r)/2,h-.202,z,r-l,.126,d,innen?0x776452:stein,5)
   if(!innen)for(const x of [l,r])scheibe(x,h+1.06,z,.092,2.57,d)
  }
 }
 // Die bisherigen Wegmarken bleiben erhalten. Nur die Verbindungen mit
 // neuen Zwischenpodesten brauchen zusätzliche Knoten.
 function teile(a,b,punkte,w){
  const i=m.ways.findIndex(k=>k.a===a&&k.b===b)
  if(i<0)throw Error('Meggen · Treppenanschluss fehlt bei '+a.name)
  m.ways.splice(i,1)
  for(const [p,q] of [[a,b],[b,a]])m.links[p.i]=m.links[p.i].filter(([j])=>j!==q.i)
  for(const p of [...punkte,b]){
   const eben=a.y===p.y
   const k=W(a,p,w,eben?'indoor':'stairs')
   if(!eben)lauf(k,a.x-w/2,a.x+w/2)
   a=p
  }
 }
 for(const {x,breite,dach,ersteWende,etagen} of kerne){
  const l=x-breite/2+.06,r=x+breite/2-.06,seite=x===3?'Haupttreppe':'Diensttreppe'
  for(const u of [l-.06,r+.06])scheibe(u,dach/2,rueck/2,.12,dach,-rueck)
  scheibe(x,dach/2,rueck-.06,breite,dach,.12)
  bau('Treppendach',x,dach-.088,-5.51,breite+.37,.176,11.02,eisen,6,'metal')
  // Durchlaufende Mittelwange mit verglastem Treppenauge, an beiden
  // Enden ausserhalb der ebenen Querung. Keine Sperre vor der Haustür.
  scheibe(x,dach/2,(an+ende)/2,.107,dach,an-ende)
  for(const z of [an-.066,ende+.066])bau('Mittelpfosten',x,dach/2,z,.166,dach,.132,eisen,6,'metal')
  deck(seite,2,l,r,rueck,0,0)
  for(let j=0;j<etagen;j++){
   const i=ersteWende+j,y=4*j,phase=2+j
   deck(seite,phase+1,l,r,an,0,y+4)
   deck('Podest '+i,phase,l,x,rueck,ende,y+2)
   deck('Kehre '+i,phase+1,x,r,rueck,ende,y+2)
   const p=N['Antritt '+i],q=N['Podest '+i],k=N['Kehre '+i],u=N['Austritt '+i]
   for(const e of m.ways)if(e.kind==='stairs'){
    if(e.b===p||e.a===u||e.a===q)e.kind='indoor'
    else if(e.a===p||e.a===k){
     // Am Rand abschneiden. Die Wegmarke bleibt in der Mitte des Podests.
     if(e.a===p)e.b={...q,z:ende}
     else e.a={...k,z:ende}
     lauf(e,e.a===p?l:x+.054,e.a===p?x-.054:r,true)
    }
   }
  }
  bruestung(l,an,x,an,4*etagen,1.47)
 }
 // Gartenstiege. Der Rücklauf trifft die Fassade rechtwinklig auf einem
 // durchgehend ebenen Laubengang. Zwischen den Pfeilern bleibt der UG-Weg.
 // 4,5 m je Lauf halten auch den Sprint in Reichweite des nächsten Tritts,
 // wenn der Sprung am Scheitelpunkt in die Abwärtsbewegung übergeht.
 const garten=(name,x,z,h)=>P(name,x,z,h,h<2?2:3)
 teile(N.Gartenkehre,N.Gartenabsatz,[
  garten('Gartenantritt',32,14.7,0),garten('Rosenpodest',32,19.2,2),
  garten('Rosenpodest Süd',32,20.7,2),garten('Gartenaustritt',32,25.2,4)
 ],2.5)
 teile(N.Gartenabsatz,N['Garten oben'],[
  garten('Parkzugang',28.5,26,4),garten('Gartenlaubengang',26,26,4),garten('Küchenvorplatz',26,14,4)
 ],2.5)
 deck('Rosenpodest',3,30.75,33.25,19.2,20.7,2)
 deck('Gartenabsatz',3,24.65,33.25,25.2,27.5,4)
 deck('Gartenlaubengang',3,24.65,27.35,15.7,25.2,4)
 deck('Küchenvorplatz',3,24,27.35,11.94,15.7,4)
 for(const x of [30.75,33.25])bruestung(x,19.2,x,20.7,2,2.35)
 for(const [x,z,u,v] of [[24,11.94,27.35,11.94],[24,15.7,24.65,15.7],
  [24.65,15.7,24.65,27.5],[24.65,27.5,27,27.5],[30,27.5,33.25,27.5],
  [27.35,11.94,27.35,25.2],[27.35,25.2,30.75,25.2],[33.25,25.2,33.25,27.5]])bruestung(x,z,u,v,4)
 for(const x of [25.02,26.98])for(const z of [11.89,18.6,24.96])pfosten(x,z,4)
 for(const x of [31.05,32.95]){pfosten(x,20,2);pfosten(x,25.56,4)}

 // Östliche Fluchttreppe. Die vier oberen und zwei unteren Läufe sind
 // getrennt gelagert. Die Rampe über der Gartenzufahrt entfällt.
 const steg=N.Dachausgang,oben=N.Aussenpodest,mitte=N.Seeabsatz
 m.ways.find(e=>e.a===steg&&e.b===oben).kind='indoor'
 deck('Aussenpodest',6,24,41.5,12.5,15.5,12)
 bruestung(24,12.5,41.5,12.5,12)
 bruestung(24,15.5,38.5,15.5,12)
 bruestung(41.5,12.5,41.5,15.5,12)
 for(const x of [29,34,39.32,40.68])for(const z of [12.08,15.26])pfosten(x,z,12)
 const see=(name,z,y)=>P(name,40,z,y,6)
 const pause=(name,t,v,y)=>{
  deck(name,6,38.5,41.5,t,v,y)
  for(const x of [38.5,41.5]){
   bruestung(x,t,x,v,y,2.35)
   pfosten(x+(x<40?.32:-.32),(t+v)/2,y)
  }
 }
 const laeufeOben=[see('Seeantritt',15.5,12)]
 for(const [z,y] of [[20,10],[26,8],[32,6]]){
  const name='Aussentreppe · '+y+' m'
  laeufeOben.push(see(name,z,y),see(name+' Süd',z+1.5,y))
  pause(name,z,z+1.5,y)
 }
 laeufeOben.push(see('Seeabsatz Nord',38.5,4))
 teile(oben,mitte,laeufeOben,3)
 pause('Seeabsatz',38.5,41.5,4)
 pause('Uferpodest',46.5,48.5,2)
 const fuss=see('Uferantritt',53.5,0),ufer=P('Uferkurve',40,55.6,0,6),endeWeg=P('Uferkies',12,55.6,0,6)
 const quer=P('Bootshausweg',10.5,63.42,0,6)
 teile(mitte,N.Seeweg,[see('Seeabsatz Süd',41.5,4),see('Uferpodest',46.5,2),
  see('Uferpodest Süd',48.5,2),fuss,ufer,endeWeg,quer],3)
 // Die parallele Kieskante am Ufer läuft an der Nordseite des Bootshauses
 // vorbei. Am unteren Ende des Abgangs bleibt ein ebener Rücktritt frei.
 deck('Uferantritt',6,38.5,41.5,53.5,54.12,0)
 for(const e of m.ways)if([fuss,ufer,endeWeg,quer].includes(e.a)){
  e.kind='walk'
  e.nurWeg=e.meggenKies=true
 }
}

// Tischlerarbeit, Lichtbänder und die sichtbaren Trittflächen richten sich
// nach denselben Kanten wie die Glasfüllungen und die Tragplatten.
export function stiegenBild(k,m){
 const {box:B,wire:W}=k
 for(const {a,b,w,meggenKies} of m.ways)if(meggenKies){
  const dx=b.x-a.x,dz=b.z-a.z
  B((a.x+b.x)/2,.012,(a.z+b.z)/2,w,.012,Math.hypot(dx,dz),0xaba18e,4,0,Math.atan2(dx,dz))
  k.cyl(b.x,.011,b.z,w,.012,w,0xaba18e,4)
 }
 for(const b of m.solids)if(b.meggenStiege&&!b.fenster)B(b.x,b.y,b.z,b.w,b.h,b.d,b.farbe,b.stil)
 for(const {l,r,t,v,y,dy,n,innen} of m.meggenStiegen){
  const d=(v-t)/n,x=(l+r)/2,w=r-l
  for(let i=0;i<n;i++){
   const u=(i+.5)/n,z=t+u*(v-t),h=y+dy*u
   B(x,h-.069,z,w,.143,d,innen?eiche:0xb7afa2,innen?19:5)
   B(x,h+.003,z-Math.sign(dy)*(d/2-.036),w-.035,.008,.049,innen?0x735236:eisen,6)
  }
  for(const a of [l,r]){
   const s=a===l?1:-1
   W(a+.072*s,y-.212,t,a+.072*s,y+dy-.212,v,.167,eisen,'beam',6)
   W(a+.084*s,y+1.02,t,a+.084*s,y+dy+1.02,v,.079,innen?eiche:eisen,'beam',innen?19:6)
   for(let j=0;j<=4;j++){
    const z=t+(v-t)*j/4,h=y+dy*j/4
    if(!innen)B(a,h+1.04,z,.079,2.60,.075,eisen,6)
    B(a+.05*s,h+.99,z,.114,.033,.044,eisen,6)
   }
   if(!innen){
    W(a,y+.112,t,a,y+dy+.112,v,.077,eisen,'beam',6)
    W(a,y-.42,t,a,y+dy-.42,v,.072,stein,'beam',5)
   }else W(a+.097*s,y+.967,t,a+.097*s,y+dy+.967,v,.017,licht,'beam',12)
  }
 }
 for(const {x,breite,dach,etagen} of kerne){
  for(const s of [-1,1]){
   const u=x+s*breite/2
   for(const z of [0,an,-4.24,-6.48,ende,rueck-.06])B(u,dach/2,z,.157,dach,.119,eisen,6)
   for(let y=0;y<dach;y+=4)B(u,y,rueck/2,.158,.129,-rueck,eisen,6)
  }
  B(x,dach-.199,-5.41,breite,.054,10.82,eiche,19)
  for(let j=-1;j<=1;j++)B(x+j*breite*.25,dach/2,rueck-.06,.076,dach,.132,eisen,6)
  for(let y=0;y<dach;y+=2)B(x,y-.07,rueck-.06,breite,.138,.158,eisen,6)
  for(let i=0;i<=etagen;i++){
   const y=4*i
   // Der äussere Holzholm folgt der Glaswand um die ganze Wende und
   // endet unten wie oben bündig an der Leibung zum Geschoss.
   for(const s of [-1,1]){
    const u=x+s*(breite/2-.144)
    B(u,y+1.02,an/2,.079,.079,-an,eiche,19)
    if(i<etagen)B(u,y+3.02,(rueck+ende)/2,.079,.079,ende-rueck,eiche,19)
   }
   for(const z of [an,-.33])B(x,y-.121,z,breite,.181,.112,eiche,19)
   B(x,y+3.57,-.91,breite-.28,.154,.22,eisen,6)
   B(x,y+3.482,-.91,breite-.62,.036,.127,licht,12)
   k.flat(x,y+.014,-1,breite-.34,1.95,licht,13)
   if(i===etagen)break
   B(x,y+1.754,ende-.12,breite,.16,.234,eisen,6)
   B(x,y+3.02,rueck+.036,breite-.21,.092,.097,eiche,19)
   B(x,y+2.934,rueck+.033,breite-.24,.019,.04,licht,12)
   k.flat(x,y+2.012,-9.79,breite-.22,1.77,licht,13)
  }
 }
 for(const z of [12.08,15.26]){
  B(32.75,11.59,z,17.5,.363,.252,eisen,6)
  if(z<13)B(32.75,11.696,12.36,17.5,.14,.62,eisen,6)
  for(const x of [29,34,39.32]){
   for(const s of [-1,1])W(x,10.11,z,x+1.44*s,11.65,z,.13,eisen,'beam',6)
   B(x,9.13,z+.225,.32,.53,.075,eisen,6)
   B(x,9.13,z+.27,.23,.366,.021,licht,12)
  }
 }
 for(const [z,y] of [[20.75,10],[26.75,8],[32.75,6],[40,4],[47.5,2]]){
  B(40,y-.39,z,3.17,.31,.421,eisen,6)
  for(const x of [38.5,41.5])B(x,y+.176,z,.088,.132,.395,licht,12)
 }
}
