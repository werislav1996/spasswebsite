// Ein Profil beschreibt die Schale und genau eine mögliche Ausstattung.
// Im Spiel bleiben Schaft, Front, Optik, Griff und Munition einzeln wählbar.
const entwurf=(name,text,teile,load)=>({name,text,teile:{grip:'struktur',...teile},...(load?{load}:{})})
const formen={
 corner:[
  entwurf('Streifenholz','Holzwangen am Träger, freies Kameragelenk.',{grip:'wood'}),
  entwurf('Nachtwache','Gedämpfte Front, Punktvisier und Lampe.',{grip:'rubber',optic:'dot',muzzle:'suppressor',laser:'light'},'subsonic'),
  entwurf('Korridor','Seitenschutz, langes Magazin und Stützgriff.',{grip:'rubber',optic:'holo',magazine:'long',support:'vertical'},'hard')],
 compound:[
  entwurf('Alpweide','Holzauflage und offene Peilkante.',{grip:'wood'}),
  entwurf('Fährte','Dunkle Aluminiumwangen mit Punktvisier.',{grip:'rubber',optic:'dot'},'marker'),
  entwurf('Lockruf','Durchbrochener Träger mit Reflexvisier.',{optic:'reflex',grip:'tape'},'decoy')],
 tvrocket:[
  entwurf('Feldglas','Holzwangen am Bediengriff.',{grip:'wood'}),
  entwurf('Fernblick','Seitenschutz und Prismenglas.',{grip:'rubber',optic:'prism',schaft:'pad'},'armor'),
  entwurf('Funkloch','Offener Rahmen und senkrechter Vordergriff.',{grip:'tape',support:'vertical',optic:'holo',laser:'on'},'emp')],
 sticky:[
  entwurf('Gussrahmen','Zwei kräftige Wangen und Holzgriff.',{grip:'wood'}),
  entwurf('Kompakt','Kurze Front mit Lampe und Punktvisier.',{grip:'tape',barrel:'short',optic:'dot',laser:'light'},'flash'),
  entwurf('Nebelbank','Verlängertes Gehäuse mit sechs Plätzen.',{grip:'tape',barrel:'long',magazine:'long',optic:'prism',support:'angled'},'smoke')],
 throwing:[
  entwurf('Nussbaum','Glatte Wangen am Wurfgriff.',{grip:'wood'}),
  entwurf('Gummiert','Matte Griffe und fünf Plätze im Wurfsatz.',{grip:'rubber',magazine:'long'}),
  entwurf('Wicklung','Kontrastbügel und gewickelter Griff.',{grip:'tape',magazine:'long'})],
 blade:[
  entwurf('Holzheft','Zwei Holzbacken und runder Knauf.',{grip:'wood'}),
  entwurf('Punkt','Seitenschutz mit Lasermodul.',{grip:'rubber',laser:'on'}),
  entwurf('Nachtpfad','Offener Griffkorb mit Arbeitslicht.',{grip:'tape',laser:'light'})],
 saw:[
  entwurf('Forst','Wangen aus Holz am Motorgehäuse.',{grip:'wood'}),
  entwurf('Dauereinsatz','Schutzrippen und grosser Tank.',{grip:'rubber',magazine:'long'}),
  entwurf('Rennsäge','Offener Motorschutz und gewickelter Griff.',{grip:'tape',magazine:'long'})],
 mortar:[
  entwurf('Passhöhe','Holzgriff und Leitervisier.',{grip:'wood',optic:'ladder'}),
  entwurf('Höhenzug','Zweibein und Rotpunkt.',{grip:'tape',support:'bipod',optic:'dot',laser:'on'},'smoke'),
  entwurf('Blitzlicht','Leichter Schaft und gekreuzte Seitenstreben.',{grip:'rubber',schaft:'skeleton',optic:'dot',laser:'light'},'flash')],
 cop357:[
  entwurf('Kurze Wangen','Abgesetzte Griffwangen unter dem kompakten Kippblock. Die obere Kante bleibt offen.',{barrel:'short',grip:'wood'}),
  entwurf('Stegrahmen','Schmale Längsstege mit durchbrochenem Querjoch. Der Punkt folgt dem angekippten Laufblock.',{optic:'dot',laser:'on',grip:'target'},'match'),
  entwurf('Viererkarabiner','Die offenen Stege kippen mit dem Vierlaufblock. Die Drahtstütze lässt sich einschieben.',{optic:'panorama',barrel:'long',schaft:'draht',vorderschaft:'steg',laser:'combo'},'hard')],
 martini:[
  entwurf('Langholz','Geölte Wangen mit zwei metallenen Laufringen. Die Fallblocköffnung bleibt frei.',{vorderschaft:'holz',barrel:'long'}),
  entwurf('Standgewehr','Abgestufter Unterzug und breite Auflage vor dem Fallblock.',{schaft:'precision',optic:'variable',vorderschaft:'sport',barrel:'precision',muzzle:'brake',support:'bipod',laser:'on'},'match'),
  entwurf('Fachwerkschaft','Die kurze Schulterstütze lässt den Hebel frei. Ein Kurzgriff sitzt unter den vorderen Streben.',{schaft:'stumpf',optic:'prism',barrel:'heavy',laser:'light',muzzle:'linear',support:'kurz',grip:'target'},'fire')],
 tkb059:[
  entwurf('Dreierwiege','Drei Längsprofile fassen die breite Front. Der Schacht hinter dem Griff bleibt offen.',{grip:'rubber',barrel:'long'}),
  entwurf('Dreibogen','Die obere Brücke wächst aus zwei schrägen Streben. Gerippte Flanken fassen das Laufbündel.',{optic:'holo',barrel:'heavy',schaft:'pad',support:'vertical',magazine:'long',laser:'combo'},'tracer'),
  entwurf('Fächergehäuse','Der transparente Block zeigt drei Reihen. Jede Salve nimmt eine Patronengruppe aus dem Magazin.',{optic:'hybrid',barrel:'short',support:'schraeg',schaft:'brace',magazine:'clear',laser:'on'},'hard')],
 lemat:[
  entwurf('Sattelrahmen','Geschwungene Rahmenwangen laufen seitlich an der Trommel vorbei. Der Hahn bleibt frei.',{grip:'wood',barrel:'long'}),
  entwurf('Zwillingssteg','Die zwei Läufe tragen eine gemeinsame kantige Einfassung mit separaten Stegen.',{grip:'rubber',barrel:'short',laser:'on',optic:'dot'},'hard'),
  entwurf('Revolverkarabiner','Die offenen Streben umfassen beide Läufe. Die Drahtstütze fährt hinter dem Griff ein.',{barrel:'long',schaft:'draht',optic:'panorama',laser:'light',vorderschaft:'steg',grip:'leather'},'match')],
 gyrojet:[
  entwurf('Schlitzblech','Seitliche Längsschlitze lassen das runde Innenrohr zwischen zwei schmalen Holmen erkennen.',{grip:'wood'}),
  entwurf('Kühlrippen','Versetzte Rippen umfassen die vordere Hälfte der Pistole. Das obere Gehäuse bleibt fest.',{optic:'dot',barrel:'short',laser:'combo',magazine:'long'},'tracer'),
  entwurf('Strahlkarabiner','Unter dem gerippten Laufmantel bleibt die Mündung frei. Der Grifftrichter führt das lange Magazin.',{barrel:'long',schaft:'wire',grip:'funnel',magazine:'stick',optic:'reflex',laser:'on',vorderschaft:'rippen'},'explosive')],
 gm94:[
  entwurf('Rohrsattel','Halbrunde Seitenbacken stützen die obere Röhre am hinteren Ende ab.',{vorderschaft:'holz',optic:'ladder'}),
  entwurf('Kurzwerfer','Eine kurze, abgekantete Manschette umschliesst den festen Teil hinter dem Pumpengriff.',{barrel:'short',schaft:'none',optic:'dot',laser:'on',vorderschaft:'rippen'},'flash'),
  entwurf('Doppeljoch','Die Sichtöffnung zeigt die Granaten unter der Ladeklappe. Der Kurzgriff fährt mit dem Schlitten vor.',{magazine:'clear',schaft:'draht',barrel:'long',laser:'combo',optic:'holo',vorderschaft:'sport',support:'kurz'},'smoke')],
 fg42:[
  entwurf('Schaftblende','Zweigeteilte Holzschalen mit Laufringen. Der seitliche Magazinwechsel bleibt frei.',{vorderschaft:'holz',grip:'wood'}),
  entwurf('Fallschirmjäger','Kompakte Front mit gekantetem Blechmantel. Die linke Seite ist am Magazinschacht ausgespart.',{schaft:'none',barrel:'short',optic:'panorama',support:'none',magazine:'light',muzzle:'flash',laser:'combo'},'tracer'),
  entwurf('Brückenchassis','Das gebogene Magazin verlässt den seitlichen Schacht in einem Bogen. Die Schulterstütze fährt gerade ein.',{barrel:'precision',support:'angled',schaft:'draht',magazine:'curve',optic:'variable',muzzle:'brake',laser:'on'},'match')],
 ash12:[
  entwurf('Breitmantel','Eine gerundete Hülle endet an einer breiten Laufmanschette. Zwei Holme fassen das Heck.',{vorderschaft:'rippen'}),
  entwurf('Hausrahmen','Die Front endet in einer kurzen, gerippten Stirnwand. Der Schacht nimmt auch die breite Trommel auf.',{barrel:'short',optic:'holo',support:'kurz',magazine:'drum',muzzle:'brake',laser:'combo'},'hard'),
  entwurf('Keilbrücke','Der hintere Schacht trägt eine Doppeltrommel. Der Brückengriff bleibt vor dem Hauptgriff frei.',{barrel:'heavy',optic:'thermal',schaft:'heavy',support:'bridge',magazine:'twin',muzzle:'suppressor',laser:'on'},'subsonic')],
 piat:[
  entwurf('Rohrschellen','Stählerne Spannbänder fassen das Federrohr hinter der offenen Lademulde.',{optic:'ladder',grip:'wood'}),
  entwurf('Rippenwanne','Eine breite Auflage und mehrere Querstege versteifen die Unterseite der Lademulde.',{barrel:'short',optic:'dot',laser:'on',schaft:'pad',vorderschaft:'rippen'},'armor'),
  entwurf('Feldlafette','Die offene Mulde bleibt von oben zugänglich. Vor dem Formgriff sitzt eine breite Holzauflage.',{barrel:'heavy',optic:'panorama',schaft:'brace',support:'bipod',laser:'combo',grip:'target',vorderschaft:'holz'},'emp')],
 calico:[
  entwurf('Halbschale','Die flache Schale läuft unter dem abnehmbaren Schneckenmagazin durch.',{grip:'rubber'}),
  entwurf('Kurzspindel','Abgeschrägte Flanken mit kurzen Kühlrippen unter dem Magazinsattel.',{barrel:'short',optic:'dot',grip:'steep',laser:'combo',muzzle:'suppressor'},'subsonic'),
  entwurf('Spindelkarabiner','Die transparente Schnecke zeigt die spiralförmige Ladung. Beim Wechsel hebt die Hand den ganzen Zylinder an.',{barrel:'long',schaft:'draht',magazine:'clear',optic:'holo',muzzle:'linear',laser:'on'},'tracer')],
 f2000:[
  entwurf('Rundrücken','Eine flach gewölbte Flanke führt den Handschutz in die Schulterpartie über. Die Auswurfrinne bleibt offen.',{grip:'contour',magazine:'clear'}),
  entwurf('Kanalschale','Abgestufte kurze Wangen lassen vorne rechts Platz für den Hülsenkanal.',{barrel:'short',optic:'hybrid',schaft:'pad',support:'kurz',magazine:'drum',muzzle:'flash',laser:'combo'},'tracer'),
  entwurf('Freiträger','Der Unterbogen bleibt auch mit den beiden Trommeln am Heck offen. Die Hülsen verlassen das Gehäuse vorn.',{barrel:'precision',optic:'thermal',support:'schraeg',magazine:'twin',muzzle:'suppressor',laser:'on'},'match')],
 neostead:[
  entwurf('Doppelsattel','Kurze Rippen unter den Magazinröhren führen zum hölzernen Pumpgriff.',{vorderschaft:'holz'}),
  entwurf('Tiefbett','Eine flache Wanne fasst den Bereich hinter der Vorwärtspumpe. Die Röhren können gemeinsam ausschwenken.',{barrel:'short',optic:'holo',schaft:'pad',vorderschaft:'rippen',muzzle:'brake',laser:'combo'},'slug'),
  entwurf('Gabelheck','Die beiden Sichtröhren kippen gemeinsam auf. Der Vordergriff bewegt sich beim Repetieren mit.',{barrel:'long',magazine:'clear',optic:'hybrid',schaft:'brace',vorderschaft:'sport',muzzle:'suppressor',laser:'light',support:'vertical'},'bird')]
}
export const rahmen112={},klassisch112={},modern112={},frei112={}
for(const [id,varianten] of Object.entries(formen)){
 const rahmen=rahmen112[id]={}
 for(const [j,gruppe] of [klassisch112,modern112,frei112].entries()){
  const key=['klassik112','modern112','frei112'][j]
  const v=varianten[j]
  v.teile.gehaeuse=key
  gruppe[id]=v
  rahmen[key]=[v.name,v.text]
 }
}
