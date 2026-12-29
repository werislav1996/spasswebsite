import {klassisch112,modern112,frei112} from './werkstatt-112.js'
import {frei32} from './werkstatt-32a.js'
import {kits} from './werkstatt-kits.js'
// Jede Auswahl beginnt mit der Serienausstattung des jeweiligen Modells.
// Sie ist kein weiterer Inventargegenstand und setzt keine Freischaltung voraus.
import {auswahl29bc,ids29b} from './werkstatt-29bc.js'
import {auswahl29a} from './werkstatt-29a.js'
import {config,groups,validConfig} from './ausruestung.js'
import {loadTypes} from './munition.js'

const v=(text,teile={})=>({text,teile:{grip:'struktur',...teile}})
export const vorschlaege={
 ...klassisch112,
 // Kurzwaffen
 pistol:v('Die geriffelten Griffschalen begleiten den matten Schlitten. Kimme und Korn bleiben frei.',{slide:'stainless'}),
 compact:v('Die kurze P229 behält ihren flachen Abschluss. Ein leichtes Schlittenprofil betont die kompakte Form.',{slide:'light'}),
 revolver:v('Das lange Oberteil und die dunklen Rauten im Nussbaum greifen die Form eines klassischen Sportrevolvers auf.',{gehaeuse:'langrahmen'}),
 eagle:v('Das kleine Rotpunktvisier sitzt über dem schweren Schlitten. Die Griffschalen tragen breite Gummirippen.',{optic:'dot',slide:'heavy'}),
 taser:v('Die gelben Griffflächen heben sich vom Gehäuse ab. Der Halter nimmt eine Ersatzkartusche auf.',{extra:'holder'}),
 g18:v('Das lange Magazin ragt unter dem Rautengriff hervor. Das Visier bleibt flach.',{magazine:'extra'}),
 b93:v('Die ausklappbare vordere Stütze und der verlängerte Magazinboden prägen den Umriss der 93R.',{support:'fold',magazine:'long'}),
 sw500:v('Der schwere Laufmantel und der gerippte Griff betonen den Rahmen des grossen Revolvers.',{gehaeuse:'langrahmen'}),
 c96:v('Der hölzerne Anschlagschaft und das Leitervisier gehören zur klassischen Silhouette der C96.',{schaft:'wood',optic:'ladder'}),
 // Maschinenpistolen
 mp:v('Gerippter Handschutz und Rotpunkt ergänzen den geraden UMP-Kasten.',{vorderschaft:'rippen',optic:'dot'}),
 mp5:v('Die einschiebbare Schulterstütze bleibt ausgezogen. Am kurzen Vorderteil ist das Rippenprofil gut sichtbar.',{schaft:'telescopic',vorderschaft:'rippen'}),
 uzi:v('Der Kasten sitzt im Griff. Die Drahtstütze liegt bei dieser Ansicht an der Waffe an.',{geklappt:true}),
 p90:v('Das durchsichtige Obermagazin zeigt die quer liegenden Patronen hinter der integrierten Optik.',{magazine:'clear'}),
 vector:v('Ein kurzer Handstopp sitzt vor dem tiefen Gehäuse. Oben bleibt Platz für den Rotpunkt.',{support:'angled',optic:'dot'}),
 mp7:v('Die vordere Klappstütze ergänzt das kompakte Gehäuse mit Einschubschaft.',{support:'fold',optic:'dot'}),
 bizon:v('Der gelochte Handschutz lässt den Umriss des langen Schneckenmagazins gut erkennen.',{vorderschaft:'loch',magazine:'long'}),
 fmg9:v('Die flachen Rauten folgen der Griffschale. Der Faltmechanismus bleibt frei.'),
 mp9:v('Der kurze, gerippte Handschutz liegt unter dem flachen Rotpunkt.',{vorderschaft:'rippen',optic:'dot'}),
 // Gewehre und Maschinengewehre
 carbine:v('Ein offener Handschutz, Handstopp und Wechselglas bilden die sportliche Ausstattung der M4A1.',{vorderschaft:'steg',support:'angled',optic:'variable'}),
 sg550:v('Das durchsichtige Magazin und die olivgrünen Griffschalen passen zur Schweizer Dienstwaffe.',{magazine:'clear',vorderschaft:'rippen'}),
 akm:v('Die Holzauflage am Vorderteil nimmt den Farbton des Schafts auf. Die offene Visierung bleibt erhalten.',{vorderschaft:'holz'}),
 lever:v('Der grössere Unterhebel bleibt unter dem Holzschaft sichtbar. Die traditionelle Visierung sitzt direkt über dem Lauf.',{gehaeuse:'langrahmen',vorderschaft:'holz'}),
 lmg:v('Die Minimi erhält eine Zweibeinstütze und einen gelochten Handschutz. Der Gurtkasten bleibt am Gehäuse.',{support:'bipod',vorderschaft:'loch'}),
 gatling:v('Der Tragerahmen fasst das Laufbündel ein. Der Griff erhält ein graues Gewebeband.',{extra:'frame'}),
 scar:v('Das Wechselglas und das Zweibein passen zum langen Präzisionsrahmen der SCAR-H.',{optic:'variable',support:'bipod',gehaeuse:'langrahmen'}),
 aug:v('Die Tragegriffoptik bleibt erhalten. Klappgriff und durchsichtiges Magazin zeigen den Aufbau der AUG.',{support:'fold',magazine:'clear'}),
 famas:v('Das Zweibein sitzt unter dem hohen Tragebügel. Das Magazin bleibt hinter dem Hauptgriff.',{support:'bipod',gehaeuse:'langrahmen'}),
 g36c:v('Der zweite Kasten sitzt direkt neben dem ersten. Durch das kleine Fenster der Optik bleibt die kurze Front sichtbar.',{magazine:'coupled',optic:'dot'}),
 m60:v('Die seitliche Gurtzuführung bleibt frei. Unter dem gelochten Handschutz sitzt das Zweibein.',{support:'bipod',vorderschaft:'loch'}),
 mg42:v('Der gelochte Laufmantel, das Zweibein und die offene Visierung erhalten die historische Linienführung.',{support:'bipod',vorderschaft:'loch'}),
 stgw57:v('Das Zweibein und der gelochte Mantel passen zum markanten Diopter des Stgw 57.',{support:'bipod',vorderschaft:'loch'}),
 g11:v('Die Tragegriffoptik bleibt Teil des Prototyps. Der Rippengriff folgt dem geschlossenen Gehäuse.',{vorderschaft:'rippen'}),
 pkm:v('Die leichte Gurtbox lässt unter dem Zweibein mehr vom Gehäuse erkennen.',{magazine:'light',support:'bipod'}),
 // Präzision und Bogen
 rifle:v('Das Zielfernrohr bleibt über dem Verschluss. Die vordere Auflage ergänzt den Sportschaft.',{schaft:'precision',vorderschaft:'sport',support:'bipod'}),
 fern:v('Der Präzisionsschaft und die Zweibeinstütze rahmen den langen Verschluss der AWM ein.',{schaft:'precision',support:'bipod'}),
 m82:v('Die schwere Schulterstütze und das Zweibein passen zum langen Gehäuse der M82A1.',{schaft:'heavy',support:'bipod'}),
 bow:v('Ein seitlicher Köcher trägt die Reservebolzen neben der Schiene.',{extra:'quiver'}),
 vss:v('Der integrierte Dämpfer bleibt Teil der VSS. Ein Zielfernrohr sitzt über dem Holzschaft.',{optic:'scope',vorderschaft:'holz'}),
 s18:v('Das seitliche Magazin und die serienmässige Bremse bleiben frei. Hinten sitzt ein Schulterpolster.',{schaft:'pad'}),
 svd:v('Die Holzauflage schliesst an den Lochschaft an. Die Serienoptik bleibt auf dem Gehäuse.',{vorderschaft:'holz'}),
 m14ebr:v('Wechselglas und ein abgestütztes Vorderteil ergänzen das offene Chassis des M14.',{optic:'variable',support:'bipod',vorderschaft:'steg'}),
 g28:v('Das Wärmebildvisier sitzt auf der oberen Schiene. Das aufklappbare Zweibein bleibt an der Front.',{optic:'thermal',support:'bipod'}),
 sg550sn:v('Das klare Magazin, die vordere Auflage und das Zweibein ergänzen die lange Schweizer Präzisionsausführung.',{magazine:'clear',support:'bipod',vorderschaft:'sport'}),
 sks:v('Die Holzschale setzt die Linien des Schafts fort. Der feste Kasten und die offene Visierung bleiben erhalten.',{vorderschaft:'holz'}),
 k31:v('Der feine Diopter und die Holzauflage geben dem Geradezugkarabiner den Charakter einer Standwaffe.',{optic:'diopter',vorderschaft:'holz'}),
 // Flinten und Werfer
 pump:v('Das Rillenholz bewegt sich beim Repetieren mit der Stützhand. Den hinteren Griff umgibt ein schwarzes Gummiprofil.',{vorderschaft:'holz'}),
 double:v('Der breite Sportvorderschaft und die Holzstruktur begleiten die beiden nebeneinanderliegenden Läufe.',{gehaeuse:'langrahmen'}),
 gl:v('Das klappbare Leitervisier steht über dem einzelnen Kipplauf. Die Griffschalen bleiben aus Holz.',{optic:'ladder'}),
 rocket:v('Die klassische seitliche Optik lässt die Kontur des Werferrohrs frei.',{optic:'scope'}),
 flare:v('Das Reservefach ergänzt die einschüssige Signalpistole. Der Griff zeigt eine helle Sattelnaht.',{extra:'holder'}),
 sechser:v('Der senkrechte Vordergriff liegt vor der Trommel und bewegt sich beim Öffnen mit dem Vorderteil.',{support:'vertical'}),
 rotation:v('Der flache Kasten ersetzt die grosse Trommel. Darüber bleibt der gerippte Handschutz sichtbar.',{magazine:'box',vorderschaft:'rippen'}),
 quad:v('Der offene Zielrahmen sitzt über den vier Rohren. Das Tragegehäuse bleibt geschlossen.',{optic:'frame'}),
 spas:v('Der gerippte Vorderschaft bewegt sich im Pumpmodus. Die Klappstütze bleibt ausgeklappt.',{fireMode:'pump',vorderschaft:'rippen'}),
 aa12:v('Die Rundtrommel prägt den Umriss der AA-12. Der gerippte Handschutz endet davor.',{magazine:'drum',vorderschaft:'rippen'}),
 xm25:v('Die feste Messoptik bleibt erhalten. Die vordere Schale erhält ein Rippenprofil.',{vorderschaft:'rippen'}),
 ksg:v('Der senkrechte Griff bewegt sich mit dem Vorderschaft zwischen den beiden Röhren.',{support:'vertical',vorderschaft:'rippen'}),
 // Werkzeuge
 nail:v('Der Bügel schützt die Stützhand neben der Nagelschiene. Gelbe Flächen markieren den Hauptgriff.',{support:'guard'}),
 rivet:v('Die Druckanzeige sitzt am Gehäuse des schweren Nagelgeräts. Die Griffflächen bleiben deutlich abgesetzt.',{extra:'gauge'}),
 flamer:v('Die Schutzscheibe und die Isolierung am Vorderteil trennen den Handbereich vom Rohr.',{optic:'screen',extra:'insulation'}),
 bar:v('Zwei abgesetzte Lederwicklungen mit dunklen Kanten lassen die Enden der Brechstange frei.'),
 shield:v('Der Trageriemen sitzt an der Schutzplatte. Die Begleitpistole bekommt schwarze Griffschalen.',{carrier:'strap'}),
 harpoon:v('Die Rolle nimmt die Leine unter dem Harpunenschaft auf. Gelbe Rippen markieren den Griff.',{support:'reel',extra:'cable'}),
 // Modelle 64 bis 100
 w1887:v('Der vergrösserte Bügel folgt dem Unterhebel. Die vordere Holzauflage passt zum Nussbaum am Schafthals.',{gehaeuse:'langrahmen',schaft:'wood',vorderschaft:'holz'}),
 hs10:v('Der hohe Tragebügel liegt über dem kompakten Gehäuse. Das gerippte Vorderteil bleibt kurz.',{gehaeuse:'langrahmen',vorderschaft:'rippen'}),
 benelli:v('Ein offenes Panoramavisier und der gerippte Handschutz passen zum Teleskopschaft der M4.',{optic:'panorama',vorderschaft:'rippen',schaft:'telescopic'}),
 w1897:v('Die gelochte Abdeckung liegt über dem Lauf. Das Holz darunter bewegt sich beim Repetieren.',{gehaeuse:'langrahmen',vorderschaft:'holz'}),
 striker:v('Der gelochte Mantel setzt die kurze Front von der grossen Trommel ab.',{gehaeuse:'langrahmen'}),
 shockwave:v('Die vordere Schlaufe bleibt am beweglichen Rippengriff. Der hintere Griff behält seinen Bogen.',{vorderschaft:'rippen'}),
 six12:v('Der gerippte Handschutz bleibt vor der Wechselkassette des Prototyps. Das Visier sitzt auf der oberen Schiene.',{vorderschaft:'rippen',optic:'dot'}),
 p08:v('Die Holzschalen folgen dem steilen Griffwinkel der P08. Oben bleibt das Kniegelenk frei.'),
 saa:v('Das feine Rautenmuster endet am abgerundeten Griff des Revolvers. Der Aussenhahn bleibt sichtbar.'),
 m1911:v('Die beiden Nussbaumschalen und der schmale Rahmen erhalten die flache Silhouette der M1911A1.',{gehaeuse:'kurzrahmen'}),
 vp9:v('Die Rillen an der äusseren Hülse betonen den fest integrierten Dämpfer.',{gehaeuse:'langrahmen'}),
 m92:v('Der schmale Rahmen trägt die dunklen Griffschalen. Der offene Schlitten gibt den Blick auf den Lauf frei.',{gehaeuse:'kurzrahmen'}),
 rhino:v('Der gerippte Griff folgt dem kurzen Rahmen. Das kleine Visier sitzt über der tiefen Laufachse.',{optic:'dot'}),
 p210:v('Die flachen Holzschalen begleiten den schmalen Rahmen der Schweizer Pistole.',{gehaeuse:'kurzrahmen'}),
 ppsh:v('Die grosse Trommel und der gelochte Mantel prägen die Silhouette der PPSh-41.',{magazine:'drum'}),
 thompson:v('Der senkrechte Holzgriff und die Rundtrommel gehören zum bekannten Seitenriss der M1928.',{magazine:'drum',support:'vertical'}),
 mp40:v('Die dunklen Schalen bleiben am Griff sichtbar, wenn die schmale Drahtstütze eingeklappt ist.',{geklappt:true}),
 mac10:v('Die eingeschobene Drahtstütze liegt dicht am Gehäuse. Das Gewebeband lässt den Magazinschacht frei.',{geklappt:true}),
 vz61:v('Der längere Bogenkasten liegt vor dem Hauptgriff. Die Drahtstütze bleibt ausgeklappt.',{magazine:'long'}),
 garand:v('Eine durchgehende Holzauflage fasst den Lauf ein. Die Öffnung für den Laderahmen bleibt frei.',{vorderschaft:'holz'}),
 fal:v('Die Holzauflage vorn nimmt die Farbe des Hinterschafts auf. Die offene Visierung bleibt erhalten.',{vorderschaft:'holz',schaft:'wood'}),
 an94:v('Der gerippte Handschutz begleitet die bewegliche Front. Das kantige Magazin bleibt frei.',{vorderschaft:'rippen'}),
 stg44:v('Der gelochte Blechmantel endet über dem gebogenen Magazin. Das Holz bleibt dunkel.',{vorderschaft:'loch'}),
 wa2000:v('Der hölzerne Vorderbau liegt zwischen den Längsstreben. Das Zweibein sitzt über dem Lauf.',{vorderschaft:'holz'}),
 mosin:v('Die lange Holzauflage und das Zielfernrohr geben dem Repetierer die Kontur seiner historischen Präzisionsausführung.',{vorderschaft:'holz',optic:'scope'}),
 g3:v('Der gerippte Handschutz und die olivfarbenen Griffschalen ergänzen den festen Hinterschaft.',{vorderschaft:'rippen'}),
 sg553:v('Das Wechselglas und der offene Handschutz sitzen über dem transparenten Magazin.',{optic:'variable',vorderschaft:'steg',magazine:'clear'}),
 mg34:v('Der kurze Gurt bleibt seitlich sichtbar. Die historische Holzstruktur ergänzt das ausgeklappte Zweibein.',{support:'bipod'}),
 m1919:v('Der lange Gurtkasten sitzt unter dem seitlichen Einlauf. Die Schulterstütze bleibt an der A6.',{magazine:'long'}),
 lewis:v('Das flache Tellermagazin liegt über dem Gehäuse. Der Holzgriff bleibt frei von modernen Anbauteilen.'),
 chauchat:v('Die Holzschalen folgen dem Griff hinter dem offenen Bogenmagazin. Das Zweibein bleibt in Serienform.'),
 m95:v('Das Zielfernrohr und die Schulterauflage sitzen über und hinter dem rückwärtigen Magazin.',{schaft:'pad'}),
 bren:v('Das Magazin ragt nach oben. Der hölzerne Griff lässt den Blick auf den seitlichen Visierweg frei.'),
 dp27:v('Ein feines Rautenmuster liegt am Schafthals unter dem grossen Tellermagazin.'),
 m1918:v('Die Holzauflage schliesst an den massiven Vorderschaft an. Das Zweibein bleibt in Serienstellung.',{vorderschaft:'holz'}),
 mag58:v('Die hölzerne Schulterstütze ergänzt den klassischen Gurtkasten und das Zweibein.',{schaft:'wood'}),
 rpd:v('Die Holzauflage liegt vor der runden Gurttrommel. Der hintere Schaft bleibt in Serienform.',{vorderschaft:'holz'})
}

// Die acht Klassiker werden um die Vorschläge aus 2.9a ergänzt. Alle
// verwenden die bestehenden Kennungen, Fundorte und Meisterschaften.
const umbau=(name,load,text,teile)=>({...v(text,teile),name,load})
const klassiker={
 double:umbau('Duplex mit Leuchte','bird','Am Kipplauf sitzen die Leuchte und beide farbigen Dämpferringe. Der dunkle Nussbaumschaft bleibt beim Öffnen stehen.',
  {schaft:'walnut',gehaeuse:'kippsteg',optic:'dot',muzzle:'duplex',laser:'light',extra:'holder'}),
 w1887:umbau('Zwei grosse Hebel','bird','Beide Flinten behalten ihren grossen Hebel. Wechsle auf Einzelwaffe, um das Reflexvisier zu benutzen.',
  {akimbo:true,gehaeuse:'langbuegel',vorderschaft:'holz',muzzle:'suppressor',magazine:'long',optic:'reflex',laser:'combo'}),
 hs10:umbau('Doppelte Nachtwache','bird','Die Leuchte sitzt an der breiten Front. Ein offener Steg verbindet die beiden Schulterauflagen am Heck.',
  {akimbo:true,gehaeuse:'kurzheck',muzzle:'suppressor',magazine:'long',laser:'light',optic:'reflex'}),
 mp40:umbau('Graue Drahtstütze','tracer','Die Drahtstütze bleibt klappbar. Auf der mattgrauen Hülse sitzen Rotpunkt und Kombimodul.',
  {gehaeuse:'phosphat',optic:'dot',laser:'combo',muzzle:'suppressor',magazine:'clear'}),
 stg44:umbau('Schienendeckel','tracer','Das Schienengehäuse trägt ein Holovisier. Unter Gehäuse kannst du auch den offenen Versuchsrahmen ausprobieren.',
  {gehaeuse:'modern',optic:'holo',barrel:'heavy',laser:'combo',magazine:'curve',muzzle:'brake'}),
 garand:umbau('Prisma vor dem Clip','match','Die Optik sitzt vor dem Laderahmen. Nach dem letzten Schuss hörst du auch mit Dämpfer das helle Ping.',
  {gehaeuse:'skelettbau',optic:'prism',barrel:'precision',muzzle:'suppressor',laser:'on',vorderschaft:'holz'}),
 mg34:umbau('Kurzer Gurtkasten','tracer','Das Prisma schwenkt mit dem Deckel hoch. Der kurze grüne Gurtkasten gibt den Blick auf das Zweibein frei.',
  {magazine:'light',gehaeuse:'brueckenlauf',muzzle:'suppressor',optic:'prism',barrel:'heavy',laser:'light'}),
 m1911:umbau('Rotpunkt auf Schlitten','subsonic','Der Mikro-Rotpunkt bewegt sich mit dem geriffelten Schlitten. Licht und Laser bleiben am Rahmen.',
  {optic:'dot',slide:'tactical',laser:'combo',barrel:'long',magazine:'long',muzzle:'suppressor'})
}

export const modernisiert={...klassiker,...modern112}
export const runde28=Object.keys(klassiker)
export const frei29a={}
for(const [id,[modern,frei]] of Object.entries(auswahl29a)){
 modernisiert[id]={...modern,teile:{...modern.teile,gehaeuse:'modern29'}}
 frei29a[id]={...frei,teile:{...frei.teile,gehaeuse:'frei29'}}
}

export const freieUmbauten={...frei29a,...frei112,...frei32}
for(const [id,[modern,frei]] of Object.entries(auswahl29bc)){
 const r=ids29b.includes(id)?'29b':'29c'
 modernisiert[id]={...modern,teile:{...modern.teile,gehaeuse:'modern'+r}}
 freieUmbauten[id]={...frei,teile:{...frei.teile,gehaeuse:'frei'+r}}
}

// Das Profil startet stets auf der Grundwaffe. Die Munitionswahl bleibt
// erhalten, sofern sie zur Grundwaffe gehört. Ein Sonderumbau wird nie freigeschaltet.
export function vorlage(id,art){
 if(art==='serie')return {name:'Original',text:'Unverändertes Serienmodell. Dein gespeicherter Umbau bleibt bis zur Übernahme erhalten.',teile:{}}
 if(art==='kitmodern'||art==='kittaktik')return kits[id]?.[art]
 const liste=art==='frei'?freieUmbauten:art?modernisiert:vorschlaege
 return Object.hasOwn(liste,id)?liste[id]:null
}
export function entwurf(id,profil,modern=false){
 const vorschlag=vorlage(id,modern)
 if(!vorschlag||!Object.hasOwn(vorschlaege,id))throw new RangeError('Unbekanntes Modell oder Kit')
 const c={...config({id}),...vorschlag.teile}
 if(!validConfig({id},null,c))throw Error('Unpassender Vorschlag für '+id)
 const wahl={variant:'',config:c}
 const load=vorschlag.load??profil?.load
 if(load&&loadTypes(id,null).includes(load))wahl.load=load
 return wahl
}
export function geaendert(id,c,variant=null){
 const basis=config({id},variant)
 return groups({id,...c},variant).filter(r=>c[r.key]!==basis[r.key]).map(r=>{
  const wahl=r.options.find(o=>o.value===c[r.key])
  return {key:r.key,name:r.label,teil:wahl.label}
 })
}
