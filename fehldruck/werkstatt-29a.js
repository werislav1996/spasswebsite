// Zwei Entwürfe pro bestehender Kennung. Gehäuse und Anbauteile bleiben
// unabhängig voneinander wechselbar, der freie Entwurf ist kein eigener Slot.
function entwurf(name,text,teile={},load){
 return {name,text,teile:{grip:'struktur',...teile},...(load?{load}:{})}
}
const e=entwurf
const kurz={
 pistol:[
  e('Sportstahl','Helle Flanken rahmen den dunklen Schlitten ein. Das kleine Visier fährt mit dem Verschluss zurück.',{slide:'match',optic:'dot',laser:'light'},'subsonic'),
  e('Panoramakasten','Der Karabinerrahmen trägt ein breites Fenster. Mit dem Kombimodul kommt die Lichtblende dazu.',{slide:'extended',barrel:'long',schaft:'draht',magazine:'long',optic:'panorama',laser:'combo',muzzle:'suppressor'},'subsonic')],
 compact:[
  e('Kompaktschale','Abgerundete Kanten und die kurze Leuchte lassen die kompakte Form der P229 erkennen.',{slide:'light',optic:'dot',laser:'light'},'subsonic'),
  e('Spiegelpaar','Die beiden Pistolen tragen gespiegelte Griffmuster und unterschiedliche Abriebspuren.',{slide:'stainless',magazine:'long',laser:'combo',akimbo:true,muzzle:'suppressor'},'subsonic')],
 revolver:[
  e('Sportmantel','Helle Markierungen setzen die Trommel vom dunklen Mantel ab. Die Hülsen bleiben bis zum Auswerfen sichtbar.',{barrel:'heavy',extra:'speedloader',grip:'target'}),
  e('Kantenschutz','Der flache Dämpfer sitzt unter der Visierlinie. Die Bewegung der Trommel bleibt hörbar.',{optic:'dot',laser:'light',muzzle:'suppressor',extra:'speedloader'})],
 eagle:[
  e('Bürststahl','Dunkle Flanken fassen die gebürsteten Flächen und die Visierhaube ein.',{slide:'stainless',optic:'dot',laser:'combo'}),
  e('Sichtkasten','Schwerer Rahmen mit kantiger Mündungsbremse und Kontrollfenster am langen Magazin.',{slide:'heavy',barrel:'heavy',magazine:'long',muzzle:'brake',optic:'panorama'})],
 taser:[
  e('Signalrahmen','Die Kontraststreifen markieren die Kartusche. Beim Wechsel aktualisiert sich die Anzeige mit dem Einrasten.',{optic:'twin',extra:'holder'}),
  e('Trainingsschale','Durch die transparente Verkleidung lässt sich der Kartuschenwechsel in Zeitlupe verfolgen.',{extra:'charge',grip:'insulated'})],
 g18:[
  e('Wahlhebel','Die Einstellung des Feuerwahlhebels bleibt neben der kompakten Leuchte ablesbar.',{laser:'light',slide:'tactical',optic:'dot',magazine:'extra',fireMode:'auto'}),
  e('Klappanzeige','Am Karabinerrahmen zeigt eine bewegliche Tafel den aktuellen Feuermodus.',{laser:'combo',optic:'panorama',magazine:'twin',schaft:'draht',fireMode:'auto'})],
 b93:[
  e('Griffmulde','Eine griffige Einlage hebt den Klappgriff hervor. Die schmale Visierhaube sitzt darüber.',{optic:'dot',support:'fold',slide:'match',laser:'light'}),
  e('Dreipunktanzeige','Drei Leuchten zeigen den Verlauf des Feuerstosses. Bei einem kurzen Rest im Magazin bleiben weniger Punkte übrig.',{fireMode:'burst',slide:'stainless',support:'fold',magazine:'long',laser:'combo'})],
 sw500:[
  e('Offener Sportmantel','Der Sportmantel gibt den Blick auf die Trommel und den Formgriff frei.',{grip:'target',extra:'speedloader',barrel:'heavy'}),
  e('Kammerbrücke','Fünf Markierungen zeigen die Kammern auf der breiten Visierbrücke. Der Schnelllader füllt freie Plätze.',{optic:'dot',extra:'speedloader',barrel:'long'})],
 c96:[
  e('Kontraststeg','Der Rotpunkt ergänzt den dunklen Holzanschlag. Beim Laden bleibt der Streifen sichtbar.',{schaft:'wood',optic:'dot',laser:'light'}),
  e('Anschlagkasten','Die abgerundete Verkleidung nimmt die Form des historischen Holzkastens auf.',{schaft:'wood',optic:'reflex',magazine:'long',barrel:'long',muzzle:'suppressor',laser:'combo'})],
 p08:[
  e('Gelenkfenster','Die Reflexoptik lässt das Kniegelenk beim Öffnen frei. Die Leuchte bleibt am Rahmen.',{optic:'reflex',laser:'light'},'match'),
  e('Offener Karabiner','Der offene Rahmen fasst das Kniegelenk ein. Das überlange Magazin und der schlanke Dämpfer bleiben einzeln wählbar.',{schaft:'draht',barrel:'long',magazine:'stick',muzzle:'suppressor',laser:'combo',optic:'dot'},'match')],
 saa:[
  e('Medaillon','Helles Korn, polierte Trommel und Griffmedaillon. Beim Spannen dreht sich die Trommel mit dem Hahn.',{},'match'),
  e('Gravurpaar','Gespiegelte Griffe und ein Fensterlauf rahmen die beiden Trommeln ein. Beide Hähne arbeiten unabhängig.',{akimbo:true,laser:'on',barrel:'short'},'match')],
 vp9:[
  e('Griffgummi','Die Gummieinlage und die hellen Marken am Verschluss begleiten die manuelle Ladebewegung.',{grip:'rubber'},'subsonic'),
  e('Asymmetrische Hülse','Die asymmetrische Schale umgibt den integrierten Dämpfer. Seine Wirkung bleibt gleich.',{optic:'reflex'},'subsonic')],
 m92:[
  e('Offener Mattstahl','Der offene Schlitten läuft unter dem Mikrovisier zurück. Die Leuchte bleibt am Rahmen.',{slide:'stainless',optic:'dot',laser:'light',magazine:'long'},'match'),
  e('Zweifarbiges Paar','Zwei offene schwarze Schlitten und abgesetzte Magazinböden. Einzeln ist das Schutzfenster der Optik sichtbar.',{slide:'tactical',optic:'reflex',laser:'combo',magazine:'stick',akimbo:true,muzzle:'suppressor'},'subsonic')],
 rhino:[
  e('Kammerfenster','Am offenen Rahmen siehst du die Belegung der sechs Kammern beim Wechsel mit dem Schnelllader.',{extra:'speedloader',grip:'target',optic:'dot'},'match'),
  e('Hochbrücke','Die Brücke hebt das Reflexvisier über die Trommel. Die kantige Leuchte folgt der tiefen Laufachse.',{extra:'speedloader',optic:'reflex',laser:'combo'},'match')],
 p210:[
  e('Sportschlitten','Der schmale Schlitten trägt das Mikrovisier. Die satinierten Kanten setzen sich vom Holz ab.',{slide:'match',optic:'dot',barrel:'precision',laser:'light'},'match'),
  e('Offene Sportbrücke','Der Schlitten fährt unter der festen Reflexoptik zurück. Ein markanter Abschluss fasst die Griffschalen ein.',{slide:'stainless',optic:'reflex',barrel:'long',magazine:'stick',muzzle:'suppressor',laser:'combo'},'match')]
}
const mp={
 mp:[
  e('Indexschale','Weisse Markierungen gliedern den schlanken Handschutz neben der Leuchte.',{optic:'dot',laser:'light',schaft:'telescopic'}),
  e('Bullpup mit Sichtboden','Beim Wechsel wandert das Magazin hinter den Griff. Durch die Hülle bleiben die Patronen sichtbar.',{optic:'holo',magazine:'clear',laser:'combo',support:'angled'})],
 mp5:[
  e('Leuchtenhandschutz','Der flache Rotpunkt und der Handschutz mit Leuchte lassen den Spannhebel frei.',{optic:'dot',laser:'light',schaft:'telescopic'},'subsonic'),
  e('Rippendämpfer','Die lange, geschlossene Dämpferhülle trägt markante Rippen. Beim Wechsel schnellt der Spannhebel hörbar vor.',{muzzle:'suppressor',optic:'hybrid',laser:'combo',barrel:'long',magazine:'clear'},'subsonic')],
 uzi:[
  e('Drahtbügel','Ein neuer Drahtbügel, eine schmale Visierhaube und ein gerippter Magazinboden ergänzen das kurze Gehäuse.',{optic:'dot',laser:'light',schaft:'wire'}),
  e('Kompaktpaar','Die kontrastierenden Magazinböden folgen beim Nachladen ihrer jeweiligen Hand.',{barrel:'short',muzzle:'suppressor',laser:'combo',magazine:'long',akimbo:true})],
 p90:[
  e('Rauchglas','Eine neue Einfassung umgibt die Optik. Unter der getönten Oberseite liegen die Patronen quer.',{magazine:'clear',laser:'light'}),
  e('Leuchtband','Die Länge des Leuchtstreifens zeigt den tatsächlichen Rest im durchsichtigen Obermagazin.',{magazine:'clear',optic:'holo',laser:'combo',muzzle:'suppressor'})],
 vector:[
  e('Kurzfront','Eckige Griffschalen und ein schmales Lichtmodul am kurzen Handschutz.',{barrel:'short',optic:'dot',laser:'light',support:'angled'}),
  e('Offene Seitenwange','Durch den Ausschnitt lässt sich die Bewegung der inneren Masse während der Schussfolge verfolgen.',{magazine:'clear',optic:'holo',muzzle:'suppressor',laser:'combo'})],
 mp7:[
  e('Flache Front','Eine bündige Visierblende und neue Oberflächen fassen Klappgriff und Schulterstütze ein.',{support:'fold',optic:'dot',laser:'light'}),
  e('Doppellicht','Die beiden Leuchten sitzen flach an den Fronten. Im Paar bleiben die Vordergriffe eingeklappt.',{support:'fold',laser:'combo',akimbo:true,magazine:'extra',muzzle:'suppressor'})],
 bizon:[
  e('Lochhülse','Die leichte Abdeckung lässt den Umriss des langen Schneckenmagazins erkennen.',{vorderschaft:'loch',optic:'dot',laser:'light'}),
  e('Schneckenfenster','Die Marke im seitlichen Fenster wandert mit der verbleibenden Ladung und folgt dem Magazinwechsel.',{magazine:'long',optic:'holo',muzzle:'suppressor',laser:'combo'})],
 fmg9:[
  e('Beschriftete Faltschale','Ein kurzer Rahmen und eine flache Optik lassen die Knickstellen der Schale frei.',{optic:'dot',laser:'light'}),
  e('Kofferform','Beim Vorzeigen faltet sich das Gehäuse zusammen. Achte auf die beiden unterschiedlichen Rastgeräusche.',{schaft:'fold'})],
 mp9:[
  e('Lichtfront','Die kurze Frontabdeckung umgibt die integrierte Leuchte. Die Visierhaube bleibt dunkel.',{optic:'dot',laser:'light'}),
  e('Kontrastpaar','Helle Klappstützen und seitliche Sichtfelder unterscheiden die beiden Exemplare.',{akimbo:true,laser:'combo',magazine:'long',muzzle:'suppressor',optic:'dot'})],
 ppsh:[
  e('Trommelbrücke','Die kurze Optikbrücke und die Leuchte sitzen über dem dunklen Holz. Die Trommel bleibt frei sichtbar.',{magazine:'drum',laser:'light',optic:'dot'},'tracer'),
  e('Lochmantel mit Sichtfenster','Der gelochte Mantel umgibt den Dämpfer. Ein Fenster gibt den Blick auf die Trommel frei.',{magazine:'drum',optic:'reflex',muzzle:'suppressor',laser:'combo'},'tracer')],
 thompson:[
  e('Holzrippen','Geriffeltes Holz und die abgesetzte Schulterauflage rahmen die Trommel ein. Das Reflexvisier lässt dem Ladegriff Platz.',{magazine:'drum',optic:'reflex',vorderschaft:'holz',laser:'light'}),
  e('Stufenmantel','Ein gestufter, kantiger Dämpfer und die Lichtblende ergänzen den senkrechten Holzgriff.',{magazine:'drum',optic:'dot',vorderschaft:'holz',muzzle:'suppressor',laser:'combo'},'subsonic')],
 mac10:[
  e('Stoffschlaufe','Die vordere Stoffschlaufe bewegt sich unabhängig vom Lichtmodul und vom Dämpfer.',{optic:'reflex',laser:'light',muzzle:'suppressor'},'subsonic'),
  e('Farbringpaar','Die kantigen Dämpfer tragen verschiedene Farbbänder. Über den Hauptgriff änderst du das Farbpaar.',{akimbo:true,muzzle:'suppressor',magazine:'clear',laser:'combo'},'subsonic')],
 vz61:[
  e('Minileuchte','Das flache Reflexvisier und die kleine Leuchte lassen den Klappweg des Drahtbügels frei.',{optic:'reflex',magazine:'long',laser:'light'},'subsonic'),
  e('Gebrauchspaar','Der Abrieb unterscheidet die zwei Exemplare. Beide tragen kompakte Dämpferhüllen.',{akimbo:true,magazine:'clear',muzzle:'suppressor',laser:'combo'},'subsonic')]
}
export const kurz29a=Object.keys(kurz)
export const mp29a=Object.keys(mp)
export const auswahl29a={...kurz,...mp}
export const ist29a=k=>k==='modern29'||k==='frei29'
