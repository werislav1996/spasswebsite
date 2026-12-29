import {wahl} from './werkstatt-32a.js'

// Auch die besonderen Baugruppen benutzen dieselben zwei Zubehörplätze
// wie der übrige Bestand. Die Varianten sind frei editierbare Startpunkte.
const paar=(name,text,teil1,teil2)=>{
 const kit=(gehaeuse,{load='normal',...teile})=>({name,text,load,teile:{gehaeuse,...teile}})
 return {
  kitmodern:kit('kitmodern',{grip:'rubber',laser:'light',...teil1}),
  kittaktik:kit('kittaktik',{grip:'struktur',laser:'combo',detail:'plus',...teil2})
 }
}
export const kits136={
 chronos:paar('Fokusrahmen','Die Fokuszelle senkt den Verbrauch. Die Brücke beruhigt die Pistole.',
  {extra:'fassung',optic:'dot',magazine:'clear',zubehoer:'fokus',load:'match'},
  {extra:'gegengewicht',schaft:'draht',optic:'reflex',magazine:'stick',barrel:'long',muzzle:'suppressor',zubehoer:'fokus',beschlag:'bruecke',load:'subsonic'}),
 gaemse:paar('Kletterrolle','Die Winde beschleunigt den Zug. Der Greifkopf erweitert die Reichweite.',
  {extra:'eisgriff',optic:'dot',support:'angled',zubehoer:'winde'},
  {extra:'felszahn',optic:'holo',schaft:'light',support:'vertical',zubehoer:'winde',beschlag:'haken'}),
 javelin:paar('Sucherhaube','Der Sensor fasst Ziele schneller. Die Haube schützt die Sicht auf den Sucher.',
  {extra:'tubus',optic:'prism',support:'kurz',zubehoer:'sensor'},
  {extra:'rippenblock',optic:'thermal',support:'vertical',schaft:'pad',zubehoer:'sensor',beschlag:'schirm',load:'armor'}),
 intervention:paar('Distanzbrücke','Der Höhenanschlag stabilisiert den Kopf. Der Windmesser ergänzt das Absehen.',
  {extra:'stegbuegel',magazine:'clear',optic:'scope',muzzle:'brake',zubehoer:'cheek',load:'match'},
  {extra:'mulde',optic:'scope',zoom:1,magazine:'long',schaft:'pad',barrel:'precision',muzzle:'suppressor',zubehoer:'cheek',beschlag:'wind',load:'hard'}),
 tomahawk:paar('Fangriemen','Die Schlaufe erleichtert das Bergen des Beils und der Trichter den Magazinwechsel.',
  {extra:'hammerbeil',support:'holm',optic:'dot',zubehoer:'schlaufe',magazine:'clear'},
  {extra:'doppelbeil',support:'esche',optic:'reflex',magazine:'long',muzzle:'brake',zubehoer:'schlaufe',beschlag:'trichter',load:'hard'}),
 billard:paar('Winkelbogen','Die Richtleiste hilft bei Abprallern. Das Schulterpolster dämpft den Rückstoss.',
  {extra:'speichen',barrel:'short',optic:'ladder',support:'angled',zubehoer:'richt'},
  {extra:'block',barrel:'long',optic:'holo',schaft:'pad',support:'vertical',zubehoer:'richt',beschlag:'polster',load:'flash'}),
 hornisse:paar('Funkkoffer','Die Richtantenne erweitert den Flugradius. Der Zusatzakku verlängert den Flug.',
  {extra:'sprint',optic:'dot',zubehoer:'antenne'},
  {extra:'fachwerk',optic:'reflex',zubehoer:'antenne',beschlag:'akku',load:'emp'}),
 m2:paar('Lafettenträger','Die Führung verringert die Streuung. Der Schild schützt beim aufgestellten Einsatz von vorn.',
  {extra:'kufe',optic:'holo',magazine:'light',zubehoer:'schiene',load:'tracer'},
  {extra:'gitterbein',optic:'prism',schaft:'pad',magazine:'long',barrel:'heavy',muzzle:'brake',support:'bipod',zubehoer:'schiene',beschlag:'schild',load:'hard'})
}
export const details136={
 chronos:wahl('Fokuszelle','Schlicht','Fokusskala','Bis zu fünf Marken leuchten in der Fokuszelle. Ausserhalb des Fokus zeigt die Skala den Munitionsstand.'),
 gaemse:wahl('Spule','Geschlossen','Seilfenster','Beim Zug wandert die Markierung mit der Winde.'),
 javelin:wahl('Zielsucher','Dunkel','Sucherring','Der Ring füllt sich während der Zielerfassung.'),
 intervention:wahl('Höhenturm','Glatt','Nullmarke','Eine hervorgehobene Marke zeigt die eingestellte Distanz.'),
 tomahawk:wahl('Beilhalter','Schlicht','Fangmarke','Die Marke erlischt, solange das Beil unterwegs ist.'),
 billard:wahl('Richtleiste','Glatt','Winkelskala','Beim direkten Schuss bleibt nur der mittlere Teilstrich sichtbar.'),
 hornisse:wahl('Handgerät','Schlicht','Ladebalken','Die Balken zeigen die restliche Flugzeit.'),
 m2:wahl('Gurtkasten','Geschlossen','Gurtfenster','Markierungen am Gurtkasten zeigen den Vorrat.')
}
export const zubehoer136={
 chronos:[['fokus','Fokuszelle','Bei markierten Treffern bleibt mehr Bullet Time übrig.'],['bruecke','Stabilisierungsbrücke','Verringert den Rückstoss bei schnellen Folgeschüssen.']],
 gaemse:[['winde','Schnellwinde','Die Winde zieht Martin schneller zum Haken.'],['haken','Weitwurfhaken','Erreicht weiter entfernte Haltepunkte.']],
 javelin:[['sensor','Zusatzsensor','Erfasst Fahrzeuge schneller.'],['schirm','Sucherhaube','Hält die Erfassung länger, wenn das Ziel kurz verschwindet.']],
 intervention:[['cheek','Höhenanschlag','Verringert das Schwanken beim Zielen.'],['wind','Windmesser','Ergänzt die Zielhilfe auf grosse Entfernung.']],
 tomahawk:[['schlaufe','Bergeschlaufe','Grösserer Radius beim Aufnehmen des Beils.'],['trichter','Ladetrichter','Führt das Pistolenmagazin schneller ein.']],
 billard:[['richt','Richtleiste','Verbessert die Vorschau der Flugbahn.'],['polster','Schulterpolster','Verringert den Rückstoss.']],
 hornisse:[['antenne','Richtantenne','Erweitert den Einsatzradius der Drohne.'],['akku','Zusatzakku','Verlängert die Flugzeit der Drohne.']],
 m2:[['schiene','Führungsschiene','Verringert die Streuung.'],['schild','Lafettenschild','Verringert bei aufgestellter M2 den Schaden von vorn.']]
}
