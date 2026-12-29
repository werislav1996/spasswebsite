import {proben36} from './werkstatt-36.js'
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
// Die beiden neuen Kitstufen nutzen dieselben Kameras. Die Spielzeit
// bleibt auch bei der Dreiersalve unverändert, nur der Player läuft langsamer.
const nachwuchs={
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
export const detailProben={...proben36,...proben32c,...proben32d}
export function sonderproben(g){
 if(g.gehaeuse==='frei112'&&Object.hasOwn(freiesGehäuse,g.id))return [freiesGehäuse[g.id]]
 if((g.gehaeuse==='kitmodern'||g.gehaeuse==='kittaktik')&&Object.hasOwn(nachwuchs,g.id))return [nachwuchs[g.id]]
 if(g.gehaeuse==='frei32')return frei[g.id]??[]
 if(g.gehaeuse==='kittaktik'&&g.detail==='plus'&&Object.hasOwn(detailProben,g.id))return [detailProben[g.id]]
 if(g.gehaeuse==='kittaktik')return kit[g.id]??[]
 return []
}
