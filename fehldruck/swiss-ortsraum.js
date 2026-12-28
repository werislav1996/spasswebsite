// Hof- und Gassenflächen werden hinter dem lokalen Ausbau an die vorhandenen
// Deckkanten geschnitten. Jede neue Platte gehört auch zum Bodenindex.
// Die Wegpunkte und beide Richtungen der KI-Links bleiben davon unabhängig.
const eisen=0x344952,alu=0x809293,licht=0xffe8b5,stein=0x938f83,gelb=0xefba53
const rot=0x994732,blau=0x244668,holz=0x815d41,putz=0xd6c4a0,petrol=0x22635e
function abziehen([l,r,t,b],[L,R,T,B]){
 if(L>=r||R<=l||T>=b||B<=t)return [[l,r,t,b]]
 const a=Math.max(l,L),u=Math.min(r,R)
 return [[l,a,t,b],[u,r,t,b],[a,u,t,T],[a,u,B,b]].filter(([x,X,z,Z])=>X-x>.001&&Z-z>.001)
}

export function ortsraum(m){
 if(![1,2,3,4,5,6,7,8,9,12].includes(m.n))return
 const N=m.nodes,details=m.ortsdetails=[],felder=m.ortsfelder=[]
 const bild=(art,...werte)=>details.push([art,werte])
 const box=(...p)=>bild('box',...p),schild=(...p)=>bild('sign',...p)
 function platte(name,y,l,r,t,b,farbe=stein,stil=5){
  let frei=[[l,r,t,b]]
  for(const a of m.decks)if(Math.abs(a[4]-y)<.025)frei=frei.flatMap(f=>abziehen(f,a))
  for(const [x,X,z,Z] of frei){
   const q={name,x:(x+X)/2,z:(z+Z)/2,w:X-x,d:Z-z,y,phase:N[name]?.phase||1,
    mat:stil===7?'metal':'concrete',ortsbelag:true,farbe,stil}
   felder.push(q)
   ;(m.podeste??=[]).push(q)
   m.decks.push([x,X,z,Z,y])
  }
 }
 // Wenn bestehende oder neue Platten den Korridor tragen, darf der Weg
 // weder eine sichtbare zweite Oberfläche noch einen runden Standrand bilden.
 function aufPlatten(kette){
  const punkte=kette.split('|').map(k=>N[k])
  for(let i=1;i<punkte.length;i++){
   const a=punkte[i-1],b=punkte[i]
   const e=m.ways.find(e=>e.a===a&&e.b===b||e.b===a&&e.a===b)
   if(!e||e.a.y!==e.b.y)throw Error(m.id+' · fehlender Plattenweg '+kette)
   e.nurWeg=e.aufPlatte=true
   e.park=false
  }
 }
 function bau(id,x,y,z,w,h,d,farbe=eisen,stil=6,mat='metal'){
  m.solids.push({kind:'sbau',id,x,y:y+h/2,z,w,h,d,bau:true,ortsraum:true,mat,farbe,stil})
 }
 function dach(name,l,r,t,b,y,h,farbe=eisen){
  bau(name,(l+r)/2,y+h,(t+b)/2,r-l,.26,b-t,farbe)
  m.schutz.push({x:(l+r)/2,z:(t+b)/2,y:y+h/2,h,w:r-l,d:b-t,klang:'office'})
 }
 function rinne(x,z,X,Z,y,breite=.24,farbe=eisen,stil=7){
  const d=Math.hypot(X-x,Z-z)
  box((x+X)/2,y+.012,(z+Z)/2,breite,.024,d,farbe,stil,0,Math.atan2(X-x,Z-z))
 }
 function bogen(punkte,y,breite,farbe){
  for(let i=1;i<punkte.length;i++)rinne(...punkte[i-1],...punkte[i],y,breite,farbe,0)
 }
 function pfeiler(name,x,y,z,h,c=eisen,w=.28){
  bau(name,x,y,z,w,h,w,c)
  box(x,y+.21,z,w+.14,.42,w+.14,stein,17)
  box(x,y+h-.18,z,w+.23,.34,w+.19,c,6)
 }
 // Gebäude haben auch auf der abgewandten Seite Sockel, Fensterbänder
 // und einen Dachabschluss. Nur der tragende Kern sperrt den Durchgang.
 function haus(name,x,y,z,w,h,d,c=putz,ziegel=rot){
  bau(name,x,y,z,w,h,d,c,17,'concrete')
  box(x,y+.5,z,w+.15,1,d+.15,stein,2)
  box(x,y+h+.12,z,w+.7,.24,d+.7,ziegel,19)
  box(x,y+h+.38,z,w-.5,.28,d-.5,ziegel,19)
  for(const quer of [true,false])for(const s of [-1,1]){
   const l=quer?w:d,n=Math.max(1,Math.floor(l/3.8))
   for(let i=0;i<n;i++)for(let H=2.18;H<h-.86;H+=3.2){
    const a=l*((i+.5)/n-.5)
    const X=x+(quer?a:s*(w/2+.04)),Z=z+(quer?s*(d/2+.04):a)
    box(X,y+H,Z,quer?1.49:.11,1.76,quer?.11:1.49,eisen,6)
    box(X,y+H,Z,quer?1.25:.14,1.5,quer?.14:1.25,(i+Math.floor(H))%5?0x58727a:0xe4b579,6)
    box(X,y+H-.88,Z,quer?1.72:.34,.11,quer?.34:1.72,stein,5)
   }
  }
 }
 switch(m.n){
 case 1:{
  // Die geschlossene Hoffläche, Garageneinfassung und Tramtrasse liegen
  // bereits im Zürcher Ortsplan. Ein durchgehendes Vordach fasst den
  // Bestellschalter und das gegenüberliegende Fenster der Abonnemente.
  dach('Leserpassage',197,204,274,284,4,3.26,petrol)
  for(const z of [274.25,277.4,280.55,283.75]){
   box(200.5,7.17,z,7,.18,.15,alu,6)
   box(200.5,7.04,z,2.7,.07,.1,licht,12)
  }
  for(const [z,j] of [[274,-1],[284,1]]){
   box(200.5,6.88,z,7,.53,.17,petrol)
   schild('ZEITUNGEN   /   ABO',200.5,6.9,z+j*.093,5.44,.45,j<0?Math.PI:0,licht,petrol)
  }
  for(const x of [197.31,203.69])rinne(x,274,x,284,4,.145)
  // Leitstreifen entlang der Parkfelder, quer zu den Einzelstellplätzen.
  for(let x=-30;x<2;x+=2.4)rinne(x,113.6,x+1.34,113.6,0,.135,gelb,0)
  for(const z of [112.3,114.9])rinne(-31,z,2,z,0,.078,putz,0)
  for(let i=0;i<6;i++)rinne(-9+i*1.2,111.9,-9+i*1.2,115.25,0,.48,putz,0)
  for(let i=0;i<5;i++)box(-12.4-i*1.83,.022,47.94,.78,.044,.24,0x937862,19)
  break
 }
 case 2:{
  platte('Personalflur',6,-166,-132,-42,-38,0x8c9ea4,3)
  platte('Dienstgang',6,-166.5,-162,-38,-28,0x8c9ea4,3)
  platte('Crewschleuse',6,-137.85,-132.15,-43,-37,0x8c9ea4,3)
  platte('Personal-WC',6,-157.425,-154.575,-38,-18.5,0x8c9ea4,3)
  aufPlatten('Personalkontrolle|Ausweiskontrolle|Dienstgang|Personalflur|Crewschleuse|Hallentür Süd|Südlicher Vorraum|Zollzugang|Abflughalle')
  aufPlatten('Crewschleuse|Pausenraum Crew')
  for(const e of m.ways)if(e.a.door!=null&&e.b===N.Personalflur)e.nurWeg=e.aufPlatte=true
  // Keine Scheiben vor einer Querung. Das WC behält sein Türblatt.
  dach('Personalflur',-166,-132,-42,-38,6,3.32,blau)
  dach('Dienstecke',-166.5,-162,-38,-28,6,3.32,blau)
  for(const [t,b] of [[-43,-42],[-38,-37]])dach('Crewschleuse',-137.85,-132.15,t,b,6,3.32,blau)
  const wand=(x,z,w,d)=>{
   bau('Flursockel',x,6,z,w,.88,d,alu)
   m.solids.push({kind:'sglass',x,y:7.96,z,w,h:2.16,d,mat:'glass'})
   bau('Flursturz',x,9.04,z,w,.28,d,blau)
   const n=Math.ceil(Math.max(w,d)/4)
   for(let i=0;i<=n;i++)box(x+(w>d?w*(i/n-.5):0),7.67,z+(d>w?d*(i/n-.5):0),.13,3.34,.13,eisen,6)
  }
  wand(-151.925,-42,28.15,.08);wand(-132,-40,.08,4)
  wand(-166,-40,.08,4);wand(-159.71,-38,4.58,.08);wand(-146.21,-38,16.73,.08)
  wand(-162,-33,.08,10);wand(-164.25,-28,4.5,.08);wand(-166.25,-38,.5,.08)
  for(const x of [-137.85,-132.15])wand(x,-37.5,.08,1)
  for(let x=-164;x<-135;x+=4.5){
   box(x,9.268,-40,2.15,.07,.22,licht,12)
   box(x,5.77,-40,.22,.29,4.2,eisen,6)
  }
  for(const x of [-164,-149,-134])pfeiler('Stegstütze',x,0,-39.9,5.65,eisen,.41)
  rinne(-164,-40,-135,-40,6,.145,gelb,0)
  schild('WC',-156,8.79,-37.91,1.45,.42,Math.PI,licht,blau)
  schild('ABFLUG   /   B',-135,8.86,-42.13,3.74,.52,0,licht,blau)
  // Beide Zuläufe teilen den Werkhof. Die Abzweigung liegt erst hinter
  // dem letzten Fenster und die gelben Linien bleiben frei vom Geländer.
  aufPlatten('Geräteausgabe|Werkzeugausgabe|Werkzeuggang|Prüfstand West|Motorenprüfung')
  aufPlatten('Werkzeugausgabe|Wartungsbucht|Prüfpassage|Prüfstand West')
  // Der Rangierbogen liegt auf der bereits in vorfeld() geteilten Schürze.
  aufPlatten('Frachtannahme|Waagkurve|Einfahrt Waage|Frachtwaage')
  bogen([[225,156],[232,156],[239,158],[244,163],[246,170],[246,187]],0,.16,gelb)
  for(const x of [242.9,249.1])rinne(x,173,x,191,0,.31)
  for(const z of [171,190])rinne(243,z,249,z,0,.25,putz,0)
  for(const x of [236.3,238.4])rinne(x,168,x,197,0,.13,putz,0)
  break
 }
 case 3:{
  platte('Busbucht',0,2719,2734.5,3.75,12.75)
  platte('Windfang',0,2724,2741.5,-5,3.75)
  for(let i=0;i<7;i++)rinne(2720.4+i*.72,5.1,2720.4+i*.72,10.9,0,.28,putz,0)
  bau('Sichtschutz Lieferhof',2762.2,0,12.12,.26,2.45,3.8,holz,19,'wood')
  for(let i=0;i<4;i++)box(2762.2,2.68,10.68+i*.94,.33,.46,.68,0x41563f,23)
  platte('Materialübergabe',0,2892,2942.5,9.5,25.5,0x838580,17)
  platte('Schleppkurve',0,2949,2981,70,98,0x5d6160,4)
  platte('Tor',0,2972,2999.8,61,89,0x5d6160,4)
  platte('Schleppkurve',0,2981,2992,89,94,0x5d6160,4)
  aufPlatten('Servicehalle|Ersatzteillager|Materialübergabe|Reifenmontage|Anlieferung|Laderand|Schleppkurve|Tor')
  dach('Umschlag',2892,2942.5,10.5,22.5,0,5.4)
  dach('Torschürze',2913.5,2942.5,22.5,25.5,0,5.4)
  for(const x of [2893,2902,2912,2922,2933,2942]){
   for(const z of [11,22])if(z===11||Math.abs(x-2928)>7)pfeiler('Ladestütze',x,0,z,5.4,blau)
   box(x,5.17,16.5,.23,.46,11.9,alu,6)
   box(x,4.91,16.5,.31,.09,3.55,licht,12)
  }
  for(const z of [12.6,20.4])rinne(2892,z,2924,z,0,.14,gelb,0)
  // Der schräge Anschluss zum Hof versetzt das Südtor gegenüber dem Nordtor.
  for(const {name,x,z,a,w} of m.hallentore)if(name==='Reifenmontage'){
   box(x,5.33,z+a*.16,w+.75,.66,.41,blau,6)
   schild('REIFEN   /   05',x,5.32,z+a*.378,4.82,.47,a>0?0:Math.PI,licht,blau)
  }
  bogen([[2932,88],[2959,88],[2968,86],[2976,82],[2983,75],[2988,66],[2990,56]],0,.19,gelb)
  rinne(2949,96,2979,96,0,.53);rinne(2997,67,2997,88,0,.54)
  bau('Bankett',2961,0,98.24,36,.23,.48,stein,5,'concrete')
  break
 }
 case 4:{
  // Abgestützter Absatz zwischen zwei Läufen, unten ebener Anschluss an
  // die Liegewiese. Die Böschung endet seitlich an den gestaffelten Wangen.
  platte('Umkleide',4,-27.5,-24.5,46.5,47,0x9c896b,19)
  platte('Gartenabsatz',2,-30.5,-24.5,51.5,54,0xbab29f)
  aufPlatten('Badehaus|Umkleide');aufPlatten('Gartenabsatz|Hangkehre');aufPlatten('Uferabsatz|Liegewiese')
  aufPlatten('Poolrand|Badehaus');aufPlatten('Gartenhaus|Rosentor|Pflegeweg|Rosenbogen|Rosengarten')
  bau('Hangmauer',-27.5,-.55,52.75,6,2.32,2.5,stein,2,'concrete')
  for(const [x,y,z] of [[-26,4,47],[-29,2,54]])for(const s of [-1,1])for(let i=0;i<5;i++){
   const h=y-i*.4
   bau('Gartenwange',x+s*1.59,-.4,z+.45+i*.9,.34,h+.56,.9,stein,2,'concrete')
   box(x+s*1.59,h+.19,z+.45+i*.9,.39,.06,.89,putz,5)
  }
  for(const [x,z,w,d] of [[-30.5,52.73,.16,2.6],[-24.5,52.73,.16,2.6],[-29.02,51.5,2.95,.16],[-25.98,54,2.95,.16]]){
   bau('Podestmauer',x,1.72,z,w,1.19,d,stein,2,'concrete')
   box(x,2.96,z,w+.07,.1,d+.07,holz,19)
  }
  // Durchlaufende Holzbohlen vom Pool bis zur Umkleide, mit Regenrinne.
  for(let i=0;i<37;i++)box(-20.31+i*.328,4.036,41.9,.319,.05,4.38,0xb18a5e,19)
  rinne(-20.49,44.2,-8.4,44.2,4,.16)
  for(const x of [-48.3,-46.5,-44.7])for(const z of [-24,-21,-18]){
   if(Math.hypot(x+46,z+19)<1.6||z===-18&&x>-47)continue
   bau('Rosenrabatte',x,4,z,1.62,.42,2.27,0x364f34,23,'wood')
   for(let i=0;i<4;i++)bild('ell',x+.45*Math.sin(i*2),4.53,z-.76+i*.5,.37,.31,.41,i%2?0xac4356:0xd6a192,23)
  }
  for(let i=0;i<13;i++)box(-42.19,4.045,-15.08+i*.47,1.72,.065,.431,0xbaac8c,5)
  for(const x of [-47,-42])pfeiler('Gartenpforte',x,4,-30,2.75,holz,.22)
  box(-44.5,6.84,-30,5.7,.23,.33,holz,19)
  for(const x of [-29,-26.5,-24,-21.5,-19,-16.5,-14]){
   const z=65+(x+29)*21/18
   if(z<71)continue
   for(const j of [-1,1])box(x+j*1.01,-1.82,z-j*.85,.23,3.49,.23,holz,19)
  }
  break
 }
 case 5:{
  // Der Bestand an der Reuss bildet bereits die Nordfront. Die Rückhäuser
  // schliessen die Lücken bis zu den Brandwänden an der schmalen Gasse.
  haus('Hofhaus',-174.9,4,-77.7,9.86,11.64,18.2,0xc4a37d,0x804c39)
  haus('Backhaus',-156.4,4,-66.75,26.3,12.5,7.5,0xd3b78c,0x6e4b3a)
  haus('Brandmauer',-135.5,4,-66.75,14.9,10.35,7.5,0xb59e82)
  rinne(-168,-62.5,-128,-62.5,4,.15)
  haus('Torgebäude',-129,4,-57.9,8.1,9.6,3.55,0xd6c5a6)
  haus('Markthaus',-115,4,-56.8,5.9,11.7,13.4,0xc69973)
  bau('Backhaustor',-121,8.42,-57.9,8,5.18,3.55,putz,17,'concrete')
  for(const x of [-124.21,-117.84])pfeiler('Torwange',x,4,-57.9,4.45,stein,.59)
  for(const z of [-59.8,-56])schild('KORNMARKT',-121,9.01,z,4.18,.54,z<-57?Math.PI:0,licht,petrol)
  platte('Mühlenquai',4,-202,-184.5,-109,-91,0x9e998b,22)
  platte('Backhaustor',4,-131,-106,-78,-40,0xb8ac96,22)
  platte('Mehlhof',4,-49,-26,-78,-40,0xa69b87,22)
  platte('Speichertor',4,-26,-9,-52,-38,0xa69b87,22)
  aufPlatten('Mühlenquai|Bäckergasse|Backhaustor|Schmale Gasse|Marktbogen|Kornmarkt')
  aufPlatten('Backhof|Kornmarkt');aufPlatten('Mehllager|Mehlhof|Speichertor|Kopfsteinplatz')
  haus('Speicher West',-39.6,4,-59.1,4,10.4,8.53,0xb79972)
  haus('Speicher Ost',-25,4,-59.1,7.3,10.4,8.53,0xb79972)
  bau('Speicherbrücke',-33.12,8.86,-59.1,9.03,5.54,8.53,0xb79972,17,'concrete')
  box(-33.12,14.63,-59.1,9.1,.46,9.23,rot,19)
  for(let j=0;j<6;j++)box(-33.12,8.69,-62.79+j*1.46,9,.34,.23,holz,19)
  for(const x of [-36.26,-29.92])rinne(x,-65,x,-52,4,.18)
  for(const x of [-123.32,-118.76])rinne(x,-64,x,-48,4,.14)
  break
 }
 case 6:{
  // Ein einziger Belag pro Abschnitt. Das südliche Bankett nimmt auch
  // die Schleppkurve des Konvois zum Verladeplatz auf.
  platte('Werkstrasse',0,2880,2978,78,90,0x54595b,4)
  platte('Transporthof',0,2978,3029,74,101,0x777876,17)
  platte('Verladeplatz',0,3029,3050,98.5,103,0x777876,17)
  platte('Werkstrasse',.12,2885,2974,76.26,77.99,0x908c83,5)
  platte('Werkstrasse',.12,2885,2974,90.01,91.74,0x908c83,5)
  aufPlatten('Unterführung|Werkstrasse|Transporthof')
  aufPlatten('Werkstrasse|Verladeplatz')
  aufPlatten('Werkzeugraum|Segelmacherei|Packerei|Transporthof')
  aufPlatten('Flughalle|Nordtor Flughalle');aufPlatten('Westpodest Flugstand|Weststeg')
  aufPlatten('Oststeg|Ostpodest Flugstand');aufPlatten('Startvorplatz|Startfeld')
  aufPlatten('Flughalle|Startfeld')
  for(const z of [78.23,89.77])rinne(2881,z,2978,z,0,.35)
  for(let x=2888;x<2972;x+=8)rinne(x,84,x+3.6,84,0,.14,putz,0)
  for(const z of [76.3,78.44])rinne(2979,z,3029,z,0,.12,gelb,0)
  for(let i=0;i<16;i++)rinne(3013,79+i*1.25,3017,79+i*1.25,0,.57,putz,0)
  for(const [l,r] of [[2993,3004.5],[3035.5,3043.5]]){
   dach('Tuchgang',l,r,23,32,0,4.02,petrol)
   for(const z of [23.3,31.7]){
    for(const x of [l+.36,r-.36])pfeiler('Kranstütze',x,0,z,4.02,petrol)
    box((l+r)/2,3.79,z,r-l,.43,.27,gelb,6)
   }
   box((l+r)/2,3.48,27.5,r-l,.32,.21,eisen,6)
   box((l+r)/2,3,27.5,.82,.62,.68,rot,6)
  }
  // Eigenständiges Stahltragwerk unter beiden Beobachtungsstegen.
  for(const [l,r] of [[-102,-71],[-51,-31]])for(const z of [-45.7,-42.3]){
   box((l+r)/2,5.62,z,r-l,.5,.37,eisen,6)
   for(let x=l+.2;x<r;x+=9.7){
    pfeiler('Stegbock',x,-.2,z,5.56,eisen,.35)
    bild('wire',x,.51,z,Math.min(r,x+9.4),5.37,z,.145,alu,'beam')
   }
  }
  break
 }
 case 7:{
  platte('Bergungsbucht',12,-167.5,-144,-71,-63,0x766f62,17)
  aufPlatten('Streckenposten|Bergungsbucht')
  // Das Treppenende ist schräg angeschnitten. Ein Absatz reicht von
  // seiner Stirn bis hinter den Wendepunkt, der Lauf bleibt ausgespart.
  platte('Bergungssteg',15,-131,-127,-83,-81,0x747975,7)
  for(const p of felder)if(p.name==='Bergungssteg')p.anschluss=N.Bergungssteg.i
  for(const [x,z,w,d] of [[-131,-82,.14,2],[-129.67,-83,2.66,.14]]){
   bau('Kanzelrand',x,14.84,z,w,1.24,d,stein,2,'concrete')
   box(x,16.12,z,w+.07,.094,d+.07,eisen,6)
  }
  for(const t of [.02,.24,.49,.72]){
   const x=-129+18*t,z=-81-15*t
   bau('Felsanker',x,6,z,.58,8.65,.58,0x696458,17,'concrete')
   box(x,14.66,z,3.42,.3,.47,eisen,6,0,Math.atan2(18,-15))
   bild('wire',x,11.34,z,x+.88,14.61,z+.68,.31,eisen,'beam')
  }
  rinne(-164,-68.65,-145,-66.69,12,.19)
  for(const x of [-163,-148])box(x,11.54,-67,1.42,.68,8.15,stein,2)
  break
 }
 case 8:{
  // Geschlossener Installationshof hinter den Stationsfenstern. Die
  // Revisionsseite liegt unter dem Boden des begehbaren Geschosses.
  bau('Schachtsohle',-24,6.76,-20.5,38,.32,11,stein,17,'concrete')
  bau('Schachtwand',-24,6.7,-15.16,38,9.6,.32,0x787f7d,17,'concrete')
  bau('Schachtwand',-42.84,6.7,-20.5,.32,9.6,10.7,0x787f7d,17,'concrete')
  bau('Schachtwand',-5.17,6.7,-16.48,.32,9.6,2.32,0x787f7d,17,'concrete')
  bau('Rückwand',-22.25,7,-26,5.5,7,.27,0x758781,17,'concrete')
  dach('Lichthof',-43,-5,-26,-15,7,9.25)
  for(let x=-40;x<=-6;x+=5.5){
   box(x,15.97,-20.5,.25,.54,11,eisen,6)
   box(x,15.61,-20.5,.22,.13,4.82,licht,12)
  }
  for(const h of [9.65,10.34,11.03]){
   box(-24,h,-15.66,37.6,.45,.44,h>11?rot:alu,6)
   for(let x=-40;x<-6;x+=5.5)box(x,h,-15.66,.16,.62,.63,eisen,6)
  }
  // Die Bürotrennwände schliessen an die Ausschnitte in roehren() an.
  // Beide Flurkreuze haben eine Decke bis an die Querwand.
  for(const [x,z,w,d] of [[-181,-69,6,6],[-181,-95,6,6],[-163,-95,6,6],
   [-32,-45,3.8,3.8],[-12,-45,3.8,3.8],[6,-45,3.8,3.8]]){
   platte('Flurkreuz',10,x-w/2,x+w/2,z-d/2,z+d/2,0x8c948d,17)
   box(x,14.55,z,w,.17,d,0x44545a,17)
   box(x,14.38,z,2.5,.13,.23,licht,12)
  }
  for(const [x,z,w,d] of [[-26,-43,9,.23],[-21.73,-40.55,.22,4.75],[-2.63,-42.96,13.6,.22]]){
   bau('Stationswand',x,10,z,w,4.9,d,0x798782,17,'concrete')
   box(x,11.37,z,w+.026,.33,d+.026,petrol,6)
  }
  for(const [x,name] of [[-32,'STATION'],[-12,'BEHANDLUNG']]){
   dach('Vorschleuse',x-1.34,x+1.34,-43.1,-38,10,3.2)
   for(const s of [-1,1])bau('Zarge',x+s*1.32,10,-40.55,.17,3.2,5.1,petrol,6)
   box(x,12.93,-43.06,2.51,.54,.12,petrol)
   schild(name,x,12.93,-43.13,2.38,.43,Math.PI,licht,petrol)
  }
  rinne(-196,-69,-181,-69,10,.19,gelb,0);rinne(-181,-69,-181,-107,10,.19,gelb,0)
  rinne(-181,-95,-163,-95,10,.16,putz,0)
  for(const [x,z,name] of [[-181,-103,'WAREN'],[-154,-99.8,'KANTINE']]){
   box(x,13.33,z,4.06,.68,.22,eisen,6)
   schild(name,x,13.33,z+.12,3.76,.56,0,licht,eisen)
  }
  for(const e of m.ways)if([N.Filterkammer,N.Rückkühler,N.Rohrschacht].includes(e.a)&&['stairs','walk'].includes(e.kind)){
   const {a,b}=e,dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)
   for(const s of [-.25,.13]){
    const p=(u,h)=>[a.x+u*dx+s*dz/l,a.y+u*(b.y-a.y)+h,a.z+u*dz-s*dx/l]
    bild('wire',...p(0,2.92),...p(1,2.92),.17,s>0?rot:alu,'beam')
    for(let u=4/l;u<1;u+=6/l)box(...p(u,2.91),.31,.34,.24,eisen,7,0,Math.atan2(dx,dz))
   }
  }
  break
 }
 case 9:{
  // Der Dorfbelag ist bereits an jeder Hauskante ausgespart.
  aufPlatten('Hinterhof|Wirtschaftshof|Skiausgabe|Skiverleih')
  aufPlatten('Hinterhof|Hofweg|Skischuhweg|Käsereigasse|Gästeeingang|Gasthaus|Stationsgasse|Stationsplatz|Talstation')
  aufPlatten('Skiverleih|Skikeller|Talstation')
  const schnee=0xe7ebef
  haus('Schopf',-143,0,8,8.75,4.96,10.1,holz,schnee)
  for(const [x,z,w,d] of [[-143,-8,20,1.25],[-137,26,1.4,13],[-101,51,1.3,11],[-56,36,16,1.2],[-34,36,9,1.2]]){
   bau('Schneebord',x,0,z,w,.58,d,schnee,21,'concrete')
   bild('ell',x,.5,z,w+.32,.73,d+.27,schnee,21)
  }
  for(const [x,z,X,Z] of [[-159,-7,-128,-7],[-129,-3,-129,9],[-124,44,-114,44],[-76,64,-54,43]]){
   rinne(x,z,X,Z,0,.24,0x7e8480,7)
  }
  for(const [x,z] of [[-87,16.6],[-60,16.7]]){
   bau('Skiständer',x,0,z,3.76,.89,.48,eisen,7)
   for(let j=0;j<7;j++)for(const s of [-1,1]){
    box(x-1.52+j*.506+.072*s,.98,z-.2,.13,1.96,.12,[rot,blau,gelb][j%3],6,-.14)
   }
  }
  for(let i=0;i<9;i++)rinne(-64+i*.88,11.4,-64+i*.88,14.6,0,.51,0x686c68,7)
  dach('Rettungszugang',433.9,438.1,-20,-9,136,3.36,rot)
  for(const x of [434.1,437.9])for(const z of [-19.72,-14.5,-9.25])pfeiler('Schneefang',x,136,z,3.36,holz,.21)
  dach('Trockenlaube',423.5,428,-28.1,-23.9,136,3.48,holz)
  dach('Betriebslaube',406,412.5,-26.8,-21.8,136,3.48,holz)
  for(const x of [537,546,555,564,573]){
   box(x,143.41,-10,.56,.74,34.83,eisen,6)
   for(const z of [-25,5])pfeiler('Deckstütze',x,132,z,11.11,eisen,.62)
  }
  for(const z of [-25,-18,-11,-4,5])box(555,143.06,z,40.62,.42,.46,alu,6)
  break
 }
 case 12:{
  // Geräteraum und Ladehof liegen hinter der Saalwand. Die Gästetreppe
  // und der Aufgang am Seitenausgang bleiben baulich unabhängig.
  platte('Kabeltrasse',12,71.5,131,46.75,53.25,0x777b76,17)
  platte('Ladehof Medienhaus',12,131,154,42,88,0x676e70,17)
  platte('Seitenausgang',12,154,169.5,75,87,0x807d73,17)
  aufPlatten('Schaltraum|Kabeltrasse|Bühnentor|Ladehof Medienhaus|Antritt Technik|Seitenausgang')
  dach('Bühnengang',71.5,131,46.75,53.25,12,4.68)
  for(const z of [46.89,53.11])for(const [l,r] of [[71.5,87],[90.5,112],[115.5,131]]){
   bau('Technikwand',(l+r)/2,12,z,r-l,4.68,.24,0x86877e,17,'concrete')
   box((l+r)/2,13.26,z,r-l,.21,.29,petrol)
   box((l+r)/2,12.29,z,r-l,.58,.31,eisen,6)
  }
  for(const x of [88.75,113.75])for(const j of [-1,1]){
   const z=50+j*3.25
   platte('Kabeltrasse',12,x-1.75,x+1.75,Math.min(z,z+j*2.4),Math.max(z,z+j*2.4),0x777b76,17)
   bau('Wartungsschrank',x,12,z+j*2.37,3.45,4.56,.19,petrol)
   for(const s of [-1,1])bau('Leibung',x+s*1.74,12,z+j*1.18,.15,4.61,2.4,stein,17,'concrete')
   box(x,16.68,z+j*1.18,3.8,.28,2.48,eisen,6)
   for(const s of [-1,1])box(x+s*.72,13.26,z+j*2.24,1.27,2.52,.11,alu,6)
  }
  for(const z of [47.45,47.86,48.27])box(101.25,15.93,z,59.5,.25,.23,z<48?eisen:rot,6)
  for(let x=75;x<130;x+=6){
   box(x,16.48,50,.35,.37,6.47,eisen,6)
   box(x,16.22,50.55,.24,.11,2.64,licht,12)
  }
  haus('Kulissenlager',153.5,12,56,9.5,8.62,27,0x9e8b75,eisen)
  for(const x of [131.5,146.5])pfeiler('Lasttor',x,12,68,6.13,petrol,.58)
  box(139,18.18,68,15.75,.83,.75,petrol,6)
  for(const j of [-1,1])schild('BÜHNE   /   ANLIEFERUNG',139,18.18,68+.392*j,7.7,.68,j<0?Math.PI:0,licht,petrol)
  bogen([[132,50],[139,50],[139,72],[143,79],[165,83]],12,.19,gelb)
  rinne(147,43,147,72,12,.38)
  // Vom Stadttor bis zur ersten Laube und im gedeckten Zwischenjoch.
  platte('Läuferbrunnen',12,-120.5,-115.5,133,151,0xaa9b86,22)
  for(const x of [-173,-164,-155,-146,-137,-128]){
   box(x,15.16,133.16,.28,5.93,.22,stein,2)
   box(x,14.18,133.29,5.4,2.64,.17,0x495960,6)
   for(const v of [-2.76,0,2.76])box(x+v,14.18,133.42,.13,2.91,.19,holz,19)
   box(x,15.8,133.59,6.07,.22,1.08,rot,19)
   box(x,15.56,133.87,3.34,.1,.17,licht,12)
  }
  break
 }
 }
}
export function ortsbild(k,m){
 for(const [art,werte] of m.ortsdetails||[])k[art](...werte)
}
