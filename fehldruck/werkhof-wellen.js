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
 boss:[10,5,350,null,'Vier Bossvarianten mit Schild und Verstärkung','Scharnier, seitlich ausweichen'],
 car:[10,6,350,null,'Bewaffneter Verfolger','Motor','Nord'],
 van:[11,6,350,null,'Truppentransport','Vor dem Halt stoppen','Nord'],
 apc:[11,5,350,null,'Schützenpanzer mit Salven','Werfer am Heck','Nord'],
 tank:[12,5,350,null,'Panzer mit angekündigtem Geschütz','Turm oder Heck','Nord'],
 boat:[12,6,350,null,'Patrouille am Kanal','Distanzfeuer','Kanal'],
 heli:[13,5,350,null,'Angriffsheli im Überflug','MG oder Werfer','Luft'],
 snow:[13,6,350,null,'Raupe der Winterdienste','Sprengschaden','Nord'],
 bus:[13,6,350,null,'Mannschaftsbus','Vor dem Halt stoppen','Nord'],
 transportheli:[14,6,350,null,'Luftlandung','Vor dem Absetzen treffen','Luft'],
 ferry:[14,6,350,null,'Truppenfähre','Ufer sichern','Kanal'],
 tractor:[14,6,350,null,'Flugfeldschlepper mit Sicherung','Motor','Nord'],
 truck:[15,6,350,null,'Nachschublaster ruft eine Sicherung','Vor der Entladung stoppen','Nord'],
 tow:[15,6,350,null,'Bergungswagen mit schwerer Eskorte','Werfer','Nord'],
 flak:[15,5,150,'ausguck','Erfasst die Luftoptik und stört die Zielmarkierungen','Vom Boden ausschalten'],
 pionier:[6,7,150,'breach','Räumt Hindernisse und öffnet Sperren','Zugang beobachten'],
 sanitaeter:[7,6,150,'patrol','Versorgt verwundete Kameraden','Trupp trennen'],
 nachtsicht:[8,9,150,'escort','Nachtsichtvisier für Dunkelheit und Nebel','Deckung'],
 stoersender:[9,8,150,'radio','Stört den Datenlink des Leitstands','Sender ausschalten'],
 drohne:[11,7,150,'watch','Steuert einen bewaffneten Quadrokopter','Operator unterbrechen'],
 sturmtrupp:[12,9,150,'nahschutz','Plattenweste und verstärkter Schild','Flankieren'],
 mgtrupp:[13,8,150,'heavy','Baut sein MG für eine längere Salve auf','Sichtlinie verlassen'],
 flammen:[14,8,150,'pump','Kurzer Feuerstoss mit Nachbrand','Distanz'],
 techniker:[15,7,150,'patrol','Legt Verteidigungen zeitweise still','Störversuch unterbrechen'],
 fallschirm:[16,8,150,'riegel','Landet über dem Innenhof','Luftraum beobachten'],
 operator:[26,8,150,'watch','Schwarmoperator startet drei Angriffsdrohnen','Operator unterbrechen oder Abfangposten'],
 bastionsschild:[27,7,150,'shield','Schwerer Schildträger mit Rammschlag','Flankieren und auf Abstand bleiben'],
 sprenger:[28,8,150,'breach','Sprengstoffspezialist legt Ladungen an Deckungen','Vor dem Zünden unterbrechen'],
 luftjaeger:[28,9,150,'riegel','Gepanzerter Fallschirmjäger im schnellen Sinkflug','Landefläche sichern'],
 schwimmer:[27,13,150,'nahschutz','Kampfschwimmer am Verladekai','Südufer sichern'],
 elektroniker:[29,9,150,'radio','Störtrupp legt mehrere benachbarte Posten lahm','Posten verteilen'],
 kommandeur:[30,10,150,'heavy','Elitekommandeur beschleunigt seine Eskorte','Trupp trennen'],
 mechaniker:[30,10,150,'patrol','Fahrzeugmechaniker setzt beschädigte Fahrzeuge instand','Reparatur unterbrechen'],
 beobachter:[26,8,150,'ausguck','Markiert Ziele für das Scharfschützenteam','Sichtlinie brechen'],
 rueckeroberer:[29,7,150,'escort','Rückeroberungstrupp besetzt ein Relais','Bezirk vor Ort verteidigen'],
 // Nur vom schwebenden Transportheli abgesetzt, nie an einem Bodentor.
 abseiler:[20,0,150,'nahschutz','Transportheli · Seil oder Dachlandung','Anflug unterbrechen']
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
 const auswahl=richtungen.slice()
 const anzahl=n>=10?(n%5===0?4:3+(zahl(seed,n,4)&1)):n===5?2:2+(zahl(seed,n,4)&1)
 for(let i=0;i<anzahl;i++){
  const j=i+zahl(seed,n,i)%(auswahl.length-i)
  const a=auswahl[j];auswahl[j]=auswahl[i];auswahl[i]=a
 }
 return auswahl.slice(0,anzahl)
}
// Die Spezialzüge tauschen reguläre Plätze aus. Die ersten vier Fronten,
// das Limit gleichzeitig aktiver Gegner und die Gesamtzahl bleiben erhalten.
const sonderlagen={
 5:['Türsturm','Schilde gehen voran. Sichere die Eingänge.',['shield','breach']],
 7:['Kreuzfeuer','Beobachter auf den Dächern zuerst ausschalten.',['ausguck','sniper']],
 8:['Stromausfall','Nahkämpfer kommen im Dunkeln. Sichere beide Treppen.',['melee','breach']],
 10:['Belagerung','Schwere Eskorte vor dem Boss ausschalten.',['boss','heavy']],
 12:['Panzerkeil','Erst die Panzerzufahrt sichern, dann die Begleitung.',['tank','advance']],
 14:['Luftlandung','Transportheli vor dem Absetzen nördlich der Halle stoppen.',['transportheli','grenadier']],
 16:['Gewitterfront','Schnelle Trupps wechseln über die Brücken ins Haus.',['nahschutz','hunter']],
 17:['Scharfschützen','Fernwachen besetzen die hohen Flanken.',['fernwache','sniper','ausguck']],
 18:['Untergrund','Östlicher Kabelgang und südlicher Tunnelarm.',['pionier','sturmtrupp']],
 19:['Blackout','Nachttrupps haben Sichtgeräte. Notstrom sichern.',['nachtsicht','stoersender','nachtsicht']],
 20:['Luftbrücke','Zwei Transporthelikopter setzen Seiltrupps ab.',['transportheli','transportheli','fallschirm']],
 21:['Stahlkolonne','Zwei gepanzerte Fahrzeuge aus Nord und Süd.',['tank','apc','pionier']],
 22:['Dachsturm','Angriff über die vier Stege und aus der Luft.',['fallschirm','nahschutz','fallschirm','sturmtrupp']],
 23:['Sabotage','Techniker schalten Posten aus, Pioniere räumen die Sperren.',['techniker','pionier','techniker']],
 24:['Nebelwand','Kurze Sicht und bewegliche Flammentrupps.',['flammen','nachtsicht','sanitaeter']],
 25:['Letzte Bastion','Drei Angriffsetappen. Die letzte bringt den Kommandeur.',['apc','mgtrupp','sturmtrupp']],
 26:['Drohnenschwarm','Drei Schwärme im Anflug. Operatoren zuerst ausschalten.',['operator','operator','operator','drohne','sniper','beobachter']],
 27:['Angriff durch das Kanalnetz','Taucher am Kai und Sturmtrupps im Wartungstunnel.',['schwimmer','schwimmer','bastionsschild','pionier']],
 28:['Grossbrand im Industriegebiet','Brandherde meiden. Sprenger greifen Deckungen an.',['flammen','sprenger','flammen','luftjaeger']],
 29:['Gleichzeitige Sabotage mehrerer Bezirke','Vier Relais im Visier. Unterbrich die Rückeroberung.',['rueckeroberer','rueckeroberer','rueckeroberer','rueckeroberer','elektroniker','techniker','elektroniker','techniker']],
 30:['Schwere Panzerbelagerung','Zwei Panzerkolonnen. Reparaturteams zuerst ausschalten.',['tank','mechaniker','tank','mechaniker','apc','kommandeur']],
 32:['Angriff auf die Versorgungslinien','Rückeroberer greifen die Relais vor den Technikern an.',['rueckeroberer','rueckeroberer','techniker','sprenger','elektroniker']],
 38:['Scharfschützen auf den Gebäudedächern','Beobachter auf den Flanken ausschalten. Achte auf die Dächer.',['fernwache','sniper','beobachter','sniper','beobachter']],
 42:['Gleichzeitiger Angriff durch mehrere Versorgungsschächte','Vier Zugänge unter Beschuss. Kellertore schliessen.',['pionier','techniker','sturmtrupp','sprenger','bastionsschild']],
 48:['Elektronische Kriegsführung','Störimpulse unterbrechen die Zielerfassung. Sender ausschalten.',['elektroniker','stoersender','elektroniker','flak','operator']],
 55:['Schwere mechanisierte Offensive','Panzer und Schützenpanzer greifen von beiden Seiten an.',['tank','mechaniker','tank','mechaniker','apc','apc','mgtrupp']],
 60:['Angriff auf sämtliche Aussenposten','Vier Rückeroberer mit Deckung durch Schildträger.',['rueckeroberer','rueckeroberer','rueckeroberer','rueckeroberer','bastionsschild','bastionsschild','bastionsschild','bastionsschild']],
 65:['Koordinierte Luft- und Bodenoffensive','Landetrupps greifen im Schutz der Panzerkolonne an.',['transportheli','tank','luftjaeger','apc','heli','luftjaeger','fallschirm']],
 70:['Belagerung der Kommandofestung','Sprengkommandos an den Toren. Halte die Treppen.',['bastionsschild','sprenger','sturmtrupp','sprenger','flammen','pionier','kommandeur']],
 80:['Nachtangriff bei schwerem Gewitter','Nachtsichttrupps rücken im Gewitter vor. Beleuchtung sichern.',['nachtsicht','nachtsicht','luftjaeger','nachtsicht','stoersender','nachtsicht']],
 90:['Grossangriff auf sämtliche Versorgungssysteme','Kellerangriff und Störung der Feldposten.',['techniker','sprenger','pionier','techniker','elektroniker','rueckeroberer','stoersender','rueckeroberer']],
 110:['Gegenoffensive der Eliteverbände','Kommandeure lenken den Vorstoss unter und über der Erde.',['sturmtrupp','sprenger','pionier','sturmtrupp','kommandeur','elite','kommandeur','elite','luftjaeger']],
 125:['Operation Festungsfall','Kellerangriff, Luftlandung und schwere Panzer in drei Etappen.',['sprenger','pionier','techniker','sturmtrupp','tank','transportheli','luftjaeger','mechaniker','apc','elektroniker','kommandeur']],
 150:['Operation Endsturm','Alle Zugänge bedroht. Pioniere im Keller, Luft- und Panzerangriff.',['sprenger','techniker','pionier','sturmtrupp','tank','luftjaeger','apc','sprenger','transportheli','operator','elektroniker','kommandeur','schwimmer','rueckeroberer','mechaniker','bastionsschild']],
 160:['Mechanisierter Grossangriff','Zwei Panzerkolonnen mit Werkstatt und Begleitschutz.',['tank','apc','mechaniker','tank','apc','mechaniker','bastionsschild','sprenger','tank','mechaniker']],
 170:['Gleichzeitige Luftlandungen','Mehrere Landungen am Dach und im Hof.',['luftjaeger','fallschirm','luftjaeger','fallschirm','transportheli','transportheli','heli','operator','luftjaeger','fallschirm']],
 175:['Belagerung der Aussenposten','Drei Trupps pro Relais. Garnisonen und Nachschub schützen.',[...Array(12).fill('rueckeroberer'),'elektroniker','apc','techniker','kommandeur']],
 180:['Vollständiger Ausfall der Versorgung','Keine Konvois, Lieferungen oder automatische Wartung. Lokale Vorräte nutzen.',['elektroniker','techniker','stoersender','elektroniker','sprenger','pionier','apc','kommandeur']],
 190:['Nachtangriff unter schwerem Gewitter','Nachtsicht und Ersatzstrom bereithalten.',['nachtsicht','nachtsicht','stoersender','nachtsicht','beobachter','sniper','nachtsicht','operator','luftjaeger','nachtsicht']],
 200:['Operation Festungssturm','Keller, Wassertor, Dächer und Panzer in drei Etappen.',['sprenger','pionier','sturmtrupp','techniker','schwimmer','tank','transportheli','luftjaeger','apc','bastionsschild','sprenger','kommandeur','tank','mechaniker','rueckeroberer']],
 225:['Angriff auf alle Versorgungslinien','Kürzere Wege sichern, gefährdete Lastwagen eskortieren.',['rueckeroberer','rueckeroberer','rueckeroberer','rueckeroberer','mechaniker','apc','operator','luftjaeger','elektroniker','techniker','rueckeroberer','rueckeroberer','rueckeroberer','rueckeroberer']],
 250:['Operation Letzte Bastion','Alle Fronten. Letzte Reserven bereitstellen und Kellerzugänge sichern.',['sprenger','pionier','sturmtrupp','techniker','tank','apc','mechaniker','schwimmer','luftjaeger','transportheli','heli','rueckeroberer','rueckeroberer','rueckeroberer','rueckeroberer','kommandeur','elektroniker','bastionsschild','sprenger','operator','tank','mechaniker']],
 35:['Nächtliche Luftlandung','Schwere Fallschirmjäger im Nachtanflug. Hof ausleuchten.',['luftjaeger','nachtsicht','luftjaeger','nachtsicht','transportheli','luftjaeger']],
 40:['Grossangriff vom Hafen','Fähre und Patrouille decken die Kampfschwimmer.',['schwimmer','schwimmer','ferry','schwimmer','boat','schwimmer']],
 45:['Vollständiger Stromausfall','HQ-Netz ausgefallen. Ersatzstrom oder manuellen Notbetrieb sichern.',['elektroniker','nachtsicht','stoersender','nachtsicht','elektroniker']],
 50:['Operation Festungsbruch','Sprengtrupps hinter schweren Schilden. Drei Angriffsetappen.',['bastionsschild','sprenger','bastionsschild','sprenger','tank','mechaniker','kommandeur']],
 75:['Angriff aller Spezialverbände','Luft, Hafen, Relais und HQ unter Beschuss. Drei Etappen.',['operator','luftjaeger','schwimmer','sprenger','bastionsschild','elektroniker','tank','mechaniker','beobachter','sniper','rueckeroberer','kommandeur']],
 100:['Operation Letzter Widerstand','Drei Frontangriffe. Halte die Relais und schütze den Kern.',['rueckeroberer','rueckeroberer','rueckeroberer','rueckeroberer','luftjaeger','operator','tank','mechaniker','tank','kommandeur','bastionsschild','sprenger','elektroniker','schwimmer']]
}
// Erst alle neuen Lagen einzeln einführen. Danach wechselt jede Partie
// die Reihenfolge. Jede zehnte Welle bleibt eine mehrteilige Belagerung.
const rotation=[5,7,8,12,14,16,17,18,19,20,21,22,23,24,0,0]
function sonderlage(seed,n){
 if(n<=25)return sonderlagen[n===15?5:n]
 if(sonderlagen[n])return sonderlagen[n]
 if(n%25===0)return sonderlagen[25]
 if(n%10===0)return sonderlagen[10]
 const block=Math.floor((n-26)/16)
 return sonderlagen[rotation[(zahl(seed,block,17)+n*5)%rotation.length]]
}
export const lage83=(p,art)=>p.spezial===art||p.zweite===art
export function plan(seed,n){
 const pflicht=typen.filter(id=>{
  const [ab,alle]=verzeichnis[id]
  return alle>0&&n>=ab&&(n-ab)%alle===0
 })
 if(n%5===0)pflicht.push('shield',n>=10?'heavy':'breach')
 if(n%10===0)pflicht.push(n>=20?'tank':'escort','riegel')
 const [spezial='',meldung='',erster=[]]=sonderlage(seed,n)||[]
 const hinweis=n>=22&&spezial==='Luftbrücke'?'Zwei Transporthelikopter landen auf Halle und Lager.':
  n>=22&&spezial==='Luftlandung'?'Transportheli vor der Landung auf dem Nachbardach stoppen.':meldung
 const kombi=n>=50?[17,18,20,21,22,23,24].filter(k=>sonderlagen[k][0]!==spezial):[]
 const [zweite='',,weiter=[]]=kombi.length?sonderlagen[kombi[zahl(seed,n,12)%kombi.length]]:[]
 const spitze=[...erster,...weiter]
 // In Welle fünf sind zwei Schildpaare eingeteilt. Jede Front
 // schickt ihr eigenes Paar durch denselben Eingang.
 if(n===5)spitze.push('shield','breach')
 // Die erste Paarung zeigt den Charakter des Angriffs. Im Kreuzfeuer
 // stehen die zwei Beobachter auf verschiedenen Fronten.
 for(const id of spitze){
  const k=pflicht.indexOf(id)
  if(k>=0)pflicht.splice(k,1)
 }
 pflicht.unshift(...spitze)
 if(['Kreuzfeuer','Scharfschützen'].includes(spezial)){
  const deckung=pflicht.findIndex((id,i)=>i>1&&!fern(id)&&!verzeichnis[id][6])
  if(deckung>=0)pflicht.splice(1,0,...pflicht.splice(deckung,1))
 }
 const bastion=n%25===0
 const boss=pflicht.includes('boss')?(bastion?'Bastionschef':n%20===0?'Funkmeister':n%10===0?'Korrektor':'Panzerwart'):''
 if(bastion)pflicht.splice(pflicht.indexOf('boss'),1)
 const etappen=bastion?3:n>=15&&n%5===0?2:1
 const menge=6+2*(n-1),fronten=angriff(seed,n)
 const schacht86=[42,90,110,125,150,200,250].includes(n)
 if(n===27||n===29||n===38||schacht86||pflicht.includes('schwimmer')||[spezial,zweite].some(q=>['Untergrund','Dachsturm'].includes(q))){
  for(const f of richtungen)if(!fronten.includes(f))fronten.push(f)
 }
 // Ein landender Schwimmer und die beiden Panzerkolonnen haben feste
 // Einfahrten. Auch die Vorwarnung muss diese Reihenfolge ankündigen.
 const taucher=Math.floor(pflicht.indexOf('schwimmer')/2)
 if(taucher>=0&&taucher<fronten.length){
  fronten.splice(fronten.indexOf('Süd'),1)
  fronten.splice(taucher,0,'Süd')
 }
 if(n===38)fronten.splice(0,4,'West','Ost','Nord','Süd')
 if(n===30||n===55||n===160)fronten.splice(0,4,'Nord','Süd',...fronten.filter(f=>f==='Ost'||f==='West'))
 const haupt=richtungen.indexOf(fronten[0])
 const normal=typen.filter(id=>verzeichnis[id][0]<=n&&verzeichnis[id][2]<=75&&!fern(id)&&id!=='radio')
 const schwer=typen.filter(id=>verzeichnis[id][0]<=n&&verzeichnis[id][2]===150&&verzeichnis[id][1]&&!fern(id)&&(id!=='schwimmer'||fronten.includes('Süd')))
 const budget=Math.max(0,Math.floor(menge/5)-pflicht.filter(id=>verzeichnis[id][2]>=150).length-(bastion?1:0))
 return {seed,n,bastion,kanal85:n===27,nacht85:n===35||n===80||n===190,blockade88:n===180,schacht86,totalausfall85:n===45||n===250,spezial,zweite,hinweis,boss,etappen,menge,pflicht,normal,schwer,budget,haupt,fronten,limit:Math.min(18,5+n),richtung:fronten[0],
  titel:boss?'Boss · '+boss:pflicht.includes('tank')?'Panzer':pflicht.includes('apc')?'Schützenpanzer':''}
}
// Direkter Zugriff auf einen einzelnen Platz. Der Plan bleibt auch bei Welle 100 000 klein.
export function platz(p,k){
 const {seed,n,fronten,pflicht}=p,r=zahl(seed,n,k+1),j=k-pflicht.length
 const pool=p.schwer.length&&j>=0&&j%5===0&&j/5<p.budget?p.schwer:p.normal
 const id=p.bastion&&k===Math.floor(2*p.menge/3)?'boss':pflicht[k]||pool[r%pool.length]
 const paar=Math.floor(k/2),seite=paar%fronten.length,relais=id==='rueckeroberer'
 const gang86=p.schacht86&&k<4
 const aussicht86=n===38&&k<2
 // Bei mehreren Zielen nur die Rückeroberer durchnummerieren. Andere
 // Plätze vor dem ersten Trupp dürfen das schwächste Relais nicht überspringen.
 let feld
 if(relais&&p.feldziele86?.length){
  let nr=0
  for(let i=0;i<Math.min(k,pflicht.length);i++)if(pflicht[i]==='rueckeroberer')nr++
  feld=p.feldziele86[(nr+Math.max(0,j))%p.feldziele86.length]
 }
 const front=feld||(id==='schwimmer'?'Süd':aussicht86||gang86||relais&&k<4?fronten[k%fronten.length]:fronten[seite])
 // Paare ohne Schild teilen sich auf. Die nächste Gruppe derselben Seite nimmt
 // die beiden weiteren Gassen. Kein Zustand wächst mit der Wellengrösse.
 const gruppe=Math.floor(paar/fronten.length)
 const schildpaar=p.spezial==='Türsturm'&&pflicht[2*paar]==='shield'&&pflicht[2*paar+1]==='breach'
  ||pflicht[2*paar]==='bastionsschild'&&pflicht[2*paar+1]==='sprenger'
 const kanal=p.kanal85&&gruppe%3===0&&(front==='Ost'||front==='Süd')
 const weg=gang86||relais?0:kanal?2:n<=4?k%2:(zahl(seed,n,seite+5)+2*gruppe+(schildpaar?0:k%2))%routen[front].length
 const sturm=relais||['pionier','sturmtrupp','sprenger','bastionsschild','luftjaeger','schwimmer'].includes(id)||p.spezial==='Türsturm'&&['shield','breach'].includes(id)
 const tunnel=kanal||lage83(p,'Untergrund')&&(front==='Ost'||front==='Süd')&&weg===2
 // Bei der zweiten Sonderlage entscheidet der Schild für beide, ob
 // der Trupp über den Steg oder am Boden vorrückt.
 const spur=schildpaar?2*paar:k
 const steg=!gang86&&!relais&&!['fallschirm','schwimmer','luftjaeger','mechaniker'].includes(id)&&!fern(id)&&!tunnel&&(p.spezial==='Gewitterfront'&&spur%3===0||lage83(p,'Dachsturm')&&spur%3!==2)
 const sabotage=gang86||!fern(id)&&!['radio','boss','mgtrupp','drohne','flammen','nachtsicht','mechaniker','beobachter','operator','kommandeur','elektroniker'].includes(id)&&(sturm||tunnel||id==='fallschirm'||k%3===0||k===1)
 // Paarnummern erlauben eine gemeinsame Funkfreigabe trotz zeitlich
 // versetzter Eintritte. Die Sicherung hat keine eigene Sturmleiter.
 const trupp84=n>=9?paar:null
 const leiter84=!gang86&&!relais&&n>=15&&sabotage&&!steg&&!tunnel&&!schildpaar&&(id==='pionier'||id==='breach'||id==='sturmtrupp'||n>=32&&id==='sprenger'||k%7===0&&id!=='shield')
 // Erst hinter dem letzten Podest fächert das Paar auf. Beide Seiten
 // des Kerns bleiben erreichbar, auch wenn der Schild dort stehen bleibt.
 const platz=schildpaar?(id==='shield'||id==='bastionsschild'?0:4):(r>>>12)%5
 return {id,front,weg,sabotage,sturm,steg,gang86,aussicht86,platz,trupp84,leiter84,...(schildpaar?{schildpaar:paar+1}:{})}
}
