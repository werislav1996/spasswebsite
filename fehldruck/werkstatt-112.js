// Ein Profil beschreibt die Schale und genau eine mögliche Ausstattung.
// Im Spiel bleiben Schaft, Front, Optik, Griff und Munition einzeln wählbar.
const entwurf=(name,text,teile,load)=>({name,text,teile:{grip:'struktur',...teile},...(load?{load}:{})})
const formen={
 steinwaechter:[
  entwurf('Feldwache','Kurzlauf und kleiner Gurtkasten ohne Schulterstütze.',{grip:'wide',magazine:'light',schaft:'none',barrel:'short'}),
  entwurf('Vorfeld','Gurttrommel, Skelettschaft und Weitsensor für die Stativwache.',{grip:'rubber',optic:'dot',support:'vertical',zubehoer:'sensor',magazine:'beltDrum',schaft:'skeleton'},'tracer'),
  entwurf('Passsperre','Langer Lauf und verstärktes Stativ mit Prismenoptik.',{grip:'contour',barrel:'long',optic:'prism',beschlag:'stand',laser:'on',magazine:'long'},'hard')],
 gletscher:[
  entwurf('Rettungsdienst','Kurzes Sprührohr mit Bündeldüse und durchsichtigem Einzeltank.',{grip:'wet',magazine:'clear',barrel:'short',zubehoer:'punkt50'}),
  entwurf('Werkfeuerwehr','Druckstufe, langes Sprührohr und Schlitzdüse am durchsichtigen Doppeltank.',{grip:'contour',optic:'dot',beschlag:'druck',laser:'light',barrel:'long',zubehoer:'spalt50',magazine:'clearPair'}),
  entwurf('Schneefächer','Fächerdüse und geschlossener Doppeltank mit Zusatzgriff.',{grip:'tape',optic:'reflex',zubehoer:'duese',magazine:'pack',support:'vertical',laser:'on'})],
 metalstorm:[
  entwurf('Viererkammer','Kurzer Rohrblock und Stummelschaft mit durchsichtiger Kassette.',{grip:'rubber',barrel:'short',schaft:'stumpf',magazine:'clear'}),
  entwurf('Pulsfolge','Schubschaft und Impulsgeber mit 48er-Kassette.',{grip:'target',optic:'dot',schaft:'telescopic',zubehoer:'takt',magazine:'extra'},'tracer'),
  entwurf('Feuerfront','Schaftloses Gehäuse mit gekühlter Zündeinheit und Brandgeschossen.',{grip:'tape',optic:'holo',beschlag:'kuehler',magazine:'long',laser:'on',schaft:'none'},'fire')],
 alpenblick:[
  entwurf('Aussichtskanzel','Kurze Objektive, steiler Griff und Kartensatz für zwei Einsätze.',{grip:'steep',barrel:'short',magazine:'light'}),
  entwurf('Bergspäher','Lange Objektive mit achtfacher Vergrösserung, Zielhilfe und fünf Karten.',{grip:'target',optic:'scope',zoom:1,zubehoer:'ziel',barrel:'long',magazine:'long'}),
  entwurf('Fernsicht','Offener Griff, Kontrastfilter, Wärmebild und Leuchte.',{grip:'skeleton',optic:'thermal',beschlag:'filter',laser:'light'})],
 murmeltier:[
  entwurf('Talwache','Griffiges Handgerät mit offener Visierung und MG-Modul.',{grip:'wet'}),
  entwurf('Nachtfahrt','Rumpfpanzerung, Rotpunkt und ein EMP-Störmodul.',{grip:'contour',optic:'dot',zubehoer:'panzer',laser:'light'},'emp'),
  entwurf('Geröllfeld','Reflexvisier und Zusatzakku am Steuergerät für die Granatdrohne.',{grip:'tape',optic:'reflex',beschlag:'akku',laser:'on'},'explosive')],
 gotthard:[
  entwurf('Alpentunnel','Offene Visierung und kurzes Kernmagazin für vier Schuss.',{grip:'rubber',magazine:'light'}),
  entwurf('Gletscher','Langer Lauf, Schnellspule und Skelettschaft mit Prismenvisier.',{barrel:'long',grip:'contour',optic:'prism',schaft:'skeleton',zubehoer:'spule'},'tracer'),
  entwurf('Hochspannung','Schwerer Lauf auf Zweibein. Das Wärmebildvisier ergänzt den Kühlkörper.',{grip:'target',barrel:'heavy',optic:'thermal',support:'bipod',beschlag:'kuehler',laser:'on',magazine:'long'},'hard')],
 chronos:[
  entwurf('Sekundenzeiger','Kurzer Lauf und feine Griffrauten für schnelle Zielwechsel.',{barrel:'short',grip:'target'}),
  entwurf('Rundenzeit','Fokuszelle, Rotpunkt und Blick auf die letzte Patrone.',{optic:'dot',grip:'rubber',zubehoer:'fokus',magazine:'clear'},'match'),
  entwurf('Mitternacht','Karabinerrahmen mit Drahtschaft, Kompakttrommel und gedämpftem Lauf.',{extra:'gegengewicht',schaft:'draht',muzzle:'suppressor',barrel:'long',magazine:'compactDrum',beschlag:'bruecke',optic:'reflex'},'subsonic')],
 gaemse:[
  entwurf('Bergwacht','Kurzes Gerät mit griffigem Belag und offener Visierung.',{grip:'wet'}),
  entwurf('Steilwand','Schnellwinde mit kurzem Weg zum Stützgriff.',{grip:'rubber',optic:'dot',support:'vertical',zubehoer:'winde'}),
  entwurf('Gipfelgrat','Offene Zugbrücke, Weitwurfhaken mit Doppelspitzen und Leichtschaft.',{extra:'felszahn',grip:'tape',optic:'prism',schaft:'light',beschlag:'haken',laser:'on'})],
 javelin:[
  entwurf('Beobachter','Breiter Griff und freie Sicht entlang des Rohres.',{grip:'wide',support:'vertical'}),
  entwurf('Gegenlicht','Geschützter Sucher mit Prismenoptik und Schulterpolster.',{grip:'rubber',optic:'prism',schaft:'pad',beschlag:'schirm'},'armor'),
  entwurf('Sperrzone','Längsholme am Startrohr, Rippenblock am Sucher und EMP-Ladung.',{extra:'rippenblock',optic:'thermal',zubehoer:'sensor',support:'kurz',laser:'on'},'emp')],
 intervention:[
  entwurf('Passhöhe','Offener Verschluss, langes Rohr und erhöhtes Wangenstück.',{grip:'target',barrel:'long',zubehoer:'cheek'},'match'),
  entwurf('Dämmerung','Wärmebild und gedämpfter Lauf auf Zweibein.',{optic:'thermal',grip:'rubber',muzzle:'suppressor',magazine:'light'},'tracer'),
  entwurf('Gegenwind','Skelettmantel, Dreiecksbügel und Windmesser über dem schweren Lauf.',{extra:'stegbuegel',magazine:'clear',optic:'scope',zoom:1,barrel:'heavy',muzzle:'brake',beschlag:'wind',schaft:'pad'},'hard')],
 tomahawk:[
  entwurf('Lederriemen','Ledergriff und Bergeschlaufe für das Beil.',{grip:'leather',zubehoer:'schlaufe'}),
  entwurf('Späher','Kompakte Pistole mit Rotpunkt und Dämpfer.',{grip:'rubber',optic:'dot',muzzle:'suppressor',magazine:'clear'},'subsonic'),
  entwurf('Holzschlag','Doppelbeil am Eschenstiel und Pistole mit Frontbogen und langem Magazin.',{extra:'doppelbeil',support:'esche',barrel:'long',grip:'wood',magazine:'long',beschlag:'trichter',muzzle:'brake',laser:'on'},'hard')],
 billard:[
  entwurf('Bande','Leitervisier, Holzgriff und ein Gummigeschoss für indirekte Treffer.',{grip:'wood',optic:'ladder'}),
  entwurf('Nebelwand','Rauchladung, Richtleiste und Rotpunkt.',{grip:'rubber',optic:'dot',zubehoer:'richt'},'smoke'),
  entwurf('Kurzpass','Kurze Visierbrücke und offenes Bett am kurzen Kipplauf. Schulterpolster am Klappschaft.',{extra:'speichen',barrel:'short',optic:'holo',schaft:'fold',support:'vertical',beschlag:'polster'},'explosive')],
 hornisse:[
  entwurf('Bodenstation','Griffiges Handgerät mit dunkler Front.',{grip:'wet'}),
  entwurf('Rundflug','Richtantenne für die Erkundung entfernter Ziele.',{grip:'rubber',optic:'dot',zubehoer:'antenne'}),
  entwurf('Nachtschicht','Geteilte Konsole, flache Delta-Arme und Zusatzakku für längere Flüge.',{extra:'sprint',grip:'tape',optic:'reflex',laser:'light',beschlag:'akku'},'emp')],
 m2:[
  entwurf('Gurtzuführung','Offene Visierung und Griffstücke aus dunklem Holz.',{grip:'wood',magazine:'light'}),
  entwurf('Beobachtungsposten','Führungsschiene und Hologrammvisier mit Leuchtspur.',{grip:'rubber',optic:'holo',zubehoer:'schiene',muzzle:'brake'},'tracer'),
  entwurf('Stellung','Das Gitterstativ trägt den offenen Laufkäfig und den grossen Gurtkasten.',{extra:'gitterbein',optic:'prism',magazine:'long',barrel:'heavy',beschlag:'schild',support:'bipod'},'hard')],
 luchs:[
  entwurf('Holzrahmen','Der offene Rahmen fasst die kurze Auflage und den Holzgriff ein.',{grip:'wood',barrel:'short'}),
  entwurf('Spurensucher','Fensterwangen geben den Blick auf die Bolzen frei. Die Sehne ist gedämpft.',{grip:'rubber',optic:'dot',magazine:'clear',beschlag:'dampfer'},'marker'),
  entwurf('Alpenjäger','Verstärkte Stege tragen das lange Magazin. Die Schulterstütze bleibt zwischen den Streben offen.',{optic:'holo',magazine:'long',barrel:'heavy',schaft:'skeleton',laser:'on',support:'vertical',zubehoer:'sehne'},'heavy')],
 nitro:[
  entwurf('Seitenschlösser','Seitliche Schlossplatten gehen in den dunkel gebeizten Holzschaft über.',{grip:'wood',schaft:'wood'}),
  entwurf('Grosswild','Runde Wangen am Kipplauf, gepolsterter Schaft und Jagdvisier für den Einzelschuss.',{grip:'rubber',optic:'scope',barrel:'long',schaft:'pad'},'hard'),
  entwurf('Donnerkeil','Der kantige Verschlusskasten fasst ein kurzes Laufpaar mit breitem Dämpfer.',{grip:'leather',optic:'holo',schaft:'factory',barrel:'short',muzzle:'suppressor',fireMode:'both',zubehoer:'halter'},'heavy')],
 rsh12:[
  entwurf('Stahlbrücke','Eine hohe Brücke überspannt die Trommel über dem tiefen Lauf.',{grip:'wood'}),
  entwurf('Kurzfassung','Kompakter Rahmen mit kurzem Lauf, Rotpunkt und Schnelllader.',{grip:'rubber',optic:'dot',barrel:'short',zubehoer:'speedloader'},'hard'),
  entwurf('Trommelkarabiner','Ein Gabelschaft und der senkrechte Stützgriff ergänzen den langen Karabinerrahmen.',{grip:'contour',schaft:'gabel',support:'vertical',barrel:'long',laser:'on',zubehoer:'speedloader'},'fire')],
 judge:[
  entwurf('Grenzrichter','Der Sattelbogen rahmt die kannelierte Trommel ein.',{grip:'wood'}),
  entwurf('Streifendienst','Kurzes Joch und Ringe um die Trommel. Das Mikrovisier sitzt knapp über dem Lauf.',{grip:'rubber',optic:'dot',barrel:'short',zubehoer:'speedloader'},'buck'),
  entwurf('Schlichtung','Lange Bodenstreben unter der Trommel mit fünf Stegen. Einzelgeschosse wechseln mit Schrotgarben.',{grip:'leather',schaft:'light',barrel:'long',optic:'reflex',laser:'on',kammer1:'slug',kammer2:'buck',kammer3:'slug',kammer4:'buck',kammer5:'bird'})],
 alien:[
  entwurf('Sportbogen','Eine Handballenauflage stützt den Griff unter der festen Visierlinie.',{grip:'target'},'match'),
  entwurf('Rennschlitten','Offene Visierbrücke über dem Präzisionslauf mit Sportkompensator.',{grip:'rubber',optic:'dot',barrel:'precision',muzzle:'brake',magazine:'long',zubehoer:'trichter'},'match'),
  entwurf('Brückenkarabiner','Ein ausziehbarer Drahtschaft sitzt hinter der festen Visierbrücke. Unter dem Griff hängt die Trommel.',{grip:'skeleton',magazine:'drum',schaft:'draht',barrel:'long',laser:'combo'})],
 axe:[
  entwurf('Sattelleder','Leder am Unterhebel und Holz am Schaft.',{grip:'leather',schaft:'wood'}),
  entwurf('Holzfäller','Gerippte Front, kurzer Bügel und offener Skelettschaft am langen Lauf.',{grip:'rubber',optic:'reflex',magazine:'long',barrel:'long',schaft:'skeleton'},'slug'),
  entwurf('Wirbelwind','Offene Front und grosse Drehbügel für zwei unabhängige Repetierfolgen.',{akimbo:true,barrel:'short',zubehoer:'spin',laser:'on'},'bird')],
 af2011:[
  entwurf('Doppeladler','Holzwangen um das breite Griffstück mit zwei Magazinschächten.',{grip:'wood'}),
  entwurf('Zwei Fenster','Durchbrochene Wangen und ein Doppelmagazin mit Sichtfenstern an beiden Seiten.',{grip:'rubber',optic:'reflex',barrel:'precision',magazine:'clear',zubehoer:'trichter'}),
  entwurf('Zwillingskarabiner','Zwei verlängerte Läufe, ein gemeinsamer Gabelschaft und zwei fest verbundene Trommeln.',{grip:'skeleton',laser:'on',schaft:'gabel',barrel:'long',beschlag:'doppelpunkt',magazine:'twin'},'fire')],
 snake:[
  entwurf('Zweireiher','Zwei parallele Schächte und offene Visierung für den Wechselbetrieb.',{grip:'rubber',schaft:'factory'}),
  entwurf('Doppelspur','Ein offenes Doppelchassis zeigt die Füllstände beider Magazine.',{grip:'contour',optic:'dot',magazine:'clear',support:'angled',fireMode:'both',links:'normal',rechts:'tracer'}),
  entwurf('Bullpup','Hinter dem Griff sitzen zwei kompakte Trommeln. Beide bleiben einzeln wechselbar.',{grip:'tape',optic:'thermal',magazine:'compactDrum',support:'bipod',schaft:'pad',barrel:'heavy',fireMode:'dualauto',muzzle:'brake',links:'normal',rechts:'hard'})],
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
