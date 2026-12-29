import {teile33} from './werkstatt-zubehoer.js'
// Die beiden Kits ergänzen die drei vorhandenen Gehäuse der Modelle 101–112.
// Nur die vollständige Vorlage lädt das Zubehör und die Munitionswahl mit.
import {wahl} from './werkstatt-32a.js'

function paar(name,text,modern,taktisch){
 const stufe=(gehaeuse,{load,...teile})=>({name,text,load,teile:{gehaeuse,grip:'struktur',laser:'light',...teile}})
 return {
  kitmodern:stufe('kitmodern',modern),
  kittaktik:stufe('kittaktik',{laser:'combo',detail:'plus',...taktisch})
 }
}
export const kits32b={
 cop357:paar('Kammerjoch','Schmale Seitenplatten begleiten den kippenden Vierlaufblock.',
  {load:'soft',optic:'dot',grip:'rubber',barrel:'short'},
  {load:'match',optic:'reflex',grip:'target',schaft:'light',barrel:'long',muzzle:'suppressor'}),
 martini:paar('Blockrahmen','Ein seitlicher Zeiger folgt dem Fallblock beim Öffnen.',
  {load:'match',optic:'scope',barrel:'long',grip:'leather',schaft:'wood',vorderschaft:'holz'},
  {load:'hard',optic:'prism',barrel:'sdLong',schaft:'precision',vorderschaft:'sport',support:'bipod'}),
 tkb059:paar('Salvenwiege','Drei versetzte Schieber zeigen die Reihenfolge der Läufe.',
  {load:'match',optic:'prism',barrel:'long',vorderschaft:'loch',magazine:'light',support:'angled'},
  {load:'tracer',optic:'panorama',barrel:'heavy',muzzle:'suppressor',vorderschaft:'steg',magazine:'long',schaft:'brace',support:'kurz'}),
 lemat:paar('Wechselhahn','Eine Fahne am Hahn zeigt den Wechsel zum mittleren Schrotlauf.',
  {load:'normal',optic:'dot',grip:'wood',barrel:'long'},
  {load:'hard',optic:'reflex',grip:'rubber',schaft:'light',barrel:'long'}),
 gyrojet:paar('Strahlmantel','Ein offener Laufmantel und ein markierter Innenhahn rahmen die Raketenpistole ein.',
  {load:'normal',optic:'dot',grip:'rubber',barrel:'long'},
  {load:'tracer',optic:'reflex',grip:'skeleton',schaft:'wire',magazine:'long'}),
 gm94:paar('Klappenbügel','Ein breiter Griff auf der oberen Ladeklappe hebt sich beim Nachladen.',
  {load:'signal',optic:'ladder',schaft:'fold',vorderschaft:'rippen',grip:'contour'},
  {load:'flash',optic:'ladder',schaft:'skeleton',vorderschaft:'sport',magazine:'long',barrel:'short'}),
 fg42:paar('Seitenaufnahme','Zwei Anschläge fassen das seitliche Magazin über und unter dem Schacht.',
  {load:'match',optic:'scope',barrel:'long',vorderschaft:'holz',grip:'leather',magazine:'light',fireMode:'single'},
  {load:'hard',optic:'prism',barrel:'sdHeavy',schaft:'pad',vorderschaft:'loch',magazine:'drum',support:'bipod',fireMode:'auto'}),
 ash12:paar('Schwerlastsattel','Eine breite hintere Einfassung betont das schwere Magazin.',
  {load:'hard',optic:'holo',barrel:'sd',vorderschaft:'steg',schaft:'pad',support:'vertical',fireMode:'single'},
  {load:'subsonic',optic:'thermal',barrel:'sdHeavy',vorderschaft:'sport',magazine:'long',schaft:'brace',support:'repetier',fireMode:'auto'}),
 piat:paar('Federfenster','Offene Holme geben den Blick auf die Bewegung der Feder frei.',
  {load:'armor',optic:'ladder',grip:'wood',vorderschaft:'loch',schaft:'pad'},
  {load:'emp',optic:'prism',grip:'wide',vorderschaft:'steg',barrel:'heavy',schaft:'heavy',support:'bipod'}),
 calico:paar('Wendelsattel','Der Füllstand folgt dem abnehmbaren Schraubenmagazin.',
  {load:'soft',optic:'reflex',grip:'contour',barrel:'sdShort',schaft:'wire'},
  {load:'subsonic',optic:'panorama',grip:'steep',magazine:'long',schaft:'light',barrel:'sd'}),
 f2000:paar('Kanalschutz','Die rechte Gehäuseseite zeigt den Weg zum vorderen Hülsenauswurf.',
  {load:'match',optic:'hybrid',vorderschaft:'rippen',barrel:'sdShort',magazine:'clear',support:'angled',fireMode:'single'},
  {load:'tracer',optic:'holo',vorderschaft:'steg',barrel:'sd',magazine:'long',schaft:'pad',support:'werfer',fireMode:'auto'}),
 neostead:paar('Doppelanzeige','Zwei getrennte Sichtleisten kippen mit dem Röhrenpaar nach vorn.',
  {load:'bird',optic:'holo',vorderschaft:'rippen',grip:'rubber',barrel:'long',schaft:'pad'},
  {load:'slug',optic:'panorama',vorderschaft:'sport',grip:'contour',magazine:'long',schaft:'brace',barrel:'sdShort'})
}
export const ids32b=Object.keys(kits32b)
// Nur neu aufgerufene Vorlagen tragen den Ausbau. Gespeicherte Gehäuse
// behalten ihren bisherigen Lauf, die Munition und ihre Einzelteile.
for(const id of ids32b){
 const {zubehoer,beschlag}=teile33[id]
 for(const stufe of ['kitmodern','kittaktik']){
  const c=kits32b[id][stufe].teile
  c.zubehoer=zubehoer.value
  if(stufe==='kittaktik'||!['cop357','tkb059','neostead'].includes(id))c.beschlag=beschlag.value
  if(id==='neostead'&&stufe==='kitmodern'){
   c.zubehoer='none'
   c.beschlag=beschlag.value
  }
 }
}
export const details32b={
 cop357:wahl('Kammerrand','Stahl','Vier Farbringe','Vier helle Einfassungen trennen die Kammern am offenen Block.'),
 martini:wahl('Blockstand','Zeiger','Hubskala','Die Markierungen zeigen den Weg des Fallblocks.'),
 tkb059:wahl('Salvenanzeige','Schieber','Drei Leuchtfelder','Jeder Lauf hat sein eigenes kurzes Signal.'),
 lemat:wahl('Umschaltfahne','Flach','Zweifarbig','Eine zweite Farbe macht die Stellung des Hahns deutlicher.'),
 gyrojet:wahl('Hahnfenster','Offen','Schutzbogen','Seitliche Bögen fassen den beweglichen Innenhahn ein.'),
 gm94:wahl('Klappengriff','Flach','Querbügel','Ein hoher Querbügel folgt der Ladeklappe.'),
 fg42:wahl('Magazinanschlag','Glatt','Rippenpaar','Zwei gerippte Anschläge flankieren die seitliche Aufnahme.'),
 ash12:wahl('Schachtkante','Bündig','Griffrand','Breite Backen mit farbigen Griffkanten am Magazinschacht.'),
 piat:wahl('Federweg','Schmaler Ring','Breiter Messring','Der zweite Ring läuft mit dem Federende.'),
 calico:wahl('Magazinskala','Schieber','Zehn Felder','Die Segmente zeigen den Füllstand in Zehnteln.'),
 f2000:wahl('Auswurfkanal','Glatt','Kontrollfenster','Die Messingfelder zeigen die gesammelten Hülsen vor dem Auswurf.'),
 neostead:wahl('Röhrenstand','Schieberpaar','Einzelmarken','Je eine Reihe zeigt die Belegung der linken und rechten Röhre.')
}
