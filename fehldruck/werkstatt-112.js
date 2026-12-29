// Ein Profil beschreibt die Schale und genau eine mögliche Ausstattung.
// Im Spiel bleiben Schaft, Front, Optik, Griff und Munition einzeln wählbar.
const entwurf=(name,text,teile,load)=>({name,text,teile:{grip:'struktur',...teile},...(load?{load}:{})})
const formen={
 cop357:[
  entwurf('Kurze Wangen','Abgesetzte Griffwangen unter dem kompakten Kippblock. Die obere Kante bleibt offen.',{barrel:'short',grip:'wood'}),
  entwurf('Stegrahmen','Schmale Längsstege mit durchbrochenem Querjoch. Der Punkt folgt dem angekippten Laufblock.',{optic:'dot',laser:'on',grip:'target'},'match'),
  entwurf('Viererkarabiner','Zwei nach hinten auslaufende Dreiecke umfassen den Griff. Der Laufblock bleibt frei schwenkbar.',{optic:'reflex',barrel:'long',schaft:'light',laser:'combo'},'hard')],
 martini:[
  entwurf('Langholz','Geölte Wangen mit zwei metallenen Laufringen. Die Fallblocköffnung bleibt frei.',{vorderschaft:'holz',barrel:'long'}),
  entwurf('Standgewehr','Abgestufter Unterzug und breite Auflage vor dem Fallblock.',{schaft:'precision',optic:'variable',vorderschaft:'sport',barrel:'precision',muzzle:'brake',support:'bipod',laser:'on'},'match'),
  entwurf('Fachwerkschaft','Offene Dreiecksstreben unter dem Lauf. Am Schafthals läuft die Verstrebung flach aus.',{schaft:'skeleton',optic:'prism',barrel:'short',laser:'light',muzzle:'flash'},'fire')],
 tkb059:[
  entwurf('Dreierwiege','Drei Längsprofile fassen die breite Front. Der Schacht hinter dem Griff bleibt offen.',{grip:'rubber',barrel:'long'}),
  entwurf('Dreibogen','Die obere Brücke wächst aus zwei schrägen Streben. Gerippte Flanken fassen das Laufbündel.',{optic:'holo',barrel:'heavy',schaft:'pad',support:'vertical',magazine:'long',laser:'combo'},'tracer'),
  entwurf('Fächergehäuse','Gestaffelte Flügel ziehen sich von den Aussenläufen zum Hinterteil. Vorne sitzt ein offener Handstopp.',{optic:'hybrid',barrel:'short',support:'bridge',schaft:'brace',magazine:'light',laser:'on'},'hard')],
 lemat:[
  entwurf('Sattelrahmen','Geschwungene Rahmenwangen laufen seitlich an der Trommel vorbei. Der Hahn bleibt frei.',{grip:'wood',barrel:'long'}),
  entwurf('Zwillingssteg','Die zwei Läufe tragen eine gemeinsame kantige Einfassung mit separaten Stegen.',{grip:'rubber',barrel:'short',laser:'on',optic:'dot'},'hard'),
  entwurf('Revolverkarabiner','Langer Unterzug und offen verstrebter Vorderschaft am Doppellauf.',{barrel:'long',schaft:'wood',optic:'reflex',laser:'light'},'match')],
 gyrojet:[
  entwurf('Schlitzblech','Seitliche Längsschlitze lassen das runde Innenrohr zwischen zwei schmalen Holmen erkennen.',{grip:'wood'}),
  entwurf('Kühlrippen','Versetzte Rippen umfassen die vordere Hälfte der Pistole. Das obere Gehäuse bleibt fest.',{optic:'dot',barrel:'short',laser:'combo',magazine:'long'},'tracer'),
  entwurf('Strahlkarabiner','Ein Rohrbügel reicht von der Stirnseite bis zur Schaftwurzel. Der Griffschacht bleibt zugänglich.',{barrel:'long',schaft:'wire',grip:'skeleton',optic:'reflex',laser:'on'},'explosive')],
 gm94:[
  entwurf('Rohrsattel','Halbrunde Seitenbacken stützen die obere Röhre am hinteren Ende ab.',{vorderschaft:'holz',optic:'ladder'}),
  entwurf('Kurzwerfer','Eine kurze, abgekantete Manschette umschliesst den festen Teil hinter dem Pumpengriff.',{barrel:'short',schaft:'none',optic:'dot',laser:'on',vorderschaft:'rippen'},'flash'),
  entwurf('Doppeljoch','Zwei offene Joche verbinden Griffsattel und Schulteransatz. Die Front kann frei vorlaufen.',{magazine:'long',schaft:'skeleton',barrel:'long',laser:'combo',optic:'holo',vorderschaft:'sport'},'smoke')],
 fg42:[
  entwurf('Schaftblende','Zweigeteilte Holzschalen mit Laufringen. Der seitliche Magazinwechsel bleibt frei.',{vorderschaft:'holz',grip:'wood'}),
  entwurf('Fallschirmjäger','Kompakte Front mit gekantetem Blechmantel. Die linke Seite ist am Magazinschacht ausgespart.',{schaft:'none',barrel:'short',optic:'panorama',support:'none',magazine:'light',muzzle:'flash',laser:'combo'},'tracer'),
  entwurf('Brückenchassis','Die lange vordere Strebe endet in einem abgestützten Laufjoch. Oberhalb des Magazins bleibt die Schiene durchgehend.',{barrel:'precision',support:'bipod',schaft:'skeleton',magazine:'long',optic:'variable',muzzle:'brake',laser:'on'},'match')],
 ash12:[
  entwurf('Breitmantel','Eine gerundete Hülle endet an einer breiten Laufmanschette. Zwei Holme fassen das Heck.',{vorderschaft:'rippen'}),
  entwurf('Hausrahmen','Die Front endet in einer kurzen, gerippten Stirnwand. Der Schacht nimmt auch die breite Trommel auf.',{barrel:'short',optic:'holo',support:'kurz',magazine:'drum',muzzle:'brake',laser:'combo'},'hard'),
  entwurf('Keilbrücke','Eine schräg ansteigende Frontlinie und tiefe Dreiecke verbinden den Handschutz mit der Schulterauflage.',{barrel:'heavy',optic:'thermal',schaft:'pad',support:'bridge',magazine:'long',muzzle:'suppressor',laser:'on'},'subsonic')],
 piat:[
  entwurf('Rohrschellen','Stählerne Spannbänder fassen das Federrohr hinter der offenen Lademulde.',{optic:'ladder',grip:'wood'}),
  entwurf('Rippenwanne','Eine breite Auflage und mehrere Querstege versteifen die Unterseite der Lademulde.',{barrel:'short',optic:'dot',laser:'on',schaft:'pad',vorderschaft:'rippen'},'armor'),
  entwurf('Feldlafette','Seitliche Fachwerke verbinden Schulterstück und vordere Auflage. Die Mulde bleibt von oben zugänglich.',{barrel:'heavy',optic:'prism',schaft:'heavy',support:'bipod',laser:'combo',grip:'wide'},'emp')],
 calico:[
  entwurf('Halbschale','Die flache Schale läuft unter dem abnehmbaren Schneckenmagazin durch.',{grip:'rubber'}),
  entwurf('Kurzspindel','Abgeschrägte Flanken mit kurzen Kühlrippen unter dem Magazinsattel.',{barrel:'short',optic:'dot',grip:'steep',laser:'combo',muzzle:'suppressor'},'subsonic'),
  entwurf('Spindelkarabiner','Ein tiefes, offenes Rahmenheck reicht unter die lange Magazinschnecke.',{barrel:'long',schaft:'wire',magazine:'long',optic:'reflex',muzzle:'linear',laser:'on'},'tracer')],
 f2000:[
  entwurf('Rundrücken','Eine flach gewölbte Flanke führt den Handschutz in die Schulterpartie über. Die Auswurfrinne bleibt offen.',{grip:'contour',magazine:'clear'}),
  entwurf('Kanalschale','Abgestufte kurze Wangen lassen vorne rechts Platz für den Hülsenkanal.',{barrel:'short',optic:'hybrid',schaft:'pad',support:'kurz',magazine:'drum',muzzle:'flash',laser:'combo'},'tracer'),
  entwurf('Freiträger','Ein freier Unterbogen verbindet Front und Griffsattel. Grosse ausgesparte Seitenfelder lassen den Innenkörper sichtbar.',{barrel:'precision',optic:'thermal',support:'angled',magazine:'long',muzzle:'suppressor',laser:'on'},'match')],
 neostead:[
  entwurf('Doppelsattel','Kurze Rippen unter den Magazinröhren führen zum hölzernen Pumpgriff.',{vorderschaft:'holz'}),
  entwurf('Tiefbett','Eine flache Wanne fasst den Bereich hinter der Vorwärtspumpe. Die Röhren können gemeinsam ausschwenken.',{barrel:'short',optic:'holo',schaft:'pad',vorderschaft:'rippen',muzzle:'brake',laser:'combo'},'slug'),
  entwurf('Gabelheck','Zwei gespreizte Seitenholme und ein ausgespartes Heck lassen den Laderaum von oben frei.',{barrel:'long',magazine:'long',optic:'hybrid',schaft:'brace',vorderschaft:'sport',muzzle:'suppressor',laser:'light'},'bird')]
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
