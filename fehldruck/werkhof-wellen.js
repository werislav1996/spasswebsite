import {routen} from './werkhof-wege81.js'

// Pro Zeile: erste Welle, Wiederholung, Prämie, Dienstprofil, Verhalten,
// Gegenmittel, feste Spur (sonst rotierender Trupp). Auch die Abnahme liest das Verzeichnis.
export const verzeichnis={
 watch:[1,1,50,'watch','Pistole, Vorstoss','Deckung'],
 patrol:[1,2,75,'patrol','MP-Salve','Abstand'],
 melee:[2,2,50,'melee','Sprint und Stempel','Seitenschritt'],
 escort:[3,2,75,'escort','Kreuzfeuer','Flanke sichern'],
 pump:[3,3,75,'pump','Schrot aus der Nähe','Distanz'],
 foreman:[3,4,75,'foreman','Revolver','Ladepause'],
 sniper:[4,4,75,'sniper','Fernsicherung','Sicht brechen'],
 radio:[4,4,75,'radio','Ruft einen Trupp','Funkruf unterbrechen'],
 hunter:[4,3,75,'hunter','Spurensuche und Stellungswechsel','Flanke'],
 shield:[5,3,150,'shield','Ballistischer Schild','Scharnier oder Flanke'],
 breach:[5,3,75,'breach','Türsturm mit Doppelflinte','Distanz'],
 heavy:[6,3,150,'heavy','MG-Sperrfeuer','Ladepause'],
 nahschutz:[6,3,75,'nahschutz','Sturm mit Uzi','Distanz'],
 grenadier:[6,4,150,'patrol','Granate gegen feste Stellung','Stellung wechseln'],
 riegel:[7,4,150,'riegel','AK-Sperrtrupp','Flankieren'],
 ausguck:[7,4,75,'ausguck','Beobachter mit SG 550','Deckung'],
 advance:[7,5,150,'patrol','Vorhut mit Weste','Kopftreffer'],
 fernwache:[8,5,150,'sniper','Adlerauge · kündigt den ersten Fernschuss an','Deckung nach dem Warnton'],
 elite:[8,5,150,'breach','Gepanzerte Werkselite','Distanz'],
 villa:[8,5,150,'escort','Flankenschutz der Villa','Trupp trennen'],
 leader:[9,5,150,'heavy','Wachleitung mit Visier und Schutzplatten','Visier brechen'],
 kommandant:[9,5,150,'riegel','Kommandant fordert Hilfe an','Funk unterbrechen'],
 boss:[10,5,350,null,'Korrektor, Schild und schwerer Nahkampf','Scharnier, seitlich ausweichen'],
 car:[10,6,350,null,'Bewaffneter Verfolger','Motor','Nord'],
 van:[11,6,350,null,'Truppentransport','Vor dem Halt stoppen','Nord'],
 apc:[11,5,350,null,'Schützenpanzer mit Salven','Werfer am Heck','Nord'],
 tank:[12,5,350,null,'Panzer mit angekündigtem Geschütz','Turm oder Heck','Nord'],
 boat:[12,6,350,null,'Patrouille am Kanal','Distanzfeuer','Kanal'],
 heli:[13,5,350,null,'Angriffsheli im Überflug','MG oder Werfer','Luft'],
 snow:[13,6,350,null,'Raupe der Winterdienste','Sprengschaden','Nord'],
 bus:[13,6,350,null,'Mannschaftsbus','Vor der Landung stoppen','Nord'],
 transportheli:[14,6,350,null,'Luftlandung','Vor dem Absetzen treffen','Luft'],
 ferry:[14,6,350,null,'Truppenfähre','Ufer sichern','Kanal'],
 tractor:[14,6,350,null,'Flugfeldschlepper mit Sicherung','Motor','Nord'],
 truck:[15,6,350,null,'Nachschublaster ruft eine Sicherung','Vor der Entladung stoppen','Nord'],
 tow:[15,6,350,null,'Bergungswagen mit schwerer Eskorte','Werfer','Nord'],
 flak:[15,5,150,'ausguck','Erfasst die Luftoptik und stört die Zielmarkierungen','Vom Boden ausschalten']
}
export const typen=Object.keys(verzeichnis)
export const fern=id=>['sniper','ausguck','flak','fernwache'].includes(id)
export const richtungen=['Nord','West','Ost','Süd']
function zahl(seed,n,k){
 let x=seed^Math.imul(n,1597334677)^Math.imul(k+1,3812015801)
 x=Math.imul(x^x>>>16,0x7feb352d);x=Math.imul(x^x>>>15,0x846ca68b)
 return (x^x>>>16)>>>0
}
// Die erste Runde je Himmelsrichtung kommt komplett aus derselben
// Zufahrt. Danach ziehen wir die Fronten ohne Zurücklegen aus der Saat.
function angriff(seed,n){
 if(n<=4)return [richtungen[n-1]]
 const auswahl=richtungen.slice(),anzahl=n>=10?4:n===5?2:2+(zahl(seed,n,4)&1)
 for(let i=0;i<anzahl;i++){
  const j=i+zahl(seed,n,i)%(auswahl.length-i)
  const a=auswahl[j];auswahl[j]=auswahl[i];auswahl[i]=a
 }
 return auswahl.slice(0,anzahl)
}
export function plan(seed,n){
 const pflicht=typen.filter(id=>{
  const [ab,alle]=verzeichnis[id]
  return n>=ab&&(n-ab)%alle===0
 })
 if(n%5===0)pflicht.push('shield',n>=10?'heavy':'breach')
 if(n%10===0)pflicht.push(n>=20?'tank':'escort','riegel')
 const menge=6+2*(n-1),fronten=angriff(seed,n),haupt=richtungen.indexOf(fronten[0])
 const normal=typen.filter(id=>verzeichnis[id][0]<=n&&verzeichnis[id][2]<=75&&!fern(id)&&id!=='radio')
 const schwer=typen.filter(id=>verzeichnis[id][0]<=n&&verzeichnis[id][2]===150&&!fern(id))
 const budget=Math.max(0,Math.floor(menge/5)-pflicht.filter(id=>verzeichnis[id][2]>=150).length)
 return {seed,n,menge,pflicht,normal,schwer,budget,haupt,fronten,limit:Math.min(18,5+n),richtung:fronten[0],
  titel:n%10===0?'Boss · Korrektor':n%5===0?'Schwerer Vorstoss':pflicht.includes('tank')?'Panzer':pflicht.includes('apc')?'Schützenpanzer':''}
}
// Direkter Zugriff auf einen einzelnen Platz. Der Plan bleibt auch bei Welle 100 000 klein.
export function platz(p,k){
 const {seed,n,fronten,pflicht}=p,r=zahl(seed,n,k+1),j=k-pflicht.length
 const pool=p.schwer.length&&j>=0&&j%5===0&&j/5<p.budget?p.schwer:p.normal
 const id=pflicht[k]||pool[r%pool.length]
 const paar=Math.floor(k/2),seite=paar%fronten.length,front=fronten[seite]
 // Jedes Paar teilt sich auf. Die nächste Gruppe derselben Seite nimmt
 // die beiden weiteren Gassen. Kein Zustand wächst mit der Wellengrösse.
 const gruppe=Math.floor(paar/fronten.length)
 const weg=n<=4?k%2:(zahl(seed,n,seite+5)+2*gruppe+k%2)%routen[front].length
 return {id,front,weg,sabotage:!fern(id)&&id!=='radio'&&id!=='boss'&&(k%3===0||k===1),platz:(r>>>12)%5}
}
