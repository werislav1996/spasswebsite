// Die beiden Werkstattrunden ergänzen bestehende Modelle. Die Entwürfe
// setzen nur frei wählbare Teile und optional eine bevorzugte Ladung.
function e(name,text,teile,load){
 return {name,text,teile:{grip:'struktur',...teile},...(load?{load}:{})}
}
const b={
 carbine:[
  e('Indexgriff','Leuchtenmodul, nummerierte Griffzonen und eine schmale zweite Visieransicht.',{optic:'side',laser:'light',vorderschaft:'rippen',support:'vertical',magazine:'long'}),
  e('Zwei Vorräte','Werkstattansicht mit farblich getrennten Anzeigen für Haupt- und Unterlaufmunition.',{optic:'holo',support:'werfer',magazine:'clear',laser:'combo'},'hard')],
 sg550:[
  e('Dienstglas','Schweizer Dienstprofil mit dunklem Polymer, schmalem Wechselglas und markierten Magazinen.',{optic:'variable',laser:'light',magazine:'clear',schaft:'fold'},'match'),
  e('Doppelfenster','Zwei gekoppelte Magazine mit getrennten Füllanzeigen.',{optic:'hybrid',magazine:'coupled',schaft:'fold',laser:'combo'},'match')],
 akm:[
  e('Holzrücken','Holz und schwarzes Metall, neues niedriges Rotpunktgehäuse und gerippte Schulterauflage.',{optic:'dot',vorderschaft:'holz',laser:'light'}),
  e('Trommelmantel','Kompaktes Gehäuse mit seitlicher Lichtleiste und breiter Trommelverkleidung.',{magazine:'drum',laser:'combo',optic:'holo',barrel:'short',schaft:'fold'})],
 lever:[
  e('Glanzhebel','Polierter Unterhebel, schmale Holzauflage und kompaktes Visier.',{optic:'dot',vorderschaft:'holz',extra:'lever'}),
  e('Wabenmantel','Ein moderner dunkler Handschutz und eine kantige Hülle für den vorhandenen Dämpfer.',{optic:'panorama',vorderschaft:'sport',muzzle:'suppressor',magazine:'long',laser:'light'})],
 lmg:[
  e('Segeltuch','Textiler Gurtkasten, neue Deckeloptik und abgenutzte Stoffkanten.',{optic:'dot',vorderschaft:'rippen',support:'bipod',schaft:'pad'},'tracer'),
  e('Gurtzähler','Eine seitliche Füllanzeige zeigt den Rest im Gurtkasten im Stil eines mechanischen Zählers.',{optic:'prism',magazine:'long',muzzle:'suppressor',vorderschaft:'steg',laser:'combo'},'tracer')],
 gatling:[
  e('Hitzebügel','Ablesbare Wärmeanzeige und farbig markierte Abdeckung am Tragegestell.',{optic:'reflex',extra:'cooling'}),
  e('Drehzahlkranz','Sichtfenster im Rotorrahmen mit segmentiertem Leuchtring für die Drehzahl.',{optic:'reflex',magazine:'pack',extra:'frame'})],
 scar:[
  e('Glaswange','Kontrastierende Schaftbacke und neues Schutzgehäuse für das Wechselglas.',{optic:'variable',schaft:'precision',vorderschaft:'rippen',laser:'light'}),
  e('Seitenbrücke','Zwei optische Ansichten in einer breiten Visierbrücke mit eigener Seitenansicht.',{optic:'side',schaft:'fold',laser:'combo',magazine:'clear',support:'angled'})],
 aug:[
  e('Steingrau','Eine neue Tragegriffoptik mit wählbarem Absehen und steingrauer Schale.',{optic:'carryDot',support:'fold',laser:'light'}),
  e('Heckfenster','Durchsichtige Heckverkleidung und farblich gefasstes Oberteil.',{magazine:'clear',optic:'carry',schaft:'pad',laser:'combo'})],
 famas:[
  e('Stoffbügel','Modernisierter Tragebügel mit flacher Optik und Stoffauflage.',{optic:'dot',support:'bipod',schaft:'brace'}),
  e('Bügelvisier','Ein durchgehendes Brückenvisier nimmt die markante hohe Silhouette auf.',{optic:'carry',support:'bipod',magazine:'clear',laser:'light'})],
 g36c:[
  e('Wechselboden','Schmale Visierbrücke und verschiedenfarbige Bodenplatten am Doppelmagazin.',{optic:'dot',magazine:'coupled',vorderschaft:'rippen'}),
  e('Doppelsicht','Ein transparentes Doppelmagazin zeigt beide Restbestände nebeneinander.',{optic:'hybrid',magazine:'coupled',laser:'combo',muzzle:'suppressor'})],
 m60:[
  e('Feldtasche','Textile Gurtbox, dunkle Deckeloptik und neue Schulterpolsterung.',{schaft:'pad',optic:'dot',support:'bipod'},'tracer'),
  e('Gurtschau','Ein Gurtfenster zeigt die letzten sichtbaren Glieder neben dem breiten Handschutz.',{optic:'prism',vorderschaft:'rippen',magazine:'long',laser:'light'},'tracer')],
 mg42:[
  e('Lochblech','Gelochter Mantel mit historischer Kontur, dunkle Auflage und flaches Reflexvisier.',{schaft:'pad',optic:'reflex',vorderschaft:'loch',support:'bipod'},'tracer'),
  e('Temperaturleiste','Eine neue seitliche Wärmeanzeige begleitet den bereits vorhandenen Dämpfer.',{optic:'reflex',muzzle:'suppressor',magazine:'drum'},'tracer')],
 stgw57:[
  e('Weissring','Diopter mit hellem Ring und dunklem, geripptem Handschutz.',{vorderschaft:'rippen',support:'bipod',schaft:'pad'}),
  e('Sportgerüst','Offenes Sportchassis mit eigenem Dämpfermodell und kompakter Visierhaube.',{optic:'dot',muzzle:'suppressor',support:'bipod',grip:'skeleton'})],
 g11:[
  e('Oberfenster','Transparenter Oberkanal mit lesbarer Restmarke und schmalem Sichtfenster.',{magazine:'clear',optic:'carry'}),
  e('Impulsanzeige','Ein retrofuturistisches Prüfdisplay stellt die Dreierfolge als drei Balken dar.',{magazine:'clear',optic:'reflex',fireMode:'burst',schaft:'pad'})],
 pkm:[
  e('Gewebetasche','Neue Stoffbox, Deckelvisier und mattes Schaftpolster.',{magazine:'light',support:'bipod',optic:'dot',schaft:'pad'},'tracer'),
  e('Gitterzähler','Gitterhaube mit eigenem Dämpfermodell und seitlichem Gurtzähler.',{optic:'prism',muzzle:'suppressor',vorderschaft:'loch',magazine:'long'},'tracer')],
 rifle:[
  e('Sportholz','Holzschaft mit moderner Wangenauflage und fein gezeichnetem Sportabsehen.',{optic:'scope',vorderschaft:'holz',barrel:'precision',support:'bipod'},'match'),
  e('Skalenchassis','Offenes Präzisionschassis mit ablesbarer Zoomskala und eigenem Seitenvisiergehäuse.',{optic:'side',schaft:'precision',magazine:'clear',support:'bipod'},'match')],
 fern:[
  e('Turmskala','Schlanke Sportverkleidung, kontrastreiche Turmzahlen und dunkles Zweibein.',{optic:'scope',schaft:'precision',support:'bipod'},'match'),
  e('Klappblende','Eine aufklappbare Schutzkappe geht beim Wechsel in die Zielansicht mit.',{optic:'variable',schaft:'brace',support:'bipod',muzzle:'suppressor'},'match')],
 m82:[
  e('Sonnenrohr','Neues Visiergehäuse mit Sonnenblende und verstärkte textile Schulterauflage.',{optic:'scope',schaft:'pad',support:'bipod'}),
  e('Breitmantel','Breiter, rechteckiger Dämpfermantel und getöntes Magazinfenster.',{optic:'variable',magazine:'clear',muzzle:'suppressor',support:'bipod'})],
 bow:[
  e('Farbwangen','Auswechselbare farbige Wangen und ein deutlicher Index für den eingelegten Bolzen.',{optic:'dot',extra:'quiver',schaft:'light'},'marker'),
  e('Viererwerk','Ein seitlicher Kassettenzähler mit vier mechanischen Feldern.',{optic:'scope',magazine:'cassette',schaft:'brace'})],
 vss:[
  e('Holzfassung','Holz und matte Metallflächen mit neuer Optikfassung. Die integrierte Dämpfung bleibt erhalten.',{optic:'scope',vorderschaft:'holz'}),
  e('Kantige Hülse','Eine kantige Verkleidung ersetzt nur das Äussere des integrierten Dämpfers.',{optic:'variable',magazine:'clear',schaft:'fold'})],
 s18:[
  e('Kontrastrahmen','Ein kontrastreiches Absehen und neue Auflagen am schweren Rahmen.',{optic:'scope',schaft:'pad',support:'bipod'}),
  e('Ladefahne','Ein Instrumentenbügel mit mechanischer Statusfahne für den Ladezustand.',{optic:'prism',magazine:'long',schaft:'heavy',support:'bipod'})],
 svd:[
  e('Dunkle Wange','Dunkle Holzschale, neu gestaltete Wangenauflage und eigenes Absehen.',{optic:'scope',vorderschaft:'holz',support:'bipod',grip:'wood'}),
  e('Leichtsteg','Leichter Skelettschaft mit seitlichem Reservevisier und schmaler Lichtblende.',{optic:'side',schaft:'skeleton',laser:'light',magazine:'clear'})],
 m14ebr:[
  e('Schulterindex','Gerippte Chassisseiten und eine markierte, verstellbare Schulterauflage.',{optic:'prism',vorderschaft:'rippen',schaft:'telescopic',laser:'light'}),
  e('Seitenhaube','Eine neue durchgehende Visierhaube für die vorhandene seitliche Optik.',{optic:'side',schaft:'precision',magazine:'clear',laser:'combo'})],
 g28:[
  e('Schutzbacke','Farblich abgesetzte Schaftbacke und eine überarbeitete Schutzhaube fürs Glas.',{optic:'scope',schaft:'brace',support:'bipod'},'match'),
  e('Zoomfenster','Kompaktes Display am Visier zeigt die gewählte Vergrösserung zusätzlich als Zahl.',{optic:'variable',schaft:'precision',magazine:'clear',support:'bipod'},'match')],
 sg550sn:[
  e('Weissmarke','Schweizer Sportprofil mit Weissmarken am Glas und textiler Schaftauflage.',{optic:'scope',schaft:'pad',support:'bipod'},'match'),
  e('Wettkampfschacht','Breite Wettkampfverkleidung und ein schmales Sichtfenster im Magazinschacht.',{optic:'variable',magazine:'clear',schaft:'precision',support:'bipod'},'match')],
 sks:[
  e('Leuchtkorn','Modernes Holzprofil mit Leuchtkorn und kurzem Reflexvisier.',{optic:'reflex',vorderschaft:'holz',grip:'wood'}),
  e('Streifenfenster','Skelettchassis, kantiges Dämpfermodell und eigene Inspektionsansicht von oben.',{optic:'panorama',schaft:'skeleton',muzzle:'suppressor'})],
 k31:[
  e('Goldring','Schweizer Diopter mit wählbarem hellen oder goldenen Ring und dunkler Wangenauflage.',{optic:'diopterGold',schaft:'pad',vorderschaft:'holz'}),
  e('Geradzug Sport','Sportchassis mit flachem Rotpunkt und optionalem Dämpfer als freier Umbau.',{optic:'dot',schaft:'precision',muzzle:'suppressor'})],
 fal:[
  e('Holz und Gewebe','Textile Schaftauflage und neues Leuchtengehäuse für die Kombination aus Holz und Optik.',{schaft:'wood',optic:'prism',laser:'light',vorderschaft:'holz'},'match'),
  e('Geteiltes Heck','Eine zweiteilige Verkleidung um den vorhandenen Bullpup-Umbau und ein seitliches Reservevisier.',{optic:'side',laser:'combo',magazine:'clear'},'tracer')],
 an94:[
  e('Doppelindex','Eigene Schutzhaube für die Optik und ein besser lesbares Symbol für die kurze Schussfolge.',{optic:'dot',fireMode:'burst',laser:'light'}),
  e('Rücklauffenster','Halbtransparente Seitenwange mit sichtbarer Rücklaufgruppe und stilisierter Doppelmarkierung.',{optic:'holo',magazine:'clear',fireMode:'burst'},'tracer')],
 wa2000:[
  e('Nussbaumblende','Dunkler Holzrahmen mit neuer Visierblende und alternativer Schaftbacke.',{optic:'scope',vorderschaft:'holz',schaft:'pad'},'match'),
  e('Stufenanzeige','Ein flacher Dämpfer und eine seitliche Digitalanzeige für die gewählte Optikstufe.',{optic:'variable',muzzle:'suppressor',magazine:'clear'},'match')],
 mosin:[
  e('Langer Holzschaft','Historischer Holzschaft mit abgesetzter Wangenauflage, schlankem Glas und Sportfinish.',{optic:'scope',vorderschaft:'holz',schaft:'pad'},'match'),
  e('Langmantel','Skelettchassis mit moderner Wechseloptik und langem Dämpfer als freier Entwurf.',{optic:'variable',muzzle:'suppressor'},'match')],
 g3:[
  e('Spannhebelmarke','Neue Leuchte, kontrastreiche Markierungen am Spannhebel und strukturierte Schulterauflage.',{laser:'light',optic:'dot',schaft:'pad'},'match'),
  e('Heckbügel','Vorhandene Bullpup-Form mit geschlossenem Visierbügel und einem breiten transparenten Magazinfenster kombinieren.',{optic:'holo',magazine:'clear',laser:'combo'},'tracer')],
 sg553:[
  e('Alpenhaube','Eigene Schweizer Leuchtenfront und wählbare Schutzhaube für das Hybridvisier.',{optic:'hybrid',laser:'light',schaft:'telescopic'},'match'),
  e('Modulschacht','Ein eigener Platz nimmt die Spielmodule auf. Das Modul ersetzt die Stützgriffwahl und hat einen eigenen Vorrat.',{optic:'hybrid',support:'werfer',magazine:'clear',laser:'combo'},'tracer')],
 m1919:[
  e('Gurttuch','Offene Visierbrücke und strukturierter Gurtkasten mit textilem Deckel.',{optic:'dot',schaft:'pad'},'tracer'),
  e('Rollenzähler','Seitliches Gurtfenster und breite Retro-Optik mit mechanischer Restanzeige.',{optic:'reflex',magazine:'long'},'tracer')],
 lewis:[
  e('Tellerrand','Seitlich versetztes Reflexfenster und eine neue Oberfläche für den Tellerrand.',{optic:'reflex',grip:'wood'},'tracer'),
  e('Segmentteller','Farbige Segmente am Tellermagazin und eine breite Verkleidung mit eingelassener Spielanzeige.',{optic:'dot',magazine:'drum',schaft:'pad'},'tracer')],
 chauchat:[
  e('Halbmondholz','Neue Holzauflage und eine kleine Seitenoptik bei freier Sicht auf den Halbmond.',{optic:'dot',grip:'wood'},'tracer'),
  e('Bogenfenster','Teiltransparenter Seitenrahmen mit sichtbarer Füllmarke entlang des Magazinbogens.',{optic:'reflex',schaft:'pad'},'tracer')],
 m95:[
  e('Glasdach','Überarbeitete Wangenauflage und eine Schutzhaube am Wechselglas. Die feste Mündungsbremse bleibt erhalten.',{optic:'variable',support:'bipod',schaft:'pad'},'match'),
  e('Bremsenhaube','Eine markante Bremsenverkleidung und eine mechanische Zoomanzeige im Seitenteil.',{optic:'variable',magazine:'clear',support:'bipod'},'match')],
 bren:[
  e('Seitenpunkt','Seitliches Rotpunktfenster, dunkle Holzauflage und gepolsterter Schulterabschluss.',{optic:'dot',schaft:'pad'},'tracer'),
  e('Kurzes Obermagazin','Teiltransparentes Obermagazin mit farbiger Restanzeige und eigener Kurzform.',{optic:'reflex',magazine:'light'},'tracer')],
 dp27:[
  e('Nummernteller','Seitliche Sportoptik und neuer Rand am Tellermagazin mit matter Nummerierung.',{optic:'dot',schaft:'pad'},'tracer'),
  e('Lichtkranz','Ein beleuchteter Füllring auf dem Teller und eine offene Metallverkleidung am Schaft.',{optic:'reflex'},'tracer')],
 m1918:[
  e('Holzsteg','Niedrige Visierbrücke, geriffelte Holzschalen und moderner Sporthandschutz.',{optic:'dot',vorderschaft:'holz',magazine:'light',grip:'wood'},'tracer'),
  e('Rippenchassis','Leichtes Reflexfenster und ein gerippter Dämpfermantel im vorhandenen Skelettchassis.',{optic:'reflex',magazine:'twin',muzzle:'suppressor'},'tracer')],
 mag58:[
  e('Kleine Gurttasche','Neue Stoffhülle für den kleinen Gurtkasten und Leuchtenmodul am Gittermantel.',{optic:'dot',magazine:'light',laser:'light',schaft:'wood'},'tracer'),
  e('Doppelanzeige','Ein seitlicher Zähler mit getrennten Symbolen für Gurtbestand und Munitionswahl.',{optic:'variable',magazine:'long',laser:'combo'},'tracer')],
 rpd:[
  e('Trommelstoff','Kleine Deckeloptik, abgesetzte Holzschalen und ein textiler Überzug für die Gurttrommel.',{optic:'dot',vorderschaft:'holz',grip:'wood'},'tracer'),
  e('Vorschubfenster','Eine kantige Dämpferhülle und ein seitliches Fenster für die Gurtbewegung.',{optic:'reflex',muzzle:'suppressor'},'tracer')],
}
const c={
 pump:[
  e('Lichtschlitten','Leuchtenhandschutz und neue Patronenhalterung mit sichtbaren Leerplätzen.',{optic:'dot',laser:'light',vorderschaft:'rippen'},'bird'),
  e('Lochdämpfer','Breiter Dämpfermantel mit gelochter Verkleidung im Stil der Doppelflinte.',{optic:'panorama',muzzle:'suppressor',magazine:'long',laser:'combo'},'slug')],
 gl:[
  e('Klappskala','Kontrastkanten am klappbaren Visier und farblich unterscheidbare Ladungsanzeige.',{optic:'ladder',extra:'holder'},'signal'),
  e('Symbolklappe','Ein seitlich aufklappendes Sichtfenster zeigt das Symbol der gewählten Spielmunition.',{optic:'dot',schaft:'fold'},'smoke')],
 rocket:[
  e('Textilblende','Neue Blende an der Spieloptik und abgesetzte textile Schutzflächen.',{optic:'scope',schaft:'pad'},'armor'),
  e('Leuchtrahmen','Prüfansicht mit beleuchtetem Rahmen und farbiger Anzeige des aktuellen Munitionstyps.',{optic:'dot',extra:'holder'},'emp')],
 flare:[
  e('Signalschlaufe','Geprägte Signalzeichen, helle Griffschalen und eine Stoffschlaufe.',{optic:'ladder',extra:'holder'},'signal'),
  e('Signalring','Ein leuchtender Farbring zeigt die gewählte Signalart auch bei Dunkelheit.',{extra:'glow'},'smoke')],
 sechser:[
  e('Trommelindex','Sechs nummerierte Trommelfelder und eine überarbeitete Visierblende.',{optic:'ladder',extra:'spare'},'flash'),
  e('Kammerzeichen','Halbtransparente Abdeckung mit getrennten Symbolen für gemischte Ladungen.',{optic:'ladder',schaft:'skeleton'},'smoke')],
 rotation:[
  e('Rauchkasten','Getöntes Kastenmagazin und schlanke Optik mit Schutzbügel.',{magazine:'box',optic:'dot',laser:'light'},'bird'),
  e('Prüftrommel','Eine Trommel mit markantem Sichtfenster und eigener Prüfbewegung für die Restmenge.',{optic:'holo',laser:'combo',support:'vertical'},'slug')],
 quad:[
  e('Rohrindex','Lesbare Anzeigen für jedes der vier Rohre und ein dunkler Schutzrahmen.',{optic:'frame',extra:'gauge'},'armor'),
  e('Klapptableau','Ein aufklappbares Statusfeld spiegelt den Zustand aller vier Plätze.',{optic:'thermal',extra:'gauge',schaft:'pad'},'emp')],
 spas:[
  e('Modusleiste','Markierter Modusschalter und eine beleuchtete Visierschiene mit klassischer Klappstütze.',{optic:'dot',schaft:'fold',fireMode:'single',laser:'light'},'bird'),
  e('Pumplicht','Kantiger Pumpgriff mit integrierter Leuchte und getönter Dämpferhülle.',{optic:'panorama',schaft:'fold',fireMode:'pump',laser:'combo',muzzle:'suppressor'},'slug')],
 aa12:[
  e('Trommelschau','Schmale Schutzhaube und gut sichtbares Füllfenster an der Trommel.',{magazine:'drum',optic:'dot',laser:'light'},'bird'),
  e('Doppelrolle','Breite Doppelrolle mit eigener Abdeckung und farblicher Füllmarke.',{magazine:'twin',optic:'holo',support:'kurz',laser:'combo'},'slug')],
 xm25:[
  e('Messblende','Zwei kontrastreiche Darstellungen der vorhandenen Messoptik und neue Seitenschalen.',{optic:'scope',magazine:'long'},'flash'),
  e('Instrumentenhaube','Eine klappbare Instrumentenhaube zeigt den Spielmodus in grosser Schrift.',{optic:'thermal',schaft:'pad'},'smoke')],
 ksg:[
  e('Röhrenindex','Zwei durch Farbe und Form unterscheidbare Röhrenanzeigen und ein Leuchtenvorderschaft.',{optic:'dot',laser:'light',vorderschaft:'rippen'},'bird'),
  e('Doppelblende','Ein eigener kompakter Dämpfer und eine gemeinsame Sichtblende für beide Vorräte.',{optic:'panorama',muzzle:'suppressor',laser:'combo'},'slug')],
 nail:[
  e('Druckskala','Sichtbare Druckskala, abgenutzte Schutzbacken und farbig gefasster Bügel.',{optic:'dot',extra:'clear',support:'guard',laser:'light'}),
  e('Rollenfenster','Halbtransparente Abdeckung für die Nagelrolle mit mechanischer Restmarkierung.',{magazine:'coil',extra:'clear',optic:'panorama'},'marker')],
 rivet:[
  e('Bolzenmarke','Breite Werkstattgriffe und eine ablesbare Anzeige für die gewählte Bolzenart.',{optic:'dot',extra:'gauge',support:'vertical'},'heavy'),
  e('Wartungsklappe','Eine seitlich aufklappende Wartungsansicht zeigt die eingesetzte Kassette.',{magazine:'extra',extra:'cover',optic:'prism'},'signal')],
 flamer:[
  e('Schlauchschutz','Neue Schlauchummantelung, Wärmeschutz und besser ablesbare Tankanzeige.',{extra:'insulation',magazine:'long',support:'vertical'}),
  e('Warnscheibe','Schutzscheibe mit mechanischem Warnfeld und seitlichem Füllstandfenster.',{optic:'screen',extra:'frame',schaft:'factory'})],
 bar:[
  e('Werkstattgriff','Zweihandgriff, Handschutz und Gebrauchsspuren an den Enden.',{extra:'guard',grip:'doublegrip'}),
  e('Rettungsprofil','Reflektierendes Rettungsprofil mit farbiger Griffwicklung und baumelnder Marke.',{extra:'glow',grip:'struktur'})],
 shield:[
  e('Sichtrahmen','Neue Sichtfensterkante, blendfreie Markierungen und ein überarbeiteter Trageriemen.',{extra:'window',carrier:'strap'}),
  e('Arbeitslicht','Seitliche Arbeitsleuchte und asymmetrische Farbflächen für Schild und Begleitpistole.',{extra:'light',optic:'dot',carrier:'strap',magazine:'long'})],
 harpoon:[
  e('Leinenmarke','Kontrastreiche Markierungen an der Leinenrolle und griffige Schutzflächen.',{optic:'ring',extra:'cable',support:'reel'},'reel'),
  e('Bojenfenster','Eine durchsichtige Seitenhaube zeigt die Restleine und den Zustand der Boje.',{optic:'dot',extra:'cable',support:'reel'},'buoy')],
 benelli:[
  e('Leuchtenbrücke','Neue Handschutzleuchte, dunkle Ausführung des Teleskopschafts und schmale Visierhaube.',{schaft:'telescopic',optic:'dot',laser:'light'},'bird'),
  e('Flachmantel','Ein breiter, abgeflachter Dämpfer als zweite Form der bestehenden Option.',{muzzle:'suppressor',optic:'panorama',laser:'combo'},'slug')],
 w1897:[
  e('Pumpenholz','Holzgriff mit eingelassener Leuchte und kleines Rotpunktfenster auf der Pumpenbrücke.',{optic:'dot',vorderschaft:'holz',laser:'light'},'bird'),
  e('Rippenlauf','Langer, gerippter Dämpfer und Metallschaft mit sichtbarer Holzauflage.',{muzzle:'suppressor',schaft:'stumpf',optic:'dot'},'slug')],
 striker:[
  e('Zwölferindex','Index für die zwölf Kammern und ein kompaktes Reflexvisier über dem Trommelbogen.',{optic:'reflex',schaft:'fold'},'bird'),
  e('Segmenthaube','Transparente Trommelabdeckung mit segmentierter Restanzeige und breitem Dämpfer.',{optic:'reflex',muzzle:'suppressor'},'slug')],
 shockwave:[
  e('Kontrastschlaufe','Leuchtenmodul, kontrastierende Handschlaufe und markierte Seiten am Handschutz.',{optic:'dot',laser:'light',vorderschaft:'rippen'},'bird'),
  e('Kurzbrücke','Ein kurzer, breiter Spieldämpfer und eine kantige Brückenverkleidung über dem Pumpgriff.',{optic:'panorama',laser:'combo',muzzle:'suppressor'},'slug')],
 six12:[
  e('Kassettenindex','Sichtbare Markierungen an den sechs Plätzen und eine abgesetzte Griffauflage.',{optic:'dot',laser:'light'},'bird'),
  e('Kassettenmantel','Eine integrierte Dämpferverkleidung als alternative Front. Die Kassette bleibt klar erkennbar.',{optic:'holo',muzzle:'suppressor',laser:'combo'},'slug')],
}
export const ids29b=Object.keys(b)
export const ids29c=Object.keys(c)
export const mg29b=['lmg','gatling','m60','mg42','pkm','m1919','lewis','chauchat','bren','dp27','m1918','mag58','rpd']
export const gewehre29b=ids29b.filter(id=>!mg29b.includes(id))
export const auswahl29bc={...b,...c}
export const ist29bc=k=>k==='modern29b'||k==='frei29b'||k==='modern29c'||k==='frei29c'
