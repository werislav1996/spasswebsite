import {proben112} from './werkstatt-proben112.js'
import {proben110} from './werkstatt-110.js'
import {proben106} from './werkstatt-proben106.js'
import {probe105} from './werkstatt-105.js'
import {proben101} from './werkstatt-proben101.js'
import {probe100} from './werkstatt-100.js'
import {probe99} from './werkstatt-99.js'
import {vorfuehrung96} from './werkstatt-proben96.js'
import {zusatzproben94} from './werkstatt-94.js'
import {zusatzproben95} from './werkstatt-95.js'
import {paarprobe92} from './werkstatt-92.js'
import {vorfuehrung90} from './werkstatt-proben90.js'
import {zusatzproben91} from './werkstatt-91.js'
import {zusatzproben86} from './werkstatt-86.js'
import {zusatzproben81} from './werkstatt-81.js'
import {zusatzprobe76} from './werkstatt-76.js'
import {proben36} from './werkstatt-36.js'
import {proben47} from './werkstatt-47.js'
import {freieUmbauten,vorlage} from './werkstatt-vorschlag.js'
import {proben55} from './werkstatt-55.js'
import {rahmen70,proben70} from './werkstatt-70.js'
import {proben60} from './werkstatt-60.js'
import {klappbar} from './werkstatt-teile.js'
import {proben32c} from './werkstatt-32c.js'
import {proben32d} from './werkstatt-32d.js'
// Position in Modellkoordinaten oder am bewegten Anker des Kit-II-Teils.
// Wiederholungen und Einzelbilder benutzen immer denselben Kamerastart.
const nah=(name,art,yaw=-1.4,pitch=.2,hoehe=110,ort,wechsel)=>({name,art,kamera:'detail',yaw,pitch,hoehe,ort,wechsel})
const hand=name=>({name,art:'aim',kamera:'hand'})
const nacht=(probe,name)=>({...probe,name,dunkel:true})
const licht=nah('Leuchte prüfen','inspect',-1.98,.17,158,[-48,17,-250])
const gurt=nah('Gurtwechsel von oben','reload',-1.25,1.26,169,[-30,38,-155])
const diopter=nah('Diopter bei Tag','inspect',-.52,.21,84)
const anzeige=nah('Anzeige bei Tag','inspect',-1.27,.24,94)
const frei={
 double:[nah('Eine Kammer leer','inspect',-.62,.6,98,[0,25,-65],'kammer')],
 w1887:[nah('Hebelweg','shot',-1.55,.02,153,[0,-92,15])],
 hs10:[licht,nacht(licht,'Lichtprobe bei Nacht')],
 m1911:[nah('Schlittenfang','inspect',-1.42,.18,78,[-22,-1,-51])],
 mp40:[nah('Stütze umklappen','inspect',1.46,.22,202,[0,-6,93])],
 garand:[nah('Letzter Schuss','shot',-.92,.99,126,[0,35,-122],'letzte'),
  nah('Clip vorzeitig wechseln','reload',-.92,.99,126,[0,35,-122],'teil')],
 stg44:[nah('Prägung prüfen','inspect',-1.33,.23,125,[-34,2,-72])],
 mg34:[gurt,{...gurt,art:'shot',name:'Gurt beim Schuss'}]
}
const kit={
 carbine:[nah('Handschutz prüfen','inspect')],
 sg550:[diopter,nacht(diopter,'Diopter bei Dämmerung')],
 scar:[nah('Auflage prüfen','inspect'),hand('Anlegen')],
 g28:[nah('Wangenauflage','inspect'),{name:'Prüfung aus der Hand',art:'inspect',kamera:'hand'}],
 bow:[nah('Bolzen prüfen','inspect',-1.35,.37,136)],
 taser:[nah('Trainingsanzeige','inspect',-.26,.28,77)],
 gatling:[nah('Rotor und Nachlauf','shot',-.28,.22,118)],
 rocket:[nah('Rohrblende prüfen','inspect')],
 quad:[nah('Rohrbelegung','shot',-1.14,.43,162)],
 xm25:[anzeige,nacht(anzeige,'Anzeige bei Dämmerung')],
 nail:[nah('Füllstand prüfen','inspect')],
 rivet:[nah('Druckverlauf','shot',-1.36,.18,82)],
 flamer:[nah('Tank fast leer','inspect',-1.28,.18,119,undefined,'rest')],
 bar:[nah('Griffschutz prüfen','inspect',-1.38,.21,153)],
 shield:[nah('Fensterrahmen','inspect',3,.18,202),hand('Schild heben')],
 harpoon:[nah('Seilrolle','shot',-1.52,.12,102)]
}
// Bei der Dreiersalve verlangsamt der Player nur die Wiedergabe.
const nachwuchs={
 steinwaechter:{...nah('Gurt am Geschütz','shot',-1.06,.39,246,[0,13,-142],'gurt142'),tempo:.5},
 gletscher:{...nah('Drucktank einsetzen','reload',-1.17,-.16,298,[0,-109,-131],'tank142'),tempo:.75},
 metalstorm:{...nah('Dreiersalve','shot',-.64,.2,255,[0,15,-390],'salve142'),tempo:.25},
 alpenblick:{...nah('Ziel erfassen','shot',-1.25,.36,235,[-55,35,-44],'ziel142'),tempo:.75},
 murmeltier:{...nah('Steuergerät und Start','shot',-.84,.55,294,[0,58,-166],'raupe'),tempo:.5},
 gotthard:{...nah('Spule voll aufladen','shot',-1.14,.29,334,[-26,25,-396],'vollladung'),tempo:.75},
 chronos:{...nah('Drei schnelle Einzelschüsse','shot',-1.33,.26,155,[-19,17,-85],'schnellfolge'),tempo:.5},
 gaemse:{name:'Greifhaken abschiessen',art:'shot',kamera:'hand',wechsel:'greifhaken',tempo:.5},
 javelin:nah('Startrohr wechseln','reload',-1.18,.32,512,[-93,52,-144],'startrohr'),
 intervention:{...nah('Kammerstängel und Auswurf','shot',1.34,.54,189,[-26,83,-121],'verschluss'),tempo:.5},
 tomahawk:{name:'Beil werfen und Pistole abfeuern',art:'shot',kamera:'hand',wechsel:'beilwurf',tempo:.5},
 billard:{...nah('Auf direkten Treffer umstellen','shot',-1.41,.34,186,[-32,17,-109],'direkt'),tempo:.5},
 hornisse:{name:'Aufklärung starten',art:'shot',kamera:'hand',wechsel:'aufklaerung',tempo:.5},
 m2:{name:'Aufstellen und Feuerstoss',art:'shot',kamera:'hand',wechsel:'lafette',tempo:.5},
 luchs:{...nah('Nächsten Bolzen zuführen','shot',-1.28,.59,280,[-32,-46,-195],'zufuhr'),tempo:.5},
 nitro:nah('Nur eine Kammer nachladen','reload',-1.02,.51,203,[-28,12,-21],'kammer'),
 rsh12:{...nah('Hahn spannen und feuern','shot',-1.29,.38,158,[-32,19,-65],'hahn'),tempo:.5},
 judge:nah('Mischtrommel nachladen','reload',-.91,.31,166,[-27,9,-61],'gemischt'),
 alien:{...nah('Verschluss unter der Brücke','shot',-1.45,.06,96,[-14,30,-95],'zeitlupe'),tempo:.125},
 axe:{name:'Unterhebel im Wechsel',art:'shot',kamera:'hand',wechsel:'wirbel',tempo:.5},
 af2011:{name:'Vierfachschuss',art:'shot',kamera:'hand',wechsel:'vierfach',tempo:.25},
 snake:{...nah('Doppelschuss mit zwei Magazinen','shot',-.75,-.26,342,[-42,-43,-119],'zwilling'),tempo:.25},
 corner:nah('Kamerakopf schwenken','aim',-1.1,.84,440,[0,0,-243]),
 compound:nah('Sehne ausziehen','shot',-1.55,.06,743,[0,0,0]),
 tvrocket:nah('Rakete einsetzen','reload',-1.41,.25,407,[0,0,150]),
 sticky:nah('Haftmagazin einsetzen','reload',-1.18,.03,315,[-39,-103,-83]),
 throwing:nah('Reserveklinge ziehen','shot',-1.28,-.07,248,[-32,-21,-86]),
 blade:nah('Feder spannen','reload',-1.34,.14,248,[-15,5,-96]),
 saw:nah('Motor anlassen','shot',-1.29,.32,335,[-56,4,-137]),
 mortar:nah('Ladeklappe öffnen','reload',-1.2,.48,238,[0,46,-162]),
 cop357:nah('Vier Kammern prüfen','inspect',-.39,.99,74,[0,36,-56],'vier'),
 martini:nah('Fallblock öffnen','reload',-1.19,.73,111,[-15,2,-77]),
 tkb059:{...nah('Dreiersalve in Zeitlupe','shot',1.07,-.22,140,[108,57,117],'salve'),tempo:.125},
 lemat:nah('Zum Schrotlauf wechseln','shot',-1.28,.25,103,[-22,18,-22],'zentral'),
 gyrojet:{...nah('Raketenstart','shot',-1.45,.08,95,undefined,'strahl'),tempo:.125,muendung:true},
 gm94:nah('Von oben nachladen','reload',-1.12,.75,160,[0,85,-103]),
 fg42:nah('Seitenmagazin wechseln','reload',-.74,1.01,178,[-107,3,-129],'taktisch'),
 ash12:nah('Schweres Magazin prüfen','inspect',-1.28,-.29,158,[-26,-101,119]),
 piat:nah('Feder spannen','reload',-1.47,.01,129,[-27,11,-249]),
 calico:nah('Wendel und Füllstand','reload',-1.36,.38,139,[-28,77,29],'taktisch'),
 f2000:{...nah('Vier Hülsen vorn auswerfen','shot',1.45,.21,154,[49,21,-324],'kanal'),tempo:.125},
 neostead:nah('Beide Röhren laden','reload',-.34,.97,133,[0,93,53],'roehren')
}
// Bei den freien Gehäusen den ausgewählten Umbau beibehalten. Besonders
// beim hinteren Schacht der Snake liegt die Zuführung ausserhalb des
// Bildausschnitts der Kit-Vorführung.
const freiesGehäuse={
 luchs:nah('Spannhebel prüfen','inspect',-1.34,.57,245,[-20,0,-227]),
 nitro:nah('Laufpaar abkippen','inspect',-.73,.55,214,[0,12,-57]),
 rsh12:nah('Trommel einschwenken','reload',-.74,.27,236,[-39,-14,-48]),
 judge:nah('Fünf Kammern prüfen','inspect',-.71,.36,151,[-28,2,-53]),
 alien:{...nah('Rücklauf der Alien','shot',1.42,.27,114,[8,15,-58]),tempo:.125},
 axe:nah('Ladeklappe von der Seite','reload',1.36,-.2,176,[15,-26,-94]),
 af2011:nah('Beide Reihen wechseln','reload',-1.07,-.47,335,[0,-124,18]),
 snake:nah('Bullpup von unten laden','reload',-.98,-.56,387,[-27,-129,156])
}
// Die Kamera folgt dem gewählten Umbau. Die drei Gehäuse behalten alle
// frei montierten Teile. Der vierte Film zeigt die Mechanik von Kit II.
const handgriff=(name,wechsel)=>({name,art:'shot',kamera:'hand',tempo:.5,wechsel})
// Klassisch zeigt den Wechsel an der Aufnahme, Modern die zweite
// Gerätefunktion. Freie Gehäuse und beide Kits behalten eigene Proben.
const feldausruestung={
 steinwaechter:[
  nah('Gurt unter den Deckel legen','reload',-1.04,.68,284,[-43,72,-156],'taktisch'),
  {...nah('Stativ aufstellen und aufnehmen','stativ',-1.32,-.15,527,[0,-164,-298]),tempo:.75}],
 gletscher:[
  {...nah('Tank aus der Kupplung drehen','reload',-1.39,-.31,205,[-26,-84,-137],'taktisch'),tempo:.75},
  {...nah('Drucknadel beim Sprühen','shot',-.43,.21,91,[-47,23,-21],'druck142'),tempo:.75}],
 metalstorm:[
  {...nah('Riegel öffnen und Kassette tauschen','reload',-1.26,-.42,197,[-36,-68,-167],'taktisch'),tempo:.75},
  {...nah('Einzelschuss, Dreier- und Sechsersalve','shot',-1.29,.27,314,[-25,16,-301],'takt142'),tempo:.5}],
 alpenblick:[
  {...nah('Kartensatz hinter der Klappe wechseln','reload',-.87,-.58,137,[-23,-51,-104],'taktisch'),tempo:.75},
  {name:'Mit beiden Händen scharfstellen',art:'shot',kamera:'hand',wechsel:'fokus142',tempo:.5}]
}
const einsatz={
 chronos:[
  nah('Griff und Schlitten prüfen','inspect',-1.42,.38,154,[-14,-18,-73]),
  nah('Magazin von unten einsetzen','reload',-1.31,-.42,190,[-15,-89,-7],'taktisch'),
  {...nah('Rücklauf unter der Brücke','shot',1.35,.38,109,[0,19,-67]),tempo:.125},
  nah('Fünf Fokusmarken setzen','inspect',-1.54,.16,68,undefined,'fokusreihe')],
 gaemse:[
  nah('Greifer kontrollieren','inspect',-1.1,.47,143,[0,25,-318]),
  nah('Seiltrommel nachladen','reload',-1.25,.39,188,[-43,4,-161]),
  handgriff('Haken auswerfen und einholen','rueckzug'),
  {...nah('Winde und Führungsrolle','shot',-1.49,.19,91,undefined,'rueckzug'),tempo:.5}],
 javelin:[
  nah('Rohr und Schulterauflage','inspect',1.21,-.39,294,[0,31,-122]),
  nah('Endkappe am Startrohr','reload',-.97,.28,372,[0,67,-594],'startrohr'),
  nah('Suchereinheit prüfen','inspect',-1.35,.41,222,[-93,69,-122]),
  nah('Sucherring einrasten','inspect',-1.54,.04,82,undefined,'suchlauf')],
 intervention:[
  {...nah('Auswurf von oben','shot',1.25,.85,165,[0,35,-124],'verschluss'),tempo:.5},
  nah('Magazinschacht von unten','reload',-1.19,-.57,213,[0,-72,-150],'taktisch'),
  nah('Offenen Rahmen prüfen','inspect',1.31,.33,269,[0,12,-176]),
  nah('Höhenturm verstellen','inspect',-1.56,.1,61,undefined,'nullpunkt')],
 tomahawk:[
  {name:'Beil und Griff prüfen',art:'inspect',kamera:'hand'},
  nah('Pistole nachladen','reload',1.38,-.24,171,[0,-69,9],'taktisch'),
  handgriff('Werfen und Beil bergen','bergen'),
  {...nah('Fangbügel beim Bergen','shot',-1.48,.14,73,undefined,'bergen'),tempo:.5}],
 billard:[
  nah('Kipplauf öffnen','inspect',-1.33,.44,245,[0,13,-177]),
  nah('Granate einlegen','reload',-.86,.53,192,[0,42,-108]),
  {...nah('Hülse auswerfen','reload',-.79,.54,176,[0,39,-74],'ausziehen'),tempo:.5},
  nah('Kippsegment beim Laden','reload',-1.51,.19,89,undefined,'ausziehen')],
 hornisse:[
  {name:'Steuerknüppel prüfen',art:'inspect',kamera:'hand'},
  nah('Ausleger entfalten','reload',-1.46,1.22,268,[0,61,-175]),
  {...nah('Rotoren beim Abheben','shot',-1.16,.58,281,[0,116,-268],'aufklaerung'),tempo:.125},
  nah('Dockschloss einrasten','reload',-1.57,.11,90)],
 m2:[
  nah('Patronengurt einlegen','reload',-1.19,1.09,246,[-35,29,-152]),
  {...nah('Gurtvorschub im Feuerstoss','shot',-1.44,.46,167,[-48,32,-166],'lafette'),tempo:.5},
  {...nah('Dreibein auf- und abbauen','shot',-1.16,-.21,571,[0,-170,-341],'abbau'),tempo:.5},
  {...nah('Vorschubklinke im Takt','shot',-1.46,.11,94,undefined,'lafette'),tempo:.5}]
}
export const detailProben={...proben36,...proben32c,...proben32d,
 ...Object.fromEntries(Object.entries(einsatz).map(([id,filme])=>[id,filme[3]]))}
export function vorlagenproben(id,art){
 const plan=vorlage(id,art)
 return plan?sonderproben({id,gehaeuse:'none',...plan.teile}):[]
}
function entspricht(g,modern){
 const teile=vorlage(g.id,modern)?.teile
 if(!teile||g.gehaeuse!==(teile.gehaeuse??'none'))return false
 // Klassische Umbauten mit Seriengehäuse sind erst an den weiteren
 // Teilen zu erkennen. Ein unberührtes Serienmodell bleibt ohne Film.
 return g.gehaeuse!=='none'||Object.keys(teile).every(k=>g[k]===teile[k])
}
export function sonderproben(g){
 if(rahmen70[g.id]&&g.gehaeuse===rahmen70[g.id][0])return [proben70[g.id]]
 const satz=proben55[g.id]
 if(satz){
  const clip=g.gehaeuse==='kitmodern'?satz[2]:entspricht(g,false)?satz[0]:entspricht(g,true)?satz[1]:null
  if(clip){
   if(clip.art==='schaft'&&g.schaft&&!klappbar(g.schaft))
    return [{...clip,name:'Hinteren Anschluss prüfen',art:'inspect',anker:'schaft',pitch:.18}]
   if(clip.wechsel==='koppeln'&&g.magazine&&g.magazine!=='coupled')
    return [{...clip,name:'Einzelkasten einsetzen',wechsel:'taktisch'}]
   if(clip.wechsel==='wechselpaar'&&g.akimbo===false)
    return [{...clip,name:'Einzelwaffe abziehen',wechsel:'zeitlupe'}]
   return [clip]
  }
 }
 if(feldausruestung[g.id]){
  if(g.gehaeuse==='klassik112')return [feldausruestung[g.id][0]]
  if(g.gehaeuse==='modern112')return [feldausruestung[g.id][1]]
 }
 const frei47=proben47[g.id]
 if(frei47&&g.gehaeuse===freieUmbauten[g.id].teile.gehaeuse){
  // Werden Einzelteile einer Vorlage gewechselt, bleiben die tatsächlich
  // ausgewählten Teile montiert. Die Probe folgt der neuen Bestückung.
  if(frei47.wechsel==='koppeln'&&g.magazine&&g.magazine!=='coupled')
   return [{...frei47,name:'Einzelmagazin wechseln',wechsel:'taktisch'}]
  if(frei47.wechsel==='wechselpaar'&&g.akimbo===false)
   return [{...frei47,name:'Einzelschuss aus der Hand',wechsel:'zeitlupe',tempo:.25}]
  const {magazine='standard'}=freieUmbauten[g.id].teile
  if(frei47.schacht&&g.magazine&&g.magazine!==magazine)
   return [{...frei47,name:'Magazinwechsel am neuen Schacht',hoehe:Math.max(238,frei47.hoehe)}]
  if(g.id==='vz61'&&(g.geklappt||g.schaft&&g.schaft!=='wire'))
   return [{...frei47,name:'Paar im Wechsel abziehen'}]
  return [frei47]
 }
 const filme=einsatz[g.id]
 if(filme){
  const i=['klassik112','modern112','frei112'].indexOf(g.gehaeuse)
  if(i>=0)return [filme[i]]
  if(g.gehaeuse==='kittaktik'&&g.detail==='plus')return [filme[3],nachwuchs[g.id]]
 }
 if(g.gehaeuse==='frei112'&&Object.hasOwn(freiesGehäuse,g.id))return [freiesGehäuse[g.id]]
 if((g.gehaeuse==='kitmodern'||g.gehaeuse==='kittaktik')&&Object.hasOwn(nachwuchs,g.id))return [nachwuchs[g.id]]
 if(g.gehaeuse==='frei32')return frei[g.id]??[]
 if(g.gehaeuse==='kittaktik'&&g.detail==='plus'&&Object.hasOwn(detailProben,g.id))return [detailProben[g.id]]
 if(g.gehaeuse==='kittaktik')return kit[g.id]??[]
 const rahmen=proben60[g.id]?.[g.gehaeuse]
 return rahmen?[rahmen]:[]
}

// Vorlagen und Gehäusebeschreibungen benutzen nur ihre eigenen Filme.
// Auf der Waffenbank stehen daneben die unabhängigen Detailproben.
export function vorfuehrproben(g){
 const liste=sonderproben(g)
 if(g.akimbo){
  const paar=paarprobe92(g)
  const bisher=paar?[...liste,paar]:liste
  return [...bisher,...zusatzproben95(g)]
 }
 const einzel=probe99(g)
 const film=zusatzprobe76(g),neu=probe105(g)??probe100(g)??vorfuehrung96(g)??vorfuehrung90(g)
 return [...(einzel?[einzel]:[]),...liste,...(film?[film]:[]),...zusatzproben81(g),...zusatzproben86(g),...zusatzproben91(g),...zusatzproben94(g),...proben101(g),...proben106(g),...proben110(g),...(neu?[neu]:[]),...proben112(g)]
}
