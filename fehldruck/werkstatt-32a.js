// Die freien Entwürfe ergänzen die acht Modelle aus 2.8. Sie werden wie
// alle anderen Vorlagen auf die bestehende Modellnummer angewendet.
function frei(name,text,load,teile){
 return {name,text,load,teile:{gehaeuse:'frei32',optic:'iron',...teile}}
}
export const frei32={
 double:frei('Heller Nussbaum','Helles Sportholz und eine feine Schiene über den Läufen. Beim Öffnen werden die beiden Kammern einzeln sichtbar.','bird',
  {barrel:'long',schaft:'walnut',grip:'wood',fireMode:'single'}),
 w1887:frei('Sattelleder','Die Einzelwaffe hat eine abgenutzte Brünierung und einen lederumwickelten Bügel. In der Seitenansicht ist der ganze Hebelweg zu sehen.','slug',
  {schaft:'wood',grip:'leather',barrel:'long'}),
 hs10:frei('Nachtstreife','Der Tragebügel schützt die integrierte Leuchte. Die Lichtprobe zeigt den Kegel in dunkler Umgebung.','normal',
  {laser:'light',grip:'rubber',vorderschaft:'rippen'}),
 m1911:frei('Zweifarbige Sportausführung','Ein heller Sportschlitten, eine kontrastreiche Kimme und gemaserte Griffschalen. Beim Prüfen siehst du den Schlittenfang.','match',
  {grip:'wood',slide:'match',barrel:'precision'}),
 mp40:frei('Dunkle Griffschalen','Die Gelenke der Drahtstütze zeigen blank geriebene Kanten. Beim Prüfen klappt die Stütze hörbar um.','normal',
  {schaft:'wire',geklappt:true,grip:'struktur'}),
 garand:frei('Schiessstandholz','Ein gepflegter Holzschaft mit feiner Maserung. Vergleiche den Ping beim letzten Schuss mit dem vorzeitigen Clipwechsel.','match',
  {schaft:'wood',grip:'wood',vorderschaft:'holz'}),
 stg44:frei('Geprägtes Blech','Der schlichte Holzschaft hebt die gestanzten Rippen am Gehäuse hervor. Drehe das Modell, um die geprägten Kanten zu sehen.','hard',
  {schaft:'wood',grip:'wood',fireMode:'single'}),
 mg34:frei('Offene Gurtführung','Die Draufsicht zeigt Gurt und Zuführung beim Wechsel. Die einzelnen Glieder bewegen sich mit dem Verschluss.','tracer',
  {schaft:'wood',grip:'leather',magazine:'standard',support:'bipod'})
}

// Ein zusätzlicher Beschlag je Kit-II-Modell. Das erste Element bewahrt
// die bisherige Darstellung. Das Fach bleibt unabhängig von «Ausbau».
export function wahl(label,standard,plus,hint){
 return {label,options:[
  {value:'standard',label:standard,hint:'Ursprüngliche Ausführung des taktischen Kits.'},
  {value:'plus',label:plus,hint}
 ]}
}
export const details32={
 carbine:wahl('Handschutz','Langer Mantel','Kurzschutz','Kürzere Front mit versetzter Stützhand. Das gewählte Griffprofil bleibt erhalten.'),
 sg550:wahl('Diopter','Offen','Schutzbügel','Ein Bügel schützt das Visier. Die offene Visierung zeigt die Form besonders gut.'),
 scar:wahl('Wangenauflage','Flach','Profilpolster','Die profilierte Auflage folgt dem gewählten Schaft.'),
 g28:wahl('Sichtprüfung','Kurzprüfung','Detailprüfung','Prüfe Wangenauflage und Seitenoptik in einer ausführlichen Bewegung.'),
 bow:wahl('Bolzenanzeige','Ladestreifen','Sortenmarken','Eigene Zeichen unterscheiden die Bolzenarten und leere Plätze.'),
 taser:wahl('Trainingsanzeige','Statusleiste','Doppelsymbol','Getrennte Symbole für Kartusche und Ladung.'),
 gatling:wahl('Rotorpult','Balken','Doppelzeiger','Zwei Zeiger zeigen Wärme und Drehzahl bis zum Stillstand.'),
 rocket:wahl('Rohrblende','Dunkel','Kupferlamellen','Kupferfarbene Lamellen und bewegliche Details am Werfer.'),
 quad:wahl('Rohrmarken','Statusfähnchen','Nummerntafeln','Vier Ziffern machen belegte Rohre auch ohne Farbunterschiede erkennbar.'),
 xm25:wahl('Anzeige','Standard','Hochkontrast','Helle Markierungen auf dunklem Grund, unabhängig von der Optik.'),
 nail:wahl('Kassettenskala','Unmarkiert','Füllskala','Die Skala zeigt den Vorrat beim Prüfen und beim Wechsel.'),
 rivet:wahl('Druckanzeige','Druckfeld','Zeigermanometer','Der mechanische Zeiger folgt dem Druck beim Auslösen.'),
 flamer:wahl('Tankanzeige','Strichskala','Segmentanzeige','Grosse Segmente zeigen den verbleibenden Vorrat.'),
 bar:wahl('Griffschutz','Seriensatz','Schlaufe und Kappe','Textilschlaufe und Gummikappe gemeinsam montieren.'),
 shield:wahl('Fensterrahmen','Flachrahmen','Schutzrahmen','Die Verstärkung folgt dem Sichtfenster. Die Lichtleiste bleibt separat wählbar.'),
 harpoon:wahl('Rollenmarken','Leuchtring','Sektoren','Kontrastfelder machen die Drehung der Seilrolle sichtbar.')
}
details32.bar.options.splice(1,0,
 {value:'band',label:'Nur Schlaufe',hint:'Textilschlaufe am Griff, freies Ende.'},
 {value:'kappe',label:'Nur Kappe',hint:'Gummikappe am Griffende ohne Schlaufe.'})
export const ids32a=[...Object.keys(frei32),...Object.keys(details32)]
export const hatDetail=id=>Object.hasOwn(details32,id)
