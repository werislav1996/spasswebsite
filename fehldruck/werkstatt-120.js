import {wahl} from './werkstatt-32a.js'

// Beide Kits sind vollständige Vorlagen. Das Gehäuse und das Instrument
// lassen sich auch separat wählen, ohne die Munitionssorte zu ändern.
const k=(name,text,leicht,einsatz)=>{
 const stufe=(gehaeuse,{load='normal',...teile})=>({name,text,load,teile:{gehaeuse,...teile}})
 return {
  kitmodern:stufe('kitmodern',{grip:'rubber',...leicht}),
  kittaktik:stufe('kittaktik',{grip:'tape',detail:'plus',...einsatz})
 }
}
export const kits120={
 corner:k('Winkelanzeige','Seitenschutz mit Anzeige der Kamerastellung.',
  {optic:'dot',laser:'light',schaft:'pad',load:'match'},
  {optic:'holo',muzzle:'suppressor',laser:'combo',support:'angled',magazine:'long',load:'subsonic'}),
 compound:k('Zugmesser','Verstärktes Mittelstück mit seitlicher Zugskala.',
  {optic:'dot',load:'marker'},{optic:'reflex',load:'explosive'}),
 tvrocket:k('Flugkontrolle','Eine Verriegelung fasst die Statusanzeige am Rohr.',
  {optic:'prism',laser:'light',load:'emp'},{optic:'holo',laser:'combo',schaft:'pad',support:'vertical',load:'armor'}),
 sticky:k('Sechserleiste','Seitlicher Ladungszähler mit sechs Feldern.',
  {optic:'dot',laser:'light',load:'smoke'},{optic:'holo',laser:'combo',support:'vertical',magazine:'long',load:'flash'}),
 throwing:k('Wurfsatz','Verstärkte Griffkante und Anzeige der verbleibenden Messer.',
  {grip:'wood',magazine:'long'},{magazine:'long'}),
 blade:k('Spannfenster','Ein Kontrollfenster zeigt die Verfügbarkeit der Federklinge.',
  {laser:'light'},{laser:'combo'}),
 saw:k('Tankuhr','Seitlicher Tankschutz mit Füllstand in zehn Schritten.',
  {grip:'rubber'},{magazine:'long'}),
 mortar:k('Bogenwahl','Am Rohr zeigt ein Umschalter die gewählte Flugbahn.',
  {optic:'dot',laser:'light',schaft:'pad',load:'smoke'},
  {optic:'ladder',laser:'combo',support:'bipod',schaft:'skeleton',load:'gas'})
}
export const details120={
 corner:wahl('Winkel','Blinddeckel','Richtungsanzeige','Links, geradeaus oder rechts entsprechend dem Kameragelenk.'),
 compound:wahl('Sehnenzug','Glatte Wange','Zugskala','Die Skala füllt sich beim Spannen.'),
 tvrocket:wahl('Startkontrolle','Deckel','Bereitschaft','Das Feld leuchtet bei eingesetzter Rakete.'),
 sticky:wahl('Ladungen','Einfassung','Sechs Felder','Jede geladene Haftladung hat ein eigenes Feld.'),
 throwing:wahl('Messersatz','Glatte Wange','Fünf Kerben','Zeigt die noch verfügbaren Messer.'),
 blade:wahl('Feder','Abdeckung','Spannfenster','Die Markierung erlischt nach dem Auslösen.'),
 saw:wahl('Tank','Schutzblech','Tankanzeige','Zehn Felder zeigen den Treibstoffvorrat.'),
 mortar:wahl('Flugbahn','Abdeckung','Winkelmarken','Die untere Marke steht für den flachen Bogen.')
}
