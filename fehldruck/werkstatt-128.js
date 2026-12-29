import {wahl} from './werkstatt-32a.js'

// Kit I und II benutzen die normalen Speicherwege des Grundmodells.
const paar=(name,text,leicht,schwer)=>{
 const profil=(gehaeuse,{load='normal',...teile})=>({name,text,load,teile:{gehaeuse,...teile}})
 return {
  kitmodern:profil('kitmodern',{grip:'rubber',laser:'light',...leicht}),
  kittaktik:profil('kittaktik',{grip:'struktur',laser:'combo',detail:'plus',...schwer})
 }
}
export const kits128={
 luchs:paar('Sehnenfenster','Die Zuführung bleibt durch den Rahmen sichtbar.',
  {optic:'dot',magazine:'clear',zubehoer:'sehne',load:'marker'},
  {optic:'prism',fireMode:'pump',barrel:'heavy',magazine:'long',support:'angled',beschlag:'dampfer',load:'heavy'}),
 nitro:paar('Laufpaar','Getrennte Kammern und eine starke Schulterauflage.',
  {optic:'dot',schaft:'pad',zubehoer:'halter',load:'hard'},
  {optic:'scope',schaft:'skeleton',barrel:'heavy',muzzle:'brake',beschlag:'mantel',fireMode:'both',load:'heavy'}),
 rsh12:paar('Karabinerrahmen','Langer Lauf, Schulterstütze und Griff unter der Front.',
  {optic:'reflex',barrel:'long',schaft:'fold',zubehoer:'speedloader'},
  {optic:'prism',barrel:'long',schaft:'factory',support:'vertical',muzzle:'suppressor',zubehoer:'speedloader',load:'match'}),
 judge:paar('Wechselladung','Jede Trommelposition erhält eine separat gewählte Ladung.',
  {optic:'dot',zubehoer:'speedloader',load:'buck'},
  {optic:'reflex',zubehoer:'speedloader',beschlag:'etui',kammer1:'normal',kammer2:'buck',kammer3:'buck',kammer4:'dragon',kammer5:'explosive'}),
 alien:paar('Wettkampfbrücke','Der Verschluss läuft unter der festen Visierung.',
  {optic:'dot',zubehoer:'trichter',magazine:'long',load:'match'},
  {optic:'reflex',magazine:'stick',muzzle:'brake',zubehoer:'trichter',beschlag:'bruecke',load:'match'}),
 axe:paar('Drehbügel','Der vergrösserte Unterhebel führt die Drehbewegung.',
  {optic:'dot',magazine:'long',beschlag:'halter',load:'slug'},
  {akimbo:true,barrel:'short',zubehoer:'spin',load:'dragon'}),
 af2011:paar('Zwillingsblock','Die beiden Auswurffenster bleiben frei.',
  {optic:'reflex',muzzle:'suppressor',magazine:'long',load:'subsonic'},
  {akimbo:true,magazine:'stick',zubehoer:'trichter',beschlag:'doppelpunkt',muzzle:'brake'}),
 snake:paar('Doppelzuführung','Beide Ladungen und Magazine sind separat ablesbar.',
  {optic:'holo',fireMode:'auto',magazine:'clear',support:'angled',links:'normal',rechts:'tracer'},
  {optic:'hybrid',schaft:'pad',barrel:'heavy',fireMode:'both',support:'vertical',zubehoer:'fenster',beschlag:'buegel',links:'normal',rechts:'fire'})
}
export const details128={
 luchs:wahl('Bolzenzuführung','Glatt','Sperrklinke und Andruckrolle','Die Klinke folgt dem Spannhebel. Die Rolle wandert mit dem Bolzenvorrat.'),
 nitro:wahl('Kammern','Dunkel','Geteilte Auszieher','Beim Abkippen laufen beide Auszieher aus. Die Messingstifte zeigen die belegten Kammern.'),
 rsh12:wahl('Hahnmechanik','Glatte Wange','Geriffelte Hahnwippe','Die Wippe folgt dem Hahn. Fünf Stifte zeigen die verbleibenden Patronen.'),
 judge:wahl('Trommel','Schlicht','Fünferkranz mit Rastfeder','Der Kranz dreht mit der Trommel. Fehlende Messingstifte kennzeichnen leere Kammern.'),
 alien:wahl('Visierbrücke','Offen','Brückengleiter','Unter der feststehenden Brücke gleitet eine geriffelte Zunge mit dem Schlitten zurück.'),
 axe:wahl('Unterhebel','Blank','Bügelnocken','Der Nocken mit Lederauflage dreht sich beim Repetieren um die Achse des Unterhebels.'),
 af2011:wahl('Zwillingsblock','Glatt','Zwei Federpakete','Beim Rücklauf werden beide Federn gestaucht. Die Anschläge sinken am leeren Magazin ein.'),
 snake:wahl('Magazinschacht','Offen','Getrennte Magazinwippen','Beim Wechsel schwenkt jeweils eine Wippe aus. Die Stifte folgen beiden Füllständen getrennt.')
}
