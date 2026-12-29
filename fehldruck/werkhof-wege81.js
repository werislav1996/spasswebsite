import {hqAufstieg,hqHoehe,unterquerung} from './werkhof-haus82.js'
// Werkhof West, Bodengruppen. Der Treffpunkt vor jeder Tür liegt
// ausserhalb der Sperre. Die letzte Etappe liegt bereits im Gebäude.
const nord=[[0,-3],[0,4]],west=[[-12,7],[-6,7]],ost=[[12,7],[6,7]]
const rangier=[[-4,-97],[-4,-67]],spedition=[[-46,98],[-45,68]]
const westTor=[[-124,-16],[-100,-16],[-79,-16]]
const ostTor=[[124,-16],[100,-16],[79,-16]]

export const routen={
 Nord:[
  [...rangier,[-4,-40],[-4,-25],[-4,-10],...nord],
  [...rangier,[12,-48],[16,-39],[16,-30],[12,-24],[15,-7],...ost],
  // Zwischen den Frachtreihen zum Salzlager, dann um die Halle.
  [...rangier,[-21,-62],[-19,-47],[-16,-34],[-13,-17],...west],
  [...rangier,[23,-57],[23,-34],[21,-18],[11,-12],[9,-6],...nord]
 ],
 West:[
  [...westTor,[-56,-16],[-34,-16],[-14,-16],[-10,-7],...nord],
  // Das Seitentor führt zwischen die beiden Wartungsbuchten.
  [...westTor,[-56,-16],[-48,-8],[-44,1],[-26,1],[-19,5],...west],
  [[-124,18],[-100,18],[-79,18],[-48,18],[-28,18],[-12,18],...west],
  [[-124,18],[-100,18],[-79,18],[-54,18],[-33,18],[-11,18],[11,18],...ost]
 ],
 Ost:[
  [...ostTor,[57,-16],[33,-16],[14,-16],[14,-6],...ost],
  [[124,20],[100,20],[79,20],[55,20],[32,20],[12,18],...ost],
  // Über das offene Trafofeld und im Rücken der Lagerhalle.
  [...ostTor,[67,-22],[47,-22],[33,-28],[20,-25],[12,-12],[8,-5],...nord],
  [[124,20],[100,20],[79,20],[54,20],[31,19],[11,18],[-12,18],...west]
 ],
 Süd:[
  [...spedition,[-45,42],[-45,19],[-29,18],[-12,18],...west],
  // Gedeckter Versorgungsgang, quer durch die Waschstrasse zur Osttür.
  [...spedition,[-41,40],[-23,40],[-8,40],[0,34],[0,22],[12,18],...ost],
  // Nordarm des Wartungstunnels.
  [...spedition,[-41,40],[-32,40],[-32,23],[-22,18],[-12,18],...west],
  [...spedition,[-24,59],[0,52],[18,40],[20,22],[13,16],...ost]
 ]
}

// Nach einem Durchbruch kann der nächste Trupp an der Abzweigung die
// Innenräume nutzen. Die Tür bleibt bis zum tatsächlichen Bruch tabu.
const lager=[[43,6],[33,6],[27,7],[19,7],...ost]
const durchfahrt=x=>[[-50,57],[x,57],[x,47],[x,40],[-58,34],[-46,34],[-45,20],[-29,18],[-12,18],...west]
const links=durchfahrt(-59.5),rechts=durchfahrt(-56.5)
// Während des Stromausfalls weicht die zweite östliche Angriffsgruppe
// an der Trafogasse in den tiefliegenden Kabelkanal aus.
const kabelgang=[[71,-16],[71,-43.5],...unterquerung,[53,15],[32,20],[12,18],...ost]
export function durchbruch(s,e){
 if(e.front==='Ost'&&e.weg===2&&e.etappe===2&&s.hof.plan.spezial==='Stromausfall')return kabelgang
 if(e.front==='Ost'&&e.weg===1&&e.etappe===3&&s.damage['hof-lager']?.level===1)return lager
 if(e.front==='Süd'&&e.weg===0&&e.etappe===1){
  if(s.damage['hof-spedition-links']?.level===1)return links
  if(s.damage['hof-spedition-rechts']?.level===1)return rechts
 }
}

// Die Sperren stehen an den Türen. Ein Trupp, der noch davor ist,
// kann nördlich oder südlich um das Haus bis zur nächsten Tür laufen.
const flanken={
 Nord:{West:[[-11,-2],...west],Ost:[[11,-2],...ost]},
 West:{Nord:[[-11,-2],...nord],Ost:[[-12,17],[12,17],...ost]},
 Ost:{Nord:[[11,-2],...nord],West:[[12,17],[-12,17],...west]}
}
export function umgehen(s,e,weg){
 const posten=s.hof.versorgung.posten
 const x=weg.at(-1)[0],von=!x?'Nord':x<0?'West':'Ost'
 if(!posten[von].halt)return
 const auswahl=Object.keys(flanken[von]).filter(k=>!posten[k].halt)
 if(!auswahl.length)return // Sind alle Eingänge gesperrt, die eigene Sperre angreifen.
 const nach=auswahl[e.generation%auswahl.length]
 return flanken[von][nach]
}

// Auch die Karte liest den aktuellen Zustand. Routenarrays selbst
// bleiben unverändert, selbst wenn ein zweiter Einsatz parallel läuft.
export function vorschau(s,front,weg){
 const folge=routen[front][weg]
 for(let etappe=0;etappe<folge.length-2;etappe++){
  const ab=durchbruch(s,{front,weg,etappe})
  if(ab)return [...folge.slice(0,etappe+1),...ab]
 }
 return folge
}

// Die Aussenrouten enden im Haus oder auf einem der vier Dächer.
// Im Haus teilen sich die Gruppen auf die beiden Treppen auf. Der
// Weg zum Kern beginnt erst auf dem letzten Podest, nie senkrecht
// darunter. Das vermeidet eine Stockwerkssuche in jedem KI-Schritt.
export function hausroute(e,weg){
 const anschluss=[],eingang=weg.at(-1)[0]
 const seite=e.dach?(e.front==='Nord'||e.front==='West'?-1:1):Math.sign(eingang)||(e.generation%2?-1:1)
 const treppe=hqAufstieg(e.dach?-seite:seite).slice(e.dach?2:0)
 const [,podest,y]=treppe[0]
 if(!e.dach)anschluss.push([eingang,podest,y])
 else if(e.front==='West'||e.front==='Ost'){
  // Die äusseren Laufstege der Halle und des Lagers münden an
  // gegenüberliegenden Seiten im 1. Stock.
  anschluss.push([eingang,7,weg.at(-1)[2]],[seite*6,7,y],[seite*6,podest,y])
 }
 const z=treppe.at(-1)[1],vonNord=z<7
 // Verteilt die Saboteure auf der Breite des Mittelgangs vor dem Kern.
 const x=((e.platz??0)-2)*.56
 const route=[...anschluss,...treppe,[x,z,hqHoehe],[x,vonNord?6.32:9.68,hqHoehe]]
 return {route,treppe:anschluss.length}
}
