import {trassen88} from './werkhof-stadt88.js'
import {hqAufstieg,hqHoehe,unterquerung} from './werkhof-haus82.js'
// Werkhof West, Bodengruppen. Der Treffpunkt vor jeder Tür liegt
// ausserhalb der Sperre. Die letzte Etappe liegt bereits im Gebäude.
const nord=[[0,-3],[0,4]],west=[[-12,7],[-6,7]],ost=[[12,7],[6,7]]
const rangier=[[-4,-132],[-4,-67]],spedition=[[-46,133],[-45,68]]
const westTor=[[-164,-16],[-100,-16],[-79,-16]]
const ostTor=[[164,-16],[100,-16],[79,-16]]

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
  [[-164,18],[-100,18],[-79,18],[-48,18],[-28,18],[-12,18],...west],
  [[-164,18],[-100,18],[-79,18],[-54,18],[-33,18],[-11,18],[11,18],...ost]
 ],
 Ost:[
  [...ostTor,[57,-16],[33,-16],[14,-16],[14,-6],...ost],
  [[164,20],[100,20],[79,20],[55,20],[32,20],[12,18],...ost],
  // Über das offene Trafofeld und im Rücken der Lagerhalle.
  [...ostTor,[67,-22],[47,-22],[33,-28],[20,-25],[12,-12],[8,-5],...nord],
  [[164,20],[100,20],[79,20],[54,20],[31,19],[11,18],[-12,18],...west]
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
// An der letzten freien Kreuzung um ein eingebrochenes Deck herum.
// Die alte Route wird nicht verändert, damit Reparaturen sofort wirken.
function umleitung88(s,e){
 const i=['Nord','West','Ost','Süd'].indexOf(e.front),t=trassen88[i]
 if(!t||!s.damage[t.damageId]?.level)return
 const rest=routen[e.front][e.weg]
 const x=t.x+t.dx,z=t.z+t.dz
 if(i===0&&!e.weg&&e.etappe===1)return [[x,z-5],[x,z+5],...rest.slice(3)]
 if(i===1&&e.weg<2&&e.etappe===2)return [[x-5,z],[x+5,z],...rest.slice(4)]
 if(i===2&&!e.weg&&e.etappe===3)return [[x+5,z],[x-5,z],[x-10,t.z],...rest.slice(5)]
 if(i===3&&e.weg<3&&e.etappe===1)return [[x,z+5],[x,z-5],...rest.slice(2)]
}
export function durchbruch(s,e){
 if(s.hof.strassenAus88){
  const neu=umleitung88(s,e)
  if(neu)return neu
 }
 if(e.front==='Ost'&&e.weg===2&&e.etappe===2&&(s.hof.plan.kanal85||s.hof.plan.spezial==='Stromausfall'||s.hof.plan.spezial==='Untergrund'||s.hof.plan.zweite==='Untergrund'))return kabelgang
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
const risiko={sack:1,stahl:2,wache:4,mg:4,granat:4,draht:2,sensor:2,
 schiebetor:3,turm:5,flamme:5,zaun:2,claymore:3,flutlicht:1,beton:2,hesco:3,beobachter:1,
 schrot:4,praezision:2,minigun:6,moerser:2,poller:3,nest:4,mauer:3,festungstor:5,zwilling:6,kanone:7,salve:6,
 panzerabwehr:2,stoerer:2,rauch:1,fern:5,kommando:3}
export function umgehen(s,e,weg){
 const posten=s.hof.versorgung.posten
 const x=weg.at(-1)[0],von=!x?'Nord':x<0?'West':'Ost'
 const anflug={Nord:[0,1],Ost:[8,7],West:[-8,7]}
 const gefahr=k=>{
  const [x,z]=anflug[k]
  let wert=posten[k].schuss?3:0
  if(posten[k].mine)wert+=2
  for(const b of s.hof.versorgung.bauten||[])if(b.y===0&&b.rest&&!(b.ausBis83>s.hof.zeit)&&
    (x-b.x)**2+(z-b.z)**2<22)wert+=risiko[b.art]||0
  return wert
 }
 const gesperrt=k=>posten[k].halt||s.hof.quartier84?.tore?.[k.toLowerCase()]>0
 const auswahl=Object.keys(flanken[von]).filter(k=>!gesperrt(k))
 if(!gesperrt(von)){
  // Ein Teil der Eskorte hält die Front. Erst bei einem deutlichen
  // Vorteil weicht der Rest vor Geschützen und Draht aus.
  if(e.generation%3===0||!auswahl.length)return
  const ziel=auswahl.sort((a,b)=>gefahr(a)-gefahr(b))[0]
  if(gefahr(von)-gefahr(ziel)<2)return
  return flanken[von][ziel]
 }
 if(!auswahl.length){
  // Bei drei gesperrten Zugängen ist ein bereits beschädigtes Tor für
  // die Eskorte nur dann günstiger, wenn die Flanke weniger kostet.
  if(s.hof.welle<32)return
  const kosten=k=>(s.hof.quartier84?.tore?.[k.toLowerCase()]||0)+(posten[k].halt||0)+32*gefahr(k)
  const ziel=Object.keys(flanken[von]).sort((a,b)=>kosten(a)-kosten(b))[0]
  if(kosten(von)-kosten(ziel)>100)return flanken[von][ziel]
  return
 }
 // An einer blockierten Tür die schwächer verteidigte offene Flanke
 // wählen. Nur bei Gleichstand teilen sich die Trupps wie bisher auf.
 const beste=Math.min(...auswahl.map(gefahr))
 const offen=auswahl.filter(k=>gefahr(k)===beste)
 const nach=offen[(e.vorhut||e.generation)%offen.length]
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
export function hausroute(e,weg,h){
 const anschluss=[],eingang=weg.at(-1)[0]
 let seite=e.dach?(e.front==='Nord'||e.front==='West'?-1:1):Math.sign(eingang)||((e.schildpaar||e.generation)%2?-1:1)
 // Der Trupp wählt auf der Eingangsseite genau einmal die weniger
 // verteidigte Treppe. Die Seiten wechseln auf jedem Podest.
 const bauten=h?.versorgung?.bauten||[],tore=h?.quartier84?.tore
 if(!e.dach&&!e.sturm&&(bauten.length||tore)){
  const risikoWeg=a=>{
   let summe=tore?.[a<0?'w0':'o0']>0?3:0
   for(const [x,z,y] of hqAufstieg(a))for(const b of bauten){
    if(!b.rest||b.y!==y||b.ausBis83>h.zeit)continue
    if((x-b.x)**2+(z-b.z)**2<=12)summe+=risiko[b.art]||0
   }
   return summe
  }
  if(risikoWeg(seite)-risikoWeg(-seite)>=2){
   if(eingang)anschluss.push([eingang,7+seite*4.7,0],[0,7+seite*4.7,0],[0,7-seite*4.7,0])
   seite=-seite
  }
 }
 const treppe=hqAufstieg(e.dach?-seite:seite).slice(e.dach?2:0)
 const [,podest,y]=treppe[0]
 if(!e.dach&&!anschluss.length)anschluss.push([eingang,podest,y])
 else if(e.dach&&(e.front==='West'||e.front==='Ost')){
  // Die äusseren Laufstege der Halle und des Lagers münden an
  // gegenüberliegenden Seiten im 1. Stock.
  anschluss.push([eingang,7,weg.at(-1)[2]],[seite*6,7,y],[seite*6,podest,y])
 }
 const z=treppe.at(-1)[1],vonNord=z<7
 // Verteilt die Saboteure auf der Breite des Mittelgangs vor dem Kern.
 const x=((e.platz??0)-2)*.56
 const route=[...anschluss,...treppe,[x,z,hqHoehe],[x,vonNord?6.32:9.68,hqHoehe]]
 return {route,treppe:anschluss.length,aufgang:treppe.at(-1)[0]<0?'Westtreppe':'Osttreppe'}
}
