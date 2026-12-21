// Entwurfsangaben in lokalen Metern. Pro Ebene geordnet nach öffentlichem
// Zugang, Personal, Materialfluss und Licht. Die Verbindungen werden jeweils
// auf dem gemessenen Raster gesucht. Die rote und blaue Spur sind Spielfahrten.
import {sonderwege} from './sonderwege.js'
import {schichtwege} from './schichtwege.js'
export const nutzung={
 ...sonderwege,
 ...schichtwege,
 druck:{
  0:[
   ['Besuch','Kiosk – Werksloge – Annahme',[[17,75],[17,64],[14,52],[22,34]]],
   ['Rollenlieferung','Rangierhof – Rolltor – Lager – Anlieferung',[[29,90],[25,86],[13,89],[9,86]]],
   ['Versand','Falzwerk – Garderobe – Werkstatt – Tour 17',[[89,54],[102,52],[110,44],[102,63],[84,64]]],
   ['Licht','Hofportale, Oberlicht am Lager und Glasfront am Versand',[[12,87],[27,84],[78,66]]]
  ],
  1:[
   ['Annahme','Rollenwagen – Ladekante',[[28,27],[29,28],[32,28]]],
   ['Magaziner','Papierballen – Übergabe',[[32,29],[31,27]]],
   ['Rollentransport','Rampe – Ladekante',[[28.5,29],[32,29]]],
   ['Licht','Hallenfenster über der Laderampe',[[28,26],[33,26]]]
  ],
  5:[
   ['Redaktion','Maschinensteg – Glasübergang – Redaktion',[[33,18],[61,18],[70,18],[78,15]]],
   ['Labor','Fotolabor – Materialschleuse – Plattenkammer',[[90,25],[97,26],[104,26],[108,20],[98,18]]],
   ['Versand','Osttreppe – Personalgang – Ted',[[94,44],[89,42],[79,38],[66,38]]],
   ['Licht','Glassteg, Nordlicht im Labor und Lichtband der Plattenkammer',[[58,16],[101,15],[114,23]]]
  ]
 },
 port:{
  0:[
   ['Fahrer','Waage – Zollschalter – Ausgang zum Kai',[[12,93],[22,74],[30,72]]],
   ['Kranmann','Zollbüro – Geräteschuppen – Zugang zum Steg',[[8,65],[32,65],[32,51]]],
   ['Lastwagen','Gedeckte Waage – Standplatz – Ladebucht',[[17,96],[33,91],[48,86],[48,76]]],
   ['Licht','Offene Südseite der Halle und freier Kai',[[21,89],[47,80]]]
  ],
  5:[
   ['Besuch','Nordsteg – Aussicht über das Deck',[[48,26],[48,41],[72,42]]],
   ['Kranmann','Gerätesteg – Ausleger – Pult',[[32,48],[47,48],[49,55]]],
   ['Maschinist','Maschinenaufgang – Brücke – Aufgang Süd',[[74.5,45],[55,43],[55,55]]],
   ['Licht','Offene Stirnseite und Seitenglas am Ausleger',[[45,53],[49,56.9]]]
  ]
 },
 hotel:{
  0:[
   ['Hotelgast','Windfang – Réception – Glaslift – Fensterplatz',[[24,3],[17,16.8],[23,29],[26,36]]],
   ['Gepäckträger','Gepäckraum – Empfang – Lift',[[7,9],[10,14],[20,19],[24,29]]],
   ['Frühstück','Lieferhof – Küche – Spüle – Terrasse',[[50,4],[45,12],[45,23],[41,45]]],
   ['Licht','Windfang und Südfront zum See',[[24,10],[13,40],[32,40],[50,40]]]
  ],
  5:[
   ['Hotelgast','Glaslift – Korridor – Zimmer 107 – Schreibtisch',[[24,28],[21,30.5],[21,33],[20,38]]],
   ['Zimmerservice','Wäsche – Wagen – Zimmer 106',[[14,26],[14,30.5],[13,33],[14,37]]],
   ['Technik','Office – Haustechnik – Ostgang',[[34,26],[29,26],[39,30.5],[42,39]]],
   ['Licht','Glaslift, Balkontür und Fenster der Seezimmer',[[24,28],[14,39.7],[20,39.7],[25,39.7],[33,39.7]]]
  ],
  10:[
   ['Hotelgast','Osttreppe – Aussicht auf den See',[[39,29],[35,38]]],
   ['Gärtner','Westtreppe – Pflanztröge – Empfänger',[[6.5,27],[16,26],[9,13],[7,6]]],
   ['Technik','Osttreppe – Antennenleitung – Empfänger',[[39,29],[31,22],[21,9],[7,6]]],
   ['Licht','Dachterrasse mit Ausblick zum Wasser',[[13,39],[44,39]]]
  ]
 },
}

// Nur zur Orientierung auf dem Papier. Diese Suche benutzt den vereinten
// Standbereich einer Etage. Die Spieltests bewegen sich mit der Engine.
export function stationsweg(plan,ebene,ziele){
 const s=plan.masche,w=Math.ceil(plan.width/s),n=w*Math.ceil(plan.depth/s)
 const aus=new Int32Array(n).fill(-2)
 const {zeilen}=ebene
 for(let i=0;i<zeilen.length;i+=3){
  const k=zeilen[i]+zeilen[i+1]*w
  aus.fill(-1,k,k+zeilen[i+2])
 }
 const position=i=>[(i%w+.5)*s,(((i/w)|0)+.5)*s]
 const punkte=ziele.map(([x,z])=>{
  let best=-1,d=2.5
  for(let a=Math.max(0,Math.floor((x-2.5)/s));a<w&&a*s<x+2.5;a++)
   for(let b=Math.max(0,Math.floor((z-2.5)/s));b*w<n&&b*s<z+2.5;b++){
    const i=a+b*w
    if(aus[i]!==-1)continue
    const [u,v]=position(i),dl=Math.hypot(u-x,v-z)
    if(dl<d){best=i;d=dl}
   }
  return best
 })
 const weg=[]
 for(let i=1;i<punkte.length;i++){
  const start=punkte[i-1],ziel=punkte[i]
  if(start<0||ziel<0)return []
  const von=aus.slice(),liste=new Int32Array(n)
  let a=0,b=0
  liste[b++]=start;von[start]=start
  while(a<b&&von[ziel]<0){
   const k=liste[a++]
   for(const j of [k+1,k-1,k+w,k-w]){
    if(von[j]!==-1||Math.abs(k%w-j%w)>1)continue
    liste[b++]=j;von[j]=k
   }
  }
  if(von[ziel]<0)return []
  const stück=[]
  for(let j=ziel;j!==start;j=von[j])stück.push(position(j))
  weg.push(position(start),...stück.reverse())
 }
 return weg
}
