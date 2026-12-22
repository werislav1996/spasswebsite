// Alte Schlüssel und Rangfolge bleiben im Fundplan. Die Koordinaten bezeichnen
// die Mitte der Auflage in der gemeinsamen Welt, die Seite ihre Rückwand.
const plaetze=[
 ['Wetterhütte/hp',-220.28,-137.78,'N','verbandsfach'],
 ['Westhangar/hp',-149.7,-49.78,'N','verbandsfach'],
 ['Westhangar/armor',-143.3,-49.78,'N','bank'],
 ['Westhangar/ammo',-124,-45,'N','transport'],
 ['Werkbucht/hp',-80.4,-36.78,'N','waschplatz'],
 ['Werkbucht/armor',-77.8,-36.78,'N','spind'],
 ['Werkbucht/ammo',-54,-36.78,'N','ausgabe'],
 ['Leiterhaus/ammo',-8.22,-15.28,'N','bank'],
 ['Spinde/armor',8.58,-13.78,'N','spind'],
 ['Spinde/ammo',9.92,-13.78,'N','spind'],
 ['Ruheraum/hp',-.72,-13.7,'E','garderobe'],
 ['Waschraum/hp',4.66,-15.28,'N','verbandsfach'],
 ['Verbindungsgang/hp',4.92,-6.72,'S','verbandsfach'],
 ['Tankhof/armor',-121,91,'N','spind'],
 ['Tankhof/ammo',-125,91,'N','transport'],
 ['Hofbus/armor',-87,109,'S','spind'],
 ['Begleitgarage/armor',95,178,'N','spind'],
 ['Begleitgarage/ammo',91,178,'N','ausgabe'],
 ['Nordhalle/hp',98,11.78,'S','packtisch'],
 ['Nordhalle/armor',103,11.78,'S','spind'],
 ['Nordhalle/ammo',109,11.78,'S','rollwagen']
]

const formen={
 // Breite, Oberkante, Höhe der Rückwand, Lack
 verbandsfach:[1.08,.94,1.76,0x197466],waschplatz:[1.27,.94,1.76,0x197466],
 bank:[1.74,.57,.93,0x936240],transport:[1.22,.54,1.24,0x556340],
 spind:[1.22,.75,2.02,0x385968],ausgabe:[1.42,.87,1.23,0x596668],
 garderobe:[1.27,.39,1.87,0x875938],packtisch:[2.28,.91,1.11,0x995c3b],
 rollwagen:[1.19,.68,1.31,0x315a66]
}

export function schattenriedAblagen(m){
 geraetefach(m,'Westhangar',-159,-49.5,1,1.84,.62)
 geraetefach(m,'Prüfplatz',-7.95,-.85,-1,1.38,.88)
 const funde=m.schattenriedFunde=Object.create(null)
 m.podeste??=[]
 for(const [key,x,z,seite,traeger] of plaetze){
  const raum=key.split('/')[0],{y:boden,phase}=m.nodes[raum]
  const [breite,hoch,wand,lack]=formen[traeger],y=boden+hoch
  const winkel=-'NESW'.indexOf(seite)*Math.PI/2
  const c=Math.round(Math.cos(winkel)),s=Math.round(Math.sin(winkel))
  const id=m.id+'/'+key,stahl=0x818f92,dunkel=0x202d35,hell=0xe4e7db
  funde[key]={x,y,z,boden,traeger,winkel}
  // Derselbe Deckkörper trägt Modell, Schussprüfung und begehbare Oberkante.
  // Das Möbel wird vor dem Stellplan gebaut, damit dieser seine Nische freihält.
  m.podeste.push({name:raum,phase,x,y,z,w:s?.9:breite,d:s?breite:.9,mat:'metal'})
  function teil(u,h,v,w,H,d,farbe,stil=6){
   const b={id,room:raum,kind:'sbau',bau:true,mat:stil===19?'wood':'metal',
    x:x+c*u+s*v,y:boden+h,z:z+c*v-s*u,w:s?d:w,h:H,d:s?w:d,farbe,stil}
   m.solids.push(b)
   return b
  }
  const fach=traeger==='verbandsfach'||traeger==='waschplatz'
  const wagen=traeger==='rollwagen',spind=traeger==='spind',kiste=traeger==='transport'
  const holz=traeger==='bank'||traeger==='packtisch'||traeger==='garderobe'
  const ab=wagen?.17:0
  teil(0,(ab+wand)/2,-.49,breite,wand-ab,.08,lack,holz?19:6)
  // Rückwand und Seitenteile sind massiv. Die offene Vorderseite liegt bei +v.
  if(spind||fach||kiste){
   for(const i of [-1,1])teil(i*(breite/2-.032),wand/2,0,.064,wand,kiste?.43:.9,lack)
   if(fach){
    teil(0,1.49,-.437,.36,.087,.025,hell,12)
    teil(0,1.49,-.436,.087,.36,.026,hell,12)
   }
   if(spind){
    for(const i of [-1,1]){
     teil(i*(breite/2-.029),1.03,.68,.058,1.94,.46,0x517687)
     for(const h of [1.57,1.65,1.73])teil(i*(breite/2-.067),h,.68,.022,.034,.29,dunkel)
    }
   }
  }
  // Der Bodenindex zeichnet die 23 cm starke Auflage bereits selbst.
  // stand() überspringt Bodenflächen. Der deckungsgleiche feste Querschnitt
  // sperrt auch seitliche Annäherungen, ohne die Platte doppelt zu zeichnen.
  teil(0,hoch-.115,0,breite,.23,.9,lack).modell=true
  const sockel=hoch-.23
  if(spind||kiste||wagen){
   teil(0,(ab+sockel)/2,0,breite-.14,sockel-ab,.87,lack)
   teil(0,sockel-.09,.45,.38,.057,.039,wagen?0xf2b84e:stahl)
   if(wagen)for(const i of [-1,1])for(const j of [-1,1])
    teil(i*.43,.085,j*.32,.14,.17,.2,dunkel)
  }else{
   for(const i of [-1,1])teil(i*(breite/2-.11),sockel/2,0,.093,sockel,.81,holz?dunkel:stahl)
   if(holz)teil(0,hoch-.12,.461,breite,.21,.022,lack,19)
  }
  // Die Bank endet mit zwei hohen Armlehnen. Sonst kann der Spieler beim
  // schrägen Sprung vor der Sitzkante landen und zwischen Bank und Wand klemmen.
  if(traeger==='bank')for(const i of [-1,1]){
   teil(i*(breite/2-.04),.75,.449,.08,.36,.092,dunkel)
   teil(i*(breite/2-.04),.95,.027,.08,.064,.956,lack,19)
  }
  if(traeger==='waschplatz'){
   teil(-.92,.828,0,.55,.15,.64,hell)
   teil(-.92,.84,-.29,.056,.52,.056,stahl)
   teil(-.92,1.1,-.19,.056,.056,.24,stahl)
  }
  if(traeger==='garderobe')for(const i of [-1,0,1])teil(.39*i,1.66,-.41,.041,.082,.08,stahl)
 }
}

// Leere Geräteeinsätze. Das Inventar erlaubt in swiss10 gegenwärtig keine
// ortsfesten Fundwaffen. Keine Attrappe und kein zusätzlicher Spielzustand.
function geraetefach(m,raum,x,z,vorne,w,h){
 const boden=m.nodes[raum].y,schrank=raum==='Prüfplatz'
 const id=m.id+'/'+raum+'/fach',lack=0x395e68,stahl=0x849097,schaum=0x242b2d
 function teil(u,y,v,b,H,d,farbe){
  m.solids.push({id,room:raum,kind:'sbau',bau:true,mat:'metal',farbe,stil:6,
   x:x+u,y:boden+y,z:z+vorne*v,w:b,h:H,d})
 }
 const hoch=schrank?1.92:1.42
 teil(0,hoch/2,-.58,w,hoch,.075,lack)
 for(const i of [-1,1]){
  teil(i*(w/2-.035),hoch/2,-.19,.07,hoch,.72,lack)
  teil(i*(w/2-.115),h+.02,.07,.045,.085,.81,stahl)
 }
 teil(0,hoch,-.18,w,.09,.83,stahl)
 teil(0,h-.07,0,w-.14,.1,.94,lack)
 teil(0,h-.01,0,w-.21,.02,.75,schaum)
 teil(0,h,.47,w-.14,.12,.04,stahl)
 teil(0,h-.01,.51,.34,.048,.055,schaum)
 if(schrank){
  teil(0,.35,-.18,w-.14,.7,.73,lack)
  teil(-w/2+.024,.99,.48,.048,1.82,.63,0x497886)
 }else{
  teil(0,h+.34,-.41,w-.18,.74,.045,stahl)
  teil(0,h+.34,-.38,w-.24,.66,.018,schaum)
  teil(0,hoch+.067,-.17,w-.31,.044,.57,schaum)
 }
}
