// Vier feste Orte je Karten-ID. Die Ausrichtung zählt Vierteldrehungen
// ab +Z. Der Boden kommt aus der Etage des benannten Raums.
const plaetze=[null,
 ['ZÜRICH  •  TRAM 4','MORGENROT   04.47',0xbd3942,
  ['EG · Briefkästen',-4.275,20.086,1],['Drucksaal',225,263.575,2],['Waschküche',-17.925,18.95,1],['Tramhalt',7.26,172,1]],
 ['ZRH  •  B14','BOARDING  →',0x3484ad,
  ['Abflughalle',-119.882,-80.575,0],['Werkstatt',48.75,22.075,2],['Sortierband',35.825,3.625,3],['Vorfeld',225,87.26,0]],
 ['RASTSTÄTTE','SERVICE  24 h',0x2c936b,
  ['Gastraum',2742,12.325,2],['Servicehalle',2836.184,0.425,0],['Werkhof',3000,-13.24,0],['Parkfelder',2726.26,0,1]],
 ['MEGGEN  •  SEE','NACHTDIENST',0xc18c53,
  ['Entrée',11.575,2.5,3],['Haustechnik',18.575,2.309,3],['Doppelgarage',6.629,5.425,0],['Waldtor',-56,-45.24,0]],
 ['KORNMARKT','LUZERN  •  REUSS',0x4e91a2,
  ['Alte Markthalle',-30.133,-172.075,0],['Seehangar',186,134.575,2],['Kühlraum',-27.575,-187,1],['Kornmarkt',-100,-109.24,0]],
 ['SEEFLUG  06','PISTE  →  SEE',0xd35537,
  ['Flughalle',-125.575,0,1],['Segelmacherei',3023.633,18.925,0],['Werkbank',2955,7.925,0],['Kaimauer',2783,23.76,0]],
 ['SCHÖLLENEN','ACHTUNG  •  WIND',0xe18e29,
  ['Festungstor',422.74,-135,3],['Werkbude',0.425,16.875,1],['Materiallager',-1.575,10.625,1],['Steinbrücke',124,10.135,0]],
 ['RÉDUIT','SCHLEUSE   B',0x617961,
  ['Kantine',-142,-129.075,0],['Maschinensaal',24,9.925,0],['Pumpenraum',2,9.925,0],['Bergportal',237,16.26,0]],
 ['OBERALP','BERGBAHN  ↑',0xc03942,
  ['Empfang',483.118,-4.325,0],['Talstation',-40.992,2.425,0],['Betriebsraum',402,-19.925,2],['Dorfplatz',-164,46.76,0]],
 ['SCHATTENRIED','HANGAR  NORD',0xe4ae41,
  ['Nordhalle',104,12.075,2],['Westhangar',-130.934,-3.925,2],['Prüfplatz',-11.575,-3,1],['Rollweg',-67,44.76,0]],
 ['THUN  •  PZ 17','PRÜFSTAND',0x7b8c43,
  ['Personalgang',33,5.425,0],['Montage',18.425,41,1],['Prüfstand',61,14.575,2],['Messstrecke',173,8.76,0]],
 ['BERN  •  STUDIO','AUF SENDUNG',0xb7393c,
  ['Publikumsfoyer',95,27.075,2],['Setzerei',-206,71.425,0],['Schaltraum',52.925,50,1],['Dachterrasse',167,0.76,0]],
 ['WERKSBAHN','SONNRAIN   08',0x35758d,
  ['Werkzeugausgabe',-73.075,92,1],['Wartungsraum',-33,39.575,2],['Pumpenraum',-16.246,53.425,0],['Lieferhof',-63.74,108.515,1]],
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
