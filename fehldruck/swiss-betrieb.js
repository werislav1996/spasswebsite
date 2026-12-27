// Vier feste Orte je Karten-ID. Die Ausrichtung zählt Vierteldrehungen
// ab +Z. Der Boden kommt aus der Etage des benannten Raums.
const plaetze=[null,
 ['ZÜRICH  •  TRAM 4','MORGENROT   04.47',0xbd3942,
  ['EG · Briefkästen',-0.425,17.435,3],['Drucksaal',225,263.575,2],['Waschküche',-17.925,18.95,1],['Tramhalt',7.26,172,1]],
 ['ZRH  •  B14','BOARDING  →',0x3484ad,
  ['Abflughalle',-119.882,-80.575,0],['Werkstatt',48.75,22.075,2],['Sortierband',35.825,1.961,3],['Vorfeld',225,87.26,0]],
 ['RASTSTÄTTE','SERVICE  24 h',0x2c936b,
  ['Gastraum',2742,12.325,2],['Servicehalle',2836.184,0.425,0],['Werkhof',3000,-13.24,0],['Parkfelder',2726.26,0,1]],
 ['MEGGEN  •  SEE','NACHTDIENST',0xc18c53,
  ['Entrée',6.425,2.5,1],['Haustechnik',18.575,2.309,3],['Doppelgarage',11.575,11.633,3],['Waldtor',-56,-45.24,0]],
 ['KORNMARKT','LUZERN  •  REUSS',0x4e91a2,
  ['Alte Markthalle',-30.133,-172.075,0],['Seehangar',186,134.575,2],['Kühlraum',-27.575,-187,1],['Kornmarkt',-100,-109.24,0]],
 ['SEEFLUG  06','PISTE  →  SEE',0xd35537,
  ['Flughalle',-125.575,0,1],['Segelmacherei',3023.633,18.925,0],['Werkbank',2960.273,22.075,2],['Kaimauer',2783,23.76,0]],
 ['SCHÖLLENEN','ACHTUNG  •  WIND',0xe18e29,
  ['Festungstor',422.74,-135,3],['Werkbude',4,19.575,2],['Materiallager',-1.575,10.625,1],['Steinbrücke',124,10.135,0]],
 ['RÉDUIT','SCHLEUSE   B',0x617961,
  ['Kantine',-161.075,-113.309,1],['Maschinensaal',10.425,15.75,1],['Pumpenraum',-5.575,15.75,1],['Bergportal',237,16.26,0]],
 ['OBERALP','BERGBAHN  ↑',0xc03942,
  ['Empfang',480.353,-4.325,0],['Talstation',-40.992,2.425,0],['Betriebsraum',405.575,-21.735,3],['Dorfplatz',-164,46.76,0]],
 ['SCHATTENRIED','HANGAR  NORD',0xe4ae41,
  ['Nordhalle',104,12.075,2],['Westhangar',-130.934,-3.925,2],['Prüfplatz',-11.575,-4.776,1],['Rollweg',-67,44.76,0]],
 ['THUN  •  PZ 17','PRÜFSTAND',0x7b8c43,
  ['Personalgang',41.015,5.425,0],['Montage',18.425,42.758,1],['Prüfstand',71.575,6,3],['Messstrecke',173,8.76,0]],
 ['BERN  •  STUDIO','AUF SENDUNG',0xb7393c,
  ['Publikumsfoyer',95,27.075,2],['Setzerei',-206,71.425,0],['Schaltraum',52.925,50,1],['Dachterrasse',167,0.76,0]],
 ['WERKSBAHN','SONNRAIN   08',0x35758d,
  ['Werkzeugausgabe',-62.925,90.485,3],['Wartungsraum',-28.425,38.015,3],['Pumpenraum',-15.492,62.575,2],['Lieferhof',-63.74,108.515,1]],
]
// Anzeige, Abluft, Druckleitung und beleuchteter Windmast. Die Köpfe
// hängen über dem Laufraum, haben aber einen eigenen Trefferkörper.
const bauart=[
 ['anzeige','schirm',1.84,.83,.22],
 ['luefter','schirm',1.04,1.04,.24],
 ['druck','steamLine',.81,.85,.32],
 ['mast','lamp',.42,.47,.42]
]
const ladegut=new Set(['regal','palette','kiste','kulisse','skistand','brett'])
export function betriebsorte(m){
 const [titel,wechsel,farbe,...orte]=plaetze[m.n]
 m.anlagen=orte.map(([raum,x,z,seite],i)=>{
  const [art,kind,w,h,d]=bauart[i],r=m.rooms.find(q=>q.name===raum)
  const boden=r.y,y=boden+(art==='mast'?2.83:2.37)
  const winkel=seite*Math.PI/2
  const b={x,y,z,w:seite%2?d:w,h,d:seite%2?w:d,art,kind,raum,boden,winkel,
   nx:Math.sin(winkel),nz:Math.cos(winkel),farbe,titel,wechsel,
   aufhaengung:m.n===4&&art==='anzeige'?boden+r.h-y:0,
   mat:kind==='lamp'?'glass':'metal',nurStrahl:true,damageId:'anlage-'+m.n+'-'+art}
  m.breakables.push(b)
  return b
 })
 // Nur frei stehende Ladung, keine Träger der nummerierten Waffenfunde
 // und kein bewegliches Versteck im Zürcher Schlafzimmer.
 for(const b of m.props){
  if(!ladegut.has(b.type)||b.bauteile||b.dynamic||b.protectedBy||
    m.n===1&&b.room==='Schlafraum'||!m.solids.includes(b))continue
  b.bruchgut=true
  b.damageId=['inventar',b.type,b.x,b.y,b.z].join('/')
  m.breakables.push(b)
 }
}

// Anzeige und Relais teilen einen Takt. Bei Alarm bleibt die Warnung stehen.
export function anzeige(n,t,alarm){
 const schritt=t/(5.1+(n%5)*.48)+n*.17
 return {schritt:Math.floor(schritt),alarm:alarm>=2,seite:alarm>=2?2:Math.floor(schritt)%2}
}
